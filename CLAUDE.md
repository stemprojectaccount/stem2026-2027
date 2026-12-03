# SmartStudy — project map (read this first, then open only the files you need)

Learning app for Vietnamese lower-secondary students (THCS, grades 6–9). Entered in the KHKT school round 2026–2027.
Not a git repo. The user talks in Vietnamese, so reply in Vietnamese.

## Rules
- Scope is THCS (cấp 2) only. No pixel art: mascots and icons use the logo's soft 3D style.
- Never read, print, copy or publish `api-keys.env` or `api-keys/` (secrets). `scripts/export-web-source.cjs` already excludes them.
- Do NOT read or search these: generated, copies or archives (also listed in `.ignore` and denied in `.claude/settings.json`):
  - `node_modules/`, `dist/`, `release/`, `build/`, `dist-android/`, `downloads/`
  - `ai-studio-source/` (a generated copy of `src/` for Google AI Studio; rebuild it with `npm run export:web`, never edit it by hand)
  - `android/app/src/main/assets/public/`, `.aistudio/`
  - the user's own drafts: `công cụ tool/`, `các file tính năng , game mới mình làm/`, `skill/`, `master skill/`, `promt nhiệm vụ/`, `tool-data/`, `uploads/`
  - `ke-hoach/luu-tru-trao-doi/`: old agent-coordination notes (AGENT_SYNC, PHOI-HOP-CLAUDE, TRAO-DOI-*). Only open them if a code comment's contract is unclear.
- `src/App.tsx` (~340 KB) and `src/components/LessonReader.tsx` (~200 KB) are huge. Grep for the part you need and Read with offset/limit, never read the whole file.
- Don't emulate a viewport resize in the user's browser pane. Use headless puppeteer for screenshots.

## Stack
React 19, Vite, Tailwind v4, TypeScript. Express server `server.ts` (dev: `tsx server.ts`, port 3001), with routes in `src/server/*`.
AI uses Gemini via `ai.models.generateContent` (key pool: `src/server/aiPool.ts`). Firebase handles auth and Firestore (`src/firebase.ts`, `firestore.rules`).
Desktop is Electron (`desktop/`). Android is Capacitor (`android/`, `capacitor.config.json`, webDir `dist-android`).

## Where things live
- `src/App.tsx`: app shell, tabs (`localStorage eduquest_active_tab`), top bar, routing between features.
- `src/components/`: screens (Dashboard, QuizArena, LessonReader, GameHub, Shop, Profile, Parent*, StudyGate/StudyLock*, AIChatBot, AppDownloadPage…). `support/` holds the accessibility/support profile UI.
- `src/components/CustomMascots.tsx`: mascots. Images are in `public/mascots/`.
- `src/features/tools/ToolsHub.tsx`: tools hub. Sub-tools sit in subfolders (equation solver, grade calc, periodic table, unit converter, essay analyzer, formula book, share/QR, PDF→Word, translate…).
- `src/features/geomath/GeoMathBoard.tsx`: geometry board (Konva).
- `src/features/geomath/autodraw/`: "Vẽ từ đề bài". `parseVi.ts` turns Vietnamese text into a DSL (`dsl.ts`), `solve.ts` builds the construction, `hints.ts` writes the hints and drawing steps, `toBoard.ts` produces board objects, `AutoDrawPanel.tsx` is the UI, and `aiPrompt.ts` is the AI fallback prompt.
- `src/features/dictionary/`: dictionary (data in `public/dict/`, which is large, so don't grep it).
- `src/games/<name>/`: mini-games (`shared/` and `vfx/` are shared). `src/game/` holds the older game engine bits.
- `src/server/`:
  - `tools.ts` (AI tool routes, e.g. `/api/tools/geometry`)
  - `dictionary.ts`, `gameQuestions.ts`, `ocr.ts`, `shareStore.ts`, `aiPool.ts`
- `src/lib/`, `src/services/`, `src/hooks/`, `src/context/`, `src/data/`: helpers, API key manager, hooks, podcast context, static question/word banks.
- `src/index.css`: theme tokens and utilities.
- `scripts/`: build scripts. `ke-hoach/`: plans and Gemini image prompts (docs only).

## Palette (keep UI consistent)
- Palette 3 "Thân thiện & Dễ chịu" (since 1.6.33, the student's choice): menu/headings/text teal `#0f766e`, CTA `#0d9488`, dark teal `#134e4a`, accent sun yellow `#fbbf24` (badges, focus ring), backgrounds mint `#f0fdfa` + white, borders `#b2ebe2` / `#ccfbf1`. Text on white uses `#0f766e`, not `#0d9488` (3.7:1 fails AA). Tailwind blue/indigo/violet/purple/sky are remapped to this teal scale in `src/index.css`, and slate to a teal-tinted gray (since 1.6.34). Pre-change backup: `ke-hoach/sao-luu-mau-1.6.32/`.
- Utilities: `.ss-btn-grad` (gradient CTA), `.ss-grad-brand`, `.ss-grad-brand-br`. Don't use violet/indigo/purple.
- Top-bar icon buttons share one neutral glass style. Toggles use `data-toggle-badge` to opt out of the solid `aria-pressed` fill.

## Commands
- Type check: `npx tsc --noEmit -p .`
- Auto-draw regression (32 real THCS problems): `npm run check:autodraw`. Run it after any change in `autodraw/`, and add new problem types to it.
- Dev server: `.claude/launch.json` config "smartstudy-dev" (port 3001). Restart it after changing server routes.
- Desktop build: `npm run build:desktop` writes `release/SmartStudy-Setup-X.exe` and `-portable.exe` (staging goes to `build/`).
- Android build: `npm run build:android:release` writes `release/SmartStudy-X.apk` and `.aab`.
- Web source for AI Studio: `npm run export:web` refreshes `ai-studio-source/` and `release/SmartStudy-web-source.zip`. The user uploads it themselves.
- Download page: `npm run build:download-page` fills `release/download-site/` and `downloads/` (served at `/downloads`).
- Version bump, 2 places: `package.json` and `android/app/build.gradle` (versionCode +1, versionName). Then `npm run export:web` copies the version into `ai-studio-source/`.
- After a new build, offer to delete builds older than the last 2 in `release/`; ask the user first, never delete on your own.

## Testing tips
- Headless puppeteer: `await import("file:///.../node_modules/puppeteer/lib/puppeteer/puppeteer.js")`. Open http://localhost:3001, click "Vào học dạng Khách", then set `localStorage.eduquest_active_tab` to jump to a tab. Typical viewports are 1400×900 (desktop) and 390×844 (phone).
- Put test scripts in the session scratchpad, not the project. Use `.mts` for top-level await with tsx. Put Vietnamese text inside the script file, not in CLI args.
- `/api/tools/*` AI routes return 503 locally when there are no AI credits. The offline paths must still work.
