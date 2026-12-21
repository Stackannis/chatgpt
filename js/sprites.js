/* Ennemis, objets, effets et gardien. */
'use strict';
const C = {
  blue: ramp('#1c1450 #2b2a8c #3a55c8 #4e8cf0 #8cccff #e8fcff'),
  gold: ramp('#5a2418 #a04a18 #dc8a1c #fcc434 #fff08a #ffffff'),
  black: ramp('#12081c #281a34 #42304c #6c5a74'),
  wing: ramp('#5a86b0 #8cc0dc #bce8f4 #f0ffff'),
  pink: ramp('#4a1048 #8c2078 #d83c94 #ff78b0 #ffc0dc #ffffff'),
  crab: ramp('#2c1040 #56205c #8c3470 #c4586c #f09078'),
  leaf: ramp('#0c3030 #14543a #218a3e #54bc3c #a8e448 #ecff9c'),
  red: ramp('#4a0c24 #8c142c #d02c34 #f45c48 #ffa078 #ffe8d0'),
  wood: ramp('#3a1a24 #6a3424 #9c582c #cc8840 #f0bc6c #ffe8a8'),
  stone: ramp('#2c2440 #4c4260 #746a80 #a49a9c #d0c8b4 #f6f0d4'),
  sand: ramp('#40203c #74404c #ac6c54 #d8a064 #f4cc84 #fff0b8'),
  cyan: ramp('#103058 #1868a0 #28a8d8 #60e0f4 #b8fcff #ffffff'),
  moon: ramp('#30207c #5a4cc8 #8c8cf4 #c0ccff #f0f4ff #ffffff'),
  bone: ramp('#583848 #a07c7c #d8bca0 #fcecc8 #ffffff'),
  fish: ramp('#3c0c40 #7c1c50 #c83850 #f87850 #ffb868'),
};
const W0 = hex('#ffffff'), K0 = hex('#1a0c20'), done = s => s.outline(INK);
const eyePx = (s, x, y, look = 1) => s.stamp(x, y, look > 0 ? ['.ww.', 'wwkk', 'wwkk', '.wk.'] : ['.ww.', 'kkww', 'kkww', '.kw.'], { w: W0, k: K0 });

