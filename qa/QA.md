## Client revisions (2026-12-21)

- Typeface: Montserrat (closest open-licence match to the geometric bold sans in the seal and wordmark; identified by eye, no font named in the brand files) is now both the display and body font, bundled locally. Manrope, Bodoni Moda and Inter removed.
- Header: seal, name and tagline removed; the client-supplied horizontal logo (public/images/logo-horizontal.webp, trimmed only) is the home link on a white plate. 60px tall on desktop, 50px compact, 46px on phones, 40px under 360px. See compare/navbar-logo-widths.png.
- Preview notice bar removed from the header at the client’s request (the footer note and per-listing sample labels remain).
- “Replay intro” removed. The curtain now plays on every first load of any route and on every page change; same-page fragment changes do not replay it. Skip, Escape, reduced motion and the 3.6 s watchdog still apply. QA switch: sessionStorage gemcc3.intro = "off".
- Checks: tsc OK, build OK (12 routes), Vitest 21/21, Playwright 34/34 (intro tests rewritten for the new behaviour; watchdog assertion widened to 4.5 s to allow for Playwright polling), captures at 320/390/768/1024/1440 with no horizontal overflow.

# QA record: GEMCC3 website redesign ("The drawing set")

These checks ran on 21 December 2026 against the rebuilt production build at http://127.0.0.1:4173. The browser was installed Google Chrome, driven headless by Playwright 1.66, plus the Claude desktop app's built-in browser pane. The record of the first build follows below.

## Results
- `tsc --noEmit` passes. `npm run build` prerenders all 12 routes. The main JS chunk is still over Vite's 500 kB warning.
- Vitest: 21 of 21 pass. One expectation was updated for the new curtain timing (`liftDelayFor(2400)` now returns null).
- Playwright: 32 of 32 pass, including axe WCAG 2.1 A/AA on every route and the inquiry review state.
  - Intentional design changes, adapted in the tests:
    - The home H1 is now "Find your place in Cagayan de Oro."
    - The curtain hands off at 2.6–3.1 s, not 2.3–2.7 s.
    - The title reveal is measured as a mask rise (transform), not opacity.
    - The hero photo waits at scale 1.08.
    - The "See all six samples" link was renamed.
    - The scroll-restore tolerance is now 80 px. The compacting header changes layout by about 40 px.
  - The axe test now settles the scroll reveals before measuring contrast.
- Full-page captures ran for 8 routes at 320, 360, 390, 414, 768, 1024, 1440 and 1920 (64 captures). None has horizontal overflow.
- Curtain frames: `qa/screens/curtain-{1440,390}-{350..3300}.png`.
- Mobile menu and filter sheet: `qa/screens/menu-390.png` and `filters-sheet-390.png`.
- Before/after: `qa/before/` holds the original captures and `qa/compare/` holds side-by-side sheets.

## Defects found by visual review and fixed
- Clip-masked images never revealed, because IntersectionObserver honours the element's own clip-path. Replaced with position checks.
- The collection offset rule also hit the last fact inside each card, so the facts overlapped. Scoped it to direct children.
- The footer promise lost its word spaces inside the inline-block masks.
- The footer gem mark overflowed by 59 px at 320.
- The hero tag link was 30 px tall; it is now at least 44 px.
- The budget unit sat on top of the peso sign.
- The contact hero lede ran into the illustration.
- The office email overflowed on phones.
- The preview notice was clipped when it wrapped to two lines.
- The 404 footer showed a paper-coloured wedge.
- "Close menu" wrapped the header at 390. It now shows "Close", with " menu" visually hidden.

## Not checked
- Real phones, Safari and Firefox.
- Screen readers beyond the axe and role-based tests.
- Performance profiling.

---

# QA record: GEMCC3 website mockup

This file records only checks that actually ran on 21 December 2026, on Windows 11, with Node 26, against the production build served by `vite preview` at http://127.0.0.1:4173. The browser was installed Google Chrome, driven headless by Playwright 1.66, plus the Claude desktop app's built-in browser pane.

## Build and static checks

| Check | Command | Result |
|---|---|---|
| Type check | `npx tsc --noEmit` | Pass |
| Unit tests (filters, money and unit formatting, saved IDs, validation, Manila dates, inquiry summary) | `npm test` | 21 / 21 pass |
| Production build and static prerender of 12 routes | `npm run build` | Pass. Note: Vite warns that the main JS chunk is 504 kB (163 kB gzip). |

## End-to-end tests (`npm run test:e2e`)

32 tests: 14 in `tests/intro.spec.ts` and 18 in `tests/site.spec.ts`. All 32 pass. `site.spec.ts` was also run three times in a row with 4 workers (54 / 54 pass). This was done after an earlier run showed a test-timing flake on the URL-controlled Buy/Rent radios. The UI was not at fault, and the test now waits for the checked state.

Every test in `site.spec.ts` asserts that **no request left 127.0.0.1 or localhost and that no non-GET request was made**.

