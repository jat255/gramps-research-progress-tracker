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

export async function loadResearch(apiGet, rootId, depth, {allowLivingEstimate = false, onPedigree, onVitals} = {}) {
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

  onPedigree?.({root, rows, families})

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
  const result = {root, rows, checklists, citations, events, families}
  if (allowLivingEstimate) {
    const candidates = [...checklists].filter(([, {items}]) => {
      const [birth, death] = items
      return birth.event?.type === 'Birth' && death.state === 'review' &&
        /\b[0-9]{4}\b/.test(birth.event.profile?.date ?? birth.event.date?.text ?? '')
    })
    if (candidates.length) onVitals?.(result)
    for (let index = 0; index < candidates.length; index += 8) {
      await Promise.allSettled(candidates.slice(index, index + 8).map(async ([handle, checklist]) => {
        const {data, error} = await apiGet(`/api/living/${encodeURIComponent(handle)}`)
        if (!error && data?.living === true && checklists.get(handle) === checklist) {
          checklists.set(handle, vitalChecklist(people.get(handle), families, events, {citations, probablyLiving: true}))
        }
      }))
    }
  }
  return result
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

async function reviewBasis(events, apiGet, citationHandle, ids) {
  const citationHandles = event => (event.citation_list ?? []).filter(handle => !citationHandle || handle === citationHandle)
  const citations = new Map()
  const sources = new Map()
  if (apiGet) {
    await collect(apiGet, 'citations', events.flatMap(citationHandles), new Set(), citations)
    await collect(apiGet, 'sources', [...citations.values()].map(citation => citation.source_handle), new Set(), sources)
  }
  if (ids) {
    for (const record of [...events, ...citations.values()]) {
      if (record.gramps_id) ids[record.handle] = record.gramps_id
    }
  }
  return events.map(event => [
    event.handle, event.type, event.date ?? event.profile?.date ?? '',
    event.place ?? '', citationHandles(event).sort().map(handle => {
      const citation = citations.get(handle)
      const source = sources.get(citation?.source_handle)
      return [handle, citation?.change ?? null, citation?.source_handle ?? null, source?.change ?? null,
        Boolean(source), citation?.media_list?.map(item => item.ref).sort() ?? []]
    }),
  ]).sort((left, right) => left[0].localeCompare(right[0]))
}

export async function claimReviewTarget(event, family, alternatives = [], apiGet, citationHandle) {
  const record = family ?? event
  const key = JSON.stringify(citationHandle ? ['citation', record.handle, event.handle, citationHandle] : [family ? 'family' : 'event', record.handle, family ? 'marriage' : event.handle])
  const handle = await researchHandle(key)
  const ids = Object.create(null)
  const basis = await reviewBasis(citationHandle ? [event] : [event, ...alternatives], apiGet, citationHandle, ids)
  return {
    key, handle, citationHandle, basis, ids, family: Boolean(family),
    endpoint: `/api/${family ? 'families' : 'events'}/${encodeURIComponent(record.handle)}`,
  }
}

export function describeReviewChanges(snapshot, target) {
  if (!Array.isArray(snapshot?.basis) || !target) return []
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  const name = (kind, handle) => {
    const id = target.ids?.[handle] ?? snapshot.ids?.[handle]
    return id ? `${kind} ${id}` : `A ${kind.toLowerCase()}`
  }
  const changes = new Set()
  const current = new Map(target.basis.map(row => [row[0], row]))
  for (const [handle, type, date, place, citations] of snapshot.basis) {
    const event = name('Event', handle)
    const updated = current.get(handle)
    if (!updated) {
      changes.add(`${event} is no longer part of this review.`)
      continue
    }
    current.delete(handle)
    if (!same(type, updated[1])) changes.add(`${event} type changed.`)
    if (!same(date, updated[2])) changes.add(`${event} date changed.`)
    if (!same(place, updated[3])) changes.add(`${event} place changed.`)
    const next = new Map(updated[4].map(row => [row[0], row]))
    for (const [id, revision, source, sourceRevision, sourceVisible, media] of citations) {
      const citation = name('Citation', id)
      const row = next.get(id)
      if (!row) {
        changes.add(`${citation} is no longer linked to the event.`)
        continue
      }
      next.delete(id)
      if (!same(media, row[5])) changes.add(`${citation} has different media attachments.`)
      if (source !== row[2] || sourceRevision !== row[3] || sourceVisible !== row[4]) changes.add(`${citation} source changed or its availability changed.`)
      if (revision !== row[1]) changes.add(`${citation} record changed or its availability changed.`)
    }
    for (const id of next.keys()) changes.add(`${name('Citation', id)} was added to the event.`)
  }
  for (const handle of current.keys()) changes.add(`${name('Event', handle)} was added to this review.`)
  return [...changes]
}

const reviewNoteType = 'Progress Tracking Review'
const reviewMetadataMarker = '\n\nProgress Tracking data\n'

function reviewLinks(target) {
  const [kind, record, event, citation] = JSON.parse(target.key)
  const links = kind === 'family' || (kind === 'citation' && record !== event)
    ? [['Family', record]] : []
  if (kind !== 'family') links.push(['Event', event])
  if (citation) links.push(['Citation', citation])
  return links
}

function matchesReviewLinks(note, target) {
  const actual = (note.text?.tags ?? []).filter(tag => tag.name === 'link').map(tag => tag.value).sort()
  const expected = reviewLinks(target).map(([kind, handle]) => `gramps://${kind}/handle/${handle}`).sort()
  return JSON.stringify(actual) === JSON.stringify(expected)
}

async function decodeReview(note, target, etag) {
  if (!note?.private || note.type !== reviewNoteType || !matchesReviewLinks(note, target)) return null
  const text = note.text.string
  const split = text.lastIndexOf(reviewMetadataMarker)
  if (split < 0) throw new Error('This review uses an unsupported format.')
  const metadata = JSON.parse(text.slice(split + reviewMetadataMarker.length))
  if (metadata.version !== 1) throw new Error('This review uses an unsupported format.')
  const basis = metadata.basis === await researchHandle(JSON.stringify(target.basis)) ? target.basis : null
  const conclusion = text.slice(text.indexOf('\n\n') + 2, split)
  return {review: {...metadata, basis, conclusion}, note, etag, remapped: note.handle !== target.handle}
}

export async function loadClaimReview(apiGet, target) {
  const result = await apiGet(`/api/notes/${target.handle}`)
  if (result.errorDetail?.status === 404) return null
  if (result.error || !result.data?.private) throw new Error('The review could not be read.')
  const saved = await decodeReview(result.data, target, result.etag)
  if (!saved) throw new Error('This Note is not a review of the selected claim.')
  return saved
}

export async function loadReviewNotes(apiGet, endpoint) {
  const result = await apiGet(`${endpoint}?backlinks=true`)
  if (result.errorDetail?.status === 404) return new Map()
  if (result.error || !result.data) throw new Error('The review could not be read.')
  const notes = new Map()
  await collect(apiGet, 'notes', result.data.backlinks?.note ?? [], new Set(), notes)
  return notes
}

export async function loadAttachedClaimReview(apiGet, target, notes) {
  const candidates = notes ?? await loadReviewNotes(apiGet, target.endpoint)
  const direct = candidates.get(target.handle)
  if (direct) return loadClaimReview(apiGet, target)
  const matches = (await Promise.all([...candidates.values()].map(note => decodeReview(note, target)))).filter(Boolean)
  if (matches.length > 1) throw new Error('Multiple imported assessments link to this claim. Inspect the review Notes in Gramps.')
  return matches[0] ?? null
}

export async function standaloneReviewText(target, fields, audit, basisFingerprint) {
  const labels = target.citationHandle
    ? {verified: 'Supports', contradicted: 'Contradicts', uncertain: 'Inconclusive'}
    : {verified: 'Verified', contradicted: 'Contradicted', uncertain: 'Uncertain'}
  const tags = []
  let header = `${target.citationHandle ? 'Citation' : 'Claim'} review: ${labels[fields.outcome] ?? 'Reviewed'}\n`
  for (const [kind, handle] of reviewLinks(target)) {
    tags.push({name: 'link', value: `gramps://${kind}/handle/${handle}`, ranges: [[header.length, header.length + kind.length]]})
    header += kind + ' '
  }
  const metadata = {
    version: 1, basis: basisFingerprint ?? await researchHandle(JSON.stringify(target.basis)),
    ...(basisFingerprint ? {} : {snapshot: {basis: target.basis, ids: target.ids}}),
    outcome: fields.outcome, ...audit,
  }
  return {
    _class: 'StyledText', tags,
    string: header.trimEnd() + '\n\n' + fields.conclusion + reviewMetadataMarker + JSON.stringify(metadata),
  }
}

function conditionalWrite(etag) {
  if (!etag) throw new Error('Gramps did not provide a record revision.')
  return {headers: {'If-Match': etag.replace(/:(br|deflate|gzip|zstd)"$/, '"')}, dbChanged: false}
}

export async function saveClaimReview(app, target, fields, baseline, isActive) {
  const {apiGet, apiPost, apiPut} = app
  const endpoint = `/api/notes/${target.handle}`
  const record = await apiGet(target.endpoint)
  if (record.error || !record.etag || !isActive()) throw new Error('The claim could not be opened for editing.')
  if (target.family && target.basis.some(([handle]) =>
    !record.data.event_ref_list?.some(ref => ref.ref === handle)
  )) throw new Error('The marriage record changed. Reload the chart.')
  // Check the currently visible event data before saving a conclusion based on the chart.
  const events = await Promise.all(target.basis.map(async ([handle]) => {
    const result = await apiGet(`/api/events/${encodeURIComponent(handle)}?profile=self`)
    if (result.error || result.data?.handle !== handle) throw new Error('The evidence changed. Reload the chart.')
    return result.data
  }))
  if (JSON.stringify(await reviewBasis(events, apiGet, target.citationHandle)) !== JSON.stringify(target.basis)) {
    throw new Error('The evidence changed. Reload the chart.')
  }
  const current = await loadClaimReview(apiGet, target)
  if (!isActive()) return
  if (current && (!baseline || baseline.etag !== current.etag)) {
    throw new Error('A saved review already exists. Reopen the review to see the latest version.')
  }
  if (!current && baseline) throw new Error('The saved review is no longer available.')
  const {data: account} = await apiGet('/api/users/-/', {background: true})
  const user = account?.name ? {name: account.name, id: account.user_id ?? null} : null
  const updatedAt = new Date().toISOString()
  const text = await standaloneReviewText(target, fields, {
    createdAt: current ? current.review.createdAt : updatedAt,
    createdBy: current ? current.review.createdBy : user,
    updatedAt, updatedBy: user,
  })
  if (!isActive()) return
  const result = current
    ? await apiPut(endpoint, {...current.note, text}, conditionalWrite(current.etag))
    : await apiPost('/api/notes/', {
      _class: 'Note', handle: target.handle, private: true, type: reviewNoteType, text,
    }, {dbChanged: false})
  if (result.error) throw new Error('The review save was not confirmed. Reopen it before retrying.')
}


async function researchHandle(key) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))
  return Array.from(new Uint8Array(digest).slice(0, 16), byte => byte.toString(16).padStart(2, '0')).join('')
}

const actionIdentity = 'Research Progress: Action'
const actionScope = 'Research Progress: Scope'
const actionRationale = 'Research Progress: Rationale'
const actionOutcome = 'Research Progress: Outcome'
const actionNotes = 'Research Progress: Notes'
const priorDescription = 'Research Progress: Prior description'

export async function researchActionTarget(parts, title) {
  const key = JSON.stringify(['research-action', ...parts])
  return {key, title, handle: await researchHandle(key)}
}

export async function loadResearchAction(apiGet, target) {
  const result = await apiGet(`/api/sources/${target.handle}`)
  if (result.errorDetail?.status === 404) return null
  const {data: source, etag} = result
  if (result.error || !source?.private) throw new Error('The research action could not be read.')
  const attributes = new Map((source.attribute_list ?? []).map(entry => [entry.type, entry.value]))
  if (attributes.get(actionIdentity) !== JSON.stringify([1, target.key])) {
    throw new Error('This action uses an unsupported format.')
  }
  return {
    source, etag, scope: attributes.get(actionScope) ?? '',
    rationale: attributes.get(actionRationale) ?? '', outcome: attributes.get(actionOutcome) ?? '',
    status: attributes.get('Status') ?? 'Open',
    priority: attributes.get('Priority') ?? '', notes: attributes.get(actionNotes) ?? '',
  }
}

async function todoTag(app, isActive) {
  const tags = () => list(app.apiGet, 'tags', {})
  let tag = (await tags()).find(record => record.name === 'ToDo')
  if (!tag && isActive()) {
    await app.apiPost('/api/tags/', {name: 'ToDo'}, {dbChanged: false})
    tag = (await tags()).find(record => record.name === 'ToDo')
  }
  if (!tag) throw new Error('Gramps could not load the ToDo tag.')
  return tag.handle
}

function taskDescription({scope, rationale, outcome, notes}) {
  return `Search scope\n${scope}\n\nRationale\n${rationale}\n\nOutcome\n${outcome || 'Pending'}${notes ? `\n\nNotes\n${notes}` : ''}`
}

function taskDescriptionText(fields, person, existing) {
  const link = existing?.tags?.[0]
  const [start, end] = link?.ranges?.[0] ?? []
  if (existing?.tags?.length === 1 && link.name === 'link' &&
    link.value?.startsWith('gramps://Person/handle/') && start === 'Person: '.length &&
    existing.string.startsWith('Person: ') && existing.string.slice(end, end + 2) === '\n\n') {
    return {...existing, string: `${existing.string.slice(0, end)}\n\n${taskDescription(fields)}`}
  }
  const description = taskDescription(fields)
  if (!person) return {_class: 'StyledText', string: description, tags: []}
  const prefix = 'Person: '
  return {
    _class: 'StyledText', string: `${prefix}${person.name}\n\n${description}`,
    tags: [{name: 'link', value: `gramps://Person/handle/${person.handle}`,
      ranges: [[prefix.length, prefix.length + person.name.length]]}],
  }
}

export async function saveResearchAction(app, target, fields, baseline, isActive) {
  fields = {...baseline, ...fields}
  const attributes = new Map([
    [actionIdentity, JSON.stringify([1, target.key])],
    [actionScope, fields.scope], [actionRationale, fields.rationale],
    [actionOutcome, fields.outcome], ['Status', fields.status],
    [actionNotes, fields.notes], ['Priority', fields.priority],
  ])
  const attributeList = [
    ...(baseline?.source.attribute_list ?? []).filter(entry => !attributes.has(entry.type)),
    ...[...attributes].filter(([, value]) => value !== undefined && value !== '').map(([type, value]) => ({_class: 'SrcAttribute', type, value, private: false})),
  ]
  const noteHandle = await researchHandle(JSON.stringify(['task-description', target.key]))
  let text = taskDescriptionText(fields, target.person)
  const makeNote = tags => ({
    _class: 'Note', handle: noteHandle, type: 'To Do', private: true, tag_list: tags, text,
  })
  if (baseline) {
    if (!isActive()) return null
    const options = conditionalWrite(baseline.etag)
    const noteList = baseline.source.note_list ?? []
    let updateNote
    let attached = noteList
    let previousText
    if (noteList.includes(noteHandle)) {
      const result = await app.apiGet(`/api/notes/${noteHandle}`)
      if (result.error || !result.data?.private) throw new Error('Gramps could not open the task description.')
      const note = result.data
      text = taskDescriptionText(fields, target.person, note.text)
      if (note.text.string !== text.string || JSON.stringify(note.text.tags) !== JSON.stringify(text.tags)) {
        const prior = baseline.source.attribute_list?.find(attribute => attribute.type === priorDescription)?.value
        const previous = taskDescriptionText(baseline, undefined, note.text)
        const generatedTags = JSON.stringify(note.text.tags ?? []) === JSON.stringify(previous.tags)
        if ((note.text.string !== previous.string && note.text.string !== prior) || !generatedTags) {
          text = note.text
        } else {
          previousText = note.text.string
          const revision = conditionalWrite(result.etag)
          updateNote = () => app.apiPut(`/api/notes/${noteHandle}`, {...note, text}, revision)
        }
      }
    } else if (!noteList.length) {
      const note = makeNote(baseline.source.tag_list ?? [])
      const existing = await app.apiGet(`/api/notes/${noteHandle}`)
      if (existing.errorDetail?.status === 404) {
        if (!isActive()) return null
        const result = await app.apiPost('/api/notes/', note, {dbChanged: false})
        if (result.error) throw new Error('The task description could not be created. Retry to check it.')
      } else if (existing.error || !existing.data?.private || existing.data.text?.string !== text.string) {
        throw new Error('A different task description already exists.')
      }
      attached = [noteHandle]
    }
    if (!isActive()) return null
    const result = await app.apiPut(`/api/sources/${target.handle}`, {
      ...baseline.source,
      title: fields.title ?? baseline.source.title,
      attribute_list: previousText === undefined ? attributeList : [
        ...attributeList.filter(attribute => attribute.type !== priorDescription),
        {_class: 'SrcAttribute', type: priorDescription, value: previousText, private: false},
      ],
      note_list: attached,
    }, options)
    if (result.error) throw new Error('The action save was not confirmed. Reopen it to check the latest version.')
    if (updateNote && isActive()) {
      const result = await updateNote()
      if (result.error) throw new Error('The task was saved, but Gramps did not confirm the description update.')
    }
  } else {
    const tag = await todoTag(app, isActive)
    if (!isActive()) return null
    await app.apiPost('/api/objects/', [{
      _class: 'Source', handle: target.handle, title: target.title, private: true,
      tag_list: [tag], attribute_list: attributeList, note_list: [noteHandle],
    }, makeNote([tag])], {dbChanged: false})
  }
  if (!isActive()) return null
  const saved = await loadResearchAction(app.apiGet, target)
  if (!saved) throw new Error('The action could not be found after saving. Retry to check for an existing action.')
  return saved
}

export async function loadResearchTasks(apiGet) {
  const rules = JSON.stringify({rules: [{name: 'HasTag', values: ['ToDo']}]})
  const entries = []
  const seen = new Set()
  const pagesize = 100
  for (let page = 1; ; page++) {
    const sources = await list(apiGet, 'sources', {rules, page, pagesize, sort: 'gramps_id'})
    for (const source of sources) {
      if (!source.private || seen.has(source.handle)) continue
      seen.add(source.handle)
      const attributes = new Map(source.attribute_list?.map(({type, value}) => [type, value]))
      try {
        const [version, key] = JSON.parse(attributes.get(actionIdentity))
        const [kind, ...parts] = JSON.parse(key)
        const lengths = {'person-task': 3, 'event-task': 4}
        if (version !== 1 || kind !== 'research-action' || parts.length !== lengths[parts[0]] ||
          !parts.every(part => typeof part === 'string' && part)) continue
        entries.push({parts, title: source.title, source, status: attributes.get('Status') ?? 'Open',
          priority: attributes.get('Priority') ?? ''})
      } catch {
        // Ignore native tasks and unsupported plugin metadata.
      }
    }
    if (sources.length < pagesize) return entries
  }
}
