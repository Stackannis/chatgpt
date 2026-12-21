/* Peinture du monde : terrain, végétation, décors et plans de parallaxe. */
'use strict';
const M = {
  dirt: ramp('#24112e #46203a #74383e #a4583e #d08646 #f0b566'),
  grass: ramp('#0a3438 #0f5540 #1c8240 #46b03c #8edc44 #e2fa86'),
  cave: ramp('#120b30 #1f1850 #342c78 #5248a0 #7a72c8 #b0b0f0'),
  moss: ramp('#0a2c50 #0c5474 #12889a #2cc4b8 #7cf4d4 #dcfff4'),
  back: ramp('#0a0722 #100c32 #171346 #201c5a #2c2a70'),
  ruin: ramp('#2a1236 #54264a #8a4650 #c07656 #e6aa68 #fcdc9c'),
  gold: ramp('#3c2038 #6c3a3c #a4602c #d8982c #f8cc4c #fff4a4'),
  bark: ramp('#281428 #4a2632 #74403a #a06444 #c89058'),
  bloom: ramp('#5c1a50 #983070 #d85090 #f884b0 #ffbcd0 #fff0f0'),
  amber: ramp('#4a1c30 #883030 #c85428 #f08c30 #fcc450 #fff4a8'),
};
const TX = 256;
function texStone(seed, cell, facet) { // pavage de Voronoï bouclant → valeur 0..1
  const n = TX / cell, r = rng(seed), pts = [], out = new Float32Array(TX * TX);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = r() * TAU, k = .3 + r() * .5; pts.push([(i + .15 + r() * .7) * cell, (j + .15 + r() * .7) * cell, Math.cos(a) * k, Math.sin(a) * k, r()]); }
  for (let y = 0; y < TX; y++) for (let x = 0; x < TX; x++) {
    const ci = x / cell | 0, cj = y / cell | 0; let d1 = 1e9, d2 = 1e9, b, bx, by;
    for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) { const p = pts[((cj + j + n) % n) * n + (ci + i + n) % n]; let dx = x - p[0], dy = (y - p[1]) * 1.25; dx -= Math.round(dx / TX) * TX; dy -= Math.round(dy / (TX * 1.25)) * TX * 1.25; const d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; b = p; bx = dx; by = dy; } else if (d < d2) d2 = d; }
    const e = d2 - d1; let v;
    if (facet) v = .42 + b[2] * .25 + b[3] * .3 + (b[4] - .5) * .25 - (bx * b[2] + by * b[3]) / cell * .5 + (e < 1.6 ? .22 : 0);
    else v = e < 2.4 ? .12 : .5 - by / cell * .55 - bx / cell * .22 + (b[4] - .5) * .22 + (e < 4.4 && by < 0 ? .16 : 0);
    out[y * TX + x] = v + (hash2(x, y + seed) - .5) * .1;
  } return out;
}
function texBrick() {
  const out = new Float32Array(TX * TX);
  for (let y = 0; y < TX; y++) for (let x = 0; x < TX; x++) {
    const j = y >> 4, o = j & 1 ? 16 : 0, i = (x + o & 255) >> 5, u = (x + o) & 31, w = y & 15, k = hash2(i, j + 40);
    let v = .46 + (k - .5) * .26 + (fbm(x / 9, y / 7, 2, 256 / 9) - .5) * .3;
    if (u === 0 || w === 0) v = .08; else if (w === 1 || u === 1) v += .3; else if (w === 15 || u === 31) v -= .24;
    if (k > .8) { const a = Math.abs(u - 16), b = Math.abs(w - 8); if (Math.max(a - 4, b) === 4 || a + b === 3 || (a === 6 && b < 2)) v -= .28; else if (Math.max(a - 4, b) === 3) v += .14; } // glyphes
    else if (k < .2 && Math.abs(u - 8 - w * .6 - Math.sin(w) * 1.4) < .8) v = .12; // fissures
    out[y * TX + x] = v;
  } return out;
}
const matAt = (x, y) => { const n = noise(x / 14, y / 14) * 26; return x + n < CAVE0 + 46 ? 0 : x + n < CAVE1 - 24 ? 1 : 2; };

let depth;
function computeDepth() {
  const D = depth = new Uint8Array(WW * WH), S = 3;
  for (let i = 0; i < D.length; i++) D[i] = mask[i] ? 255 : 0;
  for (let y = 1; y < WH; y++) for (let x = 1, i = y * WW + 1; x < WW - 1; x++, i++) if (D[i]) D[i] = Math.min(D[i], D[i - 1] + S, D[i - WW] + S, D[i - WW - 1] + 4, D[i - WW + 1] + 4);
  for (let y = WH - 2; y >= 0; y--) for (let x = WW - 2, i = y * WW + x; x > 0; x--, i--) if (D[i]) D[i] = Math.min(D[i], D[i + 1] + S, D[i + WW] + S, D[i + WW + 1] + 4, D[i + WW - 1] + 4);
}

