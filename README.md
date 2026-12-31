# Digits & Kineto

The website for Digits & Kineto (DK Digital), live at **digitsandkineto.com**. It hosts our games, our story, dev updates, and **DK Converter**, an image/GIF encoder, video converter, audio converter, vector SVG converter, and MIDI converter for Khan Academy.

The site is plain HTML, CSS and JavaScript with no build step: every page is a static file, so edit it and push.

## Pages

| Address | What it is | File to edit |
| --- | --- | --- |
| `/` | Homepage: studio banner, featured game, searchable game list | `index.html`, `games/games.js` |
| `/games/<folder>/` | Game page (banner, description, play button, share menu, play count) | `games/<folder>/game.js` |
| `/dash-parkour/` | DASH Parkour 1.1, the playable game | `dash-parkour/index.html` |
| `/dashparkour/` | Old address; forwards to `/dash-parkour/` | (leave as-is) |
| `/leaderboard/` | Leaderboard: every game's boards in tabs (the scores come from party.digitsandkineto.com/scores). The search finds games, boards, pages and players (from the scores server's `/api/find`) and opens the result with it lit up; arrow keys and Enter work too | `leaderboard/`, `assets/leaderboards.js` |
| `/admin/` | Admin page for Digitsofpi, Kineto and helpers (signed in with their D&K accounts): Runs and Stats (with the parties open and Kick), and for Digits and Kineto also Players (each player's details in a dropdown, with their board scores and Remove, and a world map), Resets, Reports and Pi (with wiping every board). Opens a run, reset or report straight from a phone notice with `?run=ID`, `?reset=ID` or `?report=ID`. See `_server/README.md` | `admin/` |
| `/account/` | Account: log in, create a D&K account, change the password or username, sign out. `?reset=ID` (the link in a password reset phone notice) lets Digits or Kineto approve or deny it with a DASH admin key | `account/`, `assets/dk-scores.js` |
| `/about/` | About Us: logo, intro, and our story as a timeline | `about/index.html` |
| `/updates/` | Blog posts / dev updates | `updates/posts.js` |
| `/dkconverter/` | DK Converter | `dkconverter/` |
| `/dkconverterstats/` | DK Converter benchmarks and test tools | `dkconverterstats/` |

## Folders

- `assets/`: shared theme and scripts
  - `site.css` + `site.js`: used by every page (background, header, nav buttons, outlined headings, page fade, footer)
  - `home.css` / `home.js`: homepage
  - `game-registry.js`, `game-page.css`, `game-page.js`: game pages
  - `dk-scores.js`: the D&K accounts (one account box for every game and the Account page: a username and a password, 8 or more characters; one log-in per browser counts for every game; a forgotten password is reset once Digits or Kineto approve it), the scores server, and progress kept with the account. See the notes at its top
  - `leaderboards.js` + `leaderboards.css`: each game's leaderboards, drawn the same on the Leaderboard page and at the bottom of its game page. A game's boards are listed in `SETS` at the top of `leaderboards.js` (by its `games/<folder>` name), with the scores server's board ids. Digitsofpi's and Kineto's names are "alive" everywhere on the boards (`ALIVE` in `leaderboards.js`: red and blue, glowing, the letters swaying; Digits's push away from the mouse, Kineto's pull towards it), and lazerman1 has his laser under his name
  - `about.css`: About page · `updates.css` / `updates.js`: Updates page
  - `ads.js` + `ads.css`: the ad spots (see "Ads" below)
  - `touch-controls.js`: the on-screen joystick, jump button and drag-to-look shared by the 3D games (Path of Light, Maze Man 2, Generic Platformer). The stick stays fixed in the bottom-left corner.
  - `no-zoom.js`: stops phones from zooming the page during a game; every playable game includes it
  - `game-audio.js`: music and sound effects for Wumpus Hunt, Maze Man 2, Path of Light and Generic Platformer (not DASH Parkour, which has its own in `dash-parkour/audio/`: see `dash-parkour/audio/README.md`, and the full list in `games/dash-parkour/AUDIO.md`). Everything is synthesized live from original note patterns in the file, so there are no sound files. Music and effects can each be turned off: in the pause menu (Maze Man 2, Generic Platformer) or on the title screen and with the M key (Wumpus Hunt, Path of Light). The choice is saved per game in the browser (localStorage key `dk-audio:<game>`).
  - `img/`: images used by pages
- `_server/`: the server that runs on the Raspberry Pi (accounts, scores, Code Lab, parties). Setup: [_server/README.md](_server/README.md). The Pi installs changes pushed here by itself, about every 15 minutes
- `_dash/`: DASH Parkour tools: `compress.py` (makes the small Khan Academy file, `dash-parkour.ka.html`, from `dash-parkour/index.html`) and the save editor
- `_docs/`: notes for working on the project
- `games/`: one folder per game, plus `games.js` (the homepage game list)
- `updates/`: `posts.js` (all posts) and `images/` (post pictures)
- `website-art/`: original art and design outlines (banner, logo, PDF outlines). Pages don't load these files.
- `_sound-test/`: the DASH Parkour sound test (every song, boss state and sound effect). It's for the team: Jekyll skips folders starting with `_`, so it isn't published. Open it through a local server from the repo root (`python3 -m http.server 8000`, then `localhost:8000/_sound-test/`).
  - `scary-larry/`: the Maze Man 2 Larry (also DASH Parkour's Scary Larry skin) saved as stand-alone drawing code for later use
- `admin/world.svg`: the world map on the admin page's Players tab, made from Natural Earth's 1:110m land (public domain)
- `logo.svg`: the DK logo (header, About page, browser tab icon)
- Browser tab icons: every page uses `logo.svg` unless it sets its own. Wumpus Hunt and Maze Man 2 draw theirs from the game's own sprite code (the Wumpus, Larry), Generic Platformer and Path of Light use `assets/img/favicon-generic.svg` and `assets/img/favicon-path-of-light.svg`, and DASH Parkour has its icon built in.
- `CNAME`: the custom domain, digitsandkineto.com
- `robots.txt` and `sitemap.xml`: for search engines. Every public page has a short description, a canonical link and share tags (Open Graph) after its `<title>`, marked `<!-- [2026-12-09] for browsers and search engines -->`; the admin and tool pages say `noindex`. A new public page gets the same, and a line in `sitemap.xml`.

## Editing the site

### Adding a game
1. Copy games/dash-parkour/ to games/<new-folder>/ (index.html is identical for every game; leave it as-is)
2. Edit games/<new-folder>/game.js: title, short description, long description, main color, and the link to the playable game
3. Replace cover.jpg (square), banner.jpg (wide, about 4:1) and logo.png (optional, transparent)
4. Add "<new-folder>" to the order list in games/games.js; set `featured` there to change the featured game
- Play counts are stored per visitor in the browser (localStorage key `dk-plays:<folder>`)
- A game that doesn't have a folder yet can show as a "Coming soon" card: add `{ placeholder: true, title: 'Name' }` to the order list in games/games.js, then replace it with the folder name once the game is ready
- Add `release` to the placeholder to say when: `'2026-12-20'` shows "Coming Dec 20", `'2026-12'` shows "Coming December", and any other text shows as written (`'this winter'` shows "Coming this winter"). Without it, or once the date has passed, the card says "Coming soon"

### Upcoming games (a full page before release)
For a game that has art but isn't out yet, make it a normal game folder instead of a placeholder. It gets a real page that unlocks itself on release day.

1. Make the folder like any other game (see "Adding a game" above): copy a game folder, then edit game.js and replace the cover, banner and logo
2. In its game.js, add these lines:
   ```js
   status: 'upcoming',
   release: '2026-12-20',        // the release day
   play: '../../my-game/',       // optional: the playable game, like other games' play line
   ```
3. Put the folder name in the order list in games/games.js (in place of its placeholder, if it had one). To feature it, set `featured` to the folder name.

What visitors see until release day:
- **Homepage:** the real cover, dimmed, with a "Coming Dec 20" ribbon. Clicking it opens its game page. As the featured game it has the same ribbon.
- **Game page:** the normal layout, but the Play button is a locked button showing the date. Under the title is a "Coming Dec 20" label with a live countdown. There's no play count.
- **Updates page:** its cards in posts say "Coming Dec 20" instead of Play, and emails say "See Funny Physics 3D" instead of "Play".

On release day, at midnight in the visitor's own time, it turns itself on, as long as `play` is filled in. The button becomes Play, the ribbon goes away, and a page someone already has open switches by itself when the countdown ends. Without `play` it stays locked and says "Coming Dec 20", then "Coming soon" once that day is over. So the page can be finished ahead of time, and you only need `play` filled in before the date.

`release` options:
- `'2026-12-20'`: unlocks at the start of Dec 20
- `'2026-12-20T18:00'`: unlocks at 6 PM that day (the page still says "Coming Dec 20"; the countdown runs to 6 PM)
- `'2026-12'` or text like `'this winter'`: shows "Coming December" or "Coming this winter", but never unlocks by itself. Change it to an exact day when you know it, or remove `status`.

Extras, for any game page (upcoming or not). Leave out what you don't have:
```js
screenshots: ['shot1.jpg', 'shot2.jpg'],   // pictures in the game folder; click one to see it full-size
trailer: 'https://www.youtube.com/watch?v=VIDEO_ID',   // or a video file in the folder: 'trailer.mp4'
updates: true,   // released games only: also list update posts about this game
```
- **Update posts** list on an upcoming game's page by themselves: any post in updates/posts.js with the folder name in its `games` list shows up there, newest first, linking to the post. A released game lists them only with `updates: true`.
- **See it as released early:** add `?preview=released` to the page address, e.g. `/games/funny-physics-3d/?preview=released`. That shows the page as it will look on release day. It only changes what you see.
- **Going back:** remove the `status` line (or the whole folder from the order list) and the game is a normal released game again (or gone). The old `{ placeholder: true }` cards work exactly as before, so you can keep using them for games with no art yet.

### Adding an update (blog post)
1. Put the post's image (if any) in updates/images/
2. Open updates/posts.js, copy the template at the top of the file, and paste it into the list
3. Fill in `title`, `date` (YYYY-MM-DD), `description` (use \n\n between paragraphs), `image` (e.g. 'images/my-picture.jpg'), `games` (game folder names, e.g. ['dash-parkour']) and `links` ([{ label, url }])
- Posts are sorted newest first automatically; `image`, `games` and `links` are optional
- Each name in `games` becomes a card with that game's cover, title, color and a Play button (taken from its game.js)
- Links to other websites open in a new tab
- Each post gets a shareable link: /updates/#post-title
- New posts are emailed to subscribers automatically (see "Email updates" below). Add `email: false` to a post to keep it off email, or `emailSubject` to change the subject line
- If text contains an apostrophe, wrap it in double quotes: "We're back!"

### Editing the About page
- The text is in about/index.html. Each part of the story is one `<li class="chapter">` block with a year, a heading and a paragraph; copy a block to add a new chapter.
- The quick facts under the intro are the `<ul class="about-stats">` list.

### Ads
- There are two ad spots: a full-screen video ad after Play is pressed on a game page (before the game opens), and a banner/video box on DK Converter's loading screen.
- Ads are switched off for now: set `ADS_ON = true` at the top of `assets/ads.js` to turn the game pre-rolls back on. The converter box stays hidden until its `slots.converter` setting is filled in with that placement's AdSense ad unit ID.
- To see where the ads go without an ad service, add `?ads=preview` to a game page or converter address, e.g. /games/dash-parkour/?ads=preview
- A new game gets the pre-roll automatically (it is part of the copied index.html).

### Top navigation
- The nav buttons are listed in `NAV` at the top of assets/site.js. A button with an empty `href` shows as locked ("Soon…").

### Contact email and footer
- The footer (with the contact email) is written into each page's HTML: index.html, about/index.html, updates/index.html, leaderboard/index.html, dkconverter/index.html and dkconverterstats/index.html. Change it in all six.

## Previewing locally

Run a small web server from the repository folder, then open http://localhost:8000:

```
python3 -m http.server 8000
```

Opening the HTML files directly (file://) mostly works, but DK Converter's background compression worker and some browser features need a real server.

## DK Converter

### Features
- Provides a 0–100 image-quality control, defaulting to 50; level 100 preserves source pixels before any optional color cap
- Applies browser JPEG encoding to opaque still images below quality 100; an optional color cap is applied after JPEG decoding, while transparent and animated media use lossy WebP processing
- Lets you choose a maximum longest-side output dimension, with no app-imposed upper bound, while preserving aspect ratio
- Treats a blank maximum output resolution as uncapped and offers GIF/video frame limits (default 30), sampling at whole-frame intervals
- Offers an editable pixel-art mode with quoted row strings, a character-to-color map, and batched horizontal rectangle runs
- Keeps color capping independent from image quality: optional in standard images, GIFs, and video, and required for pixel-art mode
- Applies a manually entered maximum-color cap in either mode; pixel art supports up to 93 colors, while standard mode supports up to 1,048,576 palette bins
- Uses an automatic cap of min(256, floor(output pixels / 500)) when the maximum-colors field is blank, capped at 93 colors in pixel-art mode
- Encodes RGBA payloads or bit-packed capped-color palette indices using adaptive PNG-style row filters, Zstandard level 19, and a 200-symbol Khan-safe alphabet (printable ASCII plus Latin letters)
- Uses 4-byte blocks packed into 5 characters and decoded with native numbers, with compression and text-encoding progress updates
- Renders through a cached image buffer instead of drawing colored rectangles
- Preserves sampled GIF frame pixels and combines skipped-frame delays; video frame timing is sampled from the reported frame rate
- Converts browser-decodable videos locally with FFmpeg.wasm, applies image quality to sampled frames, optionally shares one color palette across GIF/video frames, stores later capped frames as packed-index deltas against the previous frame, compresses every frame of an animation in one Zstandard stream so later frames reuse earlier-frame context, embeds MP3 audio with the 200-symbol alphabet, and provides a separate audio quality control from 1–100 (default 20), down to mono 8 kbps at 8 kHz resampled 4× faster and played back at 0.25× at the lowest settings
- Converts audio files to compressed MP3 with a single audio-quality control and generated Khan Academy playback code
- Downloads the pinned FFmpeg.wasm runtime on the first video conversion (about 32 MB); video and audio files are processed locally and are not uploaded
- Shows conversion progress while GIF frames are decoded and compressed
- Keeps each generated image/GIF payload scoped to its own draw function
- Builds a media-specific utility bundle containing only the selected image renderer and required decoder; JPEG utilities are 11,839 characters uncapped and 13,619 with color limiting
- Shows bounded top-and-bottom previews of utility and generated code while retaining full utility, image, and combined copy actions
- Uses a compact Base-K JPEG payload and independent baseline decoder for opaque lossy still images, DKL for lossless RGBA, DKC5 for bit-packed color-capped payloads, and DKP2 for readable editable pixel art
- Uses the same alphabet in generated data and the utility; outputs from prior alphabet formats (DKL1–DKL3 and DKC1–DKC4) are not supported by this decoder

### Usage
- Upload or drag-and-drop an image, SVG, GIF, browser-decodable video, audio, or MIDI file.
- **SVG** stays a vector drawing: shapes, curves, fills, strokes (with caps, joins and dashes) and transforms are kept, and the KA utility redraws it sharply at any size (`drawSVG123(x, y, size)`). The SVG Detail slider (the image quality slider) sets how finely points are stored; Max Output Resolution sets its size at size 1. Text, embedded pictures, filters, masks and clip paths are skipped or ignored (convert text to outlines first), and gradients become their average color. Code: `dkconverter/svg-encoder.js`.
- **MIDI** needs no settings: every note (time, length, pitch, loudness, channel, instrument family) is stored exactly and played in KA by a small built-in synthesizer with drums, so the output is tiny. Call `playMidi123(volume, repeat, startAt)` from a click; `stopMidi()`, `midiPlaying()`, `midiTime()`, `midiLength()` and `midiVolume(v)` control playback. Code: `dkconverter/midi-encoder.js`.
- For images, GIFs, and video, choose an image quality from 0 to 100; 100 is lossless before any optional color cap. Below 100, opaque still images use browser JPEG encoding, with an optional color cap applied after decoding; transparent images, GIFs, and videos use lossy WebP. Color capping is an independent optional control. For plain audio, choose only the separate audio quality level from 1 to 100.
- Leave maximum output resolution blank to use source dimensions. GIF and video frame limits default to 30; leave either blank to keep every frame.
- Copy the generated image code and its media-specific utility into Khan Academy, or use **Copy All** to copy both at once. The on-page code is only a bounded preview; copy actions include the full code.
- Call the generated media function; for GIFs and videos, pass the current `frameCount` as shown in its usage comment.

Image quality 100 leaves source pixels unchanged before DK encoding. Below 100, opaque still images use browser JPEG encoding and the included baseline JPEG decoder; an optional color cap is applied to decoded JPEG pixels before rendering. Transparent images, GIFs, and videos use lossy WebP processing. The color cap can be enabled independently at any image quality; a blank maximum-color value selects min(256, floor(output pixels / 500)). Pixel-art mode always forces color capping on and emits editable quoted row strings plus a character-to-color map. GIF and video color capping is optional and, when enabled, builds one shared palette for the whole animation, then stores later frames as packed-index deltas against the previous frame. Uncapped animations store all sampled frames in one Zstandard stream. Each audio quality level from 1 to 100 uses a distinct mix of MP3 bitrate, sample rate, channel count, low-pass cutoff, and (at levels 1–20) encode speed, from mono 8 kbps at 8 kHz resampled 4× faster up to stereo 320 kbps at 44.1 kHz. The generated video example starts synchronized audio and animation when the canvas is clicked. Generated video stores frames and Base-K encoded MP3 audio in one JavaScript data object. Generated functions use a randomized three-digit suffix, such as `drawImage123`.

Video and audio conversion use the browser-loaded FFmpeg.wasm core from jsDelivr; an internet connection and a first-time runtime download (about 32 MB) are required. Video and audio data remain in the browser.

### Benchmarks and checks
- `/dkconverterstats/` shows benchmark results; `/dkconverterstats/media-smoke.html` runs local media checks in the browser.

## Email updates

Visitors can subscribe on the Updates page. Each new post is then emailed to them through **Mailrelay** (sender `news@digitsandkineto.com`, replies go to `hello@digitsandkineto.com`).

- **Subscribing:** the box on the Updates page (`assets/subscribe.js`) sends the address to the news service on the Pi (`https://news.digitsandkineto.com`). It adds the address to Mailrelay's **Website Updates** group, and Mailrelay emails a confirmation link. Only confirmed addresses get updates. The box stays hidden while the service is off.
- **Sending:** the service checks `updates/posts.js` every 10 minutes. A new post is emailed to the **Team** group as a preview with a *Cancel this email* link, and to everyone 30 minutes later. Posts with `email: false`, posts older than 3 days, and posts that already went out are never sent.
- **Unsubscribing** and the subscriber list are handled by Mailrelay; the Pi stores no addresses.
- **Code and setup:** `_news-server/` (not published, because of the `_`). See `_news-server/README.md`. On the Pi, `sudo dk-news status` shows what it's doing.

## Contributing
- Contributions welcome. Open an issue or submit a pull request.

## License
- Licensed under the MIT License

## Contact
- hello@digitsandkineto.com

## learn.digitsandkineto.com

A second copy of the site on Cloudflare ([2026-12-20] it is now learn.digitsandkineto.com; it was math.digitsandkineto.com, and before that alt.digitsandkineto.com: those addresses are gone). It is a Cloudflare **Worker** named `digitsandkineto`, connected to this repository with Workers Builds, so every push to `main` updates it within a minute or two, the same as the main site. The email updates server accepts sign-ups from both addresses.

- `wrangler.jsonc` tells the build what to do: serve this folder as plain files (no code runs). Keep it. Without it, newer versions of Cloudflare's build tool stop with "Missing entry-point to Worker script or to assets directory", which is what broke every deploy from Nov 24 on and put a red X next to each commit on GitHub.
- `.assetsignore` lists what learn must not serve (the `.git` folder, `_news-server`, `_sound-test`, and the config files).
- If the red X comes back, open it on GitHub, then **Details** to see Cloudflare's build log. Every file must stay under 25 MB (Cloudflare's limit per file).
