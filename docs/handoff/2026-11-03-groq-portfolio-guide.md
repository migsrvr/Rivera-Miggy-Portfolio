# Groq portfolio guide — released

The owner selected Groq and authorized replacing the rule-based guide with real AI. The live guide at https://www.miggyrivera.tech now calls Groq's `openai/gpt-oss-20b` through a server-only, same-origin `/api/guide/` function. No key is embedded in public files. The Production key is configured as a sensitive Vercel secret.

## Behavior and implementation

- `server/guide.mjs`: validates 500-character questions and up to three completed user/assistant turns; retrieves relevant facts from an explicit published-content allowlist; requests structured JSON from Groq; filters source links against published URLs. A 20-second upstream timeout, bounded output and safe errors prevent silent mock fallbacks. Relevant project context was reduced from 13,869 to approximately 1,812 characters after real tests exposed Groq token-quota pressure.
- `server/guide-http.mjs`: enforces same-origin JSON requests, a 12,000-byte body cap, no-store/noindex responses, method checks and a bounded process-local IP guard. No prompts or conversation bodies are persisted or logged by the app.
- `server/app.mjs` and `server/config.mjs`: provide the local endpoint using the active public release, without querying the database or reading admin drafts. Local credentials come from ignored `.env.local` or the server environment.
- `src/client.mjs`, `src/render.mjs`, `src/styles.css`: real loading status, short follow-up history in tab memory, clear errors/retry, duplicate-submit prevention, safe text rendering and Groq disclosure. Native dialog focus/Escape/mobile behavior is preserved. The legacy keyword helper remains for historical content tests but no longer answers live chat.
- `scripts/stage-vercel.mjs` and `scripts/deploy-vercel.mjs`: stage static release files under `public/` separately from function code. Hosted grounding is extracted from the immutable published HTML, never seed content or the current draft. No database/admin backend is deployed.
- Published Vercel WAF rule `rule_portfolio_ai_guide_rate_limit_RikZUT`: path starts with `/api/guide`, fixed window 10 requests per 60 seconds per IP. This is the distributed limit; the handler map is only an additional process-local guard.

## Release and preservation

- New local active release: `661452c2-87ee-454b-a4a7-10e4634f23a4`.
- Promoted Vercel deployment: `dpl_DAsBGic9wpQyxYJQSUKJ9xjVWLZa`.
- Deployment URL: https://miggy-rivera-13x2swl0c-hyakkimaru0123-7781s-projects.vercel.app .
- Previous release: `8941addf-226d-4020-a452-bb1f7df5dd55`.
- Previous production deployment: `dpl_DDqM6uckvWbceKhMrqdKMCvZx2A3`.

The new release was rendered from the previous published snapshot. Exact snapshot equality and unchanged database drafts were asserted before/after activation. Google and Bing ownership files, IndexNow key, robots, LLM discovery files, manifest and OpenSearch were preserved. The GitHub calendar still has 329 contributions across 370 cells. Ignored backups and detailed evidence are in `.local/groq-guide/`. Unrelated working-tree edits were preserved; no repository push or commit was performed.

## Verification

- Full affected suite: 98 tests passed. Focused retrieval/handler tests passed again after the final prompt and contact-context adjustment. Syntax check: 57 modules. Build: 18 pages and 46 local asset references.
- Hosted comparison: all 18 pages and 58 referenced/discovery/verification files matched the release bytes on the live domain. Apex redirect and retired route checks passed.
- Real Groq responses verified project role, tools, repository follow-up, experience, contact links and unrelated-question refusal. Browser verification on the promoted domain confirmed real Mediseena tools and a context-dependent role follow-up; loading, focus, Enter submission, Escape, history reopening and mobile menu behavior passed at desktop, 390px and 320px. No browser JavaScript errors.
- Mock browser checks separately exercised provider errors, retry without duplicate questions or failed turns in history, and HTML-like text escaping.
- `/guide/portfolio.mjs` returned 404 on the candidate. The function's API response had JSON content type, no-store and noindex.
- IndexNow returned HTTP 200 for all 18 promoted URLs.

## Remaining setup and limits

At final verification, the local `.env.local` visible in this workspace still contained no `GROQ_API_KEY`, despite the owner's save confirmations. The local server has the implementation but returns a clear configuration error until that key is actually saved and the server is restarted. The actual file is `C:\Users\Miggy\Documents\ChatGPT\Portfolio\.env.local`; preserve its database/session settings and add a separate `GROQ_API_KEY=...` line. `.env.example` documents the optional settings. Vercel prevents downloading the sensitive Production key; its temporary placeholder export was deleted and was never used.

Vercel Preview also has no Groq key yet. Add the same variable to Preview before expecting AI in preview-target deployments. Production is configured and verified.

Groq account token/request quotas still apply across visitors and can produce a temporary busy response; the UI offers retry. No plan upgrade or provider billing/spend-limit change was made. AI answers can be inaccurate; the UI discloses this. The prompt constrains availability claims, student leadership and remote-work descriptions, but generated prose should not be treated as independently verified biography. Follow-up memory is limited to three completed turns within the current page; navigating/reloading clears it. Groq receives questions and context under its own data policies; this app adds no conversation persistence.

Implementation plan: [2026-11-03-groq-portfolio-guide.md](../superpowers/plans/2026-11-03-groq-portfolio-guide.md). This supersedes the no-model findings in the earlier [guide audit](2026-11-03-portfolio-guide-audit.md).

Provider/runtime references: [Groq structured outputs](https://console.groq.com/docs/structured-outputs), [Groq models](https://console.groq.com/docs/models), [Vercel Node functions](https://vercel.com/docs/functions/runtimes/node-js), [Vercel WAF rate limits](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting).
