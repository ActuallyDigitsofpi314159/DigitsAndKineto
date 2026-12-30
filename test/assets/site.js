/* ==========================================================================
   DIGITS & KINETO — SHARED SITE SCRIPT
   - Renders the header (logo + slanted scene buttons) into <header data-site-header>
   - Fades the page out before following internal links
   ========================================================================== */
(function () {
    'use strict';
    // [2026-12-29] while the accounts server can't be reached, a notice says so (dk-outage.js, next to this file)
    (function (s) { try { if (!s || !s.src || window.DKOutage) return; window.DKOutage = true; var o = document.createElement('script'); o.src = s.src.replace(/[^\/?#]*([?#].*)?$/, 'dk-outage.js'); o.async = true; document.head.appendChild(o); } catch (e) {} })(document.currentScript);

    // Scene buttons, left to right. `href` is relative to the site root.
    // Leave `href` empty to show a locked "coming soon" button.
    var NAV = [
        { id: 'about',     label: 'About Us',      href: 'about/' },
        { id: 'updates',   label: 'Updates',      href: 'updates/' },
        { id: 'leaderboard', label: 'Leaderboard', href: 'leaderboard/', isNew: true },
        { id: 'account',   label: 'Account',      href: 'account/', isNew: true },
        // [2026-12-29] Code Lab, last: in Code Lab's own purple, with its </> mark (site.css .is-lab)
        { id: 'codelab',   label: 'Code Lab',     href: 'codelab/', lab: true }
    ];
    var LAB_MARK = '<span class="lab-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/></svg></span>';

    // The NEW! badges show until Wednesday Dec 9, 2026, 11 pm (US Central time)
    var NEW_UNTIL = Date.parse('2026-12-09T23:00:00-06:00');

    function rootPrefix() {
        var el = document.querySelector('[data-site-root]');
        return el ? el.getAttribute('data-site-root') : '';
    }

    function renderHeader() {
        var header = document.querySelector('[data-site-header]');
        if (!header) return;
        var root = rootPrefix();
        var current = header.getAttribute('data-current') || '';

        header.classList.add('site-header');
        // One button: the DK logo and the word Home together
        var html = '<a class="site-logo" href="' + (root || './') + '" aria-label="Digits &amp; Kineto home" title="Home">' +
            '<span class="site-logo-mark"><img src="' + root + 'logo.svg" alt="" width="64" height="64"></span>' +
            '<span class="home-label" aria-hidden="true">Home</span></a>' +
            '<nav class="scene-nav" aria-label="Main">';
        NAV.forEach(function (item, i) {
            if (!item.href) {
                html += '<button type="button" class="slant-btn is-locked" style="--i:' + i + '" aria-disabled="true">' +
                    '<span>' + item.label + '</span><span class="lock-tip">Soon&hellip;</span></button>';
                return;
            }
            var isCurrent = item.id === current;
            var btn = '<a class="slant-btn' + (item.lab ? ' is-lab' : '') + (isCurrent ? ' is-current' : '') + '" style="--i:' + i + '" href="' + root + item.href + '"' +
                (isCurrent ? ' aria-current="page"' : '') + '><span>' + (item.lab ? LAB_MARK : '') + item.label + '</span></a>';
            // a small red NEW! on the corner (outside the button, which clips what it holds)
            html += item.isNew && Date.now() < NEW_UNTIL ? '<span class="nav-new" style="--i:' + i + '">' + btn + '<span class="new-badge" aria-label="new">NEW!</span></span>' : btn;
        });
        html += '</nav><div class="nav-scrollbar" aria-hidden="true"><span></span></div>';
        header.innerHTML = html;
        navScrollbar(header);
        userMenu(header, root);

        header.querySelectorAll('.slant-btn.is-locked').forEach(function (btn) {
            btn.addEventListener('click', function () {
                btn.classList.remove('wobble');
                void btn.offsetWidth;
                btn.classList.add('wobble');
            });
            btn.addEventListener('animationend', function () { btn.classList.remove('wobble'); });
        });
    }

    // [2026-12-17] Top right: who's signed in (their D&K username). A click opens a menu: their
    // profile, their notifications (Code Lab's: comments on their programs, replies to them,
    // posts on subpages they follow) and the Account page. A red count on the name when there
    // are new notifications. Signed out: Sign in (the Account page).
    // (Pages with dk-scores.js use DKScores; the others read the same saved sign-in.)
    var API0 = 'https://party.digitsandkineto.com/scores';
    function saved(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function userMenu(header, root) {
        var box = document.createElement('div');
        box.className = 'site-user';
        header.appendChild(box);
        var count = 0, open = false, social = 0; // (social: new messages and friend requests)
        var noPic = ''; // (the name we asked about and got no picture for)
        var me = function () {
            if (window.DKScores) return window.DKScores.player;
            try { return JSON.parse(saved('dk.scores.me') || 'null'); } catch (e) { return null; }
        };
        var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
        // ([2026-12-23] your name in its own font, with the DEV or HELPER tag, once dk-names.js is here)
        var named = function (p) {
            var row = { name: p.name, key: p.name, role: p.role, dev: p.dev };
            return window.DKNames ? window.DKNames.html(row) + ' ' + window.DKNames.tag(row) : esc(p.name);
        };
        if (!window.DKNames && !document.querySelector('script[src*="dk-names.js"]')) {
            var sheet = document.createElement('link'), js = document.createElement('script');
            sheet.rel = 'stylesheet';
            sheet.href = root + 'assets/dk-names.css';
            js.src = root + 'assets/dk-names.js';
            js.onload = function () { draw(); };
            document.head.appendChild(sheet);
            document.head.appendChild(js);
        }
        function draw() {
            var p = me();
            if (!p) {
                box.innerHTML = '<a class="site-user-btn" href="' + root + 'account/">Sign in</a>';
                return;
            }
            var n = count > 99 ? '99+' : String(count);
            var all = count + social > 99 ? '99+' : String(count + social);
            box.innerHTML = '<button type="button" class="site-user-btn" aria-haspopup="true" aria-expanded="' + open + '">' +
                '<span class="site-user-av" aria-hidden="true"></span><span class="site-user-name">' + named(p) + '</span>' +
                (count + social ? '<span class="site-user-count" aria-label="' + all + ' new">' + all + '</span>' : '') + '<span class="site-user-caret" aria-hidden="true">\u25BE</span></button>' +
                (open ? '<div class="site-user-menu" role="menu">' +
                    // (no Friends item: a count here says someone's waiting, and it opens there)
                    '<a role="menuitem" href="' + root + 'account/' + (social ? '#friends">Account <b>' + social + '</b>' : '">Account') + '</a>' +
                    '<a role="menuitem" href="' + root + 'profile/' + encodeURIComponent(p.name) + '">My Code Lab profile</a>' +
                    '<a role="menuitem" href="' + root + 'notifications/">Notifications' + (count + social ? ' <b>' + all + '</b>' : '') + '</a>' +
                    '<a role="menuitem" href="' + root + 'codelab/">Community programs</a>' +
                    '<a role="menuitem" href="/">Main site</a>' +
                    // [2026-12-28] helpers, Digits and Kineto only (the pages check the account again themselves)
                    (p.role === 'dev' || p.role === 'helper' ?
                        '<a role="menuitem" href="' + root + 'admin/">Admin</a>' : '') + '</div>' : '');
            box.querySelector('button').addEventListener('click', function () { open = !open; draw(); });
            // [2026-12-28] your profile picture, over the red and blue circle (which stays if you have none)
            if (noPic !== p.name) {
                var img = new Image();
                img.alt = '';
                img.onerror = function () { noPic = p.name; img.remove(); };
                img.src = (saved('dk.scores.api') || API0) + '/api/lab/avatar?name=' + encodeURIComponent(p.name);
                box.querySelector('.site-user-av').appendChild(img);
            }
            if (window.DKNames) window.DKNames.find(box);
        }
        document.addEventListener('mousedown', function (e) { if (open && !box.contains(e.target)) { open = false; draw(); } });
        document.addEventListener('keydown', function (e) { if (open && e.key === 'Escape') { open = false; draw(); } });
        function poll() {
            var key = saved('dk.scores.key');
            if (!me() || !key || document.hidden) return;
            var get = window.DKScores ? window.DKScores.call('/lab/notes/count') : fetch((saved('dk.scores.api') || API0) + '/api/lab/notes/count', { headers: { 'X-DK-Key': key }, cache: 'no-store' }).then(function (r) { return r.json(); });
            get.then(function (j) { var n = Number(j && j.unseen) || 0; if (n !== count) { count = n; draw(); } }, function () {});
            if (window.DKScores) window.DKScores.call('/social/unread').then(socialNow, function () {});
        }
        function socialNow(j) { var n = (Number(j && j.unread) || 0) + (Number(j && j.waiting) || 0); if (n !== social) { social = n; draw(); } }
        window.addEventListener('dk-social', function (e) { socialNow(e.detail); });
        draw();
        // (after the page's other scripts: DKScores, if it has it)
        var start = function () {
            draw();
            if (window.DKScores) window.DKScores.on(function () { count = 0; social = 0; draw(); poll(); });
            poll();
            setInterval(poll, 90000);
            document.addEventListener('visibilitychange', function () { if (!document.hidden) poll(); });
            window.addEventListener('dk-notes', function (e) { count = Number(e.detail) || 0; draw(); });
        };
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
    }

    // Phones: the buttons scroll sideways, and a thin bar under them shows where you are
    // (phones hide their own scrollbars)
    function navScrollbar(header) {
        var nav = header.querySelector('.scene-nav'), bar = header.querySelector('.nav-scrollbar');
        if (!nav || !bar) return;
        var thumb = bar.firstChild;
        function update() {
            var over = nav.scrollWidth - nav.clientWidth;
            bar.classList.toggle('is-on', over > 2);
            if (over <= 2) return;
            var w = nav.clientWidth / nav.scrollWidth;
            thumb.style.width = (w * 100) + '%';
            thumb.style.left = ((nav.scrollLeft / over) * (1 - w) * 100) + '%';
        }
        nav.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
        update();
        setTimeout(update, 600); // (after the buttons slide in)
    }

    // Fade out, then navigate. Exported so scripts can use it for JS navigation.
    function fadeTo(url) {
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduce) { window.location.href = url; return; }
        document.body.classList.add('is-leaving');
        setTimeout(function () { window.location.href = url; }, 210);
    }

    function wireFadeLinks() {
        document.addEventListener('click', function (e) {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            var a = e.target.closest && e.target.closest('a[href]');
            if (!a || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-no-fade')) return;
            var href = a.getAttribute('href');
            if (!href || href.charAt(0) === '#' || /^(mailto|tel|sms|javascript):/i.test(href)) return;
            var url = new URL(a.href, window.location.href);
            if (url.origin !== window.location.origin && window.location.protocol !== 'file:') return;
            if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return;
            e.preventDefault();
            fadeTo(url.href);
        });
        // Coming back via the back button restores a faded page from cache; un-fade it.
        window.addEventListener('pageshow', function () { document.body.classList.remove('is-leaving'); });
    }

    window.DK = window.DK || {};
    window.DK.fadeTo = fadeTo;

    renderHeader();
    wireFadeLinks();
})();
