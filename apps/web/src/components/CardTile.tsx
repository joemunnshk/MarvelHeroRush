import { Link } from '@tanstack/react-router'
import { cardNumber, imageUrl, isRushPoint, type Card } from '../lib/cards'

export function CardTile({ card }: { card: Card }) {
  const src = imageUrl(card)
  return (
    <Link to="/cards/$cardId" params={{ cardId: card.id }} className="tile">
      <div className="tile-art">
        {src ? <img src={src} alt={card.name} loading="lazy" decoding="async" /> : <span className="no-art">No image yet</span>}
        {card.rarity && <span className={`rarity rarity-${card.rarity.toLowerCase()}`}>{card.rarity}</span>}
        {card.source === 'manual' && <span className="tile-flag">Not on official list</span>}
      </div>
      <div className="tile-body">
        <span className="tile-no">{cardNumber(card)}</span>
        <span className="tile-name">{isRushPoint(card) ? card.name.replace(/^RUSH POINT$/, 'Rush Point') : card.character}</span>
        {card.title && <span className="tile-title">{card.title}</span>}
      </div>
    </Link>
  )
}
