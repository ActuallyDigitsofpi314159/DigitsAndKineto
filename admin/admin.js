/* ==========================================================================
   ADMIN PAGE (digitsandkineto.com/admin): Digits and Kineto, and the helpers they
   appoint, signed in to their D&K accounts (no admin keys).

   Everyone here (Digitsofpi, Kineto and the helpers):
     Runs       the runs waiting for review, by game (the game with the most first,
                each game's oldest run first): watch the run right here (DASH Parkour
                plays it inside the page), then Approve or Deny
     Online     the party server's status and every party with its players: Kick
     Stats      [2026-12-09] every number, only to look at: right now, players by day and
                hour (what dash-party stats shows), accounts and the boards, playtime by
                game, and the Cloudflare relay's usage
   Digitsofpi and Kineto only:
     Players    find an account: ban, make helper (5 clicks), hide, rename, erase its
                DASH runs; the helpers; the banned usernames (unban). [2026-12-09] Click a
                name: its email, playtime and top games, and its last internet addresses
                (90 days) with where they are and who else used them; the map of where
                everyone is, and the addresses several accounts share
     Resets     password reset requests: approve or deny
     Reports    [2026-12-09] a helper's /report in DASH: the player and their chat lines; ban or dismiss
     Scores     the scores server: counts, a board (remove a
                score), and wiping every board
     Pi         the Pi's commands (dash-party status, update, restart, log...), and
                setting up the Cloudflare relay (its usage: on Stats)

   ?run=ID     opens that run (the link in the phone notice)
   ?reset=ID   opens the Resets tab with that request
   ?report=ID  opens the Reports tab with that report
   Everything is checked on the Pi: this page only shows what the account may do.
   (Testing on this computer: localStorage "dk.party.api" = "http://127.0.0.1:8787")
   ========================================================================== */
