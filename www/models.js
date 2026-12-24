/* Every model in the game is built here from simple shapes. */
"use strict";
const C = {
  snow: 0xe9f1ff, snowB: 0xb9cdf2, wood: 0x6b412b, woodD: 0x4c2c1e, woodL: 0x8d5b39, plank: 0x7a4a30, trim: 0x5d1420, red: 0xc01c28, redD: 0x8a1220, gold: 0xf0b429, goldD: 0xb67a17,
  white: 0xfaf6ee, skin: 0xf0b48c, black: 0x221d24, glass: 0xffb84a, green: 0x1f5c40, greenD: 0x16452f, stone: 0x707b96, stoneD: 0x565f7a, brick: 0xa03a30, brickD: 0x7d2a26, deer: 0x7a4d30, deerD: 0x54321f, antler: 0xc9a97c
};
const LIGHTS = [0xff3344, 0x25e0a0, 0xffc62e, 0x4aa8ff];
const rnd = seed => () => ((seed = seed * 1664525 + 1013904223 >>> 0) / 4294967296);
const Models = {
  make() {
    const M = {};
    const B = fn => { const b = new Build(); fn(b); return b.mesh(); };

    /* ---- Santa (looks towards +z, feet at 0) ---- */
    M.santaBody = B(b => {
      b.cyl(0, .55, 0, .40, .44, .22, 10, C.red).ball(0, .95, .02, .45, C.red, { n: 12, m: 8, sy: 1.0, sz: .92 });
      b.cyl(0, .50, 0, .46, .45, .13, 12, C.white).cyl(0, .82, .02, .468, .468, .11, 12, C.black);
      b.box(0, .81, .42, .17, .14, .08, C.gold).box(0, .845, .455, .09, .07, .03, C.black);
      b.box(0, .92, .40, .11, .36, .07, C.white, { tz: .4 });
      b.cyl(0, 1.26, 0, .30, .26, .1, 10, C.white);
      b.ball(0, 1.52, 0, .27, C.skin, { n: 10, m: 7 });
      b.ball(0, 1.40, .10, .27, C.white, { n: 9, m: 6, sy: .95, sz: .8 }).ball(0, 1.24, .2, .16, C.white, { n: 7, m: 5, sy: 1.1 });
      b.ball(-.09, 1.475, .265, .095, C.white, { n: 6, m: 4, sy: .5, sz: .6 }).ball(.09, 1.475, .265, .095, C.white, { n: 6, m: 4, sy: .5, sz: .6 });
      b.ball(0, 1.525, .285, .055, 0xe58a70, { n: 6, m: 4 });
      for (const s of [-1, 1]) b.ball(s * .095, 1.60, .235, .034, C.black, { n: 6, m: 4 }).box(s * .095, 1.65, .235, .11, .035, .05, C.white).ball(s * .26, 1.5, 0, .06, C.skin, { n: 5, m: 4 });
      b.cyl(0, 1.64, 0, .305, .295, .12, 12, C.white).cyl(0, 1.75, 0, .27, .17, .24, 10, C.red, { open: 1 });
      b.at(0, 1.97, 0, 0, 0, -.75, 1, q => q.cyl(0, -.02, 0, .175, .09, .27, 9, C.red)).beam([.17, 2.15, 0], [.34, 2.02, 0], .085, C.red, { r1: .05, n: 7 }).ball(.36, 1.97, 0, .095, C.white, { n: 7, m: 5 });
    });
    M.leg = B(b => b.cyl(0, -.42, 0, .15, .17, .45, 8, C.red).cyl(0, -.42, 0, .18, .18, .09, 8, C.white).box(0, -.62, .05, .25, .22, .38, C.black, { tz: .7 }));
    M.arm = B(b => b.cyl(0, -.42, 0, .105, .135, .48, 8, C.red).cyl(0, -.47, 0, .13, .13, .09, 8, C.white).ball(0, -.55, 0, .115, C.green, { n: 7, m: 5 }));

    /* ---- presents ---- */
    const gift = (b, x, y, z, s, c, r, ry = 0) => b.at(x, y, z, ry, 0, 0, s, q => {
      q.box(0, 0, 0, 1, .74, 1, c).box(0, .72, 0, 1.08, .16, 1.08, c).box(0, -.01, 0, .2, .91, 1.1, r).box(0, -.01, 0, 1.1, .91, .2, r);
      for (const k of [-1, 1]) q.at(k * .17, .95, 0, 0, 0, k * -.5, 1, w => w.box(0, 0, 0, .3, .2, .17, r, { tx: .6 }));
      q.box(0, .87, 0, .16, .14, .16, r);
    });
    const giftC = [[0xe2342f, C.gold], [0x2f9e6e, 0xfff0d0], [0xf2a91c, C.red], [0x2f6fd0, 0xffffff], [0xa43bb0, 0xffd54a]];
    M.gifts = giftC.map(([c, r]) => B(b => gift(b, 0, 0, 0, .62, c, r)));
    M.stocking = B(b => {
      b.box(0, .1, 0, .34, .5, .2, 0xd8232e).box(.12, -.1, 0, .58, .25, .22, 0xd8232e, { tx: .8 }).box(-.13, -.11, 0, .18, .18, .23, C.white).box(.36, -.1, 0, .13, .2, .23, C.white);
      b.box(0, .55, 0, .44, .2, .3, C.white).box(.05, .72, 0, .14, .2, .14, C.gold).beam([-.08, .7, 0], [-.08, 1, 0], .035, C.red).beam([-.08, 1, 0], [-.22, .98, 0], .035, C.white);
      b.glow(.05, .3, 0, 2.6, 0xffc850, .4);
    });

    /* ---- sleigh (travels towards -z) ---- */
    M.sleigh = B(b => {
      const top = [[1.55, 2.02], [1.2, 1.72], [.75, 1.32], [.3, 1.12], [-.2, 1.05], [-.65, 1.15], [-1.05, 1.42], [-1.4, 1.62], [-1.62, 1.5]];
      const bot = [[1.38, .72], [1.0, .55], [.6, .5], [.2, .5], [-.2, .5], [-.6, .52], [-1.0, .64], [-1.32, 1.02], [-1.55, 1.38]];
      for (const s of [-1, 1]) {
        for (let i = 0; i < 8; i++) {
          const w = (y) => s * (.72 + (y - .5) * .13), P = (p, k) => [w(p[1]) - s * k, p[1], p[0]];
          b.quad(P(bot[i], 0), P(bot[i + 1], 0), P(top[i + 1], 0), P(top[i], 0), i % 2 ? 0xb3182a : 0xbf1d2c);
          b.quad(P(bot[i], .09), P(bot[i + 1], .09), P(top[i + 1], .09), P(top[i], .09), C.redD);
          b.beam(P(top[i], .04), P(top[i + 1], .04), .055, C.gold); b.beam(P(bot[i], 0), P(bot[i + 1], 0), .035, C.goldD);
        }
        const X = s * .8;   // scrolls on the side
        b.path([[X, .75, .9], [X, .95, .55], [X, .78, .2], [X, .9, -.2], [X, .75, -.55]], .025, C.gold, { n: 4 });
        for (const [y, z] of [[1.25, 1.0], [.72, .5], [.72, -.15], [1.1, -.95]]) b.ball(s * .8, y, z, .05, C.gold, { n: 5, m: 4 });
        // runner
        const r = [[1.95, .22], [1.5, .1], [.5, .08], [-.7, .08], [-1.35, .16], [-1.8, .42], [-1.98, .75], [-1.86, 1.0], [-1.66, .98]].map(p => [s * .7, p[1], p[0]]);
        b.path(r, .055, C.gold, { n: 6 });
        for (const z of [1, .1, -.75]) b.beam([s * .7, .1, z], [s * .64, .56, z], .04, C.goldD);
        // lantern
        b.beam([s * .85, 1.45, -1.05], [s * 1.08, 1.5, -1.05], .025, C.goldD).box(s * 1.08, 1.12, -1.05, .17, .26, .17, C.glass, { e: 1 }).cyl(s * 1.08, 1.38, -1.05, .14, .03, .12, 6, C.black).box(s * 1.08, 1.06, -1.05, .21, .06, .21, C.black).glow(s * 1.08, 1.25, -1.05, 1.5, 0xffa838, .5);
      }
      const across = (p, q, c, w = .74) => b.quad([-w, p[1], p[0]], [w, p[1], p[0]], [w, q[1], q[0]], [-w, q[1], q[0]], c);
      for (let i = 0; i < 8; i++) across(bot[i], bot[i + 1], C.redD);
      across([1.38, .72], [1.57, 2.0], 0xb3182a, .84); b.beam([-.86, 2.02, 1.55], [.86, 2.02, 1.55], .07, C.gold);
      b.path([[-.55, 1.25, 1.53], [-.3, 1.5, 1.57], [0, 1.28, 1.54], [.3, 1.5, 1.57], [.55, 1.25, 1.53]], .03, C.gold, { n: 4 }).ball(0, 1.62, 1.58, .07, C.gold, { n: 6, m: 4 });
      b.beam([-.8, 1.55, -1.6], [.8, 1.55, -1.6], .07, C.gold);
      b.box(0, .5, -.05, 1.38, .32, .55, C.woodD).box(0, .82, -.05, 1.4, .1, .6, 0x2a7a55).box(0, .85, .28, 1.4, .55, .1, C.redD, { tx: .92 }).beam([-.68, 1.42, .28], [.68, 1.42, .28], .045, C.gold);
    });
    M.sack = B(b => {
      b.ball(0, .95, .82, .5, 0xa9743c, { n: 9, m: 6, sx: 1.2, sy: .9, sz: .8 }).cyl(0, 1.25, .82, .38, .48, .16, 9, 0xc08a4c);
      gift(b, -.25, 1.24, .72, .38, 0xe2342f, C.gold, .3); gift(b, .24, 1.22, .92, .36, 0x2f9e6e, 0xffffff, -.4); gift(b, .05, 1.42, .82, .32, 0xf2a91c, C.red, .8);
    });
    M.reins = B(b => {
      for (const s of [-1, 1]) b.path([[s * .45, 1.05, -1.85], [s * .62, .95, -2.6], [s * .72, 1.12, -4.0]], .022, C.redD, { n: 4 }).path([[s * .2, 1.35, -.35], [s * .5, 1.4, -1.9], [s * .72, 1.55, -3.9]], .014, C.goldD, { n: 4 });
      b.beam([0, .8, -1.7], [0, 1.0, -3.7], .04, C.red).beam([-.72, 1.0, -3.0], [.72, 1.0, -3.0], .035, C.red);
    });

    /* ---- reindeer (faces -z) ---- */
    M.deer = B(b => {
      b.ball(0, 1.12, .1, .36, C.deer, { n: 9, m: 6, sz: 1.7, sy: .92 }).ball(0, 1.05, -.42, .3, C.deer, { n: 8, m: 5 });
      b.ball(0, 1.02, .6, .24, 0xe8dcc8, { n: 7, m: 5, sy: 1.1 }).ball(0, 1.24, .74, .1, C.white, { n: 5, m: 4 });
      b.beam([0, 1.15, -.5], [0, 1.72, -.82], .2, C.deer, { r1: .14, n: 7 }).ball(0, 1.2, -.66, .19, 0xe8dcc8, { n: 6, m: 5 });
      b.ball(0, 1.8, -.92, .19, C.deer, { n: 8, m: 5, sz: 1.2 }).beam([0, 1.77, -1], [0, 1.68, -1.3], .14, C.deerD, { r1: .09, n: 6 }).ball(0, 1.71, -1.33, .06, C.black, { n: 5, m: 4 });
      for (const s of [-1, 1]) {
        b.ball(s * .13, 1.86, -1.02, .035, C.black, { n: 5, m: 4 }).beam([s * .13, 1.9, -.85], [s * .34, 1.95, -.78], .075, C.deerD, { r1: .02 });
        const a = (x, y, z) => [s * x, y, z];
        b.path([a(.08, 1.95, -.86), a(.24, 2.2, -.78), a(.42, 2.42, -.7), a(.42, 2.72, -.74), a(.34, 2.92, -.82)], .032, C.antler, { n: 5 });
        b.beam(a(.24, 2.2, -.78), a(.2, 2.45, -.98), .024, C.antler, { r1: .01 }).beam(a(.42, 2.42, -.7), a(.62, 2.62, -.72), .024, C.antler, { r1: .01 }).beam(a(.42, 2.6, -.72), a(.28, 2.76, -.66), .02, C.antler, { r1: .01 }).beam(a(.08, 1.95, -.86), a(.12, 2.12, -1.05), .02, C.antler, { r1: .01 });
      }
      b.cyl(0, .76, -.12, .385, .385, .12, 9, C.red, { open: 1 });
      b.at(0, 1.1, -.18, 0, Math.PI / 2, 0, 1, q => q.cyl(0, -.06, 0, .375, .375, .14, 10, C.red, { open: 1 }));
      b.box(0, 1.42, .12, .5, .07, .5, C.red).box(0, 1.41, .12, .56, .05, .56, C.gold);
      for (const s of [-1, 0, 1]) b.ball(s * .16, 1.13 - Math.abs(s) * -.05, -.84, .055, C.gold, { n: 6, m: 4 });
      b.beam([-.2, 1.3, -.72], [.2, 1.3, -.72], .05, C.red);
    });
    M.deerLeg = B(b => b.beam([0, .05, 0], [0, -.4, .03], .1, C.deer, { r1: .06, n: 6 }).beam([0, -.4, .03], [0, -.82, 0], .055, C.deerD, { r1: .05, n: 6 }).cyl(0, -.94, 0, .075, .055, .13, 6, C.black));

    /* ---- trees ---- */
    const pine = (b, h, r, seed, snowy) => {
      const q = rnd(seed), n = 11, T = 5; b.cyl(0, 0, 0, r * .16, r * .12, h * .2, 6, C.woodD);
      for (let t = 0; t < T; t++) {
        const y0 = h * (.12 + t * .165), y1 = y0 + h * (.36 - t * .025), R0 = r * (1 - t * .175), P = (i, k, rr, dy) => { const a = (i % n) / n * 6.283 + t; const j = ((i % n) * 7 + t * 3) % 5 / 5; return [Math.cos(a) * rr * (.86 + j * .26), dy - (i % 2 ? .0 : .14) * h * .22 * k, Math.sin(a) * rr * (.86 + j * .26)]; };
        for (let i = 0; i < n; i++) {
          const g = q() > .5 ? C.green : C.greenD, s = q() > .4 ? 0xdfe9fd : 0xc6d5f5;
          b.tri(P(i + 1, 1, R0, y0), P(i, 1, R0, y0), [0, y1, 0], g).tri(P(i, 1, R0, y0), P(i + 1, 1, R0, y0), [0, y0 + .1, 0], C.greenD);
          if (snowy) { const k = .62 + .22 * ((i * 5 + t) % 4) / 4, m = p => [p[0] * k, y1 + (p[1] - y1) * k + .07, p[2] * k]; b.tri(m(P(i + 1, 1, R0, y0)), m(P(i, 1, R0, y0)), [0, y1 + .09, 0], s); }
        }
      }
    };
    M.pines = [[6.4, 2.1], [8.2, 2.5], [4.6, 1.7]].map(([h, r], i) => B(b => pine(b, h, r, i + 3, true)));

    /* ---- village log cabins ---- */
    const windowAt = (b, x, y, z, ry, w = .9, h = 1, sh = 0x2f58b8) => b.at(x, y, z, ry, 0, 0, 1, q => {
      q.box(0, 0, 0, w, h, .12, C.glass, { e: 1 }).box(0, -.08, .03, w + .24, .12, .2, C.woodD).box(0, h, .03, w + .24, .12, .2, C.woodD).box(0, 0, .04, .07, h, .12, C.woodD).box(0, h / 2 - .03, .04, w, .07, .12, C.woodD);
      for (const s of [-1, 1]) q.box(s * (w / 2 + .06), 0, .03, .12, h, .16, C.woodD).box(s * (w / 2 + .32), 0, .02, .4, h, .09, sh);
      q.box(0, .02, .12, w + .2, .08, .2, C.snow).glow(0, h / 2, .35, 3.6, 0xff9a30, .32);
    });
    const cabin = (seed, W, D, H, side) => B(b => {
      const q = rnd(seed), n = Math.round(H / .3), wd = [C.wood, C.woodL, 0x5f3a27, 0x75492f];
      b.box(0, 0, 0, W - .3, H, D - .3, C.woodD).box(0, -.1, 0, W + .5, .4, D + .5, C.stoneD);
      for (let i = 0; i < n; i++) { const y = .3 + i * .3; for (const s of [-1, 1]) { b.beam([-W / 2 - .2, y, s * (D / 2 - .1)], [W / 2 + .2, y, s * (D / 2 - .1)], .16, wd[q() * 4 | 0], { n: 6, cap: C.woodL }); b.beam([s * (W / 2 - .1), y + .1, -D / 2 - .2], [s * (W / 2 - .1), y + .1, D / 2 + .2], .16, wd[q() * 4 | 0], { n: 6, cap: C.woodL }); } }
      const rh = 2.5;
      const roof = r => {
        const L = side ? D : W, K = side ? W : D;
        r.gable(0, H + .1, 0, L, rh * .94, K, C.wood, C.plank);
        for (const s of [-1, 1]) { // thick snow slabs
          const e = K / 2 + .6, y0 = H - .3, y1 = H + rh + .1, l = L / 2 + .55;
          const P = (x, z, y) => [x, y, z * s];
          r.quad(P(-l, e, y0), P(l, e, y0), P(l, 0, y1), P(-l, 0, y1), C.woodD);
          r.quad(P(-l, e + .1, y0 + .42), P(l, e + .1, y0 + .42), P(l, 0, y1 + .42), P(-l, 0, y1 + .42), C.snow).quad(P(-l, e, y0 + .1), P(l, e, y0 + .1), P(l, e + .1, y0 + .42), P(-l, e + .1, y0 + .42), C.snowB);
          for (const k of [-1, 1]) r.quad(P(k * l, e, y0 + .1), P(k * l, 0, y1 + .1), P(k * l, 0, y1 + .42), P(k * l, e + .1, y0 + .42), C.snowB).quad(P(k * l, e, y0 - .12), P(k * l, 0, y1 - .12), P(k * l, 0, y1 + .1), P(k * l, e, y0 + .1), C.woodD);
          for (let i = 0; i < 7; i++) { const x = -l + .4 + i * (2 * l - .8) / 6 + q() * .3; r.cyl(x, y0 - .25 - q() * .25, s * (e - .02), 0.005, .06, .5, 4, 0xcfe4ff); }
        }
        r.at(L * .28, 0, -K * .22, 0, 0, 0, 1, c => {
          c.box(0, H, 0, .95, rh + 1.1, .95, C.stone, { tx: .92, tz: .92 });
          for (let i = 0; i < 16; i++) { const f = i % 4 * 1.571; c.box(Math.cos(f) * .46 + Math.sin(f) * (q() - .5) * .5, H + 1.2 + q() * 2, Math.sin(f) * .46 + Math.cos(f) * (q() - .5) * .5, .3, .24, .3, q() > .5 ? C.stoneD : 0x8791ab); }
          c.box(0, H + rh + 1.05, 0, 1.2, .2, 1.2, C.stoneD).box(0, H + rh + 1.25, 0, 1.14, .16, 1.14, C.snow).box(0, H + rh + 1.36, 0, .55, .08, .55, C.black);
        });
      };
      side ? b.at(0, 0, 0, Math.PI / 2, 0, 0, 1, roof) : roof(b);
      const f = D / 2 + .02;
      b.box(W * .2, .25, f, 1.15, 2.1, .2, C.woodD).box(W * .2, .3, f + .06, .95, 1.95, .16, 0x8a3324).ball(W * .2 + .32, 1.2, f + .18, .06, C.gold, { n: 5, m: 4 }).ball(W * .2, 1.75, f + .16, .22, C.green, { n: 8, m: 4, sz: .4 }).box(W * .2, .0, f + .5, 1.6, .28, 1, C.stone, { top: C.snow });
      windowAt(b, -W * .24, 1.05, f, 0); windowAt(b, W / 2 + .02, 1.05, 0, Math.PI / 2); windowAt(b, -W / 2 - .02, 1.05, 0, -Math.PI / 2);
      if (side) windowAt(b, 0, H + .55, f - .14, 0, .6, .65, C.redD);
      b.cyl(-W * .46, 0, f + .55, .32, .32, .85, 8, C.wood).cyl(-W * .46, .2, f + .55, .35, .35, .08, 8, C.black).cyl(-W * .46, .85, f + .55, .31, .28, .12, 8, C.snow);
      for (let i = 0; i < 6; i++) b.beam([W * .62 + (i % 3) * .3 + (i > 2 ? .15 : 0), .18 + (i > 2 ? .27 : 0), f - .8], [W * .62 + (i % 3) * .3 + (i > 2 ? .15 : 0), .18 + (i > 2 ? .27 : 0), f + .4], .15, C.wood, { n: 6, cap: 0xc79a66 });
      b.ball(-W * .3, -.1, -f, 1.3, C.snow, { n: 8, m: 5, sy: .5 }).ball(W * .5, -.1, f + .1, .8, C.snow, { n: 8, m: 5, sy: .5 });
    });
    M.cabins = [cabin(1, 5.4, 4.4, 2.6, 0), cabin(2, 4.6, 5, 2.7, 1), cabin(5, 6.6, 4.6, 3.0, 0)];
    M.cabinTop = [[1.51, 6.6, -.97], [-1.0, 6.7, -1.4], [1.85, 7, -1.0]];

    /* ---- small village things ---- */
    M.snowman = B(b => b.ball(0, .5, 0, .62, C.snow, { n: 10, m: 7 }).ball(0, 1.3, 0, .45, C.snow, { n: 10, m: 7 }).ball(0, 1.92, 0, .32, C.snow, { n: 10, m: 7 }).beam([0, 1.92, .3], [0, 1.88, .65], .06, 0xf08a24, { r1: .01 })
      .ball(-.11, 2.02, .27, .04, C.black, { n: 5, m: 4 }).ball(.11, 2.02, .27, .04, C.black, { n: 5, m: 4 }).cyl(0, 1.6, 0, .34, .34, .14, 9, C.red).box(.2, 1.15, .36, .15, .5, .08, C.red).cyl(0, 2.2, 0, .4, .4, .06, 9, C.black).cyl(0, 2.25, 0, .26, .26, .38, 9, C.black).cyl(0, 2.26, 0, .27, .27, .08, 9, C.red)
      .beam([.4, 1.35, 0], [1.05, 1.75, 0], .04, C.woodD).beam([-.4, 1.35, 0], [-1.05, 1.6, .1], .04, C.woodD));
    M.lamp = B(b => b.cyl(0, 0, 0, .22, .12, .4, 6, C.black).cyl(0, .3, 0, .07, .07, 3, 6, C.black).box(0, 3.25, 0, .42, .55, .42, C.glass, { e: 1, tx: 1.2, tz: 1.2 }).cyl(0, 3.8, 0, .42, .06, .3, 6, C.black).cyl(0, 3.95, 0, .3, .02, .2, 6, C.snow).ball(0, 2.5, .1, .3, C.green, { n: 8, m: 4, sz: .5 }).box(0, 2.15, .24, .26, .16, .1, C.red).glow(0, 3.5, 0, 5.5, 0xffa030, .42).ball(0, 0, 0, .7, C.snow, { n: 8, m: 4, sy: .3 }));
    M.fence = B(b => { for (let i = 0; i < 5; i++) b.box(i * 1.1 - 2.2, 0, 0, .16, 1, .16, C.wood).box(i * 1.1 - 2.2, 1, 0, .24, .12, .24, C.snow); b.box(0, .35, 0, 4.6, .13, .08, C.woodL).box(0, .7, 0, 4.6, .13, .08, C.woodL).box(0, .82, 0, 4.6, .06, .12, C.snow); });
    M.mound = B(b => b.ball(0, -.25, 0, 1.6, C.snow, { n: 11, m: 6, sy: .5, sx: 1.3 }).ball(1.3, -.2, .3, .9, C.snow, { n: 9, m: 5, sy: .55 }));

    /* ---- the houses you deliver to: big flat snowy roof ---- */
    const RW = 13, RD = 11, RH = 7;
    M.RW = RW; M.RD = RD; M.RH = RH;
    const strip = (b, a, c, y, n, o) => { for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (c[0] - a[0]) * t, z = a[1] + (c[1] - a[1]) * t, col = LIGHTS[i % 4]; b.at(x, y, z, o, 0, Math.PI / 4, 1, q => q.box(0, -.1, 0, .2, .2, .1, col, { e: 1 })); b.glow(x, y, z, .95, col, .42); } };
    M.houses = [[0x7a4a30, 0x8d5b39, [C.red, C.white]], [0x54402f, 0x6b543e, [0x1f7a55, C.white]], [0x3f4a72, 0x515e8c, [C.red, 0xf6d58a]], [0x7b2f2c, 0x913b36, [0x24508f, C.white]]].map(([w1, w2, aw], hi) => B(b => {
      const W = RW - 1.6, D = RD - 1.6;
      b.box(0, 0, 0, W, RH, D, w1); b.box(0, 0, 0, W + .3, .7, D + .3, C.stoneD);
      for (let i = 0; i < 12; i++) { const y = .75 + i * .52; b.box(0, y, 0, W + .1, .44, D + .1, i % 2 ? w1 : w2); }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(sx * W / 2, 0, sz * D / 2, .5, RH, .5, C.woodD);
      const f = D / 2 + .1;
      for (const x of [-3.6, 0, 3.6]) windowAt(b, x, 4.55, f, 0, 1.3, 1.25, C.redD);
      windowAt(b, -3.5, 1.2, f, 0, 1.9, 1.5, C.greenD);
      b.box(3, .1, f, 1.9, 2.9, .2, C.woodD).box(3, .15, f + .08, 1.5, 2.65, .16, aw[0]).ball(3, 2, f + .2, .36, C.green, { n: 10, m: 4, sz: .35 }).box(3, 1.6, f + .32, .3, .18, .1, C.red).ball(3.5, 1.3, f + .22, .08, C.gold, { n: 5, m: 4 });
      for (let i = 0; i < 10; i++) { const x = -5 + i * .6, c = aw[i % 2]; b.quad([x, 3.75, f], [x + .6, 3.75, f], [x + .6, 3.1, f + 1.3], [x, 3.1, f + 1.3], c).quad([x, 3.1, f + 1.3], [x + .6, 3.1, f + 1.3], [x + .6, 2.85, f + 1.3], [x, 2.85, f + 1.3], c); }
      for (const s of [-1, 1]) for (const z of [-2, 2]) windowAt(b, s * (W / 2 + .1), 3.2, z, s * Math.PI / 2, 1.2, 1.4, C.redD);
      // ladder
      for (const k of [-.35, .35]) b.beam([5.2 + k, 0, f + .9], [5.2 + k, RH + .8, f + .5], .06, C.woodL); for (let i = 0; i < 12; i++) b.beam([4.85, .5 + i * .6, f + .87 - i * .033], [5.55, .5 + i * .6, f + .87 - i * .033], .045, C.woodL);
      // roof: dark eaves, snow, icicles, string lights
      b.box(0, RH - .55, 0, RW, .55, RD, C.trim).box(0, RH, 0, RW + .3, .12, RD + .3, C.snowB, { top: C.snow }).box(0, RH + .12, 0, RW + .2, .16, RD + .2, C.snow, { tx: .985, tz: .985 });
      const q = rnd(hi + 9);
      for (let i = 0; i < 26; i++) { const l = .3 + q() * .6; b.cyl(-RW / 2 + .3 + i * (RW - .6) / 25, RH - .5 - l, RD / 2 + .08, .004, .07, l, 5, 0xcfe4ff); }
      strip(b, [-RW / 2 + .4, RD / 2 + .16], [RW / 2 - .4, RD / 2 + .16], RH - .2, 13, 0);
      strip(b, [-RW / 2 - .1, -RD / 2 + .4], [-RW / 2 - .1, RD / 2 - .4], RH - .2, 9, Math.PI / 2); strip(b, [RW / 2 + .1, -RD / 2 + .4], [RW / 2 + .1, RD / 2 - .4], RH - .2, 9, Math.PI / 2);
      for (const [x, z, r] of [[-5.6, -4.6, .9], [5.7, 4.6, .8], [-5.9, 4.4, .6], [0, -5, .8]]) b.ball(x, RH + .05, z, r, C.snow, { n: 9, m: 5, sy: .45 });
      for (const [x, z, r] of [[-6.5, 5.6, 1.4], [6.6, 4, 1.7], [-6.8, -2, 1.5]]) b.ball(x, -.2, z, r, C.snow, { n: 9, m: 5, sy: .5 });
    }));
    M.chimney = B(b => {
      const q = rnd(77), H = 2.5, bc = [C.brick, C.brickD, 0xb04a3c, 0x8c332c];
      b.box(0, 0, 0, 1.5, H, 1.5, C.brickD);
      for (let r = 0; r < 8; r++) for (let f = 0; f < 4; f++) for (let i = 0; i < 3; i++) b.at(0, .12 + r * .29, 0, f * Math.PI / 2, 0, 0, 1, k => k.box(-.52 + i * .52 + (r % 2 ? .06 : -.06), 0, .75, .46, .24, .07, bc[q() * 4 | 0]));
      b.box(0, H, 0, 1.95, .28, 1.95, C.stone); for (const [x, z, w, d] of [[0, .8, 1.95, .36], [0, -.8, 1.95, .36], [.8, 0, .36, 1.95], [-.8, 0, .36, 1.95]]) b.box(x, H + .26, z, w, .26, d, C.stoneD, { top: C.snow });
      b.box(0, H + .3, 0, 1.24, .02, 1.24, 0x0c0a10);
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.ball(Math.cos(a) * .42, 1.45 + Math.sin(a) * .42, .84, .16, i % 2 ? C.green : 0x2b7a52, { n: 6, m: 4 }); if (i % 3 == 0) b.ball(Math.cos(a) * .42, 1.45 + Math.sin(a) * .42, .98, .06, C.red, { n: 5, m: 4 }); }
      for (const s of [-1, 1]) b.at(s * .16, .98, .95, 0, 0, s * .35, 1, k => k.box(0, 0, 0, .3, .2, .1, C.red)).at(s * .1, .68, .95, 0, 0, s * -.25, 1, k => k.box(0, 0, 0, .1, .34, .06, C.redD));
      b.box(0, -.02, 0, 1.95, .2, 1.95, C.snow, { tx: .85, tz: .85 });
    });
    M.ring = B(b => { const n = 40, r = 2.7; for (let i = 0; i < n; i++) { const a = i / n * 6.283, c = (i + 1) / n * 6.283; b.beam([Math.cos(a) * r, 0, Math.sin(a) * r * 1.1], [Math.cos(c) * r, 0, Math.sin(c) * r * 1.1], .1, 0xffc81e, { e: 1, n: 4 }); } });

    /* ---- living rooms: 4 looks. w is half width, layout flips side to side ---- */
    M.rooms = [[0x1c5a45, 0x8c1f22, 0xc06a34, 1], [0x28406f, 0x6d3a24, 0xb87442, -1], [0x7a2536, 0x5a3322, 0xc27a3e, 1], [0x5d3d74, 0x2f5a4a, 0xb56a3a, -1]].map(([up, low, floor, s], ri) => {
      const W = 5.2, D = 4.2, H = 4, room = { s, W, D, solids: [], stocking: null };
      const solid = (x, z, w, d) => room.solids.push({ x: x * s, z, w: w / 2 + .35, d: d / 2 + .35 });
      room.fire = [-3 * s, -D + .5]; room.tree = [3.1 * s, -1.9]; room.out = [-3 * s, -D + 1.7];
      room.mesh = B(b => {
        const X = (x, y, z, w, h, d, c, o) => b.box(x * s, y, z, w, h, d, c, o), shade = (h, k) => { const v = hex(h); return [v[0] * k, v[1] * k, v[2] * k]; };
        for (let i = 0; i < 9; i++) { const z = -D + (i + .5) * (2 * D / 9); X(0, -.3, z, 2 * W, .3, 2 * D / 9 - .02, shade(floor, i % 2 ? .92 : 1.08)); for (let j = 0; j < 3; j++) X(-W + ((i * 2.3 + j * 3.9) % (2 * W)), .001, z, .04, .004, 2 * D / 9 - .02, shade(floor, .55)); }
        X(0, -.5, 0, 2 * W + .3, .3, 2 * D + .1, C.trim);
        const wall = (len, fn) => fn(q => {
          q.box(0, 0, 0, len, 1.5, .2, low); for (let i = 0; i < len / .6; i++) q.box(-len / 2 + .3 + i * .6, .3, .1, .5, 1.05, .06, shade(low, 1.25));
          q.box(0, 1.5, .06, len, .16, .24, 0xc9752c).box(0, 0, .06, len, .22, .22, 0xc9752c).box(0, 1.66, 0, len, H - 1.8, .2, up).box(0, H - .16, .05, len, .2, .3, 0xc9752c);
          for (let i = 0; i < len / .75; i++) for (let j = 0; j < 3; j++) q.at(-len / 2 + .4 + i * .75, 2.05 + j * .65 + (i % 2) * .3, .11, 0, 0, Math.PI / 4, 1, k => k.box(0, 0, 0, .13, .13, .02, shade(up, 1.7)));
          for (let i = 0; i <= len / .55; i++) { const x = -len / 2 + i * .55, y = H - .45 - Math.abs(Math.sin(i * .78)) * .32; q.ball(x, y, .2, .13, i % 2 ? C.green : 0x2b7a52, { n: 5, m: 4 }); q.box(x, y - .2, .27, .1, .1, .1, LIGHTS[i % 4], { e: 1 }).glow(x, y - .15, .3, .7, LIGHTS[i % 4], .4); }
        });
        wall(2 * W, f => b.at(0, 0, -D, 0, 0, 0, 1, f)); wall(2 * D, f => b.at(-W, 0, 0, Math.PI / 2, 0, 0, 1, f)); wall(2 * D, f => b.at(W, 0, 0, -Math.PI / 2, 0, 0, 1, f));
        // fireplace
        const fz = -D + .55, q = rnd(ri + 40);
        X(-3, 0, fz - .1, 2.6, 2.2, .9, C.brickD); X(-3, 0, fz + .15, 1.5, 1.7, .72, 0x120c10);
        for (let r = 0; r < 7; r++) for (let i = 0; i < 6; i++) { const x = -4.08 + i * .43 + (r % 2 ? .08 : -.05); if (r < 6 && x > -3.85 && x < -2.2) continue; X(x, .04 + r * .3, fz + .36, .39, .26, .1, [C.brick, 0xb04a3c, 0x8c332c][q() * 3 | 0]); }
        X(-3, 2.15, fz + .05, 3, .2, 1.2, C.woodL); X(-3, 2.35, fz - .15, 1.8, H - 2.4, .7, C.brick); X(-3, 0, fz + .9, 2.7, .1, .9, C.stoneD); X(-3, 2.62, fz + .25, .8, .9, .08, C.gold); X(-3, 2.7, fz + .28, .64, .74, .08, 0x3a6ea8); b.at(-3 * s, 2.7, fz + .33, 0, 0, 0, 1, k => k.gable(0, 0, 0, .5, .4, .05, C.snow));
        for (const k of [-1.2, 1.2]) { X(-3 + k, 2.35, fz + .35, .12, .35, .12, C.white); X(-3 + k, 2.7, fz + .35, .07, .13, .07, 0xffd060, { e: 1 }); b.glow((-3 + k) * s, 2.78, fz + .4, 1.5, 0xffa030, .45); }
        for (let i = 0; i < 3; i++) { X(-3.55 + i * .55, 1.72, fz + .68, .2, .4, .12, [C.red, C.green, 0x2f58b8][i]); X(-3.48 + i * .55, 1.6, fz + .68, .32, .16, .12, [C.red, C.green, 0x2f58b8][i]); X(-3.55 + i * .55, 2.06, fz + .68, .25, .12, .16, C.white); }
        // sofa
        const sofa = [0xb3202a, 0x2f7a5c, 0x3b5fa8, 0xb3661f][ri], sx = [-.1, .2, .1, .1][ri]; b.at(sx * s, 0, -D + 1, 0, 0, 0, 1, k => {
          k.box(0, .12, 0, 2.7, .4, 1, C.woodD).box(0, .5, .08, 2.4, .26, .9, sofa).box(0, .7, -.38, 2.5, .8, .3, sofa).box(0, 1.46, -.38, 2.6, .12, .36, C.goldD);
          for (const e of [-1, 1]) k.box(e * 1.3, .12, .02, .3, .85, 1.05, C.goldD).ball(e * .8, .98, -.1, .32, C.gold, { n: 8, m: 5, sz: .45 }); k.ball(0, .98, -.1, .33, shade(sofa, 1.6), { n: 8, m: 5, sz: .45 }).box(.42, .5, .54, .02, .26, .02, C.woodD).box(-.42, .5, .54, .02, .26, .02, C.woodD);
        }); solid(sx, -D + 1, 2.8, 1.1);
        // rug with pattern
        const rg = [[0x2f4f93, 0xc2461f, 0xf0b429], [0x7c1f2c, 0xe0c08a, 0x2c6a58], [0x215a4a, 0xd89a3a, 0x9c2230], [0x8b2a22, 0x4f8a86, 0xf3d9a0]][ri], cr = 0xf3dcbf;
        X(.2, .005, .6, 5.4, .03, 3.1, rg[0]); X(.2, .03, .6, 4.7, .012, 2.4, rg[2]); X(.2, .035, .6, 4.5, .016, 2.2, rg[1]);
        for (let i = 0; i < 7; i++) { const w = 2.6 - Math.abs(i - 3) * .75; X(.2, .04, .6 + (i - 3) * .24, w, .02, .24, rg[0]); if (Math.abs(i - 3) < 3) X(.2, .05, .6 + (i - 3) * .24, w - .6, .02, .24, rg[2]); }
        X(.2, .07, .6, .5, .01, .2, cr); X(.2, .07, .6, .2, .01, .45, cr);
        for (let i = 0; i < 13; i++) { for (const e of [-1, 1]) b.at((-2.2 + i * .4) * s, .035, .6 + e * 1.37, Math.PI / 4, 0, 0, 1, k => k.box(0, 0, 0, .13, .01, .13, cr)); }
        for (let i = 0; i < 18; i++) for (const e of [-1, 1]) X(.2 + e * 2.8, .004, -.87 + i * .172, .2, .015, .06, cr);
        // table with milk and cookies, lamp, armchair or bookcase
        const tx = [2.6, 2.9, -2.9, -1.2][ri], tz = [1.9, 1.6, 1.9, 2.4][ri];
        b.cyl(tx * s, 0, tz, .3, .1, .5, 8, C.woodD).cyl(tx * s, .5, tz, .72, .72, .1, 14, C.woodL).cyl((tx - .2) * s, .6, tz, .28, .3, .03, 10, C.white).cyl((tx + .3) * s, .6, tz - .1, .08, .1, .24, 8, 0xffffff);
        for (const [x, z] of [[-.3, 0], [-.12, .1], [-.18, -.1]]) b.cyl((tx + x) * s, .63, tz + z, .09, .08, .05, 7, 0xa8642a); solid(tx, tz, 1.2, 1.2);
        if (ri % 2 == 0) { b.at((ri ? 2.9 : -3.7) * s, 0, 1.7, (ri ? -1.9 : 1.9) * s, 0, 0, 1, k => k.box(0, .1, 0, 1.3, .45, 1.1, 0x6c2c5c).box(0, .5, -.42, 1.3, .95, .3, 0x7c366b).box(-.6, .5, .05, .24, .35, 1, 0x7c366b).box(.6, .5, .05, .24, .35, 1, 0x7c366b).box(0, .55, .08, .9, .15, .8, 0xe9cf9f)); solid(ri ? 2.9 : -3.7, 1.7, 1.4, 1.4); }
        else { b.at((-W + .4) * s, 0, 1, s * Math.PI / 2, 0, 0, 1, k => { k.box(0, 0, 0, 2.2, 2.7, .5, C.woodD); for (let r = 0; r < 4; r++) { k.box(0, .15 + r * .65, .1, 2, .5, .4, 0x2a1712); for (let i = 0; i < 11; i++) k.box(-.9 + i * .18, .15 + r * .65, .16, .14, .3 + q() * .16, .36, [0xb3262c, 0x2c6a58, 0x345ca3, 0xd99a2b, 0x7b3f8c][q() * 5 | 0]); } }); solid(-W + .4, 1, .6, 2.2); }
        X(W - .5, 0, 2.6, .4, .1, .4, C.black); X(W - .5, .1, 2.6, .07, 1.9, .07, C.goldD); b.cyl((W - .5) * s, 1.9, 2.6, .42, .24, .5, 9, 0xffdf9e, { e: .8, open: 1 }).glow((W - .5) * s, 2.1, 2.6, 4, 0xffa030, .35);
        // window with the night outside
        X(.6, 2.0, -D + .1, 1.5, 1.35, .1, 0x2b4fa8, { e: .7 }); X(.6, 2.0, -D + .16, 1.5, .28, .06, C.snow, { e: .5 }); X(.6, 2, -D + .17, .07, 1.35, .08, C.white); X(.6, 2.62, -D + .17, 1.5, .07, .08, C.white); for (const e of [-1, 1]) X(.6 + e * .95, 1.8, -D + .22, .5, 1.75, .16, sofa);
      });
      room.treeMesh = B(b => {
        const h = 4.1, r = 1.35, n = 12;
        b.cyl(0, .05, 0, .75, .7, .12, 12, C.red).cyl(0, 0, 0, .95, .9, .08, 12, C.white).cyl(0, 0, 0, .16, .13, .8, 7, C.woodD);
        for (let t = 0; t < 4; t++) {
          const y0 = .55 + t * .75, R0 = r * (1 - t * .21), y1 = y0 + 1.35 - t * .08, P = i => { const a = (i % n) / n * 6.283 + t * .3; return [Math.cos(a) * R0 * (i % 2 ? 1.02 : .84), y0 + (i % 2 ? -.1 : .08), Math.sin(a) * R0 * (i % 2 ? 1.02 : .84)]; };
          for (let i = 0; i < n; i++) { b.tri(P(i + 1), P(i), [0, y1, 0], i % 2 ? 0x24694a : 0x1d5a3e).tri(P(i), P(i + 1), [0, y0 + .15, 0], C.greenD); const a = P(i), c = P(i + 1); b.beam([a[0] * 1.02, a[1] + .1, a[2] * 1.02], [c[0] * 1.02, c[1] + .1, c[2] * 1.02], .025, C.gold, { n: 4 });
            const col = [0xe0303a, 0xf4b62c, 0x3b7be0, 0xffffff][(i + t) % 4]; if (i % 2) b.ball(a[0], a[1] - .06, a[2], .095, col, { n: 7, m: 5 });
            const k = .62, L = LIGHTS[(i * 3 + t) % 4]; b.box(a[0] * k * 1.06, a[1] * k + y1 * (1 - k), a[2] * k * 1.06, .075, .075, .075, L, { e: 1 }).glow(a[0] * k * 1.1, a[1] * k + y1 * (1 - k), a[2] * k * 1.1, .8, L, .5); }
        }
        for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + Math.PI / 2; b.tri([Math.cos(a) * .34, h + .12 + Math.sin(a) * .34, 0], [Math.cos(a - .63) * .14, h + .12 + Math.sin(a - .63) * .14, 0], [0, h + .12, .1], 0xffd83a, 1).tri([Math.cos(a) * .34, h + .12 + Math.sin(a) * .34, 0], [Math.cos(a + .63) * .14, h + .12 + Math.sin(a + .63) * .14, 0], [0, h + .12, .1], 0xffc21e, 1); }
        b.glow(0, h + .1, .1, 2.6, 0xffc850, .6);
      });
      room.solids.push({ x: room.tree[0], z: room.tree[1], w: 1.1, d: 1.0 });
      room.stocking = [[-1.4 * s, 3], [3.8 * s, 2.9], [.6 * s, 3.1], [2.2 * s, 2.7]][ri];
      return room;
    });

    /* ---- far away ---- */
    M.mountains = B(b => {
      const q = rnd(21);
      for (let i = 0; i < 26; i++) {
        const x = -190 + i * 15.5 + q() * 6, back = i % 2, z = back ? -235 : -200, h = (back ? 50 : 34) + q() * 15, r = 26 + q() * 10, n = 7, off = q() * 6, k = .36 + q() * .08;
        for (let j = 0; j < n; j++) {
          const a = j / n * 6.283 + off, c = (j + 1) / n * 6.283 + off, sh = .82 + .3 * (Math.cos(a + 1) * .5 + .5), base = back ? [.028, .05, .22] : [.035, .075, .33], cap = back ? [.13, .24, .62] : [.22, .38, .86];
          const A = [x + Math.cos(a) * r, -12, z + Math.sin(a) * r], D = [x + Math.cos(c) * r, -12, z + Math.sin(c) * r], T = [x, h, z], m = (p, v) => [p[0] + (T[0] - p[0]) * v, p[1] + (T[1] - p[1]) * v, p[2] + (T[2] - p[2]) * v], ka = 1 - k + (j % 2) * .07, kc = 1 - k + ((j + 1) % n % 2) * .07;
          b.quad(D, A, m(A, ka), m(D, kc), base.map(v => v * sh), 1).tri(m(D, kc), m(A, ka), T, cap.map(v => v * sh), 1);
        }
      }
    });
    M.ground = B(b => { for (let i = -10; i < 10; i++) for (let j = -14; j < 6; j++) b.quad([i * 16, 0, j * 16 + 16], [i * 16 + 16, 0, j * 16 + 16], [i * 16 + 16, 0, j * 16], [i * 16, 0, j * 16], 0xdfeaff); });
    return M;
  }
};
