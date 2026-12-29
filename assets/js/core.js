/* ==========================================================================
   CXESTY ON TOP — Core Runtime, Shared Utilities, Capture-Phase Esc Stack,
   Overlay Coordinator, Shared Lazy WebAudio & On-Demand Module Loader (v41)
   Loaded FIRST before bootloader.js / i18n.js. Zero external deps, pure LF.
   ========================================================================== */
(function () {
  "use strict";

  if (window.CxestyCore) return;

  /* ------------------------------------------------------------------------
     1. Version & Site Root Resolution (handles / and /cxesty/ subpaths)
     ------------------------------------------------------------------------ */
  function detectScriptSrc() {
    try {
      if (document.currentScript && document.currentScript.src) {
        return document.currentScript.src;
      }
      const list = document.querySelectorAll('script[src*="core.js"]');
      if (list.length > 0 && list[list.length - 1].src) {
        return list[list.length - 1].src;
      }
    } catch (_) {}
    return "";
  }

  const coreSrc = detectScriptSrc();
  const verMatch = coreSrc.match(/[?&]v=([^&#]+)/);
  const version = verMatch ? decodeURIComponent(verMatch[1]) : "47";

  function resolveSiteRoot() {
    if (window.CxestyRoot) return window.CxestyRoot;
    try {
      const basePath = document.body && document.body.dataset && document.body.dataset.base;
      if (basePath) {
        const clean = basePath === "." ? "./" : basePath.replace(/\/+$/, "") + "/";
        return new URL(clean, location.href).href;
      }
    } catch (_) {}
    if (coreSrc) {
      const idx = coreSrc.indexOf("/assets/js/");
      if (idx >= 0) return coreSrc.slice(0, idx + 1);
    }
    try {
      return new URL("./", location.href).href;
    } catch (_) {
      return "/";
    }
  }

  const siteRoot = resolveSiteRoot();
  window.CxestyRoot = siteRoot;

  function rel(path) {
    if (!path) return siteRoot;
    if (/^https?:\/\//i.test(path)) return path;
    if (path.startsWith("#")) return siteRoot + path;
    try {
      return new URL(path, siteRoot).href;
    } catch (_) {
      return siteRoot + path;
    }
  }

  /* ------------------------------------------------------------------------
     2. Bilingual Helpers, HTML Escaping & Strict HTTPS URL Allowlist
     ------------------------------------------------------------------------ */
  function isEn() {
    if (window.CxestyI18n && typeof window.CxestyI18n.isEn === "function") {
      return Boolean(window.CxestyI18n.isEn());
    }
    try {
      const q = new URLSearchParams(location.search).get("lang");
      if (q === "en") return true;
      if (q === "zh") return false;
      return localStorage.getItem("cxesty_lang") === "en";
    } catch (_) {
      return false;
    }
  }

  function t(zh, en) {
    return isEn() ? en : zh;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str).replace(
      /[&<>"']/g,
      (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m])
    );
  }

  function safeHttpsUrl(raw) {
    if (typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed || !/^https:\/\//i.test(trimmed)) return "";
    try {
      const u = new URL(trimmed);
      if (u.protocol !== "https:") return "";
      return u.href;
    } catch (_) {
      return "";
    }
  }

  function showToast(msg, ms) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window.__cxestyCoreToastT);
    window.__cxestyCoreToastT = setTimeout(() => el.classList.remove("show"), ms || 2400);
  }

  /* ------------------------------------------------------------------------
     3. Shared In-Flight JSON Fetch Cache (prevents cold-boot double fetches)
     ------------------------------------------------------------------------ */
  const jsonCache = new Map();

  function fetchJson(path, opts) {
    const url = rel(path);
    const bypass = Boolean(opts && opts.force);
    if (!bypass && jsonCache.has(url)) return jsonCache.get(url);
    const p = fetch(url, { credentials: "same-origin" })
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status + " " + path);
        return res.json();
      })
      .catch((err) => {
        if (jsonCache.get(url) === p) jsonCache.delete(url);
        throw err;
      });
    jsonCache.set(url, p);
    return p;
  }

  /* ------------------------------------------------------------------------
     4. Shared Lazy WebAudio Context (prevents hitting browser AudioContext cap)
     ------------------------------------------------------------------------ */
  let sharedAudioCtx = null;

  function getAudioCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
      try {
        sharedAudioCtx = new AC();
      } catch (_) {
        return null;
      }
    }
    if (sharedAudioCtx.state === "suspended" && typeof sharedAudioCtx.resume === "function") {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  }

  function suspendAudio(ctx) {
    const target = ctx || sharedAudioCtx;
    if (!target || typeof target.suspend !== "function") return Promise.resolve();
    if (target.state !== "running") return Promise.resolve();
    try {
      return target.suspend().catch(() => {});
    } catch (_) {
      return Promise.resolve();
    }
  }

  /* ------------------------------------------------------------------------
     5. Unified Capture-Phase Escape Stack & Overlay State Coordinator
        Priority ladder:
        bsod:200, boot:160, ny-egg:155, vinyl-spec:150, ascii-fs:148,
        lightbox:145, festival:130, shadow:125, arcade:122, pro:121,
        lab:120, miu-modal:115, egg-radar:112, diag:102, palette:100,
        about-drawer:95, lab-wm:92, immersive:90
     ------------------------------------------------------------------------ */
  const escEntries = [];

  function registerEsc(id, priority, isOpenFn, closeFn) {
    const key = String(id);
    const pri = Number(priority) || 0;
    const idx = escEntries.findIndex((item) => item.id === key);
    const entry = { id: key, priority: pri, isOpen: isOpenFn, close: closeFn };
    if (idx >= 0) escEntries[idx] = entry;
    else escEntries.push(entry);
    escEntries.sort((a, b) => b.priority - a.priority);
  }

  function unregisterEsc(id) {
    const key = String(id);
    const idx = escEntries.findIndex((item) => item.id === key);
    if (idx >= 0) escEntries.splice(idx, 1);
  }

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape") return;
      for (let i = 0; i < escEntries.length; i++) {
        const entry = escEntries[i];
        let open = false;
        try {
          open = Boolean(entry.isOpen && entry.isOpen());
        } catch (_) {}
        if (open) {
          e.preventDefault();
          e.stopImmediatePropagation();
          try {
            if (entry.close) entry.close(e);
          } catch (_) {}
          return;
        }
      }
    },
    { capture: true }
  );

  const HIGH_OVERLAY_CHECKS = [
    { id: "bsod", sel: ".egg-bsod" },
    { id: "boot", sel: "#cxesty-boot.open, #cxesty-boot:not(.boot-done)" },
    { id: "ny-egg", sel: "#ny-egg-overlay.open" },
    { id: "vinyl-spec", sel: "#vinyl-screensaver.open, #vinyl-spec-overlay.open" },
    { id: "ascii-fs", sel: "#ascii-morph-card.is-fullscreen" },
    { id: "lightbox", sel: "#miu-lightbox.open" },
    { id: "festival", sel: "#festival-modal.open" },
    { id: "shadow", sel: "#shadow-overlay.open" },
    { id: "arcade", sel: "#arcade-overlay.open, #globe-overlay.open" },
    { id: "pro", sel: "#seq-overlay.open, #graph-overlay.open, #pro-overlay.open" },
    { id: "lab", sel: "#lab-overlay.open" },
    { id: "miu-modal", sel: "#miu-modal.open" },
    { id: "egg-radar", sel: "#egg-radar-modal.open" },
  ];

  function isHighOverlayOpen(excludeId) {
    for (let i = 0; i < escEntries.length; i++) {
      const entry = escEntries[i];
      if (entry.priority < 110 || entry.id === excludeId) continue;
      try {
        if (entry.isOpen && entry.isOpen()) return true;
      } catch (_) {}
    }
    if (
      excludeId !== "boot" &&
      document.documentElement &&
      (document.documentElement.classList.contains("boot-pending") ||
        document.documentElement.classList.contains("boot-open"))
    ) {
      return true;
    }
    for (let i = 0; i < HIGH_OVERLAY_CHECKS.length; i++) {
      const chk = HIGH_OVERLAY_CHECKS[i];
      if (chk.id === excludeId) continue;
      if (document.querySelector(chk.sel)) return true;
    }
    return false;
  }

  const FULLSCREEN_OPAQUE_CHECKS = [
    { id: "bsod", sel: ".egg-bsod" },
    { id: "boot", sel: "#cxesty-boot.open, #cxesty-boot:not(.boot-done)" },
    { id: "ny-egg", sel: "#ny-egg-overlay.open" },
    { id: "vinyl-spec", sel: "#vinyl-screensaver.open, #vinyl-spec-overlay.open" },
    { id: "ascii-fs", sel: "#ascii-morph-card.is-fullscreen" },
    { id: "shadow", sel: "#shadow-overlay.open" },
    { id: "lab", sel: "#lab-overlay.open" },
    { id: "arcade", sel: "#arcade-overlay.open, #globe-overlay.open" },
    { id: "pro", sel: "#seq-overlay.open, #graph-overlay.open, #pro-overlay.open, .pro-overlay.open" },
    { id: "lightbox", sel: "#miu-lightbox.open" },
  ];

  function isFullscreenOpaqueOpen(excludeId) {
    if (
      excludeId !== "boot" &&
      document.documentElement &&
      (document.documentElement.classList.contains("boot-pending") ||
        document.documentElement.classList.contains("boot-open"))
    ) {
      return true;
    }
    for (let i = 0; i < FULLSCREEN_OPAQUE_CHECKS.length; i++) {
      const chk = FULLSCREEN_OPAQUE_CHECKS[i];
      if (chk.id === excludeId) continue;
      if (document.querySelector(chk.sel)) return true;
    }
    return false;
  }

  function notifyOverlayChange() {
    window.dispatchEvent(
      new CustomEvent("cxesty:overlay-change", {
        detail: {
          fullscreenOpaque: isFullscreenOpaqueOpen(),
          highOverlay: isHighOverlayOpen(),
        },
      })
    );
  }

  /* ------------------------------------------------------------------------
     6. On-Demand Lazy Module Loader (shadow | lab | arcade | pro | ascii)
        + Thin Synchronous-Safe Proxy Stubs on window
     ------------------------------------------------------------------------ */
  const MODULE_SPECS = {
    shadow: {
      js: "assets/js/shadow-menu.js",
      css: null,
      globalName: "CxestyShadow",
    },
    lab: {
      js: "assets/js/orbital-lab.js",
      css: "assets/css/lab.css",
      globalName: "CxestyLab",
    },
    arcade: {
      js: "assets/js/orbital-arcade.js",
      css: "assets/css/pro.css",
      globalName: "CxestyArcade",
    },
    pro: {
      js: "assets/js/orbital-pro.js",
      css: "assets/css/pro.css",
      globalName: "CxestyPro",
    },
    ascii: {
      js: "assets/js/ascii-morph.js",
      css: null,
      globalName: "CxestyAscii",
    },
  };

  const cssPromises = new Map();
  const modulePromises = new Map();

  function ensureCss(relPath) {
    if (!relPath) return Promise.resolve();
    const file = relPath.split("?")[0].split("/").pop();
    const links = document.querySelectorAll('link[rel="stylesheet"][href]');
    for (let i = 0; i < links.length; i++) {
      const h = links[i].getAttribute("href") || "";
      if (h.includes("/" + file) || h.startsWith(file)) return Promise.resolve();
    }
    if (cssPromises.has(file)) return cssPromises.get(file);

    const url = rel(`${relPath}?v=${encodeURIComponent(version)}`);
    const p = new Promise((resolve) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = url;
      link.onload = () => resolve();
      link.onerror = () => {
        cssPromises.delete(file);
        resolve();
      };
      (document.head || document.documentElement).appendChild(link);
    });
    cssPromises.set(file, p);
    return p;
  }

  function loadScript(url) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = url;
      script.async = false;
      script.onload = () => resolve();
      script.onerror = () => {
        script.remove();
        reject(new Error("Failed to load " + url));
      };
      (document.head || document.body || document.documentElement).appendChild(script);
    });
  }

  function loadModule(name) {
    const spec = MODULE_SPECS[name];
    if (!spec) return Promise.reject(new Error("Unknown module: " + name));

    const existing = window[spec.globalName];
    if (existing && !existing.__isProxy) {
      return Promise.resolve(existing);
    }
    if (modulePromises.has(name)) {
      return modulePromises.get(name);
    }

    const jsUrl = rel(`${spec.js}?v=${encodeURIComponent(version)}`);
    const p = Promise.all([ensureCss(spec.css), loadScript(jsUrl)])
      .then(() => {
        const mod = window[spec.globalName];
        if (!mod || mod.__isProxy) {
          throw new Error("Module did not register " + spec.globalName);
        }
        return mod;
      })
      .catch((err) => {
        modulePromises.delete(name);
        showToast(t("模块加载失败，请检查网络后重试", "Failed to load module — please retry"));
        throw err;
      });

    modulePromises.set(name, p);
    return p;
  }

  /* ------------------------------------------------------------------------
     7. Preserve Shadow Stealth Entry (· 03:00 Footer + #sb-clock 3-click)
        and Install Seamless Proxy Stubs BEFORE Any Eager Script Executes
     ------------------------------------------------------------------------ */
  function injectShadowFooter() {
    const footerInner = document.querySelector(".site-footer .footer-inner > span");
    if (!footerInner) return;
    let btn = footerInner.querySelector(".shadow-whisper-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shadow-whisper-btn";
      btn.setAttribute("data-open-shadow", "void");
      btn.textContent = "· 03:00";
      footerInner.appendChild(btn);
    }
    btn.title = t("CH-00 // 翻到背面", "CH-00 // Flip to B-Side");
  }

  function syncSbClockWhisper() {
    const sbClock = document.getElementById("sb-clock");
    if (!sbClock) return;
    sbClock.style.cursor = "pointer";
    sbClock.style.userSelect = "none";
    sbClock.style.webkitUserSelect = "none";
    sbClock.style.touchAction = "manipulation";
    sbClock.title = t("北京时间 (UTC+8)", "Beijing Time (UTC+8)");
  }

  if (!window.CxestyShadow) {
    window.CxestyShadow = {
      __isProxy: true,
      open(chapId, skipGate) {
        return loadModule("shadow")
          .then((m) => m.open && m.open(chapId, skipGate))
          .catch(() => {});
      },
      close() {},
      select(chapId) {
        return loadModule("shadow")
          .then((m) => m.select && m.select(chapId))
          .catch(() => {});
      },
      syncFooter: injectShadowFooter,
      isOpen() {
        return false;
      },
    };
  }

  if (!window.CxestyLab) {
    window.CxestyLab = {
      __isProxy: true,
      open(toyId) {
        return loadModule("lab")
          .then((m) => m.open && m.open(toyId))
          .catch(() => {});
      },
      close() {},
      enterWebOs() {
        return loadModule("lab")
          .then((m) => m.enterWebOs && m.enterWebOs())
          .catch(() => {});
      },
      exitWebOs() {},
      isOpen() {
        return false;
      },
    };
  }

  if (!window.CxestyArcade) {
    window.CxestyArcade = {
      __isProxy: true,
      openArcade() {
        return loadModule("arcade")
          .then((m) => m.openArcade && m.openArcade())
          .catch(() => {});
      },
      closeArcade() {},
      openGlobe() {
        return loadModule("arcade")
          .then((m) => m.openGlobe && m.openGlobe())
          .catch(() => {});
      },
      closeGlobe() {},
      getBestScore() {
        try {
          const n = parseInt(localStorage.getItem("cxesty_arcade_best") || "0", 10);
          return Number.isFinite(n) && n > 0 ? n : 0;
        } catch (_) {
          return 0;
        }
      },
      isArcadeAce() {
        try {
          return localStorage.getItem("cxesty_arcade_ace") === "1";
        } catch (_) {
          return false;
        }
      },
    };
  }

  if (!window.CxestyPro) {
    window.CxestyPro = {
      __isProxy: true,
      openSequencer() {
        return loadModule("pro")
          .then((m) => m.openSequencer && m.openSequencer())
          .catch(() => {});
      },
      closeSequencer() {},
      openGraph() {
        return loadModule("pro")
          .then((m) => m.openGraph && m.openGraph())
          .catch(() => {});
      },
      closeGraph() {},
      search(query) {
        return loadModule("pro")
          .then((m) => (m && typeof m.search === "function" ? m.search(query) : []))
          .catch(() => []);
      },
      checkBeatHash(openOnMatch) {
        return loadModule("pro")
          .then((m) => (m && typeof m.checkBeatHash === "function" ? m.checkBeatHash(openOnMatch) : false))
          .catch(() => false);
      },
      syncPage() {},
    };
  }

  if (!window.CxestyAscii) {
    window.CxestyAscii = {
      __isProxy: true,
      mount() {
        return loadModule("ascii")
          .then((m) => m.mount && m.mount())
          .catch(() => {});
      },
      unmount() {},
      next() {
        return loadModule("ascii")
          .then((m) => m.next && m.next())
          .catch(() => {});
      },
      selectLogo(idx) {
        return loadModule("ascii")
          .then((m) => m.selectLogo && m.selectLogo(idx))
          .catch(() => {});
      },
      setPalette(mode) {
        return loadModule("ascii")
          .then((m) => m.setPalette && m.setPalette(mode))
          .catch(() => {});
      },
      pulse() {},
      openFullscreen() {
        return loadModule("ascii")
          .then((m) => m.openFullscreen && m.openFullscreen())
          .catch(() => {});
      },
      closeFullscreen() {},
      syncLang() {},
      isOpen() {
        return false;
      },
    };
  }

  /* ------------------------------------------------------------------------
     8. Unified Delegated Entry Triggers & Deep-Link Hash Routing
        (Works identically before AND after lazy modules load; zero double-fire)
     ------------------------------------------------------------------------ */
  let clockClicks = 0;
  let clockTimer = null;

  document.addEventListener("click", (e) => {
    const el = e.target;
    if (!el || !el.closest) return;

    const shadowTrig = el.closest("[data-open-shadow]");
    if (shadowTrig) {
      e.preventDefault();
      window.CxestyShadow.open(shadowTrig.getAttribute("data-open-shadow") || undefined, false);
      return;
    }

    if (el.closest("#sb-clock")) {
      clockClicks += 1;
      clearTimeout(clockTimer);
      clockTimer = setTimeout(() => {
        clockClicks = 0;
      }, 2200);
      if (clockClicks === 2) {
        showToast(t("…频道正在下沉 (2/3)", "…signal sinking to B-side (2/3)"), 2000);
      } else if (clockClicks >= 3) {
        clockClicks = 0;
        window.CxestyShadow.open(undefined, false);
      }
      return;
    }

    const labTrig = el.closest("[data-open-lab]");
    if (labTrig) {
      window.CxestyLab.open(labTrig.getAttribute("data-open-lab") || "paint");
      return;
    }

    if (el.closest("[data-open-arcade]")) {
      window.CxestyArcade.openArcade();
      return;
    }

    if (el.closest("[data-open-globe]")) {
      window.CxestyArcade.openGlobe();
      return;
    }

    if (el.closest("[data-open-seq]")) {
      window.CxestyPro.openSequencer();
      return;
    }

    if (el.closest("[data-open-graph]")) {
      window.CxestyPro.openGraph();
    }
  });

  function checkSpecialHashes() {
    const raw = location.hash || "";
    const low = raw.toLowerCase();
    if (low === "#shadow" || low === "#0300") {
      window.CxestyShadow.open(undefined, false);
      return true;
    }
    if (raw.startsWith("#beat=")) {
      window.CxestyPro.checkBeatHash(true);
      return true;
    }
    return false;
  }

  window.addEventListener("hashchange", checkSpecialHashes);

  function initCoreDom() {
    injectShadowFooter();
    syncSbClockWhisper();
    if (location.hash) {
      setTimeout(checkSpecialHashes, 120);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCoreDom, { once: true });
  } else {
    initCoreDom();
  }

  window.addEventListener("cxesty:lang-change", () => {
    injectShadowFooter();
    syncSbClockWhisper();
  });

  window.CxestyCore = {
    version,
    siteRoot,
    rel,
    isEn,
    t,
    escapeHtml,
    safeHttpsUrl,
    fetchJson,
    getAudioCtx,
    suspendAudio,
    registerEsc,
    unregisterEsc,
    isHighOverlayOpen,
    isFullscreenOpaqueOpen,
    notifyOverlayChange,
    loadModule,
    injectShadowFooter,
  };
})();
