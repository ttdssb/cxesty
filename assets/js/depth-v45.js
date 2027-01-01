/* ==========================================================================
   CXESTY ON TOP — v45 Spatial Depth & Visual Hierarchy Interactive Engine
   - Cursor-tracking Spotlight Border/Surface Glow (--mx, --my, --spot-o)
   - Damped 3D Micro-Tilt (±2.2deg fine pointer desktop only, touch/reduced-motion safe)
   - Authentic 4-Mode PerfLite-RS Live Mini-HUD (Ledger / Spec / Orbital / Island)
     with automatic IntersectionObserver & tab-visibility pause
   - Gentle GPU Scroll Parallax + Safe Stagger Reveal (1.2s failsafe)
   - Ultra-Slim Left-Edge Pixel Deck Rail (wide desktop >= 1380px)
   - Full Bilingual (ZH/EN) + PJAX (cxesty:page-ready) safe
   ========================================================================== */
(function () {
  "use strict";

  const root = document.documentElement;
  const finePointerMq = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isEn = () => Boolean(window.CxestyI18n && window.CxestyI18n.isEn());

  /* ------------------------------------------------------------------------
     1. Ensure v45 Depth & Whole-Site v48 Atelier Classes + Page Classification
     ------------------------------------------------------------------------ */
  function isHomePage() {
    return Boolean(document.getElementById("hero") && document.getElementById("projects"));
  }

  function getArticleBodyEl() {
    const direct = document.querySelector(".article-body");
    if (direct) return direct;
    const prose = document.querySelector("article.article-card .prose");
    if (!prose) return null;
    const path = (location.pathname || "").replace(/index\.html$/, "");
    if (document.querySelector("nav.post-nav") || /\/posts\/[^/]+\/?$/.test(path)) {
      return prose;
    }
    return null;
  }

  function detectAtPage() {
    if (isHomePage()) return "home";
    if (getArticleBodyEl()) return "article";
    return "subpage";
  }

  function ensureDepthClasses() {
    root.classList.add("v45-depth", "v45-materials", "v45-stage", "v45-rhythm", "v45-motion", "v48-atelier");
    if (document.body) {
      document.body.dataset.atPage = detectAtPage();
    }
    if (reducedMotionMq.matches) {
      root.style.setProperty("--v45-bg-py", "0px");
      root.style.setProperty("--v45-glow-py", "0px");
      root.style.setProperty("--v45-bh-py", "0px");
      resetAllTilts();
    }
  }

  function syncTermMoreLabel() {
    const btn = document.getElementById("btn-term-more");
    const panel = document.getElementById("term-more-panel");
    if (!btn) return;
    const expanded = Boolean(panel && !panel.hidden);
    btn.setAttribute("aria-expanded", expanded ? "true" : "false");
    btn.classList.toggle("is-open", expanded);
    if (isEn()) {
      btn.textContent = expanded ? "−Less" : "+More";
    } else {
      btn.textContent = expanded ? "−收起" : "+更多";
    }
  }

  function mountTermMoreToggle() {
    const btn = document.getElementById("btn-term-more");
    const panel = document.getElementById("term-more-panel");
    if (!btn || !panel) return;
    if (!btn.dataset.atMoreBound) {
      btn.dataset.atMoreBound = "1";
      btn.addEventListener("click", () => {
        panel.hidden = !panel.hidden;
        syncTermMoreLabel();
      });
    }
    syncTermMoreLabel();
  }

  /* ------------------------------------------------------------------------
     2. Bilingual Sync for v45 Markup Extensions
     ------------------------------------------------------------------------ */
  const origZhMap = new WeakMap();

  function syncV45I18n() {
    const en = isEn();
    document.querySelectorAll("[data-v45-en]").forEach((el) => {
      if (!origZhMap.has(el)) origZhMap.set(el, el.textContent);
      el.textContent = en ? el.getAttribute("data-v45-en") : origZhMap.get(el);
    });
    const kittyBtn = hudStageEl && hudStageEl.querySelector("[data-pf-pet-kitty]");
    if (kittyBtn) {
      kittyBtn.title = en ? "Click to pet the kitty (=^･ω･^=)" : "点我摸摸小猫 (=^･ω･^=)";
    }
    const togBtn = hudStageEl && hudStageEl.querySelector("[data-pf-isl-toggle]");
    if (togBtn) {
      togBtn.title = en ? "Expand/collapse island details" : "展开/收起灵动岛详情";
    }
    syncTermMoreLabel();
    syncProjectSpotlight();
    renderHudDom();
    syncMiniDemosI18n();
  }

  /* ------------------------------------------------------------------------
     3. Spotlight Cursor Tracking + Damped 3D Micro-Tilt (Fine Pointer Desktop)
     ------------------------------------------------------------------------ */
  const SPOTLIGHT_SEL = [
    ".hero-card",
    ".terminal-window",
    ".project-card",
    ".proj-spotlight",
    ".pulse-card",
    ".glass-panel",
    ".cinema-frame",
    ".post-item",
  ].join(",");

  const TILT_SEL = ".hero-card, .terminal-window, .post-featured-card";
  const tiltStates = new Map();
  let tiltRaf = 0;

  function resetAllTilts() {
    tiltStates.forEach((st, el) => {
      st.tx = 0;
      st.ty = 0;
      st.cx = 0;
      st.cy = 0;
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    });
  }

  function stepTilts() {
    let active = false;
    tiltStates.forEach((st, el) => {
      if (!el.isConnected) {
        tiltStates.delete(el);
        return;
      }
      st.cx += (st.tx - st.cx) * 0.12;
      st.cy += (st.ty - st.cy) * 0.12;
      if (Math.abs(st.tx - st.cx) > 0.015 || Math.abs(st.ty - st.cy) > 0.015) {
        active = true;
      } else {
        st.cx = st.tx;
        st.cy = st.ty;
      }
      el.style.setProperty("--rx", st.cx.toFixed(3) + "deg");
      el.style.setProperty("--ry", st.cy.toFixed(3) + "deg");
    });
    if (active) {
      tiltRaf = requestAnimationFrame(stepTilts);
    } else {
      tiltRaf = 0;
    }
  }

  function kickTiltLoop() {
    if (!tiltRaf) tiltRaf = requestAnimationFrame(stepTilts);
  }

  function bindMaterialInteractions() {
    if (!finePointerMq.matches) return;
    const cards = document.querySelectorAll(SPOTLIGHT_SEL);
    cards.forEach((card) => {
      if (card.dataset.v45SpotBound) return;
      card.dataset.v45SpotBound = "1";
      const isTilt = !root.classList.contains("v48-atelier") && card.matches(TILT_SEL);
      if (isTilt) {
        card.classList.add("v45-tilt-ready");
        if (!tiltStates.has(card)) {
          tiltStates.set(card, { cx: 0, cy: 0, tx: 0, ty: 0 });
        }
      }

      card.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mx", x.toFixed(1) + "px");
        card.style.setProperty("--my", y.toFixed(1) + "px");
        card.style.setProperty("--spot-o", "1");

        if (isTilt && !reducedMotionMq.matches) {
          const st = tiltStates.get(card);
          if (!st) return;
          const inputFocused = card.classList.contains("terminal-window") && card.contains(document.activeElement) && document.activeElement.tagName === "INPUT";
          if (inputFocused) {
            st.tx = 0;
            st.ty = 0;
          } else {
            const maxDeg = card.classList.contains("terminal-window") ? 1.55 : 2.15;
            const nx = (x / rect.width - 0.5) * 2;
            const ny = (y / rect.height - 0.5) * 2;
            st.tx = Math.max(-maxDeg, Math.min(maxDeg, -ny * maxDeg));
            st.ty = Math.max(-maxDeg, Math.min(maxDeg, nx * maxDeg));
          }
          kickTiltLoop();
        }
      });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--spot-o", "0");
        if (isTilt) {
          const st = tiltStates.get(card);
          if (st) {
            st.tx = 0;
            st.ty = 0;
            kickTiltLoop();
          }
        }
      });
    });

    const termInput = document.getElementById("term-input");
    if (termInput && !termInput.dataset.v45TiltGuard) {
      termInput.dataset.v45TiltGuard = "1";
      termInput.addEventListener("focus", () => {
        const tw = termInput.closest(".terminal-window");
        const st = tw && tiltStates.get(tw);
        if (st) {
          st.tx = 0;
          st.ty = 0;
          kickTiltLoop();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Authentic 4-Mode PerfLite-RS Mini-HUD (Ledger / Spec / Orbital / Island)
        Auto-pauses offscreen via IntersectionObserver + document.hidden
     ------------------------------------------------------------------------ */
  let hudStageEl = null;
  let hudVisible = false;
  let hudIo = null;
  let hudTimer = 0;
  let hudMode = "ledger";
  let procSortBy = "cpu";
  let orbCrtOn = true;
  let islandExpanded = false;
  let kittyHearts = 0;
  let kittyPetTicks = 0;
  let kittyPetTimer = 0;

  const MODE_CODES = {
    ledger: "L · LEDGER",
    spec: "K · SPEC",
    orbital: "B · ORBITAL",
    island: "F · ISLAND",
  };

  function seedHist(base, amp, len, phase) {
    const arr = [];
    for (let i = 0; i < len; i++) {
      arr.push(clamp(Math.round(base + Math.sin(i * 0.28 + phase) * amp + Math.cos(i * 0.13) * (amp * 0.5)), 8, 92));
    }
    return arr;
  }

  const sim = {
    tick: 0,
    uptimeSec: 4 * 3600 + 12 * 60 + 8,
    cpu: 24,
    pGhz: 4.65,
    eGhz: 3.4,
    pAvg: 31,
    eAvg: 14,
    cpuTemp: 54,
    ctxK: 48,
    irqK: 19,
    gpu: 36,
    gpuTemp: 58,
    gpuPower: 32,
    vramUsed: 3.8,
    vramTotal: 8.0,
    igpu: 4,
    ramPct: 45,
    ramUsed: 14.4,
    ramStby: 6.2,
    ramMod: 1.2,
    ramTotal: 32.0,
    swapUsed: 0.4,
    netDownM: 1.4,
    netUpK: 280,
    pingMs: 14,
    ssdMbps: 184,
    procsCount: 218,
    threadsCount: 3412,
    threads: new Array(32).fill(0).map((_, i) => (i < 16 ? 26 + ((i * 7) % 24) : 10 + ((i * 5) % 16))),
    cpuHist: seedHist(26, 9, 44, 0.2),
    gpuHist: seedHist(35, 10, 44, 1.5),
    ramHist: seedHist(45, 2.5, 44, 0.9),
    procs: [
      { name: "Code.exe", cpu: 8.4, mem: 2.14, gpu: 6 },
      { name: "chrome.exe", cpu: 6.2, mem: 3.48, gpu: 14 },
      { name: "rust-analyzer.exe", cpu: 4.9, mem: 1.62, gpu: 0 },
      { name: "perflite-rs.exe", cpu: 0.4, mem: 0.04, gpu: 1 },
    ],
  };

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function fmtUptime(sec) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (n) => (n < 10 ? "0" + n : String(n));
    return pad(h) + ":" + pad(m) + ":" + pad(s);
  }

  function getHudPalette() {
    const isLatte = root.getAttribute("data-mode") === "latte";
    return isLatte
      ? {
          isDark: false,
          rule: "#bcc0cc",
          track: "#ccd0da",
          pink: "#ea76cb",
          mauve: "#8839ef",
          teal: "#179299",
          peach: "#fe640b",
          red: "#d20f39",
        }
      : {
          isDark: true,
          rule: "#494d64",
          track: "#363a4f",
          pink: "#f5c2e7",
          mauve: "#c6a0f6",
          teal: "#8bd5ca",
          peach: "#f5a97f",
          red: "#ed8796",
        };
  }

  function buildThreadStrips() {
    if (!hudStageEl) return;
    hudStageEl.querySelectorAll("[data-pf-threads]").forEach((strip) => {
      if (strip.children.length === 32) return;
      const key = strip.getAttribute("data-pf-threads") || "ledger";
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 32; i++) {
        const bar = document.createElement("div");
        bar.className = "pf-th-bar " + (i < 16 ? "is-p" : "is-e");
        bar.dataset.thIdx = String(i);
        bar.dataset.thGroup = key;
        const fill = document.createElement("i");
        fill.className = "pf-th-fill";
        fill.style.height = sim.threads[i] + "%";
        bar.appendChild(fill);
        frag.appendChild(bar);
      }
      strip.appendChild(frag);
    });
    hudStageEl.querySelectorAll("[data-pf-orb-pbars], [data-pf-orb-ebars]").forEach((grid) => {
      if (grid.children.length === 8) return;
      const isP = grid.hasAttribute("data-pf-orb-pbars");
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 8; i++) {
        const b = document.createElement("div");
        b.className = "pf-orb-bar " + (isP ? "is-p" : "is-e");
        const fill = document.createElement("i");
        fill.style.height = "25%";
        b.appendChild(fill);
        frag.appendChild(b);
      }
      grid.appendChild(frag);
    });
  }

  function stepTelemetry() {
    sim.tick += 1;
    sim.uptimeSec += 1;
    if (kittyPetTicks > 0) kittyPetTicks -= 1;

    const w1 = Math.sin(sim.tick * 0.37) * 9 + Math.cos(sim.tick * 0.17) * 5;
    sim.cpu = Math.round(clamp(25 + w1 + (Math.random() - 0.5) * 7, 11, 74));
    sim.pGhz = Number(clamp(4.15 + (sim.cpu / 100) * 1.15, 3.8, 5.2).toFixed(2));
    sim.eGhz = Number(clamp(3.05 + (sim.cpu / 100) * 0.85, 2.8, 3.9).toFixed(2));
    sim.cpuTemp = Math.round(clamp(48 + sim.cpu * 0.26, 45, 76));
    sim.ctxK = Math.round(38 + sim.cpu * 0.46 + (Math.random() - 0.5) * 6);
    sim.irqK = Math.round(14 + sim.cpu * 0.22 + (Math.random() - 0.5) * 3);

    sim.gpu = Math.round(clamp(34 + Math.cos(sim.tick * 0.29) * 12 + (Math.random() - 0.5) * 6, 12, 78));
    sim.gpuTemp = Math.round(clamp(50 + sim.gpu * 0.22, 47, 74));
    sim.gpuPower = Math.round(20 + sim.gpu * 0.42);
    sim.vramUsed = Number(clamp(3.4 + (sim.gpu / 100) * 1.2, 2.8, 5.4).toFixed(1));
    sim.igpu = Math.round(clamp(3 + Math.sin(sim.tick * 0.4) * 3 + Math.random() * 2, 1, 14));

    sim.ramUsed = Number(clamp(14.1 + Math.sin(sim.tick * 0.09) * 0.7, 13.0, 15.8).toFixed(1));
    sim.ramPct = Math.round((sim.ramUsed / sim.ramTotal) * 100);
    sim.ramStby = Number(clamp(6.1 + Math.cos(sim.tick * 0.08) * 0.4, 5.2, 7.2).toFixed(1));
    sim.netDownM = Number(clamp(1.2 + Math.abs(Math.sin(sim.tick * 0.44)) * 2.4, 0.2, 4.8).toFixed(1));
    sim.netUpK = Math.round(140 + Math.abs(Math.cos(sim.tick * 0.38)) * 310);
    sim.pingMs = Math.round(clamp(13 + Math.sin(sim.tick * 0.3) * 3 + (Math.random() - 0.5) * 2, 9, 24));
    sim.ssdMbps = Math.round(90 + Math.abs(Math.sin(sim.tick * 0.5)) * 210);

    let pSum = 0;
    let eSum = 0;
    for (let i = 0; i < 32; i++) {
      const isP = i < 16;
      const base = isP ? sim.cpu * 1.25 : sim.cpu * 0.56;
      const spike = i === (sim.tick % 6) ? 28 : 0;
      const val = Math.round(clamp(base + spike + Math.sin(sim.tick * 0.55 + i * 0.9) * 14 + (Math.random() - 0.5) * 10, 4, 94));
      sim.threads[i] = val;
      if (isP) pSum += val;
      else eSum += val;
    }
    sim.pAvg = Math.round(pSum / 16);
    sim.eAvg = Math.round(eSum / 16);

    sim.procs[0].cpu = Number(clamp(6.2 + Math.sin(sim.tick * 0.4) * 3.8, 2.4, 16.5).toFixed(1));
    sim.procs[1].cpu = Number(clamp(5.1 + Math.cos(sim.tick * 0.33) * 3.1, 1.8, 14.2).toFixed(1));
    sim.procs[1].gpu = Math.round(clamp(11 + Math.sin(sim.tick * 0.27) * 6, 3, 24));
    sim.procs[2].cpu = Number(clamp(4.4 + Math.sin(sim.tick * 0.5 + 1.2) * 4.2, 0.8, 22.8).toFixed(1));
    sim.procs[3].cpu = Number(clamp(0.3 + Math.random() * 0.3, 0.2, 0.7).toFixed(1));

    sim.cpuHist.push(sim.cpu);
    if (sim.cpuHist.length > 44) sim.cpuHist.shift();
    sim.gpuHist.push(sim.gpu);
    if (sim.gpuHist.length > 44) sim.gpuHist.shift();
    sim.ramHist.push(sim.ramPct);
    if (sim.ramHist.length > 44) sim.ramHist.shift();

    renderHudDom();
  }

  function applyTempClass(el, temp) {
    if (!el) return;
    el.classList.toggle("is-warm", temp >= 68 && temp < 80);
    el.classList.toggle("is-hot", temp >= 80);
  }

  function islandMoodLine() {
    const en = isEn();
    if (kittyPetTicks > 0 && kittyHearts > 0) {
      const m = kittyHearts % 4;
      if (m === 1) return en ? "Meow~ Thanks for the pets ♥" : "喵呜~ 谢谢摸头 ♥";
      if (m === 2) return en ? "Purr~ Running silky smooth ♥" : "呼噜呼噜… 运行顺滑 ♥";
      if (m === 3) return en ? "Snuggle! All systems nominal ♥" : "贴贴！状态一切正常 ♥";
      return en ? "Petted " + kittyHearts + " times already ♥" : "已经摸了 " + kittyHearts + " 次啦 ♥";
    }
    if (sim.cpu < 20 && sim.gpu < 25) {
      return en ? "Cozy idle · Cool " + sim.cpuTemp + "°C" : "惬意摸鱼中 · 核心凉爽 " + sim.cpuTemp + "°C";
    }
    return en ? "Cruising smoothly · " + sim.pGhz.toFixed(1) + " GHz" : "轻快运转中 · " + sim.pGhz.toFixed(1) + " GHz";
  }

  function drawSyncedWave() {
    if (!hudStageEl) return;
    const cvs = hudStageEl.querySelector(".pf-ledger-wave");
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;
    const pal = getHudPalette();
    const w = cvs.width;
    const h = cvs.height;

    ctx.clearRect(0, 0, w, h);

    // Single dashed 50% horizontal guide (exact ledger.rs)
    const midY = Math.round(h * 0.5) + 0.5;
    ctx.save();
    ctx.strokeStyle = pal.isDark ? "rgba(73, 77, 100, 0.72)" : "rgba(188, 192, 204, 0.9)";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();
    ctx.restore();

    // 1px bottom baseline
    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h - 0.5);
    ctx.lineTo(w, h - 0.5);
    ctx.stroke();

    const plot = (vals, color, lw, endDot) => {
      const n = vals.length;
      if (n < 2) return;
      const stepX = (w - 6) / (n - 1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.lineJoin = "round";
      ctx.beginPath();
      let lx = 0;
      let ly = 0;
      for (let i = 0; i < n; i++) {
        const x = 1 + i * stepX;
        const y = h - 4 - (clamp(vals[i], 0, 100) / 100) * (h - 9);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        lx = x;
        ly = y;
      }
      ctx.stroke();
      if (endDot) {
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.arc(lx, ly, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    // Layered exactly like ledger.rs: RAM 1.2px -> GPU 1.4px -> CPU 1.8px + glowing dot
    plot(sim.ramHist, pal.teal, 1.2, false);
    plot(sim.gpuHist, pal.mauve, 1.4, false);
    plot(sim.cpuHist, pal.pink, 1.8, true);
  }

  function drawOrbitalHistogram() {
    if (!hudStageEl) return;
    const cvs = hudStageEl.querySelector(".pf-orb-hist");
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;
    const pal = getHudPalette();
    const w = cvs.width;
    const h = cvs.height;

    ctx.clearRect(0, 0, w, h);

    // Dashed 50% center line (exact widgets.rs draw_pixel_block_chart)
    const midY = Math.round(h * 0.5) + 0.5;
    ctx.save();
    ctx.strokeStyle = pal.isDark ? "rgba(73, 77, 100, 0.65)" : "rgba(188, 192, 204, 0.85)";
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();
    ctx.restore();

    const cols = 24;
    const gap = 2;
    const colW = (w - gap * (cols - 1)) / cols;
    const segH = 4;
    const segGap = 2;
    const maxSegs = Math.max(2, Math.floor(h / (segH + segGap)));
    const slice = sim.cpuHist.slice(-cols);

    for (let i = 0; i < cols; i++) {
      const v = slice[i] || 0;
      const active = v > 0.4 ? Math.max(1, Math.round((v / 100) * maxSegs)) : 0;
      const x = Math.round(i * (colW + gap));
      for (let s = 0; s < Math.min(active, maxSegs); s++) {
        const ratio = (s + 1) / maxSegs;
        ctx.fillStyle = ratio > 0.82 ? pal.red : ratio > 0.64 ? pal.peach : ratio > 0.44 ? pal.mauve : pal.pink;
        const y = h - (s + 1) * (segH + segGap) + segGap;
        ctx.fillRect(x, Math.round(y), Math.max(2, Math.floor(colW)), segH);
      }
    }
  }

  function drawIslandSpark() {
    if (!hudStageEl) return;
    const cvs = hudStageEl.querySelector(".pf-isl-spark");
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;
    const pal = getHudPalette();
    const w = cvs.width;
    const h = cvs.height;
    const vals = sim.cpuHist.slice(-20);

    ctx.clearRect(0, 0, w, h);
    if (vals.length < 2) return;
    const step = (w - 2) / (vals.length - 1);

    ctx.beginPath();
    for (let i = 0; i < vals.length; i++) {
      const x = 1 + i * step;
      const y = h - 2 - (vals[i] / 100) * (h - 4);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = pal.pink;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.lineTo(w - 1, h);
    ctx.lineTo(1, h);
    ctx.closePath();
    ctx.fillStyle = pal.isDark ? "rgba(245, 194, 231, 0.22)" : "rgba(234, 118, 203, 0.22)";
    ctx.fill();
  }

  function renderProcRows() {
    const host = hudStageEl && hudStageEl.querySelector("[data-pf-procs]");
    if (!host) return;
    const sorted = sim.procs.slice().sort((a, b) => b[procSortBy] - a[procSortBy]);
    host.innerHTML = sorted
      .map((pr) => {
        const memS = pr.mem >= 1 ? pr.mem.toFixed(2) + "G" : Math.round(pr.mem * 1024) + "M";
        const cCls = procSortBy === "cpu" ? (pr.cpu >= 20 ? "is-pink" : "is-hi") : "";
        const mCls = procSortBy === "mem" ? (pr.mem >= 2 ? "is-pink" : "is-hi") : "";
        const gCls = procSortBy === "gpu" ? (pr.gpu >= 12 ? "is-pink" : "is-hi") : "";
        return (
          `<div class="pf-proc-row">` +
          `<span class="pf-proc-name">${pr.name}</span>` +
          `<span class="pf-proc-col ${cCls}">${pr.cpu.toFixed(1)}%</span>` +
          `<span class="pf-proc-col ${mCls}">${memS}</span>` +
          `<span class="pf-proc-col ${gCls}">${pr.gpu}%</span>` +
          `</div>`
        );
      })
      .join("");
  }

  function renderHudDom() {
    if (!hudStageEl || !hudStageEl.isConnected) return;
    const en = isEn();
    const up = fmtUptime(sim.uptimeSec);
    const vramPct = Math.round((sim.vramUsed / sim.vramTotal) * 100);
    const set = (sel, val) => {
      const el = hudStageEl.querySelector(sel);
      if (el) el.textContent = val;
    };

    set("[data-pf-mode-code]", MODE_CODES[hudMode] || "L · LEDGER");

    // Mode L: Ledger
    set("[data-pf-l-cpu]", sim.cpu + "%");
    set("[data-pf-l-ctemp]", sim.cpuTemp + "°C");
    set("[data-pf-l-clk]", sim.pGhz.toFixed(1) + "/" + sim.eGhz.toFixed(1) + "G");
    set("[data-pf-l-gpu]", sim.gpu + "%");
    set("[data-pf-l-gtemp]", sim.gpuTemp + "°");
    set("[data-pf-l-gpwr]", " · " + sim.gpuPower + "W");
    set("[data-pf-l-vram]", sim.vramUsed.toFixed(1) + "/" + sim.vramTotal.toFixed(0) + "G");
    set("[data-pf-l-ram]", sim.ramPct + "%");
    set("[data-pf-l-stby]", (en ? "Stby " : "缓存 ") + sim.ramStby.toFixed(1) + "G");
    set("[data-pf-l-ramgb]", sim.ramUsed.toFixed(1) + "/" + sim.ramTotal.toFixed(0) + "G");
    set("[data-pf-l-ping]", sim.pingMs + "ms");
    set("[data-pf-l-down]", "↓" + sim.netDownM.toFixed(1) + "M");
    set("[data-pf-l-up]", "↑" + sim.netUpK + "K");
    set("[data-pf-l-pe]", en ? "32T · P " + sim.pAvg + "% · E " + sim.eAvg + "%" : "32T · P均 " + sim.pAvg + "% · E均 " + sim.eAvg + "%");
    set("[data-pf-l-sub2]", "CTX " + sim.ctxK + "k · IRQ " + sim.irqK + "k");
    set("[data-pf-l-pcount]", en ? sim.procsCount + " procs · " + sim.threadsCount + "T" : sim.procsCount + " 进程 · " + sim.threadsCount + "T");
    set("[data-pf-uptime]", up);

    // Mode K: Spec
    set("[data-pf-s-up]", "UP " + up + " · AC");
    set("[data-pf-s-cpu]", sim.cpu + "%");
    set("[data-pf-s-ctemp]", sim.cpuTemp + "°C");
    set("[data-pf-s-clk]", "P " + sim.pGhz.toFixed(2) + " · E " + sim.eGhz.toFixed(2) + "G");
    set("[data-pf-s-pe]", en ? "P avg " + sim.pAvg + "% · E avg " + sim.eAvg + "%" : "P均 " + sim.pAvg + "% · E均 " + sim.eAvg + "%");
    set("[data-pf-s-ctx]", "CTX " + sim.ctxK + "k/s · IRQ " + sim.irqK + "k/s");
    set("[data-pf-s-gpu]", sim.gpu + "%");
    set("[data-pf-s-gtemp]", sim.gpuTemp + "°C");
    set("[data-pf-s-gmeta]", sim.gpuPower + "W · P0 · iGPU " + sim.igpu + "%");
    set("[data-pf-s-vram]", sim.vramUsed.toFixed(1) + " / " + sim.vramTotal.toFixed(1) + " GB (" + vramPct + "%)");
    set("[data-pf-s-ram]", sim.ramPct + "%");
    set("[data-pf-s-ramgb]", sim.ramUsed.toFixed(1) + " / " + sim.ramTotal.toFixed(1) + " GB");
    set("[data-pf-s-ram-l]", en ? "Act " + sim.ramUsed.toFixed(1) + "G · Stby " + sim.ramStby.toFixed(1) + "G" : "活跃 " + sim.ramUsed.toFixed(1) + "G · 缓存 " + sim.ramStby.toFixed(1) + "G");
    set("[data-pf-s-ram-r]", en ? "Mod " + sim.ramMod.toFixed(1) + "G · Swp " + sim.swapUsed.toFixed(1) + "G" : "已修改 " + sim.ramMod.toFixed(1) + "G · 分页 " + sim.swapUsed.toFixed(1) + "G");

    const vbar = hudStageEl.querySelector("[data-pf-s-vbar]");
    if (vbar) vbar.style.width = vramPct + "%";
    const rAct = hudStageEl.querySelector("[data-pf-s-ram-act]");
    const rStby = hudStageEl.querySelector("[data-pf-s-ram-stby]");
    const rMod = hudStageEl.querySelector("[data-pf-s-ram-mod]");
    if (rAct) rAct.style.width = ((sim.ramUsed / sim.ramTotal) * 100).toFixed(1) + "%";
    if (rStby) rStby.style.width = ((sim.ramStby / sim.ramTotal) * 100).toFixed(1) + "%";
    if (rMod) rMod.style.width = ((sim.ramMod / sim.ramTotal) * 100).toFixed(1) + "%";

    // Mode B: Orbital
    const catEl = hudStageEl.querySelector("[data-pf-orb-cat]");
    if (catEl) {
      catEl.textContent = sim.cpuTemp >= 84 ? " /\\_/\\\n( x_x )" : sim.cpu >= 62 ? " /\\_/\\\n( •̀_•́ )" : " /\\_/\\\n( o.o )";
    }
    set("[data-pf-orb-sub]", "UP " + up + " · PROCS " + sim.procsCount + " · THREADS " + sim.threadsCount + " · AC");
    set("[data-pf-orb-thermal]", sim.cpuTemp >= 84 ? "HIGH THERMAL" : sim.cpu >= 62 ? "BOOST ACTIVE" : "THERMAL OK");
    set("[data-pf-orb-cpu-hdr]", "CPU · i9-14900HX [" + sim.cpu + "% · " + sim.cpuTemp.toFixed(1) + "°C]");
    set("[data-pf-orb-cpu-foot]", "P:" + sim.pGhz.toFixed(2) + " E:" + sim.eGhz.toFixed(2) + "G · CTX " + sim.ctxK + "k · IRQ " + sim.irqK + "k");
    set("[data-pf-orb-plbl]", "P-Cores (16T) · avg " + sim.pAvg + "%");
    set("[data-pf-orb-elbl]", "E-Cores (16T) · avg " + sim.eAvg + "%");
    set("[data-pf-orb-gpu-foot]", "GPU " + sim.gpu + "% · " + sim.gpuTemp + "°C · VRAM " + sim.vramUsed.toFixed(1) + "/8G · RAM " + sim.ramPct + "%");

    // Mode F: Island
    set("[data-pf-isl-mood]", islandMoodLine());
    set("[data-pf-isl-cpu]", sim.cpu + "%");
    set("[data-pf-isl-ctemp]", sim.cpuTemp + "°C");
    set("[data-pf-isl-gpu]", sim.gpu + "%");
    set("[data-pf-isl-gtemp]", sim.gpuTemp + "°C");
    set("[data-pf-isl-ram]", sim.ramPct + "%");
    set("[data-pf-isl-net]", "↓" + sim.netDownM.toFixed(1) + "M");
    set("[data-pf-isl-ram-det]", sim.ramUsed.toFixed(1) + " / " + sim.ramTotal.toFixed(1) + " GB (" + sim.ramPct + "%)");
    set("[data-pf-isl-vram-det]", sim.vramUsed.toFixed(1) + " / " + sim.vramTotal.toFixed(1) + " GB · " + sim.gpuPower + "W");
    set("[data-pf-isl-io]", "SSD " + sim.ssdMbps + "M/s · NET ↓" + sim.netDownM.toFixed(1) + "M ↑" + sim.netUpK + "K · " + sim.pingMs + "ms");
    const ir1 = hudStageEl.querySelector("[data-pf-isl-rbar1]");
    const ir2 = hudStageEl.querySelector("[data-pf-isl-rbar2]");
    const ivb = hudStageEl.querySelector("[data-pf-isl-vbar]");
    if (ir1) ir1.style.width = ((sim.ramUsed / sim.ramTotal) * 100).toFixed(1) + "%";
    if (ir2) ir2.style.width = ((sim.ramStby / sim.ramTotal) * 100).toFixed(1) + "%";
    if (ivb) ivb.style.width = vramPct + "%";

    // Temperature highlight classes
    hudStageEl.querySelectorAll("[data-pf-l-ctemp],[data-pf-s-ctemp],[data-pf-isl-ctemp]").forEach((el) => applyTempClass(el, sim.cpuTemp));
    hudStageEl.querySelectorAll("[data-pf-l-gtemp],[data-pf-s-gtemp],[data-pf-isl-gtemp]").forEach((el) => applyTempClass(el, sim.gpuTemp));

    // Update 32-thread flat strips (Ledger + Spec)
    hudStageEl.querySelectorAll("[data-pf-threads]").forEach((strip) => {
      const bars = strip.children;
      for (let i = 0; i < 32 && i < bars.length; i++) {
        const v = sim.threads[i];
        bars[i].classList.toggle("is-hot", v >= 85);
        const fill = bars[i].firstElementChild;
        if (fill) fill.style.height = Math.max(8, v) + "%";
      }
    });

    // Update Orbital 8-bar P-Core & E-Core grids
    const pGrid = hudStageEl.querySelector("[data-pf-orb-pbars]");
    const eGrid = hudStageEl.querySelector("[data-pf-orb-ebars]");
    if (pGrid && eGrid) {
      for (let i = 0; i < 8; i++) {
        const pv = Math.round((sim.threads[i * 2] + sim.threads[i * 2 + 1]) * 0.5);
        const ev = Math.round((sim.threads[16 + i * 2] + sim.threads[17 + i * 2]) * 0.5);
        if (pGrid.children[i]) {
          pGrid.children[i].classList.toggle("is-hot", pv >= 85);
          if (pGrid.children[i].firstElementChild) pGrid.children[i].firstElementChild.style.height = Math.max(10, pv) + "%";
        }
        if (eGrid.children[i]) {
          eGrid.children[i].classList.toggle("is-hot", ev >= 85);
          if (eGrid.children[i].firstElementChild) eGrid.children[i].firstElementChild.style.height = Math.max(10, ev) + "%";
        }
      }
    }

    renderProcRows();
    if (hudMode === "ledger") drawSyncedWave();
    else if (hudMode === "orbital") drawOrbitalHistogram();
    else if (hudMode === "island") drawIslandSpark();
  }

  function syncHudRunning() {
    const hudWrap = hudStageEl && hudStageEl.closest("[data-spot-hud]");
    const hudNotHidden = Boolean(hudStageEl && !hudStageEl.hidden && (!hudWrap || !hudWrap.hidden));
    const shouldRun = Boolean(hudStageEl && hudStageEl.isConnected && hudVisible && hudNotHidden && !document.hidden);
    const liveTag = hudStageEl && hudStageEl.querySelector("[data-pf-sim-state]");

    if (shouldRun) {
      if (liveTag) liveTag.textContent = reducedMotionMq.matches ? "● STATIC" : "● SIM LIVE";
      if (!hudTimer && !reducedMotionMq.matches) {
        hudTimer = setInterval(stepTelemetry, 950);
      }
      renderHudDom();
    } else {
      if (liveTag) liveTag.textContent = "○ PAUSED";
      if (hudTimer) {
        clearInterval(hudTimer);
        hudTimer = 0;
      }
    }
  }

  function setHudMode(mode) {
    if (!hudStageEl || !MODE_CODES[mode]) return;
    hudMode = mode;
    hudStageEl.setAttribute("data-hud-active", mode);
    hudStageEl.querySelectorAll("[data-hud-mode]").forEach((btn) => {
      const on = btn.getAttribute("data-hud-mode") === mode;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    hudStageEl.querySelectorAll("[data-hud-pane]").forEach((pane) => {
      const on = pane.getAttribute("data-hud-pane") === mode;
      pane.classList.toggle("active", on);
      pane.hidden = !on;
    });
    renderHudDom();
  }

  function petHudKitty(btn) {
    kittyHearts += 1;
    kittyPetTicks = 5;
    const moodEl = hudStageEl && hudStageEl.querySelector("[data-pf-isl-mood]");
    if (moodEl) moodEl.textContent = islandMoodLine();

    btn.classList.add("is-petted");
    clearTimeout(kittyPetTimer);
    kittyPetTimer = setTimeout(() => btn.classList.remove("is-petted"), 900);

    const fxHost = btn.querySelector(".pf-kitty-fx");
    if (fxHost && !reducedMotionMq.matches) {
      ["♥", "♥", "✦"].forEach((glyph, idx) => {
        const sp = document.createElement("span");
        sp.className = "pf-kitty-heart";
        sp.textContent = glyph;
        sp.style.setProperty("--kx", ((idx - 1) * 14 + (Math.random() - 0.5) * 6).toFixed(1) + "px");
        fxHost.appendChild(sp);
        setTimeout(() => sp.remove(), 800);
      });
    }
  }

  function mountPerfLiteHud() {
    if (hudIo) {
      hudIo.disconnect();
      hudIo = null;
    }
    hudStageEl = document.querySelector(".perflite-hud-stage");
    if (!hudStageEl) {
      hudVisible = false;
      syncHudRunning();
      return;
    }
    buildThreadStrips();
    if (!hudStageEl.dataset.v45HudBound) {
      hudStageEl.dataset.v45HudBound = "1";
      hudStageEl.addEventListener("click", (e) => {
        const tab = e.target.closest("[data-hud-mode]");
        if (tab) {
          setHudMode(tab.getAttribute("data-hud-mode") || "ledger");
          return;
        }
        const sortBtn = e.target.closest("[data-pf-sort]");
        if (sortBtn) {
          procSortBy = sortBtn.getAttribute("data-pf-sort") || "cpu";
          hudStageEl.querySelectorAll("[data-pf-sort]").forEach((b) => b.classList.toggle("active", b === sortBtn));
          renderProcRows();
          return;
        }
        const crtBtn = e.target.closest("[data-pf-toggle-crt]");
        if (crtBtn) {
          orbCrtOn = !orbCrtOn;
          crtBtn.classList.toggle("is-on", orbCrtOn);
          crtBtn.setAttribute("aria-pressed", orbCrtOn ? "true" : "false");
          crtBtn.textContent = orbCrtOn ? "CRT ON" : "CRT OFF";
          const shell = hudStageEl.querySelector("[data-pf-orb-shell]");
          if (shell) shell.classList.toggle("is-crt-on", orbCrtOn);
          return;
        }
        const islTog = e.target.closest("[data-pf-isl-toggle]");
        if (islTog) {
          islandExpanded = !islandExpanded;
          islTog.textContent = islandExpanded ? "▴" : "▾";
          islTog.setAttribute("aria-expanded", islandExpanded ? "true" : "false");
          const det = hudStageEl.querySelector("[data-pf-isl-details]");
          if (det) det.hidden = !islandExpanded;
          return;
        }
        const kittyBtn = e.target.closest("[data-pf-pet-kitty]");
        if (kittyBtn) {
          petHudKitty(kittyBtn);
        }
      });

      // Live hover tooltip on 32-thread flat strips (exact ledger.rs / spec.rs P-T0..15 / E-T16..31)
      hudStageEl.addEventListener("pointermove", (e) => {
        const bar = e.target.closest(".pf-th-bar");
        if (!bar) return;
        const idx = Number(bar.dataset.thIdx);
        const grp = bar.dataset.thGroup || "ledger";
        const tip = hudStageEl.querySelector(`[data-pf-tip="${grp}"]`);
        if (tip && Number.isFinite(idx)) {
          const prefix = idx < 16 ? "P-T" : "E-T";
          tip.textContent = prefix + idx + ": " + (sim.threads[idx] || 0) + "%";
        }
      });
      hudStageEl.addEventListener("pointerout", (e) => {
        const strip = e.target.closest("[data-pf-threads]");
        if (strip && !strip.contains(e.relatedTarget)) {
          const grp = strip.getAttribute("data-pf-threads") || "ledger";
          const tip = hudStageEl.querySelector(`[data-pf-tip="${grp}"]`);
          if (tip) tip.textContent = "";
        }
      });
    }
    renderHudDom();
    const observeTarget = (hudStageEl && hudStageEl.closest("[data-spot-hud]")) || hudStageEl;
    if ("IntersectionObserver" in window && observeTarget) {
      hudIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            hudVisible = en.isIntersecting;
            syncHudRunning();
            syncMiniDemosRunning();
          });
        },
        { threshold: 0.05 }
      );
      hudIo.observe(observeTarget);
    } else {
      hudVisible = true;
      syncHudRunning();
      syncMiniDemosRunning();
    }
  }

  /* ------------------------------------------------------------------------
     4.2. 3 Interactive Flagship Project Mini-Demos in #proj-spotlight
          (LanBridge / Voice Dictation / Voice Action Router)
     ------------------------------------------------------------------------ */
  const DEMO_PROJECTS = ["perflite-rs", "lan-bridge", "voice-dictation", "voice-action-router"];

  // 4.2a LanBridge Dual-Machine LAN Link Simulator
  let lanStageEl = null;
  let lanMode = "audio";
  let lanTick = 0;
  let lanTimer = 0;
  let lanPingTimer = 0;
  let lanPingUntil = 0;

  const LAN_MODES = {
    audio: {
      baseRtt: 1.8,
      rate: "1.54 Mbps PCM",
      zh: "WASAPI 进程回环 · 48kHz 立体声 · UDP:45800 · 零丢包",
      en: "WASAPI Process Loopback · 48kHz Stereo · UDP:45800 · 0% Loss",
    },
    mic: {
      baseRtt: 1.4,
      rate: "384 kbps Mono",
      zh: "Shared Mode 跨机麦克风 · 降噪门限 -42dB · UDP:45801",
      en: "Shared Mode Mic Bridge · Noise Gate -42dB · UDP:45801",
    },
    drop: {
      baseRtt: 1.1,
      rate: "862 Mbps TCP",
      zh: "TCP:45802 局域网直传 · perflite-rs.exe (4.2 MB) · SHA-256 校验通过",
      en: "TCP:45802 LAN Drop · perflite-rs.exe (4.2 MB) · SHA-256 Verified",
    },
  };

  function renderLanDemo(pingBurst) {
    if (!lanStageEl || !lanStageEl.isConnected) return;
    const en = isEn();
    const spec = LAN_MODES[lanMode] || LAN_MODES.audio;
    const now = Date.now();
    const isPinging = Boolean(pingBurst || now < lanPingUntil);

    const rttJitter = Math.sin(lanTick * 0.45) * 0.25 + Math.cos(lanTick * 0.23) * 0.15;
    const rttVal = isPinging ? 0.9 : clamp(spec.baseRtt + rttJitter, 0.8, 3.2);
    const rttStr = rttVal.toFixed(1) + " ms";

    let lvlL = 0.56;
    let lvlR = 0.48;
    if (lanMode === "audio") {
      lvlL = clamp(0.46 + Math.sin(lanTick * 0.72) * 0.28 + Math.cos(lanTick * 0.31) * 0.14, 0.14, 0.96);
      lvlR = clamp(0.44 + Math.cos(lanTick * 0.66 + 0.5) * 0.28 + Math.sin(lanTick * 0.29) * 0.14, 0.14, 0.94);
    } else if (lanMode === "mic") {
      const voice = Math.max(0, Math.sin(lanTick * 0.55)) * 0.58 + 0.18;
      lvlL = clamp(voice + Math.sin(lanTick * 1.1) * 0.12, 0.12, 0.92);
      lvlR = clamp(voice * 0.92, 0.12, 0.88);
    } else {
      const sweep = ((lanTick * 9) % 100) / 100;
      lvlL = clamp(0.28 + sweep * 0.68, 0.22, 0.98);
      lvlR = clamp(0.62 + Math.sin(lanTick * 0.5) * 0.2, 0.36, 0.9);
    }
    if (isPinging) {
      lvlL = Math.max(lvlL, 0.88);
      lvlR = Math.max(lvlR, 0.84);
    }

    const stEl = lanStageEl.querySelector("[data-lan-status]");
    const rttEl = lanStageEl.querySelector("[data-lan-rtt]");
    const rateEl = lanStageEl.querySelector("[data-lan-rate]");
    const logEl = lanStageEl.querySelector("[data-lan-log]");
    const mL = lanStageEl.querySelector("[data-lan-meter='l']");
    const mR = lanStageEl.querySelector("[data-lan-meter='r']");

    if (stEl) stEl.textContent = isPinging ? "⚡ PING 0.9ms OK" : "● " + rttVal.toFixed(1) + "ms LAN";
    if (rttEl) rttEl.textContent = rttStr;
    if (rateEl) rateEl.textContent = spec.rate;
    if (mL) mL.style.transform = "scaleX(" + lvlL.toFixed(3) + ")";
    if (mR) mR.style.transform = "scaleX(" + lvlR.toFixed(3) + ")";
    if (logEl) {
      if (isPinging) {
        logEl.textContent = en
          ? "LOOPBACK OK · 0.9ms / 1.1ms / 1.0ms · Jitter 0.14ms · 0% Loss"
          : "双机回环通过 · 0.9ms / 1.1ms / 1.0ms · 抖动 0.14ms · 零丢包";
      } else {
        logEl.textContent = en ? spec.en : spec.zh;
      }
    }
  }

  function setLanMode(mode) {
    if (!lanStageEl || !LAN_MODES[mode]) return;
    lanMode = mode;
    lanPingUntil = 0;
    lanStageEl.setAttribute("data-lan-active", mode);
    lanStageEl.querySelectorAll("[data-lan-mode]").forEach((btn) => {
      const on = btn.getAttribute("data-lan-mode") === mode;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    renderLanDemo(false);
  }

  function triggerLanPing() {
    if (!lanStageEl) return;
    lanPingUntil = Date.now() + 2200;
    const linkEl = lanStageEl.querySelector(".at-lan-link");
    if (linkEl) {
      linkEl.classList.remove("is-pinging");
      void linkEl.offsetWidth;
      linkEl.classList.add("is-pinging");
    }
    clearTimeout(lanPingTimer);
    lanPingTimer = setTimeout(() => {
      if (linkEl) linkEl.classList.remove("is-pinging");
      renderLanDemo(false);
    }, 2250);
    renderLanDemo(true);
  }

  function syncLanRunning() {
    const hudWrap = lanStageEl && lanStageEl.closest("[data-spot-hud]");
    const visible = Boolean(lanStageEl && lanStageEl.isConnected && !lanStageEl.hidden && (!hudWrap || !hudWrap.hidden) && hudVisible && !document.hidden);
    const stateEl = lanStageEl && lanStageEl.querySelector("[data-lan-sim-state]");

    if (visible) {
      if (stateEl) stateEl.textContent = reducedMotionMq.matches ? "● STATIC" : "● SIM LIVE";
      if (!lanTimer && !reducedMotionMq.matches) {
        lanTimer = setInterval(() => {
          lanTick += 1;
          renderLanDemo(false);
        }, 380);
      }
      renderLanDemo(false);
    } else {
      if (stateEl) stateEl.textContent = "○ PAUSED";
      if (lanTimer) {
        clearInterval(lanTimer);
        lanTimer = 0;
      }
      clearTimeout(lanPingTimer);
      lanPingTimer = 0;
      lanPingUntil = 0;
      const linkEl = lanStageEl && lanStageEl.querySelector(".at-lan-link");
      if (linkEl) linkEl.classList.remove("is-pinging");
    }
  }

  // 4.2b Voice Dictation Local GPU ASR Live Demo
  let dictStageEl = null;
  let dictIdx = 0;
  let dictCharPos = 0;
  let dictPlaying = false;
  let dictTimer = 0;
  let dictTick = 0;

  const DICT_SAMPLES = [
    {
      zh: "把 PerfLite-RS 的 32 线程负载条改成零拷贝更新，本地 CUDA 离线转写耗时 84ms。",
      en: "Refactor PerfLite-RS 32-thread strips to zero-copy updates — local CUDA ASR in 84ms.",
      ms: "GPU 84ms",
    },
    {
      zh: "使用 WASAPI Process Loopback 隔离回声，Rust 单文件 .exe 在 Win11 稳定低延迟运行。",
      en: "Isolate loopback echo via WASAPI Process Loopback; single Rust .exe runs smoothly on Win11.",
      ms: "GPU 78ms",
    },
    {
      zh: "开启 Silero VAD 自动感应，1.5ms UIA 焦点守卫避免误触，全程 100% 离线零云端。",
      en: "Enable Silero VAD auto-sense with 1.5ms Win32 UIA focus guard — 100% offline, zero cloud.",
      ms: "GPU 91ms",
    },
  ];

  const DICT_IDLE_BARS = [
    0.24, 0.42, 0.64, 0.36, 0.78, 0.54, 0.3, 0.86, 0.58, 0.4, 0.72, 0.92,
    0.62, 0.44, 0.76, 0.48, 0.32, 0.68, 0.52, 0.38, 0.6, 0.34, 0.26, 0.2,
  ];

  function ensureDictBars() {
    if (!dictStageEl) return [];
    const host = dictStageEl.querySelector("[data-dict-bars]");
    if (!host) return [];
    if (host.children.length !== 24) {
      host.innerHTML = "";
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 24; i++) {
        const bar = document.createElement("span");
        bar.className = "at-dict-bar";
        bar.style.transform = "scaleY(" + DICT_IDLE_BARS[i] + ")";
        frag.appendChild(bar);
      }
      host.appendChild(frag);
    }
    return Array.from(host.children);
  }

  function applyDictIdleBars() {
    const bars = ensureDictBars();
    for (let i = 0; i < bars.length; i++) {
      bars[i].style.transform = "scaleY(" + (DICT_IDLE_BARS[i] || 0.3) + ")";
    }
  }

  function stopDictSimulation(completeText) {
    if (dictTimer) {
      clearInterval(dictTimer);
      dictTimer = 0;
    }
    dictPlaying = false;
    if (!dictStageEl || !dictStageEl.isConnected) return;
    dictStageEl.classList.remove("is-recording");
    const playBtn = dictStageEl.querySelector("[data-dict-play]");
    if (playBtn) playBtn.classList.remove("is-active");
    applyDictIdleBars();
    if (completeText) {
      const sample = DICT_SAMPLES[dictIdx % DICT_SAMPLES.length];
      const textEl = dictStageEl.querySelector("[data-dict-text]");
      const latEl = dictStageEl.querySelector("[data-dict-latency]");
      if (textEl) textEl.textContent = isEn() ? sample.en : sample.zh;
      if (latEl) latEl.textContent = sample.ms;
    }
  }

  function startDictSimulation() {
    if (!dictStageEl || !dictStageEl.isConnected) return;
    stopDictSimulation(false);
    dictIdx = (dictIdx + 1) % DICT_SAMPLES.length;
    const sample = DICT_SAMPLES[dictIdx];
    const fullText = isEn() ? sample.en : sample.zh;
    const textEl = dictStageEl.querySelector("[data-dict-text]");
    const latEl = dictStageEl.querySelector("[data-dict-latency]");

    if (reducedMotionMq.matches) {
      if (textEl) textEl.textContent = fullText;
      if (latEl) latEl.textContent = sample.ms;
      applyDictIdleBars();
      return;
    }

    const bars = ensureDictBars();
    dictPlaying = true;
    dictCharPos = 0;
    dictTick = 0;
    dictStageEl.classList.add("is-recording");
    const playBtn = dictStageEl.querySelector("[data-dict-play]");
    if (playBtn) playBtn.classList.add("is-active");
    if (textEl) textEl.textContent = "";
    if (latEl) latEl.textContent = "REC · VAD ON";

    const charsPerStep = isEn() ? 3 : 2;
    dictTimer = setInterval(() => {
      if (!dictStageEl || !dictStageEl.isConnected || dictStageEl.hidden || !hudVisible || document.hidden) {
        stopDictSimulation(true);
        return;
      }
      dictTick += 1;
      dictCharPos = Math.min(fullText.length, dictCharPos + charsPerStep);
      if (textEl) textEl.textContent = fullText.slice(0, dictCharPos);

      for (let i = 0; i < bars.length; i++) {
        const env = Math.sin(((i + 0.5) / bars.length) * Math.PI);
        const wave = 0.22 + env * (0.45 + 0.35 * Math.abs(Math.sin(dictTick * 0.65 + i * 0.52)));
        bars[i].style.transform = "scaleY(" + clamp(wave, 0.16, 1).toFixed(3) + ")";
      }

      if (dictCharPos >= fullText.length) {
        stopDictSimulation(true);
      }
    }, 85);
  }

  // 4.2c Voice Action Router 3-Stage Local Pipeline
  let routerStageEl = null;
  let routerIdx = 0;
  let routerTimers = [];

  const ROUTER_PRESETS = [
    {
      asrZh: '"切到 Latte 亮色" · Fun-ASR 4ms',
      asrEn: '"Switch to Latte" · Fun-ASR 4ms',
      intent: 'fast_path → theme.switch(mode="latte") · 3ms',
      exec: 'system_action(theme="latte") · 5ms',
      ms: "12ms MATCH",
    },
    {
      asrZh: '"播放下一首" · Fun-ASR 3ms',
      asrEn: '"Play Next Track" · Fun-ASR 3ms',
      intent: 'fast_path → media.control(op="next") · 2ms',
      exec: 'media(action="next_track") · 4ms',
      ms: "9ms MATCH",
    },
    {
      asrZh: '"静音并锁屏" · Fun-ASR 4ms',
      asrEn: '"Mute & Lock" · Fun-ASR 4ms',
      intent: "fast_path → multi_tool[volume, system] · 4ms",
      exec: 'volume(mute=true) + system_action("lock") · 6ms',
      ms: "14ms MATCH",
    },
  ];

  function clearRouterTimers() {
    while (routerTimers.length) {
      clearTimeout(routerTimers.pop());
    }
  }

  function applyRouterPreset(idx, animate) {
    if (!routerStageEl || !routerStageEl.isConnected) return;
    clearRouterTimers();
    routerIdx = ((idx % ROUTER_PRESETS.length) + ROUTER_PRESETS.length) % ROUTER_PRESETS.length;
    const p = ROUTER_PRESETS[routerIdx];
    const en = isEn();

    routerStageEl.querySelectorAll("[data-router-preset]").forEach((btn) => {
      const on = Number(btn.getAttribute("data-router-preset")) === routerIdx;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });

    const asrEl = routerStageEl.querySelector("[data-router-asr]");
    const intEl = routerStageEl.querySelector("[data-router-intent]");
    const exeEl = routerStageEl.querySelector("[data-router-exec]");
    const okEl = routerStageEl.querySelector("[data-router-ok]");
    const msEl = routerStageEl.querySelector("[data-router-ms]");
    const stEl = routerStageEl.querySelector("[data-router-state]");
    const steps = Array.from(routerStageEl.querySelectorAll("[data-router-step]"));

    if (asrEl) asrEl.textContent = en ? p.asrEn : p.asrZh;
    if (intEl) intEl.textContent = p.intent;
    if (exeEl) exeEl.textContent = p.exec;

    const finishInstant = () => {
      steps.forEach((s) => {
        s.classList.remove("is-active");
        s.classList.add("is-done");
      });
      if (okEl) okEl.textContent = "[ OK ]";
      if (msEl) msEl.textContent = p.ms;
      if (stEl) stEl.textContent = "● PIPELINE OK";
    };

    if (!animate || reducedMotionMq.matches || document.hidden || routerStageEl.hidden) {
      finishInstant();
      return;
    }

    steps.forEach((s, i) => {
      s.classList.remove("is-done", "is-active");
      if (i === 0) s.classList.add("is-active");
    });
    if (okEl) okEl.textContent = "[ .. ]";
    if (msEl) msEl.textContent = "ROUTING...";
    if (stEl) stEl.textContent = "● 01 ASR";

    routerTimers.push(
      setTimeout(() => {
        if (!routerStageEl || routerStageEl.hidden) return finishInstant();
        if (steps[0]) {
          steps[0].classList.remove("is-active");
          steps[0].classList.add("is-done");
        }
        if (steps[1]) steps[1].classList.add("is-active");
        if (stEl) stEl.textContent = "● 02 INTENT";
      }, 210)
    );

    routerTimers.push(
      setTimeout(() => {
        if (!routerStageEl || routerStageEl.hidden) return finishInstant();
        if (steps[1]) {
          steps[1].classList.remove("is-active");
          steps[1].classList.add("is-done");
        }
        if (steps[2]) steps[2].classList.add("is-active");
        if (stEl) stEl.textContent = "● 03 EXEC";
      }, 430)
    );

    routerTimers.push(setTimeout(finishInstant, 670));
  }

  function syncMiniDemosRunning() {
    syncLanRunning();
    const dictVisible = Boolean(dictStageEl && dictStageEl.isConnected && !dictStageEl.hidden && hudVisible && !document.hidden);
    if (!dictVisible && dictPlaying) {
      stopDictSimulation(true);
    }
    const routerVisible = Boolean(routerStageEl && routerStageEl.isConnected && !routerStageEl.hidden && hudVisible && !document.hidden);
    if (!routerVisible && routerTimers.length) {
      clearRouterTimers();
      if (routerStageEl && routerStageEl.isConnected) {
        applyRouterPreset(routerIdx, false);
      }
    }
  }

  function syncMiniDemosI18n() {
    renderLanDemo(false);
    if (dictStageEl && dictStageEl.isConnected && !dictPlaying) {
      const sample = DICT_SAMPLES[dictIdx % DICT_SAMPLES.length];
      const textEl = dictStageEl.querySelector("[data-dict-text]");
      if (textEl) textEl.textContent = isEn() ? sample.en : sample.zh;
    }
    if (routerStageEl && routerStageEl.isConnected && !routerTimers.length) {
      applyRouterPreset(routerIdx, false);
    }
  }

  function mountMiniDemos() {
    lanStageEl = document.querySelector("[data-demo-proj='lan-bridge']");
    dictStageEl = document.querySelector("[data-demo-proj='voice-dictation']");
    routerStageEl = document.querySelector("[data-demo-proj='voice-action-router']");

    if (lanStageEl && !lanStageEl.dataset.atLanBound) {
      lanStageEl.dataset.atLanBound = "1";
      lanStageEl.addEventListener("click", (e) => {
        const tab = e.target.closest("[data-lan-mode]");
        if (tab) {
          setLanMode(tab.getAttribute("data-lan-mode") || "audio");
          return;
        }
        if (e.target.closest("[data-lan-ping]")) {
          triggerLanPing();
        }
      });
    }

    if (dictStageEl && !dictStageEl.dataset.atDictBound) {
      dictStageEl.dataset.atDictBound = "1";
      ensureDictBars();
      dictStageEl.addEventListener("click", (e) => {
        if (e.target.closest("[data-dict-play]")) {
          startDictSimulation();
        }
      });
    }

    if (routerStageEl && !routerStageEl.dataset.atRouterBound) {
      routerStageEl.dataset.atRouterBound = "1";
      routerStageEl.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-router-preset]");
        if (chip) {
          const idx = Number(chip.getAttribute("data-router-preset"));
          if (Number.isFinite(idx)) applyRouterPreset(idx, true);
        }
      });
    }

    syncMiniDemosI18n();
    syncMiniDemosRunning();
  }

  document.addEventListener("visibilitychange", () => {
    syncHudRunning();
    syncMiniDemosRunning();
  });
  if ("MutationObserver" in window) {
    new MutationObserver(() => {
      renderHudDom();
      drawOrbitTethers();
    }).observe(root, { attributes: true, attributeFilter: ["data-mode"] });
  }

  /* ------------------------------------------------------------------------
     4.5. Deck 02 Semicircular Project Orbit + SVG Radial Tethers + Spotlight
     ------------------------------------------------------------------------ */
  let orbitStageEl = null;
  let orbitCards = [];
  let orbitActiveIdx = 0;
  let orbitRo = null;
  let orbitStatsMo = null;
  let orbitTetherRaf = 0;

  function resolveAccentColor(card) {
    if (!card) return "#f5c2e7";
    const raw = (card.style.getPropertyValue("--card-accent") || "").trim();
    const m = raw.match(/^var\((--[^,)]+)/);
    if (m) {
      const resolved = getComputedStyle(root).getPropertyValue(m[1]).trim();
      if (resolved) return resolved;
    }
    if (raw) return raw;
    return getComputedStyle(root).getPropertyValue("--pink").trim() || "#f5c2e7";
  }

  function syncProjectSpotlight() {
    const spot = document.getElementById("proj-spotlight");
    if (!spot || !orbitCards.length) return;
    const card = orbitCards[orbitActiveIdx] || orbitCards[0];
    if (!card) return;

    const en = isEn();
    const projId = card.getAttribute("data-proj") || "";
    const isPerflite = projId === "perflite-rs";
    const hasDemo = DEMO_PROJECTS.includes(projId);
    const accentRaw = (card.style.getPropertyValue("--card-accent") || "var(--pink)").trim();

    spot.dataset.activeProj = projId;
    spot.style.setProperty("--spot-accent", accentRaw);
    spot.classList.toggle("has-hud", hasDemo);

    const idxStr = String(orbitActiveIdx + 1).padStart(2, "0") + " / " + String(orbitCards.length).padStart(2, "0");
    const mobileCnt = orbitStageEl && orbitStageEl.querySelector("[data-orbit-mobile-count]");
    if (mobileCnt) mobileCnt.textContent = idxStr;

    const badgeEl = spot.querySelector("[data-spot-badge]");
    if (badgeEl) {
      let suffix = en ? " · ORBITAL ARTIFACT" : " · 轨道造物详情";
      if (isPerflite) {
        suffix = " · ★ FLAGSHIP · RUST SINGLE-EXE";
      } else if (projId === "lan-bridge") {
        suffix = en ? " · ★ LIVE DEMO · LAN P2P" : " · ★ 交互演示 · 双机局域网";
      } else if (projId === "voice-dictation") {
        suffix = en ? " · ★ LIVE DEMO · LOCAL CUDA" : " · ★ 交互演示 · 本地 GPU 听写";
      } else if (projId === "voice-action-router") {
        suffix = en ? " · ★ LIVE DEMO · AGENT ROUTER" : " · ★ 交互演示 · 本地指令路由";
      }
      badgeEl.innerHTML = '<i class="flagship-dot"></i>' + idxStr + suffix;
    }

    const metaHost = spot.querySelector("[data-spot-meta]");
    const cardMeta = card.querySelector(".project-top-meta");
    if (metaHost && cardMeta) {
      metaHost.innerHTML = "";
      Array.from(cardMeta.children).forEach((node) => {
        metaHost.appendChild(node.cloneNode(true));
      });
    }

    const iconHost = spot.querySelector("[data-spot-icon]");
    const cardIcon = card.querySelector(".project-icon");
    if (iconHost && cardIcon) {
      iconHost.innerHTML = cardIcon.innerHTML;
      iconHost.style.color = cardIcon.style.color || "";
    }

    const nameEl = spot.querySelector("[data-spot-name]");
    const cardName = card.querySelector(".project-name");
    if (nameEl && cardName) nameEl.textContent = cardName.textContent;

    const repoEl = spot.querySelector("[data-spot-repo]");
    const cardRepo = card.querySelector(".project-repo");
    if (repoEl && cardRepo) repoEl.textContent = cardRepo.textContent;

    const descEl = spot.querySelector("[data-spot-desc]");
    const cardDesc = card.querySelector(".project-desc");
    if (descEl && cardDesc) descEl.innerHTML = cardDesc.innerHTML;

    const tagsHost = spot.querySelector("[data-spot-tags]");
    const cardTags = card.querySelector(".tag-row");
    if (tagsHost && cardTags) tagsHost.innerHTML = cardTags.innerHTML;

    const footLeft = spot.querySelector("[data-spot-foot-left]");
    const cardFoot = card.querySelector(".project-footer");
    if (footLeft && cardFoot) {
      footLeft.innerHTML = "";
      const immBtn = cardFoot.querySelector("[data-action='immersive']");
      if (immBtn) {
        const cloneBtn = document.createElement("button");
        cloneBtn.type = "button";
        cloneBtn.className = "btn btn-ghost proj-spot-imm";
        cloneBtn.setAttribute("data-action", "immersive");
        cloneBtn.textContent = immBtn.textContent;
        footLeft.appendChild(cloneBtn);
      } else {
        const metaFirst = cardFoot.firstElementChild;
        if (metaFirst) {
          const sp = document.createElement("span");
          sp.className = "proj-spot-note";
          sp.textContent = metaFirst.textContent;
          footLeft.appendChild(sp);
        }
      }
    }

    const ctaLink = spot.querySelector("[data-spot-link]");
    const cardLink = card.querySelector(".project-link");
    if (ctaLink && cardLink) {
      ctaLink.href = cardLink.getAttribute("href") || "#";
      ctaLink.textContent = cardLink.textContent;
    }

    const prevBtn = spot.querySelector("[data-spot-prev]");
    const nextBtn = spot.querySelector("[data-spot-next]");
    if (prevBtn) {
      prevBtn.title = en ? "Previous project" : "上一个项目";
      prevBtn.setAttribute("aria-label", prevBtn.title);
    }
    if (nextBtn) {
      nextBtn.title = en ? "Next project" : "下一个项目";
      nextBtn.setAttribute("aria-label", nextBtn.title);
    }

    const hudHost = spot.querySelector("[data-spot-hud]");
    if (hudHost) {
      hudHost.hidden = !hasDemo;
      hudHost.querySelectorAll("[data-demo-proj]").forEach((stage) => {
        stage.hidden = stage.getAttribute("data-demo-proj") !== projId;
      });
      syncHudRunning();
      syncMiniDemosRunning();
    }
  }

  function drawOrbitTethers() {
    if (!orbitStageEl || !orbitStageEl.isConnected || !orbitCards.length) return;
    const svg = orbitStageEl.querySelector(".proj-orbit-tethers");
    if (!svg) return;
    if (window.innerWidth < 1080) {
      svg.innerHTML = "";
      return;
    }
    const orbEl = orbitStageEl.querySelector(".ascii-morph-viewport");
    if (!orbEl) return;

    const stRect = orbitStageEl.getBoundingClientRect();
    const orbRect = orbEl.getBoundingClientRect();
    if (!stRect.width || !stRect.height || !orbRect.width) return;

    const w = Math.round(stRect.width);
    const h = Math.round(stRect.height);
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);

    const cx = orbRect.left - stRect.left + orbRect.width * 0.5;
    const cy = orbRect.top - stRect.top + orbRect.height * 0.5;
    const orbR = orbRect.width * 0.5 + 5;

    const isLatte = root.getAttribute("data-mode") === "latte";
    const activeAccent = isLatte ? "#6e28b5" : resolveAccentColor(orbitCards[orbitActiveIdx]);

    const paths = [];
    const anchors = [];

    for (let i = 0; i < orbitCards.length; i++) {
      const card = orbitCards[i];
      const cr = card.getBoundingClientRect();
      const tx = cr.left - stRect.left - 3;
      const ty = cr.top - stRect.top + cr.height * 0.5;
      anchors.push([tx, ty]);

      const ang = Math.atan2(ty - cy, tx - cx);
      const ox = cx + Math.cos(ang) * orbR;
      const oy = cy + Math.sin(ang) * orbR;
      const span = Math.max(24, tx - ox);
      const c1x = ox + Math.cos(ang) * Math.min(54, span * 0.45);
      const c1y = oy + Math.sin(ang) * Math.min(54, span * 0.45);
      const c2x = tx - Math.min(56, span * 0.42);
      const c2y = ty;
      const d = `M ${ox.toFixed(1)} ${oy.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;
      const isAct = i === orbitActiveIdx;
      paths.push({ d, ox, oy, tx, ty, isAct });
    }

    // Subtle dashed spline connecting the 9 card docking ports along the semicircle arc
    let guideSvg = "";
    if (anchors.length >= 2) {
      let gd = `M ${(anchors[0][0] - 12).toFixed(1)} ${anchors[0][1].toFixed(1)}`;
      for (let i = 1; i < anchors.length; i++) {
        const px = anchors[i - 1][0] - 12;
        const py = anchors[i - 1][1];
        const nx = anchors[i][0] - 12;
        const ny = anchors[i][1];
        const mx = (px + nx) * 0.5;
        const my = (py + ny) * 0.5;
        gd += ` Q ${px.toFixed(1)} ${py.toFixed(1)}, ${mx.toFixed(1)} ${my.toFixed(1)}`;
        if (i === anchors.length - 1) gd += ` T ${nx.toFixed(1)} ${ny.toFixed(1)}`;
      }
      guideSvg = `<path class="proj-tether-guide" d="${gd}" />`;
    }

    // Concentric orbital rings mathematically centered on the circular 3D ASCII orb
    const ringsSvg =
      `<circle class="proj-tether-ring" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(orbR + 14).toFixed(1)}" />` +
      `<circle class="proj-tether-ring is-dashed" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(orbR + 58).toFixed(1)}" />` +
      `<circle class="proj-tether-ring is-outer" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(orbR + 116).toFixed(1)}" />`;

    // Draw concentric orbital rings + guide arc + inactive paths first, then active glowing path on top
    const inactiveHtml = paths
      .filter((p) => !p.isAct)
      .map((p) => `<path class="proj-tether-line" d="${p.d}" />`)
      .join("");

    const activeItem = paths.find((p) => p.isAct);
    const activeHtml = activeItem
      ? `<path class="proj-tether-line is-active" d="${activeItem.d}" style="stroke:${activeAccent};color:${activeAccent};" />` +
        `<circle class="proj-tether-dot" cx="${activeItem.ox.toFixed(1)}" cy="${activeItem.oy.toFixed(1)}" r="3.4" fill="${activeAccent}" />` +
        `<circle class="proj-tether-dot" cx="${activeItem.tx.toFixed(1)}" cy="${activeItem.ty.toFixed(1)}" r="3.4" fill="${activeAccent}" />`
      : "";

    svg.innerHTML = ringsSvg + guideSvg + inactiveHtml + activeHtml;
  }

  function scheduleOrbitTethers() {
    if (orbitTetherRaf) return;
    orbitTetherRaf = requestAnimationFrame(() => {
      orbitTetherRaf = 0;
      drawOrbitTethers();
    });
  }

  function selectOrbitProject(idx, triggerPulse) {
    if (!orbitCards.length) return;
    const nextIdx = ((idx % orbitCards.length) + orbitCards.length) % orbitCards.length;
    orbitActiveIdx = nextIdx;
    orbitCards.forEach((card, i) => {
      const on = i === nextIdx;
      card.classList.toggle("is-selected", on);
      if (on) card.setAttribute("aria-current", "true");
      else card.removeAttribute("aria-current");
    });

    if (window.innerWidth <= 680 && orbitCards[nextIdx]) {
      const arcEl = orbitStageEl && orbitStageEl.querySelector(".proj-orbit-arc");
      const cardEl = orbitCards[nextIdx];
      if (arcEl && arcEl.scrollWidth > arcEl.clientWidth + 2) {
        const left = Math.max(0, cardEl.offsetLeft - (arcEl.clientWidth - cardEl.offsetWidth) * 0.5);
        try {
          arcEl.scrollTo({ left, behavior: reducedMotionMq.matches ? "auto" : "smooth" });
        } catch (_) {
          arcEl.scrollLeft = left;
        }
      }
    }

    syncProjectSpotlight();
    scheduleOrbitTethers();

    if (triggerPulse && window.CxestyAscii && !window.CxestyAscii.__isProxy && typeof window.CxestyAscii.pulse === "function") {
      try {
        window.CxestyAscii.pulse(resolveAccentColor(orbitCards[nextIdx]));
      } catch (_) {}
    }
  }

  function mountProjectOrbit() {
    if (orbitRo) {
      orbitRo.disconnect();
      orbitRo = null;
    }
    if (orbitStatsMo) {
      orbitStatsMo.disconnect();
      orbitStatsMo = null;
    }

    orbitStageEl = document.querySelector("#projects .proj-orbit-stage");
    const arcEl = orbitStageEl && orbitStageEl.querySelector(".proj-orbit-arc");
    orbitCards = arcEl ? Array.from(arcEl.querySelectorAll(".project-card")) : [];
    if (!orbitStageEl || !arcEl || !orbitCards.length) return;

    const preSel = orbitCards.findIndex((c) => c.classList.contains("is-selected"));
    orbitActiveIdx = preSel >= 0 ? preSel : 0;

    if (!arcEl.dataset.v45OrbitBound) {
      arcEl.dataset.v45OrbitBound = "1";
      arcEl.addEventListener("click", (e) => {
        if (e.target.closest("a.proj-arc-ext, a.project-link")) return;
        const card = e.target.closest(".project-card");
        if (!card) return;
        const idx = orbitCards.indexOf(card);
        if (idx >= 0) selectOrbitProject(idx, true);
      });
      arcEl.addEventListener("keydown", (e) => {
        if (e.target.closest("a")) return;
        const card = e.target.closest(".project-card");
        if (!card) return;
        const idx = orbitCards.indexOf(card);
        if (idx < 0) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectOrbitProject(idx, true);
        } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          e.preventDefault();
          const ni = (idx + 1) % orbitCards.length;
          selectOrbitProject(ni, true);
          orbitCards[ni].focus();
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          const pi = (idx - 1 + orbitCards.length) % orbitCards.length;
          selectOrbitProject(pi, true);
          orbitCards[pi].focus();
        }
      });
    }

    const spot = document.getElementById("proj-spotlight");
    if (spot && !spot.dataset.v45SpotNavBound) {
      spot.dataset.v45SpotNavBound = "1";
      spot.addEventListener("click", (e) => {
        if (e.target.closest("[data-spot-prev]")) {
          selectOrbitProject(orbitActiveIdx - 1, true);
        } else if (e.target.closest("[data-spot-next]")) {
          selectOrbitProject(orbitActiveIdx + 1, true);
        }
      });

      const spotInfo = spot.querySelector(".proj-spot-info");
      if (spotInfo) {
        let swipeActive = false;
        let swipeStartX = 0;
        let swipeStartY = 0;

        spotInfo.addEventListener(
          "touchstart",
          (e) => {
            if (!e.touches || e.touches.length !== 1) {
              swipeActive = false;
              return;
            }
            const t = e.target;
            if (t && t.closest && t.closest("button, a, input, textarea, select, .perflite-hud-stage, .at-demo-stage")) {
              swipeActive = false;
              return;
            }
            let cur = t && t.nodeType === 1 ? t : t && t.parentElement;
            while (cur && cur !== spotInfo) {
              if (cur.scrollWidth > cur.clientWidth + 4) {
                swipeActive = false;
                return;
              }
              cur = cur.parentElement;
            }
            swipeActive = true;
            swipeStartX = e.touches[0].clientX;
            swipeStartY = e.touches[0].clientY;
          },
          { passive: true }
        );

        spotInfo.addEventListener(
          "touchend",
          (e) => {
            if (!swipeActive || !e.changedTouches || !e.changedTouches.length) return;
            swipeActive = false;
            const dx = e.changedTouches[0].clientX - swipeStartX;
            const dy = e.changedTouches[0].clientY - swipeStartY;
            if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.45) {
              selectOrbitProject(dx < 0 ? orbitActiveIdx + 1 : orbitActiveIdx - 1, true);
            }
          },
          { passive: true }
        );

        spotInfo.addEventListener(
          "touchcancel",
          () => {
            swipeActive = false;
          },
          { passive: true }
        );
      }
    }

    // Watch for async station-plus.js GitHub star badge injection
    if ("MutationObserver" in window) {
      orbitStatsMo = new MutationObserver(() => {
        syncProjectSpotlight();
      });
      orbitStatsMo.observe(arcEl, { childList: true, subtree: true });
    }

    if ("ResizeObserver" in window) {
      orbitRo = new ResizeObserver(scheduleOrbitTethers);
      orbitRo.observe(orbitStageEl);
    }

    syncProjectSpotlight();
    scheduleOrbitTethers();

    if (pendingSelectProjId && Date.now() - pendingSelectProjTs < 4000) {
      const queued = pendingSelectProjId;
      pendingSelectProjId = "";
      pendingSelectProjTs = 0;
      selectProject(queued);
    }
  }

  /* ------------------------------------------------------------------------
     4.6. Public Project Selector API (window.CxestyDepth.selectProject)
     ------------------------------------------------------------------------ */
  const PROJ_ALIASES = {
    "lighttranslate-android": "light-translate-android",
    "lighttranslate-desktop": "light-translate",
    "perflite-python": "perflite-py",
    perflite: "perflite-py",
    "catppuccin-perf-monitor": "perflite-py",
  };
  let pendingSelectProjId = "";
  let pendingSelectProjTs = 0;

  function selectProject(projId) {
    if (!projId) return false;
    const raw = String(projId).trim().toLowerCase();
    const canonical = PROJ_ALIASES[raw] || raw;
    if (!orbitCards.length) {
      orbitStageEl = document.querySelector("#projects .proj-orbit-stage");
      const arcEl = orbitStageEl && orbitStageEl.querySelector(".proj-orbit-arc");
      orbitCards = arcEl ? Array.from(arcEl.querySelectorAll(".project-card")) : [];
    }
    if (!orbitCards.length) {
      pendingSelectProjId = canonical;
      pendingSelectProjTs = Date.now();
      return false;
    }
    let idx = orbitCards.findIndex((c) => (c.getAttribute("data-proj") || "").toLowerCase() === canonical);
    if (idx < 0) {
      idx = orbitCards.findIndex((c) => {
        const repoEl = c.querySelector(".project-repo");
        const repo = repoEl ? repoEl.textContent.trim().toLowerCase() : "";
        return repo === canonical || repo.endsWith("/" + canonical);
      });
    }
    if (idx < 0) return false;

    selectOrbitProject(idx, true);
    loadAndMountAscii();
    const projectsSec = document.getElementById("projects");
    if (projectsSec && typeof projectsSec.scrollIntoView === "function") {
      projectsSec.scrollIntoView({ behavior: reducedMotionMq.matches ? "auto" : "smooth", block: "start" });
    }
    return true;
  }

  /* ------------------------------------------------------------------------
     4.7. Article 1px Reading Progress Bar + Auto-Generated Sticky TOC & ScrollSpy
     ------------------------------------------------------------------------ */
  let articleProgressEl = null;
  let articleProgressBarEl = null;
  let articleTocEl = null;
  let articleTocHost = null;
  let articleTocPctEl = null;
  let articleHeadings = [];
  let articleTocLinks = [];
  let articleHeadingIo = null;
  let articleProgressRaf = 0;
  let articleScrollBound = false;

  function setActiveTocId(activeId) {
    for (let i = 0; i < articleTocLinks.length; i++) {
      const link = articleTocLinks[i];
      const on = link.dataset.tocTarget === activeId;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  function updateArticleReadingProgress() {
    articleProgressRaf = 0;
    if (!articleProgressBarEl || !articleProgressBarEl.isConnected) return;
    const docEl = document.documentElement;
    const scrollTop = window.scrollY || docEl.scrollTop || 0;
    const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
    const ratio = maxScroll > 0 ? clamp(scrollTop / maxScroll, 0, 1) : 0;

    articleProgressBarEl.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    if (articleTocPctEl && articleTocPctEl.isConnected) {
      articleTocPctEl.textContent = Math.round(ratio * 100) + "%";
    }

    if (articleHeadings.length && articleTocLinks.length) {
      let activeId = articleHeadings[0].id;
      if (maxScroll > 0 && scrollTop >= maxScroll - 8) {
        activeId = articleHeadings[articleHeadings.length - 1].id;
      } else {
        for (let i = 0; i < articleHeadings.length; i++) {
          const rect = articleHeadings[i].getBoundingClientRect();
          if (rect.top <= 128) {
            activeId = articleHeadings[i].id;
          } else {
            break;
          }
        }
      }
      setActiveTocId(activeId);
    }
  }

  function scheduleArticleReadingUpdate() {
    if (!articleProgressRaf) {
      articleProgressRaf = requestAnimationFrame(updateArticleReadingProgress);
    }
  }

  function teardownArticleReadingUi() {
    if (articleProgressRaf) {
      cancelAnimationFrame(articleProgressRaf);
      articleProgressRaf = 0;
    }
    if (articleScrollBound) {
      window.removeEventListener("scroll", scheduleArticleReadingUpdate);
      window.removeEventListener("resize", scheduleArticleReadingUpdate);
      articleScrollBound = false;
    }
    if (articleHeadingIo) {
      articleHeadingIo.disconnect();
      articleHeadingIo = null;
    }
    if (articleProgressEl) {
      articleProgressEl.remove();
      articleProgressEl = null;
    }
    const staleBar = document.getElementById("at-read-progress");
    if (staleBar) staleBar.remove();
    articleProgressBarEl = null;

    if (articleTocEl) {
      articleTocEl.remove();
      articleTocEl = null;
    }
    const staleToc = document.getElementById("at-article-toc");
    if (staleToc) staleToc.remove();
    if (articleTocHost) {
      articleTocHost.classList.remove("has-at-toc");
      articleTocHost = null;
    }
    document.querySelectorAll(".has-at-toc").forEach((el) => el.classList.remove("has-at-toc"));
    articleTocPctEl = null;
    articleHeadings = [];
    articleTocLinks = [];
  }

  function makeHeadingId(heading, idx, usedIds) {
    const existing = (heading.getAttribute("id") || "").trim();
    if (existing && !usedIds.has(existing)) return existing;
    const asciiSlug = (heading.textContent || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32);
    const base = asciiSlug ? "sec-" + (idx + 1) + "-" + asciiSlug : "sec-" + (idx + 1);
    let candidate = base;
    let n = 2;
    while (usedIds.has(candidate) || (document.getElementById(candidate) && document.getElementById(candidate) !== heading)) {
      candidate = base + "-" + n++;
    }
    return candidate;
  }

  function mountArticleReadingUi() {
    teardownArticleReadingUi();

    const bodyEl = getArticleBodyEl();
    if (!bodyEl || !document.body) return;

    // 1. Mount top 1px reading progress bar
    const prog = document.createElement("div");
    prog.id = "at-read-progress";
    prog.className = "at-read-progress";
    prog.setAttribute("aria-hidden", "true");
    const bar = document.createElement("span");
    bar.className = "at-read-progress-bar";
    bar.style.transform = "scaleX(0)";
    prog.appendChild(bar);
    document.body.appendChild(prog);
    articleProgressEl = prog;
    articleProgressBarEl = bar;

    // 2. Scan h2, h3 inside article body; mount sticky/collapsible TOC when >= 2 headings
    const headings = Array.from(bodyEl.querySelectorAll("h2, h3")).filter((h) => (h.textContent || "").trim().length > 0);
    if (headings.length >= 2) {
      const usedIds = new Set();
      headings.forEach((h, idx) => {
        const id = makeHeadingId(h, idx, usedIds);
        h.id = id;
        usedIds.add(id);
      });
      articleHeadings = headings;

      const host = bodyEl.closest(".article-shell") || bodyEl.closest("main.article-wrap") || bodyEl.parentElement;
      if (host) {
        host.classList.add("has-at-toc");
        articleTocHost = host;

        const en = isEn();
        const tocTitleText = en ? "On This Page" : "文章目录";
        const nav = document.createElement("nav");
        nav.id = "at-article-toc";
        nav.className = "at-article-toc";
        nav.setAttribute("aria-label", tocTitleText);

        const headBtn = document.createElement("button");
        headBtn.type = "button";
        headBtn.className = "at-toc-head";
        headBtn.setAttribute("aria-expanded", "false");
        headBtn.setAttribute("aria-controls", "at-toc-list");

        const titleSpan = document.createElement("span");
        titleSpan.className = "at-toc-title";
        titleSpan.setAttribute("data-at-toc-title", "");
        titleSpan.textContent = tocTitleText;

        const pctSpan = document.createElement("span");
        pctSpan.className = "at-toc-pct";
        pctSpan.setAttribute("data-at-toc-pct", "");
        pctSpan.textContent = "0%";

        headBtn.appendChild(titleSpan);
        headBtn.appendChild(pctSpan);

        const list = document.createElement("ol");
        list.id = "at-toc-list";
        list.className = "at-toc-list";

        const links = [];
        headings.forEach((h, idx) => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.className = "at-toc-link" + (idx === 0 ? " is-active" : "");
          a.setAttribute("data-toc-level", h.tagName === "H3" ? "3" : "2");
          a.dataset.tocTarget = h.id;
          a.href = "#" + h.id;
          a.textContent = (h.textContent || "").trim();
          if (idx === 0) a.setAttribute("aria-current", "location");
          li.appendChild(a);
          list.appendChild(li);
          links.push(a);
        });

        headBtn.addEventListener("click", () => {
          const open = nav.classList.toggle("is-open");
          headBtn.setAttribute("aria-expanded", open ? "true" : "false");
        });

        list.addEventListener("click", (e) => {
          const a = e.target.closest(".at-toc-link");
          if (!a) return;
          e.preventDefault();
          const targetId = a.dataset.tocTarget || "";
          const targetEl = targetId ? document.getElementById(targetId) : null;
          if (targetEl) {
            const top = targetEl.getBoundingClientRect().top + window.scrollY - 82;
            window.scrollTo({
              top: Math.max(0, top),
              behavior: reducedMotionMq.matches ? "auto" : "smooth",
            });
            setActiveTocId(targetId);
          }
          nav.classList.remove("is-open");
          headBtn.setAttribute("aria-expanded", "false");
        });

        nav.appendChild(headBtn);
        nav.appendChild(list);

        const crumb = host.querySelector(":scope > .breadcrumb");
        if (crumb) {
          crumb.insertAdjacentElement("afterend", nav);
        } else {
          host.insertBefore(nav, host.firstChild);
        }

        articleTocEl = nav;
        articleTocPctEl = pctSpan;
        articleTocLinks = links;

        if ("IntersectionObserver" in window) {
          articleHeadingIo = new IntersectionObserver(scheduleArticleReadingUpdate, {
            rootMargin: "-64px 0px -65% 0px",
            threshold: [0, 1],
          });
          headings.forEach((h) => articleHeadingIo.observe(h));
        }
      }
    }

    window.addEventListener("scroll", scheduleArticleReadingUpdate, { passive: true });
    window.addEventListener("resize", scheduleArticleReadingUpdate, { passive: true });
    articleScrollBound = true;
    updateArticleReadingProgress();
  }

  /* ------------------------------------------------------------------------
     5. Scroll Choreography: Gentle GPU Parallax + Safe Stagger Reveal (1.2s Failsafe)
     ------------------------------------------------------------------------ */
  let revealIo = null;
  let revealFailsafeT = 0;

  function setupScrollReveals() {
    if (revealIo) {
      revealIo.disconnect();
      revealIo = null;
    }
    clearTimeout(revealFailsafeT);

    const decks = document.querySelectorAll("main > section.section[data-deck]");
    const targets = [];

    function markRevealed(el) {
      el.classList.add("is-inview");
      setTimeout(() => {
        el.classList.remove("is-revealing", "v45-reveal");
      }, 960);
    }

    decks.forEach((sec) => {
      const items = sec.querySelectorAll(
        ".section-head, .proj-spotlight, .pulse-card, .miu-showcase, .cinema-frame, .post-item, .glass-panel"
      );
      items.forEach((el, idx) => {
        el.classList.add("v45-reveal", "is-revealing");
        el.style.setProperty("--v45-delay", Math.min(idx * 45, 360) + "ms");
        targets.push(el);
      });
    });

    if (!targets.length) return;

    if (reducedMotionMq.matches || !("IntersectionObserver" in window)) {
      targets.forEach((el) => {
        el.classList.add("is-inview");
        el.classList.remove("is-revealing", "v45-reveal");
      });
      return;
    }

    revealIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            markRevealed(en.target);
            if (revealIo) revealIo.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.03 }
    );

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        markRevealed(el);
      } else {
        revealIo.observe(el);
      }
    });

    // Hard 1.2s failsafe: nothing can EVER remain hidden or invisible
    revealFailsafeT = setTimeout(() => {
      targets.forEach((el) => markRevealed(el));
      if (revealIo) {
        revealIo.disconnect();
        revealIo = null;
      }
    }, 1200);
  }

  /* ------------------------------------------------------------------------
     6. Ultra-Slim Left-Edge Pixel Deck Rail + Scroll Parallax Sync
     ------------------------------------------------------------------------ */
  const DECKS = [
    { id: "01", label: "BRIDGE", sel: "section.hero", color: "var(--pink)" },
    { id: "02", label: "ARTIFACTS", sel: "#projects", color: "var(--teal)" },
    { id: "03", label: "LOGS", sel: "#posts", color: "var(--peach)" },
    { id: "04", label: "MIU-3250", sel: "#miu-showcase", color: "var(--miu-magenta, #ff18b8)" },
    { id: "05", label: "CINEMA", sel: "#cinema", color: "var(--blue)" },
    { id: "06", label: "PULSE", sel: "#pulse", color: "var(--green)" },
    { id: "07", label: "DNA", sel: "#setup", color: "var(--mauve)" },
  ];

  let deckRailEl = null;
  let scrollRaf = 0;

  function ensureDeckRail() {
    const isHome = Boolean(document.querySelector("section.hero[data-deck='01']"));
    if (!isHome) {
      if (deckRailEl) deckRailEl.style.display = "none";
      return;
    }
    if (!deckRailEl) {
      deckRailEl = document.createElement("nav");
      deckRailEl.id = "v45-deck-rail";
      deckRailEl.className = "deck-rail";
      deckRailEl.setAttribute("aria-label", "Orbital Deck Rail");
      deckRailEl.innerHTML = DECKS.map(
        (d, idx) =>
          `<button type="button" class="deck-rail-btn${idx === 0 ? " is-active" : ""}" data-rail-id="${d.id}" data-rail-sel="${d.sel}" style="--rail-c:${d.color}" aria-label="Deck ${d.id} ${d.label}">` +
          `<span class="deck-rail-tick" aria-hidden="true"></span>` +
          `<span class="deck-rail-num">${d.id}</span>` +
          `<span class="deck-rail-label">${d.id} · ${d.label}</span>` +
          `</button>`
      ).join("");
      deckRailEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-rail-sel]");
        if (!btn) return;
        const target = document.querySelector(btn.getAttribute("data-rail-sel"));
        if (target) {
          target.scrollIntoView({ behavior: reducedMotionMq.matches ? "auto" : "smooth", block: "start" });
        }
      });
      document.body.appendChild(deckRailEl);
    } else {
      deckRailEl.style.display = "";
    }
    updateScrollEffects();
  }

  function updateScrollEffects() {
    scrollRaf = 0;
    // 1. Gentle GPU scroll parallax (capped well within 2.8% space-canvas overscan)
    if (!reducedMotionMq.matches && !root.classList.contains("immersive-wallpaper")) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = clamp(window.scrollY / maxScroll, 0, 1);
      const maxBgPx = Math.min(11, Math.floor(window.innerHeight * 0.011));
      const bgPy = ((ratio - 0.5) * -2 * maxBgPx).toFixed(2);
      const glowPy = ((ratio - 0.5) * 34).toFixed(2);
      const bhPy = ((ratio - 0.5) * -12).toFixed(2);
      root.style.setProperty("--v45-bg-py", bgPy + "px");
      root.style.setProperty("--v45-glow-py", glowPy + "px");
      root.style.setProperty("--v45-bh-py", bhPy + "px");
    }

    // 2. Active Deck Rail highlight
    if (deckRailEl && deckRailEl.isConnected) {
      const probeY = window.innerHeight * 0.36;
      let activeId = "01";
      for (let i = 0; i < DECKS.length; i++) {
        const sec = document.querySelector(DECKS[i].sel);
        if (!sec) continue;
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY) {
          activeId = DECKS[i].id;
        }
      }
      deckRailEl.querySelectorAll(".deck-rail-btn").forEach((btn) => {
        const on = btn.getAttribute("data-rail-id") === activeId;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-current", on ? "true" : "false");
      });
    }
  }

  function onScrollOrResize() {
    if (!scrollRaf) {
      scrollRaf = requestAnimationFrame(updateScrollEffects);
    }
  }

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", () => {
    onScrollOrResize();
    scheduleOrbitTethers();
  }, { passive: true });

  /* ------------------------------------------------------------------------
     6.5. Deck 02 3D ASCII Core Lazy-Load Observer + Click Fallback
     ------------------------------------------------------------------------ */
  let asciiIo = null;
  let asciiFsMo = null;
  let asciiScrollKick = null;
  let asciiLoadPromise = null;
  let asciiMountedCard = null;

  function syncAsciiFsChrome(card) {
    const isFs = Boolean(card && card.isConnected && card.classList.contains("is-fullscreen"));
    root.classList.toggle("ascii-fs-open", isFs);
    if (card) {
      const fsBtn = card.querySelector("[data-ascii-fs]");
      if (fsBtn) fsBtn.setAttribute("aria-pressed", isFs ? "true" : "false");
    }
  }

  function clearAsciiScrollKick() {
    if (asciiScrollKick) {
      window.removeEventListener("scroll", asciiScrollKick);
      asciiScrollKick = null;
    }
  }

  function loadAndMountAscii() {
    const card = document.getElementById("ascii-morph-card");
    if (!card || !card.isConnected) return Promise.resolve(null);
    clearAsciiScrollKick();
    if (asciiIo) {
      asciiIo.disconnect();
      asciiIo = null;
    }
    if (asciiMountedCard === card && window.CxestyAscii && !window.CxestyAscii.__isProxy) {
      return Promise.resolve(window.CxestyAscii);
    }
    if (asciiLoadPromise) return asciiLoadPromise;

    const core = window.CxestyCore;
    const loader =
      core && typeof core.loadModule === "function"
        ? core.loadModule("ascii")
        : Promise.resolve(window.CxestyAscii || null);

    asciiLoadPromise = loader
      .then((loaded) => {
        const mod = (window.CxestyAscii && !window.CxestyAscii.__isProxy ? window.CxestyAscii : loaded) || null;
        const liveCard = document.getElementById("ascii-morph-card");
        if (mod && liveCard && liveCard.isConnected) {
          if (typeof mod.mount === "function") mod.mount();
          asciiMountedCard = liveCard;
          if (typeof mod.syncLang === "function") mod.syncLang();
          syncAsciiFsChrome(liveCard);
        }
        return mod;
      })
      .catch(() => null)
      .finally(() => {
        asciiLoadPromise = null;
      });
    return asciiLoadPromise;
  }

  function mountAsciiStage() {
    if (asciiIo) {
      asciiIo.disconnect();
      asciiIo = null;
    }
    if (asciiFsMo) {
      asciiFsMo.disconnect();
      asciiFsMo = null;
    }
    clearAsciiScrollKick();

    const card = document.getElementById("ascii-morph-card");
    if (!card) {
      root.classList.remove("ascii-fs-open");
      if (asciiMountedCard && window.CxestyAscii && !window.CxestyAscii.__isProxy) {
        try {
          if (typeof window.CxestyAscii.unmount === "function") window.CxestyAscii.unmount();
        } catch (_) {}
      }
      asciiMountedCard = null;
      return;
    }

    syncAsciiFsChrome(card);
    if ("MutationObserver" in window) {
      asciiFsMo = new MutationObserver(() => syncAsciiFsChrome(card));
      asciiFsMo.observe(card, { attributes: true, attributeFilter: ["class"] });
    }

    // Delegated click fallback before IntersectionObserver fires (never double-fires once loaded)
    if (!card.dataset.v45AsciiBound) {
      card.dataset.v45AsciiBound = "1";
      card.addEventListener("click", (e) => {
        if (window.CxestyAscii && !window.CxestyAscii.__isProxy) {
          asciiMountedCard = card;
          return;
        }
        const target = e.target;
        if (!target || !target.closest) return;
        const palBtn = target.closest("button[data-ascii-palette]");
        const nextBtn = target.closest("button[data-ascii-next]");
        const logoBtn = target.closest("button[data-ascii-logo]");
        const fsBtn = target.closest("button[data-ascii-fs]");
        const canvasEl = target.closest("#ascii-morph-canvas");
        if (!palBtn && !nextBtn && !logoBtn && !fsBtn && !canvasEl) return;

        const palVal = palBtn && palBtn !== card ? palBtn.getAttribute("data-ascii-palette") : null;
        const logoIdx = logoBtn ? Number(logoBtn.getAttribute("data-ascii-logo")) : NaN;
        const wantsNext = Boolean(nextBtn || canvasEl);
        const wantsFs = Boolean(fsBtn);

        loadAndMountAscii().then((mod) => {
          if (!mod) return;
          if (palVal && typeof mod.setPalette === "function") {
            mod.setPalette(palVal);
          } else if (Number.isFinite(logoIdx) && typeof mod.selectLogo === "function") {
            mod.selectLogo(logoIdx);
          } else if (wantsFs) {
            const open = typeof mod.isOpen === "function" ? mod.isOpen() : card.classList.contains("is-fullscreen");
            if (open && typeof mod.closeFullscreen === "function") mod.closeFullscreen();
            else if (!open && typeof mod.openFullscreen === "function") mod.openFullscreen();
          } else if (wantsNext && typeof mod.next === "function") {
            mod.next();
          }
        });
      });
    }

    // If ascii-morph.js is already loaded (e.g. PJAX return), remount immediately (0 network cost)
    if (window.CxestyAscii && !window.CxestyAscii.__isProxy) {
      loadAndMountAscii();
      return;
    }

    const rect = card.getBoundingClientRect();
    const inViewportNow = rect.top < window.innerHeight && rect.bottom > 0;
    const hashHit = /^#(?:projects|ascii|totem)$/i.test(location.hash || "");

    if (inViewportNow || hashHit || !("IntersectionObserver" in window)) {
      loadAndMountAscii();
      return;
    }

    // Keep cold y=0 Hero load at 0 requests when card is below the fold; arm 200px IO + scroll preload
    asciiIo = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const en = entries[i];
          if (!en.isIntersecting) continue;
          if (window.scrollY === 0 && en.boundingClientRect.top >= window.innerHeight) {
            if (!asciiScrollKick) {
              asciiScrollKick = () => {
                if (window.scrollY <= 0) return;
                const r = card.getBoundingClientRect();
                if (r.top < window.innerHeight + 200 && r.bottom > -200) {
                  loadAndMountAscii();
                }
              };
              window.addEventListener("scroll", asciiScrollKick, { passive: true });
            }
            return;
          }
          loadAndMountAscii();
          return;
        }
      },
      { rootMargin: "200px 0px", threshold: 0.01 }
    );
    asciiIo.observe(card);
  }

  window.addEventListener("hashchange", () => {
    if (/^#(?:projects|ascii|totem)$/i.test(location.hash || "") && document.getElementById("ascii-morph-card")) {
      loadAndMountAscii();
    }
  });

  /* ------------------------------------------------------------------------
     7. Lifecycle Boot & PJAX Soft-Navigation Re-sync
     ------------------------------------------------------------------------ */
  function syncPage() {
    ensureDepthClasses();
    mountTermMoreToggle();
    mountPerfLiteHud();
    mountMiniDemos();
    mountProjectOrbit();
    mountArticleReadingUi();
    syncV45I18n();
    bindMaterialInteractions();
    mountAsciiStage();
    setupScrollReveals();
    ensureDeckRail();
  }

  syncPage();
  window.addEventListener("cxesty:page-ready", syncPage);
  window.addEventListener("cxesty:lang-change", () => {
    syncV45I18n();
    if (getArticleBodyEl()) {
      mountArticleReadingUi();
    }
  });
  if (typeof reducedMotionMq.addEventListener === "function") {
    reducedMotionMq.addEventListener("change", () => {
      ensureDepthClasses();
      syncHudRunning();
      syncMiniDemosRunning();
    });
  }

  window.CxestyDepth = {
    selectProject,
  };

  window.CxestyDepthV45 = {
    syncPage,
    setHudMode,
    selectOrbitProject,
    selectProject,
  };
})();
