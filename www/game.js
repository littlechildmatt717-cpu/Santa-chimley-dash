/* Santa's Chimney Dash: the game itself. Change the numbers in SET to tune it. */
"use strict";
const SET = { startTime: 60, presentTime: 5, bonusTime: 60, bonusEvery: 10, walk: 7.2, fly: 25, steer: 15 };
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const store = { get(k, d) { try { return localStorage.getItem("santa." + k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("santa." + k, v); } catch { } } };

/* ---- sound: everything is made by code, tune is the traditional Jingle Bells (1857) ---- */
const Snd = {
  on: store.get("sound", "1") === "1", ctx: null,
  start() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } this.out = this.ctx.createGain(); this.out.gain.value = this.on ? .8 : 0; this.out.connect(this.ctx.destination); this.next = this.ctx.currentTime + .1; this.i = 0; setInterval(() => this.music(), 60); }
    if (this.ctx.state === "suspended") this.ctx.resume();
  },
  toggle() { this.on = !this.on; store.set("sound", this.on ? "1" : "0"); if (this.out) this.out.gain.value = this.on ? .8 : 0; if (this.on) this.start(); },
  tone(f, t, d, v, type = "sine", f2) {
    if (!this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d + .02);
  },
  noise(t, d, v, f) {
    if (!this.ctx) return; const c = this.ctx; if (!this.nb) { this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const a = this.nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; b.type = "bandpass"; b.frequency.value = f; b.Q.value = 1.2; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(this.out); s.start(t, Math.random() * .5); s.stop(t + d);
  },
  // note, beats
  tune: "G4 1 E5 1 D5 1 C5 1 G4 3 G4 .5 G4 .5 G4 1 E5 1 D5 1 C5 1 A4 4 A4 1 F5 1 E5 1 D5 1 B4 4 G5 1 G5 1 F5 1 D5 1 E5 4 G4 1 E5 1 D5 1 C5 1 G4 4 G4 1 E5 1 D5 1 C5 1 A4 3 A4 1 A4 1 F5 1 E5 1 D5 1 G5 1 G5 1 G5 1 G5 1 A5 1 G5 1 F5 1 D5 1 C5 2 G5 2 E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 E5 1 D5 1 D5 1 E5 1 D5 2 G5 2 E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 G5 1 G5 1 F5 1 D5 1 C5 4".split(" "),
  bass: "C C C F F G G C C C C F F G G C C C C C F C G G C C C C F C G C".split(" "),
  hz(n) { const k = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n[0]]; return 440 * Math.pow(2, (k + (n[1] - 4) * 12 - 9) / 12); },
  music() {
    const c = this.ctx; if (!c || c.state !== "running" || document.hidden) return; if (this.next < c.currentTime) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .25) {
      if (!this.beat) this.beat = 0;
      const b = (Game.mode === "play" && Game.time < 10 ? .22 : .29), n = this.tune[this.i], len = +this.tune[this.i + 1], t = this.next, v = Game.mode === "play" ? .085 : .11, f = this.hz(n);
      this.tone(f, t, .7, v, "triangle"); this.tone(f * 2, t, .45, v * .45); this.tone(f * 4, t, .2, v * .16);
      for (let k = 0; k < len; k++) { const B = Math.floor(this.beat + k + .001), root = this.hz(this.bass[(B >> 2) % 32] + "3"); if (k % 1 === 0) { if (B % 2 === 0) this.tone(B % 4 ? root * .75 : root * .5, t + k * b, .28, .12, "triangle"); else { this.tone(root * 1.26, t + k * b, .12, .025, "triangle"); this.tone(root * 1.5, t + k * b, .12, .025, "triangle"); } this.noise(t + k * b, .07, .035, 7800); } }
      this.next += len * b; this.beat += len; this.i += 2; if (this.i >= this.tune.length) { this.i = 0; this.beat = 0; }
    }
  },
  fx(k) {
    if (!this.ctx) return; const t = this.ctx.currentTime, T = (f, d, l, v = .2, ty = "triangle", f2) => this.tone(f, t + d, l, v, ty, f2);
    if (k === "grab") { T(520, 0, .12); T(780, .07, .16); }
    if (k === "whoosh") { this.noise(t, .45, .35, 700); T(620, 0, .4, .1, "sine", 180); }
    if (k === "up") { this.noise(t, .45, .3, 900); T(200, 0, .4, .1, "sine", 700); }
    if (k === "land") { this.noise(t, .25, .4, 300); [0, .06, .12].forEach(d => T(2100 + d * 2000, d, .15, .06, "sine")); }
    if (k === "done") [523, 659, 784, 1047].forEach((f, i) => T(f, i * .07, .35, .2));
    if (k === "bonus") [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { T(f, i * .09, .5, .2); T(f * 1.5, i * .09, .4, .08); });
    if (k === "stock") { T(1320, 0, .1, .14); T(1760, .06, .25, .14); }
    if (k === "tick") T(900, 0, .06, .14, "square");
    if (k === "step") this.noise(t, .05, .09, 1800);
    if (k === "over") [784, 659, 523, 392].forEach((f, i) => T(f, i * .18, .5, .2));
    if (k === "tap") T(660, 0, .07, .14);
  }
};

