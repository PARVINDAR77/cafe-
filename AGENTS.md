# GRID — Belgian Waffle & Ice Cream Website (`AGENTS.md`)

## Stack & Runtime
- **Frontend:** 100% pure vanilla HTML5, CSS3, and ES6 JavaScript (zero frameworks, zero runtime bundlers).
- **Fonts:** `Playfair Display` (editorial serif) + `DM Sans` (clean sans) via Google Fonts with system fallbacks.
- **Scroll Animation:** 120-frame transparent RGBA WebP image sequence (`assets/frames/frame_001.webp` … `frame_120.webp`) rendered at 60 FPS on a fixed high-DPI HTML5 `<canvas>` with smooth lerp scroll inertia.
- **Local Asset Build Tooling (Dev-Only):** Node.js (`scripts/build-frames.mjs` + `sharp`) used once to convert original studio assets into transparent sprites and compile the 120-frame WebP sequence.

## Commands
- **Rebuild 120-frame sequence:** `node scripts/build-frames.mjs`
- **Start local preview server:** `node scripts/dev-server.mjs` (serves on `http://localhost:4173`)

## Non-Negotiable Boundaries
- Zero screenshots or extracted frames from the reference video — 100% original studio visuals.
- Zero technical/engineering jargon in user-facing copy.
- Every interactive flow (Nav, Menu Drawer, Search Modal, Sign-In Modal with password toggle, Flavor Strip, Concierge Chat, Cookie Consent Banner, Privacy/Terms) must work cleanly on desktop (`1440px`) and mobile (`375px`).
- Respect `prefers-reduced-motion: reduce` without breaking layout or visibility.
