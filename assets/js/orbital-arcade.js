/* ==========================================================================
   CXESTY ON TOP — Orbital Arcade & 3D Real-Time Day/Night Orbital Globe (v26)
   1. #arcade-overlay — ORBITAL BREACH (60fps Pixel Bullet-Dodge Arcade)
      - Pilot selector: Procedural Pixel Cat OR Miu-3250 (lazy miu_sprite.png)
      - Desktop WASD/Arrows + Space Overdrive Pulse; Mobile finger-drag w/ thumb
        offset (touch-action: none, pointer capture) + tap Overdrive button
      - 404 Glitch blocks, telegraphed Magenta scanlines, aimed Corrupt packets,
        Sakura 250 KB shards (+combo), Teal shields, & ~25s ERR_404 Glitch Core Boss
      - Dedicated 8-bit Web Audio SFX (WebKit-safe ramps, mute toggle, zero Vinyl clash)
      - Persistence: localStorage.cxesty_arcade_best & cxesty_arcade_ace
        (score >= 500 OR Boss defeat -> dispatches cxesty:arcade-ace!)
   2. #globe-overlay — 3D Real-Time Day/Night Orbital Globe
      - Pure mathematical 3D perspective sphere projection (0 KB external lib)
      - Wireframe lat/lon graticule + pixelated continent dot-matrix + real cities
      - Real-time UTC Solar Terminator (subsolar lat/lon, night shading, glowing
        city lights, crisp twilight terminator arc, live Beijing solar elevation)
      - Pulsing Beijing ground station (39.9N, 116.4E), orbiting CXESTY-SAT &
        MIU-3250 with 3D orbital rings, & 9 clickable orbiting project nodes
      - Smooth mouse/touch drag with inertia, zoom +/-, auto-spin, jump-to-Beijing
   Pure LF, zero external CDNs, bilingual 中 / EN, full inert a11y & Latte-safe.
   ========================================================================== */
