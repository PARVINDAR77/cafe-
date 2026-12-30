# 02 — Architecture & Data Flow

## Scroll-Scrubbed Canvas Engine (`js/scroll-stage.js`)
- A single fixed full-viewport `<canvas id="waffle-stage">` renders 120 pre-compiled transparent RGBA WebP frames (`assets/frames/frame_001.webp` … `frame_120.webp`, `960×720`).
- **Instant LCP:** `frame_001.webp` is preloaded in `<head>` and painted immediately on load.
- **Progressive Preloader:** Remaining 119 frames load in parallel batches so scroll scrubbing stays 60 FPS without blocking first paint.
- **Smooth Inertia:** Scroll progress `targetProgress ∈ [0, 1]` is mapped across the 7 chapters and interpolated via `currentProgress += (targetProgress - currentProgress) * 0.12` inside `requestAnimationFrame`.
- **Dynamic Canvas Positioning:** Between Hero (`frame 1`) and Finale (`frame 120`), the canvas smoothly aligns the waffle from the right-hand hero ring into center stage and finally down onto the ceramic plate in Section 7.
- **Reduced Motion:** When `prefers-reduced-motion: reduce` is enabled, scroll inertia is bypassed and discrete crisp chapter frames render without continuous motion.

## Asset Build Pipeline (`scripts/build-frames.mjs`)
1. Reads original studio images from `assets/raw/`.
2. Runs background flood-fill alpha matting + soft edge feathering via `sharp` raw RGBA pixel buffers to produce clean transparent cutouts (`assets/sprites/*.png`).
3. Composites 120 RGBA WebP frames (`960×720`) with realistic easing curves (rotation, gravity drop + settle bounce, continuous chocolate pour mask + glossy spread, hazelnut rain with rotation, and ceramic plate landing shadow).
4. Optimizes section editorial backdrops (`assets/img/*.webp`).
