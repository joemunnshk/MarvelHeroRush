import rawCards from '../data/cards.json'
import rawSets from '../data/sets.json'
// Sets the official list has no product for (event prizes etc.). Hand-maintained; `npm run sync` never touches it.
import rawManualSets from '../data/sets.manual.json'

export interface Source {
  label: string
  url: string
}

export interface Card {
  /** URL slug, e.g. "bp01-001-sec". Parallel prints sharing a number and rarity get -2, -3… */
  id: string
  /** Printed collector number, e.g. "BP01-001". */
  cardNo: string
  /** Set code, e.g. "BP01" — matches a Set in sets.json. */
  set: string
  /** Full printed name, e.g. "「Antimatter」Iron Man". */
  name: string
  /** The bracketed epithet, e.g. "Antimatter". Empty for Rush Points. */
  title: string
  /** The character, e.g. "Iron Man". */
  character: string
  rarity: string
  /** "character" or "impact" (Rush Point). */
  cardType: string
  color: string
  level: number | null
  power: number | null
  attackRange: number | null
  traits: string[]
  effect: string
  /** Filename in public/cards, or empty if no image yet. */
  image: string
  /** "official" = from the publisher's card list; "manual" = added by hand because the official list lacks it. */
  source: 'official' | 'manual'
  officialId?: string
  notes: string
  sources: Source[]
}

export interface CardSet {
  code: string
  name: string
  category: string
  releaseDate: string
  /** Shown on hand-made groupings to say they aren't official product codes. */
  note?: string
}

export const cards = rawCards as Card[]
const officialCodes = new Set((rawSets as CardSet[]).map((s) => s.code))
// A hand-made placeholder (e.g. an announced set) gives way once the official list has that code.
export const sets = [...(rawSets as CardSet[]), ...(rawManualSets as CardSet[]).filter((s) => !officialCodes.has(s.code))].sort(
  // Undated hand-made groupings go last.
  (a, b) => (a.releaseDate || '9999').localeCompare(b.releaseDate || '9999'),
)

const setByCode = new Map(sets.map((s) => [s.code, s]))
export function getSet(code: string): CardSet | undefined {
  return setByCode.get(code)
}

/** "Promotion Pack" is the official name for three different products, so a label always carries the code. */
export function setLabel(code: string): string {
  const s = getSet(code)
  return s ? `${s.code} · ${s.name}` : code
}

/** Product types as the publisher groups them. */
export const SET_CATEGORY_LABELS: Record<string, string> = {
  base: 'Starter deck',
  supplement: 'Booster',
  other: 'Special release',
  event: 'Event prizes',
}

/** Rarities in rough pull order: common base rarities, then the special-product stamps. */
export const RARITIES = ['C', 'R', 'SR', 'GR', 'MR', 'UR', 'SEC', 'PR', 'ER', 'CR', 'HR', 'TR']

export const COLORS = ['Red', 'Yellow', 'Blue', 'Green', 'Orange', 'Purple']

/** Some prize cards (metal Rush Points) carry no printed number. */
export function cardNumber(card: Card): string {
  return card.cardNo || 'Unnumbered'
}

export function isRushPoint(card: Card): boolean {
  return card.cardType === 'impact'
}

export function cardTypeLabel(card: Card): string {
  return isRushPoint(card) ? 'Rush Point' : 'Character'
}

export function imageUrl(card: Card): string {
  return card.image ? `${import.meta.env.BASE_URL}cards/${card.image}` : ''
}

/** Every print of the same card number — the base and all its parallels. */
export function printsOf(card: Card): Card[] {
  if (!card.cardNo) return [card]
  // Matches across sets too, so event-stamped prints show up next to the originals.
  return cards.filter((c) => c.cardNo === card.cardNo)
}

export function formatDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
