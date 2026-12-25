/* [2026-12-25] Maze Man 2 graphics settings.
   pathetic: plain walls, flat floor and ceiling (how it first looked)
   sad:      the raycaster with the carpet and the night sky
   low:      the same picture, drawn at the screen's own resolution with antialiasing
   normal:   true 3D, like VR: looking up and down really tips the camera
   Low and Normal are drawn with WebGL; without it they fall back to Sad. */

// sharper walls and portal, made from the originals when the game loads
window.MM2HD = function (TEX) {
  'use strict';
  var N = 256;
  function rand(seed) { return function () { seed = (seed + 0x6d2b79f5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function noise(cells, seed) {          // smooth noise that repeats, 0..1
    var r = rand(seed), g = [], out = new Float32Array(N * N);
    for (var k = 0; k < cells * cells; k++) g.push(r());
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var fx = x / N * cells, fy = y / N * cells, x0 = fx | 0, y0 = fy | 0, x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells;
      var u = smooth(fx - x0), v = smooth(fy - y0);
      var a = g[y0 * cells + x0] + (g[y0 * cells + x1] - g[y0 * cells + x0]) * u, b = g[y1 * cells + x0] + (g[y1 * cells + x1] - g[y1 * cells + x0]) * u;
      out[y * N + x] = a + (b - a) * v;
    }
    return out;
  }
  function pack(r, g, b) { return (0xff000000 | (Math.max(0, Math.min(255, b)) << 16) | (Math.max(0, Math.min(255, g)) << 8) | Math.max(0, Math.min(255, r))) >>> 0; }
  function wall(t, seed) {
    var n = t.w, soft = new Float32Array(n * n * 3), x, y, c, i, j;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) for (c = 0; c < 3; c++) {      // take the old pixel speckle out
      var s = 0;
      for (j = -1; j <= 1; j++) for (i = -1; i <= 1; i++) s += (t.px[((y + j + n) % n) * n + ((x + i + n) % n)] >>> (c * 8)) & 255;
      soft[(y * n + x) * 3 + c] = s / 9;
    }
    var mottle = noise(12, seed), grain = noise(64, seed + 1), fine = noise(128, seed + 2), r = rand(seed + 3), px = new Uint32Array(N * N);
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      var fx = (x + 0.5) / N * n - 0.5, fy = (y + 0.5) / N * n - 0.5;
      var x0 = Math.max(0, Math.floor(fx)), y0 = Math.max(0, Math.floor(fy)), x1 = Math.min(n - 1, x0 + 1), y1 = Math.min(n - 1, y0 + 1);
      var u = Math.max(0, fx - x0), v = Math.max(0, fy - y0), k = y * N + x;
      // plaster: a bumpy surface lit from the top left
      var bump = (grain[k] - grain[((y + 2) % N) * N + (x + 2) % N]) * 0.17 + (fine[k] - fine[((y + 1) % N) * N + (x + 1) % N]) * 0.08;
      var m = 0.93 + mottle[k] * 0.14 + bump + (r() - 0.5) * 0.05, col = [];
      for (c = 0; c < 3; c++) col[c] = ((soft[(y0 * n + x0) * 3 + c] * (1 - u) + soft[(y0 * n + x1) * 3 + c] * u) * (1 - v) +
        (soft[(y1 * n + x0) * 3 + c] * (1 - u) + soft[(y1 * n + x1) * 3 + c] * u) * v) * m;
      px[k] = pack(col[0], col[1], col[2]);
    }
    return { w: N, h: N, px: px };
  }
  function portal() {
    var a = noise(10, 71), b = noise(24, 72), c = noise(64, 73), px = new Uint32Array(N * N);
    function band(d, w) { return Math.exp(-(d * d) / (w * w)); }
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var dx = (x + 0.5) / N * 2 - 1, dy = (y + 0.5) / N * 2 - 1, r = Math.sqrt(dx * dx + dy * dy), th = Math.atan2(dy, dx), k = y * N + x;
      var tw = th + r * 5.5;                                     // the twist
      var sx = ((Math.floor((Math.cos(tw) * r * 0.9 + 1.5) * N) % N) + N) % N, sy = ((Math.floor((Math.sin(tw) * r * 0.9 + 1.5) * N) % N) + N) % N;
      var cloud = a[sy * N + sx] * 0.55 + b[sy * N + sx] * 0.3 + c[sy * N + sx] * 0.15;
      var inside = 1 - smooth(Math.max(0, Math.min(1, (r - 0.44) / 0.1)));
      var arms = 0.5 + 0.5 * Math.sin(th * 3 + r * 17 + cloud * 5);
      var glow = inside * (0.16 + Math.max(0, cloud - 0.34) * 1.25 + arms * arms * arms * 0.26 + band(r, 0.13) * 0.45);
      glow += band(r - 0.612, 0.017) * (0.75 + 0.35 * b[k]) + band(r - 0.612, 0.075) * 0.24;       // the outer ring
      glow += band(r - 0.385 - (cloud - 0.5) * 0.09, 0.016) * 0.3;                                  // a ragged inner one
      glow += Math.max(0, 1 - r) * 0.05;
      var hot = Math.max(0, glow - 0.75);
      px[k] = pack(2 + glow * 45 + hot * 190, 7 + glow * 165 + hot * 90, 2 + glow * 52 + hot * 150);
    }
    return { w: N, h: N, px: px };
  }
  var HD = [null, wall(TEX[1], 11), wall(TEX[2], 29), portal()];
  for (var i = 1; i <= 3; i++) {           // smaller copies for far-off walls, so they don't sparkle
    var t = HD[i];
    for (var s = t; s.w > 32; s = s.mip) {
      var h = s.w / 2, out = new Uint32Array(h * h);
      for (var y2 = 0; y2 < h; y2++) for (var x2 = 0; x2 < h; x2++) {
        var p = [s.px[y2 * 2 * s.w + x2 * 2], s.px[y2 * 2 * s.w + x2 * 2 + 1], s.px[(y2 * 2 + 1) * s.w + x2 * 2], s.px[(y2 * 2 + 1) * s.w + x2 * 2 + 1]];
        var sum = function (sh) { return (((p[0] >>> sh) & 255) + ((p[1] >>> sh) & 255) + ((p[2] >>> sh) & 255) + ((p[3] >>> sh) & 255)) >> 2; };
        out[y2 * h + x2] = pack(sum(0), sum(8), sum(16));
      }
      s.mip = { w: h, h: h, px: out };
    }
  }
  return HD;
};

