import { createFileRoute, Link, notFound, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { usePageTitle } from '../lib/title'
import { cards, getSet, imageUrl, printsOf, cardTypeLabel, isRushPoint, cardNumber, SET_CATEGORY_LABELS, formatDate, type Card } from '../lib/cards'

export const Route = createFileRoute('/cards/$cardId')({
  loader: ({ params }) => {
    const i = cards.findIndex((c) => c.id === params.cardId)
    if (i < 0) throw notFound()
    return { card: cards[i], prev: cards[i - 1], next: cards[i + 1] }
  },
  component: CardPage,
})

function CardPage() {
  const { card, prev, next } = Route.useLoaderData()
  const navigate = useNavigate()
  const set = getSet(card.set)
  const prints = printsOf(card)
  const src = imageUrl(card)
  usePageTitle(`${card.name} ${cardNumber(card)}${card.rarity ? ` ${card.rarity}` : ''}`)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (document.activeElement instanceof HTMLInputElement) return
      const to = e.key === 'ArrowLeft' ? prev : e.key === 'ArrowRight' ? next : undefined
      if (to) navigate({ to: '/cards/$cardId', params: { cardId: to.id } })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [prev, next, navigate])

  const stats: [string, string | number | null][] = isRushPoint(card)
    ? []
    : [
        ['Level', card.level],
        ['Power', card.power],
        ['Attack range', card.attackRange],
        ['Colour', card.color],
      ]

  return (
    <article className="detail">
      <Link to="/" className="back">
        ← All cards
      </Link>

      <div className="detail-layout">
        <div className="detail-art">
          {src ? <img src={src} alt={card.name} /> : <div className="no-art large">No image yet</div>}
        </div>

        <div className="detail-info">
          <div className="detail-kicker">
            <span className="mono">{cardNumber(card)}</span>
            {card.rarity && <span className={`rarity rarity-${card.rarity.toLowerCase()}`}>{card.rarity}</span>}
            <span>{cardTypeLabel(card)}</span>
            {card.source === 'manual' && <span className="badge-manual">Not on official list</span>}
          </div>
          <h1>
            {card.title && <span className="detail-title">{card.title}</span>}
            {isRushPoint(card) ? card.name.replace(/^RUSH POINT$/, 'Rush Point') : card.character}
          </h1>
          {set && (
            <Link to="/" search={{ set: set.code }} className="detail-set">
              {set.code} · {set.name}
              <span>
                {SET_CATEGORY_LABELS[set.category] ?? set.category}
                {set.releaseDate && ` · ${formatDate(set.releaseDate)}`}
              </span>
            </Link>
          )}
          {set?.note && <p className="set-note">{set.note}</p>}

          {stats.length > 0 && (
            <dl className="stats">
              {stats.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v ?? '—'}</dd>
                </div>
              ))}
            </dl>
          )}

          {card.traits.length > 0 && (
            <div className="traits">
              {card.traits.map((t) => (
                <Link key={t} to="/" search={{ q: t }} className="trait">
                  {t}
                </Link>
              ))}
            </div>
          )}

          {card.effect && <p className="effect">{card.effect}</p>}
          {card.notes && <p className="notes">{card.notes}</p>}

          {prints.length > 1 && (
            <div className="prints">
              <h2>All prints of {card.cardNo}</h2>
              <ul>
                {prints.map((p) => (
                  <li key={p.id}>
                    <Link to="/cards/$cardId" params={{ cardId: p.id }} className={p.id === card.id ? 'current' : ''}
                      aria-label={`${p.rarity || 'Unrated'} print${p.id === card.id ? ' (this card)' : ''}`}
                      aria-current={p.id === card.id ? 'page' : undefined}
                    >
                      {p.image && <img src={imageUrl(p)} alt="" loading="lazy" />}
                      <span className={`rarity rarity-${p.rarity.toLowerCase()}`}>{p.rarity}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {card.sources.length > 0 && (
            <div className="sources">
              <h2>Sources</h2>
              <ul>
                {card.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noreferrer">
                      {s.label || s.url}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <nav className="pager">
            {prev ? (
              <Link to="/cards/$cardId" params={{ cardId: prev.id }}>
                ← {pagerLabel(prev)}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link to="/cards/$cardId" params={{ cardId: next.id }}>
                {pagerLabel(next)} →
              </Link>
            )}
          </nav>
        </div>
      </div>
    </article>
  )
}

function pagerLabel(c: Card): string {
  return c.cardNo ? `${c.cardNo} ${c.rarity}`.trim() : c.name
}
