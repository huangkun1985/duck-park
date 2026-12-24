// 存檔畫面：三個位，撳一撳就玩嗰個；空位＝開新存檔；垃圾桶要撳住先清除（防小朋友誤撳）。讀寫喺 game.js 嘅 SV
const SAVES = (() => {
  const AW = [['princess', 'award'], ['doctor', 'h_award'], ['sand', 's_award'], ['slide', 'l_award'], ['salon', 'b_award'], ['swing', 'w_award'], ['pond', 'n_award'], ['climb', 'c_award']], CX = [386, 960, 1534], COL_ = ['#ff9fc0', '#8cc9ee', '#ffc94d'], HOLD_T = 1.4;
  const G = {}; let S = { t: 0, hold: null, tip: -9, ti: 0, fx: {} }; const grey = {};
  function load() {                                                      // 將而家個存檔嘅紀錄放返入遊戲
    GS.award = +SV.get('princess') || 0; HS.award = +SV.get('doctor') || 0; SP.award = +SV.get('sand') || 0; SL.award = +SV.get('slide') || 0; SALON.award = +SV.get('salon') || 0; SWING.award = +SV.get('swing') || 0; POND.award = +SV.get('pond') || 0; CLIMB.award = +SV.get('climb') || 0;
    HS.cured = {}; HS.over = false; LOOK = readLook(SV.n); GS.shoes = 'rose'; fresh(); M3.seen = {}; M3.hit = null;
  }
  const back_ = () => { AU.play('pop'); enter('map'); VIEW.rel = now; };
  function pick(i) { if (TR || S.hold) return; if (i === SV.n) return back_(); const neu = !SV.has(i); SV.use(i); load(); AU.play('magic'); burst(CX[i - 1], 560, 26, 720); if (neu) AU.ducks(5, .5, .9); go('map'); }
  function wipe(i) { SV.wipe(i); if (i === SV.n) load(); S.fx[i] = now; AU.play('whoosh'); burst(CX[i - 1], 560, 20, 560, 'petal'); }
  const dim = n => { if (!grey[n]) { const a = A[n], k = 130 / a.height, c = mk(Math.ceil(a.width * k), 130), g = c.getContext('2d'); g.drawImage(a, 0, 0, c.width, 130); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#e3d3da'; g.fillRect(0, 0, c.width, 130); grey[n] = c; } return grey[n]; };
  function doll(i, x, y, h) {                                            // 每個存檔著返自己嗰套衫
    const k = { suit: 'duck', crown: null, shoes: 'rose', neck: null, hold: null, bow: null, stickers: [], glitter: [], ...(i === SV.n ? LOOK && LOOK : readLook(i)) }, o = {}; for (const n in k) { o[n] = GS[n]; GS[n] = k[n]; }
    X.fillStyle = 'rgba(120,60,90,.14)'; X.beginPath(); X.ellipse(x, y - 4, h * .27, h * .045, 0, 0, TAU); X.fill(); const T0 = X.getTransform(), cam = CAM; CAM = [T0.a, 0, 0, T0.d, T0.e, T0.f]; HB.plain = true; puppet(x, y, h, { shadow: 'rgba(0,0,0,0)', face: i === SV.n ? undefined : 'p04' }); HB.plain = false; CAM = cam; X.setTransform(T0); Object.assign(GS, o);
  }
  function scene() {
    const k = board(S.t); label('存檔', 960, 128, 64, 0, 1, '#ffcf33'); button('back', 160, 140, 56, '#9ad3ee', back_);
    if (!SV.ok) label('呢個瀏覽器記唔到存檔', 1560, 128, 32, 0, 1, '#fff');
    if (S.hold) { const h = S.hold, u = (now - h.t) / HOLD_T; if (!PT.down || TR || Math.hypot(PT.x - h.x, PT.y - h.y) > 110) { if (u < 1) { S.tip = now; S.ti = h.i; } S.hold = null; } else if (u >= 1) { S.hold = null; wipe(h.i); } }
    for (let i = 1; i <= SV.N; i++) {
      const x = CX[i - 1], y = 585, w = 510, h = 760, cur = i === SV.n, has = SV.has(i), p = press.id === 'v_' + i ? 1 - .04 * Math.max(0, 1 - (now - press.t) * 4) : 1; X.save(); X.translate(x, y); X.scale(p, p); X.translate(-x, -y);
      const box = (d, c, r) => { X.fillStyle = c; X.beginPath(); X.roundRect(x - w / 2 - d, y - h / 2 - d, w + d * 2, h + d * 2, r); X.fill(); };
      X.save(); X.shadowColor = 'rgba(110,50,80,.35)'; X.shadowBlur = 20; X.shadowOffsetY = 10; box(cur ? 18 : 10, cur ? '#ffcf33' : '#fff', 48); X.restore(); if (cur) box(8, '#fff', 42); box(0, has ? '#fff6ea' : '#fdeef4', 36);
      HIT.push({ id: 'v_' + i, x, y: y - 60, r: 275, low: 1, f: () => pick(i) });
      if (has) {
        doll(i, x, y + 70, 490); const got = AW.map(([q]) => +SV.at(i, q) > 0);
        AW.forEach(([q, n], j) => at(got[j] ? n : dim(n), x - 171 + (j % 4) * 114, y + 138 + (j / 4 | 0) * 104, 94));
        if (cur) { X.fillStyle = '#7ccf72'; X.strokeStyle = '#fff'; X.lineWidth = 8; X.beginPath(); X.roundRect(x + 72, y - h / 2 + 22, 160, 58, 29); X.stroke(); X.fill(); label('玩緊', x + 152, y - h / 2 + 52, 32, 0, 1, '#fff'); }
        const t = SV.time(i); if (t) { const d = new Date(t); label(`${d.getMonth() + 1}月${d.getDate()}日`, x, y + 344, 28, 0, 1, '#fff'); }
        const bx = x + 206, by = y + 334, hd = S.hold && S.hold.i === i ? cl((now - S.hold.t) / HOLD_T) : 0; button('bin', bx, by, 36, hd ? '#ff6f7d' : '#d9c6cf', () => { S.hold = { i, t: now, x: bx, y: by }; AU.play('pop'); }); const b = HIT[HIT.length - 1]; b.id = 'x_' + i; b.r = 58;
        if (hd) { X.strokeStyle = '#ff4d61'; X.lineWidth = 14; X.lineCap = 'round'; X.beginPath(); X.arc(bx, by, 54, -Math.PI / 2, -Math.PI / 2 + TAU * hd); X.stroke(); }
      } else { const q = 1 + .03 * Math.sin(now * 3 + i); X.setLineDash([4, 26]); X.lineCap = 'round'; X.lineWidth = 9; X.strokeStyle = '#efb3ca'; X.beginPath(); X.roundRect(x - w / 2 + 26, y - h / 2 + 26, w - 52, h - 52, 26); X.stroke(); X.setLineDash([]); X.save(); X.translate(x, y - 40); X.scale(q, q); X.fillStyle = '#7ccf72'; X.strokeStyle = '#fff'; X.lineWidth = 14; X.beginPath(); X.arc(0, 0, 104, 0, TAU); X.stroke(); X.fill(); X.lineWidth = 30; X.lineCap = 'round'; X.beginPath(); X.moveTo(-48, 0); X.lineTo(48, 0); X.moveTo(0, -48); X.lineTo(0, 48); X.stroke(); X.restore(); label('開新存檔', x, y + 150, 54, 0, 1, '#ff8fb4'); }
      X.fillStyle = COL_[i - 1]; X.strokeStyle = '#fff'; X.lineWidth = 9; X.beginPath(); X.arc(x - w / 2 + 52, y - h / 2 + 52, 40, 0, TAU); X.stroke(); X.fill(); label(String(i), x - w / 2 + 52, y - h / 2 + 54, 44, 0, 1, '#fff'); X.restore();
    }
    if (now - S.tip < 2.2) label('撳住垃圾桶先會清除', CX[S.ti - 1], 868, 40, 0, (now - S.tip) * 5, '#ff8fb4'); X.restore(); drawFX();
  }
  G.open = () => { AU.play('pop'); snapBg(); enter('save'); S = { t: now, hold: null, tip: -9, ti: 1, fx: {} }; }; G.load = load; G.AW = AW; SCN.save = scene;
  Object.assign(ICON, {
    medal: g => { g.moveTo(-.2, .02); g.lineTo(-.3, .5); g.lineTo(-.08, .36); g.moveTo(.2, .02); g.lineTo(.3, .5); g.lineTo(.08, .36); g.moveTo(.32, -.18); g.arc(0, -.18, .32, 0, TAU); g.moveTo(.1, -.18); g.arc(0, -.18, .1, 0, TAU); },
    bin: g => { g.moveTo(-.4, -.26); g.lineTo(.4, -.26); g.moveTo(-.13, -.3); g.lineTo(-.13, -.44); g.lineTo(.13, -.44); g.lineTo(.13, -.3); g.moveTo(-.29, -.2); g.lineTo(-.23, .44); g.lineTo(.23, .44); g.lineTo(.29, -.2); g.moveTo(0, -.04); g.lineTo(0, .26); }
  });
  return G;
})();
