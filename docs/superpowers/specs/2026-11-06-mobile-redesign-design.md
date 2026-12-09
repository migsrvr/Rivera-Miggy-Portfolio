# Mobile-First App Experience Redesign (Option A)

Approved in chat on 2026-11-06. Transform the compact/mobile experience (`<= 1024px` and `<= 600px`) from a shrunk desktop layout into a cohesive, thumb-friendly mobile application experience while preserving the "Centered Dark Folio" monochrome identity, desktop layout (`> 1024px`), and all existing route/content/test contracts.

## 1. Navigation & Ergonomics (`<= 1024px`)

- **Sticky Bottom Navigation Dock (`.mobile-dock`)**:
  - Fixed at the bottom of the viewport (`inset: auto 0 0 0`) with `background: var(--vellum)`, `backdrop-filter: blur(12px)`, `border-top: 1px solid var(--rule)`, and safe-area padding (`padding-bottom: max(6px, env(safe-area-inset-bottom))`).
  - Exposes five primary thumb-zone actions with monochrome SVG icons and `11px` Manrope labels:
    1. **Home** (`/`)
    2. **Projects** (`/projects/`)
    3. **Experience** (`/experience/`)
    4. **Credentials** (`/credentials/`)
    5. **Ask Guide** (`button[data-chat-open][aria-controls="portfolio-chat"]`)
  - Active page link carries `aria-current="page"`, white text/icon, and a crisp top indicator bar.
  - Hidden on desktop (`> 1024px`). Page shell gains bottom padding on mobile so footer content is never obscured by the dock.
- **Refined Top Mobile Bar (`.mobile-bar`)**:
  - Compact `56px` sticky header showing the owner monogram + name (`MR — Miggy Rivera`) on the left and the `Menu` sheet trigger (`data-dialog-open="mobile-navigation"`) on the right.
- **Mobile Navigation Bottom Sheet (`#mobile-navigation`)**:
  - Styled on compact screens as a full-width bottom sheet (`inset: auto 0 0 0; width: 100%; max-height: 85dvh; margin: 0; border-radius: 16px 16px 0 0; border-bottom: 0`) with a subtle top sheet handle indicator, `48px` touch rows for navigation destinations, `/links/`, contact details, and `Ask about my work`.
  - Preserves `<dialog id="mobile-navigation">` and `<nav aria-label="Mobile navigation">` for accessibility and existing test contracts.
- **Floating Chat Launcher Suppression on Mobile**:
  - `.chat-launcher` remains visible on desktop (`> 1024px`) and is hidden on mobile (`<= 1024px`) because the **Ask Guide** action lives directly inside `.mobile-dock`.

## 2. Mobile Hero & Above-the-Fold Hierarchy (`<= 600px`)

- **Compact Display Scale**:
  - `h1` scales to `36px/42px` (`32px/36px` at `<= 360px`) with `-0.5px` tracking so titles fit cleanly without dominating the viewport.
- **Balanced Stage Photo**:
  - `.stage-photo > img` uses a tighter `16 / 9` crop (`max-height: 200px`) with subtle `8px` corner rounding and a `1px solid var(--rule)` frame on mobile so the biography and quick links appear immediately above the fold.
- **Tactile Profile Action Pills (`.profile-links`)**:
  - On mobile (`<= 600px`), profile links (`Résumé`, `GitHub`, `LinkedIn`, `Email`) render as a 2-column grid of touch-friendly button pills (`min-height: 44px`, `padding: 10px 14px`, `background: var(--sheet)`, `border: 1px solid var(--rule)`, `border-radius: 8px`, `justify-content: space-between`) instead of loose inline text links.

## 3. Selected Work: Segmented Control & Vertical Workflow (`<= 600px`)

