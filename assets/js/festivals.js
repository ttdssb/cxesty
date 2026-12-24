/* ==========================================================================
   CXESTY ON TOP — Seasonal Holiday Themes (8 UTC+8 Festivals) &
   New Year's Eve 10-Second Holographic Countdown + Pixel Fireworks Egg (v36)
   - Accurate Beijing Time (UTC+8) Gregorian + 2026–2032 Lunar table
   - Auto-detection + Manual Override + Off persisted in localStorage
   - Lightweight ambient pixel particle canvas (auto-pauses on hidden/reduced/overlays)
   - Interactive #ny-egg-overlay: 10s countdown, 60fps click-to-launch pixel fireworks,
     12 bilingual orbital fortune slips, WebKit-safe Web Audio chimes, ORBITAL PASS badge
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
      descZh: "轻盈像素雪花飘落与暖色微光星灯",
      descEn: "Soft pixel snowfall & warm twinkling cabin lights",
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
      descZh: "上升金粉樱花星火 · 12/31 23:59:50 自动倒计时",
      descEn: "Rising gold & sakura sparks · Auto countdown Dec 31 23:59:50",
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
      descZh: "随轨风摇曳飘落的 Catppuccin 樱花花瓣",
      descEn: "Swaying Catppuccin sakura petals on orbital breeze",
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
      descZh: "调皮闪烁的故障彩纸与像素乱码粒子",
      descEn: "Playful glitch confetti & mischievous pixel sparks",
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
      descZh: "澄澈像素月华光尘与细碎金桂飘香",
      descEn: "Glowing pixel moon motes & golden osmanthus dust",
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
      descEn: "Cute drifting pixel ghosts & purple/peach embers",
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
     3. Ambient Particle Canvas (#festival-canvas, z-index: 2, pointer-events: none)
     ------------------------------------------------------------------------ */
  let ambCanvas = null;
  let ambCtx = null;
  let ambRaf = null;
  let ambLastTs = 0;
  let ambElapsed = 0;
  let ambThemeId = null;
  let ambParticles = [];

  function isAmbientBlocked() {
    if (!ambThemeId) return true;
    if (document.hidden) return true;
    if (prefersReduced()) return true;
    if (document.querySelector("#cxesty-boot.open, #ny-egg-overlay.open")) return true;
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
  }

  function spawnAmbientParticle(themeId, randomY) {
    const w = (ambCanvas && ambCanvas.width) || window.innerWidth || 1280;
    const h = (ambCanvas && ambCanvas.height) || window.innerHeight || 720;
    const base = {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : 0,
      phase: Math.random() * Math.PI * 2,
      speed: 1,
      vx: 0,
      vy: 0,
      size: 4,
      alpha: 0.7,
      color: "#f5c2e7",
      kind: themeId,
    };

    if (themeId === "xmas") {
      base.y = randomY ? Math.random() * h : -10 - Math.random() * 40;
      base.vy = 22 + Math.random() * 32;
      base.vx = (Math.random() - 0.5) * 14;
      base.size = Math.random() < 0.3 ? 6 : Math.random() < 0.65 ? 4 : 2;
      base.alpha = 0.42 + Math.random() * 0.45;
      base.color = Math.random() < 0.14 ? "#eed49f" : "#eef4ff";
    } else if (themeId === "newyear") {
      base.y = randomY ? Math.random() * h : h + 10 + Math.random() * 40;
      base.vy = -(26 + Math.random() * 42);
      base.vx = (Math.random() - 0.5) * 16;
      base.size = Math.random() < 0.4 ? 4 : 2;
      base.alpha = 0.45 + Math.random() * 0.45;
      const pal = ["#eed49f", "#f5c2e7", "#c6a0f6", "#8bd5ca", "#f5a97f"];
      base.color = pal[Math.floor(Math.random() * pal.length)];
    } else if (themeId === "cny") {
      base.y = randomY ? Math.random() * h : h + 20 + Math.random() * 60;
      base.isLantern = Math.random() < 0.45;
      base.vy = base.isLantern ? -(16 + Math.random() * 18) : -(24 + Math.random() * 28);
      base.vx = (Math.random() - 0.5) * 10;
      base.size = base.isLantern ? 2 : 3;
      base.alpha = base.isLantern ? 0.72 + Math.random() * 0.22 : 0.45 + Math.random() * 0.4;
      base.color = base.isLantern ? "#f5a97f" : "#eed49f";
    } else if (themeId === "valentine") {
      base.y = randomY ? Math.random() * h : h + 16 + Math.random() * 40;
      base.vy = -(18 + Math.random() * 24);
      base.vx = (Math.random() - 0.5) * 12;
      base.size = Math.random() < 0.55 ? 2 : 3;
      base.alpha = 0.45 + Math.random() * 0.35;
      base.color = Math.random() < 0.65 ? "#f5c2e7" : "#ed8796";
    } else if (themeId === "sakura") {
      base.y = randomY ? Math.random() * h : -14 - Math.random() * 40;
      base.vy = 24 + Math.random() * 28;
      base.vx = -12 - Math.random() * 20;
      base.size = 4 + Math.floor(Math.random() * 3);
      base.alpha = 0.48 + Math.random() * 0.38;
      base.color = Math.random() < 0.7 ? "#f5c2e7" : "#f0c6c6";
    } else if (themeId === "midautumn") {
      base.y = randomY ? Math.random() * h : -10 - Math.random() * 30;
      base.vy = 10 + Math.random() * 16;
      base.vx = (Math.random() - 0.5) * 16;
      base.size = Math.random() < 0.28 ? 4 : 2;
      base.alpha = 0.36 + Math.random() * 0.45;
      base.color = Math.random() < 0.7 ? "#eed49f" : "#f5e0dc";
    } else if (themeId === "halloween") {
      base.y = randomY ? Math.random() * h : h + 20 + Math.random() * 50;
      base.isGhost = Math.random() < 0.35;
      base.vy = base.isGhost ? -(14 + Math.random() * 14) : -(22 + Math.random() * 26);
      base.vx = (Math.random() - 0.5) * 16;
      base.size = base.isGhost ? 2 : 3;
      base.alpha = base.isGhost ? 0.52 + Math.random() * 0.24 : 0.45 + Math.random() * 0.35;
      base.color = base.isGhost ? "#cad3f5" : Math.random() < 0.5 ? "#c6a0f6" : "#f5a97f";
    } else if (themeId === "aprilfools") {
      base.y = randomY ? Math.random() * h : -12 - Math.random() * 40;
      base.vy = 32 + Math.random() * 46;
      base.vx = (Math.random() - 0.5) * 28;
      base.size = 4;
      base.wRect = Math.random() < 0.5 ? 6 : 4;
      base.hRect = Math.random() < 0.5 ? 2 : 4;
      base.alpha = 0.5 + Math.random() * 0.38;
      const pal = ["#f5c2e7", "#c6a0f6", "#8bd5ca", "#eed49f", "#f5a97f", "#8aadf4", "#a6da95"];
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
      newyear: mobile ? 16 : 32,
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

  const HEART_PIX = [
    ".XX.XX.",
    "XXXXXXX",
    "XXXXXXX",
    ".XXXXX.",
    "..XXX..",
    "...X...",
  ];

  const GHOST_PIX = [
    "..XXX..",
    ".XXXXX.",
    "XXEXEXX",
    "XXXXXXX",
    "XXXXXXX",
    "X.X.X.X",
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

  function drawTinySprite(ctx, grid, x, y, scale, primary, eyeOrGlow) {
    const sx = Math.round(x);
    const sy = Math.round(y);
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === ".") continue;
        if (ch === "E") ctx.fillStyle = eyeOrGlow || "#181926";
        else if (ch === "O") ctx.fillStyle = "#fff4d2";
        else if (ch === "G") ctx.fillStyle = "#eed49f";
        else ctx.fillStyle = primary;
        ctx.fillRect(sx + c * scale, sy + r * scale, scale, scale);
      }
    }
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
    ambCtx.clearRect(0, 0, w, h);

    // Subtle Christmas top-edge fairy lights twinkle
    if (ambThemeId === "xmas") {
      const lights = isMobileViewport() ? 10 : 18;
      const bulbColors = ["#ed8796", "#eed49f", "#a6da95", "#8aadf4", "#f5c2e7"];
      for (let i = 0; i < lights; i++) {
        const lx = Math.round(((i + 0.5) / lights) * w);
        const ly = 58 + Math.round(Math.sin(i * 1.1) * 4);
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(ambElapsed * 2.2 + i * 1.3));
        ambCtx.globalAlpha = (isLatte ? 0.5 : 0.72) * tw;
        ambCtx.fillStyle = bulbColors[i % bulbColors.length];
        ambCtx.fillRect(lx - 2, ly, 4, 4);
        ambCtx.globalAlpha = (isLatte ? 0.16 : 0.22) * tw;
        ambCtx.fillRect(lx - 4, ly - 2, 8, 8);
      }
    }

    for (let i = 0; i < ambParticles.length; i++) {
      const p = ambParticles[i];
      const sway = Math.sin(ambElapsed * 1.5 + p.phase) * 14;
      p.x += (p.vx + sway * 0.45) * dt;
      p.y += p.vy * dt;

      // Wrap cleanly
      if (p.vy > 0 && p.y > h + 24) {
        Object.assign(p, spawnAmbientParticle(ambThemeId, false));
      } else if (p.vy < 0 && p.y < -28) {
        Object.assign(p, spawnAmbientParticle(ambThemeId, false));
      }
      if (p.x < -30) p.x = w + 20;
      if (p.x > w + 30) p.x = -20;

      const px = Math.round(p.x);
      const py = Math.round(p.y);
      const tw = 0.65 + 0.35 * Math.sin(ambElapsed * 2.4 + p.phase);
      ambCtx.globalAlpha = Math.min(0.92, p.alpha * tw * (isLatte ? 0.85 : 1));

      if (ambThemeId === "xmas") {
        ambCtx.fillStyle = isLatte && p.color === "#eef4ff" ? "#7287fd" : p.color;
        if (p.size >= 6) {
          ambCtx.fillRect(px, py - 2, 2, 6);
          ambCtx.fillRect(px - 2, py, 6, 2);
        } else {
          ambCtx.fillRect(px, py, p.size, p.size);
        }
      } else if (ambThemeId === "newyear") {
        ambCtx.fillStyle = p.color;
        ambCtx.fillRect(px, py, p.size, p.size);
        if (p.size >= 4 && tw > 0.82) {
          ambCtx.fillRect(px - 2, py + 1, 8, 2);
          ambCtx.fillRect(px + 1, py - 2, 2, 8);
        }
      } else if (ambThemeId === "cny") {
        if (p.isLantern) {
          drawTinySprite(ambCtx, LANTERN_PIX, px, py, 2, "#ed8796");
        } else {
          ambCtx.fillStyle = p.color;
          ambCtx.fillRect(px, py, p.size, p.size);
        }
      } else if (ambThemeId === "valentine") {
        drawTinySprite(ambCtx, HEART_PIX, px, py, p.size, p.color);
      } else if (ambThemeId === "sakura") {
        ambCtx.fillStyle = isLatte ? "#ea76cb" : p.color;
        const tilt = Math.sin(ambElapsed * 2.2 + p.phase) > 0 ? 1 : -1;
        ambCtx.fillRect(px, py, p.size, 2);
        ambCtx.fillRect(px + tilt * 2, py + 2, p.size, 2);
      } else if (ambThemeId === "midautumn") {
        ambCtx.fillStyle = isLatte ? "#df8e1d" : p.color;
        ambCtx.fillRect(px, py, p.size, p.size);
        if (p.size >= 4) {
          ambCtx.globalAlpha *= 0.35;
          ambCtx.fillRect(px - 2, py - 2, p.size + 4, p.size + 4);
        }
      } else if (ambThemeId === "halloween") {
        if (p.isGhost) {
          drawTinySprite(ambCtx, GHOST_PIX, px, py, 2, isLatte ? "#7287fd" : "#cad3f5", "#181926");
        } else {
          ambCtx.fillStyle = p.color;
          ambCtx.fillRect(px, py, p.size, p.size);
        }
      } else if (ambThemeId === "aprilfools") {
        ambCtx.fillStyle = p.color;
        const jitter = Math.sin(ambElapsed * 14 + p.phase) > 0.92 ? 6 : 0;
        ambCtx.fillRect(px + jitter, py, p.wRect || 4, p.hRect || 4);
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
        sbBtn.addEventListener("click", () => openPicker());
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
      "点击提前体验跨年 10 秒倒计时 & 像素烟花彩蛋",
      "Click to launch New Year 10s Countdown & Pixel Fireworks Egg"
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
    const dateStr = `${bj.year}-${String(bj.month).padStart(2, "0")}-${String(bj.day).padStart(2, "0")}`;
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
            <strong>🎆 ${t(`${targetYear} 跨年倒计时与像素烟花彩蛋`, `${targetYear} New Year Countdown & Pixel Fireworks Egg`)}</strong>
            <span>${t(
              "10 秒全息倒计时 · 60fps 可点放像素烟花 · 抽取 12 支轨道签 · 盖章 ORBITAL PASS",
              "10s holographic countdown · 60fps interactive pixel fireworks · 12 fortune slips · ORBITAL PASS stamp"
            )}</span>
          </div>
          <button type="button" class="fest-ny-cta-btn" data-fest-ny-egg>
            🎆 ${t("提前体验跨年 10 秒倒计时 & 像素烟花彩蛋", `Preview ${targetYear} Countdown & Fireworks`)}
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
    if (pickerPrevFocus && typeof pickerPrevFocus.focus === "function" && document.contains(pickerPrevFocus)) {
      try {
        pickerPrevFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    pickerPrevFocus = null;
  }

  /* ------------------------------------------------------------------------
     6. Fullscreen New Year 10s Countdown & Pixel Fireworks Egg (#ny-egg-overlay)
     ------------------------------------------------------------------------ */
  const FORTUNES = [
    {
      rankZh: "✦ 大吉 · 零报错轨道",
      rankEn: "✦ GREAT LUCK · ZERO-BUG ORBIT",
      textZh: "新的一年里，所有构建一次通过、所有边界条件皆被温柔兜住，灵感如流星划过夜空。",
      textEn: "Every build turns green on the first try, every edge case holds steady, and ideas arrive like meteors.",
    },
    {
      rankZh: "🌸 上吉 · 樱花漫游",
      rankEn: "🌸 BLESSED · SAKURA DRIFT",
      textZh: "在 Catppuccin 的柔和星光下，把喜欢的工具和画面一点点打磨成独一无二的小宇宙。",
      textEn: "Under soft Catppuccin starlight, every small tool you craft settles into a universe of your own.",
    },
    {
      rankZh: "🐱 猫薄荷签 · 灵感突袭",
      rankEn: "🐱 CATNIP FORTUNE · SPARK",
      textZh: "摸摸状态栏小猫：最妙的主意往往不是逼出来的，而是在发呆、听歌与散步时悄悄落袋。",
      textEn: "Pet the status-bar kitty: your sharpest breakthroughs arrive quietly while daydreaming and listening to vinyl.",
    },
    {
      rankZh: "🛰️ 星辰签 · 深度心流",
      rankEn: "🛰️ STARLIGHT · DEEP FLOW",
      textZh: "屏蔽多余喧嚣，进入不受打扰的轨道心流，写出的每一行代码都轻盈、纯粹、长久耐用。",
      textEn: "Tune out the static and enter pure orbital flow—every line you ship stays clean, light, and enduring.",
    },
    {
      rankZh: "🌙 深夜签 · 好梦安眠",
      rankEn: "🌙 MIDNIGHT · SWEET SLEEP",
      textZh: "深夜的胡思乱想交给黑胶与白噪音，今年记得早点「眠る」，醒来就能看见第一缕阳光。",
      textEn: "Leave 3 AM spirals to vinyl crackle and rain—get cozy rest and wake up to the first ray of sunlight.",
    },
    {
      rankZh: "🎛️ 合成器签 · 黄金节拍",
      rankEn: "🎛️ SYNTH · GOLDEN GROOVE",
      textZh: "生活不必严丝合缝，像 16 步编曲机一样留白几个拍子，反而弹得出最抓耳的旋律。",
      textEn: "Life doesn't need every step filled—leave a few rests in the 16-step grid and the whole groove comes alive.",
    },
    {
      rankZh: "🚀 跃迁签 · 轻装上阵",
      rankEn: "🚀 WARP · TRAVEL LIGHT",
      textZh: "NOPLAN 也能走出好风景：先跑起一个小小的可行原型，剩下的奇迹交给时间和好奇心。",
      textEn: "Even NOPLAN finds the best orbit: ship one tiny runnable prototype and let curiosity steer the rest.",
    },
    {
      rankZh: "🐾 3-250 签 · 奇遇共振",
      rankEn: "🐾 SECTOR 3-250 · RESONANCE",
      textZh: "第四面墙今天格外轻薄——未寻与像素小猫同时向你招手，今年会遇见同频的有趣灵魂。",
      textEn: "The fourth wall feels paper-thin tonight—Miu and the pixel kitty wave as kindred minds cross your orbit.",
    },
    {
      rankZh: "⚡ 极速签 · 零延迟直连",
      rankEn: "⚡ CN-FAST · ZERO LATENCY",
      textZh: "愿你的愿望像离线优先缓存一样秒级响应，少一点内耗卡顿，多一点丝滑顺心。",
      textEn: "May every hope resolve with instant cache-hit speed—less buffering, less overthinking, pure smooth sailing.",
    },
    {
      rankZh: "🌌 星座签 · 锚点稳固",
      rankEn: "🌌 CONSTELLATION · ANCHOR",
      textZh: "外界坐标偶有漂移，但你手握自己的内生锚点；不必追逐他人的地图，你本身就是航标。",
      textEn: "External coordinates may drift, yet your inner anchor stays true—no borrowed map required.",
    },
    {
      rankZh: "🎨 像素签 · 细节之美",
      rankEn: "🎨 PIXEL CRAFT · DETAIL",
      textZh: "那些藏在角落里的小彩蛋、微光与好品味，总会被懂得欣赏的人一眼认出并真心赞叹。",
      textEn: "Every hidden detail and tiny craft tucked in the corners will be spotted and loved by the right eyes.",
    },
    {
      rankZh: "🎆 满月签 · 圆满起航",
      rankEn: "🎆 FULL BLOOM · NEW ORBIT",
      textZh: "烟花散落之处皆为序章：祝你在全新的一年里自在、丰盈、健康、永远保有玩心与热望！",
      textEn: "Where the fireworks fade, a new orbit begins—wishing you freedom, health, wonder, and endless playfulness!",
    },
  ];

  const FW_COLORS = ["#f5c2e7", "#c6a0f6", "#8bd5ca", "#eed49f", "#f5a97f", "#8aadf4", "#a6da95", "#ed8796"];

  let nyOverlay = null;
  let nyCanvas = null;
  let nyCtx = null;
  let nyOpen = false;
  let nyStage = "countdown"; // "countdown" | "finale"
  let nyMuted = false;
  let nyCountVal = 10;
  let nyTargetYear = 2027;
  let nyCountTimer = null;
  let nySalvoTimer = null;
  const nySalvoTimeouts = new Set();
  let nyRaf = null;
  let nyLastTs = 0;
  let nyAudioCtx = null;
  let nyPrevFocus = null;
  let nyFortuneIdx = -1;
  let nyStars = [];
  let nyRockets = [];
  let nySparks = [];
  let nyPulseRing = 0;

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

  function playNyTick(secLeft) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = secLeft <= 3 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(secLeft <= 3 ? 880 : 587.33, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch (_) {}
  }

  function playNyFanfare() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        const st = now + idx * 0.065;
        osc.frequency.setValueAtTime(f, st);
        gain.gain.setValueAtTime(0.0001, st);
        gain.gain.linearRampToValueAtTime(0.055, st + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, st + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(st);
        osc.stop(st + 0.58);
      });
    } catch (_) {}
  }

  function playFireworkPop() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240 + Math.random() * 160, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.12);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } catch (_) {}
  }

  function initNyStars(w, h) {
    const count = isMobileViewport() ? 48 : 90;
    nyStars = [];
    for (let i = 0; i < count; i++) {
      nyStars.push({
        angle: Math.random() * Math.PI * 2,
        dist: 12 + Math.random() * Math.max(w, h) * 0.6,
        speed: 25 + Math.random() * 60,
        size: Math.random() < 0.35 ? 3 : 2,
        color: FW_COLORS[i % FW_COLORS.length],
      });
    }
  }

  function burstFirework(x, y, primaryColor) {
    const maxSparks = isMobileViewport() ? 220 : 420;
    const col1 = primaryColor || FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
    const col2 = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
    const count = isMobileViewport() ? 26 : 42;
    for (let i = 0; i < count; i++) {
      if (nySparks.length >= maxSparks) nySparks.shift();
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
      const spd = 70 + Math.random() * 195;
      nySparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.9 + Math.random() * 0.65,
        maxLife: 1.55,
        size: Math.random() < 0.38 ? 4 : 2,
        color: i % 3 === 0 ? col2 : col1,
      });
    }
    // Inner sparkle ring
    const ringCount = isMobileViewport() ? 10 : 16;
    for (let i = 0; i < ringCount; i++) {
      if (nySparks.length >= maxSparks) nySparks.shift();
      const ang = (Math.PI * 2 * i) / ringCount;
      const spd = 48 + Math.random() * 34;
      nySparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.65 + Math.random() * 0.35,
        maxLife: 1.0,
        size: 3,
        color: "#ffffff",
      });
    }
    playFireworkPop();
  }

  function launchRocket(targetX, targetY) {
    if (!nyCanvas) return;
    const w = nyCanvas.width;
    const h = nyCanvas.height;
    const tx = typeof targetX === "number" ? targetX : w * (0.14 + Math.random() * 0.72);
    const ty = typeof targetY === "number" ? targetY : h * (0.14 + Math.random() * 0.38);
    const sx = tx + (Math.random() - 0.5) * 90;
    const sy = h + 10;
    const dur = 0.52 + Math.random() * 0.25;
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
      trail: [],
    });
  }

  function launchSalvo(count) {
    const n = count || 5;
    for (let i = 0; i < n; i++) {
      const tid = setTimeout(() => {
        nySalvoTimeouts.delete(tid);
        if (nyOpen && nyStage === "finale" && !document.hidden) launchRocket();
      }, i * 130);
      nySalvoTimeouts.add(tid);
    }
  }

  function resizeNyCanvas() {
    if (!nyCanvas) return;
    nyCanvas.width = window.innerWidth;
    nyCanvas.height = window.innerHeight;
    if (nyStars.length === 0) initNyStars(nyCanvas.width, nyCanvas.height);
  }

  function drawNyCanvas(now) {
    if (!nyOpen || !nyCtx || !nyCanvas || document.hidden) {
      nyRaf = null;
      return;
    }
    nyRaf = requestAnimationFrame(drawNyCanvas);

    const dt = Math.min(0.05, Math.max(0.001, (now - nyLastTs) / 1000));
    nyLastTs = now;
    const w = nyCanvas.width;
    const h = nyCanvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;

    // Trail fade
    nyCtx.fillStyle = nyStage === "countdown" ? "rgba(11, 12, 22, 0.34)" : "rgba(11, 12, 22, 0.22)";
    nyCtx.fillRect(0, 0, w, h);

    // Accelerating starfield
    const starBoost = nyStage === "countdown" ? 1 + (11 - Math.max(1, nyCountVal)) * 0.32 : 0.45;
    const maxDist = Math.hypot(cx, cy) + 20;
    for (let i = 0; i < nyStars.length; i++) {
      const s = nyStars[i];
      if (!prefersReduced()) {
        s.dist += s.speed * starBoost * dt;
        if (s.dist > maxDist) {
          s.dist = 10 + Math.random() * 45;
          s.angle = Math.random() * Math.PI * 2;
        }
      }
      const px = Math.round(cx + Math.cos(s.angle) * s.dist);
      const py = Math.round(cy + Math.sin(s.angle) * s.dist);
      const a = Math.min(0.85, s.dist / (maxDist * 0.45));
      nyCtx.globalAlpha = a * (nyStage === "finale" ? 0.45 : 0.78);
      nyCtx.fillStyle = s.color;
      nyCtx.fillRect(px, py, s.size, s.size);
    }
    nyCtx.globalAlpha = 1;

    // Stage 1: Pulsing concentric pixel rings
    if (nyStage === "countdown" && !prefersReduced()) {
      nyPulseRing = Math.max(0, nyPulseRing - dt * 1.45);
      const baseR = Math.min(w, h) * 0.16;
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const rad = baseR + rIdx * 42 + (1 - nyPulseRing) * 95;
        nyCtx.strokeStyle = rIdx === 0 ? "rgba(245, 194, 231, 0.38)" : rIdx === 1 ? "rgba(198, 160, 246, 0.24)" : "rgba(139, 213, 202, 0.16)";
        nyCtx.lineWidth = 2;
        nyCtx.setLineDash([6, 6]);
        nyCtx.beginPath();
        nyCtx.arc(cx, cy, rad, 0, Math.PI * 2);
        nyCtx.stroke();
      }
      nyCtx.setLineDash([]);
    }

    // Rockets
    for (let i = nyRockets.length - 1; i >= 0; i--) {
      const r = nyRockets[i];
      r.t += dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.trail.push({ x: r.x, y: r.y, a: 1 });
      if (r.trail.length > 9) r.trail.shift();

      for (let k = 0; k < r.trail.length; k++) {
        const tr = r.trail[k];
        nyCtx.globalAlpha = (k / r.trail.length) * 0.75;
        nyCtx.fillStyle = r.color;
        nyCtx.fillRect(Math.round(tr.x), Math.round(tr.y), 3, 3);
      }
      nyCtx.globalAlpha = 1;
      nyCtx.fillStyle = "#ffffff";
      nyCtx.fillRect(Math.round(r.x) - 1, Math.round(r.y) - 1, 4, 4);

      if (r.t >= r.dur) {
        burstFirework(r.tx, r.ty, r.color);
        nyRockets.splice(i, 1);
      }
    }

    // Sparks
    for (let i = nySparks.length - 1; i >= 0; i--) {
      const sp = nySparks[i];
      sp.life -= dt;
      if (sp.life <= 0) {
        nySparks.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.985;
      sp.vy = sp.vy * 0.985 + 115 * dt;
      const frac = Math.max(0, sp.life / sp.maxLife);
      nyCtx.globalAlpha = frac;
      nyCtx.fillStyle = sp.color;
      nyCtx.fillRect(Math.round(sp.x / 2) * 2, Math.round(sp.y / 2) * 2, sp.size, sp.size);
    }
    nyCtx.globalAlpha = 1;
  }

  function ensureNyOverlay() {
    if (nyOverlay) return nyOverlay;
    nyOverlay = document.createElement("div");
    nyOverlay.id = "ny-egg-overlay";
    nyOverlay.className = "ny-egg-overlay";
    nyOverlay.setAttribute("role", "dialog");
    nyOverlay.setAttribute("aria-modal", "true");
    nyOverlay.setAttribute("aria-label", "New Year Countdown and Pixel Fireworks");
    nyOverlay.setAttribute("aria-hidden", "true");
    nyOverlay.inert = true;

    nyOverlay.innerHTML = `
      <canvas id="ny-canvas" class="ny-canvas" aria-hidden="true"></canvas>
      <div class="ny-top-controls">
        <button type="button" class="ny-ctrl-btn" id="ny-mute-btn" data-ny-mute>🔊 音效开</button>
        <button type="button" class="ny-ctrl-btn" id="ny-close-top" data-ny-close>✕ [Esc]</button>
      </div>
      <div class="ny-stage-wrap" id="ny-stage-wrap">
        <div class="ny-countdown-stage" id="ny-countdown-stage">
          <div class="ny-cd-kicker" id="ny-cd-kicker">BEIJING TIME · ORBITAL WARP</div>
          <div class="ny-cd-num" id="ny-cd-num">10</div>
          <div class="ny-cd-sub" id="ny-cd-sub">正在接近跨年零点……</div>
          <button type="button" class="ny-skip-btn" id="ny-skip-btn" data-ny-skip>⏭ 直接跃迁至 00:00</button>
        </div>

        <div class="ny-finale-card" id="ny-finale-card" hidden>
          <div class="ny-finale-hero">
            <img class="ny-miu-sprite" id="ny-miu-sprite" src="${rel("assets/img/miu/miu_breach.png?v=36")}" alt="Miu-3250 New Year" width="64" height="96">
            <div class="ny-finale-titles">
              <div class="ny-finale-kicker">ORBITAL STATION · BEIJING 00:00:00</div>
              <h2 class="ny-finale-heading" id="ny-finale-heading">✦ HAPPY NEW YEAR 2027 ✦</h2>
              <pre class="ny-kitty-ascii" aria-hidden="true"> /\\_/\\  ( ^.^ )  &gt; ^ &lt;   ✦ 2027 VOYAGER UNLOCKED</pre>
            </div>
          </div>
          <p class="ny-finale-tip" id="ny-finale-tip">点击屏幕空白夜空即可在指尖绽放像素烟花 ✨</p>
          <div class="ny-fortune-box" id="ny-fortune-box" hidden>
            <div class="ny-fortune-rank" id="ny-fortune-rank"></div>
            <div class="ny-fortune-text" id="ny-fortune-text"></div>
          </div>
          <div class="ny-finale-actions">
            <button type="button" class="ny-btn ny-btn-gold" id="ny-fortune-btn" data-ny-fortune>🎋 抽取 2027 轨道签</button>
            <button type="button" class="ny-btn ny-btn-pink" id="ny-salvo-btn" data-ny-salvo>🎆 放一波烟花</button>
            <button type="button" class="ny-btn ny-btn-ghost" id="ny-exit-btn" data-ny-close>返回空间站 [Esc]</button>
          </div>
        </div>
      </div>
    `;

    nyOverlay.addEventListener("click", (e) => {
      const target = e.target;
      if (target.closest && target.closest("[data-ny-close]")) {
        e.stopPropagation();
        closeNewYearShow();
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
        enterNyFinale();
        return;
      }
      if (target.closest && target.closest("[data-ny-fortune]")) {
        e.stopPropagation();
        drawFortuneSlip();
        return;
      }
      if (target.closest && target.closest("[data-ny-salvo]")) {
        e.stopPropagation();
        launchSalvo(5);
        return;
      }
      // Click anywhere on the sky in Stage 2 -> launch custom firework at pointer!
      if (nyStage === "finale" && !(target.closest && target.closest(".ny-finale-card, .ny-top-controls"))) {
        burstFirework(e.clientX, e.clientY);
      }
    });

    document.body.appendChild(nyOverlay);
    nyCanvas = nyOverlay.querySelector("#ny-canvas");
    nyCtx = nyCanvas ? nyCanvas.getContext("2d") : null;
    return nyOverlay;
  }

  function renderNyLabels() {
    if (!nyOverlay) return;
    const muteBtn = nyOverlay.querySelector("#ny-mute-btn");
    if (muteBtn) {
      muteBtn.textContent = nyMuted ? t("🔇 静音", "🔇 Muted") : t("🔊 音效开", "🔊 Sound ON");
    }
    const cdKicker = nyOverlay.querySelector("#ny-cd-kicker");
    if (cdKicker) {
      cdKicker.textContent = t(
        `BEIJING TIME · 即将跃迁至 ${nyTargetYear}`,
        `BEIJING TIME · APPROACHING ${nyTargetYear}`
      );
    }
    const cdSub = nyOverlay.querySelector("#ny-cd-sub");
    if (cdSub) {
      cdSub.textContent = t(
        `全息星轨加速中 — 距离 ${nyTargetYear} 仅剩 ${nyCountVal} 秒`,
        `Orbital starfield accelerating — ${nyCountVal}s until ${nyTargetYear}`
      );
    }
    const skipBtn = nyOverlay.querySelector("#ny-skip-btn");
    if (skipBtn) skipBtn.textContent = t("⏭ 直接跃迁至 00:00", "⏭ Jump Straight to 00:00");

    const heading = nyOverlay.querySelector("#ny-finale-heading");
    if (heading) heading.textContent = `✦ HAPPY NEW YEAR ${nyTargetYear} ✦`;

    const kitty = nyOverlay.querySelector(".ny-kitty-ascii");
    if (kitty) kitty.textContent = ` /\\_/\\  ( ^.^ )  > ^ <   ✦ ${nyTargetYear} VOYAGER UNLOCKED`;

    const tip = nyOverlay.querySelector("#ny-finale-tip");
    if (tip) {
      tip.textContent = t(
        "点击屏幕空白夜空即可在指尖绽放像素烟花 ✨ · 纪念章已同步至 ORBITAL PASS",
        "Tap anywhere on the night sky to burst custom pixel fireworks ✨ · Badge stamped on ORBITAL PASS"
      );
    }

    const fBtn = nyOverlay.querySelector("#ny-fortune-btn");
    if (fBtn) fBtn.textContent = t(`🎋 抽取 ${nyTargetYear} 轨道签`, `🎋 Draw ${nyTargetYear} Fortune`);
    const sBtn = nyOverlay.querySelector("#ny-salvo-btn");
    if (sBtn) sBtn.textContent = t("🎆 放一波烟花", "🎆 Launch Salvo");
    const eBtn = nyOverlay.querySelector("#ny-exit-btn");
    if (eBtn) eBtn.textContent = t("返回空间站 [Esc]", "Back to Station [Esc]");

    if (nyFortuneIdx >= 0) renderFortuneBox(nyFortuneIdx);
  }

  function renderFortuneBox(idx) {
    if (!nyOverlay) return;
    const box = nyOverlay.querySelector("#ny-fortune-box");
    const rankEl = nyOverlay.querySelector("#ny-fortune-rank");
    const textEl = nyOverlay.querySelector("#ny-fortune-text");
    const item = FORTUNES[idx];
    if (!box || !item) return;
    box.hidden = false;
    if (rankEl) rankEl.textContent = isEn() ? item.rankEn : item.rankZh;
    if (textEl) textEl.textContent = isEn() ? item.textEn : item.textZh;
  }

  function drawFortuneSlip() {
    let next = Math.floor(Math.random() * FORTUNES.length);
    if (next === nyFortuneIdx) next = (next + 1) % FORTUNES.length;
    nyFortuneIdx = next;
    renderFortuneBox(nyFortuneIdx);
    launchSalvo(2);
  }

  function clearNyTimers() {
    if (nyCountTimer) {
      clearInterval(nyCountTimer);
      nyCountTimer = null;
    }
    if (nySalvoTimer) {
      clearInterval(nySalvoTimer);
      nySalvoTimer = null;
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

  function enterNyFinale() {
    if (!nyOpen || !nyOverlay) return;
    if (nyCountTimer) {
      clearInterval(nyCountTimer);
      nyCountTimer = null;
    }
    nyStage = "finale";
    const cdStage = nyOverlay.querySelector("#ny-countdown-stage");
    const finCard = nyOverlay.querySelector("#ny-finale-card");
    if (cdStage) cdStage.hidden = true;
    if (finCard) finCard.hidden = false;
    renderNyLabels();

    // Unlock ORBITAL PASS New Year Voyager badge!
    storageSet(KEY_VOYAGER, "1");
    storageSet(KEY_VOYAGER_YEAR, String(nyTargetYear));
    window.dispatchEvent(new CustomEvent("cxesty:ny-voyager", { detail: { year: nyTargetYear } }));

    playNyFanfare();
    if (!prefersReduced()) {
      launchSalvo(6);
      if (nySalvoTimer) clearInterval(nySalvoTimer);
      nySalvoTimer = setInterval(() => {
        if (!nyOpen || nyStage !== "finale" || document.hidden) return;
        launchRocket();
        if (Math.random() < 0.45) {
          const tid = setTimeout(() => {
            nySalvoTimeouts.delete(tid);
            if (nyOpen && nyStage === "finale" && !document.hidden) launchRocket();
          }, 240);
          nySalvoTimeouts.add(tid);
        }
      }, 1050);
    }
  }

  function launchNewYearShow(fromUserGesture, startSeconds) {
    ensureNyOverlay();
    if (pickerOpen) closePicker();
    clearNyTimers();

    nyTargetYear = getTargetNewYear();
    nyCountVal = Math.max(1, Math.min(10, Number(startSeconds) || 10));
    nyStage = "countdown";
    nyFortuneIdx = -1;
    nyMuted = !fromUserGesture; // Never trigger unsolicited audio on auto midnight trigger
    nyRockets = [];
    nySparks = [];
    nyPulseRing = 1;
    nyPrevFocus = document.activeElement;
    nyOpen = true;

    const cdStage = nyOverlay.querySelector("#ny-countdown-stage");
    const finCard = nyOverlay.querySelector("#ny-finale-card");
    const fBox = nyOverlay.querySelector("#ny-fortune-box");
    const numEl = nyOverlay.querySelector("#ny-cd-num");
    if (cdStage) cdStage.hidden = false;
    if (finCard) finCard.hidden = true;
    if (fBox) fBox.hidden = true;
    if (numEl) numEl.textContent = String(nyCountVal);

    renderNyLabels();
    resizeNyCanvas();
    initNyStars(nyCanvas.width, nyCanvas.height);

    nyOverlay.inert = false;
    nyOverlay.setAttribute("aria-hidden", "false");
    nyOverlay.classList.add("open");
    document.documentElement.classList.add("ny-egg-open");
    stopAmbientLoop(true);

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
        enterNyFinale();
        return;
      }
      nyPulseRing = 1;
      if (numEl) {
        numEl.textContent = String(nyCountVal);
        numEl.classList.remove("is-tick");
        void numEl.offsetWidth;
        numEl.classList.add("is-tick");
      }
      renderNyLabels();
      if (!document.hidden) playNyTick(nyCountVal);
    }, 1000);

    const closeBtn = nyOverlay.querySelector("#ny-skip-btn");
    if (closeBtn) {
      requestAnimationFrame(() => {
        try {
          closeBtn.focus({ preventScroll: true });
        } catch (_) {}
      });
    }
  }

  function closeNewYearShow() {
    if (!nyOpen || !nyOverlay) return;
    nyOpen = false;
    clearNyTimers();
    closeAudioCtx();
    nyRockets = [];
    nySparks = [];
    if (nyCtx && nyCanvas) nyCtx.clearRect(0, 0, nyCanvas.width, nyCanvas.height);
    nyOverlay.classList.remove("open");
    nyOverlay.setAttribute("aria-hidden", "true");
    nyOverlay.inert = true;
    document.documentElement.classList.remove("ny-egg-open");
    syncAmbientLoop();
    if (nyPrevFocus && typeof nyPrevFocus.focus === "function" && document.contains(nyPrevFocus)) {
      try {
        nyPrevFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    nyPrevFocus = null;
  }

  /* ------------------------------------------------------------------------
     7. Capture-Phase Escape / Ctrl+K Isolation & Live Midnight Monitor
     ------------------------------------------------------------------------ */
  document.addEventListener(
    "keydown",
    (e) => {
      if (nyOpen) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopImmediatePropagation();
          closeNewYearShow();
        }
        return;
      }
      if (pickerOpen) {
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

  // Pause/resume ambient & NY canvases cleanly on visibilitychange (0 rAF callbacks while hidden)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAmbientLoop(false);
      if (nyRaf !== null) {
        cancelAnimationFrame(nyRaf);
        nyRaf = null;
      }
    } else {
      syncAmbientLoop();
      if (nyOpen && nyRaf === null && nyCtx && nyCanvas) {
        nyLastTs = performance.now();
        nyRaf = requestAnimationFrame(drawNyCanvas);
      }
    }
  });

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
