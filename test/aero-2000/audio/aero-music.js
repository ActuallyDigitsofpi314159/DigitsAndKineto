/* =====================================================================
   Aero 2000 soundtrack: composing helpers + every song (AERO_SONGS)
   ---------------------------------------------------------------------
   Melodies are scale degrees with lengths in 16ths ('3:4 .:2 1:2' = the
   3rd for a quarter, an eighth rest, the 1st for an eighth), so a motif
   can sit in any key or mode. Chords are symbols ('Gm7 | C7:2 F:2').
   The helpers (mel, prog, arp, bass, drum...) are DASH Parkour's.

   THE MOTIFS (from the files Kineto sent, all 110 BPM, 4/4)
     Aero 2000 motif   E . C . E . D~        mi do mi re, the last three
                                              on off-beats: open, forward
     Aero 2000 Theme   motif + C . C D C Bb  the answer falls to the flat
                                              7th: heroic, mixolydian
     Adventure motif   E E | F E D E . E D   circles E, the same notes
     Origma motif      A F# A F#             a siren a minor 3rd apart
     King of Aura      Bb B B G              creeps up a half step, then
                                              drops: between minor/major
     Origma Theme      (motif) + B Bb A Bb   a chromatic coil

   HOW THEY CONNECT (the backbone of the soundtrack)
     - The Aero motif in F# minor begins A F# A: the Origma motif is the
       hero's opening stuck in a loop. In the boss fight the hero's motif,
       turned minor, shares Origma's notes.
     - King of Aura is the hero's "mi mi do" with the mi bent (Bb-B over G):
       he soaked up the aura and stole the motif. At the climax the Aero
       Theme takes it back, whole.
     - The Theme ends on Bb, and the Aura motif starts on Bb. The King's
       key, G, is the chord that leads home to C, the hero's key: the
       Mega Nova moment resolves his G into the Theme in C major.
   ===================================================================== */
