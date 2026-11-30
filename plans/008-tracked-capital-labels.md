# 008 Tracked capital labels and all-caps headings

**Blocking status:** REQUIRES-APPROVAL (style decision below). Not TOUCHES-DS unless Route A is chosen.

## Decision for the owner, before Step 1

The site sets headings in uppercase Barlow Condensed (page titles, card names, set names, the wordmark) and small labels in letter-spaced capitals (stat names such as "LEVEL", section headings "ALL PRINTS OF" and "SOURCES"). ST-5 allows capitals only where the design system defines them as a style. Nothing records that style yet.

- **Route A: keep uppercase display headings as the brand style, and sentence-case the small labels.** Big headings stay as they are, matching Marvel's comic-book look, and a comment in `:root` declares the style. The tracked small labels change to sentence case.
- **Route B: sentence case everywhere.** Remove `text-transform: uppercase` from every heading and label. The site looks calmer and less like a comic.

Tradeoff: Route A keeps the current look and fixes only the default-looking labels. Route B is stricter but changes the site's character.

## Problem

ST-5 (judgement, soft), canon `public-2026.11.06-1`. Verbatim:

- `apps/web/src/index.css:411-416`
  ```css
  .stats dt {
    color: var(--muted);
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  ```
- `apps/web/src/index.css:454-461`
  ```css
  .prints h2,
  .sources h2 {
    margin: 28px 0 10px;
    font: 700 18px var(--display);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--muted);
  }
  ```
- Uppercase display headings: `.brand-name` (line 82), `.hero h1` (line 118), `.detail h1` (line 368), `.set-info strong` (line 558).

## Target

Route A:
- Add to `:root` the comment `/* Brand style: display headings (Barlow Condensed) are uppercase. Labels and body text use sentence case. */`
- `.stats dt` loses `text-transform` and `letter-spacing`.
- `.prints h2, .sources h2` lose `text-transform` and `letter-spacing` and use `font: 700 20px var(--display);`.

Route B: Route A, plus remove `text-transform: uppercase;` from `.brand-name`, `.hero h1`, `.detail h1` and `.set-info strong`.

The JSX text is already in sentence case ("All prints of", "Sources", "Attack range"), so no copy changes are needed.

## Repo conventions

Display headings use `font: <weight> <size> var(--display);` with `text-transform: uppercase;`, as at line 117-118.

## Steps

1. Apply the CSS changes for the chosen route.
2. If plan 003 has already run, it removed `color: var(--muted)` from the section headings; leave that as it is.

## Scope bounds

Do not change heading sizes other than the section headings, and do not edit JSX text.

## Verification

- `npm run build:web` succeeds.
- Screenshot a card page and `/sets`. Stat names read "Level", "Power", "Attack range", "Colour". Section headings read "All prints of BP01-001" and "Sources".
- Route B only: screenshot the home page and confirm "Every Marvel Hero Rush card" in sentence case still fits on one line at desktop width.
