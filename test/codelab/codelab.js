// [2026-12-16] DK CODE LAB (/codelab): write programs in the browser (ProcessingJS, p5.js,
// or HTML with CSS and JS), share them, vote, spin off and comment. The scores server keeps
// them (/api/lab/..., scores-lab.js in Dash-Parkour), and decides everything: who owns what,
// one vote each, the limits, the filter. This page only shows what it says.
//
// The programs themselves never run on this page: runner.html runs them, in an
// <iframe sandbox="allow-scripts"> (an origin of its own, matching nothing: no D&K key, no
// cookies, nothing of this page's). A new frame for every run. Messages from it count only if
// they come from that frame's window and carry that run's nonce.
//
// Pages (?...):  (none) the lists   ?p=ID a program   ?new=pjs|p5|html a new one
//   ?contests=1, ?contest=ID   ?notes=1 your notifications
// [2026-12-17] The profile pages (/profile/NAME: profile/index.html and the site's 404.html)
// run this script too: profilePage.
(function () {
    'use strict';
    var S = window.DKScores;
    // [2026-12-28] friends are the Account page's: no friend request or game invite pop-ups on Code Lab's pages
    window.DKNoFriendNotes = true;
    var UPLOADS = false; // ([2026-12-21] zips kept on our own server: switched off, games stay on their makers' GitHub Pages. The server has to have it on too: DK_LAB_UPLOADS=1)
    var root = document.getElementById('cl');
    var page = document.querySelector('.cl-page');
    var ACE; // (the editor: Code Lab's own copy, set below once SITE is known)
    var FMT = { pjs: 'ProcessingJS', p5: 'p5.js', html: 'HTML', py: 'Python', lua: 'Lua', cpp: 'C++', cs: 'C#', godot: 'Godot', unity: 'Unity' };
    // [2026-12-24] Godot and Unity: the web export, uploaded as a .zip (no code to edit here)
    var EMBED = { godot: 1, unity: 1 };
    // the languages that print text and take no live edits: one file, a Restart to run it
    var SINGLE = { py: 1, lua: 1, cpp: 1, cs: 1, godot: 1, unity: 1 };
    // (Lua and C# run in runner-text.html)
    var TEXTRUN = { lua: 1, cpp: 1, cs: 1 };
    var FILES = { pjs: ['js'], p5: ['js'], html: ['html', 'css', 'js'], py: ['py'], lua: ['lua'], cpp: ['cpp'], cs: ['cs'], godot: ['web'], unity: ['web'] };
    var FILE_NAMES = { html: 'index.html', css: 'style.css', js: 'script.js', py: 'main.py', lua: 'main.lua', cpp: 'main.cpp', cs: 'Program.cs', web: 'game' };
    var MAX = 1024 * 1024;
    var wantUpload = ''; // (a Godot or Unity program just published: ask for its .zip)
    var config = { reasons: {}, titleMax: 80, descMax: 2000, commentMax: 1000 };
    var leave = null; // (the open program: what to do before leaving it)
    var hasUnsaved = null; // (the open program: true while there are changes not saved yet, for the links out of Code Lab)
    var onWho = null; // (the open program: signed in or out meanwhile)
    // where Code Lab is (this script's folder) and the site's top: the profile pages run this
    // script too, from another folder
    var CL = String((document.currentScript && document.currentScript.src) || location.href).replace(/[?#].*$/, '').replace(/[^\/]*$/, '');
    var SITE = CL.replace(/codelab\/$/, '');
    // [2027-01-02] Ace and JSHint are kept on this site (codelab/lib/, the main site's copy for /test too), so Code Lab's pages
    // run no scripts from other sites: any script here could read the sign-in key
    var LIB = SITE.replace(/test\/$/, '') + 'codelab/lib/';
    ACE = LIB + 'ace/';
    // [2026-12-21] Code Lab's own tab icon on every page that runs this script, unless the page already picked one
    try { if (!document.querySelector('link[rel~="icon"]')) { var iconLink = document.createElement('link'); iconLink.rel = 'icon'; iconLink.type = 'image/svg+xml'; iconLink.href = CL + 'icon.svg'; document.head.appendChild(iconLink); } } catch (e) {}
    // [2026-12-19] addresses without a ?: /codelab/program/ID, /codelab/contest/ID and /codelab/subpage/NAME (the site's 404 page
    // loads this script for them, as for /profile/NAME). The old ?p=ID and ?contest=ID still work and turn into these.
    var PATH_RX = /\/codelab\/(program|contest|subpage)\/([^\/?#]+)\/?$/;
    var CONTRIB_RX = /\/codelab\/contributors\/?$/, FAQ_RX = /\/codelab\/faq\/?$/;
    // [2027-01-01] Learn's own page (learn/index.html: the opening page and a language's map) runs this script too, only for the header
    var LEARN_RX = /\/codelab\/learn\/(index\.html)?$/;
    function onLab() { var p = location.pathname; return new URL(CL).pathname === p || PATH_RX.test(p) || CONTRIB_RX.test(p) || FAQ_RX.test(p); }
    // the address's questions, with the path's program, contest or subpage as ?p=, ?contest= and ?sub=
    function qs() {
        var q = new URLSearchParams(location.search), m = PATH_RX.exec(location.pathname);
        if (CONTRIB_RX.test(location.pathname)) q.set('contributors', '1');
        if (FAQ_RX.test(location.pathname)) q.set('faq', '1');
        if (m) { var v = decodeURIComponent(m[2]); if (m[1] === 'program') q.set('p', v); else if (m[1] === 'contest') q.set('contest', v); else q.set('sub', v); }
        return q;
    }
    // "?p=ID&spinoff=1" -> "program/ID?spinoff=1", "?contest=ID" -> "contest/ID"; anything else as it is
    function pretty(q) {
        if (typeof q !== 'string' || q.charAt(0) !== '?') return q;
        if (q === '?contributors=1') return 'contributors';
        if (q === '?faq=1') return 'faq';
        // (a # part, as in ?p=ID#updates, is kept as it is: it isn't part of the id)
        var hi = q.indexOf('#'), hash = hi >= 0 ? q.slice(hi) : '';
        if (hi >= 0) q = q.slice(0, hi);
        var u = new URLSearchParams(q.slice(1)), key = u.get('p') ? 'p' : u.get('contest') ? 'contest' : '';
        if (!key) return q + hash;
        var id = u.get(key); u.delete(key);
        var rest = u.toString();
        return (key === 'p' ? 'program/' : 'contest/') + encodeURIComponent(id) + (rest ? '?' + rest : '') + hash;
    }
    function profileUrl(name) { return SITE + 'profile/' + encodeURIComponent(name); }

    // ---- small things ----
    function el(tag, attrs, kids) {
        var e = document.createElement(tag);
        if (attrs) Object.keys(attrs).forEach(function (k) {
            var v = attrs[k];
            if (v == null || v === false) return;
            if (k === 'text') e.textContent = v;
            else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
            else e.setAttribute(k, v === true ? '' : v);
        });
        (kids || []).forEach(function (k) { if (k != null && k !== false) e.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); });
        return e;
    }
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    // [2026-12-17] icons: lines drawn in SVG, in the text's colour (no emoji: they look different
    // on every device). Paths after Lucide (ISC license).
    var ICONS = {
        gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
        full: '<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/>',
        open: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
        trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
        flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
        gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
        award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
        up: '<path d="m18 15-6-6-6 6"/>',
        down: '<path d="m6 9 6 6 6-6"/>',
        chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
        more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
        restart: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
        copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
        back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
        arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
        bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
        moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
        fork: '<circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9M12 12v3"/>',
        save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
        check: '<path d="M20 6 9 17l-5-5"/>',
        user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
        news: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2M18 14h-8M15 18h-5M10 6h8v4h-8z"/>',
        upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
        pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
        pin: '<path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
        flask: '<path d="M9 3h6M10 3v6L4.5 19a1.500 1.500 0 0 0 1.300 2h12.400a1.500 1.500 0 0 0 1.300-2L14 9V3M7.500 15h9"/>',
        shield: '<path d="M12 22s8-3.500 8-10V5l-8-3-8 3v7c0 6.500 8 10 8 10z"/>',
        logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
        play: '<path d="M6 3l14 9-14 9V3z"/>',
        search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
        eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
        hide: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.4 10.4 0 0 1 12 5c7 0 10 7 10 7a13.2 13.2 0 0 1-1.67 2.68M6.61 6.61A13.5 13.5 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.39-1.61M2 2l20 20"/>'
    };
    function svg(name) {
        var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        s.setAttribute('viewBox', '0 0 24 24');
        s.setAttribute('class', 'cl-svg');
        s.setAttribute('aria-hidden', 'true');
        s.setAttribute('focusable', 'false');
        s.innerHTML = ICONS[name] || '';
        return s;
    }
    function btn(label, cls, fn, icon) { return el('button', { type: 'button', 'class': 'cl-btn ' + (cls || ''), onclick: fn }, [icon ? svg(icon) : null, label]); }
    // a button that's only an icon (its name for screen readers and on hover)
    function iconBtn(icon, label, fn, cls) { return el('button', { type: 'button', 'class': 'cl-icon ' + (cls || ''), title: label, 'aria-label': label, onclick: fn }, [svg(icon)]); }
    function ago(t) {
        var s = Math.max(0, (Date.now() - t) / 1000);
        if (s < 60) return 'just now';
        var m = s / 60, h = m / 60, d = h / 24;
        if (m < 60) return Math.floor(m) + ' min ago';
        if (h < 24) return Math.floor(h) + ' h ago';
        if (d < 30) return Math.floor(d) + (Math.floor(d) === 1 ? ' day ago' : ' days ago');
        return new Date(t).toLocaleDateString();
    }
    function errText(e) { return (e && e.error) || 'Something went wrong.'; }
    var toastTimer = null;
    function toast(text, bad) {
        var old = document.querySelector('.cl-toast');
        if (old) old.remove();
        var t = el('div', { 'class': 'cl-toast' + (bad ? ' bad' : ''), role: 'status', text: text });
        document.body.appendChild(t);
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { t.remove(); }, bad ? 6000 : 3500);
    }
    // a box over the page: build(box, close) fills it
    function dialog(title, build) {
        var back = el('div', { 'class': 'cl-back' });
        var box = el('div', { 'class': 'cl-box', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, [el('h2', { text: title })]);
        back.appendChild(box);
        var close = function () { back.remove(); document.removeEventListener('keydown', escKey); };
        var escKey = function (e) { if (e.key === 'Escape') close(); };
        document.addEventListener('keydown', escKey);
        back.addEventListener('mousedown', function (e) { if (e.target === back) close(); });
        build(box, close);
        document.body.appendChild(back);
        var f = box.querySelector('input, textarea, select, button');
        if (f) f.focus();
        // [2026-12-24] every box has an X in its corner (added after the focus, so it isn't what gets it)
        box.appendChild(el('button', { type: 'button', 'class': 'cl-close', 'aria-label': 'Close', title: 'Close', text: '\u00D7', onclick: close }));
        return close;
    }
    // a small menu under a button: build(menu, close) fills it; a click outside closes it
    var menuOpen = null;
    function popMenu(anchor, build, cls) {
        if (menuOpen) { var was = menuOpen.anchor; menuOpen.close(); if (was === anchor) return; }
        var m = el('div', { 'class': 'cl-menu ' + (cls || ''), role: 'menu' });
        var close = function () { m.remove(); document.removeEventListener('mousedown', out, true); document.removeEventListener('keydown', escKey); menuOpen = null; };
        var out = function (e) { if (!m.contains(e.target) && !anchor.contains(e.target)) close(); };
        var escKey = function (e) { if (e.key === 'Escape') close(); };
        build(m, close);
        document.body.appendChild(m);
        var r = anchor.getBoundingClientRect(), w = m.offsetWidth;
        m.style.top = (r.bottom + window.scrollY + 6) + 'px';
        m.style.left = Math.max(8, Math.min(r.right + window.scrollX - w, window.scrollX + document.documentElement.clientWidth - w - 8)) + 'px';
        document.addEventListener('mousedown', out, true);
        document.addEventListener('keydown', escKey);
        menuOpen = { anchor: anchor, close: close };
        return close;
    }
    // [2026-12-20] leaving Code Lab for another page while editing (the home page, a profile, the site's header) and
    // there are changes not saved yet: ask first, the same as leaving a program for another Code Lab page
    // (once the person said yes here, the browser doesn't ask again as the page goes)
    var skipUnload = false;
    function askLeave() {
        if (!(hasUnsaved && hasUnsaved())) return true;
        if (!confirm('Leave without saving your changes?')) return false;
        skipUnload = true;
        setTimeout(function () { skipUnload = false; }, 2000);
        return true;
    }
    window.addEventListener('beforeunload', function (e) { if (!skipUnload && hasUnsaved && hasUnsaved()) { e.preventDefault(); e.returnValue = ''; } });
    function menuItem(label, fn, cls, icon) { return el('button', { type: 'button', role: 'menuitem', 'class': 'cl-mi ' + (cls || ''), onclick: fn }, [icon ? svg(icon) : null, label]); }
    function menuLink(label, href, icon, extra) { return el('a', { role: 'menuitem', 'class': 'cl-mi', href: href, onclick: function (e) { if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0 && !askLeave()) e.preventDefault(); } }, [icon ? svg(icon) : null, label, extra || null]); }
    function signedIn() { return !!(S && S.player); }
    function needSignIn(why) {
        if (signedIn()) return false;
        toast(why || 'Sign in first.');
        if (S && S.openNameBox) S.openNameBox({ note: why });
        return true;
    }
    // ---- [2026-12-17] the theme, dark or light: the page's <head> sets it before anything
    // shows (from localStorage dk-codelab-theme); the sun / moon in the header switches it ----
    function themeNow() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
    function setTheme(t) {
        document.documentElement.setAttribute('data-theme', t);
        try { localStorage.setItem('dk-codelab-theme', t); } catch (e) {}
        var m = document.querySelector('meta[name="theme-color"]');
        if (m) m.setAttribute('content', t === 'light' ? '#ffffff' : '#0d1017');
        window.dispatchEvent(new CustomEvent('cl-theme', { detail: t }));
    }
    // wrap long lines in the editor (a setting kept on this device; off until chosen)
    // [2026-12-19] Enter at the end of a finished line (a call like ellipse(200, 200, 50, 50) or a var, with nothing after it) puts the ;
    // there first. Not after a { or , or an operator, not on if / for / while / function / else lines, and not in an HTML or CSS file.
    function semiPref() { try { return localStorage.getItem('dk-codelab-semi') !== '0'; } catch (e) { return true; } }
    function semiOnEnter(ed, fmt) {
        ed.commands.on('exec', function (e) {
            if (e.command.name !== 'insertstring' || e.args !== '\n' || !semiPref()) return;
            var s = ed.getSession(), c = ed.getCursorPosition(), mode = s.getMode && s.getMode().$id;
            if (mode && !/javascript/.test(mode)) return;
            if (!ed.selection.isEmpty()) return;
            var ln = s.getLine(c.row);
            if (c.column !== ln.length) return;
            // (the code on the line, without a // comment after it; open brackets and quotes counted on the way)
            var depth = 0, q = '', esc = false, i, ch, cut = ln.length;
            for (i = 0; i < ln.length; i++) {
                ch = ln.charAt(i);
                if (q) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === q) q = ''; continue; }
                if (ch === '"' || ch === "'" || ch === '`') q = ch;
                else if (ch === '/' && ln.charAt(i + 1) === '/') { cut = i; break; }
                else if ('([{'.indexOf(ch) >= 0) depth++;
                else if (')]}'.indexOf(ch) >= 0) depth--;
            }
            if (q || depth !== 0) return;
            var t = ln.slice(0, cut).replace(/\s+$/, '');
            if (!t || /^\s*(\/\/|\/\*|\*|if\b|else\b|for\b|while\b|do\b|function\b|switch\b|case\b|default\b|try\b|catch\b|finally\b|class\b|import\b|export\b|@)/.test(t) || /\b(else|do)$/.test(t) || /\*\/$/.test(t)) return;
            // (x++ and x-- are finished; a } is, when it closes an object or function that's being kept or given back)
            if (/\}$/.test(t)) { if (!/^\s*(var\b|let\b|const\b|return\b|[\w$.\[\]]+\s*=(?!=))/.test(t)) return; }
            else if (!/(\+\+|--)$/.test(t) && /[;{,:(\[+\-*\/=&|?<>!.\\]$/.test(t)) return;
            if (/^\s*\}/.test(t) && !/[)\]]$/.test(t)) return;
            // (the line before ends in an open bracket, as in a chain or a call that goes on: leave it)
            var prev = c.row > 0 ? s.getLine(c.row - 1).replace(/\/\/.*$/, '').replace(/\s+$/, '') : '';
            if (/[,(\[+\-*\/=&|?:.]$/.test(prev) && !/(\+\+|--)$/.test(prev)) return;
            s.insert({ row: c.row, column: t.length }, ';');
        });
    }
    function indentPref() { try { return localStorage.getItem('dk-codelab-indent') === '4' ? 4 : 2; } catch (e) { return 2; } }
    function wrapPref() { try { return localStorage.getItem('dk-codelab-wrap') === '1'; } catch (e) { return false; } }
    function aceTheme() { return themeNow() === 'light' ? 'ace/theme/textmate' : 'ace/theme/tomorrow_night'; }

    // ---- [2026-12-17] Code Lab's own header (it's a site of its own, not the studio's pages):
    // Code Lab, Browse and Contests; New program, the theme, notifications and your name; and
    // one button back to Digits & Kineto, at the far right. And a small foot. ----
    var topBox = document.getElementById('cl-top'), footBox = document.getElementById('cl-foot');
    var noteCount = 0, navOn = LEARN_RX.test(location.pathname) ? 'learn' : '';
    function labLink(q, kids, attrs) {
        var a = el('a', Object.assign({ href: CL + pretty(q), onclick: function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey || !onLab()) return; e.preventDefault(); go(q); } }, attrs || {}), kids);
        return a;
    }
    function meNow() { return config.me || (S && S.player ? { name: S.player.name } : null); }
    function drawTop() {
        if (!topBox) return;
        topBox.className = 'cl-top';
        topBox.innerHTML = '';
        var right = el('div', { 'class': 'cl-top-r' });
        right.appendChild(el('button', { type: 'button', 'class': 'cl-btn go cl-new-btn', 'aria-label': 'New program', title: 'New program', onclick: newProgram }, [svg('plus'), el('span', { 'class': 'lbl', text: 'New program' })]));
        var light = themeNow() === 'light';
        right.appendChild(iconBtn(light ? 'moon' : 'sun', light ? 'Switch to dark mode' : 'Switch to light mode', function () { setTheme(light ? 'dark' : 'light'); drawTop(); }));
        var me = signedIn() ? meNow() : null;
        if (me) {
            var count = noteCount + todos.length, n = count > 99 ? '99+' : String(count);
            // ([2026-12-17] a dropdown, not a page of its own)
            var bell = el('button', { type: 'button', 'class': 'cl-icon', title: 'Notifications', 'aria-haspopup': 'true', 'aria-label': count ? n + ' new notifications' : 'Notifications', onclick: function () { notesMenu(bell); } }, [svg('bell'), count ? el('span', { 'class': 'cl-badge', text: n }) : null]);
            right.appendChild(bell);
            var meBtn = el('button', { type: 'button', 'class': 'cl-me', 'aria-haspopup': 'true', title: me.name, onclick: function () {
                popMenu(meBtn, function (m, close) {
                    m.appendChild(el('div', { 'class': 'cl-mhead' }, [avatar(me, 34), el('div', {}, [el('div', { text: me.name, style: 'font-weight:800;overflow:hidden;text-overflow:ellipsis' }), el('div', { 'class': 'u', text: 'Signed in' })])]));
                    m.appendChild(el('hr'));
                    m.appendChild(menuLink('Profile', profileUrl(me.name), 'user'));
                    m.appendChild(menuLink('My subpage', profileUrl(me.name) + '#sub', 'news'));
                    // [2026-12-28] helpers, Digits and Kineto only (the pages check the account again themselves)
                    if (staffNow()) {
                        if (!/\/test\/$/.test(SITE)) m.appendChild(menuLink('Test site', SITE + 'test/', 'flask'));
                        else m.appendChild(menuLink('Main site', SITE.replace(/test\/$/, ''), 'flask'));
                        m.appendChild(menuLink('Admin', SITE + 'admin/', 'shield'));
                    }
                    m.appendChild(el('button', { type: 'button', role: 'menuitem', 'class': 'cl-mi', onclick: function () { close(); var b = topBox.querySelector('.cl-icon[aria-haspopup]'); if (b) notesMenu(b); } }, [svg('bell'), 'Notifications', noteCount ? el('b', { text: n }) : null]));
                    m.appendChild(el('hr'));
                    m.appendChild(menuItem('Sign out', function () { close(); if (S.signOut) S.signOut(); else if (S.openNameBox) S.openNameBox(); }, '', 'logout'));
                });
            } }, [avatar(me, 28), el('span', { 'class': 'nmx', text: me.name }), svg('down')]);
            right.appendChild(meBtn);
        } else right.appendChild(btn('Sign in', '', function () { if (S && S.openNameBox) S.openNameBox(); }));
        right.appendChild(el('a', { 'class': 'cl-home', href: SITE, title: 'Digits & Kineto', 'aria-label': 'Digits & Kineto home page', onclick: function (e) { if (!e.ctrlKey && !e.metaKey && !e.shiftKey && e.button === 0 && !askLeave()) e.preventDefault(); } }, [el('img', { src: SITE + 'logo.svg', alt: '', width: '24', height: '24' })]));
        // (on the site's profile and 404 pages, which use Code Lab's links and header: the same question before leaving with changes not saved)
        if (!topBox.getAttribute('data-cl-links')) {
            topBox.setAttribute('data-cl-links', '1');
            document.addEventListener('click', function (e) {
                if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
                var a = e.target && e.target.closest && e.target.closest('a[href]');
                if (!a || a.target || a.hasAttribute('download') || a.getAttribute('role') === 'menuitem' || a.classList.contains('cl-link')) return; // (a cl-link goes through go())
                var u = new URL(a.href, location.href);
                // only a link out of the page asks (never a click on a button or in the editor)
                if (u.origin === location.origin && !onLab() && (u.pathname === new URL(SITE).pathname || u.pathname.indexOf(new URL(SITE).pathname + 'profile/') === 0) && !askLeave()) e.preventDefault();
            });
        }
        topBox.appendChild(el('div', { 'class': 'cl-top-in' }, [
            labLink('', [el('span', { 'class': 'mark' }, [svg('code')]), 'Code Lab'], { 'class': 'cl-brand', 'aria-label': 'Code Lab: browse programs' }),
            el('nav', { 'class': 'cl-nav', 'aria-label': 'Code Lab' }, [
                labLink('', ['Browse'], { 'class': navOn === 'browse' ? 'on' : null, 'aria-current': navOn === 'browse' ? 'page' : null }),
                labLink('?contests=1', ['Contests'], { 'class': navOn === 'contests' ? 'on' : null, 'aria-current': navOn === 'contests' ? 'page' : null }),
                // [2027-01-01] Learn third, after Browse and Contests (a page of its own, learn/; its lessons are Code Lab's ?learn=ID)
                el('a', { href: CL + 'learn/', 'class': navOn === 'learn' ? 'on' : null, 'aria-current': navOn === 'learn' ? 'page' : null }, ['Learn', el('sup', { 'class': 'cl-newtag', text: 'NEW' })]),
                labLink('?docs=1', ['Docs'], { 'class': navOn === 'docs' ? 'on' : null, 'aria-current': navOn === 'docs' ? 'page' : null }), labLink('?contributors=1', ['Contributors'], { 'class': navOn === 'contributors' ? 'on' : null, 'aria-current': navOn === 'contributors' ? 'page' : null }),
                labLink('?faq=1', ['FAQ'], { 'class': navOn === 'faq' ? 'on' : null, 'aria-current': navOn === 'faq' ? 'page' : null })
            ]),
            right
        ]));
    }
    function markNav(k) { if (navOn !== k) { navOn = k; drawTop(); } }
    function drawFoot() {
        if (!footBox) return;
        footBox.className = 'cl-foot';
        footBox.innerHTML = '';
        footBox.appendChild(el('div', { 'class': 'cl-foot-in' }, [
            el('span', { text: 'Code Lab' }),
            labLink('?contributors=1', ['Contributors']), labLink('?faq=1', ['FAQ']), el('a', { href: '#', text: 'Guidelines', onclick: function (e) { e.preventDefault(); dialog('Guidelines', function (b, c) { guidelines(b); b.appendChild(el('div', { 'class': 'cl-row' }, [btn('OK', 'go', c)])); }); } }),
            el('a', { href: 'https://opensource.org/licenses/MIT', target: '_blank', rel: 'noopener', text: 'Programs are under the MIT license' })
        ]));
    }
    // [2026-12-26] staff: the tasks waiting on the admin page show in the notifications, each until
    // someone deals with it (asked for fresh, so one done by anyone is just gone)
    var todos = [];
    // ([2026-12-28] friend requests aren't Code Lab's: they show and count on the site's own pages, not here)
    function loadTodos() {
        var role = signedIn() && ((S.player && S.player.role) || (config.me && config.me.role));
        if (role !== 'dev' && role !== 'helper') { todos = []; return Promise.resolve(); }
        return S.call('/admin/tasks', { brief: true }).then(function (j) {
            var n = todos.length;
            todos = j.tasks || [];
            if (todos.length !== n) drawTop();
        }, function () {});
    }
    // [2026-12-28] staff: the three dots' "Quick hide" on a program or a comment
    function staffNow() {
        var role = signedIn() && ((S.player && S.player.role) || (config.me && config.me.role));
        return role === 'dev' || role === 'helper';
    }
    function todoItem(t, picked) {
        var where = t.kind === 'staffchat' ? '?tab=chat' : '?task=' + encodeURIComponent(t.kind + ':' + t.id);
        return el('a', { 'class': 'cl-noteitem unread', href: CL + '../admin/' + where, target: '_blank', rel: 'noopener', onclick: function () { if (picked) picked(); } }, [
            el('div', { 'class': 'nb' }, [el('div', { 'class': 'h' }, [el('b', { text: 'To do: ' }), t.title]), el('div', { 'class': 'when', text: ago(t.at) })]),
            el('span', { 'class': 'dot', 'aria-label': 'Waiting' })
        ]);
    }
    setTimeout(loadTodos, 1500);
    // the number of new notifications, now and then
    function pollNotes() {
        if (!signedIn() || document.hidden) return;
        loadTodos();
        S.call('/lab/notes/count').then(function (j) { var n = Number(j && j.unseen) || 0; if (n !== noteCount) { noteCount = n; drawTop(); } }, function () {});
    }
    window.addEventListener('dk-notes', function (e) { noteCount = Number(e.detail) || 0; drawTop(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) pollNotes(); });
    setInterval(pollNotes, 90000);

    // another Code Lab page (on Code Lab's own page without loading it again)
    function go(q) {
        if (!onLab()) { if (askLeave()) location.href = CL + pretty(q); return; }
        if (leave && !leave()) return;
        history.pushState(null, '', CL + pretty(q));
        route();
        window.scrollTo(0, 0);
    }
    function link(q, text, cls) {
        return el('a', { href: CL + pretty(q), 'class': cls || 'cl-link', text: text, onclick: function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey || !onLab()) return; e.preventDefault(); go(q); } });
    }
    // [2026-12-19] find a person: type a few letters of a username or a display name and pick from the list (up to 8 accounts). input is
    // an input; onPick(person) after one is chosen (its value is then the username). Returns the box to put where the input was.
    function personPicker(input, onPick) {
        var wrap = el('div', { 'class': 'cl-pickwrap' }), list = el('div', { 'class': 'cl-picklist', role: 'listbox', hidden: true });
        input.setAttribute('autocomplete', 'off');
        wrap.appendChild(input); wrap.appendChild(list);
        var seq = 0, shown = [], at = -1, timer = 0;
        function close() { list.hidden = true; list.innerHTML = ''; shown = []; at = -1; }
        function mark() { [].forEach.call(list.children, function (c, i) { c.classList.toggle('on', i === at); c.setAttribute('aria-selected', i === at ? 'true' : 'false'); }); }
        function pick(x) { input.value = x.name; close(); if (onPick) onPick(x); }
        function draw(people) {
            list.innerHTML = '';
            shown = people; at = -1;
            if (!people.length) { list.appendChild(el('div', { 'class': 'cl-pickempty', text: 'Nobody like that.' })); list.hidden = false; return; }
            people.forEach(function (x) {
                var row = el('button', { type: 'button', 'class': 'cl-pickrow', role: 'option', onmousedown: function (e) { e.preventDefault(); pick(x); } }, [avatar(x, 26), el('span', { 'class': 'who' }, [el('b', { text: shownName(x) }), el('i', { text: '@' + x.name })])]);
                list.appendChild(row);
            });
            list.hidden = false;
        }
        function look() {
            var q = input.value.trim().replace(/^@/, '');
            if (!q) { close(); return; }
            var n = ++seq;
            S.call('/lab/people?q=' + encodeURIComponent(q)).then(function (j) { if (n === seq && document.activeElement === input) draw(j.people || []); }, function () {});
        }
        input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(look, 180); });
        input.addEventListener('focus', function () { if (input.value.trim()) look(); });
        input.addEventListener('blur', function () { seq++; setTimeout(close, 120); });
        input.addEventListener('keydown', function (e) {
            if (list.hidden || !shown.length) return;
            if (e.key === 'ArrowDown') { e.preventDefault(); at = (at + 1) % shown.length; mark(); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); at = (at - 1 + shown.length) % shown.length; mark(); }
            else if (e.key === 'Enter' && at >= 0) { e.preventDefault(); e.stopImmediatePropagation(); pick(shown[at]); }
            else if (e.key === 'Escape') { close(); }
        }, true);
        return wrap;
    }
    function backLink(q, text) { var a = link(q, text, 'cl-link cl-back-link'); a.insertBefore(svg('back'), a.firstChild); return a; }
    function bytes(files) { var n = 0; Object.keys(files).forEach(function (k) { n += new Blob([files[k]]).size; }); return n; }
    function kb(n) { return n < 1024 ? n + ' bytes' : n < 1024 * 1024 ? (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB' : (n / 1048576).toFixed(2) + ' MB'; }

    // ---- [2026-12-17] people: names (display name, with the special looks and DEV / HELPER),
    // a coloured circle for now (profile pictures later), and a card on hover ----
    // ([2026-12-19] text-direction overrides taken out: a name could turn what follows it around)
    function shownName(a) { return String(a.display || a.name).replace(/[\u202a-\u202e\u2066-\u2069]/g, ''); }
    function nameHtml(a) {
        return window.DKNames ? DKNames.html({ name: shownName(a), key: a.name, role: a.role, dev: a.dev }) + (DKNames.tag(a) ? ' ' + DKNames.tag(a) : '') : esc(shownName(a));
    }
    function nameLink(a, cls) {
        var n = el('a', { 'class': 'cl-name ' + (cls || ''), href: profileUrl(a.name), 'data-who': a.name });
        n.innerHTML = nameHtml(a);
        if (window.DKNames) setTimeout(function () { DKNames.find(n); }, 0);
        return n;
    }
    // [2026-12-25] a picture that goes to its profile (the name beside it does too, so the
    // picture is skipped by keyboards and screen readers)
    function avatarLink(a, size) {
        return el('a', { 'class': 'cl-avlink', href: profileUrl(a.name), tabindex: '-1', 'aria-hidden': 'true' }, [avatar(a, size)]);
    }
    var AV = ['#fd3a40', '#2c8aff', '#1fb57a', '#f5a623', '#9b59ff', '#ff6fb5', '#16b3c9', '#e8703a', '#6c7cff', '#c0d72f'];
    function avatar(a, size) {
        // [2026-12-17] a profile picture (once a moderator approved it), or a coloured circle
        if (a.av && a.id) return el('img', { 'class': 'cl-av', src: S.api + '/api/lab/avatar?id=' + encodeURIComponent(a.id) + '&v=' + a.av, alt: '', 'aria-hidden': 'true', loading: 'lazy', style: size ? 'width:' + size + 'px;height:' + size + 'px' : null });
        var n = Number(a.id) || 0;
        if (!n) for (var i = 0; i < String(a.name).length; i++) n = (n * 31 + String(a.name).charCodeAt(i)) % 100003;
        return el('span', { 'class': 'cl-av', 'aria-hidden': 'true', style: 'background:' + AV[(n * 7) % AV.length] + (size ? ';width:' + size + 'px;height:' + size + 'px' : '') });
    }
    var hoverCache = {}, hoverT = 0, hoverBox = null;
    function hideHover() { if (hoverBox) hoverBox.remove(); hoverBox = null; }
    function profileOf(name) {
        var k = String(name).toLowerCase();
        if (!hoverCache[k] || Date.now() - hoverCache[k].at > 60000) hoverCache[k] = { at: Date.now(), p: S.call('/lab/profile?name=' + encodeURIComponent(name)).then(function (j) { return j.profile; }, function () { delete hoverCache[k]; return null; }) };
        return hoverCache[k].p;
    }
    function showHover(a) {
        profileOf(a.getAttribute('data-who')).then(function (pr) {
            if (!pr || !a.isConnected || !a.matches(':hover')) return;
            hideHover();
            var nm = el('div', { 'class': 'n' });
            nm.innerHTML = nameHtml(pr);
            hoverBox = el('div', { 'class': 'cl-hover', role: 'tooltip' }, [
                el('div', { 'class': 'top' }, [avatar(pr, 38), el('div', {}, [nm, el('div', { 'class': 'u', text: '@' + pr.name })])]),
                pr.bio ? rich(pr.bio.length > 220 ? pr.bio.slice(0, 220) + '…' : pr.bio, 'bio') : null,
                el('div', { 'class': 'u', text: pr.programs + (pr.programs === 1 ? ' program' : ' programs') })
            ]);
            hoverBox.addEventListener('mouseenter', function () { clearTimeout(hoverT); });
            hoverBox.addEventListener('mouseleave', function () { hoverT = setTimeout(hideHover, 150); });
            document.body.appendChild(hoverBox);
            if (window.DKNames) DKNames.find(hoverBox);
            var r = a.getBoundingClientRect();
            hoverBox.style.left = Math.max(8, Math.min(r.left, document.documentElement.clientWidth - hoverBox.offsetWidth - 8)) + window.scrollX + 'px';
            hoverBox.style.top = (r.bottom + window.scrollY + 6) + 'px';
        });
    }
    document.addEventListener('mouseover', function (e) {
        var a = e.target.closest && e.target.closest('[data-who]');
        if (!a) return;
        clearTimeout(hoverT);
        hoverT = setTimeout(function () { showHover(a); }, 350);
    });
    document.addEventListener('mouseout', function (e) {
        var a = e.target.closest && e.target.closest('[data-who]');
        if (a && !a.contains(e.relatedTarget)) { clearTimeout(hoverT); hoverT = setTimeout(hideHover, 200); }
    });

    // ---- [2026-12-17] comment text: *bold* %italics% _underline_ `code` and ```code blocks```. Built as
    // text nodes: nothing anyone writes becomes HTML ----
    function inline(s, into) {
        var re = /`([^`\n]+)`|(?<![\w*])\*([^*\n]+)\*(?![\w*])|(?<![\w_])_([^_\n]+)_(?![\w_])|(?<![\w%])%([^%\n]+)%(?![\w%])/g, last = 0, m;
        while ((m = re.exec(s))) {
            if (m.index > last) text(s.slice(last, m.index));
            into.appendChild(m[1] != null ? el('code', { text: m[1] }) : m[2] != null ? el('b', { text: m[2] }) : m[4] != null ? el('i', { text: m[4] }) : el('u', { text: m[3] }));
            last = re.lastIndex;
        }
        text(s.slice(last));
        // (plain text, with :name: as the emoji)
        function text(t) {
            var at = 0, e, rx = /:([a-z0-9_+]{2,20}):/g;
            while ((e = rx.exec(t))) {
                if (!EMOJI[e[1]]) continue;
                if (e.index > at) into.appendChild(document.createTextNode(t.slice(at, e.index)));
                into.appendChild(el('span', { 'class': 'cl-emoji', title: ':' + e[1] + ':', text: EMOJI[e[1]] }));
                at = rx.lastIndex;
            }
            if (at < t.length) into.appendChild(document.createTextNode(t.slice(at)));
        }
    }
    // [2026-12-18] :name: in comments, descriptions and bios
    var EMOJI = { smile: '\u{1F604}', grin: '\u{1F601}', joy: '\u{1F602}', lol: '\u{1F602}', laughing: '\u{1F606}', wink: '\u{1F609}', blush: '\u{1F60A}', heart_eyes: '\u{1F60D}', sunglasses: '\u{1F60E}', cool: '\u{1F60E}', thinking: '\u{1F914}', neutral: '\u{1F610}', sweat_smile: '\u{1F605}', cry: '\u{1F622}', sob: '\u{1F62D}', angry: '\u{1F620}', scream: '\u{1F631}', sleeping: '\u{1F634}', skull: '\u{1F480}', ghost: '\u{1F47B}', robot: '\u{1F916}', alien: '\u{1F47D}', poop: '\u{1F4A9}', clap: '\u{1F44F}', wave: '\u{1F44B}', thumbsup: '\u{1F44D}', '+1': '\u{1F44D}', thumbsdown: '\u{1F44E}', '-1': '\u{1F44E}', ok_hand: '\u{1F44C}', pray: '\u{1F64F}', muscle: '\u{1F4AA}', eyes: '\u{1F440}', heart: '\u2764\uFE0F', broken_heart: '\u{1F494}', star: '\u2B50', sparkles: '\u2728', fire: '\u{1F525}', boom: '\u{1F4A5}', zap: '\u26A1', rocket: '\u{1F680}', tada: '\u{1F389}', trophy: '\u{1F3C6}', medal: '\u{1F3C5}', crown: '\u{1F451}', gem: '\u{1F48E}', bulb: '\u{1F4A1}', computer: '\u{1F4BB}', keyboard: '\u2328\uFE0F', bug: '\u{1F41B}', cat: '\u{1F431}', dog: '\u{1F436}', pizza: '\u{1F355}', cake: '\u{1F370}', cookie: '\u{1F36A}', coffee: '\u2615', rainbow: '\u{1F308}', sun: '\u2600\uFE0F', moon: '\u{1F319}', snowflake: '\u2744\uFE0F', check: '\u2705', x: '\u274C', warning: '\u26A0\uFE0F', question: '\u2753', hundred: '\u{1F4AF}', '100': '\u{1F4AF}' };
    function rich(text, cls) {
        var box = el('div', { 'class': cls || 'txt' });
        var parts = String(text).split('```');
        parts.forEach(function (part, i) {
            if (i % 2 && i < parts.length - 1) box.appendChild(el('pre', { 'class': 'cl-code', text: part.replace(/^[a-z]*\n/i, '').replace(/^\n|\n$/g, '') }));
            else withLinks((i % 2 ? '```' : '') + part, box);
        });
        return box;
    }
    // [2026-12-17] links to Code Lab programs (the server keeps only those: any other link is ###)
    // show as the program's card: its picture, title and maker
    var PROG_LINK = /https:\/\/digitsandkineto\.com\/(?:test\/)?codelab\/(?:\?p=|program\/)([a-z0-9]{12})(?![a-z0-9])/g;
    function withLinks(s, into) {
        var last = 0, m, code = [], c, ticks = /`[^`\n]+`/g;
        // [2026-12-24] a link written as code (`link` or ```link```) stays as its text, with no card
        while ((c = ticks.exec(s))) code.push([c.index, ticks.lastIndex]);
        PROG_LINK.lastIndex = 0;
        while ((m = PROG_LINK.exec(s))) {
            if (code.some(function (r) { return m.index > r[0] && m.index < r[1]; })) continue;
            // ([2026-12-18] !link: the program's picture, which opens it, instead of its card)
            var pic = m.index > last && s.charAt(m.index - 1) === '!';
            // (the line break around a card is the card's own)
            siteLinks(s.slice(last, pic ? m.index - 1 : m.index).replace(pic ? /$^/ : /\n$/, ''), into);
            into.appendChild(pic ? progImage(m[1]) : progLink(m[1]));
            if (pic) { last = m.index + m[0].length; continue; }
            last = m.index + m[0].length;
            if (s.charAt(last) === '\n') last++;
        }
        siteLinks(s.slice(last), into);
    }
    // [2026-12-30] links to our games and pages (the server keeps only those) can be clicked; a party invite says so
    var GAME_NAMES = { 'dash-parkour': 'DASH Parkour', 'maze-man-2': 'Maze Man 2', 'path-of-light': 'Path of Light', 'wumpus-hunt': 'Wumpus Hunt', generic: 'Generic Platformer', 'aero-2000': 'Aero 2000', fph: 'Funny Physics 3D' };
    function siteLinks(s, into) {
        var re = /https:\/\/digitsandkineto\.com\/(?:[a-z0-9-]+\/)*(?:\?party=[\w-]{4,20})?/g, ticks = /`[^`\n]+`/g, code = [], c, m, last = 0;
        while ((c = ticks.exec(s))) code.push([c.index, ticks.lastIndex]);
        while ((m = re.exec(s))) {
            if (code.some(function (r) { return m.index > r[0] && m.index < r[1]; })) continue;
            inline(s.slice(last, m.index), into);
            var party = m[0].indexOf('?party=') > 0, game = GAME_NAMES[(m[0].split('?')[0].match(/([a-z0-9-]+)\/$/) || [])[1]];
            into.appendChild(el('a', { 'class': 'cl-link', href: m[0], target: '_blank', rel: 'noopener noreferrer', title: m[0], text: party ? 'Join a ' + (game || 'D&K') + ' party' : game ? 'Play ' + game : m[0].replace('https://', '') }));
            last = m.index + m[0].length;
        }
        inline(s.slice(last), into);
    }
    // [2026-12-18] the word "subscribe" in a comment is a link to the subpage of whoever wrote it
    // (not in code or in a link already)
    function subLinks(node, author) {
        var name = author && author.name; // (the comment's author is { id, name, … })
        if (!name) return;
        var texts = [], w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
        while (w.nextNode()) { var par = w.currentNode.parentNode; if (par.closest && !par.closest('pre, code, a') && /\bsubscribe\b/i.test(w.currentNode.nodeValue)) texts.push(w.currentNode); }
        texts.forEach(function (t) {
            var frag = document.createDocumentFragment(), parts = t.nodeValue.split(/(\bsubscribe\b)/i);
            parts.forEach(function (s, i) { frag.appendChild(i % 2 ? el('a', { href: CL + 'subpage/' + encodeURIComponent(name), 'class': 'cl-sublink', text: s }) : document.createTextNode(s)); });
            t.parentNode.replaceChild(frag, t);
        });
    }
    var linkCards = {}, linkWant = {}, linkT = 0;
    function progLink(id) {
        var a = labLink('?p=' + id, [el('span', { 'class': 'pic' }), el('span', { 'class': 'b' }, [el('span', { 'class': 't', text: 'A Code Lab program' }), el('span', { 'class': 'm', text: 'Loading…' })]), svg('open')], { 'class': 'cl-plink', 'data-plink': id });
        if (linkCards[id] !== undefined) fillLink(a, linkCards[id]);
        else { (linkWant[id] = linkWant[id] || []).push(a); if (!linkT) linkT = setTimeout(loadLinks, 30); }
        return a;
    }
    function progImage(id) {
        var a = labLink('?p=' + id, [], { 'class': 'cl-thumblink' });
        a.isImg = true;
        if (linkCards[id] !== undefined) fillLink(a, linkCards[id]);
        else { (linkWant[id] = linkWant[id] || []).push(a); if (!linkT) linkT = setTimeout(loadLinks, 30); }
        return a;
    }
    function loadLinks() {
        linkT = 0;
        var want = linkWant, ids = Object.keys(want);
        linkWant = {};
        for (var i = 0; i < ids.length; i += 20) (function (part) {
            S.call('/lab/cards?ids=' + part.join(',')).then(function (j) {
                part.forEach(function (id) { linkCards[id] = (j.cards && j.cards[id]) || null; want[id].forEach(function (a) { fillLink(a, linkCards[id]); }); });
            }, function () { part.forEach(function (id) { want[id].forEach(function (a) { fillLink(a, false); }); }); });
        })(ids.slice(i, i + 20));
    }
    function fillLink(a, p) {
        if (a.isImg) {
            a.innerHTML = '';
            if (p && p.thumb) { a.title = p.title; a.appendChild(el('img', { src: thumbUrl(p), alt: p.title, loading: 'lazy' })); }
            else a.textContent = p ? p.title : 'A Code Lab program';
            return;
        }
        var pic = a.querySelector('.pic'), t = a.querySelector('.t'), m = a.querySelector('.m');
        if (!p) { a.classList.add('gone'); t.textContent = p === false ? 'A Code Lab program' : 'This program is gone'; m.textContent = p === false ? 'Open it' : 'It was deleted or hidden'; return; }
        pic.innerHTML = '';
        pic.className = 'pic ' + p.format;
        if (p.thumb) pic.appendChild(el('img', { src: thumbUrl(p), alt: '', loading: 'lazy' }));
        else pic.textContent = FMT[p.format] || p.format;
        t.textContent = p.title;
        m.textContent = 'by ' + byNames(p) + ' · ' + (FMT[p.format] || p.format) + ' · ' + p.votes + (p.votes === 1 ? ' vote' : ' votes');
    }
    // (everyone who made it: the owner, then the people who edit it with them)
    function byNames(p) { return [p.author].concat(p.with || []).map(shownName).join(' & '); }
    function byLinks(p) {
        var kids = [nameLink(p.author)];
        (p.with || []).forEach(function (x) { kids.push(document.createTextNode(' & '), nameLink(x)); });
        return el('span', { 'class': 'cl-makers' }, kids);
    }
    var FORMAT_HELP = '*bold*  %italics%  _underline_  `code`  ```a block of code```  · links to Code Lab programs show as cards (other links aren’t allowed)';

    // ---- the lists ----
    function thumbUrl(p) { return S.api + '/api/lab/thumb?id=' + encodeURIComponent(p.id) + '&v=' + p.thumb; }
    function card(p) {
        var href = CL + '?p=' + p.id;
        var open = function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey || !onLab()) return; e.preventDefault(); go('?p=' + p.id); };
        var art = p.thumb ? el('img', { 'class': 'art', src: thumbUrl(p), alt: '', loading: 'lazy', width: '250', height: '250' }) : el('div', { 'class': 'art ' + p.format, text: FMT[p.format] || p.format });
        return el('div', { 'class': 'cl-card' }, [
            el('a', { 'class': 'pic', href: href, onclick: open, tabindex: '-1', 'aria-hidden': 'true' }, [art, el('div', { 'class': 'tags' }, [
                p.thumb ? el('span', { 'class': 'cl-tag', text: FMT[p.format] }) : null,
                p.spinoff ? el('span', { 'class': 'cl-tag', text: 'spin-off' }) : null,
                p.hidden ? el('span', { 'class': 'cl-tag warn', text: 'hidden' }) : null
            ])]),
            el('div', { 'class': 'body' }, [
                el('a', { 'class': 't', href: href, onclick: open, text: p.title }),
                el('div', { 'class': 'm' }, [byLinks(p), el('span', { 'class': 'v', title: p.votes + ' votes' }, [svg('up'), String(p.votes)])]),
                p.tags ? tagRow(p.tags.slice(0, 4)) : null
            ])
        ]);
    }
    // [2026-12-21] a program's #tags (from its description): each one opens the programs that have it
    function tagRow(tags) { return el('div', { 'class': 'cl-hashes' }, tags.map(function (t) { return link('?tag=' + encodeURIComponent(t), '#' + t, 'cl-hash'); })); }
    // the languages to show in the lists, as chosen before ('' = all of them)
    var LANGS = ['pjs', 'p5', 'html', 'py', 'lua', 'cpp', 'cs', 'godot', 'unity'];
    function langsKept() { try { return cleanLangs(localStorage.getItem('dkcl-langs') || ''); } catch (e) { return ''; } }
    function cleanLangs(s) { var on = String(s).split(',').filter(function (f) { return LANGS.indexOf(f) >= 0; }); return on.length && on.length < LANGS.length ? on.join(',') : ''; }
    // a list of programs: path gives the address for a page. [2026-12-17] The next page loads by
    // itself as you scroll near the bottom (no More button; a browser without
    // IntersectionObserver gets one)
    function listInto(box, path, empty) {
        var grid = el('div', { 'class': 'cl-grid' }), foot = el('div', { 'class': 'cl-more-wait' });
        var n = -1, busy = false, more = true, io = null;
        box.appendChild(grid);
        box.appendChild(foot);
        // (still near the bottom after a page came in: the next one)
        function near() { return foot.isConnected && foot.offsetParent !== null && foot.getBoundingClientRect().top < window.innerHeight + 600; }
        function load() {
            if (busy || !more) return;
            if (!foot.isConnected && n >= 0) { if (io) io.disconnect(); return; }
            busy = true;
            foot.textContent = 'Loading…';
            var pg = n + 1;
            S.call(path(pg)).then(function (j) {
                busy = false;
                n = pg;
                more = !!j.more;
                foot.textContent = '';
                if (!pg && !j.programs.length) grid.replaceWith(el('p', { 'class': 'cl-empty', text: empty }));
                j.programs.forEach(function (p) { grid.appendChild(card(p)); });
                if (!more) { if (io) io.disconnect(); foot.remove(); }
                else if (!io) foot.appendChild(btn('Load more', 'small', load));
                else if (near()) load();
            }, function (e) {
                busy = false;
                foot.textContent = '';
                foot.appendChild(el('span', { text: errText(e) + ' ' }));
                foot.appendChild(btn('Try again', 'small', load));
            });
        }
        if (window.IntersectionObserver) {
            io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) load(); }, { rootMargin: '0px 0px 600px 0px' });
            io.observe(foot);
        }
        load();
    }
    // [2026-12-17] one New program button: which language, in a box
    var CHOICES = [
        ['p5', 'p5.js', 'The Processing Foundation’s JavaScript library: setup() and draw()'],
        ['html', 'HTML', 'A web page: HTML, CSS and JavaScript'],
        ['py', 'Python', 'Basic Python: print, input(), loops and functions, run in your browser'],
        ['cs', 'C#', 'Console programs: Console.WriteLine, LINQ, classes. C# 15. Loads about 40 MB the first time'],
        ['lua', 'Lua', 'The small scripting language games use: print, tables and functions (Lua 5.4)'],
        ['cpp', 'C++', 'Real C++ (Clang): the standard library, cin and cout. Loads about 30 MB the first time'],
        ['pjs', 'ProcessingJS', 'Drawing and animation, as on Khan Academy: draw = function() { ... }'],
        ['unity', 'Unity', 'A game made in Unity: upload its Web build as a .zip'],
        ['godot', 'Godot', 'A game made in the Godot engine: upload its web export as a .zip']
    ];
    function newProgram() {
        dialog('New program', function (box, close) {
            box.appendChild(el('p', { 'class': 'cl-note', text: 'What do you want to write it in?' }));
            box.appendChild(el('div', { 'class': 'cl-choices' }, CHOICES.map(function (c) {
                return el('button', { type: 'button', 'class': 'cl-choice ' + c[0], onclick: function () { close(); go('?new=' + c[0]); } }, [el('b', { text: c[1] }), el('span', { text: c[2] })]);
            })));
        });
    }
    function browse(q) {
        page.classList.remove('is-wide');
        var sort = q.get('sort') || 'hot', find = q.get('q') || '', by = q.get('in') === 'author';
        // [2026-12-21] ?tag=games: programs with that tag; ?f=p5,py: only those languages (kept for next time)
        var tag = (q.get('tag') || '').replace(/^#/, '').toLowerCase(), langs = q.get('f') === null ? langsKept() : cleanLangs(q.get('f'));
        var narrow = (tag ? '&tag=' + encodeURIComponent(tag) : '') + (langs ? '&f=' + langs : '');
        root.innerHTML = '';
        root.appendChild(el('h1', { 'class': 'cl-h1', text: 'Programs' }));
        root.appendChild(el('p', { 'class': 'cl-lede', text: 'Write programs right in your browser, share them, and spin off each other’s. Everything here is under the MIT license, so anyone can learn from it and build on it.' }));
        // [2026-12-17] search titles, or creators (their username or display name)
        var input = el('input', { 'class': 'cl-input', type: 'search', placeholder: by ? 'Search creators' : 'Search programs', maxlength: '60', 'aria-label': 'Search', value: find });
        var where = el('select', { 'class': 'cl-input', 'aria-label': 'Search in' }, [el('option', { value: 'title', text: 'Titles' }), el('option', { value: 'author', text: 'Creators' })]);
        where.value = by ? 'author' : 'title';
        where.addEventListener('change', function () { input.placeholder = where.value === 'author' ? 'Search creators' : 'Search programs'; if (input.value.trim()) input.form.requestSubmit(); });
        root.appendChild(el('form', { 'class': 'cl-find', role: 'search', onsubmit: function (e) {
            e.preventDefault();
            var v = input.value.trim();
            if (/^#[\w-]+$/.test(v)) return go('?tag=' + encodeURIComponent(v.slice(1).toLowerCase()));   // (#games: by tag)
            go(v ? '?q=' + encodeURIComponent(v) + (where.value === 'author' ? '&in=author' : '') : '?sort=' + sort);
        } }, [input, where, el('button', { type: 'submit', 'class': 'cl-btn go' }, [svg('search'), 'Search'])]));
        var tabs = el('div', { 'class': 'cl-tabs', role: 'tablist' });
        [['hot', 'Hot'], ['recent', 'Recent'], ['votes', 'Top voted']].forEach(function (t) {
            tabs.appendChild(el('button', { type: 'button', role: 'tab', 'aria-selected': String(!find && sort === t[0]), 'class': 'cl-tab' + (!find && sort === t[0] ? ' on' : ''), text: t[1], onclick: function () { go('?sort=' + t[0]); } }));
        });
        root.appendChild(tabs);
        root.appendChild(el('div', { 'class': 'cl-langs', role: 'group', 'aria-label': 'Languages shown' }, LANGS.map(function (f) {
            var chosen = langs ? langs.split(',') : LANGS, on = chosen.indexOf(f) >= 0;
            return el('button', { type: 'button', 'class': 'cl-lang' + (on ? ' on' : ''), 'aria-pressed': String(on), text: FMT[f] || f, onclick: function () {
                // (all showing and one pressed: only that one. After that each press adds or takes away)
                var next = !langs ? [f] : on ? chosen.filter(function (x) { return x !== f; }) : chosen.concat(f);
                var keep = cleanLangs(next.join(','));
                try { localStorage.setItem('dkcl-langs', keep); } catch (e) {}
                go((find ? '?q=' + encodeURIComponent(find) + (by ? '&in=author' : '') : '?sort=' + sort) + (tag ? '&tag=' + encodeURIComponent(tag) : '') + '&f=' + keep);
            } });
        })));
        var box = el('div');
        root.appendChild(box);
        if (find) {
            box.appendChild(el('p', { 'class': 'cl-note' }, [(by ? 'Programs by creators matching “' : 'Programs matching “') + find + '” · ', link('?sort=' + sort, 'Clear')]));
            listInto(box, function (pg) { return '/lab/search?q=' + encodeURIComponent(find) + (by ? '&in=author' : '') + narrow + '&page=' + pg; }, 'Nothing matches that yet.');
        } else {
            if (tag) box.appendChild(el('p', { 'class': 'cl-note' }, ['Programs tagged #' + tag + ' · ', link('?sort=' + sort, 'Clear')]));
            listInto(box, function (pg) { return '/lab/list?sort=' + encodeURIComponent(sort) + narrow + '&page=' + pg; }, tag || langs ? 'Nothing here with that filter yet.' : 'No programs yet. Make the first one!');
        }
    }
    // (an old ?by= link: that person's profile)
    function creator(id) {
        root.innerHTML = '<p class="cl-wait">Loading…</p>';
        S.call('/lab/by?id=' + encodeURIComponent(id)).then(function (j) { location.replace(profileUrl(j.author.name)); }, function (e) {
            root.innerHTML = '';
            root.appendChild(el('h1', { 'class': 'cl-h1', text: 'Not found' }));
            root.appendChild(el('p', { 'class': 'cl-empty', text: errText(e) }));
        });
    }

    // ---- Ace, the editor (loaded the first time it's needed) ----
    var aceReady = null;
    function loadAce() {
        if (aceReady) return aceReady;
        aceReady = new Promise(function (ok, no) {
            var s = document.createElement('script');
            s.src = ACE + 'ace.js';
            s.onload = function () { window.ace.config.set('basePath', ACE); ok(window.ace); };
            s.onerror = function () { aceReady = null; no({ error: 'The code editor couldn’t load (offline?).' }); };
            document.head.appendChild(s);
        });
        return aceReady;
    }

    // ---- Error Guy: checks the code as it's typed (JSHint, here on the page: it only reads
    // the code, it never runs it). Strict: while he has something to say, the program keeps
    // running the last version without problems. At the top of the code, before any code:
    //   //ignore errors   he keeps quiet, and the code runs anyway
    //   //forever loops   loops aren't stopped after 2.5 seconds (the runner reads this one)
    var HINT = LIB + 'jshint-2.13.6.js';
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
    function lineAt(src, i) { var n = 1; for (var k = 0; k < i; k++) if (src.charCodeAt(k) === 10) n++; return n; }
    // HTML: every tag closed, in the right order
    var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1 };
    function lintHtml(src) {
        var out = [], stack = [], re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(\/?)([a-zA-Z][\w-]*)\b(?:[^>"']|"[^"]*"|'[^']*')*?(\/?)>/gi, m;
        while ((m = re.exec(src))) {
            if (!m[2]) continue;
            var tag = m[2].toLowerCase(), line = lineAt(src, m.index);
            if (!m[1]) {
                if (VOID[tag] || m[3]) continue;
                stack.push({ tag: tag, line: line });
                if (tag === 'script' || tag === 'style') {
                    var end = src.toLowerCase().indexOf('</' + tag, re.lastIndex);
                    if (end < 0) break;
                    re.lastIndex = end;
                }
                continue;
            }
            var at = -1;
            for (var i = stack.length - 1; i >= 0; i--) if (stack[i].tag === tag) { at = i; break; }
            if (at < 0) { out.push({ file: 'html', line: line, text: 'This </' + tag + '> doesn\u2019t close anything: there\u2019s no <' + tag + '> open.' }); continue; }
            for (var j = stack.length - 1; j > at; j--) out.push({ file: 'html', line: stack[j].line, text: 'This <' + stack[j].tag + '> never gets closed. Add </' + stack[j].tag + '> before the </' + tag + '> on line ' + line + '.' });
            stack.length = at;
        }
        stack.forEach(function (s) { out.push({ file: 'html', line: s.line, text: 'This <' + s.tag + '> never gets closed. Add </' + s.tag + '> after what goes in it.' }); });
        return out.sort(function (a, b) { return a.line - b.line; });
    }
    // CSS: { } that match, and name: value in each rule
    function lintCss(src) {
        var out = [], depth = 0, open = [], s = src.replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, ' '); });
        var start = 0;
        for (var i = 0; i < s.length; i++) {
            var ch = s[i];
            if (ch === '{') { depth++; open.push(i); start = i + 1; }
            else if (ch === '}') {
                if (!depth) { out.push({ file: 'css', line: lineAt(s, i), text: 'This } doesn\u2019t close anything.' }); continue; }
                var body = s.slice(start, i);
                if (!/[{}]/.test(body)) body.split(';').forEach(function (part, k, all) {
                    if (part.trim() && part.indexOf(':') < 0) out.push({ file: 'css', line: lineAt(s, start + all.slice(0, k).join(';').length + (k ? 1 : 0) + part.search(/\S/)), text: 'I expected name: value here (like color: red;). Is a colon or a semicolon missing?' });
                });
                depth--; open.pop(); start = i + 1;
            }
        }
        open.forEach(function (i) { out.push({ file: 'css', line: lineAt(s, i), text: 'This { never gets closed.' }); });
        return out.sort(function (a, b) { return a.line - b.line; });
    }
    function lint(files, fmt) {
        if (SINGLE[fmt]) return Promise.resolve([]); // (Python's, Lua's and C#'s own mistakes show when they run)
        return loadHint().then(function () {
            var out = fmt === 'html' ? lintHtml(files.html || '').concat(lintCss(files.css || ''), lintJs(files.js || '', 'html', 'js', /<script[^>]*\ssrc\s*=/i.test(files.html || ''))) : lintJs(files.js || '', fmt, 'js');
            return out.slice(0, 100);
        }, function () { return []; });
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

    // ---- the program, run in the sandbox ----
    // runner.html's text, fetched once: each run's frame is made from it (srcdoc) in the sandbox,
    // so it has the same opaque origin as with src=, and no download each run
    var runnerHtml = null;
    // [2026-12-19] Python has a runner page of its own: runner-py.html (Pyodide, in a worker)
    var runnerPy = null;
    // [2026-12-20] Pyodide's files, fetched here (an ordinary page, so the browser's cache works) and kept for every run
    var PYO = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/', pyoFiles = null; // (the same version as BASE in runner-py.html)
    var PYO_NAMES = ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];
    function pyodideFiles() {
        if (!pyoFiles) pyoFiles = Promise.all(PYO_NAMES.map(function (n) {
            return fetch(PYO + n).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); });
        })).then(function (bufs) { return { base: PYO, names: PYO_NAMES, bufs: bufs }; }).catch(function (e) { pyoFiles = null; throw e; });
        return pyoFiles;
    }
    // [2026-12-21] a program that uses pygame: its package too, and it runs in the runner's page, not the worker
    var PG = /(^|\n)[ \t]*(from[ \t]+pygame\b|import[ \t]+[^\n#]*\bpygame\b)/, pgFile = null;
    function usesPygame(files) { return PG.test(String(files && files.py || '')); }
    function pygameFiles(base) {
        if (!pgFile) pgFile = fetch(PYO + 'pyodide-lock.json').then(function (r) { return r.json(); }).then(function (lock) {
            var name = lock.packages['pygame-ce'].file_name;
            return fetch(PYO + name).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (buf) { return { name: name, buf: buf }; });
        }).catch(function (e) { pgFile = null; throw e; });
        return pgFile.then(function (w) { return { base: base.base, names: base.names.concat(w.name), bufs: base.bufs.concat(w.buf) }; }, function () { return base; });
    }
    // [2026-12-21] Lua, C++ and C#: runner-text.html, and the engine's files (fetched here, so the browser's cache works, and kept for every run).
    // Each is pinned to one version on jsDelivr; runner-text.html only takes files from these addresses.
    var ENG = {
        lua: { root: 'https://cdn.jsdelivr.net/npm/wasmoon@1.16.0/dist/', files: ['index.js', 'glue.wasm'] },
        cpp: { root: 'https://cdn.jsdelivr.net/npm/@live-codes/clang-wasm@0.3.0/', files: ['dist/clang-wasm.global.js', 'assets/runtime-manifest.v1.json', 'assets/bin/memfs.wasm.gz', 'assets/bin/clang.wasm.gz', 'assets/bin/lld.wasm.gz', 'assets/bin/sysroot.tar.gz'] },
        cs: { root: 'https://cdn.jsdelivr.net/gh/ActuallyDigitsofpi314159/DigitsAndKineto@16abf6ae46144e8a49bf1845cc873c5fad943765/_framework/', files: ['dotnet.js', 'dotnet.runtime.js', 'dotnet.native.js', 'dotnet.native.wasm', 'icudt_EFIGS.dat'] }
    };
    var engKept = {}, runnerText = null;
    function engineFiles(lang) {
        if (!engKept[lang]) {
            var e = ENG[lang], names = Promise.resolve(e.files);
            // (C#: the list of its library files is inside its dotnet.js)
            if (lang === 'cs') names = fetch(e.root + 'dotnet.js').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
                return e.files.concat((t.match(/"name": ?"[^"\/]+\.dll"/g) || []).map(function (x) { return x.split('"')[3]; }));
            });
            engKept[lang] = names.then(function (list) {
                return Promise.all(list.map(function (n) { return fetch(e.root + n).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }); })).then(function (bufs) {
                    return { urls: list.map(function (n) { return e.root + n; }), bufs: bufs };
                });
            }).catch(function (x) { engKept[lang] = null; throw x; });
        }
        return engKept[lang];
    }
    function getRunner(fmt) {
        if (TEXTRUN[fmt]) {
            engineFiles(fmt).catch(function () {});   // (start fetching the engine now)
            if (!runnerText) runnerText = fetch(CL + 'runner-text.html', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).catch(function () { runnerText = null; throw { error: 'The ' + FMT[fmt] + ' runner couldn’t load (offline?).' }; });
            return runnerText;
        }
        if (fmt === 'py') {
            pyodideFiles().catch(function () {});   // (start fetching Python's files now)
            if (!runnerPy) runnerPy = fetch(CL + 'runner-py.html', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).catch(function () { runnerPy = null; throw { error: 'The Python runner couldn’t load (offline?).' }; });
            return runnerPy;
        }
        if (!runnerHtml) runnerHtml = Promise.all([
            fetch(CL + 'runner.html', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }),
            fetch(CL + 'media.js', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }, function () { return ''; })
        ]).then(function (x) { return withMedia(x[0], x[1]); }).catch(function () { runnerHtml = null; throw { error: 'The program runner couldn’t load (offline?).' }; });
        return runnerHtml;
    }
    // [2026-12-17] media.js (Code Lab's own pictures and sounds) goes into the runner's page
    function withMedia(html, media) {
        // (a function, not a string: the text has $ in it, which replace() would read)
        return media ? html.replace('<!--DK-MEDIA', function () { return '<script>' + media.replace(/<\/script/gi, function () { return '<\\/script'; }) + '</script><!--'; }) : html;
    }
    // on: { restart(), names(list), error(d), live(result), frame(iframe) }
    // ---- [2026-12-17] each program's own localStorage: program-store.js (full.html uses it too) ----
    var PS = window.DKProgramStore || { get: function () { return {}; }, put: function () {} };
    var storeGet = PS.get, storePut = PS.put;

    // ---- [2026-12-19] outside addresses in an HTML program: pictures, sounds, videos, scripts, styles and links. Only the ones a moderator
    // approved work (the server lists them: /lab/assets); the runner puts the ones the program names into its policy. A link to Code Lab,
    // Khan Academy or GitHub opens after a question; any other link only once it's approved. ----
    var assetsOk = [], assetsAt = 0;
    function loadAssets() {
        if (Date.now() - assetsAt < 60000) return Promise.resolve(assetsOk);
        assetsAt = Date.now();
        return S.call('/lab/assets').then(function (j) { assetsOk = (j && j.ok) || []; return assetsOk; }, function () { return assetsOk; });
    }
    function allowFor(files) {
        var src = [files.html, files.css, files.js].join('\n');
        return assetsOk.filter(function (a) { return src.indexOf(a.u) >= 0; }).slice(0, 60);
    }
    var FREE_LINK = /^(?:(?:[a-z0-9-]+\.)*(?:digitsandkineto\.com|khanacademy\.org|github\.com|nasa\.gov)|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|[a-z0-9-]+\.github\.io)$/;
    function openOutside(url) {
        var u; try { u = new URL(url); } catch (e) { return; }
        if (u.protocol !== 'https:' || u.username || u.password) return;
        var base = u.origin + u.pathname;
        var free = FREE_LINK.test(u.hostname) || assetsOk.some(function (a) { return a.k === 'link' && a.u === base; });
        if (!free) { toast('That link isn’t open yet: links to other sites are checked by Digits and Kineto first.', true); return; }
        dialog('Open ' + u.hostname + '?', function (box, close) {
            box.appendChild(el('p', { 'class': 'cl-note', text: 'This program wants to open a link. It leaves Code Lab, in a new tab:' }));
            box.appendChild(el('p', { 'class': 'cl-note', style: 'word-break:break-all;font-weight:700', text: u.href.length > 200 ? u.href.slice(0, 200) + '…' : u.href }));
            box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Stay here', '', close), btn('Open it', 'go', function () { close(); window.open(u.href, '_blank', 'noopener,noreferrer'); })]));
        });
    }
    function assetNote(j) {
        if (!j || !j.assets || !j.assets.length) return;
        var n = j.assets.filter(function (a) { return a.state === 'wait'; }).length, no = j.assets.length - n;
        setTimeout(function () { toast((n ? n + (n === 1 ? ' outside address is' : ' outside addresses are') + ' waiting for a check by Digits and Kineto (pictures, sounds, videos, scripts and links from other sites don’t work until then). ' : '') + (no ? no + ' wasn’t approved.' : ''), !n); }, 1800);
    }
    // [2026-12-19] the runner page's own policy gets the approved addresses a program names (the frame inside it can use only what both allow)
    function withAllow(html, allow) {
        var more = { image: [], media: [], script: [], style: [] };
        (allow || []).slice(0, 60).forEach(function (a) {
            if (a && more[a.k] && /^https:\/\/[a-z0-9.-]+(\/[^\s"'<>`;,|\\]*)?$/i.test(String(a.u)) && String(a.u).length <= 300) more[a.k].push(a.u);
        });
        var add = function (k) { return more[k].map(function (u) { return ' ' + u; }).join(''); };
        return html
            .replace('img-src data: blob:', function (m) { return m + add('image'); })
            .replace('media-src data: blob:', function (m) { return m + add('media'); })
            .replace("script-src 'unsafe-inline'", function (m) { return m + add('script'); })
            .replace("style-src 'unsafe-inline'", function (m) { return m + add('style'); });
    }
    function runner(holder, consoleBox, format, on) {
        var frame = null, nonce = '', shotWait = null;
        // (its saves: at most one write every half second, and the last one when it stops)
        var storeT = 0, storeNext = null;
        function storeFlush() { clearTimeout(storeT); storeT = 0; if (storeNext) { storePut(storeNext.k, storeNext.d); storeNext = null; } }
        function storeLater(d) {
            if (!on.storeKey) return;
            storeNext = { k: on.storeKey(), d: d };
            if (!storeT) storeT = setTimeout(storeFlush, 500);
        }
        // [2026-12-23] no limit on how much a program prints: lines are put on the page together, once a frame, and only
        // past CONSOLE_MAX do the oldest go (more than that would freeze the tab)
        var waiting = [], drawing = 0, CONSOLE_MAX = 100000;
        function flushLog() {
            drawing = 0;
            var add = document.createDocumentFragment();
            waiting.splice(0).forEach(function (l) { add.appendChild(el('div', { 'class': l.cls, text: l.text })); });
            consoleBox.appendChild(add);
            while (consoleBox.childElementCount > CONSOLE_MAX) consoleBox.removeChild(consoleBox.firstChild);
            consoleBox.scrollTop = consoleBox.scrollHeight;
        }
        function log(text, cls) {
            waiting.push({ text: text, cls: cls || '' });
            if (waiting.length > CONSOLE_MAX) waiting.shift();
            if (!drawing) drawing = setTimeout(flushLog, 50);
        }
        function clearLog() { waiting.length = 0; consoleBox.innerHTML = ''; }
        function onMsg(e) {
            if (!frame || e.source !== frame.contentWindow) return;
            var d = e.data;
            if (!d || typeof d !== 'object') return;
            // ([2026-12-24] an uploaded game answering "take a thumbnail": a JPEG data: URL, nothing else)
            if (EMBED[format]) { if (d.type === 'dk-shot' && shotWait) { var s = String(d.url || ''); shotWait(/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(s) && s.length < 90000 ? s : ''); } return; }
            if (d.type === 'ready' && !frame.sent) {
                frame.sent = true;
                var go = function (py, eng) {
                    loaded().then(function () { send(py, eng); });
                };
                var f0 = frame, send = function (py, eng) {
                    if (!frame || frame !== f0 || !frame.contentWindow) return;
                    frame.contentWindow.postMessage({ type: 'run', nonce: nonce, format: format, files: frame.files, canvas: frame.canvas, allow: frame.okAssets || [], info: on.info ? on.info() : {}, store: on.storeKey ? storeGet(on.storeKey()) : {}, py: py || null, eng: eng || null }, '*');
                };
                // Python: Pyodide's files come from here, kept in memory, so a run doesn't download them again (the sandboxed frame has no cache of its own)
                if (format === 'py') pyodideFiles().then(function (f) { return frame && frame.pg ? pygameFiles(f) : f; }).then(go, function () { go(null); });
                else if (TEXTRUN[format]) engineFiles(format).then(function (f) { go(null, f); }, function () { go(null, null); });
                else go(null);
                return;
            }
            if (d.nonce !== nonce) return;
            if (d.type === 'names') { on.names(d.names); return; }
            if (d.type === 'open') { openOutside(String(d.url || '')); return; }
            if (d.type === 'store') { storeLater(d.data); return; }
            if (d.type === 'live') { if (d.result === 'rerun') on.restart(); else on.live(d.result); return; }
            // (a thumbnail, only when one was asked for: a JPEG data: URL, nothing else)
            if (d.type === 'shot') { if (shotWait) { var u = String(d.url || ''); shotWait(/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u) && u.length < 90000 ? u : ''); } return; }
            if (d.type === 'clearlogs') { clearLog(); return; } // (_clearLogs())
            if (d.type === 'log') log(String(d.text || ''), d.level === 'error' ? 'err' : d.level === 'warn' ? 'warn' : '');
            else if (d.type === 'error') {
                log((d.line ? (d.file === 'html' ? 'index.html' : format === 'html' ? 'script.js' : 'Line') + ' ' + d.line + ': ' : '') + String(d.message || 'Error'), 'err');
                on.error(d);
            } else if (d.type === 'restart' && Date.now() - frame.at > 1000) on.restart(); // (Program.restart(): at most once a second)
        }
        function loaded() { return on.load ? on.load() : Promise.resolve(); }
        window.addEventListener('message', onMsg);
        window.addEventListener('pagehide', storeFlush);
        // [2026-12-24] an uploaded Godot or Unity game, in a frame of its own. The server sends it with a "sandbox" header
        // without allow-same-origin: the game gets no origin and no storage, and can't touch Code Lab
        var GUIDE = {
            godot: ['A game made in the Godot engine (4.3 or newer).', '1. In Godot: Project > Export > Add > Web. Leave Thread Support off.', '2. Export Project as index.html into an empty folder.', '3. Zip everything in that folder.', '4. Press Publish here, then Upload game.'],
            unity: ['A game made in Unity.', '1. In Unity: File > Build Profiles > Web. In Player Settings > Publishing Settings, tick Decompression Fallback.', '2. Build into an empty folder.', '3. Zip everything in that folder (index.html, Build, TemplateData).', '4. Press Publish here, then Upload game.']
        };
        function note(lines) {
            var d = el('div', { 'class': 'cl-embednote' }, lines.map(function (t, i) { return el('p', { 'class': i ? '' : 'cl-embedhead', text: t }); }));
            holder.appendChild(d);
            if (on.frame) on.frame(d);
        }
        function embed() {
            if (frame) { frame.remove(); frame = null; }
            [].slice.call(holder.querySelectorAll('.cl-embednote')).forEach(function (n) { n.remove(); });
            consoleBox.innerHTML = '';
            lines = 0;
            nonce = Math.random().toString(36).slice(2) + Date.now().toString(36);
            // (the public link once a moderator said yes, the maker's private one till then)
            var bd = on.build && on.build();
            if (bd && (bd.approved ? bd.url : bd.preview)) {
                var f = frame = el('iframe', { sandbox: 'allow-scripts allow-same-origin allow-pointer-lock', allow: 'fullscreen *; gamepad *; autoplay *', allowfullscreen: 'true', title: 'The game', referrerpolicy: 'no-referrer' });
                f.sent = true; f.at = Date.now(); f.files = {}; f.src = S.api + '/api' + (bd.approved ? bd.url : bd.preview);
                holder.appendChild(f);
                if (!bd.approved) log('Only you can play this until a moderator looks at it.', 'warn');
                if (on.frame) on.frame(f);
                return;
            }
            if (bd) note(['This game is waiting for a moderator.', 'They look at each new game before other people can play it.']);
            else if (on.made && !on.made()) note(['No game has been uploaded yet.']);
            else note(GUIDE[format]);
        }
        return {
            run: function (files, canvas) {
                storeFlush();
                if (EMBED[format]) { embed(); return; }
                // [2026-12-20] Python: Restart goes to the same page (Python stays loaded there, a spare is ready), not a new one
                if ((TEXTRUN[format] || format === 'py') && frame && frame.sent && frame.contentWindow && frame.isConnected && !frame.pg && !usesPygame(files)) {
                    consoleBox.innerHTML = '';
                    lines = 0;
                    nonce = Math.random().toString(36).slice(2) + Date.now().toString(36);
                    frame.files = JSON.parse(JSON.stringify(files));
                    frame.at = Date.now();
                    var again = nonce, f1 = frame;
                    loaded().then(function () { if (frame === f1 && nonce === again && f1.contentWindow) f1.contentWindow.postMessage({ type: 'rerun', nonce: again, files: f1.files, info: on.info ? on.info() : {} }, '*'); });
                    return;
                }
                if (frame) frame.remove();
                clearLog();
                nonce = Math.random().toString(36).slice(2) + Date.now().toString(36);
                var f = frame = el('iframe', { sandbox: 'allow-scripts allow-pointer-lock', title: 'The program', referrerpolicy: 'no-referrer' });
                f.files = JSON.parse(JSON.stringify(files));
                f.pg = format === 'py' && usesPygame(files);
                f.canvas = canvas || null;
                f.at = Date.now();
                // ([2026-12-17] a program that sends its frame to another page or site: stopped.
                // The frame loads once, the runner (it's put on the page with its page set, so
                // there's no blank page first); another load is it leaving)
                var loads = 0;
                f.addEventListener('load', function () {
                    if (++loads < 2 || frame !== f) return;
                    f.remove();
                    log('This program tried to open another page, so it was stopped. Programs stay inside Code Lab (links can’t leave it).', 'err');
                });
                Promise.all([getRunner(format), format === 'html' ? loadAssets() : null]).then(function (x) {
                    var html = x[0];
                    if (frame !== f) return;
                    if (format === 'html') f.okAssets = allowFor(f.files); // (not f.allow: an iframe has one of its own, a string)
                    f.srcdoc = format === 'html' ? withAllow(html, f.okAssets) : html;
                    holder.appendChild(f);
                    if (on.frame) on.frame(f);
                }, function (e) { log(errText(e), 'err'); });
            },
            // an edit, into the running program (live editing): false if there's nothing running
            update: function (files, drag) {
                if (EMBED[format]) return false;
                if (!frame || !frame.sent || !frame.contentWindow) return false;
                frame.files = JSON.parse(JSON.stringify(files));
                frame.contentWindow.postMessage({ type: 'update', nonce: nonce, files: frame.files, drag: !!drag }, '*');
                if (drag) return true;
                // (an edit that starts asking for the comments gets them)
                if (on.load) { var f2 = frame; on.load().then(function () { if (frame === f2 && f2.contentWindow) f2.contentWindow.postMessage({ type: 'info', info: on.info() }, '*'); }); }
                return true;
            },
            // [2026-12-24] what Program.getVotes() and the rest answer, sent again when it changes
            info: function () { if (!EMBED[format] && frame && frame.sent && frame.contentWindow && on.info) frame.contentWindow.postMessage({ type: 'info', info: on.info() }, '*'); },
            // [2026-12-17] the program's thumbnail as it is now ('' if there's none)
            shot: function () {
                if (EMBED[format]) return Promise.resolve('');
                if (!frame || !frame.sent || !frame.contentWindow) return Promise.resolve('');
                return new Promise(function (ok) {
                    var t = setTimeout(function () { shotWait = null; ok(''); }, 1500);
                    shotWait = function (u) { clearTimeout(t); shotWait = null; ok(u); };
                    frame.contentWindow.postMessage({ type: EMBED[format] ? 'dk-shot' : 'shot', nonce: nonce }, '*');
                });
            },
            stop: function () { storeFlush(); if (frame) frame.remove(); frame = null; window.removeEventListener('message', onMsg); }
        };
    }

    // ---- starting code ----
    var START = {
        pjs: { js: 'var x = 200;\nvar speed = 3;\n\ndraw = function() {\n  background(255, 255, 255);\n  noStroke();\n  fill(44, 138, 255);\n  ellipse(x, 200, 80, 80);\n  x += speed;\n  if (x > 360 || x < 40) {\n    speed = -speed;\n  }\n  fill(253, 58, 64);\n  ellipse(mouseX, mouseY, 30, 30);\n};\n' },
        p5: { js: 'function setup() {\n  createCanvas(windowWidth, windowHeight);\n}\n\nfunction windowResized() {\n  resizeCanvas(windowWidth, windowHeight);\n}\n\nfunction draw() {\n  background(240);\n  noStroke();\n  fill(44, 138, 255);\n  circle(mouseX, mouseY, 60);\n}\n' },
        html: {
            html: '<!DOCTYPE html>\n<html>\n<head>\n  <meta charset="utf-8">\n  <title>My page</title>\n</head>\n<body>\n  <h1>Hello!</h1>\n  <button id="go">Click me</button>\n  <p id="out"></p>\n</body>\n</html>\n',
            css: 'body {\n  font-family: sans-serif;\n  padding: 20px;\n}\n\nh1 {\n  color: #2c8aff;\n}\n',
            js: 'var count = 0;\ndocument.getElementById("go").addEventListener("click", function () {\n  count++;\n  document.getElementById("out").textContent = "Clicked " + count + " times";\n});\n'
        }
    };
    START.py = { py: '# Python in Code Lab. Press Restart to run it.\n# print() shows its text in the box above, and input() asks for an answer there.\n\nname = input("What is your name? ")\nprint("Hello,", name)\n\nfor i in range(1, 6):\n    print(i, "squared is", i * i)\n\ntotal = sum(i * i for i in range(1, 6))\nprint("Together:", total)\n' };
    START.lua = { lua: '-- Lua in Code Lab. Press Restart to run it.\n-- print() shows its text in the box above. io.read() asks you while it runs.\n\nlocal name = "world"\nprint("Hello, " .. name .. "!")\n\nlocal total = 0\nfor i = 1, 5 do\n    print(i .. " squared is " .. i * i)\n    total = total + i * i\nend\nprint("Together: " .. total)\n\nlocal function fact(n)\n    if n <= 1 then return 1 end\n    return n * fact(n - 1)\nend\nprint("5! = " .. fact(5))\n' };
    START.cpp = { cpp: '// C++ in Code Lab (Clang 22). Press Restart to run it.\n// cout shows its text in the box above. cin reads the Input box.\n#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> numbers = {5, 3, 8, 1, 9, 2};\n    sort(numbers.begin(), numbers.end());\n    cout << "Sorted:";\n    for (int n : numbers) cout << " " << n;\n    cout << endl;\n\n    string name = "world";\n    cout << "Hello, " << name << "!" << endl;\n    return 0;\n}\n' };
    START.cs = { cs: '// C# 15 in Code Lab (.NET 11). Press Restart to run it.\n// Console.WriteLine shows its text in the box above. Console.ReadLine reads the Input box.\nusing System;\nusing System.Linq;\n\npublic class Program\n{\n    public static void Main()\n    {\n        var squares = Enumerable.Range(1, 5).Select(n => n * n);\n        Console.WriteLine("Squares: " + string.Join(", ", squares));\n\n        string name = "world";\n        Console.WriteLine($"Hello, {name}!");\n    }\n}\n' };
    START.godot = { web: '' };
    START.unity = { web: '' };
    var DRAFT = function (fmt) { return 'dk-codelab-draft-' + fmt; };
    function draft(fmt) { try { var d = JSON.parse(localStorage.getItem(DRAFT(fmt))); return d && typeof d === 'object' ? d : null; } catch (e) { return null; } }
    var SIZES = [400, 500, 600]; // (the usual ones; any whole number from 100 to 1000 works)
    var CANVAS_MIN = 100, CANVAS_MAX = 1000;
    // [2026-12-19] ?width=700&height=500 (or w and h): a ProcessingJS program at that size. On a new program it is where it starts;
    // on one that is open, it only runs at that size (not saved until you save).
    function sizeAsked() {
        var q = qs(), n = function (a, b) { var v = Math.floor(Number(q.get(a) || q.get(b))); return v >= CANVAS_MIN && v <= CANVAS_MAX ? v : 0; };
        var w = n('width', 'w'), h = n('height', 'h');
        return w || h ? { w: w, h: h } : null;
    }
    var sameCanvas = function (a, b) { return (a ? a.w : 400) === (b ? b.w : 400) && (a ? a.h : 400) === (b ? b.h : 400); };

    // ---- [2026-12-17] the guidelines (Digits and Kineto's words) ----
    var GUIDELINES = {
        intro: 'In order to keep DK Code Lab a safe environment for programmers of all ages, we have below some basic guidelines to follow. Please take a moment to read them before posting a comment or program!',
        warn: 'Programs or comments that fall into any of the following categories are subject to being hidden. Major infractions may result in a ban.',
        parts: [
            ['Offensive', ['Discriminatory or offensive language', 'Sexual or violent/gory content', 'Anything that could be reasonably deemed inappropriate for an educational environment.']],
            ['Controversial topics', ['Code Lab is for coding, not for arguing. Keep politics out: no programs or comments about political parties, politicians, elections or political causes.', 'No preaching or pushing religion, and no putting down anyone’s beliefs. A passing mention (a holiday card, say) is fine; a program or comment that’s about religion isn’t.', 'Other heated debates that don’t belong in a coding community (wars in the news, culture-war topics) are off limits too.', 'Report anything like this with the reason “Politics or religion”.']],
            ['Plagiarism', ['All programs published on DK Code Lab are under the MIT license. This means you can use other people’s code, but you must attribute them. State what parts of the code are written by them, and their name and link to the original program in the top comments.', 'If you are copying substantial portions of someone else’s code, or editing it, do so by making a spin-off.']],
            ['AI Usage', ['DK Code Lab is meant for people to share their creations, not the creations of a machine.', 'All AI Usage must be clearly stated in the top comments, mentioning what it helped with and the model used.', 'Don’t: “Credit to AI for some debugging”', 'Do: “Credit to Anthropic’s Claude Haiku 4.5 for fixing a rendering bug from lines 120-144”', 'Any uncredited AI usage will be treated like plagiarism.']],
            ['Disallowed functionality', ['Programs should not be built with the sole purpose of slowing down one’s computer', 'Do not attempt to bypass sandbox restrictions.', 'Programs should not automatically open links.', 'Programs should not port games they do not own.']],
            ['Off-site links', ['All links off site should be relevant.', 'Under no circumstances is attempting to get someone’s socials allowed (minus coding related, like Github). Attempting to do so will result in an immediate ban. No exceptions.']]
        ],
        end: 'Thanks for helping keep DK Code Lab a safe and learning environment!'
    };
    function guidelines(box) {
        box.appendChild(el('h2', { text: 'DK Code Lab guidelines' }));
        box.appendChild(el('p', { text: GUIDELINES.intro }));
        box.appendChild(el('p', { 'class': 'cl-warnline', text: GUIDELINES.warn }));
        GUIDELINES.parts.forEach(function (x) {
            box.appendChild(el('h3', { text: x[0] }));
            box.appendChild(el('ul', {}, x[1].map(function (t) { return el('li', { text: t }); })));
        });
        box.appendChild(el('p', { text: GUIDELINES.end }));
    }

    // ---- [2026-12-17] documentation: docs.txt (see its top for how to add to it) ----
    var docsReady = null;
    function loadDocs() {
        if (!docsReady) docsReady = fetch(CL + 'docs.txt', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
            var out = { pjs: [], p5: [], html: [] }, cat = null;
            t.replace(/\r/g, '').split('\n').forEach(function (line) {
                var l = line.trim();
                if (!l || /^#(?!#)/.test(l)) return;
                var h = /^##\s*(pjs|p5|html)\s+(.+)$/i.exec(l);
                if (h) { cat = { name: h[2].trim(), items: [] }; out[h[1].toLowerCase()].push(cat); return; }
                if (!cat) return;
                var m = /^([^=|]+?)\s*(?:=\s*([a-z0-9]{12})?)?\s*(?:\|\s*(.*))?$/.exec(l);
                if (m) cat.items.push({ name: m[1], id: m[2] || '', about: m[3] || '' });
            });
            return out;
        }).catch(function () { docsReady = null; return null; });
        return docsReady;
    }
    function docsOld(box, format) {
        box.appendChild(el('h2', { text: FMT[format] + ' documentation' }));
        var find = el('input', { 'class': 'cl-input cl-docfind', type: 'search', placeholder: 'Find a function (ellipse, fill...)', 'aria-label': 'Find in the documentation' });
        var list = el('div', { 'class': 'cl-docs' }, [el('p', { 'class': 'cl-wait', text: 'Loading…' })]);
        box.appendChild(find);
        box.appendChild(list);
        loadDocs().then(function (d) {
            list.innerHTML = '';
            var cats = d && d[format];
            if (!cats || !cats.length) { list.appendChild(el('p', { 'class': 'cl-empty', text: 'Documentation for ' + FMT[format] + ' is coming soon.' })); return; }
            var draw = function () {
                var q = find.value.trim().toLowerCase();
                list.innerHTML = '';
                cats.forEach(function (c) {
                    var items = c.items.filter(function (x) { return !q || x.name.toLowerCase().indexOf(q) >= 0; });
                    if (!items.length) return;
                    list.appendChild(el('section', { 'class': 'cl-doccat' }, [el('h3', { text: c.name }), el('div', { 'class': 'cl-docitems' }, items.map(function (x) {
                        return x.id ? el('a', { 'class': 'cl-doc', href: CL + '?p=' + x.id, target: '_blank', rel: 'noopener', title: x.about || 'How to use ' + x.name }, [el('code', { text: x.name }), x.about ? el('span', { text: x.about }) : null])
                            : el('span', { 'class': 'cl-doc soon', title: 'Coming soon' }, [el('code', { text: x.name }), el('span', { text: x.about || 'coming soon' })]);
                    }))]));
                });
                if (!list.firstChild) list.appendChild(el('p', { 'class': 'cl-empty', text: 'Nothing called that yet.' }));
            };
            find.addEventListener('input', draw);
            draw();
        });
    }

    // ---- [2026-12-18] documentation, from the server: a list of entries (a function or an idea),
    // blank until someone's program is approved as its docs. Pages: ?docs=1 (the list), ?doc=ID
    // (an entry: its docs, how to write them), and ?new=pjs&doc=ID (the editor, with the template) ----
    var LIBNAME = { pjs: 'ProcessingJS', p5: 'p5.js', html: 'HTML and CSS', py: 'Python', lua: 'Lua', cpp: 'C++', cs: 'C#' };
    // what the editor starts with for an entry (title, description with the parameters, commented examples)
    function docTemplate(e) {
        var n = e.name, jsCall = /^[A-Za-z_$][\w$]*$/.test(n) ? n : 'name';
        var files;
        if (e.lib === 'pjs') files = { js: '// Documentation: ' + n + '\n// ' + (e.about || 'Say in one line what it does.') + '\n//\n// Usage examples (take away the // to try one):\n//   ' + jsCall + '(a, b);\n//   ' + jsCall + '(a, b, c);\n\nbackground(255, 255, 255);\n\n// Your demo goes here: show ' + n + ' working, with a comment on each line.\n' };
        else if (e.lib === 'py') files = { py: '# Documentation: ' + n + '\n# ' + (e.about || 'Say in one line what it does.') + '\n#\n# Usage examples (take away the # to try one):\n#   (an example here)\n\n# Your demo goes here: show ' + n + ' working, with a comment on each part.\nprint("Hello from the documentation for ' + n.replace(/["\\]/g, '') + '")\n' };
        else if (e.lib === 'lua') files = { lua: '-- Documentation: ' + n + '\n-- ' + (e.about || 'Say in one line what it does.') + '\n--\n-- Usage examples (take away the -- to try one):\n--   (an example here)\n\n-- Your demo goes here: show ' + n + ' working, with a comment on each part.\nprint("Hello from the documentation for ' + n.replace(/["\\]/g, '') + '")\n' };
        else if (e.lib === 'cpp') files = { cpp: '// Documentation: ' + n + '\n// ' + (e.about || 'Say in one line what it does.') + '\n//\n// Usage examples (take away the // to try one):\n//   (an example here)\n\n#include <iostream>\n\nint main() {\n    // Your demo goes here: show ' + n.replace(/[\r\n]/g, ' ') + ' working, with a comment on each part.\n    std::cout << "Hello from the documentation" << std::endl;\n    return 0;\n}\n' };
        else if (e.lib === 'cs') files = { cs: '// Documentation: ' + n + '\n// ' + (e.about || 'Say in one line what it does.') + '\n//\n// Usage examples (take away the // to try one):\n//   (an example here)\n\nusing System;\n\npublic class Program\n{\n    public static void Main()\n    {\n        // Your demo goes here: show ' + n.replace(/[\r\n]/g, ' ') + ' working, with a comment on each part.\n        Console.WriteLine("Hello from the documentation");\n    }\n}\n' };
        else if (e.lib === 'p5') files = { js: '// Documentation: ' + n + '\n// ' + (e.about || 'Say in one line what it does.') + '\n//\n// Usage examples (take away the // to try one):\n//   ' + jsCall + '(a, b);\n//   ' + jsCall + '(a, b, c);\n\nfunction setup() {\n  createCanvas(windowWidth, windowHeight);\n}\n\nfunction windowResized() {\n  resizeCanvas(windowWidth, windowHeight);\n}\n\nfunction draw() {\n  background(240);\n  // Your demo goes here: show ' + n + ' working, with a comment on each line.\n}\n' };
        else files = { html: '<!DOCTYPE html>\n<html>\n<head>\n    <meta charset="utf-8">\n    <title>Documentation: ' + n.replace(/[<>&]/g, '') + '</title>\n</head>\n<body>\n    <!-- Usage example: show ' + n.replace(/[<>&-]/g, '') + ' working here, with a comment on each part. -->\n</body>\n</html>\n', css: '/* Documentation: ' + n.replace(/\*\//g, '') + '\n   ' + (e.about || 'Say in one line what it does.').replace(/\*\//g, '') + '\n   Usage examples: write them as comments, then a demo below. */\n', js: '// (optional) code for your demo\n' };
        return {
            doc: e.id, format: e.lib, files: files,
            title: ('Documentation: ' + n).slice(0, 80),
            description: (n + (e.about ? ': ' + e.about : '') + '\n\nParameters:\n- (name): what it is, and what kind of value (number, color, text...)\n- (name): ...\n\nReturns: (what it gives back, or "nothing")\n\nExamples: see the comments in the code.').slice(0, 2000)
        };
    }
    function docTile(x, tab) {
        var inner = [el('code', { text: x.name }), el('span', { text: x.about || (x.doc ? 'Documented' : 'Blank: write it!') })];
        var cls = 'cl-doc ' + (x.doc ? 'done' : 'blank') + (x.mine === 'pending' ? ' wait' : '');
        // [2026-12-19] a documented entry goes straight to its program (one documentation each); a blank one to the page that says how to write it
        var to = x.doc ? '?p=' + x.doc.id : '?doc=' + encodeURIComponent(x.id);
        function open(to, attrs, kids) {
            return el('a', Object.assign({ href: CL + pretty(to), target: tab ? '_blank' : null, rel: tab ? 'noopener' : null, onclick: tab ? null : function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey || !onLab()) return; e.preventDefault(); go(to); } }, attrs), kids);
        }
        // [2026-12-26] a little picture beside each one (docicons.js: our own drawings)
        var pic = null;
        if (window.DKDocIcon) {
            pic = el('i', { 'class': 'cl-docpic', style: '--hue:' + window.DKDocIcon.hue(x) });
            pic.innerHTML = window.DKDocIcon(x);
        }
        var tile = open(to, { 'class': cls + (pic ? ' has-pic' : ''), title: x.doc ? 'Read the documentation for ' + x.name : 'Blank: write the documentation for ' + x.name },
            [pic, el('div', { 'class': 'cl-doctext' }, inner.concat([x.doc ? (x.lib === 'pjs' ? null : el('b', { 'class': 'cl-docmark', text: 'Documented' })) : x.mine === 'pending' ? el('b', { 'class': 'cl-docmark wait', text: 'Waiting for a check' }) : null, x.pending ? el('b', { 'class': 'cl-docmark wait', text: x.pending + ' to check' }) : null]))]);
        // ([2026-12-24] "Write a better one" isn't under every card: it's on the program a card opens)
        return tile;
    }
    // the entries in groups by category, with a find box and a filter (blank / documented)
    function docList(box, entries, opts) {
        entries.forEach(freshAbout);
        var find = el('input', { 'class': 'cl-input cl-docfind', type: 'search', placeholder: 'Find a function (ellipse, fill...)', 'aria-label': 'Find in the documentation', value: '' });
        var show = el('select', { 'class': 'cl-input cl-docshow', 'aria-label': 'Show' }, [el('option', { value: 'all', text: 'All entries' }), el('option', { value: 'blank', text: 'Blank ones' }), el('option', { value: 'done', text: 'Documented ones' })]);
        var list = el('div', { 'class': 'cl-docs' });
        box.appendChild(el('div', { 'class': 'cl-docbar' }, [find, show]));
        box.appendChild(list);
        var draw = function () {
            var q = find.value.trim().toLowerCase(), f = show.value, cats = [], by = {};
            entries.forEach(function (x) {
                if (q && x.name.toLowerCase().indexOf(q) < 0 && (x.about || '').toLowerCase().indexOf(q) < 0) return;
                if (f === 'blank' && x.doc) return;
                if (f === 'done' && !x.doc) return;
                if (!by[x.cat]) { by[x.cat] = []; cats.push(x.cat); }
                by[x.cat].push(x);
            });
            list.innerHTML = '';
            cats.forEach(function (c) { list.appendChild(el('section', { 'class': 'cl-doccat' }, [el('h3', { text: c }), el('div', { 'class': 'cl-docitems' }, by[c].map(function (x) { return docTile(x, opts && opts.tab); }))])); });
            if (!cats.length) list.appendChild(el('p', { 'class': 'cl-empty', text: q ? 'Nothing called that yet.' : 'Nothing here.' }));
        };
        find.addEventListener('input', draw);
        show.addEventListener('change', draw);
        draw();
    }
    // the Documentation tab under a program: that language's entries (docs.txt if the server can't be reached)
    function docs(box, format) {
        box.appendChild(el('h2', { text: LIBNAME[format] + ' documentation' }));
        var wrap = el('div', {}, [el('p', { 'class': 'cl-wait', text: 'Loading…' })]);
        box.appendChild(wrap);
        S.call('/lab/docs?lib=' + format).then(function (j) {
            wrap.innerHTML = '';
            wrap.appendChild(el('p', { 'class': 'cl-note' }, ['Every entry is a Code Lab program that explains it. Blank ones are waiting for someone to write them. ', el('a', { 'class': 'cl-link', href: CL + pretty('?docs=1&lib=' + format), target: '_blank', rel: 'noopener', text: 'See all the documentation (opens in a new tab)' })]));
            docList(wrap, j.entries, { tab: true });
        }, function () { wrap.innerHTML = ''; docsOld(wrap, format); });
    }
    // ---- [2026-12-19] Contributors: who made Code Lab. The people are named here; each one's documentation is read from the docs list ----
    var LEADS = [['Digitsofpi', 'Lead developer and coowner of Digits & Kineto. Started Code Lab with Kineto.'], ['Kineto', 'Lead developer and coowner of Digits & Kineto. Started Code Lab with Digitsofpi.']];
    // [2026-12-26] moderators (helpers) show no words by their names: the section says what they do.
    // Who they are comes from the server (/lab/team: everyone with the helper role now); MODS is only
    // for when it can't be reached
    var MODS = [['FILIPE', ''], ['CoderGuy', ''], ['Nicolas', '']];
    // ---- [2026-12-19] FAQ: the questions people coming from Khan Academy ask first ----
    var FAQ = [
        ['The basics', [
            ['What is Code Lab?', ['A place to write programs in your browser, run them right away, and share them. You can use ProcessingJS (the one Khan Academy uses), p5.js, plain HTML, CSS and JavaScript, Python, Lua, C++ or C#. Other people can vote, comment, make their own copy (a spin-off) and learn from what you wrote.', 'It is part of Digits & Kineto, a small independent studio. It is free.']],
            ['Is it AI generated?', ['No. While Code Lab was built with the help of AI, it was assited not entirely generated by AI. All content is reviewed and curated by the Digits & Kineto team to ensure quality and accuracy.']],
            ['Is this Khan Academy?', ['No. Code Lab is not made by, connected to, or endorsed by Khan Academy. We built it because many people loved making programs on Khan Academy and wanted a place where that can keep going. Khan Academy is still Khan Academy, and you can use both.']],
            ['Do I need a new account?', ['You need a Digits & Kineto account, the same one used for our games and leaderboards. It is free and works everywhere on the site. There is no second login for Code Lab. You can look at programs without signing in, but you need an account to save, comment, vote and follow people.']],
            ['Who is behind it?', ['Digitsofpi and Kineto build it, with helpers who moderate and a lot of people writing the documentation. See the Contributors page for everyone.']]
        ]],
        ['Coming from Khan Academy', [
            ['Can I bring my Khan Academy programs?', ['Yes. Open one on Khan Academy, copy its code, make a new program here in the same language and paste it in. Plain drawing and logic code usually works as it is. Pictures and sounds that Khan Academy gives you built in (getImage and getSound) come from Code Lab\u2019s own library here, so a few names may need changing. The editor has a picker to help.', 'Please only post programs that are yours, or that you have permission to share, and say so in the top comments if you built on someone else\u2019s work.']],
            ['What is different from Khan Academy?', ['Programs are shared under the MIT license, so anyone can learn from and build on them (with credit). Beyond that:', '\u2022 Subpages: a page for your own news, with Subscribe and Updates, so followers hear when you post something new.', '\u2022 Contests anyone can propose; a moderator checks each one before it opens.', '\u2022 Documentation written by the community, each entry a working program.', '\u2022 Edit a program together with friends, live.', '\u2022 Error Guy, a helper in the editor that explains mistakes in plain words.', '\u2022 Lists never run out: keep scrolling.', '\u2022 Short addresses like /codelab/program/ID, /codelab/subpage/NAME and /codelab/contest/ID.']],
            ['Why is my program a different size?', ['A ProcessingJS program can be any size from 100 to 1000 pixels wide and high: add ?width=600&height=400 to its address, or use the size box in the editor. A p5.js program starts at the size of its window (createCanvas(windowWidth, windowHeight)).']],
            ['What about Python?', ['Python runs basic programs that print their answers and can ask with input(), run in your browser (like Khan Academy, it uses Pyodide). input() works, and so does print(). It can draw with pygame too: start with import pygame, make a window with pygame.display.set_mode((400, 400)), and the picture shows above the printed text (the first run downloads a bit more). Click the picture to use the keyboard. Files aren\'t there yet. Pick Python in New program.']],
            ['Can I use Godot or Unity?', ['Yes. Export your game for the web (Godot 4.3 or newer with Thread Support off; Unity: Build Profiles > Web, with Decompression Fallback ticked) and zip the folder. In Code Lab choose New program, pick Godot or Unity, publish it, then press Upload game. A moderator checks it before others can play it. Up to 80 MB zipped and 250 MB unpacked, 4 games and 160 MB for each account. Saved progress isn\u2019t kept between visits.']],
            ['What about Lua, C++ and C#?', ['They run in your browser too, and print text: Lua 5.4 (print, tables, functions), C++ compiled by Clang 22 with the whole standard library (cout, vector, map, algorithm...), and C# 15 on .NET 11. Press Restart to run. In Lua, io.read() asks you while the program runs (lines typed in the Input box are used first). In C++ and C#, what the program reads (cin, Console.ReadLine) comes from the Input box above the output, one line each. The first time takes a download (Lua about 1 MB, C# about 40 MB, C++ about 30 MB), then it is quick; if a program never ends, Restart throws it away. C# can use top-level statements or a Main method, but console colors and ReadKey don\'t work in the browser. There is no drawing, files or network. Pick one in New program.']],
        ]],
        ['KACL and other places', [
            ['What is KACL (CloverCode), and how is it different?', ['KACL, now called CloverCode, is another community project that grew up around the same time, made by someone else (Arrow) and a different team. We are going separate ways: it has its own accounts, its own servers, its own rules and its own programs, and so do we. Your account and programs on one do not move to the other.', 'It is fine to use both, and we wish them well. We would rather make Code Lab the best it can be than argue about who is better.']],
            ['Will you ever merge with them?', ['Not as things are. Separate projects mean separate rules about moderation, safety and who runs what. If that changes, we will say so here.']]
        ]],
        ['Safety and rules', [
            ['Is it safe to run other people\u2019s programs?', ['Yes. Every program runs in a locked box inside the page. It cannot see your account, your saved details or the rest of the site, and it cannot make connections to other sites on its own.']],
            ['Can I use pictures, sounds and links from other sites?', ['In HTML programs, yes, but they wait for a check first. If your program names a picture, sound, video, script, style or link on another site, Digits, Kineto or a helper looks at it. Until it is approved the thing just does not load (or the link does not open), and nobody else is stopped by it. Links to Code Lab, Khan Academy and GitHub, and code from jsDelivr, Google Fonts and github.io, need no check.']],
            ['What are the rules?', ['Be kind and keep it clean. The Guidelines (link at the bottom of every page) have the full list, including how to say if you used AI. Comments, titles and descriptions are filtered, and a moderator can hide a program or comment. People who break the rules can be banned for a while, or for good.']],
            ['How do I report something?', ['Use the flag button on a program, comment or update. Reporting never bans or deletes anything on its own: a person on the team looks at it and decides.']],
            ['How do I put a profile picture in my program?', ['Use "profile/" and the username. ProcessingJS: image(getImage("profile/Digitsofpi"), 100, 100, 200, 200); In p5.js, give the same name to loadImage().']],
            ['Why does my profile picture take time to show?', ['New profile pictures are checked by a moderator before others see them.']]
        ]],
        ['Help', [
            ['I found a bug, or I have an idea.', ['Tell us at hello@digitsandkineto.com, or simply say so on a comment in one of our pages. Bug reports and ideas are how Code Lab gets better.']],
            ['Can I help?', ['Yes please. Open Documentation, find a blank entry, press it and choose \u201CWrite this\u201D (or open a documented one and press \u201CWrite a better one\u201D). A moderator checks it before it shows for everyone. If it is checked, you get credit for it on the Contributors page. You can also help by reporting bugs and ideas, or by simply being active in the community.']],
        ]]
    ];
    function faqPage() {
        page.classList.remove('is-wide');
        document.title = 'Questions and answers \u00B7 Code Lab';
        root.innerHTML = '';
        root.appendChild(el('h1', { 'class': 'cl-h1', text: 'Questions and answers' }));
        root.appendChild(el('p', { 'class': 'cl-lede', text: 'New here from Khan Academy, or just curious? These are the things people ask first.' }));
        FAQ.forEach(function (sec) {
            var s = el('section', { 'class': 'cl-sec cl-faq' }, [el('h2', { text: sec[0] })]);
            sec[1].forEach(function (qa) {
                s.appendChild(el('details', {}, [el('summary', { text: qa[0] })].concat(qa[1].map(function (t) { return el('p', { text: t }); }))));
            });
            root.appendChild(s);
        });
        root.appendChild(el('p', { 'class': 'cl-note' }, ['Not here? Write to ', el('a', { 'class': 'cl-link', href: 'mailto:hello@digitsandkineto.com', text: 'hello@digitsandkineto.com' }), '.']));
    }
    function contributorsPage() {
        page.classList.remove('is-wide');
        document.title = 'Contributors \u00B7 Code Lab';
        root.innerHTML = '';
        root.appendChild(el('h1', { 'class': 'cl-h1', text: 'Contributors' }));
        root.appendChild(el('p', { 'class': 'cl-lede', text: 'The people who built Code Lab, keep it running and wrote its documentation. Thank you!' }));
        var box = el('div', {});
        root.appendChild(box);
        box.appendChild(el('p', { 'class': 'cl-wait', text: 'Loading\u2026' }));
        var who = LEADS;
        Promise.all(who.map(function (x) { return profileOf(x[0]).catch(function () { return null; }); }).concat([S.call('/lab/docs').then(function (j) { return j.entries || []; }, function () { return []; }), S.call('/lab/team').then(function (j) { return j.helpers || null; }, function () { return null; })])).then(function (r) {
            box.innerHTML = '';
            var docs = r[who.length], team = r[who.length + 1];
            function row(pr, name, what, extra) {
                var left = pr ? avatar(pr, 40) : el('span', { 'class': 'cl-av', text: name.charAt(0).toUpperCase() });
                var top = pr ? nameLink(pr) : el('b', { text: name });
                return el('div', { 'class': 'cl-contrib', style: what || extra ? null : 'align-items:center' }, [left, el('div', { 'class': 'who' }, [top, what ? el('div', { 'class': 'cl-note', text: what }) : null, extra || null])]);
            }
            function section(title, rows, note) {
                var s = el('section', { 'class': 'cl-sec' }, [el('h2', { text: title })]);
                if (note) s.appendChild(el('p', { 'class': 'cl-note', text: note }));
                rows.forEach(function (x) { s.appendChild(x); });
                box.appendChild(s);
            }
            section('Lead developers', LEADS.map(function (x, i) { return row(r[i], x[0], x[1]); }));
            section('Moderators', team ? team.map(function (h) { return row(h, h.name, ''); }) : MODS.map(function (x) { return row(null, x[0], x[1]); }), 'Helps keep Code Lab friendly and functioning.');
            // the documentation: each person's programs (developers and moderators too), from the entries that have one
            var by = {};
            docs.forEach(function (e) { if (e.doc && e.doc.author) { var k = e.doc.author.name; (by[k] = by[k] || { a: e.doc.author, list: [] }).list.push(e); } });
            var people = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, z) { return z.list.length - a.list.length || a.a.name.localeCompare(z.a.name); });
            var total = people.reduce(function (n, x) { return n + x.list.length; }, 0);
            if (people.length) section('Documentation', people.map(function (x) {
                var links = el('div', { 'class': 'cl-contrib-docs' });
                x.list.sort(function (a, z) { return a.name.localeCompare(z.name); }).forEach(function (e) { links.appendChild(link('?p=' + e.doc.id, e.name, 'cl-link')); });
                return row(x.a, x.a.name, x.list.length + (x.list.length === 1 ? ' documentation program' : ' documentation programs'), links);
            }), total + ' documentation programs by ' + people.length + (people.length === 1 ? ' person' : ' people') + ', each one explaining a function or an idea. Pick one to read it.');
            box.appendChild(el('section', { 'class': 'cl-sec' }, [el('h2', { text: 'And everyone else' }), el('p', { 'class': 'cl-note', text: 'Everyone who reported a bug, suggested something, entered a contest, made a program or wrote a comment helped shape Code Lab. Want to help? Write the documentation for an entry that\u2019s still blank, or tell us what\u2019s missing at hello@digitsandkineto.com.' })]));
            if (window.DKNames) DKNames.find(box);
        });
    }
    function docsPage(q) {
        page.classList.remove('is-wide');
        var lib = LIBNAME[q.get('lib')] ? q.get('lib') : 'pjs';
        document.title = 'Documentation \u00B7 Code Lab';
        root.innerHTML = '';
        root.appendChild(el('h1', { 'class': 'cl-h1', text: 'Documentation' }));
        // (every ProcessingJS entry has its program, so it says nothing about blank ones there)
        root.appendChild(el('p', { 'class': 'cl-lede', text: lib === 'pjs' ? 'Each entry is explained by a Code Lab program. Think you can explain one better? Open it and press \u201CWrite a better one\u201D.' : 'Each entry is explained by a Code Lab program. A blank entry is waiting for you: press it, then \u201CWrite this\u201D, and a moderator checks it before it shows as the docs. Documented already? Open it and press \u201CWrite a better one\u201D.' }));
        var tabs = el('div', { 'class': 'cl-tabs', role: 'tablist' });
        Object.keys(LIBNAME).forEach(function (k) { tabs.appendChild(el('button', { type: 'button', role: 'tab', 'aria-selected': String(lib === k), 'class': 'cl-tab' + (lib === k ? ' on' : ''), text: LIBNAME[k], onclick: function () { go('?docs=1&lib=' + k); } })); });
        root.appendChild(tabs);
        var top = el('div', { 'class': 'cl-docstaff' });
        var box = el('div', {}, [el('p', { 'class': 'cl-wait', text: 'Loading…' })]);
        var waiting = el('div', {});
        root.appendChild(top);
        root.appendChild(waiting);
        root.appendChild(box);
        S.call('/lab/docs?lib=' + lib).then(function (j) {
            box.innerHTML = '';
            var n = j.entries.length, d = j.entries.filter(function (x) { return x.doc; }).length;
            if (n - d) box.appendChild(el('p', { 'class': 'cl-note', text: d + ' of ' + n + ' documented, ' + (n - d) + ' blank.' }));
            if (j.staff) {
                top.appendChild(btn('Add an entry', 'go small', function () { entryDialog(null, lib, function (e) { go('?doc=' + encodeURIComponent(e.id)); }); }));
                if (j.pending) top.appendChild(el('span', { 'class': 'cl-tag warn', text: j.pending + ' waiting for a check, in all languages' }));
            }
            docList(box, j.entries, {});
            if (j.staff && j.pending) queueBox(waiting);
        }, function (e) { box.innerHTML = ''; box.appendChild(el('p', { 'class': 'cl-empty', text: errText(e) })); docsOld(box, lib); });
    }
    // everything waiting for a check (staff), each with Approve and Turn down
    function queueBox(parent) {
        var head = el('summary', { text: 'Waiting for a check\u2026' });
        var sec = el('details', { 'class': 'cl-sec cl-queue' }, [head]);
        sec.open = true;
        parent.appendChild(sec);
        S.call('/lab/docs/pending').then(function (j) {
            head.textContent = 'Waiting for a check (' + j.pending.length + ')';
            if (!j.pending.length) sec.appendChild(el('p', { 'class': 'cl-empty', text: 'Nothing waiting.' }));
            j.pending.forEach(function (s) { sec.appendChild(subRow(s, function () { sec.remove(); queueBox(parent); }, true)); });
        }, function (e) { sec.appendChild(el('p', { 'class': 'cl-empty', text: errText(e) })); });
    }
    // one submission: who, which program (opens in a new tab), and for staff the two buttons
    function subRow(s, again, showEntry) {
        var row = el('div', { 'class': 'cl-subrow' });
        row.appendChild(el('div', { 'class': 'cl-subinfo' }, [
            showEntry ? el('b', {}, [link('?doc=' + encodeURIComponent(s.entry), s.entryName || s.entry)]) : null,
            el('span', {}, [' from ', nameLink(s.author), ' \u00B7 ' + ago(s.at) + ' \u00B7 ' + s.state]),
            s.program ? el('a', { 'class': 'cl-link', href: CL + '?p=' + s.program.id, target: '_blank', rel: 'noopener', text: ' \u201C' + s.program.title + '\u201D (opens in a new tab)' }) : el('span', { text: ' (the program is hidden or gone)' }),
            s.current ? el('a', { 'class': 'cl-link', href: CL + '?p=' + s.current, target: '_blank', rel: 'noopener', text: ' \u00B7 would replace this one' }) : null,
            s.note ? el('span', { 'class': 'cl-note', text: ' \u2014 ' + s.note }) : null
        ]));
        if (s.state === 'pending' && again) {
            row.appendChild(el('div', { 'class': 'cl-row' }, [
                btn('Approve', 'go small', function () { noteDialog('Approve it', 'A note for them (optional)', 'Approve', function (note, done, fail) { S.call('/lab/docs/decide', { sid: s.id, approve: true, note: note }).then(function () { done(); toast('Approved: it\u2019s the docs now.'); again(); }, fail); }); }),
                btn('Turn down', 'small', function () { noteDialog('Turn it down', 'Why, and what to fix (they see this)', 'Turn down', function (note, done, fail) { S.call('/lab/docs/decide', { sid: s.id, approve: false, note: note }).then(function () { done(); toast('Turned down.'); again(); }, fail); }); })
            ]));
        }
        return row;
    }
    function noteDialog(title, label, okLabel, fn) {
        dialog(title, function (box, close) {
            var t = el('textarea', { 'class': 'cl-text', maxlength: '300' }), err = el('div', { 'class': 'cl-err' });
            box.appendChild(el('label', { text: label }));
            box.appendChild(t);
            box.appendChild(err);
            box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn(okLabel, 'go', function () { fn(t.value, close, function (e) { err.textContent = errText(e); }); })]));
        });
    }
    // add (e null) or change an entry: staff
    function entryDialog(e, lib, done) {
        dialog(e ? 'Change the entry' : 'Add an entry', function (box, close) {
            var l = el('select', { 'class': 'cl-input' }, Object.keys(LIBNAME).map(function (k) { return el('option', { value: k, text: LIBNAME[k] }); }));
            l.value = lib || 'pjs';
            var n = el('input', { 'class': 'cl-input', maxlength: '40', value: e ? e.name : '', placeholder: 'ellipse, PVector, border-radius\u2026' });
            var c = el('input', { 'class': 'cl-input', maxlength: '40', value: e ? e.cat : '', placeholder: 'Drawing shapes' });
            var a = el('input', { 'class': 'cl-input', maxlength: '120', value: e ? e.about : '', placeholder: 'A short line: what it does (optional)' });
            var err = el('div', { 'class': 'cl-err' });
            if (!e) { box.appendChild(el('label', { text: 'Language' })); box.appendChild(l); }
            box.appendChild(el('label', { text: 'Name' })); box.appendChild(n);
            box.appendChild(el('label', { text: 'Category (it goes with the others of that name)' })); box.appendChild(c);
            box.appendChild(el('label', { text: 'Short line' })); box.appendChild(a);
            box.appendChild(err);
            box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn(e ? 'Save' : 'Add', 'go', function () {
                var body = { name: n.value, cat: c.value, about: a.value };
                if (e) body.id = e.id; else body.lib = l.value;
                S.call(e ? '/lab/docs/entry/edit' : '/lab/docs/entry/new', body).then(function (j) { close(); done(j.entry); }, function (x) { err.textContent = errText(x); });
            })]));
        });
    }
    // send one of your programs as an entry's docs
    function sendDialog(e, done) {
        if (!config.me) return needSignIn('Sign in to send documentation.');
        // [2026-12-19] every page of your programs, not just the newest 30 (CoderGuy made 50 documentation programs and the list stopped at 30)
        function allMine(pg, got) {
            return S.call('/lab/by?id=' + config.me.id + (pg ? '&page=' + pg : '')).then(function (j) {
                got = got.concat(j.programs || []);
                return j.more && pg < 40 ? allMine(pg + 1, got) : got;
            });
        }
        allMine(0, []).then(function (all) {
            var mine = all.filter(function (x) { return !x.hidden && x.format === e.lib; });
            dialog('Send a program for \u201C' + e.name + '\u201D', function (box, close) {
                if (!mine.length) {
                    box.appendChild(el('p', { 'class': 'cl-note', text: 'You have no ' + LIBNAME[e.lib] + ' programs in the lists yet. Press \u201CWrite this\u201D to make one, or show a hidden one, then come back.' }));
                    box.appendChild(el('div', { 'class': 'cl-row' }, [btn('OK', '', close)]));
                    return;
                }
                var sel = el('select', { 'class': 'cl-input' }, mine.map(function (x) { return el('option', { value: x.id, text: x.title }); }));
                var err = el('div', { 'class': 'cl-err' });
                box.appendChild(el('label', { text: 'Your program' }));
                box.appendChild(sel);
                box.appendChild(el('p', { 'class': 'cl-note', text: 'A moderator checks it before it shows as the documentation. Sending another one swaps the one that\u2019s waiting.' }));
                box.appendChild(err);
                box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn('Send it', 'go', function () {
                    S.call('/lab/docs/submit', { entry: e.id, pid: sel.value }).then(function (r) { close(); toast(r.state === 'approved' ? 'It\u2019s the documentation now.' : 'Sent: a moderator will check it.'); done(r.entry); }, function (x) { err.textContent = errText(x); });
                })]));
            });
        }, function (x) { toast(errText(x), true); });
    }
    function docPage(id) {
        page.classList.remove('is-wide');
        root.innerHTML = '<p class="cl-wait">Loading\u2026</p>';
        S.call('/lab/docs/entry?id=' + encodeURIComponent(id)).then(function (j) { drawDoc(j.entry, j.staff); }, function (e) {
            root.innerHTML = '';
            root.appendChild(el('h1', { 'class': 'cl-h1', text: 'Not here' }));
            root.appendChild(el('p', { 'class': 'cl-lede', text: errText(e) }));
            root.appendChild(backLink('?docs=1', 'Documentation'));
        });
    }
    // (the C# entry was written for the old engine: say what is true now, unless a moderator has changed it)
    function freshAbout(e) { if (e && e.id === 'cs/c-in-code-lab' && /older C#/.test(e.about || '')) e.about = 'C# 15 on .NET 11, what doesn\u2019t work in the browser, and how Input works'; }
    function drawDoc(e, staff) {
        freshAbout(e);
        root.innerHTML = '';
        document.title = e.name + ' \u00B7 Documentation \u00B7 Code Lab';
        var again = function (n) { drawDoc(n, staff); };
        root.appendChild(el('p', {}, [backLink('?docs=1&lib=' + e.lib, LIBNAME[e.lib] + ' documentation')]));
        root.appendChild(el('h1', { 'class': 'cl-title' }, [el('code', { text: e.name })]));
        root.appendChild(el('p', { 'class': 'cl-lede', text: (e.cat ? e.cat + ' \u00B7 ' : '') + LIBNAME[e.lib] + (e.about ? ' \u00B7 ' + e.about : '') }));
        var sec = el('section', { 'class': 'cl-sec' }, [el('h2', { text: 'The documentation' })]);
        root.appendChild(sec);
        if (e.doc) {
            sec.appendChild(el('div', { 'class': 'cl-grid cl-docgrid' }, [card(e.doc)]));
            sec.appendChild(el('p', { 'class': 'cl-note' }, ['Written by ', nameLink(e.doc.author), '. ', el('a', { 'class': 'cl-link', href: CL + '?p=' + e.doc.id, text: 'Open it to read the code and run the examples' }), '.']));
        } else sec.appendChild(el('p', { 'class': 'cl-empty', text: 'Blank: nobody has written this one yet.' }));
        var how = el('section', { 'class': 'cl-sec' }, [el('h2', { text: e.doc ? 'Write a better one' : 'Write it' })]);
        root.appendChild(how);
        how.appendChild(el('p', { text: 'Make a Code Lab program that explains ' + e.name + ': what it does, each parameter, and a few commented examples. \u201CWrite this\u201D opens the editor with a template (the title is \u201CDocumentation: ' + e.name + '\u201D, the description lists the parameters). When you publish it, it\u2019s sent to the moderators; when one approves it, it shows here.' }));
        how.appendChild(el('div', { 'class': 'cl-row' }, [
            btn('Write this', 'go', function () { go('?new=' + e.lib + '&doc=' + encodeURIComponent(e.id)); }, 'code'),
            btn('Send a program I already made', '', function () { sendDialog(e, again); })
        ]));
        if (e.mine && e.mine.length) {
            var mine = el('section', { 'class': 'cl-sec' }, [el('h2', { text: 'Yours' })]);
            root.appendChild(mine);
            e.mine.forEach(function (s) {
                var r = subRow(s, null, false);
                if (s.state === 'pending') r.appendChild(btn('Take it back', 'small', function () { S.call('/lab/docs/withdraw', { sid: s.id }).then(function (j) { again(j.entry); }, function (x) { toast(errText(x), true); }); }));
                mine.appendChild(r);
            });
        }
        if (staff) {
            var st = el('section', { 'class': 'cl-sec' }, [el('h2', { text: 'Moderators' })]);
            root.appendChild(st);
            (e.queue || []).forEach(function (s) { st.appendChild(subRow(s, function () { docPage(e.id); }, false)); });
            if (!(e.queue || []).length) st.appendChild(el('p', { 'class': 'cl-note', text: 'Nothing waiting for this entry.' }));
            st.appendChild(el('div', { 'class': 'cl-row' }, [
                btn('Change the entry', 'small', function () { entryDialog(e, e.lib, function (n) { docPage(n.id); }); }),
                e.doc ? btn('Make it blank again', 'small', function () { if (confirm('Take away the documentation for ' + e.name + '? The program stays; the entry goes blank.')) S.call('/lab/docs/clear', { entry: e.id }).then(function (j) { again(j.entry); }, function (x) { toast(errText(x), true); }); }) : null,
                btn('Delete the entry', 'small bad', function () { if (confirm('Delete the entry \u201C' + e.name + '\u201D and what\u2019s waiting for it?')) S.call('/lab/docs/entry/delete', { id: e.id }).then(function () { go('?docs=1&lib=' + e.lib); }, function (x) { toast(errText(x), true); }); })
            ]));
        }
    }
    // the editor with an entry's template: ?new=pjs&doc=ID
    function docTemplatePage(fmt, id) {
        root.innerHTML = '<p class="cl-wait">Loading\u2026</p>';
        S.call('/lab/docs/entry?id=' + encodeURIComponent(id)).then(function (j) {
            var t = docTemplate(j.entry);
            if (t.format !== fmt) return go('?new=' + t.format + '&doc=' + encodeURIComponent(id));
            bench(null, fmt, t);
        }, function (e) { toast(errText(e), true); bench(null, fmt); });
    }

    // ---- [2026-12-17] helpers in the editor, as on Khan Academy: click a number for a slider
    // that changes it (the program changes with it, as you type); click inside the quotes of
    // getImage("...") or getSound("...") (ProcessingJS) for a picker of Code Lab's own pictures
    // and sounds (media.js) ----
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
        // [2027-01-01] Learn's videos show the two arrows or the color picker as the teacher had them
        // (only to look at: they can't be used)
        editor.dkShow = function (color, row, a, b) {
            close();
            var text = editor.getSession().getLine(row).slice(a, b);
            if (color) colorPicker(row, a, b, text.indexOf(',') < 0 ? 'gray' : 'call'); else if (/^-?[\d.]+$/.test(text)) slider(row, a, text);
            if (pop) pop.style.pointerEvents = 'none';
            return pop;
        };
        editor.dkHide = close;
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
                if (mode === 'gray') nums = [nums[0], nums[0], nums[0]]; // (becomes three numbers once it is changed)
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
            hue.addEventListener('input', function () { h = Number(hue.value); if (sat < 0.05) { sat = 1; val = 1; } apply(); }); // (a gray has no color to turn: make it a full one)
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
                if (!k) return;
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
                // [2027-01-01] a gray, like background(220): clicking it, or its number, opens the picker
                var gre = /\b(fill|stroke|background|color|tint)(\s*\(\s*)(\d{1,3})(\s*\))/g, gm;
                while ((gm = gre.exec(line))) {
                    var ga = gm.index + gm[1].length + gm[2].length, gb = ga + gm[3].length;
                    if (pos.column >= gm.index && pos.column <= gb + gm[4].length) return colorPicker(pos.row, ga, gb, 'gray');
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
        // [2027-01-01] getSound( the same, with "retro/coin" and the sounds
        editor.commands.on('afterExec', function (e) {
            if (format !== 'pjs' || e.command.name !== 'insertstring' || e.args !== '(' || fileNow() !== 'js' || !editor.selection.isEmpty()) return;
            var pos = editor.getCursorPosition(), line = editor.getSession().getLine(pos.row);
            var head = line.slice(0, pos.column), rest = line.slice(pos.column);
            var call = /(^|[^\w$.])(getImage|getSound)\($/.exec(head);
            if (!call || rest.charAt(0) !== ')' || /function\s+\w+\($/.test(head)) return;
            var sound = call[2] === 'getSound';
            var tok = editor.getSession().getTokenAt(pos.row, pos.column);
            if (tok && /comment|string|regex/.test(tok.type)) return;
            var name = sound ? 'retro/coin' : 'characters/dash', b = replace(pos.row, pos.column, pos.column, '"' + name + '"');
            // (the ";" too, when the call is the whole line or what a variable is set to)
            if (rest === ')' && /^\s*((var\s+)?[\w$.]+\s*=\s*)?$/.test(head.slice(0, -(call[2].length + 1)))) replace(pos.row, b + 1, b + 1, ';');
            editor.selection.setRange(new Range(pos.row, pos.column + 1, pos.row, b - 1));
            auto = { row: pos.row, a: pos.column + 1, b: b - 1, past: 2 };
            closing = pos.row;
            close();
            picker(sound ? 'snd' : 'img', pos.row, auto.a, auto.b, name, true);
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
        document.addEventListener('mousedown', function (e) { if (pop && !pop.contains(e.target) && !box.querySelector('.cl-editor').contains(e.target)) close(); });
    }

    // ---- [2026-12-17] LIVE EDITING: a program's owner and the people they let edit it type in
    // it together. The server keeps the text everyone shares (scores-lab.js, "live editing"):
    // each change goes there as steps (insert or delete, by character), and comes back to the
    // others. Changes made at the same time are merged the same way here and there
    // (xf: the same code as dash-server/scores-ot.js: change both together) ----
    var OTX = (function () {
        function after(a, b, aWins) {
            if (a.f !== b.f) return [a];
            if (b.i !== undefined) {
                var n = b.i.length;
                if (a.i !== undefined) return [a.p < b.p || (a.p === b.p && aWins) ? a : { f: a.f, p: a.p + n, i: a.i }];
                if (b.p <= a.p) return [{ f: a.f, p: a.p + n, d: a.d }];
                if (b.p >= a.p + a.d) return [a];
                var first = b.p - a.p;
                return [{ f: a.f, p: a.p, d: first }, { f: a.f, p: a.p + n, d: a.d - first }];
            }
            var at = function (x) { return x <= b.p ? x : x >= b.p + b.d ? x - b.d : b.p; };
            if (a.i !== undefined) return [{ f: a.f, p: at(a.p), i: a.i }];
            var st = at(a.p), en = at(a.p + a.d);
            return en > st ? [{ f: a.f, p: st, d: en - st }] : [];
        }
        function xf(A, B, aWins) {
            if (!A.length || !B.length) return [A, B];
            if (A.length > 1) { var x = xf([A[0]], B, aWins), y = xf(A.slice(1), x[1], aWins); return [x[0].concat(y[0]), y[1]]; }
            if (B.length > 1) { var u = xf(A, [B[0]], aWins), v = xf(u[0], B.slice(1), aWins); return [v[0], u[1].concat(v[1])]; }
            return [after(A[0], B[0], aWins), after(B[0], A[0], !aWins)];
        }
        return { xf: xf };
    })();
    var LIVE_COLORS = 6;
    // o: { id, sessions, editor, Range, cursor(), people(list), saved(info), ended(text) }
    function liveSession(o) {
        var cid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36), seq = 0;
        var cs = -1, rev = -1, pv = 0, pending = null, pendingSeq = 0, buffer = [], applying = false, stopped = false;
        var flushT = 0, curT = 0, lastCur = '', savedV = 0, marks = [];
        var meId = config.me ? config.me.id : 0;
        // a change typed here: a step, sent soon (with the others typed meanwhile)
        function local(k, d) {
            if (applying || stopped || rev < 0) return;
            var doc = o.sessions[k].getDocument(), text = d.lines.join(doc.getNewLineCharacter());
            if (!text.length) return;
            var at = doc.positionToIndex(d.start);
            buffer.push(d.action === 'insert' ? { f: k, p: at, i: text } : { f: k, p: at, d: text.length });
            if (!flushT) flushT = setTimeout(flush, 40);
        }
        function flush() {
            flushT = 0;
            if (stopped || pending || !buffer.length || rev < 0) return;
            pending = buffer; buffer = []; pendingSeq = ++seq;
            send({ id: o.id, rev: rev, cid: cid, seq: pendingSeq, ops: pending, cur: o.cursor() });
        }
        function send(body) {
            S.call('/lab/live/op', body, 30000).then(function () {}, function (e) {
                if (stopped) return;
                if (e && e.noAccess) return end(errText(e));
                if (e && (e.reset || e.tooBig)) return join(e.tooBig ? errText(e) : 'Your last change didn’t fit with the others’, so the code was reloaded from the live session.');
                // (no answer: the same change again: the server takes it once)
                setTimeout(function () { if (!stopped && pending && pendingSeq === body.seq) send(body); }, 2000);
            });
        }
        // steps from someone else, into the editor
        function put(steps) {
            applying = true;
            try {
                steps.forEach(function (st) {
                    var ses = o.sessions[st.f];
                    if (!ses) return;
                    var doc = ses.getDocument();
                    if (st.i !== undefined) doc.insert(doc.indexToPosition(st.p), st.i);
                    else doc.remove(o.Range.fromPoints(doc.indexToPosition(st.p), doc.indexToPosition(st.p + st.d)));
                });
            } finally { applying = false; }
        }
        // a change from the room, in order: ours (it arrived) or someone else's (merged with ours not there yet)
        function got(e) {
            if (e.rev <= rev) return;
            if (e.cid === cid) { rev = e.rev; if (pending && e.seq === pendingSeq) { pending = null; flush(); } return; }
            var steps = e.ops;
            if (pending) { var a = OTX.xf(pending, steps, false); pending = a[0]; steps = a[1]; }
            if (buffer.length) { var b = OTX.xf(buffer, steps, false); buffer = b[0]; steps = b[1]; }
            put(steps);
            rev = e.rev;
        }
        // (only the part that differs is replaced: the cursor stays where it was)
        function setText(ses, text) {
            var was = ses.getValue();
            if (was === text) return;
            var a = 0, b = 0;
            while (a < was.length && a < text.length && was.charCodeAt(a) === text.charCodeAt(a)) a++;
            while (b < was.length - a && b < text.length - a && was.charCodeAt(was.length - 1 - b) === text.charCodeAt(text.length - 1 - b)) b++;
            var doc = ses.getDocument();
            doc.replace(o.Range.fromPoints(doc.indexToPosition(a), doc.indexToPosition(was.length - b)), text.slice(a, text.length - b));
        }
        // the steps from the room's text to ours (one part replaced, per file)
        function restoreSteps(files) {
            var out = [];
            Object.keys(files).forEach(function (k) {
                if (!o.sessions[k]) return;
                var was = files[k], text = o.sessions[k].getValue();
                if (was === text) return;
                var a = 0, b = 0;
                while (a < was.length && a < text.length && was.charCodeAt(a) === text.charCodeAt(a)) a++;
                while (b < was.length - a && b < text.length - a && was.charCodeAt(was.length - 1 - b) === text.charCodeAt(text.length - 1 - b)) b++;
                if (was.length - b > a) out.push({ f: k, p: a, d: was.length - b - a });
                if (text.length - b > a) out.push({ f: k, p: a, i: text.slice(a, text.length - b) });
            });
            return out;
        }
        function reset(j, msg) {
            pending = null; buffer = [];
            applying = true;
            try { Object.keys(j.files || {}).forEach(function (k) { if (o.sessions[k]) setText(o.sessions[k], j.files[k]); }); } finally { applying = false; }
            rev = j.rev;
            if (msg) toast(msg, true);
            people(j);
        }
        function people(j) {
            pv = j.pv;
            // [2026-12-19] the chat of the people editing it: the ones we haven't seen
            // (a restarted server counts its chat from 1 again: without this, new messages look already seen until a reload)
            var again = typeof j.cs === 'number' && j.cs < cs;
            if (again) { cs = 0; pv = -1; if (o.chatReset) o.chatReset(); }
            if (j.chat && o.chat) { var fresh = j.chat.filter(function (m) { return m.seq > cs; }); if (fresh.length) o.chat(fresh); }
            if (!again && typeof j.cs === 'number') cs = Math.max(cs, j.cs);
            if (j.saved && j.saved.v > savedV) { if (savedV) o.saved(j.saved); savedV = j.saved.v; }
            o.people(j.people || []);
            drawCursors(j.people || []);
        }
        function drawCursors(list) {
            marks.forEach(function (m) { m.s.removeMarker(m.id); });
            marks = [];
            list.forEach(function (x) {
                if (x.id === meId || !x.cur || !o.sessions[x.cur.f]) return;
                var ses = o.sessions[x.cur.f];
                var c = x.cur.c, r = Math.min(x.cur.r, ses.getLength() - 1);
                marks.push({ s: ses, id: ses.addMarker(new o.Range(r, c, r, c + 1), 'cl-rcur cl-rc' + (x.color % LIVE_COLORS), 'text', true) });
                marks.push({ s: ses, id: ses.addMarker(new o.Range(r, 0, r, 1), 'cl-rline cl-rc' + (x.color % LIVE_COLORS), 'fullLine', false) });
            });
        }
        var polling = false;
        function poll() {
            if (stopped || polling) return;
            polling = true;
            S.call('/lab/live?id=' + o.id + '&rev=' + rev + '&pv=' + pv + (cs >= 0 ? '&cs=' + cs : ''), undefined, 40000).then(function (j) {
                polling = false;
                if (stopped) return;
                if (j.reset) return join('Out of step with the others: the code was reloaded from the live session.');
                else (j.ops || []).forEach(got);
                people(j);
                setTimeout(poll, 150); // (a moment first: changes made meanwhile come together)
            }, function (e) {
                polling = false;
                if (stopped) return;
                if (e && e.noAccess) return end(errText(e));
                setTimeout(poll, 3000);
            });
        }
        function join(msg) {
            var was = rev >= 0;
            S.call('/lab/live?id=' + o.id + '&join=1', undefined, 30000).then(function (j) {
                if (stopped) return;
                savedV = j.saved ? j.saved.v : 0;
                // (back after the room went, and nobody's changed the new one: what we have goes
                // in, so changes nobody saved aren't lost; if someone was first, theirs comes)
                var put = was && j.fresh ? restoreSteps(j.files) : [];
                if (put.length) {
                    rev = j.rev; pending = put; buffer = []; pendingSeq = ++seq;
                    people(j);
                    S.call('/lab/live/op', { id: o.id, rev: rev, cid: cid, seq: pendingSeq, ops: put, restore: true }, 30000).catch(function (e) { if (!stopped) join(e && e.reset ? null : 'The live session restarted: the code was reloaded.'); });
                } else reset(j, msg);
                if (!polling) poll();
            }, function (e) { if (!stopped) { if (e && e.noAccess) end(errText(e)); else setTimeout(function () { join(msg); }, 3000); } });
        }
        // where your cursor is, for the others (at most every quarter second)
        function moved() {
            if (stopped || curT) return;
            curT = setTimeout(function () {
                curT = 0;
                var cu = o.cursor(), k = JSON.stringify(cu);
                if (k === lastCur || stopped || rev < 0) return;
                lastCur = k;
                S.call('/lab/live/cursor', { id: o.id, cur: cu }).catch(function () {});
            }, 250);
        }
        o.editor.on('changeSelection', moved);
        o.editor.on('changeSession', moved);
        function stop() {
            stopped = true;
            clearTimeout(flushT); clearTimeout(curT);
            o.editor.off('changeSelection', moved);
            o.editor.off('changeSession', moved);
            marks.forEach(function (m) { m.s.removeMarker(m.id); });
            marks = [];
        }
        function end(text) { stop(); o.ended(text); }
        join();
        return {
            local: local, stop: stop, busy: function () { return !!(pending || buffer.length); },
            say: function (text) { return S.call('/lab/live/chat', { id: o.id, text: text }); }
        };
    }

    // ---- the workbench: a program (p) or a new one (fmt) ----
    function bench(p, fmt, tpl) {
        page.classList.add('is-wide');
        root.innerHTML = '';
        var format = p ? p.format : fmt;
        var lesson = tpl && tpl.lesson; // [2026-12-26] a Learn lesson in this editor (learn/lesson.js)
        var saved = p ? p.files : null;
        var start = p ? p.files : tpl ? tpl.files : (draft(fmt) || START[fmt]);
        var files = {};
        FILES[format].forEach(function (k) { files[k] = String(start[k] || ''); });
        // (a ProcessingJS program's canvas: 400, 500 or 600 wide and high)
        var canvas = p ? (p.canvas || { w: 400, h: 400 }) : (start.canvas && start.canvas.w >= CANVAS_MIN && start.canvas.w <= CANVAS_MAX && start.canvas.h >= CANVAS_MIN && start.canvas.h <= CANVAS_MAX ? start.canvas : { w: 400, h: 400 });
        var asked = format === 'pjs' ? sizeAsked() : null;
        var sameStart = FILES[format].every(function (k) { return files[k] === String(START[format][k] || ''); }) && sameCanvas(canvas, START[format].canvas || { w: 400, h: 400 });
        // [2026-12-20] a new program of this kind that was left unsaved in this browser comes back as it was, with a
        // button to forget it. While it is the starting code unchanged (not typed in yet), the editor saves nothing,
        // so the next visit starts fresh (see keepDraft).
        var restored = !p && !tpl && !!draft(fmt) && !sameStart;
        if (asked) canvas = { w: asked.w || canvas.w, h: asked.h || canvas.h };
        // (a draft that came back counts as unsaved: leaving it, other than with Forget it, asks first)
        var dirty = restored;

        // the top: title, author, credit
        var head = el('div', { 'class': 'cl-head' });
        root.appendChild(head);
        function drawHead() {
            head.innerHTML = '';
            if (lesson) return void head.appendChild(lesson.head);
            if (!p) {
                head.appendChild(el('h1', { 'class': 'cl-title', text: 'New ' + FMT[format] + ' program' }));
                head.appendChild(el('div', { 'class': 'cl-by', text: signedIn() ? 'Not saved yet: press Publish to save it to your account.' : 'Not saved yet. Sign in to publish it.' }));
                return;
            }
            var title = el('h1', { 'class': 'cl-title', text: p.title });
            head.appendChild(staffNow() ? el('div', { 'class': 'cl-titlerow' }, [title, staffDots()]) : title);
            head.appendChild(el('div', { 'class': 'cl-by' }, [
                avatarLink(p.author, 22), nameLink(p.author), el('span', { text: '· ' + FMT[p.format] + ' · ' + (p.up !== p.at ? 'updated ' + ago(p.up) : ago(p.at)) }),
                p.hidden ? el('span', { 'class': 'cl-tag warn', text: p.waiting ? 'waiting for a moderator' : p.modHidden ? 'hidden by a moderator' : 'hidden' }) : null
            ]));
            // [2026-12-21] an entry's documentation: anyone can send a better one for a moderator to compare
            if (p.docFor) head.appendChild(el('div', { 'class': 'cl-credit cl-docfor' }, [
                el('span', {}, ['The documentation for ', link('?doc=' + encodeURIComponent(p.docFor.id), p.docFor.name), '. Can you explain it better?']),
                btn('Write a better one', 'small', function () { go('?doc=' + encodeURIComponent(p.docFor.id)); })
            ]));
            if (p.parent) head.appendChild(el('div', { 'class': 'cl-credit' }, ['Spin-off of ', p.parent.gone ? el('b', { text: p.parent.title }) : link('?p=' + p.parent.id, p.parent.title), ' by ' + p.parent.name + (p.parent.gone ? ' (deleted)' : '')]));
            if (p.origin) head.appendChild(el('div', { 'class': 'cl-credit' }, ['Originally ', link('?p=' + p.origin.id, p.origin.title), ' by ' + p.origin.name]));
            // [2026-12-24] a request to edit it with them: nothing changes until you say yes
            if (p.invited) {
                var answer = function (yes) {
                    S.call('/lab/collab/answer', { id: p.id, yes: yes }).then(function (j) {
                        setEditors(j.program); drawActions();
                        toast(yes ? 'You’re in: you can edit it with them now.' : 'Turned down.');
                    }, function (e) { toast(errText(e), true); });
                };
                head.appendChild(el('div', { 'class': 'cl-credit cl-invite' }, [
                    el('span', {}, [nameLink(p.author), ' wants you to edit this with them.']),
                    btn('Accept', 'small go', function () { answer(true); }),
                    btn('No thanks', 'small', function () { answer(false); })
                ]));
            }
            // ([2026-12-17] the people who edit it with its owner)
            if (p.editors && p.editors.length) {
                var wth = el('div', { 'class': 'cl-credit' }, ['Made together with ']);
                p.editors.forEach(function (x, i) { if (i) wth.appendChild(document.createTextNode(i === p.editors.length - 1 ? ' and ' : ', ')); wth.appendChild(nameLink(x)); });
                head.appendChild(wth);
            }
            // [2026-12-17] the creator's subpage, if they have one: a button to it (or, on it,
            // what it is), and Subscribe
            if (subInfo && subInfo.s.program) head.appendChild(subChip(subInfo, subInfo.s.pid === p.id, function () { tab = 'updates'; drawBelow(); below.scrollIntoView({ behavior: 'smooth' }); }));
        }
        var subInfo = null;
        function loadSub() {
            if (!p) return;
            profileOf(p.author.name).then(function (pr) {
                if (!head.isConnected) return;
                subInfo = pr && pr.sub ? { pr: pr, s: pr.sub } : null;
                if (subInfo && subInfo.s.pid === p.id && location.hash === '#updates') tab = 'updates';
                drawHead();
                drawBelow();
                if (tab === 'updates' && location.hash === '#updates') below.scrollIntoView();
            });
        }
        function isSubpage() { return !!(p && subInfo && subInfo.s.pid === p.id && subInfo.s.program); }
        drawHead();

        // the editor and the program side by side
        var tabs = el('div', { 'class': 'cl-files' });
        var edBox = el('div', { 'class': 'cl-editor', 'aria-label': 'Code editor' });
        var holder = el('div', { 'class': 'cl-preview' + (format === 'html' ? ' html' : '') });
        var consoleBox = el('div', { 'class': 'cl-console', 'aria-live': 'polite', tabindex: '0', title: 'Click here, then Ctrl+A to select everything the program printed' });
        consoleBox.addEventListener('keydown', function (e) {
            if (!(e.ctrlKey || e.metaKey) || e.altKey || String(e.key).toLowerCase() !== 'a') return;
            e.preventDefault();
            var all = document.createRange(), sel = window.getSelection();
            all.selectNodeContents(consoleBox);
            sel.removeAllRanges();
            sel.addRange(all);
        });
        var auto = el('input', { type: 'checkbox' });
        try { auto.checked = localStorage.getItem('dk-codelab-auto') !== '0'; } catch (e) { auto.checked = true; }
        auto.addEventListener('change', function () { try { localStorage.setItem('dk-codelab-auto', auto.checked ? '1' : '0'); } catch (e) {} });
        var toolbar = el('div', { 'class': 'cl-tools' });
        var side = el('div', { 'class': 'cl-side' }, [holder, toolbar, consoleBox]);
        var edWrap = el('div', { 'class': 'cl-edwrap' }, [FILES[format].length > 1 ? tabs : null, edBox]);
        var split = el('div', { 'class': 'cl-split', role: 'separator', 'aria-orientation': 'vertical', tabindex: '0', title: 'Drag to make the program bigger or smaller (double-click: back to normal)', 'aria-label': 'Resize the program' });
        var benchEl = el('div', { 'class': 'cl-bench' }, [edWrap, split, side]);
        root.appendChild(benchEl);
        // [2026-12-20] the code of a new program from this browser that is still here: say so, with a button to forget it
        if (restored) {
            var fresh = function () { dirty = false; discard(); go('?new=' + format); };
            benchEl.insertBefore(el('div', { 'class': 'cl-note cl-draftnote', role: 'status' }, [
                'Your last new ' + FMT[format] + ' program is still here, as you left it. It stays in this browser until you publish it or leave.',
                ' ', el('button', { type: 'button', 'class': 'cl-link', onclick: function () { if (window.confirm('Forget it and start a fresh program?')) fresh(); } }, ['Forget it'])
            ]), benchEl.firstChild);
        }
        var below = el('div', { 'class': 'cl-below' });
        root.appendChild(below);

        // a ProcessingJS canvas bigger than the space: shown smaller (the program sees its size)
        function fit() {
            var f = holder.querySelector('iframe');
            var old = !(window.CSS && CSS.supports && CSS.supports('aspect-ratio', '1'));
            if (format !== 'pjs') {
                // ([2026-12-23] without aspect-ratio (older iPads) the stacked layout gave the box no height, so no canvas)
                if (old && format !== 'html' && holder.clientWidth) holder.style.height = holder.clientWidth + 'px';
                return;
            }
            holder.style.aspectRatio = canvas.w + ' / ' + canvas.h;
            holder.style.height = old && holder.clientWidth ? (holder.clientWidth * canvas.h / canvas.w + holder.offsetHeight - holder.clientHeight) + 'px' : 'auto';
            if (!f) return;
            var k = holder.clientWidth / canvas.w;
            f.style.width = canvas.w + 'px';
            f.style.height = canvas.h + 'px';
            f.style.transform = Math.abs(k - 1) > 0.002 ? 'scale(' + k + ')' : '';
            f.style.transformOrigin = '0 0';
        }
        if (window.ResizeObserver) new ResizeObserver(fit).observe(holder);
        // [2026-12-19] the strip between the editor and the program drags (and the arrow keys move it): the program's width is kept in
        // this browser, and its shape stays as the canvas's
        var SIDE_KEY = 'dk-codelab-side', SIDE_DEF = 402;
        function setSide(px, keep) {
            var max = Math.max(SIDE_DEF, benchEl.clientWidth - 360);
            px = Math.max(240, Math.min(max, Math.round(px)));
            benchEl.style.setProperty('--cl-side', px + 'px');
            if (!keep) { try { localStorage.setItem(SIDE_KEY, String(px)); } catch (e) {} }
            fit();
            if (editor && editor.resize) editor.resize();
        }
        function sideNow() { return parseInt(benchEl.style.getPropertyValue('--cl-side'), 10) || SIDE_DEF; }
        try { var sv = Number(localStorage.getItem(SIDE_KEY)); if (sv) setSide(sv, true); } catch (e) {}
        split.addEventListener('pointerdown', function (e) {
            if (e.button) return;
            e.preventDefault();
            split.setPointerCapture(e.pointerId);
            benchEl.classList.add('dragging');
            var right = benchEl.getBoundingClientRect().right, half = split.offsetWidth / 2;
            var move = function (ev) { setSide(right - ev.clientX - half); };
            var up = function () { benchEl.classList.remove('dragging'); split.removeEventListener('pointermove', move); split.removeEventListener('pointerup', up); split.removeEventListener('pointercancel', up); };
            split.addEventListener('pointermove', move); split.addEventListener('pointerup', up); split.addEventListener('pointercancel', up);
        });
        split.addEventListener('dblclick', function () { try { localStorage.removeItem(SIDE_KEY); } catch (e) {} setSide(SIDE_DEF, true); });
        split.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowLeft') { e.preventDefault(); setSide(sideNow() + 24); }
            else if (e.key === 'ArrowRight') { e.preventDefault(); setSide(sideNow() - 24); }
            else if (e.key === 'Home' || e.key === 'Escape') { e.preventDefault(); try { localStorage.removeItem(SIDE_KEY); } catch (er) {} setSide(SIDE_DEF, true); }
        });
        if (window.ResizeObserver) new ResizeObserver(function () { setSide(sideNow(), true); }).observe(benchEl);

        var editor = null, sessions = {}, pickFile = null, lastGuy = '';
        var problems = [], flags = flagsOf(files.js), checks = 0;
        var guy = errorGuy(lesson ? lesson.guyHost : side, format, function (pr) {
            if (!editor) return;
            if (pickFile && sessions[pr.file]) pickFile(pr.file);
            editor.gotoLine(pr.line, Math.max(0, (pr.col || 1) - 1), true);
            editor.focus();
        }, null, lesson ? null : consoleBox, function (kind, pr, list) {
            // the missing ; at the end of a line (every one, from the bottom up, if there are more)
            if (kind !== 'semi' || !editor) return;
            var done = 0;
            list.slice().sort(function (a, z) { return z.line - a.line; }).forEach(function (x) {
                var s = sessions[x.file]; if (!s) return;
                var row = x.line - 1, ln = s.getLine(row), m = /^(.*?[^\s])(\s*\/\/[^"'`]*)?\s*$/.exec(ln);
                if (!m || /;\s*$/.test(m[1])) return;
                s.insert({ row: row, column: m[1].length }, ';');
                done++;
            });
            if (done) { editor.focus(); toast(done === 1 ? 'Added the ;' : 'Added ' + done + ' ;'); }
        });
        if (lesson) guy = lesson.wrap(guy);
        var R = runner(holder, consoleBox, format, {
            restart: function () { run(); },
            names: function (list) { var had = !!namesOf(format); setNames(format, list); if (!had) check(); },
            // (a mistake while it runs: Error Guy says it too, unless he has something already)
            error: function (d) {
                if (flags.ignore || problems.length) return;
                guy.show([{ file: SINGLE[format] ? FILES[format][0] : format === 'html' ? (d.file === 'html' ? 'html' : 'js') : 'js', line: d.line, text: 'Something went wrong while it ran: ' + String(d.message || 'an error') }]);
            },
            live: function (result) { if (result === 'swapped' && !problems.length) guy.hide(); if (dragSent) { dragSent = 0; if (dragMore) dragApply(); } },
            frame: function () { fit(); },
            storeKey: function () { return p ? p.id : 'new-' + format; },
            build: function () { return p && p.build ? p.build : null; },
            made: function () { return !p || !!p.mine; },
            info: aboutProgram,
            load: loadAbout
        });
        var ran = ''; // (the code the program is running)
        // ([2026-12-24] and who is running it, to fill in a player's name: the username and the nickname (display name), nothing else)
        function aboutProgram() {
            var me = meNow(), viewer = me ? { user: me.name, nick: shownName(me) } : {};
            return Object.assign(viewer, p ? { id: p.id, title: p.title, author: p.author ? shownName(p.author) : '', votes: p.votes, spinoffs: p.spinoffs, comments: p.comments, commentList: aboutComments.id === p.id ? aboutComments.list : [] } : {});
        }
        // Program.getComments(): the comments anyone can read, fetched only for a program that asks for them
        onComments = function (id, list) { if (p && p.id === id) { keepComments(id, list); R.info(); } };
        var aboutComments = { id: '', at: 0, list: [] };
        function keepComments(id, got) {
            var one = function (c) { return { author: c.author ? shownName(c.author) : '', text: String(c.text || '').slice(0, 2000), type: c.kind === 'question' ? 'question' : 'tip', votes: c.score || 0, time: c.at || 0, replies: (c.replies || []).slice(0, 20).map(one) }; };
            aboutComments = { id: id, at: Date.now(), list: (got || []).slice(0, 100).map(one) };
        }
        function loadAbout() {
            if (!p || !/getComments/.test(JSON.stringify(files)) || (aboutComments.id === p.id && Date.now() - aboutComments.at < 30000)) return Promise.resolve();
            var id = p.id;
            return S.call('/lab/comments?id=' + id).then(function (j) { keepComments(id, j.comments); }, function () {});
        }
        function run() {
            ran = JSON.stringify(files);
            if (!problems.length) guy.hide();
            keepDraft(true);
            R.run(files, format === 'pjs' ? canvas : null);
        }
        // Error Guy reads the code: the problems (or none), and he says the first
        function check() {
            var n = ++checks;
            return lint(files, format).then(function (list) {
                if (n !== checks) return null; // (typed on meanwhile: a newer check is coming)
                flags = flagsOf(files.js);
                problems = flags.ignore ? [] : list;
                annotate();
                if (problems.length) guy.show(problems); else guy.hide();
                if (lesson && !problems.length) lesson.checked(files.js);
                return problems;
            });
        }
        // the problems marked in the editor's margin
        function annotate() {
            FILES[format].forEach(function (k) {
                if (sessions[k]) sessions[k].setAnnotations(problems.filter(function (x) { return x.file === k && x.line; }).map(function (x) { return { row: x.line - 1, column: Math.max(0, (x.col || 1) - 1), text: x.text, type: 'error' }; }));
            });
        }
        // [2026-12-26] while a number or a color is dragged, every step goes straight into the program (Error Guy
        // looks once it stops). One step at a time: the next is sent when the program has drawn the last
        var dragSent = 0, dragMore = false;
        function dragApply() {
            if (!(lesson || auto.checked) || SINGLE[format] || format === 'html') return; // (a lesson is always live)
            if (dragSent && Date.now() - dragSent < 700) { dragMore = true; return; }
            dragMore = false;
            var now = JSON.stringify(files);
            if (now !== ran && R.update(files, true)) { ran = now; dragSent = Date.now(); }
        }
        // an edit: checked first; with no problems, into the running program (or run again)
        // ([2026-12-18] was named live, the same as the editing-together session below: a var live = null
        // there replaced it, so an edit never reached Error Guy or the running program)
        function afterEdit() {
            check().then(function (list) {
                if (list === null || list.length || !(lesson || auto.checked)) return;
                if (SINGLE[format]) return; // (Python, Lua and C# run when Restart is pressed: loading them takes a moment)
                var now = JSON.stringify(files);
                if (now === ran) return; // (undone, or typed back: nothing to restart)
                if (format === 'html' || !R.update(files)) run(); else ran = now;
            });
        }
        // [2026-12-20] (kept while it is typed in, changed in the settings or run: so a program typed in, then run
        // before it is published, is still there if the page is reloaded or closed)
        function keepDraft(force) {
            if (p || tpl || (!force && sameStart)) return;
            try { localStorage.setItem(DRAFT(format), JSON.stringify(Object.assign({ canvas: canvas }, files))); } catch (e) {}
        }
        // [2026-12-20] a new program is unsaved only once it differs from the starting code (the starting code is the same on
        // every visit, nothing to keep); any change to a published program is unsaved
        function isDirty() {
            if (!p) return !FILES[format].every(function (k) { return files[k] === String(START[format][k] || ''); }) || !sameCanvas(canvas, START[format].canvas || { w: 400, h: 400 });
            return FILES[format].some(function (k) { return files[k] !== saved[k]; }) || (format === 'pjs' && !(asked && sameCanvas(canvas, { w: asked.w || (p.canvas ? p.canvas.w : 400), h: asked.h || (p.canvas ? p.canvas.h : 400) })) && !sameCanvas(canvas, p.canvas));
        }
        var timer = null;
        function changed() {
            FILES[format].forEach(function (k) { if (sessions[k]) files[k] = sessions[k].getValue(); });
            dirty = isDirty();
            keepDraft();
            if (lesson) lesson.changed(files.js);
            drawActions();
            clearTimeout(timer);
            // (with others here, their typing arrives in bursts: wait until everyone has paused)
            timer = setTimeout(afterEdit, live && lastPeople.length > 1 ? 1500 : 350);
        }
        // [2026-12-20] folded parts (//{ ... //} and { } blocks) stay folded after a reload.
        // [2026-12-24] Save and Publish keep them with the program too, so everyone who opens it sees them closed.
        // In this browser, your own folding wins until the saved folds change.
        var foldsReady = {}, foldDirty = false;
        // the first line of every folded part, also of the ones inside another folded part
        function foldRows(session) {
            var rows = [];
            (function walk(list, base) {
                list.forEach(function (f) { rows.push(base + f.start.row); if (f.subFolds) walk(f.subFolds, base + f.start.row); });
            })(session.getAllFolds(), 0);
            return rows.sort(function (a, b) { return a - b; });
        }
        function savedRows(k) { return (p && p.folds && p.folds[k]) || []; }
        function foldsNow() {
            var out = {};
            FILES[format].forEach(function (k) { var r = sessions[k] && foldsReady[k] ? foldRows(sessions[k]) : savedRows(k); if (r.length) out[k] = r; });
            return out;
        }
        function checkFolds() {
            var d = !!(p && editable() && FILES[format].some(function (k) { return foldsReady[k] && String(foldRows(sessions[k])) !== String(savedRows(k)); }));
            if (d !== foldDirty) { foldDirty = d; drawActions(); }
        }
        function keepFolds(session, k) {
            var FK = p && p.id ? 'dk-codelab-folds:' + p.id + ':' + k : null, t = 0;
            // (the language's folding loads a moment after the session is made: put them back when it has, then keep saving)
            var restore = function () {
                if (foldsReady[k]) return;
                try {
                    var rows = savedRows(k), kept = FK && JSON.parse(localStorage.getItem(FK) || 'null');
                    if (Array.isArray(kept)) { if (!rows.length) rows = kept; }
                    else if (kept && kept.base === String(rows)) rows = kept.rows;
                    // (from the bottom up, so a part inside another is folded before the one around it)
                    rows.slice().sort(function (a, b) { return b - a; }).forEach(function (row) {
                        if (typeof row !== 'number' || session.getFoldAt(row, session.getLine(row).length)) return;
                        var r = session.getFoldWidgetRange(row);
                        if (r) session.addFold('...', r);
                    });
                } catch (e) {}
                foldsReady[k] = true;
                checkFolds();
            };
            session.once('changeMode', function () { setTimeout(restore, 0); });
            setTimeout(restore, 2500);
            var keep = function () {
                if (!foldsReady[k]) return;
                clearTimeout(t);
                t = setTimeout(function () {
                    if (!foldsReady[k]) return;
                    if (FK) try { localStorage.setItem(FK, JSON.stringify({ base: String(savedRows(k)), rows: foldRows(session) })); } catch (e) {}
                    checkFolds();
                }, 500);
            };
            session.on('changeFold', keep);
            session.on('change', keep);
        }
        if (EMBED[format]) {
            edBox.className = 'cl-editor cl-embednote';
            edBox.appendChild(el('p', { 'class': 'cl-embedhead', text: FMT[format] + ' games have no code to edit here.' }));
            if (!p || p.mine) edBox.appendChild(el('p', { text: 'Make the game in ' + FMT[format] + ', export it for the web, and upload the .zip with the Upload game button. A moderator looks at each upload before other people can play it.' }));
            edBox.appendChild(el('p', { text: 'Saved progress isn\u2019t kept: a game starts fresh each time it\u2019s opened.' }));
            // (no editor will load to start the preview, so start it here, once the page is up)
            setTimeout(function () { if (edBox.isConnected) run(); }, 0);
        } else loadAce().then(function (ace) {
            if (!edBox.isConnected) return;
            editor = ace.edit(edBox, { theme: aceTheme(), fontSize: 14, tabSize: indentPref(), useSoftTabs: true, showPrintMargin: false, wrap: wrapPref() });
            FILES[format].forEach(function (k) {
                var mode = k === 'js' ? 'javascript' : k === 'py' ? 'python' : k === 'cpp' ? 'c_cpp' : k === 'cs' ? 'csharp' : k;
                sessions[k] = ace.createEditSession(files[k], 'ace/mode/' + mode);
                sessions[k].setUseWorker(false); // (Error Guy checks it instead)
                sessions[k].setTabSize(indentPref()); sessions[k].setUseSoftTabs(true);
                sessions[k].setUseWrapMode(wrapPref());
                sessions[k].setNewLineMode('unix'); // ([2026-12-17] the same text everywhere, for live editing)
                sessions[k].on('change', function (d) { if (live) live.local(k, d); });
                sessions[k].on('change', changed);
                keepFolds(sessions[k], k);
                if (FILES[format].length > 1) tabs.appendChild(el('button', { type: 'button', 'class': 'cl-file', 'data-k': k, text: FILE_NAMES[k], onclick: function () { pick(k); } }));
            });
            function pick(k, quiet) {
                editor.setSession(sessions[k]);
                [].forEach.call(tabs.children, function (b) { b.classList.toggle('on', b.getAttribute('data-k') === k); });
                if (!quiet) editor.focus();
            }
            pickFile = pick;
            pick(FILES[format][0], true); // (not focused: the page stays where it is)
            annotate();
            helpers(ace, editor, edWrap, format, fileNow);
            semiOnEnter(editor, format);
            editor.dkDrag = dragApply;
            AceRange = ace.require('ace/range').Range;
            if (lesson) lesson.editor(editor, edBox, { bench: benchEl, holder: holder });
            startLive();
            var findKey = function (e) {
                if (!edBox.isConnected) { document.removeEventListener('keydown', findKey, true); return; }
                if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || String(e.key).toLowerCase() !== 'f') return;
                var at = e.target, box = edBox.getBoundingClientRect();
                if (at && !edBox.contains(at) && /^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName)) return; // (someone typing elsewhere)
                if (box.bottom < 80 || box.top > window.innerHeight - 80) return; // (the code isn't on the screen: the page's own find)
                e.preventDefault(); e.stopPropagation();
                editor.execCommand('find');
            };
            document.addEventListener('keydown', findKey, true);
        }, function (e) { edBox.textContent = errText(e); });
        function fileNow() { return FILES[format].filter(function (k) { return sessions[k] === editor.getSession(); })[0]; }

        // ---- [2026-12-17] live editing, when the program has people editing it with its owner ----
        var live = null, AceRange = null;
        var liveBar = el('div', { 'class': 'cl-livebar', hidden: true });
        edWrap.insertBefore(liveBar, edWrap.firstChild);
        function editable() { return !!(p && (p.mine || p.collab)); }
        function startLive() {
            if (live || !editor || !AceRange || !editable() || !(p.editors && p.editors.length)) return;
            live = liveSession({
                id: p.id, sessions: sessions, editor: editor, Range: AceRange,
                cursor: function () { var c = editor.getCursorPosition(); return { f: fileNow(), r: c.row, c: c.column }; },
                people: drawLive, chat: chatAdd, chatReset: function () { chatSeen = -1; },
                saved: function (x) {
                    if (config.me && x.by === config.me.name) return;
                    p.v = x.v;
                    saved = JSON.parse(JSON.stringify(files));
                    dirty = isDirty();
                    drawActions();
                    toast(x.by + ' saved it.');
                },
                ended: function (text) { live = null; drawLive([]); p.collab = false; drawActions(); toast(text || 'Live editing ended.', true); }
            });
            liveBar.hidden = false;
        }
        function stopLive() { if (live) live.stop(); live = null; drawLive([]); }
        // [2026-12-19] a chat for the people editing together (kept while the live session is there)
        var chatBox = el('div', { 'class': 'cl-chat', hidden: true }), chatLog = el('div', { 'class': 'cl-chatlog', 'aria-live': 'polite' });
        var chatIn = el('input', { 'class': 'cl-input', maxlength: '300', placeholder: 'Say something to the others…', 'aria-label': 'Chat message' });
        var chatOpen = false, chatUnread = 0, chatSeen = -1, chatList = [];
        function sendChat() {
            var v = chatIn.value.trim();
            if (!v || !live) return;
            chatIn.value = '';
            live.say(v).then(null, function (e) { chatIn.value = v; toast(errText(e), true); });
        }
        chatIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); sendChat(); } });
        chatBox.appendChild(chatLog);
        chatBox.appendChild(el('div', { 'class': 'cl-row' }, [chatIn, btn('Send', 'small go', sendChat)]));
        side.insertBefore(chatBox, consoleBox);
        function chatAdd(list) {
            var meId = config.me ? config.me.id : 0;
            list.forEach(function (m) {
                if (m.seq <= chatSeen) return;
                chatSeen = m.seq;
                chatList.push(m);
                var mine = m.by && m.by.id === meId;
                chatLog.appendChild(el('div', { 'class': 'cl-chatmsg' + (mine ? ' mine' : '') }, [el('b', { text: mine ? 'You' : shownName(m.by) }), el('span', { text: ' ' + m.text }), el('i', { text: ' ' + ago(m.at) })]));
                if (!chatOpen && !mine) chatUnread++;
            });
            while (chatLog.children.length > 100) chatLog.removeChild(chatLog.firstChild);
            if (live) drawLive(lastPeople);
            chatDown();
        }
        // (to the newest message, again once the page has laid it out: some browsers measure late)
        function chatDown() {
            chatLog.scrollTop = chatLog.scrollHeight;
            requestAnimationFrame(function () { chatLog.scrollTop = chatLog.scrollHeight; });
        }
        function toggleChat() {
            chatOpen = !chatOpen; chatUnread = 0;
            chatBox.hidden = !chatOpen || !live;
            if (chatOpen) { chatDown(); chatIn.focus(); }
            drawLive(lastPeople);
        }
        var lastPeople = [];
        function drawLive(list) {
            lastPeople = list || [];
            liveBar.innerHTML = '';
            if (!live) { liveBar.hidden = true; chatBox.hidden = true; return; }
            liveBar.hidden = false;
            chatBox.hidden = !chatOpen;
            var meId = config.me ? config.me.id : 0;
            liveBar.appendChild(el('span', { 'class': 'cl-livedot', text: 'Live' }));
            liveBar.appendChild(btn(chatOpen ? 'Hide chat' : 'Chat' + (chatUnread ? ' (' + chatUnread + ')' : ''), 'small' + (chatUnread ? ' go' : ''), toggleChat));
            liveBar.appendChild(el('span', { 'class': 'cl-note', text: list.length > 1 ? 'Editing together:' : 'Nobody else is here right now. Changes show for everyone as they’re typed.' }));
            if (list.length > 1) list.forEach(function (x) {
                liveBar.appendChild(el('span', { 'class': 'cl-liveone cl-rc' + (x.color % LIVE_COLORS), title: shownName(x) + (x.id === meId ? ' (you)' : '') }, [avatar(x, 22), el('span', { text: x.id === meId ? 'You' : shownName(x) })]));
            });
        }
        // who edits it: the owner adds and takes off people
        function setEditors(np) {
            p.editors = np.editors; p.collab = np.collab; p.invites = np.invites; p.invited = np.invited;
            drawHead();
            if (p.editors && p.editors.length) startLive(); else stopLive();
        }
        function inviteBox() {
            dialog('Edit together', function (box, close) {
                box.appendChild(el('p', { 'class': 'cl-note', text: 'People you ask get a request. Once they accept it, they can change this program’s code with you, live: you see each other’s typing as it happens, and any of you can save. They can’t rename, hide or delete it, and it stays yours. Up to 5 people.' }));
                var listBox = el('div', { 'class': 'cl-collabs' });
                box.appendChild(listBox);
                var err = el('div', { 'class': 'cl-err' });
                function draw() {
                    listBox.innerHTML = '';
                    var ed = p.editors || [], asked = p.invites || [];
                    if (!ed.length && !asked.length) listBox.appendChild(el('p', { 'class': 'cl-empty', text: 'Nobody yet.' }));
                    ed.forEach(function (x) {
                        listBox.appendChild(el('div', { 'class': 'cl-collab' }, [avatarLink(x, 28), nameLink(x), btn('Remove', 'small bad', function () {
                            S.call('/lab/collab/remove', { id: p.id, uid: x.id }).then(function (j) { setEditors(j.program); draw(); }, function (e) { err.textContent = errText(e); });
                        })]));
                    });
                    asked.forEach(function (x) {
                        listBox.appendChild(el('div', { 'class': 'cl-collab' }, [avatarLink(x, 28), nameLink(x), el('span', { 'class': 'cl-note', text: 'hasn’t answered yet' }), btn('Cancel request', 'small', function () {
                            S.call('/lab/collab/remove', { id: p.id, uid: x.id }).then(function (j) { setEditors(j.program); draw(); }, function (e) { err.textContent = errText(e); });
                        })]));
                    });
                    if (window.DKNames) DKNames.find(listBox);
                }
                var name = el('input', { 'class': 'cl-input', placeholder: 'Start typing a name, then pick them', maxlength: '30', 'aria-label': 'Username' });
                var add = function () {
                    var v = name.value.trim();
                    if (!v) return;
                    S.call('/lab/collab/invite', { id: p.id, name: v }).then(function (j) {
                        name.value = ''; err.textContent = '';
                        setEditors(j.program); draw();
                        toast(j.already ? 'They can edit it already.' : j.asked ? 'You already asked them.' : 'Request sent. They can edit it once they accept.');
                    }, function (e) { err.textContent = errText(e); });
                };
                name.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } });
                box.appendChild(el('label', { text: 'Ask someone' }));
                box.appendChild(el('div', { 'class': 'cl-row' }, [personPicker(name, function () { /* (it fills the box: then Ask) */ }), btn('Ask', 'go', add, 'plus')]));
                box.appendChild(err);
                box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Done', '', close)]));
                draw();
            });
        }
        function leaveEditing() {
            if (!confirm('Stop editing “' + p.title + '”? Only ' + p.author.name + ' can add you again.')) return;
            S.call('/lab/collab/remove', { id: p.id }).then(function (j) { stopLive(); p.collab = false; p.editors = j.program.editors; drawHead(); drawActions(); toast('You don’t edit this program anymore.'); }, function (e) { toast(errText(e), true); });
        }
        // (strict: it starts only if Error Guy has nothing to say, as after an edit)
        check().then(function (list) { if (list && !list.length) run(); });

        // [2026-12-17] under the program: a big Restart, then Spin-off and Save (the owner's),
        // then the votes, the full tab (p5.js and HTML) and the settings
        function staffDots() {
            var dots = iconBtn('more', 'Moderate', function () {
                popMenu(dots, function (m, close) {
                    var down = p.modHidden;
                    m.appendChild(menuItem(down ? 'Show it again' : 'Quick hide', function () {
                        close();
                        S.call(down ? '/admin/lab/unhide' : '/admin/lab/qhide', { id: p.id }).then(function (j) {
                            p.modHidden = !down; p.hidden = !down; p.waiting = false;
                            toast(j.text); drawHead();
                        }, function (e) { toast(errText(e), true); });
                    }, down ? '' : 'bad', down ? 'eye' : 'hide'));
                });
            });
            return dots;
        }
        function drawActions() {
            toolbar.innerHTML = '';
            if (lesson && !p) {
                lesson.actions(toolbar, { run: run, spin: function () { publish(null); }, redraw: drawActions });
                var tools = el('div', { 'class': 'cl-tools-r' }), cog = iconBtn('gear', 'Settings', function () { settings(cog); });
                tools.appendChild(cog);
                toolbar.appendChild(tools);
                return;
            }
            var mine = p && p.mine;
            toolbar.appendChild(btn('Restart', 'restart', function () { run(); }, 'restart'));
            if (!p) toolbar.appendChild(btn('Publish', 'go', function () { publish(null); }, 'upload'));
            else {
                if (!EMBED[format]) toolbar.appendChild(btn('Spin-off', mine ? '' : 'go', function () { publish(p); }, 'fork'));
                if (mine && EMBED[format]) toolbar.appendChild(btn(p.build ? 'Replace game' : 'Upload game', p.build ? '' : 'go', uploadGame, 'upload'));
                if (editable() && !EMBED[format]) {
                    // ([2026-12-17] with no changes it still saves: a new thumbnail, of the program as it is now)
                    var unkept = dirty || foldDirty;
                    var save = btn('Save', unkept ? 'go' : '', doSave, unkept ? 'save' : 'check');
                    save.title = unkept ? 'Save your changes' : 'Saved. Save again for a new thumbnail of the program as it is now';
                    toolbar.appendChild(save);
                }
            }
            if (mine && !EMBED[format]) toolbar.appendChild(btn('Copy code', '', copyCode, 'copy'));
            if (mine && EMBED[format] && p.build) toolbar.appendChild(btn('Thumbnail', '', thumbBox));
            // [2026-12-25] your own pictures, sounds and videos
            if ((format === 'pjs' || format === 'p5' || format === 'html' || format === 'py') && config && config.media && config.me && (!p || editable())) toolbar.appendChild(btn('Media', '', mediaBox, 'upload'));
            var right = el('div', { 'class': 'cl-tools-r' });
            if (p && EMBED[format] && p.build) right.appendChild(iconBtn('full', 'Fullscreen', gameFull));
            var made = mine || !!(p && config.me && (p.editors || []).some(function (x) { return x.id === config.me.id; }));
            if (p && made) right.appendChild(el('span', { 'class': 'cl-votes', title: 'Votes (you can’t vote for your own program)' }, [svg('up'), String(p.votes)]));
            // (voting is what gets programs seen: a big button with words, in the row with the others)
            else if (p) toolbar.appendChild(el('button', { type: 'button', 'class': 'cl-votes cl-voteup' + (p.voted ? ' on' : ''), title: p.voted ? 'Take your vote back' : 'Vote for this program', 'aria-pressed': String(!!p.voted), onclick: doVote }, [svg('up'), (p.voted ? 'Voted' : 'Vote up') + ' \u00b7 ' + p.votes]));
            if (format !== 'pjs' && !SINGLE[format]) right.appendChild(iconBtn('open', 'Open it in a full tab', fullTab));
            var gear = iconBtn('gear', 'Settings', function () { settings(gear); });
            right.appendChild(gear);
            toolbar.appendChild(right);
        }
        // [2026-12-25] upload a picture, sound or video (a moderator checks it), and put its code where the cursor is
        function mediaBox() {
            dialog('Your pictures, sounds and videos', function (box, close) {
                box.appendChild(el('p', { 'class': 'cl-note', text: 'A moderator checks each file before it works in a program. Pictures up to 2 MB (PNG, JPEG, GIF, WebP), sounds up to 5 MB (MP3, WAV, OGG, M4A), videos up to 12 MB (MP4, WebM). Only upload what you made or are allowed to use.' }));
                if (format === 'py') box.appendChild(el('p', { 'class': 'cl-note', text: 'Python uses them with pygame (import pygame first): PNG, JPEG, GIF or WebP pictures, and MP3, WAV or OGG sounds. Videos and M4A don’t play in pygame.' }));
                var err = el('p', { 'class': 'cl-err', role: 'alert' });
                var list = el('div', {});
                var file = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/gif,image/webp,audio/*,video/mp4,video/webm' });
                file.addEventListener('change', function () {
                    var f = file.files && file.files[0];
                    if (!f) return;
                    err.textContent = 'Sending…';
                    S.upload('/lab/media?name=' + encodeURIComponent(f.name), f, function (x) { err.textContent = 'Sending ' + Math.round(x * 100) + '%'; }).then(function (j) {
                        err.textContent = j.file.state === 'ok' ? 'Uploaded.' : 'Uploaded. It works once a moderator approves it.';
                        file.value = '';
                        draw();
                    }, function (e) { err.textContent = errText(e); file.value = ''; });
                });
                var code = function (x) {
                    var n = '"media/' + x.file + '"';
                    if (format === 'py') return (x.kind === 'image' ? 'pygame.image.load(' : 'pygame.mixer.Sound(') + n + ')';
                    if (format === 'html') return x.kind === 'image' ? '<img src=' + n + ' alt="">' : '<' + x.kind + ' src=' + n + ' controls></' + x.kind + '>';
                    if (format === 'p5') return (x.kind === 'image' ? 'loadImage(' : x.kind === 'audio' ? 'createAudio(' : 'createVideo(') + n + ')';
                    return (x.kind === 'image' ? 'getImage(' : x.kind === 'audio' ? 'getSound(' : 'getVideo(') + n + ')';
                };
                var draw = function () {
                    S.call('/lab/media').then(function (j) {
                        list.innerHTML = '';
                        if (!j.files.length) list.appendChild(el('p', { 'class': 'cl-note', text: 'Nothing uploaded yet.' }));
                        j.files.forEach(function (x) {
                            var row = el('div', { 'class': 'cl-row' }, [el('span', { text: x.name + ' · ' + (x.state === 'ok' ? 'approved' : x.state === 'no' ? 'turned down' : 'waiting for a check') })]);
                            if (x.state !== 'no' && !(format === 'py' && (x.kind === 'video' || /\.m4a$/.test(x.file)))) row.appendChild(btn('Insert', 'small', function () { editor.insert(code(x)); close(); editor.focus(); }));
                            row.appendChild(btn('Delete', 'small', function () {
                                if (!confirm('Delete “' + x.name + '”? Programs that use it will stop showing it.')) return;
                                S.call('/lab/media/delete', { mid: x.mid }).then(draw, function (e) { err.textContent = errText(e); });
                            }));
                            list.appendChild(row);
                        });
                    }, function (e) { err.textContent = errText(e); });
                };
                box.appendChild(file);
                box.appendChild(err);
                box.appendChild(list);
                if (format === 'pjs') box.appendChild(el('p', { 'class': 'cl-note', text: 'ProcessingJS: image(getImage(…), x, y); playSound(getSound(…)); var v = getVideo(…); v.loop(); then v.draw(x, y, w, h) in draw.' }));
                box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Done', '', close)]));
                draw();
            });
        }
        // [2026-12-24] a game over the whole screen. The page's own fullscreen where the browser has it, and
        // in any case the game is laid over the page (iPhones have no fullscreen for this), with a way out
        function gameFull() {
            var out = el('button', { type: 'button', 'class': 'cl-gameexit', text: 'Exit fullscreen' });
            var end = function () {
                holder.classList.remove('cl-gamefull'); out.remove();
                document.removeEventListener('fullscreenchange', changed);
                if (document.fullscreenElement === holder) document.exitFullscreen();
            };
            var changed = function () { if (!document.fullscreenElement) end(); };
            holder.classList.add('cl-gamefull');
            holder.appendChild(out);
            out.onclick = end;
            if (holder.requestFullscreen) holder.requestFullscreen().then(function () { document.addEventListener('fullscreenchange', changed); }, function () {});
        }
        // [2026-12-24] a game's thumbnail: there is no code to save, so its maker takes one here
        function thumbBox() {
            dialog('Thumbnail', function (box, close) {
                box.appendChild(el('p', { 'class': 'cl-note', text: 'The picture the lists show. Get the game how you want it to look, then take it from the game, or choose a picture.' }));
                var err = el('p', { 'class': 'cl-err', role: 'alert' });
                var keep = function (thumb) {
                    S.call('/lab/save', { id: p.id, v: p.v, thumb: thumb }, 60000).then(function (j) { j.program.files = null; close(); useProgram(j.program, true); toast('Saved the thumbnail.'); }, function (e) { err.textContent = errText(e); });
                };
                var file = el('input', { type: 'file', accept: 'image/*', 'aria-label': 'Picture' });
                file.onchange = function () {
                    var f = file.files && file.files[0];
                    if (!f) return;
                    var img = new Image(), url = URL.createObjectURL(f);
                    img.onload = function () {
                        var k = Math.min(1, 250 / Math.max(img.width, img.height)), c = document.createElement('canvas');
                        c.width = Math.max(1, Math.floor(img.width * k)); c.height = Math.max(1, Math.floor(img.height * k));
                        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                        URL.revokeObjectURL(url);
                        keep(c.toDataURL('image/jpeg', 0.82));
                    };
                    img.onerror = function () { err.textContent = 'That picture couldn’t be read.'; };
                    img.src = url;
                };
                box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Take from the game', 'go', function () {
                    err.textContent = '';
                    R.shot().then(function (t) { if (t) keep(t); else err.textContent = 'The game didn’t give a picture. Wait for it to load, or choose a picture below.'; });
                })]));
                box.appendChild(el('div', { 'class': 'cl-row' }, [file]));
                box.appendChild(err);
                box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close)]));
            });
        }
        // [2026-12-21] Godot and Unity: the web export, zipped, sent to Code Lab (kept in files; a moderator says yes before others can play it)
        function uploadGame() {
            dialog(p && p.build ? 'Replace the game' : 'Upload the game', function (box, close) {
                var b = p.build;
                box.appendChild(el('p', { 'class': 'cl-note', text: 'A .zip of your game’s web export, with index.html at the top (a folder around everything is fine). Up to 80 MB zipped and 250 MB unpacked. It can hold .html, .js, .wasm, .pck, .data, pictures, sounds and fonts (Unity’s .unityweb, .gz and .br files too). It runs in a box of its own: it can’t reach your account, Code Lab or other sites, so it can load only what is in the zip.' }));
                box.appendChild(el('p', { 'class': 'cl-note', text: format === 'godot' ? 'Godot: export with Project > Export > Web (4.3 or newer, Thread Support off). Saving to the browser’s storage isn’t available.' : 'Unity: File > Build Profiles > Web. Anything saved to the browser (PlayerPrefs, caches) isn’t kept.' }));
                if (b) box.appendChild(el('p', { 'class': 'cl-note', text: 'Now: ' + b.n + ' files, ' + (b.size / 1048576).toFixed(1) + ' MB, ' + (b.approved ? 'approved: everyone can play it.' : 'waiting for a moderator (only you can play it).') }));
                var err = el('p', { 'class': 'cl-err', role: 'alert' });
                var bar = el('div', { 'class': 'cl-bar', hidden: true }, [el('i')]);
                var file = el('input', { type: 'file', accept: '.zip,application/zip' });
                // [2026-12-24] or a link to the .zip (a phone often can't get at it any other way): the
                // browser fetches it and sends it on like a picked file. GitHub's raw links work.
                var link = el('input', { 'class': 'cl-input', type: 'url', placeholder: 'or paste a link to the .zip', 'aria-label': 'Link to the .zip' });
                var go = btn('Upload', 'go', function () {
                    err.textContent = '';
                    var f = file.files && file.files[0], url = link.value.trim();
                    if (!f && !url) { err.textContent = 'Pick the .zip, or paste a link to it.'; return; }
                    if (!f && !/^https:\/\//i.test(url)) { err.textContent = 'The link has to start with https://'; return; }
                    var big = function (z) { return z.size > 80 * 1048576 && 'That zip is ' + (z.size / 1048576).toFixed(0) + ' MB. The most is 80 MB.'; };
                    if (f && big(f)) { err.textContent = big(f); return; }
                    go.disabled = true; file.disabled = true; link.disabled = true; bar.hidden = false;
                    var label = go.lastChild; label.textContent = f ? 'Sending…' : 'Getting it…';
                    (f ? Promise.resolve(f) : fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) {
                        if (!r.ok) throw { error: 'That link answered ' + r.status + '.' };
                        return r.blob();
                    }, function () { throw { error: 'Couldn’t get that link. It has to be a direct link that other sites may read, like a GitHub raw link.' }; }).then(function (z) {
                        if (big(z)) throw { error: big(z) };
                        return z;
                    })).then(function (f) { return S.upload('/lab/build?id=' + encodeURIComponent(p.id), f, function (x) { bar.firstChild.style.width = Math.round(x * 100) + '%'; label.textContent = x >= 1 ? 'Unpacking…' : 'Sending ' + Math.round(x * 100) + '%'; }, 'application/zip'); }).then(function (j) {
                        close();
                        p.build = j.program.build;
                        toast(p.build.approved ? 'The game is up.' : 'The game is up. A moderator looks at it before others can play it.');
                        run();
                        drawActions();
                    }, function (e) { go.disabled = false; file.disabled = false; link.disabled = false; bar.hidden = true; label.textContent = 'Upload'; err.textContent = errText(e) + (e && !e.error && e.message ? ' (' + e.name + ': ' + e.message + ')' : ''); });
                }, 'upload');
                box.appendChild(el('div', { 'class': 'cl-row' }, [file]));
                box.appendChild(el('div', { 'class': 'cl-row' }, [link]));
                box.appendChild(bar);
                box.appendChild(err);
                var row = el('div', { 'class': 'cl-row' }, [go, btn('Cancel', '', close)]);
                if (b) row.appendChild(btn('Take the game away', 'bad', function () {
                    S.call('/lab/build/remove', { id: p.id }).then(function (j) { close(); p.build = undefined; toast('The game is taken away.'); run(); drawActions(); }, function (e) { err.textContent = errText(e); });
                }));
                box.appendChild(row);
            });
        }
        drawActions();
        // (just published: straight on to sending the game)
        if (p && p.mine && EMBED[format] && !p.build && wantUpload === p.id) { wantUpload = ''; uploadGame(); }
        // the settings: run as I type, the canvas (ProcessingJS), the code's size, and the
        // owner's title, hide and delete (or someone else's: report)
        function settings(anchor) {
            popMenu(anchor, function (m, close) {
                m.appendChild(el('label', { 'class': 'cl-mrow' }, [auto, ' Run as I type']));
                var wrapBox = el('input', { type: 'checkbox' });
                wrapBox.checked = wrapPref();
                wrapBox.addEventListener('change', function () {
                    try { localStorage.setItem('dk-codelab-wrap', wrapBox.checked ? '1' : '0'); } catch (e) {}
                    FILES[format].forEach(function (k) { if (sessions[k]) sessions[k].setUseWrapMode(wrapBox.checked); });
                });
                m.appendChild(el('label', { 'class': 'cl-mrow' }, [wrapBox, ' Wrap long lines']));
                var semiBox = el('input', { type: 'checkbox' });
                semiBox.checked = semiPref();
                semiBox.addEventListener('change', function () { try { localStorage.setItem('dk-codelab-semi', semiBox.checked ? '1' : '0'); } catch (e) {} });
                m.appendChild(el('label', { 'class': 'cl-mrow' }, [semiBox, ' Add a ; when I press Enter']));
                // ([2026-12-27] 2 spaces unless picked; Fix indentation changes what's already written)
                var fourBox = el('input', { type: 'checkbox' });
                fourBox.checked = indentPref() === 4;
                fourBox.addEventListener('change', function () {
                    try { localStorage.setItem('dk-codelab-indent', fourBox.checked ? '4' : '2'); } catch (e) {}
                    FILES[format].forEach(function (k) { if (sessions[k]) sessions[k].setTabSize(fourBox.checked ? 4 : 2); });
                });
                if (!EMBED[format]) m.appendChild(el('label', { 'class': 'cl-mrow' }, [fourBox, ' Indent with 4 spaces']));
                if (window.DKReindent && !EMBED[format]) m.appendChild(menuItem('Fix indentation', function () { close(); fixIndent(); }, '', 'pencil'));
                if (format === 'pjs') {
                    var sel = function (k) {
                        var s = el('input', { 'class': 'cl-input small', type: 'number', min: String(CANVAS_MIN), max: String(CANVAS_MAX), step: '10', list: 'cl-sizes', style: 'width:80px', 'aria-label': k === 'w' ? 'Canvas width' : 'Canvas height' });
                        s.value = String(canvas[k]);
                        s.addEventListener('change', function () {
                            var nv = Math.floor(Number(s.value));
                            if (!(nv >= CANVAS_MIN && nv <= CANVAS_MAX)) { s.value = String(canvas[k]); toast('The canvas is ' + CANVAS_MIN + ' to ' + CANVAS_MAX + ' wide and high.', true); return; }
                            canvas = { w: canvas.w, h: canvas.h };
                            canvas[k] = nv;
                            dirty = isDirty();
                            keepDraft();
                            drawActions();
                            run();
                        });
                        return s;
                    };
                    var dl = el('datalist', { id: 'cl-sizes' }, SIZES.map(function (n) { return el('option', { value: String(n) }); }));
                    m.appendChild(el('div', { 'class': 'cl-mrow' }, ['Canvas ', sel('w'), ' × ', sel('h'), dl]));
                }
                var n = bytes(files);
                m.appendChild(el('div', { 'class': 'cl-mrow cl-space' }, [
                    el('div', { text: 'Code: ' + kb(n) + ' of 1 MB' }),
                    el('div', { 'class': 'cl-bar' }, [el('i', { style: 'width:' + Math.min(100, n / MAX * 100).toFixed(1) + '%' + (n > MAX ? ';background:#fd3a40' : '') })]),
                    el('div', { 'class': 'cl-note', text: n > MAX ? 'Too big to save: take out ' + kb(n - MAX) + '.' : kb(MAX - n) + ' left' })
                ]));
                if (p && p.mine) {
                    m.appendChild(el('hr'));
                    m.appendChild(menuItem('Edit title & description', function () { close(); editDetails(); }, '', 'pencil'));
                    if (!p.modHidden) m.appendChild(menuItem(p.hidden ? 'Show in lists' : 'Hide from lists', function () { close(); doHide(); }, '', p.hidden ? 'eye' : 'hide'));
                    var mePr = { id: p.author.id, name: p.author.name, sub: subInfo ? subInfo.s : null };
                    if (isSubpage()) m.appendChild(menuItem('Stop being my subpage', function () { close(); endSub(subInfo.s, function () { subInfo = null; drawHead(); drawBelow(); }); }, '', 'news'));
                    else m.appendChild(menuItem('Make this my subpage', function () {
                        close();
                        if (subInfo && !confirm('Make this program your subpage instead of “' + subInfo.s.title + '”? Its subscribers and updates come along.')) return;
                        S.call('/lab/sub/new', { pid: p.id }).then(function (j) { hoverCache = {}; toast('This program is your subpage now: post updates in its Updates tab.'); subInfo = { pr: subInfo ? subInfo.pr : mePr, s: j.sub }; subInfo.pr.sub = j.sub; tab = 'updates'; drawHead(); drawBelow(); }, function (e) { toast(errText(e), true); });
                    }, '', 'news'));
                    m.appendChild(menuItem('Edit together…', function () { close(); inviteBox(); }, '', 'user'));
                    m.appendChild(menuItem('Delete program', function () { close(); doDelete(); }, 'bad', 'trash'));
                } else if (p && p.collab) {
                    m.appendChild(el('hr'));
                    m.appendChild(menuItem('Stop editing this program', function () { close(); leaveEditing(); }, 'bad', 'logout'));
                } else if (p) {
                    m.appendChild(el('hr'));
                    m.appendChild(menuItem('Report program', function () { close(); doReport(); }, 'bad', 'flag'));
                }
            }, 'cl-settings');
        }
        // [2026-12-26] only the spaces at the start of lines change (Ctrl+Z puts them back)
        function fixIndent() {
            var changed = 0;
            FILES[format].forEach(function (k) {
                var ses = sessions[k];
                if (!ses) return;
                var was = ses.getValue().split(/\r?\n/), now = window.DKReindent(was.join('\n'), k, indentPref()).split('\n'), doc = ses.getDocument();
                for (var i = was.length - 1; i >= 0; i--) {
                    var a = /^[ \t]*/.exec(was[i])[0], c = /^[ \t]*/.exec(now[i])[0];
                    if (a === c) continue;
                    changed++;
                    doc.replace(new AceRange(i, 0, i, a.length), c);
                }
            });
            toast(changed ? 'Indentation fixed. Ctrl+Z undoes it.' : 'The indentation was already fine.');
        }
        // [2026-12-17] p5.js and HTML: the program as it is now, in a tab of its own (full.html)
        function fullTab() {
            try { localStorage.setItem('dk-codelab-full', JSON.stringify({ format: format, files: files, title: p ? p.title : 'New program', store: p ? p.id : 'new-' + format, allow: format === 'html' ? allowFor(files) : [], info: aboutProgram(), at: Date.now() })); } catch (e) { return toast('Your browser wouldn’t let Code Lab open it.', true); }
            window.open(CL + 'full.html', '_blank', 'noopener');
        }

        // [2026-12-17] below: About (the description and comments), Documentation, Guidelines
        // and Spin-offs, one at a time
        var tab = 'about';
        // ([2026-12-23] your own program's code to the clipboard, exactly as it is: the file that's open)
        function copyCode() {
            var k = editor ? fileNow() : FILES[format][0], text = sessions[k] ? sessions[k].getValue() : String(files[k] || '');
            var said = function () { toast(FILES[format].length > 1 ? FILE_NAMES[k] + ' copied.' : 'Code copied.'); };
            var old = function () {
                var t = el('textarea', { style: 'position:fixed;left:-9999px;top:0', 'aria-hidden': 'true' });
                t.value = text; document.body.appendChild(t); t.select();
                var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
                t.remove();
                if (ok) said(); else toast('Your browser wouldn’t copy it. Click in the code and press Ctrl+A, then Ctrl+C.', true);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(said, old); else old();
        }
        function drawBelow() {
            below.innerHTML = '';
            if (lesson && !p) return lesson.below(below);
            var list = [['about', 'About']];
            if (isSubpage()) list.push(['updates', 'Updates (' + subInfo.s.posts.length + ')']);
            else if (tab === 'updates') tab = 'about';
            if (!EMBED[format]) list.push(['docs', 'Documentation']); // (a finished game: nothing to document)
            list.push(['rules', 'Guidelines']);
            if (p) list.push(['spin', 'Spin-offs (' + p.spinoffs + ')']);
            below.appendChild(el('div', { 'class': 'cl-tabs cl-ptabs', role: 'tablist' }, list.map(function (t) {
                return el('button', { type: 'button', role: 'tab', 'aria-selected': String(tab === t[0]), 'class': 'cl-tab' + (tab === t[0] ? ' on' : ''), text: t[1], onclick: function () { tab = t[0]; drawBelow(); } });
            })));
            var box = el('div', { 'class': 'cl-pane' });
            below.appendChild(box);
            if (tab === 'docs') return docs(box, format);
            if (tab === 'rules') return guidelines(box);
            if (tab === 'updates') {
                var setSub = function (ns) { subInfo.pr.sub = ns; subInfo.s = ns; drawHead(); drawBelow(); };
                box.appendChild(el('h2', { text: 'Updates' }));
                box.appendChild(el('p', { 'class': 'cl-note', text: subInfo.s.mine ? 'This program is your subpage. Each update you post here reaches your ' + subsText(subInfo.s.subs) + ' as a notification.' : 'This program is ' + shownName(subInfo.pr) + '’s subpage. Subscribe to get a notification when they post an update.' }));
                if (subInfo.s.mine) subWrite(box, setSub);
                subUpdates(box, subInfo.pr, subInfo.s, setSub);
                return;
            }
            if (tab === 'spin') {
                if (p.spinoffs) listInto(box, function (pg) { return '/lab/spinoffs?id=' + p.id + '&page=' + pg; }, 'No spin-offs yet.');
                else box.appendChild(el('p', { 'class': 'cl-empty', text: 'No spin-offs yet. Change the code and press Spin-off to make your own version.' }));
                return;
            }
            if (!p && EMBED[format]) {
                box.appendChild(el('p', { 'class': 'cl-note', text: 'A game you made in ' + FMT[format] + ' and exported for the web. Zips can be up to 80 MB.' }));
                return;
            }
            if (!p) {
                box.appendChild(el('p', { 'class': 'cl-note', text: 'Error Guy checks your code as you type, and the program waits until he’s happy. To turn him off, put //ignore errors at the top of the code. Loops that run over 2.5 seconds get stopped; to allow them, put //forever loops at the top.' }));
                box.appendChild(el('p', { 'class': 'cl-note', text: format === 'pjs' ? 'ProcessingJS, as on Khan Academy: angles are in degrees, and draw = function() { ... } runs 60 times a second. Change the canvas size in Settings (the gear under the program). getImage("...") and getSound("...") use Code Lab’s own pictures and sounds: click inside the quotes to pick one. Click a number in the code for a slider.' : format === 'p5' ? 'p5.js 1.11: setup() runs once, then draw() runs every frame.' : format === 'lua' ? 'Lua 5.4, run in your browser (wasmoon). The first run downloads about 1 MB. Press Restart to run it again. print() and io.write() show text; io.read() asks you while the program runs; lines in the Input box above the output are used first. There is no drawing or files.' : format === 'cpp' ? 'C++ (Clang 22, GNU++20), compiled and run in your browser: the whole standard library, cin and cout. The first run downloads about 30 MB and starts the compiler, then it is quick. Press Restart to compile and run it. cin reads the Input box above the output. There is no drawing, files or network.' : format === 'cs' ? 'C# in your browser (.NET 11). The first run downloads about 40 MB. You can use top-level statements or a Main method. Console colors and ReadKey don\u2019t work in the browser. Console.ReadLine() reads the Input box above the output (one line each). If it stops with an error, the text printed before that stays. There is no drawing, files or network.' : format === 'py' ? 'Python, run in your browser by Pyodide. The first run downloads about 10 MB, then it is quick. Press Restart to run it again. It prints text and can ask with input(). With import pygame it can draw too, and load pictures and sounds you upload with the Media button. There are no other files.' : 'A web page: index.html, with style.css and script.js put in for you. It can’t load anything from the internet.' }));
                return;
            }
            if (p.description) box.appendChild(rich(p.description, 'cl-desc'));
            if (p.tags) box.appendChild(tagRow(p.tags));
            if (!p.description && p.mine) box.appendChild(el('p', { 'class': 'cl-empty', text: 'No description yet: add one in Settings (the gear under the program).' }));
            var cs = el('section', { 'class': 'cl-sec' });
            box.appendChild(cs);
            comments(cs, p);
        }
        drawBelow();

        // ---- what the buttons do ----
        function useProgram(np, keepFiles) {
            p = np;
            if (np.files) { saved = np.files; if (!keepFiles) FILES[format].forEach(function (k) { files[k] = np.files[k]; if (sessions[k] && sessions[k].getValue() !== files[k]) sessions[k].setValue(files[k]); }); }
            else saved = JSON.parse(JSON.stringify(files));
            dirty = isDirty();
            document.title = p.title + ' · Code Lab';
            drawHead();
            drawActions();
        }
        function doSave() {
            if (bytes(files) > MAX) return toast('That program is too big: a program’s code can be up to 1 MB.', true);
            var sent = JSON.parse(JSON.stringify(files)), had = dirty || foldDirty, folds = foldsNow();
            R.shot().then(function (thumb) {
                var body = { id: p.id, v: p.v, files: sent, folds: folds };
                if (thumb) body.thumb = thumb;
                if (format === 'pjs') body.canvas = canvas;
                return S.call('/lab/save', body, 60000);
            }).then(function (j) {
                j.program.files = null;
                saved = sent;
                useProgram(j.program, true);
                checkFolds();
                toast(j.same ? 'No changes to save.' : had ? 'Saved.' : 'Saved a new thumbnail.');
                assetNote(j);
            }, function (e) {
                if (e.data && e.data.stale) toast('This program was saved from another tab or device meanwhile. Copy your changes, then reload the page to get that version.', true);
                else toast(errText(e), true);
                if (e.data && e.data.needGithub && p.mine) linkGithub();
            });
        }
        function doHide() {
            S.call('/lab/hide', { id: p.id, hidden: !p.hidden }).then(function (j) { useProgram(j.program, true); toast(j.program.hidden ? 'Hidden from the lists: only people with the link can open it.' : 'It’s in the lists again.'); }, function (e) { toast(errText(e), true); });
        }
        function doDelete() {
            dialog('Delete “' + p.title + '”?', function (box, close) {
                box.appendChild(el('p', { 'class': 'cl-note', text: 'It goes for good, with its comments and votes. Spin-offs of it stay (they keep its name in their credit). This can’t be undone.' }));
                box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn('Delete', 'bad', function () {
                    S.call('/lab/delete', { id: p.id }).then(function () { close(); dirty = false; toast('Deleted.'); if (config.me) location.href = profileUrl(config.me.name); else go(''); }, function (e) { toast(errText(e), true); });
                })]));
            });
        }
        function doVote() {
            if (needSignIn('Sign in to vote.')) return;
            S.call('/lab/vote', { id: p.id, on: !p.voted }).then(function (j) { p.votes = j.votes; p.voted = j.voted; drawActions(); R.info(); }, function (e) { toast(errText(e), true); });
        }
        function doReport() {
            if (needSignIn('Sign in to report a program.')) return;
            dialog('Report this program', function (box, close) {
                var sel = el('select', { 'class': 'cl-input' }, [el('option', { value: '', text: 'Pick a reason' })].concat(Object.keys(config.reasons).map(function (k) { return el('option', { value: k, text: config.reasons[k] }); })));
                var note = el('textarea', { 'class': 'cl-text', maxlength: '500', placeholder: 'Anything the moderators should know (a link to the original, for example)' });
                var err = el('div', { 'class': 'cl-err' });
                box.appendChild(el('label', { text: 'Reason' }));
                box.appendChild(sel);
                box.appendChild(el('label', { text: 'Details (optional)' }));
                box.appendChild(note);
                box.appendChild(err);
                box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn('Report', 'go', function () {
                    if (!sel.value) { err.textContent = 'Pick a reason.'; return; }
                    S.call('/lab/report', { id: p.id, reason: sel.value, note: note.value }).then(function (j) { close(); toast(j.text); }, function (e) { err.textContent = errText(e); });
                })]));
            });
        }
        function editDetails() {
            dialog('Title and description', function (box, close) {
                var t = el('input', { 'class': 'cl-input', maxlength: String(config.titleMax), value: p.title });
                var d = el('textarea', { 'class': 'cl-text', maxlength: String(config.descMax) });
                d.value = p.description || '';
                var err = el('div', { 'class': 'cl-err' });
                box.appendChild(el('label', { text: 'Title' }));
                box.appendChild(t);
                box.appendChild(el('label', { text: 'Description' }));
                box.appendChild(d);
                box.appendChild(el('div', { 'class': 'cl-note', text: FORMAT_HELP }));
                box.appendChild(err);
                box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn('Save', 'go', function () {
                    S.call('/lab/save', { id: p.id, v: p.v, title: t.value, description: d.value }).then(function (j) { close(); j.program.files = null; useProgram(j.program, true); drawBelow(); }, function (e) { err.textContent = errText(e); });
                })]));
            });
        }
        // publish a new program, or a spin-off of `of` (with the code as it is in the editor)
        function publish(of) {
            if (needSignIn(of ? 'Sign in to make a spin-off.' : 'Sign in to publish your program.')) return;
            if (bytes(files) > MAX) return toast('That program is too big: a program’s code can be up to 1 MB.', true);
            dialog(of ? 'Spin-off of “' + of.title + '”' : 'Publish your program', function (box, close) {
                var t = el('input', { 'class': 'cl-input', maxlength: String(config.titleMax), value: of ? ('Spin-off of ' + of.title).slice(0, config.titleMax) : tpl ? tpl.title : '', placeholder: 'My program' });
                var d = el('textarea', { 'class': 'cl-text', maxlength: String(config.descMax), placeholder: 'What it is, how to use it (optional)' });
                if (tpl && !of) d.value = tpl.description;
                var hid = el('input', { type: 'checkbox' });
                var mit = el('input', { type: 'checkbox' });
                var err = el('div', { 'class': 'cl-err' });
                var go2 = btn(of ? 'Make spin-off' : 'Publish', 'go', function () {
                    if (!mit.checked) { err.textContent = 'Tick the box to agree to the MIT license and the guidelines first.'; return; }
                    go2.disabled = true;
                    var body = { title: t.value, description: d.value, hidden: hid.checked, files: files };
                    if (of) body.id = of.id; else body.format = format;
                    body.folds = foldsNow();
                    if (format === 'pjs') body.canvas = canvas;
                    R.shot().then(function (thumb) {
                        if (thumb) body.thumb = thumb;
                        return S.call(of ? '/lab/spinoff' : '/lab/create', body, 60000);
                    }).then(function (j) {
                        close();
                        if (!of && !tpl) try { localStorage.removeItem(DRAFT(format)); } catch (e) {}
                        dirty = false;
                        // ([2026-12-18] written from an entry's template: sent to the moderators)
                        if (tpl && tpl.doc && !of) {
                            return S.call('/lab/docs/submit', { entry: tpl.doc, pid: j.program.id }).then(function (r) { toast(r.state === 'approved' ? 'Published, and it\u2019s the documentation now!' : 'Published, and sent to the moderators to check.'); go('?doc=' + encodeURIComponent(tpl.doc)); }, function (e) { toast('Published, but it couldn\u2019t be sent for the docs: ' + errText(e), true); go('?p=' + j.program.id); });
                        }
                        toast(of ? 'Your spin-off is saved.' : 'Published!');
                        assetNote(j);
                        if (EMBED[format]) wantUpload = j.program.id;
                        go('?p=' + j.program.id);
                    }, function (e) { go2.disabled = false; err.textContent = errText(e); if (e.data && e.data.needGithub) linkGithub(); });
                });
                box.appendChild(el('label', { text: 'Title' }));
                box.appendChild(t);
                box.appendChild(el('label', { text: 'Description' }));
                box.appendChild(d);
                box.appendChild(el('label', { 'class': 'cl-check' }, [hid, 'Hide it from the lists (people with the link can still open it)']));
                box.appendChild(el('div', { 'class': 'cl-mit' }, [
                    el('p', { text: 'This program is released under the MIT license.' }),
                    el('div', { 'class': 'cl-note' }, [
                        'Anyone can use, copy, change and share it, as long as the copyright lines stay at the top. ',
                        of ? 'Your spin-off keeps ' + shownName(of.author) + '’s copyright line and adds yours. ' : 'The server puts a copyright line with your name at the top of each file. ',
                        el('a', { 'class': 'cl-link', href: 'https://opensource.org/licenses/MIT', target: '_blank', rel: 'noopener', text: 'Read the MIT license' }),
                        ' · ',
                        el('a', { 'class': 'cl-link', href: '#', text: 'Read the guidelines', onclick: function (e) { e.preventDefault(); dialog('Guidelines', function (b2, c2) { guidelines(b2); b2.appendChild(el('div', { 'class': 'cl-row' }, [btn('OK', 'go', c2)])); }); } })
                    ]),
                    el('label', { 'class': 'cl-check' }, [mit, 'I agree: this is my own work (or MIT-licensed work I credit and build on), it follows the guidelines, and I release it under the MIT license.'])
                ]));
                box.appendChild(err);
                box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), go2]));
            });
        }
        // leaving with changes not saved
        // [2026-12-20] (the Code Lab issue about unsaved work: a new program's code, and anyone's changes, stay in
        // this browser until they are saved, published, deleted or replaced)
        // anything that can be lost: a new program's code, changed, or a published program's changes (its owner, or someone editing it with them)
        function isUnsaved() { return !!(dirty && (editable() || (!p && !tpl))); }
        hasUnsaved = isUnsaved;
        var unload = function (e) { if (!skipUnload && isUnsaved()) { e.preventDefault(); e.returnValue = ''; } };
        window.addEventListener('beforeunload', unload);
        // (a new program's unsaved code is kept, not thrown away, when the page closes or goes to another site: it is
        // back on the next visit, or offered back on another new program of the same kind. Only leaving it on purpose
        // in Code Lab (Leave, or Publish) forgets it.)
        var discard = function () { if (!p && !tpl) try { localStorage.removeItem(DRAFT(format)); } catch (e) {} };
        var onTheme = function () { if (editor) editor.setTheme(aceTheme()); };
        window.addEventListener('cl-theme', onTheme);
        leave = function () {
            if (isUnsaved() && !confirm('Leave without saving your changes?' + (live ? ' (The others editing it still have them.)' : ''))) return false;
            discard();
            stopLive();
            window.removeEventListener('cl-theme', onTheme);
            R.stop();
            window.removeEventListener('beforeunload', unload);
            if (editor) editor.destroy();
            if (menuOpen) menuOpen.close();
            leave = null;
            hasUnsaved = null;
            return true;
        };
        if (p) useProgram(p);
        loadSub();
        // signed in or out: the same code stays in the editor, only the buttons change
        onWho = function () {
            if (!p) { drawHead(); return; }
            S.call('/lab/program?id=' + p.id, undefined, 30000).then(function (j) {
                p.mine = j.program.mine; p.voted = j.program.voted; p.votes = j.program.votes;
                if (live && !j.program.mine && !j.program.collab) stopLive();
                p.collab = j.program.collab; p.editors = j.program.editors;
                R.info();
                startLive();
                dirty = isDirty();
                drawActions(); drawBelow();
                loadSub();
            }, function () {});
        };
    }

    // ---- comments: Tips & Thanks and Questions. [2026-12-17] Like Khan Academy's: each with its
    // votes, report and a ... menu at the top; its replies hidden under a Comment button; the box
    // for a new one at the bottom ----
    function writeBox(placeholder, label, send, cancel) {
        var t = el('textarea', { 'class': 'cl-text', maxlength: String(config.commentMax), placeholder: placeholder });
        var b = btn(label, 'go small', function () {
            if (!t.value.trim()) return;
            b.disabled = true;
            send(t.value).then(function () { b.disabled = false; t.value = ''; }, function (e) { b.disabled = false; toast(errText(e), true); });
        });
        return { box: el('div', { 'class': 'cl-write' }, [t, el('div', { 'class': 'cl-row space' }, [el('span', { 'class': 'cl-note', text: FORMAT_HELP }), el('div', { 'class': 'cl-row' }, [cancel ? btn('Cancel', 'small', cancel) : null, b])])]), text: t };
    }
    var onComments = null; // (the editor page: a program's comments as just loaded, for Program.getComments())
    function comments(box, p) {
        box.innerHTML = '';
        var kind = 'tip', data = null, open = {}, order = 'top';
        var KINDS = [['tip', 'Tips & Thanks'], ['q', 'Questions']];
        var EMPTY = { q: 'No questions yet.', tip: 'No tips or thanks yet.' };
        var ASK = { q: 'Ask a question about this program', tip: 'Say thanks, or give a tip' };
        var BATCH = 15, limit = BATCH, watcher = null;
        // (anything that isn't a question, such as one written while there were more tabs, is a tip or thanks)
        function kindOf(c) { return c.kind === 'q' ? 'q' : 'tip'; }
        function ofKind(k) { return data.comments.filter(function (c) { return kindOf(c) === k; }); }
        var tabs = el('div', { 'class': 'cl-tabs', role: 'tablist' });
        var list = el('div', { 'class': 'cl-cms' }), foot = el('div');
        // ([2026-12-18] Top (by votes, as it was) or Recent (newest first); pinned ones stay first)
        var sorter = el('div', { 'class': 'cl-sorter' });
        box.appendChild(el('div', { 'class': 'cl-row space cl-cmtop' }, [tabs, sorter]));
        // ([2026-12-17] the box for a new one at the top, under the tabs; the Comment button is
        // for replies)
        box.appendChild(foot);
        box.appendChild(list);
        // (from a notification: ?p=ID#c-COMMENT opens that comment's thread)
        var want = /^#c-([a-z0-9]{10})$/.exec(location.hash);
        // [2026-12-20] a notification on this same page: show that comment here (true if it was one of these comments)
        commentJump = function (hash) { var m = /^#c-([a-z0-9]{10})$/.exec(hash); if (!m || !data) return false; want = m; load(); return true; };
        function load() {
            return S.call('/lab/comments?id=' + p.id).then(function (j) {
                data = j;
                if (onComments) onComments(p.id, j.comments);
                if (want) { var t = j.comments.find(function (c) { return c.id === want[1]; }); if (t) { kind = kindOf(t); open[t.id] = true; limit = data.comments.length; } }
                draw();
                if (want) {
                    var n = document.getElementById('c-' + want[1]);
                    if (n) { n.classList.add('flash'); n.scrollIntoView({ block: 'center' }); }
                    want = null;
                }
            }, function (e) { list.textContent = errText(e); });
        }
        function draw() {
            tabs.innerHTML = '';
            KINDS.forEach(function (t) {
                var n = ofKind(t[0]).length;
                tabs.appendChild(el('button', { type: 'button', role: 'tab', 'aria-selected': String(kind === t[0]), 'class': 'cl-tab' + (kind === t[0] ? ' on' : ''), text: t[1] + ' (' + n + ')', onclick: function () { kind = t[0]; limit = BATCH; draw(); } }));
            });
            list.innerHTML = '';
            var mine = ofKind(kind);
            if (order === 'recent') mine.sort(function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.at - a.at; });
            sorter.innerHTML = '';
            if (mine.length > 1) [['top', 'Top'], ['recent', 'Recent']].forEach(function (o) {
                sorter.appendChild(el('button', { type: 'button', 'class': 'cl-sort' + (order === o[0] ? ' on' : ''), 'aria-pressed': String(order === o[0]), text: o[1], onclick: function () { order = o[0]; limit = BATCH; draw(); } }));
            });
            if (!mine.length) list.appendChild(el('p', { 'class': 'cl-empty', text: EMPTY[kind] }));
            show(mine, 0);
            // at the top: a new one
            foot.innerHTML = '';
            if (data.locked) foot.appendChild(el('p', { 'class': 'cl-note', text: 'Comments are locked: no new ones.' }));
            else if (!signedIn()) foot.appendChild(el('p', { 'class': 'cl-note' }, ['Sign in to comment. ', btn('Sign in', 'small', function () { needSignIn(); })]));
            else foot.appendChild(writeBox(ASK[kind], kind === 'q' ? 'Ask' : 'Post', function (text) {
                return S.call('/lab/comment', { id: p.id, text: text, kind: kind }).then(load);
            }).box);
            if (data.mine && data.locked) foot.appendChild(el('div', { 'class': 'cl-row', style: 'margin:10px 0' }, [btn('Unlock comments', 'small', function () {
                S.call('/lab/comments/lock', { id: p.id, lock: false }).then(load, function (e) { toast(errText(e), true); });
            })]));
        }
        // (a batch at a time: the next one as the end of the list scrolls into view)
        function show(mine, from) {
            if (watcher) { watcher.disconnect(); watcher = null; }
            var to = Math.min(mine.length, Math.max(limit, from));
            mine.slice(from, to).forEach(function (c) { list.appendChild(comment(c, false)); });
            if (window.DKNames) DKNames.find(list);
            if (to >= mine.length) return;
            var more = el('div', { 'class': 'cl-cm-more' });
            var next = function () { if (!more.isConnected) return; more.remove(); limit = to + BATCH; show(mine, to); };
            list.appendChild(more);
            watcher = whenSeen(more, next);
        }
        function comment(c, isReply) {
            var own = !!c.mine;
            var up = el('button', { type: 'button', 'class': 'cl-icon vup' + (c.myVote > 0 ? ' on' : ''), title: own ? 'You can’t vote on your own comment' : 'Vote up', 'aria-label': 'Vote up', disabled: own }, [svg('up')]);
            var down = el('button', { type: 'button', 'class': 'cl-icon vdown' + (c.myVote < 0 ? ' on' : ''), title: own ? 'You can’t vote on your own comment' : 'Vote down', 'aria-label': 'Vote down', disabled: own }, [svg('down')]);
            var score = el('b', { 'class': 'cl-score', text: String(c.score) });
            var multi = !!(data && data.multiVote);
            var vote = function (v) {
                if (needSignIn('Sign in to vote.')) return;
                // (devs: every click adds one more, shift-click takes all of theirs back)
                if (multi) { if (shiftNow) v = 0; } else v = c.myVote === v ? 0 : v;
                S.call('/lab/comment/vote', { id: p.id, cid: c.id, v: v }).then(function (j) {
                    c.myVote = j.myVote; c.score = j.score;
                    score.textContent = String(j.score);
                    up.classList.toggle('on', j.myVote > 0); down.classList.toggle('on', j.myVote < 0);
                    if (multi) { up.title = down.title = 'Your votes: ' + (j.myVote || 0) + ' (each click adds one; shift-click takes yours back)'; }
                }, function (e) { toast(errText(e), true); });
            };
            var shiftNow = false;
            up.onclick = function (e) { shiftNow = !!e.shiftKey; vote(1); };
            down.onclick = function (e) { shiftNow = !!e.shiftKey; vote(-1); };
            var txt = rich(c.text);
            subLinks(txt, c.author); // ("subscribe": their subpage)
            var icons = el('div', { 'class': 'cl-cm-icons' }, [up, score, down]);
            if (!own && signedIn()) icons.appendChild(iconBtn('flag', 'Report this comment', function () { reportComment(c); }, 'flag'));
            // ... : edit and delete (yours), pin (the program's owner, not on a reply)
            if (own || (data.mine && !isReply) || staffNow()) {
                var more = iconBtn('more', 'More', function () {
                    popMenu(more, function (m, close) {
                        if (own) {
                            m.appendChild(menuItem('Edit', function () {
                                close();
                                var w = writeBox('', 'Save', function (text) { return S.call('/lab/comment/edit', { id: p.id, cid: c.id, text: text }).then(load); }, function () { w.box.replaceWith(txt); });
                                w.text.value = c.text;
                                txt.replaceWith(w.box);
                                w.text.focus();
                            }, '', 'pencil'));
                            m.appendChild(menuItem('Delete', function () {
                                close();
                                if (!confirm(isReply ? 'Delete your reply?' : 'Delete your comment? Its replies go out of sight with it.')) return;
                                S.call('/lab/comment/delete', { id: p.id, cid: c.id }).then(load, function (e) { toast(errText(e), true); });
                            }, 'bad', 'trash'));
                        }
                        if (data.mine && !isReply) m.appendChild(menuItem(c.pin ? 'Unpin' : 'Pin to the top', function () {
                            close();
                            S.call('/lab/comment/pin', { id: p.id, cid: c.id, pin: !c.pin }).then(load, function (e) { toast(errText(e), true); });
                        }, '', 'pin'));
                        if (!own && staffNow()) m.appendChild(menuItem('Quick hide', function () {
                            close();
                            S.call('/admin/lab/qhide', { id: p.id, cid: c.id }).then(function (j) { toast(j.text); load(); }, function (e) { toast(errText(e), true); });
                        }, 'bad', 'hide'));
                    });
                });
                icons.appendChild(more);
            }
            var node = el('div', { 'class': 'cl-cm' + (c.pin ? ' pin' : '') + (isReply ? ' reply' : ''), id: 'c-' + c.id }, [
                el('div', { 'class': 'cl-cm-head' }, [
                    avatarLink(c.author, isReply ? 26 : 32),
                    el('div', { 'class': 'who' }, [
                        nameLink(c.author),
                        c.owner ? el('span', { 'class': 'cl-tag', text: 'creator' }) : null,
                        c.pin ? el('span', { 'class': 'cl-tag', text: 'pinned' }) : null,
                        el('span', { 'class': 'when', text: ago(c.at) + (c.edited ? ' (edited)' : '') })
                    ]),
                    icons
                ]),
                txt
            ]);
            if (isReply) return node;
            // the replies: hidden under the Comment button
            var n = (c.replies || []).length;
            var thread = el('div', { 'class': 'cl-thread' });
            var toggle = btn(n ? n + (n === 1 ? (c.kind === 'q' ? ' answer' : ' comment') : (c.kind === 'q' ? ' answers' : ' comments')) : (c.kind === 'q' ? 'Answer' : 'Comment'), 'small cl-open', function () {
                open[c.id] = !open[c.id];
                fill();
                if (!n) toBox(); // (no replies yet: this is the reply button)
            }, 'chat');
            // the thread open, then down to its reply box, and into it
            function toBox() {
                var rt = open[c.id] && thread.querySelector('textarea');
                if (rt) { try { rt.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { rt.scrollIntoView(false); } rt.focus({ preventScroll: true }); }
            }
            // ([2026-12-17] replies already: Post a reply, right of the N comments button)
            var replyBtn = n && !data.locked ? btn(c.kind === 'q' ? 'Post an answer' : 'Post a reply', 'small', function () {
                if (needSignIn('Sign in to reply.')) return;
                if (!open[c.id]) { open[c.id] = true; fill(); }
                toBox();
            }) : null;
            function fill() {
                thread.innerHTML = '';
                thread.hidden = !open[c.id];
                toggle.classList.toggle('on', !!open[c.id]);
                if (!open[c.id]) return;
                (c.replies || []).forEach(function (r) { thread.appendChild(comment(r, true)); });
                if (data.locked) thread.appendChild(el('p', { 'class': 'cl-note', text: 'Comments are locked.' }));
                else if (!signedIn()) thread.appendChild(el('p', { 'class': 'cl-note', text: 'Sign in to reply.' }));
                else {
                    var w = writeBox(c.kind === 'q' ? 'Answer ' + shownName(c.author) + '’s question' : 'Reply to ' + shownName(c.author), c.kind === 'q' ? 'Answer' : 'Reply', function (text) {
                        open[c.id] = true;
                        return S.call('/lab/comment', { id: p.id, text: text, re: c.id }).then(load);
                    });
                    thread.appendChild(w.box);
                }
                if (window.DKNames) DKNames.find(thread);
            }
            fill();
            node.appendChild(el('div', { 'class': 'cl-row' }, [toggle, replyBtn]));
            node.appendChild(thread);
            return node;
        }
        function reportComment(c) {
            dialog('Report this comment', function (b2, close) {
                var note = el('textarea', { 'class': 'cl-text', maxlength: '500', placeholder: 'What’s wrong with it (optional)' });
                var err = el('div', { 'class': 'cl-err' });
                b2.appendChild(el('div', { 'class': 'cl-note', text: '“' + c.text.slice(0, 200) + '” by ' + shownName(c.author) }));
                b2.appendChild(el('label', { text: 'Details (optional)' }));
                b2.appendChild(note);
                b2.appendChild(err);
                b2.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn('Report', 'go', function () {
                    S.call('/lab/comment/report', { id: p.id, cid: c.id, note: note.value }).then(function (j) { close(); toast(j.text); }, function (e) { err.textContent = errText(e); });
                })]));
            });
        }
        load();
    }

    // ---- [2026-12-17] notifications: comments on your programs, replies to yours and in threads
    // you wrote in, and posts on subpages you subscribe to ----
    function noteText(n) {
        var from = shownName(n.from);
        if (n.kind === 'av') return ['Your profile picture'];
        if (n.kind === 'mod') return [from];
        if (n.kind === 'sub') return [from + ' posted an update on ', el('b', { text: n.sub })];
        if (n.kind === 'docs') return [n.text || 'Your documentation was checked.'];
        if (n.kind === 'contest') return [from + ' ' + (n.text || 'did something in') + ' ', el('b', { text: n.ctitle || 'a contest' })];
        if (n.kind === 'collab') return [from + ' asked you to edit ', el('b', { text: n.title || 'a program' }), ' with them: open it to accept or say no'];
        if (n.kind === 'collabok') return [from + ' said yes to editing ', el('b', { text: n.title || 'a program' }), ' with you'];
        var on = [' on ', el('b', { text: n.title || 'a program' })];
        if (n.kind === 'comment') return [from + (n.q ? ' asked a question' : ' commented')].concat(on);
        if (n.kind === 'reply') return [from + (n.q ? ' answered your question' : ' replied to your comment')].concat(on);
        return [from + ' replied in a thread you’re in'].concat(on);
    }
    function noteHref(n) {
        return n.kind === 'contest' ? CL + '?contest=' + n.con : n.kind === 'docs' && !n.pid ? CL + '?docs=1' : n.kind === 'mod' && !n.pid ? null : n.kind === 'av' ? profileUrl(config.me ? config.me.name : '') : n.kind === 'sub' ? (n.pid ? CL + '?p=' + n.pid + '#updates' : profileUrl(n.owner) + '#sub') : CL + '?p=' + n.pid + (n.cid ? '#c-' + n.cid : '');
    }
    // [2026-12-17] the notifications into box, 20 at a time, the next ones as the end comes into
    // view (scroller: what scrolls, null for the page). Not clicked yet: darker, with a dot.
    // picked(): one was clicked
    function noteList(box, scroller, picked) {
        var foot = el('div', { 'class': 'cl-more-wait' }), last = '', busy = false, more = true, first = true, io = null;
        box.appendChild(foot);
        // (staff: what's waiting comes first)
        var todoBox = el('div', {});
        box.insertBefore(todoBox, foot);
        loadTodos().then(function () { todos.forEach(function (t) { todoBox.appendChild(todoItem(t, picked)); }); });
        function item(n) {
            var href = noteHref(n);
            // ([2026-12-18] a new tab, so the page you were on stays as it was)
            // [2026-12-28] a message from the team or about your docs shows in full; one with nowhere to go isn't a link
            var a = el(href ? 'a' : 'div', { 'class': 'cl-noteitem' + (n.unread ? ' unread' : '') + (n.kind === 'mod' || n.kind === 'docs' ? ' full' : ''), href: href, target: href ? '_blank' : null, rel: href ? 'noopener' : null, onclick: function (e) {
                // [2026-12-20] one that points at the program or contest you are on stays on this page (a comment is scrolled to), no new tab
                try {
                    var u = new URL(href, location.href), cur = qs(), key = u.searchParams.get('p') ? 'p' : u.searchParams.get('contest') ? 'contest' : '';
                    if (key && u.origin === location.origin && u.searchParams.get(key) === cur.get(key)) {
                        if (!u.hash) { e.preventDefault(); }
                        else if (commentJump && commentJump(u.hash)) { e.preventDefault(); history.replaceState(null, '', location.pathname + location.search + u.hash); }
                    }
                } catch (x) {}
                if (n.unread) { n.unread = false; a.classList.remove('unread'); S.call('/lab/notes/read', { id: n.id }).catch(function () {}); }
                if (picked && href) picked();
            } }, [
                avatar(n.from, 36),
                el('div', { 'class': 'nb' }, [el('div', { 'class': 'h' }, noteText(n)), n.text ? el('div', { 'class': 'x', text: n.text }) : null, el('div', { 'class': 'when', text: ago(n.at) })]),
                n.unread ? el('span', { 'class': 'dot', 'aria-label': 'Not read yet' }) : null
            ]);
            return a;
        }
        function load() {
            if (busy || !more || !foot.isConnected) return;
            busy = true;
            foot.textContent = 'Loading…';
            S.call('/lab/notes' + (last ? '?before=' + encodeURIComponent(last) : '')).then(function (j) {
                busy = false;
                foot.textContent = '';
                more = !!j.more;
                if (first && !j.notes.length) box.insertBefore(el('p', { 'class': 'cl-empty', text: 'Nothing yet. When someone comments on your programs, replies to you or posts an update you subscribed to, it shows here.' }), foot);
                if (first && j.unseen) S.call('/lab/notes/seen', {}).then(function () { window.dispatchEvent(new CustomEvent('dk-notes', { detail: 0 })); }, function () {});
                first = false;
                j.notes.forEach(function (n) { box.insertBefore(item(n), foot); last = n.id; });
                if (window.DKNames) DKNames.find(box);
                if (!more) { if (io) io.disconnect(); foot.remove(); return; }
                near();
            }, function (e) {
                busy = false;
                foot.textContent = '';
                foot.appendChild(el('span', { text: errText(e) + ' ' }));
                foot.appendChild(btn('Try again', 'small', load));
            });
        }
        // (started once it's on the page: a dropdown is built before it's shown. Scrolling
        // checks too, in case the watcher misses it)
        var near = function () { if (!foot.isConnected) return; var r = foot.getBoundingClientRect(), bottom = scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight; if (r.top < bottom + 200) load(); };
        setTimeout(function () {
            if (window.IntersectionObserver) { io = new IntersectionObserver(function (es) { if (es.some(function (x) { return x.isIntersecting; })) load(); }, { root: scroller, rootMargin: '200px' }); io.observe(foot); }
            if (scroller) scroller.addEventListener('scroll', near, { passive: true });
            load();
        }, 0);
        return { readAll: function () { [].forEach.call(box.querySelectorAll('.cl-noteitem.unread'), function (a) { a.classList.remove('unread'); var d = a.querySelector('.dot'); if (d) d.remove(); }); } };
    }
    // the bell's dropdown
    function notesMenu(anchor) {
        popMenu(anchor, function (m, close) {
            var list = el('div', { 'class': 'cl-notelist' });
            var L = null;
            m.appendChild(el('div', { 'class': 'cl-notehead' }, [
                el('b', { text: 'Notifications' }),
                el('button', { type: 'button', 'class': 'cl-linkbtn', text: 'Mark all as read', onclick: function () { S.call('/lab/notes/read', { all: true }).then(function () { if (L) L.readAll(); }, function (e) { toast(errText(e), true); }); } })
            ]));
            m.appendChild(list);
            L = noteList(list, list, close);
        }, 'cl-notemenu');
    }
    // (?notes=1, from older links: the same list on a page)
    function notesPage() {
        page.classList.remove('is-wide');
        root.innerHTML = '';
        document.title = 'Notifications · Code Lab';
        root.appendChild(el('h1', { 'class': 'cl-h1', text: 'Notifications' }));
        if (!signedIn()) {
            root.appendChild(el('p', { 'class': 'cl-lede' }, ['Sign in to see your notifications. ', btn('Sign in', 'small', function () { needSignIn(); })]));
            return;
        }
        var box = el('div', { 'class': 'cl-notes' });
        root.appendChild(box);
        noteList(box, null, null);
    }

    // ---- [2026-12-17] a profile: /profile/NAME. [2026-12-27] The account at the top (the site's
    // Account page, account/account.js, in Code Lab's look), then Programs (two pinned and See all),
    // the Subpage and Profile History. /profile/NAME/programs: all their programs (hidden ones too:
    // they open with their link); /profile/NAME/chat: your comments, replies and questions (only yours) ----
    var PROFILE_RX = /\/profile\/([^\/?#]+)(?:\/(programs|chat))?\/?$/;
    function profileName() {
        var m = PROFILE_RX.exec(location.pathname);
        if (m) { try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; } }
        if (/\/profile\/?$/.test(location.pathname)) return new URLSearchParams(location.search).get('u') || (config.me ? config.me.name : '');
        return null;
    }
    // which page of a profile: '' (the profile itself), 'programs' or 'chat'
    function profileView() { var m = PROFILE_RX.exec(location.pathname); return (m && m[2]) || ''; }
    // a link to another page of a profile, opened without loading the page again
    function profileLink(url, cls, kids) {
        return el('a', { 'class': cls, href: url, onclick: function (e) {
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
            e.preventDefault();
            history.pushState(null, '', url);
            route();
            window.scrollTo(0, 0);
        } }, kids);
    }
    function profilePage(name) {
        page.classList.remove('is-wide');
        root.innerHTML = '';
        if (!name) {
            root.appendChild(el('h1', { 'class': 'cl-h1', text: 'Profiles' }));
            root.appendChild(el('p', { 'class': 'cl-lede' }, ['Sign in to see your profile. ', btn('Sign in', 'small', function () { needSignIn(); })]));
            return;
        }
        root.innerHTML = '<p class="cl-wait">Loading…</p>';
        // [2026-12-27] the same page as the site's Account page (account/account.js), in Code Lab's
        // header and fonts: no game stats, only Code Lab things
        [SITE + 'account/account.css', CL + 'profile.css'].forEach(style);
        window.DKAccountEmbed = true;
        dkScript('dk-profile.js', 'DKProfile', function () {
            dkScript('../account/account.js', 'DKAccountPage', function () {
                if (accountView) accountView.destroy();
                root.innerHTML = '';
                var wrap = el('div', { 'class': 'cl-pfwrap' });
                // (on the programs and chat pages: back to the profile)
                if (profileView()) wrap.appendChild(profileLink(profileUrl(name), 'cl-link cl-back-link cl-pfback', [svg('back'), 'Profile']));
                var host = el('div', { 'class': 'acct cl-acctpage' });
                wrap.appendChild(host);
                root.appendChild(wrap);
                accountView = {
                    host: host, name: name, profileUrl: profileUrl, destroy: function () {},
                    lab: profileLab,
                    redraw: function () { hoverCache = {}; profilePage(name); },
                    shut: function (box) { box.appendChild(el('a', { 'class': 'cl-link cl-back-link', href: CL }, [svg('back'), 'Browse programs'])); }
                };
                window.DKAccountPage(accountView);
            });
        });
    }
    var accountView = null;
    // endless scrolling: fn() once, as this end of a list comes near the screen
    function whenSeen(end, fn) {
        if (!window.IntersectionObserver) { end.appendChild(btn('Show more', 'small', fn)); return null; }
        end.style.minHeight = '1px';
        var w = new IntersectionObserver(function (es) {
            if (es.some(function (e) { return e.isIntersecting; })) { w.disconnect(); fn(); }
        }, { rootMargin: '200px' });
        w.observe(end);
        return w;
    }
    function style(href) {
        if (document.querySelector('link[href="' + href + '"]')) return;
        document.head.appendChild(el('link', { rel: 'stylesheet', href: href }));
    }
    // the Code Lab part of a profile, under the account (account.js calls this once the profile is in)
    function profileLab(box, pr) {
        box.innerHTML = '';
        // (the address shows the username as it is now)
        if (/\/profile\/?$/.test(location.pathname)) history.replaceState(null, '', profileUrl(pr.name) + location.hash);
        var view = profileView(), back = root.querySelector('.cl-pfback');
        if (back) back.lastChild.textContent = pr.mine ? 'Your profile' : shownName(pr) + '’s profile';
        if (view) document.title = (view === 'chat' ? 'Chat activity' : 'Programs') + ' · ' + pr.name + ' · Code Lab';
        if (view === 'programs') return allPrograms(box, pr);
        if (view === 'chat') return chatActivity(box, pr);
        // the subpage (#sub: the menu's "My subpage" opens it)
        if (pr.sub || pr.mine) {
            var sp = clPart('sub', 'Subpage');
            sp.body.classList.add('cl-subbody');
            box.appendChild(sp.sec);
            subpage(sp.body, pr);
        }
        pinnedPrograms(box, pr);
        profileHistory(box, pr);
    }
    // one part of the profile, in the Account page's look (a slanted heading and a line), always open
    function clPart(id, title, beside, right) {
        var bar = el('div', { 'class': 'ac-bar' }, [el('span', { 'class': 'ac-pill' }, [el('span', { text: title })]), beside, el('span', { 'class': 'ac-line' }), right]);
        var body = el('div', { 'class': 'ac-body' });
        return { sec: el('section', { 'class': 'ac-card ac-sec open cl-part', id: id }, [bar, body]), body: body };
    }
    // Recent / Top voted; pick('recent' or 'votes') when it changes
    function sortSeg(on, pick) {
        var box = el('div', { 'class': 'seg', role: 'tablist', 'aria-label': 'Sort' });
        [['recent', 'Recent'], ['votes', 'Top voted']].forEach(function (o) {
            box.appendChild(el('button', { type: 'button', role: 'tab', 'data-v': o[0], text: o[1], onclick: function () {
                if (on === o[0]) return;
                on = o[0];
                mark();
                pick(on);
            } }));
        });
        function mark() { [].forEach.call(box.children, function (b) { var y = b.getAttribute('data-v') === on; b.className = y ? 'on' : ''; b.setAttribute('aria-selected', String(y)); }); }
        mark();
        return box;
    }
    // a question in the address (?sort=votes), kept without loading the page again
    function setParam(k, v) {
        var u = new URL(location.href);
        if (v) u.searchParams.set(k, v); else u.searchParams.delete(k);
        history.replaceState(null, '', u.pathname + u.search + u.hash);
    }
    // a pinned program: its picture, title and votes
    function pinCard(p) {
        return el('a', { 'class': 'ac-prog', href: CL + pretty('?p=' + p.id) }, [
            el('div', { 'class': 'th' }, [p.thumb ? el('img', { src: thumbUrl(p), alt: '', loading: 'lazy' }) : el('span', { text: FMT[p.format] || p.format }), p.thumb ? el('span', { 'class': 'cl-tag', text: FMT[p.format] }) : null]),
            el('div', { 'class': 'tt' }, [el('b', { text: p.title }), el('small', { text: '▲ ' + (p.votes || 0) })])]);
    }
    // Programs: the two pinned ones, then See all (the newest of the rest, greyed). The number is of
    // every program on the profile, hidden ones too (the server counts them)
    function pinnedPrograms(box, pr) {
        var total = pr.programs || 0, pins = (pr.pins || []).slice(0, 2), allUrl = profileUrl(pr.name) + '/programs';
        var part = clPart('programs', 'Programs', null, pr.mine ? el('button', { type: 'button', 'class': 'ac-btn small', onclick: function () { choosePins(pr); } }, [svg('pencil'), 'Choose pinned']) : null);
        box.appendChild(part.sec);
        if (!total && !pins.length && !pr.mine) { part.body.appendChild(el('p', { 'class': 'ac-none', text: 'No programs yet.' })); return; }
        var nopins = !pins.length && !pr.mine;
        var grid = el('div', { 'class': 'ac-progs' + (nopins ? ' nopins' : '') });
        if (!nopins) for (var i = 0; i < 2; i++) {
            grid.appendChild(el('div', {}, [el('p', { 'class': 'ac-col-l' }, i === 0 ? [svg('pin'), 'Pinned'] : [' ']),
                pins[i] ? pinCard(pins[i]) : pr.mine ? el('button', { type: 'button', 'class': 'ac-prog empty', onclick: function () { choosePins(pr); } }, [el('span', { 'class': 'th', text: 'Pick a program to pin here' }), el('span', { 'class': 'tt' }, [el('b', { text: ' ' }), el('small', { text: ' ' })])]) : null]));
        }
        var mosaic = el('div', { 'class': 'th' });
        for (var t = 0; t < 4; t++) mosaic.appendChild(el('span', { 'class': 'empty' }));
        mosaic.appendChild(el('div', { 'class': 'see' }, [el('b', { text: 'See all' }), el('small', { text: total + (total === 1 ? ' program' : ' programs') })]));
        grid.appendChild(el('div', {}, [el('p', { 'class': 'ac-col-l', text: 'All' }),
            profileLink(allUrl, 'ac-prog ac-all', [mosaic, el('div', { 'class': 'tt' }, [el('b', { text: pr.mine ? 'All of your programs' : 'All of ' + shownName(pr) + '’s programs' }), el('small', { text: 'Recent or top voted' })])])]));
        part.body.appendChild(grid);
        if (total) S.call('/lab/by?id=' + pr.id).then(function (j) {
            var pinned = pins.map(function (p) { return p.id; });
            (j.programs || []).filter(function (x) { return pinned.indexOf(x.id) < 0; }).slice(0, 4).forEach(function (x, k) {
                var s = el('span', x.thumb ? {} : { text: String(FMT[x.format] || x.format || '').toUpperCase() });
                if (x.thumb) s.style.backgroundImage = 'url("' + thumbUrl(x) + '")';
                mosaic.replaceChild(s, mosaic.children[k]);
            });
        }, function () {});
    }
    // Profile History: five numbers anyone can see (the server counts only what's in the lists);
    // on your own, the last three open your chat activity
    function profileHistory(box, pr) {
        var st = pr.stats || {}, chat = profileUrl(pr.name) + '/chat', sees = pr.mine || staffNow();
        var part = clPart('history', 'Profile History');
        box.appendChild(part.sec);
        function stat(n, label, url) {
            var kids = [el('b', { text: String(n || 0) }), el('span', { text: label })];
            return url ? profileLink(url, 'ph-stat', kids) : el('div', { 'class': 'ph-stat' }, kids);
        }
        part.body.appendChild(el('div', { 'class': 'ph-stats' }, [
            stat(pr.programs, 'Programs', profileUrl(pr.name) + '/programs'),
            stat(st.comments, 'Comments', sees ? chat : null),
            stat(st.replies, 'Replies', sees ? chat + '?tab=replies' : null),
            stat(st.questions, 'Questions', sees ? chat + '?tab=questions' : null),
            stat(st.votes, 'Votes received')
        ]));
        if (sees) part.body.appendChild(profileLink(chat, 'ph-link', ['See all chat activity', svg('arrow')]));
    }
    // /profile/NAME/programs: every one of their programs, newest or most votes first
    function allPrograms(box, pr) {
        var sort = qs().get('sort') === 'votes' ? 'votes' : 'recent';
        var part = clPart('all', 'Programs', el('span', { 'class': 'ac-num', text: String(pr.programs || 0) }), sortSeg(sort, function (v) { sort = v; setParam('sort', v === 'votes' ? v : null); fill(); }));
        box.appendChild(part.sec);
        if (pr.mine) part.body.appendChild(el('p', { 'class': 'ac-note', text: 'Hidden ones are here too, marked hidden: they count in your programs, but they stay out of Browse.' }));
        var list = el('div');
        part.body.appendChild(list);
        function fill() {
            list.innerHTML = '';
            listInto(list, function (pg) { return '/lab/by?id=' + pr.id + '&page=' + pg + (sort === 'votes' ? '&sort=votes' : ''); }, 'No programs yet.');
        }
        fill();
    }
    // /profile/NAME/chat: on your own, and for devs and helpers on anyone's. Comments, replies and questions, newest or most votes first
    var CHAT_TABS = [['comments', 'Comments'], ['replies', 'Replies'], ['questions', 'Questions']];
    function chatActivity(box, pr) {
        var st = pr.stats || {};
        if (!pr.mine && !staffNow()) {
            var shut = clPart('chat', 'Chat activity');
            box.appendChild(shut.sec);
            shut.body.appendChild(el('p', { 'class': 'ac-note', text: 'Only ' + shownName(pr) + ' can see their chat activity.' }));
            return;
        }
        var q = qs(), tab = q.get('tab'), sort = q.get('sort') === 'votes' ? 'votes' : 'recent';
        if (!CHAT_TABS.some(function (t) { return t[0] === tab; })) tab = 'comments';
        var part = clPart('chat', 'Chat activity', el('span', { 'class': 'ac-num', text: String((st.comments || 0) + (st.replies || 0) + (st.questions || 0)) }));
        box.appendChild(part.sec);
        var tabs = el('div', { 'class': 'tabs2', role: 'tablist' }, CHAT_TABS.map(function (t) {
            return el('button', { type: 'button', role: 'tab', 'data-tab': t[0], onclick: function () {
                if (tab === t[0]) return;
                tab = t[0];
                setParam('tab', tab === 'comments' ? null : tab);
                mark();
                fill();
            } }, [t[1] + ' ', el('small', { text: String(st[t[0]] || 0) })]);
        }));
        part.body.appendChild(el('div', { 'class': 'pg-tools' }, [tabs, sortSeg(sort, function (v) { sort = v; setParam('sort', v === 'votes' ? v : null); fill(); })]));
        var list = el('div', { 'class': 'ch-list' });
        part.body.appendChild(list);
        function mark() { [].forEach.call(tabs.children, function (b) { var y = b.getAttribute('data-tab') === tab; b.className = y ? 'on' : ''; b.setAttribute('aria-selected', String(y)); }); }
        var seq = 0;
        function fill() {
            var my = ++seq;
            list.innerHTML = '';
            more(0);
            function more(pg) {
                var wait = el('p', { 'class': 'cl-wait', text: 'Loading…' });
                list.appendChild(wait);
                S.call('/lab/mycomments?kind=' + tab + (pr.mine ? '' : '&id=' + pr.id) + '&page=' + pg + (sort === 'votes' ? '&sort=votes' : '')).then(function (j) {
                    if (my !== seq) return;
                    wait.remove();
                    if (!j.total) { list.appendChild(el('p', { 'class': 'cl-empty', text: 'No ' + tab + ' yet.' })); return; }
                    j.comments.forEach(function (c) { list.appendChild(chatRow(c)); });
                    if (j.more) {
                        var end = el('div', { 'class': 'cl-cm-more' });
                        list.appendChild(end);
                        whenSeen(end, function () { end.remove(); if (my === seq) more(pg + 1); });
                    }
                }, function (e) { if (my === seq) wait.textContent = errText(e); });
            }
        }
        mark();
        fill();
    }
    // one of your comments, replies (an answer, on a question) or questions; it opens where it is
    function chatRow(c) {
        var kind = c.kind === 'reply' ? (c.answer ? 'Answer' : 'Reply') : c.kind === 'question' ? 'Question' : 'Comment';
        return el('a', { 'class': 'ch-row', href: CL + pretty('?p=' + c.pid) + '#c-' + c.cid }, [
            el('span', { 'class': 'on' }, [el('span', { 'class': 'kind', text: kind }), el('span', {}, ['on ', el('b', { text: c.title })]), el('span', { text: new Date(c.at).toLocaleDateString() }),
                el('span', { 'class': 'sc', title: (c.score || 0) + ' votes' }, [svg('up'), String(c.score || 0)])]),
            el('span', { 'class': 'tx', text: c.text })]);
    }
    // a script from the site's assets, loaded once
    function dkScript(file, name, then) {
        if (window[name]) return then();
        var s = document.querySelector('script[data-dk="' + name + '"]');
        if (!s) {
            s = document.createElement('script');
            s.src = SITE + 'assets/' + file;
            s.setAttribute('data-dk', name);
            document.head.appendChild(s);
        }
        s.addEventListener('load', then);
    }
    function choosePins(pr) {
        // (every page of them, so an old one, or one you collaborate on, can be picked too)
        var every = function (pg, got) {
            return S.call('/lab/by?id=' + pr.id + '&page=' + pg).then(function (j) {
                got = got.concat(j.programs);
                return j.more && pg < 20 ? every(pg + 1, got) : got;
            });
        };
        every(0, []).then(function (list) {
            var shown = list.filter(function (x) { return !x.hidden; });
            var chosen = (pr.pinIds || []).slice();
            dialog('Pinned programs', function (box, close) {
                box.appendChild(el('p', { 'class': 'cl-note', text: 'Pick up to two. (Hidden programs can’t be pinned.)' }));
                var listBox = el('div');
                box.appendChild(listBox);
                var draw = function () {
                    listBox.innerHTML = '';
                    if (!shown.length) listBox.appendChild(el('p', { 'class': 'cl-empty', text: 'No programs in the lists yet.' }));
                    shown.forEach(function (x) {
                        var cb = el('input', { type: 'checkbox' });
                        cb.checked = chosen.indexOf(x.id) >= 0;
                        cb.disabled = !cb.checked && chosen.length >= 2;
                        cb.onchange = function () { var i = chosen.indexOf(x.id); if (i >= 0) chosen.splice(i, 1); else chosen.push(x.id); draw(); };
                        listBox.appendChild(el('label', { 'class': 'cl-check' }, [cb, x.title]));
                    });
                };
                draw();
                var err = el('div', { 'class': 'cl-err' });
                box.appendChild(err);
                box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn('Save', 'go', function () {
                    S.call('/lab/pins', { pins: chosen }).then(function () { close(); profilePage(pr.name); }, function (e) { err.textContent = errText(e); });
                })]));
            });
        }, function (e) { toast(errText(e), true); });
    }
    // ---- [2026-12-17] SUBPAGES. A subpage is one of its owner's programs, with a little more:
    // people subscribe to it, and its owner posts updates on it (its Updates tab), which reach
    // the subscribers as notifications. Every one of the owner's programs has a button to it.
    // (One from before this, with no program yet: its updates show on the profile until its
    // owner picks a program.) ----
    function subsText(n) { return n + (n === 1 ? ' subscriber' : ' subscribers'); }
    // Subscribe / Unsubscribe; then redraw()
    function subscribeBtn(pr, s, redraw, cls) {
        if (s.mine) return null;
        if (!signedIn()) return btn('Subscribe', 'small go', function () { needSignIn('Sign in to subscribe.'); }, 'bell');
        var b = btn(s.subscribed ? 'Subscribed' : 'Subscribe', 'small ' + (s.subscribed ? 'on' : 'go') + (cls ? ' ' + cls : ''), function () {
            S.call('/lab/sub/subscribe', { id: pr.id, on: !s.subscribed }).then(function (j) {
                s.subscribed = j.subscribed; s.subs = j.subs;
                redraw();
                toast(j.subscribed ? 'Subscribed: you’ll get a notification when ' + shownName(pr) + ' posts an update on “' + s.title + '”.' : 'Unsubscribed.');
            }, function (e) { toast(errText(e), true); });
        }, s.subscribed ? 'check' : 'bell');
        if (s.subscribed) b.title = 'Unsubscribe';
        return b;
    }
    // one of your programs as your subpage (or another one instead)
    function pickSubProgram(pr, done) {
        S.call('/lab/by?id=' + pr.id).then(function (j) {
            dialog(pr.sub ? 'Change your subpage’s program' : 'Make a subpage', function (box, close) {
                box.appendChild(el('p', { 'class': 'cl-note', text: 'Your subpage is one of your programs, with a little more: people can subscribe to it, and the updates you post on it reach them as notifications. All your programs get a button to it.' }));
                if (!j.programs.length) {
                    box.appendChild(el('p', { 'class': 'cl-note', text: 'You don’t have any programs yet. Make one (a page of news in HTML, a game, anything), then come back, or open it and pick “Make this my subpage” in its settings.' }));
                    box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn('New program', 'go', function () { close(); newProgram(); }, 'plus')]));
                    return;
                }
                var sel = el('select', { 'class': 'cl-input' }, j.programs.map(function (x) { return el('option', { value: x.id, text: x.title + ' (' + FMT[x.format] + ')' }); }));
                if (pr.sub && pr.sub.pid) sel.value = pr.sub.pid;
                var err = el('div', { 'class': 'cl-err' });
                box.appendChild(el('label', { text: 'Program' }));
                box.appendChild(sel);
                if (pr.sub) box.appendChild(el('p', { 'class': 'cl-note', text: 'Its subscribers and updates come along to the program you pick.' }));
                box.appendChild(err);
                box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn(pr.sub ? 'Use this one' : 'Make it my subpage', 'go', function () {
                    S.call('/lab/sub/new', { pid: sel.value }).then(function (r) { close(); hoverCache = {}; toast('“' + r.sub.title + '” is your subpage now.'); done(r.sub); }, function (e) { err.textContent = errText(e); });
                })]));
            });
        }, function (e) { toast(errText(e), true); });
    }
    function endSub(s, done) {
        if (!confirm('Stop “' + s.title + '” being your subpage? Its subscribers and updates go (the program stays).')) return;
        S.call('/lab/sub/end', {}).then(function () { hoverCache = {}; toast('You have no subpage now.'); done(); }, function (e) { toast(errText(e), true); });
    }
    // the updates: newest first, the owner can delete them. setSub(sub) after a change
    function subUpdates(box, pr, s, setSub) {
        if (!s.posts.length) box.appendChild(el('p', { 'class': 'cl-empty', text: s.mine ? 'No updates yet.' : 'No updates yet. Subscribe to hear about the first one.' }));
        // [2026-12-19] anyone signed in can report an update; Digits, Kineto and the helpers can hide one (it's put on the admin page
        // too, with an Undo there) and show it again
        function reportPost(x) {
            dialog('Report this update', function (b2, close) {
                var note = el('textarea', { 'class': 'cl-text', maxlength: '500', placeholder: 'What’s wrong with it (optional)' });
                var err = el('div', { 'class': 'cl-err' });
                b2.appendChild(el('div', { 'class': 'cl-note', text: '“' + x.text.slice(0, 200) + '” on ' + shownName(pr) + '’s subpage' }));
                b2.appendChild(el('label', { text: 'Details (optional)' }));
                b2.appendChild(note);
                b2.appendChild(err);
                b2.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn('Report', 'go', function () {
                    S.call('/lab/sub/report', { owner: pr.id, post: x.id, note: note.value }).then(function (j) { close(); toast(j.text); }, function (e) { err.textContent = errText(e); });
                })]));
            });
        }
        s.posts.forEach(function (x) {
            var icons = [];
            var body = rich(x.text);
            // [2026-12-19] the owner can edit an update (it then says "edited")
            if (s.mine) icons.push(iconBtn('pencil', 'Edit this update', function () {
                var w = writeBox('', 'Save', function (text) { return S.call('/lab/sub/edit', { pid: x.id, text: text }).then(function (j) { setSub(j.sub); toast('Saved.'); }); }, function () { w.box.replaceWith(body); });
                w.text.value = x.text;
                body.replaceWith(w.box);
                w.text.focus();
            }));
            if (s.mine) icons.push(iconBtn('trash', 'Delete this update', function () {
                if (!confirm('Delete this update?')) return;
                S.call('/lab/sub/delete', { pid: x.id }).then(function (j) { setSub(j.sub); }, function (e) { toast(errText(e), true); });
            }));
            else if (signedIn()) icons.push(iconBtn('flag', 'Report this update', function () { reportPost(x); }, 'flag'));
            if (s.staff) icons.push(btn(x.hidden ? 'Show again' : 'Hide', 'small', function () {
                var why = '';
                if (!x.hidden && !pr.mine) { why = (prompt('Hide this post\n\nType why (its owner will see this):', '') || '').trim(); if (!why) return; }
                S.call(x.hidden ? '/lab/sub/unhide' : '/lab/sub/hide', { owner: pr.id, post: x.id, why: why }).then(function (j) { setSub(j.sub); toast(j.text); }, function (e) { toast(errText(e), true); });
            }));
            box.appendChild(el('div', { 'class': 'cl-cm' + (x.hidden ? ' cl-hidden' : '') }, [
                el('div', { 'class': 'cl-cm-head' }, [avatarLink(pr, 32), el('div', { 'class': 'who' }, [nameLink(pr), el('span', { 'class': 'when', text: ago(x.at) + (x.edited ? ' (edited)' : '') })]),
                    icons.length ? el('div', { 'class': 'cl-cm-icons' }, icons) : null]),
                x.hidden ? el('p', { 'class': 'cl-note', text: s.staff ? 'Hidden by ' + (x.hiddenBy || 'a moderator') + '. Only its owner and the staff see it.' : 'A moderator hid this update. Only you see it.' }) : null,
                body
            ]));
        });
        if (window.DKNames) DKNames.find(box);
    }
    function subWrite(box, setSub) {
        var w = writeBox('What’s new? Paste a link to one of your Code Lab programs to show it here.', 'Post update', function (text) {
            return S.call('/lab/sub/post', { text: text }).then(function (j) { setSub(j.sub); toast('Posted. Your subscribers will get a notification.'); });
        });
        w.text.setAttribute('aria-label', 'Write an update');
        box.appendChild(el('div', { 'class': 'cl-postbox', id: 'post' }, [el('label', { text: 'Post an update' }), w.box]));
        return w;
    }
    // on the profile
    function subpage(box, pr) {
        box.innerHTML = '';
        var s = pr.sub;
        var again = function (ns) { pr.sub = ns || null; hoverCache = {}; subpage(box, pr); };
        if (!s) {
            box.appendChild(el('h2', { text: 'Your subpage' }));
            box.appendChild(el('p', { 'class': 'cl-note', text: 'Pick one of your programs to be your subpage: a page of news in HTML, a dev log, the game you’re working on.' }));
            box.appendChild(el('ol', { 'class': 'cl-steps' }, [
                el('li', {}, [el('b', { text: 'Pick a program ' }), '(or open one and choose “Make this my subpage” in its settings).']),
                el('li', {}, [el('b', { text: 'People subscribe ' }), 'from it, from here, or from any of your other programs: they all get a button to it.']),
                el('li', {}, [el('b', { text: 'Post updates ' }), 'in its Updates tab: each one reaches your subscribers as a notification.'])
            ]));
            box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Pick a program', 'go', function () { pickSubProgram(pr, again); }, 'news'), btn('New program', '', newProgram, 'plus')]));
            return;
        }
        // ([2026-12-27] the part's heading says Subpage)
        box.appendChild(el('div', { 'class': 'cl-row space sp-top' }, [
            el('h2', { text: s.title }),
            el('div', { 'class': 'cl-row' }, [
                el('span', { 'class': 'cl-note', text: subsText(s.subs) }),
                s.mine ? btn(s.program ? 'Change program' : 'Pick a program', s.program ? 'small' : 'small go', function () { pickSubProgram(pr, again); }) : null,
                s.mine ? btn('Stop it', 'small bad', function () { endSub(s, again); }) : subscribeBtn(pr, s, function () { subpage(box, pr); })
            ])
        ]));
        if (s.program) {
            // [2026-12-21] a small card with what to do next beside it (a full-size card left half the width empty).
            // [2026-12-27] On a wide screen the latest update itself is there too (sp-upd: profile.css)
            var latest = s.posts.filter(function (x) { return !x.hidden; })[0];
            var side = el('div', { 'class': 'sp-side' });
            if (latest) {
                var said = el('p');
                inline(String(latest.text).replace(/```/g, ''), said);
                side.appendChild(el('div', { 'class': 'sp-upd' }, [
                    el('div', { 'class': 'who' }, [avatarLink(pr, 32), el('span', { 'class': 'nmw' }, [nameLink(pr), el('small', { text: ago(latest.at) })]), el('span', { 'class': 'lab', text: 'Latest update' })]),
                    said]));
            }
            side.appendChild(el('p', { 'class': 'sp-when', text: latest ? 'Latest update ' + ago(latest.at) : 'No updates yet' }));
            side.appendChild(el('a', { 'class': 'cl-btn sp-go', href: CL + pretty('?p=' + s.program.id) + '#updates' }, [svg('news'), s.mine ? 'Post an update' : (s.posts.length ? 'Read the updates (' + s.posts.length + ')' : 'Open it')]));
            box.appendChild(el('div', { 'class': 'sp-row' }, [card(s.program), side]));
            return;
        }
        // (from before subpages were programs, or its program is gone)
        if (s.mine) box.appendChild(el('p', { 'class': 'cl-warnline', text: s.pid ? 'Its program is gone: pick another one.' : 'Subpages are programs now: pick one of yours, and these updates and subscribers move to it.' }));
        if (s.mine) subWrite(box, again);
        subUpdates(box, pr, s, again);
    }
    // a program's own button to its creator's subpage (on every one of their programs), or, on
    // the subpage itself, what it is and Subscribe
    function subChip(info, here, toUpdates) {
        var pr = info.pr, s = info.s;
        var holder = el('div');
        var draw = function () {
            holder.innerHTML = '';
            var label = here ? (s.mine ? 'This is your subpage' : 'This is ' + shownName(pr) + '’s subpage') : (s.mine ? 'Your subpage: ' : shownName(pr) + '’s subpage: ') + s.title;
            holder.appendChild(el('div', { 'class': 'cl-subchip' }, [
                here ? el('a', { href: '#updates', onclick: function (e) { e.preventDefault(); toUpdates(); } }, [svg('news'), el('span', { text: label })])
                    : link('?p=' + s.pid + '#updates', '', null),
                el('span', { 'class': 'cl-note', text: subsText(s.subs) }),
                s.mine ? (here ? btn('Post an update', 'small', toUpdates, 'pencil') : null) : subscribeBtn(pr, s, draw)
            ]));
            if (!here) { var a = holder.querySelector('.cl-subchip > a'); a.removeAttribute('class'); a.title = 'Open the subpage'; a.appendChild(svg('news')); a.appendChild(el('span', { text: label })); }
        };
        draw();
        return holder;
    }

    // ---- contests: Digits and Kineto and the helpers post them; people enter a program ----
    function whenText(t) { return new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }); }
    function statusText(k) {
        if (k.status === 'pending') return 'Waiting for a moderator';
        if (k.status === 'rejected') return 'Not approved';
        if (k.phase === 'finished') return 'Finished';
        if (k.phase === 'active') return 'Running';
        return k.ends ? 'Sign up until ' + whenText(k.ends) : 'Sign up open';
    }
    // text with its web links made clickable (a contest's rules)
    function linked(text) {
        var box = el('div', { 'class': 'cl-desc' }), re = /https?:\/\/[^\s<>"]+[^\s<>".,;:!?)\]]/g, last = 0, m;
        while ((m = re.exec(text))) {
            box.appendChild(document.createTextNode(text.slice(last, m.index)));
            box.appendChild(el('a', { 'class': 'cl-link', href: m[0], target: '_blank', rel: 'noopener noreferrer', text: m[0] }));
            last = m.index + m[0].length;
        }
        box.appendChild(document.createTextNode(text.slice(last)));
        return box;
    }
    function contestDialog(k, done) {
        dialog(k ? 'Edit the contest' : 'New contest', function (box, close) {
            var t = el('input', { 'class': 'cl-input', maxlength: '100', value: k ? k.title : '', placeholder: 'Winter animation contest' });
            var d = el('textarea', { 'class': 'cl-text', maxlength: '5000', placeholder: 'What to make, the rules, how it\u2019s judged, the prizes' });
            d.value = k ? k.description : '';
            d.style.minHeight = '160px';
            var two = function (n) { return (n < 10 ? '0' : '') + n; };
            var local = function (ms) { var x = new Date(ms); return x.getFullYear() + '-' + two(x.getMonth() + 1) + '-' + two(x.getDate()) + 'T' + two(x.getHours()) + ':' + two(x.getMinutes()); };
            var ends = el('input', { 'class': 'cl-input', type: 'datetime-local', value: k && k.ends ? local(k.ends) : '' });
            var closed = el('input', { type: 'checkbox' });
            closed.checked = !!(k && k.closed);
            var mode = el('select', { 'class': 'cl-input' }, [el('option', { value: 'solo', text: 'Solo: one person, one program' }), el('option', { value: 'team', text: 'Teams: each entry has a team name' }), el('option', { value: 'set', text: 'Set teams: people sign up, then I make the teams' })]);
            var scoring = el('select', { 'class': 'cl-input' }, [el('option', { value: 'score', text: 'Scores: ranked by points' }), el('option', { value: 'bracket', text: 'Bracket: rounds, head to head' })]);
            var reward = el('textarea', { 'class': 'cl-text', maxlength: '500', placeholder: 'Rewards (optional): a shout-out, a pinned program, anything you\u2019ll give' });
            if (k) { mode.value = k.mode || 'solo'; scoring.value = k.scoring || 'score'; reward.value = k.reward || ''; }
            reward.style.minHeight = '70px';
            // set teams are made after people sign up (the contest page's \u201CSet teams\u201D)
            var teamsBox = el('div', {}, [el('p', { 'class': 'cl-note', text: 'People sign up first. Then press \u201CSet teams\u201D on the contest\u2019s page to make the teams and choose who is on each.' })]);
            var showTeams = function () { teamsBox.style.display = mode.value === 'set' ? '' : 'none'; };
            mode.addEventListener('change', showTeams);
            showTeams();
            // a starter program (optional): its link or id; the server checks it
            var prog = el('input', { 'class': 'cl-input', value: k && k.program ? k.program.id : '', placeholder: 'Link or id of the program the contest is about' });
            var err = el('div', { 'class': 'cl-err' });
            box.appendChild(el('label', { text: 'Title' })); box.appendChild(t);
            box.appendChild(el('label', { text: 'Rules' })); box.appendChild(d);
            box.appendChild(el('label', { text: 'Who enters' })); box.appendChild(mode); box.appendChild(teamsBox);
            box.appendChild(el('label', { text: 'How it\u2019s decided' })); box.appendChild(scoring);
            box.appendChild(el('label', { text: 'Sign-up closes (optional)' })); box.appendChild(ends);
            box.appendChild(el('label', { text: 'Rewards' })); box.appendChild(reward);
            box.appendChild(el('label', { text: 'Your program' + (config.staff ? ' (optional)' : '') })); box.appendChild(prog);
            if (!k && !config.staff) box.appendChild(el('p', { 'class': 'cl-note', text: 'A moderator checks a contest before it\u2019s public. You\u2019ll get a notification.' }));
            if (k) box.appendChild(el('label', { 'class': 'cl-check' }, [closed, 'Closed now (no more entries)']));
            box.appendChild(err);
            var row = el('div', { 'class': 'cl-row' });
            if (k) row.appendChild(btn('Delete contest', 'bad', function () {
                if (!confirm('Delete \u201C' + k.title + '\u201D? Its entries stay as programs; the contest goes.')) return;
                S.call('/lab/contest/delete', { id: k.id }).then(function () { close(); go('?contests=1'); }, function (e) { err.textContent = errText(e); });
            }));
            row.appendChild(btn('Cancel', '', close));
            row.appendChild(btn(k ? 'Save' : 'Post contest', 'go', function () {
                var body = { title: t.value, description: d.value, ends: ends.value ? new Date(ends.value).getTime() : 0, mode: mode.value, scoring: scoring.value, reward: reward.value };
                var pm = /(?:[?&]p=|\/program\/)([a-z0-9]{12})(?![a-z0-9])/.exec(prog.value) || /^\s*([a-z0-9]{12})\s*$/.exec(prog.value);
                body.program = pm ? pm[1] : (prog.value.trim() ? prog.value.trim() : '');
                if (k) { body.id = k.id; body.closed = closed.checked; }
                S.call(k ? '/lab/contest/edit' : '/lab/contest/new', body).then(function (j) { close(); done(j.contest); }, function (e) { err.textContent = errText(e); });
            }));
            box.appendChild(row);
        });
    }
    function contestsPage() {
        page.classList.remove('is-wide');
        root.innerHTML = '';
        root.appendChild(el('h1', { 'class': 'cl-h1', text: 'Contests' }));
        root.appendChild(el('p', { 'class': 'cl-lede', text: 'Contests by people like you. Sign up for one that\u2019s open, follow the ones running, see who won. Run your own: a moderator checks it first.' }));
        var top = el('div', { 'class': 'cl-row cl-new' }), box = el('div', {}, [el('p', { 'class': 'cl-wait', text: 'Loading the contests\u2026' })]);
        root.appendChild(top);
        root.appendChild(box);
        S.call('/lab/contests').then(function (j) {
            config.staff = !!j.staff;
            box.innerHTML = '';
            if (signedIn()) top.appendChild(btn('Run a contest', 'go', function () { contestDialog(null, function (k) { toast(k.status === 'pending' ? 'Posted. A moderator will check it, then it\u2019s public.' : 'Posted.'); go('?contest=' + k.id); }); }));
            // [2026-12-26] three rows of cards (the sketched page): Upcoming (sign up now), Active, Past
            var pub = j.contests.filter(function (k) { return !k.status; }), now = Date.now();
            var pop = function (k) { return (k.entries || 0) + (k.signups || 0) + (k.followers || 0); };
            var hot = function (k) { return (pop(k) + 1) / Math.pow(Math.max(0, now - k.at) / 864e5 + 2, 0.8); };
            var ended = function (k) { return k.ended || k.ends || k.at; };
            var up = pub.filter(function (k) { return k.phase === 'signup'; }).sort(function (a, z) { return hot(z) - hot(a); });
            var act = pub.filter(function (k) { return k.phase === 'active'; }).sort(function (a, z) { return pop(z) - pop(a) || z.at - a.at; });
            var past = pub.filter(function (k) { return k.phase === 'finished'; }).sort(function (a, z) { return ended(z) - ended(a); });
            contestSection(box, 'up', 'Upcoming', 'Sign up now!', 'Hottest first', up.map(upcomingCard), 4, 'Nothing open for sign-up right now.', true);
            contestSection(box, 'act', 'Active', '', 'Most popular first', act.map(activeCard), 3, 'No contests running right now.');
            contestSection(box, 'past', 'Past', '', 'Most recently ended first', past.map(pastCard), 4, 'No finished contests yet.');
            // yours that wait for a moderator (or weren't approved): only you (and moderators) see them
            var wait = j.contests.filter(function (k) { return !!k.status; });
            if (wait.length) {
                var list = el('div', { 'class': 'cl-clist' });
                box.appendChild(el('section', { 'class': 'cl-ksec wait' }, [el('div', { 'class': 'cl-khead' }, [el('h2', { text: 'Yours and waiting' })]), list]));
                wait.forEach(function (k) { contestRow(list, k); });
            }
        }, function (e) { box.innerHTML = ''; box.appendChild(el('p', { 'class': 'cl-empty', text: errText(e) })); });
    }
    function kindText(k) { return (k.mode === 'team' || k.mode === 'set' ? 'Teams' : 'Solo') + ' \u00b7 ' + (k.scoring === 'bracket' ? 'Bracket' : 'Scores'); }
    function countText(k) { return k.mode === 'set' && !k.entries ? (k.signups || 0) + ' signed up' : k.entries + (k.entries === 1 ? ' entry' : ' entries'); }
    function dayText(t, time) { return new Date(t).toLocaleString([], time ? { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' } : { month: 'short', day: 'numeric' }); }
    function contestLink(k, cls, kids) {
        return el('a', { 'class': 'cl-kc ' + cls, href: CL + pretty('?contest=' + k.id), onclick: function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); go('?contest=' + k.id); } }, kids);
    }
    function kPic(p, cls, kids) {
        return el('div', { 'class': 'img ' + cls }, [p && p.thumb ? el('img', { src: thumbUrl(p), alt: '', loading: 'lazy' }) : el('span', { 'class': 'noart' })].concat(kids || []));
    }
    function kWho(a, size) { return el('span', { 'class': 'who' }, [avatar(a, size), el('span', { text: shownName(a) })]); }
    function kChip(text, cls) { return el('span', { 'class': 'chip' + (cls ? ' ' + cls : ''), text: text }); }
    // Upcoming: the contest's program picture, or (with none) a text card with more of the rules
    function upcomingCard(k) {
        var sign = kChip(k.ends ? 'Sign up until ' + dayText(k.ends) : 'Sign-up open', 'go');
        if (k.program && k.program.thumb) return contestLink(k, 'pic', [
            kPic(k.program, '', [el('span', { 'class': 'tag', text: kindText(k) })]),
            el('div', { 'class': 'body' }, [el('div', { 'class': 't', text: k.title }), el('div', { 'class': 'd two', text: k.description || '' }), el('div', { 'class': 'f' }, [kWho(k.by, 22), sign])])
        ]);
        return contestLink(k, 'nopic', [el('div', { 'class': 'body' }, [
            el('div', { 'class': 'kick', text: kindText(k) + (k.reward ? ' \u00b7 Rewards' : '') }),
            el('div', { 'class': 't big', text: k.title }),
            el('div', { 'class': 'by', text: 'by ' + shownName(k.by) }),
            el('div', { 'class': 'd many', text: k.description || '' }),
            el('div', { 'class': 'f' }, [kChip(countText(k)), sign])
        ])]);
    }
    // Active: a bigger picture with the title and when sign-up closed on it
    function activeCard(k) {
        var closed = k.ends && k.ends <= Date.now() ? 'Sign-up closed ' + dayText(k.ends, true) : 'Sign-up closed';
        return contestLink(k, 'act', [
            kPic(k.program, '', [el('div', { 'class': 'over' }, [el('div', { 'class': 'ot', text: k.title }), el('div', { 'class': 'od', text: closed })])]),
            el('div', { 'class': 'body row' }, [kWho(k.by, 22), el('span', { 'class': 'sp' }), kChip(kindText(k)), kChip(countText(k)), kChip((k.followers || 0) + ' following')])
        ]);
    }
    // Past: the contest (with its program's picture if it has one), and the winner small at the bottom
    function pastCard(k) {
        var w = k.winner;
        return contestLink(k, 'past', [
            k.program && k.program.thumb ? kPic(k.program, 'wide', [el('span', { 'class': 'tag', text: 'Contest program: ' + k.program.title })]) : null,
            el('div', { 'class': 'body' }, [
                el('div', { 'class': 'kick done', text: 'Finished \u00b7 ' + kindText(k) }),
                el('div', { 'class': 't', text: k.title }),
                el('div', { 'class': 'by', text: 'by ' + shownName(k.by) }),
                el('div', { 'class': 'd two', text: k.description || 'No rules written.' }),
                el('div', { 'class': 'f left' }, [kChip(countText(k)), kChip((k.followers || 0) + ' following')]),
                w ? el('div', { 'class': 'winrow' }, [
                    el('div', { 'class': 'cov' }, [w.thumb ? el('img', { src: thumbUrl(w), alt: '', loading: 'lazy' }) : el('span', { 'class': 'noart' })]),
                    el('div', { 'class': 'wi' }, [el('div', { 'class': 'wl' }, [svg('award'), ' Winner']), el('div', { 'class': 'wt', text: w.title }), el('div', { 'class': 'wa' }, [avatar(w.author, 16), el('span', { text: shownName(w.author) })])])
                ]) : null
            ])
        ]);
    }
    // a titled row of cards: the first row shows, the next peeks out under a fade, and the round
    // button shows the rest (and folds them away again). all: every card, no button ([2026-12-28] Upcoming)
    function contestSection(box, cls, title, sub, sort, cards, perRow, none, all) {
        var grid = el('div', { 'class': 'cl-kgrid g' + perRow }, cards), clip = el('div', { 'class': 'cl-kclip' }, [grid]);
        var label = el('span', { 'class': 'cl-kmore-l' }), open = false;
        var toggle = el('button', { type: 'button', 'class': 'cl-kmore-b', 'aria-expanded': 'false', onclick: function () { open = !open; fit(); } }, [svg('down'), label]);
        var more = el('div', { 'class': 'cl-kmore' }, [el('span', { 'class': 'ln' }), toggle, el('span', { 'class': 'ln' })]);
        box.appendChild(el('section', { 'class': 'cl-ksec ' + cls }, [
            el('div', { 'class': 'cl-khead' }, [el('h2', { text: title }), sub && cards.length ? el('span', { 'class': 'sub', text: sub }) : null, cards.length > 1 ? el('span', { 'class': 'sort', text: sort }) : null]),
            cards.length ? clip : el('p', { 'class': 'cl-empty', text: none }),
            cards.length && !all ? more : null
        ]));
        if (!cards.length || all) return;
        function fit() {
            if (!clip.isConnected) return;
            var cols = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length || perRow, hidden = cards.length - cols;
            more.style.display = hidden > 0 ? '' : 'none';
            clip.classList.toggle('faded', hidden > 0 && !open);
            clip.style.maxHeight = hidden > 0 && !open ? (cards[0].offsetHeight + 110) + 'px' : '';
            toggle.classList.toggle('open', open);
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            label.textContent = open ? 'Show less' : 'Show ' + hidden + ' more';
        }
        fit();
        if (window.ResizeObserver) new ResizeObserver(fit).observe(grid);
    }
    function contestRow(box, k) {
        box.appendChild(el('a', { 'class': 'cl-contest', href: CL + pretty('?contest=' + k.id), onclick: function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); go('?contest=' + k.id); } }, [
            el('div', { 'class': 't', text: k.title }),
            el('div', { 'class': 'm' }, [
                el('span', { 'class': 'cl-tag' + (k.phase === 'signup' && !k.status ? ' open' : ''), text: statusText(k) }),
                el('span', { text: (k.mode === 'team' || k.mode === 'set' ? 'Teams' : 'Solo') + ' \u00B7 ' + (k.scoring === 'bracket' ? 'Bracket' : 'Scores') }),
                el('span', { text: k.mode === 'set' && !k.entries ? (k.signups || 0) + ' signed up' : k.entries + (k.entries === 1 ? ' entry' : ' entries') }),
                el('span', { text: 'by ' + shownName(k.by) }),
                k.reward ? el('span', { 'class': 'cl-inl' }, [svg('gift'), ' Rewards']) : null
            ].filter(Boolean)),
            k.podium && k.podium.length ? el('div', { 'class': 'm' }, k.podium.map(function (x, i) { return el('span', { 'class': 'cl-inl cl-place' + (i + 1) }, [svg('award'), ' ' + ['1st', '2nd', '3rd'][i] + ': ' + x.title + ' by ' + shownName(x.author)]); })) : null
        ].filter(Boolean)));
    }
    function contestPage(id) {
        page.classList.remove('is-wide');
        root.innerHTML = '<p class="cl-wait">Loading the contest\u2026</p>';
        S.call('/lab/contest?id=' + encodeURIComponent(id)).then(function (j) { config.staff = !!j.staff; drawContest(j.contest, j.staff); }, function (e) {
            root.innerHTML = '';
            root.appendChild(el('h1', { 'class': 'cl-h1', text: 'Not here' }));
            root.appendChild(el('p', { 'class': 'cl-lede', text: errText(e) }));
            root.appendChild(backLink('?contests=1', 'Contests'));
        });
    }
    var PLACE = ['1st place', '2nd place', '3rd place'];
    function drawContest(k, staff) {
        root.innerHTML = '';
        document.title = k.title + ' \u00B7 Code Lab';
        root.appendChild(el('p', {}, [backLink('?contests=1', 'Contests')]));
        root.appendChild(el('h1', { 'class': 'cl-title', text: k.title }));
        root.appendChild(el('div', { 'class': 'cl-by' }, ['by ', nameLink(k.by), ' \u00B7 ', el('span', { 'class': 'cl-tag' + (k.phase === 'signup' && !k.status ? ' open' : ''), text: statusText(k) }), ' \u00B7 ', (k.mode === 'team' || k.mode === 'set' ? 'Teams' : 'Solo') + ' \u00B7 ' + (k.scoring === 'bracket' ? 'Bracket' : 'Scores')]));
        if (k.status === 'pending') root.appendChild(el('p', { 'class': 'cl-note', text: 'A moderator is checking this contest. When it\u2019s approved it goes in the list for everyone. Changing its title, rules, rewards or program sends it back to be checked.' }));
        if (k.status === 'rejected') root.appendChild(el('p', { 'class': 'cl-note', text: 'This contest wasn\u2019t approved. Change it (Edit contest) and it goes back to a moderator.' }));
        if (k.description) root.appendChild(linked(k.description));
        if (k.reward) root.appendChild(el('section', { 'class': 'cl-sec' }, [el('h2', { 'class': 'cl-inl' }, [svg('gift'), ' Rewards']), linked(k.reward)]));
        // the starter program: open it, or spin it off (the program page opens the Spin-off box)
        if (k.program) {
            var pc = card(k.program);
            root.appendChild(el('section', { 'class': 'cl-sec' }, [el('h2', { text: 'Start from this program' }), el('div', { 'class': 'cl-grid' }, [pc]),
                el('div', { 'class': 'cl-row' }, [(k.mode === 'set' ? k.myTeam && k.phase !== 'finished' : k.open) ? btn('Spin off to enter', 'go', function () { go('?p=' + k.program.id + '&spinoff=1'); }) : null, btn('Open it', 'small', function () { go('?p=' + k.program.id); })].filter(Boolean))]));
        }
        var acts = el('div', { 'class': 'cl-row', style: 'margin:18px 0' });
        root.appendChild(acts);
        var again = function (c) { drawContest(c, staff); };
        var manage = !!(staff || k.own);
        // [2026-12-21] set teams: sign up first; once you're on a team you can enter (until it's finished)
        var isSet = k.mode === 'set';
        var canEnter = isSet ? !!k.myTeam && k.phase !== 'finished' : k.open;
        var signUp = function (on) {
            S.call('/lab/contest/signup', { id: k.id, on: on }).then(function (j) { toast(on ? 'You\u2019re signed up!' : 'You\u2019re off the list.'); again(j.contest); }, function (e) { toast(errText(e), true); });
        };
        if (isSet && !k.status && !k.myTeam) {
            if (k.signedUp) {
                acts.appendChild(el('span', { 'class': 'cl-note', text: 'You\u2019re signed up. ' + shownName(k.by) + ' makes the teams: you\u2019ll get a notification.' }));
                if (k.phase !== 'finished') acts.appendChild(btn('Leave', 'small bad', function () { signUp(false); }));
            } else if (k.phase === 'signup') acts.appendChild(signedIn() ? btn('Sign up', 'go', function () { signUp(true); }) : btn('Sign in to sign up', '', function () { needSignIn('Sign in to sign up for the contest.'); }));
        }
        if (isSet && !k.status && k.myTeam) {
            acts.appendChild(el('span', { 'class': 'cl-tag open', text: 'Your team: ' + k.myTeam }));
            if (k.signedUp && k.phase !== 'finished') acts.appendChild(btn('Leave', 'small bad', function () {
                if (confirm('Leave this contest? You\u2019ll come off your team, and your entry comes out.')) signUp(false);
            }));
        }
        if (canEnter && signedIn() && !k.status) {
            if (k.mine) {
                var entry = (k.programs || []).find(function (x) { return x.id === k.mine; });
                acts.appendChild(el('span', { 'class': 'cl-note' }, ['Your entry: ', link('?p=' + k.mine, entry ? entry.title : 'your program'), k.myTeam ? ' (team ' + k.myTeam + ')' : '']));
                acts.appendChild(btn('Swap it', 'small', function () { enter(k, again); }));
                acts.appendChild(btn('Take it out', 'small bad', function () {
                    S.call('/lab/contest/enter', { id: k.id, out: true }).then(function (j) { toast('Your entry is out.'); again(j.contest); }, function (e) { toast(errText(e), true); });
                }));
            } else acts.appendChild(btn('Enter a program', 'go', function () { enter(k, again); }));
        } else if (!isSet && k.open && !k.status) acts.appendChild(btn('Sign in to enter', '', function () { needSignIn('Sign in to enter the contest.'); }));
        if (manage) {
            acts.appendChild(btn('Edit contest', 'small', function () { contestDialog(k, again); }));
            if (!k.status) {
                if (isSet) acts.appendChild(btn('Set teams', 'small go', function () { teamsDialog(k, again); }));
                if (k.programs.length) acts.appendChild(btn('Pick winners', 'small', function () { pickWinners(k, again); }));
                acts.appendChild(btn(k.phase === 'finished' ? 'Open it again' : 'Finish contest', 'small', function () {
                    S.call('/lab/contest/finish', { id: k.id, on: k.phase !== 'finished' }).then(function (j) { again(j.contest); }, function (e) { toast(errText(e), true); });
                }));
                if (k.phase === 'signup') acts.appendChild(btn('Close sign-up', 'small', function () {
                    S.call('/lab/contest/edit', { id: k.id, closed: true }).then(function (j) { again(j.contest); }, function (e) { toast(errText(e), true); });
                }));
            }
        }
        // the stats
        if (!k.status && k.stats) root.appendChild(el('div', { 'class': 'cl-stats' }, [
            isSet ? el('span', {}, [el('b', { text: String(k.signups || 0) }), ' signed up']) : null,
            el('span', {}, [el('b', { text: String(k.stats.players) }), isSet ? ' entries' : k.mode === 'team' ? ' teams/players in' : ' players in']),
            k.stats.scored ? el('span', {}, ['Top score ', el('b', { text: String(k.stats.top) })]) : null,
            el('span', {}, [el('b', { text: String(k.stats.updates) }), ' updates'])
        ].filter(Boolean)));
        // set teams: who is on each, and who is waiting for one
        if (!k.status && isSet) {
            var placed = {}, listed = function (people) {
                var line = el('span', {});
                people.forEach(function (m, i) { if (i) line.appendChild(document.createTextNode(', ')); line.appendChild(document.createTextNode(m.name)); });
                return line;
            };
            var tsec = el('section', { 'class': 'cl-sec' }, [el('h2', { text: 'Teams' })]);
            (k.teams || []).forEach(function (tm) {
                tm.members.forEach(function (m) { placed[m.name] = 1; });
                tsec.appendChild(el('p', {}, [el('b', { text: tm.name }), ': ', tm.members.length ? listed(tm.members) : 'no one yet']));
            });
            if (!(k.teams || []).length) tsec.appendChild(el('p', { 'class': 'cl-empty', text: 'No teams yet: they are made from the people who sign up.' }));
            var waiting = (k.people || []).filter(function (m) { return !placed[m.name]; });
            if (waiting.length) tsec.appendChild(el('p', {}, [el('b', { text: 'Signed up, no team yet (' + waiting.length + ')' }), ': ', listed(waiting)]));
            root.appendChild(tsec);
        }
        // updates from the person running it
        if (!k.status) {
            var usec = el('section', { 'class': 'cl-sec' }, [el('h2', { text: 'Updates' })]);
            root.appendChild(usec);
            // [2026-12-19] follow the updates (a thread like a subpage's): everyone who signed up already does; anyone can, and stop
            if (!k.own) {
                var folBtn = btn(k.subscribed ? 'Following updates' : 'Follow updates', 'small ' + (k.subscribed ? 'on' : 'go'), function () {
                    if (needSignIn('Sign in to follow a contest’s updates.')) return;
                    S.call('/lab/contest/subscribe', { id: k.id, on: !k.subscribed }).then(function (j) {
                        k.subscribed = j.subscribed; k.followers = j.followers;
                        again(k);
                        toast(j.subscribed ? 'You’ll get a notification when ' + shownName(k.by) + ' posts an update.' : 'Unfollowed.');
                    }, function (e) { toast(errText(e), true); });
                }, k.subscribed ? 'check' : 'bell');
                usec.appendChild(el('div', { 'class': 'cl-row' }, [folBtn, el('span', { 'class': 'cl-note', text: (k.followers || 0) + (k.followers === 1 ? ' follower' : ' followers') })]));
            } else if (k.followers) usec.appendChild(el('p', { 'class': 'cl-note', text: k.followers + (k.followers === 1 ? ' person follows' : ' people follow') + ' these updates.' }));
            if (manage) {
                var ut = el('textarea', { 'class': 'cl-text', maxlength: '1000', placeholder: 'Post an update: everyone signed up is notified' });
                ut.style.minHeight = '70px';
                usec.appendChild(ut);
                usec.appendChild(el('div', { 'class': 'cl-row' }, [btn('Post update', 'go', function () {
                    if (!ut.value.trim()) return;
                    S.call('/lab/contest/update', { id: k.id, text: ut.value }).then(function (j) { toast('Posted. The players were told.'); again(j.contest); }, function (e) { toast(errText(e), true); });
                })]));
            }
            if (!k.updates.length) usec.appendChild(el('p', { 'class': 'cl-empty', text: manage ? 'No updates yet.' : 'No updates yet. Follow them to hear about the first one.' }));
            k.updates.forEach(function (u) { usec.appendChild(el('div', { 'class': 'cl-cm' }, [el('div', { 'class': 'cl-cm-head' }, [el('div', { 'class': 'who' }, [el('span', { 'class': 'when', text: ago(u.at) })])]), linked(u.text)])); });
        }
        // the bracket
        if (!k.status && k.scoring === 'bracket' && (manage || k.bracket)) {
            var bsec = el('section', { 'class': 'cl-sec' }, [el('h2', { text: 'Bracket' })]);
            root.appendChild(bsec);
            if (k.bracket) { var pre = el('pre', { 'class': 'cl-desc' }); pre.textContent = k.bracket; bsec.appendChild(pre); }
            if (manage) bsec.appendChild(btn(k.bracket ? 'Edit the bracket' : 'Write the bracket', 'small', function () {
                dialog('The bracket', function (box, close) {
                    var bt = el('textarea', { 'class': 'cl-text', maxlength: '3000', placeholder: 'Round 1\nAnna vs Ben\nCleo vs Dev\n\nFinal: winner vs winner' });
                    bt.value = k.bracket || ''; bt.style.minHeight = '220px';
                    var err = el('div', { 'class': 'cl-err' });
                    box.appendChild(bt); box.appendChild(err);
                    box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn('Save', 'go', function () {
                        S.call('/lab/contest/bracket', { id: k.id, text: bt.value }).then(function (j) { close(); again(j.contest); }, function (e) { err.textContent = errText(e); });
                    })]));
                });
            }));
        }
        var sec = el('section', { 'class': 'cl-sec' }, [el('h2', { text: 'Entries (' + k.programs.length + ')' })]);
        root.appendChild(sec);
        if (!k.programs.length) sec.appendChild(el('p', { 'class': 'cl-empty', text: 'No entries yet.' }));
        else {
            var grid = el('div', { 'class': 'cl-grid' });
            k.programs.forEach(function (x) {
                var c = card(x);
                if (x.team) c.querySelector('.pic').appendChild(el('span', { 'class': 'cl-place', style: 'left:8px;right:auto;top:8px', text: 'Team ' + x.team }));
                if (typeof x.score === 'number' && !x.winner) c.querySelector('.pic').appendChild(el('span', { 'class': 'cl-place', text: x.score + ' pts' }));
                if (manage && !k.status) {
                    var tools = el('div', { 'class': 'cl-row', style: 'padding:6px 10px' });
                    var sc = el('input', { 'class': 'cl-input', type: 'number', value: typeof x.score === 'number' ? String(x.score) : '', placeholder: 'Score', style: 'width:90px' });
                    sc.onchange = function () { S.call('/lab/contest/score', { id: k.id, pid: x.id, score: sc.value === '' ? null : Number(sc.value) }).then(function (j) { again(j.contest); }, function (e) { toast(errText(e), true); }); };
                    tools.appendChild(sc);
                    tools.appendChild(btn('Remove', 'small bad', function () {
                        if (!confirm('Take \u201C' + x.title + '\u201D out of the contest? They can\u2019t sign up again unless you let them back in.')) return;
                        S.call('/lab/contest/remove', { id: k.id, pid: x.id }).then(function (j) { again(j.contest); }, function (e) { toast(errText(e), true); });
                    }));
                    c.appendChild(tools);
                }
                if (x.winner) { c.classList.add('win'); c.querySelector('.pic').appendChild(el('span', { 'class': 'cl-place', text: PLACE[x.winner - 1] || x.winner + 'th place' })); }
                grid.appendChild(c);
            });
            sec.appendChild(grid);
        }
        if (k.own && (k.removed || []).length) {
            var rsec = el('section', { 'class': 'cl-sec' }, [el('h2', { text: 'Taken out' })]);
            root.appendChild(rsec);
            k.removed.forEach(function (u) {
                rsec.appendChild(el('div', { 'class': 'cl-row' }, [el('span', { text: u.name }), btn('Let back in', 'small', function () {
                    S.call('/lab/contest/remove', { id: k.id, user: u.id, undo: true }).then(function (j) { again(j.contest); }, function (e) { toast(errText(e), true); });
                })]));
            });
        }
    }
    // enter one of your programs (not hidden ones: everyone should see an entry)
    // [2026-12-21] set teams: made after people have signed up: name the teams, then give each person one
    function teamsDialog(k, done) {
        dialog('Set teams', function (box, close) {
            var people = [], seen = {}, on = {};
            var add = function (m) { if (!seen[m.name]) { seen[m.name] = 1; people.push(m); } };
            (k.people || []).forEach(add);
            (k.teams || []).forEach(function (t, i) { t.members.forEach(function (m) { add(m); on[m.name] = i; }); });
            var names = k.teams && k.teams.length ? k.teams.map(function (t) { return t.name; }) : ['Team 1', 'Team 2'];
            var namesBox = el('div', {}), peopleBox = el('div', {}), err = el('div', { 'class': 'cl-err' });
            var draw = function () {
                namesBox.innerHTML = '';
                names.forEach(function (n, i) {
                    var inp = el('input', { 'class': 'cl-input', maxlength: '40', value: n, 'aria-label': 'Name of team ' + (i + 1) });
                    inp.addEventListener('input', function () {
                        names[i] = inp.value;
                        Array.prototype.forEach.call(peopleBox.querySelectorAll('select'), function (s) { s.options[i + 1].textContent = inp.value || 'Team ' + (i + 1); });
                    });
                    namesBox.appendChild(el('div', { 'class': 'cl-teamrow' }, [inp, names.length > 1 ? btn('Remove', 'small', function () {
                        names.splice(i, 1);
                        Object.keys(on).forEach(function (p) { if (on[p] === i) delete on[p]; else if (on[p] > i) on[p]--; });
                        draw();
                    }) : null].filter(Boolean)));
                });
                peopleBox.innerHTML = '';
                if (!people.length) peopleBox.appendChild(el('p', { 'class': 'cl-empty', text: 'Nobody has signed up yet.' }));
                people.forEach(function (m) {
                    var sel = el('select', { 'class': 'cl-input', 'aria-label': 'Team for ' + m.name }, [el('option', { value: '', text: 'No team' })].concat(names.map(function (n, i) { return el('option', { value: String(i), text: n || 'Team ' + (i + 1) }); })));
                    sel.value = on[m.name] === undefined ? '' : String(on[m.name]);
                    sel.addEventListener('change', function () { if (sel.value === '') delete on[m.name]; else on[m.name] = Number(sel.value); });
                    peopleBox.appendChild(el('div', { 'class': 'cl-teamrow' }, [el('span', { text: m.name }), sel]));
                });
            };
            box.appendChild(el('label', { text: 'Teams' }));
            box.appendChild(namesBox);
            box.appendChild(el('div', { 'class': 'cl-row' }, [
                btn('Add a team', 'small', function () { if (names.length < 20) { names.push('Team ' + (names.length + 1)); draw(); } }),
                btn('Shuffle everyone in', 'small', function () {
                    var mix = people.slice();
                    for (var i = mix.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = mix[i]; mix[i] = mix[j]; mix[j] = t; }
                    mix.forEach(function (m, n) { on[m.name] = n % names.length; });
                    draw();
                })
            ]));
            box.appendChild(el('label', { text: 'Who is on each' }));
            box.appendChild(peopleBox);
            box.appendChild(err);
            box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn('Save teams', 'go', function () {
                var teams = names.map(function (n, i) { return { name: n, members: people.filter(function (m) { return on[m.name] === i; }).map(function (m) { return m.name; }) }; });
                S.call('/lab/contest/edit', { id: k.id, teams: teams }).then(function (j) { close(); toast('Teams saved. The players were told.'); done(j.contest); }, function (e) { err.textContent = errText(e); });
            })]));
            draw();
        });
    }
    function enter(k, done) {
        if (!config.me) return needSignIn('Sign in to enter the contest.');
        S.call('/lab/by?id=' + config.me.id).then(function (j) {
            var mine = j.programs.filter(function (x) { return !x.hidden; });
            dialog('Enter \u201C' + k.title + '\u201D', function (box, close) {
                if (!mine.length) {
                    box.appendChild(el('p', { 'class': 'cl-note', text: 'You have no programs in the lists yet. Make one (or show a hidden one), then come back.' }));
                    box.appendChild(el('div', { 'class': 'cl-row' }, [btn('OK', '', close)]));
                    return;
                }
                var sel = el('select', { 'class': 'cl-input' }, mine.map(function (x) { return el('option', { value: x.id, text: x.title + ' (' + FMT[x.format] + ')' }); }));
                var err = el('div', { 'class': 'cl-err' });
                box.appendChild(el('label', { text: 'Your program' }));
                box.appendChild(sel);
                if (k.mode === 'set' && !k.myTeam) { box.innerHTML = ''; box.appendChild(el('p', { 'class': 'cl-note', text: 'Sign up first. Once ' + shownName(k.by) + ' puts you on a team, you can enter a program.' })); box.appendChild(el('div', { 'class': 'cl-row' }, [btn('OK', '', close)])); return; }
                var team = el('input', { 'class': 'cl-input', maxlength: '40', value: k.myTeam || '', placeholder: 'Your team\u2019s name' });
                if (k.mode === 'set') box.appendChild(el('p', { 'class': 'cl-note', text: 'Your team: ' + k.myTeam }));
                if (k.mode === 'team') { box.appendChild(el('label', { text: 'Team name' })); box.appendChild(team); }
                box.appendChild(el('p', { 'class': 'cl-note', text: 'One entry each: entering another one swaps it.' }));
                box.appendChild(err);
                box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn('Enter it', 'go', function () {
                    S.call('/lab/contest/enter', { id: k.id, pid: sel.value, team: team.value }).then(function (r) { close(); toast('You\u2019re in!'); done(r.contest); }, function (e) { err.textContent = errText(e); });
                })]));
            });
        }, function (e) { toast(errText(e), true); });
    }
    function pickWinners(k, done) {
        dialog('Pick the winners', function (box, close) {
            var order = (k.winners || []).slice();
            var list = el('div');
            box.appendChild(el('p', { 'class': 'cl-note', text: 'Tick them in order: the first you tick is 1st place.' }));
            box.appendChild(list);
            function draw() {
                list.innerHTML = '';
                k.programs.forEach(function (x) {
                    var cb = el('input', { type: 'checkbox' });
                    cb.checked = order.indexOf(x.id) >= 0;
                    cb.onchange = function () { var i = order.indexOf(x.id); if (i >= 0) order.splice(i, 1); else order.push(x.id); draw(); };
                    var place = order.indexOf(x.id);
                    list.appendChild(el('label', { 'class': 'cl-check' }, [cb, x.title + ' by ' + shownName(x.author) + (place >= 0 ? '  \u2014 ' + (PLACE[place] || (place + 1) + 'th place') : '')]));
                });
            }
            draw();
            var err = el('div', { 'class': 'cl-err' });
            box.appendChild(err);
            box.appendChild(el('div', { 'class': 'cl-row' }, [btn('Cancel', '', close), btn('Save winners', 'go', function () {
                S.call('/lab/contest/winners', { id: k.id, winners: order }).then(function (j) { close(); done(j.contest); }, function (e) { err.textContent = errText(e); });
            })]));
        });
    }

    // ---- which page ----
    var commentJump = null; // (set by the comments under the program that is open)
    // [2026-12-26] ?learn=ID: a lesson of Learn (learn/course.js the course, coach.js the steps, lesson.js the page)
    var lessonFiles = null;
    function lessonPage(id) {
        page.classList.remove('is-wide');
        root.innerHTML = '<p class="cl-wait">Loading the lesson\u2026</p>';
        lessonFiles = lessonFiles || ['backdrop.js?v=2', 'course.js?v=4', 'coach.js', 'studio.js?v=12', 'lesson.js?v=10'] // (raise a number when that file changes)
           .reduce(function (before, f) {
            return before.then(function () {
                return new Promise(function (ok, no) {
                    var s = document.createElement('script');
                    s.src = CL + 'learn/' + f; s.onload = ok; s.onerror = no;
                    document.head.appendChild(s);
                });
            });
        }, Promise.resolve());
        lessonFiles.then(function () {
            if (qs().get('learn') !== id) return;
            window.DKLesson(id, { el: el, btn: btn, toast: toast, go: go, root: root, base: CL, bench: bench, comments: comments, docs: docs, guyFace: GUY_SVG });
        }, function () { lessonFiles = null; root.textContent = 'The lesson couldn\u2019t load. Check your connection, then reload.'; });
    }
    function route() {
        commentJump = null;
        if (leave) { leave(); leave = null; }
        onWho = null;
        if (menuOpen) menuOpen.close();
        hideHover();
        if (LEARN_RX.test(location.pathname)) return markNav('learn'); // [2027-01-01] (Learn's own page: only the header is ours)
        if (window.DKLearnBg) window.DKLearnBg(false); // [2026-12-31] Learn's floating outlines are only behind a lesson (it shows them again)
        var prof = profileName();
        var q0 = qs();
        markNav(prof !== null ? '' : q0.get('learn') ? 'learn' : q0.get('contests') || q0.get('contest') ? 'contests' : q0.get('contributors') ? 'contributors' : q0.get('faq') ? 'faq' : (q0.get('docs') || q0.get('doc')) && !q0.get('new') ? 'docs' : q0.get('p') || q0.get('new') || q0.get('notes') ? '' : 'browse');
        if (prof !== null) return profilePage(prof);
        if (!onLab()) return; // (the site's 404 page, not a profile: nothing for Code Lab to do)
        var q = qs();
        document.title = 'Code Lab';
        // an old ?p=ID or ?contest=ID address becomes the plain one (keeping what else is asked, and the #)
        if (location.search && (new URLSearchParams(location.search).get('p') || new URLSearchParams(location.search).get('contest')) && !PATH_RX.test(location.pathname)) history.replaceState(null, '', CL + pretty(location.search) + location.hash);
        // /codelab/subpage/NAME: a subpage that is a program opens its Updates; one that isn't, the profile
        if (q.get('sub')) {
            var sname = q.get('sub');
            root.innerHTML = '<p class="cl-wait">Loading the subpage\u2026</p>';
            S.call('/lab/profile?name=' + encodeURIComponent(sname)).then(function (j) {
                var sb = j.profile && j.profile.sub;
                if (sb && sb.pid) { history.replaceState(null, '', CL + 'program/' + sb.pid + '#updates'); route(); }
                else location.replace(profileUrl(j.profile ? j.profile.name : sname) + '#sub');
            }, function (e) {
                root.innerHTML = '';
                root.appendChild(el('h1', { 'class': 'cl-h1', text: 'Not here' }));
                root.appendChild(el('p', { 'class': 'cl-lede', text: errText(e) }));
                root.appendChild(backLink('', 'Browse programs'));
            });
            return;
        }
        if (q.get('learn')) return lessonPage(q.get('learn'));
        if (q.get('p')) {
            page.classList.add('is-wide');
            root.innerHTML = '<p class="cl-wait">Loading the program…</p>';
            var id = q.get('p');
            S.call('/lab/program?id=' + encodeURIComponent(id), undefined, 30000).then(function (j) {
                if (qs().get('p') === id) {
                    bench(j.program);
                    // from a contest's "Spin off to enter": open the Spin-off box
                    if (q.get('spinoff') && signedIn()) setTimeout(function () {
                        var b = Array.prototype.find.call(root.querySelectorAll('button'), function (x) { return x.textContent.trim() === 'Spin-off'; });
                        if (b) b.click();
                    }, 0);
                }
            }, function (e) {
                page.classList.remove('is-wide');
                root.innerHTML = '';
                root.appendChild(el('h1', { 'class': 'cl-h1', text: 'Not here' }));
                root.appendChild(el('p', { 'class': 'cl-lede', text: errText(e) }));
                root.appendChild(backLink('', 'Browse programs'));
            });
        } else if (q.get('new') && FMT[q.get('new')]) { if (q.get('doc')) docTemplatePage(q.get('new'), q.get('doc')); else bench(null, q.get('new')); }
        else if (q.get('doc')) docPage(q.get('doc'));
        else if (q.get('contributors')) contributorsPage();
        else if (q.get('faq')) faqPage();
        else if (q.get('docs')) docsPage(q);
        else if (q.get('contest')) contestPage(q.get('contest'));
        else if (q.get('contests')) contestsPage();
        else if (q.get('notes')) notesPage();
        else if (q.get('by')) creator(q.get('by'));
        else browse(q);
    }
    window.addEventListener('popstate', function () { route(); });
    var started = false;
    function begin() {
        S.call('/lab/config').then(function (j) { config = j; MAX = j.max || MAX; }, function () {}).then(function () {
            drawTop();
            pollNotes();
            if (!started) { started = true; route(); }
        });
    }
    if (!S) { if (root) root.textContent = 'Code Lab couldn’t load. Check your connection, then reload the page.'; return; }
    drawTop();
    drawFoot();
    begin();
    // [2026-12-17] the first time: light or dark? (Asked once on each device; the sun / moon in
    // the header switches it any time)
    (function () {
        var had = null;
        try { had = localStorage.getItem('dk-codelab-theme'); } catch (e) { return; }
        if (had) return;
        var choice = function (t, title, text) {
            var pv = el('div', { 'class': 'cl-themepv ' + t }, [el('i', { 'class': 'bar' }), el('i', { 'class': 'code' }), el('i', { 'class': 'code s' }), el('i', { 'class': 'code' }), el('i', { 'class': 'run' })]);
            return el('button', { type: 'button', 'class': 'cl-themeopt', onclick: function () { setTheme(t); drawTop(); closeIt(); } }, [pv, el('b', { text: title }), el('span', { text: text })]);
        };
        var closeIt = dialog('Light or dark?', function (box, close) {
            box.classList.add('cl-themebox');
            box.appendChild(el('p', { 'class': 'cl-note', text: 'Pick how Code Lab looks. You can switch any time with the sun and moon at the top.' }));
            box.appendChild(el('div', { 'class': 'cl-themeopts' }, [
                choice('light', 'Light', 'Looks like Khan Academy’s programming pages: white and familiar, if that’s where you learned.'),
                choice('dark', 'Dark', 'Made for coding: easier on your eyes for a long time, and the code’s colors stand out more.')
            ]));
        });
        // (closed without picking: dark, and not asked again)
        var keep = setInterval(function () { if (!document.querySelector('.cl-themebox')) { clearInterval(keep); try { if (!localStorage.getItem('dk-codelab-theme')) localStorage.setItem('dk-codelab-theme', themeNow()); } catch (e) {} } }, 500);
    })();
    // signing in or out: who "me" is changes (the program's buttons with it)
    var who = S.player ? S.player.name : null;
    S.on(function (pl) {
        var now = pl ? pl.name : null;
        if (now === who) return;
        who = now;
        if (config.me && config.me.name !== now) delete config.me;
        noteCount = 0;
        drawTop();
        S.call('/lab/config').then(function (j) {
            config = j;
            hoverCache = {};
            noteCount = 0;
            drawTop();
            pollNotes();
            if (onWho) onWho();
            else if (!qs().get('p')) route();
        }, function () {});
    });
})();