### Homepage curtain (`intro.spec.ts`)
- First direct entry to `/` plays the curtain. The handoff was measured at **2413 ms** after the first-paint gate (target 2400). In that same frame the overlay is removed, `inert` is released, the hero heading is still near opacity 0 and the image is still scaled above 1.02, so there is no gap and no flash.
- The curtain does not play on a return visit or reload, on a deep link followed by Home, on `/#fragment`, with reduced motion, or when sessionStorage is unavailable.
- Keyboard **Skip intro** moves focus to the H1. **Escape** and the pointer skip also work.
- A hero image delayed by 5 s does not delay the sequence. A failed hero image gives the finished hero on a neutral background.
- With page scripts blocked, the 3200 ms watchdog removes the curtain and the static page remains.
- Navigating away mid-curtain cleans up (no overlay, no inert).
- At 320×640 and 844×390 the message stays legible (screenshots `screens/curtain-*.png`).

### Site flows (`site.spec.ts`)
- **Direct loads**: all 7 top-level routes (including an unknown path and an unknown property slug, both showing the useful 404) load with HTTP 200, one H1, the disclosure line and no console errors.
- **Six detail pages**: each loads directly with the sample tag, a DEMO reference, a loaded image and 2 related cards. The Studio label and null-field omission were checked on the city condo (no lot area) and the Indahag lot (no bedrooms, 185 m²).
- **Required flow**: Rent → Carmen → glass-fronted shop → Viewing (phone action bar, 390 px) → past date gives an error, with focus on the field, `aria-invalid` and an error description, and earlier input kept → future date → review (₱32,000 per month, DEMO-05) → **Edit** (values kept, time changed) → review → **Finish demo** → Back to properties. Afterwards no personal value is in localStorage or sessionStorage, and the in-memory demo counter recorded 2 reviews and 1 finish.
- **Buying flow**: screened house → Ask about this property → suggested question → missing name error (focused) → invalid mobile error → valid → summary shows ₱9,850,000 total price → finish.
- **General inquiry**: the budget clears when switching Buy → Rent, a non-numeric budget is focused as invalid, and the summary shows ₱25,000 per month.
- **Owner flow**: required-choice error focused → lease, Kauswagan, Townhouse, timeline, description → summary → finish.
- **No-match path**: the empty state's "Talk to the team" carries intent and area into the inquiry form.
- **Filters**: URL-backed. The budget limit resets on a Buy↔Rent switch, sorting works, the empty state appears and Clear filters works. A price limit is unavailable when browsing all (mixed bases).
- **Back navigation**: from home search to results; then a detail page and "Back to results" and browser Back both keep the filters and the scroll position (within 40 px). Focus moves to the H1 on forward navigation.
- **Saved IDs**: the empty saved state, save and remove with `aria-pressed` and a polite announcement, persistence across reload, the header count, and the saved-only view. localStorage holds only `gemcc3.saved` with property IDs.
- **Mobile filter sheet (360 px)**: opens as a modal dialog with the page scroll locked; Escape closes it and returns focus to the trigger; Apply shows a live count; Clear resets the draft.
- **Mobile menu (390 px)**: Saved is listed under Properties; Escape closes it and returns focus to Menu; following a link closes it.
- **Keyboard**: the skip link is the first tab stop and moves focus to main; the `about#team` deep link focuses and scrolls to the section heading.
- **Missing images**: with card images blocked, the frames keep their height and show "Image unavailable".
- **Reflow**: no horizontal scrolling at 320 px and at 640 px (a 1280 px window at 200% zoom) on 7 routes.
- **Targets**: every visible link, button, select and text input is at least 44 px tall at 390 px on Home, Properties, a detail page and Contact.
- **axe-core** (WCAG 2.0/2.1 A and AA rules): 0 violations on Home, Properties, a detail page, Owners, About, Contact, the 404 page and the inquiry form showing errors. A first run found one issue (the logo link's accessible name did not contain its visible text). It was fixed and rerun.
- **Reduced motion**: there is no route fade under `prefers-reduced-motion: reduce`.

## Responsive screenshots

`tests/capture.mjs` captured full-page screenshots of 9 routes (Home, Properties, three details, Owners, About, Contact, 404) at **360, 390, 768 and 1440 px** into `qa/screens/`. The script measured horizontal overflow on every capture: **none**.

Reviewed by eye: home 390 / 768 / 1440, properties 1440, Upper Balulang 390, Carmen 1440, contact 390, about 1440, and both curtain captures. Issues found and fixed during review:
- 24 px overflow on Home at 1440 (the hero photo's negative margin).
- Headline breaks on desktop made deliberate.
- The price-basis note moved under the area select.
- Detail facts moved directly under the photo on phones.
- The Buy/Rent tabs were squeezed on the desktop Properties page.

## Not checked

- No real iOS or Android devices and no Safari or Firefox. Mobile sizes were emulated in Chrome.
- No screen reader run (NVDA, VoiceOver). Only automated axe checks and accessibility-tree assertions ran.
- Browser zoom was approximated by viewport width (640 px is about 200% of 1280). Text-only zoom was not tested.
- Lighthouse and performance budgets were not measured. The bundle-size warning above stands.
- The Impeccable skill's detector scripts are not present in the project, so its automated detector was not run. Design critique was done manually on the screenshots.
