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
      citations: [{handle: 'cite', gramps_id: 'C1', media_list: [{}], source_handle: 'unlisted'}, {handle: 'no-media'}],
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
  assert.match(await main.locator('.root-control').innerText(), /Alex Morgan Example Jr \(1890–1892\)/)
  await main.getByRole('button', {name: /Conflicting birth-parent links/}).first().waitFor()
  for (const message of [
    'Review the differing birth entries.', 'Baptism used as a proxy', 'about 1891', 'Possibly Example Township',
    '1892', 'Place details unavailable', 'Date not recorded',
    'Source details unavailable', 'Citation details unavailable', 'Family recorded as unmarried.',
    'Check the status of this union.', '✓ Done',
  ]) assert.match(await detail.innerText(), new RegExp(message))
  const birthItem = detail.locator('.checklist-item').first()
  await page.evaluate(() => { window.navPath = null })
  for (const [label, path] of [
    ['Open event in Gramps', 'event/E1'],
    ['Open alternate event in Gramps', 'event/E2'],
    ['Open citation', 'citation/C1'],
  ]) {
    await birthItem.getByRole('button', {name: label, exact: true}).click()
    assert.equal(await page.evaluate(() => window.navPath), path)
  }

  const refresh = async expected => {
    await main.getByRole('button', {name: 'Refresh chart'}).click()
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
  await main.getByRole('button', {name: 'Refresh chart'}).click()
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
    customElements.define('grampsjs-object-preview', class extends HTMLElement {})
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

    // Stop an old load while its last API call is pending.
    history.replaceState(null, '', chart + '?root=I1&generations=1')
    finishEvents = undefined
    const loading = view.load()
    await waitForRequest(() => finishEvents, 'replacement event batch')
    view.request = Symbol('replacement')
    finishEvents({data: []})
    checks.staleResult = await loading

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
    offRouteRoot: null, staleResult: false, revisions: ['"1"', '"2"'], alreadyDoneWrites: 2,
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
