/* =====================================================================
   Aero 2000 music engine
   ---------------------------------------------------------------------
   The Aero 2000 soundtrack is synthesized live in Web Audio from the note
   data in aero-music.js: no sound files. The sound is an 8-bit console
   chip: pulse waves (12.5 / 25 / 50 %), a 4-bit stepped triangle and LFSR
   noise, with volume, vibrato and slides changing in 60 Hz steps like a
   real sound chip. Two "expansion" voices (an extra pulse and a stepped
   saw, like a late-80s cartridge chip) are kept for the grandest moments.

   The music player (sections, layers, beat-synced changes, react()) is
   the one from DASH Parkour's dash-audio.js, adapted for the chip voices.
   The sound effects stay in the game's own SFX engine (index.html).

   Files (load in this order):
     audio/aero-audio.js   this engine: chip voices, mixer, the player
     audio/aero-music.js   composition helpers + every song (AERO_SONGS)

   Live use (the game does this through aeroMusicTick):
     AeroMusic.music('applac');        start / switch song ('' = silence)
     AeroMusic.state({ boss: 'p1' });  tell the song what is happening
     AeroMusic.pause(true);            pause menu: quieter and muffled
     AeroMusic.mute(true);             the game's SOUND OFF / M key
     AeroMusic.duck(0.5, 0.6);         dip the music under a big effect
   Offline (tests, the sound test page, approval renders):
     AeroMusic.render('title', 60, script) -> Promise<AudioBuffer>
   ===================================================================== */
