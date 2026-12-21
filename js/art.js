/* ROUX — boîte à outils pixel art.
   Tout est dessiné au chargement, pixel par pixel, avec des palettes limitées :
   volumes ombrés par paliers, traits de séparation colorés et contour sombre. */
'use strict';

const hex = h => {
  const n = parseInt(h.slice(1), 16);
  return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0;
};
const ramp = s => s.trim().split(/\s+/).map(hex);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
const mixc = (a, b, t) => {
  const r = lerp(a & 255, b & 255, t), g = lerp(a >> 8 & 255, b >> 8 & 255, t), l = lerp(a >> 16 & 255, b >> 16 & 255, t);
  return (255 << 24 | l << 16 | g << 8 | r) >>> 0;
};
const mixramp = (rp, c, t) => rp.map(v => mixc(v, typeof c === 'string' ? hex(c) : c, t));

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const hash2 = (x, y) => {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
// bruit de valeur ; per = période horizontale (pour boucler les décors)
function noise(x, y, per = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = smooth(x - xi), fy = smooth(y - yi);
  const w = per ? v => ((v % per) + per) % per : v => v;
  const a = hash2(w(xi), yi), b = hash2(w(xi + 1), yi), c = hash2(w(xi), yi + 1), d = hash2(w(xi + 1), yi + 1);
  return lerp(lerp(a, b, fx), lerp(c, d, fx), fy);
}
const fbm = (x, y, o = 4, per = 0) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y + i * 17.3, per); t += a; x *= 2; y *= 2; per *= 2; a *= .5; } return s / t; };

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
const bay = (x, y) => BAYER[(y & 3) << 2 | x & 3];
const pick = (rp, v, x, y, d = 1) => rp[clamp(Math.floor(v * rp.length + bay(x, y) * d), 0, rp.length - 1)];

const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

class Surf {
  constructor(w, h) {
    this.w = w; this.h = h; this.d = new Uint32Array(w * h); this.id = new Uint8Array(w * h);
    this.cur = 0; this.lx = .28; this.ly = -.74; this.lz = .6; this.dith = 0; this.ox = 0; this.oy = 0;
  }
  light(x, y, z) { const l = Math.hypot(x, y, z); this.lx = x / l; this.ly = y / l; this.lz = z / l; return this; }
  set(x, y, c) { x = Math.round(x + this.ox); y = Math.round(y + this.oy); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; this.d[i] = c; this.id[i] ||= 255; }
  /* f(x,y) renvoie la « distance » signée (<0 dedans) et remplit this.n avec la normale */
  raster(x0, y0, x1, y1, f, rp, o = {}) {
    const { w, h } = this, id = o.keep ? this.cur : (this.cur = this.cur % 250 + 1), n = [0, 0, 1];
    x0 += this.ox; x1 += this.ox; y0 += this.oy; y1 += this.oy;
    x0 = Math.max(0, Math.floor(x0 - 2)); y0 = Math.max(0, Math.floor(y0 - 2)); x1 = Math.min(w - 1, Math.ceil(x1 + 2)); y1 = Math.min(h - 1, Math.ceil(y1 + 2));
    const N = rp.length - 1, bias = o.bias || 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * w + x, s = f(x - this.ox, y - this.oy, n);
      if (o.clip && this.id[i] !== o.clip) continue;
      if (s <= 0) {
        let l = o.flat != null ? o.flat : (n[0] * this.lx + n[1] * this.ly + n[2] * this.lz + .3) / 1.3 + bias;
        const k = clamp(1 + Math.floor(l * N + bay(x, y) * (o.dith ?? this.dith)), 1, N);
        this.d[i] = rp[k]; if (!o.clip) this.id[i] = id;
      } else if (s <= 1 && !o.noline && !o.clip && this.id[i]) this.d[i] = rp[0];
    }
    return id;
  }
  ball(cx, cy, rx, ry, rp, o = {}) {
    const a = o.rot || 0, c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry), m = Math.min(rx, ry);
    return this.raster(cx - R, cy - R, cx + R, cy + R, (x, y, n) => {
      const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry, r = Math.hypot(u, v);
      if (r <= 1) { n[0] = u * c - v * s; n[1] = u * s + v * c; n[2] = Math.sqrt(1 - r * r); }
      return (r - 1) * m;
    }, rp, o);
  }
  limb(x0, y0, r0, x1, y1, r1, rp, o = {}) {
    const vx = x1 - x0, vy = y1 - y0, L = vx * vx + vy * vy || 1e-6, R = Math.max(r0, r1);
    return this.raster(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, n) => {
      const t = clamp(((x - x0) * vx + (y - y0) * vy) / L, 0, 1), r = lerp(r0, r1, t), dx = x - x0 - vx * t, dy = y - y0 - vy * t, d = Math.hypot(dx, dy);
      if (d <= r) { n[0] = dx / r; n[1] = dy / r; n[2] = Math.sqrt(Math.max(0, 1 - d * d / r / r)); }
      return d - r;
    }, rp, o);
  }
  poly(p, rp, o = {}) { // p = [x,y,x,y…], biseau arrondi
    const N = p.length / 2, bev = o.bevel || 4; let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (let i = 0; i < N; i++) { ax = Math.min(ax, p[i * 2]); bx = Math.max(bx, p[i * 2]); ay = Math.min(ay, p[i * 2 + 1]); by = Math.max(by, p[i * 2 + 1]); }
    return this.raster(ax, ay, bx, by, (x, y, n) => {
      let ins = false, best = 1e9, nx = 0, ny = 0;
      for (let i = 0, j = N - 1; i < N; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
        const ex = xj - xi, ey = yj - yi, t = clamp(((x - xi) * ex + (y - yi) * ey) / (ex * ex + ey * ey || 1), 0, 1), dx = x - xi - ex * t, dy = y - yi - ey * t, d = Math.hypot(dx, dy);
        if (d < best) { best = d; nx = dx; ny = dy; }
      }
      if (ins) { const k = clamp(1 - best / bev, 0, 1) * .85, q = best || 1; n[0] = -nx / q * k; n[1] = -ny / q * k; n[2] = Math.sqrt(1 - k * k); return -best; }
      return best;
    }, rp, o);
  }
  stamp(x, y, rows, map) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (map[r[i]] !== undefined) this.set(x + i, y + j, map[r[i]]); }); }
  outline(c) {
    const { w, h, id, d } = this, add = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (id[i]) continue; if (x && id[i - 1] || x < w - 1 && id[i + 1] || y && id[i - w] || y < h - 1 && id[i + w]) add.push(i); }
    for (const i of add) { d[i] = c; id[i] = 254; } return this;
  }
  canvas() { const c = mkCanvas(this.w, this.h); this.blit(c.getContext('2d'), 0, 0); return c; }
  blit(g, x, y) { g.putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h), x, y); }
  tint(c, k = 1) { const s = new Surf(this.w, this.h); for (let i = 0; i < s.d.length; i++) if (this.d[i]) { s.d[i] = k === 1 ? c : mixc(this.d[i], c, k); s.id[i] = 1; } return s; }
}

