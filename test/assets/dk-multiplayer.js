/* dk-multiplayer.js: Digits & Kineto multiplayer for any game (ES5, no UI).
 *
 * Taken out of DASH Parkour so other games can have the same multiplayer. It holds
 * the logic only: each game draws its own lobby, chat and lists.
 *
 *   window.DashNet   peer-to-peer links (WebRTC) with invite / reply codes
 *   window.DKMP      everything else: DKMP.session(cfg) makes a game's connection
 *
 * The words, message names and packing here are what games already out there send
 * and read: change nothing in them without a new protocol version (cv).
 * How to use it: a new game takes DKMP.game(cfg) (everything together: parties,
 * players, smoothed positions, pings, screens and rounds, chat): see its notes below.
 * The parts on their own (as DASH uses them): DKMP.session, DKMP.partyServer,
 * DKMP.chat, DKMP.commands, DKMP.rules, DKMP.accounts, DKMP.typing, DKMP.filter,
 * DKMP.smooth, DKMP.players, DKMP.screens. Unity web builds: assets/unity/.
 *
 * Built in stages (2026-12): connections (1), the party server (2), chat and
 * moderation (3), the player list, position syncing and screens (4), then the
 * Unity bridge.
 */

/* DashNet: tiny serverless WebRTC links for DASH Parkour (ES5).
 * Signalling is done by hand: the host gives an "invite code", the joiner
 * answers with a "reply code". Both codes are packed binary SDP essentials
 * (DTLS fingerprint + candidates) in Crockford base32, grouped for reading
 * aloud. Everything else in the SDP is rebuilt from a fixed template. */
(function () {
  "use strict";
  var B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  var STUN = [{ urls: "stun:stun.l.google.com:19302" }];
  // [v1.5] + a relay (TURN) from the party server when it has one: players whose
  // networks block a direct link go through it (direct links are still tried first)
  var ICE = STUN;

  function b32encode(bytes) {
    var out = "", bits = 0, val = 0, i;
    for (i = 0; i < bytes.length; i++) {
      val = (val << 8) | bytes[i];
      bits += 8;
      while (bits >= 5) {
        out += B32.charAt((val >>> (bits - 5)) & 31);
        bits -= 5;
      }
      val &= (1 << bits) - 1;
    }
    if (bits > 0) out += B32.charAt((val << (5 - bits)) & 31);
    return out;
  }
  function b32decode(str) {
    var s = String(str).toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/[IL]/g, "1").replace(/O/g, "0").replace(/U/g, "V");
    var out = [], bits = 0, val = 0, i, c;
    for (i = 0; i < s.length; i++) {
      c = B32.indexOf(s.charAt(i));
      if (c < 0) throw new Error("bad character");
      val = (val << 5) | c;
      bits += 5;
      if (bits >= 8) {
        out.push((val >>> (bits - 8)) & 255);
        bits -= 8;
        val &= (1 << bits) - 1;
      }
    }
    return out;
  }
  function group(code) {
    return code.replace(/(.{5})(?=.)/g, "$1-");
  }
  function hex2(b) { return (b < 16 ? "0" : "") + b.toString(16).toUpperCase(); }

  // ICE credentials are derived from the fingerprint (+ an invite slot), so they
  // never have to be sent. (Older browsers that refuse SDP edits send them.)
  function deriveCreds(fp, slot) {
    var h = [], i, a = 2166136261 >>> 0;
    for (i = 0; i < 40; i++) {
      a ^= fp[i % fp.length] ^ (slot * 31 + i);
      a = Math.imul(a, 16777619) >>> 0;
      h.push(a & 255);
    }
    return { ufrag: b32encode(h.slice(0, 3)).slice(0, 4).toLowerCase(), pwd: b32encode(h.slice(3, 21)).slice(0, 26).toLowerCase() };
  }
  function parseSdp(sdp) {
    var r = { fp: null, ufrag: null, pwd: null, cands: [], relays: [] };
    sdp.split(/\r?\n/).forEach(function (line) {
      var m;
      if ((m = /^a=fingerprint:sha-256 ([0-9A-Fa-f:]+)/.exec(line))) r.fp = m[1].split(":").map(function (x) { return parseInt(x, 16); });
      else if ((m = /^a=ice-ufrag:(\S+)/.exec(line))) r.ufrag = m[1];
      else if ((m = /^a=ice-pwd:(\S+)/.exec(line))) r.pwd = m[1];
      else if ((m = /^a=candidate:\S+ 1 udp (\d+) (\S+) (\d+) typ (host|srflx|relay)/i.exec(line))) {
        var cnd = { pri: +m[1], addr: m[2], port: +m[3], type: m[4].toLowerCase() };
        if (cnd.type === "relay") r.relays.push(cnd); else r.cands.push(cnd);
      }
    });
    return r;
  }
  function ip4bytes(a) {
    var p = a.split(".");
    if (p.length !== 4) return null;
    return p.map(function (x) { return +x & 255; });
  }
  // IPv6 text <-> 16 bytes
  function ip6bytes(a) {
    if (a.indexOf(":") < 0 || /[^0-9a-f:]/i.test(a)) return null;
    var parts = a.split("::");
    if (parts.length > 2) return null;
    var head = parts[0] ? parts[0].split(":") : [], tail = parts.length === 2 && parts[1] ? parts[1].split(":") : [];
    var fill = 8 - head.length - tail.length;
    if (fill < 0 || (parts.length === 1 && fill !== 0)) return null;
    var groups = head.concat(new Array(fill + 1).join("0").split("").map(function () { return "0"; })).concat(tail);
    if (groups.length !== 8) return null;
    var out = [];
    for (var i = 0; i < 8; i++) {
      var v = parseInt(groups[i], 16);
      if (!(v >= 0 && v <= 65535)) return null;
      out.push(v >> 8, v & 255);
    }
    return out;
  }
  function ip6str(b) {
    var g = [];
    for (var i = 0; i < 16; i += 2) g.push(((b[i] << 8) | b[i + 1]).toString(16));
    return g.join(":");
  }
  // ---------------------------------------------------------------------------
  // Code format (version 2)
  // The payload is a bit stream:  version(2) kind(1) explicitCreds(1) slot(3)
  //   fingerprint(256)  [ufrag/pwd if explicit]  candidates...
  // each candidate = tag(2) + address + port(16):
  //   tag 1 = host IPv4 (32 bits), 2 = public/srflx IPv4 (32), 3 = mDNS name
  //   (a random v4 UUID: 122 bits, the 6 fixed bits are not sent).
  // The bits are cut into 10-bit symbols (= exactly two base32 characters) and
  // protected by a Reed-Solomon code over GF(1024) with 4 check symbols, so a
  // code with up to 2 wrong characters, or 1 missing/extra character (plus 1
  // wrong one), is repaired automatically.
  // ---------------------------------------------------------------------------
  var NSYM = 4;
  var GF_EXP = new Array(2046), GF_LOG = new Array(1024);
  (function () {
    var x = 1, i;
    for (i = 0; i < 1023; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 1024) x ^= 0x409; // x^10 + x^3 + 1
    }
    for (i = 1023; i < 2046; i++) GF_EXP[i] = GF_EXP[i - 1023];
  }());
  function gmul(a, b) { return a && b ? GF_EXP[GF_LOG[a] + GF_LOG[b]] : 0; }
  function gdiv(a, b) { return a ? GF_EXP[(GF_LOG[a] + 1023 - GF_LOG[b]) % 1023] : 0; }
  function gpow2(e) { return GF_EXP[((e % 1023) + 1023) % 1023]; } // alpha^e
  var GEN = (function () { // product of (x - alpha^i), i = 0..NSYM-1, highest degree first
    var g = [1], i, j;
    for (i = 0; i < NSYM; i++) {
      var r = [], a = gpow2(i);
      for (j = 0; j <= g.length; j++) r.push((j < g.length ? g[j] : 0) ^ (j > 0 ? gmul(g[j - 1], a) : 0));
      g = r;
    }
    return g;
  }());
  function rsEncode(data) {
    var buf = data.concat([0, 0, 0, 0]), i, j;
    for (i = 0; i < data.length; i++) {
      var c = buf[i];
      if (c) for (j = 1; j < GEN.length; j++) buf[i + j] ^= gmul(GEN[j], c);
    }
    return data.concat(buf.slice(data.length));
  }
  function syndromes(w) {
    var S = [], j, k;
    for (j = 0; j < NSYM; j++) {
      var a = gpow2(j), v = 0;
      for (k = 0; k < w.length; k++) v = gmul(v, a) ^ w[k];
      S.push(v);
    }
    return S;
  }
  // Correct up to 2 symbol errors. Returns {w, pos:[...]} or null.
  function rsCorrect(w0) {
    var w = w0.slice(0), n = w.length, S = syndromes(w), k;
    if (!(S[0] | S[1] | S[2] | S[3])) return { w: w, pos: [] };
    var locs = [];
    // one error: S_j = e * X^j
    if (S[0] && gmul(S[1], S[1]) === gmul(S[0], S[2]) && gmul(S[2], S[2]) === gmul(S[1], S[3])) {
      var X = gdiv(S[1], S[0]), p = n - 1 - GF_LOG[X];
      if (S[1] && p >= 0 && p < n) { w[p] ^= S[0]; locs = [p]; }
    }
    if (!locs.length) {
      // two errors (Peterson): locator 1 + L1 x + L2 x^2
      var det = gmul(S[1], S[1]) ^ gmul(S[0], S[2]);
      if (!det) return null;
      var L1 = gdiv(gmul(S[2], S[1]) ^ gmul(S[0], S[3]), det);
      var L2 = gdiv(gmul(S[1], S[3]) ^ gmul(S[2], S[2]), det);
      var Xs = [];
      for (k = 0; k < n; k++) { // position k has X = alpha^(n-1-k); root of the locator at X^-1
        var xi = gpow2(-(n - 1 - k));
        if ((1 ^ gmul(L1, xi) ^ gmul(L2, gmul(xi, xi))) === 0) { Xs.push(gpow2(n - 1 - k)); locs.push(k); }
      }
      if (locs.length !== 2) return null;
      var e1 = gdiv(S[1] ^ gmul(S[0], Xs[1]), Xs[0] ^ Xs[1]);
      w[locs[0]] ^= e1;
      w[locs[1]] ^= S[0] ^ e1;
    }
    S = syndromes(w);
    if (S[0] | S[1] | S[2] | S[3]) return null;
    return { w: w, pos: locs };
  }

  // bit helpers
  function BitW() { this.b = []; }
  BitW.prototype.put = function (v, n) { for (var i = n - 1; i >= 0; i--) this.b.push(Math.floor(v / Math.pow(2, i)) % 2); };
  BitW.prototype.bytes = function (arr) { for (var i = 0; i < arr.length; i++) this.put(arr[i], 8); };
  function BitR(b) { this.b = b; this.i = 0; }
  BitR.prototype.left = function () { return this.b.length - this.i; };
  BitR.prototype.get = function (n) { var v = 0; for (var k = 0; k < n; k++) v = v * 2 + this.b[this.i++]; return v; };

  function uuidPack(addr) { // 122 bits of a v4 uuid, as 4-bit nibble list minus fixed bits
    var m = /^([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\.local$/i.exec(addr);
    if (!m) return null;
    var h = m.slice(1).join("").toLowerCase();
    if (h.charAt(12) !== "4" || "89ab".indexOf(h.charAt(16)) < 0) return null;
    return h;
  }
  function candOk(c) { return ip4bytes(c.addr) || uuidPack(c.addr); }
  // Pick the few candidates worth sending: one public (srflx) and one local.
  function pickCands(list) {
    var srflx = null, srflx6 = null, host4 = null, mdns = null, host6 = null;
    // best first: the browser ranks the main Wi-Fi/Ethernet adapter above VPNs etc.
    list = list.slice(0).sort(function (a, b) { return (b.pri || 0) - (a.pri || 0); });
    list.forEach(function (c) {
      if (c.type === "srflx" && !srflx && ip4bytes(c.addr)) srflx = c;
      if (c.type === "srflx" && !srflx6 && ip6bytes(c.addr)) srflx6 = c;
      if (c.type === "host" && !host4 && ip4bytes(c.addr)) host4 = c;
      if (c.type === "host" && !mdns && uuidPack(c.addr)) mdns = c;
      if (c.type === "host" && !host6 && ip6bytes(c.addr)) host6 = c;
    });
    var out = [];
    // a public address: IPv4 if there is one, else IPv6 (IPv6-only networks)
    if (srflx) out.push(srflx); else if (srflx6) out.push(srflx6);
    if (host4) out.push(host4); else if (mdns) out.push(mdns); else if (host6) out.push(host6);
    // An IPv6 address from the internet range (2000::/3) is public by itself, with
    // no NAT in the way, so it often connects where IPv4 can't. Sent as well.
    if (host6 && out.indexOf(host6) < 0 && isGlobal6(host6.addr) && out.length < 3) out.push(host6);
    return out;
  }
  function isGlobal6(a) { var b = ip6bytes(a); return !!b && (b[0] & 0xe0) === 0x20; }
  var CODE_VERSION = 2;
  // kind: 0 = invite (offer), 1 = reply (answer)
  // which: "all" (default) = a public and a local address; "noraw" = the same
  // but never a real local IPv4 (only the browser's private ".local" name);
  // "public" = only the public address (a local one only if there is no public
  // address at all). Local addresses only matter on the same network, and the
  // ".local" name alone is 25 characters, so leaving it out makes codes much shorter.
  // relay: also the relay (TURN) addresses, at the end. Only when the other game can
  // read them: older games reject a code with anything after the last address.
  function packCode(kind, slot, sdp, explicitCreds, which, no6, relay) {
    if (which === true) which = "noraw";
    var info = parseSdp(sdp);
    if (!info.fp || info.fp.length !== 32) throw new Error("no sha-256 fingerprint");
    var w = new BitW(), i;
    w.put(CODE_VERSION, 2);
    w.put(kind, 1);
    w.put(explicitCreds ? 1 : 0, 1);
    w.put(slot & 7, 3);
    w.bytes(info.fp);
    if (explicitCreds) {
      [info.ufrag, info.pwd].forEach(function (s) {
        w.put(s.length, 8);
        for (var q = 0; q < s.length; q++) w.put(s.charCodeAt(q) & 127, 7);
      });
    }
    var send = pickCands(which === "noraw" || which === "public" ? info.cands.filter(function (c) { return !(c.type === "host" && ip4bytes(c.addr)); }) : info.cands);
    if (which === "public" && send.length > 1 && send[0].type === "srflx") send = send.filter(function (c, k) { return k === 0 || (c.type === "host" && isGlobal6(c.addr)); });
    // no6: the other side has no IPv6, so ours would be no use to it
    if (no6 && send.length > 1) send = send.filter(function (c, k) { return k === 0 || !(c.type === "host" && isGlobal6(c.addr)); });
    // Replies carry the joiner's local address too: on the same Wi-Fi the host
    // can then reach the joiner directly, even when only one side can look up
    // the other's private ".local" name.
    var pubPort = -1;
    send.forEach(function (c) {
      var ip = ip4bytes(c.addr), ip6 = ip ? null : ip6bytes(c.addr);
      if (ip) {
        w.put(c.type === "srflx" ? 2 : 1, 2);
        w.bytes(ip);
      } else if (ip6) {
        w.put(0, 2); // escape: extended candidate
        w.put(c.type === "srflx" ? 1 : 2, 2); // 1 = public IPv6, 2 = local IPv6
        w.bytes(ip6);
      } else {
        var h = uuidPack(c.addr);
        w.put(3, 2);
        for (i = 0; i < 32; i++) {
          var nib = parseInt(h.charAt(i), 16);
          if (i === 12) continue; // version nibble "4"
          if (i === 16) w.put(nib & 3, 2); // variant: top bits are always 10
          else w.put(nib, 4);
        }
      }
      // most home routers keep the port, so a local candidate after the public
      // one usually just says "same port" (1 bit instead of 16)
      if (c.type === "srflx") {
        w.put(c.port, 16);
        pubPort = c.port;
      } else if (pubPort >= 0) {
        w.put(c.port === pubPort ? 1 : 0, 1);
        if (c.port !== pubPort) w.put(c.port, 16);
      } else {
        w.put(c.port, 16);
      }
    });
    if (relay) {
      var rseen = {}, rn = 0;
      info.relays.slice(0).sort(function (a, b) { return (b.pri || 0) - (a.pri || 0); }).forEach(function (c) {
        var ip = ip4bytes(c.addr), ip6 = ip ? null : ip6bytes(c.addr);
        if ((!ip && !ip6) || rseen[c.addr + ":" + c.port] || rn >= 2) return;
        rseen[c.addr + ":" + c.port] = true;
        rn++;
        w.put(0, 2); // escape: extended candidate
        w.put(3, 2); // 3 = relay
        w.put(ip6 ? 1 : 0, 1);
        w.bytes(ip || ip6);
        w.put(c.port, 16);
      });
    }
    while (w.b.length % 10) w.b.push(0);
    var data = [];
    for (i = 0; i < w.b.length; i += 10) {
      var v = 0;
      for (var k = 0; k < 10; k++) v = v * 2 + w.b[i + k];
      data.push(v);
    }
    return symbolsToCode(rsEncode(data));
  }
  function symbolsToCode(sym) {
    var out = "";
    sym.forEach(function (v) { out += B32.charAt(v >> 5) + B32.charAt(v & 31); });
    return group(out);
  }
  function normalize(code) {
    return String(code).toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/[IL]/g, "1").replace(/O/g, "0").replace(/U/g, "V");
  }
  // Parse the payload; null if it is not a well-formed code.
  function parsePayload(sym) {
    var bits = [], i, k;
    for (i = 0; i < sym.length; i++) for (k = 9; k >= 0; k--) bits.push((sym[i] >> k) & 1);
    var r = new BitR(bits);
    if (r.left() < 263) return null;
    if (r.get(2) !== CODE_VERSION) return { wrongVersion: true };
    var out = { kind: r.get(1), explicit: r.get(1), slot: r.get(3), fp: [], cands: [], relays: [] };
    for (i = 0; i < 32; i++) out.fp.push(r.get(8));
    if (out.explicit) {
      var take = function () {
        if (r.left() < 8) return null;
        var L = r.get(8), s = "";
        if (r.left() < L * 7) return null;
        for (var q = 0; q < L; q++) s += String.fromCharCode(r.get(7));
        return s;
      };
      out.ufrag = take();
      out.pwd = take();
      if (!out.ufrag || !out.pwd) return null;
    } else {
      var cr = deriveCreds(out.fp, out.slot);
      out.ufrag = cr.ufrag;
      out.pwd = cr.pwd;
    }
    var pubPort = -1;
    while (r.left() >= 2) {
      var save = r.i, tag = r.get(2), v6 = false;
      if (tag === 0) {
        // padding (fewer than 10 bits, all zero) or an extended candidate
        if (r.left() < 2) { r.i = save; break; }
        var sub = r.get(2);
        if (sub === 3) {
          // [v1.5] a relay address
          if (r.left() < 1) { r.i = save; break; }
          var r6 = r.get(1), rb = [];
          if (r.left() < (r6 ? 128 : 32) + 16) { r.i = save; break; }
          for (i = 0; i < (r6 ? 16 : 4); i++) rb.push(r.get(8));
          var rport = r.get(16);
          if (!rport) return null;
          out.relays.push({ type: "relay", addr: r6 ? ip6str(rb) : rb.join("."), port: rport });
          if (out.relays.length > 2) return null;
          continue;
        }
        if (sub !== 1 && sub !== 2 || r.left() < 128 + 1) { r.i = save; break; }
        tag = sub === 1 ? 2 : 1;
        v6 = true;
      }
      var addr;
      if (v6) {
        var bb = [];
        for (i = 0; i < 16; i++) bb.push(r.get(8));
        addr = ip6str(bb);
      } else if (tag === 3) {
        if (r.left() < 122) return null;
        var h = "";
        for (i = 0; i < 32; i++) {
          if (i === 12) h += "4";
          else if (i === 16) h += (8 + r.get(2)).toString(16);
          else h += r.get(4).toString(16);
        }
        addr = h.substr(0, 8) + "-" + h.substr(8, 4) + "-" + h.substr(12, 4) + "-" + h.substr(16, 4) + "-" + h.substr(20) + ".local";
      } else {
        if (r.left() < 32) return null;
        addr = [r.get(8), r.get(8), r.get(8), r.get(8)].join(".");
      }
      var port;
      if (tag !== 2 && pubPort >= 0) {
        if (!r.left()) return null;
        port = r.get(1) ? pubPort : r.left() >= 16 ? r.get(16) : 0;
      } else {
        if (r.left() < 16) return null;
        port = r.get(16);
      }
      if (tag === 2) pubPort = port;
      if (!port) return null;
      out.cands.push({ type: tag === 2 ? "srflx" : "host", addr: addr, port: port });
      if (out.cands.length > 3) return null;
    }
    // what is left is padding and must be zero (an extra consistency check)
    if (r.left() >= 10) return null;
    while (r.left()) if (r.get(1)) return null;
    return out;
  }
  function decodeChars(s, maxErr, mustHit) {
    if (s.length % 2 || s.length < 2 * (27 + NSYM)) return null;
    var sym = [], i;
    for (i = 0; i < s.length; i += 2) sym.push(B32.indexOf(s.charAt(i)) * 32 + B32.indexOf(s.charAt(i + 1)));
    var fixed = rsCorrect(sym);
    if (!fixed || fixed.pos.length > maxErr) return null;
    if (mustHit !== undefined && fixed.pos.length === 2 && fixed.pos.indexOf(mustHit) < 0) return null;
    var info = parsePayload(fixed.w.slice(0, fixed.w.length - NSYM));
    if (!info) return null;
    info.fixes = fixed.pos.length;
    info.pos = fixed.pos;
    info.code = symbolsToCode(fixed.w);
    return info;
  }
  function unpackCode(code) {
    var s = normalize(code), i, r;
    for (i = 0; i < s.length; i++) if (B32.indexOf(s.charAt(i)) < 0) throw new Error("That code has a character that can't be in a code.");
    if (!s.length) throw new Error("Type or paste a code first.");
    r = decodeChars(s, 2);
    if (!r) {
      // a missing or an extra character: try every position
      var found = {}, list = [], add = function (x, hit) {
        if (!x || x.wrongVersion) return;
        // the missing/extra character counts once (the filled-in gap may also
        // show up as a corrected symbol)
        x.fixes = x.pos.length + (hit !== undefined && x.pos.indexOf(hit) >= 0 ? 0 : 1);
        if (!found[x.code]) { found[x.code] = true; list.push(x); }
      };
      for (i = 0; i <= s.length; i++) add(decodeChars(s.slice(0, i) + "0" + s.slice(i), 2, i >> 1), i >> 1);
      for (i = 0; i < s.length; i++) add(decodeChars(s.slice(0, i) + s.slice(i + 1), 1));
      if (list.length === 1) r = list[0];
    }
    if (!r) throw new Error(s.length < 60 ? "That code looks too short. Check for missing parts." : "That code has too many typos to repair. Check it and try again.");
    if (r.wrongVersion) throw new Error("This code is from a different game version.");
    return r;
  }
  function buildSdp(info, setup) {
    var L = ["v=0", "o=- " + (1000 + info.slot) + " 2 IN IP4 127.0.0.1", "s=-", "t=0 0", "a=group:BUNDLE 0", "a=msid-semantic: WMS",
      "m=application 9 UDP/DTLS/SCTP webrtc-datachannel", "c=IN IP4 0.0.0.0"];
    info.cands.concat(info.relays || []).forEach(function (c, k) {
      var pri = c.type === "host" ? 2122260223 - k : c.type === "relay" ? 41885439 - k : 1686052607 - k;
      L.push("a=candidate:" + (k + 1) + " 1 udp " + pri + " " + c.addr + " " + c.port + " typ " + c.type + (c.type !== "host" ? " raddr 0.0.0.0 rport 0" : "") + " generation 0");
    });
    L.push("a=ice-ufrag:" + info.ufrag, "a=ice-pwd:" + info.pwd, "a=ice-options:trickle",
      "a=fingerprint:sha-256 " + info.fp.map(hex2).join(":"), "a=setup:" + setup, "a=mid:0", "a=sctp-port:5000", "a=max-message-size:262144");
    return L.join("\r\n") + "\r\n";
  }
  function setCreds(sdp, cr) {
    return sdp.replace(/a=ice-ufrag:\S+/g, "a=ice-ufrag:" + cr.ufrag).replace(/a=ice-pwd:\S+/g, "a=ice-pwd:" + cr.pwd);
  }
  function waitIce(pc, ms) {
    return new Promise(function (res) {
      if (pc.iceGatheringState === "complete") return res();
      var done = false, t, early = null;
      function fin() { if (done) return; done = true; clearTimeout(t); clearTimeout(early); res(); }
      pc.addEventListener("icegatheringstatechange", function () { if (pc.iceGatheringState === "complete") fin(); });
      // Once a public address AND a local one are known we have all we send; don't
      // wait for slow servers. [v1.5] On phones the local address (a ".local" name)
      // often comes AFTER the public one; finishing 0.7 s after the public one left
      // it out, and Same Wi-Fi then failed on routers that can't loop back to their
      // own public address. So wait for a local one too (2 s at most).
      // [v1.5] with a relay server, its address too (it can take a moment longer)
      var pub = false, local = false, soon = false, relay = !pc.__wantRelay;
      pc.addEventListener("icecandidate", function (e) {
        if (!e.candidate) return;
        var c = e.candidate.candidate;
        if (/ typ srflx /.test(c)) pub = true;
        if (/ typ host /.test(c)) local = true;
        if (/ typ relay /.test(c)) relay = true;
        if (pub && local && relay && !soon) { soon = true; clearTimeout(early); early = setTimeout(fin, 250); }
        else if ((pub || relay) && !early) early = setTimeout(fin, pc.__wantRelay ? 3000 : 2000);
      });
      t = setTimeout(fin, pc.__wantRelay ? Math.max(ms, 5000) : ms);
    });
  }
  // Apply our own description, trying derived credentials first.
  function setLocalWithCreds(pc, desc, slot, fpFromSdp) {
    var cr = deriveCreds(fpFromSdp, slot);
    var munged = { type: desc.type, sdp: setCreds(desc.sdp, cr) };
    return pc.setLocalDescription(munged).then(function () { return false; }, function () {
      return pc.setLocalDescription(desc).then(function () { return true; });
    });
  }

  var certPromise = null;
  function myCert() {
    if (!certPromise) {
      certPromise = RTCPeerConnection.generateCertificate ? RTCPeerConnection.generateCertificate({ name: "ECDSA", namedCurve: "P-256" }).catch(function () { return null; }) : Promise.resolve(null);
    }
    return certPromise;
  }
  function newPc(cert) {
    var cfg = { iceServers: ICE };
    if (cert) cfg.certificates = [cert];
    // [v1.6] the page opened with ?relaytest: links may ONLY go through the relay
    // (to see that the party server's relay works; does nothing without one)
    if (ICE !== STUN && typeof location !== "undefined" && /[?&]relaytest\b/.test(location.search)) cfg.iceTransportPolicy = "relay";
    var pc = new RTCPeerConnection(cfg);
    pc.__wantRelay = ICE !== STUN;
    // Connection timeline for "COPY CONNECTION DETAILS"
    var t0 = Date.now();
    pc.__log = [];
    var note = function (s) { if (pc.__log.length < 40) pc.__log.push(((Date.now() - t0) / 1000).toFixed(1) + "s " + s); };
    pc.addEventListener("iceconnectionstatechange", function () {
      note("ice " + pc.iceConnectionState);
      if (pc.iceConnectionState === "connected" || pc.iceConnectionState === "disconnected" || pc.iceConnectionState === "failed") snapStats(pc, note);
    });
    pc.addEventListener("connectionstatechange", function () { note("conn " + pc.connectionState); });
    pc.addEventListener("signalingstatechange", function () { note("sig " + pc.signalingState); });
    pc.addEventListener("datachannel", function () { note("channel offered"); });
    return pc;
  }
  function candKind(c) {
    if (!c) return "?";
    var a = c.address || c.ip || "";
    return (c.candidateType || "?") + "/" + (c.protocol || "") + (/\.local$/.test(a) ? "/mdns" : a.indexOf(":") >= 0 ? "/v6" : a ? "/v4" : "") + ":" + (c.port || "");
  }
  function snapStats(pc, note) {
    if (!pc.getStats) return;
    pc.getStats().then(function (st) {
      var cands = {}, pairs = [], dtls = "";
      st.forEach(function (v) {
        if (v.type === "local-candidate" || v.type === "remote-candidate") cands[v.id] = v;
        if (v.type === "transport") dtls = (v.dtlsState || "") + (v.selectedCandidatePairId ? " sel" : "");
      });
      st.forEach(function (v) {
        if (v.type === "candidate-pair" && pairs.length < 6) pairs.push(candKind(cands[v.localCandidateId]) + ">" + candKind(cands[v.remoteCandidateId]) + " " + v.state + (v.nominated ? "*" : "") + " q" + (v.requestsSent || 0) + "/r" + (v.responsesReceived || 0) + "/in" + (v.requestsReceived || 0));
      });
      note("dtls " + dtls + " | " + (pairs.join("; ") || "no pairs"));
    }, function () {});
  }

  // Codes are typed by hand, so the two sides start connecting minutes apart.
  // Chrome gives up 15 s after it starts, but across the internet both routers
  // only let the link through while BOTH sides are trying at the same time. So
  // the remote addresses are handed to the browser again every 9 s (as "new"
  // candidates, which restarts its checks) until the link opens or "ms" runs
  // out. pc.__trying is true meanwhile, pc.__gaveUp once it has run out.
  function keepTrying(pc, cands, ms, now) {
    var t0 = Date.now(), n = 0, timer = null;
    pc.__trying = true;
    pc.__gaveUp = false;
    var linked = function () { return pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed"; };
    var tick = function () {
      if (pc.signalingState === "closed" || pc.connectionState === "closed") { pc.__trying = false; return; }
      if (linked()) { pc.__trying = false; return; }
      if (Date.now() - t0 > ms) { pc.__trying = false; pc.__gaveUp = true; return; }
      n++;
      cands.forEach(function (c, k) {
        var pri = (c.type === "host" ? 2122260223 : c.type === "relay" ? 41885439 : 1686052607) - k - n * 4;
        var line = "candidate:" + (100 + n * 6 + k) + " 1 udp " + pri + " " + c.addr + " " + c.port + " typ " + c.type + (c.type !== "host" ? " raddr 0.0.0.0 rport 0" : "") + " generation 0";
        try { pc.addIceCandidate({ candidate: line, sdpMid: "0", sdpMLineIndex: 0 }).catch(function () {}); } catch (e) {}
      });
      if (pc.__log && pc.__log.length < 40 && n % 5 === 1) pc.__log.push(((Date.now() - t0) / 1000).toFixed(0) + "s retry " + n);
      timer = setTimeout(tick, 9000);
    };
    if (now) tick(); else timer = setTimeout(tick, 9000);
    pc.addEventListener("iceconnectionstatechange", function () { if (linked()) { pc.__trying = false; clearTimeout(timer); } });
  }

  // Host side: create an invite for the next player.
  function createInvite(slot, opts) {
    slot = slot & 7; // 3 bits on the wire
    opts = opts || {};
    return myCert().then(function (cert) {
      var pc = newPc(cert);
      var ch = pc.createDataChannel("dash", { ordered: true });
      // messages that arrive before the game hooks the channel up are kept, not lost
      ch.__buf = [];
      ch.onmessage = function (e) { ch.__buf.push(e); };
      return pc.createOffer().then(function (offer) {
        var fp = parseSdp(offer.sdp).fp;
        return setLocalWithCreds(pc, offer, slot, fp);
      }).then(function (explicit) {
        return waitIce(pc, 4000).then(function () {
          var sdp = pc.localDescription.sdp;
          // Same Wi-Fi mode off: just the public address (the joiner adds its
          // local one if it turns out to be on the same network)
          return { pc: pc, channel: ch, code: packCode(0, slot, sdp, explicit, opts.noRawLocal ? "public" : "all", false, !!opts.relay), rawLocal: /typ host/.test(sdp) && parseSdp(sdp).cands.some(function (c) { return c.type === "host" && ip4bytes(c.addr); }) };
        });
      });
    });
  }
  // Joiner side: read an invite, return a reply code.
  function acceptInvite(code, opts) {
    opts = opts || {};
    var info;
    try { info = unpackCode(code); } catch (e) { return Promise.reject(e); }
    if (info.kind !== 0) return Promise.reject(new Error("That is a reply code. Paste the host's invite code here."));
    return myCert().then(function (cert) {
      var pc = newPc(cert);
      var chP = new Promise(function (res) {
        pc.ondatachannel = function (e) {
          var c = e.channel;
          c.__buf = [];
          c.onmessage = function (ev) { c.__buf.push(ev); }; // kept until the game hooks it up
          res(c);
        };
      });
      // The host's addresses are held back until this side has found its own. With
      // them in the offer, the checks start at once, and if one gets through before
      // the address server (STUN) answers (same computer, or a router that loops back
      // to its own public address), Chrome stops looking and the reply goes out with
      // no public address. The reply has to reach the host before a link can open
      // anyway, so starting the checks a moment later costs nothing.
      return pc.setRemoteDescription({ type: "offer", sdp: buildSdp({ slot: info.slot, cands: [], relays: [], ufrag: info.ufrag, pwd: info.pwd, fp: info.fp }, "actpass") }).then(function () {
        return pc.createAnswer();
      }).then(function (ans) {
        var fp = parseSdp(ans.sdp).fp;
        return setLocalWithCreds(pc, ans, info.slot, fp);
      }).then(function (explicit) {
        return waitIce(pc, 4000).then(function () {
          keepTrying(pc, info.cands.concat(info.relays), 15 * 60 * 1000, true); // until the host types the reply in
          // The reply carries this computer's local address only when it can
          // help: the host sent a local address, has no public one, or has the
          // same public address as us (= the same network).
          // ([2026-12-13] all of this side's public addresses are compared: the first one
          // found is sometimes IPv6, which never matched the host's IPv4, so players on the
          // same network got a reply without the local address and couldn't link)
          var sdp = pc.localDescription.sdp, mine = parseSdp(sdp).cands, myPubs = [], theirPub = null, theirLocal = false;
          mine.forEach(function (c) { if (c.type === "srflx") myPubs.push(c.addr); });
          info.cands.forEach(function (c) { if (c.type === "srflx") theirPub = c.addr; else theirLocal = true; });
          var localToo = theirLocal || !theirPub || !myPubs.length || myPubs.indexOf(theirPub) >= 0;
          var they6 = info.cands.some(function (c) { return c.addr.indexOf(":") >= 0; });
          // ([v1.5] relay addresses only to a game that can read them: it sent some, or
          // the party server says so)
          return { pc: pc, channelPromise: chP, slot: info.slot, fixes: info.fixes, fixedCode: info.code, code: packCode(1, info.slot, sdp, explicit, localToo ? "all" : "public", !they6, info.relays.length > 0 || !!opts.relay) };
        });
      });
    });
  }
  // Host side: finish the link with the joiner's reply.
  function acceptReply(pc, slot, code) {
    var info;
    try { info = unpackCode(code); } catch (e) { return Promise.reject(e); }
    if (info.kind !== 1) return Promise.reject(new Error("That is an invite code. Paste the other player's reply code here."));
    if (info.slot !== (slot & 7)) return Promise.reject(new Error("That reply belongs to a different invite. Use the reply made from the invite shown here."));
    if (pc.signalingState !== "have-local-offer") return Promise.reject(new Error("This invite was already used. Press NEW CODE, send the new invite, and use the reply made from it."));
    return pc.setRemoteDescription({ type: "answer", sdp: buildSdp(info, "active") }).then(function () {
      keepTrying(pc, info.cands.concat(info.relays), 50 * 1000);
      return { fixes: info.fixes, fixedCode: info.code };
    });
  }
  window.DashNet = {
    supported: typeof RTCPeerConnection !== "undefined",
    // [v1.5] the relay (TURN) logins from the party server
    setIce: function (servers) {
      ICE = servers && servers.length ? STUN.concat(servers) : STUN;
    },
    hasRelay: function () { return ICE !== STUN; },
    createInvite: createInvite,
    acceptInvite: acceptInvite,
    acceptReply: acceptReply,
    _pack: packCode,
    _unpack: unpackCode,
    // Chrome hides local network addresses behind random ".local" names unless
    // the page has camera/microphone permission. Asking once (and stopping the
    // microphone straight away) makes new invites carry the real local address,
    // which fixes same-Wi-Fi play when ".local" names can't be looked up.
    unlockLocal: function () {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve(false);
      return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
        st.getTracks().forEach(function (t) { t.stop(); });
        return true;
      }, function () { return false; });
    },
    // Connection details to send to whoever is debugging.
    report: function (pc, myCode, theirCode) {
      var lines = ["DASH net report", navigator.userAgent];
      var desc = function (label, code) {
        try {
          var r = unpackCode(code);
          lines.push(label + ": " + r.cands.map(function (c) { return c.type + "/" + (/\.local$/.test(c.addr) ? "mdns" : c.addr.indexOf(":") >= 0 ? "ipv6" : /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(c.addr) ? "lan4" : "ipv4") + ":" + c.port; }).join(" ") + (r.explicit ? " explicit" : ""));
        } catch (e) { lines.push(label + ": unreadable"); }
      };
      desc("mine", myCode);
      desc("theirs", theirCode);
      if (pc && pc.localDescription) {
        lines.push("all mine: " + parseSdp(pc.localDescription.sdp).cands.map(function (c) { return c.type + "/" + (/\.local$/.test(c.addr) ? "mdns" : c.addr.indexOf(":") >= 0 ? "v6" : "v4") + "@" + c.pri; }).join(" "));
      }
      if (!pc || !pc.getStats) return Promise.resolve(lines.join("\n"));
      lines.push("states: " + pc.signalingState + " " + pc.iceGatheringState + " " + pc.iceConnectionState + " " + pc.connectionState);
      if (pc.__log) lines.push("timeline: " + pc.__log.join(" | "));
      return pc.getStats().then(function (st) {
        var cands = {};
        st.forEach(function (v) { if (v.type === "local-candidate" || v.type === "remote-candidate") cands[v.id] = v; });
        st.forEach(function (v) {
          if (v.type === "candidate-pair") {
            var l = cands[v.localCandidateId] || {}, r = cands[v.remoteCandidateId] || {};
            lines.push("pair " + (l.candidateType || "?") + "/" + (l.protocol || "") + " -> " + (r.candidateType || "?") + (r.address && /\.local$/.test(r.address) ? "(mdns)" : "") + " " + v.state + " req" + (v.requestsSent || 0) + " resp" + (v.responsesReceived || 0));
          }
        });
        return lines.join("\n");
      }, function () { return lines.join("\n"); });
    },
    // What a code says about a player's network (for connection-trouble hints).
    describe: function (code) {
      try {
        var r = unpackCode(code), pub = null, local = false;
        r.cands.forEach(function (c) { if (c.type === "srflx") pub = c.addr; else local = true; });
        return { pub: pub, local: local, relay: r.relays.length > 0 };
      } catch (e) {
        return null;
      }
    },
    check: function (code) {
      try {
        var r = unpackCode(code);
        return { ok: true, fixes: r.fixes, kind: r.kind };
      } catch (e) {
        return { ok: false, msg: e.message };
      }
    },
    _sdp: buildSdp,
    _rs: { encode: rsEncode, correct: rsCorrect }
  };
}());



