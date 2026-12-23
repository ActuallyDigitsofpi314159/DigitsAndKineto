/* ==========================================================================
   ACCOUNT PAGE, in the site's own look (Code Lab's profiles show the same in
   Code Lab's). [2026-12-21]
   ./          your own account: your profile, programs and friends,
               privacy and settings. Signed out: log in or create an account.
   ./?u=NAME   someone else's profile, when you came from the site.
   What anyone may see is decided by the server (assets/dk-profile.js draws it).
   ?reset=ID (the link in older password reset phone notices): password resets are
   approved or denied on the admin page now, so it goes there.
   ========================================================================== */
(function () {
    'use strict';

    var params = new URLSearchParams(location.search);
    var rid = params.get('reset') || '';
    if (/^[A-Za-z0-9_-]{8,40}$/.test(rid)) { location.replace('../admin/?reset=' + encodeURIComponent(rid)); return; }
    var other = (params.get('u') || '').trim().slice(0, 30);

    var host = document.getElementById('acct-box');
    var soon = document.getElementById('acct-soon');
    var S = window.DKScores, P = window.DKProfile;
    if (soon) soon.hidden = true;
    if (!S || !S.accountForm || !P) {
        host.innerHTML = '<p class="acct-wait">Accounts can&rsquo;t be reached right now.</p>';
        return;
    }

    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text !== undefined) e.textContent = text;
        return e;
    }
    function card(title, cls) {
        var c = el('section', 'acct-card' + (cls ? ' ' + cls : ''));
        if (title) c.appendChild(el('h2', '', title));
        return c;
    }
    function profileUrl(n) { return './?u=' + encodeURIComponent(n); }
    function api(path) { return S.api + '/api/lab/' + path; }
    function errText(e) { return (e && e.error) || 'The server can’t be reached right now.'; }

    // the sign-in box is made once, and moved to where it belongs
    var form = el('div');
    S.accountForm(form);
    var shown = null, friends = null, drawn = 0;

    function draw() {
        var p = S.player && !(S.ban && S.ban()) ? S.player : null;
        var name = p ? p.name : '';
        if (name === shown) return;
        shown = name;
        if (friends) { friends.destroy(); friends = null; }
        host.innerHTML = '';
        var who = other || name;
        host.classList.toggle('is-in', !!who);
        if (!who) { host.appendChild(form); return; }
        host.appendChild(el('p', 'acct-wait', 'Loading…'));
        var n = ++drawn;
        P.load(who).then(function (acct) {
            if (n !== drawn) return;
            host.innerHTML = '';
            document.title = acct.name + ' | Digits & Kineto';
            if (acct.banned || acct['private']) { P.shut(host, acct); return; }
            profile(acct, n);
        }, function (e) {
            if (n !== drawn) return;
            host.innerHTML = '';
            var c = card(e && e.code === 404 ? 'Not found' : 'Can’t load that');
            c.appendChild(el('p', '', errText(e)));
            host.appendChild(c);
            if (!other) host.appendChild(form);
        });
    }

    function picture(lab, name) {
        if (lab && lab.av) {
            var img = el('img', 'acct-av');
            img.src = api('avatar?id=' + encodeURIComponent(lab.id) + '&v=' + lab.av);
            img.alt = '';
            return img;
        }
        return el('span', 'acct-av', String(name).charAt(0).toUpperCase());
    }

    function profile(acct, n) {
        var mine = !!acct.mine;
        var head = card('', 'acct-head'), best = card(), prog = card();
        host.appendChild(head);
        host.appendChild(best);
        P.extras(best, acct);
        best.hidden = !best.firstChild;
        host.appendChild(prog);
        prog.hidden = true;

        // the name, picture and bio are kept with Code Lab's profile
        function drawHead(lab) {
            head.innerHTML = '';
            head.appendChild(picture(lab, acct.name));
            var t = el('div', 'acct-who');
            // ([2026-12-23] the name in its own font, and the DEV or HELPER tag, as on the leaderboards)
            var h = el('h2', '', (lab && lab.display) || acct.name), row = { name: (lab && lab.display) || acct.name, key: acct.name, role: acct.role, dev: acct.dev };
            if (window.DKNames) { h.innerHTML = window.DKNames.html(row) + ' ' + window.DKNames.tag(row); window.DKNames.find(h); }
            t.appendChild(h);
            t.appendChild(el('p', 'acct-user', '@' + acct.name));
            t.appendChild(P.status(acct));
            if (lab && lab.bio) t.appendChild(el('p', 'acct-bio', lab.bio));
            if (lab && lab.avPending) t.appendChild(el('p', 'acct-note', 'Your new picture is waiting for a moderator.'));
            head.appendChild(t);
            if (mine && lab) {
                var b = el('button', 'acct-btn', 'Edit profile');
                b.type = 'button';
                b.addEventListener('click', function () { b.hidden = true; edit(head, lab, loadLab); });
                head.appendChild(b);
            }
        }
        function loadLab() {
            S.call('/lab/profile?name=' + encodeURIComponent(acct.name)).then(function (j) {
                if (n !== drawn) return;
                drawHead(j.profile);
                programs(prog, j.profile, n);
            }, function () {});
        }
        drawHead(null);
        loadLab();

        if (S.player && window.DKFriends) {
            var fr = card(mine ? 'Friends' : ''), frBox = el('div');
            fr.id = 'friends';
            fr.appendChild(frBox);
            host.appendChild(fr);
            if (mine) {
                friends = window.DKFriends.panel(frBox, { profileUrl: profileUrl });
                if (location.hash === '#friends') fr.scrollIntoView();
            } else window.DKFriends.profile(frBox, acct.name, { profileUrl: profileUrl });
        }
        if (mine) history(host);
        if (mine) {
            var priv = card('Privacy and notifications'), box = el('div');
            priv.appendChild(box);
            host.appendChild(priv);
            P.settings(box, acct);
            var set = el('details', 'acct-card acct-set');
            set.id = 'settings';
            set.appendChild(el('summary', '', 'Account settings (password, email, sign out, delete)'));
            set.appendChild(form);
            set.open = !acct.mine.email || location.hash === '#settings';
            host.appendChild(set);
        }
    }

    // [2026-12-23] what you've said in Code Lab, newest first (loaded when opened)
    function history(into) {
        var box = el('details', 'acct-card acct-set'), list = el('div');
        box.appendChild(el('summary', '', 'Your comment history'));
        box.appendChild(list);
        into.appendChild(box);
        var opened = false;
        function more(pg) {
            var wait = el('p', 'acct-note', 'Loading…');
            list.appendChild(wait);
            S.call('/lab/mycomments?page=' + pg).then(function (j) {
                wait.remove();
                if (!j.total) { list.appendChild(el('p', 'acct-note', 'You haven’t commented yet.')); return; }
                j.comments.forEach(function (c) {
                    var a = el('a', 'acct-said');
                    a.href = '../codelab/program/' + encodeURIComponent(c.pid) + '#c-' + c.cid;
                    a.appendChild(el('small', '', (c.reply ? 'Reply on ' : 'On ') + c.title + ' · ' + new Date(c.at).toLocaleDateString()));
                    a.appendChild(el('span', '', c.text));
                    list.appendChild(a);
                });
                if (j.more) {
                    var b = el('button', 'acct-btn', 'Show more');
                    b.type = 'button';
                    b.addEventListener('click', function () { b.remove(); more(pg + 1); });
                    list.appendChild(b);
                }
            }, function (e) { wait.textContent = errText(e); });
        }
        box.addEventListener('toggle', function () { if (box.open && !opened) { opened = true; more(0); } });
    }

    // pinned programs, the subpage and the newest programs (only what there is)
    function programs(box, lab, n) {
        box.innerHTML = '';
        box.hidden = true;
        function tile(x) {
            var a = el('a', 'acct-prog');
            a.href = '../codelab/program/' + encodeURIComponent(x.id);
            if (x.thumb) {
                var i = el('img');
                i.src = api('thumb?id=' + encodeURIComponent(x.id) + '&v=' + x.thumb);
                i.alt = '';
                i.loading = 'lazy';
                a.appendChild(i);
            } else a.appendChild(el('span', 'acct-art', x.format));
            a.appendChild(el('b', '', x.title));
            return a;
        }
        function grid(into, title, list) {
            into.appendChild(el('h3', '', title));
            var g = el('div', 'acct-progs');
            list.forEach(function (x) { g.appendChild(tile(x)); });
            into.appendChild(g);
            box.hidden = false;
        }
        if (lab.pins && lab.pins.length) grid(box, 'Pinned', lab.pins);
        if (lab.sub) {
            box.appendChild(el('h3', '', 'Subpage'));
            var a = el('a', 'acct-sub', lab.sub.title || 'Subpage');
            a.href = '../codelab/subpage/' + encodeURIComponent(lab.name);
            box.appendChild(a);
            box.hidden = false;
        }
        var later = el('div');
        box.appendChild(later);
        if (!lab.programs && !lab.mine) return;
        S.call('/lab/by?id=' + lab.id).then(function (j) {
            if (n !== drawn || !j.programs.length) return;
            later.innerHTML = '';
            grid(later, 'Programs', j.programs.slice(0, 6));
            if (lab.programs > 6) {
                var all = el('a', 'acct-all', 'All ' + lab.programs + ' programs in Code Lab');
                all.href = '../profile/' + encodeURIComponent(lab.name);
                later.appendChild(all);
            }
        }, function () {});
    }

    // the picture, as a 256 x 256 JPEG (the middle square of it), 60 KB at most
    function squareJpeg(file) {
        return new Promise(function (ok, no) {
            if (!/^image\//.test(file.type)) return no({ error: 'That isn’t a picture.' });
            if (file.size > 15 * 1024 * 1024) return no({ error: 'That picture is too big (15 MB at most).' });
            var url = URL.createObjectURL(file), img = new Image();
            img.onload = function () {
                URL.revokeObjectURL(url);
                var side = Math.min(img.naturalWidth, img.naturalHeight);
                if (!side) return no({ error: 'That picture couldn’t be read.' });
                var c = document.createElement('canvas');
                c.width = c.height = 256;
                var g = c.getContext('2d');
                g.fillStyle = '#fff';
                g.fillRect(0, 0, 256, 256);
                g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 256, 256);
                for (var q = 0.88; q > 0.3; q -= 0.12) {
                    var d = c.toDataURL('image/jpeg', q);
                    if (d.length * 0.75 < 58 * 1024) return ok(d);
                }
                no({ error: 'That picture couldn’t be made small enough. Try another one.' });
            };
            img.onerror = function () { URL.revokeObjectURL(url); no({ error: 'That picture couldn’t be read.' }); };
            img.src = url;
        });
    }

    function edit(head, lab, done) {
        var box = el('form', 'acct-edit');
        function field(label, input) {
            var l = el('label', '', label);
            l.appendChild(input);
            box.appendChild(l);
            return input;
        }
        var file = el('input');
        file.type = 'file';
        file.accept = 'image/png,image/jpeg,image/gif,image/webp';
        field('Picture (a moderator checks it before it shows)', file);
        var name = field('Display name', el('input'));
        name.maxLength = 30;
        name.value = lab.display || '';
        name.placeholder = lab.name;
        var bio = field('Bio', el('textarea'));
        bio.maxLength = 500;
        bio.value = lab.bio || '';
        var msg = el('p', 'acct-note');
        msg.setAttribute('role', 'status');
        var row = el('div', 'acct-row'), save = el('button', 'acct-btn', 'Save'), cancel = el('button', 'acct-btn', 'Cancel');
        save.type = 'submit';
        cancel.type = 'button';
        cancel.addEventListener('click', done);
        row.appendChild(save);
        row.appendChild(cancel);
        box.appendChild(msg);
        box.appendChild(row);
        file.addEventListener('change', function () {
            var f = file.files && file.files[0];
            if (!f) return;
            msg.textContent = 'Sending…';
            squareJpeg(f).then(function (d) { return S.call('/lab/avatar', { image: d }, 30000); })
                .then(function (j) { msg.textContent = j.text; }, function (e) { msg.textContent = errText(e); });
            file.value = '';
        });
        box.addEventListener('submit', function (e) {
            e.preventDefault();
            save.disabled = true;
            S.call('/lab/profile', { display: name.value, bio: bio.value }).then(done, function (x) { save.disabled = false; msg.textContent = errText(x); });
        });
        head.appendChild(box);
    }

    S.on(draw);
    draw();
    window.addEventListener('hashchange', function () {
        if (location.hash === '#friends' && document.getElementById('friends')) document.getElementById('friends').scrollIntoView();
        if (location.hash === '#settings' && document.getElementById('settings')) document.getElementById('settings').open = true;
    });
})();
