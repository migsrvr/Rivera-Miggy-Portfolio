# Google ownership verification file — November 3, 2026

Subsequent update: [Bing ownership file](2026-11-03-bing-site-verification.md) preserves this file and records the current release/deployment IDs. The owner subsequently reported the preceding Google setup steps completed.

Owner added `public/google46d7b741d38f63d9.html` and authorized deploying it. Confirmed the supplied content is exactly `google-site-verification: google46d7b741d38f63d9.html`.

- Current admin release: `6cde6443-20ab-47bc-be01-3eb853336520`; previous: `0b164130-a69f-47b8-a9a7-44580fbbf970`.
- Current production deployment: `dpl_4YmBk2LBRKTVtA5Fvufzt5bnKSwn`, https://miggy-rivera-87v32zwel-hyakkimaru0123-7781s-projects.vercel.app.
- Previous deployment for rollback: `dpl_7oAptdfV8kjvpzUSF6aGkqfsuoKe`, https://miggy-rivera-tf89t8h8s-hyakkimaru0123-7781s-projects.vercel.app.
- Cloned the existing immutable release and added only the verification file. All 89 existing files, the published content snapshot, and saved draft were preserved. Sitemap dates were preserved because no page content changed. Activated through the authenticated local admin endpoint, staged with `--skip-domain`, checked, then promoted.
- Candidate and live requests returned HTTP 200 with exact matching bytes for the verification file, homepage, and sitemap. Public verification URL: https://www.miggyrivera.tech/google46d7b741d38f63d9.html.
- Google Search Console ownership is **not yet confirmed**: the owner must click Verify. Keep the original file in `public/` so future builds retain it. No indexing notification was sent for this file-only update.

Ignored backup/state and checks: `.local/google-verification/`. Helpers: `.local/publish-google-verification.mjs` and `.local/check-google-verification.mjs`.
