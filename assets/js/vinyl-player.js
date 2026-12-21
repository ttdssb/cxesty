/* ==========================================================================
   CXESTY ON TOP — Black Vinyl Turntable Player (v29)
   - Multi-Track Vinyl Rack (Default #1 Odiokasetto De Saisei + 0-KB Gen Lo-Fi)
   - 23-Track NetEase Cloud Music Crate (100% Lazy-Mount, Full Cover/Mini Sync)
   - 3-Channel 0-KB Web Audio Ambient Mixer (Vinyl Crackle / Cabin Hum / Rain)
   - Fullscreen Black Vinyl Radial Particle Spectrum Screensaver
   - Clean full-cover vinyl disc (no center nail!), articulated SVG tonearm
   - Lazy audio load (preload="none"), PJAX-safe, Bilingual 中 / EN, full inert a11y
   ========================================================================== */
(function () {
  "use strict";

  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const rel = (p) => new URL(p || "", siteRoot).href;
  const t = (zh, en) => (window.CxestyI18n && window.CxestyI18n.isEn() ? en : zh);

  // Drop additional .m4a/.mp3 files into assets/audio/ and append to TRACKS anytime!
  const TRACKS = [
    {
      id: "odiokasetto",
      kind: "audio",
      title: "Odiokasetto De Saisei",
      artist: "Rory in early 20s",
      album: "Setari No Miu",
      composer: "Shizuma Lietova",
      src: rel("assets/audio/odiokasetto.m4a"),
      cover: rel("assets/img/avatar-glitch.webp"),
      durLabel: "02:13",
    },
    {
      id: "orbital-drift",
      kind: "generative",
      title: "Orbital Drift (03:00 Lo-Fi)",
      artist: "Space Cabin Synth",
      album: "0-KB Generative Tape",
      composer: "Web Audio API",
      cover: rel("assets/img/space-poster.webp"),
      durLabel: "∞ LIVE",
    },
  ];

  let trackIdx = 0;
  const curTrack = () => TRACKS[trackIdx];

  const audio = new Audio();
  audio.preload = "none";
  audio.loop = true;
  audio.crossOrigin = "anonymous";

  let savedVol = 0.65;
  try {
    const v = parseFloat(localStorage.getItem("cxesty_vinyl_vol"));
    if (!Number.isNaN(v) && v >= 0 && v <= 1) savedVol = v;
  } catch (_) {}
  audio.volume = savedVol;

  let loadedSrc = "";
  function ensureAudioSrc() {
    const tr = curTrack();
    if (tr.kind !== "audio" || loadedSrc === tr.src) return;
    audio.src = tr.src;
    loadedSrc = tr.src;
    try {
      const savedTime = parseFloat(sessionStorage.getItem("cxesty_vinyl_t") || "0");
      if (tr.id === "odiokasetto" && savedTime > 1 && savedTime < 128) {
        audio.addEventListener(
          "loadedmetadata",
          () => {
            if (savedTime < audio.duration - 2) audio.currentTime = savedTime;
          },
          { once: true }
        );
      }
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     Shared Web Audio Graph (Analyser + 3-Channel Ambient Mixer + Gen Lo-Fi)
     ------------------------------------------------------------------------ */
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let mediaSrcConnected = false;

  // Ambient Mixer Nodes
  let crackleGain = null;
  let humGain = null;
  let rainGain = null;
  let ambientReady = false;
  const ambLevels = { crackle: 0, hum: 0, rain: 0 };

  // Generative Track #2 State
  let genPlaying = false;
  let genTimer = null;
  let genStep = 0;

  function ensureAudioCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) {
      audioCtx = new AC();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.8;
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function connectMediaAnalyser() {
    const ctx = ensureAudioCtx();
    if (!ctx || mediaSrcConnected) return;
    try {
      const srcNode = ctx.createMediaElementSource(audio);
      srcNode.connect(analyser);
      mediaSrcConnected = true;
    } catch (_) {}
  }

  function setupAmbientMixer() {
    const ctx = ensureAudioCtx();
    if (!ctx || ambientReady) return;
    ambientReady = true;

    // 1. Vinyl Crackle (2s looping procedural micro-pop buffer)
    const cLen = ctx.sampleRate * 2;
    const cBuf = ctx.createBuffer(1, cLen, ctx.sampleRate);
    const cData = cBuf.getChannelData(0);
    for (let i = 0; i < cLen; i++) {
      let v = (Math.random() * 2 - 1) * 0.015;
      if (Math.random() < 0.00055) v += (Math.random() * 2 - 1) * 0.42;
      cData[i] = v;
    }
    const cSrc = ctx.createBufferSource();
    cSrc.buffer = cBuf;
    cSrc.loop = true;
    const cHp = ctx.createBiquadFilter();
    cHp.type = "highpass";
    cHp.frequency.value = 1100;
    crackleGain = ctx.createGain();
    crackleGain.gain.value = 0;
    cSrc.connect(cHp);
    cHp.connect(crackleGain);
    crackleGain.connect(analyser);
    cSrc.start();

    // 2. Space Cabin Low Engine Hum (warm filtered dual-harmonic drone)
    const humOsc1 = ctx.createOscillator();
    const humOsc2 = ctx.createOscillator();
    humOsc1.type = "sine";
    humOsc1.frequency.value = 58;
    humOsc2.type = "triangle";
    humOsc2.frequency.value = 116.5;
    const hLp = ctx.createBiquadFilter();
    hLp.type = "lowpass";
    hLp.frequency.value = 175;
    humGain = ctx.createGain();
    humGain.gain.value = 0;
    humOsc1.connect(hLp);
    humOsc2.connect(hLp);
    hLp.connect(humGain);
    humGain.connect(analyser);
    humOsc1.start();
    humOsc2.start();

    // 3. Space Rain (3s looping pink-filtered soft rain noise)
    const rLen = ctx.sampleRate * 3;
    const rBuf = ctx.createBuffer(1, rLen, ctx.sampleRate);
    const rData = rBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < rLen; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      rData[i] = (b0 + b1 + b2 + white * 0.04) * 0.35;
    }
    const rSrc = ctx.createBufferSource();
    rSrc.buffer = rBuf;
    rSrc.loop = true;
    const rBp = ctx.createBiquadFilter();
    rBp.type = "bandpass";
    rBp.frequency.value = 920;
    rBp.Q.value = 0.65;
    rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    rSrc.connect(rBp);
    rBp.connect(rainGain);
    rainGain.connect(analyser);
    rSrc.start();
  }

  function setAmbientChannel(name, pct) {
    const val = Math.max(0, Math.min(100, Number(pct) || 0));
    ambLevels[name] = val;
    if (val > 0) setupAmbientMixer();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const norm = val / 100;
    if (name === "crackle" && crackleGain) crackleGain.gain.setTargetAtTime(norm * 0.36, now, 0.06);
    if (name === "hum" && humGain) humGain.gain.setTargetAtTime(norm * 0.16, now, 0.06);
    if (name === "rain" && rainGain) rainGain.gain.setTargetAtTime(norm * 0.34, now, 0.06);
    updateAmbientBadge();
  }

  function startGenerativeTrack() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    genPlaying = true;
    const CHORDS = [
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0], // G6
      [164.81, 246.94, 293.66, 392.0], // Em7
    ];
    const MELODY = [523.25, 587.33, 659.25, 783.99, 880.0];

    function triggerBar() {
      if (!genPlaying || !audioCtx) return;
      const now = audioCtx.currentTime;
      const master = audio.muted ? 0 : audio.volume;
      if (master <= 0) {
        genStep += 1;
        return;
      }
      const chordPeak = Math.max(0.0002, 0.048 * master);
      const bellPeak = Math.max(0.0002, 0.055 * master);
      const chord = CHORDS[genStep % CHORDS.length];
      chord.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        const lp = audioCtx.createBiquadFilter();
        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(f, now);
        lp.type = "lowpass";
        lp.frequency.value = 950;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(chordPeak, now + 0.45);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.7);
        osc.connect(lp);
        lp.connect(g);
        g.connect(analyser);
        osc.start(now);
        osc.stop(now + 2.8);
      });
      // Soft space bell pluck
      const bellFreq = MELODY[(genStep * 3 + Math.floor(Math.random() * 2)) % MELODY.length];
      const bOsc = audioCtx.createOscillator();
      const bGain = audioCtx.createGain();
      bOsc.type = "sine";
      bOsc.frequency.setValueAtTime(bellFreq, now + 0.6);
      bGain.gain.setValueAtTime(0.0001, now + 0.6);
      bGain.gain.linearRampToValueAtTime(bellPeak, now + 0.64);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
      bOsc.connect(bGain);
      bGain.connect(analyser);
      bOsc.start(now + 0.6);
      bOsc.stop(now + 2.2);

      genStep += 1;
      window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.6 } }));
    }

    triggerBar();
    clearInterval(genTimer);
    genTimer = setInterval(triggerBar, 2600);
    syncUi();
  }

  function stopGenerativeTrack() {
    genPlaying = false;
    clearInterval(genTimer);
    genTimer = null;
  }

  function isAnyPlaying() {
    return curTrack().kind === "generative" ? genPlaying : !audio.paused;
  }

  /* ------------------------------------------------------------------------
     Mount Floating Vinyl Dock + Expanded Turntable Deck
     ------------------------------------------------------------------------ */
  const dock = document.createElement("div");
  dock.id = "vinyl-dock";
  dock.className = "vinyl-dock";
  dock.setAttribute("role", "region");
  dock.setAttribute("aria-label", "黑胶唱片机播放器");

  dock.innerHTML = `
    <div class="vinyl-deck" id="vinyl-deck">
      <div class="vinyl-deck-top">
        <strong><i class="vinyl-led"></i>VINYL DECK · 33⅓ RPM</strong>
        <div class="vinyl-top-acts">
          <button type="button" class="vinyl-icon-toggle" id="vinyl-viz-btn" title="全屏粒子屏保">✨ 屏保</button>
          <button type="button" class="vinyl-icon-toggle" id="vinyl-collapse" title="收起唱片机">收起 ▾</button>
        </div>
      </div>

      <div class="vinyl-stage">
        <div class="vinyl-platter-glow" aria-hidden="true"></div>
        <div class="vinyl-record" id="vinyl-record" title="点击黑胶播放 / 暂停">
          <div class="vinyl-label">
            <img id="vinyl-cover-img" src="${TRACKS[0].cover}" alt="${TRACKS[0].album}" width="132" height="132" loading="lazy">
          </div>
        </div>

        <svg class="vinyl-tonearm" viewBox="0 0 74 148" fill="none" aria-hidden="true">
          <circle cx="54" cy="18" r="11" fill="#24273a" stroke="#cad3f5" stroke-width="2.5"/>
          <circle cx="54" cy="18" r="4.5" fill="#f5c2e7"/>
          <path d="M54 22 C52 62, 46 86, 26 118" stroke="#eef1ff" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M54 22 C52 62, 46 86, 26 118" stroke="#c6a0f6" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>
          <g transform="translate(21 114) rotate(32)">
            <rect x="-5" y="0" width="12" height="19" rx="3" fill="#eef1ff" stroke="#24273a" stroke-width="1.5"/>
            <rect x="-2" y="13" width="6" height="5" rx="1" fill="#f5c2e7"/>
          </g>
        </svg>
      </div>

      <div class="vinyl-info-row">
        <div style="min-width:0;">
          <div class="vinyl-track-name" id="vinyl-track-name">${TRACKS[0].title}</div>
          <div class="vinyl-track-sub" id="vinyl-track-sub">${TRACKS[0].artist} · ${TRACKS[0].album}</div>
        </div>
        <div class="vinyl-eq" id="vinyl-eq" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
        </div>
      </div>

      <div class="vinyl-progress-wrap">
        <input id="vinyl-seek" class="vinyl-seek" type="range" min="0" max="1000" value="0" aria-label="播放进度">
        <div class="vinyl-times">
          <span id="vinyl-cur">00:00</span>
          <span id="vinyl-composer" style="color:var(--overlay0)">作曲: ${TRACKS[0].composer}</span>
          <span id="vinyl-dur">${TRACKS[0].durLabel}</span>
        </div>
      </div>

      <div class="vinyl-controls">
        <div class="vinyl-ctrl-left">
          <button id="vinyl-prev" class="vinyl-icon-toggle" type="button" title="上一张唱片">‹</button>
          <button id="vinyl-play-main" class="vinyl-play-main" type="button">▶ 落针播放</button>
          <button id="vinyl-next" class="vinyl-icon-toggle" type="button" title="下一张唱片">›</button>
          <button id="vinyl-amb-toggle" class="vinyl-icon-toggle" type="button" title="0 KB 环境白噪音混音器">🌧️</button>
          <button id="vinyl-ncm-toggle" class="vinyl-icon-toggle vinyl-ncm-toggle" type="button" title="网易云歌单 23 首">☁️ 歌单 23</button>
          <button id="vinyl-loop" class="vinyl-icon-toggle active" type="button" title="单曲循环">↻</button>
        </div>
        <div class="vinyl-vol-wrap">
          <button id="vinyl-mute" class="vinyl-icon-toggle" type="button" title="静音">🔊</button>
          <input id="vinyl-vol" class="vinyl-vol" type="range" min="0" max="100" value="${Math.round(savedVol * 100)}" aria-label="音量">
        </div>
      </div>

      <!-- 3-Channel 0-KB Web Audio Ambient Mixer -->
      <div class="vinyl-ambient" id="vinyl-ambient" hidden>
        <div class="vinyl-amb-head">
          <span id="vinyl-amb-title">🌧️ 太空舱环境音 · 0 KB 实时合成</span>
          <button type="button" class="vinyl-amb-preset" id="vinyl-amb-preset">✦ 深夜预设</button>
        </div>
        <label class="vinyl-amb-row">
          <span id="amb-lbl-crackle">黑胶炒豆底噪</span>
          <input type="range" min="0" max="100" value="0" data-amb-ch="crackle">
        </label>
        <label class="vinyl-amb-row">
          <span id="amb-lbl-hum">太空舱低频引擎</span>
          <input type="range" min="0" max="100" value="0" data-amb-ch="hum">
        </label>
        <label class="vinyl-amb-row">
          <span id="amb-lbl-rain">星际敲窗雨声</span>
          <input type="range" min="0" max="100" value="0" data-amb-ch="rain">
        </label>
      </div>

      <!-- 23-Track NetEase Cloud Music Crate (100% Lazy-Mount, Zero Initial Iframe) -->
      <div class="vinyl-ncm" id="vinyl-ncm-box" hidden>
        <div class="vinyl-ncm-tabs" role="tablist">
          <button type="button" class="vinyl-ncm-tab active" data-ncm-view="tracks" role="tab" aria-selected="true">🎵 选曲点播 (23)</button>
          <button type="button" class="vinyl-ncm-tab" data-ncm-view="playlist" role="tab" aria-selected="false">📻 完整官方歌单</button>
        </div>
        <div class="vinyl-ncm-bar">
          <div class="vinyl-ncm-bar-left">
            <button type="button" class="vinyl-ncm-act" id="vinyl-ncm-prev" title="上一首">⏮</button>
            <button type="button" class="vinyl-ncm-act" id="vinyl-ncm-rand" title="随机点播">🎲 随机</button>
            <button type="button" class="vinyl-ncm-act" id="vinyl-ncm-next" title="下一首">⏭</button>
            <a class="vinyl-ncm-act" id="vinyl-ncm-ext" href="https://music.163.com/playlist?id=18755942988" target="_blank" rel="noopener">↗ 网易云</a>
          </div>
          <button type="button" class="vinyl-ncm-act vinyl-ncm-back" id="vinyl-ncm-back" hidden>⏹ 切回默认黑胶</button>
        </div>
        <div class="vinyl-ncm-now" id="vinyl-ncm-now" hidden>
          <span class="vinyl-ncm-now-text" id="vinyl-ncm-now-text"></span>
          <a class="vinyl-ncm-now-link" id="vinyl-ncm-now-link" href="https://music.163.com/playlist?id=18755942988" target="_blank" rel="noopener">↗ 原链</a>
        </div>
        <div class="vinyl-ncm-embed" id="vinyl-ncm-embed" hidden></div>
        <div class="vinyl-ncm-list" id="vinyl-ncm-list" role="listbox" aria-label="网易云唱片架"></div>
      </div>
    </div>

    <div class="vinyl-mini">
      <div class="vinyl-mini-disc" id="vinyl-mini-disc" title="展开黑胶唱片机">
        <img id="vinyl-mini-cover" src="${TRACKS[0].cover}" alt="${TRACKS[0].album}" width="20" height="20" loading="lazy">
      </div>
      <div class="vinyl-mini-meta" id="vinyl-mini-meta" title="展开黑胶唱片机">
        <span class="vinyl-mini-title" id="vinyl-mini-title">${TRACKS[0].title}</span>
        <span class="vinyl-mini-artist" id="vinyl-mini-status">${TRACKS[0].artist} · 点击落针</span>
      </div>
      <button id="vinyl-mini-play" class="vinyl-mini-btn" type="button" title="播放 / 暂停">▶</button>
      <button id="vinyl-expand" class="vinyl-expand-btn" type="button" title="展开 / 收起黑胶唱片机">▲</button>
    </div>
  `;

  document.body.appendChild(dock);

  /* ------------------------------------------------------------------------
     Mount Fullscreen Black Vinyl Particle Spectrum Screensaver
     ------------------------------------------------------------------------ */
  const vizOverlay = document.createElement("div");
  vizOverlay.id = "vinyl-screensaver";
  vizOverlay.className = "vinyl-screensaver";
  vizOverlay.setAttribute("role", "dialog");
  vizOverlay.setAttribute("aria-modal", "true");
  vizOverlay.inert = true;
  vizOverlay.setAttribute("aria-hidden", "true");
  vizOverlay.innerHTML = `
    <canvas id="viz-canvas" aria-hidden="true"></canvas>
    <div class="viz-hud">
      <div class="viz-meta">
        <div class="viz-kicker">ORBITAL SCREENSAVER · 33⅓ RPM</div>
        <div class="viz-title" id="viz-title">${TRACKS[0].title}</div>
        <div class="viz-sub" id="viz-sub">${TRACKS[0].artist} · ${TRACKS[0].album}</div>
      </div>
      <div class="viz-controls">
        <button type="button" class="icon-btn" id="viz-prev">‹</button>
        <button type="button" class="btn btn-primary" id="viz-play">▶ Play</button>
        <button type="button" class="icon-btn" id="viz-next">›</button>
        <button type="button" class="icon-btn" id="viz-amb-btn">🌧️ 深夜底噪</button>
        <button type="button" class="icon-btn" id="viz-close">✕ 退出 [Esc]</button>
      </div>
    </div>
  `;
  document.body.appendChild(vizOverlay);

  const elDeck = document.getElementById("vinyl-deck");
  const elRecord = document.getElementById("vinyl-record");
  const elCoverImg = document.getElementById("vinyl-cover-img");
  const elMiniCover = document.getElementById("vinyl-mini-cover");
  const elTrackName = document.getElementById("vinyl-track-name");
  const elTrackSub = document.getElementById("vinyl-track-sub");
  const elMiniTitle = document.getElementById("vinyl-mini-title");
  const elMiniDisc = document.getElementById("vinyl-mini-disc");
  const elMiniMeta = document.getElementById("vinyl-mini-meta");
  const elMiniPlay = document.getElementById("vinyl-mini-play");
  const elMiniStatus = document.getElementById("vinyl-mini-status");
  const elExpand = document.getElementById("vinyl-expand");
  const elCollapse = document.getElementById("vinyl-collapse");
  const elPlayMain = document.getElementById("vinyl-play-main");
  const elPrev = document.getElementById("vinyl-prev");
  const elNext = document.getElementById("vinyl-next");
  const elLoop = document.getElementById("vinyl-loop");
  const elMute = document.getElementById("vinyl-mute");
  const elVol = document.getElementById("vinyl-vol");
  const elSeek = document.getElementById("vinyl-seek");
  const elCur = document.getElementById("vinyl-cur");
  const elDur = document.getElementById("vinyl-dur");
  const elComposer = document.getElementById("vinyl-composer");
  const elAmbToggle = document.getElementById("vinyl-amb-toggle");
  const elAmbBox = document.getElementById("vinyl-ambient");
  const elAmbPreset = document.getElementById("vinyl-amb-preset");
  const elNcmToggle = document.getElementById("vinyl-ncm-toggle");
  const elNcmBox = document.getElementById("vinyl-ncm-box");
  const elNcmList = document.getElementById("vinyl-ncm-list");
  const elNcmEmbed = document.getElementById("vinyl-ncm-embed");
  const elNcmNow = document.getElementById("vinyl-ncm-now");
  const elNcmNowText = document.getElementById("vinyl-ncm-now-text");
  const elNcmNowLink = document.getElementById("vinyl-ncm-now-link");
  const elNcmPrev = document.getElementById("vinyl-ncm-prev");
  const elNcmRand = document.getElementById("vinyl-ncm-rand");
  const elNcmNext = document.getElementById("vinyl-ncm-next");
  const elNcmExt = document.getElementById("vinyl-ncm-ext");
  const elNcmBack = document.getElementById("vinyl-ncm-back");
  const elVizBtn = document.getElementById("vinyl-viz-btn");
  const eqBars = Array.from(document.querySelectorAll("#vinyl-eq span"));

  /* ------------------------------------------------------------------------
     NetEase Cloud Music 23-Track Crate State (100% Lazy-Mount)
     ------------------------------------------------------------------------ */
  const NCM_PLAYLIST_ID = "18755942988";
  const NCM_PLAYLIST_URL = `https://music.163.com/playlist?id=${NCM_PLAYLIST_ID}`;
  let ncmData = null;
  let ncmFetchPromise = null;
  let ncmView = "tracks"; // "tracks" | "playlist"
  let ncmActiveMode = "none"; // "none" | "track" | "playlist"
  let ncmActiveIdx = -1;
  let ncmActiveTrack = null;

  function loadPlaylistData() {
    if (ncmData) return Promise.resolve(ncmData);
    if (ncmFetchPromise) return ncmFetchPromise;
    if (elNcmList && !elNcmList.childElementCount) {
      elNcmList.textContent = t("正在读取 23 首唱片清单...", "Loading 23-track crate...");
    }
    ncmFetchPromise = fetch(rel("assets/data/playlist.json"))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        ncmData = data && Array.isArray(data.tracks) ? data : { id: NCM_PLAYLIST_ID, name: "网站歌单", url: NCM_PLAYLIST_URL, tracks: [] };
        renderNcmList();
        if (ncmActiveMode === "playlist") syncTrackMeta();
        return ncmData;
      })
      .catch(() => {
        ncmFetchPromise = null;
        if (elNcmList) {
          elNcmList.textContent = t("歌单索引读取失败，可直接点击「↗ 网易云」打开。", "Failed to load crate JSON. Use ↗ NetEase.");
        }
        return null;
      });
    return ncmFetchPromise;
  }

  function renderNcmList() {
    if (!elNcmList) return;
    elNcmList.innerHTML = "";
    const frag = document.createDocumentFragment();

    // Pinned Row #00: Default Local Black Vinyl (Odiokasetto De Saisei)
    const pinBtn = document.createElement("button");
    pinBtn.type = "button";
    pinBtn.className = "vinyl-ncm-item is-pinned" + (ncmActiveMode === "none" && trackIdx === 0 ? " active" : "");
    pinBtn.setAttribute("role", "option");
    pinBtn.setAttribute("data-ncm-pin", "local");
    pinBtn.setAttribute("aria-selected", ncmActiveMode === "none" && trackIdx === 0 ? "true" : "false");

    const pinIdx = document.createElement("span");
    pinIdx.className = "vinyl-ncm-idx";
    pinIdx.textContent = "★ 00";

    const pinMeta = document.createElement("span");
    pinMeta.className = "vinyl-ncm-meta";
    const pinTitle = document.createElement("span");
    pinTitle.className = "vinyl-ncm-title";
    const pinTitleTxt = document.createElement("span");
    pinTitleTxt.className = "vinyl-ncm-title-text";
    pinTitleTxt.textContent = TRACKS[0].title;
    pinTitle.appendChild(pinTitleTxt);
    const pinSub = document.createElement("span");
    pinSub.className = "vinyl-ncm-artist";
    pinSub.textContent = t("默认本地黑胶 · 无损旋转+光谱", "Default Local Vinyl · Lossless + Spectrum");
    pinMeta.appendChild(pinTitle);
    pinMeta.appendChild(pinSub);

    const pinDur = document.createElement("span");
    pinDur.className = "vinyl-ncm-dur";
    pinDur.textContent = TRACKS[0].durLabel;

    pinBtn.appendChild(pinIdx);
    pinBtn.appendChild(pinMeta);
    pinBtn.appendChild(pinDur);
    frag.appendChild(pinBtn);

    const tracks = (ncmData && Array.isArray(ncmData.tracks) ? ncmData.tracks : []);
    tracks.forEach((tr, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isAct = ncmActiveMode === "track" && ncmActiveIdx === i;
      btn.className = "vinyl-ncm-item" + (isAct ? " active" : "");
      btn.setAttribute("role", "option");
      btn.setAttribute("data-ncm-idx", String(i));
      btn.setAttribute("aria-selected", isAct ? "true" : "false");

      const idxEl = document.createElement("span");
      idxEl.className = "vinyl-ncm-idx";
      idxEl.textContent = String(i + 1).padStart(2, "0");

      const metaEl = document.createElement("span");
      metaEl.className = "vinyl-ncm-meta";
      const titleRow = document.createElement("span");
      titleRow.className = "vinyl-ncm-title";
      const titleTxt = document.createElement("span");
      titleTxt.className = "vinyl-ncm-title-text";
      titleTxt.textContent = tr.title || "";
      titleRow.appendChild(titleTxt);
      if (tr.vip) {
        const vip = document.createElement("span");
        vip.className = "vinyl-ncm-vip";
        vip.textContent = "VIP 30s";
        titleRow.appendChild(vip);
      }
      const artEl = document.createElement("span");
      artEl.className = "vinyl-ncm-artist";
      artEl.textContent = tr.artist || "";
      metaEl.appendChild(titleRow);
      metaEl.appendChild(artEl);

      const durEl = document.createElement("span");
      durEl.className = "vinyl-ncm-dur";
      durEl.textContent = tr.dur || "";

      btn.appendChild(idxEl);
      btn.appendChild(metaEl);
      btn.appendChild(durEl);
      frag.appendChild(btn);
    });

    elNcmList.appendChild(frag);
  }

  function syncNcmUi() {
    const count = ncmData && Array.isArray(ncmData.tracks) && ncmData.tracks.length ? ncmData.tracks.length : 23;
    dock.classList.toggle("has-ncm-active", ncmActiveMode !== "none");
    if (elNcmToggle) {
      elNcmToggle.textContent = t(`☁️ 歌单 ${count}`, `☁️ Crate ${count}`);
      elNcmToggle.title = t(`网易云歌单 ${count} 首（点击展开/收起）`, `NetEase Cloud Crate (${count} tracks)`);
      const isHighlight = Boolean((elNcmBox && !elNcmBox.hidden) || ncmActiveMode !== "none");
      elNcmToggle.classList.toggle("active", isHighlight);
    }
    if (elNcmBox) {
      const tabTracks = elNcmBox.querySelector('[data-ncm-view="tracks"]');
      const tabPlaylist = elNcmBox.querySelector('[data-ncm-view="playlist"]');
      if (tabTracks) {
        tabTracks.textContent = t(`🎵 选曲点播 (${count})`, `🎵 Tracks (${count})`);
        const act = ncmView === "tracks";
        tabTracks.classList.toggle("active", act);
        tabTracks.setAttribute("aria-selected", act ? "true" : "false");
      }
      if (tabPlaylist) {
        tabPlaylist.textContent = t("📻 完整官方歌单", "📻 Full Playlist");
        const act = ncmView === "playlist";
        tabPlaylist.classList.toggle("active", act);
        tabPlaylist.setAttribute("aria-selected", act ? "true" : "false");
      }
    }
    if (elNcmPrev) elNcmPrev.title = t("上一首（网易云歌单）", "Previous NetEase Track");
    if (elNcmNext) elNcmNext.title = t("下一首（网易云歌单）", "Next NetEase Track");
    if (elNcmRand) {
      elNcmRand.textContent = t("🎲 随机", "🎲 Shuffle");
      elNcmRand.title = t("随机点播一首网易云歌单曲目", "Play Random Crate Track");
    }
    if (elNcmExt) elNcmExt.textContent = t("↗ 网易云", "↗ NetEase");
    if (elNcmBack) {
      elNcmBack.textContent = t("⏹ 切回默认黑胶", "⏹ Back to Vinyl");
      elNcmBack.hidden = ncmActiveMode === "none";
    }
    if (elNcmList) {
      elNcmList.setAttribute("aria-label", t("网易云唱片架", "NetEase Cloud Music Crate"));
      elNcmList.hidden = ncmView !== "tracks";
    }
    if (elNcmNow && elNcmNowText && elNcmNowLink) {
      if (ncmActiveMode === "track" && ncmActiveTrack) {
        elNcmNow.hidden = false;
        elNcmNowText.textContent = `☁️ ${ncmActiveTrack.title} — ${ncmActiveTrack.artist}`;
        elNcmNowLink.href = `https://music.163.com/#/song?id=${encodeURIComponent(ncmActiveTrack.id)}`;
        elNcmNowLink.textContent = t("↗ 原链", "↗ Open");
      } else if (ncmActiveMode === "playlist") {
        elNcmNow.hidden = false;
        elNcmNowText.textContent = t(`📻 网站歌单 · ${count} 首完整官方播放器`, `📻 Official Playlist · ${count} tracks`);
        elNcmNowLink.href = (ncmData && ncmData.url) || NCM_PLAYLIST_URL;
        elNcmNowLink.textContent = t("↗ 原链", "↗ Open");
      } else {
        elNcmNow.hidden = true;
      }
    }
    if (ncmData) renderNcmList();
  }

  function clearNeteasePlayback(skipSync) {
    const hadNcm = ncmActiveMode !== "none" || (elNcmEmbed && elNcmEmbed.childElementCount > 0);
    ncmActiveMode = "none";
    ncmActiveIdx = -1;
    ncmActiveTrack = null;
    if (elNcmEmbed) {
      elNcmEmbed.innerHTML = "";
      elNcmEmbed.hidden = true;
    }
    if (elNcmNow) elNcmNow.hidden = true;
    if (elNcmBack) elNcmBack.hidden = true;
    if (!skipSync && hadNcm) {
      syncTrackMeta();
      syncUi();
    } else if (!skipSync) {
      syncNcmUi();
    }
  }

  function mountNeteaseIframe(src, heightPx, title) {
    if (!elNcmEmbed) return;
    elNcmEmbed.innerHTML = "";
    const iframe = document.createElement("iframe");
    iframe.src = src;
    iframe.width = "100%";
    iframe.height = String(heightPx);
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute("border", "0");
    iframe.setAttribute("marginwidth", "0");
    iframe.setAttribute("marginheight", "0");
    iframe.setAttribute("allow", "autoplay");
    iframe.setAttribute("referrerpolicy", "no-referrer");
    iframe.title = title;
    elNcmEmbed.appendChild(iframe);
    elNcmEmbed.hidden = false;
  }

  function playNeteaseTrack(index) {
    loadPlaylistData().then((data) => {
      const tracks = data && Array.isArray(data.tracks) ? data.tracks : [];
      if (!tracks.length) return;
      const idx = ((index % tracks.length) + tracks.length) % tracks.length;
      const tr = tracks[idx];
      // Mutual audio exclusion: stop local vinyl audio & generative Lo-Fi
      audio.pause();
      stopGenerativeTrack();

      ncmView = "tracks";
      ncmActiveMode = "track";
      ncmActiveIdx = idx;
      ncmActiveTrack = tr;

      mountNeteaseIframe(
        `https://music.163.com/outchain/player?type=2&id=${encodeURIComponent(tr.id)}&auto=1&height=66`,
        86,
        `NetEase Cloud Music - ${tr.title}`
      );
      syncTrackMeta();
      syncUi();
      if (elNcmList) {
        const activeBtn = elNcmList.querySelector(`[data-ncm-idx="${idx}"]`);
        if (activeBtn && typeof activeBtn.scrollIntoView === "function") {
          activeBtn.scrollIntoView({ block: "nearest" });
        }
      }
    });
  }

  function openNeteaseFullPlaylist() {
    // Mutual audio exclusion: stop local vinyl audio & generative Lo-Fi
    audio.pause();
    stopGenerativeTrack();

    ncmView = "playlist";
    ncmActiveMode = "playlist";
    ncmActiveIdx = -1;
    ncmActiveTrack = null;

    const pid = (ncmData && ncmData.id) || NCM_PLAYLIST_ID;
    mountNeteaseIframe(
      `https://music.163.com/outchain/player?type=0&id=${encodeURIComponent(pid)}&auto=0&height=240`,
      260,
      "NetEase Cloud Music Playlist"
    );
    syncTrackMeta();
    syncUi();
  }

  function switchNcmView(view) {
    if (view === "playlist") {
      openNeteaseFullPlaylist();
      return;
    }
    ncmView = "tracks";
    if (ncmActiveMode === "playlist") {
      clearNeteasePlayback(true);
    }
    loadPlaylistData();
    syncTrackMeta();
    syncUi();
  }

  function openCrate() {
    setExpanded(true);
    if (elNcmBox) {
      elNcmBox.hidden = false;
      elNcmBox.inert = false;
      loadPlaylistData();
      syncNcmUi();
      requestAnimationFrame(() => {
        if (elNcmBox && typeof elNcmBox.scrollIntoView === "function") {
          elNcmBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    }
  }

  const vizCanvas = document.getElementById("viz-canvas");
  const vizCtx = vizCanvas ? vizCanvas.getContext("2d") : null;
  let vizOpen = false;
  let vizRaf = null;
  let vizRot = 0;
  let vizStars = [];
  let vizCoverImgObj = new Image();
  let lastAppliedCover = "";

  function applyCoverImages(coverUrl, altText, fallbackUrl) {
    const fallback = fallbackUrl || TRACKS[0].cover;
    const target = coverUrl || fallback;
    if (elCoverImg) {
      elCoverImg.referrerPolicy = "no-referrer";
      elCoverImg.alt = altText || "";
      elCoverImg.onerror = () => {
        if (elCoverImg.src !== fallback) elCoverImg.src = fallback;
      };
      if (elCoverImg.src !== target) elCoverImg.src = target;
    }
    if (elMiniCover) {
      elMiniCover.referrerPolicy = "no-referrer";
      elMiniCover.alt = altText || "";
      elMiniCover.onerror = () => {
        if (elMiniCover.src !== fallback) elMiniCover.src = fallback;
      };
      if (elMiniCover.src !== target) elMiniCover.src = target;
    }
    if (lastAppliedCover !== target) {
      lastAppliedCover = target;
      const img = new Image();
      img.referrerPolicy = "no-referrer";
      img.onerror = () => {
        if (img.src !== fallback) img.src = fallback;
      };
      img.src = target;
      vizCoverImgObj = img;
    }
  }

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function updateAmbientBadge() {
    const active = ambLevels.crackle > 0 || ambLevels.hum > 0 || ambLevels.rain > 0;
    if (elAmbToggle) elAmbToggle.classList.toggle("active", active);
    const vAmb = document.getElementById("viz-amb-btn");
    if (vAmb) vAmb.classList.toggle("is-on", active);
  }

  let eqRaf = null;
  let pulseThrottle = 0;

  function tickEq(now) {
    const localPlaying = isAnyPlaying();
    const visualPlaying = localPlaying || ncmActiveMode !== "none";
    if (!visualPlaying) {
      eqRaf = null;
      eqBars.forEach((b) => (b.style.height = "4px"));
      return;
    }
    eqRaf = requestAnimationFrame(tickEq);
    if (localPlaying && analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      let bassSum = 0;
      for (let i = 0; i < eqBars.length; i++) {
        const val = freqData[i * 2 + 1] || 0;
        if (i < 3) bassSum += val;
        const h = Math.max(4, Math.round((val / 255) * 23));
        eqBars[i].style.height = h + "px";
      }
      if (now - pulseThrottle > 120 && bassSum > 340) {
        pulseThrottle = now;
        window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: Math.min(1.1, bassSum / 650) } }));
      }
    } else {
      const tm = now / 180;
      eqBars.forEach((b, i) => {
        const h = Math.round(6 + Math.abs(Math.sin(tm + i * 0.85)) * 15);
        b.style.height = h + "px";
      });
    }
  }

  function syncTrackMeta() {
    const tr = curTrack();
    const vt = document.getElementById("viz-title");
    const vs = document.getElementById("viz-sub");

    if (ncmActiveMode === "track" && ncmActiveTrack) {
      const nt = ncmActiveTrack;
      const subText = `☁️ ${nt.artist} · ${t("网易云", "NetEase")}`;
      applyCoverImages(nt.cover || TRACKS[0].cover, nt.title, TRACKS[0].cover);
      if (elTrackName) elTrackName.textContent = nt.title;
      if (elTrackSub) elTrackSub.textContent = subText;
      if (elMiniTitle) elMiniTitle.textContent = nt.title;
      if (elDur) elDur.textContent = nt.dur || "∞";
      if (elSeek) {
        elSeek.disabled = true;
        elSeek.value = "0";
      }
      if (elCur) elCur.textContent = "CLOUD";
      if (vt) vt.textContent = nt.title;
      if (vs) vs.textContent = subText;
      return;
    }

    if (ncmActiveMode === "playlist") {
      const count = ncmData && Array.isArray(ncmData.tracks) && ncmData.tracks.length ? ncmData.tracks.length : 23;
      const titleText = t(`网站歌单 (${count})`, `Station Playlist (${count})`);
      const subText = t("☁️ 网易云完整歌单", "☁️ NetEase Full Playlist");
      const plCover = (ncmData && ncmData.playlistCover) || TRACKS[0].cover;
      applyCoverImages(plCover, titleText, TRACKS[0].cover);
      if (elTrackName) elTrackName.textContent = titleText;
      if (elTrackSub) elTrackSub.textContent = subText;
      if (elMiniTitle) elMiniTitle.textContent = titleText;
      if (elDur) elDur.textContent = `${count} TRK`;
      if (elSeek) {
        elSeek.disabled = true;
        elSeek.value = "0";
      }
      if (elCur) elCur.textContent = "CLOUD";
      if (vt) vt.textContent = titleText;
      if (vs) vs.textContent = subText;
      return;
    }

    applyCoverImages(tr.cover, tr.album, TRACKS[0].cover);
    if (elTrackName) elTrackName.textContent = tr.title;
    if (elTrackSub) elTrackSub.textContent = `${tr.artist} · ${tr.album}`;
    if (elMiniTitle) elMiniTitle.textContent = tr.title;
    if (elDur) {
      elDur.textContent =
        tr.kind === "audio" && loadedSrc === tr.src && Number.isFinite(audio.duration) && audio.duration > 0
          ? fmtTime(audio.duration)
          : tr.durLabel;
    }
    if (elSeek) {
      elSeek.disabled = tr.kind === "generative";
      if (tr.kind === "generative") {
        elSeek.value = "0";
      } else if (loadedSrc === tr.src && Number.isFinite(audio.duration) && audio.duration > 0) {
        elSeek.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
      } else {
        elSeek.value = "0";
      }
    }
    if (elCur) {
      elCur.textContent = tr.kind === "generative" ? "LIVE" : fmtTime(loadedSrc === tr.src ? audio.currentTime || 0 : 0);
    }
    if (vt) vt.textContent = tr.title;
    if (vs) vs.textContent = `${tr.artist} · ${tr.album}`;
  }

  function syncUi() {
    const tr = curTrack();
    const playing = isAnyPlaying();
    const ncmActive = ncmActiveMode !== "none";
    const visualPlaying = playing || ncmActive;
    dock.classList.toggle("is-playing", visualPlaying);
    dock.setAttribute("aria-label", t("黑胶唱片机播放器", "Black Vinyl Turntable Player"));

    if (ncmActive) {
      const stopLabel = t("停止网易云播放", "Stop NetEase");
      elMiniPlay.textContent = "⏹";
      elMiniPlay.title = stopLabel;
      elMiniPlay.setAttribute("aria-label", stopLabel);
      elPlayMain.textContent = t("⏹ 停止网易云", "⏹ Stop NetEase");
      elPlayMain.title = stopLabel;
      elPlayMain.setAttribute("aria-label", stopLabel);
      elMiniStatus.textContent =
        ncmActiveMode === "track" && ncmActiveTrack
          ? `☁️ ${ncmActiveTrack.artist} · ${t("网易云", "NetEase")}`
          : t("☁️ 网易云完整歌单", "☁️ NetEase Full Playlist");
    } else {
      const playLabel = t("播放 / 暂停", "Play / Pause");
      elMiniPlay.textContent = playing ? "❚❚" : "▶";
      elMiniPlay.title = playLabel;
      elMiniPlay.setAttribute("aria-label", playLabel);
      elPlayMain.textContent = playing ? t("❚❚ 暂停", "❚❚ Pause") : t("▶ 落针", "▶ Play");
      elPlayMain.title = playLabel;
      elPlayMain.setAttribute("aria-label", playLabel);
      elMiniStatus.textContent = playing
        ? tr.kind === "generative"
          ? t("实时合成中 · ∞", "Synthesizing · ∞")
          : t("正在播放 · 33⅓ RPM", "Spinning · 33⅓ RPM")
        : `${tr.artist} · ${t("点击落针", "Click to play")}`;
    }

    elCollapse.textContent = t("收起 ▾", "Hide ▾");
    elCollapse.title = t("收起唱片机", "Collapse Turntable");
    if (elVizBtn) {
      elVizBtn.textContent = t("✨ 屏保", "✨ Viz");
      elVizBtn.title = t("全屏粒子屏保", "Fullscreen Particle Screensaver");
    }
    if (elRecord) {
      elRecord.title = ncmActive
        ? t("点击停止网易云播放", "Click Vinyl to Stop NetEase")
        : t("点击黑胶播放 / 暂停", "Click Vinyl to Play / Pause");
    }
    if (elPrev) elPrev.title = t("上一张唱片", "Previous Track");
    if (elNext) elNext.title = t("下一张唱片", "Next Track");
    if (elAmbToggle) elAmbToggle.title = t("0 KB 环境白噪音混音器", "0-KB Ambient Noise Mixer");
    if (elLoop) elLoop.title = t("单曲循环", "Repeat Track");
    if (elMute) elMute.title = t("静音", "Mute / Unmute");
    if (elMiniDisc) elMiniDisc.title = t("展开黑胶唱片机", "Expand Vinyl Turntable");
    if (elMiniMeta) elMiniMeta.title = t("展开黑胶唱片机", "Expand Vinyl Turntable");
    if (elExpand) elExpand.title = t("展开 / 收起黑胶唱片机", "Expand / Collapse Vinyl Turntable");
    if (elSeek) elSeek.setAttribute("aria-label", t("播放进度", "Playback Progress"));
    if (elVol) elVol.setAttribute("aria-label", t("音量", "Volume"));
    if (elComposer) {
      elComposer.textContent = ncmActive
        ? ncmActiveMode === "playlist"
          ? t("网易云完整官方歌单", "NetEase Full Playlist")
          : t("网易云外链 · 正在播", "NetEase Stream · Active")
        : `${t("作曲:", "By:")} ${tr.composer}`;
    }
    const ambTitle = document.getElementById("vinyl-amb-title");
    if (ambTitle) ambTitle.textContent = t("🌧️ 太空舱环境音 · 0 KB 实时合成", "🌧️ Space Ambient · 0-KB Live Synth");
    if (elAmbPreset) elAmbPreset.textContent = t("✦ 深夜预设", "✦ Midnight Mix");
    const lc = document.getElementById("amb-lbl-crackle");
    const lh = document.getElementById("amb-lbl-hum");
    const lr = document.getElementById("amb-lbl-rain");
    if (lc) lc.textContent = t("黑胶炒豆底噪", "Vinyl Crackle");
    if (lh) lh.textContent = t("太空舱低频引擎", "Cabin Hum");
    if (lr) lr.textContent = t("星际敲窗雨声", "Space Rain");

    const vPrev = document.getElementById("viz-prev");
    const vNext = document.getElementById("viz-next");
    const vPlay = document.getElementById("viz-play");
    const vAmb = document.getElementById("viz-amb-btn");
    const vClose = document.getElementById("viz-close");
    if (vPrev) vPrev.title = t("上一张唱片", "Previous Track");
    if (vNext) vNext.title = t("下一张唱片", "Next Track");
    if (vPlay) {
      vPlay.textContent = ncmActive
        ? t("⏹ 停止网易云", "⏹ Stop NetEase")
        : playing
          ? t("❚❚ 暂停", "❚❚ Pause")
          : t("▶ 播放", "▶ Play");
    }
    if (vAmb) vAmb.textContent = t("🌧️ 深夜底噪", "🌧️ Ambient");
    if (vClose) vClose.textContent = t("✕ 退出 [Esc]", "✕ Exit [Esc]");

    syncNcmUi();

    if (visualPlaying && !eqRaf) eqRaf = requestAnimationFrame(tickEq);
  }

  function switchTrack(delta) {
    const wasPlaying = isAnyPlaying();
    clearNeteasePlayback(true);
    audio.pause();
    stopGenerativeTrack();
    trackIdx = (trackIdx + delta + TRACKS.length) % TRACKS.length;
    syncTrackMeta();
    if (wasPlaying) togglePlay();
    else syncUi();
  }

  function togglePlay() {
    if (ncmActiveMode !== "none") {
      clearNeteasePlayback();
      return;
    }
    const tr = curTrack();
    if (tr.kind === "generative") {
      audio.pause();
      if (genPlaying) {
        stopGenerativeTrack();
        syncUi();
      } else {
        clearNeteasePlayback(true);
        startGenerativeTrack();
      }
      return;
    }
    stopGenerativeTrack();
    ensureAudioSrc();
    if (audio.paused) {
      clearNeteasePlayback(true);
      connectMediaAnalyser();
      audio
        .play()
        .then(() => syncUi())
        .catch(() => {
          elMiniStatus.textContent = t("加载音频失败 · 请重试", "Audio failed · Retry");
        });
    } else {
      audio.pause();
      syncUi();
    }
  }

  function setExpanded(next) {
    const target = typeof next === "boolean" ? next : !dock.classList.contains("expanded");
    dock.classList.toggle("expanded", target);
    if (elDeck) elDeck.inert = !target;
    if (target && window.innerWidth <= 680) {
      window.dispatchEvent(new CustomEvent("cxesty:dock-open", { detail: { source: "vinyl" } }));
    }
  }

  window.addEventListener("cxesty:dock-open", (e) => {
    if (e.detail && e.detail.source === "miu" && window.innerWidth <= 680 && dock.classList.contains("expanded")) {
      setExpanded(false);
    }
  });

  function applyMidnightAmbientPreset() {
    const anyOn = ambLevels.crackle > 0 || ambLevels.hum > 0 || ambLevels.rain > 0;
    const preset = anyOn ? { crackle: 0, hum: 0, rain: 0 } : { crackle: 38, hum: 28, rain: 34 };
    Object.keys(preset).forEach((k) => {
      setAmbientChannel(k, preset[k]);
      const inp = elAmbBox && elAmbBox.querySelector(`[data-amb-ch="${k}"]`);
      if (inp) inp.value = String(preset[k]);
    });
  }

  /* ------------------------------------------------------------------------
     Fullscreen Radial Spectrum & Particle Visualizer Screensaver
     ------------------------------------------------------------------------ */
  const vizHudEl = vizOverlay.querySelector(".viz-hud");
  let vizStageTop = 24;
  let vizStageBottom = 0;

  function measureVizStage() {
    const h = vizCanvas ? vizCanvas.height : window.innerHeight;
    const isNarrow = window.innerWidth <= 680;
    vizStageTop = isNarrow ? 28 : 24;
    let bottomLimit = h - (isNarrow ? 196 : 132);
    if (vizHudEl) {
      const rect = vizHudEl.getBoundingClientRect();
      if (rect.height > 0 && rect.top > vizStageTop + 120) {
        bottomLimit = rect.top - (isNarrow ? 18 : 22);
      }
    }
    vizStageBottom = Math.max(vizStageTop + 140, bottomLimit);
  }

  function resizeViz() {
    if (!vizCanvas) return;
    vizCanvas.width = window.innerWidth;
    vizCanvas.height = window.innerHeight;
    measureVizStage();
    const minDim = Math.min(vizCanvas.width, vizCanvas.height);
    const starMin = Math.max(54, minDim * 0.22);
    vizStars = Array.from({ length: 72 }, () => ({
      a: Math.random() * Math.PI * 2,
      r: starMin + Math.random() * Math.max(window.innerWidth, window.innerHeight) * 0.55,
      s: 1 + Math.random() * 2.2,
      sp: 0.2 + Math.random() * 0.55,
      c: Math.random() < 0.4 ? "#f5c2e7" : Math.random() < 0.7 ? "#c6a0f6" : "#8bd5ca",
    }));
  }

  function drawViz(now) {
    if (!vizOpen || !vizCtx || !vizCanvas) {
      vizRaf = null;
      return;
    }
    vizRaf = requestAnimationFrame(drawViz);
    if (document.hidden) return;
    const w = vizCanvas.width;
    const h = vizCanvas.height;
    const isNarrow = w <= 680;
    const minDim = Math.min(w, h);
    const availH = Math.max(140, (vizStageBottom || h - (isNarrow ? 196 : 132)) - vizStageTop);
    const cx = w / 2;
    const cy = vizStageTop + availH * 0.5;
    const playing = isAnyPlaying();
    const visualPlaying = playing || ncmActiveMode !== "none";

    vizCtx.fillStyle = "rgba(11, 12, 20, 0.34)";
    vizCtx.fillRect(0, 0, w, h);

    let bass = 0;
    const bars = 64;
    const vals = new Array(bars).fill(0);
    if (analyser && freqData && playing) {
      analyser.getByteFrequencyData(freqData);
      for (let i = 0; i < bars; i++) {
        const v = (freqData[i % freqData.length] || 0) / 255;
        vals[i] = v;
        if (i < 6) bass += v;
      }
      bass /= 6;
    } else {
      const tm = now / 900;
      for (let i = 0; i < bars; i++) {
        vals[i] = visualPlaying ? 0.16 + 0.14 * Math.sin(tm * 3 + i * 0.35) : 0.06 + 0.04 * Math.sin(tm + i * 0.25);
      }
      bass = visualPlaying ? 0.25 : 0.06;
    }

    // Radial Sakura/Mauve/Teal Spectrum (clamped cleanly so bars never overlap title or controls)
    const maxOuterR = Math.min(w * 0.46, availH * 0.47);
    const targetDiscR = isNarrow ? minDim * 0.21 : minDim * 0.19;
    const discR = Math.max(40, Math.min(targetDiscR, maxOuterR * 0.55));
    const gapBase = isNarrow ? 10 : 14;
    const bassLift = isNarrow ? 7 : 10;
    const baseR = discR + gapBase + bass * bassLift;
    const maxBarBudget = Math.max(16, maxOuterR - (discR + gapBase + bassLift));
    const barMin = isNarrow ? 6 : 10;
    const barSpan = Math.max(8, Math.min(minDim * (isNarrow ? 0.14 : 0.16), maxBarBudget - barMin));

    // Orbiting starlight dust
    for (const st of vizStars) {
      st.r += st.sp * (0.4 + bass * 2.8);
      st.a += 0.0012;
      const maxR = Math.hypot(w, h) * 0.6;
      if (st.r > maxR) st.r = discR + 14 + Math.random() * 34;
      const sx = cx + Math.cos(st.a) * st.r;
      const sy = cy + Math.sin(st.a) * st.r;
      vizCtx.fillStyle = st.c;
      vizCtx.globalAlpha = Math.min(0.85, Math.max(0, (st.r - discR) / 210));
      vizCtx.fillRect(Math.round(sx), Math.round(sy), st.s, st.s);
    }
    vizCtx.globalAlpha = 1;

    for (let i = 0; i < bars; i++) {
      const ang = (i / bars) * Math.PI * 2 - Math.PI / 2;
      const len = barMin + vals[i] * barSpan;
      const x1 = cx + Math.cos(ang) * baseR;
      const y1 = cy + Math.sin(ang) * baseR;
      const x2 = cx + Math.cos(ang) * (baseR + len);
      const y2 = cy + Math.sin(ang) * (baseR + len);
      vizCtx.strokeStyle = i % 3 === 0 ? "#f5c2e7" : i % 3 === 1 ? "#c6a0f6" : "#8bd5ca";
      vizCtx.lineWidth = isNarrow ? 2.5 : 3;
      vizCtx.lineCap = "round";
      vizCtx.beginPath();
      vizCtx.moveTo(x1, y1);
      vizCtx.lineTo(x2, y2);
      vizCtx.stroke();
    }

    // Center Grooved Spinning Vinyl Disc + Full Cover Artwork
    if (visualPlaying) vizRot += 0.012;
    vizCtx.save();
    vizCtx.translate(cx, cy);
    vizCtx.rotate(vizRot);

    vizCtx.beginPath();
    vizCtx.arc(0, 0, discR, 0, Math.PI * 2);
    vizCtx.fillStyle = "#101119";
    vizCtx.fill();
    vizCtx.lineWidth = 2;
    vizCtx.strokeStyle = "rgba(245, 194, 231, 0.4)";
    vizCtx.stroke();

    // Subtle vinyl grooves
    vizCtx.strokeStyle = "rgba(255, 255, 255, 0.06)";
    vizCtx.lineWidth = 1;
    for (let gr = discR * 0.68; gr < discR - 5; gr += 5) {
      vizCtx.beginPath();
      vizCtx.arc(0, 0, gr, 0, Math.PI * 2);
      vizCtx.stroke();
    }

    // Clean full cover artwork (zero center nail!)
    const covR = discR * 0.62;
    vizCtx.beginPath();
    vizCtx.arc(0, 0, covR, 0, Math.PI * 2);
    vizCtx.clip();
    if (vizCoverImgObj && vizCoverImgObj.complete && vizCoverImgObj.naturalWidth > 0) {
      vizCtx.drawImage(vizCoverImgObj, -covR, -covR, covR * 2, covR * 2);
    }
    vizCtx.restore();
  }

  function openScreensaver() {
    vizOpen = true;
    vizOverlay.inert = false;
    vizOverlay.removeAttribute("aria-hidden");
    vizOverlay.classList.add("open");
    document.documentElement.classList.add("viz-open");
    syncUi();
    resizeViz();
    requestAnimationFrame(() => {
      if (vizOpen) measureVizStage();
    });
    if (!vizRaf) vizRaf = requestAnimationFrame(drawViz);
  }

  function closeScreensaver() {
    if (!vizOpen) return;
    vizOpen = false;
    vizOverlay.classList.remove("open");
    vizOverlay.inert = true;
    vizOverlay.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("viz-open");
    if (vizRaf) {
      cancelAnimationFrame(vizRaf);
      vizRaf = null;
    }
  }

  window.addEventListener("resize", () => {
    if (vizOpen) resizeViz();
  });
  window.addEventListener("orientationchange", () => {
    if (vizOpen) setTimeout(resizeViz, 120);
  });

  // Wire controls
  elMiniPlay.addEventListener("click", (e) => {
    e.stopPropagation();
    togglePlay();
  });
  elPlayMain.addEventListener("click", togglePlay);
  elRecord.addEventListener("click", togglePlay);
  if (elPrev) elPrev.addEventListener("click", () => switchTrack(-1));
  if (elNext) elNext.addEventListener("click", () => switchTrack(1));

  elMiniDisc.addEventListener("click", () => setExpanded());
  elMiniMeta.addEventListener("click", () => setExpanded());
  elExpand.addEventListener("click", () => setExpanded());
  elCollapse.addEventListener("click", () => setExpanded(false));
  if (elVizBtn) elVizBtn.addEventListener("click", openScreensaver);

  if (elAmbToggle && elAmbBox) {
    elAmbToggle.addEventListener("click", () => {
      elAmbBox.hidden = !elAmbBox.hidden;
    });
    elAmbBox.addEventListener("input", (e) => {
      const ch = e.target && e.target.getAttribute && e.target.getAttribute("data-amb-ch");
      if (ch) setAmbientChannel(ch, e.target.value);
    });
  }
  if (elAmbPreset) elAmbPreset.addEventListener("click", applyMidnightAmbientPreset);

  if (elNcmToggle && elNcmBox) {
    elNcmToggle.addEventListener("click", () => {
      elNcmBox.hidden = !elNcmBox.hidden;
      elNcmBox.inert = elNcmBox.hidden;
      if (!elNcmBox.hidden) loadPlaylistData();
      syncNcmUi();
    });
    elNcmBox.addEventListener("click", (e) => {
      const target = e.target;
      if (!target || !target.closest) return;
      const tabBtn = target.closest("[data-ncm-view]");
      if (tabBtn) {
        switchNcmView(tabBtn.getAttribute("data-ncm-view"));
        return;
      }
      const pinBtn = target.closest('[data-ncm-pin="local"]');
      if (pinBtn) {
        if (ncmActiveMode === "none" && trackIdx === 0 && !audio.paused) return;
        clearNeteasePlayback(true);
        audio.pause();
        stopGenerativeTrack();
        trackIdx = 0;
        syncTrackMeta();
        togglePlay();
        return;
      }
      const itemBtn = target.closest("[data-ncm-idx]");
      if (itemBtn) {
        const idx = parseInt(itemBtn.getAttribute("data-ncm-idx"), 10);
        if (!Number.isNaN(idx)) playNeteaseTrack(idx);
      }
    });
  }
  if (elNcmPrev) {
    elNcmPrev.addEventListener("click", () => {
      loadPlaylistData().then((data) => {
        const len = data && data.tracks ? data.tracks.length : 0;
        if (!len) return;
        const nextIdx = ncmActiveIdx >= 0 ? (ncmActiveIdx - 1 + len) % len : len - 1;
        playNeteaseTrack(nextIdx);
      });
    });
  }
  if (elNcmNext) {
    elNcmNext.addEventListener("click", () => {
      loadPlaylistData().then((data) => {
        const len = data && data.tracks ? data.tracks.length : 0;
        if (!len) return;
        const nextIdx = ncmActiveIdx >= 0 ? (ncmActiveIdx + 1) % len : 0;
        playNeteaseTrack(nextIdx);
      });
    });
  }
  if (elNcmRand) {
    elNcmRand.addEventListener("click", () => {
      loadPlaylistData().then((data) => {
        const len = data && data.tracks ? data.tracks.length : 0;
        if (!len) return;
        let pick = Math.floor(Math.random() * len);
        if (len > 1 && pick === ncmActiveIdx) pick = (pick + 1 + Math.floor(Math.random() * (len - 1))) % len;
        playNeteaseTrack(pick);
      });
    });
  }
  if (elNcmBack) {
    elNcmBack.addEventListener("click", () => {
      clearNeteasePlayback(true);
      ncmView = "tracks";
      trackIdx = 0;
      syncTrackMeta();
      syncUi();
    });
  }

  elLoop.addEventListener("click", () => {
    audio.loop = !audio.loop;
    elLoop.classList.toggle("active", audio.loop);
  });

  elMute.addEventListener("click", () => {
    audio.muted = !audio.muted;
    elMute.textContent = audio.muted || audio.volume === 0 ? "🔇" : "🔊";
  });

  elVol.addEventListener("input", () => {
    const v = Number(elVol.value) / 100;
    audio.volume = v;
    audio.muted = v === 0;
    elMute.textContent = v === 0 ? "🔇" : "🔊";
    try {
      localStorage.setItem("cxesty_vinyl_vol", String(v));
    } catch (_) {}
  });

  let seeking = false;
  elSeek.addEventListener("pointerdown", () => (seeking = true));
  elSeek.addEventListener("pointerup", () => (seeking = false));
  elSeek.addEventListener("pointercancel", () => (seeking = false));
  elSeek.addEventListener("input", () => {
    if (Number.isFinite(audio.duration)) {
      elCur.textContent = fmtTime((Number(elSeek.value) / 1000) * audio.duration);
    }
  });
  elSeek.addEventListener("change", () => {
    seeking = false;
    if (Number.isFinite(audio.duration)) {
      audio.currentTime = (Number(elSeek.value) / 1000) * audio.duration;
    }
  });

  // Screensaver controls
  vizOverlay.addEventListener("click", (e) => {
    const el = e.target;
    if (!el || !el.closest) return;
    if (el.closest("#viz-close")) closeScreensaver();
    else if (el.closest("#viz-play")) togglePlay();
    else if (el.closest("#viz-prev")) switchTrack(-1);
    else if (el.closest("#viz-next")) switchTrack(1);
    else if (el.closest("#viz-amb-btn")) applyMidnightAmbientPreset();
  });

  audio.addEventListener("loadedmetadata", () => {
    if (curTrack().kind === "audio") elDur.textContent = fmtTime(audio.duration);
  });

  audio.addEventListener("timeupdate", () => {
    if (curTrack().kind !== "audio" || seeking || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    elCur.textContent = fmtTime(audio.currentTime);
    elSeek.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
    try {
      sessionStorage.setItem("cxesty_vinyl_t", String(Math.floor(audio.currentTime)));
    } catch (_) {}
  });

  audio.addEventListener("play", syncUi);
  audio.addEventListener("pause", syncUi);
  audio.addEventListener("ended", syncUi);
  window.addEventListener("cxesty:lang-change", () => {
    syncTrackMeta();
    syncUi();
    if (vizOpen) requestAnimationFrame(measureVizStage);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (vizOpen) {
        e.stopPropagation();
        closeScreensaver();
        return;
      }
      if (dock.classList.contains("expanded")) {
        setExpanded(false);
      }
    }
  });

  if (elDeck) elDeck.inert = !dock.classList.contains("expanded");
  if (elNcmBox) elNcmBox.inert = elNcmBox.hidden;
  syncTrackMeta();
  syncUi();

  window.CxestyVinyl = {
    toggle: togglePlay,
    play: () => {
      if (ncmActiveMode !== "none") {
        clearNeteasePlayback(true);
        syncTrackMeta();
      }
      if (!isAnyPlaying()) togglePlay();
    },
    pause: () => {
      if (ncmActiveMode !== "none") clearNeteasePlayback();
      if (isAnyPlaying()) togglePlay();
    },
    next: () => switchTrack(1),
    prev: () => switchTrack(-1),
    expand: (v) => setExpanded(v),
    openCrate,
    openScreensaver,
    closeScreensaver,
    toggleAmbientPreset: applyMidnightAmbientPreset,
    isPlaying: isAnyPlaying,
  };
})();
