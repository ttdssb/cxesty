/* ==========================================================================
   CXESTY ON TOP — Miu-3250 Unified All-In-One Companion Engine (v25)
   - Global persistent bottom-left pixel companion (#miu-dock) + mobile dock mutual exclusion
   - Pop-out SECTOR 3-250 Webcore Archive Terminal Modal (#miu-modal / mobile bottom sheet)
   - Reusable embedded terminal component (hero CH-250 / modal / /miu/ page)
   - Live HiDPI dual-channel oscilloscope (pauses when hidden/disconnected, touch-responsive)
   - Non-blocking 4TH WALL BREACH chromatic HUD (#miu-breach-hud)
   - /miu/ Dossier tabs, Gallery filter & dark-scoped Lightbox (#miu-lightbox + touch swipe)
   - 100% PJAX-safe, Bilingual 中 / EN, zero external CDNs, inert a11y
   ========================================================================== */
(function () {
  "use strict";

  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const rel = (p) => new URL(p || "", siteRoot).href;
  const isEn = () => Boolean(window.CxestyI18n && window.CxestyI18n.isEn());
  const t = (zh, en) => (isEn() ? en : zh);
  const isLatte = () => document.documentElement.getAttribute("data-mode") === "latte";

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window.__miuToastT);
    window.__miuToastT = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function isMiuRoute() {
    if (document.getElementById("miu-pod")) return true;
    return /\/miu\/?$/.test(location.pathname);
  }

  function navigateToCabin() {
    closeModal();
    const target = rel("miu/");
    if (window.CxestyRouter && typeof window.CxestyRouter.navigate === "function") {
      window.CxestyRouter.navigate(target);
    } else {
      location.href = target;
    }
  }

  /* ------------------------------------------------------------------------
     1. Psychological Wave Bands, Dialogue & Archive Search Index
     ------------------------------------------------------------------------ */
  const BANDS = {
    flat: {
      key: "flat",
      zh: "平线",
      en: "Flat",
      badgeZh: "FLATLINE · 平线",
      badgeEn: "FLATLINE · Flat",
      amp: 0.22,
      freq: 0.032,
      chaos: 0.05,
      dark: "#8bd5ca",
      light: "#179299",
      lineZh: "先凑活运转着呗，没招了。平线状态，低电量但没死机。",
      lineEn: "Running on flatline power for now. Low battery, still online.",
    },
    glitch: {
      key: "glitch",
      zh: "断频",
      en: "Glitch",
      badgeZh: "OVERCLOCK · 断频",
      badgeEn: "OVERCLOCK · Glitch",
      amp: 0.88,
      freq: 0.135,
      chaos: 0.42,
      dark: "#ff18b8",
      light: "#c4128d",
      lineZh: "信号断频 / 思维超频中——三分钟能把整套规则剥成公理，别递鸡汤。",
      lineEn: "Signal overclocked — dissecting rules into axioms in three minutes.",
    },
    dissoc: {
      key: "dissoc",
      zh: "解离",
      en: "Dissoc",
      badgeZh: "DEREAL · 解离",
      badgeEn: "DEREAL · Dissoc",
      amp: 0.48,
      freq: 0.07,
      chaos: 0.26,
      dark: "#c6a0f6",
      light: "#8839ef",
      lineZh: "This page can't load……像隔着一层冷毛玻璃看透明棋盘格。",
      lineEn: "This page can't load… watching the transparent checkerboard through frosted glass.",
    },
    breach: {
      key: "breach",
      zh: "第四面墙",
      en: "4th Wall",
      badgeZh: "4TH WALL · 破墙",
      badgeEn: "4TH WALL · Breach",
      amp: 0.68,
      freq: 0.095,
      chaos: 0.24,
      dark: "#f5c2e7",
      light: "#9e197a",
      lineZh: "……喂，屏幕外面那个。光标一直在我附近晃，是被我看见了吗？喵。",
      lineEn: "…Hey, viewer behind the glass. Your cursor is hovering near the cat. Meow.",
    },
  };
  const BAND_KEYS = ["flat", "glitch", "dissoc", "breach"];

  const PAT_LINES = [
    ["……面无表情地发出一声「喵」。", "…Delivers a completely deadpan 'meow'."],
    ["This page can't load… 骗你的，Sector 3-250 还在勉强运转。", "This page can't load… kidding. Sector 3-250 is still humming."],
    ["250 KB 的内存里，装得下整个扇区和一只像素猫。", "250 KB is just enough RAM for one whole sector and a pixel cat."],
    ["别问我今天开不开心，先凑活运转着呗。喵。", "Don't ask if I'm happy today—just keeping the loop running. Meow."],
    ["……喂，屏幕外那个。你的鼠标戳到小猫胡须了。", "…Hey, you outside the screen. Your pointer poked the kitty's whiskers."],
    ["认知看明白了，跟感受能跟上，本来就不是一回事。", "Understanding something intellectually and actually feeling fine are two different things."],
    ["白大褂口袋里的磁带还在转：Odiokasetto De Saisei (Side B)。", "Cassette in the lab coat pocket keeps spinning: Odiokasetto De Saisei (Side B)."],
    ["你以为我在卖萌？这只是防卫性「喵」，把空气拎轻半寸。", "Not trying to be cute—that's a defensive 'meow' to lighten the air half an inch."],
  ];

  const ARCHIVE_INDEX = [
    {
      keys: ["白大褂", "穿搭", "衣服", "领带", "裙", "袜", "鞋", "发卡", "outfit", "coat", "skirt", "tie", "hairpin"],
      zh: "【穿搭档案】大两码落肩 Oversize 实验室白大褂 (#EAEAF0，胸袋 NOPLAN + 红一格低电量徽章，侧袋半透明紫磁带机，左下摆撕裂出洋红/青色透明棋盘格) × 雾薰衣草紫衬衫 × 微松黑领带 (3-250 银夹) × 深炭黑高腰 JK 百褶裙 × 纯白堆叠中筒袜 × 黑白复古滑板鞋；右侧樱花粉 8-bit 像素猫发卡，左颊 3px 荧光洋红显存坏点。",
      en: "[Outfit DNA] Oversized white lab coat (#EAEAF0, NOPLAN & 1-bar battery pins, translucent purple cassette in pocket, torn magenta/cyan alpha checkerboard hem) × muted lavender shirt × loose black tie (3-250 silver clip) × dark charcoal pleated JK skirt × slouchy white crew socks × B&W skate sneakers; sakura-pink 8-bit cat hairpin + 3px magenta cheek pixel.",
    },
    {
      keys: ["猫", "小猫", "kitty", "cat", "meow", "喵"],
      zh: "【伴生体档案】8-bit 白色像素小猫 Catppuccin Kitty (/\\_/\\ ( o.o ))，不讲鸡汤、不说教，只安静跟着未寻，偶尔伸爪拍打前景光标。",
      en: "[Companion] 8-bit white pixel Catppuccin Kitty (/\\_/\\ ( o.o )) — zero lectures, quietly trails Miu and occasionally bats at the cursor.",
    },
    {
      keys: ["双相", "超频", "断频", "平线", "快感", "bipolar", "overclock", "flatline", "anhedonia"],
      zh: "【波段日志】超频期思维奔逸锋利；平线期陷入彻底的情感钝化与快感缺失；混合态下身体毫无余量，颅内却双声道高速互搏。",
      en: "[Wave Log] Overclock brings sharp racing thoughts; flatline drops into muted anhedonia; mixed state leaves the body drained while dual inner voices clash.",
    },
    {
      keys: ["解离", "现实解体", "棋盘格", "404", "透明", "毛玻璃", "dereal", "dissoc", "checker"],
      zh: "【解离记录】「就算把外面所有的因果都理顺了，我依然觉得『我站在这里』本身是错位的。」——这是透明图层棋盘格与 This page can't load 的心理根基。",
      en: "[Derealization] 'Even when all external logic aligns, my standing here still feels misaligned' — the root of the alpha checkerboard and 'This page can't load'.",
    },
    {
      keys: ["理智", "哲学", "虚无", "逻辑", "logic", "philosophy", "nihilism"],
      zh: "【防御机制】越刺痛越逃往三万英尺高空，三分钟把一切拆成哲学与虚无主义；可她最清楚：「想明白了，跟好受一点，根本不是一回事。」",
      en: "[Hyper-Intellectualization] Escapes to 30,000 feet of logic and nihilism in three minutes, yet admits: figuring it out and feeling better are never the same.",
    },
    {
      keys: ["第四面墙", "屏幕", "和解", "观者", "wall", "breach", "viewer"],
      zh: "【第四面墙】「……喂，屏幕外面那个。写我的时候，别急着强行塞『于是她与自己和解了』的收尾。还没走出来就是还没走出来。……算了，说太重了。喵。」",
      en: "[4th Wall] '…Hey, viewer. Don't force a neat \"and then she made peace with herself\" ending. Still suspended mid-air is what's actually happening. …Too heavy. Meow.'",
    },
    {
      keys: ["磁带", "音乐", "bgm", "tape", "odiokasetto", "rory", "vinyl"],
      zh: "【磁带循环】Odiokasetto De Saisei — Rory in early 20s (Side B)。点「📼 磁带底噪」可开 0-KB 太空舱白噪音，或直接点右下角黑胶唱片播放原曲。",
      en: "[Tape Loop] Odiokasetto De Saisei — Rory in early 20s (Side B). Toggle 📼 Tape Hum for 0-KB cabin noise or spin the bottom-right Vinyl Deck.",
    },
    {
      keys: ["250", "3-250", "noplan", "未寻", "miu", "sector", "扇区"],
      zh: "【坐标锁定】未寻 (Wèixún) / Miu-3250，驻留于 METAVERSE // CX-ORBITAL LAB // SECTOR 3-250，包体 250 KB，手点低像素 Q 版 (v4.1)。",
      en: "[Coordinates] Weixun / Miu-3250 · METAVERSE // CX-ORBITAL LAB // SECTOR 3-250 · 250 KB · Hand-Pixeled Chibi (v4.1).",
    },
  ];

  /* ------------------------------------------------------------------------
     2. Shared Persistent State
     ------------------------------------------------------------------------ */
  let savedBand = "flat";
  let savedPets = 0;
  let savedCollapsed = false;
  try {
    const b = localStorage.getItem("cxesty_miu_band");
    if (b && BANDS[b]) savedBand = b;
    const p = parseInt(localStorage.getItem("cxesty_miu_pets") || "0", 10);
    if (!Number.isNaN(p) && p >= 0) savedPets = p;
    savedCollapsed = localStorage.getItem("cxesty_miu_collapsed") === "1";
  } catch (_) {}

  const state = {
    band: savedBand,
    pets: savedPets,
    patIdx: 0,
    breach: false,
    collapsed: savedCollapsed,
    modalOpen: false,
    lbOpen: false,
    lbItems: [],
    lbIdx: 0,
    audioOn: false,
    px: 0.5,
    py: 0.5,
    clientX: 0,
    clientY: 0,
    lastX: 0,
    lastY: 0,
    energy: 0.24,
    tick: 0,
    bubbleTimer: null,
    prevFocus: null,
    lbPrevFocus: null,
  };

  const mountedTerminals = [];

  /* ------------------------------------------------------------------------
     3. Shared 0-KB Web Audio Space Cabin Tape Hum (auto-suspends when OFF)
     ------------------------------------------------------------------------ */
  let audioCtx = null;
  let noiseSrc = null;
  let humGain = null;
  let audioSuspendTimer = null;

  function syncAudioButtons() {
    const label = state.audioOn ? t("📼 磁带底噪: ON", "📼 Tape Hum: ON") : t("📼 磁带底噪", "📼 Tape Hum");
    mountedTerminals.forEach((term) => {
      if (!term.audioBtn) return;
      term.audioBtn.textContent = label;
      term.audioBtn.classList.toggle("active", state.audioOn);
      term.audioBtn.setAttribute("aria-pressed", state.audioOn ? "true" : "false");
    });
  }

  function toggleTapeAudio() {
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) {
          showToast(t("当前浏览器不支持 Web Audio", "Web Audio unavailable in this browser"));
          return;
        }
        audioCtx = new AC();
        const buf = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
        const ch = buf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < ch.length; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.03 * w) / 1.03;
          const crackle = Math.random() > 0.9992 ? (Math.random() - 0.5) * 0.4 : 0;
          ch[i] = last * 0.85 + crackle;
        }
        noiseSrc = audioCtx.createBufferSource();
        noiseSrc.buffer = buf;
        noiseSrc.loop = true;
        humGain = audioCtx.createGain();
        humGain.gain.value = 0.0001;
        noiseSrc.connect(humGain);
        humGain.connect(audioCtx.destination);
        noiseSrc.start();
      }
      state.audioOn = !state.audioOn;
      clearTimeout(audioSuspendTimer);
      if (state.audioOn) {
        if (audioCtx.state === "suspended") {
          audioCtx.resume().catch(() => {});
        }
        humGain.gain.setTargetAtTime(0.12, audioCtx.currentTime, 0.08);
      } else {
        humGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
        audioSuspendTimer = setTimeout(() => {
          if (!state.audioOn && audioCtx && audioCtx.state === "running") {
            audioCtx.suspend().catch(() => {});
          }
        }, 260);
      }
      syncAudioButtons();
      showToast(state.audioOn ? t("📼 已开启 0-KB 磁带太空舱底噪", "📼 0-KB Tape Cabin Hum ON") : t("📼 磁带底噪已关闭", "📼 Tape Cabin Hum OFF"));
    } catch (_) {
      showToast(t("音频初始化受浏览器策略限制", "Audio blocked by browser autoplay policy"));
    }
  }

  /* ------------------------------------------------------------------------
     4. Global Persistent Floating UI (#miu-dock, #miu-modal, #miu-breach-hud, #miu-lightbox)
     ------------------------------------------------------------------------ */
  let dockEl = null;
  let dockBubbleEl = null;
  let dockBubbleBandEl = null;
  let dockBubbleTextEl = null;
  let dockStageEl = null;
  let dockFxEl = null;

  let modalEl = null;
  let modalSlotEl = null;
  let modalCloseBtn = null;

  let breachEl = null;
  let breachXyEl = null;
  let breachCloseBtn = null;

  let lbEl = null;
  let lbImgEl = null;
  let lbTitleEl = null;
  let lbCapEl = null;
  let lbCounterEl = null;
  let lbCloseBtn = null;

  function ensureGlobalChrome() {
    // 4a. Bottom-left pixel companion dock (#miu-dock)
    if (!document.getElementById("miu-dock")) {
      dockEl = document.createElement("aside");
      dockEl.id = "miu-dock";
      dockEl.className = "miu-dock";
      dockEl.dataset.band = state.band;
      if (state.collapsed) dockEl.classList.add("is-collapsed");
      dockEl.setAttribute("aria-label", t("未寻 Miu-3250 常驻像素看板娘", "Miu-3250 Pixel Companion"));
      dockEl.innerHTML = `
        <div class="miu-dock-bubble" role="status" aria-live="polite">
          <div class="miu-dock-bubble-head"><span data-dock-band-lbl>SECTOR 3-250</span><span>250 KB</span></div>
          <div data-dock-bubble-txt></div>
        </div>
        <div class="miu-dock-expanded">
          <div class="miu-dock-stage" data-miu-pat role="button" tabindex="0">
            <div class="miu-dock-aura" aria-hidden="true"></div>
            <div class="miu-dock-fx" aria-hidden="true"></div>
            <img class="miu-pixel-art miu-dock-sprite" src="${rel("assets/img/miu/miu_sprite.png?v=41")}" alt="Miu-3250" width="92" height="128" loading="lazy">
          </div>
          <div class="miu-dock-bar">
            <button type="button" class="miu-dock-btn is-pat" data-miu-pat>♥<span data-miu-pet-count>${state.pets}</span></button>
            <button type="button" class="miu-dock-btn is-accent" data-open-miu-modal>📡 3-250</button>
            <button type="button" class="miu-dock-btn" data-miu-dock-collapse aria-label="Minimize">—</button>
          </div>
        </div>
        <div class="miu-dock-pill">
          <button type="button" class="miu-dock-pill-avatar" data-miu-pat>
            <img class="miu-pixel-art" src="${rel("assets/img/miu/miu_avatar.png?v=41")}" alt="Miu" width="30" height="30" loading="lazy">
          </button>
          <button type="button" class="miu-dock-pill-label" data-miu-dock-expand>🐾 Miu ♥<span data-miu-pet-count>${state.pets}</span></button>
          <button type="button" class="miu-dock-pill-btn" data-open-miu-modal aria-label="Open 3-250 Terminal">📡</button>
          <button type="button" class="miu-dock-pill-btn" data-miu-dock-expand aria-label="Expand">▲</button>
        </div>
      `;
      document.body.appendChild(dockEl);
    } else {
      dockEl = document.getElementById("miu-dock");
    }
    dockBubbleEl = dockEl.querySelector(".miu-dock-bubble");
    dockBubbleBandEl = dockEl.querySelector("[data-dock-band-lbl]");
    dockBubbleTextEl = dockEl.querySelector("[data-dock-bubble-txt]");
    dockStageEl = dockEl.querySelector(".miu-dock-stage");
    dockFxEl = dockEl.querySelector(".miu-dock-fx");

    // 4b. Global Pop-out SECTOR 3-250 Modal (#miu-modal)
    if (!document.getElementById("miu-modal")) {
      modalEl = document.createElement("div");
      modalEl.id = "miu-modal";
      modalEl.className = "miu-modal";
      modalEl.setAttribute("role", "dialog");
      modalEl.setAttribute("aria-modal", "true");
      modalEl.setAttribute("aria-hidden", "true");
      modalEl.inert = true;
      modalEl.innerHTML = `
        <div class="miu-modal-box">
          <div class="miu-modal-bar">
            <div class="miu-modal-title-wrap">
              <span class="brand-dots" aria-hidden="true"><span></span><span></span><span></span></span>
              <span class="miu-modal-title">SECTOR 3-250 // 未寻 MIU</span>
              <span class="miu-modal-flag">4TH WALL · 250 KB</span>
            </div>
            <button type="button" class="miu-modal-close" data-close-miu-modal>✕ [Esc]</button>
          </div>
          <div id="miu-modal-terminal-slot" class="miu-modal-slot"></div>
        </div>
      `;
      document.body.appendChild(modalEl);
    } else {
      modalEl = document.getElementById("miu-modal");
    }
    modalSlotEl = modalEl.querySelector("#miu-modal-terminal-slot");
    modalCloseBtn = modalEl.querySelector("[data-close-miu-modal]");

    // 4c. Non-blocking 4TH WALL BREACH HUD (#miu-breach-hud)
    if (!document.getElementById("miu-breach-hud")) {
      breachEl = document.createElement("div");
      breachEl.id = "miu-breach-hud";
      breachEl.className = "miu-breach-hud";
      breachEl.setAttribute("aria-hidden", "true");
      breachEl.innerHTML = `
        <div class="miu-breach-frame" aria-hidden="true"></div>
        <div class="miu-breach-scan" aria-hidden="true"></div>
        <div class="miu-breach-pill" role="status">
          <span class="miu-breach-tag">THIS PAGE CAN'T LOAD · 250 KB</span>
          <span class="miu-breach-xy" data-breach-xy>[0,0]</span>
          <button type="button" class="miu-breach-close" data-toggle-miu-breach>关闭 Esc</button>
        </div>
      `;
      document.body.appendChild(breachEl);
    } else {
      breachEl = document.getElementById("miu-breach-hud");
    }
    breachXyEl = breachEl.querySelector("[data-breach-xy]");
    breachCloseBtn = breachEl.querySelector(".miu-breach-close");

    // 4d. Dark-scoped Artwork Lightbox (#miu-lightbox)
    if (!document.getElementById("miu-lightbox")) {
      lbEl = document.createElement("div");
      lbEl.id = "miu-lightbox";
      lbEl.className = "miu-lightbox";
      lbEl.setAttribute("role", "dialog");
      lbEl.setAttribute("aria-modal", "true");
      lbEl.setAttribute("aria-hidden", "true");
      lbEl.inert = true;
      lbEl.innerHTML = `
        <div class="miu-lb-dialog">
          <div class="miu-lb-top">
            <span class="miu-lb-counter" data-lb-counter>1 / 6</span>
            <button type="button" class="miu-lb-close" data-close-miu-lb>✕ [Esc]</button>
          </div>
          <div class="miu-lb-stage">
            <button type="button" class="miu-lb-nav" data-lb-dir="-1" aria-label="Previous">←</button>
            <img class="miu-lb-img" data-lb-img src="" alt="">
            <button type="button" class="miu-lb-nav" data-lb-dir="1" aria-label="Next">→</button>
          </div>
          <div class="miu-lb-meta">
            <div class="miu-lb-title" data-lb-title></div>
            <div class="miu-lb-cap" data-lb-cap></div>
          </div>
        </div>
      `;
      document.body.appendChild(lbEl);
    } else {
      lbEl = document.getElementById("miu-lightbox");
    }
    lbImgEl = lbEl.querySelector("[data-lb-img]");
    lbTitleEl = lbEl.querySelector("[data-lb-title]");
    lbCapEl = lbEl.querySelector("[data-lb-cap]");
    lbCounterEl = lbEl.querySelector("[data-lb-counter]");
    lbCloseBtn = lbEl.querySelector("[data-close-miu-lb]");

    if (lbEl && !lbEl.dataset.swipeBound) {
      lbEl.dataset.swipeBound = "1";
      let touchStartX = 0;
      let touchStartY = 0;
      let touchActive = false;
      lbEl.addEventListener(
        "touchstart",
        (e) => {
          if (!state.lbOpen || !e.touches || e.touches.length !== 1) {
            touchActive = false;
            return;
          }
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
          touchActive = true;
        },
        { passive: true }
      );
      lbEl.addEventListener(
        "touchend",
        (e) => {
          if (!state.lbOpen || !touchActive || !e.changedTouches || !e.changedTouches.length) return;
          touchActive = false;
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;
          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            stepLightbox(dx < 0 ? 1 : -1);
          }
        },
        { passive: true }
      );
      lbEl.addEventListener(
        "touchcancel",
        () => {
          touchActive = false;
        },
        { passive: true }
      );
    }
  }

  /* ------------------------------------------------------------------------
     5. Band Sync, Patting, Speech Bubble & Breach Controls
     ------------------------------------------------------------------------ */
  function getBand() {
    return state.band;
  }

  function showDockBubble(text, ms) {
    if (!dockBubbleEl || !dockBubbleTextEl) return;
    const b = BANDS[state.band];
    if (dockBubbleBandEl) {
      dockBubbleBandEl.textContent = `SECTOR 3-250 · ${isEn() ? b.en : b.zh}`;
    }
    dockBubbleTextEl.textContent = text;
    dockBubbleEl.classList.add("is-visible");
    clearTimeout(state.bubbleTimer);
    state.bubbleTimer = setTimeout(() => {
      dockBubbleEl.classList.remove("is-visible");
    }, ms || 4800);
  }

  function spawnDockSparks() {
    if (!dockFxEl) return;
    const glyphs = ["♥", "✦", "▪", isEn() ? "meow" : "喵"];
    const cols = ["#f5c2e7", "#ff18b8", "#00f0ff", "#c6a0f6", "#8bd5ca"];
    for (let i = 0; i < 5; i++) {
      const sp = document.createElement("span");
      sp.className = "miu-spark";
      sp.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      sp.style.left = `${20 + Math.random() * 64}%`;
      sp.style.top = `${16 + Math.random() * 44}%`;
      sp.style.color = cols[Math.floor(Math.random() * cols.length)];
      sp.style.setProperty("--dx", `${((Math.random() - 0.5) * 40).toFixed(1)}px`);
      dockFxEl.appendChild(sp);
      setTimeout(() => sp.remove(), 880);
    }
  }

  function syncPetCounts() {
    document.querySelectorAll("[data-miu-pet-count]").forEach((el) => {
      el.textContent = String(state.pets);
    });
  }

  function patMiu(customZh, customEn) {
    state.pets += 1;
    try {
      localStorage.setItem("cxesty_miu_pets", String(state.pets));
    } catch (_) {}
    syncPetCounts();
    state.energy = Math.min(1.4, state.energy + 0.55);

    if (dockStageEl) {
      dockStageEl.classList.remove("is-boop");
      void dockStageEl.offsetWidth;
      dockStageEl.classList.add("is-boop");
      setTimeout(() => dockStageEl.classList.remove("is-boop"), 220);
    }
    spawnDockSparks();

    const pair = PAT_LINES[state.patIdx % PAT_LINES.length];
    state.patIdx += 1;
    const msg = customZh ? t(customZh, customEn || customZh) : t(pair[0], pair[1]);
    showDockBubble(msg, 4600);

    const podSpeech = document.getElementById("miu-pod-speech");
    if (podSpeech) podSpeech.textContent = msg;

    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.78 } }));
    return msg;
  }

  function setBand(nextBand, announce) {
    const key = BANDS[nextBand] ? nextBand : "flat";
    state.band = key;
    try {
      localStorage.setItem("cxesty_miu_band", key);
    } catch (_) {}

    const b = BANDS[key];
    const col = isLatte() ? b.light : b.dark;

    if (dockEl) dockEl.dataset.band = key;
    const pod = document.getElementById("miu-pod");
    if (pod) pod.dataset.band = key;

    const showcaseBand = document.getElementById("miu-showcase-band");
    if (showcaseBand) {
      showcaseBand.textContent = isEn() ? b.badgeEn : b.badgeZh;
      showcaseBand.style.color = col;
      showcaseBand.style.borderColor = col;
    }

    document.querySelectorAll("[data-miu-band]").forEach((btn) => {
      const active = btn.getAttribute("data-miu-band") === key;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    document.querySelectorAll(".miu-band-card[data-band-card]").forEach((card) => {
      card.classList.toggle("is-active", card.getAttribute("data-band-card") === key);
    });

    state.energy = Math.min(1.3, state.energy + 0.42);
    if (reducedMotion) renderVisibleOscStatic();
    if (announce) {
      const line = isEn() ? b.lineEn : b.lineZh;
      showDockBubble(line, 4400);
      const podSpeech = document.getElementById("miu-pod-speech");
      if (podSpeech) podSpeech.textContent = line;
      if (key === "breach" && window.CxestySpace && window.CxestySpace.triggerMiuGlitch) {
        window.CxestySpace.triggerMiuGlitch();
      }
      window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.65 } }));
    }
    return key;
  }

  function toggleBreach(force) {
    const next = typeof force === "boolean" ? force : !state.breach;
    state.breach = next;
    document.documentElement.classList.toggle("miu-breach-on", next);
    if (breachEl) {
      breachEl.classList.toggle("active", next);
      breachEl.setAttribute("aria-hidden", next ? "false" : "true");
    }
    if (next) {
      setBand("breach", false);
      if (window.CxestySpace && window.CxestySpace.triggerMiuGlitch) {
        window.CxestySpace.triggerMiuGlitch();
      }
      window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 1.0 } }));
      showToast(t("⚡ 第四面墙故障波已开启 · 点顶部胶囊或按 Esc 关闭", "⚡ 4th-Wall Breach ON · Click pill or Esc to close"));
    } else {
      showToast(t("✦ 已关闭第四面墙故障波", "✦ 4th-Wall Breach closed"));
    }
    return next;
  }

  /* ------------------------------------------------------------------------
     6. Reusable Terminal Component: mountTerminal(hostEl, variant)
        variant: "hero" | "modal" | "page"
     ------------------------------------------------------------------------ */
  const KNOWN_CMDS = [
    "help",
    "whoami",
    "who is you",
    "lore",
    "outfit",
    "tape",
    "meow",
    "phase",
    "wall",
    "breach",
    "drift",
    "peek",
    "ch01",
    "cabin",
    "clear",
  ];

  function appendTermLog(term, text, cls) {
    if (!term || !term.logEl) return;
    const div = document.createElement("div");
    div.className = `miu-log-line ${cls || "is-txt"}`;
    div.textContent = text;
    term.logEl.appendChild(div);
    term.logEl.scrollTop = term.logEl.scrollHeight;
  }

  function searchArchive(query) {
    const low = query.toLowerCase();
    const out = [];
    for (let i = 0; i < ARCHIVE_INDEX.length; i++) {
      const entry = ARCHIVE_INDEX[i];
      if (entry.keys.some((k) => low.includes(k))) {
        out.push(isEn() ? entry.en : entry.zh);
      }
    }
    return out;
  }

  function runTerminalCmd(term, raw) {
    const cmd = String(raw || "").trim();
    if (!cmd) return;
    const q = cmd.toLowerCase();

    appendTermLog(term, `miu@sector-3-250:~$ ${cmd}`, "is-cmd");
    term.history.push(cmd);
    term.histIdx = term.history.length;

    if (q === "clear") {
      term.logEl.innerHTML = "";
      return;
    }
    if (q === "help" || q === "?") {
      appendTermLog(
        term,
        t(
          "可用指令: whoami | who is you | lore | outfit | tape | meow | phase | wall | breach | drift | peek | ch01 | cabin | clear\n也可输入任意中文/英文关键词检索扇区档案（如 白大褂 / 猫 / 解离 / 虚无）。",
          "Commands: whoami | who is you | lore | outfit | tape | meow | phase | wall | breach | drift | peek | ch01 | cabin | clear\nOr enter any keyword to search Sector 3-250 archives."
        ),
        "is-sys"
      );
      return;
    }
    if (q === "whoami") {
      appendTermLog(
        term,
        t(
          "未寻 (Wèixún) / Miu-3250 — 驻留于 CX-ORBITAL SECTOR 3-250 的低电量二次元观测者。\n包体 250 KB · 外观定稿：手点低像素 Q 版 (v4.1) · 伴生体：8-bit Catppuccin Kitty。",
          "Weixun / Miu-3250 — low-battery anime metaverse observer stationed in CX-ORBITAL SECTOR 3-250.\nFootprint: 250 KB · Hand-Pixeled Chibi (v4.1) · Companion: 8-bit Catppuccin Kitty."
        )
      );
      return;
    }
    if (q.includes("who is you") || q.includes("我是谁")) {
      setBand("glitch", false);
      appendTermLog(
        term,
        t(
          "扔掉固有的人生标准答案之后，暂时答不出 'who is you?' 很正常。\n认知看明白了，跟感受能跟上，本来就不是一回事——不算虚伪。",
          "After tossing out preset life answers, not knowing 'who is you?' is completely normal.\nUnderstanding something intellectually and feeling okay about it are never the same."
        ),
        "is-err"
      );
      return;
    }
    if (q === "lore") {
      appendTermLog(
        term,
        t(
          "【SECTOR 3-250 档案】\n1. 双相极性：超频期思维奔逸锋利，坍塌时坠入死水平线，混合态下颅内双声道互搏。\n2. 快感缺失：快乐像高配机型的付费插件，平日靠硬撑维持表面运转。\n3. 现实解体：世界常像加载失败的贴图 (This page can't load)，连自己站在这里也显得错位。\n4. 过度理智化与防卫性「喵」：三分钟把一切拆成哲学和虚无主义，话说太重时用面无表情的一声「喵」拎轻空气。",
          "[SECTOR 3-250 Lore]\n1. Bipolar cycling: sharp overclocked thoughts vs. dead flatline vs. draining mixed state.\n2. Anhedonia: joy feels like a paid plugin on higher-tier hardware.\n3. Derealization: the world flickers like a failed texture ('This page can't load').\n4. Hyper-intellectualization & defensive 'meow': dissects pain into philosophy, then drops a deadpan 'meow' when the air gets too heavy."
        )
      );
      return;
    }
    if (q === "outfit") {
      appendTermLog(term, isEn() ? ARCHIVE_INDEX[0].en : ARCHIVE_INDEX[0].zh);
      return;
    }
    if (q === "tape") {
      appendTermLog(
        term,
        t(
          "▶ 正在循环：Odiokasetto De Saisei — Rory in early 20s (Side B)\n点右上角「📼 磁带底噪」可开 0-KB 太空舱白噪音，或直接点右下角黑胶唱片播放原曲。",
          "▶ Looping: Odiokasetto De Saisei — Rory in early 20s (Side B)\nClick '📼 Tape Hum' for 0-KB cabin noise, or spin the bottom-right Vinyl Deck."
        ),
        "is-sys"
      );
      return;
    }
    if (q === "meow" || q === "喵") {
      patMiu("……面无表情地发出一声「喵」。", "…Delivers a deadpan 'meow'.");
      appendTermLog(
        term,
        t(`面无表情地发出一声「喵」。(/\\_/\\ ♥${state.pets})`, `Deadpan 'meow'. (/\\_/\\ ♥${state.pets})`),
        "is-sys"
      );
      return;
    }
    if (q === "phase" || q === "band") {
      const next = BAND_KEYS[(BAND_KEYS.indexOf(state.band) + 1) % BAND_KEYS.length];
      setBand(next, false);
      appendTermLog(
        term,
        t(`已切换波段 -> ${BANDS[next].badgeZh}`, `Switched wave band -> ${BANDS[next].badgeEn}`),
        "is-sys"
      );
      return;
    }
    if (q === "wall" || q === "4th-wall") {
      setBand("breach", false);
      appendTermLog(
        term,
        t(
          "……喂，屏幕外面那个。写我的时候，别急着在最后一段强行塞「于是她与自己和解了」的狗屁收尾。还没走出来就是还没走出来。……算了，说太重了。喵。",
          "…Hey, viewer behind the glass. Don't tack on a neat 'and then she made peace with herself' ending. Still suspended mid-air is what's real right now. …Too heavy. Meow."
        )
      );
      return;
    }
    if (q === "breach") {
      const on = toggleBreach();
      appendTermLog(
        term,
        on ? t("⚡ 4TH WALL BREACH 已激活。", "⚡ 4TH WALL BREACH activated.") : t("✦ 4TH WALL BREACH 已关闭。", "✦ 4TH WALL BREACH deactivated."),
        "is-err"
      );
      return;
    }
    if (q === "drift" || q === "peek") {
      if (window.CxestySpace && window.CxestySpace.setMiuMode) {
        window.CxestySpace.setMiuMode(q);
        appendTermLog(
          term,
          q === "drift"
            ? t("🛸 太空舱窗外未寻已切换为：零重力漂浮 (drift)", "🛸 Space Cabin Miu set to: zero-G drift")
            : t("🐾 太空舱窗外未寻已切换为：贴窗偷看 (peek)", "🐾 Space Cabin Miu set to: window peek"),
          "is-sys"
        );
      } else {
        appendTermLog(term, t("太空舱渲染层尚未就绪。", "Space Cabin renderer unavailable."), "is-err");
      }
      return;
    }
    if (q === "ch01") {
      if (term.variant === "hero") {
        switchHeroChannel("cxesty");
      } else {
        appendTermLog(term, t("CH-01 主终端位于首页 Hero 区域。", "CH-01 main shell lives in the homepage Hero."), "is-sys");
      }
      return;
    }
    if (q === "cabin" || q === "shrine") {
      appendTermLog(term, t("🏛️ 正在无刷新跳转至 /miu/ 专属舱室...", "🏛️ Navigating to /miu/ cabin via PJAX..."), "is-sys");
      navigateToCabin();
      return;
    }

    const hits = searchArchive(cmd);
    if (hits.length > 0) {
      appendTermLog(
        term,
        t(`检索「${cmd}」命中 ${hits.length} 条记录：\n`, `Found ${hits.length} archive hit(s) for "${cmd}":\n`) + hits.join("\n\n")
      );
    } else {
      setBand("dissoc", false);
      appendTermLog(
        term,
        t(
          `检索「${cmd}」失败 -> This page can't load (SECTOR 3-250)。但这句话已经折成像素纸鹤存进 250 KB 缓存了。`,
          `Query "${cmd}" failed -> This page can't load (SECTOR 3-250). Folded into a pixel paper crane in 250 KB cache.`
        ),
        "is-err"
      );
    }
  }

  function updateTerminalI18n(term) {
    if (!term || !term.hostEl.isConnected) return;
    if (term.titleEl) term.titleEl.textContent = isEn() ? "SECTOR 3-250 // MIU-3250" : "SECTOR 3-250 // 未寻 MIU";
    if (term.subEl) term.subEl.textContent = isEn() ? "This page can't load · 250 KB" : "This page can't load · 250 KB";
    if (term.cabinBtn) term.cabinBtn.textContent = t("🏛️ 进入 /miu/ 舱室 →", "🏛️ Enter /miu/ Cabin →");
    if (term.inputEl) {
      term.inputEl.placeholder = t(
        "输入 help / whoami / lore / outfit / tape / meow 或任意关键词...",
        "Type help / whoami / lore / outfit / tape / meow or search..."
      );
    }
    term.bandBtns.forEach((btn) => {
      const b = BANDS[btn.dataset.miuBand];
      if (b) btn.textContent = isEn() ? b.en : b.zh;
    });
    syncAudioButtons();
  }

  function mountTerminal(hostEl, variant) {
    if (!hostEl) return null;
    const existing = mountedTerminals.find((item) => item.hostEl === hostEl);
    if (existing) {
      updateTerminalI18n(existing);
      return existing;
    }

    const showCabinLink = variant === "hero" || variant === "modal";
    const chipList =
      variant === "hero"
        ? ["whoami", "who is you", "lore", "outfit", "tape", "meow", "breach", "ch01", "help"]
        : ["help", "whoami", "who is you", "lore", "outfit", "tape", "meow", "wall", "breach", "drift", "peek", "clear"];

    const box = document.createElement("div");
    box.className = "miu-term-box";
    box.dataset.variant = variant;
    box.innerHTML = `
      <div class="miu-term-head">
        <div class="miu-term-id">
          <img class="miu-pixel-art miu-term-avatar" src="${rel("assets/img/miu/miu_avatar.png?v=41")}" alt="Miu-3250" width="34" height="34" data-miu-pat>
          <div>
            <div class="miu-term-title">SECTOR 3-250 // 未寻 MIU</div>
            <div class="miu-term-sub">This page can't load · 250 KB</div>
          </div>
        </div>
        <div class="miu-term-head-actions">
          <button type="button" class="miu-term-btn" data-miu-tape-audio>📼 磁带底噪</button>
          ${showCabinLink ? '<button type="button" class="miu-term-btn is-cabin" data-miu-go-cabin>🏛️ 进入 /miu/ 舱室 →</button>' : ""}
        </div>
      </div>
      <div class="miu-term-bands" role="group" aria-label="Wave bands">
        <button type="button" class="miu-band-btn" data-miu-band="flat">平线</button>
        <button type="button" class="miu-band-btn" data-miu-band="glitch">断频</button>
        <button type="button" class="miu-band-btn" data-miu-band="dissoc">解离</button>
        <button type="button" class="miu-band-btn" data-miu-band="breach">第四面墙</button>
      </div>
      <div class="miu-term-osc-wrap">
        <div class="miu-term-osc-meta">
          <span>CH-1: VIEWER DETECTED // CH-2: CURSOR TRACKING</span>
          <span class="miu-term-osc-clock" data-miu-osc-clock>--:--:--</span>
        </div>
        <canvas class="miu-term-osc" width="320" height="54" aria-hidden="true"></canvas>
      </div>
      <div class="miu-term-log" aria-live="polite"></div>
      <div class="miu-term-chips">${chipList.map((c) => `<button type="button" class="miu-term-chip" data-local-cmd="${c}">${c}</button>`).join("")}</div>
      <form class="miu-term-form">
        <span class="miu-term-prompt">miu@sector-3-250:~$</span>
        <input class="miu-term-input" type="text" autocomplete="off" spellcheck="false" aria-label="Miu terminal command">
        <button type="submit" class="miu-term-run">RUN</button>
      </form>
    `;

    hostEl.innerHTML = "";
    hostEl.appendChild(box);

    const canvas = box.querySelector(".miu-term-osc");
    const onOscPointer = (e) => {
      modulateOscFromPoint(e.clientX, e.clientY, canvas.getBoundingClientRect());
    };
    const onOscTouch = (e) => {
      if (!e.touches || !e.touches.length) return;
      const pt = e.touches[0];
      modulateOscFromPoint(pt.clientX, pt.clientY, canvas.getBoundingClientRect());
    };
    canvas.addEventListener("pointerdown", onOscPointer, { passive: true });
    canvas.addEventListener("pointermove", onOscPointer, { passive: true });
    canvas.addEventListener("touchstart", onOscTouch, { passive: true });
    canvas.addEventListener("touchmove", onOscTouch, { passive: true });

    const term = {
      hostEl,
      variant,
      box,
      canvas,
      ctx: canvas.getContext("2d"),
      clockEl: box.querySelector("[data-miu-osc-clock]"),
      logEl: box.querySelector(".miu-term-log"),
      inputEl: box.querySelector(".miu-term-input"),
      audioBtn: box.querySelector("[data-miu-tape-audio]"),
      cabinBtn: box.querySelector("[data-miu-go-cabin]"),
      titleEl: box.querySelector(".miu-term-title"),
      subEl: box.querySelector(".miu-term-sub"),
      bandBtns: Array.from(box.querySelectorAll("[data-miu-band]")),
      history: [],
      histIdx: 0,
      cw: 320,
      ch: 54,
      isIntersecting: typeof IntersectionObserver !== "function",
    };

    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      term.cw = Math.max(200, Math.floor(rect.width));
      term.ch = Math.max(40, Math.floor(rect.height));
    }
    observeOscCanvas(term);

    box.querySelector(".miu-term-form").addEventListener("submit", (e) => {
      e.preventDefault();
      runTerminalCmd(term, term.inputEl.value);
      term.inputEl.value = "";
    });

    term.inputEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") {
        if (term.histIdx > 0) {
          term.histIdx -= 1;
          term.inputEl.value = term.history[term.histIdx];
          e.preventDefault();
        }
      } else if (e.key === "ArrowDown") {
        if (term.histIdx < term.history.length - 1) {
          term.histIdx += 1;
          term.inputEl.value = term.history[term.histIdx];
        } else {
          term.histIdx = term.history.length;
          term.inputEl.value = "";
        }
        e.preventDefault();
      } else if (e.key === "Tab") {
        const val = term.inputEl.value.trim().toLowerCase();
        if (val) {
          const hit = KNOWN_CMDS.find((c) => c.startsWith(val));
          if (hit) {
            e.preventDefault();
            term.inputEl.value = hit;
          }
        }
      }
    });

    box.querySelectorAll("[data-local-cmd]").forEach((btn) => {
      btn.addEventListener("click", () => runTerminalCmd(term, btn.dataset.localCmd));
    });

    if (term.audioBtn) {
      term.audioBtn.addEventListener("click", toggleTapeAudio);
    }
    if (term.cabinBtn) {
      term.cabinBtn.addEventListener("click", navigateToCabin);
    }

    appendTermLog(term, "BOOT // SECTOR 3-250 ARCHIVE TERMINAL READY (v4.1 · 250 KB)", "is-sys");
    appendTermLog(
      term,
      t(
        "This page can't load — 试试敲 help / whoami / who is you / lore / outfit / tape / meow，或输入任意词检索。",
        "This page can't load — try help / whoami / who is you / lore / outfit / tape / meow, or search any keyword."
      )
    );

    mountedTerminals.push(term);
    updateTerminalI18n(term);
    setBand(state.band, false);
    updateOscClocks();
    syncOscLoop();
    return term;
  }

  /* ------------------------------------------------------------------------
     7. Modal, Hero Channel Switcher & Lightbox Controls
     ------------------------------------------------------------------------ */
  const GALLERY_EN = {
    "v3_5_master_anchor.webp": {
      title: "v3.5 Master Anchor · Official Full-Body Design",
      cap: "Locks in her soft rounded face, sculpted triple-jagged M-shaped bangs, sakura-pink 8-bit pixel cat hairpin, magenta VRAM bad-pixel mark on the left cheek, and the oversized white lab coat × muted lavender shirt × loose black tie outfit anchor.",
    },
    "01_key_visual.webp": {
      title: "01 Key Visual · SECTOR 3-250 Orbital Poster",
      cap: "Deep-space Catppuccin Macchiato cabin lighting, torn alpha-checkerboard glitch edges, and companion framing with the 8-bit white pixel Catppuccin Kitty.",
    },
    "02_character_sheet.webp": {
      title: "02 Character Sheet · Full Turnaround & Outfit Breakdown",
      cap: "Complete front/side/back proportions: drop-shoulder lab coat with glitch-torn hem, NOPLAN & low-battery pins, translucent purple cassette player in the side pocket, and high-waisted charcoal JK pleated skirt.",
    },
    "v4_chibi_main_sheet.webp": {
      title: "v4.0 Chibi Main Sheet · Multi-View Chibi Turnaround",
      cap: "Compact multi-angle chibi turnaround designed as the station's lightweight visual anchor, preserving the triple-peak bangs, lab coat over lavender shirt & black tie, slouchy white socks, and B&W skate sneakers.",
    },
    "03_expressions_chibi.webp": {
      title: "03 Expressions & Chibi · Emotion Variants & Sketches",
      cap: "Micro-expression sheets spanning flatline deadpan eyes, overclocked razor focus, derealized blank stares, and the defensive 'meow', paired with playful pixel-kitty poses.",
    },
    "v4_handdrawn_pixel_4styles.webp": {
      title: "v4.1 Hand-Pixeled 4-Styles · Low-Res Pixel Exploration",
      cap: "Side-by-side study of four hand-pixeled brushwork, grid density, and shading approaches, culminating in the final v4.1 low-res pixel sprite used in the specimen pod and floating companion.",
    },
  };

  function getGalleryEnEntry(src) {
    if (!src) return null;
    const base = String(src).split("?")[0].split("/").pop();
    return (base && GALLERY_EN[base]) || null;
  }

  function syncOverlayLock() {
    document.documentElement.classList.toggle("miu-overlay-open", Boolean(state.modalOpen || state.lbOpen));
  }

  function openModal(autoCmd) {
    ensureGlobalChrome();
    if (window.innerWidth <= 680 && dockEl) {
      dockEl.classList.remove("force-expand");
      if (dockBubbleEl) dockBubbleEl.classList.remove("is-visible");
    }
    const term = mountTerminal(modalSlotEl, "modal");
    state.prevFocus = document.activeElement;
    state.modalOpen = true;
    modalEl.inert = false;
    modalEl.setAttribute("aria-hidden", "false");
    modalEl.classList.add("open");
    syncOverlayLock();
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }
    if (autoCmd && term) runTerminalCmd(term, autoCmd);
    syncOscLoop();
    setTimeout(() => {
      if (window.innerWidth > 680 && term && term.inputEl) {
        term.inputEl.focus();
      } else if (modalCloseBtn) {
        modalCloseBtn.focus({ preventScroll: true });
      }
    }, 50);
  }

  function closeModal() {
    if (!modalEl || !state.modalOpen) return;
    state.modalOpen = false;
    modalEl.classList.remove("open");
    modalEl.setAttribute("aria-hidden", "true");
    modalEl.inert = true;
    syncOverlayLock();
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }
    syncOscLoop();
    if (state.prevFocus && typeof state.prevFocus.focus === "function" && document.contains(state.prevFocus)) {
      try {
        state.prevFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    state.prevFocus = null;
  }

  function switchHeroChannel(ch, scrollToHero) {
    const target = ch === "miu" ? "miu" : "cxesty";
    const paneCx = document.getElementById("hero-ch-cxesty");
    const paneMiu = document.getElementById("hero-ch-miu");
    if (!paneCx || !paneMiu) {
      if (target === "miu") openModal();
      return false;
    }

    document.querySelectorAll(".term-ch-tab[data-term-ch]").forEach((tab) => {
      const active = tab.getAttribute("data-term-ch") === target;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    paneCx.classList.toggle("active", target === "cxesty");
    paneCx.hidden = target !== "cxesty";
    paneMiu.classList.toggle("active", target === "miu");
    paneMiu.hidden = target !== "miu";

    if (target === "miu") {
      const slot = document.getElementById("hero-miu-term-slot");
      const term = mountTerminal(slot, "hero");
      if (scrollToHero) {
        const win = paneMiu.closest(".terminal-window");
        if (win) win.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      if (window.innerWidth > 680 && term && term.inputEl) {
        setTimeout(() => term.inputEl.focus({ preventScroll: true }), 80);
      }
    } else if (window.innerWidth > 680) {
      const cxInput = document.getElementById("term-input");
      if (cxInput) cxInput.focus({ preventScroll: true });
    }
    syncOscLoop();
    return true;
  }

  function renderLightbox() {
    if (!lbEl || !state.lbItems.length) return;
    const item = state.lbItems[state.lbIdx];
    const card = item.cardEl;
    const liveTitle = card && card.dataset ? card.dataset.artTitle : "";
    const liveCap = card && card.dataset ? card.dataset.artCap : "";
    const title = isEn() ? item.titleEn || liveTitle || item.fallbackTitle : liveTitle || item.fallbackTitle;
    const cap = isEn() ? item.capEn || liveCap || item.fallbackCap : liveCap || item.fallbackCap;
    lbImgEl.src = item.src;
    lbImgEl.alt = title;
    lbTitleEl.textContent = title;
    lbCapEl.textContent = cap;
    lbCounterEl.textContent = `${state.lbIdx + 1} / ${state.lbItems.length}`;
  }

  function openLightbox(cardEl) {
    ensureGlobalChrome();
    const cards = Array.from(document.querySelectorAll(".miu-art-card")).filter((c) => !c.hidden);
    if (!cards.length) return;
    state.lbItems = cards.map((c) => {
      const img = c.querySelector("img");
      const src = c.dataset.artSrc || (img ? img.src : "");
      const enEntry = getGalleryEnEntry(src);
      const fallbackTitle = c.dataset.artTitle || (img ? img.alt : "Artwork");
      const fallbackCap = c.dataset.artCap || "";
      return {
        cardEl: c,
        src,
        fallbackTitle,
        fallbackCap,
        titleEn: (enEntry && enEntry.title) || "",
        capEn: (enEntry && enEntry.cap) || "",
      };
    });
    state.lbIdx = Math.max(0, cards.indexOf(cardEl));
    state.lbPrevFocus = document.activeElement;
    state.lbOpen = true;
    renderLightbox();
    lbEl.inert = false;
    lbEl.setAttribute("aria-hidden", "false");
    lbEl.classList.add("open");
    syncOverlayLock();
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }
    syncOscLoop();
    if (lbCloseBtn) lbCloseBtn.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lbEl || !state.lbOpen) return;
    state.lbOpen = false;
    lbEl.classList.remove("open");
    lbEl.setAttribute("aria-hidden", "true");
    lbEl.inert = true;
    syncOverlayLock();
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }
    syncOscLoop();
    if (state.lbPrevFocus && typeof state.lbPrevFocus.focus === "function" && document.contains(state.lbPrevFocus)) {
      try {
        state.lbPrevFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    state.lbPrevFocus = null;
  }

  function stepLightbox(dir) {
    if (!state.lbOpen || !state.lbItems.length) return;
    state.lbIdx = (state.lbIdx + dir + state.lbItems.length) % state.lbItems.length;
    renderLightbox();
  }

  /* ------------------------------------------------------------------------
     8. Live UTC+8 Clock & On-Demand HiDPI Dual-Channel Oscilloscope
        (IntersectionObserver + ResizeObserver — 0 idle rAF & 0 per-frame layout reads!)
     ------------------------------------------------------------------------ */
  const reducedMotionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = reducedMotionMq.matches;
  const canvasToTerm = new WeakMap();

  const oscResizeObs =
    typeof ResizeObserver === "function"
      ? new ResizeObserver((entries) => {
          for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            const term = canvasToTerm.get(entry.target);
            if (!term) continue;
            const cr = entry.contentRect;
            if (cr && cr.width > 0 && cr.height > 0) {
              term.cw = Math.max(200, Math.floor(cr.width));
              term.ch = Math.max(40, Math.floor(cr.height));
              if (reducedMotion && isTermVisible(term) && !isOscOccluded()) {
                drawOsc(term);
              }
            }
          }
        })
      : null;

  const oscInterObs =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(
          (entries) => {
            let changed = false;
            for (let i = 0; i < entries.length; i++) {
              const entry = entries[i];
              const term = canvasToTerm.get(entry.target);
              if (!term) continue;
              const nextVis = Boolean(entry.isIntersecting);
              if (term.isIntersecting !== nextVis) {
                term.isIntersecting = nextVis;
                changed = true;
              }
            }
            if (changed) syncOscLoop();
          },
          { threshold: 0.01 }
        )
      : null;

  function observeOscCanvas(term) {
    if (!term || !term.canvas) return;
    canvasToTerm.set(term.canvas, term);
    if (oscResizeObs) oscResizeObs.observe(term.canvas);
    if (oscInterObs) oscInterObs.observe(term.canvas);
  }

  function unobserveOscCanvas(term) {
    if (!term || !term.canvas) return;
    if (oscResizeObs) oscResizeObs.unobserve(term.canvas);
    if (oscInterObs) oscInterObs.unobserve(term.canvas);
  }

  function pruneDisconnectedTerminals() {
    for (let i = mountedTerminals.length - 1; i >= 0; i--) {
      const term = mountedTerminals[i];
      if (!term.hostEl.isConnected) {
        unobserveOscCanvas(term);
        mountedTerminals.splice(i, 1);
      }
    }
  }

  function isTermVisible(term) {
    if (!term || !term.hostEl.isConnected) return false;
    if (term.variant === "modal") return state.modalOpen;
    if (term.variant === "hero") {
      const pane = document.getElementById("hero-ch-miu");
      if (!pane || pane.hidden) return false;
    }
    return term.isIntersecting;
  }

  function isOscOccluded() {
    if (document.hidden) return true;
    if (state.lbOpen) return true;
    if (window.CxestyCore && typeof window.CxestyCore.isFullscreenOpaqueOpen === "function") {
      if (window.CxestyCore.isFullscreenOpaqueOpen()) return true;
    } else if (
      document.querySelector(
        ".egg-bsod, #cxesty-boot.open, #ny-egg-overlay.open, #vinyl-screensaver.open, #lab-overlay.open, #arcade-overlay.open, #pro-overlay.open, #shadow-overlay.open"
      )
    ) {
      return true;
    }
    return false;
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  let oscClockTimer = null;
  function updateOscClocks() {
    pruneDisconnectedTerminals();
    if (!mountedTerminals.length) return;
    const now = new Date();
    const bj = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 8 * 3600000);
    const str = `${pad2(bj.getHours())}:${pad2(bj.getMinutes())}:${pad2(bj.getSeconds())} UTC+8`;
    for (let i = 0; i < mountedTerminals.length; i++) {
      const term = mountedTerminals[i];
      if (term.clockEl) term.clockEl.textContent = str;
    }
  }

  function drawOsc(term) {
    const canvas = term.canvas;
    const ctx = term.ctx;
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = term.cw || 320;
    const ch = term.ch || 54;
    const tw = Math.floor(cw * dpr);
    const th = Math.floor(ch * dpr);
    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cw, ch);

    const b = BANDS[state.band];
    const latte = isLatte();
    const mid = ch / 2;
    const ch1Col = latte ? "#8839ef" : "#c6a0f6";
    const ch2Col = latte ? b.light : b.dark;
    const gridCol = latte ? "rgba(76, 79, 105, 0.14)" : "rgba(202, 211, 245, 0.09)";

    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    for (let x = 0; x < cw; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ch);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, mid);
    ctx.lineTo(cw, mid);
    ctx.stroke();

    // CH-1: Psychological carrier wave
    ctx.strokeStyle = ch1Col;
    ctx.globalAlpha = latte ? 0.6 : 0.48;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let x = 0; x < cw; x += 3) {
      const y = mid + Math.sin(x * b.freq * 0.72 - state.tick * 0.075 + state.px * 3.1) * (ch * 0.28 * b.amp);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // CH-2: Cursor-tracking modulated trace
    const amp = Math.min(1.05, b.amp * 0.78 + state.energy * 0.34);
    const freq = b.freq * (0.85 + state.px * 0.65);
    const bias = (state.py - 0.5) * (ch * 0.14);
    ctx.strokeStyle = ch2Col;
    ctx.globalAlpha = 0.96;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let x = 0; x < cw; x += 2) {
      const w1 = Math.sin(x * freq + state.tick * 0.11) * 0.62;
      const w2 = Math.sin(x * 0.24 + state.tick * 0.19) * Math.sin(x * 0.04) * 0.42;
      const jit = Math.sin(x * 1.35 + state.tick) * b.chaos * (0.5 + state.energy * 0.55);
      const y = mid + bias + (w1 + w2 + jit) * (ch * 0.34 * amp);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  let rafId = 0;
  function stopOscLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (oscClockTimer) {
      clearInterval(oscClockTimer);
      oscClockTimer = null;
    }
  }

  function renderVisibleOscStatic() {
    if (isOscOccluded()) return;
    pruneDisconnectedTerminals();
    for (let i = 0; i < mountedTerminals.length; i++) {
      const term = mountedTerminals[i];
      if (isTermVisible(term)) drawOsc(term);
    }
  }

  function oscLoop() {
    if (reducedMotion || isOscOccluded()) {
      rafId = 0;
      return;
    }
    pruneDisconnectedTerminals();
    let drewAny = false;
    state.tick += 1;
    state.energy = Math.max(0.18, state.energy * 0.96);

    for (let i = 0; i < mountedTerminals.length; i++) {
      const term = mountedTerminals[i];
      if (!isTermVisible(term)) continue;
      drawOsc(term);
      drewAny = true;
    }
    if (drewAny) {
      rafId = requestAnimationFrame(oscLoop);
    } else {
      rafId = 0;
      if (oscClockTimer) {
        clearInterval(oscClockTimer);
        oscClockTimer = null;
      }
    }
  }

  function syncOscLoop() {
    pruneDisconnectedTerminals();
    if (isOscOccluded()) {
      stopOscLoop();
      return;
    }
    const anyVisible = mountedTerminals.some(isTermVisible);
    if (!anyVisible) {
      stopOscLoop();
      return;
    }
    updateOscClocks();
    if (!oscClockTimer) {
      oscClockTimer = setInterval(updateOscClocks, 1000);
    }
    if (reducedMotion) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      renderVisibleOscStatic();
      return;
    }
    if (!rafId) {
      rafId = requestAnimationFrame(oscLoop);
    }
  }

  function onReducedMotionChange(e) {
    reducedMotion = Boolean(e.matches);
    syncOscLoop();
  }
  if (typeof reducedMotionMq.addEventListener === "function") {
    reducedMotionMq.addEventListener("change", onReducedMotionChange);
  } else if (typeof reducedMotionMq.addListener === "function") {
    reducedMotionMq.addListener(onReducedMotionChange);
  }

  function modulateOscFromPoint(clientX, clientY, rect) {
    const dx = clientX - state.lastX;
    const dy = clientY - state.lastY;
    state.lastX = clientX;
    state.lastY = clientY;
    state.clientX = Math.round(clientX);
    state.clientY = Math.round(clientY);
    if (rect && rect.width > 0 && rect.height > 0) {
      state.px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      state.py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    } else {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      state.px = Math.max(0, Math.min(1, clientX / w));
      state.py = Math.max(0, Math.min(1, clientY / h));
    }
    const spd = Math.min(1.25, Math.hypot(dx, dy) / 32);
    state.energy = Math.max(state.energy, 0.28 + spd * 0.85);
    if (state.breach && breachXyEl) {
      breachXyEl.textContent = `[${state.clientX},${state.clientY}]`;
    }
  }

  // Throttled >=50ms & idle-skipped when neither oscilloscope nor 4th-wall HUD is active
  let lastPointerMoveTs = 0;
  document.addEventListener(
    "pointermove",
    (e) => {
      if (!state.breach && !rafId) return;
      const now = performance.now();
      if (now - lastPointerMoveTs < 50) return;
      lastPointerMoveTs = now;
      modulateOscFromPoint(e.clientX, e.clientY, null);
    },
    { passive: true }
  );

  document.addEventListener(
    "touchmove",
    (e) => {
      if (!state.breach || !e.touches || !e.touches.length) return;
      const now = performance.now();
      if (now - lastPointerMoveTs < 50) return;
      lastPointerMoveTs = now;
      const pt = e.touches[0];
      modulateOscFromPoint(pt.clientX, pt.clientY, null);
    },
    { passive: true }
  );

  /* ------------------------------------------------------------------------
     9. Delegated Interaction Listeners (Mounted ONCE, PJAX-Safe)
     ------------------------------------------------------------------------ */
  function cycleCabinMode() {
    if (!window.CxestySpace || typeof window.CxestySpace.cycleMiuMode !== "function") {
      showToast(t("太空舱画布未激活", "Space Cabin canvas unavailable"));
      return;
    }
    const mode = window.CxestySpace.cycleMiuMode();
    const map = {
      drift: t("🛸 窗外未寻：零重力漂浮 (Drift)", "🛸 Cabin Miu: Zero-G Drift"),
      peek: t("🐾 窗外未寻：贴窗偷看 (Peek)", "🐾 Cabin Miu: Window Peek"),
      off: t("🌙 窗外未寻：已隐藏 (Off)", "🌙 Cabin Miu: Hidden"),
    };
    showToast(map[mode] || `Cabin Miu: ${mode}`);
  }

  function runInActiveTerminal(cmd) {
    const pageTerm = mountedTerminals.find((item) => item.variant === "page" && item.hostEl.isConnected);
    if (pageTerm) {
      runTerminalCmd(pageTerm, cmd);
      return;
    }
    if (state.modalOpen) {
      const modalTerm = mountedTerminals.find((item) => item.variant === "modal" && item.hostEl.isConnected);
      if (modalTerm) {
        runTerminalCmd(modalTerm, cmd);
        return;
      }
    }
    openModal(cmd);
  }

  function bindGlobalDelegation() {
    if (window.__cxestyMiuBound) return;
    window.__cxestyMiuBound = true;

    document.addEventListener("click", (e) => {
      const el = e.target;
      if (!el || !el.closest) return;

      if (el.closest(".miu-dock-bubble")) {
        dockBubbleEl && dockBubbleEl.classList.remove("is-visible");
        return;
      }

      if (el.closest("[data-miu-dock-collapse]")) {
        if (window.innerWidth <= 680 || isMiuRoute()) {
          dockEl.classList.remove("force-expand");
        } else {
          state.collapsed = true;
          dockEl.classList.add("is-collapsed");
          try {
            localStorage.setItem("cxesty_miu_collapsed", "1");
          } catch (_) {}
        }
        return;
      }

      if (el.closest("[data-miu-dock-expand]")) {
        if (window.innerWidth <= 680 || isMiuRoute()) {
          const willExpand = !dockEl.classList.contains("force-expand");
          dockEl.classList.toggle("force-expand", willExpand);
          if (willExpand && window.innerWidth <= 680) {
            window.dispatchEvent(new CustomEvent("cxesty:dock-open", { detail: { source: "miu" } }));
          }
        } else {
          state.collapsed = false;
          dockEl.classList.remove("is-collapsed");
          try {
            localStorage.setItem("cxesty_miu_collapsed", "0");
          } catch (_) {}
        }
        return;
      }

      if (el.closest("[data-open-miu-modal]")) {
        openModal();
        return;
      }

      if (el.closest("[data-close-miu-modal]") || el === modalEl) {
        closeModal();
        return;
      }

      if (el.closest("[data-close-miu-lb]") || el === lbEl) {
        closeLightbox();
        return;
      }

      const lbNav = el.closest("[data-lb-dir]");
      if (lbNav) {
        stepLightbox(parseInt(lbNav.dataset.lbDir, 10) || 1);
        return;
      }

      const openCh = el.closest("[data-open-miu-ch]");
      if (openCh) {
        switchHeroChannel(openCh.dataset.openMiuCh || "miu", true);
        return;
      }

      const chTab = el.closest(".term-ch-tab[data-term-ch]");
      if (chTab) {
        switchHeroChannel(chTab.dataset.termCh, false);
        return;
      }

      const bandBtn = el.closest("[data-miu-band]");
      if (bandBtn) {
        setBand(bandBtn.dataset.miuBand, true);
        return;
      }

      if (el.closest("[data-miu-pat]")) {
        patMiu();
        return;
      }

      if (el.closest("[data-cycle-miu-cabin]")) {
        cycleCabinMode();
        return;
      }

      if (el.closest("[data-toggle-miu-breach]")) {
        toggleBreach();
        return;
      }

      const tabBtn = el.closest("[data-miu-tab]");
      if (tabBtn) {
        const key = tabBtn.dataset.miuTab;
        const container = tabBtn.closest(".miu-dossier-card") || document;
        container.querySelectorAll("[data-miu-tab]").forEach((b) => {
          const active = b.dataset.miuTab === key;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        container.querySelectorAll("[data-miu-panel]").forEach((p) => {
          p.hidden = p.dataset.miuPanel !== key;
        });
        return;
      }

      const runBtn = el.closest("[data-miu-run-cmd]");
      if (runBtn) {
        runInActiveTerminal(runBtn.dataset.miuRunCmd);
        return;
      }

      const filterBtn = el.closest("[data-miu-filter]");
      if (filterBtn) {
        const cat = filterBtn.dataset.miuFilter || "all";
        const sec = filterBtn.closest(".miu-gallery-sec") || document;
        sec.querySelectorAll("[data-miu-filter]").forEach((b) => {
          const active = b.dataset.miuFilter === cat;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        sec.querySelectorAll(".miu-art-card").forEach((card) => {
          card.hidden = cat !== "all" && card.dataset.artCat !== cat;
        });
        return;
      }

      const artCard = el.closest(".miu-art-card");
      if (artCard) {
        openLightbox(artCard);
      }
    });

    const hasCoreEsc = Boolean(window.CxestyCore && typeof window.CxestyCore.registerEsc === "function");
    if (hasCoreEsc) {
      window.CxestyCore.registerEsc("lightbox", 145, () => state.lbOpen, closeLightbox);
      window.CxestyCore.registerEsc("miu-modal", 115, () => state.modalOpen, closeModal);
      window.CxestyCore.registerEsc("miu-breach", 88, () => state.breach, () => toggleBreach(false));
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !hasCoreEsc) {
        if (state.lbOpen) {
          e.stopImmediatePropagation();
          closeLightbox();
          return;
        }
        if (state.modalOpen) {
          e.stopImmediatePropagation();
          closeModal();
          return;
        }
        if (
          state.breach &&
          !document.querySelector(
            ".modal-backdrop.open, #lab-overlay.open, #vinyl-screensaver.open, #shadow-overlay.open, #about-drawer.open"
          )
        ) {
          e.stopImmediatePropagation();
          toggleBreach(false);
          return;
        }
      }

      if (state.lbOpen) {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          stepLightbox(-1);
          return;
        }
        if (e.key === "ArrowRight") {
          e.preventDefault();
          stepLightbox(1);
          return;
        }
      }

      if (e.key === "Enter" || e.key === " ") {
        const target = e.target;
        if (target && target.matches && target.matches(".miu-art-card[role='button']")) {
          e.preventDefault();
          openLightbox(target);
        } else if (target && target.matches && target.matches("[data-miu-pat][role='button']")) {
          e.preventDefault();
          patMiu();
        }
      }
    });

    window.addEventListener("cxesty:lang-change", syncI18n);
    window.addEventListener("cxesty:overlay-change", syncOscLoop);
    window.addEventListener("cxesty:page-ready", syncPage);
    document.addEventListener("visibilitychange", syncOscLoop);

    // Cross-module mutual exclusion with bottom-right Vinyl Dock on mobile
    window.addEventListener("cxesty:dock-open", (e) => {
      if (e.detail && e.detail.source === "vinyl" && window.innerWidth <= 680 && dockEl) {
        dockEl.classList.remove("force-expand");
        if (dockBubbleEl) dockBubbleEl.classList.remove("is-visible");
      }
    });

    if (typeof MutationObserver === "function") {
      new MutationObserver(() => setBand(state.band, false)).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-mode"],
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. Bilingual Live Translation & PJAX Page Sync
     ------------------------------------------------------------------------ */
  function syncI18n() {
    if (dockEl) {
      dockEl.setAttribute("aria-label", t("未寻 Miu-3250 常驻像素看板娘", "Miu-3250 Pixel Companion"));
    }
    if (breachCloseBtn) {
      breachCloseBtn.textContent = t("关闭 Esc", "Close Esc");
    }
    if (modalCloseBtn) {
      modalCloseBtn.textContent = "✕ [Esc]";
    }
    const modalTitle = modalEl && modalEl.querySelector(".miu-modal-title");
    if (modalTitle) {
      modalTitle.textContent = isEn() ? "SECTOR 3-250 // MIU-3250" : "SECTOR 3-250 // 未寻 MIU";
    }
    const podSpeech = document.getElementById("miu-pod-speech");
    if (podSpeech && state.patIdx === 0) {
      const b = BANDS[state.band];
      podSpeech.textContent = isEn() ? b.lineEn : b.lineZh;
    }
    setBand(state.band, false);
    mountedTerminals.forEach(updateTerminalI18n);
    if (state.lbOpen) renderLightbox();
  }

  function syncPage() {
    ensureGlobalChrome();
    bindGlobalDelegation();

    // Quiet compact pill on /miu/ so there's zero duplicate standing Miu sprite
    if (dockEl) {
      dockEl.classList.toggle("is-miu-page", isMiuRoute());
      dockEl.classList.remove("force-expand");
    }

    // Mount /miu/ dedicated page terminal if present
    const pageSlot = document.getElementById("miu-page-terminal-slot");
    if (pageSlot) {
      mountTerminal(pageSlot, "page");
    }

    // Mount homepage Hero CH-250 terminal slot if present
    const heroSlot = document.getElementById("hero-miu-term-slot");
    if (heroSlot) {
      mountTerminal(heroSlot, "hero");
    }

    syncPetCounts();
    syncI18n();
    updateOscClocks();
    syncOverlayLock();
    syncOscLoop();
  }

  window.CxestyMiu = {
    openModal,
    closeModal,
    switchHeroChannel,
    setBand,
    toggleBreach,
    syncPage,
    getBand,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncPage, { once: true });
  } else {
    syncPage();
  }
})();