function makeEnemies() {
  const sn = Math.sin, cs = Math.cos, E = {};
  // Scarabée — regarde à droite
  E.beetle = new Sheet(44, 38, 22, 34).add('walk', 8, (s, t) => {
    const a = t * TAU, b = Math.abs(sn(a)) * 1.2;
    for (const [x, o] of [[-6, 2], [1, 0], [7, 3.6]]) { const f = sn(a + o); s.limb(x, -6, 1.6, x + f * 3, -1 - Math.max(0, cs(a + o)) * 2.4, 1.5, C.black); s.ball(x + f * 3 + 1, -1 - Math.max(0, cs(a + o)) * 2.4, 2.4, 1.5, C.black, { bias: .1 }); }
    s.ball(10, -9.5 - b * .5, 6, 5.6, C.gold); // tête
    s.limb(12, -14 - b, 1, 15, -20 - b, .9, C.black); s.ball(15.5, -20.5 - b, 1.8, 1.8, C.red);
    s.limb(9, -14 - b, 1, 10, -20 - b, .9, C.black); s.ball(10, -21 - b, 1.8, 1.8, C.red);
    const H = s.ball(-2, -10 - b, 12, 9.6, C.blue, { bias: -.13 }); s.ball(-3, -3.4 - b, 12, 2.4, C.blue, { clip: H, bias: -.4 });
    s.ball(-6, -14 - b, 2.8, 2.2, C.cyan, { clip: H, bias: .1 }); s.ball(2, -16 - b, 2, 1.4, C.cyan, { clip: H, bias: .1 }); s.ball(-1, -9 - b, 2.6, 2.4, C.cyan, { clip: H }); s.ball(-10, -8 - b, 2, 2.4, C.cyan, { clip: H, bias: -.1 }); s.ball(6, -11 - b, 1.7, 2.2, C.cyan, { clip: H });
    s.set(-5, -18 - b, W0); s.set(-4, -18 - b, W0); s.set(-6, -17 - b, W0);
    const y = Math.round(-14 - b * .5); s.stamp(9, y, ['www.', 'wwkk', 'wwkk', 'wwkk', '.ww.'], { w: W0, k: K0 }); s.stamp(8, y - 1, ['kkk..', '...kk'], { k: K0 }); s.stamp(11, y + 7, ['kkkk', '.ww.'], { k: K0, w: W0 }); done(s);
  });
  E.hornet = new Sheet(48, 44, 24, 24).add('fly', 6, (s, t, i) => {
    const a = t * TAU, up = i & 1;
    const wing = (x, r, b) => s.ball(x, up ? -12 : -5, 4, up ? 8.5 : 6, C.wing, { rot: up ? r : r * 3.4, bias: b, dith: .8 });
    wing(1, -.3, -.15);
    s.limb(-6, 5, 1.2, -9, 10 + sn(a), .8, C.black); s.limb(-1, 6, 1.2, -3, 11 + sn(a + 1), .8, C.black);
    s.poly([-15, 6, -20, 13, -11, 9], C.black, { bevel: 2, bias: .2 });
    const B = s.ball(-9, 2, 9, 6.6, C.gold, { rot: -.45 }); for (const k of [-13.5, -8.4, -3.4]) s.ball(k, 3 - (k + 9) * .45, 1.5, 7.5, C.black, { clip: B, rot: -.45, bias: .05 });
    s.ball(0, -1, 5.4, 5, C.black, { bias: .1 }); s.ball(0, -4, 4.6, 2, C.bone, { noline: 1 });
    s.ball(8, -2, 6.6, 6, C.gold); s.limb(8, -7, .9, 13, -13 + sn(a), .8, C.black); s.limb(6, -7, .9, 8, -14 + sn(a), .8, C.black);
    s.ball(9, -2.4, 3.2, 3.6, C.red, { rot: .2 }); s.set(10, -5, W0); s.set(9, -4, W0); s.set(10, -4, W0); s.stamp(5, -8, ['kkk...', '...kkk'], { k: K0 }); s.stamp(12, 2, ['kk', '.k'], { k: K0 });
    wing(-4, -.7, .1); done(s);
  });
  E.crab = new Sheet(52, 44, 26, 40).add('walk', 8, (s, t) => {
    const a = t * TAU, b = Math.abs(sn(a)) * 1;
    const cr = (x, y, w, h, r, pal) => { const c = cs(r), d = sn(r), p = [[-w, 2], [-w, -h * .65], [0, -h], [w, -h * .6], [w, 2]].flatMap(([u, v]) => [x + u * c - v * d, y - b + u * d + v * c]); s.poly(p, pal, { bevel: w }); s.limb(x - w * .3, y - b, .3, x - w * .3 + h * .6 * d, y - b - h * .7 * c, .3, [W0, W0, W0], { noline: 1 }); };
    for (const x of [-11, -5, 5, 11]) { const f = sn(a + x); s.limb(x * .7, -7, 1.8, x * 1.15 + f, -4, 1.6, C.crab, { bias: -.2 }); s.limb(x * 1.15 + f, -4, 1.5, x * 1.3 + f * 1.6, -.8 - Math.max(0, cs(a + x)) * 1.6, 1, C.crab); }
    cr(-9, -13, 2.6, 12, -.6, C.pink); cr(9, -13, 2.6, 11, .6, C.pink); cr(-4, -14, 3.3, 18, -.22, C.pink); cr(5, -14, 3, 15, .25, C.cyan); cr(0, -13, 2.6, 10, .02, C.pink);
    s.ball(0, -9.5 - b, 13, 6.8, C.crab); s.ball(0, -5.2 - b, 9.5, 3, C.bone, { bias: -.2, noline: 1 });
    for (const d of [-1, 1]) { const o = sn(a) * d; s.limb(d * 11, -7 - b, 2, d * 16, -9 - b + o, 2, C.crab); s.ball(d * 18, -11 - b + o, 4.6, 4.2, C.crab, { bias: .08 }); s.poly([d * 16, -16 - b + o, d * 20, -17 - b + o, d * 19, -11 - b + o], C.black, { flat: .1, noline: 1 }); }
    const y = Math.round(-14 - b); s.stamp(-1, y, ['.ww..ww.', 'wwkkwwkk', 'wwkkwwkk', '.wk..wk.'], { w: W0, k: K0 }); s.stamp(1, y + 7, ['kkkkk', '.w.w.'], { k: K0, w: W0 }); done(s);
  });
  const plant = (s, op, a, sq = 0) => {
    for (const [x, r] of [[-9, -.5], [9, .5], [-5, -1.2], [5, 1.2]]) s.ball(x, -3, 7.5, 2.8, C.leaf, { rot: r * .9, bias: -.05 });
    let x = 0, y = -4; for (let i = 0; i < 6; i++) { const nx = sn(a + i * .8) * 1.6 + i * .3, ny = -4 - (i + 1) * (3.4 - sq); s.limb(x, y, 2.3, nx, ny, 2.2, C.leaf, { noline: i > 0, bias: -.05 }); x = nx; y = ny; }
    y -= 5; for (let i = 0; i < 7; i++) { const r = -2.7 + i * .5 + sn(a) * .05; s.ball(x - 3 + cs(r - .3) * 9, y + sn(r - .3) * 8.4, 4.4, 3, C.pink, { rot: r - .3 }); }
    s.ball(x + 1, y, 9, 8.4, C.leaf); s.ball(x - 3, y - 4, 2, 1.5, C.gold, { bias: .1, noline: 1 }); s.ball(x - 5, y + 1, 1.6, 1.6, C.gold, { noline: 1 });
    s.ball(x + 8.5, y + .5, 3.2 + op * 1.2, 4.6 + op * 1.4, C.pink); s.ball(x + 9.4, y + .5, 1.5 + op * 1.4, 2.8 + op * 1.4, C.black, { noline: 1, flat: 0 });
    s.stamp(Math.round(x), Math.round(y) - 6, ['kk...', 'wwkk.', 'wkkk.', 'wkk..'], { k: K0, w: W0 }); done(s);
  };
  E.plant = new Sheet(52, 52, 24, 48).add('idle', 8, (s, t) => plant(s, 0, t * TAU)).add('fire', 4, (s, t, i) => plant(s, [0, .4, 1, .5][i], 0, [.5, .9, -.3, 0][i]));
  E.fish = new Sheet(36, 48, 18, 25).add('jump', 4, (s, t) => { // nez vers le haut
    const w = sn(t * TAU) * 2.4;
    s.poly([0, 9, -7 + w, 19, w, 15, 7 + w, 19], C.gold, { bevel: 3 }); s.poly([-7, -2, -14, 6 + w, -6, 7], C.gold, { bevel: 3 }); s.poly([7, -2, 13, 6 - w, 6, 7], C.gold, { bevel: 3, bias: -.1 });
    const B = s.ball(0, -1, 8, 12.4, C.fish); s.ball(4, 2, 4, 10, C.bone, { clip: B, bias: -.1 }); s.ball(0, -11, 5, 3.4, C.black, { clip: B, flat: .1 });
    s.stamp(-4, -13, ['w..w..w.w', 'w.w..w..w'], { w: W0 }); s.stamp(-6, -8, ['kkk..', 'wwwk.', 'wwkk.', 'wwkk.', '.ww..'], { w: W0, k: K0 }); done(s);
  });
  for (const k in E) E[k].bake(); return E;
}