(function () {
  'use strict';

  var AC = window.AudioContext || window.webkitAudioContext;
  var FR = 60; // the chip's frame rate: volume, vibrato and slides move in 1/60 s steps

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function q16(v) { return Math.round(clamp(v, 0, 1) * 15) / 15; } // 4-bit volume

  /* ================================================================
     makeEngine(ctx): chip voices + mixer + player on one AudioContext
     ================================================================ */
  function makeEngine(ctx, opts) {
    opts = opts || {};
    var E = { ctx: ctx };
    var sr = ctx.sampleRate;

    /* ---------- waveforms (band-limited, built once) ---------- */
    function fourier(sample, n, harmonics) { // a periodic wave from n samples of one period
      var re = new Float32Array(harmonics + 1), im = new Float32Array(harmonics + 1);
      for (var k = 1; k <= harmonics; k++) {
        var a = 0, b = 0;
        for (var i = 0; i < n; i++) { var x = sample(i / n), ph = 2 * Math.PI * k * i / n; a += x * Math.cos(ph); b += x * Math.sin(ph); }
        re[k] = a * 2 / n; im[k] = b * 2 / n;
      }
      return ctx.createPeriodicWave(re, im, { disableNormalization: false });
    }
    var waves = {};
    function pulse(duty) {
      var key = 'p' + duty;
      if (!waves[key]) waves[key] = fourier(function (x) { return x < duty ? 1 : -1; }, 512, 64);
      return waves[key];
    }
    // the console triangle: 32 steps up and down (4-bit), which gives it its buzz
    waves.tri = fourier(function (x) { var s = Math.floor(x * 32); var v = s < 16 ? 15 - s : s - 16; return v / 7.5 - 1; }, 512, 64);
    // the expansion saw: a 7-step ramp, like the late-80s cartridge chips
    waves.saw = fourier(function (x) { return Math.floor(x * 7) / 3 - 1; }, 448, 64);

    // LFSR noise, as in the game's own SFX engine: long mode (hiss) and short mode (metallic)
    function lfsr(short) {
      var len = sr, buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
      var reg = 1, hold = 0, v = 1;
      for (var i = 0; i < len; i++) {
        if (hold-- <= 0) {
          var bit = (reg & 1) ^ ((reg >> (short ? 6 : 1)) & 1);
          reg = (reg >> 1) | (bit << 14);
          v = (reg & 1) ? 1 : -1;
          hold = 3;
        }
        d[i] = v * 0.8;
      }
      return buf;
    }
    var noiseL = lfsr(false), noiseS = lfsr(true);

    /* ---------- small helpers ---------- */
    function gain(v, out) { var g = ctx.createGain(); g.gain.value = v === undefined ? 1 : v; if (out) g.connect(out); return g; }
    function filt(type, f, q, out) { var b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; if (out) b.connect(out); return b; }
    function voice(wave, t, out) {
      var o = ctx.createOscillator();
      if (wave === 'sine') o.type = 'sine'; else o.setPeriodicWave(wave);
      o.connect(out); o.start(t);
      return o;
    }
    function noise(short, rate, t, out) {
      var s = ctx.createBufferSource();
      s.buffer = short ? noiseS : noiseL; s.loop = true;
      s.playbackRate.setValueAtTime(rate, t);
      s.connect(out); s.start(t, Math.random() * 0.5);
      return s;
    }

    /* ---------- the chip's stepped envelopes ----------
       env(p, t, gateDur, peak, shape): writes one volume value per 1/60 s frame.
       shape: { a: attack frames, d: decay frames, s: sustain 0..1, r: release frames,
                swell: true (rises over the whole gate), fade: frames to fall to 0 (bells) }
       Returns the time the note is silent. */
    function env(param, t, gate, peak, sh) {
      sh = sh || {};
      var a = sh.a || 0, d = sh.d === undefined ? 8 : sh.d, s = sh.s === undefined ? 0.75 : sh.s, r = sh.r === undefined ? 3 : sh.r;
      var gateF = Math.max(1, Math.round(gate * FR));
      var maxF = Math.min(gateF, 900);
      var last = -1, lv = 0;
      param.setValueAtTime(0, t);
      for (var f = 0; f < maxF; f++) {
        if (sh.swell) lv = (f + 1) / gateF;
        else if (sh.fade) lv = Math.max(0, 1 - f / sh.fade);
        else if (f < a) lv = (f + 1) / (a + 1);
        else if (f < a + d) lv = 1 - (1 - s) * (f - a + 1) / d;
        else lv = s;
        var qv = q16(lv) * peak;
        if (qv !== last) { param.setValueAtTime(qv, t + f / FR); last = qv; }
        if (sh.fade && lv <= 0) return t + (f + 1) / FR;
      }
      var tEnd = t + gate;
      for (var k = 1; k <= r; k++) {
        var rv = q16(lv * (1 - k / (r + 1))) * peak;
        if (rv !== last) { param.setValueAtTime(rv, tEnd + (k - 1) / FR); last = rv; }
      }
      param.setValueAtTime(0, tEnd + r / FR);
      return tEnd + r / FR + 0.01;
    }
    /* pitch in frames: slide (glide in from m + slide semitones over slideF frames),
       vibrato (cents, after a delay), drop (dive by n semitones over the last part),
       arp (semitone offsets cycled each `arpRate` frames: the chip's chord trick) */
    function pitch(o, t, end, m, p, ev) {
      var f0 = mtof(m), fr = o.frequency;
      var po = (ev && ev[5]) || {}; // this one note's own options (a gravity-well dive on one note)
      var slide = po.slide !== undefined ? po.slide : (p.slide || 0), slideF = p.slideF || 4;
      var vib = po.vib !== undefined ? po.vib : (p.vib || 0), vibD = p.vibDelay === undefined ? 0.22 : p.vibDelay, vibR = p.vibRate || 5.5;
      var drop = po.drop !== undefined ? po.drop : (p.drop || 0), dropF = po.dropF || p.dropF || 18;
      var arp = (ev && ev[4]) || p.arp || null, arpRate = p.arpRate || 2;
      var frames = Math.min(Math.ceil((end - t) * FR), 900), last = -1;
      var dropFrom = frames - dropF;
      for (var f = 0; f <= frames; f++) {
        var semi = 0;
        if (slide && f < slideF) semi += slide * (1 - f / slideF);
        if (arp) semi += arp[Math.floor(f / arpRate) % arp.length];
        if (drop && f > dropFrom) semi -= drop * (f - dropFrom) / dropF;
        var cents = 0, tt = f / FR;
        if (vib && tt > vibD) cents = vib * Math.sin(2 * Math.PI * vibR * (tt - vibD)) * Math.min(1, (tt - vibD) / 0.25);
        var hz = f0 * Math.pow(2, semi / 12 + cents / 1200);
        if (Math.abs(hz - last) > 0.01) { fr.setValueAtTime(hz, t + tt); last = hz; }
        if (!vib && !drop && !arp && f >= slideF) break; // steady from here
      }
    }

    /* ================================================================
       The voices. Each: function (t, dur, midi, vel, out, part, event)
       ================================================================ */
    var I = E.inst = {};
    var SHAPES = {
      hold: { a: 0, d: 6, s: 0.8, r: 3 },        // a held lead note
      pluck: { a: 0, d: 10, s: 0.45, r: 2 },     // a picked note that settles
      stac: { a: 0, d: 5, s: 0.25, r: 1 },       // short and bouncy (accompaniment)
      soft: { a: 3, d: 10, s: 0.7, r: 6 },       // a gentle entry (cutscenes)
      bell: { fade: 22 },                        // a chime: rings out and fades
      ping: { fade: 9 },                         // a tiny star twinkle
      swell: { swell: true, r: 2 },              // grows over the whole note (gravity wells)
      organ: { a: 0, d: 0, s: 1, r: 2 }          // flat (drones, pads)
    };
    function shapeOf(p, def) { var s = p.env || def; return typeof s === 'string' ? SHAPES[s] : s; }

    // the two console pulse channels (and the expansion pulse: same voice, used sparingly)
    I.sq = function (t, dur, m, v, out, p, ev) {
      var g = gain(0, out), o = voice(pulse(p.duty || 0.5), t, g);
      var end = env(g.gain, t, dur, 0.16 * v, shapeOf(p, 'hold'));
      pitch(o, t, end, m, p, ev);
      o.stop(end + 0.02);
    };
    // the triangle: no volume control on the real chip, just on or off (a level per part)
    I.tri = function (t, dur, m, v, out, p, ev) {
      var g = gain(0, out), o = voice(waves.tri, t, g);
      var end = env(g.gain, t, dur, 0.34 * Math.min(1.2, v), shapeOf(p, 'organ'));
      pitch(o, t, end, m, p, ev);
      o.stop(end + 0.02);
    };
    // the expansion saw (grand moments only)
    I.saw = function (t, dur, m, v, out, p, ev) {
      var g = gain(0, out), o = voice(waves.saw, t, g);
      var end = env(g.gain, t, dur, 0.12 * v, shapeOf(p, 'hold'));
      pitch(o, t, end, m, p, ev);
      o.stop(end + 0.02);
    };
    // drums, all from the noise channel and the triangle, like the old consoles did them
    I.kick = function (t, dur, m, v, out) {
      var g = gain(0, out), o = voice(waves.tri, t, g);
      o.frequency.setValueAtTime(180, t);
      for (var f = 1; f < 7; f++) o.frequency.setValueAtTime(180 * Math.pow(0.68, f), t + f / FR);
      env(g.gain, t, 6 / FR, 0.55 * v, { fade: 7 });
      o.stop(t + 0.2);
      var ng = gain(0, out), n = noise(false, 0.9, t, ng);
      env(ng.gain, t, 2 / FR, 0.12 * v, { fade: 2 });
      n.stop(t + 0.08);
    };
    I.snare = function (t, dur, m, v, out) {
      var ng = gain(0, out), n = noise(false, 1.25, t, ng);
      var end = env(ng.gain, t, 10 / FR, 0.26 * v, { fade: 10 });
      n.stop(end + 0.02);
      var g = gain(0, out), o = voice(waves.tri, t, g);
      o.frequency.setValueAtTime(220, t); o.frequency.setValueAtTime(170, t + 1 / FR); o.frequency.setValueAtTime(140, t + 2 / FR);
      env(g.gain, t, 3 / FR, 0.3 * v, { fade: 4 });
      o.stop(t + 0.1);
    };
    I.hat = function (t, dur, m, v, out) {
      var ng = gain(0, out), n = noise(true, 3.2, t, ng);
      var end = env(ng.gain, t, 2 / FR, 0.1 * v, { fade: 3 });
      n.stop(end + 0.02);
    };
    I.ohat = function (t, dur, m, v, out) {
      var ng = gain(0, out), n = noise(true, 3.2, t, ng);
      var end = env(ng.gain, t, 9 / FR, 0.09 * v, { fade: 10 });
      n.stop(end + 0.02);
    };
    I.crash = function (t, dur, m, v, out) {
      var ng = gain(0, out), n = noise(false, 2.4, t, ng);
      var end = env(ng.gain, t, 50 / FR, 0.16 * v, { fade: 55 });
      n.stop(end + 0.02);
    };
    I.tom = function (t, dur, m, v, out) {
      var g = gain(0, out), o = voice(waves.tri, t, g), f0 = mtof(m || 45);
      for (var f = 0; f < 10; f++) o.frequency.setValueAtTime(f0 * Math.pow(0.93, f), t + f / FR);
      env(g.gain, t, 9 / FR, 0.42 * v, { fade: 10 });
      o.stop(t + 0.25);
    };
    // a noise sweep that rises over the whole note (risers into big moments)
    I.riser = function (t, dur, m, v, out) {
      var ng = gain(0, out), n = noise(false, 0.4, t, ng);
      var frames = Math.min(Math.round(dur * FR), 600);
      for (var f = 0; f < frames; f++) n.playbackRate.setValueAtTime(0.4 + 2.6 * f / frames, t + f / FR);
      var end = env(ng.gain, t, dur, 0.13 * v, { swell: true, r: 1 });
      n.stop(end + 0.02);
    };
    // a heartbeat thump (the boss transformation)
    I.heart = function (t, dur, m, v, out) {
      var g = gain(0, out), o = voice(waves.tri, t, g);
      for (var f = 0; f < 8; f++) o.frequency.setValueAtTime(70 * Math.pow(0.9, f), t + f / FR);
      env(g.gain, t, 8 / FR, 0.5 * v, { fade: 9 });
      o.stop(t + 0.2);
    };

    /* ---------- mixer ---------- */
    var out = gain(1);
    var limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8; limiter.knee.value = 4; limiter.ratio.value = 12; limiter.attack.value = 0.003; limiter.release.value = 0.2;
    out.connect(limiter); limiter.connect(ctx.destination);
    // music bus: soften the very top (raw pulses get harsh) -> muffle (pause) -> duck -> level
    var musicIn = gain(1);
    var top = filt('lowpass', 11000, 0.5);
    var muffle = filt('lowpass', 20000, 0.5);
    var duck = gain(1), musicLevel = gain(1);
    musicIn.connect(top); top.connect(muffle); muffle.connect(duck); duck.connect(musicLevel); musicLevel.connect(out);
    E.musicIn = musicIn; E.musicLevel = musicLevel; E.muffle = muffle; E.duck = duck; E.output = out;

    /* ================================================================
       The music player (from DASH Parkour's engine)
       ================================================================ */
    var AHEAD = opts.offline ? 1e9 : 0.22;
    E.ahead = function () { return opts.offline ? AHEAD : Math.max(AHEAD, E.lateBy || 0); };

    function Player(song, startAt) {
      var P = this;
      P.song = song;
      P.sd = 60 / song.bpm / song.spb;                // seconds per step
      P.bar = song.spb * song.bpb;                     // steps per bar
      P.t0 = startAt;
      P.g = 0;
      P.sec = song.sections[song.start];
      P.secName = song.start;
      P.pos = 0;
      P.pending = null;
      P.ended = false;
      P.bus = gain(0, musicIn);
      P.bus.gain.setValueAtTime(0, startAt);
      P.bus.gain.linearRampToValueAtTime(song.gain || 1, startAt + (song.fadeIn || 0.02));
      P.layers = {};
      P.parts = {};
      P.oneShots = [];
      P.state = {};
      var L0 = song.layers || {};
      for (var ln in L0) P.layers[ln] = { level: L0[ln], changes: [], nodes: [] };
      if (song.enter) song.enter(P);
    }
    Player.prototype.layer = function (name) {
      if (!this.layers[name]) this.layers[name] = { level: name === 'base' ? 1 : 0, changes: [], nodes: [] };
      return this.layers[name];
    };
    Player.prototype.timeOf = function (g) { return this.t0 + g * this.sd; };
    Player.prototype.partNode = function (part) {
      var key = part.key, pn = this.parts[key];
      if (pn) return pn;
      var lay = this.layer(part.layer || 'base');
      var lg = gain(this.levelAt(lay, this.g), null);
      for (var ci = 0; ci < lay.changes.length; ci++) {
        var ch = lay.changes[ci];
        if (ch.g <= this.g) continue;
        var tc = this.timeOf(ch.g);
        lg.gain.setValueAtTime(ch.from, tc);
        lg.gain.linearRampToValueAtTime(ch.level, tc + ch.fade);
      }
      var vol = gain(part.vol === undefined ? 1 : part.vol, null);
      var node = vol;
      if (part.pan && ctx.createStereoPanner) { var pnr = ctx.createStereoPanner(); pnr.pan.value = part.pan; vol.connect(pnr); node = pnr; }
      node.connect(lg);
      lg.connect(this.bus);
      pn = { input: vol, layerGain: lg, lay: lay };
      lay.nodes.push(lg);
      this.parts[key] = pn;
      return pn;
    };
    Player.prototype.levelAt = function (lay, g) {
      var lv = lay.level;
      for (var i = 0; i < lay.changes.length; i++) if (lay.changes[i].g <= g) lv = lay.changes[i].level;
      return lv;
    };
    Player.prototype.boundary = function (quant) {
      var g = this.g;
      if (quant === 'now' || !quant) return g;
      var q = quant === 'beat' ? this.song.spb : quant === 'half' ? this.song.spb * 2 : quant === '8th' ? Math.max(1, this.song.spb / 2) : quant === '16th' ? 1 : quant === '2bar' ? this.bar * 2 : this.bar;
      var secStart = g - this.pos;
      return secStart + Math.ceil((g - secStart) / q) * q;
    };
    Player.prototype.setLayer = function (name, level, quant, fade) {
      var lay = this.layer(name);
      var last = lay.changes.length ? lay.changes[lay.changes.length - 1].level : lay.level;
      if (Math.abs(last - level) < 0.001) return;
      var g = this.boundary(quant || 'beat');
      var t = this.timeOf(g), f = fade === undefined ? 0.04 : fade;
      lay.changes.push({ g: g, level: level, from: last, fade: f });
      for (var i = 0; i < lay.nodes.length; i++) {
        var p = lay.nodes[i].gain;
        p.cancelScheduledValues(t);
        p.setValueAtTime(last, t);
        p.linearRampToValueAtTime(level, t + f);
      }
      this.emit('layer', { name: name, level: level, g: g, t: t });
    };
    // go to a section at the next boundary; release (s) fades what the old section left ringing
    Player.prototype.go = function (name, quant, release) {
      if (!this.song.sections[name]) return;
      this.pending = { name: name, quant: quant || 'bar', release: release || 0 };
      this.emit('cue', { name: name, quant: quant || 'bar' });
    };
    Player.prototype.hit = function (inst, midi, vel, quant, dur, opt) {
      var g = this.boundary(quant || '16th');
      this.oneShots.push({ g: g, inst: inst, m: midi, v: vel === undefined ? 1 : vel, d: dur || 1, opt: opt || {} });
      this.emit('hit', { name: inst, g: g });
    };
    Player.prototype.releaseParts = function (fade) {
      var t = this.timeOf(this.g), f = fade || 0.2;
      for (var key in this.parts) {
        var pn = this.parts[key], gp = pn.layerGain.gain;
        gp.cancelScheduledValues(t);
        gp.setValueAtTime(this.levelAt(pn.lay, this.g), t);
        gp.linearRampToValueAtTime(0, t + f);
        var i = pn.lay.nodes.indexOf(pn.layerGain);
        if (i >= 0) pn.lay.nodes.splice(i, 1);
        if (!opts.offline) (function (node, ms) { setTimeout(function () { try { node.disconnect(); } catch (e) { /* gone */ } }, ms); })(pn.layerGain, (t - ctx.currentTime + f + 3) * 1000);
      }
      this.parts = {};
    };
    Player.prototype.emit = function (type, info) {
      if (E.onEvent) try { E.onEvent(type, info, this); } catch (e) { /* tests only */ }
    };
    Player.prototype.react = function (st) {
      var old = this.state;
      this.state = st;
      if (!this.song.react) return;
      try { this.song.react(st, old, this); } catch (e) { if (window.console) console.error(e); }
    };
    Player.prototype.enterSection = function (name) {
      this.secName = name; this.sec = this.song.sections[name]; this.pos = 0;
      this.emit('section', { name: name, g: this.g, t: this.timeOf(this.g) });
      if (this.sec.enter) this.sec.enter(this);
    };
    // is this step where a section change queued with `q` may happen?
    Player.prototype.quantOk = function (q) {
      var spb = this.song.spb;
      if (q === 'now') return true;
      if (q === 'end') return this.pos >= this.sec.len;
      if (q === 'beat') return this.pos % spb === 0;
      if (q === 'half') return this.pos % (spb * 2) === 0;
      if (q === '2bar') return this.pos % (this.bar * 2) === 0;
      return this.pos % this.bar === 0;
    };
    Player.prototype.stepOnce = function () {
      if (this.pending) {
        if (this.quantOk(this.pending.quant)) {
          var rel = this.pending.release, nm = this.pending.name;
          this.pending = null;
          if (rel) this.releaseParts(rel);
          this.enterSection(nm);
        }
      }
      if (this.pos >= this.sec.len) {
        var nx = this.sec.next;
        if (typeof nx === 'function') nx = nx(this);
        if (!nx) { this.ended = true; return false; }
        this.enterSection(nx);
      }
      var g = this.g, t = this.timeOf(g);
      var parts = this.sec.parts;
      for (var i = 0; i < parts.length; i++) {
        var part = parts[i];
        if (E.solo && E.solo.indexOf(part.name || part.inst) < 0) continue;
        var evs = part.byStep[this.pos % part.len];
        if (!evs) continue;
        var lay = this.layer(part.layer || 'base');
        if (this.levelAt(lay, g) < 0.001) continue;
        var pn = this.partNode(part), fn = I[part.inst];
        if (!fn) continue;
        for (var k = 0; k < evs.length; k++) {
          var ev = evs[k];
          var dur = Math.max(0.03, this.timeOf(g + ev[1]) - t - (part.gap === undefined ? 0.012 : part.gap));
          try {
            fn(t, dur, ev[2], ev[3], pn.input, part, ev);
            // the console echo trick: the same note again, later and quieter
            if (part.echo) for (var r = 1; r <= (part.echo.n || 1); r++) fn(t + this.sd * part.echo.d * r, dur, ev[2], ev[3] * Math.pow(part.echo.v, r), pn.input, part, ev);
          } catch (e) { /* never break the game */ }
        }
      }
      for (var j = this.oneShots.length - 1; j >= 0; j--) {
        var os = this.oneShots[j];
        if (os.g <= g) {
          this.oneShots.splice(j, 1);
          try { I[os.inst](this.timeOf(os.g), this.sd * os.d, os.m, os.v, this.bus, os.opt, null); } catch (e) { /* ignore */ }
        }
      }
      this.pos++; this.g++;
      return true;
    };
    Player.prototype.pump = function (until) {
      if (this.ended) return;
      var now = ctx.currentTime;
      if (!opts.offline && this.timeOf(this.g) < now - 0.1) { // after a stall, skip ahead
        var skip = Math.ceil((now - this.timeOf(this.g)) / this.sd);
        for (var s = 0; s < skip && !this.ended; s++) this.stepOnceSilent();
      }
      var lim = until === undefined ? now + E.ahead() : until;
      var guard = 0;
      // at most ~5 ms of work a call (DASH's slow-Chromebook lesson); the rest a moment later
      var t0 = until === undefined && !opts.offline && window.performance ? performance.now() : 0;
      var must = now + 0.15;
      this.cut = false;
      while (!this.ended && this.timeOf(this.g) < lim && guard++ < 100000) {
        if (t0 && this.timeOf(this.g) >= must && performance.now() - t0 > 5) { this.cut = true; break; }
        if (E.quiet && E.quiet()) { this.stepOnceSilent(); continue; }
        if (this.stepOnce() === false) break;
      }
    };
    Player.prototype.stepOnceSilent = function () {
      // (one-shots due now are dropped, so none fire late when the sound comes back)
      for (var j = this.oneShots.length - 1; j >= 0; j--) if (this.oneShots[j].g <= this.g) this.oneShots.splice(j, 1);
      if (this.pending && this.pending.quant !== 'end' && this.quantOk(this.pending.quant)) { var nm = this.pending.name; this.pending = null; this.secName = nm; this.sec = this.song.sections[nm]; this.pos = 0; }
      this.pos++; this.g++;
      if (this.pos >= this.sec.len) {
        var nx = this.pending ? this.pending.name : this.sec.next;
        if (typeof nx === 'function') nx = nx(this);
        this.pending = null;
        if (!nx) { this.ended = true; return; }
        this.secName = nx; this.sec = this.song.sections[nx]; this.pos = 0;
      }
    };
    Player.prototype.stop = function (fade) {
      var now = ctx.currentTime, f = fade === undefined ? 0.6 : fade;
      this.ended = true;
      var p = this.bus.gain;
      p.cancelScheduledValues(now);
      p.setValueAtTime(p.value, now);
      p.linearRampToValueAtTime(0, now + f);
      var bus = this.bus;
      if (!opts.offline) setTimeout(function () { try { bus.disconnect(); } catch (e) { /* gone */ } }, (f + 4) * 1000);
    };
    E.newPlayer = function (song, at) { return new Player(song, at); };
    return E;
  }

  /* ================================================================
     Live audio: one context, made inside the player's first tap
     ================================================================ */
  var live = null, gestured = false;
  var AM = window.AeroMusic = {
    makeEngine: makeEngine, mtof: mtof,
    log: null,          // function(type, info): tests watch everything here
    current: null,      // the Player that is playing
    wanted: '',         // the song the game asked for
    paused: false, muted: false,
    // The music's volume next to the effects (measured, see AUDIO.md). The effects' loudest
    // 100 ms are about -34.6 LUFS. The first mix (0.033) was too quiet in play: 3x (0.099),
    // then "a tad louder" (0.125, +2 dB), both asked for 2026-12-24. The songs now average
    // about -32.4, a little above an effect's peak.
    level: 0.125
  };
  function logEv(type, info) { if (AM.log) try { AM.log(type, info); } catch (e) { /* tests */ } }
  function levelNow() { return AM.muted ? 0 : (AM.paused ? 0.45 : 1) * AM.level; }
  function ensure() {
    if (live || !AC || !gestured) return !!live;
    try { live = makeEngine(new AC()); } catch (e) { live = null; return false; }
    live.onEvent = function (type, info) { logEv(type, info); };
    live.quiet = function () { return AM.muted; };
    live.musicLevel.gain.value = levelNow();
    live.ctx.onstatechange = function () { if (live && live.ctx.state === 'running' && AM.wanted && !AM.current) startSong(AM.wanted); };
    return true;
  }
  function resume() {
    if (!live || live.ctx.state === 'running' || document.hidden) return;
    try { var pr = live.ctx.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) { /* next tap */ }
  }
  function unlock() {
    gestured = true;
    if (!ensure()) return;
    resume();
    if (AM.wanted && !AM.current && live.ctx.state === 'running') startSong(AM.wanted);
  }
  ['touchstart', 'touchend', 'pointerdown', 'mousedown', 'click', 'keydown'].forEach(function (n) {
    window.addEventListener(n, unlock, { capture: true, passive: true });
  });
  document.addEventListener('visibilitychange', function () {
    if (!live) return;
    if (document.hidden) { try { var pr = live.ctx.suspend(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) { /* ignore */ } }
    else resume();
  });

  var moreOn = false;
  function pumpMore() {
    moreOn = false;
    var P = AM.current;
    if (!P || !live || P.ended) return;
    try { P.pump(); } catch (e) { return; }
    if (P.cut) { moreOn = true; setTimeout(pumpMore, 0); }
  }
  var lastTick = 0, lateMax = 0;
  function pumpLoop() {
    setTimeout(pumpLoop, 45);
    var now = Date.now(), gap = lastTick ? (now - lastTick) / 1000 : 0.045;
    lastTick = now;
    lateMax = Math.max(Math.min(gap, 0.35), lateMax * 0.99);
    if (live) live.lateBy = Math.min(0.5, lateMax * 1.3 + 0.05);
    var P = AM.current;
    if (P && live) {
      try { P.pump(); if (P.cut && !moreOn) { moreOn = true; setTimeout(pumpMore, 0); } } catch (e) { if (window.console) console.error(e); }
      if (P.ended && AM.current === P) {
        AM.current = null; AM.finished = P.name; logEv('songEnd', { name: P.name });
        if (P.song.then && AM.wanted === P.name) { AM.wanted = P.song.then; AM.finished = ''; startSong(P.song.then); }
      }
    } else if (!P && AM.wanted && AM.finished !== AM.wanted && live && live.ctx.state === 'running' && !document.hidden) {
      startSong(AM.wanted); // wanted but not playing (stopped while the audio slept)
    }
  }
  setTimeout(pumpLoop, 45);

  function startSong(name) {
    var song = (window.AERO_SONGS || {})[name];
    if (!live) return;
    if (!song) { if (AM.current) { AM.current.stop(0.6); AM.current = null; } return; }
    var now = live.ctx.currentTime;
    if (AM.current) AM.current.stop(song.xfade !== undefined ? song.xfade : 0.5);
    var P = live.newPlayer(song, now + 0.06);
    P.name = name;
    AM.current = P;
    if (AM.lastState) P.react(AM.lastState);
    logEv('music', { name: name, t: now });
  }

  // the song for this moment ('' = silence); asking for the one already playing does nothing
  AM.music = function (name, fade) {
    name = name || '';
    if (name === AM.wanted) return;
    AM.wanted = name;
    AM.finished = '';
    logEv('want', { name: name });
    if (!name) { if (AM.current) { AM.current.stop(fade === undefined ? 0.8 : fade); AM.current = null; } return; }
    if (!ensure()) return;
    if (live.ctx.state !== 'running') { resume(); return; }
    startSong(name);
  };
  // the game says what is happening; the song decides what to do with it
  AM.state = function (st) {
    var key = JSON.stringify(st);
    if (key === AM.lastStateKey) return;
    AM.lastStateKey = key;
    AM.lastState = st;
    if (AM.current) AM.current.react(st);
  };
  function applyLevel(tc) { if (live) live.musicLevel.gain.setTargetAtTime(levelNow(), live.ctx.currentTime, tc || 0.08); }
  AM.pause = function (on) {
    on = !!on;
    if (on === AM.paused) return;
    AM.paused = on;
    if (!live) return;
    applyLevel(0.12);
    live.muffle.frequency.setTargetAtTime(on ? 900 : 20000, live.ctx.currentTime, 0.12);
  };
  AM.mute = function (on) { on = !!on; if (on === AM.muted) return; AM.muted = on; applyLevel(0.05); };
  AM.setLevel = function (v) { AM.level = v; applyLevel(0.05); };   // (the sound test's "full level")
  // dip the music under a big sound effect: amount 0..1 for `secs` seconds
  AM.duck = function (amount, secs) {
    if (!live) return;
    var dk = live.duck.gain, tt = live.ctx.currentTime;
    dk.cancelScheduledValues(tt); dk.setTargetAtTime(1 - amount, tt, 0.02); dk.setTargetAtTime(1, tt + (secs || 0.4), 0.25);
  };
  AM.hit = function (inst, midi, vel, quant) { if (AM.current) AM.current.hit(inst, midi, vel, quant); };
  AM.context = function () { return live; };

  /* ================================================================
     Offline rendering (tests, previews).
       script: [{ at: seconds, state: {...} } | { at, go: 'section' } | { at, song: 'name' }]
       A { song } entry switches song at that moment, like the game does.
     ================================================================ */
  AM.render = function (name, seconds, script, o) {
    o = o || {};
    var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var rate = o.rate || 44100;
    var ctx = new OAC(2, Math.ceil(rate * seconds), rate);
    var E = makeEngine(ctx, { offline: true });
    E.musicLevel.gain.value = o.level === undefined ? 1 : o.level;
    if (o.solo) E.solo = o.solo;
    var events = [];
    E.onEvent = function (type, info) { events.push({ type: type, info: info }); };
    var players = [];
    function begin(nm, at) {
      var song = window.AERO_SONGS[nm];
      if (players.length) players[players.length - 1].stop(song && song.xfade !== undefined ? song.xfade : 0.5);
      if (!song) return null;
      var P = E.newPlayer(song, at);
      P.name = nm; players.push(P);
      events.push({ type: 'music', info: { name: nm, t: at } });
      return P;
    }
    var P = begin(name, 0.05), lastSt = o.state || null;
    if (lastSt) P.react(lastSt);
    script = (script || []).slice().sort(function (a, b) { return a.at - b.at; });
    var si = 0;
    function scheduleUntil(lim) {
      lim = Math.min(lim, seconds);
      for (;;) {
        var tNow = P && !P.ended ? P.timeOf(P.g) : lim;
        while (si < script.length && script[si].at <= Math.min(tNow, lim)) {
          var sc = script[si++];
          if (sc.song !== undefined) { P = begin(sc.song, Math.max(sc.at, P && !P.ended ? P.timeOf(P.g) : sc.at)); if (P && lastSt) P.react(lastSt); }
          if (sc.state && P) { lastSt = sc.state; P.react(sc.state); }
          if (sc.go && P) P.go(sc.go, sc.quant, sc.release);
          if (sc.layer && P) P.setLayer(sc.layer, sc.level, sc.quant, sc.fade);
        }
        if (!P || P.ended || P.timeOf(P.g) >= lim) break;
        if (P.stepOnce() === false) break;
      }
    }
    var CH = 2;
    scheduleUntil(CH + 0.5);
    for (var c = CH; c < seconds; c += CH) (function (at) {
      ctx.suspend(at).then(function () { scheduleUntil(at + CH + 0.5); ctx.resume(); });
    })(c);
    return ctx.startRendering().then(function (buf) { buf.events = events; return buf; });
  };
  // AudioBuffer -> 16-bit WAV Blob
  AM.toWav = function (buf) {
    var ch = buf.numberOfChannels, len = buf.length, rate = buf.sampleRate;
    var data = new DataView(new ArrayBuffer(44 + len * ch * 2));
    function str(o, s) { for (var i = 0; i < s.length; i++) data.setUint8(o + i, s.charCodeAt(i)); }
    str(0, 'RIFF'); data.setUint32(4, 36 + len * ch * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, ch, true);
    data.setUint32(24, rate, true); data.setUint32(28, rate * ch * 2, true); data.setUint16(32, ch * 2, true); data.setUint16(34, 16, true);
    str(36, 'data'); data.setUint32(40, len * ch * 2, true);
    var chans = []; for (var c = 0; c < ch; c++) chans.push(buf.getChannelData(c));
    var off = 44;
    for (var i = 0; i < len; i++) for (c = 0; c < ch; c++) { var s = clamp(chans[c][i], -1, 1); data.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true); off += 2; }
    return new Blob([data.buffer], { type: 'audio/wav' });
  };
})();
