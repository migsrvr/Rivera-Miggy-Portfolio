# Chatbot UI refinement

The owner requested a more refined chatbot after the real Groq release. Work is scoped to the public chat renderer, its CSS and browser interaction code, plus the existing immutable-release publishing workflow. Keep the grayscale palette, Libre Caslon/Manrope fonts, public grounding, Groq endpoint and private credentials unchanged.

The current fixed suggestions and long footer crowd the conversation, especially on phones. Replace these with a quieter header, a welcome state containing starter prompts, distinct visitor messages, readable assistant replies and compact source links. Once a question is sent, the welcome state gives way to the conversation. A multiline composer supports Enter to send, Shift+Enter for a newline, and composition events. Keep a visible label for assistive technology, genuine pending feedback, retry, keyboard focus, Escape and opener restoration. Avoid the existing nested input outline.

Implement directly under the owner's current working agreements; the inherited Gemini/Muse model workflow remains superseded, as recorded in the Groq implementation plan. No additional agents are needed for these coupled files.

Validate with browser checks using controlled responses: empty/welcome, conversation, long messages and links, loading, failure/retry, multiline input, keyboard controls, no overflow at 1440/390/320px and short mobile heights. Inspect screenshots. Run the existing affected tests and syntax/build checks. Create a new immutable release from the current published snapshot, preserving drafts, activity and discovery/verification files; stage and verify before promoting, then smoke-test the real Groq conversation on the live domain. Record the outcome and release identifiers in a project handoff.
