/* The website around the Platformer Engine: games saved to D&K accounts, and parties.
   Rules for this file: nothing from another player or from a save is used before cleanGame
   (or cleanPlayer) has checked it, and none of it is ever put on the page as HTML. */
(function () {
    'use strict';
    var SAVE = 'dkpe';                 // this game's name on the accounts server
    var LIMITS = { levels: 30, rows: 200, cols: 300, cells: 12000, total: 40000, moving: 200, signs: 60, signText: 160, save: 64000, games: 12 };
    var canvas = document.getElementById('game');
    var statusEl = document.getElementById('status');
    var drawer = document.getElementById('drawer');
    var pe = null, P = null, mp = null, drawerName = '';
    var S = window.DKScores || null;

    var store = {
        get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set: function (k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
    };
    function status(t) { statusEl.textContent = t; }
    function el(tag, props, kids) {
        var n = document.createElement(tag), k;
        for (k in props || {}) {
            if (k === 'text') n.textContent = props[k];
            else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), props[k]);
            else n.setAttribute(k, props[k]);
        }
        (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
        return n;
    }
    function button(text, fn, cls) { return el('button', { type: 'button', text: text, 'class': cls || '', onclick: fn }); }

    // ------------------------------------------------ checking what comes in
    function num(v, lo, hi) { v = Number(v); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; }
    function cleanText(t, n) { return String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g, '').slice(0, n); }
    // A whole game (levels, signs, backgrounds), rebuilt from scratch. null: not a game
    function cleanGame(g) {
        if (!g || !Array.isArray(g.map) || !g.map.length) return null;
        var map = [], sizes = [], total = 0;
        for (var i = 0; i < g.map.length && i < LIMITS.levels; i++) {
            var rows = g.map[i];
            if (!Array.isArray(rows) || !rows.length || rows.length > LIMITS.rows) return null;
            var out = [], wide = 1, moving = 0;
            for (var r = 0; r < rows.length; r++) {
                if (typeof rows[r] !== 'string' || rows[r].length > LIMITS.cols) return null;
                var line = '';
                for (var c = 0; c < rows[r].length; c++) {
                    var t = rows[r].charAt(c);
                    if (pe.blocks.indexOf(t) < 0 || t === '?' || t === '3' || t === '4') t = '-';
                    // (a level full of moving things would freeze the game)
                    if ('EaXPvc'.indexOf(t) >= 0 && ++moving > LIMITS.moving) t = '-';
                    line += t;
                }
                wide = Math.max(wide, line.length);
                out.push(line);
            }
            if (wide * out.length > LIMITS.cells || (total += wide * out.length) > LIMITS.total) return null;
            map.push(out);
            sizes.push({ w: wide * pe.tile, h: out.length * pe.tile });
        }
        var signs = [];
        (Array.isArray(g.signs) ? g.signs.slice(0, LIMITS.signs) : []).forEach(function (s) {
            if (!s) return;
            var lv = Math.floor(num(s.level, 0, map.length - 1));
            // a sign stays inside (or right next to) its level
            signs.push({ level: lv, sx: Math.round(num(s.sx, 0, sizes[lv].w)), sy: Math.round(num(s.sy, 0, sizes[lv].h)), sText: cleanText(s.sText, LIMITS.signText) });
        });
        var bgs = map.map(function (_, j) {
            var b = Array.isArray(g.bgs) ? g.bgs[j] : '';
            return pe.themes.indexOf(b) >= 0 ? b : pe.themes[0];
        });
        return { map: map, signs: signs, bgs: bgs };
    }

    // ------------------------------------------------ your games
    var shelf = { v: 1, cur: '', games: [] }, owner = '', lastJson = '', sync = null, cloud = 'no';
    var starter = null;                // the game that's built in

    function keyFor(name) { return 'dk.pe.games.' + (name ? name.toLowerCase() : '.guest'); }
    function parseShelf(text) {
        var j = null;
        try { j = JSON.parse(text || 'null'); } catch (e) {}
        var out = { v: 1, cur: '', games: [] };
        if (!j || !Array.isArray(j.games)) return out;
        j.games.slice(0, 60).forEach(function (x) {
            if (!x || typeof x.id !== 'string' || !/^[a-z0-9]{6,24}$/.test(x.id)) return;
            var at = num(x.at, 0, 1e14);
            if (x.del) { out.games.push({ id: x.id, at: at, del: 1 }); return; }
            var game = cleanGame(x.game);
            if (game) out.games.push({ id: x.id, at: at, name: cleanText(x.name, 40) || 'My game', game: game });
        });
        out.cur = typeof j.cur === 'string' ? j.cur : '';
        return out;
    }
    function alive() { return shelf.games.filter(function (g) { return !g.del; }); }
    function current() { return alive().filter(function (g) { return g.id === shelf.cur; })[0] || null; }
    function newId() {
        var a = new Uint8Array(12);
        crypto.getRandomValues(a);
        return Array.prototype.map.call(a, function (n) { return 'abcdefghijklmnopqrstuvwxyz0123456789'[n % 36]; }).join('');
    }
    // two copies (this device's and the account's): the newer of each game wins
    function combine(theirs) {
        var byId = {};
        shelf.games.concat(theirs.games).forEach(function (g) {
            if (!byId[g.id] || g.at > byId[g.id].at) byId[g.id] = g;
        });
        var all = Object.keys(byId).map(function (k) { return byId[k]; }).sort(function (a, b) { return b.at - a.at; });
        var dead = all.filter(function (g) { return g.del; }).slice(0, 30);
        var live = all.filter(function (g) { return !g.del; });
        // (the untouched starter game, at: 1, makes way for real ones)
        if (live.some(function (g) { return g.at > 1; })) live = live.filter(function (g) { return g.at > 1; });
        shelf.games = live.concat(dead);
    }
    function packed() { return JSON.stringify(shelf); }
    function keep() {
        var text = packed();
        if (!store.set(keyFor(owner), text)) { status('This browser can’t save (storage is off or full).'); return; }
        if (text.length > LIMITS.save) status('Too big for your account: delete a game. Saved on this device.');
        else if (sync) { sync.changed(); status('Saved to your account.'); }
        else status(owner ? 'Saved on this device.' : 'Saved on this device. Log in to keep games on your account.');
    }
    // puts what's on screen into the current game
    function capture() {
        if (!pe || !pe.ready() || pe.online.visiting) return;
        var cur = current();
        if (!cur) return;
        var game = pe.exportGame(), json = JSON.stringify(game);
        if (json === lastJson) return;
        var clean = cleanGame(game);
        if (!clean) { status('This game is too big to save.'); return; }
        lastJson = json;
        cur.game = clean;
        cur.at = Date.now();
        keep();
    }
    function show(entry, play) {
        shelf.cur = entry.id;
        pe.importGame(entry.game, play);
        lastJson = JSON.stringify(pe.exportGame());
        canvas.focus();
    }
    function addGame(name, game, open) {
        if (alive().length >= LIMITS.games) { pe.say('You have ' + LIMITS.games + ' games. Delete one first'); return null; }
        var e = { id: newId(), at: Date.now(), name: name, game: cleanGame(game) };
        shelf.games.unshift(e);
        if (open) show(e);
        keep();
        renderGames();
        return e;
    }
    function blankGame() {
        return { map: [['-------------------', '-------------------', '-------------------', '--@-------------p--', 'rrrrrrrrrrrrrrrrrrr']], signs: [], bgs: [pe.themes[0]] };
    }
    // the games of whoever is signed in (a guest's come along the first time)
    function openShelf() {
        var name = S && S.player ? S.player.name : '';
        owner = name;
        shelf = parseShelf(store.get(keyFor(name)));
        if (name) {
            var guest = parseShelf(store.get(keyFor('')));
            if (guest.games.length) { combine(guest); store.set(keyFor(''), ''); }
        }
        if (!alive().length) shelf.games.unshift({ id: newId(), at: 1, name: 'My first game', game: starter });
        if (!current()) shelf.cur = alive()[0].id;
        lastJson = JSON.stringify(current().game);
    }
    function startCloud() {
        if (!S || !S.player || sync || cloud === 'asking') return;
        cloud = 'asking';
        // only if the accounts server keeps saves for this game
        S.call('/save/' + SAVE).then(function () {
            cloud = 'yes';
            sync = S.sync(SAVE, {
                read: packed,
                merge: function (text) {
                    var before = current() ? current().at : 0;
                    combine(parseShelf(text));
                    if (!current() && alive().length) shelf.cur = alive()[0].id;
                    store.set(keyFor(owner), packed());
                    if (current() && current().at !== before && !pe.online.visiting) show(current(), true);
                    renderGames();
                },
                signedOut: function () {}
            });
            status('Your games are saved to your account.');
        }, function (e) {
            cloud = 'no';
            status(e && e.code === 404 ? 'Account saving isn’t on the server yet: saved on this device.' : 'Can’t reach your account: saved on this device.');
        });
    }
    function accountChanged() {
        var name = S && S.player ? S.player.name : '';
        document.getElementById('accountBtn').textContent = name || 'Log in';
        if (!pe || !pe.ready() || name === owner) return;
        if (mp && mp.active()) mp.leave();
        owner = name;
        sync = null;
        openShelf();
        show(current());
        renderGames();
        // (the sync object watches the account itself once made: a fresh page keeps it simple)
        if (cloud === 'yes') location.reload(); else startCloud();
    }

    var doomed = '';
    function renderGames() {
        if (drawerName !== 'games') return;
        drawer.textContent = '';
        drawer.appendChild(el('h2', { text: 'My games' }));
        if (pe.online.visiting) {
            var theirs = mp.players().filter(function (p) { return p.host; })[0];
            drawer.appendChild(el('p', { text: 'You’re playing ' + (theirs ? theirs.name : 'the host') + '’s game. Leave the party to open yours.' }));
            drawer.appendChild(button('Keep a copy of it', function () { addGame('Copy of a party game', pe.exportGame(), false); }, 'go'));
            return;
        }
        drawer.appendChild(el('p', { text: 'Press Enter or Edit to build, then Play. Changes save by themselves.' }));
        alive().forEach(function (g) {
            var cur = g.id === shelf.cur;
            var name = el('input', { 'class': 'grow', maxlength: '40', 'aria-label': 'Game name' });
            name.value = g.name;
            name.addEventListener('change', function () { g.name = cleanText(name.value, 40) || 'My game'; g.at = Date.now(); keep(); });
            drawer.appendChild(el('div', { 'class': 'row' + (cur ? ' current' : '') }, [
                name,
                cur ? null : button('Open', function () { capture(); show(g); keep(); renderGames(); }, 'go'),
                button('Copy', function () { capture(); addGame((g.name + ' copy').slice(0, 40), g.game, false); }, 'quiet'),
                button(doomed === g.id ? 'Sure?' : 'Delete', function () {
                    if (doomed !== g.id) { doomed = g.id; renderGames(); return; }
                    doomed = '';
                    shelf.games = shelf.games.filter(function (x) { return x !== g; });
                    shelf.games.push({ id: g.id, at: Date.now(), del: 1 });
                    if (!alive().length) shelf.games.unshift({ id: newId(), at: Date.now(), name: 'My game', game: cleanGame(blankGame()) });
                    if (cur) show(alive()[0]);
                    keep();
                    renderGames();
                }, 'quiet')
            ]));
        });
        drawer.appendChild(el('div', { 'class': 'row' }, [
            button('New empty game', function () { capture(); addGame('My game', blankGame(), true); }, 'go'),
            button('New from the tour', function () { capture(); addGame('The tour', starter, true); }, 'quiet')
        ]));
    }

    // ------------------------------------------------ parties
    var found = [], sent = '', turn = 0, partyNote = '';
    function note(t) { partyNote = t || ''; if (t) status(t); renderParty(); }
    function cleanPlayer(id, name, s) {
        return { id: id, name: cleanText(name, 16), on: s.on === 1, at: Math.floor(num(s.at, 0, LIMITS.levels)),
            x: num(s.x, -500, 20000), y: num(s.y, -500, 20000), vx: num(s.vx, -15, 15), vy: num(s.vy, -15, 15),
            m: num(s.m, 0, 1), c: pe.colors.indexOf(s.c) >= 0 ? s.c : pe.colors[1] };
    }
    function sendPositions() {
        if (!mp || !mp.active()) return;
        var list = [];
        mp.players().forEach(function (pl) {
            if (pl.me) return;
            var s = mp.position(pl.id);
            if (!s) return;
            var o = cleanPlayer(pl.id, pl.name, s), mine = pe.me().c;
            // two of the same colour are hard to tell apart: give theirs another one
            if (o.c === mine) o.c = pe.colors[(pe.colors.indexOf(mine) + 1 + pl.id % (pe.colors.length - 1)) % pe.colors.length];
            list.push(o);
        });
        pe.setOthers(list);
    }
    // the host shares their game, and again when it changes (not while still building it)
    function shareGame(always) {
        if (!mp || !mp.active() || !mp.isHost()) return;
        if (!always && !pe.me().on) return;
        var game = cleanGame(pe.exportGame());
        if (!game) return;
        var json = JSON.stringify(game);
        if (json === sent) return;
        if (json.length > LIMITS.save) { note('This game is too big to share.'); return; }
        sent = json;
        mp.screen('game', { v: 1, n: ++turn, game: game });
    }
    function visit(data) {
        var game = data && data.v === 1 ? cleanGame(data.game) : null;
        if (!game) return;
        // bad words in the host's signs show as ###, like everywhere on the site
        game.signs.forEach(function (s) { s.sText = window.DKMP.filter.clean(s.sText); });
        var json = JSON.stringify(game);
        if (json === sent) return;
        capture();
        sent = json;
        pe.online.visiting = true;
        pe.importGame(game, true);
        drawer.hidden = true;
        drawerName = '';
        canvas.focus();
    }
    function partyOver() {
        sent = '';
        pe.setOthers([]);
        if (pe.online.visiting) {
            pe.online.visiting = false;
            show(current(), true);
        }
    }
    function makeSession() {
        mp = window.DKMP.game({
            app: SAVE,
            shareUrl: location.origin + location.pathname,
            server: { on: 'auto', url: 'https://party.digitsandkineto.com' },
            name: function () { return S && S.player ? S.player.name : 'Player'; },
            state: function () { return pe.me(); },
            on: function (ev, d) {
                if (ev === 'connected') { sent = ''; if (mp.isHost()) shareGame(true); note(mp.isHost() ? 'Your party is open.' : 'Joined.'); }
                else if (ev === 'disconnected') { partyOver(); note(d.reason || 'Left the party.'); }
                else if (ev === 'screen' && d.name === 'game' && !mp.isHost()) visit(d.data);
                else if (ev === 'players') renderParty();
                else if (ev === 'left') { pe.say(d.name + ' left'); }
                else if (ev === 'joined') { pe.say(d.name + ' joined'); }
                else if (ev === 'toast') { note(String(d)); pe.say(String(d).slice(0, 60)); }
                else if (ev === 'join') note(d.status === 'refused' ? d.error || 'They didn’t let you in.' : d.status === 'connected' ? '' : 'Joining…');
                else if (ev === 'shareLink') openDrawer('party', d.party);
                else if (ev === 'invite') note(cleanText(d.from, 16) + ' invited you to a party. Open Play together to join it.');
            }
        });
    }
    var linked = '';
    function refreshParties() {
        mp.parties().then(function (list) { found = list || []; renderParty(); }, function (e) { note(e.message); });
    }
    function renderParty() {
        if (drawerName !== 'party') return;
        if (document.activeElement && drawer.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
        drawer.textContent = '';
        drawer.appendChild(el('h2', { text: 'Play together' }));
        if (partyNote) drawer.appendChild(el('p', { text: partyNote }));
        if (!S || !S.player) {
            drawer.appendChild(el('p', { text: 'Log in with your D&K account to play online.' }));
            drawer.appendChild(button('Log in', logIn, 'go'));
            return;
        }
        if (!mp.rulesOk()) {
            drawer.appendChild(el('p', { 'class': 'rules', text: 'Before you play online:\n- No rude or hurtful names, levels or signs.\n- Never put personal info (real name, age, school, address, phone, email) in a sign or a party name.\n- No links.\n- Moderators can remove or ban players who break the rules.\nUnder 13? Ask a parent first.' }));
            drawer.appendChild(el('p', {}, [el('a', { href: '../terms/', target: '_blank', rel: 'noopener', text: 'Terms & Rules' })]));
            drawer.appendChild(button('I agree', function () { mp.agreeRules(); renderParty(); refreshParties(); }, 'go'));
            return;
        }
        if (mp.active()) {
            drawer.appendChild(el('p', { text: mp.isHost() ? 'Everyone plays your game. Jump on each other’s heads!' : 'You’re playing the host’s game. Jump on each other’s heads!' }));
            mp.players().forEach(function (pl) {
                drawer.appendChild(el('div', { 'class': 'row' }, [
                    el('span', { 'class': 'grow', text: pl.name + (pl.me ? ' (you)' : '') + (pl.host ? ', host' : '') }),
                    mp.isHost() && !pl.me ? button('Remove', function () { mp.kick(pl.id); }, 'quiet') : null
                ]));
            });
            var link = mp.shareLink();
            if (link) {
                var box = el('input', { 'class': 'grow', readonly: '', 'aria-label': 'Invite link' });
                box.value = link;
                box.addEventListener('focus', function () { box.select(); });
                drawer.appendChild(el('div', { 'class': 'row' }, [box]));
            }
            drawer.appendChild(button('Leave party', function () { mp.leave(); }));
            return;
        }
        var priv = el('input', { type: 'checkbox', id: 'priv' });
        var pass = el('input', { 'class': 'grow', maxlength: '24', placeholder: 'Passcode, if private', 'aria-label': 'Passcode', autocomplete: 'off' });
        drawer.appendChild(el('div', { 'class': 'row' }, [priv, el('label', { 'for': 'priv', text: 'Private' }), pass]));
        drawer.appendChild(button('Host a party with this game', function () {
            if (priv.checked && !pass.value) { note('A private party needs a passcode.'); return; }
            capture();
            note('Making your party…');
            mp.host({ name: S.player.name + '’s platformer', priv: priv.checked, pass: pass.value, max: 8 });
        }, 'go'));
        drawer.appendChild(el('h2', { text: 'Join one' }));
        var list = linked ? found.filter(function (p) { return p.id === linked; }) : found;
        if (!list.length) drawer.appendChild(el('p', { text: 'No parties right now.' }));
        list.forEach(function (p) {
            var code = p.priv ? el('input', { maxlength: '24', size: '9', placeholder: 'Passcode', 'aria-label': 'Passcode' }) : null;
            drawer.appendChild(el('div', { 'class': 'row' }, [
                el('span', { 'class': 'grow', text: cleanText(p.name, 24) + ' (' + num(p.n, 0, 99) + '/' + num(p.max, 0, 99) + ')' }),
                code,
                button('Join', function () { capture(); note('Joining…'); mp.join(p, code ? code.value : ''); }, 'go')
            ]));
        });
        drawer.appendChild(button('Refresh the list', function () { linked = ''; refreshParties(); }, 'quiet'));
    }

    // ------------------------------------------------ the page
    function logIn() {
        if (S) S.openNameBox({ onDone: accountChanged });
    }
    function openDrawer(name, party) {
        if (!pe || !pe.ready()) return;
        if (drawerName === name && !party) { drawer.hidden = true; drawerName = ''; canvas.focus(); return; }
        drawerName = name;
        linked = party || '';
        drawer.hidden = false;
        drawer.textContent = '';
        if (name === 'games') { capture(); doomed = ''; renderGames(); }
        else {
            if (!window.DKMP) { drawer.appendChild(el('p', { text: 'Multiplayer didn’t load. Reload the page to try again.' })); return; }
            if (!mp) makeSession();
            partyNote = '';
            renderParty();
            if (S && S.player && mp.rulesOk() && !mp.active()) refreshParties();
        }
    }
    function size() {
        if (P) P.size(Math.max(200, window.innerWidth), Math.max(200, window.innerHeight - 44));
    }
    function begin() {
        starter = cleanGame(pe.exportGame());
        openShelf();
        // your saved game, waiting behind the title screen
        var cur = current();
        pe.importGame(cur.game, true);
        lastJson = JSON.stringify(pe.exportGame());
        pe.online.frame = sendPositions;
        setInterval(function () { capture(); shareGame(false); }, 1500);
        window.addEventListener('pagehide', capture);
        if (S) S.on(accountChanged);
        accountChanged();
        startCloud();
        if (/[?&]party=/.test(location.search)) openDrawer('party', (/[?&]party=([\w-]{1,32})/.exec(location.search) || [])[1]);
    }

    if (!window.Processing || !window.DKPlatformer) {
        status('The game didn’t load. Reload the page to try again.');
        return;
    }
    var sketch = new window.Processing.Sketch(function (p) {
        P = p;
        p.size(Math.max(200, window.innerWidth), Math.max(200, window.innerHeight - 44));
        p.frameRate(60);
        // what Khan Academy does differently from plain Processing.js
        var R = Math.PI / 180, rot = p.rotate, arc = p.arc;
        p.rotate = function (a) { rot(a * R); };
        p.arc = function (x, y, w, h, a, b) { arc(x, y, w, h, a * R, b * R); };
        Object.defineProperty(p, 'mouseIsPressed', { get: function () { return p.__mousePressed; } });
        p.println = function (t) { console.log(t); };
        p._clearLogs = function () {};
        window.DKPlatformer(p);
    });
    sketch.options.isTransparent = true;
    new window.Processing(canvas, sketch);
    pe = P.pe;
    // Khan Academy passes Backspace on; Processing.js 1.4.8 drops it
    canvas.addEventListener('keydown', function (e) { if (e.key === 'Backspace') { e.preventDefault(); P.keyCode = 8; P.keyPressed(); } });
    canvas.addEventListener('mousedown', function () { canvas.focus(); if (!drawer.hidden) { drawer.hidden = true; drawerName = ''; } });
    window.addEventListener('resize', size);
    document.getElementById('gamesBtn').addEventListener('click', function () { openDrawer('games'); });
    document.getElementById('partyBtn').addEventListener('click', function () { openDrawer('party'); });
    document.getElementById('accountBtn').addEventListener('click', function () {
        if (S && S.player) window.open('../account/', '_blank', 'noopener'); else logIn();
    });
    canvas.focus();
    var waiting = setInterval(function () {
        if (!pe.ready()) return;
        clearInterval(waiting);
        begin();
    }, 100);
})();
