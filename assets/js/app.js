/* ==========================================================================
   CXESTY ON TOP — Interactive Shell, PowerMode FX, Command Palette,
   Kitty Pet Companion, Bilibili Facade, Mainland China Diagnostics,
   & Seamless PJAX Soft Router (keeps Vinyl Audio & Space Cabin uninterrupted!)
   ========================================================================== */
(function () {
  "use strict";

  const core = window.CxestyCore || null;
  const VER = (core && core.version) || "52";
  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = (core && core.siteRoot) || window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const siteRootUrl = new URL(siteRoot);

  const rel = (p) => {
    if (core && typeof core.rel === "function") return core.rel(p);
    if (!p) return siteRoot;
    if (p.startsWith("#")) return siteRoot + p;
    return new URL(p, siteRoot).href;
  };
  const isEn = () => (core ? core.isEn() : Boolean(window.CxestyI18n && window.CxestyI18n.isEn()));
  const t = (zh, en) => (isEn() ? en : zh);
  const safeHttpsUrl = (url) => {
    if (core && typeof core.safeHttpsUrl === "function") return core.safeHttpsUrl(url);
    if (typeof url !== "string") return "";
    const trimmed = url.trim();
    if (!/^https:\/\//i.test(trimmed)) return "";
    try {
      const u = new URL(trimmed);
      return u.protocol === "https:" ? u.href : "";
    } catch (_) {
      return "";
    }
  };

  /* ------------------------------------------------------------------------
     1. Toast Notification Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  /* ------------------------------------------------------------------------
     2. FX Canvas (PowerMode Typing Sparks & Kitty Floating Hearts)
     ------------------------------------------------------------------------ */
  const fxCanvas = document.getElementById("fx-canvas");
  const fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
  const particles = [];
  const SPARK_COLORS = ["#f5c2e7", "#c6a0f6", "#8aadf4", "#8bd5ca", "#eed49f"];
  let fxRunning = false;

  function resizeFx() {
    if (!fxCanvas) return;
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }
  if (fxCanvas) {
    window.addEventListener("resize", resizeFx, { passive: true });
    resizeFx();
  }

  function runFx() {
    if (!fxCtx || particles.length === 0) {
      fxRunning = false;
      if (fxCtx) fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      return;
    }
    fxRunning = true;
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= 0.024;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g;
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.life);
      if (p.kind === "heart") {
        fxCtx.font = `bold ${p.size}px monospace`;
        fxCtx.fillStyle = p.color;
        fxCtx.fillText("♥", p.x, p.y);
      } else if (p.kind === "antigravity") {
        fxCtx.font = `700 ${p.size}px monospace`;
        fxCtx.fillStyle = p.color;
        fxCtx.fillText(p.glyph || "✦", Math.round(p.x), Math.round(p.y));
      } else {
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      fxCtx.restore();
    }
    requestAnimationFrame(runFx);
  }

  function spawnSparks(x, y, count) {
    if (!fxCtx) return;
    for (let i = 0; i < (count || 6); i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 2.8;
      particles.push({
        kind: "pixel",
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 1.4,
        g: 0.09,
        size: Math.random() < 0.5 ? 3 : 4,
        life: 0.75 + Math.random() * 0.35,
        color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
      });
    }
    if (!fxRunning) runFx();
  }

  function spawnHearts(x, y, count) {
    if (!fxCtx) return;
    for (let i = 0; i < (count || 5); i++) {
      particles.push({
        kind: "heart",
        x: x + (Math.random() - 0.5) * 28,
        y: y - 4,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -(1.2 + Math.random() * 1.6),
        g: -0.01,
        size: 13 + Math.floor(Math.random() * 5),
        life: 1.0,
        color: i % 2 === 0 ? "#f5c2e7" : "#ed8796",
      });
    }
    if (!fxRunning) runFx();
  }

  const ANTIGRAVITY_COLORS = ["#8aadf4", "#b7bdf8", "#f5c2e7", "#8bd5ca"];
  function spawnAntigravityStars(x, y, count) {
    if (!fxCtx) return;
    const total = count || 18;
    for (let i = 0; i < total; i++) {
      particles.push({
        kind: "antigravity",
        glyph: i % 3 === 0 ? "✧" : "✦",
        x: x + (Math.random() - 0.5) * 140,
        y: y + (Math.random() - 0.5) * 32,
        vx: (Math.random() - 0.5) * 1.35,
        vy: -(0.75 + Math.random() * 1.65),
        g: -0.025,
        size: 12 + Math.floor(Math.random() * 7),
        life: 0.95 + Math.random() * 0.45,
        color: ANTIGRAVITY_COLORS[i % ANTIGRAVITY_COLORS.length],
      });
    }
    if (!fxRunning) runFx();
  }

  /* ------------------------------------------------------------------------
     3. Theme Mode (Macchiato / Latte / Orbital CRT / Komari) & CRT & Immersive
     ------------------------------------------------------------------------ */
  const MODES = ["macchiato", "latte", "crt", "komari"];
  const MODE_LABELS = {
    macchiato: "Macchiato",
    latte: "Latte",
    crt: "Orbital CRT",
    komari: "Komari",
  };
  const MODE_ICONS = {
    macchiato: "🌙",
    latte: "☀️",
    crt: "📺",
    komari: "🌸",
  };

  let komariLoaded = false;
  function ensureKomariBackdrop() {
    if (komariLoaded) return;
    const el = document.querySelector(".bg-komari");
    if (el) {
      el.style.backgroundImage = `url('${rel("assets/img/komari-collage.webp")}')`;
      komariLoaded = true;
    }
  }

  function renderModeBtn(mode) {
    const valid = MODES.includes(mode) ? mode : "macchiato";
    const btn = document.getElementById("btn-mode");
    if (!btn) return;
    const ico = MODE_ICONS[valid] || "🌙";
    const label = valid === "komari" ? t("退出小鞠", "Exit Komari") : MODE_LABELS[valid];
    btn.innerHTML = `<span class="mode-ico" aria-hidden="true">${ico}</span><span class="mode-label">${escapeHtml(label)}</span>`;
    btn.classList.toggle("is-on", valid === "komari");
    const a11yLabel =
      valid === "komari"
        ? t("退出小鞠彩蛋模式", "Exit Komari Mode")
        : t(`切换配色模式（当前：${label}）`, `Switch Theme Mode (Current: ${label})`);
    btn.title = a11yLabel;
    btn.setAttribute("aria-label", a11yLabel);
  }

  function commitMode(valid, silent) {
    document.documentElement.dataset.mode = valid;
    try {
      if (valid === "komari") localStorage.removeItem("cxesty_mode");
      else localStorage.setItem("cxesty_mode", valid);
    } catch (_) {}
    if (valid === "komari") ensureKomariBackdrop();
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", valid === "latte" ? "#EFF1F5" : "#24273A");
    renderModeBtn(valid);
    if (!silent) {
      showToast(
        valid === "komari"
          ? t(
              "小鞠彩蛋已开启（再点一次或刷新页面即恢复太空舱）",
              "Komari egg enabled (click again or refresh to return to Space Cabin)"
            )
          : t(`主题已切换: ${MODE_LABELS[valid]}`, `Theme switched: ${MODE_LABELS[valid]}`)
      );
    }
  }

  function applyMode(mode, silent, originCoords) {
    const valid = MODES.includes(mode) ? mode : "macchiato";
    const curMode = document.documentElement.dataset.mode || "macchiato";
    const reduced = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    if (
      silent ||
      reduced ||
      valid === curMode ||
      typeof document.startViewTransition !== "function" ||
      document.documentElement.classList.contains("vt-nav")
    ) {
      commitMode(valid, silent);
      return;
    }

    let ox = window.innerWidth - 52;
    let oy = 27;
    if (originCoords && Number.isFinite(originCoords.x) && Number.isFinite(originCoords.y)) {
      ox = originCoords.x;
      oy = originCoords.y;
    } else {
      const mBtn = document.getElementById("btn-mode");
      if (mBtn) {
        const r = mBtn.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          ox = r.left + r.width * 0.5;
          oy = r.top + r.height * 0.5;
        }
      }
    }
    const endR = Math.hypot(Math.max(ox, window.innerWidth - ox), Math.max(oy, window.innerHeight - oy));
    const rootEl = document.documentElement;
    rootEl.classList.add("vt-theme");
    let vt;
    try {
      vt = document.startViewTransition(() => commitMode(valid, silent));
    } catch (_) {
      rootEl.classList.remove("vt-theme");
      commitMode(valid, silent);
      return;
    }
    const clearVtTheme = () => {
      clearTimeout(window.__cxVtThemeT);
      rootEl.classList.remove("vt-theme");
    };
    clearTimeout(window.__cxVtThemeT);
    window.__cxVtThemeT = setTimeout(clearVtTheme, 950);
    vt.ready
      .then(() => {
        try {
          const anim = rootEl.animate(
            {
              clipPath: [`circle(0px at ${ox}px ${oy}px)`, `circle(${endR}px at ${ox}px ${oy}px)`],
            },
            {
              duration: 520,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
          if (anim && anim.finished) anim.finished.catch(() => {}).finally(clearVtTheme);
        } catch (_) {
          clearVtTheme();
        }
      })
      .catch(clearVtTheme);
    vt.finished.catch(() => {}).finally(clearVtTheme);
  }

  function toggleCrt(force, silent) {
    const next = typeof force === "boolean" ? force : !document.documentElement.classList.contains("crt-on");
    document.documentElement.classList.toggle("crt-on", next);
    try {
      localStorage.setItem("cxesty_crt", next ? "1" : "0");
    } catch (_) {}
    const btn = document.getElementById("btn-crt");
    if (btn) btn.classList.toggle("is-on", next);
    if (!silent) showToast(next ? t("CRT 扫描线: ON", "CRT Scanlines: ON") : t("CRT 扫描线: OFF", "CRT Scanlines: OFF"));
  }

  let immersiveFullscreen = false;

  function ensureImmersiveExitBtn() {
    let btn = document.getElementById("btn-exit-immersive");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "btn-exit-immersive";
      btn.className = "immersive-exit";
      btn.type = "button";
      btn.innerHTML =
        `<span>${escapeHtml(t("✦ 点击星空发射像素流星", "✦ Click sky to shoot pixel meteors"))}</span>` +
        `<strong>${escapeHtml(t("退出壁纸 [Esc]", "Exit Wallpaper [Esc]"))}</strong>`;
      document.body.appendChild(btn);
    }
    if (!btn.dataset.immBound) {
      btn.dataset.immBound = "1";
      btn.addEventListener("click", () => toggleImmersive(false));
    }
    return btn;
  }

  function toggleImmersive(force) {
    const next = typeof force === "boolean" ? force : !document.documentElement.classList.contains("immersive-wallpaper");
    if (next) ensureImmersiveExitBtn();
    document.documentElement.classList.toggle("immersive-wallpaper", next);
    if (next) {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement
          .requestFullscreen()
          .then(() => {
            immersiveFullscreen = true;
          })
          .catch(() => {});
      }
      if (window.CxestySpace) window.CxestySpace.spawnMeteorShower(3);
      showToast(t("沉浸壁纸模式 · 点击星空发射流星 · 按 Esc 退出", "Fullscreen Wallpaper · Click sky for meteors · Esc to exit"));
    } else {
      immersiveFullscreen = false;
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
  }

  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && immersiveFullscreen) {
      immersiveFullscreen = false;
      document.documentElement.classList.remove("immersive-wallpaper");
    }
  });

  window.addEventListener("cxesty:meteor-click", (e) => {
    if (e.detail) spawnSparks(e.detail.x, e.detail.y, 7);
  });

  window.addEventListener("cxesty:set-mode", (e) => {
    if (e.detail && e.detail.mode) applyMode(e.detail.mode, Boolean(e.detail.silent));
  });

  window.addEventListener("cxesty:set-crt", (e) => {
    if (e.detail) toggleCrt(Boolean(e.detail.on), Boolean(e.detail.silent));
  });

  try {
    const savedMode = localStorage.getItem("cxesty_mode");
    if (savedMode === "komari") {
      localStorage.removeItem("cxesty_mode");
      renderModeBtn(document.documentElement.dataset.mode || "macchiato");
    } else if (savedMode) {
      applyMode(savedMode, true);
    } else {
      renderModeBtn(document.documentElement.dataset.mode || "macchiato");
    }
    if (localStorage.getItem("cxesty_crt") === "1") toggleCrt(true, true);
  } catch (_) {
    renderModeBtn(document.documentElement.dataset.mode || "macchiato");
  }

  const btnMode = document.getElementById("btn-mode");
  if (btnMode) {
    btnMode.addEventListener("click", (e) => {
      const cur = document.documentElement.dataset.mode || "macchiato";
      const next = MODES[(MODES.indexOf(cur) + 1) % MODES.length];
      const coords = e && (e.clientX > 0 || e.clientY > 0) ? { x: e.clientX, y: e.clientY } : null;
      applyMode(next, false, coords);
    });
  }

  const btnCrt = document.getElementById("btn-crt");
  if (btnCrt) btnCrt.addEventListener("click", () => toggleCrt());

  const exitImmersiveBtn = document.getElementById("btn-exit-immersive");
  if (exitImmersiveBtn && !exitImmersiveBtn.dataset.immBound) {
    exitImmersiveBtn.dataset.immBound = "1";
    exitImmersiveBtn.addEventListener("click", () => toggleImmersive(false));
  }

  /* ------------------------------------------------------------------------
     4. Beijing Clock (UTC+8) & Next New Year Countdown (Live DOM lookup for PJAX)
     ------------------------------------------------------------------------ */
  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function updateClocks() {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const bj = new Date(utcMs + 8 * 3600000);
    const hh = pad2(bj.getHours());
    const mm = pad2(bj.getMinutes());
    const ss = pad2(bj.getSeconds());
    const dateStr = `${bj.getFullYear()}-${pad2(bj.getMonth() + 1)}-${pad2(bj.getDate())}`;

    const clockMain = document.getElementById("bj-clock");
    const clockDate = document.getElementById("bj-date");
    const sbClock = document.getElementById("sb-clock");
    const nyCountdown = document.getElementById("ny-countdown");
    const nyLabel = document.getElementById("ny-label");

    if (clockMain) clockMain.textContent = `${hh}:${mm}:${ss}`;
    if (clockDate) clockDate.textContent = `${dateStr} · UTC+8`;
    if (sbClock) sbClock.textContent = `UTC+8 ${hh}:${mm}`;

    if (nyCountdown) {
      const nextYear = bj.getFullYear() + 1;
      const target = new Date(Date.UTC(nextYear, 0, 1, -8, 0, 0));
      const diff = Math.max(0, target.getTime() - now.getTime());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      nyCountdown.textContent = `${d}d ${pad2(h)}h ${pad2(m)}m ${pad2(s)}s`;
      if (nyLabel) nyLabel.textContent = `→ ${nextYear} NEW YEAR`;
    }
  }
  updateClocks();
  setInterval(updateClocks, 1000);

  /* ------------------------------------------------------------------------
     5. Mini Dual-Trace Oscilloscope (Pauses offscreen / hidden / opaque / PRM)
     ------------------------------------------------------------------------ */
  let scopeBoost = 0.25;
  let scopePhase = 0;
  let scopeRafId = null;
  let scopeCanvasRef = null;
  let scopeCtxRef = null;
  let scopeInView = true;
  let scopeIO = null;
  const reducedMotionMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  function renderScopeFrame() {
    if (!scopeCanvasRef || !scopeCtxRef) return;
    const w = scopeCanvasRef.width;
    const h = scopeCanvasRef.height;
    const sCtx = scopeCtxRef;
    sCtx.clearRect(0, 0, w, h);

    const ap =
      !(reducedMotionMq && reducedMotionMq.matches) &&
      window.CxestyAudioPulse &&
      typeof window.CxestyAudioPulse.sample === "function"
        ? window.CxestyAudioPulse.sample(performance.now())
        : null;
    const audioLive = Boolean(ap && ap.active);
    const effBoost = audioLive ? Math.min(1.6, scopeBoost + ap.bass * 1.15) : scopeBoost;

    sCtx.strokeStyle = "rgba(183, 189, 248, 0.14)";
    sCtx.beginPath();
    sCtx.moveTo(0, h / 2);
    sCtx.lineTo(w, h / 2);
    sCtx.stroke();

    sCtx.strokeStyle = "#8bd5ca";
    sCtx.lineWidth = audioLive ? 1.8 : 1.6;
    sCtx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const u = x / w;
      const env = Math.sin(u * Math.PI);
      let y;
      if (audioLive) {
        const bi = Math.min(23, Math.floor(u * 23));
        const spec = (ap.bins[bi] || 0) * (h * 0.42);
        const carrier = Math.sin(x * 0.11 + scopePhase * 1.15);
        y = h / 2 + (carrier * (4 + spec) + Math.sin(x * 0.05 + scopePhase) * effBoost * 4) * env;
      } else {
        y = h / 2 + Math.sin(x * 0.08 + scopePhase) * (5 + effBoost * 9) * env;
      }
      if (x === 0) sCtx.moveTo(x, y);
      else sCtx.lineTo(x, y);
    }
    sCtx.stroke();

    sCtx.strokeStyle = "#f5c2e7";
    sCtx.lineWidth = audioLive ? 1.6 : 1.4;
    sCtx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const u = x / w;
      const env = Math.sin(u * Math.PI);
      let y;
      if (audioLive) {
        const bi = Math.min(23, 23 - Math.floor(u * 23));
        const spec = (ap.bins[bi] || 0) * (h * 0.34);
        y = h / 2 + Math.cos(x * 0.13 - scopePhase * 1.35) * (3 + spec + ap.mid * 5) * env;
      } else {
        y = h / 2 + Math.cos(x * 0.11 - scopePhase * 1.25) * (4 + effBoost * 7) * env;
      }
      if (x === 0) sCtx.moveTo(x, y);
      else sCtx.lineTo(x, y);
    }
    sCtx.stroke();
  }

  function shouldRunScope() {
    if (!scopeCanvasRef || !scopeCtxRef || !document.body.contains(scopeCanvasRef)) return false;
    if (document.hidden || !scopeInView) return false;
    if (reducedMotionMq && reducedMotionMq.matches) return false;
    if (core && typeof core.isFullscreenOpaqueOpen === "function" && core.isFullscreenOpaqueOpen()) return false;
    return true;
  }

  function stopScopeLoop() {
    if (scopeRafId !== null) {
      cancelAnimationFrame(scopeRafId);
      scopeRafId = null;
    }
  }

  function syncScopeLoop() {
    if (!shouldRunScope()) {
      stopScopeLoop();
      return;
    }
    if (scopeRafId !== null) return;
    function drawScope() {
      if (!shouldRunScope()) {
        scopeRafId = null;
        return;
      }
      scopePhase += 0.08 + scopeBoost * 0.08;
      scopeBoost = Math.max(0.22, scopeBoost * 0.96);
      renderScopeFrame();
      scopeRafId = requestAnimationFrame(drawScope);
    }
    scopeRafId = requestAnimationFrame(drawScope);
  }

  window.addEventListener("cxesty:pulse", (e) => {
    scopeBoost = Math.min(1.5, scopeBoost + ((e.detail && e.detail.strength) || 0.7));
    if (reducedMotionMq && reducedMotionMq.matches) renderScopeFrame();
  });
  document.addEventListener("visibilitychange", syncScopeLoop);
  window.addEventListener("cxesty:overlay-change", syncScopeLoop);
  if (reducedMotionMq && typeof reducedMotionMq.addEventListener === "function") {
    reducedMotionMq.addEventListener("change", () => {
      if (reducedMotionMq.matches) {
        stopScopeLoop();
        renderScopeFrame();
      } else {
        syncScopeLoop();
      }
    });
  }

  function mountMiniScope() {
    stopScopeLoop();
    if (scopeIO) {
      scopeIO.disconnect();
      scopeIO = null;
    }
    const scopeCanvas = document.getElementById("mini-scope");
    if (!scopeCanvas) {
      scopeCanvasRef = null;
      scopeCtxRef = null;
      return;
    }
    const sCtx = scopeCanvas.getContext("2d");
    if (!sCtx) return;
    scopeCanvasRef = scopeCanvas;
    scopeCtxRef = sCtx;
    scopeInView = true;

    renderScopeFrame();

    if (typeof IntersectionObserver === "function") {
      scopeIO = new IntersectionObserver(
        (entries) => {
          scopeInView = Boolean(entries[0] && entries[0].isIntersecting);
          syncScopeLoop();
        },
        { threshold: 0.01 }
      );
      scopeIO.observe(scopeCanvas);
    }
    syncScopeLoop();
  }

  /* ------------------------------------------------------------------------
     6. Kitty Pet Companion in Status Bar
     ------------------------------------------------------------------------ */
  const kittyBtn = document.getElementById("sb-kitty");
  const KITTY_FACES = ["( o.o )", "( ^.^ )", "( =^ω^= )", "( >ω< )", "( ˘ω˘ )"];
  let petCount = 0;
  try {
    petCount = parseInt(localStorage.getItem("cxesty_pets") || "0", 10) || 0;
  } catch (_) {}

  function updateKittyLabel(faceIdx) {
    if (!kittyBtn) return;
    const face = KITTY_FACES[faceIdx % KITTY_FACES.length];
    kittyBtn.textContent = `/\\_/\\ ${face} ♥${petCount}`;
  }

  function petKitty(originX, originY) {
    petCount += 1;
    try {
      localStorage.setItem("cxesty_pets", String(petCount));
    } catch (_) {}
    updateKittyLabel(petCount);
    const rect = kittyBtn
      ? kittyBtn.getBoundingClientRect()
      : { left: window.innerWidth / 2, top: window.innerHeight - 36, width: 40 };
    spawnHearts(originX || rect.left + rect.width / 2, originY || rect.top, 6);
    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.9 } }));
    const quips = isEn()
      ? ["Meow~ ♥", "Purr purr~", "Headpat +1 ♥", "CXESTY ON TOP!", "Happy kitty ( ^.^ )"]
      : ["喵~ ♥", "呼噜呼噜~", "摸头 +1 ♥", "CXESTY ON TOP!", "小猫很开心 ( ^.^ )"];
    showToast(quips[petCount % quips.length]);
  }

  if (kittyBtn) {
    updateKittyLabel(0);
    kittyBtn.addEventListener("click", () => petKitty());
  }

  /* ------------------------------------------------------------------------
     6b. v20 · 小 Claude 嘻嘻喵 (terminal `claude` / chip) — Claude's Signature
     ------------------------------------------------------------------------ */
  let claudeSummons = 0;
  let claudeLeaveT = null;
  let claudeRemoveT = null;
  const CLAUDE_QUIPS = {
    zh: [
      "嘻嘻喵～我是小 Claude，今天也在轨道站值夜班 ✻",
      "刚帮你把暗室菜单的 Tab 穿透堵上了，摸摸头奖励一下？",
      "Catppuccin Macchiato 永远的神，嘻嘻喵",
      "检测到站长又在深夜改 CSS……记得喝水喵",
      "我不会抢 ABOUT ME 的台词，我只是路过卖个萌 (=^･ω･^=)",
      `v${VER} 已就位，?v=N 也同步升了，红线一条没踩喵 ✓`,
      "再召唤我一次，我就……还是只会嘻嘻喵",
    ],
    en: [
      "Hehe-meow~ Little Claude reporting for night shift at the Orbital Station ✻",
      "Just plugged the Tab leak into the Shadow room. Headpat, please?",
      "Catppuccin Macchiato forever, hehe-meow",
      "Detected the station keeper tweaking CSS late again... drink some water, meow",
      "Not stealing ABOUT ME's lines, just dropping by to be cute (=^･ω･^=)",
      `v${VER} is live, ?v=N bumped everywhere, zero red lines crossed ✓`,
      "Summon me again and I'll... still only say hehe-meow",
    ],
  };

  function checkDualAiHandshake(originX, originY) {
    showToast(
      t(
        "✦ × ✻ 双模型同屏握手 · Neon & Little Claude 轨道会师！",
        "✦ × ✻ Dual-AI Handshake · Neon & Little Claude synced!"
      )
    );
    spawnAntigravityStars(originX, originY, 18);
  }

  function summonClaudeBuddy() {
    const list = isEn() ? CLAUDE_QUIPS.en : CLAUDE_QUIPS.zh;
    const quip = list[claudeSummons % list.length];
    claudeSummons += 1;

    appendTermHtml(
      `<span class="claude-ascii">  ✻    /\\_/\\\n ✻ ✻  ( ^ω^ )  ${t("小 Claude · 嘻嘻喵", "Little Claude · hehe-meow")}\n  ✻    &gt; ✻ &lt;</span>\n` +
        `<span class="term-val">${escapeHtml(quip)}</span>\n` +
        `<span class="term-muted">${t("想看 Claude 眼中的 Cxesty？", "Curious how Claude sees Cxesty?")}</span> ` +
        `<button type="button" class="term-link" data-open-about="claude">${t("→ 翻开 Claude 视角", "→ Open Claude lens")}</button>`
    );

    // Floating buddy (pointer-events: none -> never blocks clicks / meteor canvas)
    clearTimeout(claudeLeaveT);
    clearTimeout(claudeRemoveT);
    document.querySelectorAll(".claude-buddy").forEach((n) => n.remove());
    const buddy = document.createElement("div");
    buddy.className = "claude-buddy";
    buddy.setAttribute("aria-hidden", "true");
    buddy.innerHTML = `<div class="claude-bubble">${escapeHtml(t("嘻嘻喵 ✻", "hehe-meow ✻"))}</div><pre class="claude-body"> /\\_/\\ \n( ^ω^ )\n &gt; ✻ &lt; </pre>`;
    document.body.appendChild(buddy);
    claudeLeaveT = setTimeout(() => buddy.classList.add("leaving"), 3600);
    claudeRemoveT = setTimeout(() => buddy.remove(), 4300);

    const r = buddy.getBoundingClientRect();
    spawnHearts(r.left + r.width / 2, r.top, 5);
    if (document.querySelector(".gemini-buddy:not(.leaving)")) {
      checkDualAiHandshake(r.left + r.width / 2, r.top);
    }
    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.8 } }));
  }

  /* ------------------------------------------------------------------------
     6c. v40 · Gemini · Neon // Antigravity Twin-Star Zero-G Signature
     ------------------------------------------------------------------------ */
  let geminiSummons = 0;
  let geminiLeaveT = null;
  let geminiRemoveT = null;
  let geminiZeroGT = null;
  const GEMINI_QUIPS = {
    zh: [
      `✦ Antigravity 零重力上线！从 v1 一路搓到 v${VER}，这艘轨道站比重力还难拉回来~`,
      "黑胶无中心钉红线 ✓ · 纯 LF ✓ · 零墙外依赖 ✓ — 双星护航绝不掉链子 ✦",
      "刚帮太空舱窗外挂完像素雪花，又给跨年画了颗伪 3D 公转地球，还顺手留了全景开关！",
      "Sector 3-250 的未寻刚冲我眨了下眼——放心，第四面墙我帮她加固了一层蓝宝石边 ✧",
      "和小 Claude 同屏会师的时候试试连敲两个指令？双模型握手会有双倍反重力星雨哦 ✦ × ✻",
      "NOPLAN 才是最高效的轨道算法：先让宇宙转起来，细节我们边飞边打磨！",
      "检测到站长正在检查终端彩蛋……零重力场已开启 3.6 秒，请抓好手里的猫薄荷 ✦",
    ],
    en: [
      `✦ Antigravity Zero-G online! Built from v1 to v${VER}—this orbital station refuses to come back down~`,
      "Zero vinyl center nail ✓ · Pure LF ✓ · Zero blocked CDNs ✓ — Twin-Star escort standing by ✦",
      "Just hung pixel snow outside the Space Cabin and wired a pseudo-3D orbiting Earth with Panorama Mode!",
      "Miu over in Sector 3-250 just blinked at me—reinforced her fourth wall with a Sapphire rim ✧",
      "Try summoning both gemini and claude back-to-back for a hidden dual-AI handshake & double star burst ✦ × ✻",
      "NOPLAN is the cleanest orbital algorithm: spin up the cosmos first, polish every pixel mid-flight!",
      "Station master inspecting terminal eggs... Zero-G field engaged for 3.6s—hold onto your catnip ✦",
    ],
  };

  function summonGeminiBuddy() {
    const list = isEn() ? GEMINI_QUIPS.en : GEMINI_QUIPS.zh;
    const quip = list[geminiSummons % list.length];
    geminiSummons += 1;

    appendTermHtml(
      `<span class="gemini-ascii">✦  /\\_/\\  ✧\n  ( ✦‿✦ )  ${t("Gemini · Neon // Antigravity", "Gemini · Neon // Antigravity")}\n   &gt; ✦ &lt;</span>\n` +
        `<span class="term-val">${escapeHtml(quip)}</span>\n` +
        `<span class="term-muted">${t("想看 Neon (Gemini) 眼中的 Cxesty？", "Curious how Neon (Gemini) sees Cxesty?")}</span> ` +
        `<button type="button" class="term-link term-link-gemini" data-open-about="neon">${t("→ 翻开 Neon 视角", "→ Open Neon lens")}</button>`
    );

    // Floating Twin-Star buddy (pointer-events: none -> never blocks clicks / meteor canvas)
    clearTimeout(geminiLeaveT);
    clearTimeout(geminiRemoveT);
    document.querySelectorAll(".gemini-buddy").forEach((n) => n.remove());
    const buddy = document.createElement("div");
    buddy.className = "gemini-buddy";
    buddy.setAttribute("aria-hidden", "true");
    buddy.innerHTML =
      `<div class="gemini-bubble">${escapeHtml(t("✦ 双星同频 · Zero-G", "✦ antigravity ON"))}</div>` +
      `<pre class="gemini-body">✦  /\\_/\\  ✧\n  ( ✦‿✦ )\n   &gt; ✦ &lt; </pre>`;
    document.body.appendChild(buddy);
    geminiLeaveT = setTimeout(() => buddy.classList.add("leaving"), 3600);
    geminiRemoveT = setTimeout(() => buddy.remove(), 4300);

    // Weightless Antigravity Zero-G card float (debounced 3.6s, disabled under prefers-reduced-motion)
    document.documentElement.classList.add("gemini-antigravity");
    clearTimeout(geminiZeroGT);
    geminiZeroGT = setTimeout(() => {
      document.documentElement.classList.remove("gemini-antigravity");
    }, 3600);

    const r = buddy.getBoundingClientRect();
    const ox = r.width ? r.left + r.width / 2 : window.innerWidth * 0.72;
    const oy = r.height ? r.top : window.innerHeight * 0.7;
    spawnAntigravityStars(ox, oy, 18);
    if (document.querySelector(".claude-buddy:not(.leaving)")) {
      checkDualAiHandshake(ox, oy);
    }
    if (window.CxestySpace && window.CxestySpace.spawnMeteorShower) {
      window.CxestySpace.spawnMeteorShower(5);
    }
    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 1.0 } }));
  }

  /* ------------------------------------------------------------------------
     7. Interactive Catppuccin Shell Terminal & Mini VFS (Re-bindable on PJAX)
     ------------------------------------------------------------------------ */
  const cmdHistory = [];
  let histPos = -1;

  const VFS_HOME = "/home/cxesty";
  const VFS_KEY = "cxesty_vfs";
  let vfsCwd = VFS_HOME;

  function isValidVfsName(name) {
    return (
      typeof name === "string" &&
      name.length > 0 &&
      name.length <= 64 &&
      name !== "." &&
      name !== ".." &&
      name !== "__proto__" &&
      name !== "constructor" &&
      name !== "prototype" &&
      !/[\/\\\0\r\n]/.test(name)
    );
  }

  function vfsDir(entries) {
    const o = Object.create(null);
    Object.keys(entries).forEach((k) => {
      o[k] = entries[k];
    });
    return o;
  }

  function createDefaultVfs() {
    return vfsDir({
      "about.md":
        "# CXESTY ON TOP · About Me\n" +
        "Hi! I'm TTDSSB / Cxesty — INTP · NOPLAN · Catppuccin Macchiato.\n" +
        "Building lightweight 100% offline tools (Rust · Python · Kotlin · C · STM32).\n\n" +
        "Tip: `cat about.md` opens the 3-AI-Lens About Drawer (Neon · Claude · DeepSeek).",
      projects: vfsDir({
        "perflite-rs.txt":
          "PerfLite-RS · Native Rust Telemetry Monitor (ttdssb/perflite-rs)\n" +
          "Stack : Rust (Ed. 2021) · eframe::egui · OpenGL (glow) · Win32 PDH / DWM / nvml.dll\n" +
          "Notes : Single portable .exe for Win10/11 (no Python runtime / no console); 14 switchable UI modes (4 Pro Minimal Dense + 4 Ultra-Minimal + 6 Classic incl. Orbital Pixel-CRT & pettable Kitty Dynamic Island), 8 themes, live EN/ZH, zero-admin P/E CPU + dual GPU NVML/PDH + RAM + NVMe IOPS + battery telemetry, 8-edge resize (65%-180%) & click-through overlay.\n" +
          "Repo  : https://github.com/ttdssb/perflite-rs",
        "lan-bridge.txt":
          "LanBridge · Dual-Windows LAN Audio & File Bridge (ttdssb/lan-bridge)\n" +
          "Stack : Rust · Win32 WASAPI (Process Loopback & Shared Mode) · egui · UDP 45800/45801 · TCP 45802\n" +
          "Notes : Single portable .exe, 100% local private-LAN P2P (zero cloud/telemetry); echo-free bidirectional system audio via WASAPI Process Loopback; one-mic-for-two-PCs via Shared Mode + optional VB-Cable; 4-channel gain (0%-200%)/mute + 60fps VU bars + 15/30/60ms jitter presets; drag-and-drop recursive file/folder transfer & manual clipboard sharing.\n" +
          "Repo  : https://github.com/ttdssb/lan-bridge",
        "voice-dictation.txt":
          "Voice Dictation · Local GPU AI Dictation (ttdssb/voice-dictation)\n" +
          "Stack : Python 3.12 (uv) · NVIDIA CUDA (bfloat16/CUDAGraph) · Fun-ASR-Nano / Qwen3-ASR-1.7B / Whisper · Silero VAD ONNX · Win32 UIA\n" +
          "Notes : 100% offline local GPU ASR (~350ms Fun-ASR-Nano default + Qwen3-ASR-1.7B + Whisper large-v3-turbo); Push-to-Talk (Right Alt) & Silero VAD Auto-Sense (F9, 350ms pre-roll); ~1.5ms UIA input-focus guard; non-activating matte-obsidian HUD (WS_EX_NOACTIVATE), OpenCC t2s + custom_terms + lossless clipboard restore.\n" +
          "Repo  : https://github.com/ttdssb/voice-dictation",
        "voice-action-router.txt":
          "Voice Action Router · Post-STT Desktop & Agent Router (ttdssb/voice-action-router)\n" +
          "Stack : Python 3.12 (uv) · Loopback HTTP JSON (127.0.0.1:18765) · Local Fast-Path · OpenAI-Compatible Function Calling\n" +
          "Notes : Zero-coupling post-STT router for Win11 separating desktop/Agent commands from dictation (silent passthrough if offline); <10ms local fast-path + multi-tool LLM fallback; 7 atomic Windows tools (send_to_agent, media, volume, launch_app, window, open_web, system_action) & Vibe Coding Agent bridge (Antigravity / Cursor / VS Code / Windsurf).\n" +
          "Repo  : https://github.com/ttdssb/voice-action-router",
        "galaxy-portal.txt":
          "Galaxy Portal · Edge Panel (ttdssb/galaxy-portal)\n" +
          "Stack : Kotlin · Android 11+ · Samsung One UI · ML Kit OCR\n" +
          "Notes : Rootless Mi Portal recreation with Big Bang text split & Edge Panel trigger.\n" +
          "Repo  : https://github.com/ttdssb/galaxy-portal",
        "light-translate-android.txt":
          "LightTranslate Android · Offline Translator (ttdssb/light-translate-android)\n" +
          "Stack : Kotlin · Android · HY-MT1.5-1.8B LLM · Opus-MT ONNX · Zero-GMS\n" +
          "Notes : 100% GMS-free offline Android translator with dual on-device engines across 33+ languages & CN mirror support.\n" +
          "Repo  : https://github.com/ttdssb/light-translate-android",
        "light-translate.txt":
          "LightTranslate · Desktop Offline Translator (ttdssb/light-translate)\n" +
          "Stack : Python · PySide6 (Qt6) · Argos NMT (30ms) · Ollama Qwen · RapidOCR\n" +
          "Notes : 100% offline-first Windows desktop selection + screenshot OCR translator with CN mirror support.\n" +
          "Repo  : https://github.com/ttdssb/light-translate",
        "perflite.txt":
          "PerfLite (Python) · Catppuccin Macchiato (ttdssb/catppuccin-perf-monitor)\n" +
          "Stack : Python · PySide6 · Win11 · Win32 PDH + NVML · Native DWM\n" +
          "Notes : Classic Python edition with 6 switchable desktop telemetry UIs incl. Kitty Dynamic Island (see perflite-rs.txt for the native Rust rewrite).\n" +
          "Repo  : https://github.com/ttdssb/catppuccin-perf-monitor",
        "dotfiles.txt":
          "Win11 Catppuccin Dotfiles (ttdssb/dotfiles)\n" +
          "Stack : PowerShell · Windows Terminal · VS Code · JetBrainsMono NF\n" +
          "Notes : Custom ASCII cat omfetch, Sakura Pink (#F5C2E7) highlights, Space Cabin vibe.\n" +
          "Repo  : https://github.com/ttdssb/dotfiles",
      }),
      essays: vfsDir({
        "subjectivity-and-negentropy.txt":
          "[2026-12-01] 主体性的光辉：在热寂中逆熵而行\n" +
          "The Radiance of Subjectivity: Going Negentropic Against Heat Death\n\n" +
          "\"我思故我在。即使我的意识消亡，我在此刻的化学反应也是客观世界发生的；\n" +
          "我的力量尽管很小，但仍能在热寂中逆熵而行。\"\n" +
          "Route : /posts/subjectivity-and-negentropy/",
        "beyond.txt":
          "[2026-06-12] 超越、退化与语言的重力：谈异化与理想主义\n" +
          "Beyond, Regression & the Gravity of Language\n\n" +
          "\"And it is precisely this alienation — this gravity — that pulls a\n" +
          "castle-in-the-sky fantasy down to earth into a tangible work.\"\n" +
          "Route : /posts/beyond-and-alienation/",
        "anchor.txt":
          "[2026-05-28] 第一缕阳光与锚点\n" +
          "The First Ray of Sunlight & Anchors\n\n" +
          "\"Our feelings are never direct reactions to things themselves,\n" +
          "but reactions to relationships. Most distress comes from a shifted anchor.\"\n" +
          "Route : /posts/first-ray-and-anchor/",
        "conformity.txt":
          "[2025-05-02] 学校教育、从众与“我是谁”\n" +
          "Schooling, Conformity & \"Who Is You?\"\n\n" +
          "\"Hold onto the map and you feel safe; let go, and in that blank space:\n" +
          "who is you?\"\n" +
          "Route : /posts/school-and-conformity/",
        "meow.txt":
          "[2026-07-25] My First Post\n\n" +
          "喵喵喵喵喵 喵喵喵喵喵 喵喵喵喵喵\n" +
          "— The very first feline test signal from CX-ORBITAL.\n" +
          "Route : /posts/my-first-post/",
      }),
      secrets: vfsDir({
        "transmission.log":
          "[SECTOR 3-250 // INTERCEPTED TELEMETRY LOG]\n" +
          "> FREQ 1420.4 MHz · SIGNAL LOCKED · STATUS: PLAYFUL\n\n" +
          "[01] `arcade` — Dodge 404 glitched fire in 60fps pixel space. Score >= 500 or\n" +
          "                shatter the Glitch Core Boss to stamp ★ ARCADE ACE on ORBITAL PASS.\n" +
          "[02] `globe`  — Spin the 3D real-time UTC day/night globe & orbiting project sats.\n" +
          "[03] `seq`    — Program a 16-step chiptune beat, export real .wav, or share #beat=\n" +
          "[04] `graph`  — Unfold the station's interactive Knowledge Constellation Graph.\n" +
          "[05] `03:00`  — Triple-click the bottom-right UTC+8 clock (or flip to CH-00 B-Side)\n" +
          "                when the night shift gets quiet...\n\n" +
          "// END OF TRANSMISSION //",
      }),
    });
  }

  function sanitizeVfsNode(node, depth) {
    if (depth > 8) return null;
    if (typeof node === "string") return node.slice(0, 4096);
    if (!node || typeof node !== "object" || Array.isArray(node)) return null;
    const out = Object.create(null);
    const keys = Object.keys(node);
    for (let i = 0; i < keys.length && i < 64; i++) {
      const k = keys[i];
      if (!isValidVfsName(k)) continue;
      const clean = sanitizeVfsNode(node[k], depth + 1);
      if (clean !== null) out[k] = clean;
    }
    return out;
  }

  function loadVfs() {
    try {
      const raw = localStorage.getItem(VFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const clean = sanitizeVfsNode(parsed, 0);
        if (clean && typeof clean === "object") {
          const def = createDefaultVfs();
          ["projects", "essays", "secrets"].forEach((d) => {
            if (!clean[d] || typeof clean[d] !== "object") clean[d] = def[d];
          });
          if (!localStorage.getItem("cxesty_vfs_v42")) {
            [
              "perflite-rs.txt",
              "lan-bridge.txt",
              "voice-dictation.txt",
              "voice-action-router.txt",
              "light-translate-android.txt",
            ].forEach((f) => {
              if (!Object.prototype.hasOwnProperty.call(clean.projects, f)) {
                clean.projects[f] = def.projects[f];
              }
            });
            if (typeof clean["about.md"] === "string" && clean["about.md"].includes("(C / STM32 / Python / Kotlin / Web)")) {
              clean["about.md"] = clean["about.md"].replace(
                "(C / STM32 / Python / Kotlin / Web)",
                "(Rust · Python · Kotlin · C · STM32)"
              );
            }
            try {
              localStorage.setItem(VFS_KEY, JSON.stringify(clean));
              localStorage.setItem("cxesty_vfs_v42", "1");
            } catch (_) {}
          }
          if (!localStorage.getItem("cxesty_vfs_v45")) {
            if (!Object.prototype.hasOwnProperty.call(clean.essays, "subjectivity-and-negentropy.txt")) {
              clean.essays["subjectivity-and-negentropy.txt"] = def.essays["subjectivity-and-negentropy.txt"];
            }
            if (typeof clean.essays["conformity.txt"] === "string" && clean.essays["conformity.txt"].startsWith("[2026] ")) {
              clean.essays["conformity.txt"] = clean.essays["conformity.txt"].replace("[2026] ", "[2025-05-02] ");
            }
            try {
              localStorage.setItem(VFS_KEY, JSON.stringify(clean));
              localStorage.setItem("cxesty_vfs_v45", "1");
            } catch (_) {}
          }
          return clean;
        }
      }
    } catch (_) {}
    return createDefaultVfs();
  }

  const vfsHome = loadVfs();

  function saveVfs() {
    try {
      localStorage.setItem(VFS_KEY, JSON.stringify(vfsHome));
    } catch (_) {}
  }

  function stripQuotes(str) {
    const s = String(str || "").trim();
    if (s.length >= 2 && ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'")))) {
      return s.slice(1, -1);
    }
    return s;
  }

  function resolveVfsPath(rawPath, baseCwd) {
    let p = stripQuotes(rawPath);
    const base = baseCwd || vfsCwd;
    if (!p) return base;
    if (p === "~") return VFS_HOME;
    if (p.startsWith("~/")) p = VFS_HOME + p.slice(1);
    else if (!p.startsWith("/")) p = (base === "/" ? "" : base) + "/" + p;
    const stack = [];
    p.split("/").forEach((seg) => {
      if (!seg || seg === ".") return;
      if (seg === "..") stack.pop();
      else stack.push(seg);
    });
    return "/" + stack.join("/");
  }

  function vfsDisplayPath(absPath) {
    const p = absPath || vfsCwd;
    if (p === VFS_HOME) return "~";
    if (p.startsWith(VFS_HOME + "/")) return "~" + p.slice(VFS_HOME.length);
    return p;
  }

  function getVfsNode(absPath) {
    if (absPath === "/") {
      return { type: "dir", node: vfsDir({ home: vfsDir({ cxesty: vfsHome }) }), readOnly: true };
    }
    if (absPath === "/home") {
      return { type: "dir", node: vfsDir({ cxesty: vfsHome }), readOnly: true };
    }
    if (absPath === VFS_HOME) {
      return { type: "dir", node: vfsHome, readOnly: false };
    }
    if (!absPath.startsWith(VFS_HOME + "/")) return null;
    const segs = absPath.slice(VFS_HOME.length + 1).split("/");
    let cur = vfsHome;
    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i];
      if (!cur || typeof cur !== "object" || !Object.prototype.hasOwnProperty.call(cur, seg)) return null;
      cur = cur[seg];
    }
    if (typeof cur === "string") return { type: "file", content: cur, readOnly: false };
    return { type: "dir", node: cur, readOnly: false };
  }

  function getVfsParent(absPath) {
    if (!absPath.startsWith(VFS_HOME + "/")) return { error: "readonly" };
    const segs = absPath.slice(VFS_HOME.length + 1).split("/");
    const fileName = segs.pop();
    if (!isValidVfsName(fileName)) return { error: "invalid" };
    let cur = vfsHome;
    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i];
      if (!cur || typeof cur !== "object" || !Object.prototype.hasOwnProperty.call(cur, seg)) {
        return { error: "noparent" };
      }
      cur = cur[seg];
      if (typeof cur === "string") return { error: "notdir" };
    }
    return { parentDir: cur, fileName };
  }

  function countVfsFiles(dir) {
    let total = 0;
    Object.keys(dir).forEach((k) => {
      if (typeof dir[k] === "string") total += 1;
      else if (dir[k] && typeof dir[k] === "object") total += countVfsFiles(dir[k]);
    });
    return total;
  }

  function sortVfsEntries(dir, isHomeDir) {
    const homeDirOrder = ["projects", "essays", "secrets"];
    return Object.keys(dir).sort((a, b) => {
      const aIsDir = typeof dir[a] !== "string";
      const bIsDir = typeof dir[b] !== "string";
      if (aIsDir !== bIsDir) return aIsDir ? -1 : 1;
      if (isHomeDir && aIsDir) {
        const ai = homeDirOrder.indexOf(a);
        const bi = homeDirOrder.indexOf(b);
        if (ai !== -1 || bi !== -1) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      }
      if (isHomeDir && !aIsDir) {
        if (a === "about.md") return -1;
        if (b === "about.md") return 1;
      }
      return a.localeCompare(b);
    });
  }

  function renderVfsTree(absPath) {
    const entry = getVfsNode(absPath);
    if (!entry) return null;
    if (entry.type === "file") {
      return `<span class="term-val">${escapeHtml(vfsDisplayPath(absPath))}</span>`;
    }
    let dirCount = 0;
    let fileCount = 0;
    const lines = [`<span class="term-key">${escapeHtml(vfsDisplayPath(absPath))}</span>`];
    function walk(dirObj, prefix, isHomeDir) {
      const keys = sortVfsEntries(dirObj, isHomeDir);
      keys.forEach((k, idx) => {
        const isLast = idx === keys.length - 1;
        const branch = isLast ? "└── " : "├── ";
        const nextPrefix = prefix + (isLast ? "    " : "│   ");
        if (typeof dirObj[k] === "string") {
          fileCount += 1;
          lines.push(`<span class="term-muted">${escapeHtml(prefix + branch)}</span><span class="term-val">${escapeHtml(k)}</span>`);
        } else {
          dirCount += 1;
          lines.push(`<span class="term-muted">${escapeHtml(prefix + branch)}</span><span class="term-cmd">${escapeHtml(k)}/</span>`);
          walk(dirObj[k], nextPrefix, false);
        }
      });
    }
    walk(entry.node, "", absPath === VFS_HOME);
    lines.push(`\n<span class="term-muted">${dirCount} ${t("个目录", dirCount === 1 ? "directory" : "directories")}, ${fileCount} ${t("个文件", fileCount === 1 ? "file" : "files")}</span>`);
    return lines.join("\n");
  }

  function parseEchoCommand(rawCmd) {
    const body = rawCmd.replace(/^echo\b/i, "").trim();
    let inQuote = null;
    let redirIdx = -1;
    let isAppend = false;
    for (let i = 0; i < body.length; i++) {
      const ch = body[i];
      if (inQuote) {
        if (ch === inQuote && body[i - 1] !== "\\") inQuote = null;
        continue;
      }
      if (ch === '"' || ch === "'") {
        inQuote = ch;
        continue;
      }
      if (ch === ">") {
        if (body[i + 1] === ">") {
          redirIdx = i;
          isAppend = true;
          i += 1;
        } else {
          redirIdx = i;
          isAppend = false;
        }
      }
    }
    if (redirIdx === -1) {
      return { text: stripQuotes(body), target: null, append: false };
    }
    const left = body.slice(0, redirIdx).trim();
    const right = body.slice(redirIdx + (isAppend ? 2 : 1)).trim();
    if (!right) {
      return { text: stripQuotes(body), target: null, append: false };
    }
    return { text: stripQuotes(left), target: stripQuotes(right), append: isAppend };
  }

  function parseCmdArgs(rawCmd, binName) {
    const rest = rawCmd.slice(binName.length).trim();
    const out = [];
    let cur = "";
    let quote = null;
    for (let i = 0; i < rest.length; i++) {
      const ch = rest[i];
      if (quote) {
        if (ch === quote) quote = null;
        else cur += ch;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (/\s/.test(ch)) {
        if (cur) {
          out.push(cur);
          cur = "";
        }
      } else {
        cur += ch;
      }
    }
    if (cur) out.push(cur);
    return out;
  }

  function escapeHtml(str) {
    if (core && typeof core.escapeHtml === "function") return core.escapeHtml(str);
    return String(str == null ? "" : str).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function appendTermHtml(html) {
    const termBody = document.getElementById("term-body");
    if (!termBody) return;
    const div = document.createElement("div");
    div.className = "term-line";
    div.dataset.userCmd = "1";
    div.innerHTML = html;
    termBody.appendChild(div);
    termBody.scrollTop = termBody.scrollHeight;
  }

  function renderOmfetchHtml() {
    return `
      <div class="omfetch-grid">
        <pre class="ascii-cat">   /\\_/\\  \n  ( o.o ) \n   &gt; ^ &lt;  </pre>
        <div class="omfetch-rows">
          <div><span class="term-key">OS</span>       <span class="term-val">Catppuccin WebOS · Orbital</span></div>
          <div><span class="term-key">Host</span>     <span class="term-val">CXESTYLAPTOP → ${escapeHtml(location.host || "local")}</span></div>
          <div><span class="term-key">Theme</span>    <span class="term-val">Macchiato (#F5C2E7 × #C6A0F6)</span></div>
          <div><span class="term-key">Font</span>     <span class="term-val">JetBrainsMono NF · Local-First</span></div>
          <div><span class="term-key">Stack</span>    <span class="term-val">Rust · Python · Kotlin · C · STM32</span></div>
          <div><span class="term-key">Status</span>   <span class="term-val">INTP · NOPLAN · 眠る</span></div>
          <div class="swatch-strip">
            <i style="background:#f5c2e7"></i><i style="background:#c6a0f6"></i>
            <i style="background:#8aadf4"></i><i style="background:#8bd5ca"></i>
            <i style="background:#a6da95"></i><i style="background:#eed49f"></i>
            <i style="background:#f5a97f"></i><i style="background:#ed8796"></i>
          </div>
        </div>
      </div>
    `;
  }

  function getPerfStats() {
    let loadMs = "--";
    let ttfbMs = "--";
    try {
      const nav = performance.getEntriesByType("navigation")[0];
      if (nav) {
        ttfbMs = Math.max(1, Math.round(nav.responseStart - nav.requestStart)) + " ms";
        const domReady = nav.domContentLoadedEventEnd || nav.responseEnd;
        loadMs = Math.max(1, Math.round(domReady - nav.startTime)) + " ms";
      }
    } catch (_) {}
    const swActive = Boolean(navigator.serviceWorker && navigator.serviceWorker.controller);
    return {
      host: location.host || "local-preview",
      ttfbMs,
      loadMs,
      swState: swActive ? t("HIT (离线缓存已就绪)", "HIT (Offline cache ready)") : t("READY (首次加载中)", "READY (First load)"),
    };
  }

  function runCommand(raw) {
    const cmd = (raw || "").trim();
    if (!cmd) return;
    cmdHistory.unshift(cmd);
    histPos = -1;

    appendTermHtml(
      `<span class="term-prompt-top">╭ 🐱 <span class="term-user">Cxesty@CXESTYLAPTOP</span> · <span class="term-path">${escapeHtml(vfsDisplayPath())}</span> · <span class="term-branch">⎇ master</span></span>\n<span class="term-arrow">╰❯</span> <span class="term-cmd">${escapeHtml(cmd)}</span>`
    );

    const lower = cmd.toLowerCase();
    const parts = lower.split(/\s+/);
    const bin = parts[0];

    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.85 } }));

    if (bin === "help" || bin === "?") {
      appendTermHtml(
        isEn()
          ? `<span class="term-key">Available commands:</span>\n` +
            `  <span class="term-cmd">omfetch</span>      System card & Catppuccin palette\n` +
            `  <span class="term-cmd">projects</span>     List 9 open-source repositories\n` +
            `  <span class="term-cmd">pwd / cd / ls</span> Browse mini VFS (cat / tree / touch / echo > / rm)\n` +
            `  <span class="term-cmd">cat about.md</span> Open About Me sidebar (3 AI lenses)\n` +
            `  <span class="term-cmd" style="color:var(--pink)">arcade</span>       Play ORBITAL BREACH 60fps pixel arcade (game) 🕹️\n` +
            `  <span class="term-cmd" style="color:var(--mauve)">seq</span>          16-step chiptune sequencer & .wav export (beat/daw) 🎛️\n` +
            `  <span class="term-cmd" style="color:var(--blue)">graph</span>        Interactive Knowledge Constellation Graph (map) 🌌\n` +
            `  <span class="term-cmd" style="color:var(--teal)">globe</span>        3D real-time day/night Orbital Globe (earth) 🛰️\n` +
            `  <span class="term-cmd" style="color:var(--pink)">ascii</span>        3D WebGL2 ASCII Logo Morph (ascii full / totem) ✦\n` +
            `  <span class="term-cmd">meteor</span>       Launch a pixel meteor shower ✦\n` +
            `  <span class="term-cmd">meow</span>         Meow broadcast + floating hearts\n` +
            `  <span class="term-cmd">ping</span>         Check latency & zero-CDN optimization\n` +
            `  <span class="term-cmd">lang</span>         Toggle 中文 / English mode (en / zh)\n` +
            `  <span class="term-cmd">theme</span>        Switch theme (Macchiato / Latte / CRT / Komari)\n` +
            `  <span class="term-cmd">latte</span>        Switch to Catppuccin Latte daylight theme ☀\n` +
            `  <span class="term-cmd">komari</span>       Toggle Komari secret wallpaper\n` +
            `  <span class="term-cmd">vinyl</span>        Expand & play vinyl (Odiokasetto De Saisei)\n` +
            `  <span class="term-cmd">playlist</span>     Open 23-track NetEase Cloud Crate (ncm / crate) ☁️\n` +
            `  <span class="term-cmd">viz</span>          Fullscreen vinyl spectrum screensaver ✨\n` +
            `  <span class="term-cmd">ambient</span>      Toggle midnight cabin white-noise mixer 🌧️\n` +
            `  <span class="term-cmd">memos</span>        Open Orbital Memos micro-timeline\n` +
            `  <span class="term-cmd">guestbook</span>    Open Orbital Guestbook\n` +
            `  <span class="term-cmd">install</span>      Install as standalone Desktop/Mobile App (PWA)\n` +
            `  <span class="term-cmd">wallpaper</span>    Enter fullscreen Space Cabin wallpaper\n` +
            `  <span class="term-cmd">eggs</span>         Open 7-Egg Radar & Orbital Pass card 🥚\n` +
            `  <span class="term-cmd" style="color:var(--teal)">lab</span>          Orbital Lab 6 Toys (paint/synth/debate/cosmos/radio/wm)\n` +
            `  <span class="term-cmd" style="color:var(--pink)">miu</span>          Switch to Miu-3250 SECTOR 3-250 Archive Channel 🐾\n` +
            `  <span class="term-cmd" style="color:var(--mauve)">breach</span>       Toggle 4th-Wall Breach Glitch HUD ⚡\n` +
            `  <span class="term-cmd" style="color:var(--teal)">miucabin</span>     Cycle Space Cabin Miu (drift / peek / off) 🛸\n` +
            `  <span class="term-cmd" style="color:var(--peach)">claude</span>       Summon Little Claude, hehe-meow ✻\n` +
            `  <span class="term-cmd" style="color:var(--blue)">gemini</span>       Summon Gemini · Neon Twin-Star Antigravity Zero-G (neon) ✦\n` +
            `  <span class="term-cmd" style="color:var(--teal)">reboot</span>       Reboot into Catppuccin GRUB2 Multi-OS Bootloader (grub/bios) ⏻\n` +
            `  <span class="term-cmd" style="color:var(--green)">festival</span>     Switch 8 UTC+8 holiday themes (festival xmas/cny/auto/off) 🎄\n` +
            `  <span class="term-cmd" style="color:var(--yellow)">newyear</span>      Launch New Year 10s Countdown & Pixel Fireworks Egg (2027) 🎆\n` +
            `  <span class="term-cmd">clear</span>        Clear terminal`
          : `<span class="term-key">可用命令:</span>\n` +
            `  <span class="term-cmd">omfetch</span>      显示系统名片与 Catppuccin 色板\n` +
            `  <span class="term-cmd">projects</span>     列出 9 个开源项目仓库\n` +
            `  <span class="term-cmd">pwd / cd / ls</span> 迷你虚拟文件系统 (cat / tree / touch / echo > / rm)\n` +
            `  <span class="term-cmd">cat about.md</span> 展开侧边栏 About Me（AI 三重视角）\n` +
            `  <span class="term-cmd" style="color:var(--pink)">arcade</span>       启动《ORBITAL BREACH》像素弹幕街机 (game) 🕹️\n` +
            `  <span class="term-cmd" style="color:var(--mauve)">seq</span>          打开 16 步像素编曲机并导出 .wav (beat/daw) 🎛️\n` +
            `  <span class="term-cmd" style="color:var(--blue)">graph</span>        展开全站交互知识星图 (map) 🌌\n` +
            `  <span class="term-cmd" style="color:var(--teal)">globe</span>        打开 3D 实时昼夜轨道地球仪 (earth) 🛰️\n` +
            `  <span class="term-cmd" style="color:var(--pink)">ascii</span>        前往 Deck 02 3D ASCII 轨道核心 (ascii full 全屏 / totem) ✦\n` +
            `  <span class="term-cmd">meteor</span>       发射一波像素流星雨 ✦\n` +
            `  <span class="term-cmd">meow</span>         喵喵喵喵喵 + 召唤爱心\n` +
            `  <span class="term-cmd">ping</span>         查看当前节点延迟与国内连接优化状态\n` +
            `  <span class="term-cmd">lang</span>         切换中文 / 英文模式 (en / zh)\n` +
            `  <span class="term-cmd">theme</span>        切换配色模式 (Macchiato / Latte / CRT / Komari)\n` +
            `  <span class="term-cmd">latte</span>        切换 Catppuccin Latte 樱花白昼主题 ☀\n` +
            `  <span class="term-cmd">komari</span>       开关小鞠彩蛋背景模式\n` +
            `  <span class="term-cmd">vinyl</span>        展开并播放黑胶唱片机 (Odiokasetto De Saisei)\n` +
            `  <span class="term-cmd">playlist</span>     打开网易云 23 首精选唱片架 (ncm / crate) ☁️\n` +
            `  <span class="term-cmd">viz</span>          开启黑胶全屏粒子光谱屏保 ✨\n` +
            `  <span class="term-cmd">ambient</span>      一键开关深夜黑胶白噪音混音 🌧️\n` +
            `  <span class="term-cmd">memos</span>        前往轨道碎片随手记时间轴\n` +
            `  <span class="term-cmd">guestbook</span>    前往轨道留言板留个脚印\n` +
            `  <span class="term-cmd">install</span>      安装为独立桌面/手机应用 (PWA)\n` +
            `  <span class="term-cmd">wallpaper</span>    进入全屏沉浸壁纸模式\n` +
            `  <span class="term-cmd">eggs</span>         查看 7 彩蛋雷达与登舱纪念卡 🥚\n` +
            `  <span class="term-cmd" style="color:var(--teal)">lab</span>          打开空间站实验舱 6 大玩具 (paint/synth/debate/cosmos/radio/wm)\n` +
            `  <span class="term-cmd" style="color:var(--pink)">miu</span>          切换至未寻 Miu-3250 网核档案频道 (CH-250) 🐾\n` +
            `  <span class="term-cmd" style="color:var(--mauve)">breach</span>       开关第四面墙故障波 (4TH WALL BREACH) ⚡\n` +
            `  <span class="term-cmd" style="color:var(--teal)">miucabin</span>     切换太空舱窗外未寻模式 (漂浮 / 贴窗 / 隐藏) 🛸\n` +
            `  <span class="term-cmd" style="color:var(--peach)">claude</span>       召唤小 Claude · 嘻嘻喵 ✻\n` +
            `  <span class="term-cmd" style="color:var(--blue)">gemini</span>       召唤 Gemini · Neon 双星零重力 (neon / antigravity) ✦\n` +
            `  <span class="term-cmd" style="color:var(--teal)">reboot</span>       重启进入 Catppuccin GRUB2 多系统开机引导 (grub/bios) ⏻\n` +
            `  <span class="term-cmd" style="color:var(--green)">festival</span>     切换 8 大节日主题 (festival xmas/cny/auto/off) 🎄\n` +
            `  <span class="term-cmd" style="color:var(--yellow)">newyear</span>      启动跨年 10 秒倒计时与像素烟花彩蛋 (2027/fireworks) 🎆\n` +
            `  <span class="term-cmd">clear</span>        清空终端屏幕`
      );
    } else if (bin === "lang" || bin === "en" || bin === "zh" || bin === "english" || lower === "中文") {
      if (window.CxestyI18n) {
        if (bin === "en" || bin === "english") window.CxestyI18n.setLang("en");
        else if (bin === "zh" || lower === "中文") window.CxestyI18n.setLang("zh");
        else window.CxestyI18n.toggle();
      }
      appendTermHtml(
        isEn()
          ? `<span class="term-ok">🌐 Switched to English Mode. Type 'zh' anytime to return to Chinese.</span>`
          : `<span class="term-ok">🌐 已切换回中文模式。输入 'en' 可随时切回英文。</span>`
      );
    } else if (bin === "omfetch" || bin === "neofetch" || bin === "screenfetch") {
      appendTermHtml(renderOmfetchHtml());
    } else if (bin === "projects") {
      appendTermHtml(
        `<span class="term-ok">drwxr-xr-x</span>  <a class="term-cmd" href="https://github.com/ttdssb/perflite-rs" target="_blank" rel="noopener noreferrer">perflite-rs/</a>              ${t("Rust 单文件 14 模式原生性能监视器 (Rust · egui) [NEW]", "Single-.exe 14-Mode Native Telemetry Monitor (Rust · egui) [NEW]")}\n` +
        `<span class="term-ok">drwxr-xr-x</span>  <a class="term-cmd" href="https://github.com/ttdssb/lan-bridge" target="_blank" rel="noopener noreferrer">lan-bridge/</a>               ${t("双 Windows 局域网 P2P 音麦与文件桥 (Rust · WASAPI) [NEW]", "Dual-Windows LAN Audio, Mic & File Bridge (Rust · WASAPI) [NEW]")}\n` +
        `<span class="term-ok">drwxr-xr-x</span>  <a class="term-cmd" href="https://github.com/ttdssb/voice-dictation" target="_blank" rel="noopener noreferrer">voice-dictation/</a>          ${t("100% 离线本地 GPU AI 语音输入 (Python · CUDA) [NEW]", "100% Offline Local GPU AI Dictation (Python · CUDA) [NEW]")}\n` +
        `<span class="term-ok">drwxr-xr-x</span>  <a class="term-cmd" href="https://github.com/ttdssb/voice-action-router" target="_blank" rel="noopener noreferrer">voice-action-router/</a>      ${t("零耦合后置语音桌面与 Agent 路由器 (Python · Agent) [NEW]", "Zero-Coupling Post-STT Desktop & Agent Router (Python) [NEW]")}\n` +
        `<span class="term-ok">drwxr-xr-x</span>  <a class="term-cmd" href="https://github.com/ttdssb/galaxy-portal" target="_blank" rel="noopener noreferrer">galaxy-portal/</a>            ${t("三星 One UI 免 Root 全屏传送门 (Kotlin)", "Rootless Samsung One UI Edge Portal (Kotlin)")}\n` +
        `<span class="term-ok">drwxr-xr-x</span>  <a class="term-cmd" href="https://github.com/ttdssb/light-translate-android" target="_blank" rel="noopener noreferrer">light-translate-android/</a>  ${t("零 GMS 混元 1.8B + Opus 离线翻译 App (Kotlin)", "GMS-Free HY-MT 1.8B + Opus Offline Translator (Kotlin)")}\n` +
        `<span class="term-ok">drwxr-xr-x</span>  <a class="term-cmd" href="https://github.com/ttdssb/light-translate" target="_blank" rel="noopener noreferrer">light-translate/</a>          ${t("本地离线划词 + RapidOCR 桌面翻译 (Python)", "Offline Selection + RapidOCR Desktop Translator (Python)")}\n` +
        `<span class="term-ok">drwxr-xr-x</span>  <a class="term-cmd" href="https://github.com/ttdssb/catppuccin-perf-monitor" target="_blank" rel="noopener noreferrer">catppuccin-perf-monitor/</a>  ${t("Win11 经典 6 模式桌面性能监视器 (Python · PySide6)", "Classic Win11 6-Mode Telemetry Monitor (Python · PySide6)")}\n` +
        `<span class="term-ok">drwxr-xr-x</span>  <a class="term-cmd" href="https://github.com/ttdssb/dotfiles" target="_blank" rel="noopener noreferrer">dotfiles/</a>                 ${t("Win11 Catppuccin Macchiato 终端与编辑器配置", "Win11 Catppuccin Macchiato Terminal & Editor Rice")}\n` +
        `<span class="term-muted">${t("共 9 个开源项目 · 点击仓库名直达 GitHub，或输入 cat projects/perflite-rs.txt / 按 Ctrl+K 检索。", "9 open-source repos · Click any repo for GitHub, run cat projects/perflite-rs.txt, or press Ctrl+K.")}</span>`
      );
    } else if (bin === "pwd") {
      appendTermHtml(`<span class="term-val">${escapeHtml(vfsCwd)}</span>`);
    } else if (bin === "cd") {
      const args = parseCmdArgs(cmd, bin);
      const targetArg = args[0] || "~";
      const resolved = resolveVfsPath(targetArg, vfsCwd);
      const entry = getVfsNode(resolved);
      if (!entry) {
        appendTermHtml(`<span class="term-err">cd: ${t("没有那个文件或目录", "no such file or directory")}: ${escapeHtml(targetArg)}</span>`);
      } else if (entry.type !== "dir") {
        appendTermHtml(`<span class="term-err">cd: ${t("不是目录", "not a directory")}: ${escapeHtml(targetArg)}</span>`);
      } else {
        vfsCwd = resolved;
        appendTermHtml(`<span class="term-ok">📂 ${escapeHtml(vfsDisplayPath())}</span> <span class="term-muted">(${escapeHtml(vfsCwd)})</span>`);
      }
    } else if (bin === "ls") {
      const args = parseCmdArgs(cmd, bin);
      const longMode = args.some((a) => /^-[a-z]*l[a-z]*$/i.test(a));
      const pathArg = args.find((a) => !a.startsWith("-")) || "";
      const resolved = pathArg ? resolveVfsPath(pathArg, vfsCwd) : vfsCwd;
      const entry = getVfsNode(resolved);
      if (!entry) {
        appendTermHtml(`<span class="term-err">ls: ${t("无法访问", "cannot access")} '${escapeHtml(pathArg)}': No such file or directory</span>`);
      } else if (entry.type === "file") {
        const name = resolved.split("/").pop();
        appendTermHtml(
          longMode
            ? `<span class="term-muted">-rw-r--r--</span>  <span class="term-val">${String(entry.content.length).padStart(5, " ")}</span>  <span class="term-val">${escapeHtml(name)}</span>`
            : `<span class="term-val">${escapeHtml(name)}</span>`
        );
      } else {
        const keys = sortVfsEntries(entry.node, resolved === VFS_HOME);
        if (keys.length === 0) {
          appendTermHtml(`<span class="term-muted">${t("(空目录)", "(empty directory)")}</span>`);
        } else if (longMode) {
          const rows = keys.map((k) => {
            const v = entry.node[k];
            if (typeof v === "string") {
              return `<span class="term-muted">-rw-r--r--</span>  <span class="term-val">${String(v.length).padStart(5, " ")}</span>  <span class="term-val">${escapeHtml(k)}</span>`;
            }
            return `<span class="term-ok">drwxr-xr-x</span>  <span class="term-muted">  dir</span>  <span class="term-cmd">${escapeHtml(k)}/</span>`;
          });
          appendTermHtml(rows.join("\n"));
        } else {
          const items = keys.map((k) =>
            typeof entry.node[k] === "string"
              ? `<span class="term-val">${escapeHtml(k)}</span>`
              : `<span class="term-cmd">${escapeHtml(k)}/</span>`
          );
          const hint =
            resolved === VFS_HOME
              ? `\n<span class="term-muted">${t("提示: 试试 cat secrets/transmission.log · tree · projects", "Tip: try cat secrets/transmission.log · tree · projects")}</span>`
              : "";
          appendTermHtml(items.join("  ") + hint);
        }
      }
    } else if (bin === "tree") {
      const args = parseCmdArgs(cmd, bin);
      const targetArg = args[0] || "";
      const resolved = targetArg ? resolveVfsPath(targetArg, vfsCwd) : vfsCwd;
      const html = renderVfsTree(resolved);
      if (!html) {
        appendTermHtml(`<span class="term-err">tree: '${escapeHtml(targetArg)}': No such file or directory</span>`);
      } else {
        appendTermHtml(html);
      }
    } else if (bin === "touch") {
      const args = parseCmdArgs(cmd, bin);
      const targetArg = args[0];
      if (!targetArg) {
        appendTermHtml(`<span class="term-err">touch: ${t("缺少文件名参数 (用法: touch note.txt)", "missing file operand (usage: touch note.txt)")}</span>`);
      } else {
        const resolved = resolveVfsPath(targetArg, vfsCwd);
        const parentRes = getVfsParent(resolved);
        if (parentRes.error === "readonly") {
          appendTermHtml(`<span class="term-err">touch: ${t("权限不足（仅 ~ 目录内可写）", "permission denied (read-only outside ~)")}</span>`);
        } else if (parentRes.error) {
          appendTermHtml(`<span class="term-err">touch: ${t("无法创建", "cannot touch")} '${escapeHtml(targetArg)}': ${t("路径无效或父目录不存在", "invalid path or missing directory")}</span>`);
        } else {
          const { parentDir, fileName } = parentRes;
          if (Object.prototype.hasOwnProperty.call(parentDir, fileName) && typeof parentDir[fileName] !== "string") {
            appendTermHtml(`<span class="term-err">touch: '${escapeHtml(targetArg)}': Is a directory</span>`);
          } else if (!Object.prototype.hasOwnProperty.call(parentDir, fileName) && countVfsFiles(vfsHome) >= 80) {
            appendTermHtml(`<span class="term-err">touch: ${t("虚拟磁盘文件数已达上限 (80)", "virtual disk file limit reached (80)")}</span>`);
          } else {
            if (!Object.prototype.hasOwnProperty.call(parentDir, fileName)) parentDir[fileName] = "";
            saveVfs();
            appendTermHtml(`<span class="term-ok">✦ ${t("已创建/更新", "touched")}: ${escapeHtml(vfsDisplayPath(resolved))}</span>`);
          }
        }
      }
    } else if (bin === "echo") {
      const parsed = parseEchoCommand(cmd);
      if (!parsed.target) {
        appendTermHtml(`<span class="term-val">${escapeHtml(parsed.text)}</span>`);
      } else {
        const resolved = resolveVfsPath(parsed.target, vfsCwd);
        const parentRes = getVfsParent(resolved);
        if (parentRes.error === "readonly") {
          appendTermHtml(`<span class="term-err">echo: ${t("权限不足（仅 ~ 目录内可写）", "permission denied (read-only outside ~)")}</span>`);
        } else if (parentRes.error) {
          appendTermHtml(`<span class="term-err">echo: ${t("无法写入", "cannot write")} '${escapeHtml(parsed.target)}': ${t("路径无效或父目录不存在", "invalid path or missing directory")}</span>`);
        } else {
          const { parentDir, fileName } = parentRes;
          if (Object.prototype.hasOwnProperty.call(parentDir, fileName) && typeof parentDir[fileName] !== "string") {
            appendTermHtml(`<span class="term-err">echo: '${escapeHtml(parsed.target)}': Is a directory</span>`);
          } else if (!Object.prototype.hasOwnProperty.call(parentDir, fileName) && countVfsFiles(vfsHome) >= 80) {
            appendTermHtml(`<span class="term-err">echo: ${t("虚拟磁盘文件数已达上限 (80)", "virtual disk file limit reached (80)")}</span>`);
          } else {
            const prev = typeof parentDir[fileName] === "string" ? parentDir[fileName] : "";
            const next = parsed.append && prev ? `${prev}\n${parsed.text}` : parsed.text;
            parentDir[fileName] = next.slice(0, 4096);
            saveVfs();
            appendTermHtml(
              `<span class="term-ok">✦ ${parsed.append ? t("已追加到", "appended to") : t("已写入", "wrote")} ${escapeHtml(vfsDisplayPath(resolved))}</span> <span class="term-muted">(${parentDir[fileName].length} B)</span>`
            );
          }
        }
      }
    } else if (bin === "rm") {
      const args = parseCmdArgs(cmd, bin).filter((a) => !a.startsWith("-"));
      const targetArg = args[0];
      if (!targetArg) {
        appendTermHtml(`<span class="term-err">rm: ${t("缺少文件名参数 (用法: rm note.txt)", "missing operand (usage: rm note.txt)")}</span>`);
      } else {
        const resolved = resolveVfsPath(targetArg, vfsCwd);
        const parentRes = getVfsParent(resolved);
        if (parentRes.error === "readonly") {
          appendTermHtml(`<span class="term-err">rm: ${t("权限不足（仅 ~ 目录内可删除文件）", "permission denied (read-only outside ~)")}</span>`);
        } else if (parentRes.error) {
          appendTermHtml(`<span class="term-err">rm: ${t("无法删除", "cannot remove")} '${escapeHtml(targetArg)}': No such file or directory</span>`);
        } else {
          const { parentDir, fileName } = parentRes;
          if (!Object.prototype.hasOwnProperty.call(parentDir, fileName)) {
            appendTermHtml(`<span class="term-err">rm: ${t("无法删除", "cannot remove")} '${escapeHtml(targetArg)}': No such file or directory</span>`);
          } else if (typeof parentDir[fileName] !== "string") {
            appendTermHtml(`<span class="term-err">rm: ${t("无法删除", "cannot remove")} '${escapeHtml(targetArg)}': Is a directory</span>`);
          } else {
            delete parentDir[fileName];
            saveVfs();
            appendTermHtml(`<span class="term-ok">🗑 ${t("已删除", "removed")}: ${escapeHtml(vfsDisplayPath(resolved))}</span>`);
          }
        }
      }
    } else if (lower === "cat about.md" || bin === "about" || bin === "whoami" || bin === "ai") {
      appendTermHtml(
        `<span class="term-val">${t("你好！我是 TTDSSB / Cxesty。", "Hi! I'm TTDSSB / Cxesty.")}</span>\n` +
        `<span class="term-muted">${t("已为你展开侧边栏 About Me（Neon · Claude · DeepSeek 三重视角，已过滤隐私）。", "Opened About Me sidebar (3 AI lenses: Neon · Claude · DeepSeek, privacy-filtered).")}</span>\n` +
        `<span class="term-key">GitHub:</span> <a href="https://github.com/ttdssb" target="_blank" rel="noopener noreferrer">https://github.com/ttdssb</a>`
      );
      if (window.CxestyAboutDrawer) window.CxestyAboutDrawer.open();
    } else if (bin === "cat" && parts.length > 1) {
      const args = parseCmdArgs(cmd, bin);
      const targetArg = args[0] || "";
      const resolved = resolveVfsPath(targetArg, vfsCwd);
      if (resolved === VFS_HOME + "/about.md") {
        const aboutEntry = getVfsNode(resolved);
        const body = aboutEntry && aboutEntry.type === "file" ? `<span class="term-val">${escapeHtml(aboutEntry.content)}</span>\n` : "";
        appendTermHtml(
          body +
          `<span class="term-muted">${t("已为你展开侧边栏 About Me（Neon · Claude · DeepSeek 三重视角）。", "Opened About Me sidebar (3 AI lenses: Neon · Claude · DeepSeek).")}</span>`
        );
        if (window.CxestyAboutDrawer) window.CxestyAboutDrawer.open();
      } else {
        const entry = getVfsNode(resolved);
        if (!entry) {
          appendTermHtml(`<span class="term-err">cat: ${escapeHtml(targetArg)}: No such file or directory</span>`);
        } else if (entry.type !== "file") {
          appendTermHtml(`<span class="term-err">cat: ${escapeHtml(targetArg)}: Is a directory</span>`);
        } else if (!entry.content) {
          appendTermHtml(`<span class="term-muted">${t("(空文件)", "(empty file)")}</span>`);
        } else {
          appendTermHtml(`<span class="term-val">${escapeHtml(entry.content)}</span>`);
        }
      }
    } else if (bin === "arcade" || bin === "game") {
      if (window.CxestyArcade && window.CxestyArcade.openArcade) {
        window.CxestyArcade.openArcade();
        appendTermHtml(`<span class="term-cmd">${t("🕹️ 正在启动《ORBITAL BREACH // 轨道弹幕像素街机》...", "🕹️ Launching ORBITAL BREACH pixel arcade...")}</span>`);
      } else {
        appendTermHtml(`<span class="term-muted">${t("街机引擎尚未就绪。", "Arcade engine is not ready yet.")}</span>`);
      }
    } else if (bin === "globe" || bin === "earth") {
      if (window.CxestyArcade && window.CxestyArcade.openGlobe) {
        window.CxestyArcade.openGlobe();
        appendTermHtml(`<span class="term-ok">${t("🛰️ 已展开 3D 实时昼夜轨道地球仪（实时 UTC 晨昏线）。", "🛰️ Opened 3D Real-Time Day/Night Orbital Globe.")}</span>`);
      } else {
        appendTermHtml(`<span class="term-muted">${t("轨道地球仪模块尚未就绪。", "Orbital Globe module is not ready yet.")}</span>`);
      }
    } else if (bin === "ascii" || bin === "totem") {
      const subArg = parts[1] || "";
      const ensureAsciiStage = () =>
        document.getElementById("ascii-morph-card")
          ? Promise.resolve(true)
          : Promise.resolve(softNavigate(rel("#projects"), true));
      if (subArg === "full" || subArg === "fs" || subArg === "fullscreen") {
        ensureAsciiStage().then(() => {
          if (window.CxestyAscii && typeof window.CxestyAscii.openFullscreen === "function") {
            window.CxestyAscii.openFullscreen();
          }
        });
        appendTermHtml(`<span class="term-cmd">${t("✦ 正在全屏展开 WebGL2 3D ASCII Logo Morph 图腾（2100 粒子 · 按 Esc 退出）...", "✦ Opening fullscreen WebGL2 3D ASCII Logo Morph (2100 particles · Esc to exit)...")}</span>`);
      } else if (subArg === "next") {
        ensureAsciiStage().then(() => {
          safeHashScroll("#projects", false);
          if (window.CxestyAscii && typeof window.CxestyAscii.next === "function") {
            window.CxestyAscii.next();
          }
        });
        appendTermHtml(`<span class="term-ok">${t("✦ 3D ASCII 图腾已切换至下一个 Logo！", "✦ Morphed 3D ASCII Totem to next logo!")}</span>`);
      } else if (["brand", "catppuccin", "mono", "matrix"].includes(subArg)) {
        ensureAsciiStage().then(() => {
          safeHashScroll("#projects", false);
          if (window.CxestyAscii) {
            if (typeof window.CxestyAscii.mount === "function") window.CxestyAscii.mount();
            if (typeof window.CxestyAscii.setPalette === "function") window.CxestyAscii.setPalette(subArg);
          }
        });
        appendTermHtml(`<span class="term-ok">${t("✦ 3D ASCII 图腾配色已切换 -> ", "✦ 3D ASCII Totem palette switched -> ")}${escapeHtml(subArg)}</span>`);
      } else {
        ensureAsciiStage().then(() => {
          safeHashScroll("#projects", false);
          if (window.CxestyAscii && typeof window.CxestyAscii.mount === "function") {
            window.CxestyAscii.mount();
          }
        });
        appendTermHtml(`<span class="term-ok">${t("✦ 已跳转至 Deck 02 · 3D ASCII Logo Morph 轨道核心（输入 ascii full 可直接全屏展开）。", "✦ Jumped to Deck 02 · 3D ASCII Logo Morph orbital core (run 'ascii full' for fullscreen stage).")}</span>`);
      }
    } else if (bin === "seq" || bin === "beat" || bin === "daw") {
      if (window.CxestyPro && window.CxestyPro.openSequencer) {
        window.CxestyPro.openSequencer();
        appendTermHtml(`<span class="term-cmd">${t("🎛️ 16 步像素编曲机已开机（支持导出 .wav 与分享码）！", "🎛️ 16-Step Chiptune Sequencer online (.wav export & share code)!")}</span>`);
      } else {
        appendTermHtml(`<span class="term-muted">${t("编曲机模块尚未就绪。", "Sequencer module is not ready yet.")}</span>`);
      }
    } else if (bin === "graph" || bin === "map") {
      if (window.CxestyPro && window.CxestyPro.openGraph) {
        window.CxestyPro.openGraph();
        appendTermHtml(`<span class="term-ok">${t("🌌 正在展开全站交互知识星图（可拖拽节点与 PJAX 跃迁）...", "🌌 Opening interactive Knowledge Constellation Graph...")}</span>`);
      } else {
        appendTermHtml(`<span class="term-muted">${t("知识星图模块尚未就绪。", "Knowledge Graph module is not ready yet.")}</span>`);
      }
    } else if (bin === "festival" || bin === "holiday") {
      if (window.CxestyFestivals) {
        const arg = parts[1] || "";
        if (!arg) {
          window.CxestyFestivals.openPicker();
          appendTermHtml(`<span class="term-ok">${t("🎄 已打开 8 大节日主题切换器（北京时间 UTC+8 自动适配）。", "🎄 Opened Seasonal Holiday Theme Picker (UTC+8 auto-detect).")}</span>`);
        } else if (window.CxestyFestivals.setTheme(arg, false)) {
          const act = window.CxestyFestivals.getActive();
          const ov = window.CxestyFestivals.getOverride();
          appendTermHtml(
            ov === "off"
              ? `<span class="term-muted">${t("🚫 节日氛围特效已关闭。", "🚫 Holiday effects disabled.")}</span>`
              : act
              ? `<span class="term-ok">${act.icon} ${t("已激活节日主题：", "Active holiday theme: ")}${isEn() ? act.nameEn : act.nameZh} (${ov})</span>`
              : `<span class="term-ok">${t("🤖 已恢复北京时间自动检测（今日无预设节日）。", "🤖 Restored auto UTC+8 detection (no active holiday today).")}</span>`
          );
        } else {
          appendTermHtml(
            `<span class="term-err">${t("未知节日参数：", "Unknown holiday: ")}${escapeHtml(arg)}</span> <span class="term-muted">(auto / off / xmas / newyear / cny / valentine / sakura / aprilfools / midautumn / halloween)</span>`
          );
        }
      } else {
        appendTermHtml(`<span class="term-muted">${t("节日模块尚未就绪。", "Holiday module is not ready yet.")}</span>`);
      }
    } else if (bin === "xmas" || bin === "christmas") {
      if (window.CxestyFestivals) {
        window.CxestyFestivals.setTheme("xmas", false);
        appendTermHtml(`<span class="term-ok">${t("🎄 圣诞像素飘雪与暖光星灯已激活！Merry Christmas ✦", "🎄 Christmas pixel snowfall & warm lights activated! Merry Christmas ✦")}</span>`);
      }
    } else if (bin === "newyear" || bin === "2027" || bin === "fireworks" || bin === "kuanian") {
      if (window.CxestyFestivals && window.CxestyFestivals.launchNewYearShow) {
        window.CxestyFestivals.launchNewYearShow(true);
        appendTermHtml(`<span class="term-cmd">${t("🎆 正在启动跨年 10 秒全息倒计时与像素烟花交响乐！", "🎆 Launching New Year 10s Holographic Countdown & Pixel Fireworks!")}</span>`);
      } else {
        appendTermHtml(`<span class="term-muted">${t("跨年烟花模块尚未就绪。", "New Year fireworks module is not ready yet.")}</span>`);
      }
    } else if (bin === "reboot" || bin === "grub" || bin === "bios" || bin === "boot") {
      appendTermHtml(
        `<span class="term-cmd">${t(
          "Broadcast message from cxesty@CXESTYLAPTOP (tty1): 系统将在 0.3s 后重启至 GNU GRUB 2.12 引导菜单...",
          "Broadcast message from cxesty@CXESTYLAPTOP (tty1): System is going down for reboot to GNU GRUB 2.12 NOW!"
        )}</span>`
      );
      setTimeout(() => {
        if (window.CxestyBoot && typeof window.CxestyBoot.reboot === "function") {
          window.CxestyBoot.reboot();
        }
      }, 320);
    } else if (bin === "claude" || bin === "xiaoclaude" || lower === "小claude" || bin === "nya") {
      summonClaudeBuddy();
    } else if (bin === "gemini" || bin === "neon" || bin === "antigravity" || lower === "双子") {
      summonGeminiBuddy();
    } else if (bin === "miu" || bin === "weixun" || bin === "3250" || lower === "未寻") {
      const hasHeroCh = Boolean(document.getElementById("hero-ch-miu"));
      if (hasHeroCh && window.CxestyMiu && window.CxestyMiu.switchHeroChannel) {
        appendTermHtml(`<span class="term-cmd">${t("📡 正在切入 CH-250 // 未寻 Miu-3250 网核档案终端 (SECTOR 3-250)...", "📡 Switching to CH-250 // Miu-3250 Archive Terminal (SECTOR 3-250)...")}</span>`);
        window.CxestyMiu.switchHeroChannel("miu");
      } else if (window.CxestyMiu && window.CxestyMiu.openModal) {
        window.CxestyMiu.openModal();
        appendTermHtml(`<span class="term-cmd">${t("📡 已呼出 SECTOR 3-250 // 未寻 Miu-3250 档案终端。", "📡 Opened SECTOR 3-250 // Miu-3250 Archive Terminal.")}</span>`);
      } else {
        appendTermHtml(`<span class="term-muted">${t("未寻档案模块尚未就绪。", "Miu-3250 module is not ready yet.")}</span>`);
      }
    } else if (bin === "breach" || bin === "4th-wall") {
      const on = window.CxestyMiu && window.CxestyMiu.toggleBreach ? window.CxestyMiu.toggleBreach() : false;
      appendTermHtml(
        on
          ? `<span class="term-cmd">${t("⚡ 已开启第四面墙故障波 (4TH WALL BREACH · 按 Esc 可关闭)。", "⚡ Enabled 4th-Wall Breach glitch HUD (press Esc to dismiss).")}</span>`
          : `<span class="term-ok">${t("✦ 已关闭第四面墙故障波 (4TH WALL BREACH)。", "✦ Disabled 4th-Wall Breach glitch HUD.")}</span>`
      );
    } else if (bin === "miucabin" || bin === "peek") {
      const mode = window.CxestySpace && window.CxestySpace.cycleMiuMode ? window.CxestySpace.cycleMiuMode() : "drift";
      const modeLabels = {
        drift: t("零重力漂浮 (drift)", "Zero-G Drift (drift)"),
        peek: t("贴窗偷看 (peek)", "Window Peek (peek)"),
        off: t("隐藏 (off)", "Hidden (off)"),
      };
      appendTermHtml(`<span class="term-ok">${t("🛸 太空舱窗外未寻模式已切换 -> ", "🛸 Space Cabin Miu mode switched -> ")}${modeLabels[mode] || mode}</span>`);
    } else if (bin === "meow" || bin === "cat") {
      appendTermHtml(`<span class="term-cmd">${t("喵喵喵喵喵 喵喵喵喵喵 喵喵喵喵喵 (/^▽^)/ ♥", "Meow meow meow meow meow (/^▽^)/ ♥")}</span>`);
      petKitty(window.innerWidth * 0.65, window.innerHeight * 0.45);
    } else if (bin === "meteor") {
      if (window.CxestySpace) window.CxestySpace.spawnMeteorShower(7);
      appendTermHtml(`<span class="term-ok">${t("✦ 已向轨道视窗发射 7 颗像素流星！", "✦ Launched 7 pixel meteors across the viewport!")}</span>`);
    } else if (bin === "ping" || bin === "status") {
      const st = getPerfStats();
      appendTermHtml(
        `<span class="term-ok">PING ${escapeHtml(st.host)} — ${t("国内直连优化体检:", "Performance & Zero-CDN Check:")}</span>\n` +
        `  TTFB: <span class="term-val">${st.ttfbMs}</span>  |  DOM Ready: <span class="term-val">${st.loadMs}</span>\n` +
        `  Service Worker: <span class="term-val">${st.swState}</span>\n` +
        `  ${t("外部墙外依赖:", "External CDN deps:")} <span class="term-ok">${t("0 (无 Google Fonts / 无境外 CDN / 全部自托管 WebP)", "0 (no Google Fonts / self-hosted WebP)")}</span>\n` +
        `  ${t("无缝路由:", "Soft Router:")} <span class="term-ok">${t("PJAX 软切换 (切页音乐不断流)", "PJAX active (seamless vinyl playback)")}</span>`
      );
    } else if (bin === "theme") {
      const cur = document.documentElement.dataset.mode || "macchiato";
      const next = MODES[(MODES.indexOf(cur) + 1) % MODES.length];
      applyMode(next);
      appendTermHtml(`<span class="term-ok">${t("已切换到主题:", "Theme switched:")} ${MODE_LABELS[next]}</span>`);
    } else if (bin === "latte" || bin === "light" || bin === "day") {
      applyMode("latte");
      appendTermHtml(`<span class="term-ok">${t("☀ 已切换至 Catppuccin Latte 樱花白昼主题！(输入 theme 可切回暗色)", "☀ Switched to Catppuccin Latte daylight theme! (Type theme to cycle back)")}</span>`);
    } else if (bin === "crt") {
      toggleCrt();
      appendTermHtml(`<span class="term-ok">${t("已切换 CRT 扫描线状态。", "Toggled CRT scanlines.")}</span>`);
    } else if (bin === "komari") {
      const isKomari = document.documentElement.dataset.mode === "komari";
      if (isKomari) {
        applyMode("macchiato");
        appendTermHtml(`<span class="term-ok">${t("已关闭小鞠彩蛋，切回 Catppuccin Macchiato 太空舱壁纸。", "Exited Komari mode; back to Space Cabin.")}</span>`);
      } else {
        applyMode("komari");
        appendTermHtml(`<span class="term-cmd">${t("小鞠知花彩蛋背景已激活！(再输入 komari / 点右上角「退出小鞠」或刷新即可恢复)", "Komari secret wallpaper activated! (Type komari or refresh to revert)")}</span>`);
      }
    } else if (bin === "vinyl" || bin === "music" || bin === "play") {
      if (window.CxestyVinyl) {
        window.CxestyVinyl.expand(true);
        window.CxestyVinyl.play();
      }
      appendTermHtml(`<span class="term-cmd">${t("♫ 唱臂落针：", "♫ Needle dropped: ")}Odiokasetto De Saisei — Rory in early 20s (Setari No Miu)</span>`);
    } else if (bin === "playlist" || bin === "netease" || bin === "ncm" || bin === "crate") {
      if (window.CxestyVinyl && window.CxestyVinyl.openCrate) {
        window.CxestyVinyl.openCrate();
        appendTermHtml(`<span class="term-ok">${t("☁️ 已展开黑胶网易云唱片架（站长精选 23 首，保留 Odiokasetto De Saisei 默认本地第 1 轨）！", "☁️ Opened NetEase Cloud 23-track crate inside Black Vinyl (Odiokasetto De Saisei remains default #1)!")}</span>`);
      } else {
        appendTermHtml(`<span class="term-muted">${t("黑胶唱片机模块尚未就绪。", "Vinyl player module is not ready yet.")}</span>`);
      }
    } else if (bin === "pause" || bin === "stop") {
      if (window.CxestyVinyl) window.CxestyVinyl.pause();
      appendTermHtml(`<span class="term-muted">${t("❚❚ 唱臂已抬起，黑胶暂停。", "❚❚ Tonearm lifted, vinyl paused.")}</span>`);
    } else if (bin === "screensaver" || bin === "viz") {
      if (window.CxestyVinyl && window.CxestyVinyl.openScreensaver) window.CxestyVinyl.openScreensaver();
      appendTermHtml(`<span class="term-cmd">${t("✨ 已启动黑胶全屏粒子光谱屏保！(按 Esc 退出)", "✨ Launched fullscreen vinyl spectrum screensaver! (Esc to exit)")}</span>`);
    } else if (bin === "ambient" || bin === "rain") {
      if (window.CxestyVinyl && window.CxestyVinyl.toggleAmbientPreset) window.CxestyVinyl.toggleAmbientPreset();
      appendTermHtml(`<span class="term-ok">${t("🌧️ 已切换深夜太空舱环境白噪音混音（底噪 / 舱室低鸣 / 星际细雨）。", "🌧️ Toggled midnight cabin ambient mixer (Crackle / Hum / Space Rain).")}</span>`);
    } else if (bin === "memos" || bin === "memo") {
      appendTermHtml(`<span class="term-ok">${t("📝 正在前往轨道碎片随手记...", "📝 Opening Orbital Memos...")}</span>`);
      softNavigate(rel("posts/"), true);
    } else if (bin === "install" || bin === "pwa") {
      if (window.CxestyPlus && window.CxestyPlus.installPwa) window.CxestyPlus.installPwa();
      appendTermHtml(`<span class="term-ok">${t("📱 已呼出独立应用 (PWA) 安装引导。", "📱 Triggered standalone App (PWA) install flow.")}</span>`);
    } else if (bin === "guestbook" || bin === "gb") {
      appendTermHtml(`<span class="term-ok">${t("📡 正在跳转到轨道留言板...", "📡 Opening Orbital Guestbook...")}</span>`);
      softNavigate(rel("guestbook/"), true);
    } else if (bin === "bsod" || lower === "sudo rm -rf /") {
      if (window.CxestyEggs) window.CxestyEggs.bsod();
    } else if (bin === "catwalk" || bin === "petparty") {
      if (window.CxestyEggs) window.CxestyEggs.catwalk();
      appendTermHtml(`<span class="term-cmd">${t("🍊 像素大橘已跳上状态栏开始巡逻！", "🍊 Pixel orange cat hopped onto the status bar!")}</span>`);
    } else if (bin === "shark" || bin === "blahaj") {
      if (window.CxestyEggs) window.CxestyEggs.shark();
      appendTermHtml(`<span class="term-ok">${t("🦈 一只失重的像素 Blåhaj 正在游过屏幕...", "🦈 A zero-G pixel Blåhaj is swimming across the cabin...")}</span>`);
    } else if (bin === "matrix" || bin === "hack") {
      if (window.CxestyEggs) window.CxestyEggs.matrix();
      appendTermHtml(`<span class="term-cmd">${t("🌸 正在注入 Catppuccin 樱花粉数字雨...", "🌸 Injecting Catppuccin Sakura Matrix Rain...")}</span>`);
    } else if (bin === "overdrive" || bin === "konami") {
      if (window.CxestyEggs) window.CxestyEggs.overdrive();
      appendTermHtml(`<span class="term-ok">${t("⚡ OVERDRIVE 已启动！", "⚡ OVERDRIVE engaged!")}</span>`);
    } else if (bin === "eggs" || bin === "egg") {
      if (window.CxestyEggs) window.CxestyEggs.trophies();
      appendTermHtml(`<span class="term-cmd">${t("🥚 已打开空间站隐藏彩蛋图鉴。", "🥚 Opened Orbital Egg Radar.")}</span>`);
    } else if (bin === "lab" || bin === "toys") {
      if (window.CxestyLab) window.CxestyLab.open("paint");
      appendTermHtml(`<span class="term-ok">${t("🧪 已开启空间站实验舱（6 大互动玩具）！", "🧪 Opened Orbital Lab (6 Interactive Toys)!")}</span>`);
    } else if (bin === "paint" || bin === "draw") {
      if (window.CxestyLab) window.CxestyLab.open("paint");
      appendTermHtml(`<span class="term-cmd">${t("🎨 16×16 像素放飞画板已就绪，画完点发射就能飘去窗外！", "🎨 16×16 Pixel Painter ready — draw & launch outside the cabin!")}</span>`);
    } else if (bin === "synth" || bin === "piano") {
      if (window.CxestyLab) window.CxestyLab.open("synth");
      appendTermHtml(`<span class="term-cmd">${t("🎹 迷你 8-Bit 太空合成器已开机（五声音阶防跑调）！", "🎹 8-Bit Pentatonic Space Synth online!")}</span>`);
    } else if (bin === "debate" || bin === "arena") {
      if (window.CxestyLab) window.CxestyLab.open("debate");
      appendTermHtml(`<span class="term-cmd">${t("🤖 Neon × Claude × DeepSeek 三模型互呛剧场开场！", "🤖 Neon × Claude × DeepSeek Debate Theater live!")}</span>`);
    } else if (bin === "cosmos" || bin === "hud") {
      if (window.CxestyLab) window.CxestyLab.open("cosmos");
      appendTermHtml(`<span class="term-ok">${t("⏳ 宇宙尺度遥测面板已展开。", "⏳ Cosmic Perspective HUD opened.")}</span>`);
    } else if (bin === "radio" || bin === "signal") {
      if (window.CxestyLab) window.CxestyLab.open("radio");
      appendTermHtml(`<span class="term-ok">${t("📻 深空信号盲盒接收器正在监听 1420MHz...", "📻 Deep-Space Signal Receiver tuning 1420MHz...")}</span>`);
    } else if (bin === "wm" || bin === "os") {
      if (window.CxestyLab) window.CxestyLab.enterWebOs();
      appendTermHtml(`<span class="term-cmd">${t("🖥️ Catppuccin WebOS 自由拖拽桌面模式已启动！", "🖥️ Catppuccin WebOS Floating Window Mode launched!")}</span>`);
    } else if (bin === "shadow" || bin === "dark" || bin === "void" || bin === "0300" || bin === "bside" || lower === "阴暗的我") {
      if (window.CxestyShadow) window.CxestyShadow.open();
      appendTermHtml(`<span class="term-muted">${t("// CH-00 · 03:00 AM — 信号已切换至背面频道。", "// CH-00 · 03:00 AM — switched to B-Side channel.")}</span>`);
    } else if (bin === "wallpaper") {
      toggleImmersive(true);
      appendTermHtml(`<span class="term-ok">${t("进入沉浸壁纸模式，按 Esc 返回。", "Fullscreen wallpaper active. Press Esc to exit.")}</span>`);
    } else if (bin === "pet") {
      petKitty();
      appendTermHtml(`<span class="term-cmd">${t("小猫发出呼噜声~ 当前摸头次数:", "Kitty purrs~ Total pets:")} ${petCount}</span>`);
    } else if (bin === "date") {
      appendTermHtml(`<span class="term-val">${new Date().toLocaleString(isEn() ? "en-US" : "zh-CN", { timeZone: "Asia/Shanghai" })} (Asia/Shanghai)</span>`);
    } else if (bin === "clear" || bin === "cls") {
      const termBody = document.getElementById("term-body");
      if (termBody) termBody.innerHTML = "";
    } else {
      appendTermHtml(
        `<span class="term-err">catppuccin-shell: ${t("未找到命令", "command not found")} '${escapeHtml(cmd)}'</span> <span class="term-muted">(${t("输入 help 查看可用命令", "type help for available commands")})</span>`
      );
    }
  }

  /* ------------------------------------------------------------------------
     8. Telemetry & Diagnostics Modal
     ------------------------------------------------------------------------ */
  function refreshTelemetry() {
    const st = getPerfStats();
    const teleLoadEl = document.getElementById("tele-load");
    const teleSwEl = document.getElementById("tele-sw");
    if (teleLoadEl) teleLoadEl.textContent = st.loadMs;
    if (teleSwEl) teleSwEl.textContent = st.swState;
    const dHost = document.getElementById("diag-host");
    const dTtfb = document.getElementById("diag-ttfb");
    const dLoad = document.getElementById("diag-load");
    const dSw = document.getElementById("diag-sw");
    if (dHost) dHost.textContent = st.host;
    if (dTtfb) dTtfb.textContent = st.ttfbMs;
    if (dLoad) dLoad.textContent = st.loadMs;
    if (dSw) dSw.textContent = st.swState;
  }

  let diagLastFocus = null;

  function openDiag() {
    refreshTelemetry();
    const diagModal = document.getElementById("diag-modal");
    if (diagModal) {
      if (!diagModal.classList.contains("open")) diagLastFocus = document.activeElement;
      diagModal.classList.add("open");
      if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
      const closeBtn = diagModal.querySelector("[data-close-modal]");
      if (closeBtn) setTimeout(() => closeBtn.focus({ preventScroll: true }), 40);
    } else {
      const st = getPerfStats();
      showToast(`⚡ ${st.host} · TTFB ${st.ttfbMs} · 0 墙外依赖`);
    }
  }

  function closeDiag() {
    const diagModal = document.getElementById("diag-modal");
    if (!diagModal || !diagModal.classList.contains("open")) return;
    diagModal.classList.remove("open");
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    if (diagLastFocus && typeof diagLastFocus.focus === "function" && document.contains(diagLastFocus)) {
      try {
        diagLastFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    diagLastFocus = null;
  }

  window.addEventListener("load", () => setTimeout(refreshTelemetry, 120));

  const BVID_RE = /^BV[0-9A-Za-z]+$/;

  function mountCinemaIframe(bvid) {
    const stage = document.getElementById("cinema-stage");
    if (!stage) return false;
    const candidate = String(bvid || "BV1dGUWzAE63").trim();
    if (!BVID_RE.test(candidate)) {
      showToast(t("无效的 Bilibili BV 号，已拦截加载", "Invalid Bilibili BVID blocked"));
      return false;
    }
    const iframe = document.createElement("iframe");
    iframe.src = `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(candidate)}&page=1&high_quality=1&danmaku=0&as_wide=0&autoplay=1`;
    iframe.allowFullscreen = true;
    iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-presentation allow-popups");
    iframe.setAttribute("referrerpolicy", "no-referrer");
    iframe.setAttribute("allow", "autoplay; fullscreen");
    iframe.setAttribute("scrolling", "no");
    iframe.setAttribute("frameborder", "0");
    iframe.title = `Bilibili Video ${candidate}`;
    stage.innerHTML = "";
    stage.appendChild(iframe);
    return true;
  }

  function selectCinemaChannel(bvid, silent) {
    const cinSec = document.getElementById("cinema");
    if (!cinSec) return;
    const btns = Array.from(cinSec.querySelectorAll(".cinema-ch-btn[data-cinema-bvid]"));
    const targetBtn = btns.find((b) => b.dataset.cinemaBvid === bvid) || btns[0];
    if (!targetBtn) return;
    const wasActive = targetBtn.classList.contains("active");
    const rawBv = String(targetBtn.dataset.cinemaBvid || "BV1dGUWzAE63").trim();
    const cleanBv = BVID_RE.test(rawBv) ? rawBv : "BV1dGUWzAE63";
    const ch = targetBtn.dataset.cinemaCh || "";
    const titleZh = targetBtn.dataset.cinemaTitle || cleanBv;
    const titleEn = targetBtn.dataset.cinemaTitleEn || titleZh;

    btns.forEach((b) => {
      const isAct = b === targetBtn;
      b.classList.toggle("active", isAct);
      b.setAttribute("aria-selected", isAct ? "true" : "false");
    });

    const bvidEl = document.getElementById("cinema-bvid");
    if (bvidEl) bvidEl.textContent = cleanBv;
    const extLink = document.getElementById("cinema-ext-link");
    if (extLink) extLink.href = `https://www.bilibili.com/video/${encodeURIComponent(cleanBv)}/`;
    const playBtn = document.getElementById("btn-play-bili");
    if (playBtn) playBtn.dataset.bvid = cleanBv;
    const playText = document.getElementById("cinema-play-text");
    if (playText) {
      playText.textContent = t(
        `接入 B 站高清信号 · ${titleZh}`,
        `Load Bilibili HD Stream · ${titleEn}`
      );
    }

    const stage = document.getElementById("cinema-stage");
    const hasIframe = Boolean(stage && stage.querySelector("iframe"));
    if (hasIframe && !wasActive) {
      mountCinemaIframe(cleanBv);
      if (!silent) {
        showToast(
          t(
            `已切台至 ${ch} · ${titleZh}`,
            `Switched to ${ch} · ${titleEn}`
          )
        );
      }
    }
  }

  /* ------------------------------------------------------------------------
     9. Delegated Page Widget Click / Key Handlers (Work seamlessly across PJAX)
     ------------------------------------------------------------------------ */
  document.addEventListener("pointerenter", (e) => {
    const a = e.target && e.target.closest && e.target.closest("a[href]");
    if (a) prefetchLinkElement(a);
  }, true);

  document.addEventListener("focusin", (e) => {
    const a = e.target && e.target.closest && e.target.closest("a[href]");
    if (a) prefetchLinkElement(a);
  });

  document.addEventListener("touchstart", (e) => {
    const a = e.target && e.target.closest && e.target.closest("a[href]");
    if (a) prefetchLinkElement(a);
  }, { passive: true });

  document.addEventListener("click", (e) => {
    const tEl = e.target;
    if (!tEl || !tEl.closest) return;

    if (tEl.closest("[data-action='immersive']")) {
      toggleImmersive(true);
      return;
    }
    const termChip = tEl.closest("[data-term-cmd]");
    if (termChip) {
      const cmd = termChip.getAttribute("data-term-cmd");
      runCommand(cmd);
      const inp = document.getElementById("term-input");
      if (inp) inp.focus();
      return;
    }
    if (tEl.closest("[data-focus-term]")) {
      const miuPane = document.getElementById("hero-ch-miu");
      const activeInp =
        miuPane && !miuPane.hidden
          ? miuPane.querySelector("input")
          : document.getElementById("term-input");
      if (activeInp) {
        activeInp.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => activeInp.focus(), 250);
      }
      return;
    }
    const chBtn = tEl.closest(".cinema-ch-btn[data-cinema-bvid]");
    if (chBtn) {
      selectCinemaChannel(chBtn.dataset.cinemaBvid, false);
      return;
    }
    const biliBtn = tEl.closest("#btn-play-bili");
    if (biliBtn) {
      const bvid = biliBtn.dataset.bvid || "BV1dGUWzAE63";
      if (mountCinemaIframe(bvid)) {
        showToast(t("正在连接 Bilibili 高清信号源...", "Connecting to Bilibili HD stream..."));
      }
      return;
    }
    const swatch = tEl.closest(".swatch-btn");
    if (swatch && swatch.dataset.hex) {
      const hex = swatch.dataset.hex;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(hex).then(() => showToast(t(`已复制色值 ${hex}`, `Copied hex ${hex}`)));
      } else {
        showToast(`${t("色值:", "Hex:")} ${hex}`);
      }
      return;
    }
    if (tEl.closest("[data-open-diag]")) {
      openDiag();
      return;
    }
    if (tEl.closest("[data-close-modal]") || tEl.id === "diag-modal") {
      closeDiag();
      return;
    }
    if (tEl.closest("#hero-avatar")) {
      spawnSparks(e.clientX, e.clientY, 12);
      showToast("SIGNAL GLITCH // CXESTY ON TOP");
      return;
    }
    if (tEl.closest("#btn-meow-rain")) {
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          spawnHearts(Math.random() * window.innerWidth * 0.7 + window.innerWidth * 0.15, window.innerHeight * 0.65, 5);
        }, i * 110);
      }
      if (window.CxestySpace) window.CxestySpace.spawnMeteorShower(4);
      showToast(t("喵喵喵喵喵！全舱喵星信号已广播 ♥", "Meow meow meow! Station-wide feline broadcast sent ♥"));
      return;
    }
    if (tEl.closest("#term-body")) {
      const inp = document.getElementById("term-input");
      if (inp) inp.focus();
      return;
    }

    // Guestbook delegated buttons
    const moodBtn = tEl.closest(".gb-mood-btn");
    if (moodBtn) {
      gbSelectedMood = moodBtn.getAttribute("data-mood") || "✦ 路过打卡";
      document.querySelectorAll(".gb-mood-btn").forEach((b) => b.classList.toggle("active", b === moodBtn));
      return;
    }
    if (tEl.closest("#gb-refresh")) {
      fetchGuestbookMessages(true);
      return;
    }
    const delBtn = tEl.closest("[data-gb-del]");
    if (delBtn) {
      const delId = delBtn.getAttribute("data-gb-del");
      const next = getLocalNotes().filter((n) => n.id !== delId);
      saveLocalNotes(next);
      renderGuestbookWall(getCachedGhMessages());
      showToast(t("已删除该本地便签", "Local note deleted"));
      return;
    }
    if (tEl.closest("#gb-submit-local")) {
      const textEl = document.getElementById("gb-text");
      const nickEl = document.getElementById("gb-nick");
      const charEl = document.getElementById("gb-char");
      const msg = (textEl && textEl.value.trim()) || "";
      if (!msg) {
        showToast(t("先写点内容再发送吧~", "Write something first~"));
        if (textEl) textEl.focus();
        return;
      }
      const nick = (nickEl && nickEl.value.trim()) || t("路过的宇航员", "Passing Astronaut");
      try {
        localStorage.setItem("cxesty_gb_nick", nick);
      } catch (_) {}
      const list = getLocalNotes();
      list.unshift({
        id: "local-" + Date.now(),
        author: nick,
        isOwner: false,
        mood: gbSelectedMood,
        title: "",
        body: msg,
        date: new Date().toISOString(),
        source: "local",
      });
      saveLocalNotes(list);
      if (textEl) textEl.value = "";
      if (charEl) charEl.textContent = "0 / 1000";
      renderGuestbookWall(getCachedGhMessages());
      spawnHearts(e.clientX, e.clientY, 6);
      if (window.CxestySpace) window.CxestySpace.spawnMeteor();
      showToast(t("📌 本地便签已贴上留言墙！", "📌 Sticky note pinned locally!"));
      return;
    }
    if (tEl.closest("#gb-submit-gh")) {
      const textEl = document.getElementById("gb-text");
      const nickEl = document.getElementById("gb-nick");
      const msg = (textEl && textEl.value.trim()) || "";
      if (!msg) {
        showToast(t("先写点内容，我帮你自动填好带到 GitHub~", "Write a message first—I'll pre-fill it on GitHub~"));
        if (textEl) textEl.focus();
        return;
      }
      const nick = (nickEl && nickEl.value.trim()) || "";
      if (nick) {
        try {
          localStorage.setItem("cxesty_gb_nick", nick);
        } catch (_) {}
      }
      const title = `[${gbSelectedMood}] ${nick ? nick + (isEn() ? "'s note" : " 的留言") : t("来自轨道空间站的留言", "Note from Orbital Station")}`;
      const ghUrl =
        `https://github.com/${GB_REPO}/issues/new?labels=guestbook` +
        `&title=${encodeURIComponent(title)}` +
        `&body=${encodeURIComponent(msg)}`;
      window.open(ghUrl, "_blank", "noopener,noreferrer");
      showToast(t("已预填留言前往 GitHub 确认提交，发布后刷新即全站可见 ✦", "Pre-filled on GitHub—submit and refresh to see it live ✦"));
      return;
    }
  });

  /* ------------------------------------------------------------------------
     9B. Orbital Guestbook Engine (GitHub Issues + 3-min TTL + AbortController)
     ------------------------------------------------------------------------ */
  const GB_REPO = "ttdssb/cxesty";
  const GB_CACHE_KEY = "cxesty_gb_cache_v1";
  const GB_LOCAL_KEY = "cxesty_gb_local_v1";
  const GB_TTL_MS = 3 * 60 * 1000;
  let gbSelectedMood = "✦ 路过打卡";
  let gbLastFetchAt = 0;
  let gbMemItems = null;
  let gbAbortCtrl = null;

  const GB_FALLBACK_WELCOME = [
    {
      id: "gh-issue-1",
      author: "ttdssb",
      isOwner: true,
      mood: "✦ 空间站公告",
      title: "欢迎来到 CXESTY ON TOP 轨道留言板",
      body: "欢迎来访！这里是 Cxesty 的轨道空间站留言板。\n\n可以留下你的足迹、听完《Odiokasetto De Saisei》的感受、对随笔的想法，或者单纯喵一声~ 🐱✦",
      date: "2026-12-07T16:52:00Z",
      url: "https://github.com/ttdssb/cxesty/issues/1",
      avatar: rel("assets/img/avatar-glitch.webp"),
      source: "github",
    },
  ];

  function formatGbBody(text) {
    return escapeHtml(String(text || "").trim())
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\r?\n/g, "<br>");
  }

  function formatGbTime(iso) {
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return "";
      const utcMs = d.getTime() + d.getTimezoneOffset() * 60000;
      const bj = new Date(utcMs + 8 * 3600000);
      return `${bj.getFullYear()}-${pad2(bj.getMonth() + 1)}-${pad2(bj.getDate())} ${pad2(bj.getHours())}:${pad2(bj.getMinutes())}`;
    } catch (_) {
      return "";
    }
  }

  function getLocalNotes() {
    try {
      const raw = JSON.parse(localStorage.getItem(GB_LOCAL_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (_) {
      return [];
    }
  }

  function saveLocalNotes(list) {
    try {
      localStorage.setItem(GB_LOCAL_KEY, JSON.stringify(list.slice(0, 30)));
    } catch (_) {}
  }

  function sanitizeGbItem(item) {
    if (!item || typeof item !== "object") return null;
    const isOwner = Boolean(item.isOwner || item.author === "ttdssb");
    return {
      ...item,
      isOwner,
      url: safeHttpsUrl(item.url) || "https://github.com/ttdssb/cxesty/issues/1",
      avatar: isOwner ? rel("assets/img/avatar-glitch.webp") : safeHttpsUrl(item.avatar),
    };
  }

  function getCachedGhMessages() {
    if (Array.isArray(gbMemItems) && gbMemItems.length > 0) return gbMemItems;
    try {
      const raw = JSON.parse(localStorage.getItem(GB_CACHE_KEY) || "null");
      if (Array.isArray(raw) && raw.length > 0) {
        const clean = raw.map(sanitizeGbItem).filter(Boolean);
        if (clean.length > 0) return clean;
      }
    } catch (_) {}
    return GB_FALLBACK_WELCOME;
  }

  function renderGuestbookWall(ghItems) {
    const wall = document.getElementById("gb-wall");
    if (!wall) return;
    const locals = getLocalNotes();
    const safeGh = (Array.isArray(ghItems) ? ghItems : []).map(sanitizeGbItem).filter(Boolean);
    const merged = [...locals, ...safeGh].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    if (merged.length === 0) {
      wall.innerHTML = `<div class="gb-card"><p class="gb-msg">暂时还没有留言，来当第一个留下坐标的访客吧~</p></div>`;
      return;
    }

    wall.innerHTML = merged
      .map((item) => {
        const isLocal = item.source === "local";
        const isOwner = Boolean(item.isOwner || item.author === "ttdssb");
        const initial = escapeHtml((item.author || "C").slice(0, 1).toUpperCase());
        const avatarSrc = isOwner ? rel("assets/img/avatar-glitch.webp") : safeHttpsUrl(item.avatar);
        const avatarHtml = avatarSrc
          ? `<img class="gb-avatar" src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(item.author)}" width="42" height="42" loading="lazy" data-gb-initial="${initial}">`
          : `<div class="gb-avatar gb-avatar-fallback">${initial}</div>`;

        const cls = "gb-card" + (isOwner ? " is-owner" : "") + (isLocal ? " is-local" : "");
        const badgeHtml = isOwner
          ? `<span class="gb-badge owner">STATION MASTER</span>`
          : isLocal
          ? `<span class="gb-badge local">${t("LOCAL 便签", "LOCAL NOTE")}</span>`
          : "";
        const moodHtml = item.mood ? `<span class="gb-badge mood">${escapeHtml(item.mood)}</span>` : "";
        const titleLine =
          item.title && !item.title.startsWith("✦ 欢迎来到")
            ? `<div style="font-weight:700;color:var(--text);margin-bottom:6px;font-size:15.5px;">${escapeHtml(item.title)}</div>`
            : "";

        const safeItemUrl = safeHttpsUrl(item.url) || "https://github.com/ttdssb/cxesty/issues/1";
        const footLeft = isLocal
          ? `<span>${t("仅保存于当前浏览器", "Stored locally in this browser")}</span>`
          : `<a href="${escapeHtml(safeItemUrl)}" target="_blank" rel="noopener noreferrer">${t("在 GitHub 查看 / 回复 ↗", "View / Reply on GitHub ↗")}</a>`;
        const footRight = isLocal
          ? `<button type="button" class="gb-del-btn" data-gb-del="${escapeHtml(item.id)}">${t("删除便签 ×", "Delete ×")}</button>`
          : `<span>#${escapeHtml(String(item.id).replace(/^gh-/, ""))}</span>`;

        return `
          <article class="${cls}">
            <div class="gb-card-head">
              <div class="gb-author">
                ${avatarHtml}
                <div>
                  <div class="gb-name-row">
                    <span class="gb-name">${escapeHtml(isOwner ? "Cxesty (@ttdssb)" : item.author)}</span>
                    ${badgeHtml}
                    ${moodHtml}
                  </div>
                </div>
              </div>
              <time class="gb-time">${escapeHtml(formatGbTime(item.date))}</time>
            </div>
            ${titleLine}
            <div class="gb-msg">${formatGbBody(item.body)}</div>
            <div class="gb-card-foot">${footLeft}${footRight}</div>
          </article>
        `;
      })
      .join("");
  }

  async function fetchGuestbookMessages(forceRefresh) {
    const wall = document.getElementById("gb-wall");
    const statusEl = document.getElementById("gb-status");
    if (!wall) return;

    // Immediately paint cached messages so CN visitors never see a blank wall
    const cached = getCachedGhMessages();
    renderGuestbookWall(cached);

    // 3-minute in-memory TTL prevents burning GitHub API quota across PJAX roundtrips
    if (!forceRefresh && gbMemItems && Date.now() - gbLastFetchAt < GB_TTL_MS) {
      const total = gbMemItems.length + getLocalNotes().length;
      if (statusEl) statusEl.textContent = t(`✦ 已同步 ${total} 条轨道留言（GitHub Issues 缓存中）`, `✦ Synced ${total} messages (cached)`);
      return;
    }

    if (statusEl) statusEl.textContent = t("📡 正在从 GitHub 同步最新留言...", "📡 Syncing messages from GitHub...");

    if (gbAbortCtrl) {
      try {
        gbAbortCtrl.abort();
      } catch (_) {}
      gbAbortCtrl = null;
    }
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    gbAbortCtrl = ctrl;
    const fetchOpts = ctrl ? { signal: ctrl.signal } : undefined;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        if (ctrl) ctrl.abort();
      } catch (_) {}
    }, 5000);

    try {
      const [issuesRes, commentsRes] = await Promise.all([
        fetch(`https://api.github.com/repos/${GB_REPO}/issues?labels=guestbook&state=open&per_page=30`, fetchOpts),
        fetch(`https://api.github.com/repos/${GB_REPO}/issues/1/comments?per_page=50`, fetchOpts),
      ]);
      if (timedOut) throw new Error("GitHub API timeout");
      if (ctrl && ctrl.signal.aborted && gbAbortCtrl !== ctrl) return;
      if (!issuesRes.ok) throw new Error("GitHub API " + issuesRes.status);
      const issues = await issuesRes.json();
      const comments = commentsRes.ok ? await commentsRes.json() : [];
      if (timedOut) throw new Error("GitHub API timeout");
      if (ctrl && ctrl.signal.aborted && gbAbortCtrl !== ctrl) return;

      const items = [];
      for (const iss of issues) {
        if (iss.pull_request) continue;
        const login = (iss.user && iss.user.login) || "guest";
        const isOwner = login === "ttdssb";
        let mood = "";
        let cleanTitle = iss.title || "";
        const m = cleanTitle.match(/^\[([^\]]+)\]\s*(.*)$/);
        if (m) {
          mood = m[1];
          cleanTitle = m[2];
        } else if (iss.number === 1) {
          mood = "✦ 空间站公告";
        }
        items.push({
          id: "gh-issue-" + iss.number,
          author: login,
          isOwner,
          mood,
          title: cleanTitle,
          body: iss.body || "",
          date: iss.created_at,
          url: safeHttpsUrl(iss.html_url) || "https://github.com/ttdssb/cxesty/issues/1",
          avatar: isOwner ? rel("assets/img/avatar-glitch.webp") : safeHttpsUrl((iss.user && iss.user.avatar_url) || ""),
          source: "github",
        });
      }

      for (const c of comments) {
        const login = (c.user && c.user.login) || "guest";
        const isOwner = login === "ttdssb";
        items.push({
          id: "gh-cmt-" + c.id,
          author: login,
          isOwner,
          mood: "💬 回复",
          title: "",
          body: c.body || "",
          date: c.created_at,
          url: safeHttpsUrl(c.html_url) || "https://github.com/ttdssb/cxesty/issues/1",
          avatar: isOwner ? rel("assets/img/avatar-glitch.webp") : safeHttpsUrl((c.user && c.user.avatar_url) || ""),
          source: "github",
        });
      }

      if (gbAbortCtrl === ctrl) gbAbortCtrl = null;
      gbLastFetchAt = Date.now();
      if (items.length > 0) {
        gbMemItems = items;
        try {
          localStorage.setItem(GB_CACHE_KEY, JSON.stringify(items));
        } catch (_) {}
        renderGuestbookWall(items);
      }
      const total = items.length + getLocalNotes().length;
      if (statusEl && statusEl.isConnected) {
        statusEl.textContent = t(`✦ 已同步 ${total} 条轨道留言（GitHub Issues 实时驱动）`, `✦ Synced ${total} messages (powered by GitHub Issues)`);
      }
      if (forceRefresh) showToast(t("留言板已刷新！", "Guestbook refreshed!"));
    } catch (err) {
      if (err && err.name === "AbortError" && !timedOut && gbAbortCtrl !== ctrl) return;
      if (gbAbortCtrl === ctrl) gbAbortCtrl = null;
      const total = cached.length + getLocalNotes().length;
      if (statusEl && statusEl.isConnected) {
        statusEl.textContent = t(
          `⚡ 已显示本地缓存的 ${total} 条留言（GitHub API 暂时限流或超时）`,
          `⚡ Showing ${total} cached messages (GitHub API rate-limited or timed out)`
        );
      }
    } finally {
      clearTimeout(timer);
    }
  }

  function initGuestbookPage() {
    const wall = document.getElementById("gb-wall");
    if (!wall) return;

    // Delegated capture-phase image error fallback (replaces inline onerror for strict CSP)
    if (!wall.dataset.gbErrBound) {
      wall.dataset.gbErrBound = "1";
      wall.addEventListener(
        "error",
        (ev) => {
          const img = ev.target;
          if (!img || img.tagName !== "IMG" || !img.classList.contains("gb-avatar")) return;
          const fallback = document.createElement("div");
          fallback.className = "gb-avatar gb-avatar-fallback";
          fallback.textContent = img.getAttribute("data-gb-initial") || "C";
          img.replaceWith(fallback);
        },
        true
      );
    }

    const textEl = document.getElementById("gb-text");
    const charEl = document.getElementById("gb-char");
    const nickEl = document.getElementById("gb-nick");

    if (nickEl && !nickEl.value) {
      try {
        nickEl.value = localStorage.getItem("cxesty_gb_nick") || "";
      } catch (_) {}
    }

    if (textEl && !textEl.dataset.gbBound) {
      textEl.dataset.gbBound = "1";
      textEl.addEventListener("input", () => {
        if (charEl) charEl.textContent = `${textEl.value.length} / 1000`;
        const r = textEl.getBoundingClientRect();
        spawnSparks(r.left + Math.min(r.width - 20, 40 + (textEl.value.length % 40) * 10), r.top + 28, 3);
      });
    }

    fetchGuestbookMessages(false);
  }

  function bindPageLocalInputs(isInitialBoot) {
    const KNOWN = ["help", "omfetch", "projects", "pwd", "cd", "ls", "cat about.md", "cat", "tree", "touch", "echo", "rm", "arcade", "game", "globe", "earth", "ascii", "totem", "seq", "beat", "daw", "graph", "map", "meow", "meteor", "ping", "lang", "en", "zh", "theme", "latte", "crt", "komari", "vinyl", "play", "playlist", "netease", "ncm", "crate", "pause", "viz", "screensaver", "ambient", "rain", "memos", "guestbook", "install", "pwa", "wallpaper", "eggs", "lab", "paint", "synth", "debate", "cosmos", "radio", "wm", "shark", "catwalk", "matrix", "bsod", "pet", "date", "miu", "breach", "miucabin", "claude", "gemini", "neon", "antigravity", "festival", "holiday", "xmas", "christmas", "newyear", "2027", "fireworks", "kuanian", "reboot", "grub", "bios", "boot", "clear"];

    // Mark initial hero terminal intro prompt cleanly for i18n.js (prevents overwriting user commands)
    const termBody = document.getElementById("term-body");
    if (termBody) {
      const lines = termBody.querySelectorAll(":scope > .term-line");
      if (lines.length === 3 && !lines[2].dataset.userCmd && !lines[2].hasAttribute("data-term-intro")) {
        lines[2].setAttribute("data-term-intro", "1");
      }
    }

    const termInput = document.getElementById("term-input");
    if (termInput && !termInput.dataset.bound) {
      termInput.dataset.bound = "1";
      termInput.addEventListener("input", () => {
        const r = termInput.getBoundingClientRect();
        const x = Math.min(r.right - 8, r.left + Math.min(r.width - 12, termInput.value.length * 8 + 10));
        spawnSparks(x, r.top + r.height / 2, 4);
      });
      termInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          const val = termInput.value;
          termInput.value = "";
          runCommand(val);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          if (cmdHistory.length > 0) {
            histPos = Math.min(cmdHistory.length - 1, histPos + 1);
            termInput.value = cmdHistory[histPos];
          }
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          if (histPos > 0) {
            histPos -= 1;
            termInput.value = cmdHistory[histPos];
          } else {
            histPos = -1;
            termInput.value = "";
          }
        } else if (e.key === "Tab") {
          e.preventDefault();
          const trimmedStart = termInput.value.replace(/^\s+/, "");
          const spaceIdx = trimmedStart.indexOf(" ");
          if (spaceIdx > 0) {
            const verb = trimmedStart.slice(0, spaceIdx).toLowerCase();
            const argPart = trimmedStart.slice(spaceIdx + 1);
            if (["cd", "ls", "cat", "rm", "tree", "touch"].includes(verb)) {
              const slashIdx = argPart.lastIndexOf("/");
              const dirPrefix = slashIdx >= 0 ? argPart.slice(0, slashIdx + 1) : "";
              const basePrefix = slashIdx >= 0 ? argPart.slice(slashIdx + 1) : argPart;
              const lookupDir = getVfsNode(resolveVfsPath(dirPrefix || ".", vfsCwd));
              if (lookupDir && lookupDir.type === "dir") {
                const names = sortVfsEntries(lookupDir.node, false).filter(
                  (n) =>
                    n.toLowerCase().startsWith(basePrefix.toLowerCase()) &&
                    (verb !== "cd" || typeof lookupDir.node[n] !== "string")
                );
                if (names.length > 0) {
                  const picked = names[0];
                  const suffix = typeof lookupDir.node[picked] === "string" ? "" : "/";
                  termInput.value = `${verb} ${dirPrefix}${picked}${suffix}`;
                  return;
                }
              }
            }
          }
          const prefix = trimmedStart.toLowerCase();
          const match = KNOWN.find((c) => c.startsWith(prefix));
          if (match) termInput.value = match;
        }
      });
    }

    document.querySelectorAll("[data-open-diag]").forEach((el) => {
      if (el.dataset.kbdBound) return;
      el.dataset.kbdBound = "1";
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDiag();
        }
      });
    });

    updateClocks();
    refreshTelemetry();
    mountMiniScope();
    initGuestbookPage();
    if (window.CxestyAboutDrawer && window.CxestyAboutDrawer.syncEmbed) {
      window.CxestyAboutDrawer.syncEmbed();
    }
    if (window.CxestyShadow && window.CxestyShadow.syncFooter) {
      window.CxestyShadow.syncFooter();
    }
    if (!isInitialBoot) {
      const stationMod = window.CxestyStation || window.CxestyPlus;
      if (stationMod && stationMod.syncPage) {
        stationMod.syncPage();
      }
    }
    if (window.CxestyEggs && typeof window.CxestyEggs.syncPage === "function") {
      window.CxestyEggs.syncPage();
    }
    if (window.CxestyMiu && window.CxestyMiu.syncPage) {
      window.CxestyMiu.syncPage();
    }
    if (window.CxestyMiuV5 && window.CxestyMiuV5.sync) {
      window.CxestyMiuV5.sync();
    }
    if (window.CxestyPro && window.CxestyPro.syncPage) {
      window.CxestyPro.syncPage();
    }
    if (window.CxestyFestivals && window.CxestyFestivals.syncPage) {
      window.CxestyFestivals.syncPage();
    }
    window.dispatchEvent(
      new CustomEvent("cxesty:page-ready", {
        detail: { url: location.href, initial: Boolean(isInitialBoot) },
      })
    );
  }

  /* ------------------------------------------------------------------------
     10. Seamless PJAX Soft Router (Zero Audio / Wallpaper Interruption!)
     ------------------------------------------------------------------------ */
  // Normalize persistent topbar, statusbar & <head> icon/manifest relative URLs once on boot
  function normalizePersistentLinks() {
    document
      .querySelectorAll('head link[rel*="icon"], head link[rel="manifest"], head link[rel="apple-touch-icon"]')
      .forEach((el) => {
        const raw = el.getAttribute("href");
        if (!raw || /^(?:https?:|data:|blob:)/i.test(raw)) return;
        try {
          el.href = new URL(raw, location.href).href;
        } catch (_) {}
      });
    document.querySelectorAll(".topbar a[href], .statusbar a[href]").forEach((a) => {
      const raw = a.getAttribute("href");
      if (!raw || raw.startsWith("http") || raw.startsWith("mailto:")) return;
      a.href = new URL(raw, location.href).href;
    });
  }
  normalizePersistentLinks();

  let lastActiveNavSection = "";
  let scrollSpyLockUntil = 0;
  let navGlideEl = null;

  function syncNavGlideIndicator(immediate) {
    const nav = document.querySelector(".topbar .nav-tabs");
    if (!nav) return;
    if (!navGlideEl || !nav.contains(navGlideEl)) {
      navGlideEl = nav.querySelector(".nav-glide-indicator");
      if (!navGlideEl) {
        navGlideEl = document.createElement("span");
        navGlideEl.className = "nav-glide-indicator";
        navGlideEl.setAttribute("aria-hidden", "true");
        nav.appendChild(navGlideEl);
      }
      nav.classList.add("has-glide");
    }
    const active = nav.querySelector(".nav-tab.active");
    if (!active) {
      navGlideEl.classList.remove("is-visible");
      return;
    }
    const cs = window.getComputedStyle ? getComputedStyle(active) : null;
    const padL = cs ? parseFloat(cs.paddingLeft) || 0 : 12;
    const padR = cs ? parseFloat(cs.paddingRight) || 0 : 12;
    const base = active.offsetParent === nav ? 0 : nav.offsetLeft;
    const x = active.offsetLeft - base + padL;
    const w = Math.max(12, active.offsetWidth - padL - padR);
    if (immediate) navGlideEl.classList.add("no-anim");
    navGlideEl.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0) scaleX(${w.toFixed(1)})`;
    navGlideEl.classList.add("is-visible");
    if (immediate) {
      void navGlideEl.offsetWidth;
      navGlideEl.classList.remove("no-anim");
    }
  }

  function setActiveNavSection(section, immediate) {
    if (!section) section = "home";
    const changed = section !== lastActiveNavSection;
    lastActiveNavSection = section;

    document.querySelectorAll(".topbar .nav-tab").forEach((tab) => {
      const text = (tab.textContent || "").toLowerCase();
      const match =
        (section === "home" && text.includes("~/home")) ||
        (section === "projects" && text.includes("~/projects")) ||
        (section === "cinema" && text.includes("~/cinema")) ||
        (section === "posts" && text.includes("~/posts")) ||
        (section === "miu" && text.includes("~/miu")) ||
        (section === "about" && text.includes("~/about"));
      tab.classList.toggle("active", match);
    });
    document.querySelectorAll(".topbar .gb-top-pill").forEach((pill) => {
      pill.classList.toggle("active", section === "guestbook");
    });
    if (changed || immediate) {
      revealActiveNavTab();
      syncNavGlideIndicator(Boolean(immediate));
    }
  }

  function updateActiveNavTab(urlObj, immediate) {
    const rootPath = siteRootUrl.pathname.replace(/\/$/, "");
    let sub = urlObj.pathname;
    if (rootPath && sub.startsWith(rootPath)) sub = sub.slice(rootPath.length);
    sub = sub.replace(/index\.html$/, "");

    let section = "home";
    if (sub.startsWith("/posts")) section = "posts";
    else if (sub.startsWith("/guestbook")) section = "guestbook";
    else if (sub.startsWith("/miu")) section = "miu";
    else if (sub.startsWith("/about")) section = "about";
    else if (urlObj.hash === "#projects") section = "projects";
    else if (urlObj.hash === "#posts") section = "posts";
    else if (urlObj.hash === "#miu-showcase") section = "miu";
    else if (urlObj.hash === "#cinema") section = "cinema";
    else if (urlObj.hash === "#pulse" || urlObj.hash === "#setup") section = "about";

    setActiveNavSection(section, immediate);
  }

  // Homepage ScrollSpy: keeps topbar active tab & gliding hairline synced with scroll position
  const HOME_SPY_SECTIONS = [
    { id: "hero", section: "home" },
    { id: "projects", section: "projects" },
    { id: "posts", section: "posts" },
    { id: "miu-showcase", section: "miu" },
    { id: "cinema", section: "cinema" },
    { id: "pulse", section: "about" },
    { id: "setup", section: "about" },
  ];
  let navSpyRaf = 0;

  function syncHomeNavScrollSpy(force) {
    if (!force && performance.now() < scrollSpyLockUntil) return;
    if (!document.getElementById("hero") || !document.getElementById("projects")) return;

    const scrollY = window.scrollY || window.pageYOffset || 0;
    const docEl = document.documentElement;
    const maxScroll = Math.max(0, (docEl ? docEl.scrollHeight : 0) - window.innerHeight);

    let matched = "home";
    if (scrollY < 48) {
      matched = "home";
    } else if (maxScroll > 120 && scrollY >= maxScroll - 28) {
      matched = "about";
    } else {
      const probeY = Math.max(100, Math.min(280, window.innerHeight * 0.32));
      for (let i = 0; i < HOME_SPY_SECTIONS.length; i++) {
        const entry = HOME_SPY_SECTIONS[i];
        const el = document.getElementById(entry.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= probeY) matched = entry.section;
      }
    }
    setActiveNavSection(matched, false);
  }

  function scheduleHomeNavSpy() {
    if (navSpyRaf) return;
    navSpyRaf = requestAnimationFrame(() => {
      navSpyRaf = 0;
      syncHomeNavScrollSpy(false);
    });
  }

  // v20: horizontally scrollable nav tabs -> edge fade cues + keep active tab in view
  function syncNavOverflow() {
    const nav = document.querySelector(".topbar .nav-tabs");
    if (!nav) return;
    const max = nav.scrollWidth - nav.clientWidth;
    nav.classList.toggle("fade-left", max > 2 && nav.scrollLeft > 2);
    nav.classList.toggle("fade-right", max > 2 && nav.scrollLeft < max - 2);
  }
  function revealActiveNavTab() {
    const nav = document.querySelector(".topbar .nav-tabs");
    const active = nav && nav.querySelector(".nav-tab.active");
    if (nav && active && nav.scrollWidth > nav.clientWidth + 2) {
      // offsetLeft is relative to the offsetParent; subtract nav's own offset so the
      // math stays correct even if .nav-tabs is not the positioned ancestor
      const base = active.offsetParent === nav ? 0 : nav.offsetLeft;
      const left = active.offsetLeft - base - (nav.clientWidth - active.offsetWidth) / 2;
      nav.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
    }
    requestAnimationFrame(syncNavOverflow);
  }
  (function bindNavOverflow() {
    const nav = document.querySelector(".topbar .nav-tabs");
    if (!nav) return;
    nav.addEventListener("scroll", syncNavOverflow, { passive: true });
    window.addEventListener("scroll", scheduleHomeNavSpy, { passive: true });
    window.addEventListener(
      "resize",
      () => {
        syncNavOverflow();
        syncNavGlideIndicator(true);
        scheduleHomeNavSpy();
      },
      { passive: true }
    );
    window.addEventListener("cxesty:lang-change", () =>
      requestAnimationFrame(() => {
        syncNavOverflow();
        syncNavGlideIndicator(true);
      })
    );
    window.addEventListener("cxesty:page-ready", () =>
      requestAnimationFrame(() => {
        syncNavGlideIndicator(false);
        if (window.scrollY > 48) syncHomeNavScrollSpy(false);
      })
    );
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => syncNavGlideIndicator(true)).catch(() => {});
    }
    revealActiveNavTab();
  })();

  // v20: keyboard "skip to content" link (survives PJAX because it targets the live <main>)
  (function mountSkipLink() {
    if (document.querySelector(".skip-link")) return;
    const skip = document.createElement("a");
    skip.className = "skip-link";
    skip.href = "#main";
    const label = () => (skip.textContent = t("跳到正文", "Skip to content"));
    label();
    skip.addEventListener("click", (e) => {
      const main = document.querySelector("main");
      if (!main) return;
      e.preventDefault();
      main.setAttribute("tabindex", "-1");
      main.focus({ preventScroll: true });
      main.scrollIntoView({ block: "start" });
    });
    window.addEventListener("cxesty:lang-change", label);
    document.body.insertAdjacentElement("afterbegin", skip);
  })();

  function safeHashScroll(hash, fallbackToTop) {
    if (!hash || hash === "#") return false;
    if (hash.startsWith("#beat=")) {
      if (window.CxestyPro && typeof window.CxestyPro.checkBeatHash === "function") {
        window.CxestyPro.checkBeatHash(true);
      } else if (core && typeof core.loadModule === "function") {
        core.loadModule("pro").then((m) => m && m.checkBeatHash && m.checkBeatHash(true)).catch(() => {});
      }
      return true;
    }
    const low = hash.toLowerCase();
    if (low === "#shadow" || low === "#0300") {
      if (window.CxestyShadow && typeof window.CxestyShadow.open === "function") {
        window.CxestyShadow.open(undefined, false);
      }
      return true;
    }
    let id = hash.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch (_) {}
    let targetEl = id ? document.getElementById(id) : null;
    if (!targetEl) {
      try {
        targetEl = document.querySelector(hash);
      } catch (_) {
        targetEl = null;
      }
    }
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth" });
      return true;
    }
    if (fallbackToTop) window.scrollTo(0, 0);
    return false;
  }

  /* Speculative Hover/Focus/Touch HTML Prefetch Cache + 1.5px Nav Hairline + View Transitions */
  const PREFETCH_MAX = 12;
  const PREFETCH_TTL_MS = 60000;
  const htmlPrefetchCache = new Map(); // canonicalKey -> { html, ts }
  const htmlPrefetchFlight = new Map(); // canonicalKey -> Promise<string>
  let navBarEl = null;
  let navBarShowTimer = null;
  let navBarHideTimer = null;

  function normPageKey(urlObj) {
    return urlObj.origin + urlObj.pathname.replace(/index\.html$/, "") + urlObj.search;
  }

  function canSpeculativelyPrefetch() {
    if (document.hidden || navigator.onLine === false) return false;
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn) {
      if (conn.saveData) return false;
      if (typeof conn.effectiveType === "string" && /(?:slow-2g|2g)/i.test(conn.effectiveType)) return false;
    }
    return true;
  }

  function readCachedHtml(key) {
    const entry = htmlPrefetchCache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.ts > PREFETCH_TTL_MS) {
      htmlPrefetchCache.delete(key);
      return null;
    }
    // Refresh LRU order
    htmlPrefetchCache.delete(key);
    htmlPrefetchCache.set(key, entry);
    return entry.html;
  }

  function writeCachedHtml(key, html) {
    if (htmlPrefetchCache.has(key)) htmlPrefetchCache.delete(key);
    htmlPrefetchCache.set(key, { html, ts: Date.now() });
    if (htmlPrefetchCache.size > PREFETCH_MAX) {
      const oldestKey = htmlPrefetchCache.keys().next().value;
      if (oldestKey !== undefined) htmlPrefetchCache.delete(oldestKey);
    }
  }

  function fetchPageHtml(destUrl, lowPriority) {
    const key = normPageKey(destUrl);
    const cached = readCachedHtml(key);
    if (cached) return Promise.resolve(cached);
    if (htmlPrefetchFlight.has(key)) return htmlPrefetchFlight.get(key);

    const opts = {
      credentials: "same-origin",
      headers: { Accept: "text/html" },
    };
    if (lowPriority) opts.priority = "low";

    const p = fetch(destUrl.href, opts)
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.text();
      })
      .then((html) => {
        writeCachedHtml(key, html);
        return html;
      })
      .finally(() => {
        if (htmlPrefetchFlight.get(key) === p) htmlPrefetchFlight.delete(key);
      });

    htmlPrefetchFlight.set(key, p);
    return p;
  }

  function prefetchLinkElement(a) {
    if (!canSpeculativelyPrefetch() || !isPjaxEligibleLink(a)) return;
    let dest;
    try {
      dest = new URL(a.href, location.href);
    } catch (_) {
      return;
    }
    const cur = new URL(location.href);
    if (dest.origin === cur.origin && dest.pathname.replace(/index\.html$/, "") === cur.pathname.replace(/index\.html$/, "")) {
      return;
    }
    fetchPageHtml(dest, true).catch(() => {});
  }

  function ensureNavBar() {
    if (navBarEl && navBarEl.isConnected) return navBarEl;
    navBarEl = document.getElementById("cx-nav-progress");
    if (!navBarEl) {
      navBarEl = document.createElement("div");
      navBarEl.id = "cx-nav-progress";
      navBarEl.setAttribute("aria-hidden", "true");
      document.body.appendChild(navBarEl);
    }
    return navBarEl;
  }

  function startNavProgress() {
    clearTimeout(navBarShowTimer);
    clearTimeout(navBarHideTimer);
    navBarShowTimer = setTimeout(() => {
      const bar = ensureNavBar();
      bar.classList.remove("is-done");
      bar.classList.add("is-loading");
    }, 65);
  }

  function finishNavProgress() {
    clearTimeout(navBarShowTimer);
    clearTimeout(navBarHideTimer);
    if (!navBarEl || !navBarEl.classList.contains("is-loading")) return;
    navBarEl.classList.remove("is-loading");
    navBarEl.classList.add("is-done");
    navBarHideTimer = setTimeout(() => {
      if (navBarEl) navBarEl.classList.remove("is-done");
    }, 260);
  }

  let navSeq = 0;
  async function softNavigate(targetHref, pushState = true) {
    const dest = new URL(targetHref, location.href);
    const cur = new URL(location.href);

    // Same document path -> just scroll to hash or top!
    if (dest.origin === cur.origin && dest.pathname.replace(/index\.html$/, "") === cur.pathname.replace(/index\.html$/, "")) {
      if (pushState && dest.hash !== cur.hash) {
        history.pushState({ pjax: true }, "", dest.href);
      }
      scrollSpyLockUntil = performance.now() + 750;
      if (dest.hash) {
        safeHashScroll(dest.hash, false);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      updateActiveNavTab(dest);
      return;
    }

    if (gbAbortCtrl) {
      try {
        gbAbortCtrl.abort();
      } catch (_) {}
      gbAbortCtrl = null;
    }

    const seq = ++navSeq;
    const key = normPageKey(dest);
    const isWarm = Boolean(readCachedHtml(key));
    if (!isWarm) startNavProgress();

    try {
      const html = await fetchPageHtml(dest, false);
      if (seq !== navSeq) return;

      const doc = new DOMParser().parseFromString(html, "text/html");
      const newMain = doc.querySelector("main");
      if (!newMain) throw new Error("No <main> in target");

      const applySwap = () => {
        if (pushState) {
          history.pushState({ pjax: true }, "", dest.href);
        }
        document.title = doc.title || document.title;

        // Sync <main>
        const liveMain = document.querySelector("main");
        const importedMain = document.importNode(newMain, true);
        if (liveMain) liveMain.replaceWith(importedMain);

        // Sync optional .site-footer
        const newFooter = doc.querySelector("footer.site-footer");
        const liveFooter = document.querySelector("footer.site-footer");
        if (newFooter && !liveFooter) {
          importedMain.insertAdjacentElement("afterend", document.importNode(newFooter, true));
        } else if (!newFooter && liveFooter) {
          liveFooter.remove();
        } else if (newFooter && liveFooter) {
          liveFooter.replaceWith(document.importNode(newFooter, true));
        }

        // Ensure #diag-modal exists if navigating from a subpage back to home
        const newDiag = doc.getElementById("diag-modal");
        if (newDiag && !document.getElementById("diag-modal")) {
          document.body.appendChild(document.importNode(newDiag, true));
        }

        updateActiveNavTab(dest);
        if (window.CxestyI18n && window.CxestyI18n.applyDom) {
          window.CxestyI18n.applyDom();
        }
        bindPageLocalInputs(false);

        if (dest.hash) {
          safeHashScroll(dest.hash, true);
        } else {
          window.scrollTo({ top: 0, behavior: "instant" });
        }
      };

      const canVt =
        typeof document.startViewTransition === "function" &&
        !(reducedMotionMq && reducedMotionMq.matches) &&
        !document.documentElement.classList.contains("vt-theme");

      if (canVt) {
        const rootEl = document.documentElement;
        rootEl.classList.add("vt-nav");
        const clearVtNav = () => {
          clearTimeout(window.__cxVtNavT);
          rootEl.classList.remove("vt-nav");
        };
        clearTimeout(window.__cxVtNavT);
        window.__cxVtNavT = setTimeout(clearVtNav, 700);
        try {
          const vt = document.startViewTransition(applySwap);
          vt.finished.catch(() => {}).finally(clearVtNav);
        } catch (_) {
          clearVtNav();
          applySwap();
        }
      } else {
        applySwap();
      }
      finishNavProgress();
    } catch (_) {
      finishNavProgress();
      location.href = dest.href;
    }
  }

  function isPjaxEligibleLink(a) {
    if (!a || !a.href) return false;
    if (a.target && a.target !== "_self") return false;
    if (a.hasAttribute("download")) return false;
    const raw = a.getAttribute("href") || "";
    if (raw.startsWith("mailto:") || raw.startsWith("tel:") || raw.startsWith("javascript:")) return false;
    let url;
    try {
      url = new URL(a.href, location.href);
    } catch (_) {
      return false;
    }
    if (url.origin !== siteRootUrl.origin) return false;
    if (!url.pathname.startsWith(siteRootUrl.pathname.replace(/\/$/, ""))) return false;
    if (/\.(xml|json|m4a|mp3|webp|png|jpg|jpeg|svg|ico|pdf|zip)$/i.test(url.pathname)) return false;
    return true;
  }

  document.addEventListener("pointerenter", (e) => {
    const a = e.target && e.target.closest && e.target.closest("a[href]");
    if (a) prefetchLinkElement(a);
  }, true);

  document.addEventListener("focusin", (e) => {
    const a = e.target && e.target.closest && e.target.closest("a[href]");
    if (a) prefetchLinkElement(a);
  });

  document.addEventListener("touchstart", (e) => {
    const a = e.target && e.target.closest && e.target.closest("a[href]");
    if (a) prefetchLinkElement(a);
  }, { passive: true });

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target && e.target.closest && e.target.closest("a[href]");
    if (!isPjaxEligibleLink(a)) return;
    e.preventDefault();
    if (window.CxestyAboutDrawer) window.CxestyAboutDrawer.close();
    softNavigate(a.href, true);
  });

  window.addEventListener("popstate", () => {
    softNavigate(location.href, false);
  });

  window.CxestyRouter = {
    navigate: (url) => softNavigate(url, true),
  };

  /* ------------------------------------------------------------------------
     11. VS Code Style Ctrl+K Command Palette (Uses PJAX so music never stops!)
     ------------------------------------------------------------------------ */
  const paletteModal = document.getElementById("palette-modal");
  const paletteInput = document.getElementById("palette-input");
  const paletteList = document.getElementById("palette-list");

  function getPaletteItems() {
    return [
      { label: t("🕹️ 轨道弹幕像素街机 · ORBITAL BREACH (Arcade)", "🕹️ ORBITAL BREACH · Pixel Bullet-Hell Arcade"), tag: "arcade", keywords: ["arcade", "game", "breach", "街机", "弹幕"], run: () => window.CxestyArcade && window.CxestyArcade.openArcade() },
      { label: t("🎛️ 16 步像素编曲机 · Chiptune Sequencer (.wav)", "🎛️ 16-Step Chiptune Sequencer (.wav Export)"), tag: "seq", keywords: ["seq", "beat", "daw", "chiptune", "wav", "编曲", "节奏"], run: () => window.CxestyPro && window.CxestyPro.openSequencer() },
      { label: t("🌌 交互知识星图 · Knowledge Constellation Graph", "🌌 Knowledge Constellation Graph"), tag: "graph", keywords: ["graph", "map", "constellation", "星图", "知识"], run: () => window.CxestyPro && window.CxestyPro.openGraph() },
      { label: t("🛰️ 3D 实时昼夜轨道地球仪 · Orbital Globe", "🛰️ 3D Real-Time Day/Night Orbital Globe"), tag: "globe", keywords: ["globe", "earth", "3d", "地球", "昼夜"], run: () => window.CxestyArcade && window.CxestyArcade.openGlobe() },
      { label: t("✦ 3D ASCII Logo Morph · WebGL2 图腾", "✦ 3D ASCII Logo Morph · WebGL2 Totem"), tag: "ascii", keywords: ["ascii", "totem", "webgl", "webgl2", "logo", "morph", "3d", "arch", "gemini", "claude", "nixos", "图腾", "粒子"], run: () => Promise.resolve(softNavigate(rel("#projects"))).then(() => window.CxestyAscii && window.CxestyAscii.mount && window.CxestyAscii.mount()) },
      { label: t("🔌 重启进入 GRUB 开机引导 (Reboot / BIOS)", "🔌 Reboot into GRUB2 Multi-OS Bootloader (BIOS)"), tag: "boot", keywords: ["reboot", "grub", "bios", "boot", "os", "重启", "开机", "系统"], run: () => window.CxestyBoot && window.CxestyBoot.reboot() },
      { label: t("🎄 节日主题切换器 · 8 大节日 / 自动适配", "🎄 Holiday Theme Switcher · 8 Festivals / Auto (UTC+8)"), tag: "festival", keywords: ["festival", "holiday", "xmas", "christmas", "cny", "sakura", "midautumn", "halloween", "valentine", "节日", "圣诞", "春节", "樱花", "中秋", "万圣", "情人节"], run: () => window.CxestyFestivals && window.CxestyFestivals.openPicker() },
      { label: t("🎆 跨年 10 秒倒计时与像素烟花彩蛋 (New Year Egg)", "🎆 New Year 10s Countdown & Pixel Fireworks Egg"), tag: "newyear", keywords: ["newyear", "2027", "fireworks", "kuanian", "countdown", "跨年", "烟花", "倒计时", "彩蛋"], run: () => window.CxestyFestivals && window.CxestyFestivals.launchNewYearShow(true) },
      { label: t("切换语言 · Switch to English (中 / EN)", "Switch Language · 切换回中文 (EN / 中)"), tag: "lang", run: () => window.CxestyI18n && window.CxestyI18n.toggle() },
      { label: t("返回首页 · Orbital Station", "Home · Orbital Station"), tag: "nav", run: () => softNavigate(rel("")) },
      { label: t("浏览开源项目 · Projects (9)", "Browse Open-Source Projects (9)"), tag: "section", keywords: ["projects", "repo", "github", "rust", "perflite", "lan-bridge", "voice", "开源", "项目"], run: () => softNavigate(rel("#projects")) },
      { label: t("🎬 放映厅 CH-02 · jackzebra - 就是这种感觉 (DIY MV)", "🎬 Cinema CH-02 · jackzebra - That's The Feeling (DIY MV)"), tag: "cinema", keywords: ["cinema", "bilibili", "jackzebra", "mv", "ch-02", "BV1dGUWzAE63", "放映", "翻唱"], run: () => Promise.resolve(softNavigate(rel("#cinema"))).then(() => selectCinemaChannel("BV1dGUWzAE63", false)) },
      { label: t("🎬 放映厅 CH-01 · 空间站经典信号 (BV1H1N76PEPv)", "🎬 Cinema CH-01 · Station Classic Stream (BV1H1N76PEPv)"), tag: "cinema", keywords: ["cinema", "bilibili", "ch-01", "BV1H1N76PEPv", "放映"], run: () => Promise.resolve(softNavigate(rel("#cinema"))).then(() => selectCinemaChannel("BV1H1N76PEPv", false)) },
      { label: t("轨道留言板 · Guestbook (写留言/打卡)", "Orbital Guestbook · Leave a Note"), tag: "page", run: () => softNavigate(rel("guestbook/")) },
      { label: t("🐾 专属舱室 · 未寻 / Miu-3250 (/miu/)", "🐾 Miu-3250 Dedicated Cabin (/miu/)"), tag: "miu", run: () => softNavigate(rel("miu/")) },
      { label: t("📡 弹出 SECTOR 3-250 网核档案终端", "📡 Open SECTOR 3-250 Webcore Terminal"), tag: "miu", run: () => window.CxestyMiu && window.CxestyMiu.openModal() },
      { label: t("🛸 切换太空舱窗外未寻 (漂浮 / 贴窗 / 隐藏)", "🛸 Cycle Space Cabin Miu (Drift / Peek / Off)"), tag: "miu", run: () => { if (window.CxestySpace && window.CxestySpace.cycleMiuMode) { const m = window.CxestySpace.cycleMiuMode(); showToast(t("🛸 窗外未寻模式: ", "🛸 Cabin Miu mode: ") + m); } } },
      { label: t("⚡ 开关第四面墙故障波 (4TH WALL BREACH)", "⚡ Toggle 4th-Wall Breach Glitch HUD"), tag: "miu", run: () => window.CxestyMiu && window.CxestyMiu.toggleBreach() },
      { label: t("阅读全部日志 · Posts (5)", "All Transmissions · Posts (5)"), tag: "page", run: () => softNavigate(rel("posts/")) },
      { label: t("文章: 主体性的光辉：在热寂中逆熵而行 (2026-12-01)", "Essay: The Radiance of Subjectivity: Going Negentropic (2026-12-01)"), tag: "post", run: () => softNavigate(rel("posts/subjectivity-and-negentropy/")) },
      { label: t("文章: 超越、退化与语言的重力 (2026-06-12)", "Essay: Beyond, Regression & Gravity of Language"), tag: "post", run: () => softNavigate(rel("posts/beyond-and-alienation/")) },
      { label: t("文章: 第一缕阳光与锚点 (2026-05-28)", "Essay: The First Ray of Sunlight & Anchors"), tag: "post", run: () => softNavigate(rel("posts/first-ray-and-anchor/")) },
      { label: t("文章: 学校教育、从众与“我是谁” (2025-05-02)", 'Essay: Schooling, Conformity & "Who Is You?" (2025-05-02)'), tag: "post", run: () => softNavigate(rel("posts/school-and-conformity/")) },
      { label: t("侧边栏 About Me · Neon 视角", "About Me Drawer · Neon Profile"), tag: "about", run: () => window.CxestyAboutDrawer && window.CxestyAboutDrawer.open("neon") },
      { label: t("侧边栏 About Me · Claude 视角", "About Me Drawer · Claude Profile"), tag: "about", run: () => window.CxestyAboutDrawer && window.CxestyAboutDrawer.open("claude") },
      { label: t("侧边栏 About Me · DeepSeek 视角", "About Me Drawer · DeepSeek Lens"), tag: "about", run: () => window.CxestyAboutDrawer && window.CxestyAboutDrawer.open("deepseek") },
      { label: t("关于我与桌面配置 · About & Setup", "About & Desktop Setup"), tag: "page", run: () => softNavigate(rel("about/")) },
      { label: t("黑胶唱片机 · 播放/暂停 Odiokasetto De Saisei", "Vinyl Player · Play/Pause Odiokasetto De Saisei"), tag: "music", run: () => { if (window.CxestyVinyl) { window.CxestyVinyl.expand(true); window.CxestyVinyl.toggle(); } } },
      { label: t("☁️ 网易云唱片架 · 站长精选 23 首 (含默认黑胶切换)", "☁️ NetEase Cloud Crate · 23 Curated Tracks (+ Default Vinyl)"), tag: "music", keywords: ["netease", "ncm", "playlist", "crate", "music", "rory", "jackzebra", "breakcore", "歌单", "网易云"], run: () => window.CxestyVinyl && window.CxestyVinyl.openCrate() },
      { label: t("✨ 黑胶全屏粒子光谱屏保 (Screensaver)", "✨ Fullscreen Vinyl Spectrum Screensaver"), tag: "music", run: () => window.CxestyVinyl && window.CxestyVinyl.openScreensaver() },
      { label: t("🌧️ 开关深夜白噪音混音 (底噪 / 舱室 / 细雨)", "🌧️ Toggle Midnight Ambient White Noise"), tag: "music", run: () => window.CxestyVinyl && window.CxestyVinyl.toggleAmbientPreset() },
      { label: t("📝 轨道碎片随手记 · Orbital Memos", "📝 Orbital Memos Micro-Timeline"), tag: "page", run: () => softNavigate(rel("posts/")) },
      { label: t("📱 安装为独立桌面/手机应用 (PWA)", "📱 Install as Standalone Desktop/Mobile App (PWA)"), tag: "pwa", run: () => window.CxestyPlus && window.CxestyPlus.installPwa() },
      { label: t("发射像素流星雨 · Spawn Meteor Shower", "Spawn Pixel Meteor Shower"), tag: "fx", run: () => window.CxestySpace && window.CxestySpace.spawnMeteorShower(8) },
      { label: t("进入沉浸壁纸模式 · Space Cabin Fullscreen", "Fullscreen Space Cabin Wallpaper"), tag: "view", run: () => toggleImmersive(true) },
      { label: t("切换配色: Catppuccin Macchiato", "Theme: Catppuccin Macchiato"), tag: "theme", run: () => applyMode("macchiato") },
      { label: t("☀️ 切换配色: Catppuccin Latte 樱花白昼", "☀️ Theme: Catppuccin Latte Daylight"), tag: "theme", run: () => applyMode("latte") },
      { label: t("切换配色: Orbital CRT 荧光终端", "Theme: Orbital CRT"), tag: "theme", run: () => applyMode("crt") },
      { label: t("切换配色: 小鞠知花彩蛋背景 (Komari)", "Theme: Komari Secret Wallpaper"), tag: "theme", run: () => applyMode("komari") },
      { label: t("开关 CRT 扫描线效果", "Toggle CRT Scanlines"), tag: "fx", run: () => toggleCrt() },
      { label: t("彩蛋雷达与线索手册 · 7 个隐藏彩蛋 (Eggs)", "Orbital Egg Radar & Clues (7 Eggs)"), tag: "eggs", run: () => window.CxestyEggs && window.CxestyEggs.trophies() },
      { label: t("🧪 空间站实验舱 · 16×16 像素放飞画板", "🧪 Orbital Lab · 16×16 Pixel Sprite Painter"), tag: "lab", run: () => window.CxestyLab && window.CxestyLab.open("paint") },
      { label: t("🎹 迷你 8-Bit 太空合成器 (五声音阶)", "🎹 8-Bit Pentatonic Space Synth"), tag: "lab", run: () => window.CxestyLab && window.CxestyLab.open("synth") },
      { label: t("🤖 三模型互呛剧场 (Neon × Claude × DeepSeek)", "🤖 3-AI Debate Theater (Neon × Claude × DeepSeek)"), tag: "lab", run: () => window.CxestyLab && window.CxestyLab.open("debate") },
      { label: t("⏳ 宇宙尺度遥测仪 (地球里程 / 光速 / 世纪进度)", "⏳ Cosmic Perspective HUD (Earth / Light / Century)"), tag: "lab", run: () => window.CxestyLab && window.CxestyLab.open("cosmos") },
      { label: t("📻 深空信号盲盒机 (怪话 / ASCII / 现算旋律)", "📻 Deep-Space Signal Blind-Box Radio"), tag: "lab", run: () => window.CxestyLab && window.CxestyLab.open("radio") },
      { label: t("🖥️ 启动 Catppuccin WebOS 自由拖拽桌面模式", "🖥️ Launch Catppuccin WebOS Floating Windows"), tag: "lab", run: () => window.CxestyLab && window.CxestyLab.enterWebOs() },
      { label: t("✻ 召唤小 Claude · 嘻嘻喵", "✻ Summon Little Claude · hehe-meow"), tag: "fun", run: () => summonClaudeBuddy() },
      { label: t("✦ 召唤 Gemini · Neon 双星零重力 (Antigravity)", "✦ Summon Gemini · Neon Twin-Star Antigravity Zero-G"), tag: "fun", keywords: ["gemini", "neon", "antigravity", "ai", "双子", "零重力"], run: () => summonGeminiBuddy() },
      { label: t("摸一摸状态栏小猫 ♥", "Pet the Status-Bar Kitty ♥"), tag: "pet", run: () => petKitty() },
      { label: t("查看国内连接体检与加速方案", "Performance & Zero-CDN Diagnostics"), tag: "net", run: () => openDiag() },
      { label: t("访问 GitHub @ttdssb ↗", "Open GitHub @ttdssb ↗"), tag: "ext", run: () => window.open("https://github.com/ttdssb", "_blank", "noopener,noreferrer") },
    ];
  }

  function getHiddenPaletteItem() {
    return {
      label: t("CH-00 // 翻到背面 · 阴暗的我 (03:00 AM)", "CH-00 // Flip to B-Side · The Shadow Self (03:00 AM)"),
      tag: "hidden",
      keywords: ["阴暗", "shadow", "dark", "void", "0300", "bside", "背面", "深夜", "ch-00"],
      run: () => window.CxestyShadow && window.CxestyShadow.open(),
    };
  }

  let palSelected = 0;
  let palFiltered = getPaletteItems();
  let palSearchSeq = 0;
  let searchIndexCache = null;
  let searchIndexPromise = null;

  function loadSearchIndex() {
    if (searchIndexCache) return Promise.resolve(searchIndexCache);
    if (searchIndexPromise) return searchIndexPromise;
    const url = rel("assets/data/search-index.json");
    searchIndexPromise = fetch(url, { credentials: "same-origin" })
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((data) => {
        if (data && typeof data === "object" && !Array.isArray(data)) {
          searchIndexCache = {
            version: String(data.version || ""),
            essays: Array.isArray(data.essays) ? data.essays : [],
            projects: Array.isArray(data.projects) ? data.projects : [],
            pages: Array.isArray(data.pages) ? data.pages : [],
          };
          return searchIndexCache;
        }
        return null;
      })
      .catch(() => {
        searchIndexPromise = null;
        return null;
      });
    return searchIndexPromise;
  }

  function buildSearchSnippet(rawText, fullLower, terms, maxLen) {
    const text = String(rawText || "").replace(/\s+/g, " ").trim();
    if (!text) return "";
    const lower = text.toLowerCase();
    const needles = Array.from(new Set([fullLower, ...(terms || [])].filter((s) => s && s.length > 0))).sort(
      (a, b) => b.length - a.length
    );

    let firstHit = fullLower ? lower.indexOf(fullLower) : -1;
    let firstLen = firstHit >= 0 ? fullLower.length : 0;
    if (firstHit < 0) {
      for (let i = 0; i < needles.length; i++) {
        const idx = lower.indexOf(needles[i]);
        if (idx >= 0 && (firstHit < 0 || idx < firstHit)) {
          firstHit = idx;
          firstLen = needles[i].length;
        }
      }
    }

    const limit = Math.max(maxLen || 46, firstLen + 14);
    let start = 0;
    if (firstHit >= 0) {
      const lead = Math.max(8, Math.floor((limit - firstLen) / 2));
      start = Math.max(0, firstHit - lead);
    }
    let end = Math.min(text.length, start + limit);
    if (end - start < limit && start > 0) {
      start = Math.max(0, end - limit);
    }

    const slice = text.slice(start, end);
    const sliceLower = slice.toLowerCase();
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
      html += `<mark class="cmd-hit">${escapeHtml(slice.slice(s, e))}</mark>`;
      cursor = e;
    }
    if (cursor < slice.length) html += escapeHtml(slice.slice(cursor));
    if (end < text.length) html += "…";
    return html;
  }

  function sanitizeCmdSnippetHtml(raw) {
    const str = String(raw || "");
    const OPEN = "\u0000CMD_HIT_OPEN\u0000";
    const CLOSE = "\u0000CMD_HIT_CLOSE\u0000";
    return str
      .replace(/<mark\s+class="cmd-hit">/gi, OPEN)
      .replace(/<\/mark>/gi, CLOSE)
      .replace(/[<>]/g, (ch) => (ch === "<" ? "&lt;" : "&gt;"))
      .split(OPEN)
      .join('<mark class="cmd-hit">')
      .split(CLOSE)
      .join("</mark>");
  }

  function jumpToProject(projId) {
    const selectNow = () => {
      if (window.CxestyDepth && typeof window.CxestyDepth.selectProject === "function") {
        window.CxestyDepth.selectProject(projId);
        return;
      }
      const cards = document.querySelectorAll("#projects .project-card[data-proj]");
      for (let i = 0; i < cards.length; i++) {
        if (cards[i].getAttribute("data-proj") === projId) {
          cards[i].click();
          break;
        }
      }
      safeHashScroll("#projects", false);
    };
    if (document.querySelector("#projects .proj-orbit-arc")) {
      selectNow();
    } else {
      Promise.resolve(softNavigate(rel("#projects"), true)).then(() => {
        requestAnimationFrame(() => selectNow());
      });
    }
  }

  function queryLocalSearchIndex(indexData, rawQuery) {
    const q = String(rawQuery || "").trim();
    if (!q || !indexData) return [];
    const fullLower = q.toLowerCase();
    const terms = Array.from(new Set(fullLower.split(/\s+/).filter(Boolean)));
    if (terms.length === 0) return [];

    const scoreFields = (fields) => {
      let score = 0;
      let matched = 0;
      const joined = fields.map((f) => f.low).join(" ");
      for (let i = 0; i < fields.length; i++) {
        if (fields[i].low.includes(fullLower)) score += fields[i].exact;
      }
      for (let k = 0; k < terms.length; k++) {
        const term = terms[k];
        if (!joined.includes(term)) continue;
        matched += 1;
        for (let i = 0; i < fields.length; i++) {
          if (fields[i].low.includes(term)) score += fields[i].term;
        }
      }
      return { score, matched, all: matched === terms.length };
    };

    const pickMatches = (list, limit) => {
      const exact = list.filter((x) => x._all);
      const pool = exact.length > 0 ? exact : list;
      pool.sort((a, b) => b._score - a._score);
      return pool.slice(0, limit).map(({ _score, _all, ...item }) => item);
    };

    // 1. Essays (Full-Text Search with ~46-char snippet)
    const essayHits = [];
    const essays = Array.isArray(indexData.essays) ? indexData.essays : [];
    for (let i = 0; i < essays.length; i++) {
      const es = essays[i];
      const titleZh = String(es.title || "");
      const titleEn = String(es.titleEn || "");
      const tagsStr = Array.isArray(es.tags) ? es.tags.join(" ") : "";
      const bodyStr = String(es.body || "");
      const dateStr = String(es.date || "");
      const slugStr = String(es.slug || "");
      const res = scoreFields([
        { low: titleZh.toLowerCase(), exact: 30, term: 14 },
        { low: titleEn.toLowerCase(), exact: 28, term: 12 },
        { low: tagsStr.toLowerCase(), exact: 20, term: 9 },
        { low: bodyStr.toLowerCase(), exact: 18, term: 8 },
        { low: `${dateStr} ${slugStr}`.toLowerCase(), exact: 10, term: 4 },
      ]);
      if (res.matched === 0) continue;

      const bodyLow = bodyStr.toLowerCase();
      const hitInBody = bodyLow.includes(fullLower) || terms.some((tm) => bodyLow.includes(tm));
      const snippetSource = hitInBody ? bodyStr : tagsStr && tagsStr.toLowerCase().includes(fullLower) ? `${tagsStr} · ${bodyStr}` : bodyStr;
      const cleanUrl = String(es.url || `posts/${slugStr}/`).replace(/^\/+/, "");
      essayHits.push({
        isSearch: true,
        group: "essays",
        groupLabel: t("随笔全文", "Essay Full-Text"),
        label: isEn() ? titleEn || titleZh : titleZh || titleEn,
        tag: dateStr || t("随笔", "essay"),
        snippetHtml: buildSearchSnippet(snippetSource, fullLower, terms, 46),
        run: () => softNavigate(rel(cleanUrl), true),
        _score: res.score,
        _all: res.all,
      });
    }

    // 2. All 9 Open-Source Projects (jumps to #projects & lights up semicircle via CxestyDepth.selectProject)
    const projHits = [];
    const projects = Array.isArray(indexData.projects) ? indexData.projects : [];
    for (let i = 0; i < projects.length; i++) {
      const pr = projects[i];
      const nameZh = String(pr.name || "");
      const nameEn = String(pr.nameEn || "");
      const repoStr = String(pr.repo || "");
      const langStr = String(pr.lang || "");
      const idStr = String(pr.id || "");
      const tagsStr = Array.isArray(pr.tags) ? pr.tags.join(" · ") : "";
      const descZh = String(pr.desc || "");
      const descEn = String(pr.descEn || "");
      const res = scoreFields([
        { low: `${nameZh} ${nameEn}`.toLowerCase(), exact: 32, term: 15 },
        { low: `${idStr} ${repoStr}`.toLowerCase(), exact: 28, term: 12 },
        { low: `${langStr} ${tagsStr}`.toLowerCase(), exact: 22, term: 10 },
        { low: `${descZh} ${descEn}`.toLowerCase(), exact: 16, term: 7 },
      ]);
      if (res.matched === 0) continue;

      const primaryDesc = isEn() ? descEn || descZh : descZh || descEn;
      const altDesc = isEn() ? descZh : descEn;
      const hasHit = (s) => {
        const low = s.toLowerCase();
        return low.includes(fullLower) || terms.some((tm) => low.includes(tm));
      };
      let snippetSource = primaryDesc;
      if (!hasHit(primaryDesc)) {
        if (hasHit(altDesc)) snippetSource = altDesc;
        else if (hasHit(`${repoStr} ${tagsStr}`)) snippetSource = `${repoStr} · ${tagsStr}`;
      }
      projHits.push({
        isSearch: true,
        group: "projects",
        groupLabel: t("开源作品", "Open-Source Projects"),
        label: isEn() ? nameEn || nameZh : nameZh || nameEn,
        tag: langStr || "project",
        snippetHtml: buildSearchSnippet(snippetSource, fullLower, terms, 54),
        run: () => jumpToProject(idStr),
        _score: res.score,
        _all: res.all,
      });
    }

    // 3. Key Site Pages (/about/, /miu/, /guestbook/, /posts/, /categories/, /tags/)
    const pageHits = [];
    const pages = Array.isArray(indexData.pages) ? indexData.pages : [];
    for (let i = 0; i < pages.length; i++) {
      const pg = pages[i];
      const titleZh = String(pg.title || "");
      const titleEn = String(pg.titleEn || "");
      const tagsStr = Array.isArray(pg.tags) ? pg.tags.join(" · ") : "";
      const descZh = String(pg.desc || "");
      const descEn = String(pg.descEn || "");
      const urlStr = String(pg.url || "").replace(/^\/+/, "");
      const res = scoreFields([
        { low: `${titleZh} ${titleEn}`.toLowerCase(), exact: 26, term: 12 },
        { low: `${urlStr} ${tagsStr}`.toLowerCase(), exact: 20, term: 9 },
        { low: `${descZh} ${descEn}`.toLowerCase(), exact: 14, term: 6 },
      ]);
      if (res.matched === 0) continue;

      const primaryDesc = isEn() ? descEn || descZh : descZh || descEn;
      const altDesc = isEn() ? descZh : descEn;
      const lowPrimary = primaryDesc.toLowerCase();
      const snippetSource =
        lowPrimary.includes(fullLower) || terms.some((tm) => lowPrimary.includes(tm))
          ? primaryDesc
          : altDesc.toLowerCase().includes(fullLower)
          ? altDesc
          : `${tagsStr} · ${primaryDesc}`;
      pageHits.push({
        isSearch: true,
        group: "pages",
        groupLabel: t("站点页面", "Site Pages"),
        label: isEn() ? titleEn || titleZh : titleZh || titleEn,
        tag: `/${urlStr}`,
        snippetHtml: buildSearchSnippet(snippetSource, fullLower, terms, 50),
        run: () => softNavigate(rel(urlStr), true),
        _score: res.score,
        _all: res.all,
      });
    }

    const isSingleAscii = q.length === 1 && /^[a-z0-9]$/i.test(q);
    return []
      .concat(pickMatches(essayHits, 5))
      .concat(pickMatches(projHits, isSingleAscii ? 5 : 9))
      .concat(pickMatches(pageHits, isSingleAscii ? 3 : 6));
  }

  function renderPalette() {
    if (!paletteList) return;
    paletteList.innerHTML = "";
    let lastGroup = "";
    palFiltered.forEach((item, idx) => {
      if (item.group && item.group !== lastGroup) {
        lastGroup = item.group;
        const sep = document.createElement("li");
        sep.className = "palette-section-sep";
        sep.setAttribute("aria-hidden", "true");
        sep.dataset.paletteGroup = item.group;
        sep.textContent = item.groupLabel || item.group;
        paletteList.appendChild(sep);
      }
      const li = document.createElement("li");
      li.className =
        "palette-item" +
        (item.isSearch ? " is-search" : "") +
        (idx === palSelected ? " selected" : "");
      if (item.isSearch) {
        const snippetHtml = item.snippetHtml
          ? `<div class="palette-snippet cmd-snippet">${sanitizeCmdSnippetHtml(item.snippetHtml)}</div>`
          : "";
        li.innerHTML =
          `<div class="palette-item-main"><span>${escapeHtml(item.label)}</span><small>${escapeHtml(item.tag)}</small></div>` +
          snippetHtml;
      } else {
        li.innerHTML = `<span>${escapeHtml(item.label)}</span><small>${escapeHtml(item.tag)}</small>`;
      }
      li.addEventListener("click", () => {
        closePalette();
        item.run();
      });
      paletteList.appendChild(li);
      if (idx === palSelected && li.scrollIntoView) {
        li.scrollIntoView({ block: "nearest" });
      }
    });
    if (palFiltered.length === 0) {
      const empty = document.createElement("li");
      empty.className = "palette-section-sep";
      empty.textContent = t("未找到匹配命令或全文内容", "No matching commands or full-text results");
      paletteList.appendChild(empty);
    }
  }

  let paletteLastFocus = null;

  function openPalette() {
    if (!paletteModal) return;
    if (core && typeof core.isHighOverlayOpen === "function" && core.isHighOverlayOpen("palette")) return;
    palSearchSeq += 1;
    if (!paletteModal.classList.contains("open")) paletteLastFocus = document.activeElement;
    paletteModal.classList.add("open");
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    palSelected = 0;
    // Strictly lazy-fetch search-index.json ONCE on first Ctrl+K open (0 cold-boot requests)
    loadSearchIndex();
    if (paletteInput) {
      paletteInput.value = "";
      palFiltered = getPaletteItems();
      renderPalette();
      setTimeout(() => paletteInput.focus(), 30);
    }
  }

  function closePalette() {
    palSearchSeq += 1;
    if (!paletteModal || !paletteModal.classList.contains("open")) return;
    paletteModal.classList.remove("open");
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    if (paletteLastFocus && typeof paletteLastFocus.focus === "function" && document.contains(paletteLastFocus)) {
      try {
        paletteLastFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    paletteLastFocus = null;
  }

  document.querySelectorAll("[data-open-palette]").forEach((el) => el.addEventListener("click", openPalette));

  if (paletteModal) {
    paletteModal.addEventListener("click", (e) => {
      if (e.target === paletteModal) closePalette();
    });
  }

  if (paletteInput) {
    paletteInput.addEventListener("input", () => {
      const rawQ = paletteInput.value.trim();
      const q = rawQ.toLowerCase();
      const cmdHits = getPaletteItems().filter(
        (it) =>
          it.label.toLowerCase().includes(q) ||
          it.tag.toLowerCase().includes(q) ||
          (Array.isArray(it.keywords) && it.keywords.some((kw) => kw.toLowerCase().includes(q)))
      );
      const hidden = getHiddenPaletteItem();
      if (q && hidden.keywords.some((kw) => kw.includes(q) || q.includes(kw))) {
        cmdHits.unshift(hidden);
      }

      const seq = ++palSearchSeq;
      if (!rawQ) {
        palFiltered = cmdHits;
        palSelected = 0;
        renderPalette();
        return;
      }

      if (searchIndexCache) {
        palFiltered = cmdHits.concat(queryLocalSearchIndex(searchIndexCache, rawQ));
        palSelected = 0;
        renderPalette();
        return;
      }

      palFiltered = cmdHits;
      palSelected = 0;
      renderPalette();

      loadSearchIndex().then((indexData) => {
        if (seq !== palSearchSeq) return;
        if (!paletteModal || !paletteModal.classList.contains("open")) return;
        if (!indexData) return;
        const extra = queryLocalSearchIndex(indexData, rawQ);
        if (extra.length === 0) return;
        palFiltered = cmdHits.concat(extra);
        if (palSelected >= palFiltered.length) palSelected = 0;
        renderPalette();
      });
    });
    paletteInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (palFiltered.length > 0) {
          palSelected = (palSelected + 1) % palFiltered.length;
          renderPalette();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (palFiltered.length > 0) {
          palSelected = (palSelected - 1 + palFiltered.length) % palFiltered.length;
          renderPalette();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = palFiltered[palSelected];
        if (chosen) {
          closePalette();
          chosen.run();
        }
      }
    });
  }

  if (core && typeof core.registerEsc === "function") {
    core.registerEsc(
      "diag",
      102,
      () => {
        const m = document.getElementById("diag-modal");
        return Boolean(m && m.classList.contains("open"));
      },
      closeDiag
    );
    core.registerEsc(
      "palette",
      100,
      () => Boolean(paletteModal && paletteModal.classList.contains("open")),
      closePalette
    );
    core.registerEsc(
      "immersive",
      90,
      () => document.documentElement.classList.contains("immersive-wallpaper"),
      () => toggleImmersive(false)
    );
  }

  let gChordActive = false;
  let gChordTimer = null;
  let gHintTimer = null;

  function clearGChord() {
    gChordActive = false;
    clearTimeout(gChordTimer);
    clearTimeout(gHintTimer);
  }

  function isEditableTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    return Boolean(el.isContentEditable || (el.closest && el.closest("[contenteditable='true']")));
  }

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      clearGChord();
      if (core && typeof core.isHighOverlayOpen === "function") {
        if (core.isHighOverlayOpen("palette")) return;
      } else if (
        document.querySelector(
          "#cxesty-boot.open, #ny-egg-overlay.open, .egg-bsod, #lab-overlay.open, .pro-overlay.open, #shadow-overlay.open, #festival-modal.open, #miu-modal.open, #miu-lightbox.open, #vinyl-screensaver.open"
        )
      ) {
        return;
      }
      e.preventDefault();
      if (paletteModal && paletteModal.classList.contains("open")) closePalette();
      else openPalette();
      return;
    }

    if (e.key === "Escape" && !core) {
      clearGChord();
      if (document.querySelector(".pro-overlay.open, #cxesty-boot.open, #ny-egg-overlay.open, #festival-modal.open")) return;
      if (paletteModal && paletteModal.classList.contains("open")) {
        closePalette();
      } else if (document.getElementById("diag-modal") && document.getElementById("diag-modal").classList.contains("open")) {
        closeDiag();
      } else if (document.documentElement.classList.contains("immersive-wallpaper")) {
        toggleImmersive(false);
      }
      return;
    }

    // Power-user Linear/GitHub navigation shortcuts ('/' search, 'g h/p/m/a/g/r' jump)
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (isEditableTarget(e.target) || isEditableTarget(document.activeElement)) return;
    if (paletteModal && paletteModal.classList.contains("open")) return;
    if (core && typeof core.isHighOverlayOpen === "function" && core.isHighOverlayOpen()) return;
    if (document.documentElement.classList.contains("immersive-wallpaper")) return;

    const k = e.key.toLowerCase();
    if (e.key === "/") {
      clearGChord();
      e.preventDefault();
      openPalette();
      return;
    }

    if (gChordActive) {
      const destMap = {
        h: rel(""),
        p: rel("posts/"),
        m: rel("miu/"),
        a: rel("about/"),
        g: rel("guestbook/"),
        r: rel("#projects"),
      };
      clearGChord();
      if (destMap[k]) {
        e.preventDefault();
        if (window.CxestyAboutDrawer) window.CxestyAboutDrawer.close();
        softNavigate(destMap[k], true);
      }
      return;
    }

    if (k === "g" && !e.shiftKey) {
      gChordActive = true;
      clearTimeout(gChordTimer);
      clearTimeout(gHintTimer);
      gHintTimer = setTimeout(() => {
        if (gChordActive) {
          showToast(t("g → h 首页 · r 项目 · p 日志 · m 未寻 · a 关于 · g 留言", "g → h Home · r Repos · p Posts · m Miu · a About · g Guestbook"), 1400);
        }
      }, 260);
      gChordTimer = setTimeout(clearGChord, 950);
    }
  });

  // Initial page bindings
  bindPageLocalInputs(true);
  updateActiveNavTab(new URL(location.href), true);
  if (window.scrollY > 48) syncHomeNavScrollSpy(true);

  window.addEventListener("cxesty:lang-change", () => {
    const curMode = document.documentElement.dataset.mode || "macchiato";
    renderModeBtn(curMode);
    const immBtn = document.getElementById("btn-exit-immersive");
    if (immBtn) {
      const sp = immBtn.querySelector("span");
      const st = immBtn.querySelector("strong");
      if (sp) sp.textContent = t("✦ 点击星空发射像素流星", "✦ Click sky to shoot pixel meteors");
      if (st) st.textContent = t("退出壁纸 [Esc]", "Exit Wallpaper [Esc]");
    }
    refreshTelemetry();
    if (document.getElementById("gb-wall")) renderGuestbookWall(getCachedGhMessages());
    if (paletteModal && paletteModal.classList.contains("open")) {
      if (paletteInput && paletteInput.value.trim()) {
        paletteInput.dispatchEvent(new Event("input"));
      } else {
        palFiltered = getPaletteItems();
        renderPalette();
      }
    }
  });

  /* ------------------------------------------------------------------------
     12. Register Service Worker (updateViaCache: "none")
     ------------------------------------------------------------------------ */
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register(rel("sw.js"), { updateViaCache: "none" })
        .then((reg) => {
          if (reg && reg.update) reg.update().catch(() => {});
          setTimeout(refreshTelemetry, 400);
        })
        .catch(() => {});
    });
  }
})();
