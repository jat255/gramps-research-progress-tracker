import {taskControl} from '../src/task-controls.js'

export async function exerciseCitationRefresh(view, assert) {
  const person = {handle: 'p', gramps_id: 'I1', family_list: ['f'], event_ref_list: [{ref: 'e'}]}
  const records = {people: [person], families: [{handle: 'f', father_handle: 'p', type: 'Married'}],
    events: [{handle: 'e', type: 'Birth', citation_list: ['c']}], citations: [{handle: 'c', media_list: [{}]}]}
  let mode = 'ok'
  let release
  const app = {permissions: {}, apiGet: async path => {
    if (mode === 'wait') await new Promise(resolve => { release = resolve })
    if (mode === 'fail') return {error: true}
    const url = new URL(path, 'http://example.test')
    const kind = url.pathname.split('/')[2]
    const handles = url.searchParams.get('handles')?.split(',')
    return {data: (records[kind] ?? []).filter(record => handles ? handles.includes(record.handle) : record.gramps_id === url.searchParams.get('gramps_id'))}
  }}
  const slot = {key: '', person}
  view.appState = app
  view.selected = slot
  view.result = {root: person, rows: [[slot]], events: new Map(), citations: new Map(), families: new Map(), checklists: new Map()}
  await view.refreshCitations()
  assert.equal(view.result.checklists.get('p').cited, 1)
  assert.equal(view.result.citations.has('c'), true)
  assert.equal(view.rootPerson.handle, 'p')
  records.events[0].citation_list = undefined
  await view.refreshCitations()
  assert.equal(view.result.checklists.get('p').cited, 0)
  mode = 'fail'
  await view.refreshCitations()
  assert.equal(view.citationRefreshProblem, true)
  assert.match(textOf(view.renderSelection()), /Citations could not be refreshed/)
  mode = 'wait'
  const pending = view.refreshCitations()
  assert.match(textOf(view.renderSelection()), /Refreshing citations/)
  await view.refreshCitations()
  view.selected = undefined
  mode = 'ok'
  release()
  await pending
  await view.refreshCitations()
  assert.equal(view.citationRefresh, undefined)
  view.selected = slot
  mode = 'ok'
  records.people = []
  await view.refreshCitations()
  assert.equal(view.citationRefreshProblem, true)
  records.people = [person]
  mode = 'wait'
  const obsolete = view.refreshCitations()
  view.selected = undefined
  view.citationRefresh = {}
  mode = 'fail'
  release()
  await obsolete
  assert.equal(view.citationRefreshProblem, undefined)
  assert.ok(view.citationRefresh)
}

function textOf(value) {
  if (Array.isArray(value)) return value.map(textOf).join(' ')
  if (value && typeof value === 'object' && value.strings) return value.strings.map((part, index) => part + textOf(value.values[index])).join('')
  if (Array.isArray(value?.values?.[0]) && typeof value.values[2] === 'function') {
    const [items, key, render] = value.values
    return items.map((item, index) => {
      key(item, index)
      return textOf(render(item, index))
    }).join(' ')
  }
  return typeof value === 'string' || typeof value === 'number' ? String(value) : ''
}

