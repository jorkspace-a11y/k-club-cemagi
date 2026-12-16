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
  plugins: [react(), tailwindcss(), {
    name: 'cemagi-first-paint',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (ctx.path !== '/index.html') return html
        // The beach can paint while the app downloads, even on a cold visit.
        return html.replace('<script type="module"', '<script fetchpriority="low" type="module"')
          .replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g, (link, file) => {
            const css = ctx.bundle?.[file]
            if (css?.type !== 'asset' || typeof css.source !== 'string') return link
            return '<style>' + css.source.replaceAll('url(../', 'url(./') + '</style>'
          })
      },
    },
  }],
})
