# SEO/GEO continuation — November 3, 2026

Subsequent authorized production release: [November 3 SEO/GEO release](2026-11-03-seo-geo-release.md). The implementation-only boundary and earlier active-release ID below describe the state before that deployment.

## Delivery boundary

The owner approved finishing the local implementation and validation. No new admin release was published, no release was activated, no Vercel deployment or promotion was made, and no real IndexNow request was sent. The active release remains `5a8a9dbf-4359-4ee1-83c5-f062bfdd5c22`. Google Search Console and Bing Webmaster Tools were last confirmed not yet verified by the owner. Source changes and newly generated public assets remain uncommitted alongside earlier work.

## Local implementation

- Public routes derive from one route list: seven reading pages, Links, Search, and one detail route per visible project (18 routes for the current nine-project snapshot).
- Production output includes robots, sitemap, llms/llms-full, OpenSearch XML, manifest, and the public IndexNow key. Reused builds retire obsolete project pages. Previews remove all six discovery files and the key, omit discovery links, and carry HTML noindex/nofollow plus the existing authenticated-server protections. Production canonicals are retained without private preview paths.
- JSON-LD describes the person/site, appropriate page types, project source code, breadcrumbs, visible FAQ answers, and non-sample credentials with actual public evidence. Uploaded credential documents use absolute public URLs; expiration dates are included only when unambiguous. No graduation or employment facts are inferred. Agent-facing prose retains sample qualifications. FAQ schema does not imply eligibility for Google's retired FAQ rich-result feature.
- Native Links/Search utility links are available in desktop and mobile shells; the four main navigation destinations remain unchanged. Project pages use article wrappers and three-level breadcrumbs. Search supports query filtering and truthful empty-results text; long result links wrap on mobile.
- Sitemap timestamps use release creation time. Rendering preserves input content. Legacy public JFIF logos map to PNG copies in output; originals/admin references remain intact.
- The existing stage photo has responsive 640/1033 JPEG copies (36,897/64,937 bytes versus the original 593,067-byte PNG). Existing fonts have WOFF2 copies (about 96 KB combined versus 282 KB of TTF). Original assets and typography are preserved; preloads and font-display swap remain enabled.
- Stable image URLs revalidate instead of using immutable year-long caching. Existing JFIF content-type compatibility remains for older releases.
- IndexNow skips previews and unpromoted `--skip-domain` deployments, validates canonical origin and local key, and checks the canonical live sitemap/key before POST. File, network, mismatch, and API errors produce warnings without failing deployment. The explicit notification interface is `node scripts/indexnow.mjs --release <release-uuid>` after a future promotion.

## Verification

- `npm test`: all 16 test files passed. New coverage includes preview cleanup, sample/evidence handling, utility navigation/source-code schema, release timestamp propagation, normalized assets, staged notification suppression, live sitemap/key mismatches, and nonfatal notification failures. IndexNow tests use mocked network responses only.
- `npm run check`: 52 JavaScript modules passed syntax checks.
- `npm run build`: 18 pages, 46 local asset references verified. A Windows path-casing sandbox restriction on cleaning dist required rerunning this artifact-only build with escalation; it passed.
- The real published database snapshot was read inside `BEGIN READ ONLY` and rendered into `.local/seo-validation/admin`, using only approved public assets. Draft, input snapshot, and active pointer equality checks passed; all 370 calendar cells and 329 contributions remained present. No publisher activation or initialization against the real release state was performed.
- XML parsing validated sitemap and OpenSearch. All 18 unique sitemap URLs matched page canonicals; every JSON-LD block parsed, and the manifest passed structural checks.
- Chromium verified all 18 admin-snapshot pages at 1440, 390, and 320px: one h1 per page, utility links, working Search/empty state, calendar preservation, responsive photo selection, no horizontal overflow, and no page errors.
- Final mobile Lighthouse scores: Home **Performance 97 / SEO 100**; `/projects/aws-website/` **100 / 100**; `/search/` **100 / 100**. Homepage performance improved from 76 to 87 with the responsive photo, then to 97 with WOFF2 fonts. These are local lab measurements on the isolated admin snapshot, not production field Core Web Vitals. Other diagnostic suggestions remain, but all three pages meet the agreed score targets.
- Responsive screenshots were visually inspected. Invalid release CLI input returns usage with exit status 1 without contacting IndexNow. Whitespace checks passed with the repository's existing CRLF endings accounted for.

Ignored helpers and evidence are in `.local/seo-validation/`, `.local/seo-browser-audit.mjs`, and `.local/seo-validate-admin.mjs`. Audit tools are isolated under `.local/seo-tools/`; root dependency manifests/lockfiles were not changed.

## Production and owner follow-up

The prior live check found the older site: new routes and discovery endpoints returned 404, with no new JSON-LD or OG image metadata. This implementation has not changed that deployment. The former working Vercel deployment remains documented in the October 30 release-sync handoff.

Before future distribution: verify Google Search Console and Bing accounts; obtain approval for a new published release/deployment; deploy with `--skip-domain`, verify, and promote. Run the explicit IndexNow notification command only after the canonical domain serves the release. Then submit the sitemap/request indexing in the owner accounts. GitHub/LinkedIn/Credly backlinks, repository homepage edits, Brave URL submissions, native Safari Reader checks, real shared-link previews, and production field measurements remain owner/external follow-up. No search-result counts, account statistics, backlinks, or ranking/AI-citation improvements are claimed as verified.
