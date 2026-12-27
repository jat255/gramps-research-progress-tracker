import {taskControl} from '../src/task-controls.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import {register} from '../src/plugin.js'
import {styles} from '../src/styles.js'
import {exerciseCitationRefresh, exerciseOverviewScrolling, exerciseResearchPanelContract, exerciseTaskPriorityOptions} from './research-panel-cases.js'

function textOf(value) {
  if (Array.isArray(value)) return value.map(textOf).join(' ')
  if (value && typeof value === 'object' && value.strings) return value.strings.map((part, index) => part + textOf(value.values[index])).join('')
  return typeof value === 'string' || typeof value === 'number' ? String(value) : ''
}

async function makeView() {
  const registrations = []
  let ready = false
  await register({ready: async () => { ready = true }, registerView: view => { assert.ok(ready); registrations.push(view) }})
  globalThis.MutationObserver ??= class { observe() {} disconnect() {} }
  return {view: new (customElements.get(registrations[0].tag))(), registration: registrations[0]}
}

test('refreshes citation data and handles failed and stale requests', async () => {
  const {view} = await makeView()
  await exerciseCitationRefresh(view, assert)
})

test('registers the host view and its responsive styles', async () => {
  const {view, registration} = await makeView()
  assert.equal(registration.tag, 'research-progress-overview')
  assert.equal(registration.name, 'overview')
  assert.equal(registration.title, 'Research Tracker')
  assert.match(styles.cssText, /@media/)
  assert.match(styles.cssText, /\.checklist/)
  assert.equal(view.constructor.styles, styles)
})

test('renders evidence, alternate events, and unavailable citation details', async () => {
  const {view} = await makeView()
  view.spouses = new Map([['partner', {primary_name: {first_name: 'Synthetic Partner'}}]])
  view.evidence = {citations: new Map([['c1', {gramps_id: 'C1', source_handle: 's1', page: 'Page 42', media_list: [{}]}]]), sources: new Map([['s1', {title: 'Synthetic register'}]])}
  const item = {label: 'Marriage', state: 'cited', spouseHandle: 'partner', family: {gramps_id: 'F1'}, proxy: true, review: true,
    event: {type: 'Marriage', gramps_id: 'E1', profile: {date: '1901', place_name: 'Example'}, citation_list: ['c1', 'missing']},
    alternatives: [{gramps_id: 'E2', profile: {date: '1902'}}]}
  const content = textOf(view.renderItem(item))
  for (const expected of ['Synthetic Partner', 'Synthetic register', 'Page 42', 'media', 'Differing entries', 'proxy', '1902', 'Citation details unavailable']) assert.match(content, new RegExp(expected))
})

test('renders pedigree and checklist for a synthetic ancestor', async () => {
  const {view} = await makeView()
  const root = {handle: 'root', gramps_id: 'I1', primary_name: {first_name: 'Alex', surname_list: [{surname: 'Root'}]}}
  const parent = {handle: 'parent', gramps_id: 'I2', primary_name: {first_name: 'Sam', surname_list: [{surname: 'Root'}]}}
  const rootSlot = {key: '', person: root}
  const parentSlot = {key: '0', person: parent}
  const missingSlot = {key: '1', child: root, state: 'missing'}
  const checklist = {items: [{label: 'Birth', state: 'missing'}, {label: 'Death', state: 'review', reason: 'Check applicability'}], cited: 0, applicable: 1, excluded: 0, band: 'Vitals missing', needsReview: true}
  view.active = true
  view.rootId = 'I1'
  view.rootPerson = root
  view.depth = 1
  view.branchKey = '0'
  view.result = {root, rows: [[rootSlot], [parentSlot, missingSlot]], checklists: new Map([['root', checklist], ['parent', checklist]])}
  view.selected = parentSlot
  let text = textOf(view.render())
  assert.match(text, /Research Tracker/)
  assert.match(text, /Sam Root/)
  assert.match(text, /Look for a birth record/)
  assert.match(text, /Set as root/)
  view.selected = missingSlot
  text = textOf(view.renderSelection())
  assert.match(text, /Parent not recorded/)
  assert.match(text, /Look for a record that names this parent/)
  assert.equal(view.band(missingSlot), 'Unresolved parent')
  assert.equal(view.band(parentSlot), 'Vitals missing')
})

test('renders deep pedigree summaries and opens a range', async () => {
  const {view} = await makeView()
  const root = {handle: 'root', gramps_id: 'I1', primary_name: {first_name: 'Alex'}}
  const checklist = {items: [], cited: 0, applicable: 0, excluded: 0, band: 'Needs review', needsReview: true}
  const rows = [[{key: '', person: root}]]
  for (let generation = 1; generation <= 8; generation++) {
    rows.push([{key: '0'.repeat(generation), person: root}, {key: '0'.repeat(generation - 1) + '1', state: 'missing', child: root}])
  }
  view.result = {root, rows, checklists: new Map([['root', checklist]])}
  view.depth = 8
  view.branchKey = 'all'
  const content = textOf(view.renderChart())
  assert.match(content, /Whole tree/)
  assert.match(content, /Gen\. 8/)
  assert.match(content, /Beyond known parents/)
  const segment = view.summarize(rows[8], 8).segments.find(item => item.members.length)
  assert.ok(segment.size > 1)
  let written
  view.writeView = value => { written = value }
  view.restoreView = async () => {}
  view.chooseSegment(8, segment)
  assert.equal(written.rangeKey, `8:${segment.start}`)
  assert.match(textOf(view.renderRange({generation: 8, segment})), /Generation 8/)
})

