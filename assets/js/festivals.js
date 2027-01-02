/* ==========================================================================
   CXESTY ON TOP — Seasonal Holiday Themes (8 UTC+8 Festivals) &
   New Year Kernel Upgrade + Pixel-Art Fireworks Finale (v37)
   - Accurate Beijing Time (UTC+8) Gregorian + 2026–2032 Lunar table
   - Auto-detection + Manual Override + Off persisted in localStorage
   - Crisp integer-snapped pixel-art ambient canvas (#festival-canvas, 8 themes)
   - Interactive #ny-egg-overlay:
     * ACT 1: T-10s Orbital Kernel Upgrade (CRT pixel grid, radial pixel
       hyperspace streaks, RGB Webcore glitch bands, dual-trace Catppuccin
       oscilloscope, live synced terminal boot log, 8-bit chiptune ticks)
     * TRANSITION: 0.32s "THIS YEAR CAN'T LOAD" Webcore glitch tear
     * ACT 2: CXESTY-ORBITAL YYYY.01.01 LTS (pixel-art fireworks, pixel
       cross-stars, mini pixel hearts, floating pixel ASCII glyphs, pixel
       meteors, subtle Sakura Matrix drips, omfetch window, 12 deadpan
       Cxesty git commit Patch Notes, 1-click Stamped ORBITAL PASS jump)
   - Zero external CDNs, pure LF, bilingual 中/EN, full inert & capture Esc a11y
   ========================================================================== */
