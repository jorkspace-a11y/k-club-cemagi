import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  publicDir: false,
  build: { outDir: 'docs', assetsDir: 'bundle', emptyOutDir: false },
  plugins: [react(), tailwindcss()],
})
