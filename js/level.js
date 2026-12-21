/* Géométrie du niveau : un masque de collision au pixel près + la liste des objets. */
'use strict';
const WW = 6400, WH = 640, CAVE0 = 2640, CAVE1 = 4340;
const mask = new Uint8Array(WW * WH);          // 0 vide, 1 solide
const solid = (x, y) => { x |= 0; y |= 0; return x < 0 || x >= WW ? 1 : y < 0 || y >= WH ? 0 : mask[y * WW + x]; };
const rect = (x, y, w, h, v = 1) => { for (let j = Math.max(0, y); j < Math.min(WH, y + h); j++) mask.fill(v, j * WW + x, j * WW + Math.min(WW, x + w)); };
const wob = x => Math.round((noise(x / 38, 3) - .5) * 5);
// sol dont la surface suit une courbe y0 → y1
const land = (x0, x1, y0, y1 = y0, to = WH, ez = smooth) => { for (let x = x0; x < x1; x++) { const t = (x - x0) / (x1 - x0), e = Math.min(1, (x - x0) / 14, (x1 - x) / 14), y = Math.round(y0 + (y1 - y0) * ez(t) + (y0 === y1 ? 0 : wob(x) * e)); for (let y2 = y; y2 < to; y2++) mask[y2 * WW + x] = 1; } };
const roof = (x0, x1, y0, y1 = y0) => { for (let x = x0; x < x1; x++) { const y = Math.round(lerp(y0, y1, smooth((x - x0) / (x1 - x0))) + (noise(x / 16, 9) - .5) * 22 + (noise(x / 5, 4) - .5) * 5); for (let j = 0; j < y; j++) mask[j * WW + x] = 1; } };

const L = { things: [], gems: [], water: [], hints: [], deco: [], spawn: [70, 478] };
const add = (type, x, y, o = {}) => L.things.push({ type, x, y, ...o });
const gem = (x, y) => L.gems.push({ x, y, on: true });
const gemLine = (x, y, n, dx = 20, dy = 0) => { for (let i = 0; i < n; i++) gem(x + i * dx, y + i * dy); };
const gemArc = (x0, x1, y, h, n) => { for (let i = 0; i < n; i++) { const t = i / (n - 1); gem(lerp(x0, x1, t), y - h * 4 * t * (1 - t)); } };

