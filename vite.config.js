import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// BASE_PATH lets the same build serve from a user site (https://<user>.github.io/)
// or a project site (https://<user>.github.io/<repo>/). The deploy workflow sets it.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  build: { target: 'es2020', cssCodeSplit: false },
})
