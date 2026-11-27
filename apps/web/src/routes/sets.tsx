import { createFileRoute, Link } from '@tanstack/react-router'
import { cards, sets, imageUrl, SET_CATEGORY_LABELS, formatDate } from '../lib/cards'

export const Route = createFileRoute('/sets')({
  component: SetsPage,
})

function SetsPage() {
  const newestFirst = [...sets].reverse()
  return (
    <div className="sets-page">
      <section className="hero">
        <h1>Sets</h1>
        <p>Every Marvel Hero Rush release, newest first. Counts include every rarity and parallel print.</p>
      </section>
      <ul className="set-list">
        {newestFirst.map((s) => {
          const inSet = cards.filter((c) => c.set === s.code)
          const numbers = new Set(inSet.map((c) => c.cardNo)).size
          const cover = inSet.find((c) => c.image && c.cardType === 'character')
          return (
            <li key={s.code}>
              <Link to="/" search={{ set: s.code }} className="set-row">
                <div className="set-cover">{cover && <img src={imageUrl(cover)} alt="" loading="lazy" />}</div>
                <div className="set-info">
                  <span className="mono">{s.code}</span>
                  <strong>{s.name}</strong>
                  <span className="set-meta">
                    {SET_CATEGORY_LABELS[s.category] ?? s.category}
                    {s.releaseDate && ` · ${formatDate(s.releaseDate)}`}
                  </span>
                </div>
                <div className="set-count">
                  <strong>{inSet.length}</strong>
                  <span>
                    prints · {numbers} {numbers === 1 ? 'number' : 'numbers'}
                  </span>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