/* ---- the game ---- */
const Game = {
  mode: "home", phase: "fly", time: 60, delivered: 0, stockings: 0, best: +store.get("best", 0), t: 0, paused: false,
  stick: { x: 0, y: 0 }, keys: {}, parts: [], anim: null,

  init() {
    this.M = Models.make(); this.snow = Array.from({ length: 260 }, () => [Math.random() * 44 - 22, Math.random() * 26, Math.random() * 44 - 22, .5 + Math.random()]);
    this.reset(); this.mode = "home"; this.sl.z = -8; this.camSnap = true;
  },
  reset() {
    this.seed = (Math.random() * 1e9) | 0; this.houses = []; this.segs = {}; this.parts = [];
    this.time = SET.startTime; this.delivered = 0; this.stockings = 0; this.idx = 0; this.phase = "fly"; this.anim = null; this.carry = false; this.done = false; this.lastTick = 99;
    this.sl = { x: 0, y: this.M.RH + 5, z: 0, vx: 0, vz: 0, tilt: 0, bank: 0 }; this.sa = { x: 0, y: 0, z: 0, ry: 0, walk: 0, moving: 0 }; this.camSnap = true; this.dropped = null; this.air = 1;
  },
  house(i) {
    while (this.houses.length <= i) {
      const n = this.houses.length, q = rnd(this.seed + n * 7919), p = this.houses[n - 1];
      let x = 0, z = -44;
      if (p) { let d = (4 + q() * 6) * (q() < .5 ? -1 : 1); if (Math.abs(p.x + d) > 18) d = -d; x = p.x + d; z = p.z - (42 + Math.min(n, 80) * 2 + q() * 6); }
      const c = [[3.8, -3.1], [4.3, .6], [2.6, -3.7], [4.2, 3]][n < 2 ? 0 : q() * 4 | 0];
      const h = { n, x, z, style: n % 4, room: this.M.rooms[n % 4], chim: c, stocks: [], roomStock: true };
      const a = p || { x: 0, z: 6 };
      for (let k = 0; k < 3; k++) { const t = .42 + k * .13; h.stocks.push({ x: mix(a.x - 3, x - 3, t) + Math.sin(k * 1.3 + n) * 1.6, y: this.M.RH + 5.2, z: mix(a.z - 4, z + 6, t), got: false }); }
      this.houses.push(h);
    }
    return this.houses[i];
  },
  // village scenery between two delivery houses
  seg(i) {
    if (this.segs[i]) return this.segs[i];
    const out = [], q = rnd(this.seed + i * 104729 + 5), b = this.house(i + 1), a = i < 0 ? { x: 0, z: 34 } : this.house(i), c = this.house(i + 2), near = [a, b, c], L = a.z - b.z;
    const put = (list, x, z, gap, o) => {
      for (const h of near) if (Math.abs(h.x - x) < 8.6 + gap && Math.abs(h.z - z) < 7.5 + gap) return false;
      for (const s of out) if (Math.hypot(s.x - x, s.z - z) < s.gap + gap) return false;
      out.push({ x, z, gap, mesh: list, m: M4.trs(x, 0, z, o.ry || 0, 0, 0, o.s || 1), ...o }); return true;
    };
    const X = r => { const t = q(); return mix(a.x, b.x, t) + (q() < .5 ? -1 : 1) * (r + Math.pow(q(), 1.4) * 32); }, Z = () => a.z - q() * L;
    for (let k = 0; k < 40 && out.length < 9; k++) { const v = q() * 3 | 0; put(this.M.cabins[v], X(k < 20 ? 2 : 8), Z(), 4.2, { ry: (q() - .5) * .7, s: .95 + q() * .25, cabin: v }); }
    for (let k = 0; k < 34; k++) put(this.M.pines[q() * 3 | 0], X(0), Z(), 1.7, { ry: q() * 6, s: .8 + q() * .5 });
    for (let k = 0; k < 6; k++) put(this.M.lamp, X(0), Z(), 1, { ry: 0 });
    for (let k = 0; k < 3; k++) put(this.M.snowman, X(0), Z(), 1, { ry: (q() - .5) * 1.4, s: 1.1 });
    for (let k = 0; k < 5; k++) put(this.M.fence, X(1), Z(), 1.6, { ry: (q() - .5) * .5 });
    for (let k = 0; k < 7; k++) put(this.M.mound, X(0), Z(), 1.2, { ry: q() * 6, s: .6 + q() });
    return this.segs[i] = out;
  },
  get roofY() { return this.M.RH + .28; },
  spot(h) { return { x: h.x - 3, y: this.roofY, z: h.z + 1.5 }; },
  play() { this.reset(); this.mode = "play"; this.paused = false; UI.show(); UI.banner("Go, Santa, go!"); Snd.start(); Snd.fx("bonus"); },
  tween(d, fn, end) { this.anim = { t: 0, d, fn, end }; },
  puff(x, y, z, n, col, sp = 3, shape = 1, add = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = Math.random() * sp; this.parts.push({ x, y, z, vx: Math.cos(a) * r, vy: Math.random() * sp * 1.2, vz: Math.sin(a) * r, l: 0, m: .5 + Math.random() * .7, s: .14 + Math.random() * .2, c: hex(Array.isArray(col) && col[0] > 1 ? col[i % col.length] : col), k: add, sh: shape, g: 5 }); } },

  /* what the big button does right now, or null */
  action() {
    if (this.mode !== "play" || this.paused || this.anim) return null;
    const h = this.house(this.idx), s = this.sa;
    if (this.phase === "fly") { const p = this.spot(h); return Math.hypot(this.sl.x - p.x, this.sl.z - p.z) < 4.4 ? ["land", "Land"] : null; }
    if (this.phase === "roof") {
      const near = Math.abs(s.x - this.sl.x) < 2.7 && s.z - this.sl.z > -4 && s.z - this.sl.z < 3.6, c = Math.hypot(s.x - h.x - h.chim[0], s.z - h.z - h.chim[1]) < 2.7;
      if (!this.done && !this.carry && near) return ["take", "Take present"]; if (this.carry && c) return ["down", "Go down"]; if (this.done && near) return ["ride", "Ride sleigh"];
    }
    if (this.phase === "room") { const r = h.room; if (this.carry && Math.hypot(s.x - r.tree[0], s.z - r.tree[1]) < 2.5) return ["leave", "Leave present"]; if (this.done && Math.hypot(s.x - r.fire[0], s.z - r.fire[1]) < 2.3) return ["up", "Go up"]; }
    return null;
  },
  hint() {
    if (this.phase === "fly") return "Fly to the gold ring"; if (this.phase === "roof") return this.done ? "Back to the sleigh!" : this.carry ? "Carry it to the chimney" : "Take a present from the sleigh";
    return this.done ? "Back up the chimney!" : "Put the present under the tree";
  },
  goal() { // what the star pin points at
    const h = this.house(this.idx), y = this.roofY, r = h.room;
    if (this.phase === "roof") return this.carry ? [h.x + h.chim[0], y + 3.6, h.z + h.chim[1]] : [this.sl.x, y + 2.6, this.sl.z - .2];
    if (this.phase === "room") return this.done ? [h.x + r.fire[0], y + 3, h.z + r.fire[1]] : [h.x + r.tree[0], y + 4.7, h.z + r.tree[1]]; return null;
  },
  act() {
    const a = this.action(); if (!a) return; const h = this.house(this.idx), s = this.sa, sl = this.sl, y = this.roofY;
    if (a[0] === "land") {
      const p = this.spot(h), f = { ...sl }; sl.vx = sl.vz = 0;
      this.tween(.5, t => { const e = ease(t); sl.x = mix(f.x, p.x, e); sl.z = mix(f.z, p.z, e); sl.y = mix(f.y, p.y, e) + Math.sin(t * 3.14) * .4; this.air = 1 - e; }, () => { this.phase = "roof"; this.carry = this.done = false; Object.assign(s, { x: sl.x + 1.75, y, z: sl.z + .2, ry: .3 }); this.puff(sl.x, y, sl.z + 1, 26, 0xffffff, 4, 0, 0); Snd.fx("land"); });
    }
    if (a[0] === "take") { this.carry = true; s.ry = Math.atan2(h.x + h.chim[0] - s.x, h.z + h.chim[1] - s.z); this.puff(s.x, y + 1.4, s.z, 10, 0xffd35a, 2); Snd.fx("grab"); }
    if (a[0] === "down") {
      const c = [h.x + h.chim[0], h.z + h.chim[1]], f = { ...s }; Snd.fx("whoosh");
      this.tween(.55, t => { const e = Math.min(1, t * 1.7); s.x = mix(f.x, c[0], ease(e)); s.z = mix(f.z, c[1], ease(e)); s.y = y + (t < .6 ? Math.sin(t / .6 * 1.9) * 3.4 : 3.2 - (t - .6) * 9); if (t > .72) UI.fade(1); }, () => {
        const r = h.room; this.phase = "room"; this.camSnap = true; Object.assign(s, { x: r.fire[0], z: r.fire[1], y: 0, ry: 0 }); UI.fade(0); this.puff(h.x + s.x, y + .4, h.z + s.z + .8, 22, 0x4a4048, 3, 0, 0);
        this.tween(.24, t => { s.y = Math.sin(t * 3.14) * .5; s.z = mix(r.fire[1], r.out[1], t); }, () => { s.y = 0; });
      });
    }
    if (a[0] === "leave") {
      const r = h.room, a2 = Math.atan2(r.tree[0] - s.x, r.tree[1] - s.z); s.ry = a2; this.carry = false; this.done = true; this.dropped = [r.tree[0] - r.s * 1.15, r.tree[1] + 1.2]; this.delivered++;
      this.puff(h.x + this.dropped[0], y + .8, h.z + this.dropped[1], 40, LIGHTS, 5); Snd.fx("done"); UI.bump("give");
      const big = this.delivered % SET.bonusEvery === 0; this.time += SET.presentTime + (big ? SET.bonusTime : 0); this.lastTick = 99; UI.bump("clock"); // every present adds a little, every 10th a lot
      if (big) { UI.banner(this.delivered + " presents! +" + SET.bonusTime + " seconds", 1); setTimeout(() => Snd.fx("bonus"), 250); } else UI.banner("+" + SET.presentTime + " seconds");
    }
    if (a[0] === "up") {
      const r = h.room, f = { ...s }; Snd.fx("up");
      this.tween(.4, t => { const e = ease(Math.min(1, t * 1.8)); s.x = mix(f.x, r.fire[0], e); s.z = mix(f.z, r.fire[1], e); s.y = t > .5 ? (t - .5) * 5 : 0; if (t > .7) UI.fade(1); }, () => {
        this.phase = "roof"; this.camSnap = true; UI.fade(0); this.dropped = null; const c = [h.x + h.chim[0], h.z + h.chim[1]]; let dx = this.sl.x + 1.8 - c[0], dz = clamp(this.sl.z - c[1], -2, 2); const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; s.ry = Math.atan2(dx, dz);
        this.tween(.34, t => { s.x = c[0] + dx * 1.75 * t; s.z = c[1] + dz * 1.75 * t; s.y = y + mix(2.6, 0, t * t) + Math.sin(t * 3.14) * 1; }, () => { s.y = y; this.puff(s.x, y, s.z, 10, 0xffffff, 2, 0, 0); });
      });
    }
    if (a[0] === "ride") {
      this.idx++; this.phase = "fly"; Snd.fx("up"); const y0 = sl.y; sl.vx = sl.vz = 0; delete this.segs[this.idx - 4]; this.puff(sl.x, y + .3, sl.z + 1.5, 30, [0xffd35a, 0xffffff], 5);
      this.tween(.35, t => { this.air = t; sl.y = mix(y0, y0 + 3.4, ease(t)); sl.z -= .09; }, () => { this.air = 1; sl.vz = -8; });
    }
  },
  over() { this.mode = "over"; this.anim = null; Snd.fx("over"); const nb = this.delivered > this.best; if (nb) { this.best = this.delivered; store.set("best", this.best); } UI.fade(0); UI.over(nb); },

  collide(x, z, boxes) { for (const b of boxes) { const dx = x - b.x, dz = z - b.z, ox = b.w - Math.abs(dx), oz = b.d - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) x = b.x + (dx < 0 ? -b.w : b.w); else z = b.z + (dz < 0 ? -b.d : b.d); } } return [x, z]; },

  step(dt) {
    if (this.paused) return; this.t += dt; const sl = this.sl, s = this.sa;
    let ix = this.stick.x, iy = this.stick.y; const K = this.keys; if (K.l || K.r || K.u || K.d) { ix = (K.r ? 1 : 0) - (K.l ? 1 : 0); iy = (K.d ? 1 : 0) - (K.u ? 1 : 0); const l = Math.hypot(ix, iy) || 1; ix /= l; iy /= l; }
    if (this.mode === "home") { sl.vz = -7; sl.vx = Math.sin(this.t * .5) * 1.5; sl.z += sl.vz * dt; sl.x += sl.vx * dt; sl.y = this.M.RH + 6 + Math.sin(this.t) * .4; const h = this.house(this.idx); if (sl.z < h.z - 20) { this.idx++; delete this.segs[this.idx - 5]; } }
    if (this.mode === "play") {
      this.time -= dt; const c = Math.ceil(this.time); if (c <= 10 && c < this.lastTick && c > 0) { this.lastTick = c; Snd.fx("tick"); UI.bump("clock"); }
      if (this.time <= 0) { this.time = 0; this.over(); return; }
      if (this.anim) { const a = this.anim; a.t += dt / a.d; a.fn(Math.min(1, a.t)); if (a.t >= 1) { this.anim = null; a.end(); } s.moving = 0; }
      else if (this.phase === "fly") {
        const h = this.house(this.idx), p = this.spot(h), dz = sl.z - p.z, dx = p.x - sl.x;
        let top = iy < 0 ? SET.fly : 12; if (iy < 0 && Math.abs(dx) < 9) top = Math.min(top, dz > 0 ? 7 + Math.max(0, dz - 3) * 1.9 : 6); // eases off near the ring
        const tx = ix * SET.steer + (Math.abs(ix) < .25 && dz < 20 && dz > -3 && Math.abs(dx) < 7 ? clamp(dx * 1.3, -5, 5) : 0);
        sl.vx += (tx - sl.vx) * Math.min(1, dt * 6); sl.vz += (iy * top - sl.vz) * Math.min(1, dt * (iy < 0 && -sl.vz > top ? 9 : 4.5));
        sl.x = clamp(sl.x + sl.vx * dt, -30, 30); sl.z += sl.vz * dt; const back = this.idx ? this.house(this.idx - 1).z + 8 : 8; if (sl.z > back) sl.z = back; if (sl.z < p.z - 9) { sl.z = p.z - 9; sl.vz = 0; }
        const d = Math.hypot(dx, dz), ty = this.roofY + (d < 9 ? mix(1.7, 4.4, clamp((d - 2) / 7, 0, 1)) : 4.4) + Math.sin(this.t * 2.2) * .18; sl.y += (ty - sl.y) * Math.min(1, dt * 4);
        for (const k of h.stocks) if (!k.got && Math.abs(k.x - sl.x) < 2 && Math.abs(k.z - sl.z) < 3) { k.got = true; this.stock(k.x, k.y, k.z); }
      } else {
        const l = Math.min(1, Math.hypot(ix, iy)), v = SET.walk * (l > .15 ? mix(.45, 1, l) : 0), h = this.house(this.idx); s.moving = v / SET.walk;
        if (v) {
          s.x += ix / l * v * dt; s.z += iy / l * v * dt; const a = Math.atan2(ix, iy); let d = (a - s.ry + Math.PI) % (2 * Math.PI) - Math.PI; if (d < -Math.PI) d += 2 * Math.PI; s.ry += d * Math.min(1, dt * 14);
          const w0 = Math.floor(s.walk / Math.PI); s.walk += dt * 13 * s.moving; if (Math.floor(s.walk / Math.PI) !== w0) { Snd.fx("step"); if (this.phase === "roof") this.puff(s.x, s.y + .05, s.z, 3, 0xffffff, 1, 0, 0); }
        }
        if (this.phase === "roof") {
          [s.x, s.z] = this.collide(s.x, s.z, [{ x: sl.x, z: sl.z - 1.2, w: 1.45, d: 3.8 }, { x: h.x + h.chim[0], z: h.z + h.chim[1], w: 1.3, d: 1.3 }]);
          s.x = clamp(s.x, h.x - this.M.RW / 2 + .5, h.x + this.M.RW / 2 - .5); s.z = clamp(s.z, h.z - this.M.RD / 2 + .5, h.z + this.M.RD / 2 - .5);
        } else {
          const r = h.room; [s.x, s.z] = this.collide(s.x, s.z, r.solids); s.x = clamp(s.x, -r.W + .6, r.W - .6); s.z = clamp(s.z, -r.D + (Math.abs(s.x - r.fire[0]) < 1.7 ? 1.55 : .6), r.D - .4);
          if (h.roomStock && Math.hypot(s.x - r.stocking[0], s.z - r.stocking[1]) < 1) { h.roomStock = false; this.stock(h.x + s.x, this.roofY + 1, h.z + s.z); }
        }
      }
    }
    if (this.mode !== "over") { sl.bank += (-sl.vx * .015 - sl.bank) * Math.min(1, dt * 6); sl.tilt += ((-sl.vz) * -.004 - sl.tilt) * Math.min(1, dt * 5); }
    // magic dust behind the sleigh
    if (this.phase === "fly" && this.mode !== "over") for (const k of [-1, 1]) if (Math.random() < dt * (18 + Math.abs(sl.vz) * 2)) this.parts.push({ x: sl.x + k * .7 + Math.random() * .3 - .15, y: sl.y + .15, z: sl.z + 1.9, vx: Math.random() * 1.6 - .8 + sl.vx * .2, vy: -Math.random() * 1.4, vz: sl.vz * .25 + Math.random() * 2, l: 0, m: .7 + Math.random() * .8, s: .16 + Math.random() * .26, c: hex(Math.random() < .7 ? 0xffb91f : 0xfff3c4), k: .25, sh: 1, g: 1 });
    for (const p of this.parts) { p.l += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } this.parts = this.parts.filter(p => p.l < p.m);
  },
  stock(x, y, z) { this.stockings++; this.puff(x, y + .5, z, 16, 0xffd35a, 3.5); Snd.fx("stock"); UI.bump("stock"); },

  /* ---- drawing ---- */
  santa(m, o) {
    const M = this.M, D = (k, x, y, z, rx, rz = 0) => R.draw(k, M4.mul(m, M4.trs(x, y, z, 0, rx, rz))), w = o.walk || 0, a = Math.sin(w) * .75 * (o.moving ?? 0), bob = o.sit ? 0 : Math.abs(Math.cos(w)) * .07 * (o.moving ?? 0) + Math.sin(this.t * 2.5) * .008;
    R.draw(M.santaBody, M4.mul(m, M4.trs(0, bob, 0, 0, o.moving ? .08 : 0, 0)));
    D(M.leg, -.19, .64 + bob, 0, o.sit ? -1.35 : a); D(M.leg, .19, .64 + bob, 0, o.sit ? -1.35 : -a);
    const up = o.carry ? -1.3 : o.sit ? -1.15 + Math.sin(this.t * 5) * .08 : null; D(M.arm, -.45, 1.22 + bob, 0, up ?? -a * .9, up ? .12 : -.22); D(M.arm, .45, 1.22 + bob, 0, up ?? a * .9, up ? -.12 : .22);
    if (o.carry) R.draw(M.gifts[o.gift], M4.mul(m, M4.trs(0, .86 + bob, .72)));
  },
  sleigh() {
    const M = this.M, s = this.sl, air = this.air, m = M4.trs(s.x, s.y, s.z, -s.vx * .018 * air, s.tilt * air, s.bank * air); R.draw(M.sleigh, m); R.draw(M.sack, m); R.draw(M.reins, m);
    if (this.phase === "fly" || this.mode === "home" || (this.anim && this.air > 0)) this.santa(M4.mul(m, M4.trs(0, .42, -.02, Math.PI)), { sit: 1 });
    for (const k of [-1, 1]) {
      const g = this.t * 9 + k, hop = Math.sin(g) * .1 * air, d = M4.mul(m, M4.trs(k * .72, -.02 + hop + air * .12, -3.3, 0, Math.sin(g + .8) * .06 * air)); R.draw(M.deer, d);
      for (const [x, z, ph] of [[-.17, -.42, 0], [.17, -.42, .7], [-.17, .55, 2.6], [.17, .55, 3.3]]) R.draw(M.deerLeg, M4.mul(d, M4.trs(x, 1, z, 0, (Math.sin(g + ph) * .75 - (z < 0 ? .35 : -.35)) * air)));
    }
  },
  render(dt) {
    const M = this.M, s = this.sl, sa = this.sa, y = this.roofY, inRoom = this.phase === "room" && this.mode !== "home", h = this.house(this.idx), c = this.cam || (this.cam = { e: [0, 0, 0], l: [0, 0, 0] }), asp = R.canvas.width / R.canvas.height, wide = asp > .8;
    let e, l, f, fov = wide ? .82 : 1.0;
    if (this.mode === "home") { const a = this.t * .06; e = [s.x - 5.8 + Math.sin(a), s.y + 3.4, s.z - 11.5]; l = [s.x, s.y + (wide ? 1.6 : -.4), s.z - 1.5]; f = [s.x, 4, s.z]; }
    else if (this.phase === "fly") { e = [s.x * 1, y + 11.6, s.z + 13.2 - s.vz * .06]; l = [s.x + s.vx * .1, y + 5.2, s.z - 9]; f = [s.x, y, s.z - 6]; }
    else if (!inRoom) { const g = this.goal(), t = .3, px = this.anim && this.air > 0 && this.air < 1 ? s.x : sa.x, pz = px === s.x ? s.z : sa.z; const mx = mix(px, g[0], t), mz = mix(pz, g[2], t); e = [mx, y + 14, mz + 13]; l = [mx, y + .3, mz - 1.2]; f = [h.x, y, h.z]; }
    else { const g = this.goal(), mx = clamp(mix(h.x + sa.x, g[0], .32), h.x - 2.2, h.x + 2.2); e = [mx, y + 11.8, h.z + 12.4]; l = [mx, y + .6, h.z - .5]; f = [h.x, y, h.z]; }
    const k = this.camSnap ? 1 : 1 - Math.exp(-dt * (this.phase === "fly" ? 9 : 6)); this.camSnap = false; for (let i = 0; i < 3; i++) { c.e[i] += (e[i] - c.e[i]) * k; c.l[i] += (l[i] - c.l[i]) * k; }
    const E = c.e, home = this.mode === "home", t = this.t, fogC = [.045, .1, .36];
    // surroundings
    const out = inRoom ? { night: 1, glow: 0 } : {}; R.draw(M.ground, M4.trs(Math.round(E[0] / 16) * 16, 0, Math.round(E[2] / 16) * 16 + (home ? 64 : 0)), { shadow: false, ground: 1, ...out });
    R.draw(M.mountains, M4.trs(E[0] * .8, 0, E[2], home ? Math.PI : 0), { shadow: false, far: 1 });
    const mo = home ? [E[0] + 62, E[1] + 66, E[2] + 290] : [E[0] - 36, E[1] + 50, E[2] - 290]; R.point(...mo, 74, hex(0xffdf9a), .34); R.point(...mo, 25, hex(0xffe9ae), 1, 0, 2);
    const seen = z => home ? z > E[2] - 12 && z < E[2] + 95 : z < E[2] + 10 && z > E[2] - 118;
    for (let i = this.idx - (home ? 3 : 2); i <= this.idx + (home ? 1 : 3); i++) if (i >= -1) for (const o of this.seg(i)) if (seen(o.z) && Math.abs(o.x - E[0]) < 9 + Math.abs(o.z - E[2]) * Math.max(.75, asp * .8)) {
      if (inRoom && Math.abs(o.z - h.z) < 13 && Math.abs(o.x - h.x) < 9) continue; R.draw(o.mesh, o.m, out);
      if (o.cabin !== undefined) { const p = M4.pt(o.m, ...M.cabinTop[o.cabin]); for (let j = 0; j < 4; j++) { const v = (t * .22 + j / 4 + o.x) % 1; R.point(p[0] + v * 1.4 + Math.sin(v * 5 + o.x) * .3, p[1] + v * 4, p[2], 1 + v * 2.6, [.35, .42, .7], .3 * Math.sin(v * 3.14), 0, 0); } }
    }
    for (let i = Math.max(0, this.idx - 2); i <= this.idx + 2; i++) {
      const g = this.house(i); if (!seen(g.z)) continue; if (inRoom && i === this.idx) continue;
      R.draw(M.houses[g.style], M4.trs(g.x, 0, g.z), out); R.draw(M.chimney, M4.trs(g.x + g.chim[0], y - .02, g.z + g.chim[1]), out);
      if (!home && i >= this.idx && !(i === this.idx && this.phase !== "fly")) { const p = this.spot(g), pu = 1 + Math.sin(t * 4) * .05; R.draw(M.ring, M4.trs(p.x, y + .1, p.z, 0, 0, 0, pu), { shadow: false, boost: .5 + Math.sin(t * 4) * .4 }); if (i === this.idx) R.point(p.x, y + .5, p.z, 9, hex(0xffb820), .22); }
      if (!home) for (const q of g.stocks) if (!q.got && i === this.idx && this.phase === "fly") R.draw(M.stocking, M4.trs(q.x, q.y + Math.sin(t * 3 + q.z) * .2, q.z, t * 2.2, 0, 0, 1.25), { shadow: false });
    }
    if (inRoom) {
      const r = h.room, O = M4.trs(h.x, y, h.z); R.draw(r.mesh, O); R.draw(r.treeMesh, M4.trs(h.x + r.tree[0], y, h.z + r.tree[1]), { glow: .75 + Math.sin(t * 5) * .25 });
      if (h.roomStock) R.draw(M.stocking, M4.trs(h.x + r.stocking[0], y + .3, h.z + r.stocking[1], t * 2));
      if (this.dropped) R.draw(M.gifts[h.n % 5], M4.trs(h.x + this.dropped[0], y + .1, h.z + this.dropped[1], .3));
      this.santa(M4.trs(h.x + sa.x, y + sa.y, h.z + sa.z, sa.ry, 0, 0, 1.12), { walk: sa.walk, moving: sa.moving, carry: this.carry, gift: h.n % 5 });
      if (this.done) R.point(h.x + r.fire[0], y + 1, h.z + r.fire[1] + 1, 4 + Math.sin(t * 5) * .4, hex(0xffb820), .4);
    } else {
      this.sleigh();
      if (this.phase === "roof") { this.santa(M4.trs(sa.x, sa.y, sa.z, sa.ry, 0, 0, 1.12), { walk: sa.walk, moving: sa.moving, carry: this.carry, gift: h.n % 5 }); if (this.carry) { R.point(h.x + h.chim[0], y + 2.9, h.z + h.chim[1], 4.5 + Math.sin(t * 5) * .5, hex(0xffb820), .45); } }
      for (const p of this.snow) { const px = E[0] + ((p[0] + t * p[3] * .7 - E[0]) % 44 + 66) % 44 - 22, py = E[1] - 15 + ((p[1] - t * 2.2 * p[3] - E[1]) % 26 + 52) % 26, D = home ? 1 : -1, pz = E[2] + D * (4 + (((p[2] - E[2]) * D) % 44 + 66) % 44); R.point(px + Math.sin(t + p[1]) * .4, py, pz, .1 + p[3] * .07, [1, 1, 1], .75, .3); }
    }
    for (const p of this.parts) R.point(p.x, p.y, p.z, p.s * (1 - p.l / p.m * .5) * (p.sh ? 1 : 3), p.c, (1 - p.l / p.m) * (p.sh ? 1 : .55), p.k, p.sh);
    const warm = hex(0xffa445), sc = (q, v) => q.map(z => z * v), lights = inRoom
      ? [{ p: [h.x - 1 * h.room.s, y + 4.6, h.z + 1.5, 15], c: sc(hex(0xffc078), 1.5) }, { p: [h.x + h.room.tree[0], y + 2.4, h.z + h.room.tree[1] + 1.6, 7], c: sc(hex(0xffd070), 1.1 + Math.sin(t * 5) * .15) }]
      : [{ p: [s.x, s.y + 2.1, s.z - .8, 6.5], c: sc(warm, .55) }, { p: this.phase === "roof" ? [h.x + h.chim[0] - 1, y + 2.2, h.z + h.chim[1] + 2.5, 8] : [h.x, 3.2, h.z + 7.5, 13], c: sc(warm, this.phase === "roof" ? .5 : 1.3) }];
    R.flush({ eye: E, look: c.l, fov, t, focus: f, shadowR: home ? 20 : this.phase === "fly" ? 24 : 12, sun: V.norm(home ? [-.5, 1, -.55] : inRoom ? [.35, 1, .5] : [-.55, 1, .42]), sunC: inRoom ? [.62, .5, .38] : [.36, .46, .74], amb: inRoom ? [.42, .36, .38] : [.2, .31, .68], gnd: inRoom ? [.24, .17, .14] : [.13, .18, .42], fog: inRoom ? [.02, .045, .17] : fogC, skyTop: [.012, .03, .13], fogR: [55, 175], lights });
  }
};

