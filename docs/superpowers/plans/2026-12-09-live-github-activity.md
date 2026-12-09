# Plan: live GitHub activity calendar

1. Tests first: the handler (cache headers, fixed identity, 405, 502 no-store), the hydration target and shared renderer, staging of `api/github-activity.mjs`, and the local 404 without a profile.
2. `server/github-calendar.mjs`: the dependency-free parser and fetcher. `server/github.mjs` re-exports them and keeps `withGithubActivity`.
3. `server/github-http.mjs`: the fixed-username handler with CDN cache headers and a 10-minute in-process reuse.
4. `src/calendar.mjs`: the shared renderer and validator. `src/render.mjs` wraps the calendar in `[data-github-calendar]`.
5. `src/client.mjs`: lazy hydration. `scripts/build.mjs` copies `calendar.mjs`.
6. `scripts/stage-vercel.mjs`: stages the function with the release's username. `server/app.mjs` adds the local route.
7. Verification: `npm test`, `npm run check`, `npm run build`, local endpoint against real GitHub, headless browser hydration and failure check, `deploy --stage-only` inspection.
