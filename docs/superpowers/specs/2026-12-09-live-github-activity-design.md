# Live GitHub activity calendar

## Problem
The home page's GitHub contribution calendar was scraped once at publish time and frozen into the static release. Publishing and deploying are manual and local-only, so the live site trailed recent commits (on 2026-12-09 it read "Updated Oct 30, 2026").

## Design
- `GET /api/github-activity/` is a read-only Vercel Function that reuses the existing GitHub calendar scraper. Its username comes from the published release, never from the request. Vercel's CDN caches successes for 1 hour (`s-maxage=3600, stale-while-revalidate=86400`), so GitHub is contacted about hourly whatever the traffic. Failures are not cached.
- The release still bakes a calendar snapshot. That snapshot is the no-JS and failure fallback.
- `src/calendar.mjs` is a dependency-free renderer shared by the static builder and the browser. `client.mjs` lazy-loads it only on pages that have `[data-github-calendar]`, validates the response, and swaps the calendar in only when the response is newer than the baked snapshot.
- The local Fastify server exposes the same route, so localhost and previews behave the same as production.

## Rejected
- Scheduled daily local republish and deploy: it needs the PC on, the database, and a new release every day.
- GitHub Actions: publishing depends on local `.local/` state, and Git deploys are intentionally off.
