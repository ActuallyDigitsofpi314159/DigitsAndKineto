# Aero 2000: music and sound effects

Everything Aero 2000 plays, where it plays, and how it was checked. There are no audio files:
the music and the effects are synthesized live in Web Audio, in the style of an 8-bit console
sound chip (pulse waves at 12.5 / 25 / 50 %, a stepped triangle, LFSR noise, with volume, vibrato
and slides moving in 60 Hz steps).

| File | What it is |
|---|---|
| `audio/aero-audio.js` | The music engine: the chip voices, the mixer (pause muffle, ducking, level, a soft limiter) and the player (sections, layers, changes on the beat or bar, `react()` to game states). The player is the one from DASH Parkour, adapted. |
| `audio/aero-music.js` | Every song, written as note text, plus the composing helpers. |
| `index.html`, section "sound (8-bit style)" | The sound effects (`SFX`, `SFX_LEVEL`), all at matched loudness. |
| `index.html`, section "music" | The glue: `aeroMusicTrack()` picks the song, `aeroMusicState()` tells it what is happening, and `aeroMusicTick()` runs both once a frame, with pause, mute and the beam's hum. |
| `_sound-test/aero.html` (repo root, not published) | The team's sound test: every song, section, state and effect, a boss-fight walkthrough with its effects, at the game's levels. Open it with `python3 -m http.server 8000` from the repo folder, then go to `http://localhost:8000/_sound-test/aero.html`. |

## The motifs

All the music is built from Kineto's motifs (110 BPM originals). DASH's motifs are not used.

| Motif | Notes | Used in |
|---|---|---|
| Aero 2000 motif | E · C · E · D (mi do mi re) | every song and jingle |
| Aero 2000 Theme | the motif + C · C D C B♭ | Title, Briefing, Homecoming, Endless, the Mega Nova moment (kept for these, to stay special) |
| Adventure motif | E · E · F E D E · E D | Title (B), Briefing, Applac, Xeno, Homecoming, Endless |
| Origma motif | A · F♯ · A · F♯ | Origma (phase 1), the King's EMB alarm |
| King of Aura motif | B♭ · B · B · G | Daquo (hints only), the transformation, the King of Aura |
| Origma Theme | the Aura motif + B · B♭ · A · B♭ | the King of Aura |

## Songs

The late-80s "expansion" voice (a stepped saw) is used only in the Title (its A2 section), the
transformation's King reveal, and the King of Aura fight with its Mega Nova finish.

| Song (id) | Plays | Key, tempo | Sections (loop order) | Follows the game |
|---|---|---|---|---|
| Title Theme (`title`) | the title screen (starts at the first key press or tap: browsers need one before any sound) | C major, 110 | intro → A → B → A2 → B → A2 … | — |
| Briefing (`briefing`) | the intro cutscene (Derek and Hunter) | C major, 92 | A → B (loops), no drums | — |
| Applac Galaxy (`applac`) | World 1, from its name card through every wave | F major, 140 | intro → A → A2 → B → C → A … | — |
| Xeno Nebula (`xeno`) | World 2 | G major / E minor, 150 | intro → A → B → A2 → A … | — |
| Daquo Quasar (`daquo`) | World 3's waves and the boss briefing before Origma | G minor, 124 | intro → A → B1 → B2 → B3 → A2 → A … (B1–B3 end on a 7/8 bar) | — |
| Origma (`boss1`) | from the FINAL WAVE banner through phase 1 (also on CONTINUE: BOSS and on retry) | F♯ minor, 164 | intro → A → B → C → A … | layer `hi` (a racing arpeggio and crashes) under half health |
| The transformation (`bossCut`) | from the explosion that ends phase 1 through the King's dialogue | 90 | fall → dark, void → voidHold, king → hold | `cut`: fall (start), void (0:03.8), king (0:07.0), talk (0:10, or at once on Esc skip) |
| King of Aura (`boss2`) | from AURA STORM 1 to the end of the fight | G minor → C major, 172 | intro → A → B → C → A …, then mega → hero → end | see "The boss fight" below |
| Homecoming (`finale`) | the ending cutscene (landing, dialogue, helmet) | C major, 100 | A → B (loops), then end (4 bars) | `fin`: black or score (also Esc) → its last line, the Adventure motif, and a C major chord |
| Endless (`endless`) | Endless mode | D major, 150 | intro → A → A2 → B → B2 → A … (Adventure 16 bars, Theme 16 bars) | — |

### The boss fight (`boss2`)