const CH = 256, chunks = [];
let TXS;
function paintChunk(ci) {
  TXS ||= [texStone(5, 32, 0), texStone(11, 32, 1), texBrick()];
  const s = new Surf(CH, WH), X0 = ci * CH, d = s.d, RP = [M.dirt, M.cave, M.ruin], GP = [M.grass, M.moss, M.gold];
  for (let lx = 0; lx < CH; lx++) {
    const x = X0 + lx; if (x >= WW) break; let top = 999, G = 0, tuft = 0;
    for (let y = 0; y < WH; y++) {
      const i = y * WW + x, li = y * CH + lx;
      if (!mask[i]) {
        top = 999;
        const bw = x > CAVE0 - 1 && x < 3150 + noise(y / 18, 7) * 60 - Math.abs(y - 500) * .12 || x > 3764 - noise(y / 14, 8) * 40 && x <= CAVE1;
        if (bw) { let v = TXS[1][(y & 255) * TX + (x * .8 + 90 & 255)] * .8; if (solid(x, y - 10) || solid(x - 7, y - 4)) v -= .3; const e = Math.min(x - CAVE0, CAVE1 - x); if (e < 60) v += (1 - e / 60) * .35; d[li] = pick(M.back, v, x, y); }
        continue;
      }
      if (top === 999) {
        top = 0; const m = matAt(x, y), up = y > 0; G = up ? 1 : 0;
        const w = x / 6.3 + noise(x / 9, 1) * 2, tri = 1 - Math.abs((w % 1) * 2 - 1); tuft = m === 2 ? (noise(x / 30, 6) > .5 ? 3 + tri * 5 : 0) : 6 + tri * 7 + noise(x / 21, 2) * 3;
        if (up && tuft) { const h = hash2(x, 77) * 4 | 0; for (let k = 1; k <= h && y - k >= 0; k++) if (!mask[i - k * WW] && lx >= 0) d[li - k * CH] = GP[m][k === h ? 4 : 3]; }
      } else top++;
      const m = matAt(x, y), dp = depth[i] / 3, rp = RP[m];
      let v = TXS[m][(y & 255) * TX + (x & 255)];
      v = .16 + v * .74 - smooth((dp - 10) / (m === 2 ? 90 : 56)) * (m === 2 ? .3 : m ? .4 : .33);
      if (m === 0 && dp < 20) v += (1 - dp / 20) * .16;
      if (dp < 6) { const l = !solid(x - 6, y), r = !solid(x + 6, y), b = !solid(x, y + 6); if (l) v += .22; if (r) v -= .18; if (b) v -= .25; }
      let c = dp <= 1.1 && top > 1 ? rp[0] : pick(rp, v, x, y, .9);
      if (m === 2 && G && top < 9) { const u = x % 24; c = top === 0 ? rp[5] : top < 2 ? rp[4] : top === 8 || u === 0 ? rp[0] : top === 7 ? rp[2] : u === 1 ? rp[5] : Math.abs(u - 12) + Math.abs(top - 4) < 3 ? P.teal[2] : rp[3 + (hash2(x, y) > .8)]; }
      if (G && tuft) {
        const w = x / 6.3 + noise(x / 9, 1) * 2, f = w % 1;
        if (top <= tuft) { let t = 1 - top / 13 + (f < .45 ? .1 : -.14); if (top === 0) t = 1; else if (top === 1) t = .86; else if (top > tuft - 1.3) t = .06; c = pick(GP[m], t * .98, x, y, .5); }
        else if (top < tuft + 4 && m !== 2) c = rp[top < tuft + 2 ? 0 : 1];
      }
      d[li] = c;
    }
  }
  // franges sous les plafonds
  for (let lx = 0; lx < CH; lx++) for (let y = 1; y < WH; y++) { const x = X0 + lx, i = y * WW + x; if (x < WW && !mask[i] && mask[i - WW]) { const m = matAt(x, y), w = x / 7 + noise(x / 11, 5) * 3, t = 1 - Math.abs((w % 1) * 2 - 1), h = t * t * (m === 1 ? 12 : 6) * noise(x / 25, 8) * 1.6; for (let k = 0; k < h; k++) if (!mask[i + k * WW]) d[(y + k) * CH + lx] = (m === 1 ? M.cave : m ? M.ruin : M.grass)[(w % 1) < .4 ? 2 : 1]; } }
  const c = mkCanvas(CH, WH), g = c.getContext('2d');
  for (const o of L.deco) if (!o.over && o.x - o.s.ox < X0 + CH && o.x - o.s.ox + o.s.w > X0) g.drawImage(o.s.cv, Math.round(o.x - o.s.ox - X0), Math.round(o.y - o.s.oy));
  g.drawImage(s.canvas(), 0, 0);
  for (const o of L.deco) if (o.over && o.x - o.s.ox < X0 + CH && o.x - o.s.ox + o.s.w > X0) g.drawImage(o.s.cv, Math.round(o.x - o.s.ox - X0), Math.round(o.y - o.s.oy));
  chunks[ci] = c;
}

