import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'academy-offline-assets',
      apply: 'build',
      generateBundle(_options, bundle) {
        this.emitFile({
          type: 'asset',
          fileName: 'offline-assets.json',
          source: JSON.stringify(Object.keys(bundle).filter(name => name.startsWith('assets/'))),
        })
      },
    },
  ],
  server: { port: 4173 },
})
