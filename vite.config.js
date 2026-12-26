import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// manifest.json points at these files, so they need fixed names (no hash)
const FIXED_NAMES = ['background', 'content']

export default defineConfig({
  plugins: [react(), tailwindcss()],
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
