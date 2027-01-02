/* ==========================================================================
   Space Cabin Multi-Layer Pixel Live Wallpaper — Blog Native Engine
   Faithfully ported from space-wallpaper-demo / BLOG_INTEGRATION.md:
   - Exact 7-layer pixel-locked composition (1024x576, imageSmoothingEnabled=false)
   - 4x4 Bayer-dithered cosmic aurora + sequential constellations + micro/diamond stars
   - Pixel shooting stars (click sky to launch!) + distant cruising pixel starship
   - Planet occluders + mid-space drifting pixel sprites (astronaut/UFO/jellyfish/fish/etc.)
   - Dual-trace CRT oscilloscope masked cleanly behind cabin_fg.png
   - CCTV sweeping scan cone with lit dust + glasses glint + phone glow
   - Ultra-light WebP assets, visibilitychange pause, touch auto-parallax
   ========================================================================== */
(function () {
  "use strict";

  const canvas = document.getElementById("space-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const BASE_W = 1024;
  const BASE_H = 576;
  const OVERSCAN = 16;
  canvas.width = BASE_W;
  canvas.height = BASE_H;
  ctx.imageSmoothingEnabled = false;

  const basePath = (document.body && document.body.dataset.base) || ".";
  const imgUrl = (name) => `${basePath}/assets/img/${name}`;

  const reducedMotionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = reducedMotionMq.matches;
  const isTouch = window.matchMedia("(pointer: coarse)").matches;

  const config = {
    stars: true,
    meteors: true,
    floaters: true,
    cosmos: true,
    character: true,
    camera: true,
    graph: true,
    festival: true,
    parallax: !reducedMotion,
    starIntensity: 1.0,
    meteorRate: 1.0,
    dustCount: 30,
  };

  // --- Responsive Cover Sizing (2.8% overscan prevents edge gaps during parallax) ---
  let mouseX = 0, mouseY = 0;
  let smoothX = 0, smoothY = 0;

  function onMouseMove(e) {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }
  if (!isTouch) {
    window.addEventListener("mousemove", onMouseMove, { passive: true });
  }

  function resizeCanvas() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.max(vw / BASE_W, vh / BASE_H);
    const extra = config.parallax ? 1.028 : 1.0;
    canvas.style.width = Math.ceil(BASE_W * scale * extra) + "px";
    canvas.style.height = Math.ceil(BASE_H * scale * extra) + "px";
  }
  window.addEventListener("resize", resizeCanvas, { passive: true });
  window.addEventListener("orientationchange", () => setTimeout(resizeCanvas, 120));
  document.addEventListener("fullscreenchange", () => setTimeout(resizeCanvas, 60));
  resizeCanvas();

  // --- Progressive Lightweight WebP Layer Loader ---
  function onAssetLoaded() {
    if (reducedMotion && !isCanvasOccluded()) {
      renderStaticFrame();
    }
  }

  function loadImg(name) {
    const img = new Image();
    img.decoding = "async";
    img.addEventListener("load", onAssetLoaded, { once: true });
    img.src = imgUrl(name);
    return img;
  }

  const posterImg = loadImg("space-poster.webp");
  let spaceBgImg = null;
  let planetsFgImg = null;
  let cabinFgImg = null;
  let asteroidLeftImg = null;
  let layersRequested = false;

  function loadParallaxLayers() {
    if (layersRequested) return;
    layersRequested = true;
    spaceBgImg = loadImg("space-bg.webp");
    planetsFgImg = loadImg("planets-fg.webp");
    cabinFgImg = loadImg("cabin-fg.webp");
    asteroidLeftImg = loadImg("asteroid-left.webp");
    ensureMiuSprite();
  }

  posterImg.addEventListener("load", () => {
    if ("requestIdleCallback" in window) {
      requestIdleCallback(loadParallaxLayers, { timeout: 600 });
    } else {
      setTimeout(loadParallaxLayers, 120);
    }
  });
  setTimeout(loadParallaxLayers, 900);

  function allLayersReady() {
    return Boolean(
      spaceBgImg && spaceBgImg.complete && spaceBgImg.naturalWidth > 0 &&
      planetsFgImg && planetsFgImg.complete && planetsFgImg.naturalWidth > 0 &&
      cabinFgImg && cabinFgImg.complete && cabinFgImg.naturalWidth > 0 &&
      asteroidLeftImg && asteroidLeftImg.complete && asteroidLeftImg.naturalWidth > 0
    );
  }

  // --- Pixel Grid & Window Clip Helpers ---
  const snap2 = (v) => Math.round(v * 0.5) * 2;

  function clipCenterWindow(c) {
    const x = 258, y = 70, w = 500, h = 348, r = 34;
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
    c.clip();
  }

  function clipLeftWindow(c) {
    c.beginPath();
    c.moveTo(0, 70);
    c.lineTo(156, 70);
    c.quadraticCurveTo(190, 70, 190, 104);
    c.lineTo(190, 412);
    c.lineTo(0, 412);
    c.closePath();
    c.clip();
  }

  // --- 4x4 Bayer-Dithered Cosmic Aurora (Native 2x2 Pixel Grid, Hoisted x-Only Trig) ---
  const BAYER_THRESH = [
    new Float32Array([0.5 / 16, 8.5 / 16, 2.5 / 16, 10.5 / 16]),
    new Float32Array([12.5 / 16, 4.5 / 16, 14.5 / 16, 6.5 / 16]),
    new Float32Array([3.5 / 16, 11.5 / 16, 1.5 / 16, 9.5 / 16]),
    new Float32Array([15.5 / 16, 7.5 / 16, 13.5 / 16, 5.5 / 16]),
  ];
  const AUR_W = 250;
  const AUR_H = 160;
  const aurCanvas = document.createElement("canvas");
  aurCanvas.width = AUR_W;
  aurCanvas.height = AUR_H;
  const aurCtx = aurCanvas.getContext("2d");
  const aurImgData = aurCtx.createImageData(AUR_W, AUR_H);
  const aurBuf32 = new Uint32Array(aurImgData.data.buffer);
  const AURORA_COLORS = [
    0x00000000,
    0x22b8685c, // subtle indigo-periwinkle
    0x2ae07a9c, // dreamy lavender-violet
    0x26c086e6, // soft dusty rose-pink
  ];
  // Precomputed x-only & y-only lookup buffers (eliminates 240k+ trig calls per 70ms update)
  const aurNx = new Float32Array(AUR_W);
  const aurEdgeFade = new Float32Array(AUR_W);
  const aurR1 = new Float32Array(AUR_W);
  const aurR2 = new Float32Array(AUR_W);
  const aurInvW1 = new Float32Array(AUR_W);
  const aurShadeSinX = new Float32Array(AUR_W);
  const aurShadeCosX = new Float32Array(AUR_W);
  const aurSinY = new Float32Array(AUR_H);
  const aurCosY = new Float32Array(AUR_H);
  for (let x = 0; x < AUR_W; x++) {
    const nx = x / AUR_W;
    aurNx[x] = nx;
    aurEdgeFade[x] = Math.sin(nx * Math.PI);
  }
  for (let y = 0; y < AUR_H; y++) {
    const angleY = (y / AUR_H) * 3.0;
    aurSinY[y] = Math.sin(angleY);
    aurCosY[y] = Math.cos(angleY);
  }
  let lastAuroraUpdate = -1;

  function updateAndDrawAurora(t, dx, dy) {
    if (lastAuroraUpdate < 0 || t - lastAuroraUpdate >= 0.07 || t < lastAuroraUpdate) {
      lastAuroraUpdate = t;
      aurBuf32.fill(0);

      // Hoist ALL x-only trig outside the y loop (AUR_W iterations instead of AUR_H * AUR_W)
      const t24 = t * 0.24;
      const t19 = t * 0.19;
      const t18 = t * 0.18;
      const t22 = t * 0.22;
      const t30 = t * 0.30;
      const t32 = t * 0.32;
      for (let x = 0; x < AUR_W; x++) {
        const nx = aurNx[x];
        aurR1[x] = 0.56 + 0.14 * Math.sin(nx * 5.2 + t24) + 0.06 * Math.cos(nx * 9.8 - t19);
        aurR2[x] = 0.36 + 0.12 * Math.cos(nx * 4.1 - t18) + 0.05 * Math.sin(nx * 8.4 + t22);
        aurInvW1[x] = 1.0 / (0.13 + 0.04 * Math.sin(nx * 6.0 + t30));
        const shadeA = nx * 7.5 + t32;
        aurShadeSinX[x] = Math.sin(shadeA);
        aurShadeCosX[x] = Math.cos(shadeA);
      }

      for (let y = 0; y < AUR_H; y++) {
        const ny = y / AUR_H;
        const bRow = BAYER_THRESH[y & 3];
        const rowOff = y * AUR_W;
        const sinY = aurSinY[y];
        const cosY = aurCosY[y];
        for (let x = 0; x < AUR_W; x++) {
          const d1 = Math.abs(ny - aurR1[x]) * aurInvW1[x];
          const d2 = Math.abs(ny - aurR2[x]) * 10.0;
          const v1 = d1 < 1.0 ? (1.0 - d1 * d1) * 0.85 : 0.0;
          const v2 = d2 < 1.0 ? (1.0 - d2 * d2) * 0.62 : 0.0;
          const intensity = (v1 > v2 ? v1 : v2) * aurEdgeFade[x];
          if (intensity <= 0.08) continue;
          if (intensity * 0.72 > bRow[x & 3]) {
            const shade = aurShadeSinX[x] * cosY + aurShadeCosX[x] * sinY;
            aurBuf32[rowOff + x] = AURORA_COLORS[shade > 0.35 ? 3 : shade > -0.25 ? 2 : 1];
          }
        }
      }
      aurCtx.putImageData(aurImgData, 0, 0);
    }

    ctx.save();
    clipCenterWindow(ctx);
    ctx.globalCompositeOperation = "lighter";
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(aurCanvas, 258 + dx, 70 + dy, AUR_W * 2, AUR_H * 2);
    ctx.restore();

    ctx.save();
    clipLeftWindow(ctx);
    ctx.globalCompositeOperation = "lighter";
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(aurCanvas, 40, 0, 96, 150, -2 + dx, 70 + dy, 192, 300);
    ctx.restore();
  }

  // --- Stars & Sequential Constellations ---
  const DIAMOND_STARS = [
    { x: 342, y: 261, win: "center", speed: 1.5, phase: 0.2 },
    { x: 582, y: 345, win: "center", speed: 1.25, phase: 2.1 },
  ];

  const PINK_STARS = [
    { x: 116, y: 274, win: "left",   r: 4, speed: 1.4,  phase: 0.5, rgb: [216, 198, 255] },
    { x: 162, y: 365, win: "left",   r: 4, speed: 1.1,  phase: 2.4, rgb: [255, 192, 232] },
    { x: 284, y: 273, win: "center", r: 5, speed: 1.6,  phase: 1.1, rgb: [210, 205, 255] },
    { x: 366, y: 279, win: "center", r: 5, speed: 1.3,  phase: 3.0, rgb: [255, 188, 225] },
    { x: 366, y: 331, win: "center", r: 4, speed: 1.8,  phase: 0.8, rgb: [255, 190, 228] },
    { x: 363, y: 373, win: "center", r: 4, speed: 1.2,  phase: 4.1, rgb: [248, 198, 238] },
    { x: 409, y: 214, win: "center", r: 5, speed: 1.5,  phase: 2.2, rgb: [205, 212, 255] },
    { x: 461, y: 212, win: "center", r: 5, speed: 1.7,  phase: 5.0, rgb: [255, 196, 232] },
    { x: 491, y: 282, win: "center", r: 5, speed: 1.1,  phase: 1.7, rgb: [255, 192, 228] },
    { x: 469, y: 317, win: "center", r: 4, speed: 1.9,  phase: 3.6, rgb: [255, 192, 228] },
    { x: 608, y: 221, win: "center", r: 5, speed: 1.4,  phase: 0.3, rgb: [212, 216, 255] },
    { x: 641, y: 163, win: "center", r: 5, speed: 1.25, phase: 2.8, rgb: [255, 192, 228] },
    { x: 652, y: 236, win: "center", r: 4, speed: 1.65, phase: 4.5, rgb: [255, 198, 232] },
    { x: 724, y: 171, win: "center", r: 5, speed: 1.35, phase: 1.9, rgb: [255, 192, 228] },
  ];

  const CONSTELLATIONS = [
    [[284, 273], [342, 261], [409, 214], [461, 212], [491, 282]],
    [[366, 279], [366, 331], [363, 373], [469, 317], [491, 282]],
    [[608, 221], [641, 163], [724, 171], [652, 236]],
    [[409, 214], [461, 212], [608, 221], [652, 236]],
  ];
  let activeConstellation = { idx: 0, start: 1.8, duration: 5.5 };
  let nextConstellationAt = 9.0;

  const MICRO_STARS_LEFT = [];
  const MICRO_STARS_CENTER = [];
  for (let i = 0; i < 54; i++) {
    const win = i < 14 ? "left" : "center";
    const star = {
      win,
      x: snap2(win === "left" ? 10 + Math.random() * 172 : 264 + Math.random() * 484),
      y: snap2(win === "left" ? 78 + Math.random() * 255 : 78 + Math.random() * 326),
      speed: 0.7 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      pink: Math.random() < 0.22,
    };
    if (win === "left") MICRO_STARS_LEFT.push(star);
    else MICRO_STARS_CENTER.push(star);
  }

  const PINK_STARS_LEFT = PINK_STARS.filter((s) => s.win === "left");
  const PINK_STARS_CENTER = PINK_STARS.filter((s) => s.win !== "left");
  const DIAMOND_STARS_LEFT = DIAMOND_STARS.filter((s) => s.win === "left");
  const DIAMOND_STARS_CENTER = DIAMOND_STARS.filter((s) => s.win !== "left");

  // Assumes caller already clipped window & set globalCompositeOperation = "lighter"
  function drawPixelCrossSparkleBatch(x, y, armCells, alpha, rgb) {
    if (alpha <= 0.04) return;
    const sx = snap2(x);
    const sy = snap2(y);
    const [r, g, b] = rgb;
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.95, alpha)})`;
    ctx.fillRect(sx, sy, 2, 2);
    for (let k = 1; k <= armCells; k++) {
      const falloff = alpha * (1 - k / (armCells + 1));
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${falloff * 0.85})`;
      ctx.fillRect(sx - k * 2, sy, 2, 2);
      ctx.fillRect(sx + k * 2, sy, 2, 2);
      ctx.fillRect(sx, sy - k * 2, 2, 2);
      ctx.fillRect(sx, sy + k * 2, 2, 2);
      if (k === 1 && armCells >= 2) {
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${falloff * 0.35})`;
        ctx.fillRect(sx - 2, sy - 2, 2, 2);
        ctx.fillRect(sx + 2, sy - 2, 2, 2);
        ctx.fillRect(sx - 2, sy + 2, 2, 2);
        ctx.fillRect(sx + 2, sy + 2, 2, 2);
      }
    }
  }

  // Assumes caller already clipped window & set globalCompositeOperation = "lighter"
  function drawDiamondStarBatch(ds, t, dx, dy) {
    const wave = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * ds.speed + ds.phase));
    const alpha = wave * config.starIntensity;
    const sx = snap2(ds.x + dx);
    const sy = snap2(ds.y + dy);
    const vArm = Math.max(2, Math.round(2 + wave * 3));
    const hArm = Math.max(1, Math.round(1 + wave * 2));
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.95, alpha * 0.9)})`;
    ctx.fillRect(sx, sy, 2, 2);
    for (let k = 1; k <= vArm; k++) {
      const a = alpha * (1 - k / (vArm + 1.2));
      ctx.fillStyle = `rgba(225, 234, 255, ${a})`;
      ctx.fillRect(sx, sy - k * 2, 2, 2);
      ctx.fillRect(sx, sy + k * 2, 2, 2);
    }
    for (let k = 1; k <= hArm; k++) {
      const a = alpha * (1 - k / (hArm + 1.2));
      ctx.fillStyle = `rgba(215, 224, 255, ${a})`;
      ctx.fillRect(sx - k * 2, sy, 2, 2);
      ctx.fillRect(sx + k * 2, sy, 2, 2);
    }
    ctx.fillStyle = `rgba(185, 200, 255, ${alpha * 0.35})`;
    ctx.fillRect(sx - 2, sy - 2, 2, 2);
    ctx.fillRect(sx + 2, sy - 2, 2, 2);
    ctx.fillRect(sx - 2, sy + 2, 2, 2);
    ctx.fillRect(sx + 2, sy + 2, 2, 2);
  }

  function drawStarWindowPass(winName, microList, pinkList, diamondList, t, dx, dy) {
    ctx.save();
    if (winName === "left") clipLeftWindow(ctx);
    else clipCenterWindow(ctx);

    for (let i = 0; i < microList.length; i++) {
      const ms = microList[i];
      const a = (0.12 + 0.58 * (0.5 + 0.5 * Math.sin(t * ms.speed + ms.phase))) * config.starIntensity;
      ctx.fillStyle = ms.pink
        ? `rgba(255, 198, 232, ${Math.min(0.88, a)})`
        : `rgba(225, 232, 255, ${Math.min(0.88, a)})`;
      ctx.fillRect(snap2(ms.x + dx), snap2(ms.y + dy), 2, 2);
    }

    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < pinkList.length; i++) {
      const st = pinkList[i];
      const wave = 0.5 + 0.5 * Math.sin(t * st.speed + st.phase);
      const alpha = (0.14 + 0.62 * wave) * config.starIntensity;
      drawPixelCrossSparkleBatch(st.x + dx, st.y + dy, st.r >= 5 ? 2 : 1, alpha, st.rgb);
    }
    for (let i = 0; i < diamondList.length; i++) {
      drawDiamondStarBatch(diamondList[i], t, dx, dy);
    }
    ctx.restore();
  }

  function drawConstellations(t, dx, dy) {
    if (t >= nextConstellationAt) {
      activeConstellation = {
        idx: (activeConstellation.idx + 1 + Math.floor(Math.random() * 2)) % CONSTELLATIONS.length,
        start: t,
        duration: 5.0 + Math.random() * 2.2,
      };
      nextConstellationAt = t + activeConstellation.duration + 4.2 + Math.random() * 4.5;
    }
    const elapsedC = t - activeConstellation.start;
    const duration = activeConstellation.duration;
    if (elapsedC < 0 || elapsedC > duration) return;

    const p = elapsedC / duration;
    const masterAlpha = Math.sin(p * Math.PI) * 0.45 * config.starIntensity;
    const pts = CONSTELLATIONS[activeConstellation.idx];

    ctx.save();
    clipCenterWindow(ctx);
    ctx.globalCompositeOperation = "lighter";
    const segCount = pts.length - 1;
    const revealProgress = Math.min(1, p * 2.3);
    for (let i = 0; i < segCount; i++) {
      const segStart = i / segCount;
      const segP = Math.max(0, Math.min(1, (revealProgress - segStart) * segCount));
      if (segP <= 0) continue;
      const x0 = pts[i][0] + dx, y0 = pts[i][1] + dy;
      const x1 = pts[i + 1][0] + dx, y1 = pts[i + 1][1] + dy;
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(1, Math.floor((dist * segP) / 6));
      for (let s = 1; s < steps; s++) {
        const u = (s * 6) / dist;
        const px = snap2(x0 + (x1 - x0) * u);
        const py = snap2(y0 + (y1 - y0) * u);
        ctx.fillStyle = `rgba(182, 198, 255, ${masterAlpha * (s % 2 === 0 ? 0.95 : 0.45)})`;
        ctx.fillRect(px, py, 2, 2);
      }
    }
    for (let i = 0; i < pts.length; i++) {
      const nodeT = Math.max(0, Math.min(1, revealProgress * segCount - i + 1));
      if (nodeT > 0) {
        drawPixelCrossSparkleBatch(pts[i][0] + dx, pts[i][1] + dy, 2, masterAlpha * nodeT * 0.9, [215, 224, 255]);
      }
    }
    ctx.restore();
  }

  // --- Pixel Shooting Stars & Distant Cruising Pixel Starship ---
  const meteors = [];
  let nextMeteorAt = 1.4;

  function spawnMeteor(customWin, customX, customY) {
    // Support both (win, x, y) and legacy (x, y) calls
    let win = null, startX = null, startY = null;
    if (typeof customWin === "string") {
      win = customWin;
      startX = customX !== undefined ? customX : null;
      startY = customY !== undefined ? customY : null;
    } else if (typeof customWin === "number") {
      startX = customWin;
      startY = typeof customX === "number" ? customX : null;
      win = startX < 196 ? "left" : "center";
    }
    win = win || (Math.random() < 0.34 ? "left" : "center");
    if (startX === null) startX = win === "left" ? 105 + Math.random() * 80 : 430 + Math.random() * 310;
    if (startY === null) startY = win === "left" ? 80 + Math.random() * 95 : 80 + Math.random() * 145;

    const speed = 185 + Math.random() * 115;
    const makeOne = (ox, oy, delay) =>
      meteors.push({
        win,
        x: startX + ox,
        y: startY + oy,
        vx: -speed,
        vy: speed * (0.72 + Math.random() * 0.18),
        len: 36 + Math.random() * 32,
        life: -delay,
        maxLife: 0.65 + Math.random() * 0.45,
        pinkTail: Math.random() < 0.4,
      });
    makeOne(0, 0, 0);
    if (customX === undefined && Math.random() < 0.28) {
      makeOne(18, -14, 0.12);
    }
    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 1.0 } }));
  }

  function spawnMeteorShower(count) {
    const total = count || 6;
    for (let i = 0; i < total; i++) {
      setTimeout(() => spawnMeteor(), i * 150);
    }
  }

  let spaceShip = null;
  let nextShipAt = 3.8;
  function spawnSpaceShip() {
    const goRight = Math.random() < 0.58;
    spaceShip = {
      x: goRight ? 252 : 764,
      y: 196 + Math.random() * 165,
      vx: (goRight ? 1 : -1) * (15 + Math.random() * 9),
      vy: (Math.random() - 0.5) * 3.0,
      dir: goRight ? 1 : -1,
      trail: [],
    };
  }

  function drawMeteorsAndShip(dt, t, dx, dy) {
    if (config.meteors && config.meteorRate > 0 && t >= nextMeteorAt) {
      spawnMeteor();
      nextMeteorAt = t + (3.8 + Math.random() * 5.8) / config.meteorRate;
    }

    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.life += dt;
      if (m.life < 0) continue;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.life >= m.maxLife) {
        meteors.splice(i, 1);
        continue;
      }
      const progress = m.life / m.maxLife;
      const alpha = Math.sin(progress * Math.PI);
      ctx.save();
      if (m.win === "left") clipLeftWindow(ctx);
      else clipCenterWindow(ctx);

      const norm = Math.hypot(m.vx, m.vy) || 1;
      const ux = -m.vx / norm;
      const uy = -m.vy / norm;
      const steps = Math.floor(m.len / 2);
      const hx = snap2(m.x + dx);
      const hy = snap2(m.y + dy);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fillRect(hx, hy, 4, 4);

      for (let s = 1; s < steps; s++) {
        const px = snap2(m.x + dx + ux * s * 2);
        const py = snap2(m.y + dy + uy * s * 2);
        const ratio = 1 - s / steps;
        if (s > steps * 0.55 && s % 2 === 1) continue;
        const a = alpha * ratio;
        if (s < 4) ctx.fillStyle = `rgba(244, 248, 255, ${a})`;
        else if (m.pinkTail && s % 3 === 0) ctx.fillStyle = `rgba(255, 168, 214, ${a * 0.9})`;
        else ctx.fillStyle = `rgba(184, 200, 255, ${a * 0.9})`;
        ctx.fillRect(px, py, 2, 2);
      }
      ctx.restore();
    }

    if (config.meteors && !spaceShip && t >= nextShipAt) {
      spawnSpaceShip();
      nextShipAt = t + 12 + Math.random() * 12;
    }

    if (spaceShip) {
      spaceShip.x += spaceShip.vx * dt;
      spaceShip.y += spaceShip.vy * dt;
      if (Math.random() < 0.5) {
        spaceShip.trail.push({
          x: spaceShip.x - spaceShip.dir * 8,
          y: spaceShip.y + (Math.random() < 0.5 ? 0 : 2),
          life: 0.85,
        });
      }
      for (let i = spaceShip.trail.length - 1; i >= 0; i--) {
        spaceShip.trail[i].life -= dt;
        if (spaceShip.trail[i].life <= 0) spaceShip.trail.splice(i, 1);
      }

      ctx.save();
      clipCenterWindow(ctx);
      for (let i = 0; i < spaceShip.trail.length; i++) {
        const tp = spaceShip.trail[i];
        if (tp.life < 0.35 && i % 2 === 1) continue;
        ctx.fillStyle = tp.life > 0.55
          ? `rgba(150, 242, 226, ${tp.life * 0.7})`
          : `rgba(165, 185, 255, ${tp.life * 0.55})`;
        ctx.fillRect(snap2(tp.x + dx), snap2(tp.y + dy), 2, 2);
      }
      const sx = snap2(spaceShip.x + dx);
      const sy = snap2(spaceShip.y + dy);
      ctx.fillStyle = "#3e446e";
      ctx.fillRect(sx - 6, sy + 2, 12, 2);
      ctx.fillStyle = "#8b96cb";
      ctx.fillRect(sx - 6, sy, 12, 2);
      ctx.fillStyle = "#dfe6ff";
      ctx.fillRect(sx - 2, sy - 2, 4, 2);
      ctx.fillStyle = "#96f2e2";
      ctx.fillRect(sx + spaceShip.dir * 2, sy - 2, 2, 2);
      if (Math.floor(t * 3.0) % 2 === 0) {
        ctx.fillStyle = "#ff88b0";
        ctx.fillRect(sx - spaceShip.dir * 4, sy - 2, 2, 2);
      }
      ctx.restore();

      if (spaceShip.x < 238 || spaceShip.x > 778) {
        spaceShip = null;
      }
    }
  }

  // --- Mid-Space Drifting Pixel Sprites (Astronaut, Satellite, UFO, Fish, Jellyfish, Rocks, Crystal) ---
  const PIXEL_PALETTE = {
    W: "#e4e9ff",
    L: "#b4bee8",
    M: "#7882b8",
    D: "#3e446e",
    P: "#ff9ec7",
    C: "#96f2e2",
    V: "#c4a8ff",
  };

  const SPACE_SPRITES = {
    astronautA: [
      "..LWWWWL..",
      ".LWWWWWWL.",
      ".LWCCCCWL.",
      "..LWWWWL..",
      ".DLLLLLLD.",
      "DLWWWWWLLD",
      "D.LWWWWL.D",
      "..DLLLLD..",
      "..DW..WD..",
      ".DLL..LLD.",
      ".DDD..DDD.",
    ],
    astronautB: [
      "..LWWWWL..",
      ".LWWWWWWL.",
      ".LWCCCCWL.",
      "..LWWWWL..",
      "DLWWWWWWLD",
      "D.LWWWWL.D",
      "..LLLLLL..",
      "..DLLLLD..",
      ".DW....WD.",
      ".DLL..LLD.",
      ".DDD..DDD.",
    ],
    satellite: [
      "....MM....",
      "MM.MLL.MM.",
      "MLLMLLMLLM",
      "MM.MDD.MM.",
      "....DP....",
    ],
    ufo: [
      "...LLLL...",
      "..LWCWWL..",
      ".MMMMMMMM.",
      "DMPCVPCPMD",
      "..DDDDDD..",
    ],
    spaceFishA: [
      ".....LLL....",
      ".L..LWWWL...",
      ".LLLWWPWWL..",
      ".L..LMMMML..",
      ".....MMM....",
    ],
    spaceFishB: [
      ".....LLL....",
      "..L.LWWWL...",
      ".LLLWWPWWL..",
      "..L.LMMMML..",
      ".....MMM....",
    ],
    jellyfishA: [
      "..VVVV..",
      ".VWWWWV.",
      "VPWWWWPV",
      ".DDDDDD.",
      ".P.VV.P.",
      "V..P...V",
      ".V..P...",
    ],
    jellyfishB: [
      "..VVVV..",
      ".VWWWWV.",
      "VPVWWVPV",
      ".DDDDDD.",
      "..P.VV.P",
      ".V..P..V",
      "V....P..",
    ],
    rockA: ["..LLL..", ".LWWML.", "LMMMDML", ".DDDDD."],
    rockB: [".LL.", "LWML", "DMD."],
    starCrystal: ["..W..", ".WVW.", "WVPWW", ".WVW.", "..W.."],
  };

  const FLOATERS = [
    { type: "astronaut",   win: "center", x: 515, y: 312, vx: -3.0, vy: -0.45, bobAmp: 4.0, bobFreq: 0.58, phase: 1.4, alpha: 0.90 },
    { type: "satellite",   win: "center", x: 325, y: 196, vx:  4.0, vy:  0.55, bobAmp: 2.8, bobFreq: 0.72, phase: 0.3, alpha: 0.88 },
    { type: "ufo",         win: "center", x: 642, y: 174, vx: -5.2, vy:  0.35, bobAmp: 2.5, bobFreq: 1.05, phase: 3.1, alpha: 0.88 },
    { type: "spaceFish",   win: "center", x: 430, y: 364, vx:  4.8, vy: -0.28, bobAmp: 3.2, bobFreq: 0.92, phase: 0.9, alpha: 0.84 },
    { type: "jellyfish",   win: "center", x: 580, y: 275, vx: -2.4, vy: -0.65, bobAmp: 4.5, bobFreq: 1.25, phase: 2.1, alpha: 0.84 },
    { type: "rockA",       win: "center", x: 294, y: 338, vx:  2.2, vy: -0.35, bobAmp: 2.0, bobFreq: 0.62, phase: 2.4, alpha: 0.78 },
    { type: "starCrystal", win: "center", x: 616, y: 256, vx: -2.0, vy:  0.28, bobAmp: 3.0, bobFreq: 0.88, phase: 4.0, alpha: 0.86 },
    { type: "rockB",       win: "left",   x:  52, y: 148, vx:  2.4, vy:  0.35, bobAmp: 2.2, bobFreq: 0.78, phase: 1.1, alpha: 0.82 },
    { type: "spaceFish",   win: "left",   x: 130, y: 296, vx: -3.2, vy: -0.28, bobAmp: 3.0, bobFreq: 0.86, phase: 2.7, alpha: 0.80 },
    { type: "jellyfish",   win: "left",   x:  74, y: 250, vx:  1.8, vy: -0.55, bobAmp: 3.6, bobFreq: 1.15, phase: 0.5, alpha: 0.78 },
  ];

  const SPACE_DUST = [];
  for (let i = 0; i < 42; i++) {
    const win = Math.random() < 0.25 ? "left" : "center";
    SPACE_DUST.push({
      win,
      x: win === "left" ? Math.random() * 185 : 260 + Math.random() * 495,
      y: 76 + Math.random() * 320,
      vx: (Math.random() * 4.5 + 1.5) * (Math.random() < 0.5 ? -1 : 1),
      vy: -(Math.random() * 2.5 + 0.8),
      phase: Math.random() * Math.PI * 2,
    });
  }

  function pickFloaterSprite(f, t) {
    const frame2 = Math.floor(t * 2.0 + f.phase) % 2 === 1;
    if (f.type === "astronaut") return frame2 ? SPACE_SPRITES.astronautB : SPACE_SPRITES.astronautA;
    if (f.type === "spaceFish") return frame2 ? SPACE_SPRITES.spaceFishB : SPACE_SPRITES.spaceFishA;
    if (f.type === "jellyfish") return frame2 ? SPACE_SPRITES.jellyfishB : SPACE_SPRITES.jellyfishA;
    return SPACE_SPRITES[f.type];
  }

  function drawPixelSprite(sprite, x, y, scale, flipX, alpha, t, type, phase) {
    const rows = sprite.length;
    const cols = sprite[0].length;
    const sx = snap2(x);
    const sy = snap2(y);

    ctx.save();
    ctx.globalAlpha = alpha;
    for (let r = 0; r < rows; r++) {
      const line = sprite[r];
      for (let c = 0; c < cols; c++) {
        const ch = line[c];
        if (ch === ".") continue;
        let color = PIXEL_PALETTE[ch];
        if (type === "ufo" && (ch === "P" || ch === "C" || ch === "V")) {
          const chase = Math.floor(t * 4.0 + c) % 3;
          color = chase === 0 ? "#ff9ec7" : chase === 1 ? "#96f2e2" : "#4d5482";
        } else if (type === "satellite" && ch === "P") {
          color = Math.floor(t * 2.4 + phase) % 2 === 0 ? "#ff7aa2" : "#4a5280";
        } else if (type === "astronaut" && ch === "C") {
          if (Math.floor(t * 2.2) % 6 === c - 3 && r === 2) color = "#ffffff";
        } else if (type === "starCrystal" && (ch === "V" || ch === "P")) {
          if (Math.floor(t * 2.6 + phase) % 2 === 0) color = "#e4e9ff";
        }
        const dc = flipX ? cols - 1 - c : c;
        ctx.fillStyle = color;
        ctx.fillRect(sx + dc * scale, sy + r * scale, scale, scale);
      }
    }

    if (type === "astronaut") {
      for (let k = 1; k <= 4; k++) {
        const tx = sx + cols * scale + k * 2;
        const ty = sy + 10 + snap2(Math.sin(t * 2.5 + k * 0.9) * 2);
        ctx.fillStyle = k % 2 === 0 ? "#7882b8" : "#b4bee8";
        ctx.fillRect(tx, ty, 2, 2);
      }
      const puff = (t * 0.9 + phase) % 4.5;
      if (puff < 0.65) {
        const puffAlpha = (1 - puff / 0.65) * 0.7;
        ctx.fillStyle = `rgba(200, 225, 255, ${puffAlpha})`;
        ctx.fillRect(sx + cols * scale + 2, sy + 14, 2, 2);
        if (puff > 0.15) ctx.fillRect(sx + cols * scale + 4, sy + 16, 2, 2);
      }
    }

    if (type === "ufo") {
      const beamPhase = Math.floor(t * 4.5) % 2;
      ctx.fillStyle = "rgba(150, 242, 226, 0.24)";
      ctx.fillRect(sx + 8 + beamPhase * 2, sy + rows * scale, 2, 2);
      ctx.fillRect(sx + 12 - beamPhase * 2, sy + rows * scale + 2, 2, 2);
    }
    ctx.restore();
  }

  function drawMidSpaceLayer(dt, t, midDx, midDy, activeFest) {
    if (config.cosmos && asteroidLeftImg && asteroidLeftImg.complete && asteroidLeftImg.naturalWidth > 0) {
      const astBobY = snap2(Math.sin(t * 1.15) * 2.5);
      ctx.save();
      clipLeftWindow(ctx);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(asteroidLeftImg, 152 + midDx, 218 + midDy + astBobY);
      ctx.restore();
    }

    if (config.cosmos) {
      const activeCount = Math.min(config.dustCount, SPACE_DUST.length);
      for (let i = 0; i < activeCount; i++) {
        const d = SPACE_DUST[i];
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.win === "left") {
          if (d.x < 0) d.x = 188;
          if (d.x > 188) d.x = 0;
        } else {
          if (d.x < 258) d.x = 758;
          if (d.x > 758) d.x = 258;
        }
        if (d.y < 74) d.y = 396;
      }
      ctx.save();
      clipLeftWindow(ctx);
      for (let i = 0; i < activeCount; i++) {
        const d = SPACE_DUST[i];
        if (d.win !== "left") continue;
        const a = 0.10 + 0.26 * (0.5 + 0.5 * Math.sin(t * 1.15 + d.phase));
        ctx.fillStyle = `rgba(200, 212, 255, ${a})`;
        ctx.fillRect(snap2(d.x + midDx), snap2(d.y + midDy), 2, 2);
      }
      ctx.restore();

      ctx.save();
      clipCenterWindow(ctx);
      for (let i = 0; i < activeCount; i++) {
        const d = SPACE_DUST[i];
        if (d.win === "left") continue;
        const a = 0.10 + 0.26 * (0.5 + 0.5 * Math.sin(t * 1.15 + d.phase));
        ctx.fillStyle = `rgba(200, 212, 255, ${a})`;
        ctx.fillRect(snap2(d.x + midDx), snap2(d.y + midDy), 2, 2);
      }
      ctx.restore();
    }

    if (config.floaters) {
      for (const f of FLOATERS) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.win === "center") {
          if (f.x > 778) f.x = 238;
          if (f.x < 236) f.x = 776;
          if (f.y > 395) f.y = 125;
          if (f.y < 115) f.y = 392;
        } else {
          if (f.x > 202) f.x = -24;
          if (f.x < -26) f.x = 200;
          if (f.y > 348) f.y = 108;
          if (f.y < 96) f.y = 345;
        }
      }
      ctx.save();
      clipLeftWindow(ctx);
      for (const f of FLOATERS) {
        if (f.win !== "left") continue;
        const fy = f.y + Math.sin(t * f.bobFreq + f.phase) * f.bobAmp;
        drawPixelSprite(pickFloaterSprite(f, t), f.x + midDx, fy + midDy, 2, f.vx < 0 && f.type === "spaceFish", f.alpha, t, f.type, f.phase);
      }
      ctx.restore();

      ctx.save();
      clipCenterWindow(ctx);
      for (const f of FLOATERS) {
        if (f.win === "left") continue;
        const fy = f.y + Math.sin(t * f.bobFreq + f.phase) * f.bobAmp;
        drawPixelSprite(pickFloaterSprite(f, t), f.x + midDx, fy + midDy, 2, f.vx < 0 && f.type === "spaceFish", f.alpha, t, f.type, f.phase);
      }
      ctx.restore();
    }

    // Custom user-painted 16x16 pixel sprites drifting outside the center window!
    if (customFloaters.length > 0) {
      ctx.save();
      clipCenterWindow(ctx);
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = 0.94;
      for (const cf of customFloaters) {
        cf.x += cf.vx * dt;
        cf.y += cf.vy * dt;
        if (cf.x > 790) cf.x = 235;
        if (cf.x < 225) cf.x = 780;
        if (cf.y > 350) cf.y = 104;
        if (cf.y < 96) cf.y = 344;
        const dx = snap2(cf.x + midDx);
        const dy = snap2(cf.y + Math.sin(t * cf.bobFreq + cf.phase) * cf.bobAmp + midDy);
        ctx.drawImage(cf.bmp, dx, dy, 32, 32);
      }
      ctx.restore();
    }

    // Seasonal mid-space pixel effects (outside the glass, behind Miu & cabin frame)
    if (activeFest) {
      drawSeasonalMidLayer(activeFest, dt, t, midDx, midDy);
    }

    // Miu-3250 native pixel crossover sprite behind the center window glass
    drawMiuCabinSprite(dt, t, midDx, midDy);
  }

  // --- Miu-3250 Real Window Crossover (Layer 4: Drift / Peek / Off + Glitch Wave) ---
  const MIU_CABIN_KEY = "cxesty_miu_cabin";
  const MIU_MODES = ["drift", "peek", "off"];
  let miuMode = "drift";
  try {
    const savedMiu = localStorage.getItem(MIU_CABIN_KEY);
    if (MIU_MODES.includes(savedMiu)) miuMode = savedMiu;
  } catch (_) {}

  let miuSpriteImg = null;
  let miuGlitchUntil = 0;
  let miuDriftX = 636;
  let miuDriftDir = -1;

  function ensureMiuSprite() {
    if (miuSpriteImg || miuMode === "off") return;
    const img = new Image();
    img.decoding = "async";
    img.addEventListener("load", onAssetLoaded, { once: true });
    try {
      const root = window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
      img.src = new URL("assets/img/miu/miu_sprite.png?v=51", root).href;
    } catch (_) {
      img.src = imgUrl("miu/miu_sprite.png?v=51");
    }
    miuSpriteImg = img;
  }

  function setMiuMode(mode) {
    const next = MIU_MODES.includes(mode) ? mode : "drift";
    miuMode = next;
    try {
      localStorage.setItem(MIU_CABIN_KEY, next);
    } catch (_) {}
    if (next !== "off") ensureMiuSprite();
    if (reducedMotion && !isCanvasOccluded()) renderStaticFrame();
    return next;
  }

  function getMiuMode() {
    return miuMode;
  }

  function cycleMiuMode() {
    const idx = MIU_MODES.indexOf(miuMode);
    return setMiuMode(MIU_MODES[(idx + 1) % MIU_MODES.length]);
  }

  function triggerMiuGlitch() {
    miuGlitchUntil = performance.now() + 1250;
    if (miuMode !== "off") ensureMiuSprite();
    return true;
  }

  function drawMiuCabinSprite(dt, t, midDx, midDy) {
    if (miuMode === "off") return;
    if (!miuSpriteImg) {
      ensureMiuSprite();
      return;
    }
    if (!miuSpriteImg.complete || miuSpriteImg.naturalWidth <= 0) return;

    const aspect = miuSpriteImg.naturalWidth / miuSpriteImg.naturalHeight;
    const glitching = performance.now() < miuGlitchUntil;
    let drawH, drawW, cx, cy, rot;

    if (miuMode === "peek") {
      drawH = 126;
      drawW = Math.round(drawH * aspect);
      const bob = reducedMotion ? 0 : Math.sin(t * 1.45) * 14;
      const swayX = reducedMotion ? 0 : Math.sin(t * 0.42) * 24;
      cx = 640 + swayX + midDx;
      cy = 378 + bob + midDy;
      rot = reducedMotion ? 0 : Math.sin(t * 0.85) * 0.04;
    } else {
      if (!reducedMotion) {
        miuDriftX += miuDriftDir * 8.5 * dt;
        if (miuDriftX > 702) {
          miuDriftX = 702;
          miuDriftDir = -1;
        } else if (miuDriftX < 528) {
          miuDriftX = 528;
          miuDriftDir = 1;
        }
      }
      drawH = 92;
      drawW = Math.round(drawH * aspect);
      const bob = reducedMotion ? 0 : Math.sin(t * 1.15) * 9;
      cx = miuDriftX + midDx;
      cy = 178 + bob + midDy;
      rot = reducedMotion ? 0 : Math.sin(t * 0.72) * 0.075;
    }

    ctx.save();
    clipCenterWindow(ctx);
    ctx.imageSmoothingEnabled = false;

    // Subtle pastel zero-G pixel motes around Miu
    for (let k = 0; k < 4; k++) {
      const ang = t * 0.9 + k * (Math.PI / 2);
      const rad = (miuMode === "peek" ? 48 : 38) + Math.sin(t * 1.8 + k) * 4;
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = k % 2 === 0 ? "#f5c2e7" : "#8bd5ca";
      ctx.fillRect(snap2(cx + Math.cos(ang) * rad), snap2(cy + Math.sin(ang) * rad * 0.75), 2, 2);
    }
    ctx.globalAlpha = 0.96;

    const sx = snap2(cx);
    const sy = snap2(cy);
    if (glitching) {
      // Magenta/cyan chromatic scanline slice offset over Miu (~1.25s)
      const sliceCount = 6;
      const srcSliceH = miuSpriteImg.naturalHeight / sliceCount;
      const dstSliceH = drawH / sliceCount;
      const baseLeft = Math.round(sx - drawW / 2);
      const baseTop = Math.round(sy - drawH / 2);

      for (let s = 0; s < sliceCount; s++) {
        const wave = Math.sin(t * 42 + s * 2.1);
        const shift = Math.round(wave * (s % 2 === 0 ? 6 : -5));
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = s % 2 === 0 ? "rgba(255, 24, 184, 0.45)" : "rgba(0, 240, 255, 0.40)";
        ctx.fillRect(baseLeft - 6, Math.round(baseTop + s * dstSliceH), drawW + 12, 3);
        ctx.globalAlpha = 0.96;
        ctx.drawImage(
          miuSpriteImg,
          0,
          Math.floor(s * srcSliceH),
          miuSpriteImg.naturalWidth,
          Math.ceil(srcSliceH),
          baseLeft + shift,
          Math.round(baseTop + s * dstSliceH),
          drawW,
          Math.ceil(dstSliceH)
        );
      }
    } else {
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.drawImage(miuSpriteImg, Math.round(-drawW / 2), Math.round(-drawH / 2), drawW, drawH);
    }

    ctx.restore();
  }

  // --- Custom Painted Sprite Registry (Toy #1: 16x16 Pixel Painter -> Space Window) ---
  const CUSTOM_SPRITE_KEY = "cxesty_custom_sprites_v1";
  const customFloaters = [];

  function buildSpriteCanvas(grid) {
    const off = document.createElement("canvas");
    off.width = 16;
    off.height = 16;
    const g = off.getContext("2d");
    if (!g || !Array.isArray(grid)) return off;
    for (let r = 0; r < 16; r++) {
      const row = grid[r];
      if (!Array.isArray(row)) continue;
      for (let c = 0; c < 16; c++) {
        const col = row[c];
        if (col && typeof col === "string") {
          g.fillStyle = col;
          g.fillRect(c, r, 1, 1);
        }
      }
    }
    return off;
  }

  function makeCustomFloater(item, idx) {
    const dir = idx % 2 === 0 ? 1 : -1;
    return {
      id: item.id || String(Date.now() + idx),
      name: item.name || "Sprite",
      grid: item.grid,
      bmp: buildSpriteCanvas(item.grid),
      x: 310 + ((idx * 97) % 360),
      y: 125 + ((idx * 61) % 185),
      vx: dir * (7.5 + (idx % 3) * 2.5),
      vy: (idx % 2 === 0 ? 1 : -1) * 1.4,
      bobFreq: 0.75 + (idx % 4) * 0.18,
      bobAmp: 4.5 + (idx % 3) * 1.5,
      phase: idx * 1.37,
    };
  }

  function saveCustomSprites() {
    try {
      const payload = customFloaters.slice(-6).map((f) => ({ id: f.id, name: f.name, grid: f.grid }));
      localStorage.setItem(CUSTOM_SPRITE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function loadCustomSprites() {
    customFloaters.length = 0;
    try {
      const raw = JSON.parse(localStorage.getItem(CUSTOM_SPRITE_KEY) || "[]");
      if (Array.isArray(raw)) {
        raw.slice(-6).forEach((it, i) => {
          if (it && Array.isArray(it.grid)) customFloaters.push(makeCustomFloater(it, i));
        });
      }
    } catch (_) {}
  }

  function addCustomSprite(grid, name) {
    if (!Array.isArray(grid)) return 0;
    const item = { id: "sp-" + Date.now(), name: name || "Pixel Sprite", grid };
    if (customFloaters.length >= 6) customFloaters.shift();
    const fl = makeCustomFloater(item, customFloaters.length);
    // Start nicely visible in upper-center cabin window right upon launch!
    fl.x = 460 + (Math.random() - 0.5) * 120;
    fl.y = 170 + (Math.random() - 0.5) * 60;
    customFloaters.push(fl);
    saveCustomSprites();
    spawnMeteorShower(3);
    if (reducedMotion && !isCanvasOccluded()) renderStaticFrame();
    return customFloaters.length;
  }

  function clearCustomSprites() {
    customFloaters.length = 0;
    try {
      localStorage.removeItem(CUSTOM_SPRITE_KEY);
    } catch (_) {}
    if (reducedMotion && !isCanvasOccluded()) renderStaticFrame();
  }

  loadCustomSprites();

  // --- Cached Static Gradients (Rebuilt only on init / resize / theme change) ---
  const staticGrads = {
    scopeSweep: null,
    cctvBeam: null,
    cctvCore: null,
    cctvLed: null,
    phoneGlow: null,
    moonHalo: null,
  };

  function buildStaticGradients() {
    const sg = ctx.createLinearGradient(-12, 0, 2, 0);
    sg.addColorStop(0, "rgba(130, 155, 255, 0)");
    sg.addColorStop(1, "rgba(165, 190, 255, 0.20)");
    staticGrads.scopeSweep = sg;

    const beamGrad = ctx.createRadialGradient(813, 49, 3, 813, 49, 112);
    beamGrad.addColorStop(0, "rgba(255, 118, 152, 0.16)");
    beamGrad.addColorStop(0.28, "rgba(175, 195, 255, 0.085)");
    beamGrad.addColorStop(1, "rgba(130, 150, 255, 0)");
    staticGrads.cctvBeam = beamGrad;

    const coreGrad = ctx.createRadialGradient(813, 49, 2, 813, 49, 112 * 0.85);
    coreGrad.addColorStop(0, "rgba(235, 240, 255, 0.11)");
    coreGrad.addColorStop(1, "rgba(175, 195, 255, 0)");
    staticGrads.cctvCore = coreGrad;

    const cg = ctx.createRadialGradient(802, 42, 0.5, 802, 42, 11);
    cg.addColorStop(0, "rgba(255, 66, 101, 0.82)");
    cg.addColorStop(1, "rgba(255, 66, 101, 0)");
    staticGrads.cctvLed = cg;

    const pg = ctx.createRadialGradient(775, 396, 2, 775, 396, 42);
    pg.addColorStop(0, "rgba(222, 232, 255, 1)");
    pg.addColorStop(0.55, "rgba(162, 184, 255, 0.42)");
    pg.addColorStop(1, "rgba(120, 145, 255, 0)");
    staticGrads.phoneGlow = pg;

    const mg = ctx.createRadialGradient(0, 0, 12, 0, 0, 38);
    mg.addColorStop(0, "rgba(238, 212, 159, 0.28)");
    mg.addColorStop(0.55, "rgba(238, 212, 159, 0.10)");
    mg.addColorStop(1, "rgba(238, 212, 159, 0)");
    staticGrads.moonHalo = mg;
  }
  buildStaticGradients();

  // --- Layer 5: Dual-Trace Retro CRT Oscilloscope (Drawn BEFORE cabin-fg.webp!) ---
  const GRAPH_POINTS = 24;
  const graphWaveA = [];
  const graphWaveB = [];
  for (let i = 0; i < GRAPH_POINTS; i++) {
    graphWaveA.push(0.48 + Math.sin(i * 0.65) * 0.18);
    graphWaveB.push(0.38 + Math.cos(i * 0.45) * 0.13);
  }
  let graphAcc = 0;
  let graphPhase = 0;
  let graphSpike = 0;

  function drawPixelPolyline(points, color, width) {
    ctx.fillStyle = color;
    for (let i = 0; i < points.length - 1; i++) {
      let x0 = Math.round(points[i][0]);
      let y0 = Math.round(points[i][1]);
      const x1 = Math.round(points[i + 1][0]);
      const y1 = Math.round(points[i + 1][1]);
      const dx = Math.abs(x1 - x0);
      const dy = Math.abs(y1 - y0);
      const sx = x0 < x1 ? 1 : -1;
      const sy = y0 < y1 ? 1 : -1;
      let err = dx - dy;
      while (true) {
        ctx.fillRect(x0, y0, width, width);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 > -dy) { err -= dy; x0 += sx; }
        if (e2 < dx) { err += dx; y0 += sy; }
      }
    }
  }

  function drawWaveformMonitor(dt, t) {
    const ap =
      !reducedMotion && window.CxestyAudioPulse && typeof window.CxestyAudioPulse.sample === "function"
        ? window.CxestyAudioPulse.sample(performance.now())
        : null;
    const audioLive = Boolean(ap && ap.active);

    if (audioLive) {
      for (let i = 0; i < GRAPH_POINTS; i++) {
        const targetA = Math.max(0.10, Math.min(0.92, 0.16 + (ap.bins[i] || 0) * 0.74));
        const mirror = ap.bins[GRAPH_POINTS - 1 - i] || 0;
        const targetB = Math.max(0.12, Math.min(0.84, 0.18 + mirror * 0.44 + ap.bass * 0.26));
        graphWaveA[i] += (targetA - graphWaveA[i]) * 0.34;
        graphWaveB[i] += (targetB - graphWaveB[i]) * 0.28;
      }
    } else {
      graphAcc += dt;
      if (graphAcc >= 0.11) {
        graphAcc = 0;
        graphPhase += 0.48;
        if (Math.random() < 0.12) {
          graphSpike = (Math.random() < 0.5 ? 1 : -1) * (0.24 + Math.random() * 0.22);
        } else {
          graphSpike *= 0.42;
        }
        const nextA = Math.max(0.10, Math.min(0.90, 0.5 + Math.sin(graphPhase) * 0.19 + Math.sin(graphPhase * 2.4) * 0.11 + graphSpike));
        const nextB = Math.max(0.14, Math.min(0.84, 0.42 + Math.cos(graphPhase * 0.72) * 0.17 + Math.sin(graphPhase * 1.45) * 0.06));
        graphWaveA.shift();
        graphWaveA.push(nextA);
        graphWaveB.shift();
        graphWaveB.push(nextB);
      }
    }

    const sx = 857, sy = 263, sw = 78, sh = 72;
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, sy, sw, sh);
    ctx.clip();

    ctx.fillStyle = "#06070c";
    ctx.fillRect(sx, sy, sw, sh);

    ctx.fillStyle = "rgba(195, 206, 255, 0.26)";
    for (let gx = 860; gx <= 928; gx += 12) ctx.fillRect(gx, 267, 1, 63);
    for (let gy = 268; gy <= 328; gy += 12) ctx.fillRect(860, gy, 69, 1);

    ctx.fillStyle = "rgba(218, 226, 255, 0.50)";
    ctx.fillRect(860, 267, 2, 63);
    ctx.fillRect(860, 328, 69, 2);

    const sweepSpeed = audioLive ? 28 + ap.energy * 36 : 28;
    const sweepX = 861 + Math.floor((t * sweepSpeed) % 68);
    ctx.save();
    ctx.translate(sweepX, 0);
    ctx.fillStyle = staticGrads.scopeSweep;
    ctx.fillRect(-12, 267, 14, 62);
    ctx.restore();

    const ptsA = [];
    const ptsB = [];
    for (let i = 0; i < GRAPH_POINTS; i++) {
      const px = 861 + (i / (GRAPH_POINTS - 1)) * 67;
      ptsA.push([px, 326 - graphWaveA[i] * 52]);
      ptsB.push([px, 326 - graphWaveB[i] * 52]);
    }

    drawPixelPolyline(ptsB, audioLive ? "rgba(245, 194, 231, 0.72)" : "rgba(148, 162, 255, 0.58)", 1);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    drawPixelPolyline(ptsA, audioLive ? "rgba(139, 213, 202, 0.44)" : "rgba(155, 185, 255, 0.32)", 3);
    ctx.restore();
    drawPixelPolyline(ptsA, "#eef3ff", 2);

    const headX = Math.round(ptsA[GRAPH_POINTS - 1][0]);
    const headY = Math.round(ptsA[GRAPH_POINTS - 1][1]);
    const beatGlow = audioLive && ap.beat > 0.25 ? 1 : 0;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = beatGlow ? "rgba(245, 194, 231, 0.72)" : "rgba(180, 215, 255, 0.45)";
    ctx.fillRect(headX - 2 - beatGlow, headY - 2 - beatGlow, 6 + beatGlow * 2, 6 + beatGlow * 2);
    ctx.restore();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(headX - 1, headY - 1, 3, 3);

    ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
    for (let y = sy; y < sy + sh; y += 2) ctx.fillRect(sx, y, sw, 1);
    ctx.restore();
  }

  // --- Layer 7A: CCTV Camera (Sweeping Scan Cone + Illuminated Dust + Lens Reflection + REC LED) ---
  const CCTV_DUST = [];
  for (let i = 0; i < 18; i++) {
    CCTV_DUST.push({
      x: 710 + Math.random() * 115,
      y: 44 + Math.random() * 98,
      vx: (Math.random() - 0.5) * 2.8,
      vy: -0.8 - Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
    });
  }

  function drawCameraEffects(dt, t) {
    const pan = Math.sin(t * 0.52);
    const baseAngle = 2.40 + pan * 0.17;
    const spread = 0.22;
    const len = 112;
    const lx = 813, ly = 49;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const x1 = lx + Math.cos(baseAngle - spread) * len;
    const y1 = ly + Math.sin(baseAngle - spread) * len;
    const x2 = lx + Math.cos(baseAngle + spread) * len;
    const y2 = ly + Math.sin(baseAngle + spread) * len;

    ctx.fillStyle = staticGrads.cctvBeam;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.closePath();
    ctx.fill();

    const innerSpread = spread * 0.45;
    const ix1 = lx + Math.cos(baseAngle - innerSpread) * (len * 0.85);
    const iy1 = ly + Math.sin(baseAngle - innerSpread) * (len * 0.85);
    const ix2 = lx + Math.cos(baseAngle + innerSpread) * (len * 0.85);
    const iy2 = ly + Math.sin(baseAngle + innerSpread) * (len * 0.85);
    ctx.fillStyle = staticGrads.cctvCore;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(ix1, iy1);
    ctx.lineTo(ix2, iy2);
    ctx.closePath();
    ctx.fill();

    for (const m of CCTV_DUST) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < 42) m.y = 140;
      if (m.x < 705) m.x = 825;
      if (m.x > 825) m.x = 705;
      const dx = m.x - lx, dy = m.y - ly;
      const dist = Math.hypot(dx, dy);
      if (dist > 10 && dist < len) {
        const ang = Math.atan2(dy, dx);
        let diff = Math.abs(ang - baseAngle);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff < spread) {
          const coneFactor = (1 - diff / spread) * (1 - dist / len);
          const twinkle = 0.55 + 0.45 * Math.sin(t * 2.2 + m.phase);
          ctx.fillStyle = `rgba(230, 238, 255, ${coneFactor * twinkle * 0.72})`;
          ctx.fillRect(Math.round(m.x), Math.round(m.y), 2, 2);
        }
      }
    }

    ctx.beginPath();
    ctx.arc(813, 49, 6, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "rgba(230, 240, 255, 0.82)";
    ctx.fillRect(Math.round(812 + pan * 2.6), Math.round(48 + Math.cos(t * 0.52) * 1.4), 2, 2);
    ctx.restore();

    const recWave = 0.5 + 0.5 * Math.sin(t * 3.8);
    if (recWave > 0.35) {
      const ledAlpha = Math.min(1, (recWave - 0.35) / 0.35);
      ctx.save();
      ctx.fillStyle = `rgba(255, 66, 101, ${ledAlpha})`;
      ctx.fillRect(801, 41, 2, 2);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = ledAlpha;
      ctx.fillStyle = staticGrads.cctvLed;
      ctx.fillRect(790, 30, 24, 24);
      ctx.restore();
    }
  }

  // --- Layer 7B: Character Effects (ONLY Glasses Lens Glint + Phone Glow; Hair & Eyes 100% Static) ---
  let glintState = { active: false, start: 0, duration: 0.46 };
  let nextGlintAt = 2.2;

  function drawCharacterEffects(t) {
    const phoneWave = 0.5 + 0.5 * Math.sin(t * 1.2) * Math.cos(t * 0.47);
    const phoneAlpha = 0.065 + 0.105 * phoneWave;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = phoneAlpha;
    ctx.fillStyle = staticGrads.phoneGlow;
    ctx.fillRect(732, 354, 86, 86);
    ctx.restore();

    let gp = -1;
    if (!glintState.active && t >= nextGlintAt) {
      glintState.active = true;
      glintState.start = t;
    }
    if (glintState.active) {
      gp = (t - glintState.start) / glintState.duration;
      if (gp >= 1) {
        glintState.active = false;
        nextGlintAt = t + 3.6 + Math.random() * 4.4;
        gp = -1;
      }
    }

    if (gp >= 0 && gp < 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(807, 386, 9, 6);
      ctx.rect(823, 385, 11, 8);
      ctx.clip();
      const gx = Math.round(804 + gp * 38);
      for (let row = 0; row < 10; row++) {
        const py = 385 + row;
        const px = gx - Math.floor(row * 0.65);
        ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
        ctx.fillRect(px, py, 2, 1);
        ctx.fillStyle = "rgba(205, 222, 255, 0.40)";
        ctx.fillRect(px + 2, py, 2, 1);
      }
      ctx.restore();
    }
  }

  // --- Seasonal Cabin Window Pixel Effects (v36: Native html[data-festival] Reaction) ---
  function getActiveFestival() {
    return (document.documentElement && document.documentElement.dataset && document.documentElement.dataset.festival) || "";
  }

  let lastFestivalId = "";

  function drawFlatPixelSprite(sprite, palette, x, y, scale, flipX, alpha) {
    const rows = sprite.length;
    const cols = sprite[0].length;
    const sx = snap2(x);
    const sy = snap2(y);
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let r = 0; r < rows; r++) {
      const line = sprite[r];
      for (let c = 0; c < cols; c++) {
        const ch = line[c];
        if (ch === ".") continue;
        const color = palette[ch];
        if (!color) continue;
        const dc = flipX ? cols - 1 - c : c;
        ctx.fillStyle = color;
        ctx.fillRect(sx + dc * scale, sy + r * scale, scale, scale);
      }
    }
    ctx.restore();
  }

  // 1. Xmas: Draped Catppuccin pixel fairy lights (upper inside frame, y ~ 74..88) + outside snow
  const XMAS_LIGHT_COLORS = [
    { hex: "#f5c2e7", rgb: [245, 194, 231] }, // Sakura Pink
    { hex: "#eed49f", rgb: [238, 212, 159] }, // Gold
    { hex: "#8bd5ca", rgb: [139, 213, 202] }, // Teal
    { hex: "#f5a97f", rgb: [245, 169, 127] }, // Peach
  ];

  const XMAS_WIRE_PIXELS = [];
  const XMAS_BULBS = [];
  (function initXmasFairyLights() {
    const swags = [
      [282, 432],
      [432, 582],
      [582, 732],
    ];
    let bulbIdx = 0;
    for (let s = 0; s < swags.length; s++) {
      const x0 = swags[s][0];
      const x1 = swags[s][1];
      const span = x1 - x0;
      const endX = s === swags.length - 1 ? x1 : x1 - 2;
      for (let x = x0; x <= endX; x += 2) {
        const u = (x - x0) / span;
        const y = snap2(74 + 48 * u * (1 - u));
        XMAS_WIRE_PIXELS.push([x, y]);
      }
      const bulbFracs = [0.14, 0.32, 0.5, 0.68, 0.86];
      for (let b = 0; b < bulbFracs.length; b++) {
        const u = bulbFracs[b];
        const bx = snap2(x0 + span * u);
        const by = snap2(74 + 48 * u * (1 - u));
        XMAS_BULBS.push({
          x: bx,
          y: by,
          color: XMAS_LIGHT_COLORS[bulbIdx % XMAS_LIGHT_COLORS.length],
          idx: bulbIdx,
        });
        bulbIdx++;
      }
    }
  })();

  const XMAS_SNOW = [];
  for (let i = 0; i < 36; i++) {
    const win = i < 10 ? "left" : "center";
    XMAS_SNOW.push({
      win,
      x: win === "left" ? 10 + ((i * 37) % 170) : 266 + (((i - 10) * 61) % 478),
      y: 78 + ((i * 43) % (win === "left" ? 286 : 326)),
      vx: -2.2 + ((i * 19) % 45) * 0.1,
      vy: 9.5 + ((i * 29) % 100) * 0.1,
      swayAmp: 3.0 + (i % 5) * 0.9,
      swayFreq: 0.75 + (i % 4) * 0.18,
      phase: i * 1.13,
      big: i % 5 === 0,
      alpha: 0.45 + (i % 4) * 0.11,
      tint: i % 3 === 0 ? [245, 224, 220] : i % 3 === 1 ? [202, 211, 245] : [239, 241, 245],
    });
  }

  function drawXmasFairyLights(t) {
    ctx.save();
    clipCenterWindow(ctx);
    ctx.imageSmoothingEnabled = false;

    // Pixel cord draped along upper inside frame
    ctx.fillStyle = "#494d64";
    for (let i = 0; i < XMAS_WIRE_PIXELS.length; i++) {
      ctx.fillRect(XMAS_WIRE_PIXELS[i][0], XMAS_WIRE_PIXELS[i][1], 2, 2);
    }

    // Pass 1: Soft alternating additive pixel-cross halos
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < XMAS_BULBS.length; i++) {
      const b = XMAS_BULBS[i];
      const [r, g, bl] = b.color.rgb;
      const glow = reducedMotion
        ? 0.82
        : 0.40 + 0.60 * (0.5 + 0.5 * Math.sin(t * 2.15 + (b.idx % 2 === 0 ? 0 : Math.PI) + b.idx * 0.28));
      b.glow = glow;

      ctx.fillStyle = `rgba(${r}, ${g}, ${bl}, ${(0.34 * glow).toFixed(3)})`;
      ctx.fillRect(b.x - 2, b.y + 2, 2, 2);
      ctx.fillRect(b.x + 2, b.y + 2, 2, 2);
      ctx.fillRect(b.x, b.y + 6, 2, 2);
      ctx.fillRect(b.x - 2, b.y + 4, 2, 2);
      ctx.fillRect(b.x + 2, b.y + 4, 2, 2);
      if (glow > 0.58) {
        ctx.fillStyle = `rgba(${r}, ${g}, ${bl}, ${(0.16 * glow).toFixed(3)})`;
        ctx.fillRect(b.x - 4, b.y + 2, 2, 2);
        ctx.fillRect(b.x + 4, b.y + 2, 2, 2);
        ctx.fillRect(b.x, b.y + 8, 2, 2);
      }
    }

    // Pass 2: Crisp bulb sockets, colored pixel bodies & filament highlights
    ctx.globalCompositeOperation = "source-over";
    for (let i = 0; i < XMAS_BULBS.length; i++) {
      const b = XMAS_BULBS[i];
      const [r, g, bl] = b.color.rgb;
      const glow = b.glow;
      ctx.fillStyle = "#5b6078";
      ctx.fillRect(b.x, b.y, 2, 2);
      ctx.fillStyle = `rgba(${r}, ${g}, ${bl}, ${(0.62 + 0.38 * glow).toFixed(3)})`;
      ctx.fillRect(b.x, b.y + 2, 2, 4);
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.45 + 0.45 * glow).toFixed(3)})`;
      ctx.fillRect(b.x, b.y + 2, 2, 2);
    }

    ctx.restore();
  }

  function drawXmasSnow(dt, t, midDx, midDy) {
    const drawBatch = (winName) => {
      ctx.save();
      if (winName === "left") clipLeftWindow(ctx);
      else clipCenterWindow(ctx);
      const maxY = winName === "left" ? 378 : 416;
      for (let i = 0; i < XMAS_SNOW.length; i++) {
        const s = XMAS_SNOW[i];
        if (s.win !== winName) continue;
        if (!reducedMotion) {
          s.y += s.vy * dt;
          s.x += s.vx * dt;
          if (s.y > maxY) {
            s.y = 74;
            s.x = winName === "left" ? 8 + Math.random() * 174 : 264 + Math.random() * 482;
          }
          if (winName === "left") {
            if (s.x < 4) s.x = 186;
            if (s.x > 186) s.x = 4;
          } else {
            if (s.x < 260) s.x = 752;
            if (s.x > 752) s.x = 260;
          }
        }
        const sway = reducedMotion ? 0 : Math.sin(t * s.swayFreq + s.phase) * s.swayAmp;
        const sx = snap2(s.x + sway + midDx);
        const sy = snap2(s.y + midDy);
        const [r, g, b] = s.tint;

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${s.alpha.toFixed(3)})`;
        ctx.fillRect(sx, sy, 2, 2);
        if (s.big) {
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.45).toFixed(3)})`;
          ctx.fillRect(sx - 2, sy, 2, 2);
          ctx.fillRect(sx + 2, sy, 2, 2);
          ctx.fillRect(sx, sy - 2, 2, 2);
          ctx.fillRect(sx, sy + 2, 2, 2);
        }
      }
      ctx.restore();
    };
    drawBatch("left");
    drawBatch("center");
  }

  // 2. New Year: Periodic distant miniature pixel fireworks in deep space (~2.5s cadence)
  const NY_FW_PALETTES = [
    [[245, 194, 231], [238, 212, 159]], // Sakura + Gold
    [[139, 213, 202], [198, 160, 246]], // Teal + Mauve
    [[238, 212, 159], [245, 169, 127]], // Gold + Peach
    [[145, 215, 227], [245, 194, 231]], // Sky + Sakura
  ];
  const nyFireworks = [];
  let nextNyFireworkAt = 0.5;

  function spawnNyFirework(t) {
    const win = Math.random() < 0.28 ? "left" : "center";
    let cx, cy;
    if (win === "left") {
      cx = 26 + Math.random() * 138;
      cy = 96 + Math.random() * 144;
    } else {
      const pocket = Math.random();
      if (pocket < 0.22) {
        cx = 280 + Math.random() * 48;
        cy = 114 + Math.random() * 94;
      } else if (pocket < 0.78) {
        cx = 314 + Math.random() * 296;
        cy = 216 + Math.random() * 148;
      } else {
        cx = 668 + Math.random() * 64;
        cy = 98 + Math.random() * 102;
      }
    }
    const pair = NY_FW_PALETTES[Math.floor(Math.random() * NY_FW_PALETTES.length)];
    const count = 8 + Math.floor(Math.random() * 5); // 8..12 glowing pixels
    const sparks = [];
    const baseAngle = Math.random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
      const ang = baseAngle + (i * Math.PI * 2) / count + (Math.random() - 0.5) * 0.24;
      sparks.push({
        cos: Math.cos(ang),
        sin: Math.sin(ang),
        maxR: 13 + Math.random() * 13,
        rgb: i % 2 === 0 ? pair[0] : pair[1],
        twinkle: Math.random() * Math.PI * 2,
      });
    }
    if (nyFireworks.length >= 4) nyFireworks.shift();
    nyFireworks.push({
      win,
      x: cx,
      y: cy,
      start: t,
      duration: 1.25 + Math.random() * 0.35,
      sparks,
    });
  }

  function drawSingleNyBurst(fw, p, t, deepDx, deepDy) {
    const alpha = p < 0.15 ? p / 0.15 : Math.max(0, 1 - (p - 0.15) / 0.85);
    const ease = 1 - (1 - p) * (1 - p);
    const grav = 4.2 * p * p;

    ctx.save();
    if (fw.win === "left") clipLeftWindow(ctx);
    else clipCenterWindow(ctx);
    ctx.globalCompositeOperation = "lighter";

    if (p < 0.16) {
      const flash = 1 - p / 0.16;
      ctx.fillStyle = `rgba(255, 255, 255, ${(flash * 0.9).toFixed(3)})`;
      ctx.fillRect(snap2(fw.x + deepDx) - 2, snap2(fw.y + deepDy) - 2, 4, 4);
    }

    for (let i = 0; i < fw.sparks.length; i++) {
      const sp = fw.sparks[i];
      const dist = sp.maxR * ease;
      const sx = snap2(fw.x + sp.cos * dist + deepDx);
      const sy = snap2(fw.y + sp.sin * dist + grav + deepDy);
      const twinkle = reducedMotion ? 1 : 0.72 + 0.28 * Math.sin(t * 14 + sp.twinkle);
      const a = Math.min(0.95, alpha * twinkle);
      const [r, g, b] = sp.rgb;

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
      ctx.fillRect(sx, sy, 2, 2);

      if (p > 0.12 && p < 0.78) {
        const tx = snap2(fw.x + sp.cos * dist * 0.72 + deepDx);
        const ty = snap2(fw.y + sp.sin * dist * 0.72 + grav * 0.6 + deepDy);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(a * 0.42).toFixed(3)})`;
        ctx.fillRect(tx, ty, 2, 2);
      }
    }
    ctx.restore();
  }

  const NY_STATIC_BURSTS = [
    {
      win: "center",
      x: 478,
      y: 272,
      sparks: Array.from({ length: 10 }, (_, i) => {
        const ang = (i * Math.PI * 2) / 10;
        return {
          cos: Math.cos(ang),
          sin: Math.sin(ang),
          maxR: 18 + (i % 2) * 4,
          rgb: i % 2 === 0 ? [245, 194, 231] : [238, 212, 159],
          twinkle: 0,
        };
      }),
    },
    {
      win: "left",
      x: 92,
      y: 152,
      sparks: Array.from({ length: 8 }, (_, i) => {
        const ang = (i * Math.PI * 2) / 8 + 0.35;
        return {
          cos: Math.cos(ang),
          sin: Math.sin(ang),
          maxR: 15 + (i % 2) * 3,
          rgb: i % 2 === 0 ? [139, 213, 202] : [198, 160, 246],
          twinkle: 0,
        };
      }),
    },
  ];

  function drawNewYearFireworks(t, deepDx, deepDy) {
    if (reducedMotion) {
      drawSingleNyBurst(NY_STATIC_BURSTS[0], 0.5, t, deepDx, deepDy);
      drawSingleNyBurst(NY_STATIC_BURSTS[1], 0.5, t, deepDx, deepDy);
      return;
    }
    if (t >= nextNyFireworkAt) {
      spawnNyFirework(t);
      nextNyFireworkAt = t + 2.2 + Math.random() * 0.6;
    }
    for (let i = nyFireworks.length - 1; i >= 0; i--) {
      const fw = nyFireworks[i];
      const p = (t - fw.start) / fw.duration;
      if (p >= 1) {
        nyFireworks.splice(i, 1);
        continue;
      }
      if (p >= 0) {
        drawSingleNyBurst(fw, p, t, deepDx, deepDy);
      }
    }
  }

  // 3. CNY: 5 warm golden-red pixel sky lanterns floating slowly upward outside the windows
  const CNY_LANTERN_SPRITE = [
    ".RRRR.",
    "RROORR",
    "ROGGOR",
    "ROFFOR",
    "ROGGOR",
    ".DOOD.",
    "..YY..",
  ];
  const CNY_LANTERN_PALETTE = {
    R: "#d9535f",
    O: "#f5a97f",
    G: "#eed49f",
    F: "#fff6d8",
    D: "#7d454c",
    Y: "#eed49f",
  };
  const CNY_LANTERNS = [
    { win: "center", x: 314, y: 348, vy: -6.4, swayAmp: 6.5, swayFreq: 0.52, phase: 0.4 },
    { win: "center", x: 446, y: 232, vy: -7.6, swayAmp: 7.5, swayFreq: 0.46, phase: 1.9 },
    { win: "center", x: 574, y: 158, vy: -5.8, swayAmp: 6.0, swayFreq: 0.58, phase: 3.3 },
    { win: "center", x: 688, y: 298, vy: -7.0, swayAmp: 7.0, swayFreq: 0.50, phase: 4.7 },
    { win: "left",   x:  92, y: 244, vy: -6.2, swayAmp: 5.5, swayFreq: 0.54, phase: 2.5 },
  ];

  function drawCnyLanterns(dt, t, midDx, midDy) {
    const drawBatch = (winName) => {
      ctx.save();
      if (winName === "left") clipLeftWindow(ctx);
      else clipCenterWindow(ctx);
      for (let i = 0; i < CNY_LANTERNS.length; i++) {
        const ln = CNY_LANTERNS[i];
        if (ln.win !== winName) continue;
        if (!reducedMotion) {
          ln.y += ln.vy * dt;
          if (ln.y < 52) {
            ln.y = winName === "left" ? 392 : 424;
          }
        }
        const sway = reducedMotion ? 0 : Math.sin(t * ln.swayFreq + ln.phase) * ln.swayAmp;
        const lx = snap2(ln.x + sway + midDx);
        const ly = snap2(ln.y + midDy);
        const flicker = reducedMotion ? 0.85 : 0.70 + 0.30 * Math.sin(t * 3.8 + ln.phase);

        // Warm pixel aura behind lantern belly
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = `rgba(245, 169, 127, ${(0.20 * flicker).toFixed(3)})`;
        ctx.fillRect(lx - 2, ly + 2, 16, 10);
        ctx.fillRect(lx + 2, ly - 2, 8, 16);
        ctx.fillStyle = `rgba(238, 212, 159, ${(0.18 * flicker).toFixed(3)})`;
        ctx.fillRect(lx, ly + 4, 12, 8);
        ctx.globalCompositeOperation = "source-over";

        drawFlatPixelSprite(CNY_LANTERN_SPRITE, CNY_LANTERN_PALETTE, lx, ly, 2, false, 0.94);

        // Tiny warm flame glint at wick
        ctx.fillStyle = `rgba(255, 248, 218, ${(0.65 + 0.35 * flicker).toFixed(3)})`;
        ctx.fillRect(lx + 4, ly + 12, 4, 2);
      }
      ctx.restore();
    };
    drawBatch("left");
    drawBatch("center");
  }

  // 4. Mid-Autumn: Luminous pixel full moon (#eed49f + subtle crater pixels + soft halo)
  const MIDAUTUMN_MOON_SPRITE = [
    ".....LLLLL.....",
    "...LLMMMMMLL...",
    "..LMMMMMMMMML..",
    ".LMMHMMMMCMMML.",
    ".LMHHMMMCCMMML.",
    "LMMHHMMCCCMMMML",
    "LMMMMMMCCMMMMML",
    "LMMCMMMMMMMCMML",
    "LMMCCMMMMMCCMML",
    "LMMMCMMMMMCMMML",
    ".LMMMMMMMMMMML.",
    ".LMMMMCCMMMMML.",
    "..LMMCCCMMMML..",
    "...LLMMMMMLL...",
    ".....LLLLL.....",
  ];
  const MIDAUTUMN_MOON_PALETTE = {
    M: "#eed49f",
    L: "#f5e4be",
    H: "#fff8dc",
    C: "#d8b779",
  };
  const MIDAUTUMN_MOTES = [
    { ox: -22, oy: -12, phase: 0.4 },
    { ox:  22, oy: -14, phase: 1.9 },
    { ox: -20, oy:  16, phase: 3.1 },
    { ox:  20, oy:  18, phase: 4.5 },
  ];

  function drawMidAutumnMoon(t, deepDx, deepDy) {
    const mx = snap2(288 + deepDx);
    const my = snap2(118 + deepDy);
    const cx = mx + 15;
    const cy = my + 15;
    const haloPulse = reducedMotion ? 0.88 : 0.80 + 0.20 * Math.sin(t * 0.9);

    ctx.save();
    clipCenterWindow(ctx);
    ctx.imageSmoothingEnabled = false;

    // Soft serene moonlight halo centered precisely on the 30x30 pixel disc
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = haloPulse;
    ctx.translate(cx, cy);
    ctx.fillStyle = staticGrads.moonHalo;
    ctx.fillRect(-39, -39, 78, 78);
    ctx.restore();

    // 15x15 luminous pixel full moon (30x30 logical px)
    drawFlatPixelSprite(MIDAUTUMN_MOON_SPRITE, MIDAUTUMN_MOON_PALETTE, mx, my, 2, false, 0.96);

    // Subtle golden moonlit pixel motes
    for (let i = 0; i < MIDAUTUMN_MOTES.length; i++) {
      const m = MIDAUTUMN_MOTES[i];
      const a = reducedMotion ? 0.48 : 0.22 + 0.44 * (0.5 + 0.5 * Math.sin(t * 1.4 + m.phase));
      ctx.fillStyle = `rgba(238, 212, 159, ${a.toFixed(3)})`;
      ctx.fillRect(snap2(cx + m.ox), snap2(cy + m.oy), 2, 2);
    }
    ctx.restore();
  }

  // 5. Halloween: Cute tiny 10x10 pixel ghost gently bobbing outside the glass
  const HALLOWEEN_GHOST_A = [
    "...WWWW...",
    "..WWWWWW..",
    ".WWWWWWWW.",
    ".WWWKWKWW.",
    ".WWPWWWPW.",
    ".WWWWWWWW.",
    ".WWWWWWWW.",
    ".WWLLLLWW.",
    ".WLWLLWLW.",
    ".W..WW..W.",
  ];
  const HALLOWEEN_GHOST_B = [
    "...WWWW...",
    "..WWWWWW..",
    ".WWWWWWWW.",
    ".WWWKWKWW.",
    ".WWPWWWPW.",
    ".WWWWWWWW.",
    ".WWWWWWWW.",
    ".WWLLLLWW.",
    ".LWWLLWWL.",
    "..W.WW.W..",
  ];
  const HALLOWEEN_GHOST_PALETTE = {
    W: "#eff1f5",
    L: "#cad3f5",
    K: "#24273a",
    P: "#f5c2e7",
  };
  const halloweenGhost = { x: 392, dir: 1 };

  function drawHalloweenGhost(dt, t, midDx, midDy) {
    if (!reducedMotion) {
      halloweenGhost.x += halloweenGhost.dir * 11.5 * dt;
      if (halloweenGhost.x > 694) {
        halloweenGhost.x = 694;
        halloweenGhost.dir = -1;
      } else if (halloweenGhost.x < 292) {
        halloweenGhost.x = 292;
        halloweenGhost.dir = 1;
      }
    }
    const gx = snap2(halloweenGhost.x + midDx);
    const bob = reducedMotion ? 0 : Math.sin(t * 1.65) * 14;
    const gy = snap2(224 + bob + midDy);
    const flipX = !reducedMotion && halloweenGhost.dir < 0;
    const sprite = !reducedMotion && Math.floor(t * 2.6) % 2 === 1 ? HALLOWEEN_GHOST_B : HALLOWEEN_GHOST_A;

    ctx.save();
    clipCenterWindow(ctx);

    // Subtle mauve-lavender pixel aura around ghost
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = "rgba(198, 160, 246, 0.16)";
    ctx.fillRect(gx - 2, gy + 2, 24, 16);
    ctx.fillRect(gx + 2, gy - 2, 16, 22);
    ctx.restore();

    drawFlatPixelSprite(sprite, HALLOWEEN_GHOST_PALETTE, gx, gy, 2, flipX, 0.94);

    // 3 tiny floating spooky embers nearby
    for (let k = 0; k < 3; k++) {
      const ang = (reducedMotion ? 0.6 : t * 1.1) + k * 2.1;
      const ex = snap2(gx + 10 + Math.cos(ang) * 18);
      const ey = snap2(gy + 10 + Math.sin(ang * 1.2) * 14);
      ctx.fillStyle = k % 2 === 0 ? "rgba(198, 160, 246, 0.62)" : "rgba(245, 169, 127, 0.62)";
      ctx.fillRect(ex, ey, 2, 2);
    }
    ctx.restore();
  }

  // 6A. Sakura: Soft drifting pixel sakura petals outside both windows
  const SAKURA_COLORS = ["#f5c2e7", "#f2cdcd", "#f5e0dc", "#ee99a0"];
  const SAKURA_PETALS = [];
  for (let i = 0; i < 22; i++) {
    const win = i < 6 ? "left" : "center";
    SAKURA_PETALS.push({
      win,
      x: win === "left" ? 10 + ((i * 29) % 168) : 266 + (((i - 6) * 53) % 476),
      y: 80 + ((i * 47) % (win === "left" ? 282 : 322)),
      vx: 6.0 + (i % 5) * 1.5,
      vy: 7.5 + (i % 4) * 1.9,
      swayAmp: 4.5 + (i % 4) * 1.2,
      swayFreq: 0.9 + (i % 3) * 0.25,
      phase: i * 1.27,
      color: SAKURA_COLORS[i % SAKURA_COLORS.length],
    });
  }

  function drawSakuraPetals(dt, t, midDx, midDy) {
    const drawBatch = (winName) => {
      ctx.save();
      if (winName === "left") clipLeftWindow(ctx);
      else clipCenterWindow(ctx);
      for (let i = 0; i < SAKURA_PETALS.length; i++) {
        const p = SAKURA_PETALS[i];
        if (p.win !== winName) continue;
        if (!reducedMotion) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (winName === "left") {
            if (p.x > 192) p.x = -2;
            if (p.y > 382) { p.y = 72; p.x = 6 + Math.random() * 140; }
          } else {
            if (p.x > 760) p.x = 258;
            if (p.y > 418) { p.y = 72; p.x = 262 + Math.random() * 440; }
          }
        }
        const sway = reducedMotion ? 0 : Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
        const px = snap2(p.x + sway + midDx);
        const py = snap2(p.y + midDy);
        const flip = !reducedMotion && Math.floor(t * 2.1 + p.phase) % 2 === 1;

        ctx.globalAlpha = 0.84;
        ctx.fillStyle = p.color;
        if (flip) {
          ctx.fillRect(px, py + 2, 2, 2);
          ctx.fillRect(px + 2, py, 2, 2);
          ctx.globalAlpha = 0.45;
          ctx.fillRect(px, py, 2, 2);
        } else {
          ctx.fillRect(px, py, 2, 2);
          ctx.fillRect(px + 2, py + 2, 2, 2);
          ctx.globalAlpha = 0.45;
          ctx.fillRect(px + 2, py, 2, 2);
        }
      }
      ctx.restore();
    };
    drawBatch("left");
    drawBatch("center");
  }

  // 6B. Valentine: Tiny floating pixel hearts outside both windows
  const VALENTINE_HEART_M = [
    ".P.P.",
    "PWPPP",
    "PPPPP",
    ".PPP.",
    "..P..",
  ];
  const VALENTINE_HEART_S = [
    "P.P",
    "PPP",
    ".P.",
  ];
  const VALENTINE_PALETTES = [
    { P: "#f5c2e7", W: "#fff0f7" },
    { P: "#ed8796", W: "#ffe5eb" },
    { P: "#f0c6c6", W: "#fff4f4" },
  ];
  const VALENTINE_HEARTS = [];
  for (let i = 0; i < 14; i++) {
    const win = i < 4 ? "left" : "center";
    VALENTINE_HEARTS.push({
      win,
      x: win === "left" ? 16 + ((i * 41) % 156) : 274 + (((i - 4) * 67) % 456),
      y: 92 + ((i * 53) % (win === "left" ? 268 : 302)),
      vy: -(7.2 + (i % 4) * 1.6),
      swayAmp: 5.0 + (i % 3) * 1.5,
      swayFreq: 0.95 + (i % 3) * 0.22,
      phase: i * 1.41,
      mini: i % 2 === 1,
      palette: VALENTINE_PALETTES[i % VALENTINE_PALETTES.length],
    });
  }

  function drawValentineHearts(dt, t, midDx, midDy) {
    const drawBatch = (winName) => {
      ctx.save();
      if (winName === "left") clipLeftWindow(ctx);
      else clipCenterWindow(ctx);
      const maxY = winName === "left" ? 380 : 416;
      for (let i = 0; i < VALENTINE_HEARTS.length; i++) {
        const h = VALENTINE_HEARTS[i];
        if (h.win !== winName) continue;
        if (!reducedMotion) {
          h.y += h.vy * dt;
          if (h.y < 64) {
            h.y = maxY;
            h.x = winName === "left" ? 14 + Math.random() * 158 : 272 + Math.random() * 462;
          }
        }
        const sway = reducedMotion ? 0 : Math.sin(t * h.swayFreq + h.phase) * h.swayAmp;
        const hx = snap2(h.x + sway + midDx);
        const hy = snap2(h.y + midDy);
        const edgeFade = Math.min(1, Math.max(0.25, Math.min((h.y - 68) / 36, (maxY - h.y) / 36)));

        drawFlatPixelSprite(
          h.mini ? VALENTINE_HEART_S : VALENTINE_HEART_M,
          h.palette,
          hx,
          hy,
          2,
          false,
          0.86 * edgeFade
        );
      }
      ctx.restore();
    };
    drawBatch("left");
    drawBatch("center");
  }

  // 7. April Fools: Occasional playful RGB scan-bar glitch blink across distant stars
  let aprilGlitchUntil = 0;
  let nextAprilGlitchAt = 0.55;

  function drawAprilFoolsGlitch(t, deepDx, deepDy) {
    if (reducedMotion) {
      // Static retro chromatic nod beside diamond stars (zero flashing)
      ctx.save();
      clipCenterWindow(ctx);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < DIAMOND_STARS.length; i++) {
        const ds = DIAMOND_STARS[i];
        ctx.fillStyle = "rgba(85, 242, 232, 0.45)";
        ctx.fillRect(snap2(ds.x + deepDx) - 6, snap2(ds.y + deepDy), 2, 2);
        ctx.fillStyle = "rgba(255, 85, 153, 0.45)";
        ctx.fillRect(snap2(ds.x + deepDx) + 6, snap2(ds.y + deepDy), 2, 2);
      }
      ctx.restore();
      return;
    }

    if (t >= nextAprilGlitchAt) {
      const dur = 0.26 + Math.random() * 0.14;
      aprilGlitchUntil = t + dur;
      nextAprilGlitchAt = aprilGlitchUntil + 3.0 + Math.random() * 2.4;
    }
    if (t > aprilGlitchUntil) return;

    const tick = Math.floor(t * 15);
    const barColors = [
      "rgba(255, 85, 153, 0.26)",
      "rgba(85, 242, 232, 0.26)",
      "rgba(238, 212, 159, 0.18)",
    ];

    // Center window distant-star RGB scan-bars
    ctx.save();
    clipCenterWindow(ctx);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const y = snap2(86 + ((tick * 53 + i * 79) % 312));
      const x = snap2(262 + ((tick * 37 + i * 97) % 140));
      const w = snap2(160 + ((tick * 29 + i * 67) % 260));
      ctx.fillStyle = barColors[i % barColors.length];
      ctx.fillRect(x, y, w, 2);
      ctx.fillStyle = barColors[(i + 1) % barColors.length];
      ctx.fillRect(x + (i % 2 === 0 ? 4 : -4), y + 2, Math.max(48, w - 36), 2);
    }
    // Playful chromatic star shift pixels
    for (let i = 0; i < 4; i++) {
      const st = PINK_STARS[(tick + i * 3) % PINK_STARS.length];
      if (st.win !== "center") continue;
      const sx = snap2(st.x + deepDx);
      const sy = snap2(st.y + deepDy);
      ctx.fillStyle = "rgba(85, 242, 232, 0.65)";
      ctx.fillRect(sx - 4, sy, 2, 2);
      ctx.fillStyle = "rgba(255, 85, 153, 0.65)";
      ctx.fillRect(sx + 4, sy, 2, 2);
    }
    ctx.restore();

    // Left window subtle companion scan-bars
    ctx.save();
    clipLeftWindow(ctx);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 2; i++) {
      const y = snap2(92 + ((tick * 47 + i * 113) % 240));
      ctx.fillStyle = barColors[(i + 1) % barColors.length];
      ctx.fillRect(4, y, 184, 2);
    }
    ctx.restore();
  }

  function syncFestivalTransition(fest, t) {
    if (fest === lastFestivalId) return;
    lastFestivalId = fest;
    nyFireworks.length = 0;
    nextNyFireworkAt = t + 0.45;
    aprilGlitchUntil = 0;
    nextAprilGlitchAt = t + 0.55;
  }

  function drawSeasonalDeepLayer(fest, t, deepDx, deepDy) {
    if (fest === "midautumn") {
      drawMidAutumnMoon(t, deepDx, deepDy);
    } else if (fest === "newyear") {
      drawNewYearFireworks(t, deepDx, deepDy);
    } else if (fest === "aprilfools") {
      drawAprilFoolsGlitch(t, deepDx, deepDy);
    }
  }

  function drawSeasonalMidLayer(fest, dt, t, midDx, midDy) {
    if (fest === "xmas") {
      drawXmasSnow(dt, t, midDx, midDy);
    } else if (fest === "cny") {
      drawCnyLanterns(dt, t, midDx, midDy);
    } else if (fest === "halloween") {
      drawHalloweenGhost(dt, t, midDx, midDy);
    } else if (fest === "sakura") {
      drawSakuraPetals(dt, t, midDx, midDy);
    } else if (fest === "valentine") {
      drawValentineHearts(dt, t, midDx, midDy);
    }
  }

  function drawSeasonalCabinInterior(fest, t) {
    if (fest === "xmas") {
      drawXmasFairyLights(t);
    }
  }

  // --- Click Empty Sky / Windows to Launch Pixel Shooting Star ---
  document.addEventListener("click", (e) => {
    const tag = e.target && e.target.tagName;
    if (["A", "BUTTON", "INPUT", "TEXTAREA", "IFRAME", "LABEL"].includes(tag)) return;
    const isImmersive = document.documentElement.classList.contains("immersive-wallpaper");
    if (
      !isImmersive &&
      e.target &&
      e.target.closest &&
      e.target.closest(
        "a, button, input, textarea, .hero-card, .terminal-window, .tele-card, .project-card, .post-item, .glass-panel, .article-card, .gb-composer, .gb-card, .modal-box, .cinema-frame, .topbar, .statusbar, .about-drawer, .drawer-backdrop, .about-edge-tab, .vinyl-dock, .vinyl-screensaver, .pulse-card, .memos-box, .auto-toc, .egg-pet-cat, .egg-bsod, .shadow-overlay, .shadow-whisper-btn, .claude-buddy, .gemini-buddy, .lab-overlay, .lab-wm-layer, .lab-wm-win, .lab-wm-dock, .miu-dock, .miu-modal, .miu-breach-hud, .miu-lightbox, .miu-pod, .miu-term-box, .miu-showcase, .miu-dossier-card, .miu-art-card, .pro-overlay, #cxesty-boot, #festival-modal, #ny-egg-overlay, #sb-festival"
      )
    ) {
      return;
    }
    if (e.target && e.target.closest && e.target.closest("#btn-exit-immersive, .vinyl-dock, .vinyl-screensaver, .lab-overlay, .lab-wm-win, .lab-wm-dock, .miu-dock, .miu-modal, .miu-breach-hud, .miu-lightbox, .miu-pod, .miu-term-box, .miu-showcase, .miu-dossier-card, .miu-art-card, .pro-overlay, #cxesty-boot, #festival-modal, #ny-egg-overlay, #sb-festival")) return;

    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * BASE_W;
    const cy = ((e.clientY - rect.top) / rect.height) * BASE_H;
    const inLeft = cx >= 4 && cx <= 188 && cy >= 72 && cy <= 375;
    const inCenter = cx >= 260 && cx <= 754 && cy >= 72 && cy <= 414;
    if (inLeft) {
      spawnMeteor("left", cx, cy);
    } else if (inCenter) {
      spawnMeteor("center", cx, cy);
    } else {
      spawnMeteor();
    }
    window.dispatchEvent(new CustomEvent("cxesty:meteor-click", { detail: { x: e.clientX, y: e.clientY } }));
  });

  window.CxestySpace = {
    config,
    spawnMeteor,
    spawnMeteorShower,
    addCustomSprite,
    getCustomSprites: () => customFloaters.map((f) => ({ id: f.id, name: f.name })),
    clearCustomSprites,
    setMiuMode,
    getMiuMode,
    cycleMiuMode,
    triggerMiuGlitch,
    getActiveFestival,
  };

  // --- Main Render Loop with Overlay / Visibility / Reduced-Motion Auto-Pause ---
  let lastTime = performance.now();
  let elapsed = 0;
  let rafId = null;
  let lastCanvasTransform = "";

  function isCanvasOccluded() {
    if (document.hidden) return true;
    if (window.CxestyCore && typeof window.CxestyCore.isFullscreenOpaqueOpen === "function") {
      if (window.CxestyCore.isFullscreenOpaqueOpen()) return true;
    } else {
      const root = document.documentElement;
      if (
        root &&
        (root.classList.contains("boot-open") ||
          root.classList.contains("ny-egg-open") ||
          root.classList.contains("viz-open"))
      ) {
        return true;
      }
      if (
        document.querySelector(
          ".egg-bsod, #cxesty-boot.open, #ny-egg-overlay.open, #vinyl-screensaver.open, #lab-overlay.open, #arcade-overlay.open, #pro-overlay.open, #shadow-overlay.open, #miu-lightbox.open"
        )
      ) {
        return true;
      }
    }
    return false;
  }

  function applyCanvasTransform(val) {
    if (val !== lastCanvasTransform) {
      lastCanvasTransform = val;
      canvas.style.transform = val;
    }
  }

  function renderAt(t, dt) {
    if (config.parallax && !reducedMotion) {
      if (isTouch) {
        smoothX = Math.sin(t * 0.25) * 0.35;
        smoothY = Math.cos(t * 0.19) * 0.22;
      } else {
        smoothX += (mouseX - smoothX) * 0.05;
        smoothY += (mouseY - smoothY) * 0.05;
      }
      const tx = (-smoothX * 7.5).toFixed(2);
      const ty = (-smoothY * 4.5).toFixed(2);
      applyCanvasTransform(`translate3d(${tx}px, ${ty}px, 0)`);
    } else {
      smoothX = 0;
      smoothY = 0;
      applyCanvasTransform("translate3d(0, 0, 0)");
    }

    if (allLayersReady()) {
      const useParallax = config.parallax && !reducedMotion;
      const deepDx = useParallax ? Math.round(smoothX * 8) : 0;
      const deepDy = useParallax ? Math.round(smoothY * 5) : 0;
      const midDx = useParallax ? Math.round(smoothX * 4.5) : 0;
      const midDy = useParallax ? Math.round(smoothY * 2.8) : 0;
      const activeFest = config.festival ? getActiveFestival() : "";
      syncFestivalTransition(activeFest, t);

      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#04040a";
      ctx.fillRect(0, 0, BASE_W, BASE_H);

      // 1. Deep Space Background
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 66, 200, 354);
      ctx.rect(252, 66, 512, 358);
      ctx.clip();
      ctx.drawImage(spaceBgImg, deepDx - OVERSCAN, deepDy - OVERSCAN);
      ctx.restore();

      // 2. Deep Space Dynamic Layer (BEHIND planets)
      if (config.cosmos && !reducedMotion) {
        updateAndDrawAurora(t, deepDx, deepDy);
      }
      if (config.stars) {
        drawConstellations(t, deepDx, deepDy);
        // Batched into exactly 2 window-clipped passes (left + center) instead of ~86 per-star clips!
        drawStarWindowPass("left", MICRO_STARS_LEFT, PINK_STARS_LEFT, DIAMOND_STARS_LEFT, t, deepDx, deepDy);
        drawStarWindowPass("center", MICRO_STARS_CENTER, PINK_STARS_CENTER, DIAMOND_STARS_CENTER, t, deepDx, deepDy);
      }
      if (config.meteors || meteors.length > 0 || spaceShip) {
        drawMeteorsAndShip(dt, t, deepDx, deepDy);
      }
      if (activeFest) {
        drawSeasonalDeepLayer(activeFest, t, deepDx, deepDy);
      }

      // 3. Planet/Moon Foreground Occluders
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 66, 200, 354);
      ctx.rect(252, 66, 512, 358);
      ctx.clip();
      ctx.drawImage(planetsFgImg, deepDx - OVERSCAN, deepDy - OVERSCAN);
      ctx.restore();

      // 4. Mid-Space Drifting Objects & Bobbing Left Asteroid
      drawMidSpaceLayer(dt, t, midDx, midDy, activeFest);

      // 5. Dual-Trace Oscilloscope Monitor (masked seamlessly by cabin-fg.webp!)
      if (config.graph) {
        drawWaveformMonitor(dt, t);
      }

      // 6. Stationary Cabin Foreground
      ctx.drawImage(cabinFgImg, 0, 0);

      // 7. Cabin Interior Polishes (CCTV + Glasses Glint / Phone Glow + Seasonal Frame Decor)
      if (config.camera) {
        drawCameraEffects(dt, t);
      }
      if (config.character) {
        drawCharacterEffects(t);
      }
      if (activeFest) {
        drawSeasonalCabinInterior(activeFest, t);
      }
    } else if (posterImg.complete && posterImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(posterImg, 0, 0, BASE_W, BASE_H);
      if (meteors.length > 0) drawMeteorsAndShip(dt, t, 0, 0);
      if (config.festival) {
        const posterFest = getActiveFestival();
        if (posterFest === "xmas") drawXmasFairyLights(t);
      }
    }
  }

  function renderStaticFrame() {
    renderAt(elapsed, 0);
  }

  function frame(now) {
    if (reducedMotion || isCanvasOccluded()) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;
    renderAt(elapsed, dt);
  }

  function startLoop() {
    if (reducedMotion || isCanvasOccluded()) return;
    if (rafId !== null) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(frame);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function syncRunState() {
    if (isCanvasOccluded()) {
      stopLoop();
      return;
    }
    if (reducedMotion) {
      stopLoop();
      renderStaticFrame();
      return;
    }
    startLoop();
  }

  function onReducedMotionChange(e) {
    reducedMotion = Boolean(e.matches);
    config.parallax = !reducedMotion;
    resizeCanvas();
    syncRunState();
  }
  if (typeof reducedMotionMq.addEventListener === "function") {
    reducedMotionMq.addEventListener("change", onReducedMotionChange);
  } else if (typeof reducedMotionMq.addListener === "function") {
    reducedMotionMq.addListener(onReducedMotionChange);
  }

  function onResizeOrTheme() {
    buildStaticGradients();
    if (reducedMotion && !isCanvasOccluded()) {
      renderStaticFrame();
    }
  }
  window.addEventListener("resize", onResizeOrTheme, { passive: true });
  window.addEventListener("cxesty:overlay-change", syncRunState);
  window.addEventListener("cxesty:festival-change", onResizeOrTheme);
  document.addEventListener("visibilitychange", syncRunState);

  if (typeof MutationObserver === "function" && document.documentElement) {
    new MutationObserver((mutations) => {
      let needThemeSync = false;
      let needRunSync = false;
      for (let i = 0; i < mutations.length; i++) {
        const attr = mutations[i].attributeName;
        if (attr === "data-mode" || attr === "data-festival") needThemeSync = true;
        if (attr === "class") needRunSync = true;
      }
      if (needThemeSync) onResizeOrTheme();
      if (needRunSync) syncRunState();
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-mode", "data-festival"],
    });
  }

  window.addEventListener("beforeunload", () => {
    stopLoop();
    if (!isTouch) window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("resize", resizeCanvas);
    window.removeEventListener("resize", onResizeOrTheme);
  });

  syncRunState();
})();
