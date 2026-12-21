/* Boucle, caméra, rendu des plans, ATH, écrans et mise à l'échelle responsive. */
'use strict';
const S = {}, cv = document.getElementById('cv'), g = cv.getContext('2d', { alpha: false }), cam = { x: 0, y: 0, w: 384, h: 224 };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const best = (() => { try { return JSON.parse(localStorage.rouxBest || 'null'); } catch { return null; } })();
const G = {
  mode: 'load', t: 0, hp: 3, gems: 0, moons: [], time: 0, hits: 0, deaths: 0, kills: 0, stop: 0, shake: 0, flash: 0, wiping: 0, wallL: 0, wallR: WW, msg: '', msgT: 0, pops: [], check: null, got: 0,
  begin() { Object.assign(this, { hp: 3, gems: 0, got: 0, moons: [false, false, false], time: 0, hits: 0, deaths: 0, kills: 0, check: null, wallL: 0, wallR: WW, msgT: 0, pops: [], endT: 0 }); if (this.dirty) { mask.set(this.mask0); } this.dirty = true; things = []; plats = []; parts.length = 0; Boss.on = Boss.hide = false; L.gems.forEach(q => q.on = true); for (const o of L.things) { const { type, x, y, ...r } = o; spawn(type, x, y, { ...r }); } this.total = L.gems.length; pl.reset(...L.spawn); this.snapCam(); },
  gem(x, y) { this.gems++; Snd.gem(this.got++); fx('star', x, y); if (this.gems % 100 === 0) { this.hp = Math.min(3, this.hp + 1); this.say('100 ambres : un cœur !'); Snd.heart(); } },
  say(m) { this.msg = m; this.msgT = 130; }, pop(x, y, s) { this.pops.push({ x, y, s, t: 45 }); },
  wipe(f) { if (this.wiping) return; this.wiping = 1; this.wf = f; },
  respawn(full) { if (full) { this.hp = 3; things = things.filter(e => !e.tmp); for (const o of things) if (o.enemy && o.gone) o.gone = false; if (Boss.on) { Boss.on = false; plats = plats.filter(p => !Boss.hands.includes(p)); this.wallL = 0; this.wallR = WW; rect(5880, 236, 16, 94, 0); } for (const o of L.things) if (o.type === 'heart' && !things.some(e => e.type === 'heart' && !e.gone && e.x === o.x) && this.check && o.x > this.check[0]) spawn('heart', o.x, o.y); } const [x, y] = this.check || L.spawn; pl.reset(x, y); pl.inv = 60; for (const e of things) e.revive?.(); this.snapCam(); this.music(true); },
  zone() { const x = cam.x + cam.w / 2; return x < CAVE0 + 230 ? 0 : x < CAVE1 - 210 ? 1 : 2; },
  music() { Snd.play(Boss.on ? (Boss.dead ? null : 'gardien') : ['prairie', 'grotte', 'ruines'][this.mode === 'title' ? 0 : this.zone()]); },
  camGoal() { const lx = Boss.on ? 0 : pl.dir * cam.w * .07 + clamp(pl.vx, -5, 5) * 9; let x = pl.x + lx - cam.w / 2, y = pl.y - cam.h * (G.tall ? .74 : .66); if (Boss.on) { const w = this.wallR - this.wallL; x = w + 40 < cam.w ? this.wallL + w / 2 - cam.w / 2 : clamp(x, this.wallL - 16, this.wallR + 16 - cam.w); y = Math.min(y, L.boss.y - cam.h * .8); } return [clamp(x, 0, WW - cam.w), clamp(y, 0, WH - cam.h)]; },
  snapCam() { [cam.x, cam.y] = this.camGoal(); cam.ty = cam.y; },
  camera() {
    const [x, y] = this.camGoal(); cam.x += clamp((x - cam.x) * .085, -8, 8); if (pl.ground || pl.st === 'cannon' || Boss.on || pl.fly || pl.wall) cam.ty = y; else if (y > cam.ty + 26) cam.ty = y - 26; else if (y < cam.ty - 54) cam.ty = y + 54; cam.y += clamp((cam.ty - cam.y) * (pl.vy > 4 ? .16 : .09), -7, 7); if (Math.abs(pl.x - cam.x - cam.w / 2) > cam.w * .42) cam.x += (pl.x - cam.x - cam.w / 2) * .06; cam.x = clamp(cam.x, 0, WW - cam.w); cam.y = clamp(cam.y, 0, WH - cam.h);
  },
  victory() { this.mode = 'win'; this.endT = 0; Snd.win(); const s = this.score(); try { const b = JSON.parse(localStorage.rouxBest || 'null'); if (!b || s.pts > b.pts) localStorage.rouxBest = JSON.stringify({ pts: s.pts, r: s.r, time: this.time }); } catch { } },
  score() { const m = this.moons.filter(Boolean).length, pts = this.gems * 100 + m * 5000 + Math.max(0, 14400 - this.time) + this.kills * 150 - this.hits * 700; return { pts: Math.max(0, pts), m, r: pts > 38000 ? 'S' : pts > 29000 ? 'A' : pts > 20000 ? 'B' : 'C' }; },
};

