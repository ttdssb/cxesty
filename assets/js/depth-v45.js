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
     1. Ensure v45 Depth Classes & Reduced-Motion Safety
     ------------------------------------------------------------------------ */
  function isHomePage() {
    return Boolean(document.querySelector("section.hero[data-deck='01']"));
  }

  function ensureDepthClasses() {
    root.classList.add("v45-depth", "v45-materials", "v45-stage", "v45-rhythm", "v45-motion");
    root.classList.toggle("v48-atelier", isHomePage());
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
    const hudNotHidden = !hudWrap || !hudWrap.hidden;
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
    if ("IntersectionObserver" in window) {
      hudIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            hudVisible = en.isIntersecting;
            syncHudRunning();
          });
        },
        { threshold: 0.05 }
      );
      hudIo.observe(hudStageEl);
    } else {
      hudVisible = true;
      syncHudRunning();
    }
  }

  document.addEventListener("visibilitychange", syncHudRunning);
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
    const accentRaw = (card.style.getPropertyValue("--card-accent") || "var(--pink)").trim();

    spot.dataset.activeProj = projId;
    spot.style.setProperty("--spot-accent", accentRaw);
    spot.classList.toggle("has-hud", isPerflite);

    const idxStr = String(orbitActiveIdx + 1).padStart(2, "0") + " / " + String(orbitCards.length).padStart(2, "0");
    const mobileCnt = orbitStageEl && orbitStageEl.querySelector("[data-orbit-mobile-count]");
    if (mobileCnt) mobileCnt.textContent = idxStr;

    const badgeEl = spot.querySelector("[data-spot-badge]");
    if (badgeEl) {
      const suffix = isPerflite
        ? " · ★ FLAGSHIP · RUST SINGLE-EXE"
        : en
        ? " · ORBITAL ARTIFACT"
        : " · 轨道造物详情";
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
      hudHost.hidden = !isPerflite;
      syncHudRunning();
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
            if (t && t.closest && t.closest("button, a, input, textarea, select, .perflite-hud-stage")) {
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
    mountProjectOrbit();
    syncV45I18n();
    bindMaterialInteractions();
    mountPerfLiteHud();
    mountAsciiStage();
    setupScrollReveals();
    ensureDeckRail();
  }

  syncPage();
  window.addEventListener("cxesty:page-ready", syncPage);
  window.addEventListener("cxesty:lang-change", syncV45I18n);
  if (typeof reducedMotionMq.addEventListener === "function") {
    reducedMotionMq.addEventListener("change", () => {
      ensureDepthClasses();
      syncHudRunning();
    });
  }

  window.CxestyDepthV45 = {
    syncPage,
    setHudMode,
    selectOrbitProject,
  };
})();