function browserEnvironment(t, path = '/plugin/research-progress/overview?root=I1&generations=1') {
  const originalWindow = globalThis.window
  const originalDocument = globalThis.document
  const events = []
  const window = {location: new URL(path, 'http://example.test'), dispatchEvent: event => events.push(event),
    matchMedia: () => ({matches: false}), addEventListener() {}, removeEventListener() {}}
  window.history = {state: null, pushState: (_, __, url) => { window.location = new URL(url) }, replaceState: (_, __, url) => { window.location = new URL(url) }}
  globalThis.window = window
  globalThis.document = {documentElement: {dataset: {theme: 'dark'}}}
  t.after(() => { globalThis.window = originalWindow; globalThis.document = originalDocument })
  return {window, events}
}

test('loads, selects, changes root, and handles missing and failed records', async t => {
  const {window} = browserEnvironment(t)
  const {view} = await makeView()
  const records = {
    people: [{handle: 'root', gramps_id: 'I1', parent_family_list: ['family']}, {handle: 'parent', gramps_id: 'I2'}],
    families: [{handle: 'family', father_handle: 'parent', child_ref_list: [{ref: 'root', frel: 'Birth'}]}],
  }
  let fail = false
  const apiGet = async path => {
    const url = new URL(path, window.location)
    const kind = url.pathname.split('/')[2]
    if (fail) return {error: 'unavailable'}
    const handles = url.searchParams.get('handles')?.split(',')
    return {data: (records[kind] ?? []).filter(record => handles ? handles.includes(record.handle) : record.gramps_id === url.searchParams.get('gramps_id'))}
  }
  view.active = true
  view.appState = {apiGet, settings: {homePerson: 'I1'}, permissions: {}, dbInfo: {database: {id: 'tree'}}}
  await view.restoreView()
  assert.equal(view.result.root.gramps_id, 'I1')
  assert.equal(view.result.rows[1][0].person.gramps_id, 'I2')
  await view.select(view.result.rows[1][0])
  assert.equal(view.selected.person.gramps_id, 'I2')
  assert.equal(window.location.searchParams.get('selected'), '0')
  assert.ok(view.evidence)
  view.writeView({rootId: 'I2', selectedKey: null})
  await view.restoreView()
  assert.equal(view.result.root.gramps_id, 'I2')
  view.writeView({rootId: 'missing'})
  await view.restoreView()
  assert.equal(view.problem, 'No visible person matches that Gramps ID.')
  fail = true
  view.writeView({rootId: 'I1'})
  await view.restoreView()
  assert.equal(view.problem, 'The chart could not load. Try refreshing.')
})

test('shows vitals before living checks and reuses the checklist on return', async t => {
  const {window} = browserEnvironment(t, '/plugin/research-progress/overview?root=I1&generations=1&selected=')
  const {view} = await makeView()
  const person = {handle: 'p', gramps_id: 'I1', event_ref_list: [{ref: 'birth'}]}
  let releaseLiving
  const apiGet = async path => {
    if (path.startsWith('/api/living/')) return new Promise(resolve => { releaseLiving = resolve })
    if (path.startsWith('/api/people/')) return {data: [person]}
    if (path.startsWith('/api/events/')) return {data: [{handle: 'birth', type: 'Birth', profile: {date: '2000'}}]}
    return {data: []}
  }
  view.active = true
  view.appState = {apiGet, permissions: {canViewPrivate: true}, auth: {claims: {sub: 'first'}}}
  const loading = view.restoreView()
  assert.match(textOf(view.render()), /Loading ancestors/)
  while (!releaseLiving) await Promise.resolve()
  assert.ok(view.selected?.person)
  assert.ok(view.result.checklists.has('p'))
  assert.equal(view.loading, true)
  releaseLiving({data: {living: true}})
  await loading

  const result = view.result
  view.active = false
  view.updated(new Map([['active', true]]))
  view.active = true
  await view.restoreView()
  assert.equal(view.result, result)
  assert.ok(view.personTasksPanel)

  const chart = window.location
  window.location = new URL('/person/I1', chart)
  view.refresh({})
  assert.equal(view.reloadOnReturn, true)
  window.location = chart
  releaseLiving = undefined
  const reloading = view.restoreView()
  while (!releaseLiving) await Promise.resolve()
  releaseLiving({data: {living: false}})
  await reloading
  assert.notEqual(view.result, result)
  let releaseEvents
  view.appState = {...view.appState, apiGet: path => path.startsWith('/api/events/')
    ? new Promise(resolve => { releaseEvents = resolve })
    : apiGet(path)}
  const replaced = view.load()
  while (!releaseEvents) await Promise.resolve()
  view.request = Symbol('replacement')
  releaseEvents({data: [{handle: 'birth', type: 'Birth', profile: {date: '2000'}}]})
  assert.equal(await replaced, false)
  assert.equal(view.result.checklists, undefined)

  const oldApp = view.appState
  view.appState = {...oldApp, auth: {claims: {sub: 'second'}}}
  view.renderRoot = {querySelector: () => null}
  view.active = false
  view.updated(new Map([['appState', oldApp]]))
  assert.equal(view.result, undefined)
})

