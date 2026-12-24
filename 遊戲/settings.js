// 首頁控制（拖拽、傾斜手機）＋設置（換裝、聲音、傾斜開關）。3D 場景本身喺 map3d.js
const FLAG = { get: k => { try { return localStorage.getItem('duckpark_' + k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem('duckpark_' + k, v); } catch (e) {} } };
// ---------- 傾斜手機 ----------
const GY = (() => {
  const G = { on: FLAG.get('tilt') !== '0', st: 'idle', yaw: 0, pitch: 0, at: -99 }, DO = window.DeviceOrientationEvent, RP = !!(DO && DO.requestPermission), IOS = RP && (/iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)); let q0 = null, tm = 0, last = 0, live = false, ask = false, sa0 = null;
  const mul4 = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const scr = () => (screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : +window.orientation || 0) * Math.PI / 180;
  function ev(e) {
    if (e.beta === null && e.gamma === null) return; G.st = 'ok'; if (!G.on || GS.scene !== 'map') { q0 = null; return; }
    const h = Math.PI / 360, X = (e.beta || 0) * h, Y = (e.gamma || 0) * h, Z = (e.alpha || 0) * h, [cx, sx, cy, sy, cz, sz] = [Math.cos(X), Math.sin(X), Math.cos(Y), Math.sin(Y), Math.cos(Z), Math.sin(Z)], q = [sx * cy * cz - cx * sy * sz, cx * sy * cz + sx * cy * sz, cx * cy * sz + sx * sy * cz, cx * cy * cz - sx * sy * sz];
    const t = performance.now() / 1000, dt = Math.min(.2, t - last), a = scr(); last = t; if (!q0 || sa0 !== a) { q0 = q; sa0 = a; }       // 開始嗰下（或者轉咗畫面方向）嘅手持角度＝中位
    const r = mul4([-q0[0], -q0[1], -q0[2], q0[3]], q), g = r[3] < 0 ? -2 : 2, v = [r[0] * g, r[1] * g], R = [Math.cos(a), -Math.sin(a)], U = [Math.sin(a), Math.cos(a)], cR = FIT.rot ? [-U[0], -U[1]] : R, cU = FIT.rot ? R : U;   // 遊戲畫面嘅右、上，換返做部機嘅方向（直揸時畫面轉咗 90 度）
    const D = 180 / Math.PI * 1.15; G.yaw = -(v[0] * cU[0] + v[1] * cU[1]) * D; G.pitch = (v[0] * cR[0] + v[1] * cR[1]) * D; G.at = now;
    const big = Math.hypot(G.yaw, G.pitch), k = dt * (.035 + Math.max(0, big - 34) * .05), s = q0[0] * q[0] + q0[1] * q[1] + q0[2] * q[2] + q0[3] * q[3] < 0 ? -1 : 1; q0 = q0.map((c, i) => c + (q[i] * s - c) * Math.min(.5, k)); const l = Math.hypot(...q0); q0 = q0.map(c => c / l);      // 中位慢慢跟住而家揸法
  }
  function listen() { q0 = null; G.st = 'wait'; if (!live) { live = true; addEventListener('deviceorientation', ev); } clearTimeout(tm); tm = setTimeout(() => { if (G.st === 'wait') G.st = 'no'; }, 1500); }
  let perm = null; const online = () => NET.on ? (perm = perm || Promise.race([window.claude.use('permissions'), new Promise(r => setTimeout(r, 65000, null))]).catch(() => null)) : Promise.resolve(null);
  // user＝家長喺設置撳開；平時開遊戲只會用已經批准咗嘅，唔會彈框嚇親小朋友
  G.start = async user => {
    if (!DO) { G.st = 'no'; return; } if (!G.on) return;
    if (NET.on) { const p = await online(); try { let s = p ? await p.state('motion') : 'unavailable'; s = s && s.state || s; if (s === 'unavailable' || s === 'denied') { G.st = 'no'; if (!user || s === 'unavailable') return; } if (s !== 'granted') { if (!user) { G.st = 'need'; return; } await p.request(['motion']); } } catch (e) { G.st = 'no'; return; } }
    if (IOS && !live) { if (!user && FLAG.get('tilt') !== '1') { G.st = 'need'; return; } ask = true; return; }      // iOS 要喺手指放開嗰下先問得
    ask = RP; listen();                                                 // 新版 Chrome 都有 requestPermission：收唔到先喺下次撳嗰陣問
  };
  const go_ = () => { if (!ask) return; ask = false; if (G.st === 'ok') return; DO.requestPermission().then(r => { if (r === 'granted') listen(); else G.st = 'no'; }).catch(() => { G.st = 'no'; }); }; for (const e of ['touchend', 'click']) addEventListener(e, go_);
  G.toggle = () => { const working = G.on && (G.st === 'ok' || G.st === 'wait'); G.on = !working; FLAG.set('tilt', G.on ? '1' : '0'); G.yaw = G.pitch = 0; if (G.on) G.start(true); };
  G.active = () => G.on && now - G.at < 1.5; G.zero = () => { q0 = null; }; return G;
})();
GY.start(false);
// ---------- 首頁手勢 ----------
const VIEW = { y: 0, p: 0, d: null, rel: -9, sw: 1, LY: 34, UP: 15, DN: 6 };
const soft = (v, a, b) => v > b ? b + (v - b) * .25 : v < a ? a + (v - a) * .25 : v;
const spotAt = (x, y) => {                                              // 睇手指下面係邊張卡；唔中就搵最近嘅設施
  const q = M3.pick(x, y); if (q && q.own && !q.soft) return q.own; const n = HIT.filter(h => h.id.startsWith('m_') && Math.hypot(x - h.x, y - h.y) < h.r).sort((a, b) => Math.hypot(x - a.x, y - a.y) / a.r - Math.hypot(x - b.x, y - b.y) / b.r)[0]; return n ? n.id.slice(2) : null;
};
INP.map = {
  down(x, y) {
    if (!M3.ok) return false; const b = HIT.find(h => h.id.startsWith('b_') && Math.hypot(x - h.x, y - h.y) < h.r); if (b) { press = { id: b.id, t: now }; b.f(); return true; }
    const n = spotAt(x, y); if (n) M3.bump[n] = now; VIEW.d = { x, y, n, t: now, y0: VIEW.y, p0: VIEW.p, mv: 0 }; return true;
  },
  move(x, y) {
    const d = VIEW.d; if (!d) return; const dx = x - d.x, dy = y - d.y; d.mv = Math.max(d.mv, Math.hypot(dx, dy) * FIT.s); if (d.mv < 9 && !d.on) return;      // 用真實手指距離計，細手指震下唔會變咗拖
    if (!d.on) { d.on = true; d.x = x; d.y = y; return; } VIEW.y = soft(d.y0 - dx * .05, -VIEW.LY, VIEW.LY); VIEW.p = soft(d.p0 + dy * .045, -VIEW.DN, VIEW.UP);
  },
  up(x, y, cancel) { const d = VIEW.d; VIEW.d = null; VIEW.rel = now; if (!d || cancel || TR) return; if (d.mv < (now - d.t < .22 ? 36 : 26)) { if (d.n) tapSpot(d.n, x, y); else for (let i = 0; i < 3; i++) add({ x, y, k: 'spark', vx: rnd(-120, 120), vy: rnd(-160, 20), r: 13, life: .5 }); } }
};
function tapSpot(n, x, y) { if (OPEN[n]) { AU.play('magic'); burst(x, y, 18, 520); M3.focus = n; go(OPEN[n]); } else { AU.play('quack'); M3.bump[n] = now; burst(x, y - 40, 7, 260); } }
function sMap3() {
  const dt = Math.min(.05, now - (VIEW.t || now)); VIEW.t = now; const free = !VIEW.d && now - VIEW.rel > .7;
  if (!VIEW.d) { const k = Math.exp(-dt * (free ? 1.3 : 0)); VIEW.y *= k; VIEW.p *= k; }
  const act = GY.active(); if (!act) { GY.yaw *= .92; GY.pitch *= .92; } VIEW.sw = lerp(VIEW.sw, VIEW.d || TR ? 0 : act ? .25 : 1, Math.min(1, dt * 1.5));      // 冇人掂：自己輕輕擺
  const Y = cl(VIEW.y + GY.yaw + VIEW.sw * 6 * Math.sin(now * .42), -VIEW.LY - 3, VIEW.LY + 3), P_ = cl(VIEW.p + GY.pitch + VIEW.sw * 1.6 * Math.sin(now * .31), -VIEW.DN - 2, VIEW.UP + 2), e = 1 - Math.exp(-dt * 14); M3.yaw += (Y - M3.yaw) * e; M3.pitch += (P_ - M3.pitch) * e;
  const h = nextSpot(); M3.hint = h; M3.render(now); X.clearRect(0, 0, VW, VH); drawFX();
  for (const s of SPOT) { const q = M3.spot(s.n); HIT.push({ id: 'm_' + s.n, x: q.x, y: q.y, r: q.r, f: () => tapSpot(s.n, q.x, q.y) }); }
  mapUI(); const q = M3.spot(h); hint(q.x + 10, q.y + 20, 1.2);
}
function mapUI() {
  const u = M3.ok && M3.t0 !== undefined ? now - M3.t0 : 9, dn = d => { const k = cl((u - d) / .55); return k >= 1 ? 0 : -90 * (1 - back(k)); }, al = d => { X.globalAlpha = cl((u - d) / .3); }, L = A.m_logo, w = 720, h = w * L.height / L.width;      // 標題、掣喺開場尾淡入彈落（平板上邊有空位，唔可以喺畫布外面等）
  al(1); X.save(); X.translate(960, 92 + dn(1.0)); X.rotate(.012 * Math.sin(now * 1.1)); X.scale(1 + .008 * Math.sin(now * 2.2), 1 - .008 * Math.sin(now * 2.2)); X.drawImage(L, -w / 2, -h / 2, w, h); X.restore();
  const y1 = dn(1.25), y2 = dn(1.4); al(1.25); button(AU.isOn() ? 'snd' : 'mute', 1830, 90 + y1, 54, '#ff8fb8', () => AU.toggle()); button('gear', 90, 90 + y1, 58, '#4fb4ea', openSet); label('設置', 90, 184 + y1, 34, 0, 1, '#ffffff'); al(1.4); button('medal', 90, 298 + y2, 58, '#ffb21f', SAVES.open); label('存檔', 90, 392 + y2, 34, 0, 1, '#ffffff');
  // 攞咗幾多個勛章
  const n = SAVES.AW.filter(([k]) => +SV.get(k) > 0).length, x = 1640, y = 90 + y1; al(1.25); X.save(); X.shadowColor = 'rgba(70,30,80,.35)'; X.shadowBlur = 14; X.shadowOffsetY = 8; X.fillStyle = '#fff'; X.beginPath(); X.roundRect(x - 104, y - 44, 208, 88, 44); X.fill(); X.restore(); X.fillStyle = '#6b3b55'; X.beginPath(); X.roundRect(x - 94, y - 34, 188, 68, 34); X.fill(); at('award', x - 78, y + 2, 122, .08 * Math.sin(now * 2)); label(`${n}/8`, x + 26, y + 3, 50, 0, 1, '#ffd84a'); X.globalAlpha = 1;
}
// ---------- 設置 ----------
const ST_ = { t: 0, tab: 'dress', bg: null };
Object.assign(ICON, {
  gear: g => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, w = .19, r0 = .33, r1 = .5, p = (q, r) => [Math.cos(q) * r, Math.sin(q) * r]; if (!i) g.moveTo(...p(a - w * 1.6, r0)); g.lineTo(...p(a - w * 1.6, r0)); g.lineTo(...p(a - w, r1)); g.lineTo(...p(a + w, r1)); g.lineTo(...p(a + w * 1.6, r0)); } g.closePath(); g.moveTo(.15, 0); g.arc(0, 0, .15, 0, TAU); },
  tilt: g => { g.save(); g.rotate(.32); g.roundRect(-.17, -.3, .34, .6, .06); g.moveTo(-.03, .19); g.lineTo(.03, .19); g.restore(); for (const a of [2.75, -.4]) { g.moveTo(Math.cos(a) * .53, Math.sin(a) * .53); g.arc(0, 0, .53, a, a + .8); } }
});
function snapBg() { ST_.bg = null; STAGE.uiN = (STAGE.uiN || 0) + 1; if (M3.ok) { const c = mk(960, 540); M3.render(now); M3.snap(c.getContext('2d')); ST_.bg = c; } }
function openSet() { AU.play('pop'); snapBg(); enter('set'); ST_.t = now; }
function board(t0) {                                                     // 設置同存檔共用嘅紙板（之後要自己 X.restore）
  if (ST_.bg) X.drawImage(ST_.bg, 0, 0, VW, VH); else X.drawImage(A.bg_map, 0, 0, VW, VH); const k = back(cl((now - t0) / .4)); X.fillStyle = `rgba(120,60,95,${.5 * cl((now - t0) / .25)})`; X.fillRect(0, 0, VW, VH);
  X.save(); X.translate(960, 545); X.scale(.6 + .4 * k, .6 + .4 * k); X.translate(-960, -545);
  // 紙板：紙皮厚邊 → 白邊 → 蠟筆粉紅面
  const pan = (x, y, w, h, r, c) => { X.fillStyle = c; X.beginPath(); X.roundRect(x, y, w, h, r); X.fill(); }; X.save(); X.shadowColor = 'rgba(70,30,50,.45)'; X.shadowBlur = 34; X.shadowOffsetY = 16; pan(48, 46, 1824, 1002, 62, '#b98d5e'); X.restore(); pan(48, 36, 1824, 1000, 62, '#d9b588'); pan(56, 40, 1808, 984, 58, '#fffaf2'); X.save(); X.beginPath(); X.roundRect(74, 58, 1772, 948, 46); X.clip(); X.drawImage(A.m_pl_pink, 40, 40, 560, 360, 40, 30, 1840, 1010); X.fillStyle = 'rgba(255,247,250,.55)'; X.fillRect(0, 0, VW, VH); X.restore();
}
function closeSet() { if (W.spin && !W.spin.done) { W.spin.f(); W.spin = null; } saveLook(); AU.play('pop'); enter('map'); VIEW.rel = now; }
const setWear = (f, big) => { if (W.spin) return; W.spin = { t: now, f, big, done: false }; AU.play(big ? 'whoosh' : 'pop'); };
const TAB5 = [['dress', 'gown_rose'], ['crown', 'crown_rose'], ['shoes', 'shoe_rose_A'], ['neck', 'necklace_heart'], ['hold', 'wand_heart']];
function sSet() {
  board(ST_.t);
  let sx = 1; if (W.spin) { const u = (now - W.spin.t) / (W.spin.big ? .85 : .5); if (u >= .5 && !W.spin.done) { W.spin.done = true; W.spin.f(); saveLook(); if (W.spin.big) { AU.play('magic'); burst(470, 520, 24, 640); setAct(pickOne(['dance', 'wave', 'jump'])); } else burst(470, 420, 10, 380); react(pickOne(['p04', 'p00', 'p06']), 1.2); } if (u >= 1) W.spin = null; else sx = W.spin.big ? Math.cos(u * TAU * 1.5) : Math.cos(u * TAU) * .5 + .5; }
  if (st.act !== 'idle' && now - (GS.actAt || 0) > 2.6) setAct('idle');
  const m = A.m_stage, mh = 830, mw = mh * m.width / m.height; X.save(); X.shadowColor = 'rgba(110,50,80,.35)'; X.shadowBlur = 20; X.shadowOffsetY = 10; X.drawImage(m, 474 - mw / 2, 132, mw, mh); X.restore();
  const T0 = X.getTransform(); CAM = [T0.a, 0, 0, T0.d, T0.e, T0.f]; puppet(474, 905, 620, { sx, shadow: 'rgba(120,60,90,.13)' }); CAM = [1, 0, 0, 1, 0, 0]; X.setTransform(T0);
  HIT.push({ id: 'girl', x: 470, y: 600, r: 230, low: 1, f: () => { AU.play('giggle'); react(pickOne(['p01', 'p06', 'p00', 'p04'])); setAct(pickOne(['wave', 'jump', 'dance', 'shy'])); burst(470, 440, 8, 340, 'heart', { c: '#ff8fb4' }); } });
  TAB5.forEach(([k, n], i) => bubble('t_' + k, 1010 + i * 158, 160, 66, ST_.tab === k, n, () => { ST_.tab = k; AU.play('pick'); }));
  const T = ST_.tab, sel = (key, n) => () => setWear(() => { GS[key] = GS[key] === n ? null : n; if (key === 'crown') GS.autoC = false; if (key === 'hold') setAct('wave'); });
  const items = T === 'dress' ? SUITS.map(n => [n, THUMB[n] || 'gown_' + n, GS.suit === n, () => GS.suit === n ? setAct('dance') : setWear(() => { GS.suit = n; const m = MATCH[n]; if (m) { if (GS.autoC) GS.crown = m[0]; if (m[1] && GS.autoS) GS.shoes = m[1]; } else if (GS.autoC) GS.crown = null; }, true)])
    : T === 'crown' ? Object.keys(CRN).map(n => [n, 'crown_' + n, GS.crown === n, sel('crown', n)])
    : T === 'shoes' ? ['rose', 'star', 'crystal'].map(n => [n, 'shoe_' + n + '_A', GS.shoes === n && canShoes(), () => canShoes() ? setWear(() => { GS.autoS = false; GS.shoes = n; setAct('dance'); }) : (AU.play('giggle'), react('p01'), setAct('jump'))])
    : T === 'neck' ? NECK.map(n => [n, 'necklace_' + n, GS.neck === n, sel('neck', n)]) : HOLD.map(n => [n, n, GS.hold === n, sel('hold', n)]);
  const per = items.length > 5 ? Math.ceil(items.length / 2) : items.length, r = T === 'dress' || items.length > 5 ? 84 : 88; items.forEach(([n, c, on, f], i) => { const row = i / per | 0, cnt = Math.min(per, items.length - row * per), gap = 184; if (T === 'shoes' && !canShoes()) X.globalAlpha = .4; bubble('i_' + T + n, 1326 + (i - row * per - (cnt - 1) / 2) * gap, (items.length > 5 ? 370 : 460) + row * 200, r, on, c, f); X.globalAlpha = 1; });
  // 聲音、傾斜：大圖標＋開關掣
  X.strokeStyle = 'rgba(214,140,170,.55)'; X.lineWidth = 6; X.lineCap = 'round'; X.setLineDash([2, 18]); X.beginPath(); X.moveTo(880, 712); X.lineTo(1780, 712); X.stroke(); X.setLineDash([]);
  sw('snd', 1020, 830, AU.isOn(), AU.isOn() ? 'snd' : 'mute', '#ff9fc0', () => { AU.toggle(); AU.play('pop'); }); const g = GY.on && (GY.st === 'ok' || GY.st === 'wait'), bad = GY.on && GY.st === 'no'; sw('tilt', 1300, 830, g, 'tilt', '#8cc9ee', () => { GY.toggle(); AU.play('pop'); }, bad);
  if (bad) label('呢部機用唔到，用手指拖就得', 1300, 984, 26, 0, 1, '#fff'); button('ok', 1660, 850, 92, '#7ccf72', closeSet, true); X.restore(); drawFX();
}
function sw(id, x, y, on, ic, col, f, bad) {                             // 圖標＋一撳就郁嘅開關
  button(ic, x, y - 20, 74, on ? col : '#cfc6cb', f); HIT[HIT.length - 1].id = 'w_' + id; const w = 128, h = 58, yy = y + 92, z = 1 - .0 * bad; X.save(); X.globalAlpha = bad ? .55 : 1; X.fillStyle = on ? '#7ccf72' : '#d8ced3'; X.strokeStyle = '#fff'; X.lineWidth = 8; X.beginPath(); X.roundRect(x - w / 2, yy - h / 2, w, h, h / 2); X.stroke(); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.arc(x + (on ? 1 : -1) * (w / 2 - h / 2), yy, h * .4, 0, TAU); X.fill(); X.restore(); HIT.push({ id: 'w_' + id + '2', x, y: yy, r: 74, f });
}
SCN.set = sSet;
