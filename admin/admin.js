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
                DASH runs, [2026-12-14] put a DASH time back (a run denied or removed by
                mistake); the helpers; the banned usernames (unban); [2026-12-14] the
                accounts their players deleted (kept 30 days: Restore). [2026-12-09] Click a
                name: its email, playtime and top games, and its last internet addresses
                (90 days) with where they are and who else used them; the map of where
                everyone is, and the addresses several accounts share
     Resets     password reset requests: approve or deny
     Reports    [2026-12-09] a helper's /report in DASH: the player and their chat lines; ban,
                [2026-12-12] temp ban (seconds) or dismiss
     Bugs       [2026-12-12] /bugreport in DASH: what the player wrote, where they were and their
                browser; Fixed, Not a bug (temp ban or ban the sender), or back to open
     Scores     the scores server: counts, a board (remove a
                score), and wiping every board
     Pi         the Pi's commands (dash-party status, update, restart, log...), and
                setting up the Cloudflare relay (its usage: on Stats)

   ?run=ID     opens that run (the link in the phone notice)
   ?reset=ID   opens the Resets tab with that request
   ?report=ID  opens the Reports tab with that report
   ?bug=ID     opens the Bugs tab with that bug report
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
    var want = { run: qs.get('run') || '', reset: qs.get('reset') || '', report: qs.get('report') || '', bug: qs.get('bug') || '', labreport: qs.get('labreport') || '', labcreport: qs.get('labcreport') || '', labsreport: qs.get('labsreport') || '', labcontest: qs.get('labcontest') || '', labavatars: qs.get('labavatars') || '', task: qs.get('task') || '' };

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
    // [2026-12-26] Tasks holds everything waiting (runs, reports, checks, resets); History the old lists
    var TABS = [
        ['tasks', 'Tasks', ''],
        ['players', 'Users', ''], // (helpers: to read only)
        ['stats', 'Stats', ''],
        ['history', 'History', ''],
        ['chat', 'Chat', ''], // ([2026-12-26] the helpers too)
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
        // [2026-12-30] raid lockdown: sign-ups closed and only trusted accounts post. 20 taps, so it
        // can't happen by accident: they start one (6 hours), end one, or cancel a planned one
        var state = { from: 0, until: 0 }, taps = 0, wait = 0;
        var lock = button('Raid lockdown', 'ghost', function () {
            clearTimeout(wait);
            wait = setTimeout(function () { taps = 0; draw(); }, 4000);
            if (++taps < 20) return draw();
            taps = 0;
            clearTimeout(wait);
            adm('/lockdown', { hours: state.until > Date.now() ? 0 : 6 }).then(shown, function (e) { draw(); window.alert(errText(e)); });
        });
        lock.style.touchAction = 'manipulation';
        // the banner over the whole page while a lockdown is on
        var alarm = el('div', '', 'RAID ALERT<br><span style="font-size:.55em;letter-spacing:0"></span>');
        alarm.setAttribute('role', 'alert');
        alarm.style.cssText = 'display:none;margin:0 0 14px;padding:14px;border:6px solid #ff8c00;border-radius:12px;text-align:center;font-weight:900;font-size:1.9rem;letter-spacing:.12em;color:#111;background:repeating-linear-gradient(45deg,#ffd400 0 18px,#ffab00 18px 36px)';
        function at(t) { return new Date(t).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }); }
        function draw() {
            var on = state.until > Date.now(), later = on && state.from > Date.now();
            alarm.style.display = on && !later ? 'block' : 'none';
            alarm.lastChild.textContent = 'Lockdown on until ' + at(state.until);
            var text = later ? 'Lockdown set: ' + at(state.from) + ' to ' + at(state.until) : on ? 'LOCKDOWN until ' + at(state.until) : 'Raid lockdown';
            lock.textContent = text + (taps ? ' (' + taps + '/20)' : later ? ' (20 taps cancels)' : on ? ' (20 taps ends it)' : '');
        }
        function shown(j) { state = { from: j.from || 0, until: j.until || 0 }; draw(); }
        function look() {
            if (!top.isConnected) return clearInterval(watch);
            adm('/lockdown').then(shown, function () {});
        }
        var watch = setInterval(look, 30000); // (so a planned one, or someone else's, shows up by itself)
        adm('/lockdown').then(shown, function () {});
        host.appendChild(alarm);
        top.appendChild(lock);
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
        show(qs.get('tab') === 'chat' ? 'chat' : 'tasks');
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
        if (pg) pg.classList.toggle('is-wide', false); // (the runs: as big as the window allows)
        ({ tasks: tasksTab, stats: statsTab, players: playersTab, history: historyTab, chat: chatTab, pi: piTab })[name]();
    }

    // ---------------- Chat: Digits and Kineto, live ----------------
    // [2026-12-18] A small chat for the two of us ([2026-12-26] and the helpers, who see what was said
    // from when they were let in; the Pi checks the role). Messages come
    // as they're sent: the page asks "anything new?" and the Pi answers when there is (or after
    // 20 seconds, and the page asks again). The last 500 messages are kept on the Pi.
    function chatTab() {
        var box = el('div', 'adm-chat');
        var here = el('div', 'adm-chathere', 'Connecting…');
        var logEl = el('div', 'adm-chatlog');
        var form = el('form', 'adm-chatform');
        var ta = el('textarea', 'adm-chatin');
        ta.rows = 2; ta.maxLength = 1000; ta.placeholder = 'Message (Enter sends, Shift+Enter makes a new line)';
        var send = el('button', 'adm-btn', 'Send');
        send.type = 'submit';
        var err = el('div', 'adm-chaterr');
        // [2026-12-30] a picture: the button, or paste one. It is made a small JPEG here first
        var pick = el('input');
        pick.type = 'file'; pick.accept = 'image/*'; pick.hidden = true;
        var add_pic = el('button', 'adm-btn ghost', 'Picture');
        add_pic.type = 'button';
        add_pic.onclick = function () { pick.click(); };
        pick.onchange = function () { if (pick.files[0]) sendPic(pick.files[0]); pick.value = ''; };
        ta.addEventListener('paste', function (ev) {
            var f = [].filter.call((ev.clipboardData || {}).files || [], function (x) { return /^image\//.test(x.type); })[0];
            if (f) { ev.preventDefault(); sendPic(f); }
        });
        function smaller(file, done) {
            var img = new Image(), url = URL.createObjectURL(file);
            img.onload = function () {
                URL.revokeObjectURL(url);
                var side = 1400, quality = 0.85, data = '';
                do {
                    var s = Math.min(1, side / Math.max(img.width, img.height)), c = document.createElement('canvas');
                    c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
                    var g = c.getContext('2d');
                    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
                    g.drawImage(img, 0, 0, c.width, c.height);
                    data = c.toDataURL('image/jpeg', quality).split(',')[1];
                    side = Math.round(side * 0.8); quality = Math.max(0.5, quality - 0.08);
                } while (data.length > 500000 && side > 200);
                done(data);
            };
            img.onerror = function () { URL.revokeObjectURL(url); err.textContent = 'That file isn\u2019t a picture this browser can read.'; };
            img.src = url;
        }
        function sendPic(file) {
            err.textContent = 'Sending the picture\u2026';
            smaller(file, function (data) {
                S.call('/admin/chat/send', { text: ta.value.trim(), pic: data }, 40000).then(function (j) {
                    err.textContent = ''; ta.value = ''; told = 0;
                    take({ messages: [j.message], last: j.message.id, here: null });
                }, function (e) { err.textContent = (e && e.error) || 'That didn\u2019t send.'; });
            });
        }
        var writing = el('div', 'adm-chattyping'); // [2026-12-28] "Kineto is typing…"
        writing.setAttribute('aria-live', 'polite');
        form.appendChild(add_pic); form.appendChild(pick); form.appendChild(ta); form.appendChild(send);
        box.appendChild(here); box.appendChild(logEl); box.appendChild(writing); box.appendChild(err); box.appendChild(form);
        pane.appendChild(box);
        var last = 0, seen = {}, day = '', alive = true;
        var live = function () { return alive && tab === 'chat' && box.isConnected; };
        function add(m) {
            if (seen[m.id]) return;
            seen[m.id] = 1;
            var d = new Date(m.at), dk = d.toDateString();
            if (dk !== day) { day = dk; logEl.appendChild(el('div', 'adm-chatday', esc(d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })))); }
            var row = el('div', 'adm-chatmsg' + (m.name === me.name ? ' mine' : ''));
            row.dataset.by = m.name; row.dataset.at = m.at; row.dataset.day = dk;
            row.title = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
            row.appendChild(el('div', 'adm-chatmeta', '<b>' + esc(m.name) + '</b> ' + esc(d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }))));
            if (m.text) {
                var tx = el('div', 'adm-chattext');
                tx.textContent = m.text; // (as text: nothing in it runs)
                row.appendChild(tx);
            }
            if (m.pic) {
                var pic = el('img', 'adm-chatpic');
                pic.alt = 'Picture from ' + m.name;
                pic.title = 'Click to make it bigger';
                pic.onclick = function () { pic.classList.toggle('big'); };
                row.appendChild(pic);
                S.call('/admin/chat/pic', { id: m.id }, 40000).then(function (j) {
                    var low = logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight < 80;
                    pic.onload = function () { if (low) logEl.scrollTop = logEl.scrollHeight; };
                    pic.src = 'data:image/jpeg;base64,' + j.pic;
                }, function () { pic.alt = 'Picture not available'; });
            }
            logEl.appendChild(row);
        }
        // takes a day-old message off the screen, and shows a name only above the first of a run of them
        function tidy() {
            [].slice.call(logEl.querySelectorAll('.adm-chatmsg')).forEach(function (r) { if (Date.now() - r.dataset.at > 86400000) r.remove(); });
            [].slice.call(logEl.querySelectorAll('.adm-chatday')).forEach(function (h) { if (!h.nextElementSibling || !h.nextElementSibling.classList.contains('adm-chatmsg')) h.remove(); });
            [].forEach.call(logEl.querySelectorAll('.adm-chatmsg'), function (r) {
                var p = r.previousElementSibling;
                r.classList.toggle('same', !!p && p.dataset.by === r.dataset.by && p.dataset.day === r.dataset.day);
            });
        }
        // (shown until the next word from the server, or 6 seconds without one)
        var quiet = 0, told = 0;
        function typingNow(names) {
            var others = names.filter(function (n) { return n !== me.name; });
            clearTimeout(quiet);
            writing.textContent = others.length ? others.join(', ') + (others.length > 1 ? ' are' : ' is') + ' typing\u2026' : '';
            if (others.length) quiet = setTimeout(function () { writing.textContent = ''; }, 6000);
        }
        // (tells the others I'm writing: at once, then every 3 seconds while I still am)
        ta.addEventListener('input', function () {
            var on = !!ta.value.trim();
            if (on ? Date.now() - told < 3000 : !told) return;
            told = on ? Date.now() : 0;
            S.call('/admin/chat/typing', { on: on }).catch(function () {});
        });
        function take(j) {
            if (j.typing) typingNow(j.typing);
            var low = logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight < 80;
            (j.messages || []).forEach(add);
            tidy();
            if (j.last > last) last = j.last;
            if (j.here) { var others = j.here.filter(function (n) { return n !== me.name; });
            here.innerHTML = others.length ? '<span class="adm-chatdot"></span>' + esc(others.join(', ')) + ' is here' : 'Only you are here right now'; }
            if (low || !logEl.childNodes.length) logEl.scrollTop = logEl.scrollHeight;
        }
        function poll(first) {
            if (!live()) return;
            S.call('/admin/chat/poll', { after: last, wait: first ? 0 : 20000, seen: !document.hidden }, 40000).then(function (j) {
                err.textContent = '';
                take(j);
                poll(false);
            }, function (e) {
                err.textContent = 'Reconnecting…';
                if (live()) setTimeout(function () { poll(false); }, 3000);
            });
        }
        form.onsubmit = function (ev) {
            ev.preventDefault();
            var t = ta.value.trim();
            if (!t || send.disabled) return;
            send.disabled = true;
            S.call('/admin/chat/send', { text: t }).then(function (j) {
                send.disabled = false; err.textContent = ''; ta.value = ''; told = 0;
                take({ messages: [j.message], last: j.message.id, here: null });
                ta.focus();
            }, function (e) { send.disabled = false; err.textContent = (e && e.error) || 'That didn\u2019t send.'; });
        };
        ta.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); form.requestSubmit(); } });
        poll(true);
        timers.push(setTimeout(function () { ta.focus(); }, 50));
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
        if (v.lag) warn.push("Their game's clock fell " + (v.lag / 1000).toFixed(2) + "s behind the server's: the game ran slow or stopped for a moment, so the run took longer than its time (sent here for that). Approve puts it on the board as " + ((v.ms + v.lag) / 1000).toFixed(2) + "s, with that added.");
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
        if (tab === 'tasks') { setTimeout(R.done, 1400); return; }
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

    // ---------------- the parties open now, with Kick (on the Stats tab) ----------------
    function partyCards(into, parties, box, reload) {
        var list = el('div', 'adm-parties');
        into.appendChild(list);
        if (!parties.length) { list.appendChild(el('p', 'adm-empty', 'No parties open.')); return; }
        parties.forEach(function (p) {
            var card = el('div', 'adm-party');
            card.appendChild(el('h3', '', esc(p.name) + ' <span>' + p.n + '/' + p.max + (p.priv ? ' · private' : '') + (p.playing ? ' · playing' : '') + '</span>'));
            var ul = el('ul');
            (p.players || []).forEach(function (pl) {
                var li = el('li', '', esc(pl.name) + (pl.host ? ' <i>host</i>' : '') + (pl.admin ? ' <i class="dev">developer</i>' : '') + (pl.helper ? ' <i class="helper">helper</i>' : ''));
                if (!pl.admin) {
                    li.appendChild(sureButton('Kick', 'no small', function (b) {
                        b.disabled = true;
                        party('/api/admin', { action: 'kick', party: p.id, name: pl.name }).then(function (r) {
                            note(box, r.text || 'Kicked.');
                            setTimeout(reload, 1500);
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
        var acctB = sec('Accounts and leaderboards'), gamesB = sec('Playtime by game', 'A player counts with a minute or more.');
        var nowB = sec('Right now', 'The parties open, with Kick (helpers too: the only thing that can be changed on this tab).'), daysB = sec('Players by day', 'A player counts after a minute of play that day (quick visits are left out). From the party server (what <b>dash-party stats</b> shows).'),
            hoursB = sec('Busiest hours', 'Players online on average, by hour (the Pi&rsquo;s time).'),
            holB = sec('DASH holiday event: Dashing All the Way', 'Each account counts once; a device counts once only if it was never signed in. The main game only.'),
            relayB = sec('Cloudflare relay', 'For players whose networks block direct links (1,000 GB a month free; setting it up: the Pi tab).');
        var load = function () {
            party('/api/staff').then(function (j) {
                var st = j.status || {};
                nowB.innerHTML = '';
                tiles(nowB, [['Players online', st.online], ['In parties', st.inParties], ['Parties open', st.parties], ['Playing a level', st.playing], ['Parties since start', st.made], ['Server up', dur(st.up)], ['Pi up', dur(st.piUp)], ['Pi load', st.load || '?'], ['Server memory', (st.mem || '?') + ' MB']]);
                if (st.maint) nowB.appendChild(el('p', 'adm-warn', 'Maintenance: ' + esc(st.maint)));
                partyCards(nowB, j.parties || [], box, load);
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
                tiles(acctB, [['Accounts', j.accounts], ['With an email', j.withEmail], ['Beat DASH', j.beatDash], ['Helpers', j.helpers], ['Hidden from boards', j.hidden], ['Banned names', j.banned], ['Temp banned now', j.tempBanned || 0], ['Runs waiting', j.waiting], ['Reports open', j.reportsOpen], ['Bugs open', j.bugsOpen || 0], ['Games going', j.going.wumpus + j.going.maze + j.going.timed], ['Game errors (since restart)', j.oops]]);
                table(acctB, ['Day', 'Accounts used', 'New accounts'], j.days.slice().reverse().map(function (d) { return [d.day, d.used === undefined ? '' : d.used, d.accounts]; }));
                acctB.appendChild(el('p', 'adm-small', 'Accounts used: the different accounts that played a game signed in that day.'));
                // [2026-12-12] the game errors themselves (Digits and Kineto): what went wrong in a
                // frame, where the game was, and on whose account (the last 50 since the restart)
                if (me.role === 'dev' && j.oops) {
                    var oopsBox = el('details', 'adm-oops');
                    oopsBox.appendChild(el('summary', '', 'Game errors (' + j.oops + ')'));
                    acctB.appendChild(oopsBox);
                    oopsBox.addEventListener('toggle', function () {
                        if (!oopsBox.open || oopsBox.dataset.got) return;
                        oopsBox.dataset.got = '1';
                        adm('/oops').then(function (o) {
                            table(oopsBox, ['When', 'Game', 'Error', 'Where', 'Who'], (o.oops || []).map(function (x) { return [when(x.at), x.game, x.msg + (x.n > 1 ? ' (frame ' + x.n + ')' : ''), x.where, x.who || 'guest']; }));
                            var st = (o.oops || []).map(function (x) { return x.msg + '\n' + x.where + '\n' + x.stack; }).join('\n\n');
                            if (st) oopsBox.appendChild(el('pre', 'adm-out', esc(st)));
                        }, function (e) { oopsBox.appendChild(el('p', 'adm-note bad', esc(errText(e)))); });
                    });
                }
                var bd = j.boards.slice().sort(function (a, b) { return b.n - a.n; });
                if (bd.length) table(acctB, ['Board', 'Players on it'], bd.map(function (b) { return [b.game + ' · ' + b.what, b.n]; }));
                gamesB.innerHTML = '';
                table(gamesB, ['Game', 'Playtime', 'Last 7 days', 'Players', 'Last 7 days', 'Deaths'], j.games.slice().sort(function (a, b) { return b.playMs - a.playMs; }).map(function (g) {
                    return [g.name, durMs(g.playMs), durMs(g.play7Ms), g.players, g.players7, g.deaths];
                }));
                // [2026-12-21] DASH's holiday event: an account counts once; a device counts once
                // only if it was never signed in
                var hol = j.holiday;
                holB.innerHTML = '';
                if (hol) {
                    tiles(holB, [['Started it', hol.people, hol.accounts + ' accounts, ' + hol.devices + ' guest devices'], ['Presents per person', hol.avg + ' of 20', 'on average'], ['Beat it', hol.won, 'all 20: Santa Dash']]);
                    var fr = [];
                    for (var n = 20; n >= 0; n--) if (hol.found[n]) fr.push([n + (n === 1 ? ' present' : ' presents'), hol.found[n]]);
                    if (fr.length) table(holB, ['Found', 'People'], fr);
                }
            }, function (e) { bad(acctB)(e); bad(gamesB)(e); bad(holB)(e); });
            party('/api/cfstatus', {}).then(function (j) { relayB.innerHTML = ''; relayB.appendChild(el('p', 'adm-line2', esc(j.text || 'OK.'))); }, bad(relayB));
        };
        load();
        timers.push(setInterval(function () { if (tab === 'stats' && !document.hidden) load(); }, 30000));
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
        var table = el('div', 'adm-table adm-players');
        box.appendChild(table);
        // [2026-12-09] a player's details open as a dropdown under their row (toggle: the name
        // again closes it); a player not in the list (another account on an address) opens above
        box.openPlayer = function (name, toggle) {
            var lc = String(name).toLowerCase(), row = null;
            [].forEach.call(table.querySelectorAll('.adm-player'), function (r) { if (r.dataset.lc === lc) row = r; });
            if (!row) { playerDetail(name, detail, box); return; }
            var d = row.nextElementSibling;
            if (d && d.classList.contains('adm-pdrop')) {
                if (toggle) { d.remove(); row.classList.remove('open'); }
                else d.scrollIntoView({ block: 'nearest' });
                return;
            }
            d = el('div', 'adm-pdetail adm-pdrop');
            row.parentNode.insertBefore(d, row.nextSibling);
            row.classList.add('open');
            playerDetail(name, d, box);
        };
        var mapBox = el('div', 'adm-sub');
        box.appendChild(mapBox);
        if (me.role === 'dev') playersMap(mapBox, box);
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
                var inB = drop(bannedBox, 'Banned usernames (' + (j.banned || []).length + ')', 'A temp ban shows when it ends; Unban ends it now.');
                var b = j.banned || [];
                if (!b.length) { inB.appendChild(el('p', 'adm-empty', 'None.')); return; }
                b.forEach(function (x) {
                    var row = el('div', 'adm-line', '<b>' + esc(x.name) + '</b> <span>' + (x.until ? 'temp ban until ' + esc(when(x.until)) + ', from ' : '') + esc(day(x.at)) + (x.by ? ' by ' + esc(x.by) : '') + '</span>');
                    if (x.others) row.appendChild(el('div', 'adm-small', 'Same address: ' + x.others.map(esc).join(', ')));
                    if (x.ipBanned) row.appendChild(el('div', 'adm-small', 'IP/device banned'));
                    if (x.canBlock) row.appendChild(sureButton('IP + device ban', '', function () {
                        adm('/block', { name: x.name }).then(function (r) { note(box, 'Blocked ' + r.addresses + ' address(es) and ' + r.devices + ' device(s) for ' + x.name + '.'); banned(); }, function (e) { note(box, errText(e), true); });
                    }));
                    if (me.role === 'dev') row.appendChild(sureButton('Unban', '', function () {
                        adm('/unban', { name: x.name }).then(function () { note(box, x.until ? x.name + '\u2019s temp ban is over.' : x.name + ' can be used as a username again.'); banned(); find(); }, function (e) { note(box, errText(e), true); });
                    }));
                    inB.appendChild(row);
                });
            }, function () {});
        };
        banned();
        box.reloadBanned = banned;
        // [2026-12-14] accounts their players deleted (the Account page): kept 30 days, then gone
        var deletedBox = el('div', 'adm-sub');
        box.appendChild(deletedBox);
        var deleted = function () {
            adm('/deleted').then(function (j) {
                var inD = drop(deletedBox, 'Deleted accounts (' + (j.deleted || []).length + ')', 'Players deleted these themselves. Each is kept 30 days, then gone for good.');
                var d = j.deleted || [];
                if (!d.length) { inD.appendChild(el('p', 'adm-empty', 'None.')); return; }
                d.forEach(function (x) {
                    var row = el('div', 'adm-line', '<b>' + esc(x.name) + '</b> <span>deleted ' + esc(day(x.at)) + ', gone for good ' + esc(day(x.until)) + '</span>');
                    if (me.role === 'dev') row.appendChild(sureButton('Restore', '', function () {
                        adm('/undelete', { name: x.name }).then(function (r) { note(box, r.text || x.name + '’s account is back.'); deleted(); find(); }, function (e) { note(box, errText(e), true); });
                    }));
                    inD.appendChild(row);
                });
            }, function () {});
        };
        deleted();
        // who the helpers are (Make helper / Remove helper are on each player above)
        var helpers = function () {
            adm('/helpers').then(function (j) {
                var inH = drop(helpersBox, 'Helpers (' + (j.helpers || []).length + ')', 'Helpers do Tasks (runs and first-pass moderation) and can read Users. They can&rsquo;t ban, and they don&rsquo;t see emails or addresses.');
                var h = j.helpers || [];
                if (!h.length) { inH.appendChild(el('p', 'adm-empty', 'No helpers yet. Find a player above and click Make helper.')); return; }
                h.forEach(function (x) {
                    var row = el('div', 'adm-line', '<b>' + esc(x.name) + '</b> <span>since ' + esc(day(x.since)) + '</span>');
                    if (me.role === 'dev') row.appendChild(sureButton('Remove helper', 'no', function () {
                        adm('/helper', { name: x.name, on: false }).then(function (r) { note(box, r.text); helpers(); find(); }, function (e) { note(box, errText(e), true); });
                    }));
                    inH.appendChild(row);
                });
            }, function () {});
        };
        helpers();
        box.reloadHelpers = helpers;
    }
    // [2026-12-12] a temp ban: how many seconds (asked), then go(secs)
    function tempBanAsk(name, go) {
        var t = prompt('Temp ban ' + name + ' for how many seconds? (600 = 10 minutes, 3600 = an hour, 86400 = a day) Their account can\u2019t sign in, play multiplayer, post times or save until then; its times and progress are kept.', '3600');
        if (t === null) return;
        var secs = Math.floor(Number(String(t).trim()));
        if (!(secs >= 1)) { alert('Type the seconds as a number, like 3600.'); return; }
        var why = whyAsk('Temp ban ' + name);
        if (why !== null) go(secs, why);
    }
    // [2026-12-23] banning, hiding or turning something down: why, which the person is shown. null: cancelled
    // [2026-12-28] a button that asks why on the page itself: a browser's own pop-up box can be
    // switched off or closed empty, and then nothing happened ("Hide button not working")
    function whyButton(label, cls, filled, go) {
        var form = null;
        var b = button(label, cls, function () {
            if (form) { form.remove(); form = null; return; }
            form = el('form', 'adm-why');
            var inp = el('input'), ok = el('button', 'adm-btn ' + cls, esc(label) + ': confirm');
            inp.type = 'text'; inp.maxLength = 300; inp.value = filled || '';
            inp.placeholder = 'Why? (they will see this)';
            inp.setAttribute('aria-label', 'Why (they will see this)');
            ok.type = 'submit';
            form.appendChild(inp); form.appendChild(ok);
            form.onsubmit = function (e) {
                e.preventDefault();
                var w = inp.value.trim();
                if (!w) { inp.placeholder = 'Type why first'; inp.focus(); return; }
                form.remove(); form = null;
                go(w);
            };
            b.parentNode.parentNode.insertBefore(form, b.parentNode.nextSibling);
            inp.focus();
        });
        return b;
    }
    // [2026-12-28] a few words back to whoever reported it, if you like (only they see them)
    function replyBox(host) {
        var wrap = el('div', 'adm-why'), inp = el('input');
        inp.type = 'text'; inp.maxLength = 300;
        inp.placeholder = 'Message to the person who reported (optional)';
        inp.setAttribute('aria-label', 'Message to the person who reported (optional)');
        wrap.appendChild(inp); host.appendChild(wrap);
        return inp;
    }
    function whyAsk(what) {
        var w = prompt(what + '\n\nType why (they will see this):', '');
        if (w === null) return null;
        w = w.trim();
        if (!w) { alert('Type a reason first: they\u2019re told why.'); return null; }
        return w.slice(0, 300);
    }
    // a closed drop-down in box (still open if it was), and where its lines go
    function drop(box, title, intro) {
        var was = box.querySelector('details'), d = el('details', 'adm-shared', '<summary>' + title + '</summary>');
        d.open = !!(was && was.open);
        d.appendChild(el('p', 'adm-small', intro));
        box.innerHTML = '';
        box.appendChild(d);
        return d;
    }
    function playerRow(p, box, reload) {
        var row = el('div', 'adm-player');
        row.dataset.lc = String(p.name).toLowerCase();
        var tag = p.role === 'dev' ? ' <span class="adm-tag dev">developer</span>' : p.role === 'helper' ? ' <span class="adm-tag helper">helper</span>' : '';
        row.appendChild(el('div', 'adm-pname', '<button type="button" class="adm-plink" title="Email, playtime, scores, addresses (click again to close)">' + esc(p.name) + ' <span class="adm-caret" aria-hidden="true">&#9662;</span></button>' + tag +
            ' <span class="adm-small">' + (p.online ? 'online now' : p.last ? 'last online ' + esc(ago(p.last)) : '') + ' · ' + (p.programs || 0) + ' program' + (p.programs === 1 ? '' : 's') + '</span>' + (p.hide ? ' <span class="adm-tag">hidden</span>' : '') + (p.locked > Date.now() ? ' <span class="adm-tag">temp banned until ' + esc(when(p.locked)) + '</span>' : '') + '<br><span>joined ' + esc(day(p.at)) + ' · ' + p.devices + ' device' + (p.devices === 1 ? '' : 's') + (p.won ? ' · beat DASH' : '') + '</span>'));
        row.querySelector('.adm-plink').onclick = function () { box.openPlayer(p.name, true); };
        var act = el('div', 'adm-pact');
        var done = function (text) { return function () { note(box, text); reload(); }; };
        var bad = function (e) { note(box, errText(e), true); };
        if (p.role !== 'dev' && me.role === 'dev') {
            act.appendChild(sureButton(p.role === 'helper' ? 'Remove helper' : 'Make helper', '', function () {
                adm('/helper', { name: p.name, on: p.role !== 'helper' }).then(function (j) { note(box, j.text); reload(); box.reloadHelpers(); }, bad);
            }, p.role === 'helper' ? 1 : 5));
            act.appendChild(sureButton(p.hide ? 'Show on boards' : 'Hide from boards', '', function () {
                var why = p.hide ? '' : whyAsk('Hide ' + p.name + ' from the boards');
                if (why === null) return;
                adm('/hide', { name: p.name, on: !p.hide, why: why }).then(done(p.hide ? p.name + ' shows on the boards again.' : p.name + ' is hidden from the boards.'), bad);
            }));
            act.appendChild(button('Rename', '', function () {
                var to = prompt('A new username for ' + p.name + ' (3 to 16 letters, numbers or _):', p.name);
                if (!to || to === p.name) return;
                var why = whyAsk('Rename ' + p.name + ' to ' + to.trim());
                if (why === null) return;
                adm('/rename', { name: p.name, to: to.trim(), why: why }).then(done(p.name + ' is ' + to.trim() + ' now.'), bad);
            }));
            act.appendChild(button('Temp ban', 'no', function () {
                tempBanAsk(p.name, function (secs, why) {
                    adm('/tempban', { name: p.name, secs: secs, why: why }).then(function (j) { note(box, j.text); reload(); if (box.reloadBanned) box.reloadBanned(); }, bad);
                });
            }));
            act.appendChild(button('Ban all on device/IP', 'no', function () {
                adm('/banall', { name: p.name }).then(function (j) {
                    if (!confirm(j.text + '\n\nDo it? ' + p.name + '\u2019s ban can\u2019t be undone; the other accounts can be put back for 30 days.')) return;
                    var why = whyAsk('Ban ' + p.name + ' and delete the other accounts');
                    if (why === null) return;
                    adm('/banall', { name: p.name, confirm: true, why: why }).then(function (k) { note(box, k.text); reload(); if (box.reloadBanned) box.reloadBanned(); }, bad);
                }, bad);
            }));
            act.appendChild(sureButton('Ban', 'no', function () {
                var why = whyAsk('Ban ' + p.name);
                if (why === null) return;
                adm('/ban', { name: p.name, why: why }).then(function () {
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
            head.appendChild(button('Close', 'ghost', function () {
                if (detail.classList.contains('adm-pdrop')) {
                    if (detail.previousElementSibling) detail.previousElementSibling.classList.remove('open');
                    detail.remove();
                } else { detail.hidden = true; detail.innerHTML = ''; }
            }));
            detail.appendChild(head);
            var facts = [
                ['Last online', j.online ? 'now' : esc(ago(j.last))],
                ['Joined', esc(day(j.at))],
                ['Playtime', esc(durMs(j.playMs)) + (j.games.length ? '' : ' (none yet)')],
                ['Board scores', esc(j.boards)],
                ['Devices', esc(j.devices) + (j.won ? ' · beat DASH' : '')]
            ];
            if (me.role === 'dev') facts.unshift(['Email', j.email ? esc(j.email) : '<i>none</i>']);
            var dl = el('div', 'adm-pd-facts');
            facts.forEach(function (f) { dl.appendChild(el('div', '', '<span>' + f[0] + '</span><b>' + f[1] + '</b>')); });
            detail.appendChild(dl);
            var progs = j.programs || [];
            var pl = el('details', 'adm-shared', '<summary>Programs (' + progs.length + ')</summary>');
            progs.forEach(function (g) {
                var line = el('div', 'adm-line', '<a href="../codelab/?p=' + encodeURIComponent(g.id) + '" target="_blank" rel="noopener">' + esc(g.title) + '</a> <span>' + g.votes + ' vote' + (g.votes === 1 ? '' : 's') + (g.hidden ? ' · hidden' : '') + '</span>');
                pl.appendChild(line);
            });
            detail.appendChild(pl);
            var voted = el('div', '');
            detail.appendChild(button('Who voted for their programs', 'small', function () {
                adm('/votes', { name: j.name }).then(function (v) {
                    voted.innerHTML = '';
                    if (!v.programs.length) { voted.appendChild(el('p', 'adm-empty', 'No votes yet.')); return; }
                    if (me.role === 'dev') voted.appendChild(el('p', 'adm-small', 'Voters with the same group number have used the same internet address.'));
                    v.programs.forEach(function (g) {
                        var d = el('details', 'adm-shared', '<summary>' + esc(g.title) + ' (' + g.voters.length + ')</summary>');
                        g.voters.forEach(function (x) { d.appendChild(el('div', 'adm-pd-ip', '<b>' + esc(x.name) + '</b> <span class="adm-small">voted ' + esc(when(x.voted)) + (x.group ? ' · group ' + x.group : '') + '</span>')); });
                        voted.appendChild(d);
                    });
                }, function (e) { note(box, errText(e), true); });
            }));
            detail.appendChild(voted);
            if (j.games.length) {
                detail.appendChild(el('h3', '', 'Top games'));
                var gl = el('div', 'adm-pd-games');
                j.games.forEach(function (g) {
                    var pct = j.playMs ? Math.round(g.ms / j.playMs * 100) : 0;
                    gl.appendChild(el('div', 'adm-pd-game', '<span>' + esc(g.name) + '</span><i style="--w:' + pct + '%"></i><b>' + esc(durMs(g.ms)) + '</b>'));
                });
                detail.appendChild(gl);
            }
            // [2026-12-09] their scores, each with Remove (from the old Scores tab)
            var sc = (j.scores || []).slice().sort(function (a, b) { return (a.game + a.board).localeCompare(b.game + b.board, undefined, { numeric: true }); });
            if (sc.length) {
                detail.appendChild(el('h3', '', 'Board scores'));
                var sl = el('div', 'adm-pd-scores');
                sc.forEach(function (x) {
                    var line = el('div', 'adm-line', '<b>' + esc(x.game) + ' · ' + esc(x.what) + '</b> <span>' + esc(x.time ? S.time(x.s) : x.dur ? S.dur(x.s) : x.s) + ' · ' + esc(day(x.at)) + '</span>');
                    if (me.role === 'dev') line.appendChild(sureButton('Remove', 'no small', function (b) {
                        b.disabled = true;
                        adm('/remove', { name: j.name, board: x.board }).then(function () {
                            note(box, 'Removed ' + j.name + ' from ' + x.what + ' (' + x.game + ').');
                            line.remove();
                        }, function (e) { b.disabled = false; note(box, errText(e), true); });
                    }));
                    sl.appendChild(line);
                });
                detail.appendChild(sl);
            }
            if (me.role !== 'dev') return;
            // [2026-12-14] a DASH time back on its board (a run denied or removed by mistake):
            // it goes on if it's their best there
            var dash = el('details', 'adm-shared', '<summary>DASH Parkour fixes</summary>');
            detail.appendChild(dash);
            dash.appendChild(el('p', 'adm-small', 'Put a time back:'));
            var rs = el('div', 'adm-line');
            var rsLv = document.createElement('select');
            for (var li = 0; li < 16; li++) {
                var o = document.createElement('option');
                o.value = 'dash-' + (li + 1);
                o.textContent = ['1', '2', '3', 'X'][li >> 2] + '-' + (li % 4 + 1);
                rsLv.appendChild(o);
            }
            var rsT = document.createElement('input');
            rsT.type = 'text';
            rsT.inputMode = 'decimal';
            rsT.placeholder = 'seconds, e.g. 41.35';
            rsT.size = 14;
            rs.appendChild(rsLv);
            rs.appendChild(document.createTextNode(' '));
            rs.appendChild(rsT);
            rs.appendChild(document.createTextNode(' '));
            rs.appendChild(sureButton('Put back', 'ok small', function (b) {
                var secs = Number(String(rsT.value).replace(',', '.').replace(/s$/i, ''));
                if (!(secs > 0)) { note(box, 'Type the time in seconds, like 41.35.', true); return; }
                b.disabled = true;
                adm('/restore', { name: j.name, board: rsLv.value, ms: Math.round(secs * 1000) }).then(function (r) {
                    b.disabled = false;
                    note(box, 'Put ' + S.time(r.ms) + ' back on ' + r.what + ' for ' + j.name + '.');
                }, function (e) { b.disabled = false; note(box, errText(e), true); });
            }));
            dash.appendChild(rs);
            dash.appendChild(sureButton('Erase their DASH runs', 'no small', function () {
                var why = whyAsk('Erase the DASH times of ' + j.name);
                if (why === null) return;
                adm('/erase', { name: j.name, why: why }).then(function (r) { note(box, 'Erased ' + r.n + ' DASH time(s) of ' + j.name + '.'); }, function (e) { note(box, errText(e), true); });
            }));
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
            var shared = el('details', 'adm-shared', '<summary>Addresses several accounts used (' + j.shared.length + ')</summary>');
            mapBox.appendChild(shared);
            if (!j.shared.length) shared.appendChild(el('p', 'adm-empty', 'None.'));
            j.shared.forEach(function (x) {
                var line = el('div', 'adm-pd-ip', '<code>' + esc(x.ip) + '</code> <span>' + esc(place(x.geo)) + '</span> <b>' + x.names.length + ' accounts:</b> ');
                x.names.forEach(function (n) {
                    var b = el('button', 'adm-plink', esc(n));
                    b.type = 'button';
                    b.onclick = function () { box.openPlayer(n); };
                    line.appendChild(b);
                });
                shared.appendChild(line);
            });
            // ([2026-12-27] accounts with the same email: names only, the address isn't sent)
            if (!j.emails) return;
            var mails = el('details', 'adm-shared', '<summary>Emails several accounts used (' + j.emails.length + ')</summary>');
            mapBox.appendChild(mails);
            if (!j.emails.length) mails.appendChild(el('p', 'adm-empty', 'None.'));
            j.emails.forEach(function (g) {
                var line = el('div', 'adm-pd-ip', '<b>' + g.length + ' accounts:</b> ');
                g.forEach(function (a) {
                    if (a.deleted) { line.appendChild(el('span', '', esc(a.name) + ' (deleted)')); return; }
                    var b = el('button', 'adm-plink', esc(a.name));
                    b.type = 'button';
                    b.onclick = function () { box.openPlayer(a.name); };
                    line.appendChild(b);
                });
                mails.appendChild(line);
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
    // [2026-12-20] reported direct messages (scores-friends.js): nobody is banned from here
    // by itself; Remove takes their reported messages out of the chat
    function messageReports() {
        var box = el('div', 'adm-box');
        pane.appendChild(box);
        box.appendChild(el('h3', '', 'Reported messages'));
        var list = el('div', '');
        box.appendChild(list);
        var load = function () {
            adm('/social/reports').then(function (j) {
                list.innerHTML = '';
                if (!j.open.length && !j.done.length) { list.appendChild(el('p', 'adm-empty', 'No message reports.')); return; }
                j.open.concat(j.done).forEach(function (v) {
                    var card = el('div', 'adm-reset');
                    card.appendChild(el('h3', '', esc(v.of) + ' <span class="adm-tag">' + esc(v.reason) + '</span>' + (v.profile ? ' <span class="adm-tag">profile</span>' : '') + (v.group ? ' <span class="adm-tag">in ' + esc(v.group) + '</span>' : '') + (v.done ? ' <span class="adm-tag">' + esc(v.done.action) + '</span>' : '')));
                    card.appendChild(el('p', 'adm-small', 'Reported by <b>' + esc(v.by) + '</b> ' + esc(when(v.at)) + (v.done ? ' · ' + esc(v.done.action) + ' by ' + esc(v.done.by) : '')));
                    var said = el('div', 'adm-said');
                    v.msgs.forEach(function (m) { said.appendChild(el('p', m.from === v.of ? 'adm-them' + (m.id === v.msg ? ' on' : '') : '', '<b>' + esc(m.from) + ':</b> ' + esc(m.x))); });
                    if (v.profile) {
                        // (what their profile said when it was reported, and the link to see it now)
                        said.appendChild(el('p', '', '<b>Name shown:</b> ' + esc((v.snap && v.snap.display) || '(none)')));
                        said.appendChild(el('p', '', '<b>Bio:</b> ' + esc((v.snap && v.snap.bio) || '(none)')));
                        var look = el('a', 'adm-btn', 'Open their profile'); look.href = '../profile/' + encodeURIComponent(v.of); look.target = '_blank'; look.rel = 'noopener';
                        said.appendChild(look);
                    } else if (!v.msgs.length) said.appendChild(el('p', 'adm-empty', 'No messages came with this report.'));
                    card.appendChild(said);
                    var act = el('div', 'adm-row');
                    var decide = function (action) { return function () { adm('/social/report', { id: v.id, action: action }).then(load, function (e) { note(box, errText(e), true); }); }; };
                    if (v.done) act.appendChild(button('Reopen', '', decide('reopen')));
                    else {
                        if (!v.profile) act.appendChild(sureButton(v.msg ? 'Remove that message' : 'Remove their messages', 'no', decide('delete')));
                        act.appendChild(button('Dismiss', '', decide('dismiss')));
                    }
                    card.appendChild(act);
                    list.appendChild(card);
                });
            }, function (e) { note(box, errText(e), true); });
        };
        load();
        timers.push(setInterval(function () { if (tab === 'reports' && !document.hidden) load(); }, 60000));
    }
    function reportsTab() {
        messageReports();
        var box = el('div', 'adm-box');
        pane.appendChild(box);
        box.appendChild(el('p', 'adm-small', 'A player typed <b>/report NAME</b> in DASH Parkour: the chat as the reporter saw it, everyone&rsquo;s lines in order, as typed (no ###). The reported player&rsquo;s lines are highlighted: tap the ones that break the rules to mark them, and a Temp ban or Ban shows the marked lines to that player in their ban box (nothing marked: it just says an admin banned them). Either one also takes them out of the party they&rsquo;re in. Temp ban locks their account for the seconds you give (times kept). Ban takes their D&amp;K account and its times, and nobody can use that username again.'));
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
                    // ([2026-12-15] { n, x }: the whole chat; older reports: their own lines as text)
                    var said = el('div', 'adm-said');
                    var flag = (v.flag || []).slice(), lc = String(v.name).toLowerCase(), theirs = 0;
                    var open = v.state === 'open';
                    var marked = el('p', 'adm-small', '');
                    var showMarked = function () { marked.textContent = open && theirs ? (flag.length ? flag.length + ' marked: the ban box shows ' + (flag.length === 1 ? 'it' : 'them') + ' to ' + v.name + '.' : 'Tap ' + v.name + '\u2019s lines that break the rules to mark them.') : ''; };
                    if (!v.lines.length) said.appendChild(el('p', 'adm-empty', 'No chat came with this report.'));
                    v.lines.forEach(function (x, i) {
                        var line = typeof x === 'string' ? { n: v.name, x: x } : x;
                        var mine = String(line.n).toLowerCase() === lc;
                        var p = el('p', mine ? 'adm-them' + (flag.indexOf(i) >= 0 ? ' on' : '') : '', '<b>' + esc(line.n) + ':</b> ' + esc(line.x));
                        if (mine) {
                            theirs++;
                            if (open) {
                                p.className += ' adm-pick';
                                p.title = 'Mark or unmark this line';
                                p.onclick = function () {
                                    var k = flag.indexOf(i);
                                    if (k >= 0) flag.splice(k, 1); else flag.push(i);
                                    p.classList.toggle('on', k < 0);
                                    showMarked();
                                };
                            }
                        }
                        said.appendChild(p);
                    });
                    if (v.lines.length && !theirs) said.appendChild(el('p', 'adm-empty', esc(v.name) + ' wrote nothing in this chat.'));
                    card.appendChild(said);
                    showMarked();
                    card.appendChild(marked);
                    card.appendChild(el('p', 'adm-small', 'Reported by ' + esc(v.by) + (v.byRole === 'player' ? ' (a player)' : v.byRole === 'helper' ? ' (helper)' : v.byRole === 'dev' ? ' (developer)' : '') + ' ' + esc(when(v.at)) + (v.party ? ' · party ' + esc(v.party) : '') + (v.decidedBy ? ' · ' + esc(v.state) + ' by ' + esc(v.decidedBy) + ' ' + esc(when(v.decidedAt)) : '')));
                    if (v.state === 'open') {
                        var act = el('div', 'adm-act');
                        var go = function (ban) {
                            return function () {
                                var why = ban ? whyAsk('Ban ' + v.name) : '';
                                if (why === null) return;
                                adm('/report', { id: v.id, ban: ban, flag: ban ? flag : [], why: why }).then(function (k) { note(box, k.text); load(); }, function (e) { note(box, errText(e), true); });
                            };
                        };
                        if (v.account) act.appendChild(button('Temp ban', 'no', function () {
                            tempBanAsk(v.name, function (secs, why) {
                                adm('/report', { id: v.id, tempban: secs, flag: flag, why: why }).then(function (k) { note(box, k.text); load(); }, function (e) { note(box, errText(e), true); });
                            });
                        }));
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

    // ---------------- [2026-12-12] Bugs: /bugreport in DASH (Digitsofpi and Kineto) ----------------
    function bugsTab() {
        var box = el('div', 'adm-box');
        pane.appendChild(box);
        box.appendChild(el('p', 'adm-small', 'A signed-in player typed <b>/bugreport</b> in DASH Parkour (3 an hour, 8 a day). The box warned them that anything that isn&rsquo;t a bug, or a suggestion, gets a ban: Temp ban and Ban are on each one.'));
        var list = el('div', '');
        box.appendChild(list);
        var load = function () {
            adm('/bugs').then(function (j) {
                list.innerHTML = '';
                var r = j.bugs || [];
                if (!r.length) { list.appendChild(el('p', 'adm-empty', 'No bug reports.')); return; }
                r.forEach(function (v) {
                    var card = el('div', 'adm-reset' + (v.id === want.bug ? ' on' : ''));
                    var stName = { open: 'open', fixed: 'fixed', notbug: 'not a bug' }[v.state] || v.state;
                    card.appendChild(el('h3', '', esc(v.by) + ' <span class="adm-tag">' + esc(stName) + '</span>' + (v.byRole && v.byRole !== 'player' ? ' <span class="adm-tag">' + esc(v.byRole === 'dev' ? 'developer' : v.byRole) + '</span>' : '') + (v.account ? '' : ' <span class="adm-tag">no account now</span>')));
                    var said = el('div', 'adm-said');
                    String(v.text).split('\n').forEach(function (x) { said.appendChild(el('p', '', esc(x))); });
                    card.appendChild(said);
                    card.appendChild(el('p', 'adm-small', esc(when(v.at)) + (v.where ? ' · ' + esc(v.where) : '') + (v.decidedBy ? ' · ' + esc(stName) + ' by ' + esc(v.decidedBy) + ' ' + esc(when(v.decidedAt)) : '')));
                    if (v.ua) card.appendChild(el('p', 'adm-small', 'Browser: ' + esc(v.ua)));
                    var act = el('div', 'adm-act');
                    var set = function (st) {
                        return function () { adm('/bug', { id: v.id, state: st }).then(function () { load(); }, function (e) { note(box, errText(e), true); }); };
                    };
                    if (v.state === 'open') {
                        act.appendChild(button('Fixed', 'ok', set('fixed')));
                        act.appendChild(button('Not a bug', '', set('notbug')));
                    } else act.appendChild(button('Open again', '', set('open')));
                    if (v.account) {
                        act.appendChild(button('Temp ban', 'no', function () {
                            tempBanAsk(v.by, function (secs, why) {
                                adm('/tempban', { name: v.by, secs: secs, why: why }).then(function (k) { note(box, k.text); if (v.state === 'open') set('notbug')(); }, function (e) { note(box, errText(e), true); });
                            });
                        }));
                        act.appendChild(sureButton('Ban', 'no', function () {
                            var why = whyAsk('Ban ' + v.by);
                            if (why === null) return;
                            adm('/ban', { name: v.by, why: why }).then(function () { note(box, 'Banned ' + v.by + ': the account and all its times are gone, and nobody can use that username again.'); if (v.state === 'open') set('notbug')(); else load(); }, function (e) { note(box, errText(e), true); });
                        }));
                    }
                    card.appendChild(act);
                    list.appendChild(card);
                });
                var on = list.querySelector('.adm-reset.on');
                if (on) { on.scrollIntoView({ block: 'center' }); want.bug = ''; }
            }, function (e) { note(box, errText(e), true); });
        };
        load();
        timers.push(setInterval(function () { if (tab === 'bugs' && !document.hidden) load(); }, 30000));
    }

    // ---------------- [2026-12-16] Code Lab: reports on programs and on comments ----------------
    // (a program's code is only ever shown here as text: it never runs on the admin page)
    function codelabTab() {
        var box = el('div', 'adm-box');
        pane.appendChild(box);
        box.appendChild(el('p', 'adm-small', 'Reports from <b>Code Lab</b>. A program report keeps a copy of the program as it was when it was reported (Show the code). <b>Hide</b> takes it out of the lists and its owner can&rsquo;t show it again (Unhide here undoes that). <b>Delete</b> removes it for good, with its comments and votes. Nothing here bans anyone: for that, use the Users tab.'));
        // [2026-12-21] each queue is a dropdown saying how many wait: the ones with something
        // waiting open by themselves, the empty ones are one line, and what was already
        // decided is folded away inside
        var opened = {}; // (the folded parts someone opened, kept over the 30 s refresh)
        var queue = function (title, intro) {
            var d = el('details', 'adm-q'), s = el('summary', '', '<span>' + title + '</span>'), n = el('b', '', '\u2026'), body = el('div', ''), touched = false;
            s.appendChild(n);
            s.addEventListener('click', function () { touched = true; });
            d.appendChild(s);
            if (intro) d.appendChild(el('p', 'adm-small', intro));
            d.appendChild(body);
            box.appendChild(d);
            return { body: body, count: function (c) {
                n.textContent = c ? c + ' waiting' : 'nothing waiting';
                d.classList.toggle('on', c > 0);
                if (c > 0 && !touched) d.open = true;
            } };
        };
        var folded = function (into, key, title, count) {
            var d = el('details', 'adm-done', '<summary>' + title + ' (' + count + ')</summary>');
            d.open = !!opened[key];
            d.addEventListener('toggle', function () { opened[key] = d.open; });
            into.appendChild(d);
            return d;
        };
        var openUp = function (e) { for (; e && e !== box; e = e.parentNode) if (e.tagName === 'DETAILS') e.open = true; };
        var docsQ = queue('Documentation');
        var assetQ = queue('Outside addresses', 'HTML programs name pictures, sounds, videos, scripts, stylesheets and links from other sites. They load or open only after you say yes here (links to Digits and Kineto, Khan Academy and GitHub need no check). Look at the address itself: for a script, only approve one you trust, since it runs inside the program. Approving covers the address without its ?part. An \u201Cuploaded game\u201D is a Godot or Unity web export someone zipped and sent: play it from the button (it can only load what is in the zip, and can\u2019t reach Code Lab), look for anything that isn\u2019t a game, and approve it only if it is fine for everyone. A \u201Cgame\u201D is a Godot or Unity program\u2019s own GitHub Pages site: open it, play a little, and approve it only if it is fine for everyone (it runs on their site, in a frame of its own, and can\u2019t reach Code Lab).');
        var picQ = queue('Profile pictures');
        var contQ = queue('Contests');
        var progQ = queue('Program reports');
        var comQ = queue('Comment reports');
        var subQ = queue('Subpage update reports');
        var progs = progQ.body, coms = comQ.body, pics = picQ.body, contBox = contQ.body, assetBox = assetQ.body, subsBox = subQ.body;
        // [2026-12-17] profile pictures: none shows until it's approved here
        var loadPics = function () {
            adm('/lab/avatars').then(function (j) {
                pics.innerHTML = '';
                picQ.count(j.avatars.length);
                if (!j.avatars.length) pics.appendChild(el('p', 'adm-empty', 'None waiting.'));
                // [2026-12-19] the last week's decisions: Undo puts one back to waiting
                if ((j.recent || []).length) {
                    var was = folded(pics, 'pics', 'Decided this week (Undo puts it back to waiting)', j.recent.length);
                    j.recent.forEach(function (v) {
                        var row = el('div', 'adm-act');
                        var im = document.createElement('img');
                        im.src = v.image; im.alt = ''; im.width = 40; im.height = 40; im.style.cssText = 'border-radius:50%;object-fit:cover';
                        row.appendChild(im);
                        row.appendChild(el('span', '', ' <b>' + esc(v.name) + '</b> ' + (v.action === 'approve' ? 'approved' : 'rejected') + ' by ' + esc(v.by) + ' ' + esc(when(v.at)) + ' '));
                        row.appendChild(sureButton('Undo', '', function () { adm('/lab/avatar', { id: v.id, action: 'undo' }).then(function (k) { note(box, k.text); loadPics(); }, function (e) { note(box, errText(e), true); }); }));
                        was.appendChild(row);
                    });
                }
                j.avatars.forEach(function (v) {
                    var card = el('div', 'adm-reset');
                    var img = document.createElement('img');
                    img.src = v.image; img.alt = 'Profile picture from ' + v.name; img.width = 128; img.height = 128;
                    img.style.cssText = 'border-radius:50%;display:block;margin:4px 0 8px;object-fit:cover';
                    card.appendChild(el('h3', '', esc(v.name) + (v.had ? ' <span class="adm-tag">replacing one</span>' : '')));
                    card.appendChild(img);
                    card.appendChild(el('p', 'adm-small', 'Sent ' + esc(when(v.at))));
                    var act = el('div', 'adm-act');
                    var decide = function (action) { return function () { var why = action === 'reject' ? whyAsk(action.charAt(0).toUpperCase() + action.slice(1)) : ''; if (why === null) return; adm('/lab/avatar', { id: v.id, action: action, why: why }).then(function (k) { note(box, k.text); loadPics(); }, function (e) { note(box, errText(e), true); }); }; };
                    act.appendChild(sureButton('Approve', '', decide('approve')));
                    act.appendChild(sureButton('Reject', 'no', decide('reject')));
                    card.appendChild(act);
                    pics.insertBefore(card, pics.querySelector('.adm-done'));
                });
                if (want.labavatars) { openUp(pics); pics.scrollIntoView({ block: 'start' }); want.labavatars = ''; }
            }, function (e) { note(box, errText(e), true); });
        };
        loadPics();
        timers.push(setInterval(function () { if (tab === 'codelab' && !document.hidden) loadPics(); }, 30000));
        var loadAssets = function () {
            adm('/lab/assets').then(function (j) {
                assetBox.innerHTML = '';
                assetQ.count(j.waiting.length);
                if (!j.waiting.length) assetBox.appendChild(el('p', 'adm-empty', 'Nothing waiting.'));
                var row = function (v, into) {
                    var card = el('div', 'adm-reset');
                    card.appendChild(el('h3', '', '<span class="adm-tag">' + esc(j.kinds[v.kind] || v.kind) + '</span> ' + esc(v.kind === 'build' || v.kind === 'upload' ? (v.info || 'an uploaded file') : v.url) + (v.state !== 'wait' ? ' <span class="adm-tag">' + (v.state === 'ok' ? 'approved' : 'turned down') + '</span>' : '')));
                    // [2026-12-20] a picture is shown, not just its address (no referrer sent to the other site)
                    if (v.kind === 'image' && /^https:\/\//.test(v.url)) {
                        var im = document.createElement('img');
                        im.alt = 'The picture at this address'; im.loading = 'lazy'; im.referrerPolicy = 'no-referrer';
                        im.style.cssText = 'display:block;max-width:240px;max-height:180px;margin:0 0 8px;border-radius:8px;background:#fff';
                        im.onerror = function () { this.replaceWith(el('p', 'adm-small', 'The picture doesn\u2019t load from that address.')); };
                        im.src = v.url;
                        card.appendChild(im);
                    }
                    card.appendChild(el('p', 'adm-small', 'First named by <b>' + esc(v.name) + '</b> ' + esc(when(v.at)) + (v.decided ? ' \u00B7 ' + (v.state === 'ok' ? 'approved' : 'turned down') + ' by ' + esc(v.decided.name) + ' ' + esc(when(v.decided.at)) : '')));
                    var act = el('div', 'adm-act');
                    var decide = function (state) { return function () { adm('/lab/asset', { url: v.url, state: state }).then(function () { loadAssets(); }, function (e) { note(box, errText(e), true); }); }; };
                    if (v.pid) { var a = el('a', 'adm-btn', 'Open its program'); a.href = '../codelab/?p=' + encodeURIComponent(v.pid); a.target = '_blank'; a.rel = 'noopener'; act.appendChild(a); }
                    if (v.kind === 'upload') assetPreview(v, card);
                    var t = el('a', 'adm-btn', v.kind === 'build' ? 'Play it (only you can)' : v.kind === 'upload' ? 'Open the file' : 'Look at the address'); t.href = v.look ? S.api + '/api' + v.look : v.url; t.target = '_blank'; t.rel = 'noopener noreferrer'; act.appendChild(t);
                    if (v.state === 'wait') { act.appendChild(sureButton('Approve', '', decide('ok'))); act.appendChild(sureButton('Turn down', 'no', decide('no'))); }
                    else act.appendChild(sureButton('Undo', '', decide('wait')));
                    card.appendChild(act);
                    into.appendChild(card);
                };
                j.waiting.forEach(function (v) { row(v, assetBox); });
                if (j.decided.length) {
                    var was = folded(assetBox, 'assets', 'Decided lately', j.decided.length);
                    j.decided.forEach(function (v) { row(v, was); });
                }
            }, function (e) { note(box, errText(e), true); });
        };
        loadAssets();
        timers.push(setInterval(function () { if (tab === 'codelab' && !document.hidden) loadAssets(); }, 30000));
        var loadCont = function () {
            adm('/lab/contests').then(function (j) {
                contBox.innerHTML = '';
                var waits = j.contests.filter(function (v) { return v.status === 'pending'; }).length;
                contQ.count(waits);
                if (!waits) contBox.appendChild(el('p', 'adm-empty', 'No contests waiting.'));
                var was = j.contests.length > waits ? folded(contBox, 'conts', 'Already decided', j.contests.length - waits) : null;
                j.contests.forEach(function (v) {
                    var card = el('div', 'adm-reset' + (v.id === want.labcontest ? ' on' : ''));
                    card.appendChild(el('h3', '', esc(v.title) + ' <span class="adm-tag">' + esc(v.status === 'ok' ? 'approved' : v.status) + '</span> <span class="adm-tag">' + (v.mode === 'team' ? 'teams' : 'solo') + ' \u00B7 ' + (v.scoring === 'bracket' ? 'bracket' : 'scores') + '</span>'));
                    card.appendChild(el('p', 'adm-small', 'By <b>' + esc(v.by) + '</b> ' + esc(when(v.at)) + (v.decidedBy ? ' \u00B7 ' + esc(v.status === 'ok' ? 'approved' : v.status) + ' by ' + esc(v.decidedBy) + ' ' + esc(when(v.decidedAt)) : '')));
                    var said = el('div', 'adm-said');
                    said.appendChild(el('p', 'adm-them', esc(v.description)));
                    if (v.reward) said.appendChild(el('p', 'adm-small', 'Rewards: ' + esc(v.reward)));
                    card.appendChild(said);
                    var act = el('div', 'adm-act');
                    var decide = function (action) { return function () { var why = action === 'reject' ? whyAsk(action.charAt(0).toUpperCase() + action.slice(1)) : ''; if (why === null) return; adm('/lab/contest', { id: v.id, action: action, why: why }).then(function (k) { note(box, k.text); loadCont(); }, function (e) { note(box, errText(e), true); }); }; };
                    if (v.program) { var a = el('a', 'adm-btn', 'Open its program'); a.href = '../codelab/?p=' + encodeURIComponent(v.program.id); a.target = '_blank'; a.rel = 'noopener'; act.appendChild(a); }
                    var b2 = el('a', 'adm-btn', 'Open the contest'); b2.href = '../codelab/?contest=' + encodeURIComponent(v.id); b2.target = '_blank'; b2.rel = 'noopener'; act.appendChild(b2);
                    if (v.status === 'pending') { act.appendChild(sureButton('Approve', '', decide('approve'))); act.appendChild(sureButton('Reject', 'no', decide('reject'))); }
                    else act.appendChild(sureButton('Undo', '', decide('undo')));
                    card.appendChild(act);
                    if (v.status !== 'pending') was.appendChild(card);
                    else contBox.insertBefore(card, was);
                });
                var on = contBox.querySelector('.adm-reset.on');
                if (on) { openUp(on); on.scrollIntoView({ block: 'center' }); want.labcontest = ''; }
            }, function (e) { note(box, errText(e), true); });
        };
        loadCont();
        timers.push(setInterval(function () { if (tab === 'codelab' && !document.hidden) loadCont(); }, 30000));
        var roleText = function (r) { return r === 'player' ? ' (a player)' : r === 'helper' ? ' (helper)' : r === 'dev' ? ' (developer)' : ''; };
        var decided = function (v) { return v.decidedBy ? ' · ' + esc(v.state) + ' by ' + esc(v.decidedBy) + ' ' + esc(when(v.decidedAt)) : ''; };
        var open = function (id) { var a = el('a', 'adm-btn', 'Open in Code Lab'); a.href = '../codelab/?p=' + encodeURIComponent(id); a.target = '_blank'; a.rel = 'noopener'; return a; };
        var load = function () {
            adm('/lab/reports').then(function (j) {
                progs.innerHTML = '';
                coms.innerHTML = '';
                // (the open ones in sight, the decided ones folded under them)
                var split = function (list, q, into, key, none) {
                    var open = list.filter(function (v) { return v.state === 'open'; }).length;
                    q.count(open);
                    if (!open) into.appendChild(el('p', 'adm-empty', none));
                    var was = list.length > open ? folded(into, key, 'Already decided', list.length - open) : null;
                    return function (v, card) { if (v.state !== 'open') was.appendChild(card); else into.insertBefore(card, was); };
                };
                var putProg = split(j.programs, progQ, progs, 'progs', 'No program reports.');
                j.programs.forEach(function (v) {
                    var card = el('div', 'adm-reset' + (v.id === want.labreport ? ' on' : ''));
                    card.appendChild(el('h3', '', esc(v.title) + ' <span class="adm-tag">' + esc(v.state) + '</span> <span class="adm-tag">' + esc(v.reasonText) + '</span>' + (v.now ? (v.now.mod ? ' <span class="adm-tag">' + (v.now.auto ? 'hidden automatically' : 'hidden by a moderator') + '</span>' : v.now.hidden ? ' <span class="adm-tag">hidden by its owner</span>' : '') : ' <span class="adm-tag">deleted</span>')));
                    card.appendChild(el('p', 'adm-small', 'By <b>' + esc(v.author.name) + '</b> · ' + (v.auto ? 'flagged by Code Lab itself' : (v.quick ? 'quick-hidden by ' : 'reported by ') + esc(v.by) + roleText(v.byRole)) + ' ' + esc(when(v.at)) + decided(v)));
                    if (v.note) card.appendChild(el('p', '', '&ldquo;' + esc(v.note) + '&rdquo;'));
                    if (v.now && v.now.raw && v.now.raw.title) card.appendChild(el('p', 'adm-small', 'Title as typed: ' + esc(v.now.raw.title)));
                    if (v.now && v.now.v !== v.v) card.appendChild(el('p', 'adm-small', 'Saved again since the report (version ' + v.v + ' then, ' + v.now.v + ' now). Show the code is the reported version.'));
                    var code = el('div', '');
                    var act = el('div', 'adm-act');
                    act.appendChild(button('Show the code', '', function (b) {
                        if (code.innerHTML) { code.innerHTML = ''; b.textContent = 'Show the code'; return; }
                        adm('/lab/snapshot', { id: v.id }).then(function (s) {
                            b.textContent = 'Hide the code';
                            code.innerHTML = '';
                            if (s.description) code.appendChild(el('p', 'adm-small', 'Description: ' + esc(s.description)));
                            Object.keys(s.files).forEach(function (k) {
                                code.appendChild(el('p', 'adm-small', '<b>' + esc(k === 'js' ? (s.format === 'html' ? 'script.js' : s.format === 'p5' ? 'p5.js code' : 'ProcessingJS code') : k === 'css' ? 'style.css' : 'index.html') + '</b>'));
                                var pre = el('pre', 'adm-code', '');
                                pre.textContent = s.files[k];
                                pre.style.cssText = 'max-height:360px;overflow:auto;background:#0b0d16;border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:10px;font:12px/1.45 ui-monospace,Menlo,monospace;white-space:pre-wrap;word-break:break-word';
                                code.appendChild(pre);
                            });
                        }, function (e) { note(box, errText(e), true); });
                    }));
                    if (v.now) act.appendChild(open(v.pid));
                    var rb = v.state === 'open' ? replyBox(card) : null;
                    var decide = function (action) { return function (why) { adm('/lab/report', { id: v.id, action: action, why: typeof why === 'string' ? why : '', reply: rb ? rb.value.trim() : '' }).then(function (k) { note(box, k.text); load(); }, function (e) { note(box, errText(e), true); }); }; };
                    if (v.state === 'open') {
                        if (v.now) act.appendChild(whyButton('Hide', 'no', v.reasonText, decide('hide')));
                        if (v.now && me.role === 'dev') act.appendChild(whyButton('Delete', 'no', '', decide('delete')));
                        act.appendChild(sureButton('Dismiss', '', decide('dismiss')));
                    }
                    if (v.state !== 'open' && v.state !== 'deleted' && !(v.quick && v.state === 'dismissed')) act.appendChild(sureButton('Undo', '', decide('undo')));
                    if (v.now && v.now.mod) act.appendChild(sureButton('Unhide', '', function () { adm('/lab/unhide', { id: v.pid }).then(function (k) { note(box, k.text); load(); }, function (e) { note(box, errText(e), true); }); }));
                    card.appendChild(act);
                    card.appendChild(code);
                    putProg(v, card);
                });
                var putCom = split(j.comments, comQ, coms, 'coms', 'No comment reports.');
                j.comments.forEach(function (v) {
                    var card = el('div', 'adm-reset' + (v.id === want.labcreport ? ' on' : ''));
                    card.appendChild(el('h3', '', esc(v.author.name) + ' <span class="adm-tag">' + esc(v.state) + '</span>' + (v.now && v.now.deleted ? ' <span class="adm-tag">comment deleted</span>' : '')));
                    var said = el('div', 'adm-said');
                    said.appendChild(el('p', 'adm-them', '<b>' + esc(v.author.name) + ':</b> ' + esc(v.text)));
                    if (v.shown !== v.text) said.appendChild(el('p', 'adm-small', 'Shown as: ' + esc(v.shown)));
                    (v.hist || []).forEach(function (h) { said.appendChild(el('p', 'adm-small', 'Before an edit: ' + esc(h))); });
                    if (v.now && v.now.text !== v.text) said.appendChild(el('p', 'adm-small', 'Now says: ' + esc(v.now.text)));
                    card.appendChild(said);
                    card.appendChild(el('p', 'adm-small', 'On &ldquo;' + esc(v.title) + '&rdquo; · ' + (v.quick ? 'quick-hidden by ' : 'reported by ') + esc(v.by) + roleText(v.byRole) + ' ' + esc(when(v.at)) + decided(v)));
                    if (v.note) card.appendChild(el('p', '', '&ldquo;' + esc(v.note) + '&rdquo;'));
                    var act = el('div', 'adm-act');
                    act.appendChild(open(v.pid));
                    var rb = v.state === 'open' ? replyBox(card) : null;
                    var decide = function (action) { return function () { var why = action === 'delete' ? whyAsk(action.charAt(0).toUpperCase() + action.slice(1)) : ''; if (why === null) return; adm('/lab/creport', { id: v.id, action: action, why: why, reply: rb ? rb.value.trim() : '' }).then(function (k) { note(box, k.text); load(); }, function (e) { note(box, errText(e), true); }); }; };
                    if (v.state === 'open') {
                        act.appendChild(sureButton('Delete comment', 'no', decide('delete')));
                        act.appendChild(sureButton('Dismiss', '', decide('dismiss')));
                    } else if (!(v.quick && v.state === 'dismissed')) act.appendChild(sureButton('Undo', '', decide('undo')));
                    card.appendChild(act);
                    putCom(v, card);
                });
                subsBox.innerHTML = '';
                var putSub = split(j.subs || [], subQ, subsBox, 'subs', 'No subpage update reports.');
                (j.subs || []).forEach(function (v) {
                    var card = el('div', 'adm-reset' + (v.id === want.labsreport ? ' on' : ''));
                    card.appendChild(el('h3', '', esc(v.owner.name) + '&rsquo;s subpage <span class="adm-tag">' + esc(v.state) + '</span>' + (v.auto ? ' <span class="adm-tag">hidden without a report</span>' : '') + (v.now ? '' : ' <span class="adm-tag">update deleted</span>')));
                    var said = el('div', 'adm-said');
                    said.appendChild(el('p', 'adm-them', esc(v.text)));
                    if (v.now && v.now.text !== v.text) said.appendChild(el('p', 'adm-small', 'Now says: ' + esc(v.now.text)));
                    card.appendChild(said);
                    card.appendChild(el('p', 'adm-small', 'On &ldquo;' + esc(v.sub) + '&rdquo; · ' + (v.auto ? 'hidden' : 'reported') + ' by ' + esc(v.by) + roleText(v.byRole) + ' ' + esc(when(v.at)) + decided(v)));
                    var act = el('div', 'adm-act');
                    var rb = v.state === 'open' ? replyBox(card) : null;
                    var decide = function (action) { return function () { var why = action === 'hide' ? whyAsk(action.charAt(0).toUpperCase() + action.slice(1)) : ''; if (why === null) return; adm('/lab/sreport', { id: v.id, action: action, why: why, reply: rb ? rb.value.trim() : '' }).then(function (k) { note(box, k.text); load(); }, function (e) { note(box, errText(e), true); }); }; };
                    if (v.state === 'open') {
                        if (v.now) act.appendChild(sureButton('Hide', 'no', decide('hide')));
                        act.appendChild(sureButton('Dismiss', '', decide('dismiss')));
                    } else act.appendChild(sureButton('Undo', '', decide('undo')));
                    card.appendChild(act);
                    putSub(v, card);
                });
                var on = box.querySelector('.adm-reset.on');
                if (on) { openUp(on); on.scrollIntoView({ block: 'center' }); want.labreport = want.labcreport = want.labsreport = ''; }
            }, function (e) { note(box, errText(e), true); });
        };
        load();
        // (not while you're typing a message or a reason: it would be wiped)
        timers.push(setInterval(function () { if (tab === 'codelab' && !document.hidden && !Array.from(document.querySelectorAll('.adm-why input')).some(function (i) { return i.value || i === document.activeElement; })) load(); }, 30000));
            // [2026-12-21] documentation waiting for a check (it's approved on Code Lab's Docs page)
        var loadDocs = function () {
            S.call('/lab/docs/pending').then(function (j) {
                var docs = docsQ.body;
                docs.innerHTML = '';
                docsQ.count(j.pending.length);
                if (!j.pending.length) { docs.appendChild(el('p', 'adm-empty', 'None waiting.')); return; }
                var go = el('a', 'adm-btn', 'Review them in Code Lab'); go.href = '../codelab/?docs=1'; go.target = '_blank'; go.rel = 'noopener';
                var act = el('div', 'adm-act');
                act.appendChild(go);
                docs.appendChild(act);
                j.pending.forEach(function (v) {
                    var p = el('p', 'adm-small', '<b>' + esc(v.entryName || v.entry) + '</b> from ' + esc(v.author && v.author.name) + ', ' + esc(when(v.at)) + ' ');
                    if (v.program) { var a = el('a', '', 'Open the program'); a.href = '../codelab/?p=' + encodeURIComponent(v.program.id); a.target = '_blank'; a.rel = 'noopener'; p.appendChild(a); }
                    docs.appendChild(p);
                });
            }, function (e) { docsQ.body.innerHTML = ''; docsQ.body.appendChild(el('p', 'adm-empty', esc((e && (e.error || e.message)) || 'Couldn\u2019t load it.'))); });
        };
        loadDocs();
        timers.push(setInterval(function () { if (tab === 'codelab' && !document.hidden) loadDocs(); }, 30000));
        if (me.role === 'dev') { // (the limits and the guard stay with Digits and Kineto)
        // [2026-12-18] accounts with no limit on how many programs they make (space is still limited)
        var freeBox = el('div', '');
        var freeQ = el('details', 'adm-q', '<summary><span>No program limit</span></summary>');
        box.appendChild(freeQ);
        freeQ.appendChild(el('p', 'adm-small', 'Accounts here have no limit on programs, saves or documentation sends (normally 10 programs an hour and 30 a day, 60 saves an hour, 10 documentation sends an hour) and no cap on total space. They can upload 50 MB of code and pictures a day. If one of them starts to act like a script (a burst of changes, the same thing again and again, machine-regular timing), the normal limits come back for a while by themselves: 15 minutes, then 2 hours, then a day.'));
        freeQ.appendChild(freeBox);
        var showFree = function (j) {
            freeBox.innerHTML = '';
            (j.accounts || []).forEach(function (a) {
                var row = el('div', 'adm-act');
                row.appendChild(el('span', '', '<b>' + esc(a.name) + '</b> '));
                if (a.script) {
                    row.appendChild(el('span', 'adm-small', '\u26A0 looked like a script (' + esc(a.script.why) + '): limits are back for ' + Math.max(1, Math.ceil((a.script.until - Date.now()) / 60000)) + ' min '));
                    row.appendChild(sureButton('Not a script', '', function () { adm('/lab/unlimited', { name: a.name, clear: true }).then(showFree, function (e) { note(box, (e && e.error) || 'That didn\u2019t work.'); }); }));
                }
                row.appendChild(sureButton('Put the limit back', '', function () { adm('/lab/unlimited', { name: a.name, on: false }).then(showFree, function (e) { note(box, (e && e.error) || 'That didn\u2019t work.'); }); }));
                freeBox.appendChild(row);
            });
            if (!(j.accounts || []).length) freeBox.appendChild(el('p', 'adm-empty', 'Nobody: everyone has the normal limit.'));
            var f = el('form', 'adm-act'), inp = el('input', 'adm-input');
            inp.placeholder = 'Username'; inp.maxLength = 20;
            var go = el('button', 'adm-btn', 'Remove their limit'); go.type = 'submit';
            f.appendChild(inp); f.appendChild(go);
            f.onsubmit = function (ev) { ev.preventDefault(); if (!inp.value.trim()) return; adm('/lab/unlimited', { name: inp.value.trim(), on: true }).then(showFree, function (e) { note(box, (e && e.error) || 'That didn\u2019t work.'); }); };
            freeBox.appendChild(f);
        };
        adm('/lab/unlimited').then(showFree, function () {});
        // [2026-12-18] the site's own defence: addresses and accounts held off for hitting limits again and again
        var guardBox = el('div', '');
        var guardQ = el('details', 'adm-q', '<summary><span>Held off</span></summary>');
        box.appendChild(guardQ);
        guardQ.appendChild(el('p', 'adm-small', 'Limits move by themselves: an address or account that keeps hitting them gets lower limits, and is held off for a while if it carries on (a minute, doubling each time; 10 minutes at most for an address). When many are hitting limits at once, the sign-in and new-account limits drop for everyone. You are never held off.'));
        guardQ.appendChild(guardBox);
        var showGuard = function (g) {
            guardBox.innerHTML = '';
            guardBox.appendChild(el('p', 'adm-small', g.pressure < 1 ? '<b>The site is under pressure</b>: sign-in and new-account limits are at ' + Math.round(g.pressure * 100) + '%.' : 'Normal: no pressure on the limits.'));
            (g.held || []).forEach(function (h) {
                var row = el('div', 'adm-act');
                row.appendChild(el('span', '', '<b>' + esc(h.who) + '</b> held for ' + h.secs + ' s '));
                row.appendChild(sureButton('Let through', '', function () { adm('/guard', { unblock: h.who }).then(showGuard, function () {}); }));
                guardBox.appendChild(row);
            });
            if (!(g.held || []).length) guardBox.appendChild(el('p', 'adm-empty', 'Nobody is held off.'));
            if ((g.warm || []).length) guardBox.appendChild(el('p', 'adm-small', 'Getting warm: ' + g.warm.map(function (w) { return esc(w.who) + ' (' + w.heat + ')'; }).join(', ')));
        };
        adm('/guard', {}).then(showGuard, function () {});
        }
    }


    // ---------------- [2026-12-26] Tasks: everything waiting, one card at a time ----------------
    var T = { list: [], i: 0, skipped: {} };
    var KIND = { staffchat: 'Admin chat', run: 'Run', program: 'Program report', comment: 'Comment report', subpost: 'Update report', avatar: 'Profile picture', asset: 'File', contest: 'Contest', doc: 'Documentation', reset: 'Password reset', chat: 'Chat report', message: 'Message report', bug: 'Bug report', watch: 'Warning' };
    var BANS = [['1 hour', 3600], ['6 hours', 21600], ['1 day', 86400], ['3 days', 259200], ['1 week', 604800], ['1 month', 2592000], ['1 year', 31536000], ['Forever (deletes the account)', 0]];
    function banPick() {
        var s = document.createElement('select');
        s.className = 'adm-pick-ban';
        BANS.forEach(function (b) { var o = document.createElement('option'); o.value = b[1]; o.textContent = b[0]; s.appendChild(o); });
        s.value = '86400';
        s.setAttribute('aria-label', 'How long the ban lasts');
        return s;
    }
    function banNow(name, secs, why) {
        return secs ? adm('/tempban', { name: name, secs: secs, why: why }) : adm('/ban', { name: name, why: why });
    }
    function tasksTab() {
        var box = el('div', 'adm-box adm-tasks');
        var bar2 = el('div', 'adm-task-bar');
        var card = el('div', 'adm-card');
        var stage = el('div', 'adm-runview'); // (a run's replay: kept, so it isn't loaded again each time)
        box.appendChild(bar2);
        box.appendChild(card);
        box.appendChild(stage);
        pane.appendChild(box);
        R.view = stage; R.frameBox = null; R.ifr = null; R.ifrId = ''; R.ifrReady = false; R.games = []; R.busy = false;
        var shown = '', said = '';
        var keyOf = function (t) { return t.kind + ':' + t.id; };
        var current = function () { return T.list[T.i] || null; };
        function draw() {
            var t = current();
            shown = t ? keyOf(t) : '';
            bar2.innerHTML = '';
            card.innerHTML = '';
            if (R.frameBox) R.frameBox.hidden = true;
            if (said) { card.appendChild(el('p', 'adm-note', esc(said))); said = ''; }
            if (!t) { R.sel = ''; card.appendChild(el('p', 'adm-empty', 'All done: nothing is waiting.')); return; }
            bar2.appendChild(el('span', 'adm-count', (T.i + 1) + ' of ' + T.list.length));
            bar2.appendChild(button('Back', 'ghost small', function () { T.i = (T.i + T.list.length - 1) % T.list.length; draw(); }));
            bar2.appendChild(button('Skip', 'ghost small', function () { T.i = (T.i + 1) % T.list.length; draw(); }));
            card.appendChild(el('p', 'adm-kind', esc(KIND[t.kind] || t.kind) + ' · ' + esc(ago(t.at))));
            CARDS[t.kind](t.data, card, t);
        }
        // one is dealt with: off the list, on to the next
        function gone(t, text) {
            said = text || '';
            var k = keyOf(t);
            T.list = T.list.filter(function (x) { return keyOf(x) !== k; });
            if (T.i >= T.list.length) T.i = 0;
            if (shown === k) draw();
            load(false);
        }
        function fail(e) { note(box, errText(e), true); load(false); }
        function load(first) {
            adm('/tasks').then(function (j) {
                if (tab !== 'tasks') return;
                var at = current() ? keyOf(current()) : '';
                T.list = j.tasks || [];
                var want1 = first ? [want.run, want.report, want.bug, want.reset, want.labreport, want.labcreport, want.labsreport, want.labcontest, want.task].filter(Boolean)[0] : '';
                var i = -1;
                T.list.forEach(function (t, k) { if (want1 ? (t.id === want1 || keyOf(t) === want1) : keyOf(t) === at) i = k; });
                if (want1) {
                    if (i < 0) said = 'That one has been dealt with already.';
                    want.run = want.report = want.bug = want.reset = want.labreport = want.labcreport = want.labsreport = want.labcontest = want.task = '';
                }
                T.i = i >= 0 ? i : Math.min(T.i, Math.max(0, T.list.length - 1));
                // (the card in front stays as it is unless it's gone: a replay or a marked line isn't lost)
                if (first || !current() || keyOf(current()) !== shown) draw();
                else if (bar2.firstChild) bar2.firstChild.textContent = (T.i + 1) + ' of ' + T.list.length;
            }, function (e) { note(box, errText(e), true); });
        }
        function acts(into) { var a = el('div', 'adm-act'); into.appendChild(a); return a; }
        function head(into, title, small) {
            into.appendChild(el('h2', '', title));
            if (small) into.appendChild(el('p', 'adm-small', small));
        }
        function quote(into, lines) {
            var s = el('div', 'adm-said');
            lines.forEach(function (l) { s.appendChild(el('p', 'adm-them', esc(l))); });
            into.appendChild(s);
        }
        function link(into, text, href) { var a = el('a', 'adm-btn', text); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; into.appendChild(a); return a; }
        // a decision: label, colour, whether a reason is asked, what it sends
        // (why: true asks for a reason, and a string is the reason already typed in)
        function decide(a, t, label, cls, why, send, text) {
            var go = function (w) { send(w).then(function (k) { gone(t, (k && k.text) || text || 'Done.'); }, fail); };
            a.appendChild(why ? whyButton(label, cls, why === true ? '' : why, go) : sureButton(label, cls, function () { go(''); }));
        }
        // (on a report: replyBox's words go with whatever is decided)
        var lab = function (path, body, rb) { return function (w) { var b = {}; Object.keys(body).forEach(function (k) { b[k] = body[k]; }); b.why = w; if (rb) b.reply = rb.value.trim(); return adm('/lab' + path, b); }; };
        var CARDS = {
            // [2026-12-28] unread messages: the chat itself deals with it
            staffchat: function (v, c, t) {
                c.appendChild(el('p', '', esc(t.title)));
                c.appendChild(button('Open the chat', '', function () { show('chat'); }));
            },
            run: function (v, c, t) {
                var h = el('div', 'adm-runhead-box', '<p class="adm-wait">Getting the run&hellip;</p>');
                c.appendChild(h);
                R.sel = v.id; R.head = h; R.done = function () { gone(t); };
                adm('/run', { id: v.id, nodata: true }).then(function (run) {
                    if (shown === keyOf(t)) drawRun(run);
                }, function (e) { h.innerHTML = ''; h.appendChild(el('p', 'adm-note bad', esc(errText(e)))); if (e && e.data && e.data.gone) gone(t); });
            },
            program: function (v, c, t) {
                head(c, esc(v.title), 'By <b>' + esc(v.author.name) + '</b> · ' + esc(v.reasonText) + (v.auto ? ' · flagged by Code Lab itself' : ' · reported by ' + esc(v.by)));
                if (v.note) quote(c, [v.note]);
                var code = el('div', ''), a = acts(c);
                a.appendChild(button('Show the code', '', function () {
                    adm('/lab/snapshot', { id: v.id }).then(function (s) {
                        code.innerHTML = '';
                        Object.keys(s.files).forEach(function (k) { var pre = el('pre', 'adm-code'); pre.textContent = s.files[k]; code.appendChild(pre); });
                    }, fail);
                }));
                if (v.now) link(a, 'Open in Code Lab', '../codelab/?p=' + encodeURIComponent(v.pid));
                var rb = replyBox(c);
                var d = acts(c);
                if (v.now) decide(d, t, 'Hide', 'no', v.reasonText || true, lab('/report', { id: v.id, action: 'hide' }, rb));
                if (v.now && me.role === 'dev') decide(d, t, 'Delete', 'no', true, lab('/report', { id: v.id, action: 'delete' }, rb));
                decide(d, t, 'Dismiss', '', false, lab('/report', { id: v.id, action: 'dismiss' }, rb));
                c.appendChild(code);
            },
            comment: function (v, c, t) {
                var dev = me.role === 'dev';
                head(c, esc(v.author.name), 'On &ldquo;' + esc(v.title) + '&rdquo; · reported by ' + esc(v.by) + (v.esc ? ' · <b>hidden by ' + esc(v.esc.by) + ', waiting for you</b>' : ''));
                quote(c, [v.text]);
                if (v.note) c.appendChild(el('p', 'adm-small', 'Reporter: ' + esc(v.note)));
                var a = acts(c);
                link(a, 'Open in Code Lab', '../codelab/?p=' + encodeURIComponent(v.pid));
                var rb = replyBox(c);
                var d = acts(c);
                if (!dev) {
                    decide(d, t, 'Hide', 'no', false, lab('/creport', { id: v.id, action: 'hide' }, rb));
                    decide(d, t, 'Dismiss', '', false, lab('/creport', { id: v.id, action: 'dismiss' }, rb));
                    return;
                }
                decide(d, t, 'Delete comment', 'no', true, lab('/creport', { id: v.id, action: 'delete' }, rb));
                decide(d, t, v.esc ? 'Put it back' : 'Dismiss', '', false, lab('/creport', { id: v.id, action: 'dismiss' }, rb));
                var b = acts(c), pick = banPick();
                b.appendChild(pick);
                b.appendChild(sureButton('Delete and ban', 'no', function () {
                    var w = whyAsk('Delete the comment and ban ' + v.author.name);
                    if (w === null) return;
                    var secs = Number(pick.value);
                    adm('/lab/creport', { id: v.id, action: 'delete', why: w, reply: rb.value.trim() }).then(function () {
                        banNow(v.author.name, secs, w).then(function () { gone(t, 'Comment deleted and ' + v.author.name + ' banned.'); }, function (e) { gone(t, 'The comment is deleted, but the ban didn\u2019t work: ' + errText(e)); });
                    }, fail);
                }));
            },
            subpost: function (v, c, t) {
                head(c, esc(v.owner.name) + '&rsquo;s subpage', 'On &ldquo;' + esc(v.sub) + '&rdquo; · reported by ' + esc(v.by));
                quote(c, [v.text]);
                var rb = replyBox(c);
                var d = acts(c);
                if (v.now) decide(d, t, 'Hide', 'no', true, lab('/sreport', { id: v.id, action: 'hide' }, rb));
                decide(d, t, 'Dismiss', '', false, lab('/sreport', { id: v.id, action: 'dismiss' }, rb));
            },
            avatar: function (v, c, t) {
                head(c, esc(v.name), v.had ? 'Replacing their picture' : '');
                var img = el('img', 'adm-pic'); img.src = v.image; img.alt = 'Profile picture from ' + v.name; c.appendChild(img);
                var d = acts(c);
                decide(d, t, 'Approve', 'ok', false, lab('/avatar', { id: v.id, action: 'approve' }));
                decide(d, t, 'Reject', 'no', true, lab('/avatar', { id: v.id, action: 'reject' }));
            },
            asset: function (v, c, t) {
                head(c, esc(v.kind === 'build' || v.kind === 'upload' ? (v.info || 'an uploaded file') : v.url), '<span class="adm-tag">' + esc(v.kindName) + '</span> from <b>' + esc(v.name) + '</b>');
                assetPreview(v, c);
                var a = acts(c);
                if (v.pid) link(a, 'Open its program', '../codelab/?p=' + encodeURIComponent(v.pid));
                link(a, v.kind === 'build' ? 'Play it (only you can)' : v.kind === 'upload' ? 'Open the file' : 'Look at the address', v.look ? S.api + '/api' + v.look : v.url);
                var d = acts(c);
                var set = function (state) { return function () { return adm('/lab/asset', { url: v.url, state: state }); }; };
                decide(d, t, 'Approve', 'ok', false, set('ok'), 'Approved.');
                decide(d, t, 'Turn down', 'no', false, set('no'), 'Turned down.');
            },
            contest: function (v, c, t) {
                head(c, esc(v.title), 'By <b>' + esc(v.by) + '</b>');
                quote(c, [v.description].concat(v.reward ? ['Rewards: ' + v.reward] : []));
                var a = acts(c);
                link(a, 'Open the contest', '../codelab/?contest=' + encodeURIComponent(v.id));
                var d = acts(c);
                decide(d, t, 'Approve', 'ok', false, lab('/contest', { id: v.id, action: 'approve' }));
                decide(d, t, 'Reject', 'no', true, lab('/contest', { id: v.id, action: 'reject' }));
            },
            doc: function (v, c) {
                head(c, esc(v.entryName), 'From <b>' + esc(v.author && v.author.name) + '</b>. It&rsquo;s approved on Code Lab&rsquo;s Docs page, and leaves this list once it is.');
                var a = acts(c);
                link(a, 'Review in Code Lab', '../codelab/?docs=1');
                if (v.program) link(a, 'Open the program', '../codelab/?p=' + encodeURIComponent(v.program.id));
            },
            reset: function (v, c, t) {
                head(c, esc(v.name), esc(v.line) + '<br>Account made ' + esc(day(v.created)));
                var d = acts(c);
                var go = function (ok) { return function () { return S.call('/reset/decide', { id: v.id, ok: ok }); }; };
                decide(d, t, 'Approve', 'ok', false, go(true), 'Approved: that device can choose a new password now.');
                decide(d, t, 'Deny', 'no', false, go(false), 'Denied.');
            },
            chat: function (v, c, t) {
                head(c, esc(v.name), 'Reported by ' + esc(v.by) + '. Tap their lines that break the rules to mark them.');
                var said2 = el('div', 'adm-said'), flag = [], lc = String(v.name).toLowerCase();
                v.lines.forEach(function (x, i) {
                    var l = typeof x === 'string' ? { n: v.name, x: x } : x, mine = String(l.n).toLowerCase() === lc;
                    var p = el('p', mine ? 'adm-them adm-pick' : '', '<b>' + esc(l.n) + ':</b> ' + esc(l.x));
                    if (mine) p.onclick = function () { var k = flag.indexOf(i); if (k >= 0) flag.splice(k, 1); else flag.push(i); p.classList.toggle('on', k < 0); };
                    said2.appendChild(p);
                });
                if (!v.lines.length) said2.appendChild(el('p', 'adm-empty', 'No chat came with this report.'));
                c.appendChild(said2);
                var d = acts(c);
                decide(d, t, 'Dismiss', '', false, function () { return adm('/report', { id: v.id }); });
                if (!v.account) return;
                var pick = banPick();
                d.appendChild(pick);
                decide(d, t, 'Ban', 'no', true, function (w) {
                    var secs = Number(pick.value), b = { id: v.id, flag: flag, why: w };
                    if (secs) b.tempban = secs; else b.ban = true;
                    return adm('/report', b);
                });
            },
            message: function (v, c, t) {
                head(c, esc(v.of), esc(v.reason) + ' · reported by ' + esc(v.by));
                quote(c, v.profile ? ['Name shown: ' + ((v.snap && v.snap.display) || '(none)'), 'Bio: ' + ((v.snap && v.snap.bio) || '(none)')] : v.msgs.map(function (m) { return m.from + ': ' + m.x; }));
                var d = acts(c);
                var go = function (action) { return function () { return adm('/social/report', { id: v.id, action: action }); }; };
                if (v.profile) link(d, 'Open their profile', '../profile/' + encodeURIComponent(v.of));
                else decide(d, t, 'Remove messages', 'no', false, go('delete'), 'Removed.');
                decide(d, t, 'Dismiss', '', false, go('dismiss'), 'Dismissed.');
            },
            watch: function (v, c, t) {
                head(c, 'Suspicious accounts', 'Sharing the address ' + esc(v.ip) + '. A school or a home shares one too, so look before banning.');
                quote(c, v.why);
                v.accounts.slice(0, 20).forEach(function (x) {
                    var row = acts(c), pick = banPick();
                    row.appendChild(el('span', '', '<b>' + esc(x.name) + '</b> <span class="adm-small">made ' + esc(ago(x.at)) + '</span>'));
                    link(row, 'Profile', '../profile/' + encodeURIComponent(x.name));
                    row.appendChild(pick);
                    row.appendChild(sureButton('Ban', 'no', function () {
                        var w = whyAsk('Ban ' + x.name);
                        if (w === null) return;
                        banNow(x.name, Number(pick.value), w).then(function () { note(box, x.name + ' banned.'); row.remove(); }, fail);
                    }));
                });
                var d = acts(c);
                decide(d, t, 'Dismiss', '', false, function () { return adm('/watch', { id: v.id }); }, 'Dismissed. It comes back if something new happens.');
            },
            bug: function (v, c, t) {
                head(c, esc(v.by), v.where ? esc(v.where) : '');
                quote(c, String(v.text).split('\n'));
                if (v.ua) c.appendChild(el('p', 'adm-small', esc(v.ua)));
                var set = function (state) { return function () { return adm('/bug', { id: v.id, state: state }); }; };
                var d = acts(c);
                decide(d, t, 'Fixed', 'ok', false, set('fixed'), 'Marked fixed.');
                decide(d, t, 'Not a bug', '', false, set('notbug'), 'Marked not a bug.');
                if (!v.account) return;
                var pick = banPick();
                d.appendChild(pick);
                decide(d, t, 'Ban', 'no', true, function (w) { return banNow(v.by, Number(pick.value), w).then(set('notbug')); }, 'Banned ' + v.by + '.');
            }
        };
        load(true);
        timers.push(setInterval(function () { if (tab === 'tasks' && !document.hidden) load(false); }, 30000));
    }
    // a file waiting for a check, shown where it can be
    function assetPreview(v, card) {
        var m = null;
        if (v.kind === 'upload') m = document.createElement(v.media === 'image' ? 'img' : v.media);
        else if (v.kind === 'image' && /^https:\/\//.test(v.url)) { m = document.createElement('img'); m.referrerPolicy = 'no-referrer'; }
        if (!m) return;
        m.className = 'adm-media';
        if (m.tagName !== 'IMG') { m.controls = true; m.preload = 'metadata'; } else m.alt = 'The picture to check';
        m.src = v.kind === 'upload' ? S.api + '/api' + v.look : v.url;
        card.appendChild(m);
    }
    // the old lists, with what was decided and its Undo (and Code Lab's limits)
    var histPick = 'codelab';
    function historyTab() {
        var row = el('div', 'adm-act');
        var views = [['codelab', 'Code Lab', codelabTab]].concat(me.role === 'dev' ? [['reports', 'Reports', reportsTab], ['bugs', 'Bugs', bugsTab], ['resets', 'Resets', resetsTab]] : []);
        views.forEach(function (v) { row.appendChild(button(v[1], histPick === v[0] ? '' : 'ghost', function () { histPick = v[0]; show('history'); })); });
        pane.appendChild(row);
        var sub = tab;
        // (those lists keep themselves fresh by their old tab's name)
        tab = histPick;
        (views.filter(function (v) { return v[0] === histPick; })[0] || views[0])[2]();
        tab = sub === 'history' ? histPick : sub;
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
        // [2026-12-09] (from the old Scores tab) every board, for everyone
        var wsec = el('div', 'adm-sub adm-danger', '<h2>Wipe every board</h2><p class="adm-small">Every score and playtime on every board goes, for everyone (accounts and saved progress stay). This can&rsquo;t be undone.</p>');
        wsec.appendChild(sureButton('Wipe every board', 'no', function () {
            var t = prompt('Type WIPE to wipe every board.');
            if (t !== 'WIPE') return;
            adm('/wipe', { sure: 'WIPE' }).then(function (j) { note(wsec, 'Wiped (' + j.n + ' scores).'); }, function (e) { note(wsec, errText(e), true); });
        }, 20));
        var wbox = el('div', 'adm-box');
        wbox.appendChild(wsec);
        pane.appendChild(wbox);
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
