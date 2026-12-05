/* ==========================================================================
   D&K scores: one username for every D&K game, and the leaderboards.
   Every game (and the leaderboard page) uses this one file, so the name box
   looks and works the same everywhere, and can later grow into full accounts
   in one place.

   The name lives on the scores server (party.digitsandkineto.com/scores). This
   browser keeps a secret key for it (shared by every game on the website); with
   an optional passcode, the same name works on another device.

   For the games:
     DKScores.player              { name, pass } or null (this device's name)
     DKScores.on(fn)              fn(player) whenever the name changes
     DKScores.openNameBox(opts)   the name box. opts: { color, note, onDone(player),
                                  name (a name to start with, when there's none yet) }
     DKScores.boxOpen()           true while it's open (games ignore keys then)
     DKScores.call(path, body)    a request to the scores server (Promise of its
                                  answer; rejects with { code, error, data })
     DKScores.board(id, n)        a leaderboard: { rows: [{ r, name, s, at, me }], me }
     DKScores.beacon(path, body)  a last request as the page closes (no answer)
     DKScores.timed(game)         a timed game's go with the server (see below)
     DKScores.time(ms)            a time as the boards show it: 12.34s, 1:02.34
     DKScores.playtime(game, fn)  counts time played (DASH Parkour): fn() says if the
                                  player is playing right now (see below)
     DKScores.dur(ms)             a length of time as the boards show it: 3h 05m
     DKScores.nameLine()          the line a game shows for the name: "Playing as NAME",
                                  "Keep NAME as your D&K username?" (a DASH Parkour
                                  multiplayer name from before) or "Leaderboard: set a
                                  username"
     DKScores.sync(game, h)       keeps a game's progress with the name, the same on every
                                  device signed in to it (see below)
   (Testing on this computer: localStorage "dk.scores.api" = "http://127.0.0.1:8790/scores")
   ========================================================================== */
