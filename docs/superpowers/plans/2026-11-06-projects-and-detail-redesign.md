# Projects Cards & Case-Study Detail Page Implementation Plan

> **Spec Reference**: [`docs/superpowers/specs/2026-11-06-projects-and-detail-redesign-design.md`](../specs/2026-11-06-projects-and-detail-redesign-design.md)

## File Ownership Matrix

| File | Responsibility | Slice |
| --- | --- | --- |
| `tests/mobile-redesign.test.mjs` | Add TDD tests for `/projects/` card footer (GitHub icon button, no `Project details` button, tool pills) and `/projects/<slug>/` case-study layout (hero actions, workflow diagram, tech stack logos, project pager) | Slice 1 |
| `src/render.mjs` | Update `deployedTile` and `projectPage` with GitHub SVG icon helper, tool pills, hero action bar, conditional workflow diagram, tech stack logo list, and previous/next project pager | Slice 2 |
| `src/styles.css` | Desktop & mobile styles for `.tile-contribution`, `.tile-tags`, `.tile-footer`, `.repo-icon-link`, `.project-hero-actions`, `.project-callout`, and `.project-pager` | Slice 3 |
| `DESIGN.md` | Document the refined project card footer and case-study detail page architecture | Slice 4 |

---

## Slice 1: TDD Contract Tests (`tests/mobile-redesign.test.mjs`)

- **Objective**: Add failing tests for the updated `/projects/` cards and `/projects/<slug>/` detail pages.
- **Assertions**:
  1. `/projects/` omits `Project details` button text inside `.deployed-tile` while keeping `<h3 id="title-<id>"><a href="/projects/<id>/">` clickable.
  2. `/projects/` renders `.repo-icon-link` with an inline `<svg` GitHub icon and accessible `aria-label="View <Title> source code on GitHub"` for projects with `repositoryUrl`.
  3. `/projects/` renders `.tile-tags` pills for project tools and `.tile-footer` containing `Live site` (or `Website link coming soon`) and `.repo-icon-link`.
  4. `/projects/aws-website/` renders hero actions (`.project-hero-actions`) with `Open live site` and `.repo-icon-link`, renders its 3-stage system workflow (`.project-diagram`), renders visual tech stack icons (`.tech-stack-list` with `/assets/tech/`), omits the redundant `Owner` row, and renders `<nav class="project-pager"` with previous/next project links.
- **Verification**: Run `node --test tests/mobile-redesign.test.mjs` and confirm Red state.

---

## Slice 2: Renderer Implementation (`src/render.mjs`)

- **Objective**: Update `deployedTile` and `projectPage` in `src/render.mjs`.
- **Verification**: Run `node --test tests/mobile-redesign.test.mjs tests/content.test.mjs tests/portfolio.test.mjs tests/seo.test.mjs`.

---

## Slice 3: Stylesheet Implementation (`src/styles.css`)

- **Objective**: Add desktop and mobile styling for `.tile-purpose`, `.tile-contribution`, `.tile-tags`, `.tile-footer`, `.repo-icon-link`, `.project-hero`, `.project-role-badge`, `.project-hero-actions`, `.project-callout`, and `.project-pager`.
- **Verification**: Run full test suite (`npm test`) and syntax/build checks (`npm run check` & `npm run build`).

---

## Slice 4: Documentation & Local Release Activation

- **Objective**: Update `DESIGN.md`, rebuild `dist/`, and publish a new local release from the active published snapshot.

