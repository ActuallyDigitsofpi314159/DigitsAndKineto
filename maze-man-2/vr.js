/* Maze Man 2 in VR (WebXR, made for the Meta Quest).
   While you're in a maze it is drawn here as real 3D, one view per eye. Every other screen
   (title, how to play, the death scene, level complete, pause) is the normal game on a big
   floating screen. The game is the same code, but slower, and VR games don't go on the leaderboard. */
window.MM2VR = function (api) {
  'use strict';
  if (!navigator.xr || !navigator.xr.isSessionSupported) return;

  var VR = api.VR, CFG = api.CFG;
  var TILE = 2.0, WALL = 2.4, EYE = 1.5;     // metres: one maze tile, wall height, your eyes
  var LEAN = 0.34;                            // how far (m) your head can move from your body: under the player's radius
  var SNAP = Math.PI / 6;                     // right stick: turn 30 degrees

  var btn = document.createElement('button');
  btn.textContent = 'Enter VR';
  btn.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:20;display:none;' +
    'font:bold 17px sans-serif;color:#fff;background:#b3121f;border:2px solid #ff7b7b;border-radius:10px;padding:10px 26px;cursor:pointer';
  var supported = false;
  navigator.xr.isSessionSupported('immersive-vr').then(function (ok) {
    if (!ok) return;
    supported = true; document.body.appendChild(btn);
    setInterval(showButton, 250);
  }).catch(function () {});
  function showButton() {
    var s = api.scene();
    btn.style.display = supported && !VR.on && (s === 'title' || s === 'howto' || (s === 'game' && api.game.paused)) ? 'block' : 'none';
  }

  /* ---------------- WebGL ---------------- */
  var gl = null, prog = null, loc = {}, texW = [], texLarry = [], texPanel = null, texHud = null;
  var quadBuf = null, meshes = null, meshWorld = null, sphere = null, sky = null, texCarpet = null, texSky = null;
  var panelCv = document.createElement('canvas'), hudCv = document.createElement('canvas');
  hudCv.width = 256; hudCv.height = 64;
  var hudText = '';

  var VS = 'attribute vec3 p; attribute vec2 t; attribute float s; uniform mat4 mvp; uniform mat4 model; uniform vec3 eye;' +
    'varying vec2 vt; varying float vs; varying float vd; varying vec3 vp;' +
    'void main(){ vec4 w = model * vec4(p,1.0); vp = p; vt = t; vs = s; vd = length(w.xz - eye.xz) / ' + TILE.toFixed(1) + '; gl_Position = mvp * w; }';
  // mode: 0 wall, 1 portal (swirls), 2 carpet, 3 Larry, 4 screen / HUD, 5 night sky
  var FS = 'precision mediump float; varying vec2 vt; varying float vs; varying float vd; varying vec3 vp;' +
    'uniform sampler2D tex; uniform int mode; uniform float T; uniform float fogPow; uniform float danger; uniform float lit;' +
    'void main(){' +
    ' float n = clamp(vd * 3.0 / ' + CFG.fogDist.toFixed(1) + ', 0.0, 1.0);' +
    ' float b = clamp(1.0 - pow(n, fogPow), 0.0, 1.0);' +
    ' vec3 c; ' +
    ' if (mode == 4) { vec4 h = texture2D(tex, vt); if (h.a < 0.05) discard; gl_FragColor = h; return; }' +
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
    '   c = texture2D(tex, clamp(r, 0.0, 0.999)).rgb * max(b, 0.3 + 0.08 * sin(T * 3.0)) * vs; }' +
    ' else if (mode == 3) { vec4 l = texture2D(tex, vt); if (l.a < 0.25 || vs < 0.0) l = vec4(0.36, 0.035, 0.04, 0.5);' +
    '   float g = l.a > 0.75 ? max(b, clamp(0.95 - vd * 0.035, 0.3, 0.95)) : b * (0.35 + 0.65 * abs(vs)); c = l.rgb * g; }' +
    ' else { c = texture2D(tex, vt).rgb * b * vs; }' +
    ' c = mix(c, vec3(0.6, 0.0, 0.0), danger);' +
    ' gl_FragColor = vec4(c * lit, 1.0); }';

  function shader(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function makeTex(source, w, h, repeat) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
    var wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE, filter = source ? gl.NEAREST : gl.LINEAR;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    return t;
  }
  function upload(tex, canvas) {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  }
  function initGL() {
    var c = document.createElement('canvas');
    gl = c.getContext('webgl', { xrCompatible: true, antialias: true, alpha: false });
    if (!gl) throw new Error('no WebGL');
    prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    ['p', 't', 's'].forEach(function (n) { loc[n] = gl.getAttribLocation(prog, n); });
    ['mvp', 'model', 'eye', 'tex', 'mode', 'T', 'fogPow', 'danger', 'lit'].forEach(function (n) { loc[n] = gl.getUniformLocation(prog, n); });
    for (var i = 1; i <= 3; i++) texW[i] = makeTex(new Uint8Array(api.TEX[i].px.buffer), api.TEX[i].w, api.TEX[i].h, i < 3);
    // Larry: see-through where there's no Larry, full alpha where he glows, half where he doesn't
    texLarry = api.LARRY_FRAMES.map(function (f) {
      var px = new Uint32Array(f.n * f.n);
      for (var k = 0; k < px.length; k++) if (f.px[k]) px[k] = ((f.px[k] & 0x00ffffff) | (f.em[k] ? 0xff000000 : 0x80000000)) >>> 0;
      return makeTex(new Uint8Array(px.buffer), f.n, f.n, false);
    });
    texPanel = makeTex(null); texHud = makeTex(null);
    texCarpet = mipped(carpet()); texSky = mipped(noise());
    sphere = makeMesh(ball()); sky = makeMesh(cube(60));
    quadBuf = gl.createBuffer();
    meshes = null; meshWorld = null; hudText = '';
  }

  function mipped(canvas) {     // (256 x 256: repeats, and stays calm in the distance)
    var t = makeTex(null);
    upload(t, canvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return t;
  }
  // the carpet: an old hotel sort of pattern that almost looks like it's looking at you
  function carpet() {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#3a0d18'; g.fillRect(0, 0, 256, 256);
    function diamond(x, y, r, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); g.fill(); }
    function eye(x, y) {
      g.fillStyle = '#b5651d'; g.beginPath(); g.ellipse(x, y, 30, 15, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1d3b36'; g.beginPath(); g.arc(x, y, 11, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#d9b03c'; g.fillRect(x - 2, y - 9, 4, 18);
    }
    [[64, 64], [192, 192]].forEach(function (p) { diamond(p[0], p[1], 62, '#1d3b36'); diamond(p[0], p[1], 46, '#5a1424'); eye(p[0], p[1]); });
    [[192, 64], [64, 192]].forEach(function (p) { diamond(p[0], p[1], 62, '#8a3a16'); diamond(p[0], p[1], 46, '#3a0d18'); diamond(p[0], p[1], 28, '#d9b03c'); diamond(p[0], p[1], 14, '#1d3b36'); });
    g.strokeStyle = '#d9b03c'; g.lineWidth = 5;
    for (var k = 0; k <= 256; k += 128) {       // zigzags between the shapes
      g.beginPath(); for (var x = 0; x <= 256; x += 16) g.lineTo(x, k + (x / 16 % 2 ? 7 : -7)); g.stroke();
      g.beginPath(); for (var y = 0; y <= 256; y += 16) g.lineTo(k + (y / 16 % 2 ? 7 : -7), y); g.stroke();
    }
    var d = g.getImageData(0, 0, 256, 256), px = d.data;     // the fibres
    for (var i = 0; i < px.length; i += 4) { var f = 0.65 + Math.random() * 0.55; px[i] *= f; px[i + 1] *= f; px[i + 2] *= f; }
    g.putImageData(d, 0, 0);
    return c;
  }
  // for the sky: soft tileable clouds in red, the odd star in green
  function noise() {
    var N = 256, c = document.createElement('canvas'); c.width = c.height = N;
    var g = c.getContext('2d'), d = g.createImageData(N, N), sum = new Float32Array(N * N);
    for (var o = 0, cells = 4, amp = 0.53; o < 5; o++, cells *= 2, amp *= 0.5) {
      var r = []; for (var k = 0; k < cells * cells; k++) r.push(Math.random());
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
        var fx = x / N * cells, fy = y / N * cells, x0 = fx | 0, y0 = fy | 0, x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells;
        var u = fx - x0, v = fy - y0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        var a = r[y0 * cells + x0] + (r[y0 * cells + x1] - r[y0 * cells + x0]) * u;
        var b = r[y1 * cells + x0] + (r[y1 * cells + x1] - r[y1 * cells + x0]) * u;
        sum[y * N + x] += (a + (b - a) * v) * amp;
      }
    }
    for (var i = 0; i < N * N; i++) { d.data[i * 4] = sum[i] * 255; d.data[i * 4 + 1] = Math.random() < 0.004 ? 120 + Math.random() * 135 : 0; d.data[i * 4 + 3] = 255; }
    g.putImageData(d, 0, 0);
    return c;
  }
  // Larry is a real ball, his face wrapped on the front (+z); shade < 0 marks the back of his head
  function ball() {
    var out = [], A = 24, B = 18;
    function v(i, j) {
      var th = j / B * Math.PI, ph = i / A * Math.PI * 2;
      var x = Math.sin(th) * Math.sin(ph), y = Math.cos(th), z = Math.sin(th) * Math.cos(ph);
      out.push(x, y, z, 0.5 + x * 0.42, 0.508 - y * 0.42, z > 0 ? 0.35 + 0.65 * z : -(0.3 - 0.3 * z));
    }
    for (var j = 0; j < B; j++) for (var i = 0; i < A; i++) { v(i, j); v(i, j + 1); v(i + 1, j + 1); v(i, j); v(i + 1, j + 1); v(i + 1, j); }
    return out;
  }
  function cube(h) {
    var out = [];
    quad(out, [-h, h, -h], [h, h, -h], [h, -h, -h], [-h, -h, -h], 1); quad(out, [h, h, h], [-h, h, h], [-h, -h, h], [h, -h, h], 1);
    quad(out, [-h, h, h], [-h, h, -h], [-h, -h, -h], [-h, -h, h], 1); quad(out, [h, h, -h], [h, h, h], [h, -h, h], [h, -h, -h], 1);
    quad(out, [-h, h, h], [h, h, h], [h, h, -h], [-h, h, -h], 1); quad(out, [-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h], 1);
    return out;
  }

  // vertices are x, y, z, u, v, shade
  function quad(out, a, b, c, d, shade) {   // corners: top-left, top-right, bottom-right, bottom-left
    function v(p, u, w) { out.push(p[0], p[1], p[2], u, w, shade); }
    v(a, 0, 0); v(d, 0, 1); v(c, 1, 1); v(a, 0, 0); v(c, 1, 1); v(b, 1, 0);
  }
  function makeMesh(list) {
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW);
    return { buf: b, n: list.length / 6 };
  }
  function buildWorld(w) {
    if (meshes) meshes.forEach(function (m) { gl.deleteBuffer(m.buf); });
    var lists = [[], [], [], []];             // wall1, wall2, portal, floor (the roof is the sky)
    var S = TILE, H = WALL, x, y;
    function cell(x, y) { return x < 0 || y < 0 || x >= w.w || y >= w.h ? 1 : w.g[y * w.w + x]; }
    for (y = 0; y < w.h; y++) for (x = 0; x < w.w; x++) {
      var c = cell(x, y);
      if (!c) continue;
      var L = lists[c - 1] || lists[0], x0 = x * S, x1 = (x + 1) * S, z0 = y * S, z1 = (y + 1) * S;
      if (!cell(x - 1, y) && x > 0) quad(L, [x0, H, z0], [x0, H, z1], [x0, 0, z1], [x0, 0, z0], 0.8);
      if (!cell(x + 1, y) && x < w.w - 1) quad(L, [x1, H, z1], [x1, H, z0], [x1, 0, z0], [x1, 0, z1], 0.8);
      if (!cell(x, y - 1) && y > 0) quad(L, [x1, H, z0], [x0, H, z0], [x0, 0, z0], [x1, 0, z0], 1);
      if (!cell(x, y + 1) && y < w.h - 1) quad(L, [x0, H, z1], [x1, H, z1], [x1, 0, z1], [x0, 0, z1], 1);
    }
    // the floor in one-tile squares, one carpet pattern each
    for (y = 0; y < w.h; y++) for (x = 0; x < w.w; x++) {
      var fx0 = x * S, fx1 = fx0 + S, fz0 = y * S, fz1 = fz0 + S;
      quad(lists[3], [fx0, 0, fz0], [fx1, 0, fz0], [fx1, 0, fz1], [fx0, 0, fz1], 1);
    }
    meshes = lists.map(makeMesh);
    meshWorld = w;
  }

  /* ---------------- little bits of matrix maths (column-major, like WebGL) ---------------- */
  function mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  }
  var IDENT = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

  /* ---------------- you: where the headset is and which way you face ---------------- */
  var head = { x: 0, y: 0, z: 0, yaw: 0 };    // in the headset's own space (yaw 0 = where you first looked)
  var anchor = { x: 0, y: 0, z: 0 };          // the point in that space where your body stands
  var base = 0;                               // maze direction of the headset's "forward"
  var seenWorld = null, seenScene = '', panelAt = null;
  function readHead(pose) {
    var m = pose.transform.matrix, p = pose.transform.position;
    head.x = p.x; head.y = p.y; head.z = p.z;
    var fx = -m[8], fz = -m[10];
    if (fx * fx + fz * fz > 0.02) head.yaw = Math.atan2(fz, fx) + Math.PI / 2;
  }
  function recentre() { anchor.x = head.x; anchor.y = head.y; anchor.z = head.z; }
  // walking about in your room doesn't move you through the maze (or its walls): the body follows
  function follow() {
    var dx = head.x - anchor.x, dz = head.z - anchor.z, d = Math.sqrt(dx * dx + dz * dz);
    if (d > LEAN) { anchor.x = head.x - dx / d * LEAN; anchor.z = head.z - dz / d * LEAN; }
    if (head.y - anchor.y > 0.5) anchor.y = head.y - 0.5;
    if (head.y - anchor.y < -1.0) anchor.y = head.y + 1.0;
  }
  // a new maze: face the way the level starts
  function sync() {
    var w = api.world();
    if (api.scene() === 'game' && w && w !== seenWorld) {
      seenWorld = w; recentre();
      base = w.spawn.a - head.yaw; api.P.a = w.spawn.a;
    }
  }
  // maze metres -> the headset's space
  function worldMatrix(px, py) {
    var th = base + Math.PI / 2, c = Math.cos(th), s = Math.sin(th);
    var tx = px * TILE, tz = py * TILE;
    return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0,
      anchor.x - (c * tx + s * tz), anchor.y - EYE, anchor.z - (-s * tx + c * tz), 1]);
  }

  /* ---------------- controllers ---------------- */
  var was = {}, turnReady = true;
  function readPads(session) {
    var fwd = 0, str = 0, turn = 0, hit = {}, now = {};
    for (var i = 0; i < session.inputSources.length; i++) {
      var src = session.inputSources[i], gp = src.gamepad;
      if (!gp) continue;
      var ax = gp.axes.length > 3 ? gp.axes[2] : gp.axes[0] || 0, ay = gp.axes.length > 3 ? gp.axes[3] : gp.axes[1] || 0;
      if (src.handedness === 'right') turn = ax;
      else if (Math.abs(ax) > 0.15 || Math.abs(ay) > 0.15) { str = ax; fwd = -ay; }
      [['ok', 0], ['grip', 1], ['ok', 4], ['menu', 5]].forEach(function (b) {
        var key = src.handedness + b[1], down = !!(gp.buttons[b[1]] && gp.buttons[b[1]].pressed);
        now[key] = down;
        if (down && !was[key]) hit[b[0]] = true;
      });
    }
    was = now;
    VR.fwd = fwd; VR.str = str;
    if (Math.abs(turn) < 0.3) turnReady = true;
    else if (turnReady && Math.abs(turn) > 0.7) { turnReady = false; if (api.scene() === 'game' && !api.game.paused) base += turn > 0 ? SNAP : -SNAP; }
    return hit;
  }
  function press(hit, session) {
    var s = api.scene(), st = api.st();
    if (s === 'game') {
      if (api.game.paused) {
        if (hit.ok || hit.menu) api.resume();
        else if (hit.grip) api.toMenu();
      } else if (hit.menu) api.pause();
    } else if (s === 'title') {
      if (hit.ok && st > 0.3) api.startIntro();
      else if (hit.menu) session.end();
    } else if (s === 'howto') {
      if (hit.ok) api.key('Space'); else if (hit.menu) api.key('Escape');
    } else if (s === 'complete') {
      if (hit.ok) api.completeContinue();
    } else if (s === 'dead' && st > 3.7) {
      if (hit.ok) api.retry(); else if (hit.grip) api.toMenu();
    }
  }
  function hint() {
    var s = api.scene();
    if (s === 'title') return 'Trigger: play      B / Y: leave VR';
    if (s === 'howto') return 'Trigger: next      B / Y: back';
    if (s === 'game') return 'Trigger: resume      Grip: main menu';
    if (s === 'complete') return 'Trigger: next maze';
    if (s === 'dead' && api.st() > 3.7) return 'Trigger: try again      Grip: main menu';
    return '';
  }

  /* ---------------- drawing ---------------- */
  function bindMesh(buf) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc.p); gl.vertexAttribPointer(loc.p, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(loc.t); gl.vertexAttribPointer(loc.t, 2, gl.FLOAT, false, 24, 12);
    gl.enableVertexAttribArray(loc.s); gl.vertexAttribPointer(loc.s, 1, gl.FLOAT, false, 24, 20);
  }
  function drawQuad(tex, mode, a, b, c, d) {
    var list = []; quad(list, a, b, c, d, 1);
    bindMesh(quadBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.DYNAMIC_DRAW);
    bindMesh(quadBuf);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(loc.mode, mode);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
  // a flat rectangle facing you, `dist` metres ahead along direction `yaw`
  function facing(at, yaw, dist, drop, w, h) {
    var fx = Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = Math.sin(yaw);
    var cx = at.x + fx * dist, cy = at.y - drop, cz = at.z + fz * dist;
    return [[cx - rx * w / 2, cy + h / 2, cz - rz * w / 2], [cx + rx * w / 2, cy + h / 2, cz + rz * w / 2],
      [cx + rx * w / 2, cy - h / 2, cz + rz * w / 2], [cx - rx * w / 2, cy - h / 2, cz - rz * w / 2]];
  }
  function drawPanelTexture() {
    var cv = api.cv, w = 1024, h = Math.max(1, Math.round(w * cv.height / cv.width));
    if (h > 1024) { h = 1024; w = Math.round(h * cv.width / cv.height); }
    if (panelCv.width !== w || panelCv.height !== h + 56) { panelCv.width = w; panelCv.height = h + 56; }
    var g = panelCv.getContext('2d');
    g.clearRect(0, 0, w, h + 56);
    g.drawImage(cv, 0, 0, w, h);     // the hint goes on a strip under the picture, clear of its buttons
    var t = hint();
    if (t) {
      g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var tw = g.measureText(t).width + 40;
      g.fillStyle = 'rgba(30,8,8,0.95)'; g.fillRect((w - tw) / 2, h + 6, tw, 46);
      g.fillStyle = '#ffd7d7'; g.fillText(t, w / 2, h + 29);
    }
    upload(texPanel, panelCv);
  }
  function drawHudTexture() {
    var t = 'LEVEL ' + api.level();
    if (t === hudText) return;
    hudText = t;
    var g = hudCv.getContext('2d');
    g.clearRect(0, 0, 256, 64);
    g.font = 'bold 38px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#000'; g.shadowBlur = 8; g.fillStyle = '#ff5a5a'; g.fillText(t, 128, 32);
    upload(texHud, hudCv);
  }

  function render(session, pose) {
    var layer = session.renderState.baseLayer;
    var inMaze = api.scene() === 'game' && !api.game.paused;
    gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog); gl.enable(gl.DEPTH_TEST); gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(loc.tex, 0); gl.uniform1f(loc.T, api.T()); gl.uniform1f(loc.lit, 1); gl.uniform1f(loc.danger, 0);

    var model = IDENT, larrys = null, view = null, panel = null, hud = null;
    if (inMaze) {
      var w = api.world();
      if (w !== meshWorld) buildWorld(w);
      view = api.view(); larrys = api.larrys(); model = worldMatrix(view.x, view.y);
      drawHudTexture();
      hud = facing(head, head.yaw, 1.4, 0.55, 0.5, 0.125);
      panelAt = null;
    } else {
      if (!panelAt || api.scene() !== seenScene && seenScene === 'game') panelAt = { x: head.x, y: head.y, z: head.z, yaw: head.yaw };
      drawPanelTexture();
      var ph = 1.9, pw = ph * panelCv.width / panelCv.height;
      if (pw > 2.8) { pw = 2.8; ph = pw * panelCv.height / panelCv.width; }
      panel = facing(panelAt, panelAt.yaw, 2.1, 0, pw, ph);
    }
    seenScene = api.scene();

    for (var i = 0; i < pose.views.length; i++) {
      var v = pose.views[i], vp = layer.getViewport(v);
      gl.viewport(vp.x, vp.y, vp.width, vp.height);
      var mvp = mul(v.projectionMatrix, v.transform.inverse.matrix);
      var e = v.transform.position;
      gl.uniformMatrix4fv(loc.mvp, false, mvp);
      gl.uniformMatrix4fv(loc.model, false, model);
      gl.uniform3f(loc.eye, e.x, e.y, e.z);
      if (inMaze) drawMaze(model, larrys, view, e);
      else drawQuad(texPanel, 4, panel[0], panel[1], panel[2], panel[3]);
      if (hud && api.game.wake > 1) {
        gl.uniformMatrix4fv(loc.model, false, IDENT);
        gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        drawQuad(texHud, 4, hud[0], hud[1], hud[2], hud[3]);
        gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
      }
    }
  }
  function drawMaze(model, larrys, view, eye) {
    var danger = Math.min(0.35, api.game.danger * (0.25 + 0.08 * Math.sin(api.T() * 9)));
    gl.uniform1f(loc.danger, danger);
    gl.uniform1f(loc.lit, Math.min(1, api.game.wake / 1.5));   // fade up at the start
    drawSky(model, eye);
    var i;
    for (i = 0; i < 3; i++) {
      bindMesh(meshes[i].buf); gl.bindTexture(gl.TEXTURE_2D, texW[i + 1]);
      gl.uniform1i(loc.mode, i === 2 ? 1 : 0); gl.uniform1f(loc.fogPow, CFG.wallFogPow);
      if (meshes[i].n) gl.drawArrays(gl.TRIANGLES, 0, meshes[i].n);
    }
    bindMesh(meshes[3].buf); gl.bindTexture(gl.TEXTURE_2D, texCarpet); gl.uniform1i(loc.mode, 2);
    gl.drawArrays(gl.TRIANGLES, 0, meshes[3].n);
    // Larry: a floating head, turned to face you
    gl.uniform1f(loc.fogPow, CFG.wallFogPow);
    bindMesh(sphere.buf); gl.uniform1i(loc.mode, 3);
    for (i = 0; i < larrys.length; i++) {
      var L = larrys[i], lx = L.x * TILE, lz = L.y * TILE;
      var cx = model[0] * lx + model[8] * lz + model[12], cz = model[2] * lx + model[10] * lz + model[14];
      var dx = eye.x - cx, dz = eye.z - cz, d = Math.sqrt(dx * dx + dz * dz) || 1;
      var R = 0.4 * TILE, fx = dx / d * R, fz = dz / d * R;
      var cy = model[13] + EYE - Math.sin(api.T() * 2.2 + L.anim * 0.3) * 0.08;
      gl.uniformMatrix4fv(loc.model, false, new Float32Array([fz, 0, -fx, 0, 0, R, 0, 0, fx, 0, fz, 0, cx, cy, cz, 1]));
      gl.bindTexture(gl.TEXTURE_2D, texLarry[L.mouth > 0.66 ? 2 : L.mouth > 0.33 ? 1 : 0]);
      gl.drawArrays(gl.TRIANGLES, 0, sphere.n);
    }
    gl.uniformMatrix4fv(loc.model, false, model);
  }
  // the sky goes round your head and turns with the maze, behind everything
  function drawSky(model, eye) {
    var m = new Float32Array(model);
    m[12] = eye.x; m[13] = eye.y; m[14] = eye.z;
    gl.uniformMatrix4fv(loc.model, false, m);
    gl.depthMask(false);
    bindMesh(sky.buf); gl.bindTexture(gl.TEXTURE_2D, texSky); gl.uniform1i(loc.mode, 5);
    gl.drawArrays(gl.TRIANGLES, 0, sky.n);
    gl.depthMask(true);
    gl.uniformMatrix4fv(loc.model, false, model);
  }

  /* ---------------- in and out ---------------- */
  function start(session) {
    var space = null, first = true;
    function end() {
      VR.on = false; VR.fwd = VR.str = 0;
      if (api.scene() === 'game' && !api.game.paused) api.pause();
      gl = null; was = {};
      api.leave();
    }
    session.addEventListener('end', end);
    session.addEventListener('visibilitychange', function () {   // the Quest menu is open
      if (session.visibilityState !== 'visible' && api.scene() === 'game' && !api.game.paused) api.pause();
    });
    VR.on = true;
    api.releaseLock();
    api.enter();
    function tick(t, frame) {
      session.requestAnimationFrame(tick);
      try {
        var pose = frame.getViewerPose(space);
        if (pose) {
          readHead(pose);
          if (first) { first = false; recentre(); seenWorld = null; panelAt = null; seenScene = api.scene(); base = api.P.a - head.yaw; if (api.scene() === 'game') seenWorld = api.world(); }
          follow(); sync();
          press(readPads(session), session);
          if (api.scene() === 'game' && !api.game.paused) api.P.a = base + head.yaw;
        }
        api.step(t);                 // the same update the flat game runs
        if (pose) { sync(); render(session, pose); }
      } catch (err) { if (window.console) console.error(err); }
    }
    initGL();
    Promise.resolve(gl.makeXRCompatible && gl.makeXRCompatible()).then(function () {
      session.updateRenderState({ baseLayer: new XRWebGLLayer(session, gl), depthNear: 0.03, depthFar: 400 });
      return session.requestReferenceSpace('local');
    }).then(function (s) {
      space = s; session.requestAnimationFrame(tick);
    }).catch(function (err) {
      if (window.console) console.error(err);
      session.end();
    });
  }
  btn.addEventListener('click', function () {
    btn.blur();
    navigator.xr.requestSession('immersive-vr').then(start).catch(function (err) {
      btn.textContent = "VR didn't start - tap to try again";
      if (window.console) console.error(err);
    });
  });
};
