# Mobile-First App Experience Implementation Plan

> **Spec Reference**: [`docs/superpowers/specs/2026-11-06-mobile-redesign-design.md`](../specs/2026-11-06-mobile-redesign-design.md)

## File Ownership Matrix

| File | Responsibility | Slice |
| --- | --- | --- |
| `tests/mobile-redesign.test.mjs` | Automated unit & DOM/CSS contract tests for mobile navigation dock, bottom sheets, segmented folio, and mobile responsive rules | Slice 1 |
| `src/render.mjs` | Render `.mobile-dock` navigation with monochrome icons, active route states, and guide trigger alongside existing `.site-sidebar` and `.mobile-bar` | Slice 2 |
| `src/styles.css` | Mobile-first app layout (`<= 1024px`, `<= 600px`, `<= 360px`): sticky bottom dock, bottom-sheet dialogs, compact hero, 2-column action pills, segmented folio tabs, vertical diagram stages, tech-stack chip grid, and framed GitHub calendar | Slice 3 |
| `DESIGN.md` / `PRODUCT.md` | Synchronize documentation with the mobile dock and compact layout rules | Slice 4 |

---

## Slice 1: TDD Contract Tests (`tests/mobile-redesign.test.mjs`)

- **Objective**: Write failing tests verifying the new mobile app architecture before modifying production code.
- **Tests to include**:
  1. Every public route renders `<nav class="mobile-dock" aria-label="Mobile quick navigation">` with links to `/`, `/projects/`, `/experience/`, `/credentials/`, and a `button[data-chat-open][aria-controls="portfolio-chat"]`.
  2. Active route state (`aria-current="page"`) in `.mobile-dock` matches the current page (including `/experience/` and `/projects/<slug>/` highlight behavior).
  3. Preview builds (`basePath: '/admin/preview/domain/'`) properly prefix all `.mobile-dock` internal links.
  4. `src/styles.css` defines mobile rules for `.mobile-dock`, segmented `.folio-tabs` grid at `@media(max-width:600px)`, vertical `.project-diagram` at `@media(max-width:600px)`, 2-column `.tech-stack-list` chips, and bottom-sheet `#mobile-navigation` / `#portfolio-chat`.
- **Verification**: Run `node --test tests/mobile-redesign.test.mjs` and confirm expected red failure before Slice 2.

---

## Slice 2: Mobile Dock & Header Rendering (`src/render.mjs`)

- **Objective**: Update `navigation(path)` in `src/render.mjs` to emit:
  1. Enhanced `.mobile-bar` with owner monogram badge and full name (`MR` + `Miggy Rivera`) and `Menu` trigger.
  2. `<nav class="mobile-dock" aria-label="Mobile quick navigation">` containing the four primary destinations (`Home`, `Projects`, `Experience`, `Credentials`) with inline monochrome SVG icons and the `Ask` guide button (`data-chat-open aria-controls="portfolio-chat"`).
  3. Preserve `<aside class="site-sidebar">` and `<dialog id="mobile-navigation">` contracts so all 98 existing tests pass.
- **Verification**: Run `node --test tests/mobile-redesign.test.mjs tests/annotations.test.mjs tests/portfolio.test.mjs`.

---

## Slice 3: Mobile App CSS Architecture (`src/styles.css`)

- **Objective**: Implement the Option A mobile stylesheet rules in `src/styles.css` while keeping desktop (`> 1024px`) untouched:
  1. **Base (`> 1024px`)**: `.mobile-dock { display: none }`.
  2. **Tablet / Compact (`@media (max-width: 1024px)`)**:
     - Show `.mobile-dock` fixed at bottom with `background: var(--vellum)`, `backdrop-filter: blur(12px)`, `border-top: 1px solid var(--rule)`, 5 equal columns, and `env(safe-area-inset-bottom)` padding.
     - Hide `.chat-launcher` (`display: none`) since `Ask` is in `.mobile-dock`.
     - Add bottom clearance to `.page-shell` (`padding-bottom: calc(88px + env(safe-area-inset-bottom))`).
     - Transform `.navigation-dialog` into a docked bottom sheet (`inset: auto 0 0 0; width: 100%; max-height: 85dvh; margin: 0; border-radius: 16px 16px 0 0; border-bottom: 0`) with a subtle drag handle (`::before`).
  3. **Phone (`@media (max-width: 600px)`)**:
     - **Hero**: `h1` `36px/42px`, compact `.stage-photo > img` (`aspect-ratio: 16/9; max-height: 200px; border-radius: 8px; border: 1px solid var(--rule)`), `.profile-links` as a 2-column grid of tactile pill buttons (`background: var(--sheet); border: 1px solid var(--rule); border-radius: 8px; padding: 10px 14px`).
     - **Selected Work (`.folio-tabs`)**: Segmented control bar (`position: static; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; height: auto; padding: 4px; background: var(--back); border: 1px solid var(--rule); border-radius: 10px`). Reset `.folio-tabs button:nth-child(n)` and `[data-sheet-order]` to static positioning, centered `12px/16px` labels, active pill styling, and `.sheet-action { display: none }`.
     - **Folio Sheet & Diagram**: `.folio-sheet` rounded card (`margin-top: 10px; border: 1px solid var(--rule); border-radius: 10px; padding: 18px 16px`). `.project-diagram` vertical timeline (`flex-direction: column; align-items: stretch; gap: 10px; border-radius: 8px; border: 1px solid var(--rule)`), `.diagram-arrow { display: none }`, `.diagram-stage` with left accent border (`border-left: 2px solid var(--rule); padding-left: 12px`).
     - **Projects & Links**: `.deployed-tile` rounded cards (`border-radius: 10px; padding: 20px 16px`), tactile action buttons for `.folio-links` and `.deployed-tile .text-link`.
     - **Tech Stack**: 2-column horizontal chip grid (`display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px`), each item styled as a sleek pill (`flex-direction: row; padding: 10px 12px; background: var(--sheet); border: 1px solid var(--rule); border-radius: 8px`).
     - **GitHub Calendar**: Framed card wrapper for `.contribution-scroll` (`padding: 12px; background: var(--sheet); border: 1px solid var(--rule); border-radius: 8px`).
     - **Chat Dialog**: Flush bottom sheet (`inset: auto 0 0 0; width: 100%; border-radius: 16px 16px 0 0; border-bottom: 0`).
- **Verification**: Run full test suite (`npm test`) and build/check (`npm run check`).

---

## Slice 4: Documentation & Full Verification

- **Objective**: Update `DESIGN.md` to reflect the mobile dock, segmented folio control, and bottom sheets, then run `npm run build`, `npm test`, and `npm run check`.

