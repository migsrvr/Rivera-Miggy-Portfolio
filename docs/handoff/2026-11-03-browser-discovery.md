# Safari, Brave, and Edge discovery — November 3, 2026

Owner requested continuing search discovery after reporting Google setup complete and requesting Bing indexing. Current deployment and release remain those in the [Bing verification handoff](2026-11-03-bing-site-verification.md); no application changes or deployments were required for this step.

## Checked live access

The homepage, robots.txt, and sitemap.xml all returned HTTP 200 under Applebot, Googlebot, bingbot, and Bravebot user-agent request headers. The homepage had its canonical www URL and neither an HTML noindex directive nor an X-Robots-Tag noindex header. The sitemap listed 18 public URLs. Robots rules allow public crawling and exclude owner paths. These are access/rules checks, not requests from verified crawler IPs and not evidence of actual crawling or index inclusion.

## Safari and Apple

[Apple's documentation](https://support.apple.com/en-us/119829) describes Applebot powering discovery across Spotlight, Siri, and Safari. The live site explicitly allows Applebot. Applebot-Extended controls training usage separately and does not crawl; it is not a substitute for allowing Applebot. Apple documents crawler and indexing controls rather than an HTML ownership-file workflow on that page. Native Safari/Reader visual testing was not performed on Apple hardware.

[Safari search settings](https://support.apple.com/en-ie/guide/safari/sfria1042d31/mac) allow users to choose a search engine. Existing Google/Bing submissions apply when users select those engines; browser identity alone does not identify which web search index is used.

## Edge

[Microsoft documents Bing and configurable search providers in Edge](https://support.microsoft.com/en-us/edge/change-your-default-search-engine-in-microsoft-edge). The owner's Bing setup/submission is the relevant route for Bing-powered Edge searches. There is no additional Edge-specific ownership file in this workflow. Actual Bing indexing was not independently queried.

## Brave submissions

Used the [official Brave URL submission form](https://search.brave.com/submit-url) in JavaScript-enabled Chromium. Each URL displayed `Submitted`, `Success`, and `Thank you for your submission.`:

- https://www.miggyrivera.tech/
- https://www.miggyrivera.tech/projects/
- https://www.miggyrivera.tech/links/

No human-verification challenge appeared or was attempted. Submission records store the displayed acknowledgement; no specific HTTP acceptance code is claimed. These are crawl/re-fetch requests, not confirmation of indexed results.

[Brave's crawler documentation](https://search.brave.com/help/brave-search-crawler) says its crawler does not advertise a differentiated user agent and depends on Googlebot crawlability. The Googlebot check is therefore relevant; the existing explicit Bravebot rule is supplemental, not proof of identifying Brave's real crawler.

Ignored evidence: `.local/browser-discovery/crawler-checks.json`, `brave-form.json`, `brave-submissions.json`, and screenshots in that folder. Helpers: `.local/brave-submit-inspect.cjs` and `.local/brave-submit.cjs`. The submit helper skips URLs with an existing success acknowledgement to avoid duplicate requests.

## Remaining progress

Crawler readiness and the planned three Brave submissions are complete. Monitor actual Google/Bing crawl/index reports and eventual Brave/Apple inclusion. Profile backlinks, native Safari Reader verification, external share previews, and production field metrics remain separate follow-up work. No visibility, ranking, or AI-citation improvement is claimed as measured.