/* ======================================================================
 * DKMP: a game's multiplayer connection (from DASH Parkour)
 *
 *   var net = DKMP.session({
 *     state: {},                  // optional: an object of the game's own to keep the
 *                                 // connection on (links, isHost, myId, active, invite,
 *                                 // join...). DASH passes its MP object.
 *     onMessage: function (m, fromId, link) {},  // every message (m.t: its kind)
 *     onLinkLost: function (link) {},            // a link closed or went silent for 8 s
 *     onJoined: function (link, inv) {},         // host: a joiner's link opened
 *     onConnected: function (link, r) {},        // joiner: the link to the host opened
 *     toast: function (text) {},                 // something to tell the player
 *     ...the rest: see the cfg notes in the code below
 *   });
 *
 * One host; everyone else links to the host, which passes their messages on to the
 * others (its own game decides what to do with each one too).
 *
 * The party list, joining through it, invites and share links:
 *   var SRV = DKMP.partyServer(net, { app: "mygame", shareUrl: "...", ... });
 *
 * Chat and moderation (see "CHAT AND MODERATION" below for each one's cfg):
 *   DKMP.filter                 bad words, links and personal info as ###
 *   DKMP.rules({ key })         the rules' text, and whether this device agreed
 *   DKMP.typing                 typing for games drawn on a canvas: the chat line
 *                               (cursor, history), short fields, held keys, and
 *                               invisible boxes that bring up a phone's keyboard
 *   DKMP.accounts({ game })     the website's D&K accounts: signed in, staff,
 *                               /report, bug reports, bans
 *   DKMP.chat({ state, net })   the chat lines; send() and receive()
 *   DKMP.commands({ chat, ... }) /rules, /commands, /report, /bugreport, /kick,
 *                               /ban, /tempban, /unban, and the game's own
 *   chat.useCommands(commands)  (so a line typed in the chat can be a command)
 * ====================================================================== */
