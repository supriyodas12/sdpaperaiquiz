# Supriyo AI Quiz

An Expo (React Native) mobile app that turns photographed pages, PDFs, or pasted text (Bangla/English) into an AI-generated multiple-choice quiz, with history, bookmarking, and retry-wrong-questions support.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000), used by the app for OCR + quiz generation
- `pnpm --filter @workspace/supriyo-ai-quiz run dev` — run the Expo dev server (workflow: `artifacts/supriyo-ai-quiz: expo`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec after editing `lib/api-spec/openapi.yaml`
- Required secret: `GEMINI_API_KEY` — Google Gemini API key used by the api-server for OCR and quiz generation

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile app: Expo (React Native), Expo Router (Stack-only navigation, no tabs), React Context for state (Theme, Language, Settings, QuizLibrary, QuizSession)
- Local persistence: AsyncStorage (quiz history, bookmarks, theme/language/AI-provider settings) — no backend accounts
- API: Express 5, calls Google Gemini (`@google/genai`) for OCR (`/ai/ocr`) and quiz generation (`/ai/quiz`)
- API codegen: Orval (from OpenAPI spec) → Zod schemas (`@workspace/api-zod`) + React Query hooks (`@workspace/api-client-react`)
- DB: PostgreSQL + Drizzle ORM (not currently used by this app — no persisted server-side data yet)

## Where things live

- `artifacts/supriyo-ai-quiz/app/` — Expo Router screens (home, paste-text, processing, review, generating, quiz, result, review-answers, history, bookmarks, settings, menu, info/[slug])
- `artifacts/supriyo-ai-quiz/contexts/` — ThemeContext, LanguageContext (en/bn), SettingsContext (AI provider), QuizLibraryContext (history+bookmarks), QuizSessionContext (ephemeral in-flight OCR/quiz state)
- `artifacts/supriyo-ai-quiz/constants/colors.ts` — dark (default) + light design tokens
- `artifacts/api-server/src/lib/ai.ts` — Gemini client, model config, response schemas
- `artifacts/api-server/src/routes/ai/` — `/ai/ocr` and `/ai/quiz` route handlers
- `lib/api-spec/openapi.yaml` — source of truth for the OCR/quiz API contract

## Architecture decisions

- AI provider is Google Gemini (free tier), not OpenAI — user has no budget for OpenAI. Settings screen shows other providers as "coming soon" placeholders.
- OCR and quiz generation both live in the shared `api-server` artifact (not client-only) because they need a server-held LLM key — an explicit exception to "Expo apps are frontend-only".
- Navigation is Stack-only (no tab bar); all screens use a custom `ScreenHeader` with `headerShown: false` globally for full design control.
- Large in-flight objects (extracted text, generated questions, quiz answers) are passed between screens via `QuizSessionContext`, not router params, since they're too large/complex for URL params.

## Product

- Home: scan with camera, upload image/PDF, or paste text to start a quiz; quick stats (quiz count, avg accuracy, bookmarks) and shortcuts to history/bookmarks/settings.
- OCR review: AI-extracted text is editable before generating a quiz; user picks question count (up to 100) and difficulty.
- Quiz: one question at a time with instant right/wrong feedback, explanation, progress bar, and elapsed timer.
- Result: score/accuracy/time with options to retry wrong questions, retry the whole quiz, review all answers, or bookmark tricky questions.
- History and Bookmarks screens persist across sessions (device-local only, via AsyncStorage).
- Settings: dark/light/system theme, English/Bangla language, AI provider selection (only Gemini functional today).

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- `expo-file-system` v19 dropped `readAsStringAsync`/`EncodingType` in favor of `new FileSystem.File(uri).base64()` for reading a picked file as base64.
- Gemini model availability is key-dependent — see the `gemini-model-selection` memory note before assuming a specific Gemini model name works.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
