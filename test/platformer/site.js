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
    // everyone in a party gets their own colour, the same on every screen
    function slotColor(pl) { return pe.colors[pl.color % pe.colors.length]; }
    var ownColor = '', seenAt = {};
    function paintSelf() {
        if (!mp || !mp.active()) return;
        var me = mp.players().filter(function (p) { return p.me; })[0];
        if (!me) return;
        if (!ownColor) ownColor = pe.color();
        pe.setColor(slotColor(me));
    }
    function sendPositions() {
        if (!mp || !mp.active()) return;
        var list = [];
        mp.players().forEach(function (pl) {
            if (pl.me) return;
            var s = mp.position(pl.id);
            if (!s) return;
            var o = cleanPlayer(pl.id, pl.name, s);
            o.c = slotColor(pl);
            seenAt[pl.id] = o;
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
        closeParty();
    }
    function partyOver() {
        sent = '';
        if (ownColor) { pe.setColor(ownColor); ownColor = ''; }
        seenAt = {};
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
                if (ev === 'connected') { sent = ''; seenAt = {}; if (mp.isHost()) shareGame(true); paintSelf(); note(''); status(mp.isHost() ? 'Your party is open.' : 'Joined.'); if (mp.isHost()) openParty(); else closeParty(); }
                else if (ev === 'disconnected') { partyOver(); note(d.reason || 'Left the party.'); }
                else if (ev === 'screen' && d.name === 'game' && !mp.isHost()) visit(d.data);
                else if (ev === 'players') { paintSelf(); renderParty(); }
                else if (ev === 'left') { pe.say(d.name + ' left'); }
                else if (ev === 'joined') { pe.say(d.name + ' joined'); }
                else if (ev === 'toast') { note(String(d)); pe.say(String(d).slice(0, 60)); }
                else if (ev === 'join') note(d.status === 'refused' ? d.error || 'They didn’t let you in.' : d.status === 'connected' ? '' : 'Joining…');
                else if (ev === 'shareLink') openParty(d.party);
                else if (ev === 'invite') note(cleanText(d.from, 16) + ' invited you to a party. Open Play together to join it.');
            }
        });
    }
    var linked = '', listing = false, listed = false, wantPass = false, passText = '', listKey = '';
    var panel = document.getElementById('party');
    var dock = document.getElementById('dock');
    function partyOpen() { return !panel.hidden; }
    function refreshParties() {
        if (listing || !mp || mp.active() || !S || !S.player || !mp.rulesOk()) return;
        listing = true;
        mp.parties().then(function (list) {
            listing = false;
            found = list || [];
            var key = JSON.stringify(found.map(function (p) { return [p.id, p.n, p.max, p.name, p.priv]; }));
            // (only redrawn when something changed, so typing is left alone)
            if (key !== listKey || !listed) { listKey = key; listed = true; renderParty(); }
        }, function (e) { listing = false; note(e.message); });
    }
    function swatch(color) {
        var n = el('i', { 'class': 'swatch' });
        n.style.background = pe.rgb(color);
        return n;
    }
    function where(pl) {
        if (pl.me) return 'you';
        var s = seenAt[pl.id];
        if (!s || !s.on) return 'away';
        return s.at === pe.me().at ? '' : 'level ' + (s.at + 1);
    }
    function copyLink(btn) {
        var link = mp.shareLink();
        if (!link) return;
        var done = function () { btn.textContent = 'Link copied'; };
        var manual = function () { note('Copy this link: ' + link); openParty(); };
        if (navigator.clipboard) navigator.clipboard.writeText(link).then(done, manual);
        else manual();
    }
    var dockKey = '';
    function renderDock() {
        var on = !!(mp && mp.active());
        dock.hidden = !on;
        if (!on) { dockKey = ''; return; }
        var players = mp.players();
        var key = JSON.stringify(players.map(function (p) { return [p.id, p.name, p.color, where(p)]; })) + mp.shareLink();
        if (key === dockKey) return;
        dockKey = key;
        dock.textContent = '';
        players.forEach(function (pl) {
            var w = where(pl);
            dock.appendChild(el('span', { 'class': 'chip' + (w === 'away' ? ' away' : '') }, [
                swatch(slotColor(pl)), el('span', { text: cleanText(pl.name, 16) + (w ? ' · ' + w : '') })
            ]));
        });
        if (mp.shareLink()) {
            var b = button('Invite', function () { copyLink(b); canvas.focus(); }, 'go');
            dock.appendChild(b);
        }
    }
    function renderParty() {
        renderDock();
        if (!partyOpen()) return;
        var typing = document.activeElement && panel.contains(document.activeElement) && document.activeElement.type === 'password';
        var box = panel.firstChild;
        box.textContent = '';
        box.appendChild(el('div', { 'class': 'top' }, [
            el('h2', { text: mp && mp.active() ? 'Your party' : 'Play together' }),
            el('span', { 'class': 'beta', text: 'BETA' }),
            button('✕', closeParty, 'quiet')
        ]));
        if (partyNote) box.appendChild(el('p', { 'class': 'note', text: partyNote }));
        if (!S || !S.player) {
            box.appendChild(el('p', { text: 'Log in with your D&K account to play online.' }));
            box.appendChild(button('Log in', logIn, 'go big'));
            return;
        }
        if (!mp.rulesOk()) {
            box.appendChild(el('p', { 'class': 'rules', text: 'Before you play online:\n- No rude or hurtful names, levels or signs.\n- Never put personal info (real name, age, school, address, phone, email) in a sign or a party name.\n- No links.\n- Moderators can remove or ban players who break the rules.\nUnder 13? Ask a parent first.' }));
            box.appendChild(el('p', {}, [el('a', { href: '../terms/', target: '_blank', rel: 'noopener', text: 'Terms & Rules' })]));
            box.appendChild(button('I agree', function () { mp.agreeRules(); renderParty(); refreshParties(); }, 'go big'));
            return;
        }
        if (mp.active()) {
            box.appendChild(el('p', { text: (mp.isHost() ? 'Everyone plays your game.' : 'You’re playing the host’s game.') + ' Jump on each other’s heads!' }));
            mp.players().forEach(function (pl) {
                box.appendChild(el('div', { 'class': 'row' }, [
                    swatch(slotColor(pl)),
                    el('span', { 'class': 'grow', text: cleanText(pl.name, 16) + (pl.me ? ' (you)' : '') + (pl.host ? ' · host' : '') }),
                    mp.isHost() && !pl.me ? button('Remove', function () { mp.kick(pl.id); }, 'quiet') : null
                ]));
            });
            if (mp.shareLink()) {
                var copy = button('Copy invite link', function () { copyLink(copy); }, 'go big');
                box.appendChild(copy);
            }
            box.appendChild(el('div', { 'class': 'row two' }, [button('Keep playing', closeParty), button('Leave party', function () { mp.leave(); }, 'quiet')]));
            return;
        }
        var pass = el('input', { type: 'password', maxlength: '24', placeholder: 'Choose a passcode', 'aria-label': 'Passcode', autocomplete: 'off' });
        pass.value = passText;
        pass.addEventListener('input', function () { passText = pass.value; });
        box.appendChild(el('div', { 'class': 'row two' }, [
            button('Anyone can join', function () { wantPass = false; renderParty(); }, wantPass ? 'quiet' : 'picked'),
            button('Passcode only', function () { wantPass = true; renderParty(); }, wantPass ? 'picked' : 'quiet')
        ]));
        if (wantPass) box.appendChild(pass);
        box.appendChild(button('Start a party', function () {
            if (wantPass && !passText) { note('Choose a passcode first.'); return; }
            capture();
            note('Making your party…');
            mp.host({ name: S.player.name + '’s platformer', priv: wantPass, pass: wantPass ? passText : '', max: 8 });
        }, 'go big'));
        box.appendChild(el('h3', { text: 'Or join one' }));
        var list = linked ? found.filter(function (p) { return p.id === linked; }) : found;
        if (!list.length) box.appendChild(el('p', { text: !listed ? 'Looking for parties…' : linked ? 'That party has closed.' : 'No parties yet. Start one and send your friend the link.' }));
        list.forEach(function (p) {
            var code = p.priv ? el('input', { type: 'password', maxlength: '24', size: '9', placeholder: 'Passcode', 'aria-label': 'Passcode', autocomplete: 'off' }) : null;
            box.appendChild(el('div', { 'class': 'row party' }, [
                el('span', { 'class': 'grow', text: cleanText(p.name, 24) }),
                el('span', { 'class': 'count', text: num(p.n, 0, 99) + '/' + num(p.max, 0, 99) }),
                code,
                button('Join', function () { capture(); note('Joining…'); mp.join(p, code ? code.value : ''); }, 'go')
            ]));
        });
        if (linked) box.appendChild(button('Show all parties', function () { linked = ''; renderParty(); }, 'quiet'));
        if (typing && wantPass) pass.focus();
    }
    function openParty(party) {
        if (!pe || !pe.ready()) return;
        drawer.hidden = true;
        drawerName = '';
        if (typeof party === 'string') linked = party;
        panel.hidden = false;
        if (!window.DKMP) {
            panel.firstChild.textContent = 'Multiplayer didn’t load. Reload the page to try again.';
            return;
        }
        if (!mp) makeSession();
        renderParty();
        refreshParties();
    }
    function closeParty() {
        panel.hidden = true;
        partyNote = '';
        canvas.focus();
    }

    // ------------------------------------------------ the page
    function logIn() {
        if (S) S.openNameBox({ onDone: accountChanged });
    }
    function openGames() {
        if (!pe || !pe.ready()) return;
        if (!drawer.hidden) { drawer.hidden = true; drawerName = ''; canvas.focus(); return; }
        panel.hidden = true;
        drawerName = 'games';
        drawer.hidden = false;
        capture();
        doomed = '';
        renderGames();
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
        setInterval(function () { capture(); shareGame(false); renderDock(); }, 1500);
        setInterval(function () { if (partyOpen()) refreshParties(); }, 4000);
        window.addEventListener('pagehide', capture);
        if (S) S.on(accountChanged);
        accountChanged();
        startCloud();
        if (/[?&]party=/.test(location.search)) openParty((/[?&]party=([\w-]{1,32})/.exec(location.search) || [])[1]);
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
    // clicking outside the party panel, or Escape, closes it
    panel.addEventListener('mousedown', function (e) { if (e.target === panel) closeParty(); });
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeParty(); });
    window.addEventListener('resize', size);
    document.getElementById('gamesBtn').addEventListener('click', openGames);
    document.getElementById('partyBtn').addEventListener('click', function () { openParty(); });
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
