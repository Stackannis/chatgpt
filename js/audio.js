/* Bande-son et bruitages synthétisés (WebAudio), avec l'écho typique des puces 16 bits. */
'use strict';
const Snd = (() => {
  let ac, out, mus, echo, noiseBuf, on = true, song = null, pos = 0, next = 0, timer, pul, pul2;
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const freq = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 440 * 2 ** ((N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
  // mélodie : « note durée(croches) », « - » silence
  const mel = s => { let t = 0; const o = []; s.trim().split(/\s+/).forEach(k => { const [n, d] = k.split(':'); if (n !== '-') o.push([t, freq(n), +d]); t += +d; }); o.len = t; return o; };
  const CH = { D: 'D3 F#3 A3', A: 'C#3 E3 A3', Bm: 'D3 F#3 B3', G: 'D3 G3 B3', Em: 'E3 G3 B3', 'F#m': 'C#3 F#3 A3', Am: 'C3 E3 A3', F: 'C3 F3 A3', C: 'C3 E3 G3', Dm: 'D3 F3 A3', E: 'B2 E3 G#3', B: 'D#3 F#3 B3', Gm: 'D3 G3 Bb3', Bb: 'D3 F3 Bb3' };
  const BS = { D: 'D2', A: 'A1', Bm: 'B1', G: 'G1', Em: 'E2', 'F#m': 'F#1', Am: 'A1', F: 'F1', C: 'C2', Dm: 'D2', E: 'E1', B: 'B1', Gm: 'G1', Bb: 'Bb1' };
  const S = {
    prairie: { bpm: 148, ch: 'D D G A D Bm Em A G A F#m Bm Em A D D  G A F#m Bm G A D D Em F#m G G Em Em A A', lead: `
      F#5:2 A5:1 F#5:1 D5:2 A4:2  F#5:1 G5:1 A5:2 D6:3 A5:1  B5:2 A5:1 G5:1 D5:2 G5:2  F#5:1 E5:1 C#5:2 E5:4
      F#5:2 A5:1 F#5:1 D5:2 A4:2  B4:1 D5:1 F#5:2 B5:3 A5:1  G5:2 F#5:1 E5:1 G5:2 B5:2  A5:3 G5:1 F#5:1 E5:1 C#5:2
      B5:3 D6:1 B5:2 G5:2  A5:3 C#6:1 A5:2 E5:2  F#5:1 A5:1 C#6:2 B5:1 A5:1 F#5:2  D5:1 F#5:1 B5:4 A5:2
      G5:2 E5:1 F#5:1 G5:2 B5:2  A5:2 E5:1 F#5:1 G5:1 A5:1 C#6:2  D6:4 A5:1 F#5:1 A5:2  D5:2 -:6
      D5:1 G5:1 B5:2 D6:2 B5:2  C#6:2 A5:1 E5:1 A5:4  A5:1 F#5:1 C#5:2 F#5:2 A5:2  B5:3 A5:1 F#5:4
      G5:1 A5:1 B5:2 D6:2 E6:2  C#6:2 A5:2 E5:2 G5:2  F#5:6 D5:2  -:8
      E5:2 G5:2 B5:3 G5:1  A5:2 F#5:2 C#5:4  D5:1 G5:1 B5:1 D6:1 G6:2 D6:2  B5:4 -:4
      E6:1 D6:1 B5:1 G5:1 E5:2 G5:2  B5:1 G5:1 E5:1 D5:1 E5:4  C#5:1 E5:1 A5:1 C#6:1 E6:2 C#6:2  A5:2 G5:2 E5:2 C#5:2`, drum: 'k.hhs.hkk.h.s.hh', bass: 'r.rRr.R.' },
    grotte: { bpm: 112, soft: 1, ch: 'Am Am F F Dm Dm E E Am C F Dm Am E Am Am', lead: `
      E5:4 C5:2 A4:2  B4:2 C5:2 E5:4  F5:4 C5:2 A4:2  G4:2 A4:2 C5:4  D5:3 F5:1 A5:4  G5:2 F5:2 D5:4  E5:6 D5:1 C5:1  B4:8
      A5:4 E5:2 C5:2  G5:3 E5:1 C5:4  F5:2 E5:2 C5:2 A4:2  D5:4 F5:4  E5:2 A5:2 C6:4  B5:2 G#5:2 E5:4  A5:8  -:8`, drum: 'k...h...s...h.h.', bass: 'r...R..r' },
    ruines: { bpm: 138, ch: 'Dm Dm Bb C Dm F Gm A Bb C Am Dm Bb C D D', lead: `
      D5:3 A5:1 G5:1 F5:1 E5:2  F5:1 E5:1 D5:2 A4:4  Bb4:2 D5:2 F5:2 Bb5:2  G5:3 F5:1 E5:2 C5:2
      D5:3 A5:1 G5:1 F5:1 E5:2  F5:1 A5:1 C6:2 A5:4  Bb5:2 A5:1 G5:1 D5:2 G5:2  A5:4 C#5:2 E5:2
      F5:3 D5:1 Bb4:2 F5:2  G5:3 E5:1 C5:2 G5:2  A5:2 E5:2 C5:2 E5:2  F5:2 E5:1 D5:1 A5:4
      Bb5:2 A5:2 F5:2 D5:2  C6:2 Bb5:2 G5:2 E5:2  F#5:2 A5:2 D6:4  -:8`, drum: 'k.hks.h.k.kks.hs', bass: 'r.Rrr.R.' },
    gardien: { bpm: 172, ch: 'Em Em C D Em Em C B Am Em F B Em C Am B', lead: `
      E5:1 E5:1 G5:1 E5:1 B5:2 A5:2  G5:1 F#5:1 E5:2 B4:4  C5:1 E5:1 G5:1 C6:1 B5:2 G5:2  A5:1 G5:1 F#5:2 D5:4
      E5:1 E5:1 G5:1 E5:1 B5:2 D6:2  E6:2 D6:1 B5:1 G5:4  C6:2 B5:1 G5:1 E5:2 G5:2  F#5:2 D#5:2 B4:4
      A5:2 E5:1 C5:1 A5:2 C6:2  B5:2 G5:1 E5:1 B5:4  C6:2 A5:1 F5:1 C6:2 A5:2  B5:1 A5:1 F#5:1 D#5:1 B4:4
      E5:1 F#5:1 G5:1 A5:1 B5:2 E6:2  E6:1 D6:1 C6:1 B5:1 G5:4  A5:1 B5:1 C6:1 A5:1 E5:2 A5:2  B5:2 A5:2 F#5:2 D#5:2`, drum: 'k.kks.k.k.kks.ss', bass: 'rrRrrrRR' },
  };
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC();
    out = ac.createGain(); out.gain.value = on ? .5 : 0; const cp = ac.createDynamicsCompressor(); out.connect(cp); cp.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = .55; mus.connect(out);
    echo = ac.createDelay(1); echo.delayTime.value = .21; const fb = ac.createGain(), lp = ac.createBiquadFilter(); fb.gain.value = .36; lp.frequency.value = 2400; echo.connect(lp); lp.connect(fb); fb.connect(echo); lp.connect(mus);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const wave = duty => { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) im[i] = 2 / (i * Math.PI) * Math.sin(Math.PI * i * duty); return ac.createPeriodicWave(re, im); }; pul = wave(.25); pul2 = wave(.42);
    timer = setInterval(sched, 60);
  }
  function tone(t, f, d, { w = pul, v = .2, to = mus, slide = 0, vib = 0, ech = 0, atk = .006, rel = .07 } = {}) {
    const o = ac.createOscillator(), g = ac.createGain(); w instanceof PeriodicWave ? o.setPeriodicWave(w) : o.type = w; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    if (vib && d > .3) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.6; lg.gain.setValueAtTime(0, t + .16); lg.gain.linearRampToValueAtTime(f * .009, t + .3); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + rel); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + atk); g.gain.linearRampToValueAtTime(v * .55, t + Math.min(d, .13)); g.gain.setValueAtTime(v * .55, t + Math.max(d, .13)); g.gain.linearRampToValueAtTime(0, t + Math.max(d, .13) + rel);
    o.connect(g); g.connect(to); if (ech) { const e = ac.createGain(); e.gain.value = ech; g.connect(e); e.connect(echo); } o.start(t); o.stop(t + d + rel + .15);
  }
  function hiss(t, d, v, f, type = 'highpass', to = mus, f2 = 0) { const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = noiseBuf; q.type = type; q.frequency.setValueAtTime(f, t); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q); q.connect(g); g.connect(to); s.start(t, Math.random() * .5, d + .02); }
  function sched() {
    if (!song || !ac || ac.state !== 'running') return; const s = song, sp = 60 / s.bpm / 2; if (next < ac.currentTime - .3) next = ac.currentTime + .05;
    while (next < ac.currentTime + .2) { // une croche
      const bar = Math.floor(pos / 8) % s.cl.length, q = pos % 8, c = s.cl[bar], t = next, b = s.bass[q];
      if (b !== '.') tone(t, freq(BS[c]) * (b === 'R' ? 2 : 1), sp * .8, { w: 'triangle', v: .5 }), s.soft || tone(t, freq(BS[c]) * (b === 'R' ? 2 : 1), sp * .5, { w: 'sawtooth', v: .07 });
      const n = CH[c].split(' ').map(freq);
      if (s.soft) { tone(t, n[q % 3] * (q > 2 && q < 6 ? 4 : 2), sp * .6, { w: 'triangle', v: .16, ech: .7 }); if (!q) n.forEach(f => tone(t, f, sp * 7, { w: 'triangle', v: .09, atk: .2, rel: .4 })); }
      else { if (q % 2) n.forEach(f => tone(t, f * 2, sp * .4, { w: pul2, v: .045 })); tone(t, n[[0, 1, 2, 1][q % 4]] * 2, sp * .4, { w: 'square', v: .022, ech: .5 }); }
      for (let i = 0; i < 2; i++) { const d = s.drum[q * 2 + i], u = t + i * sp / 2; if (d === 'k') tone(u, 150, .1, { w: 'sine', v: .8, slide: 42 }); if (d === 's') { hiss(u, .13, s.soft ? .12 : .34, 1500, 'bandpass'); tone(u, 210, .05, { w: 'triangle', v: .25, slide: 120 }); } if (d === 'h') hiss(u, .035, .1, 8000); }
      const p = pos % s.ml.len; for (const m of s.ml) if (m[0] === p) { tone(t, m[1], sp * m[2] * .86, { w: s.soft ? 'triangle' : pul, v: s.soft ? .24 : .15, vib: 1, ech: .45 }); if (!s.soft) tone(t, m[1] * 1.005, sp * m[2] * .8, { w: 'triangle', v: .16 }); }
      pos++; next += sp;
    }
  }
  const go = f => (...a) => { if (ac && on && ac.state === 'running') f(ac.currentTime + .005, ...a); };
  const E = o => ({ to: out, ...o });
  return {
    init, get on() { return on; }, toggle() { on = !on; if (out) out.gain.setTargetAtTime(on ? .5 : 0, ac.currentTime, .02); return on; },
    play(n) { if (Snd.cur === n) return; Snd.cur = n; song = S[n] || null; if (song && !song.ml) { song.ml = mel(song.lead); song.cl = song.ch.trim().split(/\s+/); } pos = 0; if (ac) next = ac.currentTime + .08; },
    duck(k) { if (mus) mus.gain.setTargetAtTime(.55 * k, ac.currentTime, .1); }, sleep(z) { if (ac) z ? ac.suspend() : ac.resume(); },
    jump: go(t => tone(t, 260, .13, E({ w: pul2, v: .2, slide: 640 }))), twirl: go(t => { tone(t, 420, .16, E({ w: pul2, v: .16, slide: 1050 })); hiss(t, .2, .12, 900, 'bandpass', out, 3500); }),
    dash: go(t => { hiss(t, .26, .32, 2600, 'bandpass', out, 500); tone(t, 170, .16, E({ w: 'sawtooth', v: .13, slide: 420 })); }), pound: go(t => { hiss(t, .3, .5, 420, 'lowpass', out); tone(t, 120, .22, E({ w: 'sine', v: .7, slide: 36 })); }),
    gem: go((t, k) => { const f = 988 * 2 ** ((k % 8) / 12); tone(t, f, .04, E({ v: .13 })); tone(t + .05, f * 1.335, .13, E({ v: .13 })); }), stomp: go((t, k) => { tone(t, 330 + k * 70, .1, E({ v: .22, slide: 90 })); hiss(t, .08, .22, 900, 'bandpass', out); }),
    hurt: go(t => { tone(t, 520, .26, E({ w: 'sawtooth', v: .2, slide: 90 })); }), crash: go(t => { hiss(t, .16, .35, 1100, 'bandpass', out); tone(t, 200, .07, E({ w: 'square', v: .12, slide: 70 })); }),
    spring: go(t => { tone(t, 180, .28, E({ w: 'triangle', v: .45, slide: 920 })); }), boom: go(t => { hiss(t, .55, .6, 900, 'lowpass', out, 90); tone(t, 95, .4, E({ w: 'sine', v: .7, slide: 28 })); }),
    splash: go(t => hiss(t, .45, .36, 2400, 'bandpass', out, 380)), check: go(t => ['D5', 'F#5', 'A5', 'D6'].forEach((n, i) => tone(t + i * .08, freq(n), .16, E({ v: .16, ech: .5 })))),
    moon: go(t => ['A4', 'C#5', 'E5', 'A5', 'C#6', 'E6', 'A6'].forEach((n, i) => tone(t + i * .065, freq(n), .2, E({ v: .15, ech: .6 })))), heart: go(t => ['G5', 'B5', 'D6'].forEach((n, i) => tone(t + i * .06, freq(n), .12, E({ v: .16 })))),
    win: go(t => 'D5 D5 D5 F#5 A5 G5 B5 D6 D6'.split(' ').forEach((n, i) => { const a = [0, .14, .28, .42, .7, .98, 1.12, 1.26, 1.6][i], d = [.1, .1, .1, .24, .24, .1, .1, .3, 1][i]; tone(t + a, freq(n), d, E({ v: .18, vib: 1, ech: .5 })); tone(t + a, freq(n) / 2, d, E({ w: 'triangle', v: .3 })); })),
    roar: go(t => { tone(t, 82, .8, E({ w: 'sawtooth', v: .34, slide: 46 })); hiss(t, .8, .3, 500, 'bandpass', out, 160); }), blip: go(t => tone(t, 700, .05, E({ v: .14 }))),
  };
})();
