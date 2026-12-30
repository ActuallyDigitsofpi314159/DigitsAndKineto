# Platformer Engine (test site only)

`digitsandkineto.com/test/platformer/`: Digitsofpi & Kineto's Platformer Engine with saved games and parties.

- `engine.js`: the Khan Academy program, unchanged, wrapped in `window.DKPlatformer`, with a few lines at the end (`dkSketch.pe`) for the page.
- `site.js`: the menus (Build, Play), pause menu, party modes (Together, Race, Relay, Freeze, Build together), chat, touch buttons and admin tools. Anything from a save or another player goes through `clean` first, and is never put on the page as HTML.
- Accounts and saves: `assets/dk-scores.js`, save name `dkpe`.
- Shared games: `/api/pe/...` on the accounts server (`dash-server/scores-pe.js` in Dash-Parkour). Until that is on the server, the page says shared games aren't there yet.
- Parties: `DKMP.game` from `assets/dk-multiplayer.js`, app tag `dkpe`, with `maxFrom` so a changed game can't send huge messages.
- Admin tools show for the `dev` role. Like any browser game, a player who changes their own copy can cheat in their own game.
