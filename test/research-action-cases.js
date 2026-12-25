import {loadResearchAction, researchActionTarget, saveResearchAction} from '../src/api.js'

const pathNote = path => path.startsWith('/api/notes/')

export function researchActionCases(test, assert) {
  test('a repeated action reuses its Source and closes with the saved search outcome', async () => {
    const key = ['vital', 'family', 'shared-family', 'Marriage', 'record']
    const first = await researchActionTarget(key, 'Find a marriage record')
    const second = await researchActionTarget(key, 'Marriage on another branch')
    assert.equal(first.handle, second.handle)
    let source
    let note
    const app = {
      apiGet: async endpoint => endpoint.startsWith('/api/tags/')
        ? {data: [{name: 'ToDo', handle: 'todo'}]}
        : (pathNote(endpoint) ? note : source) ? {data: pathNote(endpoint) ? note : source, etag: '"source-version"'} : {error: true, errorDetail: {status: 404}},
      apiPost: async (_, [payload, description]) => {
        if (source) return {error: true, errorDetail: {status: 400}}
        source = payload
        note = description
        return {}
      },
      apiPut: async (path, payload, options) => {
        assert.equal(options.headers['If-Match'], '"source-version"')
        if (pathNote(path)) note = payload
        else source = payload
        return {}
      },
    }
    const fields = {scope: 'County register, 1880–1890', rationale: 'Covers both residences', outcome: '', status: 'Open'}
    const person = {name: 'Test Person', handle: 'test-person'}
    await saveResearchAction(app, {...first, person}, fields, null, () => true)
    assert.match(note.text.string, /^Person: Test Person/)
    assert.deepEqual(note.text.tags, [{name: 'link', value: 'gramps://Person/handle/test-person', ranges: [[8, 19]]}])
    const existing = await saveResearchAction(app, second, {...fields, scope: 'Other register'}, null, () => true)
    assert.equal(existing.scope, fields.scope)
    await saveResearchAction(app, first, {
      ...fields, status: 'Done', outcome: 'Searched without finding a record',
    }, existing, () => true)
    const closed = await loadResearchAction(app.apiGet, second)
    assert.equal(closed.status, 'Done')
    assert.equal(closed.outcome, 'Searched without finding a record')
    assert.equal(closed.rationale, fields.rationale)
    assert.match(note.text.string, /Searched without finding a record/)
    assert.equal(note.text.tags[0].value, 'gramps://Person/handle/test-person')
    assert.deepEqual(closed.source.note_list, [note.handle])
    assert.deepEqual(closed.source.tag_list, ['todo'])
  })

  test('action writes require a revision and session, and preserve unrelated Source attributes', async () => {
    const target = await researchActionTarget(['parent', 'child', '0'], 'Find parent')
    const fields = {scope: 'Civil records', rationale: 'Check birthplace', outcome: '', status: 'Open'}
    let tags = []
    let source
    let note
    let fail = false
    const app = {
      apiGet: async path => path.startsWith('/api/tags/')
        ? {data: tags}
        : (pathNote(path) ? note : source) ? {data: pathNote(path) ? note : source, etag: '"revision"'} : {error: true, errorDetail: {status: 404}},
      apiPost: async (path, payload) => {
        if (path === '/api/tags/') {
          if (!fail) tags = [{...payload, handle: 'tag'}]
        } else if (!fail) [source, note] = payload
      },
      apiPut: async (path, payload) => {
        if (fail) return {error: true}
        if (pathNote(path)) note = payload
        else source = payload
        return {}
      },
    }
    fail = true
    await assert.rejects(saveResearchAction(app, target, fields, null, () => true), /ToDo tag/)
    fail = false
    await saveResearchAction(app, target, fields, null, () => true)
    const unrelated = {type: 'Manual attribute', value: 'Preserve this'}
    source.attribute_list.push(unrelated)
    const baseline = await loadResearchAction(app.apiGet, target)
    assert.equal(await saveResearchAction(app, target, fields, baseline, () => false), null)
    assert.equal(await saveResearchAction(app, target, fields, null, () => false), null)
    await assert.rejects(saveResearchAction(app, target, fields, {...baseline, etag: undefined}, () => true), /record revision/)
    fail = true
    await assert.rejects(saveResearchAction(app, target, fields, baseline, () => true), /not confirmed/)
    fail = false
    await saveResearchAction(app, target, fields, baseline, () => true)
    assert.ok(source.attribute_list.includes(unrelated))
    await assert.rejects(loadResearchAction(async () => ({data: {...source, private: false}}), target), /could not be read/)
    await assert.rejects(loadResearchAction(async () => ({data: {...source, attribute_list: []}}), target), /unsupported format/)
  })

  test('reports missing task writes and discards a response after the active session changes', async () => {
    const target = await researchActionTarget(['milestone', 'person', 'census'], 'Census')
    const fields = {scope: '1900 census', rationale: 'Test residence', outcome: '', status: 'Open'}
    let active = true
    const app = {
      apiGet: async endpoint => endpoint.startsWith('/api/tags/')
        ? {data: [{name: 'ToDo', handle: 'tag'}]}
        : {error: true, errorDetail: {status: 404}},
      apiPost: async () => {},
    }
    await assert.rejects(saveResearchAction(app, target, fields, null, () => active), /could not be found/)
    app.apiPost = async () => { active = false }
    assert.equal(await saveResearchAction(app, target, fields, null, () => active), null)
    await assert.rejects(loadResearchAction(async () => ({data: {private: true}}), target), /unsupported format/)
    const action = await loadResearchAction(async () => ({data: {private: true, attribute_list: [
      {type: 'Research Progress: Action', value: JSON.stringify([1, target.key])},
    ]}}), target)
    assert.deepEqual([action.scope, action.rationale, action.outcome, action.status], ['', '', '', 'Open'])
  })
}
