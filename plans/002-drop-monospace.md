# 002 Use the body font for card numbers, codes and badges

**Blocking status:** TOUCHES-DS (removes the `--mono` token and the JetBrains Mono font load). Not REQUIRES-APPROVAL.

## Problem

KR-19 (judgement, hard), canon `public-2026.11.06-1`. Monospace type is allowed only in code. This site sets card numbers, set codes, rarity badges and the pager in JetBrains Mono.

Verbatim:

- `apps/web/src/index.css:12` `--mono: 'JetBrains Mono', ui-monospace, monospace;`
- `apps/web/src/index.css:43-47`
  ```css
  .mono {
    font-family: var(--mono);
    font-size: 0.85em;
    letter-spacing: 0.02em;
  }
  ```
- `apps/web/src/index.css:242` `font: 500 11px var(--mono);` (in `.tile-no`)
- `apps/web/src/index.css:275` `font: 700 11px/1.4 var(--mono);` (in `.rarity`)
- `apps/web/src/index.css:508` `font: 500 13px var(--mono);` (in `.pager a`)
- `apps/web/index.html:11` loads `JetBrains+Mono:wght@400;500` from Google Fonts.
- Callers of `.mono`: `apps/web/src/routes/cards.$cardId.tsx:54` and `apps/web/src/routes/sets.tsx:26`.

## Target

Every use switches to the body font, Inter, at weight 600, with no letter-spacing and the font's ordinary numerals (TY-1: no `tabular-nums`).

- `.mono` becomes:
  ```css
  .mono {
    font-weight: 600;
  }
  ```
- `.tile-no` uses `font: 600 12px var(--body);`
- `.rarity` uses `font: 700 11px/1.4 var(--body);`
- `.pager a` uses `font: 500 14px var(--body);`
- Remove the `--mono` line from `:root`.
- In `apps/web/index.html`, change the font URL so the family list is `family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap`.

## Repo conventions

Font roles are tokens in `:root`: `--display`, `--body`. Rules use the `font` shorthand with a token, for example `font: 700 18px var(--display);` at line 457.

## Steps

1. In `apps/web/src/index.css`, replace the `.mono` rule with the one in Target.
2. Change the three `font:` lines at 242, 275 and 508 as listed in Target.
3. Delete the `--mono` line from `:root`.
4. Run `grep -n "mono" apps/web/src/index.css`. Only the `.mono` selector and `.set-info .mono` may remain.
5. In `apps/web/index.html`, remove `&family=JetBrains+Mono:wght@400;500` from the Google Fonts link.

## Scope bounds

Keep the class name `.mono` so the two callers need no change. Do not change colours. Do not touch `apps/admin`; its `.mono` class falls back to the system monospace font and is a local tool.

## Verification

- `npm run build:web` succeeds.
- On http://localhost:5180, screenshot the card grid, a card page and `/sets`. Card numbers, rarity badges, set codes and the pager links render in Inter.
- In the browser's network panel, confirm no JetBrains Mono font file is requested.
- Check that rarity badges keep one line and that card numbers like `BP01-001` do not wrap in a 130px tile at phone width (375px).
