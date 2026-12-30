# 03 — Design Tokens & Canvas Geometry

## Color Palette
- `--bg-cream: #F5F1E8`
- `--bg-obsidian: #181818`
- `--bg-cocoa: #472C1E`
- `--bg-charcoal: #1E1E1E`
- `--accent-vermilion: #D84830`
- `--ink-dark: #141414`
- `--ink-muted-dark: #5C574F`
- `--ink-light: #FAF7F2`
- `--ink-muted-light: #C6BFB5`

## Typography
- Display Serif: `'Playfair Display', Georgia, 'Times New Roman', serif`
- UI / Body Sans: `'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`

## Canvas Stage Geometry (`960 × 720` logical coordinate space)
- Waffle center starts at `(x: 680, y: 360)` in Frame 1 (matching right-side hero placement) and eases smoothly to `(x: 480, y: 390)` by Frame 20.
- Vanilla scoop drops from `y: -120` to `y: 285` (Frames 21–40).
- Strawberries drop from `y: -80` to left `(365, 345)` & right `(595, 345)` (Frames 41–60).
- Chocolate stream pours from `y: 0` to `y: 255` and spreads glaze cap across scoop (Frames 61–85).
- Hazelnut pieces rain from `y: -60` onto glaze crown `(440–520, 225–290)` (Frames 86–105).
- Ceramic plate rises smoothly beneath the waffle in Frames 110–120 as the complete assembly lands at `(x: 480, y: 455)`.
