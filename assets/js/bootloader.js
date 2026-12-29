/* ==========================================================================
   CXESTY ON TOP — Classic Catppuccin GRUB2 / UEFI Multi-OS Bootloader (v47)
   - Auto-shows once per 24-hour TTL at homepage root (or ?boot=1)
   - Never blocks shared subpage deep links (/posts/..., /miu/, #beat=, #shadow, #0300)
   - Safe early execution right after core.js (paints immediately!)
   - Non-blocking Tier 1 (deduped core images/JSON) + Tier 2 per-OS prefetch
     respecting navigator.connection.saveData
   - 6 real bootable OS entries + live kernel-params inspector (`e`)
   - 15-second auto-boot countdown (pauses on any keyboard/click/touch action)
   - 1-click Skip / Esc instant dismissal (no waiting)
   - Readable ~2.3s Linux systemd [ OK ] boot log with live cache/SW metrics
   - Dynamic statusbar ⏻ reboot button across all 11 pages
   - Pure LF, zero external CDNs, bilingual 中/EN, full inert a11y
   ========================================================================== */
(function () {
  "use strict";

  if (window.__cxestyBootLoaded) return;
  window.__cxestyBootLoaded = true;

  const core = window.CxestyCore || null;
  const VER = (core && core.version) || "47";
  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = (core && core.siteRoot) || window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const rel = (p) => (core ? core.rel(p) : new URL(p || "", siteRoot).href);
  const isEn = () => (core ? core.isEn() : Boolean(window.CxestyI18n && window.CxestyI18n.isEn()));
  const t = (zh, en) => (isEn() ? en : zh);
  const prefersReduced = () =>
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const nowMs = () => (typeof performance !== "undefined" && performance.now ? performance.now() : Date.now());

  const KEY_LAST_TS = "cxesty_boot_last_ts";
  const KEY_SKIP = "cxesty_boot_skip";
  const COOLDOWN_MS = 24 * 60 * 60 * 1000; // 86400000 ms (24 hours)

  function storageGet(store, key) {
    try {
      return store.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function storageSet(store, key, val) {
    try {
      store.setItem(key, val);
      return true;
    } catch (_) {
      return false;
    }
  }

  function getLastBootTs() {
    let raw = storageGet(localStorage, KEY_LAST_TS);
    if (raw === null) raw = storageGet(sessionStorage, KEY_LAST_TS);
    if (!raw) return 0;
    const ts = Number(raw);
    return Number.isFinite(ts) && ts > 0 ? ts : 0;
  }

  function recordBootSeen() {
    const now = String(Date.now());
    if (!storageSet(localStorage, KEY_LAST_TS, now)) {
      storageSet(sessionStorage, KEY_LAST_TS, now);
    }
  }

  function isWithinCooldown() {
    const ts = getLastBootTs();
    if (!ts) return false;
    const delta = Date.now() - ts;
    return delta >= 0 && delta < COOLDOWN_MS;
  }

  function getSkipPref() {
    return storageGet(localStorage, KEY_SKIP) === "1";
  }

  function setSkipPref(skip) {
    storageSet(localStorage, KEY_SKIP, skip ? "1" : "0");
    if (elSkipChk) elSkipChk.checked = Boolean(skip);
  }

  function isSaveData() {
    try {
      return Boolean(navigator.connection && navigator.connection.saveData);
    } catch (_) {
      return false;
    }
  }

  function detectSwActive() {
    try {
      return Boolean(navigator.serviceWorker && navigator.serviceWorker.controller);
    } catch (_) {
      return false;
    }
  }

  function isHomepageRoot() {
    const cleanPath = location.pathname.replace(/index\.html$/, "");
    const rootPath = new URL("./", siteRoot).pathname.replace(/index\.html$/, "");
    return cleanPath === rootPath || cleanPath === rootPath.replace(/\/$/, "");
  }

  function hasForceBootQuery() {
    try {
      return new URLSearchParams(location.search).get("boot") === "1";
    } catch (_) {
      return /(?:^|[?&])boot=1(?:&|$)/.test(location.search);
    }
  }

  function hasDeepLinkHash() {
    const raw = location.hash || "";
    const low = raw.toLowerCase();
    return low.startsWith("#beat=") || low === "#shadow" || low === "#0300";
  }

  function shouldAutoShow() {
    if (hasForceBootQuery()) return true;
    if (!isHomepageRoot()) return false;
    if (hasDeepLinkHash()) return false;
    if (getSkipPref()) return false;
    if (isWithinCooldown()) return false;
    return true;
  }

  /* ------------------------------------------------------------------------
     Real Non-Blocking Background Asset & SW Cache Preloader (Same-Origin Only)
     Duplicate Miu PNGs removed (handled by SW/browser cache); respects saveData
     ------------------------------------------------------------------------ */
  const CORE_IMAGES = [
    "assets/img/space-poster.webp",
    "assets/img/avatar-glitch.webp",
    "assets/img/perflite-cat.webp",
  ];

  const CORE_DATA = [
    "assets/data/github-stats.json",
    "assets/data/now.json",
    "assets/data/playlist.json",
  ];

  const OS_PREFETCH_MAP = {
    miu: [
      { kind: "fetch", path: "miu/index.html" },
      { kind: "img", path: "assets/img/miu/v3_5_master_anchor.webp" },
      { kind: "img", path: "assets/img/miu/01_key_visual.webp" },
    ],
    macchiato: [
      { kind: "fetch", path: "posts/index.html" },
      { kind: "fetch", path: "about/index.html" },
    ],
    latte: [
      { kind: "fetch", path: "posts/index.html" },
      { kind: "fetch", path: "about/index.html" },
    ],
    crt: [
      { kind: "fetch", path: "posts/index.html" },
      { kind: "fetch", path: "about/index.html" },
    ],
    webos: [
      { kind: "fetch", path: "posts/index.html" },
      { kind: "fetch", path: "about/index.html" },
    ],
    recovery: [],
  };

  const PRELOAD_TIMEOUT_MS = 4500;
  const warmedUrls = new Set();
  const preloadState = {
    started: false,
    done: false,
    loaded: 0,
    total: CORE_IMAGES.length + CORE_DATA.length,
    startedAt: 0,
    elapsedMs: 0,
    wasCachedOnOpen: false,
    swActive: detectSwActive(),
    saveData: isSaveData(),
  };

  function getPreloadStats() {
    preloadState.swActive = detectSwActive() || preloadState.swActive;
    preloadState.saveData = isSaveData();
    return {
      loaded: preloadState.loaded,
      total: preloadState.total,
      done: preloadState.done,
      elapsedMs: preloadState.wasCachedOnOpen ? 0 : preloadState.elapsedMs,
      swActive: preloadState.swActive,
      saveData: preloadState.saveData,
    };
  }

  function warmImage(url, onSettled) {
    let settled = false;
    let tm = null;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (tm) clearTimeout(tm);
      if (onSettled) onSettled();
    };
    try {
      if (typeof Image !== "function") {
        finish();
        return;
      }
      tm = setTimeout(finish, PRELOAD_TIMEOUT_MS);
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (typeof img.decode === "function") {
          img.decode().catch(() => {}).then(finish);
        } else {
          finish();
        }
      };
      img.onerror = finish;
      img.src = url;
    } catch (_) {
      finish();
    }
  }

  function warmFetch(url, onSettled) {
    let settled = false;
    let tm = null;
    let ctrl = null;
    const finish = () => {
      if (settled) return;
      settled = true;
      if (tm) clearTimeout(tm);
      if (onSettled) onSettled();
    };
    try {
      if (typeof fetch !== "function") {
        finish();
        return;
      }
      if (typeof AbortController === "function") ctrl = new AbortController();
      tm = setTimeout(() => {
        try {
          if (ctrl) ctrl.abort();
        } catch (_) {}
        finish();
      }, PRELOAD_TIMEOUT_MS);
      const opts = { credentials: "same-origin" };
      if (ctrl) opts.signal = ctrl.signal;
      fetch(url, opts)
        .then((res) => (res && res.ok ? res.text() : ""))
        .catch(() => "")
        .then(finish);
    } catch (_) {
      finish();
    }
  }

  function startCorePreload() {
    preloadState.swActive = detectSwActive() || preloadState.swActive;
    preloadState.saveData = isSaveData();
    if (preloadState.saveData) {
      preloadState.started = true;
      preloadState.done = true;
      preloadState.wasCachedOnOpen = true;
      renderCacheTelemetry();
      return;
    }
    if (preloadState.done) {
      preloadState.wasCachedOnOpen = true;
      renderCacheTelemetry();
      return;
    }
    if (preloadState.started) {
      renderCacheTelemetry();
      return;
    }

    preloadState.started = true;
    preloadState.wasCachedOnOpen = false;
    preloadState.startedAt = nowMs();
    renderCacheTelemetry();

    const onOneDone = () => {
      preloadState.loaded = Math.min(preloadState.total, preloadState.loaded + 1);
      preloadState.elapsedMs = Math.max(1, Math.round(nowMs() - preloadState.startedAt));
      if (preloadState.loaded >= preloadState.total) {
        preloadState.done = true;
      }
      renderCacheTelemetry();
    };

    CORE_IMAGES.forEach((p) => {
      const url = rel(p);
      if (warmedUrls.has(url)) {
        onOneDone();
        return;
      }
      warmedUrls.add(url);
      warmImage(url, onOneDone);
    });

    CORE_DATA.forEach((p) => {
      const url = rel(p);
      if (warmedUrls.has(url)) {
        onOneDone();
        return;
      }
      warmedUrls.add(url);
      if (core && typeof core.fetchJson === "function") {
        core.fetchJson(p).catch(() => null).then(onOneDone);
      } else {
        warmFetch(url, onOneDone);
      }
    });

    try {
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready
          .then((reg) => {
            if (reg && reg.active) {
              preloadState.swActive = true;
              renderCacheTelemetry();
            }
          })
          .catch(() => {});
      }
    } catch (_) {}
  }

  function prefetchForOs(osId) {
    if (isSaveData()) return;
    const list = OS_PREFETCH_MAP[osId];
    if (!Array.isArray(list) || !list.length) return;
    list.forEach((item) => {
      const url = rel(item.path);
      if (warmedUrls.has(url)) return;
      warmedUrls.add(url);
      if (item.kind === "img") warmImage(url);
      else warmFetch(url);
    });
  }

  function fmtCacheLogLine(stats) {
    if (stats.saveData) {
      return "Data-Saver (ECO) active — skipped background asset pre-warm.";
    }
    if (stats.done) {
      return `Warmed ${stats.loaded}/${stats.total} orbital assets & JSON caches (${stats.elapsedMs} ms).`;
    }
    return `Background cache active (${stats.loaded}/${stats.total} warmed · continuing async).`;
  }

  function fmtSwLogLine(stats) {
    return `Service Worker cxesty-orbital-v${VER}: ${stats.swActive ? "HIT (offline-ready)" : "REGISTERING"}.`;
  }

  /* ------------------------------------------------------------------------
     6 Real Bootable OS Entries
     ------------------------------------------------------------------------ */
  const OS_ENTRIES = [
    {
      id: "macchiato",
      badgeZh: "默认",
      badgeEn: "DEFAULT",
      titleZh: "CXESTY OS · Catppuccin Macchiato (Space Cabin)",
      titleEn: "CXESTY OS · Catppuccin Macchiato (Space Cabin)",
      descZh: "默认深空轨道工作站 — 7 层像素太空舱壁纸 · 25 轨黑胶唱片机 · catppuccin-shell 终端",
      descEn: "Default orbital workstation — 7-layer pixel Space Cabin · 25-track Vinyl · catppuccin-shell",
      params:
        "set root=(hd0,gpt1)\n" +
        "linux   /boot/vmlinuz-6.12-cxesty root=LABEL=ORBITAL_OS ro theme=macchiato cabin=7layer vinyl=25 quiet\n" +
        `initrd  /boot/initramfs-cxesty-v${VER}.img`,
      logs: [
        { tag: "OK", text: "Mounting Catppuccin Macchiato 24-bit palette..." },
        { tag: "OK", text: "Initializing 7-layer Space Cabin 1024x576 pixel canvas..." },
        { tag: "OK", text: (s) => fmtCacheLogLine(s) },
        { tag: "OK", text: (s) => fmtSwLogLine(s) },
        { tag: "OK", text: "Reached target Orbital Station Graphical Workspace." },
      ],
      boot: () => {
        window.dispatchEvent(new CustomEvent("cxesty:set-mode", { detail: { mode: "macchiato", silent: true } }));
        window.dispatchEvent(new CustomEvent("cxesty:set-crt", { detail: { on: false, silent: true } }));
      },
    },
    {
      id: "latte",
      badgeZh: "白昼",
      badgeEn: "DAYLIGHT",
      titleZh: "CXESTY OS · Catppuccin Latte (Daylight Edition)",
      titleEn: "CXESTY OS · Catppuccin Latte (Daylight Edition)",
      descZh: "高对比樱花白昼桌面 — #EFF1F5 浅色基底 × #8839EF 薰衣草紫强调色，白天浏览清晰护眼",
      descEn: "High-contrast daylight OS — #EFF1F5 base × #8839EF Mauve accents tuned for bright rooms",
      params:
        "set root=(hd0,gpt1)\n" +
        "linux   /boot/vmlinuz-6.12-cxesty root=LABEL=ORBITAL_OS ro theme=latte contrast=high daylight=1 quiet\n" +
        `initrd  /boot/initramfs-cxesty-v${VER}.img`,
      logs: [
        { tag: "OK", text: "Loading Catppuccin Latte daylight color table (#EFF1F5)..." },
        { tag: "OK", text: "Calibrating high-contrast typography & sakura accents..." },
        { tag: "OK", text: (s) => fmtCacheLogLine(s) },
        { tag: "OK", text: (s) => fmtSwLogLine(s) },
        { tag: "OK", text: "Reached target Catppuccin Latte Daylight Desktop." },
      ],
      boot: () => {
        window.dispatchEvent(new CustomEvent("cxesty:set-mode", { detail: { mode: "latte", silent: true } }));
        window.dispatchEvent(new CustomEvent("cxesty:set-crt", { detail: { on: false, silent: true } }));
      },
    },
    {
      id: "miu",
      badgeZh: "250 KB",
      badgeEn: "250 KB",
      titleZh: "SECTOR 3-250 // Miu-OS (未寻像素档案舱室)",
      titleEn: "SECTOR 3-250 // Miu-OS (Weixun Pixel Archive)",
      descZh: "直达 /miu/ 专属标本舱 — v5 四状态零抖动像素精灵 · 双通道示波器 · 250 KB 网核终端",
      descEn: "Direct warp to /miu/ Specimen Pod — v5 4-state aligned sprites · Dual-trace scope · 250 KB shell",
      params:
        "set root=(hd0,gpt2)\n" +
        "linux   /boot/vmlinuz-sector-3-250 root=UUID=MIU-3250-250KB ro sprite=v5 bands=4 wall=thin\n" +
        "initrd  /boot/initramfs-weixun-v5.img",
      logs: [
        { tag: "OK", text: "Allocating 250 KB Sector 3-250 memory page..." },
        {
          tag: "OK",
          text: (s) =>
            s.saveData
              ? "Data-Saver (ECO) active — skipped /miu/ speculative prefetch."
              : "Pre-staged /miu/ cabin & v5 sprites (zero pop-in).",
        },
        { tag: "WARN", text: "Fourth-wall integrity at 14% — viewer presence detected." },
        { tag: "OK", text: (s) => fmtCacheLogLine(s) },
        { tag: "OK", text: "Warping cleanly to /miu/ Specimen Cabin via PJAX." },
      ],
      boot: () => {
        const target = rel("miu/");
        if (window.CxestyRouter && typeof window.CxestyRouter.navigate === "function") {
          window.CxestyRouter.navigate(target);
        } else {
          location.href = target;
        }
      },
    },
    {
      id: "webos",
      badgeZh: "WM",
      badgeEn: "WM",
      titleZh: "CXESTY WebOS · Floating Window Manager",
      titleEn: "CXESTY WebOS · Floating Window Manager",
      descZh: "直接启动 Catppuccin 自由拖拽桌面窗口管理器 — 含 6 大实验舱交互小工具与多窗叠放",
      descEn: "Launches Catppuccin floating desktop window manager with 6 Orbital Lab interactive applets",
      params:
        "set root=(hd0,gpt3)\n" +
        "linux   /boot/vmlinuz-cxesty-wm root=LABEL=ORBITAL_LAB ro compositor=floating apps=6 touch=1\n" +
        "initrd  /boot/initramfs-webos.img",
      logs: [
        { tag: "OK", text: "Starting Catppuccin Floating Window Compositor..." },
        { tag: "OK", text: "Mounting Orbital Lab workspace (6 interactive applets)..." },
        { tag: "OK", text: (s) => fmtCacheLogLine(s) },
        { tag: "OK", text: (s) => fmtSwLogLine(s) },
        { tag: "OK", text: "Reached target CXESTY WebOS Graphical Session." },
      ],
      boot: () => {
        if (window.CxestyLab && typeof window.CxestyLab.enterWebOs === "function") {
          window.CxestyLab.enterWebOs();
        }
      },
    },
    {
      id: "crt",
      badgeZh: "TTY1",
      badgeEn: "TTY1",
      titleZh: "Orbital CRT · Phosphor Terminal Kernel",
      titleEn: "Orbital CRT · Phosphor Terminal Kernel",
      descZh: "复古荧光绿主题 + CRT 扫描线全开，返回首页并自动聚焦 catppuccin-shell 命令行",
      descEn: "Retro phosphor-green theme + CRT scanlines ON, landing on homepage with catppuccin-shell focused",
      params:
        "set root=(hd0,gpt4)\n" +
        "linux   /boot/vmlinuz-orbital-crt root=LABEL=SHELL_VFS ro theme=crt scanlines=1 tty=tty1 focus=shell\n" +
        "initrd  /boot/initramfs-phosphor.img",
      logs: [
        { tag: "OK", text: "Warming phosphor CRT electron gun (60Hz scanlines)..." },
        { tag: "OK", text: "Mounting persistent Mini VFS at /home/cxesty..." },
        { tag: "OK", text: (s) => fmtCacheLogLine(s) },
        { tag: "OK", text: (s) => fmtSwLogLine(s) },
        { tag: "OK", text: "Spawning interactive catppuccin-shell on tty1." },
      ],
      boot: () => {
        window.dispatchEvent(new CustomEvent("cxesty:set-mode", { detail: { mode: "crt", silent: true } }));
        window.dispatchEvent(new CustomEvent("cxesty:set-crt", { detail: { on: true, silent: true } }));
        const focusShell = () => {
          if (window.CxestyMiu && typeof window.CxestyMiu.switchHeroChannel === "function") {
            const paneMiu = document.getElementById("hero-ch-miu");
            if (paneMiu && !paneMiu.hidden) window.CxestyMiu.switchHeroChannel("cxesty");
          }
          const inp = document.getElementById("term-input");
          if (inp) {
            inp.scrollIntoView({ behavior: "smooth", block: "center" });
            setTimeout(() => inp.focus(), 80);
          }
        };
        if (!document.getElementById("term-input") && window.CxestyRouter && typeof window.CxestyRouter.navigate === "function") {
          Promise.resolve(window.CxestyRouter.navigate(rel(""))).then(() => setTimeout(focusShell, 100));
        } else {
          setTimeout(focusShell, 60);
        }
      },
    },
    {
      id: "recovery",
      dim: true,
      badgeZh: "CH-00",
      badgeEn: "CH-00",
      titleZh: "Advanced Options: Recovery Kernel (CH-00 · 03:00 AM)",
      titleEn: "Advanced Options: Recovery Kernel (CH-00 · 03:00 AM)",
      descZh: "单用户深夜维护内核 — 翻至空间站暗室 CH-00 隐藏 B-Side 菜单",
      descEn: "Single-user midnight recovery kernel — flips to the hidden CH-00 B-Side chamber",
      params:
        "set root=(hd0,gpt5)\n" +
        "linux   /boot/vmlinuz-recovery-ch00 root=UUID=0300-AM-VOID ro single quiet bside=1\n" +
        "initrd  /boot/initramfs-shadow.img",
      logs: [
        { tag: "OK", text: "Entering single-user recovery runlevel (03:00 AM)..." },
        { tag: "WARN", text: "Ambient telemetry dimmed — switching to B-Side tape..." },
        { tag: "OK", text: (s) => fmtCacheLogLine(s) },
        { tag: "OK", text: (s) => fmtSwLogLine(s) },
        { tag: "OK", text: "Mounted Recovery Chamber CH-00." },
      ],
      boot: () => {
        if (window.CxestyShadow && typeof window.CxestyShadow.open === "function") {
          window.CxestyShadow.open();
        }
      },
    },
  ];

  /* ------------------------------------------------------------------------
     Subtle Gesture-Only 2-Tone BIOS POST Beep (WebKit-Safe, Zero Vinyl Clash)
     ------------------------------------------------------------------------ */
  function playBiosBeep() {
    try {
      const ctx = core && typeof core.getAudioCtx === "function" ? core.getAudioCtx() : null;
      const owned = !ctx;
      const AC = !ctx ? (window.AudioContext || window.webkitAudioContext) : null;
      const activeCtx = ctx || (AC ? new AC() : null);
      if (!activeCtx) return;
      const now = activeCtx.currentTime;
      const notes = [
        { f: 880, start: 0, dur: 0.055 },
        { f: 1174.66, start: 0.065, dur: 0.075 },
      ];
      notes.forEach((n) => {
        const osc = activeCtx.createOscillator();
        const gain = activeCtx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(n.f, now + n.start);
        gain.gain.setValueAtTime(0.0001, now + n.start);
        gain.gain.linearRampToValueAtTime(0.028, now + n.start + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);
        osc.connect(gain);
        gain.connect(activeCtx.destination);
        osc.start(now + n.start);
        osc.stop(now + n.start + n.dur + 0.01);
      });
      setTimeout(() => {
        if (owned && typeof activeCtx.close === "function") activeCtx.close().catch(() => {});
        else if (core && typeof core.suspendAudio === "function") core.suspendAudio(activeCtx);
      }, 320);
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     State & DOM Construction
     ------------------------------------------------------------------------ */
  const COUNTDOWN_SEC = 15;
  const COUNTDOWN_MS = COUNTDOWN_SEC * 1000;
  const LOG_LEAD_MS = 180;
  const LOG_STEP_MS = 320;
  const LOG_HOLD_MS = 840;

  let openState = false;
  let phase = "menu"; // "menu" | "booting"
  let selectedIdx = 0;
  let paramsVisible = false;
  let countdownMs = COUNTDOWN_MS;
  let countdownPaused = false;
  let countdownTimer = null;
  let hoverPrefetchTimer = null;
  let bootTimers = [];
  let pendingBootIdx = 0;
  let bootStartedAt = 0;
  let prevFocus = null;

  let overlay = null;
  let shellEl = null;
  let menuStageEl = null;
  let logStageEl = null;
  let menuFrameEl = null;
  let uefiFestEl = null;
  let cacheTextEl = null;
  let cacheFillEl = null;
  let descTextEl = null;
  let paramsPreEl = null;
  let timerTextEl = null;
  let progressFillEl = null;
  let bootSkipNowBtn = null;
  let bootGoBtn = null;
  let keysHintEl = null;
  let skipTextEl = null;
  let elSkipChk = null;
  let langBtn = null;
  let paramsBtn = null;
  let logHeadEl = null;
  let logLinesEl = null;
  let logSkipEl = null;
  let entryBtns = [];

  function clearBootTimers() {
    clearInterval(countdownTimer);
    countdownTimer = null;
    clearTimeout(hoverPrefetchTimer);
    hoverPrefetchTimer = null;
    bootTimers.forEach((id) => clearTimeout(id));
    bootTimers = [];
  }

  function closePeerOverlays() {
    if (window.CxestyAboutDrawer && typeof window.CxestyAboutDrawer.close === "function") window.CxestyAboutDrawer.close();
    if (window.CxestyShadow && typeof window.CxestyShadow.close === "function") window.CxestyShadow.close();
    if (window.CxestyLab) {
      if (typeof window.CxestyLab.close === "function") window.CxestyLab.close();
      if (typeof window.CxestyLab.exitWebOs === "function") window.CxestyLab.exitWebOs();
    }
    if (window.CxestyMiu && typeof window.CxestyMiu.closeModal === "function") window.CxestyMiu.closeModal();
    if (window.CxestyVinyl && typeof window.CxestyVinyl.closeScreensaver === "function") window.CxestyVinyl.closeScreensaver();
    if (window.CxestyArcade) {
      if (typeof window.CxestyArcade.closeArcade === "function") window.CxestyArcade.closeArcade();
      if (typeof window.CxestyArcade.closeGlobe === "function") window.CxestyArcade.closeGlobe();
    }
    if (window.CxestyPro) {
      if (typeof window.CxestyPro.closeSequencer === "function") window.CxestyPro.closeSequencer();
      if (typeof window.CxestyPro.closeGraph === "function") window.CxestyPro.closeGraph();
    }
    if (window.CxestyFestivals) {
      if (typeof window.CxestyFestivals.closePicker === "function") window.CxestyFestivals.closePicker();
      if (typeof window.CxestyFestivals.closeNewYearShow === "function") window.CxestyFestivals.closeNewYearShow();
    }
    document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
    document.documentElement.classList.remove("immersive-wallpaper");
  }

  function renderCacheTelemetry() {
    if (!cacheTextEl || !cacheFillEl) return;
    const stats = getPreloadStats();
    const frac = stats.total > 0 ? Math.min(1, stats.loaded / stats.total) : 1;
    const swTag = stats.swActive ? "HIT" : "READY";
    const eco = stats.saveData ? " · ECO" : "";

    cacheFillEl.style.transform = `scaleX(${frac.toFixed(3)})`;
    cacheFillEl.classList.toggle("is-done", stats.done);

    if (stats.saveData) {
      cacheFillEl.style.transform = "scaleX(1)";
      cacheFillEl.classList.add("is-done");
      cacheTextEl.textContent = t(
        `省流模式已启用 (ECO) · 跳过后台预热 · SW: ${swTag}`,
        `DATA-SAVER (ECO) · SKIPPED PREFETCH · SW: ${swTag}`
      );
      return;
    }

    if (stats.done && preloadState.wasCachedOnOpen) {
      cacheTextEl.textContent = t(
        `缓存命中: ${stats.loaded}/${stats.total} (CACHED · 0 ms) · SW: ${swTag}${eco}`,
        `CACHE WARMED: ${stats.loaded}/${stats.total} (CACHED · 0 ms) · SW: ${swTag}${eco}`
      );
    } else if (stats.done) {
      cacheTextEl.textContent = t(
        `缓存就绪: ${stats.loaded}/${stats.total} (100% · ${stats.elapsedMs} ms) · SW: ${swTag}${eco}`,
        `CACHE WARMED: ${stats.loaded}/${stats.total} (100% · ${stats.elapsedMs} ms) · SW: ${swTag}${eco}`
      );
    } else {
      cacheTextEl.textContent = t(
        `后台预热: ${stats.loaded}/${stats.total} · ${stats.elapsedMs} ms · SW: ${swTag}${eco}`,
        `CACHE WARMUP: ${stats.loaded}/${stats.total} · ${stats.elapsedMs} ms · SW: ${swTag}${eco}`
      );
    }
  }

  function scheduleOsPrefetch(idx) {
    clearTimeout(hoverPrefetchTimer);
    const entry = OS_ENTRIES[idx];
    if (!entry) return;
    hoverPrefetchTimer = setTimeout(() => {
      prefetchForOs(entry.id);
    }, 180);
  }

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "cxesty-boot";
    overlay.className = "boot-done";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "CXESTY GRUB2 Multi-OS Bootloader");
    overlay.setAttribute("aria-hidden", "true");
    overlay.inert = true;

    overlay.innerHTML = `
      <div class="boot-shell" id="boot-panel" tabindex="-1">
        <div class="boot-uefi-top">
          <span class="boot-uefi-brand">CXESTYLAPTOP UEFI BIOS v${VER} · ORBITAL FIRMWARE</span>
          <span class="boot-uefi-tags">
            <span class="boot-uefi-fest" id="boot-uefi-fest" hidden></span>
            <span class="boot-uefi-tag">SECURE BOOT: CATPPUCCIN</span>
          </span>
        </div>
        <div class="boot-post-line">
          <span>CPU: INTP-CORE @ 3.25GHz (NOPLAN)</span>
          <span>MEM: 250 KB SECTOR-3-250 <strong>OK</strong></span>
          <span>AUDIO: VINYL-25 <strong>READY</strong></span>
        </div>
        <div class="boot-cache-row" id="boot-cache-row" aria-live="polite">
          <span class="boot-cache-text" id="boot-cache-text">CACHE WARMUP: 0/${CORE_IMAGES.length + CORE_DATA.length}</span>
          <span class="boot-cache-bar" aria-hidden="true"><span class="boot-cache-fill" id="boot-cache-fill"></span></span>
        </div>
        <div class="boot-grub-banner">GNU GRUB  version 2.12-cxesty</div>

        <div class="boot-menu-stage" id="boot-menu-stage">
          <div class="boot-menu-frame" id="boot-menu-frame" role="listbox" aria-label="Operating System Boot Menu"></div>
          <div class="boot-desc-box">
            <div class="boot-desc-text" id="boot-desc-text"></div>
            <pre class="boot-params-pre" id="boot-params-pre" hidden></pre>
          </div>
          <div class="boot-action-row">
            <div class="boot-timer-wrap">
              <div class="boot-timer-text" id="boot-timer-text"></div>
              <div class="boot-progress-track"><div class="boot-progress-fill" id="boot-progress-fill"></div></div>
            </div>
            <button type="button" class="boot-tool-btn" id="boot-skip-now-btn" data-boot-skip="1" style="justify-content:center;min-height:38px;padding:6px 12px;">⏭ 跳过 [Esc]</button>
            <button type="button" class="boot-go-btn" id="boot-go-btn">⏎ 启动选中系统</button>
          </div>
          <div class="boot-footer">
            <div class="boot-keys-hint" id="boot-keys-hint"></div>
            <div class="boot-tools">
              <label class="boot-skip-label">
                <input type="checkbox" id="boot-skip-chk">
                <span id="boot-skip-text">下次跳过开机引导</span>
              </label>
              <button type="button" class="boot-tool-btn" id="boot-params-btn">e 核参</button>
              <button type="button" class="boot-tool-btn" id="boot-lang-btn">🌐 EN</button>
            </div>
          </div>
        </div>

        <div class="boot-log-stage" id="boot-log-stage" hidden>
          <div class="boot-log-head" id="boot-log-head"></div>
          <div class="boot-log-lines" id="boot-log-lines"></div>
          <div class="boot-log-skip" id="boot-log-skip"></div>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    shellEl = overlay.querySelector("#boot-panel");
    menuStageEl = overlay.querySelector("#boot-menu-stage");
    logStageEl = overlay.querySelector("#boot-log-stage");
    menuFrameEl = overlay.querySelector("#boot-menu-frame");
    uefiFestEl = overlay.querySelector("#boot-uefi-fest");
    cacheTextEl = overlay.querySelector("#boot-cache-text");
    cacheFillEl = overlay.querySelector("#boot-cache-fill");
    descTextEl = overlay.querySelector("#boot-desc-text");
    paramsPreEl = overlay.querySelector("#boot-params-pre");
    timerTextEl = overlay.querySelector("#boot-timer-text");
    progressFillEl = overlay.querySelector("#boot-progress-fill");
    bootSkipNowBtn = overlay.querySelector("#boot-skip-now-btn");
    bootGoBtn = overlay.querySelector("#boot-go-btn");
    keysHintEl = overlay.querySelector("#boot-keys-hint");
    skipTextEl = overlay.querySelector("#boot-skip-text");
    elSkipChk = overlay.querySelector("#boot-skip-chk");
    langBtn = overlay.querySelector("#boot-lang-btn");
    paramsBtn = overlay.querySelector("#boot-params-btn");
    logHeadEl = overlay.querySelector("#boot-log-head");
    logLinesEl = overlay.querySelector("#boot-log-lines");
    logSkipEl = overlay.querySelector("#boot-log-skip");

    // Build 6 OS rows safely via DOM APIs
    entryBtns = OS_ENTRIES.map((entry, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "boot-entry" + (entry.dim ? " is-dim" : "");
      btn.setAttribute("role", "option");
      btn.setAttribute("data-boot-idx", String(idx));

      const arrow = document.createElement("span");
      arrow.className = "boot-entry-arrow";
      arrow.textContent = "";

      const num = document.createElement("span");
      num.className = "boot-entry-num";
      num.textContent = `${idx + 1}.`;

      const title = document.createElement("span");
      title.className = "boot-entry-title";
      title.textContent = entry.titleZh;

      const badge = document.createElement("span");
      badge.className = "boot-entry-badge";
      badge.textContent = entry.badgeZh;

      btn.appendChild(arrow);
      btn.appendChild(num);
      btn.appendChild(title);
      btn.appendChild(badge);
      menuFrameEl.appendChild(btn);

      btn.addEventListener("click", (e) => {
        if (phase !== "menu") return;
        e.stopPropagation();
        pauseCountdown();
        if (selectedIdx === idx) {
          triggerBoot(idx, true);
        } else {
          selectIndex(idx);
        }
      });

      btn.addEventListener("pointerenter", () => {
        if (phase === "menu") scheduleOsPrefetch(idx);
      });

      return btn;
    });

    if (bootSkipNowBtn) {
      bootSkipNowBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        skipNow();
      });
    }

    bootGoBtn.addEventListener("click", (e) => {
      if (phase !== "menu") return;
      e.stopPropagation();
      pauseCountdown();
      triggerBoot(selectedIdx, true);
    });

    elSkipChk.checked = getSkipPref();
    elSkipChk.addEventListener("change", () => {
      pauseCountdown();
      setSkipPref(elSkipChk.checked);
    });

    paramsBtn.addEventListener("click", () => {
      pauseCountdown();
      toggleParams();
    });

    langBtn.addEventListener("click", () => {
      pauseCountdown();
      if (window.CxestyI18n && typeof window.CxestyI18n.toggle === "function") {
        window.CxestyI18n.toggle();
      }
      renderMenuUi();
    });

    overlay.addEventListener("click", () => {
      if (phase === "booting" && Date.now() - bootStartedAt > 120) {
        finishBoot(pendingBootIdx);
      }
    });

    return overlay;
  }

  function renderCountdownUi() {
    if (!timerTextEl || !progressFillEl) return;
    if (countdownPaused) {
      timerTextEl.classList.add("is-paused");
      timerTextEl.textContent = t(
        "✦ 倒计时已暂停 · 点选条目或按 Enter 启动",
        "✦ Countdown paused · Press Enter or tap to boot"
      );
      progressFillEl.style.transform = "scaleX(0)";
    } else {
      const sec = Math.max(0, Math.ceil(countdownMs / 1000));
      timerTextEl.classList.remove("is-paused");
      timerTextEl.textContent = t(
        `将在 ${sec}s 后自动启动高亮系统（任意操作暂停）`,
        `Auto-booting highlighted entry in ${sec}s (any input pauses)`
      );
      const frac = Math.max(0, Math.min(1, countdownMs / COUNTDOWN_MS));
      progressFillEl.style.transform = `scaleX(${frac.toFixed(3)})`;
    }
  }

  function renderMenuUi() {
    if (!overlay) return;
    const en = isEn();
    entryBtns.forEach((btn, idx) => {
      const entry = OS_ENTRIES[idx];
      const sel = idx === selectedIdx;
      btn.classList.toggle("selected", sel);
      btn.setAttribute("aria-selected", sel ? "true" : "false");
      const arrow = btn.querySelector(".boot-entry-arrow");
      const title = btn.querySelector(".boot-entry-title");
      const badge = btn.querySelector(".boot-entry-badge");
      if (arrow) arrow.textContent = sel ? "▶" : "";
      if (title) title.textContent = en ? entry.titleEn : entry.titleZh;
      if (badge) badge.textContent = en ? entry.badgeEn : entry.badgeZh;
    });

    const cur = OS_ENTRIES[selectedIdx] || OS_ENTRIES[0];
    if (descTextEl) descTextEl.textContent = en ? cur.descEn : cur.descZh;
    if (paramsPreEl) {
      paramsPreEl.textContent = cur.params;
      paramsPreEl.hidden = !paramsVisible;
    }
    if (paramsBtn) {
      paramsBtn.classList.toggle("active", paramsVisible);
      paramsBtn.textContent = t("e 核参", "e Params");
    }
    if (bootSkipNowBtn) {
      bootSkipNowBtn.textContent = t("⏭ 跳过 [Esc]", "⏭ Skip [Esc]");
      bootSkipNowBtn.setAttribute("aria-label", t("立即跳过开机引导", "Skip bootloader immediately"));
    }
    if (bootGoBtn) bootGoBtn.textContent = t("⏎ 启动选中系统", "⏎ Boot Selected");
    if (skipTextEl) skipTextEl.textContent = t("下次跳过开机引导", "Skip on next visit");
    if (langBtn) langBtn.textContent = en ? "🌐 中文" : "🌐 EN";
    if (keysHintEl) {
      keysHintEl.innerHTML = en
        ? `<kbd>↑</kbd><kbd>↓</kbd> Select · <kbd>1-6</kbd> Jump · <kbd>Enter</kbd> Boot · <kbd>e</kbd> Params · <kbd>Esc</kbd> Skip`
        : `<kbd>↑</kbd><kbd>↓</kbd> 选择 · <kbd>1-6</kbd> 直达 · <kbd>Enter</kbd> 启动 · <kbd>e</kbd> 核参 · <kbd>Esc</kbd> 跳过`;
    }
    if (elSkipChk) elSkipChk.checked = getSkipPref();
    if (uefiFestEl) {
      const fest = window.CxestyFestivals && typeof window.CxestyFestivals.getActive === "function"
        ? window.CxestyFestivals.getActive()
        : null;
      if (fest) {
        uefiFestEl.hidden = false;
        uefiFestEl.textContent = `${fest.icon} ${en ? fest.nameEn.toUpperCase() : fest.nameZh}`;
      } else {
        uefiFestEl.hidden = true;
      }
    }
    renderCountdownUi();
    renderCacheTelemetry();
  }

  function selectIndex(idx) {
    selectedIdx = ((idx % OS_ENTRIES.length) + OS_ENTRIES.length) % OS_ENTRIES.length;
    renderMenuUi();
    scheduleOsPrefetch(selectedIdx);
  }

  function moveSelection(delta) {
    selectIndex(selectedIdx + delta);
  }

  function toggleParams() {
    paramsVisible = !paramsVisible;
    renderMenuUi();
  }

  function pauseCountdown() {
    if (countdownPaused) return;
    countdownPaused = true;
    clearInterval(countdownTimer);
    countdownTimer = null;
    renderCountdownUi();
  }

  function startCountdown() {
    clearInterval(countdownTimer);
    countdownPaused = false;
    countdownMs = COUNTDOWN_MS;
    renderCountdownUi();
    countdownTimer = setInterval(() => {
      if (!openState || phase !== "menu" || countdownPaused) {
        clearInterval(countdownTimer);
        countdownTimer = null;
        return;
      }
      countdownMs = Math.max(0, countdownMs - 100);
      renderCountdownUi();
      if (countdownMs <= 0) {
        clearInterval(countdownTimer);
        countdownTimer = null;
        triggerBoot(selectedIdx, false);
      }
    }, 100);
  }

  function closeOverlay() {
    clearBootTimers();
    openState = false;
    phase = "menu";
    document.documentElement.classList.remove("boot-pending", "boot-open");
    if (overlay) {
      overlay.classList.add("is-leaving", "boot-done");
      overlay.classList.remove("open");
      overlay.setAttribute("aria-hidden", "true");
      overlay.inert = true;
      setTimeout(() => {
        if (overlay && !openState) overlay.classList.remove("is-leaving");
      }, 300);
    }
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    if (prevFocus && typeof prevFocus.focus === "function" && document.contains(prevFocus)) {
      try {
        prevFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    prevFocus = null;
  }

  function skipNow() {
    if (!openState) return;
    clearBootTimers();
    recordBootSeen();
    closeOverlay();
  }

  function finishBoot(idx) {
    if (!openState) return;
    const entry = OS_ENTRIES[idx] || OS_ENTRIES[0];
    clearBootTimers();
    recordBootSeen();
    closeOverlay();
    try {
      if (typeof entry.boot === "function") entry.boot();
    } catch (_) {}
  }

  function triggerBoot(idx, fromUserGesture) {
    if (!openState || phase === "booting") return;
    recordBootSeen();
    pendingBootIdx = OS_ENTRIES[idx] ? idx : 0;
    clearBootTimers();
    const entry = OS_ENTRIES[pendingBootIdx];
    prefetchForOs(entry.id);
    if (fromUserGesture) playBiosBeep();

    // Instant boot if user prefers reduced motion
    if (prefersReduced()) {
      finishBoot(pendingBootIdx);
      return;
    }

    phase = "booting";
    bootStartedAt = Date.now();
    if (menuStageEl) menuStageEl.hidden = true;
    if (logStageEl) logStageEl.hidden = false;
    if (logHeadEl) {
      logHeadEl.textContent = `Booting '${isEn() ? entry.titleEn : entry.titleZh}'...`;
    }
    if (logSkipEl) {
      logSkipEl.textContent = t(
        "点击任意处或按 Esc / Enter 立即跳过",
        "Click anywhere or press Esc / Enter to skip"
      );
    }
    if (logLinesEl) logLinesEl.innerHTML = "";

    entry.logs.forEach((line, i) => {
      const tid = setTimeout(() => {
        if (!openState || phase !== "booting" || !logLinesEl) return;
        const row = document.createElement("div");
        row.className = "boot-log-line";
        const tag = document.createElement("span");
        tag.className = line.tag === "WARN" ? "boot-tag-warn" : "boot-tag-ok";
        tag.textContent = line.tag === "WARN" ? "[ WARN ]" : "[  OK  ]";
        const msg = document.createElement("span");
        msg.textContent = typeof line.text === "function" ? line.text(getPreloadStats()) : line.text;
        row.appendChild(tag);
        row.appendChild(msg);
        logLinesEl.appendChild(row);
      }, LOG_LEAD_MS + i * LOG_STEP_MS);
      bootTimers.push(tid);
    });

    const totalLogMs = LOG_LEAD_MS + Math.max(0, entry.logs.length - 1) * LOG_STEP_MS + LOG_HOLD_MS;
    const doneId = setTimeout(() => {
      if (openState && phase === "booting") finishBoot(pendingBootIdx);
    }, totalLogMs);
    bootTimers.push(doneId);
  }

  function open(opts) {
    const autoCountdown = Boolean(opts && opts.autoCountdown);
    ensureOverlay();
    clearBootTimers();
    closePeerOverlays();
    recordBootSeen();

    prevFocus = document.activeElement;
    openState = true;
    phase = "menu";
    selectedIdx = 0;
    paramsVisible = false;

    if (menuStageEl) menuStageEl.hidden = false;
    if (logStageEl) logStageEl.hidden = true;

    const instant = Boolean(autoCountdown || document.documentElement.classList.contains("boot-pending"));
    overlay.classList.remove("is-leaving", "boot-done");
    overlay.classList.toggle("is-instant", instant);
    overlay.inert = false;
    overlay.setAttribute("aria-hidden", "false");
    overlay.classList.add("open");
    document.documentElement.classList.add("boot-open");
    document.documentElement.classList.remove("boot-pending");
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    if (instant) {
      requestAnimationFrame(() => {
        if (overlay) overlay.classList.remove("is-instant");
      });
    }

    if (autoCountdown) {
      startCountdown();
    } else {
      countdownPaused = true;
      countdownMs = COUNTDOWN_MS;
    }

    // Kick off non-blocking Tier 1 core warmup & initial Tier 2 prefetch
    startCorePreload();
    scheduleOsPrefetch(selectedIdx);
    renderMenuUi();

    requestAnimationFrame(() => {
      if (openState && shellEl) {
        try {
          shellEl.focus({ preventScroll: true });
        } catch (_) {}
      }
    });
  }

  function reboot() {
    open({ autoCountdown: false });
  }

  /* ------------------------------------------------------------------------
     Capture-Phase Keyboard Controller (Strict Escape & Key Isolation)
     ------------------------------------------------------------------------ */
  document.addEventListener(
    "keydown",
    (e) => {
      if (!openState) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }

      if (phase === "booting") {
        if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopImmediatePropagation();
          finishBoot(pendingBootIdx);
        }
        return;
      }

      if (e.key === "ArrowUp" || e.key === "k" || e.key === "K") {
        e.preventDefault();
        e.stopImmediatePropagation();
        pauseCountdown();
        moveSelection(-1);
      } else if (e.key === "ArrowDown" || e.key === "j" || e.key === "J") {
        e.preventDefault();
        e.stopImmediatePropagation();
        pauseCountdown();
        moveSelection(1);
      } else if (/^[1-6]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        e.stopImmediatePropagation();
        pauseCountdown();
        selectIndex(Number(e.key) - 1);
      } else if ((e.key === "e" || e.key === "E") && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        e.stopImmediatePropagation();
        pauseCountdown();
        toggleParams();
      } else if (e.key === "Enter") {
        e.preventDefault();
        e.stopImmediatePropagation();
        pauseCountdown();
        triggerBoot(selectedIdx, true);
      } else if (e.key === "Escape" && !core) {
        e.preventDefault();
        e.stopImmediatePropagation();
        pauseCountdown();
        skipNow();
      }
    },
    { capture: true }
  );

  if (core && typeof core.registerEsc === "function") {
    core.registerEsc(
      "boot",
      160,
      () => openState,
      () => {
        if (phase === "booting") {
          finishBoot(pendingBootIdx);
        } else {
          pauseCountdown();
          skipNow();
        }
      }
    );
  }

  /* ------------------------------------------------------------------------
     Dynamic Statusbar ⏻ Reboot Button (All 11 Pages Automatically!)
     ------------------------------------------------------------------------ */
  function mountStatusbarReboot() {
    const groups = document.querySelectorAll(".statusbar .sb-group");
    const rightGroup = groups.length ? groups[groups.length - 1] : null;
    if (!rightGroup) return;
    let btn = document.getElementById("sb-reboot");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "sb-reboot";
      btn.className = "sb-item";
      btn.type = "button";
      btn.textContent = "⏻";
      btn.addEventListener("click", () => reboot());
      rightGroup.appendChild(btn);
    }
    const label = t("重启进入 GRUB 开机引导", "Reboot to GRUB Bootloader");
    btn.title = label;
    btn.setAttribute("aria-label", label);
  }

  window.addEventListener("cxesty:lang-change", () => {
    mountStatusbarReboot();
    if (openState) renderMenuUi();
  });

  window.CxestyBoot = {
    open,
    reboot,
    skip: skipNow,
    close: closeOverlay,
    isOpen: () => openState,
    getSkipPref,
    setSkipPref,
    getLastBootTs,
    isWithinCooldown,
    COOLDOWN_MS,
    getPreloadStats,
  };

  function bootInit() {
    mountStatusbarReboot();
    if (shouldAutoShow()) {
      open({ autoCountdown: true });
    } else {
      document.documentElement.classList.remove("boot-pending");
      if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    }
  }

  // Refresh UEFI festival badge & labels once remaining defer scripts settle
  window.addEventListener(
    "DOMContentLoaded",
    () => {
      mountStatusbarReboot();
      if (openState) renderMenuUi();
    },
    { once: true }
  );

  window.addEventListener("cxesty:page-ready", () => {
    mountStatusbarReboot();
    if (openState) renderMenuUi();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootInit, { once: true });
  } else {
    bootInit();
  }
})();
