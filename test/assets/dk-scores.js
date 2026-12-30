/* ==========================================================================
   D&K scores: the D&K accounts (one for every D&K game) and the leaderboards.
   Every game, the leaderboard page and the Account page use this one file, so
   the account box looks and works the same everywhere.

   The accounts live on the scores server (party.digitsandkineto.com/scores). An
   account is a username and a password (8 or more characters). Logging in keeps
   a secret key in this browser, shared by every game on the website: one log-in
   counts for all of them. A forgotten password: Digits and Kineto get a phone
   notice, and once they approve it, this device chooses a new one.

   For the games:
     DKScores.player              { name, pass, role } or null (this device's account; role:
                                  "dev" for Digitsofpi and Kineto, "helper", or none)
     DKScores.on(fn)              fn(player) whenever the account changes
     DKScores.openNameBox(opts)   the account box, as a pop-up. opts: { color, note,
                                  onDone(player), name (a username to start with, when
                                  there's no account yet: the box then offers to create one) }
     DKScores.accountForm(el, o)  the account box inside a page (the Account page). o: { color }
     DKScores.boxOpen()           true while the pop-up is open (games ignore keys then)
     DKScores.call(path, body)    a request to the scores server (Promise of its
                                  answer; rejects with { code, error, data })
     DKScores.board(id, n)        a leaderboard: { rows: [{ r, name, s, at, me }], me }
     DKScores.beacon(path, body)  a last request as the page closes (no answer)
     DKScores.timed(game)         a timed game's go with the server (see below)
     DKScores.time(ms)            a time as the boards show it: 12.34s, 1:02.34
     DKScores.playtime(game, fn)  counts time played (every game): fn() says if the
                                  player is playing right now (see below). The object it
                                  gives has .count(what, n): deaths, and Wumpus Hunt's
                                  rooms and Maze Man 2's mazes, sent with the time
     DKScores.dur(ms)             a length of time as the boards show it: 3h 05m
     DKScores.nameLine()          the line a game shows for the account: "Playing as NAME",
                                  "Keep NAME for your D&K account?" (a DASH Parkour
                                  multiplayer name from before) or "Leaderboard: log in"
     DKScores.sync(game, h)       keeps a game's progress with the name, the same on every
                                  device signed in to it (see below)
   (Testing on this computer: localStorage "dk.scores.api" = "http://127.0.0.1:8792/scores")
   ========================================================================== */
