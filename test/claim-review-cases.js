import {claimReviewTarget, describeReviewChanges, loadAttachedClaimReview, loadClaimReview, loadReviewNotes, saveClaimReview, standaloneReviewText} from '../src/api.js'

export function claimReviewCases(test, assert) {
  test('explains removed evidence by its saved citation ID', async () => {
    const event = {handle: 'birth', type: 'Birth', citation_list: ['removed']}
    const target = await claimReviewTarget(event)
    const current = await claimReviewTarget({...event, citation_list: []})
    assert.deepEqual(describeReviewChanges({basis: target.basis, ids: {removed: 'C1234'}}, current),
      ['Citation C1234 is no longer linked to the event.'])
  })

  test('describes changed, added, and removed records in a review snapshot', () => {
    const snapshot = {ids: {removed: "removed", "source-revised": "source-revised", "source-hidden": "source-hidden", citation: "citation"}, basis: [
      ['birth', 'Birth', '1900', 'old-place', [
        ['citation', 1, 'source', 1, true, ['old-media']],
        ['source-revised', 1, 'same-source', 1, true, []],
        ['source-hidden', 1, 'hidden-source', 1, true, []],
      ]],
      ['removed', 'Birth', '', '', []],
    ]}
    const current = {ids: {added: "added", "new-citation": "new-citation"}, basis: [
      ['birth', 'Baptism', '1901', 'new-place', [
        ['citation', 2, 'new-source', 1, true, ['new-media']],
        ['source-revised', 1, 'same-source', 2, true, []],
        ['source-hidden', 1, 'hidden-source', 1, false, []],
        ['new-citation', 1, '', 0, false, []],
      ]],
      ['added', 'Birth', '', '', []],
    ]}
    const changes = describeReviewChanges(snapshot, current)
    assert.equal(changes.length, 11)
    for (const expected of [
      'type changed', 'date changed', 'place changed', 'different media attachments',
      'record changed', 'new-citation was added', 'removed is no longer part', 'added was added',
    ]) assert.ok(changes.some(change => change.includes(expected)))
  })

  test('validates imported review notes and detects conflicting imports', async () => {
    const event = {handle: 'birth', type: 'Birth'}
    const target = await claimReviewTarget(event)
    let note
    const missing = {error: true, errorDetail: {status: 404}}
    const apiGet = async path => path.startsWith('/api/events/') ? {data: event, etag: '"1"'} :
      note ? {data: note, etag: '"1"'} : missing
    const app = {apiGet, apiPost: async (_, value) => { note = value; return {} }}
    await saveClaimReview(app, target, {outcome: 'verified', conclusion: 'Matches'}, null, () => true)
    const original = note
    const saved = await loadClaimReview(apiGet, target)
    for (const string of ['Plain text', original.text.string.replace('"version":1', '"version":2')]) {
      note = {...original, text: {...original.text, string}}
      await assert.rejects(loadClaimReview(apiGet, target), /unsupported format/)
    }
    note = {...original, text: {...original.text, tags: undefined}}
    await assert.rejects(loadClaimReview(apiGet, target), /not a review of the selected claim/)
    note = undefined
    await assert.rejects(saveClaimReview(app, target, {outcome: 'verified'}, saved, () => true), /no longer available/)
    const imported = {...original, handle: 'import-1'}
    const attachments = new Map([[imported.handle, imported]])
    assert.equal((await loadAttachedClaimReview(apiGet, target, attachments)).remapped, true)
    attachments.set('import-2', {...imported, handle: 'import-2'})
    await assert.rejects(loadAttachedClaimReview(apiGet, target, attachments), /Multiple imported assessments/)
    const text = await standaloneReviewText(target, {outcome: 'verified', conclusion: 'Matches'}, {}, 'old-fingerprint')
    assert.equal(text.string.includes('"snapshot"'), false)
    assert.deepEqual(describeReviewChanges(null, target), [])
  })

  test('reads records without backlinks and ignores a review save after session expiry', async () => {
    const event = {handle: 'birth', type: 'Birth'}
    const target = await claimReviewTarget(event)
    const get = async () => ({data: event, etag: '"1"'})
    assert.equal((await loadReviewNotes(get, target.endpoint)).size, 0)
    let checks = 0
    const app = {
      apiGet: async path => path.startsWith('/api/notes/') ? {errorDetail: {status: 404}} : get(),
      apiPost: async () => { throw new Error('The expired session must not write') },
    }
    const result = await saveClaimReview(app, target, {outcome: 'verified', conclusion: 'Matches'}, null, () => ++checks < 3)
    assert.equal(result, undefined)
  })

  test('claim review identity separates events and unifies a shared marriage', async () => {
    const birth = {handle: 'birth', type: 'Birth'}
    const residence = {handle: 'residence', type: 'Residence'}
    assert.notEqual((await claimReviewTarget(birth)).handle, (await claimReviewTarget(residence)).handle)
    const marriage = {handle: 'marriage', type: 'Marriage'}
    const family = {handle: 'family'}
    assert.deepEqual(await claimReviewTarget(marriage, family), await claimReviewTarget(marriage, {...family}))
  })

  test('stores a standalone Note without updating the event', async () => {
    const event = {handle: 'birth', type: 'Birth', note_list: []}
    const target = await claimReviewTarget(event)
    let note
    let creates = 0
    const app = {
      apiGet: async endpoint => endpoint.startsWith('/api/events/')
        ? {data: event, etag: '"event-revision"'}
        : note ? {data: note, etag: '"note-revision"'} : {error: true, errorDetail: {status: 404}},
      apiPost: async (_, payload) => {
        creates++
        note = payload
        return {}
      },
      apiPut: async () => assert.fail('The event must not be updated'),
    }
    const fields = {conclusion: 'The evidence disagrees.', outcome: 'uncertain'}
    await saveClaimReview(app, target, fields, null, () => true)
    assert.equal(creates, 1)
    assert.deepEqual(event.note_list, [])
    assert.equal(note.text.tags[0].value, 'gramps://Event/handle/birth')
    assert.equal((await loadClaimReview(app.apiGet, target, event.note_list)).review.conclusion, fields.conclusion)
  })

  test('claim review rejects changed evidence and concurrent conclusions', async () => {
    const birth = {handle: 'birth', type: 'Birth', place: 'place', date: {text: '1900'}, citation_list: ['c1']}
    const alternate = {handle: 'alt', type: 'Birth', profile: {date: '1901'}}
    const family = {handle: 'family', event_ref_list: [{ref: 'birth'}, {ref: 'alt'}]}
    let source = {handle: 's1', change: 4}
    let note
    let error
    const apiGet = async path => {
      if (path.startsWith('/api/citations/')) return {data: [{handle: 'c1', source_handle: 's1', change: 2, media_list: [{ref: 'm1'}]}]}
      if (path.startsWith('/api/sources/')) return {data: source ? [source] : []}
      if (path === '/api/users/-/') return {data: {}}
      if (path.startsWith('/api/notes/')) return note
        ? {data: note, etag: '"note:gzip"'} : {error: true, errorDetail: {status: 404}}
      if (error) return {error: true}
      return {data: path.includes('/families/') ? family : path.includes('/alt?') ? alternate : birth, etag: '"target"'}
    }
    const target = await claimReviewTarget(birth, family, [alternate], apiGet)
    const fields = {conclusion: 'The register agrees with the family.', outcome: 'concluded'}
    let failedWrite = true
    let failNoteUpdate = false
    const app = {
      apiGet,
      apiPost: async (_, payload) => {
        if (failedWrite) return {error: true}
        note = payload
        return {}
      },
      apiPut: async (path, payload, {headers}) => {
        if (path.includes('/notes/')) {
          assert.equal(headers['If-Match'], '"note"')
          if (failNoteUpdate) return {error: true}
          note = payload
        } else Object.assign(family, payload)
        return {}
      },
    }
    const save = (baseline, isActive = () => true) => saveClaimReview(app, target, fields, baseline, isActive)
    assert.equal(await loadClaimReview(apiGet, target), null)
    error = true
    await assert.rejects(save(null), /opened for editing/)
    error = false
    family.event_ref_list = [{ref: 'birth'}]
    await assert.rejects(save(null), /marriage record changed/)
    family.event_ref_list.push({ref: 'alt'})
    source = undefined
    await assert.rejects(save(null), /evidence changed/)
    source = {handle: 's1', change: 4}
    await assert.rejects(save(null), /save was not confirmed/)
    failedWrite = false
    await save(null)
    await assert.rejects(save(null), /saved review already exists/)
    const baseline = await loadClaimReview(apiGet, target)
    failNoteUpdate = true
    await assert.rejects(saveClaimReview(app, target, {...fields, outcome: 'verified'}, baseline, () => true), /save was not confirmed/)
    assert.equal((await loadClaimReview(apiGet, target)).review.outcome, fields.outcome)
    failNoteUpdate = false
    await saveClaimReview(app, target, {...fields, outcome: 'verified'}, baseline, () => true)
    const updated = await loadClaimReview(apiGet, target)
    assert.equal(updated.review.createdAt, baseline.review.createdAt)
    assert.equal(updated.review.outcome, 'verified')
    assert.match(note.text.string, /^Claim review: Verified/)
    assert.equal(family.attribute_list, undefined)
    assert.equal(family.note_list, undefined)
    await assert.rejects(loadClaimReview(async () => ({data: {...note, private: false}}), target), /could not be read/)
  })

  test('claim writes stop on missing event data or an expired session', async () => {
    const event = {handle: 'birth', type: 'Birth', citation_list: ['absent', 'untimed']}
    const apiGet = async path => {
      if (path.startsWith('/api/citations/')) return {data: [{handle: 'untimed', source_handle: 'source'}]}
      if (path.startsWith('/api/sources/')) return {data: [{handle: 'source'}]}
      if (path.startsWith('/api/notes/')) return {error: true, errorDetail: {status: 404}}
      if (path.includes('?')) return {error: true, errorDetail: {status: 404}}
      return {data: event, etag: '"event"'}
    }
    const target = await claimReviewTarget(event, undefined, [], apiGet)
    const fields = {conclusion: 'Conclusion', outcome: 'concluded'}
    const app = {apiGet}
    await assert.rejects(saveClaimReview(app, target, fields, null, () => true), /evidence changed/)
    let active = true
    app.apiGet = async path => {
      if (path.includes('?profile=')) return {data: event}
      if (path.startsWith('/api/notes/')) active = false
      return apiGet(path)
    }
    assert.equal(await saveClaimReview(app, target, fields, null, () => active), undefined)
  })

  test('an unrelated or changed unlinked Note is preserved during attachment recovery', async () => {
    const event = {handle: 'event', type: 'Birth'}
    const target = await claimReviewTarget(event)
    const fields = {conclusion: 'Mine', outcome: 'concluded'}
    for (const oldReview of [
      {...fields, basis: []},
      {...fields, basis: target.basis, conclusion: 'Another conclusion'},
      {...fields, basis: target.basis, outcome: 'uncertain'},
    ]) {
      const note = {private: true, text: {string: JSON.stringify({...oldReview, key: target.key, version: 1})}}
      const apiGet = async path => path.startsWith('/api/events/')
        ? {data: event, etag: '"1"'} : {data: note, etag: '"1"'}
      await assert.rejects(saveClaimReview({apiGet}, target, fields, null, () => true), /not a review of the selected claim/)
    }
  })
}
