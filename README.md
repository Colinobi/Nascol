# Break the Paywall — Scaffold

A pre-wired Next.js 14 + Claude API starter for the **Break the Paywall**
hackathon. You don't edit this scaffold directly. Instead, you point Claude
Code at it and ask for a tool — Claude Code reads the build recipe in
[`CLAUDE.md`](./CLAUDE.md) and produces a self-contained subfolder
containing your finished tool, ready to run and deploy.

## One-time setup

```bash
git clone <your-fork-url>
cd scaffold
cp .env.example .env.local      # paste your ANTHROPIC_API_KEY
```

You don't need to `npm install` the scaffold itself — installs happen
inside each tool subfolder Claude Code generates.

## Build a tool

Open this directory in Claude Code (CLI or VS Code plugin) and run a
prompt like:

> Use this scaffold to build [your tool description].

Examples:

- *Use this scaffold to build a calorie tracker that estimates kcal from a meal description.*
- *Use this scaffold to build a CV bullet-point improver.*
- *Use this scaffold to build a PDF text summariser.*

Claude Code will:

1. Create a new kebab-case subfolder (e.g. `calorie-tracker/`).
2. Copy the scaffold's source files into it.
3. Build your tool by editing `app/page.tsx` inside the new subfolder, so
   the tool serves at the root route `/`.
4. Run `npm install` and `npm run build` to verify it.

The scaffold itself is never modified. Run the prompt again to generate a
second tool in a different subfolder.

## Run a generated tool

```bash
cd <your-tool-folder>
cp .env.example .env.local      # paste your ANTHROPIC_API_KEY
npm install                     # if Claude Code didn't already
npm run dev
```

Open <http://localhost:3000>. Your tool is the only thing served — there
are no sub-routes.

## Deploy a generated tool

Each generated subfolder is a fully standalone Next.js app:

1. Copy or move the subfolder out of the scaffold.
2. `git init`, commit, push to a new GitHub repo.
3. Import the repo at [vercel.com/new](https://vercel.com/new).
4. Add `ANTHROPIC_API_KEY` as an environment variable.
5. Deploy.

## Cost & safety

- Your API key is charged for every request. Add throttling before
  publishing a public URL.
- Never commit `.env.local`. It's in `.gitignore` already.
- Don't put the key in `'use client'` code. All Claude calls route through
  `app/api/claude/route.ts` on the server.
