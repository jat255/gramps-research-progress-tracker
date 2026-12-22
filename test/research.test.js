import assert from 'node:assert/strict'
import test from 'node:test'
import {loadEvidence, loadResearch} from '../src/api.js'
import {buildPedigree, vitalChecklist} from '../src/model.js'

const ref = (handle, role = 'Primary') => ({ref: handle, role})
const person = (handle, extra = {}) => ({handle, gramps_id: handle, ...extra})
const family = (handle, father, mother, child, extra = {}) => ({
  handle, father_handle: father, mother_handle: mother,
  child_ref_list: [{ref: child, frel: 'Birth', mrel: 'Birth'}],
  ...extra,
})
const byHandle = values => new Map(values.map(value => [value.handle, value]))

test('repeat positions share a person and missing lines stop at the frontier', () => {
  const root = person('root', {parent_family_list: ['parent']})
  const left = person('left', {parent_family_list: ['left-parent']})
  const right = person('right', {parent_family_list: ['right-parent']})
  const repeated = person('repeated', {parent_family_list: ['cycle']})
  const rows = buildPedigree(root, 3, byHandle([root, left, right, repeated]), byHandle([
    family('parent', 'left', 'right', 'root'),
    family('left-parent', 'repeated', '', 'left'),
    family('right-parent', 'repeated', '', 'right'),
    family('cycle', 'root', '', 'repeated'),
  ]))
  assert.deepEqual(rows[2].map(slot => [slot.key, slot.person?.handle ?? slot.state]), [
    ['00', 'repeated'], ['01', 'missing'], ['10', 'repeated'], ['11', 'missing'],
  ])
  assert.equal(rows[2][0].person, rows[2][2].person)
  assert.deepEqual(rows[3].map(slot => slot.key), ['000', '001', '100', '101'])
  assert.equal(rows[3][0].reason, 'Circular parent link')
})

test('non-birth and competing parents stay unresolved', () => {
  const root = person('root', {parent_family_list: ['a', 'b']})
  const rows = buildPedigree(root, 1, byHandle([root]), byHandle([
    family('a', 'first', 'adoptive', 'root', {child_ref_list: [{ref: 'root', frel: 'Birth', mrel: 'Adopted'}]}),
    family('b', 'second', '', 'root'),
  ]))
  assert.deepEqual(rows[1].map(slot => slot.reason), ['Conflicting birth-parent links', 'Parent relationship: Adopted'])
})

test('designated birth beats an earlier alternate, proxy death is marked, and family marriages are separate', () => {
  const root = person('root', {
    family_list: ['married', 'unmarried'],
    birth_ref_index: 1,
    event_ref_list: [ref('alternate'), ref('birth'), ref('burial'), ref('witness', 'Witness')],
  })
  const items = vitalChecklist(root, byHandle([
    family('married', 'root', '', '', {type: 'Married', event_ref_list: [ref('marriage', 'Family')]}),
    family('unmarried', 'root', '', '', {type: 'Unmarried'}),
  ]), byHandle([
    {handle: 'alternate', type: 'Birth', profile: {date: '1901'}},
    {handle: 'birth', type: 'Birth', profile: {date: 'about 1900'}, citation_list: ['citation']},
    {handle: 'burial', type: 'Burial'},
    {handle: 'witness', type: 'Death'},
    {handle: 'marriage', type: 'Marriage', citation_list: ['same-citation']},
  ]))
  assert.equal(items.band, 'Vitals recorded')
  assert.equal(items.cited, 2)
  assert.equal(items.applicable, 3)
  assert.equal(items.items[0].event.handle, 'birth')
  assert.equal(items.items[0].review, true)
  assert.equal(items.items[1].proxy, true)
  assert.deepEqual(items.items.slice(2).map(item => item.state), ['cited', 'excluded'])
})

function fixtures(records) {
  const calls = []
  const apiGet = async path => {
    const url = new URL(path, 'http://localhost')
    const kind = url.pathname.split('/')[2]
    const ids = url.searchParams.get('handles')?.split(',')
    calls.push([kind, ids])
    return {data: (records[kind] ?? []).filter(record =>
      ids?.includes(record.handle) ?? record.gramps_id === url.searchParams.get('gramps_id')
    )}
  }
  return {apiGet, calls}
}

test('uses batched visible records and does not expand an omitted parent', async () => {
  const root = person('root', {parent_family_list: ['a'], event_ref_list: [ref('birth')]})
  const {apiGet, calls} = fixtures({
    people: [root, person('visible')],
    families: [family('a', 'visible', 'hidden', 'root')],
    events: [{handle: 'birth', type: 'Birth', citation_list: ['citation']}],
    citations: [{handle: 'citation', source_handle: 'source'}],
    sources: [{handle: 'source', title: 'Register'}],
  })
  const research = await loadResearch(apiGet, 'root', 2)
  assert.deepEqual(research.rows[1].map(slot => slot.person?.handle ?? slot.state), ['visible', 'unavailable'])
  assert.deepEqual(research.rows[2].map(slot => slot.key), ['00', '01'])
  assert.deepEqual(calls.filter(([kind]) => kind === 'people'), [
    ['people', undefined], ['people', ['visible', 'hidden']],
  ])
  assert.equal(calls.some(([kind]) => kind === 'citations'), false)
  const evidence = await loadEvidence(apiGet, research.checklists.get('root').items)
  assert.equal(evidence.sources.get('source').title, 'Register')
})

test('distinguishes a failed API read from an absent record', async () => {
  await assert.rejects(loadResearch(async () => ({error: true}), 'root', 1), /could not load/)
  assert.equal(await loadResearch(async () => ({data: []}), 'root', 1), null)
})

test('a family marked Married without a marriage event has an actionable gap', () => {
  const root = person('root', {family_list: ['married']})
  const checklist = vitalChecklist(root, byHandle([
    family('married', 'root', '', '', {type: 'Married'}),
  ]), byHandle([]))
  assert.equal(checklist.items.find(item => item.label === 'Marriage').state, 'missing')
})