/* ————— affichage responsive : échelle entière en pixels physiques ————— */
function resize() {
  const W = innerWidth, H = innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 4), p = getComputedStyle(document.getElementById('probe')), sf = { t: parseFloat(p.paddingTop), b: parseFloat(p.paddingBottom), l: parseFloat(p.paddingLeft), r: parseFloat(p.paddingRight) };
  const tall = H > W * 1.15 && (In.st.touch || W < 620); document.body.classList.toggle('tall', tall);
  const vh = tall ? Math.min(Math.round(H * .64), Math.round(W * 1.3)) : H, dw = W * dpr, dh = vh * dpr;
  let k = tall ? dw / 262 : Math.min(dh / 212, dw / 330); k = k < 2.2 ? Math.max(1, Math.floor(k * 2) / 2) : Math.floor(k); if (dw / k > 512) k = Math.min(Math.ceil(dw / 512), Math.max(1, Math.floor(dh / 176)));
  cam.w = Math.min(560, Math.ceil(dw / k)); cam.h = Math.min(400, Math.ceil(dh / k)); cv.width = cam.w; cv.height = cam.h; const cw = cam.w * k / dpr, ch = cam.h * k / dpr;
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cv.style.left = Math.round(Math.max(0, (W - cw) / 2) * dpr) / dpr + 'px'; cv.style.top = (tall ? 0 : Math.max(0, (vh - ch) / 2)) + 'px'; G.sf = { t: Math.ceil(sf.t * dpr / k), l: Math.ceil(sf.l * dpr / k), r: Math.ceil(sf.r * dpr / k) }; G.kk = k / dpr; G.tall = tall;
  document.getElementById('panel').style.height = Math.max(0, H - vh) + 'px';
  In.layout(tall ? { x: 0, y: vh, w: W, h: H - vh - sf.b, tall } : { x: sf.l, y: 0, w: W - sf.l - sf.r, h: H - sf.b, tall }); g.imageSmoothingEnabled = false; if (G.mode !== 'load') { G.snapCam(); G.mode !== 'play' && render(); }
}

