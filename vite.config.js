import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { replaceHead } from './scripts/seo-html.mjs'
import { pageFromPath } from './src/seo/routes.js'

export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: 'route-seo',
    transformIndexHtml(html, context) {
      return replaceHead(html, context.server ? pageFromPath(context.originalUrl?.split('?')[0] || '/') : 'portal');
    },
  }],
  base: '/',
  server: { proxy: { '/api': { target: 'http://localhost:8787', changeOrigin: true } } },
})
