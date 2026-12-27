import {livingEstimateCases} from './living-estimate-cases.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import {isResearchDone, loadEvidence, loadResearch, loadSpouses, setResearchDone} from '../src/api.js'
import {buildPedigree, vitalChecklist} from '../src/model.js'
import {summarizeGeneration} from '../src/overview.js'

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
  ]), {citations: byHandle([
    {handle: 'citation', media_list: [{ref: 'scan'}]},
    {handle: 'same-citation', media_list: [{ref: 'marriage-scan'}]},
  ])})
  assert.equal(items.band, 'Needs citation')
  assert.equal(items.cited, 2)
  assert.equal(items.applicable, 3)
  assert.equal(items.items[0].event.handle, 'birth')
  assert.equal(items.items[0].review, true)
  assert.deepEqual(items.items[0].alternatives.map(event => event.handle), ['alternate'])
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
    citations: [{handle: 'citation', source_handle: 'source', media_list: [{ref: 'scan'}]}],
    sources: [{handle: 'source', title: 'Register'}],
  })
  const research = await loadResearch(apiGet, 'root', 2)
  assert.deepEqual(research.rows[1].map(slot => slot.person?.handle ?? slot.state), ['visible', 'unavailable'])
  assert.deepEqual(research.rows[2].map(slot => slot.key), ['00', '01'])
  assert.deepEqual(calls.filter(([kind]) => kind === 'people'), [
    ['people', undefined], ['people', ['visible', 'hidden']],
  ])
  assert.deepEqual(calls.filter(([kind]) => kind === 'citations'), [['citations', ['citation']]])
  const evidence = await loadEvidence(apiGet, research.checklists.get('root').items, research.citations)
  assert.deepEqual(calls.filter(([kind]) => kind === 'citations'), [['citations', ['citation']]])
  assert.equal(evidence.sources.get('source').title, 'Register')
})

test('distinguishes a failed API read from an absent record', async () => {
  await assert.rejects(loadResearch(async () => ({error: true}), 'root', 1), /could not load/)
  assert.equal(await loadResearch(async () => ({data: []}), 'root', 1), null)
  await assert.rejects(loadResearch(async () => { throw new Error('Network failure') }, 'root', 1), /Network failure/)
})

test('treats only a root lookup returning HTTP 404 as an absent person', async () => {
  const notFound = {error: 'Not Found', errorDetail: {status: 404}}
  assert.equal(await loadResearch(async () => notFound, 'root', 1), null)
  await assert.rejects(loadResearch(async () => ({
    error: 'Server error', errorDetail: {status: 500},
  }), 'root', 1), /could not load/)
  await assert.rejects(loadResearch(async path => path.includes('gramps_id=')
    ? {data: [person('root', {parent_family_list: ['family']})]}
    : notFound, 'root', 1), /could not load/)
})

test('a family marked Married without a marriage event has an actionable gap', () => {
  const root = person('root', {family_list: ['married']})
  const checklist = vitalChecklist(root, byHandle([
    family('married', 'root', '', '', {type: 'Married'}),
  ]), byHandle([]))
  assert.equal(checklist.items.find(item => item.label === 'Marriage').state, 'missing')
})

test('keeps unresolved death and marriage applicability outside the vital count', () => {
  const root = person('root', {event_ref_list: [ref('birth')]})
  const checklist = vitalChecklist(root, byHandle([]), byHandle([
    {handle: 'birth', type: 'Birth', citation_list: ['source']},
  ]), {citations: byHandle([{handle: 'source', media_list: [{ref: 'scan'}]}])})
  assert.equal(checklist.applicable, 1)
  assert.equal(checklist.cited, 1)
  assert.equal(checklist.needsReview, true)
  assert.deepEqual(checklist.items.slice(1).map(item => [item.label, item.state, item.reason]), [
    ['Death', 'review', 'No death or burial is visible, and visible records do not establish whether a death record applies.'],
    ['Marriage', 'review', 'No marriage or established exclusion is visible.'],
  ])
})

