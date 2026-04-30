You are an expert Next.js developer. Create a complete, minimal hackathon scaffold for a "Break the Paywall" hackathon where participants build free alternatives to paid tools (examples: calorie tracker, PDF extractor, CV analyser, grammar checker). The scaffold deploys on Vercel and uses the Anthropic Claude API as its AI backend.

After generating all files, run `npm install` followed by `npm run build` and fix any errors you find. Then bake a workshop-distributable `node_modules` tarball at the scaffold root:

```
tar -czf node_modules.tar.gz node_modules
```

Commit `node_modules.tar.gz` to the scaffold so participants can extract it instead of running `npm install` (avoids 20 simultaneous registry hits over shared workshop wifi). The extract step belongs in the participant build recipe (`CLAUDE.md`), not here.

## Stack (pin these versions exactly)

- Next.js 14.2.x (App Router) — use `next.config.js`, NOT `next.config.ts` (TS config files are only stable in Next 15)
- TypeScript 5.x
- Tailwind CSS 3.4.x (NOT v4 — v4 has a different config and PostCSS setup)
- Vercel AI SDK: `ai@^3.4.0` with `@ai-sdk/anthropic@^0.0.50`
- React 18.x

Use the model string `claude-haiku-4-5-20251001` for all Claude API calls. Do not substitute another model.

## File structure (create exactly this)

```
scaffold/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   └── api/
│       └── claude/
│           └── route.ts
├── components/
│   └── ToolShell.tsx
├── lib/
│   └── claude.ts
├── public/
│   └── .gitkeep
├── .env.example
├── .gitignore
├── next.config.js
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
├── README.md
├── PARTICIPANT_GUIDE.md
└── package.json
```

## File-by-file requirements

### `app/api/claude/route.ts`

- POST route handler accepting `{ prompt: string, systemPrompt?: string }` in the request body
- Add `export const runtime = 'nodejs'` explicitly so streaming works reliably on Vercel
- Uses the Vercel AI SDK with the Anthropic provider to call `claude-haiku-4-5-20251001`
- Reads the API key from `process.env.ANTHROPIC_API_KEY`
- Streams the response back using `streamText` and `toDataStreamResponse()` (AI SDK v3 API)
- Wraps the call in try/catch and returns `NextResponse.json({ error: ... }, { status: 500 })` on failure
- Validates the request body and returns a 400 if `prompt` is missing
- Comment block at the top explaining how participants call this route from their tool pages

### `lib/claude.ts`

- Export `callClaude(prompt: string, systemPrompt?: string): Promise<string>` — calls `/api/claude`, awaits the full stream, returns the concatenated text
- Export `streamClaude(prompt: string, systemPrompt?: string, onChunk: (chunk: string) => void): Promise<void>` — streams chunks and invokes `onChunk` incrementally as text arrives
- Both functions throw on non-2xx responses with a readable error message
- Comments explaining when to use each (callClaude for one-shot results, streamClaude for live UI updates)
- Use the AI SDK's stream-reading helpers; do NOT hand-roll SSE parsing

### `components/ToolShell.tsx`

- Reusable wrapper used by every tool page
- Props: `title: string`, `description: string`, `children: React.ReactNode`
- Clean, minimal UI: header showing tool title + description, content area, subtle footer reading "Built at Break the Paywall Hackathon"
- Tailwind only — no external component libraries, no inline styles, no CSS modules
- Server component (no `'use client'` needed)

### `app/page.tsx`

- Must start with `'use client'` directive (uses state and streaming hooks)
- Comment block at the top: `// EXAMPLE TOOL — clone this file into /app/your-tool-name/page.tsx and modify the system prompt and UI to build your own tool`
- A working text-summariser: textarea for input, "Summarise" button, output area that streams Claude's reply in real time
- Wraps content in `<ToolShell>`
- Uses `streamClaude` from `lib/claude.ts`
- Loading state while streaming; disable the button during the request
- Error state surfaced to the UI (not just `console.error`) — show a red message box if the request fails
- System prompt: instruct Claude to summarise input in exactly 3 bullet points

### `app/layout.tsx`

- Standard root layout, imports `./globals.css`
- Loads Inter via `next/font/google`
- Minimal top nav with the hackathon name "Break the Paywall"
- Sets `<html lang="en">` and sensible metadata (title, description)

### `app/globals.css`

Exactly:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### `tailwind.config.ts`

- Tailwind v3 config with `content` array covering `./app/**/*.{ts,tsx}` and `./components/**/*.{ts,tsx}`
- Extend theme to register the Inter font from the layout

### `postcss.config.js`

- Standard Tailwind v3 PostCSS config (`tailwindcss` and `autoprefixer` plugins)

### `next.config.js`

- Minimal CommonJS config, no unnecessary options

### `.env.example`

```
ANTHROPIC_API_KEY=your_api_key_here
```

### `.gitignore`

- Standard Next.js gitignore including `.env*.local` and `.env.local`

### `package.json`

Pin these versions:
- `next`: `^14.2.0`
- `react`: `^18.3.0`, `react-dom`: `^18.3.0`
- `ai`: `^3.4.0`
- `@ai-sdk/anthropic`: `^0.0.50`
- `typescript`: `^5.4.0`
- `@types/react`: `^18.3.0`, `@types/react-dom`: `^18.3.0`, `@types/node`: `^20.0.0`
- `tailwindcss`: `^3.4.0`, `postcss`: `^8.4.0`, `autoprefixer`: `^10.4.0`
- `eslint`: `^8.57.0`, `eslint-config-next`: `^14.2.0`

Scripts: `dev`, `build`, `start`, `lint`.

### `tsconfig.json`

Standard Next.js 14 strict TypeScript config with the `@/*` path alias mapping to the project root.

## README.md

- One-paragraph description of the scaffold
- Setup: clone → `npm install` → copy `.env.example` to `.env.local` → add API key → `npm run dev`
- "How to build your tool" section: copy `app/page.tsx` to `app/your-tool/page.tsx`, change the system prompt, change the UI, done
- Vercel deployment: connect GitHub repo → add `ANTHROPIC_API_KEY` env var in Vercel dashboard → deploy
- A short "Cost & safety" note warning participants that their API key will be charged for every request and that they should not commit `.env.local` or expose the key in client-side code

## PARTICIPANT_GUIDE.md

- The files participants will actually touch: their tool's `page.tsx`, optionally `lib/claude.ts` for custom logic
- Three example system prompts they can copy:
  1. Calorie estimator from a food description
  2. PDF text extractor summary
  3. CV bullet point improver
- Tip: keep the system prompt focused and specific — Claude performs better with a clear task definition

## Code quality requirements

- All TypeScript, strict mode, no `any` types
- Every file starts with a one-line comment describing what it does
- Tailwind only for styling — no inline styles, no CSS modules
- No unnecessary dependencies
- Code should be readable by a beginner — prefer clarity over cleverness
- Generate every file in full. Do not truncate or summarise.

## Final step

After all files are written, run `npm install` and then `npm run build`. If either fails, fix the errors and rebuild until both succeed. Report back with the final status.
