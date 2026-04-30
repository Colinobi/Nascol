# Scaffold Build Recipe

This directory is a hackathon scaffold for building Claude-powered tools.

When the user asks you to **build a tool**, follow the workflow below
exactly — do NOT edit the scaffold in place, and do NOT treat the existing
`app/page.tsx` placeholder as the tool to modify.

If the user instead asks for changes to the scaffold itself (e.g. "fix a bug
in `lib/claude.ts`"), edit the scaffold directly. The workflow below applies
only when the user asks to build a NEW tool from the scaffold.

## Workflow for building a tool

1. Pick a kebab-case folder name based on the tool the user described
   (e.g. `calorie-tracker`, `pdf-summariser`, `cv-improver`).

2. Create a new subfolder at that name, inside this scaffold directory.

3. Copy the scaffold source files into the new subfolder.
   - **Include**: `app/`, `components/`, `lib/`, `public/`, `package.json`,
     `package-lock.json`, `tsconfig.json`, `postcss.config.js`,
     `next.config.js`, `.env.example`, `.gitignore`,
     `node_modules.tar.gz`.
   - **Skip**: `node_modules/`, `.next/`, `.git/`, `CLAUDE.md`, `README.md`,
     `PARTICIPANT_GUIDE.md` (if it still exists), `scaffold-prompt.md`,
     `REGENERATE_TARBALL.md`.

4. Update the `name` field in `<new-folder>/package.json` to match the
   folder name.

5. Build the tool by editing files **inside the new subfolder only**.
   - The tool lives at the root route. Replace the contents of
     `<new-folder>/app/page.tsx` so the tool serves at `/`.
   - Do NOT create a `/<tool-name>/page.tsx` sub-route.
   - Do NOT modify any file outside the new subfolder.

6. Write a fresh `README.md` inside the new subfolder describing what the
   tool does and how to run/deploy it.

7. cd into the new subfolder. Extract the tarball and remove it:
   `tar -xzf node_modules.tar.gz && rm node_modules.tar.gz`. Do NOT run
   `npm install` — the extracted `node_modules/` is already populated.

8. Run `npm run build` and fix any errors before declaring done.
   (If the participant later edits `package.json` to add a dependency,
   they're back on the standard `npm install` flow at that point.)

## Constraints

- The parent scaffold must stay untouched and reusable. After the build,
  the only change at scaffold root is the new subfolder.
- The new subfolder must be a fully standalone Next.js app — directly
  deployable to GitHub + Vercel with no dependency on the scaffold.
- Use the existing `streamClaude` / `callClaude` helpers from `lib/claude.ts`
  for Claude API calls. Don't hand-roll a fetch or SSE parser.
- Use `ToolShell` for the page wrapper unless the tool genuinely needs a
  different layout.
- The Claude model is pinned to `claude-sonnet-4-6` in
  `app/api/claude/route.ts`. Do not change it.
- All Claude calls go through the server-side `/api/claude` route. Never
  use `process.env.ANTHROPIC_API_KEY` in a `"use client"` file.
- Tailwind only for styling. No inline styles, no CSS modules, no external
  UI libraries.
- TypeScript strict, no `any`.
