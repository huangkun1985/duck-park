// 小遊戲共用美術層：背景＋活動光塵、長屏兩邊補景、紙板工具盤、獎章光芒同掃光。圖喺 game.js 載入
const STAGE = (() => {
  const S = { bg: null, img: null }, KIND = { sand: 'day', slide: 'day', swing: 'day', pond: 'day', door: 'day', climb: 'day', climb2: 'day', wait: 'room', exam: 'room', salon: 'room', vanity: 'eve', wardrobe: 'eve', ballroom: 'eve' };
  // ---------- 陽光、光塵（畫喺背景之後、角色之前） ----------
  const beam = mk(480, 270); { const g = beam.getContext('2d'); g.translate(20, -30); for (const [a, w, al] of [[.62, 46, .5], [.8, 70, .34], [1.0, 40, .42], [.42, 60, .26]]) { const l = g.createLinearGradient(0, 0, Math.cos(a) * 430, Math.sin(a) * 430); l.addColorStop(0, `rgba(255,246,205,${al})`); l.addColorStop(1, 'rgba(255,246,205,0)'); g.fillStyle = l; for (let k = 0; k < 6; k++) { const q = a - .012 * k, e = a + (w + 6 * k) / 430; g.globalAlpha = .22; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(q) * 620, Math.sin(q) * 620); g.lineTo(Math.cos(e) * 620, Math.sin(e) * 620); g.closePath(); g.fill(); } } }
  const glow = mk(64, 64); { const g = glow.getContext('2d'), l = g.createRadialGradient(32, 32, 0, 32, 32, 32); l.addColorStop(0, 'rgba(255,252,228,1)'); l.addColorStop(.25, 'rgba(255,244,196,.7)'); l.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = l; g.fillRect(0, 0, 64, 64); }
  const M = Array.from({ length: 22 }, (_, i) => ({ x: (i * 397) % 1920, y: (i * 211) % 1000, s: 7 + (i * 5) % 13, v: .5 + (i % 5) * .16, p: i * 1.7 })), LEAF = ['#8fce5a', '#ffd257', '#ff9fb8', '#ffffff'];
  function air(k) {
    if (S.lv > 1) return;
    X.save(); const a0 = X.globalAlpha; if (k !== 'eve' && !S.lv) { X.globalAlpha = a0 * (.62 + .16 * Math.sin(now * .5)); X.save(); X.rotate(.018 * Math.sin(now * .27)); X.drawImage(beam, -40, -40, VW + 80, VH + 80); X.restore(); }
    for (const m of M) {
      const t = now * m.v; if (k === 'day' && m.p > 26) { const x = ((m.x + t * 62) % 2080) - 80, y = (m.y * .8 + t * 34) % 1120, r = Math.sin(t * 1.8 + m.p); X.globalAlpha = a0 * .85; X.save(); X.translate(x + Math.sin(t * 1.3 + m.p) * 46, y); X.rotate(r + t * .4); X.scale(1, .35 + .6 * Math.abs(Math.cos(t * 1.6 + m.p))); X.fillStyle = LEAF[(m.p * 10 | 0) % 4]; X.beginPath(); X.ellipse(0, 0, 13, 7, 0, 0, TAU); X.fill(); X.restore(); continue; }
      const x = m.x + Math.sin(t * .6 + m.p) * 70, y = 1080 - ((1080 - m.y + t * 17) % 1080), b = .5 + .5 * Math.sin(t * 2.1 + m.p), s = m.s * (k === 'eve' ? 2.6 : 2) * (.7 + .5 * b); X.globalAlpha = a0 * (k === 'eve' ? .85 : .55) * b * Math.min(1, (1080 - y) / 160, y / 160); if (X.globalAlpha > .01) X.drawImage(glow, x - s / 2, y - s / 2, s, s);
    }
    X.restore();
  }
  S.draw = (n, x = 0, y = 0, w = VW, h = VH, quiet) => { S.bg = n; X.drawImage(A['bg_' + n], x, y, w, h); if (!quiet) air(KIND[n] || 'day'); }; S.air = air;
  // ---------- 長屏手機、平板：中間 16:9 以外用倒影補景 ----------
  const sc = document.createElement('canvas'); sc.id = 'side'; document.body.insertBefore(sc, document.body.firstChild); let key = '';
  S.side = () => {
    const sn = GS.scene; if (sn === 'load' || (sn === 'map' && M3.ok)) { if (key) { key = ''; sc.style.visibility = 'hidden'; } return; }
    const ui = sn === 'set' || sn === 'save', n = ui ? 'ui' : sn === 'map' ? 'map' : S.bg, k2 = [n, ui ? S.uiN : 0, FIT.w, FIT.h].join(); let c = 0; if (TR) { const u = now - TR.t; c = u < .55 ? ease(u / .55) : u < .8 ? 1 : 1 - ease(seg(u, .8, 1.5)); } sc.style.opacity = 1 - c; if (k2 === key || !n) return; key = k2;
    const im = ui ? ST_.bg || A.bg_map : A['bg_' + n], r = FIT.rot, W_ = (r ? FIT.h : FIT.w) / FIT.s, H_ = (r ? FIT.w : FIT.h) / FIT.s, z = .4, w = sc.width = Math.ceil(W_ * z), h = sc.height = Math.ceil(H_ * z), g = sc.getContext('2d'), x0 = (W_ - VW) / 2, y0 = (H_ - VH) / 2; g.scale(z, z); if (n === 'climb1') { g.fillStyle = '#bfe8f5'; g.fillRect(0, 0, W_, H_); }
    if (y0 >= 1) { const iw = im.width || im.naturalWidth, ih = im.height || im.naturalHeight; g.drawImage(im, 0, 2, iw, 6, x0, 0, VW, y0 + 2); g.drawImage(im, 0, ih - 8, iw, 6, x0, y0 + VH - 2, VW, y0 + 4); }      // 平板上下：頂邊、底邊拉長（吊繩、牆、地會順住延伸）
    for (const i of [-1, 0, 1]) for (const j of [0]) { if (i && x0 < 1) continue; g.save(); g.translate(x0 + (i === 0 ? 0 : i < 0 ? 0 : 2 * VW), y0 + (j === 0 ? 0 : j < 0 ? 0 : 2 * VH)); g.scale(i ? -1 : 1, j ? -1 : 1); g.drawImage(im, 0, 0, VW, VH); g.restore(); }
    for (const [a, b, e, f, q, m] of [[x0, 0, 0, 0, x0, 0], [W_ - x0, 0, W_, 0, x0, W_ - x0], [0, y0, 0, 0, y0, 0], [0, H_ - y0, 0, H_, y0, H_ - y0]]) { if (q < 1) continue; const l = g.createLinearGradient(a, b, e, f); l.addColorStop(0, 'rgba(50,30,80,.05)'); l.addColorStop(1, 'rgba(50,30,80,.5)'); g.fillStyle = l; if (a !== e) g.fillRect(m, 0, q, H_); else g.fillRect(0, m, W_, q); } if (ui) { g.fillStyle = 'rgba(120,60,95,.5)'; g.fillRect(0, 0, W_, H_); }
    const s = FIT.s / z; sc.style.transform = r ? `translate(${FIT.w}px,0px) rotate(90deg) scale(${s})` : `scale(${s})`; sc.style.visibility = 'visible';
  };
  // ---------- 工具盤：同一行有三個或以上圓掣，就喺後面墊一塊厚紙板 ----------
  let ROW = {}, CUR = {}; const kY = y => Math.round(y / 30);
  S.row = (x, y, r) => {
    const k = kY(y), q = CUR[k] = CUR[k] || { a: 1e9, b: -1e9, n: 0, r: 0, y }; if (!q.n && !['set', 'save'].includes(GS.scene)) { const p = ROW[k]; if (p && p.n > 2) { const h = p.r * 2 + 34, x0 = p.a - p.r - 26, w = p.b - p.a + p.r * 2 + 52, pan = (o, c, d) => { X.fillStyle = c; X.beginPath(); X.roundRect(x0 - o, p.y - h / 2 - o + d, w + o * 2, h + o * 2, h / 2 + o); X.fill(); }; X.save(); X.globalAlpha = 1; X.shadowColor = 'rgba(60,30,80,.38)'; X.shadowBlur = 18; X.shadowOffsetY = 8; pan(0, '#b98452', 12); X.restore(); X.save(); X.globalAlpha = 1; pan(0, '#d9ad7a', 7); pan(0, '#fffdf4', 0); pan(-9, '#ffe9d2', 0); X.restore(); } }
    q.a = Math.min(q.a, x); q.b = Math.max(q.b, x); q.r = Math.max(q.r, r); q.n++;
  };
  let tl = 0, ema = 16, nf = 0; S.lv = 0;                                // 慢機：先閂光束，再閂光塵
  S.frame = () => { ROW = CUR; CUR = {}; const t = performance.now(), d = t - tl; tl = t; if (GS.scene === 'map' || TR || d > 400) { nf = 0; ema = 16; return; } ema = ema * .93 + d * .07; if (++nf > 45 && ema > 26 && S.lv < 2) { S.lv++; nf = 0; ema = 16; } };
  // ---------- 大獎章：後面光芒慢慢轉，面上掃光 ----------
  const rays = mk(600, 600); { const g = rays.getContext('2d'); g.translate(300, 300); for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); const l = g.createRadialGradient(0, 0, 60, 0, 0, 300); l.addColorStop(0, i % 2 ? 'rgba(255,226,110,.95)' : 'rgba(255,255,255,.95)'); l.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = l; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 300, -.105, .105); g.closePath(); g.fill(); } }
  const tmp = mk(10, 10);
  S.medal = (i, x, y, w, h, r) => {
    const R = h * .86; X.save(); X.translate(x, y - h * .06); X.rotate(now * .22); X.globalAlpha *= .7; X.drawImage(rays, -R, -R, R * 2, R * 2); X.restore();
    X.save(); X.translate(x, y); X.rotate(r); X.save(); X.shadowColor = 'rgba(70,30,80,.4)'; X.shadowBlur = 22; X.shadowOffsetY = 12; X.drawImage(i, -w / 2, -h / 2, w, h); X.restore();
    const u = (now % 2.8) / .9; if (u < 1) { const tw = Math.min(360, Math.ceil(w)), th = Math.ceil(tw * h / w), g = tmp.getContext('2d'); if (tmp.width !== tw || tmp.height !== th) { tmp.width = tw; tmp.height = th; } g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, tw, th); g.drawImage(i, 0, 0, tw, th); g.globalCompositeOperation = 'source-in'; const c = lerp(-.5, 1.5, u) * tw, l = g.createLinearGradient(c - tw * .3, 0, c + tw * .3, tw * .22); for (const [p, a] of [[0, 0], [.25, 0], [.42, .85], [.55, .1], [.62, .6], [.7, 0], [1, 0]]) l.addColorStop(p, `rgba(255,253,235,${a})`); g.fillStyle = l; g.fillRect(0, 0, tw, th); X.drawImage(tmp, -w / 2, -h / 2, w, h); }
    X.restore();
  };
  return S;
})();
