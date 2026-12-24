# AGENTS.md

Guidance for AI agents working on this codebase.

## Project Overview

Warframe Bless Helper - a React single-page application that generates blessing
messages for Warframe relay coordination. Ported from a Python original
([cyroth/warframe](https://github.com/cyroth/warframe)).

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build tool:** Vite 8 (`vite.config.mts`)
- **Styling:** Bootstrap 5 + custom CSS (`src/App.css`)
- **Deployment:** Cloudflare Workers via Wrangler (`wrangler.jsonc`)
- **Package manager:** npm

## Project Structure

```
src/
  App.tsx          # Main application component (form + output generation logic)
  App.css          # Custom styles, dark/light theme variables
  index.tsx        # React entry point
  vite-env.d.ts    # Vite type references
public/
  favicon.ico
index.html         # HTML entry point
vite.config.mts    # Vite config with React + Cloudflare plugins
wrangler.jsonc     # Cloudflare Workers configuration
tsconfig.json      # TypeScript config (strict mode, noUnusedLocals/Parameters)
```

## Development Commands

```bash
npm install        # Install dependencies
npm run dev        # Start dev server (localhost:5173)
npm run build      # Production build to dist/
npm run typecheck  # TypeScript type checking (tsc --noEmit)
npm run preview    # Build + preview production build locally
npm run deploy     # Build + deploy to Cloudflare Workers
```

## Code Conventions

- **Language:** TypeScript with strict mode enabled
- **Unused variables/parameters:** Errors (`noUnusedLocals`, `noUnusedParameters`)
- **JSX:** Uses `react-jsx` transform (no need to import React)
- **Styling:** Bootstrap utility classes + CSS variables for theming
- **Theming:** Dark/light toggle stored in localStorage, applied via
  `document.documentElement.className`

## Key Patterns

- **State management:** React hooks (`useState`, `useEffect`) only — no external
  state library
- **Form handling:** Controlled components with a single `formData` record
  keyed by input `name` attribute
- **Clipboard:** Uses `navigator.clipboard.writeText()` with visual feedback
  (temporary checkmark)
- **BLESS_TYPES constant:** Centralized list of blessing types in `App.tsx`;
  add new bless types here

## Adding New Bless Types

1. Add an entry to `BLESS_TYPES` in `src/App.tsx`:
   ```typescript
   { id: 'newbless', name: 'New Bless' }
   ```
2. The form input and output generation update automatically — form fields are
   derived from `BLESS_TYPES` and output uses `formData[`${id}_bless`]`
3. If the bless is squad-only (backup), set `squadOnly: true`

## Deployment

Deploys to Cloudflare Workers as static assets (SPA). The `wrangler.jsonc`
configures:
- `assets.directory: ./dist` — serve the Vite build output
- `not_found_handling: single-page-application` — SPA routing fallback
- `previews: {}` — enables preview deployments for PRs

## Testing

No test framework is currently configured. When adding tests, consider Vitest
(fits the Vite ecosystem) or keep verification to `npm run typecheck` and
`npm run build`.

## Git Workflow

- Default branch: `main`
- Task branches: `vibe/<slug>-<suffix>`
- Deploys happen via `npm run deploy` (Wrangler) or Cloudflare integration
