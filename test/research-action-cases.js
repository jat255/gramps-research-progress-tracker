import {loadResearchAction, loadResearchTasks, researchActionTarget, saveResearchAction} from '../src/api.js'

const pathNote = path => path.startsWith('/api/notes/')

export function researchActionCases(test, assert) {
  test('reads all task pages and accepts only private managed tasks', async () => {
    const pages = []
    const make = (handle, parts, isPrivate = true) => ({
      handle, private: isPrivate, title: handle, attribute_list: [
        {type: 'Research Progress: Action', value: JSON.stringify([1, JSON.stringify(['research-action', ...parts])])},
        {type: 'Status', value: 'Blocked'},
        {type: 'Priority', value: '5'},
      ],
    })
    const pageOne = Array.from({length: 99}, (_, index) => ({handle: String(index), private: true}))
    pageOne.push(make('event', ['event-task', 'person', 'event', 'one']))
    const pageTwo = [
      make('general', ['person-task', 'person', 'two']),
      make('public', ['person-task', 'person', 'three'], false),
      make('invalid', ['event-task', 'person', 'event']),
    ]
    const entries = await loadResearchTasks(async path => {
      const params = new URLSearchParams(path.split('?')[1])
      const page = Number(params.get('page'))
      pages.push(page)
      assert.match(params.get('rules'), /ToDo/)
      return {data: page === 1 ? pageOne : pageTwo}
    })
    assert.deepEqual(pages, [1, 2])
    assert.deepEqual(entries.map(({title, status, priority}) => [title, status, priority]), [
      ['event', 'Blocked', '5'], ['general', 'Blocked', '5'],
    ])
  })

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
    note.text.string = 'Manually written description'
    let current = await loadResearchAction(app.apiGet, target)
    assert.equal(current.notes, '')
    assert.equal(current.priority, '')
    for (const [status, priority] of [['In Progress', '1'], ['Blocked', '5'], ['Done', '9'], ['Open', '']]) {
      current = await saveResearchAction(app, target, {status, priority, notes: 'Request sent'}, current, () => true)
      assert.equal(current.status, status)
      assert.equal(current.priority, priority)
      assert.equal(current.outcome, '')
      assert.equal(current.notes, 'Request sent')
      assert.equal(note.text.string, 'Manually written description')
      assert.ok(source.attribute_list.includes(unrelated))
    }
    assert.equal(source.attribute_list.some(({type}) => type === 'Priority'), false)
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
