/* ==========================================================================
   D&K LEADERBOARDS: each game's boards, drawn the same on the Leaderboard page
   (leaderboard/) and at the bottom of each game's own page (game-page.js).
   The scores come from the scores server through dk-scores.js (load it first).

     DKBoards.has(slug)              true if the game (its games/<slug> folder) has boards
     DKBoards.render(el, slug)       draws the game's boards into el; returns
                                     { search(text) } (shows only matching names)

   A board has pages (the small arrows by its title); a page has columns, each
   one board on the server (its id) with its own ranks. Adding a game's boards:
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

    // kind: how the scores read. time: 12.34s / 1:02.34; dur: 3h 05m; num: as is
    var SETS = {
        'dash-parkour': [
            { title: 'Speedrun Times', kind: 'time', note: 'Only players who have beaten DASH Parkour show here.', pages: [
                { name: 'Area totals', cols: cols(['dash-a1', 'dash-a2', 'dash-a3', 'dash-ax'], ['Area 1', 'Area 2', 'Area 3', 'Area X']),
                  sub: 'Each area’s total is the sum of a player’s best times on its 4 levels.' },
                dashArea(0), dashArea(1), dashArea(2), dashArea(3),
                { name: 'Full game', cols: [['dash-total', 'Full game']], sub: 'The sum of a player’s best time on every level.' }
            ] },
            { title: 'Playtime', kind: 'dur', pages: [
                { cols: cols(['dash-play', 'dash-play7'], ['All time', 'Last 7 days']) }
            ] }
        ],
        'generic': [
            { title: 'Speedrun Times', kind: 'time', pages: [
                { name: 'Total', cols: [['gp-total', 'Total time']], sub: 'The sum of a player’s best level times, once all 9 levels have one.' },
                levels('gp-', 1, 3), levels('gp-', 4, 6), levels('gp-', 7, 9)
            ] }
        ],
        'path-of-light': [
            { title: 'Speedrun Times', kind: 'time', pages: [
                { name: 'Total', cols: [['pol-total', 'Total time']], sub: 'One go, start to finish.' },
                levels('pol-', 1, 3), levels('pol-', 4, 6), levels('pol-', 7, 9)
            ] }
        ],
        'maze-man-2': [
            { title: 'Highest Level Reached', kind: 'num', pages: [{ cols: [['maze', 'Level']] }] }
        ],
        'wumpus-hunt': [
            { title: 'Longest Win Streak', kind: 'num', pages: [{ cols: [['wumpus', 'Points']] }] }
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
        return String(v);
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

    var ARROW_L = '&lsaquo;', ARROW_R = '&rsaquo;';

    function Board(set, host) {
        var b = this, page = 0, gen = 0, data = null, query = '', per = 0;
        b.el = document.createElement('div');
        b.el.className = 'lb-board';
        host.appendChild(b.el);
        var many = set.pages.length > 1;
        b.el.innerHTML =
            '<div class="lb-board-head"><h3>' + esc(set.title) + '</h3>' +
            (many ? '<div class="lb-pager"><button type="button" class="lb-arrow" data-step="-1" aria-label="Previous page">' + ARROW_L + '</button>' +
                '<span class="lb-pname"></span><button type="button" class="lb-arrow" data-step="1" aria-label="Next page">' + ARROW_R + '</button></div>' : '') +
            '</div>' +
            (set.note ? '<p class="lb-note">' + esc(set.note) + '</p>' : '') +
            '<p class="lb-sub" hidden></p>' +
            '<div class="lb-me" aria-live="polite"></div>' +
            '<div class="lb-tables"></div>';
        var E = {
            pname: b.el.querySelector('.lb-pname'),
            sub: b.el.querySelector('.lb-sub'),
            me: b.el.querySelector('.lb-me'),
            tables: b.el.querySelector('.lb-tables')
        };
        b.el.querySelectorAll('[data-step]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var n = set.pages.length;
                page = (page + Number(btn.getAttribute('data-step')) + n) % n; // (round and round)
                b.draw();
            });
        });

        b.draw = function () {
            var pg = set.pages[page], my = ++gen;
            if (E.pname) E.pname.innerHTML = esc(pg.name || '') + ' <span class="count">' + (page + 1) + ' / ' + set.pages.length + '</span>';
            E.sub.textContent = pg.sub || '';
            E.sub.hidden = !pg.sub;
            if (!window.DKScores) { E.me.textContent = 'The leaderboards can’t be reached right now.'; return; }
            if (!data) E.tables.innerHTML = '<div class="lb-wait">Loading…</div>';
            Promise.all(pg.cols.map(function (c) { return fetchBoard(c[0]); })).then(function (all) {
                if (my !== gen) return;
                data = { pg: pg, all: all };
                per = 0;
                b.fit();
                b.drawMe();
            }, function () {
                if (my !== gen) return;
                data = null;
                E.me.textContent = '';
                E.tables.innerHTML = '<div class="lb-wait">The leaderboards can’t be reached right now. Try again in a little while.</div>';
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
            b.search(query);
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
                    h += '<div class="cell' + (row.me ? ' is-me' : '') + '" data-n="' + esc(String(row.name).toLowerCase()) + '">' +
                        '<span class="nm">' + esc(row.name) + '</span><span class="tm">' + esc(fmt(set.kind, row.s)) + '</span></div>';
                });
                h += '</div>';
            }
            return h + '</div></div>';
        }

        // the line under the title: where you are (and a time of yours waiting, or denied)
        b.drawMe = function () {
            var S = window.DKScores, p = S.player, pg = data.pg, all = data.all;
            if (!p) { E.me.innerHTML = 'Set a username in any D&amp;K game to see yourself here.'; return; }
            var at = -1;
            for (var i = 0; i < all.length; i++) if (all[i].me) { at = i; break; }
            var h = 'You (<b>' + esc(p.name) + '</b>): ';
            if (at < 0) h += 'not on ' + (pg.cols.length > 1 ? 'these boards' : 'this board') + ' yet';
            else {
                var me = all[at].me;
                h += '<b>#' + num(me.r) + '</b>' + (pg.cols.length > 1 ? ' in ' + esc(pg.cols[at][1]) : '') +
                    ' &middot; better than <b>' + me.betterThan + '%</b> of ' + num(me.of) + ' player' + (me.of === 1 ? '' : 's');
            }
            var more = [], notWon = false;
            all.forEach(function (bd, k) {
                var what = pg.cols.length > 1 ? ' on ' + esc(pg.cols[k][1]) : '';
                if (bd.pending) more.push('<span class="lb-tag">Pending</span> your ' + esc(fmt(set.kind, bd.pending.s)) + what + ': Digits or Kineto watch it first');
                if (bd.denied) more.push('<span class="lb-tag no">Denied</span> your ' + esc(fmt(set.kind, bd.denied.s)) + what + (bd.denied.why ? ' (' + esc(bd.denied.why) + ')' : ''));
                if (bd.notWon) notWon = true;
            });
            if (notWon) more.push('Your times show here once you beat the game.');
            E.me.innerHTML = h + (more.length ? '<span class="lb-more">' + more.join('<br>') + '</span>' : '');
        };

        // only the rows with a matching name (the rest of the row's names dimmed)
        b.search = function (q) {
            query = String(q || '').trim().toLowerCase();
            var none = !!query;
            E.tables.querySelectorAll('.lb-row').forEach(function (row) {
                var hit = false;
                row.querySelectorAll('.cell[data-n]').forEach(function (c) {
                    var m = !!query && c.getAttribute('data-n').indexOf(query) >= 0;
                    c.classList.toggle('is-hit', m);
                    c.classList.toggle('is-dim', !!query && !m);
                    if (m) hit = true;
                });
                row.hidden = !!query && !hit;
                if (hit) none = false;
            });
            E.tables.querySelectorAll('.lb-none').forEach(function (n) { n.remove(); });
            if (none && data) E.tables.insertAdjacentHTML('beforeend', '<div class="lb-wait lb-none">No one called &ldquo;' + esc(q) + '&rdquo; on ' + (data.pg.cols.length > 1 ? 'these boards' : 'this board') + '.</div>');
        };

        live.push(b);
        b.draw();
    }

    function render(el, slug) {
        var sets = SETS[slug] || [];
        el.innerHTML = '';
        el.classList.add('lb-boards');
        var boards = sets.map(function (s) { return new Board(s, el); });
        live = live.filter(function (b) { return b.el.isConnected; });
        return {
            search: function (q) { boards.forEach(function (b) { b.search(q); }); }
        };
    }

    window.DKBoards = {
        has: function (slug) { return !!SETS[slug]; },
        render: render,
        SETS: SETS
    };
})();