/* ————— végétation ————— */
function foliage(s, cx, cy, rx, ry, rp, seed, dens = 1) {
  const r = rng(seed), n = rx * ry * .16 * dens | 0, L2 = [];
  for (let i = 0; i < n; i++) { const a = r() * TAU, k = Math.sqrt(r()); L2.push([Math.cos(a) * k, Math.sin(a) * k, r()]); }
  L2.sort((a, b) => b[1] - a[1]);
  const N = rp.length - 1;
  s.ball(cx, cy, rx * .96, ry * .96, [rp[0], rp[0], rp[1]], { noline: 1, dith: 1 });
  for (const [u, v, q] of L2) {
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v)), l = clamp((-u * .35 - v * .72 + z * .45 + .35) * .82 + (q - .5) * .22, 0, 1), k = clamp(1 + Math.floor(l * N), 1, N), x = cx + u * rx, y = cy + v * ry, w = 2.6 + q * 1.8;
    for (let j = -2; j <= 2; j++) for (let i = -4; i <= 4; i++) { const e = Math.abs(i) / w + Math.abs(j) / 2.2; if (e < 1) s.set(x + i, y + j + Math.abs(i) * .4, rp[clamp(j < 0 || (j === 0 && i < 0) ? k : k - 1, 0, N)]); else if (j === 2 && e < 1.4) s.set(x + i, y + j + 1, rp[Math.max(0, k - 2)]); }
  }
}
const D = {};
const mk = (w, h, ox, oy, fn) => { const s = new Surf(w, h); s.ox = ox; s.oy = oy; fn(s); s.cv = s.canvas(); return s; };
function makeDeco() {
  const tree = (rp, seed, H, line) => mk(170, 210, 85, 205, s => {
    const r = rng(seed); s.light(-.4, -.6, .6);
    for (const [x, w] of [[-15, 5], [15, 5], [-6, 7], [7, 7]]) s.limb(x * .3, -18, w * .8, x * 1.2, 3, 3, M.bark, { noline: 1 });
    let x = 0; for (let y = -6; y > -H; y -= 7) { const nx = x + (r() - .5) * 4; s.limb(x, y, 10 + y * .035, nx, y - 7, 10 + (y - 7) * .035, M.bark, { noline: 1 }); x = nx; }
    for (let i = 0; i < 90; i++) { const y = -4 - r() * H, k = (r() - .5) * 15; for (let j = 0; j < 4 + r() * 6; j++) s.set(k + Math.sin((y + j) / 9) * 1.2, y + j, M.bark[r() < .55 ? 1 : 3]); }
    s.limb(x, -H * .72, 4.4, -34, -H - 6, 3, M.bark); s.limb(x, -H * .66, 4.4, 36, -H, 3, M.bark);
    const j = () => (r() - .5) * 16, cl = [[j(), -H - 44 + j() * .4, 40 + j() * .5, 28], [-40 + j() * .4, -H - 16 + j(), 34, 24], [42 + j() * .3, -H - 14 + j(), 33, 23], [-18, -H - 4, 36, 20], [20 + j(), -H - 26 + j() * .6, 38, 26], [18 + j(), -H + 4, 27, 16]];
    cl.forEach((c, i) => foliage(s, c[0], c[1], c[2], c[3], rp, seed + i)); if (line !== 0) s.outline(rp[0]);
  });
  D.tree = [tree(M.grass, 3, 92), tree(M.bloom, 9, 80), tree(M.grass, 21, 112)];
  D.amber = [tree(M.amber, 5, 84), tree(M.amber, 15, 104)];
  D.bush = [M.grass, M.bloom, M.amber, M.moss].map((rp, i) => mk(76, 46, 38, 42, s => { foliage(s, -16, -10, 18, 13, rp, i + 40); foliage(s, 15, -9, 19, 12, rp, i + 50); foliage(s, 0, -17, 22, 16, rp, i + 60); if (!i) for (let k = 0; k < 9; k++) s.ball(hash2(k, 1) * 56 - 28, -6 - hash2(k, 2) * 20, 2.2, 2.2, C.red); s.outline(rp[0]); }));
  D.fern = [M.grass, M.moss, M.amber].map(rp => mk(70, 46, 35, 43, s => { for (const [a, l] of [[-2.7, 28], [-.45, 28], [-2.35, 32], [-.8, 32], [-1.95, 34], [-1.2, 34], [-1.57, 32]]) { let x = 0, y = 0, b = a; for (let i = 0; i < l; i++) { x += Math.cos(b); y += Math.sin(b); b += (Math.cos(a) > 0 ? 1 : -1) * .028; const w = Math.sin((i + 3) / (l + 3) * Math.PI) * 6; if (i % 3 === 0) for (const sd of [-1, 1]) s.limb(x, y, 1, x + Math.cos(b + sd * 1.1) * w, y + Math.sin(b + sd * 1.1) * w, .7, rp, { noline: 1, bias: sd < 0 ? .1 : -.25 }); s.set(x, y, rp[4]); } } s.outline(rp[0]); }));
  const crystal = (pals, seed) => mk(80, 80, 40, 74, s => { const r = rng(seed), a = []; for (let i = 0; i < 7; i++) a.push([(i - 3) * 6 + r() * 4, 22 + r() * 34 - Math.abs(i - 3) * 6, 4 + r() * 4, (i - 3) * .17 + (r() - .5) * .1, i]); a.sort((p, q) => q[1] - p[1]);
    for (const [x, h, w, t, i] of a) { const c = Math.cos(t), n = Math.sin(t), R = (u, v) => [x + u * c - v * n, 4 + u * n + v * c], pal = pals[i % pals.length], f = (q, l) => s.poly(q.flat(), pal, { flat: l, noline: l !== .5 }); f([R(-w, 0), R(-w, -h * .75), R(0, -h), R(w, -h * .75), R(w, 0)], .5); f([R(-w, 0), R(-w, -h * .75), R(-w * .3, -h * .7), R(-w * .3, 0)], .8); f([R(-w, -h * .75), R(0, -h), R(-w * .3, -h * .7)], .98); f([R(w * .4, 0), R(w * .4, -h * .72), R(w, -h * .75), R(w, 0)], .22); } s.outline(pals[0][0]); });
  D.crystal = [crystal([C.pink, C.moon], 4), crystal([C.cyan, C.moon], 8), crystal([C.pink, C.cyan], 12)];
  D.shroom = mk(60, 56, 30, 53, s => { for (const [x, h, w] of [[-13, 20, 10], [12, 14, 8], [0, 36, 15]]) { s.limb(x * 1.1, 0, 3, x, -h, 2.2, M.moss, { bias: -.1 }); const H = s.ball(x, -h, w, w * .62, C.cyan); s.ball(x, -h + w * .6, w * 1.1, w * .4, C.moon, { clip: H, bias: -.3 }); for (const k of [-.5, .1, .55]) s.ball(x + w * k, -h - w * .2, 1.8, 1.4, C.moon, { clip: H, flat: 1 }); } s.outline(M.moss[0]); });
  const col = (h, broken) => mk(50, h + 20, 25, h + 14, s => { s.light(-.6, -.4, .6); s.poly([-18, 0, -18, -8, 18, -8, 18, 0], M.ruin, { bevel: 3 }); s.poly([-14, -8, -12, -14, 12, -14, 14, -8], M.ruin, { bevel: 3 });
    s.limb(0, -14, 10, 0, -h + 8, 9, M.ruin); for (const x of [-6, -2, 3, 7]) for (let y = -h + 6; y < -14; y++) { s.set(x, y, M.ruin[1 + (x < 0)]); s.set(x + 1, y, M.ruin[x < 0 ? 5 : 3]); }
    if (broken) s.poly([-12, -h - 4, -4, -h + 7, 1, -h + 2, 7, -h + 12, 13, -h - 4, 0, -h - 12], M.ruin, { bevel: 2, flat: 0 }); else { s.poly([-13, -h + 10, 13, -h + 10, 17, -h + 2, -17, -h + 2], M.ruin, { bevel: 3 }); s.poly([-19, -h + 2, 19, -h + 2, 19, -h - 6, -19, -h - 6], M.gold, { bevel: 3 }); }
    if (broken) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const X = x - 25, Y = y - h - 14; if (Y < -h + 6 + Math.abs(X + 3) * 1.1 + hash2(X, 2) * 4) { s.d[y * s.w + x] = 0; s.id[y * s.w + x] = 0; } }
    for (let i = 0; i < 5; i++) { let x = -8 + hash2(i, h) * 16, y = -h + 4 + hash2(i, 3) * 20 + (broken ? 16 : 0); for (let k = 0; k < 14 + hash2(i, 4) * 26; k++) { if (y > -4) break; s.set(x, y, M.gold[k & 1 ? 3 : 1]); if (k % 3 === 0) s.set(x + 1, y, M.gold[4]); y++; x += Math.sin(k / 3) * .3; } } s.outline(M.ruin[0]); });
  D.col = [col(118, 0), col(74, 1), col(150, 0)];
  D.statue = mk(64, 86, 32, 82, s => { s.light(-.5, -.5, .6); s.poly([-22, 0, -20, -14, 20, -14, 22, 0], M.ruin, { bevel: 4 }); s.poly([-14, -14, -17, -38, 17, -38, 14, -14], M.ruin, { bevel: 6 }); s.poly([-20, -38, -22, -62, -14, -74, -7, -66, 7, -66, 14, -74, 22, -62, 20, -38], M.ruin, { bevel: 7 }); for (const d of [-1, 1]) { s.ball(d * 9, -54, 4, 3.4, M.ruin, { flat: 0 }); s.ball(d * 9, -54, 1.8, 1.8, C.cyan, { noline: 1 }); s.limb(d * 9, -32, 3, d * 6, -20, 3, M.ruin); } s.poly([-4, -48, 4, -48, 0, -43], M.ruin, { flat: 0 }); s.poly([-8, -27, 0, -33, 8, -27, 0, -20], C.gold, { bevel: 3 }); s.outline(M.ruin[0]); });
  D.rockfall = mk(60, 36, 30, 33, s => { for (const [x, y, w] of [[-12, -6, 12], [13, -5, 10], [1, -12, 12], [-22, -3, 6], [24, -2, 5]]) s.poly([x - w, y + 6, x - w * .9, y - w * .3, x - w * .2, y - w * .7, x + w * .7, y - w * .5, x + w, y + 6], M.ruin, { bevel: 4 }); s.outline(M.ruin[0]); });
  // touffes et fleurs animées (devant le héros)
  D.tuft = new Sheet(24, 28, 12, 26);
  const blades = (s, a, rp, n, h) => { for (let i = 0; i < n; i++) { const x0 = (i - (n - 1) / 2) * 2.3, k = h * (.6 + hash2(i, n) * .5); for (let j = 0; j < k; j++) { const t = j / k; s.set(x0 + (x0 * .16 + Math.sin(a + i * .5) * .9) * t * t * 3, -j, rp[1 + Math.min(4, (t * 3.4 | 0) + (i & 1))]); } } };
  [M.grass, M.moss, M.gold].forEach((rp, m) => { D.tuft.add('g' + m, 6, (s, t) => blades(s, t * TAU, rp, 7, 9)); D.tuft.add('t' + m, 6, (s, t) => blades(s, t * TAU, rp, 5, 14)); });
  [C.red, C.gold, C.moon, C.pink].forEach((pal, k) => D.tuft.add('f' + k, 6, (s, t) => { const w = Math.sin(t * TAU) * 1.3; for (let j = 0; j < 13; j++) s.set(w * (j / 13) ** 2, -j, M.grass[2 + (j > 7)]); s.ball(3, -4, 2.8, 1.4, M.grass, { rot: -.5 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - .4; s.ball(w + Math.cos(a) * 3.3, -16 + Math.sin(a) * 3, 2.4, 2.2, pal, { bias: .1 }); } s.ball(w, -16, 1.9, 1.9, k === 1 ? C.red : C.gold); s.outline(M.grass[0]); }));
  D.tuft.bake(false);
  D.torch = new Sheet(24, 44, 12, 41).add('s', 6, (s, t) => { const f = Math.sin(t * TAU); s.limb(0, 0, 2.4, 0, -16, 2.4, M.bark); s.poly([-7, -22, 7, -22, 4, -15, -4, -15], M.ruin, { bevel: 2 }); s.ball(f * .6, -26, 5, 6, C.red, { noline: 1, bias: .2 }); s.ball(f, -28 - Math.abs(f), 3.4, 5.6, C.gold, { noline: 1, bias: .2 }); s.ball(f * 1.5, -33 - f * 2, 1.7, 3, C.gold, { noline: 1 }); s.ball(0, -25, 2, 2.6, C.gold, { flat: 1, noline: 1 }); }).bake(false);
  // halos tramés
  const glow = (r, col) => { const s = new Surf(r * 2, r * 2); for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const v = 1 - Math.hypot(x - r + .5, y - r + .5) / r, k = Math.floor(v * v * 5 + bay(x, y) * .9); if (k > 0) s.d[y * r * 2 + x] = mixc(hex('#000000'), hex(col), Math.min(1, k / 5)); } return s.canvas(); };
  D.glow = { warm: glow(44, '#8a5018'), cyan: glow(56, '#0c4a78'), pink: glow(56, '#601458'), white: glow(30, '#707070') };
}
const surfY = (x, y0) => { for (let y = y0; y < WH; y++) if (solid(x, y) && !solid(x, y - 1)) return y; return -1; };
function placeDeco() {
  const put = (s, x, y0, o = {}) => { const y = surfY(x, y0); if (y > 0) L.deco.push({ s, x, y: y + (o.dy ?? 3), ...o }); };
  [[30, 2], [245, 1], [470, 0], [770, 1], [1010, 2], [1375, 1], [1720, 0], [2040, 2], [2120, 1], [2470, 0]].forEach(([x, t]) => put(D.tree[t], x, 300, { dy: 8 }));
  [[160, 0], [300, 1], [530, 0], [680, 1], [1130, 0], [1350, 0], [1500, 1], [1800, 0], [2010, 1], [2230, 0], [2560, 1]].forEach(([x, t]) => put(D.bush[t], x, 300));
  [95, 390, 620, 860, 1090, 1260, 1600, 1840, 2180, 2440, 2625].forEach(x => put(D.fern[0], x, 300));
  [[2720, 1], [2870, 0], [3030, 1], [3190, 2], [3360, 1], [3546, 0], [3720, 2], [4100, 1], [4200, 0], [4320, 2]].forEach(([x, t]) => put(D.crystal[t], x, x > 3870 ? 230 : 460, { glow: t ? 'cyan' : 'pink' }));
  [2760, 3090, 3750, 3975, 4130, 2935].forEach(x => put(D.shroom, x, x > 3870 ? 230 : x === 2935 ? 565 : 460, { glow: 'cyan' })); [2680, 2830, 3150, 3700, 3900, 4250].forEach(x => put(D.fern[1], x, x > 3870 ? 230 : 460));
  [[4390, 0], [4470, 1], [4540, 2], [4820, 1], [4990, 0], [5668, 1], [5740, 2], [5850, 1], [5925, 0], [6345, 0], [6040, 1], [6240, 1]].forEach(([x, t]) => put(D.col[t], x, 230, { dy: 2 }));
  [[4425, 0], [4850, 1], [5700, 1], [5985, 0], [6300, 1]].forEach(([x, t]) => put(D.amber[t], x, 230, { dy: 8 }));
  [4440, 5810, 6135].forEach(x => put(D.statue, x, 230)); [4365, 4530, 4890, 5690, 5790, 5960, 6090, 6270].forEach((x, i) => put(i & 1 ? D.rockfall : D.bush[2], x, 230)); [4410, 4920, 5760, 6010, 6190, 6330].forEach(x => put(D.fern[2], x, 230));
  L.torches = [4362, 4545, 4818, 5658, 5862, 5912, 6360].map(x => ({ x, y: surfY(x, 230) + 1 }));
  // touffes
  L.tufts = []; const r = rng(99);
  for (let x = 6; x < WW - 6; x += 5 + r() * 16 | 0) for (let y = 40; y < WH - 4; y++) if (solid(x, y) && !solid(x, y - 1) && !solid(x, y - 20)) {
    if (Math.abs(surfY(x - 4, y - 10) - y) > 5 || Math.abs(surfY(x + 4, y - 10) - y) > 5) continue; const m = matAt(x, y), k = r(); if (m === 2 && k > .4) continue;
    L.tufts.push({ x, y: y + 2, k: m === 0 && k > .72 ? 'f' + (k * 100 & 3) : (k * 10 & 1 ? 'g' : 't') + m, p: x * .02 });
  }
}

