# Bing ownership file — November 3, 2026

Owner supplied `public/BingSiteAuth.xml` and authorized deployment. Parsed the XML and confirmed one 32-character user token before publication. Owner also reported the preceding Google Search Console setup steps completed; that account state is owner-reported rather than independently queried.

- Current admin release: `8941addf-226d-4020-a452-bb1f7df5dd55`; previous: `6cde6443-20ab-47bc-be01-3eb853336520`.
- Current Vercel deployment: `dpl_DDqM6uckvWbceKhMrqdKMCvZx2A3`, https://miggy-rivera-di8t2a6uv-hyakkimaru0123-7781s-projects.vercel.app.
- Rollback deployment: `dpl_4YmBk2LBRKTVtA5Fvufzt5bnKSwn`, https://miggy-rivera-87v32zwel-hyakkimaru0123-7781s-projects.vercel.app.
- Created a file-only immutable release by cloning the preceding release and adding BingSiteAuth.xml. All 90 existing files, the published snapshot, and saved draft were preserved. Activated through the local admin endpoint, staged with `--skip-domain`, verified, and promoted.
- Candidate and public requests returned HTTP 200 and exact matching bytes for BingSiteAuth.xml, the Google verification file, homepage, and sitemap.
- Public Bing verification URL: https://www.miggyrivera.tech/BingSiteAuth.xml. Bing account ownership is pending the owner's Verify action. Keep both verification files in `public/` for future builds. No indexing notification was sent for this file-only deployment.

Ignored state, backup, and reports: `.local/bing-verification/`. Helpers: `.local/publish-bing-verification.mjs` and `.local/check-bing-verification.mjs`.

## Owner follow-up

The owner subsequently reported requesting Bing indexing. Record this as an owner-reported submission, not independently confirmed inclusion in Bing's index. Google setup was also previously owner-reported complete. Actual crawl/indexing status and sitemap processing should be monitored in the respective webmaster accounts; no account reports were queried during this update.
