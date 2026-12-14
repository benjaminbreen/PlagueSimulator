// A copy to play from disk with no server, external fonts or network requests.
import { styles as editions } from '../src/editions.js'
import { build } from 'vite'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
const read = (path) => readFileSync(path, 'utf8')
const inline = (file, type) =>
  'data:' + type + ';base64,' + readFileSync('public/art/' + file).toString('base64')
const buildResult = await build({
  configFile: false,
  build: {
    write: false,
    chunkSizeWarningLimit: 800,
    rollupOptions: { input: 'src/main.js', output: { format: 'iife', inlineDynamicImports: true } },
  },
})
const bundle = buildResult.output.find((file) => file.type === 'chunk').code
const images = Object.fromEntries(
  [
    'portraits',
    'materials',
    'souk',
    'rialto',
    ...editions.flatMap((id) =>
      ['damascus', 'venice'].map((city) => (id === 'painted' ? city : id + '-' + city)),
    ),
  ].map((k) => [k, inline(k + '.webp', 'image/webp')]),
)
const styles = (read('src/style.css') + '\n' + read('src/editions.css')).replace(
  /\/art\/([a-z]+\.(?:woff2|ttf))/g,
  (_, file) => inline(file, file.endsWith('.ttf') ? 'font/ttf' : 'font/woff2'),
)
const licenses = [
  'node_modules/three/LICENSE',
  'node_modules/cannon-es/LICENSE',
  ...['archivo', 'libre-caslon-text', 'newsreader', 'oswald', 'germania'].map(
    (f) => 'public/art/OFL-' + f + '.txt',
  ),
]
  .map(read)
  .join('\n')
const portable = read('index.html')
  .replace(/(?:<link rel="stylesheet".*?>\s*)+/, () => '<style>' + styles + '</style>')
  .replace(
    /<script type="module".*?<\/script>/,
    () =>
      '<script>window.art=' +
      JSON.stringify(images) +
      ';\n' +
      bundle.replaceAll('</script', '<\\/script') +
      '</script>\n<!-- ' +
      licenses +
      ' -->',
  )
mkdirSync('release', { recursive: true })
writeFileSync('release/Plague Simulator V2.html', portable)
