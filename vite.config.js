import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const page = (p) => fileURLToPath(new URL(p, import.meta.url))

// BASE_PATH lets the same build serve from a user site (https://<user>.github.io/)
// or a project site (https://<user>.github.io/<repo>/). The deploy workflow sets it.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  worker: { format: 'es' },
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        main: page('index.html'),
        rag: page('demos/rag/index.html'),
        iroc: page('demos/iroc/index.html'),
        sih: page('demos/sih/index.html'),
        meet: page('demos/meet/index.html'),
        earth: page('demos/earth/index.html'),
      },
    },
  },
})
