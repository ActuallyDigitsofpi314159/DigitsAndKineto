/* [2026-12-31] Learn's floating outlines: a square with round corners, a four-pointed star, a half circle and a
   circle ([2027-01-01] and a triangle and a plus, both with round corners), in light purple, drifting across the screen and turning. They go behind Learn's own pages (index.html)
   and its lessons (lesson.js, inside Code Lab). DKLearnBg(true) shows them, DKLearnBg(false) hides them (Code Lab
   hides them on every page it opens and a lesson shows them again). They stand still for people who turn motion off.
   They sit under the whole page (z-index -1, the page's own background moved to <html> while they show), so
   nothing on the page has to be lifted over them. */
(function () {
'use strict';
if (window.DKLearnBg) return;
var CSS = [
    'html { --lr-line: rgba(165, 139, 255, .3); }',
    'html[data-theme="light"] { --lr-line: rgba(124, 92, 255, .24); }',
    'html.lr-bgon body { background: transparent; }',
    '.lr-bg { position: fixed; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; opacity: 0; visibility: hidden; transition: opacity .4s, visibility 0s linear .4s; }',
    '.lr-bg.on { opacity: 1; visibility: visible; transition: opacity .4s; }',
    '.lr-bg i { position: absolute; left: 0; top: 0; width: var(--s); height: var(--s); transform: translate(var(--xm), var(--ym)); animation: lr-drift var(--t) linear var(--d) infinite; will-change: transform; }',
    '.lr-bg svg { display: block; width: 100%; height: 100%; overflow: visible; fill: none; stroke: var(--lr-line); stroke-width: 2; stroke-linejoin: round; animation: lr-turn var(--r) linear var(--e) infinite var(--w); }',
    '.lr-bg svg * { vector-effect: non-scaling-stroke; }',
    '@keyframes lr-drift { from { transform: translate(var(--x0), var(--y0)); } to { transform: translate(var(--x1), var(--y1)); } }',
    '@keyframes lr-turn { to { transform: rotate(360deg); } }',
    '@media (prefers-reduced-motion: reduce) { .lr-bg i, .lr-bg svg { animation: none; } .lr-bg, .lr-bg.on { transition: none; } }'
].join('\n');
var OUTLINES = ['<rect x="20" y="20" width="60" height="60" rx="15"/>', '<path d="M50 5Q55.5 44.5 95 50 55.5 55.5 50 95 44.5 55.5 5 50 44.5 44.5 50 5Z"/>', '<path d="M12 63H88A38 38 0 0 0 12 63Z"/>', '<circle cx="50" cy="50" r="37"/>',
    '<path d="M44.5 16.5Q50 7 55.5 16.5L81.7 62Q87.2 71.5 76.2 71.5L23.8 71.5Q12.8 71.5 18.3 62Z"/>',
    '<path d="M37 18Q37 12 43 12L57 12Q63 12 63 18L63 31Q63 37 69 37L82 37Q88 37 88 43L88 57Q88 63 82 63L69 63Q63 63 63 69L63 82Q63 88 57 88L43 88Q37 88 37 82L37 69Q37 63 31 63L18 63Q12 63 12 57L12 43Q12 37 18 37L31 37Q37 37 37 31Z"/>'];
var bg = null;
function r1(v) { return Math.round(v * 10) / 10; }
function px(v) { return Math.round(v) + 'px'; }
function make() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    bg = document.createElement('div'); bg.className = 'lr-bg'; bg.setAttribute('aria-hidden', 'true');
    // (more on a big screen, fewer and smaller on a phone; each one crosses in its own direction, time and turn)
    var w = innerWidth, h = innerHeight, phone = w < 600, n = Math.max(6, Math.min(20, Math.round(w * h / 95000)));
    for (var k = 0; k < n; k++) {
        var s = Math.round((phone ? 28 : 36) + Math.random() * (phone ? 44 : 64)), across = k % 5 < 3, flip = Math.random() < 0.5;
        var from = Math.random() * 100, to = Math.max(-5, Math.min(105, from + Math.random() * 40 - 20)), t = 80 + Math.random() * 90, r = 30 + Math.random() * 50;
        var ends = across ? ['-' + px(s + 40), 'calc(100vw + 40px)'] : ['calc(100vh + 40px)', '-' + px(s + 40)];
        if (flip) ends.reverse();
        var unit = across ? 'vh' : 'vw', side0 = 'calc(' + r1(from) + unit + ' - ' + px(s / 2) + ')', side1 = 'calc(' + r1(to) + unit + ' - ' + px(s / 2) + ')';
        var i = document.createElement('i');
        i.setAttribute('style', '--s:' + px(s) + ';--x0:' + (across ? ends[0] : side0) + ';--y0:' + (across ? side0 : ends[0]) + ';--x1:' + (across ? ends[1] : side1) + ';--y1:' + (across ? side1 : ends[1]) +
            ';--xm:calc(' + r1(Math.random() * 100) + 'vw - ' + px(s / 2) + ');--ym:calc(' + r1(Math.random() * 100) + 'vh - ' + px(s / 2) + ');--t:' + r1(t) + 's;--d:-' + r1(Math.random() * t) + 's;--r:' + r1(r) + 's;--e:-' + r1(Math.random() * r) + 's;--w:' + (Math.random() < 0.5 ? 'normal' : 'reverse'));
        i.innerHTML = '<svg viewBox="0 0 100 100" focusable="false">' + OUTLINES[k % OUTLINES.length] + '</svg>';
        bg.appendChild(i);
    }
    document.body.insertBefore(bg, document.body.firstChild);
    void bg.offsetWidth; // (drawn once unseen, so the first showing fades in)
}
window.DKLearnBg = function (show) {
    if (!bg) { if (!show || !document.body) return; make(); }
    bg.classList.toggle('on', !!show);
    document.documentElement.classList.toggle('lr-bgon', !!show);
};
})();
