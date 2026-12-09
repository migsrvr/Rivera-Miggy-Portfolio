# SEO/GEO production release — November 3, 2026

Subsequent file-only release: [Google ownership verification file](2026-11-03-google-site-verification.md). It preserves all SEO release files and adds the owner's verification file; that handoff records the current deployment IDs.

The owner explicitly authorized releasing the verified SEO/GEO version to Vercel. This supersedes the implementation-only boundary in the earlier November 3 handoff for this release and its post-promotion IndexNow notification.

## Release mapping

- New admin release: `0b164130-a69f-47b8-a9a7-44580fbbf970`, published locally at `2026-11-03T02:53:12.923Z`.
- Previous admin release: `5a8a9dbf-4359-4ee1-83c5-f062bfdd5c22`.
- New Vercel deployment: `dpl_7oAptdfV8kjvpzUSF6aGkqfsuoKe`, https://miggy-rivera-tf89t8h8s-hyakkimaru0123-7781s-projects.vercel.app.
- Previous deployment for rollback: `dpl_35VVr43CMyRnH25Pr8W2pyYiH1PV`, https://miggy-rivera-kuimtp6ex-hyakkimaru0123-7781s-projects.vercel.app.

## Content preservation and staging

The local admin server was stopped, so it was started on its configured port after confirming the port was unused. Created the new database release from the previous published snapshot rather than the current editable draft. Rendered it with current templates and its new creation timestamp. All 18 HTML pages matched the isolated, audited admin build exactly. Snapshot and saved-draft equality checks passed before and after activation. Activated through the authenticated admin endpoint so the running server and on-disk pointer agree. The 370-cell GitHub calendar retains its 329 contributions and original capture date.

Uploaded with `node scripts/deploy-vercel.mjs --skip-domain`. IndexNow was correctly skipped pending promotion. All 18 candidate HTML pages and 56 referenced/discovery files matched the release by SHA-256 before promotion. Promoted the verified deployment with `vercel promote <deployment-url> --yes`.

## Final production verification

- Public site: https://www.miggyrivera.tech/. The apex redirects with HTTP 308 to www.
- All 18 public pages and 56 public/discovery files match the release byte-for-byte. Sitemap membership, self-referencing canonicals, JSON-LD parsing, one h1 per page, and the 329-contribution calendar passed. Text, module, font, PDF, manifest, and OpenSearch content types passed. Public responses do not carry noindex headers. Retired Gallery and individual Experience URLs still return 404.
- The social image returns HTTP 200, `image/png`, and `Cache-Control: public, max-age=0, must-revalidate`.
- Live Chromium checks passed on all 18 routes at 1440, 390, and 320px. Search filtering, contribution cells, optimized photo selection, no horizontal overflow, and zero browser page errors were verified. Live Home and Search screenshots were inspected.
- Ran `node scripts/indexnow.mjs --release 0b164130-a69f-47b8-a9a7-44580fbbf970` only after promotion and live verification. After validating the canonical sitemap and key, IndexNow returned **HTTP 202 for 18 URLs**. This is acceptance for processing, not proof of completed indexing or rankings.
- Saved draft edits remain unchanged; the new release snapshot equals the previous published snapshot. Only the templates, public assets, discovery output, and release timestamp changed. No GitHub repository/profile or LinkedIn edits were performed; existing Git auto-deployment remains disconnected.

Google Search Console/Bing ownership verification and sitemap submission remain owner-pending. The live sitemap is https://www.miggyrivera.tech/sitemap.xml. Profile backlinks, Brave submissions, external share previews, and ongoing production field measurements remain follow-up work.

Ignored rollback snapshot, operation state, verification reports, and helpers are under `.local/seo-release/`, `.local/seo-publish-release.mjs`, `.local/seo-verify-hosted.mjs`, and `.local/seo-live-browser.cjs`. No private originals, credentials, admin/backend code, or saved draft data were included in the public upload.
