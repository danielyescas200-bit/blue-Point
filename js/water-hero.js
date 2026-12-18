/* ==========================================================================
   Blue Point: "Fill the pool" hero
   The GCS paint-roller idea, retold for a pool builder. The hero starts as a
   bare, freshly sprayed plaster shell. A wavy waterline floods in from the
   bottom left and rises; behind it the real hero photo shows through water
   (caustic light, gentle refraction). Once full, the pointer leaves ripples.

   Rules (same as GCS):
   - plays once per visit (sessionStorage "bp-filled"); after that the hero
     opens already full, ripples still on
   - about 3 seconds, with a 6 second safety net so the hero is never left covered
   - skipped for prefers-reduced-motion
   - no WebGL: a canvas-2D wipe does the same reveal without the refraction
   - stops drawing when the hero is off screen or the tab is hidden
   ========================================================================== */
(function () {
  'use strict';

  var hero = document.querySelector('[data-water-hero]');
  if (!hero) return;

  var root = document.documentElement;
  var photo = hero.querySelector('.hero__img');
  var intro = hero.classList.contains('is-intro');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var INTRO_MS = 2600;   /* how long the water takes to fill the hero */
  var SETTLE_MS = 1400;  /* how long the surface takes to calm down afterwards */
  var MAX_RIPPLES = 10;

  var finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    hero.classList.remove('is-intro');
    hero.classList.add('is-filled');
    root.classList.remove('bp-intro');
    try { sessionStorage.setItem('bp-filled', '1'); } catch (e) { /* private mode */ }
  }
  var safety = setTimeout(finish, 6000);

  if (reduce) { clearTimeout(safety); finish(); return; }

  /* ---------------------------------------------------------------- canvas */
  var canvas = document.createElement('canvas');
  canvas.className = 'hero__gl';
  canvas.setAttribute('aria-hidden', 'true');
  hero.insertBefore(canvas, photo.nextSibling);

  var gl = null;
  try {
    gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }) ||
         canvas.getContext('experimental-webgl');
  } catch (e) { gl = null; }

  if (!gl) { run2D(); return; }

  /* ---------------------------------------------------------------- shaders */
  var VERT = [
    'attribute vec2 aPos;',
    'varying vec2 vUv;',
    'void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }'
  ].join('\n');

  var FRAG = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'varying vec2 vUv;',
    'uniform sampler2D uImg;',
    'uniform vec2 uRes;',       /* canvas size in px */
    'uniform vec2 uImgSize;',   /* photo size in px */
    'uniform float uTime;',     /* seconds */
    'uniform float uFill;',     /* 0 = bare plaster, ~1.08 = full */
    'uniform float uSettle;',   /* 0 = just filled (lively), 1 = calm */
    'uniform vec4 uRip[' + MAX_RIPPLES + '];', /* x, y (uv), start time, strength */

    /* photo drawn like object-fit: cover, centred, so it lines up with the <img> */
    'vec2 cover(vec2 uv){',
    '  float ra = uRes.x / uRes.y; float ri = uImgSize.x / uImgSize.y;',
    '  vec2 s = ra > ri ? vec2(1.0, ri / ra) : vec2(ra / ri, 1.0);',
    '  return (uv - 0.5) * s + 0.5;',
    '}',

    'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float noise(vec2 p){',
    '  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);',
    '}',
    'float fbm(vec2 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }',

    /* light dancing on a pool floor */
    'float caustic(vec2 uv, float t){',
    '  vec2 p = uv * 6.28318 - 250.0; vec2 i = p; float c = 1.0; float inten = 0.005;',
    '  for (int n = 0; n < 4; n++){',
    '    float tt = t * (1.0 - (3.5 / float(n + 1)));',
    '    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));',
    '    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));',
    '  }',
    '  c /= 4.0; c = 1.17 - pow(c, 1.4);',
    '  return clamp(pow(abs(c), 8.0), 0.0, 1.0);',
    '}',

    'void main(){',
    '  float aspect = uRes.x / uRes.y;',
    '  vec2 p = vec2(vUv.x * aspect, vUv.y);',

    /* the waterline: rises from the bottom, left side first, with a moving wave on top */
    '  float level = uFill * 1.45 - 0.25 - 0.18 * vUv.x;',
    '  float wave = sin(p.x * 9.0 - uTime * 2.6) * 0.012 + sin(p.x * 23.0 + uTime * 4.1) * 0.005 + (fbm(vec2(p.x * 3.0, uTime * 0.5)) - 0.5) * 0.045;',
    '  float d = vUv.y - (level + wave);',            /* below 0 = under water */
    '  float water = smoothstep(0.004, -0.004, d);',

    /* bare plaster: warm white, speckled, faint trowel arcs, darker where it is getting wet */
    '  float speck = fbm(p * 70.0);',
    '  float trowel = sin(length(p - vec2(0.35, -0.4)) * 80.0 + fbm(p * 4.0) * 7.0) * 0.012;',
    '  vec3 plaster = vec3(0.925, 0.905, 0.868) * (0.93 + 0.09 * speck) + trowel;',
    '  float wet = smoothstep(0.12, 0.0, d) * step(0.0, d);',
    '  plaster *= 1.0 - 0.14 * wet;',

    /* refraction: slow ambient drift, a stronger bend right at the waterline, plus ripples */
    '  float life = mix(1.0, 0.45, uSettle);',
    '  vec2 off = (vec2(fbm(p * 3.0 + uTime * 0.15), fbm(p * 3.0 - uTime * 0.13 + 4.0)) - 0.5) * 0.014 * life;',
    '  off.y += 0.025 * exp(-abs(d) * 28.0) * (1.0 - uSettle);',
    '  float glint = 0.0;',
    '  for (int i = 0; i < ' + MAX_RIPPLES + '; i++){',
    '    vec4 r = uRip[i];',
    '    float age = uTime - r.z;',
    '    if (r.w > 0.0 && age > 0.0 && age < 3.5){',
    '      vec2 q = p - vec2(r.x * aspect, r.y);',
    '      float dist = length(q) + 1e-4;',
    '      float k = dist - age * 0.32;',
    '      float g = exp(-k * k * 350.0) * exp(-age * 1.3) * r.w;',
    '      float dh = g * (70.0 * cos(k * 70.0) - 700.0 * k * sin(k * 70.0));',
    '      off += (q / dist) * dh * 0.00012;',
    '      glint += max(dh, 0.0);',
    '    }',
    '  }',

    '  vec3 img = texture2D(uImg, cover(vUv + off)).rgb;',
    '  vec3 tint = vec3(0.80, 0.96, 1.06);',
    '  vec3 under = mix(img, img * tint, mix(0.45, 0.14, uSettle));',
    '  float c = caustic(p * 2.4 + off * 18.0, uTime * 0.35);',
    '  float lum = dot(img, vec3(0.299, 0.587, 0.114));',
    '  under += c * vec3(0.55, 0.88, 1.0) * mix(0.26, 0.11, uSettle) * (0.55 + lum);',
    '  under += glint * 0.0016 * vec3(0.85, 0.97, 1.0);',

    /* a bright aqua edge just under the surface, and foam riding on the line */
    '  float edge = smoothstep(0.0, -0.05, d) * smoothstep(-0.16, -0.02, d);',
    '  under = mix(under, vec3(0.0, 0.67, 0.78) * 1.15, edge * 0.32);',
    '  vec3 col = mix(plaster, under, water);',
    '  float foam = exp(-abs(d) * 95.0) * (0.55 + 0.6 * fbm(vec2(p.x * 38.0, vUv.y * 38.0 - uTime * 1.5)));',
    '  col += foam * vec3(0.86, 0.97, 1.0) * 0.9 * step(uFill, 1.07);',

    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(s)); }
    return s;
  }

  var prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (err) {
    if (window.console) console.warn('Water hero: WebGL failed, using the 2D fallback.', err);
    canvas.remove();
    canvas = document.createElement('canvas');
    canvas.className = 'hero__gl';
    canvas.setAttribute('aria-hidden', 'true');
    hero.insertBefore(canvas, photo.nextSibling);
    run2D();
    return;
  }
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  var U = {};
  ['uImg', 'uRes', 'uImgSize', 'uTime', 'uFill', 'uSettle', 'uRip'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

  /* ---------------------------------------------------------------- the photo as a texture */
  var tex = gl.createTexture();
  var imgW = 16, imgH = 9, texReady = false;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([6, 26, 43, 255]));

  function upload() {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
    imgW = photo.naturalWidth; imgH = photo.naturalHeight;
    texReady = true;
  }
  if (photo.complete && photo.naturalWidth) upload();
  else photo.addEventListener('load', upload, { once: true });

  /* ---------------------------------------------------------------- size */
  var W = 1, H = 1;
  function resize() {
    var r = hero.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var scale = Math.min(dpr, Math.sqrt(2400000 / Math.max(1, r.width * r.height))); /* cap the pixel count */
    W = Math.max(1, Math.round(r.width * scale));
    H = Math.max(1, Math.round(r.height * scale));
    canvas.width = W; canvas.height = H;
    gl.viewport(0, 0, W, H);
  }
  resize();
  window.addEventListener('resize', resize);

  /* ---------------------------------------------------------------- ripples */
  var ripples = new Float32Array(MAX_RIPPLES * 4);
  var next = 0, lastX = -1, lastY = -1, lastT = 0;
  var clock0 = performance.now();
  function now() { return (performance.now() - clock0) / 1000; }
  function drop(x, y, strength) {
    var i = next * 4;
    ripples[i] = x; ripples[i + 1] = y; ripples[i + 2] = now(); ripples[i + 3] = strength;
    next = (next + 1) % MAX_RIPPLES;
  }
  function toUv(e) {
    var r = hero.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
  }
  hero.addEventListener('pointermove', function (e) {
    var uv = toUv(e), t = now();
    var dx = uv[0] - lastX, dy = uv[1] - lastY;
    if (dx * dx + dy * dy > 0.0007 && t - lastT > 0.06) {
      drop(uv[0], uv[1], 0.5);
      lastX = uv[0]; lastY = uv[1]; lastT = t;
    }
  }, { passive: true });
  hero.addEventListener('pointerdown', function (e) {
    var uv = toUv(e);
    drop(uv[0], uv[1], 1.6);
  }, { passive: true });

  /* ---------------------------------------------------------------- loop */
  var running = true, visible = true, started = 0, filledAt = 0;
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  if (!intro) { filledAt = -1; finish(); clearTimeout(safety); }

  function frame() {
    if (!running) return;
    var t = now();
    var fill = 1.08, settle = 1;

    if (intro && texReady) {
      if (!started) { started = t + 0.25; }
      var k = Math.min(1, Math.max(0, (t - started) / (INTRO_MS / 1000)));
      fill = ease(k) * 1.08;
      if (k >= 1 && !filledAt) {
        filledAt = t;
        finish(); clearTimeout(safety);
        drop(0.5, 0.45, 1.2); /* one last gentle swell as it settles */
      }
      settle = filledAt ? Math.min(1, (t - filledAt) / (SETTLE_MS / 1000)) : 0;
    } else if (intro) {
      fill = 0; settle = 0; /* the photo is still loading: keep showing plaster */
    }

    gl.uniform1i(U.uImg, 0);
    gl.uniform2f(U.uRes, W, H);
    gl.uniform2f(U.uImgSize, imgW, imgH);
    gl.uniform1f(U.uTime, t);
    gl.uniform1f(U.uFill, fill);
    gl.uniform1f(U.uSettle, settle);
    gl.uniform4fv(U.uRip, ripples);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (!hero.classList.contains('gl-ready')) hero.classList.add('gl-ready');
    requestAnimationFrame(frame);
  }

  function setRunning() {
    var should = visible && !document.hidden;
    if (should && !running) { running = true; requestAnimationFrame(frame); }
    else if (!should) running = false;
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      setRunning();
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', setRunning);

  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault(); running = false; finish(); canvas.style.display = 'none';
  });

  requestAnimationFrame(frame);

  /* ---------------------------------------------------------------- 2D fallback
     No WebGL: plaster is painted on a 2D canvas, and a wavy waterline erases it
     from the bottom left up. No refraction or ripples, same reveal. */
  function run2D() {
    if (!intro) { clearTimeout(safety); finish(); canvas.remove(); return; }
    var ctx = canvas.getContext('2d');
    if (!ctx) { clearTimeout(safety); finish(); return; }
    var r = hero.getBoundingClientRect();
    var w = canvas.width = Math.round(r.width);
    var h = canvas.height = Math.round(r.height);
    hero.classList.add('gl-ready');
    var t0 = 0;
    function step(ts) {
      if (!t0) t0 = ts + 250;
      var k = Math.min(1, Math.max(0, (ts - t0) / INTRO_MS));
      var f = ease(k) * 1.08;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#ECE7DE';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (var x = 0; x <= w; x += 12) {
        var u = x / w;
        var level = f * 1.45 - 0.25 - 0.18 * u + Math.sin(u * 9 - ts / 380) * 0.012;
        ctx.lineTo(x, h - level * h);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      if (k < 1) requestAnimationFrame(step);
      else { clearTimeout(safety); finish(); canvas.remove(); }
    }
    requestAnimationFrame(step);
  }
})();