(function () {
    'use strict';

    var host = document.getElementById('adm');
    var S = window.DKScores;
    if (!S || !S.call) {
        host.innerHTML = '<p class="adm-wait">The D&amp;K accounts can&rsquo;t be reached right now.</p>';
        return;
    }
    var PARTY = 'https://party.digitsandkineto.com';
    try { PARTY = localStorage.getItem('dk.party.api') || PARTY; } catch (e) {}
    var qs = new URLSearchParams(location.search);
    var want = { run: qs.get('run') || '', reset: qs.get('reset') || '', report: qs.get('report') || '' };

    var me = null;       // { name, role }
    var tab = '';
    var timers = [];

    // ---------------- little helpers ----------------
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function el(tag, cls, html) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (html != null) e.innerHTML = html;
        return e;
    }
    function ago(t) {
        var s = Math.max(0, (Date.now() - t) / 1000);
        if (s < 60) return 'just now';
        if (s < 3600) return Math.floor(s / 60) + ' min ago';
        if (s < 86400) return Math.floor(s / 3600) + ' h ago';
        return Math.floor(s / 86400) + ' d ago';
    }
    function when(t) {
        return t ? new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '?';
    }
    function day(t) {
        return t ? new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '?';
    }
    function dur(s) {
        s = Math.round(s || 0);
        var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
        return d ? d + 'd ' + h + 'h' : h ? h + 'h ' + m + 'm' : m + 'm';
    }
    function key() {
        try { return localStorage.getItem('dk.scores.key') || ''; } catch (e) { return ''; }
    }
    // the scores server's admin commands (as the signed-in account)
    function adm(path, body) {
        return S.call('/admin' + path, body || {});
    }
    // the party server (the account's key goes with it)
    function party(path, body, timeout) {
        var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timer = ctl && setTimeout(function () { ctl.abort(); }, timeout || 10000);
        return fetch(PARTY + path, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.assign({ key: key() }, body || {})),
            cache: 'no-store',
            signal: ctl ? ctl.signal : undefined
        }).then(function (r) {
            if (timer) clearTimeout(timer);
            return r.json().catch(function () { return {}; }).then(function (j) {
                if (!r.ok) throw { code: r.status, error: j.error || 'The party server said ' + r.status + '.', data: j };
                return j;
            });
        }, function () {
            if (timer) clearTimeout(timer);
            throw { code: 0, error: 'Can’t reach the party server.' };
        });
    }
    function errText(e) {
        return (e && e.error) || 'That didn’t work.';
    }
    // a button that asks before it does something ("Ban: sure?"). checks: how many
    // more clicks it takes after the first (1 unless said: Make helper 5, Wipe 20);
    // 4 seconds without one and it starts over
    function sureButton(label, cls, go, checks) {
        var b = el('button', 'adm-btn ' + (cls || ''), esc(label));
        b.type = 'button';
        checks = checks || 1;
        var left = 0, t = 0;
        var reset = function () { left = 0; b.textContent = label; b.classList.remove('armed'); };
        b.onclick = function () {
            clearTimeout(t);
            if (!left) left = checks + 1;
            left--;
            if (left) {
                b.textContent = label + ': sure?' + (checks > 1 ? ' (' + left + ' more click' + (left === 1 ? '' : 's') + ')' : '');
                b.classList.add('armed');
                t = setTimeout(reset, 4000);
                return;
            }
            reset();
            go(b);
        };
        return b;
    }
    function button(label, cls, go) {
        var b = el('button', 'adm-btn ' + (cls || ''), esc(label));
        b.type = 'button';
        b.onclick = function () { go(b); };
        return b;
    }
    function note(box, text, bad) {
        var n = box.querySelector('.adm-note') || box.appendChild(el('p', 'adm-note'));
        n.textContent = text;
        n.classList.toggle('bad', !!bad);
    }
    function stopTimers() {
        timers.forEach(function (t) { clearInterval(t); clearTimeout(t); });
        timers = [];
    }

    // ---------------- signing in ----------------
    function start() {
        stopTimers();
        host.innerHTML = '<p class="adm-wait">Checking your account&hellip;</p>';
        if (!S.player) return signIn('');
        adm('/me').then(function (j) {
            if (!j.player) return signIn('');
            if (!j.role) return signIn('This page is for Digits, Kineto and their helpers. ' + esc(j.player.name) + ' isn’t one of them.');
            me = { name: j.player.name, role: j.role };
            dash();
        }, function (e) {
            host.innerHTML = '<p class="adm-wait">' + esc(errText(e)) + '</p>';
            var again = button('Try again', '', start);
            host.appendChild(again);
        });
    }
    function signIn(why) {
        me = null;
        host.innerHTML = '';
        var w = el('div', 'adm-signin');
        w.appendChild(el('p', 'adm-lead', why || 'Sign in with your D&amp;K account: Digitsofpi, Kineto or a helper.'));
        var box = el('div', 'adm-acct');
        w.appendChild(box);
        host.appendChild(w);
        S.accountForm(box);
    }
    var lastName = S.player ? S.player.name + '|' + (S.player.role || '') : '';
    S.on(function (p) {
        var n = p ? p.name + '|' + (p.role || '') : '';
        if (n === lastName) return;
        lastName = n;
        start();
    });

    // ---------------- the dashboard ----------------
    var TABS = [
        ['runs', 'Runs', ''],
        ['online', 'Online', ''],
        ['stats', 'Stats', ''],
        ['players', 'Players', 'dev'],
        ['resets', 'Resets', 'dev'],
        ['reports', 'Reports', 'dev'],
        ['scores', 'Scores', 'dev'],
        ['pi', 'Pi', 'dev']
    ];
    var bar, pane;
    function dash() {
        host.innerHTML = '';
        var top = el('div', 'adm-top');
        top.appendChild(el('div', 'adm-who', 'Signed in as <b>' + esc(me.name) + '</b>' + (me.role === 'helper' ? ' <span class="adm-tag helper">helper</span>' : ' <span class="adm-tag dev">developer</span>')));
        var out = button('Sign out', 'ghost', function () {
            S.call('/signout', {}).catch(function () {}).then(function () {
                try { localStorage.removeItem('dk.scores.key'); localStorage.removeItem('dk.scores.me'); } catch (e) {}
                location.reload();
            });
        });
        top.appendChild(out);
        host.appendChild(top);
        bar = el('nav', 'adm-tabs');
        bar.setAttribute('role', 'tablist');
        TABS.forEach(function (t) {
            if (t[2] === 'dev' && me.role !== 'dev') return;
            var b = el('button', 'adm-tab', esc(t[1]));
            b.type = 'button';
            b.dataset.tab = t[0];
            b.setAttribute('role', 'tab');
            b.onclick = function () { show(t[0]); };
            bar.appendChild(b);
        });
        host.appendChild(bar);
        pane = el('div', 'adm-pane');
        host.appendChild(pane);
        show(want.reset && me.role === 'dev' ? 'resets' : want.report && me.role === 'dev' ? 'reports' : 'runs');
    }
    function show(name) {
        stopTimers();
        tab = name;
        [].forEach.call(bar.children, function (b) {
            var on = b.dataset.tab === name;
            b.classList.toggle('on', on);
            b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        pane.innerHTML = '';
        var pg = document.querySelector('.adm-page');
        if (pg) pg.classList.toggle('is-wide', name === 'runs'); // (the runs: as big as the window allows)
        ({ runs: runsTab, online: onlineTab, stats: statsTab, players: playersTab, resets: resetsTab, reports: reportsTab, scores: scoresTab, pi: piTab })[name]();
    }

    // ---------------- Runs: watch, approve, deny ----------------
    // The run plays in ONE DASH Parkour kept in the page (R.ifr): the next run goes to it
    // as a message, so the game starts up only once (moving or replacing the frame would
    // start it all over again).
    var R = { games: [], sel: '', busy: false };
    function runsTab() {
        var wrap = el('div', 'adm-runs');
        var list = el('div', 'adm-runlist');
        var view = el('div', 'adm-runview');
        wrap.appendChild(list);
        wrap.appendChild(view);
        pane.appendChild(wrap);
        R.list = list;
        R.view = view;
        R.head = el('div', 'adm-runhead-box');
        view.appendChild(R.head);
        R.frameBox = null;
        R.ifr = null;
        R.ifrId = '';
        R.ifrReady = false;
        if (want.run) { R.sel = want.run; want.run = ''; }
        loadRuns(true);
        timers.push(setInterval(function () { if (tab === 'runs' && !document.hidden) loadRuns(false); }, 60000));
    }
    function allRuns() {
        var a = [];
        R.games.forEach(function (g) { g.runs.forEach(function (r) { r.game = g.game; a.push(r); }); });
        return a;
    }
    // [2026-12-08] the player fetches the runs waiting ahead of time, so switching is quick
    function prefetch() {
        if (!R.ifrReady || !R.ifr || !R.games) return;
        var ids = allRuns().filter(function (r) { return /^dash-/.test(r.board); }).map(function (r) { return r.id; });
        if (ids.length) R.ifr.contentWindow.postMessage({ dkv: 'prefetch', ids: ids }, location.origin);
    }
    function loadRuns(first) {
        adm('/pending').then(function (j) {
            R.games = j.games || [];
            drawRunList();
            var all = allRuns();
            prefetch();
            var has = all.some(function (r) { return r.id === R.sel; });
            if (!has && R.sel && first) {
                // (a link to a run that isn't waiting any more)
                viewMsg('That run has been dealt with already (or is too old).');
                R.sel = '';
            } else if (!has && all.length) {
                openRun(all[0].id);
            } else if (has && first) {
                openRun(R.sel);
            } else if (!all.length) {
                R.sel = '';
                viewMsg('Nothing to review right now.');
            }
        }, function (e) {
            R.list.innerHTML = '';
            R.list.appendChild(el('p', 'adm-note bad', esc(errText(e))));
        });
    }
    function drawRunList() {
        var L = R.list;
        L.innerHTML = '';
        var n = allRuns().length;
        L.appendChild(el('p', 'adm-count', n ? n + ' run' + (n === 1 ? '' : 's') + ' waiting' : 'No runs waiting'));
        R.games.forEach(function (g) {
            var sec = el('section', 'adm-game');
            sec.appendChild(el('h2', '', esc(g.game) + ' <span>' + g.runs.length + '</span>'));
            g.runs.forEach(function (r) {
                var b = el('button', 'adm-run' + (r.id === R.sel ? ' on' : ''));
                b.type = 'button';
                b.dataset.id = r.id;
                b.innerHTML = '<b>' + esc(r.what) + '</b> <span class="t">' + esc(S.time(r.ms)) + '</span><br><span class="n">' + esc(r.name) + '</span> <span class="a">' + esc(ago(r.at)) + '</span>';
                b.onclick = function () { openRun(r.id); };
                sec.appendChild(b);
            });
            L.appendChild(sec);
        });
    }
    // a line instead of a run (the player stays, hidden)
    function viewMsg(text) {
        R.head.innerHTML = '';
        R.head.appendChild(el('p', 'adm-empty', esc(text)));
        if (R.frameBox) R.frameBox.hidden = true;
    }
    // the run in the player: started with it the first time, then sent to it
    function showFrame(id) {
        if (!R.frameBox) {
            var box = R.frameBox = el('div', 'adm-framebox');
            var fr = el('div', 'adm-frame');
            var ifr = R.ifr = document.createElement('iframe');
            ifr.title = 'The run, played back in DASH Parkour';
            ifr.allow = 'autoplay; fullscreen';
            ifr.src = '../dash-parkour/?review=' + encodeURIComponent(id) + '&embed=1' + (/audiotest/.test(location.search) ? '&audiotest' : '');
            R.ifrId = id;
            fr.appendChild(ifr);
            box.appendChild(fr);
            var tools = el('div', 'adm-frametools');
            tools.appendChild(el('p', 'adm-tip', 'Space: play or pause. Left and right: 2 seconds back or on. The slider on the bar sets the speed (0.25x to 6x).'));
            var big = el('button', 'adm-btn ghost small', 'Full screen');
            big.type = 'button';
            big.onclick = function () {
                var go = fr.requestFullscreen || fr.webkitRequestFullscreen;
                if (go) go.call(fr);
                try { ifr.focus(); } catch (e) {}
            };
            tools.appendChild(big);
            box.appendChild(tools);
            R.view.appendChild(box);
            return;
        }
        R.frameBox.hidden = false;
        if (R.ifrId === id) return;
        R.ifrId = id;
        if (R.ifrReady) R.ifr.contentWindow.postMessage({ dkv: 'run', id: id }, location.origin);
        // (not listening yet: it asks for the run once it is, see the message below)
    }
    window.addEventListener('message', function (e) {
        if (!R.ifr || e.source !== R.ifr.contentWindow || e.origin !== location.origin || !e.data) return;
        if (e.data.dkv === 'hello') {
            R.ifrReady = true;
            prefetch();
            if (R.ifrId && e.data.id !== R.ifrId) R.ifr.contentWindow.postMessage({ dkv: 'run', id: R.ifrId }, location.origin);
        }
    });
    function openRun(id) {
        R.sel = id;
        [].forEach.call(R.list.querySelectorAll('.adm-run'), function (b) { b.classList.toggle('on', b.dataset.id === id); });
        var V = R.head;
        V.innerHTML = '<p class="adm-wait">Getting the run&hellip;</p>';
        var run = allRuns().filter(function (r) { return r.id === id; })[0];
        adm('/run', { id: id, nodata: true }).then(function (v) {
            if (R.sel !== id) return;
            drawRun(v, run);
        }, function (e) {
            if (R.sel !== id) return;
            V.innerHTML = '';
            V.appendChild(el('p', 'adm-note bad', esc(errText(e))));
            if (R.frameBox) R.frameBox.hidden = true;
            if (e && e.data && e.data.gone) loadRuns(false);
        });
    }
    function drawRun(v, run) {
        var V = R.head;
        V.innerHTML = '';
        var head = el('div', 'adm-runhead');
        var place = 1;
        (v.top || []).forEach(function (t) { if (t.name !== v.name && t.s < v.ms) place++; });
        var bits = [S.time(v.ms) + (v.gt ? ' (their game said ' + gameClock(v.gt) + ')' : ''), 'would be #' + place];
        if (v.best) bits.push('their best on the board: ' + S.time(v.best));
        if (v.mode && v.mode !== 'solo') bits.push('multiplayer ' + v.mode);
        head.appendChild(el('h2', '', esc(v.what || v.board) + ' by ' + esc(v.name || '?')));
        head.appendChild(el('p', 'adm-runinfo', esc(bits.join(' · ')) + '<br>Sent ' + esc(when(v.at))));
        var warn = [];
        if (v.first) warn.push('Would be #1.');
        if (v.lag) warn.push("Their game's clock fell " + (v.lag / 1000).toFixed(2) + "s behind the server's: the game ran slow or stopped for a moment, so the run took longer than its time (sent here for that).");
        if (warn.length) head.appendChild(el('p', 'adm-warn', warn.map(esc).join('<br>')));
        V.appendChild(head);
        var act = el('div', 'adm-act');
        var msg = el('p', 'adm-note');
        head.appendChild(act);
        head.appendChild(msg);
        // the run itself: DASH Parkour plays it (the speed slider is on its bar)
        if (/^dash-/.test(v.board)) {
            showFrame(v.id);
        } else {
            V.appendChild(el('p', 'adm-empty', 'There’s no replay for this game.'));
            if (R.frameBox) R.frameBox.hidden = true;
        }
        var decide = function (ok) {
            return function (b) {
                if (R.busy) return;
                R.busy = true;
                b.disabled = true;
                msg.textContent = 'Sending…';
                S.call('/dash/review', { id: v.id, ok: ok }).then(function (j) {
                    R.busy = false;
                    msg.textContent = j.done === 'approved' ? (j.recorded ? 'Approved: it’s on the board now.' : 'Approved (they already have a better time on the board).') : j.done === 'denied' ? 'Denied: they’ll see this time was denied (for a day).' : 'That player isn’t there any more.';
                    next(v.id);
                }, function (e) {
                    R.busy = false;
                    b.disabled = false;
                    msg.textContent = errText(e);
                    msg.classList.add('bad');
                    if (e && e.data && e.data.gone) next(v.id);
                });
            };
        };
        // ([2026-12-08] a helper's own run: another helper, Digits or Kineto approves it)
        if (v.own) act.appendChild(el('p', 'adm-small', 'This is your own run: another helper, Digits or Kineto can approve it.'));
        else act.appendChild(sureButton('Approve', 'ok', decide(true)));
        act.appendChild(sureButton('Deny', 'no', decide(false)));
    }
    // the next run to watch: the next one of the same game (or the first of all)
    function next(doneId) {
        var all = allRuns();
        var i = -1;
        all.forEach(function (r, k) { if (r.id === doneId) i = k; });
        var cur = all[i];
        var rest = all.filter(function (r) { return r.id !== doneId; });
        var same = cur ? rest.filter(function (r) { return r.game === cur.game; }) : [];
        var pick = same[0] || rest[0];
        R.games.forEach(function (g) { g.runs = g.runs.filter(function (r) { return r.id !== doneId; }); });
        R.games = R.games.filter(function (g) { return g.runs.length; });
        setTimeout(function () {
            if (tab !== 'runs') return;
            R.sel = pick ? pick.id : '';
            drawRunList();
            if (pick) openRun(pick.id);
            else viewMsg('All done: nothing else to review.');
            loadRuns(false);
        }, 1400);
    }
    function gameClock(frames) {
        // DASH's own clock: 60 frames a second
        var s = frames / 60, m = Math.floor(s / 60);
        s -= m * 60;
        return (m ? m + ':' + (s < 10 ? '0' : '') : '') + s.toFixed(2) + (m ? '' : 's');
    }

    // ---------------- Online: the party server, parties, kick ----------------
    function onlineTab() {
        var box = el('div', 'adm-box');
        pane.appendChild(box);
        var stat = el('div', 'adm-stats');
        var list = el('div', 'adm-parties');
        box.appendChild(stat);
        box.appendChild(list);
        var load = function () {
            party('/api/staff').then(function (j) {
                var s = j.status || {};
                stat.innerHTML = '';
                [['Players online', s.online], ['In parties', s.inParties], ['Parties open', s.parties], ['Playing', s.playing], ['Parties since start', s.made], ['Server up', dur(s.up)], ['Pi up', dur(s.piUp)], ['Pi load', s.load || '?'], ['Server memory', (s.mem || '?') + ' MB']].forEach(function (r) {
                    stat.appendChild(el('div', 'adm-stat', '<span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b>'));
                });
                if (s.maint) stat.appendChild(el('p', 'adm-warn', 'Maintenance: ' + esc(s.maint)));
                list.innerHTML = '';
                if (!(j.parties || []).length) list.appendChild(el('p', 'adm-empty', 'No parties open.'));
                (j.parties || []).forEach(function (p) {
                    var card = el('div', 'adm-party');
                    card.appendChild(el('h3', '', esc(p.name) + ' <span>' + p.n + '/' + p.max + (p.priv ? ' · private' : '') + (p.playing ? ' · playing' : '') + '</span>'));
                    var ul = el('ul');
                    p.players.forEach(function (pl) {
                        var li = el('li', '', esc(pl.name) + (pl.host ? ' <i>host</i>' : '') + (pl.admin ? ' <i class="dev">developer</i>' : '') + (pl.helper ? ' <i class="helper">helper</i>' : ''));
                        if (!pl.admin) {
                            li.appendChild(sureButton('Kick', 'no small', function (b) {
                                b.disabled = true;
                                party('/api/admin', { action: 'kick', party: p.id, name: pl.name }).then(function (r) {
                                    note(box, r.text || 'Kicked.');
                                    setTimeout(load, 1500);
                                }, function (e) {
                                    b.disabled = false;
                                    note(box, errText(e), true);
                                });
                            }));
                        }
                        ul.appendChild(li);
                    });
                    card.appendChild(ul);
                    list.appendChild(card);
                });
            }, function (e) {
                stat.innerHTML = '';
                stat.appendChild(el('p', 'adm-note bad', esc(errText(e))));
            });
        };
        load();
        timers.push(setInterval(function () { if (tab === 'online' && !document.hidden) load(); }, 15000));
    }

    // ---------------- [2026-12-09] Stats: every number, only to look at ----------------
    // (the party server: right now, and players by day and hour, as dash-party stats; the
    // scores server: accounts, boards, playtime; the Cloudflare relay's usage)
    function statsTab() {
        var box = el('div', 'adm-box adm-statspage');
        pane.appendChild(box);
        var sec = function (title, sub) {
            var d = el('div', 'adm-sub', '<h2>' + esc(title) + '</h2>' + (sub ? '<p class="adm-small">' + sub + '</p>' : ''));
            var body = el('div', '', '<p class="adm-wait">Loading&hellip;</p>');
            d.appendChild(body);
            box.appendChild(d);
            return body;
        };
        var tiles = function (into, rows) {
            var t = el('div', 'adm-stats');
            rows.forEach(function (r) { if (r) t.appendChild(el('div', 'adm-stat', '<span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b>' + (r[2] ? '<i>' + esc(r[2]) + '</i>' : ''))); });
            into.appendChild(t);
        };
        var table = function (into, head, rows) {
            var t = el('table', 'adm-stable');
            t.innerHTML = '<thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
                rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
            var w = el('div', 'adm-stablewrap');
            w.appendChild(t);
            into.appendChild(w);
        };
        var when2 = function (t) { return t ? when(t) : 'never'; };
        var bad = function (into) { return function (e) { into.innerHTML = ''; into.appendChild(el('p', 'adm-note bad', esc(errText(e)))); }; };
        var nowB = sec('Right now'), daysB = sec('Players by day', 'A player counts after a minute of play that day (quick visits are left out). From the party server (what <b>dash-party stats</b> shows).'),
            hoursB = sec('Busiest hours', 'Players online on average, by hour (the Pi&rsquo;s time).'),
            acctB = sec('Accounts and leaderboards'), gamesB = sec('Playtime by game', 'A player counts with a minute or more.'),
            relayB = sec('Cloudflare relay', 'For players whose networks block direct links (1,000 GB a month free; setting it up: the Pi tab).');
        var load = function () {
            party('/api/staff').then(function (j) {
                var st = j.status || {};
                nowB.innerHTML = '';
                tiles(nowB, [['Players online', st.online], ['In parties', st.inParties], ['Parties open', st.parties], ['Playing a level', st.playing], ['Parties since start', st.made], ['Server up', dur(st.up)], ['Pi up', dur(st.piUp)], ['Pi load', st.load || '?'], ['Server memory', (st.mem || '?') + ' MB']]);
                if (st.maint) nowB.appendChild(el('p', 'adm-warn', 'Maintenance: ' + esc(st.maint)));
                var ps = j.parties || [];
                if (ps.length) nowB.appendChild(el('p', 'adm-small', ps.map(function (p) { return esc(p.name) + ' (' + p.n + '/' + p.max + (p.playing ? ', playing' : '') + ')'; }).join(' · ') + ' &nbsp;<span>(kick: the Online tab)</span>'));
            }, bad(nowB));
            party('/api/stats').then(function (j) {
                daysB.innerHTML = '';
                tiles(daysB, [['Most at once ever', j.peak && j.peak.n, when2(j.peak && j.peak.at)], ['Most in multiplayer at once', j.mpPeak && j.mpPeak.n, when2(j.mpPeak && j.mpPeak.at)], ['Different players', j.totalPlayers, 'since ' + day(j.since)]]);
                table(daysB, ['Day', 'Players', 'New', 'Multiplayer', 'Most at once', 'Parties', 'Joins', 'Links that failed'], (j.days || []).slice().reverse().slice(0, 14).map(function (d) {
                    return [d.day, d.players, d.newPlayers, d.mpPlayers, d.peak, d.parties, d.joins, d.linkFails];
                }));
                hoursB.innerHTML = '';
                var hrs = j.hours || [], most = Math.max.apply(null, hrs.concat([0.1]));
                var bars = el('div', 'adm-hours');
                hrs.forEach(function (v, h) {
                    bars.appendChild(el('div', 'adm-hour', '<i style="height:' + Math.round(v / most * 100) + '%" title="' + esc(v) + ' on average"></i><span>' + (h % 3 === 0 ? (h < 10 ? '0' : '') + h : '') + '</span>'));
                });
                hoursB.appendChild(bars);
            }, function (e) { bad(daysB)(e); bad(hoursB)(e); });
            adm('/stats').then(function (j) {
                acctB.innerHTML = '';
                tiles(acctB, [['Accounts', j.accounts], ['With an email', j.withEmail], ['Beat DASH', j.beatDash], ['Helpers', j.helpers], ['Hidden from boards', j.hidden], ['Banned names', j.banned], ['Runs waiting', j.waiting], ['Reports open', j.reportsOpen], ['Games going', j.going.wumpus + j.going.maze + j.going.timed], ['Game errors (since restart)', j.oops]]);
                table(acctB, ['Day', 'New accounts'], j.days.slice().reverse().map(function (d) { return [d.day, d.accounts]; }));
                var bd = j.boards.slice().sort(function (a, b) { return b.n - a.n; });
                if (bd.length) table(acctB, ['Board', 'Players on it'], bd.map(function (b) { return [b.game + ' · ' + b.what, b.n]; }));
                gamesB.innerHTML = '';
                table(gamesB, ['Game', 'Playtime', 'Last 7 days', 'Players', 'Last 7 days', 'Deaths'], j.games.slice().sort(function (a, b) { return b.playMs - a.playMs; }).map(function (g) {
                    return [g.name, durMs(g.playMs), durMs(g.play7Ms), g.players, g.players7, g.deaths];
                }));
            }, function (e) { bad(acctB)(e); bad(gamesB)(e); });
            party('/api/cfstatus', {}).then(function (j) { relayB.innerHTML = ''; relayB.appendChild(el('p', 'adm-line2', esc(j.text || 'OK.'))); }, bad(relayB));
        };
        load();
        timers.push(setInterval(function () { if (tab === 'stats' && !document.hidden) load(); }, 60000));
    }

    // ---------------- Players (Digitsofpi and Kineto) ----------------
    function playersTab() {
        var box = el('div', 'adm-box');
        pane.appendChild(box);
        var f = el('form', 'adm-row', '<input id="adm-q" type="search" placeholder="Find a username (or leave empty for the newest)" autocomplete="off" spellcheck="false"><button class="adm-btn" type="submit">Find</button>');
        box.appendChild(f);
        var detail = el('div', 'adm-pdetail');
        detail.hidden = true;
        box.appendChild(detail);
        box.openPlayer = function (name) { playerDetail(name, detail, box); };
        var table = el('div', 'adm-table adm-players');
        box.appendChild(table);
        var mapBox = el('div', 'adm-sub');
        box.appendChild(mapBox);
        playersMap(mapBox, box);
        var helpersBox = el('div', 'adm-sub');
        box.appendChild(helpersBox);
        var bannedBox = el('div', 'adm-sub');
        box.appendChild(bannedBox);
        var find = function () {
            var q = f.querySelector('input').value.trim();
            adm('/players', { q: q }).then(function (j) {
                var rows = (j.players || []).slice().sort(function (a, b) { return b.at - a.at; });
                table.innerHTML = '';
                table.style.maxHeight = '';
                if (!rows.length) { table.appendChild(el('p', 'adm-empty', 'Nobody found.')); return; }
                rows.forEach(function (p) { table.appendChild(playerRow(p, box, find)); });
                // [2026-12-08] 20 players show; the rest scroll (so Helpers and Banned stay in sight)
                var kids = table.children;
                if (kids.length > 20) table.style.maxHeight = (kids[20].offsetTop - kids[0].offsetTop) + 'px';
            }, function (e) { note(box, errText(e), true); });
        };
        f.onsubmit = function (e) { e.preventDefault(); find(); };
        find();
        var banned = function () {
            adm('/banned').then(function (j) {
                bannedBox.innerHTML = '<h2>Banned usernames</h2>';
                var b = j.banned || [];
                if (!b.length) { bannedBox.appendChild(el('p', 'adm-empty', 'None.')); return; }
                b.forEach(function (x) {
                    var row = el('div', 'adm-line', '<b>' + esc(x.name) + '</b> <span>' + esc(day(x.at)) + (x.by ? ' by ' + esc(x.by) : '') + '</span>');
                    row.appendChild(sureButton('Unban', '', function () {
                        adm('/unban', { name: x.name }).then(function () { note(box, x.name + ' can be used as a username again.'); banned(); }, function (e) { note(box, errText(e), true); });
                    }));
                    bannedBox.appendChild(row);
                });
            }, function () {});
        };
        banned();
        box.reloadBanned = banned;
        // who the helpers are (Make helper / Remove helper are on each player above)
        var helpers = function () {
            adm('/helpers').then(function (j) {
                helpersBox.innerHTML = '<h2>Helpers</h2><p class="adm-small">Helpers can watch runs and approve or deny them, kick players (on the Online tab, or with /kick in DASH Parkour, where their name shows ADMIN), and /report a player to you (the Reports tab). They can&rsquo;t ban, and they don&rsquo;t get the developer tools.</p>';
                var h = j.helpers || [];
                if (!h.length) { helpersBox.appendChild(el('p', 'adm-empty', 'No helpers yet. Find a player above and click Make helper.')); return; }
                h.forEach(function (x) {
                    var row = el('div', 'adm-line', '<b>' + esc(x.name) + '</b> <span>since ' + esc(day(x.since)) + '</span>');
                    row.appendChild(sureButton('Remove helper', 'no', function () {
                        adm('/helper', { name: x.name, on: false }).then(function (r) { note(box, r.text); helpers(); find(); }, function (e) { note(box, errText(e), true); });
                    }));
                    helpersBox.appendChild(row);
                });
            }, function () {});
        };
        helpers();
        box.reloadHelpers = helpers;
    }
    function playerRow(p, box, reload) {
        var row = el('div', 'adm-player');
        var tag = p.role === 'dev' ? ' <span class="adm-tag dev">developer</span>' : p.role === 'helper' ? ' <span class="adm-tag helper">helper</span>' : '';
        row.appendChild(el('div', 'adm-pname', '<button type="button" class="adm-plink" title="Email, playtime, addresses">' + esc(p.name) + '</button>' + tag + (p.hide ? ' <span class="adm-tag">hidden</span>' : '') + '<br><span>joined ' + esc(day(p.at)) + ' · ' + p.devices + ' device' + (p.devices === 1 ? '' : 's') + (p.won ? ' · beat DASH' : '') + '</span>'));
        row.querySelector('.adm-plink').onclick = function () { box.openPlayer(p.name); };
        var act = el('div', 'adm-pact');
        var done = function (text) { return function () { note(box, text); reload(); }; };
        var bad = function (e) { note(box, errText(e), true); };
        if (p.role !== 'dev') {
            act.appendChild(sureButton(p.role === 'helper' ? 'Remove helper' : 'Make helper', '', function () {
                adm('/helper', { name: p.name, on: p.role !== 'helper' }).then(function (j) { note(box, j.text); reload(); box.reloadHelpers(); }, bad);
            }, p.role === 'helper' ? 1 : 5));
            act.appendChild(sureButton(p.hide ? 'Show on boards' : 'Hide from boards', '', function () {
                adm('/hide', { name: p.name, on: !p.hide }).then(done(p.hide ? p.name + ' shows on the boards again.' : p.name + ' is hidden from the boards.'), bad);
            }));
            act.appendChild(button('Rename', '', function () {
                var to = prompt('A new username for ' + p.name + ' (3 to 16 letters, numbers or _):', p.name);
                if (!to || to === p.name) return;
                adm('/rename', { name: p.name, to: to.trim() }).then(done(p.name + ' is ' + to.trim() + ' now.'), bad);
            }));
            act.appendChild(sureButton('Erase DASH runs', '', function () {
                adm('/erase', { name: p.name }).then(function (j) { note(box, 'Erased ' + j.n + ' DASH time' + (j.n === 1 ? '' : 's') + ' of ' + p.name + '.'); reload(); }, bad);
            }));
            act.appendChild(sureButton('Ban', 'no', function () {
                adm('/ban', { name: p.name }).then(function () {
                    note(box, 'Banned ' + p.name + ': the account and all its times are gone, and nobody can use that username again.');
                    reload();
                    if (box.reloadBanned) box.reloadBanned();
                }, bad);
            }));
        }
        row.appendChild(act);
        return row;
    }

    // [2026-12-09] one player in full: email, playtime by game, the last addresses (where,
    // and the other accounts on them), and a small map of them
    function durMs(ms) {
        var m = Math.round(ms / 60000);
        if (ms < 60000) return Math.floor(ms / 1000) + 's';
        return m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60 < 10 ? '0' : '') + (m % 60) + 'm' : m + 'm';
    }
    function place(g) {
        if (!g) return 'unknown place';
        return [g.city, g.region, g.country].filter(function (x, i, a) { return x && a.indexOf(x) === i; }).join(', ') || 'unknown place';
    }
    // the world (admin/world.svg, kept here: nothing is asked of a map website) with circles
    function worldMap(spots, big) {
        var m = el('div', 'adm-map' + (big ? ' big' : ''));
        var most = 1;
        spots.forEach(function (p) { most = Math.max(most, p.n || 1); });
        var dots = spots.filter(function (p) { return p.lat != null && p.lon != null; }).map(function (p) {
            var r = (big ? 1.4 : 2.2) + Math.sqrt((p.n || 1) / most) * (big ? 6 : 3);
            return '<circle cx="' + (p.lon + 180).toFixed(2) + '" cy="' + (90 - p.lat).toFixed(2) + '" r="' + r.toFixed(2) + '"><title>' + esc(p.title || '') + '</title></circle>';
        }).join('');
        m.innerHTML = '<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><image href="world.svg" x="0" y="0" width="360" height="180"/>' + dots + '</svg>';
        return m;
    }
    function playerDetail(name, detail, box) {
        detail.hidden = false;
        detail.innerHTML = '<p class="adm-wait">Loading ' + esc(name) + '&hellip;</p>';
        detail.scrollIntoView({ block: 'nearest' });
        adm('/player', { name: name }).then(function (j) {
            detail.innerHTML = '';
            var head = el('div', 'adm-pd-head', '<h2>' + esc(j.name) + '</h2>');
            head.appendChild(button('Close', 'ghost', function () { detail.hidden = true; detail.innerHTML = ''; }));
            detail.appendChild(head);
            var facts = [
                ['Email', j.email ? esc(j.email) : '<i>none</i>'],
                ['Joined', esc(day(j.at))],
                ['Playtime', esc(durMs(j.playMs)) + (j.games.length ? '' : ' (none yet)')],
                ['Board scores', esc(j.boards)],
                ['Devices', esc(j.devices) + (j.won ? ' · beat DASH' : '')]
            ];
            var dl = el('div', 'adm-pd-facts');
            facts.forEach(function (f) { dl.appendChild(el('div', '', '<span>' + f[0] + '</span><b>' + f[1] + '</b>')); });
            detail.appendChild(dl);
            if (j.games.length) {
                detail.appendChild(el('h3', '', 'Top games'));
                var gl = el('div', 'adm-pd-games');
                j.games.forEach(function (g) {
                    var pct = j.playMs ? Math.round(g.ms / j.playMs * 100) : 0;
                    gl.appendChild(el('div', 'adm-pd-game', '<span>' + esc(g.name) + '</span><i style="--w:' + pct + '%"></i><b>' + esc(durMs(g.ms)) + '</b>'));
                });
                detail.appendChild(gl);
            }
            detail.appendChild(el('h3', '', 'Internet addresses <span class="adm-small">(the last ' + 5 + ', 90 days)</span>'));
            if (!j.ips.length) detail.appendChild(el('p', 'adm-empty', 'None yet (addresses are kept from Dec 9, 2026 on, as the account is used).'));
            j.ips.forEach(function (x) {
                var line = el('div', 'adm-pd-ip', '<code>' + esc(x.ip) + '</code> <span>' + esc(place(x.geo)) + '</span><span class="adm-small">' + esc(x.n) + ' visit' + (x.n === 1 ? '' : 's') + ' · first ' + esc(day(x.first)) + ' · last ' + esc(when(x.last)) + '</span>');
                if (x.others.length) {
                    var o = el('div', 'adm-pd-others', '<b>' + x.others.length + ' other account' + (x.others.length === 1 ? '' : 's') + ' here:</b> ');
                    x.others.forEach(function (n) {
                        var b = el('button', 'adm-plink', esc(n));
                        b.type = 'button';
                        b.onclick = function () { box.openPlayer(n); };
                        o.appendChild(b);
                    });
                    line.appendChild(o);
                }
                detail.appendChild(line);
            });
            var spots = j.ips.filter(function (x) { return x.geo; }).map(function (x) { return { lat: x.geo.lat, lon: x.geo.lon, n: x.n, title: x.ip + ': ' + place(x.geo) }; });
            if (spots.length) detail.appendChild(worldMap(spots, false));
            if (!j.geoDb) detail.appendChild(el('p', 'adm-small', 'No GeoIP database on the Pi yet, so no places (dk-geoip downloads it).'));
        }, function (e) { detail.innerHTML = ''; note(box, errText(e), true); detail.hidden = true; });
    }
    // where everyone is: a circle per place (bigger: more accounts), and the addresses
    // several accounts used (spam accounts, or a family or school)
    function playersMap(mapBox, box) {
        mapBox.innerHTML = '<h2>Where players are</h2><p class="adm-wait">Loading&hellip;</p>';
        adm('/geo').then(function (j) {
            mapBox.innerHTML = '<h2>Where players are</h2>';
            mapBox.appendChild(el('p', 'adm-small', j.accounts + ' account' + (j.accounts === 1 ? '' : 's') + ' with an address in the last 90 days. ' +
                (j.geoDb ? 'Places are rough (the city), from DB-IP\'s free database on the Pi (<a href="https://db-ip.com" target="_blank" rel="noopener">IP Geolocation by DB-IP</a>, ' + esc(j.geoDb.built) + ').' : 'No GeoIP database on the Pi yet (dk-geoip downloads it), so no places.')));
            mapBox.appendChild(worldMap(j.places.map(function (p) {
                return { lat: p.lat, lon: p.lon, n: p.n, title: place(p) + ': ' + p.n + ' account' + (p.n === 1 ? '' : 's') + ' (' + p.names.join(', ') + (p.n > p.names.length ? '...' : '') + ')' };
            }), true));
            if (j.places.length) {
                var top = el('div', 'adm-places');
                j.places.slice(0, 12).forEach(function (p) { top.appendChild(el('div', '', '<span>' + esc(place(p)) + '</span><b>' + p.n + '</b>')); });
                mapBox.appendChild(top);
            }
            mapBox.appendChild(el('h3', '', 'Addresses several accounts used'));
            if (!j.shared.length) mapBox.appendChild(el('p', 'adm-empty', 'None.'));
            j.shared.forEach(function (x) {
                var line = el('div', 'adm-pd-ip', '<code>' + esc(x.ip) + '</code> <span>' + esc(place(x.geo)) + '</span> <b>' + x.names.length + ' accounts:</b> ');
                x.names.forEach(function (n) {
                    var b = el('button', 'adm-plink', esc(n));
                    b.type = 'button';
                    b.onclick = function () { box.openPlayer(n); };
                    line.appendChild(b);
                });
                mapBox.appendChild(line);
            });
        }, function (e) { mapBox.innerHTML = '<h2>Where players are</h2>'; note(box, errText(e), true); });
    }

    // ---------------- Resets (Digitsofpi and Kineto) ----------------
    function resetsTab() {
        var box = el('div', 'adm-box');
        pane.appendChild(box);
        var list = el('div', '');
        box.appendChild(list);
        var load = function () {
            adm('/resets').then(function (j) {
                list.innerHTML = '';
                var r = j.resets || [];
                if (!r.length) { list.appendChild(el('p', 'adm-empty', 'No password reset requests.')); return; }
                r.forEach(function (v) {
                    var card = el('div', 'adm-reset' + (v.id === want.reset ? ' on' : ''));
                    card.appendChild(el('h3', '', esc(v.name) + ' <span class="adm-tag">' + esc(v.state) + '</span>'));
                    card.appendChild(el('p', 'adm-line2', esc(v.line)));
                    card.appendChild(el('p', 'adm-small', 'Asked ' + esc(when(v.at)) + ' · account made ' + esc(day(v.created)) + (v.by ? ' · ' + esc(v.state) + ' by ' + esc(v.by) + ' ' + esc(when(v.decidedAt)) : '')));
                    if (v.state === 'open') {
                        var act = el('div', 'adm-act');
                        var go = function (ok) {
                            return function () {
                                S.call('/reset/decide', { id: v.id, ok: ok }).then(function () { note(box, ok ? 'Approved: that device can choose a new password now.' : 'Denied.'); load(); }, function (e) { note(box, errText(e), true); });
                            };
                        };
                        act.appendChild(sureButton('Approve', 'ok', go(true)));
                        act.appendChild(sureButton('Deny', 'no', go(false)));
                        card.appendChild(act);
                    }
                    list.appendChild(card);
                });
            }, function (e) { note(box, errText(e), true); });
        };
        load();
        timers.push(setInterval(function () { if (tab === 'resets' && !document.hidden) load(); }, 30000));
    }

    // ---------------- Reports (Digitsofpi and Kineto) ----------------
    function reportsTab() {
        var box = el('div', 'adm-box');
        pane.appendChild(box);
        box.appendChild(el('p', 'adm-small', 'A helper (or Digits or Kineto) typed <b>/report NAME</b> in DASH Parkour: the player and what they wrote in that chat. Ban takes their D&amp;K account and its times, and nobody can use that username again.'));
        var list = el('div', '');
        box.appendChild(list);
        var load = function () {
            adm('/reports').then(function (j) {
                list.innerHTML = '';
                var r = j.reports || [];
                if (!r.length) { list.appendChild(el('p', 'adm-empty', 'No reports.')); return; }
                r.forEach(function (v) {
                    var card = el('div', 'adm-reset' + (v.id === want.report ? ' on' : ''));
                    card.appendChild(el('h3', '', esc(v.name) + ' <span class="adm-tag">' + esc(v.state) + '</span>' + (v.account ? '' : ' <span class="adm-tag">no account</span>')));
                    var said = el('div', 'adm-said');
                    if (!v.lines.length) said.appendChild(el('p', 'adm-empty', 'Nothing they wrote was in that chat.'));
                    v.lines.forEach(function (x) { said.appendChild(el('p', '', esc(x))); });
                    card.appendChild(said);
                    card.appendChild(el('p', 'adm-small', 'Reported by ' + esc(v.by) + ' ' + esc(when(v.at)) + (v.party ? ' · party ' + esc(v.party) : '') + (v.decidedBy ? ' · ' + esc(v.state) + ' by ' + esc(v.decidedBy) + ' ' + esc(when(v.decidedAt)) : '')));
                    if (v.state === 'open') {
                        var act = el('div', 'adm-act');
                        var go = function (ban) {
                            return function () {
                                adm('/report', { id: v.id, ban: ban }).then(function (k) { note(box, k.text); load(); }, function (e) { note(box, errText(e), true); });
                            };
                        };
                        if (v.account) act.appendChild(sureButton('Ban', 'no', go(true)));
                        act.appendChild(sureButton('Dismiss', '', go(false)));
                        card.appendChild(act);
                    }
                    list.appendChild(card);
                });
                var on = list.querySelector('.adm-reset.on');
                if (on) { on.scrollIntoView({ block: 'center' }); want.report = ''; }
            }, function (e) { note(box, errText(e), true); });
        };
        load();
        timers.push(setInterval(function () { if (tab === 'reports' && !document.hidden) load(); }, 30000));
    }

    // ---------------- Scores (Digitsofpi and Kineto) ----------------
    function scoresTab() {
        var box = el('div', 'adm-box');
        pane.appendChild(box);
        var st = el('div', 'adm-stats');
        box.appendChild(st);
        adm('/status').then(function (j) {
            [['Accounts', j.players], ['Hidden', j.hidden], ['Runs waiting', j.pending], ['Wumpus going', j.runs], ['Maze going', j.mazeRuns], ['Timed going', j.timedRuns], ['DASH devices', j.playDevices]].forEach(function (r) {
                st.appendChild(el('div', 'adm-stat', '<span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b>'));
            });
        }, function (e) { note(box, errText(e), true); });
        // a board: the top 100, and removing a score
        var bsec = el('div', 'adm-sub', '<h2>A board</h2>');
        var bf = el('form', 'adm-row', '<input type="text" placeholder="Board id, like dash-1, dash-total, wumpus, maze, gp-1, pol-total" autocomplete="off" spellcheck="false" autocapitalize="off"><button class="adm-btn" type="submit">Show</button>');
        var btab = el('div', 'adm-table');
        bsec.appendChild(bf);
        bsec.appendChild(btab);
        box.appendChild(bsec);
        var showBoard = function (b) {
            adm('/board', { b: b }).then(function (j) {
                btab.innerHTML = '';
                if (!j.rows.length) { btab.appendChild(el('p', 'adm-empty', 'Nobody on it.')); return; }
                j.rows.forEach(function (r, i) {
                    var row = el('div', 'adm-line', '<b>' + (i + 1) + '. ' + esc(r.name) + '</b> <span>' + esc(j.time ? S.time(r.s) : j.dur ? S.dur(r.s) : r.s) + ' · ' + esc(day(r.at)) + (r.hide ? ' · hidden' : '') + '</span>');
                    if (!/^dash-(a|total)/.test(b)) {
                        row.appendChild(sureButton('Remove', 'no small', function () {
                            adm('/remove', { name: r.name, board: b }).then(function () { note(box, 'Removed ' + r.name + ' from ' + b + '.'); showBoard(b); }, function (e) { note(box, errText(e), true); });
                        }));
                    }
                    btab.appendChild(row);
                });
            }, function (e) { note(box, errText(e), true); });
        };
        bf.onsubmit = function (e) { e.preventDefault(); var b = bf.querySelector('input').value.trim(); if (b) showBoard(b); };
        // wipe every board
        var wsec = el('div', 'adm-sub adm-danger', '<h2>Wipe every board</h2><p class="adm-small">Every score and playtime on every board goes, for everyone (accounts and saved progress stay). This can&rsquo;t be undone.</p>');
        wsec.appendChild(sureButton('Wipe every board', 'no', function () {
            var t = prompt('Type WIPE to wipe every board.');
            if (t !== 'WIPE') return;
            adm('/wipe', { sure: 'WIPE' }).then(function (j) { note(box, 'Wiped (' + j.n + ' scores).'); }, function (e) { note(box, errText(e), true); });
        }, 20));
        box.appendChild(wsec);
    }

    // ---------------- Pi: dash-party commands ----------------
    var QUICK = [['Status', 'status'], ['Update', 'update'], ['Restart', 'restart'], ['Fix', 'fix'], ['Errors', 'errors'], ['Log', 'log'], ['Stats', 'stats'], ['History', 'history'], ['Bans', 'bans'], ['Relay', 'turn'], ['Test notice', 'notify test']];
    function piTab() {
        var box = el('div', 'adm-box');
        pane.appendChild(box);
        box.appendChild(el('p', 'adm-lead', 'Runs <b>dash-party</b> commands on the Pi. Allowed: status, stats, errors, log, history [N], bans, unban NAME, notify [on|off|test], turn [guide|off], fix, restart, update.'));
        var quick = el('div', 'adm-quick');
        box.appendChild(quick);
        var f = el('form', 'adm-row', '<input type="text" placeholder="a command, like: history 12" autocomplete="off" spellcheck="false" autocapitalize="off"><button class="adm-btn ok" type="submit">Run</button>');
        box.appendChild(f);
        var st = el('p', 'adm-small');
        box.appendChild(st);
        var out = el('pre', 'adm-out');
        box.appendChild(out);
        var busy = false, id = '', from = 0, fails = 0, cls = [];
        var lock = function (on) { busy = on; [].forEach.call(box.querySelectorAll('button'), function (b) { b.disabled = on; }); };
        var addText = function (t) {
            t = t.replace(/\r(?!\n)/g, '\n');
            var parts = t.split(/\x1b\[([0-9;?]*)([A-Za-z])/);
            for (var i = 0; i < parts.length; i++) {
                if (i % 3 === 0) {
                    if (parts[i]) { var s = document.createElement('span'); s.className = cls.join(' '); s.textContent = parts[i]; out.appendChild(s); }
                } else if (i % 3 === 1) {
                    if (parts[i + 1] === 'm') {
                        (parts[i] || '0').split(';').forEach(function (n) {
                            n = +n;
                            if (n === 0) cls = [];
                            else { var m = { 1: 'b', 2: 'd', 31: 'r', 32: 'g', 33: 'y', 36: 'c' }[n]; if (m && cls.indexOf(m) < 0) cls.push(m); }
                        });
                    }
                    i++;
                }
            }
            out.scrollTop = out.scrollHeight;
        };
        var poll = function () {
            if (tab !== 'pi') { lock(false); return; }
            party('/api/cmdout', { id: id, from: from }).then(function (j) {
                fails = 0;
                if (j.text) { addText(j.text); from = j.next; }
                if (j.done) { lock(false); cls = []; st.textContent = j.code === '0' ? 'Done.' : 'Finished with a problem (code ' + j.code + ').'; return; }
                st.textContent = j.waiting ? 'Waiting for the Pi to start it…' : 'Running…';
                timers.push(setTimeout(poll, j.text ? 400 : 1200));
            }, function (e) {
                if (e && e.code) { lock(false); st.textContent = errText(e); return; }
                fails++;
                st.textContent = 'The server is restarting (normal during an update or restart). Still waiting… (' + fails + ')';
                if (fails > 150) { lock(false); st.textContent = 'The server didn’t come back. Check the Pi.'; return; }
                timers.push(setTimeout(poll, 2000));
            });
        };
        var go = function (line) {
            if (busy) return;
            if (/^\s*update/.test(line) && !confirm('Update the server now? Parties playing right now get cut off for a few seconds while it restarts.')) return;
            if (/^\s*restart/.test(line) && !confirm('Restart the server and the tunnel? Parties get cut off for a few seconds.')) return;
            lock(true);
            out.textContent = '';
            st.textContent = 'Sending…';
            party('/api/cmd', { line: line }).then(function (j) {
                id = j.id; from = 0; fails = 0; cls = [];
                addText('$ dash-party ' + line + '\n');
                poll();
            }, function (e) { lock(false); st.textContent = errText(e); });
        };
        QUICK.forEach(function (q) { quick.appendChild(button(q[0], '', function () { go(q[1]); })); });
        f.onsubmit = function (e) { e.preventDefault(); var v = f.querySelector('input').value; if (!v.trim()) return; go(v.trim()); f.querySelector('input').value = ''; };
        relaySetup();
    }

    // ---------------- the Cloudflare relay: setting it up (under the Pi tab) ----------------
    // ([2026-12-09] its own box: running a command above locks that box's buttons. The
    // usage is on the Stats tab.)
    function relaySetup() {
        var box = el('div', 'adm-box');
        pane.appendChild(box);
        box.appendChild(el('h2', '', 'Cloudflare relay'));
        box.appendChild(el('p', 'adm-lead', 'For players whose networks block direct links. Cloudflare relays <b>1,000 GB a month for free</b>; the server watches Cloudflare&rsquo;s meter every minute and hard-stops the relay well before that. How much it has used: the Stats tab.'));
        var check = function () {};
        var setup = el('div', 'adm-sub', '<h2>Set it up</h2>' +
            '<ol class="adm-small"><li>Open <a href="https://dash.cloudflare.com/profile/api-tokens" target="_blank" rel="noopener">Cloudflare: My Profile, API Tokens</a>.</li>' +
            '<li>Next to <b>Global API Key</b>, press <b>View</b>, type your password, and copy the key.</li>' +
            '<li>Paste it below with the email you log into Cloudflare with.</li></ol>' +
            '<p class="adm-small">The server uses the Global API Key once, to make its own token that can only make relay keys and read the usage meter, and then forgets it.</p>');
        var f = el('form', 'adm-form',
            '<label>Cloudflare email<input name="e" type="email" autocomplete="off" spellcheck="false"></label>' +
            '<label>Global API Key<input name="gk" type="password" autocomplete="off" spellcheck="false"></label>' +
            '<details><summary>Or use an API token you made yourself</summary><p class="adm-small">A custom token with two Account permissions: <b>Calls</b> (or Realtime) Edit and <b>Account Analytics</b> Read.</p>' +
            '<label>Account ID<input name="a" autocomplete="off" spellcheck="false" placeholder="32 letters and numbers"></label>' +
            '<label>API token<input name="t" type="password" autocomplete="off" spellcheck="false"></label></details>' +
            '<label>Limit for any 30 days, in GB (900 if empty; at most 950)<input name="g" inputmode="numeric" autocomplete="off" placeholder="900"></label>' +
            '<button class="adm-btn ok" type="submit">Set up the relay</button>');
        setup.appendChild(f);
        box.appendChild(setup);
        var v = function (n) { return f.elements[n].value.replace(/\s+/g, ''); };
        f.onsubmit = function (e) {
            e.preventDefault();
            var mine = v('t');
            if (!mine && (!f.elements.e.value.trim() || !v('gk'))) { note(box, 'Fill in your Cloudflare email and Global API Key.', true); return; }
            note(box, 'Setting it up with Cloudflare… (this takes up to half a minute)');
            party('/api/cfset', mine ? { account: v('a'), token: mine, budget: v('g') } : { email: f.elements.e.value.trim(), gkey: v('gk'), budget: v('g') }, 60000).then(function (j) {
                note(box, j.text || 'Done.');
                f.reset();
                check();
            }, function (er) { note(box, errText(er), true); });
        };
    }

    start();
})();