export async function exerciseResearchPanelContract(view, assert, t) {
  const originalFormData = globalThis.FormData
  globalThis.FormData = class {
    constructor(values) { this.values = values }
    get(name) { return this.values[name] }
  }
  t.after(() => { globalThis.FormData = originalFormData })
  const event = {handle: 'residence', type: 'Residence', gramps_id: 'E1', note_list: [], profile: {date: '1900', place_name: 'Example'}}
  const person = {handle: 'person', gramps_id: 'I1', event_ref_list: [{ref: event.handle}]}
  const slot = {key: '', person}
  const checklist = {items: [{label: 'Birth', state: 'missing'}], cited: 0, applicable: 1, band: 'Vitals missing'}
  view.active = true
  Object.defineProperty(view, 'isConnected', {value: true})
  view.result = {checklists: new Map([[person.handle, checklist]]), events: new Map([[event.handle, event]]), citations: new Map()}
  view.selected = slot
  const records = new Map([['/api/events/residence', event]])
  let failGet = false
  let failPut = false
  const app = {
    permissions: {canViewPrivate: true, canAdd: true, canEdit: true},
    apiGet: async path => {
      if (failGet) return {error: true}
      if (path === '/api/users/-/') return {data: {name: 'Synthetic Reviewer'}}
      if (path.startsWith('/api/citations/?')) return {data: [...records].filter(([key]) => key.startsWith('/api/citations/')).map(([, value]) => value)}
      if (path.startsWith('/api/sources/?')) return {data: [...records].filter(([path]) => path.startsWith('/api/sources/')).map(([, value]) => value)}
      if (path.startsWith('/api/notes/?')) {
        const handles = new URLSearchParams(path.split('?')[1]).get('handles').split(',')
        return {data: handles.map(handle => records.get('/api/notes/' + handle)).filter(Boolean)}
      }
      const backlinks = path.includes('backlinks=true')
      path = path.split('?')[0]
      if (path === '/api/tags/') return {data: [{name: 'ToDo', handle: 'todo'}]}
      const data = structuredClone(records.get(path))
      if (data && backlinks) {
        const kind = path.includes('/families/') ? 'Family' : 'Event'
        const url = 'gramps://' + kind + '/handle/' + data.handle
        data.backlinks = {note: [...records.values()].filter(note =>
          note.text?.tags?.some(tag => tag.value === url)).map(note => note.handle)}
      }
      return data ? {data: structuredClone(data), etag: '"1"'} : {error: true, errorDetail: {status: 404}}
    },
    apiPost: async (path, payload) => {
      const object = Array.isArray(payload) ? payload[0] : payload
      const kind = Array.isArray(payload) ? 'sources' : 'notes'
      records.set(`/api/${kind}/${object.handle}`, {...object, gramps_id: 'X1'})
      if (Array.isArray(payload)) records.set(`/api/notes/${payload[1].handle}`, payload[1])
      return {}
    },
    apiPut: async (path, payload) => {
      if (failPut) return {error: true}
      records.set(path, payload)
      return {}
    },
  }
  view.appState = app
  const input = (values = {}, value = '') => ({preventDefault() {}, currentTarget: values, submitter: {value}})
  assert.match(textOf(view.renderSelection()), /Residence claims/)
  assert.match(textOf(view.renderItem({label: 'Marriage', state: 'excluded', reason: 'Recorded as unmarried'})), /Recorded as unmarried/)
  assert.match(textOf(view.renderClaimReview(event)), /Review claim/)
  const reviewOpening = view.openClaimReview(event)
  assert.match(textOf(view.renderClaimReview(event)), /Loading review/)
  await reviewOpening
  assert.match(textOf(view.renderClaimReview(event)), /Reasoning/)
  const review = view.claimPanel
  await view.submitClaimReview(input(), review)
  assert.equal(records.size, 1)
  await view.submitClaimReview(input({conclusion: 'The date is approximate', outcome: 'uncertain'}), review)
  assert.match(textOf(view.renderClaimReview(event)), /Uncertain/)
  review.target = {...review.target, basis: []}
  assert.match(textOf(view.renderClaimReview(event)), /Evidence changed/)
  failGet = true
  await view.openClaimReview(event)
  assert.match(textOf(view.renderClaimReview(event)), /could not be read/)
  failGet = false
  await view.openClaimReview(event)
  failPut = true
  await view.submitClaimReview(input({conclusion: 'New conclusion', outcome: 'concluded'}), view.claimPanel)
  assert.match(textOf(view.renderClaimReview(event)), /save was not confirmed/)
  failPut = false

  assert.match(textOf(view.renderPersonTasks(person)), /All tasks for this person/)
  failGet = true
  await view.openPersonTasks(person)
  assert.match(textOf(view.renderPersonTasks(person)), /Retry/)
  await view.openResearchAction(['person-task', person.handle, 'failed-read'], 'Failed read')
  assert.match(textOf(view.renderResearchAction(['person-task', person.handle, 'failed-read'], 'Failed read')), /could not be read/)
  failGet = false
  const milestoneOpening = view.openPersonTasks(person)
  assert.match(textOf(view.renderPersonTasks(person)), /Loading tasks/)
  await milestoneOpening
  function handlers(result, name) {
    if (Array.isArray(result)) return result.flatMap(value => handlers(value, name))
    if (Array.isArray(result?.values?.[0]) && typeof result.values[2] === 'function') {
      return result.values[0].flatMap((item, index) => handlers(result.values[2](item, index), name))
    }
    if (!result?.strings) return []
    return result.values.flatMap((value, index) =>
      typeof value === 'function' && result.strings[index].endsWith(`@${name}=`)
        ? [value] : handlers(value, name))
  }
  failGet = true
  await view.openPersonTasks(person)
  await handlers(view.renderPersonTasks(person), 'click').at(-1)()
  failGet = false
  assert.match(textOf(view.renderPersonTasks(person)), /Add task/)
  view.personTasksPanel = undefined
  await handlers(view.renderPersonTasks(person), 'click')[0]()
  assert.equal(view.personTasksPanel.expanded, true)
  handlers(view.renderPersonTasks(person), 'click')[0]()
  assert.equal(view.personTasksPanel.expanded, false)
  handlers(view.renderPersonTasks(person), 'click')[1]()
  assert.equal(view.actionPanel.parts[0], 'person-task')
  handlers(view.renderAddEventTask(event), 'click')[0]()
  assert.equal(view.actionPanel.parts[0], 'event-task')

  const parts = ['event-task', person.handle, event.handle, 'synthetic-draft']
  await view.openResearchAction(parts, '', undefined, event.handle)
  const [shortcut] = handlers(view.renderResearchAction(parts, ''), 'keydown')
  const saveButton = {disabled: false}
  let submits = 0
  let prevented = 0
  const form = {
    querySelector: () => saveButton,
    requestSubmit: button => {
      assert.equal(button, saveButton)
      submits++
    },
  }
  const key = {key: 'Enter', ctrlKey: true, currentTarget: form, preventDefault: () => { prevented++ }}
  for (const modifiers of [{key: 'Tab'}, {ctrlKey: false}, {altKey: true}, {shiftKey: true}, {isComposing: true}]) {
    shortcut({...key, ...modifiers})
  }
  assert.equal(prevented, 0)
  shortcut({...key, repeat: true})
  saveButton.disabled = true
  shortcut(key)
  saveButton.disabled = false
  shortcut({...key, ctrlKey: false, metaKey: true})
  assert.equal(submits, 1)
  assert.equal(prevented, 3)
  const fields = {title: 'Sibling search', attachment: event.handle, scope: 'County records 1890–1900',
    rationale: 'Search both places', status: 'Blocked', priority: '1', notes: 'Request sent'}
  await view.submitResearchAction(input(fields), view.actionPanel)
  await view.openPersonTasks(person)
  const [sibling] = view.personTasksPanel.entries
  assert.equal(sibling.event.handle, event.handle)
  assert.equal(sibling.status, 'Blocked')
  assert.match(textOf(view.renderEventTasks(event)), /Sibling search/)
  assert.match(textOf(view.renderItem({label: 'Birth', state: 'recorded', event})), /1 active task/)
  view.personTasksPanel.entries.push({...sibling, source: {...sibling.source, handle: 'second-task'}})
  assert.match(textOf(view.renderItem({label: 'Birth', state: 'recorded', event})), /2 active tasks/)
  view.personTasksPanel.entries.pop()
  assert.equal(textOf(view.renderEventTasks(null)), '')
  assert.equal(sibling.priority, '1')
  assert.equal(checklist.band, 'Vitals missing')
  await view.openResearchAction(sibling.parts, sibling.title, sibling.source)
  assert.match(textOf(view.renderResearchAction(sibling.parts, sibling.title)), /Request sent/)
  failPut = true
  await view.submitResearchAction(input({...fields, status: 'Done'}), view.actionPanel)
  assert.match(textOf(view.renderResearchAction(sibling.parts, sibling.title)), /save was not confirmed/)
  failPut = false
  await view.submitResearchAction(input({...fields, status: 'Done', priority: ''}), view.actionPanel)
  await view.openPersonTasks(person)
  assert.match(textOf(view.renderPersonTasks(person)), /Completed .*1/)

  const completedTask = view.personTasksPanel.entries[0]
  const control = {value: 'Open', isConnected: false}
  let focused = false
  let shown = 0
  let closed = 0
  const dialog = {
    open: false,
    showModal() { this.open = true; shown++ },
    close() { this.open = false; closed++ },
    querySelector: () => ({focus: () => { focused = true }}),
  }
  Object.defineProperty(view, 'updateComplete', {value: Promise.resolve()})
  Object.defineProperty(view, 'renderRoot', {value: {
    querySelector: selector => selector.includes('-dialog') ? dialog :
      selector === '.task-summary-toggle' ? {focus: () => { focused = true }} : null,
  }})
  view.taskWriteBusy = true
  await view.quickTaskChange(completedTask, 'status', {currentTarget: control})
  assert.equal(control.value, 'Done')
  view.taskWriteBusy = false

  await view.quickTaskChange({...completedTask, status: 'Blocked'}, 'status', {currentTarget: control})
  assert.match(view.taskWriteProblem, /changed in Gramps/)
  assert.match(textOf(view.renderPersonTasks(person)), /Reload tasks/)

  control.value = 'Open'
  failPut = true
  await view.quickTaskChange(completedTask, 'status', {currentTarget: control})
  assert.equal(control.value, 'Done')
  assert.match(view.taskWriteProblem, /not confirmed/)
  failPut = false

  control.value = 'Open'
  await view.quickTaskChange(completedTask, 'status', {currentTarget: control})
  assert.equal(completedTask.status, 'Open')
  assert.equal(focused, true)
  await view.openPersonTasks(person)
  assert.equal(view.personTasksPanel.entries[0].status, 'Open')

  await view.openResearchAction(completedTask.parts, completedTask.title, completedTask.source)
  view.actionPanel.focusHeading = true
  focused = false
  view.updated(new Map())
  assert.equal(shown, 1)
  assert.equal(focused, true)
  await handlers(view.renderTaskRow(completedTask), 'click')[0]()
  assert.equal(view.actionPanel.saved.source.handle, completedTask.source.handle)
  await handlers(view.renderTaskRow(completedTask), 'change')[1]({currentTarget: {value: '5', isConnected: true}})
  assert.equal(completedTask.priority, '5')
  const taskEditor = () => view.renderResearchAction(completedTask.parts, completedTask.title)
  handlers(taskEditor(), 'click').at(-2)()
  assert.equal(view.actionPanel.editing, true)
  handlers(taskEditor(), 'change')[0]({currentTarget: {value: 'Blocked'}})
  assert.equal(view.actionPanel.draftControls.status, 'Blocked')
  handlers(taskEditor(), 'click').at(-1)()
  assert.equal(view.actionPanel.editing, false)
  await handlers(taskEditor(), 'change')[0]({currentTarget: {value: 'Done', isConnected: false}})
  assert.equal(view.actionPanel.saved.status, 'Done')
  handlers(view.renderTaskDialog(person), 'cancel')[0](input())
  assert.equal(closed, 1)
  assert.equal(view.actionPanel, undefined)

  await view.openClaimReview(event)
  view.updated(new Map())
  assert.equal(shown, 2)
  const claimDialog = view.renderClaimReviewDialog()
  view.claimPanel.busy = true
  handlers(claimDialog, 'cancel')[0](input())
  assert.ok(view.claimPanel)
  view.claimPanel.busy = false
  handlers(claimDialog, 'cancel')[0](input())
  assert.equal(closed, 2)
  assert.equal(view.claimPanel, undefined)
  await view.openClaimReview(event)
  handlers(view.renderClaimReviewDialog(), 'click')[0]()
  assert.equal(closed, 3)
  await view.openClaimReview(event)
  handlers(view.renderClaimReviewDialog(), 'click')[0]()
  assert.equal(view.claimPanel, undefined)

  const alternate = {handle: 'alternate', type: 'Birth', gramps_id: 'E2'}
  const birthItem = {label: 'Birth', state: 'recorded', event, alternatives: [alternate]}
  records.set('/api/events/alternate', alternate)
  view.claimPanel = undefined
  assert.match(textOf(view.renderItem(birthItem)), /Review claim/)
  await handlers(view.renderReviewStatus(event), 'click')[0]()
  assert.ok(view.claimPanel)
  await view.openClaimReview(event)
  const editable = view.claimPanel
  editable.saved.review.outcome = 'concluded'
  assert.match(textOf(view.renderClaimReview(event)), /Reviewed/)
  await handlers(view.renderClaimReview(event), 'submit')[0](input({conclusion: 'Another conclusion', outcome: 'concluded'}))
  handlers(view.renderClaimReview(event), 'click').at(-1)()
  assert.equal(view.claimPanel, undefined)
  await view.openClaimReview(event)
  const previous = view.claimPanel
  view.claimPanel = undefined
  await view.submitClaimReview(input({conclusion: 'Discard this', outcome: 'concluded'}), previous)
  const father = {child: person, key: '0', state: 'missing'}
  view.selected = father
  assert.match(textOf(view.renderSelection()), /Parent not recorded/)
  view.selected = slot

  await view.openResearchAction(sibling.parts, sibling.title, sibling.source)
  app.permissions = {canViewPrivate: true}
  assert.match(textOf(view.renderTaskDialog(person)), /County records/)
  assert.match(textOf(view.renderTaskDialog(person)), /Search both places/)
  assert.equal(textOf(view.renderClaimReview(alternate)), '')
  await view.openClaimReview(event)
  view.claimPanel.saved.remapped = true
  assert.match(textOf(view.renderClaimReview(event)), /imported review is read-only/)
  await view.openResearchAction(['new'], 'Unstarted')
  assert.match(textOf(view.renderResearchAction(['new'], 'Unstarted')), /No task recorded/)
  const noReview = {handle: 'unreviewed', type: 'Birth', note_list: ['ordinary']}
  await view.openClaimReview(noReview)
  assert.equal(textOf(view.renderClaimReview(noReview)), '')
  app.permissions = {canViewPrivate: true, canAdd: true, canEdit: true}
  const family = {handle: 'family', gramps_id: 'F1', event_ref_list: [{ref: event.handle}]}
  records.set('/api/families/family', family)
  const familyItem = {label: 'Marriage', state: 'recorded', event, family, alternatives: [alternate]}
  assert.match(textOf(view.renderItem(familyItem)), /Add research task/)
  await handlers(view.renderClaimReview(event, family, [], undefined, true), 'click')[0]()
  await view.openClaimReview(event, family)
  await view.submitClaimReview(input({conclusion: 'Shared conclusion', outcome: 'concluded'}), view.claimPanel)
  assert.equal(family.note_list, undefined)
  const inFlight = view.claimPanel
  const previousPut = app.apiPut
  app.apiPut = async (...args) => {
    view.claimPanel = undefined
    return previousPut(...args)
  }
  await view.submitClaimReview(input({conclusion: 'Saved before switch', outcome: 'concluded'}), inFlight)
  assert.equal(view.claimPanel, undefined)
  app.apiPut = previousPut
  const citation = {handle: 'citation', gramps_id: 'C1', media_list: []}
  event.citation_list = [citation.handle]
  records.set('/api/citations/citation', citation)
  view.result.citations.set(citation.handle, citation)
  await view.openClaimReview(event, undefined, [], citation.handle)
  assert.match(textOf(view.renderClaimReviewDialog()), /Citation review/)
  const citationPanel = view.claimPanel
  const citationEditor = () => view.renderClaimReview(event, undefined, [], citation.handle)
  const [saveCitationShortcut] = handlers(citationEditor(), 'keydown')
  let citationSave
  const citationForm = {
    outcome: 'verified',
    conclusion: 'The citation supports the date',
    querySelector: () => ({}),
    requestSubmit() {
      citationSave = view.submitClaimReview(input(citationForm), citationPanel)
    },
  }
  saveCitationShortcut({key: 'Enter', ctrlKey: true, currentTarget: citationForm, preventDefault() {}})
  await citationSave
  assert.equal(view.claimPanel, undefined)
  await view.openClaimReview(event, undefined, [], citation.handle)
  assert.match(textOf(citationEditor()), /Synthetic Reviewer/)
  assert.match(textOf(view.renderReviewStatus(event, undefined, [], citation.handle)), /Supports/)
  handlers(view.renderReviewStatus(event, undefined, [], citation.handle), 'click')[0]()
  assert.equal(view.claimPanel, undefined)

  await view.openClaimReview(event, undefined, [], citation.handle)
  handlers(view.renderClaimReview(event, undefined, [], citation.handle, true), 'click').forEach(handler => handler())
  const legacyPanel = view.claimPanel
  await view.submitClaimReview(input({outcome: 'verified'}), {...legacyPanel, busy: true})
  await view.submitClaimReview(input({outcome: 'verified'}), {...legacyPanel})
  Object.assign(legacyPanel.saved.review, {
    basis: [], snapshot: undefined, outcome: 'legacy', conclusion: '',
    createdAt: '', updatedAt: undefined, assessedAt: '2020-01-01', updatedBy: null,
  })
  legacyPanel.saved.remapped = true
  const legacyReview = textOf(citationEditor())
  assert.match(legacyReview, /older review doesn’t show what changed/)
  assert.match(legacyReview, /Last updated/)
  assert.match(legacyReview, /read-only/)
  view.reviewStatuses.set(event, {outcome: 'legacy', conclusion: ''})
  assert.match(textOf(view.renderReviewStatus(event)), /Reviewed/)
  await view.openClaimReview(event)
  view.claimPanel.saved = undefined
  app.permissions.canEdit = false
  view.reviewStatuses.set(event, {outcome: 'verified'})
  assert.match(textOf(view.renderClaimReview(event)), /No review recorded/)
  app.permissions.canEdit = true
  view.claimPanel.saved = {review: {basis: view.claimPanel.target.basis, createdAt: '2020-01-01', updatedAt: '2020-01-02'}}
  assert.match(textOf(view.renderClaimReview(event)), /Created.*Last updated/s)
  view.claimPanel.saved.review.updatedAt = undefined
  assert.equal(textOf(view.renderClaimReview(event)).includes('Last updated'), false)
  await view.openClaimReview(event, undefined, [], citation.handle)
  let noteReads = 0
  const readNote = app.apiGet
  app.apiGet = async (...args) => {
    if (args[0] === `/api/notes/${citationPanel.target.handle}` && ++noteReads === 2) view.claimPanel = undefined
    return readNote(...args)
  }
  await view.submitClaimReview(input({outcome: 'verified', conclusion: 'Updated'}), view.claimPanel)
  app.apiGet = readNote
  assert.equal(view.claimPanel, undefined)

  const secondResidence = {handle: 'other-residence', type: 'Residence', place: 'unknown'}
  const administrative = {handle: 'change', type: 'Change'}
  records.set('/api/events/other-residence', secondResidence)
  view.result.events.set(secondResidence.handle, secondResidence)
  view.result.events.set(administrative.handle, administrative)
  view.result.families = new Map([[family.handle, {...family, event_ref_list: [{ref: secondResidence.handle}]}]])
  person.family_list = [family.handle, 'hidden-family']
  person.event_ref_list.push({ref: secondResidence.handle}, {ref: administrative.handle})
  const groups = view.taskAttachmentGroups(person)
  assert.equal(groups.length, 1)
  assert.equal(groups[0][1].length, 2)
  const otherEvent = {handle: 'other-birth', type: 'Birth', date: {text: '1899'}}
  view.result.events.set(otherEvent.handle, otherEvent)
  person.event_ref_list.push({ref: otherEvent.handle})
  assert.equal(view.taskAttachmentGroups(person)[0][0], 'Birth')
  assert.match(view.taskEventLabel(otherEvent), /1899/)
  const datedResidence = {handle: 'dated', type: 'Residence', date: {text: '1902'}}
  view.result.events.set(datedResidence.handle, datedResidence)
  person.event_ref_list.push({ref: datedResidence.handle})
  assert.match(textOf(view.renderSelection()), /Date not recorded.*Place details unavailable/s)
  assert.equal(view.taskAttachmentGroups({}).length, 0)

  checklist.items = [birthItem, familyItem, {label: 'Death', state: 'missing'}]
  delete event.citation_list
  await view.select(slot, {writeHistory: false})
  const deadline = Date.now() + 2000
  while (!view.reviewStatuses.has(family) && Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 5))
  }
  assert.ok(view.reviewStatuses.has(family))
  event.citation_list = [citation.handle]
  await view.select(slot, {writeHistory: false})
  const citationDeadline = Date.now() + 2000
  while (typeof view.renderReviewStatus(event, undefined, [], citation.handle) === 'symbol' && Date.now() < citationDeadline) {
    await new Promise(resolve => setTimeout(resolve, 5))
  }
  assert.match(textOf(view.renderReviewStatus(event, undefined, [], citation.handle)), /Supports/)
  assert.match(textOf(view.renderSelection()), /1900.*Example/s)

  view.personTasksPanel = {app, selected: slot, expanded: true, problem: 'Unavailable'}
  await handlers(view.renderPersonTasks(person), 'click').at(-1)()
  view.taskWriteProblem = 'Changed'
  view.personTasksPanel.expanded = false
  await handlers(view.renderPersonTasks(person), 'click')[2]()
  const panel = view.personTasksPanel
  panel.entries.push({parts: ['person-task', person.handle, 'general'], title: 'General task',
    source: {handle: 'general'}, status: 'Open', priority: '', group: 'General'})
  assert.match(textOf(view.renderPersonTasks(person)), /General task/)
  await view.openResearchAction(['person-task', person.handle, 'absent'], 'Missing task', {handle: 'absent'})
  assert.match(view.actionPanel.problem, /no longer available/)
  assert.equal(textOf(view.renderResearchAction(['other'], 'Other')), '')
  const draftParts = ['person-task', person.handle, 'new-general']
  const opening = view.openResearchAction(draftParts, '')
  assert.match(textOf(view.renderTaskDialog(person)), /New task.*Loading task/s)
  await opening
  const draft = view.actionPanel
  const renderDraft = () => view.renderResearchAction(draftParts, '')
  assert.match(textOf(renderDraft()), /Task title/)
  view.taskWriteProblem = 'Write error'
  assert.match(textOf(renderDraft()), /Write error/)
  const missingTitle = handlers(renderDraft(), 'submit')[0]
  await missingTitle(input())
  draft.busy = true
  view.dismissTaskDialog()
  assert.equal(view.actionPanel, draft)
  await view.submitResearchAction(input({title: 'Ignored'}), draft)
  draft.busy = false
  await view.submitResearchAction(input(), draft)
  assert.equal(draft.saved, null)
  app.permissions.canAdd = false
  await view.submitResearchAction(input({title: 'Forbidden'}), draft)
  assert.equal(draft.saved, null)
  app.permissions.canAdd = true
  await view.submitResearchAction(input({title: 'General search'}), draft)
  assert.equal(draft.saved.source.title, 'General search')
  assert.equal(draft.parts[0], 'person-task')
  checklist.items = [{label: 'Birth', state: 'missing'}]
  const nextStep = view.renderSelection()
  handlers(nextStep, 'click').find(handler => handler.toString().includes('recommended.event'))()
  assert.ok(view.actionPanel.draftTitle)
  handlers(view.renderTaskDialog(person), 'click')[0]()
  checklist.items = [{label: 'Birth', state: 'recorded', event}]
  handlers(view.renderSelection(), 'click').find(handler => handler.toString().includes('recommended.event'))()
  assert.equal(view.actionPanel.draftTitle, 'Find a birth citation with media')
  handlers(view.renderTaskDialog(person), 'click')[0]()

  const savedGeneral = draft.saved
  const retry = view.openResearchAction(draftParts, '')
  handlers(view.renderResearchAction(draftParts, ''), 'click').at(-1)()
  assert.equal(view.actionPanel, undefined)
  await retry
  await view.openResearchAction(draftParts, '')
  view.actionPanel.saved = null
  await view.submitResearchAction(input({title: 'Different title'}), view.actionPanel)
  assert.match(view.actionPanel.problem, /returned different task values/)
  const oldOutcome = savedGeneral.outcome
  savedGeneral.outcome = 'Awaiting external response'
  Object.assign(view.actionPanel, {saved: savedGeneral, editing: true})
  assert.match(textOf(view.renderResearchAction(draftParts, 'General search')), /Awaiting external response/)
  assert.match(textOf(view.renderTaskDialog(person)), /Edit task/)
  savedGeneral.outcome = oldOutcome
  view.selected = {key: '0', child: person, state: 'missing'}
  await view.openResearchAction(['parent', person.handle, '0'], 'Parent search')
  await view.submitResearchAction(input(), view.actionPanel)
  assert.equal(view.actionPanel.saved.source.title, 'Parent search')
  view.selected = {key: '1', state: 'unavailable'}
  await view.openResearchAction(['parent', person.handle, '1'], 'Unlinked search')
  await view.submitResearchAction(input(), view.actionPanel)
  assert.equal(view.actionPanel.saved.source.title, 'Unlinked search')

  view.selected = slot
  await view.openPersonTasks(person)
  const stored = view.personTasksPanel.entries.find(entry => entry.source.handle === completedTask.source.handle)
  view.personTasksPanel.entries = [stored, {...stored}]
  const [peer, otherEntry] = view.personTasksPanel.entries
  const statusControl = {value: 'Open', isConnected: true}
  await view.quickTaskChange(otherEntry, 'status', {currentTarget: statusControl})
  assert.equal(otherEntry.status, 'Open')
  assert.equal(peer.status, 'Open')
  await view.openPersonTasks(person)
  const current = view.personTasksPanel.entries.find(entry => entry.source.handle === peer.source.handle)
  assert.equal(current.status, 'Open')
  let wroteTask = false
  app.apiPut = async (...args) => {
    const result = await previousPut(...args)
    wroteTask = true
    view.selected = undefined
    return result
  }
  await view.quickTaskChange(current, 'status', {currentTarget: {value: 'Blocked'}})
  app.apiPut = previousPut
  assert.equal(wroteTask, true)
  assert.equal(current.status, 'Open')
  view.selected = slot

  await view.openPersonTasks(person)
  const detachedTask = view.personTasksPanel.entries.find(entry => entry.source.handle === peer.source.handle)
  view.personTasksPanel = undefined
  await view.quickTaskChange(detachedTask, 'status', {currentTarget: {value: 'Done', isConnected: true}})
  assert.equal(detachedTask.status, 'Done')

  app.apiPut = async () => {
    view.selected = undefined
    return {error: true}
  }
  const obsoleteControl = {value: 'Open', isConnected: true}
  await view.quickTaskChange(detachedTask, 'status', {currentTarget: obsoleteControl})
  app.apiPut = previousPut
  assert.equal(obsoleteControl.value, 'Open')
  assert.equal(view.taskWriteProblem, '')
  view.selected = slot

  const priorApp = view.appState
  view.appState = {...priorApp}
  view.updated(new Map([['appState', priorApp]]))
  assert.equal(view.personTasksPanel.app, view.appState)
  view.appState = priorApp

  app.permissions = {}
  assert.equal(textOf(view.renderResearchAction(['new'], 'Unstarted')), '')

}

