# 007 Touch targets, press feedback, reduced motion and the Clear button jump

**Blocking status:** none.

## Problem

- KR-3 (judgement, hard). Measured in the browser: header nav links 67x35, search and filter controls 38px tall, "Clear" 69x38, trait chips 64x28, pager links 82x35. Touch screens need 44x44.
- J-3a (detector, orange). `apps/web/src/index.css:97` `.site-nav a { padding: 6px 12px; }` leaves 6px above and below the text.
- KR-10 (judgement, hard). `.clear` and `.more` (lines 172-182) have no press feedback.
- G-9 (detector, orange). The project has no `prefers-reduced-motion` rule. `.tile` (lines 200-209) moves on hover with `transition: transform 0.15s ease;` and `transform: translateY(-3px);`.
- ST-4 (judgement, hard). In `apps/web/src/routes/index.tsx:150-157` the "Clear" button only renders when a filter is set. Measured: picking a set moves the card grid down from 932px to 971px, a 39px jump, because the button wraps onto a new toolbar line.
- ST-3 (judgement, hard). `apps/web/src/index.css:238` `.tile-body { padding: 8px 2px 0; }` insets tile text 2px from the art's edge, a near-touch.

## Target

1. Add at the end of `apps/web/src/index.css`:
   ```css
   @media (pointer: coarse) {
     .site-nav a,
     .pager a,
     .back {
       display: inline-flex;
       align-items: center;
       min-height: 44px;
     }
     .search,
     .filters select,
     .clear,
     .more {
       height: 44px;
     }
     .trait {
       display: inline-flex;
       align-items: center;
       min-height: 44px;
       padding: 0 14px;
     }
   }

   @media (prefers-reduced-motion: reduce) {
     .tile,
     .clear,
     .more {
       transition: none;
     }
     .tile:hover {
       transform: none;
     }
   }
   ```
2. `.site-nav a` padding becomes `padding: 8px 12px;`.
3. Press feedback:
   ```css
   .clear,
   .more {
     transition: transform 0.12s ease-out;
   }
   .clear:active,
   .more:active {
     transform: scale(0.96);
   }
   ```
   Add the `transition` line to the existing `.clear, .more` rule, and add the `:active` rule after `.clear:hover, .more:hover`.
4. "Clear" button: always render it, and disable it when no filter is set, so the toolbar keeps its size. In `apps/web/src/routes/index.tsx` replace:
   ```tsx
             {active > 0 && (
               <button
                 className="clear"
                 onClick={() => {
                   setQuery('')
                   navigate({ search: {} })
                 }}
               >
                 Clear
               </button>
             )}
   ```
   with:
   ```tsx
             <button
               className="clear"
               disabled={active === 0}
               onClick={() => {
                 setQuery('')
                 navigate({ search: {} })
               }}
             >
               Clear
             </button>
   ```
   and add to the CSS:
   ```css
   .clear:disabled {
     opacity: 0.4;
     cursor: default;
   }
   ```
5. `.tile-body` padding becomes `padding: 8px 0 0;`.

## Repo conventions

Responsive rules live in the single `@media (max-width: 760px)` block near the end of `apps/web/src/index.css`. Add the two new media blocks after it.

## Steps

Apply Target items 1 to 5 in order.

## Scope bounds

Do not change desktop sizes for pointer devices. Do not change tile hover lift distance or the hover ring. Do not change what "Clear" does.

## Verification

- `npm run build:web` succeeds.
- In the dev server, use the browser's device mode at 375px with touch emulation. Measure the nav links, search, selects, Clear, traits, pager and back link: each is at least 44px tall.
- On desktop, pick a set filter and confirm the card grid does not move. Check that Clear is dimmed with no filters and works with one.
- Press and hold "Show more": it shrinks slightly, then returns.
- Turn on "reduce motion" in the operating system and confirm tiles no longer lift on hover.
