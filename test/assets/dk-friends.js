/* ==========================================================================
   [2026-12-20] Friends and direct messages (the scores server's scores-friends.js).
   Used by the site's Account page and by Code Lab's profiles, so each stays where
   you are. Needs dk-scores.js. Everything from the server is put in as text.

     DKFriends.panel(host, { profileUrl, chat })   your friends, requests and chats
     DKFriends.profile(host, name, { profileUrl }) on someone else's profile: add or
                                                   message them, and their friends if shown
   ========================================================================== */
(function () {
    'use strict';
    if (window.DKFriends) return;
    var S = window.DKScores;

    var CSS = '.fr{color:var(--text,#f4f6fb);text-align:left;font-size:15px}' +
        '.fr h3{margin:18px 0 6px;font-size:15px}' +
        '.fr p{margin:0 0 8px;color:var(--text-2,#a9b1c6);font-size:14px;line-height:1.45}' +
        '.fr-safe{border:1.5px solid var(--border-strong,#3a3f55);border-radius:10px;padding:10px 12px;margin:0 0 12px}' +
        '.fr .fr-safe p{margin:0}.fr-safe b{color:var(--text,#f4f6fb)}' +
        '.fr-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:7px 0;border-bottom:1px solid var(--border,#262a3b)}' +
        '.fr-row .fr-name{flex:1 1 120px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
        '.fr button,.fr select,.fr input,.fr textarea{font:inherit;color:inherit;border-radius:8px;border:1px solid var(--border-strong,#3a3f55);background:transparent}' +
        '.fr button{padding:7px 12px;font-weight:700;font-size:13px;cursor:pointer;min-height:34px}' +
        '.fr button:hover:not(:disabled){border-color:var(--accent,#8ab4ff)}.fr button:disabled{opacity:.55;cursor:default}' +
        '.fr button.fr-link{border:0;padding:4px 6px;min-height:0;font-weight:600;color:var(--text-2,#a9b1c6);text-decoration:underline}' +
        '.fr button.fr-name{border:0;padding:4px 0;text-align:left;font-size:15px}' +
        '.fr button.fr-bad{color:var(--danger,#ff8a7a)}' +
        '.fr input,.fr textarea,.fr select{padding:8px 10px;font-size:16px;min-width:0}' +
        '.fr select option{background:#151827;color:#f4f6fb}' +
        '.fr-add{display:flex;gap:6px}.fr-add input{flex:1}' +
        '.fr-on{color:#3fd07a;font-size:12px;font-weight:700;white-space:nowrap}' +
        '.fr-count{background:#e0524f;color:#fff;border-radius:10px;padding:1px 7px;font-size:12px;font-weight:800}' +
        '.fr-err{min-height:18px;margin:6px 0 0;font-size:13px;color:var(--danger,#ff8a7a)}.fr .fr-err.ok{color:var(--text-2,#a9b1c6)}' +
        '.fr label.fr-set{display:flex;gap:8px;align-items:flex-start;padding:5px 0;cursor:pointer}' +
        '.fr label.fr-set input{width:18px;height:18px;margin:1px 0 0;flex:none}' +
        '.fr details summary{cursor:pointer;font-weight:700;padding:8px 0}' +
        '.fr-head{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px}.fr-head b{flex:1;min-width:100px;overflow:hidden;text-overflow:ellipsis}' +
        '.fr-msgs{display:flex;flex-direction:column;gap:8px;height:min(360px,50vh);overflow-y:auto;overscroll-behavior:contain;margin:10px 0;padding:10px;border:1px solid var(--border,#262a3b);border-radius:10px}' +
        '.fr-msg{max-width:85%;align-self:flex-start}.fr-msg.mine{align-self:flex-end;text-align:right}' +
        '.fr-bubble{display:inline-block;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;padding:8px 11px;border-radius:12px;background:rgba(127,135,170,.18)}' +
        '.fr-msg.mine .fr-bubble{background:rgba(80,130,255,.26)}' +
        '.fr-when{font-size:11px;color:var(--text-2,#a9b1c6);margin-top:2px}.fr-when button{font-size:11px}' +
        '.fr-send{display:flex;gap:6px;align-items:flex-end}.fr-send textarea{flex:1;resize:vertical;min-height:44px}' +
        '.fr-report{border:1.5px solid var(--border-strong,#3a3f55);border-radius:10px;padding:10px 12px;margin:8px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center}' +
        '.fr-report p{flex:1 1 100%;margin:0}';

    function style() {
        if (document.getElementById('fr-css')) return;
        var s = document.createElement('style');
        s.id = 'fr-css';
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
    function btn(label, cls, fn) { return el('button', { type: 'button', 'class': cls || '', text: label, onclick: fn }); }
    // (removing and blocking take two presses)
    function sure(label, cls, fn) {
        var armed = 0;
        var b = btn(label, cls, function () {
            if (!armed) {
                b.textContent = label + '? Press again';
                armed = setTimeout(function () { armed = 0; b.textContent = label; }, 4000);
                return;
            }
            clearTimeout(armed);
            armed = 0;
            fn();
        });
        return b;
    }
    function when(at) { return new Date(at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); }
    function signedIn() { return !!(S && S.player && !(S.ban && S.ban())); }
    function toldSite(d) {
        // (the header's count follows along)
        window.dispatchEvent(new CustomEvent('dk-social', { detail: { unread: d.unread, waiting: d.waiting } }));
    }
    var store = {
        get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    };

    function panel(host, opts) {
        opts = opts || {};
        style();
        var box = el('div', { 'class': 'fr' });
        host.innerHTML = '';
        host.appendChild(box);
        var data = null, chat = '', timer = 0, dead = false;
        var profileUrl = opts.profileUrl || function (n) { return '/profile/' + encodeURIComponent(n); };
        var err = el('p', { 'class': 'fr-err', 'aria-live': 'polite' });
        function say(t, ok) { err.className = 'fr-err' + (ok ? ' ok' : ''); err.textContent = t || ''; }
        function fail(e) { say((e && e.error) || 'That didn\u2019t work.'); }
        function alive() { return !dead && box.isConnected; }
        function act(path, name) {
            say('');
            return S.call('/social/' + path, { name: name }).then(function (j) { data = j; toldSite(j); if (alive() && !chat) home(); }, fail);
        }
        function load() {
            return S.call('/social/me').then(function (j) { data = j; toldSite(j); if (alive() && !chat) home(); }, function (e) {
                if (!data && alive()) { box.innerHTML = ''; box.appendChild(el('p', { text: (e && e.error) || 'Friends can\u2019t be reached right now.' })); }
            });
        }

        function safety(short) {
            return el('div', { 'class': 'fr-safe', role: 'note' }, [el('p', {}, short ?
                [el('b', { text: 'Stay safe: ' }), 'never share personal details or passwords. If something feels wrong, report it, block them and tell an adult you trust.'] :
                [el('b', { text: 'Stay safe. ' }), 'Only add people you know or trust. Never share your real name, age, school, address, phone number, photos or passwords, and don\u2019t agree to meet anyone. If someone makes you uncomfortable, block them, report the chat and tell an adult you trust. Digits and Kineto read the chats that are reported.'])]);
        }

        function home() {
            clearTimeout(timer);
            chat = '';
            box.innerHTML = '';
            box.appendChild(safety(false));

            var input = el('input', { type: 'text', placeholder: 'Their username', 'aria-label': 'Username to add', maxlength: 20, autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false' });
            box.appendChild(el('form', { 'class': 'fr-add', onsubmit: function (e) {
                e.preventDefault();
                var n = input.value.trim();
                if (n) act('request', n).then(function () { if (!err.textContent) say('Request sent.', true); });
            } }, [input, el('button', { type: 'submit', text: 'Add friend' })]));
            box.appendChild(err);

            if (data.incoming.length) {
                box.appendChild(el('h3', { text: 'Friend requests' }));
                data.incoming.forEach(function (n) {
                    box.appendChild(el('div', { 'class': 'fr-row' }, [el('a', { 'class': 'fr-name', href: profileUrl(n), text: n }),
                        btn('Accept', '', function () { act('accept', n); }), btn('Ignore', '', function () { act('decline', n); }),
                        sure('Block', 'fr-bad', function () { act('block', n); })]));
                });
            }

            // the list can be folded away (it stays folded on this device)
            var list = el('details', { open: store.get('dk.friends.closed') !== '1' }, [el('summary', {}, ['Friends (' + data.friends.length + ') ', data.unread ? el('span', { 'class': 'fr-count', text: String(data.unread) }) : null])]);
            list.addEventListener('toggle', function () { store.set('dk.friends.closed', list.open ? '0' : '1'); });
            if (!data.friends.length) list.appendChild(el('p', { text: 'No friends yet. Add someone by their username.' }));
            data.friends.forEach(function (f) {
                list.appendChild(el('div', { 'class': 'fr-row' }, [
                    btn(f.name, 'fr-name', function () { open(f.name); }),
                    f.online ? el('span', { 'class': 'fr-on', text: '\u25cf online' }) : null,
                    f.unread ? el('span', { 'class': 'fr-count', text: String(f.unread), 'aria-label': f.unread + ' new messages' }) : null,
                    btn('Message', '', function () { open(f.name); }),
                    el('a', { href: profileUrl(f.name), text: 'Profile', style: 'color:inherit;font-size:13px' }),
                    sure('Remove', 'fr-link', function () { act('remove', f.name); })
                ]));
            });
            box.appendChild(list);

            if (data.outgoing.length) {
                box.appendChild(el('h3', { text: 'Waiting for an answer' }));
                data.outgoing.forEach(function (n) {
                    box.appendChild(el('div', { 'class': 'fr-row' }, [el('span', { 'class': 'fr-name', text: n }), btn('Cancel', '', function () { act('cancel', n); })]));
                });
            }

            var set = el('details', {}, [el('summary', { text: 'Privacy and blocked accounts' })]);
            [['showFriends', 'Let others see my friends list on my profile'], ['requests', 'Let people send me friend requests']].forEach(function (s) {
                var c = el('input', { type: 'checkbox' });
                c.checked = data.settings[s[0]];
                c.addEventListener('change', function () {
                    var b = {};
                    b[s[0]] = c.checked;
                    say('');
                    S.call('/social/settings', b).then(function (j) { data = j; say('Saved.', true); }, function (e) { c.checked = !c.checked; fail(e); });
                });
                set.appendChild(el('label', { 'class': 'fr-set' }, [c, el('span', { text: s[1] })]));
            });
            if (data.blocked.length) {
                set.appendChild(el('h3', { text: 'Blocked' }));
                data.blocked.forEach(function (n) {
                    set.appendChild(el('div', { 'class': 'fr-row' }, [el('span', { 'class': 'fr-name', text: n }), btn('Unblock', '', function () { act('unblock', n); })]));
                });
            }
            box.appendChild(set);
            timer = setTimeout(refreshHome, 20000);
        }
        // (new requests and messages, while you're looking and not typing)
        function refreshHome() {
            if (!alive() || chat) return;
            var f = document.activeElement;
            var busy = document.hidden || (f && box.contains(f) && f.tagName === 'INPUT') || box.querySelector('details:not(:first-of-type)[open]');
            if (busy) { timer = setTimeout(refreshHome, 20000); return; }
            S.call('/social/me').then(function (j) {
                if (!alive() || chat) return;
                if (JSON.stringify(j) !== JSON.stringify(data)) { data = j; toldSite(j); home(); } else timer = setTimeout(refreshHome, 20000);
            }, function () { timer = setTimeout(refreshHome, 40000); });
        }

        function open(name) {
            clearTimeout(timer);
            chat = name;
            say('');
            box.innerHTML = '';
            var msgs = el('div', { 'class': 'fr-msgs', 'aria-live': 'polite' }, [el('p', { text: 'Loading\u2026' })]);
            var reportHost = el('div', {});
            var text = el('textarea', { rows: 2, maxlength: 500, placeholder: 'Message ' + name, 'aria-label': 'Message ' + name });
            var send = el('button', { type: 'submit', text: 'Send' });
            var note = el('p', {});
            var last = null, sending = false;
            var form = el('form', { 'class': 'fr-send', onsubmit: function (e) {
                e.preventDefault();
                var t = text.value.trim();
                if (!t || sending) return;
                sending = true;
                send.disabled = true;
                say('');
                S.call('/social/dm', { name: name, text: t }).then(function () { sending = false; send.disabled = false; text.value = ''; poll(true); }, function (x) { sending = false; send.disabled = false; fail(x); });
            } }, [text, send]);
            text.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send.click(); } });

            function report(id) {
                reportHost.innerHTML = '';
                var why = el('select', { 'aria-label': 'What is wrong?' });
                Object.keys(data.reasons).forEach(function (k) { why.appendChild(el('option', { value: k, text: data.reasons[k] })); });
                var go = btn('Send report', 'fr-bad', function () {
                    go.disabled = true;
                    S.call('/social/report', { name: name, id: id, reason: why.value }).then(function () {
                        reportHost.innerHTML = '';
                        reportHost.appendChild(el('div', { 'class': 'fr-report' }, [el('p', { text: 'Thanks. Digits and Kineto will look at it. You can also block this account so nothing more arrives. If you\u2019re in danger, tell an adult you trust now.' }),
                            sure('Block ' + name, 'fr-bad', block), btn('Close', '', function () { reportHost.innerHTML = ''; })]));
                    }, function (x) { go.disabled = false; fail(x); });
                });
                reportHost.appendChild(el('div', { 'class': 'fr-report' }, [el('p', { text: id ? 'Report that message (the messages around it are sent with it).' : 'Report this chat (its latest messages are sent with the report).' }),
                    why, go, btn('Cancel', '', function () { reportHost.innerHTML = ''; })]));
                why.focus();
            }
            function block() { S.call('/social/block', { name: name }).then(function (j) { data = j; toldSite(j); chat = ''; home(); say(name + ' is blocked.', true); }, fail); }

            box.appendChild(el('div', { 'class': 'fr-head' }, [btn('\u2190 Back', '', function () { chat = ''; home(); load(); }), el('b', { text: name }),
                btn('Report', 'fr-bad', function () { report(''); }), sure('Block', 'fr-bad', block)]));
            box.appendChild(reportHost);
            box.appendChild(safety(true));
            box.appendChild(msgs);
            box.appendChild(note);
            box.appendChild(form);
            box.appendChild(err);

            function draw(j) {
                var key = JSON.stringify(j);
                if (key === last) return;
                var first = last === null, atEnd = msgs.scrollHeight - msgs.scrollTop - msgs.clientHeight < 60;
                last = key;
                note.textContent = j.can ? '' : 'Messages need an email on both accounts (it\u2019s where you say you\u2019re 13 or older).';
                form.style.display = j.can ? '' : 'none';
                msgs.innerHTML = '';
                if (!j.msgs.length) msgs.appendChild(el('p', { text: 'No messages yet. Say hi!' }));
                j.msgs.forEach(function (m) {
                    msgs.appendChild(el('div', { 'class': 'fr-msg' + (m.mine ? ' mine' : '') }, [el('div', { 'class': 'fr-bubble', text: m.x }),
                        el('div', { 'class': 'fr-when' }, [when(m.at) + ' ', m.mine ? null : btn('Report', 'fr-link', function () { report(m.id); })])]));
                });
                if (first || atEnd) msgs.scrollTop = msgs.scrollHeight;
            }
            function poll(now) {
                clearTimeout(timer);
                if (!alive() || chat !== name) return;
                if (document.hidden && !now) { timer = setTimeout(poll, 6000); return; }
                S.call('/social/dm?name=' + encodeURIComponent(name)).then(function (j) {
                    if (!alive() || chat !== name) return;
                    draw(j);
                    timer = setTimeout(poll, 6000);
                }, function (x) {
                    if (!alive() || chat !== name) return;
                    fail(x);
                    if (x && x.code === 403) { form.style.display = 'none'; msgs.innerHTML = ''; return; }
                    timer = setTimeout(poll, 12000);
                });
            }
            poll(true);
            S.call('/social/me').then(function (j) { data = j; toldSite(j); }, function () {});
        }

        box.appendChild(el('p', { text: 'Loading\u2026' }));
        load().then(function () {
            if (opts.chat && data && alive() && data.friends.some(function (f) { return f.name.toLowerCase() === opts.chat.toLowerCase(); })) open(opts.chat);
        });
        return { destroy: function () { dead = true; clearTimeout(timer); } };
    }

    // on someone else's profile
    function profile(host, name, opts) {
        opts = opts || {};
        if (!signedIn() || S.player.name.toLowerCase() === String(name).toLowerCase()) return;
        style();
        var box = el('div', { 'class': 'fr' });
        host.appendChild(box);
        var profileUrl = opts.profileUrl || function (n) { return '/profile/' + encodeURIComponent(n); };
        var chatting = null;
        function load(msg) {
            S.call('/social/friends?name=' + encodeURIComponent(name)).then(function (j) { draw(j, msg); }, function () {});
        }
        function act(path) { S.call('/social/' + path, { name: name }).then(function () { load(); }, function (e) { load((e && e.error) || 'That didn\u2019t work.'); }); }
        function draw(j, msg) {
            box.innerHTML = '';
            var row = el('div', { 'class': 'fr-row', style: 'border:0' });
            if (j.me === 'none') row.appendChild(btn('Add friend', '', function () { act('request'); }));
            else if (j.me === 'sent') { row.appendChild(el('span', { text: 'Friend request sent' })); row.appendChild(btn('Cancel', '', function () { act('cancel'); })); }
            else if (j.me === 'asked') { row.appendChild(el('span', { text: j.name + ' wants to be friends' })); row.appendChild(btn('Accept', '', function () { act('accept'); })); row.appendChild(btn('Ignore', '', function () { act('decline'); })); }
            else if (j.me === 'blocked') { row.appendChild(el('span', { text: 'You blocked this account' })); row.appendChild(btn('Unblock', '', function () { act('unblock'); })); }
            else if (j.me === 'friend') row.appendChild(btn('Message ' + j.name, '', function () {
                if (chatting) return;
                var h = el('div', {});
                box.appendChild(h);
                chatting = panel(h, { profileUrl: profileUrl, chat: j.name });
            }));
            if (j.me === 'none' || j.me === 'asked') row.appendChild(sure('Block', 'fr-link', function () { act('block'); }));
            box.appendChild(row);
            if (msg) box.appendChild(el('p', { 'class': 'fr-err', text: msg }));
            if (j.shown && j.friends.length) {
                var d = el('details', {}, [el('summary', { text: 'Friends (' + j.friends.length + ')' })]);
                j.friends.forEach(function (n) { d.appendChild(el('div', { 'class': 'fr-row' }, [el('a', { 'class': 'fr-name', href: profileUrl(n), text: n, style: 'color:inherit' })])); });
                box.appendChild(d);
            }
        }
        load();
    }

    // ---- [2026-12-21] pop-up notifications: a friend request, a message or a game invite, on
    // whatever page of the site you're on. Each can be answered there, or closed with the x ----
    var SITE = ((document.currentScript && document.currentScript.src) || '').replace(/assets\/dk-friends\.js.*$/, '');
    // (a DASH code is PARTY.PASS)
    var GAMES = { dash: { name: 'DASH Parkour', path: 'dash-parkour/', query: function (c) { var x = c.split('.'); return 'party=' + encodeURIComponent(x[0]) + (x[1] ? '&invite=' + encodeURIComponent(x[1]) : ''); } } };
    var POLL_CSS = '.frn{position:fixed;top:10px;right:10px;z-index:2147483000;display:flex;flex-direction:column;gap:8px;width:min(320px,calc(100vw - 20px));max-height:calc(100vh - 20px);overflow-y:auto;font:14px/1.4 system-ui,sans-serif;text-align:left}' +
        '.frn>div{background:#151827;color:#f4f6fb;border:1.5px solid #4a5070;border-radius:12px;padding:10px 12px;box-shadow:0 8px 28px rgba(0,0,0,.45)}' +
        '.frn .top{display:flex;gap:8px;align-items:flex-start}.frn .top b{flex:1;min-width:0;overflow-wrap:anywhere}' +
        '.frn p{margin:6px 0 0;color:#c3c9dc;white-space:pre-wrap;overflow-wrap:anywhere}' +
        '.frn .acts{display:flex;gap:6px;margin-top:8px}.frn input{flex:1;min-width:0;font:inherit;font-size:16px;color:#fff;background:#0b0d18;border:1px solid #4a5070;border-radius:8px;padding:6px 9px}' +
        '.frn button{font:700 13px system-ui,sans-serif;color:#fff;background:transparent;border:1px solid #4a5070;border-radius:8px;padding:6px 12px;cursor:pointer}' +
        '.frn button.go{background:#3b5bdb;border-color:#3b5bdb}.frn button.x{border:0;padding:0 4px;font-size:18px;line-height:1;color:#a9b1c6}';
    var stack = null, cards = {}, pollT = 0;
    function closed() { try { return JSON.parse(localStorage.getItem('dk-noted') || '[]'); } catch (e) { return []; } }
    function dismiss(key) {
        var list = closed().filter(function (k) { return k !== key; });
        list.push(key);
        try { localStorage.setItem('dk-noted', JSON.stringify(list.slice(-100))); } catch (e) {}
        if (cards[key]) { cards[key].remove(); delete cards[key]; }
    }
    function host() {
        if (stack) return stack;
        var s = document.createElement('style');
        s.textContent = POLL_CSS;
        document.head.appendChild(s);
        // (the two attributes: games that watch the whole window leave taps and keys here alone)
        stack = el('div', { 'class': 'frn', 'aria-live': 'polite', 'data-dk-over': '1', 'data-dash-box': 'dk' });
        // (typing a reply over a game mustn't move the player)
        ['keydown', 'keyup', 'keypress', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup', 'click', 'wheel'].forEach(function (t) {
            stack.addEventListener(t, function (e) { e.stopPropagation(); });
        });
        document.body.appendChild(stack);
        return stack;
    }
    function note(key, title, text, acts) {
        if (cards[key] || closed().indexOf(key) >= 0) return;
        var box = el('div', {}, [el('div', { 'class': 'top' }, [el('b', { text: title }),
            el('button', { type: 'button', 'class': 'x', 'aria-label': 'Close', text: '\u00d7', onclick: function () { dismiss(key); } })]),
            text ? el('p', { text: text }) : null, el('div', { 'class': 'acts' }, acts)]);
        cards[key] = box;
        host().appendChild(box);
    }
    function answer(key, path, body) {
        S.call('/social/' + path, body).then(function () { dismiss(key); }, function (e) {
            if (cards[key]) cards[key].appendChild(el('p', { text: (e && e.error) || 'That didn\u2019t work.' }));
        });
    }
    function show(j) {
        var live = {};
        j.requests.forEach(function (n) {
            var k = 'r:' + n;
            live[k] = 1;
            note(k, n + ' wants to be friends', '', [btn('Accept', 'go', function () { answer(k, 'accept', { name: n }); }), btn('Ignore', '', function () { answer(k, 'decline', { name: n }); })]);
        });
        j.dms.forEach(function (m) {
            var k = 'm:' + m.id;
            live[k] = 1;
            var input = el('input', { type: 'text', maxlength: '500', placeholder: 'Reply', 'aria-label': 'Reply to ' + m.name });
            var send = function () { var text = input.value.trim(); if (text) answer(k, 'dm', { name: m.name, text: text }); };
            input.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
            note(k, m.name + (m.n > 1 ? ' (' + m.n + ' new)' : ''), m.x, [input, btn('Send', 'go', send)]);
        });
        j.invites.forEach(function (i) {
            var g = GAMES[i.game], k = 'i:' + i.name + ':' + i.at;
            if (!g) return;
            live[k] = 1;
            note(k, i.name + ' invited you to ' + g.name, '', [btn('Join', 'go', function () {
                dismiss(k);
                S.call('/social/invite/done', { name: i.name }).catch(function () {}).then(function () { location.href = SITE + g.path + '?' + g.query(i.code); });
            }), btn('No thanks', '', function () { answer(k, 'invite/done', { name: i.name }); })]);
        });
        // (answered somewhere else, or gone: its card goes too)
        Object.keys(cards).forEach(function (k) { if (!live[k]) { cards[k].remove(); delete cards[k]; } });
    }
    function poll() {
        clearTimeout(pollT);
        if (!signedIn() || (S.ban && S.ban())) { show({ requests: [], dms: [], invites: [] }); pollT = setTimeout(poll, 30000); return; }
        if (document.hidden) { pollT = setTimeout(poll, 30000); return; }
        S.call('/social/poll').then(show, function () {}).then(function () { clearTimeout(pollT); pollT = setTimeout(poll, 20000); });
    }
    if (S && !window.DKNoNotes) { pollT = setTimeout(poll, 1500); document.addEventListener('visibilitychange', function () { if (!document.hidden) poll(); }); }

    // ---- [2026-12-21] invite friends to the game you're in: the ones online anywhere on the
    // site. makeCode(): a promise of the code that gets them in (a new one each time) ----
    var inviteBox = null;
    function closeInvite() { if (inviteBox) inviteBox.remove(); inviteBox = null; }
    function invite(game, makeCode) {
        closeInvite();
        if (!signedIn()) return;
        style();
        var list = el('div', {}, [el('p', { text: 'Loading\u2026' })]);
        inviteBox = el('div', { 'data-dk-over': '1', 'data-dash-box': 'dk', style: 'position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px' }, [
            el('div', { 'class': 'fr', role: 'dialog', 'aria-label': 'Invite friends', style: 'background:#151827;color:#f4f6fb;border:2px solid #4a5070;border-radius:14px;padding:16px;width:min(380px,100%);max-height:85vh;overflow-y:auto;font-family:system-ui,sans-serif' }, [
                el('h3', { text: 'Invite friends', style: 'margin-top:0' }), list, btn('Done', '', closeInvite)])]);
        ['keydown', 'keyup', 'keypress', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup', 'click', 'wheel'].forEach(function (t) {
            inviteBox.addEventListener(t, function (e) { e.stopPropagation(); });
        });
        document.body.appendChild(inviteBox);
        S.call('/social/me').then(function (d) {
            list.innerHTML = '';
            var on = d.friends.filter(function (f) { return f.online; });
            if (!on.length) list.appendChild(el('p', { text: d.friends.length ? 'None of your friends are on the site right now.' : 'No friends yet. Add them on your account page, or type /friend NAME in a party.' }));
            on.forEach(function (f) {
                var b = btn('Invite', '', function () {
                    b.disabled = true;
                    makeCode().then(function (code) { return S.call('/social/invite', { name: f.name, game: game, code: code }); }).then(function () { b.textContent = 'Invited'; }, function (e) {
                        b.disabled = false;
                        list.appendChild(el('p', { 'class': 'fr-err', text: (e && (e.error || e.message)) || 'That didn\u2019t work.' }));
                    });
                });
                list.appendChild(el('div', { 'class': 'fr-row' }, [el('span', { 'class': 'fr-name', text: f.name }), el('span', { 'class': 'fr-on', text: '\u25cf online' }), b]));
            });
        }, function (e) { list.innerHTML = ''; list.appendChild(el('p', { text: (e && e.error) || 'Couldn\u2019t load your friends.' })); });
    }

    window.DKFriends = { panel: panel, profile: profile, invite: invite, closeInvite: closeInvite };
})();
