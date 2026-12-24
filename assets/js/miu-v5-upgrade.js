/* ==========================================================================
   CXESTY ON TOP — Miu-3250 v5 Enhancement Patch (v36)
   Layers cleanly on top of assets/js/miu-companion.js:
   1. Live 4-state aligned v5 pixel sprite swapping across #miu-dock,
      .miu-showcase-sprite, and /miu/ #miu-pod-sprite synced to data-band
      (flat / glitch / dissoc / breach) with cache-busted ?v=41 URLs.
   2. True Fourth-Wall Sensors (never opens #miu-breach-hud uninvited!):
      - Tab-away visibilitychange return quip (after >= 10s away)
      - Late-night (00:00–04:59) low-battery whisper once per session
      - Rapid mouse-shake pixel-cat reaction (rate-limited)
   3. Holiday-Aware Reactions & 2027 New Year Voyager Quips (synced with
      assets/js/festivals.js via cxesty:festival-change, data-festival
      MutationObserver, and cxesty:ny-voyager — loop-guarded & bilingual).
   4. Respects collapsed desktop dock, /miu/ compact pill, mobile <= 680px
      collapsed pill, and open full-screen overlays (0 orphaned bubbles!).
   5. Controlled RGB glitch pop on glitch/breach switches, PJAX-safe,
      Bilingual 中/EN via window.CxestyI18n.
   ========================================================================== */
