/* ==========================================================================
   ACCOUNT PAGE: log in, create an account, or (logged in) change the password
   or username and sign out: the same account box the games use, drawn in the
   page (assets/dk-scores.js).
   ?reset=ID (the link in a password reset phone notice): Digits or Kineto see
   the request, with a DASH admin key, and approve or deny it. The key is the one
   DASH Parkour keeps in this browser, or typed here (never saved).
   ========================================================================== */
(function () {
    'use strict';

    var host = document.getElementById('acct-box');
    var S = window.DKScores;
    if (!S || !S.accountForm) {
        host.innerHTML = '<p class="acct-wait">Accounts can&rsquo;t be reached right now.</p>';
        return;
    }
    var rid = '';
    try { rid = new URLSearchParams(location.search).get('reset') || ''; } catch (e) {}
    if (/^[A-Za-z0-9_-]{8,40}$/.test(rid)) { review(rid); return; }
    S.accountForm(host);

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function when(t) {
        return new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    }
    function day(t) {
        return new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    // ---- a password reset request: see it, then approve or deny it ----
    function review(id) {
        document.title = 'Password reset request';
        var soon = document.getElementById('acct-soon');
        if (soon) soon.hidden = true;
        var key = '';
        try { key = localStorage.getItem('dashparkour-mod-key') || ''; } catch (e) {}
        var sure = ''; // (approve or deny: asked twice)

        function draw(v, msg, bad) {
            var h = '<div class="acct-review"><h2>Password reset request</h2>';
            if (!v) {
                h += '<p>Type a DASH admin key to see it.</p>' +
                    '<form id="acct-keyform"><label for="acct-key">DASH admin key</label>' +
                    '<input type="password" id="acct-key" autocomplete="off" spellcheck="false">' +
                    '<div class="acct-row"><button type="submit" class="acct-go">SHOW IT</button></div></form>';
            } else {
                h += '<p class="acct-line">' + esc(v.line) + '</p><dl>' +
                    '<dt>Asked</dt><dd>' + esc(when(v.at)) + '</dd>' +
                    (v.created ? '<dt>Account made</dt><dd>' + esc(day(v.created)) + '</dd>' : '') +
                    '<dt>Now</dt><dd>' + (v.state === 'open' ? 'Waiting for Digits or Kineto' :
                        esc((v.state === 'approved' ? 'Approved' : 'Denied') + ' by ' + v.by + ', ' + when(v.decidedAt))) + '</dd></dl>';
                if (v.state === 'open') {
                    h += '<div class="acct-row">' +
                        '<button type="button" class="acct-yes" data-ok="1">' + (sure === 'yes' ? 'SURE? APPROVE' : 'APPROVE') + '</button>' +
                        '<button type="button" class="acct-no" data-ok="0">' + (sure === 'no' ? 'SURE? DENY' : 'DENY') + '</button></div>';
                } else if (v.state === 'approved') {
                    h += '<p>' + esc(v.name) + ' can choose a new password on the device that asked, for 7 days.</p>';
                }
            }
            h += '<p class="acct-err' + (bad ? '' : ' acct-ok') + '" role="alert">' + esc(msg || '') + '</p>' +
                '<p><a href="./">Back to the Account page</a></p></div>';
            host.innerHTML = h;
            var f = document.getElementById('acct-keyform');
            if (f) {
                var inp = document.getElementById('acct-key');
                f.addEventListener('submit', function (e) {
                    e.preventDefault();
                    key = inp.value.trim();
                    if (key) load();
                });
                setTimeout(function () { inp.focus(); }, 30);
            }
            host.querySelectorAll('[data-ok]').forEach(function (b) {
                b.addEventListener('click', function () {
                    var ok = b.getAttribute('data-ok') === '1';
                    if (sure !== (ok ? 'yes' : 'no')) { sure = ok ? 'yes' : 'no'; draw(v); return; }
                    host.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
                    S.call('/reset/decide', { id: id, ok: ok, admin: key }).then(function (v2) {
                        sure = '';
                        draw(v2, v2.state === 'approved' ? 'Approved.' : 'Denied.');
                    }, function (e) { sure = ''; draw(v, e.error, true); });
                });
            });
        }
        function load() {
            host.innerHTML = '<p class="acct-wait">Loading&hellip;</p>';
            S.call('/reset/info', { id: id, admin: key }).then(function (v) { draw(v); }, function (e) {
                if (e && e.data && e.data.gone) {
                    host.innerHTML = '<div class="acct-review"><h2>Password reset request</h2><p>' + esc(e.error) + '</p><p><a href="./">Back to the Account page</a></p></div>';
                    return;
                }
                if (e && e.code === 403) key = '';
                draw(null, e && e.error ? e.error : 'That didn’t work.', true);
            });
        }
        if (key) load(); else draw(null);
    }
})();
