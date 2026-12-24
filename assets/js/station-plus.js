/* ==========================================================================
   CXESTY ON TOP — Station Plus Module (v23, Bilingual 中 / EN, PJAX-safe)
   - PWA Install Prompt manager (installable standalone app)
   - Live GitHub Contribution Heatmap + Project Star Badges (zero live API limit!)
   - NOW Status Card (assets/data/now.json)
   - Orbital Memos Micro-Timeline on /posts/ (assets/data/memos.json)
   - Article Reading Progress Bar, Word Count / Read Time & Copy-Code Buttons
   ========================================================================== */
(function () {
  "use strict";

  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const rel = (p) => new URL(p || "", siteRoot).href;
  const isEn = () => Boolean(window.CxestyI18n && window.CxestyI18n.isEn());
  const t = (zh, en) => (isEn() ? en : zh);

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window.__plusToastT);
    window.__plusToastT = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* ------------------------------------------------------------------------
     1. PWA Install Prompt Handler
     ------------------------------------------------------------------------ */
  let deferredInstall = null;

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstall = e;
    const btn = document.getElementById("btn-pwa-install");
    if (btn) btn.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    deferredInstall = null;
    const btn = document.getElementById("btn-pwa-install");
    if (btn) btn.hidden = true;
    showToast(t("📱 已成功安装为独立空间站应用！", "📱 Installed as standalone Orbital Station app!"));
  });

  async function installPwa() {
    if (deferredInstall) {
      deferredInstall.prompt();
      try {
        await deferredInstall.userChoice;
      } catch (_) {}
      deferredInstall = null;
      return;
    }
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
    if (isStandalone) {
      showToast(t("✦ 你当前已经在独立 App 模式中运行啦", "✦ Already running in standalone App mode"));
    } else {
      showToast(
        t(
          "📱 iOS 请点底部「分享 → 添加到主屏幕」；Chrome/Edge 点地址栏右侧安装图标",
          "📱 iOS: Share → Add to Home Screen · Desktop: click Install icon in address bar"
        )
      );
    }
  }

  /* ------------------------------------------------------------------------
     2. Static JSON Data Loaders (In-Flight Promise Cache across PJAX)
     ------------------------------------------------------------------------ */
  let statsPromise = null;
  let nowPromise = null;
  let memosPromise = null;

  function fetchJsonCached(getPromise, setPromise, path) {
    if (window.CxestyCore && typeof window.CxestyCore.fetchJson === "function") {
      return window.CxestyCore.fetchJson(path);
    }
    let p = getPromise();
    if (!p) {
      p = fetch(rel(path))
        .then((res) => {
          if (!res.ok) throw new Error(path + " " + res.status);
          return res.json();
        })
        .catch((err) => {
          setPromise(null);
          throw err;
        });
      setPromise(p);
    }
    return p;
  }

  function fetchGithubStats() {
    return fetchJsonCached(
      () => statsPromise,
      (v) => {
        statsPromise = v;
      },
      "assets/data/github-stats.json"
    );
  }

  function fetchNow() {
    return fetchJsonCached(
      () => nowPromise,
      (v) => {
        nowPromise = v;
      },
      "assets/data/now.json"
    );
  }

  function fetchMemos() {
    return fetchJsonCached(
      () => memosPromise,
      (v) => {
        memosPromise = v;
      },
      "assets/data/memos.json"
    );
  }

  async function renderPulseSection() {
    const nowSlot = document.getElementById("now-card-slot");
    const hmSlot = document.getElementById("gh-heatmap-slot");
    const projectCards = document.querySelectorAll(".project-card");

    // ONLY fetch github-stats.json on pages that actually render the heatmap or project cards
    if (hmSlot || projectCards.length > 0) {
      let stats = null;
      try {
        stats = await fetchGithubStats();
      } catch (_) {}

      if (stats && stats.repos) {
        // Inject live stars & last push date into featured project cards
        document.querySelectorAll(".project-card").forEach((card) => {
          const repoEl = card.querySelector(".project-repo");
          if (!repoEl) return;
          const m = (repoEl.textContent || "").trim().match(/ttdssb\/([a-zA-Z0-9._-]+)/);
          if (!m) return;
          const info = stats.repos[m[1]];
          if (!info) return;
          let badge = card.querySelector(".gh-live-stat");
          if (!badge) {
            badge = document.createElement("span");
            badge.className = "gh-live-stat";
            const top = card.querySelector(".project-top");
            if (top) {
              let meta = top.querySelector(".project-top-meta");
              if (!meta) {
                meta = document.createElement("div");
                meta.className = "project-top-meta";
                const langEl = top.querySelector(".project-lang");
                if (langEl) meta.appendChild(langEl);
                top.appendChild(meta);
              }
              meta.appendChild(badge);
            }
          }
          badge.textContent = `★ ${info.stars} · ${info.pushedAt}`;
          badge.title = t(`GitHub 实时同步：${info.stars} Stars · 最近更新 ${info.pushedAt}`, `Synced from GitHub: ${info.stars} Stars · Updated ${info.pushedAt}`);
        });
      }

      if (hmSlot && hmSlot.isConnected && stats) {
        const weeks = Array.isArray(stats.weeks) ? stats.weeks : [];
        const cellsHtml = weeks
          .map(
            (wk) =>
              `<div class="hm-col">${wk
                .map(
                  (day) =>
                    `<i class="hm-cell lv-${day.l}" title="${escapeHtml(day.d)} · ${day.c} ${t("次提交", "contributions")}"></i>`
                )
                .join("")}</div>`
          )
          .join("");

        hmSlot.innerHTML = `
        <div class="pulse-head">
          <div>
            <div class="pulse-kicker">GITHUB PULSE · @${escapeHtml(stats.username || "ttdssb")}</div>
            <h3>${t("开源代码提交热力图", "GitHub Contribution Graph")}</h3>
          </div>
          <span class="pulse-pill">★ ${stats.totalStars || 0} Stars · ${stats.publicRepos || 0} Repos</span>
        </div>
        <div class="hm-scroll" aria-label="GitHub Contribution Heatmap">
          <div class="hm-grid">${cellsHtml}</div>
        </div>
        <div class="hm-foot">
          <span>${t(`近一年累计 ${stats.totalContributions || 0} 次公开贡献（每日 GitHub Action 自动同步）`, `${stats.totalContributions || 0} contributions in the past year (daily Action sync)`)}</span>
          <div class="hm-legend" aria-hidden="true">
            <span>Less</span>
            <i class="hm-cell lv-0"></i><i class="hm-cell lv-1"></i><i class="hm-cell lv-2"></i><i class="hm-cell lv-3"></i><i class="hm-cell lv-4"></i>
            <span>More</span>
          </div>
        </div>
      `;

        if (window.innerWidth <= 768) {
          const hmScroll = hmSlot.querySelector(".hm-scroll");
          if (hmScroll) {
            hmScroll.scrollLeft = hmScroll.scrollWidth;
            requestAnimationFrame(() => {
              hmScroll.scrollLeft = hmScroll.scrollWidth;
            });
          }
        }
      }
    }

    if (nowSlot) {
      let nowData = null;
      try {
        nowData = await fetchNow();
      } catch (_) {}
      if (nowData && nowSlot.isConnected) {
        const lang = isEn() ? "en" : "zh";
        const bat = Math.max(0, Math.min(100, Number(nowData.battery) || 70));
        nowSlot.innerHTML = `
          <div class="pulse-head">
            <div>
              <div class="pulse-kicker">NOW · ${escapeHtml(nowData.updated || "2026")}</div>
              <h3>${t("站长此刻在干嘛", "What I'm Up To Now")}</h3>
            </div>
            <span class="pulse-pill is-bat">⚡ ${bat}%</span>
          </div>
          <div class="now-bat-track"><div class="now-bat-fill" style="width:${bat}%"></div></div>
          <ul class="now-list">
            <li><span>${t("当前状态", "STATUS")}</span><strong>${escapeHtml(nowData.status[lang])}</strong></li>
            <li><span>${t("正在折腾", "BUILDING")}</span><strong>${escapeHtml(nowData.building[lang])}</strong></li>
            <li><span>${t("单曲循环", "SPINNING")}</span><strong>${escapeHtml(nowData.listening)}</strong></li>
          </ul>
          <blockquote class="now-quote">「${escapeHtml(nowData.thinking[lang])}」</blockquote>
        `;
      }
    }
  }

  /* ------------------------------------------------------------------------
     3. Orbital Memos Micro-Timeline (mounted on /posts/)
     ------------------------------------------------------------------------ */
  let activeMemoTag = "all";

  async function renderMemosSection() {
    const slot = document.getElementById("memos-wall-slot");
    if (!slot) return;
    let memos = null;
    try {
      memos = await fetchMemos();
    } catch (_) {}
    if (!Array.isArray(memos) || !slot.isConnected) return;

    const lang = isEn() ? "en" : "zh";
    const tags = ["all", ...Array.from(new Set(memos.map((m) => m.tag).filter(Boolean)))];
    const filtered = activeMemoTag === "all" ? memos : memos.filter((m) => m.tag === activeMemoTag);

    slot.innerHTML = `
      <div class="memos-box">
        <div class="memos-head">
          <div>
            <div class="section-kicker">ORBITAL MEMOS · MICRO-LOGS</div>
            <h2 class="memos-title">${t("轨道碎片 · 随手记", "Orbital Memos · Short Notes")}</h2>
          </div>
          <div class="memos-tags">
            ${tags
              .map(
                (tg) =>
                  `<button type="button" class="memo-tag-btn${tg === activeMemoTag ? " active" : ""}" data-memo-tag="${escapeHtml(tg)}">${tg === "all" ? t("全部", "All") : escapeHtml(tg)}</button>`
              )
              .join("")}
          </div>
        </div>
        <div class="memos-list">
          ${filtered
            .map(
              (m) => `
            <article class="memo-item">
              <div class="memo-meta">
                <time>${escapeHtml(m.date)}</time>
                <span class="memo-pill">${escapeHtml(m.tag || "#memo")}</span>
              </div>
              <p>${escapeHtml(m[lang] || m.zh)}</p>
            </article>
          `
            )
            .join("")}
        </div>
      </div>
    `;

    if (window.innerWidth <= 680 && activeMemoTag !== "all") {
      const tagsBar = slot.querySelector(".memos-tags");
      const activeBtn = slot.querySelector(".memo-tag-btn.active");
      if (tagsBar && activeBtn) {
        tagsBar.scrollLeft = Math.max(0, activeBtn.offsetLeft - tagsBar.offsetLeft - 12);
      }
    }
  }

  document.addEventListener("click", (e) => {
    const el = e.target;
    if (!el || !el.closest) return;
    const tagBtn = el.closest("[data-memo-tag]");
    if (tagBtn) {
      activeMemoTag = tagBtn.getAttribute("data-memo-tag") || "all";
      renderMemosSection();
      return;
    }
    if (el.closest("#btn-pwa-install")) {
      installPwa();
      return;
    }
    const copyBtn = el.closest(".code-copy-btn");
    if (copyBtn) {
      const wrap = copyBtn.closest(".code-block-wrap");
      const pre = wrap && wrap.querySelector("pre");
      const text = pre ? pre.textContent : "";
      if (text) {
        const markCopied = () => {
          copyBtn.textContent = t("✓ 已复制", "✓ Copied");
          clearTimeout(copyBtn._copyT);
          copyBtn._copyT = setTimeout(() => {
            copyBtn.textContent = t("复制代码", "Copy");
          }, 1600);
        };
        const fallbackCopy = () => {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.top = "-9999px";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try {
            if (document.execCommand("copy")) markCopied();
          } catch (_) {}
          ta.remove();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(markCopied).catch(fallbackCopy);
        } else {
          fallbackCopy();
        }
      }
    }
  });

  /* ------------------------------------------------------------------------
     4. Article Reading Progress Bar, Word Count, Copy-Code & Conditional TOC
     ------------------------------------------------------------------------ */
  let progressBar = null;
  function ensureReadingBar() {
    if (!progressBar) {
      progressBar = document.createElement("div");
      progressBar.id = "reading-progress";
      progressBar.className = "reading-progress";
      progressBar.setAttribute("aria-hidden", "true");
      document.body.appendChild(progressBar);
    }
    const isArticle = Boolean(document.querySelector("article.article-card .prose"));
    progressBar.classList.toggle("active", isArticle);
    updateReadingProgress();
  }

  function updateReadingProgress() {
    if (!progressBar || !progressBar.classList.contains("active")) return;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docH > 0 ? Math.max(0, Math.min(1, window.scrollY / docH)) : 0;
    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress, { passive: true });

  function enhanceArticleReading() {
    ensureReadingBar();

    // 1. Copy-code buttons on every <pre> inside .prose
    document.querySelectorAll(".prose pre").forEach((pre) => {
      if (pre.parentElement && pre.parentElement.classList.contains("code-block-wrap")) {
        const b = pre.parentElement.querySelector(".code-copy-btn");
        if (b) b.textContent = t("复制代码", "Copy");
        return;
      }
      const wrap = document.createElement("div");
      wrap.className = "code-block-wrap";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code-copy-btn";
      btn.textContent = t("复制代码", "Copy");
      wrap.appendChild(btn);
    });

    // 2. Word count & estimated read time in .article-meta (only on /posts/*/ essays)
    const isPostPage = /\/posts\/[^/]+\/?$/.test(location.pathname.replace(/index\.html$/, ""));
    const article = document.querySelector("article.article-card");
    if (!isPostPage || !article) return;

    const prose = article.querySelector(".prose");
    const meta = article.querySelector(".article-meta");
    if (prose) {
      const oldToc = prose.querySelector(".auto-toc");
      if (oldToc) oldToc.remove();
    }
    if (prose && meta) {
      const cleanProse = prose.cloneNode(true);
      cleanProse.querySelectorAll(".auto-toc, .code-copy-btn").forEach((n) => n.remove());
      const raw = (cleanProse.textContent || "").trim();
      const cjk = (raw.match(/[\u4e00-\u9fff]/g) || []).length;
      const words = (raw.replace(/[\u4e00-\u9fff]/g, " ").match(/[A-Za-z0-9]+/g) || []).length;
      const total = cjk > 30 ? cjk + words : words || cjk;
      const mins = Math.max(1, Math.ceil(cjk / 380 + words / 220));
      let statEl = meta.querySelector(".read-stat-span");
      if (!statEl) {
        statEl = document.createElement("span");
        statEl.className = "read-stat-span";
        meta.appendChild(statEl);
      }
      statEl.textContent = isEn() ? `~${total} words · ${mins} min read` : `约 ${total} 字 · 阅读约 ${mins} 分钟`;
    }

    // 3. Conditional Auto-TOC (ONLY when an essay has >= 3 <h2> headings & >= 700 chars)
    if (prose) {
      const h2s = Array.from(prose.querySelectorAll("h2"));
      if (h2s.length >= 3 && (prose.textContent || "").trim().length >= 700) {
        h2s.forEach((h, i) => {
          if (!h.id) h.id = `sec-${i + 1}`;
        });
        const toc = document.createElement("details");
        toc.className = "auto-toc";
        toc.innerHTML = `
          <summary>📑 ${t("文章目录", "Table of Contents")} (${h2s.length})</summary>
          <ol>${h2s.map((h) => `<li><a href="#${h.id}">${escapeHtml(h.textContent)}</a></li>`).join("")}</ol>
        `;
        prose.prepend(toc);
      }
    }
  }

  function syncPage() {
    if (deferredInstall) {
      const btn = document.getElementById("btn-pwa-install");
      if (btn) btn.hidden = false;
    }
    renderPulseSection();
    renderMemosSection();
    enhanceArticleReading();
  }

  syncPage();
  window.addEventListener("cxesty:lang-change", syncPage);
  window.addEventListener("cxesty:page-ready", syncPage);

  const stationApi = {
    syncPage,
    installPwa,
    fetchGithubStats,
    fetchNow,
    fetchMemos,
  };
  window.CxestyPlus = stationApi;
  window.CxestyStation = stationApi;
})();
