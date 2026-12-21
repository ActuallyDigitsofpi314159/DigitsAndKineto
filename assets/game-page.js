/* ==========================================================================
   GAME SCREEN — renders the page for whichever game.js was loaded before it.
   Every games/<folder>/index.html is the same small file; only game.js differs.
   ========================================================================== */
(function () {
    'use strict';

    var ROOT = '../../';
    var game = window.DKGames && window.DKGames.current();

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    var ICONS = {
        back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5"/><path d="M11 5l-7 7 7 7"/></svg>',
        play: '<svg viewBox="2.2 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3.8v16.4a1.2 1.2 0 0 0 1.8 1l14-8.2a1.2 1.2 0 0 0 0-2L7.8 2.8A1.2 1.2 0 0 0 6 3.8z"/></svg>',
        share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
        playsSmall: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>',
        copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
        send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>',
        mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>',
        lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
        chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
    };

    if (!game) {
        document.body.insertAdjacentHTML('beforeend',
            '<div class="gp-missing"><p>This game couldn&rsquo;t be loaded.</p><p><a href="' + ROOT + '">Back to the homepage</a></p></div>');
        return;
    }

    document.title = game.title + ' | DK Digital';
    document.body.style.setProperty('--game-color', game.color);

    // [upcoming] status: 'upcoming' in game.js: a locked button with the release
    // date and a countdown instead of Play, until the release day (see game-registry.js)
    var upcoming = window.DKGames.isUpcoming(game);
    var soon = upcoming ? window.DKGames.comingText(game.release) : '';
    var soonShort = soon.replace(/^Coming\s+/i, '');
    if (upcoming) document.body.classList.add('is-upcoming');

    var shareUrl = window.location.href.split('#')[0];
    var shareText = game.title + ': ' + game.shortDescription;
    var canNativeShare = typeof navigator.share === 'function';

    document.body.insertAdjacentHTML('afterbegin',
        '<div class="gp-glow" aria-hidden="true"></div>' +
        '<header class="gp-banner">' +
            (game.banner ? '<img class="gp-banner-img" src="' + esc(game.banner) + '" alt="">' : '') +
            '<a class="gp-exit" href="' + ROOT + '" aria-label="Exit to homepage" title="Exit">' + ICONS.back + '</a>' +
            (game.logo ? '<img class="gp-logo" src="' + esc(game.logo) + '" alt="' + esc(game.title) + ' logo">' : '') +
            '<div class="gp-bar"></div>' +
            (upcoming
                ? '<div class="gp-play is-locked" id="gp-play" role="img" aria-label="' + esc(game.title) + ': ' + esc(soon.toLowerCase()) + '">' + ICONS.lock + '<span class="gp-lock-date">' + esc(soonShort) + '</span></div>'
                : '<a class="gp-play" id="gp-play" href="' + esc(game.play) + '" aria-label="Play ' + esc(game.title) + '">' + ICONS.play + '</a>') +
        '</header>' +
        '<main class="gp-main">' +
            '<div class="gp-info">' +
                '<div>' +
                    '<h1 class="gp-title">' + esc(game.title) + '</h1>' +
                    '<p class="gp-short">' + esc(game.shortDescription) + '</p>' +
                    (upcoming ? '<div class="gp-release"><span class="gp-release-label">' + ICONS.lock + esc(soon) + '</span><span class="gp-countdown" id="gp-countdown" aria-live="off"></span></div>' : '') +
                '</div>' +
                '<div class="gp-actions">' +
                    '<button type="button" class="gp-share" id="gp-share" aria-label="Share" aria-haspopup="true" aria-expanded="false" title="Share">' + ICONS.share + '</button>' +
                    '<div class="gp-share-menu" id="gp-share-menu" role="menu" hidden>' +
                        '<span class="gp-share-url">' + esc(shareUrl.replace(/^https?:\/\//, '')) + '</span>' +
                        '<button type="button" role="menuitem" data-share="copy">' + ICONS.copy + 'Copy link</button>' +
                        (canNativeShare ? '<button type="button" role="menuitem" data-share="native">' + ICONS.send + 'Send to&hellip;</button>' : '') +
                        '<a role="menuitem" data-no-fade href="mailto:?subject=' + encodeURIComponent(upcoming ? game.title + ': ' + soon : 'Play ' + game.title) + '&body=' + encodeURIComponent(shareText + '\n' + shareUrl) + '">' + ICONS.mail + 'Email</a>' +
                        '<a role="menuitem" data-no-fade href="sms:?&body=' + encodeURIComponent(shareText + ' ' + shareUrl) + '">' + ICONS.chat + 'Text message</a>' +
                    '</div>' +
                    (upcoming ? '' :
                    '<div class="gp-plays" id="gp-plays" title="Times you have played"><span id="gp-plays-n">0</span>' + ICONS.playsSmall + '</div>' +
                    '<div class="gp-plays-label">your plays</div>') +
                '</div>' +
            '</div>' +
            (game.event && !upcoming ? '<section class="gp-event" aria-label="Event">' +
                '<span class="gp-event-tag">' + esc(game.event.tag || 'EVENT') + '</span>' +
                '<h2>' + esc(game.event.title || '') + '</h2>' +
                '<p>' + esc(game.event.text || '') + '</p>' +
            '</section>' : '') +
            '<section class="gp-desc" aria-label="About this game">' +
                '<h2>About the game</h2>' +
                '<p>' + esc(game.description) + '</p>' +
            '</section>' +
            trailerHTML() +
            screenshotsHTML() +
            '<section class="gp-extra gp-posts" id="gp-posts" aria-label="Updates about this game" hidden></section>' +
        '</main>' +
        '<a class="gp-studio" href="' + ROOT + '">DK Digital</a>' +
        '<div class="gp-toast" id="gp-toast" role="status" aria-live="polite"></div>'
    );

    function trailerHTML() {
        if (!game.trailer) return '';
        var yt = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(game.trailer);
        var player = yt
            ? '<div class="gp-video"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(yt[1]) + '" title="' + esc(game.title) + ' trailer" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>'
            : '<div class="gp-video"><video src="' + esc(game.trailer) + '" controls playsinline preload="metadata"></video></div>';
        return '<section class="gp-extra" aria-label="Trailer"><h2>Trailer</h2>' + player + '</section>';
    }

    function screenshotsHTML() {
        if (!game.screenshots.length) return '';
        return '<section class="gp-extra" aria-label="Screenshots"><h2>Screenshots</h2><div class="gp-shots">' +
            game.screenshots.map(function (src, i) {
                return '<button type="button" class="gp-shot" data-shot="' + i + '" aria-label="Screenshot ' + (i + 1) + ' of ' + game.screenshots.length + '">' +
                    '<img src="' + esc(src) + '" alt="" loading="lazy"></button>';
            }).join('') + '</div></section>';
    }

    // ---- Screenshots: a full-size viewer (the arrow buttons or keys move, Esc closes) ----
    var shotIndex = -1, viewer = null;
    function showShot(i) {
        var n = game.screenshots.length;
        shotIndex = (i + n) % n;
        if (!viewer) {
            viewer = document.createElement('div');
            viewer.className = 'gp-viewer';
            viewer.setAttribute('role', 'dialog');
            viewer.setAttribute('aria-label', 'Screenshot');
            viewer.innerHTML = '<img alt="">' +
                (n > 1 ? '<button type="button" class="gp-viewer-prev" aria-label="Previous">&lsaquo;</button><button type="button" class="gp-viewer-next" aria-label="Next">&rsaquo;</button>' : '') +
                '<button type="button" class="gp-viewer-close" aria-label="Close">&times;</button>';
            viewer.addEventListener('click', function (e) {
                if (e.target.closest('.gp-viewer-prev')) return showShot(shotIndex - 1);
                if (e.target.closest('.gp-viewer-next')) return showShot(shotIndex + 1);
                if (e.target.tagName !== 'IMG') closeShot();
            });
            document.body.appendChild(viewer);
        }
        viewer.querySelector('img').src = game.screenshots[shotIndex];
        viewer.hidden = false;
        var close = viewer.querySelector('.gp-viewer-close');
        if (close) close.focus();
    }
    function closeShot() {
        if (!viewer || viewer.hidden) return;
        viewer.hidden = true;
        shotIndex = -1;
    }
    document.addEventListener('click', function (e) {
        var b = e.target.closest('[data-shot]');
        if (b) showShot(+b.getAttribute('data-shot'));
    });
    document.addEventListener('keydown', function (e) {
        if (shotIndex < 0) return;
        if (e.key === 'Escape') closeShot();
        if (e.key === 'ArrowLeft') showShot(shotIndex - 1);
        if (e.key === 'ArrowRight') showShot(shotIndex + 1);
    });

    // ---- Update posts that mention this game (updates/posts.js `games: [...]`) ----
    // Shown on upcoming games, and on released ones with `updates: true` in game.js.
    if (upcoming || game.showUpdates) {
        var postsScript = document.createElement('script');
        postsScript.src = ROOT + 'updates/posts.js';
        postsScript.onload = function () {
            var all = (window.DK_UPDATES || []).filter(function (p) { // (publishAt: not before then)
                return !p.publishAt || !(Date.parse(p.publishAt) > Date.now());
            });
            // The same order and #ids as the Updates page (newest first).
            all.sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
            var used = {}, mine = [];
            all.forEach(function (post, i) {
                var id = String(post.title || 'post').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'post';
                while (used[id]) id += '-' + (i + 1);
                used[id] = true;
                if (Array.isArray(post.games) && post.games.indexOf(game.slug) !== -1) mine.push({ post: post, id: id });
            });
            if (!mine.length) return;
            var el = document.getElementById('gp-posts');
            el.innerHTML = '<h2>Updates</h2><ul class="gp-post-list">' + mine.slice(0, 6).map(function (m) {
                return '<li><a href="' + ROOT + 'updates/#' + esc(m.id) + '">' +
                    (m.post.date ? '<time datetime="' + esc(m.post.date) + '">' + esc(m.post.date) + '</time>' : '') +
                    '<span>' + esc(m.post.title) + '</span></a></li>';
            }).join('') + '</ul>';
            el.hidden = false;
        };
        document.head.appendChild(postsScript);
    }

    // ---- [D&K leaderboards] the game's boards at the very bottom, as on the Leaderboard
    // page (assets/leaderboards.js, with the scores from dk-scores.js) ----
    if (!upcoming) {
        var boardsCss = document.createElement('link');
        boardsCss.rel = 'stylesheet';
        boardsCss.href = ROOT + 'assets/leaderboards.css';
        document.head.appendChild(boardsCss);
        var addScript = function (src, then) {
            var s = document.createElement('script');
            s.src = src;
            s.onload = then;
            document.head.appendChild(s);
        };
        addScript(ROOT + 'assets/dk-scores.js', function () {
            addScript(ROOT + 'assets/leaderboards.js', function () {
                if (!window.DKBoards || !window.DKBoards.has(game.slug)) return;
                var sec = document.createElement('section');
                sec.className = 'gp-boards';
                sec.setAttribute('aria-label', 'Leaderboards');
                document.querySelector('.gp-main').appendChild(sec);
                window.DKBoards.render(sec, game.slug);
            });
        });
    }

    // ---- Countdown to the release (upcoming games) ----
    if (upcoming) {
        var countEl = document.getElementById('gp-countdown');
        var start = window.DKGames.releaseStart(game.release);
        var two = function (n) { return (n < 10 ? '0' : '') + n; };
        var tick = function () {
            var left = start ? start - new Date() : -1;
            if (left <= 0) {
                countEl.hidden = true;
                // Release day: the page turns into the normal one if it has a play link.
                if (start && game.play && !/[?&]preview=/.test(window.location.search)) window.location.reload();
                return false;
            }
            var s = Math.floor(left / 1000);
            var d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
            countEl.innerHTML = (d ? '<b>' + d + '</b><small>' + (d === 1 ? 'day' : 'days') + '</small>' : '') +
                '<b>' + two(h) + '</b><small>h</small><b>' + two(m) + '</b><small>m</small><b>' + two(s % 60) + '</b><small>s</small>';
            return true;
        };
        var timer = tick() && setInterval(function () { if (!tick()) clearInterval(timer); }, 1000);
    }

    // ---- Plays (released games only: an upcoming one has no Play button or count) ----
    if (!upcoming) setUpPlay();

    function setUpPlay() {
        var playsN = document.getElementById('gp-plays-n');
        var playsEl = document.getElementById('gp-plays');
        playsN.textContent = window.DKGames.getPlays(game.slug).toLocaleString();

        var playBtn = document.getElementById('gp-play');
        playBtn.addEventListener('click', function (e) {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) {
                window.DKGames.addPlay(game.slug);
                return;
            }
            e.preventDefault();
            if (playBtn.classList.contains('is-launching')) return;
            playsN.textContent = window.DKGames.addPlay(game.slug).toLocaleString();
            playsEl.classList.remove('bump'); void playsEl.offsetWidth; playsEl.classList.add('bump');
            playBtn.classList.add('is-launching');
            // Video ad first (if ads are on), then open the game.
            var launch = function () { window.DK.fadeTo(playBtn.href); };
            if (window.DKAds && window.DKAds.active) setTimeout(function () { window.DKAds.preroll().then(launch); }, 260);
            else launch();
        });
        // [2026-12-10] back from the game: the browser may bring this page back as it was left,
        // still "launching", which made Play do nothing
        window.addEventListener('pageshow', function () { playBtn.classList.remove('is-launching'); });
    }

    // ---- Share ----
    var shareBtn = document.getElementById('gp-share');
    var menu = document.getElementById('gp-share-menu');
    var toastEl = document.getElementById('gp-toast');
    var toastTimer;

    function toast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 1800);
    }
    function setMenu(open) {
        menu.hidden = !open;
        shareBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    function copyLink() {
        function fallback() {
            var t = document.createElement('textarea');
            t.value = shareUrl;
            t.setAttribute('readonly', '');
            t.style.position = 'fixed'; t.style.opacity = '0';
            document.body.appendChild(t);
            t.select();
            var ok = false;
            try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
            t.remove();
            toast(ok ? 'Link copied!' : 'Copy failed — copy it from the address bar');
        }
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(shareUrl).then(function () { toast('Link copied!'); }, fallback);
        } else {
            fallback();
        }
    }

    shareBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        setMenu(menu.hidden);
    });
    menu.addEventListener('click', function (e) {
        var item = e.target.closest('[data-share]');
        if (!item) return;
        if (item.getAttribute('data-share') === 'copy') copyLink();
        if (item.getAttribute('data-share') === 'native') {
            navigator.share({ title: game.title, text: shareText, url: shareUrl }).catch(function () {});
        }
        setMenu(false);
    });
    document.addEventListener('click', function (e) {
        if (!menu.hidden && !menu.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !menu.hidden) { setMenu(false); shareBtn.focus(); }
    });
})();
