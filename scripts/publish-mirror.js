// Add a tagged build from dist/ to a checked-out gh-pages mirror. Preserve the
// withdrawal list and published artifacts, and allow retries with identical files.
import {createHash} from 'node:crypto'
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'

const [mirror, id, tag, sha] = process.argv.slice(2)
const notes = process.env.RELEASE_NOTES
const stableVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
if (!mirror || !/^[\w-]+\/[\w-][\w.-]*$/.test(id ?? '') || !/^[a-f0-9]{40}$/.test(sha ?? '')) {
  throw new Error('Usage: node scripts/publish-mirror.js <mirror> <owner/repo> <tag> <commit SHA>')
}

const manifestBytes = readFileSync('dist/manifest.json')
const bundle = readFileSync('dist/plugin.js')
const {key, name, description, version, pluginApi} = JSON.parse(manifestBytes)
if (typeof version !== 'string' || !stableVersion.test(version) || tag !== `v${version}`) {
  throw new Error(`Release tag ${tag} does not match a stable manifest version (${version})`)
}
const sha256 = createHash('sha256').update(bundle).digest('hex')

const indexPath = join(mirror, 'index.json')
const index = JSON.parse(readFileSync(indexPath, 'utf8'))
const plugin = index.plugins.find(entry => entry.id === id)
if (!plugin || plugin.key !== key) {
  throw new Error(`Mirror is missing the existing plugin entry for ${id} with key ${key}`)
}
const published = plugin.versions.find(entry => entry.version === version || entry.sha === sha)
let release = published
const releasePath = join(mirror, id, sha)
const manifestPath = join(releasePath, 'manifest.json')
const bundlePath = join(releasePath, 'plugin.js')
if (published) {
  if (published.version !== version || published.sha !== sha || published.sha256 !== sha256 ||
      published.pluginApi !== pluginApi || !readFileSync(manifestPath).equals(manifestBytes) ||
      !readFileSync(bundlePath).equals(bundle)) {
    throw new Error(`Refusing to replace published version ${published.version} or revision ${published.sha}`)
  }
} else {
  if (existsSync(releasePath)) {
    throw new Error(`Refusing to replace an existing release directory at ${releasePath}`)
  }
  mkdirSync(releasePath, {recursive: true})
  writeFileSync(manifestPath, manifestBytes)
  writeFileSync(bundlePath, bundle)

  release = {version, pluginApi, sha, sha256}
  plugin.versions.push(release)
  plugin.versions.sort((left, right) => right.version.localeCompare(left.version, 'en', {numeric: true}))
  if (plugin.versions[0].sha === sha) {
    Object.assign(plugin, {name, description})
  }
}

const notesChanged = notes?.trim() && notes !== release.notes
if (notesChanged) release.notes = notes
if (!published || notesChanged) {
  writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n')
} else {
  console.log(`${tag} is already in the mirror`)
}
