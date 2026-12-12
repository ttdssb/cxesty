/* ==========================================================================
   CXESTY ON TOP — Black Vinyl Turntable Player (Odiokasetto De Saisei)
   - Realistic grooved spinning vinyl + articulated SVG tonearm
   - Lazy audio load (preload="none", zero initial page-load cost in CN)
   - Live Web Audio API frequency EQ + beat pulse synced to homepage scope
   - Persistent volume/loop + graceful session time restore
   ========================================================================== */
(function () {
  "use strict";

  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const rel = (p) => new URL(p || "", siteRoot).href;
  const t = (zh, en) => (window.CxestyI18n && window.CxestyI18n.isEn() ? en : zh);

  const TRACK = {
    title: "Odiokasetto De Saisei",
    artist: "Rory in early 20s",
    album: "Setari No Miu",
    composer: "Shizuma Lietova",
    src: rel("assets/audio/odiokasetto.m4a"),
    cover: rel("assets/img/avatar-glitch.webp"),
  };

  // Create audio element (preload="none" so ZERO bandwidth is used until user clicks Play)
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

  let srcLoaded = false;
  function ensureAudioSrc() {
    if (srcLoaded) return;
    audio.src = TRACK.src;
    srcLoaded = true;
    try {
      const savedTime = parseFloat(sessionStorage.getItem("cxesty_vinyl_t") || "0");
      if (savedTime > 1 && savedTime < 128) {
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

  // Mount floating Vinyl Dock + Expanded Turntable Deck
  const dock = document.createElement("div");
  dock.id = "vinyl-dock";
  dock.className = "vinyl-dock";
  dock.setAttribute("role", "region");
  dock.setAttribute("aria-label", "黑胶唱片机播放器");

  dock.innerHTML = `
    <div class="vinyl-deck" id="vinyl-deck">
      <div class="vinyl-deck-top">
        <strong><i class="vinyl-led"></i>VINYL DECK · 33⅓ RPM</strong>
        <button type="button" class="vinyl-icon-toggle" id="vinyl-collapse" title="收起唱片机">收起 ▾</button>
      </div>

      <div class="vinyl-stage">
        <div class="vinyl-platter-glow" aria-hidden="true"></div>
        <div class="vinyl-record" id="vinyl-record" title="点击黑胶播放 / 暂停">
          <div class="vinyl-label">
            <img src="${TRACK.cover}" alt="${TRACK.album}" width="132" height="132" loading="lazy">
          </div>
        </div>

        <!-- Sculpted Articulated Tonearm -->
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
          <div class="vinyl-track-name">${TRACK.title}</div>
          <div class="vinyl-track-sub">${TRACK.artist} · ${TRACK.album}</div>
        </div>
        <div class="vinyl-eq" id="vinyl-eq" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
        </div>
      </div>

      <div class="vinyl-progress-wrap">
        <input id="vinyl-seek" class="vinyl-seek" type="range" min="0" max="1000" value="0" aria-label="播放进度">
        <div class="vinyl-times">
          <span id="vinyl-cur">00:00</span>
          <span id="vinyl-composer" style="color:var(--overlay0)">作曲: ${TRACK.composer}</span>
          <span id="vinyl-dur">02:13</span>
        </div>
      </div>

      <div class="vinyl-controls">
        <div class="vinyl-ctrl-left">
          <button id="vinyl-play-main" class="vinyl-play-main" type="button">▶ 落针播放</button>
          <button id="vinyl-loop" class="vinyl-icon-toggle active" type="button" title="单曲循环">↻ 循环</button>
        </div>
        <div class="vinyl-vol-wrap">
          <button id="vinyl-mute" class="vinyl-icon-toggle" type="button" title="静音">🔊</button>
          <input id="vinyl-vol" class="vinyl-vol" type="range" min="0" max="100" value="${Math.round(savedVol * 100)}" aria-label="音量">
        </div>
      </div>
    </div>

    <div class="vinyl-mini">
      <div class="vinyl-mini-disc" id="vinyl-mini-disc" title="展开黑胶唱片机">
        <img src="${TRACK.cover}" alt="${TRACK.album}" width="20" height="20" loading="lazy">
      </div>
      <div class="vinyl-mini-meta" id="vinyl-mini-meta" title="展开黑胶唱片机">
        <span class="vinyl-mini-title">${TRACK.title}</span>
        <span class="vinyl-mini-artist" id="vinyl-mini-status">${TRACK.artist} · 点击落针</span>
      </div>
      <button id="vinyl-mini-play" class="vinyl-mini-btn" type="button" title="播放 / 暂停">▶</button>
      <button id="vinyl-expand" class="vinyl-expand-btn" type="button" title="展开 / 收起黑胶唱片机">▲</button>
    </div>
  `;

  document.body.appendChild(dock);

  const elRecord = document.getElementById("vinyl-record");
  const elMiniDisc = document.getElementById("vinyl-mini-disc");
  const elMiniMeta = document.getElementById("vinyl-mini-meta");
  const elMiniPlay = document.getElementById("vinyl-mini-play");
  const elMiniStatus = document.getElementById("vinyl-mini-status");
  const elExpand = document.getElementById("vinyl-expand");
  const elCollapse = document.getElementById("vinyl-collapse");
  const elPlayMain = document.getElementById("vinyl-play-main");
  const elLoop = document.getElementById("vinyl-loop");
  const elMute = document.getElementById("vinyl-mute");
  const elVol = document.getElementById("vinyl-vol");
  const elSeek = document.getElementById("vinyl-seek");
  const elCur = document.getElementById("vinyl-cur");
  const elDur = document.getElementById("vinyl-dur");
  const elComposer = document.getElementById("vinyl-composer");
  const eqBars = Array.from(document.querySelectorAll("#vinyl-eq span"));

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  // Real-time Web Audio Analyser (powers EQ bars + feeds real beats into homepage oscilloscope!)
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let eqRaf = null;
  let pulseThrottle = 0;

  function setupAnalyser() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      audioCtx = new AC();
      const srcNode = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;
      srcNode.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
    } catch (_) {
      analyser = null;
    }
  }

  function tickEq(now) {
    if (audio.paused) {
      eqRaf = null;
      eqBars.forEach((b) => (b.style.height = "4px"));
      return;
    }
    eqRaf = requestAnimationFrame(tickEq);
    if (analyser && freqData) {
      analyser.getByteFrequencyData(freqData);
      let bassSum = 0;
      for (let i = 0; i < eqBars.length; i++) {
        const val = freqData[i * 2 + 1] || 0;
        if (i < 3) bassSum += val;
        const h = Math.max(4, Math.round((val / 255) * 23));
        eqBars[i].style.height = h + "px";
      }
      if (now - pulseThrottle > 120 && bassSum > 360) {
        pulseThrottle = now;
        window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: Math.min(1.1, bassSum / 650) } }));
      }
    } else {
      const t = now / 180;
      eqBars.forEach((b, i) => {
        const h = Math.round(6 + Math.abs(Math.sin(t + i * 0.85)) * 15);
        b.style.height = h + "px";
      });
    }
  }

  function syncUi() {
    const playing = !audio.paused;
    dock.classList.toggle("is-playing", playing);
    dock.setAttribute("aria-label", t("黑胶唱片机播放器", "Black Vinyl Turntable Player"));
    elMiniPlay.textContent = playing ? "❚❚" : "▶";
    elMiniPlay.title = t("播放 / 暂停", "Play / Pause");
    elPlayMain.textContent = playing ? t("❚❚ 抬针暂停", "❚❚ Lift Arm") : t("▶ 落针播放", "▶ Drop Needle");
    elMiniStatus.textContent = playing ? t("正在播放 · 33⅓ RPM", "Spinning · 33⅓ RPM") : `${TRACK.artist} · ${t("点击落针", "Click to play")}`;
    elCollapse.textContent = t("收起 ▾", "Hide ▾");
    elCollapse.title = t("收起唱片机", "Collapse turntable");
    elLoop.textContent = t("↻ 循环", "↻ Loop");
    elLoop.title = t("单曲循环", "Loop track");
    elMute.title = t("静音", "Mute");
    elRecord.title = t("点击黑胶播放 / 暂停", "Click vinyl to play / pause");
    elMiniDisc.title = t("展开黑胶唱片机", "Expand vinyl turntable");
    elMiniMeta.title = t("展开黑胶唱片机", "Expand vinyl turntable");
    elExpand.title = t("展开 / 收起黑胶唱片机", "Expand / collapse turntable");
    if (elComposer) elComposer.textContent = `${t("作曲:", "Composer:")} ${TRACK.composer}`;
    if (playing && !eqRaf) eqRaf = requestAnimationFrame(tickEq);
  }

  function togglePlay() {
    ensureAudioSrc();
    if (audio.paused) {
      setupAnalyser();
      audio
        .play()
        .then(() => {
          syncUi();
        })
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
  }

  elMiniPlay.addEventListener("click", (e) => {
    e.stopPropagation();
    togglePlay();
  });
  elPlayMain.addEventListener("click", togglePlay);
  elRecord.addEventListener("click", togglePlay);

  elMiniDisc.addEventListener("click", () => setExpanded());
  elMiniMeta.addEventListener("click", () => setExpanded());
  elExpand.addEventListener("click", () => setExpanded());
  elCollapse.addEventListener("click", () => setExpanded(false));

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

  audio.addEventListener("loadedmetadata", () => {
    elDur.textContent = fmtTime(audio.duration);
  });

  audio.addEventListener("timeupdate", () => {
    if (seeking || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    elCur.textContent = fmtTime(audio.currentTime);
    elSeek.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
    try {
      sessionStorage.setItem("cxesty_vinyl_t", String(Math.floor(audio.currentTime)));
    } catch (_) {}
  });

  audio.addEventListener("play", syncUi);
  audio.addEventListener("pause", syncUi);
  audio.addEventListener("ended", syncUi);
  window.addEventListener("cxesty:lang-change", syncUi);
  syncUi();

  // Close expanded deck on Esc
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && dock.classList.contains("expanded")) {
      setExpanded(false);
    }
  });

  // Expose API for terminal & Ctrl+K command palette
  window.CxestyVinyl = {
    toggle: togglePlay,
    play: () => {
      if (audio.paused) togglePlay();
    },
    pause: () => {
      if (!audio.paused) togglePlay();
    },
    expand: (v) => setExpanded(v),
    isPlaying: () => !audio.paused,
  };
})();
