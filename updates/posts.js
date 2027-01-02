/* ==========================================================================
   UPDATES / BLOG POSTS — edit this file to add a post.

   Copy the template below, paste it at the TOP of the list, and fill it in.
   Posts are shown newest first (sorted by date), so order here doesn't matter.

   {
       title: 'Post title',
       date: '2026-11-09',                    // YYYY-MM-DD
       description: 'First paragraph.\n\nSecond paragraph.',   // \n\n = new paragraph
       image: 'images/my-picture.jpg',        // optional — put the file in updates/images/
       games: ['dash-parkour'],               // optional — game folder names from /games
       links: [                               // optional — any other links
           { label: 'Play on Khan Academy', url: 'https://www.khanacademy.org/...' }
       ],
       email: false,                          // optional — don't email this post to subscribers
       emailSubject: 'Subject line',          // optional — email subject (default: the title)
       publishAt: '2026-12-07T07:00:00-06:00' // optional — hidden (and not emailed) until then
   },

   Tips
   - Leave out `image`, `games` or `links` if a post doesn't need them.
   - `games` turns each folder name into a card with the game's cover, title
     and color that links to its game page.
   - Wrap text containing an apostrophe in double quotes: "We're back!"
   - Email: each new post is emailed to subscribers about 40 minutes after you
     push it (found within 10 minutes, then a preview to the Team group with a
     Cancel link, then sent 30 minutes later). Add `email: false` to skip it.
     Fixing a typo during those 30 minutes is fine: the newest version is sent.
   ========================================================================== */
window.DK_UPDATES = [
    {
        title: 'New: DK Code Lab!',
        date: '2026-12-16',
        description: "Ever wanted to make games like we do? Now you can. DK Code Lab is our new place to write code, watch it run right away, and share what you make.\n\nUse ProcessingJS (like on Khan Academy), p5.js, HTML and more. Play other people's programs, vote and comment, make spin-offs, and enter contests.\n\nIt all runs in your browser, so there's nothing to download. Sign in with your D&K account, hit the + button, and make something!",
        links: [{ label: 'Try DK Code Lab', url: 'https://digitsandkineto.com/codelab/' }]
    },
    {
        title: 'Special Event: Dashing All the Way',
        date: '2026-12-21',
        publishAt: '2026-12-21T07:00:00-06:00',   // shows (and is emailed) from 7:00 am Central
        description: "DASH Parkour's first holiday event, Dashing All the Way, is here! Santa Parkour Master and his reindeer have hidden 20 presents all over the Parkour Challenge. Press the event button on the title screen to start it.\n\nGrab a present and finish its level to keep it. Find all 20 to win the Santa Dash costume and the Legendary Dashing All the Way badge. Hurry: the event ends after January 1st!",
        image: 'images/dashing-all-the-way.jpg',
        games: ['dash-parkour']
    },
    {
        title: 'New Feature: Leaderboards!',
        date: '2026-12-07',
        publishAt: '2026-12-07T07:00:00-06:00',   // shows (and is emailed) from 7:00 am Central
        description: "A brand-new, full-scale addition has been made to the DK Website: Leaderboards! Compete against other users to claim the top spot in any game. This covers speedruns, win streaks, and much more!\n\nAccounts: You will log in to a DK Account. This uses a username and password. If you've played DASH Parkour Multiplayer before, it will be filled in automatically. You can change this if you'd like. This is the start of accounts full functionality, changes will be rolled out in stages. Things may break, and accounts are subject to change.\n\nImportant Note: All previous game records have been reset to prevent cheating. From now on, your times will be saved permanently to our servers and go through a robust anticheat. Top leaderboard times may take some time as they have to be manually reviewed and accepted. Submitting an illegitimate speedrun will cause you to get banned!",
        image: 'images/leaderboards.jpg',
        links: [
            { label: 'See the leaderboards', url: '../leaderboard/' }
        ]
    },
    {
        title: 'DASH Parkour: Mega Multiplayer',
        date: '2026-11-24',
        description: "The Mega Multiplayer update for DASH Parkour is here! It brings many multiplayer bug fixes, so parties, spectating and races all run smoother than ever.\n\nThere are also 2 brand-new modes. In RELAY, you race in teams of two: when your runner falls, their teammate takes over right where they left off. In FREEZE, it's red light, green light: the Parkour Master is watching, and if you move on a red light, you're out!\n\nOn top of that, we've added countless skin animations and updates, so every skin looks better than ever.\n\nWe are hard at work on our first Unity game: Funny Physics 3D! It should be releasing in the next month, so look out for that!",
        image: 'images/dash-mega-multiplayer.png',
        games: ['dash-parkour']
    },
    {
        title: 'Welcome to the new DK website!',
        date: '2026-11-09',
        description: "We rebuilt digitsandkineto.com from the ground up! The homepage now has every one of our games in one place, and each game gets its own page with a banner, description and play button.\n\nWe also released DASH Parkour 1.1 with multiplayer, and we're hard at work on our first Unity game. We'll post progress here as it happens, so check back soon!",
        image: '../assets/img/studio-banner.jpg',
        games: ['dash-parkour'],
        links: [
            { label: 'Try DK Converter', url: '../dkconverter/' },
            { label: 'Read our story', url: '../about/' }
        ]
    }
];
