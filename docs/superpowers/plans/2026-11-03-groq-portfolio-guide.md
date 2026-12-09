# Groq portfolio guide

The owner requested real AI and selected Groq on 2026-11-03. This replaces the earlier rule-based-only scope. Keep the configured Codex model and work directly under the owner's newer working agreements; the inherited Gemini/Muse workflow is unavailable and conflicts with those agreements.

Implement a same-origin, server-only `/api/guide/` endpoint for Vercel and the local Fastify server. Use Groq's production `openai/gpt-oss-20b` model with strict structured output. Ground answers in an explicit allowlist of facts and links from the active published release; never upload drafts, private assets, database credentials, or admin relationships. Maintain up to three completed conversation turns in browser memory. The service does not persist conversations. Disclose that questions go to Groq and AI answers can be wrong.

Validate request size, roles, history, origin, output, and links. Add timeouts, loading status, retry, duplicate-submit prevention, and an IP rate limit. Deploy a distributed Vercel firewall rule for this endpoint; local limits are only an additional per-process safeguard. Keep the key solely in server environment variables.

1. Add focused failing tests for grounding, history validation, provider failures, untrusted output/links, origin/method checks, and rate limiting.
2. Implement shared Groq runtime, hosted handler, and local adapter. Add browser loading, errors/retry and follow-up history while retaining dialog accessibility.
3. Stage public files separately from function source. Package grounding from the immutable published HTML so deployments cannot accidentally use seed content or drafts.
4. Render a new release from the existing published snapshot, preserving all admin drafts, assets, GitHub activity, SEO files and ownership verification. Run tests, build and syntax checks.
5. Deploy an unpromoted production candidate with runtime secrets, verify real answers/follow-ups and browser behavior, then promote the verified candidate. Record release/deployment identifiers and remaining limitations in a project handoff.

References: https://console.groq.com/docs/structured-outputs , https://console.groq.com/docs/models , https://vercel.com/docs/functions/runtimes/node-js , https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting .
