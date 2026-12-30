/* ==========================================================================
   GRID / Paji's Cafe — Liquid-Smooth Lenis-Style Scroll & Sub-Frame Canvas Engine
   ========================================================================== */

(() => {
  const TOTAL_FRAMES = 120;
  const FRAME_WIDTH = 960;
  const FRAME_HEIGHT = 720;
  const FRAME_VERSION = 'v=3';

  // Exact frame checkpoints mapped to each chapter's viewport center
  const CHAPTER_FRAMES = [
    { id: 'hero', frame: 0 },              // 001: Plain golden waffle in right hero ring
    { id: 'cold-on-gold', frame: 36 },     // 037: Vanilla bean scoop landed on warm waffle
    { id: 'bright-by-nature', frame: 58 }, // 059: Ruby strawberries tucked around scoop
    { id: 'poured-to-finish', frame: 80 }, // 081: Silky dark chocolate pouring & draping scoop
    { id: 'crunch-on-top', frame: 102 },   // 103: Chopped roasted hazelnuts landed on glaze
    { id: 'crafted-strip', frame: 109 },   // 110: Finished waffle gliding cleanly past medallions
    { id: 'made-to-indulge', frame: 119 }, // 120: Plated on stoneware ceramic dish
  ];

  // Exact measured non-transparent bounding centroid of frame_001.webp (960x720)
  const HERO_WAFFLE_CX = 0.702604;
  const HERO_WAFFLE_CY = 0.50625;
  const HERO_WAFFLE_SPAN_W = 0.421875;

  const canvas = document.getElementById('waffle-stage');
  const stageLayer = document.querySelector('.waffle-stage-layer');
  const preloadBar = document.getElementById('preload-bar');
  const scrollRail = document.getElementById('scroll-rail');
  const railDots = Array.from(document.querySelectorAll('.rail-dot'));
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const chapters = Array.from(document.querySelectorAll('.chapter[data-chapter]'));
  const storyWrap = document.getElementById('story-chapters');
  const heroRing = document.getElementById('hero-ring-wrap');
  const heroSection = document.getElementById('hero');

  if (!canvas || !storyWrap) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  const frames = new Array(TOTAL_FRAMES);
  let loadedCount = 0;
  let currentFrameFloat = 0;
  let lastDrawnKey = '';

  // Smooth virtual wheel scroll state (Lenis-style exponential silk damping)
  let smoothScrollActive = false;
  let smoothTargetY = window.scrollY;
  let smoothCurrentY = window.scrollY;
  let smoothVelocity = 0;
  let lastTime = performance.now();

  // Cached chapter layout metrics (recomputed on resize for zero layout thrash inside rAF!)
  let chapterMetrics = [];
  let footerTopDoc = 0;

  function maxScrollY() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function hasOpenOverlay() {
    return document.body.style.overflow === 'hidden';
  }

  function frameUrl(index) {
    const num = String(index + 1).padStart(3, '0');
    return `assets/frames/frame_${num}.webp?${FRAME_VERSION}`;
  }

  function measureLayout() {
    const vh = window.innerHeight;
    chapterMetrics = CHAPTER_FRAMES.map((cfg, idx) => {
      const el = document.getElementById(cfg.id);
      if (!el) return { id: cfg.id, top: idx * vh, height: vh, anchorY: idx * vh, frame: cfg.frame };
      const top = el.offsetTop;
      const height = el.offsetHeight;
      const anchorY = idx === 0 ? 0 : Math.max(0, top - vh * 0.04);
      return {
        id: cfg.id,
        el,
        copyEl: el.querySelector('.chapter-copy, .strip-inner, .finale-header'),
        bgEl: el.querySelector('.bg-media-right, .vermilion-editorial, .crunch-card-wrap'),
        top,
        height,
        anchorY,
        frame: cfg.frame,
      };
    });

    const footer = document.querySelector('.site-footer');
    footerTopDoc = footer ? footer.offsetTop : document.documentElement.scrollHeight;
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = FRAME_WIDTH * dpr;
    canvas.height = FRAME_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lastDrawnKey = '';
    drawBlendedFrame(currentFrameFloat);
  }

  function getLoadedFrame(index) {
    const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, index));
    let img = frames[clamped];
    if (img && img.complete && img.naturalWidth) return img;
    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      const prev = frames[clamped - offset];
      if (prev && prev.complete && prev.naturalWidth) return prev;
      const next = frames[clamped + offset];
      if (next && next.complete && next.naturalWidth) return next;
    }
    return null;
  }

  /**
   * Sub-frame dual-image blending: eliminates 120-frame integer stepping so every
   * single pixel of scroll glides continuously at 60-120 FPS!
   */
  function drawBlendedFrame(frameFloat) {
    const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, frameFloat));
    const idxA = Math.floor(clamped);
    const idxB = Math.min(TOTAL_FRAMES - 1, idxA + 1);
    const frac = clamped - idxA;

    // Quantize blend key to 1/20th of a frame for crisp perf without redundant redraws
    const qFrac = Math.round(frac * 20) / 20;
    const key = `${idxA}_${qFrac}`;
    if (key === lastDrawnKey) return;

    const imgA = getLoadedFrame(idxA);
    if (!imgA) return;
    const imgB = qFrac > 0.02 && idxB !== idxA ? getLoadedFrame(idxB) : null;

    ctx.clearRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
    ctx.globalAlpha = 1;
    ctx.drawImage(imgA, 0, 0, FRAME_WIDTH, FRAME_HEIGHT);

    if (imgB && imgB !== imgA) {
      ctx.globalAlpha = qFrac;
      ctx.drawImage(imgB, 0, 0, FRAME_WIDTH, FRAME_HEIGHT);
      ctx.globalAlpha = 1;
    }

    lastDrawnKey = key;
  }

  function loadFrame(index) {
    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        frames[index] = img;
        loadedCount++;
        if (preloadBar) {
          const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
          preloadBar.style.width = `${pct}%`;
          if (loadedCount >= TOTAL_FRAMES) {
            preloadBar.classList.add('is-done');
          }
        }
        if (index === 0) {
          lastDrawnKey = '';
          drawBlendedFrame(currentFrameFloat);
        }
        resolve();
      };
      img.onerror = () => {
        loadedCount++;
        resolve();
      };
      img.src = frameUrl(index);
    });
  }

  async function preloadAllFrames() {
    await loadFrame(0);
    const priority = [];
    const rest = [];
    for (let i = 1; i < TOTAL_FRAMES; i++) {
      if (i % 4 === 0 || i === TOTAL_FRAMES - 1) priority.push(i);
      else rest.push(i);
    }

    const loadBatch = async (indices, batchSize) => {
      for (let i = 0; i < indices.length; i += batchSize) {
        await Promise.all(indices.slice(i, i + batchSize).map(loadFrame));
      }
    };

    await loadBatch(priority, 10);
    await loadBatch(rest, 14);
  }

  function smoothstep(x) {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  }

  function computeTargetFrame(scrollY) {
    if (!chapterMetrics.length) return 0;
    if (scrollY <= chapterMetrics[0].anchorY) return chapterMetrics[0].frame;
    const last = chapterMetrics[chapterMetrics.length - 1];
    if (scrollY >= last.anchorY) return last.frame;

    for (let i = 0; i < chapterMetrics.length - 1; i++) {
      const a = chapterMetrics[i];
      const b = chapterMetrics[i + 1];
      if (scrollY >= a.anchorY && scrollY <= b.anchorY) {
        const span = Math.max(1, b.anchorY - a.anchorY);
        const t = (scrollY - a.anchorY) / span;
        return a.frame + (b.frame - a.frame) * t;
      }
    }
    return last.frame;
  }

  function syncHeroRingGeometry() {
    if (!heroRing || !canvas || !heroSection) return;
    const vw = document.documentElement.clientWidth;

    if (vw <= 1024) {
      // On tablet & mobile, hero waffle is shifted left by -20.26% & scaled up so it fills the lower stage boldly
      const cw = canvas.offsetWidth || 360;
      const mobileHeroScale = vw <= 640 ? 1.28 : 1.14;
      const mobileHeroShiftX = -Math.round((HERO_WAFFLE_CX - 0.5) * cw * mobileHeroScale);
      const prevTransform = canvas.style.transform;
      canvas.style.transform = `translate3d(${mobileHeroShiftX}px, 0, 0) scale(${mobileHeroScale})`;

      const cRect = canvas.getBoundingClientRect();
      const hRect = heroSection.getBoundingClientRect();
      const scrollOffset = window.scrollY;
      const ringCenterX = (cRect.left - hRect.left) + cRect.width * HERO_WAFFLE_CX;
      const ringCenterY = (cRect.top - (hRect.top + scrollOffset)) + scrollOffset + cRect.height * HERO_WAFFLE_CY;
      const ringSize = Math.round(cRect.width * HERO_WAFFLE_SPAN_W * 1.26);

      canvas.style.transform = prevTransform;
      heroRing.style.left = `${Math.round(ringCenterX)}px`;
      heroRing.style.top = `${Math.round(ringCenterY)}px`;
      heroRing.style.width = `${ringSize}px`;
      heroRing.style.opacity = '0.92';
      return;
    }

    const prevTransform = canvas.style.transform;
    const heroScale = 1.32;
    const heroShiftX = Math.round(vw * 0.04);
    const heroShiftY = 10;
    canvas.style.transform = `translate3d(${heroShiftX}px, ${heroShiftY}px, 0) scale(${heroScale})`;

    const cRect = canvas.getBoundingClientRect();
    const hRect = heroSection.getBoundingClientRect();
    const scrollOffset = window.scrollY;

    const ringCenterX = (cRect.left - hRect.left) + cRect.width * HERO_WAFFLE_CX;
    const ringCenterY = (cRect.top - (hRect.top + scrollOffset)) + scrollOffset + cRect.height * HERO_WAFFLE_CY;
    const ringSize = Math.round(cRect.width * HERO_WAFFLE_SPAN_W * 1.24);

    canvas.style.transform = prevTransform;

    heroRing.style.left = `${Math.round(ringCenterX)}px`;
    heroRing.style.top = `${Math.round(ringCenterY)}px`;
    heroRing.style.width = `${ringSize}px`;
    heroRing.style.opacity = '1';
  }

  function updateStageAndParallax(activeY) {
    if (!stageLayer) return;
    const vh = window.innerHeight;
    const vw = document.documentElement.clientWidth;

    if (vw > 1024) {
      let shiftX = 0;
      let shiftY = 0;
      let scale = 1;

      // Smooth hero right-to-center glide (Frames 0..18)
      const smoothHero = smoothstep(1 - currentFrameFloat / 18);
      shiftX = smoothHero * vw * 0.04;
      shiftY = smoothHero * 10;
      scale = 1 + smoothHero * 0.32;

      // Smooth Section 6 (#crafted-strip) glide using cached layout (zero DOM thrash!)
      const stripM = chapterMetrics[5];
      if (stripM) {
        const stripTopInView = stripM.top - activeY;
        const stripCenter = stripTopInView + stripM.height * 0.45;
        const dist = Math.abs(stripCenter - vh * 0.5);
        const smooth = smoothstep(1 - dist / (vh * 0.68));
        shiftY = Math.max(shiftY, smooth * Math.min(126, vh * 0.16));
        scale = Math.min(scale, 1 - smooth * 0.22);
      }

      // Smooth Section 7 (#made-to-indulge) plate landing
      const finaleM = chapterMetrics[6];
      if (finaleM) {
        const finaleTopInView = finaleM.top - activeY;
        const smoothF = smoothstep((vh * 0.68 - finaleTopInView) / (vh * 0.58));
        shiftY = Math.max(shiftY, smoothF * Math.min(64, vh * 0.075));
        const finaleTargetScale = vh < 800 ? 0.86 : 0.94;
        scale = Math.min(scale, 1 - smoothF * (1 - finaleTargetScale));
      }

      // Subtle living micro-tilt from scroll velocity (clamped to ±1.4deg for tactile silk feel)
      const velTilt = reducedMotion ? 0 : Math.max(-1.4, Math.min(1.4, smoothVelocity * 0.00055));

      canvas.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${velTilt.toFixed(2)}deg)`;

      // Subtle editorial depth parallax on section copy & backdrops (pure GPU transform)
      if (!reducedMotion) {
        for (let i = 1; i < chapterMetrics.length; i++) {
          const m = chapterMetrics[i];
          const progress = (activeY + vh * 0.5 - (m.top + m.height * 0.5)) / vh;
          const clampedP = Math.max(-1.2, Math.min(1.2, progress));
          if (m.bgEl) {
            m.bgEl.style.transform = `translate3d(0, ${(clampedP * -22).toFixed(1)}px, 0)`;
          }
          if (m.copyEl) {
            const distFade = Math.max(0.25, 1 - Math.abs(clampedP) * 0.55);
            m.copyEl.style.transform = `translate3d(0, ${(clampedP * 14).toFixed(1)}px, 0)`;
            m.copyEl.style.opacity = distFade.toFixed(3);
          }
        }
      }
    } else {
      // Tablet & Mobile (<= 1024px): keep Hero waffle dead-center horizontally by compensating
      // for frame_001's 70.26% X centroid, smoothly easing to 0 by Frame 20!
      const cw = canvas.offsetWidth || 360;
      const smoothHero = smoothstep(1 - currentFrameFloat / 20);
      const targetHeroScale = vw <= 640 ? 1.28 : 1.14;
      const mobileScale = 1 + smoothHero * (targetHeroScale - 1);
      const mobileShiftX = -smoothHero * (HERO_WAFFLE_CX - 0.5) * cw * mobileScale;
      canvas.style.transform = `translate3d(${mobileShiftX.toFixed(1)}px, 0, 0) scale(${mobileScale.toFixed(3)})`;

      // Reset any desktop inline parallax transforms cleanly on mobile/tablet
      for (let i = 1; i < chapterMetrics.length; i++) {
        const m = chapterMetrics[i];
        if (m.bgEl && m.bgEl.style.transform) m.bgEl.style.transform = '';
        if (m.copyEl) {
          if (m.copyEl.style.transform) m.copyEl.style.transform = '';
          if (m.copyEl.style.opacity) m.copyEl.style.opacity = '';
        }
      }
    }

    const footerTopInView = footerTopDoc - activeY;
    if (footerTopInView < vh * 0.92) {
      const fade = Math.max(0, Math.min(1, (footerTopInView - vh * 0.45) / (vh * 0.47)));
      stageLayer.style.opacity = fade.toFixed(3);
    } else {
      stageLayer.style.opacity = '1';
    }
  }

  function updateActiveChapter(activeY) {
    const midY = activeY + window.innerHeight * 0.46;
    let activeIdx = 0;

    for (let i = 0; i < chapterMetrics.length; i++) {
      const m = chapterMetrics[i];
      if (midY >= m.top && midY <= m.top + m.height) {
        activeIdx = i;
        break;
      }
    }

    const activeSection = chapters[activeIdx];
    if (!activeSection) return;
    const isDark = activeSection.dataset.theme === 'dark';

    if (scrollRail) scrollRail.classList.toggle('is-light', isDark);

    railDots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === activeIdx);
      dot.setAttribute('aria-current', i === activeIdx ? 'true' : 'false');
    });

    const sectionId = activeSection.id;
    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('is-active', target === sectionId);
    });
  }

  function smoothScrollToY(destY) {
    const clamped = Math.max(0, Math.min(maxScrollY(), destY));
    if (reducedMotion) {
      window.scrollTo(0, clamped);
      smoothCurrentY = clamped;
      smoothTargetY = clamped;
      return;
    }
    smoothCurrentY = window.scrollY;
    smoothTargetY = clamped;
    smoothScrollActive = true;
  }

  // Liquid-smooth wheel inertia (Lenis-style silk deceleration)
  if (!reducedMotion && !isTouchDevice) {
    window.addEventListener(
      'wheel',
      (e) => {
        if (hasOpenOverlay() || e.ctrlKey) return;
        if (e.target.closest('.drawer, .center-modal, .concierge-popover')) return;
        e.preventDefault();
        if (!smoothScrollActive) {
          smoothCurrentY = window.scrollY;
          smoothTargetY = window.scrollY;
        }
        let delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
        // Clamp extreme wheel spikes so flick scrolling glides instead of jumping
        delta = Math.max(-220, Math.min(220, delta));
        smoothTargetY = Math.max(0, Math.min(maxScrollY(), smoothTargetY + delta * 0.85));
        smoothScrollActive = true;
      },
      { passive: false }
    );
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!smoothScrollActive) {
        smoothCurrentY = window.scrollY;
        smoothTargetY = window.scrollY;
      }
    },
    { passive: true }
  );

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href')?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      smoothScrollToY(target.offsetTop);
    });
  });

  railDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetId = dot.dataset.target;
      const el = targetId ? document.getElementById(targetId) : null;
      if (el) smoothScrollToY(el.offsetTop);
    });
  });

  // Unified 60-120Hz delta-time animation loop (scroll + sub-frame canvas + parallax 100% locked!)
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    const prevY = smoothCurrentY;
    if (smoothScrollActive) {
      const scrollEase = 1 - Math.exp(-6.4 * dt);
      smoothCurrentY += (smoothTargetY - smoothCurrentY) * scrollEase;
      if (Math.abs(smoothTargetY - smoothCurrentY) < 0.25) {
        smoothCurrentY = smoothTargetY;
        smoothScrollActive = false;
      }
      window.scrollTo(0, smoothCurrentY);
    } else {
      smoothCurrentY = window.scrollY;
    }

    const instVel = (smoothCurrentY - prevY) / dt;
    smoothVelocity += (instVel - smoothVelocity) * (1 - Math.exp(-10 * dt));

    const targetFrame = computeTargetFrame(smoothCurrentY);
    if (reducedMotion) {
      currentFrameFloat = targetFrame;
    } else {
      const frameEase = 1 - Math.exp(-11 * dt);
      currentFrameFloat += (targetFrame - currentFrameFloat) * frameEase;
      if (Math.abs(targetFrame - currentFrameFloat) < 0.005) {
        currentFrameFloat = targetFrame;
      }
    }

    drawBlendedFrame(currentFrameFloat);
    updateStageAndParallax(smoothCurrentY);
    updateActiveChapter(smoothCurrentY);

    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', () => {
    measureLayout();
    resizeCanvas();
    syncHeroRingGeometry();
    updateStageAndParallax(window.scrollY);
    updateActiveChapter(window.scrollY);
  });

  measureLayout();
  resizeCanvas();
  syncHeroRingGeometry();
  updateActiveChapter(window.scrollY);
  preloadAllFrames();
  requestAnimationFrame(loop);
})();
