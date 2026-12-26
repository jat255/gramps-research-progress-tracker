import {register} from '/dist/plugin.js'

class Icon extends HTMLElement {
  set path(value) {
    this.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="${value}"></path></svg>`
  }
}
customElements.define('grampsjs-icon', Icon)
customElements.define('grampsjs-form-select-object', class extends HTMLElement { reset() {} })
await register({ready: async () => {}, registerView: () => {}})

const names = [
  ['Clara', 'Bennett'], ['Henry', 'Bennett'], ['Margaret', 'Ellis'],
  ['Arthur', 'Bennett'], ['Alice', 'Morgan'], ['William', 'Ellis'], ['Rose', 'Foster'],
  ['James', 'Bennett'], ['Eleanor', 'Hart'], ['Thomas', 'Morgan'], ['Grace', 'Reed'],
  ['Edward', 'Ellis'], ['Mary', 'Hayes'], ['Samuel', 'Foster'], ['Jane', 'Brooks'],
  ['George', 'Bennett'], ['Sarah', 'Wells'], ['Charles', 'Hart'], ['Emily', 'Cole'],
  ['Joseph', 'Morgan'], ['Anna', 'Price'], ['Robert', 'Reed'], ['Lucy', 'Stone'],
  ['Frederick', 'Ellis'], ['Martha', 'Hill'], ['Daniel', 'Hayes'], ['Ada', 'King'],
  ['Peter', 'Foster'], ['Harriet', 'Gray'], ['John', 'Brooks'], ['Florence', 'Bell'],
]
const records = {people: [], families: [], events: [], citations: [], sources: []}
for (const [index, [given, surname]] of names.entries()) {
  const handle = `p${index}`
  const year = 1985 - Math.floor(Math.log2(index + 1)) * 27 - index % 7
  const person = {
    handle, gramps_id: `I${String(index + 1).padStart(4, '0')}`,
    primary_name: {first_name: given, surname_list: [{surname}]},
    profile: {birth: {date: String(year)}},
    event_ref_list: [], family_list: [],
  }
  if (index < 15) person.parent_family_list = [`f${index}`]
  if (index > 0) person.family_list = [`f${Math.floor((index - 1) / 2)}`]
  if (index === 3) person.attribute_list = [{type: 'Research Progress: Completion', value: 'Done'}]
  for (const [type, offset] of [['Birth', 0], ['Death', 72]]) {
    if ((type === 'Death' && (index === 0 || index % 5 === 1)) || (type === 'Birth' && index % 9 === 7)) continue
    const event = {handle: `${handle}-${type}`, type, profile: {date: String(year + offset), place: 'Maple County'}, place: 'place'}
    if ((index + offset) % 3 !== 1) {
      const citation = `c-${event.handle}`
      event.citation_list = [citation]
      records.citations.push({handle: citation, source_handle: 'register', page: `Page ${index + 12}`, media_list: [{ref: 'scan'}]})
    }
    records.events.push(event)
    person.event_ref_list.push({ref: event.handle, role: 'Primary'})
  }
  records.people.push(person)
  if (index < 15) {
    const marriage = `marriage${index}`
    records.events.push({handle: marriage, type: 'Marriage', place: 'place', profile: {date: String(year - 2)}, citation_list: ['marriage-citation']})
    records.families.push({handle: `f${index}`, type: 'Married', father_handle: `p${index * 2 + 1}`, mother_handle: `p${index * 2 + 2}`, child_ref_list: [{ref: handle, frel: 'Birth', mrel: 'Birth'}], event_ref_list: [{ref: marriage, role: 'Family'}]})
  }
}
records.citations.push({handle: 'marriage-citation', source_handle: 'register', page: 'Marriage register', media_list: [{ref: 'scan'}]})
records.sources.push({handle: 'register', title: 'Maple County vital records'}, {
  handle: 'screenshot-task', gramps_id: 'S0001', title: 'Confirm the birth register entry', private: true,
  attribute_list: [
    {type: 'Research Progress: Action', value: JSON.stringify([1, JSON.stringify([
      'research-action', 'event-task', 'p3', 'p3-Birth', 'screenshot-task',
    ])])},
    {type: 'Status', value: 'Open'},
    {type: 'Priority', value: '1'},
  ],
})
const apiGet = async path => {
  const url = new URL(path, location.origin)
  const kind = url.pathname.split('/')[2]
  if (kind === 'living') return {data: {living: url.pathname.endsWith('/p0')}}
  if (kind === 'sources' && url.searchParams.has('rules')) {
    return {data: records.sources.filter(source => source.private)}
  }
  const handles = url.searchParams.get('handles')?.split(',')
  return {data: (records[kind] ?? []).filter(record => handles ? handles.includes(record.handle) : record.gramps_id === url.searchParams.get('gramps_id'))}
}
const view = document.querySelector('research-progress-overview')
view.appState = {apiGet, settings: {homePerson: 'I0001'}, permissions: {canAdd: true, canEdit: true, canViewPrivate: true}, apiPost: async () => ({}), apiPut: async () => ({})}
view.active = true
