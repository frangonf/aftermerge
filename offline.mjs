// Package Vite's output as one file that also works directly from disk.
import { readFileSync, writeFileSync } from 'node:fs'

const load = (path) => readFileSync('dist/' + path.replace(/^\//, ''), 'utf8')
const uri = (mime, path) =>
  `data:${mime};base64,${readFileSync('dist/' + path.replace(/^\//, '')).toString('base64')}`
const license = [
  'lucide',
  ...['inter', 'space-grotesk', 'jetbrains-mono'].map((f) => '@fontsource-variable/' + f),
]
  .map((pkg) => pkg + '\n' + readFileSync('node_modules/' + pkg + '/LICENSE', 'utf8'))
  .join('\n\n')
writeFileSync('dist/THIRD_PARTY.txt', license)
const page = load('index.html')
  .replace(/<link rel="stylesheet"[^>]+href="([^"]+)">/, (_, path) => {
    const css = load(path).replace(
      /url\(["']?(\/assets\/[^)'" ]+\.woff2)["']?\)/g,
      (_, font) => 'url(' + uri('font/woff2', font) + ')',
    )
    return `<style>${css}</style>`
  })
  .replace(
    /<script type="module"[^>]+src="([^"]+)"><\/script>/,
    (_, path) =>
      `<script type="module">${load(path).replace(/<\/script/gi, '<\\/script')}</script>`,
  )
  .replaceAll('/mark.svg', uri('image/svg+xml', 'mark.svg'))
if (
  page.includes('/assets/') ||
  !page.includes('data:font/woff2') ||
  !page.includes('<script type="module">')
)
  throw Error('Unexpected Vite output. Check bundled asset paths.')
writeFileSync('dist/play.html', page + '\n<!--\n' + license.replaceAll('--', '- -') + '\n-->\n')
