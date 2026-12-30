import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS = 'C:\\Users\\panja\\.gemini\\antigravity\\brain\\aca003de-acb8-4d80-af30-8443223e5b91';

const SPRITES_DIR = path.join(ROOT, 'assets', 'sprites');
const IMG_DIR = path.join(ROOT, 'assets', 'img');
const FRAMES_DIR = path.join(ROOT, 'assets', 'frames');

for (const d of [SPRITES_DIR, IMG_DIR, FRAMES_DIR]) {
  fs.mkdirSync(d, { recursive: true });
}

function findLatestArtifact(prefix) {
  const files = fs
    .readdirSync(ARTIFACTS)
    .filter((f) => f.startsWith(prefix) && /\.(jpg|jpeg|png|webp)$/i.test(f))
    .map((f) => ({
      name: f,
      full: path.join(ARTIFACTS, f),
      mtime: fs.statSync(path.join(ARTIFACTS, f)).mtimeMs,
    }))
    .sort((a, b) => b.mtime - a.mtime);
  return files[0]?.full || null;
}

/**
 * Flood-fill exterior pure-white studio backdrop to transparent RGBA,
 * preserving all interior creamy vanilla / ceramic plate highlights with clean defringed edges.
 */
async function floodFillCutout(inputPath, { lumThreshold = 240, satThreshold = 18, maxDim = 920 } = {}) {
  const { data, info } = await sharp(inputPath)
    .resize(maxDim, maxDim, { fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: w, height: h } = info;
  const visited = new Uint8Array(w * h);
  const bg = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isNearWhite = (idx) => {
    const o = idx * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const lum = (r * 299 + g * 587 + b * 114) / 1000;
    return lum >= lumThreshold && maxC - minC <= satThreshold;
  };

  const pushIfBg = (x, y) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isNearWhite(idx)) {
      bg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfBg(0, y);
    pushIfBg(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) pushIfBg(x - 1, y);
    if (x < w - 1) pushIfBg(x + 1, y);
    if (y > 0) pushIfBg(x, y - 1);
    if (y < h - 1) pushIfBg(x, y + 1);
  }

  // Clean 2px anti-aliased edge feathering + color decontamination (zero white halo on dark OR cream sections)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const o = idx * 4;
      if (bg[idx]) {
        data[o + 3] = 0;
      } else {
        let bgNeighbors = 0;
        if (x > 0 && bg[idx - 1]) bgNeighbors++;
        if (x < w - 1 && bg[idx + 1]) bgNeighbors++;
        if (y > 0 && bg[idx - w]) bgNeighbors++;
        if (y < h - 1 && bg[idx + w]) bgNeighbors++;
        if (bgNeighbors > 0) {
          const lum = (data[o] * 299 + data[o + 1] * 587 + data[o + 2] * 114) / 1000;
          if (lum > lumThreshold - 28) {
            data[o + 3] = Math.round(255 * Math.max(0.05, 1 - bgNeighbors * 0.3));
          } else {
            data[o + 3] = Math.round(255 * Math.max(0.55, 1 - bgNeighbors * 0.14));
          }
        }
      }
    }
  }

  // Tight bounding-box crop
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const pad = 2;
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const cropW = Math.max(1, Math.min(w - left, maxX - minX + 1 + pad * 2));
  const cropH = Math.max(1, Math.min(h - top, maxY - minY + 1 + pad * 2));

  return sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left, top, width: cropW, height: cropH })
    .png()
    .toBuffer();
}

async function extractHazelnutPieces(cutoutPngBuf) {
  const { data, info } = await sharp(cutoutPngBuf)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: w, height: h } = info;
  const visited = new Uint8Array(w * h);
  const boxes = [];
  const queue = new Int32Array(w * h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const start = y * w + x;
      if (visited[start] || data[start * 4 + 3] < 40) continue;
      let head = 0, tail = 0;
      visited[start] = 1;
      queue[tail++] = start;
      let minX = x, maxX = x, minY = y, maxY = y, count = 0;

      while (head < tail) {
        const idx = queue[head++];
        const cx = idx % w;
        const cy = (idx - cx) / w;
        count++;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;

        for (const [nx, ny] of [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]]) {
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const nIdx = ny * w + nx;
          if (!visited[nIdx] && data[nIdx * 4 + 3] >= 40) {
            visited[nIdx] = 1;
            queue[tail++] = nIdx;
          }
        }
      }

      if (count > 500) {
        boxes.push({
          left: Math.max(0, minX - 2),
          top: Math.max(0, minY - 2),
          width: Math.min(w - Math.max(0, minX - 2), maxX - minX + 5),
          height: Math.min(h - Math.max(0, minY - 2), maxY - minY + 5),
          count,
        });
      }
    }
  }

  boxes.sort((a, b) => b.count - a.count);
  const pieces = [];
  for (const box of boxes.slice(0, 6)) {
    pieces.push(await sharp(cutoutPngBuf).extract(box).png().toBuffer());
  }
  return pieces;
}

