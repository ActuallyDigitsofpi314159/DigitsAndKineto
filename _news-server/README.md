# DK News (email updates)

Turns each new post in `updates/posts.js` into an email, sent through Mailrelay, and adds sign-ups from the Updates page to Mailrelay. It runs on the Pi that already runs the DASH Parkour party server, at `https://news.digitsandkineto.com`, on its own Cloudflare tunnel. The party server isn't touched.

This folder isn't published on the website: Jekyll skips folders whose names start with `_`.

## How it works

- **Sign-ups:** the Updates page box (`assets/subscribe.js`) posts `{ email, age: true }` to `/subscribe`. The service adds the address to the Mailrelay group **Website Updates** as *inactive*, and asks Mailrelay to send its confirmation email. Only people who click it get updates. Requests are only accepted from digitsandkineto.com, at most 5 an hour per network and 60 an hour in total. A hidden "website" field catches bots.
- **New posts:** every 10 minutes it downloads `updates/posts.js` from GitHub. On its very first run it only remembers the posts that already exist. After that, a new post:
  1. is emailed to the **Team** group as `[Preview] …`, with a *Cancel this email* link;
  2. is emailed to **Website Updates** 30 minutes later, built from the newest version of the post.

  Posts with `email: false` or older than 3 days are skipped, and a post is never sent twice, even across restarts. If Mailrelay keeps failing for 6 hours, that post is given up.
- **Unsubscribing:** every email has Mailrelay's one-click unsubscribe link (`{{ unsubscribe_url_click }}`). Mailrelay keeps the list; this service stores no email addresses.

## Setting it up (once, on the Pi)

Before running it, in Mailrelay you need:
- the confirmed sender `news@digitsandkineto.com`;
- the groups **Website Updates** and **Team** (capitals don't matter), with your own addresses in **Team**;
- an API key (**Settings → API keys**).

Then, in a terminal on the Pi, as the user that ran the DASH Parkour setup:

```bash
curl -fsSL https://raw.githubusercontent.com/ActuallyDigitsofpi314159/DigitsAndKineto/main/_news-server/setup.sh | DK_NEWS_ACCOUNT=yourname.ipzmarketing.com bash
```

Replace `yourname.ipzmarketing.com` with your Mailrelay account address, the start of the address bar when you're logged in. The script asks for the API key; paste it and press Enter. It stays hidden and is stored only in `/etc/dk-news/secret.env`, readable only by root. Running the command again updates the code and keeps the key.

## Commands (on the Pi)

| Command | What it does |
|---|---|
| `sudo dk-news status` | Whether it's paused, the last check, recent posts and their state |
| `sudo dk-news test` | Checks the Mailrelay key, sender and both groups |
| `sudo dk-news preview` | Emails the newest post to **Team** right now (nothing is scheduled) |
| `sudo dk-news check` | Looks for new posts now instead of waiting |
| `sudo dk-news cancel <post-id>` | Stops a waiting post (the id is the part after `#` in its link) |
| `sudo dk-news pause` / `resume` | Holds every send until resumed |

Logs: `journalctl -u dk-news -n 50`. Tunnel: `journalctl -u dk-news-tunnel -n 50`.

## Tests

From the repository root: `node --test _news-server/`. They use a fake Mailrelay, so nothing is sent.
