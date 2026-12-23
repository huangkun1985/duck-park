// 音樂盒圓舞曲＋音效，全部即時合成
const AU = (() => {
  let ac, out, mus, timer, next = 0, beat = 0, on = true, mode = 'soft', vg, qg, cur = null, want = null; const buf = {}, said = [];
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function start() {
    if (ac) { if (ac.state === 'suspended' && on) ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); const cp = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .8; out.connect(cp); cp.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = .5; mus.connect(out); vg = ac.createGain(); vg.gain.value = 1.25; vg.connect(out); qg = ac.createGain(); qg.gain.value = 2.2; qg.connect(out); load(); next = ac.currentTime + .1; timer = setInterval(sched, 90);
  }
  // 真聲：角色語音同鴨聲（voice.js，由 build.py 包埋）
  function load() { for (const n in VOX) { const b = atob(VOX[n]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); ac.decodeAudioData(a.buffer, d => { buf[n] = d; if (want && want.n === n && ac.currentTime < want.t) say(n); }, () => console.error('聲音解碼失敗', n)); } }
  const dip = v => { const t = ac.currentTime; mus.gain.setTargetAtTime(v ? .13 : .5, t, v ? .06 : .3); qg.gain.setTargetAtTime(v ? .7 : 2.2, t, v ? .06 : .25); };   // 講嘢嗰陣音樂同鴨聲細啲
  function stopSay() { want = null; if (!cur) return; const c = cur, t = ac.currentTime; cur = null; c.g.gain.setTargetAtTime(0, t, .02); c.s.stop(t + .12); dip(false); }
  function say(n) {                                                    // 一次淨係得一句：新句頂走舊句；同一句未講完就唔重播
    if (!ac || !on || (cur && cur.n === n)) return; stopSay(); if (!buf[n]) { want = { n, t: ac.currentTime + 1.5 }; return; }
    const s = ac.createBufferSource(), g = ac.createGain(), c = { n, s, g }; s.buffer = buf[n]; s.connect(g); g.connect(vg); cur = c; dip(true); said.push(n); s.onended = () => { if (cur === c) { cur = null; dip(false); } }; s.start(ac.currentTime + .08);
  }
  function fx(n, g = 1, rate = 1) { const k = n === 'h_heart1' ? 'h_heart' : n; if (!ac || !on || !buf[k]) return; const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate; v.gain.value = g; s.connect(v); v.connect(out); n === 'h_heart1' ? s.start(0, 0, .58) : s.start(); }   // 真錄音效；h_heart1＝淨係一下心跳
  function quack1(t, g) {
    const n = 'duck' + (Math.random() < .8 ? 1 + (Math.random() * 4 | 0) : 5 + (Math.random() * 2 | 0)); if (!buf[n]) return; const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = .95 + Math.random() * .75; v.gain.value = g; s.connect(v);
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.random() * 1.6 - .8; v.connect(p); p.connect(qg); } else v.connect(qg); s.start(t);
  }
  function ducks(n, spread, g = 1, big) {                              // 一班唔同音高嘅鴨；big＝最後齊聲「呱！呱！呱！」
    if (!ac || !on || ac.state !== 'running') return; const t = ac.currentTime + .01, k = g * 1.25 / Math.sqrt(n);
    for (let i = 0; i < n; i++) quack1(t + (i ? Math.random() * spread : 0), k * (.45 + Math.random() * .55)); if (big) for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) quack1(t + spread + .25 + j * .55 + Math.random() * .05, g * .32);
  }
  function tone(f, t, d, g, type = 'sine', dest = out, f2 = 0) {
    const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .008); v.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(v); v.connect(dest); o.start(t); o.stop(t + d + .03);
  }
  const box = (m, t, g, dest = out, d = 1.1) => { tone(hz(m), t, d, g, 'sine', dest); tone(hz(m) * 3.98, t, d * .3, g * .22, 'sine', dest); };
  let nb; function noise(t, d, g, f, q = 1, f2 = 0, dest = out) {
    if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = nb; s.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + d * .2); v.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(v); v.connect(dest); s.start(t, Math.random() * .5); s.stop(t + d + .03);
  }
  // 圓舞曲：八小節和弦、十六小節旋律
  const CH = [[48,64,67],[45,60,64],[41,60,65],[43,59,65],[48,64,67],[52,64,67],[41,57,65],[43,59,65]];
  const ME = [76,0,79, 84,0,83, 81,0,77, 74,0,0, 76,0,79, 88,0,86, 84,81,77, 79,0,0, 76,0,79, 84,0,88, 86,84,81, 77,0,74, 72,76,79, 84,0,83, 81,77,74, 72,0,0];
  function sched() {
    if (!on || ac.state !== 'running') { next = Math.max(next, ac.currentTime + .05); return; }
    const B = mode === 'grand' ? .36 : .44;
    while (next < ac.currentTime + .3) {
      const c = CH[(beat / 3 | 0) % 8], b = beat % 3, m = ME[beat % 48];
      if (b === 0) { tone(hz(c[0]), next, .5, .22, 'triangle', mus); if (mode === 'grand') tone(120, next, .16, .3, 'sine', mus, 50); }
      else { box(c[1], next, .07, mus, .5); box(c[2], next, .07, mus, .5); if (mode === 'grand') noise(next, .06, .05, 7000, 1, 0, mus); }
      if (m) { box(m, next, .17, mus); if (mode === 'grand') box(m + 12, next, .05, mus, .6); }
      next += B; beat++;
    }
  }
  const S = {
    pop: t => { tone(420, t, .12, .3, 'sine', out, 880); box(84, t + .03, .1); },
    pick: t => { box(76, t, .22, out, .5); box(83, t + .06, .16, out, .5); },
    brush: t => noise(t, .16, .1, 2600, .8, 3800),
    glitter: t => { for (let i = 0; i < 3; i++) box(88 + [0, 3, 7, 10, 12][Math.random() * 5 | 0], t + i * .045, .06, out, .4); },
    kiss: t => { noise(t, .07, .22, 2400, 3, 4200); tone(700, t + .05, .1, .16, 'sine', out, 1500); box(88, t + .12, .1); },
    wash: t => { for (let i = 0; i < 4; i++) tone(500 + Math.random() * 500, t + i * .05, .09, .1, 'sine', out, 1400); noise(t, .2, .06, 1500, .7); },
    magic: t => { [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => box(m, t + i * .055, .13, out, .9)); noise(t, .6, .05, 3000, .7, 9000); },
    whoosh: t => noise(t, .4, .16, 500, .8, 2600),
    curtain: t => noise(t, .55, .12, 900, .6, 350),
    quack: t => { for (const d of [0, .17]) { const o = ac.createOscillator(), b = ac.createBiquadFilter(), v = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(400, t + d); o.frequency.exponentialRampToValueAtTime(250, t + d + .13); b.type = 'bandpass'; b.frequency.value = 1150; b.Q.value = 2.4; v.gain.setValueAtTime(0, t + d); v.gain.linearRampToValueAtTime(.5, t + d + .02); v.gain.exponentialRampToValueAtTime(.001, t + d + .14); o.connect(b); b.connect(v); v.connect(out); o.start(t + d); o.stop(t + d + .16); } },
    cheer: t => { noise(t, 1.5, .14, 1300, .5, 2100); for (let i = 0; i < 9; i++) noise(t + Math.random() * 1.2, .05, .14, 1800, 1.2); [72, 76, 79, 84].forEach((m, i) => { tone(hz(m), t + i * .1, .5, .1, 'triangle'); box(m + 12, t + i * .1, .1); }); },
    shutter: t => { noise(t, .05, .4, 3500, 1); noise(t + .09, .06, .3, 2200, 1); },
    stamp: t => { tone(170, t, .22, .5, 'sine', out, 60); noise(t, .08, .25, 900, .8); S.magic(t + .12); },
    scan: t => { for (let i = 0; i < 4; i++) tone(620 + i * 90, t + i * .16, .13, .1, 'sine', out, 700 + i * 90); tone(110, t, .8, .08, 'triangle'); },
    gulp: t => { for (const d of [0, .22, .44]) tone(300, t + d, .13, .26, 'sine', out, 130); box(84, t + .7, .12); },
    pump: t => { noise(t, .2, .3, 700, .8, 1900); tone(180, t, .12, .2, 'sine', out, 320); },
    hiss: t => noise(t, 1.2, .16, 5200, .7, 1800),
    ding: t => { box(91, t, .3); box(96, t + .09, .24); box(103, t + .18, .16); },
    ring: t => { for (let i = 0; i < 10; i++) box(i % 2 ? 88 : 91, t + i * .055, .1, out, .25); },
    giggle: t => [0, .1, .2, .32].forEach((d, i) => tone(560 + i % 2 * 130, t + d, .09, .1, 'triangle', out, 760)),
  };
  return { start, fx, say, stopSay, ducks, said, node: () => [ac, out], play: n => { if (ac && on && ac.state === 'running') S[n](ac.currentTime + .005); }, mode: m => mode = m, toggle: () => { on = !on; if (!on && ac) stopSay(); if (ac) on ? ac.resume() : ac.suspend(); return on; }, isOn: () => on, pause: p => { if (ac) p || !on ? ac.suspend() : ac.resume(); }, state: () => ac ? ac.state : 'none' };
})();
document.addEventListener('visibilitychange', () => AU.pause(document.hidden));
