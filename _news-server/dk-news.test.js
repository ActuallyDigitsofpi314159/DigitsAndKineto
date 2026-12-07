// Run: node --test _news-server/
'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const vm = require('vm');
const news = require('./dk-news.js');

const ROOT = path.join(__dirname, '..');

function postsSource(posts) {
    return 'window.DK_UPDATES = ' + JSON.stringify(posts) + ';';
}

function fakeApi() {
    const calls = [];
    let nextId = 100;
    return {
        calls,
        groupId: async name => (name.toLowerCase() === 'team' ? 2 : 1),
        senderId: async () => 7,
        subscribe: async (email, group) => { calls.push(['subscribe', email, group]); return 'confirm'; },
        createCampaign: async c => { calls.push(['create', c.subject, c.groupId]); c.id = nextId++; calls.push(['html', c.html]); return c.id; },
        sendAll: async (id, group) => { calls.push(['send', id, group]); },
        campaign: async () => ({ status: 'draft' })
    };
}

function setup(posts, opts = {}) {
    let source = postsSource(posts);
    let clock = opts.now || Date.parse('2026-12-01T18:00:00Z');
    const api = opts.api || fakeApi();
    const cfg = Object.assign({}, news.DEFAULTS, { dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'dk-news-')), account: 'x.ipzmarketing.com' });
    const fetchFn = async url => {
        if (url.includes('updates/posts.js')) return new Response(source);
        if (url.includes('games/dash-parkour/game.js')) {
            return new Response("DKGames.register({ title: 'DASH Parkour', color: 'rgb(235, 0, 0)', cover: 'cover.jpg' });");
        }
        return new Response('', { status: 404 });
    };
    const service = new news.News(cfg, { fetch: fetchFn, api, now: () => clock });
    return {
        service, api, cfg,
        setPosts: p => { source = postsSource(p); },
        tick: ms => { clock += ms; },
        reload: () => new news.News(cfg, { fetch: fetchFn, api, now: () => clock })
    };
}

const OLD = { title: 'Welcome to the new DK website!', date: '2026-11-09', description: 'Hi' };
const NEW = { title: 'Funny Physics 3D is out!', date: '2026-12-01', description: 'First.\n\nSecond.', games: ['dash-parkour'], image: 'images/ffp.png' };

test('post ids match the Updates page, including duplicates', () => {
    const src = fs.readFileSync(path.join(ROOT, 'assets/updates.js'), 'utf8');
    const pageSlugify = vm.runInNewContext('(' + /function slugify\(s\) \{[\s\S]*?\n    \}/.exec(src)[0] + ')');
    for (const title of ['DASH Parkour: Mega Multiplayer', "We're back!!", '', '  Ünïcode & stuff ']) {
        assert.equal(news.slugify(title), pageSlugify(title));
    }
    const posts = news.readPosts(postsSource([{ title: 'Same', date: '2026-01-01' }, { title: 'Same', date: '2026-02-01' }]));
    assert.deepEqual(posts.map(p => p.id), ['same', 'same-2']);
});

test('the real posts.js parses', () => {
    const posts = news.readPosts(fs.readFileSync(path.join(ROOT, 'updates/posts.js'), 'utf8'));
    assert.ok(posts.length >= 2);
    assert.ok(posts.every(p => p.id && p.title)); // (the newest changes with every post)
});

test('the first check only remembers existing posts', async () => {
    const t = setup([OLD]);
    assert.deepEqual(await t.service.check(), []);
    assert.equal(t.api.calls.length, 0);
});

