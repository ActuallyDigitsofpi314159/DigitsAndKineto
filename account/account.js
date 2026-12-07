/* ==========================================================================
   ACCOUNT PAGE: log in, create an account, or (logged in) change the password
   or username and sign out: the same account box the games use, drawn in the
   page (assets/dk-scores.js).
   ?reset=ID (the link in older password reset phone notices): password resets are
   approved or denied on the admin page now, so it goes there.
   ========================================================================== */
(function () {
    'use strict';

    var rid = '';
    try { rid = new URLSearchParams(location.search).get('reset') || ''; } catch (e) {}
    if (/^[A-Za-z0-9_-]{8,40}$/.test(rid)) { location.replace('../admin/?reset=' + encodeURIComponent(rid)); return; }

    var host = document.getElementById('acct-box');
    var S = window.DKScores;
    if (!S || !S.accountForm) {
        host.innerHTML = '<p class="acct-wait">Accounts can&rsquo;t be reached right now.</p>';
        return;
    }
    S.accountForm(host);
})();
