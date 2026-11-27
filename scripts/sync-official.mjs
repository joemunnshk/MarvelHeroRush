#!/usr/bin/env node
/**
 * Pulls every English card from the official Marvel Hero Rush card list
 * (the same API behind https://www.marvelherorush.com/en/cards) and merges it
 * into apps/web/src/data/cards.json.
 *
 * - Official entries are refreshed on every run.
 * - Entries with "source": "manual" — cards the official list is missing —
 *   are never touched, so hand-added cards survive a re-sync.
 * - Hand-written fields on official entries (notes, sources) are kept.
 * - Card art is downloaded into apps/web/public/cards, because the official
 *   image URLs carry expiring tokens and can't be hot-linked from a static site.
 *
 * Usage:  npm run sync            (data + any missing images)
 *         npm run sync -- --no-images
 */
import { readFile, writeFile, mkdir, access } from 'node:fs/promises'
import path from 'node:path'

const API = 'https://server.marvelherorush.com/marvel'
const LANGUAGE = 'en'
const root = path.resolve(import.meta.dirname, '..')
const dataDir = path.join(root, 'apps/web/src/data')
const imageDir = path.join(root, 'apps/web/public/cards')
const cardsPath = path.join(dataDir, 'cards.json')
const setsPath = path.join(dataDir, 'sets.json')
const withImages = !process.argv.includes('--no-images')

const RARITY_ORDER = ['C', 'R', 'SR', 'GR', 'MR', 'UR', 'SEC', 'PR', 'ER', 'CR', 'HR', 'TR']

async function getJson(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`${res.status} ${url}`)
      const body = await res.json()
      if (body.code) throw new Error(`${body.code} ${body.msg} — ${url}`)
      return body
    } catch (err) {
      if (attempt >= 3) throw err
      await new Promise((r) => setTimeout(r, 1000 * attempt))
    }
  }
}

async function getAll(endpoint) {
  const items = []
  for (let page = 1; ; page++) {
    const body = await getJson(`${API}/${endpoint}?page=${page}&page_size=100&language=${LANGUAGE}`)
    items.push(...body.list)
    if (page >= body.page_count) return items
  }
}

/** The official data pads blanks with " " or "-"; treat those as empty. */
function clean(value) {
  const v = String(value ?? '').trim()
  return v === '-' ? '' : v
}

/** "SPO1-017 " → "SP01-017": the source data has letter-O typos and stray whitespace. */
function cleanCardNo(value) {
  return clean(value).replace(/^([A-Z]{2})O(\d)/, '$10$2').toUpperCase()
}

/** "「Antimatter」Iron Man" → { title: "Antimatter", character: "Iron Man" } */
function splitName(name) {
  const m = /^「(.*?)」\s*(.*)$/.exec(name)
  return m ? { title: m[1].trim(), character: m[2].trim() } : { title: '', character: name }
}

function toDate(ms) {
  return ms ? new Date(ms).toISOString().slice(0, 10) : ''
}

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

async function exists(file) {
  try {
    await access(file)
    return true
  } catch {
    return false
  }
}

async function download(url, file) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${res.status}`)
  await writeFile(file, Buffer.from(await res.arrayBuffer()))
}

async function main() {
  const [products, official] = await Promise.all([getAll('product/list'), getAll('card/list')])
  console.log(`Official list: ${official.length} cards across ${products.length} products`)

  const previous = (await exists(cardsPath)) ? JSON.parse(await readFile(cardsPath, 'utf-8')) : []
  const manual = previous.filter((c) => c.source === 'manual')
  const previousByOfficialId = new Map(previous.filter((c) => c.officialId).map((c) => [c.officialId, c]))

  const sets = products
    .map((p) => ({
      code: clean(p.series),
      name: clean(p.name),
      category: clean(p.category),
      releaseDate: toDate(p.start_time),
    }))
    .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate) || a.code.localeCompare(b.code))
  const setOrder = new Map(sets.map((s, i) => [s.code, i]))

  // Sorting by official id first makes the -2, -3 suffixes on parallel prints stable between runs.
  const sorted = [...official].sort((a, b) => a.id.localeCompare(b.id))
  const usedIds = new Set(manual.map((c) => c.id))
  const cards = sorted.map((c) => {
    const cardNo = cleanCardNo(c.card_no)
    const rarity = clean(c.rarity)
    let id = slug(`${cardNo}-${rarity}`)
    for (let n = 2; usedIds.has(id); n++) id = slug(`${cardNo}-${rarity}-${n}`)
    usedIds.add(id)

    const name = clean(c.name)
    const before = previousByOfficialId.get(c.id)
    const level = clean(c.level)
    const power = clean(c.power)
    const range = clean(c.attack_range)
    return {
      id,
      cardNo,
      set: clean(c.product_series),
      name,
      ...splitName(name),
      rarity,
      cardType: clean(c.card_type),
      color: clean(c.attribute),
      level: level ? Number(level) : null,
      power: power ? Number(power) : null,
      attackRange: range ? Number(range) : null,
      traits: clean(c.feature).split('/').map((t) => t.trim()).filter(Boolean),
      effect: clean(c.effect),
      image: `${id}.webp`,
      source: 'official',
      officialId: c.id,
      notes: before?.notes ?? '',
      sources: before?.sources ?? [],
      _imageUrl: c.image?.variants?.medium?.url || c.image?.url || '',
    }
  })

  const all = [...cards, ...manual].sort(
    (a, b) =>
      (setOrder.get(a.set) ?? 999) - (setOrder.get(b.set) ?? 999) ||
      a.cardNo.localeCompare(b.cardNo, undefined, { numeric: true }) ||
      RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) ||
      a.id.localeCompare(b.id),
  )

  if (withImages) {
    await mkdir(imageDir, { recursive: true })
    const todo = []
    for (const c of cards) {
      if (c._imageUrl && !(await exists(path.join(imageDir, c.image)))) todo.push(c)
    }
    console.log(`Downloading ${todo.length} images…`)
    let done = 0
    const failed = []
    const queue = [...todo]
    await Promise.all(
      Array.from({ length: 8 }, async () => {
        for (let c; (c = queue.shift()); ) {
          try {
            await download(c._imageUrl, path.join(imageDir, c.image))
          } catch {
            failed.push(c.id)
          }
          if (++done % 50 === 0) console.log(`  ${done}/${todo.length}`)
        }
      }),
    )
    if (failed.length) console.warn(`Failed images: ${failed.join(', ')}`)
  }

  for (const c of all) delete c._imageUrl
  await mkdir(dataDir, { recursive: true })
  await writeFile(cardsPath, JSON.stringify(all, null, 2) + '\n')
  await writeFile(setsPath, JSON.stringify(sets, null, 2) + '\n')

  const added = cards.filter((c) => !previousByOfficialId.has(c.officialId)).length
  console.log(`Wrote ${all.length} cards (${cards.length} official, ${manual.length} manual; ${added} new) and ${sets.length} sets.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