/* Planche : cellules identiques, avec version retournée et version « flash » */
class Sheet {
  constructor(w, h, ox, oy) { this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.f = []; this.anim = {}; }
  add(name, n, draw) {
    this.anim[name] = [this.f.length, n];
    for (let i = 0; i < n; i++) { const s = new Surf(this.w, this.h); s.ox = this.ox; s.oy = this.oy; draw(s, i / n, i); this.f.push(s); }
    return this;
  }
  bake(flash = true) {
    const cols = 16, rows = Math.ceil(this.f.length / cols), W = cols * this.w, H = rows * this.h;
    this.c = mkCanvas(W, H); this.r = mkCanvas(W, H); const g = this.c.getContext('2d'), r = this.r.getContext('2d');
    this.f.forEach((s, i) => s.blit(g, i % cols * this.w, (i / cols | 0) * this.h));
    this.f.forEach((s, i) => { r.save(); r.translate(i % cols * this.w + this.w, (i / cols | 0) * this.h); r.scale(-1, 1); r.drawImage(this.c, i % cols * this.w, (i / cols | 0) * this.h, this.w, this.h, 0, 0, this.w, this.h); r.restore(); });
    if (flash) { this.k = mkCanvas(W, H); const k = this.k.getContext('2d'); k.drawImage(this.c, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#fff'; k.fillRect(0, 0, W, H); }
    this.n = this.f.length; this.f = null; return this;
  }
  draw(g, name, i, x, y, left = false, white = false) {
    const a = this.anim[name], k = a[0] + ((i | 0) % a[1] + a[1]) % a[1], sx = k % 16 * this.w, sy = (k / 16 | 0) * this.h;
    g.drawImage(white ? this.k : left ? this.r : this.c, sx, sy, this.w, this.h, Math.round(x) - (left ? this.w - this.ox - 1 : this.ox), Math.round(y) - this.oy, this.w, this.h);
  }
}