test('persists completion and reports failed writes', async t => {
  const {events} = browserEnvironment(t)
  const {view} = await makeView()
  let stored = {handle: 'root', gramps_id: 'I1'}
  let fail = false
  const apiGet = async () => ({data: stored, etag: '"1"'})
  const apiPut = async (_, next) => { if (fail) return {error: 'failed'}; stored = next; return {data: []} }
  view.appState = {apiGet, apiPut, permissions: {canEdit: true, canViewPrivate: true}, dbInfo: {database: {id: 'tree'}}}
  view.result = {rows: [[{person: stored}]]}
  await view.toggleDone(stored)
  assert.equal(stored.attribute_list[0].value, 'Done')
  assert.equal(events[0].type, 'db:changed')
  fail = true
  await view.toggleDone(stored)
  assert.equal(view.completionProblem.handle, 'root')
  assert.equal(stored.attribute_list[0].value, 'Done')
})

test('reacts to host lifecycle, theme, navigation, and preview events', async t => {
  const {window, events} = browserEnvironment(t)
  const {view} = await makeView()
  let resets = 0
  view.createRenderRoot = () => ({querySelector: () => ({reset: () => { resets++ }})})
  view.scheduleUpdate = () => {}
  view.connectedCallback()
  assert.equal(view.hasAttribute('data-dark-theme'), true)
  view.active = false
  view.result = {rows: []}
  view.updated(new Map([['active', true]]))
  assert.deepEqual(view.result, {rows: []})
  assert.equal(resets, 0)
  view.active = true
  let restored = 0
  view.restoreView = async () => { restored++ }
  view.appState = {apiGet() {}, settings: {homePerson: 'I1'}, dbInfo: {database: {id: 'tree'}}, permissions: {canViewPrivate: true}}
  view.updated(new Map([['appState', undefined]]))
  assert.equal(restored, 1)
  view.restoreHistory()
  view.refresh({detail: {}})
  assert.equal(restored, 3)
  view.refresh({detail: {researchProgress: view}})
  assert.equal(restored, 3)
  const anchor = {getBoundingClientRect: () => ({x: 1})}
  view.showPersonPreview(anchor, 'I1')
  assert.equal(events.at(-1).type, 'object:preview-show')
  view.hidePersonPreview(anchor)
  assert.equal(events.at(-1).type, 'object:preview-hide')
  view.disconnectedCallback()
  assert.equal(view.result, undefined)
})

test('handles picker and chart selection', async t => {
  browserEnvironment(t)
  const {view} = await makeView()
  const root = {handle: 'root', gramps_id: 'I1', primary_name: {first_name: 'Alex'}}
  const parent = {handle: 'parent', gramps_id: 'I2', primary_name: {first_name: 'Sam'}}
  const parentSlot = {key: '0', person: parent}
  const grandparentSlot = {key: '00', person: parent}
  view.active = true
  view.result = {rows: [[{key: '', person: root}], [parentSlot], [grandparentSlot]]}
  let selected
  view.select = async slot => { selected = slot }
  view.selectOverview(parentSlot)
  assert.equal(selected, parentSlot)
  assert.equal(view.branchKey, '00')
  view.result.rows[2] = []
  view.selectOverview(parentSlot)
  assert.equal(view.branchKey, '0')
  let restored = 0
  view.restoreView = async () => { restored++ }
  let stopped = false
  view.chooseRoot({stopPropagation: () => { stopped = true }, detail: {objects: [{object: parent}]}})
  assert.equal(stopped, true)
  assert.equal(view.rootPerson, parent)
  assert.equal(window.location.searchParams.get('root'), 'I2')
  assert.equal(restored, 1)
  view.chooseLine('all')
  assert.equal(window.location.searchParams.get('line'), 'all')
  view.chooseSegment(1, {size: 1, members: [parentSlot]})
  assert.equal(selected, parentSlot)
})

function handlers(value, marker, found = []) {
  if (Array.isArray(value)) for (const child of value) handlers(child, marker, found)
  else if (value && typeof value === 'object' && value.strings) {
    value.values.forEach((child, index) => {
      if (typeof child === 'function' && value.strings[index].includes(marker)) found.push(child)
      else handlers(child, marker, found)
    })
  }
  return found
}

test('view actions change depth, navigate records, and toggle completion', async t => {
  browserEnvironment(t)
  const {view} = await makeView()
  const root = {handle: 'root', gramps_id: 'I1'}
  const parent = {handle: 'parent', gramps_id: 'I2'}
  const checklist = {items: [{label: 'Birth', state: 'recorded', event: {citation_list: []}}], cited: 0, applicable: 1, excluded: 0, band: 'Needs citation', needsReview: false}
  const selected = {key: '0', person: parent}
  view.active = true
  view.rootId = 'I1'
  view.depth = 2
  view.branchKey = '0'
  view.appState = {apiGet() {}, apiPut() {}, permissions: {canEdit: true, canViewPrivate: true}}
  view.result = {root, rows: [[{key: '', person: root}], [selected], [{key: '00', person: root}, {key: '01', state: 'missing', child: parent}]], checklists: new Map([['root', checklist], ['parent', checklist]])}
  view.selected = selected
  let restores = 0
  view.restoreView = async () => { restores++ }
  let template = view.render()
  handlers(template, '@change=')[0]({target: {value: '5'}})
  assert.equal(window.location.searchParams.get('generations'), '5')
  assert.equal(restores, 1)
  let toggled
  view.toggleDone = person => { toggled = person }
  template = view.renderSelection()
  handlers(template, '@click=').find(fn => fn.toString().includes('this.toggleDone'))()
  assert.equal(toggled, parent)
  let event
  view.dispatchEvent = value => { event = value }
  handlers(view.link('person', {gramps_id: 'I 2'}, 'Open'), '@click=')[0]({currentTarget: {}, button: 0, preventDefault() {}})
  assert.equal(event.detail.path, 'person/I%202')
  assert.match(textOf(view.link('person', {gramps_id: 'I 2'}, 'Open')), /href=\/person\/I%202/)
  const click = handlers(view.link('person', {gramps_id: 'I 2'}, 'Open'), '@click=')[0]
  event = undefined
  for (const modifier of [{metaKey: true}, {ctrlKey: true}, {shiftKey: true}, {altKey: true},
    {button: 1}, {defaultPrevented: true}]) {
    click({currentTarget: {}, button: 0, ...modifier, preventDefault: () => assert.fail('Expected native navigation')})
    assert.equal(event, undefined)
  }
  let selectedSlot
  view.select = async slot => { selectedSlot = slot }
  const branchHandler = handlers(view.renderChart(), '@click=').find(fn => fn.toString().includes('this.branchKey = slot.key'))
  branchHandler()
  assert.equal(selectedSlot, view.result.rows[2][0])
})

