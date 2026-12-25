function textOf(value) {
  if (Array.isArray(value)) return value.map(textOf).join(' ')
  if (value && typeof value === 'object' && value.strings) return value.strings.map((part, index) => part + textOf(value.values[index])).join('')
  return typeof value === 'string' || typeof value === 'number' ? String(value) : ''
}

export async function exerciseResearchPanelContract(view, assert, t) {
  const originalFormData = globalThis.FormData
  globalThis.FormData = class {
    constructor(values) { this.values = values }
    get(name) { return this.values[name] }
  }
  t.after(() => { globalThis.FormData = originalFormData })
  const event = {handle: 'residence', type: 'Residence', gramps_id: 'E1', note_list: []}
  const person = {handle: 'person', gramps_id: 'I1', event_ref_list: [{ref: event.handle}]}
  const slot = {key: '', person}
  const checklist = {items: [{label: 'Birth', state: 'missing'}], cited: 0, applicable: 1, band: 'Vitals missing'}
  view.active = true
  Object.defineProperty(view, 'isConnected', {value: true})
  view.result = {checklists: new Map([[person.handle, checklist]]), events: new Map([[event.handle, event]])}
  view.selected = slot
  const records = new Map([['/api/events/residence', event]])
  let failGet = false
  let failPut = false
  const app = {
    permissions: {canViewPrivate: true, canAdd: true, canEdit: true},
    apiGet: async path => {
      if (failGet) return {error: true}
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

  assert.match(textOf(view.renderPersonTasks(person)), /Research tasks/)
  failGet = true
  await view.openPersonTasks(person)
  assert.match(textOf(view.renderPersonTasks(person)), /Retry/)
  await view.openResearchAction(['parent', 'child', '0'], 'Find father')
  assert.match(textOf(view.renderResearchAction(['parent', 'child', '0'], 'Find father')), /could not be read/)
  failGet = false
  const milestoneOpening = view.openPersonTasks(person)
  assert.match(textOf(view.renderPersonTasks(person)), /Loading tasks/)
  await milestoneOpening
  assert.match(textOf(view.renderPersonTasks(person)), /Add research task/)
  const entry = {parts: ['person-task', person.handle, 'sibling'], title: 'Sibling search'}
  view.personTasksPanel.draft = entry.parts
  await view.openResearchAction(entry.parts, entry.title)
  await view.submitResearchAction(input({}, 'Done'), view.actionPanel)
  assert.match(textOf(view.renderPersonTasks(person)), /choose an outcome/)
  const fields = {scope: 'County records 1890–1900', rationale: 'Search both places', outcome: 'Searched without finding a record'}
  await view.submitResearchAction(input(fields, 'Done'), view.actionPanel)
  assert.match(textOf(view.renderPersonTasks(person)), /Done/)
  assert.equal(checklist.band, 'Vitals missing')
  failPut = true
  await view.submitResearchAction(input(fields, 'Open'), view.actionPanel)
  assert.match(textOf(view.renderPersonTasks(person)), /save was not confirmed/)
  failPut = false
  function handlers(result, name) {
    if (Array.isArray(result)) return result.flatMap(value => handlers(value, name))
    if (!result?.strings) return []
    return result.values.flatMap((value, index) =>
      typeof value === 'function' && result.strings[index].endsWith(`@${name}=`)
        ? [value] : handlers(value, name))
  }
  view.personTasksPanel = undefined
  await handlers(view.renderPersonTasks(person), 'click')[0]()
  failGet = true
  await view.openPersonTasks(person)
  await handlers(view.renderPersonTasks(person), 'click')[1]()
  failGet = false
  await view.openPersonTasks(person)
  const [sibling] = view.personTasksPanel.entries
  await view.openResearchAction(sibling.parts, sibling.title)
  let action = view.actionPanel
  action.busy = true
  await view.submitResearchAction(input(fields), action)
  action.busy = false
  await handlers(view.renderResearchAction(sibling.parts, sibling.title), 'submit')[0](input(fields, 'Open'))
  assert.match(textOf(view.renderPersonTasks(person)), /Open/)
  assert.match(textOf(view.renderResearchAction(sibling.parts, sibling.title)), /Mark done/)
  await view.submitResearchAction({preventDefault() {}, currentTarget: fields}, action)
  handlers(view.renderResearchAction(sibling.parts, sibling.title), 'click').at(-1)()
  assert.equal(view.actionPanel, undefined)
  const opening = handlers(view.renderResearchAction(['new'], 'Unstarted'), 'click')[0]()
  assert.match(textOf(view.renderResearchAction(['new'], 'Unstarted')), /Loading action/)
  await opening
  const inactive = view.actionPanel
  view.actionPanel = undefined
  await view.submitResearchAction(input(fields), inactive)

  const alternate = {handle: 'alternate', type: 'Birth', gramps_id: 'E2'}
  const birthItem = {label: 'Birth', state: 'recorded', event, alternatives: [alternate]}
  records.set('/api/events/alternate', alternate)
  view.claimPanel = undefined
  assert.match(textOf(view.renderItem(birthItem)), /Review claim/)
  await handlers(view.renderClaimReview(event), 'click')[0]()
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
  assert.match(textOf(view.renderSelection()), /Add research task/)
  view.selected = slot

  await view.openResearchAction(sibling.parts, sibling.title)
  app.permissions = {canViewPrivate: true}
  assert.match(textOf(view.renderPersonTasks(person)), /County records/)
  assert.match(textOf(view.renderPersonTasks(person)), /Search both places/)
  assert.equal(textOf(view.renderClaimReview(alternate)), '')
  await view.openClaimReview(event)
  view.claimPanel.saved.remapped = true
  assert.match(textOf(view.renderClaimReview(event)), /imported review is read-only/)
  await view.openResearchAction(['new'], 'Unstarted')
  assert.match(textOf(view.renderResearchAction(['new'], 'Unstarted')), /No action recorded/)
  const noReview = {handle: 'unreviewed', type: 'Birth', note_list: ['ordinary']}
  await view.openClaimReview(noReview)
  assert.equal(textOf(view.renderClaimReview(noReview)), '')
  app.permissions = {canViewPrivate: true, canAdd: true, canEdit: true}
  const family = {handle: 'family', gramps_id: 'F1', event_ref_list: [{ref: event.handle}]}
  records.set('/api/families/family', family)
  const familyItem = {label: 'Marriage', state: 'recorded', event, family, alternatives: [alternate]}
  assert.match(textOf(view.renderItem(familyItem)), /Add research task/)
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
  const part = ['duplicate']
  await view.openResearchAction(part, 'Duplicate action')
  const first = view.actionPanel
  await view.openResearchAction(part, 'Duplicate action')
  await view.submitResearchAction(input(fields), view.actionPanel)
  view.actionPanel = first
  app.apiPost = async () => ({error: true})
  await view.submitResearchAction(input({...fields, scope: 'Other scope'}), first)
  assert.match(textOf(view.renderResearchAction(part, 'Duplicate action')), /existing action was found/)
  app.permissions = {}
  assert.equal(textOf(view.renderResearchAction(['new'], 'Unstarted')), '')

}
