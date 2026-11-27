import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'

/**
 * Local-only editor. A tiny dev-server API reads and writes the web app's
 * data files directly, so a save here is a change in apps/web you can commit.
 */
const webDir = path.resolve(import.meta.dirname, '../web')
const files: Record<string, string> = {
  cards: path.join(webDir, 'src/data/cards.json'),
  sets: path.join(webDir, 'src/data/sets.json'),
  'manual-sets': path.join(webDir, 'src/data/sets.manual.json'),
}
const imageDir = path.join(webDir, 'public/cards')

function readBody(req: import('node:http').IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf-8')))
      } catch (err) {
        reject(err)
      }
    })
    req.on('error', reject)
  })
}

function dataApi(): Plugin {
  return {
    name: 'data-api',
    configureServer(server) {
      server.middlewares.use('/api/data', async (req, res) => {
        const file = files[(req.url ?? '').replace(/^\//, '')]
        if (!file) {
          res.statusCode = 404
          return res.end('Unknown file')
        }
        if (req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json')
          return res.end(await readFile(file, 'utf-8'))
        }
        if (req.method === 'PUT' && !file.endsWith('/sets.json')) {
          try {
            await writeFile(file, JSON.stringify(await readBody(req), null, 2) + '\n')
            return res.end(JSON.stringify({ ok: true }))
          } catch {
            res.statusCode = 400
            return res.end(JSON.stringify({ ok: false }))
          }
        }
        res.statusCode = 405
        res.end('Method not allowed')
      })

      server.middlewares.use('/api/upload-image', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          return res.end('Method not allowed')
        }
        try {
          const { id, dataUrl } = await readBody(req)
          const m = /^data:image\/(\w+);base64,(.+)$/.exec(dataUrl)
          if (!m) throw new Error('Invalid image')
          const ext = m[1].replace('jpeg', 'jpg')
          const base = String(id).toLowerCase().replace(/[^a-z0-9-]+/g, '-') || 'card'
          const name = `${base}-${Date.now()}.${ext}`
          await mkdir(imageDir, { recursive: true })
          await writeFile(path.join(imageDir, name), Buffer.from(m[2], 'base64'))
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true, filename: name }))
        } catch {
          res.statusCode = 400
          res.end(JSON.stringify({ ok: false }))
        }
      })

      // Saves a full-size source photo (e.g. an announcement image) into
      // .image-sources/ for cropping later. Called from other tabs, so it answers
      // CORS and Private Network Access preflights. Local dev server only.
      server.middlewares.use('/api/save-source', async (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
        res.setHeader('Access-Control-Allow-Private-Network', 'true')
        if (req.method === 'OPTIONS') return res.end()
        if (req.method !== 'POST') {
          res.statusCode = 405
          return res.end()
        }
        try {
          const { name, dataUrl } = await readBody(req)
          const m = /^data:image\/(\w+);base64,(.+)$/.exec(dataUrl)
          if (!m) throw new Error('Invalid image')
          const safe = String(name).toLowerCase().replace(/[^a-z0-9-]+/g, '-')
          const dir = path.resolve(import.meta.dirname, '../../.image-sources')
          await mkdir(dir, { recursive: true })
          await writeFile(path.join(dir, `${safe}.${m[1].replace('jpeg', 'jpg')}`), Buffer.from(m[2], 'base64'))
          res.end(JSON.stringify({ ok: true }))
        } catch {
          res.statusCode = 400
          res.end(JSON.stringify({ ok: false }))
        }
      })

      // Downloads a source photo by URL into .image-sources/. Used by
      // public/grab.html, which receives a list of {name, url} in its hash.
      server.middlewares.use('/api/fetch-source', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          return res.end()
        }
        try {
          const { name, url } = await readBody(req)
          if (!/^https:\/\//.test(url)) throw new Error('https only')
          const r = await fetch(url)
          if (!r.ok) throw new Error(String(r.status))
          const type = r.headers.get('content-type') ?? ''
          if (!type.startsWith('image/')) throw new Error('not an image')
          const ext = type.includes('png') ? 'png' : type.includes('webp') ? 'webp' : 'jpg'
          const safe = String(name).toLowerCase().replace(/[^a-z0-9-]+/g, '-')
          const dir = path.resolve(import.meta.dirname, '../../.image-sources')
          await mkdir(dir, { recursive: true })
          const buf = Buffer.from(await r.arrayBuffer())
          await writeFile(path.join(dir, `${safe}.${ext}`), buf)
          res.end(JSON.stringify({ ok: true, bytes: buf.length }))
        } catch (err) {
          res.statusCode = 400
          res.end(JSON.stringify({ ok: false, error: String(err) }))
        }
      })

      // Lets the editor show card art straight from the web app's folder.
      server.middlewares.use('/card-images', async (req, res) => {
        try {
          const name = path.basename(decodeURIComponent(req.url ?? ''))
          const buf = await readFile(path.join(imageDir, name))
          res.end(buf)
        } catch {
          res.statusCode = 404
          res.end()
        }
      })
    },
  }
}

export default defineConfig({
  server: { port: 5181, strictPort: true },
  plugins: [react(), dataApi()],
})