(function () {
  "use strict";

  if (window.__cxestyFestivalsLoaded) return;
  window.__cxestyFestivalsLoaded = true;

  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const rel = (p) => new URL(p || "", siteRoot).href;
  const isEn = () => Boolean(window.CxestyI18n && window.CxestyI18n.isEn());
  const t = (zh, en) => (isEn() ? en : zh);
  const prefersReduced = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const isMobileViewport = () => window.innerWidth <= 680;
  const snap2 = (v) => Math.floor(v / 2) * 2;
  const pad2 = (n) => String(Math.max(0, n | 0)).padStart(2, "0");

  const KEY_OVERRIDE = "cxesty_festival_override";
  const KEY_VOYAGER = "cxesty_ny_voyager";
  const KEY_VOYAGER_YEAR = "cxesty_ny_voyager_year";
  const KEY_NY_AUTO_PREFIX = "cxesty_ny_auto_";

  /* ------------------------------------------------------------------------
     1. Exact Beijing Time (UTC+8) & 2026–2032 Lunar Tables
     ------------------------------------------------------------------------ */
  function getBeijingDate(nowDate) {
    const d = nowDate instanceof Date ? nowDate : new Date();
    const bj = new Date(d.getTime() + 8 * 3600000);
    return {
      year: bj.getUTCFullYear(),
      month: bj.getUTCMonth() + 1, // 1..12
      day: bj.getUTCDate(), // 1..31
      hours: bj.getUTCHours(),
      minutes: bj.getUTCMinutes(),
      seconds: bj.getUTCSeconds(),
      rawUtcMs: d.getTime(),
    };
  }

  function ymdInt(y, m, d) {
    return y * 10000 + m * 100 + d;
  }

  function getTargetNewYear(nowDate) {
    const bj = getBeijingDate(nowDate);
    return bj.month === 1 && bj.day <= 7 ? bj.year : bj.year + 1;
  }

  // Exact Chinese New Year Eve -> Lantern Festival ranges (UTC+8, 2026–2032)
  const CNY_RANGES = {
    2026: [20260216, 20260303],
    2027: [20270205, 20270220],
    2028: [20280125, 20280209],
    2029: [20290212, 20290227],
    2030: [20300202, 20300217],
    2031: [20310122, 20310206],
    2032: [20320210, 20320225],
  };

  // Exact Mid-Autumn Festival Lunar Aug 14–16 ranges (UTC+8, 2026–2032)
  const MIDAUTUMN_RANGES = {
    2026: [20260924, 20260926],
    2027: [20270914, 20270916],
    2028: [20281002, 20281004],
    2029: [20290921, 20290923],
    2030: [20300911, 20300913],
    2031: [20310930, 20311002],
    2032: [20320918, 20320920],
  };

  const HOLIDAYS = [
    {
      id: "xmas",
      icon: "🎄",
      nameZh: "圣诞节",
      nameEn: "Christmas",
      shortZh: "圣诞",
      shortEn: "Xmas",
      dateZh: "12月23日 – 12月26日",
      dateEn: "Dec 23 – Dec 26",
      descZh: "锐利像素雪花飘落与暖色微光星灯",
      descEn: "Crisp pixel snowfall & warm twinkling cabin lights",
      accent: "#a6da95",
      accent2: "#ed8796",
    },
    {
      id: "newyear",
      icon: "🎆",
      nameZh: "元旦跨年",
      nameEn: "New Year",
      shortZh: "跨年",
      shortEn: "NYE",
      dateZh: "12月30日 – 1月3日",
      dateEn: "Dec 30 – Jan 3",
      descZh: "上升像素星火 · 12/31 23:59:50 自动内核跃迁倒计时",
      descEn: "Rising pixel sparks · Auto kernel-upgrade countdown Dec 31 23:59:50",
      accent: "#eed49f",
      accent2: "#f5c2e7",
    },
    {
      id: "cny",
      icon: "🏮",
      nameZh: "春节 · 元宵",
      nameEn: "Lunar New Year",
      shortZh: "新春",
      shortEn: "CNY",
      dateZh: "除夕 – 正月十五 (农历精确表)",
      dateEn: "NYE – Lantern Fest (Exact Lunar)",
      descZh: "冉冉升起的像素暖光孔明灯与金色星尘",
      descEn: "Rising pixel sky lanterns & warm gold dust",
      accent: "#f5a97f",
      accent2: "#ed8796",
    },
    {
      id: "valentine",
      icon: "💝",
      nameZh: "情人节",
      nameEn: "Valentine's",
      shortZh: "心动",
      shortEn: "Love",
      dateZh: "2月13日 – 2月15日",
      dateEn: "Feb 13 – Feb 15",
      descZh: "温柔漂浮的 Catppuccin 樱花粉像素爱心",
      descEn: "Gentle drifting Catppuccin sakura pixel hearts",
      accent: "#f5c2e7",
      accent2: "#ed8796",
    },
    {
      id: "sakura",
      icon: "🌸",
      nameZh: "樱花季",
      nameEn: "Sakura Season",
      shortZh: "樱花",
      shortEn: "Sakura",
      dateZh: "3月25日 – 4月15日",
      dateEn: "Mar 25 – Apr 15",
      descZh: "随轨风翻飞飘落的 Catppuccin 像素樱花瓣",
      descEn: "Tumbling Catppuccin pixel sakura petals on orbital breeze",
      accent: "#f5c2e7",
      accent2: "#c6a0f6",
    },
    {
      id: "aprilfools",
      icon: "🃏",
      nameZh: "愚人节",
      nameEn: "April Fools",
      shortZh: "整活",
      shortEn: "Glitch",
      dateZh: "4月1日",
      dateEn: "Apr 1",
      descZh: "调皮闪烁的 RGB 色差故障块与像素乱码粒子",
      descEn: "Playful RGB-split glitch blocks & mischievous pixel sparks",
      accent: "#8bd5ca",
      accent2: "#f5c2e7",
    },
    {
      id: "midautumn",
      icon: "🌕",
      nameZh: "中秋佳节",
      nameEn: "Mid-Autumn",
      shortZh: "中秋",
      shortEn: "Moon",
      dateZh: "农历八月十四 – 十六 (精确表)",
      dateEn: "Lunar Aug 14–16 (Exact Lunar)",
      descZh: "澄澈像素月华光尘与细碎像素金桂飘香",
      descEn: "Glowing pixel moon motes & golden pixel osmanthus dust",
      accent: "#eed49f",
      accent2: "#8aadf4",
    },
    {
      id: "halloween",
      icon: "🎃",
      nameZh: "万圣夜",
      nameEn: "Halloween",
      shortZh: "万圣",
      shortEn: "Spooky",
      dateZh: "10月29日 – 11月1日",
      dateEn: "Oct 29 – Nov 1",
      descZh: "软萌漂浮像素小幽灵与紫橙星火余烬",
      descEn: "Cute drifting pixel ghosts & purple/peach pixel embers",
      accent: "#c6a0f6",
      accent2: "#f5a97f",
    },
  ];

  const HOLIDAY_MAP = Object.create(null);
  HOLIDAYS.forEach((h) => {
    HOLIDAY_MAP[h.id] = h;
  });

  function detectFestivalId(nowDate) {
    const bj = getBeijingDate(nowDate);
    const { year, month, day } = bj;
    const code = ymdInt(year, month, day);

    // Priority: specific fixed/lunar festivals before wider seasonal windows
    if (month === 12 && day >= 23 && day <= 26) return "xmas";
    if ((month === 12 && day >= 30) || (month === 1 && day <= 3)) return "newyear";
    if (month === 4 && day === 1) return "aprilfools";

    const cnyRange = CNY_RANGES[year];
    if (cnyRange && code >= cnyRange[0] && code <= cnyRange[1]) return "cny";

    if (month === 2 && day >= 13 && day <= 15) return "valentine";

    if ((month === 3 && day >= 25) || (month === 4 && day <= 15)) return "sakura";

    const midRange = MIDAUTUMN_RANGES[year];
    if (midRange && code >= midRange[0] && code <= midRange[1]) return "midautumn";

    if ((month === 10 && day >= 29) || (month === 11 && day === 1)) return "halloween";

    return null;
  }

  /* ------------------------------------------------------------------------
     2. Persistence & Active State
     ------------------------------------------------------------------------ */
  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function storageSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (_) {}
  }

  function normalizeThemeId(id) {
    const clean = String(id || "").trim().toLowerCase();
    if (!clean || clean === "auto") return "auto";
    if (clean === "off" || clean === "none" || clean === "disable") return "off";
    if (clean === "christmas") return "xmas";
    if (clean === "ny" || clean === "kuanian") return "newyear";
    if (clean === "spring" || clean === "lunar") return "cny";
    if (clean === "moon" || clean === "autumn") return "midautumn";
    if (clean === "spooky") return "halloween";
    if (clean === "fool" || clean === "fools") return "aprilfools";
    return HOLIDAY_MAP[clean] ? clean : null;
  }

  function getOverride() {
    const raw = storageGet(KEY_OVERRIDE);
    const norm = normalizeThemeId(raw);
    return norm || "auto";
  }

  function getActive(nowDate) {
    const mode = getOverride();
    if (mode === "off") return null;
    const detectedId = detectFestivalId(nowDate);
    const activeId = mode === "auto" ? detectedId : mode;
    const meta = activeId ? HOLIDAY_MAP[activeId] : null;
    if (!meta) return null;
    return Object.assign({}, meta, {
      mode,
      autoDetected: mode === "auto",
    });
  }

  function isNyVoyager() {
    return storageGet(KEY_VOYAGER) === "1";
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window.__cxFestToastT);
    window.__cxFestToastT = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* ------------------------------------------------------------------------
     3. Crisp Pixel-Art Ambient Canvas (#festival-canvas, z-index: 2)
        100% integer fillRect sprites, imageSmoothingEnabled = false, ZERO soft arcs
     ------------------------------------------------------------------------ */
  let ambCanvas = null;
  let ambCtx = null;
  let ambRaf = null;
  let ambLastTs = 0;
  let ambElapsed = 0;
  let ambThemeId = null;
  let ambParticles = [];

  const SNOW_PIX = [
    ".X.X.",
    "..X..",
    "XXXXX",
    "..X..",
    ".X.X.",
  ];

  const STAR_PIX = [
    "..X..",
    "..X..",
    "XXHXX",
    "..X..",
    "..X..",
  ];

  const HEART_PIX = [
    ".XX.XX.",
    "XHXXXXX",
    "XXXXXXX",
    ".XXXXX.",
    "..XXX..",
    "...X...",
  ];

  const HEART_MINI_PIX = [
    ".X.X.",
    "XXXXX",
    ".XXX.",
    "..X..",
  ];

  const SAKURA_PIX_A = [
    ".XX.",
    "XHHX",
    "..X.",
  ];

  const SAKURA_PIX_B = [
    "..X.",
    "XHHX",
    ".XX.",
  ];

  const OSMANTHUS_PIX = [
    ".X.",
    "XHX",
    ".X.",
  ];

  const GHOST_PIX_A = [
    "..XXX..",
    ".XXXXX.",
    "XXEXEXX",
    "XXXXXXX",
    "XXXXXXX",
    "X.X.X.X",
  ];

  const GHOST_PIX_B = [
    "..XXX..",
    ".XXXXX.",
    "XXEXEXX",
    "XXXXXXX",
    "XXXXXXX",
    ".X.X.X.",
  ];

  const LANTERN_PIX = [
    "..GG..",
    ".RRRR.",
    "RROORR",
    "RROORR",
    ".RRRR.",
    "..GG..",
    "...G..",
  ];

  function drawTinySprite(ctx, grid, x, y, scale, primary, eyeOrGlow, highlight) {
    const sx = snap2(x);
    const sy = snap2(y);
    const sc = Math.max(1, scale | 0);
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === ".") continue;
        if (ch === "E") ctx.fillStyle = eyeOrGlow || "#181926";
        else if (ch === "O") ctx.fillStyle = "#fff4d2";
        else if (ch === "G") ctx.fillStyle = "#eed49f";
        else if (ch === "H") ctx.fillStyle = highlight || "#ffffff";
        else ctx.fillStyle = primary;
        ctx.fillRect(sx + c * sc, sy + r * sc, sc, sc);
      }
    }
  }

  function isAmbientBlocked() {
    if (!ambThemeId) return true;
    if (document.hidden) return true;
    if (prefersReduced()) return true;
    if (nyOpen) return true;
    if (window.CxestyCore && typeof window.CxestyCore.isFullscreenOpaqueOpen === "function") {
      if (window.CxestyCore.isFullscreenOpaqueOpen()) return true;
    }
    if (document.querySelector("#cxesty-boot.open, #ny-egg-overlay.open, .egg-bsod")) return true;
    return false;
  }

  function ensureAmbientCanvas() {
    if (ambCanvas) return ambCanvas;
    ambCanvas = document.createElement("canvas");
    ambCanvas.id = "festival-canvas";
    ambCanvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(ambCanvas);
    ambCtx = ambCanvas.getContext("2d");
    resizeAmbientCanvas();
    return ambCanvas;
  }

  function resizeAmbientCanvas() {
    if (!ambCanvas) return;
    ambCanvas.width = window.innerWidth;
    ambCanvas.height = window.innerHeight;
    if (ambCtx) ambCtx.imageSmoothingEnabled = false;
  }

  function spawnAmbientParticle(themeId, randomY) {
    const w = (ambCanvas && ambCanvas.width) || window.innerWidth || 1280;
    const h = (ambCanvas && ambCanvas.height) || window.innerHeight || 720;
    const base = {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : 0,
      phase: Math.random() * Math.PI * 2,
      vx: 0,
      vy: 0,
      size: 4,
      alpha: 0.72,
      color: "#f5c2e7",
      kind: themeId,
    };

    if (themeId === "xmas") {
      base.y = randomY ? Math.random() * h : -12 - Math.random() * 40;
      base.vy = 22 + Math.random() * 32;
      base.vx = (Math.random() - 0.5) * 14;
      base.size = Math.random() < 0.28 ? 6 : Math.random() < 0.64 ? 4 : 2;
      base.alpha = 0.48 + Math.random() * 0.44;
      base.color = Math.random() < 0.16 ? "#eed49f" : "#eef4ff";
    } else if (themeId === "newyear") {
      base.y = randomY ? Math.random() * h : h + 12 + Math.random() * 44;
      base.vy = -(26 + Math.random() * 42);
      base.vx = (Math.random() - 0.5) * 16;
      base.size = Math.random() < 0.34 ? 6 : Math.random() < 0.7 ? 4 : 2;
      base.alpha = 0.5 + Math.random() * 0.42;
      const pal = ["#eed49f", "#f5c2e7", "#c6a0f6", "#8bd5ca", "#00f0ff", "#f5a97f"];
      base.color = pal[Math.floor(Math.random() * pal.length)];
    } else if (themeId === "cny") {
      base.y = randomY ? Math.random() * h : h + 20 + Math.random() * 60;
      base.isLantern = Math.random() < 0.46;
      base.vy = base.isLantern ? -(16 + Math.random() * 18) : -(24 + Math.random() * 28);
      base.vx = (Math.random() - 0.5) * 10;
      base.size = base.isLantern ? 2 : Math.random() < 0.5 ? 4 : 2;
      base.alpha = base.isLantern ? 0.76 + Math.random() * 0.2 : 0.48 + Math.random() * 0.4;
      base.color = base.isLantern ? "#ed8796" : "#eed49f";
    } else if (themeId === "valentine") {
      base.y = randomY ? Math.random() * h : h + 16 + Math.random() * 40;
      base.vy = -(18 + Math.random() * 24);
      base.vx = (Math.random() - 0.5) * 12;
      base.size = Math.random() < 0.6 ? 2 : 3;
      base.alpha = 0.5 + Math.random() * 0.36;
      base.color = Math.random() < 0.65 ? "#f5c2e7" : "#ed8796";
    } else if (themeId === "sakura") {
      base.y = randomY ? Math.random() * h : -14 - Math.random() * 40;
      base.vy = 24 + Math.random() * 28;
      base.vx = -12 - Math.random() * 20;
      base.size = Math.random() < 0.5 ? 2 : 3;
      base.alpha = 0.52 + Math.random() * 0.36;
      base.color = Math.random() < 0.7 ? "#f5c2e7" : "#f0c6c6";
    } else if (themeId === "midautumn") {
      base.y = randomY ? Math.random() * h : -10 - Math.random() * 30;
      base.vy = 10 + Math.random() * 16;
      base.vx = (Math.random() - 0.5) * 16;
      base.size = Math.random() < 0.38 ? 4 : 2;
      base.alpha = 0.42 + Math.random() * 0.44;
      base.color = Math.random() < 0.72 ? "#eed49f" : "#f5e0dc";
    } else if (themeId === "halloween") {
      base.y = randomY ? Math.random() * h : h + 20 + Math.random() * 50;
      base.isGhost = Math.random() < 0.36;
      base.vy = base.isGhost ? -(14 + Math.random() * 14) : -(22 + Math.random() * 26);
      base.vx = (Math.random() - 0.5) * 16;
      base.size = base.isGhost ? 2 : 4;
      base.alpha = base.isGhost ? 0.58 + Math.random() * 0.24 : 0.48 + Math.random() * 0.34;
      base.color = base.isGhost ? "#cad3f5" : Math.random() < 0.5 ? "#c6a0f6" : "#f5a97f";
    } else if (themeId === "aprilfools") {
      base.y = randomY ? Math.random() * h : -12 - Math.random() * 40;
      base.vy = 32 + Math.random() * 46;
      base.vx = (Math.random() - 0.5) * 28;
      base.size = 4;
      base.wRect = Math.random() < 0.45 ? 8 : Math.random() < 0.75 ? 6 : 4;
      base.hRect = Math.random() < 0.55 ? 2 : 4;
      base.alpha = 0.54 + Math.random() * 0.36;
      const pal = ["#f5c2e7", "#c6a0f6", "#8bd5ca", "#eed49f", "#ff18b8", "#00f0ff", "#a6da95"];
      base.color = pal[Math.floor(Math.random() * pal.length)];
    }
    return base;
  }

  function rebuildAmbientParticles(themeId) {
    ambThemeId = themeId || null;
    ambParticles = [];
    if (!ambThemeId) {
      stopAmbientLoop(true);
      return;
    }
    ensureAmbientCanvas();
    const mobile = isMobileViewport();
    const countMap = {
      xmas: mobile ? 18 : 38,
      newyear: mobile ? 16 : 34,
      cny: mobile ? 14 : 26,
      valentine: mobile ? 14 : 24,
      sakura: mobile ? 16 : 32,
      midautumn: mobile ? 16 : 30,
      halloween: mobile ? 14 : 24,
      aprilfools: mobile ? 16 : 30,
    };
    const count = countMap[ambThemeId] || 24;
    for (let i = 0; i < count; i++) {
      ambParticles.push(spawnAmbientParticle(ambThemeId, true));
    }
    syncAmbientLoop();
  }

  function renderAmbientFrame(now) {
    if (isAmbientBlocked()) {
      ambRaf = null;
      if (ambCtx && ambCanvas) ambCtx.clearRect(0, 0, ambCanvas.width, ambCanvas.height);
      return;
    }
    ambRaf = requestAnimationFrame(renderAmbientFrame);
    const dt = Math.min(0.05, Math.max(0.001, (now - ambLastTs) / 1000));
    ambLastTs = now;
    ambElapsed += dt;

    const w = ambCanvas.width;
    const h = ambCanvas.height;
    const isLatte = document.documentElement.dataset.mode === "latte";
    ambCtx.imageSmoothingEnabled = false;
    ambCtx.clearRect(0, 0, w, h);

    // Crisp pixel Christmas top-edge fairy lights
    if (ambThemeId === "xmas") {
      const lights = isMobileViewport() ? 10 : 18;
      const bulbColors = ["#ed8796", "#eed49f", "#a6da95", "#8aadf4", "#f5c2e7"];
      ambCtx.globalAlpha = isLatte ? 0.24 : 0.3;
      ambCtx.fillStyle = isLatte ? "#6c6f85" : "#494d64";
      ambCtx.fillRect(0, 56, w, 2);
      for (let i = 0; i < lights; i++) {
        const lx = snap2(((i + 0.5) / lights) * w);
        const ly = snap2(58 + Math.sin(i * 1.1) * 4);
        const tw = 0.38 + 0.62 * (0.5 + 0.5 * Math.sin(ambElapsed * 2.2 + i * 1.3));
        ambCtx.globalAlpha = (isLatte ? 0.55 : 0.82) * tw;
        ambCtx.fillStyle = bulbColors[i % bulbColors.length];
        ambCtx.fillRect(lx - 2, ly, 4, 4);
        ambCtx.globalAlpha = (isLatte ? 0.24 : 0.34) * tw;
        ambCtx.fillRect(lx - 4, ly + 1, 8, 2);
        ambCtx.fillRect(lx - 1, ly - 2, 2, 8);
        ambCtx.globalAlpha = (isLatte ? 0.5 : 0.72) * tw;
        ambCtx.fillStyle = "#ffffff";
        ambCtx.fillRect(lx - 2, ly, 2, 2);
      }
    }

    for (let i = 0; i < ambParticles.length; i++) {
      const p = ambParticles[i];
      const sway = Math.sin(ambElapsed * 1.5 + p.phase) * 14;
      p.x += (p.vx + sway * 0.45) * dt;
      p.y += p.vy * dt;

      if (p.vy > 0 && p.y > h + 24) {
        Object.assign(p, spawnAmbientParticle(ambThemeId, false));
      } else if (p.vy < 0 && p.y < -28) {
        Object.assign(p, spawnAmbientParticle(ambThemeId, false));
      }
      if (p.x < -30) p.x = w + 20;
      if (p.x > w + 30) p.x = -20;

      const px = snap2(p.x);
      const py = snap2(p.y);
      const tw = 0.65 + 0.35 * Math.sin(ambElapsed * 2.6 + p.phase);
      ambCtx.globalAlpha = Math.min(0.92, p.alpha * tw * (isLatte ? 0.85 : 1));

      if (ambThemeId === "xmas") {
        const col = isLatte && p.color === "#eef4ff" ? "#7287fd" : p.color;
        if (p.size >= 6) {
          drawTinySprite(ambCtx, SNOW_PIX, px, py, 2, col);
        } else if (p.size >= 4) {
          ambCtx.fillStyle = col;
          ambCtx.fillRect(px + 2, py, 2, 6);
          ambCtx.fillRect(px, py + 2, 6, 2);
        } else {
          ambCtx.fillStyle = col;
          ambCtx.fillRect(px, py, 2, 2);
        }
      } else if (ambThemeId === "newyear") {
        if (p.size >= 6 && tw > 0.72) {
          drawTinySprite(ambCtx, STAR_PIX, px, py, 2, p.color, null, "#ffffff");
        } else if (p.size >= 4) {
          ambCtx.fillStyle = p.color;
          ambCtx.fillRect(px, py, 4, 4);
          ambCtx.fillStyle = "#ffffff";
          ambCtx.fillRect(px, py, 2, 2);
        } else {
          ambCtx.fillStyle = p.color;
          ambCtx.fillRect(px, py, 2, 2);
        }
      } else if (ambThemeId === "cny") {
        if (p.isLantern) {
          drawTinySprite(ambCtx, LANTERN_PIX, px, py, 2, "#ed8796");
        } else {
          ambCtx.fillStyle = p.color;
          ambCtx.fillRect(px, py, p.size, p.size);
        }
      } else if (ambThemeId === "valentine") {
        drawTinySprite(ambCtx, HEART_PIX, px, py, p.size, p.color, null, "#fff0f7");
      } else if (ambThemeId === "sakura") {
        const col = isLatte ? "#ea76cb" : p.color;
        const hi = isLatte ? "#ffffff" : "#fff0f7";
        const frame = Math.sin(ambElapsed * 2.4 + p.phase) > 0 ? SAKURA_PIX_A : SAKURA_PIX_B;
        drawTinySprite(ambCtx, frame, px, py, p.size, col, null, hi);
      } else if (ambThemeId === "midautumn") {
        const col = isLatte ? "#df8e1d" : p.color;
        if (p.size >= 4) {
          drawTinySprite(ambCtx, OSMANTHUS_PIX, px, py, 2, col, null, "#ffffff");
        } else {
          ambCtx.fillStyle = col;
          ambCtx.fillRect(px, py, 2, 2);
        }
      } else if (ambThemeId === "halloween") {
        if (p.isGhost) {
          const gFrame = Math.sin(ambElapsed * 3.5 + p.phase) > 0 ? GHOST_PIX_A : GHOST_PIX_B;
          drawTinySprite(ambCtx, gFrame, px, py, 2, isLatte ? "#7287fd" : "#cad3f5", "#181926");
        } else {
          ambCtx.fillStyle = p.color;
          ambCtx.fillRect(px, py, p.size, p.size);
        }
      } else if (ambThemeId === "aprilfools") {
        const glitchPop = Math.sin(ambElapsed * 14 + p.phase) > 0.88;
        const jx = glitchPop ? 6 : 0;
        const wr = p.wRect || 4;
        const hr = p.hRect || 4;
        if (glitchPop) {
          ambCtx.fillStyle = "#ff18b8";
          ambCtx.fillRect(px + jx - 2, py, wr, hr);
          ambCtx.fillStyle = "#00f0ff";
          ambCtx.fillRect(px + jx + 2, py, wr, hr);
        }
        ambCtx.fillStyle = p.color;
        ambCtx.fillRect(px + jx, py, wr, hr);
      }
    }
    ambCtx.globalAlpha = 1;
  }

  function stopAmbientLoop(clearCanvas) {
    if (ambRaf !== null) {
      cancelAnimationFrame(ambRaf);
      ambRaf = null;
    }
    if (clearCanvas && ambCtx && ambCanvas) {
      ambCtx.clearRect(0, 0, ambCanvas.width, ambCanvas.height);
    }
  }

  function syncAmbientLoop() {
    if (isAmbientBlocked()) {
      stopAmbientLoop(true);
      return;
    }
    ensureAmbientCanvas();
    if (ambRaf === null) {
      ambLastTs = performance.now();
      ambRaf = requestAnimationFrame(renderAmbientFrame);
    }
  }

  /* ------------------------------------------------------------------------
     4. Apply Theme + Statusbar Pill (#sb-festival) + Clickable #ny-countdown Card
     ------------------------------------------------------------------------ */
  let sbBtn = null;

  function mountStatusbarPill() {
    const leftGroup = document.querySelector(".statusbar .sb-group:first-child");
    if (!leftGroup) return;
    if (!sbBtn || !document.body.contains(sbBtn)) {
      sbBtn = document.getElementById("sb-festival");
      if (!sbBtn) {
        sbBtn = document.createElement("button");
        sbBtn.id = "sb-festival";
        sbBtn.className = "sb-item sb-festival-pill";
        sbBtn.type = "button";
        if (!window.CxestyCore) sbBtn.addEventListener("click", () => openPicker());
        sbBtn.dataset.festBound = "1";
        leftGroup.appendChild(sbBtn);
      }
    }
    const active = getActive();
    const override = getOverride();
    if (active) {
      sbBtn.textContent = `${active.icon} ${isEn() ? active.shortEn : active.shortZh}`;
      sbBtn.classList.add("is-active");
      sbBtn.title = t(
        `当前节日主题: ${active.nameZh} (${override === "auto" ? "自动" : "手动"}) · 点击切换或预览跨年彩蛋`,
        `Active Holiday: ${active.nameEn} (${override === "auto" ? "Auto" : "Manual"}) · Click to switch or preview NY Egg`
      );
    } else {
      sbBtn.textContent = t("✨ 节日", "✨ Fest");
      sbBtn.classList.remove("is-active");
      sbBtn.title = t(
        "8 大节日主题切换器 & 跨年像素烟花彩蛋 · 点击打开",
        "8 Holiday Themes & New Year Pixel Fireworks Egg · Click to open"
      );
    }
    sbBtn.setAttribute("aria-label", sbBtn.title);
  }

  function syncNewYearTelemetryCard() {
    const nyVal = document.getElementById("ny-countdown");
    if (!nyVal) return;
    const card = nyVal.closest(".tele-card");
    if (!card) return;

    card.classList.add("clickable", "tele-ny-card");
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    const tip = t(
      "点击体验跨年 10 秒内核跃迁 & 像素烟花终端彩蛋",
      "Click to launch New Year 10s Kernel Upgrade & Pixel Fireworks Egg"
    );
    card.title = tip;
    card.setAttribute("aria-label", tip);

    const labelRow = card.querySelector(".tele-label");
    if (labelRow) {
      let badge = labelRow.querySelector(".tele-ny-badge");
      if (!badge) {
        const spans = labelRow.querySelectorAll("span");
        badge = spans.length >= 2 ? spans[spans.length - 1] : document.createElement("span");
        badge.className = "tele-ny-badge";
        badge.removeAttribute("style");
        if (!badge.parentNode) labelRow.appendChild(badge);
      }
      badge.textContent = t("🎆 跨年彩蛋", "🎆 NY Egg");
    }

    if (!card.dataset.nyBound) {
      card.dataset.nyBound = "1";
      if (!window.CxestyCore) {
        card.addEventListener("click", (e) => {
          e.preventDefault();
          launchNewYearShow(true);
        });
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            launchNewYearShow(true);
          }
        });
      }
    }
  }

  function applyFestivalTheme(silent) {
    const active = getActive();
    const nextId = active ? active.id : "";
    document.documentElement.dataset.festival = nextId;
    mountStatusbarPill();
    rebuildAmbientParticles(nextId || null);
    if (pickerOpen) renderPickerBody();
    window.dispatchEvent(
      new CustomEvent("cxesty:festival-change", {
        detail: { id: nextId, active, override: getOverride() },
      })
    );
    if (!silent) {
      const ov = getOverride();
      if (ov === "off") {
        showToast(t("🚫 节日氛围特效已关闭（可随时重新开启）", "🚫 Holiday effects turned off"));
      } else if (ov === "auto") {
        showToast(
          active
            ? t(`🤖 已恢复自动跟随：当前为 ${active.icon} ${active.nameZh}`, `🤖 Auto mode restored: ${active.icon} ${active.nameEn}`)
            : t("🤖 已恢复北京时间自动节日检测（今日非节日）", "🤖 Auto UTC+8 holiday detection restored")
        );
      } else if (active) {
        showToast(t(`${active.icon} 已切换节日主题：${active.nameZh}`, `${active.icon} Holiday theme: ${active.nameEn}`));
      }
    }
  }

  function setTheme(themeId, silent) {
    const norm = normalizeThemeId(themeId);
    if (!norm) return false;
    storageSet(KEY_OVERRIDE, norm);
    applyFestivalTheme(Boolean(silent));
    return true;
  }

  /* ------------------------------------------------------------------------
     5. Holiday Theme Picker Modal (#festival-modal, z-index: 125)
     ------------------------------------------------------------------------ */
  let pickerEl = null;
  let pickerOpen = false;
  let pickerPrevFocus = null;

  function ensurePickerModal() {
    if (pickerEl) return pickerEl;
    pickerEl = document.createElement("div");
    pickerEl.id = "festival-modal";
    pickerEl.className = "fest-modal-backdrop";
    pickerEl.setAttribute("role", "dialog");
    pickerEl.setAttribute("aria-modal", "true");
    pickerEl.setAttribute("aria-label", "Holiday Theme Switcher");
    pickerEl.setAttribute("aria-hidden", "true");
    pickerEl.inert = true;

    pickerEl.addEventListener("click", (e) => {
      const target = e.target;
      if (target === pickerEl || (target.closest && target.closest("[data-fest-close]"))) {
        closePicker();
        return;
      }
      const modeBtn = target.closest && target.closest("[data-fest-set]");
      if (modeBtn) {
        setTheme(modeBtn.getAttribute("data-fest-set"), false);
        return;
      }
      if (target.closest && target.closest("[data-fest-ny-egg]")) {
        closePicker();
        launchNewYearShow(true);
      }
    });

    document.body.appendChild(pickerEl);
    return pickerEl;
  }

  function renderPickerBody() {
    if (!pickerEl) return;
    const bj = getBeijingDate();
    const dateStr = `${bj.year}-${pad2(bj.month)}-${pad2(bj.day)}`;
    const detectedId = detectFestivalId();
    const detectedMeta = detectedId ? HOLIDAY_MAP[detectedId] : null;
    const override = getOverride();
    const active = getActive();
    const targetYear = getTargetNewYear();

    const cardsHtml = HOLIDAYS.map((h) => {
      const isSelected = override === h.id || (override === "auto" && active && active.id === h.id);
      const isToday = detectedId === h.id;
      const tagHtml = isToday
        ? `<span class="fest-card-badge is-today">${t("今日生效", "TODAY")}</span>`
        : override === h.id
        ? `<span class="fest-card-badge">${t("预览中", "PREVIEW")}</span>`
        : "";
      return `
        <button type="button" class="fest-card${isSelected ? " is-active" : ""}" data-fest-set="${h.id}" style="--fest-c1:${h.accent};--fest-c2:${h.accent2};">
          <div class="fest-card-top">
            <span class="fest-card-icon" aria-hidden="true">${h.icon}</span>
            ${tagHtml}
          </div>
          <div class="fest-card-name">${isEn() ? h.nameEn : h.nameZh}</div>
          <div class="fest-card-date">${isEn() ? h.dateEn : h.dateZh}</div>
          <div class="fest-card-desc">${isEn() ? h.descEn : h.descZh}</div>
        </button>
      `;
    }).join("");

    const autoStatus = detectedMeta
      ? t(
          `今日自动匹配：${detectedMeta.icon} ${detectedMeta.nameZh}`,
          `Auto-detected today: ${detectedMeta.icon} ${detectedMeta.nameEn}`
        )
      : t("今日无预设节日（可任意点选预览）", "No active holiday today (preview any below)");

    pickerEl.innerHTML = `
      <div class="fest-modal-box" tabindex="-1">
        <div class="fest-modal-head">
          <div>
            <div class="fest-modal-title">✨ ${t("节日氛围主题中心 · 8 大节气/节日", "Seasonal Holiday Themes · 8 Festivals")}</div>
            <div class="fest-modal-sub">UTC+8 ${dateStr} · ${autoStatus}</div>
          </div>
          <button type="button" class="fest-close-btn" data-fest-close>${t("关闭 [Esc]", "Close [Esc]")}</button>
        </div>

        <div class="fest-mode-row">
          <button type="button" class="fest-mode-btn${override === "auto" ? " is-active" : ""}" data-fest-set="auto">
            🤖 ${t("自动跟随北京时间 (Auto)", "Auto-Detect Beijing Time")}
          </button>
          <button type="button" class="fest-mode-btn${override === "off" ? " is-active" : ""}" data-fest-set="off">
            🚫 ${t("关闭节日特效 (Off)", "Disable Effects (Off)")}
          </button>
        </div>

        <div class="fest-grid">${cardsHtml}</div>

        <div class="fest-ny-cta-box">
          <div class="fest-ny-cta-info">
            <strong>🎆 ${t(`${targetYear} 跨年内核跃迁 & 像素烟花终端`, `${targetYear} Kernel Upgrade & Pixel Fireworks`)}</strong>
            <span>${t(
              `10 秒 CRT 示波器倒计时 · Webcore 故障撕裂 · 8-Bit 像素烟花 · git log ${targetYear} 补丁日志 · ORBITAL PASS 盖章`,
              `10s CRT oscilloscope countdown · Webcore glitch tear · 8-bit pixel fireworks · git log ${targetYear} patch notes · ORBITAL PASS`
            )}</span>
          </div>
          <button type="button" class="fest-ny-cta-btn" data-fest-ny-egg>
            ⚡ ${t(`启动 ${targetYear} 跨年内核跃迁彩蛋`, `Launch ${targetYear} Kernel Upgrade Egg`)}
          </button>
        </div>
      </div>
    `;
  }

  function openPicker() {
    ensurePickerModal();
    if (nyOpen) closeNewYearShow();
    pickerPrevFocus = document.activeElement;
    pickerOpen = true;
    renderPickerBody();
    pickerEl.inert = false;
    pickerEl.setAttribute("aria-hidden", "false");
    pickerEl.classList.add("open");
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }
    const box = pickerEl.querySelector(".fest-modal-box");
    if (box) {
      requestAnimationFrame(() => {
        try {
          box.focus({ preventScroll: true });
        } catch (_) {}
      });
    }
  }

  function closePicker() {
    if (!pickerOpen || !pickerEl) return;
    pickerOpen = false;
    pickerEl.classList.remove("open");
    pickerEl.setAttribute("aria-hidden", "true");
    pickerEl.inert = true;
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }
    if (pickerPrevFocus && typeof pickerPrevFocus.focus === "function" && document.contains(pickerPrevFocus)) {
      try {
        pickerPrevFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    pickerPrevFocus = null;
  }

  /* ------------------------------------------------------------------------
     6. Fullscreen New Year Kernel Upgrade & Pixel Fireworks Egg (#ny-egg-overlay)
        100% Pure CXESTY ON TOP x Catppuccin Terminal x Webcore Glitch x Pixel Cabin
     ------------------------------------------------------------------------ */
  function buildBootLogSpec(targetYear) {
    const prevYear = targetYear - 1;
    return [
      {
        at: 10,
        level: "info",
        tag: "[ INFO ]",
        msg: `Archiving ${prevYear}.tar.gz (NOPLAN flags preserved)...`,
      },
      {
        at: 8,
        level: "ok",
        tag: "[  OK  ]",
        msg: "Flushing midnight overthinking cache (250 KB freed)...",
      },
      {
        at: 6,
        level: "warn",
        tag: "[ WARN ]",
        msg: "SECTOR 3-250 clock drift — syncing Miu-v5 sprites...",
      },
      {
        at: 4,
        level: "ok",
        tag: "[  OK  ]",
        msg: "Spooling /dev/vinyl0 · Odiokasetto + 25-track crate...",
      },
      {
        at: 2,
        level: "warn",
        tag: "[ WARN ]",
        msg: `4TH WALL BREACH IMMINENT // BRACE FOR ${targetYear}...`,
      },
      {
        at: 1,
        level: "exec",
        tag: ">>>",
        msg: `EXEC /boot/vmlinuz-${targetYear} --cat=meow --noplan`,
      },
    ];
  }

  function getPatchNotes(targetYear) {
    const prev = targetYear - 1;
    const y = targetYear;
    return [
      {
        hash: `c7e${String(y).slice(-4)}`,
        type: `feat(${y}):`,
        zh: "允许继续 NOPLAN，但写出来的东西照样很酷",
        en: "keep NOPLAN enabled by default—still ship cool things anyway",
      },
      {
        hash: "f03a250",
        type: "fix(life):",
        zh: "降低凌晨 3 点内耗 CPU 占用率，优先调度睡眠与摸猫",
        en: "throttle 3 AM overthinking CPU usage; prioritize sleep & petting cats",
      },
      {
        hash: "9d2b8e1",
        type: "perf(mood):",
        zh: "屏蔽无意义噪声，保留黑胶底噪与窗外像素流星",
        en: "filter out useless static; preserve vinyl crackle & pixel meteors",
      },
      {
        hash: "3250kb0",
        type: "feat(sector-3-250):",
        zh: "内存锁死 250 KB，但今年绝不卡帧",
        en: "RAM still capped at 250 KB, yet zero dropped frames all year",
      },
      {
        hash: `a${String(prev).slice(-2)}f00d`,
        type: `chore(${prev}):`,
        zh: `已归档所有未闭环 TODO，轻装切入 ${y} 主分支`,
        en: `archived all dangling TODOs; fast-forwarding cleanly to ${y} main`,
      },
      {
        hash: "404e995",
        type: "refactor(orbit):",
        zh: "把去年的 404 都变成今年的隐藏彩蛋入口",
        en: "turn last year's 404 dead-ends into this year's hidden easter eggs",
      },
      {
        hash: "77a1c0b",
        type: "feat(vinyl):",
        zh: "愿新的一年歌单不断流，喜欢的歌永远不灰",
        en: "keep the 25-track crate spinning forever—no greyed-out favorites",
      },
      {
        hash: "5e1f001",
        type: "fix(gravity):",
        zh: "拒绝被模板定义，继续按自己的频率运行",
        en: "reject boilerplate gravity; stay tuned to your own orbital frequency",
      },
      {
        hash: "000010f",
        type: "docs(self):",
        zh: `who is you? —— ${y} 继续慢慢写答案`,
        en: `who is you? — keep writing the answer slowly throughout ${y}`,
      },
      {
        hash: "ca7c1ad",
        type: "feat(kitty):",
        zh: "摸猫计数无上限，小 Claude 与像素猫全年值班 ✻",
        en: "remove pet-counter cap; Little Claude & pixel kitty on 24/7 duty ✻",
      },
      {
        hash: "0300a55",
        type: "perf(sleep):",
        zh: "03:00 AM 暗室频道保持静音待机，白天多晒点 Latte 阳光",
        en: "keep 03:00 AM shadow channel on quiet standby; soak up daytime Latte sun",
      },
      {
        hash: `00${String(y).slice(-2)}101`,
        type: `release(${y}.0):`,
        zh: "构建通过 · 0 警告 · 祝你自由且尽兴",
        en: "build green · 0 warnings · wishing you freedom and pure joy",
      },
    ];
  }

  const FW_COLORS = ["#f5c2e7", "#c6a0f6", "#8bd5ca", "#eed49f", "#f5a97f", "#8aadf4", "#a6da95", "#ff18b8", "#00f0ff"];
  const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

  let nyOverlay = null;
  let nyBackCanvas = null;
  let nyBackCtx = null;
  let nyFrontCanvas = null;
  let nyFrontCtx = null;
  let nyW = 1280;
  let nyH = 720;
  let nyDpr = 1;
  let nyOpen = false;
  let nyStage = "countdown"; // "countdown" | "glitch" | "finale"
  let nyPanorama = false;
  let nyMuted = false;
  let nyCountVal = 10;
  let nyTargetYear = 2027;
  let nyCountTimer = null;
  let nyGlitchTimer = null;
  let nySalvoTimer = null;
  let nyShakeTimer = null;
  const nySalvoTimeouts = new Set();
  const nyBootLogged = new Set();
  let nyRaf = null;
  let nyLastTs = 0;
  let nyElapsed = 0;
  let nyAudioCtx = null;
  let nyPrevFocus = null;
  let nyPatchIdx = -1;
  let nyArpStep = 0;

  // Canvas visual entities
  let nyStars = [];
  let nyMatrixCols = [];
  let nyMeteors = [];
  let nyRockets = [];
  let nySparks = [];
  let nyGlyphs = [];
  let nyScopeSpike = 0;
  let nyTickFlash = 0;
  let nySecFrac = 0;
  let nyFinaleOrbitPhase = 0;
  let nyOrbitShockwave = null;

  // Pseudo-3D orbital camera state (smoothly lerped between off-center & panorama!)
  const ORBIT_START_THETA = Math.PI * 0.35; // Foreground-right gateway -> sweeps far back -> zooms BIG across foreground!
  let nyOrbitCx = 0;
  let nyOrbitCy = 0;
  let nyOrbitR = 0;
  let nyOrbitInit = false;
  let nyMouseNx = 0;
  let nyMouseNy = 0;
  let nyCamTiltX = 0;
  let nyCamTiltY = 0;

  // Crisp pixel-art Sun bitmap (11x11, rendered at 2px/cell = 22x22px, zero arcs)
  const SUN_PIX = [
    "....RRR....",
    "..RRYYRRR..",
    ".RYYYYYYYR.",
    ".RYYCCCYYR.",
    "RYYCCWCCYYR",
    "RYYCWWWCYYR",
    "RYYCCWCCYYR",
    ".RYYCCCYYR.",
    ".RYYYYYYYR.",
    "..RRYYRRR..",
    "....RRR....",
  ];

  // Repeating 16x9 pixel continent atlas for slowly rotating pixel Earth
  const EARTH_LAND_ROWS = [
    "....XXXXXXXX....",
    "..XX..XXXX...X..",
    ".XXX...XX...XXX.",
    ".XXXX......XXXX.",
    "..XXX..XX...XX..",
    "...X..XXXX......",
    "......XXXX..XX..",
    ".......XX....X..",
    ".....XXXXXX.....",
  ];

  /* ---- 8-Bit Chiptune Web Audio Engine (Gesture-Safe, WebKit-Safe) ---- */
  function ensureAudioCtx() {
    if (nyMuted) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!nyAudioCtx) nyAudioCtx = new AC();
      if (nyAudioCtx.state === "suspended") nyAudioCtx.resume().catch(() => {});
      return nyAudioCtx;
    } catch (_) {
      return null;
    }
  }

  function closeAudioCtx() {
    if (nyAudioCtx) {
      try {
        nyAudioCtx.close().catch(() => {});
      } catch (_) {}
      nyAudioCtx = null;
    }
  }

  function playChiptuneNote(ctx, freq, startOffset, dur, peakGain, waveType) {
    if (!ctx) return;
    try {
      const now = ctx.currentTime + (startOffset || 0);
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = waveType || "square";
      osc.frequency.setValueAtTime(freq, now);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2400, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain || 0.032, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
  }

  function playNyTick(secLeft) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    // Steady retro square blip T-10..T-06; ascending pentatonic tension T-05..T-01
    const pitchMap = {
      5: 523.25, // C5
      4: 587.33, // D5
      3: 659.25, // E5
      2: 783.99, // G5
      1: 880.0,  // A5
    };
    const freq = pitchMap[secLeft] || 440.0;
    const dur = secLeft <= 3 ? 0.13 : 0.09;
    playChiptuneNote(ctx, freq, 0, dur, secLeft <= 3 ? 0.038 : 0.028, "square");
    if (secLeft <= 3) {
      playChiptuneNote(ctx, freq * 1.5, 0.045, 0.08, 0.022, "triangle");
    }
  }

  function playGlitchTearSfx() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.034, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch (_) {}
  }

  function playNyFanfare() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    // 8-Bit Catppuccin Pentatonic Fanfare (C5 -> E5 -> G5 -> A5 -> C6 -> E6!)
    const notes = [
      [523.25, 0.0, 0.12, 0.036, "square"],
      [659.25, 0.08, 0.12, 0.036, "square"],
      [783.99, 0.16, 0.14, 0.038, "square"],
      [880.0, 0.25, 0.14, 0.038, "square"],
      [1046.5, 0.34, 0.42, 0.044, "square"],
      [523.25, 0.34, 0.48, 0.032, "triangle"],
      [1318.51, 0.42, 0.46, 0.032, "triangle"],
    ];
    notes.forEach(([f, off, d, g, w]) => playChiptuneNote(ctx, f, off, d, g, w));
  }

  function playPixelArpeggio(bigChord) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const baseIdx = nyArpStep % 5;
    nyArpStep += 1;
    const seq = bigChord
      ? [PENTATONIC_HZ[0], PENTATONIC_HZ[2], PENTATONIC_HZ[3], PENTATONIC_HZ[5], PENTATONIC_HZ[7]]
      : [PENTATONIC_HZ[baseIdx], PENTATONIC_HZ[baseIdx + 2], PENTATONIC_HZ[Math.min(7, baseIdx + 3)]];
    seq.forEach((f, idx) => {
      playChiptuneNote(ctx, f, idx * 0.048, bigChord ? 0.2 : 0.13, bigChord ? 0.032 : 0.025, idx % 2 === 0 ? "square" : "triangle");
    });
  }

  function playFireworkPop() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(280 + Math.random() * 140, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.09);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.02, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    } catch (_) {}
  }

  /* ---- Pixel Canvas Entity Spawners ---- */
  function initNyBackdrop(w, h) {
    const starCount = isMobileViewport() ? 56 : 110;
    nyStars = [];
    for (let i = 0; i < starCount; i++) {
      const dist = 16 + Math.random() * Math.max(w, h) * 0.65;
      nyStars.push({
        angle: Math.random() * Math.PI * 2,
        dist,
        prevDist: dist,
        speed: 40 + Math.random() * 90,
        size: Math.random() < 0.3 ? 4 : 2,
        color: FW_COLORS[i % FW_COLORS.length],
      });
    }

    const colCount = isMobileViewport() ? 12 : 22;
    nyMatrixCols = [];
    for (let i = 0; i < colCount; i++) {
      nyMatrixCols.push({
        x: snap2(((i + 0.4) / colCount) * w + (Math.random() - 0.5) * 18),
        y: Math.random() * h,
        speed: 32 + Math.random() * 48,
        len: 4 + Math.floor(Math.random() * 6),
        color: i % 3 === 0 ? "#f5c2e7" : i % 3 === 1 ? "#c6a0f6" : "#8bd5ca",
      });
    }
  }

  function spawnPixelMeteor() {
    if (!nyBackCanvas) return;
    const w = nyW;
    const h = nyH;
    const fromRight = Math.random() < 0.5;
    const x = fromRight ? w * (0.45 + Math.random() * 0.6) : w * (Math.random() * 0.55);
    const y = -10 + Math.random() * h * 0.25;
    const vx = (fromRight ? -1 : 1) * (240 + Math.random() * 190);
    const vy = 130 + Math.random() * 110;
    nyMeteors.push({
      x,
      y,
      vx,
      vy,
      life: 0.75 + Math.random() * 0.4,
      maxLife: 1.15,
      color: Math.random() < 0.5 ? "#f5c2e7" : "#8bd5ca",
      layer: Math.random() < 0.25 ? "front" : "back",
    });
  }

  function burstFirework(x, y, primaryColor, isInteractive, forcedLayer) {
    const maxSparks = isMobileViewport() ? 220 : 420;
    const col1 = primaryColor || FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
    const col2 = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
    const count = isMobileViewport() ? 24 : 38;
    const baseLayer = forcedLayer || (Math.random() < (isInteractive ? 0.38 : 0.25) ? "front" : "back");
    for (let i = 0; i < count; i++) {
      if (nySparks.length >= maxSparks) nySparks.shift();
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const spd = 68 + Math.random() * 190;
      const roll = Math.random();
      const shape = roll < 0.14 ? "cross" : roll < 0.21 ? "heart" : "block";
      const sparkLayer = baseLayer === "front" ? "front" : Math.random() < 0.22 ? "front" : "back";
      nySparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.85 + Math.random() * 0.65,
        maxLife: 1.5,
        size: shape === "block" ? (Math.random() < 0.44 ? 4 : 2) : 2,
        shape,
        color: shape === "heart" ? "#f5c2e7" : i % 3 === 0 ? col2 : col1,
        layer: sparkLayer,
      });
    }

    // Crisp inner white pixel star ring
    const ringCount = isMobileViewport() ? 8 : 14;
    for (let i = 0; i < ringCount; i++) {
      if (nySparks.length >= maxSparks) nySparks.shift();
      const ang = (Math.PI * 2 * i) / ringCount;
      const spd = 46 + Math.random() * 32;
      nySparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.6 + Math.random() * 0.3,
        maxLife: 0.9,
        size: 4,
        shape: "block",
        color: "#ffffff",
        layer: baseLayer,
      });
    }

    // Floating pixel ASCII glyphs drifting with gravity!
    const maxGlyphs = isMobileViewport() ? 14 : 26;
    const glyphPool = [
      String(nyTargetYear),
      "喵",
      "✻",
      "OK",
      `0x${String(nyTargetYear).slice(-2)}`,
      "✦",
      "♥",
    ];
    const glyphCount = isInteractive ? 2 : Math.random() < 0.68 ? 1 : 0;
    for (let g = 0; g < glyphCount; g++) {
      if (nyGlyphs.length >= maxGlyphs) nyGlyphs.shift();
      nyGlyphs.push({
        x: x + (Math.random() - 0.5) * 36,
        y: y + (Math.random() - 0.5) * 24,
        vx: (Math.random() - 0.5) * 56,
        vy: -36 - Math.random() * 44,
        life: 1.35 + Math.random() * 0.45,
        maxLife: 1.8,
        text: glyphPool[Math.floor(Math.random() * glyphPool.length)],
        color: g % 2 === 0 ? col1 : "#eed49f",
        layer: g === 0 && (baseLayer === "front" || Math.random() < 0.34) ? "front" : "back",
      });
    }

    if (isInteractive) playPixelArpeggio(false);
    else playFireworkPop();
  }

  function launchRocket(targetX, targetY) {
    if (!nyBackCanvas) return;
    const w = nyW;
    const h = nyH;
    const tx = typeof targetX === "number" ? targetX : w * (0.1 + Math.random() * 0.8);
    const ty = typeof targetY === "number" ? targetY : h * (0.12 + Math.random() * 0.38);
    const sx = tx + (Math.random() - 0.5) * 80;
    const sy = h + 10;
    const dur = 0.48 + Math.random() * 0.24;
    nyRockets.push({
      x: sx,
      y: sy,
      tx,
      ty,
      vx: (tx - sx) / dur,
      vy: (ty - sy) / dur,
      t: 0,
      dur,
      color: FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)],
      layer: Math.random() < 0.26 ? "front" : "back",
      trail: [],
    });
  }

  function launchSalvo(count, withOverdriveFx) {
    const n = count || 5;
    for (let i = 0; i < n; i++) {
      const tid = setTimeout(() => {
        nySalvoTimeouts.delete(tid);
        if (nyOpen && nyStage === "finale" && !document.hidden) launchRocket();
      }, i * 115);
      nySalvoTimeouts.add(tid);
    }
    if (withOverdriveFx) {
      playPixelArpeggio(true);
      if (!prefersReduced()) {
        spawnPixelMeteor();
        spawnPixelMeteor();
        const card = nyOverlay && nyOverlay.querySelector("#ny-stage-finale");
        if (card) {
          card.classList.remove("is-overdrive-shake");
          void card.offsetWidth;
          card.classList.add("is-overdrive-shake");
          clearTimeout(nyShakeTimer);
          nyShakeTimer = setTimeout(() => {
            if (card) card.classList.remove("is-overdrive-shake");
          }, 380);
        }
      }
    }
  }

  function sizeHiDpiCanvas(canvas, ctx, w, h, dpr) {
    if (!canvas) return;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    }
  }

  function resizeNyCanvas() {
    if (!nyBackCanvas) return;
    nyW = Math.max(320, window.innerWidth || 1280);
    nyH = Math.max(320, window.innerHeight || 720);
    nyDpr = Math.min(window.devicePixelRatio || 1, 2);
    sizeHiDpiCanvas(nyBackCanvas, nyBackCtx, nyW, nyH, nyDpr);
    sizeHiDpiCanvas(nyFrontCanvas, nyFrontCtx, nyW, nyH, nyDpr);
    initNyBackdrop(nyW, nyH);
    const tgt = getOrbitTarget(nyW, nyH, nyPanorama);
    if (!nyOrbitInit) {
      nyOrbitCx = tgt.cx;
      nyOrbitCy = tgt.cy;
      nyOrbitR = tgt.R;
      nyOrbitInit = true;
    }
  }

  /* ---- Pseudo-3D Perspective Dual-Canvas Solar System & Earth 360° Orbit (0 arcs!) ---- */
  function getOrbitTarget(w, h, pano) {
    const isDesktop = w > 900;
    if (pano) {
      return {
        cx: w * 0.5,
        cy: h * 0.5,
        R: Math.min(w * 0.43, h * 0.52, 460),
        roll: isDesktop ? -0.2 : -0.14,
        pitch: 0.4,
        isDesktop,
      };
    }
    if (isDesktop) {
      // Sun sits left-of-center; tilted 3D orbit sweeps BEHIND & IN FRONT OF the right-docked card!
      return {
        cx: w * 0.36,
        cy: h * 0.51,
        R: Math.min(w * 0.38, 430),
        roll: -0.22,
        pitch: 0.4,
        isDesktop: true,
      };
    }
    // Mobile / tablet: Sun in upper sky; front arc dips smoothly in front of lower-docked card!
    return {
      cx: w * 0.5,
      cy: Math.max(132, h * 0.25),
      R: Math.min(w * 0.42, 195),
      roll: -0.14,
      pitch: 0.42,
      isDesktop: false,
    };
  }

  function projectPoint3D(x0, y0, z0, cx, cy, roll, pitch, focal) {
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const x1 = x0;
    const y1 = y0 * cosP + z0 * sinP;
    const z1 = -y0 * sinP + z0 * cosP;

    const cosR = Math.cos(roll);
    const sinR = Math.sin(roll);
    const x2 = x1 * cosR - y1 * sinR;
    const y2 = x1 * sinR + y1 * cosR;
    const z2 = z1;

    const denom = Math.max(focal * 0.35, focal - z2);
    const persp = focal / denom;
    return {
      sx: cx + x2 * persp,
      sy: cy + y2 * persp,
      x3: x2,
      y3: y2,
      z: z2,
      persp,
    };
  }

  function projectOrbitPoint(theta, R, cx, cy, roll, pitch, focal) {
    return projectPoint3D(R * Math.cos(theta), 0, R * Math.sin(theta), cx, cy, roll, pitch, focal);
  }

  function triggerOrbitShockwave() {
    if (!nyBackCanvas || prefersReduced()) return;
    const tgt = getOrbitTarget(nyW, nyH, nyPanorama);
    const cx = nyOrbitInit ? nyOrbitCx : tgt.cx;
    const cy = nyOrbitInit ? nyOrbitCy : tgt.cy;
    const R = nyOrbitInit ? nyOrbitR : tgt.R;
    const focal = Math.max(180, R * 2.55);
    const gw = projectOrbitPoint(ORBIT_START_THETA, R, cx, cy, tgt.roll, tgt.pitch, focal);
    nyOrbitShockwave = {
      x: snap2(gw.sx),
      y: snap2(gw.sy),
      t: 0,
      dur: 0.95,
      maxR: nyW <= 900 ? 116 : 176,
    };
  }

  function drawPixelSun(ctx, cx, cy, alphaMult, reduced) {
    const sx = snap2(cx);
    const sy = snap2(cy);
    const sc = 2;
    const half = Math.floor((SUN_PIX.length * sc) / 2);
    const pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(nyElapsed * 2.6);

    // Subtle stepped pixel corona halo (square rings, 0 arcs)
    ctx.globalAlpha = 0.1 * alphaMult * (0.85 + pulse * 0.3);
    ctx.fillStyle = "#f5a97f";
    ctx.fillRect(sx - 24, sy - 18, 48, 36);
    ctx.fillRect(sx - 18, sy - 24, 36, 48);
    ctx.globalAlpha = 0.17 * alphaMult * (0.85 + pulse * 0.3);
    ctx.fillStyle = "#eed49f";
    ctx.fillRect(sx - 16, sy - 12, 32, 24);
    ctx.fillRect(sx - 12, sy - 16, 24, 32);

    // 8 gently pulsing cardinal + diagonal pixel sunbeam rays
    const rayDirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [0.707, 0.707],
      [-0.707, 0.707],
      [0.707, -0.707],
      [-0.707, -0.707],
    ];
    for (let r = 0; r < rayDirs.length; r++) {
      const isCard = r < 4;
      const wave = reduced ? 0.65 : 0.45 + 0.55 * Math.sin(nyElapsed * 3.1 + r * 0.95);
      const steps = isCard ? (wave > 0.65 ? 5 : 4) : wave > 0.7 ? 4 : 3;
      const startD = 14;
      for (let s = 0; s < steps; s++) {
        const dist = startD + s * 4;
        const rxp = snap2(sx + rayDirs[r][0] * dist);
        const ryp = snap2(sy + rayDirs[r][1] * dist);
        ctx.globalAlpha = alphaMult * (0.76 - s * 0.13) * (0.7 + wave * 0.3);
        ctx.fillStyle = s === 0 ? "#fff7d6" : s === 1 ? "#eed49f" : "#f5a97f";
        ctx.fillRect(rxp - 1, ryp - 1, 2, 2);
      }
    }

    // Crisp pixel Sun body
    ctx.globalAlpha = 0.96 * alphaMult;
    for (let r = 0; r < SUN_PIX.length; r++) {
      const row = SUN_PIX[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === ".") continue;
        if (ch === "R") ctx.fillStyle = "#f5a97f";
        else if (ch === "Y") ctx.fillStyle = "#eed49f";
        else if (ch === "C") ctx.fillStyle = "#fff7d6";
        else ctx.fillStyle = "#ffffff";
        ctx.fillRect(sx - half + c * sc, sy - half + r * sc, sc, sc);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawPixelMoon3D(ctx, proj, alphaMult) {
    const px = snap2(proj.sx);
    const py = snap2(proj.sy);
    const big = proj.persp > 1.22;
    const sz = big ? 6 : 4;
    const half = sz >> 1;
    ctx.globalAlpha = Math.min(1, (0.76 + proj.persp * 0.16) * alphaMult);
    ctx.fillStyle = "#cad3f5";
    ctx.fillRect(px - half, py - half, sz, sz);
    ctx.fillStyle = "#939ab7";
    ctx.fillRect(px, py, 2, 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(px - half, py - half, 2, 2);
    ctx.globalAlpha = 1;
  }

  function drawPixelEarth3D(ctx, proj, spinPhase, alphaMult) {
    const px = snap2(proj.sx);
    const py = snap2(proj.sy);
    const persp = proj.persp;
    // Perspective-scaled integer pixel radius: ~14px far -> ~18px mid -> ~30px near foreground!
    const sc = 2;
    const rad = Math.max(3, Math.min(7, Math.round(4.4 * persp)));
    const r2 = (rad + 0.35) * (rad + 0.35);

    // Real 3D unit light vector from Earth (x3, y3, z) toward Sun (0, 0, 0)
    const dist3 = Math.hypot(proj.x3, proj.y3, proj.z) || 1;
    const Lx = -proj.x3 / dist3;
    const Ly = -proj.y3 / dist3;
    const Lz = -proj.z / dist3; // >0 on far side (full daylight), <0 in foreground (backlit crescent!)
    const backlit = Math.max(0, -Lz);
    const spinShift = Math.floor(spinPhase * 16) % 16;

    // Glowing Catppuccin Sapphire / Teal atmosphere rim halo (brighter when backlit in foreground!)
    const rimPx = (rad + 1) * sc;
    ctx.globalAlpha = (0.18 + backlit * 0.28) * alphaMult;
    ctx.fillStyle = backlit > 0.35 ? "#00f0ff" : "#8bd5ca";
    ctx.fillRect(px - rimPx, py - (rimPx - 2), rimPx * 2, (rimPx - 2) * 2);
    ctx.fillRect(px - (rimPx - 2), py - rimPx, (rimPx - 2) * 2, rimPx * 2);

    ctx.globalAlpha = Math.min(1, (0.9 + persp * 0.08) * alphaMult);
    for (let gy = -rad; gy <= rad; gy++) {
      const ny = gy / rad;
      const atlasRowIdx = Math.max(0, Math.min(8, Math.floor(((ny + 1) * 0.5) * 9)));
      const landRow = EARTH_LAND_ROWS[atlasRowIdx];
      for (let gx = -rad; gx <= rad; gx++) {
        const d2 = gx * gx + gy * gy;
        if (d2 > r2) continue; // Crisp pixel circle mask, 0 arcs!
        const nx = gx / rad;
        const nz = Math.sqrt(Math.max(0.01, 1 - Math.min(0.99, nx * nx + ny * ny)));
        const dot = nx * Lx + ny * Ly + nz * Lz;

        const isRim = d2 >= (rad - 0.85) * (rad - 0.85);
        const isPolar = Math.abs(ny) > 0.78;
        const atlasX = ((Math.floor(((nx + 1) * 0.5) * 10) + spinShift) % 16 + 16) % 16;
        const isLand = !isPolar && landRow[atlasX] === "X";

        // Dramatic backlit Catppuccin Sapphire/Teal atmosphere crescent when swooping in front of Sun!
        if (backlit > 0.25 && isRim) {
          const sunRimBias = nx * Lx + ny * Ly;
          if (sunRimBias > -0.25) {
            ctx.fillStyle = backlit > 0.55 && sunRimBias > 0.1 ? "#00f0ff" : "#7dc4e4";
          } else {
            ctx.fillStyle = "#8bd5ca";
          }
        } else if (dot < -0.14) {
          // Night hemisphere facing away from the Sun
          if (isLand && ((gx * 3 + gy * 5 + spinShift) & 7) === 0 && dot < -0.3) {
            ctx.fillStyle = "#eed49f"; // Subtle warm pixel city lights on dark continents
          } else if (isLand) {
            ctx.fillStyle = "#263a3e";
          } else if (isPolar) {
            ctx.fillStyle = "#494d64";
          } else {
            ctx.fillStyle = "#181d30";
          }
        } else if (isPolar) {
          ctx.fillStyle = dot > 0.35 ? "#eef4ff" : "#cad3f5";
        } else if (isLand) {
          ctx.fillStyle = dot > 0.4 ? "#a6da95" : "#8bd5ca";
        } else {
          ctx.fillStyle = dot > 0.36 ? "#7dc4e4" : "#8aadf4";
        }
        ctx.fillRect(px + gx * sc - 1, py + gy * sc - 1, sc, sc);
      }
    }

    // Crisp sunlit specular pixel on the limb facing the Sun
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = (0.65 + backlit * 0.25) * alphaMult;
    ctx.fillRect(snap2(px + Lx * (rad * sc - 2)), snap2(py + Ly * (rad * sc - 2)), 2, 2);
    ctx.globalAlpha = 1;
  }

  function drawOrbitHudTag(ctx, w, stage, deg, km, liveDeg, reduced) {
    const isFinale = stage === "finale";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const mobileHud = w <= 640;
    if (mobileHud) {
      // Positioned cleanly at y = 54px right BELOW the 3-button .ny-top-controls on narrow phones!
      const hudText = isFinale
        ? reduced
          ? `ORBIT: ${nyTargetYear} · 360° COMPLETE`
          : `ORBIT: ${nyTargetYear} · 360° · +${liveDeg}°`
        : `ORBIT: ${deg}° / 360° · ${km}M KM`;
      ctx.font = '700 10px "JetBrainsMono NF", "JetBrains Mono", Consolas, monospace';
      const tw = Math.ceil(ctx.measureText(hudText).width);
      const bx = 12;
      const by = 54;
      const boxW = Math.min(w - 24, Math.max(168, tw + 20));
      const boxH = 22;
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = "#11121c";
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = isFinale ? "#f5c2e7" : "#8bd5ca";
      ctx.fillRect(bx, by, 2, boxH);
      ctx.fillStyle = "#7dc4e4";
      ctx.fillRect(bx + 6, by + 9, 4, 4);
      ctx.fillStyle = "#a6da95";
      ctx.fillRect(bx + 8, by + 9, 2, 2);
      ctx.fillStyle = isFinale ? "#f5c2e7" : "#cad3f5";
      ctx.fillText(hudText, bx + 14, by + 11);
    } else {
      const hudText = isFinale
        ? reduced
          ? `ORBIT: ${nyTargetYear} · 360° COMPLETE`
          : `ORBIT: ${nyTargetYear} · 360° COMPLETE · +${liveDeg}°`
        : `ORBIT: ${deg}° / 360° · ${km}M KM`;
      ctx.font = '700 11px "JetBrainsMono NF", "JetBrains Mono", Consolas, monospace';
      const tw = Math.ceil(ctx.measureText(hudText).width);
      const bx = 16;
      const by = 16;
      const boxW = Math.max(228, tw + 24);
      const boxH = 24;
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "#11121c";
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = isFinale ? "#f5c2e7" : "#8bd5ca";
      ctx.fillRect(bx, by, 2, boxH);
      ctx.fillStyle = "#7dc4e4";
      ctx.fillRect(bx + 7, by + 10, 4, 4);
      ctx.fillStyle = "#a6da95";
      ctx.fillRect(bx + 9, by + 10, 2, 2);
      ctx.fillStyle = isFinale ? "#f5c2e7" : "#cad3f5";
      ctx.fillText(hudText, bx + 16, by + 12);
    }
    ctx.globalAlpha = 1;
    ctx.textBaseline = "alphabetic";
  }

  function drawSolarOrbitDualLayer(backCtx, frontCtx, w, h, stage, reduced) {
    const tgt = getOrbitTarget(w, h, nyPanorama);
    const lerpAmt = reduced ? 1 : 0.08;
    if (!nyOrbitInit) {
      nyOrbitCx = tgt.cx;
      nyOrbitCy = tgt.cy;
      nyOrbitR = tgt.R;
      nyOrbitInit = true;
    } else {
      nyOrbitCx += (tgt.cx - nyOrbitCx) * lerpAmt;
      nyOrbitCy += (tgt.cy - nyOrbitCy) * lerpAmt;
      nyOrbitR += (tgt.R - nyOrbitR) * lerpAmt;
    }

    const cx = nyOrbitCx;
    const cy = nyOrbitCy;
    const R = Math.max(90, nyOrbitR);
    const focal = R * 2.55;
    const roll = tgt.roll + (reduced ? 0 : nyCamTiltX * 0.035);
    const pitch = tgt.pitch + (reduced ? 0 : nyCamTiltY * 0.05);
    const mobile = w <= 900;
    const isFinale = stage === "finale";
    const alphaMult = isFinale ? (nyPanorama ? 0.95 : 0.82) : 0.96;

    // Orbital sweep: starts at ORBIT_START_THETA (foreground-right) and sweeps counter-clockwise (-2π)
    // -> crosses into back arc behind card & Sun -> zooms HUGE across foreground right into 00:00 gateway!
    let progress = 1;
    let earthTheta = ORBIT_START_THETA;
    let deg = 360;
    let km = 940;
    let liveDeg = 0;

    if (reduced) {
      progress = 1;
      earthTheta = ORBIT_START_THETA;
    } else if (isFinale) {
      progress = 1;
      earthTheta = ORBIT_START_THETA - nyFinaleOrbitPhase * Math.PI * 2;
      liveDeg = Math.floor((nyFinaleOrbitPhase % 1) * 360);
    } else {
      progress = Math.min(1, Math.max(0, (10 - nyCountVal + nySecFrac) / 10));
      earthTheta = ORBIT_START_THETA - progress * Math.PI * 2;
      deg = Math.min(360, Math.round(progress * 360));
      km = Math.min(940, Math.round(progress * 940));
    }

    // 1) Dotted 3D Elliptical Pixel Orbit Track (split z < 0 -> backCtx, z >= 0 -> frontCtx!)
    const trackSteps = mobile ? 96 : 152;
    for (let i = 0; i < trackSteps; i++) {
      if (i % 2 === 1) continue;
      const th = ORBIT_START_THETA - (i / trackSteps) * Math.PI * 2;
      const p = projectOrbitPoint(th, R, cx, cy, roll, pitch, focal);
      const isFront = p.z >= 0;
      const ctx = isFront ? frontCtx : backCtx;
      if (!ctx) continue;
      const sz = isFront ? (p.persp > 1.24 ? 4 : 3) : 2;
      ctx.globalAlpha = (isFront ? 0.44 : 0.22) * alphaMult;
      ctx.fillStyle = isFront ? (isFinale ? "#f5c2e7" : "#8bd5ca") : "#b7bdf8";
      ctx.fillRect(snap2(p.sx), snap2(p.sy), sz, sz);
    }

    // 2) Luminous Catppuccin Orbital Progress Ribbon (Teal -> Mauve -> Sakura Pink, split front/back!)
    if (isFinale || reduced) {
      const fullSteps = mobile ? 96 : 150;
      for (let i = 0; i < fullSteps; i++) {
        const u = i / fullSteps;
        const th = ORBIT_START_THETA - u * Math.PI * 2;
        const p = projectOrbitPoint(th, R, cx, cy, roll, pitch, focal);
        const isFront = p.z >= 0;
        const ctx = isFront ? frontCtx : backCtx;
        if (!ctx) continue;
        ctx.globalAlpha = (isFront ? (reduced ? 0.42 : 0.3) : 0.18) * alphaMult;
        ctx.fillStyle = u < 0.34 ? "#8bd5ca" : u < 0.68 ? "#c6a0f6" : "#f5c2e7";
        ctx.fillRect(snap2(p.sx), snap2(p.sy), isFront ? 3 : 2, isFront ? 3 : 2);
      }
      if (!reduced) {
        const wakeSteps = mobile ? 28 : 44;
        const wakeSpan = 0.22;
        for (let i = 0; i < wakeSteps; i++) {
          const frac = i / wakeSteps; // 0 = tail, 1 = Earth head
          const th = earthTheta + (1 - frac) * wakeSpan * Math.PI * 2;
          const p = projectOrbitPoint(th, R, cx, cy, roll, pitch, focal);
          const isFront = p.z >= 0;
          const ctx = isFront ? frontCtx : backCtx;
          if (!ctx) continue;
          ctx.globalAlpha = frac * (isFront ? 0.85 : 0.52) * alphaMult;
          ctx.fillStyle = frac < 0.35 ? "#8bd5ca" : frac < 0.72 ? "#c6a0f6" : "#f5c2e7";
          const sz = isFront && frac > 0.65 ? 4 : frac > 0.75 ? 3 : 2;
          ctx.fillRect(snap2(p.sx), snap2(p.sy), sz, sz);
        }
      }
    } else if (progress > 0.004) {
      const trailSteps = Math.max(12, Math.floor(progress * (mobile ? 124 : 196)));
      for (let i = 0; i <= trailSteps; i++) {
        const u = (i / trailSteps) * progress;
        const relTail = i / trailSteps;
        const th = ORBIT_START_THETA - u * Math.PI * 2;
        const p = projectOrbitPoint(th, R, cx, cy, roll, pitch, focal);
        const isFront = p.z >= 0;
        const ctx = isFront ? frontCtx : backCtx;
        if (!ctx) continue;
        const nearHead = relTail > 0.84;
        ctx.globalAlpha = (isFront ? 0.38 + relTail * 0.58 : 0.2 + relTail * 0.45) * alphaMult;
        ctx.fillStyle =
          relTail > 0.95
            ? "#ffffff"
            : u < 0.34
            ? "#8bd5ca"
            : u < 0.68
            ? "#c6a0f6"
            : "#f5c2e7";
        const sz = nearHead ? (isFront ? 4 : 3) : isFront ? 3 : 2;
        ctx.fillRect(snap2(p.sx), snap2(p.sy), sz, sz);
      }
    }

    // 3) 3 Seasonal Quadrant Ticks (Q1 / Q2 / Q3, split by z) + Foreground 00:00 Gateway Beacon
    const quadLabels = ["", "Q1", "Q2", "Q3"];
    for (let q = 1; q <= 3; q++) {
      const qTh = ORBIT_START_THETA - (q * Math.PI) / 2;
      const qp = projectOrbitPoint(qTh, R, cx, cy, roll, pitch, focal);
      const isFront = qp.z >= 0;
      const ctx = isFront ? frontCtx : backCtx;
      if (!ctx) continue;
      const qx = snap2(qp.sx);
      const qy = snap2(qp.sy);
      const passed = isFinale || progress >= q * 0.25;
      ctx.globalAlpha = (passed ? (isFront ? 0.92 : 0.68) : 0.38) * alphaMult;
      ctx.fillStyle = passed ? "#f5c2e7" : "#8bd5ca";
      ctx.fillRect(qx - 2, qy - 2, 4, 4);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(qx, qy, 2, 2);
      if (!mobile) {
        ctx.font = '700 10px "JetBrainsMono NF", "JetBrains Mono", Consolas, monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.globalAlpha = (passed ? 0.72 : 0.36) * alphaMult;
        ctx.fillStyle = passed ? "#f5c2e7" : "#a5adcb";
        ctx.fillText(quadLabels[q], qx, qy + (isFront ? 13 : -12));
      }
    }

    // Glowing Foreground 00:00 ✦ YYYY Gateway at ORBIT_START_THETA (front canvas!)
    const gwp = projectOrbitPoint(ORBIT_START_THETA, R, cx, cy, roll, pitch, focal);
    const gwCtx = gwp.z >= 0 ? frontCtx : backCtx;
    if (gwCtx) {
      const gx = snap2(gwp.sx);
      const gy = snap2(gwp.sy);
      const gwPulse = reduced ? 0.85 : 0.62 + 0.38 * Math.sin(nyElapsed * 4.5);
      gwCtx.globalAlpha = 0.62 * gwPulse * alphaMult;
      gwCtx.fillStyle = "#ff18b8";
      gwCtx.fillRect(gx - 8, gy - 2, 4, 4);
      gwCtx.fillStyle = "#00f0ff";
      gwCtx.fillRect(gx + 4, gy - 2, 4, 4);
      gwCtx.globalAlpha = 0.95 * gwPulse * alphaMult;
      drawTinySprite(gwCtx, STAR_PIX, gx - 4, gy - 4, 2, "#f5c2e7", null, "#ffffff");

      gwCtx.font = '700 10px "JetBrainsMono NF", "JetBrains Mono", Consolas, monospace';
      gwCtx.textAlign = "center";
      gwCtx.textBaseline = "middle";
      const lblY = Math.min(h - 16, gy + 16);
      gwCtx.globalAlpha = (isFinale ? 0.78 : 0.92) * alphaMult;
      gwCtx.fillStyle = "#00f0ff";
      gwCtx.fillText(`00:00 ✦ ${nyTargetYear}`, gx + 1, lblY);
      gwCtx.fillStyle = "#f5c2e7";
      gwCtx.fillText(`00:00 ✦ ${nyTargetYear}`, gx, lblY);
      gwCtx.textAlign = "left";
      gwCtx.textBaseline = "alphabetic";
    }

    // 4) Project Pixel Earth + 3D Orbiting Pixel Moon
    const ex0 = R * Math.cos(earthTheta);
    const ez0 = R * Math.sin(earthTheta);
    const eProj = projectPoint3D(ex0, 0, ez0, cx, cy, roll, pitch, focal);
    const moonAngle = reduced
      ? -0.75
      : isFinale
      ? nyElapsed * 2.8
      : progress * Math.PI * 2 * 12;
    const moonOrbitR = R * (mobile ? 0.145 : 0.095);
    const mx0 = ex0 + Math.cos(moonAngle) * moonOrbitR;
    const my0 = Math.sin(moonAngle) * moonOrbitR * 0.28;
    const mz0 = ez0 + Math.sin(moonAngle) * moonOrbitR;
    const mProj = projectPoint3D(mx0, my0, mz0, cx, cy, roll, pitch, focal);

    const spinPhase = reduced ? 0.25 : isFinale ? nyElapsed * 0.22 : progress * 3.5;
    const earthAlpha = isFinale ? (nyPanorama ? 1 : 0.94) : 1;

    // 5) Strict Depth-Layered Rendering Order:
    //    Back Canvas (z < 0): Far Earth/Moon -> Central Pixel Sun (z = 0)
    //    [Card sits cleanly in between at z-index: 3!]
    //    Front Canvas (z >= 0): Near Enlarged Backlit Earth/Moon + Shockwave Ring!
    if (eProj.z < 0) {
      if (mProj.z < 0 && mProj.z < eProj.z) drawPixelMoon3D(backCtx, mProj, alphaMult);
      drawPixelEarth3D(backCtx, eProj, spinPhase, earthAlpha * 0.92);
      if (mProj.z < 0 && mProj.z >= eProj.z) drawPixelMoon3D(backCtx, mProj, alphaMult);
    } else if (mProj.z < 0) {
      drawPixelMoon3D(backCtx, mProj, alphaMult);
    }

    // Glowing Pixel Sun at z = 0 on back canvas (always behind foreground Earth/Moon & card!)
    drawPixelSun(backCtx, cx, cy, isFinale ? (nyPanorama ? 0.95 : 0.78) : 0.94, reduced);

    if (eProj.z >= 0 && frontCtx) {
      if (mProj.z >= 0 && mProj.z < eProj.z) drawPixelMoon3D(frontCtx, mProj, alphaMult);
      drawPixelEarth3D(frontCtx, eProj, spinPhase, earthAlpha);
      if (mProj.z >= 0 && mProj.z >= eProj.z) {
        if (!reduced) {
          const mtProj = projectPoint3D(
            ex0 + Math.cos(moonAngle - 0.38) * moonOrbitR,
            Math.sin(moonAngle - 0.38) * moonOrbitR * 0.28,
            ez0 + Math.sin(moonAngle - 0.38) * moonOrbitR,
            cx,
            cy,
            roll,
            pitch,
            focal
          );
          frontCtx.globalAlpha = 0.45 * alphaMult;
          frontCtx.fillStyle = "#cad3f5";
          frontCtx.fillRect(snap2(mtProj.sx), snap2(mtProj.sy), 2, 2);
        }
        drawPixelMoon3D(frontCtx, mProj, alphaMult);
      }
    } else if (mProj.z >= 0 && frontCtx) {
      drawPixelMoon3D(frontCtx, mProj, alphaMult);
    }

    // 6) Expanding Square-Pixel 360° Gateway Shockwave Ring on Front Canvas (0 arcs!)
    if (nyOrbitShockwave && frontCtx) {
      const sw = nyOrbitShockwave;
      const frac = Math.min(1, sw.t / sw.dur);
      const ease = 1 - (1 - frac) * (1 - frac);
      const curR = 10 + ease * sw.maxR;
      const fade = Math.max(0, 1 - frac);
      const pts = mobile ? 32 : 48;
      for (let i = 0; i < pts; i++) {
        const th = (i / pts) * Math.PI * 2;
        const sxp = snap2(sw.x + Math.cos(th) * curR);
        const syp = snap2(sw.y + Math.sin(th) * curR * 0.72);
        frontCtx.globalAlpha = fade * 0.95;
        frontCtx.fillStyle = i % 3 === 0 ? "#00f0ff" : i % 3 === 1 ? "#f5c2e7" : "#eed49f";
        const sz = fade > 0.45 ? 4 : 2;
        frontCtx.fillRect(sxp, syp, sz, sz);
      }
      frontCtx.globalAlpha = 1;
    }

    // 7) Subtle On-Canvas Monospace Orbit Telemetry HUD on Back Canvas
    drawOrbitHudTag(backCtx, w, stage, deg, km, liveDeg, reduced);
    backCtx.globalAlpha = 1;
    if (frontCtx) frontCtx.globalAlpha = 1;
  }

  function drawFireworkEntities(backCtx, frontCtx, dt) {
    // 1) Pixel Meteor Barrage
    for (let i = nyMeteors.length - 1; i >= 0; i--) {
      const m = nyMeteors[i];
      m.life -= dt;
      if (m.life <= 0) {
        nyMeteors.splice(i, 1);
        continue;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const ctx = m.layer === "front" && frontCtx ? frontCtx : backCtx;
      const frac = Math.max(0, m.life / m.maxLife);
      for (let tIdx = 0; tIdx < 9; tIdx++) {
        const tx = snap2(m.x - m.vx * tIdx * 0.014);
        const ty = snap2(m.y - m.vy * tIdx * 0.014);
        ctx.globalAlpha = frac * (1 - tIdx / 9) * 0.9;
        ctx.fillStyle = tIdx === 0 ? "#ffffff" : m.color;
        const sz = tIdx < 2 ? 4 : 2;
        ctx.fillRect(tx, ty, sz, sz);
      }
    }

    // 2) Pixel Rockets
    for (let i = nyRockets.length - 1; i >= 0; i--) {
      const r = nyRockets[i];
      r.t += dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 10) r.trail.shift();
      const ctx = r.layer === "front" && frontCtx ? frontCtx : backCtx;

      for (let k = 0; k < r.trail.length; k++) {
        const tr = r.trail[k];
        ctx.globalAlpha = (k / r.trail.length) * 0.85;
        ctx.fillStyle = r.color;
        const sz = k > 5 ? 4 : 2;
        ctx.fillRect(snap2(tr.x), snap2(tr.y), sz, sz);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(snap2(r.x), snap2(r.y), 4, 4);

      if (r.t >= r.dur) {
        burstFirework(r.tx, r.ty, r.color, false, r.layer);
        nyRockets.splice(i, 1);
      }
    }

    // 3) Chunky Pixel-Art Sparks (split back & front so bright sparks pass right over the card!)
    for (let i = nySparks.length - 1; i >= 0; i--) {
      const sp = nySparks[i];
      sp.life -= dt;
      if (sp.life <= 0) {
        nySparks.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.984;
      sp.vy = sp.vy * 0.984 + 112 * dt;

      const ctx = sp.layer === "front" && frontCtx ? frontCtx : backCtx;
      const frac = Math.max(0, sp.life / sp.maxLife);
      const px = snap2(sp.x);
      const py = snap2(sp.y);
      ctx.globalAlpha = frac;

      if (sp.shape === "cross") {
        ctx.fillStyle = sp.color;
        ctx.fillRect(px - 4, py, 10, 2);
        ctx.fillRect(px, py - 4, 2, 10);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(px, py, 2, 2);
      } else if (sp.shape === "heart") {
        drawTinySprite(ctx, HEART_MINI_PIX, px, py, 2, sp.color);
      } else {
        ctx.fillStyle = sp.color;
        ctx.fillRect(px, py, sp.size, sp.size);
      }
    }

    // 4) Floating Pixel ASCII Glyphs (2027, 喵, ✻, OK, 0x27) split across back & front!
    if (nyGlyphs.length) {
      const fontSpec = '800 13px "JetBrainsMono NF", "JetBrains Mono", Consolas, monospace';
      backCtx.font = fontSpec;
      backCtx.textAlign = "center";
      backCtx.textBaseline = "middle";
      if (frontCtx) {
        frontCtx.font = fontSpec;
        frontCtx.textAlign = "center";
        frontCtx.textBaseline = "middle";
      }
      for (let i = nyGlyphs.length - 1; i >= 0; i--) {
        const g = nyGlyphs[i];
        g.life -= dt;
        if (g.life <= 0) {
          nyGlyphs.splice(i, 1);
          continue;
        }
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.vx *= 0.98;
        g.vy += 42 * dt;
        const ctx = g.layer === "front" && frontCtx ? frontCtx : backCtx;
        const frac = Math.max(0, g.life / g.maxLife);
        const gx = snap2(g.x);
        const gy = snap2(g.y);
        ctx.globalAlpha = frac * 0.5;
        ctx.fillStyle = "#ff18b8";
        ctx.fillText(g.text, gx - 2, gy);
        ctx.fillStyle = "#00f0ff";
        ctx.fillText(g.text, gx + 2, gy);
        ctx.globalAlpha = frac;
        ctx.fillStyle = g.color;
        ctx.fillText(g.text, gx, gy);
      }
      backCtx.textAlign = "left";
      backCtx.textBaseline = "alphabetic";
      if (frontCtx) {
        frontCtx.textAlign = "left";
        frontCtx.textBaseline = "alphabetic";
      }
    }
    backCtx.globalAlpha = 1;
    if (frontCtx) frontCtx.globalAlpha = 1;
  }

  /* ---- Pixel Oscilloscope & CRT Grid Renderers ---- */
  function drawCrtGrid(ctx, w, h) {
    const step = isMobileViewport() ? 28 : 36;
    ctx.fillStyle = "rgba(138, 173, 244, 0.055)";
    for (let x = 0; x < w; x += step) {
      ctx.fillRect(x, 0, 1, h);
    }
    for (let y = 0; y < h; y += step) {
      ctx.fillRect(0, y, w, 1);
    }
    // Tiny '+' pixel crosshairs every 2 cells
    ctx.fillStyle = "rgba(245, 194, 231, 0.14)";
    for (let x = 0; x < w; x += step * 2) {
      for (let y = 0; y < h; y += step * 2) {
        ctx.fillRect(x - 2, y, 5, 1);
        ctx.fillRect(x, y - 2, 1, 5);
      }
    }
  }

  function drawPixelOscilloscope(ctx, w, h) {
    const barH = isMobileViewport() ? 36 : 48;
    const baseY = snap2(h - (isMobileViewport() ? 24 : 30));
    const amp = (isMobileViewport() ? 7 : 10) + nyScopeSpike * (isMobileViewport() ? 18 : 26);
    const crit = nyCountVal <= 5;

    // Subtle baseline rail
    ctx.fillStyle = "rgba(183, 189, 248, 0.12)";
    ctx.fillRect(0, baseY, w, 2);

    const stepX = 4;
    for (let x = 0; x < w; x += stepX) {
      const nx = x / Math.max(1, w);
      const env = Math.sin(nx * Math.PI); // taper neatly at viewport edges
      const w1 =
        Math.sin(nx * 22 + nyElapsed * (crit ? 14 : 8)) * 0.62 +
        Math.sin(nx * 48 - nyElapsed * 19) * 0.38;
      const w2 =
        Math.cos(nx * 16 - nyElapsed * (crit ? 11 : 6)) * 0.65 +
        Math.sin(nx * 36 + nyElapsed * 15) * 0.35;

      const y1 = snap2(baseY + w1 * amp * env);
      const y2 = snap2(baseY + w2 * (amp * 0.72) * env);

      // Vertical Catppuccin pixel EQ fill under Trace A
      const eqH = Math.abs(y1 - baseY);
      if (eqH >= 2) {
        ctx.fillStyle = crit ? "rgba(255, 24, 184, 0.16)" : "rgba(198, 160, 246, 0.16)";
        ctx.fillRect(x, Math.min(y1, baseY), 2, eqH);
      }

      // Trace B (Teal / Cyan)
      ctx.fillStyle = crit ? "#00f0ff" : "#8bd5ca";
      ctx.fillRect(x, Math.max(h - barH - 22, Math.min(h - 6, y2)), 4, 2);

      // Trace A (Sakura / Neon Magenta)
      ctx.fillStyle = crit ? "#ff18b8" : "#f5c2e7";
      ctx.fillRect(x, Math.max(h - barH - 22, Math.min(h - 6, y1)), 4, 2);
    }
  }

  function drawWebcoreGlitchBands(ctx, w, h, intensity) {
    const bands = Math.max(2, Math.floor(intensity * 10));
    for (let b = 0; b < bands; b++) {
      const by = snap2(Math.random() * h);
      const bh = Math.random() < 0.35 ? 6 : 2;
      const bw = snap2(40 + Math.random() * w * 0.65);
      const bx = snap2(Math.random() * Math.max(20, w - bw));
      ctx.globalAlpha = 0.24 + intensity * 0.42;
      ctx.fillStyle = b % 2 === 0 ? "#ff18b8" : "#00f0ff";
      ctx.fillRect(bx, by, bw, bh);
      // Offset twin RGB band
      ctx.globalAlpha = 0.18 + intensity * 0.28;
      ctx.fillStyle = b % 2 === 0 ? "#00f0ff" : "#ff18b8";
      ctx.fillRect(bx + (b % 2 === 0 ? 6 : -6), by + 2, bw, 2);
    }
    ctx.globalAlpha = 1;
  }

  function drawNyCanvas(now) {
    if (!nyOpen || !nyBackCtx || !nyBackCanvas || document.hidden) {
      nyRaf = null;
      return;
    }
    nyRaf = requestAnimationFrame(drawNyCanvas);

    const dt = Math.min(0.05, Math.max(0.001, (now - nyLastTs) / 1000));
    nyLastTs = now;
    nyElapsed += dt;
    nyScopeSpike = Math.max(0, nyScopeSpike - dt * 2.2);
    nyTickFlash = Math.max(0, nyTickFlash - dt * 3.0);

    const w = nyW;
    const h = nyH;
    const reduced = prefersReduced();

    if (!reduced) {
      nyCamTiltX += (nyMouseNx - nyCamTiltX) * 0.08;
      nyCamTiltY += (nyMouseNy - nyCamTiltY) * 0.08;
      if (nyStage === "countdown") {
        nySecFrac = Math.min(0.995, nySecFrac + dt);
      } else if (nyStage === "finale") {
        nyFinaleOrbitPhase = (nyFinaleOrbitPhase + dt / 26) % 1;
      }
      if (nyOrbitShockwave) {
        nyOrbitShockwave.t += dt;
        if (nyOrbitShockwave.t >= nyOrbitShockwave.dur) nyOrbitShockwave = null;
      }
    } else {
      nyCamTiltX = 0;
      nyCamTiltY = 0;
    }

    const bCtx = nyBackCtx;
    const fCtx = nyFrontCtx;
    bCtx.imageSmoothingEnabled = false;
    if (fCtx) {
      fCtx.imageSmoothingEnabled = false;
      fCtx.clearRect(0, 0, w, h); // Front canvas is ALWAYS transparent over card!
    }

    // Deep #0d0e17 / #11121c backdrop with crisp trail persistence on back canvas
    bCtx.fillStyle = nyStage === "countdown" ? "rgba(13, 14, 23, 0.54)" : "rgba(13, 14, 23, 0.34)";
    bCtx.fillRect(0, 0, w, h);

    if (nyStage === "countdown") {
      drawCrtGrid(bCtx, w, h);

      // Accelerating radial pixel hyperspace star streaks radiating from solar focal center
      const starCx = nyOrbitInit ? nyOrbitCx : w * 0.5;
      const starCy = nyOrbitInit ? nyOrbitCy : h * 0.5;
      const progress = (11 - Math.max(1, nyCountVal)) / 10;
      const warpMult = 0.9 + progress * progress * 4.4;
      const maxDist = Math.hypot(w, h) * 0.8 + 28;
      for (let i = 0; i < nyStars.length; i++) {
        const s = nyStars[i];
        s.prevDist = s.dist;
        if (!reduced) {
          s.dist += s.speed * warpMult * dt;
          if (s.dist > maxDist) {
            s.dist = 10 + Math.random() * 44;
            s.prevDist = s.dist;
            s.angle = Math.random() * Math.PI * 2;
          }
        }
        const cosA = Math.cos(s.angle);
        const sinA = Math.sin(s.angle);
        const streakSteps = reduced ? 1 : Math.min(7, 2 + Math.floor(progress * 5));
        const trailLen = Math.max(4, (s.dist - s.prevDist) * 2.6 + progress * 18);
        const baseAlpha = Math.min(0.95, s.dist / (maxDist * 0.35));

        for (let k = 0; k < streakSteps; k++) {
          const frac = k / Math.max(1, streakSteps);
          const dPos = Math.max(4, s.dist - frac * trailLen);
          const px = snap2(starCx + cosA * dPos);
          const py = snap2(starCy + sinA * dPos);
          bCtx.globalAlpha = baseAlpha * (1 - frac * 0.72);
          bCtx.fillStyle =
            k === 0
              ? "#ffffff"
              : nyCountVal <= 3 && k === 1
              ? i % 2 === 0
                ? "#ff18b8"
                : "#00f0ff"
              : s.color;
          const sz = k === 0 ? s.size : 2;
          bCtx.fillRect(px, py, sz, sz);
        }
      }
      bCtx.globalAlpha = 1;

      // Pseudo-3D Dual-Layer Pixel Solar System & Earth completing 360° revolution!
      drawSolarOrbitDualLayer(bCtx, fCtx, w, h, "countdown", reduced);

      // Allow interactive fireworks clicked in Stage 1 Panorama Mode to animate cleanly too!
      if (nySparks.length || nyGlyphs.length || nyRockets.length || nyMeteors.length) {
        drawFireworkEntities(bCtx, fCtx, dt);
      }

      // Intensifying Setari No Miu Webcore RGB glitch slices from T-05 to T-01
      if (!reduced && nyCountVal <= 5) {
        const critLevel = (6 - nyCountVal) / 5;
        if (Math.random() < 0.14 + critLevel * 0.42 || nyTickFlash > 0.35) {
          drawWebcoreGlitchBands(bCtx, w, h, critLevel * 0.7 + nyTickFlash * 0.5);
        }
      }

      // Live dual-trace Catppuccin pixel oscilloscope bar along the bottom of back canvas
      drawPixelOscilloscope(bCtx, w, h);
      return;
    }

    if (nyStage === "glitch") {
      // Intense 0.32s chromatic tear bands on canvas
      bCtx.fillStyle = "#0d0e17";
      bCtx.fillRect(0, 0, w, h);
      drawWebcoreGlitchBands(bCtx, w, h, 1.2);
      return;
    }

    // ---- STAGE 2: Dual-Layer Pixel Fireworks + Sakura Matrix Drips + 3D Solar Orbit ----
    // 1) Subtle Catppuccin Sakura Matrix drip streaks (back canvas)
    for (let i = 0; i < nyMatrixCols.length; i++) {
      const col = nyMatrixCols[i];
      if (!reduced) {
        col.y += col.speed * dt;
        if (col.y - col.len * 8 > h) {
          col.y = -20 - Math.random() * 140;
          col.x = snap2(Math.random() * w);
        }
      }
      for (let k = 0; k < col.len; k++) {
        const py = snap2(col.y - k * 8);
        if (py < -8 || py > h) continue;
        bCtx.globalAlpha = k === 0 ? 0.32 : Math.max(0.04, 0.18 * (1 - k / col.len));
        bCtx.fillStyle = k === 0 ? "#ffffff" : col.color;
        bCtx.fillRect(col.x, py, 2, 4);
      }
    }
    bCtx.globalAlpha = 1;

    // 2) Continuous Pseudo-3D Solar System & Earth orbiting BEHIND & IN FRONT OF the card!
    drawSolarOrbitDualLayer(bCtx, fCtx, w, h, "finale", reduced);

    // 3) Depth-Layered Pixel Meteors, Rockets, Sparks & Floating ASCII Glyphs
    drawFireworkEntities(bCtx, fCtx, dt);
  }

  function setNyPanorama(nextVal) {
    nyPanorama = Boolean(nextVal);
    if (!nyOverlay) return;
    nyOverlay.classList.toggle("is-panorama", nyPanorama);
    const wrap = nyOverlay.querySelector("#ny-stage-wrap");
    if (wrap) wrap.inert = nyPanorama;
    const panoBtn = nyOverlay.querySelector("#ny-pano-btn");
    if (panoBtn) {
      panoBtn.setAttribute("aria-pressed", nyPanorama ? "true" : "false");
    }
    renderNyLabels();
  }

  /* ---- DOM Construction & Live Sync ---- */
  function ensureNyOverlay() {
    if (nyOverlay) return nyOverlay;
    nyOverlay = document.createElement("div");
    nyOverlay.id = "ny-egg-overlay";
    nyOverlay.className = "ny-egg-overlay";
    nyOverlay.setAttribute("role", "dialog");
    nyOverlay.setAttribute("aria-modal", "true");
    nyOverlay.setAttribute("aria-label", "New Year Kernel Upgrade and Pixel Fireworks");
    nyOverlay.setAttribute("aria-hidden", "true");
    nyOverlay.inert = true;

    nyOverlay.innerHTML = `
      <canvas id="ny-canvas-back" class="ny-canvas ny-canvas-back" aria-hidden="true"></canvas>

      <div class="ny-stage-wrap" id="ny-stage-wrap">
        <div class="ny-stage-countdown" id="ny-stage-countdown">
          <div class="ny-cd-kicker" id="ny-cd-kicker">T-10s // ORBITAL KERNEL UPGRADE (2026 -&gt; 2027)</div>
          <div class="ny-count-num" id="ny-count-num" data-val="10">10</div>
          <div class="ny-cd-sub" id="ny-cd-sub">UTC+8 星轨同步中 · 准备热切换至 2027.01.01 LTS</div>

          <div class="ny-term-box">
            <div class="ny-win-bar">
              <div class="ny-win-dots" aria-hidden="true">
                <span class="ny-dot ny-dot-r"></span>
                <span class="ny-dot ny-dot-y"></span>
                <span class="ny-dot ny-dot-g"></span>
              </div>
              <div class="ny-win-title" id="ny-term-title">cxesty@CXESTYLAPTOP:~/boot — upgrade 2026 -&gt; 2027</div>
              <span class="ny-win-badge">[ BOOT ]</span>
            </div>
            <div class="ny-boot-log" id="ny-boot-log" role="log" aria-live="polite"></div>
          </div>

          <button type="button" class="ny-skip-btn" id="ny-skip-btn" data-ny-skip>⏭ 立即跃迁至 2027</button>
        </div>

        <div class="ny-finale-card ny-os-window" id="ny-stage-finale" hidden>
          <div class="ny-win-bar">
            <div class="ny-win-dots" aria-hidden="true">
              <span class="ny-dot ny-dot-r"></span>
              <span class="ny-dot ny-dot-y"></span>
              <span class="ny-dot ny-dot-g"></span>
            </div>
            <div class="ny-win-title" id="ny-finale-win-title">root@CXESTYLAPTOP:~/2027 — 2027.01.01 LTS</div>
            <span class="ny-win-badge is-live">[ LIVE ]</span>
          </div>

          <div class="ny-os-body">
            <h2 class="ny-finale-heading" id="ny-finale-heading" data-text="✦ KERNEL 2027.01.01 ONLINE ✦">✦ KERNEL 2027.01.01 ONLINE ✦</h2>

            <div class="ny-omfetch-grid">
              <div class="ny-mascots">
                <img class="ny-miu-sprite" id="ny-miu-sprite" src="${rel("assets/img/miu/miu_breach.png?v=52")}" alt="Miu-3250 v5" width="58" height="87">
                <div class="ny-mascot-side">
                  <pre class="ny-ascii-cat" aria-hidden="true"> /\\_/\\
( ^ω^ )
 &gt; ^ &lt;</pre>
                  <div class="ny-claude-badge" id="ny-claude-badge">✻ Little Claude</div>
                </div>
              </div>

              <div class="ny-sys-rows">
                <div class="ny-sys-cmd" id="ny-sys-cmd">╰❯ omfetch --year 2027</div>
                <div class="ny-sys-row"><span class="ny-sys-k">OS</span><span class="ny-sys-v" id="ny-sys-os">CXESTY-ORBITAL 2027.01.01 LTS</span></div>
                <div class="ny-sys-row"><span class="ny-sys-k">Kernel</span><span class="ny-sys-v" id="ny-sys-kernel">INTP · NOPLAN · 眠る -&gt; 2027</span></div>
                <div class="ny-sys-row"><span class="ny-sys-k">Sector</span><span class="ny-sys-v" id="ny-sys-sector">3-250 (250 KB · ZERO DROPPED FRAMES)</span></div>
                <div class="ny-sys-row"><span class="ny-sys-k">Pass</span><span class="ny-sys-v is-stamped" id="ny-sys-pass">🎆 2027 VOYAGER [STAMPED]</span></div>
              </div>
            </div>

            <div class="ny-patch-box">
              <div class="ny-patch-head">
                <span class="ny-patch-prompt" id="ny-patch-prompt">╰❯ git log -1 --pretty=oneline 2027</span>
                <span class="ny-patch-hash" id="ny-patch-hash">c7e2027</span>
              </div>
              <div class="ny-fortune-text" id="ny-fortune-text"></div>
            </div>

            <p class="ny-finale-tip" id="ny-finale-tip">✦ 点击任意夜空发射像素烟花 &amp; 8-Bit 音效 · 已盖章至 ORBITAL PASS</p>

            <div class="ny-finale-actions">
              <button type="button" class="ny-btn ny-btn-overdrive" id="ny-salvo-btn" data-ny-salvo>⚡ OVERDRIVE 像素齐射</button>
              <button type="button" class="ny-btn ny-btn-ghost" id="ny-fortune-btn" data-ny-fortune>🎲 git commit --next</button>
              <button type="button" class="ny-btn ny-btn-pass" id="ny-pass-btn" data-ny-pass>🎫 查看盖章登舱卡</button>
              <button type="button" class="ny-btn ny-btn-exit" id="ny-exit-btn" data-ny-close>⏎ 进入 2027 空间站</button>
            </div>
          </div>
        </div>
      </div>

      <canvas id="ny-canvas-front" class="ny-canvas ny-canvas-front" aria-hidden="true"></canvas>

      <div class="ny-top-controls">
        <button type="button" class="ny-ctrl-btn" id="ny-pano-btn" data-ny-pano aria-pressed="false">👁️ 隐藏卡片</button>
        <button type="button" class="ny-ctrl-btn" id="ny-mute-btn" data-ny-mute>🔊 8-BIT 开</button>
        <button type="button" class="ny-ctrl-btn" id="ny-close-btn" data-ny-close>✕ [Esc]</button>
      </div>

      <div id="ny-pano-hint" class="ny-pano-hint" aria-live="polite">✦ 全景模式 · 点击星空放像素烟花 · 按 H 或点右上角恢复卡片</div>

      <div id="ny-glitch-flash" class="ny-glitch-flash" aria-hidden="true" hidden>
        <div class="ny-glitch-slice ny-glitch-s1"></div>
        <div class="ny-glitch-slice ny-glitch-s2"></div>
        <div class="ny-glitch-core">
          <div id="ny-glitch-code" class="ny-glitch-code" data-text="2026 // THIS YEAR CAN'T LOAD">2026 // THIS YEAR CAN'T LOAD</div>
          <div id="ny-glitch-sub" class="ny-glitch-sub">SIGSEGV 0x2026 -&gt; MOUNTING /boot/vmlinuz-2027</div>
        </div>
      </div>
    `;

    nyOverlay.addEventListener(
      "pointermove",
      (e) => {
        if (!nyOpen || prefersReduced()) return;
        nyMouseNx = Math.max(-1, Math.min(1, (e.clientX / Math.max(1, nyW) - 0.5) * 2));
        nyMouseNy = Math.max(-1, Math.min(1, (e.clientY / Math.max(1, nyH) - 0.5) * 2));
      },
      { passive: true }
    );

    nyOverlay.addEventListener("click", (e) => {
      const target = e.target;
      if (target.closest && target.closest("[data-ny-close]")) {
        e.stopPropagation();
        closeNewYearShow();
        return;
      }
      if (target.closest && target.closest("[data-ny-pano]")) {
        e.stopPropagation();
        setNyPanorama(!nyPanorama);
        return;
      }
      if (target.closest && target.closest("[data-ny-mute]")) {
        e.stopPropagation();
        nyMuted = !nyMuted;
        if (nyMuted) closeAudioCtx();
        else ensureAudioCtx();
        renderNyLabels();
        return;
      }
      if (target.closest && target.closest("[data-ny-skip]")) {
        e.stopPropagation();
        triggerGlitchTransition();
        return;
      }
      if (target.closest && target.closest("[data-ny-fortune]")) {
        e.stopPropagation();
        nextPatchNote(true);
        return;
      }
      if (target.closest && target.closest("[data-ny-salvo]")) {
        e.stopPropagation();
        launchSalvo(7, true);
        return;
      }
      if (target.closest && target.closest("[data-ny-pass]")) {
        e.stopPropagation();
        closeNewYearShow(true);
        if (window.CxestyEggs && typeof window.CxestyEggs.trophies === "function") {
          window.CxestyEggs.trophies();
        }
        return;
      }
      // Click / tap anywhere on open sky (or anywhere outside .ny-top-controls in Panorama Mode!) -> custom 3D-layered pixel burst!
      if (nyPanorama && !(target.closest && target.closest(".ny-top-controls"))) {
        burstFirework(e.clientX, e.clientY, null, true);
        return;
      }
      if (nyStage === "finale" && !(target.closest && target.closest(".ny-finale-card, .ny-top-controls"))) {
        burstFirework(e.clientX, e.clientY, null, true);
      }
    });

    document.body.appendChild(nyOverlay);
    nyBackCanvas = nyOverlay.querySelector("#ny-canvas-back");
    nyBackCtx = nyBackCanvas ? nyBackCanvas.getContext("2d") : null;
    nyFrontCanvas = nyOverlay.querySelector("#ny-canvas-front");
    nyFrontCtx = nyFrontCanvas ? nyFrontCanvas.getContext("2d") : null;
    return nyOverlay;
  }

  function appendBootLogsFor(secVal) {
    if (!nyOverlay) return;
    const logEl = nyOverlay.querySelector("#ny-boot-log");
    if (!logEl) return;
    const specs = buildBootLogSpec(nyTargetYear);
    let added = false;
    for (let i = 0; i < specs.length; i++) {
      const entry = specs[i];
      if (entry.at >= secVal && !nyBootLogged.has(entry.at)) {
        nyBootLogged.add(entry.at);
        const line = document.createElement("div");
        line.className = "ny-log-line";
        const tagSpan = document.createElement("span");
        tagSpan.className = `ny-log-tag is-${entry.level}`;
        tagSpan.textContent = entry.tag;
        const msgSpan = document.createElement("span");
        msgSpan.className = "ny-log-msg";
        msgSpan.textContent = entry.msg;
        line.appendChild(tagSpan);
        line.appendChild(document.createTextNode(" "));
        line.appendChild(msgSpan);
        logEl.appendChild(line);
        added = true;
      }
    }
    if (added) {
      logEl.scrollTop = logEl.scrollHeight;
    }
  }

  function renderPatchNote(idx) {
    if (!nyOverlay) return;
    const notes = getPatchNotes(nyTargetYear);
    const item = notes[((idx % notes.length) + notes.length) % notes.length];
    if (!item) return;
    const hashEl = nyOverlay.querySelector("#ny-patch-hash");
    const textEl = nyOverlay.querySelector("#ny-fortune-text");
    if (hashEl) hashEl.textContent = item.hash;
    if (textEl) {
      textEl.textContent = "";
      const typeSpan = document.createElement("span");
      typeSpan.className = "ny-commit-type";
      typeSpan.textContent = item.type;
      const msgSpan = document.createElement("span");
      msgSpan.className = "ny-commit-msg";
      msgSpan.textContent = isEn() ? item.en : item.zh;
      textEl.appendChild(typeSpan);
      textEl.appendChild(document.createTextNode(" "));
      textEl.appendChild(msgSpan);
      if (!prefersReduced()) {
        textEl.style.animation = "none";
        void textEl.offsetWidth;
        textEl.style.animation = "";
      }
    }
  }

  function nextPatchNote(withBurst) {
    const notes = getPatchNotes(nyTargetYear);
    let next = Math.floor(Math.random() * notes.length);
    if (next === nyPatchIdx) next = (next + 1) % notes.length;
    nyPatchIdx = next;
    renderPatchNote(nyPatchIdx);
    if (withBurst) {
      const ctx = ensureAudioCtx();
      if (ctx) playChiptuneNote(ctx, 783.99, 0, 0.08, 0.024, "square");
      if (!prefersReduced()) launchSalvo(2, false);
    }
  }

  function renderNyLabels() {
    if (!nyOverlay) return;
    const prevYear = nyTargetYear - 1;

    const panoBtn = nyOverlay.querySelector("#ny-pano-btn");
    if (panoBtn) {
      panoBtn.textContent = nyPanorama
        ? t("📋 显示卡片", "📋 Show Card")
        : t("👁️ 隐藏卡片", "👁️ Hide Card");
      panoBtn.setAttribute("aria-pressed", nyPanorama ? "true" : "false");
    }

    const panoHint = nyOverlay.querySelector("#ny-pano-hint");
    if (panoHint) {
      panoHint.textContent = t(
        "✦ 全景模式 · 点击星空放像素烟花 · 按 H 或点右上角恢复卡片",
        "✦ Panorama · Click sky for pixel fireworks · Press H to restore card"
      );
    }

    const muteBtn = nyOverlay.querySelector("#ny-mute-btn");
    if (muteBtn) {
      muteBtn.textContent = nyMuted ? t("🔇 静音", "🔇 Muted") : t("🔊 8-BIT 开", "🔊 8-BIT ON");
    }

    const cdKicker = nyOverlay.querySelector("#ny-cd-kicker");
    if (cdKicker) {
      cdKicker.textContent = `T-${pad2(nyCountVal)}s // ORBITAL KERNEL UPGRADE (${prevYear} -> ${nyTargetYear})`;
    }

    const cdSub = nyOverlay.querySelector("#ny-cd-sub");
    if (cdSub) {
      cdSub.textContent = t(
        `UTC+8 星轨同步中 · 准备热切换至 ${nyTargetYear}.01.01 LTS`,
        `UTC+8 ORBITAL SYNC · STAGING HOT-SWAP -> ${nyTargetYear}.01.01 LTS`
      );
    }

    const termTitle = nyOverlay.querySelector("#ny-term-title");
    if (termTitle) {
      termTitle.textContent = `cxesty@CXESTYLAPTOP:~/boot — upgrade ${prevYear} -> ${nyTargetYear}`;
    }

    const skipBtn = nyOverlay.querySelector("#ny-skip-btn");
    if (skipBtn) {
      skipBtn.textContent = t(`⏭ 立即跃迁至 ${nyTargetYear}`, `⏭ sudo boot --now ${nyTargetYear}`);
    }

    const glitchCode = nyOverlay.querySelector("#ny-glitch-code");
    if (glitchCode) {
      const codeTxt = `${prevYear} // THIS YEAR CAN'T LOAD`;
      glitchCode.textContent = codeTxt;
      glitchCode.setAttribute("data-text", codeTxt);
    }
    const glitchSub = nyOverlay.querySelector("#ny-glitch-sub");
    if (glitchSub) {
      glitchSub.textContent = `SIGSEGV 0x${prevYear} -> MOUNTING /boot/vmlinuz-${nyTargetYear}`;
    }

    const finWinTitle = nyOverlay.querySelector("#ny-finale-win-title");
    if (finWinTitle) {
      finWinTitle.textContent = `root@CXESTYLAPTOP:~/${nyTargetYear} — ${nyTargetYear}.01.01 LTS`;
    }

    const heading = nyOverlay.querySelector("#ny-finale-heading");
    if (heading) {
      const hTxt = `✦ KERNEL ${nyTargetYear}.01.01 ONLINE ✦`;
      heading.textContent = hTxt;
      heading.setAttribute("data-text", hTxt);
    }

    const sysCmd = nyOverlay.querySelector("#ny-sys-cmd");
    if (sysCmd) sysCmd.textContent = `╰❯ omfetch --year ${nyTargetYear}`;
    const sysOs = nyOverlay.querySelector("#ny-sys-os");
    if (sysOs) sysOs.textContent = `CXESTY-ORBITAL ${nyTargetYear}.01.01 LTS`;
    const sysKernel = nyOverlay.querySelector("#ny-sys-kernel");
    if (sysKernel) sysKernel.textContent = `INTP · NOPLAN · 眠る -> ${nyTargetYear}`;
    const sysSector = nyOverlay.querySelector("#ny-sys-sector");
    if (sysSector) sysSector.textContent = "3-250 (250 KB · ZERO DROPPED FRAMES)";
    const sysPass = nyOverlay.querySelector("#ny-sys-pass");
    if (sysPass) sysPass.textContent = `🎆 ${nyTargetYear} VOYAGER [STAMPED]`;

    const patchPrompt = nyOverlay.querySelector("#ny-patch-prompt");
    if (patchPrompt) patchPrompt.textContent = `╰❯ git log -1 --pretty=oneline ${nyTargetYear}`;

    const tip = nyOverlay.querySelector("#ny-finale-tip");
    if (tip) {
      tip.textContent = t(
        "✦ 点击任意夜空发射像素烟花 & 8-Bit 音效 · 已自动盖章至 ORBITAL PASS",
        "✦ Tap open sky for pixel bursts & 8-bit chimes · Auto-stamped on ORBITAL PASS"
      );
    }

    const sBtn = nyOverlay.querySelector("#ny-salvo-btn");
    if (sBtn) sBtn.textContent = t("⚡ OVERDRIVE 像素齐射", "⚡ Pixel Overdrive Salvo");
    const fBtn = nyOverlay.querySelector("#ny-fortune-btn");
    if (fBtn) fBtn.textContent = t("🎲 git commit --next", "🎲 Next Patch Note");
    const pBtn = nyOverlay.querySelector("#ny-pass-btn");
    if (pBtn) pBtn.textContent = t("🎫 查看盖章登舱卡", "🎫 View Stamped Pass");
    const eBtn = nyOverlay.querySelector("#ny-exit-btn");
    if (eBtn) eBtn.textContent = t(`⏎ 进入 ${nyTargetYear} 空间站`, `⏎ Enter ${nyTargetYear} Station`);

    if (nyPatchIdx >= 0) renderPatchNote(nyPatchIdx);
  }

  function clearNyTimers() {
    if (nyCountTimer) {
      clearInterval(nyCountTimer);
      nyCountTimer = null;
    }
    if (nyGlitchTimer) {
      clearTimeout(nyGlitchTimer);
      nyGlitchTimer = null;
    }
    if (nySalvoTimer) {
      clearInterval(nySalvoTimer);
      nySalvoTimer = null;
    }
    if (nyShakeTimer) {
      clearTimeout(nyShakeTimer);
      nyShakeTimer = null;
    }
    if (nySalvoTimeouts.size) {
      nySalvoTimeouts.forEach((id) => clearTimeout(id));
      nySalvoTimeouts.clear();
    }
    if (nyRaf !== null) {
      cancelAnimationFrame(nyRaf);
      nyRaf = null;
    }
  }

  function triggerGlitchTransition() {
    if (!nyOpen || !nyOverlay || nyStage !== "countdown") return;
    if (nyCountTimer) {
      clearInterval(nyCountTimer);
      nyCountTimer = null;
    }

    if (prefersReduced()) {
      completeEnterNyFinale();
      return;
    }

    nyStage = "glitch";
    const cdStage = nyOverlay.querySelector("#ny-stage-countdown");
    const flashEl = nyOverlay.querySelector("#ny-glitch-flash");
    if (cdStage) cdStage.hidden = true;
    renderNyLabels();
    playGlitchTearSfx();

    if (flashEl) {
      flashEl.hidden = false;
      flashEl.classList.add("is-active");
    }

    nyGlitchTimer = setTimeout(() => {
      nyGlitchTimer = null;
      if (flashEl) {
        flashEl.classList.remove("is-active");
        flashEl.hidden = true;
      }
      if (nyOpen) completeEnterNyFinale();
    }, 320);
  }

  function completeEnterNyFinale() {
    if (!nyOpen || !nyOverlay) return;
    nyStage = "finale";
    nyFinaleOrbitPhase = 0;
    triggerOrbitShockwave();

    const cdStage = nyOverlay.querySelector("#ny-stage-countdown");
    const flashEl = nyOverlay.querySelector("#ny-glitch-flash");
    const finCard = nyOverlay.querySelector("#ny-stage-finale");
    if (cdStage) cdStage.hidden = true;
    if (flashEl) {
      flashEl.classList.remove("is-active");
      flashEl.hidden = true;
    }
    if (finCard) finCard.hidden = false;

    if (nyPatchIdx < 0) nextPatchNote(false);
    renderNyLabels();

    // Unlock ORBITAL PASS New Year Voyager badge!
    storageSet(KEY_VOYAGER, "1");
    storageSet(KEY_VOYAGER_YEAR, String(nyTargetYear));
    window.dispatchEvent(new CustomEvent("cxesty:ny-voyager", { detail: { year: nyTargetYear } }));

    playNyFanfare();
    if (!prefersReduced()) {
      launchSalvo(6, false);
      spawnPixelMeteor();
      if (nySalvoTimer) clearInterval(nySalvoTimer);
      nySalvoTimer = setInterval(() => {
        if (!nyOpen || nyStage !== "finale" || document.hidden) return;
        launchRocket();
        if (Math.random() < 0.42) {
          const tid = setTimeout(() => {
            nySalvoTimeouts.delete(tid);
            if (nyOpen && nyStage === "finale" && !document.hidden) launchRocket();
          }, 220);
          nySalvoTimeouts.add(tid);
        }
        if (Math.random() < 0.35) spawnPixelMeteor();
      }, 1050);
    }

    const salvoBtn = nyOverlay.querySelector("#ny-salvo-btn");
    if (salvoBtn && !nyPanorama) {
      requestAnimationFrame(() => {
        try {
          if (!nyPanorama) salvoBtn.focus({ preventScroll: true });
        } catch (_) {}
      });
    }
  }

  function launchNewYearShow(fromUserGesture, startSeconds) {
    ensureNyOverlay();
    if (pickerOpen) closePicker();
    clearNyTimers();

    nyTargetYear = getTargetNewYear();
    nyCountVal = Math.max(1, Math.min(10, Number(startSeconds) || 10));
    nyStage = "countdown";
    nyPatchIdx = -1;
    nyMuted = !fromUserGesture; // Never trigger unsolicited audio on auto midnight trigger
    nyRockets = [];
    nySparks = [];
    nyGlyphs = [];
    nyMeteors = [];
    nyBootLogged.clear();
    nyScopeSpike = 1;
    nyTickFlash = 0.8;
    nySecFrac = 0;
    nyFinaleOrbitPhase = 0;
    nyOrbitShockwave = null;
    nyOrbitInit = false;
    nyMouseNx = 0;
    nyMouseNy = 0;
    nyCamTiltX = 0;
    nyCamTiltY = 0;
    nyPrevFocus = document.activeElement;
    nyOpen = true;
    setNyPanorama(false);

    const cdStage = nyOverlay.querySelector("#ny-stage-countdown");
    const flashEl = nyOverlay.querySelector("#ny-glitch-flash");
    const finCard = nyOverlay.querySelector("#ny-stage-finale");
    const logEl = nyOverlay.querySelector("#ny-boot-log");
    const numEl = nyOverlay.querySelector("#ny-count-num");

    if (cdStage) cdStage.hidden = false;
    if (flashEl) {
      flashEl.classList.remove("is-active");
      flashEl.hidden = true;
    }
    if (finCard) {
      finCard.hidden = true;
      finCard.classList.remove("is-overdrive-shake");
    }
    if (logEl) logEl.textContent = "";
    if (numEl) {
      const valStr = pad2(nyCountVal);
      numEl.textContent = valStr;
      numEl.setAttribute("data-val", valStr);
      numEl.classList.toggle("is-critical", nyCountVal <= 5);
    }

    renderNyLabels();
    appendBootLogsFor(nyCountVal);
    resizeNyCanvas();

    nyOverlay.inert = false;
    nyOverlay.setAttribute("aria-hidden", "false");
    nyOverlay.classList.add("open");
    document.documentElement.classList.add("ny-egg-open");
    stopAmbientLoop(true);
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }

    if (fromUserGesture) playNyTick(nyCountVal);

    nyLastTs = performance.now();
    nyRaf = requestAnimationFrame(drawNyCanvas);

    nyCountTimer = setInterval(() => {
      if (!nyOpen || nyStage !== "countdown") {
        clearInterval(nyCountTimer);
        nyCountTimer = null;
        return;
      }
      nyCountVal -= 1;
      if (nyCountVal <= 0) {
        triggerGlitchTransition();
        return;
      }
      nyScopeSpike = 1;
      nyTickFlash = nyCountVal <= 5 ? 1 : 0.45;
      nySecFrac = 0;
      if (numEl) {
        const valStr = pad2(nyCountVal);
        numEl.textContent = valStr;
        numEl.setAttribute("data-val", valStr);
        numEl.classList.toggle("is-critical", nyCountVal <= 5);
        numEl.classList.remove("is-tick");
        void numEl.offsetWidth;
        numEl.classList.add("is-tick");
      }
      renderNyLabels();
      appendBootLogsFor(nyCountVal);
      if (!document.hidden) playNyTick(nyCountVal);
    }, 1000);

    const skipBtn = nyOverlay.querySelector("#ny-skip-btn");
    if (skipBtn) {
      requestAnimationFrame(() => {
        try {
          skipBtn.focus({ preventScroll: true });
        } catch (_) {}
      });
    }
  }

  function closeNewYearShow(skipFocusRestore) {
    if (!nyOpen || !nyOverlay) return;
    nyOpen = false;
    clearNyTimers();
    closeAudioCtx();
    nyRockets = [];
    nySparks = [];
    nyGlyphs = [];
    nyMeteors = [];
    nyOrbitShockwave = null;
    nyOrbitInit = false;
    nyMouseNx = 0;
    nyMouseNy = 0;
    nyCamTiltX = 0;
    nyCamTiltY = 0;
    setNyPanorama(false);
    const flashEl = nyOverlay.querySelector("#ny-glitch-flash");
    if (flashEl) {
      flashEl.classList.remove("is-active");
      flashEl.hidden = true;
    }
    const finCard = nyOverlay.querySelector("#ny-stage-finale");
    if (finCard) finCard.classList.remove("is-overdrive-shake");
    if (nyBackCtx && nyBackCanvas) nyBackCtx.clearRect(0, 0, nyW, nyH);
    if (nyFrontCtx && nyFrontCanvas) nyFrontCtx.clearRect(0, 0, nyW, nyH);
    nyOverlay.classList.remove("open");
    nyOverlay.setAttribute("aria-hidden", "true");
    nyOverlay.inert = true;
    document.documentElement.classList.remove("ny-egg-open");
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }
    syncAmbientLoop();
    if (!skipFocusRestore && nyPrevFocus && typeof nyPrevFocus.focus === "function" && document.contains(nyPrevFocus)) {
      try {
        nyPrevFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    nyPrevFocus = null;
  }

  /* ------------------------------------------------------------------------
     7. Unified Escape Registration, NYE Shortcuts & Live Midnight Monitor
     ------------------------------------------------------------------------ */
  const hasCoreEsc = Boolean(window.CxestyCore && typeof window.CxestyCore.registerEsc === "function");
  if (hasCoreEsc) {
    window.CxestyCore.registerEsc("ny-egg", 155, () => nyOpen, () => closeNewYearShow());
    window.CxestyCore.registerEsc("festival", 130, () => pickerOpen, closePicker);
  }

  document.addEventListener(
    "keydown",
    (e) => {
      if (nyOpen) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
        if (e.key === "Escape" && !hasCoreEsc) {
          e.preventDefault();
          e.stopImmediatePropagation();
          closeNewYearShow();
          return;
        }
        if (
          !e.ctrlKey &&
          !e.metaKey &&
          !e.altKey &&
          e.key.toLowerCase() === "h" &&
          !(e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA"))
        ) {
          e.preventDefault();
          e.stopImmediatePropagation();
          setNyPanorama(!nyPanorama);
        }
        return;
      }
      if (pickerOpen && !hasCoreEsc) {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopImmediatePropagation();
          closePicker();
        }
      }
    },
    { capture: true }
  );

  let lastCheckedDayKey = "";
  function monitorBeijingClock() {
    if (document.hidden) return;
    const bj = getBeijingDate();
    const dayKey = `${bj.year}-${bj.month}-${bj.day}`;
    if (lastCheckedDayKey && dayKey !== lastCheckedDayKey && getOverride() === "auto") {
      applyFestivalTheme(true);
    }
    lastCheckedDayKey = dayKey;

    // Live Dec 31 23:59:50 UTC+8 automatic New Year's Eve countdown trigger (once per year)
    if (bj.month === 12 && bj.day === 31 && bj.hours === 23 && bj.minutes === 59 && bj.seconds >= 50) {
      const targetYear = bj.year + 1;
      const autoKey = KEY_NY_AUTO_PREFIX + targetYear;
      if (storageGet(autoKey) !== "1" && !nyOpen && !document.querySelector("#cxesty-boot.open")) {
        storageSet(autoKey, "1");
        const remain = Math.max(1, 60 - bj.seconds);
        launchNewYearShow(false, remain);
      }
    }
  }
  setInterval(monitorBeijingClock, 1000);

  // Pause/resume ambient & NY canvases + NY audio cleanly on visibilitychange (0 rAF callbacks while hidden)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAmbientLoop(false);
      if (nyRaf !== null) {
        cancelAnimationFrame(nyRaf);
        nyRaf = null;
      }
      if (nyAudioCtx && nyAudioCtx.state === "running") {
        nyAudioCtx.suspend().catch(() => {});
      }
    } else {
      syncAmbientLoop();
      if (nyOpen) {
        if (!nyMuted && nyAudioCtx && nyAudioCtx.state === "suspended") {
          nyAudioCtx.resume().catch(() => {});
        }
        if (nyRaf === null && nyBackCtx && nyBackCanvas) {
          nyLastTs = performance.now();
          nyRaf = requestAnimationFrame(drawNyCanvas);
        }
      }
    }
  });

  if (window.matchMedia) {
    const rmMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onRmChange = () => syncAmbientLoop();
    if (typeof rmMq.addEventListener === "function") rmMq.addEventListener("change", onRmChange);
    else if (typeof rmMq.addListener === "function") rmMq.addListener(onRmChange);
  }

  window.addEventListener("cxesty:overlay-change", syncAmbientLoop);
  window.addEventListener("cxesty:page-ready", syncPage);

  window.addEventListener(
    "resize",
    () => {
      resizeAmbientCanvas();
      if (nyOpen) resizeNyCanvas();
    },
    { passive: true }
  );

  window.addEventListener("cxesty:lang-change", () => {
    mountStatusbarPill();
    syncNewYearTelemetryCard();
    if (pickerOpen) renderPickerBody();
    if (nyOpen) renderNyLabels();
  });

  // Watch html.boot-open class so ambient canvas pauses while GRUB bootloader is open and resumes right after
  try {
    const htmlObs = new MutationObserver(() => syncAmbientLoop());
    htmlObs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  } catch (_) {}

  function syncPage() {
    mountStatusbarPill();
    syncNewYearTelemetryCard();
    syncAmbientLoop();
  }

  function listThemes() {
    return HOLIDAYS.map((h) => Object.assign({}, h));
  }

  window.CxestyFestivals = {
    getActive,
    getOverride,
    setTheme,
    openPicker,
    closePicker,
    launchNewYearShow,
    closeNewYearShow,
    isNyVoyager,
    syncPage,
    listThemes,
    detectFestivalId,
    getBeijingDate,
    getTargetNewYear,
  };

  function init() {
    applyFestivalTheme(true);
    syncNewYearTelemetryCard();
    monitorBeijingClock();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
