/* ==========================================================================
   CXESTY ON TOP — 3D ASCII Logo Morph (Lazy-Loaded WebGL2 GPU Engine)
   Faithfully ported from ascii_logo_morph/index.html:
   - Exact 8 procedural vector logos (Arch, Gemini, Windows, OpenAI, Ubuntu,
     Anthropic Claude, Debian, NixOS) sampled into 2100 3-layer 3D particles
   - Exact 10-glyph HiDPI WebGL2 atlas ('·:-=+*#%@✦'), 1-draw-call gl.POINTS
   - Zero-GC Float32Array physics: continuous pointer-segment magnetic
     repulsion + swirl + velocity trail + morph burst impulse
   - 4 Palettes: Brand / Catppuccin Macchiato 3D gradient / Mono / Matrix
   - Graceful Canvas2D fallback if WebGL2 is unavailable
   - Fullscreen modal stage (.is-fullscreen, single WebGL context resize),
     CxestyCore Esc stack (148) & overlay coordinator, PJAX safe unmount/remount,
     IntersectionObserver + visibilitychange + prefers-reduced-motion discipline
   Pure LF, zero external deps, bilingual ZH/EN.
   ========================================================================== */
(function () {
  "use strict";

  if (window.CxestyAscii && !window.CxestyAscii.__isProxy) return;

  const core = window.CxestyCore || null;
  const isEn = () => (core ? core.isEn() : Boolean(window.CxestyI18n && window.CxestyI18n.isEn()));
  const t = (zh, en) => (isEn() ? en : zh);
  const reducedMotionMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const isReducedMotion = () => Boolean(reducedMotionMq && reducedMotionMq.matches);

  /* ------------------------------------------------------------------------
     1. Static Engine Constants, 10-Glyph HiDPI Atlas & 8 Vector Logo Clouds
        (Computed once lazily on first mount and reused across PJAX remounts)
     ------------------------------------------------------------------------ */
  const GLYPHS = ["·", ":", "-", "=", "+", "*", "#", "%", "@", "✦"];
  const GLYPH_COUNT = GLYPHS.length;
  const CELL_PX = 64;
  const SAMPLE_SZ = 220;
  const PARTICLE_COUNT = 2100;
  const BG_COUNT = 60;
  const TOTAL_VERTS = PARTICLE_COUNT + BG_COUNT;
  const STRIDE_FLOATS = 8;
  const SWITCH_INTERVAL = 6.0;
  const VALID_PALETTES = new Set(["brand", "catppuccin", "mono", "matrix"]);

  const LOGOS = [
    {
      name: "CXESTY ORBITAL",
      draw(g, R) {
        // Signature tilted Catppuccin orbital ring + luminous 4-point star + companion moon
        g.save();
        g.rotate(-0.42);
        const ringGrad = g.createLinearGradient(-R, 0, R, 0);
        ringGrad.addColorStop(0, "#8bd5ca");
        ringGrad.addColorStop(0.5, "#c6a0f6");
        ringGrad.addColorStop(1, "#f5c2e7");
        g.strokeStyle = ringGrad;
        g.lineWidth = R * 0.135;
        g.beginPath();
        g.ellipse(0, 0, R * 0.94, R * 0.38, 0, 0, Math.PI * 2);
        g.stroke();

        // Companion orbital satellite node
        g.fillStyle = "#8bd5ca";
        g.beginPath();
        g.arc(R * 0.86, -R * 0.14, R * 0.115, 0, Math.PI * 2);
        g.fill();
        g.restore();

        // Central 4-point Sakura/Mauve star totem
        const starGrad = g.createLinearGradient(-R * 0.6, -R * 0.78, R * 0.6, R * 0.78);
        starGrad.addColorStop(0, "#f5c2e7");
        starGrad.addColorStop(0.52, "#c6a0f6");
        starGrad.addColorStop(1, "#8aadf4");
        g.fillStyle = starGrad;
        const arm = R * 0.80;
        const pinch = R * 0.16;
        g.beginPath();
        g.moveTo(0, -arm);
        g.quadraticCurveTo(pinch * 0.35, -pinch * 0.35, arm, 0);
        g.quadraticCurveTo(pinch * 0.35, pinch * 0.35, 0, arm);
        g.quadraticCurveTo(-pinch * 0.35, pinch * 0.35, -arm, 0);
        g.quadraticCurveTo(-pinch * 0.35, -pinch * 0.35, 0, -arm);
        g.closePath();
        g.fill();
      },
    },
    {
      name: "ARCH LINUX",
      draw(g, R) {
        g.fillStyle = "#24b0f0";
        g.beginPath();
        g.moveTo(0, -R);
        g.quadraticCurveTo(R * 0.16, -R * 0.52, R * 0.34, -R * 0.18);
        g.quadraticCurveTo(R * 0.18, -R * 0.28, R * 0.06, -R * 0.25);
        g.quadraticCurveTo(R * 0.30, -R * 0.12, R * 0.48, R * 0.16);
        g.quadraticCurveTo(R * 0.68, R * 0.52, R * 0.88, R * 0.88);
        g.quadraticCurveTo(R * 0.42, R * 0.60, R * 0.14, R * 0.54);
        g.quadraticCurveTo(R * 0.24, R * 0.24, 0, R * 0.06);
        g.quadraticCurveTo(-R * 0.24, R * 0.24, -R * 0.14, R * 0.54);
        g.quadraticCurveTo(-R * 0.42, R * 0.60, -R * 0.88, R * 0.88);
        g.quadraticCurveTo(-R * 0.62, R * 0.40, -R * 0.36, -R * 0.12);
        g.quadraticCurveTo(-R * 0.16, -R * 0.52, 0, -R);
        g.closePath();
        g.fill();
      },
    },
    {
      name: "GOOGLE GEMINI",
      draw(g, R) {
        const grad = g.createLinearGradient(-R, -R, R, R);
        grad.addColorStop(0, "#4ea8ff");
        grad.addColorStop(0.5, "#9b7cff");
        grad.addColorStop(1, "#f472b6");
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(0, -R);
        g.quadraticCurveTo(0, 0, R, 0);
        g.quadraticCurveTo(0, 0, 0, R);
        g.quadraticCurveTo(0, 0, -R, 0);
        g.quadraticCurveTo(0, 0, 0, -R);
        g.closePath();
        g.fill();
      },
    },
    {
      name: "WINDOWS",
      draw(g, R) {
        const gap = R * 0.09;
        const size = R * 0.78;
        const colors = ["#38bdf8", "#60a5fa", "#22d3ee", "#818cf8"];
        const coords = [
          [-size - gap * 0.5, -size - gap * 0.5],
          [gap * 0.5, -size - gap * 0.5],
          [-size - gap * 0.5, gap * 0.5],
          [gap * 0.5, gap * 0.5],
        ];
        coords.forEach(([x, y], i) => {
          g.fillStyle = colors[i];
          g.fillRect(x, y, size, size);
        });
      },
    },
    {
      name: "OPENAI",
      draw(g, R) {
        g.strokeStyle = "#34d399";
        g.lineWidth = R * 0.17;
        g.lineCap = "round";
        g.lineJoin = "round";
        for (let i = 0; i < 6; i++) {
          g.save();
          g.rotate((i * Math.PI) / 3);
          g.beginPath();
          g.arc(0, -R * 0.36, R * 0.38, -Math.PI * 0.85, Math.PI * 0.28);
          g.stroke();
          g.restore();
        }
      },
    },
    {
      name: "UBUNTU",
      draw(g, R) {
        g.strokeStyle = "#f97316";
        g.lineWidth = R * 0.20;
        g.beginPath();
        g.arc(0, 0, R * 0.58, 0, Math.PI * 2);
        g.stroke();
        for (let i = 0; i < 3; i++) {
          const ang = (i * Math.PI * 2) / 3 + Math.PI;
          const nx = Math.cos(ang) * R * 0.78;
          const ny = Math.sin(ang) * R * 0.78;
          g.globalCompositeOperation = "destination-out";
          g.beginPath();
          g.arc(nx, ny, R * 0.25, 0, Math.PI * 2);
          g.fill();
          g.globalCompositeOperation = "source-over";
          g.fillStyle = "#fb923c";
          g.beginPath();
          g.arc(nx, ny, R * 0.18, 0, Math.PI * 2);
          g.fill();
        }
      },
    },
    {
      name: "ANTHROPIC CLAUDE",
      draw(g, R) {
        g.strokeStyle = "#e8825a";
        g.lineWidth = R * 0.12;
        g.lineCap = "round";
        for (let i = 0; i < 12; i++) {
          const ang = (i / 12) * Math.PI * 2 + 0.12;
          const len = i % 2 === 0 ? R * 0.94 : R * 0.68;
          g.beginPath();
          g.moveTo(Math.cos(ang) * R * 0.14, Math.sin(ang) * R * 0.14);
          g.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
          g.stroke();
        }
        g.fillStyle = "#f59e6c";
        g.beginPath();
        g.arc(0, 0, R * 0.20, 0, Math.PI * 2);
        g.fill();
      },
    },
    {
      name: "DEBIAN",
      draw(g, R) {
        for (let a = 0.2; a < Math.PI * 4.4; a += 0.08) {
          const rad = (a / (Math.PI * 4.4)) * R * 0.92;
          const x = Math.cos(a - 1.2) * rad;
          const y = Math.sin(a - 1.2) * rad;
          const w = R * (0.06 + (a / (Math.PI * 4.4)) * 0.11);
          g.fillStyle = "#f43f5e";
          g.beginPath();
          g.arc(x, y, w * 0.65, 0, Math.PI * 2);
          g.fill();
        }
      },
    },
    {
      name: "NIXOS",
      draw(g, R) {
        for (let i = 0; i < 6; i++) {
          g.save();
          g.rotate((i * Math.PI) / 3);
          g.strokeStyle = i % 2 === 0 ? "#7ebae4" : "#5277c3";
          g.lineWidth = R * 0.16;
          g.beginPath();
          g.moveTo(-R * 0.16, -R * 0.84);
          g.lineTo(R * 0.34, 0);
          g.lineTo(-R * 0.05, R * 0.42);
          g.stroke();
          g.restore();
        }
      },
    },
  ];

  const VERT_SRC = `#version 300 es
    precision highp float;
    layout(location = 0) in vec2  a_pos;
    layout(location = 1) in vec4  a_col;
    layout(location = 2) in float a_size;
    layout(location = 3) in float a_glyph;

    uniform vec2 u_res;
    out vec4  v_col;
    out float v_glyph;

    void main() {
      vec2 clip = (a_pos / u_res) * 2.0 - 1.0;
      clip.y = -clip.y;
      gl_Position = vec4(clip, 0.0, 1.0);
      gl_PointSize = a_size;
      v_col = a_col;
      v_glyph = a_glyph;
    }
  `;

  const FRAG_SRC = `#version 300 es
    precision highp float;
    uniform sampler2D u_atlas;
    uniform float u_glyphCount;

    in vec4  v_col;
    in float v_glyph;
    out vec4 fragColor;

    void main() {
      vec2 uv = gl_PointCoord;
      float gx = (floor(v_glyph + 0.5) + uv.x) / u_glyphCount;
      float alpha = texture(u_atlas, vec2(gx, uv.y)).a;
      if (alpha < 0.04) discard;
      fragColor = vec4(v_col.rgb, v_col.a * alpha);
    }
  `;

  let atlasCanvas = null;
  let logoClouds = null;

  function ensureAssets() {
    if (!atlasCanvas) {
      const c = document.createElement("canvas");
      c.width = CELL_PX * GLYPH_COUNT;
      c.height = CELL_PX;
      const actx = c.getContext("2d");
      if (actx) {
        actx.clearRect(0, 0, c.width, c.height);
        actx.fillStyle = "#ffffff";
        actx.font = '700 44px "Cascadia Mono", "JetBrains Mono", "Fira Code", Consolas, monospace';
        actx.textAlign = "center";
        actx.textBaseline = "middle";
        for (let i = 0; i < GLYPH_COUNT; i++) {
          actx.fillText(GLYPHS[i], i * CELL_PX + CELL_PX * 0.5, CELL_PX * 0.52);
        }
      }
      atlasCanvas = c;
    }

    if (!logoClouds) {
      const off = document.createElement("canvas");
      off.width = SAMPLE_SZ;
      off.height = SAMPLE_SZ;
      const octx = off.getContext("2d", { willReadFrequently: true });
      logoClouds = LOGOS.map((logo) => sampleLogo(octx, logo.draw));
    }
  }

  function sampleLogo(octx, drawFn) {
    octx.clearRect(0, 0, SAMPLE_SZ, SAMPLE_SZ);
    octx.save();
    octx.translate(SAMPLE_SZ / 2, SAMPLE_SZ / 2);
    drawFn(octx, SAMPLE_SZ * 0.42);
    octx.restore();

    const data = octx.getImageData(0, 0, SAMPLE_SZ, SAMPLE_SZ).data;
    const raw = [];
    const step = 3;
    for (let y = 0; y < SAMPLE_SZ; y += step) {
      for (let x = 0; x < SAMPLE_SZ; x += step) {
        const o = (y * SAMPLE_SZ + x) * 4;
        if (data[o + 3] > 90) {
          raw.push(
            (x - SAMPLE_SZ / 2) / (SAMPLE_SZ * 0.5),
            (y - SAMPLE_SZ / 2) / (SAMPLE_SZ * 0.5),
            data[o] / 255,
            data[o + 1] / 255,
            data[o + 2] / 255
          );
        }
      }
    }

    const nRaw = Math.max(1, raw.length / 5);
    const order = new Uint32Array(nRaw);
    for (let i = 0; i < nRaw; i++) order[i] = i;
    for (let i = nRaw - 1; i > 0; i--) {
      const j = Math.floor(((((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1) * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }

    const cloud = new Float32Array(PARTICLE_COUNT * 6);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = order[i % nRaw] * 5;
      const layer = (i % 3) - 1;
      const jitter = (((i * 73) % 100) / 100 - 0.5) * 0.014;
      const o = i * 6;
      cloud[o] = (raw[idx] || 0) + jitter;
      cloud[o + 1] = (raw[idx + 1] || 0) + jitter;
      cloud[o + 2] = layer * 0.075;
      cloud[o + 3] = raw[idx + 2] !== undefined ? raw[idx + 2] : 1;
      cloud[o + 4] = raw[idx + 3] !== undefined ? raw[idx + 3] : 1;
      cloud[o + 5] = raw[idx + 4] !== undefined ? raw[idx + 4] : 1;
    }
    return cloud;
  }

  /* ------------------------------------------------------------------------
     2. Flat Typed-Array Particle State (Zero Per-Frame GC Allocations)
     ------------------------------------------------------------------------ */
  const px = new Float32Array(PARTICLE_COUNT);
  const py = new Float32Array(PARTICLE_COUNT);
  const pz = new Float32Array(PARTICLE_COUNT);
  const vx = new Float32Array(PARTICLE_COUNT);
  const vy = new Float32Array(PARTICLE_COUNT);
  const vz = new Float32Array(PARTICLE_COUNT);
  const cr = new Float32Array(PARTICLE_COUNT);
  const cg = new Float32Array(PARTICLE_COUNT);
  const cb = new Float32Array(PARTICLE_COUNT);
  const dx = new Float32Array(PARTICLE_COUNT);
  const dy = new Float32Array(PARTICLE_COUNT);
  const dvx = new Float32Array(PARTICLE_COUNT);
  const dvy = new Float32Array(PARTICLE_COUNT);
  const energy = new Float32Array(PARTICLE_COUNT);
  const seed = new Float32Array(PARTICLE_COUNT);

  const bgX = new Float32Array(BG_COUNT);
  const bgY = new Float32Array(BG_COUNT);
  const bgVy = new Float32Array(BG_COUNT);
  const bgPh = new Float32Array(BG_COUNT);
  const vertData = new Float32Array(TOTAL_VERTS * STRIDE_FLOATS);

  let stateSeeded = false;
  let currentLogoIdx = 0;
  let paletteMode = "brand"; // 'brand' | 'catppuccin' | 'mono' | 'matrix'
  let rotY = 0;
  let elapsedSim = 0;
  let switchTimer = 0;

  // Radial magnetic ripple state triggered by pulse(accentCssColor?)
  let pulseStrength = 0;
  let pulseWave = 0;
  let pulseR = 0.9608;
  let pulseG = 0.7608;
  let pulseB = 0.9059;

  function initParticlesToLogo(idx) {
    ensureAssets();
    const c = logoClouds[idx];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const o = i * 6;
      px[i] = c[o];
      py[i] = c[o + 1];
      pz[i] = c[o + 2];
      vx[i] = 0;
      vy[i] = 0;
      vz[i] = 0;
      dx[i] = 0;
      dy[i] = 0;
      dvx[i] = 0;
      dvy[i] = 0;
      energy[i] = 0;
      cr[i] = c[o + 3];
      cg[i] = c[o + 4];
      cb[i] = c[o + 5];
      seed[i] = (i * 1973) % 997;
    }
    if (!stateSeeded) {
      for (let i = 0; i < BG_COUNT; i++) {
        bgX[i] = Math.random();
        bgY[i] = Math.random();
        bgVy[i] = 0.008 + Math.random() * 0.015;
        bgPh[i] = Math.random() * Math.PI * 2;
      }
      stateSeeded = true;
    }
  }

  /* ------------------------------------------------------------------------
     3. Active Mount & Renderer State
     ------------------------------------------------------------------------ */
  let cardEl = null;
  let canvasEl = null;
  let labelEl = null;

  let gl = null;
  let prog = null;
  let vbo = null;
  let vao = null;
  let atlasTex = null;
  let uRes = null;
  let uAtlas = null;
  let uGlyphCount = null;
  let ctx2d = null;
  let rendererMode = "none"; // 'webgl2' | '2d' | 'none'
  let contextLost = false;

  let vw = 640;
  let vh = 420;
  let dpr = 1;

  let rafId = null;
  let lastFrameNow = 0;
  let inView = false;
  let isFullscreen = false;
  let lastFocusEl = null;
  let prevCardRole = "region";
  let io = null;
  let ro = null;

  // Continuous pointer sweep state (canvas-local CSS px)
  let mouseX = -9999;
  let mouseY = -9999;
  let prevMx = -9999;
  let prevMy = -9999;
  let mouseVx = 0;
  let mouseVy = 0;
  let mouseActive = false;
  let isPointerDown = false;
  let downClientX = 0;
  let downClientY = 0;
  let lastDragDist = 0;

  let mountCleanupFns = [];

  function addTrackedListener(target, type, fn, opts) {
    if (!target) return;
    target.addEventListener(type, fn, opts);
    mountCleanupFns.push(() => {
      try {
        target.removeEventListener(type, fn, opts);
      } catch (_) {}
    });
  }

  /* ------------------------------------------------------------------------
     4. WebGL2 Init / Cleanup + Graceful Canvas2D Fallback
     ------------------------------------------------------------------------ */
  function compileShader(context, type, src) {
    const sh = context.createShader(type);
    if (!sh) throw new Error("createShader failed");
    context.shaderSource(sh, src);
    context.compileShader(sh);
    if (!context.getShaderParameter(sh, context.COMPILE_STATUS)) {
      const log = context.getShaderInfoLog(sh) || "Shader compile error";
      context.deleteShader(sh);
      throw new Error(log);
    }
    return sh;
  }

  function initWebGL2Resources(context) {
    ensureAssets();
    const vs = compileShader(context, context.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(context, context.FRAGMENT_SHADER, FRAG_SRC);
    const program = context.createProgram();
    if (!program) {
      context.deleteShader(vs);
      context.deleteShader(fs);
      throw new Error("createProgram failed");
    }
    context.attachShader(program, vs);
    context.attachShader(program, fs);
    context.linkProgram(program);
    context.deleteShader(vs);
    context.deleteShader(fs);
    if (!context.getProgramParameter(program, context.LINK_STATUS)) {
      const log = context.getProgramInfoLog(program) || "Program link error";
      context.deleteProgram(program);
      throw new Error(log);
    }
    context.useProgram(program);

    const tex = context.createTexture();
    context.activeTexture(context.TEXTURE0);
    context.bindTexture(context.TEXTURE_2D, tex);
    context.texImage2D(context.TEXTURE_2D, 0, context.RGBA, context.RGBA, context.UNSIGNED_BYTE, atlasCanvas);
    context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MIN_FILTER, context.LINEAR);
    context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MAG_FILTER, context.LINEAR);
    context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_S, context.CLAMP_TO_EDGE);
    context.texParameteri(context.TEXTURE_2D, context.TEXTURE_WRAP_T, context.CLAMP_TO_EDGE);

    const locRes = context.getUniformLocation(program, "u_res");
    const locAtlas = context.getUniformLocation(program, "u_atlas");
    const locGlyphCount = context.getUniformLocation(program, "u_glyphCount");
    context.uniform1i(locAtlas, 0);
    context.uniform1f(locGlyphCount, GLYPH_COUNT);

    const buffer = context.createBuffer();
    const arrayObj = context.createVertexArray();
    context.bindVertexArray(arrayObj);
    context.bindBuffer(context.ARRAY_BUFFER, buffer);
    context.bufferData(context.ARRAY_BUFFER, vertData.byteLength, context.DYNAMIC_DRAW);

    const strideBytes = STRIDE_FLOATS * 4;
    context.enableVertexAttribArray(0);
    context.vertexAttribPointer(0, 2, context.FLOAT, false, strideBytes, 0);
    context.enableVertexAttribArray(1);
    context.vertexAttribPointer(1, 4, context.FLOAT, false, strideBytes, 8);
    context.enableVertexAttribArray(2);
    context.vertexAttribPointer(2, 1, context.FLOAT, false, strideBytes, 24);
    context.enableVertexAttribArray(3);
    context.vertexAttribPointer(3, 1, context.FLOAT, false, strideBytes, 28);

    context.enable(context.BLEND);
    context.blendFunc(context.SRC_ALPHA, context.ONE_MINUS_SRC_ALPHA);

    prog = program;
    atlasTex = tex;
    vbo = buffer;
    vao = arrayObj;
    uRes = locRes;
    uAtlas = locAtlas;
    uGlyphCount = locGlyphCount;
  }

  function releaseGpuResources(loseCtx) {
    if (gl) {
      try {
        if (!gl.isContextLost()) {
          if (vao) gl.deleteVertexArray(vao);
          if (vbo) gl.deleteBuffer(vbo);
          if (atlasTex) gl.deleteTexture(atlasTex);
          if (prog) gl.deleteProgram(prog);
          if (loseCtx) {
            const loseExt = gl.getExtension("WEBGL_lose_context");
            if (loseExt) loseExt.loseContext();
          }
        }
      } catch (_) {}
    }
    gl = null;
    prog = null;
    vbo = null;
    vao = null;
    atlasTex = null;
    uRes = null;
    uAtlas = null;
    uGlyphCount = null;
    ctx2d = null;
    rendererMode = "none";
    contextLost = false;
  }

  function initRenderer() {
    if (!canvasEl) return false;
    let webgl = null;
    try {
      webgl = canvasEl.getContext("webgl2", {
        alpha: false,
        antialias: true,
        depth: false,
        powerPreference: "high-performance",
      });
    } catch (_) {
      webgl = null;
    }

    if (webgl) {
      try {
        gl = webgl;
        initWebGL2Resources(gl);
        rendererMode = "webgl2";
        if (cardEl) cardEl.dataset.asciiRenderer = "webgl2";
        return true;
      } catch (_) {
        releaseGpuResources(true);
      }
    }

    // Graceful Canvas2D fallback (zero crash, zero blank stage!)
    try {
      ctx2d = canvasEl.getContext("2d", { alpha: false });
      if (ctx2d) {
        rendererMode = "2d";
        if (cardEl) cardEl.dataset.asciiRenderer = "canvas2d";
        return true;
      }
    } catch (_) {
      ctx2d = null;
    }
    rendererMode = "none";
    return false;
  }

  function resizeCanvas() {
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    const nextW = Math.max(1, Math.round(rect.width || (cardEl ? cardEl.clientWidth : 0) || window.innerWidth));
    const nextH = Math.max(1, Math.round(rect.height || (isFullscreen ? window.innerHeight : 420)));
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

    vw = nextW;
    vh = nextH;
    dpr = nextDpr;

    const targetPw = Math.max(1, Math.floor(vw * dpr));
    const targetPh = Math.max(1, Math.floor(vh * dpr));
    if (canvasEl.width !== targetPw || canvasEl.height !== targetPh) {
      canvasEl.width = targetPw;
      canvasEl.height = targetPh;
    }
    if (gl && !contextLost) {
      gl.viewport(0, 0, canvasEl.width, canvasEl.height);
    } else if (ctx2d) {
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  /* ------------------------------------------------------------------------
     5. Physics & Single-Draw-Call WebGL2 / Canvas2D Render Step
     ------------------------------------------------------------------------ */
  let lastAudioSyncOn = false;
  let lastAudioBeatT = -10;
  let audioTintStep = 0;
  const AUDIO_TINTS = [
    [0.9608, 0.7608, 0.9059], // Sakura Pink
    [0.7765, 0.6275, 0.9647], // Mauve
    [0.5451, 0.8353, 0.7922], // Teal
  ];

  function stepAndPack(dt) {
    elapsedSim += dt;
    switchTimer += dt;
    if (dt > 0 && switchTimer >= SWITCH_INTERVAL) {
      switchToLogo(currentLogoIdx + 1, false);
    }

    const ap =
      !isReducedMotion() && window.CxestyAudioPulse && typeof window.CxestyAudioPulse.sample === "function"
        ? window.CxestyAudioPulse.sample(performance.now())
        : null;
    const audioActive = Boolean(ap && ap.active);
    if (cardEl && audioActive !== lastAudioSyncOn) {
      lastAudioSyncOn = audioActive;
      cardEl.classList.toggle("is-audio-sync", audioActive);
      const pill = cardEl.querySelector(".ascii-morph-pill");
      if (pill) pill.textContent = audioActive ? "WEBGL2 · 2100 · ♪" : "WEBGL2 · 2100";
    }
    const audioBass = audioActive ? ap.bass : 0;
    const audioMid = audioActive ? ap.mid : 0;
    const audioHigh = audioActive ? ap.high : 0;
    const audioEnergy = audioActive ? ap.energy : 0;

    const tSec = elapsedSim;
    rotY += dt * (0.62 + audioEnergy * 0.34);
    const rotX = Math.sin(tSec * 0.45) * 0.20 + audioBass * 0.05;
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    if (audioActive && ap.beat > 0.36 && tSec - lastAudioBeatT > 0.32 && pulseStrength < 0.45) {
      lastAudioBeatT = tSec;
      const tint = AUDIO_TINTS[audioTintStep % AUDIO_TINTS.length];
      audioTintStep += 1;
      pulseR = tint[0];
      pulseG = tint[1];
      pulseB = tint[2];
      pulseStrength = Math.max(pulseStrength, 0.30 + ap.beat * 0.34);
      pulseWave = 0.0;
    }

    if (dt > 0) {
      const mDamp = Math.exp(-dt * 10.0);
      mouseVx *= mDamp;
      mouseVy *= mDamp;
    }

    const cx = vw * 0.5;
    const minDim = Math.min(vw, vh);
    const cy = vh * (isFullscreen ? 0.49 : 0.485);
    const scale = minDim * (isFullscreen ? 0.34 : 0.36) * (1.0 + audioBass * 0.085);
    const fov = 3.2;
    const disturbRadius = Math.max(54, minDim * (isFullscreen ? 0.22 : 0.24));
    const disturbR2 = disturbRadius * disturbRadius;

    const segDx = mouseX - prevMx;
    const segDy = mouseY - prevMy;
    const segLen2 = segDx * segDx + segDy * segDy;

    const tgt = logoClouds[currentLogoIdx];
    const morphK = 16.0;
    const morphDamp = dt > 0 ? Math.exp(-dt * 7.8) : 1.0;
    const distK = 18.0;
    const distDamp = dt > 0 ? Math.exp(-dt * 6.2) : 1.0;
    const cLerp = dt > 0 ? Math.min(1, dt * 6.0) : 1.0;
    const minPt = isFullscreen
      ? minDim < 420
        ? 8.4
        : 10.0
      : minDim < 260
      ? 6.8
      : minDim < 320
      ? 7.5
      : 8.8;
    const divPt = isFullscreen ? 19.0 : 15.5;
    const basePtSize = Math.max(minPt, Math.min(16.0, scale / divPt)) * dpr;

    if (dt > 0 && pulseStrength > 0) {
      pulseWave += dt * 3.2;
      pulseStrength = Math.max(0, pulseStrength - dt * 1.85);
    }
    const hasPulse = pulseStrength > 0.005;

    const isMatrix = paletteMode === "matrix";
    const isMono = paletteMode === "mono";
    const isCatppuccin = paletteMode === "catppuccin";

    // Ambient background dust
    for (let i = 0; i < BG_COUNT; i++) {
      if (dt > 0) {
        bgY[i] -= bgVy[i] * dt;
        if (bgY[i] < 0) {
          bgY[i] = 1;
          bgX[i] = Math.random();
        }
      }
      const a = 0.08 + 0.12 * Math.sin(tSec * 1.2 + bgPh[i]);
      const vo = i * STRIDE_FLOATS;
      vertData[vo] = bgX[i] * vw;
      vertData[vo + 1] = bgY[i] * vh;
      if (isMatrix) {
        vertData[vo + 2] = 0.29;
        vertData[vo + 3] = 0.87;
        vertData[vo + 4] = 0.50;
      } else if (isCatppuccin) {
        const pinkDust = (i & 1) === 0;
        vertData[vo + 2] = pinkDust ? 0.961 : 0.776;
        vertData[vo + 3] = pinkDust ? 0.761 : 0.627;
        vertData[vo + 4] = pinkDust ? 0.906 : 0.965;
      } else {
        vertData[vo + 2] = 0.70;
        vertData[vo + 3] = 0.78;
        vertData[vo + 4] = 1.00;
      }
      vertData[vo + 5] = a;
      vertData[vo + 6] = 10.0 * dpr;
      vertData[vo + 7] = 0.0;
    }

    // 2100 3D ASCII logo particles in one cache-friendly zero-GC loop
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const to = i * 6;
      if (dt > 0) {
        vx[i] = (vx[i] + (tgt[to] - px[i]) * morphK * dt) * morphDamp;
        vy[i] = (vy[i] + (tgt[to + 1] - py[i]) * morphK * dt) * morphDamp;
        vz[i] = (vz[i] + (tgt[to + 2] - pz[i]) * morphK * dt) * morphDamp;
        px[i] += vx[i] * dt;
        py[i] += vy[i] * dt;
        pz[i] += vz[i] * dt;

        cr[i] += (tgt[to + 3] - cr[i]) * cLerp;
        cg[i] += (tgt[to + 4] - cg[i]) * cLerp;
        cb[i] += (tgt[to + 5] - cb[i]) * cLerp;
      }

      const zRipple = audioActive ? Math.sin(Math.hypot(px[i], py[i]) * 5.2 - tSec * 5.0) * audioMid * 0.11 : 0;
      const pzEff = pz[i] + zRipple;
      const x1 = px[i] * cosY + pzEff * sinY;
      const z1 = -px[i] * sinY + pzEff * cosY;
      const y2 = py[i] * cosX - z1 * sinX;
      const z2 = py[i] * sinX + z1 * cosX;

      const persp = fov / (fov - z2);
      const baseSx = cx + x1 * scale * persp;
      const baseSy = cy + y2 * scale * persp;

      if (dt > 0 && mouseActive) {
        const curSx = baseSx + dx[i];
        const curSy = baseSy + dy[i];
        let projX = mouseX;
        let projY = mouseY;
        if (segLen2 > 1.0) {
          let u = ((curSx - prevMx) * segDx + (curSy - prevMy) * segDy) / segLen2;
          if (u < 0) u = 0;
          else if (u > 1) u = 1;
          projX = prevMx + u * segDx;
          projY = prevMy + u * segDy;
        }
        const mdx = curSx - projX;
        const mdy = curSy - projY;
        const d2 = mdx * mdx + mdy * mdy;
        if (d2 < disturbR2 && d2 > 0.01) {
          const dist = Math.sqrt(d2);
          const fall = 1.0 - dist / disturbRadius;
          const nx = mdx / dist;
          const ny = mdy / dist;
          const push = fall * fall * 5200.0 * dt;
          const swirl = fall * 1550.0 * dt * ((seed[i] & 1) === 0 ? 1.0 : -1.0);
          dvx[i] += nx * push - ny * swirl + mouseVx * fall * 46.0 * dt;
          dvy[i] += ny * push + nx * swirl + mouseVy * fall * 46.0 * dt;
          const ne = energy[i] + fall * 0.78;
          energy[i] = ne > 1.0 ? 1.0 : ne;
        }
      }

      if (dt > 0) {
        dvx[i] = (dvx[i] - dx[i] * distK * dt) * distDamp;
        dvy[i] = (dvy[i] - dy[i] * distK * dt) * distDamp;
        dx[i] += dvx[i] * dt;
        dy[i] += dvy[i] * dt;
        const e = energy[i] - dt * 1.45;
        energy[i] = e > 0 ? e : 0;
      }

      const depthN = Math.max(0, Math.min(1, (z2 + 1.0) * 0.5));
      const waveBand = hasPulse
        ? Math.max(0, 1.0 - Math.abs(Math.hypot(x1, y2) - pulseWave) * 3.1) * pulseStrength
        : 0;
      const effEnergy = Math.min(1.0, energy[i] + waveBand * 0.65 + audioHigh * 0.16);
      const alpha = 0.28 + depthN * 0.72;
      const gIdx =
        effEnergy > 0.55
          ? 9.0
          : Math.min(8.0, Math.floor(depthN * 8.0 + effEnergy * 2.0));

      let rr;
      let gg;
      let bb;
      if (isMatrix) {
        const gv = Math.min(1.0, 0.42 + depthN * 0.58 + effEnergy * 0.35);
        rr = gv * 0.30;
        gg = gv;
        bb = gv * 0.45;
      } else if (isMono) {
        const mv = Math.min(1.0, 0.52 + depthN * 0.48 + effEnergy * 0.30);
        rr = mv;
        gg = mv;
        bb = Math.min(1.0, mv + 0.05);
      } else if (isCatppuccin) {
        // 4-stop Catppuccin Macchiato gradient across 3D angle & depth:
        // #f5c2e7 Sakura Pink -> #c6a0f6 Mauve -> #8aadf4 Blue -> #8bd5ca Teal
        let u = 0.5 + x1 * 0.38 - y2 * 0.26 + (depthN - 0.5) * 0.45 + Math.sin(tSec * 0.4 + x1) * 0.08;
        if (u < 0) u = 0;
        else if (u > 1) u = 1;
        const s = u * 3.0;
        if (s < 1.0) {
          rr = 0.9608 + (0.7765 - 0.9608) * s;
          gg = 0.7608 + (0.6275 - 0.7608) * s;
          bb = 0.9059 + (0.9647 - 0.9059) * s;
        } else if (s < 2.0) {
          const f = s - 1.0;
          rr = 0.7765 + (0.5412 - 0.7765) * f;
          gg = 0.6275 + (0.6784 - 0.6275) * f;
          bb = 0.9647 + (0.9569 - 0.9647) * f;
        } else {
          const f = s - 2.0;
          rr = 0.5412 + (0.5451 - 0.5412) * f;
          gg = 0.6784 + (0.8353 - 0.6784) * f;
          bb = 0.9569 + (0.7922 - 0.9569) * f;
        }
        const lum = 0.76 + depthN * 0.24;
        const boost = effEnergy * 0.34;
        rr = Math.min(1.0, rr * lum + boost);
        gg = Math.min(1.0, gg * lum + boost);
        bb = Math.min(1.0, bb * lum + boost);
      } else {
        rr = Math.min(1.0, cr[i] + effEnergy * 0.45);
        gg = Math.min(1.0, cg[i] + effEnergy * 0.45);
        bb = Math.min(1.0, cb[i] + effEnergy * 0.45);
      }

      if (waveBand > 0.01 && !isMatrix && !isMono) {
        const mix = waveBand * 0.68;
        rr = Math.min(1.0, rr + (pulseR - rr) * mix + waveBand * 0.14);
        gg = Math.min(1.0, gg + (pulseG - gg) * mix + waveBand * 0.14);
        bb = Math.min(1.0, bb + (pulseB - bb) * mix + waveBand * 0.14);
      }

      const vo = (BG_COUNT + i) * STRIDE_FLOATS;
      vertData[vo] = baseSx + dx[i];
      vertData[vo + 1] = baseSy + dy[i];
      vertData[vo + 2] = rr;
      vertData[vo + 3] = gg;
      vertData[vo + 4] = bb;
      vertData[vo + 5] = alpha;
      vertData[vo + 6] = basePtSize * (0.78 + depthN * 0.42 + effEnergy * 0.25 + audioBass * 0.11);
      vertData[vo + 7] = gIdx;
    }

    if (dt > 0 && mouseActive) {
      prevMx = mouseX;
      prevMy = mouseY;
    }
  }

  function flushFrame() {
    const isMatrix = paletteMode === "matrix";
    if (rendererMode === "webgl2" && gl && !contextLost) {
      if (isMatrix) gl.clearColor(0.008, 0.031, 0.016, 1.0);
      else gl.clearColor(0.024, 0.031, 0.059, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.uniform2f(uRes, vw, vh);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertData);
      gl.drawArrays(gl.POINTS, 0, TOTAL_VERTS);
      return;
    }

    if (rendererMode === "2d" && ctx2d) {
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.fillStyle = isMatrix ? "#020804" : "#06080f";
      ctx2d.fillRect(0, 0, vw, vh);
      ctx2d.textAlign = "center";
      ctx2d.textBaseline = "middle";
      let lastPx = -1;
      for (let i = 0; i < TOTAL_VERTS; i++) {
        const vo = i * STRIDE_FLOATS;
        const sx = vertData[vo];
        const sy = vertData[vo + 1];
        if (sx < -24 || sx > vw + 24 || sy < -24 || sy > vh + 24) continue;
        const r = Math.round(vertData[vo + 2] * 255);
        const g = Math.round(vertData[vo + 3] * 255);
        const b = Math.round(vertData[vo + 4] * 255);
        const a = vertData[vo + 5];
        const pxSize = Math.max(7, Math.round((vertData[vo + 6] / dpr) * 0.82));
        if (pxSize !== lastPx) {
          ctx2d.font = `700 ${pxSize}px "Cascadia Mono", "JetBrains Mono", "Fira Code", Consolas, monospace`;
          lastPx = pxSize;
        }
        const glyphIdx = Math.max(0, Math.min(GLYPH_COUNT - 1, Math.round(vertData[vo + 7])));
        ctx2d.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
        ctx2d.fillText(GLYPHS[glyphIdx], sx, sy);
      }
    }
  }

  function renderSingleFrame() {
    if (!cardEl || !canvasEl || !cardEl.isConnected || rendererMode === "none" || contextLost) return;
    stepAndPack(0);
    flushFrame();
  }

  /* ------------------------------------------------------------------------
     6. Loop & Battery / Visibility / Overlay / Reduced-Motion Scheduling
     ------------------------------------------------------------------------ */
  function isOtherOpaqueOverlayOpen() {
    if (!core || typeof core.isFullscreenOpaqueOpen !== "function") return false;
    return Boolean(core.isFullscreenOpaqueOpen("ascii-fs"));
  }

  function shouldAnimate() {
    if (!cardEl || !canvasEl || !cardEl.isConnected || !canvasEl.isConnected) return false;
    if (rendererMode === "none" || contextLost) return false;
    if (document.hidden) return false;
    if (isReducedMotion()) return false;
    if (!isFullscreen && !inView) return false;
    if (isOtherOpaqueOverlayOpen()) return false;
    return true;
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function tick(now) {
    if (!cardEl || !cardEl.isConnected) {
      unmount();
      return;
    }
    if (!shouldAnimate()) {
      rafId = null;
      return;
    }
    const dt = Math.min(0.033, Math.max(0.001, (now - lastFrameNow) / 1000));
    lastFrameNow = now;
    stepAndPack(dt);
    flushFrame();
    rafId = requestAnimationFrame(tick);
  }

  function syncLoop() {
    if (!shouldAnimate()) {
      stopLoop();
      return;
    }
    if (rafId !== null) return;
    lastFrameNow = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     7. UI Synchronization (Label, Palette Buttons, Logo Strip, Fullscreen)
     ------------------------------------------------------------------------ */
  function syncLabelAndLogoStrip() {
    if (labelEl) {
      labelEl.textContent = `> ${LOGOS[currentLogoIdx].name}_`;
    }
    if (!cardEl) return;
    let activeBtn = null;
    cardEl.querySelectorAll("[data-ascii-logo]").forEach((btn) => {
      const idx = parseInt(btn.getAttribute("data-ascii-logo"), 10);
      const act = idx === currentLogoIdx;
      btn.classList.toggle("active", act);
      btn.setAttribute("aria-pressed", act ? "true" : "false");
      if (act) activeBtn = btn;
    });
    if (activeBtn) {
      const strip = activeBtn.closest(".ascii-logo-strip");
      if (strip && strip.scrollWidth > strip.clientWidth + 2 && typeof strip.scrollTo === "function") {
        const base = activeBtn.offsetParent === strip ? 0 : strip.offsetLeft;
        const left = Math.max(0, activeBtn.offsetLeft - base - (strip.clientWidth - activeBtn.offsetWidth) * 0.5);
        strip.scrollTo({ left, behavior: isReducedMotion() ? "auto" : "smooth" });
      }
    }
  }

  function syncPaletteButtons() {
    if (!cardEl) return;
    cardEl.querySelectorAll("button[data-ascii-palette]").forEach((btn) => {
      const act = btn.getAttribute("data-ascii-palette") === paletteMode;
      btn.classList.toggle("active", act);
      btn.setAttribute("aria-pressed", act ? "true" : "false");
    });
    cardEl.dataset.asciiActivePalette = paletteMode;
  }

  function syncLang() {
    if (!cardEl) return;
    const fsBtn = cardEl.querySelector("[data-ascii-fs]");
    if (fsBtn) {
      const hasDualSpans = Boolean(
        fsBtn.querySelector(".ascii-fs-enter") && fsBtn.querySelector(".ascii-fs-exit")
      );
      if (!hasDualSpans) {
        fsBtn.textContent = isFullscreen
          ? t("✕ 退出全屏", "✕ Exit Fullscreen")
          : t("⛶ 全屏", "⛶ Fullscreen");
      }
      fsBtn.classList.toggle("active", isFullscreen);
      fsBtn.setAttribute("aria-pressed", isFullscreen ? "true" : "false");
      fsBtn.setAttribute(
        "aria-label",
        isFullscreen
          ? t("退出 3D ASCII 全屏舞台", "Exit 3D ASCII fullscreen stage")
          : t("全屏展开 3D ASCII 舞台", "Open 3D ASCII fullscreen stage")
      );
    }
    if (canvasEl) {
      canvasEl.setAttribute(
        "aria-label",
        t(
          "3D ASCII Logo Morph WebGL2 交互粒子画布",
          "3D ASCII Logo Morph WebGL2 interactive particle canvas"
        )
      );
    }
  }

  /* ------------------------------------------------------------------------
     8. Public Interactive Controls (Logo Switch, Palette, Fullscreen)
     ------------------------------------------------------------------------ */
  function switchToLogo(nextIdx, triggerPulse) {
    ensureAssets();
    const targetIdx = ((Number(nextIdx) || 0) % LOGOS.length + LOGOS.length) % LOGOS.length;
    currentLogoIdx = targetIdx;
    switchTimer = 0;

    if (isReducedMotion()) {
      initParticlesToLogo(currentLogoIdx);
      syncLabelAndLogoStrip();
      renderSingleFrame();
      return;
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const ang = (seed[i] / 997) * Math.PI * 2;
      const burst = 1.2 + ((seed[i] % 37) / 37) * 1.2;
      vx[i] += Math.cos(ang) * burst;
      vy[i] += Math.sin(ang) * burst;
      vz[i] += ((seed[i] % 19) / 19 - 0.5) * 2.2;
      energy[i] = Math.min(1, energy[i] + 0.7);
    }
    syncLabelAndLogoStrip();
    if (triggerPulse) {
      window.dispatchEvent(new CustomEvent("cxesty:pulse", { detail: { strength: 0.75 } }));
    }
    if (rafId === null) renderSingleFrame();
  }

  function ensureMounted() {
    if (cardEl && cardEl.isConnected && canvasEl && canvasEl.isConnected) return true;
    return mount();
  }

  function next() {
    if (!ensureMounted()) return;
    switchToLogo(currentLogoIdx + 1, true);
  }

  function selectLogo(idx) {
    if (!ensureMounted()) return;
    const n = parseInt(idx, 10);
    if (!Number.isFinite(n)) return;
    switchToLogo(n, true);
  }

  function parseAccentColor(raw) {
    let str = typeof raw === "string" ? raw.trim() : "";
    if (!str) return null;
    if (str.startsWith("var(")) {
      const m = str.match(/var\(\s*(--[^,\s)]+)/);
      if (m && document.documentElement) {
        try {
          str = getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim();
        } catch (_) {
          str = "";
        }
      }
    }
    if (str.startsWith("#")) {
      const hex = str.slice(1);
      if (hex.length === 3) {
        const r = parseInt(hex[0] + hex[0], 16);
        const g = parseInt(hex[1] + hex[1], 16);
        const b = parseInt(hex[2] + hex[2], 16);
        if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
          return [r / 255, g / 255, b / 255];
        }
      } else if (hex.length >= 6) {
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
          return [r / 255, g / 255, b / 255];
        }
      }
    }
    const rgb = str.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
    if (rgb) {
      return [
        Math.max(0, Math.min(1, Number(rgb[1]) / 255)),
        Math.max(0, Math.min(1, Number(rgb[2]) / 255)),
        Math.max(0, Math.min(1, Number(rgb[3]) / 255)),
      ];
    }
    return null;
  }

  function pulse(accentCssColor) {
    if (!cardEl || !cardEl.isConnected || rendererMode === "none" || contextLost) return;
    if (isReducedMotion()) return;
    const parsed = parseAccentColor(accentCssColor);
    if (parsed) {
      pulseR = parsed[0];
      pulseG = parsed[1];
      pulseB = parsed[2];
    } else {
      pulseR = 0.9608;
      pulseG = 0.7608;
      pulseB = 0.9059;
    }
    pulseStrength = 1.0;
    pulseWave = 0.0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const rx = px[i];
      const ry = py[i];
      const dist = Math.hypot(rx, ry) + 0.001;
      const nx = rx / dist;
      const ny = ry / dist;
      const ringAmp = (0.45 + 0.55 * (1.0 - Math.min(1.0, dist))) * (0.75 + ((seed[i] % 29) / 29) * 0.5);
      const push = 240.0 * ringAmp;
      const swirl = 75.0 * ringAmp * ((seed[i] & 1) === 0 ? 1.0 : -1.0);
      dvx[i] += nx * push - ny * swirl;
      dvy[i] += ny * push + nx * swirl;
      vz[i] += ((seed[i] % 17) / 17 - 0.5) * 0.45;
      const sparkle = 0.32 + ((seed[i] % 23) / 23) * 0.42;
      energy[i] = Math.min(1.0, energy[i] + sparkle);
    }

    if (rafId === null) syncLoop();
  }

  function setPalette(mode) {
    const clean = String(mode || "").toLowerCase();
    if (!VALID_PALETTES.has(clean)) return;
    paletteMode = clean;
    ensureMounted();
    syncPaletteButtons();
    if (rafId === null) renderSingleFrame();
  }

  function isOpen() {
    return Boolean(isFullscreen && cardEl && cardEl.isConnected && cardEl.classList.contains("is-fullscreen"));
  }

  function openFullscreen() {
    if (!ensureMounted()) return;
    if (isOpen()) return;
    lastFocusEl = document.activeElement;
    prevCardRole = cardEl.getAttribute("role") || "region";
    isFullscreen = true;
    document.documentElement.classList.add("ascii-fs-open");
    cardEl.classList.add("is-fullscreen");
    cardEl.setAttribute("role", "dialog");
    cardEl.setAttribute("aria-modal", "true");
    syncLang();
    if (core && typeof core.registerEsc === "function") {
      core.registerEsc("ascii-fs", 148, isOpen, closeFullscreen);
    }
    if (core && typeof core.notifyOverlayChange === "function") {
      core.notifyOverlayChange();
    }
    resizeCanvas();
    if (isReducedMotion()) renderSingleFrame();
    else syncLoop();
    requestAnimationFrame(() => {
      resizeCanvas();
      if (isReducedMotion()) renderSingleFrame();
    });
    const fsBtn = cardEl.querySelector("[data-ascii-fs]");
    if (fsBtn && typeof fsBtn.focus === "function") {
      setTimeout(() => {
        try {
          fsBtn.focus({ preventScroll: true });
        } catch (_) {}
      }, 30);
    }
  }

  function closeFullscreen() {
    if (!isFullscreen) return;
    isFullscreen = false;
    document.documentElement.classList.remove("ascii-fs-open");
    if (cardEl) {
      cardEl.classList.remove("is-fullscreen");
      if (prevCardRole) cardEl.setAttribute("role", prevCardRole);
      else cardEl.removeAttribute("role");
      cardEl.removeAttribute("aria-modal");
    }
    syncLang();
    if (core && typeof core.notifyOverlayChange === "function") {
      core.notifyOverlayChange();
    }
    resizeCanvas();
    if (isReducedMotion()) renderSingleFrame();
    else syncLoop();
    requestAnimationFrame(() => {
      resizeCanvas();
      if (isReducedMotion()) renderSingleFrame();
    });
    if (lastFocusEl && typeof lastFocusEl.focus === "function" && document.contains(lastFocusEl)) {
      try {
        lastFocusEl.focus({ preventScroll: true });
      } catch (_) {}
    }
    lastFocusEl = null;
  }

  /* ------------------------------------------------------------------------
     9. Pointer / Touch / Control Binding & Clean PJAX Mount / Unmount
     ------------------------------------------------------------------------ */
  function clearPointer() {
    mouseActive = false;
    mouseX = -9999;
    mouseY = -9999;
    prevMx = -9999;
    prevMy = -9999;
    mouseVx = 0;
    mouseVy = 0;
  }

  function updatePointerFromClient(clientX, clientY, isStart) {
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    if (!mouseActive || isStart) {
      prevMx = lx;
      prevMy = ly;
      mouseX = lx;
      mouseY = ly;
      mouseVx = 0;
      mouseVy = 0;
      mouseActive = true;
      return;
    }
    mouseVx = (lx - mouseX) * 0.75;
    mouseVy = (ly - mouseY) * 0.75;
    mouseX = lx;
    mouseY = ly;
  }

  function bindCardInteractions() {
    // Control bar & logo strip click delegation (stopPropagation prevents fallback double-fire)
    addTrackedListener(cardEl, "click", (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      const palBtn = target.closest("button[data-ascii-palette]");
      if (palBtn && palBtn !== cardEl && cardEl.contains(palBtn)) {
        e.stopPropagation();
        setPalette(palBtn.getAttribute("data-ascii-palette"));
        return;
      }

      const nextBtn = target.closest("[data-ascii-next]");
      if (nextBtn && nextBtn !== cardEl && cardEl.contains(nextBtn)) {
        e.stopPropagation();
        next();
        return;
      }

      const logoBtn = target.closest("[data-ascii-logo]");
      if (logoBtn && logoBtn !== cardEl && cardEl.contains(logoBtn)) {
        e.stopPropagation();
        selectLogo(logoBtn.getAttribute("data-ascii-logo"));
        return;
      }

      const fsBtn = target.closest("[data-ascii-fs]");
      if (fsBtn && fsBtn !== cardEl && cardEl.contains(fsBtn)) {
        e.stopPropagation();
        if (isOpen()) closeFullscreen();
        else openFullscreen();
      }
    });

    // Pointer + Touch sweep physics on canvas
    addTrackedListener(
      canvasEl,
      "pointerdown",
      (e) => {
        isPointerDown = true;
        downClientX = e.clientX;
        downClientY = e.clientY;
        lastDragDist = 0;
        updatePointerFromClient(e.clientX, e.clientY, true);
      },
      { passive: true }
    );

    addTrackedListener(
      canvasEl,
      "pointermove",
      (e) => {
        if (isPointerDown) {
          const dist = Math.hypot(e.clientX - downClientX, e.clientY - downClientY);
          if (dist > lastDragDist) lastDragDist = dist;
        }
        updatePointerFromClient(e.clientX, e.clientY, false);
      },
      { passive: true }
    );

    addTrackedListener(
      canvasEl,
      "pointerup",
      (e) => {
        isPointerDown = false;
        if (e.pointerType !== "mouse") clearPointer();
      },
      { passive: true }
    );

    addTrackedListener(
      canvasEl,
      "pointercancel",
      () => {
        isPointerDown = false;
        clearPointer();
      },
      { passive: true }
    );

    addTrackedListener(
      canvasEl,
      "pointerleave",
      () => {
        isPointerDown = false;
        clearPointer();
      },
      { passive: true }
    );

    // Passive legacy touch fallback ONLY when PointerEvent is unavailable
    // (avoids double touch-impulse jitter on modern iOS/Android PointerEvent browsers)
    if (!(typeof window !== "undefined" && "PointerEvent" in window)) {
      addTrackedListener(
        canvasEl,
        "touchstart",
        (e) => {
          if (!e.touches || e.touches.length === 0) return;
          const touch = e.touches[0];
          isPointerDown = true;
          downClientX = touch.clientX;
          downClientY = touch.clientY;
          lastDragDist = 0;
          updatePointerFromClient(touch.clientX, touch.clientY, true);
        },
        { passive: true }
      );

      addTrackedListener(
        canvasEl,
        "touchmove",
        (e) => {
          if (!e.touches || e.touches.length === 0) return;
          const touch = e.touches[0];
          if (isPointerDown) {
            const dist = Math.hypot(touch.clientX - downClientX, touch.clientY - downClientY);
            if (dist > lastDragDist) lastDragDist = dist;
          }
          updatePointerFromClient(touch.clientX, touch.clientY, false);
        },
        { passive: true }
      );

      addTrackedListener(
        canvasEl,
        "touchend",
        () => {
          isPointerDown = false;
          clearPointer();
        },
        { passive: true }
      );

      addTrackedListener(
        canvasEl,
        "touchcancel",
        () => {
          isPointerDown = false;
          clearPointer();
        },
        { passive: true }
      );
    }

    // Click canvas bursts to next logo (only if not dragged!)
    addTrackedListener(canvasEl, "click", () => {
      if (lastDragDist > 10) {
        lastDragDist = 0;
        return;
      }
      next();
    });

    // WebGL context loss / restoration handling
    addTrackedListener(canvasEl, "webglcontextlost", (e) => {
      e.preventDefault();
      contextLost = true;
      stopLoop();
    });

    addTrackedListener(canvasEl, "webglcontextrestored", () => {
      contextLost = false;
      if (gl) {
        try {
          initWebGL2Resources(gl);
          resizeCanvas();
          if (isReducedMotion()) renderSingleFrame();
          else syncLoop();
        } catch (_) {
          releaseGpuResources(false);
          initRenderer();
          resizeCanvas();
          renderSingleFrame();
        }
      }
    });

    // Keyboard shortcuts while fullscreen stage is open
    addTrackedListener(window, "keydown", (e) => {
      if (!isOpen()) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "Escape" && !core) {
        e.preventDefault();
        closeFullscreen();
        return;
      }
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        selectLogo(currentLogoIdx - 1);
      } else if (e.key >= "1" && e.key <= "9") {
        selectLogo(parseInt(e.key, 10) - 1);
      }
    });

    addTrackedListener(
      window,
      "resize",
      () => {
        resizeCanvas();
        if (rafId === null) renderSingleFrame();
      },
      { passive: true }
    );
  }

  function unmount() {
    if (isFullscreen) {
      closeFullscreen();
    }
    stopLoop();
    clearPointer();

    if (core && typeof core.unregisterEsc === "function") {
      core.unregisterEsc("ascii-fs");
    }

    if (io) {
      io.disconnect();
      io = null;
    }
    if (ro) {
      ro.disconnect();
      ro = null;
    }

    while (mountCleanupFns.length > 0) {
      const fn = mountCleanupFns.pop();
      try {
        fn();
      } catch (_) {}
    }

    if (cardEl) {
      delete cardEl.dataset.asciiMounted;
      delete cardEl.dataset.asciiRenderer;
      delete cardEl.dataset.asciiActivePalette;
    }

    releaseGpuResources(true);
    cardEl = null;
    canvasEl = null;
    labelEl = null;
    inView = false;
  }

  function mount() {
    const nextCard = document.getElementById("ascii-morph-card");
    const nextCanvas = document.getElementById("ascii-morph-canvas");
    if (!nextCard || !nextCanvas) {
      if (cardEl) unmount();
      return false;
    }

    // Idempotent if already mounted on the exact same connected DOM nodes
    if (cardEl === nextCard && canvasEl === nextCanvas && cardEl.isConnected && rendererMode !== "none") {
      resizeCanvas();
      syncPaletteButtons();
      syncLabelAndLogoStrip();
      syncLang();
      if (isReducedMotion()) renderSingleFrame();
      else syncLoop();
      return true;
    }

    // Tear down any stale mount (e.g. from previous PJAX page)
    if (cardEl) unmount();

    cardEl = nextCard;
    canvasEl = nextCanvas;
    labelEl = document.getElementById("ascii-morph-label");
    cardEl.dataset.asciiMounted = "1";

    ensureAssets();
    if (!stateSeeded) {
      initParticlesToLogo(currentLogoIdx);
    }

    if (!initRenderer()) {
      delete cardEl.dataset.asciiMounted;
      cardEl = null;
      canvasEl = null;
      labelEl = null;
      return false;
    }

    resizeCanvas();
    bindCardInteractions();
    syncPaletteButtons();
    syncLabelAndLogoStrip();
    syncLang();

    if (core && typeof core.registerEsc === "function") {
      core.registerEsc("ascii-fs", 148, isOpen, closeFullscreen);
    }

    // Render 1 crisp frame immediately so Deck 07 never flashes empty
    renderSingleFrame();

    // Observe card size changes cleanly
    if (typeof ResizeObserver === "function") {
      ro = new ResizeObserver(() => {
        resizeCanvas();
        if (rafId === null) renderSingleFrame();
      });
      ro.observe(canvasEl);
    }

    // Auto-pause rAF when scrolled out of viewport (unless fullscreen is open)
    if (typeof IntersectionObserver === "function") {
      const rect = cardEl.getBoundingClientRect();
      inView = rect.bottom > 0 && rect.top < window.innerHeight;
      io = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0] && entries[0].isIntersecting);
          syncLoop();
        },
        { threshold: 0.01 }
      );
      io.observe(cardEl);
    } else {
      inView = true;
    }

    syncLoop();
    return true;
  }

  /* ------------------------------------------------------------------------
     10. Global Lifecycle Listeners (Visibility, Overlay, Language, PJAX, PRM)
     ------------------------------------------------------------------------ */
  document.addEventListener("visibilitychange", syncLoop);
  window.addEventListener("cxesty:overlay-change", syncLoop);
  window.addEventListener("cxesty:lang-change", syncLang);
  window.addEventListener("cxesty:page-ready", () => {
    const nextCard = document.getElementById("ascii-morph-card");
    if (cardEl && cardEl !== nextCard) {
      unmount();
    }
    if (nextCard && nextCard !== cardEl) {
      mount();
    }
  });

  function onReducedMotionChange() {
    if (isReducedMotion()) {
      stopLoop();
      if (cardEl && cardEl.isConnected) {
        initParticlesToLogo(currentLogoIdx);
        renderSingleFrame();
      }
    } else {
      syncLoop();
    }
  }
  if (reducedMotionMq) {
    if (typeof reducedMotionMq.addEventListener === "function") {
      reducedMotionMq.addEventListener("change", onReducedMotionChange);
    } else if (typeof reducedMotionMq.addListener === "function") {
      reducedMotionMq.addListener(onReducedMotionChange);
    }
  }

  window.CxestyAscii = {
    mount,
    unmount,
    next,
    selectLogo,
    setPalette,
    pulse,
    openFullscreen,
    closeFullscreen,
    syncLang,
    isOpen,
  };
})();
