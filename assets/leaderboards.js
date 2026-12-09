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

    // [2026-12-08] every game's second board: playtime and deaths (all time and the last 7
    // days), and a page of the game's own (Wumpus Hunt's rooms, Maze Man 2's mazes)
    function stats(g, extra) {
        var pages = [
            { name: 'Playtime', kind: 'dur', cols: cols([g + '-play', g + '-play7'], ['All time', 'Last 7 days']) },
            { name: 'Deaths', kind: 'num', cols: cols([g + '-deaths', g + '-deaths7'], ['All time', 'Last 7 days']) }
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

    function Board(set, host) {
        var b = this, page = 0, gen = 0, data = null, per = 0;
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
        };

        function table(cs, boards) {
            var most = 0;
            boards.forEach(function (bd) { most = Math.max(most, bd.rows.length); });
            var h = '<div class="lb-table" style="--cols: ' + cs.length + '"><div class="lb-cols lb-colhead"><div>#</div>' +
                cs.map(function (c) { return '<div>' + esc(c[1]) + '</div>'; }).join('') + '</div><div class="lb-scroll">';
            if (!most) h += '<div class="lb-empty">No scores yet. Be the first!</div>';
            for (var r = 0; r < most; r++) {
                h += '<div class="lb-cols lb-row' + (r < 3 ? ' top' + (r + 1) : '') + '"><div class="rk">' + (r + 1) + '</div>';
                boards.forEach(function (bd) {
                    var row = bd.rows[r];
                    if (!row) { h += '<div class="cell"></div>'; return; }
                    var role = ROLES[row.role] || '';
                    h += '<div class="cell' + (row.me ? ' is-me' : '') + '" data-full="' + esc(row.name + (role ? ' (' + role + ')' : '')) + '">' +
                        '<div class="in"><span class="nm' + (LASER[String(row.name).toLowerCase()] ? ' laser' : '') + '">' + esc(row.name) + '</span>' + (role ? '<i class="lb-role ' + esc(row.role) + '">' + role + '</i>' : '') +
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

    function render(el, slug) {
        var sets = SETS[slug] || [];
        el.innerHTML = '';
        el.classList.add('lb-boards');
        sets.forEach(function (s) { new Board(s, el); });
        live = live.filter(function (b) { return b.el.isConnected; });
    }

    window.DKBoards = {
        has: function (slug) { return !!SETS[slug]; },
        render: render,
        SETS: SETS
    };
})();
