import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
export default defineConfig({
  plugins: [
    {
      name: 'notices',
      generateBundle() {
        const licenses = [
          'three',
          '@fontsource-variable/inter',
          '@fontsource-variable/space-grotesk',
          '@fontsource-variable/jetbrains-mono',
        ].map((pkg) => pkg + '\n' + readFileSync('node_modules/' + pkg + '/LICENSE', 'utf8'))
        this.emitFile({ type: 'asset', fileName: 'LICENSES.txt', source: licenses.join('\n') })
      },
    },
  ],
  root: 'night',
  base: './',
  publicDir: false,
  build: { outDir: '../dist/night', emptyOutDir: true, chunkSizeWarningLimit: 700 },
})
