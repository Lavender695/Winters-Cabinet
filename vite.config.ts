import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// A relative base keeps the site working from any deploy path, including
// https://<user>.github.io/<repo>/ where a root-absolute base would 404.
// VITE_SITE_URL is only used to make the Open Graph URLs absolute at build time.
const siteUrl = (process.env.VITE_SITE_URL ?? '').replace(/\/+$/, '')

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'site-url-in-html',
      transformIndexHtml: {
        order: 'pre',
        handler: (html: string) => html.replaceAll('__SITE_URL__', siteUrl),
      },
    },
  ],
})
