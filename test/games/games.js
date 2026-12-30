/* ==========================================================================
   GAME LIST — edit this file to change the homepage.

   featured : folder name of the game shown in the big "featured" spot.
   latest   : folder names of our newest games, shown in a smaller "NEW" strip
              attached under the featured one (the featured game stays). Leave it
              empty ([]) and the strip doesn't show. e.g. latest: ['wumpus-hunt']
   order    : every game, in the order it appears on the homepage.
              - A string is a folder inside /games (it must contain game.js).
              - An object with `placeholder: true` shows a "coming soon" card.
                Replace it with the folder name once that game has a folder.
                Add `release` to say when, shown as "Coming ___":
                  release: '2026-12-20'   -> Coming Dec 20
                  release: '2026-12'      -> Coming December
                  release: 'this winter'  -> Coming this winter
                Leave it out (or let the date pass) for "Coming soon".

   UPCOMING GAMES (a full page with a countdown, unlocks on release day):
   make a normal game folder and add to its game.js
     status: 'upcoming', release: '2026-12-20', play: '...' (optional)
   then list the folder name here. See "Upcoming games" in README.md.

   ADDING A GAME
   1. Copy games/dash-parkour/ to games/<new-folder-name>/
   2. Edit the new game.js (title, descriptions, color, play link)
   3. Replace cover.jpg, banner.jpg and logo.png
   4. Add "<new-folder-name>" to `order` below
   ========================================================================== */
window.DK_GAMES = {
    featured: 'dash-parkour',
    latest: ['platformer', 'aero-2000'],
    order: [
        'dash-parkour',
        'aero-2000',
        'path-of-light',
        'maze-man-2',
        'wumpus-hunt',
        'generic',
        'fph',
        'platformer'
    ],
    // cards after the games in "All games" that aren't games
    more: [
        { title: 'DK Code Lab', shortDescription: 'Make your own games and art, and share them', page: 'codelab/', cover: 'assets/img/codelab-cover.svg', color: '#8b7cf6' }
    ]
};
