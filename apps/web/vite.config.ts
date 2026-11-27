import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

/**
 * The site is host-agnostic. It builds for the root of a domain by default
 * (Netlify, Vercel, Cloudflare Pages, a custom domain). To serve it from a
 * sub-path instead — GitHub Pages at user.github.io/repo-name/ — build with:
 *
 *   BASE_PATH=/repo-name/ npm run build:web
 */
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  server: { port: 5180, strictPort: true },
  preview: { port: 5180 },
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
    }),
    react(),
  ],
})
