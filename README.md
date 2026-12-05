# Hero Rush Index

An unofficial, searchable database of every Marvel Hero Rush TCG card. It covers every set, rarity and parallel print,
plus the promo and prize cards that the official card list leaves out.

It is built the same way as the FRC site, with Vite, React and TanStack Router. A static site lives in `apps/web`, and a
local-only admin app lives in `apps/admin`.

## Structure

- `apps/web` is the public site. It builds to plain static files that any host can serve.
- `apps/admin` is a local-only admin app for adding the cards that the official list is missing.
- `scripts/sync-official.mjs` downloads the official card list and card art.

## Getting started

```bash
npm install
npm run dev:web      # site at http://localhost:5180
npm run dev:admin    # admin app at http://localhost:5181
```

## Where the data comes from

**Official cards.** `npm run sync` downloads every English card from the publisher's card list API into
`apps/web/src/data/cards.json`, and the set names into `sets.json`. The same API runs https://www.marvelherorush.com/en/cards.
The sync also saves the card art into `apps/web/public/cards/`, because the official image links expire after a few days.
Run it again after each new set. It only downloads images it does not already have.

**Cards the official list is missing.** These include event prizes, Comic Con promos and collaboration cards. They live in
the same `cards.json` with `"source": "manual"`, and the sync never changes them. Their groupings, such as "Infinity Clash
2026 prizes", live in `sets.manual.json`. These groupings are not official product codes, and each one says so on the site.
Add and edit them in the admin app, and give every card a source link.

The admin app cannot edit official cards, because the next sync would overwrite the changes. Their notes and sources are the
exception. To record a stamped or alternate print of an official card, open it and press "Copy as a new hand-entered variant".

**Images for hand-entered cards.** Upload them in the admin app, or crop them from announcement posts. While the admin app
runs, `http://localhost:5181/grab.html#[{"name":"...","url":"https://..."}]` downloads full-size source images into
`.image-sources/`, ready to crop. Git ignores that folder. A card whose photo comes from a seller's listing says so in its notes.

## Hosting

The site is a plain static build with no server, so any static host works.

| Setting | Value |
|---|---|
| Build command | `npm run build:web` |
| Output folder | `apps/web/dist` |
| Node version | 22 |

The repo has config files for these hosts:

- Netlify reads `netlify.toml`. Connect the repo and it deploys.
- Vercel reads `vercel.json`. Import the repo and it deploys.
- Cloudflare Pages needs the build command and output folder above, entered in its dashboard.
- GitHub Pages is the host in use, as for FRC. `.github/workflows/deploy-pages.yml` builds and publishes the site on every
  push to `main` that changes it. You can also run it by hand from the Actions tab. In the repo's settings, Pages takes its
  source from GitHub Actions. The build is for `https://<user>.github.io/<repo>/`.
- Any other server or bucket needs only the contents of `apps/web/dist`.

Card pages use normal URLs, such as `/cards/bp01-001-sec`. After the build, `scripts/static-pages.mjs` in `apps/web` writes
a copy of `index.html` for every card and for `/sets`, each with its own title, description and preview image. Static hosts
then answer those URLs with status 200. It also writes `404.html` for any other URL. Set `SITE_ORIGIN` when building to
give link previews an absolute image URL. The GitHub Pages workflow sets it.

To serve the site from a sub-path instead of the root of a domain, build it with `BASE_PATH=/sub-path/ npm run build:web`.

The card images take about 65 MB across roughly 700 WebP files, which fits in every host's free tier.

## Legal

This is an unofficial fan project. Marvel Hero Rush, its card art and its card text belong to Marvel and Card Fun. The
official images carry a "SAMPLE" watermark, and the site shows them as published.
