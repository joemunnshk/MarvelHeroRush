# Unslop fix plans

Audit of the Hero Rush Index at commit `4224e8a`, against canon `public-2026.11.06-1`. Provenance is in `_provenance.md`.

Run a plan with `unslop execute plans/NNN-name.md`. Plans that change design tokens go first, because the others read those tokens.

| Order | Plan | Flags | Status | Executed at |
|---|---|---|---|---|
| 1 | `001-rarity-badge-tokens-and-contrast.md` | TOUCHES-DS | done | 2026-12-05 |
| 2 | `002-drop-monospace.md` | TOUCHES-DS | done | 2026-12-05 |
| 3 | `003-text-scale-and-muted-roles.md` | TOUCHES-DS | done | 2026-12-05 |
| 4 | `004-remove-decoration.md` | | done | 2026-12-05 |
| 5 | `006-service-notes.md` | | done | 2026-12-05 |
| 6 | `007-touch-targets-and-motion.md` | | done | 2026-12-05 |
| 7 | `005-invented-logo.md` | | done, header mark only; favicon kept by owner decision | 2026-12-05 |
| 8 | `008-tracked-capital-labels.md` | REQUIRES-APPROVAL | declined: owner keeps the all-caps labels and headings | 2026-12-05 |
