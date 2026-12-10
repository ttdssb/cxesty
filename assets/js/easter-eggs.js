/* ==========================================================================
   CXESTY ON TOP — Secret Easter Eggs Engine (7 Hidden Eggs + Collector)
   Zero external dependencies, PJAX-safe delegated triggers, Web Audio synth
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "cxesty_eggs_v1";
  const EGGS = [
    {
      id: "bsod",
      name: "伪蓝屏 · 0xCAT_MEOW",
      riddle: "首页头像旁边那颗绿色的「ONLINE」状态灯，一直戳它会过载吗？",
      hint: "连续点击首页「ONLINE」绿标 5 次，或在终端敲 bsod",
      cmd: "bsod",
    },
    {
      id: "petcat",
      name: "流浪像素橘猫 (vscode-pets)",
      riddle: "底栏左下角那只颜文字小猫，连续狂撸它几次好像会引来同伴……",
      hint: "2.4 秒内连点左下角状态栏小猫 5 次，或在终端敲 catwalk",
      cmd: "catwalk",
    },
    {
      id: "overdrive",
      name: "轨道超载 · Konami Code",
      riddle: "刻在玩家 DNA 里的上上下下左右左右暗号（手机党可在下方一键触发）",
      hint: "键盘依次按 ↑↑↓↓←→←→BA，或在终端敲 overdrive",
      cmd: "overdrive",
    },
    {
      id: "sleepy",
      name: "深夜「眠る」催睡信号",
      riddle: "首页个人标签里藏着一个日语词，戳它一下会触发深夜彩蛋",
      hint: "点击首页「眠る」蓝色标签（凌晨访问还有隐藏文案）",
      cmd: null,
    },
    {
      id: "shark",
      name: "失重像素鲨鱼 · Blåhaj",
      riddle: "太空舱里那只宜家蓝鲨鱼，就躲在首页代表性格和计划的两个标签后面",
      hint: "点击首页「INTP」或「NOPLAN」标签，或在终端敲 shark",
      cmd: "shark",
    },
    {
      id: "matrix",
      name: "樱花粉数字雨 · DevTools",
      riddle: "按 F12 打开开发者控制台看看站长留的暗号，或让终端下场数字雨",
      hint: "F12 控制台输入 cxestyEgg()，或在终端敲 matrix",
      cmd: "matrix",
    },
    {
      id: "glitch",
      name: "信号错乱 · Glitch Walker",
      riddle: "首页最大的发光标题「CXESTY ON TOP」，狂点它试试看会不会花屏？",
      hint: "连续狂点首页「CXESTY ON TOP」大标题 7 次",
      cmd: null,
    },
  ];

  let unlocked = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) saved.forEach((id) => unlocked.add(id));
  } catch (_) {}

  function saveUnlocked() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(unlocked)));
    } catch (_) {}
  }

  function showEggToast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(window.__eggToastT);
    window.__eggToastT = setTimeout(() => t.classList.remove("show"), 3200);
  }

  // Synthesized 8-bit chiptune chime (zero audio files needed!)
  function playChiptune(notes) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      const ctx = new AC();
      const now = ctx.currentTime;
      notes.forEach(([freq, delay, dur]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.08, now + delay + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      });
      setTimeout(() => ctx.close().catch(() => {}), 1500);
    } catch (_) {}
  }

  // Always-visible status-bar egg radar badge so visitors know easter eggs exist!
  let eggSbBtn = null;
  function ensureEggBadge() {
    if (!eggSbBtn) {
      const rightGroup = document.querySelector(".statusbar .sb-group:last-child");
      if (!rightGroup) return;
      eggSbBtn = document.createElement("button");
      eggSbBtn.id = "sb-eggs";
      eggSbBtn.className = "sb-item sb-egg-radar";
      eggSbBtn.type = "button";
      eggSbBtn.title = "站内藏了 7 个彩蛋与隐藏频道 · 点击打开线索雷达";
      eggSbBtn.addEventListener("click", openTrophyModal);
      rightGroup.prepend(eggSbBtn);
    }
    const allDone = unlocked.size >= EGGS.length;
    eggSbBtn.textContent = allDone ? `✦ ${unlocked.size}/${EGGS.length}` : `🥚 ${unlocked.size}/${EGGS.length}`;
    eggSbBtn.classList.toggle("has-unfound", !allDone);
    // Sync optional homepage hint counter if present
    const countStr = `${unlocked.size}/${EGGS.length}`;
    document.querySelectorAll("[data-egg-count]").forEach((el) => {
      if (el.textContent !== countStr) el.textContent = countStr;
    });
  }

  function unlockEgg(id) {
    const egg = EGGS.find((e) => e.id === id);
    if (!egg) return;
    const isNew = !unlocked.has(id);
    if (isNew) {
      unlocked.add(id);
      saveUnlocked();
      ensureEggBadge();
      if (unlocked.size === EGGS.length) {
        playChiptune([
          [523.25, 0, 0.1],
          [659.25, 0.1, 0.1],
          [783.99, 0.2, 0.1],
          [1046.5, 0.3, 0.35],
        ]);
        if (window.CxestySpace) window.CxestySpace.spawnMeteorShower(12);
        showEggToast(`🏆 全彩蛋达成 (${EGGS.length}/${EGGS.length}) · ORBITAL ARCHITECT！`);
      } else {
        playChiptune([
          [587.33, 0, 0.08],
          [880.0, 0.09, 0.16],
        ]);
        showEggToast(`🥚 解锁隐藏彩蛋 [${unlocked.size}/${EGGS.length}]：${egg.name}`);
      }
    }
  }

  // Trophy & Clue Radar Modal (with Riddle -> Explicit Spoiler toggle + Hidden Channel whispers)
  let trophyModal = null;
  let revealSpoilers = false;

  function renderTrophyModal() {
    if (!trophyModal) return;
    const rows = EGGS.map((e, i) => {
      const done = unlocked.has(e.id);
      const clueText = done
        ? `已解锁 ✦ (${e.hint})`
        : revealSpoilers
        ? `明示触发：${e.hint}`
        : `线索：${e.riddle}`;
      const quickTryBtn =
        !done && revealSpoilers && e.cmd
          ? `<button type="button" class="egg-try-btn" data-egg-try="${e.id}">直接试一下</button>`
          : "";
      return `<li class="egg-trophy-item ${done ? "unlocked" : ""}">
        <div class="egg-trophy-main">
          <strong>${done ? "✓ " + e.name : `#0${i + 1} ??? 未发现彩蛋`}</strong>
          <div class="egg-trophy-clue"><small>${clueText}</small></div>
        </div>
        <div class="egg-trophy-right">
          ${quickTryBtn}
          <span class="egg-status-tag ${done ? "is-done" : ""}">${done ? "DONE" : "LOCK"}</span>
        </div>
      </li>`;
    }).join("");

    trophyModal.innerHTML = `
      <div class="modal-box egg-radar-box">
        <div class="palette-input-wrap" style="justify-content:space-between;">
          <span style="color:var(--pink);font-weight:700;">🥚 空间站彩蛋雷达 (${unlocked.size} / ${EGGS.length})</span>
          <button class="icon-btn" type="button" data-close-egg>关闭 [Esc]</button>
        </div>
        <div class="modal-body">
          <div class="egg-radar-top">
            <p>全站藏了 <strong>7 个互动彩蛋</strong>（首页带微光小点的标签和标题都能戳）。实在找不到，可以点右侧按钮偷看明确攻略：</p>
            <button type="button" class="egg-spoiler-btn${revealSpoilers ? " is-on" : ""}" data-toggle-spoiler>
              ${revealSpoilers ? "🙈 收起明示攻略" : "💡 显示具体触发方式"}
            </button>
          </div>
          <ul class="egg-trophy-list">${rows}</ul>
          <div class="egg-rumor-box">
            <div class="egg-rumor-title">// 深空传闻 · 另外两个特别隐藏开关</div>
            <div class="egg-rumor-row">
              <span>🌸 <strong>小鞠知花隐藏壁纸</strong>：右上角主题切到第 3 档，或在首页终端输入 <code>komari</code></span>
            </div>
            <div class="egg-rumor-row">
              <span>🌑 <strong>CH-00 // 独立隐藏菜单「阴暗的我」</strong>：试着在右下角 <code>UTC+8</code> 时钟上连点 <strong>3</strong> 下，或者展开右侧 <code>ABOUT ME</code> 翻到最底部的 <code>// 背面</code>……</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function openTrophyModal() {
    if (!trophyModal) {
      trophyModal = document.createElement("div");
      trophyModal.className = "modal-backdrop";
      trophyModal.setAttribute("role", "dialog");
      trophyModal.setAttribute("aria-modal", "true");
      trophyModal.setAttribute("aria-label", "空间站彩蛋雷达与线索");
      trophyModal.addEventListener("click", (e) => {
        const t = e.target;
        if (t === trophyModal || (t.closest && t.closest("[data-close-egg]"))) {
          trophyModal.classList.remove("open");
          return;
        }
        if (t.closest && t.closest("[data-toggle-spoiler]")) {
          revealSpoilers = !revealSpoilers;
          renderTrophyModal();
          return;
        }
        const tryBtn = t.closest && t.closest("[data-egg-try]");
        if (tryBtn) {
          const id = tryBtn.getAttribute("data-egg-try");
          trophyModal.classList.remove("open");
          if (id === "bsod") triggerBsod();
          else if (id === "petcat") spawnWalkingCat();
          else if (id === "overdrive") triggerOverdrive();
          else if (id === "shark") spawnBlahaj();
          else if (id === "matrix") triggerMatrix();
        }
      });
      document.body.appendChild(trophyModal);
    }
    renderTrophyModal();
    trophyModal.classList.add("open");
  }

  /* ------------------------------------------------------------------------
     EGG #1: Catppuccin Fake BSOD (ScreenFetch Wallpaper Engine homage)
     ------------------------------------------------------------------------ */
  function triggerBsod() {
    if (document.querySelector(".egg-bsod")) return;
    unlockEgg("bsod");
    const overlay = document.createElement("div");
    overlay.className = "egg-bsod";
    let pct = 0;
    overlay.innerHTML = `
      <div class="egg-bsod-inner">
        <div class="egg-bsod-face">:(</div>
        <h2>CXESTY 轨道空间站遇到了一点小问题，需要补充猫薄荷。</h2>
        <p>我们正在收集你的脑内过载转储信息，然后就可以假装什么都没发生继续摸鱼。</p>
        <p id="bsod-pct" style="color:var(--pink);font-weight:700;">0% 完成</p>
        <div class="egg-bsod-code">STOP CODE: INTP_OVERTHINKING_AT_3AM // 0xCAT_MEOW</div>
        <p style="font-size:12.5px;color:var(--overlay2);">致敬 Wallpaper Engine ScreenFetch 1% 蓝屏彩蛋 · 点击任意处或按任意键重启空间站</p>
      </div>
    `;
    document.body.appendChild(overlay);

    const pctEl = overlay.querySelector("#bsod-pct");
    const timer = setInterval(() => {
      pct = Math.min(100, pct + Math.floor(Math.random() * 19 + 8));
      if (pctEl) pctEl.textContent = `${pct}% 完成${pct === 100 ? "（好了别装了点一下回去吧）" : ""}`;
      if (pct >= 100) clearInterval(timer);
    }, 260);

    function dismiss() {
      clearInterval(timer);
      overlay.remove();
      document.removeEventListener("keydown", dismiss);
      if (window.CxestySpace) window.CxestySpace.spawnMeteorShower(4);
    }
    overlay.addEventListener("click", dismiss);
    setTimeout(() => document.addEventListener("keydown", dismiss), 150);
  }

  /* ------------------------------------------------------------------------
     EGG #2: Walking Pixel Orange Cat on Status Bar (vscode-pets homage!)
     ------------------------------------------------------------------------ */
  let petCatWrap = null;
  function spawnWalkingCat() {
    unlockEgg("petcat");
    if (petCatWrap) {
      sayCat("喵~ 我一直都在状态栏溜达呢 ♥");
      return;
    }

    petCatWrap = document.createElement("div");
    petCatWrap.className = "egg-pet-cat";
    petCatWrap.title = "点我陪小橘猫玩~";
    const c = document.createElement("canvas");
    c.width = 48;
    c.height = 36;
    petCatWrap.appendChild(c);
    document.body.appendChild(petCatWrap);

    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;

    // 16x12 pixel orange cat sprite (2 walking frames)
    const PAL = { O: "#f5a97f", L: "#f9d6b5", D: "#a65e38", E: "#181926", P: "#f5c2e7" };
    const FRAME_A = [
      "..O....O........",
      ".OOO..OOO.......",
      ".OEOOOEOO....O..",
      ".OOOPOOOO.....O.",
      "..OOOOOO.....OO.",
      "..OOOOOOOOOOOO..",
      ".OOOOOOOOOOOO...",
      ".OOLLLLLLOOOO...",
      "..OOOOOOOOOO....",
      "..OO..OO..OO....",
      "..DD......DD....",
      "................",
    ];
    const FRAME_B = [
      "..O....O........",
      ".OOO..OOO.......",
      ".OEOOOEOO.....O.",
      ".OOOPOOOO....O..",
      "..OOOOOO.....OO.",
      "..OOOOOOOOOOOO..",
      ".OOOOOOOOOOOO...",
      ".OOLLLLLLOOOO...",
      "..OOOOOOOOOO....",
      "...OO....OO.....",
      "...DD....DD.....",
      "................",
    ];

    let x = 80;
    let dir = 1;
    let tick = 0;
    let pauseTimer = 0;

    function drawCat(frame, flip) {
      g.clearRect(0, 0, c.width, c.height);
      const scale = 3;
      for (let r = 0; r < frame.length; r++) {
        for (let col = 0; col < frame[r].length; col++) {
          const ch = frame[r][col];
          if (ch === ".") continue;
          g.fillStyle = PAL[ch];
          const dc = flip ? frame[r].length - 1 - col : col;
          g.fillRect(dc * scale, r * scale, scale, scale);
        }
      }
    }

    function step() {
      if (!document.body.contains(petCatWrap)) return;
      requestAnimationFrame(step);
      if (document.hidden) return;
      tick++;
      if (pauseTimer > 0) {
        pauseTimer--;
        drawCat(FRAME_A, dir > 0);
        return;
      }
      x += dir * 0.75;
      const maxX = Math.max(120, window.innerWidth - 70);
      if (x > maxX) { dir = -1; pauseTimer = 45; }
      if (x < 24) { dir = 1; pauseTimer = 45; }
      if (Math.random() < 0.003) pauseTimer = 70;
      petCatWrap.style.left = Math.round(x) + "px";
      drawCat(Math.floor(tick / 14) % 2 === 0 ? FRAME_A : FRAME_B, dir > 0);
    }

    const QUIPS = [
      "喵~ (vscode-pets 橘猫已就位)",
      "NOPLAN 就是最好的计划 ✦",
      "写代码辛苦了，歇一会~",
      "点星空可以放流星哦！",
      "这首黑胶真带感 ♫",
      "呼噜呼噜 ♥",
    ];
    petCatWrap.addEventListener("click", (e) => {
      e.stopPropagation();
      dir = -dir;
      const vinylPlaying = window.CxestyVinyl && window.CxestyVinyl.isPlaying();
      sayCat(vinylPlaying && Math.random() < 0.45 ? "♫ 跟着 Odiokasetto 摇摆~" : QUIPS[Math.floor(Math.random() * QUIPS.length)]);
      window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.9 } }));
    });

    sayCat("喵！大橘溜进状态栏了 ♥");
    requestAnimationFrame(step);
  }

  function sayCat(text) {
    if (!petCatWrap) return;
    const old = petCatWrap.querySelector(".egg-speech");
    if (old) old.remove();
    const b = document.createElement("div");
    b.className = "egg-speech";
    b.textContent = text;
    petCatWrap.appendChild(b);
    setTimeout(() => b.remove(), 2800);
  }

  /* ------------------------------------------------------------------------
     EGG #3: Konami Code Overdrive (↑↑↓↓←→←→BA)
     ------------------------------------------------------------------------ */
  function triggerOverdrive() {
    unlockEgg("overdrive");
    document.documentElement.classList.add("egg-overdrive");
    playChiptune([
      [440, 0, 0.08],
      [554.37, 0.08, 0.08],
      [659.25, 0.16, 0.08],
      [880, 0.24, 0.24],
    ]);
    if (window.CxestySpace) window.CxestySpace.spawnMeteorShower(16);
    showEggToast("⚡ KONAMI OVERDRIVE ACTIVATED · 轨道流星雨超载 10 秒！");
    setTimeout(() => {
      document.documentElement.classList.remove("egg-overdrive");
    }, 10000);
  }

  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let konamiIdx = 0;
  document.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA"].includes(document.activeElement && document.activeElement.tagName)) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === KONAMI[konamiIdx]) {
      konamiIdx++;
      if (konamiIdx === KONAMI.length) {
        konamiIdx = 0;
        triggerOverdrive();
      }
    } else {
      konamiIdx = k === KONAMI[0] ? 1 : 0;
    }
  });

  /* ------------------------------------------------------------------------
     EGG #4: Late-Night 「眠る」 Sleepy Mode
     ------------------------------------------------------------------------ */
  function triggerSleepy() {
    unlockEgg("sleepy");
    const old = document.querySelector(".egg-sleep-banner");
    if (old) old.remove();
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const bj = new Date(utcMs + 8 * 3600000);
    const hr = bj.getHours();
    const msg =
      hr >= 0 && hr < 6
        ? `🌙 北京时间已经凌晨 ${String(hr).padStart(2, "0")}:${String(bj.getMinutes()).padStart(2, "0")} 了，深夜想出来的东西容易偏暗，听完这首就去眠る吧~`
        : "🌙 眠る模式启动：哪怕是白天，也允许自己发会儿呆、充一会儿电 zZz";

    const banner = document.createElement("div");
    banner.className = "egg-sleep-banner";
    banner.textContent = msg;
    document.body.appendChild(banner);
    setTimeout(() => banner.remove(), 5500);
  }

  /* ------------------------------------------------------------------------
     EGG #5: Zero-G Swimming Pixel Blåhaj Shark (Space Cabin Plushie homage!)
     ------------------------------------------------------------------------ */
  function spawnBlahaj() {
    unlockEgg("shark");
    const wrap = document.createElement("div");
    wrap.className = "egg-shark";
    const c = document.createElement("canvas");
    c.width = 76;
    c.height = 36;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;

    const SHARK_PAL = { B: "#8aadf4", D: "#5b76b8", W: "#eef2ff", E: "#181926", P: "#f5c2e7" };
    const SPRITE = [
      "........BB.........",
      ".......BBBB........",
      "......BBBBBB.......",
      "..BBBBBBBBBBBBBB...",
      ".BBBBBBBBBBBBBBBB..",
      "BBBBBBEBBBBBBBBBB.B",
      "BBBBBBBBBBBBBBBBBBB",
      ".WWPWWWWWWWWBBBBBB.",
      "...WWWWWWWWWW..BB..",
    ];
    for (let r = 0; r < SPRITE.length; r++) {
      for (let col = 0; col < SPRITE[r].length; col++) {
        const ch = SPRITE[r][col];
        if (ch === ".") continue;
        g.fillStyle = SHARK_PAL[ch];
        g.fillRect(col * 4, r * 4, 4, 4);
      }
    }

    const QUOTES = [
      "Blåhaj 路过：理智想早睡，脑子凌晨三点在拆拉康",
      "Blåhaj：NOPLAN 就是最顶级的 PLAN",
      "Blåhaj：先做一个能跑起来的原型再说！",
      "Blåhaj：抱紧鲨鱼，宇宙再大也不怕 🦈",
    ];
    const q = document.createElement("div");
    q.className = "egg-shark-quote";
    q.textContent = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    wrap.appendChild(q);
    wrap.appendChild(c);
    document.body.appendChild(wrap);

    const startY = Math.max(110, Math.min(window.innerHeight - 160, window.innerHeight * (0.28 + Math.random() * 0.35)));
    let sx = window.innerWidth + 80;
    let t = 0;
    function swim() {
      sx -= 2.4;
      t += 0.07;
      wrap.style.left = Math.round(sx) + "px";
      wrap.style.top = Math.round(startY + Math.sin(t) * 14) + "px";
      if (sx < -320) {
        wrap.remove();
        return;
      }
      requestAnimationFrame(swim);
    }
    requestAnimationFrame(swim);
  }

  /* ------------------------------------------------------------------------
     EGG #6: Catppuccin Sakura-Pink & Teal Matrix Rain + Console Secret
     ------------------------------------------------------------------------ */
  function triggerMatrix() {
    unlockEgg("matrix");
    const old = document.querySelector(".egg-matrix-canvas");
    if (old) old.remove();
    const mc = document.createElement("canvas");
    mc.className = "egg-matrix-canvas";
    mc.width = window.innerWidth;
    mc.height = window.innerHeight;
    document.body.appendChild(mc);
    const mctx = mc.getContext("2d");

    const chars = "アイウエオカキクケコCXESTY01喵眠るNOPLANINTP✦♥";
    const fontSize = 15;
    const cols = Math.ceil(mc.width / fontSize);
    const drops = Array.from({ length: cols }, () => Math.floor(Math.random() * -20));
    const start = performance.now();

    function drawMatrix(now) {
      if (now - start > 7500) {
        mc.style.opacity = "0";
        setTimeout(() => mc.remove(), 650);
        return;
      }
      mctx.fillStyle = "rgba(19, 20, 32, 0.14)";
      mctx.fillRect(0, 0, mc.width, mc.height);
      mctx.font = `700 ${fontSize}px monospace`;
      for (let i = 0; i < drops.length; i++) {
        const ch = chars[Math.floor(Math.random() * chars.length)];
        mctx.fillStyle = i % 3 === 0 ? "#f5c2e7" : i % 3 === 1 ? "#8bd5ca" : "#c6a0f6";
        mctx.fillText(ch, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > mc.height && Math.random() > 0.965) drops[i] = 0;
        drops[i]++;
      }
      requestAnimationFrame(drawMatrix);
    }
    requestAnimationFrame(drawMatrix);
    showEggToast("🌸 CATPPUCCIN MATRIX RAIN // 7.5s");
  }

  /* ------------------------------------------------------------------------
     EGG #7: Glitch Burst (Click "CXESTY ON TOP" title 7 times!)
     ------------------------------------------------------------------------ */
  function triggerGlitchBurst() {
    unlockEgg("glitch");
    document.documentElement.classList.add("egg-glitch");
    showEggToast("This page can't load // Search Search Search // JUST KIDDING · CXESTY ON TOP ✦");
    setTimeout(() => document.documentElement.classList.remove("egg-glitch"), 600);
  }

  /* ------------------------------------------------------------------------
     Delegated Click Listeners (100% PJAX-compatible across page switches!)
     ------------------------------------------------------------------------ */
  let titleClicks = 0, titleTimer = null;
  let onlineClicks = 0, onlineTimer = null;
  let kittyStreak = 0, kittyTimer = null;

  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!t || !t.closest) return;

    // Direct trigger for Egg Radar modal ([data-open-eggs])
    if (t.closest("[data-open-eggs]")) {
      openTrophyModal();
      return;
    }

    // 7 clicks on hero title -> Glitch Burst
    if (t.closest(".hero-title")) {
      titleClicks++;
      clearTimeout(titleTimer);
      titleTimer = setTimeout(() => (titleClicks = 0), 2500);
      if (titleClicks === 3) showEggToast("📡 标题信号开始抖动了… (3/7)");
      else if (titleClicks === 5) showEggToast("⚠ 屏幕快撑不住了，再狂点 2 下！");
      if (titleClicks >= 7) {
        titleClicks = 0;
        triggerGlitchBurst();
      }
      return;
    }

    // 5 clicks on ONLINE badge -> Fake Catppuccin BSOD
    if (t.closest(".online-badge")) {
      onlineClicks++;
      clearTimeout(onlineTimer);
      onlineTimer = setTimeout(() => (onlineClicks = 0), 2500);
      if (onlineClicks === 2) showEggToast("💡 状态灯闪了一下… (2/5)");
      else if (onlineClicks === 4) showEggToast("⚠ 状态灯快过载了，再戳 1 下！");
      if (onlineClicks >= 5) {
        onlineClicks = 0;
        triggerBsod();
      }
      return;
    }

    // Pixel tags: 眠る / INTP / NOPLAN
    const ptag = t.closest(".pixel-tag");
    if (ptag) {
      const txt = (ptag.textContent || "").trim();
      if (txt === "眠る") {
        triggerSleepy();
      } else if (txt === "INTP" || txt === "NOPLAN") {
        spawnBlahaj();
      }
      return;
    }

    // Rapid 5 pets on status-bar kitty -> Summon walking orange cat!
    if (t.closest("#sb-kitty")) {
      kittyStreak++;
      clearTimeout(kittyTimer);
      kittyTimer = setTimeout(() => (kittyStreak = 0), 2600);
      if (kittyStreak === 3 && !petCatWrap) {
        showEggToast("🐾 状态栏后面好像有大橘在探头… 再连撸 2 下！");
      }
      if (kittyStreak >= 5 && !petCatWrap) {
        kittyStreak = 0;
        spawnWalkingCat();
      }
    }
  });

  // Mark secret clickable elements softly so observant visitors notice interactive clues
  function decorateTags() {
    document.querySelectorAll(".pixel-tag").forEach((el) => {
      const txt = (el.textContent || "").trim();
      if (txt === "眠る" || txt === "INTP" || txt === "NOPLAN") {
        el.classList.add("clickable-egg");
        if (!el.title) el.title = "✦ 这里好像藏着什么，点一下试试？";
      }
    });
    const online = document.querySelector(".online-badge");
    if (online && !online.classList.contains("egg-hintable")) {
      online.classList.add("egg-hintable");
      online.title = "系统运行正常… 千万别连戳它";
    }
    const heroTitle = document.querySelector(".hero-title");
    if (heroTitle && !heroTitle.classList.contains("egg-hintable")) {
      heroTitle.classList.add("egg-hintable");
      heroTitle.title = "多戳几下试试？";
    }
    const countStr = `${unlocked.size}/${EGGS.length}`;
    document.querySelectorAll("[data-egg-count]").forEach((el) => {
      if (el.textContent !== countStr) el.textContent = countStr;
    });
  }
  decorateTags();
  const obs = new MutationObserver(decorateTags);
  obs.observe(document.body, { childList: true, subtree: true });

  // Esc closes trophy modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && trophyModal && trophyModal.classList.contains("open")) {
      trophyModal.classList.remove("open");
    }
  });

  // DevTools Console Secret Greeting
  try {
    console.log(
      "%c   /\\_/\\    CXESTY ON TOP · ORBITAL STATION\n  ( o.o )   Catppuccin Macchiato × Space Cabin\n   > ^ <    既然打开了 F12，试试运行 cxestyEgg() 吧 ✦",
      "color:#f5c2e7;background:#1e2030;padding:10px 16px;border-radius:8px;font-family:monospace;font-size:13px;line-height:1.5;border:1px solid #c6a0f6;"
    );
  } catch (_) {}

  window.cxestyEgg = () => {
    triggerMatrix();
    return "🌸 彩蛋 #6 已触发！全站一共藏了 7 个彩蛋，去探索吧~";
  };

  window.CxestyEggs = {
    bsod: triggerBsod,
    catwalk: spawnWalkingCat,
    overdrive: triggerOverdrive,
    sleepy: triggerSleepy,
    shark: spawnBlahaj,
    matrix: triggerMatrix,
    glitch: triggerGlitchBurst,
    trophies: openTrophyModal,
  };

  ensureEggBadge();
})();
