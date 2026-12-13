// A copy to play from disk with no server, external fonts or network requests.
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
  ['damascus', 'venice', 'portraits', 'materials', 'souk', 'rialto'].map((k) => [
    k,
    inline(k + '.webp', 'image/webp'),
  ]),
)
const styles = read('src/style.css').replace(/\/art\/([a-z]+\.woff2)/g, (_, file) =>
  inline(file, 'font/woff2'),
)
const licenses = [
  'node_modules/three/LICENSE',
  'node_modules/cannon-es/LICENSE',
  ...['archivo', 'libre-caslon-text', 'newsreader'].map((f) => 'public/art/OFL-' + f + '.txt'),
]
  .map(read)
  .join('\n')
const portable = read('index.html')
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + styles + '</style>')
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
