/* ==========================================================================
   CXESTY ON TOP — ORBITAL LAB (6 Interactive Toys, Bilingual 中 / EN)
   1. paint  — 16x16 Pixel Sprite Painter -> Launch into Space Cabin window!
   2. synth  — 8-Bit Pentatonic Space Synthesizer (Web Audio + Delay Reverb)
   3. debate — 3-AI Debate Theater (Neon × Claude × DeepSeek + User Rebuttal)
   4. cosmos — Cosmic Perspective Telemetry HUD (Earth/Light/Time progress)
   5. radio  — Deep-Space Signal Blind-Box (CRT static + Quotes/ASCII/ProcGen)
   6. wm     — Catppuccin WebOS Draggable Floating Window Mode
   Zero external dependencies, PJAX-safe, mobile touch-ready, full inert a11y.
   ========================================================================== */
(function () {
  "use strict";

  if (window.__cxestyLabLoaded) return;
  window.__cxestyLabLoaded = true;

  const core = window.CxestyCore || null;
  const PAGE_OPEN_MS = Date.now();
  const isEn = () => (core ? core.isEn() : Boolean(window.CxestyI18n && window.CxestyI18n.isEn()));
  const t = (zh, en) => (isEn() ? en : zh);

  function escapeHtml(s) {
    if (core && typeof core.escapeHtml === "function") return core.escapeHtml(s);
    return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window.__labToastT);
    window.__labToastT = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* ------------------------------------------------------------------------
     Shared Lazy Web Audio Engine (Independent from Black Vinyl <audio>!)
     ------------------------------------------------------------------------ */
  let labAudio = null;
  let delayNode = null;
  let delayFeedback = null;
  let delayWet = null;
  let reverbOn = true;

  function ensureAudio() {
    let ctx = null;
    if (core && typeof core.getAudioCtx === "function") {
      ctx = core.getAudioCtx();
    } else {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!labAudio) labAudio = new AC();
      ctx = labAudio;
    }
    if (!ctx) return null;
    if (labAudio !== ctx || !delayNode) {
      labAudio = ctx;
      delayNode = labAudio.createDelay(1.0);
      delayNode.delayTime.value = 0.28;
      delayFeedback = labAudio.createGain();
      delayFeedback.gain.value = 0.36;
      const lp = labAudio.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2100;
      delayWet = labAudio.createGain();
      delayWet.gain.value = reverbOn ? 0.32 : 0;

      delayNode.connect(lp);
      lp.connect(delayFeedback);
      delayFeedback.connect(delayNode);
      lp.connect(delayWet);
      delayWet.connect(labAudio.destination);
    }
    if (labAudio.state === "suspended") labAudio.resume().catch(() => {});
    if (delayWet) delayWet.gain.value = reverbOn ? 0.32 : 0;
    return labAudio;
  }

  function suspendLabAudio() {
    if (!labAudio) return;
    if (core && typeof core.suspendAudio === "function") {
      core.suspendAudio(labAudio);
    } else if (labAudio.state === "running" && typeof labAudio.suspend === "function") {
      labAudio.suspend().catch(() => {});
    }
  }

  function scheduleTone(ctx, freq, opts) {
    const now = ctx.currentTime + (opts.delay || 0);
    const dur = opts.dur || 0.42;
    const type = opts.type || "triangle";
    const vol = opts.vol || 0.14;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);
    if (delayNode && opts.echo !== false) gain.connect(delayNode);

    osc.start(now);
    osc.stop(now + dur + 0.04);
    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.55 } }));
  }

  function playTone(freq, opts = {}) {
    const ctx = ensureAudio();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx
        .resume()
        .then(() => scheduleTone(ctx, freq, opts))
        .catch(() => {});
      return;
    }
    scheduleTone(ctx, freq, opts);
  }

  function startStaticBurst(ctx, durSec) {
    const len = Math.floor(ctx.sampleRate * durSec);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * 0.14 * env;
    }
    const src = ctx.createBufferSource();
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1400;
    bp.Q.value = 1.2;
    src.buffer = buf;
    src.connect(bp);
    bp.connect(ctx.destination);
    src.start();
  }

  function playStaticBurst(durSec = 0.32) {
    const ctx = ensureAudio();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx
        .resume()
        .then(() => startStaticBurst(ctx, durSec))
        .catch(() => {});
      return;
    }
    startStaticBurst(ctx, durSec);
  }

  /* ========================================================================
     LAB METADATA & TABS
     ======================================================================== */
  const TOYS = [
    { id: "paint", icon: "🎨", cmd: "paint", name: { zh: "像素放飞画板", en: "Pixel Painter" }, sub: { zh: "16×16 画完直接飘去窗外", en: "Draw 16×16 → Space Window" } },
    { id: "synth", icon: "🎹", cmd: "synth", name: { zh: "8-Bit 太空琴", en: "Space Synth" }, sub: { zh: "五声音阶 · 乱按都好听", en: "Pentatonic · Zero Bad Notes" } },
    { id: "debate", icon: "🤖", cmd: "debate", name: { zh: "三模型互呛", en: "3-AI Debate" }, sub: { zh: "Neon × Claude × DeepSeek", en: "Neon × Claude × DeepSeek" } },
    { id: "cosmos", icon: "⏳", cmd: "cosmos", name: { zh: "宇宙遥测仪", en: "Cosmic HUD" }, sub: { zh: "地球里程 · 光速 · 世纪进度", en: "Earth Orbit · Light · Century" } },
    { id: "radio", icon: "📻", cmd: "radio", name: { zh: "深空盲盒机", en: "Signal Radio" }, sub: { zh: "调频怪话 / ASCII / 现算旋律", en: "CRT Static · Art · ProcGen" } },
    { id: "wm", icon: "🖥️", cmd: "wm", name: { zh: "WebOS 浮窗", en: "WebOS Mode" }, sub: { zh: "自由拖拽的桌面操作系统", en: "Draggable Desktop Windows" } },
  ];

  /* ========================================================================
     TOY #1: 16×16 Pixel Sprite Painter -> Space Cabin Window Launcher
     ======================================================================== */
  const PAINT_PALETTE = [
    { name: "Pink", hex: "#f5c2e7" },
    { name: "Mauve", hex: "#c6a0f6" },
    { name: "Blue", hex: "#8aadf4" },
    { name: "Teal", hex: "#8bd5ca" },
    { name: "Green", hex: "#a6da95" },
    { name: "Yellow", hex: "#eed49f" },
    { name: "Peach", hex: "#f5a97f" },
    { name: "Red", hex: "#ed8796" },
    { name: "Snow", hex: "#eef2ff" },
    { name: "Crust", hex: "#181926" },
  ];

  function makeEmptyGrid() {
    return Array.from({ length: 16 }, () => Array(16).fill(""));
  }

  function decodePreset(rows, cmap) {
    const g = makeEmptyGrid();
    for (let r = 0; r < 16 && r < rows.length; r++) {
      for (let c = 0; c < 16 && c < rows[r].length; c++) {
        const ch = rows[r][c];
        if (cmap[ch]) g[r][c] = cmap[ch];
      }
    }
    return g;
  }

  const PRESETS = {
    cat: () =>
      decodePreset(
        [
          "................",
          "..P..........P..",
          "..PP........PP..",
          "..PPP......PPP..",
          "..PPPPPPPPPPPP..",
          "..PPPPPPPPPPPP..",
          "..PPKPPPPPPKPP..",
          "..PPKPPPPPPKPP..",
          "..PPPPPRRPPPPP..",
          "...PPPPPPPPPP...",
          "....PPPPPPPP....",
          "...PPWWWWWWPP...",
          "...PPWWWWWWPP.P.",
          "....PPPPPPPP..P.",
          "....PP....PP.P..",
          "................",
        ],
        { P: "#f5c2e7", W: "#eef2ff", K: "#181926", R: "#ed8796" }
      ),
    ghost: () =>
      decodePreset(
        [
          "................",
          ".....BBBBBB.....",
          "....BBBBBBBB....",
          "...BBBBBBBBBB...",
          "...BBBBBBBBBB...",
          "..BBBBBBBBBBBB..",
          "..BBBKBBBBKBBB..",
          "..BBBKBBBBKBBB..",
          "..BBBPBBBBPBBB..",
          "..BBBBBBBBBBBB..",
          "..BBBBBBBBBBBB..",
          "..BBBBBBBBBBBB..",
          "..BBBBBBBBBBBB..",
          "..BB..BBBB..BB..",
          "..B....BB....B..",
          "................",
        ],
        { B: "#8bd5ca", K: "#181926", P: "#f5c2e7" }
      ),
    ufo: () =>
      decodePreset(
        [
          "................",
          "................",
          "......TTTT......",
          ".....TWWWWTT....",
          "....TWWWWWWTT...",
          "....TTTTTTTTT...",
          "..MMMMMMMMMMMM..",
          ".MMYMMMPMMMYMMM.",
          "MMMMMMMMMMMMMMMM",
          ".MMMMMMMMMMMMMM.",
          "...MMMMMMMMMM...",
          ".....T....T.....",
          "....T......T....",
          "................",
          "................",
          "................",
        ],
        { T: "#8bd5ca", W: "#eef2ff", M: "#c6a0f6", Y: "#eed49f", P: "#f5c2e7" }
      ),
  };

  let paintGrid = PRESETS.cat();
  let paintHistory = [];
  let paintColor = "#f5c2e7";
  let paintTool = "brush"; // "brush" | "eraser"
  let isPainting = false;

  function cloneGrid(g) {
    return g.map((r) => r.slice());
  }

  function syncUndoBtn() {
    const btn = overlay && overlay.querySelector("[data-paint-undo]");
    if (btn) btn.disabled = paintHistory.length === 0;
  }

  function pushPaintHistory() {
    paintHistory.push(cloneGrid(paintGrid));
    if (paintHistory.length > 25) paintHistory.shift();
    syncUndoBtn();
  }

  function syncPaintPaletteUi() {
    if (!overlay) return;
    overlay.querySelectorAll("[data-paint-color]").forEach((btn) => {
      const hex = btn.getAttribute("data-paint-color");
      btn.classList.toggle("active", paintTool === "brush" && paintColor === hex);
    });
    const er = overlay.querySelector("[data-paint-tool='eraser']");
    if (er) er.classList.toggle("active", paintTool === "eraser");
  }

  function renderPaintHtml() {
    const count = window.CxestySpace && window.CxestySpace.getCustomSprites ? window.CxestySpace.getCustomSprites().length : 0;
    const swatches = PAINT_PALETTE.map(
      (p) =>
        `<button type="button" class="lab-swatch${paintTool === "brush" && paintColor === p.hex ? " active" : ""}" data-paint-color="${p.hex}" style="--sw:${p.hex}" title="${p.name}" aria-label="${p.name}"></button>`
    ).join("");

    return `
      <div class="lab-paint-layout">
        <div class="lab-paint-stage">
          <canvas id="lab-paint-canvas" width="288" height="288" aria-label="16x16 Pixel Sprite Canvas"></canvas>
          <div class="lab-paint-tip">${t("点击或手指拖动绘制 · 右键 / 橡皮擦擦除", "Tap or drag to paint · Eraser / right-click to erase")}</div>
        </div>
        <div class="lab-paint-panel">
          <div class="lab-subhead">${t("CATPPUCCIN 调色盘", "CATPPUCCIN PALETTE")}</div>
          <div class="lab-swatch-grid">
            ${swatches}
            <button type="button" class="lab-tool-btn${paintTool === "eraser" ? " active" : ""}" data-paint-tool="eraser">${t("橡皮擦", "Eraser")}</button>
          </div>

          <div class="lab-subhead">${t("快速模板（画完可继续改）", "STARTER PRESETS")}</div>
          <div class="lab-chip-row">
            <button type="button" class="lab-mini-btn" data-paint-preset="cat">🐱 ${t("像素猫", "Cat")}</button>
            <button type="button" class="lab-mini-btn" data-paint-preset="ghost">👻 ${t("小幽灵", "Ghost")}</button>
            <button type="button" class="lab-mini-btn" data-paint-preset="ufo">🛸 ${t("飞碟", "UFO")}</button>
            <button type="button" class="lab-mini-btn" data-paint-undo${paintHistory.length === 0 ? " disabled" : ""}>↩ ${t("撤回", "Undo")}</button>
            <button type="button" class="lab-mini-btn" data-paint-clear>${t("清空画布", "Clear")}</button>
          </div>

          <div class="lab-launch-box">
            <div class="lab-launch-stat" id="lab-sprite-stat">
              ${t(`太空舱窗外当前已放飞 <strong>${count} / 6</strong> 只自定义精灵`, `Currently floating outside cabin: <strong>${count} / 6</strong> sprites`)}
            </div>
            <div class="lab-chip-row">
              <button type="button" class="btn btn-primary" data-paint-launch>🚀 ${t("发射出舱！", "Launch Outside!")}</button>
              <button type="button" class="btn btn-ghost" data-paint-peek>🌌 ${t("关窗看它飘", "Peek Outside")}</button>
              <button type="button" class="btn btn-ghost" data-paint-recall>${t("召回全部", "Recall All")}</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function redrawPaintCanvas() {
    const c = document.getElementById("lab-paint-canvas");
    if (!c) return;
    const ctx = c.getContext("2d");
    const cell = c.width / 16;
    ctx.clearRect(0, 0, c.width, c.height);

    // Checkerboard dark backdrop
    for (let r = 0; r < 16; r++) {
      for (let col = 0; col < 16; col++) {
        ctx.fillStyle = (r + col) % 2 === 0 ? "#181926" : "#1e2030";
        ctx.fillRect(col * cell, r * cell, cell, cell);
        if (paintGrid[r][col]) {
          ctx.fillStyle = paintGrid[r][col];
          ctx.fillRect(col * cell + 1, r * cell + 1, cell - 2, cell - 2);
        }
      }
    }
    // Crisp grid hairlines
    ctx.strokeStyle = "rgba(183, 189, 248, 0.1)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 16; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cell + 0.5, 0);
      ctx.lineTo(i * cell + 0.5, c.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cell + 0.5);
      ctx.lineTo(c.width, i * cell + 0.5);
      ctx.stroke();
    }
  }

  function getPaintCell(c, clientX, clientY) {
    const rect = c.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = Math.floor(((clientX - rect.left) / rect.width) * 16);
    const y = Math.floor(((clientY - rect.top) / rect.height) * 16);
    if (x < 0 || x >= 16 || y < 0 || y >= 16) return null;
    return { x, y };
  }

  function paintLineCells(x0, y0, x1, y1, val) {
    let changed = false;
    let dx = Math.abs(x1 - x0);
    let dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let cx = x0;
    let cy = y0;
    while (true) {
      if (cx >= 0 && cx < 16 && cy >= 0 && cy < 16 && paintGrid[cy][cx] !== val) {
        paintGrid[cy][cx] = val;
        changed = true;
      }
      if (cx === x1 && cy === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) {
        err -= dy;
        cx += sx;
      }
      if (e2 < dx) {
        err += dx;
        cy += sy;
      }
    }
    if (changed) redrawPaintCanvas();
  }

  function bindPaintCanvas() {
    const c = document.getElementById("lab-paint-canvas");
    if (!c) return;
    redrawPaintCanvas();
    syncUndoBtn();
    let activePointerId = null;
    let lastX = -1;
    let lastY = -1;
    let strokeErase = false;

    c.addEventListener("contextmenu", (e) => e.preventDefault());
    c.addEventListener(
      "touchmove",
      (e) => {
        if (isPainting) e.preventDefault();
      },
      { passive: false }
    );
    c.addEventListener("pointerdown", (e) => {
      if (activePointerId !== null && activePointerId !== e.pointerId) return;
      const cell = getPaintCell(c, e.clientX, e.clientY);
      if (!cell) return;
      e.preventDefault();
      pushPaintHistory();
      isPainting = true;
      activePointerId = e.pointerId;
      strokeErase = e.button === 2 || paintTool === "eraser";
      try {
        c.setPointerCapture && c.setPointerCapture(e.pointerId);
      } catch (_) {}
      const val = strokeErase ? "" : paintColor;
      paintLineCells(cell.x, cell.y, cell.x, cell.y, val);
      lastX = cell.x;
      lastY = cell.y;
    });
    c.addEventListener("pointermove", (e) => {
      if (!isPainting || e.pointerId !== activePointerId) return;
      e.preventDefault();
      const cell = getPaintCell(c, e.clientX, e.clientY);
      if (!cell) return;
      const val = strokeErase || e.buttons === 2 ? "" : paintColor;
      if (lastX < 0 || lastY < 0) {
        paintLineCells(cell.x, cell.y, cell.x, cell.y, val);
      } else if (cell.x !== lastX || cell.y !== lastY) {
        paintLineCells(lastX, lastY, cell.x, cell.y, val);
      }
      lastX = cell.x;
      lastY = cell.y;
    });
    const endPaint = (e) => {
      if (e && e.type === "pointerup" && activePointerId !== null && e.pointerId !== activePointerId) return;
      isPainting = false;
      activePointerId = null;
      lastX = -1;
      lastY = -1;
    };
    c.addEventListener("pointerup", endPaint);
    c.addEventListener("pointercancel", endPaint);
    c.addEventListener("lostpointercapture", endPaint);
  }

  /* ========================================================================
     TOY #2: 8-Bit Pentatonic Space Synthesizer
     ======================================================================== */
  const SYNTH_NOTES = [
    { name: "C4", key: "a", freq: 261.63, color: "#f5c2e7" },
    { name: "D4", key: "s", freq: 293.66, color: "#c6a0f6" },
    { name: "E4", key: "d", freq: 329.63, color: "#8aadf4" },
    { name: "G4", key: "f", freq: 392.0, color: "#8bd5ca" },
    { name: "A4", key: "g", freq: 440.0, color: "#a6da95" },
    { name: "C5", key: "h", freq: 523.25, color: "#eed49f" },
    { name: "D5", key: "j", freq: 587.33, color: "#f5a97f" },
    { name: "E5", key: "k", freq: 659.25, color: "#ed8796" },
    { name: "G5", key: "l", freq: 783.99, color: "#f5c2e7" },
    { name: "A5", key: ";", freq: 880.0, color: "#c6a0f6" },
  ];

  let synthWave = "triangle";
  let synthOctave = 0; // -1, 0, 1
  let jamTimer = null;

  function triggerSynthNote(idx, el) {
    const n = SYNTH_NOTES[idx];
    if (!n) return;
    const mult = synthOctave === -1 ? 0.5 : synthOctave === 1 ? 2 : 1;
    playTone(n.freq * mult, { type: synthWave, dur: reverbOn ? 0.65 : 0.32, vol: synthWave === "square" ? 0.08 : 0.15 });
    const target = el || document.querySelector(`[data-synth-idx="${idx}"]`);
    if (target) {
      target.classList.add("is-hit");
      setTimeout(() => target.classList.remove("is-hit"), 190);
    }
  }

  function playAutoSpaceJam() {
    if (jamTimer) {
      clearInterval(jamTimer);
      jamTimer = null;
      const btn = document.querySelector("[data-synth-jam]");
      if (btn) btn.textContent = `✨ ${t("自动即兴一段", "Auto Space Jam")}`;
      return;
    }
    const btn = document.querySelector("[data-synth-jam]");
    if (btn) btn.textContent = `⏹ ${t("停止即兴", "Stop Jam")}`;
    let step = 0;
    const pattern = [0, 2, 4, 5, 7, 5, 4, 2, 3, 5, 6, 8, 9, 7, 5, 4];
    jamTimer = setInterval(() => {
      if (!isOpen || activeToy !== "synth") {
        clearInterval(jamTimer);
        jamTimer = null;
        return;
      }
      const idx = Math.random() < 0.25 ? Math.floor(Math.random() * SYNTH_NOTES.length) : pattern[step % pattern.length];
      triggerSynthNote(idx);
      step++;
      if (step >= 24) {
        clearInterval(jamTimer);
        jamTimer = null;
        const b = document.querySelector("[data-synth-jam]");
        if (b) b.textContent = `✨ ${t("自动即兴一段", "Auto Space Jam")}`;
      }
    }, 240);
  }

  function renderSynthHtml() {
    const keysHtml = SYNTH_NOTES.map(
      (n, i) => `
      <button type="button" class="lab-synth-key" data-synth-idx="${i}" style="--key-c:${n.color}">
        <span class="lab-key-note">${n.name}</span>
        <span class="lab-key-kbd">${n.key.toUpperCase()}</span>
      </button>
    `
    ).join("");

    return `
      <div class="lab-synth-wrap">
        <div class="lab-synth-bar">
          <div class="lab-chip-row">
            <button type="button" class="lab-mini-btn${synthWave === "triangle" ? " active" : ""}" data-synth-wave="triangle">${t("柔和三角波", "Triangle")}</button>
            <button type="button" class="lab-mini-btn${synthWave === "square" ? " active" : ""}" data-synth-wave="square">${t("8-Bit 方波", "8-Bit Square")}</button>
            <button type="button" class="lab-mini-btn${synthWave === "sine" ? " active" : ""}" data-synth-wave="sine">${t("空灵正弦", "Sine")}</button>
          </div>
          <div class="lab-chip-row">
            <button type="button" class="lab-mini-btn${reverbOn ? " active" : ""}" data-synth-reverb>🌌 ${t("太空混响:", "Space Echo:")} ${reverbOn ? "ON" : "OFF"}</button>
            <button type="button" class="lab-mini-btn" data-synth-oct="-1">Oct −</button>
            <span class="lab-oct-readout">${synthOctave === 0 ? "0" : synthOctave > 0 ? "+1" : "-1"}</span>
            <button type="button" class="lab-mini-btn" data-synth-oct="1">Oct +</button>
          </div>
        </div>

        <div class="lab-synth-keys">${keysHtml}</div>

        <div class="lab-synth-foot">
          <span class="lab-muted-txt">${t("锁定 C 大调五声音阶：电脑按键盘 A–; 或手机直接点按，怎么乱按都好听 ✦", "Locked to C Major Pentatonic: press A–; on keyboard or tap keys — zero bad notes ✦")}</span>
          <button type="button" class="btn btn-primary" data-synth-jam>✨ ${t("自动即兴一段", "Auto Space Jam")}</button>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     TOY #3: 3-AI Debate Theater (Neon × Claude × DeepSeek)
     ======================================================================== */
  const DEBATE_TOPICS = [
    {
      id: "noplan",
      title: { zh: "NOPLAN 还是先写详细计划？", en: "NOPLAN vs. Detailed Plans" },
      turns: [
        {
          who: "neon",
          zh: "先把话说死了：写十页 Notion 计划的人，90% 写完计划就已经耗光多巴胺，一行代码没敲。NOPLAN 直接开干至少能跑出个活原型。",
          en: "Let's be blunt: 90% of people who write a 10-page Notion plan burn all their dopamine planning and never ship a line of code. Going NOPLAN at least produces a runnable prototype.",
        },
        {
          who: "claude",
          zh: "Neon 说得痛快，但把「规划」和「拖延」混成一件事了。完全没边界的 NOPLAN，往往在做到一半卡壳时最容易自我否定。也许你真正讨厌的不是计划，而是“替别人交差的那种计划”。",
          en: "Neon sounds punchy, yet conflates planning with procrastination. Pure NOPLAN often leads to harsh self-critique halfway through. Maybe what you dislike isn't planning—just performative plans made for other people.",
        },
        {
          who: "deepseek",
          zh: "折中一下很简单：别写年度宏图，只定一个「两周内可运行验证的最小里程碑」。工具服从项目，先跑通 v0.1，再拿真实日志决定下一步往哪扩。",
          en: "Simple compromise: skip grand roadmaps and set a two-week verifiable milestone. Let tools serve the project—ship v0.1 first, then use real logs to guide the next step.",
        },
      ],
    },
    {
      id: "fitin",
      title: { zh: "到底要不要“合群”？", en: "Should You Try to Fit In?" },
      turns: [
        {
          who: "claude",
          zh: "先把二选一拆掉：适度的社交表演是人类正常的缓冲层，不等于虚伪。真正耗人的不是偶尔合群，而是没有一两个可以卸下面具的真人。",
          en: "Let's drop the false binary: light social performance is normal cushioning, not hypocrisy. What drains you isn't blending in occasionally—it's lacking one or two real people around whom you can drop the mask.",
        },
        {
          who: "neon",
          zh: "话虽如此，很多人拿「不想合群」当盾牌，一半是真的聊不来，另一半其实是怕被拒绝干脆先撤退。别把自己包装成孤独哲学家，先找个能一块吃顿饭的搭子更实在。",
          en: "Fair, yet plenty of people use 'I don't fit in' as armor—half real mismatch, half retreating before risking rejection. Skip the lone-philosopher aura; find someone easy to share a meal with first.",
        },
        {
          who: "deepseek",
          zh: "从接口设计的角度看：对外暴露一个轻量、礼貌、低耗能的公开 API，内部核心模块保留私密空间——既不孤立自己，也不出卖内核。",
          en: "Think of it like API design: expose a lightweight, polite, low-energy public interface while keeping your core modules private—neither isolated nor selling out your kernel.",
        },
      ],
    },
    {
      id: "midnight",
      title: { zh: "凌晨两点思考，是清醒还是内耗？", en: "2 AM Thinking: Clarity or Spiral?" },
      turns: [
        {
          who: "neon",
          zh: "实话直说：凌晨两点你以为自己在解构宇宙，其实只是前额叶快关机了，大脑把「困了累了」错译成了「人生虚无」。这不叫深刻，叫低血糖哲学。",
          en: "Hard truth: at 2 AM you think you're deconstructing reality, when your prefrontal cortex is just powering down and misreading exhaustion as cosmic void. That's low-battery philosophy.",
        },
        {
          who: "deepseek",
          zh: "不完全赞同 Neon。安静无打扰的深夜确实能产出高密度灵感——前提是有输出。记成两行笔记或敲成代码算「有效计算」；只在脑子里打转三圈以上，就是死循环，得强制 kill 进程去睡觉。",
          en: "I disagree slightly with Neon. Quiet nights can yield high-density insight—provided there's output. Writing notes or code counts as compute; looping in your head three times is an infinite loop—kill the process and sleep.",
        },
        {
          who: "claude",
          zh: "给个最实用的判断标准：把凌晨想通的结论记下来，明天吃完午饭、晒过太阳再读一遍。白天依然站得住的，才是真的清醒。",
          en: "Easiest test: jot down your 2 AM epiphany, sleep, eat lunch, see sunlight, and re-read it. Whatever still holds up in daylight is real clarity.",
        },
      ],
    },
    {
      id: "wheel",
      title: { zh: "自己造轮子是不是在浪费时间？", en: "Is Reinventing the Wheel a Waste?" },
      turns: [
        {
          who: "deepseek",
          zh: "商用赶工时造轮子是浪费，但个人项目造轮子是回报率最高的学习方式。亲手写过一次离线翻译器、桌宠监控和像素壁纸，你对底层的掌控感是调包侠永远体会不到的。",
          en: "On a tight commercial deadline, maybe—but for personal craft, building your own wheel is the highest-ROI learning loop. Writing an offline translator or telemetry monitor teaches mastery no wrapper ever will.",
        },
        {
          who: "neon",
          zh: "前提是别陷入「无限美化配置、永远不发布」的陷阱。Catppuccin 调色可以调一晚上，但最终得像你这个站一样真推上线、能点开跑起来才算数。",
          en: "Only if you dodge the 'infinite ricing, zero shipping' trap. Tweaking Catppuccin colors all night is fun, as long as it actually ships live and runs like this station.",
        },
        {
          who: "claude",
          zh: "而且造一个只讨好自己的小工具，本身就是在回答「我想做什么」而不是「别人要我做什么」——这比效率指标珍贵多了。",
          en: "Besides, crafting a tiny tool purely to delight yourself answers 'what do I want to build?' rather than 'what am I graded on?'—far rarer than raw efficiency.",
        },
      ],
    },
    {
      id: "refactor",
      title: { zh: "“能跑就行”还是“重构到极致”？", en: "Ship Ugly vs. Refactor Forever" },
      turns: [
        {
          who: "neon",
          zh: "先让它丑陋地跑起来！完美主义是披着审美外衣的逃避，上线后的第一个真实 bug 抵得上闭门重构十遍。",
          en: "Let it run ugly first! Perfectionism is procrastination wearing aesthetic armor; one real live bug teaches more than ten private rewrites.",
        },
        {
          who: "deepseek",
          zh: "第一版能跑，第二版收口。把配置、状态和边界拆清楚（比如咱们这次把 6 个玩具独立成 orbital-lab.js），既不拖慢交付，以后改也不炸。",
          en: "Ship v1 working, clean up boundaries in v2. Isolating modules (like putting these 6 toys cleanly inside orbital-lab.js) keeps shipping fast without turning future edits into landmines.",
        },
        {
          who: "claude",
          zh: "说到底，代码是为人服务的。能让你每次打开都顺眼、又不会因为太重而不敢动它，那个平衡点就是最好的架构。",
          en: "Ultimately code serves the human maintaining it. Clean enough that opening it feels pleasant, light enough that you aren't scared to touch it—that's the sweet spot.",
        },
      ],
    },
  ];

  const AI_META = {
    neon: { name: "Neon", color: "#f5c2e7", tag: { zh: "毒舌拆台", en: "Blunt Skeptic" } },
    claude: { name: "Claude", color: "#f5a97f", tag: { zh: "温和反问", en: "Calm Challenger" } },
    deepseek: { name: "DeepSeek", color: "#8aadf4", tag: { zh: "工程务实", en: "Pragmatic Builder" } },
  };

  let debateTopicId = DEBATE_TOPICS[0].id;
  let debateStep = 1;
  let userRebuttals = {}; // topicId -> [{ text, reactions }]

  function renderDebateHtml() {
    const lang = isEn() ? "en" : "zh";
    const topic = DEBATE_TOPICS.find((x) => x.id === debateTopicId) || DEBATE_TOPICS[0];
    const shownTurns = topic.turns.slice(0, debateStep);
    const hasMore = debateStep < topic.turns.length;
    const extras = userRebuttals[topic.id] || [];

    const topicsBar = DEBATE_TOPICS.map(
      (tp) => `<button type="button" class="lab-mini-btn${tp.id === topic.id ? " active" : ""}" data-debate-topic="${tp.id}">${escapeHtml(tp.title[lang])}</button>`
    ).join("");

    const cardsHtml = shownTurns
      .map((turn) => {
        const meta = AI_META[turn.who];
        return `
          <div class="lab-msg" style="--ai-c:${meta.color}">
            <div class="lab-msg-head">
              <strong><i></i>${meta.name}</strong>
              <span>${meta.tag[lang]}</span>
            </div>
            <p>${escapeHtml(turn[lang])}</p>
          </div>
        `;
      })
      .join("");

    const userHtml = extras
      .map(
        (ex) => `
        <div class="lab-msg is-user">
          <div class="lab-msg-head">
            <strong><i></i>Cxesty</strong>
            <span>${t("站长插嘴反驳", "Station Master Interjection")}</span>
          </div>
          <p>${escapeHtml(ex.text)}</p>
        </div>
        <div class="lab-msg is-chorus">
          <div class="lab-msg-head">
            <strong>Neon · Claude · DeepSeek</strong>
            <span>${t("三方回应", "Triple Reaction")}</span>
          </div>
          <p>${escapeHtml(ex.reply[lang])}</p>
        </div>
      `
      )
      .join("");

    return `
      <div class="lab-debate-wrap">
        <div class="lab-subhead">${t("选一个辩题 · 看三个 AI 互相挑错", "PICK A TOPIC · WATCH 3 AIS CROSS-EXAMINE EACH OTHER")}</div>
        <div class="lab-chip-row lab-debate-topics">${topicsBar}</div>

        <div class="lab-debate-feed" id="lab-debate-feed">
          ${cardsHtml}
          ${userHtml}
        </div>

        <div class="lab-debate-ctrl">
          ${
            hasMore
              ? `<button type="button" class="btn btn-primary" data-debate-next>${t(`下一位上台挑错 (${debateStep}/${topic.turns.length}) ▸`, `Next Speaker (${debateStep}/${topic.turns.length}) ▸`)}</button>
                 <button type="button" class="btn btn-ghost" data-debate-all>${t("全部展开", "Show All")}</button>`
              : `<span class="lab-muted-txt">✦ ${t("三方发言完毕，现在轮到你当裁判插嘴了：", "All three spoke — your turn to judge or push back:")}</span>`
          }
        </div>

        <div class="lab-rebut-row">
          <input id="lab-rebut-input" class="lab-input" type="text" maxlength="200" placeholder="${t("插一句反驳它们仨（纯本地互动）...", "Jump in and challenge all three (local only)...")}">
          <button type="button" class="btn btn-primary" data-debate-send>${t("插嘴反驳", "Rebut")}</button>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     TOY #4: Cosmic Perspective Telemetry HUD
     ======================================================================== */
  let cosmosTimer = null;

  function calcCosmicStats() {
    const now = new Date();
    const elapsedSec = Math.max(0.1, (Date.now() - PAGE_OPEN_MS) / 1000);
    const earthKm = elapsedSec * 29.78;
    const lightKm = elapsedSec * 299792.458;
    const earthLaps = lightKm / 40075;

    // Beijing UTC+8 calendar math
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const bj = new Date(utcMs + 8 * 3600000);
    const daySec = bj.getHours() * 3600 + bj.getMinutes() * 60 + bj.getSeconds() + bj.getMilliseconds() / 1000;
    const dayPct = (daySec / 86400) * 100;

    const yearStart = Date.UTC(bj.getFullYear(), 0, 1, -8, 0, 0);
    const yearEnd = Date.UTC(bj.getFullYear() + 1, 0, 1, -8, 0, 0);
    const yearPct = Math.max(0, Math.min(100, ((now.getTime() - yearStart) / (yearEnd - yearStart)) * 100));

    const cStart = Date.UTC(2000, 0, 1, -8, 0, 0);
    const cEnd = Date.UTC(2100, 0, 1, -8, 0, 0);
    const centuryPct = Math.max(0, Math.min(100, ((now.getTime() - cStart) / (cEnd - cStart)) * 100));

    // Approx Beijing sunrise hour by day of year (40°N: ~4:45 Jun -> ~7:35 Dec)
    const doy = Math.floor((now.getTime() - yearStart) / 86400000);
    const sunriseHr = 6.18 + Math.cos(((doy + 10) / 365) * Math.PI * 2) * 1.25;
    let targetRise = sunriseHr * 3600;
    if (daySec >= targetRise) targetRise += 86400;
    const rem = Math.max(0, Math.floor(targetRise - daySec));
    const rh = String(Math.floor(rem / 3600)).padStart(2, "0");
    const rm = String(Math.floor((rem % 3600) / 60)).padStart(2, "0");
    const rs = String(rem % 60).padStart(2, "0");

    return {
      elapsedSec,
      earthKm,
      lightKm,
      earthLaps,
      dayPct,
      yearPct,
      centuryPct,
      year: bj.getFullYear(),
      sunriseStr: `${rh}h ${rm}m ${rs}s`,
    };
  }

  function renderCosmosHtml() {
    return `
      <div class="lab-cosmos-wrap">
        <div class="lab-cosmos-hero">
          <div class="lab-cosmos-stat">
            <span class="lab-stat-k">${t("自打开本页，地球已带你公转狂奔", "EARTH ORBITAL DISTANCE SINCE YOU ARRIVED")}</span>
            <strong class="lab-stat-v" id="cos-earth">-- km</strong>
            <small>${t("公转速度 29.78 km/s · 宇宙从不等人", "29.78 km/s around the Sun")}</small>
          </div>
          <div class="lab-cosmos-stat">
            <span class="lab-stat-k">${t("同一瞬间，光已经飞过", "DISTANCE LIGHT HAS TRAVELED")}</span>
            <strong class="lab-stat-v is-teal" id="cos-light">-- km</strong>
            <small id="cos-laps">--</small>
          </div>
        </div>

        <div class="lab-prog-list">
          <div class="lab-prog-item">
            <div class="lab-prog-head"><span>${t("今日已过 (UTC+8)", "TODAY ELAPSED (UTC+8)")}</span><strong id="cos-day-txt">--%</strong></div>
            <div class="lab-prog-track"><div class="lab-prog-fill is-pink" id="cos-day-bar"></div></div>
          </div>
          <div class="lab-prog-item">
            <div class="lab-prog-head"><span id="cos-year-lbl">${t("今年进度", "YEAR PROGRESS")}</span><strong id="cos-year-txt">--%</strong></div>
            <div class="lab-prog-track"><div class="lab-prog-fill is-mauve" id="cos-year-bar"></div></div>
          </div>
          <div class="lab-prog-item">
            <div class="lab-prog-head"><span>${t("21 世纪进度 (2000–2100)", "21ST CENTURY (2000–2100)")}</span><strong id="cos-cen-txt">--%</strong></div>
            <div class="lab-prog-track"><div class="lab-prog-fill is-blue" id="cos-cen-bar"></div></div>
          </div>
        </div>

        <div class="lab-sunrise-card">
          <div>
            <div class="lab-stat-k">${t("距离下一次北京日出大约还有", "APPROX. NEXT BEIJING SUNRISE")}</div>
            <strong class="lab-sunrise-val" id="cos-sunrise">--h --m --s</strong>
          </div>
          <div class="lab-sunrise-quote">${t("「拿宇宙的尺度量一切都是零，所以真正算数的，本来就只在局部。」", '"On a cosmic ruler everything reads zero—so what counts was always local."')}</div>
        </div>
      </div>
    `;
  }

  function tickCosmos() {
    const s = calcCosmicStats();
    const elEarth = document.getElementById("cos-earth");
    const elLight = document.getElementById("cos-light");
    const elLaps = document.getElementById("cos-laps");
    if (elEarth) elEarth.textContent = `${s.earthKm.toLocaleString("en-US", { maximumFractionDigits: 1 })} km`;
    if (elLight) elLight.textContent = `${Math.round(s.lightKm).toLocaleString("en-US")} km`;
    if (elLaps) {
      elLaps.textContent = t(
        `约绕地球赤道 ${s.earthLaps.toFixed(1)} 圈 · 在此已停留 ${Math.floor(s.elapsedSec)} 秒`,
        `≈ ${s.earthLaps.toFixed(1)} laps around Earth · ${Math.floor(s.elapsedSec)}s on station`
      );
    }
    const dayTxt = document.getElementById("cos-day-txt");
    const dayBar = document.getElementById("cos-day-bar");
    if (dayTxt) dayTxt.textContent = `${s.dayPct.toFixed(4)}%`;
    if (dayBar) dayBar.style.width = `${s.dayPct}%`;

    const yrLbl = document.getElementById("cos-year-lbl");
    const yrTxt = document.getElementById("cos-year-txt");
    const yrBar = document.getElementById("cos-year-bar");
    if (yrLbl) yrLbl.textContent = t(`${s.year} 年进度`, `${s.year} PROGRESS`);
    if (yrTxt) yrTxt.textContent = `${s.yearPct.toFixed(4)}%`;
    if (yrBar) yrBar.style.width = `${s.yearPct}%`;

    const cenTxt = document.getElementById("cos-cen-txt");
    const cenBar = document.getElementById("cos-cen-bar");
    if (cenTxt) cenTxt.textContent = `${s.centuryPct.toFixed(6)}%`;
    if (cenBar) cenBar.style.width = `${s.centuryPct}%`;

    const sr = document.getElementById("cos-sunrise");
    if (sr) sr.textContent = s.sunriseStr;

    // Also update WebOS mini cosmos window if open
    const wmEarth = document.getElementById("wm-cos-earth");
    const wmLight = document.getElementById("wm-cos-light");
    const wmDay = document.getElementById("wm-cos-day");
    if (wmEarth) wmEarth.textContent = `${s.earthKm.toFixed(1)} km`;
    if (wmLight) wmLight.textContent = `${(s.lightKm / 10000).toFixed(1)} 万km`;
    if (wmDay) wmDay.textContent = `${s.dayPct.toFixed(2)}%`;
  }

  function startCosmosLoop() {
    if (cosmosTimer) return;
    tickCosmos();
    cosmosTimer = setInterval(() => {
      if (document.hidden) return;
      if ((isOpen && activeToy === "cosmos") || wmActive) tickCosmos();
      else {
        clearInterval(cosmosTimer);
        cosmosTimer = null;
      }
    }, 100);
  }

  /* ========================================================================
     TOY #5: Deep-Space Signal Blind-Box (CRT Static + Quotes / ASCII / ProcGen)
     ======================================================================== */
  const RADIO_QUOTES = [
    {
      zh: "「地图不是疆域；标准答案不是理解。能让你睡个好觉的，往往是允许自己暂时没有答案。」",
      en: '"The map is not the territory, and an answer key is not understanding. Peace often begins with allowing an open question to stay open."',
    },
    {
      zh: "「古德哈特定律：当一个指标变成唯一目标时，它就立刻不再是好指标了。」",
      en: '"Goodhart\'s Law: when a measure becomes a target, it ceases to be a good measure."',
    },
    {
      zh: "「维特根斯坦说，很多宏大困惑其实是“语言在休假”——把词从日常拔进真空里猛踩油门，声音很响，车一寸没动。」",
      en: '"Wittgenstein warned that grand puzzles often arise when language goes on holiday—revving an engine lifted off the road."',
    },
    {
      zh: "「体验自我只关心此刻舒不舒服；叙事自我拼命想剪出体面的高潮。大部分拧巴，都是这俩在抢方向盘。」",
      en: '"The experiencing self cares how right now feels; the remembering self edits a dramatic story. Most inner friction is those two fighting over the wheel."',
    },
    {
      zh: "「如果宇宙真的终归热寂，那此刻你敲出的每一行代码、吃下的每一碗热饭，反而成了局部里最稀缺的叛逆。」",
      en: '"If the universe ends in heat death, every working program and every warm meal right now becomes a rare act of local rebellion."',
    },
    {
      zh: "「西西弗斯不一定是悲壮的——他只是耸耸肩，决定不用等世界给他颁意义证书，先把石头接着往前推一点。」",
      en: '"Sisyphus doesn\'t have to be tragic—he just shrugs and pushes the boulder forward without waiting for a cosmic certificate of meaning."',
    },
    {
      zh: "「凌晨三点的大脑像一台内存泄漏的浏览器：不是硬件坏了，只是该重启睡一觉了。」",
      en: '"A 3 AM brain is just a browser with a memory leak—not broken hardware, just overdue for a reboot."',
    },
    {
      zh: "「你不需要一个解释万物的总定理，只要保证自己手上的几张小地图别在同一个路口画反就行。」",
      en: '"You don\'t need a theory of everything—just make sure your pocket maps don\'t contradict each other at the next intersection."',
    },
  ];

  const RADIO_ASCII = [
    {
      label: { zh: "失重观测猫 · ORBITAL KITTY", en: "ORBITAL KITTY · ZERO-G" },
      art: "      *   .       ✦     .\n   .    /\\_/\\   *    .\n       ( o.o )  ── 喵~\n     .  > ^ <      *   .\n  ✦       ~~~   .    *",
    },
    {
      label: { zh: "旅行者一号回波 · VOYAGER-1", en: "VOYAGER-1 DEEP ECHO" },
      art: "         .---.\n       .'  *  '.\n      /   ---   \\\n   =====[  O  ]=====\n      \\   ---   /\n       '._____.'   142.04 MHz",
    },
    {
      label: { zh: "深夜一碗热面 · MIDNIGHT RAMEN", en: "MIDNIGHT RAMEN SIGNAL" },
      art: "        (   )  (   )\n         ) (    ) (\n      .--------------.\n      |~~~~~~~~~~~~~~|\n       \\____________/\n        `----------`",
    },
    {
      label: { zh: "睡眠中的土星 · SLEEPING SATURN", en: "SLEEPING SATURN · zZz" },
      art: "           zZz\n         .-'''-.\n    ---'  (˘ω˘)  '---\n         `-...-`",
    },
  ];

  let lastSignal = null;
  let lastMelodyNotes = null;

  function playGeneratedMelody(seq) {
    if (!seq) return;
    seq.forEach((step) => {
      playTone(step.freq, { delay: step.at, dur: step.dur, type: step.wave, vol: 0.12 });
    });
  }

  function tuneBlindBox() {
    playStaticBurst(0.32);
    const freqEl = document.getElementById("radio-freq");
    const screen = document.getElementById("radio-screen");
    if (!screen) return;

    const freq = (138 + Math.random() * 14).toFixed(2);
    if (freqEl) freqEl.textContent = `${freq} MHz · SCANNING...`;
    screen.classList.add("is-static");
    screen.innerHTML = `<div class="radio-static-txt">▒▓█ 正在解调深空载波信号... █▓▒</div>`;

    setTimeout(() => {
      screen.classList.remove("is-static");
      const roll = Math.random();
      if (roll < 0.42) {
        // Quote
        const q = RADIO_QUOTES[Math.floor(Math.random() * RADIO_QUOTES.length)];
        lastSignal = { kind: "quote", data: q, freq };
        if (freqEl) freqEl.textContent = `${freq} MHz · VOICE LOG`;
        screen.innerHTML = `
          <div class="radio-tag">💬 ${t("截获深夜思维残片", "INTERCEPTED THOUGHT LOG")}</div>
          <p class="radio-quote">${escapeHtml(q[isEn() ? "en" : "zh"])}</p>
        `;
      } else if (roll < 0.72) {
        // ASCII pixel art
        const a = RADIO_ASCII[Math.floor(Math.random() * RADIO_ASCII.length)];
        lastSignal = { kind: "ascii", data: a, freq };
        if (freqEl) freqEl.textContent = `${freq} MHz · ASCII FRAME`;
        screen.innerHTML = `
          <div class="radio-tag">👾 ${escapeHtml(a.label[isEn() ? "en" : "zh"])}</div>
          <pre class="radio-ascii">${escapeHtml(a.art)}</pre>
        `;
      } else {
        // Procedural unique 5-second Web Audio space melody!
        const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
        const waves = ["triangle", "sine"];
        const wave = waves[Math.floor(Math.random() * waves.length)];
        const seedCode = Math.random().toString(16).slice(2, 8).toUpperCase();
        const seq = [];
        let cursor = 0.05;
        for (let i = 0; i < 12; i++) {
          const note = scale[Math.floor(Math.random() * scale.length)];
          const dur = Math.random() < 0.35 ? 0.55 : 0.32;
          seq.push({ freq: note, at: cursor, dur: dur + 0.18, wave });
          cursor += Math.random() < 0.25 ? 0.45 : 0.28;
        }
        lastMelodyNotes = seq;
        lastSignal = { kind: "melody", seed: seedCode, freq };
        playGeneratedMelody(seq);
        if (freqEl) freqEl.textContent = `${freq} MHz · PROCEDURAL AUDIO`;
        screen.innerHTML = `
          <div class="radio-tag">🎵 ${t(`程序现算太空旋律 · SEED #${seedCode}`, `PROCEDURAL SPACE MELODY · SEED #${seedCode}`)}</div>
          <div class="radio-bars" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
          <p class="radio-sub">${t("由浏览器实时数学生成的 12 音符宇宙回响（绝不重样）", "12-note generative Web Audio echo synthesized live (unique every pull)")}</p>
          <button type="button" class="lab-mini-btn" data-radio-replay>↻ ${t("重播这段旋律", "Replay Melody")}</button>
        `;
      }
    }, 360);
  }

  function renderRadioHtml() {
    return `
      <div class="lab-radio-wrap">
        <div class="lab-radio-bezel">
          <div class="lab-radio-top">
            <span><i class="sh-live-dot"></i> DEEP-SPACE RECEIVER</span>
            <span id="radio-freq">142.04 MHz · STANDBY</span>
          </div>
          <div class="lab-radio-screen" id="radio-screen">
            <div class="radio-idle">
              <div class="radio-tag">📡 ${t("氢线 1420MHz 监听中", "LISTENING ON HYDROGEN LINE")}</div>
              <p>${t("扭动下方旋钮，随机截获一条深空怪话、像素 ASCII 画，或一段实时算法生成的太空旋律。", "Turn the dial below to intercept a late-night quote, pixel ASCII transmission, or a freshly generated procedural space melody.")}</p>
            </div>
          </div>
          <div class="lab-radio-controls">
            <button type="button" class="btn btn-primary" data-radio-tune>📡 ${t("扭动旋钮 · 截获盲盒信号", "Tune Dial · Intercept Signal")}</button>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     TOY #6: Catppuccin WebOS Draggable Floating Window Mode
     ======================================================================== */
  const WM_NOTE_KEY = "cxesty_wm_note_v1";
  let wmActive = false;
  let wmLayer = null;
  let wmZ = 110;
  let wmLastFocus = null;

  function renderWmLauncherHtml() {
    return `
      <div class="lab-wm-intro">
        <div class="lab-wm-preview">
          <div class="lab-wm-mock-win"><span>● ● ●</span><strong>sticky.md</strong></div>
          <div class="lab-wm-mock-win is-b"><span>● ● ●</span><strong>cosmos.hud</strong></div>
          <div class="lab-wm-mock-win is-c"><span>● ● ●</span><strong>mini-synth</strong></div>
        </div>
        <h3>Catppuccin WebOS · ${t("自由拖拽桌面模式", "Floating Desktop Window Mode")}</h3>
        <p>${t(
          "一键隐藏常规排版，在你的像素太空舱壁纸上直接铺开 4 个可自由拖拽、叠放、最小化的桌面小窗（本地便签、宇宙遥测、指尖琴键、值班猫猫控制台），随时点底栏退出返回正常页面。",
          "Turn your pixel Space Cabin into a live floating desktop with 4 draggable, focusable, minimizable windows (sticky note, cosmic HUD, pocket synth, and kitty console). Exit anytime from the bottom dock."
        )}</p>
        <div class="lab-chip-row" style="justify-content:center;">
          <button type="button" class="btn btn-primary" data-wm-start>🖥️ ${t("启动 Catppuccin WebOS 模式", "Launch Catppuccin WebOS")}</button>
        </div>
      </div>
    `;
  }

  function enterWebOsMode() {
    wmLastFocus = isOpen ? lastFocus : document.activeElement;
    closeLab();
    if (wmActive) return;
    wmActive = true;
    document.documentElement.classList.add("wm-mode-on");

    if (!wmLayer) {
      wmLayer = document.createElement("div");
      wmLayer.id = "lab-wm-layer";
      wmLayer.className = "lab-wm-layer";
      document.body.appendChild(wmLayer);
    }

    let savedNote = "";
    try {
      savedNote =
        localStorage.getItem(WM_NOTE_KEY) ||
        t(
          "欢迎进入 Catppuccin WebOS ✦\n\n- 拖动顶部标题栏可以随便摆窗口\n- 点黄点最小化到底部任务栏\n- 这里写下的内容会自动保存在本地",
          "Welcome to Catppuccin WebOS ✦\n\n- Drag any titlebar to move windows\n- Click yellow dot to minimize to dock\n- Notes here auto-save locally"
        );
    } catch (_) {}

    const isMob = window.innerWidth <= 680;
    const wins = [
      {
        id: "note",
        title: "🗒️ sticky.md",
        x: isMob ? 10 : 44,
        y: isMob ? 98 : 88,
        w: isMob ? "calc(100vw - 20px)" : "300px",
        body: `<textarea id="wm-sticky-input" class="wm-sticky" rows="6" placeholder="${t("随手记点什么...", "Jot down anything...")}">${escapeHtml(savedNote)}</textarea>`,
      },
      {
        id: "hud",
        title: "⏳ cosmos.hud",
        x: isMob ? 10 : 374,
        y: isMob ? 106 : 108,
        w: isMob ? "calc(100vw - 20px)" : "276px",
        minimized: isMob,
        body: `
          <div class="wm-hud-grid">
            <div><span>${t("地球公转", "Earth Orbit")}</span><strong id="wm-cos-earth">--</strong></div>
            <div><span>${t("光已飞过", "Light Dist.")}</span><strong id="wm-cos-light">--</strong></div>
            <div><span>${t("今日进度", "Day Progress")}</span><strong id="wm-cos-day">--</strong></div>
          </div>
        `,
      },
      {
        id: "keys",
        title: "🎹 mini-synth",
        x: isMob ? 10 : 680,
        y: isMob ? 114 : 96,
        w: isMob ? "calc(100vw - 20px)" : "270px",
        minimized: isMob,
        body: `
          <div class="wm-synth-row">
            ${[0, 2, 3, 5, 7]
              .map((idx) => `<button type="button" class="wm-pad" data-wm-note="${idx}" style="--key-c:${SYNTH_NOTES[idx].color}">${SYNTH_NOTES[idx].name}</button>`)
              .join("")}
          </div>
          <div class="wm-sub">${t("点按即响 · 五声音阶太空混响", "Tap to play · Pentatonic echo")}</div>
        `,
      },
      {
        id: "ctrl",
        title: "🐱 kitty-os",
        x: isMob ? 10 : 374,
        y: isMob ? 122 : 280,
        w: isMob ? "calc(100vw - 20px)" : "290px",
        minimized: isMob,
        body: `
          <div class="wm-ctrl-grid">
            <button type="button" class="lab-mini-btn" data-wm-act="meteor">✦ ${t("发射流星雨", "Meteors")}</button>
            <button type="button" class="lab-mini-btn" data-wm-act="shark">🦈 ${t("召唤鲨鱼", "Blåhaj")}</button>
            <button type="button" class="lab-mini-btn" data-wm-act="vinyl">♫ ${t("黑胶开关", "Vinyl")}</button>
            <button type="button" class="lab-mini-btn" data-wm-act="paint">🎨 ${t("像素画板", "Painter")}</button>
          </div>
        `,
      },
    ];

    wmLayer.innerHTML = `
      ${wins
        .map(
          (w, i) => `
        <section class="lab-wm-win${w.minimized ? " is-min" : ""}" data-wm-win="${w.id}" style="left:${w.x}px;top:${w.y}px;width:${w.w};z-index:${110 + i};">
          <div class="lab-wm-bar" data-wm-drag="${w.id}">
            <div class="wm-dots">
              <button type="button" class="wm-dot is-min-btn" data-wm-min="${w.id}" title="${t("最小化", "Minimize")}" aria-label="${t("最小化", "Minimize")}"></button>
            </div>
            <span class="wm-title">${w.title}</span>
            <span class="wm-drag-hint">⋮⋮</span>
          </div>
          <div class="lab-wm-body">${w.body}</div>
        </section>
      `
        )
        .join("")}
      <div class="lab-wm-dock">
        <span class="wm-dock-brand">✦ WebOS</span>
        <div class="wm-dock-tasks">
          ${wins
            .map(
              (w) =>
                `<button type="button" class="wm-dock-pill${w.minimized ? "" : " active"}" data-wm-toggle="${w.id}">${w.title}</button>`
            )
            .join("")}
        </div>
        <button type="button" class="wm-dock-exit" data-wm-exit>✕ ${t("退出 WebOS", "Exit WebOS")}</button>
      </div>
    `;

    wmLayer.hidden = false;
    bindWmInteractions();
    startCosmosLoop();
    showToast(t("🖥️ Catppuccin WebOS 已启动 · 拖动窗口标题栏自由摆放", "🖥️ Catppuccin WebOS launched · Drag window bars freely"));
  }

  function exitWebOsMode() {
    if (!wmActive) return;
    wmActive = false;
    document.documentElement.classList.remove("wm-mode-on");
    if (wmLayer) {
      wmLayer.hidden = true;
      wmLayer.innerHTML = "";
    }
    suspendLabAudio();
    if (wmLastFocus && typeof wmLastFocus.focus === "function" && document.contains(wmLastFocus)) {
      try {
        wmLastFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    wmLastFocus = null;
    showToast(t("已退出 WebOS，回到标准空间站视图", "Exited WebOS mode"));
  }

  function getWmTopMin(isMob) {
    const topbar = document.querySelector(".topbar");
    const tbBottom = topbar ? Math.ceil(topbar.getBoundingClientRect().bottom) : 0;
    return Math.max(isMob ? 92 : 58, tbBottom + 8);
  }

  function clampWmWindow(wEl) {
    if (!wEl || wEl.classList.contains("is-min")) return;
    const r = wEl.getBoundingClientRect();
    const isMob = window.innerWidth <= 680;
    const dockEl = wmLayer && wmLayer.querySelector(".lab-wm-dock");
    const dockTop = dockEl && dockEl.offsetHeight > 0 ? dockEl.getBoundingClientRect().top : window.innerHeight - 96;
    const topMin = getWmTopMin(isMob);
    const maxY = isMob
      ? Math.max(topMin, dockTop - r.height - 10)
      : Math.max(topMin, window.innerHeight - 120);
    const curTop = Number.isFinite(parseFloat(wEl.style.top)) ? parseFloat(wEl.style.top) : r.top;
    const ny = Math.max(topMin, Math.min(maxY, curTop));
    wEl.style.top = `${Math.round(ny)}px`;
    if (isMob) {
      wEl.style.left = "10px";
    } else {
      const maxX = Math.max(8, window.innerWidth - Math.min(r.width || 280, window.innerWidth - 16) - 8);
      const curLeft = Number.isFinite(parseFloat(wEl.style.left)) ? parseFloat(wEl.style.left) : r.left;
      wEl.style.left = `${Math.round(Math.max(8, Math.min(maxX, curLeft)))}px`;
    }
  }

  function clampAllWmWindows() {
    if (!wmActive || !wmLayer) return;
    wmLayer.querySelectorAll(".lab-wm-win").forEach((wEl) => clampWmWindow(wEl));
  }

  function bindWmInteractions() {
    if (!wmLayer) return;
    const noteEl = document.getElementById("wm-sticky-input");
    if (noteEl) {
      noteEl.addEventListener("input", () => {
        try {
          localStorage.setItem(WM_NOTE_KEY, noteEl.value);
        } catch (_) {}
      });
    }

    clampAllWmWindows();

    let dragging = null;
    wmLayer.onpointerdown = (e) => {
      const win = e.target && e.target.closest && e.target.closest(".lab-wm-win");
      if (win) {
        wmZ += 1;
        win.style.zIndex = String(wmZ);
      }
      const noteBtn = e.target && e.target.closest && e.target.closest("[data-wm-note]");
      if (noteBtn) {
        e.preventDefault();
        const idx = parseInt(noteBtn.getAttribute("data-wm-note"), 10);
        triggerSynthNote(idx, noteBtn);
        return;
      }
      const bar = e.target && e.target.closest && e.target.closest("[data-wm-drag]");
      if (bar && !e.target.closest("button")) {
        const wEl = bar.closest(".lab-wm-win");
        if (!wEl) return;
        e.preventDefault();
        const r = wEl.getBoundingClientRect();
        dragging = { el: wEl, pointerId: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top };
        try {
          bar.setPointerCapture && bar.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    };
    wmLayer.onpointermove = (e) => {
      if (!dragging || e.pointerId !== dragging.pointerId) return;
      e.preventDefault();
      const r = dragging.el.getBoundingClientRect();
      const isMob = window.innerWidth <= 680;
      const dockEl = wmLayer.querySelector(".lab-wm-dock");
      const dockTop = dockEl && dockEl.offsetHeight > 0 ? dockEl.getBoundingClientRect().top : window.innerHeight - 96;
      const topMin = getWmTopMin(isMob);
      const maxY = isMob
        ? Math.max(topMin, dockTop - r.height - 10)
        : Math.max(topMin, window.innerHeight - 120);
      const ny = Math.max(topMin, Math.min(maxY, e.clientY - dragging.dy));
      if (isMob) {
        dragging.el.style.left = "10px";
      } else {
        const maxX = Math.max(8, window.innerWidth - Math.min(r.width || 280, window.innerWidth - 16) - 8);
        const nx = Math.max(8, Math.min(maxX, e.clientX - dragging.dx));
        dragging.el.style.left = `${Math.round(nx)}px`;
      }
      dragging.el.style.top = `${Math.round(ny)}px`;
    };
    const endWmDrag = () => {
      dragging = null;
    };
    wmLayer.onpointerup = endWmDrag;
    wmLayer.onpointercancel = endWmDrag;

    wmLayer.onclick = (e) => {
      const el = e.target;
      if (!el || !el.closest) return;
      if (el.closest("[data-wm-exit]")) {
        exitWebOsMode();
        return;
      }
      const minBtn = el.closest("[data-wm-min]");
      if (minBtn) {
        const id = minBtn.getAttribute("data-wm-min");
        const w = wmLayer.querySelector(`[data-wm-win="${id}"]`);
        const pill = wmLayer.querySelector(`[data-wm-toggle="${id}"]`);
        if (w) w.classList.add("is-min");
        if (pill) pill.classList.remove("active");
        return;
      }
      const togBtn = el.closest("[data-wm-toggle]");
      if (togBtn) {
        const id = togBtn.getAttribute("data-wm-toggle");
        const w = wmLayer.querySelector(`[data-wm-win="${id}"]`);
        if (w) {
          const willShow = w.classList.contains("is-min");
          w.classList.toggle("is-min", !willShow);
          togBtn.classList.toggle("active", willShow);
          if (willShow) {
            wmZ += 1;
            w.style.zIndex = String(wmZ);
            clampWmWindow(w);
          }
        }
        return;
      }
      const noteBtn = el.closest("[data-wm-note]");
      if (noteBtn) {
        if (e.detail === 0) {
          const idx = parseInt(noteBtn.getAttribute("data-wm-note"), 10);
          triggerSynthNote(idx, noteBtn);
        }
        return;
      }
      const actBtn = el.closest("[data-wm-act]");
      if (actBtn) {
        const act = actBtn.getAttribute("data-wm-act");
        if (act === "meteor" && window.CxestySpace) window.CxestySpace.spawnMeteorShower(6);
        else if (act === "shark" && window.CxestyEggs) window.CxestyEggs.shark();
        else if (act === "vinyl" && window.CxestyVinyl) window.CxestyVinyl.toggle();
        else if (act === "paint") {
          exitWebOsMode();
          openLab("paint");
        }
      }
    };
  }

  window.addEventListener("resize", clampAllWmWindows);

  /* ========================================================================
     MAIN ORBITAL LAB OVERLAY SHELL (Full inert / focus a11y + Bilingual)
     ======================================================================== */
  let isOpen = false;
  let activeToy = "paint";
  let lastFocus = null;

  const overlay = document.createElement("div");
  overlay.id = "lab-overlay";
  overlay.className = "lab-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.inert = true;
  overlay.setAttribute("aria-hidden", "true");
  overlay.innerHTML = `
    <div class="lab-shell">
      <header class="lab-header">
        <div class="lab-brand-group">
          <span class="lab-badge">ORBITAL LAB · 6 TOYS</span>
          <h2 id="lab-title"></h2>
        </div>
        <button type="button" class="icon-btn" id="lab-close-btn" data-close-lab></button>
      </header>
      <nav class="lab-tabs" id="lab-tabs" role="tablist"></nav>
      <div class="lab-body" id="lab-body"></div>
    </div>
  `;
  document.body.appendChild(overlay);

  const labTitleEl = document.getElementById("lab-title");
  const labCloseBtn = document.getElementById("lab-close-btn");
  const labTabsEl = document.getElementById("lab-tabs");
  const labBodyEl = document.getElementById("lab-body");

  function renderTabs() {
    if (!labTabsEl) return;
    const lang = isEn() ? "en" : "zh";
    labTabsEl.innerHTML = TOYS.map(
      (item) => `
      <button type="button" class="lab-tab${item.id === activeToy ? " active" : ""}" data-lab-tab="${item.id}" role="tab" aria-selected="${item.id === activeToy}">
        <span class="lab-tab-ic">${item.icon}</span>
        <span class="lab-tab-txt">
          <strong>${item.name[lang]}</strong>
          <small>${item.sub[lang]}</small>
        </span>
      </button>
    `
    ).join("");
    const activeEl = labTabsEl.querySelector(".lab-tab.active");
    if (activeEl && window.innerWidth <= 820 && activeEl.scrollIntoView) {
      try {
        activeEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      } catch (_) {}
    }
  }

  function renderActiveToy() {
    if (labTitleEl) labTitleEl.textContent = t("空间站实验舱 · 互动玩具箱", "Orbital Lab · Interactive Sandbox");
    if (labCloseBtn) labCloseBtn.textContent = t("关闭 [Esc]", "Close [Esc]");
    overlay.setAttribute("aria-label", t("空间站实验舱", "Orbital Lab"));
    renderTabs();

    if (!labBodyEl) return;
    if (activeToy === "paint") {
      labBodyEl.innerHTML = renderPaintHtml();
      bindPaintCanvas();
    } else if (activeToy === "synth") {
      labBodyEl.innerHTML = renderSynthHtml();
    } else if (activeToy === "debate") {
      labBodyEl.innerHTML = renderDebateHtml();
    } else if (activeToy === "cosmos") {
      labBodyEl.innerHTML = renderCosmosHtml();
      startCosmosLoop();
    } else if (activeToy === "radio") {
      labBodyEl.innerHTML = renderRadioHtml();
    } else if (activeToy === "wm") {
      labBodyEl.innerHTML = renderWmLauncherHtml();
    }
    labBodyEl.scrollTop = 0;
  }

  function openLab(toyId) {
    if (toyId === "wm") {
      // Allow direct `wm` command to launch WebOS right away; clicking tab inside lab shows launcher
      if (!isOpen) {
        enterWebOsMode();
        return;
      }
    }
    if (window.CxestyAboutDrawer && window.CxestyAboutDrawer.close) window.CxestyAboutDrawer.close();
    if (window.CxestyShadow && window.CxestyShadow.close) window.CxestyShadow.close();
    if (toyId && TOYS.some((x) => x.id === toyId)) activeToy = toyId;

    isOpen = true;
    lastFocus = document.activeElement;
    overlay.inert = false;
    overlay.removeAttribute("aria-hidden");
    overlay.classList.add("open");
    document.documentElement.classList.add("lab-open");
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    renderActiveToy();
    if (labCloseBtn) setTimeout(() => labCloseBtn.focus({ preventScroll: true }), 40);
  }

  function closeLab() {
    if (!isOpen) return;
    isOpen = false;
    if (jamTimer) {
      clearInterval(jamTimer);
      jamTimer = null;
    }
    suspendLabAudio();
    overlay.classList.remove("open");
    document.documentElement.classList.remove("lab-open");
    overlay.inert = true;
    overlay.setAttribute("aria-hidden", "true");
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    if (lastFocus && typeof lastFocus.focus === "function" && document.contains(lastFocus)) {
      lastFocus.focus({ preventScroll: true });
    }
    lastFocus = null;
  }

  // Click delegation inside Orbital Lab
  overlay.addEventListener("click", (e) => {
    const el = e.target;
    if (!el || !el.closest) return;
    if (el === overlay || el.closest("[data-close-lab]")) {
      closeLab();
      return;
    }
    const tab = el.closest("[data-lab-tab]");
    if (tab) {
      activeToy = tab.getAttribute("data-lab-tab");
      renderActiveToy();
      return;
    }

    // Toy #1: Paint actions
    const sw = el.closest("[data-paint-color]");
    if (sw) {
      paintColor = sw.getAttribute("data-paint-color");
      paintTool = "brush";
      syncPaintPaletteUi();
      return;
    }
    if (el.closest("[data-paint-tool='eraser']")) {
      paintTool = paintTool === "eraser" ? "brush" : "eraser";
      syncPaintPaletteUi();
      return;
    }
    const preset = el.closest("[data-paint-preset]");
    if (preset) {
      const k = preset.getAttribute("data-paint-preset");
      if (PRESETS[k]) {
        pushPaintHistory();
        paintGrid = PRESETS[k]();
        redrawPaintCanvas();
      }
      return;
    }
    if (el.closest("[data-paint-undo]")) {
      if (paintHistory.length > 0) {
        paintGrid = paintHistory.pop();
        redrawPaintCanvas();
        syncUndoBtn();
      }
      return;
    }
    if (el.closest("[data-paint-clear]")) {
      pushPaintHistory();
      paintGrid = makeEmptyGrid();
      redrawPaintCanvas();
      return;
    }
    if (el.closest("[data-paint-launch]")) {
      const hasPixels = paintGrid.some((row) => row.some(Boolean));
      if (!hasPixels) {
        showToast(t("画布还是空的，先点几个像素再发射吧~", "Canvas is empty — paint a few pixels first~"));
        return;
      }
      const copy = paintGrid.map((r) => r.slice());
      const total = window.CxestySpace && window.CxestySpace.addCustomSprite ? window.CxestySpace.addCustomSprite(copy, "Custom") : 1;
      const stat = document.getElementById("lab-sprite-stat");
      if (stat) {
        stat.innerHTML = t(
          `太空舱窗外当前已放飞 <strong>${total} / 6</strong> 只自定义精灵`,
          `Currently floating outside cabin: <strong>${total} / 6</strong> sprites`
        );
      }
      showToast(t("🚀 发射成功！你的像素精灵已经在太空舱窗外飘起来了 ✦", "🚀 Launched! Your pixel sprite is now drifting outside the cabin window ✦"));
      return;
    }
    if (el.closest("[data-paint-peek]")) {
      closeLab();
      const imm = document.querySelector("[data-action='immersive']");
      if (imm) imm.click();
      return;
    }
    if (el.closest("[data-paint-recall]")) {
      if (window.CxestySpace && window.CxestySpace.clearCustomSprites) window.CxestySpace.clearCustomSprites();
      renderActiveToy();
      showToast(t("已召回全部窗外自定义精灵", "Recalled all custom window sprites"));
      return;
    }

    // Toy #2: Synth actions
    const synthKey = el.closest("[data-synth-idx]");
    if (synthKey) {
      if (e.detail === 0) {
        const idx = parseInt(synthKey.getAttribute("data-synth-idx"), 10);
        triggerSynthNote(idx, synthKey);
      }
      return;
    }
    const waveBtn = el.closest("[data-synth-wave]");
    if (waveBtn) {
      synthWave = waveBtn.getAttribute("data-synth-wave");
      renderActiveToy();
      return;
    }
    if (el.closest("[data-synth-reverb]")) {
      reverbOn = !reverbOn;
      if (delayWet) delayWet.gain.value = reverbOn ? 0.32 : 0;
      renderActiveToy();
      return;
    }
    const octBtn = el.closest("[data-synth-oct]");
    if (octBtn) {
      const delta = parseInt(octBtn.getAttribute("data-synth-oct"), 10);
      synthOctave = Math.max(-1, Math.min(1, synthOctave + delta));
      renderActiveToy();
      return;
    }
    if (el.closest("[data-synth-jam]")) {
      playAutoSpaceJam();
      return;
    }

    // Toy #3: Debate actions
    const tpBtn = el.closest("[data-debate-topic]");
    if (tpBtn) {
      debateTopicId = tpBtn.getAttribute("data-debate-topic");
      debateStep = 1;
      renderActiveToy();
      return;
    }
    if (el.closest("[data-debate-next]")) {
      debateStep += 1;
      renderActiveToy();
      return;
    }
    if (el.closest("[data-debate-all]")) {
      debateStep = 99;
      renderActiveToy();
      return;
    }
    if (el.closest("[data-debate-send]")) {
      const inp = document.getElementById("lab-rebut-input");
      const val = (inp && inp.value.trim()) || "";
      if (!val) return;
      const reactions = [
        {
          zh: "Neon：「行，这刀补得比我狠。」 · Claude：「你把我们三个刚才藏起来的假设戳破了。」 · DeepSeek：「已记入变更日志，按站长说的办。」",
          en: 'Neon: "Fair—that cut deeper than mine." · Claude: "You just caught the premise all three of us skipped." · DeepSeek: "Logged to changelog; station keeper wins."',
        },
        {
          zh: "Claude：「这句话很诚实。」 · Neon：「至少你没顺着我们三个拍手，这波我认。」 · DeepSeek：「验证通过：真人裁判优先级高于模型共识。」",
          en: 'Claude: "That\'s refreshingly honest." · Neon: "Respect for not just nodding along." · DeepSeek: "Verified: human judgment outranks model consensus."',
        },
      ];
      const reply = reactions[Math.floor(Math.random() * reactions.length)];
      if (!userRebuttals[debateTopicId]) userRebuttals[debateTopicId] = [];
      userRebuttals[debateTopicId].push({ text: val, reply });
      debateStep = 99;
      renderActiveToy();
      const feed = document.getElementById("lab-debate-feed");
      if (feed) feed.scrollTop = feed.scrollHeight;
      return;
    }

    // Toy #5: Radio actions
    if (el.closest("[data-radio-tune]")) {
      tuneBlindBox();
      return;
    }
    if (el.closest("[data-radio-replay]")) {
      playGeneratedMelody(lastMelodyNotes);
      return;
    }

    // Toy #6: WebOS launch
    if (el.closest("[data-wm-start]")) {
      enterWebOsMode();
    }
  });

  // Low-latency pointerdown for Synth Keys (zero 300ms click lag on mobile!)
  overlay.addEventListener("pointerdown", (e) => {
    const keyBtn = e.target && e.target.closest && e.target.closest("[data-synth-idx]");
    if (!keyBtn) return;
    e.preventDefault();
    const idx = parseInt(keyBtn.getAttribute("data-synth-idx"), 10);
    triggerSynthNote(idx, keyBtn);
  });

  if (core && typeof core.registerEsc === "function") {
    core.registerEsc("lab", 120, () => isOpen, closeLab);
    core.registerEsc("lab-wm", 92, () => wmActive, exitWebOsMode);
  }

  // Global openers ([data-open-lab]) — guarded when core.js owns triggers
  if (!core) {
    document.addEventListener("click", (e) => {
      const trig = e.target && e.target.closest && e.target.closest("[data-open-lab]");
      if (!trig) return;
      const toy = trig.getAttribute("data-open-lab") || "paint";
      openLab(toy);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!core) {
        if (isOpen) {
          e.stopPropagation();
          closeLab();
          return;
        }
        if (wmActive) {
          e.stopPropagation();
          exitWebOsMode();
          return;
        }
      }
      return;
    }
    if (!isOpen) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") {
      if (e.key === "Enter" && document.activeElement.id === "lab-rebut-input") {
        const sendBtn = overlay.querySelector("[data-debate-send]");
        if (sendBtn) sendBtn.click();
      }
      return;
    }
    // Play synth keys via keyboard A–;
    if (activeToy === "synth" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const k = e.key.toLowerCase();
      const idx = SYNTH_NOTES.findIndex((n) => n.key === k);
      if (idx >= 0) {
        e.preventDefault();
        triggerSynthNote(idx);
      }
    }
  });

  window.addEventListener("cxesty:lang-change", () => {
    if (isOpen) renderActiveToy();
  });

  window.CxestyLab = {
    open: openLab,
    close: closeLab,
    enterWebOs: enterWebOsMode,
    exitWebOs: exitWebOsMode,
    isOpen: () => isOpen,
  };
})();
