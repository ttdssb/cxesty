/* ==========================================================================
   CXESTY ON TOP — Miu-3250 v5 Enhancement Patch (v30)
   Layers cleanly on top of assets/js/miu-companion.js:
   1. Live 4-state aligned v5 pixel sprite swapping across #miu-dock,
      .miu-showcase-sprite, and /miu/ #miu-pod-sprite synced to data-band
      (flat / glitch / dissoc / breach) with cache-busted ?v=31 URLs.
   2. True Fourth-Wall Sensors (never opens #miu-breach-hud uninvited!):
      - Tab-away visibilitychange return quip (after >= 10s away)
      - Late-night (00:00–04:59) low-battery whisper once per session
      - Rapid mouse-shake pixel-cat reaction (rate-limited)
   3. Respects collapsed desktop dock, /miu/ compact pill, mobile <= 680px
      collapsed pill, and open full-screen overlays (0 orphaned bubbles!).
   4. Controlled RGB glitch pop on glitch/breach switches, PJAX-safe,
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
    flat: rel("assets/img/miu/miu_flat.png?v=31"),
    glitch: rel("assets/img/miu/miu_glitch.png?v=31"),
    dissoc: rel("assets/img/miu/miu_dissoc.png?v=31"),
    breach: rel("assets/img/miu/miu_breach.png?v=31"),
  };
  const FALLBACK_SPRITE = rel("assets/img/miu/miu_sprite.png?v=31");

  // Preload all 4 aligned v5 state sprites smoothly
  Object.keys(SPRITE_MAP).forEach((k) => {
    const img = new Image();
    img.src = SPRITE_MAP[k];
  });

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

  function isOverlayBlocking() {
    return Boolean(
      document.querySelector(
        ".pro-overlay.open, #miu-modal.open, #miu-lightbox.open, #lab-overlay.open, #vinyl-screensaver.open, #shadow-overlay.open, #about-drawer.open, .modal-backdrop.open"
      )
    );
  }

  function speakInDock(zh, en, ms) {
    const msg = t(zh, en);
    const podSpeech = document.getElementById("miu-pod-speech");
    if (podSpeech) podSpeech.textContent = msg;

    const dock = document.getElementById("miu-dock");
    if (!dock) return;
    if (dock.classList.contains("is-collapsed") || dock.classList.contains("is-miu-page")) return;
    if (window.innerWidth <= 680 && !dock.classList.contains("force-expand")) return;
    if (isOverlayBlocking()) return;

    const bubble = dock.querySelector(".miu-dock-bubble");
    const txt = dock.querySelector("[data-dock-bubble-txt]");
    const lbl = dock.querySelector("[data-dock-band-lbl]");
    if (!bubble || !txt) return;

    if (lbl) lbl.textContent = t("SECTOR 3-250 · 第四面墙感应", "SECTOR 3-250 · 4TH WALL");
    txt.textContent = msg;
    bubble.classList.add("is-visible");
    clearTimeout(window.__miuV5BubbleT);
    window.__miuV5BubbleT = setTimeout(() => {
      bubble.classList.remove("is-visible");
    }, ms || 4600);
  }

  function bindBandObservers() {
    const dock = document.getElementById("miu-dock");
    if (dock && !dock.dataset.v5Obs) {
      dock.dataset.v5Obs = "1";
      new MutationObserver(() => syncAllSprites(true)).observe(dock, {
        attributes: true,
        attributeFilter: ["data-band"],
      });
    }
    syncAllSprites(false);
  }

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
        if (window.CxestyMiu && typeof window.CxestyMiu.setBand === "function") {
          // setBand("breach", false) updates wave band & sprite safely WITHOUT toggling #miu-breach-hud
          window.CxestyMiu.setBand("breach", false);
        }
        syncAllSprites(true);
        speakInDock(
          `你刚才切去别的标签页待了 ${sec} 秒——小猫还以为你顺手把 3-250 关了。喵。`,
          `You left for another tab for ${sec}s—the pixel cat thought you closed Sector 3-250. Meow.`
        );
      }
    }
  });

  // Fourth-Wall Sensor 2: Rapid Mouse Shake Reaction (rate-limited, never opens #miu-breach-hud)
  let lastX = 0;
  let lastY = 0;
  let shakeScore = 0;
  let lastShakeAt = 0;
  document.addEventListener(
    "mousemove",
    (e) => {
      if (isOverlayBlocking()) {
        shakeScore = 0;
        return;
      }
      const d = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      lastX = e.clientX;
      lastY = e.clientY;
      if (d > 145) {
        shakeScore += 1;
        if (shakeScore >= 11 && Date.now() - lastShakeAt > 30000) {
          shakeScore = 0;
          lastShakeAt = Date.now();
          if (window.CxestyMiu && typeof window.CxestyMiu.setBand === "function") {
            window.CxestyMiu.setBand("dissoc", false);
          }
          syncAllSprites(false);
          speakInDock(
            "光标晃这么快干嘛，旁边的 8-bit 像素猫眼都跟着看花了。",
            "Why shake the cursor that fast? The 8-bit pixel cat is getting dizzy."
          );
        }
      } else {
        shakeScore = Math.max(0, shakeScore - 0.15);
      }
    },
    { passive: true }
  );

  // Fourth-Wall Sensor 3: Late-Night (00:00–04:59) Low-Battery Whisper (once per session)
  function checkLateNight() {
    const h = new Date().getHours();
    if (h >= 0 && h < 5) {
      try {
        if (sessionStorage.getItem("cxesty_miu_night_ping")) return;
        sessionStorage.setItem("cxesty_miu_night_ping", "1");
      } catch (_) {}
      setTimeout(() => {
        speakInDock(
          `凌晨 ${String(h).padStart(2, "0")} 点了——这个点大脑自带暗色滤镜，少想宏大问题，开点底噪吧。`,
          `It's ${String(h).padStart(2, "0")}:00—midnight brains come with a dark filter. Skip heavy thoughts; turn on cabin hum.`,
          5400
        );
      }, 3600);
    }
  }

  // Re-sync cleanly after PJAX navigation
  if (typeof MutationObserver === "function" && document.body) {
    new MutationObserver(() => bindBandObservers()).observe(document.body, {
      childList: true,
      subtree: false,
    });
  }
  window.addEventListener("cxesty:page-ready", bindBandObservers);

  window.CxestyMiuV5 = {
    sync: bindBandObservers,
    syncSprites: syncAllSprites,
    speak: speakInDock,
  };

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      () => {
        setTimeout(bindBandObservers, 40);
        checkLateNight();
      },
      { once: true }
    );
  } else {
    setTimeout(bindBandObservers, 40);
    checkLateNight();
  }
})();
