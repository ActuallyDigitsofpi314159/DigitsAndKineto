// [2026-12-17] D&K NAMES: special names and DEV / HELPER tags, the same as on the leaderboards
// (leaderboards.js) and in DASH Parkour, for Code Lab, the profiles and the site's header.
//   DKNames.html({ name, key, role, dev })  name: the text shown (a display name, or the
//     username); key: the username (lazerman1's laser and FILIPE's gold go by it); role: "dev"
//     or "helper"; dev: which of Digitsofpi and Kineto. Gives HTML (the text escaped).
//   DKNames.tag(row)    the DEV or HELPER tag, or ""
//   DKNames.find(root)  after putting names in the page: Digits's and Kineto's letters move
//     with the mouse (call it again after adding more)
(function () {
    'use strict';
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    var ROLES = { dev: 'DEV', helper: 'HELPER' };
    var LASER = { lazerman1: true };
    var GOLD = { filipe: true };
    var PICKLE = { pickles23: true }; // [2026-12-25]
    var CODER = { coderguy: true }; // [2026-12-19] earned by writing 130 pieces of documentation for Code Lab
    var ALIVE = { digitsofpi: 'digits', kineto: 'kineto' };
    function html(row) {
        var shown = String(row.name || ''), key = String(row.key || row.name || '').toLowerCase();
        var kind = row.role === 'dev' && ALIVE[String(row.dev || '').toLowerCase()];
        if (kind) {
            var ch = Array.from(shown).map(function (c, i) { return '<span class="ch" style="--i:' + i + '"><span>' + esc(c) + '</span></span>'; }).join('');
            return '<span class="nm alive ' + kind + '" aria-label="' + esc(shown) + '">' + ch + '</span>';
        }
        if (LASER[key]) return '<span class="nm"><span class="lz">' + esc(shown) + '</span></span>';
        if (CODER[key]) return '<span class="nm"><span class="cg">' + esc(shown) + '</span></span>';
        if (PICKLE[key]) return '<span class="nm"><span class="pkl">' + esc(shown) + '</span></span>';
        if (GOLD[key]) return '<span class="nm"><span class="gold">' + esc(shown) + '</span></span>';
        return '<span class="nm">' + esc(shown) + '</span>';
    }
    function tag(row) {
        var r = ROLES[row.role];
        return r ? '<i class="dk-role ' + esc(row.role) + (row.dev ? ' ' + esc(String(row.dev).toLowerCase()) : '') + '">' + r + '</i>' : '';
    }
    // the mouse: each letter of those names near it moves (springs back when it's far)
    var alive = { x: -1e4, y: -1e4, raf: 0, on: false, list: [] };
    function aliveTick() {
        alive.raf = 0;
        var moving = false;
        alive.list = alive.list.filter(function (n) { return n.isConnected; });
        alive.list.forEach(function (n) {
            var sign = n.classList.contains('digits') ? -1 : 1; // (away, towards)
            n.querySelectorAll('.ch').forEach(function (c) {
                var st = c._a || (c._a = { x: 0, y: 0, vx: 0, vy: 0 });
                var r = c.getBoundingClientRect();
                var dx = alive.x - (r.left + r.width / 2 - st.x), dy = alive.y - (r.top + r.height / 2 - st.y);
                var d = Math.sqrt(dx * dx + dy * dy) || 1, reach = 70;
                var tx = 0, ty = 0;
                if (d < reach) {
                    // ([2026-12-09] gentler up close: it fades out right under the mouse, where it
                    // used to be strongest and the letters jumped; a letter pulled in never
                    // goes past the mouse)
                    var f = 1 - d / reach, k = f * f * (sign < 0 ? 6 : 4) * Math.min(1, d / 14);
                    if (sign > 0) k = Math.min(k, d * 0.45);
                    tx = sign * dx / d * k;
                    ty = sign * dy / d * k;
                }
                st.vx = (st.vx + (tx - st.x) * 0.18) * 0.72; // (a spring, so it bounces a little)
                st.vy = (st.vy + (ty - st.y) * 0.18) * 0.72;
                st.x += st.vx; st.y += st.vy;
                if (Math.abs(st.x) + Math.abs(st.y) + Math.abs(st.vx) + Math.abs(st.vy) > 0.05) moving = true;
                else { st.x = st.y = st.vx = st.vy = 0; }
                c.style.transform = st.x || st.y ? 'translate(' + st.x.toFixed(2) + 'px,' + st.y.toFixed(2) + 'px)' : '';
            });
        });
        if (moving || alive.on) alive.raf = requestAnimationFrame(aliveTick);
    }
    function aliveWake() { if (!alive.raf && alive.list.length) alive.raf = requestAnimationFrame(aliveTick); }
    document.addEventListener('pointermove', function (e) {
        alive.x = e.clientX; alive.y = e.clientY;
        // (only while the mouse is near one of them)
        alive.on = alive.list.some(function (n) {
            var r = n.getBoundingClientRect();
            return e.clientX > r.left - 90 && e.clientX < r.right + 90 && e.clientY > r.top - 90 && e.clientY < r.bottom + 90;
        });
        if (alive.on) aliveWake();
    }, { passive: true });
    document.addEventListener('pointerleave', function () { alive.x = alive.y = -1e4; alive.on = false; });
    function aliveFind(root) {
        if (!root.querySelectorAll || window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        root.querySelectorAll('.nm.alive').forEach(function (n) { if (alive.list.indexOf(n) < 0) alive.list.push(n); });
    }
    function aliveFind(root) {
        if (!root.querySelectorAll || window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        root.querySelectorAll('.nm.alive').forEach(function (n) { if (alive.list.indexOf(n) < 0) alive.list.push(n); });
    }
    window.DKNames = { html: html, tag: tag, find: aliveFind };
})();
