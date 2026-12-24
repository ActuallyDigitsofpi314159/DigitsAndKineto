/* ==========================================================================
   GAME PROFILE — Aero 2000
   Every path below is relative to this folder.
   Upcoming: the page has a countdown to release day, and unlocks by itself on
   Jan 11 (the play line is there). The game page itself (/aero-2000/) is locked
   until then too: it sends visitors back here and checks the server's clock.
   ========================================================================== */
DKGames.register({
    title: 'Aero 2000',
    shortDescription: 'A Classic Arcade Game',
    description: "Fly the Aero 2000 in this visually stunning pixel art adventure! Venture through three distinct worlds as you take down King Origma and his army. Featuring an epic final boss and a post-game Endless Mode.",
    color: 'rgba(32, 236, 255, 1)',    // main color: play button, accents
    cover: 'cover.png',           // square cover art (homepage buttons)
    banner: 'banner.jpg',         // wide banner (game page top)
    logo: 'logo.png',             // shown top-right of the banner
    status: 'upcoming',
    release: '2027-01-11',        // (keep in step with AERO_RELEASE in /aero-2000/index.html)
    play: '../../aero-2000/'
});