(function () {
  "use strict";

  if (window.__cxestyArcadeLoaded) return;
  window.__cxestyArcadeLoaded = true;

  const core = window.CxestyCore || null;
  const VER = (core && core.version) || "41";
  const basePath = (document.body && document.body.dataset.base) || ".";
  const siteRoot = (core && core.siteRoot) || window.CxestyRoot || new URL(basePath === "." ? "./" : `${basePath}/`, location.href).href;
  window.CxestyRoot = siteRoot;
  const rel = (p) => (core ? core.rel(p) : new URL(p || "", siteRoot).href);

  const isEn = () => (core ? core.isEn() : Boolean(window.CxestyI18n && window.CxestyI18n.isEn()));
  const t = (zh, en) => (isEn() ? en : zh);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const DEG = Math.PI / 180;
  const RAD = 180 / Math.PI;

  const KEY_BEST = "cxesty_arcade_best";
  const KEY_ACE = "cxesty_arcade_ace";
  const KEY_PILOT = "cxesty_arcade_pilot";
  const KEY_MUTE = "cxesty_arcade_mute";

  function storageGet(k, fallback) {
    try {
      const v = localStorage.getItem(k);
      return v === null ? fallback : v;
    } catch (_) {
      return fallback;
    }
  }

  function storageSet(k, v) {
    try {
      localStorage.setItem(k, String(v));
    } catch (_) {}
  }

  function getBestScore() {
    const n = parseInt(storageGet(KEY_BEST, "0"), 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function isArcadeAce() {
    return storageGet(KEY_ACE, "0") === "1";
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window.__arcadeToastT);
    window.__arcadeToastT = setTimeout(() => el.classList.remove("show"), 2800);
  }

  function pulseStationScope(strength) {
    window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: strength || 0.5 } }));
  }

  function syncBodyLock() {
    const anyOpen = Boolean(document.querySelector(".pro-overlay.open"));
    document.documentElement.classList.toggle("pro-open", anyOpen);
  }

  function closeOtherProModules() {
    if (window.CxestyPro) {
      if (typeof window.CxestyPro.closeSequencer === "function") window.CxestyPro.closeSequencer();
      if (typeof window.CxestyPro.closeGraph === "function") window.CxestyPro.closeGraph();
    }
    if (window.CxestyAboutDrawer && typeof window.CxestyAboutDrawer.close === "function") window.CxestyAboutDrawer.close();
    if (window.CxestyShadow && typeof window.CxestyShadow.close === "function") window.CxestyShadow.close();
    if (window.CxestyLab && typeof window.CxestyLab.close === "function") window.CxestyLab.close();
    if (window.CxestyMiu && typeof window.CxestyMiu.closeModal === "function") window.CxestyMiu.closeModal();
  }

  /* ========================================================================
     Dedicated 8-Bit Web Audio SFX Engine (WebKit-safe, independent of Vinyl)
     ======================================================================== */
  let sfxCtx = null;
  let sfxMuted = storageGet(KEY_MUTE, "0") === "1";

  function ensureSfxCtx() {
    if (sfxMuted) return null;
    if (core && typeof core.getAudioCtx === "function") {
      sfxCtx = core.getAudioCtx();
      return sfxCtx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!sfxCtx) sfxCtx = new AC();
    if (sfxCtx.state === "suspended") sfxCtx.resume().catch(() => {});
    return sfxCtx;
  }

  function suspendSfxCtx() {
    if (!sfxCtx) return;
    if (core && typeof core.suspendAudio === "function") {
      core.suspendAudio(sfxCtx);
    } else if (sfxCtx.state === "running" && typeof sfxCtx.suspend === "function") {
      sfxCtx.suspend().catch(() => {});
    }
  }

  function scheduleOsc(ctx, opts) {
    const now = ctx.currentTime + (opts.delay || 0);
    const dur = Math.max(0.03, opts.dur || 0.14);
    const vol = clamp(opts.vol || 0.11, 0.001, 0.25);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = opts.type || "square";
    osc.frequency.setValueAtTime(Math.max(40, opts.f0 || 440), now);
    if (opts.f1 && opts.f1 > 30) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, opts.f1), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  function scheduleNoise(ctx, dur, vol, delay) {
    const now = ctx.currentTime + (delay || 0);
    const len = Math.max(128, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(clamp(vol || 0.12, 0.001, 0.25), now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  function playSfx(kind) {
    if (sfxMuted) return;
    const ctx = ensureSfxCtx();
    if (!ctx) return;
    const run = () => {
      if (kind === "pickup") {
        scheduleOsc(ctx, { type: "square", f0: 587, f1: 880, dur: 0.09, vol: 0.08 });
        scheduleOsc(ctx, { type: "triangle", f0: 1175, dur: 0.11, delay: 0.055, vol: 0.07 });
      } else if (kind === "shield") {
        scheduleOsc(ctx, { type: "triangle", f0: 523, f1: 784, dur: 0.13, vol: 0.1 });
        scheduleOsc(ctx, { type: "sine", f0: 1046, dur: 0.18, delay: 0.09, vol: 0.09 });
      } else if (kind === "pulse") {
        scheduleOsc(ctx, { type: "sawtooth", f0: 220, f1: 880, dur: 0.24, vol: 0.11 });
        scheduleOsc(ctx, { type: "triangle", f0: 660, f1: 165, dur: 0.28, delay: 0.06, vol: 0.1 });
        scheduleNoise(ctx, 0.22, 0.08, 0.02);
      } else if (kind === "hit") {
        scheduleOsc(ctx, { type: "sawtooth", f0: 210, f1: 68, dur: 0.22, vol: 0.13 });
        scheduleNoise(ctx, 0.16, 0.11, 0);
      } else if (kind === "shieldBreak") {
        scheduleOsc(ctx, { type: "triangle", f0: 760, f1: 240, dur: 0.18, vol: 0.1 });
      } else if (kind === "bossWarn") {
        scheduleOsc(ctx, { type: "sawtooth", f0: 294, f1: 220, dur: 0.15, vol: 0.1 });
        scheduleOsc(ctx, { type: "sawtooth", f0: 294, f1: 220, dur: 0.15, delay: 0.2, vol: 0.1 });
      } else if (kind === "bossHit") {
        scheduleOsc(ctx, { type: "square", f0: 360, f1: 720, dur: 0.1, vol: 0.09 });
      } else if (kind === "bossKill") {
        scheduleNoise(ctx, 0.36, 0.13, 0);
        const notes = [523, 659, 784, 1046];
        notes.forEach((f, i) => scheduleOsc(ctx, { type: "square", f0: f, dur: 0.14, delay: 0.07 * i, vol: 0.09 }));
      } else if (kind === "ace") {
        const fanfare = [523, 659, 784, 988, 1318];
        fanfare.forEach((f, i) => scheduleOsc(ctx, { type: "triangle", f0: f, dur: 0.2, delay: 0.085 * i, vol: 0.11 }));
      } else if (kind === "gameover") {
        scheduleOsc(ctx, { type: "square", f0: 392, dur: 0.16, delay: 0, vol: 0.09 });
        scheduleOsc(ctx, { type: "square", f0: 330, dur: 0.16, delay: 0.16, vol: 0.09 });
        scheduleOsc(ctx, { type: "sawtooth", f0: 262, f1: 147, dur: 0.34, delay: 0.32, vol: 0.1 });
      } else if (kind === "click") {
        scheduleOsc(ctx, { type: "triangle", f0: 660, f1: 880, dur: 0.055, vol: 0.06 });
      }
    };
    if (ctx.state === "suspended") {
      ctx.resume().then(run).catch(() => {});
    } else {
      run();
    }
  }

  /* ========================================================================
     PART A1: 《ORBITAL BREACH // 轨道弹幕避险》 60fps Pixel Arcade
     ======================================================================== */
  const AW = 540;
  const AH = 640;

  // 11x11 crisp pixel cat pilot sprite
  const CAT_SPRITE = [
    "..PP...PP..",
    ".PWWP.PWWP.",
    ".PWWWWWWWP.",
    ".WWWWWWWWW.",
    ".WWBWWWBWW.",
    ".WWWWPWWWW.",
    "..WWWWWWW..",
    ".LLWWWWLLL.",
    ".L.TTTTT.L.",
    "...T...T...",
    "...Y...Y...",
  ];
  const CAT_COLORS = {
    P: "#f5c2e7",
    W: "#eef2ff",
    B: "#181926",
    L: "#c6a0f6",
    T: "#8bd5ca",
    Y: "#eed49f",
  };

  let arcadeOverlay = null;
  let arcadeCanvas = null;
  let arcadeCtx = null;
  let arcadeOpen = false;
  let arcadeRaf = 0;
  let arcadeLastTs = 0;
  let arcadeDpr = 1;
  let arcadeLastFocus = null;

  // Lazy Miu-3250 pixel sprite
  let miuImg = null;
  let miuLoaded = false;

  function ensureMiuSprite() {
    if (miuImg) return;
    miuImg = new Image();
    miuImg.decoding = "async";
    miuImg.onload = () => {
      miuLoaded = true;
    };
    miuImg.src = rel(`assets/img/miu/miu_flat.png?v=${VER}`);
  }

  const keys = Object.create(null);
  let activePointerId = null;
  let pointerTarget = null;
  let pointerRaw = null;
  let pointerIsTouch = false;

  const game = {
    mode: "title", // title | playing | paused | gameover
    pilot: storageGet(KEY_PILOT, "cat") === "miu" ? "miu" : "cat",
    score: 0,
    best: getBestScore(),
    ace: isArcadeAce(),
    aceJustUnlocked: false,
    aceBannerTimer: 0,
    hp: 3,
    maxHp: 3,
    shield: false,
    combo: 1,
    comboTimer: 0,
    elapsed: 0,
    scoreFrac: 0,
    pulseCd: 0,
    pulseMaxCd: 9.0,
    bossTimer: 24.0,
    bossCount: 0,
    bossDefeated: 0,
    autoFireTimer: 0,
    shake: 0,
    flash: 0,
    flashColor: "#f5c2e7",
    invuln: 0,
    player: { x: AW / 2, y: AH - 110, vx: 0, vy: 0, r: 9 },
    stars: [],
    hazards: [],
    scanlines: [],
    pickups: [],
    bolts: [],
    shockwaves: [],
    particles: [],
    popups: [],
    boss: null,
    spawnTimer: 0.7,
    shardTimer: 1.4,
    shieldTimer: 14.0,
    scanTimer: 6.5,
  };

  function initArcadeStars() {
    game.stars = [];
    const palette = ["#cad3f5", "#f5c2e7", "#8aadf4", "#8bd5ca", "#c6a0f6"];
    for (let i = 0; i < 72; i++) {
      const layer = i % 3;
      game.stars.push({
        x: Math.random() * AW,
        y: Math.random() * AH,
        s: layer === 2 ? 3 : layer === 1 ? 2 : 1.5,
        vy: layer === 2 ? 98 : layer === 1 ? 52 : 24,
        c: palette[i % palette.length],
        a: layer === 2 ? 0.85 : layer === 1 ? 0.55 : 0.35,
      });
    }
  }
  initArcadeStars();

  function addParticles(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.9) * (speed || 160);
      game.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: Math.random() < 0.5 ? 3 : 5,
        life: 0.38 + Math.random() * 0.36,
        maxLife: 0.74,
        color,
      });
    }
  }

  function addPopup(x, y, text, color) {
    game.popups.push({
      x,
      y,
      text,
      color: color || "#f5c2e7",
      life: 0.95,
      maxLife: 0.95,
    });
  }

  function checkBestAndAce(fromBoss) {
    const sc = Math.floor(game.score);
    if (sc > game.best) {
      game.best = sc;
      storageSet(KEY_BEST, sc);
    }
    if (!game.ace && (sc >= 500 || fromBoss)) {
      game.ace = true;
      game.aceJustUnlocked = true;
      game.aceBannerTimer = 5.5;
      storageSet(KEY_ACE, "1");
      playSfx("ace");
      pulseStationScope(1.0);
      window.dispatchEvent(new CustomEvent("cxesty:arcade-ace", { detail: { score: sc, boss: Boolean(fromBoss) } }));
      showToast(
        t(
          "★ 已解锁 ARCADE ACE 金牌！ORBITAL PASS 登机牌已永久盖章 ✦",
          "★ ARCADE ACE Unlocked! Permanent Gold Stamp added to ORBITAL PASS ✦"
        )
      );
      syncArcadeHud();
    }
  }

  function resetArcadeRun() {
    game.mode = "playing";
    game.score = 0;
    game.scoreFrac = 0;
    game.aceJustUnlocked = false;
    game.aceBannerTimer = 0;
    game.hp = game.maxHp;
    game.shield = false;
    game.combo = 1;
    game.comboTimer = 0;
    game.elapsed = 0;
    game.pulseCd = 0;
    game.bossTimer = 24.0;
    game.bossCount = 0;
    game.bossDefeated = 0;
    game.autoFireTimer = 0;
    game.shake = 0;
    game.flash = 0;
    game.invuln = 1.2;
    game.player.x = AW / 2;
    game.player.y = AH - 110;
    game.player.vx = 0;
    game.player.vy = 0;
    game.hazards = [];
    game.scanlines = [];
    game.pickups = [];
    game.bolts = [];
    game.shockwaves = [];
    game.particles = [];
    game.popups = [];
    game.boss = null;
    game.spawnTimer = 0.65;
    game.shardTimer = 1.1;
    game.shieldTimer = 13.0;
    game.scanTimer = 6.2;
    pointerTarget = null;
    if (arcadeOverlay && document.activeElement && arcadeOverlay.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    if (game.pilot === "miu") ensureMiuSprite();
    playSfx("shield");
    syncArcadeHud();
  }

  function triggerOverdrivePulse() {
    if (game.mode !== "playing") return;
    if (game.pulseCd > 0.02) {
      playSfx("click");
      return;
    }
    game.pulseCd = game.pulseMaxCd;
    game.invuln = Math.max(game.invuln, 0.9);
    game.shake = Math.max(game.shake, 11);
    game.flash = 0.35;
    game.flashColor = "#8bd5ca";
    game.shockwaves.push({
      x: game.player.x,
      y: game.player.y,
      r: 14,
      maxR: 280,
      life: 0.48,
      maxLife: 0.48,
      color: "#f5c2e7",
    });

    let cleared = 0;
    for (let i = game.hazards.length - 1; i >= 0; i--) {
      const h = game.hazards[i];
      const dist = Math.hypot(h.x - game.player.x, h.y - game.player.y);
      if (dist <= 290) {
        addParticles(h.x, h.y, h.color || "#f5c2e7", 7, 130);
        game.hazards.splice(i, 1);
        cleared++;
      }
    }
    if (cleared > 0) {
      const bonus = cleared * 10;
      game.score += bonus;
      addPopup(game.player.x, game.player.y - 26, `PULSE +${bonus}`, "#8bd5ca");
    } else {
      addPopup(game.player.x, game.player.y - 26, "OVERDRIVE!", "#8bd5ca");
    }

    if (game.boss && game.boss.hp > 0) {
      damageBoss(16, game.boss.x, game.boss.y);
    }

    playSfx("pulse");
    pulseStationScope(0.85);
    checkBestAndAce(false);
    syncArcadeHud();
  }

  function spawnBoss() {
    game.bossCount += 1;
    const maxHp = 90 + (game.bossCount - 1) * 24;
    game.boss = {
      x: AW / 2,
      y: -70,
      targetY: 96,
      vx: 84,
      hp: maxHp,
      maxHp,
      fireTimer: 1.35,
      coreTimer: 2.2,
      phase: 0,
      hitFlash: 0,
    };
    game.shake = 9;
    game.flash = 0.25;
    game.flashColor = "#ed8796";
    addPopup(AW / 2, 160, t("⚠ ERR_404 核心警报!", "⚠ ERR_404 GLITCH CORE!"), "#ed8796");
    playSfx("bossWarn");
  }

  function damageBoss(amount, fxX, fxY) {
    const b = game.boss;
    if (!b || b.hp <= 0) return;
    b.hp -= amount;
    b.hitFlash = 0.16;
    addParticles(fxX || b.x, fxY || b.y, "#eed49f", 8, 140);
    if (b.hp <= 0) {
      // Shatter boss!
      game.bossDefeated += 1;
      const pts = 300;
      game.score += pts;
      game.shake = 18;
      game.flash = 0.5;
      game.flashColor = "#eed49f";
      addParticles(b.x, b.y, "#f5c2e7", 26, 260);
      addParticles(b.x, b.y, "#eed49f", 22, 220);
      addParticles(b.x, b.y, "#8bd5ca", 18, 200);
      game.shockwaves.push({
        x: b.x,
        y: b.y,
        r: 20,
        maxR: 340,
        life: 0.65,
        maxLife: 0.65,
        color: "#eed49f",
      });
      // Clear boss bullets generously
      game.hazards = game.hazards.filter((h) => !h.fromBoss);
      game.pickups = game.pickups.filter((p) => p.kind !== "core");
      if (game.hp < game.maxHp) game.hp += 1;
      addPopup(b.x, b.y, `ERR_404 SHATTERED +${pts}!`, "#eed49f");
      game.boss = null;
      game.bossTimer = 26.0;
      playSfx("bossKill");
      pulseStationScope(1.0);
      checkBestAndAce(true);
      syncArcadeHud();
    } else {
      playSfx("bossHit");
    }
  }

  function hurtPlayer() {
    if (game.invuln > 0 || game.mode !== "playing") return;
    if (game.shield) {
      game.shield = false;
      game.invuln = 1.25;
      game.shake = 9;
      game.flash = 0.3;
      game.flashColor = "#8bd5ca";
      addParticles(game.player.x, game.player.y, "#8bd5ca", 18, 190);
      addPopup(game.player.x, game.player.y - 24, t("护盾抵消!", "SHIELD BLOCK!"), "#8bd5ca");
      playSfx("shieldBreak");
      syncArcadeHud();
      return;
    }
    game.hp -= 1;
    game.combo = 1;
    game.comboTimer = 0;
    game.invuln = 1.55;
    game.shake = 14;
    game.flash = 0.42;
    game.flashColor = "#ed8796";
    addParticles(game.player.x, game.player.y, "#ed8796", 20, 210);
    addPopup(game.player.x, game.player.y - 22, "GLITCH HIT!", "#ed8796");
    playSfx("hit");
    pulseStationScope(0.75);
    if (game.hp <= 0) {
      game.mode = "gameover";
      checkBestAndAce(false);
      playSfx("gameover");
    }
    syncArcadeHud();
  }

  function spawnHazardWave(diff) {
    const roll = Math.random();
    if (roll < 0.62) {
      // Glitch 404 red/mauve falling block
      const w = 34 + Math.random() * 20;
      const h = 24 + Math.random() * 10;
      const isMauve = Math.random() < 0.42;
      game.hazards.push({
        kind: "block404",
        x: 28 + Math.random() * (AW - 56),
        y: -30,
        vx: (Math.random() - 0.5) * (36 + diff * 18),
        vy: 122 + Math.random() * 68 + diff * 26,
        w,
        h,
        r: Math.min(w, h) * 0.44,
        color: isMauve ? "#c6a0f6" : "#ed8796",
        jitter: Math.random() * 6,
      });
    } else {
      // Aimed corrupt packet
      const side = Math.random();
      let sx = 24 + Math.random() * (AW - 48);
      let sy = -18;
      if (side < 0.25) {
        sx = -14;
        sy = 40 + Math.random() * 240;
      } else if (side < 0.5) {
        sx = AW + 14;
        sy = 40 + Math.random() * 240;
      }
      const dx = game.player.x - sx;
      const dy = game.player.y - sy;
      const dist = Math.hypot(dx, dy) || 1;
      const spd = 165 + diff * 32 + Math.random() * 35;
      game.hazards.push({
        kind: "packet",
        x: sx,
        y: sy,
        vx: (dx / dist) * spd,
        vy: (dy / dist) * spd,
        r: 9,
        color: "#f5a97f",
        rot: Math.atan2(dy, dx),
      });
    }
  }

  function spawnScanline(diff) {
    const horizontal = Math.random() < 0.62;
    const pos = horizontal
      ? clamp(game.player.y + (Math.random() - 0.5) * 140, 86, AH - 86)
      : clamp(game.player.x + (Math.random() - 0.5) * 140, 68, AW - 68);
    const gapPos = horizontal ? 80 + Math.random() * (AW - 160) : 110 + Math.random() * (AH - 220);
    game.scanlines.push({
      horizontal,
      pos,
      drift: (Math.random() < 0.5 ? -1 : 1) * (24 + diff * 12),
      gapPos,
      gapHalf: Math.max(46, 62 - diff * 3),
      warn: 1.05,
      active: 0.72,
      thickness: 14,
    });
  }

  function updateArcade(dt) {
    // Always animate background starfield softly
    const starMul = game.mode === "playing" ? 1 : 0.35;
    for (let i = 0; i < game.stars.length; i++) {
      const s = game.stars[i];
      s.y += s.vy * dt * starMul;
      if (s.y > AH + 4) {
        s.y = -4;
        s.x = Math.random() * AW;
      }
    }

    if (game.mode !== "playing") {
      // Decay residual particles/shake cleanly
      game.shake = Math.max(0, game.shake - dt * 28);
      game.flash = Math.max(0, game.flash - dt * 1.6);
      for (let i = game.particles.length - 1; i >= 0; i--) {
        const p = game.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) game.particles.splice(i, 1);
      }
      return;
    }

    game.elapsed += dt;
    game.scoreFrac += dt * 4.0;
    if (game.scoreFrac >= 1) {
      const whole = Math.floor(game.scoreFrac);
      game.score += whole;
      game.scoreFrac -= whole;
      checkBestAndAce(false);
    }

    if (game.aceBannerTimer > 0) game.aceBannerTimer = Math.max(0, game.aceBannerTimer - dt);
    if (game.invuln > 0) game.invuln = Math.max(0, game.invuln - dt);
    if (game.pulseCd > 0) game.pulseCd = Math.max(0, game.pulseCd - dt);
    if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 36);
    if (game.flash > 0) game.flash = Math.max(0, game.flash - dt * 1.8);

    if (game.combo > 1) {
      game.comboTimer -= dt;
      if (game.comboTimer <= 0) {
        game.combo = 1;
        game.comboTimer = 0;
      }
    }

    // Player movement: Keyboard + Pointer direct drag
    const p = game.player;
    let mx = 0;
    let my = 0;
    if (keys["arrowleft"] || keys["a"]) mx -= 1;
    if (keys["arrowright"] || keys["d"]) mx += 1;
    if (keys["arrowup"] || keys["w"]) my -= 1;
    if (keys["arrowdown"] || keys["s"]) my += 1;

    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my) || 1;
      const spd = 315;
      p.vx = (mx / len) * spd;
      p.vy = (my / len) * spd;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      pointerTarget = null;
    } else if (pointerTarget) {
      const dx = pointerTarget.x - p.x;
      const dy = pointerTarget.y - p.y;
      const dist = Math.hypot(dx, dy);
      const maxStep = 900 * dt;
      if (dist > 1) {
        const step = Math.min(dist, Math.max(maxStep, dist * 0.45));
        p.vx = (dx / dist) * (step / Math.max(dt, 0.008));
        p.vy = (dy / dist) * (step / Math.max(dt, 0.008));
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
      } else {
        p.vx *= 0.6;
        p.vy *= 0.6;
      }
    } else {
      p.vx *= 0.8;
      p.vy *= 0.8;
    }

    p.x = clamp(p.x, 22, AW - 22);
    p.y = clamp(p.y, 44, AH - 28);

    // Difficulty ramps gracefully
    const diff = Math.min(4.5, game.elapsed / 22);

    // Boss schedule (~25s intervals)
    if (!game.boss) {
      game.bossTimer -= dt;
      if (game.bossTimer <= 0) spawnBoss();
    } else {
      const b = game.boss;
      b.phase += dt;
      if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
      if (b.y < b.targetY) {
        b.y = Math.min(b.targetY, b.y + 115 * dt);
      } else {
        b.x += b.vx * dt;
        if (b.x < 78 || b.x > AW - 78) b.vx *= -1;
        b.x = clamp(b.x, 78, AW - 78);

        // Boss bullet patterns
        b.fireTimer -= dt;
        if (b.fireTimer <= 0) {
          b.fireTimer = Math.max(0.75, 1.32 - game.bossCount * 0.1);
          const count = 7;
          const baseAng = Math.atan2(p.y - b.y, p.x - b.x);
          for (let i = 0; i < count; i++) {
            const spread = (i - (count - 1) / 2) * 0.25;
            const ang = baseAng + spread;
            const spd = 165 + game.bossCount * 16;
            game.hazards.push({
              kind: "bossOrb",
              fromBoss: true,
              x: b.x,
              y: b.y + 24,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              r: 8,
              color: i % 2 === 0 ? "#ed8796" : "#c6a0f6",
            });
          }
        }

        // Spawn collectible Core Charges to shatter boss in 3 hits!
        b.coreTimer -= dt;
        const activeCores = game.pickups.filter((pk) => pk.kind === "core").length;
        if (b.coreTimer <= 0 && activeCores < 2) {
          b.coreTimer = 4.6;
          game.pickups.push({
            kind: "core",
            x: 56 + Math.random() * (AW - 112),
            y: 180 + Math.random() * (AH - 300),
            vx: (Math.random() - 0.5) * 44,
            vy: 26 + Math.random() * 24,
            r: 15,
            life: 11.0,
            pulse: 0,
          });
        }

        // Auto-pulse turret fires upward whenever Boss is active!
        game.autoFireTimer -= dt;
        if (game.autoFireTimer <= 0) {
          game.autoFireTimer = 0.28;
          game.bolts.push({
            x: p.x,
            y: p.y - 18,
            vx: clamp((b.x - p.x) * 0.4, -85, 85),
            vy: -470,
            dmg: 4.5,
            color: "#f5c2e7",
          });
        }
      }
    }

    // Regular hazard spawns (reduced slightly during boss so arena stays fair)
    game.spawnTimer -= dt;
    if (game.spawnTimer <= 0) {
      game.spawnTimer = (game.boss ? 0.92 : Math.max(0.28, 0.72 - diff * 0.095));
      spawnHazardWave(diff);
    }

    // Sweeping magenta scanlines
    game.scanTimer -= dt;
    if (game.scanTimer <= 0) {
      game.scanTimer = Math.max(3.8, 7.2 - diff * 0.65);
      spawnScanline(diff);
    }

    // Sakura-Pink 250 KB shards
    game.shardTimer -= dt;
    if (game.shardTimer <= 0) {
      game.shardTimer = 2.0 + Math.random() * 1.1;
      game.pickups.push({
        kind: "shard",
        x: 42 + Math.random() * (AW - 84),
        y: -22,
        vx: (Math.random() - 0.5) * 32,
        vy: 108 + Math.random() * 34,
        r: 14,
        life: 12,
        pulse: Math.random() * 6,
      });
    }

    // Teal shields
    game.shieldTimer -= dt;
    if (game.shieldTimer <= 0) {
      game.shieldTimer = 15.0 + Math.random() * 6.0;
      game.pickups.push({
        kind: "shield",
        x: 46 + Math.random() * (AW - 92),
        y: -22,
        vx: (Math.random() - 0.5) * 28,
        vy: 96,
        r: 15,
        life: 12,
        pulse: 0,
      });
    }

    // Update auto-bolts & check Boss hit
    for (let i = game.bolts.length - 1; i >= 0; i--) {
      const bl = game.bolts[i];
      bl.x += bl.vx * dt;
      bl.y += bl.vy * dt;
      if (bl.y < -20) {
        game.bolts.splice(i, 1);
        continue;
      }
      if (game.boss && Math.hypot(bl.x - game.boss.x, bl.y - game.boss.y) < 42) {
        damageBoss(bl.dmg, bl.x, bl.y);
        game.bolts.splice(i, 1);
      }
    }

    // Update hazards & player collision
    for (let i = game.hazards.length - 1; i >= 0; i--) {
      const h = game.hazards[i];
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      if (h.kind === "block404") {
        h.jitter += dt * 14;
        if (h.x < 18 || h.x > AW - 18) h.vx *= -1;
      }
      if (h.y > AH + 48 || h.y < -90 || h.x < -64 || h.x > AW + 64) {
        game.hazards.splice(i, 1);
        continue;
      }
      if (Math.hypot(h.x - p.x, h.y - p.y) < h.r + p.r) {
        game.hazards.splice(i, 1);
        hurtPlayer();
      }
    }

    // Update scanlines
    for (let i = game.scanlines.length - 1; i >= 0; i--) {
      const sc = game.scanlines[i];
      if (sc.warn > 0) {
        sc.warn -= dt;
      } else {
        sc.active -= dt;
        sc.pos += sc.drift * dt;
        // Collision check (outside safe gap)
        if (sc.horizontal) {
          if (Math.abs(p.y - sc.pos) < sc.thickness * 0.5 + p.r - 2 && Math.abs(p.x - sc.gapPos) > sc.gapHalf) {
            hurtPlayer();
          }
        } else {
          if (Math.abs(p.x - sc.pos) < sc.thickness * 0.5 + p.r - 2 && Math.abs(p.y - sc.gapPos) > sc.gapHalf) {
            hurtPlayer();
          }
        }
        if (sc.active <= 0) game.scanlines.splice(i, 1);
      }
    }

    // Update pickups
    for (let i = game.pickups.length - 1; i >= 0; i--) {
      const pk = game.pickups[i];
      pk.pulse += dt * 6;
      pk.x += pk.vx * dt;
      pk.y += pk.vy * dt;
      pk.life -= dt;
      if (pk.x < 24 || pk.x > AW - 24) pk.vx *= -1;
      if (pk.kind === "core" && (pk.y < 140 || pk.y > AH - 64)) pk.vy *= -1;
      if (pk.y > AH + 36 || pk.life <= 0) {
        game.pickups.splice(i, 1);
        continue;
      }
      // Subtle magnetic pull when close
      const dx = p.x - pk.x;
      const dy = p.y - pk.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < 78) {
        pk.x += (dx / dist) * 190 * dt;
        pk.y += (dy / dist) * 190 * dt;
      }
      if (dist < pk.r + p.r + 7) {
        game.pickups.splice(i, 1);
        if (pk.kind === "shard") {
          const pts = 25 * game.combo;
          game.score += pts;
          game.combo = Math.min(8, game.combo + 1);
          game.comboTimer = 5.5;
          game.pulseCd = Math.max(0, game.pulseCd - 0.9);
          addParticles(pk.x, pk.y, "#f5c2e7", 10, 140);
          addPopup(pk.x, pk.y - 10, `+${pts} (×${game.combo})`, "#f5c2e7");
          playSfx("pickup");
          checkBestAndAce(false);
          syncArcadeHud();
        } else if (pk.kind === "shield") {
          if (!game.shield) {
            game.shield = true;
            addPopup(pk.x, pk.y - 10, t("护盾就绪!", "SHIELD ON!"), "#8bd5ca");
          } else {
            game.score += 50;
            addPopup(pk.x, pk.y - 10, "SHIELD +50", "#8bd5ca");
          }
          addParticles(pk.x, pk.y, "#8bd5ca", 12, 150);
          playSfx("shield");
          checkBestAndAce(false);
          syncArcadeHud();
        } else if (pk.kind === "core") {
          addParticles(pk.x, pk.y, "#eed49f", 16, 180);
          game.shockwaves.push({
            x: pk.x,
            y: pk.y,
            r: 10,
            maxR: 130,
            life: 0.35,
            maxLife: 0.35,
            color: "#eed49f",
          });
          // Clear bullets immediately around player for satisfying reward
          for (let j = game.hazards.length - 1; j >= 0; j--) {
            if (Math.hypot(game.hazards[j].x - p.x, game.hazards[j].y - p.y) < 135) {
              game.hazards.splice(j, 1);
            }
          }
          if (game.boss) {
            const chunk = Math.ceil(game.boss.maxHp / 3);
            addPopup(pk.x, pk.y - 12, "⚡ CORE CHARGE!", "#eed49f");
            damageBoss(chunk, game.boss.x, game.boss.y);
          } else {
            game.score += 60;
            addPopup(pk.x, pk.y - 12, "CORE +60", "#eed49f");
          }
          checkBestAndAce(false);
          syncArcadeHud();
        }
      }
    }

    // Update shockwaves, particles, popups
    for (let i = game.shockwaves.length - 1; i >= 0; i--) {
      const sw = game.shockwaves[i];
      sw.life -= dt;
      const prog = 1 - Math.max(0, sw.life / sw.maxLife);
      sw.r = 12 + prog * sw.maxR;
      if (sw.life <= 0) game.shockwaves.splice(i, 1);
    }
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const pt = game.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.96;
      pt.vy *= 0.96;
      pt.life -= dt;
      if (pt.life <= 0) game.particles.splice(i, 1);
    }
    for (let i = game.popups.length - 1; i >= 0; i--) {
      const pop = game.popups[i];
      pop.y -= 34 * dt;
      pop.life -= dt;
      if (pop.life <= 0) game.popups.splice(i, 1);
    }
  }

  function drawPixelCat(ctx, x, y, tilt) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(tilt);
    const px = 3;
    const ox = -Math.floor((11 * px) / 2);
    const oy = -Math.floor((11 * px) / 2);
    // Thruster flicker
    const flicker = 4 + Math.floor((performance.now() / 60) % 2) * 4;
    ctx.fillStyle = "#8bd5ca";
    ctx.fillRect(ox + 3 * px, oy + 11 * px, px, flicker);
    ctx.fillRect(ox + 7 * px, oy + 11 * px, px, flicker);
    ctx.fillStyle = "#f5c2e7";
    ctx.fillRect(ox + 5 * px, oy + 10 * px, px, flicker + 2);

    for (let r = 0; r < CAT_SPRITE.length; r++) {
      const row = CAT_SPRITE[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (CAT_COLORS[ch]) {
          ctx.fillStyle = CAT_COLORS[ch];
          ctx.fillRect(ox + c * px, oy + r * px, px, px);
        }
      }
    }
    ctx.restore();
  }

  function drawMiuPilot(ctx, x, y, tilt) {
    if (!miuLoaded || !miuImg) {
      drawPixelCat(ctx, x, y, tilt);
      return;
    }
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(tilt * 0.7);
    ctx.imageSmoothingEnabled = false;
    // Glowing orbital aura behind Miu-3250
    ctx.fillStyle = "rgba(245, 194, 231, 0.22)";
    ctx.beginPath();
    ctx.arc(0, 2, 22, 0, Math.PI * 2);
    ctx.fill();
    // Preserve 466x648 ratio cleanly (~36 x 50)
    const dw = 36;
    const dh = 50;
    ctx.drawImage(miuImg, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  function drawArcade(nowMs) {
    if (!arcadeCtx) return;
    const ctx = arcadeCtx;
    ctx.save();
    ctx.setTransform(arcadeDpr, 0, 0, arcadeDpr, 0, 0);

    // Screen shake offset
    if (game.shake > 0.2) {
      const sx = (Math.random() - 0.5) * game.shake;
      const sy = (Math.random() - 0.5) * game.shake;
      ctx.translate(sx, sy);
    }

    // Deep Catppuccin space backdrop
    ctx.fillStyle = "#0b0c17";
    ctx.fillRect(0, 0, AW, AH);

    // Scrolling subtle retro pixel grid
    const gridOff = (nowMs * 0.045) % 36;
    ctx.strokeStyle = "rgba(198, 160, 246, 0.075)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= AW; x += 36) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, AH);
    }
    for (let y = gridOff; y <= AH; y += 36) {
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(AW, Math.round(y) + 0.5);
    }
    ctx.stroke();

    // Stars
    for (let i = 0; i < game.stars.length; i++) {
      const s = game.stars[i];
      ctx.globalAlpha = s.a;
      ctx.fillStyle = s.c;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.s, s.s);
    }
    ctx.globalAlpha = 1;

    // Shockwaves
    for (let i = 0; i < game.shockwaves.length; i++) {
      const sw = game.shockwaves[i];
      const a = clamp(sw.life / sw.maxLife, 0, 1);
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = a * 0.85;
      ctx.lineWidth = 3 + a * 4;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Sweeping magenta scanlines
    for (let i = 0; i < game.scanlines.length; i++) {
      const sc = game.scanlines[i];
      if (sc.warn > 0) {
        const blink = Math.floor(nowMs / 90) % 2 === 0 ? 0.85 : 0.35;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 24, 184, ${blink})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        if (sc.horizontal) {
          ctx.moveTo(0, sc.pos);
          ctx.lineTo(AW, sc.pos);
        } else {
          ctx.moveTo(sc.pos, 0);
          ctx.lineTo(sc.pos, AH);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#f5c2e7";
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        if (sc.horizontal) {
          ctx.fillText("⚠ SCANLINE · SAFE GAP ▼", sc.gapPos, sc.pos - 8);
        } else {
          ctx.fillText("⚠ SCAN", sc.pos, Math.max(36, sc.gapPos - sc.gapHalf - 8));
        }
        ctx.restore();
      } else {
        ctx.save();
        ctx.fillStyle = "rgba(255, 24, 184, 0.78)";
        ctx.shadowColor = "#ff18b8";
        ctx.shadowBlur = 12;
        if (sc.horizontal) {
          const y0 = sc.pos - sc.thickness / 2;
          const leftW = Math.max(0, sc.gapPos - sc.gapHalf);
          const rightX = Math.min(AW, sc.gapPos + sc.gapHalf);
          ctx.fillRect(0, y0, leftW, sc.thickness);
          ctx.fillRect(rightX, y0, Math.max(0, AW - rightX), sc.thickness);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, sc.pos - 1.5, leftW, 3);
          ctx.fillRect(rightX, sc.pos - 1.5, Math.max(0, AW - rightX), 3);
        } else {
          const x0 = sc.pos - sc.thickness / 2;
          const topH = Math.max(0, sc.gapPos - sc.gapHalf);
          const botY = Math.min(AH, sc.gapPos + sc.gapHalf);
          ctx.fillRect(x0, 0, sc.thickness, topH);
          ctx.fillRect(x0, botY, sc.thickness, Math.max(0, AH - botY));
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(sc.pos - 1.5, 0, 3, topH);
          ctx.fillRect(sc.pos - 1.5, botY, 3, Math.max(0, AH - botY));
        }
        ctx.restore();
      }
    }

    // Auto-pulse player bolts
    for (let i = 0; i < game.bolts.length; i++) {
      const bl = game.bolts[i];
      ctx.fillStyle = bl.color;
      ctx.fillRect(Math.round(bl.x - 2), Math.round(bl.y - 8), 4, 14);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(Math.round(bl.x - 1), Math.round(bl.y - 6), 2, 8);
    }

    // Pickups: 250 KB shards, Teal shields, Boss core charges
    for (let i = 0; i < game.pickups.length; i++) {
      const pk = game.pickups[i];
      const bob = Math.sin(pk.pulse) * 2.5;
      ctx.save();
      ctx.translate(Math.round(pk.x), Math.round(pk.y + bob));
      if (pk.kind === "shard") {
        ctx.fillStyle = "rgba(245, 194, 231, 0.22)";
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f5c2e7";
        ctx.fillRect(-13, -9, 26, 18);
        ctx.fillStyle = "#181926";
        ctx.fillRect(-11, -7, 22, 14);
        ctx.fillStyle = "#f5c2e7";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("250K", 0, 0.5);
      } else if (pk.kind === "shield") {
        ctx.strokeStyle = "#8bd5ca";
        ctx.lineWidth = 2.5;
        ctx.fillStyle = "rgba(139, 213, 202, 0.2)";
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3 - Math.PI / 6;
          const rx = Math.cos(a) * 14;
          const ry = Math.sin(a) * 14;
          if (k === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#8bd5ca";
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("✦", 0, 1);
      } else if (pk.kind === "core") {
        ctx.strokeStyle = "#eed49f";
        ctx.lineWidth = 2.5;
        ctx.fillStyle = "rgba(238, 212, 159, 0.26)";
        ctx.beginPath();
        ctx.arc(0, 0, 15 + Math.sin(pk.pulse * 1.5) * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#eed49f";
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⚡", 0, 0.5);
      }
      ctx.restore();
    }

    // Hazards: Glitch 404 blocks, Aimed packets, Boss orbs
    for (let i = 0; i < game.hazards.length; i++) {
      const h = game.hazards[i];
      ctx.save();
      if (h.kind === "block404") {
        const jx = Math.sin(h.jitter) * 1.6;
        const x0 = Math.round(h.x - h.w / 2 + jx);
        const y0 = Math.round(h.y - h.h / 2);
        // Chromatic glitch ghost
        ctx.fillStyle = "rgba(139, 213, 202, 0.28)";
        ctx.fillRect(x0 - 2, y0, h.w, h.h);
        ctx.fillStyle = "#1a1b2a";
        ctx.fillRect(x0, y0, h.w, h.h);
        ctx.strokeStyle = h.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(x0 + 1, y0 + 1, h.w - 2, h.h - 2);
        ctx.fillStyle = h.color;
        ctx.font = "bold 12px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("404", Math.round(h.x + jx), Math.round(h.y + 0.5));
      } else if (h.kind === "packet") {
        ctx.translate(h.x, h.y);
        ctx.rotate(h.rot + Math.PI / 4);
        ctx.fillStyle = "#f5a97f";
        ctx.fillRect(-7, -7, 14, 14);
        ctx.fillStyle = "#ed8796";
        ctx.fillRect(-4, -4, 8, 8);
      } else {
        ctx.fillStyle = h.color;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(h.x, h.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Boss: ERR_404 Glitch Core
    if (game.boss) {
      const b = game.boss;
      const pulse = Math.sin(b.phase * 6) * 3;
      ctx.save();
      ctx.translate(Math.round(b.x), Math.round(b.y));
      // Outer glitch ring
      ctx.strokeStyle = b.hitFlash > 0 ? "#ffffff" : "#ed8796";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 38 + pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Pixel core box
      ctx.fillStyle = b.hitFlash > 0 ? "#eed49f" : "#24273a";
      ctx.fillRect(-34, -22, 68, 44);
      ctx.strokeStyle = "#c6a0f6";
      ctx.lineWidth = 2;
      ctx.strokeRect(-34, -22, 68, 44);

      ctx.fillStyle = b.hitFlash > 0 ? "#181926" : "#ed8796";
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("ERR_404", 0, -4);
      ctx.fillStyle = b.hitFlash > 0 ? "#181926" : "#f5c2e7";
      ctx.font = "bold 9px monospace";
      ctx.fillText("GLITCH CORE", 0, 10);
      ctx.restore();

      // Top Boss HP Bar
      const bw = 260;
      const bx = (AW - bw) / 2;
      const ratio = clamp(b.hp / b.maxHp, 0, 1);
      ctx.fillStyle = "rgba(24, 25, 38, 0.88)";
      ctx.fillRect(bx - 4, 14, bw + 8, 22);
      ctx.strokeStyle = "rgba(237, 135, 150, 0.7)";
      ctx.strokeRect(bx - 4, 14, bw + 8, 22);
      ctx.fillStyle = "#ed8796";
      ctx.fillRect(bx, 18, Math.round(bw * ratio), 14);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 10px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`BOSS ERR_404 · ${Math.ceil(ratio * 100)}%`, AW / 2, 28.5);
    }

    // Player ship (blink softly during invuln)
    if (game.mode !== "title") {
      const blinkSkip = game.invuln > 0 && Math.floor(nowMs / 75) % 2 === 0;
      if (!blinkSkip) {
        const tilt = clamp(game.player.vx / 1400, -0.22, 0.22);
        if (game.pilot === "miu") drawMiuPilot(ctx, game.player.x, game.player.y, tilt);
        else drawPixelCat(ctx, game.player.x, game.player.y, tilt);
      }

      // Shield ring
      if (game.shield) {
        ctx.save();
        ctx.strokeStyle = "#8bd5ca";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#8bd5ca";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(game.player.x, game.player.y, 24 + Math.sin(nowMs * 0.01) * 1.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Tiny crisp danmaku core dot so dodging feels ultra-fair
      ctx.fillStyle = "#f5c2e7";
      ctx.beginPath();
      ctx.arc(game.player.x, game.player.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(game.player.x, game.player.y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle mobile touch finger tether
    if (pointerIsTouch && pointerRaw && game.mode === "playing") {
      ctx.save();
      ctx.strokeStyle = "rgba(245, 194, 231, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(pointerRaw.x, pointerRaw.y, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (let i = 0; i < game.particles.length; i++) {
      const pt = game.particles[i];
      ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    // Floating score popups
    for (let i = 0; i < game.popups.length; i++) {
      const pop = game.popups[i];
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx.fillStyle = pop.color;
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;

    // Screen flash
    if (game.flash > 0.01) {
      ctx.fillStyle = game.flashColor;
      ctx.globalAlpha = game.flash * 0.28;
      ctx.fillRect(0, 0, AW, AH);
      ctx.globalAlpha = 1;
    }

    // In-canvas golden ACE celebration banner
    if (game.aceBannerTimer > 0 && game.mode === "playing") {
      const a = Math.min(1, game.aceBannerTimer);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = "rgba(24, 25, 38, 0.9)";
      ctx.fillRect(36, 52, AW - 72, 46);
      ctx.strokeStyle = "#eed49f";
      ctx.lineWidth = 2;
      ctx.strokeRect(36, 52, AW - 72, 46);
      ctx.fillStyle = "#eed49f";
      ctx.font = "bold 14px monospace";
      ctx.textAlign = "center";
      ctx.fillText("★ ARCADE ACE UNLOCKED ★", AW / 2, 72);
      ctx.fillStyle = "#f5c2e7";
      ctx.font = "11px monospace";
      ctx.fillText(t("ORBITAL PASS 已获永久金牌印章!", "Gold Medal stamped on ORBITAL PASS!"), AW / 2, 89);
      ctx.restore();
    }

    // Overlays: Title / Paused / Game Over
    if (game.mode === "title" || game.mode === "paused" || game.mode === "gameover") {
      ctx.fillStyle = "rgba(11, 12, 23, 0.72)";
      ctx.fillRect(0, 0, AW, AH);

      const boxW = AW - 64;
      const boxH = game.mode === "gameover" ? 268 : 240;
      const bx = 32;
      const by = (AH - boxH) / 2;
      ctx.fillStyle = "rgba(24, 25, 38, 0.94)";
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = game.mode === "gameover" ? "#ed8796" : "#f5c2e7";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, boxW, boxH);

      ctx.textAlign = "center";
      if (game.mode === "title") {
        ctx.fillStyle = "#f5c2e7";
        ctx.font = "bold 24px monospace";
        ctx.fillText("ORBITAL BREACH", AW / 2, by + 50);
        ctx.fillStyle = "#8bd5ca";
        ctx.font = "bold 13px monospace";
        ctx.fillText(t("轨道弹幕避险 · 60FPS PIXEL ARCADE", "60FPS PIXEL BULLET-DODGE ARCADE"), AW / 2, by + 76);

        ctx.fillStyle = "#cad3f5";
        ctx.font = "12.5px monospace";
        ctx.fillText(t("躲避 404 故障块与扫描线 · 收集 250KB 碎片", "Dodge 404 glitches & scanlines · Collect 250KB"), AW / 2, by + 114);
        ctx.fillText(t("每 25s 遭遇 ERR_404 核心 · 满 500 分解锁金牌", "ERR_404 Boss every 25s · 500+ pts unlocks ACE"), AW / 2, by + 136);

        // Draw preview of chosen pilot
        if (game.pilot === "miu") drawMiuPilot(ctx, AW / 2, by + 178, 0);
        else drawPixelCat(ctx, AW / 2, by + 178, 0);

        ctx.fillStyle = "#eed49f";
        ctx.font = "bold 13px monospace";
        ctx.fillText(t("[ 点击画布或按 ENTER 开始任务 ]", "[ TAP CANVAS OR PRESS ENTER TO LAUNCH ]"), AW / 2, by + 220);
      } else if (game.mode === "paused") {
        ctx.fillStyle = "#8aadf4";
        ctx.font = "bold 24px monospace";
        ctx.fillText(t("任务已暂停", "MISSION PAUSED"), AW / 2, by + 76);
        ctx.fillStyle = "#cad3f5";
        ctx.font = "13px monospace";
        ctx.fillText(`${t("当前得分", "SCORE")}: ${Math.floor(game.score)}`, AW / 2, by + 124);
        ctx.fillStyle = "#f5c2e7";
        ctx.font = "bold 13px monospace";
        ctx.fillText(t("[ 点击画布或按 P / ENTER 继续 ]", "[ TAP CANVAS OR PRESS P / ENTER ]"), AW / 2, by + 178);
      } else {
        ctx.fillStyle = "#ed8796";
        ctx.font = "bold 24px monospace";
        ctx.fillText("SIGNAL LOST // GAME OVER", AW / 2, by + 50);
        ctx.fillStyle = "#cad3f5";
        ctx.font = "bold 18px monospace";
        ctx.fillText(`${t("本局得分", "SCORE")}: ${Math.floor(game.score)}   ·   ${t("最高", "BEST")}: ${game.best}`, AW / 2, by + 96);
        ctx.fillStyle = "#8bd5ca";
        ctx.font = "12.5px monospace";
        ctx.fillText(
          t(
            `存活 ${Math.floor(game.elapsed)}s · 击碎 Boss ×${game.bossDefeated}`,
            `Survived ${Math.floor(game.elapsed)}s · Bosses Shattered ×${game.bossDefeated}`
          ),
          AW / 2,
          by + 130
        );
        if (game.ace) {
          ctx.fillStyle = "#eed49f";
          ctx.font = "bold 13px monospace";
          ctx.fillText(
            game.aceJustUnlocked
              ? t("★ 新解锁 ARCADE ACE！ORBITAL PASS 已盖章 ★", "★ NEW: ARCADE ACE STAMPED ON ORBITAL PASS ★")
              : t("★ 已持有 ARCADE ACE 金牌印章 ★", "★ ARCADE ACE MEDAL HOLDER ★"),
            AW / 2,
            by + 168
          );
        } else {
          ctx.fillStyle = "#a5adcb";
          ctx.font = "12px monospace";
          ctx.fillText(
            t("提示：满 500 分或击碎 ERR_404 核心解锁登机牌金牌", "Tip: Reach 500 pts or shatter ERR_404 Core for ACE medal"),
            AW / 2,
            by + 168
          );
        }
        ctx.fillStyle = "#f5c2e7";
        ctx.font = "bold 13.5px monospace";
        ctx.fillText(t("[ 点击画布或按 ENTER 再来一局 ]", "[ TAP CANVAS OR PRESS ENTER TO RETRY ]"), AW / 2, by + 224);
      }
    }

    ctx.restore();
  }

  function arcadeTick(ts) {
    if (!arcadeOpen || document.hidden) {
      arcadeRaf = 0;
      return;
    }
    if (!arcadeLastTs) arcadeLastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - arcadeLastTs) / 1000));
    arcadeLastTs = ts;

    updateArcade(dt);
    drawArcade(ts);
    updateArcadeLiveHud(ts);

    arcadeRaf = requestAnimationFrame(arcadeTick);
  }

  let lastHudSyncMs = 0;
  function updateArcadeLiveHud(ts) {
    if (ts - lastHudSyncMs < 110) return;
    lastHudSyncMs = ts;
    if (!arcadeOverlay) return;
    const scoreEl = arcadeOverlay.querySelector("[data-arc-score]");
    const bestEl = arcadeOverlay.querySelector("[data-arc-best]");
    const hpEl = arcadeOverlay.querySelector("[data-arc-hp]");
    const comboEl = arcadeOverlay.querySelector("[data-arc-combo]");
    const pulseBtn = arcadeOverlay.querySelector("[data-arc-pulse]");
    if (scoreEl) scoreEl.textContent = String(Math.floor(game.score));
    if (bestEl) bestEl.textContent = String(game.best);
    if (hpEl) {
      const hearts = "♥".repeat(Math.max(0, game.hp)) + "♡".repeat(Math.max(0, game.maxHp - game.hp));
      hpEl.textContent = game.shield ? `${hearts} 🛡️` : hearts;
    }
    if (comboEl) comboEl.textContent = `×${game.combo}`;
    if (pulseBtn) {
      const ready = game.pulseCd <= 0.02;
      const pct = Math.round((1 - game.pulseCd / game.pulseMaxCd) * 100);
      pulseBtn.classList.toggle("ready", ready && game.mode === "playing");
      pulseBtn.classList.toggle("cooling", !ready);
      pulseBtn.textContent = ready
        ? t("⚡ 脉冲弹 READY", "⚡ OVERDRIVE READY")
        : t(`⚡ 充能中 ${pct}%`, `⚡ CHARGING ${pct}%`);
    }
  }

  function syncArcadeHud() {
    if (!arcadeOverlay) return;
    const titleEl = arcadeOverlay.querySelector("[data-arc-title]");
    const subEl = arcadeOverlay.querySelector("[data-arc-sub]");
    const closeBtn = arcadeOverlay.querySelector("[data-arc-close]");
    const startBtn = arcadeOverlay.querySelector("[data-arc-start]");
    const muteBtn = arcadeOverlay.querySelector("[data-arc-mute]");
    const acePill = arcadeOverlay.querySelector("[data-arc-ace-pill]");
    const helpEl = arcadeOverlay.querySelector("[data-arc-help]");
    const pilotCat = arcadeOverlay.querySelector('[data-arc-pilot="cat"]');
    const pilotMiu = arcadeOverlay.querySelector('[data-arc-pilot="miu"]');

    if (titleEl) titleEl.textContent = t("ORBITAL BREACH · 轨道弹幕避险", "ORBITAL BREACH · Pixel Arcade");
    if (subEl) subEl.textContent = t("60FPS 纯静态像素弹幕 · 满 500 分或破 Boss 获登机牌金牌", "60fps Pixel Shmup · 500+ pts or Boss Kill = Gold Pass Medal");
    if (closeBtn) closeBtn.setAttribute("aria-label", t("关闭街机", "Close Arcade"));
    if (startBtn) {
      startBtn.textContent =
        game.mode === "playing"
          ? t("⏸ 暂停", "⏸ Pause")
          : game.mode === "paused"
          ? t("▶ 继续", "▶ Resume")
          : t("▶ 开始游戏", "▶ Start Run");
    }
    if (muteBtn) {
      muteBtn.textContent = sfxMuted ? t("🔇 静音", "🔇 Muted") : t("🔊 8-Bit 音效", "🔊 8-Bit SFX");
      muteBtn.classList.toggle("active", !sfxMuted);
    }
    if (acePill) {
      acePill.hidden = !game.ace;
      acePill.textContent = t("★ ARCADE ACE 已盖章", "★ ARCADE ACE STAMPED");
    }
    if (pilotCat) {
      pilotCat.textContent = t("🐱 像素小猫", "🐱 Pixel Cat");
      pilotCat.classList.toggle("active", game.pilot === "cat");
    }
    if (pilotMiu) {
      pilotMiu.textContent = t("🐾 未寻 Miu-3250", "🐾 Miu-3250");
      pilotMiu.classList.toggle("active", game.pilot === "miu");
    }
    if (helpEl) {
      helpEl.innerHTML = t(
        "<strong>桌面</strong>：<code>WASD</code> / 方向键移动 · <code>Space</code> 释放脉冲弹 · <code>P</code> 暂停<br><strong>触屏</strong>：直接在画布拖拽飞行（自动上偏防遮挡）+ 点按下方 <code>⚡ 脉冲弹</code>",
        "<strong>Desktop</strong>: <code>WASD</code> / Arrows move · <code>Space</code> Overdrive Pulse · <code>P</code> Pause<br><strong>Touch</strong>: Drag anywhere on canvas (auto thumb offset) + tap <code>⚡ OVERDRIVE</code>"
      );
    }
    updateArcadeLiveHud(performance.now() + 200);
  }

  function canvasPointFromEvent(canvas, e, logicalW, logicalH) {
    const rect = canvas.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ry = (e.clientY - rect.top) / Math.max(1, rect.height);
    return { x: rx * logicalW, y: ry * logicalH };
  }

  function buildArcadeDom() {
    if (arcadeOverlay) return arcadeOverlay;
    const ov = document.createElement("div");
    ov.id = "arcade-overlay";
    ov.className = "pro-overlay";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-hidden", "true");
    ov.inert = true;

    ov.innerHTML = `
      <div class="pro-card arcade-card">
        <div class="pro-header">
          <div class="pro-title-wrap">
            <span class="pro-badge">🕹️ V26 ARCADE</span>
            <div>
              <h2 class="pro-title" data-arc-title>ORBITAL BREACH · 轨道弹幕避险</h2>
              <p class="pro-sub" data-arc-sub></p>
            </div>
          </div>
          <div class="pro-head-actions">
            <span class="arcade-ace-banner" data-arc-ace-pill hidden>★ ARCADE ACE</span>
            <button type="button" class="pro-close" data-arc-close title="Esc">✕</button>
          </div>
        </div>
        <div class="pro-body arcade-body">
          <div class="arcade-layout">
            <div class="arcade-stage">
              <div class="arcade-hud">
                <div class="arcade-hud-item"><span>SCORE</span><strong data-arc-score>0</strong></div>
                <div class="arcade-hud-item"><span>BEST</span><strong data-arc-best>0</strong></div>
                <div class="arcade-hud-item"><span>HP</span><strong data-arc-hp>♥♥♥</strong></div>
                <div class="arcade-hud-item"><span>COMBO</span><strong data-arc-combo>×1</strong></div>
              </div>
              <canvas class="arcade-canvas" width="${AW}" height="${AH}" aria-label="Orbital Breach Arcade Canvas"></canvas>
              <div class="arcade-controls">
                <button type="button" class="pro-btn arcade-pulse-btn" data-arc-pulse>⚡ OVERDRIVE</button>
                <button type="button" class="pro-btn pro-btn-primary" data-arc-start>▶ Start</button>
                <button type="button" class="pro-btn" data-arc-mute>🔊 SFX</button>
              </div>
            </div>
            <aside class="arcade-side">
              <div class="arcade-panel">
                <div class="arcade-panel-kicker">PILOT SELECT</div>
                <div class="arcade-pilot-row">
                  <button type="button" class="arcade-pilot-btn" data-arc-pilot="cat">🐱 像素小猫</button>
                  <button type="button" class="arcade-pilot-btn" data-arc-pilot="miu">🐾 未寻 Miu-3250</button>
                </div>
              </div>
              <div class="arcade-panel">
                <div class="arcade-panel-kicker">CONTROLS &amp; BRIEF</div>
                <p class="arcade-help" data-arc-help></p>
              </div>
              <div class="arcade-panel arcade-legend-box">
                <div class="arcade-legend-row"><i style="background:#f5c2e7"></i><span>250 KB Shard (+25 × Combo)</span></div>
                <div class="arcade-legend-row"><i style="background:#8bd5ca"></i><span>Teal Shield (Absorbs 1 Hit)</span></div>
                <div class="arcade-legend-row"><i style="background:#eed49f"></i><span>Boss Core Charge (⚡ 3x Shatter)</span></div>
                <div class="arcade-legend-row"><i style="background:#ed8796"></i><span>404 Glitch / Scanline / ERR_404</span></div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(ov);
    arcadeOverlay = ov;
    arcadeCanvas = ov.querySelector(".arcade-canvas");
    arcadeCtx = arcadeCanvas.getContext("2d");
    arcadeDpr = Math.min(window.devicePixelRatio || 1, 2);
    arcadeCanvas.width = AW * arcadeDpr;
    arcadeCanvas.height = AH * arcadeDpr;

    // Backdrop click closes
    ov.addEventListener("click", (e) => {
      if (e.target === ov) closeArcade();
    });

    // Buttons
    ov.querySelector("[data-arc-close]").addEventListener("click", closeArcade);
    ov.querySelector("[data-arc-start]").addEventListener("click", () => {
      if (game.mode === "playing") {
        game.mode = "paused";
        syncArcadeHud();
      } else if (game.mode === "paused") {
        game.mode = "playing";
        arcadeLastTs = performance.now();
        syncArcadeHud();
      } else {
        resetArcadeRun();
      }
    });

    const pulseBtn = ov.querySelector("[data-arc-pulse]");
    pulseBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      triggerOverdrivePulse();
    });
    pulseBtn.addEventListener("click", (e) => {
      if (e.detail === 0) triggerOverdrivePulse();
    });

    ov.querySelector("[data-arc-mute]").addEventListener("click", () => {
      sfxMuted = !sfxMuted;
      storageSet(KEY_MUTE, sfxMuted ? "1" : "0");
      if (sfxMuted) suspendSfxCtx();
      else playSfx("click");
      syncArcadeHud();
    });

    ov.querySelectorAll("[data-arc-pilot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.getAttribute("data-arc-pilot") === "miu" ? "miu" : "cat";
        game.pilot = chosen;
        storageSet(KEY_PILOT, chosen);
        if (chosen === "miu") ensureMiuSprite();
        playSfx("click");
        syncArcadeHud();
        drawArcade(performance.now());
      });
    });

    // Canvas touch / mouse finger-drag steering with thumb offset!
    arcadeCanvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (game.mode === "title" || game.mode === "gameover") {
        resetArcadeRun();
      } else if (game.mode === "paused") {
        game.mode = "playing";
        arcadeLastTs = performance.now();
        syncArcadeHud();
      }
      activePointerId = e.pointerId;
      pointerIsTouch = e.pointerType === "touch";
      try {
        arcadeCanvas.setPointerCapture(e.pointerId);
      } catch (_) {}
      const pt = canvasPointFromEvent(arcadeCanvas, e, AW, AH);
      pointerRaw = pt;
      const offsetY = pointerIsTouch ? 48 : 0;
      pointerTarget = { x: clamp(pt.x, 22, AW - 22), y: clamp(pt.y - offsetY, 44, AH - 28) };
    });

    arcadeCanvas.addEventListener("pointermove", (e) => {
      if (activePointerId !== e.pointerId) return;
      e.preventDefault();
      const pt = canvasPointFromEvent(arcadeCanvas, e, AW, AH);
      pointerRaw = pt;
      const offsetY = pointerIsTouch ? 48 : 0;
      pointerTarget = { x: clamp(pt.x, 22, AW - 22), y: clamp(pt.y - offsetY, 44, AH - 28) };
    });

    const releasePointer = (e) => {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;
      pointerTarget = null;
      pointerRaw = null;
      pointerIsTouch = false;
      try {
        arcadeCanvas.releasePointerCapture(e.pointerId);
      } catch (_) {}
    };
    arcadeCanvas.addEventListener("pointerup", releasePointer);
    arcadeCanvas.addEventListener("pointercancel", releasePointer);

    if (game.pilot === "miu") ensureMiuSprite();
    syncArcadeHud();
    return ov;
  }

  function openArcade() {
    if (globeOpen) closeGlobe();
    closeOtherProModules();
    const ov = buildArcadeDom();
    if (arcadeOpen) return;
    arcadeLastFocus = document.activeElement;
    arcadeOpen = true;
    game.best = getBestScore();
    game.ace = isArcadeAce();
    ov.inert = false;
    ov.setAttribute("aria-hidden", "false");
    ov.classList.add("open");
    syncBodyLock();
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    syncArcadeHud();
    arcadeLastTs = 0;
    if (!arcadeRaf) arcadeRaf = requestAnimationFrame(arcadeTick);
    const closeBtn = ov.querySelector("[data-arc-close]");
    if (closeBtn) setTimeout(() => closeBtn.focus({ preventScroll: true }), 40);
  }

  function closeArcade() {
    if (!arcadeOpen || !arcadeOverlay) return;
    arcadeOpen = false;
    if (game.mode === "playing") game.mode = "paused";
    if (arcadeRaf) {
      cancelAnimationFrame(arcadeRaf);
      arcadeRaf = 0;
    }
    suspendSfxCtx();
    activePointerId = null;
    pointerTarget = null;
    pointerRaw = null;
    for (const k in keys) delete keys[k];
    arcadeOverlay.classList.remove("open");
    arcadeOverlay.inert = true;
    arcadeOverlay.setAttribute("aria-hidden", "true");
    syncBodyLock();
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    if (arcadeLastFocus && typeof arcadeLastFocus.focus === "function" && document.contains(arcadeLastFocus)) {
      try {
        arcadeLastFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    arcadeLastFocus = null;
  }

  /* ========================================================================
     PART A2: 🛰️ 3D Real-Time Day/Night Orbital Globe (#globe-overlay)
     ======================================================================== */
  // Compact realistic continent polygons ([lonDeg, latDeg] rings)
  const CONTINENTS = [
    // North America
    [
      [-166, 60], [-162, 70], [-135, 70], [-110, 68], [-94, 62], [-82, 62],
      [-78, 52], [-64, 58], [-55, 52], [-66, 44], [-75, 36], [-80, 26],
      [-83, 30], [-90, 29], [-97, 26], [-96, 19], [-88, 21], [-84, 10],
      [-79, 8], [-85, 11], [-94, 16], [-105, 20], [-111, 24], [-117, 32],
      [-124, 41], [-126, 49], [-136, 57], [-152, 60], [-166, 60],
    ],
    // Greenland
    [
      [-52, 60], [-42, 60], [-32, 68], [-18, 76], [-24, 82], [-50, 82], [-68, 76], [-56, 68], [-52, 60],
    ],
    // South America
    [
      [-79, 9], [-72, 12], [-61, 10], [-50, 1], [-35, -6], [-38, -14],
      [-41, -22], [-49, -28], [-54, -34], [-63, -40], [-67, -54], [-73, -53],
      [-74, -42], [-71, -30], [-71, -18], [-81, -5], [-79, 2], [-79, 9],
    ],
    // Eurasia (Europe + Asia)
    [
      [-9, 37], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [10, 58],
      [6, 62], [16, 69], [30, 71], [44, 68], [62, 70], [82, 73], [106, 76],
      [135, 72], [168, 66], [174, 62], [162, 56], [142, 54], [136, 44],
      [129, 36], [126, 38], [122, 40], [121, 31], [116, 23], [108, 20],
      [109, 12], [103, 2], [100, 13], [96, 17], [90, 22], [80, 8],
      [73, 20], [67, 25], [56, 26], [50, 29], [44, 13], [35, 29],
      [34, 36], [26, 39], [23, 37], [15, 38], [12, 44], [5, 43],
      [-5, 36], [-9, 37],
    ],
    // UK & Ireland
    [[-8, 51], [-6, 58], [1, 58], [2, 51], [-5, 50], [-8, 51]],
    // Japan
    [[130, 31], [135, 34], [141, 36], [145, 44], [140, 44], [136, 37], [130, 33], [130, 31]],
    // Indonesia / Maritime SE Asia
    [[96, 5], [105, -6], [118, -8], [128, -4], [118, 2], [106, 0], [96, 5]],
    // Africa
    [
      [-17, 15], [-13, 28], [-6, 36], [10, 37], [15, 32], [25, 32], [33, 31],
      [39, 21], [43, 12], [51, 11], [45, 2], [40, -10], [35, -24], [28, -33],
      [19, -35], [14, -22], [12, -6], [9, 4], [-7, 5], [-16, 11], [-17, 15],
    ],
    // Madagascar
    [[44, -25], [47, -25], [50, -13], [47, -14], [44, -20], [44, -25]],
    // Australia
    [
      [114, -22], [122, -17], [131, -12], [137, -13], [142, -11], [148, -20],
      [153, -28], [150, -37], [141, -38], [132, -32], [115, -34], [113, -26], [114, -22],
    ],
    // New Zealand
    [[167, -46], [174, -41], [178, -37], [174, -35], [170, -43], [167, -46]],
    // Antarctica
    [
      [-180, -72], [-120, -74], [-60, -65], [-20, -71], [40, -69],
      [100, -67], [160, -72], [180, -74], [180, -88], [-180, -88], [-180, -72],
    ],
  ];

  // Real world major cities for glowing night-side lights!
  const WORLD_CITIES = [
    [39.9, 116.4, 1], [31.2, 121.5, 1], [22.3, 114.2, 1], [25.0, 121.5, 0],
    [30.6, 104.1, 0], [34.3, 108.9, 0], [23.1, 113.3, 1], [35.7, 139.7, 1],
    [37.6, 127.0, 1], [1.3, 103.8, 1], [13.7, 100.5, 0], [28.6, 77.2, 1],
    [19.1, 72.9, 1], [25.2, 55.3, 1], [55.8, 37.6, 1], [41.0, 29.0, 1],
    [51.5, -0.1, 1], [48.9, 2.3, 1], [52.5, 13.4, 0], [40.4, -3.7, 0],
    [41.9, 12.5, 0], [59.3, 18.1, 0], [30.0, 31.2, 1], [6.5, 3.4, 0],
    [-26.2, 28.0, 0], [-33.9, 151.2, 1], [-37.8, 145.0, 0], [40.7, -74.0, 1],
    [37.8, -122.4, 1], [34.1, -118.2, 1], [41.9, -87.6, 0], [43.7, -79.4, 0],
    [47.6, -122.3, 0], [19.4, -99.1, 1], [-23.5, -46.6, 1], [-34.6, -58.4, 1],
    [-12.0, -77.0, 0], [4.7, -74.1, 0], [-6.2, 106.8, 1], [14.6, 121.0, 0],
  ];

  // 9 clickable orbiting project nodes + 2 station satellites (11 orbiting satellites + 1 ground beacon)
  const GLOBE_NODES = [
    {
      id: "beijing",
      kind: "ground",
      lat: 39.9,
      lon: 116.4,
      color: "#f5c2e7",
      label: "CXESTY GROUND",
      titleZh: "北京地面站 · CXESTY GROUND",
      titleEn: "Beijing Ground Station · CXESTY GROUND",
      repo: "39.9°N, 116.4°E · UTC+8",
      descZh: "Catppuccin Orbital Station 地面主信标节点，实时追踪地球昼夜晨昏线与北京太阳高度角。",
      descEn: "Primary ground beacon for Catppuccin Orbital Station, tracking real-time UTC solar terminator & Beijing elevation.",
      tags: ["UTC+8", "CN-OPT", "Ground Beacon"],
      url: "https://github.com/ttdssb",
    },
    {
      id: "cxesty-sat",
      kind: "sat",
      alt: 1.21,
      incl: 48 * DEG,
      raan: 20 * DEG,
      speed: 0.28,
      phase0: 0.4,
      color: "#8bd5ca",
      label: "CXESTY-SAT",
      titleZh: "CXESTY-SAT · 轨道中继卫星",
      titleEn: "CXESTY-SAT · Orbital Relay",
      repo: "LEO · 540 km · INCL 48°",
      descZh: "站点主中继卫星，维护全站纯静态零墙外依赖、PJAX 黑胶不断音与 Service Worker 离线同步。",
      descEn: "Primary station relay maintaining pure-static zero-CDN delivery, seamless PJAX audio, and offline SW cache.",
      tags: ["LEO Relay", "Pure Static", `SW v${VER}`],
      url: "https://github.com/ttdssb/cxesty",
    },
    {
      id: "miu-3250",
      kind: "sat",
      alt: 1.27,
      incl: -38 * DEG,
      raan: 140 * DEG,
      speed: -0.22,
      phase0: 2.2,
      color: "#f5c2e7",
      label: "MIU-3250",
      titleZh: "未寻 MIU-3250 · 扇区 3-250 观测器",
      titleEn: "Miu-3250 · Sector 3-250 Probe",
      repo: "SECTOR 3-250 · 250 KB RAM",
      descZh: "低电量二次元网核观测卫星，携带白大褂口袋里的磁带与像素猫，在轨道外围静默巡航。",
      descEn: "Low-battery 250 KB webcore observer satellite drifting on retrograde orbit with pixel cat & cassette.",
      tags: ["Sector 3-250", "250 KB", "OC Probe"],
      url: "miu/",
      internal: true,
    },
    {
      id: "perflite-rs",
      kind: "project",
      alt: 1.33,
      incl: 32 * DEG,
      raan: 52 * DEG,
      speed: 0.14,
      phase0: 0.95,
      color: "#f5c2e7",
      label: "PERFLITE-RS",
      titleZh: "PerfLite-RS · Rust 原生性能监视器",
      titleEn: "PerfLite-RS · Native Rust Telemetry Monitor",
      repo: "ttdssb/perflite-rs",
      descZh: "单文件便携 .exe（Rust + eframe/egui），内置 14 套可切换 UI（4 专业极简 + 4 超极简 + 6 经典含像素 CRT 与萌猫灵动岛）、8 套主题与中英切换，零管理员权限直读 P/E 核、双显卡 NVML/PDH 与 NVMe IOPS。",
      descEn: "Single portable .exe (Rust + eframe/egui) with 14 switchable UI modes (4 Pro Minimal Dense + 4 Ultra-Minimal + 6 Classic incl. Orbital Pixel-CRT & pettable Kitty Dynamic Island), 8 themes, live EN/ZH, and admin-free P/E CPU + dual GPU NVML/PDH + NVMe telemetry.",
      tags: ["Rust", "egui", "14 UI Modes"],
      url: "https://github.com/ttdssb/perflite-rs",
    },
    {
      id: "lan-bridge",
      kind: "project",
      alt: 1.38,
      incl: -44 * DEG,
      raan: 92 * DEG,
      speed: -0.125,
      phase0: 1.65,
      color: "#a6da95",
      label: "LAN-BRIDGE",
      titleZh: "LanBridge · 双机局域网音麦与文件桥",
      titleEn: "LanBridge · Dual-Windows LAN Audio & File Bridge",
      repo: "ttdssb/lan-bridge",
      descZh: "Rust 单文件 100% 本地私网 P2P 工具（零云端零遥测）：基于 WASAPI Process Loopback 实现无回声双向系统音频互通，Shared Mode + VB-Cable 一麦双机共享，支持 4 通道增益、15/30/60ms 抖动缓冲与拖拽文件/剪贴板传输。",
      descEn: "Single-.exe 100% private-LAN P2P bridge in Rust (zero cloud/telemetry): echo-free bidirectional system audio via WASAPI Process Loopback, one-mic-for-two-PCs via Shared Mode + VB-Cable, 4-channel gain + jitter buffer presets & drag-drop file/clipboard sync.",
      tags: ["Rust", "WASAPI", "LAN P2P"],
      url: "https://github.com/ttdssb/lan-bridge",
    },
    {
      id: "voice-dictation",
      kind: "project",
      alt: 1.43,
      incl: 62 * DEG,
      raan: 164 * DEG,
      speed: 0.115,
      phase0: 2.35,
      color: "#8bd5ca",
      label: "VOICE-STT",
      titleZh: "Voice Dictation · 本地 GPU AI 语音输入",
      titleEn: "Voice Dictation · Local GPU AI Dictation",
      repo: "ttdssb/voice-dictation",
      descZh: "100% 离线本地 NVIDIA CUDA GPU 语音输入（默认 Fun-ASR-Nano ~350ms，可选 Qwen3-ASR-1.7B / Whisper），支持 Right Alt 按住说与 F9 Silero VAD 自动感应、~1.5ms Win32 UIA 焦点守卫及不抢焦点磨砂灵动岛 HUD。",
      descEn: "100% offline local NVIDIA CUDA GPU dictation (~350ms Fun-ASR-Nano + Qwen3-ASR-1.7B + Whisper), Push-to-Talk (Right Alt) & Silero VAD Auto-Sense (F9), ~1.5ms Win32 UIA focus guard & non-activating matte-obsidian HUD.",
      tags: ["Python", "CUDA", "Silero VAD"],
      url: "https://github.com/ttdssb/voice-dictation",
    },
    {
      id: "voice-action-router",
      kind: "project",
      alt: 1.34,
      incl: -24 * DEG,
      raan: 214 * DEG,
      speed: 0.132,
      phase0: 3.05,
      color: "#eed49f",
      label: "VOICE-ROUTER",
      titleZh: "Voice Action Router · 语音指令路由器",
      titleEn: "Voice Action Router · Post-STT Desktop & Agent Router",
      repo: "ttdssb/voice-action-router",
      descZh: "零耦合后置语音指令路由器（127.0.0.1:18765，离线静默透传）：<10ms 本地快路径 + OpenAI 兼容多工具 LLM 兜底，内置 7 大 Win11 原子工具并支持直连 Antigravity / Cursor / VS Code / Windsurf Vibe Coding Agent。",
      descEn: "Zero-coupling post-STT voice action router (127.0.0.1:18765, silent passthrough if offline): <10ms local fast-path + OpenAI-compatible multi-tool LLM fallback, 7 atomic Win11 tools & Vibe Coding Agent bridge (Antigravity / Cursor / VS Code / Windsurf).",
      tags: ["Python", "Agent", "7 Win11 Tools"],
      url: "https://github.com/ttdssb/voice-action-router",
    },
    {
      id: "galaxy-portal",
      kind: "project",
      alt: 1.39,
      incl: -34 * DEG,
      raan: 256 * DEG,
      speed: 0.11,
      phase0: 4.25,
      color: "#c6a0f6",
      label: "Galaxy Portal",
      titleZh: "星门 · Galaxy Portal",
      titleEn: "Galaxy Portal · One UI",
      repo: "ttdssb/galaxy-portal",
      descZh: "专为三星 One UI 打造的小米传送门复刻版（免 Root），融合无障碍视图树与纯离线 ML Kit OCR，支持炸词分词与侧屏面板触发。",
      descEn: "Rootless portal utility for Samsung One UI combining accessibility view trees and offline ML Kit OCR with Big Bang text splitting & Edge Panel.",
      tags: ["Kotlin", "One UI", "Offline OCR"],
      url: "https://github.com/ttdssb/galaxy-portal",
    },
    {
      id: "lt-android",
      kind: "project",
      alt: 1.35,
      incl: 56 * DEG,
      raan: 300 * DEG,
      speed: 0.122,
      phase0: 4.95,
      color: "#8bd5ca",
      label: "LightTranslate Android",
      titleZh: "轻译 Android 版",
      titleEn: "LightTranslate Android",
      repo: "ttdssb/light-translate-android",
      descZh: "100% 脱离 GMS 的纯本地离线翻译 App：混元 HY-MT1.5-1.8B 端侧大模型 + Opus-MT ONNX 极速双引擎，直译 33+ 语种。",
      descEn: "100% GMS-free offline Android translator powered by HY-MT1.5-1.8B on-device LLM and Opus-MT ONNX dual engines across 33+ languages.",
      tags: ["Kotlin", "HY-MT 1.8B", "ONNX"],
      url: "https://github.com/ttdssb/light-translate-android",
    },
    {
      id: "lt-desktop",
      kind: "project",
      alt: 1.44,
      incl: -58 * DEG,
      raan: 342 * DEG,
      speed: 0.098,
      phase0: 0.85,
      color: "#8aadf4",
      label: "LightTranslate Desktop",
      titleZh: "轻译桌面版 · LightTranslate",
      titleEn: "LightTranslate Desktop",
      repo: "ttdssb/light-translate",
      descZh: "主打「轻 + 快」的 Windows 离线桌面翻译软件：30ms Argos 极速引擎 + 本地 Ollama Qwen 大模型双切换，支持 RapidOCR 截屏译图。",
      descEn: "Fast offline Windows desktop translator combining 30ms Argos NMT, local Ollama Qwen LLM, zero-clipboard selection, and RapidOCR image translation.",
      tags: ["Python", "Qt6", "RapidOCR"],
      url: "https://github.com/ttdssb/light-translate",
    },
    {
      id: "perflite",
      kind: "project",
      alt: 1.41,
      incl: 20 * DEG,
      raan: 12 * DEG,
      speed: -0.108,
      phase0: 6.05,
      color: "#f5c2e7",
      label: "PerfLite (Py)",
      titleZh: "PerfLite (Python) · Catppuccin Macchiato",
      titleEn: "PerfLite (Python) · Catppuccin Macchiato",
      repo: "ttdssb/catppuccin-perf-monitor",
      descZh: "经典 PySide6 版 Windows 11 桌面全量性能监视器，内置 6 套差异化 UI 一键切换与可摸头萌猫灵动岛，零管理员权限直读 P/E 核与双显卡 NVML。",
      descEn: "Classic PySide6 Windows 11 performance monitor with 6 switchable UI modes, interactive Kitty Dynamic Island, and admin-free PDH + NVML telemetry.",
      tags: ["Python", "PySide6", "6 UI Modes"],
      url: "https://github.com/ttdssb/catppuccin-perf-monitor",
    },
    {
      id: "dotfiles",
      kind: "project",
      alt: 1.36,
      incl: 14 * DEG,
      raan: 126 * DEG,
      speed: -0.116,
      phase0: 0.25,
      color: "#f5a97f",
      label: "Dotfiles",
      titleZh: "Win11 Catppuccin Dotfiles",
      titleEn: "Win11 Catppuccin Dotfiles",
      repo: "ttdssb/dotfiles",
      descZh: "完整的 Windows 11 Catppuccin Macchiato 终端与编辑器配置：含自写 ASCII 小猫 omfetch、渐变 Prompt、亚克力终端与樱花粉 VS Code。",
      descEn: "Complete Windows 11 Catppuccin Macchiato rice featuring custom ASCII kitty omfetch, gradient PowerShell prompt, acrylic terminal, and VS Code Sakura theme.",
      tags: ["PowerShell", "omfetch", "Macchiato"],
      url: "https://github.com/ttdssb/dotfiles",
    },
  ];

  let landDots = null;

  function pointInRing(lon, lat, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0];
      const yi = ring[i][1];
      const xj = ring[j][0];
      const yj = ring[j][1];
      const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function isLand(lonDeg, latDeg) {
    for (let i = 0; i < CONTINENTS.length; i++) {
      if (pointInRing(lonDeg, latDeg, CONTINENTS[i])) return true;
    }
    return false;
  }

  function ensureLandDots() {
    if (landDots) return landDots;
    landDots = [];
    const latStep = 3.8;
    for (let latDeg = -82; latDeg <= 82; latDeg += latStep) {
      const cosL = Math.max(0.18, Math.cos(latDeg * DEG));
      const lonStep = latStep / cosL;
      for (let lonDeg = -180; lonDeg < 180; lonDeg += lonStep) {
        if (isLand(lonDeg, latDeg)) {
          const lat = latDeg * DEG;
          const lon = lonDeg * DEG;
          landDots.push({
            lat,
            lon,
            sinLat: Math.sin(lat),
            cosLat: Math.cos(lat),
          });
        }
      }
    }
    return landDots;
  }

  function computeSunState(date) {
    const startYear = Date.UTC(date.getUTCFullYear(), 0, 0);
    const dayOfYear = (date.getTime() - startYear) / 86400000;
    const subLat = -23.44 * DEG * Math.cos(((2 * Math.PI) / 365.24) * (dayOfYear + 10));
    const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
    let subLon = (12 - utcHours) * 15 * DEG;
    while (subLon > Math.PI) subLon -= Math.PI * 2;
    while (subLon < -Math.PI) subLon += Math.PI * 2;
    const sinSubLat = Math.sin(subLat);
    const cosSubLat = Math.cos(subLat);
    // Beijing (39.9N, 116.4E) solar elevation
    const bjLat = 39.9 * DEG;
    const bjLon = 116.4 * DEG;
    const bjDot = Math.sin(bjLat) * sinSubLat + Math.cos(bjLat) * cosSubLat * Math.cos(bjLon - subLon);
    const bjElevDeg = Math.asin(clamp(bjDot, -1, 1)) * RAD;
    return { subLat, subLon, sinSubLat, cosSubLat, bjElevDeg };
  }

  let globeOverlay = null;
  let globeCanvas = null;
  let globeCtx = null;
  let globeOpen = false;
  let globeRaf = 0;
  let globeLastTs = 0;
  let globeHitTargets = [];
  let globeLastFocus = null;

  const globe = {
    viewLon: 116.4 * DEG,
    viewLat: 24 * DEG,
    velLon: 0,
    velLat: 0,
    zoom: 1.0,
    autoSpin: true,
    targetLon: null,
    targetLat: null,
    selectedId: "beijing",
    dragging: false,
    dragPointerId: null,
    dragStartX: 0,
    dragStartY: 0,
    dragLastX: 0,
    dragLastY: 0,
    dragMoved: false,
    orbitTime: 0,
  };

  function projectGeo(lat, lon, alt, cx, cy, R) {
    const dLon = lon - globe.viewLon;
    const cosLat = Math.cos(lat);
    const x1 = cosLat * Math.sin(dLon) * alt;
    const y1 = Math.sin(lat) * alt;
    const z1 = cosLat * Math.cos(dLon) * alt;
    const cosT = Math.cos(globe.viewLat);
    const sinT = Math.sin(globe.viewLat);
    const x = x1;
    const y = y1 * cosT - z1 * sinT;
    const z = y1 * sinT + z1 * cosT;
    const cam = 4.2;
    const persp = cam / (cam - z);
    return {
      sx: cx + x * R * persp,
      sy: cy - y * R * persp,
      z,
      persp,
    };
  }

  function orbitGeoAt(node, theta) {
    // 3D inclined circular orbit converted to (lat, lon)
    const cosTh = Math.cos(theta);
    const sinTh = Math.sin(theta);
    const sinI = Math.sin(node.incl);
    const cosI = Math.cos(node.incl);
    const lat = Math.asin(clamp(sinTh * sinI, -1, 1));
    const lon = node.raan + Math.atan2(sinTh * cosI, cosTh);
    return { lat, lon };
  }

  function drawGlobe(nowMs) {
    if (!globeCanvas || !globeCtx) return;
    const rect = globeCanvas.getBoundingClientRect();
    const cssW = Math.max(260, Math.round(rect.width));
    const cssH = Math.max(260, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (globeCanvas.width !== cssW * dpr || globeCanvas.height !== cssH * dpr) {
      globeCanvas.width = cssW * dpr;
      globeCanvas.height = cssH * dpr;
    }

    const ctx = globeCtx;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Space background
    const bgGrad = ctx.createRadialGradient(cssW * 0.5, cssH * 0.48, 20, cssW * 0.5, cssH * 0.5, Math.max(cssW, cssH) * 0.72);
    bgGrad.addColorStop(0, "#15182b");
    bgGrad.addColorStop(0.62, "#0d0f1d");
    bgGrad.addColorStop(1, "#080912");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cssW, cssH);

    // Subtle background star specks (deterministic hash)
    ctx.fillStyle = "#cad3f5";
    for (let i = 0; i < 46; i++) {
      const sx = ((i * 197.3) % 1) * cssW;
      const sy = ((i * 311.7) % 1) * cssH;
      ctx.globalAlpha = 0.2 + 0.35 * Math.abs(Math.sin(nowMs * 0.0012 + i));
      ctx.fillRect(sx, sy, i % 3 === 0 ? 2 : 1.5, i % 3 === 0 ? 2 : 1.5);
    }
    ctx.globalAlpha = 1;

    const cx = cssW / 2;
    const cy = cssH / 2;
    const baseR = Math.min(cssW, cssH) * 0.33 * globe.zoom;
    const R = clamp(baseR, 68, Math.min(cssW, cssH) * 0.48);

    const sun = computeSunState(new Date());

    // 1. Back-half orbital rings (behind globe)
    const orbitNodes = GLOBE_NODES.filter((n) => n.kind === "sat" || n.kind === "project");
    for (let i = 0; i < orbitNodes.length; i++) {
      const n = orbitNodes[i];
      ctx.strokeStyle = n.color;
      ctx.lineWidth = n.id === globe.selectedId ? 1.8 : 0.95;
      ctx.globalAlpha = n.id === globe.selectedId ? 0.55 : n.kind === "sat" ? 0.28 : 0.13;
      ctx.beginPath();
      let started = false;
      for (let s = 0; s <= 64; s++) {
        const th = (s / 64) * Math.PI * 2;
        const g = orbitGeoAt(n, th);
        const p = projectGeo(g.lat, g.lon, n.alt, cx, cy, R);
        if (p.z <= 0.05) {
          if (!started) {
            ctx.moveTo(p.sx, p.sy);
            started = true;
          } else {
            ctx.lineTo(p.sx, p.sy);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 2. Outer atmosphere halo
    const halo = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.18);
    halo.addColorStop(0, "rgba(138, 173, 244, 0.24)");
    halo.addColorStop(0.55, "rgba(198, 160, 246, 0.1)");
    halo.addColorStop(1, "rgba(198, 160, 246, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // 3. Globe ocean sphere (with subtle sun-side ambient lighting)
    const sunProj = projectGeo(sun.subLat, sun.subLon, 1, cx, cy, R);
    const lx = cx + clamp(sunProj.sx - cx, -R * 0.65, R * 0.65);
    const ly = cy + clamp(sunProj.sy - cy, -R * 0.65, R * 0.65);
    const sphereGrad = ctx.createRadialGradient(lx, ly, R * 0.12, cx, cy, R * 1.05);
    sphereGrad.addColorStop(0, sunProj.z > -0.2 ? "#212c4d" : "#161b30");
    sphereGrad.addColorStop(0.55, "#14182b");
    sphereGrad.addColorStop(1, "#0b0d19");
    ctx.fillStyle = sphereGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.025, 0, Math.PI * 2);
    ctx.fill();

    // Clip interior of globe for crisp graticule, terminator & dots
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.025, 0, Math.PI * 2);
    ctx.clip();

    // 4. Wireframe Lat/Lon Graticule
    ctx.lineWidth = 0.85;
    for (let latDeg = -60; latDeg <= 60; latDeg += 30) {
      const lat = latDeg * DEG;
      ctx.strokeStyle = latDeg === 0 ? "rgba(245, 194, 231, 0.24)" : "rgba(138, 173, 244, 0.13)";
      ctx.beginPath();
      let pen = false;
      for (let lonDeg = -180; lonDeg <= 180; lonDeg += 6) {
        const p = projectGeo(lat, lonDeg * DEG, 1, cx, cy, R);
        if (p.z > -0.04) {
          if (!pen) {
            ctx.moveTo(p.sx, p.sy);
            pen = true;
          } else {
            ctx.lineTo(p.sx, p.sy);
          }
        } else {
          pen = false;
        }
      }
      ctx.stroke();
    }
    for (let lonDeg = -180; lonDeg < 180; lonDeg += 30) {
      const lon = lonDeg * DEG;
      ctx.strokeStyle = lonDeg === 0 ? "rgba(139, 213, 202, 0.22)" : "rgba(138, 173, 244, 0.12)";
      ctx.beginPath();
      let pen = false;
      for (let latDeg = -84; latDeg <= 84; latDeg += 6) {
        const p = projectGeo(latDeg * DEG, lon, 1, cx, cy, R);
        if (p.z > -0.04) {
          if (!pen) {
            ctx.moveTo(p.sx, p.sy);
            pen = true;
          } else {
            ctx.lineTo(p.sx, p.sy);
          }
        } else {
          pen = false;
        }
      }
      ctx.stroke();
    }

    // 5. Pixelated Continent Dot-Matrix with real-time Day / Twilight / Night shading
    const dots = ensureLandDots();
    const dotSize = clamp(R / 78, 1.8, 3.2);
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      const p = projectGeo(d.lat, d.lon, 1, cx, cy, R);
      if (p.z <= 0.01) continue;
      const sunDot = d.sinLat * sun.sinSubLat + d.cosLat * sun.cosSubLat * Math.cos(d.lon - sun.subLon);
      const depthA = clamp(0.32 + p.z * 0.68, 0.25, 1);
      if (sunDot > 0.08) {
        // Daylight hemisphere: luminous Catppuccin Teal/Sky land
        const lit = clamp(0.55 + sunDot * 0.45, 0.55, 1);
        ctx.fillStyle = sunDot > 0.42 ? "#8bd5ca" : "#7dc4e4";
        ctx.globalAlpha = depthA * lit * 0.92;
      } else if (sunDot >= -0.08) {
        // Golden/Rose twilight terminator band
        ctx.fillStyle = "#f5a97f";
        ctx.globalAlpha = depthA * 0.9;
      } else {
        // Night hemisphere: dark muted Catppuccin Surface slate
        ctx.fillStyle = "#494d64";
        ctx.globalAlpha = depthA * 0.52;
      }
      const sz = dotSize * p.persp;
      ctx.fillRect(Math.round(p.sx - sz * 0.5), Math.round(p.sy - sz * 0.5), Math.ceil(sz), Math.ceil(sz));
    }
    ctx.globalAlpha = 1;

    // 6. Glowing Night-Side City Lights (Golden & Sakura Pink)
    for (let i = 0; i < WORLD_CITIES.length; i++) {
      const c = WORLD_CITIES[i];
      const lat = c[0] * DEG;
      const lon = c[1] * DEG;
      const major = c[2];
      const p = projectGeo(lat, lon, 1, cx, cy, R);
      if (p.z <= 0.04) continue;
      const sunDot = Math.sin(lat) * sun.sinSubLat + Math.cos(lat) * sun.cosSubLat * Math.cos(lon - sun.subLon);
      if (sunDot < 0.04) {
        const nightFactor = clamp((0.04 - sunDot) / 0.22, 0.25, 1);
        const tw = 0.72 + 0.28 * Math.sin(nowMs * 0.004 + i * 1.7);
        ctx.fillStyle = i % 3 === 0 ? "#f5c2e7" : "#eed49f";
        ctx.globalAlpha = nightFactor * tw * clamp(p.z + 0.3, 0, 1);
        const cr = (major ? 2.6 : 1.8) * p.persp;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, cr, 0, Math.PI * 2);
        ctx.fill();
        if (major) {
          ctx.globalAlpha *= 0.35;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, cr * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;

    // 7. Crisp Solar Terminator Great-Circle Arc (昼夜晨昏线)
    // Unit sun vector in world coords (X=cosLat*cosLon, Y=sinLat, Z=cosLat*sinLon)
    const sxW = sun.cosSubLat * Math.cos(sun.subLon);
    const syW = sun.sinSubLat;
    const szW = sun.cosSubLat * Math.sin(sun.subLon);
    // Construct two orthonormal basis vectors u, v perpendicular to sun vector
    let ux = -szW;
    let uy = 0;
    let uz = sxW;
    let uLen = Math.hypot(ux, uy, uz);
    if (uLen < 1e-4) {
      ux = 1;
      uy = 0;
      uz = 0;
      uLen = 1;
    }
    ux /= uLen;
    uy /= uLen;
    uz /= uLen;
    const vx = syW * uz - szW * uy;
    const vy = szW * ux - sxW * uz;
    const vz = sxW * uy - syW * ux;

    ctx.save();
    ctx.strokeStyle = "rgba(245, 194, 231, 0.78)";
    ctx.shadowColor = "#f5a97f";
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2;
    ctx.beginPath();
    let tPen = false;
    for (let s = 0; s <= 96; s++) {
      const a = (s / 96) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const px = ux * ca + vx * sa;
      const py = uy * ca + vy * sa;
      const pz = uz * ca + vz * sa;
      const tLat = Math.asin(clamp(py, -1, 1));
      const tLon = Math.atan2(pz, px);
      const proj = projectGeo(tLat, tLon, 1.004, cx, cy, R);
      if (proj.z > 0.02) {
        if (!tPen) {
          ctx.moveTo(proj.sx, proj.sy);
          tPen = true;
        } else {
          ctx.lineTo(proj.sx, proj.sy);
        }
      } else {
        tPen = false;
      }
    }
    ctx.stroke();
    ctx.restore();

    // Subtle Sun marker if visible on front side
    if (sunProj.z > 0.08) {
      ctx.save();
      ctx.fillStyle = "rgba(238, 212, 159, 0.24)";
      ctx.beginPath();
      ctx.arc(sunProj.sx, sunProj.sy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#eed49f";
      ctx.beginPath();
      ctx.arc(sunProj.sx, sunProj.sy, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore(); // End globe clip

    // Crisp rim outline
    ctx.strokeStyle = "rgba(183, 189, 248, 0.34)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.025, 0, Math.PI * 2);
    ctx.stroke();

    // 8. Front-half orbital rings
    for (let i = 0; i < orbitNodes.length; i++) {
      const n = orbitNodes[i];
      ctx.strokeStyle = n.color;
      ctx.lineWidth = n.id === globe.selectedId ? 2.1 : 1.1;
      ctx.globalAlpha = n.id === globe.selectedId ? 0.78 : n.kind === "sat" ? 0.42 : 0.21;
      ctx.beginPath();
      let started = false;
      for (let s = 0; s <= 64; s++) {
        const th = (s / 64) * Math.PI * 2;
        const g = orbitGeoAt(n, th);
        const p = projectGeo(g.lat, g.lon, n.alt, cx, cy, R);
        if (p.z >= -0.05) {
          if (!started) {
            ctx.moveTo(p.sx, p.sy);
            started = true;
          } else {
            ctx.lineTo(p.sx, p.sy);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 9. Compute & draw Beijing Ground Beacon + 2 Station Satellites + 9 Project Nodes
    globeHitTargets = [];
    const drawList = [];

    for (let i = 0; i < GLOBE_NODES.length; i++) {
      const n = GLOBE_NODES[i];
      let p;
      if (n.kind === "ground") {
        p = projectGeo(n.lat * DEG, n.lon * DEG, 1.01, cx, cy, R);
        if (p.z <= 0.02) continue;
      } else {
        const theta = n.phase0 + globe.orbitTime * n.speed;
        const g = orbitGeoAt(n, theta);
        p = projectGeo(g.lat, g.lon, n.alt, cx, cy, R);
        // Occlude satellite only if truly behind globe disc
        const distFromCenter = Math.hypot(p.sx - cx, p.sy - cy);
        if (p.z < 0 && distFromCenter < R * 1.01) continue;
      }
      drawList.push({ node: n, p });
    }

    // Painter's sort back-to-front
    drawList.sort((a, b) => a.p.z - b.p.z);

    for (let i = 0; i < drawList.length; i++) {
      const { node, p } = drawList[i];
      const isSel = node.id === globe.selectedId;
      const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.0055 + i);

      ctx.save();
      if (node.kind === "ground") {
        // Pulsing Sakura-Pink radar rings at Beijing
        const ringR = 8 + ((nowMs * 0.018) % 18);
        ctx.strokeStyle = "#f5c2e7";
        ctx.globalAlpha = Math.max(0, 1 - (ringR - 8) / 18) * 0.85;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, ringR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = "#f5c2e7";
        ctx.shadowColor = "#f5c2e7";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, isSel ? 5.5 : 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Orbiting satellite / project beacon
        const rad = node.kind === "sat" ? 5 : 5.5;
        if (isSel) {
          ctx.strokeStyle = node.color;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, rad + 6 + pulse * 3, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = "#181926";
        ctx.strokeStyle = node.color;
        ctx.lineWidth = 2;
        ctx.shadowColor = node.color;
        ctx.shadowBlur = isSel ? 14 : 8;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp label tag
      ctx.shadowBlur = 0;
      const lbl = node.kind === "ground" ? "CXESTY GROUND · UTC+8" : node.label;
      ctx.font = isSel ? "bold 11px monospace" : "10.5px monospace";
      const tw = ctx.measureText(lbl).width;
      const lxBox = clamp(p.sx + 9, 8, cssW - tw - 16);
      const lyBox = clamp(p.sy - 11, 14, cssH - 18);
      ctx.fillStyle = isSel ? "rgba(36, 39, 58, 0.94)" : "rgba(18, 20, 32, 0.78)";
      ctx.fillRect(lxBox - 4, lyBox - 10, tw + 8, 16);
      ctx.strokeStyle = isSel ? node.color : "rgba(183, 189, 248, 0.25)";
      ctx.lineWidth = 1;
      ctx.strokeRect(lxBox - 4, lyBox - 10, tw + 8, 16);
      ctx.fillStyle = isSel ? "#ffffff" : node.color;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, lxBox, lyBox - 1.5);
      ctx.restore();

      globeHitTargets.push({
        id: node.id,
        sx: p.sx,
        sy: p.sy,
        z: p.z,
      });
    }

    ctx.restore();
  }

  let lastGlobeTeleMs = 0;
  function updateGlobeTelemetry(nowMs) {
    if (nowMs - lastGlobeTeleMs < 500 || !globeOverlay) return;
    lastGlobeTeleMs = nowMs;
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const utcStr = `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())} UTC`;
    const bj = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 8 * 3600000);
    const bjStr = `${pad(bj.getHours())}:${pad(bj.getMinutes())}:${pad(bj.getSeconds())} UTC+8`;
    const sun = computeSunState(now);
    const elev = sun.bjElevDeg;
    const phase =
      elev > 6
        ? t("☀ 白昼", "☀ DAYLIGHT")
        : elev > -6
        ? t("🌅 晨昏线", "🌅 TWILIGHT")
        : t("🌙 极夜/星夜", "🌙 NIGHT");

    const utcEl = globeOverlay.querySelector("[data-glb-utc]");
    const bjEl = globeOverlay.querySelector("[data-glb-bj]");
    const elevEl = globeOverlay.querySelector("[data-glb-elev]");
    const phaseEl = globeOverlay.querySelector("[data-glb-phase]");
    if (utcEl) utcEl.textContent = utcStr;
    if (bjEl) bjEl.textContent = bjStr;
    if (elevEl) elevEl.textContent = `${elev >= 0 ? "+" : ""}${elev.toFixed(1)}°`;
    if (phaseEl) phaseEl.textContent = phase;
  }

  function renderGlobeInfoCard() {
    if (!globeOverlay) return;
    const card = globeOverlay.querySelector("[data-glb-info]");
    if (!card) return;
    const node = GLOBE_NODES.find((n) => n.id === globe.selectedId) || GLOBE_NODES[0];
    const kindLabel =
      node.kind === "ground"
        ? t("地面信标 · GROUND", "GROUND BEACON")
        : node.kind === "sat"
        ? t("轨道卫星 · SATELLITE", "ORBITAL SATELLITE")
        : t("开源项目节点 · PROJECT", "PROJECT NODE");

    const actionHtml = node.internal
      ? `<button type="button" class="pro-btn pro-btn-primary" data-glb-nav="${node.url}">${t("🏛️ 进入 /miu/ 舱室 →", "🏛️ Enter /miu/ Cabin →")}</button>`
      : `<a class="pro-btn pro-btn-primary" href="${node.url}" target="_blank" rel="noopener noreferrer">${t("打开 GitHub 仓库 ↗", "Open GitHub Repo ↗")}</a>`;

    card.innerHTML = `
      <div class="globe-info-head">
        <span class="globe-info-badge" style="--node-c:${node.color}">${kindLabel}</span>
        <span class="globe-info-repo">${node.repo}</span>
      </div>
      <h3 class="globe-info-title">${t(node.titleZh, node.titleEn)}</h3>
      <p class="globe-info-desc">${t(node.descZh, node.descEn)}</p>
      <div class="globe-info-tags">${node.tags.map((tg) => `<span class="pro-chip">${tg}</span>`).join("")}</div>
      <div class="globe-info-actions">${actionHtml}</div>
    `;

    const navBtn = card.querySelector("[data-glb-nav]");
    if (navBtn) {
      navBtn.addEventListener("click", () => {
        const dest = rel(navBtn.getAttribute("data-glb-nav"));
        closeGlobe();
        if (window.CxestyRouter && typeof window.CxestyRouter.navigate === "function") {
          window.CxestyRouter.navigate(dest);
        } else {
          location.href = dest;
        }
      });
    }

    globeOverlay.querySelectorAll("[data-glb-pick]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-glb-pick") === node.id);
    });
  }

  function syncGlobeChrome() {
    if (!globeOverlay) return;
    const titleEl = globeOverlay.querySelector("[data-glb-title]");
    const subEl = globeOverlay.querySelector("[data-glb-sub]");
    const spinBtn = globeOverlay.querySelector("[data-glb-spin]");
    const bjBtn = globeOverlay.querySelector("[data-glb-beijing]");
    const tipEl = globeOverlay.querySelector("[data-glb-tip]");

    if (titleEl) titleEl.textContent = t("3D 实时昼夜轨道地球仪 · ORBITAL GLOBE", "3D Real-Time Day/Night Orbital Globe");
    if (subEl) subEl.textContent = t("纯数学球面投影 · 实时 UTC 晨昏线 · 9 颗开源项目卫星 + 2 颗轨道中继", "Pure 3D Sphere Math · Live UTC Solar Terminator · 9 Project Sats + 2 Station Relays");
    if (spinBtn) {
      spinBtn.textContent = globe.autoSpin ? t("⟳ 自转: 开", "⟳ Spin: ON") : t("⏸ 自转: 关", "⏸ Spin: OFF");
      spinBtn.classList.toggle("active", globe.autoSpin);
    }
    if (bjBtn) bjBtn.textContent = t("📍 定位北京", "📍 Beijing");
    if (tipEl) tipEl.textContent = t("拖拽旋转地球 · 点击轨道卫星 / 地面站查看详情", "Drag to rotate globe · Tap orbiting project satellites or Beijing beacon");
    renderGlobeInfoCard();
  }

  function globeTick(ts) {
    if (!globeOpen || document.hidden) {
      globeRaf = 0;
      return;
    }
    if (!globeLastTs) globeLastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - globeLastTs) / 1000));
    globeLastTs = ts;
    globe.orbitTime += dt;

    if (!globe.dragging) {
      if (globe.targetLon !== null && globe.targetLat !== null) {
        let dLon = globe.targetLon - globe.viewLon;
        while (dLon > Math.PI) dLon -= Math.PI * 2;
        while (dLon < -Math.PI) dLon += Math.PI * 2;
        const dLat = globe.targetLat - globe.viewLat;
        globe.viewLon += dLon * Math.min(1, dt * 6.5);
        globe.viewLat += dLat * Math.min(1, dt * 6.5);
        if (Math.abs(dLon) < 0.005 && Math.abs(dLat) < 0.005) {
          globe.viewLon = globe.targetLon;
          globe.viewLat = globe.targetLat;
          globe.targetLon = null;
          globe.targetLat = null;
        }
      } else {
        globe.viewLon += globe.velLon * dt;
        globe.viewLat = clamp(globe.viewLat + globe.velLat * dt, -75 * DEG, 75 * DEG);
        globe.velLon *= Math.pow(0.06, dt);
        globe.velLat *= Math.pow(0.06, dt);
        if (globe.autoSpin && Math.abs(globe.velLon) < 0.02) {
          globe.viewLon += 0.14 * dt;
        }
      }
      while (globe.viewLon > Math.PI) globe.viewLon -= Math.PI * 2;
      while (globe.viewLon < -Math.PI) globe.viewLon += Math.PI * 2;
    }

    drawGlobe(ts);
    updateGlobeTelemetry(ts);
    globeRaf = requestAnimationFrame(globeTick);
  }

  function buildGlobeDom() {
    if (globeOverlay) return globeOverlay;
    ensureLandDots();
    const ov = document.createElement("div");
    ov.id = "globe-overlay";
    ov.className = "pro-overlay";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-hidden", "true");
    ov.inert = true;

    const pillsHtml = GLOBE_NODES.map(
      (n) => `<button type="button" class="globe-node-pill" data-glb-pick="${n.id}" style="--node-c:${n.color}">${n.label}</button>`
    ).join("");

    ov.innerHTML = `
      <div class="pro-card globe-card">
        <div class="pro-header">
          <div class="pro-title-wrap">
            <span class="pro-badge">🛰️ V26 GLOBE</span>
            <div>
              <h2 class="pro-title" data-glb-title>3D 实时昼夜轨道地球仪 · ORBITAL GLOBE</h2>
              <p class="pro-sub" data-glb-sub></p>
            </div>
          </div>
          <div class="pro-head-actions">
            <button type="button" class="pro-close" data-glb-close title="Esc">✕</button>
          </div>
        </div>
        <div class="pro-body globe-body">
          <div class="globe-tele-bar">
            <div class="globe-tele-chip"><span>UTC</span><strong data-glb-utc>--:--:--</strong></div>
            <div class="globe-tele-chip"><span>BEIJING</span><strong data-glb-bj>--:--:--</strong></div>
            <div class="globe-tele-chip"><span>SOLAR ELEV (BJ)</span><strong data-glb-elev>--°</strong></div>
            <div class="globe-tele-chip"><span>TERMINATOR</span><strong data-glb-phase>--</strong></div>
          </div>
          <div class="globe-layout">
            <div class="globe-stage">
              <canvas class="globe-canvas" aria-label="3D Real-Time Orbital Globe"></canvas>
              <div class="globe-toolbar">
                <button type="button" class="pro-btn" data-glb-spin>⟳ Spin</button>
                <button type="button" class="pro-btn" data-glb-beijing>📍 Beijing</button>
                <button type="button" class="pro-btn" data-glb-zoom="in" aria-label="Zoom In">＋</button>
                <button type="button" class="pro-btn" data-glb-zoom="out" aria-label="Zoom Out">－</button>
              </div>
              <div class="globe-tip" data-glb-tip></div>
            </div>
            <aside class="globe-side">
              <div class="globe-info-card" data-glb-info></div>
              <div class="globe-node-list">${pillsHtml}</div>
            </aside>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(ov);
    globeOverlay = ov;
    globeCanvas = ov.querySelector(".globe-canvas");
    globeCtx = globeCanvas.getContext("2d");

    ov.addEventListener("click", (e) => {
      if (e.target === ov) closeGlobe();
    });
    ov.querySelector("[data-glb-close]").addEventListener("click", closeGlobe);
    ov.querySelector("[data-glb-spin]").addEventListener("click", () => {
      globe.autoSpin = !globe.autoSpin;
      syncGlobeChrome();
    });
    ov.querySelector("[data-glb-beijing]").addEventListener("click", () => {
      globe.targetLon = 116.4 * DEG;
      globe.targetLat = 34 * DEG;
      globe.velLon = 0;
      globe.velLat = 0;
      globe.selectedId = "beijing";
      renderGlobeInfoCard();
    });
    ov.querySelectorAll("[data-glb-zoom]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dir = btn.getAttribute("data-glb-zoom") === "in" ? 0.16 : -0.16;
        globe.zoom = clamp(globe.zoom + dir, 0.72, 1.85);
      });
    });
    ov.querySelectorAll("[data-glb-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-glb-pick");
        globe.selectedId = id;
        const node = GLOBE_NODES.find((n) => n.id === id);
        if (node && node.kind === "ground") {
          globe.targetLon = node.lon * DEG;
          globe.targetLat = 34 * DEG;
        } else if (node) {
          const g = orbitGeoAt(node, node.phase0 + globe.orbitTime * node.speed);
          globe.targetLon = g.lon;
          globe.targetLat = clamp(g.lat * 0.7, -55 * DEG, 55 * DEG);
        }
        renderGlobeInfoCard();
      });
    });

    // Smooth mouse & touch drag with inertia + hit-test click on nodes
    globeCanvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      globe.dragging = true;
      globe.dragPointerId = e.pointerId;
      globe.dragStartX = e.clientX;
      globe.dragStartY = e.clientY;
      globe.dragLastX = e.clientX;
      globe.dragLastY = e.clientY;
      globe.dragMoved = false;
      globe.targetLon = null;
      globe.targetLat = null;
      globe.velLon = 0;
      globe.velLat = 0;
      try {
        globeCanvas.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    globeCanvas.addEventListener("pointermove", (e) => {
      if (!globe.dragging || globe.dragPointerId !== e.pointerId) return;
      e.preventDefault();
      const dx = e.clientX - globe.dragLastX;
      const dy = e.clientY - globe.dragLastY;
      globe.dragLastX = e.clientX;
      globe.dragLastY = e.clientY;
      if (Math.hypot(e.clientX - globe.dragStartX, e.clientY - globe.dragStartY) > 6) {
        globe.dragMoved = true;
      }
      const sens = 0.0065 / Math.max(0.75, globe.zoom);
      globe.viewLon -= dx * sens;
      globe.viewLat = clamp(globe.viewLat + dy * sens, -75 * DEG, 75 * DEG);
      globe.velLon = clamp(-dx * sens * 26, -4.5, 4.5);
      globe.velLat = clamp(dy * sens * 26, -3.5, 3.5);
    });

    const endGlobeDrag = (e) => {
      if (!globe.dragging || globe.dragPointerId !== e.pointerId) return;
      globe.dragging = false;
      globe.dragPointerId = null;
      try {
        globeCanvas.releasePointerCapture(e.pointerId);
      } catch (_) {}
      // If it was a tap/click, hit-test orbiting nodes & Beijing beacon!
      if (!globe.dragMoved) {
        const rect = globeCanvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        let best = null;
        let bestDist = 30;
        for (let i = 0; i < globeHitTargets.length; i++) {
          const h = globeHitTargets[i];
          const d = Math.hypot(h.sx - px, h.sy - py);
          if (d < bestDist) {
            bestDist = d;
            best = h;
          }
        }
        if (best) {
          globe.selectedId = best.id;
          renderGlobeInfoCard();
          playSfx("click");
        }
      }
    };
    globeCanvas.addEventListener("pointerup", endGlobeDrag);
    globeCanvas.addEventListener("pointercancel", endGlobeDrag);

    globeCanvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.1 : -0.1;
        globe.zoom = clamp(globe.zoom + delta, 0.72, 1.85);
      },
      { passive: false }
    );

    syncGlobeChrome();
    return ov;
  }

  function openGlobe() {
    if (arcadeOpen) closeArcade();
    closeOtherProModules();
    const ov = buildGlobeDom();
    if (globeOpen) return;
    globeLastFocus = document.activeElement;
    globeOpen = true;
    ov.inert = false;
    ov.setAttribute("aria-hidden", "false");
    ov.classList.add("open");
    syncBodyLock();
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    syncGlobeChrome();
    globeLastTs = 0;
    lastGlobeTeleMs = 0;
    if (!globeRaf) globeRaf = requestAnimationFrame(globeTick);
    const closeBtn = ov.querySelector("[data-glb-close]");
    if (closeBtn) setTimeout(() => closeBtn.focus({ preventScroll: true }), 40);
  }

  function closeGlobe() {
    if (!globeOpen || !globeOverlay) return;
    globeOpen = false;
    globe.dragging = false;
    if (globeRaf) {
      cancelAnimationFrame(globeRaf);
      globeRaf = 0;
    }
    suspendSfxCtx();
    globeOverlay.classList.remove("open");
    globeOverlay.inert = true;
    globeOverlay.setAttribute("aria-hidden", "true");
    syncBodyLock();
    if (core && typeof core.notifyOverlayChange === "function") core.notifyOverlayChange();
    if (globeLastFocus && typeof globeLastFocus.focus === "function" && document.contains(globeLastFocus)) {
      try {
        globeLastFocus.focus({ preventScroll: true });
      } catch (_) {}
    }
    globeLastFocus = null;
  }

  /* ========================================================================
     Single-Registration Global Keyboard, Visibility & Language Listeners
     ======================================================================== */
  if (core && typeof core.registerEsc === "function") {
    core.registerEsc(
      "arcade",
      122,
      () => arcadeOpen || globeOpen,
      () => {
        if (arcadeOpen) closeArcade();
        else if (globeOpen) closeGlobe();
      }
    );
  }

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        if (!core) {
          if (arcadeOpen) {
            e.preventDefault();
            e.stopImmediatePropagation();
            e.stopPropagation();
            closeArcade();
            return;
          }
          if (globeOpen) {
            e.preventDefault();
            e.stopImmediatePropagation();
            e.stopPropagation();
            closeGlobe();
            return;
          }
        }
        return;
      }
      if (!arcadeOpen) return;
      const k = e.key.toLowerCase();
      const onInteractive =
        document.activeElement &&
        (document.activeElement.tagName === "BUTTON" ||
          document.activeElement.tagName === "A" ||
          document.activeElement.tagName === "INPUT");
      if (k === "arrowup" || k === "arrowdown" || k === "arrowleft" || k === "arrowright" || k === "w" || k === "a" || k === "s" || k === "d") {
        e.preventDefault();
        keys[k] = true;
      } else if (e.code === "Space" || k === " ") {
        if (game.mode === "playing") {
          e.preventDefault();
          triggerOverdrivePulse();
        } else if (!onInteractive && (game.mode === "title" || game.mode === "gameover")) {
          e.preventDefault();
          resetArcadeRun();
        }
      } else if (k === "p" && !e.repeat && !onInteractive) {
        if (game.mode === "playing") {
          game.mode = "paused";
          syncArcadeHud();
        } else if (game.mode === "paused") {
          game.mode = "playing";
          arcadeLastTs = performance.now();
          syncArcadeHud();
        }
      } else if (k === "enter" && !e.repeat && !onInteractive) {
        if (game.mode === "title" || game.mode === "gameover") {
          e.preventDefault();
          resetArcadeRun();
        } else if (game.mode === "paused") {
          e.preventDefault();
          game.mode = "playing";
          arcadeLastTs = performance.now();
          syncArcadeHud();
        }
      }
    },
    true
  );

  document.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    if (keys[k]) delete keys[k];
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (arcadeOpen && game.mode === "playing") {
        game.mode = "paused";
        syncArcadeHud();
      }
      if (arcadeRaf) {
        cancelAnimationFrame(arcadeRaf);
        arcadeRaf = 0;
      }
      if (globeRaf) {
        cancelAnimationFrame(globeRaf);
        globeRaf = 0;
      }
      suspendSfxCtx();
    } else {
      if (arcadeOpen && !arcadeRaf) {
        arcadeLastTs = 0;
        arcadeRaf = requestAnimationFrame(arcadeTick);
      }
      if (globeOpen && !globeRaf) {
        globeLastTs = 0;
        globeRaf = requestAnimationFrame(globeTick);
      }
    }
  });

  window.addEventListener("cxesty:lang-change", () => {
    if (arcadeOverlay) syncArcadeHud();
    if (globeOverlay) syncGlobeChrome();
  });

  // Idempotent delegated openers — guarded when core.js owns triggers
  if (!core) {
    document.addEventListener("click", (e) => {
      const tEl = e.target && e.target.closest;
      if (!tEl) return;
      if (e.target.closest("[data-open-arcade]")) {
        openArcade();
      } else if (e.target.closest("[data-open-globe]")) {
        openGlobe();
      }
    });
  }

  window.CxestyArcade = {
    openArcade,
    closeArcade,
    openGlobe,
    closeGlobe,
    getBestScore,
    isArcadeAce,
  };
})();