(function () {
  'use strict';
  var SONGS = window.AERO_SONGS = window.AERO_SONGS || {};
  var WARN = window.AERO_MUSIC_WARNINGS = [];
  var where = '';
  function warn(msg) { WARN.push(where + ': ' + msg); }

  /* ------------------------------------------------------------ pitch */
  var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function nm(s) {
    var m = /^([A-G])([#b]*)(-?\d)$/.exec(s);
    if (!m) { warn('bad note ' + s); return 60; }
    var acc = 0;
    for (var i = 0; i < m[2].length; i++) acc += m[2][i] === '#' ? 1 : -1;
    return 12 * (parseInt(m[3], 10) + 1) + NOTE[m[1]] + acc;
  }
  var MODES = {
    major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], hminor: [0, 2, 3, 5, 7, 8, 11],
    dorian: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11]
  };
  function K(tonic, mode) { return { t: typeof tonic === 'string' ? nm(tonic) : tonic, mode: MODES[mode || 'major'], name: mode || 'major' }; }
  function parseDeg(tok) {
    var m = /^([#b]?)(\d+)(['+,]*)$/.exec(tok);
    if (!m) return null;
    var marks = 0;
    for (var i = 0; i < m[3].length; i++) marks += m[3][i] === ',' ? -1 : 1;
    return { acc: m[1] === '#' ? 1 : m[1] === 'b' ? -1 : 0, d: parseInt(m[2], 10), marks: marks };
  }
  function pitch(k, tok) {
    if (/^[A-G]/.test(tok)) return nm(tok);
    var p = parseDeg(tok);
    if (!p || !k) { warn('bad degree ' + tok); return 60; }
    var idx = (p.d - 1) % 7, o = Math.floor((p.d - 1) / 7);
    return k.t + k.mode[idx] + 12 * o + p.acc + 12 * p.marks;
  }

  /* ------------------------------------------------------------ melodies */
  // tokens: degree[:len][!|?]  ("." rest, [a,b] = notes together, ! accent, ? soft)
  function mel(k, str, o) {
    o = o || {};
    var at = o.at || 0, d0 = o.d || 2, v0 = o.v === undefined ? 0.8 : o.v;
    var sh = (o.oct || 0) * 12 + (o.tr || 0), st = o.st || 1;
    var evs = [], pos = at;
    var toks = str.trim().split(/\s+/);
    for (var i = 0; i < toks.length; i++) {
      var tok = toks[i];
      if (tok === '|') { if ((pos - at) % 16) warn('bar length off at token ' + i + ' (' + (pos - at) + ') in "' + str.slice(0, 50) + '..."'); continue; }
      var mm = /^(.*?)(?::(\d+(?:\.\d+)?))?([!?]*)$/.exec(tok);
      var p = mm[1], dur = mm[2] ? parseFloat(mm[2]) : d0, ac = mm[3] || '';
      var vel = v0 * (ac.indexOf('!') >= 0 ? 1.25 : 1) * (ac.indexOf('?') >= 0 ? 0.55 : 1);
      if (p === '.' || p === 'r') { pos += dur; continue; }
      var ps = p.charAt(0) === '[' ? p.slice(1, -1).split(',') : [p];
      for (var j = 0; j < ps.length; j++) evs.push([pos, dur * st, pitch(k, ps[j]) + sh, vel]);
      pos += dur;
    }
    evs.len = pos - at;
    return evs;
  }
  function bars() { return Array.prototype.slice.call(arguments).join(' | '); }

  /* ------------------------------------------------------------ chords */
  var QUAL = {
    '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], dim: [0, 3, 6],
    dim7: [0, 3, 6, 9], aug: [0, 4, 8], sus2: [0, 2, 7], sus4: [0, 5, 7], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14],
    '9': [0, 4, 7, 10, 14], m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14], '6': [0, 4, 7, 9], m6: [0, 3, 7, 9],
    m7b5: [0, 3, 6, 10], '7sus4': [0, 5, 7, 10], '5': [0, 7], mmaj7: [0, 3, 7, 11], '7b9': [0, 4, 7, 10, 13]
  };
  function pc(s) { return (NOTE[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12; }
  function chord(sym) {
    var m = /^([A-G][#b]?)([a-z0-9#]*)(?:\/([A-G][#b]?))?$/.exec(sym);
    if (!m || QUAL[m[2]] === undefined) { warn('bad chord ' + sym); return { root: 0, bass: 0, ivs: [0, 4, 7], pcs: [0, 4, 7], sym: sym }; }
    var root = pc(m[1]), ivs = QUAL[m[2]];
    return { root: root, bass: m[3] ? pc(m[3]) : root, ivs: ivs, pcs: ivs.map(function (i) { return (root + i) % 12; }), sym: sym };
  }
  function prog(str) {
    var out = [], pos = 0;
    var toks = str.trim().split(/\s+/);
    for (var i = 0; i < toks.length; i++) {
      var tok = toks[i];
      if (tok === '|') { if (pos % 16) warn('progression bar off: ' + str.slice(0, 50)); continue; }
      var mm = /^([^:]+)(?::(\d+(?:\.\d+)?))?$/.exec(tok);
      var c = chord(mm[1]);
      c.at = pos; c.len = Math.round((mm[2] ? parseFloat(mm[2]) : 4) * 4);
      out.push(c); pos += c.len;
    }
    out.len = pos;
    return out;
  }
  function chordAt(P, step) {
    var s = ((step % P.len) + P.len) % P.len;
    for (var i = 0; i < P.length; i++) if (s >= P[i].at && s < P[i].at + P[i].len) return P[i];
    return P[P.length - 1];
  }
  function nextChord(P, step) { var c = chordAt(P, step), i = P.indexOf(c); return P[(i + 1) % P.length]; }
  function voicing(c, lo, hi, n, prev) {
    var cands = [];
    for (var s = lo; s < lo + 12; s++) {
      if (c.pcs.indexOf(s % 12) < 0) continue;
      var v = [s], x = s;
      while (v.length < n) { x++; var g = 0; while (c.pcs.indexOf(x % 12) < 0 && g++ < 24) x++; v.push(x); }
      if (v[v.length - 1] <= hi + 2) cands.push(v);
    }
    if (!cands.length) { var b = lo; while (c.pcs.indexOf(b % 12) < 0) b++; cands.push([b]); }
    var best = cands[0], bs = 1e9, mid = (lo + hi) / 2;
    cands.forEach(function (v) {
      var sc = 0;
      if (prev && prev.length === v.length) for (var i = 0; i < v.length; i++) sc += Math.abs(v[i] - prev[i]);
      else sc = Math.abs((v[0] + v[v.length - 1]) / 2 - mid) * 2;
      if (v[v.length - 1] > hi) sc += 6;
      if (sc < bs) { bs = sc; best = v; }
    });
    return best;
  }
  function voiceAll(P, o) { var prev = null; return P.map(function (c) { prev = voicing(c, o.lo || 55, o.hi || 74, o.n || 3, prev); return prev; }); }
  // sustained chords: one note per voice
  function pad(P, o) {
    o = o || {};
    var V = voiceAll(P, o), evs = [];
    P.forEach(function (c, i) { V[i].forEach(function (m) { evs.push([c.at, c.len - (o.cut || 0), m, o.v || 0.7]); }); });
    evs.len = P.len;
    return evs;
  }
  // arpeggio: tokens are voicing indexes (0 = lowest, 3' = an octave up), "." rest; unit o.u steps
  function arp(P, pat, o) {
    o = o || {};
    var V = voiceAll(P, o), toks = pat.trim().split(/\s+/), u = o.u || 2, evs = [];
    for (var pos = 0, i = 0; pos < P.len; pos += u, i++) {
      var tk = toks[i % toks.length];
      if (tk === '.') continue;
      var c = chordAt(P, pos), v = V[P.indexOf(c)];
      var up = 0; while (tk.slice(-1) === "'") { up += 12; tk = tk.slice(0, -1); }
      var k = parseInt(tk, 10);
      evs.push([pos, u * (o.hold || 1), v[k % v.length] + 12 * Math.floor(k / v.length) + up, (o.v || 0.7) * (i % (o.accEvery || 1e9) === 0 ? 1.15 : 1)]);
    }
    evs.len = P.len;
    return evs;
  }
  // the chip chord trick: one note that flickers through the chord's notes every few frames
  // (x hit, X accent, - hold, . rest; unit o.u steps)
  function flick(P, rhythm, o) {
    o = o || {};
    var V = voiceAll(P, o), toks = rhythm.replace(/[\s|]+/g, '').split(''), u = o.u || 1, evs = [], cur = null;
    for (var pos = 0, i = 0; pos < P.len; pos += u, i++) {
      var tk = toks[i % toks.length];
      if (tk === '-') { if (cur) cur[1] += u; continue; }
      cur = null;
      if (tk === '.') continue;
      var c = chordAt(P, pos), v = V[P.indexOf(c)];
      cur = [pos, u, v[0], (o.v || 0.7) * (tk === 'X' ? 1.2 : 1), v.map(function (m) { return m - v[0]; })];
      evs.push(cur);
    }
    evs.len = P.len;
    return evs;
  }
  function bassPitch(c, lo) { var b = c.bass; var m = lo; while (m % 12 !== b) m++; return m; }
  // bass: per-unit tokens R root(bass) 5 fifth 8 octave 3 third 7 seventh L low root,
  // a/A chromatic approach from below/above to the next chord, - hold, . rest
  function bass(P, pat, o) {
    o = o || {};
    var lo = o.lo || 36, u = o.u || 1, toks = pat.replace(/\|/g, '').replace(/\s+/g, '').split(''), evs = [];
    var last = null;
    for (var pos = 0, i = 0; pos < P.len; pos += u, i++) {
      var tk = toks[i % toks.length];
      if (tk === '-') { if (last) last[1] += u; continue; }
      last = null;
      if (tk === '.') continue;
      var c = chordAt(P, pos), r = bassPitch(c, lo), m;
      var third = c.ivs.indexOf(3) >= 0 ? 3 : c.ivs.indexOf(2) >= 0 ? 2 : c.ivs.indexOf(5) >= 0 ? 5 : 4;
      var sev = c.ivs.indexOf(10) >= 0 ? 10 : c.ivs.indexOf(11) >= 0 ? 11 : 10;
      var fifth = c.ivs.indexOf(6) >= 0 ? 6 : c.ivs.indexOf(8) >= 0 ? 8 : 7;
      var root = r - ((c.bass - c.root + 12) % 12);
      if (root < lo) root += 12;
      switch (tk) {
        case 'R': m = r; break;
        case '5': m = root + fifth; break;
        case '8': m = r + 12; break;
        case '3': m = root + third; break;
        case '7': m = root + sev; break;
        case 'L': m = r - 12; break;
        case 'a': m = bassPitch(nextChord(P, pos), lo) - 1; break;
        case 'A': m = bassPitch(nextChord(P, pos), lo) + 1; break;
        default: continue;
      }
      last = [pos, u, m, (o.v || 0.8) * (tk === 'R' && pos % 16 === 0 ? 1.1 : 1)];
      evs.push(last);
    }
    evs.len = P.len;
    return evs;
  }
  // drums: x hit, X accent, o ghost, . rest (unit o.u steps); o.m = pitch for toms
  function drum(pat, o) {
    o = o || {};
    var toks = pat.replace(/[\s|]+/g, '').split(''), u = o.u || 1, evs = [];
    for (var i = 0, h = 0; i < toks.length; i++) {
      var tk = toks[i];
      if (tk === '.') continue;
      var v = (o.v || 0.8) * (tk === 'X' ? 1.25 : tk === 'o' ? 0.4 : 1);
      var m = o.m || 0;
      if (o.ms) m = o.ms[h % o.ms.length];
      h++;
      evs.push([i * u, u, m, v]);
    }
    evs.len = toks.length * u;
    return evs;
  }
  function rep(evs, times) {
    var out = [], L = evs.len;
    for (var t = 0; t < times; t++) evs.forEach(function (e) { var c = e.slice(); c[0] = e[0] + t * L; out.push(c); });
    out.len = L * times;
    return out;
  }
  function cat() {
    var out = [], pos = 0;
    for (var i = 0; i < arguments.length; i++) {
      var evs = arguments[i];
      evs.forEach(function (e) { var c = e.slice(); c[0] = e[0] + pos; out.push(c); });
      pos += evs.len;
    }
    out.len = pos;
    return out;
  }
  function rest(steps) { var e = []; e.len = steps; return e; }
  function tr(evs, semis) { var out = evs.map(function (e) { var c = e.slice(); c[2] = e[2] + semis; return c; }); out.len = evs.len; return out; }
  function vel(evs, f) { var out = evs.map(function (e) { var c = e.slice(); c[3] = e[3] * f; return c; }); out.len = evs.len; return out; }
  function crescendo(evs, from, to) {
    var L = evs.len || 1;
    var out = evs.map(function (e) { var c = e.slice(); c[3] = e[3] * (from + (to - from) * e[0] / L); return c; }); out.len = evs.len; return out;
  }
  // give chosen notes their own options (a pitch dive on one note: a gravity well)
  function opt(evs, test, o) {
    var out = evs.map(function (e, i) { var c = e.slice(); if (test(e, i)) { c[4] = c[4] || null; c[5] = o; } return c; }); out.len = evs.len; return out;
  }

  /* ------------------------------------------------------------ songs */
  // part(inst, events, options): vol, pan, duty, env, vib, echo {d, v, n}, layer, name
  function part(inst, evs, o) { o = o || {}; o.inst = inst; o.events = evs; return o; }
  function section(barsN, parts, o) { o = o || {}; o.bars = barsN; o.parts = parts.filter(Boolean); return o; }
  function song(name, def) {
    where = name;
    def.spb = def.spb || 4; def.bpb = def.bpb || 4;
    var barSteps = def.spb * def.bpb, n = 0;
    for (var sn in def.sections) {
      var s = def.sections[sn];
      s.len = Math.round(s.bars * barSteps);
      s.name = sn;
      s.parts.forEach(function (p, i) {
        var L = p.events.len || s.len;
        p.len = L < s.len && s.len % L === 0 ? L : s.len;
        if (L > s.len) warn('part ' + (p.name || p.inst) + ' in ' + sn + ' is longer than the section (' + L + ' > ' + s.len + ')');
        if (L < s.len && s.len % L !== 0) warn('part ' + (p.name || p.inst) + ' in ' + sn + ' (' + L + ') does not fit the section (' + s.len + ')');
        p.key = p.inst + ':' + (p.layer || 'base') + ':' + (p.name || i) + ':' + sn;
        p.byStep = [];
        p.events.forEach(function (e) {
          var st = Math.round(e[0]);
          if (st >= p.len) return;
          (p.byStep[st] = p.byStep[st] || []).push(e);
        });
        n += p.events.length;
      });
      if (s.next && typeof s.next === 'string' && !def.sections[s.next]) warn('section ' + sn + ' goes to a missing section ' + s.next);
    }
    if (!def.sections[def.start]) warn('missing start section ' + def.start);
    def.noteCount = n;
    def.name = name;
    SONGS[name] = def;
    return def;
  }

  /* ================================================================
     THE MOTIFS as scale degrees
     ================================================================ */
  // Aero 2000 motif, exactly as in Aero2kmotif: E(1/4) . C . E . D(1/4), 18 steps (D rings past the bar)
  var AERO = '3:4 .:2 1:2 .:2 3:2 .:2 2:4';
  // the Theme's answer (Aero2kmotifext): . C(dotted 8th) . C D C Bb, from step 18 to 36
  var THEME_TAIL = '.:4 1:3 .:3 1:2 2:2 1:2 b7,:2';
  // Adventure motif: E(1/2) E(1/2) | F E D E . E D, 30 steps
  var ADV = '3:8 3:8 4:2 3:2 2:2 3:2 .:2 3:2 2:2';
  var ADV_UP = '4:8 4:8 5:2 4:2 3:2 4:2 .:2 4:2 3:2'; // the same a step higher (sequence)
  // Origma motif A F# A F# (in F# minor: 3 1 3 1); Origma Theme's coil B Bb(A#) A Bb(A#)
  var ORIGMA = '3:4 1:4 3:4 1:4', ORIGMA_COIL = '4:4 #3:4 3:4 #3:4';
  // King of Aura Bb B B G and the coil B Bb A Bb (in G: b3 3 3 1 | 3 b3 2 b3)
  var AURA = 'b3:4 3:4 3:4 1:4', AURA_COIL = '3:4 b3:4 2:4 b3:4';
  window.AERO_MOTIFS = { AERO: AERO, THEME: AERO + ' ' + THEME_TAIL, ADV: ADV, ORIGMA: ORIGMA, ORIGMA_COIL: ORIGMA_COIL, AURA: AURA, AURA_COIL: AURA_COIL };

  // the Theme as the Title plays it: 8 bars in C (statement, then the answer that climbs home)
  var THEME_A4 = bars(
    AERO + ' .:4 1:3 .:3 1:2 2:2 1:2 b7,:14',   // bars 1-3: the Theme, landing on Bb and holding it
    '.:8 5,:2 6,:2 7,:2 2:2'                      // bar 4: a pickup back up (G A B D)
  );
  var THEME_B4 = bars(
    AERO + ' .:4 1:3 .:1 2:2 3:2 5:2',            // bars 5-6: the motif, then C D E G
    "1':8 7:4 5:4",                               // bar 7: up to the high C
    "1':12 .:4"                                   // bar 8: home
  );
  var THEME8 = THEME_A4 + ' | ' + THEME_B4;
  // a harmony line under it (2nd pulse): thirds and fourths below, brass-section style
  var LOW_A4 = bars('1:4 .:2 5,:2 .:2 1:2 .:2 7,:4 .:4 5,:3 .:3 5,:2 7,:2 5,:2 4,:14', '.:8 3,:2 4,:2 5,:2 7,:2');
  var LOW_B4 = bars('1:4 .:2 5,:2 .:2 1:2 .:2 7,:4 .:4 5,:3 .:1 7,:2 5,:2 7,:2', '5:8 5:4 2:4', '3:12 .:4');
  var THEME8_LOW = LOW_A4 + ' | ' + LOW_B4;
  // a walking triangle bass under it (quarter notes; the line steps down C B Bb, then F G home)
  var THEME8_WALK = bars('1,,:4 3,,:4 5,,:4 1,:4', '7,,:4 2,:4 7,,:4 5,,:4', 'b7,,:4 4,:4 2,:4 b7,,:4', '4,,:4 6,,:4 5,,:4 7,,:4',
    '1,:4 5,,:4 3,,:4 5,,:4', '7,,:4 2,:4 7,,:4 5,,:4', '4,,:4 6,,:4 5,,:4 7,,:4', '1,:4 5,,:4 1,,:8');
  var THEME8_CHORDS = 'C | G/B | Bb | F:2 G:2 | C | G/B | F:2 G:2 | C';

  var H = window.AERO_MUSIC_HELPERS = { nm: nm, K: K, mel: mel, bars: bars, prog: prog, pad: pad, arp: arp, flick: flick, bass: bass, drum: drum, rep: rep, cat: cat, rest: rest, tr: tr, vel: vel, crescendo: crescendo, opt: opt, part: part, section: section, song: song };

  /* ================================================================
     1. TITLE: C major, 110 BPM (the motifs' own tempo). A grand entrance:
        the full Aero 2000 Theme, then a brief Adventure motif, then the
        Theme again, higher and fuller. The Theme's Bb lands on a Bb chord
        and comes home through F and G: the heroic mixolydian cadence.
     ================================================================ */
  (function () {
    var k = K('C4');
    var PI = prog('C | C | Ab:2 Bb:2 | G');
    var PA = prog(THEME8_CHORDS);
    var PB = prog('Am | Am | Bb | Bb | Fmaj7 | Fmaj7 | Dm7 | G7');

    // intro: the motif's opening (E C) called out like a fanfare, rising: E C, G E, C' G C' D'
    var intro = section(4, [
      part('sq', mel(k, bars('3:4 .:2 1:2 .:8', '5:4 .:2 3:2 .:8', "1':4 .:2 b6:2 .:2 1':2 .:2 2':2", "2':16")), { duty: 0.25, vib: 12, pan: -0.15, name: 'lead' }),
      // the second pulse answers each call half a bar later, then both play the fanfare together
      part('sq', mel(k, bars('.:8 1:4 .:2 6,:2', '.:8 3:4 .:2 1:2', 'b6:4 .:2 b3:2 .:2 4:2 .:2 4:2', '7:16'), { v: 0.6 }), { duty: 0.5, pan: 0.15, name: 'harm' }),
      part('tri', mel(k, bars('1,,:16', '1,,:16', 'b6,,:8 b7,,:8', '5,,:4 5,,:4 5,,:4 5,,:4')), { name: 'bass' }),
      part('kick', drum(bars('x...............', 'x...............', 'x.......x.......', 'x...x...x...x...')), { vol: 0.8 }),
      part('snare', cat(rest(32), crescendo(drum('oooooooooooooooooooooooooooxxxxx'), 0.4, 1.2)), { vol: 0.6 })
    ], { next: 'A' });

    function themeSection(o) {
      return section(8, [
        part('sq', mel(k, THEME8, { oct: o.oct || 0 }), { duty: 0.25, vib: 14, pan: -0.12, name: 'lead' }),
        o.harm ? part('sq', mel(k, THEME8_LOW, { oct: o.oct || 0, v: 0.55 }), { duty: 0.5, pan: 0.18, name: 'harm' }) : null,
        // the expansion saw doubles the tune an octave below (the Title's second pass only)
        o.saw ? part('saw', mel(k, THEME8, { oct: (o.oct || 0) - 1, v: 0.55 }), { vib: 10, name: 'saw' }) : null,
        part('tri', mel(k, THEME8_WALK), { name: 'bass' }),
        o.arps ? part('sq', flick(PA, 'x.xxx.xxx.xxx.xx', { lo: 67, hi: 84, n: 3, v: 0.55 }), { duty: 0.125, env: 'stac', arpRate: 2, vol: 0.4, pan: 0.25, name: 'arps' }) : null,
        part('kick', rep(drum(o.full ? 'x.....x...x.....' : 'x.........x.....'), 8), { vol: 0.85 }),
        part('snare', cat(rep(drum('........x.......'), 3), drum('........x...x.xx'), rep(drum('........x.......'), 3), drum('....x...x.xxxxxx')), { vol: 0.65 }),
        part('hat', rep(drum('x.x.x.x.x.x.x.x.'), 8), { vol: 0.5 }),
        part('crash', drum('x' + new Array(128).join('.')), { vol: 0.55 }),
        part('tom', cat(rest(48), drum('............x.xx', { ms: [52, 48, 45] }), rest(48), drum('........x.x.x.x.', { ms: [55, 52, 48, 45] })), { vol: 0.7 })
      ], { next: o.next });
    }
    // B: the Adventure motif, light and hopeful (thin pulse), promising the journey;
    // its last two bars are the Aero motif on the 5th, leading back to the Theme
    var advLead = bars(ADV + ' .:2', ADV_UP + ' .:2', ADV + ' .:2', '5:4 .:2 3:2 .:2 5:2 .:2 4:4 .:4 7,:2 1:2 2:2 .:4');
    var B = section(8, [
      part('sq', mel(k, advLead), { duty: 0.125, vib: 10, echo: { d: 3, v: 0.35, n: 1 }, pan: -0.1, name: 'lead' }),
      part('sq', arp(PB, '0 1 2 1', { lo: 57, hi: 72, n: 3, u: 2, v: 0.5 }), { duty: 0.5, env: 'stac', vol: 0.45, pan: 0.2, name: 'arps' }),
      part('tri', bass(PB, 'R...5...R.....5.', { lo: 40 }), { name: 'bass' }),
      part('kick', rep(drum('x.......x.......'), 8), { vol: 0.7 }),
      part('snare', cat(rep(drum('............x...'), 7), drum('........x.x.xxxx')), { vol: 0.45 }),
      part('hat', rep(drum('x.x.x.x.x.x.x.x.'), 8), { vol: 0.45 })
    ], { next: 'A2' });

    song('title', {
      bpm: 110, start: 'intro', gain: 0.78,
      sections: { intro: intro, A: themeSection({ next: 'B' }), B: B, A2: themeSection({ oct: 1, harm: true, saw: true, arps: true, full: true, next: 'B' }) }
    });
  })();

  /* ================================================================
     1b. BRIEFING (the intro cutscene): the Title, quiet. The same chords,
         the Theme on the triangle (soft, like a flute), no drums, so the
         dialogue reads.
     1c. HOMECOMING (the ending): the Title slower and warmer. When the screen
         goes black before the score, the Adventure motif plays one last
         time and the song ends on a full C major chord.
     ================================================================ */
  (function () {
    var k = K('C4');
    var PA = prog(THEME8_CHORDS), PB = prog('Am | Am | Bb | Bb | Fmaj7 | Fmaj7 | Dm7 | G7');
    var advSoft = bars(ADV + ' .:2', ADV_UP + ' .:2', ADV + ' .:2', '5:4 .:2 3:2 .:2 5:2 .:2 4:4 .:4 7,:2 1:2 2:2 .:4');
    function quiet(P, lead, o) {
      return section(8, [
        part('tri', mel(k, lead, { v: 0.85 }), { env: 'soft', vib: 8, name: 'lead' }),
        part('sq', pad(P, { lo: 55, hi: 67, n: 2, v: 0.5 }), { duty: 0.5, env: 'soft', vol: 0.3, pan: 0.2, name: 'pad' }),
        part('sq', arp(P, '0 1 2 1', { lo: 67, hi: 79, n: 3, u: 4, v: 0.4 }), { duty: 0.125, env: 'bell', echo: { d: 3, v: 0.4, n: 1 }, vol: 0.32, pan: -0.25, name: 'chime' }),
        part('sq', bass(P, 'R-------5-------', { lo: 36 }), { duty: 0.5, env: 'soft', vol: 0.45, name: 'bass' })
      ], o);
    }
    song('briefing', {
      bpm: 92, start: 'A', gain: 0.8, fadeIn: 1.2,
      sections: { A: quiet(PA, THEME8, { next: 'B' }), B: quiet(PB, advSoft, { next: 'A' }) }
    });

    function warm(P, lead, low, bassLine, o) {
      return section(8, [
        part('sq', mel(k, lead), { duty: 0.25, env: 'soft', vib: 12, pan: -0.1, name: 'lead' }),
        low ? part('sq', mel(k, low, { v: 0.5 }), { duty: 0.5, env: 'soft', pan: 0.18, name: 'harm' }) : part('sq', arp(P, '0 1 2 1', { lo: 57, hi: 72, n: 3, u: 2, v: 0.45 }), { duty: 0.5, env: 'stac', vol: 0.4, pan: 0.18, name: 'arps' }),
        part('tri', bassLine, { vol: 0.85, name: 'bass' }),
        part('kick', rep(drum('x.......x.......'), 8), { vol: 0.6 }),
        part('snare', rep(drum('........o.......'), 8), { vol: 0.5 }),
        part('hat', rep(drum('x.x.x.x.x.x.x.x.'), 8), { vol: 0.35 })
      ], o);
    }
    // the last line: the Adventure motif, its last note turned into a leading tone, then home
    var PE = prog('C | Dm7:2 G7:2 | C | C');
    var end = section(4, [
      part('sq', mel(k, bars('3:8 3:8', "4:2 3:2 2:2 3:2 .:2 3:2 2:2 7,:2", '1:16', '1:16')), { duty: 0.25, env: { a: 2, d: 12, s: 0.7, r: 30 }, vib: 12, name: 'lead' }),
      part('sq', mel(k, bars('1:8 1:8', '2:2 1:2 7,:2 1:2 .:2 1:2 7,:2 5,:2', '5,:16', '5,:16'), { v: 0.5 }), { duty: 0.5, env: { a: 2, d: 12, s: 0.7, r: 30 }, pan: 0.18, name: 'harm' }),
      part('sq', cat(rest(32), flick(prog('C | C'), 'x.xxx.xxx.xxx.xx', { lo: 67, hi: 84, n: 3, v: 0.5 })), { duty: 0.125, env: 'stac', vol: 0.32, pan: -0.2, name: 'arps' }),
      part('sq', cat(rest(32), mel(k, '[3,5]:32', { oct: -1, v: 0.45 })), { duty: 0.5, env: { a: 4, d: 20, s: 0.6, r: 40 }, vol: 0.5, pan: 0.15, name: 'chord' }),
      part('tri', mel(k, bars('1,,:16', '2,,:8 5,,:8', '1,,:16', '1,,:16')), { vol: 0.85, name: 'bass' }),
      part('crash', cat(rest(32), drum('x' + new Array(32).join('.'))), { vol: 0.5 }),
      part('kick', cat(rest(32), drum('x' + new Array(32).join('.'))), { vol: 0.7 })
    ], { next: null });
    song('finale', {
      bpm: 100, start: 'A', gain: 0.78, fadeIn: 0.8,
      sections: {
        A: warm(PA, THEME8, THEME8_LOW, mel(k, THEME8_WALK), { next: 'B' }),
        B: warm(PB, advSoft, null, bass(PB, 'R---5---R---5---', { lo: 36 }), { next: 'A' }),
        end: end
      },
      // fin.stage 'black' (the fade before the score) or later: the last line
      react: function (st, old, P) {
        if ((st.fin === 'black' || st.fin === 'score') && P.secName !== 'end' && !(P.pending && P.pending.name === 'end')) P.go('end', 'beat', 0.5);
      }
    });
  })();

  /* ================================================================
     2. APPLAC GALAXY: F major, 140. Solid and dependable: the Adventure
        motif exactly as written, over a steady bass and a straight beat.
        Each section hands the tune to a different chip "planet": a wide
        50% pulse (a gas giant), a thin 12.5% pulse (a small rocky world),
        the triangle with an echo (an ice planet) under ringing chord
        flickers (a ringed planet). The Aero motif answers every phrase.
     ================================================================ */
  (function () {
    var k = K('F4');
    var PA = prog('F | Gm7 | Bb | C7 | F | Bb | Gm7 | C7');
    var leadA = bars(ADV + ' .:2', ADV_UP + ' .:2', ADV + ' .:2', AERO + ' .:6 5,:2 6,:2 7,:2 .:2');
    var drums = function (n, fillLast) {
      return [
        part('kick', rep(drum('x.......x.x.....'), n), { vol: 0.85 }),
        part('snare', fillLast ? cat(rep(drum('....x.......x...'), n - 1), drum('....x.......x.xx')) : rep(drum('....x.......x...'), n), { vol: 0.65 }),
        part('hat', rep(drum('x.x.x.x.x.x.x.x.'), n), { vol: 0.5 })
      ];
    };
    var intro = section(2, [
      part('tri', bass(prog('F | C7'), 'R.R.8.R.R.R.8.5.', { lo: 41 }), { name: 'bass' }),
      part('sq', flick(prog('F | C7'), 'x.x.x.x.x.x.x.xx', { lo: 65, hi: 79, n: 3, v: 0.55 }), { duty: 0.25, env: 'stac', vol: 0.45, pan: 0.2, name: 'arps' })
    ].concat(drums(2, true)), { next: 'A' });
    // A: the gas giant (wide 50% pulse) sings the tune
    var A = section(8, [
      part('sq', mel(k, leadA), { duty: 0.5, vib: 10, pan: -0.12, name: 'lead' }),
      part('sq', arp(PA, '0 1 2 1', { lo: 57, hi: 72, n: 3, u: 2, v: 0.55 }), { duty: 0.25, env: 'stac', vol: 0.42, pan: 0.22, name: 'arps' }),
      part('tri', bass(PA, 'R.R.8.R.R.R.8.5.', { lo: 41 }), { name: 'bass' })
    ].concat(drums(8, true)), { next: 'A2' });
    // A2: the small rocky world (thin, dry pulse) takes the tune; a counter-melody moves under it
    var counter = bars('5,:8 6,:8', '4,:8 2,:8', '4,:8 6,:8', '5,:8 4,:8', '3,:8 5,:8', '4,:8 2,:8', '2,:8 4,:8', '5,:8 3,:4 2,:4');
    var A2 = section(8, [
      part('sq', mel(k, leadA), { duty: 0.125, vib: 8, pan: -0.15, name: 'lead' }),
      part('sq', mel(k, counter, { v: 0.6 }), { duty: 0.25, env: 'pluck', pan: 0.2, name: 'counter' }),
      part('tri', bass(PA, 'R...3...5...a...', { lo: 41 }), { name: 'bass' })
    ].concat([
      part('kick', rep(drum('x.......x.x.....'), 8), { vol: 0.85 }),
      part('snare', cat(rep(drum('....x.......x...'), 7), drum('....x...x.x.xxxx')), { vol: 0.65 }),
      part('hat', rep(drum('xoxoxoxoxoxoxoxo'), 8), { vol: 0.5 })
    ]), { next: 'B' });
    // B: the Aero motif as call and response (the gas giant calls, a thin echoing pulse answers a 5th up)
    var PB = prog('Dm | C | F | Bb | Dm | C | Gm7 | C7');
    var call = bars(AERO + ' .:14', '.:16 | .:16', "1':4 .:2 6:2 .:2 1':2 .:2 7:4 .:14", '6:2 5:2 4:2 3:2 2:4 1:4 | 2:4 3:4 5:4 .:4');
    var resp = bars('.:16 | .:16', '5:4 .:2 3:2 .:2 5:2 .:2 4:4 .:14', '.:16 | .:16', '4:2 3:2 2:2 1:2 7,:4 6,:4 | 7,:4 1:4 3:4 .:4');
    var B = section(8, [
      part('sq', mel(k, call), { duty: 0.5, vib: 10, pan: -0.15, name: 'lead' }),
      part('sq', mel(k, resp, { v: 0.75 }), { duty: 0.125, vib: 10, echo: { d: 3, v: 0.35, n: 1 }, pan: 0.2, name: 'answer' }),
      part('tri', bass(PB, 'R.R.R.R.R.R.R.8.', { lo: 41 }), { name: 'bass' }),
      part('kick', rep(drum('x...x...x...x...'), 8), { vol: 0.8 }),
      part('snare', cat(rep(drum('....x.......x...'), 7), drum('....x.x.x.xxxxxx')), { vol: 0.65 }),
      part('hat', rep(drum('xoxoxoxoxoxoxoxo'), 8), { vol: 0.55 })
    ], { next: 'C' });
    // C: the ice planet (the triangle with an echo) carries the tune under the ringed planet's
    // flickering chords; then the gas giant returns with the rocky world an octave below
    var PC1 = prog('Dm | Bb | F | C'), PC2 = prog('Dm | Bb | Gm7 | C7'), PC = prog('Dm | Bb | F | C | Dm | Bb | Gm7 | C7');
    var C = section(8, [
      part('tri', cat(mel(k, bars(ADV + ' .:2', ADV + ' .:2'), { oct: -1 }), rest(64)), { echo: { d: 3, v: 0.5, n: 2 }, name: 'ice' }),
      part('tri', cat(rest(64), bass(PC2, 'R...R...R.5.R...', { lo: 41 })), { name: 'bass' }),
      part('sq', flick(PC, 'x..x..x.x..x..x.', { lo: 69, hi: 84, n: 3, v: 0.6 }), { duty: 0.125, env: 'bell', arpRate: 2, vol: 0.4, pan: 0.25, name: 'rings' }),
      part('sq', cat(rest(64), mel(k, bars(ADV + ' .:2', ADV_UP + ' .:2'))), { duty: 0.5, vib: 10, pan: -0.12, name: 'lead' }),
      part('sq', cat(rest(64), mel(k, bars(ADV + ' .:2', ADV_UP + ' .:2'), { oct: -1, v: 0.5 })), { duty: 0.125, pan: 0.15, name: 'double' }),
      part('kick', rep(drum('x.......x.......'), 8), { vol: 0.75 }),
      part('snare', cat(rep(drum('............x...'), 7), drum('....x...x.x.x.xx')), { vol: 0.55 }),
      part('hat', rep(drum('x.x.x.x.x.x.x.x.'), 8), { vol: 0.45 })
    ], { next: 'A' });
    song('applac', { bpm: 140, start: 'intro', gain: 0.9, sections: { intro: intro, A: A, A2: A2, B: B, C: C } });
  })();

  /* ================================================================
     3. XENO NEBULA: G major / E minor, 150. A step up from Applac (a
        whole step higher). Stars: tiny pulse chimes with echoes twinkle
        the Aero motif (B G B A) all through the A sections. The Adventure
        motif returns syncopated and extended, over moving chords. In B the
        band thins to bass and chimes, the Aero motif turns to E minor and
        then to a borrowed Bb / F "nebula" colour (the minor motif that
        Daquo Quasar will grow from), and a noise swell builds back.
     ================================================================ */
  (function () {
    var k = K('G4');
    var PA = prog('G | Em7 | Cmaj7 | D | G | Em7 | Am7 | D7');
    var ADVX1 = '3:3 3:3 5:2 4:2 3:2 2:2 3:2 .:2 3:2 2:2 1:2 2:4 .:4';  // B B D C B A B . B A G A
    var ADVX2 = '3:3 3:3 5:2 4:2 3:2 2:2 3:2 .:2 5:2 4:2 3:2 1:4 .:4';  // ... D C B G
    var leadA = bars(ADVX1, ADVX2, ADVX1, AERO + ' .:14');
    var twinkle = function (k2, cell, nBars) { return rep(mel(k2, cell, { oct: 1, v: 0.6 }), nBars * 2); };
    var STAR = '3:1 .:1 1:1 .:1 3:1 .:1 2:1 .:1';          // B G B A, the Aero motif as stars
    var STAR_MIN = 'b3:1 .:1 1:1 .:1 b3:1 .:1 2:1 .:1';    // Bb G Bb A, its minor shadow
    var chimes = function (cells) { // one cell per bar
      return cat.apply(null, cells.map(function (c) { return twinkle(k, c, 1); }));
    };
    var starPart = function (ev, o) { return part('sq', ev, Object.assign({ duty: 0.125, env: 'ping', echo: { d: 3, v: 0.45, n: 2 }, vol: 0.45, pan: 0.3, name: 'stars' }, o || {})); };
    var counter = bars('5,:8 6,:8', '5,:8 4,:8', '3,:8 5,:8', '6,:8 7,:8', '1:8 5,:8', '6,:8 5,:8', '1:8 6,:8', '7,:8 1:4 2:4');
    var drums = function (n, o) {
      o = o || {};
      return [
        part('kick', rep(drum('x.....x...x.....'), n), { vol: 0.85 }),
        part('snare', cat(rep(drum('....x.......x...'), n - 1), drum(o.fill || '....x.......x...')), { vol: 0.65 }),
        part('hat', rep(drum('xoxoxoxoxoxoxoxo'), n), { vol: 0.5 })
      ];
    };
    var intro = section(4, [
      starPart(chimes([STAR, STAR, STAR, STAR])),
      part('sq', pad(prog('G | Em7 | Cmaj7 | D'), { lo: 55, hi: 67, n: 2, v: 0.5 }), { duty: 0.5, env: 'soft', vol: 0.3, pan: -0.2, name: 'pad' }),
      part('tri', cat(rest(32), bass(prog('Cmaj7 | D'), 'R..R..R.R..R.5.8', { lo: 43 })), { name: 'bass' }),
      part('snare', cat(rest(48), crescendo(drum('oooooooooooxxxxx'), 0.3, 1.1)), { vol: 0.55 })
    ], { next: 'A' });
    function sectionA(o) {
      return section(8, [
        part('sq', mel(k, leadA), { duty: 0.25, vib: 12, pan: -0.12, name: 'lead' }),
        o.counter ? part('sq', mel(k, counter, { v: 0.55 }), { duty: 0.5, env: 'pluck', pan: 0.12, name: 'counter' }) : null,
        starPart(chimes([STAR, STAR, STAR, STAR, STAR, STAR, STAR, STAR])),
        part('tri', bass(PA, 'R..R..R.R..R.5.8', { lo: 43 }), { name: 'bass' }),
        o.counter ? part('crash', drum('x' + new Array(128).join('.')), { vol: 0.5 }) : null
      ].concat(drums(8, { fill: '....x...x.x.xxxx' })), { next: o.next });
    }
    // B: suspense. The Aero motif in E minor, then a step up, then in the borrowed minor
    var PB = prog('Em | C | Em | C | Bb | F | Bb | D7');
    var leadB = bars(
      '1:4 .:2 6,:2 .:2 1:2 .:2 7,:4 .:14',            // G E G F#   (the motif in E minor)
      '2:4 .:2 7,:2 .:2 2:2 .:2 1:4 .:14',             // A F# A G
      'b3:4 .:2 1:2 .:2 b3:2 .:2 2:4 .:14',            // Bb G Bb A  (the motif in minor: Daquo's seed)
      'b3:4 4:4 5:4 b6:4 | 5:8 .:8'                    // Bb C D Eb | D
    );
    var B = section(8, [
      part('sq', mel(k, leadB), { duty: 0.25, vib: 18, vibRate: 4.5, pan: -0.1, name: 'lead' }),
      starPart(chimes([STAR, STAR, STAR, STAR, STAR_MIN, STAR_MIN, STAR_MIN, STAR_MIN]), { vol: 0.4 }),
      part('tri', bass(PB, 'R.......R.....R.', { lo: 40 }), { name: 'bass' }),
      part('kick', cat(rep(drum('x...............'), 4), rep(drum('x.......x.......'), 2), rep(drum('x...x...x...x...'), 2)), { vol: 0.75 }),
      part('snare', cat(rest(64), rest(32), crescendo(drum('x.x.x.x.x.x.x.x.xxxxxxxxxxxxxxxx'), 0.3, 1.1)), { vol: 0.6 }),
      part('hat', rep(drum('..x...x...x...x.'), 8), { vol: 0.4 }),
      part('riser', Object.assign([[96, 32, 0, 0.9]], { len: 128 }), { vol: 0.8 })
    ], { next: 'A2' });
    song('xeno', {
      bpm: 150, start: 'intro', gain: 0.94,
      sections: { intro: intro, A: sectionA({ next: 'B' }), B: B, A2: sectionA({ counter: true, next: 'A' }) }
    });
  })();

  /* ================================================================
     4. DAQUO QUASAR: G minor, 124. Unstable. The Aero motif in minor
        (Bb G Bb A), slow and heavy on a wobbling pulse. Pads swell up
        and the bass dives into gravity wells. In B each phrase ends in a
        7/8 bar (half a beat goes missing), so the floor keeps shifting. The
        King of Aura motif begins to surface: its Bb-B slip creeps through
        the bass (Bb B ... G), never quite whole.
     ================================================================ */
  (function () {
    var k = K('G3', 'minor');
    var well = { drop: 12, dropF: 24 };   // a gravity well: the note sinks an octave
    var PA = prog('Gm | Gm | Eb | Eb | Cm | Cm | D | D');
    // the motif twice as slow, then again on the 5th, climbing to A over D
    var leadA = bars(
      '3:8 .:4 1:4 .:4 3:4 .:4 2:8 .:28',
      '5:8 .:4 3:4 .:4 5:4 .:4 4:8 .:4 #7,:4 1:4 2:4 3:4 2:8'
    );
    // the bass: G, then the Aura slip (Bb B) falling back to G; Eb sinks into a well
    var bassA = function () {
      var b = mel(k, bars('1,:8 3,:4 #3,:4', '1,:16', '6,,:16', '6,,:16', '4,:8 4,:4 3,:4', '4,:16', '5,,:8 5,,:8', '5,,:16'));
      return opt(b, function (e) { return e[0] === 48 || e[0] === 112; }, well);
    };
    var swells = function (P) { return pad(P, { lo: 62, hi: 74, n: 2, v: 0.75 }); };
    function SWELL() { return { duty: 0.5, env: 'swell', drop: 7, dropF: 16, vol: 0.3, pan: 0.2, name: 'swell' }; }   // each swell sinks at its peak
    var hb = function (n) { return part('kick', rep(drum('x..x............'), n), { vol: 0.75, name: 'heart' }); };
    var intro = section(4, [
      part('tri', opt(mel(k, '1,:32 1,:32'), function (e, i) { return i === 1; }, well), { name: 'drone' }),
      part('sq', swells(prog('Gm:8 | Eb:8')), SWELL()),
      part('sq', cat(rest(40), mel(k, '3:2 .:2 1:2 .:2 3:2 .:2 2:4 .:4', { oct: 2, v: 0.5 }), rest(4)), { duty: 0.125, env: 'ping', echo: { d: 4, v: 0.5, n: 3 }, vol: 0.4, pan: -0.25, name: 'far' }),
      hb(4),
      part('riser', Object.assign([[48, 16, 0, 0.8]], { len: 64 }), { vol: 0.7 })
    ], { next: 'A' });
    // A2 ends differently: its last bar is the King of Aura motif, Bb B B, left hanging
    var leadA2 = bars(
      '3:8 .:4 1:4 .:4 3:4 .:4 2:8 .:28',
      '5:8 .:4 3:4 .:4 5:4 .:4 4:8 .:4 #7,:4 1:4',
      '3:4 #3:4 #3:4 .:4'
    );
    function sectionA(o) {
      var lead = o.aura ? leadA2 : leadA;
      return section(8, [
        part('sq', mel(k, lead, { oct: 1 }), { duty: 0.25, vib: 28, vibRate: 4, vibDelay: 0.12, pan: -0.1, name: 'lead' }),
        o.harm ? part('sq', mel(k, '5,:16 | 5,:16 | 6,:16 | 3,:16 | 4,:16 | 6,:16 | #7,:16 | 5,:16', { oct: 1, v: 0.5 }), { duty: 0.5, env: 'soft', vib: 20, vibRate: 4, pan: 0.15, name: 'harm' }) : null,
        part('sq', swells(prog('Gm:8 | Eb:8 | Cm:8 | D:8')), SWELL()),
        part('tri', bassA(), { name: 'bass' }),
        part('kick', rep(drum('x.......x..x....'), 8), { vol: 0.85 }),
        part('snare', cat(rep(drum('........x.......'), 7), drum('........x..x.xxx')), { vol: 0.65 }),
        part('hat', rep(drum('x.x.x.x.x.x.x.x.'), 8), { vol: 0.45 }),
        part('ohat', rep(drum('..............x.'), 8), { vol: 0.5 })
      ], { next: o.next });
    }
    // B: unstable. Each phrase ends in a 7/8 bar (half a beat goes missing), the motif in
    // canon (the second pulse a beat behind), a Neapolitan Ab grinding against the G minor
    function shortPhrase(chords, motifDeg, nextName, riser) {
      var P = prog(chords);
      var lead = cat(mel(k, motifDeg, { oct: 1 }), rest(4), mel(k, motifDeg, { oct: 1, v: 0.7 }));
      lead.len = 62;
      var canon = cat(rest(4), mel(k, motifDeg, { oct: 1, v: 0.5 }), rest(4), mel(k, motifDeg, { oct: 1, v: 0.4 }));
      canon.len = 62;
      var b = bass(P, 'R.......R...R...', { lo: 38 });
      b = opt(b, function (e) { return e[0] >= 48; }, { drop: 12, dropF: 14 });
      b.len = 62;
      var sw = pad(P, { lo: 62, hi: 74, n: 2, v: 0.75 }); sw.len = 62;
      var parts = [
        part('sq', lead, { duty: 0.25, vib: 30, vibRate: 3.5, vibDelay: 0.1, pan: -0.15, name: 'lead' }),
        part('sq', canon, { duty: 0.125, vib: 30, vibRate: 3.5, vibDelay: 0.1, pan: 0.25, name: 'canon' }),
        part('sq', sw, SWELL()),
        part('tri', b, { name: 'bass' }),
        part('kick', drum('x.......x..x....' + 'x.......x..x....' + 'x.......x..x....' + 'x.......x..x..'), { vol: 0.8 }),
        part('snare', drum('........x.......' + '........x.......' + '........x.......' + '........xxxxxx'), { vol: 0.6 }),
        part('hat', drum(new Array(32).join('x.')), { vol: 0.4 })
      ];
      if (riser) parts.push(part('riser', Object.assign([[24, 38, 0, 0.9]], { len: 62 }), { vol: 0.75 }));
      return section(62 / 16, parts, { next: nextName });
    }
    var B1 = shortPhrase('Ab | Gm | Ab | Gm:3.5', '3:4 .:2 1:2 .:2 3:2 .:2 2:4', 'B2');           // Bb G Bb A
    var B2 = shortPhrase('Bb | D | Gm | D:3.5', '5:4 .:2 3:2 .:2 5:2 .:2 4:4', 'B3', true);       // D Bb D C
    var PB3 = prog('Cm | D | Eb | D7');
    var B3 = section(4, [
      part('sq', mel(k, bars('4:4 .:2 2:2 .:2 4:2 .:2 3:4 .:14', '6:4 1\':4 6:4 #7:4 | 2\':16'), { oct: 1 }), { duty: 0.25, vib: 30, vibRate: 3.5, pan: -0.1, name: 'lead' }),
      part('sq', pad(PB3, { lo: 62, hi: 74, n: 3, v: 0.8 }), SWELL()),
      part('tri', opt(bass(PB3, 'R...R...R...R...', { lo: 38 }), function (e) { return e[0] === 60; }, well), { name: 'bass' }),
      part('kick', rep(drum('x...x...x...x...'), 4), { vol: 0.8 }),
      part('snare', cat(rest(32), crescendo(drum('x.x.x.x.x.x.x.x.xxxxxxxxxxxxxxxx'), 0.35, 1.15)), { vol: 0.65 }),
      part('riser', Object.assign([[32, 32, 0, 1]], { len: 64 }), { vol: 0.8 })
    ], { next: 'A2' });
    var A2 = sectionA({ harm: true, aura: true, next: 'A' });
    song('daquo', {
      bpm: 124, start: 'intro', gain: 0.75,
      sections: { intro: intro, A: sectionA({ next: 'B1' }), B1: B1, B2: B2, B3: B3, A2: A2 }
    });
  })();

  /* ================================================================
     5. FINAL BOSS: three songs, because the fight has three movements.
     5a. ORIGMA (phase 1): F# minor, 164. The Origma Theme with the Origma
         motif at its head (A F# A F# | B A# A A#: its coil slides between
         the minor and the major third). The bass hammers the motif's shape
         (a 3rd and the root) on every chord. In B the Aero motif in F#
         minor (A F# A G#) fights back on the same notes, and Origma's
         motif answers. Layer "hi" (Origma under half health) adds a racing
         chord flicker and crashes.
     ================================================================ */
  (function () {
    var k = K('F#3', 'minor');
    var PA = prog('F#m | F#m | D | E | F#m | F#m | D | C#7');
    var THEME = ORIGMA + ' | ' + ORIGMA_COIL;
    var leadA = bars(THEME, '1:4 6,:4 1:4 6,:4', '2:4 7,:4 2:4 7,:4', THEME, '1:4 6,:4 1:4 6,:4', '#7,:4 5,:4 #7,:4 5,:4');
    var riff = function (P) { return bass(P, '3R3R3R3R', { lo: 42, u: 2 }); };
    var drums = function (n, fill) {
      return [
        part('kick', rep(drum('x.....x.x.....x.'), n), { vol: 0.9 }),
        part('snare', fill ? cat(rep(drum('....x.......x...'), n - 1), drum(fill)) : rep(drum('....x.......x...'), n), { vol: 0.7 }),
        part('hat', rep(drum('xoxoxoxoxoxoxoxo'), n), { vol: 0.5 })
      ];
    };
    var hiLayer = function (P) {
      return [
        part('sq', flick(P, 'xxxxxxxxxxxxxxxx', { lo: 66, hi: 81, n: 3, v: 0.5 }), { duty: 0.125, env: 'stac', arpRate: 1, vol: 0.3, pan: 0.25, layer: 'hi', name: 'race' }),
        part('crash', rep(drum('x...............................'), P.len / 32), { vol: 0.45, layer: 'hi' })
      ];
    };
    var intro = section(2, [
      part('tri', riff(prog('F#m | F#m')), { name: 'bass' }),
      part('sq', mel(k, bars('3:4 1:4 3:4 1:4', '3:2 1:2 3:2 1:2 3:2 1:2 3:1 1:1 3:1 1:1'), { oct: 1, v: 0.6 }), { duty: 0.125, pan: 0.2, name: 'alarm' })
    ].concat(drums(2, '....x...x.xxxxxx')), { next: 'A' });
    var A = section(8, [
      part('sq', mel(k, leadA, { oct: 1 }), { duty: 0.25, vib: 14, pan: -0.12, name: 'lead' }),
      part('sq', mel(k, leadA, { oct: 0, v: 0.5 }), { duty: 0.5, pan: 0.15, name: 'low' }),
      part('tri', riff(PA), { name: 'bass' })
    ].concat(drums(8, '....x...x.x.xxxx'), hiLayer(PA)), { next: 'B' });
    var PB = prog('Bm | C#m | D | E | Bm | A | D:2 E:2 | F#m');
    var hero = bars(AERO + ' .:14', '.:16 | .:16', '4:4 .:2 2:2 .:2 4:2 .:2 3:4 .:14', '3:2 1:2 3:2 2:2 2:2 7,:2 2:2 7,:2 | 1:16');
    var foe = bars('.:16 | .:16', '1:4 6,:4 1:4 6,:4 | 2:4 7,:4 2:4 7,:4', '.:16 | .:16', '.:16 | 3:4 1:4 3:4 1:4');
    var B = section(8, [
      part('sq', mel(k, hero, { oct: 1 }), { duty: 0.5, vib: 12, pan: -0.15, name: 'hero' }),
      part('sq', mel(k, foe, { oct: 1, v: 0.85 }), { duty: 0.125, vib: 8, pan: 0.2, name: 'origma' }),
      part('tri', riff(PB), { name: 'bass' })
    ].concat(drums(8, '....x.x.x.xxxxxx'), hiLayer(PB)), { next: 'C' });
    var PC = prog('F#m | D | F#m | C#7');
    var C = section(4, [
      part('sq', mel(k, '3:16 1:16 3:16 2:8 #7,:8', { oct: 1 }), { duty: 0.25, vib: 20, vibRate: 4, name: 'lead' }),
      part('sq', mel(k, '3:16 1:16 3:16 2:8 #7,:8', { oct: 0, v: 0.6 }), { duty: 0.5, vib: 20, vibRate: 4, pan: 0.2, name: 'low' }),
      part('tri', riff(PC), { name: 'bass' }),
      part('kick', rep(drum('x.......x.......'), 4), { vol: 0.85 }),
      part('snare', cat(rep(drum('........x.......'), 3), drum('....x...xxxxxxxx')), { vol: 0.65 }),
      part('tom', rep(drum('..x...x...x...x.', { ms: [45, 45, 45, 45] }), 4), { vol: 0.5 })
    ].concat(hiLayer(PC)), { next: 'A' });
    song('boss1', {
      bpm: 164, start: 'intro', gain: 0.69, layers: { hi: 0 },
      sections: { intro: intro, A: A, B: B, C: C },
      react: function (st, old, P) { P.setLayer('hi', st.hp !== undefined && st.hp < 0.5 ? 1 : 0, 'bar', 0.3); }
    });
  })();

  /* ================================================================
     5b. THE TRANSFORMATION, timed to the cutscene (60 frames a second):
           0.0 s  the explosion. The fight music cuts. A low drone sinks as
                  Origma flees into the black hole; Origma's siren fades away;
                  a heartbeat.                                    ('fall')
           3.8 s  the aura void: the King of Aura motif rises out of the dark
                  (Bb B B G) as the aura rushes into him; a noise swell and a
                  racing heartbeat build.                         ('void')
           7.0 s  the flash: he appears. A crash, and the King's motif rings
                  out once, whole, on the expansion saw.          ('king')
          10.0 s  his dialogue: a quiet drone, heartbeat and the G minor /
                  G major pad (the stolen B), looping.           ('hold')
         Each part waits for the game (st.cut) before moving on, so a slow
         frame or the Esc skip can't put the music ahead of the picture.
     ================================================================ */
  (function () {
    var k = K('G3');
    var fall = section(2, [
      part('tri', opt(mel(k, '1,:23 .:9'), function () { return true; }, { drop: 12, dropF: 150 }), { vol: 0.9, name: 'drone' }),
      part('heart', drum('x..x............x..x............'), { vol: 0.9, name: 'heart' }),
      part('sq', vel(crescendo(mel(k, '.:6 A4:2 F#4:2 A4:2 F#4:2 .:2 A4:2 F#4:2 A4:2 F#4:2 .:8', { v: 0.6 }), 1, 0.25), 1), { duty: 0.125, env: 'ping', echo: { d: 3, v: 0.5, n: 2 }, vol: 0.5, pan: 0.25, name: 'siren' })
    ], { next: 'dark' });
    var dark = section(1, [
      part('tri', mel(k, '1,,:16'), { vol: 0.7, name: 'drone' }),
      part('heart', drum('x..x............'), { vol: 0.8, name: 'heart' })
    ], { next: 'dark' });
    var aura = 'b3:4 3:4 3:4 1:20';
    var voidSec = section(2, [
      part('tri', mel(k, aura, { oct: -1 }), { vol: 0.9, name: 'aura' }),
      part('sq', mel(k, aura, { v: 0.8 }), { duty: 0.25, env: 'swell', vib: 18, vibRate: 4, vibDelay: 0.05, echo: { d: 2, v: 0.4, n: 2 }, vol: 0.5, name: 'aura2' }),
      part('heart', drum('x...x...x...x...x.x.x.x.x.x.x.x.'), { vol: 0.85, name: 'heart' }),
      part('riser', Object.assign([[0, 19, 0, 1]], { len: 32 }), { vol: 0.7 })
    ], { next: 'voidHold' });
    var voidHold = section(1, [
      part('tri', mel(k, '1,:16'), { vol: 0.8, name: 'drone' }),
      part('sq', mel(k, '1:8 b3:4 3:4', { v: 0.6 }), { duty: 0.25, env: 'swell', vib: 18, vibRate: 4, vol: 0.4, name: 'aura2' }),
      part('heart', drum('x.x.x.x.x.x.x.x.'), { vol: 0.8, name: 'heart' })
    ], { next: 'voidHold' });
    // the flash: the King's motif, whole, on the expansion saw and a pulse, over his chord
    var king = section(1, [
      part('saw', mel(k, 'b3:4 3:4 3:4 1:4', { v: 0.75 }), { vib: 16, name: 'saw' }),
      part('sq', mel(k, 'b3:4 3:4 3:4 1:4', { oct: 1, v: 0.7 }), { duty: 0.25, vib: 16, name: 'lead' }),
      part('sq', flick(prog('Gm:1 G:3'), 'x-------x-------', { lo: 55, hi: 67, n: 3, v: 0.5 }), { duty: 0.5, env: 'soft', arpRate: 3, vol: 0.3, pan: 0.2, name: 'chord' }),
      part('tri', mel(k, '1,:16'), { name: 'bass' }),
      part('crash', drum('x...............'), { vol: 0.65 }),
      part('kick', drum('x...x...x...x...'), { vol: 0.8 }),
      part('tom', drum('............x.xx', { ms: [50, 47, 43] }), { vol: 0.6 })
    ], { next: 'hold' });
    var hold = section(4, [
      part('tri', rep(mel(k, '1,:16'), 4), { vol: 0.8, name: 'drone' }),
      part('heart', rep(drum('x..x....x..x....'), 4), { vol: 0.75, name: 'heart' }),
      part('sq', pad(prog('Gm | G | Gm | G'), { lo: 58, hi: 71, n: 2, v: 0.6 }), { duty: 0.5, env: 'swell', vol: 0.22, name: 'pad' })
    ], { next: 'hold' });
    song('bossCut', {
      bpm: 90, start: 'fall', gain: 0.74, xfade: 0.15,
      sections: { fall: fall, dark: dark, void: voidSec, voidHold: voidHold, king: king, hold: hold },
      // st.cut: 'fall' | 'void' | 'king' | 'talk'
      react: function (st, old, P) {
        var cur = P.pending ? P.pending.name : P.secName;
        if (st.cut === 'void' && (cur === 'fall' || cur === 'dark')) P.go('void', 'now', 0.3);
        else if (st.cut === 'king' && cur !== 'king' && cur !== 'hold') P.go('king', 'now', 0.15);
        else if (st.cut === 'talk' && cur !== 'king' && cur !== 'hold') P.go('hold', 'beat', 0.5);
      }
    });
  })();

  /* ================================================================
     5c. KING OF AURA (phase 2): G minor, 172. A half step above Origma
         and grander: the expansion saw doubles the tune, both pulses
         play, the drums hit harder. The Origma Theme now opens with the
         King of Aura motif (Bb B B G | B Bb A Bb), and the chord turns
         from G minor to G major under the stolen Bb-B. Fragments of the
         Aero motif in minor (Bb G Bb A) are the hero's struggle.
         Attack layers (on the beat):
           nova    rising chord arpeggios (break the NOVA WALL)
           emb     an alarm: Origma's A F# shrieking up high, 16th snares
           chrono  the Chrono Capsule: the beat lurches into half time
         MEGA NOVA: "HE IS DEFENSELESS!" drops the band to a G pedal and a
         building snare roll (a noise swell rises with the 0.8 s charge).
         When the beam fires, the Aero 2000 Theme arrives, heroic, in C
         major, with every voice: 4 bars (5.6 s), which in the game is the
         2.8 s beam plus the 2.8 s of explosions, so its last chord, the
         King's G, resolves to C just as he bursts into gold. That C rings
         out over the explosion and fades before the ending begins.
     ================================================================ */
  (function () {
    var k = K('G3');            // (G major degrees: b3 = Bb, the stolen note)
    var kc = K('C4');           // the hero's key, for the Theme
    var PA = prog('Gm:1 G:3 | Cm | Eb | D | Gm:1 G:3 | Cm | Eb:2 Cm:2 | D7');
    var KING = AURA + ' | ' + AURA_COIL;
    var leadA = bars(KING, 'b3:4 .:2 1:2 .:2 b3:2 .:2 2:4 .:14', KING, "1':4 b7:4 b6:4 5:4 | #4:4 5:4 b6:4 5:4");
    var kingDrums = function (n, fill) {
      return [
        part('kick', rep(drum('x..x..x.x..x..x.'), n), { vol: 0.9, layer: 'drums' }),
        part('snare', fill ? cat(rep(drum('....x.......x...'), n - 1), drum(fill)) : rep(drum('....x.......x...'), n), { vol: 0.72, layer: 'drums' }),
        part('hat', rep(drum('xoxoxoxoxoxoxoxo'), n), { vol: 0.5, layer: 'drums' }),
        // the Chrono Capsule's half time: same grid, half the beat
        part('kick', rep(drum('x...............x.....x.........'), n / 2), { vol: 0.85, layer: 'half', name: 'hkick' }),
        part('snare', rep(drum('................x...............'), n / 2), { vol: 0.7, layer: 'half', name: 'hsnare' }),
        part('ohat', rep(drum('x.......x.......'), n), { vol: 0.45, layer: 'half', name: 'hhat' })
      ];
    };
    var attackLayers = function (P) {
      var n = P.len / 16;
      return [
        part('sq', arp(P, '0 1 2 3 4 5 4 3', { lo: 67, hi: 86, n: 3, u: 1, v: 0.55 }), { duty: 0.125, env: 'stac', vol: 0.35, pan: 0.25, layer: 'nova', name: 'nova' }),
        part('sq', rep(mel(K('F#5', 'minor'), '3:2 1:2', { v: 0.55 }), n * 4), { duty: 0.125, env: 'stac', vol: 0.32, pan: -0.25, layer: 'emb', name: 'alarm' }),
        part('snare', rep(drum('oooooooooooooooo'), n), { vol: 0.4, layer: 'emb', name: 'roll' })
      ];
    };
    var bassOf = function (P) { return bass(P, 'R.R8R.R8R.R8R.58', { lo: 43 }); };
    var intro = section(2, [
      part('tri', bassOf(prog('Gm | G')), { name: 'bass' }),
      part('saw', mel(k, 'b3:16 3:16', { v: 0.6 }), { vib: 14, name: 'saw' }),
      part('crash', drum('x...............x...............'), { vol: 0.6 })
    ].concat(kingDrums(2, '....x...x.xxxxxx')), { next: 'A' });
    var A = section(8, [
      part('sq', mel(k, leadA, { oct: 1 }), { duty: 0.25, vib: 14, pan: -0.12, name: 'lead' }),
      part('saw', mel(k, leadA, { oct: 0, v: 0.6 }), { vib: 12, name: 'saw' }),
      part('sq', flick(PA, 'X..x..x.X..x..x.', { lo: 58, hi: 72, n: 3, v: 0.6 }), { duty: 0.5, env: 'stac', arpRate: 2, vol: 0.35, pan: 0.2, name: 'stabs' }),
      part('tri', bassOf(PA), { name: 'bass' }),
      part('crash', drum('x' + new Array(128).join('.')), { vol: 0.55 })
    ].concat(kingDrums(8, '....x...x.x.xxxx'), attackLayers(PA)), { next: 'B' });
    // B: the duel. The hero's minor motif (Eb C Eb D, then Bb G Bb A) against the King's
    var PB = prog('Cm | Gm | Gm:1 G:3 | Cm | Eb | D | Gm:2 Eb:2 | D');
    var hero = bars('b6:4 .:2 4:2 .:2 b6:2 .:2 5:4 .:14', '.:16 | .:16', 'b3:4 .:2 1:2 .:2 b3:2 .:2 2:4 .:14', 'b3:2 1:2 b3:2 2:2 b3:2 1:2 b3:2 2:2 | 2:16');
    var king = bars('.:16 | .:16', AURA + ' | ' + AURA_COIL.replace('b3:4', 'b3:2 .:2'), '.:16 | .:16', '.:16 | 5,:4 #4,:4 5,:4 b6,:4');
    var B = section(8, [
      part('sq', mel(k, hero, { oct: 1 }), { duty: 0.5, vib: 12, pan: -0.15, name: 'hero' }),
      part('saw', mel(k, king, { oct: 0, v: 0.65 }), { vib: 14, name: 'king' }),
      part('sq', mel(k, king, { oct: 1, v: 0.45 }), { duty: 0.25, vib: 14, pan: 0.18, name: 'king2' }),
      part('tri', bassOf(PB), { name: 'bass' })
    ].concat(kingDrums(8, '....x.x.x.xxxxxx'), attackLayers(PB)), { next: 'C' });
    var PC = prog('Gm | G | G | D7sus4');
    var C = section(4, [
      part('saw', mel(k, AURA.replace(/:4/g, ':16'), { v: 0.6 }), { vib: 18, vibRate: 4, name: 'saw' }),
      part('sq', mel(k, AURA.replace(/:4/g, ':16'), { oct: 1, v: 0.7 }), { duty: 0.25, vib: 18, vibRate: 4, name: 'lead' }),
      part('tri', bass(PC, 'R.......R...R...', { lo: 43 }), { name: 'bass' }),
      part('tom', rep(drum('x.....x.....x.x.', { ms: [43, 43, 43, 40] }), 4), { vol: 0.6, layer: 'drums' })
    ].concat(kingDrums(4, '....x...xxxxxxxx'), attackLayers(PC)), { next: 'A' });

    // MEGA NOVA: "HE IS DEFENSELESS!": a G pedal (the dominant of C) and a building roll
    var mega = section(2, [
      part('tri', rep(mel(k, '1,:2'), 16), { vol: 0.8, name: 'pedal' }),
      part('sq', mel(k, "[5,1]:16 [5,2]:16", { oct: 1, v: 0.6 }), { duty: 0.5, env: 'swell', vol: 0.32, name: 'rise' }),
      part('sq', mel(k, "4:16 5:16", { oct: 1, v: 0.6 }), { duty: 0.25, env: 'swell', vol: 0.28, pan: 0.2, name: 'rise2' }),
      part('snare', crescendo(drum('oooooooooooooooooooooooooooooooo'), 0.35, 1.1), { vol: 0.6 }),
      part('riser', Object.assign([[0, 32, 0, 0.9]], { len: 32 }), { vol: 0.55 })
    ], { next: 'mega' });
    // the beam: the Aero 2000 Theme, heroic, in C major, its first 4 bars with every voice
    var PH = prog('C | G/B | Bb | F:2 G:2');
    var heroSec = section(4, [
      part('sq', mel(kc, THEME_A4, { oct: 1 }), { duty: 0.25, vib: 16, pan: -0.12, name: 'lead' }),
      part('saw', mel(kc, THEME_A4, { v: 0.6 }), { vib: 12, name: 'saw' }),
      part('sq', mel(kc, LOW_A4, { oct: 1, v: 0.55 }), { duty: 0.5, pan: 0.18, name: 'harm' }),
      part('sq', flick(PH, 'x.xxx.xxx.xxx.xx', { lo: 67, hi: 84, n: 3, v: 0.5 }), { duty: 0.125, env: 'stac', arpRate: 2, vol: 0.3, pan: 0.25, name: 'arps' }),
      part('tri', bass(PH, 'R.R8R.R8R.R85.58', { lo: 36 }), { name: 'bass' }),
      part('kick', rep(drum('x.....x...x.....'), 4), { vol: 0.9 }),
      part('snare', cat(rep(drum('....x.......x...'), 3), drum('....x...x.x.xxxx')), { vol: 0.72 }),
      part('hat', rep(drum('x.x.x.x.x.x.x.x.'), 4), { vol: 0.45 }),
      part('crash', drum('x' + new Array(32).join('.') + 'x' + new Array(32).join('.')), { vol: 0.6 }),
      part('tom', cat(rest(48), drum('........x.x.x.x.', { ms: [55, 52, 48, 45] })), { vol: 0.7 })
    ], { next: 'end' });
    // the resolution: the high C over a C major chord, ringing out over the golden explosion
    var RING = { a: 0, d: 10, s: 0.8, r: 0 }, FADE = function (fr) { return { fade: fr }; };
    var end = section(4, [
      part('sq', mel(kc, "1':64", { oct: 1 }), { duty: 0.25, env: FADE(300), vib: 16, name: 'lead' }),
      part('sq', mel(kc, '5:64', { oct: 1, v: 0.55 }), { duty: 0.5, env: FADE(280), pan: 0.18, name: 'harm' }),
      part('saw', mel(kc, '[1,3]:64', { v: 0.55 }), { env: FADE(300), vib: 10, name: 'saw' }),
      part('sq', flick(prog('C | C | C | C'), 'x.xxx.xxx.xxx.xx' + new Array(49).join('.'), { lo: 67, hi: 84, n: 3, v: 0.5 }), { duty: 0.125, env: 'stac', vol: 0.3, pan: 0.25, name: 'arps' }),
      part('tri', mel(kc, '1,,:64'), { env: FADE(300), name: 'bass' }),
      part('crash', drum('x' + new Array(64).join('.')), { vol: 0.7 }),
      part('kick', drum('x' + new Array(64).join('.')), { vol: 0.9 })
    ], { next: null });

    song('boss2', {
      bpm: 172, start: 'intro', gain: 0.775, layers: { drums: 1, half: 0, nova: 0, emb: 0 },
      sections: { intro: intro, A: A, B: B, C: C, mega: mega, hero: heroSec, end: end },
      // st: { boss: 'rain' | 'nova' | 'emb' | 'chrono' | 'mega' | 'charge' | 'fire' | 'dead' | 'gone', chrono: bool }
      react: function (st, old, P) {
        var b = st.boss || 'rain', cur = P.pending ? P.pending.name : P.secName;
        var finale = cur === 'hero' || cur === 'end';
        // his death: the Theme plays on through the explosions (if it never started, ring the last chord)
        if (b === 'dead' || b === 'gone') { if (!finale) P.go('end', 'beat', 0.6); return; }
        if (b === 'fire') { if (!finale) P.go('hero', 'beat', 0.25); return; }
        if (b === 'charge') { if (old.boss !== 'charge') P.hit('riser', 0, 1, '16th', 12); if (cur !== 'mega') P.go('mega', 'beat', 0.3); return; }
        if (b === 'mega') { if (cur !== 'mega' && !finale) P.go('mega', 'bar', 0.3); return; }
        if (cur === 'mega' || finale) return;
        P.setLayer('nova', b === 'nova' ? 1 : 0, 'beat', b === 'nova' ? 0.03 : 0.4);
        P.setLayer('emb', b === 'emb' ? 1 : 0, 'beat', b === 'emb' ? 0.03 : 0.4);
        var slow = b === 'chrono' && !!st.chrono;
        P.setLayer('drums', slow ? 0 : 1, 'beat', 0.05);
        P.setLayer('half', slow ? 1 : 0, 'beat', 0.05);
      }
    });
  })();

  /* ================================================================
     6. ENDLESS: D major, 150. Simple, and it loops: the Adventure motif
        for 16 bars (answered by the Aero motif; the second time on a thin
        echoing pulse), then the Aero 2000 Theme for 16 bars (its Bb answer
        lands on C, the flat 7th of D; the second time an octave up).
     ================================================================ */
  (function () {
    var k = K('D4');
    var PA = prog('D | Em7 | G | A | D | Em7 | Em7 | A7');
    var leadA = bars(ADV + ' .:2', ADV_UP + ' .:2', ADV + ' .:2', AERO + ' .:6 5,:2 6,:2 7,:2 .:2');
    var PB = prog('D | A/C# | C | G:2 A:2 | D | A/C# | G:2 A:2 | D');
    var drums = function (n) {
      return [
        part('kick', rep(drum('x.....x.x.......'), n), { vol: 0.85 }),
        part('snare', cat(rep(drum('....x.......x...'), n - 1), drum('....x...x.x.xxxx')), { vol: 0.65 }),
        part('hat', rep(drum('xoxoxoxoxoxoxoxo'), n), { vol: 0.5 })
      ];
    };
    var intro = section(2, [
      part('tri', bass(prog('D | A'), 'R.R.8.R.R.R.8.5.', { lo: 38 }), { name: 'bass' }),
      part('sq', flick(prog('D | A'), 'x.x.x.x.x.x.x.xx', { lo: 66, hi: 81, n: 3, v: 0.55 }), { duty: 0.25, env: 'stac', vol: 0.42, name: 'arps' })
    ].concat(drums(2)), { next: 'A' });
    function sectionA(o) {
      return section(8, [
        part('sq', mel(k, leadA), o.echo ? { duty: 0.125, vib: 10, echo: { d: 3, v: 0.4, n: 1 }, pan: -0.12, name: 'lead' } : { duty: 0.5, vib: 10, pan: -0.12, name: 'lead' }),
        part('sq', arp(PA, '0 1 2 1', { lo: 59, hi: 74, n: 3, u: 2, v: 0.5 }), { duty: 0.25, env: 'stac', vol: 0.4, pan: 0.2, name: 'arps' }),
        part('tri', bass(PA, 'R.R.8.R.R.R.8.5.', { lo: 38 }), { name: 'bass' })
      ].concat(drums(8)), { next: o.next });
    }
    function sectionB(o) {
      return section(8, [
        part('sq', mel(k, THEME8, { oct: o.oct || 0 }), { duty: 0.25, vib: 12, pan: -0.12, name: 'lead' }),
        part('sq', mel(k, THEME8_LOW, { oct: o.oct || 0, v: 0.5 }), { duty: 0.5, pan: 0.18, name: 'harm' }),
        o.arps ? part('sq', flick(PB, 'x.xxx.xxx.xxx.xx', { lo: 62, hi: 78, n: 3, v: 0.45 }), { duty: 0.125, env: 'stac', arpRate: 2, vol: 0.3, pan: 0.25, name: 'arps' }) : null,
        part('tri', mel(k, THEME8_WALK), { name: 'bass' })
      ].concat(drums(8)), { next: o.next });
    }
    song('endless', {
      bpm: 150, start: 'intro', gain: 0.74,
      sections: { intro: intro, A: sectionA({ next: 'A2' }), A2: sectionA({ echo: true, next: 'B' }), B: sectionB({ next: 'B2' }), B2: sectionB({ oct: 1, arps: true, next: 'A' }) }
    });
  })();

  /* ================================================================
     JINGLES (they play once)
       worldclear  the Aero motif as a quick major fanfare, resolving up
                   to the high C (the motif finally gets its answer)
       gameover    the motif in C minor, slowing, sinking to C
       newbest     a quick arpeggio and the motif up high (Endless record)
     ================================================================ */
  (function () {
    var k = K('C4'), km = K('C4', 'hminor');
    song('worldclear', {
      bpm: 150, start: 'go', gain: 0.77, xfade: 0.1,
      sections: { go: section(2, [
        part('sq', mel(k, "3:2 1:2 3:2 2:2 5:2 3:2 5:2 1':18"), { duty: 0.25, vib: 14, name: 'lead' }),
        part('sq', mel(k, '1:2 6,:2 1:2 7,:2 3:2 1:2 3:2 5:18', { v: 0.55 }), { duty: 0.5, pan: 0.2, name: 'harm' }),
        part('sq', cat(rest(16), flick(prog('C'), 'xxxxxxxxxxxxxxxx', { lo: 67, hi: 84, n: 3, v: 0.5 })), { duty: 0.125, env: 'stac', vol: 0.32, name: 'arps' }),
        part('tri', mel(k, '1,:4 5,,:4 1,:4 5,,:2 7,,:2 1,:16'), { name: 'bass' }),
        part('snare', cat(drum('x.x.x.x.x.xxxxxx'), rest(16)), { vol: 0.5 }),
        part('crash', cat(rest(14), drum('x.................')), { vol: 0.55 })
      ], { next: null }) }
    });
    song('gameover', {
      bpm: 92, start: 'go', gain: 0.71, xfade: 0.1,
      sections: { go: section(3, [
        part('sq', mel(km, '3:4 .:2 1:2 .:2 3:2 .:2 2:4 1:6 7,:8 1:12 .:4'), { duty: 0.25, env: 'soft', vib: 16, vibRate: 4, name: 'lead' }),
        part('sq', mel(km, '1:4 .:2 6,:2 .:2 1:2 .:2 7,:4 6,:6 5,:8 5,:12 .:4', { v: 0.5 }), { duty: 0.5, env: 'soft', pan: 0.2, name: 'harm' }),
        part('tri', mel(km, '1,:16 6,,:8 5,,:8 1,,:12 .:4'), { name: 'bass' })
      ], { next: null }) }
    });
    song('newbest', {
      bpm: 150, start: 'go', gain: 0.85, xfade: 0.1,
      sections: { go: section(1, [
        part('sq', mel(k, "1:1 3:1 5:1 1':1 3':2 1':2 3':2 2':6"), { duty: 0.25, vib: 12, name: 'lead' }),
        part('tri', mel(k, '1,:4 5,:4 1:8'), { name: 'bass' }),
        part('crash', drum('....x...........'), { vol: 0.4 })
      ], { next: null }) }
    });
  })();
})();
