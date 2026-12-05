import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMemo, useState, useEffect } from 'react'
import { cards, sets, getSet, setLabel, RARITIES, COLORS, type Card } from '../lib/cards'
import { usePageTitle } from '../lib/title'
import { CardTile } from '../components/CardTile'

interface Filters {
  q?: string
  set?: string
  rarity?: string
  color?: string
  type?: 'character' | 'impact'
  level?: number
  source?: 'manual'
}

const str = (v: unknown) => (typeof v === 'string' && v ? v : undefined)

export const Route = createFileRoute('/')({
  validateSearch: (s: Record<string, unknown>): Filters => ({
    q: str(s.q),
    set: str(s.set),
    rarity: str(s.rarity),
    color: str(s.color),
    type: s.type === 'character' || s.type === 'impact' ? s.type : undefined,
    level: typeof s.level === 'number' ? s.level : undefined,
    source: s.source === 'manual' ? 'manual' : undefined,
  }),
  component: CardsPage,
})

function matches(card: Card, f: Filters, needle: string): boolean {
  if (f.set && card.set !== f.set) return false
  if (f.rarity && card.rarity !== f.rarity) return false
  if (f.color && card.color !== f.color) return false
  if (f.type && card.cardType !== f.type) return false
  if (f.level !== undefined && card.level !== f.level) return false
  if (f.source && card.source !== f.source) return false
  if (needle) {
    if (!needle.split(/\s+/).every((w) => searchText(card).includes(w))) return false
  }
  return true
}

const PAGE = 120

// Everything a search can match: name, number, traits, effect, notes, and the set's code and name.
const searchCache = new Map<string, string>()
function searchText(card: Card): string {
  let text = searchCache.get(card.id)
  if (text === undefined) {
    const set = getSet(card.set)
    text = [card.name, card.cardNo, card.traits.join(' '), card.effect, card.notes, card.set, set?.name ?? '']
      .join(' ')
      .toLowerCase()
    searchCache.set(card.id, text)
  }
  return text
}

// Remembers how many cards were shown for each search, so Back from a card page returns to the same spot.
const shownKey = (search: string) => `shown:${search}`
function readShown(): number {
  try {
    return Number(sessionStorage.getItem(shownKey(location.search))) || PAGE
  } catch {
    return PAGE
  }
}

function CardsPage() {
  const filters = Route.useSearch()
  const navigate = useNavigate({ from: '/' })
  const [query, setQuery] = useState(filters.q ?? '')
  const [shown, setShown] = useState(readShown)
  usePageTitle(filters.set ? setLabel(filters.set) : undefined)

  // When the URL's search changes from outside the box (the Cards link, Back, a trait link), show it in the box.
  const [lastUrlQuery, setLastUrlQuery] = useState(filters.q ?? '')
  if ((filters.q ?? '') !== lastUrlQuery) {
    setLastUrlQuery(filters.q ?? '')
    setQuery(filters.q ?? '')
  }

  // Debounce typing into the URL so every keystroke isn't a history entry.
  useEffect(() => {
    const t = setTimeout(() => {
      const q = query.trim()
      if ((filters.q ?? '') !== q) navigate({ search: (s) => ({ ...s, q: q || undefined }), replace: true })
    }, 200)
    return () => clearTimeout(t)
  }, [query, filters.q, navigate])

  const searchKey = JSON.stringify(filters)
  const [lastKey, setLastKey] = useState(searchKey)
  if (searchKey !== lastKey) {
    setLastKey(searchKey)
    setShown(PAGE)
  }
  useEffect(() => {
    try {
      sessionStorage.setItem(shownKey(location.search), String(shown))
    } catch {
      // Storage can be unavailable in private windows; the list then starts at the first page.
    }
  }, [shown, searchKey])

  const results = useMemo(() => {
    const needle = (filters.q ?? '').trim().toLowerCase()
    return cards.filter((c) => matches(c, filters, needle))
  }, [filters])

  const set = (patch: Partial<Filters>) => navigate({ search: (s) => ({ ...s, ...patch }) })
  const active = Object.entries(filters).filter(([k, v]) => k !== 'q' && v !== undefined).length + (filters.q ? 1 : 0)
  const presentRarities = RARITIES.filter((r) => cards.some((c) => c.rarity === r))
  const levels = [...new Set(cards.map((c) => c.level).filter((l): l is number => l !== null))].sort((a, b) => a - b)

  return (
    <div className="cards-page">
      <section className="hero">
        <h1>Every Marvel Hero Rush card</h1>
        <p>
          All {cards.length} prints from {sets.length} sets. Search them by name, number, trait, effect or set.
        </p>
      </section>

      <div className="toolbar">
        <input
          className="search"
          type="search"
          placeholder="Search name, number, trait, effect or set"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search cards"
        />
        <div className="filters">
          <select value={filters.set ?? ''} onChange={(e) => set({ set: e.target.value || undefined })} aria-label="Set">
            <option value="">All sets</option>
            {sets.map((s) => (
              <option key={s.code} value={s.code}>
                {setLabel(s.code)}
              </option>
            ))}
          </select>
          <select
            value={filters.rarity ?? ''}
            onChange={(e) => set({ rarity: e.target.value || undefined })}
            aria-label="Rarity"
          >
            <option value="">All rarities</option>
            {presentRarities.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <select value={filters.color ?? ''} onChange={(e) => set({ color: e.target.value || undefined })} aria-label="Colour">
            <option value="">All colours</option>
            {COLORS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select
            value={filters.type ?? ''}
            onChange={(e) => set({ type: (e.target.value || undefined) as Filters['type'] })}
            aria-label="Card type"
          >
            <option value="">All types</option>
            <option value="character">Characters</option>
            <option value="impact">Rush Points</option>
          </select>
          <select
            value={filters.source ?? ''}
            onChange={(e) => set({ source: (e.target.value || undefined) as Filters['source'] })}
            aria-label="Source"
          >
            <option value="">All sources</option>
            <option value="manual">Not on official list</option>
          </select>
          <select
            value={filters.level ?? ''}
            onChange={(e) => set({ level: e.target.value ? Number(e.target.value) : undefined })}
            aria-label="Level"
          >
            <option value="">All levels</option>
            {levels.map((l) => (
              <option key={l} value={l}>
                Lv {l}
              </option>
            ))}
          </select>
          <button
            className="clear"
            disabled={active === 0}
            onClick={() => {
              setQuery('')
              navigate({ search: {} })
            }}
          >
            Clear
          </button>
        </div>
      </div>

      <p className="result-count">
        {results.length === cards.length ? `${cards.length} cards` : `${results.length} of ${cards.length} cards`}
      </p>
      {filters.set && getSet(filters.set)?.note && <p className="set-note">{getSet(filters.set)?.note}</p>}

      {results.length === 0 ? (
        <div className="empty">
          {filters.set && !cards.some((c) => c.set === filters.set)
            ? `No ${setLabel(filters.set)} cards have been revealed yet.`
            : 'No cards match those filters.'}
        </div>
      ) : (
        <>
          <ul className="card-grid">
            {results.slice(0, shown).map((card) => (
              <li key={card.id}>
                <CardTile card={card} />
              </li>
            ))}
          </ul>
          {shown < results.length && (
            <button className="more" onClick={() => setShown((n) => n + PAGE)}>
              Show more ({results.length - shown} left)
            </button>
          )}
        </>
      )}
    </div>
  )
}
