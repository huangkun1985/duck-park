// 攀石牆：砌石仔 build → 手手腳腳爬 climb → 抖下吹吹手 rest → 紅色吊環 ring → 爬繩 ladder → 打鐘 bell → 拉繩吊小鴨 pull → 睇風景影相 view → end
// 世界座標：牆腳畫面 y 0–1080，向上係負數；D.cy＝鏡頭頂。攀石牆係透明玻璃：觀眾喺玻璃呢邊，Quinney 喺對面爬，所以面向我哋。
// 次序：天、樹 → 玻璃底色 → 木架、小鴨 → 安全繩 → 人 → 吊環、梯 → 拳頭（手指包住）→ 石底面＋螺絲（貼實玻璃）→ 玻璃反光
const CLIMB = (() => {
  const G = { award: 0, s: null }; try { G.award = +localStorage.getItem('duckpark_climb') || 0; } catch (e) {}
  const INK = '#5c3b28', K0 = 1920 / 1344, WH = 565 * K0, H0 = 860, SCL = [1, 1.122, 1.26, 1.335, 1.498, 1.682, 1.888, 2, 2.245, 2.52, 2.67, 2.997, 3.364], KINDS = ['dome', 'bean', 'stone', 'heart', 'star', 'duck', 'flower', 'cloud'];
  let D = null; const say = n => AU.say('c_' + n), idle0 = () => now - idleAt > 1, rad = Math.PI / 180;
  const phase = p => { D.ph = p; D.t = now; D.did = false; D.voT = now; idleAt = now; };
  // ---------- 路線 ----------
  const N = 12, STEP = 100, CX = [960, 963, 967, 968, 966, 962, 957, 952, 948, 946, 947, 955, 975], side = i => i % 2 ? 1 : -1;       // 雙數石喺左、單數喺右
  const HP = i => i < 0 ? [960 + side(i) * 70, 925] : [CX[i] + side(i) * 186, 785 - i * STEP];
  const YL = -400, CR = YL - 850, RX = [412, 772, 1132], RY = CR + 82, RS = .78, RC = YL - 463, LX = 1390, LW = 150, CS = -2700, TOPY = CS + 866, L1 = 592, L2 = 1390, LAD0 = YL - 125, LN = 6;
  const DECO = [['star', 600, -40, .5], ['cloud', 1400, 330, .55], ['flower', 1420, -30, .5], ['dome', 1440, 640, .5], ['heart', 440, 170, .48], ['duck', 1330, 130, .48]];
  function fresh() {
    D = G.s = { ph: 'build', t: now, voT: now, last: now, cy: 0, slot: Array(6).fill(null), tray: KINDS.map((n, i) => ({ n, x: 615 + i * 97, y: 908, on: -1 })), k: 2, w: {}, wob: {}, blow: 0, rj: 0, sw: { a: 0, t: -9 }, lad: 0, bell: 0, bt: -9, duck: 0, pl: 0, plv: 0, hip: [960, 800] };
    later(.7, () => D.ph === 'build' && say('build'));
  }
  const kind = i => i < 6 ? D.slot[i] || 'stone' : ['cloud', 'flower', 'duck', 'star', 'heart', 'dome', 'bean'][i - 6];

  // ---------- 畫嘢 ----------
  const pic = (n, x, y, s, r = 0, ax = .5, ay = .5, fx = 1) => { const i = A['c_' + n]; X.save(); X.translate(x, y); X.rotate(r); X.scale(s * fx, s); X.drawImage(i, -i.width * ax, -i.height * ay); X.restore(); };
  const shade = (x, y, w, al = .2, k = .2) => { X.fillStyle = `rgba(70,60,90,${al})`; X.beginPath(); X.ellipse(x, y, w, w * k, 0, 0, TAU); X.fill(); };
  const ring = (x, y, r) => { X.save(); X.setLineDash([22, 22]); X.lineDashOffset = -now * 40; for (const [w, c] of [[15, '#fff'], [8, '#ff6f9c']]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.arc(x, y, r, 0, TAU); X.stroke(); } X.restore(); };
  const ptr = (x, y, tap = 0) => { const k = 1 - .1 * tap; at('pointer', x + 74 * k, y + 92 * k + (1 - tap) * 22, 210 * k); }, beat = () => (now * 1.2) % 1 > .5 ? 1 : 0;
  const duckAt = (i, x, y, h, f = 1, r = 0) => { const im = A['b_d' + (i + 1) + '_' + f], s = h / 700; X.save(); X.translate(x, y); X.rotate(r); X.drawImage(im, -im.width * s / 2, -752 * s, im.width * s, im.height * s); X.restore(); };
  const pal = (i, x, y, h) => { const w = now - (D.wob[i] || -9), j = w < .5 ? Math.sin(w / .5 * Math.PI) * 60 : 0; shade(x, y - 4, h * .3); duckAt(i, x, y - j, h, j ? 2 : 1); HIT.push({ id: 'p_' + i, x, y: y - h * .5, r: h * .42, low: 1, f: () => { D.wob[i] = now; AU.ducks(2, .3, .9); burst(x, y - h, 6, 260, 'heart', { c: '#ff8fb4' }); } }); };
  function rope(x0, y0, x1, y1, w = 13, sag = 0) { X.save(); X.lineCap = 'round'; const p = () => { X.beginPath(); X.moveTo(x0, y0); X.quadraticCurveTo((x0 + x1) / 2 + sag, (y0 + y1) / 2, x1, y1); }; for (const [c, q] of [['#6b4427', w], ['#e2b878', w * .66]]) { p(); X.strokeStyle = c; X.lineWidth = q; X.stroke(); } p(); X.strokeStyle = '#a9743f'; X.lineCap = 'butt'; X.lineWidth = w * .6; X.setLineDash([3, 9]); X.lineDashOffset = y0 % 12; X.stroke(); X.restore(); }
  function wood(pts, w = 34) { X.lineCap = X.lineJoin = 'round'; for (const [c, q] of [[INK, w], ['#b98a55', w * .72], ['#d3a86f', w * .16]]) { X.strokeStyle = c; X.lineWidth = q; X.beginPath(); pts.forEach(([x, y], i) => i % 2 ? X.lineTo(x, y) : X.moveTo(x, y)); X.stroke(); } }
  const shadow = (n, x, y, s) => { const i = A['c_' + n]; for (const [o, al] of [[5, .1], [9, .07]]) { X.fillStyle = `rgba(70,60,95,${al})`; X.beginPath(); X.ellipse(x + o, y + o + i.height * s * .1, i.width * s * .47, i.height * s * .44, 0, 0, TAU); X.fill(); } };
  function bolt(x, y, r, rot = 0) { X.save(); X.translate(x, y); X.fillStyle = 'rgba(60,50,50,.28)'; X.beginPath(); X.arc(1.5, 2.5, r * 1.18, 0, TAU); X.fill(); X.fillStyle = '#eef2f4'; X.strokeStyle = '#5f6d75'; X.lineWidth = r * .16; X.beginPath(); X.arc(0, 0, r, 0, TAU); X.fill(); X.stroke(); X.fillStyle = '#b9c5cb'; X.beginPath(); X.arc(0, 0, r * .68, 0, TAU); X.fill(); X.stroke(); X.rotate(rot + .6); X.strokeStyle = '#4c5960'; X.lineWidth = r * .24; X.lineCap = 'round'; X.beginPath(); X.moveTo(-r * .4, 0); X.lineTo(r * .4, 0); X.moveTo(0, -r * .4); X.lineTo(0, r * .4); X.stroke(); X.restore(); }
  const BP = { bean: [.5, .56], heart: [.5, .44], duck: [.56, .68], dome: [.5, .56], star: [.5, .54], cloud: [.5, .58] };       // 螺絲喺石嘅邊度
  const hold = (n, x, y, s, turn = 0, w = -9) => { const u = now - w, z = u < .5 ? Math.sin(u * 30) * .1 * (1 - u * 2) : 0, i = A['c_' + n], p = BP[n] || [.5, .5]; X.save(); X.translate(x, y); X.rotate(z); pic(n + '_b', 0, 0, s * (1 + Math.abs(z) * .6)); bolt((p[0] - .5) * i.width * s, (p[1] - .5) * i.height * s, 25 * s * (1 + turn * .05), turn * 1.6); X.restore(); };
  // ---------- 玻璃牆 ----------
  const GL = 322, GR = 1598, GT = TOPY + 96, GB = 1012, PH = 440, panels = f => { for (let y = GB; y > GT + 10; y -= PH) { const t = Math.max(GT, y - PH), a = t - D.cy, b = y - D.cy; if (b > -20 && a < VH + 20) f(a, b, Math.round((GB - y) / PH)); } };
  function glassBack() {                                                   // 底色、玻璃片接口、木框
    panels((a, b, i) => { const g = X.createLinearGradient(GL, a, GR, b); g.addColorStop(0, 'rgba(178,222,238,.42)'); g.addColorStop(.5, 'rgba(214,240,248,.22)'); g.addColorStop(1, 'rgba(160,210,232,.42)'); X.fillStyle = g; X.fillRect(GL, a, GR - GL, b - a);
      X.save(); X.beginPath(); X.rect(GL, a, GR - GL, b - a); X.clip(); X.fillStyle = 'rgba(255,255,255,.3)'; for (const [q, w] of [[.08 + i % 3 * .27, 120], [.17 + i % 3 * .27, 34]]) { const x = lerp(GL, GR, q); X.beginPath(); X.moveTo(x + 230, a); X.lineTo(x + 230 + w, a); X.lineTo(x + w, b); X.lineTo(x, b); X.fill(); } X.restore();
      X.strokeStyle = 'rgba(96,150,176,.55)'; X.lineWidth = 7; X.beginPath(); X.moveTo(GL, b); X.lineTo(GR, b); X.stroke(); X.strokeStyle = 'rgba(255,255,255,.85)'; X.lineWidth = 3; X.beginPath(); X.moveTo(GL, b - 3); X.lineTo(GR, b - 3); X.stroke(); });       // 接口條線同頂框喺人後面畫，唔會橫過塊面
    const t = GT - D.cy; if (t > -60 && t < VH + 60) wood([[GL - 22, t], [GR + 22, t]], 40);
  }
  function glassFront() {                                                  // 反光喺最前面，好淡，等人睇落真係喺玻璃後面
    panels((a, b, i) => { X.save(); X.beginPath(); X.rect(GL, a, GR - GL, b - a); X.clip(); for (const [q, w, al] of [[.3 + i * .37 % .5, 90, .13], [.4 + i * .37 % .5, 26, .17]]) { const x = lerp(GL, GR, q); X.fillStyle = `rgba(255,255,255,${al})`; X.beginPath(); X.moveTo(x + 230, a); X.lineTo(x + 230 + w, a); X.lineTo(x + w, b); X.lineTo(x, b); X.fill(); } X.restore(); });
    const t = GT - D.cy, b = GB - D.cy; wood([[GL, Math.max(t, -60)], [GL, Math.min(b, VH + 60)], [GR, Math.max(t, -60)], [GR, Math.min(b, VH + 60)]], 40); if (b < VH + 60) wood([[GL - 22, b], [GR + 22, b]], 44);
    panels((a, b) => { for (const x of [GL, GR]) for (const y of [a + 60, b - 60]) bolt(x, y, 11); });
  }
  function world() {                                                      // 天 → 雲 → 牆 → 牆腳／山頂
    const c = D.cy; let g = X.createLinearGradient(0, 100 - c, 0, -1700 - c); g.addColorStop(0, '#fcf6ea'); g.addColorStop(1, '#cbe4f0'); X.fillStyle = g; X.fillRect(0, 0, VW, VH);
    for (const [x, y, s] of [[165, -300, 1.1], [1775, -520, 1.25], [130, -900, 1.25], [1800, -1080, 1], [190, -1420, 1], [760, -430, .9], [1230, -880, 1.1], [640, -1190, .85], [1120, -60, .7]]) { const Y = y - c; if (Y > -200 && Y < 1300) pic('sky', x + Math.sin(now * .25 + y) * 14, Y, s); }
    if (c > -1080) X.drawImage(A.bg_climb1, 0, -c, VW, VH);
    if (CS + VH - c > 0) { const y = CS - c; X.drawImage(A.bg_climb2, 0, y, VW, VH); if (y + VH < VH + 10) { X.fillStyle = '#c4a076'; X.fillRect(0, y + VH - 4, VW, 14); X.fillStyle = INK; X.fillRect(0, y + VH - 6, VW, 4); X.fillRect(0, y + VH + 9, VW, 5); for (let x = 0; x < VW; x += 16) X.fillRect(x, y + VH, 4, 9); } }
    glassBack();
  }
  const HK = { on: 0, q: [] }, hk = HOOK.draw; HOOK.draw = (g, n, m, r) => { if (HK.on && /^hand_/.test(n)) { HK.q.push([n, m, r]); return true; } return hk(g, n, m, r); };       // 拳頭留返，畫完吊環同梯先畫
  const front = () => { rings(); ladder(); if (HK.q.length) { X.save(); for (const [n, m, r] of HK.q) draw0(X, n, m, ...r); X.restore(); HK.q = []; } route(); glassFront(); };
  const route = (n = N) => { const c = D.cy; for (const [k, x, y, s] of DECO) if (y - c > -90 && y - c < 1170) hold(k, x, y - c, s, 0, D.w['d' + x]); for (let i = 0; i <= n; i++) { if (i < 6 && !D.slot[i]) continue; const [x, y] = HP(i); if (y - c > -90 && y - c < 1170) { const u = now - (D.w[i] || -9), sp = D.ph === 'build' && i < 6 && u < .6; hold(kind(i), x, y - c, .56, sp ? (1 - u / .6) * -8 : 0, sp ? -9 : D.w[i]); } } };
  const plank = (x, w) => { const y = YL - D.cy; if (y > -60 && y < 1150) { shadow('plank', x, y + 34, w); pic('plank', x, y - 26, w, 0, .5, 0); for (const d of [-1, 1]) bolt(x + d * 112 * w, y - 26 + 49 * w, 10); } };
  const beamY = () => RY - D.cy;
  function rings() { const y = beamY(); if (y < -520 || y > 1200) return; const c = RC - D.cy, t = c - 193 * RS; RX.forEach((x, i) => { const u = now - (D.w['r' + i] || -9), a = u < 1.6 ? Math.sin(u * 7) * .05 * (1 - u / 1.6) : 0; X.save(); X.translate(x, y); X.rotate(a); X.fillStyle = INK; X.fillRect(-17, 0, 34, t - y + 12); X.fillStyle = '#4a86c8'; X.fillRect(-13, 0, 26, t - y + 12); X.strokeStyle = 'rgba(255,255,255,.45)'; X.lineWidth = 2.5; X.setLineDash([9, 7]); for (const q of [-8, 8]) { X.beginPath(); X.moveTo(q, 0); X.lineTo(q, t - y + 8); X.stroke(); } X.setLineDash([]); pic('ring', 0, t - y, RS, 0, .5, 0); X.restore(); }); wood([[366, y], [1178, y]], 46); for (const x of [RX[0] - 22, 592, 952, RX[2] + 22]) bolt(x, y, 13); }
  function ladder() { const t = TOPY + 60 - D.cy, b = YL - 188 - D.cy; if (b < 0 || t > VH) return; for (const s of [-1, 1]) { const x = LX + s * LW; rope(x, t, x, b, 17); for (let y = LAD0 - 85; y > TOPY + 130; y -= 95) { const Y = y - D.cy; if (Y > -40 && Y < 1120) { wood([[x - 32, Y + 11], [x + 32, Y + 11]], 28); bolt(x, Y + 11, 9); } } X.fillStyle = '#e2b878'; X.strokeStyle = '#6b4427'; X.lineWidth = 4; for (const q of [t, b]) { X.beginPath(); X.arc(x, q, 16, 0, TAU); X.fill(); X.stroke(); } } }     // 木踏腳分喺兩邊，唔會擋住塊面

  // ---------- 人偶：手掌、鞋底去到指定位 ----------
  const wrap = x => ((x + 540) % 360 + 360) % 360 - 180;
  function ik(A0, L1, L2, to, bend) { const l1 = Math.hypot(...L1), l2 = Math.hypot(...L2), dx = to[0] - A0[0], dy = to[1] - A0[1], d = Math.max(8, Math.min(Math.hypot(dx, dy), l1 + l2 - 1)), t = Math.atan2(dy, dx) + bend * Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), ex = A0[0] + Math.cos(t) * l1, ey = A0[1] + Math.sin(t) * l1, a = wrap((t - Math.atan2(L1[1], L1[0])) / rad); return [a, wrap((Math.atan2(to[1] - ey, to[0] - ex) - Math.atan2(L2[1], L2[0])) / rad - a)]; }
  function armTo(k, to, bend) {
    const R_ = k === 'R', d = R_ ? 'a' : 'b', KT = KITS[st.suit], u = R_ ? P.upR : P.upL, f = R_ ? P.foR : P.foL, v = q => [(q.low[0] - q.pivot[0]) * ARM_S, (q.low[1] - q.pivot[1]) * ARM_S], sh = KT && KT.under ? [R_ ? KT.shX : 540 - KT.shX, KT.shY] : R_ ? P.torso.shR : P.torso.shL, id = 'hand_fist_' + d, w = A[id].width / SC, pv = P.hand[id], o = [((d === 'b' ? 98 : w - 98) - pv[0]) * ARM_S, (150 - pv[1]) * ARM_S];
    let t = to, a = 0, e = 0; for (let i = 0; i < 8; i++) { [a, e] = ik(sh, v(u), v(f), t, bend); const r = (a + e * .75) * rad, c = Math.cos(r), s = Math.sin(r); t = [to[0] - (o[0] * c - o[1] * s), to[1] - (o[0] * s + o[1] * c)]; } return [a, e];
  }
  function legTo(k, to, bend) { const R_ = k === 'R', KT = KITS[st.suit], th = R_ ? P.thR : P.thL, sn = R_ ? P.shnR : P.shnL, v = q => [(q.low[0] - q.pivot[0]) * LEG_S, (q.low[1] - q.pivot[1]) * LEG_S], h = KT ? [R_ ? KT.hipX : 540 - KT.hipX, P.torso.hipR0[1]] : R_ ? P.torso.hipR : P.torso.hipL; let t = [to[0], to[1] - 74], a = 0, e = 0; for (let i = 0; i < 6; i++) { [a, e] = ik(h, v(th), v(sn), t, bend); const q = (a + e) * rad; t = [to[0] + Math.sin(q) * 74, to[1] - Math.cos(q) * 74]; } return [a, e]; }      // 鞋底（跟小腿轉）啱啱踩住
  function belt() { X.lineJoin = X.lineCap = 'round'; for (const [c, w] of [[INK, 58], ['#4a8fd6', 44], ['rgba(255,255,255,.35)', 8]]) { X.beginPath(); X.moveTo(142, 604); X.quadraticCurveTo(270, 640, 398, 604); X.strokeStyle = c; X.lineWidth = w; X.stroke(); } X.fillStyle = '#ffd84a'; X.strokeStyle = INK; X.lineWidth = 8; X.beginPath(); X.roundRect(232, 588, 76, 66, 16); X.fill(); X.stroke(); X.save(); X.translate(270, 621); heartPath(X, 17); X.fillStyle = '#ff7fa8'; X.fill(); X.restore(); }
  const strap = () => { X.save(); X.setTransform(...HOOK.tm); belt(); X.restore(); };
  function cling(x, y, o) {                                                // x,y＝骨盆（畫面座標）；h、f＝[左,右]
    const H = H0, Z = H * .88 / 2286, feet = y + 379 * Z, body = p => [270 + (p[0] - x) / (.78 * Z), 218 + ((p[1] - y) / Z + 792) / .78], v = o.v || 0; if (st.act !== 'idle') setAct('idle'); st.suit = GS.suit;
    const ps = { bodyY: 0, body: 0, headR: Math.sin(now * 1.6) * 1.6 + (o.head || 0), hairR: 5 + v * 16 + Math.sin(now * 2.4) * 2, hairL: -5 + v * 16 - Math.sin(now * 2.4 + 1) * 2, flap: 12 + Math.sin(now * 4) * 5, skirt: v * 6 }, b = o.b || [-1, 1];
    [ps.shR, ps.elR] = armTo('R', body(o.h[0]), b[0]); [ps.shL, ps.elL] = armTo('L', body(o.h[1]), b[1]); [ps.hipR, ps.knR] = legTo('R', body(o.f[0]), 1); [ps.hipL, ps.knL] = legTo('L', body(o.f[1]), -1);
    rope((o.ax === undefined ? x : o.ax) + 4, -60, x, y - 430 * Z, 12); const hh = HOOK.hand, kh = GS.hold; HOOK.hand = () => o.hand || 'fist'; GS.hold = null; GS.pose = ps; lastPose = null; P0.from = null; P0.act = st.act; HK.q = []; HK.on = o.grip ? 1 : 0;
    puppet(x, feet, H, { shadow: 'rgba(0,0,0,0)', face: o.face, idleFace: 'p04' }); GS.pose = null; HOOK.hand = hh; GS.hold = kh; HK.on = 0; lastPose = null; strap(); front();
  }
  const girl = (x, y, H, acts, b = 1) => { if (acts && now - (GS.actAt || 0) > 3) setAct(pickOne(acts)); GS.pose = null; shade(x, y - 8, H * .15); puppet(x, y, H, { shadow: 'rgba(0,0,0,0)' }); if (b) strap(); front(); };
  // 跳：a、b＝[x, 腳, 高]（世界座標）
  function hopTo(a, b, h, d, f) { D.hop = { t: now, a, b, h, d, f }; AU.play('whoosh'); react('p04', d + .4); }
  function hopping(b = 1) { const q = D.hop, u = cl((now - q.t) / q.d), z = ease(u), k = Math.sin(u * Math.PI); GS.pose = { shR: 40 + 70 * k, shL: -40 - 70 * k, elR: 8, elL: -8, bodyY: 0, hairR: -24 * k, hairL: 24 * k, hipR: 9 * k, hipL: -9 * k, knR: 10 * k, knL: -10 * k, flap: 25 * k }; if (st.act !== 'idle') setAct('idle'); lastPose = null; puppet(lerp(q.a[0], q.b[0], z), lerp(q.a[1], q.b[1], z) - k * q.h - D.cy, lerp(q.a[2], q.b[2], z), { shadow: 'rgba(0,0,0,0)' }); GS.pose = null; lastPose = null; if (b) strap(); front(); if (u >= 1) { D.hop = null; AU.play('pop'); for (let i = 0; i < 6; i++) add({ x: q.b[0] + rnd(-70, 70), y: q.b[1] - D.cy, k: 'spark', vy: -120, r: 12, life: .5 }); q.f(); } }
  const cam = (to, dt, k = 3.2) => { D.cy = lerp(D.cy, to, 1 - Math.exp(-dt * k)); };
  const good = (n, x, y) => { if (n === 'duck') AU.ducks(2, .25, .9); if (n === 'cloud') AU.play('pump'); if (n === 'star') AU.play('glitter'); burst(x, y, 9, 360, n === 'heart' ? 'heart' : n === 'star' ? 'spark' : 'star', n === 'heart' ? { c: '#ff6f7f' } : {}); };

  // ---------- 1 砌石仔 ----------
  const freeS = () => D.slot.map((s, i) => i).filter(i => !D.slot[i] && !D.tray.some(q => q.fly && q.on === i));
  function build(dt, idle) {
    D.cy = 0; world(); const F = freeS(); D.slot.forEach((s, i) => { const [x, y] = HP(i); if (s) return; if (F[0] === i) ring(x, y, 78 + 4 * Math.sin(now * 5)); else { X.save(); X.globalAlpha = .75; X.setLineDash([12, 14]); X.lineWidth = 5; X.strokeStyle = '#fff'; X.beginPath(); X.arc(x, y, 60, 0, TAU); X.stroke(); X.restore(); } });
    [[1440, 985], [1712, 1010], [1842, 1050]].forEach(([x, y], i) => pal(i, x, y, 195)); if (D.hop) hopping(); else girl(470, 965, 640, ['wave', 'idle', 'jump', 'dance']); if (D.ph !== 'build') return;
    for (const q of D.tray) if (q.on < 0 && q !== D.dr) { shade(q.x + 3, q.y + 42, 48, .22); pic(q.n, q.x, q.y, .42 * (1 + .03 * Math.sin(now * 3 + q.x))); }
    for (const q of D.tray) if (q.fly) { const u = (now - q.fly.t) / .4, [x, y] = HP(q.on); if (u >= 1) { q.fly = null; D.slot[q.on] = q.n; D.w[q.on] = now; AU.fx('c_screw', .9); later(.45, () => { AU.fx('n_drop', .9, SCL[q.on]); good(q.n, x, y); }); react(pickOne(['p04', 'p06', 'p00']), 1); if (D.slot.every(s => s)) later(1.3, () => { if (D.ph !== 'build') return; AU.play('cheer'); AU.ducks(6, .6, .8); D.start = 1; phase('jump'); hopTo([470, 965, 640], [972, 950, H0], 180, .8, () => { D.k = 2; D.mv = -9; phase('climb'); later(.3, () => D.ph === 'climb' && say('climb')); }); }); } else pic(q.n, lerp(q.fly.a[0], x, ease(u)), lerp(q.fly.a[1], y, ease(u)) - Math.sin(u * Math.PI) * 60, lerp(.6, .56, u), u * 2); }
    if (D.dr) { shadow(D.dr.n, D.dr.x + 10, D.dr.y + 10, .64); pic(D.dr.n, D.dr.x, D.dr.y - 14, .68, Math.sin(now * 6) * .05); }
    const q = D.tray.find(q => q.on < 0); if (F.length && q && !D.dr && !PT.down && !TR && now - D.t > .5 && (!D.did || idle > 5)) { const [x1, y1] = HP(F[0]), v = ((now - D.t) % 2.6) / 2.6, z = ease(cl((v - .2) / .5)), x = lerp(q.x, x1, z), y = lerp(q.y, y1, z), al = cl(v * 8) * cl((1 - v) * 8); X.globalAlpha = al * .6; pic(q.n, x, y, .56); X.globalAlpha = al; ptr(x, y, v > .15 && v < .75 ? 1 : 0); X.globalAlpha = 1; }
    hearts(6 - F.length, 6); if (idle > 9 && now - D.voT > 9 && F.length) { D.voT = now; say('build'); }
  }

  // ---------- 2 爬 ----------
  const hand = i => { const [x, y] = HP(i); return [x - side(i) * 76, y - 8]; }, foot = i => { const [x, y] = HP(i); return i < 0 ? [x, y] : [x - side(i) * 74, y - 46]; }, mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const hipOf = k => { const a = HP(k), b = HP(k - 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 232]; };
  function climb(dt, idle) {
    const k = D.k, u = (now - D.mv) / .62, s = side(k), i = s < 0 ? 0 : 1; if (u >= 1 && D.q) { D.q = 0; step(); return climb(dt, idle); }
    const hu = ease(seg(u, 0, .45)), bu = ease(seg(u, .15, .8)), fu = ease(seg(u, .45, 1)), h = [], f = [], c = u < 1 ? mix(hipOf(k - 1), hipOf(k), bu) : hipOf(k); if (D.mv < 0) { c[0] = hipOf(k)[0]; c[1] = hipOf(k)[1]; }
    h[i] = u < 1 ? mix(hand(k - 2), hand(k), hu) : hand(k); if (u < .45) h[i][0] += s * 40 * Math.sin(hu * Math.PI); h[1 - i] = hand(k - 1); f[i] = foot(k - 4); f[1 - i] = u < 1 ? mix(foot(k - 5), foot(k - 3), fu) : foot(k - 3); if (k === 2) { f[0] = foot(-2); f[1] = foot(-1); }
    let v = 0; const S = D.slip; if (S) { const q = now - S, w = cl(q / .14) * cl((1.7 - q) / .4); v = Math.sin(q * 5) * w; c[0] += v * 85; c[1] = Math.max(c[1], Math.min(c[1] + 105 * w, 862)); for (const j of [0, 1]) { const d = j ? 1 : -1; h[j] = mix(h[j], [c[0] + d * 150, c[1] - 170 + Math.sin(q * 13 + j * 2) * 40], w); f[j] = mix(f[j], [c[0] + d * 55 - v * 40, c[1] + 118 + Math.sin(q * 11 + j * 3) * 14], w); } if (q > 1.7) D.slip = 0; }
    cam(Math.min(0, c[1] - 690), dt); const cy = D.cy, sc = p => [p[0], p[1] - cy]; D.hip = c; world(); plank(L1, .92); plank(L2, 1.2); if (985 - cy < 1290) pal(0, 1440, 985 - cy, 195); if (YL - cy > 0) duo();
    const nx = k + 1, T1 = nx <= N ? HP(nx) : null;     if (D.hop) { hopping(); return; } cling(...sc(c), { h: h.map(sc), f: f.map(sc), ax: hipOf(k)[0], v: v || (u < 1 ? s * Math.sin(u * Math.PI) * .5 : 0), head: u < 1 ? s * 4 * Math.sin(u * Math.PI) : 0, hand: S ? 'open' : 'fist' });
    if (T1 && u >= 1 && !S) { hold(kind(nx), T1[0], T1[1] - cy, .58 + .02 * Math.sin(now * 5), 0, D.w[nx]); ring(T1[0] + side(nx) * 6, T1[1] - cy, 74 + 3 * Math.sin(now * 5)); }
    if (T1 && u >= 1 && !S && !PT.down && !TR && now - D.t > .6 && (!D.did || idle > 3.5)) ptr(T1[0] + 12, T1[1] - cy + 14, beat()); if (idle > 9 && now - D.voT > 9) { D.voT = now; say('climb'); }
    if (k >= N && u >= 1.5) { const p = hipOf(N); phase('toRest'); hopTo([p[0], p[1] + 125, H0], [L1, YL, H0], 150, .8, () => { phase('rest'); setAct('idle'); react('p05', 2.5); later(.35, () => D.ph === 'rest' && say('blow')); }); }
  }
  function step() { D.k++; D.mv = now; D.did = true; const k = D.k; later(.28, () => { D.w[k] = now; const [x, y] = HP(k); AU.fx('n_drop', 1, SCL[k]); good(kind(k), x, y - D.cy); }); if (k === 6 || k === 10) later(.7, () => D.ph === 'climb' && say('higher')); if (now > GS.faceUntil) react(pickOne(['p02', 'p04', 'p06']), .8); }
  function tapWall(x, y) {
    if (D.slip || D.hop) return; const wy = y + D.cy, near = [...Array(N + 1)].map((_, i) => [i, Math.hypot(HP(i)[0] - x, HP(i)[1] - wy)]).sort((a, b) => a[1] - b[1])[0], nx = D.k + 1, dn = nx <= N ? Math.hypot(HP(nx)[0] - x, HP(nx)[1] - wy) : 999, dec = DECO.find(d => Math.hypot(d[1] - x, d[2] - wy) < 85);
    if (nx <= N && (near[0] === nx || dn < 95) && dn < 190) { if ((now - D.mv) < .62) D.q = 1; else step(); return; }
    if (dec) { D.w['d' + dec[1]] = now; good(dec[0], x, y); AU.fx('n_drop', .7, rnd(1.2, 2)); return; }
    if ((now - D.mv) < .62) return; if (near[1] < 90 && near[0] > nx) { D.slip = now; D.did = true; AU.play('whoosh'); react('p00', .8); later(.8, () => { react('p01', 1.2); AU.play('giggle'); }); later(.25, () => D.ph === 'climb' && say('slip')); return; }
    if (near[1] < 90) { D.w[near[0]] = now; AU.play('pick'); return; } if (Math.hypot(x - D.hip[0], wy - D.hip[1] + 230) < 190) { AU.play('giggle'); react(pickOne(['p01', 'p06', 'p00']), 1); burst(x, y, 6, 260, 'heart', { c: '#ff8fb4' }); }
  }
  const duo = () => { const o = lerp(66, 114, /^(ladder|toLad)$/.test(D.ph) ? ease(cl((now - (D.du || (D.du = now))) / .4)) : 0); pal(1, L2 - o, YL - D.cy, 175); pal(2, L2 + o, YL - D.cy, 175); };       // 佢落到木架，兩隻小鴨行開啲讓位

  // ---------- 3 抖下 ----------
  const base = () => { world(); plank(L1, .92); plank(L2, 1.2); duo(); };
  function rest(dt, idle) {
    cam(CR, dt); base(); if (D.hop) return hopping(); const x = L1, y = YL - 125 - D.cy, hx = x + 165, hy = y - 140, bl = D.blow, done = bl >= 1.6; if (D.press && !done) { D.blow += dt; D.did = true; react('p03', .3); if (now - (D.ws || 0) > .3) { D.ws = now; AU.play('brush'); } if (Math.random() < .25) add({ x: hx + rnd(170, 260), y: hy + rnd(-70, 70), k: 'bubble', vx: -330, vy: rnd(-20, 20), r: rnd(6, 15), life: .55 }); }
    shade(x, y + 125, 110); cling(x, y, { h: [[x - 105, y - 62], [hx, hy + (D.press ? Math.sin(now * 20) * 3 : 0)]], f: [[x - 34, y + 125], [x + 34, y + 125]], b: [-1, 1], hand: 'open', head: done ? 0 : 5, face: done ? 'p04' : now > GS.faceUntil ? 'p05' : undefined });
    if (!done) { const q = X.createRadialGradient(hx, hy, 6, hx, hy, 78); q.addColorStop(0, `rgba(255,70,80,${.5 * (1 - bl / 1.6)})`); q.addColorStop(1, 'rgba(255,70,80,0)'); X.fillStyle = q; X.beginPath(); X.arc(hx, hy, 78, 0, TAU); X.fill(); ring(hx, hy, 92); X.save(); X.lineCap = 'round'; X.strokeStyle = '#fff'; X.lineWidth = 20; X.beginPath(); X.arc(hx, hy, 116, -Math.PI / 2, -Math.PI / 2 + TAU * cl(bl / 1.6)); X.stroke(); X.strokeStyle = '#ff8fb4'; X.lineWidth = 11; X.stroke(); X.restore(); if (D.press) { X.save(); X.strokeStyle = 'rgba(255,255,255,.95)'; X.lineCap = 'round'; X.lineWidth = 9; for (const o of [-42, 0, 42]) { const s = ((now * 1.6 + o * .02) % 1 + 1) % 1; X.beginPath(); X.moveTo(hx + 290 - s * 120, hy + o); X.quadraticCurveTo(hx + 240 - s * 120, hy + o - 18, hx + 190 - s * 110, hy + o); X.stroke(); } X.restore(); } }
    if (done && !D.bd) { D.bd = 1; AU.play('ding'); burst(hx, hy, 18, 460, 'heart', { c: '#ff8fb4' }); react('p04', 2); later(.2, () => say('better')); later(2.2, () => { if (D.ph === 'rest') { phase('ring'); setAct('idle'); later(.2, () => D.ph === 'ring' && say('ring')); } }); }
    if (!done && !PT.down && !TR && now - D.t > .8 && (!D.did || idle > 3)) ptr(hx + 14, hy + 16, 1); if (!done && idle > 9 && now - D.voT > 9) { D.voT = now; say('blow'); }
  }

  // ---------- 4 吊環 ----------
  const RBX = j => (RX[j - 1] + RX[j]) / 2, RBY = RC + 51 + 232;                                                    // j＝1..2：左手揸 j-1、右手揸 j
  function ringF(dt, idle) {
    cam(CR, dt); base(); if (D.hop) return hopping(); const j = D.rj, c = D.cy, u = (now - (D.rt || -9)) / .7, hb = RC + 47 - c;
    if (!j) { girl(L1, YL - c, H0, ['idle', 'wave']); }
    else {
      const p = Math.max(1, j - 1), z = u < 1 ? ease(cl((u - .1) / .75)) : 1, bx = j === 1 && D.r1 ? lerp(L1, RBX(1), ease(cl(u))) : lerp(RBX(p), RBX(j), z), q = now - D.sw.t, sw = D.sw.a * Math.exp(-q * 1.1) * Math.sin(q * 4.2), x = bx + sw, y = RBY - c - Math.abs(sw) * .12 + (j === 1 && D.r1 && u < 1 ? (1 - ease(cl(u))) * (YL - 125 - RBY) : 0);
      const rh = (i, o) => [RX[i] + o, hb], a = mix(rh(p - 1, 43), rh(j - 1, 43), ease(cl((u - .5) / .5))), b = mix(rh(p, -43), rh(j, -43), ease(cl(u / .5))); if (u < 1 && j > 1) { b[1] -= Math.sin(cl(u / .5) * Math.PI) * 50; a[1] -= Math.sin(cl((u - .5) / .5) * Math.PI) * 40; }
      const vv = (D.sw.a * Math.exp(-q * 1.1) * Math.cos(q * 4.2)) / 60; cling(x, y, { h: [a, b], f: [[x - 32 - vv * 42, y + 124], [x + 32 - vv * 42, y + 118]], b: [-1, 1], v: vv * .8, head: -vv * 5, grip: 1 });
    }
    const T = target(); if (T && u >= 1) { ring(T[0], T[1], 92 + 4 * Math.sin(now * 5)); if (!PT.down && !TR && now - D.t > .6 && (!D.did || idle > 3)) ptr(T[0] + 14, T[1] + 20, beat()); } if (idle > 9 && now - D.voT > 9) { D.voT = now; say('ring'); }
  }
  const target = () => D.rj < 2 ? [RX[D.rj + 1], RC - D.cy] : [L2, YL - 95 - D.cy];
  function swing(x) {
    if (D.hop || (now - (D.rt || -9)) < .72) return; const j = D.rj, T = target(), cur = j ? RBX(j) : L1; if (j && x < cur - 60) { D.sw = { a: -70, t: now }; AU.play('giggle'); return; } D.did = true;
    if (j < 2) { D.rj++; D.r1 = !j; D.rt = now; D.sw = { a: 62, t: now + .45 }; if (D.sw.t > now) { const s = D.sw; D.sw = { a: 0, t: now }; later(.45, () => { D.sw = { a: 62, t: now }; }); } later(.32, () => { D.w['r' + D.rj] = now; AU.fx('c_clink', .8, SCL[D.rj * 2]); }); AU.play('whoosh'); react(pickOne(['p04', 'p00']), 1); if (D.rj === 2) later(.7, () => D.ph === 'ring' && say('strong')); if (D.rj === 2) later(2.2, () => { D.wob[1] = D.wob[2] = now; if (D.ph === 'ring') AU.ducks(3, .5, .7); }); }
    else { const p = RBX(2); phase('toLad'); say('duck'); hopTo([p, RBY + 125, H0], [L2, YL, H0], 90, .75, () => { AU.ducks(6, .6, .9); burst(L2, YL - 300 - D.cy, 16, 520, 'heart', { c: '#ff8fb4' }); D.wob[1] = D.wob[2] = now; phase('ladder'); D.lad = 0; D.lt = -9; }); }
  }

  // ---------- 5 爬繩（兩條繩，有木踏腳） ----------
  function ladderF(dt, idle) {
    const n = D.lad, u = cl((now - D.lt) / .5), z = ease(u), hy = n ? LAD0 - 190 * lerp(n - 1, n, z) : LAD0, c0 = Math.min(CR, hy - 700); cam(D.hop ? CS : Math.max(CS, c0), dt, D.hop ? 3.6 : 4); base(); const c = D.cy; if (n > 3) summit(0); if (D.hop) return hopping();
    const P1 = (d, m) => { if (!m) return [LAD0 - 190 - d * 20, YL]; const up = (m % 2 ? 1 : -1) * d > 0; return [LAD0 - 190 * m - 190 - (up ? 48 : -48), LAD0 - 190 * m + (up ? 105 : 10)]; }, pt = d => { const a = P1(d, Math.max(0, n - 1)), b = P1(d, n), lead = (n % 2 ? 1 : -1) * d > 0; return [lerp(a[0], b[0], ease(cl(u * 1.8 - (lead ? 0 : .7)))), lerp(a[1], b[1], ease(cl(u * 1.8 - (lead ? .7 : 0))))]; }, a = pt(-1), b = pt(1);
    cling(LX, hy - c, { h: [[LX - LW + 8, a[0] - c], [LX + LW - 8, b[0] - c]], f: [[LX - lerp(34, 106, n > 1 ? 1 : n * z), a[1] - c], [LX + lerp(34, 106, n > 1 ? 1 : n * z), b[1] - c]], grip: 1, v: Math.sin(z * Math.PI) * (n % 2 ? .5 : -.5) });
    if (n < LN && u >= 1) { const y = LAD0 - 190 * n - 330 - c; ring(LX + 215, y, 62); X.save(); X.translate(LX + 215, y + Math.sin(now * 5) * 6); X.lineCap = X.lineJoin = 'round'; for (const [w, q] of [[26, '#fff'], [14, '#ff7fa8']]) { X.lineWidth = w; X.strokeStyle = q; X.beginPath(); X.moveTo(0, 28); X.lineTo(0, -26); X.moveTo(-22, -6); X.lineTo(0, -28); X.lineTo(22, -6); X.stroke(); } X.restore(); if (!PT.down && !TR && (!D.did || idle > 3)) ptr(LX + 225, y + 14, beat()); }
    if (idle > 9 && now - D.voT > 9) { D.voT = now; say('higher'); }
    if (n >= LN && u >= 1 && now - D.lt > .75) { phase('ladder'); D.did = true; hopTo([LX, hy + 125, H0], [1050, TOPY, 700], 260, 1.1, () => { D.cy = CS; phase('bell'); setAct('jump'); AU.play('cheer'); AU.ducks(6, .6, .7); later(.5, () => D.ph === 'bell' && say('bell')); }); }
  }
  function rung() { if (D.hop || D.lad >= LN || now - D.lt < .42) return; D.lad++; D.lt = now; D.did = true; AU.fx('n_drop', 1, SCL[D.lad + 1]); AU.fx('c_creak', .5, rnd(.9, 1.2)); if (D.lad === 2) later(.3, () => D.ph === 'ladder' && say('higher')); if (now > GS.faceUntil) react(pickOne(['p02', 'p04', 'p06']), .8); }

  // ---------- 6 山頂 ----------
  const PX = 1690, DS = [[640, 905], [805, 935], [1270, 925]];
  function summit(f = 1) {                                                 // 鐘架、滑輪架（f＝連人一齊畫嗰陣先有藤籃）
    const o = CS - D.cy; X.save(); X.translate(0, o); shade(480, 850, 50); const u = now - D.bt, r = u < 2.4 ? Math.sin(u * 7) * .42 * Math.exp(-u * 1.3) : 0; pic('bell2', 640, 420, 1.2, r, .46, 0); wood([[480, 845], [480, 420], [480, 420], [695, 420], [480, 530], [577, 420]]);
    shade(PX + 170, 842, 50); wood([[PX + 170, 835], [PX + 170, 300], [PX + 170, 300], [PX - 10, 300], [PX + 170, 410], [PX + 80, 300]]); if (!f) { rope(PX - 34, 455, PX - 34, 1100); pic('pulley', PX, 296, .95, 0, .5, 0); rope(PX + 46, 450, PX + 58, 700, 13, 6); knob(PX + 58, 712); } X.restore();
  }
  const knob = (x, y) => { X.fillStyle = '#e8554f'; X.strokeStyle = INK; X.lineWidth = 6; X.beginPath(); X.arc(x, y, 27, 0, TAU); X.fill(); X.stroke(); X.fillStyle = 'rgba(255,255,255,.55)'; X.beginPath(); X.arc(x - 9, y - 9, 7, 0, TAU); X.fill(); };
  function basket(x, y, s, d) { const i = A.c_basket, w = i.width * s, h = i.height * s; pic('basket', x, y, s, 0, .5, 0); if (d !== null) { X.save(); X.beginPath(); X.rect(x - w, y - 400, w * 2, 400 + h * .42); X.ellipse(x, y + h * .42, w * .4, h * .11, 0, 0, Math.PI); X.clip(); duckAt(d, x, y + h * .8, 200 * s); X.restore(); X.save(); X.beginPath(); X.rect(x - w, y - 10, w * 2, h * .09 + 10); X.rect(x - w, y, w * .62, h * .4); X.rect(x + w * .38, y, w * .62, h * .4); X.clip(); pic('basket', x, y, s, 0, .5, 0); X.restore(); } }
  const pulls = () => { const p = D.pl; return [lerp(1240, 640, ease(cl(p))), 700 + (p * 640 % 160)]; };
  function pulley() { const [y, e] = pulls(), sw = Math.sin(now * 3) * 5 * (D.pl > 0 ? 1 : 0); rope(PX - 34, 455, PX - 34 + sw, y + 14); pic('pulley', PX, 296, .95, 0, .5, 0); basket(PX - 34 + sw, y, 1.02, D.duck < 3 && !D.jd ? D.duck : null); const E = D.ropeY || e; rope(PX + 46, 450, PX + 58, E, 13, 6); knob(PX + 58, E + 12); }
  const flock = n => { for (let i = 0; i < n; i++) pal(i, DS[i][0], DS[i][1], 190); };
  function topBase(acts) { D.cy = CS; world(); summit(); girl(1040, 866, 700, acts); }
  function bell(dt, idle) {
    topBase(['wave', 'jump', 'dance']); pulley0(); hearts(D.bell, 3); if (D.bell < 3 && !PT.down && !TR && now - D.t > .6) { ring(652, 560, 150); if (!D.did || idle > 3) ptr(665, 580, beat()); } if (D.bell < 3 && idle > 9 && now - D.voT > 9) { D.voT = now; say('bell'); }
  }
  const pulley0 = () => { const s = D.duck; pulley(); D.duck = s; };
  function dong(x, y) { if (D.bell >= 3 || now - D.bt < .45) return; D.bt = now; D.did = true; D.bell++; AU.fx('c_dong', 1, [1, 1.122, 1.26][D.bell - 1]); burst(652, 620, 16, 560); react(pickOne(['p00', 'p04']), 1); setAct('jump'); if (D.bell === 3) { AU.ducks(8, .8, .8); later(1.7, () => { if (D.ph === 'bell') { phase('pull'); D.pl = 0; later(.2, () => D.ph === 'pull' && say('pull')); } }); } }
  function pull(dt, idle) {
    D.pl = lerp(D.pl, D.plv, 1 - Math.exp(-dt * 7)); topBase(['wave', 'idle', 'dance']); flock(D.duck); pulley(); const y = pulls()[1];
    if (D.pl > .985 && !D.jd && D.duck < 3) { D.jd = { t: now }; D.dr = null; D.ropeY = 0; AU.play('ding'); AU.ducks(2, .3, .9); }
    if (D.jd) { const u = (now - D.jd.t) / .75, a = [PX - 34, 830], b = DS[D.duck]; if (u >= 1) { D.wob[D.duck] = now - .3; D.duck++; D.jd = null; D.pl = D.plv = 0; burst(b[0], b[1] - 100, 12, 420, 'heart', { c: '#ff8fb4' }); AU.play('pop'); react('p04', 1); setAct('jump'); if (D.duck === 1) later(.5, () => D.ph === 'pull' && say('heave')); if (D.duck === 3) { AU.play('cheer'); AU.ducks(9, .8, .9, true); later(1.4, () => { if (D.ph === 'pull') { phase('view'); say('view'); } }); } } else duckAt(D.duck, lerp(a[0], b[0], ease(u)), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * 330, 200, 2, Math.sin(u * 9) * .15); }
    hearts(D.duck, 3); if (D.duck < 3 && !D.jd && !D.dr) { ring(PX + 58, y + 12, 74); if (!PT.down && !TR && now - D.t > .5 && (!D.did || idle > 3)) { const v = (now % 1.6) / 1.6, z = ease(cl(v * 1.6)); X.globalAlpha = cl((1 - v) * 5); ptr(PX + 66, y + 20 + z * 190, 1); X.globalAlpha = 1; } } if (D.duck < 3 && idle > 9 && now - D.voT > 9) { D.voT = now; say('pull'); }
  }
  function heave(d) { if (D.jd || D.duck >= 3) return; D.plv = Math.min(1, D.plv + d); D.did = true; if (now - (D.cr || 0) > .35) { D.cr = now; AU.fx('c_creak', .7, rnd(.9, 1.25)); } }
  function view(dt, idle) {
    topBase(['jump', 'wave', 'dance']); flock(3); D.jd = 1; pulley(); D.jd = null; if (Math.random() < .12) add({ x: rnd(VW), y: -20, k: 'petal', vx: rnd(-30, 30), vy: rnd(110, 200), g: 20, r: rnd(8, 13), c: pickOne(['#ff8fb4', '#ffd84a', '#8cc9ee', '#7ccf72']), life: 4.5 });
    if (D.want) { D.want = 0; drawFX(); const c = D.pic = mk(960, 540); c.getContext('2d').drawImage(cv, 0, 0, 960, 540); D.fl = now; AU.play('shutter'); AU.ducks(6, .5, .9); later(1, toEnd); return; }
    if (now - D.t > 1.2 && !D.pic) { const j = 1 + .04 * Math.sin(now * 5); at('duck_photo', 230, 830, 340 * j); HIT.push({ id: 'cam', x: 230, y: 830, r: 180, f: () => { if (!D.pic) { D.did = true; D.want = 1; react('p04', 2); setAct('wave'); } } }); hint(210, 820, 1.5); if (now - D.t > 22) D.want = 1; }
  }
  function toEnd() { if (D.ph !== 'view') return; phase('end'); AU.play('stamp'); G.award++; try { localStorage.setItem('duckpark_climb', G.award); } catch (e) {} later(.8, () => say('award')); burst(1450, 380, 28, 800); AU.ducks(12, 1, .9, true); }
  function end() {
    D.cy = CS; world(); const v = now - D.t; X.fillStyle = `rgba(60,90,120,${.3 * cl(v * 3)})`; X.fillRect(0, 0, VW, VH); const k = back(cl(v / .5)), h = 640, w = h * 16 / 9; X.save(); X.translate(690, lerp(-500, 480, k)); X.rotate(-.04); X.shadowColor = 'rgba(40,40,60,.4)'; X.shadowBlur = 26; X.shadowOffsetY = 12; X.fillStyle = '#fffaf0'; X.beginPath(); X.roundRect(-w / 2 - 28, -h / 2 - 28, w + 56, h + 96, 22); X.fill(); X.shadowColor = 'transparent'; X.drawImage(D.pic, -w / 2, -h / 2, w, h); X.restore();
    if (v > .3) at('c_award', 1580, 400, 560 * lerp(2.2, 1, ease(cl((v - .3) / .22))), Math.sin(now * 2) * .04); if (Math.random() < .12) add({ x: rnd(VW), y: -20, k: 'petal', vx: rnd(-30, 30), vy: rnd(110, 200), g: 20, r: rnd(8, 13), c: pickOne(['#ff8fb4', '#ffd84a', '#8cc9ee', '#7ccf72']), life: 4.5 });
    if (v > 1.3) { button('again', 1470, 880, 80, '#ff9fc0', () => { AU.play('magic'); fresh(); }); button('home', 1670, 880, 80, '#7ccf72', () => { AU.play('pop'); go('map'); }, true); }
  }

  // ---------- 每格、手勢 ----------
  const PHS = { build, jump: build, climb, toRest: climb, rest, ring: ringF, toLad: ringF, ladder: ladderF, bell, pull, view, end };
  function sClimb() { const dt = Math.min(.05, now - D.last); D.last = now; const idle = now - idleAt; PHS[D.ph](dt, idle); drawFX(); if (D.fl && now - D.fl < .3) { X.fillStyle = `rgba(255,255,255,${1 - (now - D.fl) / .3})`; X.fillRect(0, 0, VW, VH); } if (D.ph !== 'end') button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('map'); }); }
  const isB = (x, y) => HIT.some(q => q.f && !q.low && Math.hypot(x - q.x, y - q.y) < q.r), low = (x, y) => HIT.some(q => q.low && Math.hypot(x - q.x, y - q.y) < q.r);
  INP.climb = {
    down(x, y) {
      const p = D.ph; if (isB(x, y)) return false;
      if (p === 'build') { const q = D.tray.filter(q => q.on < 0).sort((a, b) => Math.hypot(x - a.x, y - a.y) - Math.hypot(x - b.x, y - b.y))[0]; if (q && freeS().length && Math.hypot(x - q.x, y - q.y) < 105) { D.dr = q; D.did = true; D.ds = [x, y]; q.ox = q.x; q.oy = q.y; AU.play('pick'); return true; } const i = D.slot.findIndex((s, i) => s && Math.hypot(HP(i)[0] - x, HP(i)[1] - y) < 75); if (i >= 0) { D.w[i] = now; AU.fx('n_drop', .9, SCL[i]); good(D.slot[i], x, y); return true; } return false; }
      if (p === 'climb') { if (low(x, y) && Math.hypot(x - 1440, y - 985 + D.cy) < 160) return false; tapWall(x, y); return true; }
      if (p === 'rest') { if (Math.hypot(x - L1 - 165, y - (YL - 265 - D.cy)) < 230) { D.press = 1; D.blow += .12; return true; } return false; }
      if (p === 'ring') { swing(x); return true; } if (p === 'ladder') { rung(); return true; }
      if (p === 'bell') { if (Math.hypot(x - 652, y - 570) < 220) { dong(); return true; } return false; }
      if (p === 'pull') { if (D.duck < 3 && !D.jd && x > PX - 130) { D.dr = 1; D.py = y; heave(.2); return true; } return false; } return false;
    },
    move(x, y) { if (!D) return; if (D.ph === 'build' && D.dr) { D.dr.x = cl(x, 60, 1860); D.dr.y = cl(y, 60, 1020); } if (D.ph === 'pull' && D.dr) { const d = y - D.py; D.py = y; if (d > 0) heave(d / 620); D.ropeY = cl(y, 560, 960); } },
    up(x, y) { if (!D) return; D.press = 0; if (D.ph === 'pull') { D.dr = null; D.ropeY = 0; return; } const q = D.dr; if (q && D.ph === 'build') { D.dr = null; const F = freeS(), tap = Math.hypot(x - D.ds[0], y - D.ds[1]) < 40; if (F.length && (tap || q.y < 840)) { q.on = tap ? F[0] : F.sort((a, b) => Math.hypot(HP(a)[0] - q.x, HP(a)[1] - q.y) - Math.hypot(HP(b)[0] - q.x, HP(b)[1] - q.y))[0]; q.fly = { t: now, a: [q.x, q.y] }; AU.play('whoosh'); } else { q.x = q.ox; q.y = q.oy; } } }
  };
  SCN.climb = sClimb; OPEN.climb = 'climb'; G.enter = n => { if (n === 'climb') fresh(); }; G.t = { HP, target, DECO, phase, N }; return G;
})();
