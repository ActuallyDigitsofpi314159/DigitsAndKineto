/* MADE FROM platformer-engine.js (and a few lines at the end that let the page talk to it).
   Digitsofpi & Kineto's Platformer Engine. Please do not remove or change credit. */
window.DKPlatformer = function (dkSketch) {
with (dkSketch) {
/** After over a year of development, we proudly present to you...



              Digitsofpi & Kineto's
  ___ _      _ _____ ___ ___  ___ __  __ ___ ___ 
 | _ \ |    /_\_   _| __/ _ \| _ \  \/  | __| _ \
 |  _/ |__ / _ \| | | _| (_) |   / |\/| | _||   /
 |_| |____/_/_\_\_|_|_|_\___/|_|_\_|__|_|___|_|_\
           | __| \| |/ __|_ _| \| | __|          
           | _|| .` | (_ || || .` | _|           
           |___|_|\_|\___|___|_|\_|___|          



Please do not remove or change credit.

made using Digitsofpi & Kineto (@digitsofpi314159)'s platformer engine, linked here:
https://www.khanacademy.org/computer-programming/dks-platformer-engine-official-release/4621932626034688


We created a video tutorial that makes using this engine a breeze. The video also goes in-depth on the mechanics of the engine, so it is highly recommended for all users.

    https://www.youtube.com/watch?v=jlqLmDSbUco


Credits [
Huge credit to WingFeather (@jannerwingfeather) for helping me patch numerous bugs, brainstorming, and spike collision!

Animator101 (@A49327) - Patching bugs
Jacob - Inspiration for this engine
ChatGPT - Logical assistance
]

TODO[

]

bug tracker
[
List of known bugs. Activly working to patch. If you find any that are not listed below, let me know.

GAMEPLAY BUGS:
- none
EDITING BUGS:
- none

]

Current Version - 1.1.27

Patch Notes
[


10/23/24 - released beta version

10/24/24
v0.0.1
  - changes to coloring of portal
  - simplified code
  - added clearer instructions and comments

10/25/24
v0.0.2
  - added adjustable amount of tutorial levels
  - cleaned up comments
  - reducecd lag some
  - made debug text larger
  - I patched some bugs
  - credit to Animator101 (@A49327) for helping me patch some bugs

10/28/24
v0.0.3
  - Changes to background for less lag

10/30/24
v0.1.0
  - changes to text
  - reduced lag
  - added editing mode
  - added fonts
  - upgraded graphics
  - added trampolines

11/6/24
v0.2.0
  - added trampolines
  - fixed hitboxes for lava
  - added automatic respawn
  - FINALLY made it so i dont got to reset program every time i update map

11/7/24
v0.3.0
  - massive debug with WingFeather (@jannerwingfeather)
  - WingFeather (@jannerwingfeather)'s triangular collisions for spikes


11/14/24
v0.3.1
  - patched bug involving enemies 

11/19/24
v0.4.0
  - updated editing mode and added more customizability

11/25/24
v0.5.0
  - Made all graphics 2 right triangles instead of a plain color

4/29/25
v0.6.0
  - added grid to editing mode
  - made a varible "gameComplete" to toggle editing features
  - patched various bugs
  - changed keybinds and made it more clear and easy to make levels
  - added water o:

4/30/25
v0.7.0
  - added block placement in levels

4/31/25
v0.8.0
  - added print level to print levels

5/1/25
v0.9.0
  - made it so you can place different blocks
  - added right click to remove

8/16/25
  - released bug report

8/17/25
v0.9.1
  - removed signs due to me being to lazy to fix a bug
  - a sign is now a player spawn

9/1/25
v0.9.2
  GUYS ITS KINETO YAAAAA
  - added signs back in (worked on them for like a week)
  - fixed sign bugs
  - finished player spawn

9/2/25
v0.9.3
  - minor bug fixes
  - finished signs
  - made it so that it prints all levels + signs

9/6/25
v0.9.4
  - finally finished sign
  - hold jump button to go higher
  - ice is added (brrrr)

9/16/25
v0.9.4.1
  - been debugging all week
  - slime is added
  - i didn't make it 0.9.5 bcs we haven't really done much else

11/29/25
v0.9.5
  It's been a while (we were in P&K)
  - signs broke again after v0.9.4.1 so i FINALLY fixed them now (after a month)
  - hopefully for the last time hehe
  - added enemies and moving platforms back in
  
11/30/25
v0.9.5.1
  - added ladders
  
12/1/25
v0.9.5.2
  - added cannons
  - full bug report release (the grind begins)

12/17/25
v0.9.5.3
  - fixed some collision bugs

12/27/25
v0.9.5.4
  - fixed sign typing
  - started on moving platform bugs
  
12/28/25
v0.9.6
  - fixed moving platforms
  - moving on to gameplay related bugs and ui improvements

12/28/25 
v0.9.6.1
  - Fixed almost all UI-related bugs
  - Fixed parallax so it actually works

12/29/25
v0.9.6.2
  - Added cultling to improve speeds on slow devices
  - Bug fixes
  
12/31/25
v0.9.6.3
  - Bug fixes
  
1/6/26
v0.9.7
  - HAPPY NEW YEAR GUYSSS
  - Fixed super jump/trampoline bug
  - All major bugs gone
  - Ladders moved to post-launch content because of a weird bug
  - Fixed printing bug
  - Added particles
  
1/7/26
v0.9.7.1
  - Cannon rotation updates
  
1/9/26
v0.9.7.2
  - Fixed 1 bug

1/12/26
v0.9.8
 - Finished YouTube video
 
1/13/26
v0.9.9
 - Fixed all bugs
 - Finishing touches
 - RELEASING TOMORROW!!!

1/14/26
v1.0.0
 - Added thumbnail
 - After over a year of development...
 - This project is finally finished

12/29/26
v1.1.0
 - All new graphics, menus, editor and thumbnail
 - 7 backgrounds, 6 player colors and 6 level templates
 - New blocks: checkpoint, crumbly block, crate, ladder, plank, conveyor belts,
   coin, key, door and up/down platform
 - Rewrote collisions and moving platforms
 - Blocks are drawn from saved images, and only the ones on screen
 - Undo, zoom, editable signs, and a tour
 - Levels made in older versions still work

v1.1.1
 - Delta time: the game runs at the same speed at any frame rate
 - Widescreen: the game fills whatever canvas size you pick

v1.1.2
 - Settings page (press O, or the gear button)
 - All art and UI redrawn in the engine's original style. The hands are back in the thumbnail!
 - Lots of new animations
 - New background: Arcade
 - New title screen and thumbnail

v1.1.3
 - Simple, flat art. Everything is made of squares and right triangles, even the letters
 - New backgrounds and menus

v1.1.4
 - Conveyor belts are smooth, and their arrows move exactly as fast as they carry you
 - The mouth opens and closes smoothly, and he gets ready to eat coins
 - Frame rate slider, from 30 to 240 or unlimited
 - Graphics settings
 - New blocks: teleporter, fan, saw, jump ring, switch, red and blue blocks, coin door
 - New templates: Gadgets and Switches
 - Editor: Q picks the block under the mouse, F plays from the mouse, hold Shift to
   fill a box, and Shift+Z to redo
 - Jumping is more forgiving at ledges, when landing, and when you clip a corner
 - Particles, liquids and squishing are smooth at any frame rate
 - Ground and liquids are drawn in big pieces instead of block by block
 - Crumbly blocks grow back
 - Fixed losing power-ups you got before a checkpoint
 - Fixed keys working behind open menus

v1.1.5
  - See-through water, and you can hop out of it
  - Speed from ice carries through your jumps
  - You can stand and jump on other players' heads (on the website)
  - Win screen and checkpoint message no longer overlap anything

v1.1.6
  - The smile is back
  - Sharper blocks, smoother waves, and new dust, jump and checkpoint art
  - Teleporters have an animation, and pausing stops everything
  - Q pauses. The block picker in the editor moved from Q to C
  - H shows hitboxes, X shows only hitboxes, G changes the graphics quality
  - Graphics and particles are one Quality setting
  - No more camera settings, so everyone sees the same amount of the level
  - On the website: Build and Play menus, shared games, touch controls, a party with
    modes (building levels together too) and chat, and the frame rate follows your screen
  - Hold R to go back to your checkpoint
  - On the website: the menus match the game, and the pause menu slides in from the left

v1.1.7
  - New enemies: flyers, hoppers and spikies
  - A gun (press F), bullets and endless ammo
  - Pressure plates, gates and blink blocks
  - You can drown now: watch your air
  - Noclip falls through floors, the skull is square, checkpoints send out a green ring
  - The level shrinks back when you erase its edges
  - Easier hotbar: click to add or remove, or drag
  - On the website: a new title screen with invites, NSFW tags on signs, and you have to

v1.1.8
  - Everything moves a bit faster
  - Stomps bounce you higher, especially if you hold jump
  - You can hang under slime, and a stack of slime squashes together
  - Crates slide on ice and react to slime, trampolines and crumbly blocks
  - Green enemies fall, crates and enemies no longer walk through each other
  - The gun starts empty, and each bullet pickup is one shot
  - A second gate and pressure plate, and switching blocks animate
  - Picking a block no longer changes your hotbar
    beat a game before you share it

v1.1.9
  - Smoother moving camera, characters and background
  - Solid block lettering
  - A new gun that turns around smoothly, with bullets drawn under it
  - Cannons appear in one piece when a level opens
  - On the website: a new title screen with Play, Build, Settings and Multiplayer

v1.1.10
  - Lots of new blocks: dash crystals, gravity flippers, barrels, grapple points,
    ziplines, bubbles, clouds, honey, one-way walls, balloons, magnets, mirrors,
    bombs, blue and green keys, timed spikes, icicles, crushers, lasers,
    rising lava, fire bars, five new enemies and a boss
  - The inventory is sorted into tabs

v1.1.11
  - Fixes for the new blocks: clouds, crushers, ziplines, shells, barrels,
    lifted crates, mirrors, dashing, checkpoints and the editor

v1.1.12
  - A demo level with every block in it: in Play, or the New level panel
  - You stand down in clouds now, and a row of them sinks together
  - New crushers, and the boss shows its real size while building
  - The inventory is one scrolling list
  - Bombs stay gone once they've blown
  - Pressure plate B is gone. Gate B is the reverse of the gate
  - Fixed ziplines flinging you out of the level after a grapple
  - A lava line stops at solid blocks

v1.1.13
  - The ghost is now a wisp: it goes dim and shuts its eyes while you look
  - Signs in the demo level stand on the ground
  - The shell enemy is gone. Old levels get a walker instead
  - A test bot in the developer tools: stand, copy, follow or wander

v1.1.14
  - Race, Freeze and Relay: you pass through other players, who look faded
  - Together: one level for everyone. Coins, keys, doors, switches, broken blocks,
    enemies, crates, lifts and checkpoints are shared

v1.1.15
  - Wisps, chasers and cannons go for the nearest player; icicles, lava lines and
    bombs react to anyone; two people sink a cloud twice as fast

v1.1.16
  - Stacked slime wobbles no more than a single block
  - Honey blocks join up without seams

v1.1.17
  - Slime is bouncy to land on, and easier to jump from than before
  - Joined slime wobbles as one, without seams
  - The blinking spikes slide in and out
  - One-way walls have their bar on the side that stops you
  - Magnets show where they reach. Balloons pop if you jump on them
  - The level with every block is the tutorial now, and you can open it in the editor

v1.1.18
  - The website's menus look like the game, and its top bar is gone

v1.1.19
  - Ultra quality (beta): lights, shadows and glow
  - Nine new templates, and the list scrolls
  - Screens sweep open when you change between them
  - Remix other people's published games. Share is now called Publish
  - No more hairlines in lava

v1.1.20
  - One library with tabs: Discover, My levels and Party
  - Levels show a picture of themselves, and can be liked. Trending, Top and Recent

v1.1.21
  - Report a level and say why, from its card or the pause menu

v1.1.22
  - Every published level was beaten first, so "can't be beaten" is no longer a report

v1.1.23
  - Music for every background, sound effects, and volume sliders in Settings

v1.1.24
  - Sounds for the buttons inside the game, chat, players joining and leaving, and countdowns

v1.1.25
  - Fixed the game crashing when you died, and multiplayer not working, since 1.1.21

v1.1.26
  - Ultra lighting is much faster

v1.1.27
  - New original music and sound effects, made for this game
  - Audio has its own tab in Settings

]
I allow the levels in this to be used in a collection of platformer levels.
(remove that if you don't want them to be)
*/

/* Map letters, for nerds:
   r ground      b brick        g stone        i ice          z slime
   B crumbly     o plank        x trampoline   ( belt left    ) belt right
   L ladder      P side lift    v up/down lift X crate
   l lava        s spike        E enemy        c cannon       w water
   $ coin        k key          K door         C checkpoint
   j super jump  S speed        h shield       @ player       p portal
   F flyer       H hopper       N spiky        G gun          A bullets
   I endless ammo  q plate      Q gate         T U blink blocks
   t teleporter  ^ fan          a saw          O jump ring    D coin door
   ! switch      1 red block    2 blue block
   - empty       (signs are kept in signData)                              */

var MAP = [ 
    // Don't delete above this lol
    [
   "r------r",
   "r------r",
   "r-@---pr",
   "rrrrrrrr",
], // Delete the above level if you don't want to keep it.
    
    // Now in the space below, paste your levels in chronological order.
    
    
    
];

/*      Next, update this signData variable from what you were given in the print        */
var signData = [
    {sx: 140, sy: 70, sText: "Hello!", level: 0},
];

/*      Backgrounds, one per level, in order. This is printed for you too.
        Choose from: classic, sunset, forest, night, cavern, snow, volcano, arcade    */
var levelBackgrounds = ["classic"];

/*      red, blue, teal, gold, pink or cream                                          */
var playerColor = "red";

/*
Let's give your platformer a name. If it is long, type \n for a new line.
*/
var gameName = "MY PLATFORMER";

/* Once you are done with that, change false to true.
                     ||
                     ||
                     ||
                    \\//
                     \/               */
var gameComplete = false;

/*
spin off
Next, scroll down under the "About, documentation, etc. and press settings. Change both the width and the height to 600, or for widescreen, the width to 1066 and the height to 600. Press save and reload the website. And there you have it! A platformer game!

*/

// true: respawn right away. false: show a "You died" screen first.
var instantRespawn = true;

// There shouldn't be much lag, but you can press L to use simpler backgrounds.
var delag = false;

// How many of your first levels are called "Tutorial" instead of being numbered
var tutorialLevelCount = 0;

// How many times a second to draw. The game plays at the same speed either way,
// so you can raise this for 120Hz or 144Hz screens. 0 is unlimited.
var targetFPS = 60;

// Background for any level that isn't listed in levelBackgrounds
var defaultBackground = "classic";

// These are all on the settings page. Press O in the game to change them.
var settings = {
    zoom: 1.5,          // how close the camera is
    cameraSpeed: 6,     // 1 to 10
    particles: 1,       // 0 for none, 0.5 for some, 1 for lots
    shake: true,        // shake the screen
    dots: true,         // the connected dots in the background
    waves: true,        // moving water and lava
    wobble: true,       // blocks that bounce, float and pop in
    grid: true,         // the grid in the editor
    showFPS: false,
    timer: false,       // show how long you have been playing
    ultra: false        // (beta) real lights and shadows
};


/* =====================================================================
   That's everything you need to change. The engine starts here!

   1. Setup        2. Art         3. Blocks       4. Level loading
   5. Physics      6. Gameplay    7. Drawing      8. Editor
   9. UI          10. Thumbnail  11. Intro       12. Screens & input
   ===================================================================== */


// ============================== 1. SETUP ==============================

var T = 35;                 // size of a grid block
var fl = Math.floor;

/*  Screen size
    The shorter side of the canvas is always 600 units, and the longer side shows
    more of the level. Menus are designed in a 600x600 square in the middle, and
    (OX, OY) is that square's top left corner.                                    */
var U = 1;                  // pixels per unit
var VW = 600, VH = 600;     // size of the view in units
var OX = 0, OY = 0;
var MIDX = 300, MIDY = 330; // where on the screen the camera's centre goes
var mx = 0, my = 0;         // mouse, in units
var measureScreen = function() {
    U = Math.min(width, height) / 600;
    VW = width / U;
    VH = height / U;
    OX = (VW - 600) / 2;
    OY = (VH - 600) / 2;
    MIDX = VW / 2;
    MIDY = VH * 0.55;
};
measureScreen();
var applyFrameRate = function() {
    if (typeof online !== "undefined" && online && online.frameRate) {
        online.frameRate(targetFPS);                // the website draws in step with the screen
        return;
    }
    frameRate(targetFPS > 0 ? targetFPS : 1000);    // 1000 is more than any browser can do
};
applyFrameRate();
// Games printed in an older version don't have these settings yet
var NEW_SETTINGS = ["waves", "wobble"];
for (var newI = 0; newI < NEW_SETTINGS.length; newI++) {
    if (settings[NEW_SETTINGS[newI]] === undefined) {
        settings[NEW_SETTINGS[newI]] = true;
    }
}

/*  Delta time
    dt is how long the last frame took, where 1 is a sixtieth of a second.
    Menus and the camera multiply by it. The gameplay always moves in steps of
    exactly one sixtieth, and runs as many steps as it needs to keep up, so jumps
    are the same height on every computer.                                        */
var dt = 1;
var stepClock = 0;          // time waiting to be played, in steps
var GAME_SPEED = 1.2;       // steps in each sixtieth of a second. Jumps keep their shape

// Moves a fraction k of the way each sixtieth of a second, at any frame rate
var ease = function(k) {
    return 1 - Math.pow(1 - k, dt);
};
// Draws something in the 600x600 square in the middle of the screen
var centered = function(drawIt) {
    pushMatrix();
    translate(OX, OY);
    mx -= OX;
    my -= OY;
    var result = drawIt();
    mx += OX;
    my += OY;
    popMatrix();
    return result;
};
var clicked = false;        // true for the one frame after a click
var pressX = 0, pressY = 0; // where that click was
var time = 0;               // sixtieths of a second since start
var worldTime = 0;          // the level's own clock, which stops while paused
var halted = false;
var jitter = function(a, b) {
    return halted ? (a + b) / 2 : random(a, b);
};

var FONT = createFont("Courier New");
var FONT_BOLD = createFont("Courier New Bold");

// The interface colours, all in one place
var UI = {
    ink: [0, 0, 0],
    panel: [18, 18, 32],
    slot: [38, 38, 60],
    line: [92, 92, 128],
    cream: [255, 255, 255],
    mute: [160, 162, 190],
    red: [240, 50, 50],
    redHi: [255, 80, 90],
    yellow: [255, 214, 60],
    green: [40, 210, 130],
    greenLow: [0, 176, 104],
    blue: [36, 104, 240],
    blueHi: [80, 150, 255],
    select: [255, 214, 60],
    blueprint: [38, 18, 78]
};

var HERO_COLORS = {
    red: [244, 44, 44],
    blue: [30, 120, 255],
    teal: [0, 200, 170],
    gold: [255, 190, 0],
    pink: [255, 90, 220],
    cream: [235, 235, 235]
};
var heroColorOrder = ["red", "blue", "teal", "gold", "pink", "cream"];
var heroColor = function() {
    return HERO_COLORS[playerColor] || HERO_COLORS.red;
};

// Every animated thing has a name here, and lerps to where it should be
var anims = {};
var glideTo = function(name, target, speed, start) {
    if (anims[name] === undefined) {
        anims[name] = start === undefined ? target : start;
    }
    anims[name] += (target - anims[name]) * ease(speed);
    return anims[name];
};
// Goes from 0 to 1, a little past it, and back
var pop = function(k) {
    k = Math.max(0, Math.min(1, k)) - 1;
    return 1 + 2.7 * k * k * k + 1.7 * k * k;
};
var mix = function(a, b, k) {
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};

// Shorthand for filling/stroking with [r, g, b]
var ink = function(c, a) {
    fill(c[0], c[1], c[2], a === undefined ? 255 : a);
};
var pen = function(c, w, a) {
    stroke(c[0], c[1], c[2], a === undefined ? 255 : a);
    strokeWeight(w);
};
// Lighten (amount > 0) or darken (amount < 0) a colour
var shade = function(c, amount) {
    var to = amount > 0 ? 255 : 0, k = Math.abs(amount);
    return [c[0] + (to - c[0]) * k, c[1] + (to - c[1]) * k, c[2] + (to - c[2]) * k];
};
// Random-looking number from 0 to 1 that is always the same for the same n
var fixedRandom = function(n) {
    var v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return v - fl(v);
};
var write = function(s, x, y, size, col, bold, a) {
    textFont(bold ? FONT_BOLD : FONT);
    textSize(size);
    ink(col, a);
    text(s, x, y);
};
var limit = function(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
};


// =============================== 2. ART ===============================

// The look of the whole engine: a square made of 2 right triangles
var twoTone = function(x, y, w, h, a, b) {
    noStroke();
    ink(a, a[3]);
    rect(x, y, w, h);
    ink(b, b[3]);
    triangle(x + w, y, x, y + h, x + w, y + h);
};

// Letters cut out of squares and right triangles, like everything else here.
// # is a square. a b c d are triangles that fill the bottom right, bottom left,
// top left and top right.
var LETTERS = {
    A: ["a#b", "#.#", "###", "#.#", "#.#"], B: ["##b", "#.#", "###", "#.#", "##c"], C: ["a##", "#..", "#..", "#..", "d##"],
    D: ["##b", "#.#", "#.#", "#.#", "##c"], E: ["###", "#..", "##.", "#..", "###"], F: ["###", "#..", "##.", "#..", "#.."],
    G: ["a##", "#..", "#.#", "#.#", "d##"], H: ["#.#", "#.#", "###", "#.#", "#.#"], I: ["#", "#", "#", "#", "#"],
    J: ["..#", "..#", "..#", "#.#", "d#c"], K: ["#.#", "#ac", "##.", "#db", "#.#"], L: ["#..", "#..", "#..", "#..", "###"],
    M: ["#b.a#", "#####", "#d#c#", "#...#", "#...#"], N: ["#b.#", "##b#", "#d##", "#.d#", "#..#"], O: ["a#b", "#.#", "#.#", "#.#", "d#c"],
    P: ["##b", "#.#", "##c", "#..", "#.."], Q: ["a#b", "#.#", "#.#", "#b#", "d##"], R: ["##b", "#.#", "##c", "#db", "#.#"],
    S: ["a##", "#..", "d#b", "..#", "##c"], T: ["###", ".#.", ".#.", ".#.", ".#."], U: ["#.#", "#.#", "#.#", "#.#", "d#c"],
    V: ["#.#", "#.#", "#.#", "d#c", ".#."], W: ["#...#", "#...#", "#a#b#", "#####", "#c.d#"], X: ["#.#", "d#c", ".#.", "a#b", "#.#"],
    Y: ["#.#", "#.#", "d#c", ".#.", ".#."], Z: ["###", ".ac", "ac.", "#..", "###"],
    0: ["a#b", "#.#", "#.#", "#.#", "d#c"], 1: ["a#", ".#", ".#", ".#", ".#"], 2: ["##b", "..#", "a#c", "#..", "###"],
    3: ["##b", "..#", ".##", "..#", "##c"], 4: ["#.#", "#.#", "d##", "..#", "..#"], 5: ["###", "#..", "##b", "..#", "##c"],
    6: ["a##", "#..", "##b", "#.#", "d#c"], 7: ["###", "..#", ".ac", ".#.", ".#."], 8: ["a#b", "#.#", "###", "#.#", "d#c"],
    9: ["a#b", "#.#", "d##", "..#", "##c"], "&": ["a##.", "#...", "d###", "#.#.", "d#c."], "'": ["#", "c", ".", ".", "."],
    "!": ["#", "#", "#", ".", "#"], "?": ["##b", "..#", ".#c", "...", ".#."], ".": [".", ".", ".", ".", "#"],
    "-": ["..", "..", "##", "..", ".."], ":": [".", "#", ".", "#", "."], "%": ["#.#", ".ac", ".#.", "ac.", "#.#"], " ": ["..", "..", "..", "..", ".."]
};
var letterOf = function(ch) {
    return LETTERS[ch.toUpperCase()] || LETTERS["?"];
};
// size is a 7th of the height
var blockWidth = function(s, size) {
    var w = -0.5, i;
    for (i = 0; i < s.length; i++) {
        w += letterOf(s.charAt(i))[0].length + 0.5;
    }
    return w * size * 1.4;
};
// Writes with blocks. (x, y) is the top left corner.
// moveLetter(i) can return how far letter i is from its place, for animations.
/*  A letter is drawn as one outline. Every cell is a square or a triangle; edges that
    two cells share cancel out, and what's left is joined into loops.              */
var CELL_SHAPES = {
    "#": [0, 0, 1, 0, 1, 1, 0, 1], a: [1, 0, 1, 1, 0, 1], b: [0, 0, 1, 1, 0, 1], c: [0, 0, 1, 0, 0, 1], d: [0, 0, 1, 0, 1, 1]
};
var outlines = {};
var outlineOf = function(rowsOf) {
    var key = rowsOf.join("/"), edges = {}, r, c, i, s, from, to, back, loops = [], loop, start, at, path = [];
    if (outlines[key]) {
        return outlines[key];
    }
    for (r = 0; r < 5; r++) {
        for (c = 0; c < rowsOf[r].length; c++) {
            s = CELL_SHAPES[rowsOf[r].charAt(c)];
            for (i = 0; s && i < s.length; i += 2) {
                from = (c + s[i]) + "," + (r + s[i + 1]);
                to = (c + s[(i + 2) % s.length]) + "," + (r + s[(i + 3) % s.length]);
                back = edges[to] ? edges[to].indexOf(from) : -1;
                if (back >= 0) {
                    edges[to].splice(back, 1);
                } else {
                    (edges[from] = edges[from] || []).push(to);
                }
            }
        }
    }
    for (start in edges) {
        while (edges[start].length) {
            loop = [];
            at = start;
            do {
                loop.push(at.split(",").map(Number));
                at = edges[at].pop();
            } while (at !== start && edges[at] && edges[at].length);
            loops.push(loop);
        }
    }
    // one path: the first loop, then out to each other loop and straight back again
    path = loops.length ? loops[0].slice() : [];
    for (i = 1; i < loops.length; i++) {
        path.push(loops[0][0]);
        path = path.concat(loops[i]);
        path.push(loops[i][0]);
    }
    if (loops.length > 1) {
        path.push(loops[0][0]);
    }
    outlines[key] = path;
    return path;
};
// Writes with blocks. (x, y) is the top left corner.
// moveLetter(i) can return how far letter i is from its place, for animations.
var blockText = function(s, x, y, size, col, moveLetter) {
    var i, j, rowsOf, path, qy, B = size * 1.4;
    noStroke();
    ink(col);
    for (i = 0; i < s.length; i++) {
        rowsOf = letterOf(s.charAt(i));
        path = outlineOf(rowsOf);
        qy = y + (moveLetter ? moveLetter(i) : 0);
        if (path.length) {
            beginShape();
            for (j = 0; j < path.length; j++) {
                vertex(x + path[j][0] * B, qy + path[j][1] * B);
            }
            endShape(CLOSE);
        }
        x += (rowsOf[0].length + 0.5) * B;
    }
};

// Each theme is a sky (top and bottom colour), a sun or moon, two layers of scenery,
// and the colour of the ground and its top edge.
// Peaks are [middle, height, half of the width]. The scenery repeats every 600 units.
var THEMES = {
    classic: {
        name: "Classic", shape: "peaks", dots: [255, 240, 150], sky: [[10, 16, 70], [52, 112, 236]],
        far: [40, 88, 204], near: [24, 50, 146], body: [8, 10, 34], cap: [110, 170, 255],
        peaks: [[[120, 250, 190], [400, 330, 230]], [[250, 170, 170], [540, 210, 180]]]
    },
    sunset: {
        name: "Sunset", shape: "peaks", dots: [255, 236, 190], sky: [[92, 24, 110], [255, 146, 84]],
        sun: [410, 330, 190, [255, 214, 90]],
        far: [226, 92, 92], near: [156, 44, 98], body: [40, 8, 46], cap: [255, 170, 90],
        peaks: [[[160, 190, 230], [470, 130, 200]], [[60, 120, 190], [360, 90, 220]]]
    },
    forest: {
        name: "Forest", shape: "trees", dots: [230, 255, 200], sky: [[10, 84, 100], [150, 224, 160]],
        far: [70, 170, 130], near: [20, 108, 92], body: [6, 34, 36], cap: [130, 220, 100]
    },
    night: {
        name: "Night", shape: "city", dots: [220, 220, 255], sky: [[8, 8, 32], [58, 48, 130]],
        sun: [150, 130, 90, [240, 240, 255]],
        far: [46, 40, 108], near: [28, 24, 72], body: [6, 6, 20], cap: [150, 140, 250]
    },
    cavern: {
        name: "Cavern", shape: "cave", dots: [120, 255, 230], sky: [[4, 34, 48], [10, 120, 126]],
        far: [6, 84, 96], near: [4, 54, 68], body: [2, 18, 26], cap: [40, 220, 190],
        peaks: [[[90, 130, 100], [330, 180, 130], [540, 110, 90]], [[200, 100, 110], [450, 130, 90]]]
    },
    snow: {
        name: "Snow", shape: "peaks", snow: true, dots: [255, 255, 255], sky: [[74, 140, 220], [214, 238, 252]],
        far: [150, 194, 236], near: [96, 150, 212], body: [26, 52, 104], cap: [255, 255, 255],
        peaks: [[[140, 320, 210], [430, 240, 190]], [[290, 170, 170], [570, 220, 170]]]
    },
    volcano: {
        name: "Volcano", shape: "volcano", dots: [255, 190, 90], sky: [[44, 8, 26], [222, 74, 30]],
        far: [140, 30, 28], near: [84, 14, 26], body: [24, 4, 12], cap: [255, 120, 40],
        peaks: [[[60, 120, 150], [560, 140, 150]], [[140, 110, 180], [470, 80, 170]]]
    },
    arcade: {       // the bridges and ladders from the intro
        name: "Arcade", shape: "arcade", dots: [90, 230, 255], sky: [[8, 4, 24], [58, 10, 84]],
        far: [84, 12, 78], near: [150, 16, 84], body: [4, 2, 12], cap: [255, 50, 110]
    }
};
var themeOrder = ["classic", "sunset", "forest", "night", "cavern", "snow", "volcano", "arcade"];

// A circle, cut in half like the blocks
var cutCircle = function(x, y, d, col) {
    noStroke();
    ink(col);
    ellipse(x, y, d, d);
    ink(shade(col, 0.4));
    arc(x, y, d, d, 135, 315);
};
var paintSky = function(theme) {
    var th = THEMES[theme], i, c;
    strokeWeight(2);
    for (i = 0; i <= VH; i++) {
        c = mix(th.sky[0], th.sky[1], i / VH);
        stroke(c[0], c[1], c[2]);
        line(-OX, i - OY, 600 + OX, i - OY);
    }
    if (th.sun) {
        cutCircle(th.sun[0], th.sun[1], th.sun[2], th.sun[3]);
    }
    noStroke();
};
// A mountain with one fold: light on the left, dark on the right.
// Heights below 0 hang from the ceiling.
var paintPeak = function(x, h, w, col, snow) {
    var up = h > 0, base = up ? 600 : 0, top = base - h, k = 0.3;
    ink(col);
    triangle(x - w, base, x, top, x + w, base);
    ink(shade(col, up ? -0.16 : -0.1));
    triangle(x, top, x + w, base, x - w * 0.2, base);
    if (snow) {
        ink([255, 255, 255]);
        triangle(x - w * k, top + h * k, x, top, x + w * k, top + h * k);
        ink([214, 230, 248]);
        triangle(x, top, x + w * k, top + h * k, x - w * 0.2 * k, top + h * k);
    }
};
var paintGirder = function(x, y, w) {
    var i, n = 5, s = w / n;
    rect(x, y, w, 9);
    rect(x, y + 34, w, 9);
    for (i = 0; i < n; i++) {
        quad(x + i * s, y + 34, x + (i + 0.5) * s - 5, y + 8, x + (i + 0.5) * s + 5, y + 8, x + i * s + 10, y + 34);
        quad(x + (i + 1) * s, y + 34, x + (i + 0.5) * s + 5, y + 8, x + (i + 0.5) * s - 5, y + 8, x + (i + 1) * s - 10, y + 34);
    }
};
// which: 0 is the far layer, 1 is the near layer
var paintScenery = function(theme, which) {
    var th = THEMES[theme], col = which ? th.near : th.far, i, j, k, x, n, w, h;
    noStroke();
    // Everything is drawn 3 times, so it fits together at the edges
    for (j = -600; j <= 600; j += 600) {
        n = th.peaks ? th.peaks[which].length : 0;
        for (i = 0; i < n; i++) {
            k = th.peaks[which][i];
            paintPeak(j + k[0], k[1], k[2], col, th.snow);
            if (th.shape === "cave") {
                paintPeak(j + k[0] + 150, -k[1] * 1.3, k[2] * 0.8, col);
            }
        }
        if (th.shape === "volcano" && !which) {
            x = j + 310;
            ink(col);
            quad(x - 230, 600, x - 52, 270, x + 52, 270, x + 230, 600);
            ink(shade(col, -0.16));
            quad(x + 10, 270, x + 52, 270, x + 230, 600, x - 40, 600);
            ink([255, 130, 40]);
            quad(x - 52, 270, x + 52, 270, x + 62, 288, x - 62, 288);
            triangle(x - 34, 286, x + 2, 286, x - 26, 400);
            triangle(x + 14, 286, x + 38, 286, x + 34, 344);
        } else if (th.shape === "trees") {
            n = which ? 6 : 8;
            for (i = 0; i < n; i++) {
                h = (which ? 170 : 270) + 70 * fixedRandom(i + 8 + which * 30);
                paintPeak(j + (i + 0.5) * 600 / n, h, which ? 52 : 44, col);
            }
        } else if (th.shape === "city") {
            n = which ? 6 : 8;
            w = 600 / n;
            for (i = 0; i < n; i++) {
                h = (which ? 70 : 150) + (which ? 150 : 190) * fixedRandom(i * 3 + 4 + which * 30);
                x = j + i * w;
                // Every roof is cut at an angle
                ink(col);
                quad(x, 600, x, 600 - h, x + w * 0.8, 600 - h - w * 0.35, x + w * 0.8, 600);
                ink(shade(col, -0.16));
                quad(x + w * 0.5, 600, x + w * 0.5, 600 - h - w * 0.22, x + w * 0.8, 600 - h - w * 0.35, x + w * 0.8, 600);
                if (i % 2 === which) {
                    ink([255, 220, 130], which ? 230 : 110);
                    rect(x + w * 0.16, 618 - h, 10, 14);
                    rect(x + w * 0.16, 644 - h, 10, 14);
                }
            }
        } else if (th.shape === "arcade") {
            for (i = 0; i < (which ? 2 : 3); i++) {
                x = j + (which ? 60 + i * 310 : 200 * i - 20);
                h = which ? 330 + i * 130 : 170 + (i * 2 % 3) * 130;
                ink(shade(col, -0.35));
                rect(x + 96, h + 40, 8, 400);
                rect(x + 132, h + 40, 8, 400);
                for (k = 0; k < 14; k++) {
                    rect(x + 96, h + 62 + k * 26, 44, 7);
                }
                ink(col);
                paintGirder(x, h, which ? 230 : 180);
            }
        }
    }
    if (th.shape === "cave" && which) {
        for (i = 0; i < 3; i++) {
            x = 90 + i * 210;
            ink([60, 230, 200]);
            triangle(x - 12, 600, x, 535, x + 8, 600);
            ink([140, 255, 230]);
            triangle(x + 2, 600, x + 16, 556, x + 22, 600);
        }
    }
};

/*  Sprites
    Drawing shapes is slow, drawing images is fast. So every block is painted
    once, photographed with get(), and drawn as an image from then on.
    A sprite's key says how to paint it: "character|theme|open sides|variant"   */
var SPRITE_PAD = 5;
var CELL = (T + SPRITE_PAD * 2) * 2;    // pixels one sprite takes on the sheet
var bakedAt = CELL;
var sprites = {};
var spriteQueue = [];
var themeImages = {};       // the current theme's sky, far and near images
var themePreviews = {};
var loadedTheme = "";

// The colour of everything. Also used for the pieces when it breaks.
var TONES = {
    b: [[84, 88, 108], [100, 104, 126]],
    g: [[186, 190, 204], [204, 208, 220]],
    i: [[150, 218, 250], [196, 236, 255]],
    z: [[70, 200, 90], [110, 226, 110]],
    B: [[190, 82, 62], [214, 106, 78]],
    X: [[176, 112, 62], [198, 134, 80]],
    o: [[176, 112, 62], [198, 134, 80]],
    K: [[244, 184, 30], [255, 208, 80]],
    x: [[236, 40, 170], [255, 90, 200]],
    D: [[0, 150, 140], [30, 186, 168]],
    1: [[214, 44, 54], [244, 78, 78]],
    2: [[36, 96, 226], [76, 140, 255]],
    l: [[244, 92, 20], [255, 214, 80]],
    s: [[232, 234, 244], [172, 176, 198]],
    E: [[40, 170, 80], [66, 196, 100]],
    $: [[250, 190, 30], [255, 222, 96]]
};
var tonesOf = function(t) {
    var th = THEMES[themeName()];
    return t === "r" ? [th.body, shade(th.body, 0.12)] : TONES[t] || [[160, 160, 180], [200, 200, 214]];
};
// Flat ground, with a line of light where you can stand. Nothing else, so the
// things that matter stand out.
var paintSolid = function(open, col, top) {
    noStroke();
    ink(col);
    rect(-0.25, -0.25, T + 0.5, T + 0.5);
    if (open & 1) {
        ink(top);
        rect(-0.25, 0, T + 0.5, 4);
    }
};
// The top of a wave, as one smooth curve through its points. back draws it
// right to left, and start is false when the shape already has a point
var waveLine = function(x, w, steps, y, age, back, start) {
    var at = function(i) {
        return y + 2 * Math.sin(((x + w * i / steps) / T + age / 64) * Math.PI * 2);
    };
    var i, a, b, d = back ? -1 : 1, from = back ? steps : 0, gap = w / steps;
    if (start) {
        vertex(x + w * from / steps, at(from));
    }
    for (i = 0; i < steps; i++) {
        a = from + i * d;
        b = a + d;
        bezierVertex(x + w * a / steps + d * gap / 3, at(a) + (at(a + d) - at(a - d)) / 6,
            x + w * b / steps - d * gap / 3, at(b) - (at(b + d) - at(b - d)) / 6,
            x + w * b / steps, at(b));
    }
};
// A piece of water or lava, w wide and h tall. The waves line up wherever it is.
var paintLiquid = function(x, y, w, h, waves, age, col, top) {
    var layer, c, steps = Math.max(1, Math.round(w / 7));
    var water = function(c, deep) {
        ink(c, c[3]);
        beginShape();
        vertex(x, y + h);
        waveLine(x, w, steps, y + deep, age, false, true);
        vertex(x + w, y + h);
        endShape(CLOSE);
    };
    noStroke();
    if (!waves) {
        ink(col, col[3]);
        rect(x, y, w, h);
        return;
    }
    if (col[3] < 255) {
        // See-through: one coat only, so whoever is swimming stays easy to see
        water(col, 5);
        ink(top, top[3]);
        beginShape();
        waveLine(x, w, steps, y + 4, age, false, true);
        vertex(x + w, y + 7 + 2 * Math.sin(((x + w) / T + age / 64) * Math.PI * 2));
        waveLine(x, w, steps, y + 7, age, true, false);
        endShape(CLOSE);
        return;
    }
    for (layer = 0; layer < 2; layer++) {
        c = layer ? col : top;
        water(c, 4 + layer * 4);
    }
};
var LIQUIDS = {
    l: [TONES.l[0], TONES.l[1]],
    w: [[40, 140, 255, 70], [215, 245, 255, 190]]
};
var paintArrow = function(x, y, s, dir) {
    quad(x - s * dir, y - s, x, y - s, x + s * dir, y, x, y);
    quad(x - s * dir, y + s, x, y + s, x + s * dir, y, x, y);
};
var CATS = "I like cats! :3 Meow meow meow (other cat noises) purrr purrrr purrrr rEEEoWWWW :3 :3 :3 :3 look a laser pointer i am going to go chase it (pounces on laser) what where did it go huh?????? meow :3";

// The painters. Each one draws a block in a 35x35 square from (0, 0).
// Ground is flat. Things you can use or break have the diagonal cut.
var paint = {
    r: function(th, open) {
        paintSolid(open, th.body, th.cap);
    },
    b: function(th, open) {
        paintSolid(open, TONES.b[0], shade(TONES.b[0], 0.3));
    },
    g: function(th, open) {
        paintSolid(open, TONES.g[0], [255, 255, 255]);
    },
    i: function(th, open) {
        paintSolid(open, TONES.i[0], [255, 255, 255]);
        ink(TONES.i[1]);
        // one diagonal stripe that carries on into the blocks around it
        var top = open & 1 ? 4 : -0.25, end = T + 0.25;
        beginShape();
        vertex(open & 1 ? 24 : 28.25, top);
        vertex(end, top);
        vertex(end, 6.75);
        vertex(6.75, end);
        vertex(-0.25, end);
        vertex(-0.25, 28.25);
        endShape(CLOSE);
        if (!(open & 1)) {
            triangle(-0.25, -0.25, 7.25, -0.25, -0.25, 7.25);
        }
        triangle(end, 27.75, end, end, 27.75, end);
    },
    z: function(th, open) {
        paintSolid(open, TONES.z[0], TONES.z[0]);
        if (open & 1) {
            ink([170, 246, 140]);
            rect(-0.25, 0, T + 0.5, 6);
            arc(9, 5, 11, 14, 0, 180);
            arc(25, 5, 9, 8, 0, 180);
        }
    },
    l: function(th, open) {
        paintLiquid(0, 0, T, T, open & 1, 0, LIQUIDS.l[0], LIQUIDS.l[1]);
    },
    w: function(th, open) {
        paintLiquid(0, 0, T, T, open & 1, 0, LIQUIDS.w[0], LIQUIDS.w[1]);
    },
    s: function() {
        noStroke();
        ink(TONES.s[0]);
        triangle(0, T, T / 2, 2, T, T);
        ink(TONES.s[1]);
        triangle(T / 2, 2, T, T, T * 0.4, T);
    },
    o: function() {
        noStroke();
        ink(TONES.o[0]);
        rect(-0.25, 0, T + 0.5, 9);
        ink(TONES.o[1]);
        rect(-0.25, 0, T + 0.5, 4);
    },
    B: function(th, open, stage) {
        twoTone(0.7, 0.7, T - 1.4, T - 1.4, TONES.B[0], TONES.B[1]);
        stroke(96, 30, 30);
        strokeWeight(1.5 + stage * 0.6);
        line(T - 1, 5, 23, 12);
        line(23, 12, 14, 18);
        if (stage > 0) {
            line(14, 18, 2, T - 4);
            line(23, 12, 27, 25);
        }
        if (stage > 1) {
            line(14, 18, 9, 3);
            line(27, 25, 22, T - 1);
        }
        noStroke();
    },
    L: function() {
        noStroke();
        ink(TONES.o[0]);
        rect(5, 6, T - 10, 5);
        rect(5, 23.5, T - 10, 5);
        ink(TONES.o[1]);
        rect(3, -0.25, 5, T + 0.5);
        rect(T - 8, -0.25, 5, T + 0.5);
    },
    "?": function() {
        noStroke();
        ink(shade(TONES.o[0], -0.3));
        rect(T / 2 - 2.5, 20, 5, T - 20);
        twoTone(0, 1, T, 22, TONES.o[0], TONES.o[1]);
        // read this if you have really good eyes
        textFont(FONT_BOLD);
        textAlign(LEFT, TOP);
        textSize(2);
        fill(60, 30, 14);
        text(CATS, 4, 4, T - 7, 18);
    },
    // Red and blue blocks. 3 and 4 are what they look like when they are off.
    "1": function() {
        twoTone(-0.25, -0.25, T + 0.5, T + 0.5, TONES[1][0], TONES[1][1]);
    },
    "2": function() {
        twoTone(-0.25, -0.25, T + 0.5, T + 0.5, TONES[2][0], TONES[2][1]);
    },
    F: function() {
        paintEnemy(2.5, 3, 30, 30, -1, "F");
    },
    H: function() {
        paintEnemy(2.5, 3, 30, 30, -1, "H");
    },
    N: function() {
        paintEnemy(2.5, 5, 30, 30, -1, "N");
    },
    G: function() {
        paintGun(2, 9, 1, 31);
    },
    A: function() {
        paintBullets(false);
    },
    I: function() {
        paintBullets(true);
    },
    q: function() {
        paintPlate(0, 0, false);
    },
    Q: function() {
        paintGate([255, 200, 60]);
    },
    T: function() {
        paintBlink([255, 170, 40], true);
    },
    U: function() {
        paintBlink([30, 196, 190], true);
    },
    5: function() {
        paintBlink([255, 170, 40], false);
    },
    6: function() {
        paintBlink([30, 196, 190], false);
    },
    7: function() {
        paintGhost([150, 156, 190]);
    },
    Y: function() {
        paintGate(PLATE_B);
    },
    8: function() {
        paintGhost(PLATE_B);
    },
    "3": function() {
        paintGhost(TONES[1][1]);
    },
    "4": function() {
        paintGhost(TONES[2][1]);
    },
    "!": function() {
        paintSwitch(0, 0, 0);
    },
    D: function() {
        twoTone(-0.25, -0.25, T + 0.5, T + 0.5, TONES.D[0], TONES.D[1]);
        fill(0, 70, 74);
        ellipse(17.5, 17.5, 23, 23);
        cutCircle(17.5, 17.5, 16, TONES.$[0]);
    },
    t: function() {
        paintWarp(0, 0, 0);
    },
    "^": function(th, open) {
        paintSolid(open, [52, 54, 74], [150, 154, 180]);
        paintFan(0, 0, 0);
    },
    a: function() {
        var i, k;
        noStroke();
        fill(150, 154, 176);
        for (i = 0; i < 9; i++) {
            k = i * 40 * Math.PI / 180;
            triangle(17.5 + 17 * Math.cos(k), 17.5 + 17 * Math.sin(k),
                17.5 + 12 * Math.cos(k + 0.7), 17.5 + 12 * Math.sin(k + 0.7),
                17.5 + 12 * Math.cos(k - 0.35), 17.5 + 12 * Math.sin(k - 0.35));
        }
        cutCircle(17.5, 17.5, 25, [186, 190, 210]);
        fill(214, 44, 54);
        ellipse(17.5, 17.5, 9, 9);
    },
    O: function() {
        paintRing(0, 0, 0);
    },
    X: function() {
        noStroke();
        ink(shade(TONES.X[0], -0.3));
        rect(0, 0, T, T, 1.5);
        twoTone(4, 4, T - 8, T - 8, TONES.X[0], TONES.X[1]);
    },
    x: function() {
        twoTone(0, 0, T, T, TONES.x[0], TONES.x[1]);
        fill(255);
        triangle(T / 2, 9, T - 9, 19, 9, 19);
        triangle(T / 2, 17, T - 9, 27, 9, 27);
        ink(mix(TONES.x[0], TONES.x[1], 0.5));
        triangle(T / 2, 23, T - 13, 27.5, 13, 27.5);
    },
    "(": function(th, open, bare) {
        paint.belt(-1, open, bare);
    },
    ")": function(th, open, bare) {
        paint.belt(1, open, bare);
    },
    // In a level the arrows are left out, and added by drawBelts
    belt: function(dir, open, bare) {
        paintSolid(open, [52, 54, 74], [150, 154, 180]);
        if (!bare) {
            fill(255, 214, 60);
            paintArrow(9.5, 19.5, 4.5, dir);
            paintArrow(25.5, 19.5, 4.5, dir);
        }
    },
    K: function() {
        twoTone(-0.25, -0.25, T + 0.5, T + 0.5, TONES.K[0], TONES.K[1]);
        fill(70, 40, 10);
        ellipse(17.5, 14, 10, 10);
        triangle(17.5, 11, 23, 26, 12, 26);
    },
    k: function() {
        noStroke();
        ink(TONES.$[0]);
        rect(15, 15, 17, 5);
        rect(27, 19, 5, 6);
        rect(20, 19, 4, 4);
        // a ring
        noFill();
        pen(TONES.$[0], 5);
        ellipse(10, 17.5, 11, 11);
        noStroke();
    },
    $: function() {
        cutCircle(17.5, 17.5, 22, TONES.$[0]);
    },
    // The jump pad. Its 3 spinning lines are added by paintSpin
    j: function(th, open, bare) {
        cutCircle(17.5, 17.5, 24, [230, 40, 50]);
        fill(255);
        triangle(17.5, 10, 24.5, 18, 10.5, 18);
        rect(15, 17, 5, 7);
        if (!bare) {
            paintSpin(0, 0, 0);
        }
    },
    S: function() {
        noStroke();
        fill(255, 222, 60);
        triangle(20, 3, 7, 20, 18, 20);
        triangle(15, 32, 28, 15, 17, 15);
    },
    h: function() {
        noStroke();
        fill(50, 130, 250);
        beginShape();
        vertex(5, 5);
        vertex(30, 5);
        vertex(30, 18);
        vertex(17.5, 32);
        vertex(5, 18);
        endShape(CLOSE);
        fill(120, 185, 255);
        beginShape();
        vertex(5, 5);
        vertex(17.5, 5);
        vertex(17.5, 32);
        vertex(5, 18);
        endShape(CLOSE);
    },
    c: function() {
        cutCircle(17.5, 17.5, 30, [66, 70, 92]);
        paintCannonEye(0, 0, 0, 0);
    },
    E: function() {
        paintEnemy(2.5, 5, 30, 30, -1);
    },
    P: function() {
        paintPlatform(1, 10, 68, 20, -1, 0);
    },
    v: function() {
        paintPlatform(1, 10, 68, 20, 0, -1);
    },
    C: function() {
        paintFlag(0, 0, 0);
    },
    p: function() {
        paintPortal(0, 0, 0, 255);
    },
    "@": function() {
        paintHero(2.5, 2.5, 30, 30, 0, 0, heroColor());
    },
    "-": function() {
        stroke(255, 80, 90);
        strokeWeight(5);
        line(10, 10, T - 10, T - 10);
        line(T - 10, 10, 10, T - 10);
        noStroke();
    }
};

// Things that move are drawn as shapes, since there are only a few of them

var paintCannonEye = function(x, y, lookX, lookY) {
    noStroke();
    fill(255);
    ellipse(x + 17.5, y + 17.5, 14, 14);
    fill(0);
    ellipse(x + 17.5 + lookX * 3, y + 17.5 + lookY * 3, 7, 7);
};
// Closes and opens again every now and then: 0 is open, 1 is closed
var blinkNow = function(every) {
    var k = time % every;
    return k < 12 ? Math.sin(k / 12 * Math.PI) : 0;
};
// A red square with a face. blink goes from 0 (open eyes) to 1 (closed).
var paintHero = function(x, y, w, h, vx, vy, col, blink) {
    vx = limit(vx, -1.4, 1.4);          // any faster and the eyes leave the face
    vy = limit(vy, -6, 6);
    var a = w / 30, b = h / 30, r = 3.5 * a, ex = x + w / 2 + vx * a * 1.5, ey = y + h * 0.32 + vy * b / 2.5, i;
    var lid = 1 - (blink || 0);
    noStroke();
    ink(col);
    rect(x, y, w, h, r);
    ink(shade(col, -0.13));
    // the cut
    beginShape();
    vertex(x + w, y + r);
    vertex(x + w, y + h - r);
    vertex(x + w - r * 0.3, y + h - r * 0.3);
    vertex(x + w - r, y + h);
    vertex(x + r, y + h);
    endShape(CLOSE);
    for (i = -1; i < 2; i += 2) {
        if (lid < 0.2) {
            fill(0);
            rect(ex + (i * 7 - 4) * a, ey - 0.8 * b, 8 * a, 1.6 * b);
        } else {
            fill(255);
            ellipse(ex + i * 7 * a, ey, 10 * a, 10 * b * lid);
            fill(0);
            ellipse(ex + (i * 7 + limit(vx * 0.7, -2.4, 2.4)) * a, ey + limit(vy * 0.4, -2.4, 2.4) * b * lid, 5 * a, 5 * b * lid);
        }
    }
    // A half circle smile
    noFill();
    stroke(0);
    strokeWeight(2 * a);
    arc(ex, y + h * 0.61 + vy * b / 3, 14 * a, 12 * b, 0, 180);
    noStroke();
};
// A pistol in the shape of the one in "platformer with a gun": long barrel, short grip.
// Light with a dark edge, so it shows on any background
var paintGun = function(x, y, dir, long) {
    var k = long / 30;
    pushMatrix();
    translate(x + (dir < 0 ? long : 0), y);
    scale(dir * k, k);
    noFill();
    stroke(20, 22, 34);
    strokeWeight(2.5);
    arc(12, 9, 13, 13, 0, 90);          // trigger guard
    fill(196, 202, 224);
    strokeWeight(2);
    rect(4, 7, 8, 12, 1);
    rect(0, 0, 30, 9, 1);
    noStroke();
    fill(236, 240, 255);
    rect(3, 2, 22, 2);
    fill(255, 190, 40);
    rect(25, 1, 4, 7);
    popMatrix();
};
var paintBullets = function(endless) {
    var i;
    noStroke();
    for (i = 0; i < 3; i++) {
        fill(255, 200, 60);
        rect(5 + i * 9, 13, 7, 17, 2);
        fill(endless ? 130 : 200, endless ? 220 : 110, endless ? 255 : 60);
        triangle(5 + i * 9, 14, 8.5 + i * 9, 4, 12 + i * 9, 14);
    }
    if (endless) {
        noFill();
        stroke(255);
        strokeWeight(3);
        ellipse(12.5, 22, 10, 9);
        ellipse(22.5, 22, 10, 9);
        noStroke();
    }
};
var PLATE_B = [80, 200, 255];
var paintGate = function(col) {
    var i;
    noStroke();
    fill(92, 98, 128);
    rect(-0.25, -0.25, T + 0.5, T + 0.5);
    fill(150, 156, 190);
    for (i = 0; i < 4; i++) {
        rect(3 + i * 8.5, 0, 4, T);
    }
    ink(col);
    rect(0, 14, T, 6);
};
var paintPlate = function(x, y, down, col) {
    noStroke();
    fill(92, 98, 128);
    rect(x + 3, y + T - 4, T - 6, 4, 1);
    ink(col || [255, 200, 60]);
    rect(x + 6, y + T - (down ? 6 : 10), T - 12, down ? 3 : 7, 2);
};
var paintBlink = function(col, on) {
    var i;
    noStroke();
    if (on) {
        ink(col);
        rect(-0.25, -0.25, T + 0.5, T + 0.5);
        ink(shade(col, 0.3));
        ellipse(17.5, 17.5, 19, 19);
        ink(shade(col, -0.3));
        rect(16, 11, 3, 8);
        rect(16, 16, 8, 3);
    } else {
        ink(col, 150);
        for (i = 0; i < 4; i++) {
            rect(1 + i * 9, 1, 5, 2.5);
            rect(1 + i * 9, T - 3.5, 5, 2.5);
            rect(1, 1 + i * 9, 2.5, 5);
            rect(T - 3.5, 1 + i * 9, 2.5, 5);
        }
    }
};
// A square that is not happy to see you. F flies, H hops, N is spiky
var ENEMY_COLORS = {F: [146, 100, 230], H: [244, 148, 36], N: [52, 118, 98], Z: [235, 70, 70], "&": [110, 232, 214], "%": [90, 110, 200], "9": [120, 60, 150]};
// A wisp: a little flame that goes dim and shuts its eyes while you're looking
var wispHides = false;
var paintWisp = function(x, y, w, h, vx) {
    var a = w / 30, cx = x + w / 2, i, lick = wispHides ? 0 : Math.sin(time * 0.17) * 3 * a;
    var col = ENEMY_COLORS["&"], glow = wispHides ? 0.35 : 1;
    noStroke();
    ink(col, 45 * glow);
    ellipse(cx, y + h * 0.6, w * 1.35, h * 1.15);
    ink(col, 235 * glow);
    beginShape();
    vertex(cx - vx * 8 * a + lick, y - 7 * a);
    bezierVertex(cx + 3 * a, y + 4 * a, cx + 15 * a, y + 9 * a, cx + 14 * a, y + h - 11 * a);
    bezierVertex(cx + 13 * a, y + h + a, cx - 13 * a, y + h + a, cx - 14 * a, y + h - 11 * a);
    bezierVertex(cx - 15 * a, y + 10 * a, cx - 6 * a, y + 9 * a, cx - vx * 8 * a + lick, y - 7 * a);
    endShape();
    fill(232, 255, 250, 200 * glow);
    ellipse(cx + vx * 2 * a, y + h - 10 * a, 19 * a, 15 * a);
    // sparks drifting off it
    for (i = 0; i < 2 && !wispHides; i++) {
        var up = (time * 0.6 + i * 17) % 34;
        ink(col, 220 - up * 6);
        ellipse(cx + (i ? 13 : -13) * a + Math.sin(up * 0.3) * 2 * a, y + 14 * a - up * a, 3.4 * a, 3.4 * a);
    }
    for (i = -1; i < 2; i += 2) {
        fill(20, 40, 62, wispHides ? 150 : 255);
        if (wispHides) {
            rect(cx + i * 6 * a - 3.5 * a, y + h - 12 * a, 7 * a, 2 * a, a);
        } else {
            ellipse(cx + (i * 5 + vx * 2.5) * a, y + h - 12 * a, 4.6 * a, 8 * a);
        }
    }
};
var paintEnemy = function(x, y, w, h, vx, kind) {
    if (kind === "&") {
        paintWisp(x, y, w, h, vx);
        return;
    }
    var a = w / 30, ex = x + w / 2 + vx * 3 * a, i;
    var body = ENEMY_COLORS[kind] || TONES.E[0];
    noStroke();
    if (kind === "F") {
        fill(232, 224, 255);
        i = Math.sin(time * 0.35) * 5 * a;
        triangle(x + 3 * a, y + 14 * a, x - 8 * a, y + 6 * a + i, x + 3 * a, y + 23 * a);
        triangle(x + w - 3 * a, y + 14 * a, x + w + 8 * a, y + 6 * a + i, x + w - 3 * a, y + 23 * a);
    } else if (kind === "9") {
        fill(255, 205, 60);
        for (i = 0; i < 3; i++) {
            triangle(x + 4 * a + i * 8 * a, y + a, x + 8 * a + i * 8 * a, y - 8 * a, x + 12 * a + i * 8 * a, y + a);
        }
    } else if (kind === "N") {
        fill(222, 226, 240);
        for (i = 0; i < 3; i++) {
            triangle(x + i * w / 3, y + a, x + (i + 0.5) * w / 3, y - 8 * a, x + (i + 1) * w / 3, y + a);
        }
    }
    ink(body);
    rect(x, y, w, h, 2 * a);
    if (kind === "H") {
        fill(255, 232, 170);
        rect(x + 4 * a, y + h - 3 * a, 7 * a, 4 * a);
        rect(x + w - 11 * a, y + h - 3 * a, 7 * a, 4 * a);
    }
    if (kind === "%") {
        fill(225, 232, 250);        // the shield is on the side it faces
        rect(vx < 0 ? x - 5 * a : x + w - a, y - a, 6 * a, h + 2 * a, 3 * a);
    }
    ink(shade(body, -0.15));
    triangle(x + w, y + 2 * a, x + w, y + h - a, x + 2 * a, y + h);
    for (i = -1; i < 2; i += 2) {
        fill(255);
        ellipse(ex + i * 7 * a, y + 11 * a, 10 * a, 10 * a);
        fill(0);
        ellipse(ex + (i * 7 + vx * 1.6) * a, y + 12 * a, 4.6 * a, 4.6 * a);
        // angry eyelids
        ink(body);
        triangle(ex + i * 13 * a, y + 4 * a, ex + i * a, y + 4 * a, ex + i * a, y + 11 * a);
    }
    fill(0);
    rect(ex - 9 * a, y + 21 * a, 18 * a, 2.6 * a);
};
var paintPlatform = function(x, y, w, h, vx, vy) {
    var px = x + w / 2, py = y + h / 2 + 2;
    noStroke();
    fill(120, 126, 160);
    rect(x, y, w, h, 3);
    fill(220, 224, 244);
    rect(x, y, w, 4, 2);
    fill(255);
    if (Math.abs(vx) > Math.abs(vy)) {
        paintArrow(px + vx * 5, py, 4, vx > 0 ? 1 : -1);
        paintArrow(px - vx * 5, py, 4, vx > 0 ? 1 : -1);
    } else {
        triangle(px, py + vy * 5, px - 8, py - vy * 4, px + 8, py - vy * 4);
    }
};
// Before you reach it, a grey flag hangs from the pole. Then it turns green and flies
var paintFlag = function(x, y, on) {
    var up = pop(on || 0), wave = Math.sin(time * 0.1) * 2 * up;
    var col = mix([150, 156, 186], [50, 210, 120], limit(up, 0, 1));
    var tipX = x + 20 + 12 * up + wave, tipY = y + 19 - 8 * up + wave;
    noStroke();
    fill(230, 232, 244);
    rect(x + 7, y + 2, 3.4, T - 2);
    ellipse(x + 8.7, y + 3, 6, 6);
    rect(x + 3, y + T - 4, 11.4, 4, 1);
    ink(col);
    triangle(x + 10.4, y + 5, tipX, tipY, x + 10.4, y + 19);
    ink(shade(col, -0.18));
    triangle(x + 10.4, y + 19, tipX, tipY, x + 10.4, y + 13);
};
// near: 0 when the player is next to it, 255 when they are far away
var paintPortal = function(x, y, t, near) {
    var px = x + T / 2, py = y + T / 2, i, k = 1 - near / 255;
    var col = mix([255, 200, 60], [255, 255, 255], k * 0.7), d = T - 3 + k * 4;
    noStroke();
    ink(col, 50 + 50 * k);
    ellipse(px, py, d + 10 + 2 * Math.sin(t * 0.07), d + 10 + 2 * Math.sin(t * 0.07));
    fill(20, 14, 40);
    ellipse(px, py, d, d);
    noFill();
    for (i = 0; i < 3; i++) {
        pen(col, 3.4);
        arc(px, py, d - i * 10, d - i * 10, t * (3 - i * 0.8) + i * 70, t * (3 - i * 0.8) + i * 70 + 200);
    }
    noStroke();
};
// An outline of a block that isn't there right now
var paintGhost = function(col) {
    noFill();
    pen(col, 2, 150);
    rect(2, 2, T - 4, T - 4);
    line(T - 2, 2, 2, T - 2);
    noStroke();
};
// k goes from 0 (red blocks are on) to 1 (blue blocks are on)
var paintSwitch = function(x, y, k) {
    noStroke();
    fill(70, 74, 96);
    rect(x + 4, y + T - 7, T - 8, 7);
    pushMatrix();
    translate(x + T / 2, y + T - 6);
    rotate(-32 + 64 * k);
    fill(220, 224, 236);
    rect(-2.5, -19, 5, 19);
    cutCircle(0, -20, 12, mix(TONES[1][0], TONES[2][0], limit(k, 0, 1)));
    popMatrix();
    ink([100, 104, 128]);
    rect(x + 4, y + T - 7, T - 8, 3);
};
// Three squares spinning inside each other
var paintWarp = function(x, y, age) {
    var i, cols4 = [[0, 190, 200], [14, 34, 60], [110, 240, 235]];
    noStroke();
    for (i = 0; i < 3; i++) {
        pushMatrix();
        translate(x + T / 2, y + T / 2);
        rotate(45 + age * (i % 2 ? -1.6 : 1.6));
        ink(cols4[i]);
        rect(-12 + i * 3.7, -12 + i * 3.7, 24 - i * 7.4, 24 - i * 7.4);
        popMatrix();
    }
};
var paintFan = function(x, y, age) {
    var i, k;
    noStroke();
    fill(24, 26, 40);
    rect(x + 4, y + 7, T - 8, 9);
    for (i = 0; i < 2; i++) {
        k = Math.cos(age * 0.35 + i * Math.PI / 2) * 13;
        ink(i ? [150, 220, 255] : [90, 170, 235]);
        quad(x + T / 2 - k, y + 9, x + T / 2 + k, y + 11, x + T / 2 + k, y + 14, x + T / 2 - k, y + 12);
    }
    fill(120, 126, 156);
    triangle(x + 12, y + 28, x + 17.5, y + 21, x + 23, y + 28);
};
// used goes from 1 (just jumped off it) to 0 (ready)
var paintRing = function(x, y, used) {
    var d = 24 + used * 14;
    noFill();
    pen([255, 236, 130], 4 - used * 2.5, 255 - used * 170);
    ellipse(x + T / 2, y + T / 2, d, d);
    noStroke();
    ink([255, 200, 50], 255 - used * 170);
    triangle(x + 17.5, y + 10.5, x + 23.5, y + 20, x + 11.5, y + 20);
};
var paintSpin = function(x, y, angle) {
    noFill();
    pen([255, 90, 90], 2);
    for (var i = 0; i < 3; i++) {
        arc(x + 17.5, y + 17.5, 32, 32, angle + i * 120, angle + i * 120 + 60);
    }
    noStroke();
};

// The two hands that build everything
var paintHandD = function(x, y, s, angle) {
    pushMatrix();
    translate(x, y);
    rotate(angle);
    scale(s);
    translate(-115, -225);
    fill(255, 252, 251);
    noStroke();
    beginShape();
    vertex(77, 199);
    bezierVertex(80, 185, 90, 179, 105, 180);
    vertex(128, 193);
    bezierVertex(144, 193, 176, 199, 184, 212);
    bezierVertex(178, 223, 130, 213, 127, 215);
    bezierVertex(142, 225, 155, 244, 154, 250);
    bezierVertex(152, 262, 129, 242, 116, 232);
    bezierVertex(129, 256, 124, 268, 124, 272);
    bezierVertex(118, 281, 107, 259, 103, 238);
    bezierVertex(99, 256, 96, 271, 90, 275);
    bezierVertex(80, 267, 82, 243, 86, 224);
    vertex(76, 198);
    endShape();
    noFill();
    stroke(254, 0, 0);
    strokeWeight(5.2);
    beginShape();
    vertex(91, 196);
    vertex(108, 216);
    bezierVertex(129, 200, 95, 186, 92, 195);
    endShape();
    popMatrix();
    noStroke();
};
var paintHandK = function(x, y, s, angle) {
    pushMatrix();
    translate(x, y);
    rotate(angle);
    scale(s);
    translate(-490, -290);
    fill(255, 253, 252);
    noStroke();
    beginShape();
    vertex(501, 238);
    bezierVertex(533, 236, 540, 237, 554, 253);
    vertex(516, 287);
    bezierVertex(533, 313, 523, 337, 516, 341);
    bezierVertex(502, 328, 503, 321, 499, 299);
    bezierVertex(486, 321, 480, 332, 466, 337);
    bezierVertex(459, 322, 469, 308, 481, 292);
    bezierVertex(466, 303, 449, 323, 434, 322);
    bezierVertex(431, 314, 448, 296, 457, 285);
    bezierVertex(446, 296, 422, 296, 413, 291);
    bezierVertex(412, 279, 451, 264, 476, 267);
    vertex(501, 239);
    endShape();
    noFill();
    stroke(33, 156, 130);
    strokeWeight(5);
    beginShape();
    vertex(510, 242);
    vertex(488, 269);
    vertex(500, 257);
    vertex(506, 276);
    vertex(499, 254);
    vertex(527, 253);
    endShape();
    popMatrix();
    noStroke();
};

var paintKey = function(k) {
    var part = k.split("|");
    noStroke();
    paint[part[0]](THEMES[part[1]] || THEMES.classic, Number(part[2] || 0), Number(part[3] || 0));
    noStroke();
};
// Draws a sprite. If it doesn't exist yet it's queued up, and painted by hand this once.
// Processing.js rounds an image's position to whole units, which makes moving things
// stutter. Moving the origin instead keeps the exact position
var picture = function(img, x, y, w, h) {
    pushMatrix();
    translate(x, y);
    image(img, 0, 0, w, h);
    popMatrix();
};
var stamp = function(k, x, y) {
    var s = sprites[k];
    if (s) {
        picture(s, x - SPRITE_PAD, y - SPRITE_PAD, T + SPRITE_PAD * 2, T + SPRITE_PAD * 2);
        return;
    }
    if (s === undefined) {
        sprites[k] = null;
        spriteQueue.push(k);
    }
    pushMatrix();
    translate(x, y);
    paintKey(k);
    popMatrix();
};
// Runs before anything is drawn: paints queued sprites on a sheet and cuts them out
var bakeSprites = function() {
    // one sheet pixel for each screen pixel: the camera is 1.5 times a unit
    CELL = Math.max(45, Math.min(270, Math.ceil((T + SPRITE_PAD * 2) * 1.5 * U)));
    if (CELL !== bakedAt) {
        bakedAt = CELL;
        sprites = {};
        spriteQueue = [];
    }
    if (!spriteQueue.length) {
        return;
    }
    var across = fl(width / CELL), down = fl(height / CELL), i, k;
    var batch = spriteQueue.splice(0, across * down);
    background(0, 0, 0, 0);
    for (i = 0; i < batch.length; i++) {
        pushMatrix();
        translate((i % across) * CELL, fl(i / across) * CELL);
        scale(CELL / (T + SPRITE_PAD * 2));
        translate(SPRITE_PAD, SPRITE_PAD);
        paintKey(batch[i]);
        popMatrix();
    }
    var sheet = get(0, 0, across * CELL, down * CELL);
    for (i = 0; i < batch.length; i++) {
        k = batch[i];
        sprites[k] = sheet.get((i % across) * CELL, fl(i / across) * CELL, CELL, CELL);
    }
};
var bakeTheme = function(name) {
    var i;
    if (loadedTheme === name) {
        return;
    }
    loadedTheme = name;
    for (i = 0; i < 3; i++) {
        background(0, 0, 0, 0);
        pushMatrix();
        scale(U);
        if (i === 0) {
            translate(OX, OY);
            paintSky(name);
        } else {
            paintScenery(name, i - 1);
        }
        popMatrix();
        // The scenery repeats every 600 units, so only one square of it is kept
        themeImages[i] = i === 0 ? get(0, 0, width, height) : get(0, 0, Math.round(600 * U), Math.round(600 * U));
    }
};
var bakePreview = function(name) {
    background(0, 0, 0, 0);
    pushMatrix();
    scale(0.4);
    paintSky(name);
    paintScenery(name, 0);
    paintScenery(name, 1);
    popMatrix();
    themePreviews[name] = get(0, 72, 240, 160);
};


// ============================= 3. BLOCKS ==============================

/*  Every block and the letter it uses in MAP.
    Want to make your own? Add it here, add a painter with the same letter to
    "paint" above, and add what it does to "touchBlock" in section 6.          */
var BLOCKS = {
    r: {name: "Ground", tip: "Solid. Its color matches the background", solid: true, sides: true},
    b: {name: "Dark gray", tip: "Solid", solid: true, sides: true},
    g: {name: "Light gray", tip: "Solid", solid: true, sides: true},
    i: {name: "Ice", tip: "Slippery", solid: true, sides: true},
    z: {name: "Slime", tip: "Bouncy to land on, a bit sticky. Jump off its sides", solid: true, sides: true},
    B: {name: "Crumbly", tip: "Breaks if you stand on it too long", solid: true},
    o: {name: "Plank", tip: "Jump up through it. Press down to drop"},
    x: {name: "Trampoline", tip: "Launches you up"},
    "(": {name: "Belt left", tip: "Carries you left", solid: true, sides: true},
    ")": {name: "Belt right", tip: "Carries you right", solid: true, sides: true},
    L: {name: "Ladder", tip: "Up and down to climb"},
    P: {name: "Lift, side", tip: "Moves sideways until it hits a block"},
    v: {name: "Lift, up", tip: "Moves up and down until it hits a block"},
    t: {name: "Teleporter", tip: "Takes you to the next teleporter"},
    "^": {name: "Fan", tip: "Blows you and crates up", solid: true, sides: true},
    "!": {name: "Switch", tip: "Touch it to swap red and blue blocks"},
    1: {name: "Red block", tip: "Solid until you touch a switch", solid: true},
    2: {name: "Blue block", tip: "Not solid until you touch a switch", solid: true},
    3: {name: "Red block", tip: "Off"},
    4: {name: "Blue block", tip: "Off"},
    D: {name: "Coin door", tip: "Opens when you have every coin", solid: true},
    O: {name: "Jump ring", tip: "Press jump when you touch it in the air"},
    X: {name: "Crate", tip: "Push it, stack it, drop it on enemies"},
    l: {name: "Lava", tip: "Deadly", sides: true},
    s: {name: "Spike", tip: "Deadly"},
    E: {name: "Enemy", tip: "Stomp on it"},
    c: {name: "Cannon", tip: "Shoots when you are near", solid: true},
    a: {name: "Saw", tip: "Deadly. Slides sideways, and can't be stomped"},
    w: {name: "Water", tip: "Swim by holding up", sides: true},
    $: {name: "Coin", tip: "Collect them"},
    k: {name: "Key", tip: "Opens one door"},
    K: {name: "Door", tip: "Needs a key", solid: true, sides: true},
    j: {name: "Super jump", tip: "Press space to use it"},
    S: {name: "Speed", tip: "Hold shift to use it"},
    h: {name: "Shield", tip: "Protects you for a while"},
    C: {name: "Checkpoint", tip: "You respawn here"},
    "@": {name: "Player", tip: "Where the level starts. One per level"},
    p: {name: "Portal", tip: "Goes to the next level"},
    "?": {name: "Sign", tip: "Shows a message. Click one again to edit it"},
    F: {name: "Flyer", tip: "An enemy that flies up and down"},
    H: {name: "Hopper", tip: "An enemy that jumps"},
    N: {name: "Spiky", tip: "Can't be stomped. Shoot it, or drop a crate on it"},
    G: {name: "Gun", tip: "Press F to shoot. Starts empty"},
    A: {name: "Bullet", tip: "One shot for the gun"},
    I: {name: "Endless ammo", tip: "Never run out of bullets"},
    q: {name: "Pressure plate", tip: "Opens every gate while something is on it"},
    Q: {name: "Gate", tip: "Solid until a pressure plate is held down", solid: true},
    Y: {name: "Gate B", tip: "The reverse of a gate: open until a plate is held down", solid: true},
    T: {name: "Blink block", tip: "Comes and goes every 2 seconds", solid: true},
    U: {name: "Blink block B", tip: "Appears when the other blink blocks go", solid: true},
    5: {name: "Blink block", tip: "Off"},
    6: {name: "Blink block B", tip: "Off"},
    7: {name: "Gate", tip: "Open"},
    8: {name: "Gate B", tip: "Open"},
    "-": {name: "Eraser", tip: "Right click works too"}
};
var inventoryRows = [
    ["Ground", ["r", "b", "g", "i", "z", "n", "B", "}", "o", "m"]],
    ["Motion", ["x", "(", ")", "L", "P", "v", "X", "O", "d", "f", "J", "+", "=", "u", ">", "<", "{", ","]],
    ["Danger", ["l", "s", "_", "V", "a", "*", "c", "w", "M", "W", "]", "[", ";", "~"]],
    ["Enemies", ["E", "F", "H", "N", "Z", "&", "%", "9"]],
    ["Items", ["$", "k", ".", "/", "j", "S", "h", "C"]],
    ["Gear", ["G", "A", "I", "0", "R", "`"]],
    ["Puzzle", ["K", ":", "#", "D", "!", "1", "2", "t", "^"]],
    ["Logic", ["q", "Q", "Y", "T", "U"]],
    ["Level", ["@", "p", "?", "-"]]
];
// these letters only show while playing, so maps never hold them
var OFF_LETTERS = {3: true, 4: true, 5: true, 6: true, 7: true, 8: true};
var hotbar = ["r", "b", "g", "l", "s", "x", "p", "@", "-"];
var selectedSlot = 0;

// The starting points offered when you make a new level
var templates = [
    {name: "Blank", map: [
        "r-@---pr",
        "rrrrrrrr"
    ]},
    {name: "Playground", map: [
        "r------------------------------b--------------r",
        "r------------------------------b--------------r",
        "r------------------------------b--------------r",
        "r------------------------------b--------------r",
        "r-------------------------$k---b--------------r",
        "r--------------$-$------Loooo--b--------------r",
        "r-------------------C---L------b--------------r",
        "r-----------bbBBBBBbb---L------b--------------r",
        "r-----------bb-----bb---L------K-----$--------r",
        "r-@--$-X----bb-----bb---L---E--K-------------pr",
        "rrrrrrrrrrrrrrlllllrrrrrrrrrrrrrrr-P-----r))rrr",
        "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrlllllllrrrrrr",
        "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
    ]},
    {name: "Tower", map: [
        "rrrrrrrrrrrrrrrrrrr",
        "r-----------------r",
        "r-----------------r",
        "r-----------------r",
        "r----------------pr",
        "r--rrrrrrrrrrrrrrrr",
        "r-----------------r",
        "r-----------------r",
        "r-----------------r",
        "r-----------------r",
        "rxxrrrrrrrrrrrrr--r",
        "r-----------------r",
        "r-----------------r",
        "r-----------------r",
        "r-----------------r",
        "r--rrrrrrrrrrrrrxxr",
        "r-----------------r",
        "r-----------------r",
        "r-----------------r",
        "r-----------------r",
        "rxxrrrrrrrrrrrrr--r",
        "r-----------------r",
        "r-----------------r",
        "r-@---------------r",
        "r-----------------r",
        "rrrrrrrrrrrrrrrrxxr"
    ]},
    {name: "Large box", map: [
        "rrrrrrrrrrrrrrrrrrrrrrrrrrr",
        "r@------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r-------------------------r",
        "r------------------------pr",
        "rrrrrrrrrrrrrrrrrrrrrrrrrrr"
    ]},
    {name: "Island", map: [
        "--------b--------------",
        "-----------------------",
        "-----------------------",
        "-------b---------------",
        "-----------------------",
        "-----------------------",
        "--------b--------------",
        "-----------------------",
        "-------b---------------",
        "-----------------------",
        "--------b-l------------",
        "-------bblll-----------",
        "-------blllll----------",
        "-------lllllll---------",
        "------llrrrrrll--------",
        "-------rrrrrrr---------",
        "-------rrrlrrr------p--",
        "--@-x--rrrlrrr---------",
        "ggggggggggggggggggggggg",
        "bggbgbbbbggbbgbbggbbbg-",
        "-ggbbbbbbbbbbbbbgbbbbg-",
        "-bgbbbbbbbbbbbbbbbbbr--",
        "--rbbbbbbbbbbbbbbbbbr--",
        "--r--bbbbbbbbbbbbbb-r--",
        "-----bbbbbbbbbbbbbb-r--",
        "------rbbbbbbbbbb------",
        "------r-bbbbbbbbr------",
        "------r--bbbbbb-r------",
        "------r---bbbb--r------",
        "------r---bbb----------",
        "------r----r-----------",
        "------r----r-----------",
        "------r----r-----------",
        "------r----------------",
        "------r----------------"
    ]},
    {name: "Volcano", map: [
        "--------gg----------------------------------------",
        "--------gggg--g------g-ggggg----------------------",
        "-----g-bbbbbbbbbbbbbbbbbbbbbb---------------------",
        "--------bbb-bbbbg-bb-bb-bbb-----------------------",
        "---g------bbb-bbbb-bbbgbb-------------------------",
        "-----------bbbgbbbbg-bbbb-------------------------",
        "-----g-----bbbbb-bbbbb-b--------------------------",
        "--g---------bb-bbbb-bbbb--g-----------------------",
        "---g---------bb-bbbb-bg---------------------------",
        "----g--------bbbbgbbbbb---------------------------",
        "------g-g----bbbb-b-b--------g--------------------",
        "--------------bgbbgb------------------------------",
        "----------g----bbbbb-----g------------------------",
        "--g-----g------llll-----------g-------------------",
        "-------------llllllll-----------------------------",
        "------g-----ll-lll--lll---------------------------",
        "-----------l----ll-----ll-------g-----------------",
        "-----g-----l----ll------ll------------------------",
        "----------------ll---------g----------------------",
        "--gg--------l---ll-----l--------------------------",
        "----------------ll--------------------------------",
        "----gg---l------ll--------l-----------------------",
        "--------l------rrrr-------------------------------",
        "--gg----------rrrrrr-----l------------------------",
        "------------lrrrrrrrr---l-------------------------",
        "g------l-----rrrrrrrrr-----l----------------------",
        "-gg---------rrrrrrrrrrr---------------------------",
        "--g--------rrrrrrrrrrrrr--------------------------",
        "---g-------rrrrrrrrrrrrrr-------------------------",
        "----gg----rrrrrrrrrrrrrrrr------------------------",
        "-----gg---rrrrrrrrrrrrrrrr------------------------",
        "--------r--rrrrrrrrrrrrrrrr-----------------------",
        "--------rr---rrrrrrrrrrrrrr-----------------------",
        "-------rrrrr--rrrrrrrrrrrrrr----------------------",
        "-------rrrrrr--rrrrrrrrrrrrrr---------------------",
        "------rrrrrrrr@-rrrrrrrrrrrrrr----------------p---",
        "-----rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
    ]},
    {name: "Gadgets", map: [
        "r-------------------------------r------------r",
        "r-------------------------------r------------r",
        "r-------------------------------r------------r",
        "r-------------------------------r------------r",
        "r----$--------------------------r------------r",
        "r-------------------------------r------------r",
        "r-------bb----------------------r-----$------r",
        "r-------bb-------O-----$--$-----r------------r",
        "r-------bb----------b--------b--r----ooo-----r",
        "r-@-----bb----------b---a----b-tr-t---------pr",
        "rrrrr^rrrrrrrrllllllrrrrrrrrrrrrrrrrrrrrrrrrrr",
        "rrrrrrrrrrrrrrllllllrrrrrrrrrrrrrrrrrrrrrrrrrr",
        "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
    ]},
    {name: "Switches", map: [
        "r---------------------------D------r",
        "r---------------------------D------r",
        "r---------------------------D------r",
        "r---------------------------D------r",
        "r-----------------------$---D------r",
        "r---------------------------D------r",
        "r----------------------11---D------r",
        "r---------------------------D------r",
        "r---------$---------11------D------r",
        "r-@---!--------$-!----------D-----pr",
        "rrrrrrrr22222rrrrrrrrrrrrrrrrrrrrrrr",
        "rrrrrrrrlllllrrrrrrrrrrrrrrrrrrrrrrr",
        "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
    ]}
];


// Every block in one level, to try them all out
var DEMO = {name: "Tutorial", map: [
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
    "r---------------------------------------------------------bb--------------------------------------f--------------------------r",
    "r----------------------------------------------------------------------------------------------------------------------------r",
    "r-------------------------------------------------------------$--------------------------$------------------$----------------r",
    "r--------------------------z-------$---------$-------------------------------------------------------------rr----------------r",
    "r--------------------------z------rrr------Lrr----------------------------------------------------------------+--------------r",
    "r--------------------------z---------------L--------------v-------------------------O----------------------------------------r",
    "r--------------ooo---------z---------------L-----b-P----b-------------------------------------------------------=------=-----r",
    "r------------------------------------------L-------------------------------Q--Y--------d-b-----------------------------------r",
    "r--@-?--bbg-C?---------------C?-x----------L---C?---------------C?-X---q---Q--Y--C?------b--f--------C?-J--------------------r",
    "rrrrrrrrrrrrrriiiizzznnnBBBrrrrrrrrrr((()))rrrrrrr------rrrrr^rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr----r",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr----r",
    "r--------------------------------------------------------;------------M------------------------------------------------------r",
    "r-----------------------------------------------------------------W--------c------------------------------->-----------------r",
    "r-----------------------------------------------------]-b-------------------------------------------------->-----------------r",
    "r----------------------------------------------------*----------------------------------------------------->----$------------r",
    "r------------------------$-t-------------------------------b---[--------------------b---a--b---------------------------------r",
    "r------D-----------------rrrr------------------------------------------------------------------------------------------------r",
    "r------D------------------------------------------------------------------------------------------------------mmmmm----------r",
    "r------D-------------------------#--:--K-----2-1---------------------------------------------------------{--<----------------r",
    "r----$-D--A-AAG-h-S-j-?C-------t-#-/:-.K-k-!-2-1-?C---------!-----------?C---------V--_------s-?C-,---X--X--<-------u-?C-----r",
    "r----rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrwwwrlrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
    "r----rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
    "r----------------------------------------------------------------------------------------------------~-----------------------r",
    "r----------------------------------------------------------------------------------------------------~-----------------------r",
    "r------------------------------------------&---------------------------------------------------------~-----------------------r",
    "r------------------F---------------------------------------------------------------------------------~-----------------------r",
    "r-------------------------------------------------------------}--------!--`--------------------------~--------------p--------r",
    "r-------------------------------------------------------------}--------------------------------------~------------rrr--------r",
    "r-------------------------------------------------------------}--TT-UU-------------------------------~---------rrrrrr--------r",
    "r-------------------------------------------------------------}------------------b--------------b----~------rrrrrrrrr--------r",
    "r-----C?IG-b--E--b----H--b-N-b-C?h-----Z-b-------b---%-b-C?-0-}-----------R---C?-b------9-------b-C?-~---rrrrrrrrrrrr--------r",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
], signs: [
    {"level": 0, "sx": 175, "sy": 315, "sText": "Every block is in this level! Flags save your place."},
    {"level": 0, "sx": 455, "sy": 315, "sText": "Ice, bouncy slime, honey, crumbly blocks and a plank"},
    {"level": 0, "sx": 1050, "sy": 315, "sText": "Trampoline, belts and a ladder"},
    {"level": 0, "sx": 1680, "sy": 315, "sText": "Moving lifts and a fan"},
    {"level": 0, "sx": 2275, "sy": 315, "sText": "Push the crate onto the plate. Gate B does the opposite of the gate"},
    {"level": 0, "sx": 2870, "sy": 315, "sText": "Jump ring, dash crystal (press C in the air) and gravity flippers"},
    {"level": 0, "sx": 3570, "sy": 315, "sText": "Cannon barrel, grapple point (hold jump) and zipline"},
    {"level": 0, "sx": 4130, "sy": 700, "sText": "Bubble, clouds, one-way walls. Jump on the balloon to pop it. The magnet pulls crates"},
    {"level": 0, "sx": 3325, "sy": 700, "sText": "Spikes, a saw, timed spikes, lava, water and a cannon"},
    {"level": 0, "sx": 2520, "sy": 700, "sText": "Icicle, crusher, lasers (the switch turns them off) and a fire bar"},
    {"level": 0, "sx": 1715, "sy": 700, "sText": "Red and blue blocks, three kinds of keys and doors, teleporters"},
    {"level": 0, "sx": 770, "sy": 700, "sText": "Items: super jump, speed, shield, gun and ammo. F shoots"},
    {"level": 0, "sx": 245, "sy": 1085, "sText": "Endless ammo here. Walker, flyer, hopper and a spiky one"},
    {"level": 0, "sx": 1120, "sy": 1085, "sText": "Chaser, wisp (look at it!) and shield enemy"},
    {"level": 0, "sx": 2030, "sy": 1085, "sText": "Bomb and cracked wall, blink blocks and mirrors"},
    {"level": 0, "sx": 2765, "sy": 1085, "sText": "THE BOSS. Stomp or shoot it three times"},
    {"level": 0, "sx": 3465, "sy": 1085, "sText": "Pass the line and the lava rises. Climb to the portal!"}
]};
templates.push(DEMO);
templates.push({name: "Ice rink", map: [
    "r--------------------------------------r",
    "r--------------------------------------r",
    "r--------------------------------------r",
    "r--------------------------------------r",
    "r--------------------------------------r",
    "r--------$-------$$-------$------------r",
    "r---------------iii--------------------r",
    "r--------------------------------------r",
    "r-@---------s--------s-------s------p--r",
    "rrrrriiiiiiiiiiiiiiiiiiiiiiiiiiiiirrrrrr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
]});
templates.push({name: "Slime park", map: [
    "r--------------------------------r",
    "r--------------------------------r",
    "r--------------------------------r",
    "r--------------------------------r",
    "r--------------------------------r",
    "r--------------------------------r",
    "r--------------------------------r",
    "r--------------------------------r",
    "r------------------$------$---p--r",
    "r------------$---------rrrrrrrrrrr",
    "r-@--------rrrrr-------rrrrrrrrrrr",
    "rrrrrrzzzrrrrrrrrrzzzrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
]});
templates.push({name: "Lava hop", map: [
    "r--------------------------------------r",
    "r--------------------------------------r",
    "r--------------------------------------r",
    "r--------------------------------------r",
    "r--------------------------------------r",
    "r--------------------------------------r",
    "r------$------$-------$-------$--------r",
    "r--------------------------------------r",
    "r-@---------------C-----------------p--r",
    "rrrrrrlllrrrrllllrrrrlllrrrrrllllrrrrrrr",
    "rrrrrrlllrrrrllllrrrrlllrrrrrllllrrrrrrr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
]});
templates.push({name: "Crate push", map: [
    "r------------------------------r",
    "r-------------------r----------r",
    "r-------------------r----------r",
    "r-------------------r----------r",
    "r-------------------r----------r",
    "r-------------------r----------r",
    "r-------------------Q----------r",
    "r---------$---------Q----------r",
    "r-@----X------q-----Q---$---p--r",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
]});
templates.push({name: "Cloud climb", map: [
    "r----------------------------r",
    "r----------------------------r",
    "r----------------------------r",
    "r----------------------------r",
    "r----------------------------r",
    "r----------------------------r",
    "r-----------------$-------p--r",
    "r-------------$--mmm-rrrrrrrrr",
    "r---------$--mmm-------------r",
    "r-----$--mmm-----------------r",
    "r-@--mmm---------------------r",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
]});
templates.push({name: "Factory", map: [
    "r------------------------------------------r",
    "r------------------------------------------r",
    "r------------------------------------------r",
    "r------------------------------------------r",
    "r------------------------------------------r",
    "r---------$----------------------$---------r",
    "r------------------------------------------r",
    "r------------------------------------------r",
    "r-@---------s----C----_---V-------------p--r",
    "rrrrrr)))))))))rrrrrrrrrrrrrr((((((((rrrrrrr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
]});
templates.push({name: "Lagoon", map: [
    "r--------------------------------r",
    "r--------------------------------r",
    "r--------------------------------r",
    "r--------------------------------r",
    "r--------------------------------r",
    "r--------------------------------r",
    "r--------------------------------r",
    "r-@---------------------------p--r",
    "rrrrrrrwwwwwwwwwwwwwwwwwwwwrrrrrrr",
    "rrrrrrrwwwwwwwww$wwwwwwwwwwrrrrrrr",
    "rrrrrrrwwww$wwwrrwwwwwwwwwwrrrrrrr",
    "rrrrrrrwwwwwwwwrrwwwww$wwwwrrrrrrr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
]});
templates.push({name: "Lock and key", map: [
    "r----------------------------------r",
    "r-------------------r--------------r",
    "r-------------------r--------------r",
    "r-------------------r--------------r",
    "r-------------------r--------------r",
    "r-------------------r--------------r",
    "r-------------------r------$-------r",
    "r----------------$--K--------------r",
    "r--------rrr--------K--------------r",
    "r-@------rrr--k-----K---E------p---r",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
]});
templates.push({name: "Boss arena", map: [
    "r------------------------------r",
    "r------------------------------r",
    "r------------------------------r",
    "r------------------------------r",
    "r------------------------------r",
    "r------------------------------r",
    "r------------------------------r",
    "r------------------------------r",
    "r--------oooo--------oooo------r",
    "r------------------------------r",
    "r-@-G-I----------9----------p--r",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr",
    "rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr"
]});


// ========================== 4. LEVEL LOADING ==========================

var level = 0;
var grid = [];              // the level as saved: grid[row][column] is a letter
var live = [];              // the copy being played, where coins vanish and crates break
var cols = 0, rows = 0;
var skins = [];             // which sprite each square uses, worked out once

var editingMode = false;
var keys = [];
var won = false, dead = false, deathTimer = 0;
var fade = 0;               // black flash between levels

var platforms = [], crates = [], enemies = [], saws = [], cannons = [], cannonballs = [];
var fans = [], warps = [], colorBlocks = [], coinDoors = [];    // where these blocks are: {c, r}
var logic = [], logicTime = 0;      // gates and blink blocks
var shots = [], gunWait = 0;        // your bullets
var MAX_AIR = 600;                  // steps you can hold your breath
var switched = false;       // true when the blue blocks are on
var switchLook = 0;         // the same, but it moves smoothly
var switchBusy = false;     // some blocks are waiting for someone to move out of the way
var growing = [];           // crumbly blocks that are coming back
var testSpot = null;        // {c, r} when playing from the mouse
var bodies = [];            // everything a platform can carry
var crumbling = [];
var shake = 0;              // how much the screen is shaking
var leaving = null;         // {t, full, x, y} while the player is going into a portal
var particles = [], popups = [];
var coinsFound = 0, coinsTotal = 0, keysHeld = 0;
var superJumpCount = 0, superJumpActive = false, speedPowerUpCount = 0, shieldCount = 0;
var checkpoint = null;      // {c, r, saved, coins, keys, jumps, speed, shield, switched, glow}
var playTime = 0, deaths = 0;

var cam = {x: 0, y: 0, tx: 0, ty: 0, zoom: 1.5, lead: 0};
var editZoom = 1;

var p = {
    x: 0, y: 0, w: 30, h: 30,
    xSpeed: 0, yVel: 0,
    jump: false,            // can jump right now
    jumpLock: false,        // jump must be let go of first
    ride: null,             // the platform being stood on
    drift: 0,               // speed kept after jumping off a platform or belt
    climbing: false, onIce: false, onSlime: false, onTrampoline: false, inWater: false,
    early: 0,               // steps left where a jump that was pressed too early still counts
    late: 0,                // steps left where you can still jump after walking off a ledge
    lateSlime: false, held: false,
    inWind: false, onSwitch: 0, onWarp: 0, ring: 0,
    lastSquash: 0,
    squash: 0, bounce: 0,   // how squished they are, and how fast that is changing
    age: 0,                 // time since they spawned
    eyeX: 0, eyeY: 0, lean: 0,
    mouth: 0, lastMouth: 0, mouthSpeed: 0
};

var tileAt = function(c, r) {
    var row = live[r];
    return (row && row[c]) || "-";
};
var isSolid = function(t) {
    return BLOCKS[t] !== undefined && BLOCKS[t].solid === true;
};
var clearSkins = function() {
    skins = [];
    for (var r = 0; r < rows; r++) {
        skins[r] = [];
    }
};
var themeName = function() {
    var name = levelBackgrounds[level] || defaultBackground;
    return THEMES[name] ? name : "classic";
};
// Same-looking neighbours join up, so only sides facing something else get an edge
var LONERS = {":": true, "#": true, "}": true, "*": true, R: true, "`": true, ",": true, "]": true, "[": true, ";": true, K: true, D: true, B: true, c: true, 1: true, 2: true, Q: true, Y: true, T: true, U: true};      // never join other blocks
var joins = function(t, c, r) {
    var n = tileAt(c, r);
    return n === t || (t === "r" && (n === "l" || n === "w")) || (t !== "K" && isSolid(n) && !LONERS[n]);
};
var skinFor = function(t, c, r) {
    var open = 0;
    if (BLOCKS[t].sides) {
        open = (joins(t, c, r - 1) ? 0 : 1) + (joins(t, c + 1, r) ? 0 : 2) +
            (joins(t, c, r + 1) ? 0 : 4) + (joins(t, c - 1, r) ? 0 : 8);
    }
    return t + "|" + (t === "r" ? themeName() : t === "@" ? playerColor : "") + "|" + open + "|" + (t === "(" || t === ")" ? 1 : "");
};
var setLive = function(c, r, t) {
    live[r][c] = t;
    for (var i = r - 1; i <= r + 1; i++) {
        for (var j = c - 1; j <= c + 1; j++) {
            if (skins[i]) {
                skins[i][j] = undefined;
            }
        }
    }
};
var copyGrid = function(from) {
    var out = [];
    for (var r = 0; r < from.length; r++) {
        out[r] = from[r].slice();
    }
    return out;
};
var signTextAt = function(c, r) {
    for (var i = 0; i < signData.length; i++) {
        var s = signData[i];
        if (s.level === level && Math.round(s.sx / T) === c && Math.round(s.sy / T) === r) {
            return s;
        }
    }
    return null;
};

// Makes room so that (c, r) is inside the level, moving everything along if needed
var growTo = function(c, r) {
    var left = Math.max(0, -c), top = Math.max(0, -r), i, j;
    if (left || top) {
        for (i = 0; i < signData.length; i++) {
            if (signData[i].level === level) {
                signData[i].sx += left * T;
                signData[i].sy += top * T;
            }
        }
        cam.x += left * T;
        cam.tx += left * T;
        cam.y += top * T;
        cam.ty += top * T;
        grownLeft += left;
        grownTop += top;
        if (online && online.coop) {
            online.coop.grew(level, left, top);
        }
    }
    var newCols = Math.max(cols + left, c + left + 1), newRows = Math.max(rows + top, r + top + 1);
    if (newCols !== cols || newRows !== rows) {
        var bigger = [];
        for (i = 0; i < newRows; i++) {
            bigger[i] = [];
            for (j = 0; j < newCols; j++) {
                bigger[i][j] = (grid[i - top] && grid[i - top][j - left]) || "-";
            }
        }
        grid = bigger;
        rows = newRows;
        cols = newCols;
        live = grid;
        clearSkins();
    }
    return {left: left, top: top};
};
// The box around everything in the level: {c0, r0, c1, r1}. A lift is two squares wide
var contentBounds = function() {
    var r, c, c0 = cols, r0 = rows, c1 = -1, r1 = -1, t;
    for (r = 0; r < rows; r++) {
        for (c = 0; c < cols; c++) {
            t = grid[r][c];
            if (t !== "-") {
                c0 = Math.min(c0, c);
                r0 = Math.min(r0, r);
                c1 = Math.max(c1, t === "P" || t === "v" ? c + 1 : c);
                r1 = Math.max(r1, r);
            }
        }
    }
    return c1 < 0 ? {c0: 0, r0: 0, c1: cols - 1, r1: rows - 1} : {c0: c0, r0: r0, c1: c1, r1: r1};
};
// Cuts off the empty edges, after erasing. (Not while building together: everyone's squares
// would have to move at once, so there only the drawn background shrinks.)
var trimLevel = function() {
    var b = contentBounds(), i, j, smaller = [];
    if ((online && online.coop) || (b.c0 === 0 && b.r0 === 0 && b.c1 === cols - 1 && b.r1 === rows - 1)) {
        return;
    }
    for (i = b.r0; i <= b.r1; i++) {
        smaller.push([]);
        for (j = b.c0; j <= b.c1; j++) {
            smaller[i - b.r0].push(grid[i][j] || "-");
        }
    }
    for (i = 0; i < signData.length; i++) {
        if (signData[i].level === level) {
            signData[i].sx -= b.c0 * T;
            signData[i].sy -= b.r0 * T;
        }
    }
    cam.x -= b.c0 * T;
    cam.tx -= b.c0 * T;
    cam.y -= b.r0 * T;
    cam.ty -= b.r0 * T;
    grownLeft -= b.c0;
    grownTop -= b.r0;
    grid = live = smaller;
    rows = grid.length;
    cols = grid[0].length;
    testSpot = null;
    lastCell = null;
    clearSkins();
    refreshCannons();
    saveLevel();
};
var readLevel = function(n) {
    var map = MAP[n] || ["@"], r, c, t, grew = false;
    level = n;
    grid = [];
    rows = map.length;
    cols = 0;
    for (r = 0; r < rows; r++) {
        cols = Math.max(cols, map[r].length);
    }
    for (r = 0; r < rows; r++) {
        grid[r] = [];
        for (c = 0; c < cols; c++) {
            t = map[r].charAt(c);
            t = t === "y" ? "q" : t === "e" ? "E" : t;
            grid[r][c] = BLOCKS[t] && t !== "?" && !OFF_LETTERS[t] ? t : "-";
        }
    }
    live = grid;
    for (var i = 0; i < signData.length; i++) {
        if (signData[i].level === n) {
            c = Math.round(signData[i].sx / T);
            r = Math.round(signData[i].sy / T);
            var moved = growTo(c, r);
            grid[r + moved.top][c + moved.left] = "?";
            grew = grew || moved.left > 0 || moved.top > 0;
        }
    }
    clearSkins();
    if (grew) {
        saveLevel();        // the signs moved, so the map has to move with them
    }
};
var saveLevel = function() {
    var out = [];
    for (var r = 0; r < rows; r++) {
        out[r] = grid[r].join("").split("?").join("-");
    }
    MAP[level] = out;
};
var placePlayer = function(c, r) {
    p.x = c * T + (T - p.w) / 2;
    p.y = r * T + (T - p.h);
    p.squash = p.lastSquash = p.bounce = p.lean = 0;
    p.early = p.late = p.onSwitch = p.onWarp = p.ring = 0;
    p.inWind = false;
    p.lastX = p.x;
    p.lastY = p.y;
    p.xSpeed = p.yVel = p.drift = 0;
    p.jump = p.climbing = p.onIce = p.onSlime = p.onTrampoline = p.inWater = false;
    p.jumpLock = true;
    p.ride = null;
    p.rideX = null;
};

// Puts everything back where it starts. A checkpoint brings back what you had then.
var startLevel = function() {
    var r, c, t, spawnC = 0, spawnR = 0;
    platforms = [];
    crates = [];
    enemies = [];
    saws = [];
    cannons = [];
    fans = [];
    warps = [];
    colorBlocks = [];
    coinDoors = [];
    cannonballs = [];
    logic = [];
    swaps = [];
    boost = [];
    logicTime = 0;
    resetThings();
    shots = [];
    gunWait = 0;
    p.gun = checkpoint !== null && checkpoint.gun === true;
    p.gunSide = 1;
    p.ammo = checkpoint ? checkpoint.ammo || 0 : 0;
    p.endless = checkpoint !== null && checkpoint.endless === true;
    p.breath = MAX_AIR;
    p.dir = 1;
    crumbling = [];
    growing = [];
    switched = checkpoint !== null && checkpoint.switched;
    switchLook = switched ? 1 : 0;
    switchBusy = false;
    leaving = null;
    p.age = 0;
    beam = warp = null;
    doom = resetHold = 0;
    trailCut = true;
    coinsTotal = 0;
    // Power-ups from before the checkpoint are gone from the level, so give them back
    superJumpCount = checkpoint ? checkpoint.jumps : 0;
    speedPowerUpCount = checkpoint ? checkpoint.speed : 0;
    shieldCount = checkpoint ? checkpoint.shield : 0;
    superJumpActive = false;
    dead = false;
    deathTimer = 0;
    live = editingMode ? grid : copyGrid(checkpoint ? checkpoint.saved : grid);
    clearSkins();
    for (r = 0; r < rows; r++) {
        for (c = 0; c < cols; c++) {
            t = grid[r][c];
            if (t === "@") {
                spawnC = c;
                spawnR = r;
            } else if (t === "$") {
                coinsTotal++;
            } else if (t === "c") {
                cannons.push({c: c, r: r, timer: 0, angle: 180});
            } else if (t === "^") {
                fans.push({c: c, r: r});
            } else if (t === "t") {
                warps.push({c: c, r: r});
            }
            if (editingMode) {
                continue;
            }
            if (setupThing(t, c, r)) {
                live[r][c] = "-";
                continue;
            }
            if (t === "P" || t === "v") {
                platforms.push({x: c * T + 1, y: r * T + 10, w: T * 2 - 2, h: 20,
                    vx: t === "P" ? -1 : 0, vy: t === "v" ? -1 : 0});
            } else if (t === "X") {
                crates.push({x: c * T + 1, y: r * T, w: T - 2, h: T, yVel: 0, vx: 0, restX: c * T + 1, crate: true});
            } else if (t === "E") {
                enemies.push({x: c * T + 2.5, y: r * T + 2.5, w: 30, h: 30, xSpeed: -1, ySpeed: 0, pusher: true});
            } else if (t === "F") {
                enemies.push({kind: t, x: c * T + 2.5, y: r * T + 2.5, w: 30, h: 30, xSpeed: 0, ySpeed: -1.4});
            } else if (t === "H" || t === "N") {
                enemies.push({kind: t, x: c * T + 2.5, y: r * T + T - 30, w: 30, h: 30, xSpeed: -1, ySpeed: 0,
                    wait: 0, pusher: t === "N"});
            } else if (t === "Q" || t === "Y" || t === "T" || t === "U") {
                logic.push({c: c, r: r, t: t});
                live[r][c] = t === "U" ? "6" : t === "Y" ? "8" : t;      // (B gates start open)
            } else if (t === "a") {
                saws.push({x: c * T + 2.5, y: r * T + 2.5, w: 30, h: 30, xSpeed: -1.8});
            } else if (t === "1" || t === "2") {
                colorBlocks.push({c: c, r: r, t: t});
                live[r][c] = (t === "1") === switched ? (t === "1" ? "3" : "4") : t;
            } else if (t === "D" && live[r][c] === "D") {
                coinDoors.push({c: c, r: r});
            }
            if (t === "P" || t === "v" || t === "X" || t === "E" || t === "F" || t === "H" || t === "N" || t === "a" || t === "@") {
                live[r][c] = "-";
            }
        }
    }
    bodies = [p].concat(crates);
    if (bot) {
        botReset();                 // back where it was spawned
    }
    coinsFound = checkpoint ? checkpoint.coins : 0;
    keysHeld = checkpoint ? checkpoint.keys : 0;
    loadExtras();
    c = checkpoint || (editingMode ? null : testSpot) || {c: spawnC, r: spawnR};
    placePlayer(c.c, c.r);
    if (team) {
        teamReset();
    }
};
var centerCamera = function() {
    cam.x = cam.tx = p.x + p.w / 2;
    cam.y = cam.ty = p.y;
};
var goToLevel = function(n) {
    checkpoint = testSpot = null;
    bot = null;
    strikes = [];
    trail = [];
    particles = [];
    popups = [];
    readLevel(n);
    startLevel();
    centerCamera();
    fade = 255;
    levelAge = 0;
    flyers = [];
    bumps = [];
};


// ============================= 5. PHYSICS =============================

/*  Everything moves sideways first, then up or down, and stops at whatever is
    in the way. Only the squares right next to something are ever checked, so
    a huge level runs just as fast as a small one.                              */

var RUN_SPEED = 2.4, ICE_SPEED = 4.2;

// Other people playing along (the website fills this in; on Khan Academy it stays empty).
// Each one: {x, y, w, h, vx, vy, name, color, mouth}. You can stand on their heads.
var others = [];
var online = null;          // set by the website: {frame: function, visiting: false}
var cheats = {};            // admin tools (only the website can switch these on)
var beam = null;            // click to teleport, while it's happening
var doom = 0;               // caught by an orbital strike: a skull for a moment
var warp = null;            // the teleporter animation (only looks; you move at once)
var strikes = [];
var trail = [], trailHue = 0, trailCut = true;
var resetHold = 0;          // how long R has been held, from 0 to 360
// Noclip without fly: nothing is solid, so you fall through floors too
var ghost = function(b) {
    return cheats.noclip === true && !cheats.fly && b === p;
};
var hitboxes = 0;           // H: outlines. X: only hitboxes
var mouseScale = 1;         // canvas pixels per screen pixel (sharp screens)
// sounds are the website's job (there are none on Khan Academy, and the test bot is silent)
var sound = function(name) {
    if (online && online.sound && !botStepping) {
        online.sound(name);
    }
};
var tell = function(what) {
    if (online && online[what]) {
        try {
            return online[what]();
        } catch (e) {           // a fault on the website's side shouldn't stop the game
            println("ERROR in " + what + ": " + e.message);
        }
    }
};
var visiting = function() {
    return online !== null && online.visiting === true;
};
// (in a race you pass through each other; the bot's own stepping still sees you)
var solidOthers = function() {
    return online && online.passThrough && !botStepping ? [] : others;
};
// Where their head is, if b is landing on it
var headUnder = function(b, ny, feet) {
    var i, o, best = null, heads = bot && b !== bot.body ? solidOthers().concat([bot.body]) : solidOthers();
    for (i = 0; i < heads.length; i++) {
        o = heads[i];
        if (b.x < o.x + o.w - 2 && b.x + b.w > o.x + 2 && ny + b.h >= o.y && feet <= o.y + 8 + Math.max(0, -o.vy) &&
                !b.dropping && (!best || o.y < best.y)) {
            best = o;
        }
    }
    return best;
};

var overlaps = function(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
};
var tilesFree = function(b, x, y) {
    var c1 = fl((x + b.w - 0.01) / T), r1 = fl((y + b.h - 0.01) / T);
    for (var r = fl((y + 0.01) / T); r <= r1; r++) {
        for (var c = fl((x + 0.01) / T); c <= c1; c++) {
            if (isSolid(tileAt(c, r))) {
                return false;
            }
        }
    }
    return true;
};
// Is there room for platform m to push b to (x, y)?
var roomFor = function(b, x, y, m) {
    var spot = {x: x, y: y, w: b.w, h: b.h};
    if (!tilesFree(b, x, y)) {
        return false;
    }
    for (var i = 0; i < bodies.length; i++) {
        if (bodies[i] !== b && overlaps(spot, bodies[i])) {
            return false;
        }
    }
    for (i = 0; i < platforms.length; i++) {
        if (platforms[i] !== m && overlaps(spot, platforms[i])) {
            return false;
        }
    }
    return true;
};
var standsOn = function(a, b) {
    return a.yVel >= 0 && Math.abs(a.y + a.h - b.y) < 0.6 && a.x < b.x + b.w && a.x + a.w > b.x;
};

// Moves b sideways and returns how far it got. b.hitX is the letter of what stopped it.
// Is the player holding a crate still against something coming the other way?
var braced = function(o, dir) {
    var gap = dir > 0 ? p.x - (o.x + o.w) : o.x - (p.x + p.w);
    var pressing = dir > 0 ? keys[LEFT] || keys[65] : keys[RIGHT] || keys[68];
    return pressing && gap > -3 && gap < 2 && p.y < o.y + o.h - 1 && p.y + p.h > o.y + 1;
};
var moveX = function(b, dx, gentle) {
    var from = b.x, nx = b.x + dx, dir = dx > 0 ? 1 : -1, i, o, r, t, edge;
    b.hitX = "";
    if (dx === 0) {
        return 0;
    }
    if (ghost(b)) {
        b.x = nx;
        return 0;
    }
    var c = dir > 0 ? fl((nx + b.w - 0.01) / T) : fl(nx / T);
    var r1 = fl((b.y + b.h - 0.01) / T);
    for (r = fl((b.y + 0.01) / T); r <= r1; r++) {
        t = tileAt(c, r);
        if (isSolid(t)) {
            edge = dir > 0 ? c * T - b.w : (c + 1) * T;
            if ((edge - from) * dir >= -0.01) {
                nx = edge;
                b.hitX = t;
                b.hitC = c;
                b.hitR = r;
            }
        }
    }
    // One-way walls only stop what comes at them the wrong way
    for (r = fl((b.y + 0.01) / T); r <= r1; r++) {
        t = tileAt(c, r);
        if (t === "<" && dir > 0 && from + b.w <= c * T + 0.5) {
            nx = Math.min(nx, c * T - b.w);
            b.hitX = t;
        } else if (t === ">" && dir < 0 && from >= (c + 1) * T - 0.5) {
            nx = Math.max(nx, (c + 1) * T);
            b.hitX = t;
        }
    }
    // Crates stay in the level, and an enemy in the way turns around instead of being walked through
    if (b.crate) {
        if (dir < 0 ? nx < 0 && from >= 0 : nx > cols * T - b.w && from <= cols * T - b.w) {
            nx = dir < 0 ? 0 : cols * T - b.w;
            b.hitX = "edge";
        }
        for (i = 0; i < enemies.length; i++) {
            o = enemies[i];
            if ((o.x + o.w / 2 - from - b.w / 2) * dir > 0 && nx < o.x + o.w && nx + b.w > o.x && b.y < o.y + o.h - 0.01 && b.y + b.h > o.y + 0.6) {
                edge = dir > 0 ? o.x - b.w : o.x + o.w;
                if ((edge - from) * dir >= -2.5) {
                    nx = edge;
                    b.hitX = "enemy";
                    o.xSpeed = Math.abs(o.xSpeed) * dir;
                }
            }
        }
    }
    // A crate drops into a one-block gap, even if a whole step would have skipped it
    if (b.crate && b.grounded) {
        c = fl((nx + b.w / 2) / T);
        r = fl((b.y + b.h + 1) / T);
        edge = c * T + 1;
        if (!b.standing && !isSolid(tileAt(c, r)) && tileAt(c, r) !== "o" && (edge - from) * dir >= 0 && (nx - edge) * dir >= 0) {
            nx = edge;
            b.hitX = "gap";
        }
    }
    for (i = 0; i < platforms.length; i++) {
        o = platforms[i];
        if (!o.thin && nx < o.x + o.w && nx + b.w > o.x && b.y < o.y + o.h - 0.01 && b.y + b.h > o.y + 0.01) {
            edge = dir > 0 ? o.x - b.w : o.x + o.w;
            if ((edge - from) * dir >= -2.5) {
                nx = edge;
                b.hitX = "lift";
            }
        }
    }
    for (i = 0; i < bodies.length; i++) {
        o = bodies[i];
        if (o === b || !(nx < o.x + o.w && nx + b.w > o.x && b.y < o.y + o.h - 0.01 && b.y + b.h > o.y + 0.6)) {
            continue;
        }
        edge = dir > 0 ? o.x - b.w : o.x + o.w;
        if ((edge - from) * dir < -2.5 || (o === p && b.pusher)) {
            continue;       // already overlapping, or an enemy reaching the player
        }
        // The player and enemies push crates, and a crate nudges the player
        if (!gentle && (o === p || b === p || b.pusher) && !(b.pusher && o.crate && braced(o, dir))) {
            moveX(o, nx - edge, o === p);
            edge = dir > 0 ? o.x - b.w : o.x + o.w;
            b.pushing = true;
            b.dragging = b.dragging || (o.crate && crateFloor(o) === "z");     // (slow going on slime)
        }
        if ((nx - edge) * dir > 0.001) {
            nx = edge;
            b.hitX = "crate";
        }
    }
    b.x = nx;
    return nx - from;
};

// Moves b up or down. Returns 1 if it landed, -1 if it bumped its head, or 0.
var moveY = function(b, dy) {
    var ny = b.y + dy, hit = 0, i, o, c, r, t, top;
    var c0 = fl((b.x + 0.01) / T), c1 = fl((b.x + b.w - 0.01) / T), feet = b.y + b.h;
    b.floorA = b.floorB = "";
    b.standing = null;
    // noclip goes through ceilings and floors
    if (ghost(b)) {
        b.y = ny;
        return 0;
    }
    if (dy >= 0) {
        r = fl((ny + b.h - 0.01) / T);
        top = r * T;
        for (c = c0; c <= c1; c++) {
            t = tileAt(c, r);
            var thin = t === "o" || (t === "L" && tileAt(c, r - 1) !== "L");
            if ((isSolid(t) || (thin && !b.dropping)) && feet <= top + 0.5) {
                ny = Math.min(ny, top - b.h);
                hit = 1;
                b.floorR = r;
                b.floorC = c0;
                if (c === c0) {
                    b.floorA = t;
                } else {
                    b.floorB = t;
                }
            }
        }
    } else {
        r = fl(ny / T);
        for (c = c0; c <= c1; c++) {
            if (isSolid(tileAt(c, r)) && b.y >= (r + 1) * T - 0.5) {
                ny = (r + 1) * T;
                hit = -1;
                b.hitC = c;
                b.hitR = r;
                b.hitTop = tileAt(c, r);
            }
        }
    }
    var others = platforms.length + bodies.length;
    for (i = 0; i < others; i++) {
        o = i < platforms.length ? platforms[i] : bodies[i - platforms.length];
        if (o === b || !(b.x < o.x + o.w - 0.01 && b.x + b.w > o.x + 0.01 && ny < o.y + o.h && ny + b.h > o.y)) {
            continue;
        }
        if (o.thin && (b.dropping || dy < 0 || feet > o.y + 1)) {
            continue;       // clouds can be jumped up through
        }
        if (dy >= 0 && feet <= o.y + 1) {
            ny = o.y - b.h;
            hit = 1;
            b.standing = o;
        } else if (dy < 0 && b.y >= o.y + o.h - 1) {
            if (o.crate && b === p) {       // jumping lifts a crate on your head
                moveY(o, ny - (o.y + o.h));
                o.yVel = Math.min(o.yVel, 0);
            }
            if (ny < o.y + o.h) {
                ny = o.y + o.h;
                hit = -1;
                b.hitTop = "";
            }
        }
    }
    if (dy >= 0 && b === p) {
        o = headUnder(b, ny, feet);
        if (o && tilesFree(b, b.x, o.y - b.h)) {
            ny = o.y - b.h;
            hit = 1;
            b.standing = o;
        }
    }
    b.y = ny;
    return hit;
};

// Can platform m lift b, and everything stacked on b, by dy?
var canRise = function(b, dy, m) {
    var i, spot = {x: b.x, y: b.y + dy, w: b.w, h: b.h};
    if (!tilesFree(b, b.x, b.y + dy)) {
        return false;
    }
    for (i = 0; i < platforms.length; i++) {
        if (platforms[i] !== m && overlaps(spot, platforms[i])) {
            return false;
        }
    }
    for (i = 0; i < bodies.length; i++) {
        if (bodies[i] !== b && standsOn(bodies[i], b) && !canRise(bodies[i], dy, m)) {
            return false;
        }
    }
    return true;
};
// Moves b, and everything stacked on it, along with a platform
var carry = function(b, dx, dy) {
    var above = [], i;
    for (i = 0; i < bodies.length; i++) {
        if (bodies[i] !== b && standsOn(bodies[i], b)) {
            above.push(bodies[i]);
        }
    }
    if (dy && tilesFree(b, b.x, b.y + dy)) {
        b.y += dy;
    }
    if (dx) {
        dx = moveX(b, dx, true);
    }
    for (i = 0; i < above.length; i++) {
        carry(above[i], dx, dy);
    }
};

/*  Moving platforms
    A platform looks before it moves. It turns around at walls, at the edge of
    the level, and when moving would squash someone. Then it takes everyone
    standing on it along, and pushes anyone in front of it.                     */
var platformCanMove = function(m, nx, ny) {
    if (nx < 0 || ny < 0 || nx + m.w > cols * T || ny + m.h > rows * T || !tilesFree(m, nx, ny)) {
        return false;
    }
    var spot = {x: nx, y: ny, w: m.w, h: m.h}, i, b;
    for (i = 0; i < platforms.length; i++) {
        if (platforms[i] !== m && overlaps(spot, platforms[i])) {
            return false;
        }
    }
    for (i = 0; i < bodies.length; i++) {
        b = bodies[i];
        if (standsOn(b, m)) {
            if (m.vy < 0 && !canRise(b, m.vy, m)) {
                return false;
            }
        } else if (overlaps(spot, b)) {
            if (m.vx && !roomFor(b, m.vx > 0 ? nx + m.w : nx - b.w, b.y, m)) {
                return false;
            }
            if (m.vy && !roomFor(b, b.x, m.vy > 0 ? ny + m.h : ny - b.h, m)) {
                return false;
            }
        }
    }
    return true;
};
var stepPlatforms = function() {
    var i, j, m, b, nx, ny, riders;
    for (i = 0; i < platforms.length; i++) {
        m = platforms[i];
        if (m.kind) {
            continue;       // clouds and crushers move themselves
        }
        nx = m.x + m.vx;
        ny = m.y + m.vy;
        if (!platformCanMove(m, nx, ny)) {
            m.vx *= -1;
            m.vy *= -1;
            continue;
        }
        riders = [];
        for (j = 0; j < bodies.length; j++) {
            if (standsOn(bodies[j], m)) {
                riders.push(bodies[j]);
            }
        }
        m.x = nx;
        m.y = ny;
        for (j = 0; j < riders.length; j++) {
            carry(riders[j], m.vx, m.vy);
        }
        for (j = 0; j < bodies.length; j++) {
            b = bodies[j];
            if (riders.indexOf(b) < 0 && overlaps(b, m)) {
                if (m.vx) {
                    b.x = m.vx > 0 ? m.x + m.w : m.x - b.w;
                } else if (m.vy > 0) {
                    b.y = m.y + m.h;
                    b.yVel = Math.max(b.yVel, m.vy);
                } else {
                    b.y = m.y - b.h;
                    b.yVel = 0;
                }
            }
        }
    }
};
// What a crate is standing on: ice, slime, or anything else
var crateFloor = function(o) {
    var r = fl((o.y + o.h + 1) / T), a = tileAt(fl((o.x + 2) / T), r), b = tileAt(fl((o.x + o.w - 2) / T), r);
    return a === "z" || b === "z" ? "z" : a === "i" || b === "i" ? "i" : "";
};
var stepCrates = function() {
    var i, j, o, e, hit, t, floor, pushed, c;
    for (i = crates.length - 1; i >= 0; i--) {
        o = crates[i];
        if (o.yVel < 6) {
            o.yVel += 0.2;
        }
        if (inWind(o) && o.yVel > -2.6) {
            o.yVel = Math.max(o.yVel - 0.42, -2.6);
        }
        // Crates float up to the surface of water
        t = tileAt(fl((o.x + o.w / 2) / T), fl((o.y + o.h * 0.6) / T));
        if (t === "w") {
            o.yVel = Math.max(o.yVel * 0.8 - 0.35, -1.2);
        }
        // sideways: whatever pushed it since last time is its speed on ice
        pushed = o.x - o.restX;
        floor = o.grounded ? crateFloor(o) : "";
        if (Math.abs(pushed) > 0.01) {
            o.vx = floor === "z" ? 0 : limit(pushed * (floor === "i" ? 1.6 : 1), -4, 4);
        } else if (o.vx) {
            if (o.grounded && floor !== "i") {
                o.vx *= floor === "z" ? 0 : 0.6;
            } else {
                o.vx *= 0.995;
            }
            if (Math.abs(o.vx) < 0.15) {
                o.vx = 0;
            } else {
                moveX(o, o.vx, true);
                if (o.hitX) {
                    o.vx = 0;
                }
            }
        }
        if (o.balloon || o.lifted) {
            // lifted: it goes up with whatever is on top of it, or waits
            o.lifted = false;
            o.yVel = 0;
            if (canRise(o, -1.1, null)) {
                carry(o, 0, -1.1);
            }
            hit = 0;
        } else {
            hit = moveY(o, o.yVel);
        }
        o.grounded = hit === 1;
        if (hit) {
            if (hit === 1 && o.yVel > 3) {
                dust(o.x + o.w / 2, o.y + o.h, 6);
                o.squash = Math.min(5, o.yVel);
                for (c = fl((o.x + 2) / T); c <= fl((o.x + o.w - 2) / T); c++) {
                    if (tileAt(c, fl((o.y + o.h + 1) / T)) === "z") {
                        bumpStack(c, fl((o.y + o.h + 1) / T), 0.3);
                    }
                }
            }
            o.yVel = 0;
        }
        if (o.grounded) {
            for (c = fl((o.x + 3) / T); c <= fl((o.x + o.w - 3) / T); c++) {
                if (tileAt(c, fl((o.y + o.h + 1) / T)) === "B") {
                    crumble(c, fl((o.y + o.h + 1) / T));
                }
            }
        }
        c = fl((o.x + o.w / 2) / T);
        if (tileAt(c, fl((o.y + o.h - 1) / T)) === "x" && o.yVel >= 0) {
            bump(c, fl((o.y + o.h - 1) / T), 0.55);
            o.yVel = -8;
            o.grounded = false;
        }
        if (beltUnder(o)) {
            moveX(o, beltUnder(o) * BELT_SPEED, true);
        }
        o.restX = o.x;
        for (j = enemies.length - 1; j >= 0; j--) {
            e = enemies[j];
            if (o.yVel > 0.6 && overlaps(o, e) && o.y + o.h < e.y + e.h * 0.7) {
                hurtEnemy(j, 0);
                o.yVel = -3;
            }
        }
        if (o.y > rows * T + 300) {
            crates.splice(i, 1);
            bodies.splice(bodies.indexOf(o), 1);
        }
    }
};
// Gravity for every enemy but the flyer. true: it fell out of the level
var stepFalling = function(e) {
    var ny, foot, c, grounded = false;
    e.ySpeed = Math.min(6, e.ySpeed + 0.25);
    ny = e.y + e.ySpeed;
    if (e.ySpeed > 0) {
        foot = fl((ny + e.h - 0.01) / T);
        for (c = fl((e.x + 0.01) / T); c <= fl((e.x + e.w - 0.01) / T); c++) {
            if ((isSolid(tileAt(c, foot)) || tileAt(c, foot) === "o") && e.y + e.h <= foot * T + 0.5) {
                ny = foot * T - e.h;
                grounded = true;
            }
        }
    } else if (!tilesFree(e, e.x, ny)) {
        ny = (fl(ny / T) + 1) * T;
        e.ySpeed = 0;
    }
    e.y = ny;
    if (grounded) {
        // they wear out crumbly blocks too
        for (c = fl((e.x + 3) / T); c <= fl((e.x + e.w - 3) / T); c++) {
            if (tileAt(c, foot) === "B") {
                crumble(c, foot);
            }
        }
        e.ySpeed = 0;
        if (e.kind === "H" && ++e.wait > 50) {
            e.ySpeed = -6.2;
            e.wait = 0;
        }
    }
    return e.y > rows * T + 100;
};
// Enemies patrol back and forth.
var stepEnemies = function() {
    var i, e, want;
    for (i = enemies.length - 1; i >= 0; i--) {
        e = enemies[i];
        if (e.kind === "F") {
            if (e.y + e.ySpeed < 0 || e.y + e.h + e.ySpeed > rows * T || !tilesFree(e, e.x, e.y + e.ySpeed)) {
                e.ySpeed *= -1;
            } else {
                e.y += e.ySpeed;
            }
            continue;
        }
        if (e.kind === "&") {
            stepSpecialEnemy(e);
            continue;
        }
        if (stepFalling(e)) {
            enemies.splice(i, 1);
            continue;
        }
        if (e.kind === "Z" || e.kind === "%" || e.kind === "9") {
            stepSpecialEnemy(e);
            continue;
        }
        want = e.xSpeed;
        if (Math.abs(moveX(e, want) - want) > 0.01 || e.x < 0 || e.x + e.w > cols * T) {
            e.x = limit(e.x, 0, cols * T - e.w);
            e.xSpeed *= -1;
        }
    }
    // Saws slide through everything except blocks
    for (i = 0; i < saws.length; i++) {
        e = saws[i];
        if (e.x + e.xSpeed < 0 || e.x + e.w + e.xSpeed > cols * T || !tilesFree(e, e.x + e.xSpeed, e.y)) {
            e.xSpeed *= -1;
        } else {
            e.x += e.xSpeed;
        }
    }
};
// Is there a fan below this, with nothing in the way?
var WIND = 7;               // how many blocks high fans blow
var inWind = function(o) {
    var c = fl((o.x + o.w / 2) / T), r = fl((o.y + o.h - 0.01) / T), i, t;
    for (i = 0; i <= WIND && fans.length > 0; i++) {
        t = tileAt(c, r + i);
        if (t === "^") {
            return true;
        }
        if (isSolid(t)) {
            return false;
        }
    }
    return false;
};


// ============================= 6. GAMEPLAY ============================

var spray = function(x, y, count, speed, lift, life, colors) {
    count = Math.ceil(count * settings.particles);
    for (var i = 0; i < count && particles.length < 160; i++) {
        particles.push({
            x: x, y: y, vx: random(-speed, speed), vy: random(-speed, speed) - lift,
            life: life, full: life, size: random(3, 6), col: colors[i % colors.length], g: 0.25
        });
    }
};
// Breaks a square into its 2 right triangles
var split = function(x, y, size, tones, speed) {
    for (var i = 1; i > -2 && settings.particles > 0 && particles.length < 160; i -= 2) {
        particles.push({
            x: x - i * size / 6, y: y - i * size / 6, vx: -i * speed + random(-0.6, 0.6), vy: -speed - random(0, 1.5),
            life: 40, full: 40, size: size, col: tones[i > 0 ? 0 : 1], g: 0.3, half: i, turn: 0, spin: random(4, 11) * -i
        });
    }
};
var splitTile = function(c, r, t) {
    split((c + 0.5) * T, (r + 0.5) * T, T, tonesOf(t), 1.6);
};
var puff = function(x, y, size) {
    if (settings.particles > 0) {
        particles.push({x: x, y: y, vx: 0, vy: 0, life: 25, full: 25, size: size, col: [255, 255, 255], g: 0, puff: true});
    }
};
var dust = function(x, y, count) {
    count = Math.ceil(count * settings.particles);
    for (var i = 0; i < count && particles.length < 160; i++) {
        var side = i % 2 ? 1 : -1;
        particles.push({
            x: x + side * random(6, 13), y: y - 2, vx: side * random(0.5, 1.6), vy: random(-0.6, -0.1),
            life: 18, full: 18, size: random(3, 5.5), col: [255, 255, 255], g: 0.03, speck: true
        });
    }
};
var shakeScreen = function(amount) {
    if (settings.shake) {
        shake = Math.max(shake, amount);
    }
};
var popup = function(x, y, s) {
    popups.push({x: x, y: y, s: s, life: 50});
};
var popEnemy = function(i) {
    var e = enemies[i];
    sound("stomp");
    var col = ENEMY_COLORS[e.kind], tones = col ? [col, shade(col, 0.15)] : TONES.E;
    spray(e.x + e.w / 2, e.y + e.h / 2, 18, 2.4, 1.5, 32, tones);
    split(e.x + e.w / 2, e.y + e.h / 2, 30, tones, 2);
    shakeScreen(3);
    enemies.splice(i, 1);
};
var die = function() {
    if (botStepping) {
        bot.died = true;
        return;
    }
    if (deathTimer > 0 || dead || beam !== null) {
        return;
    }
    if (cheats.invincible && p.y <= rows * T + 35) {
        return;
    }
    var col = heroColor();
    split(p.x + p.w / 2, Math.min(p.y + p.h / 2, rows * T), 30, [col, shade(col, -0.25)], 2.4);
    shakeScreen(8);
    spray(p.x + p.w / 2, Math.min(p.y + p.h / 2, rows * T), 26, 3, 2.5, 40, [col, shade(col, -0.2), [0, 0, 0]]);
    cannonballs = [];
    doom = resetHold = 0;
    deaths++;
    sound("death");
    deathTimer = 32;        // a short pause, so you can see what happened
    tell("died");
};
var nextLevel = function() {
    if (level + 1 >= MAP.length) {
        won = true;
        fade = 255;
        sound("win");
    } else {
        goToLevel(level + 1);
        sound("win");
    }
};
// One key opens the whole door, however tall it is
var openDoor = function(c, r) {
    var todo = [[c, r]], at, door = tileAt(c, r);
    useKey(door);
    sound("door");
    while (todo.length) {
        at = todo.pop();
        if (tileAt(at[0], at[1]) === door) {
            setLive(at[0], at[1], "-");
            splitTile(at[0], at[1], door);
            todo.push([at[0] + 1, at[1]], [at[0] - 1, at[1]], [at[0], at[1] + 1], [at[0], at[1] - 1]);
        }
    }
};
// WingFeather's triangular collision detection
var touchesSpike = function(a, x, y) {
    var leftTri = a.y + a.h - y > T - 2 * (a.x + a.w - x);
    var rightTri = a.y + a.h - y > -T + 2 * (a.x - x);
    return leftTri && rightTri;
};

// Is anything that moves inside this square?
var squareBusy = function(c, r) {
    var spot = {x: c * T, y: r * T, w: T, h: T}, all = movers();
    for (var i = 0; i < all.length; i++) {
        if (all[i].w && overlaps(all[i], spot)) {
            return true;
        }
    }
    return false;
};
// Turns the red and blue blocks on and off. One with something inside waits for it to leave.
// Blocks that switch grow in or shrink away. Gates roll up and down
var swaps = [];
var swapAt = function(c, r) {
    for (var i = 0; i < swaps.length; i++) {
        if (swaps[i].c === c && swaps[i].r === r) {
            return swaps[i];
        }
    }
    return null;
};
var addSwap = function(c, r, t, on) {
    var i;
    for (i = swaps.length - 1; i >= 0; i--) {
        if (swaps[i].c === c && swaps[i].r === r) {
            swaps.splice(i, 1);
        }
    }
    if (swaps.length < 80) {
        swaps.push({c: c, r: r, t: t, on: on, age: 0});
    }
};
var OFF_ART = {1: "3", 2: "4", Q: "7", Y: "8", T: "5", U: "6"};
var drawSwaps = function() {
    var i, o, k, gate, x, y;
    for (i = swaps.length - 1; i >= 0; i--) {
        o = swaps[i];
        o.age += dt;
        if (o.age >= 14) {
            swaps.splice(i, 1);
            continue;
        }
        x = o.c * T;
        y = o.r * T;
        k = o.age / 14;
        k = o.on ? k * (2 - k) : (1 - k) * (1 - k);
        gate = o.t === "Q" || o.t === "Y";
        if (o.on) {
            stamp(OFF_ART[o.t] + "||0|", x, y);
        }
        pushMatrix();
        translate(x + T / 2, gate ? y : y + T / 2);
        scale(gate ? 1 : Math.max(0.01, k), Math.max(0.01, k));
        translate(-x - T / 2, gate ? -y : -y - T / 2);
        stamp(skinFor(o.t, o.c, o.r), x, y);
        popMatrix();
    }
};
var stepColorBlocks = function() {
    var i, b, on, now;
    if (!switchBusy) {
        return;
    }
    switchBusy = false;
    for (i = 0; i < colorBlocks.length; i++) {
        b = colorBlocks[i];
        on = (b.t === "1") !== switched;
        now = tileAt(b.c, b.r) === b.t;
        if (on && !now) {
            if (squareBusy(b.c, b.r)) {
                switchBusy = true;
            } else {
                setLive(b.c, b.r, b.t);
                addSwap(b.c, b.r, b.t, true);
            }
        } else if (!on && now) {
            setLive(b.c, b.r, b.t === "1" ? "3" : "4");
            addSwap(b.c, b.r, b.t, false);
        }
    }
};
// Is something standing on a pressure plate?
var platePressed = function(plate) {
    var all = bodies.concat(enemies, mates()), i, o, c, r;
    for (i = 0; i < all.length; i++) {
        o = all[i];
        r = fl((o.y + o.h - 1) / T);
        for (c = fl((o.x + 3) / T); c <= fl((o.x + o.w - 3) / T); c++) {
            if (tileAt(c, r) === (plate || "q")) {
                return true;
            }
        }
    }
    return false;
};
var BLINK = 144;            // steps each half of a blink lasts
var OFF_OF = {Q: "7", Y: "8", T: "5", U: "6"};
var stepLogic = function() {
    var i, b, on, now, beat, held;
    if (!logic.length) {
        return;
    }
    logicTime++;
    beat = fl(logicTime / BLINK) % 2;
    held = platePressed("q");
    for (i = 0; i < logic.length; i++) {
        b = logic[i];
        on = b.t === "Q" ? !held : b.t === "Y" ? held : (b.t === "T") === (beat === 0);
        now = tileAt(b.c, b.r) === b.t;
        // (one with something inside waits for it to leave)
        if (on !== now && !(on && squareBusy(b.c, b.r))) {
            setLive(b.c, b.r, on ? b.t : OFF_OF[b.t]);
            addSwap(b.c, b.r, b.t, on);
        }
    }
};
var shoot = function() {
    if (!p.gun || gunWait > 0) {
        return;
    }
    gunWait = 14;
    if (!p.endless && p.ammo <= 0) {
        popup(p.x + p.w / 2, p.y - 14, "No bullets!");
        gunWait = 40;
        return;
    }
    if (!p.endless) {
        p.ammo--;
    }
    sound("shoot");
    shots.push({x: p.x + p.w / 2 + p.dir * 16, y: p.y + p.h * 0.55, vx: p.dir * 9, life: 60});
};
var stepCoinDoors = function() {
    if (coinDoors.length > 0 && coinsFound >= coinsTotal) {
        for (var i = 0; i < coinDoors.length; i++) {
            setLive(coinDoors[i].c, coinDoors[i].r, "-");
            splitTile(coinDoors[i].c, coinDoors[i].r, "D");
        }
        coinDoors = [];
        sound("door");
        shakeScreen(4);
    }
};
// Goes to the next teleporter that has room
var teleport = function(c, r) {
    var i, at = 0, to, x, y;
    for (i = 0; i < warps.length; i++) {
        if (warps[i].c === c && warps[i].r === r) {
            at = i;
        }
    }
    for (i = 1; i < warps.length; i++) {
        to = warps[(at + i) % warps.length];
        x = to.c * T + (T - p.w) / 2;
        y = to.r * T + T - p.h;
        if (roomFor(p, x, y, null)) {
            sound("teleport");
            warp = {t: 0, fx: c * T + T / 2, fy: r * T + T / 2};
            spray(warp.fx, warp.fy, 10, 2.4, 0, 20, [[0, 190, 200], [110, 240, 235]]);
            p.x = p.lastX = x;
            p.y = p.lastY = y;
            p.age = 0;              // grows into view
            p.late = 0;
            spray(x + p.w / 2, y + p.h / 2, 10, 2.4, 0, 20, [[0, 190, 200], [110, 240, 235]]);
            return true;
        }
    }
    return false;
};

// What happens when the player touches a block they can walk into
var touchBlock = function(t, c, r) {
    var x = c * T, y = r * T, midX = x + T / 2;
    if (t === "l" || (t === "s" && touchesSpike(p, x, y))) {
        if (shieldCount <= 0) {
            die();
        }
    } else if (t === "x") {
        if (p.yVel > -9) {
            bump(c, r, 0.55);
            p.squash = -9;
            sound("boing");
        }
        p.yVel = p.flip ? 10 : -10;
        p.late = 0;
        p.onTrampoline = true;
        p.jump = false;
    } else if (NEW_BLOCKS[t]) {
        touchNew(t, c, r);
    } else if (t === "w") {
        p.inWater = true;
    } else if (t === "O") {
        p.ring = 5;
        p.ringC = c;
        p.ringR = r;
    } else if (t === "!") {
        if (p.onSwitch === 0) {
            switched = !switched;
            switchBusy = true;
            sound("switch");
            shakeScreen(2);
            spray(midX, y + 14, 8, 2, 1, 24, TONES[switched ? 2 : 1]);
        }
        p.onSwitch = 3;             // it only works again after letting go
    } else if (t === "t") {
        if (Math.abs(p.x + p.w / 2 - midX) < 14 && Math.abs(p.y + p.h / 2 - y - T / 2) < 18) {
            if (p.onWarp === 0) {
                p.warped = teleport(c, r);
                if (p.warped) {
                    p.swing = p.zip = null;         // (a rope doesn't follow you through)
                }
            }
            p.onWarp = 3;
        } else if (p.onWarp > 0) {
            p.onWarp = 3;
        }
    } else if (t === "p") {
        sound("exit");
        leaving = {t: 22, full: 22, x: x + (T - p.w) / 2, y: y + (T - p.h) / 2};
    } else if (t === "C") {
        if (!checkpoint || checkpoint.c !== c || checkpoint.r !== r) {
            tell("checkpoint");
            makeCheckpoint(c, r);
            sound("checkpoint");
            popup(midX, y - 24, "Checkpoint!");
            spray(midX, y, 14, 2, 1.5, 30, [[0, 200, 0], [255, 255, 0], [255, 255, 255]]);
        }
    } else if (t === "G" || t === "A" || t === "I") {
        setLive(c, r, "-");
        sound("pickup");
        if (t === "G") {
            p.gun = true;
            popup(midX, y, "Press F to shoot");
        } else if (t === "A") {
            p.ammo = Math.min(99, p.ammo + 1);
            popup(midX, y, "+1 bullet");
        } else {
            p.endless = true;
            popup(midX, y, "Endless ammo!");
        }
    } else if (t === "$" || t === "k" || t === "j" || t === "S" || t === "h") {
        if (t === "S" && speedPowerUpCount >= 100) {
            return;
        }
        setLive(c, r, "-");
        if (t !== "$") {
            sound("pickup");
        }
        if (t === "$") {
            coinsFound++;
            sound("coin");
            spray(midX, y + T / 2, 6, 1.6, 0.8, 22, [[255, 220, 40], [255, 245, 150]]);
            flyers.push({t: "$", x: midX, y: y + T / 2, age: 0});
        } else if (t === "k") {
            keysHeld++;
            flyers.push({t: "k", x: midX, y: y + T / 2, age: 0});
            popup(midX, y, "Key!");
        } else if (t === "j") {
            superJumpCount++;
            popup(midX, y, "+1 super jump");
        } else if (t === "S") {
            popup(midX, y, "+" + Math.min(20, 100 - speedPowerUpCount) + " speed");
            speedPowerUpCount = Math.min(100, speedPowerUpCount + 20);
        } else {
            shieldCount = 500;
            popup(midX, y, "Shield!");
        }
    }
};

// Which way a belt carries something that is standing on it: -1, 0 or 1
var BELT_SPEED = 1.1;
var beltTime = 0;           // steps the belts have been moving for
var beltUnder = function(o) {
    var left = o.floorA === "(" || o.floorB === "(", right = o.floorA === ")" || o.floorB === ")";
    return (right ? 1 : 0) - (left ? 1 : 0);
};
var stepPlayer = function() {
    var up = keys[UP] || keys[87], down = keys[DOWN] || keys[83];
    var left = keys[LEFT] || keys[65], right = keys[RIGHT] || keys[68];
    var c, r, hit, midC, speed, wasFalling, door;
    if (!left !== !right && !(cheats.freecam || (online && online.still))) {
        p.dir = right ? 1 : -1;
    }
    if (cheats.freecam || (online && online.still)) {
        up = down = left = right = false;
    }
    if (cheats.fly) {
        p.xSpeed = (right ? 5 : 0) - (left ? 5 : 0);
        p.yVel = (down ? 5 : 0) - (up ? 5 : 0);
        if (cheats.noclip) {
            p.x += p.xSpeed;
            p.y += p.yVel;
            p.jump = false;
            touchAll(up);           // lava and spikes still count
        } else {
            moveX(p, p.xSpeed);
            moveY(p, p.yVel);
            touchAll(up);
        }
        return;
    }
    if (cheats.invert) {
        p.xSpeed = (right ? RUN_SPEED : 0) - (left ? RUN_SPEED : 0);
        if (up && p.jump) {
            p.yVel = 5;
        } else {
            p.yVel = Math.max(p.yVel - 0.25, -5.8);
        }
        moveX(p, p.xSpeed);
        hit = moveY(p, p.yVel);
        p.jump = hit === -1;
        if (hit) {
            p.yVel = 0;
        }
        touchAll(up);
        if (p.y < -12 * T) {
            die();
        }
        return;
    }

    if (!up) {
        p.jumpLock = false;
    }
    p.early = up && !p.held ? 7 : Math.max(0, p.early - 1);
    p.held = up;
    p.onSwitch = Math.max(0, p.onSwitch - 1);
    p.onWarp = Math.max(0, p.onWarp - 1);
    p.ring = Math.max(0, p.ring - 1);
    p.inWind = inWind(p);
    if (shieldCount > 0) {
        shieldCount--;
    }
    // Squishes like a spring
    p.lastSquash = p.squash;
    p.bounce = (p.bounce - p.squash * 0.24) * 0.76;
    p.squash += p.bounce;
    p.age++;

    if (moveSpecial(up, down, left, right)) {
        return;
    }
    // --- Ladders ---
    midC = fl((p.x + p.w / 2) / T);
    var onLadder = tileAt(midC, fl((p.y + p.h / 2) / T)) === "L" || tileAt(midC, fl((p.y + p.h - 0.5) / T)) === "L";
    var ladderBelow = p.jump && tileAt(midC, fl((p.y + p.h + 2) / T)) === "L";
    if ((onLadder && (up || (down && !p.jump))) || (ladderBelow && down)) {
        p.climbing = true;
        superJumpActive = p.onTrampoline = false;
    } else if (p.climbing && !onLadder) {
        p.climbing = false;
        p.yVel = Math.max(p.yVel, 0);
    }

    // --- Jumping ---
    if (p.climbing) {
        p.yVel = up ? -2.25 : down ? 2.5 : 0;
        p.jumpLock = true;
        p.drift = p.late = p.early = 0;
    } else {
        if (p.jump) {
            p.late = 6;
            p.lateSlime = p.onSlime;
        } else {
            p.late = Math.max(0, p.late - 1);
        }
        if ((p.ring > 0 || cheats.airJump) && !p.jump && p.late === 0 && p.early > 0) {
            // Jump again in the air
            p.yVel = -5.2;
            p.squash = -5;
            p.early = 0;
            sound("airjump");
            superJumpActive = p.onTrampoline = false;
            if (p.ring > 0) {
                rings.push({c: p.ringC, r: p.ringR, age: 0});
            }
            puff(p.x + p.w / 2, p.y + p.h, 34);
        } else if (!p.jumpLock && ((up && p.jump) || (p.early > 0 && p.late > 0))) {
            p.yVel = p.lateSlime ? -4.3 : p.onHoney ? -3 : -5;
            p.early = p.late = 0;
            p.squash = -3;
            sound("jump");
            if (p.ride && p.ride.vx) {
                p.drift = p.ride.vx;        // keep the platform's speed when jumping off
            }
        }
        // Hold jump to go higher
        if (!superJumpActive && !p.onTrampoline && !p.inWind && p.yVel < 0) {
            if (!up) {
                p.yVel /= 1.15;
            } else {
                p.yVel *= 1.017;
            }
        }
        if (p.yVel <= 5.8) {
            p.yVel += 0.2;
        }
        if (p.inWind && p.yVel > -3.4) {
            p.yVel = Math.max(p.yVel - 0.42, -3.4);
        }
    }
    if (p.inWater && !p.climbing) {
        if (p.yVel >= 1) {
            p.yVel *= 0.82;
        } else {
            p.yVel += 0.1;
        }
        if (up) {
            p.yVel = -1.5;
        }
        p.drift = 0;
    }
    if (keys[32] && superJumpCount > 0) {
        keys[32] = false;           // one press, one jump
        superJumpActive = true;
        p.climbing = false;
        p.late = 0;
        p.yVel = -11;
        p.squash = -7;
        sound("super");
        superJumpCount--;
        puff(p.x + p.w / 2, p.y + p.h, 40);
        popup(p.x + p.w / 2, p.y, "-1");
        dust(p.x + p.w / 2, p.y + p.h, 12);
    }

    // --- Walking ---
    // Faster than running means you got up speed on ice. You keep it in the air
    // and lose it quickly once your feet are on anything else
    var before = Math.abs(p.xSpeed);
    var carrying = before > RUN_SPEED && !p.onIce && !p.onSlime && !p.climbing && !p.inWater;
    speed = p.onIce ? 0.1 : carrying ? 0.15 : 0.5;
    if (left) {
        p.xSpeed -= speed;
    } else if (right) {
        p.xSpeed += speed;
    } else {
        p.xSpeed /= p.onIce ? 1.02 : carrying && !p.jump ? 1.004 : 1.1;
    }
    speed = p.onIce ? ICE_SPEED : p.pushing ? (p.dragging ? 0.6 : 1.4) : p.climbing ? 1.2 :
        carrying ? Math.max(RUN_SPEED, before - (p.jump ? 0.25 : 0)) : RUN_SPEED;
    if (p.onHoney) {
        speed = Math.min(speed, 0.8);
    }
    p.xSpeed = limit(p.xSpeed, -speed, speed);
    if (p.onSlime) {
        p.xSpeed *= 0.6;
    }
    speed = p.xSpeed;
    if (keys[SHIFT] && speedPowerUpCount > 0 && Math.abs(speed) > 0.3) {
        speed *= 2;
        speedPowerUpCount--;
        boost.push({x: p.x, y: p.y, dir: speed > 0 ? 1 : -1, life: 1});
    }

    // --- Move sideways ---
    p.pushing = p.dragging = false;
    p.dropping = down;
    // Riding on someone's head takes you where they go
    if (p.ride && p.ride.head && (others.indexOf(p.ride) !== -1 || (bot && p.ride === bot.body))) {
        if (p.rideX !== null) {
            moveX(p, limit(p.ride.x - p.rideX, -8, 8), true);
        }
        p.rideX = p.ride.x;
    }
    moveX(p, speed + p.drift);
    var wallSlime = p.hitX === "z";
    if (DOOR_KEYS[p.hitX] && keyFor(p.hitX) > 0) {
        openDoor(p.hitC, p.hitR);
    } else if (p.hitX && p.hitX !== "gap") {
        p.xSpeed = p.drift = 0;
    }

    // Clipping a corner with your head nudges you around it
    if (p.yVel < 0 && !p.climbing && !ghost(p) && !tilesFree(p, p.x, p.y + p.yVel)) {
        for (c = 1; c < 15; c++) {
            r = p.x + Math.ceil(c / 2) * (c % 2 ? 1 : -1);
            if (roomFor(p, r, p.y + p.yVel, null)) {
                p.x = r;
                break;
            }
        }
    }

    // --- Move up and down ---
    wasFalling = p.yVel;
    hit = moveY(p, p.yVel);
    var rode = p.ride;
    p.jump = p.onIce = p.onSlime = p.onHoney = false;
    p.ride = null;
    if (hit === 1) {
        p.onHoney = p.floorA === "n" || p.floorB === "n";
        p.yVel = 0;
        p.jump = true;
        p.climbing = p.climbing && !down;
        if (p.standing !== rode) {
            p.rideX = null;
        }
        p.ride = p.standing;
        if (p.ride && p.ride.head && wasFalling > 1.5) {
            p.squash = Math.min(8, wasFalling * 1.3);
            dust(p.x + p.w / 2, p.y + p.h, 5);
        }
        superJumpActive = p.onTrampoline = false;
        p.drift = beltUnder(p) * BELT_SPEED;
        p.onSlime = p.floorA === "z" || p.floorB === "z";
        p.onIce = !p.onSlime && (p.floorA === "i" || p.floorB === "i");
        if (wasFalling > 3) {
            sound("land");
            p.squash = Math.min(8, wasFalling * 1.3);
            dust(p.x + p.w / 2, p.y + p.h, 5);
            for (c = 0; c < 2; c++) {
                var under = c ? p.floorB : p.floorA;
                if (under === "z" || under === "o" || under === "B") {
                    if (under === "z") {
                        bumpStack(p.floorC + c, p.floorR, 0.3);
                    } else {
                        bump(p.floorC + c, p.floorR, 0.15);
                    }
                }
            }
        }
        // a real fall onto slime springs you back. Holding jump gets more, holding down none
        if (p.onSlime && wasFalling > 2.5 && !down) {
            p.yVel = -(up ? Math.min(6.2, wasFalling * 0.85 + 1.4) : Math.min(5.2, wasFalling * 0.75));
            p.jump = p.onSlime = false;
            p.jumpLock = true;
            p.ride = null;
            superJumpActive = true;     // (letting go doesn't cut it short)
            p.squash = -5;
            sound("boing");
        }
        for (c = 0; c < 2; c++) {
            if ((c ? p.floorB : p.floorA) === "B") {
                crumble(p.floorC + c, p.floorR);
            }
            door = c ? p.floorB : p.floorA;
            if (DOOR_KEYS[door] && keyFor(door) > 0) {
                openDoor(p.floorC + c, p.floorR);
            }
        }
    } else if (hit === -1) {
        p.yVel = 0;
        r = fl(p.y / T) - 1;
        if (up && !p.climbing && (tileAt(fl((p.x + 0.01) / T), r) === "z" || tileAt(fl((p.x + p.w - 0.01) / T), r) === "z")) {
            p.yVel = -0.3;          // stuck under slime for as long as you hold up
            p.xSpeed = limit(p.xSpeed, -1.5, 1.5);
        }
        if (DOOR_KEYS[p.hitTop] && keyFor(p.hitTop) > 0) {
            openDoor(p.hitC, p.hitR);
        }
    }
    if (wallSlime && p.yVel > -2 && !p.climbing) {
        p.jump = true;
        p.yVel = Math.min(p.yVel, 1.3);
    }

    touchAll(up);
};
var touchAll = function(up) {
    var c, r;
    // --- Touch things ---
    var wasWet = p.inWater;
    p.inWater = p.warped = false;
    var here = level, c1 = fl((p.x + p.w - 0.01) / T), r1 = fl((p.y + p.h - 0.01) / T);
    for (r = fl(p.y / T); r <= r1; r++) {
        for (c = fl(p.x / T); c <= c1; c++) {
            var t = tileAt(c, r);
            if (t !== "-" && !isSolid(t)) {
                touchBlock(t, c, r);
                if (won || leaving || p.warped || here !== level) {
                    return;
                }
            }
        }
    }
    if (wasWet && !p.inWater && up && p.yVel < 0 && !p.jump) {
        p.yVel = Math.min(p.yVel, -4.4);        // hop out of the water
    }
    for (c = enemies.length - 1; c >= 0; c--) {
        if (c < enemies.length && overlaps(p, enemies[c])) {
            touchEnemy(c, up);
        }
    }
    for (c = 0; c < saws.length; c++) {
        if (shieldCount <= 0 && overlaps(p, {x: saws[c].x + 5, y: saws[c].y + 5, w: 20, h: 20})) {
            die();
        }
    }
    if (p.y > rows * T + 35) {
        die();
    }
    // Your breath runs out while your head is under water
    if (tileAt(fl((p.x + p.w / 2) / T), fl((p.y + 5) / T)) === "w" && !cheats.invincible) {
        p.breath = Math.max(0, p.breath - 1);
        if (p.breath === 0) {
            die();
        }
    } else {
        p.breath = Math.min(MAX_AIR, p.breath + 8);
    }
};

// Crumbly blocks: standing on one starts it off, stepping away pauses it
var crumble = function(c, r) {
    for (var i = 0; i < crumbling.length; i++) {
        if (crumbling[i].c === c && crumbling[i].r === r) {
            crumbling[i].t++;
            return;
        }
    }
    crumbling.push({c: c, r: r, t: 1});
    sound("crack");
    spray((c + 0.5) * T, r * T + 3, 9, 1.8, 1.2, 26, TONES.B);
    bump(c, r, 0.2);
};
var stepCrumbling = function() {
    var i, b;
    for (i = crumbling.length - 1; i >= 0; i--) {
        b = crumbling[i];
        skins[b.r][b.c] = "B||0|" + limit(fl(b.t / 15), 1, 2);     // cracked from the first touch
        if (b.t > 44) {
            setLive(b.c, b.r, "-");
            splitTile(b.c, b.r, "B");
            sound("crumble");
            spray((b.c + 0.5) * T, (b.r + 0.5) * T, 8, 2, 0.5, 34, TONES.B);
            shakeScreen(2);
            crumbling.splice(i, 1);
            growing.push({c: b.c, r: b.r, t: 0});
        }
    }
    // They grow back after 4 seconds, once nothing is in the way
    for (i = growing.length - 1; i >= 0; i--) {
        b = growing[i];
        b.t++;
        if (b.t > 240 && !squareBusy(b.c, b.r)) {
            setLive(b.c, b.r, "B");
            bump(b.c, b.r, 0);
            growing.splice(i, 1);
        }
    }
};
var stepCannons = function() {
    var i, o, x, y, dx, dy, t, far;
    for (i = 0; i < cannons.length; i++) {
        o = cannons[i];
        x = (o.c + 0.5) * T;
        y = (o.r + 0.5) * T;
        t = nearest(x, y);
        dx = t.x + t.w / 2 - x;
        dy = t.y + t.h / 2 - y;
        far = Math.sqrt(dx * dx + dy * dy);
        if (far < 250 && far > 0) {
            o.angle = Math.atan2(dy, dx) * 180 / Math.PI;
            o.timer++;
            if (o.timer >= 90) {
                o.timer = 0;
                o.shot = true;
                sound("cannon");
                shakeScreen(2);
                cannonballs.push({x: x + dx / far * 18, y: y + dy / far * 18, vx: dx / far * 6, vy: dy / far * 6});
                dust(x + dx / far * 24, y + dy / far * 24, 5);
            }
        }
    }
    for (i = cannonballs.length - 1; i >= 0; i--) {
        o = cannonballs[i];
        o.x += o.vx;
        o.y += o.vy;
        t = tileAt(fl(o.x / T), fl(o.y / T));
        var gone = (isSolid(t) && t !== "c") || t === "l" || t === "s" || t === "x";
        gone = gone || o.x < -300 || o.y < -300 || o.x > cols * T + 300 || o.y > rows * T + 300;
        for (var j = 0; j < crates.length; j++) {
            gone = gone || overlaps({x: o.x - 3, y: o.y - 3, w: 6, h: 6}, crates[j]);
        }
        if (overlaps({x: o.x - 2, y: o.y - 2, w: 4, h: 4}, {x: p.x + 5, y: p.y + 5, w: p.w - 10, h: p.h - 10})) {
            if (shieldCount <= 0) {
                die();
                return;
            }
            gone = true;
        }
        if (bot && !gone && overlaps({x: o.x - 2, y: o.y - 2, w: 4, h: 4}, {x: bot.body.x + 5, y: bot.body.y + 5, w: bot.body.w - 10, h: bot.body.h - 10})) {
            bot.hit = gone = true;
        }
        if (gone) {
            spray(o.x, o.y, 9, 2.4, 0, 20, [[0, 0, 0], [255, 120, 0]]);
            cannonballs.splice(i, 1);
        }
    }
};
var stepEffects = function() {
    beltTime++;
    var i, o;
    for (i = particles.length - 1; i >= 0; i--) {
        o = particles[i];
        o.x += o.vx;
        o.y += o.vy;
        o.vy += o.g;
        o.life--;
        if (o.half) {
            o.turn += o.spin;
        }
        if (o.life <= 0) {
            particles.splice(i, 1);
        }
    }
    for (i = popups.length - 1; i >= 0; i--) {
        popups[i].y -= 0.7;
        popups[i].life--;
        if (popups[i].life <= 0) {
            popups.splice(i, 1);
        }
    }
    if (checkpoint && checkpoint.glow < 1) {
        checkpoint.glow = Math.min(1, checkpoint.glow + 0.03);
    }
    if (checkpoint && checkpoint.ring < RING_MAX) {
        checkpoint.ring += 18;
    }
};
// Bubbles pop out of the lava now and then
var bubble = function() {
    var c = fl((cam.x + random(-1, 1) * MIDX / cam.zoom) / T), r = fl((cam.y + random(-1, 1) * MIDY / cam.zoom) / T);
    if (settings.particles > 0 && tileAt(c, r) === "l" && tileAt(c, r - 1) === "-") {
        particles.push({x: (c + random(0.1, 0.9)) * T, y: r * T + 4, vx: random(-0.4, 0.4), vy: random(-2.6, -1),
            life: 34, full: 34, size: random(3, 7), col: [255, 160, 0], g: 0.12});
    }
};
// One frame of the game
var stepGame = function() {
    var moving = movers();
    for (var i = 0; i < moving.length; i++) {
        moving[i].lastX = moving[i].x;
        moving[i].lastY = moving[i].y;
    }
    stepEffects();
    if (deathTimer > 0) {
        deathTimer--;
        if (deathTimer === 0) {
            sound("respawn");
            if (instantRespawn || (online && online.quick)) {
                startLevel();
            } else {
                dead = true;
            }
        }
        return;
    }
    if (dead || won) {
        return;
    }
    if (leaving) {
        p.x += (leaving.x - p.x) * 0.2;
        p.y += (leaving.y - p.y) * 0.2;
        leaving.t = Math.max(0, leaving.t - 1);
        if (leaving.t <= 0 && !tell("hold")) {
            leaving = null;
            nextLevel();
        }
        return;
    }
    playTime += 1 / GAME_SPEED;     // (real seconds)
    if (team && team.quiet > 0) {
        team.quiet--;
    }
    bubble();
    var frozen = online && online.worldStop;    // red light
    if (!frozen) {
        stepPlatforms();
        stepCrates();
        stepEnemies();
        stepThings();
    }
    // Hold R to go back to the checkpoint
    if (keys[82] && !panel && !(online && (online.still || online.follow))) {
        resetHold += 8;
        if (resetHold >= 360) {
            resetHold = 0;
            die();
        }
    } else {
        resetHold = Math.max(0, resetHold - 16);
    }
    if (deathTimer > 0) {
        return;
    }
    if (warp !== null && ++warp.t > 16) {
        warp = null;
    }
    if (beam !== null) {
        stepBeam();
    } else if (doom > 0) {
        p.xSpeed = p.yVel = 0;
        doom++;
        if (doom > 180) {
            doom = 0;
            die();
        }
    } else if (!(online && online.follow)) {
        stepPlayer();
    }
    if (bot && !frozen) {
        stepBot();
    }
    if (cheats.rainbow && beam === null && doom === 0 && deathTimer === 0) {
        addTrail(p.x + p.w / 2, p.y + p.h / 2);
    } else {
        trailCut = true;
    }
    if (deathTimer > 0 || won) {
        return;
    }
    if (!frozen) {
        stepCannons();
    }
    stepCrumbling();
    stepColorBlocks();
    stepCoinDoors();
    stepLogic();
    gunWait = Math.max(0, gunWait - 1);
    if (keys[70] && !panel && !cheats.freecam && !(online && (online.still || online.follow))) {
        shoot();
    }
    stepShots();
};


// ========================= 6b. MORE BLOCKS ============================

var things = [];            // icicles, fire bars, lasers, bombs, balloons and magnets
var zips = [], hooks = [];  // zipline posts and grapple points
var lavaLines = [], lava = null;    // rising lava
var returns = [];           // pickups that come back
var thingTime = 0;

var NEW_BLOCKS = {
    d: {name: "Dash crystal", tip: "Then press C in the air to dash. Recharges when you land"},
    f: {name: "Gravity flipper", tip: "Walk on the ceiling until you touch another"},
    J: {name: "Cannon barrel", tip: "Climb in, aim with left and right, jump to launch"},
    "+": {name: "Grapple point", tip: "Hold jump in the air near it to swing"},
    ">": {name: "One-way wall", tip: "You can only pass it going right"},
    "<": {name: "One-way wall", tip: "You can only pass it going left"},
    n: {name: "Honey", tip: "Slow walking and tiny jumps", solid: true, sides: true},
    m: {name: "Cloud", tip: "Sinks while something stands on it"},
    "=": {name: "Zipline post", tip: "Posts join in pairs. Touch one to ride across"},
    u: {name: "Bubble", tip: "Floats you up until it pops. Jump to pop it"},
    _: {name: "Spikes", tip: "Out and in with the blink blocks"},
    V: {name: "Spikes B", tip: "Out when the other spikes go in"},
    M: {name: "Icicle", tip: "Falls when you walk under it"},
    W: {name: "Crusher", tip: "Slams down on whatever is below"},
    "]": {name: "Laser right", tip: "A switch turns lasers off", solid: true},
    "[": {name: "Laser left", tip: "A switch turns lasers off", solid: true},
    ";": {name: "Laser down", tip: "A switch turns lasers off", solid: true},
    "~": {name: "Lava line", tip: "Pass it and lava starts rising"},
    "*": {name: "Fire bar", tip: "Spinning fireballs", solid: true},
    Z: {name: "Chaser", tip: "An enemy that comes after you"},
    "&": {name: "Wisp", tip: "Only moves while you look away"},
    "%": {name: "Shield", tip: "Can only be hit from behind"},
    9: {name: "Boss", tip: "Big. Takes three hits"},
    ".": {name: "Blue key", tip: "Opens one blue door"},
    ":": {name: "Blue door", tip: "Needs a blue key", solid: true, sides: true},
    "/": {name: "Green key", tip: "Opens one green door"},
    "#": {name: "Green door", tip: "Needs a green key", solid: true, sides: true},
    0: {name: "Bomb", tip: "Touch or shoot it. Breaks cracked walls"},
    "}": {name: "Cracked wall", tip: "A bomb breaks it", solid: true},
    "{": {name: "Balloon", tip: "Lifts a crate pushed under it. Jump on it or shoot it to pop it"},
    R: {name: "Mirror /", tip: "Bounces bullets", solid: true},
    "`": {name: "Mirror \\", tip: "Bounces bullets", solid: true},
    ",": {name: "Magnet", tip: "Pulls crates along its row, and lifts ones under it", solid: true}
};
for (var newLetter in NEW_BLOCKS) {
    BLOCKS[newLetter] = NEW_BLOCKS[newLetter];
}

// ---- drawings ----
var KEY_COLORS = {".": [70, 150, 255], "/": [60, 200, 110]};
var DOOR_KEYS = {K: "k", ":": ".", "#": "/"};
var tile = function(col) {
    noStroke();
    ink(col);
    rect(0, 0, T, T, 3);
    ink(shade(col, -0.2));
    triangle(T, 3, T, T, 3, T);
};
var spikeShape = function(out) {
    var i, h = 4 + 16 * out;        // (true, false or part of the way)
    noStroke();
    fill(70, 74, 100);
    rect(0, T - 5, T, 5);
    fill(228, 232, 245);
    for (i = 0; i < 3; i++) {
        triangle(1 + i * 11.5, T - 5, 6.5 + i * 11.5, T - 5 - h, 12 + i * 11.5, T - 5);
    }
};
var laserBox = function(dx, dy) {
    tile([92, 96, 124]);
    fill(40, 42, 60);
    ellipse(T / 2 + dx * 11, T / 2 + dy * 11, 17, 17);
    fill(255, 60, 90);
    ellipse(T / 2 + dx * 11, T / 2 + dy * 11, 9, 9);
};
var mirrorShape = function(up) {
    tile([60, 66, 96]);
    pen([215, 245, 255], 6);
    if (up) {
        line(6, T - 6, T - 6, 6);
    } else {
        line(6, 6, T - 6, T - 6);
    }
    noStroke();
};
var keyShape = function(col) {
    noStroke();
    ink(col);
    ellipse(12, 17, 17, 17);
    rect(17, 14, 15, 6);
    rect(25, 18, 4, 7);
    fill(20, 22, 40);
    ellipse(11, 17, 6, 6);
};
var doorShape = function(col) {
    tile(shade(col, -0.25));
    ink(col);
    rect(4, 4, T - 8, T - 4, 8);
    fill(20, 22, 40);
    ellipse(T / 2, 17, 7, 7);
    rect(T / 2 - 2, 18, 4, 9);
};
var zipPost = function() {
    noStroke();
    fill(150, 104, 66);
    rect(15, 6, 6, T - 6, 2);
    fill(228, 232, 245);
    ellipse(18, 7, 11, 11);
};
var crystalShape = function() {
    noStroke();
    fill(90, 230, 255);
    quad(T / 2, 4, T - 8, T / 2, T / 2, T - 4, 8, T / 2);
    fill(215, 250, 255);
    triangle(T / 2, 4, T / 2, T / 2, 8, T / 2);
};
paint.d = crystalShape;
paint.f = function() {
    noStroke();
    fill(175, 90, 255, 110);
    ellipse(T / 2, T / 2, 32, 32);
    fill(245, 230, 255);
    triangle(T / 2, 5, T / 2 - 8, 15, T / 2 + 8, 15);
    triangle(T / 2, T - 5, T / 2 - 8, T - 15, T / 2 + 8, T - 15);
    rect(T / 2 - 2.5, 13, 5, 10);
};
paint.J = function() {
    noStroke();
    fill(146, 96, 54);
    rect(4, 2, T - 8, T - 4, 9);
    fill(84, 88, 112);
    rect(3, 8, T - 6, 4);
    rect(3, T - 12, T - 6, 4);
};
paint["+"] = function() {
    noFill();
    pen([255, 214, 70], 4);
    ellipse(T / 2, T / 2, 17, 17);
    noStroke();
    fill(255, 214, 70);
    ellipse(T / 2, T / 2, 6, 6);
};
var oneWay = function(dir) {
    var i;
    noStroke();
    fill(120, 130, 170, 120);
    rect(0, 0, T, T);
    fill(235, 238, 250);
    rect(dir > 0 ? T - 5 : 0, 0, 5, T);
    for (i = 0; i < 2; i++) {
        triangle(T / 2 + dir * 9, 10 + i * 15, T / 2 - dir * 4, 4 + i * 15, T / 2 - dir * 4, 16 + i * 15);
    }
};
paint[">"] = function() {
    oneWay(1);
};
paint["<"] = function() {
    oneWay(-1);
};
paint.n = function(theme, open) {
    paintSolid(open, [240, 176, 40], [255, 220, 110]);
    if (open & 1) {
        ink([255, 220, 110]);
        rect(-0.25, 0, T + 0.5, 7);
        arc(8, 7, 9, 9, 0, 180);
        arc(25, 7, 7, 6, 0, 180);
    }
    fill(255, 220, 110, 150);
    ellipse(22, 22, 5, 5);
};
var CLOUD_TOP = 13;         // how far down its square you stand
var cloudShape = function() {
    noStroke();
    fill(200, 214, 245);
    rect(0, 20, T, 10, 5);
    fill(240, 246, 255);
    ellipse(7, 18, 16, 15);
    ellipse(18, 17, 18, 17);
    ellipse(29, 18, 16, 15);
    rect(0, 17, T, 9, 3);
};
paint.m = cloudShape;
paint["="] = zipPost;
paint.u = function() {
    noStroke();
    fill(150, 215, 255, 110);
    ellipse(T / 2, T / 2, 29, 29);
    fill(255, 255, 255, 220);
    ellipse(T / 2 - 6, T / 2 - 7, 8, 6);
};
paint._ = function() {
    spikeShape(true);
};
paint.V = function() {
    spikeShape(true);
    fill(255, 160, 40);
    rect(0, T - 5, T, 5);
};
var icicleShape = function() {
    noStroke();
    fill(190, 232, 255);
    triangle(5, 0, T - 5, 0, T / 2, T - 2);
    fill(232, 248, 255);
    triangle(10, 0, 17, 0, T / 2, T - 8);
};
paint.M = icicleShape;
var crusherShape = function(lamp) {
    var i;
    noStroke();
    fill(52, 56, 78);
    rect(0, 2, T, T - 7, 4);
    fill(132, 140, 170);
    rect(2, 4, T - 4, T - 12, 3);
    fill(172, 180, 208);
    rect(2, 4, T - 4, 4, 2);
    // hazard stripes
    fill(255, 200, 40);
    rect(2, T - 15, T - 4, 8);
    fill(40, 42, 58);
    for (i = 0; i < 4; i++) {
        quad(3 + i * 9, T - 7, 7 + i * 9, T - 15, 11 + i * 9, T - 15, 7 + i * 9, T - 7);
    }
    // bolts, and a lamp that lights up when it drops
    fill(74, 78, 104);
    ellipse(6, 12, 4, 4);
    ellipse(T - 6, 12, 4, 4);
    if (lamp) {
        fill(255, 70, 60, 90);
        ellipse(T / 2, 13, 17, 17);
    }
    fill(lamp ? 255 : 120, lamp ? 90 : 60, lamp ? 70 : 70);
    ellipse(T / 2, 13, 9, 9);
    // the striking plate
    fill(225, 230, 245);
    rect(1, T - 5, T - 2, 5, 1);
};
// the piston from where it hangs down to the head
var paintPiston = function(x, from, to) {
    var y;
    noStroke();
    fill(52, 56, 78);
    rect(x + 3, from, T - 6, 6, 2);
    fill(150, 158, 186);
    rect(x + 12, from + 4, 11, Math.max(0, to - from - 2));
    fill(204, 212, 236);
    rect(x + 14, from + 4, 3, Math.max(0, to - from - 2));
    fill(92, 98, 126);
    for (y = from + 22; y < to - 6; y += 22) {
        rect(x + 10, y, 15, 4, 1);
    }
};
paint.W = crusherShape;
paint["]"] = function() {
    laserBox(1, 0);
};
paint["["] = function() {
    laserBox(-1, 0);
};
paint[";"] = function() {
    laserBox(0, 1);
};
paint["~"] = function() {
    var i;
    noStroke();
    for (i = 0; i < 4; i++) {
        fill(255, i % 2 ? 190 : 100, 30);
        rect(T / 2 - 2, i * 9 + 1, 5, 6);
    }
};
paint["*"] = function() {
    tile([112, 118, 146]);
    fill(255, 120, 30);
    ellipse(T / 2, T / 2, 15, 15);
    fill(255, 220, 80);
    ellipse(T / 2, T / 2, 7, 7);
};
var enemyIcon = function(kind) {
    return function() {
        paintEnemy(2.5, 4, 30, 30, 0.5, kind);
    };
};
paint.Z = enemyIcon("Z");
paint["&"] = enemyIcon("&");
paint["%"] = enemyIcon("%");
paint[9] = enemyIcon("9");
paint["."] = function() {
    keyShape(KEY_COLORS["."]);
};
paint["/"] = function() {
    keyShape(KEY_COLORS["/"]);
};
paint[":"] = function() {
    doorShape(KEY_COLORS["."]);
};
paint["#"] = function() {
    doorShape(KEY_COLORS["/"]);
};
var bombShape = function(hot) {
    noStroke();
    fill(hot ? 230 : 40, hot ? 60 : 42, hot ? 50 : 64);
    ellipse(T / 2 - 1, T / 2 + 3, 25, 25);
    fill(150, 154, 180);
    rect(T / 2 + 2, 4, 10, 8, 2);
    fill(255, 190, 40);
    ellipse(T / 2 + 13, 4, 7, 7);
    fill(255, 255, 255, 120);
    ellipse(T / 2 - 6, T / 2 - 2, 7, 6);
};
paint[0] = function() {
    bombShape(false);
};
paint["}"] = function() {
    tile([150, 128, 110]);
    pen([60, 44, 36], 2);
    line(8, 2, 16, 14);
    line(16, 14, 10, 24);
    line(16, 14, 29, 20);
    line(29, 20, 24, 33);
    noStroke();
};
var balloonShape = function() {
    pen([228, 232, 245], 2);
    line(T / 2, 24, T / 2, T);
    noStroke();
    fill(240, 70, 110);
    ellipse(T / 2, 14, 23, 27);
    triangle(T / 2 - 4, 31, T / 2 + 4, 31, T / 2, 25);
    fill(255, 255, 255, 140);
    ellipse(T / 2 - 5, 9, 6, 8);
};
paint["{"] = balloonShape;
paint.R = function() {
    mirrorShape(true);
};
paint["`"] = function() {
    mirrorShape(false);
};
paint[","] = function() {
    tile([92, 96, 124]);
    noFill();
    pen([232, 70, 80], 7);
    arc(T / 2, T / 2 - 1, 19, 19, 180, 360);
    line(8.5, 17, 8.5, 25);
    line(T - 8.5, 17, T - 8.5, 25);
    pen([235, 238, 250], 7);
    line(8.5, 27, 8.5, 28);
    line(T - 8.5, 27, T - 8.5, 28);
    noStroke();
};

// ---- setting up ----
// Blocks that are also kept in a list
var LISTED = {"=": true, "+": true, "~": true, "*": true, "]": true, "[": true, ";": true, ",": true};
var refreshThings = function() {
    if (!editingMode) {
        return;
    }
    things = [];
    zips = [];
    hooks = [];
    lavaLines = [];
    for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
            if (LISTED[grid[r][c]]) {
                setupThing(grid[r][c], c, r);
            }
        }
    }
};
// Returns true when the square is taken over by something that moves
var setupThing = function(t, c, r) {
    var x = c * T, y = r * T;
    if (t === "=") {
        zips.push({c: c, r: r});
    } else if (t === "+") {
        hooks.push({x: x + T / 2, y: y + T / 2});
    } else if (t === "~") {
        lavaLines.push({x: x + T / 2, c: c, r: r, side: 0});
    } else if (t === "*") {
        things.push({kind: t, x: x + T / 2, y: y + T / 2});
    } else if (t === "]" || t === "[" || t === ";") {
        things.push({kind: "laser", c: c, r: r, dx: t === "]" ? 1 : t === "[" ? -1 : 0, dy: t === ";" ? 1 : 0, len: 0});
    } else if (t === ",") {
        things.push({kind: t, c: c, r: r});
    }
    if (editingMode) {
        return false;
    }
    if (t === "m") {
        platforms.push({kind: t, thin: true, x: x, y: y + CLOUD_TOP, home: y + CLOUD_TOP, w: T, h: 16, vx: 0, vy: 0});
    } else if (t === "W") {
        platforms.push({kind: t, x: x, y: y, home: y, w: T, h: T, vx: 0, vy: 0, state: 0, wait: 0});
    } else if (t === "M") {
        things.push({kind: t, x: x, y: y, homeY: y, state: 0, wait: 0, fallSpeed: 0});
    } else if (t === "{") {
        things.push({kind: t, x: x, y: y, homeX: x, homeY: y, crate: null});
    } else if (t === "Z" || t === "%") {
        enemies.push({kind: t, x: x + 2.5, y: y + T - 30, w: 30, h: 30, xSpeed: -1, ySpeed: 0, shell: 0, grace: 0, pusher: true});
    } else if (t === "&") {
        enemies.push({kind: t, x: x + 2.5, y: y + 2.5, w: 30, h: 30, xSpeed: 0, ySpeed: 0});
    } else if (t === "9") {
        enemies.push({kind: t, x: x - 10, y: y + T - 56, w: 56, h: 56, xSpeed: -1.1, ySpeed: 0, hp: 3, hurt: 0, wait: 0, pusher: true});
    } else {
        return false;
    }
    return true;
};
var resetThings = function() {
    things = [];
    zips = [];
    hooks = [];
    lavaLines = [];
    returns = [];
    lava = null;
    thingTime = 0;
    p.flip = false;
    p.onFlip = p.onZip = p.onBarrel = p.dashT = 0;
    p.barrel = p.zip = p.swing = null;
    p.bubble = 0;
    p.onHoney = false;
    p.blueKeys = p.greenKeys = 0;
    p.hasDash = false;
    p.dashReady = false;
};
// What a checkpoint remembers, and bringing it back
var saveExtras = function() {
    return {flip: p.flip, dash: p.hasDash, blue: p.blueKeys, green: p.greenKeys, lava: lava !== null};
};
var loadExtras = function() {
    var was = checkpoint && checkpoint.extra;
    if (was) {
        p.flip = was.flip;
        p.hasDash = p.dashReady = was.dash;
        p.blueKeys = was.blue;
        p.greenKeys = was.green;
        if (was.lava) {
            lava = {y: (checkpoint.r + 7) * T};
        }
    }
};

var keyFor = function(door) {
    return door === "K" ? keysHeld : door === ":" ? p.blueKeys : door === "#" ? p.greenKeys : 0;
};
var useKey = function(door) {
    if (door === "K") {
        keysHeld--;
    } else if (door === ":") {
        p.blueKeys--;
    } else {
        p.greenKeys--;
    }
};

// ---- enemies ----
// A stomp, a bullet or a crate. from: which way it came from, sideways
var hurtEnemy = function(i, from) {
    var e = enemies[i];
    if (e.kind === "9") {
        if (e.hurt > 0) {
            return;
        }
        e.hp--;
        e.hurt = 60;
        sound("bosshit");
        e.xSpeed *= 1.35;
        shakeScreen(5);
        spray(e.x + e.w / 2, e.y + e.h / 2, 14, 2.6, 1.5, 30, [ENEMY_COLORS["9"], [255, 255, 255]]);
        if (e.hp > 0) {
            popup(e.x + e.w / 2, e.y - 8, e.hp + " to go");
            return;
        }
    }
    popEnemy(i);
};
var stepSpecialEnemy = function(e) {
    var to = nearest(e.x + e.w / 2, e.y + e.h / 2);
    var want, grounded, dx = to.x + to.w / 2 - e.x - e.w / 2, dy = to.y + to.h / 2 - e.y - e.h / 2;
    if (e.kind === "&") {
        // it goes for whoever is closest, and waits while anyone nearby faces it
        var all = everyone(), k, q;
        e.watched = false;
        for (k = 0; k < all.length; k++) {
            q = all[k];
            if (Math.abs(q.x - e.x) < 12 * T && Math.abs(q.y - e.y) < 8 * T && ((q.dir || 1) > 0) === (e.x > q.x)) {
                e.watched = true;
            }
        }
        if (!e.watched && !dead && deathTimer === 0 && Math.abs(dx) < 12 * T && Math.abs(dy) < 8 * T) {
            var far = Math.sqrt(dx * dx + dy * dy) || 1;
            e.x += dx / far * 1.1;
            e.y += dy / far * 1.1;
            e.xSpeed = dx > 0 ? 1 : -1;
        }
        return;
    }
    if (e.hurt > 0) {
        e.hurt--;
    }
    if (e.grace > 0) {
        e.grace--;
    }
    if (e.kind === "Z" && Math.abs(dx) < 9 * T && Math.abs(dy) < 4 * T && Math.abs(dx) > 4) {
        e.xSpeed = dx > 0 ? 1.5 : -1.5;
    }
    grounded = e.ySpeed === 0;
    want = e.xSpeed;
    if (want && (Math.abs(moveX(e, want) - want) > 0.01 || e.x < 0 || e.x + e.w > cols * T)) {
        e.x = limit(e.x, 0, cols * T - e.w);
        if (e.kind === "Z" && grounded && Math.abs(dx) < 9 * T) {
            e.ySpeed = -5.4;        // hop over it
        } else {
            e.xSpeed *= -1;
        }
    }
    if (e.kind === "9" && grounded && ++e.wait > 100) {
        e.ySpeed = -5;
        e.wait = 0;
    }
};
var bounceOff = function(up) {
    p.yVel = (p.flip ? -1 : 1) * (up ? -7.5 : -5);
    superJumpActive = true;     // (so letting go doesn't cut it short)
    p.squash = -6;
    puff(p.x + p.w / 2, p.flip ? p.y : p.y + p.h, 34);
    p.dashReady = p.hasDash;
};
var touchEnemy = function(i, up) {
    var e = enemies[i];
    var stomp = p.flip ? p.y > e.y + e.h / 2 : p.y + p.h < e.y + e.h / 2;
    var side = p.x + p.w / 2 > e.x + e.w / 2 ? 1 : -1;
    if (stomp && e.kind !== "N" && e.kind !== "&") {
        bounceOff(up);
        if (e.kind !== "%") {
            hurtEnemy(i, -side);
        }
    } else if (e.kind === "%" && side !== (e.xSpeed > 0 ? 1 : -1)) {
        popEnemy(i);            // got it from behind
    } else if (shieldCount <= 0 && !(e.kind === "9" && e.hurt > 0)) {
        die();
    }
};

// ---- bullets ----
var stepShots = function() {
    var i, j, o, gone, t, c, r, e, v;
    for (i = shots.length - 1; i >= 0; i--) {
        o = shots[i];
        o.x += o.vx;
        o.y += o.vy || 0;
        gone = --o.life <= 0 || o.x < 0 || o.x > cols * T || o.y < 0 || o.y > rows * T;
        c = fl(o.x / T);
        r = fl(o.y / T);
        t = gone ? "-" : tileAt(c, r);
        if (t === "R" || t === "`") {
            if (o.bounces > 8) {
                gone = true;
            } else if (o.last !== r * 1000 + c) {
                o.bounces = (o.bounces || 0) + 1;
                o.last = r * 1000 + c;
                v = o.vy || 0;
                o.vy = t === "R" ? -o.vx : o.vx;
                o.vx = t === "R" ? -v : v;
                o.x = (c + 0.5) * T;
                o.y = (r + 0.5) * T;
                o.life = 60;
            }
        } else if (t === "!") {
            switched = !switched;
            switchBusy = true;
            sound("switch");
            gone = true;
        } else if (t === "0") {
            lightBomb(c, r, 20);
            gone = true;
        } else if (isSolid(t)) {
            puff(o.x, o.y, 10);
            gone = true;
        }
        for (j = things.length - 1; j >= 0 && !gone; j--) {
            e = things[j];
            if (e.kind === "{" && overlaps({x: o.x - 4, y: o.y - 3, w: 8, h: 6}, {x: e.x + 6, y: e.y, w: T - 12, h: 28})) {
                popBalloon(j);
                gone = true;
            }
        }
        for (j = enemies.length - 1; j >= 0 && !gone; j--) {
            e = enemies[j];
            if (overlaps({x: o.x - 6, y: o.y - 3, w: 12, h: 6}, e)) {
                if (e.kind === "%" && o.vx * e.xSpeed < 0) {
                    puff(o.x, o.y, 10);     // off its shield
                } else {
                    hurtEnemy(j, o.vx > 0 ? 1 : -1);
                }
                gone = true;
            }
        }
        if (gone) {
            shots.splice(i, 1);
        }
    }
};

// ---- bombs ----
var lightBomb = function(c, r, fuse) {
    if (tileAt(c, r) !== "0") {
        return;
    }
    setLive(c, r, "-");
    sound("fuse");
    things.push({kind: "bomb", c: c, r: r, fuse: fuse || 70});
};
var explode = function(c, r) {
    var i, j, t, x = (c + 0.5) * T, y = (r + 0.5) * T, reach = 2.3 * T;
    var near = function(ox, oy) {
        return (ox - x) * (ox - x) + (oy - y) * (oy - y) < reach * reach;
    };
    for (i = r - 2; i <= r + 2; i++) {
        for (j = c - 2; j <= c + 2; j++) {
            t = tileAt(j, i);
            if (!near((j + 0.5) * T, (i + 0.5) * T)) {
                continue;
            }
            if (t === "}") {
                setLive(j, i, "-");
                splitTile(j, i, "}");
            } else if (t === "0") {
                lightBomb(j, i, 10);
            }
        }
    }
    for (i = enemies.length - 1; i >= 0; i--) {
        if (near(enemies[i].x + enemies[i].w / 2, enemies[i].y + enemies[i].h / 2)) {
            hurtEnemy(i, 0);
        }
    }
    spray(x, y, 40, 4.5, 1.5, 36, [[255, 200, 60], [255, 110, 30], [90, 90, 110]]);
    sound("boom");
    puff(x, y, 90);
    shakeScreen(9);
    if (shieldCount <= 0 && near(p.x + p.w / 2, p.y + p.h / 2)) {
        die();
    }
};

// ---- everything else that moves ----
var hurtBox = function() {
    return {x: p.x + 4, y: p.y + 4, w: p.w - 8, h: p.h - 8};
};
var zapBox = function(box) {
    if (bot && !botStepping && overlaps({x: bot.body.x + 4, y: bot.body.y + 4, w: bot.body.w - 8, h: bot.body.h - 8}, box)) {
        bot.hit = true;
    }
    if (shieldCount <= 0 && overlaps(hurtBox(), box)) {
        die();
    }
    for (var i = enemies.length - 1; i >= 0; i--) {
        if (enemies[i].kind !== "&" && overlaps(enemies[i], box)) {
            hurtEnemy(i, 0);
        }
    }
};
// Is something that can be crushed under this column?
var underneath = function(x, y, reach) {
    var all = [p].concat(enemies, solidOthers(), bot ? [bot.body] : []), i, o, r;
    for (i = 0; i < all.length; i++) {
        o = all[i];
        if (o.x < x + T - 3 && o.x + o.w > x + 3 && o.y > y + T - 2 && o.y - y < reach * T) {
            for (r = fl((y + T + 1) / T); r < fl(o.y / T); r++) {
                if (isSolid(tileAt(fl((x + T / 2) / T), r))) {
                    break;
                }
            }
            if (r >= fl(o.y / T)) {
                return true;
            }
        }
    }
    return false;
};
var stepRider = function(m, dy) {
    var i, above = [];
    for (i = 0; i < bodies.length; i++) {
        if (standsOn(bodies[i], m)) {
            above.push(bodies[i]);
        }
    }
    m.y += dy;
    for (i = 0; i < above.length; i++) {
        carry(above[i], 0, dy);
    }
};
// Is there room above m for whoever would end up on it after it rises?
var headroom = function(m, rise) {
    var i, b, top = m.y + rise;
    for (i = 0; i < bodies.length; i++) {
        b = bodies[i];
        if (b.x < m.x + m.w && b.x + b.w > m.x && b.y + b.h <= m.y + 1.5 && b.y + b.h > top - 0.5 &&
                !tilesFree(b, b.x, top - b.h)) {
            return false;
        }
    }
    return true;
};
// Clouds side by side sink together, or one would hold you up while the other sank
var sinkClouds = function() {
    var i, j, m, a, b, loaded = {}, weight = {}, riders = [], rows2 = [], moved = [];
    var friends2 = mates(), counted = {};
    // each person on a cloud counts once
    var count = function(row, who) {
        if (!counted[row + " " + who]) {
            counted[row + " " + who] = true;
            weight[row] = (weight[row] || 0) + 1;
        }
    };
    for (i = 0; i < platforms.length; i++) {
        m = platforms[i];
        if (m.kind !== "m") {
            continue;
        }
        // (they were made left to right, so a row is found as we go)
        a = platforms[i - 1];
        m.row = a && a.kind === "m" && a.x + a.w === m.x && a.home === m.home ? a.row : i;
        for (j = 0; j < friends2.length; j++) {
            b = friends2[j];
            // (positions sent over run a little behind a sinking cloud)
            if (b.x < m.x + m.w && b.x + b.w > m.x && b.y + b.h - m.y < 8 && b.y + b.h - m.y > -24 && Math.abs(b.vy || 0) < 3) {
                loaded[m.row] = true;
                count(m.row, "mate " + j);
            }
        }
        for (j = 0; j < bodies.length; j++) {
            b = bodies[j];
            if (standsOn(b, m)) {
                loaded[m.row] = true;
                if (b === p || (bot && b === bot.body)) {
                    count(m.row, b === p ? "me" : "bot");
                }
                if (riders.indexOf(b) < 0) {
                    riders.push(b);
                    rows2.push(m.row);
                }
            }
        }
    }
    for (i = 0; i < platforms.length; i++) {
        m = platforms[i];
        if (m.kind !== "m") {
            continue;
        }
        if (loaded[m.row]) {
            a = 0.8 * Math.max(1, weight[m.row] || 0);
            if (m.y < rows * T + 80 && tilesFree(m, m.x, m.y + a)) {
                m.y += a;
                moved[m.row] = a;
            }
        } else if (m.y > m.home && headroom(m, -1)) {
            m.y = Math.max(m.home, m.y - 1);
        }
    }
    // whoever was on a cloud that sank goes down with it, once
    for (i = 0; i < riders.length; i++) {
        a = moved[rows2[i]];
        if (a && tilesFree(riders[i], riders[i].x, riders[i].y + a)) {
            carry(riders[i], 0, a);
        }
    }
};
var stepClouds = function() {
    var i, j, m;
    sinkClouds();
    for (i = 0; i < platforms.length; i++) {
        m = platforms[i];
        if (m.kind === "m") {
            continue;
        } else if (m.kind === "W") {
            if (m.state === 0 && underneath(m.x, m.y, 8)) {
                m.state = 1;
            } else if (m.state === 1) {
                var ny = m.y + 9, on = null;
                for (j = 0; j < crates.length; j++) {
                    if (crates[j].x < m.x + m.w && crates[j].x + crates[j].w > m.x && crates[j].y >= m.y + m.h - 1 && crates[j].y < ny + m.h) {
                        on = crates[j];
                    }
                }
                if (on) {
                    m.y = on.y - m.h;
                    m.state = 2;
                    m.wait = 40;
                    shakeScreen(4);
                } else if (!tilesFree(m, m.x, ny) || ny + m.h > rows * T) {
                    m.y = Math.min(rows * T - m.h, fl((ny + m.h) / T) * T - m.h);
                    m.state = 2;
                    m.wait = 40;
                    shakeScreen(4);
                    dust(m.x + T / 2, m.y + T, 10);
                } else {
                    m.y = ny;
                }
                zapBox({x: m.x + 2, y: m.y + 4, w: m.w - 4, h: m.h - 2});
            } else if (m.state === 2 && --m.wait <= 0) {
                m.state = 3;
            } else if (m.state === 3) {
                var rise = -Math.min(1.2, m.y - m.home);
                if (headroom(m, rise)) {
                    stepRider(m, rise);     // (it waits rather than squash its rider)
                }
                if (m.y <= m.home) {
                    m.state = 0;
                }
            }
        }
    }
};
var popBalloon = function(i) {
    var e = things[i];
    sound("pop");
    spray(e.x + T / 2, e.y + 14, 12, 2.4, 1, 26, [[240, 70, 110]]);
    if (e.crate) {
        e.crate.balloon = false;
    }
    things.splice(i, 1);
};
var stepThings = function() {
    var i, j, o, x, y, k, a, c, r;
    thingTime++;
    if (!logic.length) {
        logicTime++;            // the spikes keep the blink blocks' time
    }
    stepClouds();
    for (i = things.length - 1; i >= 0; i--) {
        o = things[i];
        if (o.kind === "*") {
            a = thingTime * 1.5 * Math.PI / 180;
            for (k = 1; k <= 4; k++) {
                zapBox({x: o.x + Math.cos(a) * k * 17 - 5, y: o.y + Math.sin(a) * k * 17 - 5, w: 10, h: 10});
            }
        } else if (o.kind === "laser") {
            c = o.c + o.dx;
            r = o.r + o.dy;
            k = 0;
            while (c >= 0 && r >= 0 && c < cols && r < rows && !isSolid(tileAt(c, r))) {
                x = {x: c * T, y: r * T, w: T, h: T};
                var blocked = false;
                for (j = 0; j < crates.length; j++) {
                    blocked = blocked || overlaps(x, crates[j]);
                }
                if (blocked) {
                    break;
                }
                c += o.dx;
                r += o.dy;
                k++;
            }
            o.len = switched ? 0 : k * T;
            if (o.len) {
                x = (o.c + 0.5) * T;
                y = (o.r + 0.5) * T;
                zapBox(o.dx ? {x: o.dx > 0 ? x + T / 2 : x - T / 2 - o.len, y: y - 3, w: o.len, h: 6} :
                    {x: x - 3, y: y + T / 2, w: 6, h: o.len});
            }
        } else if (o.kind === ",") {
            for (j = 0; j < crates.length; j++) {
                a = crates[j];
                x = o.c * T - a.x;
                y = o.r * T - a.y;
                if (Math.abs(y) < T / 2 && Math.abs(x) < 6 * T && Math.abs(x) > T) {
                    moveX(a, x > 0 ? 1.4 : -1.4, true);
                    a.restX = a.x;
                } else if (Math.abs(x) < T / 2 && y < 0 && y > -6 * T) {
                    a.lifted = true;
                }
            }
        } else if (o.kind === "M") {
            if (o.state === 0 && everyone().some(function(q) {
                        return Math.abs(q.x + q.w / 2 - o.x - T / 2) < T && q.y > o.y;
                    }) && underneath(o.x, o.y, 12)) {
                o.state = 1;
                o.wait = 22;
            } else if (o.state === 1 && --o.wait <= 0) {
                o.state = 2;
                o.fallSpeed = 0;
            } else if (o.state === 2) {
                o.fallSpeed = Math.min(8, o.fallSpeed + 0.3);
                o.y += o.fallSpeed;
                zapBox({x: o.x + 9, y: o.y + 4, w: T - 18, h: T - 8});
                if (isSolid(tileAt(fl((o.x + T / 2) / T), fl((o.y + T - 4) / T))) || o.y > rows * T) {
                    spray(o.x + T / 2, o.y + T - 6, 16, 2.6, 1.5, 28, [[190, 232, 255], [255, 255, 255]]);
                    o.state = 3;
                    o.wait = 240;
                }
            } else if (o.state === 3 && --o.wait <= 0) {
                o.state = 0;
                o.y = o.homeY;
            }
        } else if (o.kind === "bomb") {
            if (--o.fuse <= 0) {
                things.splice(i, 1);
                explode(o.c, o.r);
                return;             // (dying may have reset everything)
            }
        } else if (o.kind === "{") {
            if (o.crate && crates.indexOf(o.crate) < 0) {
                o.crate = null;
            }
            for (j = 0; j < crates.length && !o.crate; j++) {
                a = crates[j];
                if (!a.balloon && Math.abs(a.x - o.x) < T * 0.6 && a.y > o.y + 6 && a.y < o.y + T + 8) {
                    o.crate = a;
                    a.balloon = true;
                }
            }
            var jumpers = everyone(), jj, hit = false;
            for (jj = 0; jj < jumpers.length; jj++) {
                a = jumpers[jj];
                var falling = a === p ? p.yVel : a.vy !== undefined ? a.vy : a.yVel;
                if (falling > 0.5 && a.x < o.x + T - 6 && a.x + a.w > o.x + 6 && a.y + a.h > o.y && a.y + a.h < o.y + 18) {
                    hit = true;
                    if (a === p) {
                        p.yVel = -6;
                        p.jump = false;
                        superJumpActive = true;
                    }
                }
            }
            if (hit) {
                popBalloon(i);
                continue;
            }
            if (o.crate) {
                o.x = o.crate.x - 1;
                o.y = o.crate.y - T;
            } else {
                o.x += limit(o.homeX - o.x, -1, 1);
                o.y += limit(o.homeY - o.y, -1, 1);
            }
        }
    }
    for (i = returns.length - 1; i >= 0; i--) {
        o = returns[i];
        if (--o.time <= 0 && !squareBusy(o.c, o.r)) {
            setLive(o.c, o.r, o.t);
            bump(o.c, o.r, 0);
            returns.splice(i, 1);
        }
    }
    var all = everyone(), q, who;
    for (i = 0; i < lavaLines.length; i++) {
        o = lavaLines[i];
        o.sides = o.sides || {};
        for (j = 0; j < all.length; j++) {
            q = all[j];
            who = q === p ? "me" : bot && q === bot.body ? "bot" : "mate " + q.name;
            k = q.x + q.w / 2 > o.x ? 1 : -1;
            if (o.sides[who] && k !== o.sides[who] && !lava && lineReaches(o, q)) {
                lava = {y: rows * T + 30};
                popup(q.x + q.w / 2, q.y - 20, "The lava is rising!");
                shakeScreen(6);
            }
            o.sides[who] = k;
        }
    }
    // a teammate touching a bomb lights it in your game too
    var team2 = mates();
    for (i = 0; i < team2.length; i++) {
        q = team2[i];
        for (r = fl(q.y / T); r <= fl((q.y + q.h - 1) / T); r++) {
            for (c = fl(q.x / T); c <= fl((q.x + q.w - 1) / T); c++) {
                lightBomb(c, r);
            }
        }
    }
    if (lava && !won) {
        lava.y -= 0.42;
        zapBox({x: -400, y: lava.y + 5, w: cols * T + 800, h: 4000});
    }
};

// A lava line is a tripwire: it reaches up and down to the first solid block
var lineReaches = function(o, q) {
    var row = fl((q.y + q.h / 2) / T), step = row > o.r ? 1 : -1, r, t;
    for (r = o.r; r !== row; r += step) {
        t = tileAt(o.c, r + step);
        if (BLOCKS[t] && BLOCKS[t].solid) {
            return false;
        }
    }
    return true;
};

// ---- one level for the whole team ----
// In a Together party everyone runs the level themselves and tells the others what
// they changed. The host also says where the enemies, crates and lifts are. The
// website carries the messages
var team = null;
// Blocks that each game works out for itself (gates, blink and switch blocks)
var workedOut = function(t) {
    return "QYTU12".indexOf(t) >= 0;
};
var makeCheckpoint = function(c, r) {
    var i, j;
    checkpoint = {c: c, r: r, coins: coinsFound, keys: keysHeld, glow: 0, ring: 0, saved: copyGrid(live),
        jumps: superJumpCount, speed: speedPowerUpCount, shield: shieldCount, switched: switched,
        gun: p.gun, ammo: p.ammo, endless: p.endless, extra: saveExtras()};
    // Broken blocks come back when you respawn
    for (i = 0; i < rows; i++) {
        for (var j = 0; j < cols; j++) {
            if (grid[i][j] === "B" || grid[i][j] === "d" || grid[i][j] === "u") {
                checkpoint.saved[i][j] = grid[i][j];
            }
        }
    }
    for (i = 0; i < things.length; i++) {
        if (things[i].kind === "bomb") {
            checkpoint.saved[things[i].r][things[i].c] = "0";
        }
    }
};
var pointName = function() {
    return checkpoint ? checkpoint.c + "," + checkpoint.r : "";
};
// after every start of a level: the same things get the same numbers for everyone
var teamReset = function() {
    var i;
    team.level = level;
    team.shadow = copyGrid(live);
    team.alive = {};
    team.boss = {};
    for (i = 0; i < enemies.length; i++) {
        enemies[i].id = i;
        team.alive[i] = true;
        if (enemies[i].kind === "9") {
            team.boss[i] = enemies[i].hp;
        }
    }
    for (i = 0; i < crates.length; i++) {
        crates[i].id = i;
    }
    team.switched = switched;
    team.point = pointName();
    team.quiet = 30;            // (what's still on its way from before is ignored)
};
var teamOn = function(host) {
    team = {host: host};
    teamReset();
};
var enemyById = function(id) {
    for (var i = 0; i < enemies.length; i++) {
        if (enemies[i].id === id) {
            return i;
        }
    }
    return -1;
};
var tenth = function(v) {
    return Math.round(v * 10) / 10;
};
// What we changed since last time (and, from the host, where things are)
var teamOut = function() {
    var r, c, i, id, e, o, now, out, any = false, cells = [], gone = [], hits = [];
    if (!team || team.level !== level || deathTimer > 0 || dead) {
        return null;
    }
    out = {lv: level};
    for (r = 0; r < rows && cells.length < 60; r++) {
        for (c = 0; c < cols && cells.length < 60; c++) {
            now = live[r][c];
            if (now !== team.shadow[r][c]) {
                team.shadow[r][c] = now;
                if (!workedOut(grid[r][c])) {
                    cells.push([c, r, now]);
                }
            }
        }
    }
    for (id in team.alive) {
        i = enemyById(+id);
        if (i < 0) {
            gone.push(+id);
            delete team.alive[id];
        } else if (enemies[i].kind === "9" && enemies[i].hp < team.boss[id]) {
            team.boss[id] = enemies[i].hp;
            hits.push([+id, enemies[i].hp]);
        }
    }
    if (cells.length) {
        out.c = cells;
        any = true;
    }
    if (gone.length) {
        out.d = gone;
        any = true;
    }
    if (hits.length) {
        out.h = hits;
        any = true;
    }
    if (switched !== team.switched) {
        team.switched = out.sw = switched;
        any = true;
    }
    if (pointName() !== team.point) {
        team.point = pointName();
        if (checkpoint) {
            out.cp = [checkpoint.c, checkpoint.r];
            any = true;
        }
    }
    if (team.host) {
        out.t = logicTime;
        out.e = [];
        for (i = 0; i < enemies.length && i < 60; i++) {
            e = enemies[i];
            out.e.push([e.id, tenth(e.x), tenth(e.y), tenth(e.xSpeed || 0), tenth(e.ySpeed || 0)]);
        }
        out.k = [];
        for (i = 0; i < crates.length && i < 40; i++) {
            out.k.push([crates[i].id, tenth(crates[i].x), tenth(crates[i].y)]);
        }
        out.m = [];
        for (i = 0; i < platforms.length && out.m.length < 30; i++) {
            o = platforms[i];
            if (!o.kind) {
                out.m.push([i, tenth(o.x), tenth(o.y), o.vx, o.vy]);
            }
        }
        any = true;
    } else if (p.pushing || p.dragging) {
        // the crate in our hands is ours to move
        out.k = [];
        for (i = 0; i < crates.length; i++) {
            if (Math.abs(crates[i].x - p.x) < T * 1.6 && Math.abs(crates[i].y - p.y) < T) {
                out.k.push([crates[i].id, tenth(crates[i].x), tenth(crates[i].y)]);
                any = true;
            }
        }
    }
    return any ? out : null;
};
// What a teammate sent. Nothing in it is trusted further than it has to be: squares
// can only empty or go back to how the level has them, and positions stay inside it
var teamIn = function(m, fromHost) {
    var i, k, c, r, t, old, o, x, y, door, doors = {};
    var list = function(v, most) {
        return v && v.length ? v.slice(0, most) : [];
    };
    var within = function(v, most) {
        return typeof v === "number" && v >= -2 * T && v <= most + 2 * T;
    };
    var whole = function(v, most) {
        return typeof v === "number" && v % 1 === 0 && v >= 0 && v < most;
    };
    if (!team || !m || m.lv !== level || team.level !== level || team.quiet > 0 || deathTimer > 0 || dead) {
        return;
    }
    var cells = list(m.c, 60);
    for (i = 0; i < cells.length; i++) {
        c = cells[i][0];
        r = cells[i][1];
        t = cells[i][2];
        if (!whole(c, cols) || !whole(r, rows) || workedOut(grid[r][c]) || (t !== "-" && t !== grid[r][c])) {
            continue;
        }
        old = live[r][c];
        if (old === t) {
            continue;
        }
        setLive(c, r, t);
        team.shadow[r][c] = t;
        if (t !== "-") {
            continue;
        }
        if (old === "$") {
            coinsFound++;
        } else if (old === "k") {
            keysHeld++;
        } else if (old === ".") {
            p.blueKeys++;
        } else if (old === "/") {
            p.greenKeys++;
        } else if (DOOR_KEYS[old]) {
            doors[old] = true;
        }
        splitTile(c, r, old);
    }
    for (door in doors) {
        if (keyFor(door) > 0) {
            useKey(door);
        }
    }
    var gone = list(m.d, 60);
    for (i = 0; i < gone.length; i++) {
        k = enemyById(gone[i]);
        if (k >= 0) {
            popEnemy(k);
        }
        delete team.alive[gone[i]];
    }
    var hits = list(m.h, 8);
    for (i = 0; i < hits.length; i++) {
        k = enemyById(hits[i][0]);
        if (k >= 0 && enemies[k].kind === "9" && whole(hits[i][1], 9) && hits[i][1] > 0 && hits[i][1] < enemies[k].hp) {
            team.boss[hits[i][0]] = enemies[k].hp = hits[i][1];
            enemies[k].hurt = 60;
        }
    }
    if (typeof m.sw === "boolean" && m.sw !== switched) {
        switched = team.switched = m.sw;
        switchBusy = true;
    }
    if (m.cp && whole(m.cp[0], cols) && whole(m.cp[1], rows) && grid[m.cp[1]][m.cp[0]] === "C" &&
            (!checkpoint || checkpoint.c !== m.cp[0] || checkpoint.r !== m.cp[1])) {
        makeCheckpoint(m.cp[0], m.cp[1]);
        team.point = pointName();
        popup(m.cp[0] * T + T / 2, m.cp[1] * T - 24, "Checkpoint!");
    }
    if (team.host) {
        // from a guest: only a crate they're pushing, and only a little way
        var held = list(m.k, 4);
        for (i = 0; i < held.length; i++) {
            for (k = 0; k < crates.length; k++) {
                o = crates[k];
                x = held[i][1];
                y = held[i][2];
                if (o.id === held[i][0] && within(x, cols * T) && within(y, rows * T) &&
                        Math.abs(x - o.x) < 2 * T && Math.abs(y - o.y) < 2 * T) {
                    o.x = x;
                    o.y = y;
                }
            }
        }
        return;
    }
    if (!fromHost) {
        return;
    }
    if (whole(m.t, 1e9) && Math.abs(m.t - logicTime) > 3) {
        logicTime = m.t;
    }
    // part of the way there each time, so nothing jumps
    var toward = function(thing, tx, ty) {
        var far = Math.abs(tx - thing.x) + Math.abs(ty - thing.y) > 2 * T;
        thing.x += (tx - thing.x) * (far ? 1 : 0.5);
        thing.y += (ty - thing.y) * (far ? 1 : 0.5);
    };
    var foes = list(m.e, 60);
    for (i = 0; i < foes.length; i++) {
        k = enemyById(foes[i][0]);
        if (k >= 0 && within(foes[i][1], cols * T) && within(foes[i][2], rows * T)) {
            toward(enemies[k], foes[i][1], foes[i][2]);
            enemies[k].xSpeed = limit(+foes[i][3] || 0, -8, 8);
            enemies[k].ySpeed = limit(+foes[i][4] || 0, -12, 12);
        }
    }
    var boxes = list(m.k, 40);
    for (i = 0; i < boxes.length; i++) {
        for (k = 0; k < crates.length; k++) {
            o = crates[k];
            var mine = (p.pushing || p.dragging) && Math.abs(o.x - p.x) < T * 1.6 && Math.abs(o.y - p.y) < T;
            if (o.id === boxes[i][0] && !mine && within(boxes[i][1], cols * T) && within(boxes[i][2], rows * T)) {
                toward(o, boxes[i][1], boxes[i][2]);
                o.restX = o.x;
            }
        }
    }
    var lifts = list(m.m, 30);
    for (i = 0; i < lifts.length; i++) {
        o = platforms[lifts[i][0]];
        if (o && !o.kind && within(lifts[i][1], cols * T) && within(lifts[i][2], rows * T)) {
            toward(o, lifts[i][1], lifts[i][2]);
            o.vx = limit(+lifts[i][3] || 0, -4, 4);
            o.vy = limit(+lifts[i][4] || 0, -4, 4);
        }
    }
};
// a teammate standing on a cloud or a plate counts
var mates = function() {
    return team ? others : [];
};
// The other players who share this level with you: a Together team, and the test bot
var friends = function() {
    return bot ? mates().concat([bot.body]) : mates();
};
var everyone = function() {
    return [p].concat(friends());
};
var nearest = function(x, y) {
    var all = everyone(), i, o, far, best = p, least = Infinity;
    for (i = 0; i < all.length; i++) {
        o = all[i];
        far = (o.x + o.w / 2 - x) * (o.x + o.w / 2 - x) + (o.y + o.h / 2 - y) * (o.y + o.h / 2 - y);
        if (far < least) {
            least = far;
            best = o;
        }
    }
    return best;
};

// ---- a test bot (dev admin tool) ----
// A second player on this screen only, run by the same code you are, so it touches
// everything the way you would. You can stand on it, and it can stand on you.
var bot = null, botStepping = false;
var BOT_MODES = ["stands still", "copies you", "follows you", "wanders"];
var botReset = function() {
    var k;
    for (k in p) {
        bot.body[k] = p[k];
    }
    var b = bot.body;
    b.x = bot.x;
    b.y = bot.y;
    b.lastX = b.x;
    b.lastY = b.y;
    b.xSpeed = b.yVel = b.drift = b.squash = b.bounce = b.lastSquash = 0;
    b.ride = b.rideX = b.standing = b.barrel = b.zip = b.swing = null;
    b.bubble = b.dashT = b.ammo = b.greenKeys = b.blueKeys = 0;
    b.gun = b.endless = b.flip = b.climbing = b.held = false;
    b.jumpLock = true;
    b.head = true;                  // (something you can stand on)
    b.mouth = 0;
    b.vx = b.vy = 0;
    bot.jumping = false;
    bot.shield = 0;
    bot.dir = 1;
};
var spawnBot = function() {
    if (!bot) {
        bot = {body: {}, mode: 0};
    }
    bot.x = p.x;
    bot.y = p.y;
    bot.level = level;
    botReset();
};
var botKeys = function() {
    var out = [], b = bot.body, dx = p.x - b.x, mode = bot.mode, i;
    if (mode === 1) {
        for (i = 0; i < keys.length; i++) {
            out[i] = keys[i];
        }
        out[82] = false;
    } else if (mode === 2 && Math.abs(dx) > 40) {
        out[dx > 0 ? RIGHT : LEFT] = true;
        out[UP] = !b.jump || b.pushing || p.y < b.y - 20;
    } else if (mode === 3) {
        if (b.hitX) {
            bot.dir = -bot.dir;
        }
        out[bot.dir > 0 ? RIGHT : LEFT] = true;
        out[UP] = !b.jump || b.age % 150 < 20;
    }
    if (mode > 1 && b.jump && !bot.jumping) {
        b.jumpLock = false;
    }
    bot.jumping = !b.jump;
    return out;
};
var stepBot = function() {
    if (!bot || bot.level !== level) {
        bot = null;
        return;
    }
    var me = p, mine = keys, b = bot.body;
    var held = {jumping: superJumpActive, shield: shieldCount, leaving: leaving, warp: warp, check: checkpoint,
        cheats: cheats, rows: others.length};
    if (bodies.indexOf(b) < 0) {
        bodies.push(b);
    }
    var pressed = botKeys();
    others.push(me);                // you are somebody's head to it
    me.head = true;
    me.vy = me.yVel;
    p = b;
    keys = pressed;
    cheats = {};
    superJumpActive = bot.jump === true;
    shieldCount = bot.shield;
    botStepping = true;
    bot.died = false;
    stepPlayer();
    if (lava && b.y + b.h > lava.y) {
        bot.died = true;
    }
    if (bot.hit) {
        bot.died = true;
        bot.hit = false;
    }
    botStepping = false;
    bot.jump = superJumpActive;
    bot.shield = shieldCount;
    p = me;
    keys = mine;
    cheats = held.cheats;
    superJumpActive = held.jumping;
    shieldCount = held.shield;
    leaving = held.leaving;         // (the way out and the flags are only for you)
    warp = held.warp;
    checkpoint = held.check;
    others.length = held.rows;
    b.vx = b.x - b.lastX;
    b.vy = b.yVel;
    if (bot.died) {
        puff(b.x + b.w / 2, b.y + b.h / 2, 60);
        botReset();
    }
};
var drawBot = function() {
    var b = bot.body;
    paintHero(b.x - b.squash / 2, b.y + b.squash, b.w + b.squash, b.h - b.squash, limit(b.vx, -3.4, 3.4),
        limit(b.vy, -6, 6), HERO_COLORS.blue, 0, 0);
    textAlign(CENTER, CENTER);
    write("Bot", b.x + b.w / 2, b.y - 9, 11, UI.cream, true);
};

var spikesOut = function(t) {
    return (t === "_") === (fl(logicTime / BLINK) % 2 === 0);
};
// Walking into one of the new blocks
var touchNew = function(t, c, r) {
    var x = c * T, y = r * T, i, a, b;
    if (t === "_" || t === "V") {
        if (spikesOut(t) && shieldCount <= 0 && p.y + p.h > y + T - 20) {
            die();
        }
    } else if (t === "d") {
        setLive(c, r, "-");
        returns.push({c: c, r: r, t: "d", time: 180});
        if (!p.hasDash) {
            popup(x + T / 2, y, "Press C to dash");
        }
        p.hasDash = p.dashReady = true;
        spray(x + T / 2, y + T / 2, 10, 2.2, 0.6, 24, [[90, 230, 255], [215, 250, 255]]);
    } else if (t === "f") {
        if (p.onFlip === 0) {
            p.flip = !p.flip;
            sound("whoosh");
            p.jump = false;
            p.yVel *= 0.3;
            superJumpActive = p.onTrampoline = false;
            puff(p.x + p.w / 2, p.y + p.h / 2, 40);
        }
        p.onFlip = 3;
    } else if (t === "J") {
        if (p.onBarrel > 0) {
            p.onBarrel = Math.max(p.onBarrel, 3);       // (get clear of it first)
        } else if (!p.barrel && Math.abs(p.x + p.w / 2 - x - T / 2) < 20 && Math.abs(p.y + p.h / 2 - y - T / 2) < 22) {
            p.barrel = {c: c, r: r, aim: -90};
            p.swing = p.zip = null;
            p.bubble = p.dashT = 0;
            p.jumpLock = true;
        }
    } else if (t === "u") {
        if (!p.bubble) {
            setLive(c, r, "-");
            returns.push({c: c, r: r, t: "u", time: 240});
            p.bubble = 1;
            p.flip = false;
            p.swing = p.zip = null;
            p.dashT = 0;
        }
    } else if (t === "=") {
        if (p.onZip === 0 && !p.zip) {
            for (i = 0; i < zips.length; i++) {
                if (zips[i].c === c && zips[i].r === r) {
                    a = zips[i];
                    b = zips[i % 2 ? i - 1 : i + 1];
                }
            }
            if (b) {
                var dx = (b.c - a.c) * T, dy = (b.r - a.r) * T, long = Math.sqrt(dx * dx + dy * dy);
                p.zip = {x: (a.c + 0.5) * T, y: a.r * T + 7, dx: dx / long, dy: dy / long, left: long};
                p.jumpLock = true;
                p.swing = null;
                p.bubble = p.dashT = 0;
            }
        }
        p.onZip = Math.max(p.onZip, 3);
    } else if (t === "0") {
        lightBomb(c, r);
    } else if (t === "." || t === "/") {
        setLive(c, r, "-");
        if (t === ".") {
            p.blueKeys++;
        } else {
            p.greenKeys++;
        }
        popup(x + T / 2, y, t === "." ? "Blue key!" : "Green key!");
    }
};

// Getting around in unusual ways. true: it did the moving this step
var moveSpecial = function(up, down, left, right) {
    var hit, i, o, far, best, fresh = up && p.early === 7, side = (right ? 1 : 0) - (left ? 1 : 0);
    var b = p.barrel, z = p.zip, s = p.swing;
    // red light and the free camera stop these too. A press on the ground isn't kept
    if (keys[67] && (p.jump || !p.hasDash || cheats.freecam || (online && online.still))) {
        keys[67] = false;
    }
    p.onFlip = Math.max(0, p.onFlip - 1);
    p.onZip = Math.max(0, p.onZip - 1);
    p.onBarrel = Math.max(0, p.onBarrel - 1);
    if (p.jump) {
        p.dashReady = p.hasDash;
    }
    if (b) {
        b.aim = limit(b.aim + side * 2.2, -165, -15);
        p.x = (b.c + 0.5) * T - p.w / 2;
        p.y = (b.r + 0.5) * T - p.h / 2;
        p.xSpeed = p.yVel = p.drift = 0;
        p.jump = false;
        if (!p.jumpLock && (up || keys[32]) && !(cheats.freecam || (online && online.still))) {
            p.drift = Math.cos(b.aim * Math.PI / 180) * 8;
            p.yVel = Math.sin(b.aim * Math.PI / 180) * 11;
            p.barrel = null;
            p.onBarrel = 24;
            sound("launch");
            p.early = 0;
            keys[32] = false;
            superJumpActive = true;
            p.dashReady = p.hasDash;
            shakeScreen(5);
            puff(p.x + p.w / 2, p.y + p.h / 2, 60);
        }
        touchAll(up);       // enemies, saws and lava still reach in
        return true;
    }
    if (z) {
        var step = Math.min(4, z.left);
        z.x += z.dx * step;
        z.y += z.dy * step;
        z.left -= step;
        moveX(p, z.x - p.w / 2 - p.x);
        moveY(p, z.y - 2 - p.y);
        p.xSpeed = p.yVel = p.drift = 0;
        p.jump = false;
        p.onZip = 20;
        // a wall in the way lets go of you (the line carries on without you)
        var caught = Math.abs(p.x + p.w / 2 - z.x) > 0.6 || Math.abs(p.y + 2 - z.y) > 0.6;
        if (fresh && !p.jumpLock || z.left <= 0 || caught) {
            p.drift = caught ? 0 : z.dx * 3;
            p.yVel = z.left > 0 && !caught ? -5 : 0;
            p.zip = null;
            p.early = 0;
        }
        touchAll(up);
        return true;
    }
    if (s) {
        s.vy += 0.22;
        s.vx = (s.vx + side * 0.13) * 0.996;
        var nx = p.x + p.w / 2 + s.vx, ny = p.y + p.h / 2 + s.vy;
        var dx = nx - s.x, dy = ny - s.y;
        far = Math.sqrt(dx * dx + dy * dy) || 1;
        if (far > s.len) {
            nx = s.x + dx / far * s.len;
            ny = s.y + dy / far * s.len;
        }
        var fromX = p.x, fromY = p.y;
        moveX(p, nx - p.w / 2 - p.x);
        moveY(p, ny - p.h / 2 - p.y);
        s.vx = p.x - fromX;
        s.vy = p.y - fromY;
        p.xSpeed = p.yVel = p.drift = 0;
        p.jump = false;
        if (!up) {
            p.drift = s.vx;
            p.yVel = Math.min(s.vy, 0) * 1.1 - 2;
            p.swing = null;
            superJumpActive = true;
        }
        touchAll(up);
        return true;
    }
    if (p.bubble) {
        p.bubble++;
        p.xSpeed = side * 1.6;
        p.drift = 0;
        p.yVel = -1.5;
        moveX(p, p.xSpeed);
        hit = moveY(p, p.yVel);
        p.jump = false;
        if (hit === -1 || p.bubble > 220 || (fresh && p.bubble > 8)) {
            spray(p.x + p.w / 2, p.y + p.h / 2, 14, 2.4, 0.5, 22, [[150, 215, 255], [255, 255, 255]]);
            p.bubble = 0;
            p.yVel = fresh ? -5 : 0;
            p.dashReady = p.hasDash;
        }
        touchAll(up);
        return true;
    }
    // --- the dash ---
    if (keys[67] && p.hasDash && p.dashReady && !p.jump && !p.dashT) {
        keys[67] = false;
        p.dashReady = false;
        p.dashT = 11;
        sound("whoosh");
        p.dashX = side || (up || down ? 0 : p.dir);
        p.dashY = (down ? 1 : 0) - (up ? 1 : 0);
        shakeScreen(3);
    }
    if (p.dashT) {
        p.dashT--;
        var pace = p.dashX && p.dashY ? 6.4 : 9;
        moveX(p, p.dashX * pace);
        moveY(p, p.dashY * pace * (p.flip ? -1 : 1));
        p.xSpeed = p.dashX * RUN_SPEED;
        p.drift = 0;
        p.yVel = p.dashT ? 0 : (p.dashY < 0 ? (p.flip ? 2.5 : -2.5) : 0);
        p.jump = false;
        superJumpActive = true;
        boost.push({x: p.x, y: p.y, dir: p.dashX || 1, life: 1});
        touchAll(up);
        return true;
    }
    // --- grabbing a grapple point ---
    if (hooks.length && up && !p.jump && p.late === 0 && p.yVel > -3 && !p.flip) {
        best = null;
        for (i = 0; i < hooks.length; i++) {
            o = hooks[i];
            far = Math.sqrt((o.x - p.x - p.w / 2) * (o.x - p.x - p.w / 2) + (o.y - p.y - p.h / 2) * (o.y - p.y - p.h / 2));
            if (far < 4 * T && o.y < p.y && (!best || far < best.len)) {
                best = {x: o.x, y: o.y, len: Math.max(30, far), vx: p.xSpeed + p.drift, vy: p.yVel};
            }
        }
        if (best) {
            p.swing = best;
            p.early = 0;
            return true;
        }
    }
    // --- upside down ---
    if (p.flip) {
        p.xSpeed = (right ? RUN_SPEED : 0) - (left ? RUN_SPEED : 0);
        if (p.jump && !p.jumpLock && up) {
            p.yVel = 5;
            p.jumpLock = true;
            p.squash = -3;
        }
        if (p.yVel > 0 && !superJumpActive) {
            p.yVel = up ? p.yVel * 1.017 : p.yVel / 1.15;
        }
        p.yVel = Math.max(p.yVel - 0.2, -5.8);
        moveX(p, p.xSpeed + p.drift);
        hit = moveY(p, p.yVel);
        p.jump = hit === -1;
        if (hit) {
            p.yVel = 0;
            superJumpActive = false;
            p.drift = 0;
        }
        touchAll(up);
        if (p.y < -12 * T) {
            die();
        }
        return true;
    }
    return false;
};

// ---- drawing them ----
// Little arrows drifting in along everywhere a magnet reaches
var magnetField = function(c, r) {
    var ways = [[1, 0], [-1, 0], [0, 1]], i, k, dx, dy, at, x, y;
    noStroke();
    for (i = 0; i < 3; i++) {
        dx = ways[i][0];
        dy = ways[i][1];
        for (k = 1; k <= 6 && !isSolid(tileAt(c + dx * k, r + dy * k)); k++) {
            at = k - (time % 40) / 40;
            x = (c + 0.5 + dx * at) * T;
            y = (r + 0.5 + dy * at) * T;
            fill(255, 120, 130, 150 - at * 20);
            triangle(x - dx * 6, y - dy * 6, x + dx * 3 - dy * 6, y + dy * 3 - dx * 6, x + dx * 3 + dy * 6, y + dy * 3 + dx * 6);
        }
    }
};
var drawThings = function() {
    var i, j, o, k, a, x, y;
    noStroke();
    // zipline cables
    for (i = 0; i + 1 < zips.length; i += 2) {
        pen([228, 232, 245], 2);
        line((zips[i].c + 0.5) * T, zips[i].r * T + 7, (zips[i + 1].c + 0.5) * T, zips[i + 1].r * T + 7);
        noStroke();
    }
    for (i = 0; i < platforms.length; i++) {
        o = platforms[i];
        if (o.kind === "m") {
            stamp("m||0|", o.x, o.y - CLOUD_TOP);
        } else if (o.kind === "W") {
            paintPiston(o.x, o.home, o.y + 3);
            pushMatrix();
            translate(o.x, o.y);
            crusherShape(o.state === 1 || (o.state === 2 && o.wait > 20));
            popMatrix();
        }
    }
    for (i = 0; i < things.length; i++) {
        o = things[i];
        if (o.kind === "*") {
            a = thingTime * 1.5 * Math.PI / 180;
            for (k = 1; k <= 4; k++) {
                x = o.x + Math.cos(a) * k * 17;
                y = o.y + Math.sin(a) * k * 17;
                fill(255, 120, 30);
                ellipse(x, y, 16, 16);
                fill(255, 225, 90);
                ellipse(x, y, 8, 8);
            }
        } else if (o.kind === "laser" && o.len && !editingMode) {
            x = (o.c + 0.5) * T + o.dx * T / 2;
            y = (o.r + 0.5) * T + o.dy * T / 2;
            for (j = 0; j < 2; j++) {
                k = j ? 3 : 8 + Math.sin(time * 0.3) * 2;
                fill(255, j ? 220 : 40, j ? 225 : 80, j ? 255 : 110);
                if (o.dx) {
                    rect(o.dx > 0 ? x : x - o.len, y - k / 2, o.len, k);
                } else {
                    rect(x - k / 2, y, k, o.len);
                }
            }
        } else if (o.kind === "M") {
            if (o.state < 3) {
                stamp("M||0|", o.x + (o.state === 1 ? Math.sin(time * 2) * 1.5 : 0), o.y);
            }
        } else if (o.kind === ",") {
            magnetField(o.c, o.r);
        } else if (o.kind === "{") {
            stamp("{||0|", o.x, o.y + (o.crate ? 0 : Math.sin(time * 0.06 + i) * 2));
        } else if (o.kind === "bomb") {
            pushMatrix();
            translate(o.c * T, o.r * T);
            bombShape(o.fuse % 16 < 8);
            popMatrix();
        }
    }
    if (p.swing) {
        pen([228, 232, 245], 2);
        line(p.swing.x, p.swing.y, p.x + p.w / 2, p.y + p.h / 2);
        noStroke();
    }
};
// (drawn over the player: the barrel you're in, your bubble, and the lava)
var drawOverThings = function() {
    var i, x, y, left, right;
    if (p.barrel) {
        x = (p.barrel.c + 0.5) * T;
        y = (p.barrel.r + 0.5) * T;
        pushMatrix();
        translate(x, y);
        rotate(p.barrel.aim + 90);
        translate(-T / 2, -T / 2);
        paint.J();
        fill(255, 214, 70);
        triangle(T / 2, -14, T / 2 - 7, -4, T / 2 + 7, -4);
        popMatrix();
    }
    if (p.bubble) {
        pen([190, 235, 255], 2);
        fill(150, 215, 255, 60);
        ellipse(p.x + p.w / 2, p.y + p.h / 2, 46 + Math.sin(time * 0.2) * 2, 46 - Math.sin(time * 0.2) * 2);
        noStroke();
    }
    if (lava) {
        left = cam.x - MIDX / cam.zoom - 20;
        right = cam.x + MIDX / cam.zoom + 20;
        y = lava.y;
        if (y < cam.y + (VH - MIDY) / cam.zoom + 40) {
            paintLiquid(left, y, right - left, Math.max(20, cam.y + VH / cam.zoom - y), true, settings.waves ? time : 0, LIQUIDS.l[0], LIQUIDS.l[1]);
        }
    }
};


// ============================= 7. DRAWING =============================

// The dots in the background, which connect when they are close
var dots = [];
for (var dotI = 0; dotI < (VW + VH) / 34; dotI++) {
    dots.push({x: VW * fixedRandom(dotI), y: VH * fixedRandom(dotI + 50),
        vx: fixedRandom(dotI + 90) - 0.5, vy: fixedRandom(dotI + 130) - 0.5, sx: 0, sy: 0});
}
var wrapTo = function(v, size) {
    return v - fl(v / size) * size;
};
// The dots connect when they are close
var drawDots = function(camX, camY, col) {
    var i, j, a, b, x, y, far, reach = 95, fall = loadedTheme === "snow" ? 0.9 : loadedTheme === "volcano" ? -0.7 : 0;
    for (i = 0; i < dots.length; i++) {
        a = dots[i];
        a.x += a.vx * dt;
        a.y += (a.vy + fall) * dt;
        a.sx = wrapTo(a.x - camX, VW);
        a.sy = wrapTo(a.y - camY, VH);
        for (j = 0; j < i; j++) {
            b = dots[j];
            x = a.sx - b.sx;
            y = a.sy - b.sy;
            if (x < reach && x > -reach && y < reach && y > -reach) {
                far = 1 - Math.sqrt(x * x + y * y) / reach;
                if (far > 0.08) {           // or it's too faint to see
                    pen(col, 1, 110 * far);
                    line(a.sx, a.sy, b.sx, b.sy);
                }
            }
        }
    }
    noStroke();
    ink(col, 170);
    for (i = 0; i < dots.length; i++) {
        j = 2 + i % 3;
        ellipse(dots[i].sx, dots[i].sy, j, j);
    }
};
var drawBackground = function(camX, camY) {
    var i, x, th = THEMES[loadedTheme], drop;
    image(themeImages[0], 0, 0, VW, VH);
    if (delag) {
        return;
    }
    if (th.shape !== "none") {
        for (i = 1; i < 3; i++) {
            x = -wrapTo(camX * (i === 1 ? 0.12 : 0.3), 600);
            drop = OY * 2 - 30 - limit(camY * (i === 1 ? 0.03 : 0.07), -30, 30);
            for (; x < VW; x += 600) {
                picture(themeImages[i], x, drop, 601, 662);
            }
            if (th.shape === "cave" && drop > 0) {
                noStroke();
                ink(i === 1 ? th.far : th.near);
                rect(0, 0, VW, drop + 1);
            }
        }
    }
    if (settings.dots) {
        drawDots(camX * 0.25, camY * 0.25, th.dots);
    }
};

// Things that float and bob up and down
var FLOATS = {$: true, k: true, j: true, S: true, h: true};

var rings = [];             // jump rings that were just used: {c, r, age}
// Blocks that are wobbling. power 0 means it was just placed, and pops in.
var bumps = [];
var bump = function(c, r, power) {
    for (var i = bumps.length - 1; i >= 0; i--) {
        if (bumps[i].c === c && bumps[i].r === r) {
            bumps.splice(i, 1);
        }
    }
    if (bumps.length < 60) {
        bumps.push({c: c, r: r, power: power, age: 0});
    }
};
// Slime that touches squashes as one lump, standing on its lowest block
var bumpStack = function(c, r, power) {
    var todo = [[c, r]], seen = {}, cells = [], at, i, low = r, left = c, right = c;
    while (todo.length && cells.length < 40) {
        at = todo.shift();
        if (seen[at[0] + "," + at[1]] || tileAt(at[0], at[1]) !== "z") {
            continue;
        }
        seen[at[0] + "," + at[1]] = true;
        cells.push(at);
        low = Math.max(low, at[1]);
        left = Math.min(left, at[0]);
        right = Math.max(right, at[0]);
        todo.push([at[0] + 1, at[1]], [at[0] - 1, at[1]], [at[0], at[1] + 1], [at[0], at[1] - 1]);
    }
    for (i = 0; i < cells.length; i++) {
        bump(cells[i][0], cells[i][1], power);
        if (bumps.length) {
            at = bumps[bumps.length - 1];
            at.base = low;
            at.mid = (left + right + 1) * T / 2;
            at.wide = (right - left + 1) * T;
        }
    }
};
var stepBumps = function() {
    for (var i = bumps.length - 1; i >= 0; i--) {
        bumps[i].age += dt;
        if (bumps[i].age > (bumps[i].power ? 50 : 14)) {
            bumps.splice(i, 1);
        }
    }
    for (i = rings.length - 1; i >= 0; i--) {
        rings[i].age += dt;
        if (rings[i].age > 24) {
            rings.splice(i, 1);
        }
    }
};
var bumpAt = function(c, r) {
    for (var i = 0; i < bumps.length; i++) {
        if (bumps[i].c === c && bumps[i].r === r) {
            return bumps[i];
        }
    }
    return null;
};
var levelAge = 99;          // time since the level opened. Blocks pop in at the start

// The arrows on the belts. A whole row of belts is one long belt, so the arrows
// slide across all of it, and shrink away at the ends.
var ARROW_GAP = T / 2;
var drawBelts = function(c0, c1, r0, r1) {
    var r, c, t, from, to, x, y, k, dir, move = (beltTime + Math.min(1, stepClock)) * BELT_SPEED;
    noStroke();
    fill(255, 214, 60);
    for (r = r0; r <= r1; r++) {
        for (c = c0; c <= c1; c++) {
            t = live[r][c];
            if (t !== "(" && t !== ")") {
                continue;
            }
            for (from = c; live[r][from - 1] === t; from--) {}
            for (to = c; live[r][to + 1] === t; to++) {}
            dir = t === ")" ? 1 : -1;
            y = r * T + 19.5;
            for (x = from * T + wrapTo(move * dir, ARROW_GAP); x < (to + 1) * T; x += ARROW_GAP) {
                k = Math.min(1, (x - from * T) / 7, ((to + 1) * T - x) / 7);
                if (levelAge < 60 && !editingMode && settings.wobble) {
                    k *= limit((levelAge - 12 - (Math.abs(x - p.x) + Math.abs(y - p.y)) / T * 1.7) / 10, 0, 1);
                }
                if (k > 0.05 && x > c0 * T - 9 && x < (c1 + 1) * T + 9) {
                    paintArrow(x, y, 4.5 * k, dir);
                }
            }
            c = to;
        }
    }
};
// Light triangles that float up from the fans
var drawWind = function() {
    var i, j, k, f, high, x, y;
    noStroke();
    for (i = 0; i < fans.length; i++) {
        f = fans[i];
        x = f.c * T;
        y = f.r * T;
        if (Math.abs(x - cam.x) > MIDX / cam.zoom + T || Math.abs(y - WIND * T / 2 - cam.y) > VH * 0.55 / cam.zoom + WIND * T) {
            continue;
        }
        if (editingMode || levelAge > 40) {
            paintFan(x, y, time);
        }
        for (high = 0; high < WIND && !isSolid(tileAt(f.c, f.r - 1 - high)); high++) {}
        for (j = 0; j < high && settings.waves; j++) {
            k = wrapTo(time / 40 + j / high * 3 + fixedRandom(j + f.c), 1);
            ink([190, 232, 255], 130 * Math.sin(k * Math.PI));
            paintUp(x + 5 + 25 * fixedRandom(j * 7 + f.c), y - 6 - k * (high * T - 10), 3.5);
        }
    }
};
var paintUp = function(x, y, s) {
    triangle(x - s, y + s, x, y - s, x + s, y + s);
};
/*  Blocks that are just a flat color, and liquids, are drawn as the biggest
    rectangles that fit instead of one by one. It's faster, and leaves no lines
    between them. skins remembers if the top is showing: 1 for no, 2 for yes.   */
var PIECES = {r: true, b: true, g: true, l: true, w: true};
var topShows = function(t, c, r) {
    var k = skins[r][c];
    if (!k) {
        k = skins[r][c] = joins(t, c, r - 1) ? 1 : 2;
    }
    return k;
};
var drawPieces = function(c0, c1, r0, r1, water, liquidsOnly) {
    var r, c, t, k, to, down, i, same, x, y, w, h, wide = c1 - c0 + 1, done = [], th = THEMES[loadedTheme] || THEMES.classic;
    // blocks that are wobbling are drawn on their own
    for (i = 0; i < bumps.length && settings.wobble; i++) {
        c = bumps[i].c;
        r = bumps[i].r;
        if (c >= c0 && c <= c1 && r >= r0 && r <= r1) {
            done[(r - r0) * wide + c - c0] = true;
        }
    }
    noStroke();
    for (r = r0; r <= r1; r++) {
        for (c = c0; c <= c1; c++) {
            t = live[r][c];
            if (!PIECES[t] || (liquidsOnly && !LIQUIDS[t]) || (t === "w") !== water || done[(r - r0) * wide + c - c0]) {
                continue;
            }
            k = topShows(t, c, r);
            for (to = c + 1; to <= c1 && live[r][to] === t && !done[(r - r0) * wide + to - c0] && topShows(t, to, r) === k; to++) {}
            for (down = r + 1, same = true; down <= r1 && same; down++) {
                for (i = c; i < to && same; i++) {
                    same = live[down][i] === t && !done[(down - r0) * wide + i - c0] && topShows(t, i, down) === 1;
                }
                if (!same) {
                    break;
                }
                for (i = c; i < to; i++) {
                    done[(down - r0) * wide + i - c0] = true;
                }
            }
            x = c * T;
            y = r * T;
            w = (to - c) * T;
            h = (down - r) * T;
            if (LIQUIDS[t]) {
                // lava laps over its neighbours by a hair, or a line shows between the pieces
                // (water is see-through, so there an overlap would show as a line)
                i = t === "l" ? 0.35 : 0;
                paintLiquid(x - i, y - (k === 2 ? 0 : i), w + i * 2, h + (k === 2 ? i : i * 2), k === 2, !settings.waves ? 0 : time, LIQUIDS[t][0], LIQUIDS[t][1]);
            } else {
                ink(t === "r" ? th.body : TONES[t][0]);
                rect(x - 0.25, y - 0.25, w + 0.5, h + 0.5);
                if (k === 2) {
                    ink(t === "r" ? th.cap : t === "g" ? [255, 255, 255] : shade(TONES.b[0], 0.3));
                    rect(x - 0.25, y, w + 0.5, 4);
                }
            }
            c = to - 1;
        }
    }
};
// Draws the blocks on screen. Water is drawn separately so it can go in front.
var drawBlocks = function(water) {
    var halfW = MIDX / cam.zoom, halfH = MIDY / cam.zoom;
    var c0 = Math.max(0, fl((cam.x - halfW) / T) - 1), c1 = Math.min(cols - 1, fl((cam.x + halfW) / T) + 1);
    var r0 = Math.max(0, fl((cam.y - halfH) / T) - 1), r1 = Math.min(rows - 1, fl((cam.y + halfH) / T) + 1);
    var r, c, t, row, k, x, y, i, b, sx, sy, low, bent, opening = levelAge < 60 && !editingMode && settings.wobble, big = [];
    drawPieces(c0, c1, r0, r1, water, opening);
    for (r = r0; r <= r1; r++) {
        row = live[r];
        for (c = c0; c <= c1; c++) {
            t = row[c];
            if (t === "-" || (t === "w") !== water) {
                continue;
            }
            if (swaps.length && !editingMode && (b = swapAt(c, r)) && b.on) {
                continue;       // drawSwaps is drawing it
            }
            if (t === "9" && editingMode) {
                big.push({c: c, r: r});         // (drawn last, over its neighbours)
                continue;
            }
            b = settings.wobble && bumps.length ? bumpAt(c, r) : null;
            if (PIECES[t] && (!opening || LIQUIDS[t]) && !b) {
                continue;       // drawPieces did it
            }
            x = c * T;
            y = r * T;
            sx = sy = 1;
            low = T / 2;
            if (opening) {
                k = Math.abs(x + 17 - p.x - 15) + Math.abs(y + 17 - p.y - 15);
                k = (levelAge - k / T * 1.7) / 16;
                if (k <= 0) {
                    continue;
                }
                sx = sy = k < 1 ? pop(k) : 1;
            }
            if (b && b.power) {
                k = Math.cos(b.age * 0.5) * Math.exp(-b.age / 10) * b.power;
                low = b.base === undefined ? T : (b.base - r + 1) * T;
                k *= T / low;       // (a tall stack moves no further than one block does)
                sy = 1 - k;
                sx = 1 + k * 0.3 * (b.wide ? T / b.wide : 1);
            } else if (b) {
                sx = sy = pop(b.age / 12);
            }
            bent = sx !== 1 || sy !== 1;
            if (bent) {
                pushMatrix();
                var mid = b && b.mid !== undefined ? b.mid : x + T / 2;
                translate(mid, y + low);
                scale(sx, sy);
                translate(-mid, -y - low);
                if (b && b.mid !== undefined) {
                    // (fills the hairline between blocks while they're stretched)
                    noStroke();
                    ink(TONES.z[0]);
                    if (tileAt(c + 1, r) === "z") {
                        rect(x + T - 1.5, y + 7, 3, T - 7);
                    }
                    if (tileAt(c, r + 1) === "z") {
                        rect(x, y + T - 1.5, T, 3);
                    }
                }
            }
            if (!editingMode && (t === "T" || t === "U" || t === "5" || t === "6") && logicTime % BLINK > BLINK - 30) {
                x += Math.sin(logicTime * 1.6) * 1.5;       // about to change
            }
            if (t === "q") {
                paintPlate(x, y, !editingMode && platePressed(t), null);
            } else if (t === "C") {
                paintFlag(x, y, !editingMode && checkpoint && checkpoint.c === c && checkpoint.r === r ? checkpoint.glow : 0);
            } else if (t === "p") {
                k = editingMode ? 255 : Math.min(255, (Math.abs(p.x - x) + Math.abs(p.y - y)) * 1.2);
                paintPortal(x, y, time, k);
            } else if (t === "@") {
                // The spot where the player starts pulses, like it always has
                k = Math.sin(time * 0.06);
                fill(255, 40 + 40 * k, 0, 110);
                ellipse(x + T / 2, y + T / 2, T + 8 + 4 * k, T + 8 + 4 * k);
                stamp("@|" + playerColor + "|0|", x, y);
            } else if (t === "P" || t === "v") {
                paintPlatform(x + 1, y + 10, 68, 20, t === "P" ? -1 : 0, t === "v" ? -1 : 0);
            } else if (t === "j" && !editingMode) {
                y += Math.sin(time * 0.07 + c) * 2.5;
                stamp("j||0|1", x, y);
                paintSpin(x, y, -time * 6);
            } else if ((t === "_" || t === "V") && !editingMode) {
                pushMatrix();
                k = Math.min(1, (logicTime % BLINK) / 12);
                k = k * k * (3 - 2 * k);
                // they shiver just before moving
                translate(x + (logicTime % BLINK > BLINK - 24 ? Math.sin(logicTime * 1.7) : 0), y);
                spikeShape(spikesOut(t) ? k : 1 - k);
                popMatrix();
            } else if (t === "t") {
                paintWarp(x, y, time);
            } else if (t === "!") {
                paintSwitch(x, y, switchLook);
            } else if (t === "O") {
                for (k = 0, i = 0; i < rings.length; i++) {
                    k = rings[i].c === c && rings[i].r === r ? 1 - rings[i].age / 24 : k;
                }
                paintRing(x, y + (editingMode || !settings.wobble ? 0 : Math.sin(time * 0.07 + c) * 2), k);
            } else {
                if (PIECES[t]) {
                    k = skinFor(t, c, r);
                } else {
                    k = skins[r][c];
                    if (!k) {
                        k = skins[r][c] = skinFor(t, c, r);
                    }
                }
                if (FLOATS[t] && !editingMode && settings.wobble) {
                    y += Math.sin(time * 0.07 + c) * 2.5;
                }
                if (t === "$" && !editingMode && settings.wobble && sprites[k]) {
                    i = 0.12 + 0.88 * Math.abs(Math.cos(time * 0.045 + c * 0.5));
                    picture(sprites[k], x + T / 2 - 22.5 * i, y - 5, 45 * i, 45);
                } else {
                    stamp(k, x, y);
                }
            }
            if (bent) {
                popMatrix();
            }
        }
    }
    for (i = 0; i < big.length; i++) {
        x = big[i].c * T - 10;
        y = big[i].r * T + T - 56;
        pushMatrix();
        translate(x + 28, y + 58);
        scale(56 / 30);
        paintEnemy(-15, -31, 30, 30, -1, "9");
        popMatrix();
        noFill();
        stroke(255, 205, 60, 190);
        strokeWeight(1.5);
        rect(x, y, 56, 56, 3);
        noStroke();
    }
    if (!water) {
        drawBelts(c0, c1, r0, r1);
        drawWind();
    }
};
// The ring that spreads out from a checkpoint you just reached, fading as it grows
var RING_MAX = 900;
var drawCheckpointRing = function() {
    if (editingMode || !checkpoint || checkpoint.ring === undefined || checkpoint.ring >= RING_MAX) {
        return;
    }
    var size = Math.min(RING_MAX, checkpoint.ring + 18 * Math.min(1, stepClock));
    var fade = 1 - size / RING_MAX;
    fill(0, 230, 0, Math.max(0, 180 - size / 4) * fade);
    stroke(0, 230, 0, 255 * fade * fade);
    strokeWeight(22);
    ellipse((checkpoint.c + 0.5) * T, (checkpoint.r + 0.5) * T, size, size);
    noStroke();
};
var drawCannons = function() {
    for (var i = 0; i < cannons.length; i++) {
        var o = cannons[i];
        if (Math.abs(o.c * T - cam.x) > MIDX / cam.zoom + 60 || Math.abs(o.r * T - cam.y) > MIDY / cam.zoom + 60) {
            continue;
        }
        // Turns smoothly, the short way around
        o.aim = o.aim === undefined ? o.angle : o.aim + (wrapTo(o.angle - o.aim + 180, 360) - 180) * ease(0.2);
        var kick = !editingMode && o.shot ? Math.max(0, 14 - (o.timer || 0)) * 0.6 : 0;
        var full = Math.max(0, o.timer - 60) / 30;
        // (while the level opens it grows in with the blocks, barrel and all)
        var grown = 1;
        if (levelAge < 60 && !editingMode && settings.wobble) {
            grown = (levelAge - (Math.abs(o.c * T + 17 - p.x - 15) + Math.abs(o.r * T + 17 - p.y - 15)) / T * 1.7) / 16;
            if (grown <= 0) {
                continue;
            }
            grown = grown < 1 ? pop(grown) : 1;
        }
        pushMatrix();
        translate((o.c + 0.5) * T, (o.r + 0.5) * T);
        scale(grown);
        translate(-(o.c + 0.5) * T, -(o.r + 0.5) * T);
        pushMatrix();
        translate((o.c + 0.5) * T, (o.r + 0.5) * T);
        if (full > 0) {
            translate(random(-1, 1) * full, random(-1, 1) * full);
        }
        rotate(o.aim);
        noStroke();
        ink(mix([66, 70, 92], [255, 110, 40], limit(full, 0, 1)));
        rect(-kick, -7 - full, 24, 14 + full * 2);
        popMatrix();
        stamp("c||0|", o.c * T, o.r * T);
        paintCannonEye(o.c * T, o.r * T, Math.cos(o.aim * Math.PI / 180), Math.sin(o.aim * Math.PI / 180));
        popMatrix();
    }
};
var drawPlayer = function() {
    var part = Math.min(1, stepClock), s = (p.lastSquash + (p.squash - p.lastSquash) * part) * 0.8, k = 1, spin = 0, moving = Math.abs(p.xSpeed) > 0.3;
    var x = p.x + p.w / 2, y = p.y + p.h, air = p.jump || p.climbing ? 0 : Math.min(3.5, Math.abs(p.yVel) * 0.5);
    p.eyeX += (limit(p.xSpeed, -3.4, 3.4) - p.eyeX) * ease(0.25);
    p.eyeY += ((p.climbing ? 0 : limit(p.yVel, -6, 6)) - p.eyeY) * ease(0.3);
    p.lean += (limit(p.xSpeed, -3, 3) * (p.jump ? 1.6 : 3) - p.lean) * ease(0.2);
    if (leaving) {
        // Swirl into the portal
        k = limit((leaving.t + 1 - part) / leaving.full, 0, 1);
        spin = (1 - k) * (1 - k) * 540;
        y -= p.h / 2 * (1 - k);
    } else if (p.age < 16) {
        k = pop((p.age + part) / 16);
    }
    if (shieldCount > 0 && (shieldCount > 100 || shieldCount % 16 < 9)) {
        pen([150, 210, 255], 2);
        fill(70, 150, 255, 60);
        ellipse(x, p.y + p.h / 2, 58 + Math.sin(time * 0.15) * 2, 58 - Math.sin(time * 0.15) * 2);
        noStroke();
    }
    if (p.jump && !moving && !leaving) {
        s += Math.sin(time * 0.08) * 0.5;       // breathing
    }
    s -= air;
    pushMatrix();
    translate(x, y - (k < 1 && !leaving ? p.h / 2 * (1 - k) : 0));
    rotate(p.lean * (leaving ? 0 : 1) + spin);
    scale(k);
    if (cheats.invert || p.flip) {
        translate(0, -p.h);
        scale(1, -1);
        translate(0, 0);
    }
    paintHero(-(p.w + s) / 2, -p.h + s, p.w + s, p.h - s, p.eyeX, p.eyeY, heroColor(), blinkNow(190),
        p.lastMouth + (p.mouth - p.lastMouth) * part);
    popMatrix();
};
var drawEffects = function() {
    var i, o, k, s, x, y, back = 1 - Math.min(1, stepClock);
    noStroke();
    for (i = 0; i < particles.length; i++) {
        o = particles[i];
        // part of the way back to where it was a step ago
        x = o.x - o.vx * back;
        y = o.y - (o.vy - o.g) * back;
        k = Math.min(1, (o.life + back) / o.full);
        s = o.size;
        ink(o.col, 255 * Math.min(1, k * 2));
        if (o.half) {
            // half of a block, spinning away
            pushMatrix();
            translate(x, y);
            rotate(o.turn - o.spin * back);
            triangle(-s * o.half / 3, -s * o.half / 3, s * 2 / 3 * o.half, -s * o.half / 3, -s * o.half / 3, s * 2 / 3 * o.half);
            popMatrix();
        } else if (o.box) {
            ink(o.col, 110 * k);
            s *= 0.5 + k / 2;
            rect(x - s / 2, y - s / 2, s, s, s / 10);
        } else if (o.puff) {
            // a flat ring that opens out and thins
            noFill();
            stroke(255, 255, 255, 230 * k);
            strokeWeight(0.5 + 2.5 * k);
            ellipse(x, y, s * (1.7 - k), s * (0.55 - 0.3 * k));
            noStroke();
        } else if (o.speck) {
            ink(o.col, 190 * k);
            s *= 0.35 + 0.65 * k;
            rect(x - s / 2, y - s / 2, s, s, 1);
        } else {
            ellipse(x, y, s, s * 0.8);
        }
    }
    for (i = 0; i < cannonballs.length; i++) {
        o = cannonballs[i];
        for (k = 3; k > 0; k--) {
            fill(255, 120, 40, 120 - k * 30);
            ellipse(o.x - o.vx * k * 0.9, o.y - o.vy * k * 0.9, 10 - k * 1.8, 10 - k * 1.8);
        }
        fill(255);
        ellipse(o.x, o.y, 10, 10);
        fill(240, 50, 50);
        ellipse(o.x, o.y, 6, 6);
    }
};
var drawPopups = function() {
    textAlign(CENTER, CENTER);
    for (var i = 0; i < popups.length; i++) {
        var o = popups[i];
        var left = o.life + 1 - Math.min(1, stepClock);
        write(o.s, o.x, o.y + (left - o.life) * 0.7, 12 * pop((50 - left) / 12), UI.cream, true, Math.min(255, left * 10));
    }
};
// Between two steps, moving things are drawn part of the way along. This keeps
// motion smooth when the frame rate isn't exactly 60.
var movers = function() {
    return bodies.concat(platforms, enemies, saws, cannonballs, things);
};
var glided = [];
var glide = function(k) {
    glided = movers();
    for (var i = 0; i < glided.length; i++) {
        var o = glided[i];
        o.realX = o.x;
        o.realY = o.y;
        if (o.lastX !== undefined) {
            o.x = o.lastX + (o.x - o.lastX) * k;
            o.y = o.lastY + (o.y - o.lastY) * k;
        }
    }
};
var unglide = function() {
    for (var i = 0; i < glided.length; i++) {
        glided[i].x = glided[i].realX;
        glided[i].y = glided[i].realY;
    }
    glided = [];
};
var drawOthers = function() {
    var i, o, col, see = online && online.passThrough ? context() : null;
    if (see) {
        see.save();
        see.globalAlpha = 0.45;
    }
    textAlign(CENTER, CENTER);
    for (i = 0; i < others.length; i++) {
        o = others[i];
        col = HERO_COLORS[o.color] || HERO_COLORS.blue;
        // They squash when someone lands on them
        if (p.ride === o && !o.stoodOn) {
            o.squash = 7;
        }
        o.stoodOn = p.ride === o;
        o.squash = (o.squash || 0) * (1 - ease(0.15));
        paintHero(o.x - o.squash / 2, o.y + o.squash, o.w + o.squash, o.h - o.squash, limit(o.vx, -3.4, 3.4),
            limit(o.vy, -6, 6), col, 0, o.mouth || 0);
        // the name goes above the whole stack when you're standing on them
        var top = p.x < o.x + o.w && p.x + p.w > o.x && p.y < o.y && p.y + p.h > o.y - 20 ? p.y : o.y;
        var above = 0;
        for (var j = 0; j < i; j++) {
            if (Math.abs(others[j].x - o.x) < 40 && Math.abs(others[j].y - o.y) < 20) {
                above++;
            }
        }
        write(o.name, o.x + o.w / 2, top - 9 - above * 13, 11, UI.cream, true);
    }
    if (see) {
        see.restore();
    }
};
var drawHitboxes = function(only) {
    var c, r, t, i, o, col;
    var box = function(x, y, w, h, color) {
        if (only) {
            noStroke();
            fill(color);
        } else {
            noFill();
            stroke(color);
            strokeWeight(1.5);
        }
        rect(x, y, w, h);
    };
    if (only) {
        noStroke();
        fill(255);
        rect(cam.x - VW, cam.y - VH, VW * 2, VH * 2);
    }
    for (r = fl((cam.y - VH / 2) / T) - 1; r <= fl((cam.y + VH / 2) / T) + 1; r++) {
        for (c = fl((cam.x - VW / 2) / T) - 1; c <= fl((cam.x + VW / 2) / T) + 1; c++) {
            t = tileAt(c, r);
            if (t === "-" || c < 0 || r < 0) {
                continue;
            }
            col = t === "l" || t === "s" ? color(230, 30, 30) : t === "w" ? color(40, 120, 255) :
                isSolid(t) ? color(30, 30, 40) : color(240, 180, 0);
            box(c * T, r * T, T, T, col);
        }
    }
    var lists = [platforms, crates, enemies, saws, cannonballs, others];
    var tones = [color(255, 130, 0), color(150, 90, 40), color(230, 30, 30), color(200, 0, 160), color(90, 90, 90), color(150, 60, 255)];
    for (i = 0; i < lists.length; i++) {
        for (r = 0; r < lists[i].length; r++) {
            o = lists[i][r];
            box(o.x, o.y, o.w || 20, o.h || 20, tones[i]);
        }
    }
    box(p.x, p.y, p.w, p.h, color(0, 180, 80));
    noStroke();
};
// ---- admin effects, the way DASH draws them (only the website switches these on) ----
var context = function() {
    return online && online.context ? online.context() : null;
};
var blend = function(how) {
    var c = context();
    if (c) {
        c.globalCompositeOperation = how;
    }
};
var addTrail = function(x, y) {
    var last = trail.length ? trail[trail.length - 1] : null, i, d, n;
    if (!last || trailCut) {
        trailCut = false;
        trail.push({x: x, y: y, h: trailHue, life: 1});
        return;
    }
    d = dist(last.x, last.y, x, y);
    if (d > 300) {
        trailCut = true;        // a teleport or respawn starts a new ribbon
        return;
    }
    n = fl(d / 5);
    for (i = 1; i <= n; i++) {
        trailHue = (trailHue + 1.2) % 360;
        trail.push({x: last.x + (x - last.x) * i / n, y: last.y + (y - last.y) * i / n, h: trailHue, life: 1});
    }
};
var rainbowAt = function(h) {
    var c = (h % 360) / 60, x = 1 - Math.abs(c % 2 - 1);
    var r = c < 1 ? [1, x, 0] : c < 2 ? [x, 1, 0] : c < 3 ? [0, 1, x] : c < 4 ? [0, x, 1] : c < 5 ? [x, 0, 1] : [1, 0, x];
    return [r[0] * 255, r[1] * 255, r[2] * 255];
};
// Drawn before the player: fading copies of you and lines of wind
var boost = [];
var drawBoost = function() {
    var i, o, col = heroColor(), y;
    noStroke();
    for (i = boost.length - 1; i >= 0; i--) {
        o = boost[i];
        o.life -= dt / 14;
        if (o.life <= 0) {
            boost.splice(i, 1);
            continue;
        }
        ink(col, 90 * o.life);
        rect(o.x + p.w * (1 - o.life) * 0.15, o.y + p.h * (1 - o.life) * 0.15, p.w * (0.7 + 0.3 * o.life), p.h * (0.7 + 0.3 * o.life), 4);
    }
    if (boost.length) {
        o = boost[boost.length - 1];
        for (i = 0; i < 3; i++) {
            y = p.y + 5 + i * 10;
            fill(255, 255, 255, 190 * o.life);
            rect(p.x + p.w / 2 - o.dir * (30 + wrapTo(time * 5 + i * 13, 22)) - 8, y, 16, 2, 1);
        }
    }
};
var drawTrail = function() {
    var i, t, size;
    noStroke();
    for (i = trail.length - 1; i >= 0; i--) {
        t = trail[i];
        t.life -= dt / 40;
        if (t.life <= 0) {
            trail.splice(0, i + 1);
            break;
        }
        ink(rainbowAt(t.h), 160 * t.life);
        size = p.w * t.life;
        rect(t.x - size / 2, t.y - size / 2, size, size, size / 4);
    }
};

// The transporter: you dissolve into a column of sparkles and shimmer back in
var BEAM_OUT = 42, BEAM_GAP = 10, BEAM_IN = 44;
var stepBeam = function() {
    beam.t++;
    var moved = beam.t >= BEAM_OUT + BEAM_GAP / 2;
    p.x = p.lastX = moved ? beam.tx : beam.fx;
    p.y = p.lastY = moved ? beam.ty : beam.fy;
    p.xSpeed = p.yVel = p.drift = 0;
    p.jump = false;
    if (beam.t >= BEAM_OUT + BEAM_GAP + BEAM_IN) {
        beam = null;
    }
};
var smoothly = function(v) {
    v = limit(v, 0, 1);
    return v * v * (3 - 2 * v);
};
var beamLook = function(t) {
    var mid = BEAM_OUT + BEAM_GAP / 2, u = t - mid;
    if (u < 0) {
        return {a: 1 - smoothly((t - 8) / 28), k: Math.sin(limit(t / mid, 0, 1) * Math.PI), dir: -1};
    }
    return {a: smoothly((u - 12) / 26), k: Math.sin(limit(u / (BEAM_IN + BEAM_GAP / 2), 0, 1) * Math.PI), dir: 1};
};
var drawBeam = function(look, t, under) {
    var x = p.x + p.w / 2, y = p.y + p.h / 2, w = p.w, h = p.h, k = look.k, i, pass, c, sx, tw, hx, hy, px, py, size;
    if (k <= 0.01) {
        return;
    }
    noStroke();
    if (under) {
        // a soft column of golden light with drifting streaks
        for (c = 0; c < 3; c++) {
            fill(255, 196, 70, 34 * k);
            rect(x - w * (0.7 + c * 0.2), y - h * (1.15 + c * 0.15), w * (1.4 + c * 0.4), h * (2.3 + c * 0.3), w * 0.45);
        }
        for (i = 0; i < 5; i++) {
            sx = x + (i - 2) * w * 0.26 + Math.sin(t * 0.05 + i * 1.2) * 3;
            fill(255, 170, 40, 70 * k * (0.5 + 0.5 * Math.sin(t * 0.12 + i * 1.6)));
            rect(sx - 1.2, y - h * 1.2, 2.4, h * 2.4);
        }
        return;
    }
    // twinkling motes drifting through the body
    for (pass = 0; pass < 2; pass++) {
        if (pass === 1) {
            blend("lighter");
        }
        for (i = 0; i < 46; i++) {
            tw = Math.sin(t * 0.16 + i);
            if (tw <= 0) {
                continue;
            }
            tw = tw * tw * tw;
            hx = fixedRandom(i);
            hy = fixedRandom(i + 60);
            px = x + (hx - 0.5) * w * 1.25 + Math.sin(t * 0.07 + i * 0.6) * 2;
            py = y - h * 0.95 + wrapTo((hy + look.dir * t * 0.006 * (0.5 + hx)) * 1000, 1000) / 1000 * h * 1.9;
            size = (1.8 + 3.4 * tw) * (0.6 + 0.4 * k);
            if (pass === 0) {
                fill(255, 150, 0, 235 * k * tw);
                rect(px - size * 1.5, py - 0.8, size * 3, 1.6);
                rect(px - 0.8, py - size * 1.5, 1.6, size * 3);
                fill(255, 215, 90, 245 * k * tw);
                ellipse(px, py, size, size);
            } else {
                fill(255, 240, 200, 160 * k * tw);
                ellipse(px, py, size * 0.6, size * 0.6);
            }
        }
    }
    blend("source-over");
};
var paintSkull = function(x, y, s) {
    var l = x - s / 2, t = y - s / 2, i;
    noStroke();
    fill(238, 236, 224);
    rect(l, t, s, s, s * 0.08);
    fill(214, 210, 196);
    triangle(l + s, t + s * 0.08, l + s, t + s * 0.96, l + s * 0.08, t + s);
    fill(20);
    rect(l + s * 0.14, t + s * 0.24, s * 0.28, s * 0.3, s * 0.06);
    rect(l + s * 0.58, t + s * 0.24, s * 0.28, s * 0.3, s * 0.06);
    triangle(x, t + s * 0.58, x - s * 0.08, t + s * 0.7, x + s * 0.08, t + s * 0.7);
    rect(l + s * 0.18, t + s * 0.79, s * 0.64, s * 0.04);
    for (i = 0; i < 4; i++) {
        rect(l + s * (0.26 + i * 0.16) - 1, t + s * 0.73, 2, s * 0.17);
    }
};
var drawMe = function() {
    var look, c = context(), k, x, y, i;
    if (warp !== null) {
        k = limit((warp.t + Math.min(1, stepClock)) / 16, 0, 1);
        x = p.x + p.w / 2;
        y = p.y + p.h / 2;
        noFill();
        for (i = 0; i < 2; i++) {
            stroke(110, 240, 235, 230 * (1 - k));
            strokeWeight(2.5 - i);
            ellipse(x, y, 16 + (34 + i * 16) * k, 16 + (34 + i * 16) * k);
            ellipse(warp.fx, warp.fy, 16 + (34 + i * 16) * (1 - k), 16 + (34 + i * 16) * (1 - k));
        }
        noStroke();
        if (k < 1) {
            pushMatrix();
            translate(warp.fx, warp.fy);
            rotate(k * 270);
            scale(Math.max(0.05, 1 - k));
            paintHero(-p.w / 2, -p.h / 2, p.w, p.h, 0, 0, heroColor(), 0);
            popMatrix();
        }
    }
    if (doom > 0) {
        paintSkull(p.x + p.w / 2, p.y + p.h / 2, p.w * 1.4);
    } else if (beam !== null) {
        look = beamLook(beam.t);
        drawBeam(look, beam.t, true);
        if (c) {
            c.globalAlpha = look.a;
        }
        if (look.a > 0.01) {
            drawPlayer();
        }
        if (c) {
            c.globalAlpha = 1;
        }
        drawBeam(look, beam.t, false);
    } else {
        drawPlayer();
    }
    // the ring that fills while you hold R
    if (resetHold > 0) {
        noFill();
        stroke(255 - resetHold / 1.1, 0, 0);
        strokeWeight(4);
        arc(p.x + p.w / 2, p.y + p.h / 2, p.w * 1.6, p.h * 1.6, 0, resetHold);
        noStroke();
    }
};

// The orbital strike: a target locks on while the world darkens, then three
// lasers slam into it, and whatever was caught is left as smoke (or a skull)
var STRIKE_AIM = 75, STRIKE_FIRE = 60, STRIKE_AFTER = 230, STRIKE_SIZE = 0.55;
var washOver = function(s, r, g, b, a) {
    if (a > 0.5) {
        noStroke();
        fill(r, g, b, a);
        rect(s.x - 5000, s.y - 5000, 10000, 10000);
    }
};
var drawStrike = function(s, every) {
    var R = 95, fireT = s.t - STRIKE_AIM, i, j, k, f, cr, spin, blink, hue, angles, ang, dx, dy, wob, along, across, size, pts, a, bx, by, len, lx, ly, after, fade, o;
    if (fireT < 0) {
        k = s.t / STRIKE_AIM;
        washOver(s, 10, 0, 25, 120 * smoothly(k * 1.4));
        blend("lighter");
        noStroke();
        for (i = 0; i < 4; i++) {
            fill(255, 30, 20, (18 + 22 * k) * (1 - i * 0.2));
            ellipse(s.x, s.y, R * (1.4 + i * 0.9), R * (1.4 + i * 0.9));
        }
        if (jitter(0, 1) < 0.55 + 0.45 * k) {
            stroke(255, 40, 40, 90 + 150 * k);
            strokeWeight(1.5 + 3 * k);
            line(s.x + jitter(-2, 2) * (1 - k), s.y - 1600, s.x, s.y);
        }
        blend("source-over");
        blink = Math.sin(s.t * (0.14 + 0.5 * k)) > 0;
        noFill();
        stroke(255, 30, 30, 120 + 135 * k);
        strokeWeight(5);
        cr = R * 2 * (1.7 - k * 0.7);
        ellipse(s.x, s.y, cr, cr);
        strokeWeight(4);
        spin = s.t * 4 + k * k * 160;
        for (i = 0; i < 4; i++) {
            arc(s.x, s.y, R * 1.25, R * 1.25, spin % 360 + i * 90 + 10, spin % 360 + i * 90 + 60);
        }
        strokeWeight(3);
        line(s.x - R * 1.35, s.y, s.x - R * 0.35, s.y);
        line(s.x + R * 0.35, s.y, s.x + R * 1.35, s.y);
        line(s.x, s.y - R * 1.35, s.x, s.y - R * 0.35);
        line(s.x, s.y + R * 0.35, s.x, s.y + R * 1.35);
        noStroke();
        fill(255, blink ? 255 : 40, blink ? 255 : 40, 90 + 140 * k);
        ellipse(s.x, s.y, 14 + 10 * k, 14 + 10 * k);
        return;
    }
    if (fireT < STRIKE_FIRE) {
        f = fireT / STRIKE_FIRE;
        if (!halted) {
            shakeScreen(14 * (1 - f));
        }
        if (every(3)) {
            s.hue = (s.hue + jitter(40, 150)) % 360;
        }
        hue = rainbowAt(s.hue);
        blend("color");
        noStroke();
        fill(hue[0], hue[1], hue[2], 200 * (1 - f * 0.5));
        size = 1500 + jitter(-60, 60);
        ellipse(s.x, s.y, size, size);
        fill(hue[0], hue[1], hue[2], 110 * (1 - f * 0.5));
        ellipse(s.x, s.y, 3400, 3400);
        blend("lighter");
        washOver(s, 255, 255, 255, 255 * Math.max(0, 1 - fireT / 14));
        blend("source-over");
        angles = [0, 12.5, -12.5];
        for (i = 0; i < 3; i++) {
            ang = (angles[i] + jitter(-0.8, 0.8)) * Math.PI / 180;
            dx = Math.sin(ang);
            dy = Math.cos(ang);
            wob = 1 + jitter(-0.25, 0.25);
            stroke(255, 0, 20, 95);
            strokeWeight(74 * wob);
            line(s.x - dx * 1600, s.y - dy * 1600, s.x, s.y);
            stroke(255, 40, 30, 215);
            strokeWeight(42 * wob);
            line(s.x - dx * 1600, s.y - dy * 1600, s.x, s.y);
            stroke(255, 170, 60);
            strokeWeight(24 * wob);
            line(s.x - dx * 1600, s.y - dy * 1600, s.x, s.y);
            stroke(255);
            strokeWeight(11 * wob);
            line(s.x - dx * 1600, s.y - dy * 1600, s.x, s.y);
            // anything inside a beam is caught
            for (j = enemies.length - 1; j >= -1; j--) {
                o = j < 0 ? p : enemies[j];
                lx = o.x + o.w / 2 - s.x;
                ly = o.y + o.h / 2 - s.y;
                along = -(lx * dx + ly * dy);
                across = Math.abs(lx * dy - ly * dx);
                if (along > -30 * STRIKE_SIZE - o.w / 2 && across < 30 * STRIKE_SIZE + o.w / 2) {
                    if (j < 0) {
                        s.hit = true;
                    } else {
                        popEnemy(j);
                    }
                }
            }
        }
        // fireball
        blend("lighter");
        noStroke();
        for (i = 4; i >= 0; i--) {
            fill(255, 120 + i * 25, 40 + i * 40, 70 + i * 30);
            size = (60 + i * 34) * (1 + 0.25 * Math.sin(s.t * 0.7 + i)) + jitter(-12, 12);
            ellipse(s.x, s.y, size, size);
        }
        fill(255, 255, 255, 240);
        size = 70 + jitter(-12, 12);
        ellipse(s.x, s.y, size, size);
        blend("source-over");
        if (every(9)) {
            s.rings.push({r: 40, a: 255});
        }
        // lightning crawling out of the blast
        if (!s.bolts || every(2)) {
            s.bolts = [];
            for (i = 0; i < 5; i++) {
                pts = [];
                a = jitter(0, Math.PI * 2);
                bx = s.x;
                by = s.y;
                len = jitter(110, 260);
                for (j = 0; j < 7; j++) {
                    bx += Math.cos(a) * len / 7 + jitter(-14, 14);
                    by += Math.sin(a) * len / 7 + jitter(-14, 14);
                    pts.push(bx, by);
                }
                s.bolts.push(pts);
            }
        }
        for (i = 0; i < s.bolts.length; i++) {
            pts = s.bolts[i];
            lx = s.x;
            ly = s.y;
            for (j = 0; j < pts.length; j += 2) {
                stroke(120, 90, 255, 230);
                strokeWeight(6);
                line(lx, ly, pts[j], pts[j + 1]);
                stroke(255);
                strokeWeight(2);
                line(lx, ly, pts[j], pts[j + 1]);
                lx = pts[j];
                ly = pts[j + 1];
            }
        }
        if (every(4)) {
            s.smoke.push({x: s.x + jitter(-50, 50), y: s.y + jitter(-20, 20), vx: jitter(-1.2, 1.2), s: jitter(30, 60), a: 120});
        }
    }
    // the scorch mark and smoke
    after = fireT - STRIKE_FIRE;
    if (after >= 0) {
        fade = Math.max(0, 1 - after / STRIKE_AFTER);
        noStroke();
        fill(20, 10, 10, 170 * fade);
        ellipse(s.x, s.y + 8, 190, 46);
        fill(255, 90, 20, 120 * fade * (0.6 + 0.4 * Math.sin(s.t * 0.2)));
        ellipse(s.x, s.y + 8, 90, 18);
        if (every(6) && fade > 0.3) {
            s.smoke.push({x: s.x + jitter(-60, 60), y: s.y, vx: jitter(-0.8, 0.8), s: jitter(26, 50), a: 95 * fade});
        }
    }
    for (i = s.rings.length - 1; i >= 0; i--) {
        o = s.rings[i];
        o.r += 22 * dt;
        o.a -= 9 * dt;
        if (o.a <= 0) {
            s.rings.splice(i, 1);
            continue;
        }
        noFill();
        stroke(255, 255, 255, o.a);
        strokeWeight(10);
        ellipse(s.x, s.y, o.r * 2, o.r * 0.9);
        stroke(255, 140, 40, o.a * 0.7);
        strokeWeight(4);
        ellipse(s.x, s.y, o.r * 2.3, o.r * 1.05);
    }
    for (i = s.smoke.length - 1; i >= 0; i--) {
        o = s.smoke[i];
        o.x += o.vx * dt;
        o.y -= 1.6 * dt;
        o.s += 0.9 * dt;
        o.a -= 1.4 * dt;
        if (o.a <= 0) {
            s.smoke.splice(i, 1);
            continue;
        }
        noStroke();
        fill(70, 64, 64, o.a * 0.55);
        ellipse(o.x, o.y, o.s * 1.25, o.s * 1.25);
        fill(55, 50, 50, o.a * 0.7);
        ellipse(o.x, o.y, o.s * 0.8, o.s * 0.8);
    }
};
var drawStrikes = function() {
    var i, s, was, after, u, near;
    var every = function(n) {
        return fl(s.t / n) !== fl(was / n);
    };
    for (i = strikes.length - 1; i >= 0; i--) {
        s = strikes[i];
        was = s.t;
        s.t += dt;
        pushMatrix();
        translate(s.x, s.y);
        scale(STRIKE_SIZE);
        translate(-s.x, -s.y);
        drawStrike(s, every);
        popMatrix();
        // afterwards the colour drains out of the world and comes back
        after = s.t - STRIKE_AIM - STRIKE_FIRE;
        near = limit(1.5 - dist(cam.x, cam.y, s.x, s.y) / 700, 0, 1);
        if (after >= 0 && after <= STRIKE_AFTER && near > 0) {
            u = after / STRIKE_AFTER;
            blend("saturation");
            washOver(s, 128, 128, 128, 255 * near * Math.pow(1 - u, 1.4));
            blend("source-over");
            washOver(s, 255, 255, 255, 190 * near * Math.pow(Math.max(0, 1 - after / 55), 2));
        }
        if (after >= 0 && !s.done) {
            s.done = true;
            if (s.hit && !cheats.invincible && deathTimer === 0 && !dead && beam === null) {
                doom = 1;
            }
        }
        if (after >= STRIKE_AFTER && !s.rings.length && !s.smoke.length) {
            strikes.splice(i, 1);
        }
    }
    noStroke();
};
// ---- Ultra (beta): the level is dim, and things in it give off real light ----
// What shines: colour and how far it reaches
var SHINES = {
    l: ["255,120,40", 150], p: ["120,230,255", 190], $: ["255,205,70", 80], C: ["110,255,150", 120], x: ["255,80,200", 100],
    "]": ["255,60,60", 110], "[": ["255,60,60", 110], ";": ["255,60,60", 110], "*": ["255,130,30", 140], d: ["90,220,255", 110],
    O: ["255,230,90", 100], k: ["255,215,90", 90], w: ["60,140,255", 80], f: ["190,120,255", 100]
};
var lightSheet = null;
// Where a light can see: rays step out until they hit something solid
var lightReach = function(x, y, far) {
    var out = [], i, a, dx, dy, c, r, d, sc, sr, nextX, nextY, stepX, stepY;
    for (i = 0; i < 240; i++) {
        a = i / 240 * Math.PI * 2;
        dx = Math.cos(a) || 0.000001;
        dy = Math.sin(a) || 0.000001;
        // walk from one square's edge to the next until something solid is in the way
        c = fl(x / T);
        r = fl(y / T);
        sc = dx > 0 ? 1 : -1;
        sr = dy > 0 ? 1 : -1;
        stepX = Math.abs(T / dx);
        stepY = Math.abs(T / dy);
        nextX = ((dx > 0 ? (c + 1) * T - x : x - c * T) / Math.abs(dx));
        nextY = ((dy > 0 ? (r + 1) * T - y : y - r * T) / Math.abs(dy));
        d = 0;
        while (d < far && !isSolid(tileAt(c, r))) {
            if (nextX < nextY) {
                d = nextX;
                nextX += stepX;
                c += sc;
            } else {
                d = nextY;
                nextY += stepY;
                r += sr;
            }
        }
        d = Math.min(far, d + 12);      // (a little way in, so the face it hits is lit)
        out.push([x + dx * d, y + dy * d]);
    }
    return out;
};
// lamps mostly stay put, so their shadows are only worked out a few times a second
var lightMemo = {}, lightMemoSize = 0;
var lightShape = function(x, y, far) {
    var key = level + ":" + Math.round(x) + ":" + Math.round(y) + ":" + far, memo = lightMemo[key];
    if (!memo || time - memo.at > 9 || time < memo.at) {
        if (!memo && ++lightMemoSize > 200) {
            lightMemo = {};
            lightMemoSize = 1;
        }
        memo = lightMemo[key] = {at: time, seen: lightReach(x, y, far)};
    }
    return memo.seen;
};
var glow = function(g, x, y, far, rgb, strength) {
    var fade = g.createRadialGradient(x, y, 0, x, y, far);
    fade.addColorStop(0, "rgba(" + rgb + "," + strength + ")");
    fade.addColorStop(0.45, "rgba(" + rgb + "," + strength * 0.45 + ")");
    fade.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = fade;
};
var drawLight = function() {
    var ctx = context(), c, r, t, i, m, g, seen, lamps = [], x, y, far, me = null, shadows = 5;
    if (!ctx || !ctx.getTransform || typeof document === "undefined") {
        return;
    }
    var halfW = MIDX / cam.zoom + T * 4, halfH = MIDY / cam.zoom + T * 4;
    for (r = Math.max(0, fl((cam.y - halfH) / T)); r <= Math.min(rows - 1, fl((cam.y + halfH) / T)); r++) {
        for (c = Math.max(0, fl((cam.x - halfW) / T)); c <= Math.min(cols - 1, fl((cam.x + halfW) / T)); c++) {
            t = live[r][c];
            // only the surface of a pool shines, and every other block of it is enough
            if (!SHINES[t] || ((t === "l" || t === "w") && (c % 2 || tileAt(c, r - 1) === t))) {
                continue;
            }
            x = c * T + T / 2 + (t === "l" || t === "w" ? T / 2 : 0);
            lamps.push({x: x, y: r * T + (t === "l" || t === "w" ? 2 : T / 2), rgb: SHINES[t][0], far: SHINES[t][1], flicker: t === "l" || t === "*"});
        }
    }
    // the closest ones get shadows
    lamps.sort(function(a, b) {
        return Math.abs(a.x - p.x) + Math.abs(a.y - p.y) - Math.abs(b.x - p.x) - Math.abs(b.y - p.y);
    });
    lamps.length = Math.min(lamps.length, 48);
    if (deathTimer === 0 && !dead) {
        me = {x: p.x + p.w / 2, y: p.y + p.h / 2, rgb: "255,236,200", far: 330, mine: true};
    }
    for (i = 0; i < shots.length && i < 12; i++) {
        lamps.push({x: shots[i].x, y: shots[i].y, rgb: "255,220,120", far: 90});
    }
    if (!lightSheet) {
        lightSheet = document.createElement("canvas");
    }
    // Drawn small and stretched back up: the stretching softens the shadow edges for free
    // (blurring the whole screen every frame was far too slow)
    var small = 8, W = Math.ceil(ctx.canvas.width / small), H = Math.ceil(ctx.canvas.height / small);
    if (lightSheet.width !== W || lightSheet.height !== H) {
        lightSheet.width = W;
        lightSheet.height = H;
    }
    g = lightSheet.getContext("2d");
    m = ctx.getTransform();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.fillStyle = "rgb(112,116,170)";                     // how dark it is where no light falls
    g.fillRect(0, 0, W, H);
    g.setTransform(m.a / small, m.b / small, m.c / small, m.d / small, m.e / small, m.f / small);
    g.globalCompositeOperation = "lighter";
    var all = me ? [me].concat(lamps) : lamps;
    for (i = 0; i < all.length; i++) {
        t = all[i];
        far = t.far * (t.flicker ? 1 + Math.sin(time * 0.17 + t.x) * 0.06 : 1);
        glow(g, t.x, t.y, far, t.rgb, 0.95);
        g.beginPath();
        if (t.mine || shadows > 0) {
            if (!t.mine) {
                shadows--;
            }
            // (yours moves with you; a flickering one keeps its shadows' shape)
            seen = t.mine ? lightReach(t.x, t.y, far) : lightShape(t.x, t.y, Math.round(t.far * 1.06));
            g.moveTo(seen[0][0], seen[0][1]);
            for (c = 1; c < seen.length; c++) {
                g.lineTo(seen[c][0], seen[c][1]);
            }
        } else {
            g.arc(t.x, t.y, far, 0, Math.PI * 2);
        }
        g.fill();
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "multiply";
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(lightSheet, 0, 0, W * small, H * small);
    ctx.restore();
    // bloom: bright things spill over what's around them
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (i = 0; i < lamps.length; i++) {
        t = lamps[i];
        far = t.far * 0.42;
        glow(ctx, t.x, t.y, far, t.rgb, 0.32);
        ctx.fillRect(t.x - far, t.y - far, far * 2, far * 2);
    }
    if (me) {
        glow(ctx, me.x, me.y, 46, "255,230,190", 0.22);
        ctx.fillRect(me.x - 46, me.y - 46, 92, 92);
    }
    // slanting shafts of moonlight, and darker corners
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    var wide = ctx.canvas.width, tall = ctx.canvas.height;
    for (i = 0; i < 4; i++) {
        x = wrapTo(i * wide * 0.31 + Math.sin(time * 0.004 + i * 2) * 60 - cam.x * 0.3, wide * 1.4) - wide * 0.2;
        g = ctx.createLinearGradient(0, 0, 0, tall);
        g.addColorStop(0, "rgba(170,200,255," + (0.085 + Math.sin(time * 0.02 + i) * 0.025) + ")");
        g.addColorStop(1, "rgba(170,200,255,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + wide * 0.07, 0);
        ctx.lineTo(x - wide * 0.12, tall);
        ctx.lineTo(x - wide * 0.27, tall);
        ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    g = ctx.createRadialGradient(wide / 2, tall / 2, Math.min(wide, tall) * 0.35, wide / 2, tall / 2, Math.max(wide, tall) * 0.75);
    g.addColorStop(0, "rgba(0,0,20,0)");
    g.addColorStop(1, "rgba(0,0,20,0.4)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, wide, tall);
    ctx.restore();
};
var drawWorld = function() {
    var i, o, sx = 0, sy = 0;
    if (shake > 0.2) {
        sx = Math.sin(time * 1.9) * shake;
        sy = Math.sin(time * 2.7 + 1) * shake;
        shake *= Math.pow(0.86, dt);
    }
    pushMatrix();
    translate(MIDX + sx, MIDY + sy);
    scale(cam.zoom);
    i = cam.zoom * U;           // real pixels, so blocks are sharp when you stop
    o = Math.abs(cam.x - cam.wasX) + Math.abs(cam.y - cam.wasY) < 0.03;
    cam.wasX = cam.x;
    cam.wasY = cam.y;
    translate(o ? -Math.round(cam.x * i) / i : -cam.x, o ? -Math.round(cam.y * i) / i : -cam.y);
    switchLook += ((switched ? 1 : 0) - switchLook) * ease(0.25);
    drawBlocks(false);
    if (editingMode) {
        swaps = [];
    }
    drawSwaps();
    if (!editingMode && levelAge > 14) {
        for (i = 0; i < platforms.length; i++) {
            o = platforms[i];
            if (o.kind) {
                continue;
            }
            o.faceX = o.faceX === undefined ? o.vx : o.faceX + (o.vx - o.faceX) * ease(0.15);
            o.faceY = o.faceY === undefined ? o.vy : o.faceY + (o.vy - o.faceY) * ease(0.15);
            paintPlatform(o.x, o.y, o.w, o.h, o.faceX, o.faceY);
        }
        for (i = 0; i < crates.length; i++) {
            o = crates[i];
            o.squash = (o.squash || 0) * (1 - ease(0.2));
            if (o.squash > 0.1) {
                pushMatrix();
                translate(o.x + o.w / 2, o.y + o.h);
                scale(1 + o.squash * 0.025, 1 - o.squash * 0.035);
                stamp("X||0|", -T / 2, -T);
                popMatrix();
            } else {
                stamp("X||0|", o.x - 1, o.y);
            }
        }
        for (i = 0; i < saws.length; i++) {
            o = saws[i];
            o.turn = (o.turn || 0) + o.xSpeed * 6 * dt;
            pushMatrix();
            translate(o.x + 15, o.y + 15);
            rotate(o.turn);
            stamp("a||0|", -T / 2, -T / 2);
            popMatrix();
        }
        for (i = 0; i < enemies.length; i++) {
            o = enemies[i];
            o.face = o.face === undefined ? o.xSpeed : o.face + (o.xSpeed - o.face) * ease(0.15);
            pushMatrix();
            translate(o.x + o.w / 2, o.y + o.h + 2.5);
            scale(o.w / 30);
            rotate(Math.sin(time * 0.22 + i) * 4);
            sy = Math.abs(Math.sin(time * 0.22 + i)) * 2;
            if (!(o.hurt % 12 > 6)) {       // the boss blinks after a hit
                wispHides = o.watched === true;
                paintEnemy(-15, -30 - sy, 30, 30 + sy, o.face, o.kind);
                wispHides = false;
            }
            popMatrix();
        }
    }
    drawCheckpointRing();
    drawThings();
    drawCannons();
    if (!editingMode) {
        drawTrail();
        drawBoost();
        drawOthers();
        if (bot) {
            drawBot();
        }
    }
    for (i = 0; i < shots.length && !editingMode; i++) {
        noStroke();
        fill(255, 190, 50);
        ellipse(shots[i].x - shots[i].vx, shots[i].y - (shots[i].vy || 0), shots[i].vx ? 9 : 4, shots[i].vx ? 4 : 9);
        fill(255, 245, 190);
        ellipse(shots[i].x, shots[i].y, 10, 6);
    }
    if (!editingMode && deathTimer === 0 && !dead && !(online && online.follow)) {
        drawMe();
        if (p.gun) {
            // swings round through the middle when you turn
            p.gunSide += ((p.dir < 0 ? -1 : 1) - p.gunSide) * ease(0.3);
            pushMatrix();
            translate(p.x + p.w / 2, p.y + p.h * 0.55 - 3);
            scale(Math.abs(p.gunSide) < 0.06 ? 0.06 : p.gunSide, 1);
            paintGun(11, 0, 1, 23);
            popMatrix();
            if (gunWait > 0) {          // reloading
                noFill();
                stroke(255, 255, 255, 150);
                strokeWeight(3);
                arc(p.x + p.w / 2, p.y - 13, 13, 13, 0, 360 * (1 - Math.min(1, gunWait / 14)));
                noStroke();
            }
        }
    }
    drawBlocks(true);
    if (!editingMode) {
        drawOverThings();
    }
    drawEffects();
    if (!editingMode) {
        drawStrikes();
    }
    if (settings.ultra && !editingMode) {
        drawLight();
    }
    drawPopups();
    if (hitboxes) {
        drawHitboxes(hitboxes === 2);
    }
    popMatrix();
};


// ============================== 8. EDITOR =============================

var panel = "";             // "", "blocks", "new", "style", "settings", "help" or "sign"
var brush = "r";
var painting = 0;           // 1 while placing, 2 while erasing
var erased = false;         // this stroke removed something, so the level might shrink
var lastCell = null;
var undoStack = [];
var grownLeft = 0, grownTop = 0;     // squares added on the left and top so far
var typingSign = null;
var notice = "", noticeTime = 0;
var tourStep = -1;          // -1 when the tour isn't running
var debugMode = false;
var thumbnailMode = false;

var say = function(s) {
    notice = s;
    noticeTime = 150;
};
var cellAt = function(x, y) {
    return {
        c: fl(((x - MIDX) / cam.zoom + cam.x) / T),
        r: fl(((y - MIDY) / cam.zoom + cam.y) / T)
    };
};
var levelSigns = function() {
    var out = [];
    for (var i = 0; i < signData.length; i++) {
        var s = signData[i];
        if (s.level === level) {
            out.push({sx: s.sx, sy: s.sy, sText: s.sText, level: level});
        }
    }
    return out;
};
var setLevelSigns = function(signs) {
    for (var i = signData.length - 1; i >= 0; i--) {
        if (signData[i].level === level) {
            signData.splice(i, 1);
        }
    }
    for (i = 0; i < signs.length; i++) {
        signData.push(signs[i]);
    }
};
var redoStack = [];
var snapshot = function() {
    return {grid: copyGrid(grid), signs: levelSigns(), left: grownLeft, top: grownTop};
};
var remember = function() {
    undoStack.push(snapshot());
    redoStack = [];
    if (undoStack.length > 40) {
        undoStack.shift();
    }
};
// Goes back to a snapshot, and saves how things are now in the other stack
var timeTravel = function(from, to, what) {
    var u = from.pop();
    if (!u) {
        say("Nothing to " + what);
        return;
    }
    to.push(snapshot());
    grid = live = u.grid;
    rows = grid.length;
    cols = grid[0].length;
    setLevelSigns(u.signs);
    // keep the view still if the level shrinks
    cam.x -= (grownLeft - u.left) * T;
    cam.tx -= (grownLeft - u.left) * T;
    cam.y -= (grownTop - u.top) * T;
    cam.ty -= (grownTop - u.top) * T;
    grownLeft = u.left;
    grownTop = u.top;
    clearSkins();
    refreshCannons();
};
// (undoing would take back other people's work too)
var together = function() {
    if (online && online.coop) {
        say("Undo is off while building together");
        return true;
    }
    return false;
};
// Only the host of a party adds or removes levels
var notMyLevels = function() {
    if (online && online.coop && !online.coop.host) {
        say("Only the host adds or removes levels");
        return true;
    }
    return false;
};
var undo = function() {
    if (together()) {
        return;
    }
    timeTravel(undoStack, redoStack, "undo");
};
var redo = function() {
    if (together()) {
        return;
    }
    timeTravel(redoStack, undoStack, "redo");
};
var refreshCannons = function() {
    cannons = [];
    fans = [];
    refreshThings();
    for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
            if (grid[r][c] === "c") {
                cannons.push({c: c, r: r, timer: 0, angle: 180});
            } else if (grid[r][c] === "^") {
                fans.push({c: c, r: r});
            }
        }
    }
};
var removeSign = function(c, r) {
    var s = signTextAt(c, r);
    if (s) {
        signData.splice(signData.indexOf(s), 1);
    }
};
var setTile = function(c, r, t) {
    if (grid[r][c] === "?" && t !== "?") {
        removeSign(c, r);
    }
    var was = grid[r][c];
    grid[r][c] = t;
    setLive(c, r, t);
    if (editingMode && (LISTED[was] || LISTED[t])) {
        refreshThings();
    }
    if (online && online.coop) {
        online.coop.cell(level, c, r, t);
    }
};
// Places a block, following the rules: one player, and lifts are two blocks wide
var placeBlock = function(c, r, t) {
    var i, j, moved, outside = c < 0 || r < 0 || c >= cols || r >= rows;
    if (outside && t === "-") {
        return null;
    }
    if (c < -80 || r < -80 || c > 400 || r > 400) {
        return null;
    }
    moved = growTo(t === "P" || t === "v" ? c + 1 : c, r);
    if (c + moved.left < 0) {
        i = growTo(c + moved.left, r + moved.top);
        moved = {left: moved.left + i.left, top: moved.top + i.top};
    }
    c += moved.left;
    r += moved.top;
    var old = grid[r][c];
    if (old === "@" || (old === t && t !== "?")) {
        return moved;       // the player can be moved, but never erased
    }
    if ((t === "-" && old !== "-") || t === "@") {
        erased = true;      // the edges might be empty now
    }
    if (t === "P" || t === "v") {
        if (grid[r][c + 1] === "@") {
            return moved;
        }
        setTile(c + 1, r, "-");
    }
    if (c > 0 && (grid[r][c - 1] === "P" || grid[r][c - 1] === "v") && t !== "-") {
        setTile(c - 1, r, "-");
    }
    if (t === "@") {
        for (i = 0; i < rows; i++) {
            for (j = 0; j < cols; j++) {
                if (grid[i][j] === "@") {
                    setTile(j, i, "-");
                }
            }
        }
    }
    if (t === "?") {
        typingSign = signTextAt(c, r);
        if (!typingSign) {
            typingSign = {sx: c * T, sy: r * T, sText: "", level: level};
            signData.push(typingSign);
        }
        panel = "sign";
        painting = 0;
        keys = [];
    }
    setTile(c, r, t);
    if (t === "-") {
        splitTile(c, r, old);
    } else {
        bump(c, r, 0);
    }
    if (t === "c" || old === "c" || t === "^" || old === "^" || moved.left || moved.top) {
        refreshCannons();
    }
    return moved;
};
// Fills in every square between two mouse positions, so fast strokes leave no gaps
var paintLine = function(from, to, t) {
    var steps = Math.max(Math.abs(to.c - from.c), Math.abs(to.r - from.r), 1), i, moved, c, r, left = 0, top = 0;
    for (i = from === to ? steps : 1; i <= steps; i++) {
        c = Math.round(from.c + (to.c - from.c) * i / steps) + left;
        r = Math.round(from.r + (to.r - from.r) * i / steps) + top;
        if (grid[r] && grid[r][c] !== undefined ? grid[r][c] !== t : t !== "-") {
            sound(t === "-" ? "erase" : "place");
        }
        moved = placeBlock(c, r, t);
        if (moved) {
            left += moved.left;
            top += moved.top;
        }
    }
    lastCell = {c: to.c + left, r: to.r + top};
};
// Fills a whole box, for when Shift is held
var fillBox = function(a, b, t) {
    var c0 = Math.max(-80, Math.min(a.c, b.c)), c1 = Math.min(400, Math.max(a.c, b.c));
    var r0 = Math.max(-80, Math.min(a.r, b.r)), r1 = Math.min(400, Math.max(a.r, b.r)), c, r, moved;
    if (t === "-") {
        c0 = Math.max(0, c0);
        r0 = Math.max(0, r0);
        c1 = Math.min(cols - 1, c1);
        r1 = Math.min(rows - 1, r1);
    } else {
        moved = growTo(c0, r0);
        c0 += moved.left;
        c1 += moved.left;
        r0 += moved.top;
        r1 += moved.top;
        growTo(c1, r1);
    }
    for (r = r0; r <= r1; r++) {
        for (c = c0; c <= c1; c += t === "P" || t === "v" ? 2 : 1) {
            placeBlock(c, r, t);
        }
    }
};
var boxFrom = null;         // the corner a box was started from
// Tries the level starting at the mouse
var playFromMouse = function() {
    var at = cellAt(mx, my);
    if (isSolid(tileAt(at.c, at.r)) || at.r >= rows) {
        say("There's no room to start there");
        return;
    }
    setEditing(false);
    testSpot = at;
    startLevel();
    centerCamera();
};
// Picks the block under the mouse
var pickBlock = function() {
    var at = cellAt(mx, my), t = tileAt(at.c, at.r), left = tileAt(at.c - 1, at.r);
    chooseBlock(t === "-" && (left === "P" || left === "v") ? left : t);
};
// Picks the block to build with. The bar only changes when you drag or press 1-9
var chooseBlock = function(t) {
    var i = hotbar.indexOf(t);
    if (i >= 0) {
        selectedSlot = i;
    }
    brush = t;
};
var setEditing = function(on) {
    if (on && visiting()) {
        say(online.live ? "This is the host's level. Leave the party to edit yours" : "You're in play mode!");
        return;
    }
    if (editingMode) {
        saveLevel();
    }
    editingMode = on;
    panel = "";
    checkpoint = testSpot = boxFrom = null;
    playTime = deaths = 0;
    won = false;
    keys = [];
    particles = [];
    popups = [];
    painting = 0;
    startLevel();
    if (!on) {
        centerCamera();
        levelAge = 0;
    } else {
        cam.tx = cam.x;
        cam.ty = cam.y;
    }
};
var openLevel = function(n) {
    saveLevel();
    undoStack = [];
    redoStack = [];
    goToLevel(n);
};
var addLevel = function(rowsOfMap, name) {
    if (notMyLevels()) {
        return;
    }
    saveLevel();
    undoStack = [];
    redoStack = [];
    MAP.push(rowsOfMap.slice());
    levelBackgrounds[MAP.length - 1] = themeName();
    goToLevel(MAP.length - 1);
    panel = "";
    say(name + " added as level " + MAP.length);
};
var duplicateLevel = function() {
    if (notMyLevels()) {
        return;
    }
    var signs = levelSigns(), i;
    saveLevel();
    addLevel(MAP[level], "Copy");
    for (i = 0; i < signs.length; i++) {
        signs[i].level = level;
        signData.push(signs[i]);
    }
    goToLevel(level);
};
var deleteLevel = function() {
    var i;
    if (notMyLevels()) {
        return;
    }
    MAP.splice(level, 1);
    for (i = 0; i < MAP.length + 1; i++) {
        levelBackgrounds[i] = levelBackgrounds[i] || defaultBackground;
    }
    levelBackgrounds.splice(level, 1);
    for (i = signData.length - 1; i >= 0; i--) {
        if (signData[i].level === level) {
            signData.splice(i, 1);
        } else if (signData[i].level > level) {
            signData[i].level--;
        }
    }
    undoStack = [];
    redoStack = [];
    goToLevel(Math.min(level, MAP.length - 1));
};
// Prints everything that goes at the top of the code
var printGame = function() {
    var i, r, names = [];
    saveLevel();
    _clearLogs();
    println("=== 1. PASTE THESE LEVELS INTO MAP ===");
    for (i = 0; i < MAP.length; i++) {
        println("[");
        for (r = 0; r < MAP[i].length; r++) {
            println('   "' + MAP[i][r] + '",');
        }
        println("],");
        names.push(levelBackgrounds[i] || defaultBackground);
    }
    println("=== 2. REPLACE THESE VARIABLES ===");
    println("var signData = [");
    for (i = 0; i < signData.length; i++) {
        println("    {sx: " + signData[i].sx + ", sy: " + signData[i].sy + ", sText: " +
            JSON.stringify(signData[i].sText) + ", level: " + signData[i].level + "},");
    }
    println("];");
    println("var levelBackgrounds = " + JSON.stringify(names) + ";");
    println('var playerColor = "' + playerColor + '";');
    println("var settings = " + JSON.stringify(settings) + ";");
    println("var targetFPS = " + targetFPS + ";");
    println("var delag = " + delag + ";");
    println("var instantRespawn = " + instantRespawn + ";");
    println("=== END ===");
    say("Printed! Copy it from the console");
};


// ================================ 9. UI ===============================

var uiOn = true;            // false while something is covering the buttons
var pointer = false;        // show the hand cursor this frame
var pressed = false;        // a press that has not been drawn yet

var over = function(x, y, w, h) {
    return mx >= x && mx < x + w && my >= y && my < y + h;
};
// Draws a button, and returns true on the frame it's clicked.
// The cut slides across them when the mouse is there.
var button = function(x, y, w, h, text0, main) {
    var hot = uiOn && over(x, y, w, h), id = "button" + text0 + x + "," + y;
    var glow = glideTo(id + "c", hot ? 1 : 0, 0.22), col = main ? UI.greenLow : UI.blue;
    var sink = glideTo(id, hot && mouseIsPressed ? 2 : 0, 0.4), cutX = x + w - glow * (w * 0.5 + h * 0.5);
    x += sink;
    y += sink;
    w -= sink * 2;
    h -= sink * 2;
    noStroke();
    ink(col);
    rect(x, y, w, h);
    if (glow > 0.02) {
        ink(main ? UI.green : UI.blueHi);
        quad(Math.min(x + w, cutX + h * glow), y, x + w, y, x + w, y + h, cutX, y + h);
    }
    textAlign(CENTER, CENTER);
    write(text0, x + w / 2, y + h / 2, Math.min(18, h * 0.5, (w - 14) / text0.length / 0.6), UI.cream, true);
    if (hot) {
        pointer = true;
    }
    return hot && clicked;
};
var paintGear = function(x, y, s, angle) {
    pushMatrix();
    translate(x, y);
    rotate(angle);
    noStroke();
    fill(255);
    for (var i = 0; i < 4; i++) {
        rect(-s * 0.13, -s / 2, s * 0.26, s, 1);
        rotate(45);
    }
    ellipse(0, 0, s * 0.72, s * 0.72);
    ink(UI.slot);
    ellipse(0, 0, s * 0.3, s * 0.3);
    popMatrix();
};
// The glorious help button, and its friend the settings button
var roundButton = function(x, y, size, what) {
    var hot = uiOn && over(x - size / 2, y - size / 2, size, size);
    var s = size * glideTo("round" + what + x, hot ? 1.2 : 1, 0.15);
    noStroke();
    ink(mix(UI.panel, UI.blue, limit((s / size - 1) * 5, 0, 1)), 235);
    ellipse(x, y, s, s);
    if (what === "?") {
        textAlign(CENTER, CENTER);
        write("?", x, y, s / 1.6, UI.cream, true);
    } else {
        paintGear(x, y, s * 0.6, (s / size - 1) * 450);
    }
    if (hot) {
        pointer = true;
    }
    return hot && clicked;
};
// A slot like the ones in the hotbar. Returns true while the mouse is on it.
var slot = function(x, y, w, h, chosen) {
    var hot = uiOn && over(x, y, w, h);
    noStroke();
    ink(hot ? shade(UI.slot, 0.12) : UI.slot);
    rect(x, y, w, h);
    if (chosen) {
        noFill();
        pen(UI.select, 3);
        rect(x, y, w, h);
    }
    noStroke();
    if (hot) {
        pointer = true;
    }
    return hot;
};
var closePanel = function() {
    panel = "";
    typingSign = null;
    clicked = false;
};
// A little keyboard key. Returns how wide it is.
var keyCap = function(s, x, y) {
    var w = Math.max(22, s.length * 8 + 12);
    noStroke();
    ink(UI.slot);
    rect(x, y - 10, w, 20);
    textAlign(CENTER, CENTER);
    write(s, x + w / 2, y, 13, UI.cream, true);
    textAlign(LEFT, CENTER);
    return w;
};
var card = function(x, y, w, h, title, closeKey) {
    noStroke();
    ink(UI.panel);
    // One corner is cut off
    beginShape();
    vertex(x, y);
    vertex(x + w, y);
    vertex(x + w, y + h - 34);
    vertex(x + w - 34, y + h);
    vertex(x, y + h);
    endShape(CLOSE);
    blockText(title, x + 22, y + 18, 3.2, UI.cream);
    if (closeKey) {
        keyCap(closeKey, x + w - 82, y + 28);
    }
    if (button(x + w - 50, y + 13, 30, 30, "X")) {
        closePanel();
    }
};
var icon = function(t, x, y, size) {
    var wide = t === "P" || t === "v" ? 0.5 : 1;
    pushMatrix();
    translate(x, y + (wide < 1 ? size / 4 : 0));
    scale(size / T * wide);
    if (wide < 1) {
        paint[t]();
    } else {
        stamp(t + "|" + (t === "r" ? themeName() : t === "@" ? playerColor : "") + "|" + (BLOCKS[t].sides ? 15 : 0) + "|" + "", 0, 0);
    }
    popMatrix();
};
var levelName = function() {
    return "Level: " + (level < tutorialLevelCount ? "Tutorial" : level + 1 - tutorialLevelCount);
};
var wrapWords = function(s, w) {
    var out = [], paragraphs = s.split("\n"), i, j, words, now;
    for (i = 0; i < paragraphs.length; i++) {
        words = paragraphs[i].split(" ");
        now = words[0];
        for (j = 1; j < words.length; j++) {
            if (textWidth(now + " " + words[j]) > w) {
                out.push(now);
                now = words[j];
            } else {
                now += " " + words[j];
            }
        }
        out.push(now);
    }
    return out;
};
// typed: how many letters to show, for the typing effect
var writeWrapped = function(s, x, y, w, size, col, bold, typed) {
    textFont(bold ? FONT_BOLD : FONT);
    textSize(size);
    var lines = wrapWords(s, w), left = typed === undefined ? 9999 : typed;
    for (var i = 0; i < lines.length && left > 0; i++) {
        write(lines[i].substring(0, left), x, y + i * size * 1.3, size, col, bold);
        left -= lines[i].length;
    }
    return lines.length * size * 1.3;
};


// Colours that are different on the little maps
var MAP_COLORS = {
    r: [160, 140, 220], w: [40, 150, 255], "@": [255, 34, 34], p: [255, 190, 40], L: [192, 124, 66], k: [255, 214, 50], c: [220, 20, 40],
    t: [0, 190, 200], "^": [90, 170, 235], O: [255, 220, 90], a: [186, 190, 210], "!": [220, 224, 236],
    n: [240, 176, 40], "}": [150, 128, 110], ":": [70, 150, 255], "#": [60, 200, 110], ".": [70, 150, 255], "/": [60, 200, 110],
    Z: [235, 70, 70], "&": [110, 232, 214], "%": [90, 110, 200], "9": [120, 60, 150], d: [90, 230, 255]
};
var drawMiniMap = function(map, x, y, w, h) {
    var r, c, start, t, wide = 0;
    for (r = 0; r < map.length; r++) {
        wide = Math.max(wide, map[r].length);
    }
    var s = Math.min(w / wide, h / map.length, 9);
    x += (w - wide * s) / 2;
    y += (h - map.length * s) / 2;
    noStroke();
    for (r = 0; r < map.length; r++) {
        for (c = 0; c < map[r].length; c++) {
            t = map[r][c];
            start = c;
            while (map[r][c + 1] === t) {
                c++;
            }
            if (t !== "-") {
                ink(MAP_COLORS[t] || (TONES[t] ? TONES[t][0] : UI.cream));
                rect(x + start * s, y + r * s, (c - start + 1) * s + 0.3, s + 0.3);
            }
        }
    }
};

// The hotbar, drawn under the editor and under the inventory. Drag a block onto a slot
// (from the inventory or from another slot), or hover a block and press 1 to 9
var drag = null;            // {t, from: slot or -1, x, y} while a block is held
var hovering = null;        // the block under the mouse in the inventory
var slotUnder = function(left, top) {
    var i = Math.floor((mx - left - 25) / 55);
    return my >= top + 4 && my <= top + 62 && i >= 0 && i < 9 ? i : -1;
};
var assignSlot = function(i, t) {
    var was = hotbar.indexOf(t);
    if (was >= 0) {
        hotbar[was] = hotbar[i];        // they swap, so nothing is lost
    }
    hotbar[i] = t;
    selectedSlot = i;
    brush = t;
};
// Takes a block out of the bar. The brush moves to the nearest block still there
var emptySlot = function(i) {
    var j, near = -1;
    hotbar[i] = "";
    for (j = 0; j < hotbar.length; j++) {
        if (hotbar[j] && (near < 0 || Math.abs(j - i) < Math.abs(near - i))) {
            near = j;
        }
    }
    if (selectedSlot === i && near >= 0) {
        selectedSlot = near;
        brush = hotbar[near];
    }
};
var drawHotbar = function(left, top) {
    var i, x, hot, s;
    noStroke();
    ink(UI.panel);
    rect(left + 18, top, 564, 66);
    for (i = 0; i < 10; i++) {
        x = left + 25 + i * 55;
        hot = uiOn && over(x, top + 6, 55, 53);
        s = glideTo("hot" + i, hot ? 1.2 : 1, 0.25);
        noStroke();
        ink(hot ? shade(UI.slot, 0.12) : UI.slot);
        rect(x + 3, top + 8, 49, 50);
        if (i < 9) {
            if (hotbar[i]) {
                icon(hotbar[i], x + 27 - 15 * s, top + 32 - 15 * s, 30 * s);
                // a little X shows that a click takes it out
                if (hot && panel === "blocks") {
                    fill(232, 70, 80);
                    ellipse(x + 46, top + 14, 15, 15);
                    stroke(255);
                    strokeWeight(2);
                    line(x + 43, top + 11, x + 49, top + 17);
                    line(x + 49, top + 11, x + 43, top + 17);
                    noStroke();
                }
            }
        } else {
            fill(255);
            for (var j = 0; j < 3; j++) {
                ellipse(x + 13 + j * 14.5, top + 32 - (hot ? Math.sin(time * 0.2 - j) * 4 : 0), 10, 10);
            }
        }
        textAlign(RIGHT, BOTTOM);
        write((i + 1) % 10, x + 49, top + 57, 11, UI.mute, true);
        if (hot) {
            pointer = true;
            if (clicked) {
                if (i < 9) {
                    if (!hotbar[i]) {
                        selectedSlot = i;       // the next block goes here
                    } else if (mouseButton === RIGHT) {
                        emptySlot(i);
                    } else {
                        if (panel !== "blocks") {
                            selectedSlot = i;
                            brush = hotbar[i];
                        }
                        drag = {t: hotbar[i], from: i, x: mx, y: my};
                    }
                } else {
                    openPanel("blocks");
                }
                clicked = false;
            }
        }
    }
    // The outline slides to the block you picked
    x = left + 25 + glideTo("picked", selectedSlot, 0.3) * 55;
    if (!hotbar[selectedSlot] || hotbar[selectedSlot] === brush) {
        noFill();
        pen(UI.select, 3);
        rect(x + 3, top + 8, 49, 50);
    }
    noStroke();
};
// Follows the held block, and drops it when the button is let go
var drawDrag = function(left, top) {
    var i, moved;
    if (!drag) {
        return;
    }
    moved = Math.abs(mx - drag.x) + Math.abs(my - drag.y) > 8;
    if (mouseIsPressed) {
        if (moved) {
            icon(drag.t, mx - 16, my - 16, 32);
        }
        return;
    }
    i = slotUnder(left, top);
    if (moved) {
        if (i >= 0) {
            assignSlot(i, drag.t);
        } else if (drag.from >= 0) {
            emptySlot(drag.from);       // dragged off the bar
        }
    } else if (drag.from < 0) {
        chooseBlock(drag.t);
    } else if (panel === "blocks") {
        emptySlot(drag.from);
    }
    drag = null;
};
var invScroll = 0;          // how far down the inventory list is
var invGrab = null;         // {bar, y, from} while the list is being dragged
var INV = {x: 74, y: 56, w: 448, h: 380, cell: 46, step: 53, across: 8, head: 24, gap: 8};
var inventoryHeight = function() {
    var i, h = 0;
    for (i = 0; i < inventoryRows.length; i++) {
        h += INV.head + Math.ceil(inventoryRows[i][1].length / INV.across) * INV.step + INV.gap;
    }
    return h;
};
var scrollInventory = function(by) {
    invScroll = limit(invScroll + by, 0, Math.max(0, inventoryHeight() - INV.h));
};
var drawBlocksPanel = function() {
    var i, j, x, y, t, tip = brush, s, held, top = VH - 66 - OY, list, hot;
    var total = inventoryHeight(), most = Math.max(1, total - INV.h), bar = Math.max(30, INV.h * INV.h / total);
    var ctx = context();
    card(60, 8, 480, 520, "Inventory", "E");
    hovering = null;
    var inside = over(INV.x - 4, INV.y, INV.w, INV.h), barX = INV.x + INV.across * INV.step + 4;
    if (clicked && over(barX - 6, INV.y, 24, INV.h)) {
        invGrab = {bar: true, y: my, from: invScroll};
        var thumb = INV.y + (INV.h - bar) * invScroll / most;
        if (my < thumb || my > thumb + bar) {
            invScroll = limit((my - INV.y - bar / 2) / (INV.h - bar) * most, 0, most);
            invGrab.from = invScroll;
        }
        clicked = false;
    }
    if (keys[UP] || keys[DOWN]) {
        scrollInventory((keys[DOWN] ? 9 : -9) * dt);
    }
    if (ctx) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(INV.x - 6, INV.y, INV.w, INV.h);
        ctx.clip();
    }
    // (without a canvas to clip with, only what fits whole is drawn)
    var shows = function(at, tall) {
        return ctx ? at + tall > INV.y && at < INV.y + INV.h : at >= INV.y && at + tall <= INV.y + INV.h;
    };
    y = INV.y - invScroll;
    for (i = 0; i < inventoryRows.length; i++) {
        list = inventoryRows[i][1];
        if (shows(y, INV.head - 4)) {
            textAlign(LEFT, CENTER);
            write(inventoryRows[i][0], INV.x, y + 11, 14, UI.yellow, true);
            noStroke();
            fill(255, 255, 255, 40);
            rect(INV.x + 80, y + 11, INV.across * INV.step - 87, 2);
        }
        y += INV.head;
        for (j = 0; j < list.length; j++) {
            t = list[j];
            x = INV.x + (j % INV.across) * INV.step;
            var at = y + fl(j / INV.across) * INV.step;
            if (!shows(at, INV.cell)) {
                continue;
            }
            var was = uiOn;
            uiOn = was && inside && !invGrab;
            hot = slot(x, at, INV.cell, INV.cell, t === brush);
            uiOn = was;
            s = 30 * glideTo("inv" + t, hot ? 1.25 : 1, 0.25);
            icon(t, x + 23 - s / 2, at + 23 - s / 2, s);
            held = hotbar.indexOf(t);
            if (held >= 0) {
                textAlign(RIGHT, BOTTOM);
                write(held + 1, x + 45, at + 46, 11, UI.yellow, true);
            }
            if (hot) {
                tip = t;
                hovering = t;
                if (clicked) {
                    drag = {t: t, from: -1, x: mx, y: my};
                    clicked = false;
                }
            }
        }
        y += Math.ceil(list.length / INV.across) * INV.step + INV.gap;
    }
    if (ctx) {
        ctx.restore();
    }
    // dragging the empty parts of the list scrolls it too
    if (clicked && inside) {
        invGrab = {bar: false, y: my, from: invScroll};
        clicked = false;
    }
    if (invGrab) {
        if (mouseIsPressed) {
            invScroll = limit(invGrab.from + (my - invGrab.y) * (invGrab.bar ? most / (INV.h - bar) : -1), 0, most);
        } else {
            invGrab = null;
        }
    }
    noStroke();
    fill(255, 255, 255, 28);
    rect(barX, INV.y, 8, INV.h, 4);
    fill(255, 255, 255, invGrab && invGrab.bar ? 190 : 110);
    rect(barX, INV.y + (INV.h - bar) * invScroll / most, 8, bar, 4);
    textAlign(LEFT, CENTER);
    write(BLOCKS[tip].name, 76, 458, 19, UI.cream, true);
    write(BLOCKS[tip].tip, 76, 482, 13, UI.mute, true);
    write("Click to use. Drag or 1-9 to keep it on the bar", 76, 508, 12, UI.yellow, true);
    drawHotbar(0, top);
    drawDrag(0, top);
};
var NEW = {x: 66, y: 94, w: 462, h: 450, step: 148};
var newScroll = 0, newPress = null;
var newMost = function() {
    return Math.max(0, Math.ceil((templates.length + 1) / 3) * NEW.step - NEW.h);
};
var scrollNew = function(by) {
    newScroll = limit(newScroll + by, 0, newMost());
};
var drawNewPanel = function() {
    var i, x, y, copy, k, hot, picked = -1, ctx = context(), most = newMost();
    card(50, 40, 500, 520, "New level", "N");
    var inside = over(NEW.x, NEW.y, NEW.w, NEW.h), bar = Math.max(30, NEW.h * NEW.h / (NEW.h + most));
    // drag to scroll. A press that doesn't move picks what's under it
    if (clicked && over(530, NEW.y, 20, NEW.h)) {
        newPress = {bar: true, y: my, from: newScroll, moved: true};
        clicked = false;
    } else if (clicked && inside) {
        newPress = {y: my, from: newScroll, moved: false};
    }
    if (newPress && mouseIsPressed) {
        k = my - newPress.y;
        newPress.moved = newPress.moved || Math.abs(k) > 8;
        if (newPress.moved) {
            newScroll = limit(newPress.from + (newPress.bar ? k * most / (NEW.h - bar) : -k), 0, most);
        }
    }
    var release = newPress !== null && !mouseIsPressed;
    if (keys[UP] || keys[DOWN]) {
        scrollNew((keys[DOWN] ? 9 : -9) * dt);
    }
    if (ctx) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(NEW.x, NEW.y, NEW.w, NEW.h);
        ctx.clip();
    }
    for (i = 0; i <= templates.length; i++) {
        copy = i === templates.length;          // the last one copies this level
        x = 70 + (i % 3) * 153;
        y = 98 + fl(i / 3) * NEW.step - newScroll;
        // (without a canvas to clip with, only what fits whole is drawn)
        if (y + 138 < NEW.y || y > NEW.y + NEW.h || (!ctx && (y < NEW.y || y + 138 > NEW.y + NEW.h))) {
            continue;
        }
        hot = slot(x, y, 142, 138) && inside;
        k = glideTo("map" + i, hot ? 1 : 0, 0.2);
        drawMiniMap(copy ? grid : templates[i].map, x + 11 - k * 5, y + 10 - k * 4, 120 + k * 10, 94 + k * 8);
        textAlign(CENTER, CENTER);
        write(copy ? "Copy this one" : templates[i].name, x + 71, y + 122, 15, UI.cream, true);
        if (hot && release && !newPress.moved) {
            picked = i;
        }
    }
    if (ctx) {
        ctx.restore();
    }
    noStroke();
    ink(UI.slot);
    rect(534, NEW.y, 8, NEW.h, 4);
    ink(UI.cream, 190);
    rect(534, NEW.y + (NEW.h - bar) * (most ? newScroll / most : 0), 8, bar, 4);
    if (release) {
        newPress = null;
    }
    if (picked >= 0) {
        if (picked === templates.length) {
            duplicateLevel();
        } else {
            addLevel(templates[picked].map, templates[picked].name);
            placeSigns(templates[picked].signs);
        }
        closePanel();
    }
};
// a template's signs, onto the level just made from it
var placeSigns = function(list) {
    var i, s;
    if (!list) {
        return;
    }
    for (i = 0; i < list.length; i++) {
        s = list[i];
        signData.push({level: level, sx: s.sx, sy: s.sy, sText: s.sText});
    }
    readLevel(level);
    startLevel();
};
var deleteAsked = false;
var drawStylePanel = function() {
    var i, x, y, t, c, k;
    card(50, 60, 500, 480, "Style", "B");
    textAlign(LEFT, CENTER);
    write("Background", 70, 118, 17, UI.cream, true);
    for (i = 0; i < themeOrder.length; i++) {
        t = themeOrder[i];
        x = 70 + (i % 4) * 117;
        y = 134 + fl(i / 4) * 104;
        var hot = slot(x, y, 109, 94, themeName() === t);
        image(themePreviews[t], x + 4, y + 4, 101, 66);
        textAlign(CENTER, CENTER);
        write(THEMES[t].name, x + 54, y + 82, 15, UI.cream, true);
        if (hot && clicked) {
            levelBackgrounds[level] = t;
            clearSkins();
        }
    }
    if (!online) {          // on the website your colour is chosen like in DASH
        textAlign(LEFT, CENTER);
        write("Player", 70, 360, 17, UI.cream, true);
        for (i = 0; i < heroColorOrder.length; i++) {
            c = heroColorOrder[i];
            x = 70 + i * 66;
            k = slot(x, 378, 58, 58, playerColor === c);
            var hop = glideTo("hop" + c, k ? 1 : 0, 0.2);
            paintHero(x + 13, 391 - hop * Math.abs(Math.sin(time * 0.12)) * 9, 32, 32, limit((mx - x - 29) / 60, -3, 3), limit((my - 407) / 50, -4, 4), HERO_COLORS[c], 0, hop);
            if (k && clicked) {
                playerColor = c;
                clearSkins();
            }
        }
    }
    if (button(70, 470, 160, 38, "Duplicate level")) {
        duplicateLevel();
        closePanel();
        return;
    }
    if (MAP.length > 1 && button(250, 470, deleteAsked ? 270 : 160, 38, deleteAsked ? "Really? You can't undo it" : "Delete level", deleteAsked)) {
        if (deleteAsked) {
            deleteLevel();
            closePanel();
        }
        deleteAsked = !deleteAsked;
    }
};

// --- Settings ---
var defaultSettings = JSON.stringify([settings, targetFPS, delag, instantRespawn]);
var sliding = "";           // the slider being dragged
var SETTING_X = 305;        // where the controls start

// The little guy is the knob. He smiles when something is on.
var toggle = function(y, id, on) {
    var hot = uiOn && over(60, y - 16, 480, 32);
    var k = glideTo("toggle" + id, on ? 1 : 0, 0.2), x = SETTING_X + 4 + k * 40;
    noStroke();
    ink(mix(UI.slot, UI.greenLow, k));
    rect(SETTING_X, y - 13, 70, 26);
    if (k > 0.5) {
        paintHero(x, y - 11, 22, 22, 2, 0, heroColor(), 0, 0);
    } else {
        paintEnemy(x, y - 11, 22, 22, -0.6);
    }
    textAlign(LEFT, CENTER);
    write(on ? "On" : "Off", SETTING_X + 82, y, 16, UI.cream, true);
    if (hot) {
        pointer = true;
    }
    return hot && clicked;
};
// shown (optional) is written instead of the number
var slider = function(y, id, value, lo, hi, snap, shown) {
    var w = 150, x = SETTING_X, hot = uiOn && over(x - 14, y - 16, w + 28, 32);
    if (hot && clicked) {
        sliding = id;
    }
    if (sliding === id) {
        value = limit(Math.round((lo + (mx - x) / w * (hi - lo)) / snap) * snap, lo, hi);
        value = Math.round(value * 100) / 100;
        if (!mouseIsPressed) {
            sliding = "";
        }
    }
    var to = (value - lo) / (hi - lo) * w, at = glideTo("slide" + id, to, 0.35);
    noStroke();
    ink(UI.slot);
    rect(x, y - 3, w, 6);
    ink(UI.blue);
    rect(x, y - 3, at, 6);
    pushMatrix();
    translate(x + at, y + 11);
    rotate((to - at) * 1.5);
    paintHero(-12, -24, 24, 24, limit((to - at) / 4, -3, 3), 0, heroColor(), 0, glideTo("bite" + id, sliding === id ? 1 : 0, 0.25));
    popMatrix();
    textAlign(LEFT, CENTER);
    write(shown || String(value), x + w + 16, y, shown ? 14 : 16, UI.cream, true);
    if (hot || sliding === id) {
        pointer = true;
    }
    return value;
};
// A row of options. Returns the one that is picked.
var choice = function(y, names, values, now) {
    var w = 224 / names.length, i, x;
    for (i = 0; i < names.length; i++) {
        x = SETTING_X + i * w;
        var hot = slot(x, y - 13, w - 6, 26, values[i] === now);
        textAlign(CENTER, CENTER);
        write(names[i], x + w / 2 - 3, y, 15 * glideTo("choice" + names[i] + y, hot ? 1.15 : 1, 0.2), values[i] === now ? UI.yellow : UI.cream, true);
        if (hot && clicked) {
            now = values[i];
        }
    }
    return now;
};
var settingsTab = 0;
var settingY = 0;
var settingRow = function(name) {
    settingY += 41;
    textAlign(LEFT, CENTER);
    write(name, 72, settingY, 16, UI.cream, true);
    return settingY;
};
// An on/off setting
var settingToggle = function(name, id) {
    if (toggle(settingRow(name), id, settings[id])) {
        settings[id] = !settings[id];
        return true;
    }
    return false;
};
var drawGameSettings = function() {
    var old = targetFPS, fps = targetFPS || 246;
    // One notch past 240 is unlimited
    fps = slider(settingRow("Frame rate"), "frames", fps, 30, 246, 6, fps > 240 ? (online ? "Screen" : "Unlimited") : fps + " FPS");
    targetFPS = fps > 240 ? 0 : fps;
    if (targetFPS !== old) {
        applyFrameRate();
    }
    settingToggle("Show FPS", "showFPS");
    settingToggle("Show timer", "timer");
    if (settingToggle("Screen shake", "shake")) {
        shake = settings.shake ? 6 : 0;
    }
    if (!gameComplete) {
        settingToggle("Grid in the editor", "grid");
        if (toggle(settingRow("Respawn right away"), "respawn", instantRespawn)) {
            instantRespawn = !instantRespawn;
        }
    }
};
// What each quality changes: particles, dots, waves, wobble, simple backgrounds
var QUALITY = [[0, false, false, false, true], [0.5, false, true, true, false], [1, true, true, true, false]];
var drawGraphicsSettings = function() {
    var i, now = -1, picked, q;
    for (i = 0; i < 3; i++) {
        q = QUALITY[i];
        if (settings.particles === q[0] && settings.dots === q[1] && settings.waves === q[2] && settings.wobble === q[3] && delag === q[4]) {
            now = i;
        }
    }
    if (now === 2 && settings.ultra) {
        now = 3;
    }
    picked = choice(settingRow("Quality"), ["Low", "Med", "High", "Ultra"], [0, 1, 2, 3], now);
    if (picked !== now) {
        q = QUALITY[Math.min(2, picked)];
        settings.ultra = picked === 3;
        settings.particles = q[0];
        settings.dots = q[1];
        settings.waves = q[2];
        settings.wobble = q[3];
        delag = q[4];
    }
    if (settings.ultra) {
        textAlign(LEFT, CENTER);
        write("Ultra is a beta: real lights and shadows", 72, settingY + 24, 13, UI.yellow, true);
        settingY += 20;
    }
};
var drawSoundSettings = function() {
    var vol = online.volume, m = Math.round(vol.music * 100), f = Math.round(vol.sfx * 100);
    m = slider(settingRow("Music"), "music", m, 0, 100, 5, m ? m + "%" : "Off");
    f = slider(settingRow("Sound effects"), "sounds", f, 0, 100, 5, f ? f + "%" : "Off");
    if (m !== Math.round(vol.music * 100) || f !== Math.round(vol.sfx * 100)) {
        online.setVolume(m / 100, f / 100);       // (the website remembers these)
    }
};
var drawPausePanel = function() {
    card(150, 120, 300, 320, "Paused", "Q");
    if (button(190, 190, 220, 48, "Resume", true)) {
        closePanel();
    }
    if (!editingMode && button(190, 250, 220, 48, "Restart level")) {
        checkpoint = null;
        startLevel();
        closePanel();
    }
    if (button(190, 310, 220, 48, "Settings")) {
        openPanel("settings");
    }
    if (button(190, 370, 220, 48, "Title screen")) {
        closePanel();
        screenName = "title";
    }
};
var drawSettingsPanel = function() {
    var i, names = online && online.volume ? ["Game", "Graphics", "Audio"] : ["Game", "Graphics"];
    card(50, 40, 500, 520, "Settings", "O");
    for (i = 0; i < names.length; i++) {
        if (slot(72 + i * 120, 94, 112, 30, settingsTab === i) && clicked) {
            settingsTab = i;
            sliding = "";
            clicked = false;
        }
        textAlign(CENTER, CENTER);
        write(names[i], 128 + i * 120, 109, 16, settingsTab === i ? UI.yellow : UI.cream, true);
    }
    settingY = 118;
    if (settingsTab === 2) {
        drawSoundSettings();
    } else if (settingsTab) {
        drawGraphicsSettings();
    } else {
        drawGameSettings();
    }
    if (!gameComplete && !online) {
        textAlign(LEFT, CENTER);
        write("Print your game to", 72, 498, 14, UI.mute, true);
        write("keep these settings.", 72, 516, 14, UI.mute, true);
    }
    if (button(SETTING_X, 488, 200, 38, "Reset settings")) {
        var was = JSON.parse(defaultSettings);
        settings = was[0];
        targetFPS = was[1];
        delag = was[2];
        instantRespawn = was[3];
        applyFrameRate();
    }
};

var EDIT_HELP = [
    ["Left click", "Place"], ["Right click", "Erase"], ["1 - 9", "Pick from the hotbar"], ["Drag", "Move blocks in and out of the bar"], ["E", "Inventory"],
    ["Arrows/WASD", "Move the camera"], ["[  and  ]", "Zoom out and in"], ["R", "Camera to the player"], ["C", "Pick the block under the mouse"],
    ["Shift+Drag", "Fill a box"], ["Z  Shift+Z", "Undo and redo"], ["F", "Play from the mouse"],
    ["Enter", "Play the level"], ["-  and  +", "Switch level"], ["N", "New level"], ["B", "Style"], ["O", "Settings"],
    ["P", "Print your game"], ["L", "Simple backgrounds"], ["Y", "Debug info"]
];
var PLAY_HELP = [
    ["A/Left", "Move left"], ["D/Right", "Move right"], ["W/Up", "Jump, swim, climb"],
    ["S/Down", "Climb down, drop through planks"], ["Space", "Use a super jump"], ["Shift", "Use speed"],
    ["Hold R", "Back to checkpoint"], ["Q", "Pause"], ["O", "Settings"], ["G", "Quality"], ["H  X", "Hitboxes"], ["Y", "Debug info"]
];
var drawHelpPanel = function() {
    var list = editingMode ? EDIT_HELP : PLAY_HELP, i, k, gap = Math.min(27, 470 / list.length), h = 84 + list.length * gap, y = 300 - h / 2;
    card(50, y, 500, h, "Controls", "");
    for (i = 0; i < list.length; i++) {
        // The rows slide in one after another
        k = 1 - pop((panelAge - i * 1.5) / 18);
        if (k < 1) {
            keyCap(list[i][0], 72 - k * 60, y + 80 + i * gap);
            write(list[i][1], 222 + k * 60, y + 80 + i * gap, 16, UI.mute, true, 255 * limit(1 - k, 0, 1));
        }
    }
};
var shownSign = {sText: ""};
var drawSignPanel = function() {
    shownSign = typingSign || shownSign;
    var text0 = shownSign.sText, i;
    blockText("Write a sign", 300 - blockWidth("Write a sign", 4.4) / 2, 92, 4.4, UI.cream);
    noStroke();
    ink(shade(TONES.o[0], -0.3));
    rect(284, 420, 32, 300);
    twoTone(40, 150, 520, 290, TONES.o[0], TONES.o[1]);
    textAlign(CENTER, CENTER);
    i = Math.max(16, Math.min(26, 26 - (text0.length - 120) / 12));
    writeWrapped(text0 + (time % 50 < 25 ? "|" : " "), 300, 190, 450, i, UI.ink, true);
    if (typingSign && online && online.signCheck && online.signCheck(typingSign).flagged) {
        nsfwTag(225, 448);
    }
    if (button(225, 480, 150, 44, "Done", true)) {
        closePanel();
    }
};

// Opens and closes the panels
var PANELS = {
    blocks: drawBlocksPanel, new: drawNewPanel, style: drawStylePanel,
    settings: drawSettingsPanel, help: drawHelpPanel, sign: drawSignPanel, pause: drawPausePanel
};
var panelShown = "", panelOpen = 0, panelAge = 0;
var drawPanels = function() {
    var k, oldX = mx, oldY = my, closing;
    if (panel && panel !== panelShown) {
        panelShown = panel;
        panelOpen = panelAge = 0;
    }
    if (!panelShown) {
        return;
    }
    panelAge += dt;
    panelOpen = limit(panelOpen + dt * (panel ? 1 / 16 : -1 / 8), 0, 1);
    if (!panel && panelOpen === 0) {
        panelShown = "";
        return;
    }
    noStroke();
    fill(0, 0, 0, 140 * panelOpen);
    rect(0, 0, VW, VH);
    closing = !panel;
    k = closing ? panelOpen : 0.5 + 0.5 * pop(panelOpen);
    uiOn = !closing;
    pushMatrix();
    translate(VW / 2, VH / 2);
    scale(k);
    translate(-VW / 2, -VH / 2);
    mx = closing ? -9999 : (mx - VW / 2) / k + VW / 2;
    my = (my - VH / 2) / k + VH / 2;
    centered(PANELS[panelShown]);
    mx = oldX;
    my = oldY;
    popMatrix();
    uiOn = true;
};
var openPanel = function(name) {
    panel = panel === name ? "" : name;
    deleteAsked = false;
    clicked = false;
    sliding = "";
};

var drawEditorBars = function() {
    var i, x, hot, s;
    noStroke();
    ink(UI.panel);
    rect(0, 0, VW, 46);

    if (level > 0 && button(8, 8, 26, 30, "<")) {
        openLevel(level - 1);
    }
    textAlign(CENTER, CENTER);
    write(level < tutorialLevelCount ? "Tutorial" : "Level: " + (level + 1 - tutorialLevelCount), 82, 23, 14, UI.cream, true);
    if (level < MAP.length - 1 && button(130, 8, 26, 30, ">")) {
        openLevel(level + 1);
    }
    if (button(166, 8, 48, 30, "New")) {
        openPanel("new");
    }
    if (button(220, 8, 56, 30, "Style")) {
        openPanel("style");
    }
    if (button(282, 8, 48, 30, "Undo")) {
        undo();
    }
    if (!online && button(336, 8, 56, 30, "Print")) {
        printGame();
    }
    if (roundButton(VW - 178, 23, 32, "?")) {
        openPanel("help");
    }
    if (roundButton(VW - 138, 23, 32, "gear")) {
        openPanel("settings");
    }
    if (button(VW - 112, 8, 102, 30, "Play", true)) {
        setEditing(false);
        clicked = false;
        return;
    }

    drawHotbar(OX, VH - 66);
    if (!panel) {
        drawDrag(OX, VH - 66);
    }
    textFont(FONT_BOLD);
    textSize(15);
    s = textWidth(BLOCKS[brush].name);
    textSize(13);
    ink(UI.panel);
    rect(OX + 18, VH - 90, s + textWidth(BLOCKS[brush].tip) + 34, 24);
    textAlign(LEFT, CENTER);
    write(BLOCKS[brush].name, OX + 26, VH - 77, 15, UI.cream, true);
    write(BLOCKS[brush].tip, OX + 38 + s, VH - 77, 13, UI.mute, true);
};
var drawBlueprint = function() {
    var z = T * cam.zoom, x, y, a = 70 * glideTo("grid", settings.grid ? 1 : 0, 0.15);
    background(UI.blueprint[0], UI.blueprint[1], UI.blueprint[2]);
    // the area that is part of the level
    noStroke();
    ink(shade(UI.blueprint, 0.07));
    var box = contentBounds();
    rect(MIDX + (box.c0 * T - cam.x) * cam.zoom, MIDY + (box.r0 * T - cam.y) * cam.zoom,
        (box.c1 - box.c0 + 1) * z, (box.r1 - box.r0 + 1) * z);
    if (a < 2) {
        return;
    }
    // A thicker line every 5 blocks makes it easy to count
    var c = Math.floor(cam.x / T - MIDX / z), r = Math.floor(cam.y / T - MIDY / z);
    for (x = MIDX + (c * T - cam.x) * cam.zoom; x < VW; x += z) {
        pen(UI.line, c % 5 ? 1 : 2, a);
        line(x, 0, x, VH);
        c++;
    }
    for (y = MIDY + (r * T - cam.y) * cam.zoom; y < VH; y += z) {
        pen(UI.line, r % 5 ? 1 : 2, a);
        line(0, y, VW, y);
        r++;
    }
    noStroke();
};
var runEditor = function() {
    var cell, k, z = T * cam.zoom, x, y, speed = 11 * dt / cam.zoom, free = !panel && tourStep < 0;
    if (panel !== "sign") {
        if (keys[UP] || keys[87]) { cam.ty -= speed; }
        if (keys[DOWN] || keys[83]) { cam.ty += speed; }
        if (keys[LEFT] || keys[65]) { cam.tx -= speed; }
        if (keys[RIGHT] || keys[68]) { cam.tx += speed; }
    }
    cam.x += (cam.tx - cam.x) * ease(0.2);
    cam.y += (cam.ty - cam.y) * ease(0.2);
    cam.zoom += (editZoom - cam.zoom) * ease(0.2);
    levelAge = 99;
    for (stepClock = Math.min(6, stepClock + dt); stepClock >= 1; stepClock--) {
        stepEffects();
    }
    drawBlueprint();
    drawWorld();

    if (free && my > 46 && my < VH - 63) {
        cell = cellAt(mx, my);
        if (clicked && pressY > 46 && pressY < VH - 63 && keys[SHIFT] && brush !== "@" && brush !== "?") {
            boxFrom = cellAt(pressX, pressY);
            boxFrom.t = mouseButton === LEFT ? brush : "-";
        } else if (clicked && pressY > 46 && pressY < VH - 63) {
            painting = mouseButton === LEFT ? 1 : 2;
            lastCell = cellAt(pressX, pressY);
            remember();
            paintLine(lastCell, lastCell, painting === 1 ? brush : "-");
            cell = cellAt(mx, my);
        }
        // Even a tap that is over before this frame draws its whole stroke
        if (painting && !panel && (cell.c !== lastCell.c || cell.r !== lastCell.r)) {
            paintLine(lastCell, cell, painting === 1 ? brush : "-");
            cell = cellAt(mx, my);
        }
        // ghost of the block about to be placed
        if (!panel) {
            x = MIDX + (glideTo("cursorX", cell.c, 0.45) * T - cam.x) * cam.zoom;
            y = MIDY + (glideTo("cursorY", cell.r, 0.45) * T - cam.y) * cam.zoom;
            if (!painting && brush !== "-" && tileAt(cell.c, cell.r) !== brush) {
                k = z * (0.55 + 0.05 * Math.sin(time * 0.1));
                icon(brush, x + (z - k) / 2, y + (z - k) / 2, k);
            }
            noFill();
            if (boxFrom) {
                pen(boxFrom.t === "-" ? UI.redHi : UI.select, 4);
                rect(MIDX + (Math.min(boxFrom.c, cell.c) * T - cam.x) * cam.zoom, MIDY + (Math.min(boxFrom.r, cell.r) * T - cam.y) * cam.zoom,
                    (Math.abs(boxFrom.c - cell.c) + 1) * z, (Math.abs(boxFrom.r - cell.r) + 1) * z);
            } else {
                pen(brush === "-" || painting === 2 ? UI.redHi : UI.select, 4);
                rect(x, y, z * (brush === "P" || brush === "v" ? 2 : 1), z);
            }
            noStroke();
        }
    }
    if (!mouseIsPressed) {
        painting = 0;
        if (boxFrom && free) {
            remember();
            fillBox(boxFrom, cellAt(mx, my), boxFrom.t);
        }
        boxFrom = null;
        if (erased) {
            trimLevel();
            erased = false;
        }
    }
    uiOn = free;
    drawEditorBars();
};

// --- Things on the screen while playing ---

// Coins and keys fly up to the counter
var flyers = [];
var drawFlyers = function(t, x, y) {
    for (var i = flyers.length - 1; i >= 0; i--) {
        var o = flyers[i];
        if (o.t !== t) {
            continue;
        }
        if (!o.age) {
            o.sx = (o.x - cam.x) * cam.zoom + MIDX;
            o.sy = (o.y - cam.y) * cam.zoom + MIDY;
        }
        o.age += dt;
        var k = Math.min(1, o.age / 30);
        k = k * k * (3 - 2 * k);
        icon(t, o.sx + (x - o.sx) * k - 15, o.sy + (y - o.sy) * k - 15 - Math.sin(k * Math.PI) * 40, 40 - 10 * k);
        if (o.age >= 30) {
            flyers.splice(i, 1);
            anims["count" + t] = 1.7;
        }
    }
};
var counter = function(t, y, s) {
    var k = glideTo("count" + t, 1, 0.12);
    icon(t, 25 - 15 * k, y - 15 * k, 30 * k);
    textAlign(LEFT, CENTER);
    write(s, 48, y, 20 * k, UI.cream, true);
    drawFlyers(t, 25, y);
};
var meter = function(id, y, amount, col) {
    var k = glideTo("meter" + id, amount, 0.2, 0);
    noStroke();
    ink(UI.panel, 200);
    rect(44, y + 11, 120, 10);
    ink(col);
    rect(44, y + 11, 120 * k, 10);
    icon(id, 10, y + 1, 30);
};
var signShown = "", signAge = 0, signTagged = false;
var nsfwTag = function(x, y) {
    noStroke();
    fill(232, 50, 60);
    rect(x, y, 150, 22);
    textAlign(LEFT, CENTER);
    write("NSFW: HIDDEN", x + 10, y + 11, 14, [255, 255, 255], true);
};
// Minutes, seconds and tenths
var timeText = function() {
    var tenths = fl(playTime / 6), sec = fl(tenths / 10) % 60;
    return fl(tenths / 600) + ":" + (sec < 10 ? "0" : "") + sec + "." + tenths % 10;
};
var drawHud = function() {
    var y = 62, i, lines, s = null, r, c, k;
    textAlign(LEFT, CENTER);
    blockText(levelName(), 14, 16, 2.6, UI.cream);
    if (coinsTotal > 0) {
        counter("$", y, coinsFound + "/" + coinsTotal);
        y += 36;
    }
    if (keysHeld > 0) {
        counter("k", y, "x" + keysHeld);
        y += 36;
    } else {
        drawFlyers("k", 25, y);
    }
    if (p.blueKeys > 0) {
        counter(".", y, "x" + p.blueKeys);
        y += 36;
    }
    if (p.greenKeys > 0) {
        counter("/", y, "x" + p.greenKeys);
        y += 36;
    }
    if (p.hasDash) {
        counter("d", y, p.dashReady ? "Ready" : "Land first");
        keyCap("C", 134, y);
        y += 36;
    }
    if (superJumpCount > 0) {
        for (i = Math.min(3, superJumpCount) - 1; i >= 0; i--) {
            pushMatrix();
            translate(6 + i * 26, y - 16);
            scale(0.9);
            stamp("j||0|1", 0, 0);
            paintSpin(0, 0, -time * 6);
            popMatrix();
        }
        textAlign(LEFT, CENTER);
        write(superJumpCount + "x", 46 + Math.min(2, superJumpCount - 1) * 26, y, 20, UI.cream, true);
        keyCap("Space", 86 + Math.min(2, superJumpCount - 1) * 26, y);
        y += 36;
    }
    if (speedPowerUpCount > 0) {
        meter("S", y - 8, speedPowerUpCount / 100, [255, 200, 0]);
        y += 38;
    }
    if (shieldCount > 0) {
        meter("h", y - 8, shieldCount / 500, [50, 130, 255]);
        y += 38;
    }
    if (p.gun) {
        counter("A", y, p.endless ? "Endless" : "x" + p.ammo);
        textAlign(LEFT, CENTER);
        keyCap("F", p.endless ? 138 : 92, y);
        y += 36;
    }
    if (p.breath < MAX_AIR) {
        meter("w", y - 8, p.breath / MAX_AIR, p.breath < 180 && fl(time / 10) % 2 ? [255, 90, 90] : [120, 210, 255]);
    }
    if (settings.timer) {
        textAlign(CENTER, CENTER);
        write(timeText(), MIDX, 26, 20, UI.cream, true);
    }
    if (roundButton(VW - 36, 36, 46, "?")) {
        openPanel("help");
    }
    if (roundButton(VW - 94, 36, 46, "gear")) {
        openPanel("settings");
    }
    if (!gameComplete && !visiting() && button(VW - 208, 19, 80, 34, "Edit")) {
        setEditing(true);
        clicked = false;
        return;
    }
    // Sign text
    for (r = fl(p.y / T); r <= fl((p.y + p.h - 0.01) / T); r++) {
        for (c = fl(p.x / T); c <= fl((p.x + p.w - 0.01) / T); c++) {
            if (tileAt(c, r) === "?") {
                s = signTextAt(c, r) || s;
            }
        }
    }
    k = glideTo("sign", s && s.sText ? 1 : 0, 0.2);
    if (s && s.sText) {
        var read = online && online.signCheck ? online.signCheck(s) : {text: s.sText};
        signAge = signShown === read.text ? signAge + dt : 0;
        signShown = read.text;
        signTagged = read.flagged === true;
    }
    if (k > 0.02) {
        textFont(FONT_BOLD);
        textSize(24);
        lines = wrapWords(signShown, 500);
        pushMatrix();
        translate(0, (1 - pop(k)) * 200);
        noStroke();
        ink(UI.panel, 235);
        rect(MIDX - 270, VH - 130 - lines.length * 16, 540, lines.length * 32 + 24);
        if (signTagged) {
            nsfwTag(MIDX - 270, VH - 152 - lines.length * 16);
        }
        textAlign(CENTER, CENTER);
        writeWrapped(signShown, MIDX, VH - 101 - lines.length * 16, 500, 24, UI.cream, true, signAge * 1.5);
        popMatrix();
        if (!s) {
            signAge = 0;
        }
    }
};
var drawDebug = function() {
    var list = [
        ["Debug Mode", UI.cream],
        ["Player X: " + p.x.toFixed(2), UI.cream], ["Player Y: " + p.y.toFixed(2), UI.cream],
        ["Speed X: " + p.xSpeed.toFixed(2), UI.cream], ["Speed Y: " + p.yVel.toFixed(2), UI.cream],
        ["Size: " + cols + " x " + rows, UI.cream], ["Particles: " + particles.length, UI.cream],
        ["Sprites: " + Object.keys(sprites).length, UI.cream], ["Delta time: " + dt.toFixed(2), UI.cream],
        [Math.round(frameRateNow) + " FPS", UI.cream]
    ];
    noStroke();
    fill(0, 0, 0, 170);
    rect(VW - 200, 70, 190, 20 + list.length * 20, 8);
    textAlign(LEFT, CENTER);
    for (var i = 0; i < list.length; i++) {
        write(list[i][0], VW - 190, 90 + i * 20, 13, list[i][1], true);
    }
};

// The guided tour. Each step can point at part of the screen: [x, y, width, height].
// "bar" spots move with the bar at the bottom, and "right" ones stick to the right.
var TOUR = [
    ["Alright! Let's start with controls. Use the arrow keys or WASD to move around your camera. If you ever get lost, press R.", null],
    ["At the bottom of your screen is your hotbar. Press 1 to 9, or click, to pick a block. Left click to add it and right click to erase.", [20, 534, 505, 62], "bar"],
    ["To access other blocks, press E or the 3 dots.", [518, 534, 62, 62], "bar"],
    ["Switch levels here, or start a new one from a template.", [4, 3, 214, 40]],
    ["Style changes the background of this level and the color of your player.", [217, 3, 62, 40]],
    ["Made a mistake? Undo it, or press Z.", [279, 3, 54, 40]],
    ["Press Play or Enter to test out your level. Press it again to go back to the level editor.", [485, 3, 112, 40], "right"],
    ["This is the settings page. You can change the camera, frame rate, graphics and more.", [441, 3, 42, 40], "right"],
    ["Once you are done with your game, press Print and follow the instructions at the top of the code.", [333, 3, 62, 40]],
    ["That's all from me! All controls are listed under the ? button. Have fun making a platformer!", [401, 3, 42, 40], "right"]
];
var tourAge = 0;
var tourSpot = [300, 300, 0, 0];
var drawTour = function() {
    var step = TOUR[tourStep], i, spot = step[1] ? step[1].slice() : [VW / 2, VH / 2, 0, 0], k = ease(0.18);
    if (step[1]) {
        spot[0] += step[2] === "bar" ? OX : step[2] === "right" ? OX * 2 : 0;
        spot[1] += step[2] === "bar" ? OY * 2 : 0;
    }
    // The spotlight slides from one thing to the next
    for (i = 0; i < 4; i++) {
        tourSpot[i] += (spot[i] - tourSpot[i]) * k;
    }
    spot = tourSpot;
    tourAge += dt;
    noStroke();
    fill(0, 0, 0, 150);
    rect(0, 0, VW, spot[1]);
    rect(0, spot[1], spot[0], spot[3]);
    rect(spot[0] + spot[2], spot[1], VW - spot[0] - spot[2], spot[3]);
    rect(0, spot[1] + spot[3], VW, VH - spot[1] - spot[3]);
    if (step[1]) {
        noFill();
        pen(UI.yellow, 4 + Math.sin(time * 0.1) * 1.5);
        rect(spot[0], spot[1], spot[2], spot[3], 4);
        noStroke();
    }
    centered(drawTourCard);
};
var drawTourCard = function() {
    var step = TOUR[tourStep], was = tourStep;
    noStroke();
    ink(UI.panel);
    rect(90, 200, 420, 210);
    paintHandD(100, 205 + Math.sin(time * 0.08) * 5, 0.75, -20 + Math.sin(time * 0.05) * 4);
    textAlign(LEFT, CENTER);
    writeWrapped(step[0], 150, 232, 345, 19, UI.cream, true, tourAge);
    uiOn = true;
    if (tourStep > 0 && button(115, 356, 90, 40, "Back")) {
        tourStep--;
    } else if (button(395, 356, 90, 40, tourStep === TOUR.length - 1 ? "Bye!" : "Next")) {
        tourStep = tourStep === TOUR.length - 1 ? -1 : tourStep + 1;
    } else if (tourStep < TOUR.length - 1 && button(255, 356, 90, 40, "Skip")) {
        tourStep = -1;
    }
    if (was !== tourStep) {
        tourAge = 0;
        clicked = false;
    }
};


// ============================ 10. THUMBNAIL ===========================

// Digits & Kineto's hands building a level. Press T to show it, then save.
var drawThumbnail = function() {
    var i, s = 62, ground = THEMES.classic.body, logo = "Platformer";
    var block = function(x, y, tones) {
        twoTone(x, y, s, s, tones[0], tones[1]);
    };
    paintSky("classic");
    cutCircle(300, 376, 320, [255, 196, 50]);
    for (i = -1; i < 2; i++) {
        paintPeak(70 + i * 600, 230, 190, THEMES.classic.far);
        paintPeak(570 + i * 600, 270, 170, THEMES.classic.far);
        paintPeak(180 + i * 600, 120, 150, THEMES.classic.near);
        paintPeak(450 + i * 600, 130, 170, THEMES.classic.near);
    }

    noStroke();
    ink(THEMES.classic.near);
    rect(-OX - 5, 496, 610 + OX * 2, 110 + OY);

    // --- The level: one dark shape, with a gap to jump over ---
    noStroke();
    ink(ground);
    rect(-OX - 5, 520, OX + 195, 90 + OY);
    rect(410, 520, OX + 195, 90 + OY);
    rect(538, 458, OX + 70, 70);
    ink(THEMES.classic.cap);
    rect(-OX - 5, 520, OX + 195, 7);
    rect(410, 520, 128, 7);
    rect(538, 458, OX + 70, 7);
    ink(TONES.l[1]);
    rect(190, 556, 220, 50 + OY);
    ink(TONES.l[0]);
    rect(190, 563, 220, 45 + OY);
    paintEnemy(448, 458, 62, 62, -1);

    // --- The logo ---
    i = "Digits & Kineto's";
    blockText(i, 24, 36, 4, UI.cream);
    i = 552 / blockWidth(logo, 1);
    blockText(logo, 24, 80, i, UI.cream);
    blockText("Engine", 24, 80 + i * 7 + 16, i * 0.62, UI.yellow);

    // --- The hands, putting in the last blocks ---
    block(28, 458, TONES.x);
    paintHandD(66, 420, 1.15, 30);
    block(538, 396, TONES.K);
    paintHandK(556, 352, 1.05, -22);

    // --- The star of the show ---
    pushMatrix();
    translate(300, 384);
    rotate(9);
    paintHero(-76, -76, 152, 152, 2, -2, HERO_COLORS.red, 0, 1);
    popMatrix();
};


// ============================== 11. INTRO =============================

// The Digitsofpi & Kineto intro. It's skipped once gameComplete is true.
// frames of logo
var logoFrames = 0;
// the ...
var logoDots = "";
// barrel transformations
var barrelX = 150;
var barrelY = -1000;
var barrelYac = 125;
var barrelSize = 26; 

// digitsofpi text x
var digitsofpiTextX = 1060;
var digitsofpiTextXac = 100;

// Kineto text x
var kinetoTextX = -850;
var kinetoTextXac = 100;

// the ampersand y 
var andTextY = -900;
var andTextYac = 100;

// presents text
var presentsTextX = -800;
var presentsTextXac = 100;

// the slide into the title screen
var slideOut = 0;
var slideOutac = 1;

// fade into the title screen
var fadeIntoGame = 255;
var fadeIntoGameac = 1;

// Pixel text for intro, just what is needed
var drawText = function(txt, x, y, s, maxWidth) {
    // Function to get the letter map for a given character
    var getLetterMap = function(c) {
        var letterMap = [];
        switch (c) {
                // Upcase [
        case 'A':
            letterMap = [
                '  mmm  ',
                ' mm mm ',
                'mm   mm',
                'mm   mm',
                'mmmmmmm',
                'mm   mm',
                'mm   mm',
                '      '
            ];
            break;

        case 'D':
            letterMap = [
                'mmmmm  ',
                'mm  mm  ',
                'mm   mm ',
                'mm   mm ',
                'mm   mm ',
                'mm  mm  ',
                'mmmmm  ',
                '      '
            ];
            break;
        case 'E':
            letterMap = [
                'mmmmmmm',
                'mm     ',
                'mm     ',
                'mmmmmm ',
                'mm     ',
                'mm     ',
                'mmmmmmm',
                '      '
            ];
            break;
        case 'F':
            letterMap = [
                'mmmmmmm',
                'mm     ',
                'mm     ',
                'mmmmmm ',
                'mm     ',
                'mm     ',
                'mm     ',
                '      '
            ];
            break;
        case 'G':
            letterMap = [
                '  mmmmm',
                ' mm    ',
                'mm     ',
                'mm mmmm',
                'mm   mm',
                ' mm  mm',
                '  mmmmm',
                '      '
            ];
            break;
        case 'I':
            letterMap = [
                'mmmmmm ',
                '  mm  ',
                '  mm  ',
                '  mm  ',
                '  mm  ',
                '  mm  ',
                'mmmmmm ',
                '      '
            ];
            break;
        case 'K':
            letterMap = [
                'mm   mm',
                'mm  mm ',
                'mm mm  ',
                'mmmm  ',
                'mmmmm ',
                'mm mmm ',
                'mm  mmm',
                '      '
            ];
            break;

        case 'N':
            letterMap = [
                'mm   mm',
                'mmm  mm',
                'mmmm mm',
                'mm mmmm',
                'mm  mmm',
                'mm   mm',
                'mm   mm',
                '      '
            ];
            break;
        case 'O':
            letterMap = [
                ' mmmmm ',
                'mm   mm',
                'mm   mm',
                'mm   mm',
                'mm   mm',
                'mm   mm',
                ' mmmmm',
                '      '
            ];
            break;
        case 'P':
            letterMap = [
                'mmmmmm ',
                'mm   mm',
                'mm   mm',
                'mm   mm',
                'mmmmmm',
                'mm     ',
                'mm     ',
                '      '
            ];
            break;

        case 'R':
            letterMap = [
                'mmmmmm ',
                'mm   mm',
                'mm   mm',
                'mm  mmm',
                'mmmmm  ',
                'mm mmm ',
                'mm  mmm',
                '      '
            ];
            break;
        case 'S':
            letterMap = [
                ' mmmmm ',
                'mm   mm',
                'mm     ',
                ' mmmmm  ',
                '     mm',
                'mm   mm',
                ' mmmmm ',
                '      '
            ];
            break;
        case 'T':
            letterMap = [
                'mmmmmm',
                '  mm  ',
                '  mm  ',
                '  mm  ',
                '  mm  ',
                '  mm  ',
                '  mm  ',
                '      '
            ];
            break;
        case 'U':
            letterMap = [
                'mm   mm',
                'mm   mm',
                'mm   mm',
                'mm   mm',
                'mm   mm',
                'mm   mm',
                ' mmmmm '
            ];
            break;
            case 'Y':
            letterMap = [
                'mm  mm',
                'mm  mm',
                'mm  mm',
                ' mmmm ',
                '  mm  ',
                '  mm  ',
                '  mm  ',
                '      '
            ];
            break;
            //]
            
            // Special [
            
            case ".":
            letterMap = [
                '    ',
                '    ',
                '    ',
                '     ',
                '     ',
                '  mm    ',
                '  mm  ',
                '    '
                
            ];
            
            break;
            case "&":
            letterMap = [
                ' mmm ',
                'mm mm',
                'mm mm',
                ' mmm ',
                'mm mm m',
                'mm  mm',
                ' mmmmmm',
                '    '
                
            ];
            
            break;
            //]
            
            
        }
        return letterMap;
    };
// Drawing It [
    // Function to draw a character at a specific position
    var drawChar = function(c, x, y, s) {
        var letterMap = getLetterMap(c);
        for (var col = 0; col < letterMap.length; col++) {
            for (var row = 0; row < letterMap[col].length; row++) {
                if (letterMap[col][row] !== ' ') {
                    noStroke();
                    rect((row * s) + x, (col * s) + y, s, s);  // Draw the character pixel
                }
            }
        }
    };

    // Function to draw a line of text
    var drawLine = function(line, x, y, s) {
        var space = 0; // Horizontal position of the character in the line
        for (var i = 0; i < line.length; i++) {
            var c = line[i];
            if (c !== ' ') { // Draw the character if it's not a space
                drawChar(c, space + x, y, s);
                space += 7 * s + s; // Move to the next character position
            } else {
                space += 7 * s + s; // Move to the next position for spaces
            }
        }
    };

    var charWidth = 7 * s;  // Width of each character
    var charHeight = 9 * s; // Height of each character
    var charSpacing = s;    // Space between characters
    var spaceWidth = charWidth + charSpacing; // Width of a space character

    var lines = txt.split('\n'); // Split text into lines by newline
    var lineDis = 0; // Vertical position of the current line

    for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        var words = line.split(' '); // Split each line into words
        var currentLine = '';
        var cursorX = 0; // Horizontal position for drawing characters

        for (var j = 0; j < words.length; j++) {
            var word = words[j];
            var wordWidth = word.length * charWidth + (word.length - 1) * charSpacing; // Width of the word
            // If adding this word would exceed the maxWidth, wrap to the next line
            if (cursorX + wordWidth > maxWidth) {
                // Draw the current line
                drawLine(currentLine, x, y + lineDis, s);
                // Move to the next line
                lineDis += charHeight;
                cursorX = 0;
                currentLine = '';
            }
            // Add the word to the current line
            currentLine += (currentLine ? ' ' : '') + word;
            cursorX += wordWidth + spaceWidth; // Move cursor to the right for next word
        }
        // Draw any remaining text in the last line
        if (currentLine) {
            drawLine(currentLine, x, y + lineDis, s);
        }
        // Move to the next line for the next piece of text
        lineDis += charHeight;
    }
    //]
};

// Draw the art
function drawBarrel(startX, startY, pixelSize) {
    var canvasData = [
            "----BBBBBBBBBBBBBBB----",
            "---BgbbbbbbbbbbbbbgB---",
            "---BgggggggggggggggB---",
            "--BbbgggggggggggggbbB--",
            "--BbbbbbbbbbbbbbbbbbB--",
            "--BbbbbbbbbbbbbbbbbbB--",
            "-BbbbbbbbbbbbbbbbbbbbB-",
            "-BggbbbbbbbbbbbbbbbggB-",
            "-BgggggggggggggggggggB-",
            "-BbbgrrrgggggllgglgbbB-",
            "BbbbbrrrrbbbbblbllbbbbB",
            "BbbbbrrbrbbbbblblbbbbbB",
            "BbbbbrrbrbbwbblllbbbbbB",
            "BbbbbrrbrbwwwbllbbbbbbB",
            "BbbbbrrbrbbwbblllbbbbbB",
            "BbbbbrrbrbbbbblblbbbbbB",
            "BgbbbrrrrbbbbblbllbbbgB",
            "BgggbrrrbbbbbllbblbgggB",
            "-BgggggggggggggggggggB-",
            "-BbbgggggggggggggggbbB-",
            "-BbbbbbbbbbbbbbbbbbbbB-",
            "-BbbbbbbbbbbbbbbbbbbbB-",
            "--BbbbbbbbbbbbbbbbbbB--",
            "--BbbbbbbbbbbbbbbbbbB--",
            "--BgbbbbbbbbbbbbbbbgB--",
            "---BgggggggggggggggB---",
            "---BgggggggggggggggB---",
            "----BBBBBBBBBBBBBBB----",

        ];
    var colorMap = {
        "b": color(143, 84, 17), 
        "d": color(125, 72, 16),
        "r": color(255, 0, 0), 
        "g": color(59, 59, 59), 
        "l": color(0, 200, 255),
        "w": color(255),
        "B": color(0),
    };
    for (var rowIndex = 0; rowIndex < canvasData.length; rowIndex++) {
        for (var columnIndex = 0; columnIndex < canvasData[rowIndex].length; columnIndex++) {
            // Get the specific character to draw
            var currentChar = canvasData[rowIndex][columnIndex];

            // Only draw the block if the character is not a -
            if (currentChar !== "-") {
                noStroke();
                // Set the fill color based on the character's corresponding color in the color map
                fill(colorMap[currentChar]);
                // and the current row and column index
                rect(startX + columnIndex * pixelSize, startY + rowIndex * pixelSize, pixelSize + 0.5, pixelSize + 0.5);
            }
        }
    }
    
}
var logoBridge = function(x, y){
    
    fill(240, 0, 60);
    rect(x, y, 130, 10);
    rect(x, y+40, 130, 10);
    rect(x, y+30, 10, 10);
    rect(x+10, y+20, 10, 10);
    rect(x+20, y+10, 10, 10);
    rect(x+30, y+20, 10, 10);
    rect(x+40, y+30, 10, 10);
    rect(x+50, y+20, 10, 10);
    rect(x+60, y+10, 10, 10);
    rect(x+70, y+20, 10, 10);
    rect(x+80, y+30, 10, 10);
    rect(x+90, y+20, 10, 10);
    rect(x+100, y+10, 10, 10);
    rect(x+110, y+20, 10, 10);
    rect(x+120, y+30, 10, 10);
    
};
var logoLadder = function(x, y, h){
    
    fill(0, 255, 255);
    
    //Poles
    rect(x, y, 10, h*43);
    rect(x+50, y, 10, h*43);
    
    for(var i = 0; i<h; i++){
        
        rect(x+10, y+20+i*40, 40, 10);
        
    }
    
};
var logoBackground = function(){
    
    
    background(0);
    logoLadder(-40, 151, 3);
    logoLadder(520, 160, 5.6);
    
    logoBridge(0, 101);
    logoBridge(520, 110);
    logoBridge(400, 110);
    logoBridge(50, 330);
    logoBridge(-80, 280);
    logoBridge(330, 370);
    logoBridge(500, 400);
    logoBridge(20, 470);
    
    fill(255, 255, 255, 50);

    rect(-OX, -OY, VW, VH);
    
};
var logoTxt = function(x, y, s){
    //Presents
    textAlign(LEFT);
    fill(200, 200, 200);
    drawText("PRESENT TO YOU" + logoDots, x-150, y+440, s/1.8);
};

var endIntro = function() {
    screenName = "title";
    fade = 255;
    titleAge = 0;
};
var introClock = 0;
var stepIntro = function() {
    logoFrames += 1;
    // Make sure it stays from "" to "..."
    logoDots = ["", ".", "..", "..."][fl(logoFrames / 60) % 4];
    if (barrelYac > 0) {
        barrelY += barrelYac;
        barrelYac *= 0.9;
        barrelSize -= barrelYac / 70;
        barrelX += barrelYac / 35;
    }
    if (logoFrames > 20) {
        andTextY += andTextYac;
        andTextYac *= 0.9;
        kinetoTextX += kinetoTextXac;
        kinetoTextXac *= 0.9;
        digitsofpiTextX -= digitsofpiTextXac;
        digitsofpiTextXac *= 0.9;
    }
    if (logoFrames > 40) {
        presentsTextX += presentsTextXac;
        presentsTextXac *= 0.9;
    }
    if (logoFrames > 140) {
        slideOut -= slideOutac;
        slideOutac *= 1.1;
    }
};
var drawIntro = function() {
    for (introClock += dt; introClock >= 1; introClock--) {
        stepIntro();
    }
    pushMatrix();
    translate(0, slideOut);
    logoBackground();
    drawBarrel(barrelX, barrelY, barrelSize);
    fill(255, 255, 255);
    drawText("&", 276, andTextY, 7);
    logoTxt(presentsTextX, 100, 7);
    fill(0, 200, 255);
    drawText("KINETO", kinetoTextX, 172, 6);
    fill(255, 0, 0);
    drawText("DIGITSOFPI", digitsofpiTextX, 42, 6);
    popMatrix();
    if (slideOut < -1000 - OY) {
        endIntro();
    }
};


// ========================= 12. SCREENS & INPUT ========================

var screenName = "load";    // "load", "intro", "title" or "game"
var loadStep = 0, loadEase = 0, loadWait = 0;
var frameRateNow = 60, frameTime = 16.7, lastFrame = 0;
var crash = "";

// Little jobs done one per frame, so the loading bar can move
var loadJobs = [];
var queueLoadJobs = function() {
    var i;
    var previewJob = function(name) {
        return function() {
            bakePreview(name);
        };
    };
    if (!gameComplete) {
        for (i = 0; i < themeOrder.length; i++) {
            loadJobs.push(previewJob(themeOrder[i]));
        }
    }
    loadJobs.push(function() {
        readLevel(0);
        startLevel();
        centerCamera();
        bakeTheme(themeName());
    });
    // Work out every sprite the first level needs
    loadJobs.push(function() {
        for (var r = 0; r < rows; r++) {
            for (var c = 0; c < cols; c++) {
                var t = grid[r][c], k;
                if (t !== "-" && t !== "P" && t !== "v" && !PIECES[t]) {
                    k = skinFor(t, c, r);
                    if (sprites[k] === undefined) {
                        sprites[k] = null;
                        spriteQueue.push(k);
                    }
                }
            }
        }
        bakeSprites();
    });
};
queueLoadJobs();

var drawLoading = function() {
    var i, k, r, left = loadJobs.length - loadStep;
    if (left > 0) {
        loadJobs[loadStep]();
        loadStep++;
    }
    loadEase += (loadStep / loadJobs.length - loadEase) * ease(0.12);
    if (left <= 0 && loadEase > 0.99) {
        loadWait += dt;
    }
    // Zoom into the middle once it's done
    k = limit((loadWait - 18) / 34, 0, 1);
    k = k < 0.5 ? 8 * k * k * k * k : 1 - Math.pow(-2 * k + 2, 4) / 2;
    background(UI.blueprint[0], UI.blueprint[1], UI.blueprint[2]);
    pushMatrix();
    scale(U);
    translate(VW / 2, VH / 2);
    scale(1 + 19 * k);
    // The guy runs along while blocks land under him
    for (i = 0; i < 10; i++) {
        r = pop((loadEase * 10 - i) * 1.4);
        pushMatrix();
        translate(-250 + i * 50 + 25, 45 + (1 - r) * 60);
        scale(50 / T * r);
        translate(-T / 2, -T / 2);
        if (r > 0.02) {
            paint.r(THEMES.classic, 1 + (i === 9 ? 2 : 0) + 4 + (i ? 0 : 8), i % 3);
        }
        popMatrix();
    }
    i = Math.abs(Math.sin(time * 0.2));
    paintHero(-250 + 440 * loadEase, -40 - i * 16, 60, 60, 2.4, 0, heroColor(), 0, limit(i * 1.6 - 0.5, 0, 1));
    r = loadWait > 0 ? "Ready!" : Math.round(loadEase * 100) + "%";
    blockText(r, -blockWidth(r, 7) / 2, -130, 7, loadWait > 0 ? UI.yellow : UI.cream);
    popMatrix();
    noStroke();
    fill(0, 0, 0, 255 * k);
    rect(0, 0, width, height);
    if (k >= 1) {
        screenName = gameComplete ? "title" : "intro";
        fade = 255;
        titleAge = 0;
    }
};

// --- Title screen ---
var titleAge = 0;
var titleHop = 0, titleHopSpeed = 0;
var startGame = function(tour) {
    screenName = "game";
    if (gameComplete) {
        goToLevel(0);
    } else {
        setEditing(true);
        tourStep = tour ? 0 : -1;
        tourAge = 0;
        fade = 255;
    }
    clicked = false;
};
// Block letters that jump one after another
var waveText = function(s, x, y, size, col, height) {
    blockText(s, x - blockWidth(s, size) / 2, y, size, col, function(i) {
        var up = Math.max(0, Math.sin(time * 0.05 - i * 0.35));
        return -up * up * height;
    });
};
var drawTitle = function() {
    var i, x, size, scroll = time * 1.6, first = fl(scroll / T), k, lookX, lookY, mouth;
    titleAge += dt;
    drawBackground(scroll, 0);
    for (i = 0; i <= VW / T + 1; i++) {
        x = i * T - wrapTo(scroll, T);
        stamp("r|" + loadedTheme + "|1|" + (first + i) % 3, x, VH - T);
    }
    // The guy. He watches the mouse, and hops if you click him.
    size = gameComplete ? 230 : 180;
    x = MIDX - (gameComplete ? size / 2 : 250);
    titleHop += titleHopSpeed * dt;
    titleHopSpeed -= 0.9 * dt;
    if (titleHop <= 0) {
        if (titleHopSpeed < -6) {
            anims.titleLand = 1;
        }
        titleHop = titleHopSpeed = 0;
        if (time % 260 < dt * 1.5 || (clicked && !gameComplete && over(x, VH - T - size, size, size) && !panel)) {
            titleHopSpeed = 13;
        }
    }
    k = glideTo("titleLand", 0, 0.16) * 26 + Math.sin(time * 0.07) * 2 - Math.min(12, titleHop * 0.15);
    lookX = glideTo("lookX", limit((mx - x - size / 2) / 90, -3, 3), 0.12);
    lookY = glideTo("lookY", limit((my - VH + T + size / 2) / 70, -5, 5), 0.12);
    mouth = glideTo("titleMouth", Math.max(limit(titleHop / 30, 0, 1), over(x, VH - T - size, size, size) && !panel ? 0.8 : 0), 0.2);
    if (gameComplete) {
        k += (1 - pop((titleAge - 10) / 26)) * size;
    }
    paintHero(x - k / 2, VH - T - size + k - titleHop, size + k, size - k, lookX, lookY, heroColor(), blinkNow(170), mouth);
    centered(gameComplete ? drawGameTitle : drawTitleMenu);
    if (panelShown || panel) {
        drawPanels();
    }
};
// The title of a finished game
var drawGameTitle = function() {
    var i, lines = gameName.split("\n"), size = 9;
    uiOn = !panel;
    for (i = 0; i < lines.length; i++) {
        size = Math.min(size, 540 / Math.max(1, blockWidth(lines[i], 1)), 190 / lines.length / 9);
    }
    for (i = 0; i < lines.length; i++) {
        waveText(lines[i], 300, 160 + (i - lines.length / 2) * size * 9, size, i % 2 ? UI.yellow : UI.cream, 12);
    }
    textAlign(CENTER, CENTER);
    write("Click to begin", 300, 292, 26 + Math.sin(time * 0.07) * 1.5, UI.cream, true);
    if (roundButton(560 + OX, 40 - OY, 46, "gear")) {
        openPanel("settings");
    }
    if (clicked && !panel) {
        startGame();
    }
};
var drawTitleMenu = function() {
    var k;
    uiOn = !panel;
    // The letters drop in, then jump one after another
    var size = 540 / blockWidth("Platformer", 1);
    var drop = function(i) {
        var up = titleAge > 90 ? Math.max(0, Math.sin(time * 0.05 - i * 0.35)) : 0;
        return -(1 - pop((titleAge - i * 3) / 26)) * 340 - up * up * 8;
    };
    blockText("Digits & Kineto's", 30, 44, 3.6, UI.cream);
    blockText("Platformer", 30, 84, size, UI.cream, drop);
    blockText("Engine", 30, 100 + size * 7, size * 0.62, UI.yellow, function(i) {
        return drop(i + 6);
    });

    k = 1 - pop((titleAge - 30) / 24);
    if (button(320 + k * 400, 330, 220, 56, "Start building", true)) {
        startGame(false);
    }
    k = 1 - pop((titleAge - 38) / 24);
    if (button(320 + k * 400, 402, 220, 56, "Take the tour")) {
        startGame(true);
    }
    k = 1 - pop((titleAge - 46) / 24);
    if (button(320 + k * 400, 474, 220, 56, "Settings")) {
        openPanel("settings");
    }
};

// --- Winning and dying ---
var messageAge = 0;
var drawWon = function() {
    var i, k, x, y;
    // Half blocks rain down
    for (i = 0; i < 40; i++) {
        x = -OX + VW * fixedRandom(i + 5) + Math.sin(time * 0.03 + i) * 20;
        y = wrapTo(time * (1.5 + 2 * fixedRandom(i + 60)) + 900 * fixedRandom(i), VH + 60) - OY - 30;
        pushMatrix();
        translate(x, y);
        rotate(time * (2 + 3 * fixedRandom(i + 20)) + i * 40);
        ink(HERO_COLORS[heroColorOrder[i % 6]]);
        triangle(-6, -6, 14, -6, -6, 14);
        popMatrix();
    }
    waveText("You won!", 300, 130, 11 * pop(messageAge / 24), UI.cream, 24);
    k = Math.abs(Math.sin(time * 0.09));
    paintHero(240 - 6 * (1 - k), 300 - k * 60 + 10 * (1 - k), 120 + 12 * (1 - k), 120 - 10 * (1 - k), Math.sin(time * 0.045) * 3, -k * 4, heroColor(), 0, k);
    textAlign(CENTER, CENTER);
    write("Time " + timeText() + "   Deaths " + deaths, 300, 452 + 40 * (1 - pop(messageAge / 40)), 18, UI.cream, true, 255 * limit(messageAge / 40, 0, 1));
    write(gameComplete ? "Click to play again" : "Click to return", 300, 500, 24, UI.cream, true);
    return clicked && messageAge > 20;
};
var drawDied = function() {
    var k = pop(messageAge / 18), i, x;
    // A dark band, with the title broken in 2
    noStroke();
    fill(0, 0, 0, 190);
    quad(-OX - 40, 300 - 70 * k, VW + 40, 300 - 90 * k, VW + 40, 300 + 80 * k, -OX - 40, 300 + 100 * k);
    for (i = 0; i < 2; i++) {
        x = i ? "died" : "You";
        pushMatrix();
        translate(300 + (i ? 118 : -118) * k, 292);
        rotate((i ? 5 : -4) * k);
        blockText(x, -blockWidth(x, 9 * k) / 2, -32 * k, 9 * k, UI.cream);
        popMatrix();
    }
    textAlign(CENTER, CENTER);
    write("Click to respawn", 300, 356, 18 * k, UI.cream, true);
    return clicked && messageAge > 10;
};
var drawPlay = function() {
    var here = level, k, uiTime = time, uiDt = dt;
    halted = (panel !== "" && !(online && online.live)) || (online !== null && online.paused === true);
    if (halted) {
        dt = 0;
    }
    worldTime += dt;
    time = worldTime;
    k = ease(6 / 72);       // the camera is the same for everyone
    if ((!panel || (online && online.live)) && !(online && online.paused) && !won && levelAge > 12) {
        stepClock += (cheats.slowmo ? 0.35 : 1) * GAME_SPEED * dt;
        while (stepClock >= 1 && !won && here === level) {
            stepClock--;
            stepGame();
        }
    }
    levelAge += dt;
    messageAge = won || dead ? messageAge + dt : 0;
    if (themeName() !== loadedTheme) {
        time = uiTime;
        dt = uiDt;
        return;     // a new level just started. Its background is made next frame
    }
    glide(Math.min(1, stepClock));
    // Look a little ahead of where the player is going
    cam.lead += (limit(p.xSpeed, -4, 4) * 12 - cam.lead) * ease(0.04);
    if (cheats.freecam) {
        cam.x += ((keys[RIGHT] || keys[68] ? 9 : 0) - (keys[LEFT] || keys[65] ? 9 : 0)) * dt;
        cam.y += ((keys[DOWN] || keys[83] ? 9 : 0) - (keys[UP] || keys[87] ? 9 : 0)) * dt;
    } else if (online && online.follow) {       // watching a teammate
        cam.x += (online.follow.x - cam.x) * k;
        cam.y += (online.follow.y - cam.y) * k;
    } else {
        cam.x += (p.x + p.w / 2 + cam.lead - cam.x) * k;
        cam.y += (Math.min(p.y, rows * T) - cam.y) * k;
    }
    cam.zoom += (1.5 - cam.zoom) * ease(1 / 8);
    drawBackground(cam.x, cam.y);
    if (!won) {
        drawWorld();
    }
    unglide();
    time = uiTime;
    dt = uiDt;
    uiOn = !panel && !dead && !won;
    if (won) {
        if (centered(drawWon)) {
            won = false;
            clicked = false;
            playTime = deaths = 0;
            goToLevel(0);
            if (!gameComplete && !visiting()) {
                setEditing(true);
            }
        }
    } else if (dead) {
        if (centered(drawDied)) {
            clicked = false;
            startLevel();
        }
    } else {
        drawHud();
    }
};
var drawGame = function() {
    if (editingMode) {
        runEditor();
    } else {
        drawPlay();
    }
    uiOn = true;
    drawPanels();
    if (tourStep >= 0) {
        drawTour();
    }
    if (debugMode) {
        drawDebug();
    } else if (settings.showFPS) {
        textAlign(LEFT, CENTER);
        write(Math.round(frameRateNow) + " FPS", 10, VH - (editingMode ? 106 : 18), 16, UI.yellow, true);
    }
    var k = glideTo("notice", noticeTime > 0 && !panel ? 1 : 0, 0.2, 0);
    noticeTime = Math.max(0, noticeTime - (panel ? 0 : dt));
    if (k > 0.02) {
        var w = notice.length * 9.6 + 40;
        noStroke();
        ink(UI.panel, 235 * k);
        rect(MIDX - w / 2, 10 + 52 * k, w, 34);
        textAlign(CENTER, CENTER);
        write(notice, MIDX, 27 + 52 * k, 16, UI.cream, true, 255 * k);
    }
};
// Between screens, the screen is a giant block that splits into its 2 triangles
var drawWipe = function(closed) {
    var k = 1 - limit(closed, 0, 1), x, y;
    if (k >= 1) {
        return;
    }
    k = k * k * (3 - 2 * k) / 2;
    x = k * VW;
    y = k * VH;
    noStroke();
    ink(UI.panel);
    triangle(-x - 2, -y - 2, VW - x + 4, -y - 2, -x - 2, VH - y + 4);
    ink(shade(UI.panel, 0.05));
    triangle(VW + x + 1, y - 1, VW + x + 1, VH + y + 1, x - 1, VH + y + 1);
};

draw = function() {
    var now = online && online.now ? online.now() : millis();
    var took = Math.max(1, now - lastFrame);
    frameTime += (Math.min(took, 200) - frameTime) / 20;
    frameRateNow = 1000 / frameTime;
    // After a long pause (like switching tabs) carry on from where we were
    dt = took > 1000 ? 1 : Math.min(took * 60 / 1000, 6);
    lastFrame = now;
    measureScreen();
    mx = mouseX * mouseScale / U;
    my = mouseY * mouseScale / U;
    time += dt;
    if (online && online.frame) {
        online.frame();
    }
    if (!(halted && screenName === "game" && !editingMode)) {
        stepBumps();
    }
    pointer = false;
    if (crash) {
        background(UI.ink[0], UI.ink[1], UI.ink[2]);
        textAlign(CENTER, CENTER);
        write("Something went wrong", width / 2, height / 2 - 30, 26, UI.redHi, true);
        write(crash, width / 2, height / 2 + 10, 14, UI.cream);
        write("Restart the program to try again", width / 2, height / 2 + 40, 14, UI.mute);
        return;
    }
    try {
        if (screenName === "load") {
            drawLoading();
            return;
        }
        // These use the canvas as scratch paper, so they have to go first
        if (screenName !== "intro" && themeName() !== loadedTheme && !editingMode) {
            bakeTheme(themeName());
        }
        bakeSprites();
        pushMatrix();
        scale(U);
        if (thumbnailMode) {
            centered(drawThumbnail);
        } else if (online && online.home) {
            drawHome(online.home);          // (the website's title screen)
        } else if (screenName === "intro") {
            centered(drawIntro);
        } else if (screenName === "title") {
            drawTitle();
        } else {
            drawGame();
        }
        if (!thumbnailMode) {
            drawWipe(Math.max(fade / 255, leaving ? 1 - leaving.t / 14 : 0));
            fade = Math.max(0, fade - 8 * dt);
        }
        popMatrix();
    } catch (err) {
        crash = String(err.message || err);
        println("ERROR: " + crash);
    }
    cursor(pointer && !thumbnailMode ? HAND : ARROW);
    if (pressed && pointer) {       // the press landed on a button, switch or slot
        sound("ui");
    }
    pressed = clicked = false;
};

mousePressed = function() {
    if (thumbnailMode) {
        thumbnailMode = false;
    } else if (screenName === "intro" && !(online && online.home)) {
        endIntro();
    } else {
        clicked = pressed = true;
        mx = mouseX * mouseScale / U;
        my = mouseY * mouseScale / U;
        pressX = mx;
        pressY = my;
        if (screenName === "game" && !editingMode && !panel && !dead && !won && (cheats.teleport || cheats.strike) && my > 70 && !(online && online.home)) {
            var wx = cam.x + (mx - MIDX) / cam.zoom, wy = cam.y + (my - MIDY) / cam.zoom;
            if (cheats.teleport) {
                if (beam === null && doom === 0 && deathTimer === 0) {
                    beam = {t: 0, fx: p.x, fy: p.y, tx: wx - p.w / 2, ty: wy - p.h / 2};
                }
            } else if (strikes.length < 4) {
                strikes.push({x: wx, y: wy, t: 0, hit: false, done: false, rings: [], smoke: [], hue: random(360), bolts: null});
            }
            clicked = false;
        }
    }
};
// the mouse wheel scrolls the inventory
mouseScrolled = function() {
    if (panel === "blocks") {
        scrollInventory(-mouseScroll * 48);     // (ProcessingJS counts up as positive)
    } else if (panel === "new") {
        scrollNew(-mouseScroll * 48);
    }
};
mouseReleased = function() {
    painting = 0;
};
keyReleased = function() {
    keys[keyCode] = false;
};
var typeOnSign = function() {
    var s = key.toString(), code = s.charCodeAt(0);
    if (keyCode === BACKSPACE) {
        typingSign.sText = typingSign.sText.slice(0, -1);
    } else if (keyCode === ENTER || keyCode === RETURN) {
        panel = "";
        typingSign = null;
    } else if (s.length === 1 && code >= 32 && code !== 127 && code < 65535 && typingSign.sText.length < 160) {
        typingSign.sText += s;
    }
};
keyPressed = function() {
    var k = keyCode, first = !keys[k];
    if (online && online.home && !panel) {
        if (k === ENTER || k === RETURN) {
            online.home.go("play");
        }
        return;
    }
    if (panel === "sign") {
        typeOnSign();
        return;
    }
    keys[k] = true;
    if (screenName === "intro") {
        endIntro();
        return;
    }
    if (!first) {
        return;         // the key is being held down
    }
    if (panel && k === 27) {                    // Escape
        closePanel();
        return;
    }
    if (k === 79 && tourStep < 0 && (screenName === "game" || screenName === "title")) {    // O
        openPanel("settings");
        return;
    }
    if (screenName === "title" && !panel && (k === ENTER || k === RETURN || k === 32)) {
        keys = [];
        startGame();
        return;
    }
    if (screenName !== "game" || tourStep >= 0) {
        return;
    }
    if (k === 81) {                             // Q: pause, like DASH
        if (online && online.pause) {
            online.pause();
        } else {
            openPanel("pause");
        }
        return;
    }
    if (k === 72) {                             // H
        hitboxes = hitboxes === 1 ? 0 : 1;
        say(hitboxes ? "Hitboxes on" : "Hitboxes off");
        return;
    }
    if (k === 88) {                             // X
        hitboxes = hitboxes === 2 ? 0 : 2;
        return;
    }
    if (k === 71) {                             // G
        var level3 = settings.ultra ? 3 : delag ? 0 : settings.dots ? 2 : 1, next = (level3 + 1) % 4, q = QUALITY[Math.min(2, next)];
        settings.ultra = next === 3;
        settings.particles = q[0];
        settings.dots = q[1];
        settings.waves = q[2];
        settings.wobble = q[3];
        delag = q[4];
        say("Quality: " + ["Low", "Medium", "High", "Ultra (beta)"][next]);
        return;
    }
    if ((dead || won) && (k === ENTER || k === RETURN || k === 32)) {
        clicked = true;                         // same as clicking
        keys[k] = false;
        return;
    }
    // With a menu open, only the keys for menus do anything
    if (panel && k !== 191 && k !== 47 && !(editingMode && (k === 69 || k === 78 || k === 66 || k === 48)) &&
            !(panel === "blocks" && k >= 49 && k <= 57)) {
        return;
    }
    if (panel === "blocks" && k >= 49 && k <= 57 && hovering) {
        assignSlot(k - 49, hovering);
        return;
    }
    if (k === 191 || k === 47) {                // ?
        openPanel("help");
    } else if (k === 89) {                      // Y
        debugMode = !debugMode;
    } else if (k === 76) {                      // L
        delag = !delag;
        say(delag ? "Simple backgrounds on" : "Simple backgrounds off");
    } else if ((k === ENTER || k === RETURN) && !gameComplete) {
        setEditing(!editingMode);
    }
    if (!editingMode) {
        return;
    }
    if (k === 82) {
        startLevel();
        cam.tx = p.x;
        cam.ty = p.y;
    } else if (k === 69) {                      // E
        openPanel("blocks");
    } else if (k === 78) {                      // N
        openPanel("new");
    } else if (k === 66) {                      // B
        openPanel("style");
    } else if (k === 90) {                      // Z
        if (keys[SHIFT]) {
            redo();
        } else {
            undo();
        }
    } else if (k === 67) {                      // C
        pickBlock();
    } else if (k === 70) {                      // F
        playFromMouse();
    } else if (k === 80 && !online) {           // P
        printGame();
    } else if (k === 219) {                     // [
        editZoom = Math.max(0.4, editZoom - 0.2);
    } else if (k === 221) {                     // ]
        editZoom = Math.min(1.6, editZoom + 0.2);
    } else if ((k === 187 || k === 61 || k === 107) && !panel) {    // +
        if (level < MAP.length - 1) {
            openLevel(level + 1);
        } else {
            panel = "new";
        }
    } else if ((k === 189 || k === 173 || k === 109) && level > 0 && !panel) {      // -
        openLevel(level - 1);
    } else if (k >= 49 && k <= 57) {            // 1 to 9
        if (hotbar[k - 49]) {
            chooseBlock(hotbar[k - 49]);
        } else {
            selectedSlot = k - 49;
        }
    } else if (k === 48) {                      // 0
        openPanel("blocks");
    }
};

// ----- the website's side door (not part of the Khan Academy program) -----
var siteOthers = {};
online = {visiting: false, frame: null};
online.context = function() {
    return dkSketch.externals.context;
};
// DASH's 12 player colours, one for each place in a party
var MP_COLORS = [[255, 0, 0], [0, 120, 255], [255, 205, 0], [0, 185, 70], [255, 130, 0], [165, 70, 255],
    [255, 80, 180], [0, 205, 205], [150, 230, 40], [150, 95, 45], [235, 235, 235], [90, 90, 255]];
for (var mpI = 0; mpI < MP_COLORS.length; mpI++) {
    HERO_COLORS["mp" + mpI] = MP_COLORS[mpI];
}
playerColor = "mp0";
targetFPS = 0;              // as fast as the screen
smooth();
defaultSettings = JSON.stringify([settings, targetFPS, delag, instantRespawn]);
// ----- the website's title screen, drawn with the game's own art -----
// online.home = null, or {online: number|null, invite: {text}|null, note, go: function(what)}
var homeBox = function(x, y, w, h, col, edge, r) {
    if (edge) {
        pen(edge, 3);
    } else {
        noStroke();
    }
    ink(col, col[3]);
    rect(x, y, w, h, r === undefined ? 10 : r);
    noStroke();
};
// A button that lifts when the mouse is over it. drawFace(y) draws what's on it
var homeButton = function(name, x, y, w, h, col, edge, drawFace) {
    var hot = uiOn && over(x, y, w, h), lift = glideTo("home-" + name, hot ? 6 : 0, 0.3, 0);
    homeBox(x, y + 6, w, h, [0, 0, 0, 110]);
    homeBox(x, y - lift, w, h, col, edge);
    drawFace(y - lift);
    if (hot) {
        pointer = true;
        if (clicked) {
            clicked = false;
            online.home.go(name);
        }
    }
};
var homeText = function(s, x, y, size, col) {
    textAlign(CENTER, CENTER);
    write(s, x, y, size, col || UI.cream, true);
};
var homeGround = function(x, y, n) {
    var i;
    for (i = 0; i < n; i++) {
        stamp("r|" + loadedTheme + "|1|" + i % 3, x + i * T, y);
    }
};
var homeGear = function(x, y) {
    var i;
    noStroke();
    ink(UI.cream);
    for (i = 0; i < 8; i++) {
        pushMatrix();
        translate(x, y);
        rotate(i * 45 + time * 0.4);
        rect(-7, -34, 14, 16, 3);
        popMatrix();
    }
    ellipse(x, y, 50, 50);
    ink(UI.panel);
    ellipse(x, y, 20, 20);
};
var drawHome = function(h) {
    var i, x, y, names, cols, hop, gy = VH - 34, side = OX;
    uiOn = !panel;
    drawBackground(time * 1.4, 0);
    // the ground, and if the screen is wide, things happening at its sides
    homeGround(-wrapTo(time * 1.4, T), gy, Math.ceil(VW / T) + 2);
    if (side > 90) {
        hop = Math.abs(Math.sin(time * 0.05)) * 70;
        paintHero(side * 0.5 - 22, gy - 44 - hop, 44, 44, 2, -hop / 14, heroColor(), blinkNow(190));
        paintEnemy(VW - side * 0.5 - 15, gy - 30, 30, 30, Math.sin(time * 0.02), undefined);
        paintEnemy(VW - side * 0.6 - 15, 190 + Math.sin(time * 0.04) * 40, 30, 30, -1, "F");
    }
    if (h.backdrop) {       // (the website's menus sit on top of this)
        uiOn = true;
        drawPanels();
        return;
    }
    pushMatrix();
    translate(OX, 0);
    mx -= OX;
    var size = 540 / blockWidth("Platformer", 1);
    var drop = function(i) {
        var up = Math.max(0, Math.sin(time * 0.05 - i * 0.35));
        return -up * up * 7;
    };
    blockText("Platformer", 300 - blockWidth("Platformer", size) / 2 + 5, 37, size, UI.ink, drop);
    blockText("Platformer", 300 - blockWidth("Platformer", size) / 2, 32, size, UI.cream, drop);
    blockText("Engine", 300 - blockWidth("Engine", size * 0.6) / 2, 42 + size * 7, size * 0.6, UI.yellow);

    // Play, Build, Settings
    names = ["play", "build", "settings"];
    cols = [UI.green, UI.blue, UI.yellow];
    for (i = 0; i < 3; i++) {
        x = 18 + i * 194;
        homeButton(names[i], x, 196, 176, 196, [16, 18, 40, 236], cols[i], function(top) {
            if (i === 0) {
                homeGround(x + 18, top + 92, 4);
                paintPortal(x + 115, top + 57, time, 255);
                paintHero(x + 36, top + 50 - Math.abs(Math.sin(time * 0.07)) * 16, 32, 32, 3, -2, heroColor(), 0);
            } else if (i === 1) {
                homeGround(x + 18, top + 92, 4);
                stamp("i||1|0", x + 30, top + 57);
                stamp("z||1|0", x + 65, top + 57);
                stamp("x||0|0", x + 120, top + 57);
                noFill();
                pen(UI.yellow, 3);
                rect(x + 72, top + 16 + Math.sin(time * 0.06) * 4, T, T, 3);
                noStroke();
            } else {
                homeGear(x + 88, top + 72);
            }
            homeText(["PLAY", "BUILD", "SETTINGS"][i], x + 88, top + 162, 27);
        });
    }
    // Multiplayer, with who is on, like DASH
    homeButton("multi", 18, 414, 564, 84, [146, 100, 230], null, function(top) {
        paintHero(46, top + 36, 32, 32, 2, 0, HERO_COLORS.blue, 0);
        paintHero(46, top + 8 - Math.abs(Math.sin(time * 0.08)) * 3, 30, 30, 2, 0, heroColor(), 0);
        paintHero(92, top + 36, 32, 32, -2, 0, HERO_COLORS.gold, 0);
        homeText("MULTIPLAYER", 290, top + 42, 34);
        homeBox(428, top + 24, 122, 36, [16, 18, 40], null, 18);
        if (h.online === null) {
            homeText("Log in", 489, top + 42, 16, UI.mute);
        } else {
            fill(60, 230, 140);
            ellipse(448, top + 42, 12, 12);
            homeText(h.online + " online", 497, top + 42, 15);
        }
    });
    if (h.invite) {
        homeBox(18, 512, 564, 50, [16, 18, 40, 245], UI.yellow);
        textAlign(LEFT, CENTER);
        write(h.invite.text.slice(0, 40), 32, 537, 16, UI.cream, true);
        homeButton("join", 398, 519, 90, 34, UI.green, null, function(top) {
            homeText("Join", 443, top + 17, 17);
        });
        homeButton("decline", 498, 519, 70, 34, UI.slot, null, function(top) {
            homeText("No", 533, top + 17, 17);
        });
    } else if (h.note) {
        homeBox(18, 516, 564, 40, [16, 18, 40, 235]);
        homeText(h.note.slice(0, 56), 300, 536, 15, UI.yellow);
    }
    homeText("By Digitsofpi & Kineto  \u00b7  BETA", 300, VH - 16, 13, UI.cream);
    popMatrix();
    mx += OX;
    uiOn = true;
    drawPanels();
};
online.home = null;
dkSketch.pe = {
    online: online,
    blocks: Object.keys(BLOCKS).join(""),
    themes: Object.keys(THEMES),
    colors: Object.keys(HERO_COLORS),
    tile: T,
    say: say,
    home: function(h) {
        online.home = h;
    },
    soundState: function() {
        return {editing: editingMode === true, theme: themeName(), won: won === true,
            boss: !editingMode && enemies.some(function(e) { return e.kind === "9" && Math.abs(e.x - p.x) < 10 * T && Math.abs(e.y - p.y) < 7 * T; })};
    },
    panelName: function() {
        return panel;
    },
    // a heading in the game's block letters, as an SVG path
    lettering: function(s) {
        var x = 0, i, j, rowsOf, path, d = "";
        for (i = 0; i < s.length; i++) {
            rowsOf = letterOf(s.charAt(i));
            path = outlineOf(rowsOf);
            for (j = 0; j < path.length; j++) {
                d += (j ? "L" : "M") + (x + path[j][0]) + " " + path[j][1];
            }
            d += path.length ? "Z" : "";
            x += rowsOf[0].length + 0.5;
        }
        return {d: d, w: x - 0.5, h: 5};
    },
    // slot: your place in a party (0 is red, like DASH)
    color: function(slot) {
        var c = "mp" + (slot % MP_COLORS.length);
        if (c !== playerColor) {
            playerColor = c;
            clearSkins();
        }
    },
    rgb: function(slot) {
        var a = MP_COLORS[slot % MP_COLORS.length];
        return "rgb(" + a[0] + "," + a[1] + "," + a[2] + ")";
    },
    cheats: cheats,
    noCheats: function() {
        var k;
        bot = null;
        for (k in cheats) {
            cheats[k] = false;
        }
    },
    // sharp screens: the canvas has more pixels than the page shows
    size: function(w, h, scale) {
        mouseScale = scale;
        size(w, h);
        measureScreen();
        smooth();
    },
    useScreenRate: function() {
        applyFrameRate();
    },
    closePanel: function() {
        if (panel) {
            closePanel();
        }
    },
    // the level with every block in it
    demo: function() {
        return {map: [DEMO.map.slice()], signs: DEMO.signs.map(function(s) {
            return {level: 0, sx: s.sx, sy: s.sy, sText: s.sText};
        }), bgs: ["classic"]};
    },
    // the dev test bot: "spawn" (where you are), "mode" (the next one) or "remove"
    bot: function(what) {
        if (what === "spawn" && screenName === "game" && !editingMode) {
            spawnBot();
        } else if (what === "mode" && bot) {
            bot.mode = (bot.mode + 1) % BOT_MODES.length;
        } else if (what === "remove") {
            if (bot) {
                bodies.splice(bodies.indexOf(bot.body), 1);
            }
            bot = null;
        }
        return bot ? BOT_MODES[bot.mode] : null;
    },
    // one level for a Together party: "host" or "guest" turns it on, null off
    share: function(as) {
        if (as) {
            teamOn(as === "host");
        } else {
            team = null;
        }
    },
    worldOut: function() {
        return teamOut();
    },
    worldIn: function(m, fromHost) {
        teamIn(m, fromHost);
    },
    openSettings: function() {
        openPanel("settings");
    },
    // a relay baton: start where your teammate got to
    takeOver: function(lv, x, y) {
        dead = false;
        deathTimer = 0;
        leaving = null;
        if (lv !== level && lv >= 0 && lv < MAP.length) {
            goToLevel(lv);
        } else {
            checkpoint = null;
            startLevel();
        }
        if (x !== null) {
            p.x = p.lastX = x;
            p.y = p.lastY = y;
        }
    },
    goLevel: function(lv) {
        if (lv >= 0 && lv < MAP.length) {
            goToLevel(lv);
            if (editingMode) {
                cam.tx = cam.x;
                cam.ty = cam.y;
            }
        }
    },
    skipIntro: function() {
        if (screenName === "intro") {
            endIntro();
        }
    },
    // the touch buttons
    key: function(code, down) {
        keys[code] = down;
    },
    release: function() {
        keys = [];
    },
    // the blocks on the hotbar ("" is an empty slot), and putting a saved one back
    hotbar: function(list) {
        if (list) {
            for (var i = 0; i < hotbar.length; i++) {
                hotbar[i] = list[i] === "" || BLOCKS[list[i]] ? list[i] : hotbar[i];
            }
            selectedSlot = 0;
            brush = hotbar[0] || "r";
        }
        return hotbar.slice();
    },
    state: function() {
        return {screen: screenName, editing: editingMode, level: level, levels: MAP.length, won: won,
            panel: panel, dead: dead, gun: p.gun === true, dash: p.hasDash === true, holding: leaving !== null && leaving.t <= 0};
    },
    kill: function() {
        die();
    },
    restart: function() {
        checkpoint = null;
        startLevel();
    },
    advance: function() {
        leaving = null;
        nextLevel();
    },
    // back to the first level with a clean slate (a new round)
    begin: function() {
        won = false;
        dead = false;
        deathTimer = 0;
        leaving = null;
        playTime = deaths = 0;
        keys = [];
        screenName = "game";
        editingMode = false;
        goToLevel(0);
    },
    moving: function() {
        return !!(keys[37] || keys[38] || keys[39] || keys[65] || keys[68] || keys[87]) ||
            Math.abs(p.x - p.lastX) > 1.2;
    },
    blur: function() {
        keys = [];
        painting = 0;
    },
    ready: function() {
        return screenName === "title" || screenName === "game";
    },
    // building together: someone else's change. c, r are this game's squares (they can be
    // left of or above the level, which then grows). false: it would make the level too big
    putCell: function(lv, c, r, t) {
        var hook = online.coop, rowsOfMap, wide = 0, i, left, top, newW, newH, moved, line;
        if (lv < 0 || lv >= MAP.length || c < -80 || r < -80 || c > 400 || r > 400) {
            return false;
        }
        rowsOfMap = lv === level ? null : MAP[lv];
        if (rowsOfMap) {
            for (i = 0; i < rowsOfMap.length; i++) {
                wide = Math.max(wide, rowsOfMap[i].length);
            }
        }
        left = Math.max(0, -c);
        top = Math.max(0, -r);
        newW = Math.max((rowsOfMap ? wide : cols) + left, c + left + 1);
        newH = Math.max((rowsOfMap ? rowsOfMap.length : rows) + top, r + top + 1);
        if (t === "-" && (left || top || c >= (rowsOfMap ? wide : cols) || r >= (rowsOfMap ? rowsOfMap.length : rows))) {
            return true;
        }
        if (newW > 300 || newH > 200 || newW * newH > 12000) {
            return false;
        }
        online.coop = null;         // (don't send it back as our own change)
        if (!rowsOfMap) {
            moved = growTo(c, r);
            if (moved.left || moved.top) {
                hook.grew(lv, moved.left, moved.top);
            }
            c += moved.left;
            r += moved.top;
            if (grid[r][c] !== t) {
                setTile(c, r, t);
                if (t === "?" && !signTextAt(c, r)) {
                    signData.push({sx: c * T, sy: r * T, sText: "", level: lv});
                }
                refreshCannons();
            }
            saveLevel();
        } else {
            if (left || top) {
                for (i = 0; i < signData.length; i++) {
                    if (signData[i].level === lv) {
                        signData[i].sx += left * T;
                        signData[i].sy += top * T;
                    }
                }
                hook.grew(lv, left, top);
            }
            c += left;
            r += top;
            for (i = 0; i < newH; i++) {
                line = i - top >= 0 && i - top < rowsOfMap.length ? rowsOfMap[i - top] : "";
                line = new Array(left + 1).join("-") + line;
                while (line.length < newW) {
                    line += "-";
                }
                if (i === r) {
                    line = line.substring(0, c) + (t === "?" ? "-" : t) + line.substring(c + 1);
                }
                MAP[lv][i] = line;
            }
            for (i = signData.length - 1; i >= 0; i--) {
                if (signData[i].level === lv && Math.round(signData[i].sx / T) === c && Math.round(signData[i].sy / T) === r && t !== "?") {
                    signData.splice(i, 1);
                }
            }
            if (t === "?") {
                for (i = 0; i < signData.length && !(signData[i].level === lv && Math.round(signData[i].sx / T) === c && Math.round(signData[i].sy / T) === r); i++) {}
                if (i === signData.length) {
                    signData.push({sx: c * T, sy: r * T, sText: "", level: lv});
                }
            }
        }
        online.coop = hook;
        return true;
    },
    signs: function() {
        return signData.map(function(s) {
            return {level: s.level, c: Math.round(s.sx / T), r: Math.round(s.sy / T), text: s.sText};
        });
    },
    putSign: function(lv, c, r, text) {
        var i;
        for (i = 0; i < signData.length; i++) {
            if (signData[i].level === lv && Math.round(signData[i].sx / T) === c && Math.round(signData[i].sy / T) === r) {
                signData[i].sText = text;
                return true;
            }
        }
        return false;
    },
    background: function(lv) {
        return levelBackgrounds[lv];
    },
    putBackground: function(lv, name) {
        if (lv >= 0 && lv < MAP.length && THEMES[name]) {
            levelBackgrounds[lv] = name;
            clearSkins();
        }
    },
    exportGame: function() {
        if (editingMode) {
            saveLevel();
        }
        return {map: MAP, signs: signData, bgs: levelBackgrounds};
    },
    // game must already be checked (site.js cleanGame). play: start playing it, not editing
    importGame: function(game, play) {
        MAP = game.map.map(function(rowsOfMap) {
            return rowsOfMap.slice();
        });
        signData = game.signs.map(function(s) {
            return {sx: s.sx, sy: s.sy, sText: s.sText, level: s.level};
        });
        levelBackgrounds = game.bgs.slice();
        undoStack = [];
        redoStack = [];
        panel = "";
        typingSign = null;
        tourStep = -1;
        won = false;
        keys = [];
        playTime = deaths = 0;
        screenName = "game";
        editingMode = !play;
        dead = false;
        deathTimer = 0;
        leaving = null;
        goToLevel(0);
        if (!play) {
            cam.tx = cam.x;
            cam.ty = cam.y;
        }
    },
    me: function() {
        if (screenName !== "game" || editingMode || deathTimer > 0 || dead || won || online.follow ||
                (leaving !== null && leaving.t <= 0)) {
            return {on: 0, x: 0, y: 0, vx: 0, vy: 0, at: level, m: 0, c: playerColor};
        }
        return {on: 1, x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10,
            vx: Math.round((p.x - p.lastX) * 10) / 10, vy: Math.round((p.y - p.lastY) * 10) / 10,
            at: level, m: Math.round(p.mouth * 10) / 10, c: playerColor};
    },
    // list: [{id, name, x, y, vx, vy, m, c, at, on}], positions already smoothed
    setOthers: function(list) {
        var i, s, o, seen = {};
        others.length = 0;
        for (i = 0; i < list.length; i++) {
            s = list[i];
            if (!s.on || s.at !== level) {
                continue;
            }
            o = siteOthers["p" + s.id] || {head: true, w: p.w, h: p.h};
            o.x = s.x;
            o.y = s.y;
            o.vx = s.vx;
            if (Math.abs(s.vx) > 0.2) {
                o.dir = s.vx > 0 ? 1 : -1;     // (which way they're facing)
            }
            o.vy = s.vy;
            o.mouth = s.m;
            o.color = s.c;
            o.name = s.name;
            seen["p" + s.id] = o;
            others.push(o);
        }
        siteOthers = seen;
    }
};
}
};