/* ————— plans ————— */
const tmp = mkCanvas(560, 150), tg = tmp.getContext('2d');
const loop = (im, ox, y) => { let x = -(((ox % LW) + LW) % LW) | 0; y |= 0; for (; x < cam.w; x += LW) g.drawImage(im, x, y); };
const under = (y, c) => { if (y < cam.h) { g.fillStyle = c; g.fillRect(0, y | 0, cam.w, cam.h - y + 1); } };
const sky = im => { for (let x = 0; x < cam.w; x += 32) g.drawImage(im, 0, 0, 32, 420, x, 0, 32, Math.max(260, cam.h * 1.05) | 0); };
function glow(g, k, x, y) { const c = D.glow[k]; g.globalCompositeOperation = 'lighter'; g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2)); g.globalCompositeOperation = 'source-over'; }
const hz = (f, b) => cam.h * b - (cam.y + cam.h * .64 - 470) * f;
const BGD = [() => {
  const x = cam.x, t = G.t; sky(BG.sky0); loop(BG.cl0b, x * .02 + t * .04, hz(.05, .3) - 50); loop(BG.cl0, x * .05 + t * .07, hz(.07, .5) - 140); loop(BG.mt0, x * .1, hz(.1, .6) - 140); under(hz(.1, .6) + 70, '#b8e4f0');
  const iy = hz(.16, .4) - 110, ix = -((x * .18) % LW); loop(BG.isl, x * .18, iy); for (const [fx0, fy, fl] of BG.falls) for (const o of [0, LW]) { const X = fx0 + ix + o | 0; if (X < -8 || X > cam.w + 8) continue; for (let j = 0; j < fl; j++) { const w = 3 + j * .05, v = (j * 1.3 - t * 1.1) & 15; g.globalAlpha = 1 - j / fl * .9; g.fillStyle = v < 5 ? '#ffffff' : v < 10 ? '#d8f4ff' : '#a8dcf4'; g.fillRect(X - w / 2 | 0, iy + fy + j | 0, w | 0, 1); } g.globalAlpha = 1; }
  loop(BG.hill, x * .28, hz(.24, .66) - 50); under(hz(.24, .66) + 99, '#2a7088'); loop(BG.wood, x * .46, hz(.4, .8) - 48); under(hz(.4, .8) + 121, '#0c3a52');
}, () => {
  const x = cam.x, y = cam.y; sky(BG.sky1); loop(BG.cv0, x * .12, -30 - (y - 200) * .1); loop(BG.cr, x * .22, cam.h - 118 - (y - 330) * .16); under(cam.h + 11 - (y - 330) * .16, '#142a62'); loop(BG.cv1, x * .36, cam.h * .5 - 200 - (y - 330) * .24); under(cam.h * .5 + 200 - (y - 330) * .24, '#0e1444');
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const X = i * 330 + 60 - (x * .25 % 330); g.globalAlpha = .6 + Math.sin(G.t / 50 + i) * .25; g.drawImage(BG.ray, X | 0, 0); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 26; i++) { const a = hash2(i, 1) * 600 - x * (.2 + hash2(i, 3) * .5) + Math.sin(G.t / 60 + i) * 12, b = hash2(i, 2) * 400 - G.t * .12 * (1 + hash2(i, 4)); if (Math.sin(G.t / 24 + i * 2) > 0) { g.fillStyle = i & 1 ? '#7cf4d4' : '#ffa0dc'; g.fillRect(((a % cam.w) + cam.w) % cam.w | 0, ((b % cam.h) + cam.h) % cam.h | 0, 1 + (i % 5 === 0), 1 + (i % 5 === 0)); } }
}, () => {
  const x = cam.x, t = G.t, H = hz(.12, .62) + 22 | 0; g.drawImage(BG.sky2, 0, 0, 32, 420, 0, 0, cam.w, Math.max(200, H)); for (let i = 0; i < cam.w; i += 32) g.drawImage(BG.sky2, 0, 0, 32, 420, i, H - 400, 32, 420);
  for (let i = 0; i < 34; i++) { const Y = hash2(i, 9) * H * .42; if ((t / 20 + i * 3 | 0) % 9) { g.fillStyle = '#ffd8f0'; g.fillRect(hash2(i, 7) * cam.w | 0, Y | 0, 1, 1); } }
  const sx = cam.w * .62 - (x - 5200) * .012 | 0; g.drawImage(BG.sun, sx - 60, H - 74); loop(BG.cl2b, x * .02 + t * .03, H - 190); loop(BG.cl2, x * .045 + t * .05, H - 172); loop(BG.zig, x * .09, H - 186);
  const n = Math.min(120, cam.h - H + 2); for (let j = 0; j < n; j += 2) { const o = x * (.09 + j * .0035) + Math.sin(t / 22 + j * .35) * (1 + j * .05) + t * .1; let X = -(((o % LW) + LW) % LW) | 0; for (; X < cam.w; X += LW) g.drawImage(BG.sea, 0, j, LW, 2, X, H + j, LW, 2); const w = 26 + j * .5 + Math.sin(t / 9 + j) * 9; if ((j + (t >> 3)) % 6 < 4) { g.fillStyle = j % 4 ? '#ffe47c' : '#fff8c0'; g.globalAlpha = Math.max(0, .75 - j / 130); g.fillRect(sx - w / 2 + Math.sin(j * 1.7 + t / 14) * 5 | 0, H + j, w | 0, 1); g.globalAlpha = 1; } } under(H + 118, '#4a1c5c');
  loop(BG.jun, x * .34, hz(.42, .92) - 34); under(hz(.42, .92) + 115, '#34104c');
}];

