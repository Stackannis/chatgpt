/* Police bitmap 5×7 (épaissie, dégradée, contourée) et logo. */
'use strict';
const GL = {
  0: '3E5149453E', 1: '00427F4000', 2: '4261514946', 3: '2141454B31', 4: '1814127F10', 5: '2745454539', 6: '3C4A494930', 7: '0171090503', 8: '3649494936', 9: '064949291E',
  A: '7E1111117E', B: '7F49494936', C: '3E41414122', D: '7F4141413E', E: '7F49494941', F: '7F09090901', G: '3E4149497A', H: '7F0808087F', I: '00417F4100', J: '2040413F01', K: '7F08142241', L: '7F40404040', M: '7F020C027F', N: '7F0408107F', O: '3E4141413E', P: '7F09090906', Q: '3E4151215E', R: '7F09192946', S: '4649494931', T: '01017F0101', U: '3F4040403F', V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0708700807', Z: '6151494543',
  '!': '00005F0000', "'": '0000030000', '.': '0060600000', ',': '0050300000', ':': '0036360000', '-': '0808080808', '/': '2010080402', '?': '0201510906', '+': '08083E0808', '(': '001C224100', ')': '0041221C00', '%': '2313086462', '×': '0014081400',
};
const ACC = { É: ['E', '..#', '.#.'], È: ['E', '#..', '.#.'], Ê: ['E', '.#.', '#.#'], À: ['A', '#..', '.#.'], Â: ['A', '.#.', '#.#'], Ô: ['O', '.#.', '#.#'], Û: ['U', '.#.', '#.#'], Ù: ['U', '#..', '.#.'], Î: ['I', '.#.', '#.#'], Ç: ['C', 'c'] };
const FC = {}, FPAL = { w: ramp('#ffffff #fff6dc #f0d8b0'), g: ramp('#fff4a4 #fcc434 #e08824'), c: ramp('#d8fff4 #6cf0d8 #22b0a8'), r: ramp('#ffc0a8 #f45c48 #c02c40') };
function glyph(ch, pal, k) {
  const key = ch + pal + k; if (FC[key]) return FC[key]; const a = ACC[ch], b = GL[a ? a[0] : ch]; const s = new Surf(8 * k + 2, 12 * k + 2); s.ox = 1; s.oy = 1;
  const px = (x, y) => { for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) s.set(x * k + i, (y + 3) * k + j, FPAL[pal][y < 2 ? 0 : y < 5 ? 1 : 2]); };
  if (b) for (let x = 0; x < 5; x++) { const v = parseInt(b.substr(x * 2, 2), 16); for (let y = 0; y < 7; y++) if (v >> y & 1) { px(x, y); px(x + 1, y); } }
  if (a) { if (a[1] === 'c') { px(2, 7); px(3, 8); } else for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) if (a[1 + j][i] === '#') { px(i + 1, j - 3); px(i + 2, j - 3); } }
  s.outline(INK); return FC[key] = s.canvas();
}
const textW = (t, k = 1) => t.length * 7 * k;
function text(g, t, x, y, { pal = 'w', k = 1, al = 0, wave = 0 } = {}) {
  t = String(t).toUpperCase(); x = Math.round(x - textW(t, k) * al); y = Math.round(y);
  for (let i = 0; i < t.length; i++) if (t[i] !== ' ') g.drawImage(glyph(t[i], pal, k), x + i * 7 * k - 1, y - 3 * k - 1 + (wave ? Math.round(Math.sin(wave + i * .5) * 1.6) : 0));
}
function wrap(t, max) { const o = ['']; for (const w of t.split(' ')) { if ((o[o.length - 1] + ' ' + w).length * 7 > max && o[o.length - 1]) o.push(w); else o[o.length - 1] += (o[o.length - 1] ? ' ' : '') + w; } return o; }
function makeLogo() {
  const s = new Surf(214, 92); s.oy = 10; s.ox = 8; const G = ramp('#7a1c1c #b03418 #e4602a #fc9c34 #ffd452 #fff6b0 #ffffff');
  const L2 = [ // lettres sculptées
    (x, y) => { s.poly([x, y, x + 25, y, x + 38, y + 9, x + 38, y + 22, x + 30, y + 31, x + 42, y + 56, x + 25, y + 56, x + 16, y + 35, x + 15, y + 56, x, y + 56], G, { bevel: 8, dith: .6 }); s.poly([x + 15, y + 12, x + 23, y + 12, x + 24, y + 22, x + 15, y + 23], [INK, INK], { flat: 0 }); },
    (x, y) => { s.ball(x + 24, y + 28, 25, 29, G, { dith: .6 }); s.ball(x + 24, y + 28, 11.5, 14, [INK, INK, INK], {}); s.ball(x + 24, y + 28, 10, 12.5, C.cyan, { noline: 1 }); s.poly([x + 18, y + 34, x + 17, y + 24, x + 24, y + 16, x + 31, y + 24, x + 30, y + 34, x + 24, y + 38], C.gold, { bevel: 6 }); },
    (x, y) => { s.poly([x, y, x + 15, y, x + 15, y + 36, x + 20, y + 42, x + 26, y + 36, x + 26, y, x + 41, y, x + 41, y + 40, x + 30, y + 57, x + 11, y + 57, x, y + 40], G, { bevel: 8, dith: .6 }); },
    (x, y) => { s.poly([x, y, x + 17, y, x + 23, y + 15, x + 30, y, x + 47, y, x + 33, y + 28, x + 48, y + 57, x + 31, y + 57, x + 23, y + 41, x + 15, y + 57, x - 2, y + 57, x + 13, y + 28], G, { bevel: 8, dith: .6 }); }];
  s.light(-.3, -.8, .5); for (let k = 0; k < 7; k++) { const a = -.5 - k * .2, x = 176 + Math.cos(a) * 18, y = 24 + Math.sin(a) * 26; s.ball(x, y, 8 - k * .5, 8 - k * .5, (k >> 1) & 1 ? P.cream : P.fur, { noline: k & 1 }); }
  L2[0](2, 12); L2[1](44, 12); L2[2](96, 12); L2[3](140, 12); s.outline(INK); s.outline(hex('#fff6dc')); s.outline(INK); return s.canvas();
}
