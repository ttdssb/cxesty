/* ==========================================================================
   CXESTY ON TOP — Orbital Pro Engines (v26, Pure-Static, Bilingual 中 / EN)
   1. Full-Text Static Search Engine (assets/data/search-index.json + safe HL)
   2. 16-Step Chiptune Pixel Sequencer (Web Audio lookahead, .wav export, CXB share)
   3. Force-Directed Knowledge Constellation Graph (HiDPI Canvas, PJAX jump)
   4. Delegated v26 Triggers ([data-open-graph/seq/arcade/globe]) & syncPage()
   Zero external dependencies, WebKit-safe Web Audio ramps, full inert a11y.
   ========================================================================== */
(function () {
  "use strict";

  if (window.__cxestyProLoaded) return;
  window.__cxestyProLoaded = true;

  const core = window.CxestyCore || null;
  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = (core && core.siteRoot) || window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const rel = (p) => {
    if (core && typeof core.rel === "function") return core.rel(p);
    if (!p) return siteRoot;
    if (p.startsWith("#")) return siteRoot + p;
    return new URL(p, siteRoot).href;
  };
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
    clearTimeout(window.__proToastT);
    window.__proToastT = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function copyText(text, okMsg) {
    const done = () => showToast(okMsg || t("✓ 已复制到剪贴板", "✓ Copied to clipboard"));
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        if (document.execCommand("copy")) done();
      } catch (_) {}
      ta.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  function navigateRoute(routePath) {
    const target = rel(routePath || "");
    if (window.CxestyRouter && typeof window.CxestyRouter.navigate === "function") {
      window.CxestyRouter.navigate(target);
    } else {
      location.href = target;
    }
  }

  function closePeerOverlays(keepId) {
    if (keepId !== "seq-overlay" && seqOpen) closeSequencer();
    if (keepId !== "graph-overlay" && graphOpen) closeGraph();
    if (window.CxestyArcade) {
      if (typeof window.CxestyArcade.closeArcade === "function") window.CxestyArcade.closeArcade();
      if (typeof window.CxestyArcade.closeGlobe === "function") window.CxestyArcade.closeGlobe();
    }
    if (window.CxestyAboutDrawer && typeof window.CxestyAboutDrawer.close === "function") window.CxestyAboutDrawer.close();
    if (window.CxestyShadow && typeof window.CxestyShadow.close === "function") window.CxestyShadow.close();
    if (window.CxestyLab && typeof window.CxestyLab.close === "function") window.CxestyLab.close();
    if (window.CxestyMiu && typeof window.CxestyMiu.closeModal === "function") window.CxestyMiu.closeModal();
  }

  function syncOverlayLock() {
    const anyOpen = Boolean(document.querySelector(".pro-overlay.open"));
    document.documentElement.classList.toggle("pro-open", anyOpen);
  }

  /* ========================================================================
     PART 1: FULL-TEXT STATIC SEARCH ENGINE
     ======================================================================== */
  let searchIndex = null;
  let searchLoadPromise = null;

  function loadSearchIndex() {
    if (searchIndex) return Promise.resolve(searchIndex);
    if (searchLoadPromise) return searchLoadPromise;
    const req =
      core && typeof core.fetchJson === "function"
        ? core.fetchJson("assets/data/search-index.json")
        : fetch(rel("assets/data/search-index.json")).then((res) => {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.json();
          });
    searchLoadPromise = req
      .then((data) => {
        if (Array.isArray(data)) {
          searchIndex = data;
        } else if (data && typeof data === "object") {
          const flat = [];
          (Array.isArray(data.essays) ? data.essays : []).forEach((e) => {
            flat.push({
              type: "post",
              titleZh: e.title || "",
              titleEn: e.titleEn || e.title || "",
              url: e.url || "",
              tags: Array.isArray(e.tags) ? e.tags : [],
              text: e.body || "",
            });
          });
          (Array.isArray(data.projects) ? data.projects : []).forEach((p) => {
            flat.push({
              type: "project",
              titleZh: p.name || "",
              titleEn: p.nameEn || p.name || "",
              url: "#projects",
              tags: Array.isArray(p.tags) ? p.tags : [],
              text: `${p.desc || ""} ${p.descEn || ""} ${p.repo || ""} ${p.lang || ""}`,
            });
          });
          (Array.isArray(data.pages) ? data.pages : []).forEach((pg) => {
            flat.push({
              type: pg.id === "miu" ? "miu" : "page",
              titleZh: pg.title || "",
              titleEn: pg.titleEn || pg.title || "",
              url: pg.url || "",
              tags: Array.isArray(pg.tags) ? pg.tags : [],
              text: `${pg.desc || ""} ${pg.descEn || ""}`,
            });
          });
          searchIndex = flat;
        } else {
          searchIndex = [];
        }
        return searchIndex;
      })
      .catch(() => {
        searchLoadPromise = null;
        return [];
      });
    return searchLoadPromise;
  }

  // Quietly preload the compact index when browser is idle so Ctrl+K feels instant
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(() => loadSearchIndex(), { timeout: 2500 });
  } else {
    setTimeout(() => loadSearchIndex(), 2200);
  }

  function buildHighlightedSnippet(rawText, fullLower, terms) {
    const text = String(rawText || "").replace(/\s+/g, " ").trim();
    if (!text) return "";
    const lower = text.toLowerCase();

    let firstHit = fullLower ? lower.indexOf(fullLower) : -1;
    if (firstHit < 0) {
      for (let i = 0; i < terms.length; i++) {
        const idx = lower.indexOf(terms[i]);
        if (idx >= 0 && (firstHit < 0 || idx < firstHit)) firstHit = idx;
      }
    }

    const MAX_LEN = 112;
    let start = 0;
    if (firstHit > 34) start = Math.max(0, firstHit - 34);
    let end = Math.min(text.length, start + MAX_LEN);
    if (end - start < MAX_LEN && start > 0) {
      start = Math.max(0, end - MAX_LEN);
    }

    const slice = text.slice(start, end);
    const sliceLower = slice.toLowerCase();
    const needles = Array.from(new Set([fullLower, ...terms].filter((s) => s && s.length > 0))).sort((a, b) => b.length - a.length);

    // Collect non-overlapping match intervals on raw plain text BEFORE escaping HTML
    const ranges = [];
    for (let i = 0; i < needles.length; i++) {
      const needle = needles[i];
      let pos = 0;
      while (pos < sliceLower.length) {
        const hit = sliceLower.indexOf(needle, pos);
        if (hit < 0) break;
        ranges.push([hit, hit + needle.length]);
        pos = hit + needle.length;
      }
    }
    ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);

    const merged = [];
    for (let i = 0; i < ranges.length; i++) {
      const cur = ranges[i];
      if (!merged.length || cur[0] > merged[merged.length - 1][1]) {
        merged.push([cur[0], cur[1]]);
      } else if (cur[1] > merged[merged.length - 1][1]) {
        merged[merged.length - 1][1] = cur[1];
      }
    }

    let html = start > 0 ? "…" : "";
    let cursor = 0;
    for (let i = 0; i < merged.length; i++) {
      const [s, e] = merged[i];
      if (s > cursor) html += escapeHtml(slice.slice(cursor, s));
      html += `<mark class="palette-hl">${escapeHtml(slice.slice(s, e))}</mark>`;
      cursor = e;
    }
    if (cursor < slice.length) html += escapeHtml(slice.slice(cursor));
    if (end < text.length) html += "…";
    return html;
  }

  function rankSearchItems(items, rawQuery) {
    const q = String(rawQuery || "").trim();
    if (!q || !Array.isArray(items) || items.length === 0) return [];
    const fullLower = q.toLowerCase();
    const terms = Array.from(new Set(fullLower.split(/\s+/).filter(Boolean)));
    if (terms.length === 0) return [];

    const exactMatches = [];
    const partialMatches = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const titleZh = String(item.titleZh || "");
      const titleEn = String(item.titleEn || "");
      const tagsStr = Array.isArray(item.tags) ? item.tags.join(" ") : "";
      const bodyStr = String(item.text || "");

      const tZhLow = titleZh.toLowerCase();
      const tEnLow = titleEn.toLowerCase();
      const tagLow = tagsStr.toLowerCase();
      const bodyLow = bodyStr.toLowerCase();
      const combined = `${tZhLow} ${tEnLow} ${tagLow} ${bodyLow}`;

      let matchedCount = 0;
      let score = 0;

      if (tZhLow.includes(fullLower) || tEnLow.includes(fullLower)) score += 26;
      if (tagLow.includes(fullLower)) score += 16;
      if (bodyLow.includes(fullLower)) score += 12;

      for (let k = 0; k < terms.length; k++) {
        const term = terms[k];
        if (!combined.includes(term)) continue;
        matchedCount += 1;
        if (tZhLow.includes(term) || tEnLow.includes(term)) score += 12;
        if (tagLow.includes(term)) score += 8;
        const idx = bodyLow.indexOf(term);
        if (idx >= 0) {
          score += 5 + Math.max(0, 2 - idx / 240);
        }
      }

      if (matchedCount === 0) continue;

      if (item.type === "post") score += 2.2;
      else if (item.type === "project") score += 1.6;
      else if (item.type === "miu") score += 1.2;

      const title = isEn() ? titleEn || titleZh : titleZh || titleEn;
      const tag = item.type || "page";
      const snippetHtml = buildHighlightedSnippet(bodyStr, fullLower, terms);
      const result = {
        title,
        url: item.url || "",
        tag,
        snippetHtml,
        _score: score,
      };

      if (matchedCount === terms.length) exactMatches.push(result);
      else partialMatches.push(result);
    }

    const pool = exactMatches.length > 0 ? exactMatches : partialMatches;
    pool.sort((a, b) => b._score - a._score);
    return pool.slice(0, 8).map(({ title, url, tag, snippetHtml }) => ({ title, url, tag, snippetHtml }));
  }

  async function search(query) {
    const q = String(query || "").trim();
    const listPromise = loadSearchIndex();
    if (!q) return [];
    const items = await listPromise;
    return rankSearchItems(items, q);
  }

  /* ========================================================================
     PART 2: 16-STEP CHIPTUNE PIXEL SEQUENCER (#seq-overlay)
     ======================================================================== */
  const SEQ_STEPS = 16;
  const SEQ_ROWS = [
    { id: "a4", label: "A4 · Lead", freq: 440.0, kind: "lead", color: "#f5c2e7", pan: 0.18 },
    { id: "g4", label: "G4 · Lead", freq: 392.0, kind: "lead", color: "#c6a0f6", pan: -0.16 },
    { id: "e4", label: "E4 · Lead", freq: 329.63, kind: "lead", color: "#8aadf4", pan: 0.12 },
    { id: "c4", label: "C4 · Lead", freq: 261.63, kind: "lead", color: "#8bd5ca", pan: -0.1 },
    { id: "bass", label: "C3 · Bass", freq: 130.81, kind: "bass", color: "#a6da95", pan: 0 },
    { id: "hat", label: "Hi-Hat", freq: 0, kind: "hat", color: "#eed49f", pan: 0.22 },
    { id: "snare", label: "Snare", freq: 0, kind: "snare", color: "#f5a97f", pan: -0.06 },
    { id: "kick", label: "Kick", freq: 0, kind: "kick", color: "#ed8796", pan: 0 },
  ];

  function parsePatternStrings(rows) {
    return SEQ_ROWS.map((_, r) => {
      const str = (rows[r] || "").padEnd(SEQ_STEPS, ".");
      const arr = new Array(SEQ_STEPS).fill(0);
      for (let c = 0; c < SEQ_STEPS; c++) arr[c] = str[c] === "x" || str[c] === "1" ? 1 : 0;
      return arr;
    });
  }

  const SEQ_PRESETS = {
    midnight: {
      nameZh: "午夜轨道",
      nameEn: "Midnight Orbital",
      bpm: 108,
      rows: [
        "....x.......x.x.",
        "..x...x...x.....",
        "x.......x...x...",
        "x...x...x.......",
        "x..x..x.x..x..x.",
        "x.x.x.x.x.x.x.xx",
        "....x.......x...",
        "x.....x.x..x....",
      ],
    },
    sakura: {
      nameZh: "樱花 Lo-Fi",
      nameEn: "Sakura Lo-Fi",
      bpm: 88,
      rows: [
        "..x.......x.....",
        "x.....x.......x.",
        "....x...x...x...",
        "x.......x.......",
        "x.....x.x.....x.",
        "x.x.x.x.x.x.x.x.",
        "....x.......x..x",
        "x..x....x.x.....",
      ],
    },
    glitch: {
      nameZh: "3-250 故障波",
      nameEn: "Sector 3-250 Glitch",
      bpm: 132,
      rows: [
        "x..x..x...x.x.x.",
        "..x..x..x....x..",
        ".x....x..x..x...",
        "x.......x..x....",
        "x.x.x..xx.x..x.x",
        "xxxx.xxx.xxxxxxx",
        "....x..x..x.x..x",
        "x..x..x...x..x..",
      ],
    },
  };

  let seqGrid = parsePatternStrings(SEQ_PRESETS.midnight.rows);
  let seqBpm = SEQ_PRESETS.midnight.bpm;
  let seqActivePreset = "midnight";
  let seqOpen = false;
  let seqPlaying = false;
  let seqLastFocus = null;

  // Web Audio Lookahead State (independent from Black Vinyl)
  let seqAudioCtx = null;
  let seqMaster = null;
  let seqNoiseBuf = null;
  let seqSchedulerTimer = null;
  let seqVisualRaf = null;
  let seqNextStepTime = 0;
  let seqCurrentStep = 0;
  let seqVisualStep = -1;
  const seqVisualQueue = [];

  // Pointer-drag painting state
  let seqDragActive = false;
  let seqDragPointerId = null;
  let seqDragVal = 1;
  let seqLastPaintKey = "";

  function clampBpm(val) {
    const n = Math.round(Number(val) || 108);
    return Math.max(75, Math.min(145, n));
  }

  function createNoiseBuffer(ctx) {
    const len = Math.floor(ctx.sampleRate * 0.45);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Deterministic PRNG so live playback and OfflineAudioContext export match crisply
    let seed = 32501337;
    for (let i = 0; i < len; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = (seed / 0xffffffff) * 2 - 1;
    }
    return buf;
  }

  function ensureSeqAudio() {
    let ctx = null;
    if (core && typeof core.getAudioCtx === "function") {
      ctx = core.getAudioCtx();
    } else {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!seqAudioCtx) seqAudioCtx = new AC();
      ctx = seqAudioCtx;
    }
    if (!ctx) return null;
    if (seqAudioCtx !== ctx || !seqMaster) {
      seqAudioCtx = ctx;
      const comp = seqAudioCtx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;
      seqMaster = seqAudioCtx.createGain();
      seqMaster.gain.value = 0.78;
      seqMaster.connect(comp);
      comp.connect(seqAudioCtx.destination);
      seqNoiseBuf = createNoiseBuffer(seqAudioCtx);
    }
    if (seqAudioCtx.state === "suspended") {
      seqAudioCtx.resume().catch(() => {});
    }
    return seqAudioCtx;
  }

  function suspendSeqAudio() {
    if (!seqAudioCtx) return;
    if (core && typeof core.suspendAudio === "function") {
      core.suspendAudio(seqAudioCtx);
    } else if (seqAudioCtx.state === "running" && typeof seqAudioCtx.suspend === "function") {
      seqAudioCtx.suspend().catch(() => {});
    }
  }

  // Shared voice synth for BOTH live AudioContext and OfflineAudioContext (.wav)
  function scheduleSeqVoice(ctx, dest, rowIdx, time, stepDur, noiseBuf) {
    const row = SEQ_ROWS[rowIdx];
    if (!row) return;
    const t0 = Math.max(0, time);

    let outNode = dest;
    if (typeof ctx.createStereoPanner === "function" && row.pan) {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(row.pan, t0);
      panner.connect(dest);
      outNode = panner;
    }

    if (row.kind === "lead") {
      const dur = Math.min(0.42, Math.max(0.12, stepDur * 1.48));
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      oscA.type = "square";
      oscB.type = "triangle";
      oscA.frequency.setValueAtTime(row.freq, t0);
      oscB.frequency.setValueAtTime(row.freq * 1.003, t0);

      lp.type = "lowpass";
      lp.frequency.setValueAtTime(2700, t0);
      lp.frequency.exponentialRampToValueAtTime(880, t0 + dur);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.11, t0 + 0.009);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      const gA = ctx.createGain();
      const gB = ctx.createGain();
      gA.gain.setValueAtTime(0.42, t0);
      gB.gain.setValueAtTime(0.68, t0);

      oscA.connect(gA);
      oscB.connect(gB);
      gA.connect(lp);
      gB.connect(lp);
      lp.connect(gain);
      gain.connect(outNode);

      oscA.start(t0);
      oscB.start(t0);
      oscA.stop(t0 + dur + 0.02);
      oscB.stop(t0 + dur + 0.02);
    } else if (row.kind === "bass") {
      const dur = Math.min(0.46, Math.max(0.15, stepDur * 1.65));
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      sub.type = "triangle";
      osc.frequency.setValueAtTime(row.freq, t0);
      sub.frequency.setValueAtTime(row.freq * 0.5, t0);

      lp.type = "lowpass";
      lp.frequency.setValueAtTime(680, t0);
      lp.frequency.exponentialRampToValueAtTime(210, t0 + dur);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.22, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      const gOsc = ctx.createGain();
      const gSub = ctx.createGain();
      gOsc.gain.setValueAtTime(0.45, t0);
      gSub.gain.setValueAtTime(0.65, t0);

      osc.connect(gOsc);
      sub.connect(gSub);
      gOsc.connect(lp);
      gSub.connect(lp);
      lp.connect(gain);
      gain.connect(outNode);

      osc.start(t0);
      sub.start(t0);
      osc.stop(t0 + dur + 0.02);
      sub.stop(t0 + dur + 0.02);
    } else if (row.kind === "kick") {
      const dur = 0.21;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(155, t0);
      osc.frequency.exponentialRampToValueAtTime(42, t0 + 0.11);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.46, t0 + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(gain);
      gain.connect(outNode);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } else if (row.kind === "snare") {
      const dur = 0.14;
      // Snare noise burst
      if (noiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1900, t0);
        bp.Q.setValueAtTime(0.9, t0);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.0001, t0);
        nGain.gain.linearRampToValueAtTime(0.24, t0 + 0.004);
        nGain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(bp);
        bp.connect(nGain);
        nGain.connect(outNode);
        src.start(t0);
        src.stop(t0 + dur + 0.02);
      }
      // Snare tonal body
      const osc = ctx.createOscillator();
      const oGain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(205, t0);
      osc.frequency.exponentialRampToValueAtTime(108, t0 + 0.065);
      oGain.gain.setValueAtTime(0.0001, t0);
      oGain.gain.linearRampToValueAtTime(0.18, t0 + 0.004);
      oGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.085);
      osc.connect(oGain);
      oGain.connect(outNode);
      osc.start(t0);
      osc.stop(t0 + 0.1);
    } else if (row.kind === "hat") {
      const dur = 0.052;
      if (noiseBuf) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.setValueAtTime(7400, t0);
        const hGain = ctx.createGain();
        hGain.gain.setValueAtTime(0.0001, t0);
        hGain.gain.linearRampToValueAtTime(0.14, t0 + 0.002);
        hGain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(hp);
        hp.connect(hGain);
        hGain.connect(outNode);
        src.start(t0);
        src.stop(t0 + dur + 0.015);
      }
    }
  }

  function previewSeqRow(rowIdx) {
    if (seqPlaying) return;
    const ctx = ensureSeqAudio();
    if (!ctx || !seqMaster) return;
    const fire = () => scheduleSeqVoice(ctx, seqMaster, rowIdx, ctx.currentTime + 0.005, 60 / seqBpm / 4, seqNoiseBuf);
    if (ctx.state === "suspended") ctx.resume().then(fire).catch(() => {});
    else fire();
  }

  function encodePatternCode(grid, bpm) {
    const bytes = new Uint8Array(18);
    bytes[0] = 1; // format v1
    bytes[1] = clampBpm(bpm);
    for (let c = 0; c < SEQ_STEPS; c++) {
      let mask = 0;
      for (let r = 0; r < SEQ_ROWS.length; r++) {
        if (grid[r] && grid[r][c]) mask |= 1 << r;
      }
      bytes[2 + c] = mask;
    }
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return "CXB-" + b64;
  }

  function decodePatternCode(raw) {
    if (!raw) return null;
    let s = String(raw).trim();
    const hashIdx = s.indexOf("#beat=");
    if (hashIdx >= 0) s = s.slice(hashIdx + 6);
    else if (s.startsWith("beat=")) s = s.slice(5);
    const ampIdx = s.indexOf("&");
    if (ampIdx >= 0) s = s.slice(0, ampIdx);
    try {
      s = decodeURIComponent(s).trim();
    } catch (_) {}

    if (!s.startsWith("CXB-")) return null;
    const body = s.slice(4);
    if (!/^[A-Za-z0-9_-]{24}$/.test(body)) return null;

    try {
      const std = body.replace(/-/g, "+").replace(/_/g, "/");
      const pad = std.length % 4 === 0 ? "" : "=".repeat(4 - (std.length % 4));
      const bin = atob(std + pad);
      if (bin.length !== 18) return null;
      const ver = bin.charCodeAt(0);
      if (ver !== 1) return null;
      const bpm = clampBpm(bin.charCodeAt(1));
      const grid = SEQ_ROWS.map(() => new Array(SEQ_STEPS).fill(0));
      for (let c = 0; c < SEQ_STEPS; c++) {
        const mask = bin.charCodeAt(2 + c);
        for (let r = 0; r < SEQ_ROWS.length; r++) {
          grid[r][c] = (mask >> r) & 1;
        }
      }
      return { bpm, grid };
    } catch (_) {
      return null;
    }
  }

  function encodeWavPcm16(audioBuffer) {
    const numChannels = Math.min(2, Math.max(1, audioBuffer.numberOfChannels));
    const sampleRate = audioBuffer.sampleRate;
    const numFrames = audioBuffer.length;
    const bytesPerSample = 2;
    const blockAlign = numChannels * bytesPerSample;
    const dataSize = numFrames * blockAlign;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    function writeAscii(offset, str) {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    }

    writeAscii(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeAscii(8, "WAVE");
    writeAscii(12, "fmt ");
    view.setUint32(16, 16, true); // PCM subchunk size
    view.setUint16(20, 1, true); // PCM format = 1
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeAscii(36, "data");
    view.setUint32(40, dataSize, true);

    const channels = [];
    for (let ch = 0; ch < numChannels; ch++) channels.push(audioBuffer.getChannelData(ch));

    let offset = 44;
    for (let i = 0; i < numFrames; i++) {
      for (let ch = 0; ch < numChannels; ch++) {
        // Gentle soft clip so multi-voice chords never harsh-clip
        const raw = channels[ch][i] || 0;
        const s = Math.max(-1, Math.min(1, Math.tanh(raw * 1.05)));
        view.setInt16(offset, s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff), true);
        offset += 2;
      }
    }
    return buffer;
  }

  async function exportSeqWav() {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) {
      showToast(t("当前浏览器不支持 OfflineAudioContext 导出 .wav", "OfflineAudioContext .wav export is unsupported in this browser"));
      return;
    }
    const exportBtn = seqOverlay && seqOverlay.querySelector("[data-seq-wav]");
    if (exportBtn) exportBtn.disabled = true;

    try {
      const sampleRate = 44100;
      const stepDur = 60 / seqBpm / 4;
      const totalSteps = SEQ_STEPS * 2; // crisp 2-bar loop
      const durationSec = totalSteps * stepDur;
      const totalFrames = Math.ceil(durationSec * sampleRate);

      const offCtx = new OAC(2, totalFrames, sampleRate);
      const comp = offCtx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;

      const master = offCtx.createGain();
      master.gain.value = 0.8;
      master.connect(comp);
      comp.connect(offCtx.destination);

      const offNoise = createNoiseBuffer(offCtx);
      for (let s = 0; s < totalSteps; s++) {
        const col = s % SEQ_STEPS;
        const when = s * stepDur;
        for (let r = 0; r < SEQ_ROWS.length; r++) {
          if (seqGrid[r][col]) {
            scheduleSeqVoice(offCtx, master, r, when, stepDur, offNoise);
          }
        }
      }

      const rendered = await new Promise((resolve, reject) => {
        try {
          const maybePromise = offCtx.startRendering();
          if (maybePromise && typeof maybePromise.then === "function") {
            maybePromise.then(resolve, reject);
          } else {
            offCtx.oncomplete = (e) => resolve(e.renderedBuffer);
          }
        } catch (err) {
          reject(err);
        }
      });

      const wavBuf = encodeWavPcm16(rendered);
      const blob = new Blob([wavBuf], { type: "audio/wav" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `cxesty-orbital-beat-${seqBpm}bpm.wav`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3500);
      showToast(t(`🎵 已导出 2 小节 WAV：cxesty-orbital-beat-${seqBpm}bpm.wav`, `🎵 Exported 2-bar WAV: cxesty-orbital-beat-${seqBpm}bpm.wav`));
    } catch (_) {
      showToast(t("导出 .wav 时出错，请重试", "Failed to render .wav — please try again"));
    } finally {
      if (exportBtn) exportBtn.disabled = false;
    }
  }

  function updatePlayheadDom(stepIdx) {
    if (!seqOverlay) return;
    if (seqVisualStep >= 0) {
      seqOverlay.querySelectorAll(`.seq-step[data-c="${seqVisualStep}"]`).forEach((el) => el.classList.remove("now"));
    }
    seqVisualStep = stepIdx;
    if (stepIdx >= 0) {
      seqOverlay.querySelectorAll(`.seq-step[data-c="${stepIdx}"]`).forEach((el) => el.classList.add("now"));
    }
  }

  function runSeqScheduler() {
    if (!seqPlaying || !seqAudioCtx || !seqMaster) return;
    const stepDur = 60 / seqBpm / 4;
    const lookaheadSec = 0.11;
    while (seqNextStepTime < seqAudioCtx.currentTime + lookaheadSec) {
      const col = seqCurrentStep;
      let hasHit = false;
      for (let r = 0; r < SEQ_ROWS.length; r++) {
        if (seqGrid[r][col]) {
          scheduleSeqVoice(seqAudioCtx, seqMaster, r, seqNextStepTime, stepDur, seqNoiseBuf);
          hasHit = true;
        }
      }
      seqVisualQueue.push({ step: col, time: seqNextStepTime, hit: hasHit });
      seqNextStepTime += stepDur;
      seqCurrentStep = (seqCurrentStep + 1) % SEQ_STEPS;
    }
  }

  function tickSeqVisual() {
    if (!seqPlaying || !seqAudioCtx) {
      seqVisualRaf = null;
      return;
    }
    seqVisualRaf = requestAnimationFrame(tickSeqVisual);
    const now = seqAudioCtx.currentTime;
    let latest = null;
    while (seqVisualQueue.length > 0 && seqVisualQueue[0].time <= now + 0.015) {
      latest = seqVisualQueue.shift();
    }
    if (latest && latest.step !== seqVisualStep) {
      updatePlayheadDom(latest.step);
      if (latest.hit) {
        window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: latest.step % 4 === 0 ? 0.85 : 0.45 } }));
      }
    }
  }

  function syncSeqPlayButton() {
    if (!seqOverlay) return;
    const btn = seqOverlay.querySelector("[data-seq-play]");
    if (btn) {
      btn.textContent = seqPlaying ? t("⏹ 停止", "⏹ Stop") : t("▶ 播放", "▶ Play");
      btn.classList.toggle("is-playing", seqPlaying);
    }
  }

  function startSeqPlayback() {
    const ctx = ensureSeqAudio();
    if (!ctx) {
      showToast(t("当前浏览器不支持 Web Audio API", "Web Audio API unavailable in this browser"));
      return;
    }
    if (seqPlaying) return;
    seqPlaying = true;
    seqCurrentStep = 0;
    seqVisualQueue.length = 0;
    seqNextStepTime = ctx.currentTime + 0.04;
    syncSeqPlayButton();
    runSeqScheduler();
    clearInterval(seqSchedulerTimer);
    seqSchedulerTimer = setInterval(runSeqScheduler, 25);
    if (!seqVisualRaf) seqVisualRaf = requestAnimationFrame(tickSeqVisual);
  }

  function stopSeqPlayback() {
    seqPlaying = false;
    clearInterval(seqSchedulerTimer);
    seqSchedulerTimer = null;
    if (seqVisualRaf !== null) {
      cancelAnimationFrame(seqVisualRaf);
      seqVisualRaf = null;
    }
    seqVisualQueue.length = 0;
    updatePlayheadDom(-1);
    syncSeqPlayButton();
    suspendSeqAudio();
  }

  function randomizeSeqGrid() {
    seqActivePreset = "";
    const next = SEQ_ROWS.map(() => new Array(SEQ_STEPS).fill(0));
    for (let c = 0; c < SEQ_STEPS; c++) {
      // Musical groove constraints so random beats always sound cohesive
      if (c === 0 || (c % 4 === 0 && Math.random() < 0.7) || (c % 2 === 0 && Math.random() < 0.22)) next[7][c] = 1; // Kick
      if (c === 4 || c === 12 || (Math.random() < 0.14 && c % 2 === 1)) next[6][c] = 1; // Snare
      if ((c % 2 === 0 && Math.random() < 0.8) || Math.random() < 0.26) next[5][c] = 1; // Hat
      if (c === 0 || (c % 4 === 0 && Math.random() < 0.65) || Math.random() < 0.2) next[4][c] = 1; // Bass
      // 1-2 pentatonic melody notes on sparse steps
      if (Math.random() < 0.56) {
        const noteRow = Math.floor(Math.random() * 4);
        next[noteRow][c] = 1;
        if (c % 4 === 0 && Math.random() < 0.28) next[(noteRow + 2) % 4][c] = 1;
      }
    }
    seqGrid = next;
    renderSequencerBody();
    showToast(t("🎲 已生成五声音阶随机节拍！", "🎲 Generated a new pentatonic beat!"));
  }

  // Mount #seq-overlay DOM lazily on first open or upfront lightweight shell
  const seqOverlay = document.createElement("div");
  seqOverlay.id = "seq-overlay";
  seqOverlay.className = "pro-overlay";
  seqOverlay.setAttribute("role", "dialog");
  seqOverlay.setAttribute("aria-modal", "true");
  seqOverlay.inert = true;
  seqOverlay.setAttribute("aria-hidden", "true");
  document.body.appendChild(seqOverlay);

  function syncSeqCodeInput() {
    const inp = seqOverlay.querySelector("#seq-code-input");
    if (inp) inp.value = encodePatternCode(seqGrid, seqBpm);
  }

  function renderSequencerBody() {
    seqOverlay.setAttribute("aria-label", t("16 步像素编曲机", "16-Step Chiptune Sequencer"));
    const code = encodePatternCode(seqGrid, seqBpm);

    const presetsHtml = Object.keys(SEQ_PRESETS)
      .map((key) => {
        const p = SEQ_PRESETS[key];
        const active = seqActivePreset === key ? " active" : "";
        return `<button type="button" class="icon-btn${active}" data-seq-preset="${key}">${escapeHtml(t(p.nameZh, p.nameEn))}</button>`;
      })
      .join("");

    const gridRowsHtml = SEQ_ROWS.map((row, r) => {
      const stepsHtml = [];
      for (let c = 0; c < SEQ_STEPS; c++) {
        const on = seqGrid[r][c] ? " on" : "";
        const beat = c % 4 === 0 ? " beat" : "";
        const now = seqPlaying && c === seqVisualStep ? " now" : "";
        stepsHtml.push(
          `<button type="button" class="seq-step${on}${beat}${now}" data-r="${r}" data-c="${c}" aria-label="${row.label} step ${c + 1}" aria-pressed="${seqGrid[r][c] ? "true" : "false"}"></button>`
        );
      }
      return `<div class="seq-row" style="--row-c:${row.color}"><span class="seq-label">${escapeHtml(row.label)}</span>${stepsHtml.join("")}</div>`;
    }).join("");

    seqOverlay.innerHTML = `
      <div class="pro-card">
        <div class="pro-header">
          <div class="pro-title-wrap">
            <span class="pro-badge">CHIPTUNE · 16-STEP</span>
            <div>
              <h2 class="pro-title">🎛️ ${escapeHtml(t("16 步像素编曲机", "16-Step Chiptune Sequencer"))}</h2>
              <p class="pro-sub">${escapeHtml(t("点击或拖动绘制节拍 · 五声音阶防跑调 · 支持导出 .wav 与分享码", "Click or drag across steps · Pentatonic scale · Export .wav & share code"))}</p>
            </div>
          </div>
          <div class="pro-head-actions">
            <button type="button" class="pro-close" data-close-seq title="${escapeHtml(t("关闭 [Esc]", "Close [Esc]"))}" aria-label="${escapeHtml(t("关闭编曲机", "Close Sequencer"))}">✕</button>
          </div>
        </div>

        <div class="seq-wrap">
          <div class="seq-toolbar">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" class="pro-btn pro-btn-primary${seqPlaying ? " is-playing" : ""}" data-seq-play>${seqPlaying ? escapeHtml(t("⏹ 停止", "⏹ Stop")) : escapeHtml(t("▶ 播放", "▶ Play"))}</button>
              <label class="seq-bpm">
                <span>BPM</span>
                <input id="seq-bpm-range" type="range" min="75" max="145" value="${seqBpm}" aria-label="BPM">
                <strong id="seq-bpm-val">${seqBpm}</strong>
              </label>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" class="icon-btn" data-seq-rand>🎲 ${escapeHtml(t("随机", "Random"))}</button>
              <button type="button" class="icon-btn" data-seq-clear>🧹 ${escapeHtml(t("清空", "Clear"))}</button>
              <button type="button" class="icon-btn" data-seq-wav>⬇ ${escapeHtml(t("导出 .wav", "Export .wav"))}</button>
            </div>
          </div>

          <div class="seq-presets" role="group" aria-label="${escapeHtml(t("预设节拍", "Curated Presets"))}">
            ${presetsHtml}
          </div>

          <div class="seq-grid" id="seq-grid" role="grid" aria-label="${escapeHtml(t("16 步音序网格（可拖动绘制）", "16-step sequencer grid (drag to paint)"))}">
            ${gridRowsHtml}
          </div>

          <div class="seq-share-row">
            <input id="seq-code-input" class="seq-code-input" type="text" value="${escapeHtml(code)}" spellcheck="false" autocomplete="off" aria-label="${escapeHtml(t("节拍分享码", "Beat Share Code"))}">
            <button type="button" class="icon-btn" data-seq-copy>🔗 ${escapeHtml(t("复制分享链接", "Copy Share Link"))}</button>
            <button type="button" class="icon-btn" data-seq-import>📥 ${escapeHtml(t("导入码", "Import"))}</button>
          </div>
        </div>
      </div>
    `;
  }

  function applyStepPaint(stepEl) {
    if (!stepEl || !stepEl.classList || !stepEl.classList.contains("seq-step")) return;
    const r = parseInt(stepEl.getAttribute("data-r"), 10);
    const c = parseInt(stepEl.getAttribute("data-c"), 10);
    if (Number.isNaN(r) || Number.isNaN(c) || r < 0 || r >= SEQ_ROWS.length || c < 0 || c >= SEQ_STEPS) return;
    const key = `${r}:${c}`;
    if (key === seqLastPaintKey) return;
    seqLastPaintKey = key;
    if (seqGrid[r][c] !== seqDragVal) {
      seqGrid[r][c] = seqDragVal;
      seqActivePreset = "";
      stepEl.classList.toggle("on", seqDragVal === 1);
      stepEl.setAttribute("aria-pressed", seqDragVal === 1 ? "true" : "false");
      if (seqDragVal === 1) previewSeqRow(r);
      syncSeqCodeInput();
      seqOverlay.querySelectorAll("[data-seq-preset].active").forEach((b) => b.classList.remove("active"));
    }
  }

  seqOverlay.addEventListener(
    "touchmove",
    (e) => {
      if (seqDragActive) e.preventDefault();
    },
    { passive: false }
  );

  seqOverlay.addEventListener("pointerdown", (e) => {
    const stepEl = e.target && e.target.closest && e.target.closest(".seq-step");
    if (!stepEl) return;
    e.preventDefault();
    const r = parseInt(stepEl.getAttribute("data-r"), 10);
    const c = parseInt(stepEl.getAttribute("data-c"), 10);
    if (Number.isNaN(r) || Number.isNaN(c)) return;
    seqDragActive = true;
    seqDragPointerId = e.pointerId;
    seqDragVal = seqGrid[r][c] ? 0 : 1;
    seqLastPaintKey = "";
    applyStepPaint(stepEl);
  });

  seqOverlay.addEventListener("pointermove", (e) => {
    if (!seqDragActive || e.pointerId !== seqDragPointerId) return;
    e.preventDefault();
    const target = document.elementFromPoint(e.clientX, e.clientY);
    const stepEl = target && target.closest && target.closest(".seq-step");
    if (stepEl && seqOverlay.contains(stepEl)) applyStepPaint(stepEl);
  });

  function endSeqDrag(e) {
    if (!seqDragActive) return;
    if (e && e.pointerId != null && seqDragPointerId !== null && e.pointerId !== seqDragPointerId) return;
    seqDragActive = false;
    seqDragPointerId = null;
    seqLastPaintKey = "";
  }
  window.addEventListener("pointerup", endSeqDrag);
  window.addEventListener("pointercancel", endSeqDrag);

  seqOverlay.addEventListener("input", (e) => {
    if (e.target && e.target.id === "seq-bpm-range") {
      seqBpm = clampBpm(e.target.value);
      const valEl = seqOverlay.querySelector("#seq-bpm-val");
      if (valEl) valEl.textContent = String(seqBpm);
      syncSeqCodeInput();
    }
  });

  seqOverlay.addEventListener("click", (e) => {
    const el = e.target;
    if (!el || !el.closest) return;
    if (el === seqOverlay || el.closest("[data-close-seq]")) {
      closeSequencer();
      return;
    }
    // Keyboard activation fallback for .seq-step (Enter/Space triggers detail === 0 click)
    const stepEl = el.closest(".seq-step");
    if (stepEl && e.detail === 0) {
      const r = parseInt(stepEl.getAttribute("data-r"), 10);
      const c = parseInt(stepEl.getAttribute("data-c"), 10);
      if (!Number.isNaN(r) && !Number.isNaN(c)) {
        seqDragVal = seqGrid[r][c] ? 0 : 1;
        seqLastPaintKey = "";
        applyStepPaint(stepEl);
      }
      return;
    }
    if (el.closest("[data-seq-play]")) {
      if (seqPlaying) stopSeqPlayback();
      else startSeqPlayback();
      return;
    }
    const presetBtn = el.closest("[data-seq-preset]");
    if (presetBtn) {
      const key = presetBtn.getAttribute("data-seq-preset");
      const p = SEQ_PRESETS[key];
      if (p) {
        seqGrid = parsePatternStrings(p.rows);
        seqBpm = p.bpm;
        seqActivePreset = key;
        renderSequencerBody();
        showToast(t(`🎛️ 已载入预设：${p.nameZh} (${p.bpm} BPM)`, `🎛️ Loaded preset: ${p.nameEn} (${p.bpm} BPM)`));
      }
      return;
    }
    if (el.closest("[data-seq-clear]")) {
      seqGrid = SEQ_ROWS.map(() => new Array(SEQ_STEPS).fill(0));
      seqActivePreset = "";
      renderSequencerBody();
      showToast(t("🧹 音序网格已清空", "🧹 Sequencer grid cleared"));
      return;
    }
    if (el.closest("[data-seq-rand]")) {
      randomizeSeqGrid();
      return;
    }
    if (el.closest("[data-seq-wav]")) {
      exportSeqWav();
      return;
    }
    if (el.closest("[data-seq-copy]")) {
      const code = encodePatternCode(seqGrid, seqBpm);
      syncSeqCodeInput();
      const shareUrl = `${location.origin}${location.pathname}#beat=${code}`;
      copyText(shareUrl, t("🔗 节拍分享链接已复制！（打开链接即可还原这段节拍）", "🔗 Beat share link copied! Open it anywhere to load this groove."));
      return;
    }
    if (el.closest("[data-seq-import]")) {
      const inp = seqOverlay.querySelector("#seq-code-input");
      const decoded = decodePatternCode(inp ? inp.value : "");
      if (!decoded) {
        showToast(t("⚠️ 分享码无效，请检查 CXB-... 代码或 #beat= 链接", "⚠️ Invalid pattern code — expected CXB-... or #beat= link"));
        return;
      }
      seqGrid = decoded.grid;
      seqBpm = decoded.bpm;
      seqActivePreset = "";
      renderSequencerBody();
      showToast(t(`📥 已导入节拍 (${seqBpm} BPM)！点击播放试听`, `📥 Pattern imported (${seqBpm} BPM)! Hit Play to listen`));
    }
  });

  function openSequencer() {
    if (seqOpen) return;
    closePeerOverlays("seq-overlay");
    seqOpen = true;
    seqLastFocus = document.activeElement;
    renderSequencerBody();
    seqOverlay.inert = false;
    seqOverlay.removeAttribute("aria-hidden");
    seqOverlay.classList.add("open");
    syncOverlayLock();
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    const closeBtn = seqOverlay.querySelector("[data-close-seq]");
    if (closeBtn) setTimeout(() => closeBtn.focus({ preventScroll: true }), 40);
    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.7 } }));
  }

  function closeSequencer() {
    if (!seqOpen) return;
    stopSeqPlayback();
    endSeqDrag();
    seqOpen = false;
    seqOverlay.classList.remove("open");
    seqOverlay.inert = true;
    seqOverlay.setAttribute("aria-hidden", "true");
    syncOverlayLock();
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    if (seqLastFocus && typeof seqLastFocus.focus === "function" && document.contains(seqLastFocus)) {
      seqLastFocus.focus({ preventScroll: true });
    }
    seqLastFocus = null;
  }

  function checkBeatHash(openOnMatch) {
    const hash = location.hash || "";
    if (!hash.startsWith("#beat=")) return false;
    const decoded = decodePatternCode(hash);
    if (!decoded) {
      showToast(t("⚠️ 链接中的 #beat= 节拍码格式无效，已忽略", "⚠️ Malformed #beat= code in URL — ignored safely"));
      return false;
    }
    seqGrid = decoded.grid;
    seqBpm = decoded.bpm;
    seqActivePreset = "";
    if (openOnMatch) {
      openSequencer();
      showToast(t(`🎛️ 已自动载入分享节拍 (${seqBpm} BPM) · 点击播放试听`, `🎛️ Loaded shared beat (${seqBpm} BPM) · Click Play to listen`));
    } else if (seqOpen) {
      renderSequencerBody();
    }
    return true;
  }

  /* ========================================================================
     PART 3: FORCE-DIRECTED KNOWLEDGE CONSTELLATION GRAPH (#graph-overlay)
     ======================================================================== */
  const GRAPH_COLORS = {
    post: "#f5c2e7",
    project: "#8bd5ca",
    station: "#8aadf4",
    hub: "#c6a0f6",
  };

  const GRAPH_NODES_DEF = [
    // 5 Concept Hub Stars
    { id: "hub-catppuccin", cat: "hub", r: 11, labelZh: "#Catppuccin", labelEn: "#Catppuccin", descZh: "Macchiato 樱花粉 #F5C2E7 × 薰衣草紫视觉基因", descEn: "Catppuccin Macchiato Sakura Pink & Mauve visual DNA", url: "#setup" },
    { id: "hub-offline", cat: "hub", r: 11, labelZh: "#Offline-First", labelEn: "#Offline-First", descZh: "零境外依赖、100% 本地离线可控的工具哲学", descEn: "Zero external blockers, 100% local offline-first craft", url: "#projects" },
    { id: "hub-philosophy", cat: "hub", r: 11, labelZh: "#Philosophy", labelEn: "#Philosophy", descZh: "关于主体性、异化、锚点、从众与“我是谁”的随笔星团", descEn: "Essays on subjectivity, alienation, anchors, conformity & identity", url: "posts/" },
    { id: "hub-sector3250", cat: "hub", r: 11, labelZh: "#Sector-3-250", labelEn: "#Sector-3-250", descZh: "未寻 Miu-3250 网核档案扇区与 250 KB 信号", descEn: "Miu-3250 Webcore archive sector & 250 KB signal", url: "miu/" },
    { id: "hub-pixelspace", cat: "hub", r: 11, labelZh: "#Pixel-Space", labelEn: "#Pixel-Space", descZh: "像素太空舱、流星交互、8-Bit 音频与实验玩具", descEn: "Pixel Space Cabin, meteors, 8-bit audio & sandbox toys", url: "" },

    // 5 Essays
    { id: "post-negentropy", cat: "post", r: 9.8, labelZh: "主体性的光辉：在热寂中逆熵而行", labelEn: "Subjectivity & Negentropy", descZh: "2026-12-01 · 抛开外部规训、唤醒主体性的光辉，以微小力量在热寂中逆熵而行", descEn: "2026-12-01 · Shedding external discipline, awakening subjectivity, and going negentropic against heat death", url: "posts/subjectivity-and-negentropy/" },
    { id: "post-beyond", cat: "post", r: 9.5, labelZh: "超越与语言的重力", labelEn: "Beyond & Alienation", descZh: "Beyond 与 Back and Depression 的分化，象征界与空中阁楼落地", descEn: "Alienation, idealism, symbolic trauma & grounding castles in the sky", url: "posts/beyond-and-alienation/" },
    { id: "post-sunlight", cat: "post", r: 9, labelZh: "第一缕阳光与锚点", labelEn: "First Ray & Anchors", descZh: "感受从来不是对事物本身，而是对「关系」与锚点的反应", descEn: "Feelings respond to relationships, contrast & shifting anchors", url: "posts/first-ray-and-anchor/" },
    { id: "post-school", cat: "post", r: 9.5, labelZh: "教育、从众与我是谁", labelEn: "School & Conformity", descZh: "服从性教育、模板化表达与抛开固有地图后的 who is you?", descEn: "Obedience schooling, standardized answers & questioning who is you?", url: "posts/school-and-conformity/" },
    { id: "post-first", cat: "post", r: 8, labelZh: "My First Post", labelEn: "My First Post", descZh: "轨道空间站的第一条喵星测试广播信号", descEn: "First feline test broadcast from the Orbital Station", url: "posts/my-first-post/" },

    // 9 Open-Source Projects
    { id: "proj-perflite-rs", cat: "project", r: 9.8, labelZh: "PerfLite-RS (Rust)", labelEn: "PerfLite-RS (Rust)", descZh: "Rust/egui 单文件 14 模式原生性能监视器、8 套主题与萌猫灵动岛", descEn: "Single-.exe Rust/egui 14-mode native telemetry monitor, 8 themes & Kitty Island", url: "#projects", extUrl: "https://github.com/ttdssb/perflite-rs" },
    { id: "proj-lan-bridge", cat: "project", r: 9.2, labelZh: "LanBridge 局域网桥", labelEn: "LanBridge (Rust)", descZh: "Rust 双机局域网 WASAPI 无回声双向音麦共享与拖拽文件/剪贴板桥", descEn: "Rust dual-Windows LAN WASAPI echo-free audio/mic & drag-drop file bridge", url: "#projects", extUrl: "https://github.com/ttdssb/lan-bridge" },
    { id: "proj-voice-dictation", cat: "project", r: 9.2, labelZh: "Voice Dictation 语音", labelEn: "Voice Dictation", descZh: "100% 离线 NVIDIA CUDA GPU 语音输入（Fun-ASR-Nano / Qwen3-ASR / Silero VAD）", descEn: "100% offline NVIDIA CUDA GPU dictation (Fun-ASR-Nano / Qwen3-ASR / Silero VAD)", url: "#projects", extUrl: "https://github.com/ttdssb/voice-dictation" },
    { id: "proj-voice-action-router", cat: "project", r: 9.2, labelZh: "Voice Action Router", labelEn: "Voice Action Router", descZh: "零耦合后置语音路由器：<10ms 快路径 + 7 原子工具 + Vibe Coding Agent 桥", descEn: "Zero-coupling post-STT router: <10ms fast-path, 7 Win11 tools & Coding Agent bridge", url: "#projects", extUrl: "https://github.com/ttdssb/voice-action-router" },
    { id: "proj-perflite", cat: "project", r: 8.8, labelZh: "PerfLite (Python)", labelEn: "PerfLite (Python)", descZh: "经典 PySide6 Win11 6 模式 Catppuccin 性能监视器 + 萌猫灵动岛", descEn: "Classic PySide6 Win11 6-Mode Catppuccin telemetry monitor & Kitty Island", url: "#projects", extUrl: "https://github.com/ttdssb/catppuccin-perf-monitor" },
    { id: "proj-galaxy", cat: "project", r: 8.5, labelZh: "星门 Galaxy Portal", labelEn: "Galaxy Portal", descZh: "三星 One UI 免 Root 离线 OCR 炸词与侧屏传送门", descEn: "Rootless Samsung One UI offline OCR & Edge Panel portal", url: "#projects", extUrl: "https://github.com/ttdssb/galaxy-portal" },
    { id: "proj-lt-android", cat: "project", r: 9, labelZh: "轻译 Android", labelEn: "LightTranslate Mobile", descZh: "零 GMS 混元 HY-MT 1.8B + Opus ONNX 端侧离线翻译", descEn: "GMS-free HY-MT 1.8B + Opus ONNX offline Android translator", url: "#projects", extUrl: "https://github.com/ttdssb/light-translate-android" },
    { id: "proj-lt-desktop", cat: "project", r: 8.5, labelZh: "轻译桌面版", labelEn: "LightTranslate Desktop", descZh: "Argos 30ms + Ollama Qwen + RapidOCR 截屏原位译图", descEn: "PySide6 Argos NMT + Ollama Qwen + RapidOCR screenshot tool", url: "#projects", extUrl: "https://github.com/ttdssb/light-translate" },
    { id: "proj-dotfiles", cat: "project", r: 8.5, labelZh: "Catppuccin Dotfiles", labelEn: "Win11 Dotfiles", descZh: "PowerShell omfetch 小猫、亚克力终端与 VS Code 配色", descEn: "PowerShell omfetch, Acrylic Terminal & Sakura VS Code rice", url: "#projects", extUrl: "https://github.com/ttdssb/dotfiles" },

    // 4 Station Rooms
    { id: "st-miu", cat: "station", r: 10, labelZh: "未寻 Miu-3250", labelEn: "Miu-3250 (/miu/)", descZh: "SECTOR 3-250 独立 OC 舱室：标本舱、示波器、设定圣经与画廊", descEn: "SECTOR 3-250 OC Cabin: specimen pod, 4-band scope & gallery", url: "miu/" },
    { id: "st-guestbook", cat: "station", r: 8.5, labelZh: "轨道留言板", labelEn: "Orbital Guestbook", descZh: "GitHub Issues 公开同步留言墙 + 免登录本地便签", descEn: "GitHub Issues synced signal wall & local sticky notes", url: "guestbook/" },
    { id: "st-about", cat: "station", r: 9.5, labelZh: "关于我 · AI 三视角", labelEn: "About · 3 AI Lenses", descZh: "Neon × Claude × DeepSeek 隐私脱敏侧写与全套技术栈", descEn: "Neon, Claude & DeepSeek external profiles + full tech stack", url: "about/" },
    { id: "st-lab", cat: "station", r: 9, labelZh: "空间站实验舱", labelEn: "Orbital Lab (6 Toys)", descZh: "像素放飞画板、五声音阶太空琴、三模型辩论、宇宙遥测与 WebOS", descEn: "Pixel Painter, Pentatonic Synth, 3-AI Debate, Cosmos & WebOS", action: "lab", url: "" },
  ];

  const GRAPH_EDGES_DEF = [
    // Hub <-> Hub
    ["hub-catppuccin", "hub-pixelspace", 0.9],
    ["hub-sector3250", "hub-pixelspace", 0.9],
    ["hub-sector3250", "hub-philosophy", 0.7],
    ["hub-catppuccin", "hub-offline", 0.6],
    // #Catppuccin
    ["hub-catppuccin", "proj-perflite-rs", 1.0],
    ["hub-catppuccin", "proj-perflite", 0.9],
    ["hub-catppuccin", "proj-dotfiles", 1.0],
    ["hub-catppuccin", "st-about", 0.8],
    ["hub-catppuccin", "st-miu", 0.8],
    ["hub-catppuccin", "st-lab", 0.7],
    // #Offline-First
    ["hub-offline", "proj-perflite-rs", 0.9],
    ["hub-offline", "proj-lan-bridge", 1.0],
    ["hub-offline", "proj-voice-dictation", 1.0],
    ["hub-offline", "proj-voice-action-router", 0.8],
    ["hub-offline", "proj-perflite", 0.8],
    ["hub-offline", "proj-galaxy", 1.0],
    ["hub-offline", "proj-lt-android", 1.0],
    ["hub-offline", "proj-lt-desktop", 1.0],
    ["hub-offline", "st-about", 0.7],
    ["hub-offline", "proj-dotfiles", 0.6],
    // #Philosophy
    ["hub-philosophy", "post-negentropy", 1.0],
    ["hub-philosophy", "post-beyond", 1.0],
    ["hub-philosophy", "post-sunlight", 1.0],
    ["hub-philosophy", "post-school", 1.0],
    ["hub-philosophy", "st-about", 0.9],
    ["hub-philosophy", "st-miu", 0.8],
    ["hub-philosophy", "st-lab", 0.6],
    // #Sector-3-250
    ["hub-sector3250", "st-miu", 1.0],
    ["hub-sector3250", "post-first", 0.8],
    ["hub-sector3250", "st-guestbook", 0.7],
    ["hub-sector3250", "post-school", 0.6],
    // #Pixel-Space
    ["hub-pixelspace", "proj-perflite-rs", 0.9],
    ["hub-pixelspace", "proj-dotfiles", 0.9],
    ["hub-pixelspace", "proj-perflite", 0.8],
    ["hub-pixelspace", "st-lab", 1.0],
    ["hub-pixelspace", "st-guestbook", 0.7],
    ["hub-pixelspace", "post-first", 0.8],
    ["hub-pixelspace", "st-miu", 0.8],
    // Peer relationships
    ["proj-perflite-rs", "proj-perflite", 1.0],
    ["proj-perflite-rs", "proj-lan-bridge", 0.9],
    ["proj-perflite-rs", "st-about", 0.7],
    ["proj-lan-bridge", "st-about", 0.7],
    ["proj-lan-bridge", "proj-dotfiles", 0.6],
    ["proj-voice-dictation", "proj-voice-action-router", 1.0],
    ["proj-voice-dictation", "proj-lt-desktop", 0.8],
    ["proj-voice-dictation", "st-about", 0.7],
    ["proj-voice-action-router", "st-about", 0.8],
    ["proj-voice-action-router", "st-lab", 0.7],
    ["proj-lt-android", "proj-lt-desktop", 0.9],
    ["proj-galaxy", "proj-lt-android", 0.7],
    ["post-negentropy", "post-beyond", 0.9],
    ["post-negentropy", "post-school", 0.85],
    ["post-negentropy", "st-about", 0.8],
    ["post-beyond", "post-school", 0.8],
    ["post-sunlight", "post-beyond", 0.7],
    ["st-about", "st-lab", 0.7],
    ["st-guestbook", "post-first", 0.6],
  ];

  // Deterministic background star dust for constellation stage
  const BG_STARS = (function () {
    const arr = [];
    let seed = 91827364;
    const colors = ["#cad3f5", "#f5c2e7", "#c6a0f6", "#8aadf4", "#8bd5ca"];
    for (let i = 0; i < 76; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const rx = (seed & 0xffff) / 0xffff;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const ry = (seed & 0xffff) / 0xffff;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const sz = 0.8 + ((seed & 0xff) / 255) * 1.6;
      arr.push({ rx, ry, sz, a: 0.16 + ((seed >> 8) & 0xff) / 512, c: colors[i % colors.length] });
    }
    return arr;
  })();

  let graphOpen = false;
  let graphLastFocus = null;
  let graphFilter = "all"; // "all" | "post" | "project" | "station"
  let graphNodes = [];
  let graphEdges = [];
  let graphAdj = new Map();

  let graphCanvas = null;
  let graphCtx = null;
  let graphStageEl = null;
  let graphTooltipEl = null;
  let graphW = 800;
  let graphH = 480;
  let graphZoom = 1;
  let graphPanX = 0;
  let graphPanY = 0;
  let graphEnergy = 1;
  let graphRaf = null;

  let graphHoverId = null;
  let graphSelectedId = null;
  let graphTooltipNodeId = null;
  let graphTooltipLang = "";
  let graphDragNode = null;
  let graphPanActive = false;
  let graphPointerId = null;
  let graphDownX = 0;
  let graphDownY = 0;
  let graphMoved = false;
  let graphPanStartX = 0;
  let graphPanStartY = 0;
  let graphLastPointerType = "mouse";

  function computeDefaultGraphZoom() {
    const minSide = Math.min(graphW || 640, graphH || 460);
    return Math.max(0.55, Math.min(1, minSide / 590));
  }

  function initGraphSimulation() {
    graphNodes = GRAPH_NODES_DEF.map((def, idx) => {
      // Place concept hubs on an inner pentagon, other stars in an outer constellation ring
      let angle, rad;
      if (def.cat === "hub") {
        angle = (idx / 5) * Math.PI * 2 - Math.PI / 2;
        rad = 105;
      } else {
        const sub = idx - 5;
        angle = sub * 2.39996 + 0.4; // golden angle spread
        rad = 175 + (sub % 3) * 34;
      }
      return {
        ...def,
        x: Math.cos(angle) * rad,
        y: Math.sin(angle) * rad,
        vx: 0,
        vy: 0,
      };
    });
    const byId = new Map(graphNodes.map((n) => [n.id, n]));
    graphAdj = new Map(graphNodes.map((n) => [n.id, new Set()]));
    graphEdges = [];
    for (let i = 0; i < GRAPH_EDGES_DEF.length; i++) {
      const [sId, tId, w] = GRAPH_EDGES_DEF[i];
      const a = byId.get(sId);
      const b = byId.get(tId);
      if (a && b) {
        graphEdges.push({ a, b, w });
        graphAdj.get(sId).add(tId);
        graphAdj.get(tId).add(sId);
      }
    }
    graphZoom = 1;
    graphPanX = 0;
    graphPanY = 0;
    graphEnergy = 1.0;
  }

  function isNodeActiveUnderFilter(node) {
    if (graphFilter === "all") return true;
    if (node.cat === graphFilter) return true;
    // Keep concept hubs softly active if connected to any matching node
    if (node.cat === "hub") {
      const neighbors = graphAdj.get(node.id);
      if (neighbors) {
        for (const nbId of neighbors) {
          const nb = graphNodes.find((x) => x.id === nbId);
          if (nb && nb.cat === graphFilter) return "bridge";
        }
      }
    }
    return false;
  }

  function worldToScreen(wx, wy) {
    return {
      x: graphW * 0.5 + graphPanX + wx * graphZoom,
      y: graphH * 0.5 + graphPanY + wy * graphZoom,
    };
  }

  function screenToWorld(sx, sy) {
    return {
      x: (sx - graphW * 0.5 - graphPanX) / graphZoom,
      y: (sy - graphH * 0.5 - graphPanY) / graphZoom,
    };
  }

  function findNodeAtScreen(sx, sy, isTouch) {
    const pad = isTouch ? 18 : 10;
    let best = null;
    let bestD = Infinity;
    for (let i = graphNodes.length - 1; i >= 0; i--) {
      const n = graphNodes[i];
      if (!isNodeActiveUnderFilter(n)) continue;
      const p = worldToScreen(n.x, n.y);
      const hitR = n.r * Math.max(0.85, graphZoom) + pad;
      const d = Math.hypot(sx - p.x, sy - p.y);
      if (d <= hitR && d < bestD) {
        best = n;
        bestD = d;
      }
    }
    return best;
  }

  function stepGraphPhysics() {
    const N = graphNodes.length;
    const repulse = 4400;
    const gravity = 0.012;
    const damping = 0.84;

    // Pairwise repulsion
    for (let i = 0; i < N; i++) {
      const a = graphNodes[i];
      for (let j = i + 1; j < N; j++) {
        const b = graphNodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist2 = dx * dx + dy * dy + 16;
        let dist = Math.sqrt(dist2);
        const f = (repulse / dist2) * graphEnergy;
        const fx = (dx / dist) * f;
        const fy = (dy / dist) * f;
        if (a !== graphDragNode) {
          a.vx -= fx;
          a.vy -= fy;
        }
        if (b !== graphDragNode) {
          b.vx += fx;
          b.vy += fy;
        }
      }
    }

    // Hooke spring attraction along weighted edges
    for (let i = 0; i < graphEdges.length; i++) {
      const e = graphEdges[i];
      const dx = e.b.x - e.a.x;
      const dy = e.b.y - e.a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const targetLen = 96 + (1 - e.w) * 52;
      const k = (0.022 + e.w * 0.022) * graphEnergy;
      const force = (dist - targetLen) * k;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      if (e.a !== graphDragNode) {
        e.a.vx += fx;
        e.a.vy += fy;
      }
      if (e.b !== graphDragNode) {
        e.b.vx -= fx;
        e.b.vy -= fy;
      }
    }

    // Centering gravity + integration
    let maxSpeed = 0;
    for (let i = 0; i < N; i++) {
      const n = graphNodes[i];
      if (n === graphDragNode) {
        n.vx = 0;
        n.vy = 0;
        continue;
      }
      n.vx -= n.x * gravity * graphEnergy;
      n.vy -= n.y * gravity * graphEnergy;
      n.vx *= damping;
      n.vy *= damping;
      n.x += n.vx;
      n.y += n.vy;
      // Soft radial boundary so stars stay inside constellation arena
      const r = Math.hypot(n.x, n.y);
      if (r > 345) {
        n.x *= 345 / r;
        n.y *= 345 / r;
      }
      const sp = Math.hypot(n.vx, n.vy);
      if (sp > maxSpeed) maxSpeed = sp;
    }

    if (graphDragNode) {
      graphEnergy = Math.max(graphEnergy, 0.32);
    } else {
      graphEnergy *= 0.982;
      if (maxSpeed < 0.08 && graphEnergy < 0.04) graphEnergy = 0;
    }
  }

  function drawGraphCanvas() {
    if (!graphCtx || !graphCanvas) return;
    const ctx = graphCtx;
    const w = graphW;
    const h = graphH;

    // Deep Catppuccin space backdrop
    ctx.fillStyle = "#11121d";
    ctx.fillRect(0, 0, w, h);

    // Subtle cosmic nebula wash
    const neb = ctx.createRadialGradient(w * 0.5 + graphPanX * 0.25, h * 0.5 + graphPanY * 0.25, 16, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
    neb.addColorStop(0, "rgba(198, 160, 246, 0.11)");
    neb.addColorStop(0.5, "rgba(138, 173, 244, 0.05)");
    neb.addColorStop(1, "rgba(17, 18, 29, 0)");
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, w, h);

    // Background static dust stars
    for (let i = 0; i < BG_STARS.length; i++) {
      const s = BG_STARS[i];
      ctx.globalAlpha = s.a;
      ctx.fillStyle = s.c;
      ctx.fillRect(Math.round(s.rx * w), Math.round(s.ry * h), s.sz, s.sz);
    }
    ctx.globalAlpha = 1;

    const focusId = graphHoverId || graphSelectedId;
    const focusSet = focusId ? graphAdj.get(focusId) : null;

    // Draw constellation edges
    for (let i = 0; i < graphEdges.length; i++) {
      const e = graphEdges[i];
      const stA = isNodeActiveUnderFilter(e.a);
      const stB = isNodeActiveUnderFilter(e.b);
      const p1 = worldToScreen(e.a.x, e.a.y);
      const p2 = worldToScreen(e.b.x, e.b.y);

      let alpha = 0.22 + e.w * 0.2;
      let stroke = "rgba(183, 189, 248, 0.55)";
      let lw = 1 + e.w * 0.7;

      if (!stA || !stB) {
        alpha = 0.05;
      } else if (stA === "bridge" && stB === "bridge") {
        alpha = 0.09;
      }

      if (focusId) {
        if (e.a.id === focusId || e.b.id === focusId) {
          const focusNode = e.a.id === focusId ? e.a : e.b;
          stroke = GRAPH_COLORS[focusNode.cat] || "#f5c2e7";
          alpha = 0.85;
          lw = 2.1;
        } else {
          alpha *= 0.26;
        }
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.restore();
    }

    // Draw stars + crisp readable labels
    const en = isEn();
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const fontSize = Math.max(10, Math.min(13, Math.round(11.5 * Math.pow(graphZoom, 0.35))));
    ctx.font = `600 ${fontSize}px "JetBrainsMono NF", "JetBrains Mono", Consolas, monospace`;

    for (let i = 0; i < graphNodes.length; i++) {
      const n = graphNodes[i];
      const st = isNodeActiveUnderFilter(n);
      const p = worldToScreen(n.x, n.y);
      const color = GRAPH_COLORS[n.cat] || "#f5c2e7";
      const isFocused = focusId === n.id;
      const isNeighbor = Boolean(focusSet && focusSet.has(n.id));

      let nodeAlpha = st === true ? 1 : st === "bridge" ? 0.58 : 0.14;
      if (focusId && !isFocused && !isNeighbor) nodeAlpha *= 0.28;

      const rad = n.r * Math.max(0.75, Math.min(1.45, graphZoom)) * (isFocused ? 1.24 : 1);

      ctx.save();
      ctx.globalAlpha = nodeAlpha;

      // Outer starlight halo
      const haloR = rad * (isFocused ? 3.2 : 2.3);
      const grad = ctx.createRadialGradient(p.x, p.y, rad * 0.2, p.x, p.y, haloR);
      grad.addColorStop(0, color);
      grad.addColorStop(1, "rgba(17, 18, 29, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Hub diamond flare
      if (n.cat === "hub") {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p.x - rad * 1.6, p.y);
        ctx.lineTo(p.x + rad * 1.6, p.y);
        ctx.moveTo(p.x, p.y - rad * 1.6);
        ctx.lineTo(p.x, p.y + rad * 1.6);
        ctx.stroke();
      }

      // Star core
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();

      // Bright white center specular dot
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(p.x - rad * 0.22, p.y - rad * 0.22, Math.max(1.8, rad * 0.32), 0, Math.PI * 2);
      ctx.fill();

      if (isFocused || isNeighbor) {
        ctx.strokeStyle = isFocused ? "#ffffff" : color;
        ctx.lineWidth = isFocused ? 2 : 1.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad + 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Label pill below star
      if (st !== false || isFocused) {
        const label = en ? n.labelEn : n.labelZh;
        const tw = ctx.measureText(label).width;
        const ly = p.y + rad + 6;
        ctx.fillStyle = "rgba(17, 18, 29, 0.78)";
        ctx.fillRect(p.x - tw * 0.5 - 5, ly - 2, tw + 10, fontSize + 4);
        ctx.fillStyle = isFocused ? "#ffffff" : "#cad3f5";
        ctx.fillText(label, p.x, ly);
      }

      ctx.restore();
    }
  }

  function updateGraphTooltip(forceRender) {
    if (!graphTooltipEl) return;
    const activeId = graphSelectedId || graphHoverId;
    if (!activeId) {
      graphTooltipEl.hidden = true;
      graphTooltipNodeId = null;
      return;
    }
    const node = graphNodes.find((n) => n.id === activeId);
    if (!node) {
      graphTooltipEl.hidden = true;
      graphTooltipNodeId = null;
      return;
    }

    const curLang = isEn() ? "en" : "zh";
    const isInteractive = Boolean(graphSelectedId);
    graphTooltipEl.style.pointerEvents = isInteractive ? "auto" : "none";

    if (forceRender || graphTooltipNodeId !== activeId || graphTooltipLang !== curLang || graphTooltipEl.dataset.inter !== (isInteractive ? "1" : "0")) {
      graphTooltipNodeId = activeId;
      graphTooltipLang = curLang;
      graphTooltipEl.dataset.inter = isInteractive ? "1" : "0";

      const catLabels = {
        post: t("随笔", "Essay"),
        project: t("开源项目", "Project"),
        station: t("空间站舱室", "Station"),
        hub: t("概念星核", "Concept Hub"),
      };
      const linksCount = graphAdj.get(node.id) ? graphAdj.get(node.id).size : 0;
      const title = isEn() ? node.labelEn : node.labelZh;
      const desc = isEn() ? node.descEn : node.descZh;
      const color = GRAPH_COLORS[node.cat] || "#f5c2e7";

      const actionsHtml = isInteractive
        ? `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <button type="button" class="pro-btn pro-btn-primary" style="min-height:32px;padding:4px 10px;font-size:12px;" data-graph-jump="${escapeHtml(node.id)}">✦ ${escapeHtml(t("跃迁前往 →", "Jump →"))}</button>
            ${node.extUrl ? `<a class="btn btn-ghost" style="min-height:32px;padding:4px 10px;font-size:12px;border-radius:9px;" href="${escapeHtml(node.extUrl)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>` : ""}
          </div>`
        : `<small>✦ ${escapeHtml(t("点击星辰直接跃迁前往", "Click star to jump"))}</small>`;

      graphTooltipEl.innerHTML = `
        <strong style="color:${color}">${escapeHtml(title)}</strong>
        <div style="font-size:11px;color:#a5adcb;font-family:var(--font-mono);margin-bottom:4px;">${escapeHtml(catLabels[node.cat] || node.cat)} · ${linksCount} ${escapeHtml(t("连线", "links"))}</div>
        <div>${escapeHtml(desc)}</div>
        ${actionsHtml}
      `;
    }
    graphTooltipEl.hidden = false;

    const pos = worldToScreen(node.x, node.y);
    const tipW = graphTooltipEl.offsetWidth || Math.min(272, graphW - 20);
    const tipH = graphTooltipEl.offsetHeight || 118;
    let left = pos.x + 16;
    if (left + tipW > graphW - 10) left = Math.max(10, pos.x - tipW - 16);
    let top = pos.y - tipH * 0.45;
    top = Math.max(10, Math.min(graphH - tipH - 10, top));
    graphTooltipEl.style.left = `${Math.round(left)}px`;
    graphTooltipEl.style.top = `${Math.round(top)}px`;
  }

  function jumpToGraphNode(node) {
    if (!node) return;
    closeGraph();
    if (node.action === "lab") {
      if (window.CxestyLab && typeof window.CxestyLab.open === "function") {
        window.CxestyLab.open("paint");
      }
      return;
    }
    navigateRoute(node.url || "");
  }

  function tickGraph() {
    if (!graphOpen || document.hidden) {
      graphRaf = null;
      return;
    }
    if (graphEnergy > 0.005 || graphDragNode) {
      stepGraphPhysics();
    }
    drawGraphCanvas();
    if (graphSelectedId || graphHoverId) updateGraphTooltip();

    // Auto-sleep when relaxed & idle so 0% CPU is wasted!
    if (graphEnergy <= 0.005 && !graphDragNode && !graphPanActive) {
      graphRaf = null;
      return;
    }
    graphRaf = requestAnimationFrame(tickGraph);
  }

  function wakeGraph(boostEnergy) {
    if (!graphOpen) return;
    if (typeof boostEnergy === "number") graphEnergy = Math.max(graphEnergy, boostEnergy);
    if (graphRaf === null) {
      graphRaf = requestAnimationFrame(tickGraph);
    }
  }

  function stopGraphLoop() {
    if (graphRaf !== null) {
      cancelAnimationFrame(graphRaf);
      graphRaf = null;
    }
  }

  function resizeGraphCanvas() {
    if (!graphCanvas || !graphStageEl) return;
    const rect = graphStageEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    graphW = Math.round(rect.width);
    graphH = Math.round(rect.height);
    graphCanvas.width = Math.round(graphW * dpr);
    graphCanvas.height = Math.round(graphH * dpr);
    graphCtx = graphCanvas.getContext("2d");
    if (graphCtx) {
      graphCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawGraphCanvas();
      updateGraphTooltip();
    }
  }

  // Mount #graph-overlay DOM
  const graphOverlay = document.createElement("div");
  graphOverlay.id = "graph-overlay";
  graphOverlay.className = "pro-overlay";
  graphOverlay.setAttribute("role", "dialog");
  graphOverlay.setAttribute("aria-modal", "true");
  graphOverlay.inert = true;
  graphOverlay.setAttribute("aria-hidden", "true");
  document.body.appendChild(graphOverlay);

  function renderGraphShell() {
    graphOverlay.setAttribute("aria-label", t("交互式知识星图", "Knowledge Constellation Graph"));
    const filters = [
      { id: "all", zh: "全部", en: "All" },
      { id: "post", zh: "随笔", en: "Essays" },
      { id: "project", zh: "项目", en: "Projects" },
      { id: "station", zh: "空间站", en: "Station" },
    ];
    const filterBtns = filters
      .map(
        (f) =>
          `<button type="button" class="graph-filter-btn${graphFilter === f.id ? " active" : ""}" data-graph-filter="${f.id}">${escapeHtml(t(f.zh, f.en))}</button>`
      )
      .join("");

    graphOverlay.innerHTML = `
      <div class="pro-card">
        <div class="pro-header">
          <div class="pro-title-wrap">
            <span class="pro-badge">CONSTELLATION · ${GRAPH_NODES_DEF.length} STARS</span>
            <div>
              <h2 class="pro-title">🌌 ${escapeHtml(t("轨道知识星图", "Knowledge Constellation Graph"))}</h2>
              <p class="pro-sub">${escapeHtml(t("物理弹簧星轨 · 拖拽星辰探索关联 · 点击直达任意舱室（音乐不断流）", "Force-directed constellation · Drag stars to explore · Click to PJAX-jump"))}</p>
            </div>
          </div>
          <div class="pro-head-actions">
            <button type="button" class="pro-close" data-close-graph title="${escapeHtml(t("关闭 [Esc]", "Close [Esc]"))}" aria-label="${escapeHtml(t("关闭星图", "Close Graph"))}">✕</button>
          </div>
        </div>

        <div class="graph-toolbar">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;" role="group" aria-label="${escapeHtml(t("星图分类筛选", "Filter nodes by category"))}">
            ${filterBtns}
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button type="button" class="pro-btn" data-graph-zoom="in" title="${escapeHtml(t("放大", "Zoom In"))}">+</button>
            <button type="button" class="pro-btn" data-graph-zoom="out" title="${escapeHtml(t("缩小", "Zoom Out"))}">−</button>
            <button type="button" class="pro-btn" data-graph-recenter>⌖ ${escapeHtml(t("重置视角", "Recenter"))}</button>
          </div>
        </div>

        <div class="graph-stage" id="graph-stage">
          <canvas class="graph-canvas" id="graph-canvas" aria-label="${escapeHtml(t("可拖拽交互知识星图画布", "Interactive draggable knowledge constellation canvas"))}"></canvas>
          <div class="graph-tooltip" id="graph-tooltip" hidden></div>
        </div>

        <div class="graph-legend">
          <span><i style="background:${GRAPH_COLORS.post}"></i>${escapeHtml(t("随笔", "Essays"))}</span>
          <span><i style="background:${GRAPH_COLORS.project}"></i>${escapeHtml(t("项目", "Projects"))}</span>
          <span><i style="background:${GRAPH_COLORS.station}"></i>${escapeHtml(t("空间站", "Station"))}</span>
          <span><i style="background:${GRAPH_COLORS.hub}"></i>${escapeHtml(t("概念星核", "Concept Hubs"))}</span>
          <span style="margin-left:auto;opacity:0.78;">${escapeHtml(t("拖拽星辰调整星轨 · 点击直达页面", "Drag stars or canvas · Click a star to jump"))}</span>
        </div>
      </div>
    `;

    graphStageEl = graphOverlay.querySelector("#graph-stage");
    graphCanvas = graphOverlay.querySelector("#graph-canvas");
    graphTooltipEl = graphOverlay.querySelector("#graph-tooltip");
    graphTooltipNodeId = null;
    bindGraphCanvasEvents();
  }

  function getCanvasLocalPoint(e) {
    const rect = graphCanvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function bindGraphCanvasEvents() {
    if (!graphCanvas || graphCanvas.dataset.bound) return;
    graphCanvas.dataset.bound = "1";

    graphCanvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      graphLastPointerType = e.pointerType || "mouse";
      const pt = getCanvasLocalPoint(e);
      const hit = findNodeAtScreen(pt.x, pt.y, graphLastPointerType === "touch");
      graphPointerId = e.pointerId;
      graphDownX = pt.x;
      graphDownY = pt.y;
      graphMoved = false;

      try {
        graphCanvas.setPointerCapture && graphCanvas.setPointerCapture(e.pointerId);
      } catch (_) {}

      if (hit) {
        graphDragNode = hit;
        graphHoverId = hit.id;
        wakeGraph(0.45);
      } else {
        graphPanActive = true;
        graphPanStartX = graphPanX;
        graphPanStartY = graphPanY;
        if (graphSelectedId) {
          graphSelectedId = null;
          updateGraphTooltip();
          drawGraphCanvas();
        }
      }
    });

    graphCanvas.addEventListener("pointermove", (e) => {
      const pt = getCanvasLocalPoint(e);
      if (graphDragNode && e.pointerId === graphPointerId) {
        e.preventDefault();
        if (Math.hypot(pt.x - graphDownX, pt.y - graphDownY) > 6) graphMoved = true;
        const wpt = screenToWorld(pt.x, pt.y);
        graphDragNode.x = Math.max(-345, Math.min(345, wpt.x));
        graphDragNode.y = Math.max(-345, Math.min(345, wpt.y));
        wakeGraph(0.35);
        return;
      }
      if (graphPanActive && e.pointerId === graphPointerId) {
        e.preventDefault();
        if (Math.hypot(pt.x - graphDownX, pt.y - graphDownY) > 5) graphMoved = true;
        graphPanX = graphPanStartX + (pt.x - graphDownX);
        graphPanY = graphPanStartY + (pt.y - graphDownY);
        drawGraphCanvas();
        updateGraphTooltip();
        return;
      }
      // Desktop hover inspection
      if (e.pointerType !== "touch") {
        const hit = findNodeAtScreen(pt.x, pt.y, false);
        const nextId = hit ? hit.id : null;
        if (nextId !== graphHoverId) {
          graphHoverId = nextId;
          graphCanvas.style.cursor = nextId ? "pointer" : "grab";
          drawGraphCanvas();
          updateGraphTooltip();
        }
      }
    });

    const endPointer = (e) => {
      if (e.pointerId !== graphPointerId) return;
      const clickedNode = graphDragNode;
      const wasClick = !graphMoved;
      graphDragNode = null;
      graphPanActive = false;
      graphPointerId = null;

      if (clickedNode && wasClick) {
        if (graphLastPointerType === "touch") {
          // Touch ergonomics: first tap reveals tooltip & Jump button; second tap on same star jumps directly
          if (graphSelectedId === clickedNode.id) {
            jumpToGraphNode(clickedNode);
          } else {
            graphSelectedId = clickedNode.id;
            graphHoverId = clickedNode.id;
            drawGraphCanvas();
            updateGraphTooltip();
          }
        } else {
          jumpToGraphNode(clickedNode);
        }
      }
    };
    graphCanvas.addEventListener("pointerup", endPointer);
    graphCanvas.addEventListener("pointercancel", endPointer);

    graphCanvas.addEventListener("pointerleave", (e) => {
      if (e.relatedTarget && graphTooltipEl && graphTooltipEl.contains(e.relatedTarget)) return;
      if (!graphDragNode && graphHoverId && !graphSelectedId) {
        graphHoverId = null;
        graphCanvas.style.cursor = "grab";
        drawGraphCanvas();
        updateGraphTooltip();
      }
    });

    if (graphStageEl && !graphStageEl.dataset.leaveBound) {
      graphStageEl.dataset.leaveBound = "1";
      graphStageEl.addEventListener("pointerleave", () => {
        if (!graphDragNode && graphHoverId && !graphSelectedId) {
          graphHoverId = null;
          if (graphCanvas) graphCanvas.style.cursor = "grab";
          drawGraphCanvas();
          updateGraphTooltip();
        }
      });
    }

    graphCanvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.12 : 0.89;
        graphZoom = Math.max(0.55, Math.min(2.2, graphZoom * factor));
        drawGraphCanvas();
        updateGraphTooltip();
      },
      { passive: false }
    );
  }

  graphOverlay.addEventListener("click", (e) => {
    const el = e.target;
    if (!el || !el.closest) return;
    if (el === graphOverlay || el.closest("[data-close-graph]")) {
      closeGraph();
      return;
    }
    const filterBtn = el.closest("[data-graph-filter]");
    if (filterBtn) {
      graphFilter = filterBtn.getAttribute("data-graph-filter") || "all";
      graphOverlay.querySelectorAll(".graph-filter-btn").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-graph-filter") === graphFilter);
      });
      graphSelectedId = null;
      graphHoverId = null;
      updateGraphTooltip();
      wakeGraph(0.35);
      return;
    }
    const zoomBtn = el.closest("[data-graph-zoom]");
    if (zoomBtn) {
      const dir = zoomBtn.getAttribute("data-graph-zoom");
      graphZoom = Math.max(0.55, Math.min(2.2, graphZoom * (dir === "in" ? 1.2 : 0.82)));
      drawGraphCanvas();
      updateGraphTooltip();
      return;
    }
    if (el.closest("[data-graph-recenter]")) {
      graphZoom = computeDefaultGraphZoom();
      graphPanX = 0;
      graphPanY = 0;
      graphSelectedId = null;
      updateGraphTooltip();
      wakeGraph(0.55);
      return;
    }
    const jumpBtn = el.closest("[data-graph-jump]");
    if (jumpBtn) {
      const id = jumpBtn.getAttribute("data-graph-jump");
      const node = graphNodes.find((n) => n.id === id);
      if (node) jumpToGraphNode(node);
    }
  });

  function openGraph() {
    if (graphOpen) return;
    closePeerOverlays("graph-overlay");
    if (graphNodes.length === 0) initGraphSimulation();
    graphOpen = true;
    graphLastFocus = document.activeElement;
    graphHoverId = null;
    graphSelectedId = null;
    renderGraphShell();
    graphOverlay.inert = false;
    graphOverlay.removeAttribute("aria-hidden");
    graphOverlay.classList.add("open");
    syncOverlayLock();
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();

    requestAnimationFrame(() => {
      resizeGraphCanvas();
      graphZoom = computeDefaultGraphZoom();
      drawGraphCanvas();
      wakeGraph(0.95);
    });
    const closeBtn = graphOverlay.querySelector("[data-close-graph]");
    if (closeBtn) setTimeout(() => closeBtn.focus({ preventScroll: true }), 40);
    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.7 } }));
  }

  function closeGraph() {
    if (!graphOpen) return;
    stopGraphLoop();
    graphOpen = false;
    graphDragNode = null;
    graphPanActive = false;
    graphHoverId = null;
    graphSelectedId = null;
    graphOverlay.classList.remove("open");
    graphOverlay.inert = true;
    graphOverlay.setAttribute("aria-hidden", "true");
    syncOverlayLock();
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    if (graphLastFocus && typeof graphLastFocus.focus === "function" && document.contains(graphLastFocus)) {
      graphLastFocus.focus({ preventScroll: true });
    }
    graphLastFocus = null;
  }

  window.addEventListener(
    "resize",
    () => {
      if (graphOpen) resizeGraphCanvas();
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopGraphLoop();
    } else if (graphOpen) {
      wakeGraph(0.08);
    }
  });

  /* ========================================================================
     PART 4: GLOBAL ESCAPE ISOLATION, DELEGATED TRIGGERS & syncPage()
     ======================================================================== */
  if (core && typeof core.registerEsc === "function") {
    core.registerEsc(
      "pro",
      121,
      () => seqOpen || graphOpen,
      () => {
        if (seqOpen) closeSequencer();
        else if (graphOpen) closeGraph();
      }
    );
  } else {
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key !== "Escape") return;
        if (seqOpen) {
          e.preventDefault();
          e.stopImmediatePropagation();
          closeSequencer();
          return;
        }
        if (graphOpen) {
          e.preventDefault();
          e.stopImmediatePropagation();
          closeGraph();
        }
      },
      true
    );

    document.addEventListener("click", (e) => {
      const el = e.target;
      if (!el || !el.closest) return;
      if (el.closest("[data-open-graph]")) {
        openGraph();
        return;
      }
      if (el.closest("[data-open-seq]")) {
        openSequencer();
        return;
      }
      if (el.closest("[data-open-arcade]")) {
        if (window.CxestyArcade && typeof window.CxestyArcade.openArcade === "function") {
          if (!document.querySelector("#arcade-overlay.open")) window.CxestyArcade.openArcade();
        }
        return;
      }
      if (el.closest("[data-open-globe]")) {
        if (window.CxestyArcade && typeof window.CxestyArcade.openGlobe === "function") {
          if (!document.querySelector("#globe-overlay.open")) window.CxestyArcade.openGlobe();
        }
      }
    });

    window.addEventListener("hashchange", () => {
      checkBeatHash(true);
    });

    if (location.hash && location.hash.startsWith("#beat=")) {
      setTimeout(() => checkBeatHash(true), 120);
    }
  }

  window.addEventListener("cxesty:lang-change", () => {
    if (seqOpen) renderSequencerBody();
    if (graphOpen) {
      renderGraphShell();
      resizeGraphCanvas();
      drawGraphCanvas();
      updateGraphTooltip(true);
    }
  });

  function syncPage() {
    if (seqOpen) renderSequencerBody();
    if (graphOpen) {
      resizeGraphCanvas();
      drawGraphCanvas();
    }
  }

  window.CxestyPro = {
    openSequencer,
    closeSequencer,
    openGraph,
    closeGraph,
    search,
    checkBeatHash,
    syncPage,
  };
})();
