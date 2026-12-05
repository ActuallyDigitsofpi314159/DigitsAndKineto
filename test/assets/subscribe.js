/* ==========================================================================
   EMAIL UPDATES BOX (Updates page)
   Sends the address to the news service on the Pi (_news-server/), which adds
   it to Mailrelay; Mailrelay then emails a confirmation link (double opt-in).
   The box stays hidden until the service answers, so the page never shows a
   form that can't work.
   ========================================================================== */
(function () {
    'use strict';

    var NEWS_URL = 'https://news.digitsandkineto.com';

    var box = document.getElementById('subscribe');
    var form = document.getElementById('subscribe-form');
    if (!box || !form || !window.fetch) return;
    var email = document.getElementById('subscribe-email');
    var age = document.getElementById('subscribe-age');
    var status = document.getElementById('subscribe-status');
    var button = form.querySelector('button');

    function say(text, kind) {
        status.textContent = text;
        status.className = 'subscribe-status' + (kind ? ' is-' + kind : '');
    }

    fetch(NEWS_URL + '/health', { cache: 'no-store' }).then(function (r) {
        if (r.ok) box.hidden = false;
    }, function () { /* service not running: keep the box hidden */ });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var address = email.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) { say('Please enter a valid email address.', 'error'); email.focus(); return; }
        if (!age.checked) { say("Please tick the box to confirm you're 13 or older, or have a parent's permission.", 'error'); age.focus(); return; }
        button.disabled = true;
        say('Subscribing…');
        fetch(NEWS_URL + '/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: address, age: true, website: form.elements.website.value })
        }).then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (data) { return { status: r.status, data: data }; });
        }).then(function (res) {
            if (res.status === 200 && res.data.result === 'already') {
                say("You're already subscribed. Thanks!", 'ok');
            } else if (res.status === 200) {
                say('Almost done! Check your inbox and click the link to confirm.', 'ok');
                form.reset();
            } else if (res.status === 429) {
                say('Too many tries. Please wait a while and try again.', 'error');
            } else if (res.data && res.data.error === 'email') {
                say('Please enter a valid email address.', 'error');
            } else {
                say('Something went wrong. Please try again later.', 'error');
            }
        }, function () {
            say('Something went wrong. Please try again later.', 'error');
        }).then(function () { button.disabled = false; });
    });
})();
