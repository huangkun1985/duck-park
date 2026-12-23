// 挖沙：挖寶 dig → 起沙堡 castle（淋水 → 揀沙模 → 入沙 → 放上去 → 拍 → 拎起；裝飾；鴨仔入伙）。共用 game.js 嘅人偶、按鈕、特效、語音
// 沙堡零件 k_* 全部由 挖沙\沙模\沙模.py 用同一部正交鏡頭（俯角 20°）計出嚟；KPART＝每件嘅錨點 [x, y, 闊, 高]（底部圓心，150 px = 1 單位）
const SP = { award: 0 }; try { SP.award = +localStorage.getItem('duckpark_sand') || 0; } catch (e) {}
const TREAS = ['starfish', 'duck', 'car', 'ball', 'conch', 'crab', 'boat', 'dino', 'fish', 'whale', 'train', 'gem'], MND = [[900, 852, 350], [690, 690, 300], [1130, 680, 300], [1570, 690, 300], [1380, 852, 350]];
// 寶物埋喺沙堆後面淨係露少少：[角度, 三個階段嘅高度（× 沙堆闊）]，由 挖沙\埋深.py 計出嚟（露出 8%／15%／27%）
const PEEK = { shell: [0, 0.433, 0.367, 0.466], starfish: [0, 0.443, 0.414, 0.5], duck: [20, 0.435, 0.375, 0.499], car: [-8, 0.51, 0.423, 0.503], ball: [0, 0.421, 0.355, 0.461], conch: [-45, 0.415, 0.369, 0.478], crab: [-38, 0.425, 0.378, 0.482], boat: [0, 0.489, 0.432, 0.535], dino: [-90, 0.473, 0.42, 0.51], fish: [90, 0.432, 0.395, 0.499], whale: [-72, 0.487, 0.443, 0.537], train: [-50, 0.423, 0.36, 0.454], gem: [60, 0.405, 0.345, 0.458] };
const DIGT = ['shovel', 'rake', 'sieve'], CLNT = ['brush', 'spray'], DTOOL = [...DIGT, ...CLNT], TX = i => 690 + i * 232;
const SANDC = ['#e9c583', '#d9ae66', '#f3d9a4', '#c99a55'];
const shadeS = (x, y, w, a = .24) => { X.fillStyle = `rgba(120,85,40,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .16, 0, 0, TAU); X.fill(); };
const grainsS = (x, y, n, o = {}) => { for (let i = 0; i < n; i++) add({ x: x + rnd(-50, 50), y: y + rnd(-26, 20), k: 'grain', vx: rnd(-240, 240), vy: rnd(-420, -120), g: 1100, r: rnd(4, 11), c: pickOne(SANDC), life: rnd(.45, .85), ...o }); };
const said = {}, sayN = (n, max = 1) => { if ((said[n] || 0) < max) { said[n] = (said[n] || 0) + 1; AU.say('d_' + n); return true; } };
const isBtn = (x, y) => HIT.some(h => /^(b_|t_|u_)/.test(h.id) && Math.hypot(x - h.x, y - h.y) < h.r);
const standS = (n, x, feet, h, r = 0) => { shadeS(x, feet - 5, h * A[n].width / A[n].height * .46); at(n, x, feet - h / 2, h, r); };
const girlS = (x, feet, H) => { if (st.act !== 'idle' && now - (GS.actAt || 0) > 2.4) setAct('idle'); puppet(x, feet, H, { shadow: 'rgba(120,85,40,.25)' }); HIT.push({ id: 'girl', x, y: feet - H * .55, r: 170, low: 1, f: () => { AU.play('giggle'); react(pickOne(['p01', 'p06', 'p00'])); setAct(pickOne(['wave', 'jump', 'dance'])); } }); };
// ---------- 挖寶 ----------
let DG = null;
function newDig() { const L = TREAS.slice().sort(() => Math.random() - .5).slice(0, 4); DG = { m: MND.map((p, i) => ({ p, n: i ? L[i - 1] : 'shell', s: 0, t: -9 })), tool: 'shovel', ctool: 'brush', got: [], act: null, cl: null, did: false, t: now, load: 0 }; for (const k in said) delete said[k]; }
const nextM = () => DG.m.findIndex(m => m.s < 3);
// 工具喺手指邊嘅位置：掂住嘅係工具頭
function holdT(n, x, y, u = 0) { const q = { shovel: [66, -118, 290, .52], rake: [62, -112, 280, .5], sieve: [0, -96, 150, 0], brush: [54, -112, 290, .42], spray: [150, 26, 270, .05] }[n]; at('s_' + n, x + q[0], y + q[1], q[2], q[3] + u); }
function digAt(i) {
  const m = DG.m[i]; if (m.s >= 3 || DG.act || DG.cl) return; DG.act = { i, t: now, hit: false }; DG.did = true; if (m.s === 0) sayN('dig');
}
function sDig() {
  X.drawImage(A.bg_sand, 0, 0, VW, VH); const D = DG, n = D.got.length;
  D.m.map((m, i) => [m, i]).sort((a, b) => a[0].p[1] - b[0].p[1]).forEach(([m, i]) => {
    const [x, y, w] = m.p, a = D.act && D.act.i === i ? now - D.act.t : 9, sh = a > .2 && a < .5 ? Math.sin(a * 60) * 5 : 0, v = ['s_m1', 's_m1', 's_m2', 's_m3'][m.s], im = A[v], hh = w * im.height / im.width * (m.s === 1 ? .84 : 1); shadeS(x + 8, y - 18, w * .47);
    if (m.s < 3) { const I = A['s_' + m.n], h = Math.min(w * .5, w * .5 * I.height / I.width), K = PEEK[m.n], r = Math.sin(now * 2 + i * 2) * .04; at(I, x, y - K[1 + m.s] * w - (now - idleAt > 1 ? Math.abs(Math.sin(now * 3 + i * 1.3)) * 5 : 0), h, r + K[0] * Math.PI / 180, w * .5); }
    X.drawImage(im, x - w / 2 + sh, y - hh, w, hh); if (m.s < 3) HIT.push({ id: 'm' + i, x, y: y - hh * .6, r: w * .5, f: () => digAt(i) });
  });
  // 紅桶收住挖出嚟嘅沙
  shadeS(462, 1012, 96); kp('k_round_open' + Math.min(2, D.load / 4 | 0), 462, 1020, .8); girlS(235, 1000, 800);
  if (D.act) { const a = D.act, m = D.m[a.i], [x, y, w] = m.p, u = (now - a.t) / .62, top = y - w * .36, dip = Math.sin(cl(u * 1.4) * Math.PI);
    holdT(D.tool, x - 10 + (D.tool === 'rake' ? Math.sin(u * 14) * 34 : D.tool === 'sieve' ? Math.sin(u * 40) * 14 : 0), top - 60 + dip * 86, D.tool === 'sieve' ? 0 : u > .45 ? -(u - .45) * .9 : dip * .15);
    if (u > .4 && !a.hit) { a.hit = true; m.s++; D.load++; AU.fx('d_sdig', .9, rnd(.88, 1.12)); if (D.tool === 'sieve') AU.fx('d_spour', .5, 1.3); grainsS(x, top, 16); for (let k = 0; k < 14; k++) { const T_ = rnd(.55, .8); add({ x: x + rnd(-30, 30), y: top, k: 'grain', vx: (462 - x + rnd(-40, 40)) / T_, vy: (840 - top) / T_ - 700 * T_, g: 1400, r: rnd(4, 9), c: pickOne(SANDC), life: T_ }); } react(pickOne(['p01', 'p03', 'p04']), .7); }
    if (u >= 1) { D.act = null; if (m.s === 3) { AU.play('pop'); D.cl = { n: m.n, i: a.i, t: now, pts: null, done: 0 }; D.did = false; D.t = now; burst(x, top, 10, 380); later(.5, () => AU.say('d_brush')); } } }
  drawFX();
  if (D.cl) sClean();
  // 收集欄
  D.m.forEach((m, i) => { const x = 1370 + i * 112, y = 90, g = D.got[i]; if (i === n && !D.cl && 0) return; X.save(); X.fillStyle = g ? '#fff' : 'rgba(255,255,255,.7)'; X.shadowColor = 'rgba(90,60,30,.3)'; X.shadowBlur = 10; X.beginPath(); X.arc(x, y, 50, 0, TAU); X.fill(); X.restore(); X.lineWidth = 6; X.strokeStyle = g ? '#ffb84d' : '#ead3a6'; X.stroke(); if (g) at('s_' + g.n, x, y, 70 * (1 + .6 * Math.max(0, 1 - (now - g.t) * 4)), 0, 74); else { X.fillStyle = '#ead3a6'; starPath(X, x, y, 20); X.fill(); } });
  const inC = !!D.cl; DTOOL.forEach((t, i) => { const c = CLNT.includes(t), live = c === inC, on = live && (inC ? D.ctool : D.tool) === t; X.globalAlpha = live ? 1 : .38; bubble('t_' + t, TX(i), 968, 84, on, 's_' + t, () => { if (!live) { AU.play('giggle'); return; } if (inC) D.ctool = t; else D.tool = t; D.did = false; D.t = now - .4; AU.play('pick'); burst(TX(i), 900, 6, 240); AU.say(inC ? 'd_brush' : 'd_dig'); }); X.globalAlpha = 1; });
  button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('map'); }); const go_ = n >= 3 && !D.cl && !D.act; if (go_) nextBtn('k_round', 1770, 260, 104, () => { AU.play('magic'); go('castle'); }, true);
  // 示範：手揸住工具去最近嗰堆挖；挖夠三件就指住沙堡
  if (!D.cl && !D.act && !PT.down && !TR && now - D.t > .5 && (!D.did || now - idleAt > 5)) { const i = nextM(); if (i < 0 || (go_ && (now - idleAt) % 9 > 4.5)) { finger(1750, 280 + Math.abs(Math.sin(now * 3.4)) * 26); } else { const [x, y, w] = D.m[i].p, d = (now - D.t) % 2.6, k = ease(seg(d, .2, .95)), al = Math.min(seg(d, 0, .15), 1 - seg(d, 2.3, 2.6)), j = TX(DTOOL.indexOf(D.tool)), px = lerp(j, x, k), py = lerp(930, y - w * .42, k) + (d > 1 ? -Math.abs(Math.sin((d - 1) * 5)) * 60 + 40 : 0); target([x, y - w * .28], w * .42); X.globalAlpha = al; holdT(D.tool, px, py); finger(px + (D.tool === 'sieve' ? 70 : 100), py - 150, al); } }
}
// 掃乾淨：寶物上面有層沙，掃（或者噴水）到八成就自動乾淨
const CX_ = 1130, CY_ = 500, cbuf = mk(VW, VH), cg = cbuf.getContext('2d');
function cleanSetup(c) {
  const I = A['s_' + c.n], z = Math.min(500 / I.height, 640 / I.width), w = I.width * z, h = I.height * z; c.w = w; c.h = h; cg.globalCompositeOperation = 'source-over'; cg.clearRect(0, 0, VW, VH);
  const lay = r => { for (let a = 0; a < 16; a++) cg.drawImage(I, CX_ - w / 2 + Math.cos(a / 16 * TAU) * r, CY_ - h / 2 + Math.sin(a / 16 * TAU) * r, w, h); };
  lay(17); cg.globalCompositeOperation = 'source-in'; cg.fillStyle = '#8f6330'; cg.fillRect(0, 0, VW, VH); const t = mk(VW, VH), tg = t.getContext('2d'); tg.drawImage(cbuf, 0, 0); cg.globalCompositeOperation = 'source-over'; cg.clearRect(0, 0, VW, VH); lay(12);   // 沙層：外圈墨線＋沙面
  cg.globalCompositeOperation = 'source-atop'; cg.drawImage(A.bg_sand, 300, 480, 620, 250, CX_ - w / 2 - 10, CY_ - h / 2 - 10, w + 20, h + 20); const g = cg.createLinearGradient(CX_ - w / 2, CY_ - h / 2, CX_ + w / 2, CY_ + h / 2); g.addColorStop(0, 'rgba(214,160,86,.35)'); g.addColorStop(1, 'rgba(140,86,30,.55)'); cg.fillStyle = g; cg.fillRect(0, 0, VW, VH); for (let i = 0; i < 170; i++) { const q = rnd(3, 9), x = CX_ + rnd(-.52, .52) * w, y = CY_ + rnd(-.52, .52) * h; cg.beginPath(); cg.ellipse(x, y, q * 1.3, q, 0, 0, TAU); cg.fillStyle = pickOne(['rgba(140,92,40,.5)', 'rgba(255,236,190,.65)', 'rgba(176,124,62,.55)']); cg.fill(); } cg.globalCompositeOperation = 'destination-over'; cg.drawImage(t, 0, 0); cg.globalCompositeOperation = 'destination-out'; cg.lineCap = 'round';
  c.pts = []; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (i * i + j * j < 18) c.pts.push([CX_ + i * w * .1, CY_ + j * h * .1, 0]); c.all = c.pts.length; c.last = null;
}
function rub(x, y) {
  const c = DG.cl; if (!c || !c.pts || c.done || now - c.t < .3) return; const sp = DG.ctool === 'spray', R_ = sp ? 150 : 125, L = c.last || [x, y]; DG.did = true; cg.lineWidth = R_; cg.beginPath(); cg.moveTo(...L); cg.lineTo(x + .1, y); cg.stroke(); const n = Math.max(1, Math.hypot(x - L[0], y - L[1]) / 40 | 0);
  for (let k = 0; k <= n; k++) { const a = lerp(L[0], x, k / n), b = lerp(L[1], y, k / n); for (const p of c.pts) if (!p[2] && Math.hypot(p[0] - a, p[1] - b) < R_ * .56) p[2] = 1; } c.last = [x, y];
  const on = Math.abs(x - CX_) < c.w * .6 && Math.abs(y - CY_) < c.h * .6; if (on) { snd(sp ? 'wash' : 'brush', .15); if (Math.random() < .7) grainsS(x, y, 2, { vy: rnd(-220, 60) }); if (sp) for (let k = 0; k < 2; k++) add({ x: x + rnd(-40, 40), y: y + rnd(-40, 40), k: 'bubble', vy: 90, r: rnd(5, 12), life: .5 }); }
  if (c.pts.filter(p => p[2]).length / c.all >= .8) { c.done = now; AU.play('magic'); burst(CX_, CY_, 30, 820); react('p04', 2); setAct(pickOne(['jump', 'dance'])); AU.say(c.n === 'shell' ? 'd_pink' : 'd_found'); later(1.7, () => { AU.play('whoosh'); c.fly = now; }); }
}
function sClean() {
  const c = DG.cl, u = now - c.t, k = ease(seg(u, 0, .4)); if (!c.pts) cleanSetup(c); const f = c.fly ? ease(cl((now - c.fly) / .55)) : 0; X.fillStyle = `rgba(110,70,30,${.42 * k * (1 - f)})`; X.fillRect(0, 0, VW, VH);
  const I = A['s_' + c.n], tx = 1370 + DG.got.length * 112, z = lerp(1, 70 / c.h, f), px = lerp(CX_, tx, f), py = lerp(CY_, 90, f) - Math.sin(f * Math.PI) * 90; if (f < .02) { X.save(); X.translate(CX_, CY_); X.scale(k, k); const g = X.createRadialGradient(0, 0, 40, 0, 0, 430); g.addColorStop(0, 'rgba(255,246,205,.95)'); g.addColorStop(1, 'rgba(255,246,205,0)'); X.fillStyle = g; X.fillRect(-450, -450, 900, 900); X.restore(); }
  at(I, px, py, c.h * z * k * (c.done && !f ? 1 + .05 * Math.sin((now - c.done) * 9) : 1), c.done && !f ? Math.sin(now * 5) * .05 : 0); if (!c.done) { X.globalAlpha = k; X.drawImage(cbuf, 0, 0); X.globalAlpha = 1; } else if (now - c.done < .4) { X.globalAlpha = 1 - (now - c.done) / .4; X.drawImage(cbuf, 0, 0); X.globalAlpha = 1; }
  if (f >= 1) { DG.got.push({ n: c.n, t: now }); DG.cl = null; DG.did = false; DG.t = now + .6; AU.play('ding'); const n = DG.got.length; if (n === 3) later(.4, () => sayN('tocastle')); else if (n < 3) later(.4, () => sayN('more')); idleAt = now; drawFX(); return; }
  drawFX(); if (c.done) return; const w = DG.ctool, idle = !DG.did || now - idleAt > 4;
  if (PT.down && c.last) holdT(w, PT.x, PT.y, Math.sin(now * 22) * .06); else if (idle && !PT.down && !TR && u > .4) { const d = (now - Math.max(DG.t, c.t + .4)) % 3.2, g = ease(seg(d, .1, .7)), a = seg(d, .7, 2.8), al = Math.min(seg(d, 0, .15), 1 - seg(d, 2.9, 3.2)), qx = CX_ + Math.sin(a * TAU * 2.5) * c.w * .3, qy = CY_ - c.h * .26 + a * c.h * .5, x = lerp(TX(DTOOL.indexOf(w)), qx, g), y = lerp(930, qy, g); X.globalAlpha = Math.max(0, al); holdT(w, x, y); finger(x + (w === 'spray' ? 150 : 90), y - (w === 'spray' ? 0 : 140), Math.max(0, al)); }
}
INP.dig = { down(x, y) { if (!DG.cl) return false; if (isBtn(x, y)) return false; DG.cl.last = null; rub(x, y); return true; }, move(x, y) { if (DG.cl && DG.cl.last) rub(x, y); }, up() { if (DG.cl) DG.cl.last = null; } };
// ---------- 沙堡零件 ----------
const KU = 118, KC = Math.cos(Math.PI / 9), KS = Math.sin(Math.PI / 9), KX = 1100, KY = 790, KH = { round: 1.75, square: 1.75, flower: 1.75, gate: 1.4, cup: .95, hex: .95, cone: 1.28, swirl: 1.15, dome: .95 }, KT = { round: 0, square: 0, flower: 0, gate: 1, cup: 2, hex: 2, cone: 3, swirl: 3, dome: 3 }, MOLDS = ['gate', 'round', 'square', 'flower', 'cup', 'hex', 'cone', 'swirl', 'dome'];
const wp = (x, y, z) => [KX + x * KU, KY - (y * KC - z * KS) * KU];
function kp(n, x, y, k = 1, sy = 1) { const [a, b, w, h] = KPART[n], s = KU / 150 * k; X.drawImage(A[n], x - a * s, y - b * s * sy, w * s, h * s * sy); }
const COLS = { K: [0, .8, -1.75], L: [-2.5, .2, .15], R: [2.5, .2, .15], G: [0, .2, .15] }, SLOTO = ['G', 'L', 'R', 'K'];
let CT = null; const STX = 1748, STY = 856;
function newCastle() { CT = { col: { K: [], L: [], R: [], G: [] }, ph: 'water', mold: null, lv: 0, t: now, did: false, act: null, q: [STX, STY], wet: 0, deco: [], drag: null, n: 0 }; }
const pH = c => CT.col[c].reduce((s, p) => s + KH[p.n], 0);
function slotsFor(n) {                                                 // 呢個沙模可以放喺邊幾條柱
  const t = KT[n], o = []; for (const c of ['L', 'R', 'K', 'G']) { const s = CT.col[c], top = s.length && KT[s[s.length - 1].n]; if (c === 'G' ? t === 1 && !s.length : t === 0 ? !s.length : t === 2 ? s.length === 1 : t === 3 ? s.length && top !== 3 : false) o.push(c); } return o;
}
const slotXY = c => { const p = COLS[c]; return wp(p[0], p[1] + pH(c), p[2]); }, ground = () => SLOTO.every(c => CT.col[c].length), fullC = () => MOLDS.every(m => !slotsFor(m).length), midH = n => KH[n] * KC * KU / 2;
function softS(p, r, a) { const [x, y] = wp(...p), w = r * KU, g = X.createRadialGradient(0, 0, w * .55, 0, 0, w * 1.12); g.addColorStop(0, `rgba(90,55,20,${a})`); g.addColorStop(1, 'rgba(90,55,20,0)'); X.save(); X.translate(x, y); X.scale(1, KS); X.fillStyle = g; X.beginPath(); X.arc(0, 0, w * 1.12, 0, TAU); X.fill(); X.restore(); }
function drawCol(c) {
  const [x, y, z] = COLS[c], s = CT.col[c]; let h = y; s.forEach((p, i) => {
    const base = KT[p.n] < 2, wide = c === 'G' ? .8 : 1.02; softS([x + .05, h, z + .04], i ? .64 : wide, i ? .5 : .42); const [a, b] = wp(x, h, z), u = now - p.t; let sy = 1; if (p.cover) { sy = 1 - .1 * Math.max(0, Math.sin(cl(u / .22) * Math.PI)); kp('k_' + p.n + '_cover', a, b, 1, sy); } else { if (u < .5) sy = 1 + .06 * Math.sin(u * 22) * (1 - u * 2); kp('k_' + p.n, a, b, 1, sy); } h += KH[p.n];
  });
  if (s.length > 1 && KPART['k_' + s[0].n + '_f']) { const [a, b] = wp(x, y, z); kp('k_' + s[0].n + '_f', a, b); }
}
function drawCastle() { const [a, b] = wp(0, 0, 0); shadeS(a, b + 36, 480, .16); kp('k_base', a, b); for (const c of ['K', 'G', 'L', 'R']) drawCol(c); }
const topCol = () => ['L', 'R', 'K', 'G'].find(c => { const s = CT.col[c]; return s.length && s[s.length - 1].cover; });
const setPh = (p, v) => { CT.ph = p; CT.t = now; CT.did = false; if (v) AU.say('d_' + v); };
const PULL = [];                                                       // 拎走緊嘅膠模
function pickMold(n) {
  if (!['mold', 'fill', 'put'].includes(CT.ph) || CT.act) return; if (!slotsFor(n).length) { AU.play('giggle'); CT.wob = { n, t: now }; react('p01', .8); return; } CT.mold = n; CT.lv = 0; CT.q = [STX, STY]; AU.play('pick'); setPh('fill'); sayN('fill', 2) || AU.stopSay();
}
function scoop() { if (CT.ph !== 'fill' || CT.act) return; CT.did = true; CT.act = { k: 'scoop', t: now, hit: false }; }
function putAt(c) { CT.act = { k: 'fly', t: now, c, from: CT.q.slice() }; CT.did = true; AU.play('whoosh'); }
function pat() { const c = topCol(), p = CT.col[c][CT.col[c].length - 1]; p.t = now; CT.did = true; CT.pats++; AU.fx('d_sdig', .8, .62); const [x, y] = slotXY(c); grainsS(x, y, 7); burst(x, y - 20, 4, 200); if (CT.pats >= 2) later(.35, () => { if (CT.ph === 'pat') { setPh('lift'); sayN('lift', 2); } }); }
function lift() {
  if (CT.ph !== 'lift') return; const c = topCol(), s = CT.col[c], p = s[s.length - 1], h = pH(c) - KH[p.n], [x, y] = wp(COLS[c][0], COLS[c][1] + h, COLS[c][2]); p.cover = false; p.t = now; PULL.push({ n: p.n, x, y, t: now }); CT.n++; CT.mold = null; AU.play('magic'); AU.fx('d_spour', .35, 1.2); grainsS(x, y - 20, 14); burst(x, y - midH(p.n), 20, 560); react(pickOne(['p04', 'p06']), 1.6); setAct(pickOne(['jump', 'wave', 'dance'])); setPh('mold');
  if (ground() && !CT.gd) { CT.gd = 1; AU.say('d_wow'); AU.ducks(5, .5, .8); later(2.3, () => sayN('higher')); } else if (sayN('wow', 3)) later(2.2, () => { if (CT.ph === 'mold') sayN('mold', 3); }); if (fullC()) { AU.ducks(9, .8, .9, true); later(1.6, () => { if (CT.ph === 'mold') toDeco(); }); }
}
function toDeco() { setPh('deco'); AU.say('d_deco'); CT.wait = null; }
// ---------- 裝飾 ----------
const STICK = { flag: .06, flag2: .07, flag3: .07, pinwheel: .5, parasol: .5 }, decoList = () => [...new Set(['flag', 'flag2', 'flag3', 'pinwheel', 'parasol', ...DG.got.map(g => g.n)])];
const dH = n => STICK[n] !== undefined ? n === 'parasol' ? 165 : 150 : 104, apex = c => { const s = CT.col[c], t = s[s.length - 1], [x, y] = slotXY(c); return [x, y + (KT[t.n] === 3 ? t.n === 'cone' ? 4 : 10 : 2)]; };
function drawDeco(d) { const n = 's_' + d.n, i = A[n], h = dH(d.n), z = h / i.height * (1 + .35 * Math.max(0, 1 - (now - d.t) * 5)); X.save(); X.translate(d.x, d.y); if (STICK[d.n] !== undefined) { X.rotate(Math.sin(now * 2.6 + d.x) * (d.n === 'parasol' ? .02 : .045)); X.scale(z, z); X.drawImage(i, -i.width * STICK[d.n], -i.height); } else { const zz = Math.min(z, 128 / i.width); X.scale(zz, zz); X.fillStyle = 'rgba(90,55,20,.3)'; X.beginPath(); X.ellipse(4 / zz, i.height * .46, i.width * .42, i.height * .1, 0, 0, TAU); X.fill(); X.drawImage(i, -i.width / 2, -i.height / 2); } X.restore(); }
const onC = (x, y) => x > 600 && x < 1610 && y > 90 && y < 872;
function dropDeco(d, x, y) {
  if (STICK[d.n] !== undefined) { let b = null, q = 130; for (const c of ['L', 'R', 'K']) { const a = apex(c), k = Math.hypot(a[0] - x, a[1] - y); if (k < q && !CT.deco.some(e => e !== d && e.x === a[0] && e.y === a[1])) { q = k; b = a; } } if (b) [x, y] = b; } d.x = x; d.y = y; d.t = now; if (!CT.deco.includes(d)) CT.deco.push(d); if (CT.deco.length > 24) CT.deco.shift(); AU.play('pop'); burst(x, y - 40, 9, 320); react(pickOne(['p04', 'p01', 'p06']), .8);
}
const freeSpot = n => { if (STICK[n] !== undefined) for (const c of ['K', 'L', 'R']) { const a = apex(c); if (!CT.deco.some(e => e.x === a[0] && e.y === a[1])) return a; } const G_ = [[-1.55, .62], [1.55, .62], [-.95, 1.25], [.95, 1.25], [-2.5, 1.3], [2.5, 1.3], [-3.3, .95], [3.3, .95]].map(([x, z]) => wp(x, .2, z)).map(p => [p[0], p[1] - (STICK[n] !== undefined ? 0 : 34)]); return G_.find(p => !CT.deco.some(e => Math.hypot(e.x - p[0], e.y - p[1]) < 60)) || [rnd(700, 1500), 830]; };
// ---------- 起沙堡場景 ----------
INP.castle = {
  down(x, y) {
    const C = CT; if (isBtn(x, y) && !(C.ph === 'deco' && y > 870)) return false; if (C.act) return true;
    if (C.ph === 'water') { if (x > 1300 && y > 300) { pour(); return true; } return false; }
    if (C.ph === 'fill') { if (x > 560 && y < 880) { scoop(); return true; } return false; }
    if (C.ph === 'put') { if (y > 880) return false; if (Math.abs(x - C.q[0]) < 175 && y > C.q[1] - 340) { C.drag = { x0: x, y0: y, dx: C.q[0] - x, dy: C.q[1] - y, far: 0 }; C.did = true; AU.play('pick'); return true; } let b = null, k = 190; for (const c of slotsFor(C.mold)) { const s = slotXY(c), d = Math.hypot(s[0] - x, s[1] - midH(C.mold) - y); if (d < k) { k = d; b = c; } } if (b) { putAt(b); return true; } return x > 520; }
    if (C.ph === 'pat') { if (onC(x, y)) { if (now - (C.lp || 0) > .16 && C.pats < 2) { C.lp = now; pat(); } return true; } return false; }
    if (C.ph === 'lift') { if (onC(x, y)) { C.drag = { x0: x, y0: y }; C.did = true; return true; } return false; }
    if (C.ph === 'deco') {
      if (y > 870) { const h = HIT.find(q => q.id.startsWith('u_') && Math.hypot(x - q.x, y - q.y) < q.r); if (!h) return false; const n = h.id.slice(2), old = STICK[n] === undefined && C.deco.find(d => d.n === n); C.drag = { d: old || { n }, x0: x, y0: y, nw: 1 }; if (old) C.deco = C.deco.filter(d => d !== old); C.did = true; AU.play('pick'); return true; }
      for (let i = C.deco.length - 1; i >= 0; i--) { const d = C.deco[i], cy = STICK[d.n] !== undefined ? d.y - dH(d.n) * .55 : d.y; if (Math.hypot(d.x - x, cy - y) < 72) { C.deco.splice(i, 1); C.drag = { d, x0: x, y0: y }; AU.play('pick'); return true; } }
    } return false;
  },
  move(x, y) { const C = CT, d = C.drag; if (!d) return; if (C.ph === 'put') { d.far = Math.max(d.far, Math.hypot(x - d.x0, y - d.y0)); C.q = [x + d.dx, y + d.dy]; } else if (C.ph === 'lift') { d.k = Math.max(0, d.y0 - y); if (d.k > 70) { C.drag = null; lift(); } } },
  up(x, y) {
    const C = CT, d = C.drag; if (!d) return; C.drag = null;
    if (C.ph === 'put') { const L = slotsFor(C.mold); let b = null, k = 210; for (const c of L) { const s = slotXY(c), e = Math.min(Math.hypot(s[0] - C.q[0], s[1] - C.q[1]), Math.hypot(s[0] - x, s[1] - midH(C.mold) - y)); if (e < k) { k = e; b = c; } } if (!b && d.far < 30) b = sug(C.mold); if (b) putAt(b); else { AU.play('pop'); C.back = now; } }
    else if (C.ph === 'lift') lift();
    else if (C.ph === 'deco') { const far = Math.hypot(x - d.x0, y - d.y0) > 40; if (d.nw && !far) dropDeco(d.d, ...freeSpot(d.d.n)); else if (onC(x, y)) dropDeco(d.d, x, y + (STICK[d.d.n] !== undefined ? 60 : 0)); else { AU.play('pop'); burst(x, y, 6, 220); } }
  }
};
const sug = n => { const L = slotsFor(n); return SLOTO.find(c => L.includes(c) && c !== 'K') || L[0]; };
function pour() { if (CT.ph !== 'water' || CT.act) return; CT.did = true; CT.act = { k: 'pour', t: now }; AU.fx('d_swater', .9); }
const wantM = () => { for (const [c, m] of [['G', 'gate'], ['L', 'round'], ['R', 'round'], ['K', 'square']]) if (!CT.col[c].length) return m; return slotsFor('cup').includes('K') ? 'cup' : ['cone', 'swirl', 'dome'].find(m => slotsFor(m).length); };
function station(C) {                                                  // 右邊嘅濕沙堆同膠模
  const dry = C.ph === 'water'; shadeS(STX, STY + 8, 150); const w = 1 - .1 * 0; at('s_pile', STX, STY - 62, 150, 0, 330); if (C.wet > 0) { X.globalAlpha = C.wet; at(wetPile(), STX, STY - 62, 150, 0, 330); X.globalAlpha = 1; }
  if (!C.mold || C.ph === 'pat' || C.ph === 'lift' || (C.act && C.act.k === 'fly')) return; const k = C.mold === 'gate' ? .62 : .92; const mv = C.ph === 'put' && (C.drag || Math.hypot(C.q[0] - STX, C.q[1] - STY) > 4), z = C.drag ? 1 : k; if (mv) return; const pop = back(cl((now - C.t) / .3)); kp('k_' + C.mold + '_open' + C.lv, C.q[0], C.q[1], C.ph === 'fill' && C.lv === 0 && !C.act ? k * Math.max(.2, pop) : k); at(C.wet > .5 ? wetPile() : 's_pile', STX, STY + 2, 66, 0, 300);
}
let WP = null; const wetPile = () => { if (!WP) { const i = A.s_pile; WP = mk(i.width, i.height); const g = WP.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(140,85,25,.34)'; g.fillRect(0, 0, WP.width, WP.height); } return WP; };
function sCastle() {
  const C = CT, end = C.ph === 'end'; X.drawImage(A.bg_sand, 0, 0, VW, VH); const hot = C.ph === 'put' && !C.act ? slotsFor(C.mold) : []; drawCastle(); C.deco.forEach(drawDeco);
  if (end) { sHome(); return; }
  // 放得嘅位：半透明影子＋閃框
  hot.forEach(c => { const [x, y] = slotXY(c), n = C.mold, near_ = C.drag && Math.hypot(C.q[0] - x, C.q[1] - y) < 210; X.globalAlpha = (near_ ? .8 : .42) + .14 * Math.sin(now * 6); kp('k_' + n, x, y); X.globalAlpha = 1; if (!near_) { X.save(); X.globalAlpha = .7 + .3 * Math.sin(now * 6); const w = (n === 'gate' ? 1.5 : KT[n] === 0 ? 1.1 : .78) * KU; for (const [lw, co] of [[13, '#fff'], [7, '#ff6f9c']]) { X.beginPath(); X.ellipse(x, y, w, w * KS + 6, 0, 0, TAU); X.setLineDash([20, 22]); X.lineDashOffset = -now * 40; X.lineCap = 'round'; X.lineWidth = lw; X.strokeStyle = co; X.stroke(); } X.restore(); } });
  girlS(270, 1000, 800); if (C.ph !== 'deco') station(C);
  const show = !PT.down && !TR && !C.act && now - C.t > .45 && (!C.did || now - idleAt > 5), d = (now - C.t) % 2.8, k = ease(seg(d, .2, 1.05)), al = Math.max(0, Math.min(seg(d, 0, .15), 1 - seg(d, 2.5, 2.8))), a = C.act, u = a ? now - a.t : 0;
  // 淋水
  if (C.ph === 'water') { let x = STX - 260, y = 500, r = 0; const on = [STX - 175, 545]; if (a) { const m = ease(cl(u / .3)); x = lerp(x, on[0], m); y = lerp(y, on[1], m); r = .5 * m; if (u > .3 && u < 1.5) for (let i = 0; i < 3; i++) add({ x: STX - 28 + rnd(-34, 34), y: 590 + rnd(-10, 10), k: 'drop', vx: rnd(-20, 90), vy: 200, g: 900, r: rnd(5, 9), life: .5 }); C.wet = seg(u, .35, 1.4); if (u > 1.7) { C.act = null; AU.play('ding'); setPh('mold', 'mold'); said.mold = 1; } } else if (show) { x = lerp(x, on[0], k); y = lerp(y, on[1], k); r = d > 1.05 ? .45 * ease(seg(d, 1.05, 1.35)) : 0; } else y += Math.sin(now * 3) * 8; X.save(); X.translate(x, y); X.scale(-1, 1); at('s_can', 0, 0, 230, -r); X.restore(); if (!a) target([STX, STY - 60], 150); if (show) finger(x - 40, y - 10, al); }
  // 入沙
  if (C.ph === 'fill') { const H = KH[C.mold] * KC * KU * (C.mold === 'gate' ? .62 : .92) + 70, pt = t => t < .45 ? [lerp(STX - 60, STX - 130, ease(t / .45)), lerp(STY - H - 60, STY - 20, ease(t / .45)), .1] : [lerp(STX - 130, STX - 5, ease((t - .45) / .55)), lerp(STY - 20, STY - H, Math.sin((t - .45) / .55 * Math.PI / 2)), -.2]; let q = [STX - 120, STY - 130, 0], f = 0;
    if (a) { const t = cl(u / .6); q = pt(t); if (u > .3 && !a.s) { a.s = 1; AU.fx('d_sdig', .9, rnd(.9, 1.1)); grainsS(STX - 150, STY - 10, 9); } if (t >= 1 && !a.hit) { a.hit = 1; C.lv++; AU.fx('d_spour', .6, 1.1); grainsS(STX, STY - H, 12, { vy: rnd(-160, 40), vx: rnd(-90, 90) }); } if (u > .85) { C.act = null; if (C.lv >= 2) { setPh('put'); sayN('put', 2); } } } else if (show) { q = pt(cl(d / 1.5)); f = al; } at('s_shovel', q[0] - 66, q[1] - 118, 290, -.52 + q[2]); if (f) { X.save(); X.translate(q[0] - 118, q[1] - 170); X.scale(-1, 1); finger(0, 0, f); X.restore(); } if (!a) target([STX, STY - H * .55], 160); }
  // 放上去：拖住、彈返、示範
  if (C.ph === 'put') {
    if (!C.drag && !a) C.q = [lerp(C.q[0], STX, .18), lerp(C.q[1], STY, .18)];
    if (C.drag || (!a && Math.hypot(C.q[0] - STX, C.q[1] - STY) > 4)) kp('k_' + C.mold + '_open2', C.q[0], C.q[1], C.drag ? 1 : C.mold === 'gate' ? .7 : .95);
    if (show) { const s = slotXY(sug(C.mold)), x = lerp(STX, s[0], k), y = lerp(STY, s[1], k) - Math.sin(k * Math.PI) * 120; X.globalAlpha = al * .85; kp('k_' + C.mold + '_open2', x, y, C.mold === 'gate' ? lerp(.62, 1, k) : 1); finger(x + 30, y - midH(C.mold), al); }
    if (a && a.k === 'fly') { const s = slotXY(a.c), m = ease(cl(u / .35)), fl = cl((u - .3) / .38), x = lerp(a.from[0], s[0], m), y = lerp(a.from[1], s[1], m) - Math.sin(cl(u / .68) * Math.PI) * 90, h = midH(C.mold), z = Math.abs(Math.cos(fl * Math.PI)); X.save(); X.translate(x, y - h); X.scale(1, Math.max(.04, z)); X.translate(0, h); kp('k_' + C.mold + (fl < .5 ? '_open2' : '_cover'), 0, 0); X.restore(); if (u > .7) { C.col[a.c].push({ n: C.mold, cover: true, t: now }); C.act = null; C.pats = 0; AU.fx('d_sdig', 1, .7); grainsS(s[0], s[1], 12); setPh('pat'); sayN('pat', 2); } }
  }
  const tc = topCol();
  if (C.ph === 'pat' && tc) { const p = slotXY(tc); if (show) finger(p[0], p[1] - 20 - Math.abs(Math.sin(now * 5)) * 70); }
  if (C.ph === 'lift' && tc) { const p = slotXY(tc); X.save(); X.translate(p[0] - 80, p[1] + 60 - (now * 90 % 40)); X.lineCap = X.lineJoin = 'round'; for (const [w, c] of [[30, '#fff'], [15, '#ff6f9c']]) { X.lineWidth = w; X.strokeStyle = c; X.beginPath(); X.moveTo(0, 60); X.lineTo(0, -60); X.moveTo(-34, -24); X.lineTo(0, -60); X.lineTo(34, -24); X.stroke(); } X.restore(); if (show) finger(p[0], p[1] + 70 - k * 170, al); }
  for (let i = PULL.length - 1; i >= 0; i--) { const p = PULL[i], v = (now - p.t) / .7; if (v >= 1) { PULL.splice(i, 1); continue; } X.globalAlpha = 1 - seg(v, .55, 1); kp('k_' + p.n + '_cover', p.x + v * v * 60, p.y - ease(v) * 330); X.globalAlpha = 1; }
  drawFX();
  // 底部：九個沙模，或者裝飾
  if (C.ph === 'deco') {
    const L = decoList(), gap = Math.min(150, 1290 / (L.length - 1)), bx = i => 1130 + (i - (L.length - 1) / 2) * gap; L.forEach((n, i) => { const used = STICK[n] === undefined && C.deco.some(e => e.n === n); X.globalAlpha = used ? .4 : 1; bubble('u_' + n, bx(i), 972, 66, false, 's_' + n, null); X.globalAlpha = 1; });
    if (C.drag) drawDeco({ ...C.drag.d, x: PT.x, y: PT.y + (STICK[C.drag.d.n] !== undefined ? 60 : 0), t: -9 }); const ok = C.deco.length >= 3; nextBtn('h_fever_3', 1770, 250, 108, () => { AU.play('magic'); setPh('end'); C.e0 = now; HIT = []; AU.say('d_home'); setAct('walk'); AU.ducks(6, .8, .7); }, ok);
    if (show && !ok) { const i = C.deco.length % L.length, s = freeSpot(L[i]), x = lerp(bx(i), s[0], k), y = lerp(960, s[1], k); X.globalAlpha = al; drawDeco({ n: L[i], x, y, t: -9 }); X.globalAlpha = 1; finger(x, y - 30, al); } else if (ok && !C.drag) hint(1750, 270, 3);
  } else if (C.ph !== 'water') {
    const pk = ['mold', 'fill', 'put'].includes(C.ph) && !(a && a.k === 'fly'), w = C.ph === 'mold' && wantM(); MOLDS.forEach((n, i) => { const x = 520 + i * 142, can = pk && slotsFor(n).length, wb = C.wob && C.wob.n === n ? Math.sin((now - C.wob.t) * 30) * 8 * Math.max(0, 1 - (now - C.wob.t) * 2) : 0, y = 972 - (n === w ? Math.abs(Math.sin(now * 5)) * 12 : 0); X.globalAlpha = can || C.mold === n ? 1 : .32; bubble('t_' + n, x + wb, y, 65, C.mold === n && C.ph !== 'mold', 'k_' + n + '_cover', () => pickMold(n)); X.globalAlpha = 1; });
    const rdy = ground() && C.ph === 'mold'; if (rdy) nextBtn('s_flag', 1770, 250, 104, () => { AU.play('magic'); toDeco(); }, C.n >= 7); if (w && show && now - C.t > 1) { if (rdy && C.n >= 7 && now % 8 > 4) tapAt(1750, 260); else tapAt(520 + MOLDS.indexOf(w) * 142, 950); }
  }
  button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('map'); });
}
// ---------- 鴨仔入伙 ----------
function sHome() {
  const C = CT, u = now - C.e0, door = wp(0, .2, .5), dw = .5 * KU, dh = 1.02 * KC * KU; if (now - (C.pet || 0) > .13) { C.pet = now; add({ x: rnd(VW), y: -30, k: 'petal', vy: rnd(130, 240), r: rnd(9, 17), life: 6, c: pickOne(['#ffe08a', '#ffb3c9', '#9fe0c8', '#fff', '#a9d8f5']) }); }
  // 第一隻行入城門，喺門口探頭；另外兩隻喺門口兩邊跳
  const W_ = [['h_fever_3', 0, .3], ['h_tummy_3', -1, 1.1], ['h_cold_3', 1, 1.7]]; W_.slice(1).forEach(([n, s, t0], i) => { const k = ease(seg(u, t0, t0 + 2)), x = lerp(1980, KX + s * 235, k), y = lerp(960, 872, k), j = Math.abs(Math.sin(now * (k < 1 ? 9 : 4.6) + i)) * (k < 1 ? 22 : 26); shadeS(x, y - 4, 56); at(n, x, y - j - 82, 165, Math.sin(now * 5 + i) * .06); HIT.push({ id: 'd' + i, x, y: y - 80, r: 95, f: () => { AU.ducks(4, .4, 1); burst(x, y - 120, 10, 360, 'heart', { c: '#ff8fb4' }); } }); });
  { const k = ease(seg(u, .3, 2.1)), g = ease(seg(u, 2.1, 2.7)), bk = ease(seg(u, 3.1, 3.6)); if (g < 1) { const x = lerp(1960, door[0], k), h = lerp(200, 128, k), y = lerp(950, door[1] + 26, k) - g * 26; shadeS(x, y - 3, h * .32); at('h_fever_3', x, y - h / 2 - Math.abs(Math.sin(now * 9)) * 18 * (1 - g), h * (1 - g * .15)); } else { X.save(); X.beginPath(); X.moveTo(door[0] - dw + 6, door[1]); X.lineTo(door[0] - dw + 6, door[1] - dh + dw); X.arc(door[0], door[1] - dh + dw, dw - 6, Math.PI, 0); X.lineTo(door[0] + dw - 6, door[1]); X.closePath(); X.clip(); at('h_fever_3', door[0] + lerp(90, 0, bk), door[1] - 48 - Math.abs(Math.sin(now * 4)) * 5, 108, Math.sin(now * 3) * .06); X.restore(); } }
  girlS2(270, 1000, 800, u); drawFX(); label('鴨仔有屋住喇！', 575, 130, 88, -.04, (u - .4) * 3, '#ffb03a');
  if (u > 3.6) { if (!C.st) { C.st = 1; AU.play('stamp'); SP.award++; try { localStorage.setItem('duckpark_sand', SP.award); } catch (e) {} burst(1730, 330, 26, 700); later(.8, () => AU.say('d_award')); later(4.6, () => AU.ducks(14, 1.1, .9, true)); } at('s_award', 1730, 330, 380 * lerp(2.2, 1, ease(seg(u, 3.6, 3.82))), .06 + Math.sin(now * 2) * .03); }
  button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('map'); }); if (u > 4.8) { button('again', 1640, 660, 72, '#ff9fc0', () => { AU.play('magic'); go('dig'); }); button('home', 1820, 660, 72, '#7ccf72', () => { AU.play('pop'); go('map'); }, true); }
}
function girlS2(x, feet, H, u) { if (now - (GS.actAt || 0) > 2.6 || st.act === 'walk') setAct(pickOne(['dance', 'jump', 'wave', 'dance'])); if (now > GS.faceUntil) react(pickOne(['p04', 'p06', 'p00']), 2); puppet(x, feet, H, { shadow: 'rgba(120,85,40,.25)' }); HIT.push({ id: 'girl', x, y: feet - H * .55, r: 170, low: 1, f: () => { AU.play('giggle'); AU.ducks(5, .5, .9); setAct('jump'); } }); }
const SANDPIT = { enter(n) {
  if (n === 'dig') { newDig(); DG.t = now + 1.2; later(.8, () => sayN('pick')); }
  if (n === 'castle') { if (!DG) newDig(); newCastle(); PULL.length = 0; CT.t = now + 1; later(.8, () => sayN('water')); }
} };
Object.assign(SCN, { dig: sDig, castle: sCastle }); OPEN.sand = 'dig';