test('does not infer living status from a missing death or from the Gramps estimate', async () => {
  const root = person('root', {parent_family_list: ['parents'], family_list: ['married']})
  const {apiGet} = fixtures({
    people: [root, person('unknown'), person('deceased', {event_ref_list: [ref('death')]})],
    families: [family('parents', 'unknown', 'deceased', 'root'), family('married', 'root', '', '', {type: 'Married'})],
    events: [{handle: 'death', type: 'Death'}],
  })
  const lookups = []
  const research = await loadResearch(async path => {
    if (!path.startsWith('/api/living/')) return apiGet(path)
    lookups.push(path)
    return {data: {living: true}}
  }, 'root', 1)
  const checklist = research.checklists.get('root')
  assert.equal(checklist.items.find(item => item.label === 'Death').state, 'review')
  assert.equal(checklist.excluded, 0)
  assert.equal(checklist.applicable, 2)
  assert.equal(checklist.needsReview, true)
  assert.equal(research.checklists.get('unknown').items.find(item => item.label === 'Death').state, 'review')
  assert.equal(research.checklists.get('deceased').items.find(item => item.label === 'Death').state, 'recorded')
  assert.deepEqual(lookups, [])
})

test('marks an unavailable family for review and still checks other unions', () => {
  const root = person('root', {family_list: ['hidden', 'visible']})
  const families = byHandle([family('visible', 'root', 'spouse', '', {type: 'Married'})])
  const checklist = vitalChecklist(root, families, byHandle([]))

  assert.deepEqual(checklist.items.filter(item => item.label === 'Marriage').map(item => item.state), [
    'unavailable', 'missing',
  ])
  assert.equal(checklist.needsReview, true)
  assert.equal(checklist.applicable, 2)
})

test('uses the same marriage evidence for both partners and counts exclusions separately', () => {
  const options = {family_list: ['together', 'unmarried']}
  const first = person('first', options)
  const second = person('second', options)
  const marriage = {handle: 'marriage', type: 'Marriage', citation_list: ['citation']}
  const families = byHandle([
    family('together', 'first', 'second', '', {event_ref_list: [ref('marriage')]}),
    family('unmarried', 'first', 'second', '', {type: 'Unmarried'}),
  ])
  const events = byHandle([marriage])
  for (const partner of [first, second]) {
    const checklist = vitalChecklist(partner, families, events)
    assert.equal(checklist.items[2].event, marriage)
    assert.equal(checklist.items[2].spouseHandle, partner === first ? 'second' : 'first')
    assert.equal(checklist.applicable, 2)
    assert.equal(checklist.excluded, 1)
  }
})

test('completion preserves person data and retries against the latest revision', async () => {
  const attribute = {_class: 'Attribute', type: 'Occupation', value: 'Tailor', private: true}
  const original = person('ancestor', {attribute_list: [attribute], note_list: ['existing']})
  let record = original
  let writes = 0
  const app = {
    async apiGet(path) {
      assert.equal(path, '/api/people/ancestor')
      return {data: record, etag: `"revision-${writes}:gzip"`}
    },
    async apiPut(path, updated, options) {
      assert.equal(path, '/api/people/ancestor')
      assert.equal(options.headers['If-Match'], `"revision-${writes}"`)
      writes++
      if (writes === 1) {
        record = {...record, note_list: ['existing', 'concurrent']}
        return {error: 'Conflict', errorDetail: {status: 412}}
      }
      assert.deepEqual(updated.note_list, ['existing', 'concurrent'])
      assert.deepEqual(updated.attribute_list[0], attribute)
      record = updated
      return {data: []}
    },
  }

  assert.equal(isResearchDone({attribute_list: await setResearchDone(app, 'ancestor', true)}), true)
  assert.equal(writes, 2)
  assert.equal(isResearchDone({attribute_list: await setResearchDone(app, 'ancestor', true)}), true)
  assert.equal(writes, 2)
  assert.deepEqual(await setResearchDone(app, 'ancestor', false), [attribute])
  assert.equal(isResearchDone(record), false)
  assert.deepEqual(original.attribute_list, [attribute])
})

