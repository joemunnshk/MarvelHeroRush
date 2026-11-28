# Hero Rush Index

An unofficial, searchable database of every Marvel Hero Rush TCG card: every set, rarity and parallel print,
plus the promo and prize cards the official card list leaves out.

Built the same way as the FRC site: Vite + React + TanStack Router, a static `apps/web` and a local-only `apps/admin` editor.

## Structure

- `apps/web` — the public site. Static: it builds to plain files you can host anywhere.
- `apps/admin` — a local-only editor for cards the official list is missing.
- `scripts/sync-official.mjs` — pulls the official card list and card art.

## Getting started

```bash
npm install
npm run dev:web      # site at http://localhost:5180
npm run dev:admin    # editor at http://localhost:5181
```

## Where the data comes from

**Official cards.** `npm run sync` pulls every English card from the publisher's card-list API (the same one behind
https://www.marvelherorush.com/en/cards) into `apps/web/src/data/cards.json`, and set names into `sets.json`.
Card art is downloaded into `apps/web/public/cards/`, because the official image links expire after a few days.
Run it again whenever a new set is released; it only downloads images it doesn't already have.

**Cards the official list is missing.** These include event prizes, Comic Con promos and collabs. They live in the same
`cards.json` with `"source": "manual"`, and sync never touches them. Their groupings, such as "Infinity Clash 2026
prizes", live in `sets.manual.json`. These are not official product codes, and each one says so on the site.
Add and edit them in the admin app, and give every card a source link.

Official cards can't be edited in the admin (sync would overwrite the changes), except for their notes and sources.
To record a stamped or alternate print of an official card, open it and use **"Copy as a new hand-entered variant"**.

**Images for hand-entered cards.** Upload them in the admin app, or crop them from announcement posts. With the admin app
running, `http://localhost:5181/grab.html#[{"name":"…","url":"https://…"}]` downloads full-size source images into
`.image-sources/` (ignored by git), ready to crop. Photos taken from seller listings say so in the card's notes.

## Hosting

The site is a plain static build with no server, so any static host works:

| | |
|---|---|
| Build command | `npm run build:web` |
| Output folder | `apps/web/dist` |
| Node version | 22 |

Ready-made config is already in the repo for the common hosts:

- **Netlify:** `netlify.toml`. Connect the repo and it deploys.
- **Vercel:** `vercel.json`. Import the repo and it deploys.
- **Cloudflare Pages:** enter the build command and output folder above in the dashboard.
- **GitHub Pages (in use, like FRC):** `.github/workflows/deploy-pages.yml` rebuilds and publishes the site on every push to
  `main` that changes the site (it can also be run by hand from the Actions tab). The repo's Settings → Pages → Source is set to
  GitHub Actions. It builds for `https://<user>.github.io/<repo>/`.
- **Your own server / S3 / anything else:** upload the contents of `apps/web/dist`.

Card pages use normal URLs (`/cards/bp01-001-sec`). Every host above is set up to serve `index.html` for those URLs,
and the build also writes a `404.html` copy as a fallback for hosts with no rewrite rules.

To serve from a sub-path rather than the root of a domain, build with `BASE_PATH=/sub-path/ npm run build:web`.

Card images are about 65 MB (≈700 WebP files), which fits within every host's free tier.

## Legal

Unofficial fan project. Marvel Hero Rush, card art and card text belong to Marvel and Card Fun. The official images
carry a "SAMPLE" watermark, and the site uses them as published.