function makeItems() {
  const I = {}, sn = Math.sin, cs = Math.cos;
  const facet = (s, w, h, pal, cy, glint) => { // gemme taillée tournante
    const lx = [-1, -.45, .45, 1].map(k => k * w), t = -h, m = -h * .35, b = h;
    const f = (p, l) => s.poly(p.map((v, i) => i & 1 ? v + cy : v), pal, { flat: l, noline: 1 });
    f([lx[0], m, lx[1], t, lx[1], m], .75); f([lx[1], t, lx[2], t, lx[2], m, lx[1], m], .95); f([lx[2], t, lx[3], m, lx[2], m], .55);
    f([lx[0], m, lx[1], m, 0, b], .62); f([lx[1], m, lx[2], m, 0, b], .42); f([lx[2], m, lx[3], m, 0, b], .2);
    if (glint) { s.set(lx[1], cy + m - 1, W0); s.set(lx[1] + 1, cy + m - 1, W0); s.set(lx[1], cy + m - 2, W0); }
  };
  I.gem = new Sheet(16, 18, 8, 9).add('spin', 8, (s, t) => { facet(s, 5.6 * Math.max(.22, Math.abs(cs(t * Math.PI))), 6.4, C.gold, 0, t < .25 || t > .8); s.outline(hex('#5a1c1c')); });
  I.moon = new Sheet(32, 32, 16, 16).add('spin', 12, (s, t) => { const k = Math.max(.2, Math.abs(cs(t * Math.PI))); s.ball(0, 0, 11 * k, 11, C.moon); const H = s.ball(0, 0, 8.6 * k, 8.8, C.moon, { bias: -.25 }); s.ball(2.6 * k, -1, 6 * k, 6.6, C.gold, { clip: H }); s.ball(5 * k, -2.4, 5 * k, 5.6, C.moon, { clip: H, bias: -.4 }); s.set(-6 * k, -6, W0); s.set(-6 * k + 1, -7, W0); done(s); });
  I.heart = new Sheet(20, 20, 10, 10).add('beat', 6, (s, t) => { const k = 1 + Math.max(0, sn(t * TAU)) * .12, p = []; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; p.push(.43 * k * 16 * sn(a) ** 3, -.45 * k * (13 * cs(a) - 5 * cs(2 * a) - 2 * cs(3 * a) - cs(4 * a)) - .5); } s.poly(p, C.red, { bevel: 5 }); s.set(-4, -4, W0); s.set(-3, -5, W0); s.set(-4, -5, W0); done(s); });
  I.shroom = new Sheet(52, 44, 26, 40).add('b', 5, (s, t, i) => { const q = [0, 9, -5, 3, -1][i], h = 20 - q; s.limb(0, 0, 5.6, 0, -h + 6, 5, C.bone); s.ball(0, -h + 5, 16 + q * .4, 3.4, C.bone, { bias: -.3 }); const H = s.ball(0, -h, 19 + q * .5, 10 - q * .5, C.red); s.ball(0, -h + 9, 20, 3.5, C.red, { clip: H, bias: -.5 }); for (const [x, y, r] of [[-9, -3, 4], [3, -5, 4.4], [12, 0, 3], [-2, 3, 2.6], [-15, 3, 2]]) s.ball(x, y - h, r, r * .74, C.bone, { clip: H, bias: .12 }); s.stamp(-4, -7, ['kk..kk', 'kk..kk', '......', '.kkkk.'], { k: K0 }); done(s); });
  I.crate = new Sheet(18, 18, 1, 1).add('s', 1, s => { s.poly([0, 0, 16, 0, 16, 16, 0, 16], C.wood, { bevel: 2, bias: .05 }); s.poly([3, 3, 13, 3, 13, 13, 3, 13], C.wood, { bevel: 1.2, bias: -.32 }); s.limb(3.5, 12.5, 1.5, 12.5, 3.5, 1.5, C.wood, { bias: .08 }); for (const [x, y] of [[1, 1], [14, 1], [1, 14], [14, 14]]) { s.set(x, y, C.gold[4]); s.set(x, y + 1, C.gold[1]); } });
  I.crack = new Sheet(16, 16, 0, 0).add('s', 1, s => { s.poly([0, 0, 16, 0, 16, 16, 0, 16], C.stone, { bevel: 2.4 }); const k = C.stone[0]; for (const [x, y] of [[8, 0], [7, 1], [7, 2], [8, 3], [9, 4], [8, 5], [7, 6], [5, 7], [4, 8], [3, 9], [9, 6], [10, 7], [11, 8], [11, 9], [12, 10], [14, 11], [10, 10], [9, 11], [9, 12], [8, 13], [8, 14], [2, 10], [1, 11]]) { s.set(x, y, k); s.set(x + 1, y, C.stone[5]); } });
  const post = (s, lit, t) => {
    s.poly([-10, 0, -8, -5, 8, -5, 10, 0], C.stone, { bevel: 3 }); s.limb(0, -5, 3.4, 0, -28, 2.8, C.stone); for (const y of [-11, -20]) s.ball(0, y, 4.6, 1.7, C.gold);
    s.poly([-9, -30, 9, -30, 6, -26, -6, -26], C.stone, { bevel: 2 }); s.poly([-7, -46, 7, -46, 8, -30, -8, -30], lit ? C.gold : C.black, { flat: lit ? .55 : .3 }); s.poly([-10, -46, 0, -55, 10, -46], C.teal || P.teal, { bevel: 4 }); s.ball(0, -55, 2, 2, C.gold);
    if (lit) { const f = sn(t * TAU); s.ball(f * .7, -36, 4.6, 5.4, C.gold, { bias: .25 }); s.ball(f, -38 - Math.abs(f) * 2, 2.6, 4, C.gold, { bias: .6, noline: 1 }); }
    s.limb(-7, -45, .6, -7, -31, .6, C.stone); s.limb(7, -45, .6, 7, -31, .6, C.stone); done(s);
  };
  I.lamp = new Sheet(28, 62, 14, 59).add('off', 1, s => post(s, 0, 0)).add('on', 6, (s, t) => post(s, 1, t));
  // plateformes
  I.plat = new Sheet(66, 30, 33, 6)
    .add('wood', 1, s => { s.limb(-20, 5, 3, -20, 12, 2, C.wood, { bias: -.2 }); s.limb(20, 5, 3, 20, 12, 2, C.wood, { bias: -.2 }); s.limb(-26, 3.6, 5, 26, 3.6, 5, C.wood); s.ball(26, 3.6, 4, 4.6, C.wood, { bias: .3 }); s.ball(26, 3.6, 2, 2.4, C.wood, { bias: -.1 }); for (let i = -28; i < 22; i++) { const k = hash2(i, 5); if (k < .5) s.set(i, 1 + k * 10, C.wood[1]); if (k > .4) for (let j = 0; j < 1 + k * 3; j++) s.set(i, -2 + j, C.leaf[4 - Math.min(3, j)]); } for (const x of [-12, 9]) { s.limb(x, -1, 1.5, x, 9, 1.5, C.gold, { bias: -.1 }); } done(s); })
    .add('stone', 1, s => { s.poly([-24, 7, 24, 7, 12, 18, 3, 22, -13, 17], C.sand, { bevel: 7, bias: -.18 }); s.poly([-30, -2, 30, -2, 28, 8, -28, 8], C.sand, { bevel: 3 }); for (const x of [-18, 0, 18]) { s.poly([x - 4, 3, x, -.5, x + 4, 3, x, 6.5], C.gold, { bevel: 2 }); } done(s); })
    .add('gem', 1, s => { s.poly([-22, 6, 22, 6, 9, 17, 0, 22, -11, 16], C.pink, { bevel: 7, bias: -.12 }); s.poly([-30, -2, 30, -2, 27, 7, -27, 7], C.moon, { bevel: 3, bias: -.12 }); s.limb(-25, 0, .3, 24, 0, .3, [W0, W0, W0], { noline: 1 }); done(s); });
  // fleur-canon, 16 orientations (0 = droite, sens horaire)
  I.cannon = new Sheet(60, 60, 30, 30).add('a', 16, (s, t) => {
    const a = t * TAU, c = cs(a), d = sn(a), R = (u, v) => [u * c - v * d, u * d + v * c], bl = (u, v, r1, r2, pal, o = {}) => { const [x, y] = R(u, v); return s.ball(x, y, r1, r2, pal, { rot: a, ...o }); };
    for (const v of [-13, 13, -7, 7]) bl(12, v, 9, 4.4, C.pink, { rot: a + v * .05, bias: -.1 });
    const H = bl(-3, 0, 16, 13.5, C.leaf); for (const v of [-8, 0, 8]) bl(-3, v, 15, 1, C.leaf, { clip: H, bias: .3 }); bl(-14, 0, 5, 7, C.gold);
    bl(11, 0, 5.4, 12.5, C.gold); bl(12.6, 0, 3.4, 9.6, C.black, { flat: 0 }); bl(0, 0, 3.6, 3.6, C.gold); done(s);
  });
  I.spike = new Sheet(18, 18, 1, 17).add('s', 1, s => { for (const x of [4, 12]) s.poly([x - 4, 0, x, -15, x + 4, 0], C.stone, { bevel: 4, bias: .1 }); s.outline(INK); });
  I.sign = new Sheet(36, 38, 18, 36).add('s', 1, s => { s.limb(0, 0, 2.4, 0, -14, 2.2, C.wood); s.poly([-14, -30, 7, -30, 15, -21, 7, -12, -14, -12], C.wood, { bevel: 3 }); s.poly([-8, -23, 1, -23, 1, -26, 8, -21, 1, -16, 1, -19, -8, -19], C.bone, { bevel: 1, bias: .3 }); done(s); });
  I.seed = new Sheet(16, 16, 8, 8).add('s', 4, (s, t) => { const a = t * TAU; s.ball(0, 0, 5, 4, C.pink, { rot: a }); s.ball(cs(a) * 2, sn(a) * 2, 1.5, 1.5, C.bone, { noline: 1 }); done(s); });
  // effets
  I.puff = new Sheet(28, 28, 14, 14).add('s', 7, (s, t, i) => { for (let k = 0; k < 6; k++) { const a = k * 1.05 + 1, r = 3 + t * 8, z = [4.4, 5, 4.6, 3.8, 2.8, 1.8, 1][i]; s.ball(cs(a) * r, sn(a) * r * .8, z, z, C.bone, { noline: i > 2, bias: .12 }); } });
  I.boom = new Sheet(60, 60, 30, 30).add('s', 9, (s, t, i) => { const R = 6 + t * 18; if (i < 2) s.ball(0, 0, 16 + i * 5, 16 + i * 5, C.bone, { flat: 1 }); else for (let k = 0; k < 13; k++) { const a = k * 2.4, r = R * (k < 6 ? 1 : .5), z = (9 - i * .85) * (.7 + hash2(k, 1) * .5); if (z > .6) s.ball(cs(a) * r, sn(a) * r, z, z, i > 5 ? C.stone : i > 3 ? C.red : C.gold, { noline: i > 5, bias: .12 }); } });
  I.star = new Sheet(16, 16, 8, 8).add('s', 6, (s, t, i) => { const r = [1, 3, 6, 5, 3, 1][i], c = [W0, W0, C.gold[4], C.gold[4], C.gold[3], C.gold[2]][i]; for (let k = -r; k <= r; k++) { s.set(k, 0, c); s.set(0, k, c); } if (r > 2) for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) s.set(x, y, c); });
  I.drop = new Sheet(8, 8, 4, 4).add('s', 1, s => { s.ball(0, 0, 2, 2.4, C.cyan); });
  I.leafp = new Sheet(12, 12, 6, 6).add('g', 6, (s, t) => { const a = t * TAU; s.ball(0, 0, 4, 1 + Math.abs(cs(a)) * 1.6, C.leaf, { rot: a * .5, bias: .1 }); }).add('o', 6, (s, t) => { const a = t * TAU; s.ball(0, 0, 4, 1 + Math.abs(cs(a)) * 1.6, C.gold, { rot: a * .5 }); });
  I.wave = new Sheet(28, 30, 14, 28).add('s', 4, (s, t, i) => { for (const [x, h] of [[-7, 9], [0, 19], [6, 13]]) { const k = h + sn(t * TAU + x) * 3; s.poly([x - 5, 0, x - 1, -k, x + 5, 0], C.gold, { bevel: 4, bias: .1 }); } s.outline(hex('#7a2018')); });
  I.rock = new Sheet(24, 24, 12, 12).add('s', 4, (s, t) => { const a = t * TAU, p = []; for (let i = 0; i < 7; i++) p.push(cs(a + i * .9) * (8 + (i * 5 % 3)), sn(a + i * .9) * (8 + (i * 5 % 3))); s.poly(p, C.sand, { bevel: 5 }); done(s); });
  for (const k in I) I[k].bake(k === 'crate' || k === 'cannon'); return I;
}

