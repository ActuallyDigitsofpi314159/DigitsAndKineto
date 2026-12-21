/* ==========================================================================
   GAME PROFILE — DASH Parkour
   Every path below is relative to this folder.
   ========================================================================== */
DKGames.register({
    title: 'DASH Parkour',
    shortDescription: 'A Speedy, Precise Platformer',
    description: "Embark on an epic 2D platforming adventure packed with tight jumps, deadly traps, challenging enemies, and thrilling boss battles! Explore multiple unique areas, dodge lava and spikes, overcome increasingly difficult challenges, and unlock awesome character skins along the way. With nearly TWO HOURS of gameplay, powerful bosses to defeat, and an epic final boss battle waiting at the end, there's a massive adventure ahead! Do you have what it takes to conquer every challenge and become the ultimate Parkour Champion?",
    color: 'rgb(235, 0, 0)',      // main color: play button, accents
    cover: 'cover.jpg',           // square cover art (homepage buttons)
    banner: 'banner.jpg',         // wide image across the top of the game page
    logo: 'logo.png',             // optional: shown top-right of the banner
    play: '../../dash-parkour/',   // the playable game
    // [2026-12-16] an event going on in the game (optional): the tag over its card on the
    // homepage, and a notice on this game's page
    event: {
        tag: 'EVENT ACTIVE!',
        title: 'Dashing All the Way!',
        text: 'The holiday event is on: Santa Parkour Master has hidden presents all over the Parkour Challenge. Find them all to win the Santa Dash costume!',
        from: '2026-12-21', // shown from Dec 21 (the game's event start) ...
        to: '2027-01-02'    // ... until the end of Jan 1 (the game's event end)
    }
});
