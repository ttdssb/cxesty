/* ==========================================================================
   CXESTY ON TOP — Bilingual Mode Engine (中文 / English)
   - Instant zero-reload toggle (preserves Black Vinyl audio & Space Cabin)
   - Lossless original-ZH snapshot via WeakMap for clean 中 ↔ EN switching
   - Full coverage: chrome, homepage, projects, guestbook, about, all 4 essays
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

    // Theme mode button title (text handled by app.js)
    const modeBtn = document.getElementById("btn-mode");
    if (modeBtn) setAttr(modeBtn, "title", "Switch Theme Mode");

    // Language toggle button
    const langBtn = document.getElementById("btn-lang");
    if (langBtn) {
      langBtn.innerHTML = currentLang === "en" ? `🌐 <span class="lang-code">中文</span>` : `🌐 <span class="lang-code">EN</span>`;
      langBtn.classList.toggle("is-on", currentLang === "en");
      langBtn.title = currentLang === "en" ? "切换回中文模式" : "Switch to English Mode";
      langBtn.setAttribute("aria-label", langBtn.title);
    }

    // Command palette modal input
    const palInput = document.getElementById("palette-input");
    if (palInput) setAttr(palInput, "placeholder", "Search pages, full text, themes, or commands...");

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
    if (ctaBtns[0]) setText(ctaBtns[0], "✦ Explore Projects");
    if (ctaBtns[1]) setText(ctaBtns[1], ">_ Open Terminal");

    const skyHint = document.querySelector(".sky-hint");
    if (skyHint) {
      setText(skyHint.querySelector("span"), "✦ Click the starry sky to shoot pixel meteors");
      const immBtn = skyHint.querySelector("[data-action='immersive']");
      if (immBtn) setText(immBtn, "[ Fullscreen Space Cabin ]");
      const eggBtn = skyHint.querySelector("[data-open-eggs]");
      if (eggBtn) {
        const curCnt = (eggBtn.querySelector("[data-egg-count]") && eggBtn.querySelector("[data-egg-count]").textContent) || "0/7";
        setHtml(eggBtn, `[ 🥚 Egg Radar <span data-egg-count>${curCnt}</span> ]`);
      }
      const labBtn = skyHint.querySelector("[data-open-lab]");
      if (labBtn) setText(labBtn, "[ 🧪 Orbital Lab (6) ]");
      const miuCabinBtn = skyHint.querySelector("[data-cycle-miu-cabin]");
      if (miuCabinBtn) setText(miuCabinBtn, "[ 🐾 Cabin Miu ]");
    }

    const miuSig = document.querySelector(".miu-signal-tag");
    if (miuSig) setAttr(miuSig, "title", "Switch Hero terminal to Miu-3250 CH-250");
    const chCx = document.querySelector('.term-ch-tab[data-term-ch="cxesty"]');
    if (chCx) setAttr(chCx, "title", "Cxesty Orbital Station Main Shell");
    const chMiu = document.querySelector('.term-ch-tab[data-term-ch="miu"]');
    if (chMiu) setAttr(chMiu, "title", "Miu-3250 SECTOR 3-250 Webcore Archive Terminal");
    const miuChip = document.querySelector('.term-chip[data-term-cmd="miu"]');
    if (miuChip) setAttr(miuChip, "title", "Switch to Miu-3250 Archive Channel");

    // Terminal initial prompt hint & input placeholder
    const termLines = document.querySelectorAll("#term-body > .term-line");
    const lastIntro = termLines[2];
    if (lastIntro && !lastIntro.dataset.userCmd) {
      setHtml(
        lastIntro,
        '<span class="term-muted">Try typing </span><span class="term-cmd">help</span><span class="term-muted"> / </span><span class="term-cmd">meteor</span><span class="term-muted"> / </span><span class="term-cmd">meow</span><span class="term-muted"> / </span><span class="term-cmd">ping</span><span class="term-muted"> / </span><span class="term-cmd">lang</span><span class="term-muted">, or click a quick command below:</span>'
      );
    }
    const termInput = document.getElementById("term-input");
    if (termInput) setAttr(termInput, "placeholder", "Type a command & press Enter (Tab autocomplete / ↑↓ history)...");

    // Telemetry strip
    const teleCards = document.querySelectorAll(".telemetry-strip .tele-card");
    if (teleCards[1]) setText(teleCards[1].querySelector(".tele-sub"), "ScreenFetch Orbital Countdown");
    if (teleCards[2]) {
      const spans = teleCards[2].querySelectorAll(".tele-label span");
      if (spans[0]) setText(spans[0], "CN-FAST CHECK");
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
      const projData = [
        {
          desc: "Lightweight Windows 11 desktop telemetry monitor featuring 6 distinct switchable UIs (Macchiato sidebar, CRT pixel station, Sakura Pink drawer, neon rings, tactical HUD, and a pettable Kitty Dynamic Island). Zero-admin P/E core, dual-GPU NVML, disk IOPS & battery telemetry.",
          tags: ["6 UI Modes", "Win32 PDH + NVML", "Native DWM Rounded Drag", "Kitty Dynamic Island"],
          foot: "★ Inspiration behind this site's UI",
          link: "Source Code ↗",
        },
        {
          name: "Galaxy Portal · Edge Panel",
          desc: "Rootless Mi Portal recreation crafted for Samsung One UI. Combines Accessibility view trees with offline ML Kit OCR for Big Bang word tokenization, image extraction, and zero-overlay Edge Panel triggers.",
          tags: ["Offline OCR", "Big Bang Text Split", "Edge Panel"],
          foot: "Android 11+",
          link: "Source Code ↗",
        },
        {
          name: "LightTranslate Android",
          desc: "100% GMS-free on-device offline translator: dual-engine Tencent HY-MT1.5-1.8B edge LLM + Opus-MT ONNX covering 33+ languages with fast China mirror downloads.",
          tags: ["HY-MT 1.8B", "ONNX Runtime", "Mirror Direct"],
          foot: "Zero GMS · System Selection",
          link: "Source Code ↗",
        },
        {
          name: "LightTranslate Desktop",
          desc: "Fast & minimal Windows offline translator: Argos 30ms NMT + local Ollama Qwen LLM dual switch, clipboard-safe text selection, and RapidOCR in-place screenshot translation.",
          tags: ["PySide6", "30ms Offline NMT", "Screenshot OCR"],
          foot: "100% Offline Ready",
          link: "Source Code ↗",
        },
        {
          desc: "Complete Windows 11 Catppuccin Macchiato terminal & editor setup: custom ASCII cat <code>omfetch</code>, gradient prompt, acrylic Windows Terminal, and Sakura Pink VS Code theme.",
          foot: "✦ Fullscreen Wallpaper",
          link: "View Config ↗",
        },
      ];

      cards.forEach((card, i) => {
        const d = projData[i];
        if (!d) return;
        if (d.name) setText(card.querySelector(".project-name"), d.name);
        if (i === 4) setHtml(card.querySelector(".project-desc"), d.desc);
        else setText(card.querySelector(".project-desc"), d.desc);
        if (d.tags) {
          const pills = card.querySelectorAll(".mini-pill");
          d.tags.forEach((tg, j) => {
            if (pills[j]) setText(pills[j], tg);
          });
        }
        const footFirst = card.querySelector(".project-footer > :first-child");
        if (footFirst && d.foot) setText(footFirst, d.foot);
        const link = card.querySelector(".project-link");
        if (link && d.link) setText(link, d.link);
      });
    }

    // Pulse section (NOW + GitHub Heatmap)
    const pulseSec = document.getElementById("pulse");
    if (pulseSec) {
      setText(pulseSec.querySelector(".section-title"), "Now & Open-Source Pulse");
      setText(
        pulseSec.querySelector(".section-sub"),
        "Daily auto-synced GitHub contribution heatmap & live stars — zero client API rate limits."
      );
      setText(document.getElementById("btn-pwa-install"), "📱 Install App");
    }

    // Miu-3250 Homepage Portal Banner
    const miuSec = document.getElementById("miu-showcase");
    if (miuSec) {
      setText(miuSec.querySelector(".miu-showcase-title, h2"), "Weixun / Miu-3250 · Webcore Archive Cabin");
      setText(
        miuSec.querySelector(".miu-showcase-desc, p"),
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

    // Setup / Aesthetic DNA section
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
    const postsEn = [
      {
        title: "My First Post",
        excerpt: "Meow meow meow meow meow — the very first feline test signal from the Orbital Station.",
      },
      {
        title: "Beyond, Regression & the Gravity of Language: On Alienation and Idealism",
        excerpt: 'How idealists split into "beyond" vs. "back and depression", symbolic trauma, and how language grounds castles in the sky. Happy graduation.',
      },
      {
        title: "The First Ray of Sunlight & Anchors",
        excerpt: 'Our feelings are never direct reactions to things themselves, but to "relationships". Most distress comes from a shift in anchors.',
      },
      {
        date: "2026 · Essay",
        title: 'Schooling, Conformity & "Who Is You?"',
        excerpt: 'On obedience-driven schooling, templated essays & reading comprehension, and asking "who is you?" once the old life map falls away.',
      },
    ];
    items.forEach((item, i) => {
      const p = postsEn[i];
      if (!p) return;
      if (p.date) setText(item.querySelector(".post-date"), p.date);
      setText(item.querySelector(".post-title"), p.title);
      setText(item.querySelector(".post-excerpt"), p.excerpt);
    });
  }

  function applyPostsArchive() {
    setText(document.querySelector("main .section-title"), "All Transmissions");
    setText(document.querySelector("main .section-sub"), "4 published posts · sorted newest first");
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
        "Started out with <code>C</code> and embedded systems, then branched into <code>Python</code> desktop utilities, <code>Kotlin / Android</code> offline edge-AI apps, and Windows 11 <strong>Catppuccin Macchiato</strong> desktop ricing."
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

  function applyPostMyFirst() {
    const btnRain = document.getElementById("btn-meow-rain");
    if (btnRain) setText(btnRain, "♥ Launch Meow Hearts & Meteors");
    const backBtn = document.querySelector(".prose .cta-row a");
    if (backBtn) setText(backBtn, "← Back to Posts");

    const nav = document.querySelector(".post-nav");
    if (nav) {
      const dirs = nav.querySelectorAll(".post-nav-dir");
      const titles = nav.querySelectorAll(".post-nav-title");
      if (dirs[0]) setText(dirs[0], "← Archive");
      if (titles[0]) setText(titles[0], "All Posts");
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
      if (dirs[1]) setText(dirs[1], "Earlier · 2026 Essay →");
      if (titles[1]) setText(titles[1], 'Schooling, Conformity & "Who Is You?"');
    }
  }

  function applyPostSchool() {
    const card = document.querySelector(".article-card");
    if (!card) return;
    setText(card.querySelector("h1"), 'Schooling, Conformity & "Who Is You?"');
    const timeEl = card.querySelector(".article-meta time");
    if (timeEl) setText(timeEl, "2026 · Early Essay");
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
    const enTags = ["# Essays & Logs (4)", "# Open-Source Tools (5)", "# Desktop Rice (Catppuccin)", "# Bilibili Cinema"];
    tags.forEach((el, i) => {
      if (enTags[i]) setText(el, enTags[i]);
    });
  }

  function applyTags() {
    const card = document.querySelector(".article-card");
    if (!card) return;
    setText(card.querySelector("h1"), "Tags");
    setText(card.querySelector("p"), "Keyword index across the station.");
    const tags = card.querySelectorAll(".pixel-tag");
    const enTags = ["#reflection", "#alienation", "#anchors", "#education", "#meow", "#Catppuccin"];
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
        lore: "Core Profile",
        outfit: "Visual & Outfit DNA",
        tape: "Tape & Voice Lines",
        bands: "4 Psychological Bands",
      };
      Object.keys(tabEn).forEach((k) => {
        const btn = dossier.querySelector(`[data-miu-tab="${k}"]`);
        if (btn) setText(btn, tabEn[k]);
      });
      setText(dossier.querySelector(".miu-palette-wrap .miu-subhead"), "Official Palette (Click to Copy HEX)");
      const bandSyncEn = {
        flat: "⚡ Sync Scope to Flat",
        glitch: "⚡ Sync Scope to Glitch",
        dissoc: "⚡ Sync Scope to Dissoc",
        breach: "⚡ Sync Scope to 4th Wall",
      };
      Object.keys(bandSyncEn).forEach((k) => {
        const btn = dossier.querySelector(`[data-band-card="${k}"] [data-miu-band="${k}"]`);
        if (btn) setText(btn, bandSyncEn[k]);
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
    else if (route === "post:my-first-post") applyPostMyFirst();
    else if (route === "post:beyond-and-alienation") applyPostBeyond();
    else if (route === "post:first-ray-and-anchor") applyPostSunlight();
    else if (route === "post:school-and-conformity") applyPostSchool();
    else if (route === "categories") applyCategories();
    else if (route === "tags") applyTags();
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
