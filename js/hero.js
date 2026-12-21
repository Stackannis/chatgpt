/* Roux, le panda roux : squelette dessiné et ombré image par image. */
'use strict';
const INK = hex('#2a1022');
const P = {
  fur: ramp('#5a1626 #8e2426 #c03a22 #e4602a #f98a3c #ffb765'),
  cream: ramp('#94506a #c98a86 #efc9a8 #fff0d2 #ffffff'),
  dark: ramp('#1e0c1c #35162a #532338 #7a3a48 #a05a58'),
  teal: ramp('#0c3350 #0f5a78 #149aa0 #3ad4be #a4ffe0'),
  shoe: ramp('#6a2430 #b05a22 #eea02c #ffd452 #fff6b0'),
  tongue: hex('#f0586a'), white: hex('#ffffff'),
};

function heroFrame(s, p) {
  const q = Object.assign({ bx: 0, by: -13, lean: 0, hx: 3, hy: -28, hr: 0, sq: 1, f1: [3, 0, 0], f2: [-4, 0, 0], a1: [5, -11], a2: [-3, -10], tail: [2.5, .25], tw: 0, eye: 'o', mouth: 0, sc: [0, 0], ear: 0 }, p);
  const { bx, by } = q, rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  // queue annelée
  let [ta, tc] = q.tail, tx = bx - 4, ty = by + 4; const segs = [];
  for (let i = 0; i < 9; i++) { const r = [2.6, 3.4, 4.2, 4.9, 5.3, 5.3, 4.9, 4.1, 2.8][i]; segs.push([tx, ty, r, i]); ta += tc + Math.sin(q.tw - i * .55) * .13; tx += Math.cos(ta) * 3.1; ty += Math.sin(ta) * 3.1; }
  for (const [x, y, r, i] of segs.reverse()) s.ball(x, y, r, r, i > 7 ? P.dark : (i >> 1) & 1 ? P.cream : P.fur, { noline: (i & 1) === 0 && i < 8, bias: -.08 });
  const limb = (x0, y0, x1, y1, l, r, bend, pal) => { // deux segments avec genou/coude
    const dx = x1 - x0, dy = y1 - y0, d = Math.min(Math.hypot(dx, dy), l * 2 - .05) || .01, h = Math.sqrt(l * l - d * d / 4) * bend, mx = x0 + dx / 2 - dy / d * h, my = y0 + dy / 2 + dx / d * h;
    s.limb(x0, y0, r, mx, my, r - .2, pal); s.limb(mx, my, r - .2, x1, y1, r - .5, pal, { noline: 1 });
  };
  const leg = (f, hx, b) => {
    limb(bx + hx, by + 4, f[0] - 1, f[1] - 3, 5, 2.6, -1, P.dark);
    const a = f[2] || 0, [ax, ay] = rot(1.4, .3, a); s.ball(f[0] + ax, f[1] - 2.6 + ay, 4.9, 2.9, P.shoe, { rot: a, bias: b });
    const [sx, sy] = rot(-1.4, -1.6, a); s.ball(f[0] + sx, f[1] - 2.8 + sy, 2.6, 2, P.cream, { rot: a, bias: b });
  };
  const arm = (h, sx, b) => { limb(bx + sx, by - 4, h[0], h[1], 4.4, 2.1, 1, P.dark); s.ball(h[0], h[1], 2.7, 2.6, P.dark, { bias: b + .1 }); };
  // écharpe : pans flottants
  const [wx, wy] = q.sc, nx = bx + 1, ny = by - 7;
  for (const k of [1, 0]) {
    let px = nx - 3, py = ny + k; const a0 = Math.PI - .15 + wy + k * .32;
    for (let i = 0; i < 6; i++) { const a = a0 - k * .1 + Math.sin(q.tw * 1 - i * .9 + k) * (.22 + wx * .1), qx = px + Math.cos(a) * (2 + wx * .55), qy = py + Math.sin(a) * (2 + wx * .55) + .35 * (1 - wx); s.limb(px, py, 1.9 - k * .2, qx, qy, 1.9 + i * .12 - k * .2, P.teal, { noline: 1, bias: i & 1 ? .02 : -.12 }); px = qx; py = qy; }
  }
  arm(q.a2, -2, -.22); leg(q.f2, -2.2, -.2);
  // corps
  const B = s.ball(bx, by, 6.6 / Math.sqrt(q.sq), 8 * q.sq, P.fur, { rot: q.lean });
  s.ball(bx + 3.4, by + 1.2, 4.4, 6.2, P.cream, { clip: B, rot: q.lean, bias: -.08 });
  leg(q.f1, 1.8, 0);
  // foulard autour du cou
  s.ball(nx + .6, ny + .3, 6.2, 2.9, P.teal, { rot: q.lean + .12 }); s.ball(nx - 4.4, ny + .9, 2.3, 2.1, P.teal, { bias: .1 });
  // tête
  const X = q.hx, Y = q.hy, R = q.hr, at = (x, y) => { const [a, b] = rot(x, y, R); return [X + a, Y + b]; };
  const ear = (x, y, k, b) => {
    const e = [[-4.6, 2], [-4.8, -4.6], [-2.4, -7.4], [1.6, -5.6], [4.2, .6]].flatMap(([u, v]) => { const [a, c] = rot(u * k, v + (v < 0 ? q.ear : 0), x < 0 ? -.35 : .22); return at(x + a, y + c); });
    s.poly(e, P.cream, { bevel: 2.5, bias: b });
    const [ix, iy] = at(x + (x < 0 ? -.8 : .5), y - 2 + q.ear * .5); s.ball(ix, iy, 2 * k, 2.9, P.dark, { rot: R + (x < 0 ? -.35 : .2), noline: 1, bias: -.1 });
  };
  const raised = q.a1[1] < q.hy + 9; if (raised) arm([q.a1[0] + 4, q.a1[1] - 1], 1.6, .04);
  ear(7, -7, .82, -.15);
  const tuft = (x, y, dx, dy) => { const [a, b] = at(x, y), [c, d] = at(x + dx, y + dy), [e, f] = at(x + 2, y + 5); s.poly([a, b, c, d, e, f], P.cream, { bevel: 2, bias: -.1 }); };
  tuft(-8, 0, -5, 3.4); tuft(-7, 3.5, -4, 4.2);
  const H = s.ball(X, Y, 11.4, 9.7, P.fur, { rot: R });
  const patch = (x, y, rx, ry, r = 0, pal = P.cream, b = 0) => { const [a, c] = at(x, y); s.ball(a, c, rx, ry, pal, { rot: R + r, clip: H, bias: b }); };
  patch(-6, 5, 4.6, 4.4, .5); patch(10, 4, 3, 5); patch(-.6, -5.4, 2.5, 1.5, -.25); patch(8.2, -5, 1.9, 1.4, .3);
  ear(-6, -7, 1, 0);
  // museau
  const [mx, my] = at(6.6, 4.4); s.ball(mx, my, 5.6, 3.9, P.cream, { rot: R, noline: 1 });
  const [n0, n1] = at(9.6, 1.6); s.ball(n0, n1, 2.2, 1.5, P.dark, { rot: R, noline: 1, bias: -.05 }); s.set(n0, n1 - 1, P.cream[3]);
  const k = P.dark[1], w = P.white;
  if (q.mouth === 0) { const [a, b] = at(8, 6); s.stamp(Math.round(a) - 3, Math.round(b) - 1, ['k...k', '.kkk.'], { k }); }
  else if (q.mouth === 1) { const [a, b] = at(7, 6); s.stamp(Math.round(a) - 2, Math.round(b) - 1, ['kkkkk', 'krrrk', '.kkk.'], { k, r: P.tongue }); }
  else { const [a, b] = at(7, 6); s.stamp(Math.round(a) - 1, Math.round(b) - 1, ['.kk.', 'krrk', 'krrk', '.kk.'], { k, r: P.tongue }); }
  const eye = (x, y, far) => {
    const [a, b] = at(x, y), u = Math.round(a) - 1, v = Math.round(b) - 3, g = P.teal[3], m = { k, w, g };
    if (q.eye === 'o') s.stamp(u, v, far ? ['kk.', 'wkk', 'wgk', 'kgk', '.kk'].map(r => r) : ['.kkk.', 'wwkk.', 'wkwk.', 'wkgk.', 'wkgk.', '.kkk.'], m);
    else if (q.eye === '-') s.stamp(u, v + 3, far ? ['kkk'] : ['k...k', '.kkk.'], m);
    else if (q.eye === '^') s.stamp(u, v + 2, far ? ['.k.', 'k.k'] : ['.kk..', 'k..k.', 'k...k'], m);
    else if (q.eye === 'x') s.stamp(u, v + 1, far ? ['k.k', '.k.', 'k.k'] : ['kk.kk', '.kkk.', 'kk.kk'], m);
    else if (q.eye === '>') s.stamp(u, v, far ? ['...', 'kkk', 'wgk', 'kgk', '.kk'] : ['kk...', 'wkkk.', 'wkwk.', 'wkgk.', '.kkk.'], m);
  };
  eye(.6, .8, false); eye(7.4, .2, true);
  if (!raised) arm(q.a1, 1.6, .04);
}