test('next-step messages distinguish citation and review needs', async () => {
  const {view} = await makeView()
  const person = {handle: 'root', gramps_id: 'I1'}
  view.selected = {key: '', person}
  view.result = {checklists: new Map()}
  view.spouses = new Map([['spouse', {profile: {name_display: 'Sam Example'}}]])
  const scenarios = [
    [{label: 'Birth', state: 'recorded', event: {citation_list: ['citation']}}, /Attach media/],
    [{label: 'Birth', state: 'recorded', event: {}}, /Find or attach a citation/],
    [{label: 'Birth', state: 'recorded', review: true}, /Find or attach a citation/],
    [{label: 'Birth', state: 'recorded', proxy: true, event: {type: 'Baptism'}}, /citation with media for baptism/],
    [{label: 'Marriage', state: 'missing', spouseHandle: 'spouse'}, /union with Sam Example/],
    [{label: 'Birth', state: 'cited', review: true}, /Review the differing/],
    [{label: 'Birth', state: 'cited', missingPlace: true}, /Find the place/],
    [{label: 'Death', state: 'review', reason: 'Check applicability'}, /Check applicability/],
    [{label: 'Birth', state: 'unavailable'}, /Review the available/],
  ]
  for (const [item, expected] of scenarios) {
    view.result.checklists.set('root', {items: [item], cited: 0, applicable: 1, excluded: 0})
    assert.match(textOf(view.renderSelection()), expected)
  }
})

test('clears stale selections and waits for a root when none is configured', async t => {
  const {window} = browserEnvironment(t, '/plugin/research-progress/overview?generations=2')
  const {view} = await makeView()
  view.active = true
  view.appState = {apiGet: async () => ({data: []}), settings: {}}
  await view.restoreView()
  assert.equal(view.depth, 2)
  assert.equal(view.result, undefined)
  const root = {handle: 'root', gramps_id: 'I1'}
  view.rootId = 'I1'
  view.result = {rows: [[{key: '', person: root}], []]}
  view.depth = 1
  view.selected = {key: '0', person: root}
  view.evidence = {citations: new Map()}
  view.spouses = new Map()
  window.location = new URL('/plugin/research-progress/overview?root=I1&generations=1', window.location)
  await view.restoreView()
  assert.equal(view.selected, undefined)
  assert.equal(view.evidence, undefined)
  assert.equal(view.spouses, undefined)
})

test('keeps selection usable when evidence details fail', async t => {
  browserEnvironment(t)
  const {view} = await makeView()
  const parent = {handle: 'parent', gramps_id: 'I2'}
  const slot = {key: '0', person: parent}
  view.active = true
  view.appState = {apiGet: async () => ({error: 'unavailable'})}
  view.result = {rows: [[{person: parent}], [slot], [{key: '00', person: parent}]], citations: new Map([['c', {handle: 'c', source_handle: 's'}]]), checklists: new Map([['parent', {items: [{event: {citation_list: ['c']}}]}]])}
  await view.select(slot)
  assert.equal(view.evidenceProblem, true)
  view.selectOverview(slot)
  assert.equal(view.branchKey, '00')
})

test('range pagination updates the requested page', async t => {
  browserEnvironment(t)
  const {view} = await makeView()
  const person = {handle: 'root', gramps_id: 'I1'}
  const members = Array.from({length: 10}, (_, index) => ({key: index.toString(2).padStart(4, '0'), person}))
  view.result = {checklists: new Map([['root', {band: 'Vitals cited'}]])}
  view.active = true
  view.rangeKey = '8:0'
  view.rangePage = 1
  view.restoreView = async () => {}
  const template = view.renderRange({generation: 8, segment: {start: 0, size: 16, members, counts: new Map()}})
  assert.match(textOf(template), /Page 1 of 2/)
  const buttons = handlers(template, '@click=').filter(fn => fn.toString().includes('changePage'))
  buttons[1]()
  assert.equal(window.location.searchParams.get('rangePage'), '2')
})

