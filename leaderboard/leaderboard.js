/* ==========================================================================
   LEADERBOARD PAGE: a tab for every game with boards (in the website's order,
   games/games.js), the open game's cover, PLAY and description, and its boards
   (assets/leaderboards.js). The open game is in the address (#dash-parkour).
   ========================================================================== */
(function () {
    'use strict';

    var strip = document.getElementById('lb-strip');
    var panel = document.getElementById('lb-panel');
    var search = document.getElementById('lb-search');
    var hint = document.getElementById('lb-search-hint');
    var games = [], open = 0, fadeTimer = 0;
    var FADE_MS = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160;

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    var CURVE = '<svg viewBox="0 0 70 52" aria-hidden="true"><path d="M4 44 C 30 46, 52 34, 58 8" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M47 14 L58 6 L63 19" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    // every game's tab in a row that scrolls sideways; the open one lit and scrolled
    // to the middle
    function drawTabs() {
        strip.innerHTML = games.map(function (g, i) {
            return '<button type="button" class="lb-tab' + (i === open ? ' is-on' : '') + '" data-i="' + i + '"' +
                (i === open ? ' aria-current="true"' : '') + ' style="--game-color: ' + esc(g.color) + '">' + esc(g.title) + '</button>';
        }).join('');
        var on = strip.querySelector('.lb-tab.is-on');
        if (on && strip.scrollWidth > strip.clientWidth) {
            var to = on.offsetLeft - strip.offsetLeft - (strip.clientWidth - on.offsetWidth) / 2;
            try { strip.scrollTo({ left: to, behavior: strip.dataset.drawn ? 'smooth' : 'auto' }); } catch (e) { strip.scrollLeft = to; }
        }
        strip.dataset.drawn = '1';
    }

    // another game: the tabs move at once, and the open tab's top and the panel's edge
    // take its colour together; the panel's insides fade out and the new ones in
    function showGame(i, go, force) {
        var to = (i + games.length) % games.length;
        if (to === open && !force && panel.querySelector('.lb-host')) return;
        open = to;
        drawTabs();
        panel.style.setProperty('--edge', games[open].color);
        try { history.replaceState(null, '', '#' + games[open].slug); } catch (e) {}
        if (!panel.querySelector('.lb-host')) { fill(go); return; }
        panel.classList.add('is-fading');
        clearTimeout(fadeTimer);
        fadeTimer = setTimeout(function () { fill(go); panel.classList.remove('is-fading'); }, FADE_MS);
    }
    function fill(go) {
        var g = games[open];
        panel.style.setProperty('--game-color', g.color);
        panel.style.setProperty('--edge', g.color);
        panel.innerHTML =
            '<a class="lb-play lb-play-small" href="' + esc(g.page) + '"><span class="word">PLAY</span><span class="lb-play-name">' + esc(g.title) + '</span></a>' +
            '<div class="lb-side">' +
                '<a class="lb-cover" href="' + esc(g.page) + '"><img src="' + esc(g.cover) + '" alt="' + esc(g.title) + '"></a>' +
                '<a class="lb-play" href="' + esc(g.page) + '"><span class="word">PLAY</span>' + CURVE + '</a>' +
                '<p class="lb-desc">' + esc(g.description) + '</p>' +
            '</div>' +
            '<div class="lb-host"></div>';
        window.DKBoards.render(panel.querySelector('.lb-host'), g.slug, go || undefined);
    }

    // [2026-12-09] the search: games, their boards' pages and single boards ("2-4",
    // "deaths", "area x", "last 7 days"...), and players (the scores server: by name, or
    // "dev" / "helper"), in a list under it. A pick opens that game's tab, at that page,
    // and lights up the board's column and the player's place on it.
    function show(i, go) {
        return showGame(i, go);
    }
    var list = document.createElement('div');
    list.className = 'lb-results';
    list.id = 'lb-results';
    list.setAttribute('role', 'listbox');
    list.hidden = true;
    search.closest('.lb-search-row').appendChild(list);
    search.setAttribute('aria-controls', 'lb-results');
    search.setAttribute('aria-autocomplete', 'list');
    var results = [], sel = -1, searchTimer = 0, askGen = 0;
    function index() {
        var out = [];
        games.forEach(function (g, gi) {
            out.push({ kind: 'Game', text: g.title, sub: g.shortDescription || '', hay: g.title + ' ' + (g.shortDescription || ''), gi: gi });
            (window.DKBoards.SETS[g.slug] || []).forEach(function (set, si) {
                set.pages.forEach(function (pg, pi) {
                    if (pg.name) out.push({ kind: 'Page', text: pg.name, sub: g.title + ' · ' + set.title, hay: g.title + ' ' + set.title + ' ' + pg.name, gi: gi, go: { set: si, page: pi } });
                    pg.cols.forEach(function (c) {
                        if (pg.cols.length < 2 && c[1] === pg.name) return; // (the page says it already)
                        out.push({ kind: 'Board', text: c[1], sub: g.title + ' · ' + set.title + (pg.name ? ' · ' + pg.name : ''), hay: g.title + ' ' + set.title + ' ' + (pg.name || '') + ' ' + c[1], gi: gi, go: { set: si, page: pi, board: c[0] } });
                    });
                });
                if (set.title) out.push({ kind: 'Board', text: set.title, sub: g.title, hay: g.title + ' ' + set.title, gi: gi, go: { set: si, page: 0 } });
            });
        });
        return out;
    }
    var IDX = null;
    // every word typed is in it; better: the title starts with what's typed, then a word
    // of it does, then games before pages before boards
    function score(e, q, words) {
        var hay = e.hay.toLowerCase(), t = e.text.toLowerCase();
        for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) < 0) return -1;
        var sc = t === q ? 50 : t.indexOf(q) === 0 ? 40 : (' ' + t).indexOf(' ' + q) >= 0 ? 30 : 10;
        return sc + (e.kind === 'Game' ? 3 : e.kind === 'Page' ? 2 : 1);
    }
    function drawResults() {
        if (!results.length) { list.hidden = true; search.removeAttribute('aria-activedescendant'); return; }
        list.innerHTML = results.map(function (r, i) {
            return '<button type="button" class="lb-res' + (i === sel ? ' is-sel' : '') + '" role="option" id="lb-res-' + i + '" data-i="' + i + '"' + (i === sel ? ' aria-selected="true"' : '') + '>' +
                '<span class="lb-res-kind">' + esc(r.kind) + '</span>' +
                '<span class="lb-res-main">' + (r.html || esc(r.text)) + '</span>' +
                (r.sub ? '<span class="lb-res-sub">' + esc(r.sub) + '</span>' : '') + '</button>';
        }).join('');
        list.hidden = false;
        if (window.DKBoards.alive) window.DKBoards.alive(list);
        if (sel >= 0) search.setAttribute('aria-activedescendant', 'lb-res-' + sel); else search.removeAttribute('aria-activedescendant');
    }
    function find() {
        clearTimeout(searchTimer);
        var q = search.value.trim().toLowerCase();
        sel = -1;
        if (!q || !games.length) { results = []; hint.textContent = ''; drawResults(); return; }
        IDX = IDX || index();
        var words = q.split(/\s+/);
        var local = IDX.map(function (e) { return { e: e, s: score(e, q, words) }; })
            .filter(function (x) { return x.s >= 0; })
            .sort(function (a, b) { return b.s - a.s; })
            .slice(0, 7).map(function (x) { return x.e; });
        results = local;
        hint.textContent = '';
        drawResults();
        // players, from the scores server (once typing stops for a moment)
        var my = ++askGen;
        if (!window.DKScores || q.length < 2) { if (!results.length) hint.textContent = 'Nothing matches'; return; }
        searchTimer = setTimeout(function () {
            window.DKScores.call('/find?q=' + encodeURIComponent(q)).then(function (j) {
                if (my !== askGen) return;
                var people = (j.players || []).map(function (p) {
                    var top = p.spots[0], gi = -1, w = null;
                    games.forEach(function (g, i) { if (gi < 0) { var x = window.DKBoards.where(g.slug, top.board); if (x) { gi = i; w = x; } } });
                    if (gi < 0) return null;
                    var what = '#' + top.r + ' on ' + games[gi].title + ' ' + (w.pageName ? (w.pageName !== w.col ? w.pageName + ' › ' : '') : w.title + ' › ') + w.col + ' (' + window.DKBoards.fmt(w.kind, top.s) + ')';
                    return { kind: 'Player', text: p.name, html: window.DKBoards.nameHtml({ name: p.name, role: p.role, dev: p.dev }) + (p.role ? ' <i class="lb-role ' + esc(p.role) + (p.dev ? ' ' + esc(String(p.dev).toLowerCase()) : '') + '">' + (p.role === 'dev' ? 'DEV' : 'HELPER') + '</i>' : ''),
                        sub: what + (p.boards > 1 ? ' · on ' + p.boards + ' boards' : ''), gi: gi, go: { set: w.set, page: w.page, board: top.board, name: p.name } };
                }).filter(Boolean);
                // (a player whose name is just what was typed first; then the boards and games)
                var exact = people.filter(function (r) { return r.text.toLowerCase() === q; });
                var rest = people.filter(function (r) { return r.text.toLowerCase() !== q; });
                results = exact.concat(local.slice(0, 5), rest).slice(0, 10);
                hint.textContent = results.length ? '' : 'Nothing matches';
                drawResults();
            }, function () { if (my === askGen && !results.length) hint.textContent = 'Nothing matches'; });
        }, 220);
    }
    function pick(i) {
        var r = results[i] || results[0];
        if (!r) return;
        results = []; sel = -1; drawResults();
        search.blur();
        showGame(r.gi, r.go || null, true);
    }
    list.addEventListener('mousedown', function (e) { e.preventDefault(); }); // (keeps the box focused)
    list.addEventListener('click', function (e) {
        var b = e.target.closest('.lb-res');
        if (b) pick(Number(b.getAttribute('data-i')));
    });
    search.addEventListener('blur', function () { setTimeout(function () { list.hidden = true; }, 120); });
    search.addEventListener('focus', function () { if (results.length) list.hidden = false; });

    strip.addEventListener('click', function (e) {
        var t = e.target.closest('.lb-tab');
        if (t && !t.classList.contains('is-on')) show(Number(t.getAttribute('data-i')));
    });
    document.getElementById('lb-prev').addEventListener('click', function () { if (games.length) show(open - 1); });
    document.getElementById('lb-next').addEventListener('click', function () { if (games.length) show(open + 1); });
    search.addEventListener('input', find);
    search.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            if (!results.length) return;
            e.preventDefault();
            sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + results.length + 1) % (results.length + 1);
            if (sel === results.length) sel = -1;
            drawResults();
        }
        if (e.key === 'Enter') { e.preventDefault(); pick(sel); }
        if (e.key === 'Escape') { search.value = ''; find(); }
    });

    if (!window.DKGames || !window.DKBoards) {
        panel.innerHTML = '<div class="lb-wait">The leaderboards couldn&rsquo;t be loaded.</div>';
        return;
    }
    window.DKGames.loadAll('../games/').then(function (all) {
        games = all.list.filter(function (g) { return !g.placeholder && window.DKBoards.has(g.slug) && !window.DKGames.isUpcoming(g); });
        if (!games.length) { panel.innerHTML = '<div class="lb-wait">No leaderboards yet.</div>'; return; }
        var want = decodeURIComponent(String(location.hash || '').slice(1));
        var at = 0;
        games.forEach(function (g, i) { if (g.slug === want) at = i; });
        show(at);
    });
})();