- **Segmented Pill Selector (`.folio-tabs`)**:
  - Desktop (`> 600px`) retains the staggered physical binder sheets (`top: 0 / 52px / 104px`).
  - Mobile (`<= 600px`) transforms `.folio-tabs` via CSS into a horizontal segmented control bar (`position: static; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; height: auto; padding: 4px; background: var(--back); border: 1px solid var(--rule); border-radius: 10px`).
  - Each tab button (`[data-folio-tab]`) resets to `position: static; width: 100%; min-height: 42px; padding: 8px 6px; border-radius: 7px; font: 500 12px/16px var(--body); text-align: center; justify-content: center;`.
  - Active tab (`[aria-selected="true"]`) uses `background: var(--sheet); color: var(--white); border: 1px solid var(--rule);`.
  - `.sheet-action` is hidden at `<= 600px` so project titles (`AWS Website`, `Rule VII`, `HYDRA`) never truncate or collide.
  - Preserves all DOM attributes (`data-folio-tab`, `data-sheet-order`, `aria-orientation="vertical"`, `role="tab"`) and roving keyboard support.
- **Connected Mobile Folio Card (`.folio-sheet`)**:
  - Sits beneath the segmented selector with `margin-top: 10px; padding: 18px 16px; border: 1px solid var(--rule); border-radius: 10px; background: var(--sheet)`.
- **Vertical Timeline Diagram (`.project-diagram`)**:
  - At `<= 600px`, `.project-diagram` stacks vertically (`flex-direction: column; align-items: stretch; gap: 10px; padding: 14px; border-radius: 8px; border: 1px solid var(--rule)`).
  - Stages render as clean horizontal step rows with a left border accent (`border-left: 2px solid var(--rule); padding-left: 12px`) and hidden horizontal arrows (`.diagram-arrow { display: none }`), preventing cramped 3-column horizontal text on 375–430px phones.
- **Tactile Folio Links (`.folio-links`)**:
  - Render as equal-width pill buttons (`flex: 1 1 140px; justify-content: center; border: 1px solid var(--rule); background: var(--back); border-radius: 6px; padding: 10px 12px`).

## 4. Projects, Experience, Credentials & Activity (`<= 600px`)

- **Deployed Project Cards (`.deployed-tile`)**:
  - Styled with `border-radius: 10px; padding: 20px 16px; gap: 10px`.
  - Action links (`Live site`, `View code`, `Project details`) wrap cleanly as pill buttons (`border: 1px solid var(--rule); background: var(--back); border-radius: 6px; padding: 8px 12px; min-height: 40px`) rather than bare stacked text links.
- **Tech Stack Badge Grid (`.tech-stack-list`)**:
  - At `<= 600px`, switches from loose vertical icon columns to a structured 2-column / auto-fill horizontal chip grid (`display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px`).
  - Each `li` renders as a horizontal pill (`flex-direction: row; align-items: center; gap: 10px; min-width: 0; max-width: none; padding: 10px 12px; background: var(--sheet); border: 1px solid var(--rule); border-radius: 8px; text-align: left`) with a `20px` icon and `12px` label.
- **GitHub Contribution Widget (`.github-activity`)**:
  - Wraps `.contribution-scroll` inside a framed surface (`padding: 12px; background: var(--sheet); border: 1px solid var(--rule); border-radius: 8px`) with smooth touch scrolling (`-webkit-overflow-scrolling: touch`).
- **Credentials & Experience Rows**:
  - `.credential-row` verification links render as compact bordered badges (`border: 1px solid var(--rule); border-radius: 6px; padding: 6px 12px; min-height: 36px; margin-top: 6px`) for clear tap affordance.

## 5. AI Portfolio Guide Native Bottom Sheet (`<= 600px`)

- `#portfolio-chat` docks flush to the bottom viewport edge (`inset: auto 0 0 0; width: 100%; height: min(680px, 88dvh); max-height: 88dvh; border-radius: 16px 16px 0 0; border-bottom: 0`) with a subtle grab-handle bar via `::before` and safe-area bottom padding.

## 6. Acceptance Criteria

1. Desktop (`> 1024px`) visual appearance and layout remain unchanged.
2. Mobile (`<= 1024px` and `<= 600px`) displays the sticky `.mobile-dock`, bottom-sheet dialogs, segmented folio tabs, vertical workflow stages, horizontal tech-stack chips, and tactile action pills.
3. Zero horizontal overflow across `320px`, `375px`, `390px`, `768px`, and `1440px` viewports.
4. All 98 existing tests and new mobile UX contract tests pass (`npm test` and `npm run check`).

