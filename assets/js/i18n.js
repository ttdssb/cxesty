/* ==========================================================================
   CXESTY ON TOP — Bilingual Mode Engine (中文 / English)
   - Instant zero-reload toggle (preserves Black Vinyl audio & Space Cabin)
   - Lossless original-ZH snapshot via WeakMap for clean 中 ↔ EN switching
   - Full coverage: chrome, homepage, projects, guestbook, about, all 5 essays
   - Broadcasts `cxesty:lang-change` so all dynamic JS widgets live-update
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "cxesty_lang";
  const origHtml = new WeakMap();
  const origText = new WeakMap();
  const origAttr = new WeakMap();

  function detectInitialLang() {
    try {
      const q = new URLSearchParams(location.search).get("lang");
      if (q === "en" || q === "zh") {
        localStorage.setItem(STORAGE_KEY, q);
        return q;
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "zh") return saved;
    } catch (_) {}
    return "zh";
  }

  let currentLang = detectInitialLang();

  function isEn() {
    return currentLang === "en";
  }

  function t(zh, en) {
    return currentLang === "en" ? en : zh;
  }

  function setHtml(el, enHtml) {
    if (!el) return;
    if (!origHtml.has(el)) origHtml.set(el, el.innerHTML);
    el.innerHTML = currentLang === "en" ? enHtml : origHtml.get(el);
  }

  function setText(el, enText) {
    if (!el) return;
    if (!origText.has(el)) origText.set(el, el.textContent);
    el.textContent = currentLang === "en" ? enText : origText.get(el);
  }

  function setAttr(el, attr, enVal) {
    if (!el) return;
    let map = origAttr.get(el);
    if (!map) {
      map = {};
      origAttr.set(el, map);
    }
    if (!(attr in map)) map[attr] = el.getAttribute(attr);
    if (currentLang === "en") {
      el.setAttribute(attr, enVal);
    } else if (map[attr] === null) {
      el.removeAttribute(attr);
    } else {
      el.setAttribute(attr, map[attr]);
    }
  }

  function detectRoute() {
    const p = location.pathname.replace(/index\.html$/, "");
    if (/\/posts\/subjectivity-and-negentropy\/?$/.test(p)) return "post:subjectivity-and-negentropy";
    if (/\/posts\/my-first-post\/?$/.test(p)) return "post:my-first-post";
    if (/\/posts\/beyond-and-alienation\/?$/.test(p)) return "post:beyond-and-alienation";
    if (/\/posts\/first-ray-and-anchor\/?$/.test(p)) return "post:first-ray-and-anchor";
    if (/\/posts\/school-and-conformity\/?$/.test(p)) return "post:school-and-conformity";
    if (/\/posts\/?$/.test(p)) return "posts";
    if (/\/guestbook\/?$/.test(p)) return "guestbook";
    if (/\/miu\/?$/.test(p)) return "miu";
    if (/\/about\/?$/.test(p)) return "about";
    if (/\/categories\/?$/.test(p)) return "categories";
    if (/\/tags\/?$/.test(p)) return "tags";
    return "home";
  }

  const PAGE_TITLES = {
    home: ["CXESTY ON TOP · Catppuccin Orbital Station", "CXESTY ON TOP · Catppuccin Orbital Station"],
    about: ["关于我 · CXESTY ON TOP", "About · CXESTY ON TOP"],
    miu: ["未寻 / Miu-3250 · SECTOR 3-250 · CXESTY ON TOP", "Miu-3250 · SECTOR 3-250 · CXESTY ON TOP"],
    guestbook: ["轨道留言板 · CXESTY ON TOP", "Orbital Guestbook · CXESTY ON TOP"],
    posts: ["日志归档 · CXESTY ON TOP", "Transmission Archive · CXESTY ON TOP"],
    "post:subjectivity-and-negentropy": [
      "主体性的光辉：在热寂中逆熵而行 · CXESTY ON TOP",
      "The Radiance of Subjectivity: Going Negentropic Against Heat Death · CXESTY ON TOP",
    ],
    "post:my-first-post": ["My First Post · CXESTY ON TOP", "My First Post · CXESTY ON TOP"],
    "post:beyond-and-alienation": [
      "超越、退化与语言的重力：谈异化与理想主义 · CXESTY ON TOP",
      "Beyond, Regression & the Gravity of Language · CXESTY ON TOP",
    ],
    "post:first-ray-and-anchor": [
      "第一缕阳光与锚点 · CXESTY ON TOP",
      "The First Ray of Sunlight & Anchors · CXESTY ON TOP",
    ],
    "post:school-and-conformity": [
      "学校教育、从众与“我是谁” · CXESTY ON TOP",
      "Schooling, Conformity & \"Who Is You?\" · CXESTY ON TOP",
    ],
    categories: ["分类 · CXESTY ON TOP", "Categories · CXESTY ON TOP"],
    tags: ["标签 · CXESTY ON TOP", "Tags · CXESTY ON TOP"],
  };

  function applyCommonChrome() {
    // Exit immersive wallpaper button
    const exitImm = document.getElementById("btn-exit-immersive");
    if (exitImm) {
      setText(exitImm.querySelector("span"), "✦ Click the starry sky to shoot pixel meteors");
      setText(exitImm.querySelector("strong"), "Exit Wallpaper [Esc]");
    }

    // Topbar Guestbook pill
    const gbPill = document.querySelector(".topbar .gb-top-pill");
    if (gbPill) {
      setText(gbPill, "📡 Guestbook");
      setAttr(gbPill, "title", "Open Orbital Guestbook");
    }

    // Command palette button
    const palBtn = document.querySelector(".topbar [data-open-palette]");
    if (palBtn) {
      setAttr(palBtn, "title", "Open Command Palette (Ctrl+K)");
      const spans = palBtn.querySelectorAll("span");
      if (spans[1] && spans[1].classList.contains("hide-sm") && !spans[1].classList.contains("kbd")) {
        setText(spans[1], "Cmd");
      }
    }

    // CRT button
    const crtBtn = document.getElementById("btn-crt");
    if (crtBtn) setAttr(crtBtn, "title", "Toggle CRT Scanlines");

    // Theme mode button title + aria-label (preserves <span class="mode-ico"> + <span class="mode-label">)
    const modeBtn = document.getElementById("btn-mode");
    if (modeBtn) {
      setAttr(modeBtn, "title", "Switch Theme Mode");
      const modeLbl = modeBtn.querySelector(".mode-label");
      const curMode = (document.documentElement.dataset.mode || "macchiato").toLowerCase();
      if (modeLbl && curMode === "komari") {
        modeLbl.textContent = currentLang === "en" ? "Exit Komari" : "退出小鞠";
      }
      const modeTxt = modeLbl ? modeLbl.textContent.trim() : curMode;
      modeBtn.setAttribute(
        "aria-label",
        currentLang === "en" ? `Switch Theme Mode: ${modeTxt}` : `切换配色模式: ${modeTxt}`
      );
    }

    // Language toggle button
    const langBtn = document.getElementById("btn-lang");
    if (langBtn) {
      langBtn.innerHTML = currentLang === "en" ? `🌐 <span class="lang-code">中文</span>` : `🌐 <span class="lang-code">EN</span>`;
      langBtn.classList.toggle("is-on", currentLang === "en");
      langBtn.title = currentLang === "en" ? "切换回中文模式" : "Switch to English Mode";
      langBtn.setAttribute("aria-label", langBtn.title);
    }

    // Command palette modal, full-text search input & group headers
    const palModal = document.getElementById("palette-modal");
    if (palModal) setAttr(palModal, "aria-label", "Command Palette & Full-Text Search");
    const palInput = document.getElementById("palette-input");
    if (palInput) setAttr(palInput, "placeholder", "Search essays, projects, pages, themes, or commands...");
    const palGroupMap = {
      essays: ["随笔全文", "Essay Full-Text"],
      projects: ["开源作品", "Open-Source Projects"],
      pages: ["站点页面", "Site Pages"],
    };
    document.querySelectorAll("#palette-list .palette-section-sep[data-palette-group]").forEach((sep) => {
      const pair = palGroupMap[sep.dataset.paletteGroup];
      if (pair) sep.textContent = currentLang === "en" ? pair[1] : pair[0];
    });

    // Diagnostics modal
    const diagModal = document.getElementById("diag-modal");
    if (diagModal) {
      const headSpan = diagModal.querySelector(".palette-input-wrap span");
      const closeBtn = diagModal.querySelector("[data-close-modal]");
      setText(headSpan, "⚡ Connectivity & Performance Check · CN-OPT");
      setText(closeBtn, "Close [Esc]");
      const ps = diagModal.querySelectorAll(".modal-body > p");
      if (ps[0]) {
        setText(
          ps[0],
          "Built for instant loading with zero external font blockers, zero third-party CDNs, ultra-light WebP pixel layers, and a network-first Service Worker cache."
        );
      }
      if (ps[1]) {
        setHtml(
          ps[1],
          '<strong style="color:var(--pink);">Why was the legacy site slow in Mainland China?</strong> It loaded an uncompressed 8.65 MB image and a blocking Bilibili iframe upfront.<br><br><strong style="color:var(--teal);">Edge Mirror Ready:</strong> Pure relative paths + built-in <code>_headers</code> / <code>vercel.json</code> / <code>netlify.toml</code> allow one-click sync to EdgeOne, ESA, or Cloudflare Pages.'
        );
      }
      const statLabels = diagModal.querySelectorAll(".diag-stat span");
      const enStats = ["Current Host", "TTFB Latency", "DOM Ready", "Offline Cache"];
      statLabels.forEach((el, i) => {
        if (enStats[i]) setText(el, enStats[i]);
      });
    }

    // Status bar common links/items
    const sbKitty = document.getElementById("sb-kitty");
    if (sbKitty) setAttr(sbKitty, "title", "Click to pet the kitty ♥");
    const sbDiag = document.querySelector(".statusbar [data-open-diag]");
    if (sbDiag) setAttr(sbDiag, "title", "Connectivity & Speed Diagnostics");
    document.querySelectorAll(".statusbar a.sb-item").forEach((a) => {
      const orig = origText.get(a) || a.textContent.trim();
      if (orig.includes("返回首页")) setText(a, "← Home");
      else if (orig.includes("文章列表")) setText(a, "← All Posts");
    });
  }

  function applyHome() {
    const heroAvatar = document.getElementById("hero-avatar");
    if (heroAvatar) setAttr(heroAvatar, "title", "Click me~");

    setText(
      document.querySelector(".hero-desc"),
      "Welcome to Cxesty's Orbital Station — building lightweight offline tools, tweaking Windows 11 Catppuccin Macchiato setups, Android utilities, and pixel space worlds. Meow~"
    );

    const ctaBtns = document.querySelectorAll(".hero-card .cta-row > *");
    if (ctaBtns[0]) setText(ctaBtns[0], "Explore Projects →");
    if (ctaBtns[1]) setText(ctaBtns[1], "Read Essays");
    if (ctaBtns[3]) setText(ctaBtns[3], ">_ Terminal");

    const skyHint = document.querySelector(".sky-hint");
    if (skyHint) {
      const skyNote = skyHint.querySelector(".atelier-sky-note") || skyHint.querySelector(":scope > span:not(.atelier-dot-sep)");
      if (skyNote) setText(skyNote, "✦ Click empty sky for meteors");
      const immBtn = skyHint.querySelector("[data-action='immersive']");
      if (immBtn) setText(immBtn, "Wallpaper");
      const eggBtn = skyHint.querySelector("[data-open-eggs]");
      if (eggBtn) {
        const countSpan = eggBtn.querySelector("[data-egg-count]");
        let liveCnt = countSpan ? countSpan.textContent.trim() : "";
        try {
          const saved = JSON.parse(localStorage.getItem("cxesty_eggs_v1") || "[]");
          if (Array.isArray(saved)) {
            const total = (liveCnt && liveCnt.includes("/") ? liveCnt.split("/")[1] : "7") || "7";
            if (!liveCnt || (saved.length > 0 && liveCnt.startsWith("0/"))) {
              liveCnt = `${saved.length}/${total}`;
            }
          }
        } catch (_) {}
        if (countSpan) {
          const labelSpan = eggBtn.querySelector(".egg-btn-label");
          if (labelSpan) {
            setText(labelSpan, "Eggs");
          } else if (eggBtn.firstChild && eggBtn.firstChild.nodeType === 3) {
            setText(eggBtn.firstChild, "Eggs ");
          } else {
            const lbl = document.createElement("span");
            lbl.className = "egg-btn-label";
            lbl.textContent = "彩蛋";
            eggBtn.insertBefore(lbl, countSpan);
            setText(lbl, "Eggs");
          }
          if (liveCnt && countSpan.textContent !== liveCnt) {
            countSpan.textContent = liveCnt;
          }
        } else {
          setText(eggBtn, `Eggs ${liveCnt || "0/7"}`);
        }
      }
      const labBtn = skyHint.querySelector("[data-open-lab]");
      if (labBtn) setText(labBtn, "Lab");
      const miuCabinBtn = skyHint.querySelector("[data-cycle-miu-cabin]");
      if (miuCabinBtn) setText(miuCabinBtn, "Cabin Miu");
    }

    const termMoreBtn = document.getElementById("btn-term-more");
    if (termMoreBtn) {
      const panel = document.getElementById("term-more-panel");
      const expanded = Boolean(panel && !panel.hidden);
      termMoreBtn.textContent = currentLang === "en" ? (expanded ? "−Less" : "+More") : (expanded ? "−收起" : "+更多");
    }

    const miuSig = document.querySelector(".miu-signal-tag");
    if (miuSig) setAttr(miuSig, "title", "Switch Hero terminal to Miu-3250 CH-250");
    const chCx = document.querySelector('.term-ch-tab[data-term-ch="cxesty"]');
    if (chCx) setAttr(chCx, "title", "Cxesty Orbital Station Main Shell");
    const chMiu = document.querySelector('.term-ch-tab[data-term-ch="miu"]');
    if (chMiu) setAttr(chMiu, "title", "Miu-3250 SECTOR 3-250 Webcore Archive Terminal");
    const miuChip = document.querySelector('.term-chip[data-term-cmd="miu"]');
    if (miuChip) setAttr(miuChip, "title", "Switch to Miu-3250 Archive Channel");

    // Terminal initial prompt hint & input placeholder (strictly target [data-term-intro], never user commands)
    const introCandidates = Array.from(document.querySelectorAll("#term-body > .term-line[data-term-intro]"));
    let introHint = introCandidates.find(
      (el) =>
        origHtml.has(el) ||
        el.dataset.termIntro === "hint" ||
        (!el.querySelector(".omfetch-grid, .term-prompt-top") && /试试输入|Try typing/.test(el.textContent || ""))
    );
    if (!introHint) {
      introHint = Array.from(document.querySelectorAll("#term-body > .term-line")).find(
        (el) =>
          !el.dataset.userCmd &&
          !el.querySelector(".omfetch-grid, .term-prompt-top") &&
          (origHtml.has(el) || /^试试输入|^Try typing/.test((el.textContent || "").trim()))
      );
      if (introHint) introHint.setAttribute("data-term-intro", "hint");
    }
    if (introHint && !introHint.dataset.userCmd) {
      setHtml(
        introHint,
        '<span class="term-muted">Try typing </span><span class="term-cmd">help</span><span class="term-muted"> / </span><span class="term-cmd">meteor</span><span class="term-muted"> / </span><span class="term-cmd">meow</span><span class="term-muted"> / </span><span class="term-cmd">miu</span><span class="term-muted"> / </span><span class="term-cmd">komari</span><span class="term-muted">, or click a quick command below:</span>'
      );
    }
    const termInput = document.getElementById("term-input");
    if (termInput) setAttr(termInput, "placeholder", "Type a command & press Enter (Tab autocomplete / ↑↓ history)...");

    // Telemetry strip
    const teleCards = document.querySelectorAll(".telemetry-strip .tele-card");
    if (teleCards[1]) setText(teleCards[1].querySelector(".tele-sub"), "ScreenFetch Orbital Countdown");
    if (teleCards[2]) {
      const spans = teleCards[2].querySelectorAll(".tele-label span");
      if (spans[0]) setText(spans[0], "CN-FAST");
      if (spans[1]) setText(spans[1], "⚡ Details");
      setAttr(teleCards[2], "title", "View Connectivity & Speed Diagnostics");
    }
    if (teleCards[3]) setText(teleCards[3].querySelector(".tele-sub"), "Live Interactive Pulse Scope");

    // Projects section
    const projSec = document.getElementById("projects");
    if (projSec) {
      setText(projSec.querySelector(".section-title"), "Open-Source Projects & Toolbox");
      setText(
        projSec.querySelector(".section-sub"),
        "Focused on pure, lightweight, 100% offline desktop & mobile utilities wrapped in Catppuccin aesthetics."
      );
      setText(projSec.querySelector(".section-head .btn"), "All Repos ↗");

      const cards = projSec.querySelectorAll(".project-card");
      const projByRepo = {
        "ttdssb/perflite-rs": {
          name: "PerfLite-RS · Native Rust Telemetry Monitor",
          lang: "Rust · Win11",
          desc: "Pure Rust (eframe/egui) single-executable portable telemetry monitor with zero Python runtime. Features 14 switchable UI modes (4 Pro Minimal Dense + 4 Ultra-Minimal + 6 Classic incl. Orbital Pixel-CRT & pettable Kitty Dynamic Island), 8 curated themes, and live EN/ZH toggle; zero-admin P/E hybrid CPU, dual-GPU NVML/PDH, NVMe IOPS & battery telemetry, 8-edge resize, and click-through overlay.",
          tags: ["14 UI Modes", "Rust · egui", "Single .exe", "NVML + PDH", "Click-Through"],
          footerMeta: "★ Native Rust Rewrite · Win10/11",
          link: "Source Code ↗",
        },
        "ttdssb/lan-bridge": {
          name: "LanBridge · Dual-Windows LAN Audio & File Bridge",
          lang: "Rust · LAN",
          desc: "Single-exe 100% private-LAN P2P bridge with zero cloud. Echo-free bidirectional system audio via WASAPI Process Loopback, one-mic-for-two-PCs via Shared Mode + VB-Cable, 4-channel gain (0%–200%), jitter buffer presets, and drag-and-drop recursive file & clipboard transfer.",
          tags: ["WASAPI Loopback", "4ch Gain", "UDP 48kHz PCM", "Files & Clipboard"],
          footerMeta: "Dual Win10/11 Private LAN",
          link: "Source Code ↗",
        },
        "ttdssb/voice-dictation": {
          name: "Voice Dictation · Local GPU AI Dictation",
          lang: "Python · CUDA",
          desc: "100% offline local NVIDIA CUDA speech-to-text supporting Fun-ASR-Nano (~350ms), Qwen3-ASR-1.7B & Whisper. Dual Push-to-Talk (Right Alt) + Silero VAD Auto-Sense (F9), ~1.5ms Win32 UIA focus guard, and non-activating matte-obsidian HUD.",
          tags: ["Fun-ASR ~350ms", "Silero VAD", "Win32 UIA Guard", "Offline CUDA"],
          footerMeta: "Win10/11 · 8 GB VRAM Rec.",
          link: "Source Code ↗",
        },
        "ttdssb/voice-action-router": {
          name: "Voice Action Router · Post-STT Desktop & Agent Router",
          lang: "Python · Agent",
          desc: "Zero-coupling post-STT voice action daemon (127.0.0.1:18765, silent passthrough when offline): <10ms deterministic local fast-path plus OpenAI-compatible multi-tool LLM fallback. Ships 7 atomic Windows tools (send_to_agent, media, volume, app launch, window, web, system) and a Vibe Coding Agent bridge for Antigravity, Cursor, VS Code & Windsurf.",
          tags: ["<10ms Fast-Path", "7 Atomic Tools", "Vibe Coding Bridge", "127.0.0.1 Daemon", "Function Calling"],
          footerMeta: "Pairs with Voice Dictation · Win11",
          link: "Source Code ↗",
        },
        "ttdssb/galaxy-portal": {
          name: "Galaxy Portal · Edge Panel",
          lang: "Kotlin · One UI",
          desc: "Rootless Mi Portal recreation crafted for Samsung One UI. Combines Accessibility view trees with offline ML Kit OCR for Big Bang word tokenization, image extraction, and zero-overlay Edge Panel triggers.",
          tags: ["Offline OCR", "Big Bang Text Split", "Edge Panel"],
          footerMeta: "Android 11+",
          link: "Source Code ↗",
        },
        "ttdssb/light-translate-android": {
          icon: "Aa",
          name: "LightTranslate Android",
          lang: "Kotlin · Edge AI",
          desc: "100% GMS-free on-device offline translator: dual-engine Tencent HY-MT1.5-1.8B edge LLM + Opus-MT ONNX covering 33+ languages with fast China mirror downloads.",
          tags: ["HY-MT 1.8B", "ONNX Runtime", "Mirror Direct"],
          footerMeta: "Zero GMS · System Selection",
          link: "Source Code ↗",
        },
        "ttdssb/light-translate": {
          icon: "Tr",
          name: "LightTranslate Desktop",
          lang: "Python · Qt6",
          desc: "Fast & minimal Windows offline translator: Argos 30ms NMT + local Ollama Qwen LLM dual switch, clipboard-safe text selection, and RapidOCR in-place screenshot translation.",
          tags: ["PySide6", "30ms Offline NMT", "Screenshot OCR"],
          footerMeta: "100% Offline Ready",
          link: "Source Code ↗",
        },
        "ttdssb/catppuccin-perf-monitor": {
          name: "PerfLite (Python) · Catppuccin Macchiato",
          lang: "Python · PySide6",
          desc: "Classic PySide6 6-UI edition alongside the PerfLite-RS Rust rewrite: includes pixel CRT station & pettable Kitty Dynamic Island with zero-admin P/E core, dual-GPU NVML, disk IOPS & battery telemetry.",
          tags: ["PySide6 · 6 UI", "Win32 PDH + NVML", "Kitty Dynamic Island"],
          footerMeta: "★ Classic Edition · Site UI Inspiration",
          link: "Source Code ↗",
        },
        "ttdssb/dotfiles": {
          name: "Win11 Catppuccin Dotfiles",
          lang: "PowerShell · Rice",
          descHtml: "Complete Windows 11 Catppuccin Macchiato terminal & editor setup: custom ASCII cat <code>omfetch</code>, gradient prompt, acrylic Windows Terminal, and Sakura Pink VS Code theme.",
          tags: ["omfetch", "JetBrainsMono NF", "Space Cabin", "Catppuccin Macchiato"],
          footerMeta: "✦ Fullscreen Wallpaper",
          link: "View Config ↗",
        },
      };

      cards.forEach((card) => {
        const repoEl = card.querySelector(".project-repo");
        const repoKey = repoEl ? repoEl.textContent.trim() : "";
        const d = projByRepo[repoKey];
        if (!d) return;
        if (d.icon) setText(card.querySelector(".project-icon"), d.icon);
        if (d.name) setText(card.querySelector(".project-name"), d.name);
        if (d.lang) setText(card.querySelector(".project-lang"), d.lang);
        if (d.descHtml) setHtml(card.querySelector(".project-desc"), d.descHtml);
        else if (d.desc) setText(card.querySelector(".project-desc"), d.desc);
        if (d.tags) {
          const pills = card.querySelectorAll(".mini-pill");
          d.tags.forEach((tg, j) => {
            if (pills[j]) setText(pills[j], tg);
          });
        }
        const footFirst = card.querySelector(".project-footer > :first-child");
        if (footFirst && d.footerMeta) setText(footFirst, d.footerMeta);
        const link = card.querySelector(".project-link");
        if (link && d.link) setText(link, d.link);
      });
    }

    // Pulse section (NOW + GitHub Heatmap)
    const pulseSec = document.getElementById("pulse");
    if (pulseSec) {
      setText(pulseSec.querySelector(".section-title"), "Pulse & Palette DNA");
      setText(
        pulseSec.querySelector(".section-sub"),
        "Daily auto-synced GitHub contribution heatmap & live status, paired with Catppuccin aesthetics."
      );
      setText(document.getElementById("btn-pwa-install"), "📱 Install App");
    }

    // Miu-3250 Homepage Portal Banner
    const miuSec = document.getElementById("miu-showcase");
    if (miuSec) {
      setText(miuSec.querySelector(".miu-showcase-title"), "Weixun / Miu-3250 · Webcore Archive Cabin");
      setText(
        miuSec.querySelector(".miu-showcase-desc"),
        "A low-battery metaverse observer residing in CX-ORBITAL SECTOR 3-250 (250 KB) — with a bottom-left pixel companion, Hero CH-250 dual shell, zero-G Space Cabin crossover, and a dedicated concept gallery."
      );
      setText(miuSec.querySelector("[data-open-miu-modal]"), "📡 Open 3-250 Terminal");
      setText(miuSec.querySelector("[data-open-miu-ch]"), "Switch to CH-250");
      setText(miuSec.querySelector('a[href$="miu/"]'), "🏛️ Enter /miu/ Cabin →");
      const spImg = miuSec.querySelector("[data-miu-pat]");
      if (spImg) setAttr(spImg, "title", "Click to pat Miu-3250 ♥");
    }

    // Cinema section
    const cinSec = document.getElementById("cinema");
    if (cinSec) {
      setText(cinSec.querySelector(".section-title"), "Orbital Cinema");
      setText(
        cinSec.querySelector(".section-sub"),
        "Multi-channel Bilibili stream deck upgraded to click-to-load lazy mounting for zero initial blocking."
      );
      setText(cinSec.querySelector("#cinema-ext-link") || cinSec.querySelector(".section-head .btn"), "Open on Bilibili ↗");
      const chList = cinSec.querySelector(".cinema-channels");
      if (chList) setAttr(chList, "aria-label", "Orbital Cinema signal channels");
      const chBtns = cinSec.querySelectorAll(".cinema-ch-btn[data-cinema-bvid]");
      chBtns.forEach((btn) => {
        const nameEl = btn.querySelector(".cinema-ch-name");
        const enTitle = btn.dataset.cinemaTitleEn || btn.dataset.cinemaTitle || "";
        if (nameEl && enTitle) setText(nameEl, enTitle);
      });
      const activeBtn = cinSec.querySelector(".cinema-ch-btn.active") || chBtns[0];
      const playText = cinSec.querySelector("#cinema-play-text");
      if (playText && activeBtn) {
        const zhTitle = activeBtn.dataset.cinemaTitle || activeBtn.dataset.cinemaBvid || "";
        const enTitle = activeBtn.dataset.cinemaTitleEn || zhTitle;
        playText.textContent =
          currentLang === "en"
            ? "Load Bilibili HD Stream · " + enTitle
            : "接入 B 站高清信号 · " + zhTitle;
      }
      setText(
        cinSec.querySelector(".cinema-note"),
        "Direct Bilibili CDN stream. Player iframe mounts only on click to keep first paint blazing fast."
      );
    }

    // Posts section on homepage
    const postsSec = document.getElementById("posts");
    if (postsSec) {
      setText(postsSec.querySelector(".section-title"), "Latest Transmissions");
      setText(postsSec.querySelector(".section-sub"), "Notes on tinkering, ideas, essays, and lessons learned along the way.");
      const allBtn = postsSec.querySelector(".section-head a.btn");
      if (allBtn) setText(allBtn, "All Posts →");
      translatePostCards(postsSec);
    }

    // 3D ASCII Logo Morph Orbital Core (Deck 02 left core)
    const asciiCard = document.getElementById("ascii-morph-card");
    if (asciiCard) {
      setAttr(asciiCard, "aria-label", "3D ASCII Logo Morph WebGL2 interactive particle core");
      const asciiCanvas = asciiCard.querySelector("#ascii-morph-canvas");
      if (asciiCanvas) setAttr(asciiCanvas, "aria-label", "3D ASCII Logo Morph WebGL2 interactive particle canvas");

      const palGroup = asciiCard.querySelector(".ascii-pal-group");
      if (palGroup) setAttr(palGroup, "aria-label", "Color palette");

      const palLabels = {
        brand: "Brand",
        catppuccin: "Catppuccin",
        mono: "Mono",
        matrix: "Matrix",
      };
      Object.keys(palLabels).forEach((k) => {
        const btn = asciiCard.querySelector(`button[data-ascii-palette="${k}"]`);
        if (btn) setText(btn, palLabels[k]);
      });

      const nextBtn = asciiCard.querySelector("[data-ascii-next]");
      if (nextBtn) {
        setText(nextBtn, "↻ Next");
        setAttr(nextBtn, "title", "Morph to next 3D logo");
      }

      const fsBtn = asciiCard.querySelector("[data-ascii-fs]");
      if (fsBtn) {
        setAttr(fsBtn, "title", "Toggle fullscreen 3D ASCII stage (Esc to exit)");
        const fsEnter = fsBtn.querySelector(".ascii-fs-enter");
        const fsExit = fsBtn.querySelector(".ascii-fs-exit");
        if (fsEnter && fsExit) {
          setText(fsEnter, "⛶ Fullscreen");
          setHtml(fsExit, '✕ Exit <kbd class="ascii-kbd">Esc</kbd>');
        } else {
          const isFs = asciiCard.classList.contains("is-fullscreen");
          fsBtn.textContent = isFs
            ? currentLang === "en"
              ? "✕ Exit [Esc]"
              : "✕ 退出全屏"
            : currentLang === "en"
            ? "⛶ Fullscreen"
            : "⛶ 全屏";
        }
      }

      const logoStrip = asciiCard.querySelector(".ascii-logo-strip");
      if (logoStrip) setAttr(logoStrip, "aria-label", "Quick-jump 3D logo selector");

      const hintEl = asciiCard.querySelector(".ascii-morph-hint");
      if (hintEl) setText(hintEl, "Sweep to scatter · Click to morph");
    }

    // Orbit arc, mobile rail bridge & spotlight panel labels
    const orbitRailLbl = document.querySelector("#projects .proj-orbit-rail-lbl");
    if (orbitRailLbl) setText(orbitRailLbl, "◎ ORBITAL RAIL · SWIPE TO SELECT");
    const orbitArc = document.querySelector("#projects .proj-orbit-arc");
    if (orbitArc) setAttr(orbitArc, "aria-label", "Open-source projects orbital list");
    const spotPanel = document.getElementById("proj-spotlight");
    if (spotPanel) {
      setAttr(spotPanel, "aria-label", "Selected open-source project details");
      const spotNav = spotPanel.querySelector(".proj-spot-nav");
      if (spotNav) setAttr(spotNav, "aria-label", "Switch project");

      // PerfLite-RS HUD stage aria-labels
      const pfStage = spotPanel.querySelector(".perflite-hud-stage");
      if (pfStage) {
        setAttr(pfStage, "aria-label", "PerfLite-RS Live Interactive Mini-HUD");
        const pfTabs = pfStage.querySelector(".pf-hud-tabs");
        if (pfTabs) setAttr(pfTabs, "aria-label", "PerfLite-RS UI Modes");
      }

      // LanBridge Dual-Machine LAN Link Simulator
      const lanDemo = spotPanel.querySelector('[data-demo-proj="lan-bridge"]');
      if (lanDemo) {
        setAttr(lanDemo, "aria-label", "LanBridge Dual-PC LAN Link Simulator");
        const lanTabs = lanDemo.querySelector(".at-demo-tabs");
        if (lanTabs) setAttr(lanTabs, "aria-label", "LanBridge Mode Switcher");
        const lanModeLabels = {
          audio: "Audio Stream",
          mic: "Mic Bridge",
          drop: "LAN Drop",
        };
        Object.keys(lanModeLabels).forEach((k) => {
          const btn = lanDemo.querySelector(`[data-lan-mode="${k}"]`);
          if (btn) setText(btn, lanModeLabels[k]);
        });
        const lanPing = lanDemo.querySelector("[data-lan-ping]");
        if (lanPing) setText(lanPing, "⚡ Run Loopback Test");
      }

      // Voice Dictation Local GPU ASR Live Demo
      const dictDemo = spotPanel.querySelector('[data-demo-proj="voice-dictation"]');
      if (dictDemo) {
        setAttr(dictDemo, "aria-label", "Voice Dictation Local GPU Offline ASR Demo");
        const dictPlay = dictDemo.querySelector("[data-dict-play]");
        if (dictPlay) setText(dictPlay, "▶ Simulate Offline ASR");
      }

      // Voice Action Router 3-Stage Local Pipeline
      const routerDemo = spotPanel.querySelector('[data-demo-proj="voice-action-router"]');
      if (routerDemo) {
        setAttr(routerDemo, "aria-label", "Voice Action Router 3-Stage Local Pipeline Demo");
        const presetsWrap = routerDemo.querySelector(".at-router-presets");
        if (presetsWrap) setAttr(presetsWrap, "aria-label", "Voice Command Presets");
        const routerPresetLabels = ['"Switch to Latte"', '"Play Next Track"', '"Mute & Lock"'];
        routerPresetLabels.forEach((enLbl, idx) => {
          const chip = routerDemo.querySelector(`[data-router-preset="${idx}"]`);
          if (chip) setText(chip, enLbl);
        });
      }
    }

    // Setup / Aesthetic DNA section (restored compact Deck 07)
    const setupSec = document.getElementById("setup");
    if (setupSec) {
      setText(setupSec.querySelector(".section-title"), "Desktop Aesthetics & Palette DNA");
      setText(
        setupSec.querySelector(".section-sub"),
        "Visual theme extracted straight from my custom VS Code Catppuccin Macchiato config and Wallpaper Engine pixel space cabin."
      );

      const panels = setupSec.querySelectorAll(".glass-panel");
      if (panels[0]) {
        setText(panels[0].querySelector("h3"), "Catppuccin Macchiato · Click to Copy Hex");
        setHtml(
          panels[0].querySelector("p"),
          "Status bar, caret & active tab highlight <code>#F5C2E7</code> paired with Mauve and Sapphire Blue."
        );
      }
      if (panels[1]) {
        const cnVal = panels[1].querySelector(".setup-list li:last-child .setup-v");
        if (cnVal) setText(cnVal, "Zero External CDN · WebP + SW Offline Cache");
      }
    }
  }

  function translatePostCards(container) {
    const items = container.querySelectorAll(".post-item");
    const postsBySlug = {
      "subjectivity-and-negentropy": {
        title: "The Radiance of Subjectivity: Going Negentropic Against Heat Death",
        excerpt:
          "Life is not a single track—it branches beyond any flat plane. Shedding external discipline to awaken subjectivity, moving negentropically against heat death with our own small spark.",
        badge: "★ FEATURED ESSAY · LATEST",
        quote: "“Small as my strength may be, it can still move negentropically against heat death.”",
        tags: ["#subjectivity", "#negentropy", "#reflection", "#essay"],
        cta: "Read Essay →",
      },
      "my-first-post": {
        title: "My First Post",
        excerpt: "Meow meow meow meow meow — the very first feline test signal from the Orbital Station.",
      },
      "beyond-and-alienation": {
        title: "Beyond, Regression & the Gravity of Language: On Alienation and Idealism",
        excerpt: 'How idealists split into "beyond" vs. "back and depression", symbolic trauma, and how language grounds castles in the sky. Happy graduation.',
      },
      "first-ray-and-anchor": {
        title: "The First Ray of Sunlight & Anchors",
        excerpt: 'Our feelings are never direct reactions to things themselves, but to "relationships". Most distress comes from a shift in anchors.',
      },
      "school-and-conformity": {
        date: "2025-05-02",
        title: 'Schooling, Conformity & "Who Is You?"',
        excerpt: 'On obedience-driven schooling, templated essays & reading comprehension, and asking "who is you?" once the old life map falls away.',
      },
    };
    const postsFallback = Object.values(postsBySlug);
    items.forEach((item, i) => {
      const href = item.getAttribute("href") || "";
      const slugKey = Object.keys(postsBySlug).find((k) => href.includes(k));
      const p = (slugKey && postsBySlug[slugKey]) || postsFallback[i];
      if (!p) return;
      if (p.date) setText(item.querySelector(".post-date"), p.date);
      setText(item.querySelector(".post-title"), p.title);
      setText(item.querySelector(".post-excerpt"), p.excerpt);
      const badgeEl = item.querySelector(".post-featured-badge");
      if (p.badge && badgeEl && !badgeEl.hasAttribute("data-v45-en")) setText(badgeEl, p.badge);
      const quoteEl = item.querySelector(".post-pull-quote");
      if (p.quote && quoteEl && !quoteEl.hasAttribute("data-v45-en")) setText(quoteEl, p.quote);
      const ctaEl = item.querySelector(".post-featured-cta");
      if (p.cta && ctaEl && !ctaEl.hasAttribute("data-v45-en")) setText(ctaEl, p.cta);
      if (p.tags) {
        const pills = item.querySelectorAll(".post-featured-tags .mini-pill");
        p.tags.forEach((tg, j) => {
          if (pills[j] && !pills[j].hasAttribute("data-v45-en")) setText(pills[j], tg);
        });
      }
    });
  }

  function applyPostsArchive() {
    setText(document.querySelector("main .section-title"), "All Transmissions");
    setText(document.querySelector("main .section-sub"), "5 published posts · sorted newest first");
    setText(document.querySelector("main .section-head [data-open-graph]"), "🌌 Knowledge Graph");
    setText(document.querySelector("main .section-head a.btn"), "Subscribe RSS");
    translatePostCards(document.querySelector("main"));
  }

  function applyGuestbook() {
    setText(document.querySelector("main .section-title"), "Orbital Guestbook");
    setText(
      document.querySelector("main .section-sub"),
      "Leave your coordinates, thoughts on the vinyl track or essays, or just drop a quick meow~"
    );
    setText(document.querySelector("main .section-head .btn"), "GitHub Source ↗");

    const moodLabels = ["✦ Check-In", "🐱 Meow", "💡 Ideas", "🎵 Listening", "🛠️ Feature Req"];
    document.querySelectorAll(".gb-mood-btn").forEach((btn, i) => {
      if (moodLabels[i]) setText(btn, moodLabels[i]);
    });

    setAttr(document.getElementById("gb-nick"), "placeholder", "Your nickname / callsign (optional)");
    const hints = document.querySelectorAll(".gb-composer .gb-hint");
    if (hints[0]) setText(hints[0], 'Supports "Public GitHub Sync (visible to everyone)" or "No-login Local Sticky Note"');
    setAttr(document.getElementById("gb-text"), "placeholder", "Transmit a message to the Orbital Station... (supports line breaks & `inline code`)");
    setText(document.getElementById("gb-submit-gh"), "✦ Public Post (GitHub Sync)");
    setText(document.getElementById("gb-submit-local"), "📌 Local Note (No Login)");
    setText(document.getElementById("gb-refresh"), "↻ Refresh");
  }

  function applyAboutPage() {
    const card = document.querySelector(".article-card");
    if (!card) return;
    setText(card.querySelector("h1"), "About Cxesty");
    const prose = card.querySelector(".prose");
    if (!prose) return;

    const ps = prose.querySelectorAll(":scope > p");
    if (ps[0]) setHtml(ps[0], "Hello! I'm <strong>TTDSSB (Cxesty)</strong>.");
    if (ps[1]) {
      setHtml(
        ps[1],
        "Started out with <code>C</code> and embedded systems, then branched into <code>Rust</code> native desktop utilities, <code>Python</code> local GPU voice &amp; productivity apps, <code>Kotlin / Android</code> offline edge-AI tools, and Windows 11 <strong>Catppuccin Macchiato</strong> desktop ricing."
      );
    }
    if (ps[2]) {
      setText(
        ps[2],
        "This personal station archives what I learn, tinker with, build, and reflect on along the way. Feel free to say hi or browse my repos on GitHub!"
      );
    }
    if (ps[3]) {
      setHtml(
        ps[3],
        'Below are three external profiles written by <strong>Neon</strong>, <strong>Claude</strong>, and <strong>DeepSeek</strong> from conversations, essays, and public repos (privacy-filtered — also accessible anytime via the right-edge <code>ABOUT ME</code> tab):'
      );
    }

    const h2s = prose.querySelectorAll(":scope > h2");
    const enH2 = [
      "Cxesty Through 3 AI Lenses",
      "Tech Stack & Tinkering",
      "Desktop & Editor Setup",
      "Find Me",
    ];
    h2s.forEach((h, i) => {
      if (enH2[i]) setText(h, enH2[i]);
    });

    const ctas = prose.querySelectorAll(".cta-row a");
    if (ctas[1]) setText(ctas[1], "Browse Projects");
    if (ctas[2]) setText(ctas[2], "Read Posts");
  }

  function applyPostSubjectivity() {
    const card = document.querySelector(".article-card");
    if (!card) return;
    setText(card.querySelector("h1"), "The Radiance of Subjectivity: Going Negentropic Against Heat Death");
    const metaSpans = card.querySelectorAll(".article-meta span");
    if (metaSpans[1]) setText(metaSpans[1], "Tags: #subjectivity #negentropy #reflection #essay");

    setHtml(
      card.querySelector(".prose"),
      `
        <p>Life is not a single track—it has countless branches, and it isn't even confined to a flat plane. Strip away external discipline, and we don't even have a single adjective precise enough to describe who we are. The path of a life is not static; it can be dynamic.</p>

        <p>Chasing external goals only leaves us drained and exhausted. Yet the moment we begin to notice—when reflections on life first surface in our minds—we stop living solely for others: we gain <strong>subjectivity</strong>. Using everything we have come to understand so far, we build our own values and logic. Even when we have to compromise under outside pressure, that seed remains buried deep inside my heart.</p>

        <p>So I couldn't stop asking myself: why? I realized it was because my subjectivity was being constrained. Whenever I genuinely accomplish something on my own terms—like losing weight from 180 to 130 jin (90 to 65 kg)—that surge of pride wells up naturally from the inside out. It isn't external conditioning; it is the <strong>radiance of subjectivity</strong>. I began pondering these questions a long time ago, and those thoughts themselves are an expression of my subjectivity, not something anyone told me to do.</p>

        <blockquote>
          I think, therefore I am. Even when my consciousness fades away, the chemical reactions taking place within me right now still occur in the objective world; small as my strength may be, it can still move negentropically against heat death.
        </blockquote>
      `
    );

    const nav = document.querySelector(".post-nav");
    if (nav) {
      const dirs = nav.querySelectorAll(".post-nav-dir");
      const titles = nav.querySelectorAll(".post-nav-title");
      if (dirs[0]) setText(dirs[0], "← Archive");
      if (titles[0]) setText(titles[0], "All Posts");
      if (dirs[1]) setText(dirs[1], "Earlier · 2026-07-25 →");
      if (titles[1]) setText(titles[1], "My First Post");
    }
  }

  function applyPostMyFirst() {
    const btnRain = document.getElementById("btn-meow-rain");
    if (btnRain) setText(btnRain, "♥ Launch Meow Hearts & Meteors");
    const backBtn = document.querySelector(".prose .cta-row a");
    if (backBtn) setText(backBtn, "← Back to Posts");

    const nav = document.querySelector(".post-nav");
    if (nav) {
      const dirs = nav.querySelectorAll(".post-nav-dir");
      const titles = nav.querySelectorAll(".post-nav-title");
      if (dirs[0]) setText(dirs[0], "← Newer · 2026-12-01");
      if (titles[0]) setText(titles[0], "The Radiance of Subjectivity: Going Negentropic Against Heat Death");
      if (dirs[1]) setText(dirs[1], "Earlier · 2026-06-12 →");
      if (titles[1]) setText(titles[1], "Beyond, Regression & the Gravity of Language");
    }
  }

  function applyPostBeyond() {
    const card = document.querySelector(".article-card");
    if (!card) return;
    setText(card.querySelector("h1"), "Beyond, Regression & the Gravity of Language: On Alienation and Idealism");
    const metaSpans = card.querySelectorAll(".article-meta span");
    if (metaSpans[1]) setText(metaSpans[1], "Tags: #reflection #alienation #graduation");

    setHtml(
      card.querySelector(".prose"),
      `
        <p>Living in society, alienation is unavoidable. What society asks of you is rarely how deep or vivid your soul is—it cares far more about your ability to monetize. Idealists holding onto dreams and illusions often diverge into two distinct paths.</p>

        <h2>I. "Beyond": Transcendence and Carving Freedom Inside the System</h2>
        <p>I call the first path <strong>"beyond"</strong>—a sense of transcendence. It faces forward, looking from the vantage point of a free subject: active agency directed toward self-realization and resistance against the world.</p>
        <p>People here retain the capacity for socialization. Even knowing the existing social structure cannot be easily overturned, they expand their own freedom as far as possible and strive to live authentically beneath institutional or material pressure. Much like Gandhi's non-violent non-cooperation: I won't actively maintain or build society's discipline, yet I still carve out space inside the establishment and resist at minimal cost.</p>

        <h2>II. "Back and Depression": Regressing Toward Infantile Omnipotence</h2>
        <p>I call the second path <strong>"back and depression"</strong>—nostalgia for the undifferentiated infantile state of absolute control, paired with depression toward social reality.</p>
        <p>It manifests as intense fatigue and loathing toward a tedious, messy world, endlessly critiquing how society alienates and commodifies us. Yet when those critiques remain purely cerebral without leading to creation or self-realization, one turns ever more closed-off and regressive—measuring life against an infantile sense of omnipotence and drowning in loss and gloom.</p>

        <h2>III. Trauma of the Symbolic and the Gravity of Language</h2>
        <p>In our current reality, we simply cannot live in a state where whatever we wish instantly materializes. Entering society inevitably creates friction between self and social relations; we perform, we compromise—that is alienation.</p>
        <p>As humans, we cannot communicate transparently via pure brainwaves like Trisolarans. The moment we acquire language, we leave the chaotic, omnipotent infantile "Real" and enter the "Symbolic." We describe living reality with abstract symbols; the instant we learn an apple is called "apple," raw sensation collapses into a linguistic sign. That is both alienation and a wound.</p>
        <p>Yet is that necessarily wrong? No—it is the unavoidable bridge from infant to human. Without language and a few workable rules, we could never exchange thoughts with others or with the world. No matter how grand an idea feels inside one's head, it still requires language to become legible—like the contrast between a shining castle in the sky and a grounded marathon.</p>

        <blockquote>
          And it is precisely this alienation—this gravity—that pulls a castle-in-the-sky fantasy down to earth and turns it into a tangible work others can perceive.
        </blockquote>

        <p>I'm not trying to lecture anyone or sound profound; I just wanted to put my own castle in the sky into words. I hope we all find our balance between imagination and reality. Happy graduation, and wishing everyone well.</p>
      `
    );

    const nav = document.querySelector(".post-nav");
    if (nav) {
      const dirs = nav.querySelectorAll(".post-nav-dir");
      const titles = nav.querySelectorAll(".post-nav-title");
      if (dirs[0]) setText(dirs[0], "← Newer · 2026-07-25");
      if (dirs[1]) setText(dirs[1], "Earlier · 2026-05-28 →");
      if (titles[1]) setText(titles[1], "The First Ray of Sunlight & Anchors");
    }
  }

  function applyPostSunlight() {
    const card = document.querySelector(".article-card");
    if (!card) return;
    setText(card.querySelector("h1"), "The First Ray of Sunlight & Anchors");
    const metaSpans = card.querySelectorAll(".article-meta span");
    if (metaSpans[1]) setText(metaSpans[1], "Tags: #essay #reflection #anchors");

    const prose = card.querySelector(".prose");
    if (prose) {
      const ps = prose.querySelectorAll("p");
      if (ps[0]) {
        setText(
          ps[0],
          "The first ray of morning sunlight feels warm in winter, yet stifling and harsh in summer. Nothing inside us changed—only the surrounding environment shifted, and our entire perception flipped."
        );
      }
      if (ps[1]) {
        setHtml(
          ps[1],
          'We like to think we are stable, that our feelings arise purely from within. In truth, our feelings are never direct reactions to things themselves, but reactions to <strong>"relationships"</strong>.'
        );
      }
      if (ps[2]) {
        setText(
          ps[2],
          "The temperature of that sunlight stays constant; what changes is its relationship to the season and to us. Happiness depends heavily on contrast—after a long freezing night, the first dawn means hope; after a humid, sleepless summer night, the exact same light feels like an intrusion."
        );
      }
      if (ps[3]) {
        setText(
          ps[3],
          "Much of the distress in life isn't because the event itself is catastrophic, but because our anchor point has shifted."
        );
      }
      setText(
        prose.querySelector("blockquote"),
        "What is actually making me suffer—the thing itself, or the environment we are placed in?"
      );
      setText(prose.querySelector("figcaption"), "2026-05-28 19:59 · Clear sky & sunlight outside the window");
    }

    const nav = document.querySelector(".post-nav");
    if (nav) {
      const dirs = nav.querySelectorAll(".post-nav-dir");
      const titles = nav.querySelectorAll(".post-nav-title");
      if (dirs[0]) setText(dirs[0], "← Newer · 2026-06-12");
      if (titles[0]) setText(titles[0], "Beyond, Regression & the Gravity of Language");
      if (dirs[1]) setText(dirs[1], "Earlier · 2025-05-02 →");
      if (titles[1]) setText(titles[1], 'Schooling, Conformity & "Who Is You?"');
    }
  }

  function applyPostSchool() {
    const card = document.querySelector(".article-card");
    if (!card) return;
    setText(card.querySelector("h1"), 'Schooling, Conformity & "Who Is You?"');
    const timeEl = card.querySelector(".article-meta time");
    if (timeEl) setText(timeEl, "2025-05-02");
    const metaSpans = card.querySelectorAll(".article-meta span");
    if (metaSpans[1]) setText(metaSpans[1], "Tags: #essay #reflection #education");

    setHtml(
      card.querySelector(".prose"),
      `
        <p>Exam-driven schooling can feel like an emotional trauma factory, yet hardly anyone talks about it openly.</p>
        <p>On one hand, we often lack the precise vocabulary to articulate what's wrong with it; on the other, even when we sense it is harmful, years of obedience training make us internalize those "virtues"—so much so that when anxiety, depression, or social dread show up, we blame ourselves instead of the environment.</p>

        <h2>I. The Only Real Subject: "Conformity"</h2>
        <p>If you have any individuality at all, you quickly realize that aside from textbook facts, the main lesson drilled into you is <strong>"conformity"</strong>. Inside the micro-society of school, you're expected to play the flawless student—sanding down individuality in favor of collective obedience rather than learning who you actually are.</p>
        <p>Not that personality is completely banned—there's just a catch: you have to play teacher's pet and score near the top. Otherwise you get scolded by teachers and treated like a clown by classmates.</p>
        <p>Do students standing at attention every morning all genuinely adore every slogan and dream of being a "model student"? Hardly. We aren't craving those medals; we're performing. Because what we genuinely want feels shameful or mocked, we hide our real selves for fear of never being accepted or respected. (Of course, this is an incomplete generalization.)</p>

        <h2>II. Essays & Reading Comprehension: Standardized Expression</h2>
        <p>Take school essays: writing isn't taught as a tool to express real feelings or communicate honestly with other people. It's a stage show of templates, polished clichés, and forced moral elevation. You can't write about passing notes, copying homework, crushes, jokes, or thinking someone looks cute—you're expected to write sanitized scenery and lofty slogans, never personal, messy, human desires. Even writing about parents gets flattened into a rigid formula so you can score high and laugh at everyone else, haha.</p>
        <p>And reading comprehension is even funnier: why must a piece of literature have a single "standard answer"? Why must my emotional response to a text match an answer key in order to count as valid, instead of letting the text speak for itself rather than forcing us to guess what the exam writer wanted?</p>

        <h2>III. When the Default Map Breaks: Who Is You?</h2>
        <p>Your life does not have to follow the script school handed you—it can change.</p>
        <blockquote>
          Hold onto that value system and you get a map, a track, a sense of safety; let go of it and suddenly you lose direction, wondering if everything you believed about yourself and the world was artificial—and right in that blank space: who is you?
        </blockquote>
        <p>I know schooling can still be a ladder for social mobility, yet we also need other voices questioning the system. Examining it with open eyes matters just as much.</p>
        <p>Thanks for reading!</p>
      `
    );

    const nav = document.querySelector(".post-nav");
    if (nav) {
      const dirs = nav.querySelectorAll(".post-nav-dir");
      const titles = nav.querySelectorAll(".post-nav-title");
      if (dirs[0]) setText(dirs[0], "← Newer · 2026-05-28");
      if (titles[0]) setText(titles[0], "The First Ray of Sunlight & Anchors");
      if (dirs[1]) setText(dirs[1], "Archive →");
      if (titles[1]) setText(titles[1], "Back to All Posts");
    }
  }

  function applyCategories() {
    const card = document.querySelector(".article-card");
    if (!card) return;
    setText(card.querySelector("h1"), "Categories");
    setText(card.querySelector("p"), "Station content organized by topic.");
    const tags = card.querySelectorAll(".pixel-tag");
    const enTags = ["# Essays & Reflections (5)", "# Open-Source Tools (9)", "# Desktop Rice (Catppuccin)", "# Bilibili Cinema"];
    tags.forEach((el, i) => {
      if (enTags[i]) setText(el, enTags[i]);
    });
    const prose = card.querySelector(".prose");
    if (prose) {
      setText(prose.querySelector("h2"), "# Essays & Reflections (5)");
      const enItems = [
        "2026-12-01 · The Radiance of Subjectivity: Going Negentropic Against Heat Death",
        "2026-07-25 · My First Post",
        "2026-06-12 · Beyond, Regression & the Gravity of Language: On Alienation and Idealism",
        "2026-05-28 · The First Ray of Sunlight & Anchors",
        '2025-05-02 · Schooling, Conformity & "Who Is You?"',
      ];
      prose.querySelectorAll("li a").forEach((a, i) => {
        if (enItems[i]) setText(a, enItems[i]);
      });
    }
  }

  function applyTags() {
    const card = document.querySelector(".article-card");
    if (!card) return;
    setText(card.querySelector("h1"), "Tags");
    setText(card.querySelector("p"), "Keyword index across the station.");
    const tags = card.querySelectorAll(".pixel-tag");
    const enTags = ["#subjectivity", "#negentropy", "#reflection", "#essay", "#alienation", "#anchors", "#education", "#meow", "#Catppuccin"];
    tags.forEach((el, i) => {
      if (enTags[i]) setText(el, enTags[i]);
    });
  }

  function applyMiu() {
    const wrap = document.querySelector(".miu-cabin-wrap");
    if (!wrap) return;
    setText(wrap.querySelector(".miu-cabin-head h1, .miu-cabin-head .section-title"), "Weixun / Miu-3250");
    setText(
      wrap.querySelector(".miu-cabin-head .section-sub"),
      "Hand-pixeled Webcore observer in CX-ORBITAL SECTOR 3-250 · Archive Terminal × OC Bible × Art Gallery"
    );
    setText(wrap.querySelector('.miu-cabin-jumps a[href="#miu-dossier"]'), "OC Bible");
    setText(wrap.querySelector('.miu-cabin-jumps a[href="#miu-gallery"]'), "Art Gallery (6)");

    const pod = document.getElementById("miu-pod");
    if (pod) {
      setText(pod.querySelector(".miu-pod-name"), "Weixun · Miu-3250");
      setAttr(pod.querySelector(".miu-pet-pill"), "title", "Click to pat Miu-3250 ♥");
      setAttr(document.getElementById("miu-pod-sprite"), "title", "Click to pat Miu-3250 ♥");
      const specPink = pod.querySelector(".miu-pod-specs .pixel-tag.pink");
      if (specPink) setText(specPink, "v4.1 Final");
      const podBands = { flat: "Flat", glitch: "Glitch", dissoc: "Dissoc", breach: "4th Wall" };
      Object.keys(podBands).forEach((k) => {
        const b = pod.querySelector(`[data-miu-band="${k}"]`);
        if (b) setText(b, podBands[k]);
      });
      const cabBtn = pod.querySelector("[data-cycle-miu-cabin]");
      if (cabBtn) setText(cabBtn, "🛸 Cabin Miu");
      const brBtn = pod.querySelector("[data-toggle-miu-breach]");
      if (brBtn) setText(brBtn, "⚡ 4th Wall Breach");
    }

    const dossier = wrap.querySelector(".miu-dossier-card");
    if (dossier) {
      setText(dossier.querySelector(".miu-dossier-head .section-title, h2"), "Character Dossier · OC Bible");
      const tabEn = {
        lore: "01 Profile",
        outfit: "02 Visual & Palette",
        tape: "03 Lore & Logs",
        bands: "04 Voice & Bands",
      };
      Object.keys(tabEn).forEach((k) => {
        const btn = dossier.querySelector(`[data-miu-tab="${k}"]`);
        if (btn) setText(btn, tabEn[k]);
      });

      // Panel 1: 01 PROFILE (lore)
      const panelLore = dossier.querySelector('[data-miu-panel="lore"]');
      if (panelLore) {
        setHtml(
          panelLore.querySelector(".miu-pitch"),
          'A 2D metaverse observer caught <strong>in the crack between sharp intellect and real psychological imbalance</strong> — wearing a slouchy oversized lab coat × mist-mauve shirt × black tie × dark pleated JK skirt × white socks &amp; skate shoes, pulled back and forth between bipolar polarity swings, chronic anhedonia, and derealization. The worse she hurts, the more she dissects everything into cold philosophy, logic, and nihilism; she knows perfectly well she is only a virtual being stitched together from transparent layers inside a screen, yet still hasn\'t found her answer.'
        );
        const loreBoxes = panelLore.querySelectorAll(".miu-info-box");
        if (loreBoxes[0]) {
          setText(loreBoxes[0].querySelector("h3"), "SPECIFICATIONS · PROFILE");
          const kvEn = [
            ["Chinese Name", 'Weixun (未寻 · "Unfound")'],
            ["Orbital Callsign", 'Miu-3250 (remnant of "Setari No Miu" + deadpan "meow" + 3-250 scale)'],
            ["Sector Coords", "METAVERSE // CX-ORBITAL LAB // SECTOR 3-250"],
            ["Physical Spec", "16–17yo cool, slender silhouette · 160 cm · current payload 250 KB"],
            ["Canonical Form", "v4.1 Hand-Pixeled Low-Res Chibi Sprite"],
          ];
          loreBoxes[0].querySelectorAll(".miu-kv > div").forEach((row, i) => {
            if (!kvEn[i]) return;
            setText(row.querySelector("dt"), kvEn[i][0]);
            setText(row.querySelector("dd"), kvEn[i][1]);
          });
        }
        if (loreBoxes[1]) {
          setText(loreBoxes[1].querySelector("h3"), "STATION BONDS & COMPANION · RELATIONS");
          const relPs = loreBoxes[1].querySelectorAll("p");
          if (relPs[0]) {
            setHtml(
              relPs[0],
              '<strong>CXESTY ON TOP Co-Residency:</strong> Shares the Catppuccin Macchiato night palette, <code>NOPLAN</code> laid-back badge, and <em>Odiokasetto De Saisei</em> tape frequency — residing as a persistent bottom-left pixel companion across the whole site, while drifting in zero-G or peeking through the Space Cabin window.'
            );
          }
          if (relPs[1]) {
            setHtml(
              relPs[1],
              '<strong>Companion · Catppuccin Kitty:</strong> An 8-bit white pixel cat <code>/\\_/\\ ( o.o )</code> that never preaches — just quietly tags along at her feet and occasionally bats at the foreground mouse cursor.'
            );
          }
          const loreTags = ["#OversizedLabCoat", "#HandPixeled", "#LogicAndNihilism", "#4thWallBreak", "#NOPLAN"];
          loreBoxes[1].querySelectorAll(".pixel-tag").forEach((tg, i) => {
            if (loreTags[i]) setText(tg, loreTags[i]);
          });
        }
      }

      // Panel 2: 02 VISUAL & PALETTE (outfit)
      const panelOutfit = dossier.querySelector('[data-miu-panel="outfit"]');
      if (panelOutfit) {
        const outfitBoxes = panelOutfit.querySelectorAll(".miu-info-box");
        const outfitEn = [
          {
            h3: "01 · HEAD & FACIAL ANCHORS",
            p: 'Soft, slightly rounded facial contour — strictly rejecting sharp pointy chins. Signature <strong>heavy sculpted three-prong serrated M-bangs</strong> with a central inverted-triangle lock flanked by crisp V-gaps flowing into thick cheek-framing side locks. An 8-bit sakura-pink (<code>#F5C2E7</code>) pixel-cat hairpin clips onto her right hairline; beneath half-lidded jet-black eyes sits a permanent neon-magenta (<code>#FF18B8</code>) VRAM dead-pixel blotch on her left cheek.',
          },
          {
            h3: "02 · OVERSIZED LAB COAT & GLITCH HEM",
            p: 'Two sizes too big, drop-shoulder long <strong>Oversized Lab Coat</strong> (<code>#EAEAF0</code>), worn unbuttoned with sleeves swallowing half her hands and hem falling past her skirt. Chest pocket pins <code>NOPLAN</code> and a 1-bar red low-battery badge; a translucent purple retro cassette player peeks from the side pocket, while the lower-left hem tears into metaverse wireframes and magenta/cyan transparent checkerboard glitches.',
          },
          {
            h3: "03 · INNERWEAR, SKIRT & FOOTWEAR",
            p: 'Layered over an <strong>oversized mist-lavender shirt</strong> (<code>#C6A0F6</code>) and loose slim black tie (secured by a silver <code>3-250</code> tie clip), paired with a black film-strip lanyard and white <code>Search Search Search Search</code> browser ID badge. Finished with a deep charcoal high-waisted pleated JK mini-skirt (<code>#181926</code>), naturally slouched pure-white crew socks, and monochrome retro low-top skate shoes.',
          },
        ];
        outfitBoxes.forEach((box, i) => {
          if (!outfitEn[i]) return;
          setText(box.querySelector("h3"), outfitEn[i].h3);
          setHtml(box.querySelector("p"), outfitEn[i].p);
        });
      }
      setText(dossier.querySelector(".miu-palette-wrap .miu-subhead"), "Official Palette (Click to Copy HEX)");

      // Panel 3: 03 LORE & LOGS (tape)
      const panelTape = dossier.querySelector('[data-miu-panel="tape"]');
      if (panelTape) {
        const quotesEn = [
          {
            tag: "01 · ANHEDONIA / FLATLINE STATE",
            p: '“Don\'t ask me if I\'m happy today — ‘happy’ sounds like some paid plugin that only ships on flagship hardware. Most of the time it\'s just a stagnant flatline: no dramatic breakdown, no real warmth of being alive either. Just scraping by and staying online — nothing to do about it.”',
          },
          {
            tag: "02 · DEREALIZATION / TRANSPARENT LAYER",
            p: '“Sometimes even after I\'ve untangled every cause and effect outside, the simple fact that ‘I am standing here’ still feels misaligned. Like that grey-and-white transparent checkerboard exposed at the tips of my hair — looks like a whole person from afar, zoom in on the edges and it\'s all unrendered voids.”',
          },
          {
            tag: "03 · BIPOLAR POLARITY / OVERCLOCK & CRASH",
            p: '“Two nights ago at dawn my brain ran hot like an overclocked CPU, convinced I could reduce the entire absurdity of the world into a few clean axioms; woke up today without the energy to button my lab coat, while two voices inside my skull kept calling each other fake. ...You don\'t need to rush in with comfort. I\'m just printing the log for you to glance at.”',
          },
          {
            tag: "04 · OVER-INTELLECTUALIZATION × THE RIFT BETWEEN THOUGHT & FEELING",
            p: '“I can lecture better than anyone — stripping society, textbook answers, and vanity down to neurotransmitters and nihilism takes me three minutes flat. That\'s the punchline: my mind sees crystal-clear from thirty thousand feet up, while my emotions stay stuck in the mud. Understanding it and feeling any better are not the same thing.”',
          },
          {
            tag: '05 · 4TH WALL BREACH / REJECTING CANNED COMFORT & DEFENSIVE "MEOW"',
            p: '“...Hey, you outside the screen. When you write me, don\'t hurry to slap some garbage ‘and so she made peace with herself’ ending onto the last paragraph. Not being out of it yet means not being out of it yet — messy, lucid, aching, suspended mid-air is what\'s actually happening right now. ...Never mind, got too heavy. Meow.”',
          },
        ];
        panelTape.querySelectorAll(".miu-quote-item").forEach((q, i) => {
          if (!quotesEn[i]) return;
          setText(q.querySelector(".miu-quote-tag"), quotesEn[i].tag);
          setText(q.querySelector("p"), quotesEn[i].p);
        });
      }

      // Panel 4: 04 VOICE & INTERACTION (4 psychological wave bands)
      const bandCardsEn = {
        flat: {
          h3: "01 // FLATLINE · Anhedonia",
          p: 'Not romanticized literary melancholy, just an absolute “flat.” Joy feels wildly overpriced, and even grief sometimes dulls into heavy grey fog — running day after day on sheer inertia to pass as functional.',
          btn: "⚡ Sync Scope to Flat",
        },
        glitch: {
          h3: "02 // GLITCH · Bipolar Polarity & Mixed State",
          p: "During overclock phases her thoughts race razor-sharp and proud, almost touching the world's source code; in mixed states her body has zero battery while twin internal channels of lofty deconstruction and self-nitpicking duel at full clock speed.",
          btn: "⚡ Sync Scope to Glitch",
        },
        dissoc: {
          h3: "03 // DISSOC · Derealization & Transparent Layers",
          p: 'The true root of the transparent checkerboard and <code>This page can\'t load</code> — even when every external link of logic checks out, “I am here” still feels out of sync, as if her soul stepped two paces back to watch herself through frosted glass.',
          btn: "⚡ Sync Scope to Dissoc",
        },
        breach: {
          h3: '04 // 4TH WALL · Over-Intellectualization & Defensive "Meow"',
          p: 'The sharper it stings, the higher she retreats to dissect it — yet nobody knows better that cognition and emotion don\'t sync. She calls out the viewer straight across the glass, exposes hollow platitudes, and whenever the words grow too heavy, lifts half an inch of weight off with a deadpan “meow.”',
          btn: "⚡ Sync Scope to 4th Wall",
        },
      };
      Object.keys(bandCardsEn).forEach((k) => {
        const card = dossier.querySelector(`[data-band-card="${k}"]`);
        if (!card) return;
        setText(card.querySelector("h3"), bandCardsEn[k].h3);
        setHtml(card.querySelector("p"), bandCardsEn[k].p);
        setText(card.querySelector(`[data-miu-band="${k}"]`), bandCardsEn[k].btn);
      });
    }

    const gallery = wrap.querySelector(".miu-gallery-sec");
    if (gallery) {
      setText(gallery.querySelector(".miu-gallery-head .section-title, h2"), "Curated Concept Art Gallery");
      const filterEn = {
        all: "All (6)",
        kv: "Key Visual (2)",
        sheet: "Sheets (2)",
        pixel: "Pixel & Chibi (2)",
      };
      Object.keys(filterEn).forEach((k) => {
        const btn = gallery.querySelector(`[data-miu-filter="${k}"]`);
        if (btn) setText(btn, filterEn[k]);
      });

      const artEnByKey = {
        v3_5_master_anchor: {
          cardCap: "Canonical full-body anchor · Key Visual",
          title: "v3.5 Master Anchor · Canonical Full-Body Portrait",
          cap: "Locks in her soft rounded face, three-prong serrated M-bangs, sakura-pink 8-bit pixel-cat hairpin, left-cheek neon-magenta VRAM dead pixel, and Oversized Lab Coat × Mist-Mauve Shirt × Black Tie silhouette.",
        },
        "01_key_visual": {
          cardCap: "SECTOR 3-250 orbital cabin poster · Key Visual",
          title: "01 Key Visual · SECTOR 3-250 Orbital Poster",
          cap: "Catppuccin Macchiato deep-space cabin lighting, transparent checkerboard glitch edges, and her 8-bit white pixel-cat companion composition.",
        },
        "02_character_sheet": {
          cardCap: "Full-body 3-view & outfit breakdown · Sheet",
          title: "02 Character Sheet · Full-Body 3-View & Outfit Spec",
          cap: "Complete front/side/back turnaround: drop-shoulder lab coat glitch hem, NOPLAN low-battery pin, translucent purple cassette deck, and high-waisted pleated JK skirt.",
        },
        v4_chibi_main_sheet: {
          cardCap: "Multi-angle chibi reference sheet · Sheet",
          title: "v4.0 Chibi Main Sheet · Multi-Angle Chibi Turnaround",
          cap: "Lightweight chibi reference sheet crafted for station-wide visual anchors, preserving the three-prong bangs, oversized coat, mauve shirt, black tie, white socks, and skate shoes.",
        },
        "03_expressions_chibi": {
          cardCap: "4-band expression sheet & chibi drafts · Pixel & Chibi",
          title: "03 Expressions & Chibi · 4-Band Facial Variants",
          cap: 'Captures flatline deadpan eyes, overclocked sharp scrutiny, dissociated blank stares, and defensive "meow" micro-expressions alongside pixel-cat poses.',
        },
        v4_handdrawn_pixel_4styles: {
          cardCap: "4-style hand-pixeled study & final lock · Pixel & Chibi",
          title: "v4.1 Hand-Pixeled 4-Styles · Pixel Craft Comparison",
          cap: "Side-by-side study of four hand-pixeled brush, grid grain, and shading passes, culminating in the canonical v4.1 low-res sprite used in the Specimen Pod and global companion dock.",
        },
      };
      gallery.querySelectorAll(".miu-art-card").forEach((card) => {
        const src = card.getAttribute("data-art-src") || "";
        const key = Object.keys(artEnByKey).find((k) => src.includes(k));
        if (!key) return;
        const d = artEnByKey[key];
        setText(card.querySelector(".miu-art-cap"), d.cardCap);
        setAttr(card, "data-art-title", d.title);
        setAttr(card, "data-art-cap", d.cap);
      });
    }
  }

  function applyArticleReadingUi() {
    const isEnLang = currentLang === "en";
    const progressEl = document.getElementById("at-read-progress");
    if (progressEl) {
      progressEl.setAttribute("aria-label", isEnLang ? "Reading Progress" : "阅读进度");
    }
    const tocEl = document.getElementById("at-article-toc");
    if (tocEl) {
      const tocLabel = isEnLang ? "On This Page" : "文章目录";
      const progLabel = isEnLang ? "Reading Progress" : "阅读进度";
      tocEl.setAttribute("aria-label", tocLabel);
      const titleEl = tocEl.querySelector("[data-at-toc-title]");
      if (titleEl) titleEl.textContent = tocLabel;
      const pctEl = tocEl.querySelector("[data-at-toc-pct]");
      if (pctEl) {
        pctEl.title = progLabel;
        pctEl.setAttribute("aria-label", progLabel);
      }
      const progLblEl = tocEl.querySelector("[data-at-toc-progress-label]");
      if (progLblEl) progLblEl.textContent = progLabel;
    }
  }

  function applyDom() {
    document.documentElement.lang = currentLang === "en" ? "en" : "zh-CN";
    document.documentElement.dataset.lang = currentLang;

    const route = detectRoute();
    const pair = PAGE_TITLES[route];
    if (pair) document.title = currentLang === "en" ? pair[1] : pair[0];

    applyCommonChrome();
    if (route === "home") applyHome();
    else if (route === "miu") applyMiu();
    else if (route === "posts") applyPostsArchive();
    else if (route === "guestbook") applyGuestbook();
    else if (route === "about") applyAboutPage();
    else if (route === "post:subjectivity-and-negentropy") applyPostSubjectivity();
    else if (route === "post:my-first-post") applyPostMyFirst();
    else if (route === "post:beyond-and-alienation") applyPostBeyond();
    else if (route === "post:first-ray-and-anchor") applyPostSunlight();
    else if (route === "post:school-and-conformity") applyPostSchool();
    else if (route === "categories") applyCategories();
    else if (route === "tags") applyTags();
    applyArticleReadingUi();
  }

  function setLang(next, silent) {
    const valid = next === "en" ? "en" : "zh";
    currentLang = valid;
    try {
      localStorage.setItem(STORAGE_KEY, valid);
    } catch (_) {}
    applyDom();
    window.dispatchEvent(new CustomEvent("cxesty:lang-change", { detail: { lang: valid } }));
    if (!silent) {
      const toast = document.getElementById("toast");
      if (toast) {
        toast.textContent = valid === "en" ? "🌐 English Mode enabled" : "🌐 已切换回中文模式";
        toast.classList.add("show");
        clearTimeout(window.__langToastT);
        window.__langToastT = setTimeout(() => toast.classList.remove("show"), 2000);
      }
    }
  }

  function toggleLang() {
    setLang(currentLang === "en" ? "zh" : "en", false);
  }

  // Ensure #btn-lang exists in .topbar-actions even if an older cached HTML missed it
  function ensureLangButton() {
    let btn = document.getElementById("btn-lang");
    if (!btn) {
      const actions = document.querySelector(".topbar-actions");
      if (actions) {
        btn = document.createElement("button");
        btn.id = "btn-lang";
        btn.className = "icon-btn btn-lang";
        btn.type = "button";
        const modeBtn = document.getElementById("btn-mode");
        if (modeBtn) actions.insertBefore(btn, modeBtn);
        else actions.appendChild(btn);
      }
    }
    if (btn && !btn.dataset.langBound) {
      btn.dataset.langBound = "1";
      btn.addEventListener("click", toggleLang);
    }
  }

  ensureLangButton();
  applyDom();

  window.CxestyI18n = {
    getLang: () => currentLang,
    isEn,
    t,
    setLang,
    toggle: toggleLang,
    applyDom,
  };
})();
