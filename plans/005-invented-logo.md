# 005 Remove the invented logo mark

**Blocking status:** none. The favicon decision is closed. Not TOUCHES-DS.

## Owner decision, recorded 2026-11-30

The owner asked for a favicon made for the site ("you add a favicon"). Under US-001 that explicit choice outranks ST-13 for the favicon. The red card with the gold lightning bolt stays as the site icon, in `apps/web/public/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` and `icon-192.png`. Do not delete or change any of these files.

This plan now covers only the shape in the header, where the wordmark already names the site.

## Problem

ST-13 (judgement, hard), canon `public-2026.11.06-1`. A coloured shape made up to stand in for a logo is a finding.

- `apps/web/src/routes/__root.tsx:19` `<span className="brand-mark" aria-hidden="true" />`
- `apps/web/src/index.css:71-78`:
  ```css
  .brand-mark {
    width: 22px;
    height: 28px;
    border-radius: 3px;
    background: var(--red);
    box-shadow: inset 0 0 0 3px var(--red), inset 0 0 0 5px #111;
    transform: rotate(-8deg);
  }
  ```

## Target

The header shows only the wordmark "HERO RUSH INDEX", already set in type by `.brand-name`.

## Repo conventions

`.brand-name` already sets the name in the display font with "Index" in gold. That is the text wordmark ST-13 allows.

## Steps

1. Delete line 19 of `apps/web/src/routes/__root.tsx`.
2. Delete the `.brand-mark` rule from `apps/web/src/index.css`.
3. Remove `gap: 10px;` from `.brand`, which now has one child.

## Scope bounds

Do not change the wordmark's text, font or colours. Do not touch the favicon files or the icon links in `apps/web/index.html`.

## Verification

- `npm run build:web` succeeds.
- Screenshot the header at desktop and at 375px: the wordmark sits at the left with no shape before it, vertically centred against the nav links.
- `grep -rn "brand-mark" apps/web/src` returns nothing.
- The browser tab still shows the red card favicon.
