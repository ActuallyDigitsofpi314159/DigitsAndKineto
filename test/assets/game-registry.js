/* ==========================================================================
   GAME REGISTRY
   Each games/<folder>/game.js calls DKGames.register({...}). The folder name
   becomes the game's id, and every path inside game.js is resolved relative
   to that folder. The homepage loads every folder listed in games/games.js.
   ========================================================================== */
(function () {
    'use strict';

    var games = {};
    var lastRegistered = null;

    function folderOf(src) {
        var url = new URL(src, window.location.href);
        var parts = url.pathname.split('/');
        parts.pop();                       // game.js
        return { slug: decodeURIComponent(parts[parts.length - 1]), base: new URL('./', url).href };
    }

    function resolve(path, base) {
        return path ? new URL(path, base).href : '';
    }

    function register(meta) {
        function eventLive(ev) {
            if (!ev) return null;
            function day(t) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]).getTime() : null; }
            var now = Date.now(), from = day(ev.from), to = day(ev.to);
            if (from !== null && now < from) return null;
            if (to !== null && now >= to) return null;
            return ev;
        }
        var script = document.currentScript;
        var where = folderOf(script ? script.src : window.location.href);
        var game = {
            slug: where.slug,
            title: meta.title || where.slug,
            shortDescription: meta.shortDescription || '',
            description: meta.description || '',
            color: meta.color || '#fd3a40',
            cover: resolve(meta.cover, where.base),
            banner: resolve(meta.banner, where.base),
            logo: resolve(meta.logo, where.base),
            play: resolve(meta.play, where.base),
            page: where.base,
            // Upcoming games (see isUpcoming below)
            status: meta.status || '',
            release: meta.release || '',
            screenshots: (meta.screenshots || []).map(function (s) { return resolve(s, where.base); }),
            trailer: meta.trailer ? (/^https?:/i.test(meta.trailer) ? meta.trailer : resolve(meta.trailer, where.base)) : '',
            showUpdates: meta.updates === true,
            // an event going on in the game: { tag, title, text, from, to } (the homepage tag and a
            // notice on its page). [2026-12-20] from/to (optional, 'YYYY-MM-DD'): shown from the
            // start of `from` until the start of `to`, on the visitor's own clock
            event: eventLive(meta.event)
        };
        games[game.slug] = game;
        lastRegistered = game;
        return game;
    }

    function loadScript(src) {
        return new Promise(function (resolveLoad) {
            var s = document.createElement('script');
            s.src = src;
            s.onload = function () { resolveLoad(true); };
            s.onerror = function () {
                console.warn('[DKGames] Could not load ' + src);
                resolveLoad(false);
            };
            document.head.appendChild(s);
        });
    }

    // Loads every folder in window.DK_GAMES.order (relative to gamesDir).
    // Resolves to { featured: game|null, list: [game | placeholder, ...], latest: [game, ...] }.
    function loadAll(gamesDir) {
        var config = window.DK_GAMES || { order: [] };
        var order = config.order || [];
        var folders = order.filter(function (e) { return typeof e === 'string'; });
        if (config.featured && folders.indexOf(config.featured) === -1) folders.push(config.featured);
        var latest = (config.latest || []).filter(function (e) { return typeof e === 'string'; });
        latest.forEach(function (f) { if (folders.indexOf(f) === -1) folders.push(f); });

        return Promise.all(folders.map(function (f) {
            return games[f] ? true : loadScript(gamesDir + encodeURIComponent(f) + '/game.js');
        })).then(function () {
            var list = [];
            order.forEach(function (entry) {
                if (typeof entry === 'string') {
                    if (games[entry]) list.push(games[entry]);
                } else if (entry && entry.placeholder) {
                    list.push({ placeholder: true, title: entry.title || 'Coming soon', slug: '',
                                soon: comingText(entry.release) });
                }
            });
            return { featured: games[config.featured] || null, list: list,
                     latest: latest.map(function (f) { return games[f]; }).filter(Boolean) };
        });
    }

    // "Coming ___" for a placeholder's or upcoming game's optional `release`:
    //   '2026-12-20' -> "Coming Dec 20" ("Coming Dec 20, 2027" in another year)
    //   '2026-12-20T18:00' -> also "Coming Dec 20" (the time is for the countdown)
    //   '2026-12'    -> "Coming December" ("Coming December 2027" in another year)
    //   any text     -> "Coming " + text, e.g. 'this winter' -> "Coming this winter"
    // No release, or a date that has passed: "Coming soon".
    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
                  'August', 'September', 'October', 'November', 'December'];
    function comingText(release, now) {
        now = now || new Date();
        var text = String(release == null ? '' : release).trim();
        if (!text) return 'Coming soon';
        var m = /^(\d{4})-(\d{2})(?:-(\d{2})(?:T\d{1,2}:\d{2})?)?$/.exec(text);
        if (!m) return 'Coming ' + text;
        var year = +m[1], month = +m[2] - 1, day = m[3] ? +m[3] : 0;
        if (month < 0 || month > 11 || (m[3] && (day < 1 || day > 31))) return 'Coming soon';
        // The release passes at the end of that day (or month) in the visitor's time.
        var end = day ? new Date(year, month, day + 1) : new Date(year, month + 1, 1);
        if (now >= end) return 'Coming soon';
        var thisYear = year === now.getFullYear();
        if (!day) return 'Coming ' + MONTHS[month] + (thisYear ? '' : ' ' + year);
        return 'Coming ' + MONTHS[month].slice(0, 3) + ' ' + day + (thisYear ? '' : ', ' + year);
    }

    // When an upcoming game unlocks: the start of its release day (or the exact
    // time with 'YYYY-MM-DDTHH:MM'), in the visitor's own time. A month or text
    // release ('2026-12', 'this winter') has no day, so it never unlocks by itself.
    function releaseStart(release) {
        var m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{1,2}):(\d{2}))?$/.exec(String(release || '').trim());
        if (!m) return null;
        var d = new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 0, m[5] ? +m[5] : 0);
        return isNaN(d) ? null : d;
    }

    // An upcoming game stays locked until its release day has started AND it has
    // a play link. Add ?preview=released to a game page to see it as released.
    function isUpcoming(game, now) {
        if (!game || game.status !== 'upcoming') return false;
        if (/[?&]preview=released\b/.test(window.location.search)) return false;
        var start = releaseStart(game.release);
        return !(game.play && start && (now || new Date()) >= start);
    }

    // ---- Per-visitor play counter (localStorage) ----
    var PLAYS_KEY = 'dk-plays:';

    function getPlays(slug) {
        try {
            var n = parseInt(window.localStorage.getItem(PLAYS_KEY + slug), 10);
            return isFinite(n) && n > 0 ? n : 0;
        } catch (e) { return 0; }
    }

    function addPlay(slug) {
        var n = getPlays(slug) + 1;
        try { window.localStorage.setItem(PLAYS_KEY + slug, String(n)); } catch (e) { /* storage blocked */ }
        return n;
    }

    window.DKGames = {
        register: register,
        loadAll: loadAll,
        comingText: comingText,
        releaseStart: releaseStart,
        isUpcoming: isUpcoming,
        get: function (slug) { return games[slug] || null; },
        current: function () { return lastRegistered; },
        getPlays: getPlays,
        addPlay: addPlay
    };
})();
