import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    license: { fileName: 'third-party-licenses.md' },
    // Keep the game code and vendor libraries separately cacheable across releases.
    rollupOptions: {
      output: {
        manualChunks: { rendering: ['three'], physics: ['cannon-es'] },
      },
    },
    chunkSizeWarningLimit: 800,
  },
})
