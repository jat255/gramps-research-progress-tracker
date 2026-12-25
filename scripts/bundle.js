import {copyFile, mkdir} from 'node:fs/promises'
import {build, context} from 'esbuild'

await mkdir('dist', {recursive: true})
await copyFile('manifest.json', 'dist/manifest.json')

const coverage = process.argv.includes('--coverage')
const options = {
  entryPoints: [coverage ? 'test/research-contract.browser.js' : 'src/plugin.js'],
  outfile: coverage ? 'dist/coverage/plugin.js' : 'dist/plugin.js',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: !coverage,
  treeShaking: !coverage,
  sourcemap: coverage ? 'external' : false,
}

if (process.argv.includes('--serve')) {
  const bundle = await context(options)
  await bundle.watch()
  await bundle.serve({
    host: '127.0.0.1',
    port: 8002,
    servedir: 'dist',
    cors: {origin: '*'},
  })
  console.log('Plugin available at http://127.0.0.1:8002/plugin.js')
} else {
  await build(options)
}
