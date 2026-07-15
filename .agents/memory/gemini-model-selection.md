---
name: Gemini model selection
description: Google Gemini model name availability is inconsistent per API key; always probe rather than trusting a hardcoded model name.
---

When wiring up `@google/genai`, do not assume a specific model name (e.g. a
dated `gemini-2.5-flash`, `gemini-2.0-flash`, `gemini-1.5-flash`,
`gemini-2.5-flash-lite`) will work for a given `GEMINI_API_KEY`. In practice
these can all fail with 404 ("model not found" or "no longer available to new
users") even though they appear in current docs.

**Why:** Google rolls out/deprecates model availability per API key cohort,
independent of published docs. A key created later may only have access to
alias models.

**How to apply:** Before committing to a model name in code, write a small
throwaway script that calls the model with a trivial prompt for each
candidate and see which succeeds. The alias `gemini-flash-latest` has been
observed to work reliably when dated model names 404 — try it as a fallback
probe target if others fail. Use both `AI_MODELS.vision` and `AI_MODELS.text`
consistently once you find a working name; don't mix a working name for one
capability with an unverified one for another.
