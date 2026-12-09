# Chatbot UI refinement — released

The owner requested a more refined UI after the Groq integration. The update is live at https://www.miggyrivera.tech .

## Changes

- `src/render.mjs`: monogram header, concise subtitle, icon close control, editorial welcome state and three descriptive starter prompts. Prompts leave the conversation area after the first question. The composer uses an accessible multiline textarea and a clear arrow send button; the Groq disclosure remains visible.
- `src/styles.css`: 440px desktop panel, restrained corners and shadow, quieter separators, distinct visitor messages, unboxed assistant replies and compact source links. The footer stays visible while messages scroll. A compact welcome fits short phone screens; mobile input stays at 16px to avoid focus zoom. Loading feedback appears only while a real request is pending. Existing reduced-motion rules cover the entrance/spinner animations.
- `src/client.mjs`: textarea auto-growth, Enter to send, Shift+Enter for newlines and IME composition handling. Message newlines are preserved using safe text rendering. Starter prompts and retry return focus to the composer immediately; completed asynchronous requests do not steal focus from links or other controls.
- `DESIGN.md`: documents the refined component and its interaction behavior. The implementation plan is `docs/superpowers/plans/2026-11-03-chatbot-ui-refinement.md`.

The Groq API, provider credentials, grounding, rate limits and conversation contract are unchanged.

## Release

- Final local release: `a17707a5-cf95-4dec-9cd4-84d6af186500`.
- Promoted deployment: `dpl_Fav8ek6mxCHMxhfWJfRryRU8jDR9`.
- Deployment URL: https://miggy-rivera-kow8iyytk-hyakkimaru0123-7781s-projects.vercel.app .
- Previous production release: `661452c2-87ee-454b-a4a7-10e4634f23a4`.
- Previous production deployment: `dpl_DAsBGic9wpQyxYJQSUKJ9xjVWLZa`.
- Intermediate UI release `17ed31f0-d569-4719-bd9d-56804d1dea34` and its candidate were not promoted; the final release adds the focus adjustment.

Publication cloned the existing published snapshot. Database drafts and snapshot equality were checked before/after activation. All 18 final HTML pages matched the visually checked isolated preview. Discovery/ownership files were preserved, and the GitHub calendar retains 329 contributions across 370 cells. Unrelated working-tree changes were preserved. No commit or repository push was made.

## Checks

- Existing full regression suite: 98 tests passed. Focused guide/content checks: 14 passed. Syntax check: 57 modules, with an additional client syntax check after the final focus adjustment. Whitespace check passed.
- Build: 18 pages, 46 local asset references.
- Controlled browser checks: welcome, conversation, real pending status, provider error/retry, long-answer scrolling, multiline auto-growth, Shift+Enter, IME composition, empty submit, prompt focus, Escape/opener restoration, history reopening and mobile-menu launch. No JavaScript errors.
- Layout checks at 1440×1000, 390×844, 320×568 and 390×480: no horizontal overflow; composer remains within the viewport. Screenshots were visually inspected with entrance animations disabled for stable capture.
- Candidate verification checked all 18 pages and 58 referenced/discovery/verification files; the final candidate's page/CSS/client bytes were verified again after the focus fix.
- Live verification: all 18 pages and 58 files match the final release. Real Groq replies correctly answered Mediseena's tools and a follow-up about the role. Mobile layouts and menu/keyboard behavior passed with no browser errors.
- IndexNow: HTTP 200 for 18 URLs after promotion.

Ignored evidence: `.local/chat-ui/preview-browser.json`, `.local/chat-ui/live-browser.json`, `.local/chat-ui/screenshots/`, and `.local/chat-ui-final/` for release backups and hosted reports. Physical iOS/Android keyboards were not exercised; desktop browser checks cover textarea composition and short viewport layouts. Existing Groq quota and localhost/Preview credential setup limitations from the [Groq handoff](2026-11-03-groq-portfolio-guide.md) still apply.
