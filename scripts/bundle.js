import {copyFile, mkdir} from 'node:fs/promises'
import {build, context} from 'esbuild'

await mkdir('dist', {recursive: true})
await copyFile('manifest.json', 'dist/manifest.json')

const options = {
  entryPoints: ['src/plugin.js'],
  outfile: 'dist/plugin.js',
  bundle: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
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
