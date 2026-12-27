import assert from 'node:assert/strict'

const viewPath = '/plugin/research-progress/overview'

async function openChart(page, query) {
  await page.evaluate(url => {
    history.pushState(null, '', url)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, viewPath + query)
}

export async function exerciseRecordVariants(page, main) {
  await page.evaluate(async () => {
    const root = {
      handle: 'root', gramps_id: 'I1', family_list: ['union', 'unmarried', 'unknown', 'hidden', 'unrelated', 'self'],
      parent_family_list: ['parents', 'conflict', 'hidden'],
      profile: {name_given: 'Alex, Morgan', name_surname: 'Example', name_suffix: 'Jr', birth: {date: 'between 1890 and 1892'}},
      event_ref_list: [{ref: 'baptism'}, {ref: 'alternate'}, {ref: 'death'}, {ref: 'witness', role: 'Witness'}],
      death_ref_index: 2,
      attribute_list: [{type: 'Research Progress: Completion', value: 'Done'}],
    }
    const birth = {handle: 'baptism', gramps_id: 'E1', type: 'Baptism', profile: {date: 'about 1891', place_name: 'Possibly Example Township'}, citation_list: ['cite', 'no-media', 'hidden']}
    const death = {handle: 'death', type: 'Death', place: 'place', citation_list: ['cite']}
    const spouse = {handle: 'spouse', gramps_id: 'I2', profile: {name_display: 'Synthetic Spouse'}}
    const records = {
      people: [root, spouse, {handle: 'id-only', gramps_id: 'I3'}, {handle: 'unnamed'}],
      families: [
        {handle: 'parents', father_handle: 'first', child_ref_list: [{ref: 'root', frel: 'Birth'}]},
        {handle: 'conflict', father_handle: 'second', child_ref_list: [{ref: 'root', frel: 'Birth'}]},
        {handle: 'union', gramps_id: 'F1', mother_handle: 'root', father_handle: 'spouse', event_ref_list: [{ref: 'marriage'}]},
        {handle: 'unmarried', father_handle: 'root', type: 'Unmarried'},
        {handle: 'unknown', father_handle: 'root', mother_handle: 'spouse'},
        {handle: 'unrelated'},
        {handle: 'self', father_handle: 'root', mother_handle: 'root', type: 'Married', event_ref_list: [{ref: 'marriage'}]},
      ],
      events: [birth, death, {handle: 'alternate', gramps_id: 'E2', type: 'Christening', date: {text: '1892'}}, {handle: 'marriage', type: 'Marriage', citation_list: ['cite'], profile: {place_name: 'Example'}}],
      citations: [{handle: 'cite', gramps_id: 'C1', media_list: [{}], source_handle: 'unlisted'}, {handle: 'no-media', gramps_id: 'C2'}],
    }
    window.recordVariants = {root, birth, death, records}
    const apiGet = async path => {
      const url = new URL(path, location.origin)
      const kind = url.pathname.split('/')[2]
      if (kind === 'people' && url.searchParams.get('gramps_id') === 'missing') return {error: 'Missing', errorDetail: {status: 404}}
      if (kind === 'people' && window.failSpouse && !url.searchParams.has('gramps_id')) return {error: 'Unavailable'}
      const handles = url.searchParams.get('handles')?.split(',')
      const data = (records[kind] ?? []).filter(record => handles ? handles.includes(record.handle) : record.gramps_id === url.searchParams.get('gramps_id'))
      if (kind === 'citations') data.push({handle: 'unexpected'})
      return {data: structuredClone(data)}
    }
    history.pushState(null, '', location.pathname + '?selected=')
    window.view.appState = {apiGet, settings: {homePerson: 'I1'}}
  })
  const detail = main.getByRole('region', {name: 'Vital record checklist'})
  await detail.getByText('Synthetic Spouse').first().waitFor()
  await detail.locator('.event-citations > summary').first().click()
  assert.match(await main.locator('.root-control').innerText(), /Alex Morgan Example Jr \(1890–1892\)/)
  await main.getByRole('button', {name: /Conflicting birth-parent links/}).first().waitFor()
  for (const message of [
    'Review the differing birth entries.', 'Baptism used as a proxy', 'about 1891', 'Possibly Example Township',
    '1892', 'Place details unavailable', 'Date not recorded',
    'Source details unavailable', 'Citation details unavailable', 'Family recorded as unmarried.',
    'Check the status of this union.', '✓ Person research done',
  ]) assert.match(await detail.innerText(), new RegExp(message))
  const birthItem = detail.locator('.checklist-item').first()
  const citations = birthItem.getByRole('link', {name: 'Open citation', exact: true})
  const citationButton = citations.first()
  await page.evaluate(() => {
    if (!customElements.get('grampsjs-object-preview')) {
      customElements.define('grampsjs-object-preview', class extends HTMLElement {})
    }
    window.citationPreviews = []
    window.addEventListener('object:preview-show', event => window.citationPreviews.push(event.detail))
    window.navPath = null
  })
  for (const [button, type, id] of [
    [citationButton, 'citation', 'C1'],
    [citations.nth(1), 'citation', 'C2'],
    [birthItem.getByRole('link', {name: 'Open event in Gramps', exact: true}), 'event', 'E1'],
    [detail.getByRole('link', {name: 'Open family in Gramps', exact: true}).first(), 'family', 'F1'],
    [detail.getByRole('link', {name: 'Open person in Gramps', exact: true}), 'person', 'I1'],
  ]) {
    await button.hover()
    assert.deepEqual(await page.evaluate(() => {
      const {objectType, grampsId} = window.citationPreviews.at(-1)
      return [objectType, grampsId]
    }), [type, id])
  }
  const holdResult = await citationButton.evaluate(async button => {
    const touch = {pointerId: 1, pointerType: 'touch', isPrimary: true}
    button.dispatchEvent(new PointerEvent('pointerenter', touch))
    button.dispatchEvent(new PointerEvent('pointerleave', touch))
    button.dispatchEvent(new MouseEvent('contextmenu', {cancelable: true}))
    Object.defineProperty(button, 'isConnected', {value: false, configurable: true})
    button.dispatchEvent(new PointerEvent('pointerdown', touch))
    await new Promise(resolve => setTimeout(resolve, 520))
    delete button.isConnected
    button.dispatchEvent(new PointerEvent('pointerenter', {pointerType: 'mouse'}))
    button.dispatchEvent(new PointerEvent('pointerleave', {pointerType: 'mouse'}))
    button.focus({focusVisible: true})
    button.dispatchEvent(new PointerEvent('pointerdown', {...touch, isPrimary: false}))
    button.dispatchEvent(new PointerEvent('pointerdown', touch))
    button.dispatchEvent(new PointerEvent('pointermove', {...touch, clientX: 20}))
    const preview = new Promise(resolve => window.addEventListener('object:preview-show', resolve, {once: true}))
    button.dispatchEvent(new PointerEvent('pointerdown', touch))
    const menu = new MouseEvent('contextmenu', {cancelable: true})
    button.dispatchEvent(menu)
    const {detail} = await preview
    button.dispatchEvent(new PointerEvent('pointerup', touch))
    button.dispatchEvent(new MouseEvent('click', {detail: 1, bubbles: true, cancelable: true}))
    return {pinned: detail.pinned, nav: window.navPath, suppressedMenu: menu.defaultPrevented}
  })
  assert.deepEqual(holdResult, {pinned: true, nav: null, suppressedMenu: true})
  await page.evaluate(() => { window.navPath = null })
  for (const [label, path] of [
    ['Open event in Gramps', 'event/E1'],
    ['Open alternate event in Gramps', 'event/E2'],
    ['Open citation', 'citation/C1'],
  ]) {
    await birthItem.getByRole('link', {name: label, exact: true}).first().click()
    assert.equal(await page.evaluate(() => window.navPath), path)
  }

  const refresh = async expected => {
    await page.evaluate(() => window.dispatchEvent(new Event('db:changed')))
    await detail.locator('p').filter({hasText: expected}).first().waitFor()
  }
  await page.evaluate(() => { window.recordVariants.birth.citation_list = ['no-media'] })
  await refresh('Attach media to a citation for baptism.')
  await page.evaluate(() => {
    const {root, records, birth} = window.recordVariants
    root.parent_family_list = ['alternate-parents']
    records.families.push({
      handle: 'alternate-parents', father_handle: 'spouse', mother_handle: 'unnamed',
      child_ref_list: [{ref: 'root', frel: 'Adopted'}],
    })
    birth.type = 'Birth'
    birth.citation_list = ['no-media']
    window.failSpouse = true
  })
  await refresh('Attach media to a citation for birth.')
  await main.getByRole('button', {name: /Parent relationship: Adopted/}).first().waitFor()
  await main.getByRole('button', {name: /Parent relationship needs review/}).first().waitFor()
  assert.doesNotMatch(await detail.innerText(), /Synthetic Spouse/)
  await page.evaluate(() => {
    const {root, records, birth} = window.recordVariants
    root.parent_family_list = ['cycle']
    records.families.push({handle: 'cycle', father_handle: 'root', child_ref_list: [{ref: 'root', frel: 'Birth'}]})
    birth.citation_list = []
  })
  await refresh('Find or attach a citation with media for birth.')
  await main.getByRole('button', {name: /Circular parent link/}).first().waitFor()

  await page.evaluate(() => {
    const {root, records} = window.recordVariants
    root.event_ref_list = [{ref: 'hidden'}]
    root.family_list = ['hidden']
    root.parent_family_list = []
    records.people[1].event_ref_list = []
  })
  await refresh('Review the available birth evidence.')
  assert.match(await main.innerText(), /Details unavailable/)
  await page.evaluate(() => { window.recordVariants.root.event_ref_list = [] })
  await refresh('Look for a birth record.')

  await page.evaluate(() => {
    const {root, records, birth, death} = window.recordVariants
    root.event_ref_list = [{ref: birth.handle}, {ref: death.handle}]
    root.birth_ref_index = 0
    root.attribute_list = []
    root.family_list = ['union']
    birth.citation_list = ['cite']
    death.place = undefined
    window.failSpouse = false
  })
  await refresh('Find the place for the death event.')
  await page.evaluate(() => { window.recordVariants.death.profile = {place_name: 'Example'} })
  await page.evaluate(() => window.dispatchEvent(new Event('db:changed')))
  await detail.getByText('Synthetic Spouse').waitFor()
  assert.doesNotMatch(await detail.innerText(), /Next step/)
  await page.evaluate(() => {
    window.recordVariants.root.event_ref_list.pop()
  })
  await refresh('No death or burial is visible, and visible records do not establish whether a death record applies.')
  await page.evaluate(() => {
    const {records, root} = window.recordVariants
    const union = records.families.find(family => family.handle === 'union')
    union.type = 'Married'
    union.event_ref_list = []
    root.family_list.push('unmarried')
  })
  await refresh('Look for a marriage record for the union with Synthetic Spouse.')
  assert.match(await detail.innerText(), /1 of 2 assessed vital events cited\s*· 1 excluded/)

  await openChart(page, '?root=missing&generations=1')
  await main.getByRole('alert').getByText('No visible person matches that Gramps ID.').waitFor()
  await openChart(page, '?root=I3&generations=1&selected=')
  await detail.getByRole('heading', {name: 'I3'}).waitFor()
  await page.evaluate(() => {
    window.recordVariants.root.parent_family_list = ['unnamed-parent']
    window.recordVariants.records.families.push({
      handle: 'unnamed-parent', father_handle: 'unnamed',
      child_ref_list: [{ref: 'root', frel: 'Birth'}],
    })
  })
  await openChart(page, '?root=I1&generations=2')
  const chart = main.getByRole('region', {name: 'Ancestor chart'})
  await chart.getByRole('button', {name: /^Unnamed person/}).click()
  await detail.getByRole('heading', {name: 'Unnamed person'}).waitFor()
  assert.equal(new URL(page.url()).searchParams.get('line'), '0')
  await chart.getByRole('button', {name: /^Alex Morgan Example Jr/}).click()
  assert.equal(new URL(page.url()).searchParams.get('selected'), '')
}

export async function exerciseChartControls(page, main) {
  await page.evaluate(() => {
    const people = Array.from({length: 12}, (_, generation) => ({
      handle: 'person-' + generation, gramps_id: 'D' + generation,
      primary_name: {first_name: 'Pat', surname_list: [{prefix: 'de', surname: 'Example' + generation}], suffix: 'III'},
      parent_family_list: generation < 11 ? ['family-' + generation] : [],
    }))
    const families = people.slice(0, -1).map((child, index) => ({
      handle: 'family-' + index, father_handle: people[index + 1].handle, mother_handle: people[index + 1].handle,
      child_ref_list: [{ref: child.handle, frel: 'Birth', mrel: 'Birth'}],
    }))
    const apiGet = async path => {
      const url = new URL(path, location.origin)
      const handles = url.searchParams.get('handles')?.split(',')
      const records = url.pathname.includes('/families/') ? families : people
      return {data: records.filter(record => handles ? handles.includes(record.handle) : record.gramps_id === url.searchParams.get('gramps_id'))}
    }
    history.pushState(null, '', location.pathname + '?root=D0&generations=11&line=all')
    window.view.appState = {apiGet, dbInfo: {database: {id: 'dense'}}}
  })
  await main.getByRole('button', {name: /Gen\. 11\. Positions 1–32/}).click()
  const range = main.getByRole('region', {name: 'Generation 11', exact: true})
  await range.getByText('Page 1 of 4').waitFor()
  await range.getByRole('button', {name: 'Next'}).click()
  await range.getByText('Page 2 of 4').waitFor()
  assert.equal(new URL(page.url()).searchParams.get('rangePage'), '2')
  await page.goBack()
  await range.getByText('Page 1 of 4').waitFor()
  await page.goForward()
  await range.getByText('Page 2 of 4').waitFor()
  await range.getByRole('button', {name: 'Previous'}).click()
  await range.getByText('Page 1 of 4').waitFor()
  await range.getByRole('button', {name: /^Pat/}).first().click()
  await main.getByRole('heading', {name: 'Pat de Example11 III'}).waitFor()

  await main.getByRole('combobox', {name: 'Generations'}).selectOption('6')
  await main.getByRole('button', {name: 'de Example2', exact: true}).nth(1).click()
  assert.equal(new URL(page.url()).searchParams.get('selected'), '01')
  await main.locator('.cell.overview').filter({hasText: 'Pat de Example1 III'}).first().click()
  assert.equal(new URL(page.url()).searchParams.get('line'), '01')

  await page.evaluate(() => {
    document.documentElement.dataset.theme = 'dark'
    if (!customElements.get('grampsjs-object-preview')) {
      customElements.define('grampsjs-object-preview', class extends HTMLElement {})
    }
    window.previewEvents = []
    window.addEventListener('object:preview-show', ({detail}) => window.previewEvents.push(detail.grampsId))
    window.addEventListener('object:preview-hide', () => window.previewEvents.push('hidden'))
    window.dispatchEvent(new CustomEvent('db:changed'))
  })
  await page.waitForFunction(() => window.view.hasAttribute('data-dark-theme'))
  const chart = main.getByRole('region', {name: 'Ancestor chart'})
  const rootCell = chart.getByRole('button', {name: /^Pat de Example0 III/})
  await rootCell.hover()
  await page.waitForFunction(() => window.previewEvents.includes('D0'))
  await chart.dispatchEvent('scroll')
  assert.deepEqual(await page.evaluate(() => window.previewEvents.slice(-2)), ['D0', 'hidden'])
  await main.getByRole('region', {name: 'Branch generations'}).dispatchEvent('scroll')
  await rootCell.dispatchEvent('mouseenter')
  await rootCell.dispatchEvent('mouseleave')
  assert.deepEqual(await page.evaluate(() => window.previewEvents.slice(-2)), ['D0', 'hidden'])

  await main.getByRole('button', {name: /Root person/}).click()
  assert.equal(await main.locator('grampsjs-form-select-object').getAttribute('data-open'), '')
  const picker = main.locator('grampsjs-form-select-object')
  const choose = objects => picker.evaluate((element, objects) => {
    element.dispatchEvent(new CustomEvent('select-object:changed', {detail: {objects}}))
  }, objects)
  await choose([])
  assert.equal(new URL(page.url()).searchParams.get('root'), 'D0')
  await choose([{object: {gramps_id: 'D1'}}])
  await page.waitForFunction(() => window.view.result?.root.gramps_id === 'D1')
}

export async function exerciseSessionChanges(page, main) {
  const outcomes = await page.evaluate(async () => {
    const mountedView = window.view
    const view = new mountedView.constructor()
    view.active = true
    const person = {handle: 'root', gramps_id: 'I1', event_ref_list: [{ref: 'birth'}]}
    const permissions = {canEdit: true, canViewPrivate: true}
    const apiGet = async () => ({data: [person], etag: '"1"'})
    const app = {apiGet, permissions, dbInfo: {database: {id: 'first'}}}
    const chart = location.pathname
    const checks = {}
    const waitForRequest = async (pending, label) => {
      for (let attempt = 0; attempt < 100; attempt++) {
        if (pending()) return
        await new Promise(resolve => setTimeout(resolve, 0))
      }
      throw new Error(`Expected ${label} to start`)
    }

    history.replaceState(null, '', '/person/D1')
    window.dispatchEvent(new PopStateEvent('popstate'))
    checks.offRouteChart = mountedView.result?.root.gramps_id
    history.replaceState(null, '', chart)

    // A response from the previous view can arrive after it is detached.
    let release
    mountedView.rootId = 'I1'
    mountedView.appState = {...app, apiGet: () => new Promise(resolve => { release = resolve })}
    const stale = mountedView.load()
    mountedView.remove()
    release({data: [{...person, parent_family_list: ['f']}]})
    checks.staleRequest = await stale
    checks.detachedResult = mountedView.result
    mountedView.appState = undefined

    // Finish an in-flight chart after the host moves off the plugin route.
    let finishEvents
    view.appState = {...app, apiGet: path => path.startsWith('/api/events/')
      ? new Promise(resolve => { finishEvents = resolve })
      : apiGet(path)}
    history.replaceState(null, '', chart + '?root=I1&generations=1&selected=')
    const restoring = view.restoreView({reload: true})
    await waitForRequest(() => finishEvents, 'event batch')
    history.replaceState(null, '', '/person/I1')
    finishEvents({data: []})
    await restoring
    checks.obsoleteUrl = location.pathname
    checks.obsoleteSelection = view.selected
    view.writeView({rootId: 'unexpected'})
    await view.restoreView()
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.dispatchEvent(new CustomEvent('db:changed'))
    checks.offRouteRoot = new URL(location.href).searchParams.get('root')

    // A replacement can arrive before the root request publishes its pedigree.
    let finishRoot
    history.replaceState(null, '', chart + '?root=I1&generations=1')
    const rootRequest = () => new Promise(resolve => { finishRoot = resolve })
    view.appState = {...app, apiGet: rootRequest}
    const replacedRoot = view.load()
    view.request = Symbol('replacement')
    finishRoot({data: [{handle: 'root', gramps_id: 'I1'}]})
    checks.stalePedigree = await replacedRoot || Boolean(view.result)

    // Leave before any chart is available and discard the pending URL selection.
    const latePedigree = view.restoreView()
    history.replaceState(null, '', '/person/I1')
    finishRoot({data: [{handle: 'root', gramps_id: 'I1'}]})
    await latePedigree
    checks.offRoutePedigree = view.result

    // Stop an old load while its last API call is pending.
    history.replaceState(null, '', chart + '?root=I1&generations=1')
    view.appState = {...app, apiGet: path => path.startsWith('/api/events/')
      ? new Promise(resolve => { finishEvents = resolve })
      : apiGet(path)}
    finishEvents = undefined
    const loading = view.load()
    await waitForRequest(() => finishEvents, 'replacement event batch')
    view.request = Symbol('replacement')
    view.result = undefined
    finishEvents({data: []})
    checks.staleResult = await loading

    const birth = {handle: 'birth', type: 'Birth', profile: {date: '1990'}}
    view.appState = {...app, apiGet: async path => {
      if (path.startsWith('/api/events/')) return new Promise(resolve => { finishEvents = resolve })
      if (path.startsWith('/api/living/')) return {data: {living: true}}
      return apiGet(path)
    }}
    for (const replaced of [false, true]) {
      finishEvents = undefined
      const chartLoad = view.load()
      await waitForRequest(() => finishEvents, 'dated birth')
      if (replaced) view.request = Symbol('replacement')
      finishEvents({data: [birth]})
      checks[replaced ? 'replacedVitals' : 'unselectedVitals'] = await chartLoad
    }
    view.result = undefined

    // Completion conflicts are retried with a fresh revision when the initial write fails.
    let readCount = 0
    const revisions = []
    const writer = {
      ...app,
      apiGet: async () => ({data: person, etag: `"${++readCount}:gzip"`}),
      apiPut: async (_path, _person, {headers}) => {
        revisions.push(headers['If-Match'])
        return revisions.length === 1 ? {error: 'Conflict', errorDetail: {status: 412}} : {data: []}
      },
    }
    view.appState = writer
    await view.toggleDone(person)
    checks.revisions = revisions

    // The live record may already match the requested state.
    view.appState = {...writer, apiGet: async () => ({
      data: {...person, attribute_list: [{type: 'Research Progress: Completion', value: 'Done'}]}, etag: '"3"',
    })}
    await view.toggleDone(person)
    // The displayed record can also be marked done after another editor reopened it.
    view.appState = {...writer, apiGet: async () => ({data: person, etag: '"4"'})}
    const marked = {...person, attribute_list: [{type: 'Research Progress: Completion', value: 'Done'}]}
    await view.toggleDone(marked)
    checks.alreadyDoneWrites = revisions.length
    view.appState = {...writer, apiGet: async () => ({data: person})}
    await view.toggleDone(person)
    checks.missingRevision = view.completionProblem?.handle

    const concurrentWrites = []
    for (const response of [{data: []}, {error: 'Unavailable'}]) {
      let finishWrite
      let writes = 0
      view.appState = {
        ...app,
        apiGet: async () => ({data: person, etag: '"1"'}),
        apiPut: async () => {
          if (++writes > 1) return {error: 'Unexpected concurrent write'}
          return new Promise(resolve => { finishWrite = resolve })
        },
      }
      const saving = view.toggleDone(person)
      await waitForRequest(() => finishWrite, 'completion write')
      await view.toggleDone(person)
      view.appState = {...app, dbInfo: {database: {id: 'second'}}}
      finishWrite(response)
      await saving
      concurrentWrites.push(writes)
    }
    checks.concurrentWrites = concurrentWrites
    checks.oldTreeWrite = person.attribute_list
    checks.oldTreeError = view.completionProblem

    const originalMedia = window.matchMedia
    window.matchMedia = () => ({matches: true})
    view.showPersonPreview(document.body, 'I1')
    checks.touchPreview = view.previewAnchor
    window.matchMedia = originalMedia
    view.showPersonPreview(document.body, 'I1')
    view.hidePersonPreview(document.documentElement)
    checks.otherAnchorIgnored = view.previewAnchor === document.body
    view.result = {checklists: new Map()}
    // Render an unresolved slot with no child details.
    checks.emptySlot = view.cell({key: '0', state: 'unavailable'}, 'branch').values.includes('Details unavailable. ')
    view.result = undefined
    view.hidePersonPreview()

    history.replaceState(null, '', chart + '?generations=invalid')
    window.view = document.createElement('research-progress-overview')
    window.view.appState = {...app, settings: {}}
    window.view.active = true
    document.body.append(window.view)
    return checks
  })
  assert.deepEqual(outcomes, {
    offRouteChart: 'D1', staleRequest: false, detachedResult: undefined, obsoleteUrl: '/person/I1', obsoleteSelection: undefined,
    offRouteRoot: null, stalePedigree: false, offRoutePedigree: undefined,
    staleResult: false, unselectedVitals: true, replacedVitals: false, revisions: ['"1"', '"2"'], alreadyDoneWrites: 2,
    missingRevision: 'root', concurrentWrites: [1, 1], oldTreeWrite: undefined, oldTreeError: undefined, touchPreview: undefined,
    otherAnchorIgnored: true, emptySlot: true,
  })
  await main.getByText('Search for a person').waitFor()
  assert.equal(await main.getByRole('combobox', {name: 'Generations'}).inputValue(), '5')
  await main.getByRole('combobox', {name: 'Generations'}).selectOption('1')
  assert.equal(new URL(page.url()).searchParams.has('root'), false)
  await page.evaluate(() => {
    window.view.appState = {...window.view.appState, settings: {homePerson: 'I1'}}
  })
  await main.getByText('I1', {exact: true}).first().waitFor()
  await page.evaluate(async () => {
    window.view.appState = {...window.view.appState, apiGet: undefined}
    await window.view.updateComplete
  })
  assert.equal(await main.getByRole('button', {name: /Root person/}).isDisabled(), true)
  await page.evaluate(async () => {
    const view = window.view
    await view.updateComplete
    // A host can set the root on the same update that restores API access.
    view.rootId = 'I1'
    view.appState = {...view.appState, apiGet: async () => ({data: []})}
  })
  await main.getByRole('alert').getByText('No visible person matches that Gramps ID.').waitFor()
}

export async function exerciseResearchWorkflow(page, main) {
  await page.evaluate(async () => {
    const records = {
      people: [{handle: 'person', gramps_id: 'I1', family_list: ['family'], event_ref_list: [{ref: 'birth'}, {ref: 'residence'}, {ref: 'death'}]}],
      families: [{handle: 'family', father_handle: 'person', event_ref_list: [{ref: 'marriage'}]}],
      events: [{handle: 'birth', gramps_id: 'E1', type: 'Birth', citation_list: ['first', 'second']},
        {handle: 'residence', type: 'Residence', date: {text: '1900'}},
        {handle: 'death', type: 'Death', citation_list: ['death-citation']}, {handle: 'marriage', type: 'Marriage'}],
      citations: [{handle: 'first', page: 'First record'}, {handle: 'second', page: 'Second record'}, {handle: 'death-citation', media_list: ['media']}],
      notes: [], sources: [], tags: [{name: 'ToDo', handle: 'todo'}],
    }
    const apiGet = async path => {
      if (path === '/api/users/-/') return {data: {name: 'sample-editor', user_id: 'editor-id'}}
      const url = new URL(path, location.origin)
      const [, , kind, handle] = url.pathname.split('/')
      const entries = records[kind] ?? []
      if (handle) {
        const data = structuredClone(entries.find(record => record.handle === handle))
        if (data && url.searchParams.has('backlinks')) {
          const type = kind === 'families' ? 'Family' : 'Event'
          const link = 'gramps://' + type + '/handle/' + handle
          data.backlinks = {note: records.notes.filter(note =>
            note.text?.tags?.some(tag => tag.value === link)).map(note => note.handle)}
        }
        return data ? {data, etag: '"1"'} : {error: true, errorDetail: {status: 404}}
      }
      const handles = url.searchParams.get('handles')?.split(',')
      return {data: structuredClone(handles ? entries.filter(record => handles.includes(record.handle)) : entries)}
    }
    const apiPost = async (path, payload) => {
      if (path === '/api/notes/') records.notes.push({...payload, gramps_id: 'N1'})
      else {
        records.sources.push({...payload[0], gramps_id: 'S1'})
        records.notes.push(payload[1])
      }
      return {data: []}
    }
    const apiPut = async (path, payload) => {
      const [, , kind, handle] = path.split('/')
      records[kind][records[kind].findIndex(record => record.handle === handle)] = structuredClone(payload)
      return {data: []}
    }
    window.view.active = false
    await window.view.updateComplete
    history.pushState(null, '', location.pathname + '?root=I1&generations=1&selected=')
    window.view.appState = {apiGet, apiPost, apiPut, permissions: {canEdit: true, canAdd: true, canViewPrivate: true},
      dbInfo: {database: {id: 'workflow'}}, settings: {homePerson: 'I1'}}
    window.view.active = true
  })
  const detail = main.getByRole('region', {name: 'Vital record checklist'})
  const reviewDialog = detail.locator('.claim-review-dialog')
  const before = await detail.locator('.detail-summary').innerText()
  await page.evaluate(() => {
    window.workflowNavPath = null
    window.view.addEventListener('nav', event => { window.workflowNavPath = event.detail.path }, {once: true})
  })
  await detail.getByRole('link', {name: 'Open birth event in Gramps', exact: true}).click()
  assert.equal(await page.evaluate(() => window.workflowNavPath), 'event/E1')
  await detail.getByRole('button', {name: 'Create research task', exact: true}).click()
  const recommendedTask = detail.getByRole('dialog')
  assert.equal(await recommendedTask.getByLabel('Attach to').inputValue(), 'birth')
  assert.equal(await recommendedTask.getByLabel('Task title').inputValue(), 'Find a birth citation with media')
  await recommendedTask.getByRole('button', {name: 'Cancel'}).click()
  await detail.locator('summary').filter({hasText: 'Residence claims'}).click()
  await detail.locator('.residence-list').getByRole('button', {name: 'Review claim', exact: true}).click()
  assert.equal(await reviewDialog.evaluate(node => node.matches(':modal')), true)
  for (const [value, label, reasoning] of [
    ['verified', 'Verified', 'The census identifies the household.'],
    ['contradicted', 'Contradicted', 'The record identifies a different household.'],
  ]) {
    await detail.getByLabel('Assessment').selectOption(value)
    await detail.getByLabel('Reasoning').fill(reasoning)
    await detail.getByRole('button', {name: 'Save review'}).click()
    const description = `${label}: ${reasoning}`
    const icon = detail.getByRole('button', {name: `Close review · ${description}`})
    await icon.waitFor()
    assert.equal(await icon.getAttribute('title'), `Review: ${description}`)
    assert.equal(await icon.getAttribute('data-outcome'), value)
  }
  await detail.getByLabel('Assessment').selectOption('uncertain')
  await detail.getByLabel('Reasoning').fill('The date is approximate.')
  await detail.getByRole('button', {name: 'Save review'}).click()
  await detail.getByText(/Uncertain.*The date is approximate/).waitFor()
  await reviewDialog.getByRole('button', {name: 'Close', exact: true}).click()
  await detail.locator('.residence-list').getByRole('button', {name: 'Open review · Uncertain: The date is approximate.'}).waitFor()
  await page.evaluate(() => window.dispatchEvent(new Event('db:changed')))
  const residence = detail.locator('.residence-research')
  await residence.waitFor()
  if (!await residence.getAttribute('open') && !await residence.locator('.residence-list').isVisible()) {
    await residence.locator('summary').click()
  }
  await residence.getByRole('button', {name: 'Open review · Uncertain: The date is approximate.'}).click()
  await reviewDialog.getByText(/Created .* by sample-editor/).waitFor()
  await reviewDialog.getByText(/Last updated .* by sample-editor/).waitFor()
  await reviewDialog.press('Escape')
  await residence.getByRole('button', {name: 'Open review · Uncertain: The date is approximate.'}).waitFor()
  assert.equal(await detail.locator('.detail-summary').innerText(), before)

  const dialog = detail.getByRole('dialog')
  const death = detail.locator('.checklist-item').filter({has: page.locator('.event-label strong', {hasText: 'Death'})})
  await page.setViewportSize({width: 390, height: 900})
  for (const title of ['Death register', 'Death index', 'Burial notice']) {
    await death.getByRole('button', {name: /Add research task for Death/}).click()
    await dialog.getByLabel('Task title').fill(title)
    assert.equal(await dialog.evaluate(node => node.matches(':modal')), true)
    assert.ok((await dialog.boundingBox()).width < 390)
    await dialog.getByRole('button', {name: 'Create task', exact: true}).click()
    await dialog.getByRole('heading', {name: title, exact: true}).waitFor()
    await dialog.getByRole('button', {name: 'Dismiss dialog'}).click()
    if (title === 'Death register') {
      const tasks = death.locator('.event-tasks')
      assert.equal(await tasks.evaluate(node => node.open), false)
      await tasks.locator('summary').click()
    }
    await death.getByRole('button', {name: title, exact: true}).waitFor()
  }
  assert.equal(await death.locator('.event-tasks .task-row').count(), 3)
  assert.match(await death.innerText(), /Citation with media/)
  assert.equal(await detail.locator('.checklist-item').last().locator('.event-label strong').textContent(), 'Marriage')
  assert.equal(await detail.getByRole('button', {name: 'All tasks for this person 3 active tasks'}).getAttribute('aria-expanded'), 'false')
  await page.setViewportSize({width: 1280, height: 900})

  const birth = detail.locator('.checklist-item').first()
  const addTask = birth.getByRole('button', {name: /Add research task for Birth/})
  await addTask.click()
  assert.equal(await dialog.getByLabel('Attach to').inputValue(), 'birth')
  await dialog.getByLabel('Task title').fill('Find a birth citation')
  await dialog.getByText('Research details', {exact: true}).click()
  await dialog.getByLabel('Search scope').fill('County registers, 1890–1900')
  await dialog.getByLabel('Rationale').fill('Search both places of residence')
  await dialog.getByLabel('Status', {exact: true}).selectOption('Blocked')
  await dialog.getByLabel('Priority (optional)').selectOption('1')
  await dialog.getByLabel('Notes (optional)').fill('Requested an index lookup')
  await dialog.getByLabel('Notes (optional)').press('Meta+Enter')
  await dialog.getByRole('heading', {name: 'Find a birth citation'}).waitFor()
  await dialog.getByText('Requested an index lookup').waitFor()
  await dialog.getByRole('button', {name: 'Edit task'}).click()
  await dialog.getByLabel('Task title').fill('Discarded title')
  await dialog.getByRole('button', {name: 'Cancel', exact: true}).click()
  await dialog.getByRole('button', {name: 'Dismiss dialog'}).click()
  await birth.locator('.event-tasks > summary').click()
  await birth.getByLabel('Status · Find a birth citation').selectOption('Done')
  assert.equal(await detail.locator('.detail-summary').innerText(), before)
  assert.match(await birth.innerText(), /Needs citation/)

  await birth.locator('.event-citations > summary').click()
  const citationRows = birth.getByRole('list', {name: 'Citations'}).getByRole('listitem')
  for (const [index, outcome, label] of [[0, 'verified', 'Supports'], [1, 'contradicted', 'Contradicts']]) {
    const row = citationRows.nth(index)
    await row.getByRole('button', {name: 'Review citation', exact: true}).click()
    await reviewDialog.getByLabel('Assessment').selectOption(outcome)
    const reasoning = index === 0 ? 'Evidence from record 1.' : ''
    if (reasoning) await reviewDialog.getByLabel('Reasoning').fill(reasoning)
    await reviewDialog.getByLabel('Reasoning').press('Control+Enter')
    await row.getByRole('button', {name: `Open review · ${[label, reasoning].filter(Boolean).join(': ')}`, exact: true}).waitFor()
  }
  await page.evaluate(() => window.dispatchEvent(new Event('db:changed')))
  if (!await birth.locator('.event-citations').getAttribute('open') && !await citationRows.first().isVisible()) {
    await birth.locator('.event-citations > summary').click()
  }
  await citationRows.nth(0).getByRole('button', {name: /^Open review · Supports:/}).click()
  await reviewDialog.getByText(/Created .* by sample-editor/).waitFor()
  await reviewDialog.getByRole('button', {name: 'Close', exact: true}).click()
  await citationRows.nth(1).getByRole('button', {name: 'Open review · Contradicts', exact: true}).waitFor()

  const toggle = detail.getByRole('button', {name: /^All tasks for this person/})
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
  await toggle.click()
  const tasks = detail.getByRole('region', {name: 'Research tasks'})
  await tasks.getByText('Completed 1').click()
  await tasks.getByLabel('Status · Find a birth citation').selectOption('Open')
  // Exercise the text-only native-select branch in the same browser harness.
  await page.evaluate(() => {
    const supports = CSS.supports.bind(CSS)
    CSS.supports = (...args) => args[0] !== 'appearance: base-select' && supports(...args)
  })
  for (const year of [1940, 1950]) {
    await detail.getByRole('button', {name: 'Add task', exact: true}).click()
    assert.equal(await dialog.getByLabel('Attach to').inputValue(), '')
    await dialog.getByText('Research details', {exact: true}).click()
    const status = dialog.getByLabel('Status', {exact: true})
    assert.equal(await status.locator('selectedcontent').count(), 0)
    await status.selectOption('In Progress')
    assert.equal(await status.inputValue(), 'In Progress')
    await dialog.getByLabel('Task title').fill(`Find the ${year} census entry`)
    await dialog.getByRole('button', {name: 'Create task', exact: true}).click()
    await dialog.getByRole('heading', {name: `Find the ${year} census entry`}).waitFor()
    await dialog.getByRole('button', {name: 'Dismiss dialog'}).click()
    await tasks.getByRole('button', {name: `Find the ${year} census entry`}).waitFor()
  }
  await toggle.click()
  await tasks.waitFor({state: 'hidden'})
  await toggle.click()
  await tasks.getByRole('button', {name: 'Find the 1940 census entry'}).waitFor()
  await tasks.getByRole('button', {name: 'Find the 1950 census entry'}).waitFor()
}
