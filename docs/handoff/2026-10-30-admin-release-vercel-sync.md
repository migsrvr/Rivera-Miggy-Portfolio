# Admin release synced to Vercel — October 30, 2026

Owner approved implementing the release sync plan, including disabling this project's Git auto-deployments. This supersedes the earlier local-only hosting boundary for this release and these deployment settings.

## Published result

- Public site: https://www.miggyrivera.tech/; https://miggyrivera.tech/ returns 308 to www, then 200.
- Admin release: `5a8a9dbf-4359-4ee1-83c5-f062bfdd5c22`, published locally at `2026-10-30T06:21:31.390Z`. Localhost matched this release byte-for-byte before deployment, and its active pointer remained unchanged.
- Production deployment: `dpl_35VVr43CMyRnH25Pr8W2pyYiH1PV`, https://miggy-rivera-kuimtp6ex-hyakkimaru0123-7781s-projects.vercel.app.
- Previous production, retained for rollback: `dpl_4FzQMhjb9Pm6xjck8YzSD14VmS3E`, https://miggy-rivera-3vrgkvd12-hyakkimaru0123-7781s-projects.vercel.app.
- Latest release versus its successful predecessor changed the introduction and uploaded résumé. Differences versus the former live seed site also included current activity wording, LinkedIn, experience role, photo caption removal, and the GitHub calendar.

## Cause and changes

The former live site matched the repository seed content. `npm run build` generates the seed fallback without the admin publisher's GitHub snapshot fetch. The published admin release already contained 329 contributions across 370 daily cells, fetched at `2026-10-30T06:21:29.655Z`; no calendar implementation change was needed.

`scripts/deploy-vercel.mjs` now explicitly sets static deployment overrides (`framework: null`, empty build/install commands, `outputDirectory: "."`) so the release folder is served directly even though project Git-build settings use `dist`. Existing trailing-slash, HTML extension, JFIF and MJS behavior is preserved. Added `--skip-domain` for production verification before promotion, release-ID deployment metadata, and child-process launch error handling. README documents the workflow.

Disconnected `migsrvr/Rivera-Miggy-Portfolio` from this Vercel project using `vercel git disconnect --project miggy-rivera --scope hyakkimaru0123-7781s-projects --yes`. Confirmed the project API has no Git link. The repository itself was not modified remotely. Future GitHub pushes cannot overwrite admin releases.

## Verification

- Script syntax, focused GitHub parser/rendering tests, and changed-script whitespace checks passed.
- Uploaded with `node scripts/deploy-vercel.mjs --skip-domain`. All seven pages and 44 referenced assets matched the release by SHA-256 before promotion. Verified uploaded résumé PDF and module/JFIF content types.
- Promoted the verified production deployment with `vercel promote <deployment-url> --yes`. The same seven pages and 44 assets matched on the public www domain afterward.
- Live Chromium checks passed at 1440, 390, and 320px: visible contribution calendar, 370 cells, 329 total, résumé and LinkedIn links, no page errors or horizontal overflow. Desktop and mobile screenshots were inspected.
- Ignored verification helpers/reports: `.local/vercel-release-check.mjs`, `.local/vercel-sync/`, `.local/vercel-sync-browser.cjs`; browser evidence: `output/vercel-sync/`.
- Vercel CLI authenticated requests must run with the staging folder as the actual working directory. In this CLI version, passing `--cwd` to `vercel curl` was forwarded to curl and failed; the helper instead sets subprocess `cwd`. Deployment protection remains enabled.

## Future updates

Publish locally in admin, then explicitly deploy the active release. Use `npm run deploy -- --skip-domain`, verify the returned deployment, and promote it with `vercel promote <deployment-url> --yes`. Contributions refresh during local preview/publication and remain a fixed snapshot in the deployed release. Automatic deployment from admin is not implemented. Do not use a repository seed build to sync admin content. Private originals, credentials, owner backend, and unpublished draft data were not uploaded.