| Game moment (`BF.stage`) | State sent | Music |
|---|---|---|
| rain1, rain2, rain3 (AURA STORM) | `boss: 'rain'` | the main loop |
| nova (NOVA WALL) | `boss: 'nova'` | + rising arpeggios (layer `nova`), on the beat |
| emb (ELECTROMAGNETIC BOMBARDMENT) | `boss: 'emb'` | + an Origma-motif alarm and snare rolls (layer `emb`), on the beat |
| chrono (CHRONO DILATION) | `boss: 'chrono'`, `chrono: chronoOn` | while the Chrono Capsule is on: half-time drums (layers `drums` off, `half` on), on the same beat grid |
| mega, waiting for A (HE IS DEFENSELESS!) | `boss: 'mega'` | section `mega` at the next bar: a G pedal and a building snare roll |
| mega, charging | `boss: 'charge'` | a riser, and `mega` on the next beat if it wasn't there yet |
| mega, beam firing | `boss: 'fire'` | section `hero` on the next beat: the Aero 2000 Theme in C major, every voice (4 bars at full tempo, about 5.6 s) |
| dead (explosions), then gone (golden explosion) | `boss: 'dead'` / `'gone'` | the Theme plays on; its G resolves to C at the golden explosion (section `end`, which rings and fades). The song ends there; Homecoming starts with the ending |

### Jingles

| Jingle (id) | Plays | Length |
|---|---|---|
| World Clear (`worldclear`) | the outro after World 1 and World 2's last wave. It plays to its end over the next world's name card; that world's song starts right after. (World 3 has no World Clear: the boss's end chord and Homecoming close it.) | 3.6 s |
| Game Over (`gameover`) | as the skull lands on the Game Over screen (the music stops when the ship is destroyed) | 8 s |
| New Best (`newbest`) | Endless only: with the "NEW RECORD!" line, instead of Game Over (so the two never overlap). It is also the "Endless new best" sound: one sound, not a jingle plus an effect on top | 2.2 s |

## Sound effects

All 22 original effects are kept as they were. Nine were added with the soundtrack (marked
**new**); the first three replace the shared `ability` sound when a power turns on, and `ability`
stays as the sound of switching powers in the boss fight.