(function () {
    'use strict';
    if (window.DKScores) return;
    var API = 'https://party.digitsandkineto.com/scores';
    try { API = localStorage.getItem('dk.scores.api') || API; } catch (e) {}
    var KEY = 'dk.scores.key', ME = 'dk.scores.me', DEV = 'dk.scores.dev';
    var store = {
        get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set: function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
    };
    var listeners = [];
    var player = null;
    try { player = JSON.parse(store.get(ME) || 'null'); } catch (e) {}

    function setPlayer(p, key) {
        if (key !== undefined) store.set(KEY, key);
        player = p ? { name: String(p.name), pass: !!p.pass } : null;
        store.set(ME, player ? JSON.stringify(player) : null);
        DK.player = player;
        listeners.forEach(function (fn) { try { fn(player); } catch (e) {} });
    }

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
            if (!j.player) setPlayer(null, null); // (the key was signed out, or the name removed)
            else if (!player || player.name !== j.player.name || player.pass !== j.player.pass) setPlayer(j.player);
            return player;
        }, function () { return player; });
    }

    // ---------------- the name box ----------------
    var box = null;
    function css() {
        if (document.getElementById('dk-scores-css')) return;
        var s = document.createElement('style');
        s.id = 'dk-scores-css';
        s.textContent =
            '.dkn-back{position:fixed;inset:0;z-index:2147483000;background:rgba(6,7,13,.55);display:flex;align-items:center;justify-content:center;padding:16px;font-family:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif}' +
            '.dkn{position:relative;width:min(360px,100%);background:#10121c;color:#f2f3f7;border:3px solid var(--dkn,#e0e0e0);border-radius:14px;padding:20px 20px 16px;box-shadow:0 12px 40px rgba(0,0,0,.5)}' +
            '.dkn h2{margin:0 0 4px;font:700 20px "Bricolage Grotesque","Plus Jakarta Sans",system-ui,sans-serif}' +
            '.dkn p{margin:0 0 12px;font-size:13px;line-height:1.4;color:#b9bdcc}' +
            '.dkn .dkn-note{color:var(--dkn,#e0e0e0);font-weight:600}' +
            '.dkn label{display:block;font-size:12px;font-weight:600;margin:10px 0 4px;color:#d7d9e2}' +
            '.dkn input{width:100%;box-sizing:border-box;padding:9px 10px;border-radius:8px;border:1px solid #3a3f55;background:#0a0b12;color:#fff;font:15px inherit;font-family:inherit}' +
            '.dkn input:focus{outline:2px solid var(--dkn,#e0e0e0);outline-offset:1px}' +
            '.dkn .dkn-row{display:flex;gap:8px;margin-top:14px}' +
            '.dkn button{flex:1;padding:9px 10px;border-radius:8px;border:0;font:700 14px inherit;font-family:inherit;cursor:pointer}' +
            '.dkn .dkn-go{background:var(--dkn,#e0e0e0);color:#0a0b12}' +
            '.dkn .dkn-plain{background:#23263a;color:#e6e8f0}' +
            '.dkn .dkn-x{position:absolute;top:8px;right:8px;flex:none;width:30px;height:30px;padding:0;background:transparent;color:#b9bdcc;font-size:20px;line-height:30px}' +
            '.dkn .dkn-err{min-height:18px;margin:8px 0 0;font-size:13px;color:#ff8a7a}' +
            '.dkn .dkn-ok{color:#8be59a}' +
            '.dkn .dkn-link{background:none;border:0;padding:0;margin-top:12px;color:#b9bdcc;text-decoration:underline;font-weight:500;font-size:12px;flex:none}';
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
    function close() {
        if (!box) return;
        var b = box;
        box = null;
        b.back.remove();
        if (b.onDone) b.onDone(player);
    }
    function openNameBox(opts) {
        opts = opts || {};
        if (box) close();
        css();
        var err = el('p', { 'class': 'dkn-err', role: 'alert' });
        var name = el('input', { maxlength: '16', autocomplete: 'username', spellcheck: 'false', autocapitalize: 'off', placeholder: '3 to 16 letters, numbers or _' });
        var pass = el('input', { type: 'password', maxlength: '64', autocomplete: 'current-password', placeholder: 'Optional' });
        var go = el('button', { 'class': 'dkn-go', type: 'submit' });
        var busy = false;
        var mode = player ? 'change' : 'new';
        // (no name yet: the one asked for, or a DASH Parkour multiplayer name from before)
        var old = !player && !opts.name ? oldName() : '';
        if (old && !opts.note) opts.note = 'This is your DASH Parkour multiplayer name. Keep it as your username for every D&K game, or pick another.';
        name.value = player ? player.name : String(opts.name || old).replace(/[^A-Za-z0-9_]/g, '').slice(0, 16);

        function draw() {
            title.textContent = player ? 'Your D&K username' : 'Pick a D&K username';
            lead.textContent = player
                ? 'You play as ' + player.name + ' in every D&K game.' + (player.pass ? ' It has a passcode, so it works on your other devices too.' : ' Add a passcode to use it on your other devices.')
                : 'One name for every D&K game. Scores only go on the leaderboards with a username. No email or password needed.';
            passLabel.textContent = player ? (player.pass ? 'New passcode (leave empty to keep it)' : 'Passcode (optional)') : 'Passcode (optional: lets you use this name on another device)';
            go.textContent = player ? 'SAVE' : 'SET NAME';
            other.style.display = player ? '' : 'none';
        }
        function fail(e) {
            busy = false;
            go.disabled = false;
            err.className = 'dkn-err';
            err.textContent = e && e.error ? e.error : 'That didn\'t work.';
            if (e && e.data && e.data.taken) { pass.focus(); }
        }
        function done(msg) {
            busy = false;
            go.disabled = false;
            err.className = 'dkn-err dkn-ok';
            err.textContent = msg;
            draw();
            setTimeout(close, 700);
        }
        function submit(ev) {
            if (ev) ev.preventDefault();
            if (busy) return;
            var n = name.value.trim(), p = pass.value;
            if (!/^[A-Za-z0-9_]{3,16}$/.test(n)) return fail({ error: 'A name is 3 to 16 letters, numbers or _ (no spaces).' });
            if (p && (p.length < 4 || p.length > 64)) return fail({ error: 'A passcode is 4 to 64 characters.' });
            busy = true;
            go.disabled = true;
            err.textContent = '';
            var body = { name: n };
            if (p) body.pass = p;
            if (/digitsofpi|kineto/i.test(n.replace(/[^a-z]/gi, ''))) {
                var adm = null;
                try { adm = localStorage.getItem('dashparkour-mod-key'); } catch (e2) {} // (the key DASH Parkour asked for)
                if (adm) body.admin = adm;
            }
            if (player && n === player.name && p) {
                // only the passcode changes
                return call('/pass', { pass: p }).then(function (j) { setPlayer(j.player); done('Passcode saved.'); }, fail);
            }
            call('/name', body).then(function (j) {
                setPlayer(j.player, j.key !== undefined ? j.key : undefined);
                if (player && p && !player.pass) {
                    return call('/pass', { pass: p }).then(function (j2) { setPlayer(j2.player); done('Saved.'); }, fail);
                }
                done(j.key && body.pass && mode === 'new' && player && player.name.toLowerCase() === n.toLowerCase() ? 'Saved. You\'re ' + player.name + '.' : 'Saved.');
            }, fail);
        }
        var title = el('h2', { id: 'dkn-title' });
        var lead = el('p');
        var note = opts.note ? el('p', { 'class': 'dkn-note', text: opts.note }) : null;
        var passLabel = el('label');
        var other = el('button', { 'class': 'dkn-link', type: 'button', text: 'Use a different name on this device', onclick: function () {
            if (busy) return;
            call('/signout', {}).catch(function () {});
            setPlayer(null, null);
            mode = 'new';
            name.value = '';
            pass.value = '';
            err.textContent = '';
            draw();
            name.focus();
        } });
        var form = el('form', { onsubmit: submit }, [
            el('label', { text: 'Username' }), name,
            passLabel, pass,
            err,
            el('div', { 'class': 'dkn-row' }, [el('button', { 'class': 'dkn-plain', type: 'button', text: 'CLOSE', onclick: close }), go]),
            other
        ]);
        var panel = el('div', { 'class': 'dkn', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dkn-title' }, [
            el('button', { 'class': 'dkn-x', type: 'button', 'aria-label': 'Close', text: '×', onclick: close }),
            title, note, lead, form
        ]);
        if (opts.color) panel.style.setProperty('--dkn', opts.color);
        var back = el('div', { 'class': 'dkn-back' }, [panel]);
        // the game must not see the keys typed here (or the clicks)
        ['keydown', 'keyup', 'keypress'].forEach(function (t) {
            back.addEventListener(t, function (e) {
                e.stopPropagation();
                if (t === 'keydown' && e.key === 'Escape') close();
            });
        });
        ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'wheel'].forEach(function (t) {
            back.addEventListener(t, function (e) { e.stopPropagation(); if (t === 'mousedown' && e.target === back) close(); });
        });
        box = { back: back, onDone: opts.onDone };
        draw();
        document.body.appendChild(back);
        setTimeout(function () { (player ? pass : name).focus(); }, 30);
        refresh().then(function () { if (box && box.back === back) draw(); });
    }

    // ---------------- a name from before ----------------
    // A player who already has a DASH Parkour multiplayer name (kept on this device by the
    // game, from before D&K usernames) is offered it, never given it without asking: the
    // first device to set it gets it.
    function oldName() {
        var n = String(store.get('dashparkour-mp-name') || '').trim();
        return n.replace(/[^A-Za-z0-9_]/g, '').length >= 3 ? n.slice(0, 20) : '';
    }
    function nameLine() {
        if (player) return 'Playing as ' + player.name;
        var o = oldName();
        return o ? 'Keep ' + o + ' as your D&K username?' : 'Leaderboard: set a username';
    }

    // ---------------- progress kept with the name ----------------
    // A game's progress is saved on the server with the name, and the same on every device
    // signed in to it. sync(game, h) with:
    //   h.read()        this device's progress now (a string), or '' for none
    //   h.merge(theirs) combine the server's copy into this device's: the best of both,
    //                   so nothing is lost (the game changes its own progress; read() then
    //                   gives the combined one)
    // and it returns { changed(), pull() } for the game to call when its progress changes (it is
    // sent within 10 seconds, and when the page is hidden). On a name being set or signed
    // in to, the server's copy is combined in first. A device that saves on top of an
    // older copy is told so by the server, combines the newer one in and sends again.
    function sync(game, h) {
        var S = { v: 0, ready: false, busy: false, again: false, timer: 0, sent: null, gen: 0 };
        function read() { try { return String(h.read() || ''); } catch (e) { return ''; } }
        function take(theirs) { if (theirs) { try { h.merge(theirs); } catch (e) {} } }
        function pull() {
            var gen = ++S.gen;
            S.ready = false;
            if (!player) return;
            S.busy = true;
            call('/save/' + game).then(function (j) {
                if (gen !== S.gen) return;
                S.busy = false;
                S.v = j.v || 0;
                take(j.data);
                S.sent = j.data || '';
                S.ready = true;
                push();
            }, function () { if (gen === S.gen) { S.busy = false; setTimeout(function () { if (gen === S.gen) pull(); }, 30000); } });
        }
        function push() {
            if (!player || !S.ready) return;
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
                if (S.again) { S.again = false; push(); }
            }, function (e) {
                if (gen !== S.gen) return;
                S.busy = false;
                if (e && e.code === 409 && e.data && e.data.stale) {
                    // (another device saved meanwhile: theirs combined in, then sent again)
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
            if (n !== lastName || (p && !S.ready && !S.busy)) { lastName = n; pull(); }
        });
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') push(); });
        pull();
        // (pull: combine the server's copy in again, e.g. after a save code replaced this
        // device's progress, so the server's is never lost)
        return { changed: changed, now: push, pull: pull };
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
        var seq = 0, gate = null, started = null;
        function post(ev) {
            ev.run = tm.run; ev.token = tm.token;
            return call('/timed/ev', ev, 8000).catch(function (e) {
                if (e && e.data && e.data.gone) tm.off = true;
                throw e;
            });
        }
        // a goal is sent again if the internet drops it (the server gives the same answer)
        function postGoal(ev) {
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
            gate = started.then(noop, noop);
            return started;
        };
        tm.ev = function (e, pos, extra) {
            if (tm.off) return Promise.reject(OFF);
            if (!gate) tm.start();
            var ev = { e: e, seq: ++seq };
            if (pos) { ev.x = r3(pos[0]); ev.y = r3(pos[1]); ev.z = r3(pos[2]); }
            for (var k in extra || {}) ev[k] = extra[k];
            // sent at once (in order), except after a goal: then once its answer is in
            var p = gate.then(function () {
                if (tm.off || !tm.run) throw OFF;
                return e === 'goal' ? postGoal(ev) : post(ev);
            });
            if (e === 'goal') gate = p.then(noop, noop);
            p.catch(noop); // (a check-in that doesn't arrive doesn't matter)
            return p;
        };
        tm.claim = function () {
            if (!tm.run) return Promise.reject(OFF);
            return call('/timed/claim', { run: tm.run, token: tm.token });
        };
        return tm;
    }
    // ---------------- playtime (DASH Parkour) ----------------
    // The game says, whenever asked, if the player is playing a level right now (no menu
    // open). Time counts while that's true, the page is in view, and a key (or the screen,
    // on a phone) was pressed in the last 2 minutes. Every 10 seconds the time is sent;
    // the server adds no more than the real time that went by.
    var IDLE_MS = 120000, TICK_MS = 10000;
    function playtime(game, isPlaying) {
        var pt = { game: game, ms: 0, total: null, counted: false, off: false };
        var lastInput = 0, lastAt = 0, sending = false, sentAt = Date.now();
        var input = function () { lastInput = Date.now(); };
        ['keydown', 'pointerdown', 'touchstart'].forEach(function (t) { window.addEventListener(t, input, true); });
        function playing() {
            if (document.visibilityState === 'hidden' || box) return false;
            if (Date.now() - lastInput > IDLE_MS) return false;
            try { return !!isPlaying(); } catch (e) { return false; }
        }
        function send() {
            if (sending || pt.ms < 500) return;
            var ms = Math.round(pt.ms);
            sending = true;
            sentAt = Date.now();
            call('/play/tick', { game: game, ms: ms }, 8000).then(function (j) {
                sending = false;
                pt.ms = Math.max(0, pt.ms - ms);
                pt.total = j.all;
                pt.counted = !!j.counted;
            }, function (e) {
                sending = false;
                // (offline: kept a little while, but no more than the server would take)
                pt.ms = Math.min(pt.ms, 15000);
                if (e && e.code === 400) pt.off = true;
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
        refresh: refresh,
        openNameBox: openNameBox,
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
    refresh();
})();