function rollFrame(s, t, blur) {
  const a = t * TAU, r = 11.5, cy = -12, at = (d, b) => [Math.cos(a + b) * d, cy + Math.sin(a + b) * d];
  for (let i = 0; i < 9; i++) { const [x, y] = at(8.4, .5 + i * .42); s.ball(x, y, 4.6, 4.6, i === 0 ? P.dark : (i >> 1) & 1 ? P.cream : P.fur, { noline: i & 1 }); }
  const H = s.ball(0, cy, 9.6, 9.6, P.fur);
  let [x, y] = at(5, -1.6); s.ball(x, y, 4, 3.4, P.cream, { clip: H, rot: a }); [x, y] = at(7, -1.1); s.ball(x, y, 2, 1.6, P.dark, { rot: a });
  [x, y] = at(4, -2.3); s.ball(x, y, 1.8, 1.8, P.dark, { clip: H }); [x, y] = at(8.4, -2.7); s.ball(x, y, 3.2, 2.6, P.cream, { rot: a }); s.ball(x, y, 1.5, 1.4, P.dark, { noline: 1 });
  [x, y] = at(2, .6); s.ball(x, y, 5, 2.6, P.teal, { rot: a + .6 }); [x, y] = at(8.6, -.1); s.ball(x, y, 3.6, 2.6, P.shoe, { rot: a + 1.4 });
  if (blur) for (let i = 0; i < 26; i++) { const b = a * 1.7 + i * .06, c = i > 18 ? P.white : P.fur[5];[x, y] = [Math.cos(b) * 10.6, cy + Math.sin(b) * 10.6]; s.set(x, y, c); if (i & 1) s.set(-x * .8, 2 * cy - (cy + (y - cy) * .8), P.cream[2]); }
}

