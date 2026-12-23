import {buildPedigree, vitalChecklist} from './model.js'

async function list(apiGet, type, params, {allowNotFound = false} = {}) {
  const {data, error, errorDetail} = await apiGet(`/api/${type}/?${new URLSearchParams(params)}`)
  if (allowNotFound && errorDetail?.status === 404) return []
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

async function isLikelyLiving(apiGet, handle) {
  try {
    const {data, error} = await apiGet(`/api/living/${encodeURIComponent(handle)}`)
    return !error && data?.living === true
  } catch {
    return false
  }
}

export async function loadResearch(apiGet, rootId, depth) {
  const [root] = await list(apiGet, 'people', {gramps_id: rootId, profile: 'self'}, {allowNotFound: true})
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
  const citations = new Map()
  await collect(apiGet, 'citations', [...events.values()].flatMap(event => event.citation_list ?? []), new Set(), citations)
  const checklists = new Map([...people].map(([handle, person]) => [
    handle, vitalChecklist(person, families, events, {citations}),
  ]))
  const needsEstimate = [...people.values()].filter(person =>
    checklists.get(person.handle).items.some(item => item.label === 'Death' && item.state === 'review')
  )
  // Gramps exposes the living estimate one person at a time.
  const estimateBatchSize = 6
  for (let index = 0; index < needsEstimate.length; index += estimateBatchSize) {
    await Promise.all(needsEstimate.slice(index, index + estimateBatchSize).map(async person => {
      if (await isLikelyLiving(apiGet, person.handle)) {
        checklists.set(person.handle, vitalChecklist(person, families, events, {likelyLiving: true, citations}))
      }
    }))
  }
  return {root, rows, checklists, citations}
}

export async function loadEvidence(apiGet, items, chartCitations) {
  const citations = new Map()
  const sources = new Map()
  const handles = items.flatMap(item => item.event?.citation_list ?? [])
  for (const handle of handles) {
    const citation = chartCitations.get(handle)
    if (citation) citations.set(handle, citation)
  }
  await collect(apiGet, 'sources', [...citations.values()].map(citation => citation.source_handle), new Set(), sources)
  return {citations, sources}
}

export async function loadSpouses(apiGet, items) {
  const spouses = new Map()
  await collect(apiGet, 'people', items.map(item => item.spouseHandle), new Set(), spouses, 'self')
  return spouses
}

const completionType = 'Research Progress: Completion'
const completionValue = 'Done'

function isCompletionAttribute(attribute) {
  return attribute.type === completionType && attribute.value === completionValue
}

export function isResearchDone(person) {
  return person?.attribute_list?.some(isCompletionAttribute) ?? false
}

export async function setResearchDone({apiGet, apiPut}, handle, done) {
  const endpoint = `/api/people/${encodeURIComponent(handle)}`
  // Fetch the complete person and use its revision to protect concurrent edits.
  for (let attempt = 0; attempt < 2; attempt++) {
    const {data: person, error, etag} = await apiGet(endpoint)
    if (error || person?.handle !== handle || !etag) break
    if (isResearchDone(person) === done) return person.attribute_list ?? []
    const attributes = (person.attribute_list ?? []).filter(attribute => !isCompletionAttribute(attribute))
    if (done) attributes.push({
      _class: 'Attribute',
      type: completionType,
      value: completionValue,
      private: false,
      citation_list: [],
      note_list: [],
    })
    const revision = etag.replace(/:(br|deflate|gzip|zstd)"$/, '"')
    const result = await apiPut(endpoint, {...person, attribute_list: attributes}, {
      headers: {'If-Match': revision},
      dbChanged: false,
    })
    if (!result.error) return attributes
    if (result.errorDetail?.status !== 412) break
  }
  throw new Error('The research status could not be saved.')
}
