# 001 Rarity badge colours as tokens, with readable contrast

**Blocking status:** TOUCHES-DS (adds rarity tokens to the `:root` block of `apps/web/src/index.css`). Not REQUIRES-APPROVAL.

## Problem

- DS-2a (detector, red), canon `public-2026.11.06-1`. `apps/web/src/index.css:276-298` sets rarity colours as raw hex values in a file whose colours otherwise come from `:root` tokens.
- DEC-6 (judgement, hard). Badge text is 11px bold, so it needs 4.5:1. Measured contrast of white text: GR `#1f8f5f` is 4.08:1, and the red rarities PR, ER, CR, HR and TR on `var(--red)` `#e23636` are 4.36:1. Trait chips turn `var(--red)` on hover with `#f2f2f5` text at 13px, which is 3.9:1.

Current code, verbatim:

```css
.rarity {
  display: inline-block;
  padding: 2px 7px;
  border-radius: 4px;
  font: 700 11px/1.4 var(--mono);
  background: #3a3a44;
  color: #fff;
}

.rarity-r {
  background: #2f5fb8;
}
.rarity-sr {
  background: #7a3fc2;
}
.rarity-gr {
  background: #1f8f5f;
}
.rarity-mr {
  background: #b8481f;
}
.rarity-ur {
  background: linear-gradient(135deg, #d4a017, #f5c518);
  color: #111;
}
.rarity-sec {
  background: linear-gradient(135deg, #e23636, #f5c518, #36c2e2);
  color: #111;
}
.rarity-pr,
.rarity-er,
.rarity-cr,
.rarity-hr,
.rarity-tr {
  background: var(--red);
}
```

and at `apps/web/src/index.css:437-439`:

```css
.trait:hover {
  background: var(--red);
}
```

## Target

Add these tokens to the existing `:root` block, after `--gold`:

```css
  --red-strong: #c42a2a;
  --rarity-c: #3a3a44;
  --rarity-r: #2f5fb8;
  --rarity-sr: #7a3fc2;
  --rarity-gr: #187a50;
  --rarity-mr: #b8481f;
  --rarity-ur-from: #d4a017;
  --rarity-sec-cyan: #36c2e2;
  --on-fill: #ffffff;
  --on-gold: #111111;
```

`#187a50` gives white text 5.33:1 and `#c42a2a` gives 5.66:1 (5.06:1 for the trait text colour), so all meet 4.5:1. The other values are unchanged and only move into tokens.

Then use them:

```css
.rarity {
  ...unchanged lines...
  background: var(--rarity-c);
  color: var(--on-fill);
}
.rarity-r { background: var(--rarity-r); }
.rarity-sr { background: var(--rarity-sr); }
.rarity-gr { background: var(--rarity-gr); }
.rarity-mr { background: var(--rarity-mr); }
.rarity-ur {
  background: linear-gradient(135deg, var(--rarity-ur-from), var(--gold));
  color: var(--on-gold);
}
.rarity-sec {
  background: linear-gradient(135deg, var(--red), var(--gold), var(--rarity-sec-cyan));
  color: var(--on-gold);
}
.rarity-pr, .rarity-er, .rarity-cr, .rarity-hr, .rarity-tr {
  background: var(--red-strong);
}
.trait:hover {
  background: var(--red-strong);
}
```

The UR and SEC gradients stay. They imitate the foil of those printed rarities, so they carry meaning and are not DEC-9 decoration.

## Repo conventions

Colours live as custom properties in the `:root` block at the top of `apps/web/src/index.css`, for example `--gold: #f5c518;`, and rules read them with `var(--gold)`. Keep the existing formatting: one declaration per line, two-space indent.

## Steps

1. Open `apps/web/src/index.css`.
2. Add the ten token lines from Target inside `:root`, directly after the `--gold` line.
3. Replace each raw hex value in the `.rarity` rules (lines 271-306) with the matching token, as shown in Target.
4. Change `.rarity-pr, .rarity-er, .rarity-cr, .rarity-hr, .rarity-tr` to use `var(--red-strong)`.
5. Change `.trait:hover` to use `var(--red-strong)`.
6. Leave the `.rarity` comment above line 271 as it is.

## Scope bounds

Do not change `--red` itself; the brand mark, focus outline and hover borders use it. Do not touch `apps/admin`. Do not change badge size, padding or font here; plan 002 changes the font.

## Verification

- Run `npm run build:web` from the repo root. It must succeed.
- Open `/?rarity=GR`, `/?rarity=TR` and a card page with traits, such as `/cards/bp01-001-sec`, in the dev server at http://localhost:5180. Screenshot the GR badge, a TR badge and a hovered trait.
- Confirm each colour against its text with a contrast checker: GR, red badges and hovered trait must each be at least 4.5:1.
- `grep -n "#" apps/web/src/index.css` must show raw hex only inside `:root`, plus `rgba(...)` lines, which are out of scope.
- Not covered: the admin app.
