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
    function show(i) {
        open = (i + games.length) % games.length;
        drawTabs();
        panel.style.setProperty('--edge', games[open].color);
        try { history.replaceState(null, '', '#' + games[open].slug); } catch (e) {}
        if (!panel.querySelector('.lb-host')) { fill(); return; }
        panel.classList.add('is-fading');
        clearTimeout(fadeTimer);
        fadeTimer = setTimeout(function () { fill(); panel.classList.remove('is-fading'); }, FADE_MS);
    }
    function fill() {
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
        window.DKBoards.render(panel.querySelector('.lb-host'), g.slug);
    }

    // the search finds a game, as on the home page (its name or short description): its
    // tab opens once typing stops for a moment, or at once with Enter
    var searchTimer = 0;
    function find(now) {
        clearTimeout(searchTimer);
        var q = search.value.trim().toLowerCase();
        if (!q || !games.length) { hint.textContent = ''; return; }
        var hits = games.filter(function (g) {
            return (g.title + ' ' + (g.shortDescription || '')).toLowerCase().indexOf(q) !== -1;
        });
        // (a name that starts with it first, then one with a word that does)
        var best = hits.filter(function (g) { return g.title.toLowerCase().indexOf(q) === 0; })[0] ||
            hits.filter(function (g) { return (' ' + g.title.toLowerCase()).indexOf(' ' + q) !== -1; })[0] || hits[0];
        if (!best) { hint.textContent = 'No games match'; return; }
        hint.textContent = '';
        var at = games.indexOf(best);
        if (at === open) return;
        if (now) show(at);
        else searchTimer = setTimeout(function () { show(at); }, 350);
    }

    strip.addEventListener('click', function (e) {
        var t = e.target.closest('.lb-tab');
        if (t && !t.classList.contains('is-on')) show(Number(t.getAttribute('data-i')));
    });
    document.getElementById('lb-prev').addEventListener('click', function () { if (games.length) show(open - 1); });
    document.getElementById('lb-next').addEventListener('click', function () { if (games.length) show(open + 1); });
    search.addEventListener('input', function () { find(false); });
    search.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); find(true); }
        if (e.key === 'Escape') { search.value = ''; find(false); }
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
