/* [2026-12-31] Learn's videos, played and recorded in Code Lab's own editor (live dragging, sliders, the color
   picker and Error Guy are the editor's). lesson.js calls DKStudio(K, item, head, below, lesson or null):
   with no lesson it is the recorder. A lesson: { v: 2, title, start, segments: [{ dur, audio, events }] },
   events { t, k }: 'e' an edit, 's' selection, 'm' mouse over the code, 'p' mouse over the program,
   'd' pen, 'c' erase the pen, 'cap' a caption, 'g' the docs page shown (q '' none), 'o' mouse over it. The words of the video (CC and the transcript) are in
   lessons/ID.cc.json, [start, end, words], made by _server/learn-captions.py; without it, the 'cap's. */
(function () {
'use strict';
var START = 'function setup() {\n  createCanvas(400, 400);\n}\n\nfunction draw() {\n  background(220);\n}\n';
// a video that begins with something already drawn
var STARTS = { shapes: START.replace('  background(220);\n', '  background(220);\n  circle(200, 300, 150);\n  circle(200, 190, 100);\n  circle(200, 110, 70);\n'), color: START.replace('  background(220);\n', '  background(220);\n  square(140, 60, 120);\n  ellipse(175, 105, 30, 20);\n  ellipse(225, 105, 30, 20);\n  rect(170, 140, 60, 15);\n  rect(120, 180, 160, 130);\n  rect(145, 310, 35, 70);\n  rect(220, 310, 35, 70);\n'), more: START.replace('  background(220);\n', "  background(13, 225, 225);\n  fill(255, 0, 0);\n  stroke(255, 255, 255);\n  square(140, 60, 120);\n  stroke(0);\n  strokeWeight(2);\n  fill(255, 255, 0);\n  ellipse(175, 105, 30, 20);\n  ellipse(225, 105, 30, 20);\n  fill(0, 38, 255);\n  rect(170, 140, 60, 15);\n  fill(255, 0, 0);\n  rect(120, 180, 160, 130);\n  fill(227, 142, 142);\n  noStroke();\n  rect(145, 310, 35, 70);\n  rect(220, 310, 35, 70);\n") };
var CSS = '.st-bar [hidden]{display:none!important}.st-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;width:100%}.st-bar input[type=range]{flex:1;min-width:120px}' +
    '.st-rec{width:44px;height:44px;border-radius:50%;background:#e5383b;border:3px solid #ff8a8c;cursor:pointer}.st-rec.on{border-radius:10px}' +
    '.st-meter{width:90px;height:8px;border-radius:4px;background:var(--border);overflow:hidden}.st-meter i{display:block;height:100%;width:0;background:#3ecf6e}' +
    '.st-cap{flex:1;min-width:160px}.st-lines{max-height:320px;overflow:auto;margin:0 0 16px;border:1px solid var(--border);border-radius:10px;padding:6px}' +
    '.st-line{display:flex;gap:10px;width:100%;text-align:left;background:none;border:0;border-radius:6px;padding:5px 8px;color:inherit;font:inherit;cursor:pointer}' +
    '.st-line b{flex:none;width:3.2em;color:var(--text-2)}.st-line.on{background:var(--border)}.st-note{width:100%;color:var(--text-2);font-size:13px}.st-said{min-height:1.4em;width:100%;font-weight:700}' +
    '.st-tl{position:relative;width:100%;height:46px;border-radius:8px;background:var(--border);cursor:pointer;touch-action:none;user-select:none}' +
    '.st-piece{position:absolute;top:0;bottom:0;box-sizing:border-box;border-right:3px solid #ff9f1a;display:flex;align-items:center;justify-content:center;overflow:hidden;font-weight:700}' +
    '.st-piece:nth-of-type(even){background:rgba(127,127,255,.25)}.st-head{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1px;background:#e5383b;pointer-events:none}' +
    '.st-mouse{position:absolute;z-index:60;pointer-events:none;line-height:0}.st-mouse[hidden]{display:none}' +
    '.st-ink{position:absolute;left:0;top:0;z-index:5;pointer-events:none}.st-cover{position:absolute;inset:0;z-index:6;touch-action:none}' +
    '.st-docs{position:absolute;inset:0;z-index:50;overflow:hidden;background:var(--bg)}.st-docs[hidden]{display:none}.st-docs.play{pointer-events:none}' +
    '.st-docs iframe{position:absolute;left:0;top:0;width:900px;height:600px;border:1px solid var(--border);border-radius:10px;transform-origin:0 0;background:var(--bg)}';

// the CC line and the transcript, from [start, end, words]; returns what to call as the time moves on
// o: { lines, said (the CC's place), cc, script (their buttons), below (the transcript's place), seek }
function words(K, o) {
    var el = K.el, lines = o.lines, cc = o.cc, script = o.script, below = o.below;
    function fmt(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
    if (!lines.length) return;
    var on = true, now = -1, t = 0;
    try { on = localStorage.getItem('dk-learn-cc') !== 'off'; } catch (e) {}
    var rows = lines.map(function (c) { return el('button', { type: 'button', 'class': 'st-line', onclick: function () { o.seek(c[0]); } }, [el('b', { text: fmt(c[0]) }), el('span', { text: c[2] })]); });
    var list = el('div', { 'class': 'st-lines' }, rows);
    list.hidden = true; below.insertBefore(list, below.firstChild);
    function show() {
        var i = -1;
        while (i + 1 < lines.length && lines[i + 1][0] <= t + 0.05) i++;
        cc.classList.toggle('go', on); cc.setAttribute('aria-pressed', String(on));
        o.said.hidden = !on; o.said.textContent = i >= 0 && t < lines[i][1] + 1.5 ? lines[i][2] : '';
        if (i === now) return;
        if (rows[now]) rows[now].classList.remove('on');
        now = i;
        if (!rows[i]) return;
        rows[i].classList.add('on');
        if (!list.hidden) list.scrollTop = rows[i].offsetTop - rows[0].offsetTop - list.clientHeight / 3;
    }
    cc.onclick = function () { on = !on; try { localStorage.setItem('dk-learn-cc', on ? 'on' : 'off'); } catch (e) {} show(); };
    script.onclick = function () { list.hidden = !list.hidden; script.classList.toggle('go', !list.hidden); script.setAttribute('aria-expanded', String(!list.hidden)); now = -1; show(); if (!list.hidden) list.scrollIntoView({ block: 'nearest' }); };
    cc.hidden = script.hidden = false;
    show();
    return function (v) { t = v; show(); };
}
function style(K) { if (!document.getElementById('st-css')) document.head.appendChild(K.el('style', { id: 'st-css', text: CSS })); }

window.DKStudio = function (K, item, head, below, L) {
    var el = K.el, btn = K.btn, recording = !L, startCode = L ? L.start : STARTS[item.id] || START;
    var ed = null, parts = null, docs = null, applying = false, changedCb = function () {};
    style(K);

    var bar = el('div', { 'class': 'st-bar' }), guyHost = el('div', { style: 'width:100%' });
    function setDoc(t) { applying = true; ed.session.setValue(t); applying = false; }
    function fmt(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
    // (leaving the page takes the editor with it: stop the sound, the clock and the microphone)
    var cleanups = [], watch = setInterval(function () {
        if (!parts || parts.bench.isConnected) return;
        clearInterval(watch); cleanups.forEach(function (f) { f(); });
    }, 500);

    // ---- the mouse: one arrow over the code and the program. Over the code it is kept as a line and column
    // (with fractions), so it lands on the same spot on any screen; over the program as a point of the canvas ----
    function pointer() {
        var node = el('div', { 'class': 'st-mouse', 'aria-hidden': 'true' }), at = null, to = null, part = 0;
        node.innerHTML = '<svg viewBox="0 0 16 19" width="16" height="19"><path d="M1 1l4 17 4-5 6-1z" fill="#ff9f1a" stroke="#000" stroke-width="1.5"/></svg>';
        node.hidden = true; parts.bench.appendChild(node);
        function code() { var r = ed.renderer, b = r.scroller.getBoundingClientRect(); return { x: b.left + r.$padding - r.scrollLeft, y: b.top - r.scrollTop, w: r.characterWidth, h: r.lineHeight }; }
        function px(e) {
            if (e.k === 'o') { var f = docs.box(), fk = f.width / DOCW; return [f.left + e.x * fk, f.top + e.y * fk]; }
            if (e.k !== 'm') { var s = canvasBox(); return [s.x + e.x * s.k, s.y + e.y * s.k]; }
            var se = ed.session, row = Math.max(0, Math.min(se.getLength() - 1, Math.floor(e.r))), col = Math.max(0, Math.min(se.getLine(row).length, Math.floor(e.c)));
            var sp = se.documentToScreenPosition(row, col), g = code();
            return [g.x + (sp.column + e.c - col) * g.w, g.y + (sp.row + e.r - row) * g.h];
        }
        return {
            from: function (ev) {
                var g = code(), x = (ev.clientX - g.x) / g.w, y = (ev.clientY - g.y) / g.h, se = ed.session;
                var d = se.screenToDocumentPosition(Math.max(0, Math.floor(y)), Math.max(0, Math.floor(x))), sp = se.documentToScreenPosition(d.row, d.column);
                var two = function (v) { return Math.round(v * 100) / 100; };
                return { k: 'm', r: two(d.row + y - sp.row), c: two(d.column + x - sp.column) };
            },
            // next and k: the following place and how far on the way to it, so it glides
            show: function (e, next, k) {
                at = e; to = next || null; part = k || 0;
                var p = px(at), b = parts.bench.getBoundingClientRect();
                if (to) { var q = px(to); p = [p[0] + (q[0] - p[0]) * part, p[1] + (q[1] - p[1]) * part]; }
                node.style.left = (p[0] - b.left) + 'px'; node.style.top = (p[1] - b.top) + 'px';
                node.hidden = false;
            },
            hide: function () { at = null; node.hidden = true; },
            remove: function () { node.remove(); }
        };
    }
    // (the canvas sits at the preview's top left, made smaller when the preview is narrower than it)
    function canvasBox() {
        var h = parts.holder, b = h.getBoundingClientRect();
        return { x: b.left + h.clientLeft, y: b.top + h.clientTop, k: Math.min(1, h.clientWidth / 400) || 1 };
    }
    var ink = null, strokes = [];
    function paintInk() {
        var k = canvasBox().k, g = ink.getContext('2d');
        ink.style.width = ink.style.height = (400 * k) + 'px';
        g.clearRect(0, 0, 400, 400); g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#ff2d78';
        strokes.forEach(function (s) { g.beginPath(); s.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); });
    }
    function mark(e) { // the pen's events
        if (e.k === 'd') { if (e.n || !strokes.length) strokes.push([]); strokes[strokes.length - 1].push([e.x, e.y]); } else if (e.k === 'c') strokes = [];
    }

    // ---- [2027-01-02] the Docs pages, over the editor: the real ones in a frame of one fixed size, scaled to fit,
    // so the mouse and the scrolling land in the same places on any screen. Only Code Lab's docs and programs ----
    var DOCW = 900, DOCH = 600, DOCOK = /^\?(docs=1(&lib=\w+)?|doc=[\w%.\/-]+|p=[\w-]+)(#[\w-]*)?$/;
    function docsView(onMouse) {
        var frame = el('iframe', { title: 'Documentation' }), node = el('div', { 'class': 'st-docs' }, [frame]);
        var base = new URL(K.base, location.href), want = null, asked = '', timer = 0, every = function () {};
        node.hidden = true; parts.bench.appendChild(node);
        function norm(q) { return q.replace(/^program\/([\w-]+)/, '?p=$1'); }
        function here() {
            try { var l = frame.contentWindow.location, q = norm((l.pathname + l.search).slice(base.pathname.length) + l.hash); return DOCOK.test(q) ? q : ''; } catch (e) { return ''; }
        }
        function code() { try { var n = frame.contentDocument.querySelector('.ace_editor'); return n && n.env ? n.env.editor.session : null; } catch (e) { return null; } }
        function fit() { var b = parts.bench.getBoundingClientRect(), k = Math.min(b.width / DOCW, b.height / DOCH, Math.max(300, innerHeight - 90) / DOCH) || 1; frame.style.transform = 'translate(' + Math.max(0, (b.width - DOCW * k) / 2) + 'px,0) scale(' + k + ')'; }
        function dress() { // each new page in the frame: no header or foot, links stay in the frame, the mouse is followed
            var d = null;
            try { d = frame.contentDocument; } catch (e) {}
            if (!d || !d.head || d.getElementById('st-dress')) return;
            d.head.appendChild(el('style', { id: 'st-dress', text: '#cl-top,#cl-foot{display:none!important}' }));
            d.addEventListener('click', function (e) {
                var a = e.target && e.target.closest && e.target.closest('a[href]');
                if (!a) return;
                if (a.origin !== location.origin) e.preventDefault(); else a.removeAttribute('target');
            }, true);
            d.addEventListener('pointermove', function (e) { if (onMouse) onMouse({ k: 'o', x: Math.round(e.clientX), y: Math.round(e.clientY) }); }, true);
        }
        function tick() {
            fit(); dress();
            if (want) { // playing: kept where the recording was (the page may still be loading)
                var w = frame.contentWindow, s = code();
                try { if (w && Math.abs(w.scrollY - want.y) > 1) w.scrollTo(0, want.y); if (s && Math.abs(s.getScrollTop() - want.a) > 1) s.setScrollTop(want.a); } catch (e) {}
            }
            every();
        }
        function show(on) {
            node.hidden = !on; clearInterval(timer);
            if (on) { tick(); timer = setInterval(tick, 100); }
        }
        function load(q) { asked = q; if (here() !== q) frame.contentWindow.location.replace(base.href + q); }
        return {
            open: function () { return !node.hidden; },
            state: function () { var w = frame.contentWindow, s = code(); return node.hidden ? { k: 'g', q: '' } : { k: 'g', q: here(), y: Math.round(w.scrollY) || 0, a: s ? Math.round(s.getScrollTop()) : 0 }; },
            // the viewer's side: show what the recording showed
            play: function (v) {
                if (!v || !DOCOK.test(String(v.q))) { want = null; return show(false); }
                node.classList.add('play'); want = { y: Number(v.y) || 0, a: Number(v.a) || 0 };
                if (node.hidden) show(true);
                if (asked !== v.q) load(v.q); else tick();
            },
            // the maker's side: theirs to click through
            use: function (on, changed) {
                node.classList.remove('play'); want = null; every = changed || function () {};
                show(on);
                if (on && !here()) load('?docs=1&lib=p5');
            },
            box: function () { return frame.getBoundingClientRect(); },
            remove: function () { clearInterval(timer); node.remove(); }
        };
    }

    // ---- playing ----
    function player(lesson, ui) {
        var all = [], audios = [], dur = 1, tNow = 0, idx = 0, playing = false, raf = 0, last = 0, speed = 1, mouse = pointer(), seen = null, view = null, changed = false, said = '';
        var at = 0;
        lesson.segments.forEach(function (g) { g.events.forEach(function (e) { all.push({ at: at + e.t, e: e }); }); audios.push({ at: at, dur: g.dur, el: g.audio ? new Audio(g.audio) : null }); at += g.dur; });
        dur = Math.max(1, at);
        // [2027-01-01] the two arrows and the color picker, worked out from the edits they made (so older
        // recordings show them too): a number swapped in one go, more than once in the same place, or for a list
        var tools = [], tool = null, toolKey = '';
        all.forEach(function (x, i) {
            if (x.e.k !== 'e') return;
            for (var j = i + 1; j < all.length && all[j].at - x.at < 0.02; j++) {
                if (all[j].e.k !== 'e') continue;
                if (!swap(x, all[j])) return;
                var d = x.e.d, was = d.lines.join(''), is = all[j].e.d.lines.join(''), g = tools[tools.length - 1];
                if (!g || g.row !== d.start.row || g.col !== d.start.column || x.at - g.to > 3) tools.push(g = { row: d.start.row, col: d.start.column, from: x.at, color: false, list: [{ at: -1, n: was.length }] });
                g.to = x.at; g.list.push({ at: all[j].at, n: is.length });
                if (is.indexOf(',') >= 0) g.color = true;
                return;
            }
        });
        tools = tools.filter(function (g) { return g.color || g.list.length > 2; });
        function hideTool() { if (tool && ed.dkHide) ed.dkHide(); tool = null; toolKey = ''; }
        function showTool(t) {
            if (!ed.dkShow) return;
            var g = null;
            tools.forEach(function (x) { if (t >= x.from - 1.2 && t <= x.to + 1) g = x; });
            if (!g) return hideTool();
            var n = 0;
            g.list.forEach(function (v) { if (v.at <= t) n = v.n; });
            var key = [g.row, g.col, n, g.color, ed.session.getScrollTop()].join();
            if (key === toolKey && tool && tool.isConnected) return;
            tool = ed.dkShow(g.color, g.row, g.col, g.col + n); toolKey = key;
        }
        function apply(x) {
            var e = x.e;
            if (e.k === 'e') { applying = true; ed.session.doc.applyDelta(JSON.parse(JSON.stringify(e.d))); applying = false; }
            else if (e.k === 's') ed.selection.setRange({ start: { row: e.r[0], column: e.r[1] }, end: { row: e.r[2], column: e.r[3] } }, false);
            else if (e.k === 'cap') said = e.text;
            else if (e.k === 'g') view = e;
            else { if (e.k === 'm' || e.k === 'p' || e.k === 'd' || e.k === 'o') seen = x; mark(e); }
        }
        // a slider or the color picker changes a number as two edits at once: the old one out, the new one in
        function swap(a, b) {
            var x = a.e.d, y = b && b.e.d, digits = function (d) { return /^[-.,\d ]+$/.test(d.lines.join('\n')); };
            return !!y && x.action === 'remove' && y.action === 'insert' && b.at - a.at < 0.02 && x.start.row === y.start.row && x.start.column === y.start.column && digits(x) && digits(y);
        }
        function upTo(t) {
            var number = false;
            while (idx < all.length && all[idx].at <= t) {
                var x = all[idx++];
                apply(x);
                if (x.e.k !== 'e') continue;
                var j = idx; while (j < all.length && all[j].e.k !== 'e' && all[j].at - x.at < 0.02) j++;
                if (all[j] && all[j].e.k === 'e' && swap(x, all[j])) { // (both now: half of it is not a program)
                    while (idx <= j) apply(all[idx++]);
                    number = true;
                }
            }
            if (number && ed.dkDrag) ed.dkDrag(); // (straight into the running program, as while dragging)
            paintInk(); docs.play(view); showTool(t); glide(t);
        }
        function glide(t) {
            if (!seen) return mouse.hide();
            for (var j = idx; j < all.length && all[j].at - seen.at < 0.25; j++) {
                var n = all[j].e;
                if (n.k === 'm' || n.k === 'p' || n.k === 'd' || n.k === 'o') return mouse.show(seen.e, n, Math.max(0, Math.min(1, (t - seen.at) / (all[j].at - seen.at || 1))));
            }
            mouse.show(seen.e);
        }
        function stateAt(t) { hideTool(); setDoc(lesson.start); ed.clearSelection(); strokes = []; seen = null; view = null; mouse.hide(); said = ''; idx = 0; upTo(t); ed.renderer.scrollCursorIntoView(null, 0.5); }
        function paint() { ui.scrub.value = String(Math.round(tNow / dur * 1000)); ui.time.textContent = fmt(tNow) + ' / ' + fmt(dur); ui.said.textContent = said; ui.play.textContent = playing ? '\u275A\u275A' : '\u25B6'; if (ui.tick) ui.tick(tNow); }
        function sound() { // each recorded piece has its own audio
            audios.forEach(function (a) {
                if (!a.el) return;
                var into = tNow - a.at, here = playing && into >= 0 && into < a.dur;
                if (!here) { if (!a.el.paused) a.el.pause(); return; }
                a.el.playbackRate = speed;
                if (a.el.paused || Math.abs(a.el.currentTime - into) > 0.3) { a.el.currentTime = into; a.el.play().catch(function () {}); }
            });
        }
        function tick() {
            if (!playing) return;
            var now = performance.now();
            tNow = Math.min(dur, tNow + (now - last) / 1000 * speed); last = now;
            upTo(tNow); sound();
            if (tNow >= dur) { pause(); if (ui.onEnd) ui.onEnd(); return; }
            paint(); raf = requestAnimationFrame(tick);
        }
        function pause() { playing = false; cancelAnimationFrame(raf); sound(); paint(); }
        var P = {
            play: function () {
                if (tNow >= dur) { tNow = 0; changed = true; }
                if (changed) { stateAt(tNow); changed = false; } // (the viewer's own changes are put back)
                ui.note.textContent = ''; playing = true; last = performance.now(); paint(); sound();
                cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
            },
            pause: pause,
            toggle: function () { playing ? pause() : P.play(); },
            seek: function (t) { var was = playing; pause(); tNow = Math.max(0, Math.min(dur, t)); changed = false; stateAt(tNow); if (was) P.play(); else paint(); },
            dur: function () { return dur; }, playing: function () { return playing; }, speed: function (v) { speed = v; },
            captions: function () { return all.filter(function (x) { return x.e.k === 'cap'; }); },
            took: function () { // the viewer typed or dragged: the code is theirs until they press play
                if (changed && !playing) return;
                if (playing) pause();
                changed = true; hideTool(); mouse.hide(); docs.play(null); ui.note.textContent = 'The code is yours. Press play and the video puts its code back.';
            },
            close: function () { pause(); hideTool(); docs.play(null); mouse.remove(); strokes = []; paintInk(); }
        };
        stateAt(0); paint();
        return P;
    }
    function playerUI() {
        return { play: btn('\u25B6', 'go', function () {}), scrub: el('input', { type: 'range', min: '0', max: '1000', value: '0', 'aria-label': 'Place in the video' }), time: el('b'), said: el('div', { 'class': 'st-said' }), note: el('div', { 'class': 'st-note' }) };
    }
    function watching() {
        var ui = playerUI(), P = null;
        var speed = el('select', { 'aria-label': 'Speed' }, ['0.75', '1', '1.25', '1.5', '2'].map(function (v) { return el('option', { value: v, text: v + '\u00D7' }); }));
        speed.value = '1';
        var cc = btn('CC', '', function () {}), script = btn('Transcript', '', function () {});
        cc.hidden = script.hidden = true;
        [ui.play, ui.scrub, ui.time, speed, cc, script, ui.said, ui.note, guyHost].forEach(function (n) { bar.appendChild(n); });
        ui.play.onclick = function () { if (P) P.toggle(); };
        ui.scrub.oninput = function () { if (P) P.seek(ui.scrub.value / 1000 * P.dur()); };
        speed.onchange = function () { if (P) P.speed(Number(speed.value)); };
        return function () {
            P = player(L, ui); changedCb = P.took; cleanups.push(P.close);
            fetch(K.base + 'learn/lessons/' + item.id + '.cc.json').then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (lines) {
                if (!lines.length) lines = P.captions().map(function (x, i, all) { return [x.at, i + 1 < all.length ? all[i + 1].at : P.dur(), x.e.text]; });
                ui.tick = words(K, { lines: lines, said: ui.said, cc: cc, script: script, below: below, seek: P.seek });
            });
        };
    }

    // ---- recording: press record and talk while you type. Stop whenever you like; record again for the next piece ----
    function recorder() {
        var segs = [], firstCode = startCode, cur = null, t0 = 0, mic = null, ac = null, meterT = 0, pen = false, down = false, last = 0, preview = null, busy = false, saved = true;
        var rec = el('button', { type: 'button', 'class': 'st-rec', 'aria-label': 'Record' }), time = el('b', { text: '0:00' }), meter = el('i'), note = el('div', { 'class': 'st-note' });
        var said = el('div', { 'class': 'st-said' }), cap = el('input', { type: 'text', 'class': 'st-cap', placeholder: 'Caption for this moment, then Enter' });
        var undo = btn('Delete last piece', '', function () { if (cur || !segs.length) return; stopWatching(); segs.pop(); saved = false; endState(); draw(); });
        var playB = btn('\u25B6 Play', 'go', function () { if (cur || !segs.length) return; startWatching(); preview.toggle(); });
        var lastB = btn('Hear last piece', '', function () { if (cur || !segs.length) return; startWatching(); preview.pause(); preview.seek(total() - segs[segs.length - 1].dur); preview.play(); });
        var backB = btn('\u22125s', '', function () { skip(-5); }), onB = btn('+5s', '', function () { skip(5); });
        var cutB = btn('Cut from here', '', function () { cut(); });
        var doneB = btn('Back to recording', '', function () { stopWatching(); });
        var save = btn('Save file', 'go', function () {
            if (cur || !segs.length) return;
            var a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(made())], { type: 'application/json' })), download: item.id + '.json' }); document.body.appendChild(a); a.click(); a.remove();
            saved = true; note.textContent = 'Saved ' + item.id + '.json. Send that file in to make it this video.';
        });
        var file = el('input', { type: 'file', accept: '.json,application/json', hidden: '' });
        var openB = btn('Open a saved file', '', function () { if (!cur) file.click(); });
        file.onchange = function () {
            var f = file.files[0]; file.value = '';
            if (!f || cur || (!saved && segs.length && !confirm('Replace what you recorded and have not saved?'))) return;
            var fr = new FileReader();
            fr.onload = function () { open(fr.result); };
            fr.readAsText(f);
        };
        var penB = btn('Pen', '', function () { pen = !pen; penB.classList.toggle('go', pen); });
        var clearB = btn('Erase pen', '', function () { mark({ k: 'c' }); paintInk(); push({ k: 'c' }); });
        var shown = '', docsB = btn('Show docs', '', function () { setDocs(!docs.open()); });
        function noteDocs() { // (while recording: the page and how far down it is, when either changes)
            var v = docs.state(), key = JSON.stringify(v);
            if (!cur || key === shown || (docs.open() && !v.q)) return;
            shown = key; push(v);
        }
        function setDocs(on) {
            if (!docs) return;
            stopWatching(); docs.use(on, noteDocs); live.hide();
            docsB.textContent = on ? 'Hide docs' : 'Show docs'; docsB.classList.toggle('go', on);
            noteDocs();
        }
        // the timeline: one block for each piece, an orange line at each cut, drag to move along it
        var line = el('div', { 'class': 'st-tl', tabindex: '0', role: 'slider', 'aria-label': 'Place in your recording' }), headLine = el('div', { 'class': 'st-head' }), pos = 0, dragging = false;
        [rec, time, el('div', { 'class': 'st-meter', title: 'Microphone level' }, [meter]), penB, clearB, docsB, cap, line, playB, backB, onB, lastB, cutB, undo, doneB, save, openB, file, said, note, guyHost].forEach(function (n) { bar.appendChild(n); });
        note.textContent = 'Press the red button, talk, and type. Stop to make a cut. The orange arrow is what viewers will see. Nothing is uploaded: you save a file.';
        function place(t) {
            pos = Math.max(0, Math.min(total(), t));
            headLine.style.left = (total() ? pos / total() * 100 : 0) + '%';
            if (preview) time.textContent = fmt(pos) + ' / ' + fmt(total());
            line.setAttribute('aria-valuetext', fmt(pos));
        }
        function go(t) { if (cur || !segs.length) return; startWatching(); preview.seek(t); place(t); }
        function skip(by) { go(pos + by); }
        function atPointer(ev) { var b = line.getBoundingClientRect(); go((ev.clientX - b.left) / b.width * total()); }
        line.addEventListener('pointerdown', function (ev) { if (cur || !segs.length) return; dragging = true; try { line.setPointerCapture(ev.pointerId); } catch (e) {} atPointer(ev); });
        line.addEventListener('pointermove', function (ev) { if (dragging) atPointer(ev); });
        ['pointerup', 'pointercancel'].forEach(function (n) { line.addEventListener(n, function () { dragging = false; }); });
        line.addEventListener('keydown', function (ev) { if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return; ev.preventDefault(); skip(ev.key === 'ArrowLeft' ? -1 : 1); });
        function drawLine() {
            line.innerHTML = ''; var at = 0, all = total();
            segs.forEach(function (g, i) {
                line.appendChild(el('div', { 'class': 'st-piece', style: 'left:' + (at / all * 100) + '%;width:' + (g.dur / all * 100) + '%', title: 'Piece ' + (i + 1) + ': ' + fmt(at) + ' to ' + fmt(at + g.dur), text: String(i + 1) }));
                at += g.dur;
            });
            line.appendChild(headLine);
        }
        // the code and the pen as they are after the last piece
        function endState() {
            strokes = []; segs.forEach(function (s) { s.events.forEach(mark); }); paintInk();
            setDoc(segs.length ? segs[segs.length - 1].after : firstCode);
        }
        // runs each piece's edits to find the code before and after it
        function replay(list) {
            setDoc(firstCode);
            list.forEach(function (g) {
                g.before = ed.getValue();
                applying = true; g.events.forEach(function (e) { if (e.k === 'e') ed.session.doc.applyDelta(JSON.parse(JSON.stringify(e.d))); }); applying = false;
                g.after = ed.getValue();
            });
        }
        // throws away everything after the red line
        function cut() {
            if (cur || !preview) return;
            var at = 0, i = 0, t = pos;
            while (i < segs.length - 1 && at + segs[i].dur < t) at += segs[i++].dur;
            if (t >= total() - 0.1) return;
            if (!confirm('Throw away everything after ' + fmt(t) + '? This cannot be undone, so save a file first if you are not sure.')) return;
            stopWatching();
            var g = segs[i], keep = Math.round((t - at) * 1000) / 1000;
            segs = segs.slice(0, i);
            if (keep > 0.2) { g.dur = keep; g.events = g.events.filter(function (e) { return e.t <= keep + 0.02; }); segs.push(g); }
            replay(segs); saved = false; endState(); draw();
        }
        function open(text) {
            var L2 = null;
            try { L2 = JSON.parse(text); } catch (e) {}
            if (!L2 || L2.v !== 2 || typeof L2.start !== 'string' || !Array.isArray(L2.segments) || !L2.segments.every(function (g) { return g && g.dur >= 0 && Array.isArray(g.events) && (!g.audio || /^data:audio\//.test(g.audio)); })) return void (note.textContent = 'That is not a saved recording.');
            stopWatching();
            var was = firstCode;
            try { firstCode = L2.start; replay(L2.segments); } catch (e) { applying = false; firstCode = was; endState(); return void (note.textContent = 'That recording is damaged.'); }
            segs = L2.segments; saved = true; endState(); draw();
            note.textContent = 'Opened. Drag along the timeline to listen, or press record to add on the end.';
        }
        function push(e) { if (!cur) return; e.t = Math.round(performance.now() - t0) / 1000; cur.events.push(e); }
        function total() { return segs.reduce(function (n, g) { return n + g.dur; }, 0); }
        function made() { return { v: 2, title: item.name, start: segs[0].before, segments: segs.map(function (g) { return { dur: g.dur, audio: g.audio, events: g.events }; }) }; }
        function draw() {
            var none = !!cur || !segs.length;
            [playB, lastB, backB, onB, undo, save].forEach(function (b) { b.disabled = none; });
            openB.disabled = !!cur;
            cutB.hidden = doneB.hidden = !preview; line.hidden = !segs.length;
            rec.classList.toggle('on', !!cur); rec.setAttribute('aria-label', cur ? 'Stop' : 'Record');
            time.textContent = fmt(total());
            drawLine(); place(preview ? pos : total());
        }
        function startWatching() {
            if (preview || cur || !segs.length) return;
            var ui = playerUI(); ui.scrub = {}; ui.time = {}; ui.note = note; ui.said = said;
            ui.tick = function (t) { place(t); playB.textContent = preview && preview.playing() ? '\u275A\u275A Pause' : '\u25B6 Play'; };
            var from = pos >= total() - 0.1 ? 0 : pos;
            if (docs.open()) setDocs(false); cover.style.display = 'none'; preview = player(made(), ui); draw(); preview.seek(from); place(from);
        }
        function stopWatching() {
            if (!preview) return;
            preview.close(); preview = null; cover.style.display = ''; said.textContent = ''; note.textContent = '';
            playB.textContent = '\u25B6 Play'; endState(); draw();
        }
        var cover, live;
        function listen() { // the microphone, with a level so you can see it hears you
            if (mic) return Promise.resolve(mic);
            if (!navigator.mediaDevices || !window.MediaRecorder) return Promise.resolve(null);
            return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
                mic = s;
                try {
                    ac = new (window.AudioContext || window.webkitAudioContext)(); var an = ac.createAnalyser(), data = new Uint8Array(256); an.fftSize = 256; ac.createMediaStreamSource(s).connect(an);
                    meterT = setInterval(function () { an.getByteTimeDomainData(data); var peak = 0; for (var i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i] - 128)); meter.style.width = Math.min(100, peak * 2) + '%'; }, 80);
                } catch (e) {}
                return s;
            }, function () { return null; });
        }
        rec.onclick = function () {
            if (busy) return;
            stopWatching();
            if (cur) { // stop: keep this piece
                var g = cur; cur = null; g.dur = Math.round(performance.now() - t0) / 1000; g.after = ed.getValue(); busy = true; live.hide();
                var done = function () { busy = false; saved = false; segs.push(g); pos = total(); note.textContent = ''; draw(); };
                if (!g.mr) return done();
                g.mr.onstop = function () { var fr = new FileReader(); fr.onload = function () { g.audio = String(fr.result).replace(/^data:video\//, 'data:audio/'); done(); }; fr.readAsDataURL(new Blob(g.chunks, { type: g.mr.mimeType || 'audio/webm' })); };
                g.mr.stop(); return;
            }
            busy = true;
            listen().then(function (s) {
                busy = false;
                var g = { before: ed.getValue(), events: [], chunks: [], audio: null, mr: null };
                if (s) { g.mr = new MediaRecorder(s); g.mr.ondataavailable = function (e) { if (e.data.size) g.chunks.push(e.data); }; g.mr.start(); note.textContent = 'Recording\u2026'; }
                else note.textContent = 'No microphone: recording without sound.';
                t0 = performance.now(); cur = g; shown = ''; noteDocs(); sel(); draw(); ed.focus();
            });
        };
        function sel() { if (!cur || applying) return; var r = ed.getSelectionRange(); push({ k: 's', r: [r.start.row, r.start.column, r.end.row, r.end.column] }); }
        cap.addEventListener('keydown', function (e) { if (e.key === 'Enter' && cur && cap.value.trim()) { push({ k: 'cap', text: cap.value.trim() }); cap.value = ''; } });
        var clock = setInterval(function () { if (cur) time.textContent = fmt((performance.now() - t0) / 1000 + total()); }, 250);
        function unload(e) { if (!saved && segs.length) { e.preventDefault(); e.returnValue = ''; } }
        window.addEventListener('beforeunload', unload);
        cleanups.push(function () {
            clearInterval(clock); clearInterval(meterT); window.removeEventListener('beforeunload', unload); if (preview) preview.close();
            if (cur && cur.mr) cur.mr.stop(); cur = null; if (mic) mic.getTracks().forEach(function (t) { t.stop(); }); if (ac) ac.close();
        });
        draw();
        return function () { // (once the editor is there)
            live = pointer(); cleanups.push(live.remove);
            var moved = 0;
            docs.onMouse = function (e) {
                if (!cur) return;
                live.show(e);
                if (performance.now() - moved >= 30) { moved = performance.now(); push(e); }
            };
            ed.session.on('change', function (d) { if (!applying) push({ k: 'e', d: d }); });
            ed.selection.on('changeCursor', sel); ed.selection.on('changeSelection', sel);
            var lastMove = 0;
            parts.bench.addEventListener('pointermove', function (ev) { // over the code (and its slider and color picker)
                if (!cur || parts.holder.contains(ev.target) || !ed.container.parentNode.contains(ev.target)) return;
                var e = live.from(ev); live.show(e);
                if (performance.now() - lastMove >= 30) { lastMove = performance.now(); push(e); }
            }, true);
            // over the program: a clear cover (the program's own frame would swallow the mouse)
            cover = el('div', { 'class': 'st-cover' }); parts.holder.appendChild(cover);
            function move(ev) {
                if (!cur) return;
                var b = canvasBox(), x = Math.round((ev.clientX - b.x) / b.k), y = Math.round((ev.clientY - b.y) / b.k);
                live.show({ k: 'p', x: x, y: y });
                var e = pen && down ? { k: 'd', x: x, y: y, n: ev.type === 'pointerdown' ? 1 : 0 } : { k: 'p', x: x, y: y };
                if (e.k === 'p' && performance.now() - last < 30) return;
                last = performance.now(); mark(e); paintInk(); push(e);
            }
            cover.addEventListener('pointerdown', function (e) { down = true; move(e); });
            cover.addEventListener('pointermove', move);
            var up = function () { down = false; };
            window.addEventListener('pointerup', up); cleanups.push(function () { window.removeEventListener('pointerup', up); });
            parts.bench.addEventListener('pointerleave', function () { live.hide(); });
        };
    }

    var ready = recording ? recorder() : watching();
    K.bench(null, 'p5', {
        files: { js: startCode }, title: item.name, description: 'Made in Code Lab Learn.',
        lesson: {
            head: head,
            guyHost: guyHost,
            wrap: function (guy) { return guy; },
            changed: function () { if (!applying) changedCb(); },
            checked: function () {},
            editor: function (editor, box, where) {
                if (!where) return K.toast('Reload the page (Ctrl+F5) to get the new Code Lab.', true);
                ed = editor; parts = where;
                parts.bench.style.position = 'relative';
                docs = docsView(function (e) { if (docs.onMouse) docs.onMouse(e); }); cleanups.push(docs.remove);
                ink = el('canvas', { 'class': 'st-ink', width: '400', height: '400' }); parts.holder.appendChild(ink);
                setTimeout(ready, 0);
            },
            actions: function (tools, B) { tools.appendChild(btn('Restart', 'restart', B.run, 'restart')); tools.appendChild(bar); },
            below: function (box) { box.appendChild(below); }
        }
    });
};

// a video that is a file (slides and a voice), not typed in the editor
window.DKStudio.file = function (K, item, head, below, src) {
    var el = K.el; style(K);
    var v = el('video', { src: K.base + 'learn/lessons/' + src, controls: '', playsinline: '', preload: 'metadata', style: 'display:block;width:100%;border-radius:12px;background:#000' });
    var cc = K.btn('CC', '', function () {}), script = K.btn('Transcript', '', function () {}), said = el('div', { 'class': 'st-said' });
    cc.hidden = script.hidden = true;
    K.root.innerHTML = '';
    [head, v, el('div', { 'class': 'st-bar', style: 'margin:10px 0' }, [cc, script, said]), below].forEach(function (n) { K.root.appendChild(n); });
    fetch(K.base + 'learn/lessons/' + item.id + '.cc.json').then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (lines) {
        var tick = words(K, { lines: lines, said: said, cc: cc, script: script, below: below, seek: function (t) { v.currentTime = t; v.play().catch(function () {}); } });
        if (tick) v.ontimeupdate = v.onseeked = function () { tick(v.currentTime); };
    });
};
})();
