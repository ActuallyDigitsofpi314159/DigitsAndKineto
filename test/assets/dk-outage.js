/* ==========================================================================
   DIGITS & KINETO — SERVER NOTICE (2026-12-29)
   While the accounts server (party.digitsandkineto.com) can't be reached, a small
   notice at the bottom of the page says so. It checks again every minute and goes
   away by itself as soon as the server answers. Loaded by site.js and dk-scores.js
   (once a page, only in the top window, not inside a game's frame).
   ========================================================================== */
(function () {
    'use strict';
    if (window.DKOutageOn) return;
    window.DKOutageOn = true;
    try { if (window.top !== window) return; } catch (e) { return; }

    var API = 'https://party.digitsandkineto.com/scores';
    try { API = localStorage.getItem('dk.scores.api') || API; } catch (e) {}
    var HIDE = 'dk.outage.hide';
    var box = null, timer = null, misses = 0;

    function hidden() { try { return sessionStorage.getItem(HIDE) === '1'; } catch (e) { return false; } }

    function show() {
        if (box || hidden() || !document.body) return;
        box = document.createElement('div');
        box.setAttribute('role', 'status');
        box.style.cssText = 'position:fixed;left:0;right:0;bottom:18px;margin:0 auto;z-index:2147483000;' +
            'display:flex;align-items:center;gap:12px;width:max-content;max-width:calc(100vw - 24px);box-sizing:border-box;' +
            'padding:11px 12px 11px 16px;border-radius:12px;background:#1d2130;color:#fff;' +
            'border:1px solid rgba(255,255,255,.14);box-shadow:0 10px 30px rgba(0,0,0,.35);' +
            'font:600 14px/1.35 "Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",Arial,sans-serif;';
        var dot = document.createElement('span');
        dot.style.cssText = 'flex:none;width:10px;height:10px;border-radius:50%;background:#f0a92e;box-shadow:0 0 0 4px rgba(240,169,46,.22);';
        var text = document.createElement('span');
        text.textContent = 'Accounts, Code Lab and parties are down for now. Your data is safe.';
        var x = document.createElement('button');
        x.type = 'button';
        x.setAttribute('aria-label', 'Hide this notice');
        x.textContent = '×';
        x.style.cssText = 'flex:none;width:28px;height:28px;border:0;border-radius:8px;background:rgba(255,255,255,.1);' +
            'color:#fff;font:700 18px/28px Arial,sans-serif;cursor:pointer;padding:0;';
        x.addEventListener('click', function () {
            try { sessionStorage.setItem(HIDE, '1'); } catch (e) {}
            gone();
        });
        box.appendChild(dot); box.appendChild(text); box.appendChild(x);
        document.body.appendChild(box);
    }
    function gone() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; }

    function check() {
        var ctl = window.AbortController ? new AbortController() : null;
        var cut = setTimeout(function () { if (ctl) ctl.abort(); }, 10000);
        fetch(API + '/api/health', { cache: 'no-store', signal: ctl ? ctl.signal : undefined }).then(function (r) {
            clearTimeout(cut);
            if (r.ok) up(); else down();
        }, function () { clearTimeout(cut); down(); });
    }
    function up() {
        misses = 0; gone();
        if (timer) { clearTimeout(timer); timer = null; }
        try { sessionStorage.removeItem(HIDE); } catch (e) {}
    }
    function down() {
        misses++;
        if (misses >= 2) show(); // (two misses in a row: one slow answer isn't an outage)
        timer = setTimeout(check, misses >= 2 ? 60000 : 5000);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check);
    else check();
})();
