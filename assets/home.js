/* ==========================================================================
   HOMEPAGE — builds the featured game, search and game grid from games/games.js
   ========================================================================== */
(function () {
    'use strict';

    var featuredEl = document.getElementById('featured');
    var gridEl = document.getElementById('game-grid');
    var searchEl = document.getElementById('game-search');

    var ARROW_SVG =
        '<svg class="featured-arrow" viewBox="0 0 260 170" aria-hidden="true">' +
            '<path d="M232 10 C 246 80 196 120 66 121" fill="none" stroke="#4a0008" stroke-width="32" stroke-linecap="round"/>' +
            '<path d="M232 10 C 246 80 196 120 66 121" fill="none" stroke="#eb1c24" stroke-width="20" stroke-linecap="round"/>' +
            '<path d="M232 10 C 246 80 196 120 66 121" fill="none" stroke="#ff6b70" stroke-width="5" stroke-linecap="round" opacity=".55"/>' +
            '<polygon points="76,80 10,122 80,162" fill="#eb1c24" stroke="#4a0008" stroke-width="7" stroke-linejoin="round"/>' +
        '</svg>';

    var PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.4-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>';

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    var LOCK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

    // An upcoming game (status: 'upcoming' in its game.js) that hasn't come out yet.
    function soonOf(game) {
        return window.DKGames.isUpcoming(game) ? window.DKGames.comingText(game.release) : '';
    }

    function renderFeatured(game) {
        if (!game) { featuredEl.hidden = true; return; }
        var soon = soonOf(game);
        featuredEl.style.setProperty('--game-color', game.color);
        featuredEl.classList.toggle('is-upcoming', !!soon);
        featuredEl.classList.toggle('has-event', !!(game.event && game.event.tag)); // [2026-12-16]
        featuredEl.innerHTML =
            (game.event && game.event.tag ? '<a class="event-tag" href="' + esc(game.page) + '">' + esc(game.event.tag) + '</a>' : '') +
            '<a class="featured-cover" href="' + esc(game.page) + '" aria-label="' + esc(game.title) + (soon ? ' (' + esc(soon.toLowerCase()) + ')' : '') + ' — open game page">' +
                '<img src="' + esc(game.cover) + '" alt="" width="800" height="800">' +
                (soon ? '<span class="soon-ribbon"><span class="soon-text">' + esc(soon) + '</span></span>' : '') +
                '<span class="play-chip">' + (soon ? LOCK_ICON + 'See the game' : PLAY_ICON + 'Play') + '</span>' +
            '</a>' +
            '<div class="featured-info">' +
                '<h2 class="featured-title"><a href="' + esc(game.page) + '">' + esc(game.title) + '</a></h2>' +
                '<p class="featured-desc">' + esc(game.shortDescription) + '</p>' +
                ARROW_SVG +
            '</div>';
        featuredEl.classList.remove('is-loading');
    }

    // our newest games: a smaller strip attached under the featured one (games.js `latest`)
    function renderLatest(games) {
        var el = document.getElementById('featured-new');
        if (!el) return;
        if (!games || !games.length) { el.hidden = true; featuredEl.classList.remove('has-new'); return; }
        el.innerHTML = '<span class="new-tag">NEW</span>' + games.map(function (game) {
            var soon = soonOf(game);
            return '<a class="new-game" href="' + esc(game.page) + '" style="--game-color:' + esc(game.color) + '">' +
                '<img src="' + esc(game.cover) + '" alt="" width="56" height="56">' +
                '<span class="new-title">' + esc(game.title) + '</span>' +
                '<span class="new-play">' + (soon ? esc(soon) : 'Play') + '</span></a>';
        }).join('');
        el.hidden = false;
        featuredEl.classList.add('has-new');
    }

    function cardHTML(game, i) {
        if (game.placeholder) {
            var soon = game.soon || 'Coming soon';
            return '<div class="game-card is-placeholder" style="--i:' + i + '" aria-label="' + esc(game.title) + ' (' + esc(soon.toLowerCase()) + ')">' +
                '<div class="cover"><span class="mark" aria-hidden="true">?</span><span class="soon" title="' + esc(soon) + '">' + esc(soon) + '</span></div>' +
                '<span class="title">' + esc(game.title) + '</span></div>';
        }
        var upcoming = soonOf(game);
        return '<a class="game-card' + (upcoming ? ' is-upcoming' : '') + '" style="--i:' + i + ';--game-color:' + esc(game.color) + '" href="' + esc(game.page) + '"' +
            (upcoming ? ' aria-label="' + esc(game.title) + ' (' + esc(upcoming.toLowerCase()) + ')"' : '') + '>' +
            '<div class="cover"><img src="' + esc(game.cover) + '" alt="" loading="lazy" width="800" height="800">' +
                (game.event && game.event.tag ? '<span class="event-tag">' + esc(game.event.tag) + '</span>' : '') +
                (upcoming ? '<span class="soon-ribbon"><span class="soon-text">' + esc(upcoming) + '</span></span>' : '') + '</div>' +
            '<span class="title">' + esc(game.title) + '</span></a>';
    }

    var data = { featured: null, list: [] };

    function renderGrid() {
        var q = (searchEl.value || '').trim().toLowerCase();
        var items;
        if (!q) {
            // Every game except the featured one.
            items = data.list.filter(function (g) { return g !== data.featured; });
        } else {
            // While searching, include the featured game too.
            items = data.list.filter(function (g) {
                return (g.title + ' ' + (g.shortDescription || '')).toLowerCase().indexOf(q) !== -1;
            });
        }
        gridEl.innerHTML = items.length
            ? items.map(cardHTML).join('')
            : '<p class="no-results">No games match &ldquo;' + esc(searchEl.value.trim()) + '&rdquo;.</p>';
    }

    searchEl.addEventListener('input', renderGrid);
    document.addEventListener('keydown', function (e) {
        if (e.key === '/' && document.activeElement !== searchEl && !/input|textarea/i.test(document.activeElement.tagName)) {
            e.preventDefault();
            searchEl.focus();
        }
        if (e.key === 'Escape' && document.activeElement === searchEl) {
            searchEl.value = '';
            renderGrid();
        }
    });

    window.DKGames.loadAll('games/').then(function (result) {
        data = result;
        renderFeatured(result.featured);
        renderLatest(result.latest);
        renderGrid();
    });
})();