test('restores deep links, selection and paginated ranges', async t => {
  const {window} = browserEnvironment(t, '/plugin/research-progress/overview?root=I1&generations=8&line=all&range=8:0&rangePage=2&selected=0')
  const {view} = await makeView()
  const root = {handle: 'root', gramps_id: 'I1'}
  const rows = [[{key: '', person: root}]]
  for (let i = 1; i <= 8; i++) rows.push(Array.from({length: i === 8 ? 12 : 1}, (_, n) => ({key: n.toString(2).padStart(i, '0'), person: root})))
  view.active = true
  view.appState = {apiGet() {}, settings: {}}
  view.rootId = 'I1'
  view.depth = 8
  view.result = {rows, checklists: new Map([['root', {items: [], band: 'Vitals cited'}]]), citations: new Map()}
  let selected
  view.select = async slot => { selected = slot }
  await view.restoreView()
  assert.equal(view.branchKey, 'all')
  assert.equal(view.rangeKey, '8:0')
  assert.equal(view.rangePage, 1) // The first four positions fit on one page.
  assert.equal(selected, rows[1][0])
  assert.match(textOf(view.renderChart()), /Generation 8/)
  window.location = new URL('/somewhere-else', window.location)
  view.writeView({rootId: 'I2'})
  await view.restoreView()
  assert.equal(window.location.pathname, '/somewhere-else')
})

test('shows named, completed, unavailable, and error states', async t => {
  browserEnvironment(t)
  const {view} = await makeView()
  const person = {handle: 'p', gramps_id: 'I1', profile: {name_given: 'Alex', name_surname: 'Example', name_suffix: 'Jr', birth: {date: 'about 1900'}} , attribute_list: [{type: 'Research Progress: Completion', value: 'Done'}]}
  const checklist = {items: [], cited: 1, applicable: 1, excluded: 1, band: 'Vitals cited', needsReview: false}
  view.active = true
  view.loading = true
  view.problem = 'Synthetic failure'
  view.rootPerson = person
  view.depth = 1
  view.result = {rows: [[{key: '', person}], [{key: '0', person}]], checklists: new Map([['p', checklist]])}
  view.selected = {key: '0', person}
  view.evidenceProblem = true
  view.completionProblem = {handle: 'p'}
  let result = textOf(view.render())
  for (const text of ['Alex Example Jr (1900)', 'Synthetic failure', 'Checking living status', 'Citation details could not load', 'research status could not be saved', 'excluded']) assert.match(result, new RegExp(text.replace(/[()]/g, '\\$&')))
  assert.match(result, /Done/)
  view.selected = {key: '1', state: 'review', child: person}
  assert.match(textOf(view.renderSelection()), /Review the available parent-family records/)
  view.active = false
  assert.equal(typeof view.render(), 'symbol')
})

test('invokes chart controls, previews, root picker, and completed status actions', async t => {
  browserEnvironment(t)
  const {view} = await makeView()
  const person = {handle: 'p', gramps_id: 'I1', attribute_list: [{type: 'Research Progress: Completion', value: 'Done'}]}
  const slot = {key: '0', person}
  const checklist = {items: [], cited: 1, applicable: 1, excluded: 0, band: 'Vitals cited', needsReview: false}
  view.active = true
  view.appState = {apiGet() {}, apiPut() {}, permissions: {canEdit: true, canViewPrivate: true}}
  view.rootId = 'I2'
  view.depth = 1
  view.branchKey = '0'
  view.result = {rows: [[{key: '', person}], [slot]], checklists: new Map([['p', checklist]])}
  view.selected = slot
  let opened = 0, hidden = 0, shown = 0, chosen, rooted, toggled
  view.renderRoot = {querySelector: () => ({open: () => opened++})}
  view.hidePersonPreview = () => { hidden++ }
  view.showPersonPreview = () => { shown++ }
  view.selectOverview = value => { chosen = value }
  view.select = value => { chosen = value }
  view.setRoot = value => { rooted = value }
  view.toggleDone = value => { toggled = value }
  if (!customElements.get('grampsjs-object-preview')) customElements.define('grampsjs-object-preview', class {})
  const template = view.render()
  handlers(template, '@click=').find(fn => fn.toString().includes("querySelector('grampsjs-form-select-object')"))()
  assert.equal(opened, 1)
  let legend = false
  view.renderRoot = {querySelector: () => ({showModal: () => { legend = true }})}
  handlers(view.renderLegendControl(), '@click=')[0]()
  assert.equal(legend, true)
  handlers(template, '@click=').find(handler => handler.toString().includes("closest('dialog')"))({
    currentTarget: {closest: () => ({close: () => { legend = false }})},
  })
  assert.equal(legend, false)
  for (const handler of handlers(template, '@scroll=')) handler()
  assert.equal(hidden, 2)
  const cell = view.cell(slot, 'overview')
  handlers(cell, '@mouseenter=')[0]({currentTarget: {}})
  handlers(cell, '@mouseleave=')[0]({currentTarget: {}})
  handlers(cell, '@click=')[0]()
  assert.equal(shown, 1)
  assert.equal(chosen, slot)
  handlers(view.cell(slot, 'branch'), '@click=')[0]()
  assert.equal(chosen, slot)
  const detail = view.renderSelection()
  assert.match(textOf(detail), /Reopen/)
  handlers(detail, '@click=').find(fn => fn.toString().includes('this.setRoot'))()
  handlers(detail, '@click=').find(fn => fn.toString().includes('this.toggleDone'))()
  assert.equal(rooted, person)
  assert.equal(toggled, person)
})

