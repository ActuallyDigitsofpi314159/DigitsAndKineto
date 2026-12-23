/* ==========================================================================
   [2026-12-21] An account's profile: the parts the site's Account page and Code
   Lab's profiles both show, each in its own look (the colours come from the
   page's variables). The server decides what anyone may see (scores-profile.js);
   this only draws it. Needs dk-scores.js. Everything is put in as text.

     DKProfile.load(name)              a promise of the profile
     DKProfile.status(profile)         online or last online, and the join date
     DKProfile.shut(host, profile)     a banned or private account's card
     DKProfile.extras(host, profile)   badges, last and most played games, best places
                                       (the site's account page only: Code Lab shows no games)
     DKProfile.settings(host, profile, { noGames }) the owner's: privacy, notifications, badges
   ========================================================================== */
(function () {
    'use strict';
    if (window.DKProfile) return;
    var S = window.DKScores;

    // DASH Parkour's badges, by the key the game saves them under: [name, rarity]
    var BADGES = { welcome: ['Welcome', 'Common'], startingSmall: ['Starting Small', 'Uncommon'], greenMeansGo: ['Green Means Go', 'Rare'], nonStop: ['Unstoppable', 'Legendary'],
        parkourChampion: ['Parkour Champion', 'Mythical'], parkourMaster: ['Parkour Master', 'Impossible'], lightwork: ['Lightwork', 'Mythical'], twentyTwo: ['Twenty-Two', 'Mythical'],
        trueDedication: ['True Dedication', 'Mythical'], hotStuff: ['Hot Stuff', 'Uncommon'], pointy: ['Pointy', 'Uncommon'], bottomless: ['Bottomless', 'Uncommon'],
        fallingAnvil: ['Falling Anvil', 'Rare'], electrifying: ['Electrifying', 'Rare'], poisonous: ['Poisonous', 'Legendary'], reallyPointy: ['Really Pointy', 'Legendary'],
        backForMore: ['Back for More', 'Common'], oneOfMany: ['One of Many', 'Uncommon'], tenOfMany: ['Ten of Many', 'Rare'], hundredOfMany: ['Hundred of Many', 'Legendary'],
        pixelPerfect: ['Pixel Perfect', 'Legendary'], soLong: ['So Long', 'Legendary'], emotionalSupport: ['Emotional Support', 'Uncommon'], fullHouse: ['Full House', 'Rare'],
        thatsNew: ["That's new", 'Secret'], dashingAllTheWay: ['Dashing All the Way', 'Legendary'],
        whatAChad: ['What a Chad', 'Rare'], chaos: ['Chaos', 'Legendary'], areaZero: ['Area 0', 'Legendary'], absoluteLegend: ['Absolute Legend', 'Impossible'],
        popular: ['Popular', 'Legendary'], photoFinish: ['Photo Finish', 'Legendary'], soLongBeGone: ['So long, be Gone', 'Legendary'], timingMaster: ['Timing Master', 'Legendary'],
        comebackKid: ['Comeback Kid', 'Rare'], builtDifferent: ['Built Different', 'Impossible'] };
    // [2026-12-23] each game's page (under games/) and colour, for the names in most played and most recent
    var SITE = ((document.currentScript && document.currentScript.src) || '').replace(/assets\/dk-profile\.js.*$/, '');
    var GAME = { dash: ['dash-parkour', '#eb0000'], wumpus: ['wumpus-hunt', '#cb791a'], maze: ['maze-man-2', '#7a3fe0'], gp: ['generic', '#0eb64e'], pol: ['path-of-light', '#6f6ac0'], aero: ['aero-2000', '#20ecff'], fph: ['fph', '#76ff5c'] };
    function gameName(g) {
        var x = GAME[g.key];
        return x ? el('a', { 'class': 'pf-game', href: SITE + 'games/' + x[0] + '/', style: '--pf-g:' + x[1], text: g.game }) : el('span', { text: g.game });
    }
    var RARITY = { Common: '#d9d9d9', Uncommon: '#5b74ff', Rare: '#22b626', Legendary: '#ff3347', Mythical: '#ff3ad0', Impossible: '#a63cff', Secret: '#ffffff' };

    var CSS = '.pf{color:var(--text,#f4f6fb);text-align:left}' +
        '.pf h3{margin:16px 0 8px;font-size:15px}' +
        '.pf p{margin:0 0 8px;color:var(--text-2,#a9b1c6);font-size:14px;line-height:1.45}' +
        '.pf-status{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;font-size:13.5px;color:var(--text-2,#a9b1c6);margin:4px 0 6px}' +
        '.pf-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;background:#6d7489}.pf-dot.on{background:#3fd07a;box-shadow:0 0 0 3px rgba(63,208,122,.22)}' +
        '.pf-badges{display:flex;flex-wrap:wrap;gap:10px}' +
        '.pf-badge{display:flex;align-items:center;gap:8px;padding:8px 14px 8px 8px;border-radius:999px;border:2px solid var(--pf-r,#888);background:rgba(127,135,170,.12);font-weight:700;font-size:14px}' +
        '.pf-badge i{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0,var(--pf-r,#888) 45%,#000 160%);flex:none}' +
        '.pf-badge.secret{border-image:linear-gradient(90deg,#ff5757,#ffd23f,#3fd07a,#4db8ff,#b56bff) 1;border-radius:0}' +
        '.pf-list{list-style:none;margin:0;padding:0}.pf-list li{display:flex;gap:10px;align-items:baseline;padding:7px 0;border-bottom:1px solid var(--border,#262a3b);font-size:14.5px}' +
        '.pf-list li span:first-of-type{flex:1;min-width:0}.pf-list em{font-style:normal;color:var(--text-2,#a9b1c6);font-size:13px;white-space:nowrap}' +
        '.pf-list b{min-width:30px}' +
        '.pf-list .pf-game,.pf .pf-game{color:inherit;text-decoration:none;font-weight:700;border-radius:6px;outline:2px solid transparent;outline-offset:3px}' +
        '.pf .pf-game:hover,.pf .pf-game:focus-visible{outline-color:var(--pf-g);box-shadow:0 0 0 6px transparent}' +
        '.pf label{display:flex;gap:9px;align-items:flex-start;padding:5px 0;cursor:pointer;font-size:14.5px}' +
        '.pf label input{width:18px;height:18px;margin:1px 0 0;flex:none}' +
        '.pf-picks{display:flex;flex-wrap:wrap;gap:4px 16px}.pf-picks label{min-width:170px}' +
        '.pf-err{min-height:18px;font-size:13px;color:var(--text-2,#a9b1c6)}' +
        '.pf-shut{text-align:center;border-radius:18px;padding:44px 20px;margin:14px 0;border:2px solid var(--border-strong,#3a3f55);position:relative;overflow:hidden}' +
        '.pf-shut h1{margin:0 0 6px;font-size:clamp(26px,6vw,42px);overflow-wrap:anywhere}.pf-shut p{font-size:15px;margin:0}' +
        '.pf-shut.banned{border-color:#ff3347;background:repeating-linear-gradient(-45deg,rgba(255,51,71,.07) 0 22px,rgba(255,51,71,.15) 22px 44px);box-shadow:0 0 40px rgba(255,51,71,.25) inset}' +
        '.pf-shut.banned h1{filter:grayscale(1);opacity:.75;text-decoration:line-through;text-decoration-color:#ff3347;text-decoration-thickness:4px}' +
        '.pf-stamp{display:inline-block;margin:0 0 16px;padding:6px 26px;border:5px double #ff3347;border-radius:8px;color:#ff3347;font-weight:900;font-size:clamp(30px,8vw,56px);letter-spacing:.18em;transform:rotate(-8deg);text-transform:uppercase}' +
        '@media (prefers-reduced-motion:no-preference){.pf-stamp{animation:pf-slam .5s cubic-bezier(.2,1.6,.4,1) both}@keyframes pf-slam{from{opacity:0;transform:rotate(-8deg) scale(2.6)}to{opacity:1;transform:rotate(-8deg) scale(1)}}}';

    function style() {
        if (document.getElementById('pf-css')) return;
        var s = document.createElement('style');
        s.id = 'pf-css';
        s.textContent = CSS;
        document.head.appendChild(s);
    }
    function el(tag, attrs, kids) {
        var e = document.createElement(tag);
        for (var k in attrs || {}) {
            if (k === 'text') e.textContent = attrs[k];
            else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
            else if (attrs[k] !== undefined && attrs[k] !== false) e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
        }
        (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
        return e;
    }

    function load(name) { return S.call('/profile?name=' + encodeURIComponent(name)).then(function (j) { return j.profile; }); }

    function day(t) { return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); }
    function ago(t) {
        var m = Math.floor((Date.now() - t) / 60000);
        if (m < 2) return 'just now';
        if (m < 60) return m + ' min ago';
        if (m < 48 * 60) return Math.floor(m / 60) + ' h ago';
        return m < 30 * 1440 ? Math.floor(m / 1440) + ' days ago' : 'on ' + day(t);
    }
    function status(p) {
        style();
        return el('div', { 'class': 'pf pf-status' }, [
            el('span', {}, [el('i', { 'class': 'pf-dot' + (p.online ? ' on' : '') }), p.online ? 'Online' : 'Last online ' + ago(p.last)]),
            el('span', { text: 'Joined ' + day(p.joined) })
        ]);
    }
    function shut(host, p) {
        style();
        host.appendChild(el('div', { 'class': 'pf pf-shut' + (p.banned ? ' banned' : '') }, [
            p.banned ? el('div', { 'class': 'pf-stamp', text: 'Banned' }) : null,
            el('h1', { text: p.name }),
            el('p', { text: p.banned ? 'This account is banned.' : 'This account is private.' })
        ]));
    }

    function playtime(ms) {
        var m = Math.round(ms / 60000);
        return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
    }
    function score(x) {
        if (x.wave) return 'Wave ' + Math.floor(x.s / 1e9);
        if (x.time) {
            var m = Math.floor(x.s / 60000), s = ((x.s % 60000) / 1000).toFixed(3);
            return m ? m + ':' + (s < 10 ? '0' : '') + s : s + ' s';
        }
        return Number(x.s).toLocaleString();
    }
    function badge(key) {
        var b = BADGES[key] || [key, 'Common'];
        return el('span', { 'class': 'pf-badge' + (b[1] === 'Secret' ? ' secret' : ''), style: '--pf-r:' + (RARITY[b[1]] || '#888'), title: b[1] + ' DASH Parkour badge' }, [el('i'), b[0]]);
    }
    // (only what there is: an account that hasn't played gets nothing here)
    function extras(host, p) {
        style();
        var box = el('div', { 'class': 'pf' });
        if (p.badges && p.badges.length) {
            box.appendChild(el('h3', { text: 'Badges' }));
            box.appendChild(el('div', { 'class': 'pf-badges' }, p.badges.map(badge)));
        }
        if (p.recent) {
            box.appendChild(el('h3', { text: 'Most recent game' }));
            box.appendChild(el('ul', { 'class': 'pf-list' }, [el('li', {}, [el('span', {}, [gameName(p.recent)]), el('em', { text: ago(p.recent.at) })])]));
        }
        if (p.games && p.games.length) {
            box.appendChild(el('h3', { text: 'Most played' }));
            box.appendChild(el('ul', { 'class': 'pf-list' }, p.games.map(function (g) { return el('li', {}, [el('span', {}, [gameName(g)]), el('em', { text: playtime(g.ms) })]); })));
        }
        if (p.places && p.places.length) {
            box.appendChild(el('h3', { text: 'Leaderboard places' }));
            box.appendChild(el('ul', { 'class': 'pf-list' }, p.places.map(function (x) {
                return el('li', {}, [el('b', { text: '#' + x.r }), el('span', { text: x.game + ' · ' + x.what }), el('em', { text: score(x) + ' · of ' + x.of })]);
            })));
        }
        if (box.firstChild) host.appendChild(box);
    }

    function settings(host, p, opts) {
        style();
        var note = el('div', { 'class': 'pf-err', role: 'status' });
        function send(body, undo) {
            note.textContent = 'Saving…';
            S.call('/profile/settings', body).then(function () { note.textContent = 'Saved.'; }, function (e) { note.textContent = (e && e.error) || 'Couldn’t save that.'; if (undo) undo(); });
        }
        function tick(text, on, key) {
            var c = el('input', { type: 'checkbox' });
            c.checked = on;
            c.addEventListener('change', function () { var b = {}; b[key] = c.checked; send(b, function () { c.checked = !c.checked; }); });
            return el('label', {}, [c, el('span', { text: text })]);
        }
        var box = el('div', { 'class': 'pf' }, [
            tick('Show me notifications for friend requests and invites', p.mine.notify, 'notify'),
            tick('Hide my profile from the public (friends still see it)', p.mine['private'], 'private')
        ]);
        var got = opts && opts.noGames ? [] : p.mine.got.filter(function (k) { return BADGES[k]; });
        if (got.length) {
            var chosen = (p.badges || []).slice();
            box.appendChild(el('h3', { text: 'Badges on your profile (up to three)' }));
            box.appendChild(el('div', { 'class': 'pf-picks' }, got.map(function (k) {
                var c = el('input', { type: 'checkbox' });
                c.checked = chosen.indexOf(k) >= 0;
                c.addEventListener('change', function () {
                    if (c.checked && chosen.length >= 3) { c.checked = false; note.textContent = 'Three at most: take one off first.'; return; }
                    if (c.checked) chosen.push(k); else chosen.splice(chosen.indexOf(k), 1);
                    send({ badges: chosen });
                });
                return el('label', {}, [c, el('span', { text: BADGES[k][0] })]);
            })));
        }
        box.appendChild(note);
        host.appendChild(box);
    }

    window.DKProfile = { load: load, status: status, shut: shut, extras: extras, settings: settings, badgeNames: BADGES };
})();
