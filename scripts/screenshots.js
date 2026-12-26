import {spawn} from 'node:child_process'
import {createServer} from 'node:http'
import {readFile, mkdir, mkdtemp, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'

const chrome = process.env.CHROME_PATH || (process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'chromium')
const root = resolve('.')
const output = resolve('docs/screenshots')
await mkdir(output, {recursive: true})
const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname
  try {
    if (path === '/plugin/research-progress/overview') {
      response.setHeader('Content-Type', 'text/html')
      response.end('<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#fff;--md-sys-color-surface-container:#fff;--md-sys-color-on-surface:#1c1b1b;--md-sys-color-primary:#6d4f42;--md-sys-color-on-surface-variant:#444;--md-sys-color-secondary-container:#d3e4fb;--md-sys-color-on-secondary-container:#254a73} research-progress-overview{display:block;max-width:1450px;margin:auto;padding:24px}</style></head><body><research-progress-overview></research-progress-overview><script type="module" src="/scripts/screenshot-fixture.js"></script></body></html>')
      return
    }
    if (!['/dist/plugin.js', '/scripts/screenshot-fixture.js'].includes(path)) throw new Error('Not found')
    response.setHeader('Content-Type', 'text/javascript')
    response.end(await readFile(join(root, path)))
  } catch {
    response.writeHead(404).end()
  }
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
const profile = await mkdtemp(join(tmpdir(), 'gramps-screenshots-'))
try {
  const screenshots = [
    ['overview', 'generations=3', '1500,1050'],
    ['checklist', 'generations=3&selected=0', '1500,1050'],
    ['research-tasks', 'generations=3&selected=0&taskShot=list', '1050,640'],
    ['research-task-form', 'generations=3&selected=0&taskShot=form', '1050,900'],
  ]
  for (const [name, query, size] of screenshots) {
    const args = ['--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${size}`, '--virtual-time-budget=5000', `--user-data-dir=${profile}`, `--screenshot=${join(output, `${name}.png`)}`, `http://127.0.0.1:${server.address().port}/plugin/research-progress/overview?root=I0001&${query}`]
    await new Promise((resolve, reject) => {
      const child = spawn(chrome, args, {stdio: 'ignore'})
      child.on('error', reject)
      child.on('exit', code => code === 0 ? resolve() : reject(new Error(`Chrome exited with status ${code}`)))
    })
    console.log(`Saved docs/screenshots/${name}.png`)
  }
} finally {
  server.close()
  await rm(profile, {recursive: true, force: true})
}
