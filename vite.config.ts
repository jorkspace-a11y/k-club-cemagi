import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  build: {
    outDir: 'docs',
    assetsDir: 'bundle',
    emptyOutDir: false,
    rollupOptions: { input: ['index.html', 'villas.html'] },
  },
  plugins: [react(), tailwindcss()],
})
