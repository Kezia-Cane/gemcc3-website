# GEMCC3 Brokerage & Realty: website concept

A website concept for GEMCC3 Brokerage & Realty in Cagayan de Oro, Philippines. It is built with React, TypeScript, Vite, React Router and Motion.

**It is a concept, not a live service.**
- The six properties are fictional sample listings, and their photos are generated images.
- Prices, availability and property details are illustrative.
- The inquiry and viewing forms never send, store or post what you type. Nothing reaches GEMCC3.
- The browser only keeps the IDs of properties you save.

## What's in it

- An intro curtain that plays on first load and on every page change. Skip intro, Escape or your system's reduced-motion setting cut it short.
- A homepage with property search, featured samples, neighbourhoods, the buying journey and the team.
- A property list with filters for buying or renting, area, type, a maximum budget, plus sorting and saved properties.
- A page for each sample property, with its facts, an area comparison and inquiry and viewing forms.
- Pages for property owners, About and Contact, plus a 404 page.
- The Montserrat typeface, with all fonts and images served from the site itself.

## Run it

```powershell
npm install
npm run build
npm run preview
```

Then open http://127.0.0.1:4173.

## Other commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the Vite dev server with hot reload. |
| `npm run typecheck` | Runs the TypeScript checks. |
| `npm test` | Runs the unit tests (Vitest). |
| `npm run test:e2e` | Runs the intro and site flow tests in installed Chrome (Playwright). Starts the preview if it isn't running. |

`npm run assets` rebuilds the images and listing data from the original project's research folders. Those folders aren't in this repository, so the generated files are committed as they are.

For screenshots or tests without the intro, set `sessionStorage.setItem("gemcc3.intro", "off")` in the browser. It lasts for that tab only.

## QA

The QA record, before/after comparisons and full-page screenshots are in `qa/`.

## Images

- The GEMCC3 logo and seal belong to GEMCC3.
- Property photos are generated images, not real listings.
- Team and community photographs are included for review and are pending GEMCC3's approval for public use.