test('completion requires a revision before writing a person', async () => {
  const app = {
    apiGet: async () => ({data: person('ancestor')}),
    apiPut: () => assert.fail('A person update must have an If-Match revision'),
  }
  await assert.rejects(setResearchDone(app, 'ancestor', true), /could not be saved/)
})

test('scores media-backed citations, flags missing places, and resolves visible spouses by union', async () => {
  const root = person('root', {family_list: ['union', 'other'], event_ref_list: [ref('birth'), ref('death')]})
  const {apiGet, calls} = fixtures({
    people: [root, person('visible-spouse')],
    families: [
      family('union', 'root', 'visible-spouse', '', {type: 'Married', event_ref_list: [ref('marriage')]}),
      family('other', 'private-spouse', 'root', '', {type: 'Married'}),
    ],
    events: [
      {handle: 'birth', type: 'Birth', citation_list: ['text-only']},
      {handle: 'death', type: 'Death', place: 'restricted-place', citation_list: ['omitted-citation']},
      {handle: 'marriage', type: 'Marriage', profile: {place_name: 'Town Hall'}, citation_list: ['text-only', 'with-media']},
    ],
    citations: [
      {handle: 'text-only', source_handle: 'source', media_list: []},
      {handle: 'with-media', media_list: [{ref: 'scan'}]},
    ],
    sources: [{handle: 'source', media_list: [{ref: 'source-scan'}]}],
  })
  const research = await loadResearch(apiGet, 'root', 1)
  const checklist = research.checklists.get('root')
  assert.deepEqual(checklist.items.map(item => item.state), ['recorded', 'recorded', 'cited', 'missing'])
  assert.deepEqual(checklist.items.slice(0, 3).map(item => item.missingPlace), [true, false, false])
  assert.equal(checklist.cited, 1)
  assert.equal(checklist.needsReview, true)
  const spouses = await loadSpouses(apiGet, checklist.items)
  assert.deepEqual([...spouses.keys()], ['visible-spouse'])
  assert.deepEqual(calls.filter(([kind]) => kind === 'people').at(-1), ['people', ['visible-spouse', 'private-spouse']])
})

test('groups generation 15 into bounded ranges without treating unreachable positions as unresolved', () => {
  const first = {key: '000000000000011', person: person('ancestor')}
  const gap = {key: '000000000000010', state: 'missing'}
  const other = {key: '100000000000000', person: person('other')}
  const row = [first, gap, other]
  const band = slot => slot.person ? 'Vitals cited' : 'Unresolved parent'
  const whole = summarizeGeneration(row, 15, 'all', band)
  assert.equal(whole.positions, 32768)
  assert.equal(whole.identified, 2)
  assert.equal(whole.segments.length, 64)
  assert.equal(whole.segments[0].size, 512)
  assert.deepEqual(whole.segments[0].members, [first, gap])
  assert.deepEqual(whole.segments[0].counts, new Map([['Vitals cited', 1], ['Unresolved parent', 1]]))
  assert.equal(whole.segments[1].members.length, 0)

  const line = summarizeGeneration(row, 15, '10', band)
  assert.equal(line.positions, 8192)
  assert.equal(line.identified, 1)
  assert.equal(line.segments[0].start, 16384)
  assert.equal(line.segments[0].size, 128)
  assert.deepEqual(line.segments[0].members, [other])
})

