import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {rm} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {globSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {MCR} from 'monocart-coverage-reports'
import {checkBrowserCoverage} from './browser-coverage.js'
import {exerciseChartControls, exerciseRecordVariants, exerciseResearchWorkflow, exerciseSessionChanges} from './session-scenarios.browser.js'

const browserPath = process.env.CHROME_PATH || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'chromium')
if (process.env.BROWSER_COVERAGE) await rm('coverage/browser', {recursive: true, force: true})
const server = createServer(async (request, response) => {
  if (request.url === '/plugin.js') {
    response.setHeader('Content-Type', 'text/javascript')
    response.end(await readFile(process.env.BROWSER_COVERAGE ? 'dist/coverage/plugin.js' : 'dist/plugin.js'))
  } else {
    response.setHeader('Content-Type', 'text/html')
    response.end(`<!doctype html>
      <research-progress-overview></research-progress-overview>
      <script type="module">
        import {register} from '/plugin.js'
        customElements.define('grampsjs-form-select-object', class extends HTMLElement {
          reset() { this.removeAttribute('data-open') }
          open() { this.setAttribute('data-open', '') }
        })
        const host = {ready: async () => {}, registerView() {}}
        await register(host)
        await register(host)
        window.ready = true
      </script>`)
  }
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
let browser
try {
  browser = await chromium.launch({executablePath: browserPath, headless: true})
  const page = await browser.newPage()
  page.setDefaultTimeout(8000)
  if (process.env.BROWSER_COVERAGE) await page.coverage.startJSCoverage()
  await page.goto(`http://127.0.0.1:${server.address().port}/plugin/research-progress/overview?root=I1&generations=1&selected=0`)
  await page.waitForFunction(() => window.ready)
  await page.evaluate(() => {
    const root = {handle: 'root', gramps_id: 'I1', primary_name: {first_name: 'Public Root'}, parent_family_list: ['family']}
    const privatePerson = {handle: 'private', gramps_id: 'I2', primary_name: {first_name: 'Private Ancestor'}, event_ref_list: [{ref: 'birth', role: 'Primary'}]}
    const records = {
      people: [root, privatePerson],
      families: [{handle: 'family', father_handle: 'private', mother_handle: '', child_ref_list: [{ref: 'root', frel: 'Birth', mrel: 'Birth'}]}],
      events: [{handle: 'birth', type: 'Birth', profile: {date: '1990'}, citation_list: ['citation']}],
      citations: [{handle: 'citation', source_handle: 'source', page: 'Private locator', media_list: [{ref: 'media'}]}],
    }
    window.releaseEvidence = null
    window.releaseCitations = null
    window.releaseLiving = null
    const api = role => async path => {
      const url = new URL(path, location.origin)
      const kind = url.pathname.split('/')[2]
      if (kind === 'living' && role === 'owner') {
        return new Promise(resolve => { window.releaseLiving = () => resolve({data: {living: true}}) })
      }
      if (kind === 'sources' && role === 'owner') {
        return new Promise(resolve => { window.releaseEvidence = () => resolve({data: [{handle: 'source', title: 'Private source'}]}) })
      }
      const handles = url.searchParams.get('handles')?.split(',')
      const values = (records[kind] ?? []).filter(record => handles ? handles.includes(record.handle) : record.gramps_id === url.searchParams.get('gramps_id'))
      if (kind === 'citations' && role === 'owner') {
        return new Promise(resolve => { window.releaseCitations = () => resolve({data: values}) })
      }
      return {data: role === 'guest' && kind === 'people' ? values.filter(person => person.handle !== 'private') : values}
    }
    window.view = document.querySelector('research-progress-overview')
    window.makeState = role => ({apiGet: api(role), dbInfo: {database: {id: 'tree'}}, permissions: {canViewPrivate: role === 'owner'}, settings: {homePerson: 'I1'}, auth: {claims: {sub: role}}})
    window.view.appState = window.makeState('owner')
    window.view.active = true
  })
  await page.waitForFunction(() => window.releaseCitations !== null)
  const chart = page.getByRole('region', {name: 'Ancestor chart'})
  await chart.getByRole('button', {name: /Private Ancestor.*Vitals unassessed/}).waitFor()
  await page.getByRole('status').getByText('Loading vital records and citations…').waitFor()
  await page.evaluate(() => { window.view.branchKey = '' })
  await chart.getByRole('button', {name: 'I2', exact: true, pressed: true}).waitFor()
  await chart.getByRole('button', {name: /^Public Root\./}).click()
  await page.getByRole('region', {name: 'Vital record checklist'}).getByRole('heading', {name: 'Public Root'}).waitFor()
  await chart.getByRole('button', {name: /^Private Ancestor\./}).click()
  assert.equal(await page.locator('.checklist').count(), 0)
  await page.evaluate(() => window.releaseCitations())
  await page.waitForFunction(() => window.releaseEvidence !== null)
  await page.locator('.checklist').waitFor()
  await page.getByRole('status').getByText('Checking living status…').waitFor()
  await page.evaluate(() => window.releaseLiving())
  assert.equal(await chart.getByRole('button', {name: /Private Ancestor.*Vitals unassessed/}).count(), 0)
  assert.match(await page.locator('research-progress-overview main').innerText(), /Private Ancestor/)
  await page.evaluate(async () => {
    window.view.active = false
    await window.view.updateComplete
    window.view.appState = window.makeState('guest')
    window.view.active = true
    await window.view.updateComplete
    window.releaseEvidence()
  })
  await page.waitForFunction(() => window.view.result && !window.view.loading && window.view.appState.permissions.canViewPrivate === false)
  await page.waitForTimeout(100)
  const visible = await page.locator('research-progress-overview main').innerText()
  assert.doesNotMatch(visible, /Private Ancestor|Private locator|Private source/)
  assert.equal(await page.evaluate(() => window.view.evidence?.sources?.has('source') ?? false), false)
  assert.equal(await page.getByRole('button', {name: /Private Ancestor/}).count(), 0)
  // Exercise the interface through user actions against a synthetic host session.
  await page.evaluate(async () => {
    const records = {
      people: [
        {handle: 'root', gramps_id: 'I1', primary_name: {first_name: 'Alex Root'}, parent_family_list: ['family']},
        {handle: 'parent', gramps_id: 'I2', primary_name: {first_name: 'Sam Parent'}, event_ref_list: [{ref: 'birth', role: 'Primary'}]},
      ],
      families: [{handle: 'family', father_handle: 'parent', child_ref_list: [{ref: 'root', frel: 'Birth', mrel: 'Birth'}]}],
      events: [{handle: 'birth', type: 'Birth', citation_list: ['citation']}],
      citations: [{handle: 'citation', source_handle: 'source', page: 'Page 42', media_list: [{ref: 'scan'}]}],
      sources: [{handle: 'source', title: 'Synthetic register'}],
    }
    window.syntheticRecords = records
    // A long synthetic line reaches grouped ranges in the deep pedigree view.
    let child = records.people[1]
    for (let generation = 2; generation <= 8; generation++) {
      const ancestor = {handle: `ancestor-${generation}`, gramps_id: `I${generation + 1}`, primary_name: {first_name: `Ancestor ${generation}`}}
      const family = {handle: `family-${generation}`, father_handle: ancestor.handle, child_ref_list: [{ref: child.handle, frel: 'Birth', mrel: 'Birth'}]}
      child.parent_family_list = [family.handle]
      records.people.push(ancestor)
      records.families.push(family)
      child = ancestor
    }
    window.failChart = false
    window.failVitals = false
    window.failWrite = false
    window.failEvidence = false
    const apiGet = async path => {
      const url = new URL(path, location.origin)
      const [, , kind, id] = url.pathname.split('/')
      if (window.failChart && kind === 'families') return {error: 'Unavailable'}
      if (window.failVitals && kind === 'events') return {error: 'Unavailable'}
      if (window.failEvidence && kind === 'sources') return {error: 'Unavailable'}
      if (kind === 'people' && id) return {data: structuredClone(records.people.find(person => person.handle === id)), etag: '"1"'}
      const handles = url.searchParams.get('handles')?.split(',')
      return {data: structuredClone((records[kind] ?? []).filter(record => handles ? handles.includes(record.handle) : record.gramps_id === url.searchParams.get('gramps_id')))}
    }
    const apiPut = async (path, person) => {
      if (window.failWrite) return {error: 'Unavailable'}
      records.people[records.people.findIndex(item => item.handle === person.handle)] = structuredClone(person)
      return {data: []}
    }
    window.view.active = false
    await window.view.updateComplete
    window.view.appState = {apiGet, apiPut, dbInfo: {database: {id: 'synthetic'}}, permissions: {canEdit: true, canViewPrivate: true}, settings: {homePerson: 'I1'}}
    window.view.active = true
  })
  await page.waitForFunction(() => window.view.result?.root?.gramps_id === 'I1' && !window.view.loading)
  const main = page.locator('research-progress-overview main')
  await main.getByRole('button', {name: 'Legend', exact: true}).click()
  const legend = main.getByRole('dialog', {name: 'Chart legend'})
  await legend.getByRole('list', {name: 'Status legend'}).waitFor()
  await legend.getByRole('button', {name: 'Close legend'}).click()
  await legend.waitFor({state: 'hidden'})
  const chartCell = main.getByRole('region', {name: 'Ancestor chart'}).getByRole('button', {name: /Sam Parent\./})
  const branchCell = main.getByRole('navigation', {name: 'Path from root'}).getByRole('button', {name: /Sam Parent\./})
  assert.equal(await chartCell.getAttribute('aria-label'), await branchCell.getAttribute('aria-label'))
  assert.equal(await chartCell.locator('.status-symbol').count(), 0)
  assert.equal(await branchCell.locator('.status-symbol').count(), 0)
  await branchCell.press('Enter')
  assert.equal(await chartCell.getAttribute('aria-pressed'), 'true')
  await page.evaluate(async () => {
    window.view.selected = undefined
    const interrupted = window.view.restoreView()
    window.view.selected = undefined
    await interrupted
    await window.view.updateComplete
    await window.view.restoreView()
    await window.view.updateComplete
  })
  await page.waitForFunction(() => window.view.renderRoot.activeElement?.id === 'selected-checklist')
  const detail = main.getByRole('region', {name: 'Vital record checklist'})
  await page.evaluate(() => { window.syntheticRecords.citations[0].media_list = [] })
  await detail.getByRole('button', {name: 'Refresh citations'}).click()
  await detail.getByRole('button', {name: 'Refresh citations'}).waitFor()
  assert.match(await detail.innerText(), /Needs citation/)
  assert.equal(await page.evaluate(() => window.view.selected.person.handle), 'parent')
  await page.evaluate(() => { window.syntheticRecords.citations[0].media_list = [{ref: 'scan'}] })
  await detail.getByRole('button', {name: 'Refresh citations'}).click()
  await detail.getByRole('button', {name: 'Refresh citations'}).waitFor()
  assert.match(await detail.innerText(), /Citation with media/)
  const desktop = page.viewportSize()
  await page.setViewportSize({width: 390, height: 800})
  assert.equal(await main.locator('.branch-scroll').evaluate(node => node.scrollWidth <= node.clientWidth), true)
  await page.setViewportSize(desktop)
  await detail.locator('.event-citations > summary').first().click()
  await detail.getByText('Synthetic register').waitFor()
  assert.match(await detail.innerText(), /Page 42/)
  await page.evaluate(() => {
    window.navPath = null
    window.view.addEventListener('nav', event => { window.navPath = event.detail.path })
  })
  const personLink = detail.getByRole('link', {name: 'Open person in Gramps'})
  const checklistUrl = page.url()
  const [newTab] = await Promise.all([
    page.context().waitForEvent('page'),
    personLink.click({button: 'middle'}),
  ])
  await newTab.waitForURL('**/person/I2')
  assert.equal(page.url(), checklistUrl)
  assert.equal(await page.evaluate(() => window.navPath), null)
  await newTab.close()
  for (const modifier of [{metaKey: true}, {ctrlKey: true}, {shiftKey: true}, {altKey: true}]) {
    assert.equal(await personLink.evaluate((link, modifier) => {
      const click = new MouseEvent('click', {bubbles: true, cancelable: true, ...modifier})
      let intercepted
      link.addEventListener('click', event => {
        intercepted = event.defaultPrevented
        event.preventDefault()
      }, {once: true})
      link.dispatchEvent(click)
      return intercepted
    }, modifier), false)
  }
  await personLink.click()
  assert.equal(await page.evaluate(() => window.navPath), 'person/I2')
  for (const changed of [false, true]) {
    await page.evaluate(async changed => {
      const view = window.view
      window.previousChecklist = view.result
      history.pushState(null, '', '/person/I2')
      view.active = false
      view.appState = {...view.appState}
      await view.updateComplete
      if (changed) window.dispatchEvent(new Event('db:changed'))
      history.back()
    }, changed)
    await page.waitForURL(checklistUrl)
    await page.evaluate(() => { window.view.active = true })
    await detail.locator('.checklist').waitFor()
    assert.equal(await page.evaluate(() => window.view.result === window.previousChecklist), !changed)
  }
  await page.evaluate(() => { window.failEvidence = true })
  await main.getByRole('button', {name: /Parent not recorded\./}).first().click()
  await main.getByRole('button', {name: /Sam Parent\./}).first().click()
  await detail.getByRole('alert').getByText('Citation details could not load.').waitFor()
  await page.evaluate(() => { window.failEvidence = false })
  await main.getByRole('button', {name: /Parent not recorded\./}).first().click()
  await main.getByRole('button', {name: /Sam Parent\./}).first().click()
  await detail.locator('.event-citations > summary').first().click()
  await detail.getByText('Synthetic register').waitFor()
  await page.evaluate(() => { window.failWrite = true })
  await detail.getByRole('button', {name: 'Mark person research done'}).click()
  await detail.getByRole('alert').getByText(/could not be saved/).waitFor()
  await page.evaluate(() => { window.failWrite = false })
  await detail.getByRole('button', {name: 'Mark person research done'}).click()
  await detail.getByRole('button', {name: /Reopen/}).waitFor()
  await detail.getByRole('button', {name: /Reopen/}).click()
  await detail.getByRole('button', {name: 'Mark person research done'}).waitFor()
  await detail.getByRole('button', {name: 'Set as root'}).click()
  await page.waitForFunction(() => window.view.result?.root?.gramps_id === 'I2' && !window.view.loading)
  assert.equal(new URL(page.url()).searchParams.get('root'), 'I2')
  await page.goBack()
  await page.waitForFunction(() => window.view.result?.root?.gramps_id === 'I1' && !window.view.loading)
  await page.evaluate(() => {
    window.failVitals = true
    window.dispatchEvent(new Event('db:changed'))
  })
  await main.getByRole('alert').getByText('Vital records and citations could not load. Try refreshing.').waitFor()
  await main.getByRole('region', {name: 'Ancestor chart'}).getByRole('button', {name: /^Sam Parent.*Vitals unassessed/}).waitFor()
  await page.evaluate(() => { window.failVitals = false })
  await page.evaluate(() => { window.failChart = true })
  await page.evaluate(() => window.dispatchEvent(new Event('db:changed')))
  await main.getByRole('alert').getByText('The chart could not load. Try refreshing.').waitFor()
  await page.evaluate(() => { window.failChart = false })
  await page.evaluate(() => window.dispatchEvent(new Event('db:changed')))
  await page.waitForFunction(() => window.view.result?.root?.gramps_id === 'I1' && !window.view.loading)
  await main.getByRole('button', {name: /Parent not recorded\./}).first().click()
  const gap = main.getByRole('region', {name: 'Parent link'})
  assert.match(await gap.innerText(), /Look for a record that names this parent/)
  await main.getByRole('combobox', {name: 'Generations'}).selectOption('8')
  await page.waitForFunction(() => window.view.result?.rows.length === 9 && !window.view.loading)
  assert.equal(new URL(page.url()).searchParams.get('generations'), '8')
  await main.getByRole('button', {name: /Gen\. 1\. Sam Parent/}).click()
  await main.getByRole('region', {name: 'Vital record checklist'}).getByRole('heading', {name: 'Sam Parent'}).waitFor()
  assert.equal(new URL(page.url()).searchParams.get('selected'), '0')
  const grouped = main.getByRole('button', {name: /Gen\. 8\. Positions 1–4/})
  assert.match(await grouped.getAttribute('aria-label'), /Vitals missing: 1.*Unresolved parent: 1|Unresolved parent: 1.*Vitals missing: 1/)
  assert.match(await grouped.getAttribute('aria-label'), /Beyond known parents: 2/)
  const patterns = await grouped.locator('span').evaluateAll(spans => spans.map(span => getComputedStyle(span).backgroundImage))
  assert.deepEqual(patterns, ['none', 'none', 'none'])
  await grouped.press('Enter')
  const range = main.getByRole('region', {name: 'Generation 8'})
  await range.waitFor()
  assert.match(await range.innerText(), /Unresolved parent: 1/)
  assert.equal(new URL(page.url()).searchParams.get('range'), '8:0')
  await main.getByRole('button', {name: 'I3', exact: true}).click()
  assert.equal(new URL(page.url()).searchParams.get('line'), '00')
  await main.getByRole('button', {name: 'Whole tree'}).click()
  assert.equal(new URL(page.url()).searchParams.get('line'), 'all')
  await page.evaluate(() => window.dispatchEvent(new Event('db:changed')))
  await page.waitForFunction(() => window.view.result && !window.view.loading)
  await main.getByRole('button', {name: /Gen\. 1\. Sam Parent/}).click()
  assert.match(await detail.innerText(), /visible records do not establish whether a death record applies/)
  await exerciseRecordVariants(page, main)
  await exerciseChartControls(page, main)
  await exerciseSessionChanges(page, main)
  await exerciseResearchWorkflow(page, main)
  if (process.env.BROWSER_COVERAGE) {
    await page.evaluate(async () => {
      const {exerciseResearchContracts} = await import('/plugin.js')
      await exerciseResearchContracts()
    })
    const entries = await page.coverage.stopJSCoverage()
    const bundle = entries.find(entry => new URL(entry.url).pathname === '/plugin.js')
    assert.ok(bundle, 'Browser coverage must include the plugin bundle')
    assert.ok(bundle.source, 'Browser coverage must include bundle source')
    const map = JSON.parse(await readFile('dist/coverage/plugin.js.map', 'utf8'))
    const report = MCR({
      outputDir: 'coverage/browser',
      reports: ['v8', 'console-details', 'v8-json'],
      all: {dir: 'src', filter: '**/*.js'},
      sourceFilter: path => !path.includes('node_modules/') && (path.startsWith('src/') || path.includes('/src/')),
    })
    await report.add([{...bundle, url: pathToFileURL(resolve('dist/coverage/plugin.js')).href, sourceMap: map}])
    const result = await report.generate()
    assert.ok(result?.files?.length && result.summary?.lines?.total > 0, 'Browser coverage must include project source')
    checkBrowserCoverage(result, [...globSync('src/**/*.js')].sort())
  }
  console.log('Browser flows and session isolation passed with synthetic records')
} finally {
  await browser?.close()
  await new Promise(resolve => server.close(resolve))
}
