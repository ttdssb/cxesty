/* ==========================================================================
   Space Cabin Live Pixel Canvas — Adapted & Ultra-Optimized from Cxesty's
   Wallpaper Engine Space Cabin setup (WebP layers + Bayer Aurora + Meteors)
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
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Responsive cover sizing with slight overscan for mouse parallax
  function resizeCanvas() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.max(vw / BASE_W, vh / BASE_H) * 1.03;
    canvas.style.width = Math.ceil(BASE_W * scale) + "px";
    canvas.style.height = Math.ceil(BASE_H * scale) + "px";
  }
  window.addEventListener("resize", resizeCanvas, { passive: true });
  document.addEventListener("fullscreenchange", () => setTimeout(resizeCanvas, 60));
  resizeCanvas();

  // Smooth mouse parallax
  let targetX = 0, targetY = 0;
  let smoothX = 0, smoothY = 0;
  window.addEventListener(
    "mousemove",
    (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  // Progressive image loader: fast poster first, then multi-layer parallax
  function loadImg(name) {
    const img = new Image();
    img.decoding = "async";
    img.src = imgUrl(name);
    return img;
  }

  const posterImg = loadImg("space-poster.webp");
  let spaceBgImg = null;
  let planetsFgImg = null;
  let cabinFgImg = null;
  let asteroidImg = null;
  let layersRequested = false;

  function loadParallaxLayers() {
    if (layersRequested) return;
    layersRequested = true;
    spaceBgImg = loadImg("space-bg.webp");
    planetsFgImg = loadImg("planets-fg.webp");
    cabinFgImg = loadImg("cabin-fg.webp");
    asteroidImg = loadImg("asteroid-left.webp");
  }

  // Trigger parallax layers after poster loads or on idle so FCP stays blazing fast
  posterImg.addEventListener("load", () => {
    if ("requestIdleCallback" in window) {
      requestIdleCallback(loadParallaxLayers, { timeout: 1200 });
    } else {
      setTimeout(loadParallaxLayers, 250);
    }
  });
  setTimeout(loadParallaxLayers, 1500);

  function layersReady() {
    return (
      spaceBgImg && spaceBgImg.complete && spaceBgImg.naturalWidth > 0 &&
      planetsFgImg && planetsFgImg.complete && planetsFgImg.naturalWidth > 0 &&
      cabinFgImg && cabinFgImg.complete && cabinFgImg.naturalWidth > 0
    );
  }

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

  // Bayer-dithered cosmic aurora (offscreen 125x80 upscaled crisp 4x -> ultra low CPU)
  const BAYER_4X4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];
  const AUR_W = 125;
  const AUR_H = 80;
  const aurCanvas = document.createElement("canvas");
  aurCanvas.width = AUR_W;
  aurCanvas.height = AUR_H;
  const aurCtx = aurCanvas.getContext("2d");
  const aurImg = aurCtx.createImageData(AUR_W, AUR_H);
  const aurBuf = new Uint32Array(aurImg.data.buffer);
  const AUR_COLORS = [0x00000000, 0x22b8685c, 0x2ae07a9c, 0x26c086e6];
  let lastAur = -1;

  function drawAurora(t, dx, dy) {
    if (t - lastAur >= 0.09) {
      lastAur = t;
      aurBuf.fill(0);
      for (let y = 0; y < AUR_H; y++) {
        const ny = y / AUR_H;
        const bRow = BAYER_4X4[y & 3];
        for (let x = 0; x < AUR_W; x++) {
          const nx = x / AUR_W;
          const r1 = 0.56 + 0.14 * Math.sin(nx * 5.2 + t * 0.24) + 0.06 * Math.cos(nx * 9.8 - t * 0.19);
          const r2 = 0.36 + 0.12 * Math.cos(nx * 4.1 - t * 0.18);
          const d1 = Math.abs(ny - r1) / (0.14 + 0.04 * Math.sin(nx * 6 + t * 0.3));
          const d2 = Math.abs(ny - r2) / 0.11;
          const fade = Math.sin(nx * Math.PI);
          const intensity = Math.max(Math.max(0, 1 - d1 * d1) * 0.85, Math.max(0, 1 - d2 * d2) * 0.6) * fade;
          if (intensity <= 0.09) continue;
          const thresh = (bRow[x & 3] + 0.5) / 16.0;
          if (intensity * 0.72 > thresh) {
            const shade = Math.sin(nx * 7.5 + ny * 3 + t * 0.32);
            aurBuf[y * AUR_W + x] = AUR_COLORS[shade > 0.35 ? 3 : shade > -0.25 ? 2 : 1];
          }
        }
      }
      aurCtx.putImageData(aurImg, 0, 0);
    }

    ctx.save();
    clipCenterWindow(ctx);
    ctx.globalCompositeOperation = "lighter";
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(aurCanvas, 258 + dx, 70 + dy, AUR_W * 4, AUR_H * 4);
    ctx.restore();
  }

  // Real star coordinates extracted from Cxesty's Space Cabin art
  const DIAMOND_STARS = [
    { x: 342, y: 261, speed: 1.5, phase: 0.2 },
    { x: 582, y: 345, speed: 1.25, phase: 2.1 },
  ];

  const PINK_STARS = [
    { x: 116, y: 274, speed: 1.4, phase: 0.5, rgb: [216, 198, 255] },
    { x: 284, y: 273, speed: 1.6, phase: 1.1, rgb: [210, 205, 255] },
    { x: 366, y: 279, speed: 1.3, phase: 3.0, rgb: [245, 194, 231] },
    { x: 366, y: 331, speed: 1.8, phase: 0.8, rgb: [245, 194, 231] },
    { x: 409, y: 214, speed: 1.5, phase: 2.2, rgb: [198, 160, 246] },
    { x: 461, y: 212, speed: 1.7, phase: 5.0, rgb: [245, 194, 231] },
    { x: 491, y: 282, speed: 1.1, phase: 1.7, rgb: [245, 194, 231] },
    { x: 608, y: 221, speed: 1.4, phase: 0.3, rgb: [138, 173, 244] },
    { x: 641, y: 163, speed: 1.25, phase: 2.8, rgb: [245, 194, 231] },
    { x: 724, y: 171, speed: 1.35, phase: 1.9, rgb: [245, 194, 231] },
  ];

  const CONSTELLATIONS = [
    [[284, 273], [342, 261], [409, 214], [461, 212], [491, 282]],
    [[366, 279], [366, 331], [491, 282], [608, 221]],
    [[608, 221], [641, 163], [724, 171]],
  ];

  function drawSparkle(x, y, arm, alpha, rgb) {
    if (alpha <= 0.05) return;
    const sx = snap2(x), sy = snap2(y);
    const [r, g, b] = rgb;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = `rgba(255,255,255,${Math.min(0.95, alpha)})`;
    ctx.fillRect(sx, sy, 2, 2);
    for (let k = 1; k <= arm; k++) {
      const a = alpha * (1 - k / (arm + 1.1));
      ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
      ctx.fillRect(sx - k * 2, sy, 2, 2);
      ctx.fillRect(sx + k * 2, sy, 2, 2);
      ctx.fillRect(sx, sy - k * 2, 2, 2);
      ctx.fillRect(sx, sy + k * 2, 2, 2);
    }
    ctx.restore();
  }

  // Interactive Pixel Meteors
  const meteors = [];
  function spawnMeteor(startX, startY) {
    const win = startX !== undefined && startX < 196 ? "left" : "center";
    const sx = startX !== undefined ? startX : (Math.random() < 0.22 ? 125 + Math.random() * 55 : 460 + Math.random() * 270);
    const sy = startY !== undefined ? startY : (86 + Math.random() * 120);
    const speed = 240 + Math.random() * 130;
    const angle = (135 + (Math.random() - 0.5) * 18) * (Math.PI / 180);
    const palette = [
      [245, 194, 231], // pink
      [198, 160, 246], // mauve
      [138, 173, 244], // blue
      [139, 213, 202], // teal
    ];
    meteors.push({
      win,
      x: sx,
      y: sy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: 1.0 + Math.random() * 0.45,
      len: 22 + Math.floor(Math.random() * 10),
      rgb: palette[Math.floor(Math.random() * palette.length)],
    });
    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 1.0 } }));
  }

  function spawnMeteorShower(count) {
    const total = count || 6;
    for (let i = 0; i < total; i++) {
      setTimeout(() => spawnMeteor(), i * 150);
    }
  }

  function drawMeteors(dt, bgDx, bgDy) {
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.life >= m.maxLife) {
        meteors.splice(i, 1);
        continue;
      }
      const p = m.life / m.maxLife;
      const alpha = Math.sin(p * Math.PI);
      ctx.save();
      if (m.win === "left") clipLeftWindow(ctx);
      else clipCenterWindow(ctx);
      ctx.globalCompositeOperation = "lighter";
      const mag = Math.hypot(m.vx, m.vy) || 1;
      const ux = m.vx / mag, uy = m.vy / mag;
      for (let k = 0; k < m.len; k++) {
        const a = alpha * Math.pow(1 - k / m.len, 0.85);
        const tx = snap2(m.x - ux * k * 2.4 + bgDx);
        const ty = snap2(m.y - uy * k * 2.4 + bgDy);
        if (k === 0) {
          ctx.fillStyle = `rgba(255,255,255,${Math.min(1, a * 1.15)})`;
          ctx.fillRect(tx - 1, ty - 1, 4, 4);
        } else {
          ctx.fillStyle = `rgba(${m.rgb[0]},${m.rgb[1]},${m.rgb[2]},${a * 0.95})`;
          ctx.fillRect(tx, ty, 2, 2);
          if (k < 5) {
            ctx.fillStyle = `rgba(255,255,255,${a * 0.45})`;
            ctx.fillRect(tx, ty, 2, 2);
          }
        }
      }
      ctx.restore();
    }
  }

  // Expose API for terminal / command palette / click-to-shoot
  window.CxestySpace = {
    spawnMeteor,
    spawnMeteorShower,
  };

  // Click empty sky or anywhere during immersive wallpaper mode to fire a pixel meteor
  document.addEventListener("click", (e) => {
    const tag = e.target && e.target.tagName;
    if (["A", "BUTTON", "INPUT", "TEXTAREA", "IFRAME", "LABEL"].includes(tag)) return;
    const isImmersive = document.documentElement.classList.contains("immersive-wallpaper");
    if (
      !isImmersive &&
      e.target &&
      e.target.closest &&
      e.target.closest(
        "a, button, input, .hero-card, .terminal-window, .tele-card, .project-card, .post-item, .glass-panel, .article-card, .modal-box, .cinema-frame, .topbar, .statusbar, .about-drawer, .drawer-backdrop, .about-edge-tab"
      )
    ) {
      return;
    }
    if (e.target && e.target.closest && e.target.closest("#btn-exit-immersive")) return;

    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * BASE_W;
    const cy = ((e.clientY - rect.top) / rect.height) * BASE_H;
    if (cx < 194) {
      spawnMeteor(Math.max(20, Math.min(184, cx)), Math.max(82, Math.min(300, cy)));
    } else if (cx >= 260 && cx <= 756) {
      spawnMeteor(cx, Math.max(82, Math.min(310, cy)));
    } else {
      spawnMeteor();
    }
    window.dispatchEvent(new CustomEvent("cxesty:meteor-click", { detail: { x: e.clientX, y: e.clientY } }));
  });

  // Live CRT Dual-Trace Oscilloscope inside the Space Cabin monitor
  function drawCabinOscilloscope(t, dx, dy) {
    const ox = snap2(842 + dx);
    const oy = snap2(272 + dy);
    const ow = 54;
    const oh = 44;
    ctx.save();
    ctx.fillStyle = "rgba(18, 22, 42, 0.72)";
    ctx.fillRect(ox, oy, ow, oh);
    ctx.fillStyle = "rgba(139, 213, 202, 0.9)";
    for (let i = 0; i < ow; i += 2) {
      const y1 = oy + 16 + Math.sin(i * 0.22 + t * 4.2) * 8;
      ctx.fillRect(ox + i, snap2(y1), 2, 2);
    }
    ctx.fillStyle = "rgba(245, 194, 231, 0.85)";
    for (let i = 0; i < ow; i += 2) {
      const y2 = oy + 28 + Math.cos(i * 0.18 - t * 3.1) * 7;
      ctx.fillRect(ox + i, snap2(y2), 2, 2);
    }
    // CCTV REC blink LED
    if (Math.floor(t * 2) % 2 === 0) {
      ctx.fillStyle = "#ed8796";
      ctx.fillRect(snap2(800 + dx), snap2(62 + dy), 4, 4);
    }
    ctx.restore();
  }

  let nextAutoMeteor = 2.8;
  let lastTs = performance.now();
  let elapsed = 0;
  let rafId = null;

  function render(now) {
    rafId = requestAnimationFrame(render);
    if (document.hidden) {
      lastTs = now;
      return;
    }
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    elapsed += dt;

    smoothX += (targetX - smoothX) * 0.05;
    smoothY += (targetY - smoothY) * 0.05;
    const px = reducedMotion ? 0 : smoothX;
    const py = reducedMotion ? 0 : smoothY;

    ctx.clearRect(0, 0, BASE_W, BASE_H);

    if (layersReady()) {
      const bgDx = -px * 8;
      const bgDy = -py * 5;
      const plDx = -px * 13;
      const plDy = -py * 8;
      const cbDx = px * 5;
      const cbDy = py * 3;

      ctx.drawImage(spaceBgImg, -OVERSCAN + bgDx, -OVERSCAN + bgDy);
      if (!reducedMotion) drawAurora(elapsed, bgDx, bgDy);

      // Constellation shimmer
      const cIdx = Math.floor(elapsed / 8) % CONSTELLATIONS.length;
      const cPhase = (elapsed % 8) / 8;
      if (cPhase < 0.65) {
        const cAlpha = Math.sin((cPhase / 0.65) * Math.PI) * 0.42;
        const pts = CONSTELLATIONS[cIdx];
        ctx.save();
        clipCenterWindow(ctx);
        ctx.fillStyle = `rgba(183, 189, 248, ${cAlpha})`;
        for (let i = 0; i < pts.length - 1; i++) {
          const [x0, y0] = pts[i];
          const [x1, y1] = pts[i + 1];
          const steps = Math.max(2, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 7));
          for (let s = 1; s < steps; s++) {
            const u = s / steps;
            ctx.fillRect(snap2(x0 + (x1 - x0) * u + bgDx), snap2(y0 + (y1 - y0) * u + bgDy), 2, 2);
          }
        }
        ctx.restore();
      }

      // Twinkling stars
      for (const s of PINK_STARS) {
        const wave = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
        drawSparkle(s.x + bgDx, s.y + bgDy, wave > 0.72 ? 2 : 1, wave * 0.85, s.rgb);
      }
      for (const d of DIAMOND_STARS) {
        const wave = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(elapsed * d.speed + d.phase));
        drawSparkle(d.x + bgDx, d.y + bgDy, 3, wave * 0.92, [220, 232, 255]);
      }

      // Auto & user meteors
      if (!reducedMotion && elapsed >= nextAutoMeteor) {
        spawnMeteor();
        nextAutoMeteor = elapsed + 4.5 + Math.random() * 5.5;
      }

      drawMeteors(dt, bgDx, bgDy);

      ctx.drawImage(planetsFgImg, -OVERSCAN + plDx, -OVERSCAN + plDy);
      if (asteroidImg && asteroidImg.complete && asteroidImg.naturalWidth > 0) {
        const bob = Math.sin(elapsed * 1.1) * 4;
        ctx.drawImage(asteroidImg, snap2(150 + plDx), snap2(215 + plDy + bob));
      }
      ctx.drawImage(cabinFgImg, -6 + cbDx, -4 + cbDy, BASE_W + 12, BASE_H + 8);
      drawCabinOscilloscope(elapsed, cbDx, cbDy);
    } else if (posterImg.complete && posterImg.naturalWidth > 0) {
      ctx.drawImage(posterImg, 0, 0, BASE_W, BASE_H);
      drawMeteors(dt, 0, 0);
    }
  }

  rafId = requestAnimationFrame(render);
  window.addEventListener("beforeunload", () => {
    if (rafId) cancelAnimationFrame(rafId);
  });
})();