function buildLevel() {
  /* ——— 1. La prairie ——— */
  land(0, 420, 480); land(420, 560, 480, 440); land(560, 700, 440); land(700, 820, 440, 480); land(820, 900, 480);
  land(970, 1150, 480); land(1150, 1330, 480, 370); land(1330, 1420, 370); land(1420, 1760, 370, 520); land(1760, 1860, 520, 470, WH, t => t * t);
  land(1980, 2250, 470); land(2420, CAVE0, 480);
  L.hints.push([0, 300, 'move'], [330, 640, 'jump'], [840, 960, 'double'], [1010, 1130, 'dash'], [2700, 2860, 'dash2'], [2890, 3040, 'pound'], [3700, 3880, 'wall'], [4990, 5110, 'cannon']);
  add('sign', 118, 480); gemLine(180, 456, 4); add('crate', 336, 464); add('crate', 352, 464); add('crate', 352, 448, { gift: 'gem' });
  gemArc(430, 560, 420, 26, 6); add('beetle', 640, 440, { r: 50 }); gemLine(715, 420, 5, 20, 8);
  add('plat', 600, 372, { skin: 'wood' }); add('crate', 584, 350, { gift: 'heart' }); add('crate', 600, 350, { gift: 'gem' }); gemLine(670, 340, 3);
  gemArc(890, 980, 452, 42, 5);
  for (let i = 0; i < 3; i++) add('crate', 1048, 464 - i * 16, { gift: 'gem' }); add('crate', 1064, 464, { gift: 'gem' }); add('crate', 1064, 448, { gift: 'gem' });
  add('beetle', 1110, 480, { r: 24 });
  gemLine(1180, 442, 4, 30, -20); add('sign', 1405, 370);
  add('beetle', 1545, 415, { r: 16 }); add('beetle', 1620, 460, { r: 16 }); add('beetle', 1690, 500, { r: 16 }); gemLine(1450, 356, 5, 30, 12);
  gemArc(1850, 1996, 440, 62, 7);
  // route haute : du sommet de la colline vers la première pierre de lune
  add('plat', 1290, 292, { skin: 'wood' }); add('plat', 1190, 236, { skin: 'wood', mx: 34, sp: .012 }); add('plat', 1070, 200, { skin: 'wood' }); add('moon', 1056, 172, { n: 0 }); gemLine(1085, 178, 2, 16); gemLine(1270, 270, 3);
  add('hornet', 1990 + 80, 410, { r: 40 }); add('shroom', 2150, 470); gemLine(2150, 390, 5, 0, -20); add('plat', 2222, 300, { skin: 'wood' }); add('plat', 2310, 268, { skin: 'wood' }); gemLine(2204, 278, 3); gemLine(2292, 246, 3); add('heart', 2400, 300);
  add('plat', 2335, 455, { skin: 'wood', mx: 52, sp: .017 }); add('hornet', 2335, 390, { r: 50 }); gemLine(2290, 430, 5);
  add('plant', 2520, 480); add('lamp', 2590, 480);
  L.water.push({ x0: 896, x1: 974, y: 584, c: 0 }, { x0: 1856, x1: 1984, y: 584, c: 0 }, { x0: 2246, x1: 2424, y: 584, c: 0 });

  /* ——— 2. La grotte de cristal ——— */
  roof(CAVE0, 2900, 392, 440); roof(2900, 3060, 440); roof(3060, 3220, 440, 250); roof(3220, 3680, 250, 230); roof(3680, 3764, 230, 300);
  land(CAVE0, 2900, 480, 545); land(2900, 3060, 545); land(3060, 3210, 545, 540);
  rect(2904, 562, 176, 62, 0); for (let x = 2904; x < 3080; x++) { const e = Math.min(x - 2904, 3080 - x); if (e < 14) rect(x, 562, 1, 14 - e, 1); }
  rect(2960, 545, 32, 17, 0); add('crack', 2960, 545); add('crack', 2976, 545); add('moon', 3052, 600, { n: 1 }); gemLine(2925, 606, 6); gemLine(2925, 588, 3); add('heart', 2918, 612);
  add('crab', 2790, 505, { r: 34 }); gemLine(2850, 520, 5); add('crab', 3120, 543, { r: 36 }); gemArc(3080, 3180, 510, 24, 5);
  L.water.push({ x0: 3206, x1: 3684, y: 600, c: 1 });
  land(3334, 3388, 536); land(3524, 3568, 520); add('drop', 3272, 536, { skin: 'gem' }); gemLine(3252, 510, 3); add('fish', 3310, 640, { h: 175 });
  add('plat', 3456, 530, { skin: 'gem', mx: 32, sp: .02 }); add('fish', 3424, 640, { h: 185, t: 50 }); gemArc(3400, 3512, 500, 34, 6); add('hornet', 3546, 440, { r: 26 });
  add('plat', 3624, 500, { skin: 'gem', my: 44, sp: .02 }); add('fish', 3664, 640, { h: 170, t: 80 }); gemLine(3624, 470, 4, 0, -20);
  add('plat', 3440, 420, { skin: 'gem' }); add('plat', 3345, 380, { skin: 'gem', mx: 20, sp: .015 }); gemLine(3420, 398, 3); gemLine(3318, 352, 4, 18); add('heart', 3345, 335);
  land(3680, 3870, 540);
  roof(3764, 3800, 300); rect(3764, 200, 36, 270); rect(3870, 300, CAVE1 - 3870, WH - 300); gemLine(3835, 500, 9, 0, -25);
  roof(3800, 4000, 196, 170); roof(4000, CAVE1, 170, 205); add('lamp', 3926, 300);
  add('spike', 4030, 300, { n: 3 }); gemArc(4000, 4110, 272, 34, 6); add('crab', 4160, 300, { r: 36 }); add('hornet', 4230, 240, { r: 40 }); add('crate', 4264, 284, { gift: 'gem' }); add('crate', 4264, 268, { gift: 'heart' }); gemLine(4290, 278, 3);

  /* ——— 3. Les ruines du crépuscule ——— */
  rect(CAVE1, 300, 220, WH - 300); add('plant', 4500, 300, { face: -1 }); gemLine(4380, 276, 4);
  add('drop', 4606, 296, { skin: 'stone' }); add('drop', 4684, 280, { skin: 'stone' }); add('drop', 4762, 296, { skin: 'stone' }); gemLine(4590, 262, 3, 16); gemLine(4668, 246, 3, 16); gemLine(4746, 262, 3, 16); add('hornet', 4684, 220, { r: 60 });
  rect(4806, 320, 204, WH - 320); rect(4870, 304, 140, 16); rect(4934, 288, 76, 16); rect(4966, 272, 44, 16);
  add('beetle', 4838, 320, { r: 18 }); add('spike', 4902, 304, { n: 1 }); add('crate', 4950, 272, { gift: 'gem' }); gemLine(4830, 290, 4, 32, -14);
  // fleurs-canons
  const shot = (x, y, a, pw, t0, t1, n) => { for (let i = 0; i < n; i++) { const t = lerp(t0, t1, i / (n - 1)); gem(x + Math.cos(a) * pw * t, y + Math.sin(a) * pw * t + .08 * t * t); } };
  add('cannon', 5072, 222, { a: -.66, pw: 7.5 }); shot(5072, 222, -.66, 7.5, 7, 34, 7);
  add('cannon', 5310, 178, { a: -.78, sweep: .5, sp: .03, pw: 7 }); add('moon', 5374, 82, { n: 2 }); shot(5310, 178, -.32, 7, 7, 28, 6);
  add('cannon', 5540, 196, { a: -.5, pw: 5 }); shot(5540, 196, -.5, 5, 8, 50, 7);
  rect(5650, 330, 750, WH - 330); rect(5650, 330, 22, 1, 0);
  add('lamp', 5724, 330); add('heart', 5776, 306); add('heart', 5796, 306); add('sign', 5830, 330);
  rect(5870, 0, 26, 236); rect(6374, 0, 26, 330); // porte et mur du fond
  L.boss = { x0: 5896, x1: 6374, y: 330 };
}
