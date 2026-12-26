import {register} from '/dist/plugin.js'

class Icon extends HTMLElement {
  static observedAttributes = ['path']

  constructor() {
    super()
    this.attachShadow({mode: 'open'}).innerHTML = `
      <style>
        :host { display: inline-flex; width: 24px; height: 24px; vertical-align: middle; }
        svg { display: block; width: 100%; height: 100%; }
      </style>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path/></svg>`
  }

  set path(value) { this.setAttribute('path', value) }
  attributeChangedCallback(_, __, value) {
    this.shadowRoot.querySelector('path').setAttribute('d', value ?? '')
  }
}
customElements.define('grampsjs-icon', Icon)
customElements.define('grampsjs-form-select-object', class extends HTMLElement { reset() {} })
await register({ready: async () => {}, registerView: () => {}})

// Ancestors are ordered breadth-first, with the father before the mother.
const ancestors = [
  ['William', 'Windsor', 1982], ['Charles III', 'Windsor', 1948], ['Diana', 'Spencer', 1961, 1997],
  ['Philip', 'Mountbatten', 1921, 2021], ['Elizabeth II', 'Windsor', 1926, 2022],
  ['John', 'Spencer', 1924, 1992], ['Frances', 'Roche', 1936, 2004],
  ['Andrew', 'of Greece and Denmark', 1882, 1944], ['Alice', 'of Battenberg', 1885, 1969],
  ['George VI', 'Windsor', 1895, 1952], ['Elizabeth', 'Bowes-Lyon', 1900, 2002],
  ['Albert', 'Spencer', 1892, 1975], ['Cynthia', 'Hamilton', 1897, 1972],
  ['Maurice', 'Roche', 1885, 1955], ['Ruth', 'Gill', 1908, 1993],
]
const marriageYears = [1981, 1947, 1954, 1903, 1923, 1919, 1931]
const records = {people: [], families: [], events: [], citations: [], sources: []}
for (const [index, [given, surname, year, death]] of ancestors.entries()) {
  const handle = `p${index}`
  const person = {
    handle, gramps_id: `I${String(index + 1).padStart(4, '0')}`,
    primary_name: {first_name: given, surname_list: [{surname}]},
    profile: {birth: {date: String(year)}},
    event_ref_list: [], family_list: [],
  }
  if (index < marriageYears.length) person.parent_family_list = [`f${index}`]
  if (index > 0) person.family_list = [`f${Math.floor((index - 1) / 2)}`]
  if (index === 3) person.attribute_list = [{type: 'Research Progress: Completion', value: 'Done'}]
  for (const [type, eventYear] of [['Birth', year], ['Death', death]]) {
    if (!eventYear || (type === 'Birth' && index % 9 === 7)) continue
    const event = {handle: `${handle}-${type}`, gramps_id: `E${index * 4 + Number(type === 'Death')}`, type, profile: {date: String(eventYear), place_name: 'Example place'}, place: 'place'}
    if (index === 1 || (index + Number(type === 'Death')) % 3 !== 1) {
      const citation = `c-${event.handle}`
      event.citation_list = [citation]
      records.citations.push({handle: citation, source_handle: 'register', page: `Page ${index + 12}`, media_list: [{ref: 'scan'}]})
    }
    records.events.push(event)
    person.event_ref_list.push({ref: event.handle, role: 'Primary'})
  }
  if (index === 1) {
    const residence = {handle: 'p1-residence', type: 'Residence', place: 'place',
      profile: {date: '1980', place_name: 'Example place'}}
    records.events.push(residence)
    person.event_ref_list.push({ref: residence.handle, role: 'Primary'})
  }
  records.people.push(person)
  if (index < marriageYears.length) {
    const marriage = `marriage${index}`
    records.events.push({handle: marriage, gramps_id: `E${index * 4 + 2}`, type: 'Marriage', place: 'place', profile: {date: String(marriageYears[index]), place_name: 'Example place'}, citation_list: [index === 0 ? 'marriage-no-media' : 'marriage-citation']})
    records.families.push({handle: `f${index}`, gramps_id: `F${index}`, type: 'Married', father_handle: `p${index * 2 + 1}`, mother_handle: `p${index * 2 + 2}`, child_ref_list: [{ref: handle, frel: 'Birth', mrel: 'Birth'}], event_ref_list: [{ref: marriage, role: 'Family'}]})
  }
}
records.citations.push({handle: 'marriage-citation', source_handle: 'register', page: 'Marriage register', media_list: [{ref: 'scan'}]})
records.citations.push({handle: 'marriage-no-media', source_handle: 'register', page: 'Marriage register', media_list: []})
records.sources.push({handle: 'register', title: 'Example vital records'}, {
  handle: 'screenshot-task', gramps_id: 'S0001', title: 'Confirm the birth register entry', private: true,
  attribute_list: [
    {type: 'Research Progress: Action', value: JSON.stringify([1, JSON.stringify([
      'research-action', 'event-task', 'p1', 'p1-Birth', 'screenshot-task',
    ])])},
    {type: 'Status', value: 'Open'},
    {type: 'Priority', value: '1'},
  ],
})
const apiGet = async path => {
  const url = new URL(path, location.origin)
  const kind = url.pathname.split('/')[2]
  if (kind === 'living') return {data: {living: ['p0', 'p1'].includes(url.pathname.split('/').at(-1))}}
  if (kind === 'sources' && url.searchParams.has('rules')) {
    return {data: records.sources.filter(source => source.private)}
  }
  if (kind === 'sources' && url.pathname.split('/')[3]) {
    const handle = decodeURIComponent(url.pathname.split('/')[3])
    const source = records.sources.find(record => record.handle === handle)
    return source ? {data: source, etag: '"fixture"'} : {error: true, errorDetail: {status: 404}}
  }
  const handles = url.searchParams.get('handles')?.split(',')
  return {data: (records[kind] ?? []).filter(record => handles ? handles.includes(record.handle) : record.gramps_id === url.searchParams.get('gramps_id'))}
}
const view = document.querySelector('research-progress-overview')
view.appState = {apiGet, settings: {homePerson: 'I0001'}, permissions: {canAdd: true, canEdit: true, canViewPrivate: true}, apiPost: async () => ({}), apiPut: async () => ({})}
view.active = true

const taskShot = new URLSearchParams(location.search).get('taskShot')
if (taskShot) {
  while (!view.selected?.person || !view.personTasksPanel?.entries) {
    await new Promise(resolve => requestAnimationFrame(resolve))
  }
  const {person} = view.selected
  if (taskShot === 'list') await view.openPersonTasks(person)
  else {
    const event = view.result.events.get('p1-Birth')
    await view.openResearchAction(['event-task', person.handle, event.handle, 'screenshot-draft'],
      '', undefined, 'Confirm the birth register entry')
  }
  await view.updateComplete
  const style = document.createElement('style')
  style.textContent = '.chart-header, .pedigree-panel { display: none; } main { padding: 0; }'
  view.renderRoot.append(style)
  if (taskShot === 'form') {
    const form = view.renderRoot.querySelector('.person-task-form')
    form.querySelector('.task-additional-fields').open = true
    form.elements.scope.value = 'Search the civil birth index and request the matching register entry.'
    form.elements.rationale.value = 'Confirm the birthplace against the original record.'
  }
}
