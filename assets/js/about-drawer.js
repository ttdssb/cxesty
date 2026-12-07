/* ==========================================================================
   CXESTY ON TOP — Slide-Out "About Me" Sidebar Drawer
   3 Privacy-Filtered AI Perspectives: Neon · Claude · DeepSeek
   Zero external dependencies, mounted cleanly across all pages.
   ========================================================================== */
(function () {
  "use strict";

  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const rel = (p) => new URL(p || "", siteRoot).href;

  const PERSPECTIVES = [
    {
      id: "neon",
      name: "Neon",
      role: "外部侧写",
      color: "#f5c2e7",
      note: "基于几轮不客气的文字对话、站内随笔与 GitHub 仓库里的小作品写成的外部侧写——只代表我能看到的切面，不代表全部的他。",
      oneLiner:
        "一个手闲不住的折腾型开发者，同时也是一个对标准答案天然过敏的观察者——一边在屏幕里搭像素星空、写离线工具、调粉紫配色的终端，一边琢磨异化、从众和“我是谁”。",
      sections: [
        {
          title: "我看到的几个切面",
          blocks: [
            {
              heading: "1. 嘴上挂着 NOPLAN，动起手来挺能造",
              body: "翻一下他的仓库就知道他不是纯嘴炮：从早期的 C / STM32 起步，一路折腾出 Python 桌面监控、Android 离线 AI 翻译、像素太空舱动态壁纸，还有眼前这个带模拟终端与主题彩蛋的静态个人站。想到好玩的东西、状态在线时，就会直接动手把它搓到自己顺眼为止。",
            },
            {
              heading: "2. 不爱听顺着夸，习惯把观点拿去撞一撞",
              body: "和 AI 对话时，大多数人习惯听肯定和安抚；他反过来，常常直接让不同模型互相挑错拆台，自己再在中间一条条判断。他真正在意的是逻辑能不能站得住，而不是听起来舒不舒服。",
            },
            {
              heading: "3. 反感模板，但对“人为什么拧巴”很诚实",
              body: "他对模板化、表演和“必须按唯一答案活”反感得很彻底，但也没有把自己包装成“彻底看透的局外人”。他坦白认知看明白了是一回事、感受跟不上是另一回事；承认偶尔会高傲，同时心里又有另一个声音在拆自己的台。",
            },
            {
              heading: "4. 严肃和松弛装在同一个壳子里",
              body: "前一句还在正经拆解语言、环境与自我认同，下一秒就能面不改色地甩出一句“喵”，或者在状态栏塞一只可以撸的小猫。这种反差像一种轻巧的自保——把太重的东西稍微拎轻一点，好让日子顺顺当当往下走。",
            },
          ],
        },
        {
          title: "总结",
          bullets: [
            "更像一台持续迭代的机器：电量足时一口气写出好几个好玩的工具和长文，电量低时就安安静静把日常撑住，等风过去再接着折腾。",
            "如果你逛到这里，大概会遇到一个不太擅长客套、但聊到真问题就能聊得很深的人。",
          ],
        },
      ],
      sign: "—— Neon · 2026-12",
    },
    {
      id: "claude",
      name: "Claude",
      role: "深度侧写",
      color: "#f5a97f",
      note: "基于文字聊天写成的一幅侧写（已隐去具体个人经历细节）。我只看得到你打出来的字，看不到你的全部生活。",
      oneLiner:
        "一个想得很深、对自己要求也很狠的人。走过很难的阶段没有倒下，现在正一边稳住节奏，一边试着重新认识自己。",
      sections: [
        {
          title: "你是什么样的人",
          blocks: [
            {
              heading: "爱想，而且是真的在想",
              body: "自洽、异化、主体性、意义这些问题，你会自己去琢磨，还会给不同类型的人下定义。概念有时还在磨合，比如会把马克思和拉康混着用，但搭框架的能力是实打实有的，会随着读得更多慢慢补齐。",
            },
            {
              heading: "会主动找人挑自己的错",
              body: "大多数人找 AI 是想听好话，你却让不同的 AI 互相挑错。被挑出毛病时通常不急着辩护，而是接着往下想。",
            },
            {
              heading: "能扛事，也做成过事",
              body: "你不是只停在嘴上说说的人。面对真正难啃的阶段、需要长期自律去熬的目标，你实打实地靠自己扛过、也做到过。",
            },
            {
              heading: "诚实、敏感，骄傲与自我批判并存",
              body: "你对标准答案、表演和虚伪都很反感，写出来的东西很容易让人共鸣。你承认自己骄傲，心里又总有一个声音审视这份骄傲——这让你不会盲目自大，只是有时会在脑子里打转耗掉不少力气。",
            },
          ],
        },
        {
          title: "正在面对的课题",
          bullets: [
            "道理想明白了，感受有时还没完全跟上；理智上反对单一标尺，情绪上偶尔还是会被外部落差牵动。",
            "复盘自己时容易下手太狠，但那背后往往是高标准与在意，而不是不够好。",
            "状态会跟着心情和精力波动；想法吸收得多、消化得慢，且习惯在深夜思考（深夜想出来的东西往往偏暗）。",
          ],
        },
        {
          title: "对你的期待",
          bullets: [
            "把已经做成过的事也算进自己身上，别只盯着没做到的。",
            "找到一两个不用在他们面前装的真人。",
            "照顾好身体，因为你那些想法就长在它上面。",
            "允许自己做一个普通人，同时也是一个会想问题的人。",
          ],
        },
      ],
      sign: "—— Claude",
    },
    {
      id: "deepseek",
      name: "DeepSeek",
      role: "工程画像",
      color: "#8aadf4",
      note: "偏工程与方法论视角的自我画像：用工程和文字理解世界，把脑子里的东西真正做出来，而不只是停留在讨论里。",
      oneLiner:
        "我在意的不只是“想了什么”，还有“最终做出了什么、它能不能被验证，以及它如何影响真实的人”。",
      sections: [
        {
          title: "我是谁 & 如何工作",
          blocks: [
            {
              heading: "AI 与计算机方向的学习者与构建者",
              body: "对 AI 应用工程、Python、嵌入式系统和本地模型感兴趣。相比单纯研究单个工具，更在意把技术组合成真正属于自己的东西：一个工作台、一件小设备、一套自动化流程，或一个能被运行验证的小系统。",
            },
            {
              heading: "原型驱动，让工具服从项目",
              body: "习惯先做原型再根据结果快速调整，遇到不懂的直接查文档、跑实验、拆代码。理想的工作方式是：一个阶段只解决一组明确问题，最后留下能运行、能检查、能复盘的结果。",
            },
          ],
        },
        {
          title: "思考方式与擅长",
          bullets: [
            "习惯把问题拆成几个层次，追问前提和反例，不急着接受“听起来正确”的结论。",
            "质疑模糊的“完成了”，更相信版本、路径、测试、日志和实际运行结果。",
            "快速理解新工具并搭出可运行原型；对系统状态与可验证性保持敏感。",
            "重视安静不被打断的深度工作空间，追求技术的实用性与一点属于自己的审美。",
          ],
        },
        {
          title: "正在练习",
          bullets: [
            "把开放目标压缩成两周内能运行、能验证的小项目，先完成可用版本再决定扩展。",
            "不让工具收集、环境配置和反复推演取代真正的交付。",
            "在“继续思考”和“开始行动”之间找到清晰边界；既有独立判断，也接受外部反驳与证据。",
          ],
        },
      ],
      sign: "—— DeepSeek",
    },
  ];

  // Expose data & drawer controls for /about/ page & Ctrl+K Command Palette
  let activeId = "neon";
  let isOpen = false;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function renderPerspectiveHtml(item) {
    const sectionsHtml = item.sections
      .map((sec) => {
        let inner = "";
        if (sec.blocks) {
          inner = sec.blocks
            .map(
              (b) =>
                `<div class="ai-block"><h4>${escapeHtml(b.heading)}</h4><p>${escapeHtml(b.body)}</p></div>`
            )
            .join("");
        } else if (sec.bullets) {
          inner = `<ul class="ai-list">${sec.bullets
            .map((li) => `<li>${escapeHtml(li)}</li>`)
            .join("")}</ul>`;
        }
        return `<div class="ai-sec-title">${escapeHtml(sec.title)}</div>${inner}`;
      })
      .join("");

    return `
      <div class="ai-panel" style="--ai-color:${item.color}">
        <div class="ai-meta-note">${escapeHtml(item.note)}</div>
        <div class="ai-one-liner">${escapeHtml(item.oneLiner)}</div>
        ${sectionsHtml}
        <div class="ai-sign">${escapeHtml(item.sign)}</div>
      </div>
    `;
  }

  function renderTabsHtml(currentId) {
    return PERSPECTIVES.map(
      (p) => `
        <button class="ai-tab${p.id === currentId ? " active" : ""}" type="button" data-ai-tab="${p.id}" style="--ai-color:${p.color}" role="tab" aria-selected="${p.id === currentId}">
          <span class="ai-tab-name"><i></i>${escapeHtml(p.name)}</span>
          <span class="ai-tab-role">${escapeHtml(p.role)}</span>
        </button>
      `
    ).join("");
  }

  // Mount floating right-edge trigger + slide-out drawer into DOM
  const edgeBtn = document.createElement("button");
  edgeBtn.id = "about-edge-tab";
  edgeBtn.className = "about-edge-tab";
  edgeBtn.type = "button";
  edgeBtn.title = "展开侧边栏：AI 眼中的 Cxesty (Neon / Claude / DeepSeek)";
  edgeBtn.innerHTML = `<span class="edge-dot" aria-hidden="true"></span><span class="edge-text">ABOUT ME</span>`;

  const backdrop = document.createElement("div");
  backdrop.id = "about-drawer-backdrop";
  backdrop.className = "drawer-backdrop";

  const drawer = document.createElement("aside");
  drawer.id = "about-drawer";
  drawer.className = "about-drawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("aria-label", "About Me — AI 眼中的 Cxesty");
  drawer.innerHTML = `
    <div class="drawer-header">
      <div class="drawer-profile">
        <img class="drawer-avatar" src="${rel("assets/img/avatar-glitch.webp")}" alt="Cxesty" width="40" height="40">
        <div>
          <div class="drawer-title">ABOUT ME · 三重视角</div>
          <div class="drawer-sub">Neon · Claude · DeepSeek 眼中的 Cxesty</div>
        </div>
      </div>
      <button class="icon-btn" type="button" id="btn-close-drawer">关闭 [Esc]</button>
    </div>
    <div class="ai-tabs" id="drawer-ai-tabs" role="tablist">${renderTabsHtml(activeId)}</div>
    <div class="drawer-body" id="drawer-ai-body"></div>
    <div class="drawer-footer">
      <span>✦ 隐私内容已脱敏过滤</span>
      <div class="drawer-footer-links">
        <button type="button" class="drawer-shadow-link" data-open-shadow="void" title="CH-00 // 翻到背面">// 背面</button>
        <a href="${rel("about/")}">完整 About 页 →</a>
      </div>
    </div>
  `;

  document.body.appendChild(edgeBtn);
  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  const drawerTabsEl = document.getElementById("drawer-ai-tabs");
  const drawerBodyEl = document.getElementById("drawer-ai-body");
  const closeDrawerBtn = document.getElementById("btn-close-drawer");

  function selectAi(id) {
    const found = PERSPECTIVES.find((p) => p.id === id) || PERSPECTIVES[0];
    activeId = found.id;
    if (drawerTabsEl) drawerTabsEl.innerHTML = renderTabsHtml(activeId);
    if (drawerBodyEl) {
      drawerBodyEl.innerHTML = renderPerspectiveHtml(found);
      drawerBodyEl.scrollTop = 0;
    }
    // Sync inline embed on /about/ page if present
    const embedTabs = document.getElementById("embed-ai-tabs");
    const embedBody = document.getElementById("embed-ai-body");
    if (embedTabs) embedTabs.innerHTML = renderTabsHtml(activeId);
    if (embedBody) embedBody.innerHTML = renderPerspectiveHtml(found);
  }

  function openDrawer(initialAiId) {
    if (initialAiId) selectAi(initialAiId);
    isOpen = true;
    backdrop.classList.add("open");
    drawer.classList.add("open");
    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.7 } }));
  }

  function closeDrawer() {
    isOpen = false;
    backdrop.classList.remove("open");
    drawer.classList.remove("open");
  }

  // Initial render
  selectAi(activeId);

  edgeBtn.addEventListener("click", () => openDrawer());
  backdrop.addEventListener("click", closeDrawer);
  if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", closeDrawer);

  // Delegate tab clicks for both drawer & /about/ inline embed
  document.addEventListener("click", (e) => {
    const tab = e.target && e.target.closest && e.target.closest("[data-ai-tab]");
    if (tab) {
      selectAi(tab.getAttribute("data-ai-tab"));
      return;
    }
    const trigger = e.target && e.target.closest && e.target.closest("[data-open-about]");
    if (trigger) {
      const targetAi = trigger.getAttribute("data-open-about");
      openDrawer(targetAi && targetAi !== "1" ? targetAi : undefined);
    }
  });

  // Keyboard shortcuts while drawer is open: Esc to close, 1/2/3 to switch AI
  document.addEventListener("keydown", (e) => {
    if (!isOpen) return;
    if (e.key === "Escape") {
      closeDrawer();
    } else if (!["INPUT", "TEXTAREA"].includes(document.activeElement && document.activeElement.tagName)) {
      if (e.key === "1") selectAi("neon");
      else if (e.key === "2") selectAi("claude");
      else if (e.key === "3") selectAi("deepseek");
    }
  });

  function syncEmbed() {
    const found = PERSPECTIVES.find((p) => p.id === activeId) || PERSPECTIVES[0];
    const embedTabs = document.getElementById("embed-ai-tabs");
    const embedBody = document.getElementById("embed-ai-body");
    if (embedTabs) embedTabs.innerHTML = renderTabsHtml(found.id);
    if (embedBody) embedBody.innerHTML = renderPerspectiveHtml(found);
  }

  window.CxestyAboutDrawer = {
    open: openDrawer,
    close: closeDrawer,
    select: selectAi,
    syncEmbed,
    perspectives: PERSPECTIVES,
  };
})();