test('surfaces hidden family and event records and uncertain union relationships', () => {
  const root = person('root', {parent_family_list: ['missing'], family_list: ['unrelated', 'unknown'], event_ref_list: [ref('invisible')]})
  const families = byHandle([family('unrelated', 'other', '', ''), family('unknown', 'root', 'spouse', '', {type: 'Unknown'})])
  const rows = buildPedigree(root, 1, byHandle([root]), families)
  assert.deepEqual(rows[1].map(slot => slot.state), ['unavailable', 'unavailable'])
  const checklist = vitalChecklist(root, families, byHandle([]))
  assert.equal(checklist.items[0].state, 'unavailable')
  assert.equal(checklist.items[1].state, 'unavailable')
  assert.equal(checklist.items[2].state, 'review')
  assert.equal(checklist.items[2].reason, 'Check the status of this union.')
  assert.equal(checklist.band, 'Needs review')
})

test('flags unclassified parent relationships and uses proxy event dates', () => {
  const root = person('root', {parent_family_list: ['f'], birth_ref_index: 0, death_ref_index: 1, event_ref_list: [ref('baptism'), ref('burial')]})
  const families = byHandle([family('f', 'parent', '', 'root', {child_ref_list: [{ref: 'root'}]})])
  assert.equal(buildPedigree(root, 1, byHandle([root]), families)[1][0].reason, 'Parent relationship needs review')
  const checklist = vitalChecklist(root, families, byHandle([{handle: 'baptism', type: 'Baptism', date: {text: '1900'}}, {handle: 'burial', type: 'Burial'}]))
  assert.equal(checklist.items[0].proxy, true)
  assert.equal(checklist.items[1].proxy, true)
})

test('handles person writes with no attributes and write errors without status', async () => {
  const p = person('root')
  const app = {apiGet: async () => ({data: p, etag: '"1"'}), apiPut: async () => ({error: 'failed'})}
  assert.deepEqual(await setResearchDone(app, 'root', false), [])
  await assert.rejects(setResearchDone(app, 'root', true), /could not be saved/)
})

test('loads unclassified primary event references', async () => {
  const root = person('root', {event_ref_list: [{ref: 'birth'}]})
  const {apiGet} = fixtures({people: [root], events: [{handle: 'birth', type: 'Birth'}]})
  const result = await loadResearch(apiGet, 'root', 1)
  assert.equal(result.checklists.get('root').items[0].event.handle, 'birth')
})

test('uses the native living estimate for a recorded, dated birth when death applicability is unknown', async () => {
  const root = person('root', {event_ref_list: [ref('birth')], family_list: ['married']})
  const {apiGet} = fixtures({
    people: [root],
    families: [family('married', 'root', '', '', {type: 'Married'})],
    events: [{handle: 'birth', type: 'Birth', profile: {date: '1989-02-17'}, place: 'place'}],
  })
  for (const result of [{data: {living: true}}, {data: {living: false}}, {error: true}]) {
    const lookups = []
    let initialDeath
    const research = await loadResearch(async path => {
      if (path !== '/api/living/root') return apiGet(path)
      lookups.push(path)
      return result
    }, 'root', 0, {
      allowLivingEstimate: true,
      onVitals: ({checklists}) => {
        assert.equal(lookups.length, 0)
        initialDeath = checklists.get('root').items.find(item => item.label === 'Death')
      },
    })
    assert.equal(initialDeath.state, 'review')
    assert.equal(research.checklists.get('root').items.some(item => item.label === 'Death'), !result.data?.living)
    assert.equal(research.checklists.get('root').applicable, 2)
    assert.equal(lookups.length, 1)
  }
  const death = {handle: 'death', type: 'Burial'}
  const birth = {handle: 'birth', type: 'Birth', profile: {date: '1989'}}
  const checklist = vitalChecklist({...root, event_ref_list: [ref('birth'), ref('death')]},
    byHandle([]), byHandle([birth, death]), {probablyLiving: true})
  assert.equal(checklist.items.find(item => item.label === 'Death').event, death)
})

livingEstimateCases(test, assert)
