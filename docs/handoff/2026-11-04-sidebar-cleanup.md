# Sidebar cleanup

Removed Search portfolio, the LinkedIn shortcut, and the repeated bottom name from the shared desktop sidebar and mobile Menu. All links, contact copy, email, primary navigation, and the top identity remain. LinkedIn is still available on the existing profile and Links surfaces; the Search route and OpenSearch metadata remain available.

Updated `src/render.mjs`, removed unused sidebar social/colophon rules from `src/styles.css`, and adjusted the two existing tests that expected the removed items.

## Local release

- Active: `b5367c8f-47cf-4558-9ca4-deb5293b2d0c`.
- Previous: `a17707a5-cf95-4dec-9cd4-84d6af186500`.
- Rebuilt the previous published snapshot; admin drafts, snapshot data, page content, and guide facts were verified unchanged across all 18 routes.
- Initially verified locally, then deployed after the owner's explicit request to push live. No repository commit or push was made. No development server was left running.

## Verification

- All 98 existing tests pass outside the Windows sandbox. The restricted run encountered temporary-file rename/symlink permission failures; the normal-host run passed.
- Build: 18 pages, 46 local asset references. Syntax: 57 JavaScript modules.
- Chromium checks at 1440×900, 390×844, and 320×568 confirm the removed items are absent, All links and email remain, Links navigation works, and no horizontal overflow or browser errors occur. Desktop and small-mobile screenshots were visually inspected.
- Impeccable's detector reported existing type/color documentation advisories outside the removed sidebar rules; no unrelated styling was changed.

Ignored release backups, browser results, and screenshots are in `.local/sidebar-cleanup/`.

## Production deployment

- Live: https://www.miggyrivera.tech/ .
- Deployment: `dpl_AptSWSbKogGrYadC9xRTJZv8ao3n`, https://miggy-rivera-5yhuaoaw0-hyakkimaru0123-7781s-projects.vercel.app .
- Previous production retained for rollback: `dpl_Fav8ek6mxCHMxhfWJfRryRU8jDR9`.
- Uploaded the frozen release using `npm run deploy -- --skip-domain`, compared the candidate's home HTML, CSS, and browser module with the release, then promoted it with Vercel CLI. The guide runtime matched the previously staged runtime before upload.
- After promotion, all 18 public pages and 58 assets/discovery/verification files matched the local release by SHA-256. The apex redirect and retired-route 404 behavior passed. The existing 329-contribution, 370-cell calendar was preserved.
- Live Chromium checks at 1440×900, 390×844, and 320×568 confirmed the removed shortcuts/name were absent, All links and email remained, Links navigation worked, and no browser errors or horizontal overflow occurred. Desktop and small-mobile captures were visually inspected.
- Live checks are saved in `.local/sidebar-cleanup/live-report.json`, `live-browser.json`, and `live-sidebar-*.png`.
