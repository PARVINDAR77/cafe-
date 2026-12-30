# 04 — Architecture Decisions & Fix Log

## ADRs
- **ADR-001 (Transparent 120-Frame WebP Sequence vs. Opaque Video):** Because the GRID page alternates between Warm Cream (`#F5F1E8`), Obsidian (`#181818`), Vermilion (`#D84830`), Belgian Cocoa (`#472C1E`), and Charcoal (`#1E1E1E`), an opaque MP4 frame dump would show a rectangular background box. Compiling 120 RGBA transparent WebP frames gives exact frame-by-frame scroll scrubbing while blending seamlessly over every section color.
- **ADR-002 (Zero-Framework Vanilla Stack):** Pure HTML5, CSS3, and ES6 JS ensures instant load, clean maintainability, and zero bundler lock-in.

## QA & Fix Log
- **Fix 1 (Favicon 404):** Added inline SVG `<link rel="icon">` in `index.html` to eliminate the single `/favicon.ico` 404 console error.
- **Fix 2 (Desktop Section 6 `#crafted-strip` Canvas Overlap):** Updated `.chapter--compact` to `align-items: flex-start; min-height: 88vh; padding-top: calc(var(--nav-height) + 3.5rem); padding-bottom: 24rem;` so the `CRAFTED` heading, 3 medallions, and live tasting description sit cleanly in the upper band while the waffle glides cleanly beneath them.
- **Fix 3 (Mobile 375×812 Split-Stage Layout):** Anchored `.waffle-stage-layer` to `align-items: flex-end` (`max-height: 44vh`) on `max-width: 768px` and pinned chapter copy to the top with `padding-bottom: 46vh` so zero text is ever obscured by the scroll-scrubbed waffle.
- **Fix 4 (Mobile Header Pill Wrap):** Added `white-space: nowrap; flex-shrink: 0;` to `.nav-pill-btn` and tightened mobile `.nav-right` spacing so `Sign in` stays on one crisp line at 375px.
- **Fix 5 (Desktop Section 6 Smooth Canvas Glide):** Added smooth GPU `translate3d(0, 195px, 0)` glide in `js/scroll-stage.js` when `#crafted-strip` enters viewport center so the tasting description sits completely clear above the waffle (`PASS` verified at `1440×900`).
