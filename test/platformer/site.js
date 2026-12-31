/* The website around the Platformer Engine: Build and Play, games saved to D&K accounts,
   shared games, parties with DASH's game modes, chat, admin tools and touch buttons.
   Rules for this file: nothing from another player, a shared game or a save is used before
   cleanGame (or cleanPlayer) has checked it, and none of it is ever put on the page as HTML. */
(function () {
    'use strict';
    var SAVE = 'dkpe';                 // this game's name on the accounts server
    var cameByInvite = /[?&]invite=/.test(location.search);
    var OFF = '345678';                 // letters that only exist while playing
    var LIMITS = { levels: 30, rows: 200, cols: 300, cells: 12000, total: 40000, moving: 200, signs: 60, signText: 160, save: 64000, games: 12, chat: 120 };
    var MODES = [
        { id: 'together', name: 'Together', blurb: 'One team in one level: shared deaths, coins, keys and checkpoints, and everyone waits at each finish.', min: 1 },
        { id: 'race', name: 'Race', blurb: 'Everyone for themselves. First to finish the game wins.', min: 2 },
        { id: 'relay', name: 'Relay', blurb: 'Teams of two, one runner each. At a checkpoint or a death, your teammate takes over.', min: 3 },
        { id: 'freeze', name: 'Freeze', blurb: 'A race with red light, green light. Move on red and you go back.', min: 2 },
        { id: 'build', name: 'Build together', blurb: 'Everyone edits one of your games. It saves to your games as you go.', min: 1 }
    ];
    var ADMIN = [['fly', 'Fly', '1'], ['noclip', 'Noclip', '2'], ['freecam', 'Freecam', '3'], ['invincible', 'Invincible', '4'], ['airJump', 'Air jump', '5'],
        ['invert', 'Flip gravity', '6'], ['strike', 'Orbital strike', '7'], ['teleport', 'Click to teleport', '8'], ['slowmo', 'Slow motion', '9'], ['rainbow', 'Rainbow trail', '0']];

    function byId(id) { return document.getElementById(id); }
    var canvas = byId('game'), statusEl = byId('status'), menu = byId('menu'), dock = byId('dock'), chatBox = byId('chat'),
        lights = byId('lights'), banner = byId('banner'), touch = byId('touch');
    var pe = null, P = null, mp = null;
    var S = window.DKScores || null;

    var store = {
        get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set: function (k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
    };
    var statusTimer = 0;
    function status(t) {                 // a note that shows for a moment
        statusEl.textContent = t;
        statusEl.classList.add('show');
        clearTimeout(statusTimer);
        statusTimer = setTimeout(function () { statusEl.classList.remove('show'); }, 4000);
    }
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
    function int(v, lo, hi) { return Math.floor(num(v, lo, hi)); }
    function cleanText(t, n) { return String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g, '').slice(0, n); }
    function rude(t) { return window.DKMP && window.DKMP.filter ? window.DKMP.filter.clean(t) : t; }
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
                    if (t === 'y') t = 'q';                       // the old second pressure plate
                    if (t === 'e') t = 'E';                       // the old shell enemy
                    if (pe.blocks.indexOf(t) < 0 || t === '?' || OFF.indexOf(t) >= 0) t = '-';
                    // (a level full of moving things would freeze the game)
                    if ('EFHNaXPvcZ&%9mWM{*];[,'.indexOf(t) >= 0 && ++moving > LIMITS.moving) t = '-';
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
            var lv = int(s.level, 0, map.length - 1);
            // a sign stays inside (or right next to) its level
            signs.push({ level: lv, sx: Math.round(num(s.sx, 0, sizes[lv].w)), sy: Math.round(num(s.sy, 0, sizes[lv].h)), sText: cleanText(s.sText, LIMITS.signText) });
        });
        var bgs = map.map(function (_, j) {
            var b = Array.isArray(g.bgs) ? g.bgs[j] : '';
            return pe.themes.indexOf(b) >= 0 ? b : pe.themes[0];
        });
        return { map: map, signs: signs, bgs: bgs };
    }
    // Signs are checked one by one, then together in reading order (across, then down), so a
    // word can't be spelled out over several of them. signs: [{level, c, r, text}]
    function checkSigns(signs) {
        var out = signs.map(function (s) {
            var t = rude(s.text);
            return { text: t, flagged: t !== s.text || /##/.test(s.text) };
        });
        function together(list, gap) {
            var joined = list.map(function (i) { return signs[i].text.trim(); }).join(gap), clean = rude(joined), at = 0;
            if (clean === joined) return;
            list.forEach(function (i) {
                var n = signs[i].text.trim().length, part = clean.slice(at, at + n);
                // (if the lengths changed there's no telling which sign it was: hide them all)
                if (clean.length !== joined.length || part !== signs[i].text.trim()) {
                    out[i] = { text: clean.length === joined.length ? part : '###', flagged: true };
                }
                at += n + gap.length;
            });
        }
        ['r', 'c'].forEach(function (first) {
            var levels = {};
            signs.forEach(function (s, i) { (levels[s.level] = levels[s.level] || []).push(i); });
            Object.keys(levels).forEach(function (lv) {
                var order = levels[lv].slice().sort(function (a, b) {
                    var x = signs[a], y = signs[b];
                    return first === 'r' ? x.r - y.r || x.c - y.c : x.c - y.c || x.r - y.r;
                });
                if (order.length < 2) return;
                together(order, ' ');
                // signs holding a letter or two each are read as one word
                var run = [];
                order.concat(-1).forEach(function (i) {
                    if (i >= 0 && signs[i].text.trim().length <= 3) { run.push(i); return; }
                    if (run.length > 1) together(run, '');
                    run = [];
                });
            });
        });
        return out;
    }
    function signList(signs) {
        return signs.map(function (s) { return { level: s.level, c: Math.round(s.sx / pe.tile), r: Math.round(s.sy / pe.tile), text: s.sText }; });
    }
    var signSeen = '', signMarks = [];
    function signCheck(sign) {
        var list = pe.signs(), key = JSON.stringify(list);
        if (key !== signSeen) { signSeen = key; signMarks = checkSigns(list); }
        var c = Math.round(sign.sx / pe.tile), r = Math.round(sign.sy / pe.tile);
        for (var i = 0; i < list.length; i++) {
            if (list[i].level === sign.level && list[i].c === c && list[i].r === r) return signMarks[i];
        }
        return { text: rude(sign.sText), flagged: false };
    }
    // Words drawn with blocks: looks for letters 3 squares wide and 5 tall, and checks what
    // they spell. (A best try: reports and staff are still what catches the rest.)
    var FONT = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
        F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
        K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
        P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
        U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111' };
    var SHAPES = { '111101101101111': 'O', '011100100100011': 'C', '111100100100111': 'C', '111100111001111': 'S', '111101111101101': 'A',
        '101101101101011': 'U', '111100101101111': 'G', '110101111101110': 'B', '111101110101101': 'R', '111101111100100': 'P',
        '101111111111101': 'M', '111101101101101': 'N' };
    Object.keys(FONT).forEach(function (k) { SHAPES[FONT[k]] = k; });
    function blockWords(rows) {
        var wide = 0, kinds = { '*': 1 }, found = false;
        rows.forEach(function (row) {
            wide = Math.max(wide, row.length);
            for (var i = 0; i < row.length; i++) if (row[i] !== '-') kinds[row[i]] = 1;
        });
        Object.keys(kinds).forEach(function (kind) {
            var on = function (c, r) { var t = (rows[r] || '')[c] || '-'; return kind === '*' ? t !== '-' : t === kind; };
            var used = [], r, c;
            function letterAt(c, r) {
                var bits = '', y, x;
                for (y = 0; y < 5; y++) for (x = 0; x < 3; x++) bits += on(c + x, r + y) ? '1' : '0';
                return SHAPES[bits] || '';
            }
            for (r = 0; !found && r + 5 <= rows.length; r++) {
                for (c = 0; c + 3 <= wide; c++) {
                    if (used[r + ',' + c]) continue;
                    var word = '', x = c, ch = letterAt(x, r);
                    while (ch) {
                        word += ch;
                        used[r + ',' + x] = true;
                        ch = letterAt(x + 4, r);                       // one square apart
                        if (ch) x += 4; else { ch = letterAt(x + 5, r); if (ch) x += 5; }
                    }
                    if (word.length >= 3 && rude(word) !== word) { found = true; return; }
                }
            }
        });
        return found;
    }
    // Why a game can't be shared, or ''
    function unshareable(g) {
        if (rude(g.name) !== g.name) return 'Change the game’s name first: it has words that aren’t allowed.';
        if (checkSigns(signList(g.game.signs)).some(function (s) { return s.flagged; })) return 'Some signs have words that aren’t allowed (they’re tagged NSFW when you read them). Change them first.';
        if (g.game.map.some(blockWords)) return 'It looks like blocks spell out words that aren’t allowed. Change them first.';
        return '';
    }
    function stamp(game) {             // the same game always gives the same short code
        var s = JSON.stringify(cleanGame(game)), h = 2166136261, i;
        for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
        return (h >>> 0).toString(36) + '.' + s.length.toString(36);
    }
    // someone else's game: bad words in its signs show as ###, like everywhere on the site
    function cleanTheirs(g) {
        var game = cleanGame(g);
        if (game) {
            var marks = checkSigns(signList(game.signs));
            // (the ## stays, so the sign keeps its NSFW tag)
            game.signs.forEach(function (s, i) { s.sText = marks[i].flagged ? (/##/.test(marks[i].text) ? marks[i].text : '###') : marks[i].text; });
        }
        return game;
    }
    function cleanPlayer(id, name, s) {
        return { id: id, name: cleanText(name, 16), on: s.on === 1, at: int(s.at, 0, LIMITS.levels),
            x: num(s.x, -500, 20000), y: num(s.y, -500, 20000), vx: num(s.vx, -15, 15), vy: num(s.vy, -15, 15), m: num(s.m, 0, 1) };
    }

    // ------------------------------------------------ your games
    var shelf = { v: 1, cur: '', games: [] }, owner = '', lastJson = '', sync = null, cloud = 'no';
    var starter = null;                // the game that's built in
    var editing = false;               // building your current game (saved as you go)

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
            if (game) out.games.push({ id: x.id, at: at, name: cleanText(x.name, 40) || 'My game', game: game, pub: x.pub ? 1 : 0, beat: cleanText(x.beat, 24), base: cleanText(x.base, 24) });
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
        var map = {};
        shelf.games.concat(theirs.games).forEach(function (g) {
            if (!map[g.id] || g.at > map[g.id].at) map[g.id] = g;
        });
        var all = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.at - a.at; });
        var gone = all.filter(function (g) { return g.del; }).slice(0, 30);
        var live = all.filter(function (g) { return !g.del; });
        // (the untouched starter game, at: 1, makes way for real ones)
        if (live.some(function (g) { return g.at > 1; })) live = live.filter(function (g) { return g.at > 1; });
        shelf.games = live.concat(gone);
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
        if (!editing || !pe || !pe.ready()) return;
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
    function addGame(name, game) {
        if (alive().length >= LIMITS.games) { flash('You have ' + LIMITS.games + ' games. Delete one first.'); return null; }
        var e = { id: newId(), at: Date.now(), name: name, game: cleanGame(game), pub: 0 };
        shelf.games.unshift(e);
        keep();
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
        if (!alive().length) shelf.games.unshift({ id: newId(), at: 1, name: 'My first game', game: starter, pub: 0 });
        if (!current()) shelf.cur = alive()[0].id;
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
                    if (editing && !coop && current() && current().at !== before) load(current().game, false);
                    if (view === 'build') show('build');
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
        byId('accountBtn').textContent = name || 'Log in';
        if (!pe || !pe.ready() || name === owner) return;
        if (mp && mp.active()) mp.leave();
        // (the sync object watches the account itself once made: a fresh page keeps it simple)
        if (cloud === 'yes') { location.reload(); return; }
        sync = null;
        editing = false;
        openShelf();
        startCloud();
        show('home');
    }

    // ------------------------------------------------ sound and music (DASH Parkour's, all synthesized)
    var DA = window.DashAudio || null, coinNote = 0;
    // game event -> effect
    var SOUNDS = { jump: 'jump', airjump: 'launcher', super: 'launcher', land: 'land', boing: 'trampoline', death: 'death', respawn: 'respawn',
        win: 'levelComplete', exit: 'levelExit', checkpoint: 'checkpoint', coin: 'touchpoint', pickup: 'equip', switch: 'toggle', teleport: 'teleportIn',
        whoosh: 'skinWhoosh', launch: 'launcher', door: 'thornBreak', shoot: 'bossShoot', stomp: 'bulletPop', bosshit: 'bossHit', crack: 'skinTick',
        crumble: 'icicleShatter', cannon: 'bombThrow', pop: 'skinPop', fuse: 'bombThrow', boom: 'bombExplode', place: 'skinTick', erase: 'skinPop', ui: 'click' };
    var SONG_OF = { classic: 'area1', forest: 'area1', sunset: 'area2', snow: 'area2', volcano: 'area3', cavern: 'areaX', night: 'ech0' };
    function play(name, opt) { if (DA && SOUNDS[name]) DA.sfx(SOUNDS[name], 1, opt); }
    function ping(name) { if (DA) DA.sfx(name); }     // (party sounds)
    var counted = '';
    function startSound() {          // once the game is there
        if (!DA) return;
        try {
            var saved = JSON.parse(localStorage.getItem('pe-volume') || 'null');
            if (saved) DA.setVolume(int(saved.music, 0, 100) / 100, int(saved.sfx, 0, 100) / 100);
        } catch (e) { /* no storage: the usual volume */ }
        pe.online.sound = function (name) { play(name, name === 'coin' ? { n: coinNote++ } : undefined); };
        pe.online.volume = DA.vol;
        pe.online.setVolume = function (music, sfx) {
            DA.setVolume(music, sfx);
            try { localStorage.setItem('pe-volume', JSON.stringify({ music: Math.round(music * 100), sfx: Math.round(sfx * 100) })); } catch (e) { /* ignore */ }
        };
        // a soft tick for the buttons of the page
        document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('button, a')) DA.sfx('click'); }, true);
        setInterval(function () {
            if (!pe.soundState) return;
            var s = pe.soundState(), inMenu = document.body.classList.contains('athome') || (!menu.hidden && view === 'multi' && !(mp && mp.active()));
            DA.pause(view === 'pause' && !menu.hidden);
            DA.music(inMenu || s.won ? 'title' : s.editing ? 'shop' : s.boss ? 'guard1' : SONG_OF[s.theme] || 'area1');
        }, 300);
    }

    // ------------------------------------------------ putting a game on screen
    function load(game, play) {
        pe.importGame(game, play);
        lastJson = JSON.stringify(pe.exportGame());
    }
    function quiet() {                 // back to a normal game: no admin tools, no party tricks
        var o = pe.online;
        trial = null;
        playing = null;
        reporting = '';
        o.visiting = o.live = o.paused = o.still = o.worldStop = o.quick = o.passThrough = false;
        pe.share(null);
        o.follow = null;
        o.coop = null;
        coop = null;
        pe.noCheats();
        pe.release();
    }
    function build(entry) {
        quiet();
        shelf.cur = entry.id;
        editing = true;
        load(entry.game, false);
        keep();
        close();
    }
    function solo(game) {
        quiet();
        editing = false;
        pe.online.visiting = true;     // playing: no editing
        pe.color(0);
        load(game, true);
        pe.begin();
        close();
    }

    // the tutorial is yours to poke at: the editor works, and nothing is saved
    function tutorial() {
        quiet();
        editing = false;
        pe.color(0);
        load(pe.demo(), true);
        pe.begin();
        close();
    }

    // ------------------------------------------------ menus
    var view = '', doomed = '', flashText = '', shared = null, sharedNote = '', tab = 'mine';
    function flash(t) { flashText = t || ''; if (view) show(view); else if (t) pe.say(t.slice(0, 60)); }
    var leavingSide = 0, drawn = '';
    var invites = [], here = null;     // party invites waiting, and how many are online
    // the same two triangles the game uses between its own screens
    var sweep = byId('wipe'), sweepTimer = 0;
    function wipe() {
        sweep.hidden = true;
        void sweep.offsetWidth;          // (so the animation starts over)
        sweep.hidden = false;
        clearTimeout(sweepTimer);
        sweepTimer = setTimeout(function () { sweep.hidden = true; }, 500);
    }
    function close() {
        if (view && view !== 'pause') wipe();
        document.body.classList.remove('athome', 'inmenu');
        if (pe) pe.home(null);
        var wasSide = view === 'pause';
        view = '';
        flashText = '';
        clearTimeout(leavingSide);
        if (wasSide) {                 // the pause menu slides back out
            menu.classList.add('out');
            leavingSide = setTimeout(function () { if (!view) menu.hidden = true; }, 180);
        } else menu.hidden = true;
        pe.online.paused = false;
        if (!(mp && mp.active() && round && Date.now() < round.go)) pe.online.still = false;
        canvas.focus();
        layoutTouch();
    }
    // headings are built from the same blocks as the game's title
    function heading(title) {
        var h = el('h2', { 'aria-label': title }), art = pe.lettering(title), NS = 'http://www.w3.org/2000/svg';
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 ' + (art.w + 0.5) + ' ' + (art.h + 0.5));
        svg.setAttribute('aria-hidden', 'true');
        [['shade', 'translate(0.45 0.45)'], ['face', '']].forEach(function (layer) {
            var path = document.createElementNS(NS, 'path');
            path.setAttribute('class', layer[0]);
            path.setAttribute('transform', layer[1]);
            path.setAttribute('d', art.d);
            svg.appendChild(path);
        });
        h.appendChild(svg);
        return h;
    }
    function card(title, back, kids, wide) {
        var box = el('div', { 'class': 'card' + (wide ? ' wide' : '') }, [
            el('div', { 'class': 'top' }, [
                back ? button('←', back, 'quiet') : null,
                heading(title),
                el('span', { 'class': 'beta', text: 'BETA' })
            ])
        ]);
        if (flashText) box.appendChild(el('p', { 'class': 'note', text: flashText }));
        kids.forEach(function (k) { if (k) box.appendChild(k); });
        menu.textContent = '';
        if (title === 'Multiplayer') menu.appendChild(el('div', { 'class': 'shelf' }, [bigTitle(), tabs('multi'), box]));
        else menu.appendChild(box);
    }
    function show(name) {
        var typing = document.activeElement && menu.contains(document.activeElement) && document.activeElement.tagName === 'INPUT';
        if (typing && name === view && name !== 'pause') return;     // don't pull a box away mid-word
        if (name === 'home') name = 'solo';                          // (the library is the front page)
        if (name !== view) { flashText = ''; doomed = ''; }
        if (name !== view && name !== 'pause' && view !== 'pause') wipe();
        view = name;
        clearTimeout(leavingSide);
        menu.classList.remove('out');
        menu.classList.toggle('still', name === drawn && !menu.hidden);
        drawn = name;
        menu.classList.toggle('side', name === 'pause');
        menu.hidden = false;
        // the menus sit on the game's own scenery, unless there is a game going on behind them
        var scenery = name !== 'pause' && !(mp && mp.active() && round);
        pe.home(scenery ? { backdrop: true, go: function () {} } : null);
        // (Back and the account button belong to the library)
        var front = name === 'solo' || name === 'build';
        document.body.classList.toggle('athome', front);
        document.body.classList.toggle('inmenu', name !== 'pause' || !!name);
        menu.classList.toggle('scenery', scenery);
        menu.classList.toggle('front', front || (name === 'multi' && !(mp && mp.active())));
        menu.setAttribute('data-kind', name === 'solo' ? 'play' : name === 'build' ? name : name === 'pause' ? 'pause' : 'multi');
        if (!(mp && mp.active())) pe.online.paused = true;
        else pe.online.still = true;
        pe.release();
        layoutTouch();
        VIEWS[name]();
    }
    // ---- little pictures of levels, drawn from their blocks
    var SKIES = { classic: ['#0a1046', '#3470ec', '#080a22', '#6eaaff'], sunset: ['#5c186e', '#ff9254', '#28082e', '#ffaa5a'], forest: ['#0a5464', '#96e0a0', '#062224', '#82dc64'],
        night: ['#080820', '#3a3082', '#060614', '#968cfa'], cavern: ['#042230', '#0a787e', '#02121a', '#28dcbe'], snow: ['#4a8cdc', '#d6eefc', '#1a3468', '#ffffff'], volcano: ['#2c081a', '#de4a1e', '#18040c', '#ff7828'] };
    var BLOCK_INK = { b: '#54586c', g: '#babecc', i: '#96dafa', z: '#46c85a', n: '#f4b41e', B: '#be5240', X: '#b0703e', o: '#b0703e', K: '#f4b81e', D: '#00968c', '1': '#d62c36', '2': '#2460e2',
        '3': '#d62c36', '4': '#2460e2', x: '#ec28aa', '(': '#3c3c58', ')': '#3c3c58', T: '#8a6ae0', U: '#8a6ae0', '5': '#8a6ae0', '6': '#8a6ae0', Q: '#8c94ac', Y: '#8c94ac', '7': '#8c94ac', m: '#ffffff', ',': '#54586c', '}': '#54586c' };
    var FOES = { E: '#e8424c', F: '#9264e6', H: '#28aa50', N: '#f08c1e', Z: '#8c2846', '&': '#6ee8d6', '%': '#4478e0', '9': '#c01e3c' };
    var BITS = { $: '#ffd63c', k: '#ffd63c', '.': '#3c8cff', '/': '#32d27a', j: '#32d27a', S: '#ffd63c', h: '#6eaaff', G: '#d0d4e0', A: '#ffd63c', I: '#ffd63c', d: '#5adcff', O: '#ffe65a', u: '#96dafa', '0': '#303040', '{': '#f04670', '+': '#d0d4e0' };
    function picture(map, bg) {
        var S_ = 12, COLS = 20, ROWS = 11, c = document.createElement('canvas');
        c.width = COLS * S_; c.height = ROWS * S_;
        c.className = 'thumb';
        var g = c.getContext && c.getContext('2d');
        if (!g) return c;
        var sky = SKIES[bg] || SKIES.classic, grad = g.createLinearGradient(0, 0, 0, c.height);
        grad.addColorStop(0, sky[0]); grad.addColorStop(1, sky[1]);
        g.fillStyle = grad;
        g.fillRect(0, 0, c.width, c.height);
        if (!map) return c;
        // the part around where the player starts
        var wide = 0, at = map.length - 1, col = 0, r, x;
        map.forEach(function (row, i) { wide = Math.max(wide, row.length); if (row.indexOf('@') >= 0) { at = i; col = row.indexOf('@'); } });
        var top = Math.max(0, Math.min(map.length - ROWS, at - 7)), left = Math.max(0, Math.min(wide - COLS, col - 4));
        var down = Math.max(0, ROWS - (map.length - top)) * S_;     // (a short level sits at the bottom)
        var across = Math.max(0, COLS - wide) * S_ / 2;
        function box(px, py, w, h, ink) { g.fillStyle = ink; g.fillRect(px, py, w, h); }
        function dot(px, py, rad, ink) { g.fillStyle = ink; g.beginPath(); g.arc(px, py, rad, 0, Math.PI * 2); g.fill(); }
        function eyes(px, py) { box(px + 2, py + 3, 3, 3, '#fff'); box(px + 7, py + 3, 3, 3, '#fff'); box(px + 3, py + 4, 2, 2, '#000'); box(px + 8, py + 4, 2, 2, '#000'); }
        for (r = top; r < Math.min(map.length, top + ROWS); r++) {
            for (x = left; x < Math.min(map[r].length, left + COLS); x++) {
                var t = map[r].charAt(x), px = (x - left) * S_ + across, py = (r - top) * S_ + down;
                if (t === '-') continue;
                if (t === 'r') {
                    box(px, py, S_, S_, sky[2]);
                    if (r > 0 && map[r - 1].charAt(x) !== 'r') box(px, py, S_, 2, sky[3]);
                } else if (t === '@') { box(px, py, S_, S_, '#f42c2c'); eyes(px, py); }
                else if (FOES[t]) { box(px, py, S_, S_, FOES[t]); eyes(px, py); }
                else if (t === 'l') { box(px, py, S_, S_, '#f45c14'); if (r > 0 && map[r - 1].charAt(x) !== 'l') box(px, py, S_, 3, '#ffd650'); }
                else if (t === 'w') box(px, py, S_, S_, 'rgba(40,140,255,0.55)');
                else if (t === 's' || t === '_' || t === 'V') { g.fillStyle = '#e8eaf4'; g.beginPath(); g.moveTo(px, py + S_); g.lineTo(px + 3, py + 4); g.lineTo(px + 6, py + S_); g.lineTo(px + 9, py + 4); g.lineTo(px + 12, py + S_); g.fill(); }
                else if (t === 'p') { g.strokeStyle = '#8ee6ff'; g.lineWidth = 2; g.beginPath(); g.arc(px + 6, py + 6, 5, 0, Math.PI * 2); g.stroke(); dot(px + 6, py + 6, 2, '#fff'); }
                else if (t === 'C') { box(px + 4, py, 2, S_, '#e8eaf4'); box(px + 6, py + 1, 5, 4, '#28d282'); }
                else if (t === 'a' || t === 'c') dot(px + 6, py + 6, 6, '#a8acc0');
                else if (t === 'L' || t === '=') box(px + 4, py, 3, S_, '#b0703e');
                else if (BITS[t]) dot(px + 6, py + 6, 4, BITS[t]);
                else if (BLOCK_INK[t]) box(px, py, S_, t === 'm' || t === 'o' ? 5 : S_, BLOCK_INK[t]);
                else box(px + 3, py + 3, 6, 6, '#8c94ac');
            }
        }
        return c;
    }

    // ---- the library: one place to find levels and make them
    var sortBy = 'trending', opened = '';
    function tabs(on) {
        var n = here && S && S.player ? ' ● ' + here : '';
        function tab(label, name, fn) { return button(label, fn, 'tab' + (on === name ? ' on' : '')); }
        return el('div', { 'class': 'tabs' }, [
            tab('Discover', 'solo', function () { show('solo'); fetchList(); }),
            tab('My levels', 'build', function () { show('build'); }),
            tab('Party' + n, 'multi', function () { openMulti(); }),
            button('⚙', openSettings, 'tab gear')
        ]);
    }
    function bigTitle() {
        var a = heading('Platformer'), b = heading('Engine');
        a.className = 'logo';
        b.className = 'logo small';
        return el('div', { 'class': 'brand' }, [a, b]);
    }
    // the settings are the game's own panel: the menu steps aside until it closes
    var settingsWait = 0;
    function openSettings() {
        var back = view;
        pe.home({ backdrop: true, go: function () {} });
        menu.hidden = true;
        pe.openSettings();
        clearInterval(settingsWait);
        settingsWait = setInterval(function () {
            if (view !== back) { clearInterval(settingsWait); return; }
            if (pe.panelName() !== '') return;
            clearInterval(settingsWait);
            menu.hidden = false;
        }, 150);
    }
    function likeButton(g) {
        if (g.likes === undefined) return null;      // (the server doesn't count likes yet)
        var b = button('', function () {
            if (!S || !S.player) { logIn(); return; }
            if (g.mine) return;
            b.disabled = true;
            S.call('/pe/like', { id: g.id, on: !g.liked }).then(function (j) {
                g.liked = j.liked === true;
                g.likes = int(j.likes, 0, 1000000);
                paint();
            }, function (e) { flash(serverSays(e)); });
        }, 'like');
        function paint() {
            b.disabled = g.mine;
            b.textContent = (g.liked ? '♥ ' : '♡ ') + g.likes;
            b.classList.toggle('on', g.liked);
            b.setAttribute('aria-label', (g.liked ? 'Unlike' : 'Like') + ' (' + g.likes + ')');
        }
        paint();
        return b;
    }
    // ---- reporting a level: pick why
    var REASONS = [['words', 'Bad words'], ['picture', 'Rude picture'], ['stolen', 'Copied'], ['other', 'Something else']];
    var reporting = '', reported = {}, playing = null;
    function reasonPicker(g, redraw) {
        return el('div', { 'class': 'reasons' }, [el('span', { 'class': 'count', text: 'What is wrong with it?' })].concat(REASONS.map(function (r) {
            return button(r[1], function () {
                S.call('/pe/report', { id: g.id, why: r[0] }).then(function () {
                    reporting = '';
                    reported[g.id] = true;
                    status('Reported. Thank you.');
                    redraw();
                }, function (e) { status(serverSays(e)); });
            }, 'quiet');
        }), [button('Cancel', function () { reporting = ''; redraw(); })]));
    }
    function reportButton(g, label, redraw) {
        if (reported[g.id]) return el('span', { 'class': 'count', text: 'Reported' });
        var b = button(label, function () {
            if (!S || !S.player) { logIn(); return; }
            reporting = g.id;
            redraw();
        }, 'quiet flag');
        b.setAttribute('aria-label', 'Report this level');
        b.title = 'Report this level';
        return b;
    }
    function reportNote(g) {
        var said = REASONS.filter(function (r) { return g.why && g.why[r[0]]; }).map(function (r) { return r[1] + ' ' + int(g.why[r[0]], 0, 999); });
        return el('div', { 'class': 'row' }, [el('span', { 'class': 'count grow', text: '⚑ ' + g.reports + (said.length ? ': ' + said.join(', ') : '') }),
            button('Clear', function () { showShared(g); }, 'quiet')]);
    }
    function publishedCard(g) {
        var staff = S && S.player && S.player.role;
        return el('div', { 'class': 'game' }, [
            picture(g.thumb && g.thumb.rows, g.thumb && g.thumb.bg),
            el('b', { 'class': 'name', text: g.name + (g.held ? ' (hidden until checked)' : '') }),
            el('div', { 'class': 'row' }, [el('span', { 'class': 'count grow', text: 'by ' + g.by }), likeButton(g)]),
            el('div', { 'class': 'row' }, [
                button('Play', function () { fetchShared(g.id, function (game) { solo(game); playing = g; }); }, 'go'),
                g.mine ? null : button('Remix', function () { fetchShared(g.id, function (game) { spinOff(game, g.name, g.by); }); }),
                g.mine ? null : reportButton(g, '⚑', function () { show('solo'); }),
                staff && !g.mine ? button(doomed === g.id ? 'Sure?' : '✕', function () {
                    if (doomed !== g.id) { doomed = g.id; show('solo'); return; }
                    doomed = '';
                    removeShared(g);
                }, 'quiet flag') : null
            ]),
            reporting === g.id ? reasonPicker(g, function () { show('solo'); }) : null,
            staff && g.reports ? reportNote(g) : null
        ]);
    }
    function ownCard(g) {
        var name = el('input', { maxlength: '40', 'aria-label': 'Game name' });
        name.value = g.name;
        name.addEventListener('change', function () { g.name = cleanText(name.value, 40) || 'My game'; g.at = Date.now(); keep(); });
        var more = opened === g.id;
        return el('div', { 'class': 'game' + (g.id === shelf.cur ? ' current' : '') }, [
            picture(g.game.map[0], g.game.bgs[0]),
            name,
            el('span', { 'class': 'count', text: g.pub ? 'published' : 'not published' }),
            el('div', { 'class': 'row' }, [
                button('Play', function () { capture(); solo(g.game); }, 'go'),
                button('Edit', function () { build(g); }),
                button('⋯', function () { opened = more ? '' : g.id; doomed = ''; show('build'); }, more ? 'picked' : 'quiet')
            ]),
            more ? el('div', { 'class': 'row' }, [
                button(g.pub ? 'Unpublish' : 'Publish', function () { if (g.pub) setShared(g, false); else askShare(g); }),
                button('Copy', function () { if (addGame((g.name + ' copy').slice(0, 40), g.game)) show('build'); }, 'quiet'),
                button(doomed === g.id ? 'Sure?' : 'Delete', function () {
                    if (doomed !== g.id) { doomed = g.id; show('build'); return; }
                    doomed = '';
                    if (g.pub) setShared(g, false);
                    shelf.games = shelf.games.filter(function (x) { return x !== g; });
                    shelf.games.push({ id: g.id, at: Date.now(), del: 1 });
                    if (!alive().length) addGame('My game', blankGame());
                    if (g.id === shelf.cur) { shelf.cur = alive()[0].id; editing = false; }
                    keep();
                    show('build');
                }, 'quiet')
            ]) : null
        ]);
    }
    function library(on) {
        var iv = invites[0], kids = [bigTitle(), tabs(on)], body = [];
        if (flashText) body.push(el('p', { 'class': 'note', text: flashText }));
        if (iv) {
            body.push(el('div', { 'class': 'row party' }, [
                el('span', { 'class': 'grow', text: iv.from + ' invited you to ' + iv.name }),
                button('Join', function () { joinInvite(iv); }, 'go'),
                button('No', function () { dropInvite(iv); show(on); }, 'quiet')
            ]));
        }
        if (!(S && S.player)) body.push(el('p', { text: 'Log in to keep your levels, like others and play together.' }));
        if (on === 'solo') {
            body.push(button('Start with the tutorial', function () { capture(); tutorial(); }, 'big gold'));
            if (!shared && !sharedNote) fetchList();
            var liking = shared && shared.some(function (g) { return g.likes !== undefined; });
            if (liking) {
                body.push(el('div', { 'class': 'row two' }, [['trending', 'Trending'], ['top', 'Top'], ['recent', 'Recent']].map(function (s) {
                    return button(s[1], function () { sortBy = s[0]; fetchList(); show('solo'); }, sortBy === s[0] ? 'picked' : 'quiet');
                })));
            }
            if (!shared) body.push(el('p', { text: sharedNote || 'Looking for levels…' }));
            else if (!shared.length) body.push(el('p', { text: 'Nobody has published a level yet. Yours could be first: see My levels.' }));
            else body.push(el('div', { 'class': 'games' }, shared.map(publishedCard)));
        } else {
            var fresh = el('div', { 'class': 'game new' }, [
                el('b', { text: '+ New level' }),
                button('Empty', function () { var e = addGame('My game', blankGame()); if (e) build(e); }, 'go'),
                button('From the tutorial', function () { var e = addGame('Tutorial', starter); if (e) build(e); })
            ]);
            body.push(el('div', { 'class': 'games' }, [fresh].concat(alive().map(ownCard))));
            body.push(el('p', { text: 'To publish a level you have to beat it yourself first, without admin tools.' }));
        }
        var box = el('div', { 'class': 'card library' }, body);
        var top = menu.classList.contains('still') ? menu.scrollTop : 0;
        menu.textContent = '';
        kids.push(box);
        menu.appendChild(el('div', { 'class': 'shelf' }, kids));
        menu.scrollTop = top;
    }
    var VIEWS = {
        solo: function () { library('solo'); },
        build: function () { library('build'); },
        multi: renderMulti,
        pause: function () {
            var inParty = !!(mp && mp.active());
            var admin = null;
            if (isAdmin()) {
                admin = el('div', { 'class': 'admin' }, [el('h3', { text: 'Admin tools' })].concat(ADMIN.map(function (a) {
                    var on = !!pe.cheats[a[0]];
                    var row = button('', function () { toggleAdmin(a[0]); }, on ? 'picked' : 'quiet');
                    row.appendChild(el('span', { text: a[2] + '  ' + a[1] }));
                    row.appendChild(el('span', { text: on ? 'ON' : '' }));
                    return row;
                })));
                // a second player to try things on. Only on this screen, so not in a party
                var mode = pe.bot();
                if (!inParty && !editing) {
                    admin.appendChild(button(mode ? 'Move test bot here' : 'Spawn test bot', function () { pe.bot('spawn'); close(); }, 'quiet'));
                    if (mode) {
                        admin.appendChild(button('Bot: ' + mode, function () { pe.bot('mode'); show('pause'); }, 'picked'));
                        admin.appendChild(button('Remove bot', function () { pe.bot('remove'); show('pause'); }, 'quiet'));
                    }
                }
            }
            card('Paused', null, [
                button('Resume', close, 'go big'),
                editing || inParty ? null : el('p', { text: 'Hold R to go back to your checkpoint.' }),
                !inParty && !editing ? button('Restart level', function () { close(); pe.restart(); }, 'big') : null,
                button('Settings', function () { close(); pe.openSettings(); }, 'big'),
                playing && !playing.mine && !inParty ? (reporting === playing.id ? reasonPicker(playing, function () { show('pause'); }) : reportButton(playing, 'Report this level', function () { show('pause'); })) : null,
                editing && !inParty ? button('My games', function () { capture(); show('build'); }, 'big') : null,
                inParty ? button('Party', function () { openMulti(); }, 'big') : null,
                inParty ? button('Leave party', function () { mp.leave(); }, 'quiet big') : button('Main menu', function () { capture(); show('home'); }, 'quiet big'),
                admin
            ]);
        }
    };
    function isAdmin() { return !!(S && S.player && S.player.role === 'dev'); }
    function toggleAdmin(key) {
        if (!isAdmin()) return;
        var on = !pe.cheats[key];
        pe.cheats[key] = on;
        if (on && key === 'strike') pe.cheats.teleport = false;
        if (on && key === 'teleport') pe.cheats.strike = false;
        ADMIN.forEach(function (a) { if (a[0] === key) pe.say(a[1] + (on ? ': ON' : ': OFF')); });
        if (view === 'pause') show('pause');
    }
    function pauseToggle() {
        if (view === 'pause') close();
        else if (!view) { capture(); show('pause'); }
    }

    // ------------------------------------------------ shared games
    function serverSays(e) { return e && e.code === 404 ? 'Published games aren’t on the server yet.' : (e && e.error) || 'Can’t reach the server.'; }
    function fetchList() {
        if (!S) { sharedNote = 'Can’t reach the server.'; return; }
        sharedNote = '';
        var asked = sortBy;
        S.call('/pe/list?sort=' + asked).then(function (j) {
            if (asked !== sortBy) return;
            shared = (Array.isArray(j.games) ? j.games.slice(0, 200) : []).map(function (g) {
                var t = g.thumb, rows = t && Array.isArray(t.rows) ? t.rows.slice(0, 16).map(function (r) { return String(r).slice(0, 32); }) : null;
                return { id: String(g.id), name: rude(cleanText(g.name, 40)), by: cleanText(g.by, 16), mine: g.mine === true, held: g.held === true,
                    likes: g.likes === undefined ? undefined : int(g.likes, 0, 1000000), liked: g.liked === true,
                    reports: int(g.reports, 0, 999), why: g.why && typeof g.why === 'object' ? g.why : null,
                    thumb: rows ? { rows: rows, bg: String(t.bg) } : null };
            }).filter(function (g) { return /^[a-z0-9]{6,32}$/.test(g.id); });
            if (view === 'solo' || view === 'multi') show(view);
        }, function (e) { shared = null; sharedNote = serverSays(e); if (view === 'solo') show(view); });
    }
    function fetchShared(id, then) {
        S.call('/pe/game?id=' + encodeURIComponent(id)).then(function (j) {
            var game = cleanTheirs(j.game);
            if (game) then(game);
            else flash('That game couldn’t be opened.');
        }, function (e) { flash(serverSays(e)); });
    }
    // your own copy of someone's game, to change. It keeps their name on it
    function spinOff(game, name, by) {
        var tail = by ? ' (' + by + ' remix)' : ' remix';
        var e = addGame(name.slice(0, Math.max(1, 40 - tail.length)) + tail, game);
        if (!e) return;
        e.base = stamp(e.game);
        keep();
        build(e);
    }
    var trial = null;                  // {id, stamp, fair}: beating your own game to share it
    function askShare(g) {
        if (!S || !S.player) { logIn(); return; }
        var why = unshareable(g);
        if (why) { flash(why); return; }
        if (g.base && g.base === stamp(g.game)) { flash('Change something first: this spin-off is still the same as the original.'); return; }
        if (g.beat === stamp(g.game)) { setShared(g, true); return; }
        capture();
        solo(g.game);
        trial = { id: g.id, stamp: stamp(g.game), fair: true };
        pe.say('Beat every level to publish it');
    }
    function checkTrial() {
        if (!trial || view || (mp && mp.active())) return;
        var k, st = pe.state();
        for (k in pe.cheats) if (pe.cheats[k]) trial.fair = false;
        if (pe.bot()) trial.fair = false;
        if (!st.won) return;
        var t = trial, g = alive().filter(function (x) { return x.id === t.id; })[0];
        trial = null;
        if (!g || t.stamp !== stamp(g.game)) return;
        show('build');
        if (!t.fair) { flash('Admin tools were on, so that run doesn’t count. Press Publish to retry.'); return; }
        g.beat = t.stamp;
        setShared(g, true);
    }
    function setShared(g, on) {
        if (!S || !S.player) { logIn(); return; }
        var body = on ? { local: g.id, name: g.name, game: g.game } : { local: g.id };
        S.call(on ? '/pe/publish' : '/pe/unpublish', body).then(function () {
            g.pub = on ? 1 : 0;
            g.at = Date.now();
            shared = null;
            keep();
            flash(on ? '“' + g.name + '” is published. Publish again after changes to update it.' : 'Not published any more.');
        }, function (e) { flash(serverSays(e)); });
    }
    function showShared(g) { // staff: a game the automatic check hid
        S.call('/pe/show', { id: g.id }).then(function () { flash('Reports cleared.'); fetchList(); }, function (e) { flash(serverSays(e)); });
    }
    function removeShared(g) {          // staff
        S.call('/pe/remove', { id: g.id }).then(function () { flash('Removed.'); fetchList(); }, function (e) { flash(serverSays(e)); });
    }

    // ------------------------------------------------ parties and game modes
    var found = [], linked = '', listing = false, listed = false, listKey = '', wantPass = false, passText = '', pick = '', mode = 'together';
    var round = null;                  // the round being played
    var turnNo = 0, seenAt = {}, gameNo = '';
    function me() { return mp.players().filter(function (p) { return p.me; })[0]; }
    function playerName(id) {
        var p = mp.players().filter(function (x) { return x.id === id; })[0];
        return p ? cleanText(p.name, 16) : 'Someone';
    }
    function slotOf(pl) {
        var team = round && round.mode === 'relay' ? teamOf(pl.id) : -1;
        return team >= 0 ? team : pl.color;
    }
    function modeInfo(id) { return MODES.filter(function (m) { return m.id === id; })[0] || MODES[0]; }

    var onlineList = [], onlineAt = 0, asking = false;
    function askOnline() {
        if (!mp || asking || !S || !S.player || Date.now() - onlineAt < 8000 || (view !== 'solo' && view !== 'build' && view !== 'multi')) return;
        asking = true;
        onlineAt = Date.now();
        mp.online('').then(function (j) {
            asking = false;
            askFriends();
        var was = JSON.stringify([here, onlineList]);
            here = int(j && j.online, 0, 1000000);
            onlineList = (j && Array.isArray(j.players) ? j.players.slice(0, 60) : []).map(function (p) { return { id: String(p.id), name: rude(cleanText(p.name, 16)) || 'Player', dash: p.app === 'dash' }; });
            if (JSON.stringify([here, onlineList]) !== was && (view === 'solo' || view === 'build' || (view === 'multi' && mp.active()))) show(view);
        }, function () { asking = false; });
    }
    function dropInvite(iv) { invites = invites.filter(function (x) { return x !== iv; }); }
    function gotInvite(d) {
        var iv = { from: rude(cleanText(d.from, 16)) || 'Someone', name: rude(cleanText(d.name, 24)) || 'a party', party: String(d.party), token: String(d.token || ''), at: Date.now() };
        invites = invites.filter(function (x) { return x.party !== iv.party && Date.now() - x.at < 120000; }).concat(iv).slice(-3);
        if (view === 'solo' || view === 'build') show(view);
        else flash(iv.from + ' invited you to a party. See the main menu.');
    }
    function joinInvite(iv) {
        dropInvite(iv);
        if (!mp.rulesOk()) { invites.push(iv); openMulti(); return; }
        capture();
        openMulti();
        flash('Joining…');
        mp.join(iv.party, '', iv.token);
    }
    function askFriends() {
        if (view !== 'multi' || !mp.active()) return;
        S.call('/social/me').then(function (d) {
            var list = (d && Array.isArray(d.friends) ? d.friends.slice(0, 100) : []).map(function (f) { return { name: cleanText(f.name, 16), on: !!f.online }; });
            list.sort(function (a, b) { return b.on - a.on || a.name.localeCompare(b.name); });
            if (JSON.stringify(list) === JSON.stringify(friends)) return;
            friends = list;
            if (view === 'multi' && mp.active()) show(view);
        }, function () {});
    }
    // one line of the invite list. send() gives a promise
    function inviteRow(key, name, note, send) {
        var asked = Date.now() - (invited[key] || 0) < 15000;
        var b = button(asked ? 'Invited' : 'Invite', function () {
            b.disabled = true;
            send().then(function () { invited[key] = Date.now(); b.textContent = 'Invited'; }, function (e) {
                b.disabled = false;
                flash(cleanText(e && (e.error || e.message), 120) || 'That didn’t work.');
            });
        });
        b.disabled = asked;
        return el('div', { 'class': 'row party' }, [el('span', { 'class': 'grow', text: name }), note ? el('span', { 'class': 'count', text: note }) : null, b]);
    }
    function inviteRows() {
        var there = mp.players().map(function (p) { return p.name; });
        var away = function (p) { return there.indexOf(p.name) < 0; };
        var box = [el('h3', { text: 'Invite friends' })];
        if (!friends) box.push(el('p', { text: 'Loading your friends…' }));
        else if (!friends.length) box.push(el('p', { text: 'No friends yet. Add them on your account page.' }));
        else friends.filter(away).slice(0, 12).forEach(function (f) {
            box.push(inviteRow('f:' + f.name, f.name, f.on ? '● online' : 'offline', function () {
                // (a pass into this party, sent through the accounts server, which checks you're friends)
                return mp.server.friendCode().then(function (code) { return S.call('/social/invite', { name: f.name, game: SAVE, code: code }); });
            }));
        });
        [['Playing this game', false], ['Playing DASH Parkour', true]].forEach(function (group) {
            var list = onlineList.filter(away).filter(function (p) { return p.dash === group[1]; });
            if (!list.length) return;
            box.push(el('h3', { text: group[0] }));
            list.slice(0, 8).forEach(function (p) {
                box.push(inviteRow('p:' + p.id, p.name, '', function () { return mp.invite(p); }));
            });
        });
        if (!onlineList.filter(away).length) box.push(el('p', { text: 'Nobody else to invite is online right now. Send the link instead.' }));
        return box;
    }
    function openMulti(party) {
        if (typeof party === 'string') linked = party;
        if (window.DKMP && !mp) makeSession();
        show('multi');
        refreshParties();
    }
    function refreshParties() {
        if (listing || !mp || mp.active() || !S || !S.player || !mp.rulesOk()) return;
        listing = true;
        mp.parties().then(function (list) {
            listing = false;
            found = list || [];
            var key = JSON.stringify(found.map(function (p) { return [p.id, p.n, p.max, p.name, p.priv]; }));
            if (key !== listKey || !listed) { listKey = key; listed = true; if (view === 'multi') show('multi'); }
        }, function (e) { listing = false; flash(e.message); });
    }
    function swatch(slot) {
        var n = el('i', { 'class': 'swatch' });
        n.style.background = pe.rgb(slot);
        return n;
    }
    function copyLink(btn) {
        var link = mp.shareLink();
        if (!link) return;
        var manual = function () { flash('Copy this link: ' + link); };
        if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { btn.textContent = 'Link copied'; }, manual);
        else manual();
    }
    function renderMulti() {
        var back = function () { show(mp && mp.active() ? 'pause' : 'solo'); };
        if (!window.DKMP) { card('Multiplayer', back, [el('p', { text: 'Multiplayer didn’t load. Reload the page to try again.' })]); return; }
        if (!S || !S.player) {
            card('Multiplayer', back, [el('p', { text: 'Log in with your D&K account to play online.' }), button('Log in', logIn, 'go big')]);
            return;
        }
        if (!mp.rulesOk()) {
            card('Multiplayer', back, [
                el('p', { 'class': 'rules', text: 'Before you play online:\n- Be kind in names, levels, signs and chat.\n- Never share personal info (real name, age, school, address, phone, email).\n- No links.\n- Moderators can remove or ban players who break the rules.\nUnder 13? Ask a parent first.' }),
                el('p', {}, [el('a', { href: '../terms/', target: '_blank', rel: 'noopener', text: 'Terms & Rules' })]),
                button('I agree', function () { mp.agreeRules(); show('multi'); refreshParties(); }, 'go big')
            ]);
            return;
        }
        if (mp.active()) { renderLobby(); return; }
        var pass = el('input', { type: 'password', maxlength: '24', placeholder: 'Choose a passcode', 'aria-label': 'Passcode', autocomplete: 'off' });
        pass.value = passText;
        pass.addEventListener('input', function () { passText = pass.value; });
        var kids = [
            el('h3', { text: 'Start a party' }),
            el('div', { 'class': 'row two' }, [
                button('Anyone can join', function () { wantPass = false; show('multi'); }, wantPass ? 'quiet' : 'picked'),
                button('Passcode only', function () { wantPass = true; show('multi'); }, wantPass ? 'picked' : 'quiet')
            ]),
            wantPass ? pass : null,
            button('Start a party', function () {
                if (wantPass && !passText) { flash('Choose a passcode first.'); return; }
                flash('Making your party…');
                mp.host({ name: S.player.name + '’s platformer', priv: wantPass, pass: wantPass ? passText : '', max: 8 });
            }, 'go big'),
            el('h3', { text: 'Or join one' })
        ];
        var list = linked ? found.filter(function (p) { return p.id === linked; }) : found;
        if (!list.length) kids.push(el('p', { text: !listed ? 'Looking for parties…' : linked ? 'That party has closed.' : 'No parties yet. Start one and send your friend the link.' }));
        list.forEach(function (p) {
            var code = p.priv ? el('input', { type: 'password', maxlength: '24', size: '9', placeholder: 'Passcode', 'aria-label': 'Passcode', autocomplete: 'off' }) : null;
            kids.push(el('div', { 'class': 'row party' }, [
                el('span', { 'class': 'grow', text: cleanText(p.name, 24) }),
                el('span', { 'class': 'count', text: int(p.n, 0, 99) + '/' + int(p.max, 0, 99) }),
                code,
                button('Join', function () { flash('Joining…'); mp.join(p, code ? code.value : ''); }, 'go')
            ]));
        });
        if (linked) kids.push(button('Show all parties', function () { linked = ''; show('multi'); }, 'quiet'));
        card('Multiplayer', back, kids, true);
    }
    function renderLobby() {
        var players = mp.players(), host = mp.isHost();
        var kids = players.map(function (pl) {
            return el('div', { 'class': 'row' }, [
                swatch(slotOf(pl)),
                el('span', { 'class': 'grow', text: cleanText(pl.name, 16) + (pl.me ? ' (you)' : '') + (pl.host ? ' · host' : '') }),
                host && !pl.me ? button('Remove', function () { mp.kick(pl.id); }, 'quiet') : null
            ]);
        });
        if (mp.shareLink()) {
            var copy = button('Copy invite link', function () { copyLink(copy); });
            kids.push(copy);
            kids.push.apply(kids, inviteRows());
        }
        if (host) {
            var select = el('select', { 'aria-label': 'Game to play' });
            alive().forEach(function (g) { select.appendChild(el('option', { value: 'm:' + g.id, text: g.name })); });
            (shared || []).forEach(function (g) { select.appendChild(el('option', { value: 's:' + g.id, text: g.name + ' (by ' + g.by + ')' })); });
            select.value = pick || 'm:' + shelf.cur;
            if (!select.value) select.selectedIndex = 0;
            pick = select.value;
            select.addEventListener('change', function () { pick = select.value; });
            var m = modeInfo(mode);
            kids.push(el('h3', { text: 'Game' }), select, el('h3', { text: 'Mode' }),
                el('div', { 'class': 'modes' }, MODES.map(function (x) {
                    return button(x.name, function () { mode = x.id; show('multi'); }, x.id === mode ? 'picked' : 'quiet');
                })),
                el('p', { text: m.blurb }));
            var start = button(players.length < m.min ? 'Needs ' + m.min + ' players' : round ? 'Start again' : 'Start', function () { startRound(); }, 'go big');
            if (players.length < m.min) start.disabled = true;
            kids.push(start);
        } else {
            kids.push(el('p', { text: round ? 'Playing ' + modeInfo(round.mode).name + '.' : 'Waiting for the host to start…' }));
        }
        kids.push(el('div', { 'class': 'row two' }, [
            round ? button('Keep playing', close, 'go') : null,
            button('Leave party', function () { mp.leave(); }, 'quiet')
        ]));
        card('Your party', function () { if (round) close(); else mp.leave(); }, kids, true);
    }

    // ------------------------------------------------ building together
    // Each change is a square, sign or background. Squares are counted from where the level
    // started (off: how far it has grown left and up since), so everyone means the same one.
    // The host's copy decides: joiners send their changes to it, and it passes them on.
    var coop = null;
    function offset(lv) { return coop.off[lv] || (coop.off[lv] = { x: 0, y: 0 }); }
    function signKey(lv, c, r) { return lv + ',' + c + ',' + r; }
    function knownNow() {
        coop.signs = {};
        pe.signs().forEach(function (s) { var o = offset(s.level); coop.signs[signKey(s.level, s.c - o.x, s.r - o.y)] = s.text; });
        coop.bgs = [];
        for (var i = 0; i < pe.state().levels; i++) coop.bgs[i] = pe.background(i);
    }
    function startCoop(data) {
        coop = { host: mp.isHost(), off: [], out: [], signOut: [], bgOut: [], signs: {}, bgs: [], levels: pe.state().levels,
            used: {}, flushed: 0, shown: 0, dirty: false };
        (Array.isArray(data.off) ? data.off.slice(0, LIMITS.levels) : []).forEach(function (o, i) {
            if (o) coop.off[i] = { x: int(o.x, 0, 500), y: int(o.y, 0, 500) };
        });
        pe.online.coop = {
            host: coop.host,
            cell: function (lv, c, r, t) { var o = offset(lv); coop.out.push([lv, c - o.x, r - o.y, t]); },
            grew: function (lv, left, top) { var o = offset(lv); o.x += left; o.y += top; }
        };
        knownNow();
    }
    // changes from someone else: returns the ones that were allowed
    function applyEdit(m, theirs) {
        var cells = [], signs = [], bgs = [], levels = pe.state().levels;
        (Array.isArray(m.cells) ? m.cells.slice(0, 600) : []).forEach(function (x) {
            if (!Array.isArray(x)) return;
            var lv = int(x[0], 0, LIMITS.levels), c = int(x[1], -500, 500), r = int(x[2], -500, 500), t = x[3];
            if (lv >= levels || typeof t !== 'string' || t.length !== 1 || pe.blocks.indexOf(t) < 0 || OFF.indexOf(t) >= 0) return;
            var o = offset(lv);
            if (pe.putCell(lv, c + o.x, r + o.y, t)) cells.push([lv, c, r, t]);
        });
        (Array.isArray(m.signs) ? m.signs.slice(0, 20) : []).forEach(function (x) {
            if (!Array.isArray(x)) return;
            var lv = int(x[0], 0, LIMITS.levels), c = int(x[1], -500, 500), r = int(x[2], -500, 500), text = cleanText(x[3], LIMITS.signText);
            if (lv >= levels) return;
            var o = offset(lv), shownText = theirs ? rude(text) : text;
            if (pe.putSign(lv, c + o.x, r + o.y, shownText)) { coop.signs[signKey(lv, c, r)] = shownText; signs.push([lv, c, r, text]); }
        });
        (Array.isArray(m.bgs) ? m.bgs.slice(0, LIMITS.levels) : []).forEach(function (x) {
            if (!Array.isArray(x)) return;
            var lv = int(x[0], 0, LIMITS.levels);
            if (lv >= levels || pe.themes.indexOf(x[1]) < 0) return;
            pe.putBackground(lv, x[1]);
            coop.bgs[lv] = x[1];
            bgs.push([lv, x[1]]);
        });
        coop.dirty = true;
        return { cells: cells, signs: signs, bgs: bgs };
    }
    function heardEdit(from, m) {
        if (!coop) return;
        if (!coop.host) { if (from === 0) applyEdit(m, true); return; }
        if (round.ids.indexOf(from) < 0 && !mp.players().some(function (p) { return p.id === from; })) return;
        // (nobody gets to change squares faster than a person could)
        var now = Date.now(), u = coop.used[from];
        if (!u || now - u.at > 5000) u = coop.used[from] = { at: now, n: 0, msgs: 0 };
        u.msgs++;
        u.n += (Array.isArray(m.cells) ? m.cells.length : 0) + 10 * (Array.isArray(m.signs) ? m.signs.length : 0);
        if (u.msgs > 40 || u.n > 3500) return;
        var done = applyEdit(m, false);
        say({ r: gameNo, k: 'edit', cells: done.cells, signs: done.signs, bgs: done.bgs });
    }
    // our own changes, a few times a second, in small pieces
    function flushEdits() {
        var now = Date.now();
        if (now - coop.flushed < 200) return;
        coop.flushed = now;
        if (pe.state().levels !== coop.levels) {
            // a level was added or removed (only the host can): everyone gets the game again
            if (coop.host) { var at = pe.state().level; capture(); sendBuild(current().game, at); }
            return;
        }
        pe.signs().forEach(function (s) {
            var o = offset(s.level), k = signKey(s.level, s.c - o.x, s.r - o.y);
            // (a new, empty sign needs no message: its square says it)
            if ((coop.signs[k] || '') !== s.text) { coop.signs[k] = s.text; coop.signOut.push([s.level, s.c - o.x, s.r - o.y, cleanText(s.text, LIMITS.signText)]); }
        });
        for (var i = 0; i < coop.levels; i++) {
            if (coop.bgs[i] !== pe.background(i)) { coop.bgs[i] = pe.background(i); coop.bgOut.push([i, coop.bgs[i]]); }
        }
        if (coop.out.length || coop.signOut.length || coop.bgOut.length) {
            coop.dirty = true;
            say({ r: gameNo, k: 'edit', cells: coop.out.splice(0, 100), signs: coop.signOut.splice(0, 6), bgs: coop.bgOut.splice(0, 30) });
        }
        // the host keeps the copy a late joiner gets up to date
        if (coop.host && coop.dirty && now - coop.shown > 2000) {
            coop.shown = now;
            coop.dirty = false;
            var game = cleanGame(pe.exportGame());
            if (game) mp.screen('game', { v: 2, n: gameNo, mode: 'build', game: game, off: coop.off, at: pe.state().level, ids: round.ids }, false);
        }
    }
    function sendBuild(game, at) {
        var data = { v: 2, n: newId(), mode: 'build', game: game, off: [], at: at || 0, ids: mp.players().map(function (p) { return p.id; }) };
        mp.screen('game', data, true);
        begin(data);
    }

    // the host picks a game and a mode, and everyone starts together
    function startRound() {
        if (mode === 'build') {
            if (pick.slice(0, 2) === 's:') { flash('Pick one of your own games to build.'); return; }
            var mine = alive().filter(function (x) { return x.id === pick.slice(2); })[0] || current();
            capture();
            shelf.cur = mine.id;
            editing = false;
            sendBuild(mine.game, 0);
            return;
        }
        var go = function (game) {
            if (JSON.stringify(game).length > LIMITS.save) { flash('This game is too big to share.'); return; }
            var ids = mp.players().map(function (p) { return p.id; });
            var data = { v: 2, n: newId(), mode: mode, game: game, ids: ids };
            mp.screen('game', data, true);
            begin(data);
        };
        if (pick.slice(0, 2) === 's:') fetchShared(pick.slice(2), go);
        else {
            var g = alive().filter(function (x) { return x.id === pick.slice(2); })[0] || current();
            go(g.game);
        }
    }
    function teamsFor(ids) {
        var teams = [];
        for (var i = 0; i + 1 < ids.length; i += 2) teams.push([ids[i], ids[i + 1]]);
        if (ids.length % 2) { if (teams.length) teams[teams.length - 1].push(ids[ids.length - 1]); else teams.push([ids[0]]); }
        return teams;
    }
    function teamOf(id) {
        if (!round || !round.teams) return -1;
        for (var i = 0; i < round.teams.length; i++) if (round.teams[i].indexOf(id) >= 0) return i;
        return -1;
    }
    // who's running for a team right now (skipping anyone who has left)
    function runner(team) {
        var here = mp.players().map(function (p) { return p.id; });
        var list = round.teams[team].filter(function (id) { return here.indexOf(id) >= 0; });
        return list.length ? list[round.turn[team] % list.length] : -1;
    }
    function begin(data) {
        var game = mp.isHost() ? cleanGame(data.game) : cleanTheirs(data.game);
        if (!game || !/^[a-z0-9]{12}$/.test(data.n) || data.n === gameNo) return;
        gameNo = data.n;
        capture();
        var ids = (Array.isArray(data.ids) ? data.ids.slice(0, 16) : []).map(function (i) { return int(i, 0, 99); });
        var m = modeInfo(data.mode).id;
        round = { mode: m, go: Date.now() + (m === 'build' ? 0 : 3000), done: {}, results: [], finished: false, red: false, lightAt: 0, redAt: 0, caught: false,
            ids: ids, teams: m === 'relay' ? teamsFor(ids) : null, turn: [0, 0, 0, 0, 0, 0, 0, 0], cp: null, heard: {} };
        quiet();
        editing = false;
        pe.online.visiting = pe.online.live = pe.online.quick = true;
        var mine = me();
        if (mine) pe.color(slotOf(mine));
        if (m === 'build') {
            // the host's changes are saved to their game; nobody else's copy is
            editing = mp.isHost();
            pe.online.visiting = pe.online.quick = false;
            load(game, false);
            if (int(data.at, 0, LIMITS.levels)) pe.goLevel(int(data.at, 0, LIMITS.levels));
            startCoop(data);
            close();
            return;
        }
        load(game, true);
        pe.begin();
        // Together is one level for the team; in the rest, each has their own
        pe.online.passThrough = m !== 'together';
        if (m === 'together') pe.share(mp.isHost() ? 'host' : 'guest');
        close();
        pe.online.still = true;
    }
    function partyOver(reason) {
        capture();
        editing = false;
        round = null;
        gameNo = '';
        seenAt = {};
        pe.setOthers([]);
        quiet();
        pe.color(0);
        lights.hidden = banner.hidden = true;
        chatBox.hidden = true;
        chatKey = dockKey = '';
        dock.hidden = true;
        show('home');
        flash(reason || 'You left the party.');
    }
    function makeSession() {
        mp = window.DKMP.game({
            app: SAVE,
            alsoOnline: 'dash',        // DASH Parkour players can be invited too
            shareUrl: location.origin + location.pathname,
            server: { on: 'auto', url: 'https://party.digitsandkineto.com' },
            name: function () { return S && S.player ? S.player.name : 'Player'; },
            state: function () { return pe.me(); },
            chatOn: function () { return true; },
            maxFrom: 6000,             // a player's game only ever sends small messages
            on: function (ev, d) {
                if (ev === 'connected') {
                    round = null; gameNo = ''; seenAt = {};
                    fetchList();
                    openMulti();
                    flash(mp.isHost() ? 'Your party is open.' : 'Joined.');
                    chatBox.hidden = false;
                } else if (ev === 'disconnected') partyOver(d.reason);
                else if (ev === 'screen' && d.name === 'game' && !mp.isHost()) { if (d.data && d.data.v === 2) begin(d.data); }
                else if (ev === 'message') heard(d.from, d.data);
                else if (ev === 'players') { if (view === 'multi') show('multi'); renderDock(); }
                else if (ev === 'left') { pe.say(cleanText(d.name, 16) + ' left'); ping('playerLeave'); }
                else if (ev === 'joined') { pe.say(cleanText(d.name, 16) + ' joined'); ping('playerJoin'); }
                else if (ev === 'chat') renderChat();
                else if (ev === 'toast') flash(cleanText(d, 120));
                else if (ev === 'join') { if (d.status === 'refused') flash(d.error || 'They didn’t let you in.'); }
                else if (ev === 'shareLink') { if (!cameByInvite) openMulti(d.party); }     // (an invite gets its own card)
                else if (ev === 'invite') gotInvite(d);
            }
        });
    }
    function say(data) { if (mp && mp.active()) mp.send(data); }
    // what another player's game says. Only the host (player 0) runs the round
    var KINDS = ['died', 'fin', 'go', 'won', 'result', 'light', 'pass'];
    function heard(from, m) {
        if (!round || !m || m.r !== gameNo) return;
        if (m.k === 'edit') { if (round.mode === 'build') heardEdit(from, m); return; }
        if (m.k === 'world') { if (round.mode === 'together' && round.ids.indexOf(from) >= 0 && m.w && typeof m.w === 'object') pe.worldIn(m.w, from === 0); return; }
        var now = Date.now(), k = m.k;
        if (KINDS.indexOf(k) < 0 || now - (round.heard[from + k] || 0) < 250) return;           // no flooding
        round.heard[from + k] = now;
        if (k === 'died' && round.mode === 'together') { round.ignoreDeath = true; pe.kill(); round.ignoreDeath = false; }
        else if (k === 'fin' && mp.isHost()) finishedLevel(from, int(m.lv, 0, LIMITS.levels));
        else if (k === 'go' && from === 0) advance(int(m.lv, 0, LIMITS.levels));
        else if (k === 'won' && mp.isHost()) finishedGame(from);
        else if (k === 'result' && from === 0 && Array.isArray(m.list)) showResult(m.list.slice(0, 16).map(function (i) { return int(i, 0, 99); }));
        else if (k === 'light' && from === 0) setLight(m.red === true);
        else if (k === 'pass' && round.mode === 'relay') {
            var team = teamOf(from);
            if (team < 0 || runner(team) !== from) return;
            handOver(team, int(m.lv, 0, LIMITS.levels), m.x === null ? null : num(m.x, 0, 20000), num(m.y, -500, 20000));
        }
    }
    function handOver(team, lv, x, y) {
        round.turn[team]++;
        round.cp = team === teamOf(mp.myId()) ? { lv: lv, x: x, y: y } : round.cp;
        if (team === teamOf(mp.myId()) && runner(team) === mp.myId()) {
            pe.online.follow = null;
            pe.takeOver(lv, x, y);
            pe.say('Your turn!');
        }
    }
    function passBaton(x, y) {
        var team = teamOf(mp.myId());
        if (team < 0 || runner(team) !== mp.myId()) return;
        if (round.teams[team].length < 2) return;
        var lv = pe.state().level;
        say({ r: gameNo, k: 'pass', lv: lv, x: x, y: y });
        handOver(team, lv, x, y);
        pe.online.follow = { x: x || 0, y: y || 0 };
    }
    // Together: the level moves on once everyone playing it has reached the portal
    function finishedLevel(id, lv) {
        if (lv !== pe.state().level) return;
        round.done[id] = lv;
        if (mp.players().every(function (p) { return round.done[p.id] === lv || round.ids.indexOf(p.id) < 0; })) {
            say({ r: gameNo, k: 'go', lv: lv });
            advance(lv);
        }
    }
    function advance(lv) {
        if (!round || pe.state().level !== lv) return;
        round.done = {};
        round.waiting = false;
        pe.advance();
    }
    function finishedGame(id) {
        if (round.results.indexOf(id) >= 0) return;
        if (round.mode === 'relay' && round.results.some(function (r) { return teamOf(r) === teamOf(id); })) return;
        round.results.push(id);
        say({ r: gameNo, k: 'result', list: round.results });
        showResult(round.results);
    }
    function showResult(list) {
        round.finished = true;
        banner.hidden = false;
        banner.textContent = '';
        list.forEach(function (id, i) {
            var team = round.mode === 'relay' ? teamOf(id) : -1;
            var who = team >= 0 ? round.teams[team].map(playerName).join(' & ') : playerName(id);
            banner.appendChild(el('div', { text: (i + 1) + '. ' + who + (i ? '' : team >= 0 ? ' win!' : ' wins!') }));
        });
        if (mp.isHost()) banner.appendChild(button('Play again', function () { banner.hidden = true; openMulti(); }, 'go'));
    }
    function setLight(red) {
        if (round.mode !== 'freeze') return;
        round.red = red;
        round.redAt = Date.now();
        round.caught = false;
    }

    // called by the game
    function died() {
        if (!round) return;
        if (round.mode === 'together' && !round.ignoreDeath) say({ r: gameNo, k: 'died' });
        if (round.mode === 'relay') {
            var cp = round.cp && round.cp.lv === pe.state().level ? round.cp : null;
            // (after the game has put the runner back)
            setTimeout(function () { if (round) passBaton(cp ? cp.x : null, cp ? cp.y : 0); }, 650);
        }
    }
    function checkpoint() {
        if (!round || round.mode !== 'relay') return;
        var at = pe.me();
        round.cp = { lv: at.at, x: at.x, y: at.y };
        setTimeout(function () { if (round) passBaton(at.x, at.y); }, 0);
    }
    function hold() {                  // at a portal: true keeps the player waiting
        if (!round || round.mode !== 'together' || round.ids.indexOf(mp.myId()) < 0) return false;
        if (!round.waiting) {
            round.waiting = true;
            var lv = pe.state().level;
            pe.say('Waiting for the others');
            if (mp.isHost()) finishedLevel(mp.myId(), lv);
            else say({ r: gameNo, k: 'fin', lv: lv });
        }
        return round.waiting;
    }

    // every frame
    var framedAt = 0, sharedAt = 0;
    function frame() {
        framedAt = Date.now();
        checkTrial();
        if (touch.hidden === false) {
            byId('fireBtn').hidden = !pe.state().gun;
            byId('dashBtn').hidden = !pe.state().dash;
        }
        if (!mp || !mp.active()) return;
        var list = [], now = Date.now();
        mp.players().forEach(function (pl) {
            if (pl.me) return;
            var s = mp.position(pl.id);
            if (!s) return;
            var o = cleanPlayer(pl.id, pl.name, s);
            o.c = 'mp' + (slotOf(pl) % 12);
            seenAt[pl.id] = o;
            if (round) list.push(o);
        });
        pe.setOthers(list);
        if (!round) return;
        if (round.mode === 'build' && coop) flushEdits();
        if (round.mode === 'together' && now - sharedAt > 100 && round.ids.indexOf(mp.myId()) >= 0) {
            sharedAt = now;
            var world = pe.worldOut();
            if (world) say({ r: gameNo, k: 'world', w: world });
        }
        var st = pe.state();
        var counting = now < round.go;
        if (!view) pe.online.still = counting;
        var count = counting ? String(Math.ceil((round.go - now) / 1000)) : '';
        if (count !== counted) {
            if (count) ping('countBeep');
            else if (counted) ping('countGo');
            counted = count;
        }
        if (counting) {
            banner.hidden = false;
            banner.textContent = count;
        } else if (!round.finished && !banner.hidden) banner.hidden = true;
        if (st.won && !round.sentWon && !counting && round.mode !== 'build') {
            round.sentWon = true;
            if (mp.isHost()) finishedGame(mp.myId());
            else say({ r: gameNo, k: 'won' });
        }
        if (round.mode === 'relay') {
            var team = teamOf(mp.myId()), id = team >= 0 ? runner(team) : -1;
            if (id !== mp.myId() && id >= 0) {
                var seen = seenAt[id];
                pe.online.follow = seen ? { x: seen.x, y: seen.y } : pe.online.follow || { x: 0, y: 0 };
                if (seen && seen.at !== st.level) pe.goLevel(seen.at);
            } else pe.online.follow = null;
        }
        lights.hidden = round.mode !== 'freeze' || counting;
        if (round.mode === 'freeze' && !counting) {
            if (mp.isHost() && !round.finished && now > round.lightAt) {
                var red = !round.red && round.lightAt > 0;
                round.lightAt = now + (red ? 1500 + Math.random() * 2000 : 2500 + Math.random() * 3500);
                say({ r: gameNo, k: 'light', red: red });
                setLight(red);
            }
            lights.textContent = round.red ? 'RED LIGHT' : 'GREEN LIGHT';
            lights.className = round.red ? 'red' : '';
            pe.online.worldStop = round.red;
            // a moment to stop, then moving sends you back
            if (round.red && !round.caught && now - round.redAt > 500 && !st.won && pe.moving()) {
                round.caught = true;
                pe.say('You moved on red!');
                var cheat = pe.cheats.invincible;
                pe.cheats.invincible = false;
                pe.kill();
                pe.cheats.invincible = cheat;
            }
        } else pe.online.worldStop = false;
    }

    // ------------------------------------------------ the player strip and chat
    var dockKey = '', chatKey = '';
    function where(pl) {
        if (pl.me) return 'you';
        var s = seenAt[pl.id];
        if (!s || !s.on) return '';
        return s.at === pe.state().level ? '' : 'level ' + (s.at + 1);
    }
    function renderDock() {
        var on = !!(mp && mp.active());
        dock.hidden = !on;
        if (!on) { dockKey = ''; return; }
        var players = mp.players();
        var key = JSON.stringify(players.map(function (p) { return [p.id, p.name, slotOf(p), where(p)]; }));
        if (key === dockKey) return;
        dockKey = key;
        dock.textContent = '';
        players.forEach(function (pl) {
            var w = where(pl);
            dock.appendChild(el('span', { 'class': 'chip' }, [swatch(slotOf(pl)), el('span', { text: cleanText(pl.name, 16) + (w ? ' · ' + w : '') })]));
        });
    }
    var chatLog = byId('chatLog'), chatForm = byId('chatForm'), chatInput = byId('chatInput'), chatSent = [];
    function renderChat() {
        if (!mp || !mp.active()) return;
        var lines = mp.chatLines().slice(-8);
        var key = lines.map(function (l) { return l.k; }).join();
        if (key === chatKey) return;
        chatKey = key;
        if (lines.length) ping('chat');
        chatLog.textContent = '';
        lines.forEach(function (l) {
            var row = el('div', {}, [l.n ? el('b', { text: cleanText(l.n, 16) + ': ' }) : null, el('span', { text: cleanText(l.x, 200) })]);
            chatLog.appendChild(row);
        });
        chatBox.classList.add('fresh');
        clearTimeout(renderChat.t);
        renderChat.t = setTimeout(function () { chatBox.classList.remove('fresh'); }, 9000);
    }
    chatForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var text = cleanText(chatInput.value, LIMITS.chat).trim(), now = Date.now();
        chatSent = chatSent.filter(function (t) { return now - t < 8000; });
        if (text && mp && mp.active()) {
            if (chatSent.length >= 5) { pe.say('Slow down a little'); return; }
            chatSent.push(now);
            mp.chat(text);
            renderChat();
        }
        chatInput.value = '';
        canvas.focus();
    });
    chatInput.addEventListener('focus', function () { chatBox.classList.add('typing'); pe.release(); });
    chatInput.addEventListener('blur', function () { chatBox.classList.remove('typing'); });

    // ------------------------------------------------ keys and touch
    window.addEventListener('keydown', function (e) {
        if (!pe || e.ctrlKey || e.metaKey || e.altKey) return;
        var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
        if (e.key === 'Escape') {
            if (typing) e.target.blur();
            else if (view === 'pause' || (view === 'multi' && round)) close();
            else if (pe.ready() && pe.state().panel) pe.closePanel();
            return;
        }
        if (typing || document.querySelector('.dkn-back')) return;
        if ((e.key === 'q' || e.key === 'Q') && view === 'pause') { e.preventDefault(); close(); return; }
        if (e.key === 'Tab' && mp && mp.active()) { e.preventDefault(); dock.classList.add('board'); return; }
        if (e.key === '/' && mp && mp.active()) { e.preventDefault(); e.stopPropagation(); chatInput.focus(); return; }
        var st = pe.ready() ? pe.state() : null;
        if (!view && st && !st.editing && !st.panel && isAdmin() && !e.repeat) {
            ADMIN.forEach(function (a) { if (a[2] === e.key) toggleAdmin(a[0]); });
        }
    }, true);
    window.addEventListener('keyup', function (e) { if (e.key === 'Tab') dock.classList.remove('board'); });
    window.addEventListener('blur', function () { if (pe) pe.blur(); dock.classList.remove('board'); });

    var coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    function layoutTouch() {
        touch.hidden = !coarse || !!view;
    }
    Array.prototype.forEach.call(touch.querySelectorAll('[data-key]'), function (b) {
        var code = Number(b.getAttribute('data-key'));
        function down(e) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} pe.key(code, true); b.classList.add('down'); }
        function up(e) { e.preventDefault(); pe.key(code, false); b.classList.remove('down'); }
        b.addEventListener('pointerdown', down);
        b.addEventListener('pointerup', up);
        b.addEventListener('pointercancel', up);
        b.addEventListener('lostpointercapture', up);
        b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
    window.addEventListener('touchstart', function () { if (!coarse) { coarse = true; layoutTouch(); } }, { passive: true });

    // ------------------------------------------------ the page
    function logIn() { if (S) S.openNameBox({ onDone: accountChanged }); }
    // as sharp as the screen, and drawn in step with it
    function size() {
        if (!pe) return;
        var w = Math.max(200, window.innerWidth), h = Math.max(200, window.innerHeight);
        var scale = Math.min(2, window.devicePixelRatio || 1);
        pe.size(Math.round(w * scale), Math.round(h * scale), scale);
    }
    var cap = 0, lastDrawn = 0;
    var frameStamp = 0;
    function tick(now) {
        window.requestAnimationFrame(tick);
        frameStamp = now;
        if (cap > 0 && now - lastDrawn < 1000 / cap - 3) return;
        lastDrawn = now;
        P.redraw();
    }
    function ready() {
        starter = cleanGame(pe.demo());
        openShelf();
        pe.skipIntro();
        pe.color(0);
        load(current().game, true);      // waiting behind the menu
        pe.online.frame = frame;
        pe.online.pause = pauseToggle;
        pe.online.died = died;
        pe.online.checkpoint = checkpoint;
        pe.online.hold = hold;
        pe.online.signCheck = signCheck;
        var bar = null;
        try { bar = JSON.parse(store.get('dk.pe.hotbar') || 'null'); } catch (e) {}
        if (Array.isArray(bar)) pe.hotbar(bar);
        // signed in: ready for invites straight away
        if (window.DKMP && !mp && S && S.player) makeSession();
        setInterval(function () {
            store.set('dk.pe.hotbar', JSON.stringify(pe.hotbar()));
            if (window.DKMP && !mp && S && S.player) makeSession();
            askOnline();
        }, 2000);
        size();
        setInterval(function () { capture(); renderDock(); renderChat(); }, 1000);
        setInterval(function () { if (view === 'multi' && mp && !mp.active()) refreshParties(); }, 4000);
        window.addEventListener('pagehide', capture);
        // (a tab in the background draws nothing, but a host still has to run the round)
        setInterval(function () { if (Date.now() - framedAt > 400) frame(); }, 250);
        if (S) S.on(accountChanged);
        accountChanged();
        startCloud();
        var link = /[?&]party=([\w-]{1,32})/.exec(location.search), pass = /[?&]invite=([\w-]{1,32})/.exec(location.search);
        if (link && pass && window.DKMP && mp) {
            // an invite from a friend or from DASH: a Join button, nothing happens by itself
            show('home');
            gotInvite({ from: 'A player', name: 'their party', party: link[1], token: pass[1] });
            // (once: reloading later shouldn't bring the old invite back)
            window.history.replaceState(null, '', location.pathname);
        } else if (link) openMulti(link[1]);
        else show('home');
    }

    if (!window.Processing || !window.DKPlatformer) {
        status('The game didn’t load. Reload the page to try again.');
        return;
    }
    var sketch = new window.Processing.Sketch(function (p) {
        P = p;
        p.size(Math.max(200, window.innerWidth), Math.max(200, window.innerHeight));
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
    // the screen's own rate is the limit; a lower one can be picked in Settings
    pe.online.frameRate = function (n) { cap = n; };
    pe.online.now = function () { return frameStamp || performance.now(); };     // (steadier than millis())
    pe.useScreenRate();
    startSound();
    P.noLoop();
    window.requestAnimationFrame(tick);
    // Khan Academy passes Backspace on; Processing.js 1.4.8 drops it
    canvas.addEventListener('keydown', function (e) { if (e.key === 'Backspace') { e.preventDefault(); P.keyCode = 8; P.keyPressed(); } });
    canvas.addEventListener('mousedown', function () { canvas.focus(); });
    // Processing.js only learns where the mouse is when it moves, which a tap doesn't
    function aim(e) { var r = canvas.getBoundingClientRect(); P.mouseX = e.clientX - r.left; P.mouseY = e.clientY - r.top; }
    canvas.addEventListener('pointerdown', aim);
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('resize', size);
    byId('homeBtn').addEventListener('click', function () { if (mp && mp.active()) openMulti(); else { capture(); show('home'); } });
    byId('pauseBtn').addEventListener('click', function () { if (view === 'pause') close(); else { capture(); show('pause'); } });
    byId('chatBtn').addEventListener('click', function () { chatInput.focus(); });
    byId('accountBtn').addEventListener('click', function () {
        if (S && S.player) window.open('../account/', '_blank', 'noopener'); else logIn();
    });
    var waiting = setInterval(function () {
        if (!pe.ready() && pe.state().screen !== 'intro') return;
        clearInterval(waiting);
        ready();
    }, 100);
})();
