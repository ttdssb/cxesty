/* ==========================================================================
   CXESTY ON TOP — Black Vinyl Turntable Player (v31)
   - Unified 25-Track Queue:
       0      : Odiokasetto De Saisei (Default #1 Local Audio, 0 ext reqs)
       1..23  : 23 Curated NetEase Cloud Music Tracks (assets/data/playlist.json)
       24     : Orbital Drift (0-KB Built-in Generative Space Lo-Fi)
   - Decoupled Track Selection & Play/Pause: Pausing any track (incl. NetEase)
     stops playback cleanly while preserving title, artist, cover & position!
   - 3-Channel 0-KB Web Audio Ambient Mixer (Vinyl Crackle / Cabin Hum / Rain)
   - Fullscreen Black Vinyl Radial Particle Spectrum Screensaver
   - Clean full-cover vinyl disc (no center nail!), articulated SVG tonearm
   - Lazy audio/iframe load, PJAX-safe, Bilingual 中 / EN, full inert a11y
   ========================================================================== */
(function () {
  "use strict";

  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const rel = (p) => new URL(p || "", siteRoot).href;
  const t = (zh, en) => (window.CxestyI18n && window.CxestyI18n.isEn() ? en : zh);

  const LOCAL_DEFAULT = {
    id: "odiokasetto",
    kind: "audio",
    title: "Odiokasetto De Saisei",
    artist: "Rory in early 20s",
    album: "Setari No Miu",
    composer: "Shizuma Lietova",
    src: rel("assets/audio/odiokasetto.m4a"),
    cover: rel("assets/img/avatar-glitch.webp"),
    durLabel: "02:13",
  };

  const LOCAL_LOFI = {
    id: "orbital-drift",
    kind: "generative",
    title: "Orbital Drift (03:00 Lo-Fi)",
    artist: "Space Cabin Synth",
    album: "0-KB Generative Tape",
    composer: "Web Audio API",
    cover: rel("assets/img/space-poster.webp"),
    durLabel: "∞ LIVE",
  };

  const NCM_PLAYLIST_ID = "18755942988";
  const NCM_PLAYLIST_URL = `https://music.163.com/playlist?id=${NCM_PLAYLIST_ID}`;

  // Unified Queue: grows to 25 tracks once local precached playlist.json loads
  let queue = [LOCAL_DEFAULT, LOCAL_LOFI];
  let queueSettled = false;
  let ncmData = null;
  let ncmFetchPromise = null;

  // Decoupled state: selected track index vs playing state
  let curIdx = 0;
  let ncmView = "tracks"; // "tracks" | "playlist"
  let fullPlaylistMode = false;
  let ncmPlaying = false;

  const curTrack = () => queue[curIdx] || queue[0];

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

  let crackleGain = null;
  let humGain = null;
  let rainGain = null;
  let ambientReady = false;
  const ambLevels = { crackle: 0, hum: 0, rain: 0 };

  let genPlaying = false;
  let genTimer = null;
  let genStep = 0;
  let audioSuspendTimer = null;

  function hasActiveAmbient() {
    return ambLevels.crackle > 0 || ambLevels.hum > 0 || ambLevels.rain > 0;
  }

  function maybeSuspendAudioCtx(delayMs) {
    clearTimeout(audioSuspendTimer);
    if (!audioCtx || audioCtx.state !== "running") return;
    const needsCtx = (isLocalPlaying() && !audio.muted) || hasActiveAmbient();
    if (needsCtx) return;
    const doSuspend = () => {
      if (!audioCtx || audioCtx.state !== "running") return;
      const stillNeeds = (isLocalPlaying() && !audio.muted) || hasActiveAmbient();
      if (!stillNeeds) audioCtx.suspend().catch(() => {});
    };
    if (delayMs > 0) {
      audioSuspendTimer = setTimeout(doSuspend, delayMs);
    } else {
      doSuspend();
    }
  }

  function ensureAudioCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    clearTimeout(audioSuspendTimer);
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

    // 1. Vinyl Crackle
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

    // 2. Space Cabin Low Engine Hum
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

    // 3. Space Rain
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
    if (val > 0) {
      setupAmbientMixer();
      clearTimeout(audioSuspendTimer);
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    }
    if (!audioCtx) {
      updateAmbientBadge();
      return;
    }
    const now = audioCtx.currentTime;
    const norm = val / 100;
    if (name === "crackle" && crackleGain) crackleGain.gain.setTargetAtTime(norm * 0.36, now, 0.06);
    if (name === "hum" && humGain) humGain.gain.setTargetAtTime(norm * 0.16, now, 0.06);
    if (name === "rain" && rainGain) rainGain.gain.setTargetAtTime(norm * 0.34, now, 0.06);
    updateAmbientBadge();
    if (!hasActiveAmbient()) maybeSuspendAudioCtx(220);
  }

  function startGenerativeTrack() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    genPlaying = true;
    const CHORDS = [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
      [164.81, 246.94, 293.66, 392.0],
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
    maybeSuspendAudioCtx(120);
  }

  function isLocalPlaying() {
    if (fullPlaylistMode) return false;
    const tr = curTrack();
    if (tr.kind === "generative") return genPlaying;
    if (tr.kind === "audio") return !audio.paused;
    return false;
  }

  function isAnyPlaying() {
    if (fullPlaylistMode) return ncmPlaying;
    const tr = curTrack();
    if (tr.kind === "netease") return ncmPlaying;
    return isLocalPlaying();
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
        <strong><i class="vinyl-led"></i>VINYL · <span id="vinyl-pos">01 / 25</span></strong>
        <div class="vinyl-top-acts">
          <button type="button" class="vinyl-icon-toggle" id="vinyl-viz-btn" title="全屏粒子屏保">✨ 屏保</button>
          <button type="button" class="vinyl-icon-toggle" id="vinyl-collapse" title="收起唱片机">收起 ▾</button>
        </div>
      </div>

      <div class="vinyl-stage">
        <div class="vinyl-platter-glow" aria-hidden="true"></div>
        <div class="vinyl-record" id="vinyl-record" title="点击黑胶播放 / 暂停">
          <div class="vinyl-label">
            <img id="vinyl-cover-img" src="${LOCAL_DEFAULT.cover}" alt="${LOCAL_DEFAULT.album}" width="132" height="132" loading="lazy">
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
          <div class="vinyl-track-name" id="vinyl-track-name">${LOCAL_DEFAULT.title}</div>
          <div class="vinyl-track-sub" id="vinyl-track-sub">${LOCAL_DEFAULT.artist} · ${LOCAL_DEFAULT.album}</div>
        </div>
        <div class="vinyl-eq" id="vinyl-eq" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
        </div>
      </div>

      <div class="vinyl-progress-wrap">
        <input id="vinyl-seek" class="vinyl-seek" type="range" min="0" max="1000" value="0" aria-label="播放进度">
        <div class="vinyl-times">
          <span id="vinyl-cur">00:00</span>
          <span id="vinyl-composer" style="color:var(--overlay0)">作曲: ${LOCAL_DEFAULT.composer}</span>
          <span id="vinyl-dur">${LOCAL_DEFAULT.durLabel}</span>
        </div>
      </div>

      <div class="vinyl-controls">
        <div class="vinyl-ctrl-left">
          <button id="vinyl-prev" class="vinyl-icon-toggle" type="button" title="上一张唱片">‹</button>
          <button id="vinyl-play-main" class="vinyl-play-main" type="button">▶ 落针</button>
          <button id="vinyl-next" class="vinyl-icon-toggle" type="button" title="下一张唱片">›</button>
          <button id="vinyl-amb-toggle" class="vinyl-icon-toggle" type="button" title="0 KB 环境白噪音混音器">🌧️</button>
          <button id="vinyl-ncm-toggle" class="vinyl-icon-toggle vinyl-ncm-toggle" type="button" title="全部 25 首唱片架">☁️ 歌单 25</button>
          <button id="vinyl-loop" class="vinyl-icon-toggle active" type="button" title="单曲循环">↻</button>
        </div>
        <div class="vinyl-vol-wrap">
          <button id="vinyl-mute" class="vinyl-icon-toggle" type="button" title="静音">🔊</button>
          <input id="vinyl-vol" class="vinyl-vol" type="range" min="0" max="100" value="${Math.round(savedVol * 100)}" aria-label="音量">
        </div>
      </div>

      <!-- Always-Accessible Inline NetEase Player Slot (Visible When Playing/Selected, 0 Initial Iframe) -->
      <div class="vinyl-ncm-player" id="vinyl-ncm-player" hidden>
        <div class="vinyl-ncm-now" id="vinyl-ncm-now" hidden>
          <span class="vinyl-ncm-now-text" id="vinyl-ncm-now-text"></span>
          <a class="vinyl-ncm-now-link" id="vinyl-ncm-now-link" href="${NCM_PLAYLIST_URL}" target="_blank" rel="noopener noreferrer">↗ 原链</a>
        </div>
        <div class="vinyl-ncm-embed" id="vinyl-ncm-embed" hidden></div>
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

      <!-- Unified 25-Track Crate Drawer (Local + 23 NetEase + Lo-Fi) -->
      <div class="vinyl-ncm" id="vinyl-ncm-box" hidden>
        <div class="vinyl-ncm-tabs" role="tablist">
          <button type="button" class="vinyl-ncm-tab active" data-ncm-view="tracks" role="tab" aria-selected="true">🎵 全部唱片 (25)</button>
          <button type="button" class="vinyl-ncm-tab" data-ncm-view="playlist" role="tab" aria-selected="false">📻 完整官方歌单</button>
        </div>
        <div class="vinyl-ncm-bar">
          <div class="vinyl-ncm-bar-left">
            <button type="button" class="vinyl-ncm-act" id="vinyl-ncm-prev" title="上一首">⏮</button>
            <button type="button" class="vinyl-ncm-act" id="vinyl-ncm-rand" title="随机点播">🎲 随机</button>
            <button type="button" class="vinyl-ncm-act" id="vinyl-ncm-next" title="下一首">⏭</button>
            <a class="vinyl-ncm-act" id="vinyl-ncm-ext" href="${NCM_PLAYLIST_URL}" target="_blank" rel="noopener noreferrer">↗ 网易云</a>
          </div>
          <button type="button" class="vinyl-ncm-act vinyl-ncm-back" id="vinyl-ncm-back" hidden>↩ 默认第1首</button>
        </div>
        <div class="vinyl-ncm-list" id="vinyl-ncm-list" role="listbox" aria-label="空间站唱片架"></div>
      </div>
    </div>

    <div class="vinyl-mini">
      <div class="vinyl-mini-disc" id="vinyl-mini-disc" title="展开黑胶唱片机">
        <img id="vinyl-mini-cover" src="${LOCAL_DEFAULT.cover}" alt="${LOCAL_DEFAULT.album}" width="20" height="20" loading="lazy">
      </div>
      <div class="vinyl-mini-meta" id="vinyl-mini-meta" title="展开黑胶唱片机">
        <span class="vinyl-mini-title" id="vinyl-mini-title">${LOCAL_DEFAULT.title}</span>
        <span class="vinyl-mini-artist" id="vinyl-mini-status">${LOCAL_DEFAULT.artist} · 点击落针</span>
      </div>
      <button id="vinyl-mini-play" class="vinyl-mini-btn" type="button" title="播放 / 暂停">▶</button>
      <button id="vinyl-mini-next" class="vinyl-mini-btn vinyl-mini-next" type="button" title="下一首">⏭</button>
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
        <div class="viz-title" id="viz-title">${LOCAL_DEFAULT.title}</div>
        <div class="viz-sub" id="viz-sub">${LOCAL_DEFAULT.artist} · ${LOCAL_DEFAULT.album}</div>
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
  const elPos = document.getElementById("vinyl-pos");
  const elRecord = document.getElementById("vinyl-record");
  const elCoverImg = document.getElementById("vinyl-cover-img");
  const elMiniCover = document.getElementById("vinyl-mini-cover");
  const elTrackName = document.getElementById("vinyl-track-name");
  const elTrackSub = document.getElementById("vinyl-track-sub");
  const elMiniTitle = document.getElementById("vinyl-mini-title");
  const elMiniDisc = document.getElementById("vinyl-mini-disc");
  const elMiniMeta = document.getElementById("vinyl-mini-meta");
  const elMiniPlay = document.getElementById("vinyl-mini-play");
  const elMiniNext = document.getElementById("vinyl-mini-next");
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
  const elNcmPlayer = document.getElementById("vinyl-ncm-player");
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

  const vizCanvas = document.getElementById("viz-canvas");
  const vizCtx = vizCanvas ? vizCanvas.getContext("2d") : null;
  let vizOpen = false;
  let vizRaf = null;
  let vizRot = 0;
  let vizStars = [];
  let vizCoverImgObj = new Image();
  let lastAppliedCover = "";

  /* ------------------------------------------------------------------------
     Silent Local Preload of playlist.json -> Unified 25-Track Queue
     (Same-origin 4 KB precached JSON; ZERO external network calls on load!)
     ------------------------------------------------------------------------ */
  function fetchPlaylistOnce() {
    return fetch(rel("assets/data/playlist.json"), { cache: "default" }).then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    });
  }

  function loadPlaylistData() {
    if (ncmData) return Promise.resolve(ncmData);
    if (ncmFetchPromise) return ncmFetchPromise;
    ncmFetchPromise = fetchPlaylistOnce()
      .catch(
        () =>
          new Promise((resolve) => setTimeout(resolve, 350)).then(() => fetchPlaylistOnce())
      )
      .then((data) => {
        const list = data && Array.isArray(data.tracks) ? data.tracks : [];
        ncmData = {
          id: (data && data.id) || NCM_PLAYLIST_ID,
          name: (data && data.name) || "网站歌单",
          url: (data && data.url) || NCM_PLAYLIST_URL,
          playlistCover: (data && data.playlistCover) || LOCAL_DEFAULT.cover,
          tracks: list,
        };
        const prevId = curTrack().id;
        const ncmItems = list.map((tr) => ({
          id: String(tr.id),
          kind: "netease",
          title: tr.title || "",
          artist: tr.artist || "",
          album: ncmData.name,
          composer: tr.artist || "",
          cover: tr.cover || LOCAL_DEFAULT.cover,
          durLabel: tr.dur || "∞",
          vip: Boolean(tr.vip),
          url: `https://music.163.com/#/song?id=${encodeURIComponent(tr.id)}`,
        }));
        queue = [LOCAL_DEFAULT, ...ncmItems, LOCAL_LOFI];
        const found = queue.findIndex((item) => item.id === prevId);
        curIdx = found >= 0 ? found : 0;
        queueSettled = true;
        renderNcmList();
        syncTrackMeta();
        syncUi();
        return ncmData;
      })
      .catch(() => {
        queueSettled = true;
        ncmFetchPromise = null;
        renderNcmList();
        syncUi();
        return null;
      });
    return ncmFetchPromise;
  }

  function unmountNeteaseIframe() {
    if (elNcmEmbed) {
      elNcmEmbed.innerHTML = "";
      elNcmEmbed.hidden = true;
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
    iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-presentation allow-popups");
    iframe.setAttribute("referrerpolicy", "no-referrer");
    iframe.title = title;
    elNcmEmbed.appendChild(iframe);
    elNcmEmbed.hidden = false;
  }

  function renderNcmList() {
    if (!elNcmList) return;
    const prevScroll = elNcmList.scrollTop;
    elNcmList.innerHTML = "";
    const frag = document.createDocumentFragment();
    const total = queue.length;

    queue.forEach((tr, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isAct = !fullPlaylistMode && curIdx === i;
      const isPinned = i === 0;
      const isLofi = tr.kind === "generative";
      btn.className =
        "vinyl-ncm-item" +
        (isPinned ? " is-pinned" : "") +
        (isLofi ? " is-lofi" : "") +
        (isAct ? " active" : "");
      btn.setAttribute("role", "option");
      btn.setAttribute("data-queue-idx", String(i));
      btn.setAttribute("aria-selected", isAct ? "true" : "false");

      const idxEl = document.createElement("span");
      idxEl.className = "vinyl-ncm-idx";
      idxEl.textContent = isPinned
        ? "★ 01"
        : isLofi
          ? `✦ ${String(total).padStart(2, "0")}`
          : String(i + 1).padStart(2, "0");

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
      artEl.textContent = isPinned
        ? t("默认本地黑胶 · 无损旋转+光谱", "Default Local Vinyl · Lossless + Spectrum")
        : isLofi
          ? t("0-KB 内置实时合成太空 Lo-Fi", "0-KB Built-in Generative Space Lo-Fi")
          : tr.artist || "";

      metaEl.appendChild(titleRow);
      metaEl.appendChild(artEl);

      const durEl = document.createElement("span");
      durEl.className = "vinyl-ncm-dur";
      durEl.textContent = tr.durLabel || "";

      btn.appendChild(idxEl);
      btn.appendChild(metaEl);
      btn.appendChild(durEl);
      frag.appendChild(btn);
    });

    elNcmList.appendChild(frag);
    elNcmList.scrollTop = prevScroll;
  }

  function applyCoverImages(coverUrl, altText, fallbackUrl) {
    const fallback = fallbackUrl || LOCAL_DEFAULT.cover;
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

  function fmtPos() {
    const total = queueSettled ? queue.length : 25;
    if (fullPlaylistMode) {
      const ncmCount = ncmData && ncmData.tracks ? ncmData.tracks.length : 23;
      return `${ncmCount} TRK`;
    }
    return `${String(curIdx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  }

  function updateAmbientBadge() {
    const active = ambLevels.crackle > 0 || ambLevels.hum > 0 || ambLevels.rain > 0;
    if (elAmbToggle) elAmbToggle.classList.toggle("active", active);
    const vAmb = document.getElementById("viz-amb-btn");
    if (vAmb) vAmb.classList.toggle("is-on", active);
  }

  const EQ_IDLE_TRANSFORM = "scaleY(0.18)";
  let eqRaf = null;
  let eqDirty = false;
  let pulseThrottle = 0;

  function resetEqBars() {
    if (!eqDirty) return;
    eqDirty = false;
    for (let i = 0; i < eqBars.length; i++) {
      eqBars[i].style.transform = EQ_IDLE_TRANSFORM;
    }
  }

  function shouldRunEq() {
    return isAnyPlaying() && dock.classList.contains("expanded") && !document.hidden && !vizOpen;
  }

  function syncEqLoop() {
    if (shouldRunEq()) {
      if (!eqRaf) eqRaf = requestAnimationFrame(tickEq);
    } else {
      if (eqRaf) {
        cancelAnimationFrame(eqRaf);
        eqRaf = null;
      }
      resetEqBars();
    }
  }

  function tickEq(now) {
    if (!shouldRunEq()) {
      eqRaf = null;
      resetEqBars();
      return;
    }
    eqRaf = requestAnimationFrame(tickEq);
    eqDirty = true;
    const localPlaying = isLocalPlaying();
    if (localPlaying && analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      let bassSum = 0;
      for (let i = 0; i < eqBars.length; i++) {
        const val = freqData[i * 2 + 1] || 0;
        if (i < 3) bassSum += val;
        const s = Math.max(0.18, Math.min(1, val / 255));
        eqBars[i].style.transform = `scaleY(${s.toFixed(3)})`;
      }
      if (now - pulseThrottle > 120 && bassSum > 340) {
        pulseThrottle = now;
        window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: Math.min(1.1, bassSum / 650) } }));
      }
    } else {
      const tm = now / 180;
      for (let i = 0; i < eqBars.length; i++) {
        const s = 0.26 + Math.abs(Math.sin(tm + i * 0.85)) * 0.68;
        eqBars[i].style.transform = `scaleY(${s.toFixed(3)})`;
      }
    }
  }

  function syncTrackMeta() {
    const tr = curTrack();
    const vt = document.getElementById("viz-title");
    const vs = document.getElementById("viz-sub");
    if (elPos) elPos.textContent = fmtPos();

    if (fullPlaylistMode) {
      const count = ncmData && ncmData.tracks && ncmData.tracks.length ? ncmData.tracks.length : 23;
      const titleText = t(`网站歌单 (${count})`, `Station Playlist (${count})`);
      const subText = ncmPlaying
        ? t("☁️ 网易云完整歌单", "☁️ NetEase Full Playlist")
        : t("☁️ 网易云完整歌单 · 已暂停", "☁️ NetEase Full Playlist · Paused");
      const plCover = (ncmData && ncmData.playlistCover) || LOCAL_DEFAULT.cover;
      applyCoverImages(plCover, titleText, LOCAL_DEFAULT.cover);
      if (elTrackName) elTrackName.textContent = titleText;
      if (elTrackSub) elTrackSub.textContent = subText;
      if (elMiniTitle) elMiniTitle.textContent = titleText;
      if (elDur) elDur.textContent = `${count} TRK`;
      if (elSeek) {
        elSeek.disabled = true;
        elSeek.value = "0";
      }
      if (elCur) elCur.textContent = "NETEASE";
      if (vt) vt.textContent = titleText;
      if (vs) vs.textContent = subText;
      return;
    }

    if (tr.kind === "netease") {
      const subText = ncmPlaying
        ? `☁️ ${tr.artist} · ${t("网易云", "NetEase")}`
        : `☁️ ${tr.artist} · ${t("已暂停", "Paused")}`;
      applyCoverImages(tr.cover || LOCAL_DEFAULT.cover, tr.title, LOCAL_DEFAULT.cover);
      if (elTrackName) elTrackName.textContent = tr.title;
      if (elTrackSub) elTrackSub.textContent = subText;
      if (elMiniTitle) elMiniTitle.textContent = tr.title;
      if (elDur) elDur.textContent = tr.durLabel || "∞";
      if (elSeek) {
        elSeek.disabled = true;
        elSeek.value = "0";
      }
      if (elCur) elCur.textContent = "NETEASE";
      if (vt) vt.textContent = tr.title;
      if (vs) vs.textContent = subText;
      return;
    }

    applyCoverImages(tr.cover, tr.album, LOCAL_DEFAULT.cover);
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

  function syncNcmUi() {
    const tr = curTrack();
    const total = queueSettled ? queue.length : 25;
    const ncmCount = ncmData && ncmData.tracks && ncmData.tracks.length ? ncmData.tracks.length : 23;
    const isNcmContext = fullPlaylistMode || tr.kind === "netease";

    // Retain off-screen deck only when NetEase iframe is actively mounted & playing
    dock.classList.toggle("has-ncm-active", ncmPlaying);

    if (elNcmToggle) {
      elNcmToggle.textContent = t(`☁️ 歌单 ${total}`, `☁️ Crate ${total}`);
      elNcmToggle.title = t(`空间站全部 ${total} 首唱片架`, `Station ${total}-Track Crate`);
      const isHighlight = Boolean((elNcmBox && !elNcmBox.hidden) || isNcmContext);
      elNcmToggle.classList.toggle("active", isHighlight);
    }
    if (elNcmBox) {
      const tabTracks = elNcmBox.querySelector('[data-ncm-view="tracks"]');
      const tabPlaylist = elNcmBox.querySelector('[data-ncm-view="playlist"]');
      if (tabTracks) {
        tabTracks.textContent = t(`🎵 全部唱片 (${total})`, `🎵 All Tracks (${total})`);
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
    if (elNcmPrev) elNcmPrev.title = t("上一首", "Previous Track");
    if (elNcmNext) elNcmNext.title = t("下一首", "Next Track");
    if (elNcmRand) {
      elNcmRand.textContent = t("🎲 随机", "🎲 Shuffle");
      elNcmRand.title = t("随机点播一首唱片", "Shuffle Play");
    }
    if (elNcmExt) elNcmExt.textContent = t("↗ 网易云", "↗ NetEase");
    if (elNcmBack) {
      elNcmBack.textContent = t("↩ 默认第1首", "↩ Track #1");
      elNcmBack.hidden = !fullPlaylistMode && curIdx === 0;
    }
    if (elNcmList) {
      elNcmList.setAttribute("aria-label", t("空间站唱片架", "Station 25-Track Crate"));
      elNcmList.hidden = ncmView !== "tracks";
    }

    // Inline NetEase Player Slot (directly inside .vinyl-deck, independent of #vinyl-ncm-box!)
    if (elNcmPlayer && elNcmNow && elNcmNowText && elNcmNowLink) {
      if (fullPlaylistMode) {
        elNcmPlayer.hidden = false;
        elNcmNow.hidden = false;
        elNcmNowText.textContent = ncmPlaying
          ? t(`📻 网站歌单 · ${ncmCount} 首官方播放器`, `📻 Official Playlist · ${ncmCount} tracks`)
          : t(`📻 网站歌单 · 已暂停（点 ▶ 继续）`, `📻 Official Playlist · Paused (▶ to resume)`);
        elNcmNowLink.href = (ncmData && ncmData.url) || NCM_PLAYLIST_URL;
        elNcmNowLink.textContent = t("↗ 原链", "↗ Open");
      } else if (tr.kind === "netease") {
        elNcmPlayer.hidden = false;
        elNcmNow.hidden = false;
        elNcmNowText.textContent = ncmPlaying
          ? `☁️ ${fmtPos()} · ${tr.title}`
          : t(`☁️ ${tr.title} · 已暂停（点 ▶ 继续）`, `☁️ ${tr.title} · Paused (▶ to resume)`);
        elNcmNowLink.href = tr.url || NCM_PLAYLIST_URL;
        elNcmNowLink.textContent = t("↗ 原链", "↗ Open");
      } else {
        elNcmPlayer.hidden = true;
        elNcmNow.hidden = true;
      }
    }

    renderNcmList();
  }

  function syncUi() {
    const tr = curTrack();
    const playing = isAnyPlaying();
    dock.classList.toggle("is-playing", playing);
    dock.setAttribute("aria-label", t("黑胶唱片机播放器", "Black Vinyl Turntable Player"));

    const playLabel = t("播放 / 暂停", "Play / Pause");
    elMiniPlay.textContent = playing ? "❚❚" : "▶";
    elMiniPlay.title = playLabel;
    elMiniPlay.setAttribute("aria-label", playLabel);
    if (elMiniNext) {
      const nextLabel = t("下一首", "Next Track");
      elMiniNext.title = nextLabel;
      elMiniNext.setAttribute("aria-label", nextLabel);
    }

    elPlayMain.textContent = playing ? t("❚❚ 暂停", "❚❚ Pause") : t("▶ 落针", "▶ Play");
    elPlayMain.title = playLabel;
    elPlayMain.setAttribute("aria-label", playLabel);

    if (fullPlaylistMode) {
      elMiniStatus.textContent = ncmPlaying
        ? t("☁️ 网易云完整歌单", "☁️ NetEase Full Playlist")
        : t("☁️ 网易云完整歌单 · 已暂停", "☁️ NetEase Full Playlist · Paused");
    } else if (tr.kind === "netease") {
      elMiniStatus.textContent = ncmPlaying
        ? `☁️ ${tr.artist} · ${t("网易云", "NetEase")}`
        : `☁️ ${tr.artist} · ${t("已暂停", "Paused")}`;
    } else {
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
    if (elRecord) elRecord.title = t("点击黑胶播放 / 暂停", "Click Vinyl to Play / Pause");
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
      elComposer.textContent = fullPlaylistMode
        ? ncmPlaying
          ? t("网易云完整官方歌单", "NetEase Full Playlist")
          : t("网易云完整歌单 · 已暂停", "NetEase Playlist · Paused")
        : tr.kind === "netease"
          ? ncmPlaying
            ? t("网易云外链 · 正在播", "NetEase Stream · Active")
            : t("网易云外链 · 已暂停", "NetEase Stream · Paused")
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
    if (vPlay) vPlay.textContent = playing ? t("❚❚ 暂停", "❚❚ Pause") : t("▶ 播放", "▶ Play");
    if (vAmb) vAmb.textContent = t("🌧️ 深夜底噪", "🌧️ Ambient");
    if (vClose) vClose.textContent = t("✕ 退出 [Esc]", "✕ Exit [Esc]");

    syncNcmUi();
    syncEqLoop();
  }

  /* ------------------------------------------------------------------------
     Unified Playback & Queue Navigation Controls (0..24 + Full Playlist)
     ------------------------------------------------------------------------ */
  function startCurrentTrack() {
    if (fullPlaylistMode) {
      audio.pause();
      stopGenerativeTrack();
      maybeSuspendAudioCtx(120);
      const pid = (ncmData && ncmData.id) || NCM_PLAYLIST_ID;
      mountNeteaseIframe(
        `https://music.163.com/outchain/player?type=0&id=${encodeURIComponent(pid)}&auto=0&height=240`,
        260,
        "NetEase Cloud Music Playlist"
      );
      ncmPlaying = true;
      syncTrackMeta();
      syncUi();
      return;
    }

    const tr = curTrack();
    if (tr.kind === "netease") {
      audio.pause();
      stopGenerativeTrack();
      maybeSuspendAudioCtx(120);
      mountNeteaseIframe(
        `https://music.163.com/outchain/player?type=2&id=${encodeURIComponent(tr.id)}&auto=1&height=66`,
        86,
        `NetEase Cloud Music - ${tr.title}`
      );
      ncmPlaying = true;
      syncTrackMeta();
      syncUi();
      return;
    }

    unmountNeteaseIframe();
    ncmPlaying = false;

    if (tr.kind === "generative") {
      audio.pause();
      startGenerativeTrack();
      syncTrackMeta();
      syncUi();
      return;
    }

    stopGenerativeTrack();
    ensureAudioSrc();
    connectMediaAnalyser();
    if (!audio.muted) ensureAudioCtx();
    syncTrackMeta();
    syncUi();
    audio
      .play()
      .then(() => {
        syncTrackMeta();
        syncUi();
      })
      .catch(() => {
        syncTrackMeta();
        syncUi();
        elMiniStatus.textContent = t("加载音频失败 · 请重试", "Audio failed · Retry");
      });
  }

  function pauseCurrentTrack() {
    if (fullPlaylistMode || curTrack().kind === "netease") {
      unmountNeteaseIframe();
      ncmPlaying = false;
      maybeSuspendAudioCtx(80);
      syncTrackMeta();
      syncUi();
      return;
    }
    if (curTrack().kind === "generative") {
      stopGenerativeTrack();
      syncTrackMeta();
      syncUi();
      return;
    }
    audio.pause();
    maybeSuspendAudioCtx(80);
    syncTrackMeta();
    syncUi();
  }

  function togglePlay() {
    if (isAnyPlaying()) {
      pauseCurrentTrack();
    } else {
      startCurrentTrack();
    }
  }

  function selectTrack(index, autoPlay) {
    fullPlaylistMode = false;
    ncmView = "tracks";
    audio.pause();
    stopGenerativeTrack();
    unmountNeteaseIframe();
    ncmPlaying = false;

    const total = queue.length;
    curIdx = ((index % total) + total) % total;
    syncTrackMeta();

    if (autoPlay) {
      startCurrentTrack();
    } else {
      syncUi();
    }

    if (elNcmList && !elNcmList.hidden) {
      const activeBtn = elNcmList.querySelector(`[data-queue-idx="${curIdx}"]`);
      if (activeBtn && typeof activeBtn.scrollIntoView === "function") {
        activeBtn.scrollIntoView({ block: "nearest" });
      }
    }
  }

  function switchTrack(delta) {
    if (!queueSettled) {
      loadPlaylistData().then(() => switchTrack(delta));
      return;
    }
    selectTrack(curIdx + delta, true);
  }

  function openNeteaseFullPlaylist() {
    audio.pause();
    stopGenerativeTrack();
    ncmView = "playlist";
    fullPlaylistMode = true;
    startCurrentTrack();
  }

  function switchNcmView(view) {
    if (view === "playlist") {
      openNeteaseFullPlaylist();
      return;
    }
    ncmView = "tracks";
    if (fullPlaylistMode) {
      fullPlaylistMode = false;
      unmountNeteaseIframe();
      ncmPlaying = false;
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

  function setExpanded(next) {
    const target = typeof next === "boolean" ? next : !dock.classList.contains("expanded");
    dock.classList.toggle("expanded", target);
    if (elDeck) elDeck.inert = !target;
    syncEqLoop();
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
    if (!vizOpen || !vizCtx || !vizCanvas || document.hidden) {
      vizRaf = null;
      return;
    }
    vizRaf = requestAnimationFrame(drawViz);
    const w = vizCanvas.width;
    const h = vizCanvas.height;
    const isNarrow = w <= 680;
    const minDim = Math.min(w, h);
    const availH = Math.max(140, (vizStageBottom || h - (isNarrow ? 196 : 132)) - vizStageTop);
    const cx = w / 2;
    const cy = vizStageTop + availH * 0.5;
    const playing = isAnyPlaying();
    const localPlaying = isLocalPlaying();

    vizCtx.fillStyle = "rgba(11, 12, 20, 0.34)";
    vizCtx.fillRect(0, 0, w, h);

    let bass = 0;
    const bars = 64;
    const vals = new Array(bars).fill(0);
    if (analyser && freqData && localPlaying) {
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
        vals[i] = playing ? 0.16 + 0.14 * Math.sin(tm * 3 + i * 0.35) : 0.06 + 0.04 * Math.sin(tm + i * 0.25);
      }
      bass = playing ? 0.25 : 0.06;
    }

    const maxOuterR = Math.min(w * 0.46, availH * 0.47);
    const targetDiscR = isNarrow ? minDim * 0.21 : minDim * 0.19;
    const discR = Math.max(40, Math.min(targetDiscR, maxOuterR * 0.55));
    const gapBase = isNarrow ? 10 : 14;
    const bassLift = isNarrow ? 7 : 10;
    const baseR = discR + gapBase + bass * bassLift;
    const maxBarBudget = Math.max(16, maxOuterR - (discR + gapBase + bassLift));
    const barMin = isNarrow ? 6 : 10;
    const barSpan = Math.max(8, Math.min(minDim * (isNarrow ? 0.14 : 0.16), maxBarBudget - barMin));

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

    if (playing) vizRot += 0.012;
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

  let vizPrevFocus = null;

  function openScreensaver() {
    vizPrevFocus = document.activeElement;
    vizOpen = true;
    vizOverlay.inert = false;
    vizOverlay.removeAttribute("aria-hidden");
    vizOverlay.classList.add("open");
    document.documentElement.classList.add("viz-open");
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }
    syncTrackMeta();
    syncUi();
    resizeViz();
    requestAnimationFrame(() => {
      if (vizOpen) measureVizStage();
    });
    if (!vizRaf && !document.hidden) vizRaf = requestAnimationFrame(drawViz);
    const vClose = document.getElementById("viz-close");
    if (vClose) {
      requestAnimationFrame(() => {
        try {
          vClose.focus({ preventScroll: true });
        } catch (_) {}
      });
    }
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
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }
    syncEqLoop();
    if (vizPrevFocus && typeof vizPrevFocus.focus === "function" && document.contains(vizPrevFocus)) {
      try {
        vizPrevFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    vizPrevFocus = null;
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (vizRaf) {
        cancelAnimationFrame(vizRaf);
        vizRaf = null;
      }
      syncEqLoop();
    } else {
      if (vizOpen && !vizRaf) vizRaf = requestAnimationFrame(drawViz);
      syncEqLoop();
    }
  });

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
  if (elMiniNext) {
    elMiniNext.addEventListener("click", (e) => {
      e.stopPropagation();
      switchTrack(1);
    });
  }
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
      const itemBtn = target.closest("[data-queue-idx]");
      if (itemBtn) {
        const idx = parseInt(itemBtn.getAttribute("data-queue-idx"), 10);
        if (Number.isNaN(idx)) return;
        if (!fullPlaylistMode && curIdx === idx && isAnyPlaying()) return;
        selectTrack(idx, true);
      }
    });
  }
  if (elNcmPrev) elNcmPrev.addEventListener("click", () => switchTrack(-1));
  if (elNcmNext) elNcmNext.addEventListener("click", () => switchTrack(1));
  if (elNcmRand) {
    elNcmRand.addEventListener("click", () => {
      const runRand = () => {
        const len = queue.length;
        if (!len) return;
        let pick = Math.floor(Math.random() * len);
        if (len > 1 && !fullPlaylistMode && pick === curIdx) {
          pick = (pick + 1 + Math.floor(Math.random() * (len - 1))) % len;
        }
        selectTrack(pick, true);
      };
      if (!queueSettled) loadPlaylistData().then(runRand);
      else runRand();
    });
  }
  if (elNcmBack) {
    elNcmBack.addEventListener("click", () => {
      selectTrack(0, isAnyPlaying());
    });
  }

  elLoop.addEventListener("click", () => {
    audio.loop = !audio.loop;
    elLoop.classList.toggle("active", audio.loop);
  });

  elMute.addEventListener("click", () => {
    audio.muted = !audio.muted;
    elMute.textContent = audio.muted || audio.volume === 0 ? "🔇" : "🔊";
    if (audio.muted) {
      maybeSuspendAudioCtx(0);
    } else if (isLocalPlaying() || hasActiveAmbient()) {
      ensureAudioCtx();
    }
  });

  elVol.addEventListener("input", () => {
    const v = Number(elVol.value) / 100;
    audio.volume = v;
    audio.muted = v === 0;
    elMute.textContent = v === 0 ? "🔇" : "🔊";
    if (audio.muted) {
      maybeSuspendAudioCtx(0);
    } else if (isLocalPlaying()) {
      ensureAudioCtx();
    }
    try {
      localStorage.setItem("cxesty_vinyl_vol", String(v));
    } catch (_) {}
  });

  let seeking = false;
  elSeek.addEventListener("pointerdown", () => (seeking = true));
  elSeek.addEventListener("pointerup", () => (seeking = false));
  elSeek.addEventListener("pointercancel", () => (seeking = false));
  elSeek.addEventListener("input", () => {
    if (!fullPlaylistMode && curTrack().kind === "audio" && Number.isFinite(audio.duration)) {
      elCur.textContent = fmtTime((Number(elSeek.value) / 1000) * audio.duration);
    }
  });
  elSeek.addEventListener("change", () => {
    seeking = false;
    if (!fullPlaylistMode && curTrack().kind === "audio" && Number.isFinite(audio.duration)) {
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
    if (!fullPlaylistMode && curTrack().kind === "audio") elDur.textContent = fmtTime(audio.duration);
  });

  audio.addEventListener("timeupdate", () => {
    if (fullPlaylistMode || curTrack().kind !== "audio" || seeking || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    elCur.textContent = fmtTime(audio.currentTime);
    elSeek.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
    try {
      sessionStorage.setItem("cxesty_vinyl_t", String(Math.floor(audio.currentTime)));
    } catch (_) {}
  });

  audio.addEventListener("play", syncUi);
  audio.addEventListener("pause", () => {
    maybeSuspendAudioCtx(80);
    syncUi();
  });
  audio.addEventListener("ended", () => {
    maybeSuspendAudioCtx(80);
    syncUi();
  });
  window.addEventListener("cxesty:lang-change", () => {
    syncTrackMeta();
    syncUi();
    if (vizOpen) requestAnimationFrame(measureVizStage);
  });

  if (window.CxestyCore && typeof window.CxestyCore.registerEsc === "function") {
    window.CxestyCore.registerEsc("vinyl-spec", 150, () => vizOpen, closeScreensaver);
    window.CxestyCore.registerEsc(
      "vinyl-dock",
      85,
      () => dock.classList.contains("expanded"),
      () => setExpanded(false)
    );
  } else {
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
  }

  if (elDeck) elDeck.inert = !dock.classList.contains("expanded");
  if (elNcmBox) elNcmBox.inert = elNcmBox.hidden;
  syncTrackMeta();
  syncUi();
  // Silently preload same-origin 4 KB playlist.json so Next/Prev immediately cycles all 25 tracks!
  loadPlaylistData();

  /* ------------------------------------------------------------------------
     Zero-GC Live Audio Resonance Bus (window.CxestyAudioPulse)
     Drives 3D ASCII Core, Space Cabin CRT Oscilloscope & Hero Mini-Scope
     with real FFT spectrum + adaptive beat detection when audio is active.
     ------------------------------------------------------------------------ */
  const pulseBins = new Float32Array(24);
  const pulseState = {
    active: false,
    mode: "idle",
    bass: 0,
    mid: 0,
    high: 0,
    energy: 0,
    beat: 0,
    bins: pulseBins,
  };
  let pulseLastMs = -1;
  let pulseBassAvg = 0.18;
  let pulseLastBeatMs = -1000;

  function sampleAudioPulse(nowMs) {
    const tNow = typeof nowMs === "number" ? nowMs : performance.now();
    if (pulseLastMs >= 0 && tNow - pulseLastMs < 12) return pulseState;
    pulseLastMs = tNow;

    if (document.hidden || !isAnyPlaying()) {
      pulseState.active = false;
      pulseState.mode = "idle";
      pulseState.bass *= 0.8;
      pulseState.mid *= 0.8;
      pulseState.high *= 0.8;
      pulseState.energy *= 0.8;
      pulseState.beat *= 0.75;
      return pulseState;
    }

    if (isLocalPlaying() && analyser && freqData && !audio.muted) {
      analyser.getByteFrequencyData(freqData);
      let bSum = 0;
      let mSum = 0;
      let hSum = 0;
      const n = freqData.length;
      for (let i = 0; i < 5 && i < n; i++) bSum += freqData[i];
      for (let i = 5; i < 19 && i < n; i++) mSum += freqData[i];
      for (let i = 19; i < 43 && i < n; i++) hSum += freqData[i];

      const rawBass = bSum / (5 * 255);
      const rawMid = mSum / (14 * 255);
      const rawHigh = hSum / (24 * 255);

      pulseState.bass += (rawBass - pulseState.bass) * (rawBass > pulseState.bass ? 0.42 : 0.18);
      pulseState.mid += (rawMid - pulseState.mid) * (rawMid > pulseState.mid ? 0.36 : 0.18);
      pulseState.high += (rawHigh - pulseState.high) * (rawHigh > pulseState.high ? 0.36 : 0.20);
      pulseState.energy = Math.min(1, pulseState.bass * 0.52 + pulseState.mid * 0.33 + pulseState.high * 0.15);

      pulseBassAvg += (rawBass - pulseBassAvg) * 0.08;
      if (rawBass > 0.24 && rawBass > pulseBassAvg * 1.16 && tNow - pulseLastBeatMs > 170) {
        pulseLastBeatMs = tNow;
        pulseState.beat = Math.min(1, (rawBass - pulseBassAvg) * 3.5 + 0.25);
      } else {
        pulseState.beat *= 0.84;
      }

      for (let i = 0; i < 24; i++) {
        const idx = Math.min(n - 1, i * 2);
        const nxt = Math.min(n - 1, idx + 1);
        const v = ((freqData[idx] || 0) + (freqData[nxt] || 0)) / 510;
        pulseBins[i] += (v - pulseBins[i]) * 0.36;
      }

      pulseState.active = true;
      pulseState.mode = "fft";
      return pulseState;
    }

    // Gentle organic rhythm envelope when NetEase cross-origin iframe is playing
    const sec = tNow * 0.001;
    const wBass = 0.22 + 0.13 * (0.5 + 0.5 * Math.sin(sec * 3.9));
    const wMid = 0.18 + 0.10 * (0.5 + 0.5 * Math.cos(sec * 5.2 + 0.8));
    const wHigh = 0.14 + 0.09 * (0.5 + 0.5 * Math.sin(sec * 7.6 + 1.4));
    pulseState.bass += (wBass - pulseState.bass) * 0.22;
    pulseState.mid += (wMid - pulseState.mid) * 0.22;
    pulseState.high += (wHigh - pulseState.high) * 0.22;
    pulseState.energy = 0.22 + 0.10 * (0.5 + 0.5 * Math.sin(sec * 3.9));
    pulseState.beat = Math.sin(sec * 3.9) > 0.96 ? 0.42 : pulseState.beat * 0.82;
    for (let i = 0; i < 24; i++) {
      const env = Math.sin(((i + 0.5) / 24) * Math.PI);
      const target = (0.14 + 0.32 * Math.abs(Math.sin(sec * 3.4 + i * 0.38))) * (0.45 + 0.55 * env);
      pulseBins[i] += (target - pulseBins[i]) * 0.25;
    }
    pulseState.active = true;
    pulseState.mode = "ambient";
    return pulseState;
  }

  window.CxestyAudioPulse = {
    sample: sampleAudioPulse,
    isActive: () => Boolean(isAnyPlaying() && !document.hidden),
  };

  window.CxestyVinyl = {
    toggle: togglePlay,
    play: () => {
      if (!isAnyPlaying()) togglePlay();
    },
    pause: () => {
      if (isAnyPlaying()) pauseCurrentTrack();
    },
    next: () => switchTrack(1),
    prev: () => switchTrack(-1),
    select: (idx, autoPlay) => selectTrack(idx, autoPlay !== false),
    expand: (v) => setExpanded(v),
    openCrate,
    openScreensaver,
    closeScreensaver,
    toggleAmbientPreset: applyMidnightAmbientPreset,
    isPlaying: isAnyPlaying,
  };
})();