| Effect | Plays when | Level |
|---|---|---|
| `shoot` | the Aero 2000 fires | 3.273 |
| `hit` | a shot hits an enemy; the Nova Cannon's beam (every 4 frames); a NOVA WALL block breaks | 1.245 |
| `hurt` | the ship takes damage | 0.355 |
| `die` | the ship is destroyed | 0.216 |
| `pickup` | a repair pod; HULL REPAIRED in the cutscene; the helmet in the ending | 1.698 |
| `block` | a shot blocked (shield, Nova Wall); a locked title button | 4.416 |
| `ready` | AURA READY; loading finished | 0.902 |
| `surge` | AURA SURGE before each King attack | 1.349 |
| `ability` | switching powers mid-use (King of Aura fight only) | 0.861 |
| **`nova`** (new) | the Nova Cannon turns on (A) | 0.743 |
| **`shield`** (new) | the shield turns on (S) | 1.66 |
| **`chrono`** (new) | the Chrono Capsule turns on (D): a slowing glide, then a tick-tock | 0.86 |
| `eshoot` | an enemy or boss shot | 6.607 |
| `charge` | an enemy charges; the helmet in the ending | 4.169 |
| `zap` | an EMB bolt | 2.455 |
| `boom` | an enemy explodes; the King's death explosions; the landing | 0.204 |
| `bigboom` | the big explosions (Origma defeated, the King appears, the King's death, the golden explosion) | 0.148 |
| `warn` | AURA STORM begins; an EMB bolt coming from behind | 1.641 |
| **`wallbreak`** (new) | the NOVA WALL is broken (with `clear`); before, this was a plain `boom` | 0.235 |
| `transform` | entering the aura void | 1.995 |
| **`reveal`** (new) | the King of Aura's title card (0.2 s after he appears) | 1.966 |
| `megacharge` | the Mega Nova charges | 2.213 |
| `megafire` | while the Mega Nova fires (every 8 frames) | 0.403 |
| **`beam`** (new, held) | a low hum held for as long as the Mega Nova beam fires; it stops on pause, mute, or when the beam ends (`SFX.hold`) | 1.1 |
| `blip` | next / select in dialogue and menus | 2.163 |
| `type` | text typing out | 17.783 |
| `wave` | the wave banner | 1.365 |
| `clear` | wave clear; ATTACK BROKEN | 1.445 |
| **`pausein`** (new) | the pause menu opens (P, Esc, the pause button) | 1.469 |
| **`pauseout`** (new) | the pause menu closes | 1.469 |
| **`thrust`** (new) | the ship's thrusters as it lands in the ending: a soft puff every 6 frames, fading as it slows | 0.26 |

## Levels and mixing

* **Effects:** each effect's level is set so its loudest 100 ms (K-weighted) comes out the same:
  about -34.6 LUFS on one channel. The nine new ones were measured the same way. `thrust` and
  `beam` last for seconds, so they sit about 3.5 dB lower (-38). Re-measured 2026-12-24: all 22
  originals within 0.1 dB (`bigboom` and `ability` 0.7 lower, from their random noise).
* **Music:** `AeroMusic.level` = **0.125**. The first mix (0.033) was too quiet in play, so on
  2026-12-24 it went to 3x (0.099), then a little louder again (0.125): +11.6 dB in all. On the
  same scale the songs average about -32.4 LUFS (-31.7 to -33.1), a little above an effect's
  loudest 100 ms. The music's own loudest 100 ms (the Title) is about -26.4, and its sample peaks
  stay under -13 dBFS. The soundtrack keeps its own balance: the songs are within 1.4 dB of each
  other, the jingles -31.8 to -32.8, and the intro cutscene's music (Briefing) is about 3 dB
  softer (-35.2). (The 0.033 measurements + 11.6 dB; 0.099 was re-measured and matched.)
* **Pause:** the music drops to 45 % and is muffled (low-pass 900 Hz).
* **Sound settings (pause menu):** MUSIC on/off (N) and SOUND FX on/off (F), each on its own; M turns
  all sound on or off. They're kept for the next visit (localStorage `aero2000_music`, `aero2000_sfx`).
* **Ducking:** the music dips under Origma's defeat explosion (50 % for 0.8 s) and the golden
  explosion (35 % for 0.7 s). It doesn't dip under the King's reveal or the Mega Nova beam: the
  music is the moment there.
* **Hidden tab:** the game pauses and the music's audio sleeps until the tab is back.

## How it was checked (2026-12-24)

* `node --check` on both audio files; 0 song warnings (bar lengths, section fits).
* Every note against the bass checked for clashes. A pitch detector on the Title's melody and
  bass found every note within 4 cents of the written notes.
* Loudness of every song, jingle and effect (above). No clipping anywhere.
* The real game in muted headless Chrome, with the scores server stubbed out: 57 checks, all
  passing:
  * every scene → its song (title, briefing, each world, World Clear held over the name card,
    Game Over, retry, the boss banner, CONTINUE: BOSS, Endless, New Best vs Game Over)
  * Origma's half-health layer
  * the cutscene's sections against its timing: void → king 3.18 s apart (the picture: 3.17 s)
  * every King of Aura state, including the Chrono half-time on and off, the riser, mega → hero → end
  * the beam's hum on, stopping on pause and back after it, off at the end
  * Homecoming's last line
  * pause, mute and quitting, with no music left over
  * muted through the cutscene, the music comes back in step with the picture
  * every new effect at its moment
* Performance during the King of Aura fight (the busiest song): the music used 3.4 ms of main
  thread a second (about 0.3 %), never more than 4.3 ms at once; frames stayed at 16.7 ms.

## Checklist

Done:
- [x] 13 songs and jingles, approved by the user from the renders (Downloads/Aero-2000-Soundtrack, 2026-12-24)
- [x] Wired into the game: every scene, the boss fight's states, the cutscene's timing, the ending
- [x] The nine new effects, measured to match
- [x] Pause muffle, mute, ducking, hidden tab
- [x] Sound test page (`_sound-test/aero.html`)
- [x] Tests (above) and the mix measured

Outstanding:
- [ ] Listening in the real game, with the effects, by the team (the mix was measured, not heard:
      tell us if the music should be louder or softer; it's one number, `AeroMusic.level`)
- [ ] Not tried yet on a real phone or tablet, or in Safari or Firefox (tested in desktop Chrome)

Changed from the plan, on purpose:
- The Mega Nova's hero Theme is 4 bars at full tempo (not half-time): the beam and the explosions
  last only 5.6 s.
- The transformation follows the cutscene's own timing, so a slow frame or Esc can't put the music
  ahead of the picture.
- No music dip under the laser: the hero Theme is the laser moment; the beam's hum sits under it.
- The Endless new best is one sound (the New Best jingle), not a jingle and an effect.
