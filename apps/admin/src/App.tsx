import { useEffect, useMemo, useState, type ChangeEvent } from 'react'

interface Source {
  label: string
  url: string
}

interface Card {
  id: string
  cardNo: string
  set: string
  name: string
  title: string
  character: string
  rarity: string
  cardType: string
  color: string
  level: number | null
  power: number | null
  attackRange: number | null
  traits: string[]
  effect: string
  image: string
  source: 'official' | 'manual'
  officialId?: string
  notes: string
  sources: Source[]
}

interface CardSet {
  code: string
  name: string
  category: string
  releaseDate: string
  note?: string
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error'

const RARITIES = ['', 'C', 'R', 'SR', 'GR', 'MR', 'UR', 'SEC', 'PR', 'ER', 'CR', 'HR', 'TR']
const COLORS = ['', 'Red', 'Yellow', 'Blue', 'Green', 'Orange', 'Purple']

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

function blankCard(): Card {
  return {
    id: '',
    cardNo: '',
    set: '',
    name: '',
    title: '',
    character: '',
    rarity: '',
    cardType: 'character',
    color: '',
    level: null,
    power: null,
    attackRange: null,
    traits: [],
    effect: '',
    image: '',
    source: 'manual',
    notes: '',
    sources: [],
  }
}

/** Keeps the printed name, epithet and character in step: "「Title」Character". */
function withName(card: Card): Card {
  if (card.cardType === 'impact') return card
  const name = card.title ? `「${card.title}」${card.character}` : card.character
  return { ...card, name }
}

async function getJson<T>(file: string): Promise<T> {
  const res = await fetch(`/api/data/${file}`)
  return res.json()
}

async function putJson(file: string, body: unknown) {
  const res = await fetch(`/api/data/${file}`, { method: 'PUT', body: JSON.stringify(body) })
  if (!res.ok) throw new Error('Save failed')
}

export default function App() {
  const [cards, setCards] = useState<Card[]>([])
  const [officialSets, setOfficialSets] = useState<CardSet[]>([])
  const [manualSets, setManualSets] = useState<CardSet[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draft, setDraft] = useState<Card | null>(null)
  const [query, setQuery] = useState('')
  const [manualOnly, setManualOnly] = useState(true)
  const [dirty, setDirty] = useState(false)
  const [save, setSave] = useState<SaveState>('idle')
  const [tab, setTab] = useState<'cards' | 'sets'>('cards')

  useEffect(() => {
    Promise.all([getJson<Card[]>('cards'), getJson<CardSet[]>('sets'), getJson<CardSet[]>('manual-sets')]).then(
      ([c, s, m]) => {
        setCards(c)
        setOfficialSets(s)
        setManualSets(m)
      },
    )
  }, [])

  const allSets = [...officialSets, ...manualSets]
  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return cards.filter(
      (c) =>
        (!manualOnly || c.source === 'manual') &&
        (!q || `${c.name} ${c.cardNo} ${c.set} ${c.id}`.toLowerCase().includes(q)),
    )
  }, [cards, query, manualOnly])

  function select(card: Card) {
    setSelectedId(card.id)
    setDraft({ ...card, traits: [...card.traits], sources: card.sources.map((s) => ({ ...s })) })
  }

  function startNew(from?: Card) {
    const base = from
      ? { ...from, id: '', source: 'manual' as const, officialId: undefined, image: '', notes: '', sources: [] }
      : blankCard()
    setSelectedId(null)
    setDraft(base)
  }

  function update(patch: Partial<Card>) {
    setDraft((d) => (d ? withName({ ...d, ...patch }) : d))
  }

  function applyDraft() {
    if (!draft) return
    const isOfficial = draft.source === 'official'
    let card = draft
    if (!isOfficial && !card.id) {
      const base = slug(`${card.set}-${card.cardNo || card.name}-${card.rarity}`) || 'card'
      let id = base
      for (let n = 2; cards.some((c) => c.id === id); n++) id = `${base}-${n}`
      card = { ...card, id }
    }
    if (selectedId) {
      setCards((cs) => cs.map((c) => (c.id === selectedId ? card : c)))
    } else {
      setCards((cs) => [...cs, card])
    }
    setSelectedId(card.id)
    setDraft(card)
    setDirty(true)
  }

  function remove() {
    if (!draft || draft.source !== 'manual' || !selectedId) return
    if (!confirm(`Delete ${draft.name || draft.id}?`)) return
    setCards((cs) => cs.filter((c) => c.id !== selectedId))
    setSelectedId(null)
    setDraft(null)
    setDirty(true)
  }

  async function saveAll() {
    setSave('saving')
    try {
      await putJson('cards', cards)
      await putJson('manual-sets', manualSets)
      setSave('saved')
      setDirty(false)
    } catch {
      setSave('error')
    }
  }

  async function onImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !draft) return
    const dataUrl = await new Promise<string>((resolve) => {
      const r = new FileReader()
      r.onload = () => resolve(String(r.result))
      r.readAsDataURL(file)
    })
    const res = await fetch('/api/upload-image', {
      method: 'POST',
      body: JSON.stringify({ id: draft.id || slug(draft.name), dataUrl }),
    })
    const body = await res.json()
    if (body.ok) update({ image: body.filename })
  }

  const official = draft?.source === 'official'

  return (
    <div className="admin">
      <header className="bar">
        <strong>Hero Rush Index · Admin</strong>
        <nav>
          <button className={tab === 'cards' ? 'on' : ''} onClick={() => setTab('cards')}>
            Cards
          </button>
          <button className={tab === 'sets' ? 'on' : ''} onClick={() => setTab('sets')}>
            Hand-made sets
          </button>
        </nav>
        <span className="status">
          {save === 'saving' ? 'Saving…' : save === 'error' ? 'Save failed' : dirty ? 'Unsaved changes' : save === 'saved' ? 'Saved' : ''}
        </span>
        <button className="primary" disabled={!dirty || save === 'saving'} onClick={saveAll}>
          Save to site
        </button>
      </header>

      {tab === 'sets' ? (
        <SetsEditor
          sets={manualSets}
          officialCodes={officialSets.map((s) => s.code)}
          onChange={(s) => {
            setManualSets(s)
            setDirty(true)
          }}
        />
      ) : (
        <div className="split">
          <aside>
            <input placeholder="Search cards…" value={query} onChange={(e) => setQuery(e.target.value)} />
            <label className="check">
              <input type="checkbox" checked={manualOnly} onChange={(e) => setManualOnly(e.target.checked)} />
              Only cards not on the official list
            </label>
            <button onClick={() => startNew()}>+ New card</button>
            <ul>
              {list.map((c) => (
                <li key={c.id}>
                  <button className={c.id === selectedId ? 'on' : ''} onClick={() => select(c)}>
                    <span className="mono">{c.cardNo || c.set}</span> {c.rarity} · {c.name}
                    {!c.image && <em> · no image</em>}
                  </button>
                </li>
              ))}
            </ul>
            <p className="hint">{list.length} shown</p>
          </aside>

          <section>
            {!draft ? (
              <p className="hint">
                Pick a card, or add one the official list is missing. Official cards are refreshed by <code>npm run sync</code>,
                so only their notes and sources can be edited here.
              </p>
            ) : (
              <div className="form">
                <h2>{draft.id ? draft.name || draft.id : 'New card'}</h2>
                {official && (
                  <p className="hint">
                    From the official card list. Card details are overwritten on every sync; notes and sources are kept.
                    <button className="link" onClick={() => startNew(draft)}>
                      Copy as a new hand-entered variant →
                    </button>
                  </p>
                )}

                <fieldset disabled={official}>
                  <div className="grid">
                    <Field label="Set">
                      <select value={draft.set} onChange={(e) => update({ set: e.target.value })}>
                        <option value="">—</option>
                        {allSets.map((s) => (
                          <option key={s.code} value={s.code}>
                            {s.code} · {s.name}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Card number, blank if unnumbered">
                      <input value={draft.cardNo} onChange={(e) => update({ cardNo: e.target.value.toUpperCase() })} />
                    </Field>
                    <Field label="Rarity">
                      <select value={draft.rarity} onChange={(e) => update({ rarity: e.target.value })}>
                        {RARITIES.map((r) => (
                          <option key={r} value={r}>
                            {r || 'Unknown'}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Type">
                      <select value={draft.cardType} onChange={(e) => update({ cardType: e.target.value })}>
                        <option value="character">Character</option>
                        <option value="impact">Rush Point</option>
                      </select>
                    </Field>
                  </div>

                  {draft.cardType === 'impact' ? (
                    <Field label="Name">
                      <input value={draft.name} onChange={(e) => update({ name: e.target.value })} />
                    </Field>
                  ) : (
                    <div className="grid">
                      <Field label="Epithet, the part in 「brackets」">
                        <input value={draft.title} onChange={(e) => update({ title: e.target.value })} />
                      </Field>
                      <Field label="Character">
                        <input value={draft.character} onChange={(e) => update({ character: e.target.value })} />
                      </Field>
                      <Field label="Colour">
                        <select value={draft.color} onChange={(e) => update({ color: e.target.value })}>
                          {COLORS.map((c) => (
                            <option key={c} value={c}>
                              {c || '—'}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Level">
                        <NumberInput value={draft.level} onChange={(level) => update({ level })} />
                      </Field>
                      <Field label="Power">
                        <NumberInput value={draft.power} onChange={(power) => update({ power })} />
                      </Field>
                      <Field label="Attack range">
                        <NumberInput value={draft.attackRange} onChange={(attackRange) => update({ attackRange })} />
                      </Field>
                    </div>
                  )}

                  {draft.cardType !== 'impact' && (
                    <>
                      <Field label="Traits, separated by a slash">
                        <input
                          value={draft.traits.join('/')}
                          onChange={(e) =>
                            update({ traits: e.target.value.split('/').map((t) => t.trim()).filter(Boolean) })
                          }
                        />
                      </Field>
                      <Field label="Effect text">
                        <textarea rows={4} value={draft.effect} onChange={(e) => update({ effect: e.target.value })} />
                      </Field>
                    </>
                  )}

                  <Field label="Image">
                    <div className="image-row">
                      {draft.image ? <img src={`/card-images/${draft.image}`} alt="" /> : <span className="hint">None yet</span>}
                      <input type="file" accept="image/*" onChange={onImage} />
                    </div>
                  </Field>
                </fieldset>

                <Field label="Notes, shown on the card page">
                  <textarea rows={3} value={draft.notes} onChange={(e) => update({ notes: e.target.value })} />
                </Field>

                <div className="sources">
                  <span className="label">Sources</span>
                  {draft.sources.map((s, i) => (
                    <div className="source" key={i}>
                      <input
                        placeholder="Label"
                        value={s.label}
                        onChange={(e) =>
                          update({ sources: draft.sources.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })
                        }
                      />
                      <input
                        placeholder="https://…"
                        value={s.url}
                        onChange={(e) =>
                          update({ sources: draft.sources.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })
                        }
                      />
                      <button onClick={() => update({ sources: draft.sources.filter((_, j) => j !== i) })}>✕</button>
                    </div>
                  ))}
                  <button onClick={() => update({ sources: [...draft.sources, { label: '', url: '' }] })}>+ Add source</button>
                </div>

                <div className="actions">
                  <button className="primary" onClick={applyDraft}>
                    {selectedId ? 'Apply changes' : 'Add card'}
                  </button>
                  {draft.source === 'manual' && selectedId && (
                    <button className="danger" onClick={remove}>
                      Delete
                    </button>
                  )}
                  <span className="hint">Then press "Save to site".</span>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span className="label">{label}</span>
      {children}
    </label>
  )
}

function NumberInput({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  return (
    <input
      inputMode="numeric"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value.trim() === '' ? null : Number(e.target.value) || 0)}
    />
  )
}

function SetsEditor({
  sets,
  officialCodes,
  onChange,
}: {
  sets: CardSet[]
  officialCodes: string[]
  onChange: (s: CardSet[]) => void
}) {
  const edit = (i: number, patch: Partial<CardSet>) => onChange(sets.map((s, j) => (j === i ? { ...s, ...patch } : s)))
  return (
    <div className="sets-editor">
      <p className="hint">
        Groupings for cards with no official product, such as event prizes, collaboration cards and store promos. The sync
        supplies the official sets, which are {officialCodes.join(', ')}. This page can't edit them.
      </p>
      {sets.map((s, i) => (
        <div className="set-card" key={i}>
          <div className="grid">
            <Field label="Code">
              <input value={s.code} onChange={(e) => edit(i, { code: e.target.value.toUpperCase() })} />
            </Field>
            <Field label="Name">
              <input value={s.name} onChange={(e) => edit(i, { name: e.target.value })} />
            </Field>
            <Field label="Date as YYYY-MM-DD, blank if unknown">
              <input value={s.releaseDate} onChange={(e) => edit(i, { releaseDate: e.target.value })} />
            </Field>
          </div>
          <Field label="Note">
            <textarea rows={2} value={s.note ?? ''} onChange={(e) => edit(i, { note: e.target.value })} />
          </Field>
          <button className="danger" onClick={() => onChange(sets.filter((_, j) => j !== i))}>
            Remove set
          </button>
        </div>
      ))}
      <button onClick={() => onChange([...sets, { code: '', name: '', category: 'event', releaseDate: '', note: '' }])}>
        + Add set
      </button>
    </div>
  )
}
