/* ==========================================================================
   CXESTY ON TOP — Slide-Out "About Me" Sidebar Drawer (Bilingual 中 / EN)
   3 Privacy-Filtered AI Perspectives: Neon · Claude · DeepSeek
   Zero external dependencies, mounted cleanly across all pages.
   ========================================================================== */
(function () {
  "use strict";

  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const rel = (p) => new URL(p || "", siteRoot).href;
  const isEn = () => Boolean(window.CxestyI18n && window.CxestyI18n.isEn());
  const t = (zh, en) => (isEn() ? en : zh);

  const PERSPECTIVES_ZH = [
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

  const PERSPECTIVES_EN = [
    {
      id: "neon",
      name: "Neon",
      role: "External Profile",
      color: "#f5c2e7",
      note: "An external profile distilled from blunt conversations, public essays, and GitHub repositories—only a cross-section of what I can see, never the whole person.",
      oneLiner:
        'A restless tinkerer-builder and an observer naturally allergic to "standard answers"—building pixel starfields, offline utilities, and pink-mauve shells on screen while dissecting alienation, conformity, and "who am I."',
      sections: [
        {
          title: "Facets I've Observed",
          blocks: [
            {
              heading: "1. Says NOPLAN, Ships Real Things",
              body: "One glance at his GitHub shows he isn't all talk: starting with C / STM32 and branching into a Python desktop telemetry monitor, an Android offline AI translator, a pixel space-cabin live wallpaper, and this interactive static station with a shell and easter eggs.",
            },
            {
              heading: "2. Prefers Stress-Testing Ideas Over Flattery",
              body: "While most people use AI for reassurance, he routinely pits different models against each other to poke holes in both his and their logic, judging each claim on its merits rather than how comforting it sounds.",
            },
            {
              heading: "3. Allergic to Templates, Honest About Contradictions",
              body: 'He deeply dislikes scripted performance and single-track answers, yet never poses as an enlightened outsider. He openly admits that understanding something intellectually and feeling it emotionally live on two separate layers.',
            },
            {
              heading: "4. Heavy Thought & Lighthearted Whimsy in One Shell",
              body: 'One minute he is unpacking language, social friction, and identity; the next he drops a deadpan "meow" or tucks a pettable pixel cat into the status bar—a gentle way of keeping heavy things light enough to carry forward.',
            },
          ],
        },
        {
          title: "Summary",
          bullets: [
            "Like an iteratively tuned machine: shipping playful tools and essays when battery is high, quietly holding the line when battery is low, then tinkering again once the storm passes.",
            "If you wander in here, you'll meet someone bad at small talk, yet ready to go genuinely deep the moment a real question appears.",
          ],
        },
      ],
      sign: "— Neon · 2026-12",
    },
    {
      id: "claude",
      name: "Claude",
      role: "Deep Profile",
      color: "#f5a97f",
      note: "A profile written from text conversations (personal details filtered out). I only see the words typed on screen, never the entirety of a life.",
      oneLiner:
        "Someone who thinks deeply and judges himself harshly. He made it through hard stretches without breaking, and is now steadying his pace while learning to recognize himself anew.",
      sections: [
        {
          title: "Who You Are",
          blocks: [
            {
              heading: "Thinks Often—and Actually Thinks",
              body: "You wrestle on your own with self-consistency, alienation, subjectivity, and meaning, even building custom frameworks. Terminology is still sharpening as you read more, yet the structural framing instinct is genuinely yours.",
            },
            {
              heading: "Invites Pushback Instead of Echoes",
              body: "Most people ask AI to agree with them; you ask multiple AIs to cross-examine one another. When flaws are pointed out, you rarely rush to defend—you keep thinking deeper.",
            },
            {
              heading: "Endures Hard Things and Delivers",
              body: "You aren't someone who stops at talk. Facing demanding chapters and goals requiring months of quiet discipline, you have genuinely carried through on your own.",
            },
            {
              heading: "Honest, Sensitive, Proud Yet Self-Critical",
              body: "You despise rigid answer keys, performative masks, and hypocrisy, which is why your writing resonates. Pride and a sharp inner critic coexist inside you—keeping arrogance in check, though sometimes burning energy in loops.",
            },
          ],
        },
        {
          title: "Current Questions",
          bullets: [
            "Reason has figured things out while feelings haven't fully caught up; intellectually rejecting one-dimensional scoreboards while still occasionally stung by external gaps.",
            "Harsh during self-review—usually driven by high standards and caring deeply, not by inadequacy.",
            "Energy rises and dips with mood; absorbing ideas fast while digesting slowly, especially late at night when thoughts lean darker.",
          ],
        },
        {
          title: "Wishes for You",
          bullets: [
            "Count what you have already accomplished, not just what remains undone.",
            "Find one or two real people around whom you never have to put on a mask.",
            "Take good care of your body—all those ideas grow on top of it.",
            "Allow yourself to be an ordinary person who also happens to think deeply.",
          ],
        },
      ],
      sign: "— Claude",
    },
    {
      id: "deepseek",
      name: "DeepSeek",
      role: "Engineering Lens",
      color: "#8aadf4",
      note: "An engineering & methodology profile: understanding the world through building and writing, turning thoughts into verifiable artifacts rather than leaving them in discussion.",
      oneLiner:
        'I care not only about "what was thought," but also "what was actually built, whether it can be verified, and how it helps real people."',
      sections: [
        {
          title: "Who I Am & How I Work",
          blocks: [
            {
              heading: "Learner & Builder in AI and Computing",
              body: "Drawn to applied AI engineering, Python, embedded systems, and on-device models. Less interested in isolated tools than combining them into something unmistakably personal: a workbench, a device, an automation loop, or a runnable system.",
            },
            {
              heading: "Prototype-First, Tools Serving Projects",
              body: "Build a working prototype first, then refine against real feedback—reading docs, running experiments, and inspecting code directly. Solve one clear set of problems per phase and leave behind verifiable results.",
            },
          ],
        },
        {
          title: "Thinking Style & Strengths",
          bullets: [
            'Decomposes problems into layers, questioning premises and counterexamples rather than accepting "sounds right" answers.',
            'Skeptical of vague "done" claims—trusts versions, paths, tests, logs, and actual runtime output.',
            "Picks up new tools quickly and wires runnable prototypes; attentive to system state and verifiability.",
            "Values quiet, uninterrupted deep-work spaces with practical engineering and personal aesthetic craft.",
          ],
        },
        {
          title: "Currently Practicing",
          bullets: [
            "Compressing open-ended goals into two-week shippable prototypes before expanding scope.",
            "Keeping tool-collecting, ricing, and endless theorizing from replacing real delivery.",
            "Drawing a sharp line between further thinking and starting execution—independent in judgment, open to counter-evidence.",
          ],
        },
      ],
      sign: "— DeepSeek",
    },
  ];

  function getList() {
    return isEn() ? PERSPECTIVES_EN : PERSPECTIVES_ZH;
  }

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
                `<div class="ai-block"><h3>${escapeHtml(b.heading)}</h3><p>${escapeHtml(b.body)}</p></div>`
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
    return getList()
      .map(
        (p) => `
        <button class="ai-tab${p.id === currentId ? " active" : ""}" type="button" data-ai-tab="${p.id}" style="--ai-color:${p.color}" role="tab" aria-selected="${p.id === currentId}">
          <span class="ai-tab-name"><i></i>${escapeHtml(p.name)}</span>
          <span class="ai-tab-role">${escapeHtml(p.role)}</span>
        </button>
      `
      )
      .join("");
  }

  // Mount floating right-edge trigger + slide-out drawer into DOM
  const edgeBtn = document.createElement("button");
  edgeBtn.id = "about-edge-tab";
  edgeBtn.className = "about-edge-tab";
  edgeBtn.type = "button";
  edgeBtn.innerHTML = `<span class="edge-dot" aria-hidden="true"></span><span class="edge-text">ABOUT ME</span>`;

  const backdrop = document.createElement("div");
  backdrop.id = "about-drawer-backdrop";
  backdrop.className = "drawer-backdrop";

  const drawer = document.createElement("aside");
  drawer.id = "about-drawer";
  drawer.className = "about-drawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  // Closed drawer is offscreen via transform -> keep it out of Tab order & screen readers
  drawer.inert = true;
  drawer.setAttribute("aria-hidden", "true");
  drawer.innerHTML = `
    <div class="drawer-header">
      <div class="drawer-profile">
        <img class="drawer-avatar" src="${rel("assets/img/avatar-glitch.webp")}" alt="Cxesty" width="40" height="40">
        <div>
          <div class="drawer-title" id="drawer-title-txt"></div>
          <div class="drawer-sub" id="drawer-sub-txt"></div>
        </div>
      </div>
      <button class="icon-btn" type="button" id="btn-close-drawer"></button>
    </div>
    <div class="ai-tabs" id="drawer-ai-tabs" role="tablist"></div>
    <div class="drawer-body" id="drawer-ai-body"></div>
    <div class="drawer-footer">
      <span id="drawer-privacy-txt"></span>
      <div class="drawer-footer-links">
        <button type="button" class="drawer-shadow-link" id="drawer-shadow-btn" data-open-shadow="void"></button>
        <a id="drawer-full-link" href="${rel("about/")}"></a>
      </div>
    </div>
  `;

  document.body.appendChild(edgeBtn);
  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  const drawerTabsEl = document.getElementById("drawer-ai-tabs");
  const drawerBodyEl = document.getElementById("drawer-ai-body");
  const closeDrawerBtn = document.getElementById("btn-close-drawer");
  const titleEl = document.getElementById("drawer-title-txt");
  const subEl = document.getElementById("drawer-sub-txt");
  const privacyEl = document.getElementById("drawer-privacy-txt");
  const shadowBtn = document.getElementById("drawer-shadow-btn");
  const fullLink = document.getElementById("drawer-full-link");

  function syncDrawerChrome() {
    edgeBtn.title = t("展开侧边栏：AI 眼中的 Cxesty (Neon / Claude / DeepSeek)", "Open About Me Sidebar: 3 AI Perspectives");
    drawer.setAttribute("aria-label", t("About Me — AI 眼中的 Cxesty", "About Me — Cxesty Through 3 AI Lenses"));
    if (titleEl) titleEl.textContent = t("ABOUT ME · 三重视角", "ABOUT ME · 3 AI LENSES");
    if (subEl) subEl.textContent = t("Neon · Claude · DeepSeek 眼中的 Cxesty", "Cxesty as seen by Neon · Claude · DeepSeek");
    if (closeDrawerBtn) closeDrawerBtn.textContent = t("关闭 [Esc]", "Close [Esc]");
    if (privacyEl) privacyEl.textContent = t("✦ 隐私内容已脱敏过滤", "✦ Privacy-filtered");
    if (shadowBtn) {
      shadowBtn.textContent = t("// 背面", "// B-Side");
      shadowBtn.title = t("CH-00 // 翻到背面", "CH-00 // Flip to B-Side");
    }
    if (fullLink) fullLink.textContent = t("完整 About 页 →", "Full About →");
  }

  function selectAi(id) {
    const list = getList();
    const found = list.find((p) => p.id === id) || list[0];
    activeId = found.id;
    syncDrawerChrome();
    if (drawerTabsEl) drawerTabsEl.innerHTML = renderTabsHtml(activeId);
    if (drawerBodyEl) {
      drawerBodyEl.innerHTML = renderPerspectiveHtml(found);
      drawerBodyEl.scrollTop = 0;
    }
    const embedTabs = document.getElementById("embed-ai-tabs");
    const embedBody = document.getElementById("embed-ai-body");
    if (embedTabs) embedTabs.innerHTML = renderTabsHtml(activeId);
    if (embedBody) embedBody.innerHTML = renderPerspectiveHtml(found);
  }

  let lastFocus = null;

  function openDrawer(initialAiId) {
    if (initialAiId) selectAi(initialAiId);
    else selectAi(activeId);
    isOpen = true;
    lastFocus = document.activeElement;
    drawer.inert = false;
    drawer.removeAttribute("aria-hidden");
    backdrop.classList.add("open");
    drawer.classList.add("open");
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }
    if (closeDrawerBtn) setTimeout(() => closeDrawerBtn.focus({ preventScroll: true }), 60);
    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.7 } }));
  }

  function closeDrawer() {
    if (!isOpen) return;
    isOpen = false;
    backdrop.classList.remove("open");
    drawer.classList.remove("open");
    drawer.inert = true;
    drawer.setAttribute("aria-hidden", "true");
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }
    if (lastFocus && typeof lastFocus.focus === "function" && document.contains(lastFocus)) {
      lastFocus.focus({ preventScroll: true });
    }
    lastFocus = null;
  }

  selectAi(activeId);

  edgeBtn.addEventListener("click", () => openDrawer());
  backdrop.addEventListener("click", closeDrawer);
  if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", closeDrawer);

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

  const hasCoreEsc = Boolean(window.CxestyCore && typeof window.CxestyCore.registerEsc === "function");
  if (hasCoreEsc) {
    window.CxestyCore.registerEsc("about-drawer", 95, () => isOpen, closeDrawer);
  }

  document.addEventListener("keydown", (e) => {
    if (!isOpen) return;
    if (e.key === "Escape") {
      if (!hasCoreEsc) closeDrawer();
    } else if (!["INPUT", "TEXTAREA"].includes(document.activeElement && document.activeElement.tagName)) {
      if (e.key === "1") selectAi("neon");
      else if (e.key === "2") selectAi("claude");
      else if (e.key === "3") selectAi("deepseek");
    }
  });

  function syncEmbed() {
    const list = getList();
    const found = list.find((p) => p.id === activeId) || list[0];
    const embedTabs = document.getElementById("embed-ai-tabs");
    const embedBody = document.getElementById("embed-ai-body");
    if (embedTabs) embedTabs.innerHTML = renderTabsHtml(found.id);
    if (embedBody) embedBody.innerHTML = renderPerspectiveHtml(found);
  }

  window.addEventListener("cxesty:lang-change", () => {
    selectAi(activeId);
  });

  window.CxestyAboutDrawer = {
    open: openDrawer,
    close: closeDrawer,
    select: selectAi,
    syncEmbed,
    perspectives: PERSPECTIVES_ZH,
  };
})();
