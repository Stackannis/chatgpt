/* Commandes : clavier, manette et tactile « flottant ».
   Au doigt, rien n'est fixe : le stick naît sous le pouce directeur et le suit ; toute
   l'autre moitié de l'écran sert à sauter, et le bouton dash se replace près du pouce. */
'use strict';
const In = (() => {
  const K = {}, st = { x: 0, up: false, down: false, jump: false, dash: false, touch: matchMedia('(pointer:coarse)').matches, pad: false };
  const map = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'j', KeyK: 'j', KeyC: 'j', KeyX: 'a', KeyL: 'a', ShiftLeft: 'a', ShiftRight: 'a', KeyJ: 'a' };
  let any = false; const cb = {};
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = map[e.code]; st.touch = false; document.body.classList.remove('touch');
    if (e.target.closest?.('button') && (e.code === 'Space' || e.code === 'Enter')) return;
    if (k) { K[k] = true; e.preventDefault(); } if (e.repeat) return;
    if (k === 'j' || e.code === 'Enter') { any = true; e.preventDefault(); } if (e.code === 'Escape' || e.code === 'KeyP') cb.pause?.(); if (e.code === 'KeyM') cb.mute?.(); Snd.init();
  });
  addEventListener('keyup', e => { if (map[e.code]) K[map[e.code]] = false; }); addEventListener('blur', () => { for (const k in K) K[k] = false; });
  // ——— tactile ———
  const $ = i => document.getElementById(i), stick = $('stick'), knob = $('knob'), bj = $('bj'), bd = $('bd'), R = 46, T = new Map();
  let home, sx, sy, jx, jy, flip = false; try { flip = localStorage.rouxFlip === '1'; } catch { }
  const at = (el, x, y) => el.style.transform = `translate(${x}px,${y}px)`;
  function layout(box) { // zone libre pour les pouces (panneau en portrait, écran entier en paysage)
    home = box; const m = Math.min(box.w * .19, 104), y = box.y + (box.tall ? box.h * .5 : box.h - Math.max(78, box.h * .24));
    const L = box.x + m, r = box.x + box.w - m; sx = flip ? r : L; jx = flip ? L : r; sy = jy = y; place();
  }
  const dashAt = () => { const d = flip ? 1 : -1; let x = jx + d * 74, y = jy + 24; const b = home; if (b) { x = clamp(x, b.x + 34, b.x + b.w - 34); y = clamp(y, b.y + 34, b.y + b.h - 34); } return [x, y]; };
  const place = () => { at(stick, sx, sy); at(knob, 0, 0); at(bj, jx, jy); at(bd, ...dashAt()); };
  const isStick = x => (x < innerWidth / 2) !== flip;
  const buzz = n => { try { navigator.vibrate?.(n); } catch { } };
  function steer(t) {
    let dx = t.x - sx, dy = t.y - sy; const d = Math.hypot(dx, dy); if (d > R) { sx += dx * (1 - R / d); sy += dy * (1 - R / d); dx *= R / d; dy *= R / d; at(stick, sx, sy); }
    at(knob, dx, dy); const a = Math.abs(dx), b = Math.abs(dy); st.tx = a > 9 && a > b * .5 ? clamp(dx / 26, -1, 1) : 0; st.td = dy > 20 && b > a * .9; st.tu = dy < -24 && b > a * 1.6;
  }
  function press(t, first) { const [dx, dy] = dashAt(), hit = Math.hypot(t.x - dx, t.y - dy) < 37; const k = hit ? 'a' : 'j'; if (t.k === k) return; if (!first && k === 'j') return; t.k = k; if (k === 'j' && first) { any = true; jx = home ? clamp(t.x, home.x + 40, home.x + home.w - 40) : t.x; jy = home ? clamp(t.y, home.y + 40, home.y + home.h - 40) : t.y; at(bj, jx, jy); at(bd, ...dashAt()); } buzz(8); }
  function sync() { let j = 0, a = 0, s = 0; for (const t of T.values()) { if (t.s) s = 1; else if (t.k === 'j') j = 1; else a = 1; } st.tj = !!j; st.ta = !!a; bj.classList.toggle('on', !!j); bd.classList.toggle('on', !!a); stick.classList.toggle('on', !!s); if (!s) { st.tx = 0; st.td = st.tu = false; at(knob, 0, 0); } }
  const zone = document.body;
  zone.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return; Snd.init(); if (e.pointerType === 'mouse') { any = true; return; } e.preventDefault(); st.touch = true; document.body.classList.add('touch');
    const t = { x: e.clientX, y: e.clientY, s: isStick(e.clientX) && ![...T.values()].some(q => q.s) }; T.set(e.pointerId, t); if (t.s) { sx = t.x; sy = t.y; at(stick, sx, sy); steer(t); any = any || cb.menu?.(); } else press(t, true); sync();
  });
  zone.addEventListener('pointermove', e => { const t = T.get(e.pointerId); if (!t) return; t.x = e.clientX; t.y = e.clientY; t.s ? steer(t) : press(t, false); sync(); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (T.delete(e.pointerId)) { sync(); Snd.init(); } });
  for (const n of ['touchstart', 'touchmove']) zone.addEventListener(n, e => { if (!e.target.closest('button')) e.preventDefault(); }, { passive: false });
  addEventListener('contextmenu', e => e.preventDefault());
  let pj = 0;
  return {
    st, layout, cb, get flip() { return flip; }, setFlip() { flip = !flip; try { localStorage.rouxFlip = flip ? '1' : '0'; } catch { } if (home) layout(home); }, buzz,
    any() { const a = any; any = false; return a; },
    poll() {
      let gx = 0, gu = 0, gd = 0, gj = 0, ga = 0; const g = navigator.getGamepads?.() || [];
      for (const p of g) if (p && p.connected) { const b = i => p.buttons[i]?.pressed; if (Math.abs(p.axes[0]) > .3) gx = p.axes[0]; if (b(14)) gx = -1; if (b(15)) gx = 1; gd = b(13) || p.axes[1] > .6; gu = b(12) || p.axes[1] < -.6; gj = b(0) || b(3); ga = b(1) || b(2) || b(5); if (b(9) && !pj) cb.pause?.(); pj = b(9); if (gj && !st.gj) any = true; st.gj = gj; break; }
      st.x = clamp((K.r ? 1 : 0) - (K.l ? 1 : 0) + (st.tx || 0) + gx, -1, 1); st.down = !!(K.d || st.td || gd); st.up = !!(K.u || st.tu || gu); const j = !!(K.j || st.tj || gj), a = !!(K.a || st.ta || ga);
      st.jumpP = j && !st.jump; st.dashP = a && !st.dash; st.jump = j; st.dash = a; return st;
    },
  };
})();
