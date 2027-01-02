/* [2026-12-26] A Learn lesson inside Code Lab (?learn=ID). Applications and challenges open in the
   real editor (live editing, number sliders, Error Guy), videos and articles in a page of their
   own, and every one has Tips & Thanks and Questions. Pasting is off in applications.
   codelab.js calls DKLesson(id, K), K being the bits of Code Lab it needs. */
(function () {
'use strict';
var PK = 'dk-learn2';
function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }
function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function prog() { return load(PK, {}); }
function mark(id, v) { var p = prog(); p[id] = Object.assign(p[id] || {}, v); store(PK, p); }
function codeKey(id) { return PK + '-code-' + id; }

var C = window.COURSE, APPS = C.apps, CHALLENGES = C.challenges;
var ITEMS = C.units.reduce(function (all, u) { return all.concat(u.items); }, []);
// the finished program of a part (for its picture, and for someone who skipped ahead)
function reference(id) {
    var A = APPS[id];
    if (!A) return startFor(id);
    return A.solution || (A.from ? reference(A.from) : A.base);
}
// each part carries on from your own code
function startFor(id) {
    var A = APPS[id] || CHALLENGES[id]; if (!A.from) return A.base;
    return load(codeKey(A.from), null) || reference(A.from);
}

// ---- the checker: draws the program out of sight and notes every shape, with its colors ----
function checkerDoc(code, n, img) {
    var spy = '(function(){var P=p5.prototype,R={calls:[],bg:null},st={fill:[255,255,255,255],stroke:[0,0,0,255],weight:1},stack=[];' +
        'function col(p,a){try{return p.color.apply(p,a).levels.slice()}catch(e){return null}}' +
        'function wrap(k,f){var o=P[k];if(!o)return;P[k]=function(){f.call(this,[].slice.call(arguments));return o.apply(this,arguments)}}' +
        'wrap("fill",function(a){st.fill=col(this,a)});wrap("noFill",function(){st.fill=null});wrap("stroke",function(a){st.stroke=col(this,a)});wrap("noStroke",function(){st.stroke=null});' +
        'wrap("strokeWeight",function(a){st.weight=a[0]});' +
        'wrap("push",function(){stack.push({fill:st.fill,stroke:st.stroke,weight:st.weight})});wrap("pop",function(){st=stack.pop()||st});' +
        'wrap("background",function(a){R.bg=col(this,a);R.calls=[]});' +
        '["circle","ellipse","rect","square","triangle","quad","line","arc","text"].forEach(function(k){wrap(k,function(a){if(R.calls.length<400)R.calls.push({fn:k,a:a,fill:st.fill,stroke:st.stroke,weight:st.weight,i:R.calls.length})})});' +
        'var T=Date.now();(function wait(){if(!(typeof frameCount!=="undefined"&&frameCount>=1)&&Date.now()-T<4000)return setTimeout(wait,50);' +
        'var c=document.querySelector("canvas");parent.postMessage({n:' + JSON.stringify(n) + ',calls:R.calls,bg:R.bg,w:typeof width!=="undefined"?width:0,error:c?"":"No canvas: does setup call createCanvas?",img:' + (img ? 'c?c.toDataURL():""' : '""') + '},"*")})()})();';
    var head = '<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\' https://cdn.jsdelivr.net"><body style="margin:0">' +
        '<script src="https://cdn.jsdelivr.net/npm/p5@1.11.1/lib/p5.min.js"><\/script><script>window.onerror=function(m,s,l){parent.postMessage({n:' + JSON.stringify(n) + ',calls:[],error:String(m),line:l-TOP},"*")};' + spy + '<\/script>\n<script>';
    // (TOP: the lines before the learner's code, so an error says their line)
    return head.replace('TOP', String(head.split('\n').length - 1)) + code.replace(/<\/script/gi, '<\\/script') + '\n<\/script>';
}
function inspect(code, img) {
    return new Promise(function (res) {
        var f = document.createElement('iframe'), n = Math.random().toString(36).slice(2), done = false;
        f.setAttribute('sandbox', 'allow-scripts'); f.setAttribute('aria-hidden', 'true'); f.setAttribute('tabindex', '-1');
        f.style.cssText = 'position:fixed;left:0;top:0;border:0;opacity:0.01;pointer-events:none;z-index:-1;width:400px;height:400px';
        function fin(r) { if (done) return; done = true; removeEventListener('message', got); f.remove(); res(r); }
        function got(e) { if (e.source === f.contentWindow && e.data && e.data.n === n) fin(e.data); }
        addEventListener('message', got);
        f.srcdoc = checkerDoc(code, n, img); document.body.appendChild(f);
        setTimeout(function () { fin({ calls: [], error: 'It took too long to draw.' }); }, 6000);
    });
}
// the code without its comments, for the checks
function bare(c) { return c.replace(/(['"`])(?:\\.|(?!\1)[^\\\n])*\1|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, function (m, q) { return q ? m : ' '; }); }
window.DKCheck = { inspect: inspect, bare: bare, reference: reference, start: startFor };

// ---- a lesson ----
window.DKLesson = function (id, K) {
    var el = K.el, btn = K.btn;
    var at = -1; ITEMS.forEach(function (x, i) { if (x.id === id) at = i; });
    if (at < 0) return location.replace(K.base + 'learn/');
    if (window.DKLearnBg) window.DKLearnBg(true); // [2026-12-31] Learn's floating outlines behind the lesson (backdrop.js; Code Lab hides them on its other pages)
    var item = ITEMS[at], next = ITEMS[at + 1];
    document.title = item.name + ' · Learn';
    function crumbs() {
        return el('div', { 'class': 'cl-learnbar' }, [
            // [2026-12-31] Learn (the opening page) \u203A p5.js (its map) \u203A the lesson
            el('a', { 'class': 'cl-link', href: K.base + 'learn/', text: 'Learn' }), el('span', { text: '\u203A' }), el('a', { 'class': 'cl-link', href: K.base + 'learn/#p5js', text: 'p5.js' }),
            el('span', { text: '\u203A' }), el('span', { text: item.name })
        ]);
    }
    // the big button on to the next part (back to the map after the last one)
    function onward() {
        var kind = { video: 'video', article: 'article', apply: 'activity', challenge: 'challenge', final: 'challenge' };
        return el('div', { 'class': 'cl-next' }, [btn(next ? 'Next ' + kind[next.type] + ': ' + next.name + ' \u2192' : 'Back to the map \u2192', 'go', function () { if (next) K.go('?learn=' + next.id); else location.href = K.base + 'learn/#p5js'; })]);
    }
    function talk(box) {
        var tab = 'talk';
        function draw() {
            box.innerHTML = '';
            box.appendChild(el('div', { 'class': 'cl-tabs cl-ptabs', role: 'tablist' }, [['talk', 'Tips & Thanks and Questions'], ['docs', 'Documentation']].map(function (t) {
                return el('button', { type: 'button', role: 'tab', 'aria-selected': String(tab === t[0]), 'class': 'cl-tab' + (tab === t[0] ? ' on' : ''), text: t[1], onclick: function () { tab = t[0]; draw(); } });
            })));
            var pane = el('div', { 'class': 'cl-pane' });
            box.appendChild(pane);
            if (tab === 'docs') return K.docs(pane, 'p5');
            var sec = el('section', { 'class': 'cl-sec' }); pane.appendChild(sec);
            K.comments(sec, { id: 'learn-' + item.id });
        }
        draw();
    }

    // ---- [2026-12-31] a video plays, and is recorded, in the editor itself (studio.js) ----
    if (item.type === 'video') {
        var record = new URLSearchParams(location.search).get('record') === '1';
        var headV = el('div', {}, [crumbs(), el('h1', { 'class': 'cl-title', text: (record ? 'Record: ' : '') + item.name })]);
        var underV = el('div'), talkBox = el('div'); underV.appendChild(talkBox); talk(talkBox);
        if (record) return window.DKStudio(K, item, headV, underV, null);
        underV.insertBefore(onward(), talkBox);
        K.root.innerHTML = '<p class="cl-wait">Loading the video\u2026</p>';
        var still = function () { return new URLSearchParams(location.search).get('learn') === id; };
        var blankV = function () {
            K.root.innerHTML = ''; K.root.appendChild(headV);
            K.root.appendChild(el('div', { 'class': 'cl-learnblank' }, [el('b', { text: 'No video yet.' }), el('a', { 'class': 'cl-link', href: K.base + '?learn=' + item.id + '&record=1', text: 'Record this video (for makers)' })]));
            K.root.appendChild(underV);
        };
        fetch(K.base + 'learn/lessons/' + item.id + '.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (L) {
            if (!still()) return;
            var maker = { intro: 'Nicolas', circles: 'Digitsofpi', shapes: 'Digitsofpi', color: 'Digitsofpi' }[item.id]; // (who made the video)
            if (maker) headV.appendChild(el('div', { 'class': 'cl-by' }, [el('span', { text: 'Created by' }), el('a', { 'class': 'cl-name', href: K.base.replace(/codelab\/$/, '') + 'profile/' + maker, 'data-who': maker, text: maker })]));
            if (L && L.v === 'file' && /^[\w-]+\.mp4$/.test(L.src)) { mark(item.id, { done: true }); return window.DKStudio.file(K, item, headV, underV, L.src); }
            if (!L || L.v !== 2 || typeof L.start !== 'string' || !Array.isArray(L.segments) || !L.segments.every(function (g) { return g && g.dur >= 0 && Array.isArray(g.events) && (!g.audio || /^data:audio\//.test(g.audio)); })) return blankV();
            headV.appendChild(el('a', { 'class': 'cl-link', href: K.base + '?learn=' + item.id + '&record=1', text: 'Record this video again (for makers)' }));
            mark(item.id, { done: true });
            window.DKStudio(K, item, headV, underV, L);
        });
        return;
    }

    // ---- articles ----
    if (item.type === 'article') {
        K.root.innerHTML = '';
        K.root.appendChild(crumbs());
        K.root.appendChild(el('h1', { 'class': 'cl-h1', text: item.name }));
        var body = el('div', { 'class': 'cl-learnbody' }), below = el('div', { 'class': 'cl-below' });
        K.root.appendChild(body); K.root.appendChild(onward()); K.root.appendChild(below);
        var blank = function (words) {
            body.appendChild(el('div', { 'class': 'cl-learnblank' }, [el('b', { text: words })]));
        };
        fetch(K.base + 'learn/articles/' + item.id + '.txt').then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; }).then(function (t) {
            if (!body.isConnected) return;
            if (!t.trim()) return blank('Not written yet.');
            // (a blank line between paragraphs, four spaces before code; [2027-01-02] a line [picture: NAME.png | what it shows]
            // is a picture from the articles folder: only a file name, so nothing loads from other sites)
            t.replace(/\r/g, '').split(/\n{2,}/).forEach(function (part) {
                var pic = /^\[picture:\s*([\w.-]+\.(?:png|jpe?g|gif|webp|svg))\s*(?:\|\s*([^\]]*?))?\s*\]$/i.exec(part.trim());
                if (pic) {
                    var img = el('img', { src: K.base + 'learn/articles/' + pic[1], alt: pic[2] || '', loading: 'lazy' });
                    img.onerror = function () { img.replaceWith(el('p', { 'class': 'cl-note', text: 'Picture not found: articles/' + pic[1] })); };
                    body.appendChild(el('figure', { 'class': 'cl-articlepic' }, [img, pic[2] ? el('figcaption', { text: pic[2] }) : null]));
                } else body.appendChild(/^    /.test(part) ? el('pre', { text: part.replace(/^    /gm, '') }) : el('p', { text: part }));
            });
            mark(item.id, { done: true });
        });
        talk(below);
        return;
    }

    // ---- applications and challenges, in the editor ----
    var challenge = item.type === 'challenge', A = challenge ? CHALLENGES[id] : APPS[id], saved = prog()[id] || {};
    var step = challenge ? 0 : Math.min(saved.step || 0, A.steps.length - 1), finished = !!saved.done;
    var passed = false, touched = false, checkN = 0, code = load(codeKey(id), null) || startFor(id), api = null;
    var ticks = load(PK + '-ticks', {}), mine = ticks[id] || (ticks[id] = {});
    var top = el('div', { 'class': 'cl-coach' }), title = el('h1', { 'class': 'cl-title' }), task = el('p', { 'class': 'task' }), hint = el('p');
    var face = el('div', { 'class': 'cl-guy-face' }); face.innerHTML = K.guyFace;
    var coachBox = el('div', { 'class': 'cl-guy cl-coachguy', role: 'status' }, [face, el('div', { 'class': 'cl-guy-say' }, [el('b', { text: 'Error Guy' }), task, hint])]);
    var list = el('div'), pic = el('img', { 'class': 'cl-learnpic', alt: 'What it could look like' }), guyHost = el('div');
    var words = el('div', { 'class': 'cl-coachwords' }, [title, coachBox, guyHost, list]);
    top.appendChild(crumbs()); top.appendChild(el('div', { 'class': 'cl-coachrow' }, [words, A.pic ? pic : null]));
    function allTicked() { var boxes = list.querySelectorAll('input'); return boxes.length > 0 && [].every.call(boxes, function (b) { return b.checked; }); }
    function show() {
        list.innerHTML = '';
        if (finished) list.appendChild(onward());
        if (challenge) {
            title.textContent = 'Challenge: ' + item.name;
            task.textContent = A.say;
            hint.textContent = finished ? 'You did it! Press Spin off to put it on your profile.' : 'Tick each one when you\u2019re happy with it. Nobody grades this.';
            A.groups.forEach(function (g) {
                if (g[0]) list.appendChild(el('h3', { text: g[0] }));
                list.appendChild(el('ul', { 'class': 'cl-checks' }, g[1].map(function (w) {
                    var box = el('input', { type: 'checkbox' }); box.checked = !!mine[w];
                    box.onchange = function () { mine[w] = box.checked; store(PK + '-ticks', ticks); if (!box.checked) { finished = false; mark(id, { done: false }); show(); } api.redraw(); };
                    return el('li', {}, [el('label', {}, [box, w])]);
                })));
            });
            list.appendChild(el('p', { 'class': 'cl-note', text: 'Ideas: ' + A.ideas }));
            return;
        }
        var s = A.steps[step];
        title.textContent = finished ? 'You did it!' : 'Step ' + (step + 1) + ' of ' + A.steps.length + ': ' + s.name;
        task.textContent = finished ? 'Nice work!' : s.text;
        hint.textContent = finished ? 'Your code carries on into the next part.' : '';
        coachBox.classList.toggle('good', finished);
        if (A.pic) inspect(reference(id), true).then(function (r) { if (r.img) pic.src = r.img; });
    }
    // a mistake the program makes, in his words
    function oops(r) {
        var m = String(r.error), line = r.line > 0 ? 'Line ' + r.line + ': ' : '', name = /(\S+) is not defined/.exec(m);
        return line + (name ? '\u201C' + name[1] + '\u201D isn\u2019t defined. Is it spelled right?' : m.replace(/^Uncaught /, ''));
    }
    function judge(src) {
        if (challenge || finished) return;
        var n = ++checkN;
        inspect(src).then(function (r) {
            if (n !== checkN || !top.isConnected || finished) return;
            var missing = -1, said = true, plain = bare(src);
            for (var i = 0; i <= step && missing < 0; i++) { said = r.error ? oops(r) : A.steps[i].ok(r, plain); if (said !== true) missing = i; }
            passed = missing < 0;
            hint.textContent = passed ? 'That\u2019s it! Press ' + (step === A.steps.length - 1 ? 'Finish' : 'Next step') + '.' : !touched && !r.error ? '' : (missing < step && !r.error ? 'Wait, something from before changed. ' : '') + said;
            coachBox.classList.toggle('good', passed);
            api.redraw();
        });
    }
    function advance() {
        passed = false; touched = false;
        if (step === A.steps.length - 1) { finished = true; mark(id, { done: true, step: step }); store(codeKey(id), code); }
        else { step++; mark(id, { step: step }); }
        show(); api.redraw(); judge(code);
    }
    show();

    K.bench(null, 'p5', {
        files: { js: code }, title: item.name, description: 'Made in Code Lab Learn.',
        lesson: {
            head: top,
            guyHost: guyHost,
            // Error Guy says a mistake in the code first; with none, the lesson's words
            wrap: function (guy) {
                return {
                    show: function (problems) { coachBox.hidden = true; guy.show(problems); },
                    hide: function () { guy.hide(); coachBox.hidden = false; },
                    shown: guy.shown
                };
            },
            changed: function (src) { code = src; store(codeKey(id), src); touched = true; if (!challenge && !finished) { passed = false; checkN++; api.redraw(); } },
            checked: function (src) { judge(src); },
            // (no pasting into an application: it is for typing yourself)
            editor: function (editor, box) {
                if (challenge) return;
                editor.setOption('dragEnabled', false);
                ['paste', 'drop'].forEach(function (name) {
                    box.addEventListener(name, function (e) { e.preventDefault(); e.stopPropagation(); K.toast('No pasting in activities: type it yourself!', true); }, true);
                });
            },
            actions: function (bar, B) {
                api = B;
                bar.appendChild(btn('Restart', 'restart', B.run, 'restart'));
                if (challenge) {
                    if (finished) bar.appendChild(btn('Spin off', 'go', B.spin, 'fork'));
                    else {
                        var done = btn('I\u2019m done', 'go', function () { finished = true; mark(id, { done: true }); store(codeKey(id), code); show(); B.redraw(); }, 'check');
                        done.disabled = !allTicked();
                        bar.appendChild(done);
                    }
                } else if (!finished) {
                    var nx = btn(step === A.steps.length - 1 ? 'Finish' : 'Next step', 'go', advance);
                    nx.disabled = !passed;
                    bar.appendChild(nx);
                    bar.appendChild(btn('Skip step', '', advance));
                }
                bar.appendChild(btn('Start over', '', function () {
                    if (!confirm('Start this one over? Your code here goes back to how it began.')) return;
                    try { localStorage.removeItem(codeKey(id)); } catch (e) {}
                    var p = prog(); delete p[id]; store(PK, p);
                    K.go('?learn=' + id);
                }));
            },
            below: talk
        }
    });
    judge(code);
};
})();
