/* ==========================================================================
   CXESTY ON TOP — Interactive Shell, PowerMode FX, Command Palette,
   Kitty Pet Companion, Bilibili Facade, Mainland China Diagnostics,
   & Seamless PJAX Soft Router (keeps Vinyl Audio & Space Cabin uninterrupted!)
   ========================================================================== */
(function () {
  "use strict";

  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const siteRootUrl = new URL(siteRoot);

  const rel = (p) => {
    if (!p) return siteRoot;
    if (p.startsWith("#")) return siteRoot + p;
    return new URL(p, siteRoot).href;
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

  /* ------------------------------------------------------------------------
     3. Theme Mode (Macchiato / Orbital CRT / Komari) & CRT & Immersive Mode
     ------------------------------------------------------------------------ */
  const MODES = ["macchiato", "crt", "komari"];
  const MODE_LABELS = {
    macchiato: "Macchiato",
    crt: "Orbital CRT",
    komari: "Komari",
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

  function applyMode(mode, silent) {
    const valid = MODES.includes(mode) ? mode : "macchiato";
    document.documentElement.dataset.mode = valid;
    try {
      if (valid === "komari") localStorage.removeItem("cxesty_mode");
      else localStorage.setItem("cxesty_mode", valid);
    } catch (_) {}
    if (valid === "komari") ensureKomariBackdrop();
    const btn = document.getElementById("btn-mode");
    if (btn) {
      btn.textContent = valid === "komari" ? "🌸 退出小鞠" : `🎨 ${MODE_LABELS[valid]}`;
      btn.classList.toggle("is-on", valid === "komari");
    }
    if (!silent) {
      showToast(
        valid === "komari"
          ? "小鞠彩蛋已开启（再点一次或刷新页面即恢复太空舱）"
          : `主题已切换: ${MODE_LABELS[valid]}`
      );
    }
  }

  function toggleCrt(force, silent) {
    const next = typeof force === "boolean" ? force : !document.documentElement.classList.contains("crt-on");
    document.documentElement.classList.toggle("crt-on", next);
    try {
      localStorage.setItem("cxesty_crt", next ? "1" : "0");
    } catch (_) {}
    const btn = document.getElementById("btn-crt");
    if (btn) btn.classList.toggle("is-on", next);
    if (!silent) showToast(next ? "CRT 扫描线: ON" : "CRT 扫描线: OFF");
  }

  let immersiveFullscreen = false;
  function toggleImmersive(force) {
    const next = typeof force === "boolean" ? force : !document.documentElement.classList.contains("immersive-wallpaper");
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
      showToast("沉浸壁纸模式 · 点击星空发射流星 · 按 Esc 退出");
    } else {
      immersiveFullscreen = false;
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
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

  try {
    const savedMode = localStorage.getItem("cxesty_mode");
    if (savedMode === "komari") {
      localStorage.removeItem("cxesty_mode");
    } else if (savedMode) {
      applyMode(savedMode, true);
    }
    if (localStorage.getItem("cxesty_crt") === "1") toggleCrt(true, true);
  } catch (_) {}

  const btnMode = document.getElementById("btn-mode");
  if (btnMode) {
    btnMode.addEventListener("click", () => {
      const cur = document.documentElement.dataset.mode || "macchiato";
      const next = MODES[(MODES.indexOf(cur) + 1) % MODES.length];
      applyMode(next);
    });
  }

  const btnCrt = document.getElementById("btn-crt");
  if (btnCrt) btnCrt.addEventListener("click", () => toggleCrt());

  const exitImmersiveBtn = document.getElementById("btn-exit-immersive");
  if (exitImmersiveBtn) {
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
     5. Mini Dual-Trace Oscilloscope (Re-attachable on PJAX homepage return)
     ------------------------------------------------------------------------ */
  let scopeBoost = 0.25;
  let scopePhase = 0;
  let scopeRafId = null;

  window.addEventListener("cxesty:pulse", (e) => {
    scopeBoost = Math.min(1.5, scopeBoost + ((e.detail && e.detail.strength) || 0.7));
  });

  function mountMiniScope() {
    if (scopeRafId !== null) {
      cancelAnimationFrame(scopeRafId);
      scopeRafId = null;
    }
    const scopeCanvas = document.getElementById("mini-scope");
    if (!scopeCanvas) return;
    const sCtx = scopeCanvas.getContext("2d");
    if (!sCtx) return;

    function drawScope() {
      if (!document.body.contains(scopeCanvas)) {
        scopeRafId = null;
        return;
      }
      scopeRafId = requestAnimationFrame(drawScope);
      if (document.hidden) return;
      const w = scopeCanvas.width;
      const h = scopeCanvas.height;
      sCtx.clearRect(0, 0, w, h);
      scopePhase += 0.08 + scopeBoost * 0.08;
      scopeBoost = Math.max(0.22, scopeBoost * 0.96);

      sCtx.strokeStyle = "rgba(183, 189, 248, 0.14)";
      sCtx.beginPath();
      sCtx.moveTo(0, h / 2);
      sCtx.lineTo(w, h / 2);
      sCtx.stroke();

      sCtx.strokeStyle = "#8bd5ca";
      sCtx.lineWidth = 1.6;
      sCtx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const env = Math.sin((x / w) * Math.PI);
        const y = h / 2 + Math.sin(x * 0.08 + scopePhase) * (5 + scopeBoost * 9) * env;
        if (x === 0) sCtx.moveTo(x, y);
        else sCtx.lineTo(x, y);
      }
      sCtx.stroke();

      sCtx.strokeStyle = "#f5c2e7";
      sCtx.lineWidth = 1.4;
      sCtx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const env = Math.sin((x / w) * Math.PI);
        const y = h / 2 + Math.cos(x * 0.11 - scopePhase * 1.25) * (4 + scopeBoost * 7) * env;
        if (x === 0) sCtx.moveTo(x, y);
        else sCtx.lineTo(x, y);
      }
      sCtx.stroke();
    }
    scopeRafId = requestAnimationFrame(drawScope);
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
    const quips = ["喵~ ♥", "呼噜呼噜~", "摸头 +1 ♥", "CXESTY ON TOP!", "小猫很开心 ( ^.^ )"];
    showToast(quips[petCount % quips.length]);
  }

  if (kittyBtn) {
    updateKittyLabel(0);
    kittyBtn.addEventListener("click", () => petKitty());
  }

  /* ------------------------------------------------------------------------
     7. Interactive Catppuccin Shell Terminal (Re-bindable on PJAX)
     ------------------------------------------------------------------------ */
  const cmdHistory = [];
  let histPos = -1;

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function appendTermHtml(html) {
    const termBody = document.getElementById("term-body");
    if (!termBody) return;
    const div = document.createElement("div");
    div.className = "term-line";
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
          <div><span class="term-key">Stack</span>    <span class="term-val">C · STM32 · Python · Kotlin · Web</span></div>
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
      swState: swActive ? "HIT (离线缓存已就绪)" : "READY (首次加载中)",
    };
  }

  function runCommand(raw) {
    const cmd = (raw || "").trim();
    if (!cmd) return;
    cmdHistory.unshift(cmd);
    histPos = -1;

    appendTermHtml(
      `<span class="term-prompt-top">╭ 🐱 <span class="term-user">Cxesty@CXESTYLAPTOP</span> · <span class="term-path">~/cxesty</span> · <span class="term-branch">⎇ master</span></span>\n<span class="term-arrow">╰❯</span> <span class="term-cmd">${escapeHtml(cmd)}</span>`
    );

    const lower = cmd.toLowerCase();
    const parts = lower.split(/\s+/);
    const bin = parts[0];

    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.85 } }));

    if (bin === "help" || bin === "?") {
      appendTermHtml(
        `<span class="term-key">可用命令:</span>\n` +
        `  <span class="term-cmd">omfetch</span>      显示系统名片与 Catppuccin 色板\n` +
        `  <span class="term-cmd">projects</span>     列出我的开源项目 (ls)\n` +
        `  <span class="term-cmd">cat about.md</span> 展开侧边栏 About Me（AI 三重视角）\n` +
        `  <span class="term-cmd">meteor</span>       发射一波像素流星雨 ✦\n` +
        `  <span class="term-cmd">meow</span>         喵喵喵喵喵 + 召唤爱心\n` +
        `  <span class="term-cmd">ping</span>         查看当前节点延迟与国内连接优化状态\n` +
        `  <span class="term-cmd">theme</span>        切换配色模式 (Macchiato / CRT / Komari)\n` +
        `  <span class="term-cmd">komari</span>       开关小鞠彩蛋背景模式\n` +
        `  <span class="term-cmd">vinyl</span>        展开并播放黑胶唱片机 (Odiokasetto De Saisei)\n` +
        `  <span class="term-cmd">wallpaper</span>    进入全屏沉浸壁纸模式\n` +
        `  <span class="term-cmd">clear</span>        清空终端屏幕`
      );
    } else if (bin === "omfetch" || bin === "neofetch" || bin === "screenfetch") {
      appendTermHtml(renderOmfetchHtml());
    } else if (bin === "ls" || bin === "projects") {
      appendTermHtml(
        `<span class="term-ok">drwxr-xr-x</span>  <span class="term-cmd">catppuccin-perf-monitor/</span>  Win11 6模式桌面性能监视器 (Python)\n` +
        `<span class="term-ok">drwxr-xr-x</span>  <span class="term-cmd">galaxy-portal/</span>            三星 One UI 全屏传送门 (Kotlin)\n` +
        `<span class="term-ok">drwxr-xr-x</span>  <span class="term-cmd">light-translate-android/</span>  混元1.8B+Opus离线翻译App (Kotlin)\n` +
        `<span class="term-ok">drwxr-xr-x</span>  <span class="term-cmd">light-translate/</span>          本地离线划词+OCR桌面翻译 (Python)\n` +
        `<span class="term-ok">drwxr-xr-x</span>  <span class="term-cmd">dotfiles/</span>                 Win11 Catppuccin Macchiato 配置\n` +
        `<span class="term-muted">输入 Ctrl+K 可快速跳转到任意项目。</span>`
      );
    } else if (lower === "cat about.md" || bin === "about" || bin === "whoami" || bin === "ai") {
      appendTermHtml(
        `<span class="term-val">你好！我是 TTDSSB / Cxesty。</span>\n` +
        `<span class="term-muted">已为你展开侧边栏 About Me（Neon · Claude · DeepSeek 三重视角，已过滤隐私）。</span>\n` +
        `<span class="term-key">GitHub:</span> <a href="https://github.com/ttdssb" target="_blank" rel="noopener">https://github.com/ttdssb</a>`
      );
      if (window.CxestyAboutDrawer) window.CxestyAboutDrawer.open();
    } else if (bin === "meow" || bin === "cat") {
      appendTermHtml(`<span class="term-cmd">喵喵喵喵喵 喵喵喵喵喵 喵喵喵喵喵 (/^▽^)/ ♥</span>`);
      petKitty(window.innerWidth * 0.65, window.innerHeight * 0.45);
    } else if (bin === "meteor") {
      if (window.CxestySpace) window.CxestySpace.spawnMeteorShower(7);
      appendTermHtml(`<span class="term-ok">✦ 已向轨道视窗发射 7 颗像素流星！</span>`);
    } else if (bin === "ping" || bin === "status") {
      const st = getPerfStats();
      appendTermHtml(
        `<span class="term-ok">PING ${escapeHtml(st.host)} — 国内直连优化体检:</span>\n` +
        `  TTFB: <span class="term-val">${st.ttfbMs}</span>  |  DOM Ready: <span class="term-val">${st.loadMs}</span>\n` +
        `  Service Worker: <span class="term-val">${st.swState}</span>\n` +
        `  外部墙外依赖: <span class="term-ok">0 (无 Google Fonts / 无境外 CDN / 全部自托管 WebP)</span>\n` +
        `  无缝路由: <span class="term-ok">PJAX 软切换 (切页音乐不断流)</span>`
      );
    } else if (bin === "theme") {
      const cur = document.documentElement.dataset.mode || "macchiato";
      const next = MODES[(MODES.indexOf(cur) + 1) % MODES.length];
      applyMode(next);
      appendTermHtml(`<span class="term-ok">已切换到主题: ${MODE_LABELS[next]}</span>`);
    } else if (bin === "crt") {
      toggleCrt();
      appendTermHtml(`<span class="term-ok">已切换 CRT 扫描线状态。</span>`);
    } else if (bin === "komari") {
      const isKomari = document.documentElement.dataset.mode === "komari";
      if (isKomari) {
        applyMode("macchiato");
        appendTermHtml(`<span class="term-ok">已关闭小鞠彩蛋，切回 Catppuccin Macchiato 太空舱壁纸。</span>`);
      } else {
        applyMode("komari");
        appendTermHtml(`<span class="term-cmd">小鞠知花彩蛋背景已激活！(再输入 komari / 点右上角「退出小鞠」或刷新即可恢复)</span>`);
      }
    } else if (bin === "vinyl" || bin === "music" || bin === "play") {
      if (window.CxestyVinyl) {
        window.CxestyVinyl.expand(true);
        window.CxestyVinyl.play();
      }
      appendTermHtml(`<span class="term-cmd">♫ 唱臂落针：Odiokasetto De Saisei — Rory in early 20s (Setari No Miu)</span>`);
    } else if (bin === "pause" || bin === "stop") {
      if (window.CxestyVinyl) window.CxestyVinyl.pause();
      appendTermHtml(`<span class="term-muted">❚❚ 唱臂已抬起，黑胶暂停。</span>`);
    } else if (bin === "wallpaper") {
      toggleImmersive(true);
      appendTermHtml(`<span class="term-ok">进入沉浸壁纸模式，按 Esc 返回。</span>`);
    } else if (bin === "pet") {
      petKitty();
      appendTermHtml(`<span class="term-cmd">小猫发出呼噜声~ 当前摸头次数: ${petCount}</span>`);
    } else if (bin === "date") {
      appendTermHtml(`<span class="term-val">${new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" })} (Asia/Shanghai)</span>`);
    } else if (bin === "clear" || bin === "cls") {
      const termBody = document.getElementById("term-body");
      if (termBody) termBody.innerHTML = "";
    } else {
      appendTermHtml(
        `<span class="term-err">catppuccin-shell: 未找到命令 '${escapeHtml(cmd)}'</span> <span class="term-muted">(输入 help 查看可用命令)</span>`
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

  function openDiag() {
    refreshTelemetry();
    const diagModal = document.getElementById("diag-modal");
    if (diagModal) {
      diagModal.classList.add("open");
    } else {
      const st = getPerfStats();
      showToast(`⚡ ${st.host} · TTFB ${st.ttfbMs} · 0 墙外依赖`);
    }
  }

  function closeDiag() {
    const diagModal = document.getElementById("diag-modal");
    if (diagModal) diagModal.classList.remove("open");
  }

  window.addEventListener("load", () => setTimeout(refreshTelemetry, 120));

  /* ------------------------------------------------------------------------
     9. Delegated Page Widget Click / Key Handlers (Work seamlessly across PJAX)
     ------------------------------------------------------------------------ */
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!t || !t.closest) return;

    if (t.closest("[data-action='immersive']")) {
      toggleImmersive(true);
      return;
    }
    const termChip = t.closest("[data-term-cmd]");
    if (termChip) {
      const cmd = termChip.getAttribute("data-term-cmd");
      runCommand(cmd);
      const inp = document.getElementById("term-input");
      if (inp) inp.focus();
      return;
    }
    if (t.closest("[data-focus-term]")) {
      const inp = document.getElementById("term-input");
      if (inp) {
        inp.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => inp.focus(), 250);
      }
      return;
    }
    const biliBtn = t.closest("#btn-play-bili");
    if (biliBtn) {
      const stage = document.getElementById("cinema-stage");
      if (stage) {
        const bvid = biliBtn.dataset.bvid || "BV1H1N76PEPv";
        const iframe = document.createElement("iframe");
        iframe.src = `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(bvid)}&page=1&high_quality=1&danmaku=0&as_wide=0&autoplay=1`;
        iframe.allowFullscreen = true;
        iframe.setAttribute("scrolling", "no");
        iframe.setAttribute("frameborder", "0");
        iframe.title = `Bilibili Video ${bvid}`;
        stage.innerHTML = "";
        stage.appendChild(iframe);
        showToast("正在连接 Bilibili 高清信号源...");
      }
      return;
    }
    const swatch = t.closest(".swatch-btn");
    if (swatch && swatch.dataset.hex) {
      const hex = swatch.dataset.hex;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(hex).then(() => showToast(`已复制色值 ${hex}`));
      } else {
        showToast(`色值: ${hex}`);
      }
      return;
    }
    if (t.closest("[data-open-diag]")) {
      openDiag();
      return;
    }
    if (t.closest("[data-close-modal]") || t.id === "diag-modal") {
      closeDiag();
      return;
    }
    if (t.closest("#hero-avatar")) {
      spawnSparks(e.clientX, e.clientY, 12);
      showToast("SIGNAL GLITCH // CXESTY ON TOP");
      return;
    }
    if (t.closest("#btn-meow-rain")) {
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          spawnHearts(Math.random() * window.innerWidth * 0.7 + window.innerWidth * 0.15, window.innerHeight * 0.65, 5);
        }, i * 110);
      }
      if (window.CxestySpace) window.CxestySpace.spawnMeteorShower(4);
      showToast("喵喵喵喵喵！全舱喵星信号已广播 ♥");
      return;
    }
    if (t.closest("#term-body")) {
      const inp = document.getElementById("term-input");
      if (inp) inp.focus();
    }
  });

  function bindPageLocalInputs() {
    const KNOWN = ["help", "omfetch", "projects", "cat about.md", "meow", "meteor", "ping", "theme", "crt", "komari", "vinyl", "play", "pause", "wallpaper", "pet", "date", "clear"];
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
          const prefix = termInput.value.trim().toLowerCase();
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
    if (window.CxestyAboutDrawer && window.CxestyAboutDrawer.syncEmbed) {
      window.CxestyAboutDrawer.syncEmbed();
    }
  }

  /* ------------------------------------------------------------------------
     10. Seamless PJAX Soft Router (Zero Audio / Wallpaper Interruption!)
     ------------------------------------------------------------------------ */
  // Normalize persistent topbar & statusbar links to canonical absolute URLs once
  function normalizePersistentLinks() {
    document.querySelectorAll(".topbar a[href], .statusbar a[href]").forEach((a) => {
      const raw = a.getAttribute("href");
      if (!raw || raw.startsWith("http") || raw.startsWith("mailto:")) return;
      a.href = new URL(raw, location.href).href;
    });
  }
  normalizePersistentLinks();

  function updateActiveNavTab(urlObj) {
    const rootPath = siteRootUrl.pathname.replace(/\/$/, "");
    let sub = urlObj.pathname;
    if (rootPath && sub.startsWith(rootPath)) sub = sub.slice(rootPath.length);
    sub = sub.replace(/index\.html$/, "");

    let section = "home";
    if (sub.startsWith("/posts")) section = "posts";
    else if (sub.startsWith("/about")) section = "about";
    else if (urlObj.hash === "#projects") section = "projects";
    else if (urlObj.hash === "#cinema") section = "cinema";

    document.querySelectorAll(".topbar .nav-tab").forEach((tab) => {
      const text = (tab.textContent || "").toLowerCase();
      const match =
        (section === "home" && text.includes("~/home")) ||
        (section === "projects" && text.includes("~/projects")) ||
        (section === "cinema" && text.includes("~/cinema")) ||
        (section === "posts" && text.includes("~/posts")) ||
        (section === "about" && text.includes("~/about"));
      tab.classList.toggle("active", match);
    });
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
      if (dest.hash) {
        const el = document.querySelector(dest.hash);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      updateActiveNavTab(dest);
      return;
    }

    const seq = ++navSeq;
    const curMain = document.querySelector("main");
    if (curMain) curMain.style.opacity = "0.45";

    try {
      const res = await fetch(dest.href, {
        credentials: "same-origin",
        headers: { Accept: "text/html" },
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const html = await res.text();
      if (seq !== navSeq) return;

      const doc = new DOMParser().parseFromString(html, "text/html");
      const newMain = doc.querySelector("main");
      if (!newMain) throw new Error("No <main> in target");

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
      bindPageLocalInputs();

      if (dest.hash) {
        const targetEl = document.querySelector(dest.hash);
        if (targetEl) targetEl.scrollIntoView({ behavior: "smooth" });
        else window.scrollTo(0, 0);
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    } catch (_) {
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

  const PALETTE_ITEMS = [
    { label: "返回首页 · Orbital Station", tag: "nav", run: () => softNavigate(rel("")) },
    { label: "浏览开源项目 · Projects", tag: "section", run: () => softNavigate(rel("#projects")) },
    { label: "打开放映厅 · Bilibili BV1H1N76PEPv", tag: "section", run: () => softNavigate(rel("#cinema")) },
    { label: "阅读全部日志 · Posts (4)", tag: "page", run: () => softNavigate(rel("posts/")) },
    { label: "文章: 超越、退化与语言的重力 (2026-06-12)", tag: "post", run: () => softNavigate(rel("posts/beyond-and-alienation/")) },
    { label: "文章: 第一缕阳光与锚点 (2026-05-28)", tag: "post", run: () => softNavigate(rel("posts/first-ray-and-anchor/")) },
    { label: "文章: 学校教育、从众与“我是谁” (2026)", tag: "post", run: () => softNavigate(rel("posts/school-and-conformity/")) },
    { label: "侧边栏 About Me · Neon 视角", tag: "about", run: () => window.CxestyAboutDrawer && window.CxestyAboutDrawer.open("neon") },
    { label: "侧边栏 About Me · Claude 视角", tag: "about", run: () => window.CxestyAboutDrawer && window.CxestyAboutDrawer.open("claude") },
    { label: "侧边栏 About Me · DeepSeek 视角", tag: "about", run: () => window.CxestyAboutDrawer && window.CxestyAboutDrawer.open("deepseek") },
    { label: "关于我与桌面配置 · About & Setup", tag: "page", run: () => softNavigate(rel("about/")) },
    { label: "黑胶唱片机 · 播放/暂停 Odiokasetto De Saisei", tag: "music", run: () => { if (window.CxestyVinyl) { window.CxestyVinyl.expand(true); window.CxestyVinyl.toggle(); } } },
    { label: "发射像素流星雨 · Spawn Meteor Shower", tag: "fx", run: () => window.CxestySpace && window.CxestySpace.spawnMeteorShower(8) },
    { label: "进入沉浸壁纸模式 · Space Cabin Fullscreen", tag: "view", run: () => toggleImmersive(true) },
    { label: "切换配色: Catppuccin Macchiato", tag: "theme", run: () => applyMode("macchiato") },
    { label: "切换配色: Orbital CRT 荧光终端", tag: "theme", run: () => applyMode("crt") },
    { label: "切换配色: 小鞠知花彩蛋背景 (Komari)", tag: "theme", run: () => applyMode("komari") },
    { label: "开关 CRT 扫描线效果", tag: "fx", run: () => toggleCrt() },
    { label: "摸一摸状态栏小猫 ♥", tag: "pet", run: () => petKitty() },
    { label: "查看国内连接体检与加速方案", tag: "net", run: () => openDiag() },
    { label: "访问 GitHub @ttdssb ↗", tag: "ext", run: () => window.open("https://github.com/ttdssb", "_blank", "noopener") },
  ];

  let palSelected = 0;
  let palFiltered = PALETTE_ITEMS.slice();

  function renderPalette() {
    if (!paletteList) return;
    paletteList.innerHTML = "";
    palFiltered.forEach((item, idx) => {
      const li = document.createElement("li");
      li.className = "palette-item" + (idx === palSelected ? " selected" : "");
      li.innerHTML = `<span>${escapeHtml(item.label)}</span><small>${escapeHtml(item.tag)}</small>`;
      li.addEventListener("click", () => {
        closePalette();
        item.run();
      });
      paletteList.appendChild(li);
    });
  }

  function openPalette() {
    if (!paletteModal) return;
    paletteModal.classList.add("open");
    palSelected = 0;
    if (paletteInput) {
      paletteInput.value = "";
      palFiltered = PALETTE_ITEMS.slice();
      renderPalette();
      setTimeout(() => paletteInput.focus(), 30);
    }
  }

  function closePalette() {
    if (paletteModal) paletteModal.classList.remove("open");
  }

  document.querySelectorAll("[data-open-palette]").forEach((el) => el.addEventListener("click", openPalette));

  if (paletteModal) {
    paletteModal.addEventListener("click", (e) => {
      if (e.target === paletteModal) closePalette();
    });
  }

  if (paletteInput) {
    paletteInput.addEventListener("input", () => {
      const q = paletteInput.value.trim().toLowerCase();
      palFiltered = PALETTE_ITEMS.filter(
        (it) => it.label.toLowerCase().includes(q) || it.tag.toLowerCase().includes(q)
      );
      palSelected = 0;
      renderPalette();
    });
    paletteInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        palSelected = (palSelected + 1) % Math.max(1, palFiltered.length);
        renderPalette();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        palSelected = (palSelected - 1 + Math.max(1, palFiltered.length)) % Math.max(1, palFiltered.length);
        renderPalette();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = palFiltered[palSelected];
        closePalette();
        if (chosen) chosen.run();
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (paletteModal && paletteModal.classList.contains("open")) closePalette();
      else openPalette();
    } else if (e.key === "Escape") {
      closePalette();
      closeDiag();
      if (document.documentElement.classList.contains("immersive-wallpaper")) {
        toggleImmersive(false);
      }
    }
  });

  // Initial page bindings
  bindPageLocalInputs();
  updateActiveNavTab(new URL(location.href));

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
