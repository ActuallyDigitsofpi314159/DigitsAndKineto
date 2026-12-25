/* ==========================================================================
   D&K LEADERBOARDS: each game's boards, drawn the same on the Leaderboard page
   (leaderboard/) and at the bottom of each game's own page (game-page.js).
   The scores come from the scores server through dk-scores.js (load it first).

     DKBoards.has(slug)              true if the game (its games/<slug> folder) has boards
     DKBoards.render(el, slug)       draws the game's boards into el

   A board has pages (the row of page tabs under its title, scrolling sideways; the
   first page, the total time, opens first); a page has columns, each one board on
   the server (its id) with its own ranks. A name shows a DEV or HELPER tag, and
   the full name and tags on hover when it's cut off. Adding a game's boards:
   add it to SETS below, with the server's board ids (dash-server/scores-server.js).
   ========================================================================== */
(function () {
    'use strict';
    if (window.DKBoards) return;

    function cols(ids, names) { return ids.map(function (id, i) { return [id, names[i]]; }); }
    function levels(pre, from, to) {
        var c = [];
        for (var i = from; i <= to; i++) c.push([pre + i, 'Level ' + i]);
        return { name: 'Levels ' + from + '-' + to, cols: c };
    }
    var AREAS = ['1', '2', '3', 'X'];
    function dashArea(k) {
        var a = AREAS[k], c = [];
        for (var q = 0; q < 4; q++) c.push(['dash-' + (k * 4 + q + 1), a + '-' + (q + 1)]);
        return { name: 'Area ' + a, cols: c, sub: k === 3 ? 'X-4’s time includes the final chase.' : '' };
    }

    // [2026-12-08] every game's second board: playtime and deaths (all time and [2026-12-12]
    // this week: Sunday to Saturday, from nothing every Sunday; it was the last 7 days), and a
    // page of the game's own (Wumpus Hunt's rooms, Maze Man 2's mazes)
    function stats(g, extra) {
        var pages = [
            { name: 'Playtime', kind: 'dur', cols: cols([g + '-play', g + '-play7'], ['All time', 'This week']) },
            { name: 'Deaths', kind: 'num', cols: cols([g + '-deaths', g + '-deaths7'], ['All time', 'This week']) }
        ];
        if (extra) pages.push(extra);
        return { title: 'Playtime & Stats', kind: 'num', pages: pages };
    }
    // kind: how the scores read (a page can have its own). time: 12.34s / 1:02.34; dur: 3h 05m; num: as is
    var SETS = {
        'dash-parkour': [
            { title: 'Speedrun Times', kind: 'time', pages: [
                { name: 'Full game', cols: [['dash-total', 'Full game']], sub: 'The sum of a player’s best time on every level.' },
                { name: 'Area totals', cols: cols(['dash-a1', 'dash-a2', 'dash-a3', 'dash-ax'], ['Area 1', 'Area 2', 'Area 3', 'Area X']),
                  sub: 'Each area’s total is the sum of a player’s best times on its 4 levels.' },
                dashArea(0), dashArea(1), dashArea(2), dashArea(3)
            ] },
            stats('dash')
        ],
        'generic': [
            { title: 'Speedrun Times', kind: 'time', pages: [
                { name: 'Total', cols: [['gp-total', 'Total time']], sub: 'The sum of a player’s best level times, once all 9 levels have one.' },
                levels('gp-', 1, 3), levels('gp-', 4, 6), levels('gp-', 7, 9)
            ] },
            stats('gp')
        ],
        'path-of-light': [
            { title: 'Speedrun Times', kind: 'time', pages: [
                { name: 'Total', cols: [['pol-total', 'Total time']], sub: 'One go, start to finish.' },
                levels('pol-', 1, 3), levels('pol-', 4, 6), levels('pol-', 7, 9)
            ] },
            stats('pol')
        ],
        'fph': [
            { title: 'Speedrun Time', kind: 'time', pages: [{ cols: [['fph', 'Fastest time']], sub: 'Start to portal, by the game’s own timer.' }] },
            stats('fph')
        ],
        'maze-man-2': [
            { title: 'Highest Level Reached', kind: 'num', pages: [{ cols: [['maze', 'Level']] }] },
            stats('maze', { name: 'Mazes entered', kind: 'num', cols: [['maze-mazes', 'All time']] })
        ],
        'wumpus-hunt': [
            { title: 'Longest Win Streak', kind: 'num', pages: [{ cols: [['wumpus', 'Points']] }] },
            stats('wumpus', { name: 'Rooms entered', kind: 'num', cols: [['wumpus-rooms', 'All time']] })
        ]
    };

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function fmt(kind, v) {
        var S = window.DKScores;
        if (kind === 'time') return S.time(v);
        if (kind === 'dur') return S.dur(v);
        return num(v);
    }
    function num(n) { return Number(n).toLocaleString('en-US'); }

    // the server's boards, kept a minute (one request per board, however many show it)
    var cache = {};
    function fetchBoard(id) {
        var c = cache[id];
        if (c && Date.now() - c.at < 60000) return c.p;
        var p = window.DKScores.board(id, 100);
        cache[id] = { at: Date.now(), p: p };
        p.catch(function () { if (cache[id] && cache[id].p === p) delete cache[id]; });
        return p;
    }
    // a new name (or none): every board again
    if (window.DKScores && window.DKScores.on) window.DKScores.on(function () { cache = {}; drawAll(); });

    var live = [];
    function drawAll() { live.forEach(function (b) { if (b.el.isConnected) b.draw(); }); }
    var resizeTimer = 0;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () { live.forEach(function (b) { if (b.el.isConnected) b.fit(); }); }, 150);
    });

    var ROLES = { dev: 'DEV', helper: 'HELPER' };
    // [2026-12-08] lazerman1: a red laser underline, and a glowing beam that sweeps across
    // the name every few seconds (the same as in DASH Parkour)
    var LASER = { lazerman1: true };
    // [2026-12-12] FILIPE (a helper): bold and golden, and a soft shine sweeps across it every
    // few seconds (the same as in DASH Parkour)
    var GOLD = { filipe: true };
    var PICKLE = { pickles23: true }; // [2026-12-25]
    // [2026-12-09] Digitsofpi's and Kineto's names: glowing, in their colours (red, blue),
    // the letters swaying a little as if alive; near the mouse Digits's letters push away
    // from it and Kineto's lean in towards it, and both settle back once it's gone
    var ALIVE = { digitsofpi: 'digits', kineto: 'kineto' };
    function nameHtml(row) {
        var kind = row.role === 'dev' && ALIVE[String(row.dev || '').toLowerCase()];
        if (kind) {
            var ch = Array.from(String(row.name)).map(function (c, i) {
                return '<span class="ch" style="--i:' + i + '"><span>' + esc(c) + '</span></span>';
            }).join('');
            return '<span class="nm alive ' + kind + '" aria-label="' + esc(row.name) + '">' + ch + '</span>';
        }
        if (LASER[String(row.name).toLowerCase()]) return '<span class="nm"><span class="lz">' + esc(row.name) + '</span></span>';
        if (PICKLE[String(row.name).toLowerCase()]) return '<span class="nm"><span class="pkl">' + esc(row.name) + '</span></span>';
        if (GOLD[String(row.name).toLowerCase()]) return '<span class="nm"><span class="gold">' + esc(row.name) + '</span></span>';
        return '<span class="nm">' + esc(row.name) + '</span>';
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
    // a name cut off (...): its full name and tags on hover
    document.addEventListener('mouseover', function (e) {
        var c = e.target.closest && e.target.closest('.lb-row .cell[data-full]');
        if (!c) return;
        var nm = c.querySelector('.nm');
        if (nm && nm.scrollWidth > nm.clientWidth + 1) c.title = c.getAttribute('data-full');
        else c.removeAttribute('title');
    });
    // (the fade between pages: none for those who'd rather no motion)
    var FADE_MS = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160;

    // go (optional): { page, board, name }: open on that page, and once drawn light up that
    // board's column and that player's place on it ([2026-12-09] the page's search)
    function Board(set, host, go) {
        var b = this, page = go && go.page > 0 && go.page < set.pages.length ? go.page : 0, gen = 0, data = null, per = 0;
        b.el = document.createElement('div');
        b.el.className = 'lb-board';
        host.appendChild(b.el);
        var many = set.pages.length > 1;
        b.el.innerHTML =
            '<div class="lb-board-head"><h3>' + esc(set.title) + '</h3></div>' +
            (many ? '<div class="lb-pages" role="tablist">' + set.pages.map(function (pg, i) {
                return '<button type="button" class="lb-page" role="tab" data-page="' + i + '">' + esc(pg.name || 'Page ' + (i + 1)) + '</button>';
            }).join('') + '</div>' : '') +
            (set.note ? '<p class="lb-note">' + esc(set.note) + '</p>' : '') +
            '<p class="lb-sub" hidden></p>' +
            '<div class="lb-me" aria-live="polite"></div>' +
            '<div class="lb-tables"></div>';
        var E = {
            pages: b.el.querySelector('.lb-pages'),
            sub: b.el.querySelector('.lb-sub'),
            me: b.el.querySelector('.lb-me'),
            tables: b.el.querySelector('.lb-tables')
        };
        // "Log in": the account box (the boards show the player once they're logged in)
        E.me.addEventListener('click', function (e) {
            if (e.target.closest('.lb-login') && window.DKScores && window.DKScores.openNameBox) window.DKScores.openNameBox({ color: getComputedStyle(E.me).getPropertyValue('--game-color').trim() || undefined });
        });
        // a page tab: the board fades out, that page fades in
        var turnTimer = 0;
        if (E.pages) E.pages.addEventListener('click', function (e) {
            var btn = e.target.closest('.lb-page');
            if (!btn) return;
            var to = Number(btn.getAttribute('data-page'));
            if (to === page) return;
            page = to;
            markPage();
            b.el.classList.add('is-turning');
            clearTimeout(turnTimer);
            turnTimer = setTimeout(b.draw, FADE_MS);
        });
        // the open page's tab lit, and scrolled into view in its row
        function markPage() {
            if (!E.pages) return;
            E.pages.querySelectorAll('.lb-page').forEach(function (btn, i) {
                btn.classList.toggle('is-on', i === page);
                btn.setAttribute('aria-selected', i === page ? 'true' : 'false');
                if (i === page) {
                    var l = btn.offsetLeft - E.pages.offsetLeft, r = l + btn.offsetWidth;
                    if (l < E.pages.scrollLeft) E.pages.scrollLeft = l - 8;
                    else if (r > E.pages.scrollLeft + E.pages.clientWidth) E.pages.scrollLeft = r - E.pages.clientWidth + 8;
                }
            });
        }
        function shown() { b.el.classList.remove('is-turning'); }
        // the search's pick: its column and the player's cell lit for a few seconds, and in view
        function light(g) {
            var tables = E.tables.querySelectorAll('.lb-table'), at = null;
            tables.forEach(function (t) {
                t.querySelectorAll('.lb-colhead > div[data-b]').forEach(function (hd) {
                    if (hd.getAttribute('data-b') !== g.board) return;
                    hd.classList.add('lb-hit');
                    at = at || hd;
                    var col = Array.prototype.indexOf.call(hd.parentNode.children, hd);
                    if (!g.name) return;
                    t.querySelectorAll('.lb-row').forEach(function (row) {
                        var c = row.children[col];
                        if (c && c.getAttribute('data-n') === String(g.name).toLowerCase()) { c.classList.add('lb-hit'); at = c; }
                    });
                });
            });
            if (!at) at = b.el;
            var sc = at.closest('.lb-scroll');
            if (sc && at !== b.el) sc.scrollTop = Math.max(0, at.offsetTop - sc.offsetTop - sc.clientHeight / 2);
            try { at.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { at.scrollIntoView(); }
            setTimeout(function () { E.tables.querySelectorAll('.lb-hit').forEach(function (x) { x.classList.remove('lb-hit'); }); }, 4000);
        }

        b.draw = function () {
            var pg = set.pages[page], my = ++gen;
            markPage();
            E.sub.textContent = pg.sub || '';
            E.sub.hidden = !pg.sub;
            if (!window.DKScores) { E.me.textContent = 'The leaderboards can’t be reached right now.'; shown(); return; }
            if (!data) E.tables.innerHTML = '<div class="lb-wait">Loading…</div>';
            Promise.all(pg.cols.map(function (c) { return fetchBoard(c[0]); })).then(function (all) {
                if (my !== gen) return;
                data = { pg: pg, all: all };
                per = 0;
                b.fit();
                b.drawMe();
                shown();
            }, function () {
                if (my !== gen) return;
                data = null;
                E.me.textContent = '';
                E.tables.innerHTML = '<div class="lb-wait">The leaderboards can’t be reached right now. Try again in a little while.</div>';
                shown();
            });
        };

        // four columns, or two at a time when four don't fit
        b.fit = function () {
            if (!data) return;
            var n = data.pg.cols.length;
            var w = E.tables.clientWidth || host.clientWidth || 800;
            var want = n >= 4 && (w - 30) / n < 70 ? 2 : n; // (about 70 px a column at least)
            if (want === per) return;
            per = want;
            var html = '';
            for (var i = 0; i < n; i += per) html += table(data.pg.cols.slice(i, i + per), data.all.slice(i, i + per));
            E.tables.innerHTML = html;
            aliveFind(E.tables);
            if (go) { var g0 = go; go = null; light(g0); }
        };

        function table(cs, boards) {
            var most = 0;
            boards.forEach(function (bd) { most = Math.max(most, bd.rows.length); });
            var h = '<div class="lb-table" style="--cols: ' + cs.length + '"><div class="lb-cols lb-colhead"><div>#</div>' +
                cs.map(function (c) { return '<div data-b="' + esc(c[0]) + '">' + esc(c[1]) + '</div>'; }).join('') + '</div><div class="lb-scroll">';
            if (!most) h += '<div class="lb-empty">No scores yet. Be the first!</div>';
            for (var r = 0; r < most; r++) {
                h += '<div class="lb-cols lb-row' + (r < 3 ? ' top' + (r + 1) : '') + '"><div class="rk">' + (r + 1) + '</div>';
                boards.forEach(function (bd) {
                    var row = bd.rows[r];
                    if (!row) { h += '<div class="cell"></div>'; return; }
                    var role = ROLES[row.role] || '';
                    h += '<div class="cell' + (row.me ? ' is-me' : '') + '" data-n="' + esc(String(row.name).toLowerCase()) + '" data-full="' + esc(row.name + (role ? ' (' + role + ')' : '')) + '">' +
                        '<div class="in">' + nameHtml(row) + (role ? '<i class="lb-role ' + esc(row.role) + (row.dev ? ' ' + esc(String(row.dev).toLowerCase()) : '') + '">' + role + '</i>' : '') +
                        '<span class="tm">' + esc(fmt(data.pg.kind || set.kind, row.s)) + '</span></div></div>';
                });
                h += '</div>';
            }
            return h + '</div></div>';
        }

        // the line under the title: where you are (and a time of yours waiting, or denied)
        b.drawMe = function () {
            var S = window.DKScores, p = S.player, pg = data.pg, all = data.all;
            if (!p) { E.me.innerHTML = '<button type="button" class="lb-login">Log in</button> to your D&amp;K account to see yourself here.'; return; }
            var at = -1;
            for (var i = 0; i < all.length; i++) if (all[i].me) { at = i; break; }
            var h = 'You (<b>' + esc(p.name) + '</b>): ';
            if (at < 0) h += 'not on ' + (pg.cols.length > 1 ? 'these boards' : 'this board') + ' yet';
            else {
                var me = all[at].me;
                h += '<b>#' + num(me.r) + '</b>' + (pg.cols.length > 1 ? ' in ' + esc(pg.cols[at][1]) : '') +
                    ' &middot; better than <b>' + me.betterThan + '%</b> of ' + num(me.of) + ' player' + (me.of === 1 ? '' : 's');
            }
            var more = [];
            all.forEach(function (bd, k) {
                var what = pg.cols.length > 1 ? ' on ' + esc(pg.cols[k][1]) : '';
                if (bd.pending) more.push('<span class="lb-tag">Pending</span> your ' + esc(fmt(pg.kind || set.kind, bd.pending.s)) + what + ': Digits or Kineto watch it first');
                if (bd.denied) more.push('<span class="lb-tag no">Denied</span> your ' + esc(fmt(pg.kind || set.kind, bd.denied.s)) + what + (bd.denied.why ? ' (' + esc(bd.denied.why) + ')' : ''));
            });
            E.me.innerHTML = h + (more.length ? '<span class="lb-more">' + more.join('<br>') + '</span>' : '');
        };

        live.push(b);
        b.draw();
    }

    // go (optional): { set, page, board, name }: see Board
    function render(el, slug, go) {
        var sets = SETS[slug] || [];
        el.innerHTML = '';
        el.classList.add('lb-boards');
        sets.forEach(function (s, i) { new Board(s, el, go && go.set === i ? go : null); });
        live = live.filter(function (b) { return b.el.isConnected; });
    }

    // where a board is: { set, page, col names } (the search)
    function where(slug, board) {
        var sets = SETS[slug] || [];
        for (var i = 0; i < sets.length; i++) for (var j = 0; j < sets[i].pages.length; j++) {
            var pg = sets[i].pages[j];
            for (var k = 0; k < pg.cols.length; k++) if (pg.cols[k][0] === board) return { set: i, page: j, title: sets[i].title, pageName: pg.name || '', col: pg.cols[k][1], kind: pg.kind || sets[i].kind };
        }
        return null;
    }
    window.DKBoards = {
        has: function (slug) { return !!SETS[slug]; },
        render: render,
        where: where,
        nameHtml: nameHtml,
        alive: aliveFind,
        fmt: function (kind, s) { return fmt(kind, s); },
        SETS: SETS
    };
})();
