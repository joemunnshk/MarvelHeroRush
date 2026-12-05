// Writes a copy of index.html for every card page and the sets page, each with its own title and description.
// Static hosts then answer those URLs with status 200, and link previews show the right card.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'

const dist = new URL('../dist/', import.meta.url).pathname
const cards = JSON.parse(readFileSync(new URL('../src/data/cards.json', import.meta.url)))
const html = readFileSync(join(dist, 'index.html'), 'utf8')
const base = process.env.BASE_PATH ?? "/"
// Link previews need an absolute image URL; set SITE_ORIGIN (for example https://example.com) to get one.
const origin = process.env.SITE_ORIGIN ?? ""

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function page(title, description, image) {
  let out = html
    .replace(/<title>.*?<\/title>/, `<title>${escape(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${escape(description)}$2`)
  const og = [
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:site_name" content="Hero Rush Index" />`,
    image && `<meta property="og:image" content="${escape(image)}" />`,
  ]
    .filter(Boolean)
    .join('\n    ')
  return out.replace('</head>', `    ${og}\n  </head>`)
}

function write(dir, contents) {
  mkdirSync(join(dist, dir), { recursive: true })
  writeFileSync(join(dist, dir, 'index.html'), contents)
}

copyFileSync(join(dist, 'index.html'), join(dist, '404.html'))
write('sets', page('Sets · Hero Rush Index', 'Every Marvel Hero Rush set, with print counts.'))

for (const c of cards) {
  const number = c.cardNo || c.id
  const title = `${c.name} ${number}${c.rarity ? ` ${c.rarity}` : ''} · Hero Rush Index`
  const description = (c.effect || c.notes || `${c.name}, Marvel Hero Rush card ${number}.`).slice(0, 200)
  write(`cards/${c.id}`, page(title, description, c.image ? `${origin}${base}cards/${c.image}` : undefined))
}
console.log(`Wrote ${cards.length} card pages and the sets page.`)
