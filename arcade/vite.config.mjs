import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
export default defineConfig({
  root: 'arcade',
  base: './',
  publicDir: false,
  plugins: [
    {
      name: 'notices',
      generateBundle() {
        const licenses = ['inter', 'space-grotesk', 'jetbrains-mono'].map(
          (pkg) =>
            pkg +
            '\n' +
            readFileSync('node_modules/@fontsource-variable/' + pkg + '/LICENSE', 'utf8'),
        )
        this.emitFile({ type: 'asset', fileName: 'LICENSES.txt', source: licenses.join('\n') })
      },
    },
  ],
  build: { outDir: '../dist/arcade', emptyOutDir: true },
})
