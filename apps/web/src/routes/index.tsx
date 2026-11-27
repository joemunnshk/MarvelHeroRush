import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMemo, useState, useEffect } from 'react'
import { cards, sets, setLabel, RARITIES, COLORS, type Card } from '../lib/cards'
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
    const hay = `${card.name} ${card.cardNo} ${card.traits.join(' ')} ${card.effect}`.toLowerCase()
    if (!needle.split(/\s+/).every((w) => hay.includes(w))) return false
  }
  return true
}

const PAGE = 120

function CardsPage() {
  const filters = Route.useSearch()
  const navigate = useNavigate({ from: '/' })
  const [query, setQuery] = useState(filters.q ?? '')
  const [shown, setShown] = useState(PAGE)

  // Debounce typing into the URL so every keystroke isn't a history entry.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((filters.q ?? '') !== query) navigate({ search: (s) => ({ ...s, q: query || undefined }), replace: true })
    }, 200)
    return () => clearTimeout(t)
  }, [query, filters.q, navigate])

  useEffect(() => setShown(PAGE), [filters])

  const results = useMemo(() => {
    const needle = (filters.q ?? '').trim().toLowerCase()
    return cards.filter((c) => matches(c, filters, needle))
  }, [filters])

  const set = (patch: Partial<Filters>) => navigate({ search: (s) => ({ ...s, ...patch }) })
  const active = Object.entries(filters).filter(([k, v]) => k !== 'q' && v !== undefined).length + (filters.q ? 1 : 0)
  const presentRarities = RARITIES.filter((r) => cards.some((c) => c.rarity === r))
  const levels = [...new Set(cards.map((c) => c.level).filter((l): l is number => l !== null))].sort()

  return (
    <div className="cards-page">
      <section className="hero">
        <h1>Every Marvel Hero Rush card</h1>
        <p>
          All {cards.length} prints across {sets.length} releases — every set, rarity and parallel, searchable by name,
          number, trait or effect text.
        </p>
      </section>

      <div className="toolbar">
        <input
          className="search"
          type="search"
          placeholder="Search name, number, trait or effect…"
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
          {active > 0 && (
            <button
              className="clear"
              onClick={() => {
                setQuery('')
                navigate({ search: {} })
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <p className="result-count">
        {results.length === cards.length ? `${cards.length} cards` : `${results.length} of ${cards.length} cards`}
      </p>

      {results.length === 0 ? (
        <div className="empty">No cards match those filters.</div>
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