function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - clamp(t), 3);
}

function easeInOutCubic(t) {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

async function applyOpacity(pngBuf, opacity) {
  const alpha = clamp(opacity);
  if (alpha >= 0.995) return pngBuf;
  const { data, info } = await sharp(pngBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) {
    data[i] = Math.round(data[i] * alpha);
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
}

/**
 * Special studio shadow-to-alpha extractor for the plated finale (stage_6_plated.jpg).
 * Keeps the ceramic stoneware plate & waffle 100% opaque while converting the exterior
 * soft gray studio shadow on white into TRUE transparent warm shadow (zero white cutout halo!).
 */
async function extractPlatedWithTrueShadow(inputPath, maxDim = 920) {
  const { data, info } = await sharp(inputPath)
    .resize(maxDim, maxDim, { fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: w, height: h } = info;
  const visited = new Uint8Array(w * h);
  const exterior = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  // Flood-fill everything outside the ceramic plate rim (pure white + soft neutral gray cast shadow).
  // The stoneware plate has a crisp warm-taupe rim (~lum < 215 or sat > 12) that stops the flood-fill cleanly!
  const isExteriorOrShadow = (idx) => {
    const o = idx * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const lum = (r * 299 + g * 587 + b * 114) / 1000;
    return lum >= 202 && maxC - minC <= 13;
  };

  const pushIfExt = (x, y) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isExteriorOrShadow(idx)) {
      exterior[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    pushIfExt(x, 0);
    pushIfExt(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfExt(0, y);
    pushIfExt(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) pushIfExt(x - 1, y);
    if (x < w - 1) pushIfExt(x + 1, y);
    if (y > 0) pushIfExt(x, y - 1);
    if (y < h - 1) pushIfExt(x, y + 1);
  }

  // Convert exterior pixels: pure white -> alpha 0; soft studio shadow -> true transparent warm dark shadow!
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const o = idx * 4;
      if (exterior[idx]) {
        const lum = (data[o] * 299 + data[o + 1] * 587 + data[o + 2] * 114) / 1000;
        if (lum >= 250) {
          data[o + 3] = 0;
        } else {
          // True shadow-to-alpha: blends seamlessly onto #F5F1E8 cream with ZERO white halo!
          const darkness = Math.max(0, Math.min(1, (250 - lum) / 55));
          data[o] = 36;
          data[o + 1] = 28;
          data[o + 2] = 20;
          data[o + 3] = Math.round(darkness * 105);
        }
      } else {
        // Gentle 1px anti-aliasing along the plate outer rim
        let extN = 0;
        if (x > 0 && exterior[idx - 1]) extN++;
        if (x < w - 1 && exterior[idx + 1]) extN++;
        if (y > 0 && exterior[idx - w]) extN++;
        if (y < h - 1 && exterior[idx + w]) extN++;
        if (extN > 0) {
          data[o + 3] = Math.round(255 * Math.max(0.65, 1 - extN * 0.14));
        }
      }
    }
  }

  // Tight bounding box around opaque plate + shadow
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 6) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const pad = 4;
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  const cropW = Math.max(1, Math.min(w - left, maxX - minX + 1 + pad * 2));
  const cropH = Math.max(1, Math.min(h - top, maxY - minY + 1 + pad * 2));

  return sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left, top, width: cropW, height: cropH })
    .png()
    .toBuffer();
}

