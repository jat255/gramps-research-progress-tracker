import {copyFile, mkdir} from 'node:fs/promises'
import {build, context} from 'esbuild'

await mkdir('dist', {recursive: true})
await copyFile('manifest.json', 'dist/manifest.json')

const options = {
  entryPoints: ['src/plugin.js'],
  outfile: process.argv.includes('--coverage') ? 'dist/coverage/plugin.js' : 'dist/plugin.js',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: !process.argv.includes('--coverage'),
  treeShaking: !process.argv.includes('--coverage'),
  sourcemap: process.argv.includes('--coverage') ? 'external' : false,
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
