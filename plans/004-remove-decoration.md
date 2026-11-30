# 004 Remove the side-tab border, the art shadow and lines that spacing already handles

**Blocking status:** none. Not TOUCHES-DS, not REQUIRES-APPROVAL.

## Problem

- DEC-1 and DEC-2 (judgement, hard). `apps/web/src/index.css:441-448` puts a 3px red side border on the card effect text, on top of a panel background and a radius. The background already separates the effect. The side-tab accent border is a common generated-UI tell. Verbatim:
  ```css
  .effect {
    margin: 20px 0;
    padding: 16px 18px;
    border-left: 3px solid var(--red);
    background: var(--panel);
    border-radius: 0 8px 8px 0;
    white-space: pre-line;
  }
  ```
- DEC-4 (judgement, hard) and E-8 (detector, orange). `apps/web/src/index.css:344` `box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);` on `.detail-art img`. The card image is not a layer above the page.
- DEC-2 (judgement, hard). `apps/web/src/index.css:395-404` frames the four stats in a bordered box and draws 1px lines between cells with `gap: 1px` over a `var(--line)` background. Each cell already has its own panel background, so the lines encode the same edge twice. Verbatim:
  ```css
  .stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1px;
    margin: 24px 0;
    border: 1px solid var(--line);
    border-radius: 10px;
    overflow: hidden;
    background: var(--line);
  }
  ```
- DEC-2. `apps/web/src/index.css:502` `border-top: 1px solid var(--line);` on `.pager`. The 36px margin above it already separates it.

## Target

```css
.effect {
  margin: 20px 0;
  padding: 16px 18px;
  background: var(--panel);
  border-radius: 8px;
  white-space: pre-line;
}

.detail-art img {
  width: 100%;
  border-radius: 14px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin: 24px 0;
}

.stats div {
  padding: 12px 14px;
  border-radius: 8px;
  background: var(--panel);
}

.pager {
  display: flex;
  justify-content: space-between;
  margin-top: 36px;
}
```

## Repo conventions

Panels use `background: var(--panel)` with an 8px radius, as `.no-art` and `.search` do.

## Steps

1. Replace `.effect` with the Target rule.
2. Delete the `box-shadow` line from `.detail-art img`.
3. Replace `.stats` and `.stats div` with the Target rules.
4. Delete `padding-top: 16px;` and `border-top: 1px solid var(--line);` from `.pager`.

## Scope bounds

Keep the sticky header's bottom border: the header is a real layer that scrolls over content. Keep the input and button borders, the focus outlines, the hover ring on tiles, the dashed `.no-art` placeholder and the set rows' borders: they mark controls, state or clickable objects. Keep the footer's top border. Its sections are a different region from `main`, and nothing else marks that edge.

## Verification

- `npm run build:web` succeeds.
- Screenshot `/cards/bp01-001-sec` at desktop and at 375px. The effect box reads as one panel, the four stats read as four separate tiles on desktop and as a 2 by 2 grid on a phone, and the card art has no shadow.
- Confirm nothing else on the page moved, apart from the 16px less space above the pager.
