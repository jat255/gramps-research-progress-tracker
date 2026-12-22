import {buildPedigree, vitalChecklist} from './model.js'

async function list(apiGet, type, params) {
  const {data, error} = await apiGet(`/api/${type}/?${new URLSearchParams(params)}`)
  if (error || !Array.isArray(data)) throw new Error('Gramps could not load the requested records.')
  return data
}

async function collect(apiGet, type, handles, seen, records, profile) {
  const next = [...new Set(handles.filter(handle => handle && !seen.has(handle)))]
  for (let index = 0; index < next.length; index += 50) {
    const batch = next.slice(index, index + 50)
    const data = await list(apiGet, type, {handles: batch.join(','), ...(profile && {profile})})
    for (const handle of batch) seen.add(handle)
    for (const record of data) {
      if (seen.has(record.handle)) records.set(record.handle, record)
    }
  }
}

export async function loadResearch(apiGet, rootId, depth) {
  const [root] = await list(apiGet, 'people', {gramps_id: rootId, profile: 'self'})
  if (!root) return null

  const people = new Map([[root.handle, root]])
  const families = new Map()
  const events = new Map()
  const seenPeople = new Set([root.handle])
  const seenFamilies = new Set()
  let rows = [[{person: root}]]

  for (let generation = 0; generation <= depth; generation++) {
    const thisGeneration = rows[generation].flatMap(slot => slot.person ? [slot.person] : [])
    const familyHandles = thisGeneration.flatMap(person => [
      ...(person.family_list ?? []),
      ...(generation < depth ? person.parent_family_list ?? [] : []),
    ])
    await collect(apiGet, 'families', familyHandles, seenFamilies, families)
    if (generation === depth) break
    const next = buildPedigree(root, generation + 1, people, families)
    await collect(apiGet, 'people', next[generation + 1].map(slot => slot.pendingHandle), seenPeople, people, 'self')
    rows = buildPedigree(root, generation + 1, people, families)
  }

  const eventRefs = [
    ...[...people.values()].flatMap(person => (person.event_ref_list ?? []).filter(ref => ref.role === 'Primary' || !ref.role)),
    ...[...families.values()].flatMap(family => family.event_ref_list ?? []),
  ]
  await collect(apiGet, 'events', eventRefs.map(ref => ref.ref), new Set(), events, 'self')
  const checklists = new Map([...people].map(([handle, person]) => [
    handle, vitalChecklist(person, families, events),
  ]))
  return {root, rows, checklists}
}

export async function loadEvidence(apiGet, items) {
  const citations = new Map()
  const sources = new Map()
  await collect(apiGet, 'citations', items.flatMap(item => item.event?.citation_list ?? []), new Set(), citations)
  await collect(apiGet, 'sources', [...citations.values()].map(citation => citation.source_handle), new Set(), sources)
  return {citations, sources}
}
