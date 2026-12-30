# Platformer Engine (test site only)

`digitsandkineto.com/test/platformer/`: Digitsofpi & Kineto's Platformer Engine with saved games and parties.

- `engine.js`: the Khan Academy program, unchanged, wrapped in `window.DKPlatformer`, with a few lines at the end (`dkSketch.pe`) for the page.
- `site.js`: "My games" and "Play together". Anything from a save or another player goes through `cleanGame` / `cleanPlayer` first, and is never put on the page as HTML.
- Accounts and saves: `assets/dk-scores.js`, save name `dkpe`. Until the accounts server lists `dkpe` in `SAVE_GAMES` (Dash-Parkour repo, `dash-server/scores-server.js`), games are kept in this browser only.
- Parties: `DKMP.game` from `assets/dk-multiplayer.js`, app tag `dkpe`. The host's game is played by everyone; you can stand on each other's heads. Coins, doors and enemies are each player's own.