/* The WebGL renderer for Low and Normal. One tile is one unit, walls are 1 high, your eyes are at 0.5. */
window.MM2GL = function (api) {
  'use strict';
  var cv = document.createElement('canvas'), gl = null, loc = {}, texW, texLarry, texCarpet, texSky, sky, quadBuf, worlds = [], dead = false;
  var VS = 'attribute vec3 p; attribute vec2 t; attribute float s; uniform mat4 mvp; uniform vec3 at;' +
    'varying vec2 vt; varying float vs; varying float vd; varying vec3 vp; uniform vec2 fwd;' +
    'void main(){ vec3 w = p + at; vp = p; vt = t; vs = s; vd = dot(w.xz - eye.xz, fwd); gl_Position = mvp * vec4(w,1.0); }';
  VS = VS.replace('uniform vec3 at;', 'uniform vec3 at; uniform vec3 eye;');
  // mode: 0 wall, 1 portal (swirls), 2 carpet, 3 Larry, 5 night sky
  var FS = 'precision mediump float; varying vec2 vt; varying float vs; varying float vd; varying vec3 vp;' +
    'uniform sampler2D tex; uniform int mode; uniform float T; uniform float fogPow; uniform float gray; uniform float tint; uniform vec3 tintCol;' +
    'void main(){' +
    ' float n = clamp(vd * 3.0 / ' + api.CFG.fogDist.toFixed(1) + ', 0.0, 1.0);' +
    ' float b = clamp(1.0 - pow(n, fogPow), 0.0, 1.0);' +
    ' vec3 c;' +
    ' if (mode == 5) { vec3 d = normalize(vp); float up = max(d.y, 0.0);' +
    '   vec2 q = d.xz / (up + 0.22);' +
    '   float c1 = texture2D(tex, q * 0.26 + vec2(T * 0.004, T * 0.0015)).r;' +
    '   float c2 = texture2D(tex, q * 0.63 - vec2(T * 0.007, 0.0)).r;' +
    '   float cloud = smoothstep(0.40, 0.68, c1 * 0.65 + c2 * 0.35);' +
    '   c = mix(vec3(0.13, 0.035, 0.07), vec3(0.008, 0.012, 0.035), smoothstep(0.0, 0.6, up));' +
    '   float star = texture2D(tex, q * 0.75).g; c += vec3(0.75, 0.78, 0.9) * star * (1.0 - cloud) * smoothstep(0.12, 0.4, up);' +
    '   float m = dot(d, normalize(vec3(0.45, 0.62, -0.64)));' +
    '   vec3 moon = vec3(0.8, 0.77, 0.62) * (0.75 + 0.35 * texture2D(tex, d.xy * 3.0).r);' +
    '   c += vec3(0.22, 0.17, 0.14) * pow(max(m, 0.0), 60.0);' +
    '   c = mix(c, moon, smoothstep(0.9975, 0.998, m));' +
    '   c = mix(c, mix(vec3(0.085, 0.045, 0.085), vec3(0.34, 0.22, 0.24), pow(max(m, 0.0), 5.0)), cloud * 0.85); }' +
    ' else if (mode == 2) { float f = clamp(1.05 - pow(clamp(vd / 9.0, 0.0, 1.0), 0.6), 0.0, 1.0); c = texture2D(tex, vt).rgb * f; }' +
    ' else if (mode == 1) { float a = T * 1.3, br = 1.0 + 0.07 * sin(T * 2.4); vec2 q = (vt - 0.5) / br;' +
    '   vec2 r = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)) + 0.5;' +
    '   c = texture2D(tex, clamp(r, 0.002, 0.998)).rgb * max(b, 0.3 + 0.08 * sin(T * 3.0)) * vs; }' +
    ' else if (mode == 3) { vec4 l = texture2D(tex, vt); if (l.a < 0.25) discard;' +
    '   float g = l.a > 0.75 ? max(b, clamp(0.95 - vd * 0.035, 0.3, 0.95)) : b; c = l.rgb * g; }' +
    ' else { c = texture2D(tex, vt).rgb * b * vs; }' +
    ' c = mix(c, vec3(dot(c, vec3(0.3, 0.59, 0.11))), gray);' +
    ' c = mix(c, tintCol, tint);' +
    ' gl_FragColor = vec4(c, 1.0); }';

  function shader(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function makeTex(source, w, h, repeat, mips) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (source.length !== undefined) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    var wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mips ? gl.LINEAR : gl.NEAREST);
    return t;
  }
  function quad(out, a, b, c, d, shade) {   // corners: top-left, top-right, bottom-right, bottom-left
    function v(p, u, w) { out.push(p[0], p[1], p[2], u, w, shade); }
    v(a, 0, 0); v(d, 0, 1); v(c, 1, 1); v(a, 0, 0); v(c, 1, 1); v(b, 1, 0);
  }
  function makeMesh(list) {
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW);
    return { buf: b, n: list.length / 6 };
  }
  function init() {
    gl = cv.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('no WebGL');
    var prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    ['p', 't', 's'].forEach(function (n) { loc[n] = gl.getAttribLocation(prog, n); });
    ['mvp', 'at', 'eye', 'fwd', 'tex', 'mode', 'T', 'fogPow', 'gray', 'tint', 'tintCol'].forEach(function (n) { loc[n] = gl.getUniformLocation(prog, n); });
    texW = [null];
    for (var i = 1; i <= 3; i++) texW[i] = makeTex(new Uint8Array(api.TEX[i].px.buffer), api.TEX[i].w, api.TEX[i].h, i < 3, true);
    texLarry = api.LARRY_FRAMES.map(function (f) {
      var px = new Uint32Array(f.n * f.n);
      for (var k = 0; k < px.length; k++) if (f.px[k]) px[k] = ((f.px[k] & 0x00ffffff) | (f.em[k] ? 0xff000000 : 0x80000000)) >>> 0;
      return makeTex(new Uint8Array(px.buffer), f.n, f.n, false, false);
    });
    texCarpet = makeTex(api.CARPET, 256, 256, true, true);
    texSky = makeTex(api.NOISE, 256, 256, true, true);
    var c = [], h = 40;
    quad(c, [-h, h, -h], [h, h, -h], [h, -h, -h], [-h, -h, -h], 1); quad(c, [h, h, h], [-h, h, h], [-h, -h, h], [h, -h, h], 1);
    quad(c, [-h, h, h], [-h, h, -h], [-h, -h, -h], [-h, -h, h], 1); quad(c, [h, h, -h], [h, h, h], [h, -h, h], [h, -h, -h], 1);
    quad(c, [-h, h, h], [h, h, h], [h, h, -h], [-h, h, -h], 1); quad(c, [-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h], 1);
    sky = makeMesh(c);
    quadBuf = gl.createBuffer();
    worlds = [];
  }
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gl = null; });

  function meshesFor(w) {
    for (var i = 0; i < worlds.length; i++) if (worlds[i].w === w) return worlds[i].m;
    var lists = [[], [], [], []], x, y;
    function cell(x, y) { return x < 0 || y < 0 || x >= w.w || y >= w.h ? 1 : w.g[y * w.w + x]; }
    for (y = 0; y < w.h; y++) for (x = 0; x < w.w; x++) {
      var c = cell(x, y);
      quad(lists[3], [x, 0, y], [x + 1, 0, y], [x + 1, 0, y + 1], [x, 0, y + 1], 1);
      if (!c) continue;
      var L = lists[c - 1] || lists[0];
      if (x > 0 && !cell(x - 1, y)) quad(L, [x, 1, y], [x, 1, y + 1], [x, 0, y + 1], [x, 0, y], 0.8);
      if (x < w.w - 1 && !cell(x + 1, y)) quad(L, [x + 1, 1, y + 1], [x + 1, 1, y], [x + 1, 0, y], [x + 1, 0, y + 1], 0.8);
      if (y > 0 && !cell(x, y - 1)) quad(L, [x + 1, 1, y], [x, 1, y], [x, 0, y], [x + 1, 0, y], 1);
      if (y < w.h - 1 && !cell(x, y + 1)) quad(L, [x, 1, y + 1], [x + 1, 1, y + 1], [x + 1, 0, y + 1], [x, 0, y + 1], 1);
    }
    var m = lists.map(makeMesh);
    worlds.push({ w: w, m: m });
    if (worlds.length > 3) worlds.shift().m.forEach(function (o) { gl.deleteBuffer(o.buf); });
    return m;
  }
  function bind(buf) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc.p); gl.vertexAttribPointer(loc.p, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(loc.t); gl.vertexAttribPointer(loc.t, 2, gl.FLOAT, false, 24, 12);
    gl.enableVertexAttribArray(loc.s); gl.vertexAttribPointer(loc.s, 1, gl.FLOAT, false, 24, 20);
  }
  function draw(mesh, tex, mode) {
    if (!mesh.n) return;
    bind(mesh.buf); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(loc.mode, mode);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.n);
  }
  // world -> screen. tilt: true turns the camera up and down, false slides the picture (the raycaster's way)
  function matrix(view, W, H, tilt) {
    var F = Math.max(Math.min(W, H), W / 2) * (view.zoom || 1), pitch = view.pitch || 0;
    var fx = Math.cos(view.a), fz = Math.sin(view.a), rx = -fz, rz = fx;
    var th = tilt ? Math.atan(pitch * H / F) : 0, c = Math.cos(th), s = Math.sin(th);
    var kx = 2 * F / W, ky = 2 * F / H, shear = tilt ? 0 : 2 * pitch;
    // view-space axes as (x, y, z) weights
    var R = [rx, 0, rz], D = [fx * c, s, fz * c], U = [-fx * s, c, -fz * s];
    var near = 0.02, far = 200, A = (far + near) / (far - near), B = -2 * far * near / (far - near);
    var rows = [
      [R[0] * kx, R[1] * kx, R[2] * kx, 0],
      [U[0] * ky - D[0] * shear, U[1] * ky - D[1] * shear, U[2] * ky - D[2] * shear, 0],
      [D[0] * A, D[1] * A, D[2] * A, B],
      [D[0], D[1], D[2], 0]];
    var e = [view.x, 0.5, view.y], out = new Float32Array(16);
    for (var r = 0; r < 4; r++) {
      for (var k = 0; k < 3; k++) out[k * 4 + r] = rows[r][k];
      out[12 + r] = rows[r][3] - (rows[r][0] * e[0] + rows[r][1] * e[1] + rows[r][2] * e[2]);
    }
    return out;
  }
  function render(w, view, larrys, fx, W, H, tilt, T) {
    if (dead) return null;
    try {
      if (!gl) init();
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      var m = meshesFor(w), fwx = Math.cos(view.a), fwz = Math.sin(view.a), i;
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(loc.mvp, false, matrix(view, W, H, tilt));
      gl.uniform3f(loc.eye, view.x, 0.5, view.y); gl.uniform2f(loc.fwd, fwx, fwz);
      gl.uniform1i(loc.tex, 0); gl.uniform1f(loc.T, T); gl.uniform1f(loc.gray, Math.max(0, Math.min(1, fx.gray)));
      gl.uniform1f(loc.tint, Math.max(0, Math.min(1, fx.tint))); gl.uniform3f(loc.tintCol, fx.tr / 255, fx.tg / 255, fx.tb / 255);
      gl.disable(gl.DEPTH_TEST); gl.uniform3f(loc.at, view.x, 0.5, view.y); draw(sky, texSky, 5);
      gl.enable(gl.DEPTH_TEST); gl.uniform3f(loc.at, 0, 0, 0); gl.uniform1f(loc.fogPow, api.CFG.wallFogPow);
      for (i = 0; i < 3; i++) draw(m[i], texW[i + 1], i === 2 ? 1 : 0);
      draw(m[3], texCarpet, 2);
      for (i = 0; larrys && i < larrys.length; i++) {
        var L = larrys[i], size = 0.95, jit = L.state === 'chase' ? (Math.random() - 0.5) * 0.03 : 0;
        var rx = -fwz * size / 2, rz = fwx * size / 2, lx = L.x - fwz * jit, lz = L.y + fwx * jit;
        var cy = 0.5 - Math.sin(T * 2.2 + L.anim * 0.3) * size * 0.04, q = [];
        quad(q, [lx - rx, cy + size / 2, lz - rz], [lx + rx, cy + size / 2, lz + rz], [lx + rx, cy - size / 2, lz + rz], [lx - rx, cy - size / 2, lz - rz], 1);
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q), gl.DYNAMIC_DRAW);
        draw({ buf: quadBuf, n: 6 }, texLarry[L.mouth > 0.66 ? 2 : L.mouth > 0.33 ? 1 : 0], 3);
      }
      return cv;
    } catch (e) {
      dead = true;
      if (window.console) console.error(e);
      return null;
    }
  }
  return { render: render };
};
