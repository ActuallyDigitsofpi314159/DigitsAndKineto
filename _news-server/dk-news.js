#!/usr/bin/env node
/* ==========================================================================
   DK NEWS — email updates for digitsandkineto.com, through Mailrelay.

   Runs on the Pi (see README.md in this folder). It does two jobs:
     1. Subscribing: the Updates page posts an email address here; it is added
        to the "Website Updates" group in Mailrelay as unconfirmed, and
        Mailrelay emails the confirmation link (double opt-in).
     2. New posts: every 10 minutes it reads updates/posts.js from GitHub.
        A new post is previewed to the "Team" group with a Cancel link, then
        sent to "Website Updates" 30 minutes later. Posts with `email: false`
        are never sent, and no post is ever sent twice.

   Mailrelay keeps the subscriber list and handles confirmations and
   unsubscribes; this service stores no email addresses.

   Commands (run on the Pi):  sudo dk-news status | check | preview [post] |
                              cancel <post> | pause | resume | test
   ========================================================================== */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

// ---------------------------------------------------------------- settings --

const DEFAULTS = {
    account: '',                                   // e.g. digitsandkineto.ipzmarketing.com
    subscriberGroup: 'Website Updates',            // matched without caring about capitals
    teamGroup: 'Team',                             // gets previews with a Cancel link
    senderEmail: 'news@digitsandkineto.com',
    replyTo: 'hello@digitsandkineto.com',
    site: 'https://digitsandkineto.com',
    publicUrl: 'https://news.digitsandkineto.com', // where this service is reachable
    repoRaw: 'https://raw.githubusercontent.com/ActuallyDigitsofpi314159/DigitsAndKineto/main/',
    port: 8790,                                    // public (through the tunnel)
    adminPort: 8791,                               // 127.0.0.1 only: the dk-news command
    holdMinutes: 30,
    checkMinutes: 10,
    maxPostAgeDays: 3,
    dataDir: process.env.STATE_DIRECTORY || '/var/lib/dk-news',
    // alt.digitsandkineto.com is the Cloudflare Pages copy of the site.
    allowedOrigins: ['https://digitsandkineto.com', 'https://www.digitsandkineto.com', 'https://alt.digitsandkineto.com']
};