/* Le Gardien : masque de pierre et mains flottantes */
function makeBoss() {
  const B = {};
  const head = (s, mood, dmg) => {
    // couronne de plumes sculptées
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .33, r = 47 - Math.abs(i - 4) * 1.6; s.limb(Math.cos(a) * 28, -8 + Math.sin(a) * 26, 6.4, Math.cos(a) * r, -8 + Math.sin(a) * r * .95, 5, i & 1 ? P.teal : C.red, { bias: -.02 }); s.ball(Math.cos(a) * (r - 1), -8 + Math.sin(a) * (r - 1) * .95, 2.6, 2.6, C.gold, { noline: 1 }); }
    s.poly([-38, -14, -30, -32, 30, -32, 38, -14, 36, 18, 22, 40, -22, 40, -36, 18], C.sand, { bevel: 11, dith: .7 });
    for (const d of [-1, 1]) { s.poly([d * 37, -10, d * 47, -6, d * 47, 12, d * 37, 16], C.stone, { bevel: 4 }); s.ball(d * 44, 17, 5, 5, C.gold); s.ball(d * 44, 17, 2, 2, C.red, { noline: 1 }); }
    s.poly([-34, -31, 34, -31, 30, -20, -30, -20], C.gold, { bevel: 4 }); s.ball(0, -25, 7.4, 7.4, C.gold); s.ball(0, -25, 4.8, 4.8, mood > 1 ? C.red : C.cyan, { noline: 1, bias: .1 }); for (const x of [-22, -13, 13, 22]) s.ball(x, -25.6, 2.4, 2.4, P.teal);
    // orbites
    for (const d of [-1, 1]) {
      s.poly([d * 6, -8, d * 28, -14, d * 30, 2, d * 22, 8, d * 8, 5], C.black, { flat: .1 });
      if (mood === 3) { s.limb(d * 10, -4, 1.3, d * 24, 3, 1.3, C.bone, { flat: .7 }); s.limb(d * 10, 3, 1.3, d * 24, -4, 1.3, C.bone, { flat: .7 }); }
      else { const pal = mood === 2 ? C.red : C.cyan; s.ball(d * 17, -2, 7, 5.6, pal, { bias: .1 }); s.ball(d * 16, -2, 3, 4, pal, { flat: 1, noline: 1 }); s.poly([d * 4, -12, d * 30, -20, d * 32, -12, d * 6, -5], C.sand, { bevel: 4, bias: .05 }); }
    }
    s.poly([-7, 13, -4, -9, 4, -9, 7, 13], C.sand, { bevel: 5, bias: .06 });
    const o = mood === 2 ? 9 : mood === 3 ? 6 : 3; s.poly([-23, 17, 23, 17, 20, 20 + o * 1.6, -20, 20 + o * 1.6], C.black, { flat: .05 }); for (let i = -3; i < 4; i++) { s.poly([i * 6.2 - 2.8, 16, i * 6.2 + 2.8, 16, i * 6.2 + 2.2, 21, i * 6.2 - 2.2, 21], C.bone, { bevel: 2 }); if (o > 3) s.poly([i * 6.2 - 2.4, 21 + o * 1.6, i * 6.2 + 2.4, 21 + o * 1.6, i * 6.2 + 2, 17 + o * 1.6, i * 6.2 - 2, 17 + o * 1.6], C.bone, { bevel: 2, bias: -.15 }); }
    for (const [x, y, l] of [[-31, 6, 5], [-29, 12, 4], [31, 6, 5], [29, 12, 4]]) s.limb(x, y, 1.6, x - Math.sign(x) * l, y + 1, 1.2, P.teal);
    const crack = (x, y, seed, n) => { const r = rng(seed); for (let i = 0; i < n; i++) { s.set(x, y, C.sand[0]); s.set(x + 1, y, C.sand[5]); x += r() < .5 ? 1 : r() < .5 ? -1 : 0; y += 1; } };
    if (dmg > 0) { crack(-24, -20, 3, 16); crack(24, 8, 9, 20); } if (dmg > 1) { crack(10, -20, 5, 18); crack(-14, 8, 11, 26); crack(30, -14, 7, 14); }
    for (let i = 0; i < 90; i++) { const x = Math.round(hash2(i, 8) * 70 - 35), y = Math.round(-33 + hash2(i, 9) * 5); if (hash2(x, 3) < .5) s.set(x, y, C.leaf[2 + (i % 3)]); } done(s);
  };
  B.head = new Sheet(120, 112, 60, 62); for (let d = 0; d < 3; d++) B.head.add('n' + d, 1, s => head(s, 1, d)).add('a' + d, 1, s => head(s, 2, d)).add('h' + d, 1, s => head(s, 3, d));
  B.hand = new Sheet(60, 56, 30, 40) // origine : bas du poing
    .add('open', 1, s => { s.poly([-13, 0, -15, -14, 15, -14, 13, 0, 8, 6, -8, 6], C.sand, { bevel: 6 }); for (let i = 0; i < 4; i++) { const x = -12 + i * 8; s.limb(x, -12, 4, x + (i - 1.5) * 2, -25 + Math.abs(i - 1.5) * 2, 3.6, C.sand); s.ball(x + (i - 1.5) * 2, -26 + Math.abs(i - 1.5) * 2, 3, 2.4, C.gold); } s.limb(-14, -4, 4, -23, -12, 3.6, C.sand); s.ball(0, -5, 6, 6, C.gold); s.ball(0, -5, 3.6, 3.6, C.cyan, { noline: 1 }); done(s); })
    .add('fist', 1, s => { s.poly([-17, -2, -20, -22, -14, -31, 14, -31, 20, -22, 17, -2, 12, 0, -12, 0], C.sand, { bevel: 8, dith: .6 }); for (let i = 0; i < 4; i++) { const x = -13 + i * 8.7; s.limb(x, -16, 4.4, x, -4.5, 4.2, C.sand, { bias: .04 }); s.ball(x, -17, 3, 2, C.gold); } s.limb(-19, -14, 4.4, -8, -10, 4, C.sand, { bias: .1 }); s.poly([-15, -34, 15, -34, 17, -26, -17, -26], C.gold, { bevel: 3 }); s.ball(0, -30, 4, 4, C.red); done(s); });
  B.head.bake(); B.hand.bake(); return B;
}