export async function exerciseOverviewScrolling(view, assert) {
  const slot = {key: '00', person: {primary_name: {first_name: 'Synthetic', surname_list: [{surname: 'Example'}]}}}
  view.result = {rows: [[], [], [slot]]}
  view.select = async value => { view.selected = value }
  let bounds
  let hasTile = true
  const tile = {getBoundingClientRect: () => bounds}
  const pane = {
    scrollLeft: 100,
    querySelector: () => hasTile ? tile : null,
    getBoundingClientRect: () => ({left: 10, right: 110}),
  }
  Object.defineProperty(view, 'renderRoot', {value: {querySelector: () => pane}})
  Object.defineProperty(view, 'updateComplete', {value: Promise.resolve()})

  for (const [left, right, expected] of [[-10, 20, 80], [30, 70, 100], [90, 130, 120], [130, 300, 220]]) {
    pane.scrollLeft = 100
    bounds = {left, right}
    await view.selectOverview(slot)
    assert.equal(pane.scrollLeft, expected)
  }

  const staleSelection = view.selectOverview(slot)
  view.selected = undefined
  await staleSelection
  assert.equal(pane.scrollLeft, 220)

  hasTile = false
  await view.selectOverview(slot)
  assert.equal(pane.scrollLeft, 220)
}

export function exerciseTaskPriorityOptions(assert) {
  for (const [value, expected] of [['2', 'High'], ['5.0', 'Medium'], ['7', 'Low'], ['custom', 'custom']]) {
    assert.match(textOf(taskControl('priority', value, {row: true})), new RegExp(expected))
  }
  assert.match(textOf(taskControl('priority', '', {disabled: true})), /Set priority/)
  assert.match(textOf(taskControl('status', 'Open', {title: 'Synthetic search'})), /Status · Synthetic search/)
}
