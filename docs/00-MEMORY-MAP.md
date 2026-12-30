# 00 — GRID Project Memory Map

## Master File Index
- `index.html` — Main 7-chapter scroll-storytelling landing page + modals/drawers
- `privacy.html` — Plain-English Privacy Policy
- `terms.html` — Plain-English Terms & Conditions
- `css/tokens.css` — Color palette, typography scale, spacing, z-index, and motion tokens
- `css/layout.css` — Sticky navbar, fixed `<canvas>` hero stage, right-edge progress rail, floating concierge button, footer
- `css/sections.css` — Exact styling for all 7 scroll chapters + responsive breakpoints
- `css/modals.css` — Menu/Flavor drawer, Search modal, Sign-In/Log-In modal, Concierge popover, Cookie consent banner
- `js/data.js` — Menu catalog, flavor medallions, store locations, and concierge responses
- `js/scroll-stage.js` — 120-frame `<canvas>` preloader, lerp scroll scrubber, chapter progress rail & contrast switching
- `js/interactions.js` — Nav smooth scroll, Menu drawer & bag, Search modal, Auth modal, Medallion strip, Concierge chat, Cookie banner
- `scripts/build-frames.mjs` — Node.js + `sharp` pipeline compiling original studio assets into 120 RGBA WebP frames (`assets/frames/frame_001.webp`–`frame_120.webp`)
- `scripts/dev-server.mjs` — Zero-dependency Node HTTP static server (`http://localhost:4173`)

## 7-Chapter Frame Map (`120` Frames Total)
| Section | ID | Theme | Frames | Key Visual Action |
| :-: | :--- | :--- | :-: | :--- |
| 1 | `#hero` | Cream `#F5F1E8` | `001–020` | Waffle rotates & glides from right hero ring into center |
| 2 | `#cold-on-gold` | Obsidian `#181818` | `021–040` | Vanilla bean ice cream scoop drops onto warm waffle |
| 3 | `#bright-by-nature` | Cream + Vermilion `#D84830` | `041–060` | Sliced ruby strawberries drop & tuck around scoop |
| 4 | `#poured-to-finish` | Belgian Cocoa `#472C1E` | `061–085` | Glossy dark chocolate pours from top & coats scoop |
| 5 | `#crunch-on-top` | Cream `#F5F1E8` | `086–105` | Roasted crushed hazelnuts rain down onto glaze |
| 6 | `#crafted-strip` | Charcoal `#1E1E1E` | `106–112` | Finished waffle glides smoothly over ingredient medallion strip |
| 7 | `#made-to-indulge` | Cream `#F5F1E8` | `113–120` | Finished waffle lands onto minimalist stoneware ceramic plate |