(function () {
  "use strict";
  var VERSION = 1;

  // ---------------- messages as bytes ----------------
  // [DASH v1.6] Messages as bytes (pack / unpack), only between games that both
  // have this (cv 3). Each value starts with a byte saying what it is: 0-127 is
  // that number; numbers with 1-3 decimals are sent as whole numbers; common names
  // and words are one byte (from the lists below; any other name is sent as text).
  // NEVER CHANGE THESE LISTS without a new cv: a game reads them by position, and one
  // with a shorter list drops a whole bundle that uses a number it doesn't know.
  // (A game may pass lists of its own, the same in every copy of that game.)
  var BASE_KEYS = ["t", "ts", "id", "dl", "un", "ol", "adm", "dm", "in", "spc", "sid", "ses", "lv", "fb", "rs", "lf", "bf", "x", "y", "vx", "vy", "w", "h", "r", "vw", "vh", "hf", "m", "d", "spn", "sw", "gr", "sk", "br", "af", "pv", "pt", "ch", "pz", "fz", "ay", "sg", "md", "sp", "nt", "to", "iv", "giv", "rb", "bm", "bi", "src", "e", "b", "n", "ec", "st", "ca", "at", "cs", "tg", "k", "dir", "rtt", "on", "mode", "lives", "ms", "c", "p", "you", "hcv", "unlock", "cv"];
  var BASE_WORDS = ["st", "wld", "fx", "hb", "hbr", "chat", "sys", "die", "away", "gate", "count", "go", "rdy", "mode", "linked", "race", "closed", "open", "idle", "jumping", "falling", "attack", "s", "d", "", "digitsofpi", "kineto"];
  var TE = typeof TextEncoder !== "undefined" ? new TextEncoder() : null,
    TD = typeof TextDecoder !== "undefined" ? new TextDecoder() : null;
  var utf8 = function (str) {
    if (TE) {
      return TE.encode(str);
    }
    var b = unescape(encodeURIComponent(str)),
      a = [];
    for (var i = 0; i < b.length; i++) {
      a.push(b.charCodeAt(i));
    }
    return a;
  };
  var utf8Read = function (u) {
    if (TD) {
      return TD.decode(u);
    }
    var s = "";
    for (var i = 0; i < u.length; i++) {
      s += String.fromCharCode(u[i]);
    }
    return decodeURIComponent(escape(s));
  };
  var makePacker = function (keys, words) {
    var BK = keys || BASE_KEYS,
      BS = words || BASE_WORDS;
    var BKI = {},
      BSI = {};
    BK.forEach(function (k, i) {
      BKI[k] = i;
    });
    BS.forEach(function (k, i) {
      BSI[k] = i;
    });
    var packNum = function (o, n) {
      // (a whole number 0 or more, up to 2^53)
      while (n >= 128) {
        o.push(n % 128 + 128);
        n = Math.floor(n / 128);
      }
      o.push(n);
    };
    var packZz = function (o, n) {
      packNum(o, n >= 0 ? n * 2 : -n * 2 - 1);
    };
    var packStr = function (o, str) {
      var b = utf8(str);
      packNum(o, b.length);
      for (var i = 0; i < b.length; i++) {
        o.push(b[i]);
      }
    };
    var packVal = function (o, v, depth) {
      if (v === null || v === undefined || typeof v === "number" && !isFinite(v)) {
        o.push(0x8b); // (as JSON: null)
        return;
      }
      if (v === true || v === false) {
        o.push(v ? 0x89 : 0x8a);
        return;
      }
      if (typeof v === "number") {
        if (Math.floor(v) === v && Math.abs(v) < 4e15) {
          if (v >= 0 && v < 128) {
            o.push(v);
          } else {
            o.push(0x80);
            packZz(o, v);
          }
          return;
        }
        for (var sc = 10, tag = 0x81; sc <= 1000; sc *= 10, tag++) {
          var r = Math.round(v * sc);
          if (r / sc === v && Math.abs(r) < 4e15) {
            o.push(tag);
            packZz(o, r);
            return;
          }
        }
        o.push(0x84);
        var fb = new Uint8Array(8);
        new DataView(fb.buffer).setFloat64(0, v, true);
        for (var fi = 0; fi < 8; fi++) {
          o.push(fb[fi]);
        }
        return;
      }
      if (typeof v === "string") {
        if (BSI.hasOwnProperty(v)) {
          o.push(0x86, BSI[v]);
        } else {
          o.push(0x85);
          packStr(o, v);
        }
        return;
      }
      if (depth > 8 || typeof v !== "object") {
        o.push(0x8b);
        return;
      }
      if (Array.isArray(v)) {
        o.push(0x87);
        packNum(o, v.length);
        for (var ai = 0; ai < v.length; ai++) {
          packVal(o, v[ai], depth + 1);
        }
        return;
      }
      var ks = [];
      for (var k in v) {
        if (Object.prototype.hasOwnProperty.call(v, k) && v[k] !== undefined && typeof v[k] !== "function") {
          ks.push(k);
        }
      }
      o.push(0x88);
      packNum(o, ks.length);
      for (var ki = 0; ki < ks.length; ki++) {
        if (BKI.hasOwnProperty(ks[ki])) {
          o.push(BKI[ks[ki]]);
        } else {
          o.push(0xff);
          packStr(o, ks[ki]);
        }
        packVal(o, v[ks[ki]], depth + 1);
      }
    };
    var pack = function (list) {
      var o = [0xdb, 1];
      for (var i = 0; i < list.length; i++) {
        packVal(o, list[i], 0);
      }
      return new Uint8Array(o);
    };
    // (null: not one of ours, or broken)
    var unpack = function (buf) {
      try {
        var u = new Uint8Array(buf),
          pos = 2;
        if (u.length < 3 || u[0] !== 0xdb || u[1] !== 1) {
          return null;
        }
        var rn = function () {
          var n = 0,
            mul = 1,
            b;
          do {
            if (pos >= u.length || mul > 1e16) {
              throw 0;
            }
            b = u[pos++];
            n += (b & 127) * mul;
            mul *= 128;
          } while (b & 128);
          return n;
        };
        var rz = function () {
          var n = rn();
          return n % 2 ? -(n + 1) / 2 : n / 2;
        };
        var rs = function () {
          var len = rn();
          if (len > 8192 || pos + len > u.length) {
            throw 0;
          }
          var s = utf8Read(u.subarray(pos, pos + len));
          pos += len;
          return s;
        };
        var rv = function (d) {
          if (d > 9 || pos >= u.length) {
            throw 0;
          }
          var t = u[pos++];
          if (t < 128) {
            return t;
          }
          if (t === 0x80) {
            return rz();
          }
          if (t >= 0x81 && t <= 0x83) {
            return rz() / (t === 0x81 ? 10 : t === 0x82 ? 100 : 1000);
          }
          if (t === 0x84) {
            if (pos + 8 > u.length) {
              throw 0;
            }
            var f = new DataView(u.buffer, u.byteOffset + pos, 8).getFloat64(0, true);
            pos += 8;
            return f;
          }
          if (t === 0x85) {
            return rs();
          }
          if (t === 0x86) {
            if (pos >= u.length || u[pos] >= BS.length) {
              throw 0;
            }
            return BS[u[pos++]];
          }
          if (t === 0x87) {
            var n = rn(),
              a = [];
            if (n > 4096) {
              throw 0;
            }
            for (var i = 0; i < n; i++) {
              a.push(rv(d + 1));
            }
            return a;
          }
          if (t === 0x88) {
            var n2 = rn(),
              ob = {};
            if (n2 > 256) {
              throw 0;
            }
            for (var j = 0; j < n2; j++) {
              if (pos >= u.length) {
                throw 0;
              }
              var kb = u[pos++],
                key;
              if (kb === 0xff) {
                key = rs();
              } else if (kb < BK.length) {
                key = BK[kb];
              } else {
                throw 0;
              }
              var val = rv(d + 1);
              if (key !== "__proto__" && key !== "constructor" && key !== "prototype") {
                ob[key] = val;
              }
            }
            return ob;
          }
          if (t === 0x89 || t === 0x8a) {
            return t === 0x89;
          }
          if (t === 0x8b) {
            return null;
          }
          throw 0;
        };
        var list = [];
        while (pos < u.length && list.length < 64) {
          list.push(rv(0));
        }
        return list;
      } catch (e) {
        return null;
      }
    };
    return { pack: pack, unpack: unpack };
  };

  // ---------------- codes ----------------
  // Code fields: capitals, with a space after every 5 characters (typed for you).
  var formatCode = function (v) {
    var raw = String(v || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
    var out = raw.replace(/(.{5})/g, "$1 ");
    return raw.length >= 200 ? out.replace(/ $/, "") : out;
  };
  // Live check while a code is typed (kind: 0 invite, 1 reply). null: too short to say;
  // else {tone: "warn" | "ok" | "wait", t: the line to show}
  var codeStatus = function (v, kind) {
    var DN = window.DashNet;
    var len = String(v || "").replace(/[^0-9a-z]/gi, "").length;
    if (!(len >= 20 && DN && DN.check)) {
      return null;
    }
    var c = DN.check(v);
    if (c.ok && c.kind !== kind) {
      return { tone: "warn", t: kind === 0 ? "That is a reply code - paste the host's invite code here." : "That is an invite code - paste the other player's reply here." };
    }
    if (c.ok) {
      return { tone: "ok", t: c.fixes ? "Code OK - " + (c.fixes === 1 ? "1 typo" : c.fixes + " typos") + " will be fixed automatically" : "Code OK" };
    }
    return { tone: "wait", t: len < 60 ? "Keep typing..." : "This doesn't read as a code yet - check for typos or missing parts" };
  };
  // Explain a failed connection from what the two codes say about the networks.
  var whyNoLink = function (myCode, theirCode) {
    var me = window.DashNet.describe(myCode) || {},
      them = window.DashNet.describe(theirCode) || {};
    if (!me.pub && !them.pub) {
      return "Neither network gave the game a public address. Both networks may block direct connections. Try one player on a phone hotspot.";
    }
    if (!me.pub) {
      return "Your network didn't give the game a public address, so the other player can't reach you. Try your phone's hotspot, or let the other player host.";
    }
    if (!them.pub) {
      return "Their network didn't give the game a public address. They could try a phone hotspot, or be the host instead.";
    }
    if (me.pub === them.pub) {
      return "You are both on the same network, and this router doesn't pass direct links between its own devices. Try one player on a phone hotspot.";
    }
    return "Your two networks couldn't open a direct link. Some routers and school or work networks block it. Try a different network for one player, like a phone hotspot.";
  };
  var NO_RTC = "This browser can't make peer-to-peer connections (WebRTC is unavailable).";

  // ---------------- a game's connection ----------------
  var session = function (cfg) {
    cfg = cfg || {};
    var S = cfg.state || {};
    var dflt = { active: false, isHost: false, myId: 0, links: [], nextSlot: 1, invite: null, join: null };
    for (var dk in dflt) {
      if (S[dk] === undefined) {
        S[dk] = dflt[dk];
      }
    }
    var P = makePacker(cfg.keys, cfg.words);
    // cfg.cv: the protocol this game speaks (3: bundles through the relay)
    var CV = cfg.cv === undefined ? 3 : cfg.cv;
    var toast = function (t) {
      if (cfg.toast) {
        cfg.toast(t);
      }
    };
    // cfg.atRest(state): a player who isn't moving (their state needn't be re-sent)
    var atRest = cfg.atRest || function (full) {
      return !full.vx && !full.vy;
    };
    // cfg.noRelay: kinds of message the host keeps to itself (doesn't pass on)
    var noRelay = {};
    (cfg.noRelay || ["hi", "bye", "kick"]).forEach(function (k) {
      noRelay[k] = true;
    });
    var api = { state: S, version: VERSION };

    // [DASH v1.6] a relayed link to a game that reads them: everything goes in bundles
    var sendRaw = function (link, obj) {
      if (!link) {
        return;
      }
      if (link.bPend || bundling(link)) {
        if (typeof obj === "string") {
          try {
            obj = JSON.parse(obj);
          } catch (e) {
            return;
          }
        }
        bundleFlush(link, Date.now(), obj);
        return;
      }
      if (link.ch && link.ch.readyState === "open") {
        try {
          link.ch.send(typeof obj === "string" ? obj : JSON.stringify(obj));
        } catch (e) {}
      }
    };
    // [DASH v1.6] Less data through the relay (the free one has a small monthly amount).
    // On a relayed link to a game that can read them (cv 3):
    //  - one packet 15 times a second carries the newest state of every player and
    //    the world (each packet also costs ~90 bytes of wrapping, so one per player
    //    and one per world update added up). Other messages go at once (with
    //    whatever was waiting, in order).
    //  - a state (of a player at rest) or world that hasn't changed isn't sent
    //    again, except 3 times a second (so they don't look paused). When it changes again, the last
    //    unchanged one goes first ("ol": not news, so the timing isn't thrown off),
    //    so the other game sees the moment it started to move.
    //  - it's packed as bytes, not text (pack): about a third of the size.
    // Direct links (free) are as before.
    var bundling = function (link) {
      return !!(link && link.relayed && link.cv >= 3 && link.ch && link.ch.readyState === "open");
    };
    var bundleLater = function (link, now) {
      link.bPend = true;
      if (link.bAt === undefined) {
        link.bAt = now - 66;
      }
      if (!link.bTimer) {
        link.bTimer = setTimeout(function () {
          link.bTimer = null;
          bundleFlush(link, Date.now(), null);
        }, Math.max(0, 66 - (now - link.bAt)));
      }
    };
    // the same as the last state sent on this link, apart from the time
    var stSame = function (link, src, full) {
      var e = link.stc && link.stc[src];
      if (!e) {
        return false;
      }
      var b = e.base,
        k;
      for (k in full) {
        if (k !== "ts" && full[k] !== undefined && full[k] !== b[k]) {
          return false;
        }
      }
      for (k in b) {
        if (k !== "ts" && b[k] !== undefined && full[k] === undefined) {
          return false;
        }
      }
      return true;
    };
    var objCopy = function (o) {
      var c = {};
      for (var k in o) {
        c[k] = o[k];
      }
      return c;
    };
    var wldKey = function (w) {
      var c = objCopy(w);
      delete c.ts;
      return JSON.stringify(c);
    };
    var bundleFlush = function (link, now, extra) {
      var out = [],
        k,
        left = false;
      if (link.bst) {
        var keep = link.bKeep || (link.bKeep = {}),
          idle = link.bIdle || (link.bIdle = {});
        for (k in link.bst) {
          var full = link.bst[k],
            src = +k,
            same = atRest(full) && stSame(link, src, full);
          if (same && now - (keep[src] || 0) < 300) {
            idle[src] = full;
            continue;
          }
          if (idle[src] && !same) {
            var pre = objCopy(stEncode(link, src, idle[src], now));
            pre.ol = 1;
            out.push(pre);
          }
          idle[src] = null;
          out.push(stEncode(link, src, full, now));
          keep[src] = now;
        }
        link.bst = null;
      }
      if (link.bw) {
        link.wAcc = Math.min(1.5, (link.wAcc || 0) + (now - link.bAt) / 100);
        if (link.wAcc >= 1) {
          link.wAcc -= 1;
          var wk = link.bwKey || (link.bwKey = {}),
            wkeep = link.bwKeep || (link.bwKeep = {}),
            widle = link.bwIdle || (link.bwIdle = {});
          for (k in link.bw) {
            var w = link.bw[k],
              key = wldKey(w);
            if (key === wk[k] && now - (wkeep[k] || 0) < 300) {
              widle[k] = w;
              continue;
            }
            if (widle[k] && key !== wk[k]) {
              out.push(widle[k]);
            }
            widle[k] = null;
            wk[k] = key;
            wkeep[k] = now;
            out.push(w);
          }
          link.bw = null;
        } else {
          left = true;
        }
      }
      link.bAt = now;
      if (extra) {
        out.push(extra);
      }
      link.bPend = left;
      if (out.length && link.ch && link.ch.readyState === "open") {
        try {
          link.ch.send(P.pack(out));
        } catch (e) {}
      }
      if (left) {
        bundleLater(link, now);
      }
    };
    // Send to everyone (host: all joiners, joiner: the host, who passes it on).
    // ("wld": the shared world. A link going through the relay gets it half as often.)
    var broadcast = function (obj, exceptId) {
      var s = JSON.stringify(obj);
      var now = Date.now();
      for (var i = 0; i < S.links.length; i++) {
        var lk = S.links[i];
        if (lk.id !== exceptId) {
          if (obj.t === "wld" && bundling(lk)) {
            (lk.bw || (lk.bw = {}))[obj.src === undefined ? 0 : obj.src] = obj;
            bundleLater(lk, now);
            continue;
          }
          if (lk.bPend || bundling(lk)) {
            sendRaw(lk, obj);
            continue;
          }
          if (obj.t === "wld" && lk.relayed) {
            if (now - (lk.lastWld || 0) < 95) {
              continue;
            }
            lk.lastWld = now;
          }
          sendRaw(lk, s);
        }
      }
    };
    // [DASH v1.6] less data: a game that says it can (cv 2) gets a player's full state
    // ("st") now and then (every 3 s, and first), and in between only what changed since
    // the last one it was sent ("dl"; "un" lists what went away). The channel is reliable
    // and in order, so nothing is missed. Older games still get every state in full. A
    // link going through the relay also gets them 15 times a second instead of 30.
    var stEncode = function (link, src, full, now) {
      if (!(link.cv >= 2)) {
        return full;
      }
      var c = link.stc || (link.stc = {});
      var e = c[src];
      if (!e || now - e.at > 3000) {
        c[src] = { base: full, at: now };
        return full;
      }
      var d = { t: "st", dl: 1, id: full.id, ts: full.ts },
        un = null,
        k;
      for (k in full) {
        if (full[k] !== undefined && full[k] !== e.base[k]) {
          d[k] = full[k];
        }
      }
      for (k in e.base) {
        if (e.base[k] !== undefined && full[k] === undefined) {
          (un || (un = [])).push(k);
        }
      }
      if (un) {
        d.un = un;
      }
      e.base = full;
      return d;
    };
    // a state as it came in, made whole again (null: a change with nothing to apply it to yet)
    var stMerge = function (m) {
      var have = S.stIn || (S.stIn = {});
      if (m.dl) {
        var b = have[m.id];
        if (!b) {
          return null;
        }
        var o = {},
          k;
        for (k in b) {
          o[k] = b[k];
        }
        for (k in m) {
          if (k !== "dl" && k !== "un") {
            o[k] = m[k];
          }
        }
        if (m.un) {
          for (var i = 0; i < m.un.length; i++) {
            delete o[m.un[i]];
          }
        }
        m = o;
      }
      have[m.id] = m;
      return m;
    };
    // send a player's state to one link (if it's due on that link)
    var sendStateTo = function (link, src, full, now) {
      if (S.inOld) {
        // [DASH v1.6] a state re-sent so the moment they started moving is known (see bundleFlush)
        if (bundling(link)) {
          (link.bIdle || (link.bIdle = {}))[src] = full;
        } else if (link.cv >= 3) {
          var pre = objCopy(stEncode(link, src, full, now));
          pre.ol = 1;
          sendRaw(link, pre);
        }
        return;
      }
      if (bundling(link)) {
        (link.bst || (link.bst = {}))[src] = full;
        bundleLater(link, now);
        return;
      }
      var due = link.relayed ? 62 : 0;
      var lt = link.stSent || (link.stSent = {});
      if (due && now - (lt[src] || 0) < due) {
        return;
      }
      lt[src] = now;
      sendRaw(link, stEncode(link, src, full, now));
    };
    // [DASH v1.6] bot protection: the host drops a joiner that floods it (far more
    // messages than any game sends: a broken or hostile one), and passes on at most 5
    // chat lines every 8 s from one player (the rest are dropped), each cut to 200
    // characters. cfg.onFloodCut(link): say so.
    var flooding = function (link, m) {
      var now = Date.now();
      var f = link.flood || (link.flood = { at: now, n: 0, chat: [] });
      if (now - f.at > 1000) {
        f.at = now;
        f.n = 0;
      }
      f.n++;
      if (f.n > 240) {
        if (!link.floodCut) {
          link.floodCut = true;
          if (cfg.onFloodCut) {
            cfg.onFloodCut(link);
          }
          try {
            link.ch.close();
          } catch (e) {}
        }
        return true;
      }
      if (m.t === "chat") {
        f.chat = f.chat.filter(function (t) {
          return now - t < 8000;
        });
        if (f.chat.length >= 5) {
          return true;
        }
        f.chat.push(now);
        m.x = String(m.x || "").slice(0, 200);
      }
      return false;
    };
    // which links go through the relay (checked every few seconds; the browser itself
    // always prefers a direct path and moves off the relay when one opens up)
    var checkRelayed = function () {
      S.links.forEach(function (lk) {
        if (!lk.pc || !lk.pc.getStats) {
          return;
        }
        lk.pc.getStats().then(function (st) {
          var pairId = null,
            types = {},
            pair = null;
          st.forEach(function (v) {
            if (v.type === "transport" && v.selectedCandidatePairId) {
              pairId = v.selectedCandidatePairId;
            }
            if (v.type === "local-candidate" || v.type === "remote-candidate") {
              types[v.id] = v.candidateType;
            }
          });
          st.forEach(function (v) {
            if (v.type === "candidate-pair" && (v.id === pairId || !pairId && v.nominated && v.state === "succeeded")) {
              pair = v;
            }
          });
          var was = !!lk.relayed;
          lk.relayed = !!pair && (types[pair.localCandidateId] === "relay" || types[pair.remoteCandidateId] === "relay");
          if (lk.relayed !== was && typeof console !== "undefined") {
            console.log((cfg.logTag || "[DK MP]") + " link " + lk.id + (lk.relayed ? " goes through the relay" : " is direct"));
          }
          // [DASH v1.6] ?relaytest: say on screen how each link goes
          if (!lk.relayTold && pair && typeof location !== "undefined" && /[?&]relaytest\b/.test(location.search)) {
            lk.relayTold = true;
            var who = (cfg.linkName ? cfg.linkName(lk) : "") || "the host";
            toast(lk.relayed ? "RELAY TEST: linked to " + who + " through the relay" : "RELAY TEST: linked to " + who + " directly (no relay on the server?)");
          }
        }, function () {});
      });
    };
    var linkLost = function (link) {
      if (cfg.onLinkLost) {
        cfg.onLinkLost(link);
      } else {
        closeLink(link.id);
      }
    };
    // a link closed: off the list (the game says who left)
    var closeLink = function (id) {
      for (var i = S.links.length - 1; i >= 0; i--) {
        if (S.links[i].id === id) {
          try {
            S.links[i].pc.close();
          } catch (e) {}
          S.links.splice(i, 1);
        }
      }
    };
    // Wire a data channel. Joiner messages reach the host, which passes them on.
    // cfg.hostDrops(m, link): true for a message the host neither passes on nor reads.
    var wire = function (link) {
      link.lastHeard = Date.now();
      var early = link.ch.__buf || [];
      link.ch.__buf = null;
      link.ch.binaryType = "arraybuffer"; // [DASH v1.6] (bundles)
      link.ch.onmessage = function (e) {
        var m;
        link.lastHeard = Date.now();
        // cfg.maxFrom: the most a joiner's game can send at once. A bigger one (made to
        // overload the host, who would pass it on to everyone) disconnects them
        if (S.isHost && cfg.maxFrom && (e.data.length || e.data.byteLength || 0) > cfg.maxFrom) {
          if (!link.floodCut) {
            link.floodCut = true;
            if (cfg.onFloodCut) {
              cfg.onFloodCut(link);
            }
            try {
              link.ch.close();
            } catch (err) {}
          }
          return;
        }
        if (typeof e.data !== "string") {
          // [DASH v1.6] a bundle (see bundleFlush): each message in it, in order
          var list = P.unpack(e.data);
          for (var bi = 0; list && bi < list.length; bi++) {
            if (list[bi] && typeof list[bi] === "object" && !Array.isArray(list[bi]) && typeof list[bi].t === "string") {
              onOne(list[bi]);
            }
          }
          return;
        }
        try {
          m = JSON.parse(e.data);
        } catch (err) {
          return;
        }
        if (m && typeof m === "object" && typeof m.t === "string") {
          onOne(m);
        }
      };
      var onOne = function (m) {
        if (m.t === "hb") {
          if (!S.isHost && typeof m.rtt === "number") {
            S.hostRtt = m.rtt;
          }
          if (!S.isHost && m.pg && typeof m.pg === "object") {
            S.pings = m.pg; // (everyone's ping to the host: id -> ms)
          }
          if (m.ts !== undefined && !S.isHost) {
            sendRaw(link, {
              t: "hbr",
              ts: m.ts
            });
          }
          return;
        }
        if (m.t === "hbr") {
          var rtt = Date.now() - m.ts;
          link.rtt = link.rtt === undefined ? rtt : link.rtt * 0.7 + rtt * 0.3;
          return;
        }
        if (S.isHost) {
          m.id = link.id; // never trust a sender's claimed id
          // [DASH v1.6] a joiner flooding the host (a broken or hostile game) is dropped
          if (flooding(link, m)) {
            return;
          }
        }
        if (m.t === "st") {
          // [DASH v1.6] made whole again (see stEncode), and passed on per player
          var stOld = m.ol === 1;
          delete m.ol;
          m = stMerge(m);
          if (!m) {
            return;
          }
          S.inOld = stOld;
          try {
            if (S.isHost) {
              var snow = Date.now();
              for (var sl = 0; sl < S.links.length; sl++) {
                if (S.links[sl].id !== link.id) {
                  sendStateTo(S.links[sl], m.id, m, snow);
                }
              }
            }
            cfg.onMessage(m, S.isHost ? link.id : 0, link);
          } finally {
            S.inOld = false;
          }
          return;
        }
        if (S.isHost) {
          if (cfg.hostDrops && cfg.hostDrops(m, link)) {
            return;
          }
          if (!noRelay[m.t]) {
            broadcast(m, link.id);
          }
          cfg.onMessage(m, link.id, link);
        } else {
          cfg.onMessage(m, 0, link);
        }
      };
      // messages that came in before this (e.g. the joiner's hello) are handled now
      for (var em = 0; em < early.length; em++) {
        link.ch.onmessage(early[em]);
      }
      link.ch.onclose = function () {
        linkLost(link);
      };
      link.pc.onconnectionstatechange = function () {
        var st = link.pc.connectionState;
        if (st === "failed" || st === "closed") {
          linkLost(link);
        }
      };
    };
    // Heartbeat on a timer (keeps running when the tab is in the background and
    // the game loop is paused). A link that is silent for 8 s is dropped, which
    // also catches a closed window or a dropped network.
    // cfg.everySecond(): the game's own work on the same timer (party server...)
    setInterval(function () {
      try {
        if (cfg.everySecond) {
          cfg.everySecond();
        }
      } catch (e) {}
      if (!S.links.length) {
        return;
      }
      // which links go through the relay (every 4 s)
      S.relayTick = (S.relayTick || 0) + 1;
      if (S.relayTick % 4 === 1) {
        checkRelayed();
      }
      if (S.isHost) {
        // each player also gets their own ping, and everyone's (pg: id -> ms)
        var pg = {};
        for (var hp = 0; hp < S.links.length; hp++) {
          if (S.links[hp].rtt !== undefined) {
            pg[S.links[hp].id] = Math.round(S.links[hp].rtt);
          }
        }
        for (var hl = 0; hl < S.links.length; hl++) {
          sendRaw(S.links[hl], {
            t: "hb",
            ts: Date.now(),
            rtt: S.links[hl].rtt === undefined ? undefined : Math.round(S.links[hl].rtt),
            pg: pg
          });
        }
      } else {
        broadcast({
          t: "hb",
          ts: Date.now()
        });
      }
      var now = Date.now();
      var lost = [];
      for (var i = 0; i < S.links.length; i++) {
        if (now - S.links[i].lastHeard > 8000) {
          lost.push(S.links[i]);
        }
      }
      for (var j = 0; j < lost.length; j++) {
        linkLost(lost[j]);
      }
    }, 1000);

    // ---------------- Same Wi-Fi mode ----------------
    // Chrome hides this computer's local address unless the page has microphone
    // (or camera) permission. With Same Wi-Fi mode on, the game asks for it once,
    // switches the microphone straight off, and puts the real local address in
    // invites so players on the same network can connect directly.
    // cfg.lanKey: where this device remembers the switch.
    var lanKey = cfg.lanKey || "dk-mp-lan";
    var lanSave = function (on) {
      try {
        window.localStorage.setItem(lanKey, on ? "1" : "0");
      } catch (e) {}
    };
    try {
      S.lanMode = window.localStorage.getItem(lanKey) === "1";
    } catch (e) {}
    // iPhones and iPads: Safari only shows the local address with the microphone on,
    // which it blocks inside other pages ("microphone blocked"), so Same Wi-Fi mode
    // is not offered there and the game never asks.
    S.noMic = /iPad|iPhone|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    if (S.noMic) {
      S.lanMode = false;
    }
    var setLanMode = function (on, remake) {
      if (on && S.noMic) {
        return;
      }
      var finish = function () {
        S.lanMode = on;
        lanSave(on);
        if (remake && S.invite && !S.invite.used) {
          makeInvite();
          S.invite.note = on ? "Same Wi-Fi mode is on. Send this new code:" : "Same Wi-Fi mode is off. Send this new code:";
        }
      };
      if (!on || S.localUnlocked) {
        finish();
        return;
      }
      // No extra dialog of our own: the access is requested straight away
      // (the browser shows its own prompt only the first time).
      unlockQuietly().then(function (ok) {
        if (ok) {
          finish();
        } else {
          toast("Same Wi-Fi mode needs the browser's microphone permission (it is switched off at once and never used). It was blocked, so the mode stays off.");
        }
      });
    };
    // Local-address access for Same Wi-Fi mode. If it can't be had, the mode is
    // switched off so it never says ON without working.
    var unlockQuietly = function () {
      var ask = function () {
        return window.DashNet.unlockLocal().then(function (ok) {
          S.localUnlocked = !!ok;
          if (!ok) {
            S.lanMode = false;
            lanSave(false);
          }
          return !!ok;
        });
      };
      try {
        if (navigator.permissions && navigator.permissions.query) {
          return navigator.permissions.query({
            name: "microphone"
          }).then(function (st) {
            if (st.state === "denied") {
              S.lanMode = false;
              lanSave(false);
              return false;
            }
            return ask();
          }, ask);
        }
      } catch (e) {}
      return ask();
    };
    // Asks for the local-address access once, WITHOUT touching the Same Wi-Fi
    // switch. Never waits more than 8 s (the browser's question may sit unanswered):
    // the connection then goes on without it, using the browser's .local names.
    var tryUnlockLocal = function () {
      if (S.localUnlocked) {
        return Promise.resolve(true);
      }
      if (S.noMic || !window.DashNet || !window.DashNet.unlockLocal || S.localDenied) {
        return Promise.resolve(false);
      }
      var ask = new Promise(function (resolve) {
        var go = function () {
          window.DashNet.unlockLocal().then(function (ok) {
            S.localUnlocked = !!ok;
            if (!ok) {
              S.localDenied = true;
            }
            resolve(!!ok);
          }, function () {
            resolve(false);
          });
        };
        try {
          if (navigator.permissions && navigator.permissions.query) {
            navigator.permissions.query({
              name: "microphone"
            }).then(function (st) {
              if (st.state === "denied") {
                S.localDenied = true;
                resolve(false);
              } else {
                go();
              }
            }, go);
            return;
          }
        } catch (e) {}
        go();
      });
      var wait = new Promise(function (resolve) {
        setTimeout(function () {
          resolve(false);
        }, 8000);
      });
      return Promise.race([ask, wait]);
    };

    // ---------------- host ----------------
    var host = function () {
      S.active = true;
      S.isHost = true;
      S.myId = 0;
    };
    // cfg.beforeLink(kind): a promise to wait for before a link is made ("host" / "join"
    // when the other game reads relay addresses, else ""): e.g. the relay logins
    // cfg.onNewInvite(inv): a new invite took the place of the last one
    var makeInvite = function (opt) {
      if (!window.DashNet || !window.DashNet.supported) {
        toast(NO_RTC);
        return;
      }
      // opt.own: an invite of its own for one party-server join (several players
      // can be let in at once). Without it this is the one invite (S.invite).
      var own = !!(opt && opt.own);
      if (!own && S.invite && S.invite.pc && !S.invite.used) {
        try {
          S.invite.pc.close();
        } catch (e) {}
      }
      var slot = S.nextSlot++;
      var inv = {
        status: "making",
        code: "",
        slot: slot,
        own: own
      };
      if (!own) {
        S.invite = inv;
        if (cfg.onNewInvite) {
          cfg.onNewInvite(inv);
        }
      }
      // Same Wi-Fi mode remembered as on: get the local address access it needs
      // first (by itself; the browser only asks if it never allowed it).
      // opt.lan (the party server says this player is on the same Wi-Fi): then this
      // invite carries the local address, whatever the Same Wi-Fi switch says
      var wantLan = S.lanMode || !!(opt && opt.lan);
      var ready = opt && opt.lan ? tryUnlockLocal() : S.lanMode && !S.localUnlocked ? unlockQuietly() : Promise.resolve(true);
      if (own) {
        // never wait on the browser's microphone question for ever: a join was
        // stuck at "Waiting for the host to let you in" while it sat unanswered
        ready = Promise.race([ready, new Promise(function (res) {
          setTimeout(function () {
            res(false);
          }, 8000);
        })]);
      }
      ready.then(function () {
        // opt.both: the party server carries the code, so its length doesn't
        // matter: send the local address as well as the public one, every time.
        return cfg.beforeLink ? cfg.beforeLink(opt && opt.relay ? "host" : "") : null;
      }).then(function () {
        return window.DashNet.createInvite(slot, {
          noRawLocal: !wantLan && !(opt && opt.both),
          relay: !!(opt && opt.relay) // the joiner's game can read relay addresses
        });
      }).then(function (r) {
        if (own ? inv.dropped : S.invite !== inv) {
          r.pc.close();
          return;
        }
        inv.pc = r.pc;
        inv.ch = r.channel;
        inv.code = r.code;
        inv.lan = wantLan && r.rawLocal;
        inv.status = "ready";
      }, function (err) {
        inv.status = "error";
        if (!own) {
          toast("Could not make an invite: " + (err && err.message ? err.message : err));
        }
      });
      return inv;
    };
    // ownInv / ownReply: a party-server join's own invite and its answer (without
    // them: S.invite and replyCode, the reply typed in)
    // cfg.onFixes(fx, "reply" | "invite"): typos in a code were fixed (fx.fixedCode)
    // cfg.mayAskLan(): may Same Wi-Fi mode be turned on by itself now?
    var useReply = function (ownInv, replyCode) {
      var inv = ownInv || S.invite;
      if (!inv || inv.status !== "ready") {
        if (!ownInv) {
          toast("Make an invite code first.");
        }
        return;
      }
      var mine = function () {
        return ownInv ? !inv.dropped : S.invite === inv;
      };
      inv.status = "connecting";
      inv.connectAt = Date.now();
      window.DashNet.acceptReply(inv.pc, inv.slot, replyCode).then(function (fx) {
        if (cfg.onFixes) {
          cfg.onFixes(fx, "reply");
        }
        var link = {
          id: inv.slot,
          slot: inv.slot,
          pc: inv.pc,
          ch: inv.ch
        };
        inv.used = true;
        var opened = false;
        var onOpen = function () {
          if (opened) {
            return;
          }
          opened = true;
          S.links.push(link);
          wire(link);
          if (cfg.onJoined) {
            cfg.onJoined(link, inv);
          }
          inv.status = "joined";
          if (S.invite === inv) {
            S.invite = null;
          }
        };
        if (inv.ch.readyState === "open") {
          onOpen();
        } else {
          inv.ch.onopen = onOpen;
        }
        // An invite can only be answered once: if no link opens, it is spent and
        // the host is told what probably went wrong and to make a new invite.
        var fail = function () {
          if (opened || !mine() || inv.status === "failed") {
            return;
          }
          inv.status = "failed";
          inv.replyCode = replyCode;
          inv.failMsg = whyNoLink(inv.code, replyCode);
          var a = window.DashNet.describe(inv.code) || {},
            b = window.DashNet.describe(replyCode) || {};
          inv.sameNet = !!(a.pub && a.pub === b.pub);
          if (inv.sameNet && !S.lanMode) {
            inv.failMsg = "You are both on the same network. Turn on Same Wi-Fi mode, then send the new invite code it makes.";
          }
        };
        var started = Date.now();
        var myNet = window.DashNet.describe(inv.code) || {},
          theirNet = window.DashNet.describe(replyCode) || {};
        var sameNet = !!(myNet.pub && myNet.pub === theirNet.pub);
        var watch = setInterval(function () {
          if (opened || !mine()) {
            clearInterval(watch);
          } else if (inv.pc.__gaveUp || !inv.pc.__trying && (inv.pc.iceConnectionState === "failed" || inv.pc.connectionState === "failed")) {
            clearInterval(watch);
            fail();
          } else if (sameNet && !inv.lan && !S.lanMode && !inv.rid && Date.now() - started > 6000 && !(cfg.mayAskLan && !cfg.mayAskLan()) && !inv.autoAsked) {
            // same network and nothing yet: this is the case Same Wi-Fi mode fixes
            inv.autoAsked = true;
            setLanMode(true, true);
          }
        }, 500);
        setTimeout(fail, ownInv ? 30000 : 60000); // (the link keeps being retried for 50 s; a party join gives up sooner)
      }, function (err) {
        inv.status = ownInv ? "failed" : "ready";
        if (!ownInv) {
          toast(err && err.message ? err.message : String(err));
        }
      });
    };

    // ---------------- join ----------------
    // S.join: {status, code, same (on the host's Wi-Fi), hostRelay (the host reads relay
    // addresses)}. status: idle -> making -> reply (r.code is the reply to send) -> connected
    // cfg.onReply(j): the reply code is ready (j.code)
    var acceptInvite = function (inviteCode) {
      if (!window.DashNet || !window.DashNet.supported) {
        toast(NO_RTC);
        return;
      }
      var j = S.join || (S.join = { status: "idle", code: "" });
      j.status = "making";
      // same Wi-Fi as the host (the server says so): get the local address first
      // (but never wait on the browser's microphone question for more than 6 s:
      // the host had dropped the join by the time it was answered)
      (j.same ? Promise.race([tryUnlockLocal(), new Promise(function (res) {
        setTimeout(function () {
          res(false);
        }, 6000);
      })]) : Promise.resolve(true)).then(function () {
        return cfg.beforeLink ? cfg.beforeLink(j.hostRelay ? "join" : "") : null;
      }).then(function () {
        return window.DashNet.acceptInvite(inviteCode, {
          relay: !!j.hostRelay // the host's game can read relay addresses
        });
      }).then(function (r) {
        if (S.join !== j) {
          r.pc.close();
          return;
        }
        if (cfg.onFixes) {
          cfg.onFixes(r, "invite");
        }
        j.pc = r.pc;
        j.code = r.code;
        j.status = "reply";
        if (cfg.onReply) {
          cfg.onReply(j);
        }
        r.channelPromise.then(function (ch) {
          if (S.join !== j) {
            return;
          }
          var link = {
            id: 0,
            pc: r.pc,
            ch: ch
          };
          var onOpen = function () {
            S.links = [link];
            wire(link);
            S.active = true;
            S.isHost = false;
            S.myId = r.slot;
            j.status = "connected";
            if (cfg.onConnected) {
              cfg.onConnected(link, r);
            }
          };
          if (ch.readyState === "open") {
            onOpen();
          } else {
            ch.onopen = onOpen;
          }
        });
      }, function (err) {
        j.status = "idle";
        toast(err && err.message ? err.message : String(err));
      });
    };

    // ---------------- leaving ----------------
    // Says goodbye ("bye") and closes every link and half-made one. (extra: more
    // half-made links of the game's own to close, e.g. party-server joins)
    var disconnect = function () {
      broadcast({
        t: "bye",
        id: S.myId
      });
      var all = S.links.slice(0);
      if (S.invite && S.invite.pc) {
        all.push(S.invite);
      }
      if (S.join && S.join.pc) {
        all.push(S.join);
      }
      for (var i = 0; i < all.length; i++) {
        try {
          if (all[i].ch) {
            all[i].ch.onclose = null;
          }
          all[i].pc.close();
        } catch (e) {}
      }
      S.links = [];
      S.active = false;
      S.isHost = false;
      S.invite = null;
      S.join = null;
    };

    // a player's ping to the host, in ms (undefined: not known). Everyone's games link
    // through the host: the host measures them, and a joiner hears everyone's from it.
    // The host's own has none.
    var linkById = function (id) {
      for (var i = 0; i < S.links.length; i++) {
        if (S.links[i].id === id) {
          return S.links[i];
        }
      }
      return null;
    };
    var ping = function (id) {
      if (S.isHost) {
        var lk = id === S.myId ? null : linkById(id);
        return lk && lk.rtt !== undefined ? lk.rtt : undefined;
      }
      if (id === S.myId) {
        return S.hostRtt;
      }
      return id !== 0 && S.pings && typeof S.pings[id] === "number" ? S.pings[id] : undefined;
    };

    api.cv = CV;
    api.ping = ping;
    api.linkById = linkById;
    api.send = sendRaw;
    api.broadcast = broadcast;
    api.sendStateTo = sendStateTo;
    api.bundling = bundling;
    api.pack = P.pack;
    api.unpack = P.unpack;
    api.wire = wire;
    api.closeLink = closeLink;
    api.checkRelayed = checkRelayed;
    api.host = host;
    api.makeInvite = makeInvite;
    api.useReply = useReply;
    api.acceptInvite = acceptInvite;
    api.disconnect = disconnect;
    api.setLanMode = setLanMode;
    api.unlockQuietly = unlockQuietly;
    api.tryUnlockLocal = tryUnlockLocal;
    api.whyNoLink = whyNoLink;
    api.codeStatus = codeStatus;
    api.formatCode = formatCode;
    return api;
  };


  // ======================================================================
  // DKMP.partyServer(net, cfg): party lists through the D&K party server
  //
  //   var srv = DKMP.partyServer(net, {
  //     app: "mygame",            // this game's tag: it only sees its own parties and invites
  //     serverMode: function () { return { on: "auto", url: "https://party.digitsandkineto.com" }; },
  //     shareUrl: "https://digitsandkineto.com/mygame/",   // share links: shareUrl?party=ID
  //     myName: function (fallback) {},  // the name to show others
  //     ...hooks: see the cfg notes below
  //   });
  //
  // The server only passes the connection codes along and keeps the party list;
  // the game itself still runs peer to peer. Call srv.tick() each frame (or often):
  // hosting, joining and the hello also run on the connection's timer if cfg passes
  // them on (see DASH: everySecond).
  // ======================================================================
  var partyServer = function (net, cfg) {
    cfg = cfg || {};
    var SV = cfg.state || {};
    var dflt = { party: null, busy: [], queue: [], lastBeat: 0, beating: false, list: [], listAt: 0, listing: false, listErr: "", page: 0, join: null, priv: false, max: 4, creating: false };
    for (var dk in dflt) {
      if (SV[dk] === undefined) {
        SV[dk] = dflt[dk];
      }
    }
    var NS = net.state;
    var app = String(cfg.app || "");
    // cfg.now(): the clock for the waits (DASH: its frame clock); Date.now() by default
    var now = cfg.now || function () {
      return Date.now();
    };
    var toast = function (t) {
      if (cfg.toast) {
        cfg.toast(t);
      }
    };
    var myName = function (fb) {
      return cfg.myName ? cfg.myName(fb) : fb;
    };
    var acctKey = function () {
      return cfg.acctKey ? cfg.acctKey() || "" : "";
    };
    var count = cfg.count || function () {
      var n = 0;
      for (var k in NS.players || {}) {
        n++;
      }
      return n;
    };
    var withApp = function (body) {
      if (app) {
        body.app = app;
      }
      return body;
    };
    var appQ = function () {
      return app ? "&app=" + encodeURIComponent(app) : "";
    };
    var api = { state: SV };

    // on: true = always, false = never, "auto" = when the game is played on the
    // server's own website (e.g. digitsandkineto.com for party.digitsandkineto.com)
    var modeOf = function () {
      return typeof cfg.serverMode === "function" ? cfg.serverMode() : cfg.serverMode;
    };
    var on = function () {
      var c = modeOf();
      if (!c || !c.url || !c.on) {
        return false;
      }
      if (c.on !== "auto") {
        return true;
      }
      if (SV.auto === undefined) {
        SV.auto = false;
        try {
          var site = function (h) {
            return String(h || "").toLowerCase().split(".").slice(-2).join(".");
          };
          var here = window.location.hostname;
          SV.auto = !!here && /^https?:$/.test(window.location.protocol) && site(here) === site(new URL(c.url).hostname);
        } catch (e) {}
      }
      return SV.auto;
    };
    // this device's id (bans are for a device and its address, not a name). Every D&K
    // game on the site shares it (cfg.deviceKey to keep one of its own).
    SV.dev = (function () {
      var key = cfg.deviceKey || "dashparkour-device";
      var d = "";
      try {
        d = window.localStorage.getItem(key) || "";
      } catch (e) {}
      if (!/^[\w-]{16,40}$/.test(d)) {
        d = "";
        for (var i = 0; i < 24; i++) {
          d += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)];
        }
        try {
          window.localStorage.setItem(key, d);
        } catch (e) {}
      }
      return d;
    })();
    // [DASH v1.4] Names sent to the party server: older servers drop ' from names (so
    // "Kineto's party" was listed as "Kinetos party"), so it goes as a curly one.
    var txt = function (s) {
      return String(s || "").replace(/'/g, "’");
    };
    var url = function (path) {
      return String(modeOf().url).replace(/\/+$/, "") + path;
    };
    var fetchJ = function (method, path, body) {
      var opts = {
        method: method,
        headers: {}
      };
      if (body) {
        opts.headers["Content-Type"] = "application/json";
        opts.body = JSON.stringify(body);
      }
      // a request that never answers used to freeze the heartbeat (the party then
      // vanished from the list while the host still saw it): give up after 12 s
      var ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = null;
      if (ctl) {
        opts.signal = ctl.signal;
        timer = setTimeout(function () {
          ctl.abort();
        }, 12000);
      }
      var done = function () {
        clearTimeout(timer);
      };
      return fetch(url(path), opts).then(function (r) {
        done();
        return r.json().catch(function () {
          return {};
        }).then(function (j) {
          // the server is being moved or updated: its own message (SV.maint), shown on
          // the party list and while joining (any normal answer clears it)
          SV.maint = j && typeof j.maint === "string" ? { msg: j.maint.slice(0, 200), at: Date.now() } : null;
          if (!r.ok) {
            throw new Error(j && j.error ? j.error : "The server said " + r.status + ".");
          }
          return j;
        });
      }, function () {
        done();
        throw new Error("Can't reach the party server right now. Check your internet connection: it keeps trying.");
      });
    };
    // [DASH v1.6] bot protection: before making or joining a party the server hands out a
    // small puzzle (find a number whose hash with it starts with some zero bits). It
    // takes the game a split second, but a script making thousands of parties has to
    // do the work every time. Solved a slice at a time so the game keeps running.
    // (An older party server has no puzzles: then it just goes ahead without one.)
    var powHash = function (str) {
      var h = 0x811c9dc5;
      for (var i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
      }
      h ^= h >>> 16;
      h = Math.imul(h, 0x85ebca6b);
      h ^= h >>> 13;
      h = Math.imul(h, 0xc2b2ae35);
      h ^= h >>> 16;
      return h >>> 0;
    };
    var pow = function (kind) {
      return fetchJ("GET", "/api/pow?k=" + kind).then(function (j) {
        if (!j || !j.c || !(j.bits > 0 && j.bits <= 24)) {
          return null;
        }
        return new Promise(function (resolve) {
          var n = Math.floor(Math.random() * 1e6),
            shift = 32 - j.bits,
            pre = j.c + ":";
          var slice = function () {
            for (var k = 0; k < 40000; k++, n++) {
              if (powHash(pre + n) >>> shift === 0) {
                return resolve({ c: j.c, n: String(n) });
              }
            }
            setTimeout(slice, 0);
          };
          slice();
        });
      }, function () {
        return null;
      });
    };
    // a POST that carries a solved puzzle
    var fetchPow = function (kind, path, body) {
      return pow(kind).then(function (p) {
        if (p) {
          body.pow = p;
        }
        return fetchJ("POST", path, body);
      });
    };

    // ---------------- party list (joiners) ----------------
    // SV.list: [{id, name, n, max, priv, host, ...}]; SV.listErr; SV.banned (this device)
    var refreshList = function (q, force) {
      if (SV.listing || !force && now() - SV.listAt < 3000) {
        return SV.listP || Promise.resolve();
      }
      SV.listing = true;
      return SV.listP = fetchJ("GET", "/api/parties?q=" + encodeURIComponent(q || "") + "&dev=" + SV.dev + appQ()).then(function (j) {
        SV.list = j.parties || [];
        dropClosed();
        var lp = SV.leftParty;
        if (lp && Date.now() - lp.at < 15000) {
          for (var li = 0; li < SV.list.length; li++) {
            if (SV.list[li].id === lp.id && SV.list[li].n >= lp.n) {
              SV.list[li].n = Math.max(1, lp.n - 1); // (still counted you)
            }
          }
        }
        SV.banned = !!j.banned;
        SV.listErr = "";
      }, function (e) {
        SV.listErr = e.message;
      }).then(function () {
        SV.listing = false;
        SV.listAt = now();
      });
    };
    // one party by its id (a share link): a promise of the party, or null
    var findParty = function (id) {
      return fetchJ("GET", "/api/parties?id=" + encodeURIComponent(id) + "&dev=" + SV.dev + appQ()).then(function (j) {
        var list = j && j.parties || [];
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === id) {
            return list[i];
          }
        }
        return null;
      });
    };
    // Ask to join (the connection's S.join must be there: the game makes it, e.g.
    // {status: "idle", code: ""}). key: a staff account's key (any party, at any time);
    // inviteTok: an invite's pass (a private party without its passcode).
    // cfg.joinKey(): a key to send when none is given (DASH: a helper's, to be marked as one)
    var askJoin = function (party, pass, key, inviteTok) {
      // (the last join's request is over: left alone, the new join was checked against
      // its start time and "gave up" at once, before the server even had the request)
      SV.join = null;
      var j = NS.join;
      if (!j) {
        return; // (the game didn't start a join: e.g. its player isn't logged in)
      }
      j.server = true;
      j.party = party.name;
      j.partyRef = party; // (to ask again if the link doesn't open)
      j.pass = pass || "";
      if (!key && cfg.joinKey) {
        key = cfg.joinKey();
      }
      j.key = key || "";
      j.invite = inviteTok || "";
      j.status = "asking";
      fetchPow("join", "/api/parties/" + encodeURIComponent(party.id) + "/join", withApp({
        name: txt(myName("Player")),
        pass: pass || "",
        key: key || "",
        invite: inviteTok || "",
        acct: acctKey(), // (a D&K account, if the server needs one)
        dev: SV.dev,
        rl: 1 // this game reads relay addresses
      })).then(function (r) {
        if (NS.join !== j) {
          return;
        }
        SV.joinedParty = party.id; // (for /kick and /ban)
        SV.join = {
          rid: r.rid,
          at: now(),
          posted: false
        };
        j.status = "waiting";
      }, function (e) {
        if (NS.join !== j) {
          return;
        }
        j.status = "refused";
        j.error = e.message;
      });
    };
    // A join that didn't link up tells the server why, without any addresses: which
    // kinds of address each side had and how far the link got.
    var joinReport = function (j, why) {
      try {
        var d = window.DashNet && window.DashNet.describe ? window.DashNet.describe : function () {
          return {};
        };
        var mine = j.code ? d(j.code) || {} : {},
          theirs = j.offer ? d(j.offer) || {} : {};
        var pc = j.pc;
        fetchJ("POST", "/api/joinlog", {
          dev: SV.dev,
          party: j.partyRef ? j.partyRef.id : "",
          why: why,
          st: j.status,
          ice: pc ? pc.iceConnectionState + "/" + pc.connectionState : "none",
          mePub: !!mine.pub,
          hostPub: !!theirs.pub,
          same: !!(mine.pub && mine.pub === theirs.pub),
          mic: !!NS.localUnlocked,
          meRelay: !!mine.relay,
          hostRelay: !!theirs.relay,
          tries: j.retries || 0
        }).then(null, function () {});
      } catch (e) {}
    };
    // joiner: wait for the host's connection code, answer it through the server
    // cfg.useOffer(code): make the reply to the host's code (default: net.acceptInvite)
    var joinTick = function () {
      var j = NS.join,
        s = SV.join;
      if (!j || !j.server || !s || NS.active) {
        return;
      }
      // (it keeps checking in while it makes its reply and connects too, every 2 s: the
      // host then knows it's still there, and it hears when the host gave up)
      var linking = j.status === "making" || j.status === "idle" || j.status === "reply";
      if ((j.status === "waiting" || linking) && !s.polling && now() - (s.last || 0) > (linking ? 2000 : 1000)) {
        s.polling = true;
        s.last = now();
        fetchJ("GET", "/api/join/" + encodeURIComponent(s.rid)).then(function (r) {
          s.polling = false;
          if (NS.join !== j) {
            return;
          }
          s.hostPlaying = !!r.playing;
          s.hostAway = !!r.hostAway;
          if (r.hrl) {
            j.hostRelay = true;
          }
          if (r.state === "offer" && r.offer && j.status === "waiting") {
            j.offer = r.offer;
            j.same = !!r.same;
            j.status = "idle";
            if (cfg.useOffer) {
              cfg.useOffer(r.offer); // makes the reply (j.status "making", then "reply")
            } else {
              net.acceptInvite(r.offer);
            }
          } else if (r.state === "dropped" && (j.status === "reply" || j.status === "making" || j.status === "idle")) {
            s.dropped = true; // the host's game gave up on this try: ask again now
          } else if (r.state === "gone" && !(j.status === "reply" && s.posted)) {
            j.status = "refused";
            j.error = "The party closed, or the host didn't answer in time.";
          }
        }, function (e) {
          s.polling = false;
        });
      }
      // no offer after 25 s (the host's game lost the request): ask again, once
      if (j.status === "waiting" && !s.hostAway && now() - s.at > 25000 && !j.reasked && !NS.active && j.partyRef) {
        SV.join = null;
        reAsk(j);
        if (NS.join) {
          NS.join.reasked = true;
          NS.join.retried = j.retried;
          NS.join.retries = j.retries;
        }
        return;
      }
      if (j.status === "reply" && j.code && !s.posted) {
        s.posted = true;
        fetchJ("POST", "/api/join/" + encodeURIComponent(s.rid) + "/answer", {
          code: j.code
        }).then(null, function (e) {
          j.status = "refused";
          j.error = e.message;
        });
      }
      // stuck at "Almost there" (the link never opened): ask to join again, once.
      // A fresh request gets a fresh code from the host, with both of its addresses.
      if (j.status === "reply" && !s.replyAt) {
        s.replyAt = now();
      }
      // (also at once when the host gave up on this try; twice at most, and not
      // while the host's game is in the background: that isn't a failed link)
      if (s.hostAway && j.status === "reply") {
        s.replyAt = now();
        s.at = now() - 30000;
      }
      var tries = j.retries || 0;
      if ((s.dropped || j.status === "reply" && s.replyAt && now() - s.replyAt > 25000) && tries < 2 && !NS.active && j.partyRef) {
        joinReport(j, s.dropped ? "host dropped" : "no link");
        try {
          j.pc.close();
        } catch (e) {}
        SV.join = null;
        reAsk(j);
        if (NS.join) {
          NS.join.retries = tries + 1;
          NS.join.retried = true;
        }
        return;
      }
      if (now() - s.at > 75000 && !NS.active && j.status !== "refused") {
        joinReport(j, "gave up");
        j.status = "refused";
        j.error = "The host didn't connect in time. They may be away from their game, or this network blocks direct links (school, work and phone networks often do). Try again, or try another network.";
      }
    };
    // cfg.reAsk(party, pass, key, invite): ask again (the game makes a fresh S.join first;
    // DASH: srvAskJoin)
    var reAsk = function (j) {
      if (cfg.reAsk) {
        cfg.reAsk(j.partyRef, j.pass, j.key, j.invite);
      } else {
        NS.join = { status: "idle", code: "" };
        askJoin(j.partyRef, j.pass, j.key, j.invite);
      }
    };

    // ---------------- parties (hosts) ----------------
    // o: {name, priv, pass, max, key (a developer's, for a developer's name)}
    // cfg.startHosting(): the game starts hosting (DASH: mpStartHosting)
    var createParty = function (o) {
      SV.creating = true;
      fetchPow("create", "/api/parties", withApp({
        name: txt(o.name),
        priv: o.priv,
        friends: !!o.friends,
        pass: o.priv && !o.friends ? String(o.pass).slice(0, 24) : "",
        max: o.max,
        host: txt(myName("Host")),
        key: o.key,
        acct: acctKey(),
        dev: SV.dev
      })).then(function (r) {
        SV.creating = false;
        if (cfg.startHosting) {
          cfg.startHosting();
        } else {
          net.host();
        }
        SV.party = {
          id: r.id,
          token: r.token,
          name: o.name,
          priv: o.priv,
          friends: !!o.friends,
          pass: o.priv && !o.friends ? String(o.pass).slice(0, 24) : "",
          max: o.max
        };
        SV.queue = [];
        dropBusy();
        SV.lastBeat = 0;
      }, function (e) {
        SV.creating = false;
        toast(e.message);
      });
    };
    // cfg.devKey(): a developer's key to send with the host's name (or undefined)
    var reregister = function (pt) {
      if (SV.party !== pt || pt.reregistering) {
        return;
      }
      pt.reregistering = true;
      fetchPow("create", "/api/parties", withApp({
        name: txt(pt.name),
        priv: pt.priv,
        friends: !!pt.friends,
        pass: pt.pass || "",
        max: pt.max,
        host: txt(myName("Host")),
        key: cfg.devKey ? cfg.devKey() : undefined,
        acct: acctKey(),
        dev: SV.dev
      })).then(function (r) {
        if (SV.party !== pt) {
          return;
        }
        pt.id = r.id;
        pt.token = r.token;
        pt.reregistering = false;
        SV.queue = [];
        dropBusy();
        SV.lastBeat = 0;
      }, function (e) {
        pt.reregistering = false;
        if (SV.party === pt) {
          pt.failedAt = now();
          if (!pt.told) {
            pt.told = true;
            toast("The party server forgot this party. Trying to list it again...");
          }
        }
      });
    };
    // stop letting in the players being connected (their invites are closed)
    var dropBusy = function () {
      for (var i = 0; i < SV.busy.length; i++) {
        var inv = SV.busy[i].inv;
        if (inv && inv.status !== "joined") {
          inv.dropped = true;
          try {
            inv.pc.close();
          } catch (e) {}
        }
      }
      SV.busy = [];
    };
    var closeParty = function () {
      var pt = SV.party;
      SV.party = null;
      dropBusy();
      SV.queue = [];
      if (pt) {
        // your own party leaves the list at once (it showed until the list next
        // refreshed), and stays out of it while the server is still closing it
        SV.closedIds = SV.closedIds || {};
        SV.closedIds[pt.id] = Date.now();
        dropClosed();
        fetchJ("POST", "/api/parties/" + encodeURIComponent(pt.id) + "/close", {
          token: pt.token
        }).then(null, function () {}).then(function () {
          SV.listAt = 0; // (and the list asks again)
        });
      }
    };
    var dropClosed = function () {
      var C = SV.closedIds;
      if (!C || !SV.list) {
        return;
      }
      var out = [];
      for (var i = 0; i < SV.list.length; i++) {
        var at = C[SV.list[i].id];
        if (!(at && Date.now() - at < 30000)) {
          out.push(SV.list[i]);
        }
      }
      SV.list = out;
    };
    // the players in the party (not the host), for the server: [{slot, name, rid}]
    var roster = function () {
      var out = [];
      for (var k in NS.players || {}) {
        var pl = NS.players[k];
        if (pl && pl.id !== NS.myId) {
          out.push({
            slot: pl.id,
            name: txt(pl.name),
            rid: pl.rid || ""
          });
        }
      }
      return out;
    };
    // cfg.playing(): the host is in a round (joiners then watch until the next)
    // cfg.kick(slot): a moderator removed this player
    // cfg.onModClosed(): a moderator closed the party (SV.party is already null)
    var hostTick = function () {
      var pt = SV.party;
      if (!pt) {
        return;
      }
      if (!NS.active || !NS.isHost) {
        closeParty();
        return;
      }
      // Up to three players are let in at the same time, each with an invite of its own.
      var t = now();
      for (var bi = SV.busy.length - 1; bi >= 0; bi--) {
        var b = SV.busy[bi];
        if (!b.inv) {
          b.inv = net.makeInvite({
            lan: !!b.same,
            both: true,
            own: true,
            relay: !!b.rl
          });
          if (!b.inv) {
            SV.busy.splice(bi, 1); // (no WebRTC here: nothing to do)
            continue;
          }
          b.inv.rid = b.rid;
          b.slot = b.inv.slot;
          (SV.slotAdm || (SV.slotAdm = {}))[b.slot] = !!b.admin; // (joined with a staff key)
        }
        var inv = b.inv;
        if (inv.status === "ready" && !b.posted) {
          b.posted = true;
          b.postedAt = t;
          (function (bb) {
            fetchJ("POST", "/api/parties/" + encodeURIComponent(pt.id) + "/offer", {
              token: pt.token,
              rid: bb.rid,
              code: bb.inv.code
            }).then(null, function () {
              bb.giveUp = true; // they stopped waiting
            });
          })(b);
        }
        var players = NS.players || {};
        var joined = inv.status === "joined" || players[b.slot] !== undefined;
        if (joined && players[b.slot]) {
          players[b.slot].rid = b.rid; // how they joined (for moderators' /kick and /ban)
        }
        // done, or given up: an invite that never got an answer is dropped after 40 s,
        // one that is connecting gets its 30 s, and nothing waits more than 60 s.
        var stale = inv.status === "failed" || inv.status === "error" || b.giveUp || t - b.at > 60000 || inv.status !== "connecting" && b.posted && !b.answered && t - b.postedAt > 40000;
        if (joined || stale) {
          if (!joined) {
            inv.dropped = true;
            try {
              inv.pc.close();
            } catch (e) {}
            SV.dropRids = (SV.dropRids || []).concat(b.rid); // the joiner asks again at once
          }
          SV.busy.splice(bi, 1);
        }
      }
      // players are let in at any time (in a round they watch until the next one)
      while (SV.busy.length < 3 && SV.queue.length && (count() + SV.busy.length < pt.max || SV.queue[0].admin)) {
        var nb = SV.queue.shift();
        nb.at = t;
        SV.busy.push(nb);
      }
      // heartbeat: keeps the party listed, collects join requests and answers
      var every = SV.busy.length || SV.queue.length ? 1000 : 2500;
      if (SV.beating || now() - SV.lastBeat < every) {
        return;
      }
      SV.beating = true;
      SV.lastBeat = now();
      // acks: answers that arrived (the server sends an answer again until it hears
      // this); drop: joins given up here, so those players ask again straight away
      var acks = SV.ackRids || [],
        drops = SV.dropRids || [];
      SV.ackRids = [];
      SV.dropRids = [];
      fetchJ("POST", "/api/parties/" + encodeURIComponent(pt.id) + "/beat", {
        token: pt.token,
        n: count(),
        playing: cfg.playing ? !!cfg.playing() : false,
        roster: roster(),
        host: txt(myName("Host")), // (the host's name now: a developer's needs the key)
        acks: acks,
        drop: drops,
        rl: 1 // this game reads relay addresses
      }).then(function (r) {
        SV.beating = false;
        if (SV.party !== pt) {
          return;
        }
        // players who stopped waiting are dropped at once, so they don't hold everyone up
        if (r.live) {
          SV.queue = SV.queue.filter(function (q) {
            return r.live.indexOf(q.rid) >= 0;
          });
          for (var lb = 0; lb < SV.busy.length; lb++) {
            var bb = SV.busy[lb];
            var gotAnswer = (r.answers || []).some(function (an) {
              return an.rid === bb.rid;
            });
            if (!bb.answered && !gotAnswer && now() - bb.at > 4000 && r.live.indexOf(bb.rid) < 0 && bb.inv && bb.inv.status !== "connecting") {
              bb.giveUp = true; // they stopped waiting
            }
          }
        }
        // a moderator's /kick or /ban
        var kicks = r.kicks || [];
        for (var k = 0; k < kicks.length; k++) {
          if ((NS.players || {})[kicks[k]] && kicks[k] !== NS.myId && cfg.kick) {
            cfg.kick(kicks[k]);
          }
        }
        var reqs = r.requests || [];
        var busyFor = function (rid) {
          for (var q = 0; q < SV.busy.length; q++) {
            if (SV.busy[q].rid === rid) {
              return SV.busy[q];
            }
          }
          return null;
        };
        for (var i = 0; i < reqs.length; i++) {
          var known = !!busyFor(reqs[i].rid);
          for (var q = 0; q < SV.queue.length; q++) {
            if (SV.queue[q].rid === reqs[i].rid) {
              known = true;
            }
          }
          if (!known) {
            SV.queue.push({
              rid: reqs[i].rid,
              name: reqs[i].name,
              admin: !!reqs[i].admin,
              same: !!reqs[i].same,
              rl: !!reqs[i].rl // their game can read relay addresses
            });
          }
        }
        var ans = r.answers || [];
        for (var a = 0; a < ans.length; a++) {
          SV.ackRids = (SV.ackRids || []).concat(ans[a].rid);
          var ab = busyFor(ans[a].rid);
          if (ab) {
            ab.answered = true;
            if (ab.inv && ab.inv.status === "ready") {
              net.useReply(ab.inv, ans[a].code);
            }
          }
        }
      }, function (e) {
        SV.beating = false;
        SV.ackRids = acks.concat(SV.ackRids || []); // (sent again with the next one)
        SV.dropRids = drops.concat(SV.dropRids || []);
        if (/moderator/i.test(e.message)) {
          SV.party = null;
          if (cfg.onModClosed) {
            cfg.onModClosed();
          }
        } else if (/no longer|not found|gone/i.test(e.message)) {
          // the server restarted (or lost the party): list it again by itself
          reregister(pt);
        }
      });
    };

    // ---------------- hello: online, and invites ----------------
    // Every 10 s (so an invite from a player arrives quickly).
    // cfg.helloInfo(): more for the server's stats (DASH: game, skin, lv, won, md, vis)
    // cfg.takesInvites(): Receive Invites is on
    // cfg.onInvite(iv): an invite to show (SV.inviteNote): iv.dev (from a developer),
    //   iv.player (from a player), iv.from, iv.name (the party), iv.party, iv.token
    var takes = function () {
      return cfg.takesInvites ? cfg.takesInvites() !== false : true;
    };
    var hello = function () {
      if (SV.helloBusy || Date.now() - (SV.helloAt || 0) < 10000) {
        return;
      }
      SV.helloBusy = true;
      SV.helloAt = Date.now();
      var body = {
        dev: SV.dev,
        mp: NS.active ? 1 : 0,
        name: txt(myName("")), // for the invite list
        inv: takes() ? 1 : 0
      };
      var more = cfg.helloInfo ? cfg.helloInfo() : null;
      for (var mk in more || {}) {
        body[mk] = more[mk];
      }
      // (staff: so a developer's own name shows in the invite lists)
      var helloKey = cfg.helloKey ? cfg.helloKey() : "";
      if (helloKey) {
        body.key = helloKey;
      }
      fetchJ("POST", "/api/hello", withApp(body)).then(function (r) {
        SV.helloBusy = false;
        SV.online = typeof r.online === "number" ? r.online : SV.online;
        var mineP = function (pid) {
          return SV.party && SV.party.id === pid || SV.joinedParty === pid && NS.active;
        };
        var iv = r.invite;
        if (iv && iv.id !== SV.inviteSeen && !mineP(iv.party)) {
          SV.inviteSeen = iv.id;
          iv.dev = true;
          SV.inviteNote = iv;
          SV.inviteAt = Date.now();
          if (cfg.onInvite) {
            cfg.onInvite(iv); // (a developer's invite to everyone)
          }
        }
        // invites from players (a developer's gets through Receive Invites: off)
        var pis = r.pinvites || [];
        for (var pi = pis.length - 1; pi >= 0; pi--) {
          var v = pis[pi];
          if (mineP(v.party) || !takes() && !v.dev) {
            continue;
          }
          v.player = true;
          SV.inviteNote = v;
          SV.inviteAt = Date.now();
          if (cfg.onInvite) {
            cfg.onInvite(v);
          }
          break;
        }
      }, function () {
        SV.helloBusy = false;
      });
    };
    // the party you're in (hosting or joined), or ""
    var currentParty = function () {
      return SV.party ? SV.party.id : NS.active ? SV.joinedParty || "" : "";
    };
    // a developer: invite everyone online (in this game) to your party. A promise of the
    // server's answer ({text})
    var inviteAll = function (key, from) {
      var party = currentParty();
      if (!party) {
        return Promise.reject(new Error("Make or join a party first, then invite everyone to it."));
      }
      return fetchJ("POST", "/api/invite", withApp({
        key: key,
        party: party,
        from: txt(from),
        dev: SV.dev
      }));
    };
    // who's online in this game and takes invites (not you, nor anyone in your party):
    // a promise of {players: [{id, name, mp, game}], online}
    var onlineList = function (q) {
      return fetchJ("POST", "/api/online", withApp({
        dev: SV.dev,
        q: txt(q || ""),
        party: currentParty(),
        also: cfg.alsoOnline || undefined // another game's players to list too
      }));
    };
    // invite one of them (pl.id) to your party. key: a developer's (gets through Receive
    // Invites: off). A promise of {text}
    var invitePlayer = function (pl, key) {
      var party = currentParty();
      if (!party) {
        return Promise.reject(new Error("Make or join a party first, then invite players to it."));
      }
      var body = withApp({
        dev: SV.dev,
        party: party,
        to: pl.id,
        from: txt(myName("Player"))
      });
      if (key) {
        body.key = key;
      }
      return fetchJ("POST", "/api/pinvite", body);
    };
    // [DASH v1.6] closing the game: the server stops counting you as online straight away
    // (it took 45 s, so the "online" count stayed too high), and coming back to the tab
    // checks in at once (the count was stale after the tab had been in the background)
    try {
      window.addEventListener("pagehide", function () {
        if (on() && SV.dev && navigator.sendBeacon) {
          navigator.sendBeacon(url("/api/bye"), JSON.stringify({
            dev: SV.dev
          }));
        }
      });
      document.addEventListener("visibilitychange", function () {
        if (!document.hidden) {
          SV.helloAt = 0;
        }
      });
    } catch (e) {}

    // ---------------- the relay (TURN) logins ----------------
    var iceFetch = function (q) {
      if (!q) {
        return Promise.resolve();
      }
      if (SV.iceFor === q && SV.icePending) {
        return SV.icePending;
      }
      if (SV.iceFor === q && SV.iceAt && Date.now() - SV.iceAt < 60 * 60 * 1000) {
        if (window.DashNet && window.DashNet.setIce) {
          window.DashNet.setIce(SV.iceList || []);
        }
        return Promise.resolve();
      }
      SV.iceFor = q;
      var pend = SV.icePending = fetchJ("GET", "/api/ice?" + q).then(function (r) {
        if (SV.icePending !== pend) {
          return;
        }
        SV.icePending = null;
        var list = SV.iceList = r && r.iceServers || [];
        SV.iceAt = list.length ? Date.now() : Date.now() - 55 * 60 * 1000; // (none: ask again in 5 minutes)
        if (window.DashNet && window.DashNet.setIce) {
          window.DashNet.setIce(list);
        }
      }, function () {
        if (SV.icePending === pend) {
          SV.icePending = null;
          SV.iceAt = Date.now() - 55 * 60 * 1000;
        }
      });
      return pend;
    };
    // who: "host" (hosting SV.party) or "join" (the join request): pass to the
    // connection as cfg.beforeLink
    var iceReady = function (who) {
      var q = "";
      if (!on()) {
        who = "";
      }
      if (who === "host" && SV.party && SV.party.token) {
        q = "party=" + encodeURIComponent(SV.party.id) + "&token=" + encodeURIComponent(SV.party.token);
      } else if (who === "join" && SV.join && SV.join.rid) {
        q = "rid=" + encodeURIComponent(SV.join.rid);
      }
      if (!q) {
        if (window.DashNet && window.DashNet.setIce) {
          window.DashNet.setIce([]); // (no relay addresses to offer: don't wait for any)
        }
        return Promise.resolve();
      }
      return Promise.race([iceFetch(q), new Promise(function (res) {
        setTimeout(res, 3000);
      })]);
    };

    // ---------------- share links ----------------
    // https://.../yourgame/?party=ID opens the game and joins that party
    var partyLink = function () {
      var id = currentParty();
      return id && cfg.shareUrl ? cfg.shareUrl + "?party=" + encodeURIComponent(id) : "";
    };
    // the party a link opened this page with ("" if none)
    var linkParty = "";
    try {
      var lm = /[?&]party=([\w-]{4,20})/.exec(window.location.search || "");
      if (lm) {
        linkParty = lm[1];
      }
    } catch (e) {}
    // done with it: off the address (a reload doesn't join it again)
    var linkDone = function () {
      linkParty = "";
      try {
        var u = window.location.href.replace(/([?&])party=[\w-]+&?/, "$1").replace(/[?&]$/, "");
        window.history.replaceState(null, "", u);
      } catch (e) {}
    };

    api.on = on;
    api.txt = txt;
    api.url = url;
    api.fetch = fetchJ;
    api.fetchPow = fetchPow;
    api.refreshList = refreshList;
    api.findParty = findParty;
    api.askJoin = askJoin;
    api.joinReport = joinReport;
    api.joinTick = joinTick;
    api.createParty = createParty;
    api.reregister = reregister;
    api.dropBusy = dropBusy;
    api.closeParty = closeParty;
    api.dropClosed = dropClosed;
    api.roster = roster;
    api.hostTick = hostTick;
    api.hello = hello;
    api.currentParty = currentParty;
    // the party this game is in, as the moderators' commands see it (the one it hosts,
    // or the one it joined, even while still connecting)
    api.partyId = function () {
      return SV.party ? SV.party.id : SV.joinedParty || "";
    };
    api.inviteAll = inviteAll;
    api.onlineList = onlineList;
    api.invitePlayer = invitePlayer;
    // [2026-12-21] a code that lets a D&K friend into this party: PARTY.PASS
    api.friendCode = function () {
      var party = currentParty();
      if (!party) {
        return Promise.reject(new Error("Make or join a party first."));
      }
      return fetchJ("POST", "/api/pinvite", withApp({
        dev: SV.dev,
        party: party,
        friend: true
      })).then(function (r) {
        return party + "." + r.token;
      });
    };

    api.iceFetch = iceFetch;
    api.iceReady = iceReady;
    api.partyLink = partyLink;
    api.linkParty = function () {
      return linkParty;
    };
    api.linkDone = linkDone;
    return api;
  };


  // ===================================================================
  // [v1.1] CHAT AND NAME FILTER
  // Bad words in chat, player names and party names are shown as #####.
  // Uses "obscenity" (a robust filter that also catches l33t speak, spacing
  // tricks and look-alike letters), loaded from jsDelivr when multiplayer is
  // first used, plus a stricter built-in list (below) that always runs too.
  // ===================================================================
  var TXT = {
    lib: null,
    loading: false,
    cache: {},
    cacheN: 0
  };
  var TXT_URL = "https://cdn.jsdelivr.net/npm/obscenity@0.4.6/+esm";
  var txtLoad = function txtLoad() {
    if (TXT.lib || TXT.loading) {
      return;
    }
    TXT.loading = true;
    try {
      // (import() is written this way so the game's tools don't trip on it)
      new Function("u", "return import(u)")(TXT_URL).then(function (m) {
        var matcher = new m.RegExpMatcher(Object.assign({}, m.englishDataset.build(), m.englishRecommendedTransformers));
        var censor = new m.TextCensor().setStrategy(m.fixedCharCensorStrategy("#"));
        TXT.lib = {
          clean: function (s) {
            var found = matcher.getAllMatches(s);
            return found.length ? censor.applyTo(s, found) : s;
          }
        };
        TXT.cache = {};
        TXT.cacheN = 0;
      }, function () {
        TXT.loading = false; // try again later
      });
    } catch (e) {
      TXT.loading = false;
    }
  };
  // The built-in list, used on top of the library (and alone until it loads).
  // It is written in ROT13 (every letter moved 13 places) so the words don't
  // show up as plain text in the program. To add a word, ROT13 it (any online
  // ROT13 tool) and add it with a comma. A "*" before or after a word lets it
  // be part of a longer word on that side ("*shpx*" = anywhere); without it only
  // the whole word counts (so "class", "Dickens" or "grape" are left alone).
  // Look-alike letters (0 for o, $ for s, 1 or ! for i...), repeated letters
  // ("fuuuuck"), dots or dashes inside a word and spaced-out letters are all caught.
  var TXT_LIST = "*shpx*,shx*,shd*,cuhpx*,cuhx*,spx*,sphx*,sxvat,sxa,sxva,sx,spxvat,rssvat,zbgures*,zbsb,fgsh," +
    "tgsb,jgs,yzsnb,bzst,szy,*fuvg*,fug,fuvgr,ohyyfuvg*,*ovgpu*,ovngpu*,ovpu,ovgpurf,phag*," +
    "*gjng*,*jnax*,*wvmm*,*qvyqb*,*cbea*,*avttre*,*avttn*,*snttbg*,*juber*,*fyhg*,nff,nmm,nefr," +
    "qhzonff*,wnpxnff*,sngnff*,fznegnff*,onqnff*,nffubyr*,nefrubyr*,nffung*,nffjvcr*,nffpybja*," +
    "xvffnff,qnza,qnzarq,qnzzvg,qnzavg,tbqqnza*,tbqqnz,uryy,uryyn,penc,penccl,cvff*,obyybpxf,ohttre," +
    "cevpx,cevpxf,qvpx,qvpxf,qvpxurnq*,qvpxsnpr*,qvpxjnq*,pbpx,pbpxf,pbpxfhpx*,onfgneq*,qbhpur*," +
    "wrexbss,wrex bss,wnpx bss,chffl,chffvrf,obbo,obbof,obbovrf,obbol,gvg,gvgf,gvggl,gvggvrf,avccyr*," +
    "cravf*,intvan*,nahf,nany,pyvg,pyvgbevf,phz,phzf,phzzvat,phzfubg*,pernzcvr*,betnfz*,rerpgvba," +
    "obare,obaref,frzra,ubeal,uragnv,zvys,gubg,gubgf,ubr,ubrf,fxnax*,fynt,fyntf,oybjwbo*,unaqwbo*," +
    "evzwbo*,qrrcguebng*,ohggcyht*,ohggubyr*,znfgheong*,snc,snccvat,kkk,afsj,baylsnaf,cbeauho,ahqr," +
    "ahqrf,frkl,frk,frkgvat,frkg,encr,encrf,encrq,encvat,encvfg*,zbyrfg*,crqb,crqbf,crqbcuvyr*,cnrqb," +
    "cnrqbcuvyr*,vaprfg,avt,avtf,avttnu,arteb,puvax,puvaxf,tbbx,tbbxf,fcvp,fcvpf,jrgonpx*,xvxr,xvxrf," +
    "ornare*,pbba,pbbaf,gbjryurnq*,enturnq*,cnxv,cnxvf,snt,sntf,sntbg*,snttl,qlxr,qlxrf,genaal," +
    "genaavrf,ubzb,ubzbf,yrfob,yrfobf,furznyr*,ergneq*,gneq,gneqf,fcnm,fcnfgvp,zbat,anmv,anmvf,urvy," +
    "fvrt urvy,uvgyre,xxx,juvgr cbjre,xlf,xvyy lbhefrys,xvyy hefrys,xvyy he frys,xvyylbhefrys," +
    "arpx lbhefrys";
  var TXT_LOOK = { a: "a4@", b: "b8", e: "e3", g: "g9", i: "i1!l|", l: "l1i|!", o: "o0", s: "s5$z", t: "t7+", z: "z2s" };
  var TXT_HOMO = { "\u0430": "a", "\u0435": "e", "\u043e": "o", "\u0440": "p", "\u0441": "c", "\u0445": "x", "\u0443": "y", "\u0456": "i", "\u043a": "k", "\u043c": "m", "\u0442": "t", "\u0432": "b", "\u043d": "h", "\u0455": "s", "\u0458": "j", "\u03bf": "o", "\u03b1": "a", "\u03b9": "i", "\u03ba": "k", "\u03bd": "v", "\u03c1": "p", "\u03c4": "t", "\u00df": "ss" };
  var TXT_RX = null;
  var TXT_RXS = [];
  var txtRot = function txtRot(s) {
    return s.replace(/[a-z]/g, function (c) {
      return String.fromCharCode((c.charCodeAt(0) - 97 + 13) % 26 + 97);
    });
  };
  var txtCompile = function txtCompile() {
    TXT_RX = [];
    TXT_RXS = [];
    var list = txtRot(TXT_LIST).split(",");
    for (var w = 0; w < list.length; w++) {
      var word = list[w];
      var pre = word.charAt(0) === "*",
        post = word.charAt(word.length - 1) === "*";
      word = word.replace(/\*/g, "");
      if (!word) {
        continue;
      }
      var core = "";
      var letters = word.replace(/ /g, "").length;
      for (var i = 0; i < word.length; i++) {
        var c = word.charAt(i);
        if (c === " ") {
          core += " *";
          continue;
        }
        var cls = (TXT_LOOK[c] || c).replace(/[\\\]\[^$.|?*+()\-]/g, "\\$&");
        // a doubled letter ("ass") must stay doubled in short words, so "as" is fine
        if (word.charAt(i + 1) === c) {
          core += "[" + cls + "]" + (letters <= 4 ? "{2,}" : "+");
          i++;
        } else {
          core += "[" + cls + "]+";
        }
      }
      TXT_RX.push(new RegExp((pre ? "()" : "(^| )") + "(" + (pre ? "[^ ]*?" : "") + core + (post ? "[^ ]*" : "") + ")" + (post ? "" : "(?= |$)"), "g"));
      // (for words split by spaces, "fu ck": the bare word, checked by hand below)
      TXT_RXS.push(letters >= 4 ? { rx: new RegExp(core, "g"), pre: pre, post: post } : null);
    }
  };
  // a simplified copy of the text: lower case, look-alike letters undone,
  // separators inside words dropped; map[] points back into the original
  var txtPlain = function txtPlain(s) {
    var plain = "",
      map = [];
    var t = s;
    for (var i = 0; i < t.length; i++) {
      var ch = t.charAt(i).toLowerCase();
      if (TXT_HOMO[ch]) {
        ch = TXT_HOMO[ch].charAt(0);
      } else if (ch > "\u007f" && ch.normalize) {
        ch = ch.normalize("NFD").charAt(0); // e with an accent -> e
      }
      var last = plain.charAt(plain.length - 1);
      if (/[a-z0-9@$!|+]/.test(ch)) {
        plain += ch;
        map.push(i);
      } else if (/[.\-_*,'"`~^=:;]/.test(ch) && last && last !== " ") {
        continue; // "f.u.c.k" or "f-u-c-k"
      } else if (last !== " ") {
        plain += " ";
        map.push(i);
      }
    }
    return { s: plain, map: map };
  };
  // "f u c k": runs of 3+ single letters are joined into one word
  var txtJoined = function txtJoined(P) {
    var parts = P.s.split(" "),
      s = "",
      map = [],
      at = 0;
    for (var k = 0; k < parts.length; k++) {
      var single = parts[k].length === 1;
      var run = single && (k + 2 < parts.length && parts[k + 1].length === 1 && parts[k + 2].length === 1 || k > 0 && parts[k - 1].length === 1 && (k + 1 < parts.length && parts[k + 1].length === 1 || k > 1 && parts[k - 2].length === 1));
      var nextRun = k + 1 < parts.length && parts[k + 1].length === 1 && single && run;
      for (var q = 0; q < parts[k].length; q++) {
        s += parts[k].charAt(q);
        map.push(P.map[at + q]);
      }
      at += parts[k].length;
      if (k < parts.length - 1) {
        if (!nextRun) {
          s += " ";
          map.push(P.map[at]);
        }
        at++;
      }
    }
    return { s: s, map: map };
  };
  // [2026-12-19] "he'll" is "hell" with the apostrophe taken out: it is put aside as plain letters while the rest is checked
  // (the same as scores-filter.js on the server: change both together)
  var txtBuiltinPlain = function txtBuiltinPlain(s) {
    var mask = [];
    var t = s.replace(/\bhe['\u2019]ll\b/gi, function (m, at) {
      mask.push([at, m.length]);
      return "zzzzz".slice(0, m.length);
    });
    if (mask.length) {
      var r = txtBuiltinPlain(t).split("");
      for (var q = 0; q < mask.length; q++) for (var j = mask[q][0]; j < mask[q][0] + mask[q][1]; j++) r[j] = s.charAt(j);
      return r.join("");
    }
    if (!TXT_RX) {
      txtCompile();
    }
    var out = s.split("");
    var P = txtPlain(s);
    var views = [P, txtJoined(P)];
    for (var v = 0; v < views.length; v++) {
      var V = views[v];
      for (var w = 0; w < TXT_RX.length; w++) {
        var rx = TXT_RX[w];
        rx.lastIndex = 0;
        var m;
        while ((m = rx.exec(V.s)) !== null) {
          var start = m.index + m[1].length,
            end = start + m[2].length - 1;
          if (m[2].length === 0) {
            rx.lastIndex++;
            continue;
          }
          for (var j = V.map[start]; j <= V.map[end]; j++) {
            if (/\S/.test(out[j])) {
              out[j] = "#";
            }
          }
          if (rx.lastIndex <= m.index) {
            rx.lastIndex = m.index + 1;
          }
        }
      }
    }
    // [v1.1] a word split up by spaces ("fu ck", "bi tch"): look at the text with
    // the spaces taken out. It only counts when the word starts where a typed
    // word starts and runs across a space, so "this hit" stays fine.
    var Q = "",
      qmap = [],
      qstart = [];
    for (var c = 0; c < P.s.length; c++) {
      if (P.s.charAt(c) === " ") {
        continue;
      }
      qstart.push(c === 0 || P.s.charAt(c - 1) === " ");
      Q += P.s.charAt(c);
      qmap.push(P.map[c]);
    }
    for (var w2 = 0; w2 < TXT_RXS.length; w2++) {
      var S = TXT_RXS[w2];
      if (!S) {
        continue;
      }
      S.rx.lastIndex = 0;
      var m2;
      while ((m2 = S.rx.exec(Q)) !== null) {
        var a = m2.index,
          b = a + m2[0].length - 1;
        var spans = false;
        for (var q = a + 1; q <= b; q++) {
          if (qstart[q]) {
            spans = true;
          }
        }
        // [2026-12-17] it ends where a typed word ends, or a short ending runs on ("fu cking"):
        // "who really" had "whore" run on into "ally"
        var e = b + 1;
        while (e < Q.length && !qstart[e]) e++;
        var endsOk = e === b + 1 || (S.post && /^(s|es|er|ers|ed|ing|in|y)$/.test(Q.slice(b + 1, e)));
        if (spans && qstart[a] && endsOk) {
          for (var j2 = qmap[a]; j2 <= qmap[b]; j2++) {
            if (/\S/.test(out[j2])) {
              out[j2] = "#";
            }
          }
        }
        S.rx.lastIndex = a + 1;
      }
    }
    return out.join("");
  };
  // [2026-12-25] look-alike "fonts" (bold or script math letters, full-width letters, circled ones, small capitals,
  // upside-down, letters with lines through them, invisible spaces...) are read as plain letters
  // first, and a hit hides the characters as typed (the same as scores-filter.js on the
  // server: change both together)
  var TXT_SMALL = { "\u1d00": "a", "\u0299": "b", "\u1d04": "c", "\u1d05": "d", "\u1d07": "e", "\ua730": "f", "\u0262": "g", "\u029c": "h", "\u026a": "i", "\u1d0a": "j", "\u1d0b": "k", "\u029f": "l", "\u1d0d": "m", "\u0274": "n", "\u1d0f": "o", "\u1d18": "p", "\u01eb": "q", "\u0280": "r", "\ua731": "s", "\u1d1b": "t", "\u1d1c": "u", "\u1d20": "v", "\u1d21": "w", "\u028f": "y", "\u1d22": "z" };
  // upside-down letters, and (read turned round) the plain letters that are another one upside down
  var TXT_FLIP = { "\u0250": "a", "\u0254": "c", "\u01dd": "e", "\u025f": "f", "\u0183": "g", "\u1d77": "g", "\u0265": "h", "\u0131": "i", "\u1d09": "i", "\u027e": "j", "\u029e": "k", "\u05df": "l", "\u026f": "m", "\u0279": "r", "\u0287": "t", "\u028c": "v", "\u028d": "w", "\u028e": "y" };
  var TXT_FLIP_PLAIN = { b: "q", q: "b", d: "p", p: "d", n: "u", u: "n" };
  var TXT_INVISIBLE = /^[\u00ad\u034f\u115f\u1160\u17b4\u17b5\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\u3164\ufeff\uffa0]$/;
  var TXT_MARKS;
  try {
    TXT_MARKS = new RegExp("\\p{M}+", "gu"); // (written this way for browsers that can't read it)
  } catch (e) {
    TXT_MARKS = /[\u0300-\u036f\u0483-\u0489\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]+/g;
  }
  // the text's whole characters (a math letter is two UTF-16 units)
  var txtChars = function txtChars(s) {
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
        var d = s.charCodeAt(i + 1);
        if (d >= 0xdc00 && d <= 0xdfff) {
          out.push(s.charAt(i) + s.charAt(i + 1));
          i++;
          continue;
        }
      }
      out.push(s.charAt(i));
    }
    return out;
  };
  var txtFoldChar = function txtFoldChar(ch) {
    if (ch < "\u0080") {
      return ch;
    }
    if (ch.length === 2) {
      var cp = (ch.charCodeAt(0) - 0xd800) * 0x400 + (ch.charCodeAt(1) - 0xdc00) + 0x10000;
      if (cp >= 0x1f1e6 && cp <= 0x1f1ff) {
        return String.fromCharCode(97 + cp - 0x1f1e6); // (flag letters)
      }
      if (cp >= 0x1f150 && cp <= 0x1f169) {
        return String.fromCharCode(97 + cp - 0x1f150); // (black circled letters)
      }
      if (cp >= 0x1f170 && cp <= 0x1f189) {
        return String.fromCharCode(97 + cp - 0x1f170); // (black squared letters)
      }
    }
    if (TXT_INVISIBLE.test(ch)) {
      return "";
    }
    var low = ch.toLowerCase();
    if (TXT_SMALL[low]) {
      return TXT_SMALL[low];
    }
    // NFKD: a bold b -> b, a full-width w -> w, a circled c -> c, e with an accent -> e + the accent; then the accents and other marks go
    return low.normalize ? low.normalize("NFKD").replace(TXT_MARKS, "") : low;
  };
  // the text as plain letters: text, and owner[j] = which character (of chars) text[j] came from
  var txtFoldRun = function txtFoldRun(chars, order, turn) {
    var text = "",
      owner = [];
    for (var n = 0; n < order.length; n++) {
      var k = order[n],
        ch = chars[k];
      if (turn) {
        var low = ch.toLowerCase();
        ch = TXT_FLIP[low] || TXT_FLIP_PLAIN[low] || ch;
      }
      var f = txtFoldChar(ch);
      for (var q = 0; q < f.length; q++) {
        text += f.charAt(q);
        owner.push(k);
      }
    }
    return { text: text, owner: owner };
  };
  // the characters marked in hit[] as # (one # per UTF-16 unit, so the text keeps its length)
  var txtHash = function txtHash(chars, hit) {
    var out = "";
    for (var k = 0; k < chars.length; k++) {
      if (hit[k] && /\S/.test(chars[k])) {
        out += chars[k].length === 2 ? "##" : "#";
      } else {
        out += chars[k];
      }
    }
    return out;
  };
  var txtHits = function txtHits(R, r, hit) {
    var any = false;
    for (var j = 0; j < r.length; j++) {
      if (r.charAt(j) === "#" && R.text.charAt(j) !== "#") {
        hit[R.owner[j]] = true;
        any = true;
      }
    }
    return any;
  };
  var txtBuiltin = function txtBuiltin(s) {
    s = String(s == null ? "" : s);
    if (!s || /^[\x00-\x7f]*$/.test(s)) {
      return txtBuiltinPlain(s);
    }
    var chars = txtChars(s),
      order = [],
      hit = [],
      flip = false;
    for (var k = 0; k < chars.length; k++) {
      order.push(k);
      if (TXT_FLIP[chars[k].toLowerCase()]) {
        flip = true;
      }
    }
    var R = txtFoldRun(chars, order, false);
    var any = txtHits(R, txtBuiltinPlain(R.text), hit);
    if (flip) {
      var T = txtFoldRun(chars, order.slice().reverse(), true);
      any = txtHits(T, txtBuiltinPlain(T.text), hit) || any;
    }
    return any ? txtHash(chars, hit) : s;
  };
  // [v1.1] Chat: a word split over several messages ("fu" then "ck") is caught by
  // checking each player's last few messages together; the earlier pieces are
  // blanked out too (see mpChatLine).
  TXT.hist = {};
  var cleanChat = function cleanChat(who, s, lines) {
    var now = Date.now();
    var H = (TXT.hist[who] || []).filter(function (h) {
      return now - h.at < 30000;
    }).slice(-3);
    var line = { raw: String(s), at: now, ref: null };
    H.push(line);
    TXT.hist[who] = H;
    var joined = H.map(function (h) {
      return h.raw;
    }).join(" ");
    var cleaned;
    try {
      cleaned = txtBuiltin(joined);
    } catch (e) {
      cleaned = joined;
    }
    var at = 0;
    for (var i = 0; i < H.length; i++) {
      var part = cleaned.slice(at, at + H[i].raw.length);
      at += H[i].raw.length + 1;
      if (H[i].ref && part.indexOf("#") >= 0) {
        // blank the same letters in the line already shown
        var shown = H[i].ref.x.split("");
        for (var k = 0; k < part.length && k < shown.length; k++) {
          if (part.charAt(k) === "#" && /\S/.test(shown[k])) {
            shown[k] = "#";
          }
        }
        H[i].ref.x = shown.join("");
      }
      if (i === H.length - 1) {
        var alone = cleanText(s).split("");
        for (var k2 = 0; k2 < part.length && k2 < alone.length; k2++) {
          if (part.charAt(k2) === "#") {
            alone[k2] = "#";
          }
        }
        return { text: alone.join(""), line: line };
      }
    }
    return { text: cleanText(s), line: line };
  };
  // the filtered text (cached: names are drawn every frame)
  var cleanText = function cleanText(s) {
    s = String(s == null ? "" : s);
    if (!s) {
      return s;
    }
    var hit = TXT.cache[s];
    if (hit !== undefined) {
      return hit;
    }
    var r = s;
    try {
      r = TXT.lib ? TXT.lib.clean(s) : s;
    } catch (e) {}
    try {
      r = txtBuiltin(r); // the built-in list always runs too (stricter)
    } catch (e) {}
    if (TXT.cacheN > 500) {
      TXT.cache = {};
      TXT.cacheN = 0;
    }
    TXT.cache[s] = r;
    TXT.cacheN++;
    return r;
  };

  // [v1.9] Personal info and links in chat show as ### (on the sender's screen and
  // everyone else's, also when an older or changed game sends them): web addresses
  // and "something dot com", emails, phone numbers, @handles, street addresses, and
  // the names of apps people use to move a chat somewhere else.
  var CHAT_PRIVATE = [
    /\b(?:https?:\/\/|www\.)\S+/gi,
    /\b[\w.+-]+\s*(?:@|\(at\)|\[at\]|\s+at\s+)\s*[\w-]+\s*(?:\.|\(dot\)|\[dot\]|\s+dot\s+)\s*[a-z]{2,}\b/gi,
    /\b[a-z0-9-]{2,}(?:\.|\s*\(dot\)\s*|\s*\[dot\]\s*|\s+dot\s+)(?:com|net|org|gg|io|co|me|tv|app|xyz|ly|us|uk|ca|link|site|online|info|be|gl|to|live|fun)\b(?:\/\S*)?/gi,
    /(?:\+?\d[\s().-]*){10,}/g,
    /\(?\b\d{3}\)?[\s.-]+\d{3}[\s.-]+\d{4}\b/g,
    /\b\d{3}[\s.-]\d{4}\b/g,
    /(^|\s)@[a-z0-9_.]{3,}/gi,
    /\b\d{1,6}\s+(?:[a-z]+\s+){1,2}(?:street|avenue|ave|road|rd|drive|lane|ln|court|boulevard|blvd|circle|parkway|pkwy|highway|hwy|terrace)\b\.?/gi,
    /\b(?:discord|snapchat|snap chat|instagram|tiktok|tik tok|whatsapp|whats app|telegram|kik|facebook|messenger)\b/gi
  ];
  var hidePrivatePlain = function hidePrivatePlain(text) {
    var out = String(text);
    for (var i = 0; i < CHAT_PRIVATE.length; i++) {
      out = out.replace(CHAT_PRIVATE[i], function (m, lead) {
        var keep = typeof lead === "string" && /^\s*$/.test(lead) ? lead : "";
        return keep + m.slice(keep.length).replace(/\S/g, "#");
      });
    }
    return out;
  };
  // [2026-12-25] and typed in those "fonts" (as on the server)
  var hidePrivate = function hidePrivate(text) {
    var out = hidePrivatePlain(text);
    if (/^[\x00-\x7f]*$/.test(out)) {
      return out;
    }
    var chars = txtChars(out),
      order = [],
      hit = [];
    for (var k = 0; k < chars.length; k++) {
      order.push(k);
    }
    var R = txtFoldRun(chars, order, false);
    return txtHits(R, hidePrivatePlain(R.text), hit) ? txtHash(chars, hit) : out;
  };

  // ===================================================================
  // CHAT AND MODERATION (from DASH Parkour): the rules, typing help for games
  // drawn on a canvas, the website's D&K accounts, the chat lines and the
  // chat commands. Logic only: each game draws its own chat, boxes and lists.
  // ===================================================================

  // ---- the rules ----
  // Shown before a player's first multiplayer game (and with /rules). The game
  // draws them; this keeps the text and whether this device agreed.
  var RULES_TEXT = "- Be kind: no bullying, hate, or rude or hurtful names.\n" + "- Keep your personal info private: never share your real name, age, school, address, phone number, email or social media.\n" + "- No links, and don't ask people to move to other apps or sites.\n" + "- Don't try to get around the chat filter.\n" + "- The rules count everywhere: in private parties too, and even messages that showed as ### can get you banned.\n" + "- Moderators can remove or ban players who break these rules. See someone breaking them? Type /report and their name in chat.\n\n" + "Chat goes straight between players: the game's server never sees or saves it, unless someone types /report (then the recent chat goes to the moderators). The server keeps party and player names for its last 50 parties so moderators can sort out problems, and a random number for your device to count players and keep bans.\n\n" + "Under 13? Ask a parent before playing online. Chat can be turned off in Settings. Type /rules in chat to see this again.";
  // cfg: key (where "agreed" is kept on this device), text (the game's own rules)
  function rules(cfg) {
    cfg = cfg || {};
    var key = cfg.key || "dk-mp-rules-" + (cfg.app || "game");
    var text = cfg.text || RULES_TEXT;
    var agreed = false; // (when this browser can't keep it)
    return {
      text: text,
      ok: function () {
        try {
          return window.localStorage.getItem(key) === "yes";
        } catch (e) {
          return agreed;
        }
      },
      agree: function () {
        agreed = true;
        try {
          window.localStorage.setItem(key, "yes");
        } catch (e) {}
      },
      // the rules as chat lines: a sentence a line (a chat line stops at 200 characters)
      lines: function () {
        var out = [];
        text.split("\n").forEach(function (ln) {
          (ln.match(/[^.?!]+[.?!]*\s*/g) || []).forEach(function (bit) {
            if (bit.replace(/\s+/g, "")) {
              out.push(bit.replace(/\s+$/, ""));
            }
          });
        });
        return out;
      }
    };
  }

  // ---- typing help ----
  // A game drawn on a canvas has no text boxes of its own: these do the typing.
  var wordLeft = function (t, i) {
    while (i > 0 && /\s/.test(t.charAt(i - 1))) {
      i--;
    }
    while (i > 0 && !/\s/.test(t.charAt(i - 1))) {
      i--;
    }
    return i;
  };
  var wordRight = function (t, i) {
    while (i < t.length && /\s/.test(t.charAt(i))) {
      i++;
    }
    while (i < t.length && !/\s/.test(t.charAt(i))) {
      i++;
    }
    return i;
  };
  // One key for a line with a cursor and a history (the chat bar).
  // st: { text, cur (undefined: at the end), hist (what was sent, oldest first),
  //       histI (-1: what's being typed, kept in draft), draft, scroll }
  // k: { key: "a" | "Backspace" | "Delete" | "ArrowLeft" | "ArrowRight" | "Home" | "End"
  //      | "ArrowUp" | "ArrowDown" | "PageUp" | "PageDown", word: (Ctrl/Alt), line: (Cmd) }
  // Changes st; true if the text changed.
  var lineKey = function (st, k, max) {
    max = max || 200;
    var t = String(st.text || ""),
      before = t;
    var c = st.cur === undefined ? t.length : Math.min(Math.max(st.cur, 0), t.length);
    var hist = st.hist || [];
    if (st.histI === undefined) {
      st.histI = -1;
    }
    switch (k.key) {
      case "ArrowLeft":
        c = k.line ? 0 : k.word ? wordLeft(t, c) : Math.max(0, c - 1);
        break;
      case "ArrowRight":
        c = k.line ? t.length : k.word ? wordRight(t, c) : Math.min(t.length, c + 1);
        break;
      case "Home":
        c = 0;
        break;
      case "End":
        c = t.length;
        break;
      case "Delete":
        t = t.slice(0, c) + t.slice(k.word ? wordRight(t, c) : c + 1);
        break;
      case "Backspace":
        var from = k.line ? 0 : k.word ? wordLeft(t, c) : Math.max(0, c - 1);
        t = t.slice(0, from) + t.slice(c);
        c = from;
        break;
      case "ArrowUp":
      case "ArrowDown":
        var up = k.key === "ArrowUp";
        var ni = st.histI + (up ? 1 : -1);
        if (ni >= hist.length || ni < -1) {
          break;
        }
        if (st.histI === -1) {
          st.draft = t;
        }
        st.histI = ni;
        t = ni === -1 ? st.draft || "" : hist[hist.length - 1 - ni];
        c = t.length;
        break;
      case "PageUp":
      case "PageDown":
        st.scroll = Math.max(0, (st.scroll || 0) + (k.key === "PageUp" ? 6 : -6));
        break;
      default:
        if (k.key.length === 1 && t.length < max) {
          t = t.slice(0, c) + k.key + t.slice(c);
          c++;
        }
    }
    st.text = t;
    st.cur = c >= t.length ? undefined : c;
    return t !== before;
  };
  // what was sent goes in the history (Up brings it back); the list is st.hist
  var remember = function (st, msg, keep) {
    if (msg) {
      st.hist = st.hist || [];
      if (st.hist[st.hist.length - 1] !== msg) {
        st.hist.push(msg);
        if (st.hist.length > (keep || 30)) {
          st.hist.shift();
        }
      }
    }
    st.histI = -1;
    st.cur = undefined;
    st.scroll = 0;
  };
  // One key for a short field typed at its end (a name, a passcode, a code).
  // o: { max, allow(ch) (false: that letter can't be typed), code (a join code:
  // Ctrl+Backspace takes a group, o.format puts the dashes back), format(v) }
  // Returns the new value.
  var fieldKey = function (val, k, o) {
    o = o || {};
    val = String(val || "");
    var max = o.max || 200,
      code = !!o.code;
    if (k.key === "Backspace") {
      if (code) {
        val = val.replace(/[^0-9a-z]/gi, ""); // the dashes come back by themselves
      }
      if (k.line) {
        val = "";
      } else if (k.word) {
        // spaces before the cursor, then one word (or one run of punctuation)
        val = val.replace(/\s+$/, "");
        val = code ? val.slice(0, -4) : val.replace(/([A-Za-z0-9_À-￿]+|[^A-Za-z0-9_À-￿\s]+)$/, "");
      } else {
        val = val.slice(0, -1);
      }
    } else if (k.key.length === 1 && val.length < max && (!o.allow || o.allow(k.key))) {
      val += k.key;
    }
    if (code && o.format) {
      val = o.format(val);
    }
    return val;
  };
  // A held key repeats: after 0.42 s, then 25 times a second, until it is let go,
  // the typing stops or moves somewhere else, or another key is pressed. (Some
  // computers don't repeat keys themselves: a Mac holding a letter, for one.)
  // cfg: target() (where the typing goes now, null if nowhere), run(k) (one more)
  var repeater = function (cfg) {
    var held = null;
    var letGo = function () {
      if (held) {
        clearTimeout(held.timer);
        held = null;
      }
    };
    var hold = function (code, k) {
      letGo();
      var h = held = { code: code, k: k, target: cfg.target() };
      var again = function () {
        if (held !== h) {
          return;
        }
        if (cfg.target() !== h.target) {
          letGo();
          return;
        }
        cfg.run(h.k);
        h.timer = setTimeout(again, 40);
      };
      h.timer = setTimeout(again, 420);
    };
    window.addEventListener("blur", letGo);
    document.addEventListener("visibilitychange", letGo);
    return {
      hold: hold,
      letGo: letGo,
      held: function () {
        return held;
      }
    };
  };
  // Phones only open their keyboard when a finger lands on a real text box, so
  // each text field the game draws (and its chat bar) gets an invisible <input>
  // laid exactly over it. The finger taps the real box, the phone opens its
  // keyboard, and what is typed is copied into the game's field.
  // cfg: attr (the boxes' attribute, also their key's), toPage(x, y, w, h) -> { left,
  //   top, width, height } (the game's units to page pixels), value(key), focus(key, el),
  //   input(key, el) (the game reads el.value, and may change it), blur(key, el, early)
  //   (early: within 0.3 s of the focus, when phones send a stray blur),
  //   keyboard() (a phone keyboard comes up: hold the page still), keyboardSet(open),
  //   keyboardGone() (after it went: the game sizes itself again), boxAttrs(key)
  //   -> { autocapitalize, enterkeyhint, label }
  var phoneBoxes = function (cfg) {
    var attr = cfg.attr || "data-dk-box";
    var B = { boxes: {}, focusAt: 0, kb: false };
    var setKb = function (on) {
      B.kb = on;
      if (cfg.keyboardSet) {
        cfg.keyboardSet(on);
      }
    };
    var noScroll = false;
    var isBox = function (el) {
      return !!(el && el.getAttribute && el.getAttribute(attr));
    };
    // one of these boxes (not another box over the game with the same attribute)
    var own = function (el) {
      return isBox(el) && B.boxes[el.getAttribute(attr)] === el;
    };
    var box = function (key) {
      if (B.boxes[key]) {
        return B.boxes[key];
      }
      var a = cfg.boxAttrs ? cfg.boxAttrs(key) || {} : {};
      var el = document.createElement("input");
      el.type = "text";
      el.setAttribute(attr, key);
      el.setAttribute("autocomplete", "off");
      el.setAttribute("autocapitalize", a.autocapitalize || "off");
      el.setAttribute("autocorrect", "off");
      el.setAttribute("spellcheck", "false");
      el.setAttribute("enterkeyhint", a.enterkeyhint || "done");
      el.setAttribute("aria-label", a.label || key);
      // invisible, but a real box the finger can land on (16px text: no zooming in)
      el.style.cssText = "position:fixed;left:-9999px;top:0;width:10px;height:10px;margin:0;padding:0;border:0;outline:0;" + "opacity:0;background:transparent;color:transparent;caret-color:transparent;font-size:16px;z-index:20;" + "-webkit-user-select:text;user-select:text;-webkit-tap-highlight-color:rgba(0,0,0,0);";
      el.addEventListener("focus", function () {
        B.focusAt = Date.now();
        setKb(!!(cfg.keyboard && cfg.keyboard()));
        if (B.kb) {
          // the page keeps its height while the keyboard is up (it used to shrink to the
          // space above the keyboard, and the game, centred in it, moved up with it)
          if (!document.body.style.height) {
            var keepH = document.documentElement.clientHeight || window.innerHeight;
            document.documentElement.style.height = document.body.style.height = keepH + "px";
          }
          el.style.top = "2px"; // (right away, before the phone decides to scroll to it)
          el.__dkAt = "";
          if (!noScroll) {
            noScroll = true;
            window.addEventListener("scroll", function () {
              if (B.kb && (window.scrollY || window.scrollX)) {
                window.scrollTo(0, 0);
              }
            });
          }
        }
        if (cfg.focus) {
          cfg.focus(key, el);
        }
        el.value = cfg.value ? cfg.value(key) : "";
      });
      el.addEventListener("input", function () {
        if (cfg.input) {
          cfg.input(key, el);
        }
      });
      el.addEventListener("blur", function () {
        if (B.kb) {
          setKb(false);
          setTimeout(function () {
            if (!B.kb) {
              document.documentElement.style.height = document.body.style.height = "";
              window.scrollTo(0, 0);
              if (cfg.keyboardGone) {
                cfg.keyboardGone();
              }
            }
          }, 350); // (after the keyboard has gone)
        }
        if (cfg.blur) {
          cfg.blur(key, el, Date.now() - B.focusAt < 300);
        }
      });
      document.body.appendChild(el);
      B.boxes[key] = el;
      return el;
    };
    // lay a box over something drawn at x, y, w, h (the game's units)
    var place = function (el, x, y, w, h) {
      var r = cfg.toPage(x, y, w, h);
      var top = Math.round(r.top);
      if (B.kb && document.activeElement === el) {
        // the box being typed in (invisible) waits at the top of the screen, so the
        // phone doesn't scroll the game up to show it
        top = Math.round(window.visualViewport ? window.visualViewport.offsetTop + 2 : 2);
      }
      var L = Math.round(r.left),
        W = Math.max(8, Math.round(r.width)),
        H = Math.max(8, Math.round(r.height));
      var css = "left:" + L + "px;top:" + top + "px;width:" + W + "px;height:" + H + "px;";
      if (el.__dkAt !== css) {
        el.__dkAt = css;
        el.style.left = L + "px";
        el.style.top = top + "px";
        el.style.width = W + "px";
        el.style.height = H + "px";
      }
      el.style.display = "block";
    };
    var hide = function (el) {
      if (document.activeElement === el) {
        el.blur();
      }
      if (el.style.display !== "none") {
        el.style.display = "none";
        el.__dkAt = "";
      }
    };
    // Each frame: want = { key: { x, y, w, h, masked } } for the fields on screen now.
    // Those get boxes over them; the others are hidden. typingAt(key) says whether the
    // game is still typing there: a box it stopped typing in lets go (that puts the
    // keyboard away), and one it is typing in follows changes the game made (a paste,
    // Enter...) unless follow(key) is false.
    var frame = function (want, typingAt, follow) {
      for (var k in want) {
        var el = box(k);
        var t = want[k].masked ? "password" : "text";
        if (el.type !== t) {
          el.type = t;
        }
        place(el, want[k].x, want[k].y, want[k].w, want[k].h);
      }
      for (var b in B.boxes) {
        if (!want[b]) {
          hide(B.boxes[b]);
        }
      }
      var act = document.activeElement;
      if (own(act) && typingAt) {
        var ak = act.getAttribute(attr);
        var there = typingAt(ak);
        if (!there && Date.now() - B.focusAt > 300) {
          act.blur();
        } else if (there && (!follow || follow(ak)) && cfg.value && act.value !== cfg.value(ak)) {
          act.value = cfg.value(ak);
        }
      }
    };
    // open the keyboard on a box (it has to be on screen)
    var focus = function (key) {
      var el = B.boxes[key];
      if (!el || document.activeElement === el) {
        return;
      }
      B.focusAt = Date.now();
      try {
        el.focus();
      } catch (e) {}
    };
    return {
      box: box,
      place: place,
      hide: hide,
      frame: frame,
      focus: focus,
      isBox: isBox,
      own: own,
      boxes: B.boxes,
      keyboardOpen: function () {
        return B.kb;
      },
      focusAt: function () {
        return B.focusAt;
      }
    };
  };
  var typing = {
    lineKey: lineKey,
    remember: remember,
    fieldKey: fieldKey,
    repeater: repeater,
    phoneBoxes: phoneBoxes,
    wordLeft: wordLeft,
    wordRight: wordRight
  };

  // ---- the website's D&K accounts (dk-scores.js) ----
  // Signed in, a player has a key; Digitsofpi and Kineto ("dev") and the helpers they
  // appoint are staff. The servers check the key, so nothing here is trusted by itself.
  // cfg: game (its tag for bug reports), server (a partyServer, for party bans)
  function accounts(cfg) {
    cfg = cfg || {};
    var S = function () {
      return window.DKScores;
    };
    var on = function () {
      return !!(S() && S().call);
    };
    var player = function () {
      return S() && S().player || null;
    };
    var stored = function () {
      try {
        return window.localStorage.getItem("dk.scores.key") || "";
      } catch (e) {
        return "";
      }
    };
    // this browser's account key (signed in), sent when making or joining a party
    var key = function () {
      return player() ? stored() : "";
    };
    var staff = function () {
      var p = player();
      return p && (p.role === "dev" || p.role === "helper") ? p : null;
    };
    var staffKey = function () {
      return staff() ? stored() : "";
    };
    var txt = function (s) {
      return String(s || "").replace(/'/g, "’");
    };
    var api = {
      on: on,
      player: player,
      key: key,
      staff: staff,
      staffKey: staffKey,
      helper: function () {
        var p = staff();
        return !!p && p.role === "helper";
      },
      dev: function () {
        var p = staff();
        return !!p && p.role === "dev";
      },
      // /report: a player's name and the chat ([2026-12-15] everyone's lines in order, as
      // typed: [{ n, x }]), to Digits and Kineto. A promise of { text }, or a rejection
      // with { error }.
      report: function (name, lines, party) {
        return S().call("/report", { name: txt(name), lines: (lines || []).slice(-60), party: party || "" });
      },
      // /bugreport: what went wrong (10 letters or more) and where (the game's words)
      bugTooShort: function (text) {
        return String(text || "").replace(/^\s+|\s+$/g, "").length < 10;
      },
      bug: function (text, where) {
        return S().call("/bug", { text: text, game: cfg.game || "", where: where || "" });
      },
      // staff: an account's ban ("ban", "tempban" with secs, "unban")
      account: function (action, name, secs) {
        return S().call("/" + action, { name: txt(name), secs: secs || undefined });
      },
      // staff: the party server's /kick, /ban, /unban for a party. A promise of { text }.
      party: function (action, name, party) {
        return cfg.server.fetch("POST", "/api/admin", { key: staffKey(), action: action, party: party || "", name: txt(name) });
      }
    };
    return api;
  }

  // ---- the chat ----
  // cfg: state (keeps chatLines and myId there; DASH passes MP), net (a session, to
  //   send), max (lines kept, 120), seesRaw() (this player sees others' lines as typed:
  //   staff judging reports), me() -> { name, color, extra } (this player's own lines),
  //   enabled() (false: chat is off in the settings), commands (from DKMP.commands),
  //   say(t) (shown instead of the line about links and personal info, if given),
  //   onLine(row) (each new line, as it is added)
  // Each line: { n (name, filtered), x (the text shown), raw (as typed, for /report),
  //   c (color), k (its own number), t (age, for the game), ...extra }. A line with no
  //   name is the game's own (a system line).
  var PRIVATE_NOTE = "Links and personal info (phone numbers, emails, addresses, other apps) can't be shared in chat.";
  function chat(cfg) {
    var st = cfg.state || {};
    if (!st.chatLines) {
      st.chatLines = [];
    }
    var seq = 0;
    var line = function (name, text, colorIdx, extra) {
      var raw = String(text).slice(0, 200);
      if (name) {
        raw = hidePrivate(raw);
      }
      // bad words show as ###, also when split over several messages
      var C = name ? cleanChat(name + "|" + colorIdx, raw) : { text: cleanText(raw), line: null };
      // staff see players' lines as typed (no ### for bad words), to judge reports;
      // everyone else still sees them filtered. (Links and personal info are taken out
      // in the sender's game, so nobody gets those.)
      var seesRaw = !!name && !!(cfg.seesRaw && cfg.seesRaw());
      var row = {
        n: cleanText(name),
        x: seesRaw ? raw : C.text,
        raw: name ? raw : "",
        c: colorIdx
      };
      if (extra) {
        for (var e in extra) {
          row[e] = extra[e];
        }
      }
      row.k = ++seq;
      row.t = 0;
      if (C.line) {
        C.line.ref = row;
      }
      st.chatLines.push(row);
      if (st.chatLines.length > (cfg.max || 120)) {
        st.chatLines.shift();
      }
      if (cfg.onLine) {
        cfg.onLine(row); // (a game that draws its chat elsewhere, e.g. Unity)
      }
      return row;
    };
    var system = function (text) {
      return line("", text, -1);
    };
    // Send what was typed (Enter). slashOpened: the chat was opened with / (the / isn't in
    // the text), so a line starting with a command's name is that command. Returns the
    // message sent ("" for a command or nothing).
    var send = function (msg, slashOpened) {
      msg = String(msg || "").replace(/^\s+|\s+$/g, "");
      var C = cfg.commands;
      if (msg && slashOpened && msg.charAt(0) !== "/" && C && C.WORDS.test(msg)) {
        msg = "/" + msg;
      }
      if (msg && C && C.run(msg)) {
        msg = ""; // a /command, not a chat message
      }
      if (msg && hidePrivate(msg) !== msg) {
        msg = hidePrivate(msg);
        if (cfg.say) {
          cfg.say(PRIVATE_NOTE);
        } else {
          system(PRIVATE_NOTE);
        }
      }
      if (msg) {
        var me = cfg.me ? cfg.me() : {};
        line(me.name || "me", msg, me.color === undefined ? 0 : me.color, me.extra);
        if (cfg.net) {
          cfg.net.broadcast({ t: "chat", id: st.myId, x: msg });
        }
      }
      return msg;
    };
    // A "chat" message arrived: pl is who sent it ({ name, color }). False if chat is off.
    var receive = function (m, pl, extra) {
      if (cfg.enabled && !cfg.enabled()) {
        return false;
      }
      line(pl ? pl.name : "?", m.x, pl ? pl.color : 0, extra);
      return true;
    };
    // [2026-12-15] the chat for /report: every player's line in order, as typed (the
    // system's own lines left out): [{ n, x }]
    var context = function () {
      var out = [];
      for (var i = 0; i < st.chatLines.length; i++) {
        var R = st.chatLines[i];
        if (R.n && (R.raw || R.x)) {
          out.push({ n: R.n, x: R.raw || R.x });
        }
      }
      return out.slice(-60);
    };
    // the names that wrote in this chat (as shown)
    var names = function () {
      var out = [];
      for (var i = 0; i < st.chatLines.length; i++) {
        var n = st.chatLines[i].n;
        if (n && out.indexOf(n) < 0) {
          out.push(n);
        }
      }
      return out;
    };
    // what a player wrote in this chat (as typed), for /report
    var said = function (name) {
      var lc = cleanText(name).toLowerCase(),
        out = [];
      for (var i = 0; i < st.chatLines.length; i++) {
        var R = st.chatLines[i];
        if (R.n && R.n.toLowerCase() === lc) {
          out.push(R.raw || R.x);
        }
      }
      return out;
    };
    return {
      line: line,
      system: system,
      send: send,
      receive: receive,
      said: said,
      context: context,
      names: names,
      lines: function () {
        return st.chatLines;
      },
      PRIVATE_NOTE: PRIVATE_NOTE,
      // (the commands need the chat for /report, so they are made after it)
      useCommands: function (c) {
        cfg.commands = c;
      }
    };
  }

  // ---- chat commands ----
  // /rules, /commands (/help), /report NAME, /bugreport; staff: /kick NAME; Digitsofpi
  // and Kineto: /ban NAME, /tempban NAME SECONDS, /unban NAME. A game adds its own.
  // cfg: chat, accounts, rules, server (a partyServer), say(t) (a system chat line),
  //   toast(t), players() (the players: a list or an object of { id, name }), myId(),
  //   isHost(), dev() (Digitsofpi or Kineto, checked), helper(), serverOn() (playing
  //   through the party server), partyId(), showRules() (true: the game showed them;
  //   otherwise they go in the chat), bugBox(text) (the game's box for a bug report),
  //   kick(player, byMod) (the host takes them out; byMod: a moderator asked), extra: [{ name, re, ok(), run(msg) }],
  //   extraWords (more command names), devHelp (more lines in a developer's /commands)
  function commands(cfg) {
    var say = function (t) {
      cfg.say(t);
    };
    var names = ["rules", "commands", "help", "friend", "report", "bugreport", "kick", "banall", "ban", "tempban", "unban"].concat(cfg.extraWords || []);
    // (a line after the / that opened the chat starting with one of these is that command)
    var WORDS = new RegExp("^(" + names.join("|") + ")(\\s|$)", "i");
    var A = cfg.accounts;
    var findPlayer = function (name) {
      var P = cfg.players() || {},
        found = null;
      for (var k in P) {
        if (P[k] && String(P[k].name).toLowerCase() === name.toLowerCase()) {
          found = P[k];
        }
      }
      return found;
    };
    var list = function () {
      var dev = cfg.dev(),
        hl = !dev && cfg.helper();
      var L = ["/rules: the multiplayer rules", "/commands: this list", "/friend NAME: send a D&K friend request (or accept theirs)", "/report NAME: send a player's chat to Digits and Kineto", "/bugreport: tell Digits and Kineto about a bug"];
      if (dev || hl) {
        L.push("/kick NAME: take a player out of this party");
      }
      if (dev) {
        L.push("/ban NAME: delete their D&K account and its times (the name can't be used again)", "/tempban NAME SECONDS: lock their account for that long (times kept)", "/unban NAME: end a ban or a temp ban", "/banall NAME: ban them and delete every account on their device or address (says who first)");
        L = L.concat(cfg.devHelp || []);
      }
      return { title: (dev ? "Developer" : hl ? "Helper" : "Your") + " commands:", lines: L };
    };
    // not signed in to a staff account: says so
    var needKey = function (why) {
      if (cfg.toast) {
        cfg.toast("Sign in to your D&K account first (Digitsofpi, Kineto or a helper) " + why + ".");
      }
    };
    var account = function (action, name, then, secs) {
      if (!A.staffKey()) {
        needKey("to /" + action);
        return;
      }
      A.account(action, name, secs).then(function (j) {
        say(j.text || "Done.");
        if (then) {
          then(); // (done: now out of the party)
        }
      }, function (e) {
        say(e && e.error || "That didn't work.");
      });
    };
    // (quiet: only says something if there was an old ban to end, since the account's
    // unban already answered)
    var partyAdmin = function (action, name, quiet) {
      if (!A.staffKey()) {
        needKey("to /" + action);
        return;
      }
      A.party(action, name, cfg.partyId()).then(function (r) {
        if (!(quiet && /^Nobody called/.test(r.text || ""))) {
          say(r.text || "Done.");
        }
      }, function (e) {
        if (!quiet) {
          say(e.message);
        }
      });
    };
    // Runs a chat line that is a command: true if it was one (then it isn't sent)
    var run = function (msg) {
      if (/^\/(commands|help)\s*$/i.test(msg)) {
        var cl = list();
        say(cl.title);
        cl.lines.forEach(say);
        return true;
      }
      if (/^\/bugreport\b/i.test(msg)) {
        if (!A.on() || !A.key()) {
          say(A.on() ? "Sign in to your D&K account to report a bug." : "Bug reports need the D&K accounts (this game on the website).");
          return true;
        }
        cfg.bugBox(msg.replace(/^\/bugreport\b\s*/i, ""));
        return true;
      }
      if (/^\/rules\s*$/i.test(msg)) {
        if (!(cfg.showRules && cfg.showRules())) {
          cfg.rules.lines().forEach(say);
        }
        return true;
      }
      var X = cfg.extra || [];
      for (var xi = 0; xi < X.length; xi++) {
        if (X[xi].re.test(msg) && (!X[xi].ok || X[xi].ok())) {
          X[xi].run(msg);
          return true;
        }
      }
      // [2026-12-21] /friend NAME: a friend request to their D&K account (theirs accepted, if
      // they asked first). The start of a name in this party is enough when only one fits
      var fm = /^\/friend\b\s*(.*)$/i.exec(msg);
      if (fm) {
        if (!A.on() || !A.key()) {
          say("Sign in to your D&K account to add friends.");
          return true;
        }
        var fname = fm[1].replace(/^\s+|\s+$/g, "").slice(0, 16);
        if (!fname) {
          say("Type /friend and the player's name.");
          return true;
        }
        if (!findPlayer(fname)) {
          var FP = cfg.players() || {},
            fits = [];
          for (var fk in FP) {
            if (FP[fk] && String(FP[fk].name).toLowerCase().indexOf(fname.toLowerCase()) === 0) {
              fits.push(FP[fk].name);
            }
          }
          if (fits.length === 1) {
            fname = fits[0];
          }
        }
        window.DKScores.call("/social/request", {
          name: fname
        }).then(function (j) {
          var now = (j.friends || []).some(function (f) {
            return f.name.toLowerCase() === fname.toLowerCase();
          });
          say(now ? "You and " + fname + " are friends now." : "Friend request sent to " + fname + ".");
        }, function (e) {
          say(e && e.error || "That didn't work.");
        });
        return true;
      }
      // /report NAME: the player's name and what they wrote in this chat go to Digits
      // and Kineto, who can ban them (everyone signed in)
      var rp = /^\/report\b\s*(.*)$/i.exec(msg);
      if (rp) {
        if (!A.on() || !A.key()) {
          say(A.on() ? "Sign in to your D&K account to report someone." : "Reports need the D&K accounts (this game on the website).");
          return true;
        }
        var rname = rp[1].replace(/^\s+|\s+$/g, "").slice(0, 16);
        if (!rname) {
          say("Type /report and the player's name.");
          return true;
        }
        // ([2026-12-15] only someone in this party or in this chat: a misspelled name, or
        // words that aren't a name, sent reports with nothing in them. The start of a name
        // is enough when only one player's name starts that way.)
        var rt = findPlayer(rname);
        var who = rt ? rt.name : "";
        if (!who) {
          var all = [],
            P = cfg.players() || {};
          for (var pk in P) {
            if (P[pk] && P[pk].id !== cfg.myId() && P[pk].name) {
              all.push(String(P[pk].name));
            }
          }
          var me0 = A.player() ? A.player().name.toLowerCase() : "";
          (cfg.chat.names ? cfg.chat.names() : []).forEach(function (n) {
            if (n.toLowerCase() !== me0 && all.indexOf(n) < 0) {
              all.push(n);
            }
          });
          var lc0 = rname.toLowerCase();
          var exact = all.filter(function (n) {
            return n.toLowerCase() === lc0;
          });
          var starts = all.filter(function (n) {
            return n.toLowerCase().indexOf(lc0) === 0;
          });
          who = exact.length ? exact[0] : starts.length === 1 ? starts[0] : "";
          if (!who) {
            say(starts.length > 1 ? "More than one player's name starts with " + rname + ". Type more of it." : "Nobody called " + rname + " is in this party or this chat. Check the spelling.");
            return true;
          }
        }
        if (rt && rt.id === cfg.myId() || A.player() && who.toLowerCase() === A.player().name.toLowerCase()) {
          say("That's you!");
          return true;
        }
        A.report(who, cfg.chat.context ? cfg.chat.context() : cfg.chat.said(who), cfg.partyId()).then(function (j) {
          say(j.text || "Reported.");
        }, function (e) {
          say(e && e.error || "That didn't work.");
        });
        return true;
      }
      // [2026-12-23] /banall NAME says who it would be; /banall NAME yes [why] does it
      var all = /^\/banall\b\s*(\S*)(\s+yes\b)?\s*(.*)$/i.exec(msg);
      if (all) {
        if (!cfg.dev()) say("Unknown command.");
        else if (!A.on()) say("That needs the D&K accounts (this game on the website).");
        else if (!all[1]) say("Type /banall and the player's name.");
        else {
          window.DKScores.call("/banall", { name: all[1], confirm: !!all[2], why: all[2] ? all[3] : "" }).then(function (j) {
            say(j.text + (all[2] ? "" : " To do it: /banall " + all[1] + " yes, then why."));
          }, function (e) {
            say(e && e.error || "That didn't work.");
          });
        }
        return true;
      }
      var m = /^\/(kick|ban|unban|tempban)\b\s*(.*)$/i.exec(msg);
      if (!m) {
        if (/^\/[a-z]+(\s|$)/i.test(msg)) {
          say("Unknown command. Type /commands to see them.");
          return true;
        }
        return false;
      }
      // helpers: /kick only (and /report)
      if (!cfg.dev() && !(cfg.helper() && m[1].toLowerCase() === "kick")) {
        say(cfg.helper() ? "Helpers can /kick and /report, nothing else." : "Unknown command.");
        return true;
      }
      var cmd = m[1].toLowerCase(),
        name = m[2].replace(/^\s+|\s+$/g, "").slice(0, 16),
        secs = 0;
      if (cmd === "tempban") {
        var tb = /^(.+?)\s+(\d+)\s*$/.exec(m[2].replace(/^\s+|\s+$/g, ""));
        if (!tb || !A.on()) {
          say(A.on() ? "Type /tempban, the player's name and how many seconds (/tempban NAME 600)." : "Temp bans need the D&K accounts (this game on the website).");
          return true;
        }
        name = tb[1].slice(0, 16);
        secs = +tb[2];
      }
      if (!name) {
        say("Type /" + cmd + " and the player's name.");
        return true;
      }
      var target = findPlayer(name);
      if (target && target.id === cfg.myId()) {
        say("That's you!");
        return true;
      }
      var onServer = cfg.serverOn() && !!cfg.partyId();
      var stillHere = function () {
        var P = cfg.players() || {};
        for (var k in P) {
          if (P[k] && P[k].id === target.id) {
            return true;
          }
        }
        return false;
      };
      if ((cmd === "ban" || cmd === "tempban") && A.on()) {
        // their account, then out of this game (if they're in it): only once the account
        // is banned (a name with no account isn't kicked: "There's no D&K account called ...")
        account(cmd, target ? target.name : name, function () {
          if (target && stillHere() && cfg.isHost()) {
            cfg.kick(target, true);
          } else if (target && stillHere() && onServer) {
            partyAdmin("kick", target.name);
          }
        }, secs);
        return true;
      }
      if (cmd === "unban" && A.on()) {
        account("unban", name);
        if (cfg.serverOn()) {
          partyAdmin("unban", name, true); // (old bans blocked the Wi-Fi)
        }
        return true;
      }
      if (cmd === "unban" || cmd === "ban" || onServer && !cfg.isHost()) {
        if (!cfg.serverOn()) {
          say("Bans need server mode (the party list).");
          if (cmd === "ban" && target && cfg.isHost()) {
            cfg.kick(target, false);
          }
          return true;
        }
        if (cmd !== "unban" && !onServer) {
          say("Join or host a party from the party list first.");
          return true;
        }
        partyAdmin(cmd, target ? target.name : name);
        return true;
      }
      // /kick in a game you host: right away
      if (!target) {
        say("No player called " + name + " here.");
      } else if (cfg.isHost()) {
        cfg.kick(target, true);
      } else {
        say("Only the host can kick in a game made with codes.");
      }
      return true;
    };
    return { run: run, list: list, WORDS: WORDS, account: account, partyAdmin: partyAdmin };
  }


  // ===================================================================
  // PLAYERS, SYNCING AND SCREENS (from DASH Parkour)
  // ===================================================================

  // ---- smoothing other players' movement ----
  // Snapshot interpolation: remote players are drawn a little in the past, blended
  // between the two states around that moment, so they move smoothly whatever the
  // network jitter or either player's frame rate. [DASH v1.5] Prediction: when the
  // next state hasn't come in yet, they are carried on along their speed for up to
  // 180 ms. When a state then shows the guess was a little off, the difference is
  // eased out over a few frames instead of jumping.
  // cfg: delay (ms drawn in the past, 55), now() (ms, performance.now), frame() (a
  //   number that changes every frame: one sample a frame per player), dt() (this
  //   frame's length in 60ths of a second, 1), predict(last, ms) (where last will be
  //   ms later: default, along vx / vy, which are per 60th of a second), teleport
  //   (a move this far between states is a jump, not a slide: 250), lerp (keys
  //   blended between states, as well as x and y), lerpOr0 (blended, missing = 0),
  //   lerpIfBoth (blended when both states have them), isJump(a, b) (also a jump:
  //   DASH, a death), freshAfter (frames: a player not drawn for longer starts again
  //   without easing; DKMP.game: 2)
  // A player (pl) is any object: these keep pl.buf, pl.st, pl.off, pl.jit and the
  // rest on it.
  function smooth(cfg) {
    cfg = cfg || {};
    var DELAY = cfg.delay === undefined ? 55 : cfg.delay;
    var TP = cfg.teleport || 250;
    var LERP = cfg.lerp || ["vx", "vy"];
    var LERP0 = cfg.lerpOr0 || [];
    var LERPB = cfg.lerpIfBoth || [];
    var nowMs = cfg.now || function () {
      return window.performance && performance.now ? performance.now() : Date.now();
    };
    var clamp = function (v, a, b) {
      return v < a ? a : v > b ? b : v;
    };
    var lerp = function (a, b, f) {
      return (b - a) * f + a;
    };
    var predict = cfg.predict || function (last, ms) {
      var ahead = Math.min(ms, 180) / (1000 / 60);
      var o = {};
      for (var k in last) {
        o[k] = last[k];
      }
      o.x = last.x + (last.vx || 0) * ahead;
      o.y = last.y + (last.vy || 0) * ahead;
      return o;
    };
    // a state ("st") from this player arrived. old: a state re-sent late on purpose
    // (it says nothing about the timing)
    var receive = function (pl, m, old) {
      var tnow = nowMs();
      // clock offset sender -> us (+ latency): the smallest recent value is the most
      // reliable, so jittery packets don't make the player jump
      pl.offs = pl.offs || [];
      if (!old) {
        if (pl.offs.length && tnow - m.ts > pl.off + 500) {
          pl.offs = []; // their game was paused (e.g. a hidden tab): re-sync
        }
        pl.offs.push(tnow - m.ts);
        if (pl.offs.length > 90) {
          pl.offs.shift();
        }
        pl.off = Math.min.apply(null, pl.offs);
        // how late packets usually arrive compared with the best case: the render
        // delay follows it, so a bumpy connection still looks smooth
        var late = tnow - m.ts - pl.off;
        pl.jit = pl.jit === undefined ? late : pl.jit * 0.95 + late * 0.05;
      }
      pl.buf = pl.buf || [];
      // (a new round or level, or an older state: start again)
      if (pl.st && (pl.st.ses !== m.ses || pl.st.lv !== m.lv || m.ts <= pl.st.ts)) {
        pl.buf = [];
      }
      pl.buf.push(m);
      if (pl.buf.length > 40) {
        pl.buf.shift();
      }
      pl.st = m;
    };
    var sampleRaw = function (pl) {
      var buf = pl.buf;
      if (!buf || !buf.length) {
        return pl.st;
      }
      var nowT = nowMs();
      var lagTarget = pl.off + clamp(DELAY + (pl.jit || 0) * 1.2 - 20, 30, 200);
      // the playback clock never jumps: it speeds up or slows down by at most 5% to
      // follow changes in latency, so motion keeps an even pace
      if (pl.lag === undefined || Math.abs(lagTarget - pl.lag) > 400) {
        pl.lag = lagTarget;
      } else {
        var step = (nowT - (pl.lagAt || nowT)) * 0.05;
        pl.lag += clamp(lagTarget - pl.lag, -step, step);
      }
      pl.lagAt = nowT;
      var t = nowT - pl.lag;
      var last = buf[buf.length - 1];
      if (t >= last.ts) {
        return predict(last, t - last.ts); // no newer state yet: predict
      }
      if (t <= buf[0].ts) {
        return buf[0];
      }
      var i = buf.length - 1;
      while (i > 0 && buf[i - 1].ts > t) {
        i--;
      }
      var a = buf[i - 1],
        b = buf[i];
      var f = (t - a.ts) / Math.max(0.001, b.ts - a.ts);
      var near = f < 0.5 ? a : b;
      if (Math.abs(b.x - a.x) + Math.abs(b.y - a.y) > TP) {
        return near; // a respawn or teleport: jump, don't slide across the level
      }
      var out = {},
        k;
      for (var key in near) {
        out[key] = near[key];
      }
      out.x = lerp(a.x, b.x, f);
      out.y = lerp(a.y, b.y, f);
      for (k = 0; k < LERP.length; k++) {
        out[LERP[k]] = lerp(a[LERP[k]], b[LERP[k]], f);
      }
      for (k = 0; k < LERP0.length; k++) {
        out[LERP0[k]] = lerp(a[LERP0[k]] || 0, b[LERP0[k]] || 0, f);
      }
      for (k = 0; k < LERPB.length; k++) {
        if (a[LERPB[k]] !== undefined && b[LERPB[k]] !== undefined) {
          out[LERPB[k]] = lerp(a[LERPB[k]], b[LERPB[k]], f);
        }
      }
      return out;
    };
    // where to draw this player this frame (worked out once a frame per player)
    var sample = function (pl) {
      var fr = cfg.frame ? cfg.frame() : Math.floor(nowMs() / 16);
      if (pl.smpFrame === fr && pl.smp) {
        return pl.smp;
      }
      var o = sampleRaw(pl);
      if (!o) {
        return o;
      }
      if (o === pl.st || pl.buf && (o === pl.buf[0] || o === pl.buf[pl.buf.length - 1])) {
        var c = {};
        for (var k in o) {
          c[k] = o[k];
        }
        o = c;
      }
      var DT = cfg.dt ? cfg.dt() : 1;
      // (not drawn for a while: nothing to ease from)
      if (cfg.freshAfter && pl.smpFrame !== undefined && fr - pl.smpFrame > cfg.freshAfter) {
        pl.smpPrev = null;
        pl.errX = pl.errY = 0;
      }
      // ease out the small jumps a correction makes (a real teleport just jumps)
      var ex = pl.errX || 0,
        ey = pl.errY || 0;
      if (pl.smpPrev) {
        var px = pl.smpPrev.x + (pl.smpPrev.vx || 0) * DT,
          py = pl.smpPrev.y + (pl.smpPrev.gr ? 0 : (pl.smpPrev.vy || 0) * DT);
        var jx = px - o.x,
          jy = py - o.y;
        var big = Math.abs(o.x - pl.smpPrev.x) + Math.abs(o.y - pl.smpPrev.y) > TP || !!(cfg.isJump && cfg.isJump(pl.smpPrev, o));
        if (big) {
          ex = ey = 0;
        } else if (Math.abs(jx) > 3 || Math.abs(jy) > 3) {
          ex = clamp(ex + jx, -60, 60);
          ey = clamp(ey + jy, -60, 60);
        }
      }
      var damp = DT === 1 ? 0.8 : Math.pow(0.8, DT);
      ex *= damp;
      ey *= damp;
      pl.errX = ex;
      pl.errY = ey;
      pl.smpPrev = { x: o.x, y: o.y, vx: o.vx, vy: o.vy, gr: o.gr, d: o.d };
      o.x += ex;
      o.y += ey;
      pl.smpFrame = fr;
      pl.smp = o;
      return o;
    };
    return { receive: receive, sampleRaw: sampleRaw, sample: sample, predict: predict, now: nowMs };
  }

  // ---- the players in a party ----
  // cfg: state (keeps players there: id -> player; DASH passes MP), colors (how many
  //   player colors there are, 12), create(pl) (a new player: the game adds its own
  //   things), fixedColor(pl) (a color this player always has, or undefined)
  function players(cfg) {
    cfg = cfg || {};
    var S = cfg.state || {};
    if (!S.players) {
      S.players = {};
    }
    var NC = cfg.colors || 12;
    var add = function (id, name, colorIdx, skin) {
      var pl = S.players[id];
      if (!pl) {
        pl = S.players[id] = { id: id };
        if (cfg.create) {
          cfg.create(pl);
        }
      }
      pl.name = name;
      pl.color = colorIdx;
      pl.skin = skin;
      return pl;
    };
    var count = function () {
      var n = 0;
      for (var k in S.players) {
        n++;
      }
      return n;
    };
    // a color nobody has (the host keeps 0)
    var freeColor = function () {
      for (var c = 1; c < NC; c++) {
        var used = false;
        for (var k in S.players) {
          if (S.players[k].color === c) {
            used = true;
          }
        }
        if (!used) {
          return c;
        }
      }
      return 1 + count() % (NC - 1);
    };
    // everyone's color again: fixed ones first (DASH: Digitsofpi red, Kineto blue),
    // then the rest in the order they joined
    var assignColors = function () {
      var ids = [],
        taken = {},
        k;
      for (k in S.players) {
        ids.push(S.players[k].id);
      }
      ids.sort(function (a, b) {
        return a - b;
      });
      var rest = [];
      for (var i = 0; i < ids.length; i++) {
        var pl = S.players[ids[i]],
          dc = cfg.fixedColor ? cfg.fixedColor(pl) : undefined;
        if (dc !== undefined && !taken[dc]) {
          pl.color = dc;
          taken[dc] = true;
        } else {
          rest.push(pl);
        }
      }
      var c = 0;
      for (var j = 0; j < rest.length; j++) {
        while (taken[c] && c < NC) {
          c++;
        }
        rest[j].color = c % NC;
        taken[c] = true;
      }
    };
    var list = function () {
      var out = [];
      for (var k in S.players) {
        out.push(S.players[k]);
      }
      out.sort(function (a, b) {
        return a.id - b.id;
      });
      return out;
    };
    return { add: add, count: count, freeColor: freeColor, assignColors: assignColors, list: list, all: function () {
      return S.players;
    } };
  }

  // ---- screens, rounds and joining mid-game (games other than DASH) ----
  // The host leads: it says which screen everyone is on ("lobby", "map", "level 3"...)
  // and when a round starts. Someone joining during a round watches (spectates) it
  // and plays from the next one. Messages: { t: "scr", s: screen, d: data, r: round,
  // sp: 1 (you spectate this round) }.
  // cfg: net (a session), state, onScreen(name, data, info) (info: { round,
  //   spectating, late }: show that screen), roundScreen(name) (true: this screen is
  //   played, so a late joiner spectates it; default: when it started a round)
  function screens(cfg) {
    var S = cfg.state || cfg.net.state;
    var cur = { s: "", d: null, r: 0, play: false };
    S.round = S.round || 0;
    S.spectating = false;
    var msg = function (sp) {
      return { t: "scr", s: cur.s, d: cur.d, r: cur.r, sp: sp ? 1 : undefined };
    };
    // host: everyone goes to this screen. round: a new round starts on it (everyone
    // there plays it, spectators too)
    var set = function (name, data, round) {
      if (!S.isHost) {
        return;
      }
      cur.s = String(name);
      cur.d = data === undefined ? null : data;
      if (round) {
        cur.r = ++S.round;
        cur.play = true;
        for (var k in S.players || {}) {
          S.players[k].spec = false;
        }
      } else {
        cur.play = cfg.roundScreen ? !!cfg.roundScreen(cur.s) : false;
      }
      cfg.net.broadcast(msg(false));
      if (cfg.onScreen) {
        cfg.onScreen(cur.s, cur.d, { round: cur.r, spectating: false, late: false });
      }
    };
    // host: a player joined: they go where everyone is (watching, if a round is on)
    var welcome = function (id) {
      if (!S.isHost || !cur.s) {
        return;
      }
      var sp = cur.play;
      if (sp && S.players && S.players[id]) {
        S.players[id].spec = true;
      }
      for (var i = 0; i < S.links.length; i++) {
        if (S.links[i].id === id) {
          cfg.net.send(S.links[i], msg(sp));
        }
      }
    };
    // a "scr" message: true if it was one
    var handle = function (m) {
      if (!m || m.t !== "scr") {
        return false;
      }
      if (S.isHost) {
        return true;
      }
      var late = !!m.sp;
      if (m.r !== cur.r) {
        S.spectating = late; // (a new round: everyone plays it)
      } else if (late) {
        S.spectating = true;
      }
      cur.s = m.s;
      cur.d = m.d;
      cur.r = m.r;
      S.round = m.r;
      if (cfg.onScreen) {
        cfg.onScreen(cur.s, cur.d, { round: cur.r, spectating: S.spectating, late: late });
      }
      return true;
    };
    return { set: set, welcome: welcome, handle: handle, current: function () {
      return { screen: cur.s, data: cur.d, round: cur.r, spectating: !!S.spectating };
    } };
  }

  // ---- a developer's name (Digitsofpi, Kineto, also written with look-alikes) ----
  var devNameOf = function (n) {
    var map = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a", "$": "s", "|": "i", "!": "i", "l": "i" };
    var t = String(n || "").toLowerCase().replace(/[0134578@$|!l]/g, function (c) {
      return map[c];
    }).replace(/[^a-z]/g, "");
    return t.indexOf("digitsofpi") >= 0 ? "digitsofpi" : t.indexOf("kineto") >= 0 ? "kineto" : "";
  };

  // ===================================================================
  // DKMP.game(cfg): everything together, for a new game (and the Unity bridge)
  // ===================================================================
  // var mp = DKMP.game({
  //   app: "mygame",                 // the game's tag on the party server
  //   name: function () { return "Sam"; },   // this player's name
  //   state: function () { return { x: 10, y: 20, vx: 1, vy: 0 }; },  // sent 30 times a second
  //   on: function (ev, data) {},    // what happened (the events are below)
  //   server: { on: "auto", url: "https://party.digitsandkineto.com" },
  //   shareUrl: "https://digitsandkineto.com/mygame/",
  //   smooth: { delay: 55, ... }     // see DKMP.smooth
  // });
  // Events: "players" (the list changed: mp.players()), "joined" {id, name},
  //   "left" {id, name}, "connected" (in a party), "disconnected" {reason},
  //   "message" {from, data} (mp.send), "screen" {name, data, round, spectating, late},
  //   "chat" (a chat line: {n, x, c, k}; no n: the game's own line), "toast" (text to
  //   show), "join" {status, error} (joining a party: asking, waiting, making, reply,
  //   connected, refused), "invite" (an invite to a party: {from, name, party, token}),
  //   "shareLink" {party} (the page was opened with a share link: mp.join(party) to
  //   join it), "rules" (show the rules: mp.rulesText; true from on() if shown),
  //   "bugreport" {text}, "inviteCode" (codes: the code to send the other player),
  //   "replyCode" (codes: the reply to send back to the host).
  // Only signed-in D&K accounts can play through the party server.
  function game(cfg) {
    cfg = cfg || {};
    var app = String(cfg.app || "");
    var S = { players: {}, chatLines: [] };
    var emit = function (ev, d) {
      if (cfg.on) {
        try {
          return cfg.on(ev, d);
        } catch (e) {
          if (typeof console !== "undefined") {
            console.error("[DKMP] on(" + ev + ")", e);
          }
        }
      }
    };
    var toast = function (t) {
      emit("toast", t);
    };
    var nameOf = function (fb) {
      var n = String(cfg.name ? cfg.name() || "" : "").slice(0, 16);
      return n || fb;
    };
    var srvRef = null,
      scr = null,
      chatRef = null;
    var sys = function (t) {
      if (chatRef) {
        chatRef.system(t);
      }
    };
    var P = players({ state: S, colors: cfg.colors || 12, fixedColor: cfg.fixedColor });
    var NC = cfg.colors || 12;
    // ---- the connection ----
    var net = session({
      state: S,
      cv: 3,
      maxFrom: cfg.maxFrom,
      logTag: "[" + (app || "DKMP") + "]",
      lanKey: (app || "dkmp") + "-mp-lan",
      toast: toast,
      onMessage: function (m, fromId, link) {
        handle(m, fromId, link);
      },
      onLinkLost: function (link) {
        if (S.isHost) {
          drop(link.id);
        } else if (S.active && S.links[0] === link) {
          leave("Lost the connection to the host.");
        }
      },
      onFloodCut: function (link) {
        var fp = S.players[link.id];
        sys((fp ? fp.name : "A player") + " was disconnected (their game sent far too much)");
      },
      linkName: function (lk) {
        return S.players[lk.id] && S.players[lk.id].name;
      },
      // (only the host says these)
      hostDrops: function (m) {
        return m.t === "sys" || m.t === "roster" || m.t === "scr";
      },
      everySecond: function () {
        if (srvRef && srvRef.on()) {
          srvRef.hostTick();
          srvRef.joinTick();
          srvRef.hello();
        }
        joinWatch();
      },
      beforeLink: function (kind) {
        return srvRef ? srvRef.iceReady(kind) : null;
      },
      onJoined: function (link) {
        P.add(link.id, "Player " + link.id, P.freeColor(), 0);
        sendRoster();
      },
      onConnected: function (link) {
        S.players = {};
        net.send(link, { t: "hi", n: myName(), cv: 3, i: cfg.hello ? cfg.hello() : undefined });
        emit("connected");
      }
    });
    // ---- the party server ----
    var ACC = accounts({ game: app, server: { fetch: function (a, b, c) {
      return srvRef.fetch(a, b, c);
    } } });
    var myName = function () {
      var n = nameOf("Player");
      // (a developer's name only on their own account)
      var dn = devNameOf(n),
        pl = ACC.player();
      return dn && !(pl && pl.role === "dev" && devNameOf(pl.name) === dn) ? "Player" : n;
    };
    var srv = srvRef = partyServer(net, {
      app: app,
      alsoOnline: cfg.alsoOnline,
      serverMode: cfg.server || { on: "auto", url: "https://party.digitsandkineto.com" },
      shareUrl: cfg.shareUrl,
      myName: function (fb) {
        var n = myName();
        return n === "Player" ? fb || n : n;
      },
      acctKey: ACC.key,
      joinKey: ACC.staffKey,
      devKey: ACC.staffKey,
      helloKey: ACC.staffKey,
      count: P.count,
      playing: function () {
        return !!(scr && scr.current().play);
      },
      kick: function (slot) {
        if (S.players[slot]) {
          S.players[slot].modKick = true;
        }
        kick(slot);
      },
      onModClosed: function () {
        sys("A moderator closed this party.");
      },
      onInvite: function (iv) {
        emit("invite", iv);
      },
      toast: toast
    });
    // ---- chat, rules, commands ----
    var R = rules({ key: (app || "dkmp") + "-mp-rules-1" });
    var CH = chatRef = chat({
      state: S,
      net: net,
      seesRaw: function () {
        return !!ACC.staff();
      },
      me: function () {
        var me = S.players[S.myId];
        return { name: myName(), color: me ? me.color : 0 };
      },
      enabled: cfg.chatOn,
      onLine: function (row) {
        emit("chat", row);
      }
    });
    var CMD = commands({
      chat: CH,
      accounts: ACC,
      rules: R,
      server: srv,
      say: sys,
      toast: toast,
      players: function () {
        return S.players;
      },
      myId: function () {
        return S.myId;
      },
      isHost: function () {
        return !!S.isHost;
      },
      dev: ACC.dev,
      helper: ACC.helper,
      serverOn: function () {
        return srv.on();
      },
      partyId: srv.partyId,
      showRules: function () {
        return emit("rules") === true;
      },
      bugBox: function (text) {
        if (emit("bugreport", { text: text }) === true) {
          return; // (the game asks for it in a box of its own)
        }
        if (ACC.bugTooShort(text)) {
          sys("Say what went wrong after /bugreport (10 letters or more).");
          return;
        }
        ACC.bug(text, scr ? scr.current().screen : "").then(function () {
          sys("Thanks! Your bug report went to Digits and Kineto.");
        }, function (e) {
          sys(e && e.error || "The bug report didn't send. Try again later.");
        });
      },
      kick: function (pl, byMod) {
        if (byMod && S.players[pl.id]) {
          S.players[pl.id].modKick = true;
        }
        kick(pl.id);
      }
    });
    CH.useCommands(CMD);
    // ---- smoothing and screens ----
    var frameNo = 0,
      lastFrameAt = 0,
      frameDt = 1;
    var smCfg = {},
      sk;
    for (sk in cfg.smooth || {}) {
      smCfg[sk] = cfg.smooth[sk];
    }
    if (smCfg.freshAfter === undefined) {
      smCfg.freshAfter = 2;
    }
    if (!smCfg.frame) {
      smCfg.frame = function () {
        return frameNo;
      };
    }
    if (!smCfg.dt) {
      smCfg.dt = function () {
        return frameDt;
      };
    }
    var SM = smooth(smCfg);
    // (one sample a frame: the frames are counted here, so the game needn't say)
    if (typeof requestAnimationFrame === "function") {
      var rafTick = function (t) {
        frameNo++;
        if (lastFrameAt) {
          frameDt = Math.max(0.25, Math.min(4, (t - lastFrameAt) / (1000 / 60)));
        }
        lastFrameAt = t;
        requestAnimationFrame(rafTick);
      };
      requestAnimationFrame(rafTick);
    }
    scr = screens({
      net: net,
      state: S,
      roundScreen: cfg.roundScreen,
      onScreen: function (name, data, info) {
        emit("screen", { name: name, data: data, round: info.round, spectating: info.spectating, late: info.late });
      }
    });
    // ---- the players ----
    var roster = function () {
      var list = [];
      for (var k in S.players) {
        var pl = S.players[k];
        list.push({ id: pl.id, n: pl.name, c: pl.color, i: pl.info });
      }
      return list;
    };
    var sendRoster = function () {
      if (!S.isHost) {
        return;
      }
      for (var i = 0; i < S.links.length; i++) {
        net.send(S.links[i], { t: "roster", you: S.links[i].id, hcv: 3, p: roster() });
      }
      emit("players", api.players());
    };
    var drop = function (id) {
      if (srv.state.party) {
        srv.state.lastBeat = 0; // (the party list hears at once)
      }
      net.closeLink(id);
      var pl = S.players[id];
      if (pl) {
        if (!pl.kicked) {
          sys(pl.name + " left the game");
        }
        net.broadcast({ t: "sys", x: pl.name + (pl.kicked ? " was removed by the host" : " left the game") });
        var wasDev = !!devNameOf(pl.name);
        delete S.players[id];
        if (wasDev) {
          P.assignColors();
        }
        sendRoster();
        emit("left", { id: id, name: pl.name });
      }
    };
    var kick = function (id, byName) {
      var pl = S.players[id];
      if (!S.isHost || id === S.myId || !pl) {
        return;
      }
      if (!byName && devNameOf(pl.name) && srv.state.slotAdm && srv.state.slotAdm[id]) {
        sys(pl.name + " is a developer and can't be removed from the party.");
        return;
      }
      for (var i = 0; i < S.links.length; i++) {
        if (S.links[i].id === id) {
          net.send(S.links[i], { t: "kick", mod: !!pl.modKick, nm: byName ? 1 : undefined });
        }
      }
      pl.kicked = true;
      if (byName) {
        sys("A player using the name " + pl.name + " was removed (that name belongs to the game's makers)");
      } else {
        sys(pl.name + (pl.modKick ? " was removed by a moderator" : " was removed from the game"));
      }
      // (a moment for the message to arrive before the link closes)
      setTimeout(function () {
        drop(id);
      }, 400);
    };
    var leave = function (reason) {
      var was = S.active;
      srv.dropBusy();
      net.disconnect();
      S.players = {};
      srv.state.join = null;
      S.spectating = false;
      if (was || reason) {
        emit("disconnected", { reason: reason || "" });
        emit("players", []);
      }
    };
    // ---- messages ----
    var handle = function (m, fromId, link) {
      var pl;
      if (scr.handle(m)) {
        return;
      }
      switch (m.t) {
        case "hi":
          if (!S.isHost) {
            return;
          }
          if (link) {
            link.cv = m.cv | 0;
          }
          var hiName = cleanText(String(m.n || "Player").slice(0, 16));
          pl = P.add(fromId, hiName, S.players[fromId] ? S.players[fromId].color : P.freeColor(), 0);
          pl.info = m.i;
          // a developer's name only with their account (the party server checked it)
          if (devNameOf(hiName) && !(srv.state.slotAdm && srv.state.slotAdm[fromId])) {
            kick(fromId, true);
            return;
          }
          if (devNameOf(hiName) && cfg.fixedColor) {
            P.assignColors();
          }
          sys(pl.name + " joined the game");
          sendRoster();
          net.broadcast({ t: "sys", x: pl.name + " joined the game" }, fromId);
          scr.welcome(fromId);
          emit("joined", { id: fromId, name: pl.name });
          return;
        case "roster":
          S.myId = m.you;
          if (S.links[0]) {
            S.links[0].cv = m.hcv | 0;
          }
          var seen = {};
          for (var i = 0; i < m.p.length; i++) {
            var r = m.p[i];
            seen[r.id] = true;
            var isNew = !S.players[r.id];
            P.add(r.id, r.n, r.c, 0).info = r.i;
            if (isNew && r.id !== S.myId) {
              emit("joined", { id: r.id, name: r.n });
            }
          }
          for (var k in S.players) {
            if (!seen[k]) {
              var gone = S.players[k];
              delete S.players[k];
              emit("left", { id: gone.id, name: gone.name });
            }
          }
          emit("players", api.players());
          return;
        case "st":
          pl = S.players[m.id];
          if (pl && m.id !== S.myId) {
            SM.receive(pl, m, S.inOld);
          }
          return;
        case "g":
          if (m.to !== undefined && m.to !== S.myId) {
            return;
          }
          emit("message", { from: S.isHost ? fromId : m.id === undefined ? 0 : m.id, data: m.d });
          return;
        case "chat":
          CH.receive(m, S.players[S.isHost ? fromId : m.id]);
          return;
        case "sys":
          if (!S.isHost) {
            sys(String(m.x).slice(0, 200));
          }
          return;
        case "bye":
          if (S.isHost) {
            drop(fromId);
          } else {
            leave("The host closed the game.");
          }
          return;
        case "kick":
          if (!S.isHost && fromId === 0) {
            leave(m.nm ? "That name belongs to the game's makers. Pick another name to play." : m.mod ? "A moderator removed you from the game." : "The host removed you from the game.");
          }
          return;
      }
    };
    // ---- this player's state, 30 times a second ----
    var lastSt = null;
    setInterval(function () {
      if (!S.active) {
        joinWatch(); // (also before the connection's timer runs)
      }
      if (!S.active || !S.links.length || !cfg.state) {
        return;
      }
      var mine = cfg.state();
      if (!mine) {
        return;
      }
      var full = { t: "st", id: S.myId, ts: Math.round(SM.now() * 10) / 10, ses: S.round || 0, lv: scr.current().screen };
      for (var k in mine) {
        if (k !== "t" && k !== "id" && k !== "ts") {
          full[k] = mine[k];
        }
      }
      lastSt = full;
      var now = Date.now();
      for (var i = 0; i < S.links.length; i++) {
        net.sendStateTo(S.links[i], S.myId, full, now);
      }
    }, 33);
    // ---- joining: say how it's going ----
    var lastJoin = "",
      lastInv = "",
      lastRep = "";
    var joinWatch = function () {
      // (invite codes: say when one is ready to send)
      var ic = S.invite && S.invite.status === "ready" ? S.invite.code : "";
      if (ic && ic !== lastInv) {
        emit("inviteCode", ic);
      }
      lastInv = ic;
      var rc = S.join && !S.join.server && S.join.status === "reply" ? S.join.code : "";
      if (rc && rc !== lastRep) {
        emit("replyCode", rc);
      }
      lastRep = rc;
      var j = S.join;
      var st = j && j.server ? j.status + "|" + (j.error || "") : "";
      if (st !== lastJoin) {
        lastJoin = st;
        if (st) {
          emit("join", { status: j.status, error: j.error || "" });
        }
      }
    };
    // ---- a share link ----
    setTimeout(function () {
      var lp = srv.linkParty();
      if (lp && srv.on()) {
        emit("shareLink", { party: lp });
      }
    }, 0);

    var api = {
      net: net,
      server: srv,
      state: S,
      accounts: ACC,
      chatBox: CH,
      commands: CMD,
      // ---- parties ----
      // host a party on the party server: o = { name, priv, pass, max (players, 4) }
      host: function (o) {
        o = o || {};
        if (!srv.on()) {
          net.host(); // (no server: invite codes, see codes)
          P.add(0, myName(), 0, 0);
          emit("connected");
          emit("players", api.players());
          return;
        }
        if (!ACC.key()) {
          toast("Sign in to your D&K account to play online.");
          return;
        }
        srv.createParty({ name: String(o.name || myName() + "'s party").slice(0, 24), priv: !!(o.priv || o.friends), friends: !!o.friends, pass: o.friends ? "" : o.pass || "", max: o.max || 4, key: ACC.staffKey() || undefined });
        var wait = setInterval(function () {
          if (srv.state.party && S.isHost) {
            clearInterval(wait);
            if (!S.players[0]) {
              P.add(0, myName(), 0, 0);
            }
            emit("connected");
            emit("players", api.players());
          } else if (!srv.state.creating) {
            clearInterval(wait);
          }
        }, 100);
      },
      // the parties to join: a promise of [{ id, name, n, max, priv, host }]
      parties: function (q) {
        return Promise.resolve(srv.refreshList(q, true)).then(function () {
          if (srv.state.listErr) {
            throw new Error(srv.state.listErr);
          }
          return srv.state.list;
        });
      },
      // join a party (one from parties(), or its id): pass = its passcode if private
      join: function (party, pass, inviteToken) {
        if (!ACC.key()) {
          toast("Sign in to your D&K account to play online.");
          return;
        }
        var go = function (p) {
          if (!p) {
            toast("That party is gone.");
            return;
          }
          srv.linkDone();
          S.join = { status: "idle", code: "" };
          srv.askJoin(p, pass || "", ACC.staffKey() || "", inviteToken || "");
        };
        if (typeof party === "string") {
          srv.findParty(party).then(go, function (e) {
            toast(e.message);
          });
        } else {
          go(party);
        }
      },
      // (no party server: two players swap codes)
      codes: {
        invite: function () {
          if (!S.active) {
            net.host();
            P.add(0, myName(), 0, 0);
          }
          net.makeInvite();
          return S.invite;
        },
        useReply: function (code) {
          return net.useReply(S.invite, code);
        },
        accept: function (code) {
          S.join = { status: "idle", code: "" };
          net.acceptInvite(code);
          return S.join;
        }
      },
      leave: function () {
        leave("");
      },
      // who is online in this game to invite: a promise of { players: [{ id, name }], online }
      online: function (q) {
        return srv.onlineList(q);
      },
      invite: function (pl) {
        return srv.invitePlayer(pl);
      },
      shareLink: function () {
        return srv.partyLink();
      },
      // ---- players ----
      players: function () {
        return P.list().map(function (pl) {
          return { id: pl.id, name: pl.name, color: pl.color, me: pl.id === S.myId, host: pl.id === 0, ping: net.ping(pl.id), spectating: pl.id === S.myId ? !!S.spectating : !!pl.spec, info: pl.info };
        });
      },
      myId: function () {
        return S.myId;
      },
      isHost: function () {
        return !!S.isHost;
      },
      active: function () {
        return !!S.active;
      },
      ping: function (id) {
        return net.ping(id);
      },
      // where to draw another player now (smoothed and predicted), or null
      position: function (id) {
        var pl = S.players[id];
        return pl && id !== S.myId && pl.st ? SM.sample(pl) : null;
      },
      positions: function () {
        var out = {};
        for (var k in S.players) {
          var o = api.position(S.players[k].id);
          if (o) {
            out[k] = o;
          }
        }
        return out;
      },
      kick: function (id) {
        kick(id);
      },
      // ---- messages: data to everyone (to: one player's id) ----
      send: function (data, to) {
        var m = { t: "g", id: S.myId, d: data };
        if (to !== undefined) {
          m.to = to;
        }
        net.broadcast(m);
      },
      // ---- screens and rounds (the host leads) ----
      screen: function (name, data, newRound) {
        scr.set(name, data, newRound);
      },
      currentScreen: function () {
        return scr.current();
      },
      // ---- chat ----
      chat: function (text) {
        return CH.send(text, false);
      },
      chatLines: function () {
        return CH.lines();
      },
      rulesText: R.text,
      rulesOk: R.ok,
      agreeRules: R.agree,
      colors: NC
    };
    return api;
  }

  window.DKMP = {
    version: VERSION,
    session: session,
    partyServer: partyServer,
    packer: makePacker,
    formatCode: formatCode,
    codeStatus: codeStatus,
    whyNoLink: whyNoLink,
    BASE_KEYS: BASE_KEYS,
    BASE_WORDS: BASE_WORDS,
    // chat and moderation
    filter: {
      load: txtLoad, // (the bigger word list, from the internet: once, when multiplayer is first used)
      clean: cleanText, // bad words as ###
      cleanChat: cleanChat, // the same for a chat line, also words split over a player's lines
      hidePrivate: hidePrivate, // links and personal info as ###
      HOMO: TXT_HOMO // look-alike letters from other alphabets
    },
    rules: rules,
    RULES_TEXT: RULES_TEXT,
    typing: typing,
    accounts: accounts,
    chat: chat,
    commands: commands,
    // players, syncing and screens
    smooth: smooth,
    players: players,
    screens: screens,
    devName: devNameOf,
    // everything together (a new game; the Unity bridge)
    game: game
  };
}());