/* ————— plans de parallaxe ————— */
const BG = {};
const LW = 1024;
function skyStrip(stops, h = 420) { // dégradé tramé
  const c = ramp(stops), s = new Surf(32, h), n = c.length - 1, sub = 3;
  for (let y = 0; y < h; y++) for (let x = 0; x < 32; x++) { const v = clamp(y / h * n + bay(x, y) / sub * .95, 0, n - .001), i = v | 0, q = Math.round((v - i) * sub) / sub; s.d[y * 32 + x] = mixc(c[i], c[i + 1], q); }
  return s.canvas();
}
function layer(h, fn) { const s = new Surf(LW, h); fn(s); return s.canvas(); }
function cloudLayer(h, rp, seed, n, big, base) {
  return layer(h, s => {
    s.light(-.45, -.75, .45); s.dith = .7; const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const cx = (i + r() * .6) * LW / n, w = big * (.5 + r() * .7), cy = base - r() * h * .3, B = [];
      for (let k = 0; k < 15; k++) { const u = r() * 2 - 1, q = 1 - Math.abs(u) ** 1.6; B.push([cx + u * w, cy - q * w * .42 * r() - q * w * .1, w * (.1 + q * .2 * (.6 + r() * .6))]); }
      B.sort((a, b) => a[1] - a[2] * .3 - b[1] + b[2] * .3);
      for (const [x, y, q] of B) for (const o of [0, -LW, LW]) if (x + o + q > 0 && x + o - q < LW) s.ball(x + o, y, q, q * .88, rp, { noline: 1 });
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < LW; x++) { const k = (y - base + 8 + Math.sin(x / 13) * 2 + noise(x / 20, seed, LW / 20) * 10) / 9; if (k + bay(x, y) > .5) s.d[y * LW + x] = 0; }
  });
}
function mountains(h, peaks, rp, snow, fog, seed) {
  return layer(h, s => {
    for (let x = 0; x < LW; x++) {
      let ty = 1e9, P0 = peaks[0], pdx = 0;
      for (const p of peaks) { let dx = x - p[0]; dx -= Math.round(dx / LW) * LW; const y = p[1] + Math.abs(dx) * p[2] * (1 - Math.abs(dx) / 700) + (fbm(x / 22, p[0], 3, 0) - .5) * 20 * Math.min(1, Math.abs(dx) / 14); if (y < ty) { ty = y; P0 = p; pdx = dx; } }
      for (let y = Math.max(0, Math.floor(ty)); y < h; y++) {
        const dy = y - P0[1], jag = (noise(y / 9, seed + P0[0]) - .5) * 26 + (noise(y / 3, seed) - .5) * 6 + dy * .12, lit = pdx < jag;
        let v = (lit ? .72 : .26) + (fbm((x + y * .5) / 17, (y - x * .3) / 26, 3) - .5) * .85;
        const sn = snow && dy < P0[3] + (noise(x / 7, seed) - .5) * 26 + (lit ? 8 : -4); const f = smooth((y - h * .45) / (h * .55));
        s.d[y * LW + x] = mixc(pick(sn ? snow : rp, sn ? (lit ? .8 : .3) + (v - .5) * .4 : v, x, y), fog, Math.round((f + bay(x, y) * .16) * 6) / 6 * .9);
      }
    }
  });
}
function forest(h, rp, seed, amp, size, base) { // canopée dense
  return layer(h, s => {
    const top = x => base + (fbm(x / 128, seed, 3, LW / 128) - .5) * amp; const r = rng(seed);
    for (let x = 0; x < LW; x++) for (let y = Math.max(0, top(x) | 0); y < h; y++) s.d[y * LW + x] = rp[0];
    const it = []; for (let j = 0; j < 5; j++) for (let x = 0; x < LW; x += size * .9) it.push([x + r() * size, j]);
    for (const [x, j] of it) { const y = top((x + LW) % LW) + j * size * .72 + r() * 5, R = size * (.7 + r() * .5), pal = rp.map((c, i) => mixc(c, rp[0], j * .17)); for (const o of x < R * 2 ? [0, LW] : x > LW - R * 2 ? [0, -LW] : [0]) foliage(s, x + o, y, R, R * .8, pal, seed + (x | 0) + j, size > 20 ? .8 : 1.2); }
  });
}
function makeBackgrounds() {
  const V = [];
  V.push(() => {
    BG.sky0 = skyStrip('#1c56c8 #2f7ee0 #4fa8f0 #7ccdf6 #b0e8f6 #e4f8ea #fff4d0');
    BG.cl0 = cloudLayer(190, ramp('#7fa8e0 #9cc0ee #bcd8f8 #dcecfc #f6fbff #ffffff #ffffff'), 5, 5, 120, 168);
    BG.cl0b = cloudLayer(90, ramp('#9cc8f0 #b0d6f4 #c8e4f8 #def0fc #f2faff #ffffff'), 8, 7, 54, 70);
  }, () => {
    BG.mt0 = mountains(210, [[90, 40, .95, 40], [300, 78, .8, 22], [470, 14, 1.05, 58], [640, 66, .8, 24], [840, 30, .95, 46], [980, 90, .7, 10]], ramp('#4a5cae #5e78c4 #7c98d8 #a0bcea #c4dcf4'), ramp('#8ca8e4 #b4ccf4 #dcecfc #ffffff'), hex('#b8e4f0'), 4);
  }, () => {
    BG.isl = layer(200, s => { // îles suspendues
      s.light(-.4, -.7, .5); s.dith = .6; const rk = ramp('#3c4a86 #54609c #7480b4 #9ca4c8 #ccd0dc'), gr = ramp('#1c6a78 #2c8c80 #54b484 #90d88c #d4f4a4');
      for (const [x, y, w] of [[150, 90, 50], [520, 60, 70], [800, 112, 36], [930, 50, 26]]) {
        s.poly([x - w, y, x - w * .8, y + w * .3, x - w * .5, y + w * .42, x - w * .3, y + w * .8, x - 2, y + w * 1.08, x + w * .2, y + w * .7, x + w * .55, y + w * .5, x + w * .82, y + w * .25, x + w, y], rk, { bevel: w * .5 });
        for (let i = 0; i < w * 3; i++) { const u = hash2(i, x) * 2 - 1, v = hash2(i, y) * (1 - Math.abs(u)) * w; for (let k = 0; k < 7; k++) if (s.id[(y + v + k | 0) * LW + (x + u * w * .8 | 0)]) s.set(x + u * w * .8, y + v + k, rk[1 + (i & 1) * 2]); }
        s.ball(x, y + 1, w, w * .13 + 2, gr, { noline: 1 }); for (let i = 0; i < w / 7; i++) { const u = (hash2(i, w) * 2 - 1) * w * .75, q = 5 + hash2(i, 8) * w * .13; s.limb(x + u, y, 1.4, x + u, y - q, 1.2, rk, { noline: 1 }); foliage(s, x + u, y - q - 3, q, q * .8, i % 3 ? gr : ramp('#8c5ca0 #c07cb0 #eca4c0 #ffd0d8 #fff0ec'), i + x); }
        if (w > 40) { s.poly([x - 6, y - 2, x - 5, y - w * .5, x + 9, y - w * .5, x + 10, y - 2], rk, { bevel: 4 }); s.poly([x - 9, y - w * .5, x + 2, y - w * .85, x + 13, y - w * .5], ramp('#8c4c7c #b8607c #e48888 #fcb8a0 #ffe4c0'), { bevel: 5 }); s.set(x + 2, y - w * .32, hex('#fff4b0')); s.set(x + 2, y - w * .32 + 1, hex('#fff4b0')); }
      }
    }); BG.falls = [[178, 92, 74], [548, 62, 110], [488, 64, 104]];
  }, () => { BG.hill = forest(150, ramp('#2a7088 #348a8c #50a890 #7cc894 #b0e4a0 #dcf8bc'), 12, 70, 13, 46); },
  () => { BG.wood = forest(170, ramp('#0c3a52 #125460 #1c7464 #34985c #62bc58 #a4dc68'), 31, 60, 24, 44); });
  /* grotte */
  V.push(() => {
    BG.sky1 = skyStrip('#080620 #0e0c36 #14184e #18306c #1c4c86 #1a3c74 #0e1440');
    const rk = (h, rp, seed, up, dn, sc) => layer(h, s => {
      for (let x = 0; x < LW; x++) {
        const spike = (o, a) => { let v = 0; for (let k = 0; k < 3; k++) { const p = sc / (k + 1), u = x / p + o + k * 7, n = LW / p, i = Math.floor(u), f = u - i, q = hash2(((i % n) + n) % n | 0, o + k); v = Math.max(v, a * q * q * Math.pow(1 - Math.abs(f - .5) * 2, 1.7) / (1 + k * .6)); } return v; };
        const t = up * (.35 + fbm(x / 64, seed, 3, 16) * .5) + spike(seed, up), b = h - dn * (.3 + fbm(x / 64, seed + 5, 3, 16) * .6) - spike(seed + 3, dn * .9);
        for (let y = 0; y < h; y++) if (y < t || y > b) { const e = y < t ? t - y : y - b; let v = .75 - e / 60 + (TXS[1][(y & 255) * TX + (x & 255)] - .5) * .9; if (e < 1.5) v = .95; s.d[y * LW + x] = pick(rp, clamp(v, 0, .99), x, y); }
      }
    });
    TXS ||= [texStone(5, 32, 0), texStone(11, 32, 1), texBrick()];
    BG.cv0 = rk(360, ramp('#142a62 #18387a #1e4a8e #2a62a4 #3c80bc'), 3, 110, 100, 128);
    BG.cv1 = rk(400, ramp('#0e1444 #141c58 #1c286c #283882 #3a4e9c'), 17, 90, 90, 128);
  }, () => {
    BG.cr = layer(130, s => { const pals = [mixramp(C.cyan, '#1a4a88', .4), mixramp(C.pink, '#1a3c80', .42), mixramp(C.moon, '#1a3c80', .4)]; for (let i = 0; i < 9; i++) { const x0 = 60 + i * 112 + hash2(i, 5) * 40; for (let k = 0; k < 6; k++) { const h = 26 + hash2(i, k) * 74, w = 4 + hash2(k, i) * 6, x = x0 + (k - 2.5) * 9, t = (k - 2.5) * .15, X = x + h * t; s.poly([x - w, 130, X - w, 130 - h * .8, X, 130 - h, X + w, 130 - h * .8, x + w, 130], pals[(i + (k & 1)) % 3], { flat: .42 }); s.poly([x - w, 130, X - w, 130 - h * .8, X, 130 - h, X - w * .2, 130 - h * .75, x - w * .2, 130], pals[(i + (k & 1)) % 3], { flat: .74, noline: 1 }); } } });
    BG.ray = (() => { const s = new Surf(220, 360); for (let y = 0; y < 360; y++) for (let x = 0; x < 220; x++) { const c = 60 + y * .28, w = 14 + y * .11, u = Math.abs(x - c) / w, u2 = Math.abs(x - c - 44 - y * .06) / (w * .4); const v = Math.max(1 - u, (1 - u2) * .8) * (1 - y / 360); const k = Math.floor(v * 4 + bay(x, y)); if (k > 0) s.d[y * 220 + x] = mixc(hex('#000000'), hex('#3c84a8'), k / 5); } return s.canvas(); })();
  });
  /* crépuscule */
  V.push(() => {
    BG.sky2 = skyStrip('#241454 #3c1c70 #6c2880 #ac3c80 #e45c70 #fc8c5c #ffc060 #ffe890');
    BG.sun = (() => { const s = new Surf(120, 120); for (let y = 0; y < 120; y++) for (let x = 0; x < 120; x++) { const d = Math.hypot(x - 59.5, y - 59.5); if (d < 44) s.d[y * 120 + x] = pick(ramp('#ff9c50 #ffc45c #ffe47c #fff8b8 #ffffe4'), 1 - y / 104 + .1, x, y); else { const k = Math.floor((60 - d) / 16 * 2 + bay(x, y)); if (k > 0) s.d[y * 120 + x] = hex(k > 1 ? '#ffc870' : '#ffb468'); } } return s.canvas(); })();
    BG.cl2 = cloudLayer(170, ramp('#74305c #a03c68 #d0546c #f47c64 #ffac64 #ffdc88 #fff8c8'), 13, 5, 110, 148);
    BG.cl2b = cloudLayer(80, ramp('#c04c74 #e06870 #f88c68 #ffb870 #ffe090'), 23, 7, 60, 62);
  }, () => {
    BG.sea = (() => { const w = LW, h = 120, s = new Surf(w, h), rp = ramp('#4a1c5c #6c2868 #9c3c70 #d06070 #f89460 #ffd080 #fff8c0'); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = 1 + y * .09, v = .44 - y / h * .4 + (noise(x / (7 * p) , y / (1 + y * .02) , LW / (7 * p) | 0) - .5) * .62; s.d[y * w + x] = pick(rp, clamp(v, 0, .99), x, y); } return s.canvas(); })();
    BG.zig = layer(190, s => { // ziggourats et colonnes lointaines
      s.light(.5, -.5, .5); s.dith = .7; const rp = ramp('#5c2060 #7c2c68 #a84070 #d86470 #fc9c70 #ffd890'); const z = (x, w, n) => { for (let i = 0; i < n; i++) { const k = w * (1 - i / n * .82), y = 190 - i * 17; s.poly([x - k, y, x - k + 4, y - 18, x + k - 4, y - 18, x + k, y], rp, { bevel: 5, bias: -.12 }); for (let q = -k + 9; q < k - 8; q += 11) s.poly([x + q, y - 2, x + q, y - 11, x + q + 4, y - 11, x + q + 4, y - 2], rp, { flat: 0, noline: 1 }); } s.poly([x - 7, 190, x - 5, 190 - n * 17, x + 5, 190 - n * 17, x + 7, 190], rp, { bevel: 3 }); const t = 190 - n * 17; s.poly([x - w * .16, t, x - w * .16, t - 18, x + w * .16, t - 18, x + w * .16, t], rp, { bevel: 4 }); s.poly([x - w * .22, t - 18, x, t - 32, x + w * .22, t - 18], rp, { bevel: 4 }); s.set(x, t - 8, hex('#fff8b0')); s.set(x, t - 9, hex('#fff8b0')); };
      z(200, 92, 6); z(620, 130, 8); z(880, 66, 4); for (const [x, h] of [[60, 70], [330, 90], [360, 60], [430, 104], [770, 84], [980, 96]]) { s.limb(x, 190, 6, x, 190 - h, 5, rp, { bias: -.1 }); s.poly([x - 9, 190 - h, x + 9, 190 - h, x + 9, 184 - h, x - 9, 184 - h], rp, { bevel: 2 }); }
    });
  }, () => { BG.jun = forest(150, ramp('#34104c #50184f #7c2850 #b4444c #e87848 #ffbc60'), 44, 64, 20, 46); },
  () => { // premier plan flou : silhouettes
    const sil = (col, seed, kind) => layer(90, s => { const c = hex(col), c2 = mixc(c, hex('#000000'), .35), pal = [c2, c2, c2, c]; const r = rng(seed); for (let i = 0; i < 2; i++) { const x0 = 160 + i * 540 + r() * 90; if (kind) { for (let k = 0; k < 6; k++) { const x = x0 + (k - 3) * 15, h = 24 + r() * 44; s.poly([x - 9, 90, x - 4 + (k - 3) * 2, 90 - h, x + 10, 90], pal, { bevel: 8, noline: 1 }); } } else for (let k = 0; k < 13; k++) { const a = -2.9 + k * .22, l = 40 + r() * 36; let x = x0, y = 96, b = a; for (let q = 0; q < l; q += 3) { x += Math.cos(b) * 3; y += Math.sin(b) * 3; b += (Math.cos(a) > 0 ? 1 : -1) * .05; s.ball(x, y, 2 + Math.sin(q / l * 3.14) * 7, 2 + Math.sin(q / l * 3.14) * 2.6, pal, { rot: b, noline: 1 }); } } } });
    BG.fg = [sil('#0c4048', 3, 0), sil('#120e38', 7, 1), sil('#3c1240', 11, 0)];
  });
  return V;
}
