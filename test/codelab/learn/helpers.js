// [2026-12-31] Learn's videos and recorder: the number sliders and the color picker, as in Code Lab's
// editor. This is a copy of helpers() in ../codelab.js (change both together).
window.DKLearnHelpers = function (el, ace, editor, box) {
    'use strict';
    function helpers(ace, editor, box, format, fileNow) {
        var Range = ace.require('ace/range').Range;
        var pop = null, own = false;
        function close() { if (pop) { pop.remove(); pop = null; } }
        function put(node, row, col) {
            pop = node;
            box.appendChild(node);
            var c = editor.renderer.textToScreenCoordinates(row, col), b = box.getBoundingClientRect();
            var top = c.pageY - b.top + editor.renderer.lineHeight + 4;
            if (top + node.offsetHeight > box.clientHeight - 4) top = Math.max(4, c.pageY - b.top - node.offsetHeight - 4);
            node.style.left = Math.max(4, Math.min(c.pageX - b.left - 20, box.clientWidth - node.offsetWidth - 4)) + 'px';
            node.style.top = top + 'px';
        }
        function replace(row, a, b, text) {
            own = true;
            editor.getSession().replace(new Range(row, a, row, b), text);
            own = false;
            if (editor.dkDrag) editor.dkDrag(); // ([2026-12-26] the whole number is in: the program follows at once)
            return a + text.length;
        }
        // (just two small arrows over the number: drag them left or right to change it)
        function slider(row, start, text) {
            var v = parseFloat(text), dec = (text.split('.')[1] || '').length, step = Math.pow(10, -dec);
            var end = start + text.length;
            var node = el('div', { 'class': 'cl-scrub', title: 'Drag left or right', 'aria-label': 'Drag left or right to change the number' });
            node.innerHTML = '<svg viewBox="0 0 22 10" width="22" height="10" aria-hidden="true"><path d="M5 1L1 5l4 4M17 1l4 4-4 4M1 5h20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            box.appendChild(node);
            pop = node;
            function place() {
                var c = editor.renderer.textToScreenCoordinates(row, start), b = box.getBoundingClientRect();
                var w = editor.renderer.characterWidth * (end - start);
                node.style.left = (c.pageX - b.left + w / 2 - node.offsetWidth / 2) + 'px';
                node.style.top = Math.max(0, c.pageY - b.top - node.offsetHeight - 1) + 'px';
            }
            place();
            var x0 = 0, v0 = v, dragging = false;
            node.addEventListener('mousedown', function (e) { e.preventDefault(); }); // (the editor keeps the focus)
            node.addEventListener('pointerdown', function (e) {
                e.preventDefault();
                dragging = true; x0 = e.clientX; v0 = v;
                node.classList.add('on');
                try { node.setPointerCapture(e.pointerId); } catch (err) {}
            });
            node.addEventListener('pointermove', function (e) {
                if (!dragging) return;
                // (an integer: 1 for every 2 pixels; a decimal: its last digit, the same)
                var nv = v0 + Math.round((e.clientX - x0) / 2) * step;
                var t = nv.toFixed(dec);
                if (/^-0(\.0*)?$/.test(t)) t = t.slice(1);
                if (Number(t) === v) return;
                v = Number(t);
                end = replace(row, start, end, t);
                place();
            });
            var stop = function () { dragging = false; node.classList.remove('on'); };
            node.addEventListener('pointerup', stop);
            node.addEventListener('pointercancel', stop);
        }
        // [2026-12-19] a color picker for fill(r, g, b), stroke, background, color and tint: click
        // anywhere in the call (hue strip, then the square for how strong and how light); the numbers
        // in the code change as you drag, and so does the program. A 4th number (see-through) gets a slider.
        // (mode: 'call' = the numbers in fill(r, g, b); 'hex' = #f00, #ff0000, #ff000080; 'rgb' = rgb(...) or rgba(...))
        function colorPicker(row, a, b, mode) {
            var line = editor.getSession().getLine(row), amax = 255, hex2 = function (n) { return (n < 16 ? '0' : '') + n.toString(16); };
            var clamp = function (x) { return Math.max(0, Math.min(255, Math.round(x) || 0)); };
            var nums, alpha = null, txt = line.slice(a, b);
            if (mode === 'hex') {
                var hx = txt.slice(1);
                if (hx.length < 6) hx = hx.split('').map(function (c) { return c + c; }).join('');
                nums = [0, 2, 4].map(function (i) { return parseInt(hx.slice(i, i + 2), 16); });
                if (hx.length === 8) alpha = parseInt(hx.slice(6, 8), 16);
            } else if (mode === 'rgb') {
                var pr = txt.slice(txt.indexOf('(') + 1, txt.lastIndexOf(')')).split(',').map(parseFloat);
                nums = pr.slice(0, 3).map(clamp);
                if (pr.length > 3) { alpha = Math.round(Math.max(0, Math.min(1, pr[3])) * 100); amax = 100; }
            } else {
                nums = txt.split(',').map(function (x) { return clamp(parseFloat(x)); });
                if (nums.length > 3) alpha = nums[3];
            }
            var h = 0, sat = 0, val = 0;
            function toHsv(r, g, bl) {
                r /= 255; g /= 255; bl /= 255;
                var mx = Math.max(r, g, bl), mn = Math.min(r, g, bl), d = mx - mn;
                var hh = d === 0 ? 0 : mx === r ? ((g - bl) / d + 6) % 6 : mx === g ? (bl - r) / d + 2 : (r - g) / d + 4;
                return { h: hh * 60, s: mx === 0 ? 0 : d / mx, v: mx };
            }
            function toRgb(hh, ss, vv) {
                var c = vv * ss, x = c * (1 - Math.abs((hh / 60) % 2 - 1)), m = vv - c, p = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.min(5, Math.floor(hh / 60))];
                return p.map(function (t) { return Math.round((t + m) * 255); });
            }
            var hv = toHsv(nums[0], nums[1], nums[2]);
            h = hv.h; sat = hv.s; val = hv.v;
            var W = 200, H = 120;
            var node = el('div', { 'class': 'cl-pop cl-colorpick', role: 'dialog', 'aria-label': 'Pick a color' });
            var sv = el('canvas', { width: String(W), height: String(H), 'class': 'cl-cp-sv' });
            var hue = el('input', { type: 'range', min: '0', max: '359', value: String(Math.round(h)), 'class': 'cl-cp-hue', 'aria-label': 'Color' });
            var chip = el('span', { 'class': 'cl-cp-chip' }), label = el('span', { 'class': 'cl-cp-text' });
            var alp = null;
            node.appendChild(sv); node.appendChild(hue);
            if (alpha !== null) { alp = el('input', { type: 'range', min: '0', max: String(amax), value: String(alpha), 'class': 'cl-cp-alpha', 'aria-label': 'See-through' }); node.appendChild(alp); }
            node.appendChild(el('div', { 'class': 'cl-cp-row' }, [chip, label]));
            var g = sv.getContext('2d');
            function paint() {
                var gh = g.createLinearGradient(0, 0, W, 0);
                gh.addColorStop(0, '#fff'); gh.addColorStop(1, 'rgb(' + toRgb(h, 1, 1).join(',') + ')');
                g.fillStyle = gh; g.fillRect(0, 0, W, H);
                var gv = g.createLinearGradient(0, 0, 0, H);
                gv.addColorStop(0, 'rgba(0,0,0,0)'); gv.addColorStop(1, '#000');
                g.fillStyle = gv; g.fillRect(0, 0, W, H);
                var x = sat * W, y = (1 - val) * H;
                g.beginPath(); g.arc(x, y, 6, 0, 7); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
                g.beginPath(); g.arc(x, y, 7.5, 0, 7); g.lineWidth = 1; g.strokeStyle = '#000'; g.stroke();
            }
            function apply() {
                var rgb = toRgb(h, sat, val), t;
                if (mode === 'hex') t = '#' + rgb.map(hex2).join('') + (alp ? hex2(Number(alp.value)) : '');
                else if (mode === 'rgb') t = alp ? 'rgba(' + rgb.join(', ') + ', ' + Number(alp.value) / 100 + ')' : 'rgb(' + rgb.join(', ') + ')';
                else { if (alp) rgb.push(Number(alp.value)); t = rgb.join(', '); }
                b = replace(row, a, b, t);
                chip.style.background = 'rgb(' + rgb.slice(0, 3).join(',') + ')';
                label.textContent = t;
                paint();
            }
            var drag = false;
            function at(e) {
                var r = sv.getBoundingClientRect();
                sat = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
                val = 1 - Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
                apply();
            }
            sv.addEventListener('mousedown', function (e) { e.preventDefault(); });
            sv.addEventListener('pointerdown', function (e) { e.preventDefault(); drag = true; try { sv.setPointerCapture(e.pointerId); } catch (err) {} at(e); });
            sv.addEventListener('pointermove', function (e) { if (drag) at(e); });
            sv.addEventListener('pointerup', function () { drag = false; });
            sv.addEventListener('pointercancel', function () { drag = false; });
            hue.addEventListener('input', function () { h = Number(hue.value); apply(); });
            if (alp) alp.addEventListener('input', apply);
            chip.style.background = 'rgb(' + nums.slice(0, 3).join(',') + ')';
            label.textContent = txt;
            paint();
            put(node, row, a);
        }
        function picker(kind, row, a, b, now, closed) {
            var M = window.DKMedia;
            if (!M) return;
            var node = el('div', { 'class': 'cl-pop cl-pick', role: 'dialog', 'aria-label': kind === 'img' ? 'Pick a picture' : 'Pick a sound' });
            var choose = function (name) { replace(row, a, b, name + (closed ? '' : '"')); close(); editor.focus(); };
            node.appendChild(el('div', { 'class': 'cl-pick-head', text: kind === 'img' ? 'Pick a picture' : 'Pick a sound (press play to hear it)' }));
            var list = kind === 'img' ? M.images : M.sounds, group = '';
            var grid = null;
            list.forEach(function (x) {
                var g = x.name.split('/')[0];
                if (g !== group) { group = g; node.appendChild(el('div', { 'class': 'cl-pick-group', text: g })); grid = el('div', { 'class': kind === 'img' ? 'cl-pick-grid' : 'cl-pick-list' }); node.appendChild(grid); }
                if (kind === 'img') {
                    var c = M.canvas(x.name), t = el('canvas', { width: '56', height: '56' });
                    var k = Math.min(56 / c.width, 56 / c.height), tg = t.getContext('2d');
                    tg.drawImage(c, (56 - c.width * k) / 2, (56 - c.height * k) / 2, c.width * k, c.height * k);
                    grid.appendChild(el('button', { type: 'button', 'class': 'cl-pick-item' + (x.name === now ? ' on' : ''), title: x.about + ' (' + x.w + ' × ' + x.h + ')', onclick: function () { choose(x.name); } }, [t, el('span', { text: x.label || x.name.split('/')[1] })]));
                } else grid.appendChild(el('div', { 'class': 'cl-pick-snd' + (x.name === now ? ' on' : '') }, [
                    iconBtn('play', 'Play ' + x.about, function () { M.play(x.name); }),
                    el('button', { type: 'button', 'class': 'cl-pick-name', title: x.about, onclick: function () { choose(x.name); } }, [x.name])
                ]));
            });
            put(node, row, a);
        }
        editor.on('click', function () {
            setTimeout(function () {
                close();
                var k = fileNow(), isJs = k === 'js';
                if (!k || editor.getReadOnly()) return;
                var pos = editor.getCursorPosition(), line = editor.getSession().getLine(pos.row);
                if (!editor.getSelection().isEmpty()) return;
                // inside getImage("...") or getSound("...")
                if (isJs && format === 'pjs') {
                    var re = /\b(getImage|getSound)\s*\(\s*(["'])([^"'\n]*)(["']?)/g, m;
                    while ((m = re.exec(line))) {
                        var qa = m.index + m[0].indexOf(m[2]) + 1, qb = qa + m[3].length;
                        if (!/^(media|profile)\//.test(m[3]) && pos.column >= qa && pos.column <= qb) return picker(m[1] === 'getImage' ? 'img' : 'snd', pos.row, qa, qb, m[3], !!m[4]);
                    }
                }
                // on a number (not in a comment or a string: Ace's tokens say)
                var isNum = function (t) { return t && /numeric/.test(t.type) && /^\d*\.?\d+$/.test(t.value) ? t : null; };
                var tok = isNum(editor.getSession().getTokenAt(pos.row, pos.column)) || isNum(editor.getSession().getTokenAt(pos.row, pos.column + 1));
                // a color written as #f00, #ff0000 or rgb(255, 0, 0): in CSS anywhere, in HTML next to color, background, style...,
                // in JavaScript inside quotes (an #id or a link to #section is not a color)
                var tre = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b|rgba?\(\s*\d{1,3}(?:\.\d+)?\s*,\s*\d{1,3}(?:\.\d+)?\s*,\s*\d{1,3}(?:\.\d+)?\s*(?:,\s*(?:0|1|0?\.\d+|1\.0+)\s*)?\)/g, tm;
                while ((tm = tre.exec(line))) {
                    var ta = tm.index, tb = ta + tm[0].length;
                    if (pos.column < ta || pos.column > tb) continue;
                    var hexy = tm[0].charAt(0) === '#', before = line.slice(0, ta);
                    if (hexy && (/\w$/.test(before) || (k === 'js' && !/["'`]$/.test(before)) || (k === 'html' && !/(color|background|style|fill|stroke|border|bgcolor)[^<>]*$/i.test(before)))) continue;
                    return colorPicker(pos.row, ta, tb, hexy ? 'hex' : 'rgb');
                }
                if (!isJs) return;
                // a color: fill(255, 0, 0) and the like, anywhere in the call (numbers too)
                var cre = /\b(fill|stroke|background|color|tint)(\s*\(\s*)(\d{1,3}(?:\.\d+)?\s*,\s*\d{1,3}(?:\.\d+)?\s*,\s*\d{1,3}(?:\.\d+)?(?:\s*,\s*\d{1,3}(?:\.\d+)?)?)(\s*\))/g, cm;
                while ((cm = cre.exec(line))) {
                    var ca = cm.index + cm[1].length + cm[2].length, cb = ca + cm[3].length;
                    if (pos.column >= cm.index && pos.column <= cb + cm[4].length) return colorPicker(pos.row, ca, cb, 'call');
                }
                // ([2026-12-21] fill("#ff0000") and the like: the picker opens from anywhere in the call, not only on the code)
                var hre = /\b(fill|stroke|background|color|tint)(\s*\(\s*["'])(#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4}))(["'])/g, hm;
                while ((hm = hre.exec(line))) {
                    var ha = hm.index + hm[1].length + hm[2].length, hb = ha + hm[3].length;
                    if (pos.column >= hm.index && pos.column <= hb + 1) return colorPicker(pos.row, ha, hb, 'hex');
                }
                // (Learn only: fill, stroke or background with one number or none: click the word for the picker)
                var one = /\b(fill|stroke|background)(\s*\(\s*)(\d{1,3})?(\s*\))/g, om;
                while ((om = one.exec(line))) {
                    var oa = om.index + om[1].length + om[2].length, ob = oa + (om[3] || '').length;
                    if (pos.column < om.index || pos.column > om.index + om[0].length || (om[3] && pos.column >= oa)) continue;
                    var gray = om[3] || null, t3 = gray === null ? '255, 0, 0' : gray + ', ' + gray + ', ' + gray;
                    return colorPicker(pos.row, oa, replace(pos.row, oa, ob, t3), 'call');
                }
                if (!tok) return;
                var start = tok.start, text = tok.value;
                if (line.charAt(start - 1) === '-' && !/[\w)\]]\s*$/.test(line.slice(0, start - 1))) { start--; text = '-' + text; }
                slider(pos.row, start, text);
            }, 0);
        });
        editor.on('change', function () { if (!own) close(); });
        // [2026-12-23] p5 (and ProcessingJS, [2026-12-25]): typing fill( (or stroke, background, color, tint) writes red into it and opens the
        // picker. The numbers are selected, so typing your own takes their place.
        var auto = null;   // { row, a, b } of the numbers just written, while they're still selected
        var closing = -1;  // the line whose ")" and ";" were written that way: typing them steps over them
        function stillAuto() {
            var r = editor.getSelectionRange();
            return auto && r.start.row === auto.row && r.end.row === auto.row && r.start.column === auto.a && r.end.column === auto.b;
        }
        function goTo(row, col) { editor.moveCursorTo(row, col); editor.clearSelection(); close(); }
        editor.commands.on('exec', function (e) {
            if (e.command.name !== 'insertstring') { auto = null; return; }
            var c = e.args;
            if (stillAuto()) {
                // ")" keeps the red; Enter and ";" go to the end of the line; a quote starts a "#..." color; numbers replace
                if (c === ')') { goTo(auto.row, auto.b + (auto.past || 1)); auto = null; e.preventDefault(); return; }
                if (c === ';' || c === '\n') {
                    var whole = editor.getSession().getLine(auto.row);
                    goTo(auto.row, whole.length);
                    if (c === ';' && /;$/.test(whole)) e.preventDefault();
                    auto = null;
                    return;
                }
                // (getImage("...") has its quotes already: typing one does nothing, the name stays selected)
                if (/^["'`]$/.test(c)) { if (auto.past) { e.preventDefault(); return; } editor.getSession().remove(editor.getSelectionRange()); }
            }
            auto = null;
            var pos = editor.getCursorPosition();
            if (pos.row === closing && (c === ')' || c === ';' || c === '"') && editor.selection.isEmpty() && editor.getSession().getLine(pos.row).charAt(pos.column) === c) {
                goTo(pos.row, pos.column + 1);
                e.preventDefault();
            }
        });
        editor.commands.on('afterExec', function (e) {
            if ((format !== 'p5' && format !== 'pjs') || e.command.name !== 'insertstring' || e.args !== '(' || fileNow() !== 'js' || !editor.selection.isEmpty()) return;
            var pos = editor.getCursorPosition(), line = editor.getSession().getLine(pos.row);
            var head = line.slice(0, pos.column), rest = line.slice(pos.column);
            var m = /(^|[^\w$])(fill|stroke|background|color|tint)\($/.exec(head);
            // (only a new, empty call: not one in a comment or a string, and not "function color(")
            if (!m || rest.charAt(0) !== ')' || /function\s+\w+\($/.test(head)) return;
            var tok = editor.getSession().getTokenAt(pos.row, pos.column);
            if (tok && /comment|string|regex/.test(tok.type)) return;
            var text = '255, 0, 0', a = pos.column, b = replace(pos.row, a, a, text);
            // (the ";" too, when the call is the whole line)
            if (rest === ')' && /^\s*[\w$.]*$/.test(head.slice(0, -1))) replace(pos.row, b + 1, b + 1, ';');
            editor.selection.setRange(new Range(pos.row, a, pos.row, b));
            auto = { row: pos.row, a: a, b: b };
            closing = pos.row;
            close();
            colorPicker(pos.row, a, b, 'call');
        });
        // [2026-12-28] ProcessingJS: typing getImage( writes "characters/dash" into it, selected, and opens the pictures
        editor.commands.on('afterExec', function (e) {
            if (format !== 'pjs' || e.command.name !== 'insertstring' || e.args !== '(' || fileNow() !== 'js' || !editor.selection.isEmpty()) return;
            var pos = editor.getCursorPosition(), line = editor.getSession().getLine(pos.row);
            var head = line.slice(0, pos.column), rest = line.slice(pos.column);
            if (!/(^|[^\w$.])getImage\($/.test(head) || rest.charAt(0) !== ')' || /function\s+getImage\($/.test(head)) return;
            var tok = editor.getSession().getTokenAt(pos.row, pos.column);
            if (tok && /comment|string|regex/.test(tok.type)) return;
            var name = 'characters/dash', b = replace(pos.row, pos.column, pos.column, '"' + name + '"');
            // (the ";" too, when the call is the whole line or what a variable is set to)
            if (rest === ')' && /^\s*((var\s+)?[\w$.]+\s*=\s*)?$/.test(head.slice(0, -'getImage('.length))) replace(pos.row, b + 1, b + 1, ';');
            editor.selection.setRange(new Range(pos.row, pos.column + 1, pos.row, b - 1));
            auto = { row: pos.row, a: pos.column + 1, b: b - 1, past: 2 };
            closing = pos.row;
            close();
            picker('img', pos.row, auto.a, auto.b, name, true);
        });
        // [2026-12-25] ProcessingJS: typing "draw=" on its own line finishes it, like Khan Academy
        editor.commands.on('afterExec', function (e) {
            if (format !== 'pjs' || e.command.name !== 'insertstring' || e.args !== '=' || fileNow() !== 'js' || !editor.selection.isEmpty()) return;
            var pos = editor.getCursorPosition(), line = editor.getSession().getLine(pos.row);
            var head = line.slice(0, pos.column);
            if (!/^\s*(var\s+)?draw\s*=$/.test(head) || line.slice(pos.column).trim()) return;
            var tok = editor.getSession().getTokenAt(pos.row, pos.column);
            if (tok && /comment|string|regex/.test(tok.type)) return;
            var sp = /\s=$/.test(head) ? ' ' : '';
            var text = sp + 'function' + (sp ? '() {};' : '(){};');
            replace(pos.row, pos.column, pos.column, text);
            goTo(pos.row, pos.column + text.length - 2);
        });
        editor.on('changeSession', close);
        editor.on('blur', function () { setTimeout(function () { if (pop && !pop.contains(document.activeElement)) close(); }, 150); });
        box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop) { close(); editor.focus(); } });
        document.addEventListener('mousedown', function (e) { if (pop && !pop.contains(e.target) && !editor.container.contains(e.target)) close(); });
    }
    helpers(ace, editor, box, 'p5', function () { return 'js'; });
};

// Error Guy for Learn's videos and recorder: a copy of the checks and of errorGuy() in ../codelab.js
window.DKLearnGuy = function (el) {
    'use strict';
    function btn(text, cls, fn) { return el('button', { type: 'button', 'class': 'cl-btn ' + cls, text: text, onclick: fn }); }
    var HINT = 'https://cdnjs.cloudflare.com/ajax/libs/jshint/2.13.6/jshint.min.js';
    var hintReady = null;
    function loadHint() {
        if (hintReady) return hintReady;
        hintReady = new Promise(function (ok, no) {
            var s = document.createElement('script');
            s.src = HINT;
            s.onload = function () { ok(window.JSHINT); };
            s.onerror = function () { hintReady = null; no(); };
            document.head.appendChild(s);
        });
        return hintReady;
    }
    function flagsOf(src) {
        var out = {}, block = false, lines = String(src || '').split('\n');
        for (var i = 0; i < lines.length; i++) {
            var l = lines[i].trim();
            if (block) { var e = l.indexOf('*/'); if (e < 0) continue; block = false; l = l.slice(e + 2).trim(); }
            if (!l) continue;
            if (l.slice(0, 2) === '/*') { var e2 = l.indexOf('*/', 2); if (e2 < 0) { block = true; continue; } l = l.slice(e2 + 2).trim(); if (!l) continue; }
            var m = /^\/\/\s*(ignore errors|forever loops)\s*$/i.exec(l);
            if (m) { out[/ignore/i.test(m[1]) ? 'ignore' : 'forever'] = true; continue; }
            if (l.slice(0, 2) === '//') continue;
            break;
        }
        return out;
    }
    // the names each runtime has (the runner says, once it has loaded one; kept for next time)
    var NAMES = {};
    function namesOf(fmt) {
        if (!NAMES[fmt]) { try { NAMES[fmt] = JSON.parse(localStorage.getItem('dk-codelab-names-' + fmt)); } catch (e) {} }
        return Array.isArray(NAMES[fmt]) ? NAMES[fmt] : null;
    }
    function setNames(fmt, list) {
        if (!Array.isArray(list)) return;
        list = list.filter(function (n) { return typeof n === 'string' && /^[A-Za-z_$][\w$]*$/.test(n); }).slice(0, 3000); // (_ too: _clearLogs)
        NAMES[fmt] = list;
        try { localStorage.setItem('dk-codelab-names-' + fmt, JSON.stringify(list)); } catch (e) {}
    }
    var EVENT_NAMES = {
        pjs: ['draw', 'mouseClicked', 'mousePressed', 'mouseReleased', 'mouseMoved', 'mouseDragged', 'mouseOver', 'mouseOut', 'mouseScrolled', 'keyPressed', 'keyReleased', 'keyTyped'],
        p5: ['preload', 'setup', 'draw', 'mousePressed', 'mouseReleased', 'mouseClicked', 'mouseMoved', 'mouseDragged', 'mouseWheel', 'doubleClicked', 'keyPressed', 'keyReleased', 'keyTyped', 'touchStarted', 'touchMoved', 'touchEnded', 'windowResized'],
        html: []
    };
    // (for "Did you mean ...?": names JSHint knows by itself)
    var STANDARD = ['Math', 'Number', 'String', 'Array', 'Object', 'JSON', 'Date', 'parseInt', 'parseFloat', 'isNaN', 'Infinity', 'NaN', 'undefined', 'console', 'Boolean', 'RegExp', 'Error', 'Map', 'Set', 'Promise'];
    var BROWSER = ['document', 'window', 'alert', 'prompt', 'confirm', 'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'localStorage', 'Program', 'navigator', 'location', 'Image', 'Audio', 'performance', 'addEventListener', 'getComputedStyle', 'innerWidth', 'innerHeight'];
    // (browser names a web page has that JSHint doesn't know: sound, mostly)
    var PAGE_NAMES = ['AudioContext', 'webkitAudioContext', 'OfflineAudioContext', 'SpeechSynthesisUtterance', 'speechSynthesis'];
    // (JSHint's warnings that aren't mistakes in a program like these)
    var QUIET = ['W069', 'W083', 'W040', 'W089', 'W061', 'W079', 'W014', 'W082', 'W093', 'W086', 'W018', 'W004']; // ([2026-12-18] W004: a var again: harmless, and Khan Academy says nothing)
    function dist(a, b) {
        var m = a.length, n = b.length, d = [], i, j;
        for (i = 0; i <= m; i++) d[i] = [i];
        for (j = 0; j <= n; j++) d[0][j] = j;
        for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        return d[m][n];
    }
    function suggest(name, names) {
        var low = name.toLowerCase(), best = null, bd = name.length > 4 ? 3 : 2;
        for (var i = 0; i < names.length; i++) {
            if (names[i] === name) continue;
            if (names[i].toLowerCase() === low) return names[i];
            var dd = dist(name, names[i]);
            if (dd < bd) { bd = dd; best = names[i]; }
        }
        return best;
    }
    function friendly(e, names) {
        switch (e.code) {
            case 'W033': return 'I think you forgot a semicolon (;) at the end of this line.';
            case 'W117':
                var s = suggest(String(e.a), names);
                return '\u201C' + e.a + '\u201D isn\u2019t defined. ' + (s ? 'Did you mean \u201C' + s + '\u201D?' : 'Is it spelled right? If it\u2019s your own variable, make it with var first.');
            case 'E011': return '\u201C' + e.a + '\u201D is made twice with let or const. Use var, or leave the second let out.';
            case 'W004': return '\u201C' + e.a + '\u201D is already defined above. Leave out the var the second time.';
            case 'W030': return 'This line doesn\u2019t do anything. Did you forget ( ) to call a function, or = to set a variable?';
            case 'W032': return 'There\u2019s an extra semicolon here.';
            case 'E019': return 'This ' + e.a + ' never gets closed.';
            case 'E020': return 'I expected a ' + e.a + ' to close the ' + e.b + ' from line ' + e.c + ', but found ' + e.d + '.';
            case 'W116': return 'I expected ' + e.a + ' here, not ' + e.b + '.';
            case 'E030': return 'I expected something here, like a number or a name, but found ' + e.a + '.';
            case 'W027': return 'This line never runs: it comes after ' + e.a + '.';
            default: return String(e.reason || 'Something\u2019s wrong here.');
        }
    }
    // (libs: an HTML program loads scripts from jsDelivr or GitHub, whose names Error Guy can't
    // know, so he doesn't say a name isn't defined)
    function lintJs(code, fmt, file, libs) {
        var names = fmt === 'html' ? [] : namesOf(fmt);
        var opts = { esversion: 11, undef: !!names && !libs, browser: fmt === 'html', devel: true, laxbreak: true, loopfunc: true, sub: true, evil: true, maxerr: 200 };
        QUIET.forEach(function (c) { opts['-' + c] = true; });
        var predef = {};
        // ([2026-12-17] localStorage and sessionStorage: every program has its own, see program-store.js)
        (names || []).concat(EVENT_NAMES[fmt] || [], fmt === 'html' ? [] : ['drawingContext'], ['localStorage', 'sessionStorage', 'Program'], fmt === 'html' ? PAGE_NAMES : []).forEach(function (n) { predef[n] = true; });
        try { window.JSHINT(code, opts, predef); } catch (e) { return []; }
        var data = window.JSHINT.data() || {};
        var mine = (data.globals || []).concat((data.functions || []).map(function (f) { return f.name; }));
        var all = Object.keys(predef).concat(mine, fmt === 'html' ? BROWSER : [], STANDARD);
        // ([2026-12-17] a loop's var again, as in two for (var i = 0; ...) loops: fine, it's the
        // same variable (and Khan Academy allows it), so not said)
        var src = code.split('\n');
        var loopVar = function (e) {
            if (e.code !== 'W004') return false;
            var ln = src[e.line - 1] || '';
            return new RegExp('\\bfor\\s*\\(\\s*var\\s+' + String(e.a).replace(/[$]/g, '\\$&') + '\\b').test(ln);
        };
        // ([2026-12-19] a var written twice is never said: not by its code, and not by its words either)
        return (window.JSHINT.errors || []).filter(function (e) { return e && !loopVar(e) && e.code !== 'W004' && !/is already defined/.test(String(e.reason || '')); }).map(function (e) { return { file: file, line: e.line, col: e.character, text: friendly(e, all), code: e.code }; });
    }
    // Error Guy himself, at the bottom of the editor
    var GUY_SVG = '<svg viewBox="0 0 64 64" width="58" height="58" aria-hidden="true">' +
        '<path d="M27 14 L31 2 L34 10 L40 1 L39 15 Z" fill="#ffd166"/>' +
        '<circle cx="32" cy="38" r="24" fill="#fd3a40"/>' +
        '<ellipse cx="32" cy="46" rx="20" ry="13" fill="#e0262c" opacity=".45"/>' +
        '<ellipse cx="23" cy="34" rx="7.5" ry="8.5" fill="#fff"/><ellipse cx="41" cy="34" rx="7.5" ry="8.5" fill="#fff"/>' +
        '<circle cx="25" cy="36" r="3.6" fill="#1b1b2f"/><circle cx="43" cy="36" r="3.6" fill="#1b1b2f"/>' +
        '<path d="M15 25 L27 21 M49 25 L37 21" stroke="#1b1b2f" stroke-width="3.2" stroke-linecap="round"/>' +
        '<ellipse cx="32" cy="51" rx="5" ry="4.2" fill="#1b1b2f"/></svg>';
    var FILE_LABEL = { js: 'script.js', css: 'style.css', html: 'index.html' };
    // [2026-12-19] Error Guy lives in the column beside the program now (above the messages), not on top of the code: host is that
    // column and before the box he goes in front of; fix(kind, problem, list) does a fix when he offers one (the missing ;)
    function errorGuy(host, fmt, jump, room, before, fix) {
        var face = el('div', { 'class': 'cl-guy-face' });
        face.innerHTML = GUY_SVG;
        var say = el('div', { 'class': 'cl-guy-say' });
        var box = el('div', { 'class': 'cl-guy', role: 'alert' }, [face, say]);
        box.hidden = true;
        host.insertBefore(box, before || null);
        return {
            show: function (list) {
                var pr = list[0];
                say.innerHTML = '';
                say.appendChild(el('b', { text: 'Error Guy' }));
                say.appendChild(el('p', { text: (pr.line ? (fmt === 'html' ? FILE_LABEL[pr.file] + ', line ' : 'Line ') + pr.line + ': ' : '') + pr.text }));
                var row = el('div', { 'class': 'cl-row' });
                if (pr.line) row.appendChild(btn('Show me', 'small', function () { jump(pr); }));
                if (fix && pr.code === 'W033' && pr.line) {
                    var semis = list.filter(function (x) { return x.code === 'W033' && x.line; });
                    row.appendChild(btn(semis.length > 1 ? 'Add the ; (' + semis.length + ')' : 'Add the ;', 'small', function () { fix('semi', pr, semis); }));
                }
                if (list.length > 1) row.appendChild(el('span', { 'class': 'cl-note', text: (list.length - 1) + ' more after this one' }));
                say.appendChild(row);
                box.hidden = false;
                if (room) room(box.offsetHeight, pr);
            },
            hide: function () { box.hidden = true; if (room) room(0); },
            shown: function () { return !box.hidden; }
        };
    }

    return {
        names: function (list) { setNames('p5', list); },
        check: function (code) { return loadHint().then(function () { return flagsOf(code).ignore ? [] : lintJs(code, 'p5', 'js'); }, function () { return []; }); },
        make: function (host, before, jump) { return errorGuy(host, 'p5', jump, null, before); }
    };
};