function loadConfig() {
    const file = process.env.DK_NEWS_CONFIG || '/etc/dk-news/config.json';
    let saved = {};
    try { saved = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { /* defaults only */ }
    const cfg = Object.assign({}, DEFAULTS, saved);
    cfg.apiKey = process.env.MAILRELAY_API_KEY || '';
    cfg.adminToken = process.env.DK_NEWS_ADMIN_TOKEN || '';
    return cfg;
}

function log(...parts) {
    console.log(new Date().toISOString(), ...parts);
}

// ---------------------------------------------------------------- Mailrelay --

function mailrelay(cfg, fetchFn = fetch) {
    if (!/^[a-z0-9.-]+$/i.test(cfg.account || '')) {
        throw new Error('The Mailrelay account address is not set (e.g. yourname.ipzmarketing.com).');
    }
    const base = 'https://' + cfg.account + '/api/v1';

    async function call(method, route, body, attempt = 0) {
        const response = await fetchFn(base + route, {
            method,
            headers: { 'X-AUTH-TOKEN': cfg.apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
            body: body === undefined ? undefined : JSON.stringify(body),
            signal: AbortSignal.timeout(30000)
        });
        if (response.status === 429 && attempt < 3) {
            const wait = Math.min(60, Number(response.headers.get('Retry-After')) || 5);
            await new Promise(resolve => setTimeout(resolve, wait * 1000));
            return call(method, route, body, attempt + 1);
        }
        const text = await response.text();
        if (!response.ok) {
            throw new Error(`Mailrelay ${method} ${route.split('?')[0]} failed (${response.status}): ${text.slice(0, 300)}`);
        }
        return text ? JSON.parse(text) : null;
    }

    async function all(route) {
        return call('GET', route + (route.includes('?') ? '&' : '?') + 'per_page=1000');
    }

    const api = {
        call,
        ping: () => call('GET', '/ping'),
        async groupId(name) {
            const wanted = String(name).trim().toLowerCase();
            const groups = await all('/groups');
            const found = (groups || []).find(g => String(g.name).trim().toLowerCase() === wanted);
            if (!found) {
                const names = (groups || []).map(g => g.name).join(', ') || 'none';
                throw new Error(`Mailrelay has no group called "${name}" (groups: ${names}).`);
            }
            return found.id;
        },
        async senderId(email) {
            const senders = await all('/senders?q[email_eq]=' + encodeURIComponent(email));
            const found = (senders || []).find(s => String(s.email).toLowerCase() === email.toLowerCase());
            if (!found) throw new Error(`Mailrelay has no sender ${email}. Add it under Settings > Senders.`);
            if (found.confirmed === false) throw new Error(`The sender ${email} is not confirmed in Mailrelay yet.`);
            return found.id;
        },
        // Double opt-in: add as inactive, then Mailrelay sends the confirmation email.
        async subscribe(email, groupId) {
            const subscriber = await call('POST', '/subscribers/sync', {
                email, status: 'inactive', group_ids: [groupId], restore_if_deleted: true
            });
            if (subscriber && subscriber.status === 'active') return 'already';
            await call('POST', '/subscribers/' + subscriber.id + '/resend_confirmation_email');
            return 'confirm';
        },
        async createCampaign({ subject, html, senderId, groupId, previewText, replyTo }) {
            const campaign = await call('POST', '/campaigns', {
                subject, html, sender_id: senderId, target: 'groups', group_ids: [groupId],
                preview_text: previewText || undefined, reply_to: replyTo || undefined
            });
            return campaign.id;
        },
        sendAll: (id, groupId) => call('POST', '/campaigns/' + id + '/send_all', { target: 'groups', group_ids: [groupId] }),
        campaign: id => call('GET', '/campaigns/' + id)
    };
    return api;
}

// -------------------------------------------------------------------- posts --

// Same ids as the Updates page (assets/updates.js), so links match its #anchors.
function slugify(s) {
    return String(s || 'post').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'post';
}

// posts.js is our own file: run it in an empty context to read window.DK_UPDATES.
// A post with publishAt (e.g. '2026-12-07T07:00:00-06:00') is left out until then, as on
// the website: it's found (and emailed) once that time has come.
function readPosts(source, now = Date.now()) {
    const context = { window: {} };
    vm.runInNewContext(source, context, { timeout: 1000 });
    const list = context.window.DK_UPDATES;
    if (!Array.isArray(list)) throw new Error('posts.js did not set window.DK_UPDATES.');
    const posts = JSON.parse(JSON.stringify(list)).filter(p => !p.publishAt || !(Date.parse(p.publishAt) > now));
    posts.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    const used = {};
    posts.forEach((post, i) => {
        let id = slugify(post.title);
        while (used[id]) id += '-' + (i + 1);
        used[id] = true;
        post.id = id;
    });
    return posts;
}

function readGame(source, slug, site) {
    let meta = null;
    vm.runInNewContext(source, { DKGames: { register: m => { meta = m; } } }, { timeout: 1000 });
    if (!meta) return null;
    const base = site + '/games/' + encodeURIComponent(slug) + '/';
    return {
        title: meta.title || slug,
        color: meta.color || '#fd3a40',
        cover: meta.cover ? new URL(meta.cover, base).href : '',
        page: base,
        // An upcoming game (status: 'upcoming') before its release day: "See" instead of "Play"
        soon: meta.status === 'upcoming' && !(meta.play && releaseStarted(meta.release))
    };
}

// The same rule as assets/game-registry.js: a release day ('YYYY-MM-DD', with an
// optional 'THH:MM') that has started. A month or text release never has.
function releaseStarted(release, now = new Date()) {
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{1,2}):(\d{2}))?$/.exec(String(release || '').trim());
    return !!m && now >= new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 0, m[5] ? +m[5] : 0);
}

function postAgeDays(post, now = new Date()) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(post.date || '').trim());
    if (!m) return 0;
    const day = new Date(+m[1], +m[2] - 1, +m[3]);
    return (now - day) / 86400000;
}

// -------------------------------------------------------------------- email --

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];

function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function safeUrl(url, base) {
    try {
        const u = new URL(String(url || ''), base);
        return /^https?:$/.test(u.protocol) ? u.href : '';
    } catch (e) { return ''; }
}