function water(w) {
  const x0 = Math.max(0, Math.floor(w.x0 - cam.x)), x1 = Math.min(cam.w, Math.ceil(w.x1 - cam.x)), y = Math.round(w.y - cam.y); if (x1 <= x0 || y >= cam.h) return; const W = x1 - x0, h = cam.h - y, t = G.t, wx = x0 + Math.round(cam.x);
  tg.drawImage(cv, x0, y - Math.min(y, 100), W, Math.min(y, 100), 0, 0, W, Math.min(y, 100)); const M0 = Math.min(y, 100);
  g.fillStyle = w.c ? '#0c2c68' : '#1c6cae'; g.fillRect(x0, y, W, h); g.save(); g.beginPath(); g.rect(x0, y, W, h); g.clip(); g.globalAlpha = .5;
  for (let j = 0; j < h && j * 1.5 < M0 - 1; j++) g.drawImage(tmp, 0, M0 - 1 - j * 1.5 | 0, W, 1, x0 + Math.round(Math.sin(t / 11 + j * .55) * (1 + j * .06)), y + j, W, 1); g.globalAlpha = 1;
  for (let j = 3; j < h; j += 5) for (let i = -(wx % 24) - 24; i < W; i += 24) { const s = Math.sin((wx + i) * .7 + j * 2.1 + t / 26); if (s > .35) { g.fillStyle = w.c ? '#38a0dc' : '#7cd4f8'; g.fillRect(x0 + i + (j * 7 % 24) + Math.sin(t / 30 + j) * 4 | 0, y + j, s * 11 | 0, 1); } }
  for (let i = 0; i < W; i++) { const q = Math.round(Math.sin((wx + i) * .09 + t / 13) * 1.2 + Math.sin((wx + i) * .21 - t / 17) * .7); g.fillStyle = w.c ? '#1c6cb4' : '#4cb4ec'; g.fillRect(x0 + i, y + q, 1, 4); g.fillStyle = w.c ? '#a0f4ff' : '#ffffff'; g.fillRect(x0 + i, y + q, 1, 1); } g.restore();
}
function fall(x, y0, y1, w) { const X = Math.round(x - cam.x), Y = Math.round(y0 - cam.y), h = y1 - y0; if (X < -w || X > cam.w + w) return; for (let i = -w; i < w; i++) { const n = hash2(i, 3) * 40, e = Math.abs(i) > w - 3; for (let j = Math.max(0, -Y); j < h && Y + j < cam.h; j += 4) { const v = (j - G.t * 3.2 + n & 31); g.fillStyle = e ? '#a0f4ff' : v < 6 ? '#d8fcff' : v < 14 ? '#60c8f0' : v < 24 ? '#2c84cc' : '#1c5cac'; g.fillRect(X + i, Y + j, 1, 4); } } for (let i = 0; i < 9; i++) { const a = G.t / 6 + i * 1.3; g.fillStyle = i & 1 ? '#ffffff' : '#a0f4ff'; g.fillRect(X - w - 3 + i * (w * 2 + 4) / 8 | 0, y1 - cam.y - Math.abs(Math.sin(a)) * 6 | 0, 4, 3); } }

