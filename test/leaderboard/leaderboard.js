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
    var games = [], open = 0, view = null;

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    var CURVE = '<svg viewBox="0 0 70 52" aria-hidden="true"><path d="M4 44 C 30 46, 52 34, 58 8" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M47 14 L58 6 L63 19" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    // the open tab in the middle, three more each way, round and round
    function drawTabs() {
        var n = games.length, html = '';
        for (var d = -3; d <= 3; d++) {
            var i = ((open + d) % n + n) % n, g = games[i], far = Math.abs(d);
            html += '<button type="button" class="lb-tab' + (d === 0 ? ' is-on' : '') + (far >= 2 ? ' is-far' : '') + '" data-i="' + i + '"' +
                (d === 0 ? ' aria-current="true" style="--game-color: ' + esc(g.color) + '"' : ' style="--d: ' + far + '"') + '>' + esc(g.title) + '</button>';
        }
        strip.innerHTML = html;
    }

    function show(i) {
        open = (i + games.length) % games.length;
        var g = games[open];
        drawTabs();
        panel.style.setProperty('--game-color', g.color);
        panel.innerHTML =
            '<a class="lb-play lb-play-small" href="' + esc(g.page) + '"><span class="word">PLAY</span><span class="lb-play-name">' + esc(g.title) + '</span></a>' +
            '<div class="lb-side">' +
                '<a class="lb-cover" href="' + esc(g.page) + '"><img src="' + esc(g.cover) + '" alt="' + esc(g.title) + '"></a>' +
                '<a class="lb-play" href="' + esc(g.page) + '"><span class="word">PLAY</span>' + CURVE + '</a>' +
                '<p class="lb-desc">' + esc(g.description) + '</p>' +
            '</div>' +
            '<div class="lb-host"></div>';
        view = window.DKBoards.render(panel.querySelector('.lb-host'), g.slug);
        if (search.value) view.search(search.value);
        try { history.replaceState(null, '', '#' + g.slug); } catch (e) {}
    }

    strip.addEventListener('click', function (e) {
        var t = e.target.closest('.lb-tab');
        if (t && !t.classList.contains('is-on')) show(Number(t.getAttribute('data-i')));
    });
    document.getElementById('lb-prev').addEventListener('click', function () { if (games.length) show(open - 1); });
    document.getElementById('lb-next').addEventListener('click', function () { if (games.length) show(open + 1); });
    search.addEventListener('input', function () { if (view) view.search(search.value); });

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