test('a new post is previewed to the team, then sent 30 minutes later, once', async () => {
    const t = setup([OLD]);
    await t.service.check();
    t.setPosts([NEW, OLD]);
    assert.deepEqual(await t.service.check(), ['funny-physics-3d-is-out']);
    assert.deepEqual(t.api.calls.filter(c => c[0] !== 'html'), [['create', '[Preview] Funny Physics 3D is out!', 2], ['send', 100, 2]]);
    const previewHtml = t.api.calls.find(c => c[0] === 'html')[1];
    assert.match(previewHtml, /Cancel this email/);
    assert.match(previewHtml, /\/cancel\?post=funny-physics-3d-is-out&amp;key=[0-9a-f]{36}/);

    await t.service.process();
    assert.equal(t.api.calls.filter(c => c[0] === 'send').length, 1, 'nothing before 30 minutes');
    t.tick(30 * 60000);
    await t.service.process();
    await t.service.process();
    await t.service.check();
    const sends = t.api.calls.filter(c => c[0] === 'send');
    assert.deepEqual(sends, [['send', 100, 2], ['send', 101, 1]]);
    const html = t.api.calls.filter(c => c[0] === 'html')[1][1];
    assert.doesNotMatch(html, /Cancel this email/);
    assert.match(html, /\{\{ unsubscribe_url_click \}\}/);
    assert.doesNotMatch(html, /<img|ffp\.png/); // plain: no pictures
    assert.doesNotMatch(html, /background:#(?!ffffff)/);
    assert.match(html, /Play DASH Parkour/);
    assert.match(html, /<p[^>]*>First.<\/p><p[^>]*>Second.<\/p>/);
    assert.match(html, /updates\/#funny-physics-3d-is-out/);
});

test('cancel links stop the send; wrong keys do not', async () => {
    const t = setup([OLD]);
    await t.service.check();
    t.setPosts([NEW, OLD]);
    await t.service.check();
    const job = t.service.state.jobs['funny-physics-3d-is-out'];
    assert.equal(t.service.cancel(job.id, 'nope'), 'bad-key');
    assert.equal(t.service.cancel(job.id, job.key), 'cancelled');
    t.tick(31 * 60000);
    await t.service.process();
    assert.equal(t.api.calls.filter(c => c[0] === 'send').length, 1, 'only the preview');
});

test('email: false and old posts are never emailed', async () => {
    const t = setup([OLD]);
    await t.service.check();
    t.setPosts([Object.assign({}, NEW, { email: false }), { title: 'Late', date: '2026-11-20', description: 'x' }, OLD]);
    await t.service.check();
    assert.deepEqual(Object.values(t.service.state.jobs).map(j => [j.id, j.status]).sort(),
        [['funny-physics-3d-is-out', 'skipped'], ['late', 'skipped']]);
    assert.equal(t.api.calls.length, 0);
});

test('editing the post during the wait sends the newest version', async () => {
    const t = setup([OLD]);
    await t.service.check();
    t.setPosts([NEW, OLD]);
    await t.service.check();
    t.setPosts([Object.assign({}, NEW, { description: 'Fixed typo.' }), OLD]);
    t.tick(30 * 60000);
    await t.service.process();
    assert.match(t.api.calls.filter(c => c[0] === 'html').pop()[1], /Fixed typo\./);
});

test('a send interrupted after the campaign was made finishes after a restart, once', async () => {
    const api = fakeApi();
    let failSend = true;
    const realSend = api.sendAll;
    api.sendAll = async (id, group) => {
        if (group === 1 && failSend) throw new Error('power cut');
        return realSend(id, group);
    };
    const t = setup([OLD], { api });
    await t.service.check();
    t.setPosts([NEW, OLD]);
    await t.service.check();
    t.tick(30 * 60000);
    await t.service.process();
    assert.equal(t.service.state.jobs['funny-physics-3d-is-out'].status, 'sending');
    failSend = false;
    const restarted = t.reload();
    await restarted.process();
    assert.equal(restarted.state.jobs['funny-physics-3d-is-out'].status, 'sent');
    assert.equal(api.calls.filter(c => c[0] === 'create').length, 2, 'preview + one campaign, not a second one');
    assert.deepEqual(api.calls.filter(c => c[0] === 'send').pop(), ['send', 101, 1]);
});

test('the subscribe endpoint checks origin, age, email and limits', async () => {
    const t = setup([OLD]);
    const server = http.createServer(news.publicHandler(t.service)).listen(0, '127.0.0.1');
    await new Promise(r => server.once('listening', r));
    const base = 'http://127.0.0.1:' + server.address().port;
    const post = (body, origin = 'https://digitsandkineto.com') => fetch(base + '/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body)
    });
    try {
        assert.equal((await post({ email: 'a@b.co', age: true }, 'https://evil.example')).status, 403);
        assert.equal((await post({ email: 'a@b.co' })).status, 400);
        assert.equal((await post({ email: 'not an email', age: true })).status, 400);
        const ok = await post({ email: ' Fan@Example.com ', age: true });
        assert.equal(ok.status, 200);
        assert.equal(ok.headers.get('access-control-allow-origin'), 'https://digitsandkineto.com');
        assert.deepEqual(await ok.json(), { ok: true, result: 'confirm' });
        assert.deepEqual(t.api.calls.at(-1), ['subscribe', 'fan@example.com', 1]);
        const alt = await fetch(base + '/subscribe', { method: 'OPTIONS', headers: { Origin: 'https://alt.digitsandkineto.com' } });
        assert.equal(alt.headers.get('access-control-allow-origin'), 'https://alt.digitsandkineto.com', 'the alt copy of the site');
        const bot = await post({ email: 'bot@example.com', age: true, website: 'spam' });
        assert.equal(bot.status, 200);
        assert.equal(t.api.calls.filter(c => c[0] === 'subscribe').length, 1, 'honeypot never reaches Mailrelay');
        await post({ email: 'c@example.com', age: true });
        await post({ email: 'd@example.com', age: true });
        assert.equal((await post({ email: 'e@example.com', age: true })).status, 429, '5 per hour per network');
        assert.equal((await fetch(base + '/health')).status, 200);
    } finally {
        server.close();
    }
});

test('Mailrelay client sends double opt-in signups and campaigns as documented', async () => {
    const seen = [];
    const fake = async (url, init) => {
        seen.push([init.method, url.replace('https://x.ipzmarketing.com/api/v1', ''), init.body && JSON.parse(init.body), init.headers['X-AUTH-TOKEN']]);
        if (url.includes('/subscribers/sync')) return new Response(JSON.stringify({ id: 55, status: 'inactive' }), { status: 201 });
        if (url.includes('/groups')) return new Response(JSON.stringify([{ id: 9, name: 'Website Updates' }]));
        if (url.includes('/campaigns') && !url.includes('send_all')) return new Response(JSON.stringify({ id: 31 }), { status: 201 });
        return new Response(null, { status: 204 });
    };
    const api = news.mailrelay({ account: 'x.ipzmarketing.com', apiKey: 'KEY' }, fake);
    assert.equal(await api.groupId('website updates'), 9);
    assert.equal(await api.subscribe('fan@example.com', 9), 'confirm');
    await api.sendAll(await api.createCampaign({ subject: 'S', html: '<p>h</p>', senderId: 7, groupId: 9 }), 9);
    assert.deepEqual(seen.map(s => [s[0], s[1].split('?')[0], s[2]]), [
        ['GET', '/groups', undefined],
        ['POST', '/subscribers/sync', { email: 'fan@example.com', status: 'inactive', group_ids: [9], restore_if_deleted: true }],
        ['POST', '/subscribers/55/resend_confirmation_email', undefined],
        ['POST', '/campaigns', { subject: 'S', html: '<p>h</p>', sender_id: 7, target: 'groups', group_ids: [9] }],
        ['POST', '/campaigns/31/send_all', { target: 'groups', group_ids: [9] }]
    ]);
    assert.ok(seen.every(s => s[3] === 'KEY'));
    assert.throws(() => news.mailrelay({ account: '' }), /account address is not set/);
});

test('an upcoming game says "See" until its release day, then "Play"', () => {
    const src = (extra) => "DKGames.register({ title: 'Funny Physics 3D', color: '#2c8aff', cover: 'cover.jpg'" + extra + ' });';
    const game = (extra) => news.readGame(src(extra), 'funny-physics-3d', 'https://digitsandkineto.com');
    assert.equal(game('').soon, false);
    assert.equal(game(", status: 'upcoming', release: '2099-01-01', play: 'x/'").soon, true);
    assert.equal(game(", status: 'upcoming', release: '2020-01-01', play: 'x/'").soon, false);
    assert.equal(game(", status: 'upcoming', release: '2020-01-01'").soon, true); // (no play link yet)
    assert.equal(game(", status: 'upcoming', release: '2020-01', play: 'x/'").soon, true); // (a month never unlocks)
    const html = news.buildEmail({ title: 'Soon', date: '2026-12-01', description: 'Hi', games: ['fp'] },
        { fp: game(", status: 'upcoming', release: '2099-01-01'") }, news.DEFAULTS);
    assert.match(typeof html === 'string' ? html : JSON.stringify(html), /See Funny Physics 3D/);
});

test('the website registry: upcoming games, release days and the old placeholders', () => {
    const src = fs.readFileSync(path.join(ROOT, 'assets/game-registry.js'), 'utf8');
    const win = { location: { href: 'https://digitsandkineto.com/', search: '' }, localStorage: null };
    const ctx = { window: win, document: { currentScript: null }, URL, Promise, console };
    vm.runInNewContext(src, ctx);
    const R = win.DKGames;
    const now = new Date(2026, 11, 1, 12, 0);
    // placeholders read exactly as before
    assert.equal(R.comingText('2026-12-20', now), 'Coming Dec 20');
    assert.equal(R.comingText('2026-12', now), 'Coming December');
    assert.equal(R.comingText('this winter', now), 'Coming this winter');
    assert.equal(R.comingText('', now), 'Coming soon');
    assert.equal(R.comingText('2026-11-20', now), 'Coming soon');
    assert.equal(R.comingText('2026-12-20T18:00', now), 'Coming Dec 20');
    // unlocks at the start of the day, or at the given time
    const g = (release, play) => ({ status: 'upcoming', release, play });
    assert.equal(R.isUpcoming(g('2026-12-20', 'p/'), new Date(2026, 11, 19, 23, 59)), true);
    assert.equal(R.isUpcoming(g('2026-12-20', 'p/'), new Date(2026, 11, 20, 0, 0)), false);
    assert.equal(R.isUpcoming(g('2026-12-20T18:00', 'p/'), new Date(2026, 11, 20, 17, 59)), true);
    assert.equal(R.isUpcoming(g('2026-12-20T18:00', 'p/'), new Date(2026, 11, 20, 18, 0)), false);
    assert.equal(R.isUpcoming(g('2026-12-20', ''), new Date(2027, 0, 1)), true);
    assert.equal(R.isUpcoming(g('2026-12', 'p/'), new Date(2027, 0, 1)), true);
    assert.equal(R.isUpcoming({ status: '', play: 'p/' }, now), false);
    win.location.search = '?preview=released';
    assert.equal(R.isUpcoming(g('2099-01-01', 'p/'), now), false);
});

test('a post with publishAt is left out until then', () => {
    const src = "window.DK_UPDATES = [{ title: 'Later', date: '2026-12-07', publishAt: '2026-12-07T07:00:00-06:00' }, { title: 'Now', date: '2026-12-01' }];";
    assert.deepEqual(news.readPosts(src, Date.parse('2026-12-07T06:59:00-06:00')).map(p => p.id), ['now']);
    assert.deepEqual(news.readPosts(src, Date.parse('2026-12-07T07:00:00-06:00')).map(p => p.id), ['later', 'now']);
});
