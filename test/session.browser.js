import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const browserPath = process.env.CHROME_PATH || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'chromium')
const server = createServer(async (request, response) => {
  if (request.url === '/plugin.js') {
    response.setHeader('Content-Type', 'text/javascript')
    response.end(await readFile('dist/plugin.js'))
  } else {
    response.setHeader('Content-Type', 'text/html')
    response.end('<!doctype html><research-progress-overview></research-progress-overview><script type="module">import {register} from "/plugin.js"; customElements.define("grampsjs-form-select-object", class extends HTMLElement {reset() {}}); await register({ready: async () => {}, registerView() {}}); window.ready = true;</script>')
  }
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
let browser
try {
  browser = await chromium.launch({executablePath: browserPath, headless: true})
  const page = await browser.newPage()
  await page.goto(`http://127.0.0.1:${server.address().port}/plugin/research-progress/overview?root=I1&generations=1&selected=0`)
  await page.waitForFunction(() => window.ready)
  await page.evaluate(() => {
    const root = {handle: 'root', gramps_id: 'I1', primary_name: {first_name: 'Public Root'}, parent_family_list: ['family']}
    const privatePerson = {handle: 'private', gramps_id: 'I2', primary_name: {first_name: 'Private Ancestor'}, event_ref_list: [{ref: 'birth', role: 'Primary'}]}
    const records = {
      people: [root, privatePerson],
      families: [{handle: 'family', father_handle: 'private', mother_handle: '', child_ref_list: [{ref: 'root', frel: 'Birth', mrel: 'Birth'}]}],
      events: [{handle: 'birth', type: 'Birth', citation_list: ['citation']}],
      citations: [{handle: 'citation', source_handle: 'source', page: 'Private locator', media_list: [{ref: 'media'}]}],
    }
    window.releaseEvidence = null
    const api = role => async path => {
      const url = new URL(path, location.origin)
      const kind = url.pathname.split('/')[2]
      if (kind === 'living') return {data: {living: false}}
      if (kind === 'sources' && role === 'owner') {
        return new Promise(resolve => { window.releaseEvidence = () => resolve({data: [{handle: 'source', title: 'Private source'}]}) })
      }
      const handles = url.searchParams.get('handles')?.split(',')
      const values = (records[kind] ?? []).filter(record => handles ? handles.includes(record.handle) : record.gramps_id === url.searchParams.get('gramps_id'))
      return {data: role === 'guest' && kind === 'people' ? values.filter(person => person.handle !== 'private') : values}
    }
    window.view = document.querySelector('research-progress-overview')
    window.makeState = role => ({apiGet: api(role), dbInfo: {database: {id: 'tree'}}, permissions: {canViewPrivate: role === 'owner'}, settings: {homePerson: 'I1'}})
    window.view.appState = window.makeState('owner')
    window.view.active = true
  })
  await page.waitForFunction(() => window.releaseEvidence !== null)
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
  assert.match(visible, /0 \/ 2\s+ancestor positions identified/)
  assert.equal(await page.evaluate(() => window.view.evidence?.sources?.has('source') ?? false), false)
  assert.equal(await page.locator('research-progress-overview a[href*="I2"]').count(), 0)
  console.log('Session isolation passed with a delayed owner evidence response')
} finally {
  await browser?.close()
  await new Promise(resolve => server.close(resolve))
}