function render() {
  const t = G.t, ox = cam.x, oy = cam.y; if (G.shake > 0 && !calm) { cam.x += (Math.random() - .5) * G.shake; cam.y += (Math.random() - .5) * G.shake; } cam.x = Math.round(clamp(cam.x, 0, WW - cam.w)); cam.y = Math.round(clamp(cam.y, 0, WH - cam.h));
  BGD[G.zone()]();
  if (cam.x > 3000 && cam.x < 3700) { fall(3300, 238, 600, 11); fall(3600, 226, 600, 7); }
  const c0 = cam.x / CH | 0, c1 = (cam.x + cam.w - 1) / CH | 0; for (let i = c0; i <= c1; i++) if (chunks[i]) g.drawImage(chunks[i], i * CH - cam.x, -cam.y);
  g.save(); g.translate(-cam.x, -cam.y); const vis = (x, m = 60) => x > cam.x - m && x < cam.x + cam.w + m;
  for (const q of L.torches) if (vis(q.x)) { glow(g, 'warm', q.x, q.y - 26); D.torch.draw(g, 's', t / 5 + q.x, q.x, q.y); }
  for (const o of L.deco) if (o.glow && vis(o.x)) { g.globalAlpha = .55 + Math.sin(t / 30 + o.x) * .25; glow(g, o.glow, o.x, o.y - 22); g.globalAlpha = 1; }
  for (const e of things) if (!e.gone && !e.enemy && vis(e.x)) e.draw(g);
  for (const q of L.gems) if (q.on && vis(q.x, 12)) S.gem.draw(g, 'spin', t / 6 + q.x * .05, q.x, q.y);
  Boss.draw(g); for (const e of things) if (!e.gone && e.enemy && vis(e.x)) e.draw(g);
  for (const q of ghosts) { g.globalAlpha = q.t / 18; S.hero.draw(g, q.an, q.f, q.x, q.y + 1, q.l); } g.globalAlpha = 1; pl.draw(g); drawParts(g);
  for (const q of L.tufts) { if (q.x < cam.x - 12) continue; if (q.x > cam.x + cam.w + 12) break; const n = Math.abs(q.x - pl.x) < 14 && Math.abs(q.y - pl.y) < 10 ? Math.abs(pl.vx) * t * .25 : 0; D.tuft.draw(g, q.k, t / 13 + q.p + n, q.x, q.y); }
  g.restore(); for (const w of L.water) water(w);
  if (cam.w > 300 || G.mode === 'title') loop(BG.fg[G.zone()], cam.x * 1.4, cam.h - 46 - (cam.y - (WH - cam.h)) * .5 * (G.zone() === 2 ? 0 : 1));
  for (const q of G.pops) text(g, q.s, q.x - cam.x, q.y - cam.y - (45 - q.t) * .5, { pal: 'g', al: .5 });
  if (G.flash > 0 && !calm) { g.globalAlpha = Math.min(1, G.flash / 12); g.fillStyle = '#fff'; g.fillRect(0, 0, cam.w, cam.h); g.globalAlpha = 1; }
  hud(); if (G.wiping) iris(); cam.x = ox; cam.y = oy;
}
function iris() { const k = G.wiping < 22 ? 1 - G.wiping / 22 : (G.wiping - 26) / 22, r = Math.max(0, k) * Math.hypot(cam.w, cam.h) * .62, x = clamp(pl.x - cam.x, 0, cam.w), y = clamp(pl.y - 14 - cam.y, 0, cam.h); g.fillStyle = '#1a0e2c'; for (let j = 0; j < cam.h; j++) { const d = r * r - (j - y) ** 2, h = d > 0 ? Math.round(Math.sqrt(d)) : 0; if (!h) g.fillRect(0, j, cam.w, 1); else { g.fillRect(0, j, Math.max(0, x - h), 1); g.fillRect(x + h, j, cam.w, 1); } } }
const clock = f => { const s = f / 60 | 0; return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
const HINT = { move: ['Glisse le pouce gauche pour courir', 'Flèches ou ZQSD pour courir'], jump: ['Touche à droite pour sauter', 'Espace pour sauter. Appui long : plus haut'], double: ['Retouche en l\'air : double saut', 'Espace en l\'air : double saut'], dash: ['Bouton bleu : dash. Il brise les caisses', 'X ou Maj : dash. Il brise les caisses'], dash2: ['Carapace pointue : dash obligatoire', 'Carapace pointue : dash obligatoire'], pound: ['En l\'air, glisse vers le bas : plongeon', 'Bas en l\'air : plongeon'], wall: ['Contre un mur, saute encore et encore', 'Contre un mur, saute encore et encore'], cannon: ['Saute dans la fleur, puis touche pour tirer', 'Saute dans la fleur, puis Espace pour tirer'] };
function box(x, y, w, h) { g.fillStyle = '#1a0e2c'; g.fillRect(x - 2, y, w + 4, h); g.fillRect(x, y - 2, w, h + 4); g.fillStyle = '#fcc434'; g.fillRect(x, y - 1, w, h + 2); g.fillRect(x - 1, y, w + 2, h); g.fillStyle = '#3c1c50'; g.fillRect(x, y, w, h); }
function hud() {
  const { t: ty, l } = G.sf, t = G.t;
  if (G.mode === 'title') {
    const y = cam.h * .1 + ty + Math.sin(t / 30) * 2; g.drawImage(S.logo, (cam.w - 214) / 2 | 0, y | 0); text(g, 'et le Gardien d\'ambre', cam.w / 2, y + 96, { al: .5, pal: 'g' });
    if (t % 64 < 44) text(g, In.st.touch ? 'Touche l\'écran' : 'Espace pour jouer', cam.w / 2, cam.h * .8, { al: .5 }); if (best) text(g, 'Record ' + best.r + '  ' + clock(best.time), cam.w / 2, cam.h * .8 + 18, { al: .5, pal: 'c' }); return;
  }
  const X = 8 + l, Y = 7 + ty; for (let i = 0; i < 3; i++) { if (i >= G.hp) g.globalAlpha = .32; S.heart.draw(g, 'beat', i === G.hp - 1 && G.hp === 1 ? t / 3 : 0, X + 9 + i * 18, Y + 9); g.globalAlpha = 1; }
  S.gem.draw(g, 'spin', t / 8, X + 9, Y + 29); text(g, G.gems, X + 20, Y + 25, { pal: 'g' }); for (let i = 0; i < 3; i++) { const u = X + 6 + i * 13, v = Y + 46; g.fillStyle = '#1a0e2c'; g.fillRect(u - 5, v - 3, 11, 7); g.fillRect(u - 3, v - 5, 7, 11); g.fillStyle = G.moons[i] ? '#c0ccff' : '#4c4262'; g.fillRect(u - 4, v - 2, 9, 5); g.fillRect(u - 2, v - 4, 5, 9); if (G.moons[i]) { g.fillStyle = '#fcc434'; g.fillRect(u - 1, v - 2, 3, 5); } }
  text(g, clock(G.time), X + 62, Y + 5);
  if (Boss.on && G.mode === 'play') { const top = In.st.touch && !G.tall, w = Math.min(180, top ? cam.w * .36 : cam.w - 60), x = (cam.w - w) / 2 | 0, y = top ? ty + 22 : cam.h - 20; text(g, 'Gardien d\'ambre', cam.w / 2, y - 12, { al: .5, pal: 'r' }); box(x, y, w, 7); g.fillStyle = '#d02c34'; g.fillRect(x + 1, y + 1, (w - 2) * Boss.bar / 6, 5); g.fillStyle = '#ffa078'; g.fillRect(x + 1, y + 1, (w - 2) * Boss.bar / 6, 2); }
  if (G.msgT > 0) text(g, G.msg, cam.w / 2, cam.h * .3, { al: .5, pal: 'c', wave: calm ? 0 : t / 6 });
  if (G.mode === 'play' && !Boss.on) { const h = L.hints.find(h => pl.x > h[0] && pl.x < h[1]); if (h) { const ls = wrap(HINT[h[2]][In.st.touch ? 0 : 1], Math.min(cam.w - 40, 270)), w = Math.max(...ls.map(q => textW(q))) + 14, y = G.tall ? cam.h - 16 - ls.length * 13 : Math.max(ty + 44, cam.h * .2) | 0; box((cam.w - w) / 2 | 0, y, w, ls.length * 13 + 6); ls.forEach((q, i) => text(g, q, cam.w / 2, y + 7 + i * 13, { al: .5 })); } }
  if (G.mode === 'win' && G.endT > 110) {
    const s = G.score(), e = G.endT - 110, w = Math.min(230, cam.w - 24), h = 132, x = (cam.w - w) / 2 | 0, y = Math.max(ty + 34, (cam.h - h) / 2 - 8) | 0; box(x, y, w, h); text(g, 'Niveau terminé', cam.w / 2, y + 9, { al: .5, pal: 'g' });
    [['Ambres', G.gems], ['Pierres de lune', s.m + '/3'], ['Temps', clock(G.time)], ['Coups reçus', G.hits]].forEach(([a, b], i) => { if (e > 20 + i * 16) { text(g, a, x + 10, y + 30 + i * 15); text(g, b, x + w - 10, y + 30 + i * 15, { al: 1, pal: 'c' }); } }); if (e > 96) { text(g, 'Rang', x + 10, y + 104); const k = e < 106 ? 4 : 3; text(g, s.r, x + 64, y + 97, { k, pal: s.r === 'S' ? 'g' : 'r' }); text(g, s.pts, x + w - 10, y + 104, { al: 1, pal: 'g' }); } if (e > 130 && t % 60 < 42) text(g, 'Rejouer', cam.w / 2, y + h + 8, { al: .5 });
  }
}

/* ————— boucle ————— */
function tick() {
  G.t++; In.poll(); if (G.flash > 0) G.flash--; if (G.shake > 0) G.shake = Math.max(0, G.shake - .7); if (G.msgT > 0) G.msgT--; G.pops = G.pops.filter(p => --p.t > 0);
  if (G.wiping) { G.wiping++; if (G.wiping === 24) G.wf(); if (G.wiping > 48) G.wiping = 0; if (G.wiping && G.wiping < 27) { stepParts(); return; } }
  if (G.t % 40 === 0 && parts.length < 60) { const z = G.zone(); if (z !== 1) fx(z ? 'amber' : 'leafp', cam.x + Math.random() * cam.w + 40, cam.y - 6 + Math.random() * cam.h * .5, -.7 - Math.random() * .5, .5); }
  if (G.mode === 'title') { pl.fr++; pl.an = 'idle'; pl.af = pl.fr / 8; stepParts(); if (In.any()) { Snd.init(); Snd.check(); G.wipe(() => { G.mode = 'play'; document.body.classList.remove('menu'); G.begin(); G.music(); }); } return; }
  if (G.stop > 0) { G.stop--; if (In.st.jumpP) pl.buf = 9; return; }
  const a = In.any(); if (G.mode === 'win') { G.endT++; if (a && G.endT > 240) { G.wipe(() => { G.mode = 'play'; G.begin(); G.music(); }); } }
  if (G.mode === 'play' && !pl.dead && !Boss.dead) G.time++;
  for (const e of things) if (!e.gone && e.step && Math.abs(e.x - pl.x) < 620) e.step(); if (Boss.on) Boss.step(); pl.step(); if (things.length > 60 && G.t % 60 === 0) things = things.filter(e => !(e.gone && e.tmp)); stepParts(); G.camera();
  if (!Boss.on && G.mode === 'play' && pl.x > 5960 && !pl.dead) { rect(5880, 236, 16, 94, 1); G.wallL = 5896; G.wallR = 6374; Boss.start(); Snd.pound(); G.shake = 8; for (let i = 0; i < 6; i++) fx('puff', 5888, 240 + i * 16, .4, 0); G.check = [5830, 329]; }
  if (G.t % 20 === 0 && G.mode === 'play' && !pl.dead) G.music();
}
let last = 0, acc = 0, paused = false;
function frame(n) { requestAnimationFrame(frame); const d = Math.min(100, n - last); last = n; if (paused) return; acc += d; const st = 1000 / 60; if (Math.abs(d - st) < 1.6) acc = st; let k = 0; while (acc >= st - .01 && k++ < 5) { tick(); acc -= st; } if (k) render(); }
function setPause(v) { if (G.mode === 'load') return; if (v && G.mode !== 'play') return; paused = v; document.body.classList.toggle('paused', v); Snd.sleep(v); if (v) document.getElementById('p-go').focus({ preventScroll: true }); else document.activeElement?.blur(); }

async function boot() {
  S.crispDone = false; resize(); const steps = [() => { buildLevel(); }, () => computeDepth(), () => { S.hero = makeHero().bake(false); }, () => { Object.assign(S, makeEnemies()); }, () => { Object.assign(S, makeItems()); }, () => { const b = makeBoss(); S.bhead = b.head; S.hand = b.hand; }, () => { S.logo = makeLogo(); S.chip = new Sheet(8, 8, 4, 4).add('s', 1, s => { s.poly([-3, -1, 2, -2, 3, 1, -2, 2], C.wood, { bevel: 2 }); s.outline(INK); }).bake(false); }, () => { makeDeco(); placeDeco(); }, ...makeBackgrounds(), ...Array.from({ length: WW / CH }, (_, i) => () => paintChunk(i))];
  let t0 = performance.now(); const bar = i => { const w = Math.min(200, cam.w - 60), x = (cam.w - w) / 2 | 0, y = cam.h / 2 | 0; g.fillStyle = '#1a0e2c'; g.fillRect(0, 0, cam.w, cam.h); text(g, 'Roux se réveille', cam.w / 2, y - 18, { al: .5, pal: 'g' }); box(x, y, w, 7); g.fillStyle = '#3ad4be'; g.fillRect(x + 1, y + 1, (w - 2) * i / steps.length, 5); };
  for (let i = 0; i < steps.length; i++) { steps[i](); if (performance.now() - t0 > 40) { bar(i + 1); await new Promise(r => setTimeout(r)); t0 = performance.now(); } }
  depth = null; G.mask0 = mask.slice(); G.mode = 'title'; document.body.classList.add('menu'); G.begin(); Snd.play('prairie'); resize(); requestAnimationFrame(n => { last = n; frame(n); });
}
addEventListener('resize', resize); document.addEventListener('visibilitychange', () => document.hidden && setPause(true));
{
  const $ = i => document.getElementById(i), on = (i, f) => $(i).addEventListener('click', e => { f(); e.currentTarget.blur(); });
  const mute = () => { Snd.init(); $('wav').style.display = Snd.toggle() ? '' : 'none'; }; on('b-snd', mute); on('b-pause', () => setPause(!paused)); on('p-go', () => setPause(false)); on('p-ck', () => { setPause(false); G.wipe(() => G.respawn(true)); }); on('p-re', () => { setPause(false); G.wipe(() => { G.begin(); G.music(); }); }); on('p-flip', () => { In.setFlip(); setPause(false); });
  on('b-full', async () => { try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { } });
  if (!document.fullscreenEnabled) $('b-full').hidden = true; In.cb.pause = () => setPause(!paused); In.cb.mute = mute; In.cb.menu = () => G.mode !== 'play'; if (In.st.touch) document.body.classList.add('touch');
}
boot();
