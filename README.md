# GEMCC3 website mockup (private concept)

This is a local-only mockup built with React, TypeScript, Vite, React Router and Motion. It uses six fictional sample listings with generated property images, and it never sends, stores or posts form data. It is not for public deployment.

## Run

```powershell
npm install
npm run build
npm run preview
```

Then open http://127.0.0.1:4173. To replay the homepage curtain, open `/` in a new tab, or clear the `gemcc3.intro` sessionStorage key.

## Other commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the Vite dev server with hot reload. |
| `npm run typecheck` | Runs the TypeScript checks. |
| `npm test` | Runs the unit tests (Vitest). |
| `npm run test:e2e` | Runs the curtain and site flow tests. These use Playwright with installed Chrome and start the preview if it isn't running. |
| `npm run assets` | Regenerates the responsive JPGs and the listing data from the project's research folders. |

The QA record and screenshots are in `qa/`.