(function () {
    'use strict';
    if (window.DKScores) return;
    var API = 'https://party.digitsandkineto.com/scores';
    try { API = localStorage.getItem('dk.scores.api') || API; } catch (e) {}
    // [2026-12-29] while the accounts server can't be reached, a notice says so (dk-outage.js, next to this file)
    (function (s) { try { if (!s || !s.src || window.DKOutage) return; window.DKOutage = true; var o = document.createElement('script'); o.src = s.src.replace(/[^\/?#]*([?#].*)?$/, 'dk-outage.js'); o.async = true; document.head.appendChild(o); } catch (e) {} })(document.currentScript);
    var KEY = 'dk.scores.key', ME = 'dk.scores.me', DEV = 'dk.scores.dev', BAN = 'dk.scores.ban';
    var store = {
        get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set: function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
    };
    var listeners = [];
    var player = null;
    // { name, pass, role }: role is "dev" (Digitsofpi, Kineto), "helper" or absent
    function norm(p) {
        var o = { name: String(p.name), pass: !!p.pass };
        if (p.role === 'dev' || p.role === 'helper') o.role = p.role;
        if (p.email) o.email = String(p.email);
        if (p.dev) o.dev = String(p.dev); // (refresh compares it: dropped, a developer's account looked changed every time)
        return o;
    }
    try { player = JSON.parse(store.get(ME) || 'null'); } catch (e) {}

    function setPlayer(p, key) {
        if (key !== undefined) store.set(KEY, key);
        if (p && key) store.set(BAN, null); // (signed in again: an old ban's box is over)
        player = p ? norm(p) : null;
        store.set(ME, player ? JSON.stringify(player) : null);
        DK.player = player;
        listeners.forEach(function (fn) { try { fn(player); } catch (e) {} });
    }
    // logged in or out in another tab (any game, or the Account page): this one too, at once
    window.addEventListener('storage', function (e) {
        if (e.key !== ME && e.key !== null) return;
        var p = null;
        try { p = JSON.parse(store.get(ME) || 'null'); } catch (er) {}
        p = p && p.name ? norm(p) : null;
        if (p ? player && p.name === player.name && p.pass === player.pass && p.role === player.role && p.email === player.email : !player) return;
        player = p;
        DK.player = player;
        listeners.forEach(function (fn) { try { fn(player); } catch (er) {} });
    });

    // this browser's device id: playtime before a name is set is kept under it (the
    // server adds it to the name once there is one)
    function device() {
        var d = store.get(DEV);
        if (!d || !/^[A-Za-z0-9_-]{16,64}$/.test(d)) {
            var a = new Uint8Array(18);
            try { crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256); }
            d = btoa(String.fromCharCode.apply(null, a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
            store.set(DEV, d);
            if (store.get(DEV) !== d) return ''; // (storage is off: no device to keep it under)
        }
        return d;
    }

    function call(path, body, timeout) {
        var key = store.get(KEY);
        var headers = { 'Content-Type': 'application/json' };
        if (key) headers['X-DK-Key'] = key;
        var dev = device();
        if (dev) headers['X-DK-Dev'] = dev;
        var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timer = ctl && setTimeout(function () { ctl.abort(); }, timeout || 8000);
        var opts = { method: body === undefined ? 'GET' : 'POST', headers: headers, signal: ctl ? ctl.signal : undefined, cache: 'no-store' };
        if (body !== undefined) opts.body = JSON.stringify(body);
        return fetch(API + '/api' + path, opts).then(function (r) {
            if (timer) clearTimeout(timer);
            return r.json().catch(function () { return {}; }).then(function (j) {
                if (j && j.ban) keepBan(j.ban);
                if (!r.ok) throw { code: r.status, error: j.error || 'The scores server said ' + r.status + '.', data: j };
                return j;
            });
        }, function () {
            if (timer) clearTimeout(timer);
            throw { code: 0, error: "Can't reach the scores server (offline?)." };
        });
    }

    // as the page closes: sendBeacon gets through even then (sent as text, so the
    // browser needs no CORS check first; the server reads it as JSON all the same)
    function beacon(path, body) {
        var data = JSON.stringify(body || {});
        try {
            if (navigator.sendBeacon && navigator.sendBeacon(API + '/api' + path, new Blob([data], { type: 'text/plain' }))) return;
        } catch (e) {}
        try { fetch(API + '/api' + path, { method: 'POST', body: data, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(function () {}); } catch (e) {}
    }

    // the name on the server is the truth (another device may have changed it)
    function refresh() {
        if (!store.get(KEY)) return Promise.resolve(player);
        return call('/me').then(function (j) {
            if (j.player && !j.ban) store.set(BAN, null); // (a temp ban that's over)
            // ([2026-12-15] banned: signing out restarts a game (its own progress again), so
            // the ban box is shown once more after that)
            if (!j.player && j.ban && player) { try { sessionStorage.setItem(BAN, '1'); } catch (e) {} }
            if (!j.player) setPlayer(null, null); // (the key was signed out, or the name removed)
            else if (!player || player.name !== j.player.name || player.pass !== j.player.pass || player.role !== j.player.role || (player.dev || '') !== (j.player.dev || '') || (player.email || '') !== (j.player.email || '')) setPlayer(j.player);
            return player;
        }, function () { return player; });
    }

    // ---------------- [2026-12-15] the ban box ----------------
    // A temp-banned account, or one that was banned (deleted): the scores server says why in
    // { ban: { name, until (0: for good), msgs } } (msgs: the lines Digits or Kineto marked in
    // a report, as typed; none: "banned by an admin"). Kept in this browser, so the box still
    // shows after a ban signs it out. DASH shows it when a moderator removes the player or
    // closes their party, and when they open multiplayer; the Account page when it opens.
    function keepBan(b) {
        if (!b || !b.name) return;
        store.set(BAN, JSON.stringify({ name: String(b.name), until: +b.until || 0, msgs: (b.msgs || []).slice(0, 40).map(String), why: String(b.why || '') }));
        if (banHere) setTimeout(banBox, 0);
    }
    function banNow() {
        var b = null;
        try { b = JSON.parse(store.get(BAN) || 'null'); } catch (e) {}
        if (!b || !b.name) return null;
        if (b.until && b.until <= Date.now()) { store.set(BAN, null); return null; }
        return b;
    }
    function howLong(ms) {
        var s = Math.max(1, Math.ceil(ms / 1000));
        var u = s >= 172800 ? [86400, 'day'] : s >= 7200 ? [3600, 'hour'] : s >= 120 ? [60, 'minute'] : [1, 'second'];
        var n = Math.ceil(s / u[0]);
        return n + ' ' + u[1] + (n === 1 ? '' : 's');
    }
    var banBack = null, banAsked = null, banHere = false;
    function banBox() {
        var b = banNow();
        if (banBack && !banBack.isConnected) banBack = null; // (taken off the page some other way)
        if (!b || banBack || !document.body) return !!banBack;
        css();
        var shut = function () { if (banBack) { banBack.remove(); banBack = null; } };
        var kids = [
            el('button', { 'class': 'dkn-x', type: 'button', 'aria-label': 'Close', text: '\u00d7', onclick: shut }),
            el('h2', { text: b.until ? 'Temporarily banned' : 'Banned' }),
            el('p', { 'class': 'dkn-warn', text: b.until
                ? 'Your account ' + b.name + ' is banned for ' + howLong(b.until - Date.now()) + ' more (until ' + new Date(b.until).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + '). Until then it can\u2019t play multiplayer, post scores or save.'
                : 'Your account ' + b.name + ' was banned. It and its scores are gone, and nobody can use that username again.' })
        ];
        if (b.why) kids.push(el('p', { text: 'Why: ' + b.why }));
        if (b.msgs.length) {
            kids.push(el('p', { text: 'You were banned for breaking the rules with ' + (b.msgs.length === 1 ? 'this message:' : 'these messages:') }));
            kids.push(el('div', { 'class': 'dkn-msgs' }, b.msgs.map(function (m) { return el('p', { text: m }); })));
        } else if (!b.why) {
            kids.push(el('p', { text: 'You were banned by an admin.' }));
        }
        kids.push(el('p', { 'class': 'dkn-small' }, [document.createTextNode('The rules count everywhere: in private parties too, and even for messages that showed as ###. '), el('a', { href: SITE + '/terms/', target: '_blank', rel: 'noopener', text: 'Terms & Rules' })]));
        kids.push(el('div', { 'class': 'dkn-row' }, [el('button', { 'class': 'dkn-go', type: 'button', text: 'OK', onclick: shut })]));
        banBack = el('div', { 'class': 'dkn-back' }, [el('div', { 'class': 'dkn', role: 'dialog', 'aria-modal': 'true' }, kids)]);
        // (the game must not see these keys or clicks)
        ['keydown', 'keyup', 'keypress'].forEach(function (t) {
            banBack.addEventListener(t, function (e) { e.stopPropagation(); if (t === 'keydown' && (e.key === 'Escape' || e.key === 'Enter')) shut(); });
        });
        ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'wheel'].forEach(function (t) {
            banBack.addEventListener(t, function (e) { e.stopPropagation(); });
        });
        document.body.appendChild(banBack);
        return true;
    }
    // asks the server first (one question at a time), then the box if there's a ban
    function checkBan() {
        if (!banAsked) banAsked = refresh().then(function () { banAsked = null; return banBox(); }, function () { banAsked = null; return banBox(); });
        return banAsked;
    }

    // ---------------- the account box ----------------
    // One form everywhere: a pop-up in the games (openNameBox) and in the website's Account
    // page itself (accountForm). What it shows:
    //   login     username and password ("New here? Create an account"), and under the
    //             password "Forgot your password? REQUEST RESET": pressed, the button goes
    //             dark, REQUEST PENDING, and Digits and Kineto get a phone notice to
    //             approve or deny it
    //   create    username, password and the password again, email, and "Also send me
    //             D&K updates" (checked: the news service subscribes the address, and
    //             Mailrelay sends its confirmation email). [2026-12-14] An email needs
    //             "I'm 13 or older" ticked (or SKIP: no email)
    //   email     add or change the account's email (with the password, and that box)
    //   me        signed in: change password, sign out ([2026-12-27] no change username); [2026-12-14] in
    //             the Account page, Delete account (a pop-up: two boxes to tick, DELETE,
    //             the username and the password; see openDelete)
    //   pass      a new password (an account from before passwords must choose one)
    //   rename    a new username (the scores stay) ([2026-12-27] nothing opens it any more)
    //   approved  they approved the reset: this device chooses the new password (and is
    //             signed in)
    //   denied    they denied it
    // A reset request is kept in this browser (its id and secret token): only this device
    // can finish it. While one is pending the box asks now and then if it's been decided.
    var box = null, formSeq = 0;
    var RESET = 'dk.scores.reset';
    var CONTACT = 'hello@digitsandkineto.com';
    var SITE = 'https://digitsandkineto.com'; // (the box opens in the games too)
    var PASS_MIN = 8, PASS_MAX = 64;
    var NEWS_URL = 'https://news.digitsandkineto.com';
    var EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    var SKIP_KEY = 'dk.scores.emailSkip'; // (this visit: the email box was skipped)
    // [2026-12-17] "No, stop asking": the email box never again for that account, in this browser
    var NEVER_KEY = 'dk.scores.emailNever.';
    function css() {
        if (document.getElementById('dk-scores-css')) return;
        var s = document.createElement('style');
        s.id = 'dk-scores-css';
        // [2026-12-07] the website's look: its fonts (loaded here for the games' pages
        // too), the outlined red-and-blue title, rounded fields, the purple button
        if (!document.querySelector('link[href*="Luckiest+Guy"]')) {
            var fl = document.createElement('link');
            fl.rel = 'stylesheet';
            fl.href = 'https://fonts.googleapis.com/css2?family=Luckiest+Guy&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Bricolage+Grotesque:wght@500;700&display=swap';
            document.head.appendChild(fl);
        }
        s.textContent =
            '.dkn-back{position:fixed;inset:0;z-index:2147483000;background:rgba(6,7,13,.72);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto;font-family:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif}' +
            '.dkn{position:relative;width:min(390px,100%);margin:auto;background:linear-gradient(180deg,rgba(28,32,52,.98),#10131f 70%);color:#f4f6fb;border:1.5px solid rgba(255,255,255,.18);border-radius:18px;padding:26px 24px 20px;box-shadow:-6px 0 28px rgba(253,58,64,.18),6px 0 28px rgba(44,138,255,.18),0 18px 50px rgba(0,0,0,.55);text-align:left;font-family:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;box-sizing:border-box;overflow:hidden}' +
            '.dkn:before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#fd3a40,#b828a0,#2c8aff)}' +
            '.dkn.dkn-inline{width:100%}' +
            '.dkn h2{margin:0 0 6px;font:400 27px/1.1 "Luckiest Guy","Lilita One",Impact,sans-serif;letter-spacing:.04em;color:#fff;-webkit-text-stroke:1px #000;paint-order:stroke fill;text-shadow:-2px 2px 0 #fd3a40,2px 2px 0 #2c8aff;padding-right:26px}' +
            '.dkn p{margin:0 0 12px;font-size:13.5px;line-height:1.45;color:#a9b1c6}' +
            '.dkn .dkn-note{color:#fff;font-weight:600;border-left:3px solid var(--dkn,#fd3a40);padding-left:9px}' +
            '.dkn label{display:block;font-size:12.5px;font-weight:700;margin:12px 0 5px;color:#dfe3ee}' +
            '.dkn input{width:100%;box-sizing:border-box;height:44px;padding:0 13px;border-radius:12px;border:1.5px solid rgba(255,255,255,.18);background:rgba(8,10,18,.8);color:#f4f6fb;font-size:15px;font-family:inherit;outline:none;transition:border-color .2s,box-shadow .25s,background .2s}' +
            '.dkn input::placeholder{color:#6f7891}' +
            '.dkn input:focus{border-color:rgba(255,255,255,.55);background:rgba(12,15,26,.95);box-shadow:-4px 0 16px rgba(253,58,64,.3),4px 0 16px rgba(44,138,255,.3)}' +
            '@media (pointer:coarse){.dkn input{font-size:16px}}' + // (iOS zooms the page in on a smaller one)
            '.dkn .dkn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}' +
            '.dkn button{flex:1;padding:11px 12px;border-radius:12px;border:0;font:700 14px "Bricolage Grotesque","Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:.06em;white-space:nowrap;cursor:pointer;transition:filter .2s,transform .15s}' +
            '.dkn button:hover:not(:disabled){filter:brightness(1.15)}' +
            '.dkn button:active:not(:disabled){transform:scale(.97)}' +
            '.dkn button:disabled{opacity:.6;cursor:default}' +
            '.dkn .dkn-go{background:#3f2fa6;color:#fff;box-shadow:0 4px 0 #241a6b}' +
            '.dkn .dkn-plain{background:transparent;color:#dfe3ee;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.18)}' +
            '.dkn .dkn-x{position:absolute;top:12px;right:10px;flex:none;width:32px;height:32px;padding:0;background:transparent;color:#a9b1c6;font:400 22px/32px system-ui,sans-serif}' +
            '.dkn .dkn-x:hover{color:#fff}' +
            '.dkn .dkn-err{min-height:18px;margin:10px 0 0;font-size:13px;color:#ff8a7a}' +
            '.dkn .dkn-ok{color:#8be59a}' +
            '.dkn .dkn-links{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:14px}' +
            '.dkn .dkn-link{background:none;border:0;padding:0;color:#a9a2f7;text-decoration:underline;font:500 12.5px "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:0;flex:none;box-shadow:none}' +
            '.dkn .dkn-link:hover{color:#fff}' +
            '.dkn label.dkn-check{display:flex;gap:8px;align-items:flex-start;font-weight:500;line-height:1.35;margin:12px 0 0;cursor:pointer}' +
            '.dkn .dkn-check input{width:auto;height:auto;flex:none;margin:1px 0 0;padding:0;accent-color:#3f2fa6;box-shadow:none}' +
            '.dkn p.dkn-small{margin:8px 0 0;font-size:11px;line-height:1.4;color:#6f7891}' +
            '.dkn p.dkn-agree{text-align:center}.dkn p.dkn-agree a{color:inherit;text-decoration:underline}.dkn p.dkn-agree a:hover{color:#fff}' +
            '.dkn .dkn-forgot{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:8px;font-size:12px;color:#6f7891}' +
            '.dkn .dkn-forgot button{flex:none;padding:6px 11px;border-radius:9px;font-size:11px;background:#23263a;color:#e6e8f0}' +
            '.dkn .dkn-forgot button.is-pending,.dkn .dkn-forgot button.is-pending:disabled{background:#07080d;color:#6c7088;box-shadow:inset 0 0 0 1px #23263a;opacity:1}' +
            // (PLAY AS GUEST, under a game's box)
            '.dkn .dkn-guest{display:block;width:100%;margin-top:14px;padding:12px;background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.35);font-size:15px;letter-spacing:.1em}' +
            '.dkn .dkn-guest:hover{box-shadow:inset 0 0 0 1.5px #fff}' +
            '.dkn p.dkn-guest-note{text-align:center}' +
            // (the email's SKIP, at the right of its label)
            '.dkn .dkn-labelrow{display:flex;align-items:flex-end;justify-content:space-between;gap:8px}' +
            '.dkn .dkn-labelrow label{margin-bottom:5px}' +
            '.dkn .dkn-skip{flex:none;margin-bottom:5px;padding:6px 16px;border-radius:10px;font-size:12.5px;letter-spacing:.1em;background:transparent;color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.6)}' +
            '.dkn p.dkn-nomail{margin:10px 0 0;font-size:12px;color:#a9b1c6}' +
            '.dkn p.dkn-nomail .dkn-link{font-size:12px}' +
            // [2026-12-14] deleting the account
            '.dkn .dkn-link.dkn-red{color:#ff8a7a}' +
            '.dkn .dkn-danger{background:#b3242a;color:#fff;box-shadow:0 4px 0 #6e1418}' +
            '.dkn .dkn-warn{color:#fff;font-weight:600;border-left:3px solid #ff5a4f;padding-left:9px}' +
            // [2026-12-15] the ban box's marked messages
            '.dkn .dkn-msgs{max-height:220px;overflow-y:auto;margin:0 0 12px;padding:8px 10px;border-radius:10px;background:rgba(8,10,18,.8);border:1.5px solid rgba(255,90,79,.45)}' +
            '.dkn .dkn-msgs p{margin:4px 0;color:#ffd6d2;font-size:13.5px;overflow-wrap:anywhere}' +
            '.dkn p.dkn-small a{color:#a9a2f7}';
        document.head.appendChild(s);
    }
    function el(tag, attrs, kids) {
        var e = document.createElement(tag);
        for (var k in attrs || {}) {
            if (k === 'text') e.textContent = attrs[k];
            else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
            else e.setAttribute(k, attrs[k]);
        }
        (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
        return e;
    }
    function show(e, on) { if (e) e.style.display = on ? '' : 'none'; }
    function close() {
        if (!box) return;
        var b = box;
        box = null;
        b.back.remove();
        b.form.destroy();
        if (b.onDone) b.onDone(player);
        setTimeout(needEmail, 0); // (an account still without an email: its box next)
    }
    function getReset() {
        try {
            var r = JSON.parse(store.get(RESET) || 'null');
            return r && r.id && r.token ? r : null;
        } catch (e) { return null; }
    }
    function signOut() {
        call('/signout', {}).catch(function () {});
        setPlayer(null, null);
    }
    // [2026-12-27] every device, this one too (only once the server says so)
    function signOutAll() {
        return call('/signout', { all: true }).then(function () { setPlayer(null, null); });
    }

    // the form itself: opts { inline (in a page, no CLOSE), color, note, name, onClose }
    function makeForm(opts) {
        opts = opts || {};
        css();
        var inline = !!opts.inline;
        var view = '', busy = false, closing = 0, seenAs = '', asking = 0, dead = false;
        var shortPass = null; // { name, pass }: logging in with an old short passcode
        var sig = function () { return player ? player.name + '|' + player.pass : ''; };
        var reset = getReset();
        // (no account yet: the name asked for, or a DASH Parkour multiplayer name from before)
        var old = !player && !opts.name ? oldName() : '';
        var noteText = opts.note || (old ? 'This is your DASH Parkour multiplayer name. Keep it as your D&K account\'s username, or pick another.' : '');
        var tid = 'dkn-title-' + (++formSeq);

        var title = el('h2', { id: tid });
        var note = noteText ? el('p', { 'class': 'dkn-note', text: noteText }) : null;
        var lead = el('p');
        var err = el('p', { 'class': 'dkn-err', role: 'alert' });
        var nameL = el('label', { text: 'Username' });
        var name = el('input', { maxlength: '16', autocomplete: 'username', spellcheck: 'false', autocapitalize: 'off', placeholder: '3 to 16 letters, numbers or _' });
        var passL = el('label');
        // [2026-12-27] changing a password takes the current one
        var oldL = el('label', { text: 'Current password' });
        var old0 = el('input', { type: 'password', maxlength: String(PASS_MAX), autocomplete: 'current-password' });
        var pass = el('input', { type: 'password', maxlength: String(PASS_MAX) });
        var pass2L = el('label', { text: 'Password again' });
        var pass2 = el('input', { type: 'password', maxlength: String(PASS_MAX), autocomplete: 'new-password' });
        // (the account's email, and at sign-up the updates)
        var emailL = el('label', { text: 'Email' });
        var email = el('input', { type: 'email', maxlength: '254', autocomplete: 'email', spellcheck: 'false', autocapitalize: 'off', placeholder: 'you@example.com' });
        var upd = el('input', { type: 'checkbox' });
        upd.checked = true;
        var updL = el('label', { 'class': 'dkn-check' }, [upd, el('span', { text: 'Also send me D&K updates (news and new games)' })]);
        var age = el('input', { type: 'checkbox' });
        var ageL = el('label', { 'class': 'dkn-check' }, [age, el('span', { text: 'I\'m 13 or older.' })]);
        var priv = el('p', { 'class': 'dkn-small', text: 'We only use this email to reset your password, and for D&K updates if you leave that box checked. We never show it to anyone. Questions? ' + CONTACT });
        // [2026-12-09] (signing up or in: the addresses kept, see the scores server's ipSeen)
        var ipNote = el('p', { 'class': 'dkn-small dkn-ipnote', text: 'To keep out spam accounts, we also keep the last few internet (IP) addresses an account is used from, for 90 days. Only Digits & Kineto can see them.' });
        // [2026-12-07] SKIP: no email (at sign-up, or the box asking an older account for one)
        var skipMail = false;
        var skipBtn = el('button', { 'class': 'dkn-skip', type: 'button', text: 'SKIP', onclick: function () { if (!busy) skipEmail(); } });
        var emailHead = el('div', { 'class': 'dkn-labelrow' }, [emailL, skipBtn]);
        var noMail = el('p', { 'class': 'dkn-small dkn-nomail' }, [
            el('span', { text: 'No email: if you forget your password, Digits & Kineto reset it for you (Forgot your password?). ' }),
            el('button', { 'class': 'dkn-link', type: 'button', text: 'Add an email after all', onclick: function () { skipMail = false; setView('create', true); email.focus(); } })
        ]);
        var go = el('button', { 'class': 'dkn-go', type: 'submit' });
        // [2026-12-14] signing up: the Terms & Rules and the Privacy Policy (a new tab: a game stays put)
        var agreeNote = el('p', { 'class': 'dkn-small dkn-agree' }, [
            document.createTextNode('By signing up, you agree to our '),
            el('a', { href: SITE + '/terms/', target: '_blank', rel: 'noopener', text: 'Terms & Rules' }),
            document.createTextNode(' and '),
            el('a', { href: SITE + '/privacy/', target: '_blank', rel: 'noopener', text: 'Privacy Policy' }),
            document.createTextNode('.')
        ]);
        // (a forgotten password: the request, under the password)
        var bReset = el('button', { type: 'button', onclick: function () { if (!busy) forgot(); } });
        var forgotRow = el('div', { 'class': 'dkn-forgot' }, [el('span', { text: 'Forgot your password?' }), bReset]);
        var force = !!opts.force; // [2026-12-07] an account without an email: add one first
        var closeBtn = inline || force ? null : el('button', { 'class': 'dkn-plain', type: 'button', text: 'CLOSE', onclick: function () { if (opts.onClose) opts.onClose(); } });
        // (signed in: what can be done)
        var bPass = el('button', { 'class': 'dkn-plain', type: 'button', text: 'CHANGE PASSWORD', onclick: function () { if (!busy) { setView('pass'); focus(); } } });
        var bOut = el('button', { 'class': 'dkn-plain', type: 'button', text: 'SIGN OUT', onclick: function () { if (!busy) { signOut(); setView('login'); ok('Signed out on this device.'); } } });
        if (opts.noSignOut) bOut.style.display = 'none'; // ([2026-12-27] the Account page has its own Sign out)
        var links = el('div', { 'class': 'dkn-links' });
        function link(text, fn) { return el('button', { 'class': 'dkn-link', type: 'button', text: text, onclick: function () { if (!busy) fn(); } }); }
        name.value = player ? player.name : String(opts.name || old).replace(/[^A-Za-z0-9_]/g, '').slice(0, 16);

        // [2026-12-26] the picture code for a new account
        var capId = '', altOn = false, altSolved = '', altEl = null;
        var altBox = el('div', { style: 'margin:0 0 8px;min-height:60px' });
        var capHead = el('label', { text: 'Type the numbers in the picture' });
        var capPic = el('img', { alt: 'Picture of five numbers', width: '200', height: '70', style: 'display:block;margin:0 auto 8px' });
        var capIn = el('input', { maxlength: '5', inputmode: 'numeric', autocomplete: 'off', placeholder: '5 numbers' });
        var capNew = el('button', { 'class': 'dkn-link', type: 'button', text: 'New picture', onclick: function () { loadCap(); } });
        // (a honeypot: off the screen and out of the tab order, so only a bot fills it in)
        var hpIn = el('input', { name: 'dk_extra', autocomplete: 'off', tabindex: '-1', 'aria-hidden': 'true', 'data-lpignore': 'true', 'data-1p-ignore': 'true', style: 'position:absolute;left:-9999px;width:1px;height:1px' });
        var capBox = el('div', {}, [capHead, capPic, capIn, capNew, altBox, hpIn]);
        show(altBox, false);
        function loadCap() {
            capId = ''; capIn.value = ''; capPic.removeAttribute('src'); altSolved = '';
            call('/captcha').then(function (j) {
                if (!j) return;
                altOn = !!j.altcha;
                [capHead, capPic, capIn, capNew].forEach(function (e) { show(e, !altOn); });
                show(altBox, altOn);
                if (altOn) { altcha(j.altcha); return; }
                if (!j.id) return;
                capId = j.id;
                capPic.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(j.svg);
            }, function () {});
        }
        // [2026-12-26] ALTCHA, the open-source "are you human" check (our own copy, assets/altcha.min.js)
        function altcha(challenge) {
            var broken = function () { fail({ error: 'The "are you human" check didn\'t load. Reload the page and try again.' }); };
            function draw() {
                if (dead) return;
                if (altEl) altEl.remove(); // (a fresh one for every challenge: each is good once)
                altEl = document.createElement('altcha-widget');
                altEl.setAttribute('challenge', JSON.stringify(challenge));
                altEl.setAttribute('auto', 'onload');
                var mine = altEl;
                mine.addEventListener('verified', function (ev) { if (mine === altEl) altSolved = ev.detail.payload; });
                altBox.appendChild(altEl);
            }
            if (window.customElements.get('altcha-widget')) { draw(); return; }
            var tag = document.getElementById('dk-altcha');
            if (!tag) {
                tag = document.createElement('script');
                tag.id = 'dk-altcha';
                tag.src = SITE + '/assets/altcha.min.js';
                tag.onerror = function () { tag.remove(); broken(); };
                document.head.appendChild(tag);
            }
            tag.addEventListener('load', draw);
        }

        var form = el('form', { onsubmit: submit, novalidate: '' }, [
            nameL, name, emailHead, email, priv, noMail, oldL, old0, passL, pass, forgotRow, pass2L, pass2, updL, ageL, capBox, ipNote,
            el('div', { 'class': 'dkn-row' }, [bPass, bOut]),
            err,
            el('div', { 'class': 'dkn-row' }, [closeBtn, go]),
            agreeNote,
            links
        ]);
        // (opts.guest: a game asking at its start, PLAY AS GUEST under it closes it)
        var guest = opts.guest && !inline && !force ? el('button', { 'class': 'dkn-guest', type: 'button', text: 'PLAY AS GUEST', onclick: function () { if (opts.onClose) opts.onClose(); } }) : null;
        var guestSmall = guest ? el('p', { 'class': 'dkn-small dkn-guest-note', text: 'As a guest your progress stays on this device and your times don\'t go on the leaderboards.' }) : null;
        var panel = el('div', { 'class': 'dkn' + (inline ? ' dkn-inline' : ''), role: inline ? 'region' : 'dialog', 'aria-labelledby': tid }, [
            inline || force ? null : el('button', { 'class': 'dkn-x', type: 'button', 'aria-label': 'Close', text: '×', onclick: function () { if (opts.onClose) opts.onClose(); } }),
            title, note, lead, form, guest, guestSmall
        ]);
        if (!inline) panel.setAttribute('aria-modal', 'true');
        if (opts.color) panel.style.setProperty('--dkn', opts.color);

        function setView(v, keepMsg) {
            view = v;
            seenAs = sig();
            busy = false;
            go.disabled = false;
            if (!keepMsg) { err.className = 'dkn-err'; err.textContent = ''; }
            var f = { old: false, name: false, pass: false, pass2: false, acts: false, go: true, forgot: false, email: false, upd: false };
            var lines = [];
            var who = reset ? reset.name : '';
            var keepPass = v === 'create' && view === 'create' && opts._keep;
            pass.value = keepPass ? opts._keep : ''; pass2.value = ''; old0.value = '';
            opts._keep = '';
            pass.placeholder = '';
            passL.textContent = 'Password';
            pass.setAttribute('autocomplete', 'new-password');
            if (v === 'login') {
                // [2026-12-07] signing up and logging in are one: a username you have logs
                // in, a new one goes on to 'create' (the server says there's no such account)
                title.textContent = 'Sign up or log in';
                lead.textContent = 'One D&K account for every game. Type a username and a password: if the account is yours you\'re logged in, and a new username makes a new account.';
                f.name = f.pass = f.forgot = true;
                pass.setAttribute('autocomplete', 'current-password');
                go.textContent = 'CONTINUE';
            } else if (v === 'create') {
                title.textContent = 'Create your account';
                lead.textContent = 'There\'s no account called ' + (name.value.trim() || 'that') + ' yet. To make it yours, add these:';
                f.name = f.pass = f.pass2 = f.email = f.upd = true;
                pass.placeholder = PASS_MIN + ' or more characters';
                if (!keepMsg) { email.value = ''; upd.checked = true; age.checked = false; }
                go.textContent = 'CREATE ACCOUNT';
                lines.push(link('Back (I have an account)', function () { setView('login'); focus(); }));
            } else if (v === 'me') {
                title.textContent = 'Your D&K account';
                lead.textContent = 'Signed in as ' + player.name + ' in every D&K game on this device.' +
                    (player.email ? ' Email: ' + player.email + '.' : ' Add your email so you can reset your password if you forget it.');
                f.acts = true; f.go = false;
                lines.push(link(player.email ? 'Change email' : 'Add your email', function () { setView('email'); focus(); }));
                if (inline) lines.push(everywhereLink()); // (in the Account page)
                // ([2026-12-27] no Change username any more: usernames stay as made. Digits and Kineto
                // can still rename an account from the admin page)
                // [2026-12-14] (only in the Account page itself, not in the games' pop-up)
                // ([2026-12-16] not for Digits and Kineto: their accounts are permanent)
                if (inline && player.role !== 'dev') { var del = link('Delete account', openDelete); del.className += ' dkn-red'; lines.push(del); }
            } else if (v === 'pass') {
                title.textContent = player.pass ? 'Change your password' : 'Choose a password';
                lead.textContent = player.pass ? 'For ' + player.name + '. ' + PASS_MIN + ' or more characters.' : 'Every D&K account has a password now. Choose one for ' + player.name + ' (' + PASS_MIN + ' or more characters).';
                f.pass = f.pass2 = true;
                f.old = !!player.pass;
                passL.textContent = 'New password';
                go.textContent = 'SAVE';
                lines.push(player.pass ? link('Back', function () { setView('me'); }) : link('Sign out', function () { signOut(); setView('login'); }));
            } else if (v === 'email') {
                title.textContent = player.email ? 'Change your email' : 'Add your email';
                lead.textContent = force && !player.email ? 'Add an email to your account (' + player.name + '), so you can reset your password if you ever forget it. Without one, your account isn\'t protected: forget your password and you can\'t reset it yourself. No email for now? Press SKIP, or "No, stop asking". You can add one later from your account.' : 'For resetting the password of ' + player.name + ' if you forget it.';
                f.email = f.pass = true;
                email.value = player.email || '';
                if (!keepMsg) age.checked = false;
                pass.setAttribute('autocomplete', 'current-password');
                passL.textContent = 'Your password';
                go.textContent = 'SAVE';
                if (force && !player.email) lines.push(link('No, stop asking', function () { store.set(NEVER_KEY + player.name.toLowerCase(), '1'); skipEmail(); }));
                lines.push(force && !player.email ? link('Sign out', function () { signOut(); setView('login'); ok('Signed out on this device.'); }) : link('Back', function () { setView('me'); }));
            } else if (v === 'short') {
                title.textContent = 'Choose a new password';
                lead.textContent = 'Your password is short, so it\'s easy to guess. Choose a new one (' + PASS_MIN + ' or more characters) to log in.';
                f.pass = f.pass2 = true;
                passL.textContent = 'New password';
                go.textContent = 'SAVE AND LOG IN';
                lines.push(link('Back', function () { shortPass = null; setView('login'); }));
            } else if (v === 'rename') {
                title.textContent = 'Change your username';
                lead.textContent = 'Your scores and progress stay with your account.';
                f.name = true;
                name.value = player.name;
                go.textContent = 'SAVE';
                lines.push(link('Back', function () { setView('me'); }));
            } else if (v === 'approved') {
                title.textContent = 'Choose a new password';
                lead.textContent = 'Digits and Kineto approved your request. Choose a new password for ' + who + ' (' + PASS_MIN + ' or more characters).';
                f.pass = f.pass2 = true;
                passL.textContent = 'New password';
                go.textContent = 'SAVE AND LOG IN';
                lines.push(link('Cancel', function () { dropReset(); setView(player ? 'me' : 'login'); }));
            } else if (v === 'denied') {
                title.textContent = 'Reset denied';
                lead.textContent = 'Digits and Kineto denied the request to reset the password of ' + who + '. Questions? Write to ' + CONTACT + '.';
                go.textContent = 'OK';
            }
            show(nameL, f.name); show(name, f.name);
            show(oldL, f.old); show(old0, f.old);
            show(passL, f.pass); show(pass, f.pass);
            show(pass2L, f.pass2); show(pass2, f.pass2);
            if (v !== 'create' && v !== 'email') skipMail = false;
            var mail = f.email && !(v === 'create' && skipMail);
            // [2026-12-14] signing up: the email after the two passwords (the password was just
            // typed, and the email above it hid that); adding an email: the email, then the password
            var mailAt = v === 'create' ? updL : passL;
            [emailHead, email, priv, noMail].forEach(function (n) { form.insertBefore(n, mailAt); });
            show(emailHead, mail); show(email, mail); show(priv, mail);
            show(skipBtn, v === 'create' || (v === 'email' && force && !player.email));
            show(noMail, v === 'create' && skipMail);
            show(updL, f.upd && !skipMail); show(ageL, mail); // ([2026-12-14] with every email)
            show(forgotRow, f.forgot);
            show(ipNote, v === 'create' || v === 'login');
            show(agreeNote, v === 'create');
            show(capBox, v === 'create');
            if (v === 'create' && !keepMsg) loadCap();
            resetBtn();
            show(bPass.parentNode, f.acts);
            show(go, f.go);
            show(go.parentNode, f.go || !inline); // (in the page, with nothing to press: no empty row)
            links.innerHTML = '';
            lines.forEach(function (l) { links.appendChild(l); });
            show(links, lines.length > 0);
            show(guest, !player); show(guestSmall, !player);
            show(closeBtn, !guest || !!player); // (PLAY AS GUEST closes it instead)
        }
        // pressed twice to be sure
        function everywhereLink() {
            var asked = false;
            var b = link('Sign out everywhere', function () {
                if (!asked) { asked = true; b.textContent = 'Sure? Every device, this one too'; return; }
                busy = true;
                signOutAll().then(function () { setView('login'); ok('Signed out on every device.'); }, fail);
            });
            return b;
        }
        function start() {
            reset = getReset();
            if (reset && player && player.name.toLowerCase() === String(reset.name).toLowerCase()) dropReset();
            if (player && force && player.pass && !player.email) setView('email');
            else if (player) setView(player.pass ? 'me' : 'pass');
            else if (reset) { name.value = reset.name; setView('login'); }
            else setView('login');
            checkReset();
        }
        // the reset button: REQUEST RESET, or (asked for the username typed) REQUEST PENDING
        function resetBtn() {
            var pending = !!reset && name.value.trim().toLowerCase() === String(reset.name).toLowerCase();
            bReset.disabled = pending;
            bReset.className = pending ? 'is-pending' : '';
            bReset.textContent = pending ? 'REQUEST PENDING' : 'REQUEST RESET';
        }
        name.addEventListener('input', resetBtn);
        function focus() {
            setTimeout(function () {
                var first = (view === 'email' ? [email, pass] : [name, pass, pass2]).filter(function (i) { return i.style.display !== 'none'; })[0];
                if (first) first.focus(); else if (go.style.display !== 'none') go.focus();
            }, 30);
        }
        function fail(e) {
            busy = false;
            go.disabled = false;
            err.className = 'dkn-err';
            err.textContent = e && e.error ? e.error : 'That didn\'t work.';
        }
        function ok(msg) {
            err.className = 'dkn-err dkn-ok';
            err.textContent = msg;
        }
        // done: the message, then (a pop-up) it closes, or (the page) shows the account
        function done(msg) {
            setView(player ? 'me' : 'login', true);
            ok(msg);
            if (!inline && opts.onClose) { clearTimeout(closing); closing = setTimeout(opts.onClose, 900); }
        }
        function dropReset() { reset = null; store.set(RESET, null); if (view) resetBtn(); }
        // a pending reset: decided yet? (when the box opens, then every 20 seconds while it
        // shows; approved, it asks for the new password, denied, it says so)
        function checkReset() {
            clearTimeout(asking);
            if (!reset || dead) return;
            var r = reset;
            var later = function () { asking = setTimeout(checkReset, 20000); };
            if (document.visibilityState === 'hidden') { later(); return; }
            call('/forgot/state', { id: r.id, token: r.token }).then(function (j) {
                if (reset !== r || dead || view === 'approved' || view === 'denied') return;
                if (busy) later();
                else if (j.state === 'approved') { setView('approved'); focus(); }
                else if (j.state === 'denied') setView('denied');
                else later();
            }, function (e) {
                if (reset !== r || dead) return;
                if (e && e.data && e.data.gone) dropReset(); // (more than 7 days old, or used)
                else later();
            });
        }
        function forgot() {
            var n = name.value.trim();
            if (!/^[A-Za-z0-9_]{3,16}$/.test(n)) { fail({ error: 'Type your username first, then press REQUEST RESET.' }); name.focus(); return; }
            busy = true; go.disabled = true; bReset.disabled = true;
            err.className = 'dkn-err'; err.textContent = '';
            call('/forgot', { name: n }).then(function (j) {
                busy = false; go.disabled = false;
                reset = { id: j.id, token: j.token, name: j.name };
                store.set(RESET, JSON.stringify(reset));
                name.value = j.name;
                if (j.state === 'approved') { setView('approved'); focus(); return; }
                resetBtn();
                checkReset();
            }, function (e) { fail(e); resetBtn(); });
        }
        function skipEmail() {
            if (view === 'create') {
                skipMail = true;
                var p0 = pass.value, p1 = pass2.value;
                setView('create', true);
                pass.value = p0; pass2.value = p1;
                err.textContent = '';
                return;
            }
            // (the box asking an older account for one: not again on this visit)
            try { sessionStorage.setItem(SKIP_KEY, '1'); } catch (e) {}
            if (opts.onClose) opts.onClose();
        }
        function newPass() {
            var p = pass.value;
            if (p.length < PASS_MIN || p.length > PASS_MAX) { fail({ error: 'A password is ' + PASS_MIN + ' to ' + PASS_MAX + ' characters.' }); pass.focus(); return null; }
            if (p !== pass2.value) { fail({ error: 'The two passwords aren\'t the same.' }); pass2.focus(); return null; }
            return p;
        }
        function submit(ev) {
            if (ev) ev.preventDefault();
            if (busy) return;
            var n = name.value.trim(), p = pass.value;
            if ((view === 'login' || view === 'create' || view === 'rename') && !/^[A-Za-z0-9_]{3,16}$/.test(n)) { fail({ error: 'A username is 3 to 16 letters, numbers or _ (no spaces).' }); name.focus(); return; }
            var body;
            if (view === 'login') {
                body = { name: n, pass: p, mode: 'login', can: 'newpass' };
                if (!p) { fail({ error: 'Type your password.' }); pass.focus(); return; }
            } else if (view === 'create') {
                var np = newPass();
                if (np === null) return;
                var em = skipMail ? '' : email.value.trim();
                if (!skipMail && !EMAIL_OK.test(em)) { fail({ error: em ? 'That email address doesn\'t look right.' : 'Type your email address (for resetting your password), or press SKIP.' }); email.focus(); return; }
                if (!skipMail && !age.checked) { fail({ error: 'To add an email, tick "I\'m 13 or older". Or press SKIP: no email.' }); age.focus(); return; }
                body = { name: n, pass: np, mode: 'create', email: em, cap: altOn ? { payload: altSolved } : { id: capId, text: capIn.value }, hp: hpIn.value };
                if (!skipMail) body.age = true;
                if (skipMail) { try { sessionStorage.setItem(SKIP_KEY, '1'); } catch (e) {} } // (not asked again this visit)
                var wantsNews = upd.checked && !skipMail;
            } else if (view === 'email') {
                var em2 = email.value.trim();
                if (!EMAIL_OK.test(em2)) { fail({ error: 'That email address doesn\'t look right.' }); email.focus(); return; }
                if (!age.checked) { fail({ error: 'To add an email, tick "I\'m 13 or older".' }); age.focus(); return; }
                if (!p) { fail({ error: 'Type your password.' }); pass.focus(); return; }
                body = { email: em2, pass: p, age: true };
            } else if (view === 'pass' || view === 'approved') {
                var np2 = newPass();
                if (np2 === null) return;
                body = { pass: np2 };
                if (view === 'pass' && player.pass) {
                    if (!old0.value) { fail({ error: 'Type your current password.' }); old0.focus(); return; }
                    body.old = old0.value;
                }
            } else if (view === 'short') {
                var fresh = newPass();
                if (fresh === null) return;
                body = { name: shortPass.name, pass: shortPass.pass, mode: 'login', can: 'newpass', newPass: fresh };
            } else if (view === 'rename') {
                if (n === player.name) { setView('me'); return; }
                body = { name: n, mode: 'rename' };
            } else if (view === 'denied') { dropReset(); setView(player ? 'me' : 'login'); return; }
            else return;
            busy = true;
            go.disabled = true;
            err.textContent = '';
            if (view === 'login' || view === 'create') {
                var making = view === 'create';
                call('/name', body).then(function (j) {
                    setPlayer(j.player, j.key !== undefined ? j.key : undefined);
                    if (player && !player.pass) { setView('pass'); focus(); return; }
                    done((making ? 'Account created. You\'re ' : 'Logged in. You\'re ') + player.name + '.');
                    if (making && wantsNews) subscribe(body.email);
                }, function (e) {
                    if (!making && e && e.data && e.data.newPass) { shortPass = { name: n, pass: p }; setView('short'); focus(); return; }
                    if (!making && e && e.data && e.data.none) {
                        // (a new username: on to making the account, the password kept)
                        opts._keep = p;
                        setView('create');
                        setTimeout(function () { (pass.value ? pass2 : pass).focus(); }, 30);
                        return;
                    }
                    if (making) loadCap(); // (each picture is good for one try)
                    fail(e);
                });
            } else if (view === 'short') {
                call('/name', body).then(function (j) {
                    shortPass = null;
                    setPlayer(j.player, j.key);
                    done('Password saved. You\'re logged in as ' + player.name + '.');
                }, fail);
            } else if (view === 'pass') {
                call('/pass', body).then(function (j) { setPlayer(j.player); done('Password saved. Your other devices were signed out.'); }, fail);
            } else if (view === 'approved') {
                var r = reset;
                call('/forgot/finish', { id: r.id, token: r.token, pass: body.pass }).then(function (j) {
                    dropReset();
                    setPlayer(j.player, j.key);
                    done('Password saved. You\'re logged in as ' + player.name + '.');
                }, function (e) {
                    if (e && e.data && e.data.gone) { dropReset(); setView(player ? 'me' : 'login'); }
                    fail(e);
                });
            } else if (view === 'email') {
                call('/email', body).then(function (j) { setPlayer(j.player); done('Email saved.'); }, fail);
            } else if (view === 'rename') {
                call('/name', body).then(function (j) { setPlayer(j.player); done('Saved. You\'re ' + player.name + ' now.'); }, fail);
            }
        }
        // the updates box was left checked: the same sign-up as the Updates page (the
        // account is made either way; Mailrelay emails a link to confirm)
        function subscribe(address) {
            var say = function (text) { if (!dead && err.textContent) err.textContent += ' ' + text; };
            fetch(NEWS_URL + '/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: address, age: true, website: '' })
            }).then(function (r) {
                return r.json().catch(function () { return {}; }).then(function (d) {
                    if (r.status === 200 && d.result === 'already') say('You\'re already getting D&K updates.');
                    else if (r.status === 200) say('Check your inbox to confirm the D&K updates.');
                    else say('(The updates sign-up didn\'t go through. You can subscribe on the Updates page.)');
                });
            }, function () { say('(The updates sign-up didn\'t go through. You can subscribe on the Updates page.)'); });
        }
        // [2026-12-14] Delete account (the Account page): a pop-up. Two boxes to tick (it's all
        // deleted; it's kept 30 days, and hello@ can put it back until then), DELETE typed, and
        // the username and password. Then every device is signed out, the same as SIGN OUT: each
        // game goes back to the progress that device had of its own.
        function openDelete() {
            if (!player) return;
            var who = player.name;
            var c1 = el('input', { type: 'checkbox' }), c2 = el('input', { type: 'checkbox' });
            var word = el('input', { maxlength: '10', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'characters', placeholder: 'DELETE' });
            var dName = el('input', { maxlength: '16', autocomplete: 'username', spellcheck: 'false', autocapitalize: 'off' });
            var dPass = el('input', { type: 'password', maxlength: String(PASS_MAX), autocomplete: 'current-password' });
            var dErr = el('p', { 'class': 'dkn-err', role: 'alert' });
            var dGo = el('button', { 'class': 'dkn-danger', type: 'submit', text: 'DELETE ACCOUNT' });
            var dBusy = false;
            var shut = function () { if (!dBusy) { back.remove(); document.removeEventListener('keydown', esc, true); } };
            var esc = function (e) { if (e.key === 'Escape') shut(); };
            var dtid = 'dkn-title-' + (++formSeq);
            var dForm = el('form', { novalidate: '', onsubmit: function (e) {
                e.preventDefault();
                if (dBusy) return;
                var why = !c1.checked || !c2.checked ? ['Tick both boxes first.', c1.checked ? c2 : c1]
                    : word.value.trim() !== 'DELETE' ? ['Type DELETE (in capitals) in the box.', word]
                    : dName.value.trim().toLowerCase() !== who.toLowerCase() ? ['Type your username (' + who + ').', dName]
                    : !dPass.value ? ['Type your password.', dPass] : null;
                if (why) { dErr.textContent = why[0]; why[1].focus(); return; }
                dBusy = true; dGo.disabled = true; dErr.textContent = '';
                call('/delete', { name: dName.value.trim(), pass: dPass.value, confirm: 'DELETE' }).then(function () {
                    dBusy = false;
                    shut();
                    setPlayer(null, null); // (signed out here; the server signed out every other device)
                    setView('login');
                    ok('Your account (' + who + ') is deleted, and you\'re signed out on every device. To get it back within 30 days, write to ' + CONTACT + '.');
                }, function (e) {
                    dBusy = false; dGo.disabled = false;
                    dErr.textContent = e && e.error ? e.error : 'That didn\'t work.';
                });
            } }, [
                el('label', { 'class': 'dkn-check' }, [c1, el('span', { text: 'I understand that my account, scores, times, playtime and saved progress will be deleted, and gone for good after 30 days.' })]),
                el('label', { 'class': 'dkn-check' }, [c2, el('span', { text: 'I know that to get it back before then, I can write to ' + CONTACT + '.' })]),
                el('label', { text: 'Type DELETE' }), word,
                el('label', { text: 'Your username' }), dName,
                el('label', { text: 'Your password' }), dPass,
                dErr,
                el('div', { 'class': 'dkn-row' }, [el('button', { 'class': 'dkn-plain', type: 'button', text: 'CANCEL', onclick: shut }), dGo])
            ]);
            var dPanel = el('div', { 'class': 'dkn', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': dtid }, [
                el('button', { 'class': 'dkn-x', type: 'button', 'aria-label': 'Close', text: '\u00d7', onclick: shut }),
                el('h2', { id: dtid, text: 'Delete your account' }),
                el('p', { 'class': 'dkn-warn', text: 'This deletes ' + who + ' and signs it out on every device. Each game goes back to the progress it had on that device before you signed in.' }),
                dForm
            ]);
            var back = el('div', { 'class': 'dkn-back' }, [dPanel]);
            back.addEventListener('mousedown', function (e) { if (e.target === back) shut(); });
            document.addEventListener('keydown', esc, true);
            document.body.appendChild(back);
            setTimeout(function () { c1.focus(); }, 30);
        }
        // (the account changed somewhere else: another game, another tab's sign-out)
        function onPlayer() { if (!busy && sig() !== seenAs) start(); }
        listeners.push(onPlayer);
        start();
        return {
            el: panel,
            focus: focus,
            again: function () { if (!busy && sig() !== seenAs) start(); },
            destroy: function () { dead = true; clearTimeout(closing); clearTimeout(asking); var i = listeners.indexOf(onPlayer); if (i >= 0) listeners.splice(i, 1); }
        };
    }

    // the account box in a page (the website's Account page): DKScores.accountForm(host, opts)
    function accountForm(host, opts) {
        opts = opts || {};
        var f = makeForm({ inline: true, color: opts.color, noSignOut: opts.noSignOut });
        host.innerHTML = '';
        host.appendChild(f.el);
        banHere = true; // ([2026-12-15] the ban box: now, and when signing in to a banned account)
        refresh().then(function () { f.again(); banBox(); });
        return f;
    }

    // the account box as a pop-up (the games): opts { color, note, onDone(player), name,
    // guest (PLAY AS GUEST under it, for a game asking at its start) }
    function openNameBox(opts) {
        opts = opts || {};
        if (box && box.force && player && !player.email) return; // (the email box comes first)
        if (box) close();
        // (force: an account without an email can't close it until it has one, or signs out)
        var stuck = function () { return opts.force && player && !player.email && !skipped(); };
        var f = makeForm({ color: opts.color, note: opts.note, name: opts.name, force: opts.force, guest: opts.guest, onClose: function () { if (!stuck()) close(); } });
        var back = el('div', { 'class': 'dkn-back' }, [f.el]);
        // the game must not see the keys typed here (or the clicks)
        ['keydown', 'keyup', 'keypress'].forEach(function (t) {
            back.addEventListener(t, function (e) {
                e.stopPropagation();
                if (t === 'keydown' && e.key === 'Escape' && !stuck()) close();
            });
        });
        ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'wheel'].forEach(function (t) {
            back.addEventListener(t, function (e) { e.stopPropagation(); if (t === 'mousedown' && e.target === back && !stuck()) close(); });
        });
        box = { back: back, onDone: opts.onDone, form: f, force: !!opts.force };
        document.body.appendChild(back);
        f.focus();
        refresh().then(function () { if (box && box.back === back) f.again(); });
    }

    // ---------------- a name from before ----------------
    // A player who already has a DASH Parkour multiplayer name (kept on this device by the
    // game, from before D&K accounts) is offered it as the username of a new account, never
    // given it without asking: the first device to make an account with it gets it.
    function oldName() {
        var n = String(store.get('dashparkour-mp-name') || '').trim();
        return n.replace(/[^A-Za-z0-9_]/g, '').length >= 3 ? n.slice(0, 20) : '';
    }
    function nameLine() {
        if (player) return 'Playing as ' + player.name;
        var o = oldName();
        return o ? 'Keep ' + o + ' for your D&K account?' : 'Leaderboard: log in';
    }

    // ---------------- progress kept with the name ----------------
    // A game's progress is saved on the server with the name, and the same on every device
    // signed in to it. sync(game, h) with:
    //   h.read()        this device's progress now (a string), or '' for none
    //   h.merge(theirs) combine the server's copy into this device's: the best of both,
    //                   so nothing is lost (the game changes its own progress; read() then
    //                   gives the combined one)
    //   h.ep(ep)        (optional) how many times the server's copy was erased (DASH
    //                   Parkour's save files): true if this device's copy is from before an
    //                   erase, and the game drops it (then nothing more is sent)
    //   [2026-12-09] the progress belongs to the account (DASH Parkour), with:
    //   h.owner()       the account (lowercase) this device's copy is kept with, or '' (its own)
    //   h.own(name, d)  it's kept with that account from now on (d: the account's progress, or null)
    //   h.replace(data) the account's copy takes this device's place (signing in to an account
    //                   that has progress). An account with none takes this device's.
    //   h.signedOut()   signed out: this device's own progress comes back
    // and it returns { changed(), now(), pull(), erase() } for the game to call when its
    // progress changes (it is sent within 10 seconds, and when the page is hidden), or to
    // erase the server's copy (a Promise of { v, ep }). On a name being set or signed
    // in to, the server's copy is combined in first. A device that saves on top of an
    // older copy is told so by the server, combines the newer one in and sends again.
    function sync(game, h) {
        var S = { v: 0, ready: false, busy: false, again: false, timer: 0, sent: null, gen: 0, stop: false };
        function read() { try { return String(h.read() || ''); } catch (e) { return ''; } }
        function take(theirs) { if (theirs) { try { h.merge(theirs); } catch (e) {} } }
        function erased(ep) {
            var out = false;
            if (h.ep) { try { out = !!h.ep(ep || 0); } catch (e) {} }
            if (out) S.stop = true;
            return out;
        }
        function pull() {
            var gen = ++S.gen;
            S.ready = false;
            if (!player || S.stop) return;
            S.busy = true;
            call('/save/' + game).then(function (j) {
                if (gen !== S.gen) return;
                S.busy = false;
                if (erased(j.ep)) return;
                S.v = j.v || 0;
                if (h.replace && h.own) {
                    var lc = player.name.toLowerCase(), mine = '';
                    try { mine = String(h.owner() || ''); } catch (e) {}
                    if (!j.data && mine && mine !== lc && h.signedOut) {
                        // (another account's copy, and this account has none: this device's
                        // own progress comes back first, and that is what this account takes)
                        S.stop = true;
                        try { h.signedOut(); } catch (e) {}
                        return;
                    }
                    try { h.own(lc, j.data || null); } catch (e) {} // (and the account's own progress, to compare)
                    if (j.data && mine !== lc) {
                        // (this device's copy isn't this account's: the account's takes over)
                        S.stop = true;
                        try { h.replace(j.data); } catch (e) {}
                        return;
                    }
                }
                take(j.data);
                if (j.grant && h.grant) { try { h.grant(j.grant); } catch (e) {} } // (an achievement staff gave this account)
                S.sent = j.data || '';
                S.ready = true;
                push();
            }, function () { if (gen === S.gen) { S.busy = false; setTimeout(function () { if (gen === S.gen) pull(); }, 30000); } });
        }
        function push() {
            if (!player || !S.ready || S.stop) return;
            if (S.busy) { S.again = true; return; }
            var d = read();
            if (!d || d === S.sent) return;
            var gen = S.gen;
            S.busy = true;
            call('/save', { game: game, data: d, base: S.v }).then(function (j) {
                if (gen !== S.gen) return;
                S.busy = false;
                S.v = j.v;
                S.sent = d;
                erased(j.ep);
                if (S.again) { S.again = false; push(); }
            }, function (e) {
                if (gen !== S.gen) return;
                S.busy = false;
                if (e && e.code === 409 && e.data && e.data.stale) {
                    // (another device saved meanwhile: theirs combined in, then sent again;
                    // or erased it: this copy is dropped)
                    if (erased(e.data.ep)) return;
                    S.v = e.data.v;
                    take(e.data.data);
                    S.sent = e.data.data || '';
                    push();
                } else if (e && e.code === 401) {
                    S.ready = false;
                } else {
                    changed(); // (try again later)
                }
            });
        }
        function changed() {
            if (!S.timer) S.timer = setTimeout(function () { S.timer = 0; push(); }, 10000);
        }
        var lastName = player ? player.name : '';
        listeners.push(function (p) {
            var n = p ? p.name : '';
            if (!n && lastName && h.signedOut) {
                lastName = n;
                S.stop = true; S.gen++;
                try { h.signedOut(); } catch (e) {}
                return;
            }
            if (n !== lastName || (p && !S.ready && !S.busy)) { lastName = n; pull(); }
        });
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') push(); });
        pull();
        // (pull: combine the server's copy in again, e.g. after a save code replaced this
        // device's progress, so the server's is never lost)
        function erase() {
            S.stop = true; // (nothing of the erased copy is sent after this)
            S.gen++;
            S.busy = false;
            return call('/save/erase', { game: game }).catch(function (e) {
                S.stop = false; // (it didn't work: keep going as before)
                pull();
                throw e;
            });
        }
        return { changed: changed, now: push, pull: pull, erase: erase };
    }

    // ---------------- the timed games (Generic Platformer, Path of Light) ----------------
    // The server times every level itself. The game gets a ticket on its title screen
    // (start), then tells the server what happens, in order:
    //   ev('go', null, { level, paused })   a level starts (paused: its pause menu is up)
    //   ev('spawn')                         back at the level's start
    //   ev('cp' | 'pause' | 'resume', pos)  where the player is, [x, y, z] (cp: about once a second)
    //   ev('goal', pos, { level })          the goal: a Promise of the server's answer,
    //                                       { ms, counted, recorded, best, total } or { denied, why }
    // .seed is the ticket's seed (for random levels). .off is true when this go can't
    // count (no ticket, or the server let it go); the game plays on the same. claim(),
    // once a name is set, puts what was done on the board.
    var OFF = { code: -1, off: true, error: "This game isn't counted." };
    function noop() {}
    function timed(game) {
        var tm = { game: game, run: null, token: null, seed: null, off: false };
        var seq = 0, chain = null, started = null, waiting = 0;
        function post(ev) {
            ev.run = tm.run; ev.token = tm.token;
            return call('/timed/ev', ev, 8000).catch(function (e) {
                if (e && e.data && e.data.gone) tm.off = true;
                throw e;
            });
        }
        // sent again if the internet drops it (the server gives the same answer to the
        // same event)
        function postSure(ev) {
            var tries = 0;
            return new Promise(function (ok, no) {
                (function go() {
                    post(ev).then(ok, function (e) {
                        if (e && e.code === 0 && ++tries < 6) setTimeout(go, 1000 * tries); else no(e);
                    });
                })();
            });
        }
        var r3 = function (v) { return Math.round(v * 1000) / 1000; };
        tm.start = function () {
            if (started) return started;
            started = call('/timed/start', { game: game }, 8000).then(function (j) {
                tm.run = j.run; tm.token = j.token; tm.seed = j.seed;
                return j;
            }, function (e) { tm.off = true; throw e; });
            chain = started.then(noop, noop);
            return started;
        };
        // One at a time, in order: the server drops an event that arrives after a later
        // one. (Sent all at once, a check-in could overtake the "resume" sent on the same
        // frame, and the server's clock for the level never started: 0.00s.) A check-in
        // (cp) is skipped while others are still on their way: the next one says where.
        tm.ev = function (e, pos, extra) {
            if (tm.off) return Promise.reject(OFF);
            if (!chain) tm.start();
            if (e === 'cp' && waiting > 0) return Promise.resolve({ ok: true, skipped: true });
            var ev = { e: e, seq: ++seq };
            if (pos) { ev.x = r3(pos[0]); ev.y = r3(pos[1]); ev.z = r3(pos[2]); }
            for (var k in extra || {}) ev[k] = extra[k];
            waiting++;
            var p = chain.then(function () {
                if (tm.off || !tm.run) throw OFF;
                return e === 'cp' ? post(ev) : postSure(ev);
            });
            var next = function () { waiting--; };
            chain = p.then(next, next);
            p.catch(noop); // (a check-in that doesn't arrive doesn't matter)
            return p;
        };
        tm.claim = function () {
            if (!tm.run) return Promise.reject(OFF);
            return call('/timed/claim', { run: tm.run, token: tm.token });
        };
        return tm;
    }
    // ---------------- playtime (every game), and deaths and the like ----------------
    // The game says, whenever asked, if the player is playing a level right now (no menu
    // open). Time counts while that's true, the page is in view, and a key (or the screen,
    // on a phone) was pressed in the last 2 minutes. Every 10 seconds the time is sent;
    // the server adds no more than the real time that went by.
    var IDLE_MS = 120000, TICK_MS = 10000;
    function playtime(game, isPlaying) {
        var pt = { game: game, ms: 0, total: null, counted: false, off: false, c: {} };
        // [2026-12-08] a death (or a room, a maze): sent with the next check-in
        pt.count = function (what, n) { pt.c[what] = (pt.c[what] || 0) + (n === undefined ? 1 : n); };
        var lastInput = 0, lastAt = 0, sending = false, sentAt = Date.now();
        var input = function () { lastInput = Date.now(); };
        ['keydown', 'pointerdown', 'touchstart'].forEach(function (t) { window.addEventListener(t, input, true); });
        function playing() {
            if (document.visibilityState === 'hidden' || box) return false;
            if (Date.now() - lastInput > IDLE_MS) return false;
            try { return !!isPlaying(); } catch (e) { return false; }
        }
        function send() {
            var cs = pt.c, any = Object.keys(cs).length > 0;
            if (sending || (pt.ms < 500 && !any)) return;
            var ms = pt.ms < 500 ? 0 : Math.round(pt.ms);
            sending = true;
            sentAt = Date.now();
            pt.c = {};
            call('/play/tick', any ? { game: game, ms: ms, c: cs } : { game: game, ms: ms }, 8000).then(function (j) {
                sending = false;
                pt.ms = Math.max(0, pt.ms - ms);
                pt.total = j.all;
                pt.counted = !!j.counted;
            }, function (e) {
                sending = false;
                // (offline: kept a little while, but no more than the server would take)
                pt.ms = Math.min(pt.ms, 15000);
                if (e && e.code === 400) pt.off = true;
                else for (var w in cs) pt.c[w] = (pt.c[w] || 0) + cs[w]; // (counts: kept for the next try)
            });
        }
        setInterval(function () {
            var t = Date.now(), on = playing();
            if (on && lastAt) pt.ms += Math.min(t - lastAt, 2000); // (a stalled page counts at most 2 s)
            lastAt = on ? t : 0;
            if (!pt.off && t - sentAt >= TICK_MS) send();
        }, 500);
        // (what's left when the player stops: sent at the next tick, or as the page hides)
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') send(); });
        return pt;
    }
    function dur(ms) {
        // ([2026-12-08] under a minute in seconds: everyone's first minutes showed "0m")
        if (ms < 60000) return Math.floor(ms / 1000) + 's';
        var m = Math.floor(ms / 60000), h = Math.floor(m / 60);
        return h ? h + 'h ' + (m % 60 < 10 ? '0' : '') + (m % 60) + 'm' : m + 'm';
    }

    function time(ms) {
        var cs = Math.round(ms / 10), m = Math.floor(cs / 6000), sec = (cs % 6000) / 100;
        return m ? m + ':' + (sec < 10 ? '0' : '') + sec.toFixed(2) : sec.toFixed(2) + 's';
    }

    var DK = window.DKScores = {
        api: API,
        player: player,
        on: function (fn) { listeners.push(fn); },
        call: call,
        // [2026-12-21] a file sent as it is (Code Lab's game builds), with progress: upload('/lab/build?id=..', blob, function (0..1) {})
        upload: function (path, blob, onProgress, type) {
            return new Promise(function (ok, no) {
                var x = new XMLHttpRequest(), key = store.get(KEY), dev = device();
                x.open('POST', API + '/api' + path);
                x.setRequestHeader('Content-Type', type || 'application/octet-stream');
                if (key) x.setRequestHeader('X-DK-Key', key);
                if (dev) x.setRequestHeader('X-DK-Dev', dev);
                x.responseType = 'text';
                x.timeout = 10 * 60 * 1000;
                if (x.upload && onProgress) x.upload.onprogress = function (e) { if (e.lengthComputable) onProgress(e.loaded / e.total); };
                x.onload = function () {
                    var j = {}; try { j = JSON.parse(x.responseText || '{}'); } catch (e) {}
                    if (j && j.ban) keepBan(j.ban);
                    if (x.status >= 200 && x.status < 300) ok(j); else no({ code: x.status, error: j.error || 'The scores server said ' + x.status + '.', data: j });
                };
                x.onerror = x.ontimeout = function () { no({ code: 0, error: "Can't reach the scores server (offline?)." }); };
                x.send(blob);
            });
        },
        refresh: refresh,
        ban: banNow, // [2026-12-15] { name, until, msgs } or null
        banBox: banBox,
        checkBan: checkBan,
        openNameBox: openNameBox,
        signOut: signOut, // [2026-12-17] (Code Lab's name menu)
        signOutAll: signOutAll,
        accountForm: accountForm,
        closeNameBox: close,
        boxOpen: function () { return !!box; },
        board: function (id, n) { return call('/board/' + encodeURIComponent(id) + (n ? '?n=' + n : '')); },
        beacon: beacon,
        timed: timed,
        time: time,
        playtime: playtime,
        dur: dur,
        nameLine: nameLine,
        sync: sync
    };
    // [2026-12-07] accounts made before emails were asked for: add one first (a box that
    // stays until there is one, or the player signs out), on every page and in every game
    function skipped() {
        if (player && store.get(NEVER_KEY + player.name.toLowerCase()) === '1') return true; // ("No, stop asking")
        try { return sessionStorage.getItem(SKIP_KEY) === '1'; } catch (e) { return false; }
    }
    function needEmail() {
        if (!player || player.email || !player.pass || !document.body || skipped()) return;
        if (box && box.force) return;
        if (box) return; // (another box is open: after it)
        openNameBox({ force: true });
    }
    listeners.push(function () { setTimeout(needEmail, 0); });
    refresh().then(function () { setTimeout(needEmail, 0); });
    // ([2026-12-15] the ban box again after a ban signed this page out, see refresh)
    try {
        if (sessionStorage.getItem(BAN)) {
            sessionStorage.removeItem(BAN);
            var showBan = function () { setTimeout(banBox, 1500); };
            if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showBan); else showBan();
        }
    } catch (e) {}
    // [2026-12-21] pop-up notifications (friend requests, messages, game invites) on every page:
    // they're drawn by dk-friends.js, loaded here unless the page has it
    var self = document.currentScript && document.currentScript.src;
    if (self) {
        var notes = function () {
            if (window.DKFriends || document.querySelector('script[src*="dk-friends.js"]')) return;
            var s = document.createElement('script');
            s.src = self.replace(/dk-scores\.js[^/]*$/, 'dk-friends.js');
            s.setAttribute('data-dk', 'DKFriends');
            document.head.appendChild(s);
        };
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', notes); else notes();
    }
})();
