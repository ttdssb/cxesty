/* ==========================================================================
   CXESTY ON TOP — Secret Easter Eggs Engine (7 Hidden Eggs + Collector)
   Zero external dependencies, PJAX-safe delegated triggers, Web Audio synth
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "cxesty_eggs_v1";
  const isEn = () => Boolean(window.CxestyI18n && window.CxestyI18n.isEn());
  const t = (zh, en) => (isEn() ? en : zh);

  const EGGS = [
    {
      id: "bsod",
      name: { zh: "伪蓝屏 · 0xCAT_MEOW", en: "Fake BSOD · 0xCAT_MEOW" },
      riddle: {
        zh: "首页头像旁边那颗绿色的「ONLINE」状态灯，一直戳它会过载吗？",
        en: 'What happens if you keep poking the green "ONLINE" badge beside the avatar?',
      },
      hint: {
        zh: "连续点击首页「ONLINE」绿标 5 次，或在终端敲 bsod",
        en: 'Click the "ONLINE" badge 5 times, or type bsod in the terminal',
      },
      cmd: "bsod",
    },
    {
      id: "petcat",
      name: { zh: "流浪像素橘猫 (vscode-pets)", en: "Pixel Orange Cat (vscode-pets)" },
      riddle: {
        zh: "底栏左下角那只颜文字小猫，连续狂撸它几次好像会引来同伴……",
        en: "Rapidly petting the kaomoji kitty on the bottom status bar might summon a friend…",
      },
      hint: {
        zh: "2.4 秒内连点左下角状态栏小猫 5 次，或在终端敲 catwalk",
        en: "Tap the status-bar kitty 5 times quickly, or type catwalk in the terminal",
      },
      cmd: "catwalk",
    },
    {
      id: "overdrive",
      name: { zh: "轨道超载 · Konami Code", en: "Orbital Overdrive · Konami Code" },
      riddle: {
        zh: "刻在玩家 DNA 里的上上下下左右左右暗号（手机党可在下方一键触发）",
        en: "The classic gamer secret code in your muscle memory (mobile users can tap Try Now below)",
      },
      hint: {
        zh: "键盘依次按 ↑↑↓↓←→←→BA，或在终端敲 overdrive",
        en: "Press ↑↑↓↓←→←→BA on keyboard, or type overdrive in the terminal",
      },
      cmd: "overdrive",
    },
    {
      id: "sleepy",
      name: { zh: "深夜「眠る」催睡信号", en: 'Late-Night "眠る" Sleepy Signal' },
      riddle: {
        zh: "首页个人标签里藏着一个日语词，戳它一下会触发深夜彩蛋",
        en: 'One Japanese word sits among the homepage tags—tap it for a sleepy easter egg',
      },
      hint: {
        zh: "点击首页「眠る」蓝色标签（凌晨访问还有隐藏文案）",
        en: 'Click the blue "眠る" tag on the homepage (extra message after midnight)',
      },
      cmd: null,
    },
    {
      id: "shark",
      name: { zh: "失重像素鲨鱼 · Blåhaj", en: "Zero-G Pixel Shark · Blåhaj" },
      riddle: {
        zh: "太空舱里那只宜家蓝鲨鱼，就躲在首页代表性格和计划的两个标签后面",
        en: "A plush blue shark from the space cabin hides behind the personality & plan tags",
      },
      hint: {
        zh: "点击首页「INTP」或「NOPLAN」标签，或在终端敲 shark",
        en: 'Click the "INTP" or "NOPLAN" tag, or type shark in the terminal',
      },
      cmd: "shark",
    },
    {
      id: "matrix",
      name: { zh: "樱花粉数字雨 · DevTools", en: "Sakura Matrix Rain · DevTools" },
      riddle: {
        zh: "按 F12 打开开发者控制台看看站长留的暗号，或让终端下场数字雨",
        en: "Peek inside the F12 DevTools console for a secret command, or summon rain in the shell",
      },
      hint: {
        zh: "F12 控制台输入 cxestyEgg()，或在终端敲 matrix",
        en: "Run cxestyEgg() in F12 DevTools, or type matrix in the terminal",
      },
      cmd: "matrix",
    },
    {
      id: "glitch",
      name: { zh: "信号错乱 · Glitch Walker", en: "Signal Glitch · Glitch Walker" },
      riddle: {
        zh: "首页最大的发光标题「CXESTY ON TOP」，狂点它试试看会不会花屏？",
        en: 'Keep tapping the giant glowing "CXESTY ON TOP" hero title—will the screen glitch?',
      },
      hint: {
        zh: "连续狂点首页「CXESTY ON TOP」大标题 7 次",
        en: 'Click the "CXESTY ON TOP" hero title 7 times rapidly',
      },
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

  // Synthesized 8-bit chiptune chime (zero audio files needed, auto-suspends cleanly!)
  let eggAudioCtx = null;
  let eggAudioGen = 0;

  function playChiptune(notes) {
    try {
      const shared = Boolean(window.CxestyCore && typeof window.CxestyCore.getAudioCtx === "function");
      let ctx = null;
      if (shared) {
        ctx = window.CxestyCore.getAudioCtx();
      } else {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!eggAudioCtx) eggAudioCtx = new AC();
        ctx = eggAudioCtx;
      }
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      const now = ctx.currentTime;
      let maxEnd = 0;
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
        if (delay + dur > maxEnd) maxEnd = delay + dur;
      });

      const gen = ++eggAudioGen;
      setTimeout(() => {
        if (gen !== eggAudioGen) return;
        if (shared && typeof window.CxestyCore.suspendAudio === "function") {
          window.CxestyCore.suspendAudio();
        } else if (eggAudioCtx && eggAudioCtx.state === "running") {
          eggAudioCtx.suspend().catch(() => {});
        }
      }, Math.ceil((maxEnd + 0.14) * 1000));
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
    eggSbBtn.title = t("站内藏了 7 个彩蛋与隐藏频道 · 点击打开线索雷达", "7 hidden eggs & secret channels · Click to open Egg Radar");
    eggSbBtn.classList.toggle("has-unfound", !allDone);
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
      syncPage();
      const lang = isEn() ? "en" : "zh";
      if (unlocked.size === EGGS.length) {
        playChiptune([
          [523.25, 0, 0.1],
          [659.25, 0.1, 0.1],
          [783.99, 0.2, 0.1],
          [1046.5, 0.3, 0.35],
        ]);
        if (window.CxestySpace) window.CxestySpace.spawnMeteorShower(12);
        showEggToast(
          t(
            `🏆 全彩蛋达成 (${EGGS.length}/${EGGS.length}) · ORBITAL ARCHITECT！`,
            `🏆 All Eggs Unlocked (${EGGS.length}/${EGGS.length}) · ORBITAL ARCHITECT!`
          )
        );
      } else {
        playChiptune([
          [587.33, 0, 0.08],
          [880.0, 0.09, 0.16],
        ]);
        showEggToast(
          t(
            `🥚 解锁隐藏彩蛋 [${unlocked.size}/${EGGS.length}]：${egg.name.zh}`,
            `🥚 Egg Unlocked [${unlocked.size}/${EGGS.length}]: ${egg.name[lang]}`
          )
        );
      }
    }
  }

  // Trophy & Clue Radar Modal (with Riddle -> Explicit Spoiler toggle + Hidden Channel whispers)
  let trophyModal = null;
  let trophyPrevFocus = null;
  let revealSpoilers = false;

  function renderTrophyModal() {
    if (!trophyModal) return;
    const lang = isEn() ? "en" : "zh";
    const rows = EGGS.map((e, i) => {
      const done = unlocked.has(e.id);
      const clueText = done
        ? `${t("已解锁 ✦", "Unlocked ✦")} (${e.hint[lang]})`
        : revealSpoilers
        ? `${t("明示触发：", "Exact trigger: ")}${e.hint[lang]}`
        : `${t("线索：", "Clue: ")}${e.riddle[lang]}`;
      const quickTryBtn =
        !done && revealSpoilers && e.cmd
          ? `<button type="button" class="egg-try-btn" data-egg-try="${e.id}">${t("直接试一下", "Try Now")}</button>`
          : "";
      return `<li class="egg-trophy-item ${done ? "unlocked" : ""}">
        <div class="egg-trophy-main">
          <strong>${done ? "✓ " + e.name[lang] : `#0${i + 1} ??? ${t("未发现彩蛋", "Undiscovered Egg")}`}</strong>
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
          <span style="color:var(--pink);font-weight:700;">🥚 ${t("空间站彩蛋雷达", "Orbital Egg Radar")} (${unlocked.size} / ${EGGS.length})</span>
          <button class="icon-btn" type="button" data-close-egg>${t("关闭 [Esc]", "Close [Esc]")}</button>
        </div>
        <div class="modal-body">
          <div class="egg-radar-top">
            <p>${t(
              "全站藏了 <strong>7 个互动彩蛋</strong>（首页带微光小点的标签和标题都能戳）。实在找不到，可以点右侧按钮偷看明确攻略：",
              "There are <strong>7 interactive eggs</strong> hidden across the station (look for glowing micro-dots on tags). Stuck? Reveal exact triggers:"
            )}</p>
            <button type="button" class="egg-spoiler-btn${revealSpoilers ? " is-on" : ""}" data-toggle-spoiler>
              ${revealSpoilers ? t("🙈 收起明示攻略", "🙈 Hide Spoilers") : t("💡 显示具体触发方式", "💡 Show Exact Triggers")}
            </button>
          </div>
          <ul class="egg-trophy-list">${rows}</ul>
          <div class="egg-pass-box">
            <div class="egg-pass-head">
              <div>
                <strong>🎫 ${t("ORBITAL PASS · 空间站登舱纪念卡", "ORBITAL PASS · BOARDING CARD")}</strong>
                <div class="egg-pass-sub">${
                  unlocked.size >= EGGS.length
                    ? t("🏆 7/7 全成就达成！已解锁金色 ARCHITECT 通行证与限定白昼主题", "🏆 7/7 COMPLETE! Gold ARCHITECT Pass & Latte Theme unlocked")
                    : t(`当前进度 ${unlocked.size}/${EGGS.length} · 集齐 7/7 升级为金色 ARCHITECT 认证`, `Progress ${unlocked.size}/${EGGS.length} · Reach 7/7 to upgrade to Gold ARCHITECT`)
                }</div>
              </div>
              <button type="button" class="egg-try-btn" data-egg-latte>☀️ ${t("体验 Latte 白昼主题", "Try Latte Theme")}</button>
            </div>
            <div class="egg-pass-form">
              <input id="egg-pass-name" class="egg-pass-input" type="text" maxlength="20" placeholder="${t("输入你的登舱代号 / 昵称...", "Enter your callsign / name...")}" value="${escapeAttr(getSavedPassName())}">
              <button type="button" class="egg-spoiler-btn" data-pass-download>⬇ ${t("下载 PNG 纪念卡", "Download PNG")}</button>
            </div>
            <canvas id="egg-pass-canvas" width="900" height="520" aria-label="Orbital Pass Preview"></canvas>
          </div>
          <div class="egg-rumor-box">
            <div class="egg-rumor-title">${t("// 深空传闻 · 另外两个特别隐藏开关", "// DEEP-SPACE RUMORS · 2 EXTRA SECRET MODES")}</div>
            <div class="egg-rumor-row">
              <span>${t(
                "🌸 <strong>小鞠知花隐藏壁纸</strong>：右上角主题切到第 4 档，或在首页终端输入 <code>komari</code>",
                "🌸 <strong>Komari Secret Wallpaper</strong>: Cycle the top-right theme button to mode 4, or type <code>komari</code> in the shell"
              )}</span>
            </div>
            <div class="egg-rumor-row">
              <span>${t(
                "🌑 <strong>CH-00 // 独立隐藏菜单「阴暗的我」</strong>：试着在右下角 <code>UTC+8</code> 时钟上连点 <strong>3</strong> 下，或者展开右侧 <code>ABOUT ME</code> 翻到最底部的 <code>// 背面</code>……",
                "🌑 <strong>CH-00 // Hidden B-Side Menu \"The Shadow Self\"</strong>: Triple-click the bottom-right <code>UTC+8</code> clock, or open the right <code>ABOUT ME</code> drawer and click <code>// B-Side</code> at the bottom…"
              )}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function escapeAttr(s) {
    return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function getSavedPassName() {
    try {
      return localStorage.getItem("cxesty_pass_name") || localStorage.getItem("cxesty_gb_nick") || "STAR TRAVELER";
    } catch (_) {
      return "STAR TRAVELER";
    }
  }

  function drawOrbitalPass(callsign) {
    const c = document.getElementById("egg-pass-canvas");
    if (!c) return;
    const g = c.getContext("2d");
    const W = c.width;
    const H = c.height;
    const master = unlocked.size >= EGGS.length;
    const rank = master ? "ORBITAL ARCHITECT · 7/7" : unlocked.size >= 3 ? `STAR EXPLORER · ${unlocked.size}/7` : `CABIN VISITOR · ${unlocked.size}/7`;
    const accent = master ? "#eed49f" : "#f5c2e7";
    const accent2 = master ? "#f5a97f" : "#c6a0f6";

    // Card background
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#181926");
    bg.addColorStop(0.55, "#24273a");
    bg.addColorStop(1, "#1a1c2e");
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    // Subtle cosmic glow
    const rad = g.createRadialGradient(W * 0.82, H * 0.22, 10, W * 0.82, H * 0.22, 340);
    rad.addColorStop(0, master ? "rgba(238, 212, 159, 0.26)" : "rgba(245, 194, 231, 0.22)");
    rad.addColorStop(1, "rgba(24, 25, 38, 0)");
    g.fillStyle = rad;
    g.fillRect(0, 0, W, H);

    // Decorative pixel stars
    for (let i = 0; i < 42; i++) {
      const sx = (i * 197 + 43) % (W - 40) + 20;
      const sy = (i * 113 + 29) % (H - 40) + 20;
      g.fillStyle = i % 3 === 0 ? accent : "rgba(202, 211, 245, 0.35)";
      g.fillRect(sx, sy, i % 5 === 0 ? 4 : 2, i % 5 === 0 ? 4 : 2);
    }

    // Double outer border
    g.strokeStyle = accent;
    g.lineWidth = 4;
    g.strokeRect(18, 18, W - 36, H - 36);
    g.strokeStyle = "rgba(183, 189, 248, 0.22)";
    g.lineWidth = 1.5;
    g.strokeRect(30, 30, W - 60, H - 60);

    // Top bar
    g.fillStyle = accent;
    g.font = "700 18px Consolas, monospace";
    g.fillText("✦ CXESTY ON TOP // ORBITAL BOARDING PASS", 56, 78);
    g.fillStyle = "#8bd5ca";
    g.textAlign = "right";
    g.fillText(master ? "TIER: GOLD MASTER" : "GATE: SPACE CABIN", W - 56, 78);
    g.textAlign = "left";

    // Horizontal divider
    g.strokeStyle = "rgba(183, 189, 248, 0.2)";
    g.beginPath();
    g.moveTo(56, 102);
    g.lineTo(W - 56, 102);
    g.stroke();

    // Passenger callsign
    g.fillStyle = "#a5adcb";
    g.font = "600 15px Consolas, monospace";
    g.fillText("PASSENGER CALLSIGN", 56, 152);
    g.fillStyle = "#ffffff";
    g.font = "800 46px 'Microsoft YaHei UI', system-ui, sans-serif";
    g.fillText((callsign || "STAR TRAVELER").slice(0, 20), 56, 208, 540);

    // Rank pill
    g.fillStyle = master ? "rgba(238, 212, 159, 0.16)" : "rgba(245, 194, 231, 0.16)";
    g.fillRect(56, 236, 360, 44);
    g.strokeStyle = accent;
    g.lineWidth = 2;
    g.strokeRect(56, 236, 360, 44);
    g.fillStyle = accent;
    g.font = "700 20px Consolas, monospace";
    g.fillText(rank, 74, 265);

    // New Year Fireworks Voyager stamp cleanly beside Rank pill (x:432..614, y:236..280)
    // Clear of Rank pill (..416), ASCII Kitty (635..), ★ ARCADE ACE (y:314..368), slots & barcode
    const nyVoyager =
      (window.CxestyFestivals && window.CxestyFestivals.isNyVoyager && window.CxestyFestivals.isNyVoyager()) ||
      (() => {
        try {
          return localStorage.getItem("cxesty_ny_voyager") === "1";
        } catch (_) {
          return false;
        }
      })();
    if (nyVoyager) {
      let nyYr = "2027";
      try {
        nyYr = localStorage.getItem("cxesty_ny_voyager_year") || "2027";
      } catch (_) {}
      const vx = 432;
      const vy = 236;
      const vw = 182;
      const vh = 44;
      g.save();
      g.fillStyle = "rgba(198, 160, 246, 0.16)";
      g.fillRect(vx, vy, vw, vh);
      g.strokeStyle = "#f5c2e7";
      g.lineWidth = 2;
      g.strokeRect(vx, vy, vw, vh);
      g.strokeStyle = "rgba(238, 212, 159, 0.42)";
      g.lineWidth = 1;
      g.strokeRect(vx + 3, vy + 3, vw - 6, vh - 6);
      // 4px pixel celebration corners
      g.fillStyle = "#eed49f";
      g.fillRect(vx - 2, vy - 2, 4, 4);
      g.fillRect(vx + vw - 2, vy - 2, 4, 4);
      g.fillRect(vx - 2, vy + vh - 2, 4, 4);
      g.fillRect(vx + vw - 2, vy + vh - 2, 4, 4);
      g.textAlign = "center";
      g.fillStyle = "#eed49f";
      g.font = "800 14px Consolas, monospace";
      g.fillText(`🎆 ${nyYr} VOYAGER`, vx + vw / 2, vy + 20, vw - 14);
      g.fillStyle = "#f5c2e7";
      g.font = "700 10px Consolas, monospace";
      g.fillText("NEW YEAR FIREWORKS", vx + vw / 2, vy + 35, vw - 14);
      g.restore();
    }

    // ASCII Kitty seal on right
    g.fillStyle = accent2;
    g.font = "700 26px Consolas, monospace";
    g.fillText("  /\\_/\\  ", W - 260, 175);
    g.fillText(" ( o.o ) ", W - 260, 210);
    g.fillText("  > ^ <  ", W - 260, 245);
    g.fillStyle = "#8087a2";
    g.font = "600 14px Consolas, monospace";
    g.fillText("VERIFIED BY CXESTY", W - 265, 282);

    // Gold pixel medal badge (★ ARCADE ACE) cleanly below VERIFIED BY CXESTY, clear of barcode & serial
    const ace =
      (window.CxestyArcade && window.CxestyArcade.isArcadeAce && window.CxestyArcade.isArcadeAce()) ||
      (() => {
        try {
          return localStorage.getItem("cxesty_arcade_ace") === "1";
        } catch (_) {
          return false;
        }
      })();
    if (ace) {
      const mx = W - 266;
      const my = 314;
      const mw = 210;
      const mh = 54;
      const best =
        (window.CxestyArcade && window.CxestyArcade.getBestScore && window.CxestyArcade.getBestScore()) || 0;
      g.save();
      g.fillStyle = "rgba(238, 212, 159, 0.14)";
      g.fillRect(mx, my, mw, mh);
      g.strokeStyle = "#eed49f";
      g.lineWidth = 2;
      g.strokeRect(mx, my, mw, mh);
      g.strokeStyle = "rgba(238, 212, 159, 0.35)";
      g.lineWidth = 1;
      g.strokeRect(mx + 4, my + 4, mw - 8, mh - 8);
      // Crisp 4px pixel corner accents
      g.fillStyle = "#f5a97f";
      g.fillRect(mx - 2, my - 2, 6, 6);
      g.fillRect(mx + mw - 4, my - 2, 6, 6);
      g.fillRect(mx - 2, my + mh - 4, 6, 6);
      g.fillRect(mx + mw - 4, my + mh - 4, 6, 6);
      // Medal text
      g.textAlign = "center";
      g.fillStyle = "#eed49f";
      g.font = "800 17px Consolas, monospace";
      g.fillText("★ ARCADE ACE", mx + mw / 2, my + 26);
      g.fillStyle = "#f5a97f";
      g.font = "700 11px Consolas, monospace";
      g.fillText(best > 0 ? `ORBITAL BREACH · ${best}` : "ORBITAL BREACH MEDAL", mx + mw / 2, my + 44);
      g.restore();
    }

    // Egg progress dots (7 slots)
    g.fillStyle = "#a5adcb";
    g.font = "600 14px Consolas, monospace";
    g.fillText("SIGNAL SIGNATURES", 56, 336);
    EGGS.forEach((egg, i) => {
      const done = unlocked.has(egg.id);
      const bx = 56 + i * 62;
      g.fillStyle = done ? accent : "rgba(54, 58, 79, 0.8)";
      g.fillRect(bx, 352, 48, 16);
      g.fillStyle = done ? "#181926" : "#6e738d";
      g.font = "700 11px Consolas, monospace";
      g.fillText(`0${i + 1}`, bx + 16, 364);
    });

    // Bottom metadata & barcode
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const bj = new Date(utcMs + 8 * 3600000);
    const stamp = `${bj.getFullYear()}-${String(bj.getMonth() + 1).padStart(2, "0")}-${String(bj.getDate()).padStart(2, "0")} ${String(bj.getHours()).padStart(2, "0")}:${String(bj.getMinutes()).padStart(2, "0")} UTC+8`;
    const serial = `CX-${bj.getFullYear()}-${String((callsign || "C").length * 137 + unlocked.size * 73).padStart(4, "0")}`;

    g.fillStyle = "#939ab7";
    g.font = "600 15px Consolas, monospace";
    g.fillText(`ISSUED: ${stamp}`, 56, 434);
    g.fillText(`SERIAL: #${serial}   ·   ttdssb.github.io/cxesty`, 56, 462);

    // Stylized barcode on bottom right
    g.fillStyle = "#cad3f5";
    for (let i = 0; i < 34; i++) {
      const bw = ((i * 7 + unlocked.size) % 3) + 1;
      g.fillRect(W - 256 + i * 6, 408, bw, 56);
    }
  }

  function closeTrophyModal(skipFocus) {
    if (!trophyModal || !trophyModal.classList.contains("open")) return;
    trophyModal.classList.remove("open");
    trophyModal.setAttribute("aria-hidden", "true");
    trophyModal.inert = true;
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }
    if (!skipFocus && trophyPrevFocus && typeof trophyPrevFocus.focus === "function" && document.contains(trophyPrevFocus)) {
      try {
        trophyPrevFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    trophyPrevFocus = null;
  }

  function openTrophyModal() {
    if (!trophyModal) {
      trophyModal = document.createElement("div");
      trophyModal.id = "egg-radar-modal";
      trophyModal.className = "modal-backdrop";
      trophyModal.setAttribute("role", "dialog");
      trophyModal.setAttribute("aria-modal", "true");
      trophyModal.setAttribute("aria-label", "空间站彩蛋雷达与线索");
      trophyModal.setAttribute("aria-hidden", "true");
      trophyModal.inert = true;
      trophyModal.addEventListener("input", (e) => {
        if (e.target && e.target.id === "egg-pass-name") {
          const val = e.target.value;
          try {
            localStorage.setItem("cxesty_pass_name", val);
          } catch (_) {}
          drawOrbitalPass(val);
        }
      });
      trophyModal.addEventListener("click", (e) => {
        const tEl = e.target;
        if (tEl === trophyModal || (tEl.closest && tEl.closest("[data-close-egg]"))) {
          closeTrophyModal();
          return;
        }
        if (tEl.closest && tEl.closest("[data-toggle-spoiler]")) {
          revealSpoilers = !revealSpoilers;
          renderTrophyModal();
          drawOrbitalPass(getSavedPassName());
          return;
        }
        if (tEl.closest && tEl.closest("[data-egg-latte]")) {
          closeTrophyModal();
          window.dispatchEvent(new CustomEvent("cxesty:set-mode", { detail: { mode: "latte" } }));
          return;
        }
        if (tEl.closest && tEl.closest("[data-pass-download]")) {
          const inp = document.getElementById("egg-pass-name");
          const name = (inp && inp.value.trim()) || "STAR TRAVELER";
          drawOrbitalPass(name);
          const c = document.getElementById("egg-pass-canvas");
          if (c) {
            const a = document.createElement("a");
            a.download = `cxesty-orbital-pass-${unlocked.size}of7.png`;
            a.href = c.toDataURL("image/png");
            a.click();
            showEggToast(t("🎫 登舱纪念卡 PNG 已保存！", "🎫 Orbital Pass PNG downloaded!"));
          }
          return;
        }
        const tryBtn = tEl.closest && tEl.closest("[data-egg-try]");
        if (tryBtn) {
          const id = tryBtn.getAttribute("data-egg-try");
          closeTrophyModal(id === "bsod");
          if (id === "bsod") triggerBsod();
          else if (id === "petcat") spawnWalkingCat();
          else if (id === "overdrive") triggerOverdrive();
          else if (id === "shark") spawnBlahaj();
          else if (id === "matrix") triggerMatrix();
        }
      });
      document.body.appendChild(trophyModal);
    }
    trophyPrevFocus = document.activeElement;
    renderTrophyModal();
    drawOrbitalPass(getSavedPassName());
    trophyModal.inert = false;
    trophyModal.setAttribute("aria-hidden", "false");
    trophyModal.classList.add("open");
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }
    const closeBtn = trophyModal.querySelector("[data-close-egg]");
    if (closeBtn) {
      requestAnimationFrame(() => {
        try {
          closeBtn.focus({ preventScroll: true });
        } catch (_) {}
      });
    }
  }

  /* ------------------------------------------------------------------------
     EGG #1: Catppuccin Fake BSOD (ScreenFetch Wallpaper Engine homage)
     ------------------------------------------------------------------------ */
  let activeBsodDismiss = null;
  function isBsodOpen() {
    return Boolean(activeBsodDismiss && document.querySelector(".egg-bsod"));
  }

  function triggerBsod() {
    if (document.querySelector(".egg-bsod")) return;
    unlockEgg("bsod");
    const bsodPrevFocus = document.activeElement;
    const overlay = document.createElement("div");
    overlay.className = "egg-bsod";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Fake BSOD Easter Egg");
    overlay.tabIndex = -1;
    let pct = 0;
    overlay.innerHTML = `
      <div class="egg-bsod-inner">
        <div class="egg-bsod-face">:(</div>
        <h2>${t("CXESTY 轨道空间站遇到了一点小问题，需要补充猫薄荷。", "CXESTY Orbital Station ran into a tiny problem and needs catnip.")}</h2>
        <p>${t("我们正在收集你的脑内过载转储信息，然后就可以假装什么都没发生继续摸鱼。", "We're just collecting some overthinking crash dumps, then we'll pretend nothing happened.")}</p>
        <p id="bsod-pct" style="color:var(--pink);font-weight:700;">${t("0% 完成", "0% complete")}</p>
        <div class="egg-bsod-code">STOP CODE: INTP_OVERTHINKING_AT_3AM // 0xCAT_MEOW</div>
        <p style="font-size:12.5px;color:var(--overlay2);">${t("致敬 Wallpaper Engine ScreenFetch 1% 蓝屏彩蛋 · 点击任意处或按任意键重启空间站", "Homage to the 1% ScreenFetch BSOD egg · Click anywhere or press any key to reboot")}</p>
      </div>
    `;
    document.body.appendChild(overlay);
    if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
      window.CxestyCore.notifyOverlayChange();
    }

    const pctEl = overlay.querySelector("#bsod-pct");
    const timer = setInterval(() => {
      pct = Math.min(100, pct + Math.floor(Math.random() * 19 + 8));
      if (pctEl) {
        pctEl.textContent = isEn()
          ? `${pct}% complete${pct === 100 ? " (okay click anywhere to go back)" : ""}`
          : `${pct}% 完成${pct === 100 ? "（好了别装了点一下回去吧）" : ""}`;
      }
      if (pct >= 100) clearInterval(timer);
    }, 260);

    let dismissed = false;
    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      activeBsodDismiss = null;
      clearInterval(timer);
      overlay.remove();
      document.removeEventListener("keydown", onBsodKey);
      if (window.CxestyCore && typeof window.CxestyCore.notifyOverlayChange === "function") {
        window.CxestyCore.notifyOverlayChange();
      }
      if (bsodPrevFocus && typeof bsodPrevFocus.focus === "function" && document.contains(bsodPrevFocus)) {
        try {
          bsodPrevFocus.focus({ preventScroll: true });
        } catch (_) {}
      }
      if (window.CxestySpace) window.CxestySpace.spawnMeteorShower(4);
    }

    function onBsodKey(e) {
      if (e.key === "Escape" && window.CxestyCore && typeof window.CxestyCore.registerEsc === "function") {
        return; // Handled at priority 200 in capture phase by CxestyCore
      }
      dismiss();
    }

    activeBsodDismiss = dismiss;
    overlay.addEventListener("click", dismiss);
    setTimeout(() => {
      if (!dismissed) document.addEventListener("keydown", onBsodKey);
    }, 150);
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

    let catRaf = null;
    function step() {
      if (!document.body.contains(petCatWrap) || document.hidden) {
        catRaf = null;
        return;
      }
      catRaf = requestAnimationFrame(step);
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

    function startCatLoop() {
      if (!catRaf && !document.hidden && petCatWrap && document.body.contains(petCatWrap)) {
        catRaf = requestAnimationFrame(step);
      }
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && catRaf) {
        cancelAnimationFrame(catRaf);
        catRaf = null;
      } else {
        startCatLoop();
      }
    });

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
    startCatLoop();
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
        ? t(
            `🌙 北京时间已经凌晨 ${String(hr).padStart(2, "0")}:${String(bj.getMinutes()).padStart(2, "0")} 了，深夜想出来的东西容易偏暗，听完这首就去眠る吧~`,
            `🌙 It's ${String(hr).padStart(2, "0")}:${String(bj.getMinutes()).padStart(2, "0")} UTC+8 already—late-night thoughts lean dark. Finish this track and get some sleep~`
          )
        : t(
            "🌙 眠る模式启动：哪怕是白天，也允许自己发会儿呆、充一会儿电 zZz",
            "🌙 Sleepy mode on: even in daylight, give yourself permission to zone out and recharge zZz"
          );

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

    const QUOTES = isEn()
      ? [
          "Blåhaj passing by: reason wants sleep, brain is unpacking Lacan at 3 AM",
          "Blåhaj: NOPLAN is the ultimate PLAN",
          "Blåhaj: ship a runnable prototype first!",
          "Blåhaj: hug the shark, the cosmos isn't that scary 🦈",
        ]
      : [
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
    const tEl = e.target;
    if (!tEl || !tEl.closest) return;

    // Direct trigger for Egg Radar modal ([data-open-eggs])
    if (tEl.closest("[data-open-eggs]")) {
      openTrophyModal();
      return;
    }

    // 7 clicks on hero title -> Glitch Burst
    if (tEl.closest(".hero-title")) {
      titleClicks++;
      clearTimeout(titleTimer);
      titleTimer = setTimeout(() => (titleClicks = 0), 2500);
      if (titleClicks === 3) showEggToast(t("📡 标题信号开始抖动了… (3/7)", "📡 Title signal flickering… (3/7)"));
      else if (titleClicks === 5) showEggToast(t("⚠ 屏幕快撑不住了，再狂点 2 下！", "⚠ Signal destabilizing—2 more taps!"));
      if (titleClicks >= 7) {
        titleClicks = 0;
        triggerGlitchBurst();
      }
      return;
    }

    // 5 clicks on ONLINE badge -> Fake Catppuccin BSOD
    if (tEl.closest(".online-badge")) {
      onlineClicks++;
      clearTimeout(onlineTimer);
      onlineTimer = setTimeout(() => (onlineClicks = 0), 2500);
      if (onlineClicks === 2) showEggToast(t("💡 状态灯闪了一下… (2/5)", "💡 Status LED flickered… (2/5)"));
      else if (onlineClicks === 4) showEggToast(t("⚠ 状态灯快过载了，再戳 1 下！", "⚠ Overheating—1 more poke!"));
      if (onlineClicks >= 5) {
        onlineClicks = 0;
        triggerBsod();
      }
      return;
    }

    // Pixel tags: 眠る / INTP / NOPLAN
    const ptag = tEl.closest(".pixel-tag");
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
    if (tEl.closest("#sb-kitty")) {
      kittyStreak++;
      clearTimeout(kittyTimer);
      kittyTimer = setTimeout(() => (kittyStreak = 0), 2600);
      if (kittyStreak === 3 && !petCatWrap) {
        showEggToast(t("🐾 状态栏后面好像有大橘在探头… 再连撸 2 下！", "🐾 Something orange is peeking behind the bar… 2 more pets!"));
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

  function syncPage() {
    ensureEggBadge();
    decorateTags();
  }

  // Register unified Escape handlers with CxestyCore (zero double-close!)
  if (window.CxestyCore && typeof window.CxestyCore.registerEsc === "function") {
    window.CxestyCore.registerEsc("bsod", 200, isBsodOpen, () => {
      if (activeBsodDismiss) activeBsodDismiss();
    });
    window.CxestyCore.registerEsc(
      "egg-radar",
      112,
      () => Boolean(trophyModal && trophyModal.classList.contains("open")),
      () => closeTrophyModal()
    );
  } else {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && trophyModal && trophyModal.classList.contains("open")) {
        closeTrophyModal();
      }
    });
  }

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
    syncPage,
  };

  window.addEventListener("cxesty:arcade-ace", () => {
    if (trophyModal && trophyModal.classList.contains("open")) {
      const inp = document.getElementById("egg-pass-name");
      drawOrbitalPass((inp && inp.value) || getSavedPassName());
    }
  });

  window.addEventListener("cxesty:ny-voyager", () => {
    if (trophyModal && trophyModal.classList.contains("open")) {
      const inp = document.getElementById("egg-pass-name");
      drawOrbitalPass((inp && inp.value) || getSavedPassName());
    }
  });

  window.addEventListener("cxesty:lang-change", () => {
    syncPage();
    if (trophyModal && trophyModal.classList.contains("open")) {
      renderTrophyModal();
      drawOrbitalPass(getSavedPassName());
    }
  });

  window.addEventListener("cxesty:page-ready", syncPage);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncPage, { once: true });
  } else {
    syncPage();
  }
})();