test('deep chart filters, segments and previous page invoke navigation', async t => {
  browserEnvironment(t)
  const {view} = await makeView()
  const person = {handle: 'p', gramps_id: 'I1'}
  const rows = Array.from({length: 9}, (_, depth) => [{key: '0'.repeat(depth), person}])
  view.result = {rows, checklists: new Map([['p', {band: 'Vitals cited'}]])}
  view.depth = 8
  view.branchKey = 'all'
  let line, segment
  view.chooseLine = value => { line = value }
  view.chooseSegment = (generation, value) => { segment = {generation, value} }
  const chart = view.renderDeepOverview(rows)
  const clicks = handlers(chart, '@click=')
  clicks.find(fn => fn.toString().includes("this.chooseLine('all')"))()
  assert.equal(line, 'all')
  clicks.find(fn => fn.toString().includes('this.chooseLine(slot.key)'))()
  assert.equal(line, '00')
  clicks.find(fn => fn.toString().includes('this.chooseSegment'))()
  assert.ok(segment.value.members.length)
  view.active = true
  view.rangeKey = '8:0'
  view.rangePage = 2
  view.restoreView = async () => {}
  const members = Array.from({length: 10}, () => ({key: '0', person}))
  const range = view.renderRange({generation: 8, segment: {start: 0, size: 16, members, counts: new Map()}})
  handlers(range, '@click=').find(fn => fn.toString().includes('changePage(this.rangePage - 1)'))()
  assert.equal(window.location.searchParams.get('rangePage'), null)
})

test('theme observer follows theme changes and branch selection preserves the active line', async t => {
  browserEnvironment(t)
  const original = globalThis.MutationObserver
  let callback
  globalThis.MutationObserver = class { constructor(fn) { callback = fn } observe() {} disconnect() {} }
  t.after(() => { globalThis.MutationObserver = original })
  const {view} = await makeView()
  callback()
  assert.equal(view.hasAttribute('data-dark-theme'), true)
  document.documentElement.dataset.theme = 'light'
  callback()
  assert.equal(view.hasAttribute('data-dark-theme'), false)
  const parent = {gramps_id: 'parent', primary_name: {surname_list: [{surname: 'Parent'}]}}
  const first = {key: '00', person: {gramps_id: 'first', primary_name: {surname_list: [{surname: 'First'}]}}}
  const second = {key: '01', person: {gramps_id: 'second', primary_name: {surname_list: [{surname: 'Second'}]}}}
  view.result = {rows: [[], [{key: '0', person: parent}], [first, second]]}
  view.branchKey = '01'
  view.select = () => {}
  view.selectOverview(view.result.rows[1][0])
  assert.equal(view.branchKey, '01')
})

test('renders empty, dense, and alternative record display states', async t => {
  browserEnvironment(t)
  const {view} = await makeView()
  view.active = true
  view.appState = {apiGet() {}}
  view.loading = false
  view.problem = ''
  assert.match(textOf(view.render()), /Root person/)
  const person = {handle: 'p', gramps_id: 'I1', primary_name: {suffix: 'III'}}
  const checklist = {items: [], cited: 0, applicable: 0, excluded: 0, band: 'Needs review'}
  view.result = {rows: Array.from({length: 7}, (_, i) => i === 0 ? [{key: '', person}] : []), checklists: new Map([['p', checklist]])}
  view.depth = 6
  view.branchKey = ''
  let content = textOf(view.render())
  assert.match(content, /Family line/)
  assert.match(content, /III/)
  assert.match(textOf(view.renderLegend(true)), /Beyond known parents/)
  assert.match(textOf(view.renderEvent({date: {text: '1900'}, place: 'P1'}, 'Open')), /Place details unavailable/)
  view.evidence = {citations: new Map([['c', {source_handle: 'missing'}]]), sources: new Map()}
  content = textOf(view.renderItem({label: 'Birth', state: 'recorded', event: {citation_list: ['c']}}))
  assert.match(content, /Source details unavailable/)
  person.primary_name = {}
  person.profile = {name_display: 'Display name'}
  assert.match(textOf(view.cell({key: '', person}, 'branch')), /Display name/)
  delete person.profile
  delete person.gramps_id
  assert.match(textOf(view.cell({key: '', person}, 'branch')), /Unnamed person/)
})

test('handles permission changes, absent API, and ignored preview and completion actions', async t => {
  browserEnvironment(t)
  const {view} = await makeView()
  view.scheduleUpdate = () => {}
  view.createRenderRoot = () => ({querySelector: () => ({reset() {}})})
  view.connectedCallback()
  view.active = true
  view.appState = {apiGet() {}, permissions: {canViewPrivate: false}, dbInfo: {database: {id: 'tree'}}}
  let restored = 0
  view.restoreView = async () => { restored++ }
  view.updated(new Map([['appState', {apiGet() {}, permissions: {canViewPrivate: true}, dbInfo: {database: {id: 'tree'}}}]]))
  assert.equal(restored, 1)
  view.appState = {settings: {homePerson: 'I1'}, permissions: {}, dbInfo: {database: {id: 'tree'}}}
  view.updated(new Map([['appState', {apiGet() {}, permissions: {}, dbInfo: {database: {id: 'tree'}}}]]))
  assert.equal(view.result, undefined)
  const anchor = {getBoundingClientRect: () => ({})}
  window.matchMedia = () => ({matches: true})
  view.showPersonPreview(anchor, 'I1')
  assert.equal(view.previewAnchor, undefined)
  await view.toggleDone({handle: 'p'})
  assert.equal(view.completionWrite, undefined)
  view.disconnectedCallback()
})