/* ---- buttons, scores and pins ---- */
const ICON = {
  gift: '<path fill="#d8232e" d="M4 13h24v16H4z"/><path fill="#ef3b42" d="M2 8h28v6H2z"/><path fill="#ffc62e" d="M13 8h6v21h-6zM15 8C9 8 6 6 8 3s7 0 8 4c1-4 6-7 8-4s-1 5-7 5z"/>',
  stock: '<path fill="#d8232e" d="M9 8h11v11c0 2 8 2 8 7 0 3-2 4-5 4h-8c-4 0-6-3-6-7z"/><path fill="#fff" stroke="#3a1620" stroke-width="1.6" d="M7 2h15v7H7z"/><path fill="#ffc62e" d="M24 21c2 1 4 2 4 5 0 3-2 4-4 4z"/>',
  clock: '<circle cx="16" cy="17" r="13" fill="#d8232e"/><circle cx="16" cy="17" r="10" fill="#fff"/><path stroke="#2b1b24" stroke-width="3" stroke-linecap="round" fill="none" d="M16 10v7l5 3"/><path fill="#ffc62e" d="M12 0h8v4h-8z"/>',
  land: '<path d="M16 4v17m-8-7 8 8 8-8M6 28h20"/>', take: '<path d="M16 21V4m-8 8 8-8 8 8M6 28h20"/>', down: '<path d="M6 4h20M9 4v8m14-8v8M16 10v18m-7-7 7 7 7-7"/>', leave: '<path d="M5 14h22v14H5zM16 14v14M16 14c-9-1-8-9-3-8 2 0 3 4 3 8 0-4 1-8 3-8 5-1 6 7-3 8z"/>', up: '<path d="M16 28V10m-7 7 7-7 7 7M6 4h20"/>', ride: '<path d="M4 8c2 9 5 12 10 12h13V9l-5 6H11M3 27h24c2 0 3-2 2-4M9 20v7M22 20v7"/>'
};
const svg = (k, line) => `<svg viewBox="0 0 32 32" aria-hidden="true"${line ? ' fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"' : ""}>${ICON[k]}</svg>`;
const UI = {
  init() {
    $("iGift").innerHTML = svg("gift"); $("iClock").innerHTML = svg("clock"); $("iStock").innerHTML = svg("stock"); this.pins = [0, 1, 2].map(() => { const d = document.createElement("div"); d.className = "pin"; d.innerHTML = "<b></b>"; $("pins").append(d); return d; });
    const press = (id, fn) => $(id).addEventListener("click", () => { Snd.start(); Snd.fx("tap"); fn(); });
    press("play", () => Game.play()); press("again", () => Game.play()); press("resume", () => this.pause(false)); press("menu", () => this.pause(true)); press("restart", () => Game.play());
    for (const id of ["home1", "home2"]) press(id, () => { Game.reset(); Game.mode = "home"; Game.paused = false; this.show(); });
    for (const id of ["snd1", "snd2"]) press(id, () => { Snd.toggle(); this.sound(); }); press("exit", () => App()?.exitApp());
    if (App()) { $("exit").hidden = false; App().addListener("backButton", () => { if (Game.mode === "play") this.pause(!Game.paused); else if (Game.mode === "over") $("home2").click(); else App().exitApp(); }); }
    $("act").addEventListener("pointerdown", e => { e.preventDefault(); Game.act(); });
    // joystick: put a thumb anywhere on the picture
    const pad = $("view"), S = Game.stick; let id = null, ox = 0, oy = 0; const rad = () => $("stick").offsetWidth * .36;
    const move = e => { let dx = e.clientX - ox, dy = e.clientY - oy, l = Math.hypot(dx, dy), r = rad(); if (l > r) { dx *= r / l; dy *= r / l; } S.x = dx / r; S.y = dy / r; $("knob").style.transform = `translate(${dx}px,${dy}px)`; };
    const end = e => { if (e && e.pointerId !== id) return; id = null; S.x = S.y = 0; $("knob").style.transform = ""; $("stick").style.cssText = ""; }; this.dropStick = () => end();
    pad.addEventListener("pointerdown", e => { if (id !== null || Game.mode !== "play") return; e.preventDefault(); id = e.pointerId; try { pad.setPointerCapture(id); } catch { } const w = $("stick").offsetWidth; ox = clamp(e.clientX, w / 2, innerWidth - w / 2); oy = clamp(e.clientY, w / 2, innerHeight - w / 2); $("stick").style.cssText = `left:${ox - w / 2}px;top:${oy - w / 2}px;bottom:auto;opacity:1`; move(e); });
    pad.addEventListener("pointermove", e => { if (e.pointerId === id) move(e); }); for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(k, end);
    const km = { ArrowLeft: "l", a: "l", ArrowRight: "r", d: "r", ArrowUp: "u", w: "u", ArrowDown: "d", s: "d" };
    addEventListener("keydown", e => { const k = km[e.key]; if (k && Game.mode === "play") { Game.keys[k] = 1; e.preventDefault(); } if (e.key === " " && !e.repeat && Game.mode === "play" && !Game.paused) { e.preventDefault(); Game.act(); } if (e.key === "Escape" && Game.mode === "play") this.pause(!Game.paused); });
    addEventListener("keyup", e => { const k = km[e.key]; if (k) Game.keys[k] = 0; }); addEventListener("blur", () => { Game.keys = {}; });
    document.addEventListener("visibilitychange", () => { if (document.hidden) { if (Game.mode === "play") this.pause(true); Snd.ctx?.suspend(); } else if (Snd.on) Snd.ctx?.resume(); }); addEventListener("contextmenu", e => e.preventDefault());
    this.sound(); this.show();
  },
  sound() { for (const id of ["snd1", "snd2"]) { $(id).textContent = Snd.on ? "Sound on" : "Sound off"; $(id).setAttribute("aria-pressed", Snd.on); } },
  pause(p) { Game.paused = p; this.dropStick(); this.show(); },
  show() { document.body.dataset.mode = Game.paused ? "pause" : Game.mode; $("bestHome").textContent = Game.best ? "Your best: " + Game.best + (Game.best === 1 ? " present" : " presents") : "How many can you deliver?"; },
  over(nb) { this.show(); this.dropStick(); const n = Game.delivered; $("score").textContent = n; $("scoreWord").textContent = n === 1 ? "present delivered" : "presents delivered"; $("bestOver").textContent = nb ? "New best score!" : "Best: " + Game.best; $("stockOver").textContent = Game.stockings + (Game.stockings === 1 ? " stocking" : " stockings") + " collected"; },
  fade(v) { $("fade").style.opacity = v; },
  banner(t, big) { const b = $("banner"); b.textContent = t; b.className = ""; void b.offsetWidth; b.className = big ? "go huge" : "go"; },
  bump(id) { const e = $(id); e.classList.remove("bump"); void e.offsetWidth; e.classList.add("bump"); },
  set(id, v) { if (this[id] !== v) { this[id] = v; $(id).textContent = v; } },
  frame() {
    if (Game.mode !== "play") return; const T = Math.ceil(Game.time); this.set("nGift", Game.delivered); this.set("nTime", (T / 60 | 0) + ":" + String(T % 60).padStart(2, "0")); this.set("nStock", Game.stockings); $("clock").classList.toggle("low", T <= 10);
    const left = SET.bonusEvery - Game.delivered % SET.bonusEvery; this.set("bonus", left + (left === 1 ? " more present" : " more presents") + " for +" + SET.bonusTime + " seconds"); this.set("hint", Game.hint());
    const a = Game.action(), b = $("act"), k = a ? a[0] : ""; if (this.actK !== k) { this.actK = k; b.classList.toggle("on", !!a); b.tabIndex = a ? 0 : -1; if (a) b.innerHTML = svg(a[0], 1) + "<span>" + a[1] + "</span>"; }
    const W = innerWidth, H = innerHeight, g = Game.goal(); this.pins.forEach((p, i) => {
      let pos = null, txt = "", cls = "pin"; if (Game.phase === "fly") { const h = Game.house(Game.idx + i); pos = [h.x + h.chim[0], Game.roofY + 3.4, h.z + h.chim[1]]; if (i === 0) { const s = Game.spot(h); pos = [s.x, Game.roofY + 1, s.z]; } txt = h.n + 1; if (i) cls += " far"; } else if (i === 0 && !Game.anim) { pos = g; txt = "\u2605"; cls += Game.done || (Game.phase === "roof" && !Game.carry) ? " ok" : ""; }
      if (!pos) { p.style.display = "none"; return; } const q = R.project(...pos), x = clamp(q.x, 34, W - 34), y = clamp(q.y, Math.min(230, H * .4), H - 60); if (!q.front || (i && (q.x < 0 || q.x > W || q.y < 200))) { p.style.display = "none"; return; }
      p.style.display = ""; p.className = cls; p.firstChild.textContent = txt; p.style.transform = `translate(${x}px,${y + Math.sin(Game.t * 5) * 4}px)`;
    });
  }
};
function App() { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins.App : null; }

/* ---- start ---- */
if (R.init($("view"))) {
  Game.init(); UI.init(); let last = 0, slow = 0, n = 0;
  const loop = now => {
    if (window.STOP) return; const real = (now - last) / 1000, dt = clamp(real, 0, .05); last = now;
    if (real < .2) { slow += real; if (++n === 90) { if (slow / n > .024 && R.scale > .5) R.scale *= .85; slow = n = 0; } } // keeps it smooth on slower phones
    R.resize(); Game.step(dt); Game.render(dt); UI.frame(); requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
} else $("nogl").hidden = false;
