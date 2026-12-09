# Live portfolio guide functionality audit — November 3, 2026

Owner requested a functionality check of the portfolio's “AI.” Audited https://www.miggyrivera.tech/ and the current release `8941addf-226d-4020-a452-bb1f7df5dd55`. This was a review: no application source changes or deployments were performed.

## Architecture and scope

The guide runs `answerQuestion(question, publishedContent)` in the browser using ordered keyword/substring rules. It is not connected to an LLM or external AI endpoint and does not pass conversation history into the answer function. This matches the architecture documented in README. Live assistant.mjs and client.mjs matched the current published release byte-for-byte.

Exercised 25 questions through the live chat, tested desktop and 390/320px mobile controls, followed a real project answer link, and repeated guide interactions on Projects, Experience, Credentials, Links, and Search. Also checked all nine exact project titles against the published guide payload and locally identical answer module.

## Passed

- Opening the chat, initial focus, empty/whitespace send protection, Enter submission, Send, suggestion buttons, cleared input, disabled Send after submission, Escape/Close, focus restoration, and history retention across closing/reopening.
- Mobile launcher, menu-to-chat transition, correct focus after Escape, and no horizontal page overflow at 390/320px. Desktop/mobile screenshots were inspected.
- Exact project-name questions return the correct detail-page routes for all nine projects. A live Mediseena answer link opened the correct page.
- Explicit experience, certifications, leadership, hackathons, organizations, contact, GitHub, and LinkedIn prompts return their expected categories/links. Email and uploaded résumé links are present. Sample hackathon content retains its illustrative qualification.
- Weather/salary questions return the portfolio-only fallback. An HTML event-handler payload remained text and did not execute.
- Zero browser page errors and zero observed XHR/fetch/WebSocket requests during chat interactions. Chat requests were processed locally.
- Existing focused tests passed: `node --test tests/annotations.test.mjs tests/content.test.mjs` (both files).

## Answer-quality findings

All are reproducible matching/completeness limitations; the information exists in the published content.

| Prompt | Actual response | Expected improvement |
| --- | --- | --- |
| Where have you worked? | Unsupported-question fallback | Recognize worked/work-history variants and return experience |
| What are your skills? | Generic nine-project list | Return actual skills/technology facts (23 technologies available) |
| What technologies do you use? | Unsupported-question fallback | Recognize technology/tech-stack intent |
| What tools did you use for Mediseena? | Generic Mediseena purpose/contribution | Include its React, Supabase, Google Gemini, Tesseract.js, and Vercel tools |
| What is your role in Mediseena? | Generic Mediseena purpose/contribution | Answer the supplied Project Manager / Full Stack Developer role explicitly |
| Give me the GitHub repository for Mediseena | Project summary and internal detail link | Return the supplied repository link directly |
| How do I contact you about an internship? | Entire experience list | Prioritize contact intent over the incidental internship keyword |
| What stack did you use? following a project question | Generic project list | Contextual follow-ups are not supported by the current stateless matcher |

Root causes are in `src/assistant.mjs`: the generic project match precedes field-specific intent; experience keywords precede contact; skills/stack/tools share the generic project-list branch; worked/technology variants are absent. The browser stores visible history but the answer function receives no dialogue context.

## Follow-up

For the existing guide, prioritize explicit contact/repository/role/tools intents, common experience/technology variants, and direct tests for the reproduced prompts. Conversation memory or a true model-backed assistant would require a separately scoped design decision; this audit did not add one.

Ignored evidence: `.local/guide-audit/report.json`, `semantic-checks.json`, and desktop/mobile screenshots. Audit helper: `.local/guide-functionality-audit.cjs`.