function makeHero() {
  const S = new Sheet(76, 70, 38, 56), sn = Math.sin, cs = Math.cos;
  const F = (name, n, fn) => S.add(name, n, (s, t, i) => { heroFrame(s, fn(t * TAU, t, i)); s.outline(INK); });
  F('idle', 12, (a, t, i) => ({ by: -13 + sn(a) * .5, hy: -28 + sn(a - .6) * 1, a1: [5.5, -9.5 + sn(a) * .8], a2: [-4.5, -9.5 + sn(a) * .8], tail: [2.75 + sn(a) * .08, .3], tw: a, eye: i === 9 ? '-' : 'o', sc: [0, -.55 + sn(a) * .05] }));
  F('wait', 12, (a, t, i) => ({ by: -13, hy: -28 + sn(a * 2) * .7, hr: sn(a) * .1, hx: 3 + sn(a), a1: [9, -15 + sn(a * 2) * 2.4], a2: [-6, -11], f1: [4, 0, -.25 - .2 * sn(a * 3)], tail: [2.8, .3 + sn(a) * .06], tw: a * 2, eye: i % 6 === 5 ? '-' : '^', mouth: 1, sc: [0, -.55] }));
  const run = (n, name, st, li, bob, hx, sc) => F(name, n, a => {
    const foot = b => { const c = cs(b), z = sn(b); return [1 + c * st, -Math.max(0, z) * li - (z < 0 ? 0 : 0), z > 0 ? .35 + z * .75 * (c < .4 ? 1 : .1) : -Math.max(0, c) * .45]; };
    const b = -Math.abs(sn(a + .5)) * bob;
    return { bx: -1, by: -13.5 + b, lean: .22, hx: hx, hy: -27.5 + b * .8 + sn(a * 2) * .3, hr: .05, f1: foot(-a), f2: foot(-a + Math.PI), a1: [3 - cs(-a) * 7.5, -10.5 + b - Math.max(0, -cs(-a)) * 4], a2: [1 + cs(-a) * 7.5, -10.5 + b - Math.max(0, cs(-a)) * 4], tail: [2.95 + sn(a * 2) * .12, .1], tw: a, sc: [sc, .02 + sn(a) * .06], mouth: sc > 1 ? 1 : 0, eye: sc > 1 ? '>' : 'o' };
  });
  run(10, 'walk', 6.5, 5, 1.6, 4, .5); run(8, 'run', 9.5, 8, 2.6, 6, 1.6);
  F('up', 4, a => ({ by: -15, lean: .1, hx: 3.5, hy: -30.5, hr: -.14, f1: [5, -6, -.1], f2: [-4, -1, .8], a1: [9, -25 + sn(a) * .6], a2: [-7, -13], tail: [2.1, .12], tw: a, sc: [1, -.9], mouth: 1 }));
  F('apex', 4, a => ({ by: -15, hx: 3.5, hy: -29.5, f1: [5, -5, 0], f2: [-5, -4, .4], a1: [9, -18 + sn(a)], a2: [-8, -17 - sn(a)], tail: [2.7, .1], tw: a, sc: [.8, -.2], mouth: 0 }));
  F('fall', 4, a => ({ by: -15, lean: -.05, hx: 3, hy: -29, hr: .14, f1: [5, -3, .3], f2: [-4, -5, .1], a1: [9, -24 + sn(a)], a2: [-8, -24 - sn(a)], tail: [3.7, .14], tw: a, sc: [1.1, .75], mouth: 1, ear: -1.2 }));
  F('skid', 3, a => ({ bx: -2, by: -12, lean: -.35, hx: -2, hy: -26, hr: -.12, f1: [8, 0, -.45], f2: [3, 0, -.35], a1: [7, -19], a2: [-9, -15], tail: [2.6, .3], tw: a, sc: [1, Math.PI * .9], mouth: 2 }));
  F('crouch', 4, a => ({ by: -8.5, hx: 3.5, hy: -18 + sn(a) * .3, sq: .8, f1: [5, 0, 0], f2: [-5, 0, 0], a1: [8, -4], a2: [-2, -4], tail: [3.1, .16], tw: a, sc: [0, -.4], ear: 1.5 }));
  F('look', 4, a => ({ by: -13, hx: 1.5, hy: -28.5, hr: -.38, a1: [5, -10], a2: [-5, -10], tail: [2.8, .3], tw: a, sc: [0, -.55] }));
  F('hurt', 2, a => ({ by: -14, lean: -.5, hx: -2, hy: -28 + sn(a), hr: -.35, f1: [8, -5, -.8], f2: [2, -2, -.5], a1: [8, -22], a2: [-9, -22], tail: [2.4, -.1], tw: a, eye: 'x', mouth: 2, sc: [1, 2.7], ear: 2 }));
  F('wall', 4, a => ({ bx: -1, by: -14, lean: .1, hx: 0, hy: -28.5, hr: -.1, f1: [6, -5, -1.2], f2: [5, 0, -1.2], a1: [8, -21], a2: [7, -14], tail: [3.6, .1], tw: a, sc: [.9, .9], ear: .5 }));
  F('win', 8, a => ({ by: -14 - Math.abs(sn(a)) * 2, hx: 3, hy: -29 - Math.abs(sn(a)) * 2.4, hr: sn(a) * .08, f1: [4, -Math.abs(sn(a)) * 1.5, 0], f2: [-4, -Math.abs(sn(a)) * 1.5, 0], a1: [10, -30 - Math.abs(sn(a)) * 2], a2: [-9, -14], tail: [2.6, .25], tw: a, eye: '^', mouth: 1, sc: [.5, -.4] }));
  F('dash', 3, a => ({ bx: -2, by: -12, lean: 1.1, hx: 8, hy: -18, hr: .1, f1: [-9, -5, .9], f2: [-7, -9, .9], a1: [17, -10 + sn(a) * .5], a2: [13, -14], tail: [3.1, .02], tw: a, sc: [2.2, .05], eye: '>', mouth: 0, ear: 2 }));
  // vrille : la queue balaie autour du corps
  F('twirl', 8, (a, t) => { const c = cs(a), front = sn(a) > 0; return { by: -15, hx: 2 + c * 1.5, hy: -29.5, hr: c * .1, f1: [3, -5, .2], f2: [-3, -5, .2], a1: [4 + 5 * c, -17], a2: [-4 - 5 * c, -17], tail: [c > 0 ? 3.2 : -.1, front ? .04 : -.04], tw: a * 2, sc: [1.2, c > 0 ? 0 : Math.PI], eye: '^', mouth: 1 }; });
  S.add('roll', 8, (s, t) => { rollFrame(s, t, true); s.outline(INK); });
  return S;
}
