# 003 A small type scale, readable prose sizes and fewer muted paragraphs

**Blocking status:** TOUCHES-DS (adds type-size tokens to `:root` in `apps/web/src/index.css`). Not REQUIRES-APPROVAL.

## Problem

- J-5 (detector, orange). Prose and content text sits below 14px. Verbatim:
  - `apps/web/src/index.css:252` `.tile-title { font-size: 13px; ...}` (the card's epithet, which is content)
  - `apps/web/src/index.css:636` `.set-note { ... font-size: 13px; }` (a paragraph about the set on every card page)
  - `apps/web/src/index.css:434` `.trait { ... font-size: 13px; }` (a link)
  - `apps/web/src/index.css:187` `.result-count { ... font-size: 13px; }`
  - `apps/web/src/index.css:564` `.set-meta, .set-count span { ... font-size: 13px; }`
  - `apps/web/src/index.css:588` `.site-foot { ... font-size: 12px; }`
- DEC-6 (judgement, hard). Muted colour is used for content as well as meta. `.notes` (line 450-452, `color: var(--muted);`) mutes the card's notes, which are the main hand-written content on a page. `.prints h2, .sources h2` (lines 454-461) mute section headings.
- KR-7 (judgement, hard). Content paragraphs lack `text-wrap: pretty`: `.notes`, `.effect`, `.set-note`, `.hero p`.
- KR-8 (judgement, soft). `apps/web/src/index.css:25` sets `-webkit-font-smoothing: antialiased;` once on `body` for both typefaces.
- Font sizes are raw values everywhere: 10, 11, 12, 13, 14, 15, 18, 22 and 26px. There is no scale.

## Target

Add to `:root`:

```css
  --text-xs: 12px;
  --text-sm: 14px;
  --text-md: 15px;
```

- `body` font stays `15px/1.5`, written as `var(--text-md)`.
- These become `var(--text-sm)` (14px): `.tile-title`, `.set-note`, `.trait`, `.result-count`, `.set-meta, .set-count span`, `.detail-kicker`, `.detail-set span`.
- These stay small as true meta and become `var(--text-xs)` (12px): `.site-foot`, `.stats dt`, `.badge-manual`.
- Badges keep their own sizes: `.rarity` 11px, `.prints a .rarity` 10px, `.tile-flag` 10px. They are labels inside images, not text.
- `.notes` loses `color: var(--muted);` and uses the default text colour.
- `.prints h2, .sources h2` lose `color: var(--muted);`.
- Add `text-wrap: pretty;` to `.notes`, `.effect`, `.set-note` and `.hero p`.
- Font smoothing: keep `-webkit-font-smoothing: antialiased;` on `body`. Light text on a dark background is the case it is meant for, for both Inter and Barlow Condensed. Add a comment above it: `/* Light text on dark: antialiased suits both Inter and Barlow Condensed at every size used here. */`. This records the per-typeface decision KR-8 asks for.

## Repo conventions

Tokens live in `:root` and rules read them with `var(...)`, as `--gold` and `--display` are used today.

## Steps

1. Add the three `--text-*` lines to `:root`.
2. Change `body { font: 15px/1.5 var(--body); }` to `font: var(--text-md)/1.5 var(--body);`.
3. For each selector in the 14px list, set `font-size: var(--text-sm);`, replacing the old value.
4. For each selector in the 12px list, set `font-size: var(--text-xs);`.
5. Remove `color: var(--muted);` from `.notes` and from `.prints h2, .sources h2`.
6. Add `text-wrap: pretty;` to the four paragraph rules.
7. Add the font-smoothing comment above line 25.

## Scope bounds

Do not change any font family; plan 002 does that. Do not change `--muted` itself; its contrast is 6.97:1 on the page background and passes. Leave `.hero p`, `.back`, `.pager a`, `.empty` and `.tile-no` muted; they are secondary. Do not touch `apps/admin`.

## Verification

- `npm run build:web` succeeds.
- Screenshot a card page with notes, such as `/cards/hkcc-012-c`, before and after: notes read in the main text colour, the set note under the set name reads at 14px, and section headings "All prints of" and "Sources" are not grey.
- Screenshot `/sets` and the card grid at desktop and at 375px width. Tile text must not overflow its tile.
- `grep -nE "font-size: 1[0-3]px" apps/web/src/index.css` returns only the badge rules listed above.