test('defaults invalid depth and reloads when home or API arrives', async t => {
  const {window} = browserEnvironment(t, '/plugin/research-progress/overview?generations=invalid')
  const {view} = await makeView()
  view.active = true
  view.appState = {apiGet() {}, settings: {}}
  await view.restoreView()
  assert.equal(view.depth, 5)
  view.renderRoot = {querySelector: () => ({reset() {}})}
  let restored = 0
  view.restoreView = async () => { restored++ }
  view.rootId = ''
  const apiGet = () => {}
  view.appState = {apiGet, settings: {homePerson: 'I1'}, permissions: {}, dbInfo: {database: {id: 'same'}}}
  view.updated(new Map([['appState', {apiGet, settings: {}, permissions: {}, dbInfo: {database: {id: 'same'}}}]]))
  assert.equal(restored, 1)
  view.rootId = 'I1'
  view.updated(new Map([['appState', {settings: {}, permissions: {}, dbInfo: {database: {id: 'same'}}}]]))
  assert.equal(restored, 2)
  assert.equal(window.location.searchParams.get('generations'), 'invalid')
  view.setRoot(null)
  assert.equal(view.rootId, 'I1')
})

test('discards stale chart loads and evidence after session changes', async t => {
  browserEnvironment(t)
  const {view} = await makeView()
  view.active = true
  view.rootId = 'I1'
  view.depth = 1
  let release
  view.appState = {apiGet: () => new Promise(resolve => { release = resolve })}
  const loading = view.load()
  view.request = Symbol('replacement')
  release({data: [{handle: 'p', gramps_id: 'I1', parent_family_list: ['f']}]})
  assert.equal(await loading, false)
  assert.equal(view.result, undefined)
  let releaseSource
  const person = {handle: 'p', gramps_id: 'I1'}
  const slot = {key: '0', person}
  view.result = {citations: new Map([['c', {handle: 'c', source_handle: 's'}]]), checklists: new Map([['p', {items: [{event: {citation_list: ['c']}}]}]])}
  view.appState = {apiGet: () => new Promise(resolve => { releaseSource = resolve })}
  const selecting = view.select(slot)
  await view.select({key: '1', state: 'missing'})
  releaseSource({data: []})
  await selecting
  assert.equal(view.evidence, undefined)
  assert.equal(view.selected.state, 'missing')
})

test('ignores a completion response from a different tree', async t => {
  browserEnvironment(t)
  const {view} = await makeView()
  const person = {handle: 'p', gramps_id: 'I1'}
  let finish
  view.appState = {apiGet: async () => ({data: person, etag: '"1"'}), apiPut: () => new Promise(resolve => { finish = resolve }), permissions: {canEdit: true, canViewPrivate: true}, dbInfo: {database: {id: 'old'}}}
  view.result = {rows: [[{person}]]}
  const saving = view.toggleDone(person)
  await Promise.resolve()
  view.appState = {...view.appState, dbInfo: {database: {id: 'new'}}}
  finish({data: []})
  await saving
  assert.equal(person.attribute_list, undefined)
})

test('does not restore an obsolete URL after a chart load', async t => {
  const {window} = browserEnvironment(t)
  const {view} = await makeView()
  view.active = true
  let release
  view.appState = {apiGet: () => new Promise(resolve => { release = resolve })}
  const restoring = view.restoreView()
  window.location = new URL('/elsewhere', window.location)
  release({data: [{handle: 'root', gramps_id: 'I1'}]})
  await restoring
  assert.equal(window.location.pathname, '/elsewhere')
  assert.equal(view.result, undefined)
})

test('ignores replaced requests after loading and after an error', async t => {
  browserEnvironment(t)
  const {view} = await makeView()
  view.active = true
  view.rootId = 'I1'
  view.depth = 1
  let release
  view.appState = {apiGet: async path => path.startsWith('/api/events/')
    ? new Promise(resolve => { release = resolve })
    : {data: [{handle: 'p', gramps_id: 'I1', event_ref_list: [{ref: 'birth'}]}]}}
  const loading = view.load()
  while (!release) await Promise.resolve()
  const pedigree = view.result
  assert.equal(pedigree.root.gramps_id, 'I1')
  assert.equal(pedigree.checklists, undefined)
  view.request = Symbol('newer')
  release({data: []})
  assert.equal(await loading, false)
  assert.equal(view.result, pedigree)
  release = undefined
  const evidenceFailure = view.load()
  while (!release) await Promise.resolve()
  release({error: 'unavailable'})
  assert.equal(await evidenceFailure, false)
  assert.equal(view.result.root.gramps_id, 'I1')
  assert.equal(view.result.checklists, undefined)
  assert.match(view.problem, /Vital records and citations could not load/)
  release = undefined
  const successful = view.load()
  while (!release) await Promise.resolve()
  const [slot] = view.result.rows[0]
  await view.select(slot)
  const pending = textOf(view.render())
  assert.match(pending, /Loading vital records and citations/)
  assert.match(pending, /Vitals unassessed/)
  assert.doesNotMatch(pending, /Refresh citations/)
  release({data: []})
  assert.equal(await successful, true)
  assert.equal(view.selected, slot)
  assert.match(textOf(view.renderSelection()), /Refresh citations/)
  let releaseRoot
  view.appState = {apiGet: () => new Promise(resolve => { releaseRoot = resolve })}
  const replacedPedigree = view.load()
  view.request = Symbol('newer')
  releaseRoot({data: [{handle: 'p', gramps_id: 'I1'}]})
  assert.equal(await replacedPedigree, false)
  assert.equal(view.result, undefined)
  let fail
  view.appState = {apiGet: () => new Promise((_, reject) => { fail = reject })}
  const failing = view.load()
  view.request = Symbol('newer')
  fail(new Error('network'))
  assert.equal(await failing, false)
  assert.equal(view.problem, '')
})