async function main() {
  console.log('Locating unified Michelin-star studio stage assets...');
  const paths = {
    waffleTop: findLatestArtifact('waffle_top_clean_'),
    waffleAngle: findLatestArtifact('waffle_angle_'),
    stage2: findLatestArtifact('stage_2_scoop_'),
    stage3: findLatestArtifact('stage_3_berries_'),
    stage4: findLatestArtifact('stage_4_chocolate_'),
    stage5: findLatestArtifact('stage_5_hazelnuts_'),
    stage6: findLatestArtifact('stage_6_plated_'),
    scoopSprite: findLatestArtifact('vanilla_scoop_'),
    berrySprite: findLatestArtifact('strawberry_slice_'),
    hazelnutSheet: findLatestArtifact('hazelnut_nibs_'),
  };

  console.log('Found unified assets:', Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, Boolean(v)])));

  // Extract clean transparent RGBA cutouts
  console.log('Extracting clean transparent studio stages...');
  const waffleTopRaw = await floodFillCutout(paths.waffleTop, { lumThreshold: 238, satThreshold: 24, maxDim: 760 });
  const waffleAngleRaw = await floodFillCutout(paths.waffleAngle, { lumThreshold: 238, satThreshold: 24, maxDim: 760 });
  const stage2Raw = await floodFillCutout(paths.stage2, { lumThreshold: 244, satThreshold: 14, maxDim: 820 });
  const stage3Raw = await floodFillCutout(paths.stage3, { lumThreshold: 244, satThreshold: 14, maxDim: 820 });
  const stage4Raw = await floodFillCutout(paths.stage4, { lumThreshold: 244, satThreshold: 14, maxDim: 920 });
  const stage5Raw = await floodFillCutout(paths.stage5, { lumThreshold: 244, satThreshold: 14, maxDim: 820 });
  const stage6Raw = await extractPlatedWithTrueShadow(paths.stage6, 920);

  // Falling entrance micro-sprites
  const scoopRaw = await floodFillCutout(paths.scoopSprite, { lumThreshold: 244, satThreshold: 14, maxDim: 420 });
  const berryRaw = await floodFillCutout(paths.berrySprite, { lumThreshold: 238, satThreshold: 22, maxDim: 320 });
  const nutsRaw = await floodFillCutout(paths.hazelnutSheet, { lumThreshold: 238, satThreshold: 22, maxDim: 720 });
  const nutPieces = await extractHazelnutPieces(nutsRaw);

  // Normalize all floating waffle stages to the EXACT SAME waffle width (480px)
  // so bottom-aligned transitions have ZERO size jump!
  const WAFFLE_W = 480;
  const waffleTopScaled = await sharp(waffleTopRaw).resize(420, 420, { fit: 'inside' }).png().toBuffer();
  const waffleAngleScaled = await sharp(waffleAngleRaw).resize(WAFFLE_W, null).png().toBuffer();
  const stage2Scaled = await sharp(stage2Raw).resize(WAFFLE_W, null).png().toBuffer();
  const stage3Scaled = await sharp(stage3Raw).resize(WAFFLE_W, null).png().toBuffer();
  const stage4Scaled = await sharp(stage4Raw).resize(WAFFLE_W, null).png().toBuffer();
  const stage5Scaled = await sharp(stage5Raw).resize(WAFFLE_W, null).png().toBuffer();
  // Plated stage wider so the waffle inside the plate matches 480px seamlessly
  const stage6Scaled = await sharp(stage6Raw).resize(620, null).png().toBuffer();

  // Falling entrance sprites scaled realistically
  const fallingScoop = await sharp(scoopRaw).resize(195, 195, { fit: 'inside' }).png().toBuffer();
  const fallingBerryL = await sharp(berryRaw).resize(92, 92, { fit: 'inside' }).rotate(-24, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const fallingBerryR = await sharp(berryRaw).resize(92, 92, { fit: 'inside' }).flop().rotate(22, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();

  // Tiny realistic chopped hazelnut crumbs (18-24px) for raining motion in Section 5
  const crumbSpecs = [
    { x: 452, yEnd: 295, size: 19, startF: 83, endF: 95, rotS: -80, rotE: 15 },
    { x: 495, yEnd: 290, size: 22, startF: 85, endF: 97, rotS: 65, rotE: -20 },
    { x: 472, yEnd: 306, size: 17, startF: 87, endF: 99, rotS: -50, rotE: 30 },
    { x: 516, yEnd: 308, size: 20, startF: 89, endF: 100, rotS: 90, rotE: -10 },
    { x: 438, yEnd: 312, size: 18, startF: 90, endF: 101, rotS: -70, rotE: 25 },
    { x: 484, yEnd: 282, size: 16, startF: 92, endF: 102, rotS: 110, rotE: -35 },
  ];
  const crumbBufs = [];
  for (let i = 0; i < crumbSpecs.length; i++) {
    crumbBufs.push(
      await sharp(nutPieces[i % nutPieces.length])
        .resize(crumbSpecs[i].size, crumbSpecs[i].size, { fit: 'inside' })
        .png()
        .toBuffer()
    );
  }

  const W = 960;
  const H = 720;

  async function placeByBottom(layers, buf, cx, bottomY) {
    const meta = await sharp(buf).metadata();
    const bw = meta.width || 0;
    const bh = meta.height || 0;
    const rawLeft = Math.round(cx - bw / 2);
    const rawTop = Math.round(bottomY - bh);

    const cropLeft = Math.max(0, -rawLeft);
    const cropTop = Math.max(0, -rawTop);
    const destLeft = Math.max(0, rawLeft);
    const destTop = Math.max(0, rawTop);
    const visW = Math.min(bw - cropLeft, W - destLeft);
    const visH = Math.min(bh - cropTop, H - destTop);
    if (visW <= 0 || visH <= 0) return;

    const finalBuf =
      cropLeft > 0 || cropTop > 0 || visW < bw || visH < bh
        ? await sharp(buf).extract({ left: cropLeft, top: cropTop, width: visW, height: visH }).png().toBuffer()
        : buf;
    layers.push({ input: finalBuf, left: destLeft, top: destTop });
  }

  async function placeCentered(layers, buf, cx, cy) {
    const meta = await sharp(buf).metadata();
    const bh = meta.height || 0;
    await placeByBottom(layers, buf, cx, Math.round(cy + bh / 2));
  }

  const TOTAL = 120;
  const BASE_BOTTOM_Y = 538;
  console.log(`Rendering ${TOTAL} unified transparent RGBA WebP frames (960x720)...`);

  for (let f = 0; f < TOTAL; f++) {
    const layers = [];

    // ------------------------------------------------------------------
    // FRAMES 0..20: Section 1 (Hero plain waffle glides from right -> center)
    // ------------------------------------------------------------------
    if (f <= 20) {
      const t = easeInOutCubic(f / 20);
      const cx = lerp(675, 480, t);
      const bottomY = lerp(555, BASE_BOTTOM_Y, t);
      const rot = lerp(-20, 0, t);

      const topOp = 1 - easeInOutCubic(clamp((f - 6) / 13));
      const angOp = easeInOutCubic(clamp((f - 5) / 14));

      if (topOp > 0.02) {
        const rotTop = await sharp(waffleTopScaled)
          .rotate(rot, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
          .png()
          .toBuffer();
        await placeCentered(layers, await applyOpacity(rotTop, topOp), cx, lerp(365, 408, t));
      }
      if (angOp > 0.02) {
        await placeByBottom(layers, await applyOpacity(waffleAngleScaled, angOp), cx, bottomY);
      }
    }

    // ------------------------------------------------------------------
    // FRAMES 21..39: Section 2 (COLD ON GOLD — scoop drops & locks into real stage2)
    // ------------------------------------------------------------------
    else if (f <= 39) {
      const dropT = easeOutCubic((f - 20) / 12);
      const morphT = easeInOutCubic(clamp((f - 29) / 8));

      if (morphT < 0.99) {
        await placeByBottom(layers, await applyOpacity(waffleAngleScaled, 1 - morphT), 480, BASE_BOTTOM_Y);
        const scoopY = lerp(-80, 355, dropT);
        const scoopOp = (1 - morphT) * clamp((f - 20) / 4);
        if (scoopOp > 0.02) {
          await placeCentered(layers, await applyOpacity(fallingScoop, scoopOp), 480, scoopY);
        }
      }
      if (morphT > 0.01) {
        await placeByBottom(layers, await applyOpacity(stage2Scaled, morphT), 480, BASE_BOTTOM_Y);
      }
    }

    // ------------------------------------------------------------------
    // FRAMES 40..59: Section 3 (BRIGHT BY NATURE — berries drop & lock into real stage3)
    // ------------------------------------------------------------------
    else if (f <= 59) {
      const dropT = easeOutCubic((f - 40) / 12);
      const morphT = easeInOutCubic(clamp((f - 50) / 8));

      if (morphT < 0.99) {
        await placeByBottom(layers, await applyOpacity(stage2Scaled, 1 - morphT), 480, BASE_BOTTOM_Y);
        const bOp = (1 - morphT) * clamp((f - 40) / 4);
        if (bOp > 0.02) {
          await placeCentered(layers, await applyOpacity(fallingBerryL, bOp), 376, lerp(-60, 392, dropT));
          await placeCentered(layers, await applyOpacity(fallingBerryR, bOp), 584, lerp(-95, 392, easeOutCubic((f - 41) / 12)));
        }
      }
      if (morphT > 0.01) {
        await placeByBottom(layers, await applyOpacity(stage3Scaled, morphT), 480, BASE_BOTTOM_Y);
      }
    }

    // ------------------------------------------------------------------
    // FRAMES 60..83: Section 4 (POURED TO FINISH — silky chocolate pours & locks into real stage4)
    // ------------------------------------------------------------------
    else if (f <= 83) {
      const pourT = easeInOutCubic(clamp((f - 60) / 18));

      // Keep crisp stage3 base underneath while stage4 (with chocolate ribbon) reveals downward smoothly!
      if (pourT < 0.99) {
        await placeByBottom(layers, stage3Scaled, 480, BASE_BOTTOM_Y);
      }
      if (pourT > 0.02) {
        const s4Meta = await sharp(stage4Scaled).metadata();
        const s4W = s4Meta.width || WAFFLE_W;
        const s4H = s4Meta.height || 520;
        // Progressive vertical reveal from top edge down over the scoop & waffle
        const revealH = Math.max(12, Math.round(lerp(40, s4H, pourT)));
        const slice = await sharp(stage4Scaled)
          .extract({ left: 0, top: 0, width: s4W, height: revealH })
          .png()
          .toBuffer();

        const fullTop = BASE_BOTTOM_Y - s4H;
        const cropTop = Math.max(0, -fullTop);
        const destTop = Math.max(0, fullTop);
        const visH = Math.min(revealH - cropTop, H - destTop);
        if (visH > 0) {
          const outSlice =
            cropTop > 0 || visH < revealH
              ? await sharp(slice).extract({ left: 0, top: cropTop, width: s4W, height: visH }).png().toBuffer()
              : slice;
          layers.push({ input: outSlice, left: Math.round(480 - s4W / 2), top: destTop });
        }
      }
    }

    // ------------------------------------------------------------------
    // FRAMES 84..105: Section 5 (CRUNCH ON TOP — chopped hazelnuts rain & lock into real stage5)
    // ------------------------------------------------------------------
    else if (f <= 105) {
      const morphT = easeInOutCubic(clamp((f - 93) / 10));

      if (morphT < 0.99) {
        await placeByBottom(layers, await applyOpacity(stage4Scaled, 1 - morphT), 480, BASE_BOTTOM_Y);
      }
      if (morphT > 0.01) {
        await placeByBottom(layers, await applyOpacity(stage5Scaled, morphT), 480, BASE_BOTTOM_Y);
      }

      // Falling finely-chopped hazelnut crumbs fade smoothly into stage5's real embedded hazelnuts
      const crumbFade = 1 - easeInOutCubic(clamp((f - 96) / 7));
      if (crumbFade > 0.02) {
        for (let i = 0; i < crumbSpecs.length; i++) {
          const c = crumbSpecs[i];
          if (f < c.startF) continue;
          const ct = easeOutCubic((f - c.startF) / (c.endF - c.startF));
          const cy = lerp(-30, c.yEnd, ct);
          const rot = lerp(c.rotS, c.rotE, ct);
          const rotCrumb = await sharp(crumbBufs[i])
            .rotate(rot, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .png()
            .toBuffer();
          await placeCentered(layers, await applyOpacity(rotCrumb, crumbFade), c.x, cy);
        }
      }
    }

    // ------------------------------------------------------------------
    // FRAMES 106..119: Sections 6 & 7 (Glide & land smoothly on real stoneware ceramic plate!)
    // ------------------------------------------------------------------
    else {
      const landT = easeInOutCubic(clamp((f - 109) / 9));
      const floatBottomY = lerp(BASE_BOTTOM_Y, 558, landT);

      if (landT < 0.99) {
        await placeByBottom(layers, await applyOpacity(stage5Scaled, 1 - landT), 480, floatBottomY);
      }
      if (landT > 0.01) {
        const plateBottomY = lerp(655, 620, landT);
        await placeByBottom(layers, await applyOpacity(stage6Scaled, landT), 480, plateBottomY);
      }
    }

    const frameName = `frame_${String(f + 1).padStart(3, '0')}.webp`;
    await sharp({
      create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite(layers)
      .webp({ quality: 84, alphaQuality: 92 })
      .toFile(path.join(FRAMES_DIR, frameName));

    if ((f + 1) % 20 === 0 || f === 0) {
      console.log(`  Rendered ${frameName}`);
    }
  }

  console.log('Done! All 120 unified Michelin-star WebP frames rebuilt cleanly.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
