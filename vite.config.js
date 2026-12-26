import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// manifest.json points at these files, so they need fixed names (no hash)
const FIXED_NAMES = ['background', 'content']

// Firefox needs background.scripts, which Chrome and Edge warn about, so it gets its own copy
// of the build (dist-firefox) with an adjusted manifest.
function firefoxBuild() {
  let outDir
  return {
    name: 'firefox-build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle(error) {
      if (error) return
      const firefoxDir = `${outDir}-firefox`
      rmSync(firefoxDir, { recursive: true, force: true }) // drops files from older builds
      cpSync(outDir, firefoxDir, { recursive: true })
      const manifest = JSON.parse(readFileSync(`${outDir}/manifest.json`, 'utf8'))
      manifest.background = { scripts: [manifest.background.service_worker], type: manifest.background.type }
      writeFileSync(`${firefoxDir}/manifest.json`, JSON.stringify(manifest, null, 2))
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), firefoxBuild()],
  build: {
    rolldownOptions: {
      input: {
        popup: 'popup.html',
        background: 'src/background.js',
        content: 'src/content.js',
      },
      output: {
        entryFileNames: (chunk) => (FIXED_NAMES.includes(chunk.name) ? '[name].js' : 'assets/[name]-[hash].js'),
      },
    },
  },
})
