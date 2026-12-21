# GEMCC3 website · Design system: "The drawing set"

This file replaces the earlier visual direction (root DESIGN.md, CLAUDE-ONE-SHOT.md) for the website only. The root files remain as reference material. Product truth is unchanged: there are six fictional sample listings, there is no backend, and the visible disclosure stays.

## Directions considered

| Direction | World | Why it won or lost |
|---|---|---|
| **A. The drawing set** (chosen) | Midnight blueprint grounds, drafting lines that draw themselves, gable-shaped frames from the seal's roof inside a gem, dimension callouts, Bodoni hairlines. | It turns the seal into a whole visual language. It suits buyers, renters and owners equally, and it gives owners a professional and precise feel. Nothing about it is generic to brokerages. |
| B. Recognition night | Navy and gold ceremony, ribbons, stage light, magazine portraits. | It carries the company's pride, but it reads as a gala and could imply income or awards. It's kept as one section, People, on the awards ribbon background. |
| C. Sunrise over Cagayan | Painted tropical homes, warm paper, river and hills. | It's friendly and local, but it feels less established. It's kept as the closing invitation and the Contact welcome. |

## Tokens

- **Colour:**
  - Midnight `#0A1A33` and navy `#132A50` for the hero, header, footer and blueprint sections.
  - Royal `#1744A0` for primary actions.
  - Red `#B32632` for the roof angle, active states and saved bookmarks only.
  - Gold `#F2B544`, muted to `#C9A24E` on light grounds, for the recognition story, the curtain sheen and fine frames.
  - Paper `#F7F3EC` for the main light ground and mist `#F4F7FB` for plan-like sections.
  - Ink `#1A2740` and muted `#56627A`.
- **Type:**
  - Bodoni Moda Variable, using the optical-size axis, for display, prices and pull quotes. Its hairlines echo drafting lines. Display tops out at 6rem.
  - Manrope Variable for UI, body, labels and data, with tabular numerals for figures.
  - Annotation labels are 12px Manrope, 650 weight, +0.14em tracking and uppercase. They are used only on drawings, figures and form labels, never as eyebrows over headings.
- **Shape:**
  - 2px corners on controls.
  - Gable clip-path (`polygon(0 18%, 50% 0, 100% 18%, 100% 100%, 0 100%)`) for signature frames.
  - Roof-edged section tops on dark sections.
  - Hairlines at 1px, using `--line` on light grounds and `--line-dark` on dark ones.
- **Texture:** the drafting grid is a CSS background on dark grounds: a 24px minor and 120px major grid at very low alpha. The brand backgrounds are blueprint, neighborhood, awards and sunrise, swapped for their mobile versions at 700px.

## Motion

- **Focal moment:** the curtain. Construction lines draw, a gem and roof form, the seal appears, then the wordmark and the promise rise through masks and a gold sheen crosses. The panel then lifts through a roof-shaped mask, about 2.8s in total. Its completion callback starts the hero with no gap: the house frame rises in its gable, headline lines rise from masks, and the roof outline draws.
- **Continuity:**
  - Hero featured-property switch: a clip wipe with AnimatePresence.
  - Results: motion layout and popLayout when filters change.
  - Navigation: a red roof marker that springs between links via layoutId.
  - Route changes: a gold progress hairline under the header and a 260ms content rise.
- **Scroll (native scrolling, no hijacking):**
  - A data-reveal system with mask lines, clip-path image reveals, drawn SVG lines and staggered lists. Elements offscreen at mount are pre-hidden, so content is visible by default if scripts fail.
  - useScroll and useTransform for parallax on the hero image, the neighborhood map and the blueprint.
  - A useSpring-smoothed journey line.
- **Feedback:** button arrows nudge, presses scale to 0.97, the bookmark fills with a spring, and the menu staggers in.
- **Reduced motion:**
  - Parallax, slides, scale and clip wipes are removed. Opacity fades of 200ms or less remain.
  - The curtain is skipped.

## Progress log

- [x] Brand assets, research, skills and reference sites reviewed. Assets exported, including the `public/images/icons/*.webp` illustrations.
- [x] Base system (tokens, type, buttons, fields, reveal)
- [x] Header, mobile menu, footer and curtain
- [x] Hero and homepage sections
- [x] Properties, detail, owners, about, contact and 404
- [x] Tests adapted and passing
- [x] Screenshot QA at 320, 360, 390, 414, 768, 1024, 1440 and 1920

Implementation notes:
- Scroll reveals use rAF-throttled position checks, not IntersectionObserver. Chrome counts an element's own clip-path, so a masked image would never "intersect".
- The hero outline only appears at 1000 px and wider. Below that it crossed the photograph.
