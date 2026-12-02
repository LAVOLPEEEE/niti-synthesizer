import { readdirSync, readFileSync, writeFileSync, rmSync } from 'fs'

await Bun.build({
  entrypoints: ['./src/index.html'],
  outdir: './dist',
  minify: true,
  target: 'browser'
})

// Вшиваем стили и скрипт прямо в index.html,
// чтобы dist/index.html открывался двойным щелчком, без сервера
const files = readdirSync('./dist')
const cssFile = files.find((file) => file.endsWith('.css'))
const jsFile = files.find((file) => file.endsWith('.js'))

const css = readFileSync(`./dist/${cssFile}`, 'utf8')
const js = readFileSync(`./dist/${jsFile}`, 'utf8').replaceAll('</script', '<\\/script')

let html = readFileSync('./dist/index.html', 'utf8')
html = html.replace(/<link rel="stylesheet" crossorigin href="\.\/[^"]+\.css">/, () => `<style>${css}</style>`)
html = html.replace(/<script type="module" crossorigin src="\.\/[^"]+\.js"><\/script>/, '')
html = html.replace('</body>', () => `<script type="module">${js}</script>\n</body>`)

writeFileSync('./dist/index.html', html)
rmSync(`./dist/${cssFile}`)
rmSync(`./dist/${jsFile}`)

console.log('Готово: dist/index.html можно открыть двойным щелчком')
