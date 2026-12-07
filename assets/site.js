/* ==========================================================================
   DIGITS & KINETO — SHARED SITE SCRIPT
   - Renders the header (logo + slanted scene buttons) into <header data-site-header>
   - Fades the page out before following internal links
   ========================================================================== */
(function () {
    'use strict';

    // Scene buttons, left to right. `href` is relative to the site root.
    // Leave `href` empty to show a locked "coming soon" button.
    var NAV = [
        { id: 'about',     label: 'About Us',      href: 'about/' },
        { id: 'updates',   label: 'Updates',      href: 'updates/' },
        { id: 'leaderboard', label: 'Leaderboard', href: 'leaderboard/', isNew: true },
        { id: 'account',   label: 'Account',      href: 'account/', isNew: true },
        { id: 'converter', label: 'DK Converter', href: 'dkconverter/' }
    ];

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
            var btn = '<a class="slant-btn' + (isCurrent ? ' is-current' : '') + '" style="--i:' + i + '" href="' + root + item.href + '"' +
                (isCurrent ? ' aria-current="page"' : '') + '><span>' + item.label + '</span></a>';
            // a small red NEW! on the corner (outside the button, which clips what it holds)
            html += item.isNew && Date.now() < NEW_UNTIL ? '<span class="nav-new" style="--i:' + i + '">' + btn + '<span class="new-badge" aria-label="new">NEW!</span></span>' : btn;
        });
        html += '</nav><div class="nav-scrollbar" aria-hidden="true"><span></span></div>';
        header.innerHTML = html;
        navScrollbar(header);

        header.querySelectorAll('.slant-btn.is-locked').forEach(function (btn) {
            btn.addEventListener('click', function () {
                btn.classList.remove('wobble');
                void btn.offsetWidth;
                btn.classList.add('wobble');
            });
            btn.addEventListener('animationend', function () { btn.classList.remove('wobble'); });
        });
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