(function () {
  "use strict";

  if (window.__cxestyMiuV5Loaded) return;
  window.__cxestyMiuV5Loaded = true;

  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const rel = (p) => new URL(p || "", siteRoot).href;
  const isEn = () => Boolean(window.CxestyI18n && window.CxestyI18n.isEn());
  const t = (zh, en) => (isEn() ? en : zh);

  const SPRITE_MAP = {
    flat: rel("assets/img/miu/miu_flat.png?v=41"),
    glitch: rel("assets/img/miu/miu_glitch.png?v=41"),
    dissoc: rel("assets/img/miu/miu_dissoc.png?v=41"),
    breach: rel("assets/img/miu/miu_breach.png?v=41"),
  };
  const FALLBACK_SPRITE = rel("assets/img/miu/miu_sprite.png?v=41");

  const FESTIVAL_REACTIONS = {
    xmas: {
      band: "flat",
      zh: "平安夜窗外飘像素雪了——热可可本来想分小猫一半，但猫不能喝巧克力。喵。",
      en: "Pixel snow outside on Christmas Eve—almost shared hot cocoa with the cat, forgot cats can't have chocolate. Meow.",
    },
    newyear: {
      band: "breach",
      zh: "跨年倒计时已经在跳了——要一起蹲零点烟花，还是直接点卡片提前跃迁？",
      en: "New Year countdown is ticking—waiting for midnight fireworks, or clicking the card to warp early?",
    },
    cny: {
      band: "breach",
      zh: "窗外飘过好多像素孔明灯。新春快乐，少内耗，多摸猫。",
      en: "Pixel sky lanterns drifting past the glass. Happy Lunar New Year—less overthinking, more cat pats.",
    },
    valentine: {
      band: "breach",
      zh: "满屏樱花粉像素爱心……行吧，今天允许你多摸两下小猫。",
      en: "Sakura pixel hearts everywhere… fine, you get two extra cat pats today.",
    },
    sakura: {
      band: "flat",
      zh: "樱花瓣掉进 3-250 扇区缓存里了，先留着，挺好看的。",
      en: "Sakura petals drifted into Sector 3-250 cache—leaving them there, looks nice.",
    },
    midautumn: {
      band: "flat",
      zh: "月亮满格了，轨道信号难得不掉帧。中秋快乐。",
      en: "Full moon outside and zero dropped frames. Happy Mid-Autumn.",
    },
    halloween: {
      band: "glitch",
      zh: "有只像素小幽灵贴在舱窗外面偷看……比我还会穿第四面墙。",
      en: "A tiny pixel ghost is peeking through the window… even better at breaking the 4th wall than me.",
    },
    aprilfools: {
      band: "glitch",
      zh: "今日公告：本空间站已由 8-bit 像素猫临时接管。开玩笑的，大概吧。",
      en: "Notice: Station temporarily taken over by the 8-bit pixel cat. Kidding. Probably.",
    },
  };

  const BLOCKING_OVERLAY_SEL =
    "#cxesty-boot.open, #ny-egg-overlay.open, #festival-modal.open, .fest-modal-backdrop.open, .pro-overlay.open, #miu-modal.open, #miu-lightbox.open, #lab-overlay.open, #vinyl-screensaver.open, #shadow-overlay.open, #about-drawer.open, .modal-backdrop.open, .egg-bsod";

  // Lazy sprite preloader (skips saveData / slow 2G; triggered only on user hover/band interaction!)
  let spritesPreloaded = false;
  function preloadSpritesLazy() {
    if (spritesPreloaded) return;
    const conn = navigator.connection;
    if (conn && (conn.saveData || /2g/i.test(conn.effectiveType || ""))) return;
    spritesPreloaded = true;
    const active = getActiveBand();
    Object.keys(SPRITE_MAP).forEach((k) => {
      if (k === active) return;
      const img = new Image();
      img.decoding = "async";
      img.src = SPRITE_MAP[k];
    });
  }

  function getActiveBand() {
    if (window.CxestyMiu && typeof window.CxestyMiu.getBand === "function") {
      return window.CxestyMiu.getBand() || "flat";
    }
    const dock = document.getElementById("miu-dock");
    return (dock && dock.dataset.band) || "flat";
  }

  function applySpriteToImg(img, band, withFlash) {
    if (!img) return;
    const key = SPRITE_MAP[band] ? band : "flat";
    const nextSrc = SPRITE_MAP[key] || FALLBACK_SPRITE;
    if (img.dataset.miuV5Band === key && img.getAttribute("src") === nextSrc) return;
    img.dataset.miuV5Band = key;
    img.onerror = function () {
      if (this.src !== FALLBACK_SPRITE) this.src = FALLBACK_SPRITE;
    };
    img.src = nextSrc;
    if (withFlash && (key === "glitch" || key === "breach")) {
      img.classList.remove("miu-v5-glitch-pop");
      void img.offsetWidth;
      img.classList.add("miu-v5-glitch-pop");
      setTimeout(() => img.classList.remove("miu-v5-glitch-pop"), 360);
    }
  }

  function syncAllSprites(withFlash) {
    const band = getActiveBand();
    const dock = document.getElementById("miu-dock");
    if (dock) {
      applySpriteToImg(dock.querySelector(".miu-dock-sprite"), band, withFlash);
    }
    document.querySelectorAll(".miu-showcase-sprite").forEach((img) => {
      applySpriteToImg(img, band, withFlash);
    });
    const podSprite = document.getElementById("miu-pod-sprite");
    if (podSprite) {
      applySpriteToImg(podSprite, band, withFlash);
    }
  }

  function setMiuExpressionBand(band, withFlash) {
    const key = SPRITE_MAP[band] ? band : "flat";
    if (window.CxestyMiu && typeof window.CxestyMiu.setBand === "function") {
      // setBand(key, false) updates wave band & sprite safely WITHOUT toggling #miu-breach-hud
      window.CxestyMiu.setBand(key, false);
    } else {
      const dock = document.getElementById("miu-dock");
      if (dock) dock.dataset.band = key;
      const pod = document.getElementById("miu-pod");
      if (pod) pod.dataset.band = key;
    }
    syncAllSprites(Boolean(withFlash));
  }

  let overlayBlockedCache = false;

  function isOverlayBlocking() {
    const root = document.documentElement;
    if (root && (root.classList.contains("boot-open") || root.classList.contains("ny-egg-open") || root.classList.contains("viz-open"))) {
      overlayBlockedCache = true;
      return true;
    }
    if (window.CxestyCore && typeof window.CxestyCore.isHighOverlayOpen === "function" && window.CxestyCore.isHighOverlayOpen()) {
      overlayBlockedCache = true;
      return true;
    }
    overlayBlockedCache = Boolean(document.querySelector(BLOCKING_OVERLAY_SEL));
    return overlayBlockedCache;
  }

  function refreshOverlayBlockedCache() {
    const wasBlocked = overlayBlockedCache;
    const blocked = isOverlayBlocking();
    if (wasBlocked && !blocked && (pendingSpeech || pendingLandingGreet)) {
      stopOverlayWatch();
      clearTimeout(pendingFlushTimer);
      pendingFlushTimer = setTimeout(flushPendingAfterOverlay, 300);
    }
  }

  function isDockBubbleAllowed() {
    if (document.hidden) return false;
    if (isOverlayBlocking()) return false;
    const dock = document.getElementById("miu-dock");
    if (!dock) return false;
    if (dock.classList.contains("is-collapsed") || dock.classList.contains("is-miu-page")) return false;
    if (window.innerWidth <= 680 && !dock.classList.contains("force-expand")) return false;
    return true;
  }

  function speakInDock(zh, en, ms, customLbl) {
    const msg = t(zh, en);
    const podSpeech = document.getElementById("miu-pod-speech");
    if (podSpeech) podSpeech.textContent = msg;

    if (!isDockBubbleAllowed()) return Boolean(podSpeech);

    const dock = document.getElementById("miu-dock");
    const bubble = dock && dock.querySelector(".miu-dock-bubble");
    const txt = dock && dock.querySelector("[data-dock-bubble-txt]");
    const lbl = dock && dock.querySelector("[data-dock-band-lbl]");
    if (!bubble || !txt) return Boolean(podSpeech);

    if (lbl) {
      if (customLbl && (customLbl.zh || customLbl.en)) {
        lbl.textContent = t(customLbl.zh || customLbl.en, customLbl.en || customLbl.zh);
      } else {
        lbl.textContent = t("SECTOR 3-250 · 第四面墙感应", "SECTOR 3-250 · 4TH WALL");
      }
    }
    txt.textContent = msg;
    bubble.classList.add("is-visible");
    clearTimeout(window.__miuV5BubbleT);
    window.__miuV5BubbleT = setTimeout(() => {
      bubble.classList.remove("is-visible");
    }, ms || 4600);
    return true;
  }

  function bindBandObservers() {
    const dock = document.getElementById("miu-dock");
    if (dock && !dock.dataset.v5Obs) {
      dock.dataset.v5Obs = "1";
      new MutationObserver(() => syncAllSprites(true)).observe(dock, {
        attributes: true,
        attributeFilter: ["data-band"],
      });
      dock.addEventListener("pointerenter", preloadSpritesLazy, { once: true, passive: true });
    }
    const pod = document.getElementById("miu-pod");
    if (pod && !pod.dataset.v5PreloadBound) {
      pod.dataset.v5PreloadBound = "1";
      pod.addEventListener("pointerenter", preloadSpritesLazy, { once: true, passive: true });
    }
    syncAllSprites(false);
    refreshOverlayBlockedCache();
  }

  // Deferred speech queue while fullscreen modals (#festival-modal / #ny-egg-overlay / #cxesty-boot) are open
  let pendingSpeech = null;
  let pendingLandingGreet = false;
  let overlayObs = null;
  let pendingFlushTimer = null;
  let landingGreetTimer = null;

  function stopOverlayWatch() {
    if (overlayObs) {
      overlayObs.disconnect();
      overlayObs = null;
    }
  }

  function cancelLandingGreeting() {
    pendingLandingGreet = false;
    if (landingGreetTimer) {
      clearTimeout(landingGreetTimer);
      landingGreetTimer = null;
    }
  }

  function flushPendingAfterOverlay() {
    pendingFlushTimer = null;
    if (isOverlayBlocking()) {
      watchOverlayClose();
      return;
    }
    if (pendingSpeech) {
      const item = pendingSpeech;
      pendingSpeech = null;
      if (isDockBubbleAllowed()) {
        speakInDock(item.zh, item.en, item.ms, item.lbl);
      }
      return;
    }
    if (pendingLandingGreet) {
      pendingLandingGreet = false;
      landingGreetTimer = setTimeout(tryLandingHolidayGreeting, 4500);
    }
  }

  function watchOverlayClose() {
    stopOverlayWatch();
    if (!pendingSpeech && !pendingLandingGreet) return;
    if (!isOverlayBlocking()) {
      clearTimeout(pendingFlushTimer);
      pendingFlushTimer = setTimeout(flushPendingAfterOverlay, 300);
      return;
    }
    if (typeof MutationObserver !== "function") return;

    const targets = new Set();
    if (document.documentElement) targets.add(document.documentElement);
    document.querySelectorAll(BLOCKING_OVERLAY_SEL).forEach((el) => targets.add(el));
    ["cxesty-boot", "ny-egg-overlay", "festival-modal"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) targets.add(el);
    });

    overlayObs = new MutationObserver(() => {
      if (!isOverlayBlocking()) {
        stopOverlayWatch();
        clearTimeout(pendingFlushTimer);
        pendingFlushTimer = setTimeout(flushPendingAfterOverlay, 300);
      }
    });
    targets.forEach((el) => {
      overlayObs.observe(el, { attributes: true, attributeFilter: ["class"] });
    });
  }

  function deliverSpeech(zh, en, ms, lbl, kind) {
    const podSpeech = document.getElementById("miu-pod-speech");
    if (podSpeech) podSpeech.textContent = t(zh, en);

    if (isOverlayBlocking()) {
      const dock = document.getElementById("miu-dock");
      if (dock && !dock.classList.contains("is-miu-page")) {
        pendingSpeech = { zh, en, ms: ms || 5200, lbl, kind: kind || "general" };
        watchOverlayClose();
      }
      return Boolean(podSpeech);
    }

    pendingSpeech = null;
    stopOverlayWatch();
    clearTimeout(pendingFlushTimer);
    pendingFlushTimer = null;
    return speakInDock(zh, en, ms || 5200, lbl);
  }

  // Feature 1: Holiday-Aware Miu Greeting & Live Theme Reaction
  function normalizeFestivalId(val) {
    if (!val) return "";
    if (typeof val === "object") return String(val.id || "").trim().toLowerCase();
    return String(val).trim().toLowerCase();
  }

  function getActiveFestivalId() {
    const raw =
      (window.CxestyFestivals && typeof window.CxestyFestivals.getActive === "function" && window.CxestyFestivals.getActive()) ||
      (document.documentElement && document.documentElement.dataset && document.documentElement.dataset.festival) ||
      "";
    return normalizeFestivalId(raw);
  }

  let lastFestivalId = getActiveFestivalId();
  let festivalReady = false;
  let isApplyingFestival = false;

  function markFestivalGreeted(festId) {
    try {
      sessionStorage.setItem("cxesty_miu_fest_greet", festId || "1");
    } catch (_) {}
  }

  function hasFestivalGreeted() {
    try {
      return Boolean(sessionStorage.getItem("cxesty_miu_fest_greet"));
    } catch (_) {
      return false;
    }
  }

  function handleFestivalChange(rawId) {
    if (isApplyingFestival) return;
    isApplyingFestival = true;
    try {
      const nextId = normalizeFestivalId(rawId);
      if (!festivalReady) {
        lastFestivalId = nextId;
        return;
      }
      if (nextId === lastFestivalId) return;
      lastFestivalId = nextId;

      if (!nextId) {
        if (pendingSpeech && pendingSpeech.kind === "festival") {
          pendingSpeech = null;
          if (!pendingLandingGreet) stopOverlayWatch();
        }
        return;
      }

      const reaction = FESTIVAL_REACTIONS[nextId];
      if (!reaction) return;

      cancelLandingGreeting();
      markFestivalGreeted(nextId);
      setMiuExpressionBand(reaction.band, reaction.band === "glitch" || reaction.band === "breach");
      deliverSpeech(
        reaction.zh,
        reaction.en,
        5400,
        { zh: "SECTOR 3-250 · 节日感应", en: "SECTOR 3-250 · HOLIDAY" },
        "festival"
      );
    } finally {
      isApplyingFestival = false;
    }
  }

  function tryLandingHolidayGreeting() {
    landingGreetTimer = null;
    if (hasFestivalGreeted()) return;
    const festId = getActiveFestivalId();
    if (!festId) return;
    const reaction = FESTIVAL_REACTIONS[festId];
    if (!reaction) return;

    if (isOverlayBlocking()) {
      const root = document.documentElement;
      const bootOpen = Boolean(
        (root && root.classList.contains("boot-open")) || document.querySelector("#cxesty-boot.open")
      );
      if (bootOpen) {
        pendingLandingGreet = true;
        watchOverlayClose();
      }
      return;
    }

    const podSpeech = document.getElementById("miu-pod-speech");
    if (!isDockBubbleAllowed() && !podSpeech) return;

    markFestivalGreeted(festId);
    speakInDock(reaction.zh, reaction.en, 5600, {
      zh: "SECTOR 3-250 · 节日感应",
      en: "SECTOR 3-250 · HOLIDAY",
    });
  }

  function bindFestivalListeners() {
    window.addEventListener("cxesty:festival-change", (e) => {
      const detail = (e && e.detail) || {};
      let nextId = "";
      if (detail.id !== undefined) {
        nextId = normalizeFestivalId(detail.id);
      } else if (detail.active !== undefined) {
        nextId = normalizeFestivalId(detail.active);
      } else {
        nextId = getActiveFestivalId();
      }
      handleFestivalChange(nextId);
    });

    if (typeof MutationObserver === "function" && document.documentElement && !document.documentElement.dataset.miuV5FestObs) {
      document.documentElement.dataset.miuV5FestObs = "1";
      new MutationObserver(() => {
        if (isApplyingFestival) return;
        const attrVal = document.documentElement.dataset.festival || "";
        handleFestivalChange(attrVal);
      }).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-festival"],
      });
    }
  }

  // Feature 2: New Year Egg Completion Reaction (cxesty:ny-voyager)
  window.addEventListener("cxesty:ny-voyager", (e) => {
    const nyYear = (e && e.detail && Number(e.detail.year)) || 2027;
    const zh =
      nyYear === 2027
        ? "🎆 2027 轨道通航达成！登舱卡的新年纪念章已经帮你盖好了，新年快乐。喵。"
        : `🎆 ${nyYear} 轨道通航达成！登舱卡的新年纪念章已经帮你盖好了，新年快乐。喵。`;
    const en =
      nyYear === 2027
        ? "🎆 2027 Voyager unlocked! Stamped your Orbital Pass for the new year—Happy New Year. Meow."
        : `🎆 ${nyYear} Voyager unlocked! Stamped your Orbital Pass for the new year—Happy New Year. Meow.`;

    cancelLandingGreeting();
    setMiuExpressionBand("breach", true);
    deliverSpeech(
      zh,
      en,
      6000,
      { zh: `SECTOR 3-250 · ${nyYear} VOYAGER`, en: `SECTOR 3-250 · ${nyYear} VOYAGER` },
      "voyager"
    );
  });

  // Fourth-Wall Sensor 1: Tab-Away Return Quip (>= 10s away, never opens #miu-breach-hud)
  let awayAt = 0;
  let lastAwayQuip = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      awayAt = Date.now();
    } else if (awayAt) {
      const sec = Math.round((Date.now() - awayAt) / 1000);
      awayAt = 0;
      if (sec >= 10 && Date.now() - lastAwayQuip > 45000) {
        lastAwayQuip = Date.now();
        setMiuExpressionBand("breach", true);
        speakInDock(
          `你刚才切去别的标签页待了 ${sec} 秒——小猫还以为你顺手把 3-250 关了。喵。`,
          `You left for another tab for ${sec}s—the pixel cat thought you closed Sector 3-250. Meow.`
        );
      }
    }
  });

  // Fourth-Wall Sensor 2: Rapid Mouse Shake Reaction (>=50ms throttled, zero per-move DOM query!)
  let lastX = 0;
  let lastY = 0;
  let shakeScore = 0;
  let lastShakeAt = 0;
  let lastMoveTs = 0;
  document.addEventListener(
    "mousemove",
    (e) => {
      if (document.hidden) return;
      const now = performance.now();
      if (now - lastMoveTs < 50) return;
      lastMoveTs = now;
      if (overlayBlockedCache || (e.target && e.target.closest && e.target.closest(BLOCKING_OVERLAY_SEL))) {
        shakeScore = 0;
        return;
      }
      const d = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      lastX = e.clientX;
      lastY = e.clientY;
      if (d > 145) {
        shakeScore += 1;
        if (shakeScore >= 7 && Date.now() - lastShakeAt > 30000) {
          shakeScore = 0;
          lastShakeAt = Date.now();
          preloadSpritesLazy();
          setMiuExpressionBand("dissoc", false);
          speakInDock(
            "光标晃这么快干嘛，旁边的 8-bit 像素猫眼都跟着看花了。",
            "Why shake the cursor that fast? The 8-bit pixel cat is getting dizzy."
          );
        }
      } else {
        shakeScore = Math.max(0, shakeScore - 0.35);
      }
    },
    { passive: true }
  );

  // Lazy preload when user clicks any band selector button
  document.addEventListener(
    "click",
    (e) => {
      if (e.target && e.target.closest && e.target.closest("[data-miu-band]")) {
        preloadSpritesLazy();
      }
    },
    { passive: true }
  );

  // Fourth-Wall Sensor 3: Late-Night (00:00–04:59) Low-Battery Whisper (once per session)
  function checkLateNight() {
    const h = new Date().getHours();
    if (h >= 0 && h < 5) {
      try {
        if (sessionStorage.getItem("cxesty_miu_night_ping")) return false;
        sessionStorage.setItem("cxesty_miu_night_ping", "1");
      } catch (_) {}
      setTimeout(() => {
        speakInDock(
          `凌晨 ${String(h).padStart(2, "0")} 点了——这个点大脑自带暗色滤镜，少想宏大问题，开点底噪吧。`,
          `It's ${String(h).padStart(2, "0")}:00—midnight brains come with a dark filter. Skip heavy thoughts; turn on cabin hum.`,
          5400
        );
      }, 3600);
      return true;
    }
    return false;
  }

  let booted = false;
  function bootMiuV5() {
    if (booted) return;
    booted = true;
    setTimeout(bindBandObservers, 40);
    const nightQueued = checkLateNight();
    setTimeout(() => {
      lastFestivalId = getActiveFestivalId();
      festivalReady = true;
    }, 40);
    if (!hasFestivalGreeted()) {
      landingGreetTimer = setTimeout(tryLandingHolidayGreeting, nightQueued ? 9800 : 5000);
    }
  }

  bindFestivalListeners();

  // Re-sync cleanly after PJAX navigation & overlay changes (zero document.body MutationObserver!)
  window.addEventListener("cxesty:page-ready", bindBandObservers);
  window.addEventListener("cxesty:overlay-change", refreshOverlayBlockedCache);

  window.CxestyMiuV5 = {
    sync: bindBandObservers,
    syncSprites: syncAllSprites,
    speak: speakInDock,
    getActiveFestival: getActiveFestivalId,
    reactToFestival: (id) => handleFestivalChange(id),
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootMiuV5, { once: true });
  } else {
    bootMiuV5();
  }
})();
