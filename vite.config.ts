import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  build: {
    outDir: 'docs',
    assetsDir: 'bundle',
    emptyOutDir: false,
    rollupOptions: { input: ['index.html', 'villas.html', 'villa-2.html', 'villa-3.html', 'villa-5.html', 'villa-7.html'] },
  },
  plugins: [react(), tailwindcss()],
})