function longDate(str) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(str || '').trim());
    return m ? MONTHS[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : '';
}

function textColorOn(color) {
    // White text unless the button color is light.
    const m = /rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(color) ||
        (/^#([0-9a-f]{6})$/i.test(color) ? [0, parseInt(color.slice(1, 3), 16), parseInt(color.slice(3, 5), 16), parseInt(color.slice(5, 7), 16)] : null);
    if (!m) return '#ffffff';
    const lum = 0.299 * m[1] + 0.587 * m[2] + 0.114 * m[3];
    return lum > 170 ? '#14101f' : '#ffffff';
}

// Builds the email from a post. `games` maps folder name -> readGame() result.
function buildEmail(post, games, cfg, preview) {
    const updates = cfg.site + '/updates/';
    const postUrl = updates + '#' + post.id;
    const image = post.image ? safeUrl(post.image, updates) : '';
    const paragraphs = String(post.description || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    const plainText = paragraphs.join(' ').replace(/\s+/g, ' ');
    const font = "font-family:'Segoe UI',Helvetica,Arial,sans-serif;";

    let html = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
        '<title>' + esc(post.title) + '</title></head>' +
        '<body style="margin:0;padding:0;background:#eef0f6;">' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef0f6;"><tr><td align="center" style="padding:24px 12px;">' +
        '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;">';

    if (preview) {
        html += '<tr><td style="background:#fff4d6;padding:14px 24px;' + font + 'font-size:14px;color:#4a3800;">' +
            '<strong>Preview for the team.</strong> This goes to all subscribers at ' + esc(preview.sendAt) + '. ' +
            '<a href="' + esc(preview.cancelUrl) + '" style="color:#b3261e;font-weight:700;">Cancel this email</a></td></tr>';
    }
    html += '<tr><td style="background:#0b0d16;padding:16px 24px;' + font + 'font-size:15px;font-weight:700;letter-spacing:1px;color:#ffffff;">' +
        'DK <span style="color:#fd3a40;">Digital</span> &middot; Updates</td></tr>';
    if (image) {
        html += '<tr><td><a href="' + esc(postUrl) + '"><img src="' + esc(image) + '" width="600" alt="" style="display:block;width:100%;height:auto;border:0;"></a></td></tr>';
    }
    html += '<tr><td style="padding:24px 24px 8px;' + font + 'color:#16181f;">';
    if (post.date) html += '<div style="font-size:13px;color:#6a7084;margin-bottom:6px;">' + esc(longDate(post.date)) + '</div>';
    html += '<h1 style="margin:0 0 14px;font-size:24px;line-height:1.25;color:#16181f;">' + esc(post.title) + '</h1>';
    paragraphs.forEach(p => {
        html += '<p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:#2b2f3a;">' + esc(p).replace(/\n/g, '<br>') + '</p>';
    });
    html += '</td></tr>';

    const gameList = (Array.isArray(post.games) ? post.games : []).map(slug => games[slug]).filter(Boolean);
    gameList.forEach(game => {
        html += '<tr><td style="padding:4px 24px 12px;">' +
            '<table role="presentation" cellpadding="0" cellspacing="0"><tr>' +
            (game.cover ? '<td style="padding-right:14px;"><a href="' + esc(game.page) + '"><img src="' + esc(game.cover) + '" width="64" height="64" alt="" style="display:block;border-radius:10px;border:0;"></a></td>' : '') +
            '<td style="border-radius:999px;background:' + esc(game.color) + ';">' +
            '<a href="' + esc(game.page) + '" style="display:inline-block;padding:12px 22px;' + font + 'font-size:15px;font-weight:700;color:' + textColorOn(game.color) + ';text-decoration:none;">' + (game.soon ? 'See ' : '&#9654; Play ') + esc(game.title) + '</a>' +
            '</td></tr></table></td></tr>';
    });

    const links = (Array.isArray(post.links) ? post.links : [])
        .map(l => ({ label: l.label || l.url, url: safeUrl(l.url, updates) })).filter(l => l.url);
    html += '<tr><td style="padding:8px 24px 24px;' + font + 'font-size:15px;line-height:1.8;">';
    links.forEach(l => {
        html += '<a href="' + esc(l.url) + '" style="color:#2477e0;font-weight:600;">' + esc(l.label) + '</a><br>';
    });
    html += '<a href="' + esc(postUrl) + '" style="color:#2477e0;font-weight:600;">Read it on the website</a></td></tr>';

    html += '<tr><td style="border-top:1px solid #e3e6ee;padding:16px 24px;' + font + 'font-size:12px;line-height:1.6;color:#6a7084;">' +
        "You're getting this because you subscribed to Digits &amp; Kineto updates on " +
        '<a href="' + esc(cfg.site) + '" style="color:#6a7084;">digitsandkineto.com</a>. ' +
        '<a href="{{ unsubscribe_url_click }}" style="color:#6a7084;">Unsubscribe</a></td></tr>' +
        '</table></td></tr></table></body></html>';

    return {
        subject: (preview ? '[Preview] ' : '') + String(post.emailSubject || post.title || 'Digits & Kineto update'),
        html,
        previewText: plainText.slice(0, 140)
    };
}

// -------------------------------------------------------------- the service --

class News {
    constructor(cfg, deps = {}) {
        this.cfg = cfg;
        this.fetch = deps.fetch || fetch;
        this.now = deps.now || (() => Date.now());
        this.api = deps.api || mailrelay(cfg, this.fetch);
        this.file = path.join(cfg.dataDir, 'state.json');
        this.state = { initialized: false, paused: false, seen: {}, jobs: {}, lastCheck: null, lastError: null };
        try { Object.assign(this.state, JSON.parse(fs.readFileSync(this.file, 'utf8'))); } catch (e) { /* first run */ }
        this.ids = {};
        this.busy = Promise.resolve();
    }

    save() {
        fs.mkdirSync(this.cfg.dataDir, { recursive: true });
        fs.writeFileSync(this.file + '.tmp', JSON.stringify(this.state, null, 1));
        fs.renameSync(this.file + '.tmp', this.file);
    }

    // One job at a time (checks, sends and commands never overlap).
    serial(fn) {
        const run = this.busy.then(fn, fn);
        this.busy = run.catch(() => {});
        return run;
    }

    async id(kind) {
        if (!this.ids[kind]) {
            this.ids[kind] = kind === 'sender' ? await this.api.senderId(this.cfg.senderEmail)
                : await this.api.groupId(kind === 'team' ? this.cfg.teamGroup : this.cfg.subscriberGroup);
        }
        return this.ids[kind];
    }

    async getText(url) {
        const response = await this.fetch(url + (url.includes('?') ? '&' : '?') + 't=' + this.now(), { signal: AbortSignal.timeout(30000) });
        if (!response.ok) throw new Error('GET ' + url + ' failed (' + response.status + ')');
        return response.text();
    }

    async posts() {
        return readPosts(await this.getText(this.cfg.repoRaw + 'updates/posts.js'), this.now());
    }

    async games(post) {
        const out = {};
        for (const slug of Array.isArray(post.games) ? post.games : []) {
            try {
                const game = readGame(await this.getText(this.cfg.repoRaw + 'games/' + encodeURIComponent(slug) + '/game.js'), slug, this.cfg.site);
                if (game) out[slug] = game;
            } catch (e) { log('No game info for', slug + ':', e.message); }
        }
        return out;
    }

    cancelUrl(job) {
        return this.cfg.publicUrl + '/cancel?post=' + encodeURIComponent(job.id) + '&key=' + job.key;
    }

    // Look for new posts. The very first check only remembers what exists.
    check() {
        return this.serial(async () => {
            const posts = await this.posts();
            this.state.lastCheck = new Date(this.now()).toISOString();
            if (!this.state.initialized) {
                posts.forEach(p => { this.state.seen[p.id] = true; });
                this.state.initialized = true;
                this.save();
                log('First check: remembered', posts.length, 'existing posts; only new posts will be emailed.');
                return [];
            }
            const fresh = posts.filter(p => !this.state.seen[p.id]);
            for (const post of fresh) {
                this.state.seen[post.id] = true;
                const job = { id: post.id, title: post.title, detected: this.now(), key: crypto.randomBytes(18).toString('hex') };
                this.state.jobs[post.id] = job;
                if (post.email === false) {
                    job.status = 'skipped'; job.note = 'email: false';
                } else if (postAgeDays(post, new Date(this.now())) > this.cfg.maxPostAgeDays) {
                    job.status = 'skipped'; job.note = 'older than ' + this.cfg.maxPostAgeDays + ' days';
                } else {
                    job.status = 'waiting';
                    job.sendAt = this.now() + this.cfg.holdMinutes * 60000;
                    this.save();
                    try {
                        await this.sendPreview(post, job);
                    } catch (e) {
                        job.previewError = e.message;
                        log('Preview failed for', post.id + ':', e.message);
                    }
                }
                this.save();
                log('New post', post.id, '->', job.status, job.note || '');
            }
            this.state.lastError = null;
            this.save();
            return fresh.map(p => p.id);
        });
    }

    async sendPreview(post, job) {
        const sendAt = new Date(job.sendAt).toLocaleString('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit', month: 'short', day: 'numeric' }) + ' (Central)';
        const email = buildEmail(post, await this.games(post), this.cfg, { sendAt, cancelUrl: this.cancelUrl(job) });
        const team = await this.id('team');
        const campaignId = await this.api.createCampaign({
            subject: email.subject, html: email.html, previewText: email.previewText,
            senderId: await this.id('sender'), groupId: team, replyTo: this.cfg.replyTo
        });
        await this.api.sendAll(campaignId, team);
        job.previewCampaignId = campaignId;
        log('Preview of', post.id, 'sent to the', this.cfg.teamGroup, 'group.');
    }

    // Send everything whose 30 minutes are up (and finish interrupted sends).
    process() {
        return this.serial(async () => {
            if (this.state.paused) return;
            for (const job of Object.values(this.state.jobs)) {
                const due = job.status === 'waiting' && this.now() >= job.sendAt;
                if (!due && job.status !== 'sending') continue;
                if (this.now() - job.sendAt > 6 * 3600000) {
                    // Still failing hours later: stop retrying (old news by then).
                    job.status = 'failed';
                    this.save();
                    continue;
                }
                try {
                    await this.send(job);
                } catch (e) {
                    job.error = e.message;
                    this.state.lastError = e.message;
                    log('Sending', job.id, 'failed:', e.message);
                }
                this.save();
            }
        });
    }

    async send(job) {
        const group = await this.id('subscribers');
        if (job.status === 'sending' && job.campaignId) {
            // Interrupted after the campaign was made: send it unless Mailrelay already did.
            const campaign = await this.api.campaign(job.campaignId).catch(() => null);
            if (campaign && campaign.status && !/draft/i.test(campaign.status)) {
                job.status = 'sent'; job.sentAt = this.now();
                return;
            }
        } else {
            const post = (await this.posts()).find(p => p.id === job.id); // the newest version
            if (!post || post.email === false) {
                job.status = 'cancelled'; job.note = post ? 'email: false' : 'post removed';
                return;
            }
            const email = buildEmail(post, await this.games(post), this.cfg, null);
            job.status = 'sending';
            this.save();
            job.campaignId = await this.api.createCampaign({
                subject: email.subject, html: email.html, previewText: email.previewText,
                senderId: await this.id('sender'), groupId: group, replyTo: this.cfg.replyTo
            });
            this.save();
        }
        await this.api.sendAll(job.campaignId, group);
        job.status = 'sent';
        job.sentAt = this.now();
        log('Sent', job.id, 'to', this.cfg.subscriberGroup);
    }

    cancel(postId, key) {
        const job = this.state.jobs[postId];
        if (!job) return 'unknown';
        if (key !== undefined) {
            const a = Buffer.from(String(key)), b = Buffer.from(job.key);
            if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return 'bad-key';
        }
        if (job.status !== 'waiting') return job.status;
        job.status = 'cancelled';
        job.note = 'cancelled';
        this.save();
        log('Cancelled', postId);
        return 'cancelled';
    }

    // Send the newest (or a named) post to the team now, without scheduling it.
    preview(postId) {
        return this.serial(async () => {
            const posts = await this.posts();
            const post = postId ? posts.find(p => p.id === postId) : posts[0];
            if (!post) throw new Error('No post called ' + postId);
            const email = buildEmail(post, await this.games(post), this.cfg, { sendAt: '(manual preview: not scheduled)', cancelUrl: this.cfg.site + '/updates/' });
            const team = await this.id('team');
            const id = await this.api.createCampaign({
                subject: email.subject, html: email.html, previewText: email.previewText,
                senderId: await this.id('sender'), groupId: team, replyTo: this.cfg.replyTo
            });
            await this.api.sendAll(id, team);
            return post.id;
        });
    }

    status() {
        const jobs = Object.values(this.state.jobs).sort((a, b) => b.detected - a.detected).slice(0, 10)
            .map(j => ({ post: j.id, status: j.status, note: j.note, error: j.error || j.previewError,
                sendAt: j.sendAt && j.status === 'waiting' ? new Date(j.sendAt).toISOString() : undefined }));
        return { paused: this.state.paused, initialized: this.state.initialized, lastCheck: this.state.lastCheck,
            lastError: this.state.lastError, account: this.cfg.account, recent: jobs };
    }
}

// --------------------------------------------------------------- web server --

const limits = new Map();
function limited(key, max, windowMs, now) {
    const list = (limits.get(key) || []).filter(t => now - t < windowMs);
    if (list.length >= max) { limits.set(key, list); return true; }
    list.push(now);
    limits.set(key, list);
    return false;
}

function readBody(req, max = 4096) {
    return new Promise((resolve, reject) => {
        let data = '';
        req.on('data', chunk => { data += chunk; if (data.length > max) { reject(new Error('too large')); req.destroy(); } });
        req.on('end', () => resolve(data));
        req.on('error', reject);
    });
}

function send(res, status, body, headers = {}) {
    const isText = typeof body === 'string';
    res.writeHead(status, Object.assign({ 'Content-Type': isText ? 'text/html; charset=utf-8' : 'application/json', 'Cache-Control': 'no-store' }, headers));
    res.end(isText ? body : JSON.stringify(body));
}

function page(title, message) {
    return '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(title) + '</title>' +
        '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#06070d;color:#f4f6fb;font:16px system-ui,sans-serif">' +
        '<main style="max-width:32rem;padding:2rem"><h1>' + esc(title) + '</h1><p style="color:#a9b1c6">' + esc(message) + '</p>' +
        '<p><a style="color:#b9a2f5" href="https://digitsandkineto.com/updates/">Back to the Updates page</a></p></main>';
}

const EMAIL = /^[^\s@<>"',;]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

function publicHandler(news) {
    const cfg = news.cfg;
    return async (req, res) => {
        const url = new URL(req.url, 'http://local');
        const origin = req.headers.origin;
        const cors = cfg.allowedOrigins.includes(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {};
        try {
            if (req.method === 'OPTIONS') {
                return send(res, 204, '', Object.assign({ 'Access-Control-Allow-Methods': 'POST, GET', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '600' }, cors));
            }
            if (url.pathname === '/health') return send(res, 200, { ok: true }, cors);
            if (url.pathname === '/subscribe' && req.method === 'POST') {
                if (!cors['Access-Control-Allow-Origin']) return send(res, 403, { ok: false, error: 'origin' });
                const ip = req.headers['cf-connecting-ip'] || req.socket.remoteAddress || '';
                const now = news.now();
                if (limited('ip:' + ip, 5, 3600000, now) || limited('all', 60, 3600000, now)) {
                    return send(res, 429, { ok: false, error: 'busy' }, cors);
                }
                let body;
                try { body = JSON.parse(await readBody(req)); } catch (e) { return send(res, 400, { ok: false, error: 'bad request' }, cors); }
                const email = String(body.email || '').trim().toLowerCase();
                if (body.website) return send(res, 200, { ok: true, result: 'confirm' }, cors); // honeypot: a bot filled the hidden field
                if (body.age !== true) return send(res, 400, { ok: false, error: 'age' }, cors);
                if (email.length > 254 || !EMAIL.test(email)) return send(res, 400, { ok: false, error: 'email' }, cors);
                const result = await news.api.subscribe(email, await news.id('subscribers'));
                log('Signup:', result); // the address itself is not logged
                return send(res, 200, { ok: true, result }, cors);
            }
            if (url.pathname === '/cancel' && req.method === 'GET') {
                const result = news.cancel(url.searchParams.get('post') || '', url.searchParams.get('key') || '');
                const messages = {
                    cancelled: ['Email cancelled', 'This post will not be emailed. It stays on the website.'],
                    sent: ['Already sent', 'This email had already gone out to subscribers.'],
                    sending: ['Already sending', 'This email is being sent right now.'],
                    'bad-key': ['Link not valid', 'This cancel link is not valid.'],
                    unknown: ['Not found', 'There is no email waiting for that post.']
                };
                const [title, message] = messages[result] || ['Nothing to cancel', 'This email is ' + result + '.'];
                return send(res, 200, page(title, message));
            }
            return send(res, 404, { ok: false, error: 'not found' }, cors);
        } catch (e) {
            log('Request error:', e.message);
            return send(res, 502, { ok: false, error: 'server' }, cors);
        }
    };
}

function adminHandler(news) {
    return async (req, res) => {
        const token = req.headers['x-admin-token'] || '';
        const a = Buffer.from(String(token)), b = Buffer.from(news.cfg.adminToken || '');
        if (!b.length || a.length !== b.length || !crypto.timingSafeEqual(a, b)) return send(res, 403, { ok: false });
        const url = new URL(req.url, 'http://local');
        const arg = url.searchParams.get('post') || '';
        try {
            switch (url.pathname) {
                case '/status': return send(res, 200, news.status());
                case '/check': return send(res, 200, { new: await news.check() });
                case '/preview': return send(res, 200, { previewed: await news.preview(arg) });
                case '/cancel': return send(res, 200, { result: news.cancel(arg) });
                case '/pause': news.state.paused = true; news.save(); return send(res, 200, { paused: true });
                case '/resume': news.state.paused = false; news.save(); return send(res, 200, { paused: false });
                default: return send(res, 404, { ok: false });
            }
        } catch (e) {
            return send(res, 500, { ok: false, error: e.message });
        }
    };
}

function serve(cfg) {
    if (!cfg.apiKey) throw new Error('MAILRELAY_API_KEY is not set.');
    const news = new News(cfg);
    http.createServer(publicHandler(news)).listen(cfg.port, '127.0.0.1');
    http.createServer(adminHandler(news)).listen(cfg.adminPort, '127.0.0.1');
    log('DK News running on port', cfg.port, 'for', cfg.account);
    const check = () => news.check().catch(e => { news.state.lastError = e.message; log('Check failed:', e.message); });
    check();
    setInterval(check, cfg.checkMinutes * 60000);
    setInterval(() => news.process().catch(e => log('Process failed:', e.message)), 30000);
    return news;
}

// ------------------------------------------------------------------ command --

async function command(cfg, name, arg) {
    if (name === 'test') {
        const api = mailrelay(cfg);
        await api.ping();
        const sender = await api.senderId(cfg.senderEmail);
        const group = await api.groupId(cfg.subscriberGroup);
        const team = await api.groupId(cfg.teamGroup);
        return `Mailrelay OK: sender ${cfg.senderEmail} (#${sender}), group "${cfg.subscriberGroup}" (#${group}), team group "${cfg.teamGroup}" (#${team}).`;
    }
    const routes = { status: '/status', check: '/check', preview: '/preview', cancel: '/cancel', pause: '/pause', resume: '/resume' };
    if (!routes[name]) {
        return 'Usage: dk-news status | check | preview [post-id] | cancel <post-id> | pause | resume | test';
    }
    const response = await fetch('http://127.0.0.1:' + cfg.adminPort + routes[name] + (arg ? '?post=' + encodeURIComponent(arg) : ''), {
        headers: { 'X-Admin-Token': cfg.adminToken }
    });
    return JSON.stringify(await response.json(), null, 1);
}

if (require.main === module) {
    const cfg = loadConfig();
    const [name, arg] = process.argv.slice(2);
    if (name === 'serve') {
        try { serve(cfg); } catch (e) { console.error(e.message); process.exit(1); }
    } else {
        command(cfg, name, arg).then(out => console.log(out), e => { console.error(e.message); process.exit(1); });
    }
}

module.exports = { slugify, readPosts, readGame, buildEmail, mailrelay, News, publicHandler, adminHandler, postAgeDays, DEFAULTS };
