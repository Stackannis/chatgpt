/* Roux : physique au pixel, pentes, élan, vrille, dash, plongeon et saut mural. */
'use strict';
const PH = { acc: .13, dec: .32, fric: .16, max: 2.75, g: .235, gf: .28, vmax: 6.4, jump: 5.35, dbl: 4.75, dash: 4.7 };
const pl = {
  reset(x, y) { Object.assign(this, { x, y, vx: 0, vy: 0, dir: 1, ground: true, st: 'run', t: 0, coy: 0, buf: 0, dbl: true, adash: true, roll: 0, dash: 0, twirl: 0, pound: 0, wall: 0, lock: 0, inv: 0, idle: 0, land: 0, cannon: null, cool: 0, ride: null, an: 'idle', fr: 0, combo: 0, dead: 0, low: false, slope: 0, safe: [x, y], gy: 0, fly: 0 }); },
  get h() { return this.low ? 14 : 27; },
  get attack() { return this.roll > 0 || this.dash > 0 || this.twirl > 0 || this.pound > 1 || this.fly > 0; },
  blocked(d, h = this.h) { const X = Math.round(this.x) + d * 7, Y = Math.round(this.y); for (let k = 9; k <= h; k += 4) if (solid(X, Y - k)) return true; return solid(X, Y - h); },
  floorAt(x, y, n) { for (let k = 0; k <= n; k++) if (solid(x, y + k)) return k; return -1; },
  hurt(from) {
    if (this.inv > 0 || this.dead || this.st === 'cannon' || G.mode !== 'play') return false; G.hp--; G.hits++; G.shake = 7; Snd.hurt(); In.buzz(40); G.stop = 7;
    this.roll = this.dash = this.twirl = this.pound = this.fly = 0; this.low = false; this.inv = 110; this.st = 'hurt'; this.t = 0; this.vx = (this.x < from ? -1 : 1) * 2.2; this.vy = -3.4; this.ground = false; this.ride = null;
    for (let i = 0; i < 6; i++) fx('star', this.x, this.y - 16, Math.cos(i) * 2, Math.sin(i) * 2); if (G.hp <= 0) this.die(); return true;
  },
  die() { this.dead = 1; this.st = 'hurt'; this.vy = -5; this.vx = 0; Snd.play(null); G.deaths++; },
  jump(v, snd = 'jump') { this.vy = -v; this.ground = false; this.ride = null; this.coy = this.buf = 0; this.st = 'run'; this.low = this.roll > 0; Snd[snd](); },
  bounce(v) { this.vy = -(In.st.jump ? v * 1.24 : v); this.ground = false; this.dbl = this.adash = true; this.pound = this.fly = 0; },
  step() {
    const I = In.st, s = this; s.t++; s.fr++; if (s.inv > 0) s.inv--; if (s.cool > 0) s.cool--; if (s.land > 0) s.land--; if (s.lock > 0) s.lock--;
    if (s.dead) { s.dead++; s.vy += .2; s.y += s.vy; if (s.dead === 70) G.wipe(() => G.respawn(true)); return; }
    let ix = G.mode === 'play' ? I.x : 0; const jp = I.jumpP && G.mode === 'play', dp = I.dashP && G.mode === 'play', dn = I.down && G.mode === 'play';
    if (s.lock > 0 || s.st === 'hurt') ix = 0;
    s.buf = jp ? 8 : Math.max(0, s.buf - 1);
    if (s.st === 'cannon') { const c = s.cannon; s.x = c.x; s.y = c.y + 10; s.vx = s.vy = 0; if (s.buf && s.t > 8) { s.buf = 0; c.fire(); } return; }
    if (s.st === 'hurt' && s.t > 26) s.st = 'run';
    if (ix && !s.dash && !(s.roll && s.ground)) s.dir = Math.sign(ix);
    // ——— horizontal
    s.slope = 0; if (s.ground && !s.ride) { const a = s.floorAt(s.x - 5 | 0, (s.y | 0) - 9, 20), b = s.floorAt(s.x + 5 | 0, (s.y | 0) - 9, 20); if (a >= 0 && b >= 0) s.slope = clamp((b - a) / 10, -1.1, 1.1); }
    if (s.dash > 0) { s.dash--; s.vx = s.dir * PH.dash * 1.06; s.vy = 0; if (!(s.dash % 2)) ghost(s); if (!s.dash) s.vx = s.dir * 3; }
    else if (s.roll > 0) { // en boule
      s.roll--; if (s.ground) { s.vx += s.slope * .17; s.vx *= .992; if (dn && Math.abs(s.vx) > 1.3) s.roll = Math.max(s.roll, 2); if (Math.sign(ix) === -Math.sign(s.vx) && ix) s.vx += ix * .14; if (Math.abs(s.vx) > 3.6) { if (!(s.t % 3)) ghost(s); if (!(s.t % 5)) fx('puff', s.x - s.vx * 2, s.y - 3, 0, -.3); } }
      else { s.vx += ix * .1; s.roll = Math.max(s.roll, 2); } s.vx = clamp(s.vx, -6.6, 6.6);
      if (!s.roll && s.ground && !s.ceil()) s.low = false; else if (!s.roll && s.ground) { s.roll = 2; s.vx = (Math.abs(s.vx) < 1.5 ? 1.5 : Math.abs(s.vx)) * (Math.sign(s.vx) || s.dir); }
    } else {
      const crouch = s.ground && dn && Math.abs(s.vx) < 1; if (s.ground && dn && !crouch) { s.roll = 14; s.low = true; Snd.dash(); }
      const mx = PH.max * (1 - (s.slope * (Math.sign(ix) || 0) < 0 ? Math.abs(s.slope) * .2 : 0)), a = s.ground ? 1 : .82;
      if (ix && !crouch) { const tgt = ix * mx; if (Math.sign(s.vx) !== Math.sign(ix) && s.vx) s.vx += Math.sign(ix) * PH.dec * a; else if (Math.abs(s.vx) < Math.abs(tgt)) s.vx = Math.sign(ix) * Math.min(Math.abs(tgt), Math.abs(s.vx) + PH.acc * a); else s.vx = Math.sign(s.vx) * Math.max(Math.abs(tgt), Math.abs(s.vx) - (s.ground ? .07 : .025)); }
      else if (!s.lock && s.st !== 'hurt' && !s.fly) { const f = s.ground ? PH.fric : .07; s.vx = Math.abs(s.vx) <= f ? 0 : s.vx - Math.sign(s.vx) * f; }
      s.low = crouch || (s.low && s.ground && s.ceil());
    }
    // ——— dash
    if (dp && s.st !== 'hurt' && !s.pound) {
      if (s.ground) { s.roll = 30; s.low = true; s.vx = s.dir * Math.max(PH.dash, Math.abs(s.vx) + .8); Snd.dash(); for (let i = 0; i < 3; i++) fx('puff', s.x - s.dir * 8, s.y - 4, -s.dir * (1 + i * .5), -.3 * i); }
      else if (s.adash && !s.wall) { s.adash = false; s.dash = 13; s.twirl = s.roll = s.fly = 0; s.low = false; Snd.dash(); for (let i = 0; i < 4; i++) fx('star', s.x - s.dir * 10, s.y - 8 - i * 5, -s.dir * 1.5, 0); }
    }
    // ——— sauts
    if (s.coy > 0) s.coy--;
    if (s.buf && s.st !== 'hurt') {
      if (s.ground || s.coy) { if (!s.ceil()) { fx('puff', s.x, s.y - 2, -.6, 0); fx('puff', s.x, s.y - 2, .6, 0); const lift = s.ground ? Math.min(0, s.gy) * .5 : 0; s.jump(PH.jump - lift); s.held = true; } }
      else if (s.wall) { s.dir = -s.wall; s.vx = s.dir * 3.1; s.jump(5.25); s.lock = 9; s.dbl = s.adash = true; s.held = true; for (let i = 0; i < 4; i++) fx('puff', s.x - s.dir * 7, s.y - 6 - i * 4, s.dir * .5, -.2); s.wall = 0; }
      else if (s.dbl && jp && !s.pound) { s.dbl = false; s.dash = s.roll = s.fly = 0; s.low = false; s.twirl = 26; s.buf = 0; s.vy = -PH.dbl; s.held = true; Snd.twirl(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; fx('star', s.x + Math.cos(a) * 12, s.y - 8 + Math.sin(a) * 4, Math.cos(a) * .8, .5); } }
    }
    if (s.twirl > 0) s.twirl--; if (s.fly > 0) s.fly--;
    // ——— plongeon
    if (!s.ground && dn && !s.dn && !s.pound && !s.fly && s.st !== 'hurt' && s.t > 3) { s.pound = 1; s.pt = 0; s.vx = 0; s.vy = -1.4; s.roll = s.twirl = s.dash = 0; } s.dn = dn;
    if (s.pound) { s.pt++; s.vx = 0; if (s.pt < 13) s.vy *= .86; else { s.pound = 2; s.vy = 7.4; if (s.pt & 1) ghost(s); } }
    else if (!s.ground && !s.dash) { if (s.held && !I.jump && s.vy < -2.1 && !s.fly) { s.vy = -2.1; s.held = false; } if (s.vy >= 0) s.held = false; s.vy = Math.min(PH.vmax, s.vy + (s.fly ? .16 : s.vy > 0 ? PH.gf : PH.g)); }
    // ——— mur
    s.wall = 0; if (!s.ground && !s.pound && !s.dash && !s.fly && !s.lock && ix && s.vy > -1.5 && s.st !== 'hurt') { const d = Math.sign(ix); const wx = Math.round(s.x) + d * 8; if (solid(wx, s.y - 10) && solid(wx, s.y - 20)) { s.wall = d; s.roll = s.twirl = 0; s.low = false; if (s.vy > 1.25) s.vy = 1.25; if (!(s.t % 7)) fx('puff', s.x + d * 7, s.y - 2, -d * .3, -.4); } }
    s.move(); s.contact(); s.animate(ix);
    if (s.ground && s.t % 12 === 0 && !s.ride && [-16, 0, 16].every(d => s.floorAt(s.x + d | 0, (s.y | 0) - 12, 22) >= 0) && !things.some(e => (e.type === 'spike' || e.enemy) && Math.abs(e.x - s.x) < 46)) s.safe = [s.x, s.y];
    const w = L.water.find(w => s.x > w.x0 && s.x < w.x1 && s.y > w.y + 10); if (w || s.y > WH + 30) s.drown(w);
  },
  ceil() { const X = Math.round(this.x), Y = Math.round(this.y); for (let k = 15; k < 28; k += 3) if (solid(X, Y - k)) return true; return false; },
  drown(w) { if (this.dead || G.wiping) return; if (w) { Snd.splash(); for (let i = 0; i < 14; i++) fx('drop', this.x + (i - 7) * 2, w.y, (i - 7) * .3, -2 - Math.random() * 3, .16); } else Snd.hurt(); In.buzz(40); G.hp--; G.hits++; this.st = 'hurt'; if (G.hp <= 0) { this.dead = 60; G.deaths++; Snd.play(null); } else G.wipe(() => { this.reset2(); }); },
  reset2() { const [x, y] = this.safe, d = this.dir; this.reset(x, y); this.dir = d; this.inv = 100; G.snapCam(); for (const e of things) e.revive?.(); },
  move() {
    const s = this; let n = Math.ceil(Math.abs(s.vx)), d = s.vx / (n || 1); const y0 = s.y; s.breakBox();
    if (s.ride) { s.x += s.ride.dx || 0; s.y = s.ride.y; }
    while (n--) {
      const nx = s.x + d; const ox = s.x; s.x = nx;
      if (s.blocked(Math.sign(d))) { s.x = ox; if (s.roll && Math.abs(s.vx) > 3) { s.vx *= -.35; G.shake = 3; } else s.vx = 0; s.dash = 0; break; }
      if (!s.ride) { let k = 0; while (solid(s.x, s.y - 1) && k++ < 9) s.y--; if (k >= 9) { s.x = ox; s.y += 9; s.vx = 0; break; } if (s.ground && !solid(s.x, s.y)) { const f = s.floorAt(s.x | 0, s.y | 0, 5); if (f > 0) s.y = (s.y | 0) + f; } }
    }
    s.x = clamp(s.x, G.wallL + 9, G.wallR - 9);
    if (s.ground) {
      if (s.ride) { if (Math.abs(s.x - s.ride.x) > s.ride.w + 4 || s.ride.off) { s.ride = null; s.ground = false; s.coy = 7; s.vy = Math.max(0, s.ride?.dy || 0); } }
      else { const Y = Math.round(s.y), f = s.floorAt(s.x | 0, Y, 7); if (f >= 0) s.y = Y + f; else if (!solid(s.x - 5, Y) && !solid(s.x + 5, Y) && !solid(s.x - 5, Y + 2) && !solid(s.x + 5, Y + 2)) { s.ground = false; s.coy = 7; s.vy = s.roll ? clamp(s.gy, -5, 0) : clamp(s.gy, -2.6, 0); } if (s.ground) s.gy = lerp(s.gy, s.y - y0, .45); }
      if (s.ground) { s.vy = 0; s.dbl = s.adash = true; s.combo = 0; s.fly = 0; return; }
    }
    let m = Math.ceil(Math.abs(s.vy)), e = s.vy / (m || 1);
    while (m--) {
      const py = s.y; s.y += e; const Y = Math.floor(s.y);
      if (e > 0) {
        const p = plats.find(p => !p.off && Math.abs(s.x - p.x) < p.w + 3 && py <= p.y + 1.5 + Math.max(0, p.dy || 0) && s.y >= p.y); if (p) { s.y = p.y; s.ride = p; s.touch(); p.onLand?.(); return; }
        if (solid(s.x, Y) || solid(s.x - 5, Y) || solid(s.x + 5, Y)) { s.y = Y; if (s.pound > 1 && s.crackFloor()) { s.vy = 5; continue; } s.touch(); return; }
      } else { const a = solid(s.x - 5, Y - s.h), b = solid(s.x + 5, Y - s.h); if (a || b) { if (a !== b && !solid(s.x + (a ? 6 : -6), Y - s.h)) { s.x += a ? 1.5 : -1.5; continue; } s.y -= e; s.vy = 0; s.headBox(); break; } }
    }
  },
  touch() { const s = this; if (s.pound > 1) { Snd.pound(); G.shake = 9; In.buzz(30); for (let i = 0; i < 8; i++) fx('puff', s.x + (i - 3.5) * 5, s.y - 3, (i - 3.5) * .6, -.4); s.land = 18; } else if (s.vy > 2) { s.land = 7; fx('puff', s.x - 6, s.y - 2, -.7, 0); fx('puff', s.x + 6, s.y - 2, .7, 0); } s.ground = true; s.vy = 0; s.gy = 0; s.pound = 0; s.twirl = 0; s.wall = 0; s.st = 'run'; s.fly = 0; s.dbl = s.adash = true; if (s.roll < 3) { s.roll = 0; if (!s.ceil()) s.low = false; } },
  boxes(x0, y0, x1, y1, f) { let hit = false; for (const c of things) if ((c.type === 'crate' || c.type === 'crack') && !c.gone && c.x + 16 > x0 && c.x < x1 && c.y + 16 > y0 && c.y < y1 && (!f || f(c))) { c.smash(); hit = true; } return hit; },
  breakBox() { const s = this; if (s.roll || s.dash || s.twirl || s.fly) { const e = Math.abs(s.vx) + 4; s.boxes(s.x - 7 - (s.vx < 0 || s.twirl ? e : 0), s.y - s.h - (s.twirl && s.vy < 0 ? 5 : 0), s.x + 7 + (s.vx > 0 || s.twirl ? e : 0), s.y - 1, c => c.type === 'crate'); } },
  headBox() { this.boxes(this.x - 6, this.y - this.h - 6, this.x + 6, this.y - this.h, c => c.type === 'crate'); },
  crackFloor() { const s = this; return s.boxes(s.x - 7, s.y - 2, s.x + 7, s.y + 6); },
  contact() {
    const s = this, X = s.x, Y = s.y;
    for (const g of L.gems) if (g.on && Math.abs(g.x - X) < 15 && g.y > Y - s.h - 8 && g.y < Y + 7) { g.on = false; G.gem(g.x, g.y); }
    if (s.st === 'hurt') return;
    for (const e of things) {
      if (e.gone || !e.box || Math.abs(e.x - X) > 80) continue; const [w, h, oy] = e.box; const top = e.y - oy - h; if (Math.abs(e.x - X) > w + 6 || Y < top || Y - s.h > e.y - oy) continue;
      if (e.touch) { e.touch(s); continue; }
      if (!e.enemy || e.dead) continue;
      if (s.attack && !(s.twirl && e.spiky && s.vy > 1 && Y < top + 8)) { e.kill(s); if (s.pound) s.bounce(3.6); else G.stop = 3; }
      else if (s.vy > 0 && Y - s.vy < top + h * .62) { if (e.spiky) s.hurt(e.x); else { e.kill(s, true); s.bounce(4.5); } }
      else s.hurt(e.x);
    }
  },
  animate(ix) {
    const s = this, v = Math.abs(s.vx); let a, f = s.fr / 6; s.ph = (s.ph || 0) + v * .058;
    if (s.st === 'hurt') a = 'hurt'; else if (G.mode === 'win' && s.ground) { a = 'win'; f = s.fr / 5; } else if (s.dash) { a = 'dash'; f = s.fr / 3; } else if (s.fly || s.roll || s.pound) { a = 'roll'; f = s.fr * (s.pound > 1 ? .1 : .4) * s.dir * (s.dir || 1); } else if (s.wall) a = 'wall'; else if (s.twirl) { a = 'twirl'; f = s.fr / 2; }
    else if (!s.ground) a = s.vy < -1.4 ? 'up' : s.vy < 1.6 ? 'apex' : 'fall';
    else if (s.low || (s.land > 0 && v < 1)) a = 'crouch'; else if (v > .25) { const sk = ix && Math.sign(ix) !== Math.sign(s.vx) && v > 1; if (sk) { a = 'skid'; if (!(s.fr % 4)) fx('puff', s.x + Math.sign(s.vx) * 6, s.y - 2, 0, -.3); } else { a = v > 2.3 ? 'run' : 'walk'; f = s.ph * (a === 'run' ? 1.5 : 2.2); if (a === 'run' && s.fr % 11 === 0) fx('puff', s.x - s.dir * 9, s.y - 2, -s.dir * .4, -.2); } }
    else { a = In.st.up && G.mode === 'play' ? 'look' : s.idle > 420 ? 'wait' : 'idle'; s.idle++; f = s.fr / (a === 'wait' ? 5 : 8); } if (v > .3 || !s.ground) s.idle = 0; s.an = a; s.af = f;
  },
  draw(g) { if (this.st === 'cannon') return; if (this.inv > 0 && this.inv & 4 && !this.dead && G.mode === 'play') return; const l = this.wall ? this.wall < 0 : (this.an === 'skid' ? this.vx < 0 : this.dir < 0); S.hero.draw(g, this.an, this.af || 0, this.x, this.y + 1, l); },
};