test('handles completion after a chart is cleared and renders empty parent slots', async t => {
  browserEnvironment(t)
  const {view} = await makeView()
  const person = {handle: 'p', gramps_id: 'I1'}
  let finish
  view.appState = {apiGet: async () => ({data: person, etag: '"1"'}), apiPut: () => new Promise(resolve => { finish = resolve }), permissions: {canEdit: true, canViewPrivate: true}, dbInfo: {database: {id: 'tree'}}}
  view.result = {rows: [[{person}]], checklists: new Map()}
  assert.match(textOf(view.cell({key: '0', state: 'missing'}, 'branch')), /Parent not recorded/)
  const saving = view.toggleDone(person)
  await Promise.resolve()
  view.result = undefined
  finish({data: []})
  await saving
  assert.equal(view.completionProblem, undefined)
})

test('renders and persists research workflow panels without changing factual scoring', async t => {
  const {view} = await makeView()
  await exerciseResearchPanelContract(view, assert, t)
})

test('reveals an overview selection in the branch pane', async () => {
  const {view} = await makeView()
  await exerciseOverviewScrolling(view, assert)
})

test('previews record links and suppresses navigation after a touch hold', async t => {
  const {events} = browserEnvironment(t)
  const {view} = await makeView()
  if (!customElements.get('grampsjs-object-preview')) customElements.define('grampsjs-object-preview', class {})
  view.addEventListener('nav', event => events.push(event))
  const link = view.link('event', {gramps_id: 'E/1'}, 'Open event')
  const handle = (name, event) => link.values[link.strings.findIndex(part => part.endsWith(`@${name}=`))](event)
  let focusVisible = false
  const button = {matches: () => focusVisible, isConnected: true, getBoundingClientRect: () => ({x: 10})}
  const base = {currentTarget: button, pointerId: 1, clientX: 10, clientY: 10, isPrimary: true}
  const mouse = {...base, pointerType: 'mouse'}
  const touch = {...base, pointerType: 'touch'}
  handle('pointerenter', touch)
  handle('focus', mouse)
  assert.equal(events.length, 0)
  const registryGet = customElements.get
  try {
    customElements.get = () => undefined
    handle('pointerenter', mouse)
    assert.equal(events.length, 0)
  } finally {
    customElements.get = registryGet
  }
  handle('pointerenter', mouse)
  assert.equal(events.at(-1).detail.grampsId, 'E/1')
  handle('pointerleave', touch)
  assert.equal(events.at(-1).type, 'object:preview-show')
  handle('pointerleave', mouse)
  focusVisible = true
  handle('focus', mouse)
  assert.equal(events.at(-1).type, 'object:preview-show')
  handle('blur', mouse)
  assert.equal(events.at(-1).type, 'object:preview-hide')

  t.mock.timers.enable({apis: ['setTimeout']})
  handle('pointerdown', {...touch, isPrimary: false})
  handle('pointerdown', mouse)
  handle('pointermove', touch)
  handle('pointerdown', touch)
  handle('pointermove', {...touch, clientX: 11})
  handle('pointermove', {...touch, clientX: 30})
  t.mock.timers.tick(500)
  assert.equal(events.at(-1).type, 'object:preview-hide')

  button.isConnected = false
  handle('pointerdown', touch)
  t.mock.timers.tick(500)
  assert.equal(events.at(-1).type, 'object:preview-hide')
  button.isConnected = true
  handle('pointerdown', touch)
  t.mock.timers.tick(500)
  assert.equal(events.at(-1).detail.pinned, true)
  let prevented = false
  handle('contextmenu', {...touch, preventDefault: () => { prevented = true }})
  assert.equal(prevented, true)
  handle('pointerup', touch)
  handle('click', {...touch, button: 0, detail: 1, preventDefault() {}})
  assert.equal(events.at(-1).type, 'object:preview-show')
  handle('click', {...touch, button: 0, detail: 0, preventDefault() {}})
  assert.equal(events.at(-1).detail.path, 'event/E%2F1')
})

test('shows native task priorities and preserves custom values', () => exerciseTaskPriorityOptions(assert))

test('uses native customizable selects when the browser supports them', t => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'CSS')
  Object.defineProperty(globalThis, 'CSS', {configurable: true, value: {supports: () => true}})
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'CSS', descriptor)
    else delete globalThis.CSS
  })
  exerciseTaskPriorityOptions(assert)
  assert.match(textOf(taskControl('status', 'Open')), /selectedcontent/)
})

test('restoring a selected person focuses the checklist heading', async t => {
  const {window} = browserEnvironment(t, '/plugin/research-progress/overview?root=I1&generations=1&selected=0')
  const {view} = await makeView()
  const root = {handle: 'root', gramps_id: 'I1'}
  const slot = {key: '0', person: {handle: 'parent', gramps_id: 'I2'}}
  view.active = true
  view.rootId = 'I1'
  view.depth = 1
  view.appState = {apiGet: async () => ({data: []})}
  view.result = {rows: [[{key: '', person: root}], [slot]]}
  view.select = async value => { view.selected = value }
  Object.defineProperty(view, "updateComplete", {value: Promise.resolve()})
  let focused = false
  view.renderRoot = {querySelector: selector => selector === '#selected-checklist' ? {focus: () => { focused = true }} : null}
  await view.restoreView()
  assert.equal(view.selected, slot)
  assert.equal(focused, true)
  assert.equal(window.location.searchParams.get('selected'), '0')
})
