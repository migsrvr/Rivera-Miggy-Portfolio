# Projects Cards & Case-Study Detail Page Redesign

Approved in chat on 2026-11-06. Refine the `/projects/` deployed project cards (`deployedTile`) and the `/projects/<slug>/` individual case-study pages (`projectPage`) across desktop and mobile while preserving the Centered Dark Folio monochrome aesthetic, heading hierarchy, and SEO/schema contracts.

## 1. Deployed Project Cards (`/projects/` — `deployedTile`)

- **Header & Role Eyebrow**:
  - Card title `<h3><a href="/projects/<slug>/">Title + arrow</a></h3>` remains the primary link to the project detail page.
  - Role renders as a crisp metadata line (`.tile-role`) directly beneath the header.
- **Structured Context (Purpose & Contribution)**:
  - `.tile-purpose` presents the primary product summary in white reading copy (`15px/25px`).
  - `.tile-contribution` presents the owner's engineering contribution in a distinct recessed callout (`border-left: 2px solid var(--rule); padding-left: 12px; color: var(--muted); font-size: 13px/22px`).
- **Monochrome Tool Pills (`.tile-tags`)**:
  - Replace the plain dot-separated `.tile-tools` string with a wrapping list of bordered monochrome pills (`<ul class="tile-tags" aria-label="Technologies used">`), each displaying a `11px` Manrope label inside a `border: 1px solid var(--rule); background: var(--back); border-radius: 5px; padding: 3px 8px` badge.
- **Single-Row Card Footer (`.tile-footer`)**:
  - Remove the redundant `Project details →` button since the card title is already clickable.
  - Render a horizontal footer bar (`margin-top: auto; padding-top: 14px; border-top: 1px solid var(--rule); display: flex; align-items: center; justify-content: space-between; gap: 12px`):
    - **Left**: `Live site →` external link (`.text-link`) when `p.url` is configured, or `<span class="tile-availability">Website link coming soon</span>` when absent (e.g. Hydra).
    - **Right**: Icon-only **GitHub repository button** (`.repo-icon-link`) rendered as a `36×36px` bordered square (`border: 1px solid var(--rule); border-radius: 7px; background: var(--back)`) with an inline GitHub mark SVG, `aria-label="View <Title> source code on GitHub"`, and `title="View source code on GitHub"`. Omitted when `p.repositoryUrl` is null.

## 2. Individual Project Case-Study Page (`/projects/<slug>/` — `projectPage`)

- **Case-Study Hero Header (`.project-hero`)**:
  - Back breadcrumb link: `<p class="eyebrow"><a class="text-link back-projects" href="/projects/">All projects</a></p>` with a left-pointing arrow SVG.
  - Role badge (`.project-role-badge`) above or below the `<h1>` (`<Title>.`), followed by the lead purpose paragraph.
  - **Immediate Primary Action Bar (`.project-hero-actions`)**:
    - Placed directly inside the hero header so visitors do not need to scroll to launch the app or inspect the repository:
      - Primary **`Open live site →`** button (`.project-live-btn`) or `<span class="text-link unavailable" aria-disabled="true">Website link coming soon</span>`.
      - **`38×38px` GitHub icon button** (`.repo-icon-link`) linking to `project.repositoryUrl` with `aria-label="View <Title> source code on GitHub"`.
- **Engineering Contribution & Scope Section**:
  - `<h2>Contribution</h2>` with a framed callout card (`.project-callout`) presenting the supplied contribution copy and a compact metadata strip for **Role** (`project.role`). The redundant `Owner: Miggy Rivera` row is removed.
- **System Workflow / Architecture Section (Conditional on `stages`)**:
  - When a project has workflow `stages` (e.g. `AWS Website`, `Rule VII`, `Hydra`), render a dedicated `<h2>System workflow</h2>` section reusing the responsive `diagram()` component (`Registration` → `Review` → `Notifications`).
- **Visual Tech Stack Grid (`<h2>Tech stack</h2>`)**:
  - Instead of plain comma-separated text, render the project's `tools` using `.tech-stack-list` with self-hosted Simple Icons marks (`techLogo`) and monochrome badges (`techBadge`) so every project page visually showcases its stack.
- **Previous / Next Project Pager (`<nav class="project-pager" aria-label="Other projects">`)**:
  - At the bottom of the article, render a 2-column switcher card linking to the previous and next visible projects in `deployed` order (`Previous project` / `Next project`), enabling continuous portfolio browsing.

## 3. Acceptance Criteria

1. `/projects/` cards display purpose, recessed contribution, bordered tool pills, and a single-row footer with `Live site` on the left and the `36×36px` GitHub icon button on the right, with no `Project details` button.
2. `/projects/<slug>/` displays the hero action bar (`Open live site` + GitHub icon button), framed contribution & role callout (without `Owner: Miggy Rivera`), conditional system workflow diagram, visual tech stack with logos, and previous/next project pager.
3. Heading hierarchy (`h1` → `h2` → `h3`), JSON-LD schema, and all existing + new automated tests pass (`npm test` and `npm run check`).

