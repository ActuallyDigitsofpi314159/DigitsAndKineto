/* =====================================================================
   The Platformer Engine's own soundtrack and sound effects.
   Everything is written here as notes and synthesized while you play:
   no recordings, nothing to download.

   PEAudio.music(name)   which song should be playing ('' for none)
   PEAudio.sfx(name)     a sound effect
   PEAudio.pause(on)     muffle the music while the game is paused
   PEAudio.setVolume(music, sfx)   0..1 each
   ===================================================================== */
(function () {
    'use strict';
    var AC = window.AudioContext || window.webkitAudioContext;

    /* ------------------------------------------------------------- the songs
       A bar is 8 eighth notes: a note ("C5", "F#4", "Bb3"), "-" to hold, "." to rest.
       chords: one per bar. bass / comp: 8 steps of chord tones (1 3 5 7 8), . rest.
       drums: 16 sixteenths per bar (k kick, s snare, h hat, o open hat, r rim, t tom).
       Most songs grow out of the same little hop: G C D E.                     */
    var SONGS = {
        title: { bpm: 108, lead: 'pluck', second: 'flute', comp: 'ep', swing: 0.08,
            bass: '1 . . 5 1 . 5 .', chordal: '. 3 . 5 . 3 8 .',
            drums: 'k...h...s...h.k.', form: 'AABA',
            A: { chords: 'C G Am F C G F G', bars: [
                'G4 C5 D5 E5 - G5 E5 .', 'D5 - B4 G4 - . A4 B4', 'C5 - E5 A5 - G5 E5 .', 'F5 E5 D5 C5 A4 - - .',
                'G4 C5 D5 E5 - G5 E5 .', 'D5 - G5 F5 - E5 D5 .', 'C5 - A4 C5 - F5 E5 .', 'D5 - - - G4 - . .'] },
            B: { chords: 'F G Em Am F G C G', bars: [
                'A5 - G5 F5 - E5 F5 .', 'G5 - F5 D5 - - B4 .', 'G5 - E5 B4 - E5 G5 .', 'A5 - - E5 C5 - . .',
                'A4 C5 F5 A5 - G5 F5 .', 'B4 D5 G5 B5 - A5 G5 .', 'E5 - G5 C6 - B5 G5 E5', 'D5 - - . G4 A4 B4 D5'] } },

        build: { bpm: 90, lead: 'ep', second: 'bell', comp: 'pluck', swing: 0.22,
            bass: '1 . . . 5 . 8 .', chordal: '. 3 5 . . 7 5 .',
            drums: 'k..hr..h..khr..h', form: 'AAB',
            A: { chords: 'Fmaj7 Em7 Dm7 Cmaj7 Fmaj7 Em7 Dm7 G7', bars: [
                'A4 . C5 E5 - - C5 .', 'G4 . B4 D5 - - . .', 'F4 . A4 C5 - E5 D5 .', 'E5 - - . G4 - . .',
                'A4 . C5 E5 - - G5 .', 'D5 . B4 G4 - - . .', 'F4 A4 C5 D5 - C5 A4 .', 'B4 - - - - . . .'] },
            B: { chords: 'Am7 Dm7 G7 Cmaj7 Am7 Dm7 G7 G7', bars: [
                'E5 - - C5 A4 - . .', 'F5 - E5 D5 A4 - . .', 'D5 - - B4 G4 A4 B4 .', 'C5 - E5 G5 - - . .',
                'G5 - E5 C5 - A4 C5 .', 'D5 - F5 A5 - - F5 .', 'G5 F5 D5 B4 - - . .', '. . G4 . C5 . D5 .'] } },

        meadow: { bpm: 132, lead: 'square', second: 'pluck', comp: 'pluck',
            bass: '1 . 8 . 5 . 8 .', chordal: '. 3 . 5 . 3 . 5',
            drums: 'k.h.s.h.k.k.s.hh', form: 'AABA',
            A: { chords: 'G C D G Em C D D', bars: [
                'D5 G5 A5 B5 - D6 B5 .', 'C6 B5 G5 E5 - G5 . .', 'F#5 - A5 D5 - F#5 A5 .', 'G5 - - D5 B4 - . .',
                'E5 - G5 B5 - A5 G5 .', 'E5 G5 C6 - B5 A5 G5 .', 'A5 - F#5 D5 - E5 F#5 .', 'A5 - - . D5 E5 F#5 A5'] },
            B: { chords: 'C D Bm Em C D G D', bars: [
                'E5 . E5 G5 - C6 - .', 'F#5 . F#5 A5 - D6 - .', 'D6 - B5 F#5 - D5 F#5 .', 'G5 - B5 E6 - - . .',
                'C6 B5 A5 G5 E5 - G5 .', 'D6 C6 B5 A5 F#5 - A5 .', 'G5 - D5 G5 - B5 D6 .', 'A5 - - - F#5 - . .'] } },

        dusk: { bpm: 100, lead: 'flute', second: 'ep', comp: 'ep', swing: 0.12,
            bass: '1 . . 5 . . 8 .', chordal: '. . 3 5 . 7 . .',
            drums: 'k...r..hk.k.r..h', form: 'AAB',
            A: { chords: 'Dmaj7 Bm7 Gmaj7 A7 Dmaj7 Bm7 Em7 A7', bars: [
                'A4 - D5 E5 F#5 - - .', 'F#5 E5 D5 - B4 - . .', 'B4 - D5 F#5 A5 - G5 .', 'E5 - - - . C#5 E5 .',
                'A4 - D5 E5 F#5 - A5 .', 'B5 - A5 F#5 - - D5 .', 'G5 - F#5 E5 - D5 B4 .', 'C#5 - - - - . . .'] },
            B: { chords: 'Gmaj7 A7 F#m7 Bm7 Gmaj7 A7 Dmaj7 A7', bars: [
                'B5 - - A5 F#5 - D5 .', 'C#6 - - A5 E5 - . .', 'A5 - F#5 C#5 - E5 F#5 .', 'D5 - - - B4 - . .',
                'D5 F#5 B5 - A5 F#5 . .', 'E5 G5 C#6 - B5 A5 . .', 'F#5 - - A5 D6 - - .', '- - . . E5 - C#5 .'] } },

        snow: { bpm: 96, lead: 'bell', second: 'flute', comp: 'bell',
            bass: '1 . . . 5 . . .', chordal: '1 3 5 8 . 5 3 .',
            drums: '....h.......h.h.', form: 'AAB',
            A: { chords: 'Am F C G Am F G E', bars: [
                'E5 - A5 B5 C6 - - .', 'C6 - A5 F5 - - . .', 'G5 - C6 D6 E6 - - .', 'D6 - - B5 G5 - . .',
                'E5 - A5 B5 C6 - E6 .', 'F6 - E6 C6 - A5 . .', 'B5 - D6 G5 - B5 . .', 'G#5 - - - - . . .'] },
            B: { chords: 'F G Em Am Dm G C E', bars: [
                'A5 - C6 F6 - E6 C6 .', 'B5 - D6 G6 - - D6 .', 'G5 - B5 E6 - D6 B5 .', 'C6 - - A5 E5 - . .',
                'D5 F5 A5 D6 - C6 A5 .', 'G5 B5 D6 - F6 - D6 .', 'E6 - - C6 G5 - . .', 'B5 - - - G#5 - . .'] } },

        volcano: { bpm: 144, lead: 'square', second: 'saw', comp: 'saw',
            bass: '1 1 8 1 1 8 1 5', chordal: '. . 5 . . 3 . .',
            drums: 'k.hhs.h.k.kks.ht', form: 'AABB',
            A: { chords: 'Dm Dm Bb C Dm Dm Gm A', bars: [
                'A4 D5 E5 F5 - E5 D5 .', 'A5 - - F5 D5 - . .', 'Bb4 D5 F5 Bb5 - A5 F5 .', 'G5 - E5 C5 - E5 G5 .',
                'A4 D5 E5 F5 - A5 D6 .', 'C6 A5 F5 D5 - - . .', 'G5 - Bb5 D6 - C6 Bb5 .', 'A5 - - C#5 E5 - A5 .'] },
            B: { chords: 'Gm Dm A Dm Gm Bb C A', bars: [
                'D6 . D6 Bb5 - G5 - .', 'F5 . F5 A5 - D6 - .', 'C#6 - A5 E5 - C#5 E5 .', 'D5 - F5 A5 - - . .',
                'Bb5 A5 G5 A5 Bb5 - D6 .', 'F6 - D6 Bb5 - - F5 .', 'E6 - C6 G5 - E5 G5 .', 'A5 . A5 . C#6 . E6 .'] } },

        cavern: { bpm: 84, lead: 'bell', second: 'ep', comp: 'pad',
            bass: '1 - - - 5 - - -', chordal: '3 - - - - - 5 -',
            drums: 'k.......r.....t.', form: 'AB',
            A: { chords: 'Em Em C D Em Em Am B', bars: [
                'B4 . . E5 . . F#5 .', 'G5 - - - . . . .', 'E5 . . G4 . . C5 .', 'A4 - - - F#4 - . .',
                'B4 . . E5 . . B5 .', 'G5 - - F#5 E5 - . .', 'C5 . E5 . A5 . . .', 'F#5 - - - D#5 - . .'] },
            B: { chords: 'C D Em Em C D B B', bars: [
                'G5 - - E5 - - C5 .', 'A5 - - F#5 - - D5 .', 'B5 - - - G5 - - .', 'E5 - - - - - . .',
                'E5 G5 . C6 - - . .', 'F#5 A5 . D6 - - . .', 'D#5 - F#5 - B5 - - .', '- - - . . . . .'] } },

        night: { bpm: 92, lead: 'flute', second: 'bell', comp: 'pad',
            bass: '1 . . 1 5 . . .', chordal: '. 3 . 5 . 8 . 5',
            drums: 'k...h.h.r...h.h.', form: 'AAB',
            A: { chords: 'Bm G D A Bm G Em F#', bars: [
                'F#5 - - B4 D5 - E5 .', 'D5 - - - B4 - . .', 'F#5 - A5 D5 - E5 F#5 .', 'E5 - - - C#5 - . .',
                'F#5 - - B4 D5 - B5 .', 'A5 - G5 D5 - - . .', 'E5 - G5 B5 - A5 G5 .', 'F#5 - - - A#4 - . .'] },
            B: { chords: 'G A F#m Bm G A Bm F#', bars: [
                'B5 - - G5 D5 - . .', 'C#6 - - A5 E5 - . .', 'A5 - F#5 C#5 - - F#5 .', 'D5 - - F#5 B5 - . .',
                'D6 - - B5 G5 - . .', 'E6 - - C#6 A5 - . .', 'D6 - C#6 B5 - F#5 . .', 'A#5 - - - - . . .'] } },

        boss: { bpm: 164, lead: 'saw', second: 'square', comp: 'square',
            bass: '1 8 1 8 1 8 5 7', chordal: '. 5 . . 3 . 5 .',
            drums: 'k.hks.hkkkh.s.ss', form: 'AAB',
            A: { chords: 'Cm Cm Ab Bb Cm Cm Fm G', bars: [
                'G4 C5 D5 Eb5 - D5 C5 .', 'G5 . G5 . F#5 . G5 .', 'Eb5 Ab5 C6 - Bb5 Ab5 . .', 'F5 Bb5 D6 - C6 Bb5 . .',
                'G4 C5 D5 Eb5 - G5 C6 .', 'Eb6 D6 C6 G5 - - . .', 'F5 Ab5 C6 F6 - Eb6 C6 .', 'D6 - B5 G5 - B5 D6 .'] },
            B: { chords: 'Ab Bb Gm Cm Ab Bb G G', bars: [
                'C6 - Ab5 Eb5 - Ab5 C6 .', 'D6 - Bb5 F5 - Bb5 D6 .', 'D6 - Bb5 G5 - D5 G5 .', 'Eb6 - - C6 G5 - . .',
                'Ab5 C6 Eb6 - C6 Ab5 . .', 'Bb5 D6 F6 - D6 Bb5 . .', 'G5 . B5 . D6 . G6 .', 'F6 . D6 . B5 . G5 .'] } }
    };

    /* ------------------------------------------------------------- notes and chords */
    var STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    function midiOf(name) {
        var m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
        return m ? 12 * (Number(m[3]) + 1) + STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) : null;
    }
    var SHAPES = { '': [0, 4, 7, 12], m: [0, 3, 7, 12], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11] };
    function chordOf(name) {
        var m = /^([A-G])([#b]?)(maj7|m7|m|7)?$/.exec(name);
        return { root: STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), shape: SHAPES[m[3] || ''] };
    }
    function chordNote(chord, degree, base) {
        var i = { 1: 0, 3: 1, 5: 2, 7: 3, 8: 3 }[degree];
        var up = degree === '8' ? 12 : chord.shape[i];
        return base + chord.root + up;
    }
    function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

    // A song becomes a list of bars, each a list of events at sixteenth positions
    function arrange(song) {
        var out = [], seen = {};
        song.form.split('').forEach(function (letter) {
            var part = song[letter], chords = part.chords.split(' ');
            var again = seen[letter] = (seen[letter] || 0) + 1;
            var voice = again % 2 === 0 ? song.second : song.lead;
            part.bars.forEach(function (bar, b) {
                var ev = [], chord = chordOf(chords[b]), tokens = bar.split(' '), i, j, len;
                for (i = 0; i < tokens.length; i++) {
                    if (midiOf(tokens[i]) === null) continue;
                    for (len = 1; tokens[i + len] === '-'; len++) { /* held */ }
                    ev.push({ at: i * 2, len: len * 2, inst: voice, midi: midiOf(tokens[i]), vel: i % 2 ? 0.8 : 1 });
                }
                [[song.bass, 'bass', 36, 1], [song.chordal, song.comp, 60, 0.34]].forEach(function (line) {
                    var steps = line[0].split(' ');
                    for (j = 0; j < steps.length; j++) {
                        if (steps[j] === '.' || steps[j] === '-') continue;
                        for (len = 1; steps[j + len] === '-'; len++) { /* held */ }
                        ev.push({ at: j * 2, len: len * 2, inst: line[1], midi: chordNote(chord, steps[j], line[2]), vel: line[3] });
                    }
                });
                if (song.comp !== 'pad') {                 // a quiet bed under everything
                    [0, 1, 2].forEach(function (n) { ev.push({ at: 0, len: 16, inst: 'pad', midi: 48 + chord.root + chord.shape[n], vel: 0.45 }); });
                }
                for (j = 0; j < 16; j++) {
                    var d = song.drums.charAt(j);
                    if (d !== '.') ev.push({ at: j, len: 1, inst: d, vel: j % 4 ? 0.7 : 1 });
                }
                // a little fill leads back round
                if (b === part.bars.length - 1 && song.drums.indexOf('s') >= 0) {
                    [13, 14, 15].forEach(function (s, n) { ev.push({ at: s, len: 1, inst: 't', vel: 0.5 + n * 0.2 }); });
                }
                out.push(ev);
            });
        });
        return out;
    }

    /* ------------------------------------------------------------- the synthesizer */
    // A Synth is wired to one audio context (the speakers, or a test render)
    function Synth(ctx) {
        var master = ctx.createDynamicsCompressor();
        master.threshold.value = -12;
        master.knee.value = 8;
        master.ratio.value = 12;
        master.attack.value = 0.003;
        master.release.value = 0.2;
        master.connect(ctx.destination);
        function gain(v, to) { var g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; }
        var muffle = ctx.createBiquadFilter();
        muffle.type = 'lowpass';
        muffle.frequency.value = 18000;
        muffle.connect(master);
        var music = gain(0.3, muffle), sfx = gain(0.5, master);

        // a small room
        var room = ctx.createConvolver(), n = Math.floor(ctx.sampleRate * 1.4), ir = ctx.createBuffer(2, n, ctx.sampleRate), c, i;
        for (c = 0; c < 2; c++) {
            var data = ir.getChannelData(c);
            for (i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
        }
        room.buffer = ir;
        room.connect(gain(0.5, music));

        var noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = noise.getChannelData(0);
        for (i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

        // one note: from f1 gliding to f2, swelling in over a, fading over len
        function tone(out, type, f1, f2, t, len, vol, a) {
            var o = ctx.createOscillator(), g = ctx.createGain();
            o.type = type;
            o.frequency.setValueAtTime(f1, t);
            if (f2 && f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + len);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(vol, t + (a || 0.005));
            g.gain.exponentialRampToValueAtTime(0.0001, t + len);
            o.connect(g);
            g.connect(out);
            o.start(t);
            o.stop(t + len + 0.02);
            return o;
        }
        function hiss(out, type, f1, f2, q, t, len, vol, a) {
            var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
            s.buffer = noise;
            s.loop = true;
            fl.type = type;
            fl.Q.value = q;
            fl.frequency.setValueAtTime(f1, t);
            if (f2 && f2 !== f1) fl.frequency.exponentialRampToValueAtTime(f2, t + len);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(vol, t + (a || 0.003));
            g.gain.exponentialRampToValueAtTime(0.0001, t + len);
            s.connect(fl);
            fl.connect(g);
            g.connect(out);
            s.start(t, Math.random() * 0.5);
            s.stop(t + len + 0.02);
        }
        // an organ-like note that holds for its length
        function held(out, types, f, t, len, vol, a, cutoff, wobble) {
            var g = ctx.createGain(), fl = ctx.createBiquadFilter();
            fl.type = 'lowpass';
            fl.frequency.value = cutoff;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(vol, t + a);
            g.gain.setTargetAtTime(vol * 0.7, t + a, 0.15);
            g.gain.setTargetAtTime(0.0001, t + Math.max(a, len - 0.05), 0.05);
            fl.connect(g);
            g.connect(out);
            types.forEach(function (type, k) {
                var o = ctx.createOscillator();
                o.type = type;
                o.frequency.value = f;
                o.detune.value = types.length > 1 ? (k ? 7 : -7) : 0;
                if (wobble) {                       // vibrato, once the note has settled
                    var l = ctx.createOscillator(), d = ctx.createGain();
                    l.frequency.value = 5.5;
                    d.gain.setValueAtTime(0, t);
                    d.gain.linearRampToValueAtTime(wobble, t + 0.35);
                    l.connect(d);
                    d.connect(o.detune);
                    l.start(t);
                    l.stop(t + len + 0.3);
                }
                o.connect(fl);
                o.start(t);
                o.stop(t + len + 0.3);
            });
        }

        var INST = {
            square: function (out, t, len, f, v) { held(out, ['square'], f, t, len, 0.13 * v, 0.008, 3200, 8); },
            saw: function (out, t, len, f, v) { held(out, ['sawtooth', 'sawtooth'], f, t, len, 0.085 * v, 0.01, 2600, 6); },
            flute: function (out, t, len, f, v) { held(out, ['triangle'], f, t, len, 0.3 * v, 0.04, 4000, 14); },
            pad: function (out, t, len, f, v) { held(out, ['sawtooth', 'triangle'], f, t, len, 0.07 * v, 0.25, 900); },
            bass: function (out, t, len, f, v) { held(out, ['triangle'], f, t, len * 0.9, 0.34 * v, 0.008, 900); tone(out, 'sine', f, 0, t, Math.max(0.1, len * 0.9), 0.2 * v); },
            pluck: function (out, t, len, f, v) { tone(out, 'triangle', f, 0, t, len + 0.15, 0.34 * v); tone(out, 'square', f, 0, t, 0.07, 0.05 * v); },
            ep: function (out, t, len, f, v) { tone(out, 'sine', f, 0, t, len + 0.3, 0.3 * v); tone(out, 'sine', f * 2, 0, t, len * 0.6 + 0.1, 0.07 * v); tone(out, 'triangle', f * 1.003, 0, t, len + 0.2, 0.08 * v); },
            bell: function (out, t, len, f, v) { tone(out, 'sine', f, 0, t, len + 0.7, 0.22 * v); tone(out, 'sine', f * 2.76, 0, t, 0.25, 0.06 * v); tone(out, 'sine', f * 2, 0, t, len + 0.2, 0.05 * v); }
        };
        var DRUMS = {
            k: function (out, t, v) { tone(out, 'sine', 130, 42, t, 0.14, 0.7 * v, 0.002); },
            s: function (out, t, v) { hiss(out, 'bandpass', 2200, 1400, 0.8, t, 0.12, 0.3 * v); tone(out, 'triangle', 220, 150, t, 0.08, 0.2 * v); },
            h: function (out, t, v) { hiss(out, 'highpass', 8000, 0, 0.7, t, 0.035, 0.12 * v); },
            o: function (out, t, v) { hiss(out, 'highpass', 7000, 0, 0.7, t, 0.16, 0.1 * v); },
            r: function (out, t, v) { tone(out, 'square', 900, 700, t, 0.03, 0.08 * v); hiss(out, 'bandpass', 3500, 0, 3, t, 0.04, 0.12 * v); },
            t: function (out, t, v) { tone(out, 'sine', 190, 90, t, 0.13, 0.35 * v); }
        };
        function note(out, ev, t, len) {
            if (DRUMS[ev.inst]) DRUMS[ev.inst](out, t, ev.vel);
            else INST[ev.inst](out, t, len, hz(ev.midi), ev.vel);
        }

        /* -------------------------------------------------- effects */
        function run(out, type, midis, t, gap, len, vol) {
            midis.forEach(function (m, k) { tone(out, type, hz(m), 0, t + k * gap, len, vol); });
        }
        var FX = {
            // moving
            jump: function (o, t) { tone(o, 'square', 260, 620, t, 0.11, 0.14); tone(o, 'sine', 320, 760, t, 0.12, 0.25); },
            airjump: function (o, t) { tone(o, 'triangle', 420, 1100, t, 0.13, 0.3); hiss(o, 'bandpass', 900, 3000, 2, t, 0.14, 0.2); },
            super: function (o, t) { tone(o, 'square', 220, 1400, t, 0.28, 0.14); run(o, 'triangle', [72, 79, 84, 91], t + 0.03, 0.045, 0.12, 0.2); },
            land: function (o, t) { tone(o, 'sine', 150, 70, t, 0.08, 0.3); hiss(o, 'lowpass', 900, 250, 0.5, t, 0.09, 0.22); },
            boing: function (o, t) { tone(o, 'sine', 160, 520, t, 0.09, 0.4); tone(o, 'sine', 520, 240, t + 0.09, 0.2, 0.3); tone(o, 'triangle', 320, 700, t + 0.02, 0.18, 0.12); },
            whoosh: function (o, t) { hiss(o, 'bandpass', 400, 2600, 1.6, t, 0.25, 0.35, 0.08); },
            launch: function (o, t) { hiss(o, 'lowpass', 3000, 200, 0.7, t, 0.35, 0.5); tone(o, 'square', 90, 500, t, 0.25, 0.18); },
            teleport: function (o, t) { run(o, 'sine', [64, 71, 76, 83, 88, 95], t, 0.028, 0.12, 0.22); hiss(o, 'bandpass', 1200, 6000, 4, t, 0.22, 0.12); },
            // living and dying
            death: function (o, t) { tone(o, 'square', 440, 70, t, 0.4, 0.16); run(o, 'triangle', [67, 63, 58, 51], t + 0.02, 0.085, 0.16, 0.28); hiss(o, 'lowpass', 1500, 200, 0.7, t, 0.18, 0.25); },
            respawn: function (o, t) { run(o, 'triangle', [60, 67, 72, 76], t, 0.055, 0.15, 0.22); },
            stomp: function (o, t) { tone(o, 'sine', 320, 80, t, 0.11, 0.45); tone(o, 'square', 700, 1100, t + 0.05, 0.08, 0.1); },
            bosshit: function (o, t) { tone(o, 'sawtooth', 200, 60, t, 0.3, 0.3); hiss(o, 'bandpass', 900, 300, 1, t, 0.25, 0.4); tone(o, 'square', 880, 440, t + 0.06, 0.12, 0.1); },
            // things
            coin: function (o, t, opt) {                // each one in a row climbs the scale
                var m = 84 + [0, 2, 4, 7, 9, 12, 14, 16][(opt.n || 0) % 8];
                tone(o, 'square', hz(m), 0, t, 0.06, 0.09);
                tone(o, 'sine', hz(m + 7), 0, t + 0.055, 0.25, 0.26);
            },
            pickup: function (o, t) { run(o, 'square', [72, 76, 79], t, 0.045, 0.08, 0.12); tone(o, 'sine', hz(84), 0, t + 0.135, 0.2, 0.25); },
            checkpoint: function (o, t) { run(o, 'sine', [67, 72, 74, 76], t, 0.075, 0.28, 0.28); tone(o, 'triangle', hz(84), 0, t + 0.3, 0.45, 0.18); },
            exit: function (o, t) { run(o, 'triangle', [72, 76, 79, 84], t, 0.07, 0.3, 0.3); hiss(o, 'bandpass', 800, 4000, 2, t, 0.35, 0.14, 0.15); },
            win: function (o, t) {
                [[67, 0], [72, 0.11], [74, 0.22], [76, 0.33], [79, 0.55], [76, 0.68], [84, 0.8]].forEach(function (n, k) {
                    tone(o, 'square', hz(n[0]), 0, t + n[1], k === 6 ? 0.9 : 0.2, 0.1);
                    tone(o, 'triangle', hz(n[0] - 12), 0, t + n[1], k === 6 ? 0.9 : 0.22, 0.25);
                });
                run(o, 'sine', [60, 64, 67, 72], t + 0.8, 0, 1.1, 0.12);
            },
            door: function (o, t) { tone(o, 'square', 120, 70, t, 0.18, 0.18); hiss(o, 'lowpass', 1800, 300, 0.7, t + 0.05, 0.25, 0.35); tone(o, 'triangle', hz(67), 0, t + 0.14, 0.2, 0.2); },
            switch: function (o, t) { tone(o, 'square', 520, 380, t, 0.035, 0.14); tone(o, 'square', 780, 900, t + 0.055, 0.05, 0.14); },
            crack: function (o, t) { hiss(o, 'highpass', 2500, 0, 0.7, t, 0.05, 0.3); tone(o, 'square', 300, 140, t, 0.04, 0.1); },
            crumble: function (o, t) { [0, 0.05, 0.11, 0.18].forEach(function (d, k) { hiss(o, 'lowpass', 1600 - k * 300, 200, 0.7, t + d, 0.1, 0.32 - k * 0.05); }); },
            shoot: function (o, t) { tone(o, 'square', 1100, 180, t, 0.12, 0.14); hiss(o, 'bandpass', 2000, 600, 1, t, 0.08, 0.25); },
            cannon: function (o, t) { tone(o, 'sine', 180, 45, t, 0.25, 0.55); hiss(o, 'lowpass', 1200, 150, 0.7, t, 0.22, 0.35); },
            pop: function (o, t) { tone(o, 'sine', 500, 1300, t, 0.06, 0.35); hiss(o, 'highpass', 3000, 0, 0.7, t, 0.03, 0.2); },
            fuse: function (o, t) { hiss(o, 'highpass', 4000, 7000, 0.7, t, 0.4, 0.16, 0.05); tone(o, 'square', 900, 900, t, 0.03, 0.08); },
            boom: function (o, t) { tone(o, 'sine', 120, 28, t, 0.55, 0.8); hiss(o, 'lowpass', 2500, 100, 0.5, t, 0.6, 0.7); hiss(o, 'highpass', 3000, 0, 0.7, t, 0.08, 0.3); },
            // building, buttons and people
            place: function (o, t) { tone(o, 'triangle', 380, 520, t, 0.05, 0.3); },
            erase: function (o, t) { tone(o, 'triangle', 420, 240, t, 0.06, 0.25); hiss(o, 'bandpass', 1500, 0, 2, t, 0.04, 0.12); },
            ui: function (o, t) { tone(o, 'sine', 880, 1180, t, 0.05, 0.22); },
            click: function (o, t) { tone(o, 'triangle', 660, 990, t, 0.045, 0.2); },
            chat: function (o, t) { tone(o, 'sine', hz(81), 0, t, 0.08, 0.22); tone(o, 'sine', hz(88), 0, t + 0.07, 0.14, 0.22); },
            playerJoin: function (o, t) { run(o, 'triangle', [72, 79, 84], t, 0.07, 0.18, 0.25); },
            playerLeave: function (o, t) { run(o, 'triangle', [79, 72, 67], t, 0.08, 0.18, 0.22); },
            countBeep: function (o, t) { tone(o, 'square', hz(72), 0, t, 0.16, 0.14); },
            countGo: function (o, t) { tone(o, 'square', hz(84), 0, t, 0.45, 0.14); tone(o, 'square', hz(79), 0, t, 0.45, 0.08); }
        };

        return { ctx: ctx, music: music, sfx: sfx, muffle: muffle, room: room, gain: gain, note: note, FX: FX };
    }

    /* ------------------------------------------------------------- playing */
    var synth = null, want = '', playing = null, paused = false, vol = { music: 0.6, sfx: 0.8 }, last = {}, timer = 0;
    var arranged = {};

    function applyVolume() {
        if (!synth) return;
        var now = synth.ctx.currentTime;
        synth.music.gain.setTargetAtTime(0.4 * vol.music * (paused ? 0.6 : 1), now, 0.05);
        synth.sfx.gain.setTargetAtTime(1.2 * vol.sfx, now, 0.02);
        synth.muffle.frequency.setTargetAtTime(paused ? 700 : 18000, now, 0.08);
    }
    function change() {                // fade from what is playing to what is wanted
        var now = synth.ctx.currentTime;
        if (playing && playing.name === want) return;
        if (playing) {
            var old = playing.out;
            old.gain.setTargetAtTime(0.0001, now, 0.25);
            setTimeout(function () { old.disconnect(); }, 2000);
            playing = null;
        }
        if (!SONGS[want] || !vol.music) return;
        var out = synth.gain(0.0001, synth.music);
        out.gain.setTargetAtTime(1, now + 0.2, 0.2);
        out.connect(synth.gain(0.22, synth.room));
        playing = { name: want, out: out, bars: arranged[want] || (arranged[want] = arrange(SONGS[want])), bar: 0, at: now + 0.25 };
    }
    function pump() {                  // write the next moments of the song
        if (!synth || synth.ctx.state !== 'running') return;
        change();
        if (!playing) return;
        var song = SONGS[playing.name], step = 60 / song.bpm / 4, now = synth.ctx.currentTime;
        if (playing.at < now) playing.at = now + 0.05;            // (we were away)
        while (playing.at < now + 0.6) {
            playing.bars[playing.bar].forEach(function (ev) {
                var late = song.swing && ev.at % 4 >= 2 ? song.swing * step * 2 : 0;
                synth.note(playing.out, ev, playing.at + ev.at * step + late, ev.len * step);
            });
            playing.at += 16 * step;
            playing.bar = (playing.bar + 1) % playing.bars.length;
        }
    }
    // browsers only let sound start after a click or a key
    function wake() {
        if (!AC) return;
        if (!synth) {
            synth = Synth(new AC());
            applyVolume();
            timer = setInterval(pump, 120);
        }
        if (synth.ctx.state === 'suspended' && !document.hidden) synth.ctx.resume();
    }
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (e) { document.addEventListener(e, wake, true); });
    document.addEventListener('visibilitychange', function () {
        if (!synth) return;
        if (document.hidden) synth.ctx.suspend();
        else synth.ctx.resume();
    });

    window.PEAudio = {
        vol: vol,
        songs: Object.keys(SONGS),
        music: function (name) { want = name || ''; },
        pause: function (on) { if (paused !== !!on) { paused = !!on; applyVolume(); } },
        setVolume: function (music, sfx) {
            vol.music = Math.max(0, Math.min(1, Number(music) || 0));
            vol.sfx = Math.max(0, Math.min(1, Number(sfx) || 0));
            if (!vol.music && playing) { playing.out.disconnect(); playing = null; }
            applyVolume();
        },
        sfx: function (name, opt) {
            if (!synth || synth.ctx.state !== 'running' || !vol.sfx || !synth.FX.hasOwnProperty(name)) return;
            var now = synth.ctx.currentTime;
            if (now - (last[name] || -1) < 0.045) return;      // never a pile of the same sound
            last[name] = now;
            synth.FX[name](synth.sfx, now + 0.005, opt || {});
        },
        // for testing: draw a song or an effect into a buffer instead of the speakers
        _render: function (kind, name, seconds) {
            var ctx = new window.OfflineAudioContext(2, Math.ceil(44100 * seconds), 44100), s = Synth(ctx);
            if (kind === 'fx') {
                s.FX[name](s.sfx, 0.01, {});
            } else {
                var song = SONGS[name], step = 60 / song.bpm / 4;
                arrange(song).forEach(function (bar, b) {
                    var t = b * 16 * step;
                    if (t < seconds) bar.forEach(function (ev) { s.note(s.music, ev, t + ev.at * step, ev.len * step); });
                });
                s.music.gain.value = 0.5;
            }
            return ctx.startRendering();
        },
        _songs: SONGS,
        _effects: function () { return Object.keys(Synth(new window.OfflineAudioContext(1, 64, 44100)).FX); }
    };
}());
