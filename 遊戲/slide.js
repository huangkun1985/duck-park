// 滑滑梯：砌三截滑道 build → 擺機關 gad → 揀落點 land → 揀坐墊 seat → 逐個瀡 ride（跳起攞星星）→ 大家一齊瀡 train → end。共用 game.js 嘅人偶、按鈕、特效、語音
// 滑梯零件 l_* 由 滑滑梯\滑梯模型\出零件.py 計出嚟；SLP＝錨點 [x, y, 闊, 高]（170 px = 1 單位）同 path_*（49 點路徑）
const SL = { award: 0 }; try { SL.award = +localStorage.getItem('duckpark_slide') || 0; } catch (e) {}
const LK = 100, LX = 575, LY = 690, L_CA = Math.cos(14 * Math.PI / 180), L_SA = Math.sin(14 * Math.PI / 180), L_CP = Math.cos(25 * Math.PI / 180), L_SP = Math.sin(25 * Math.PI / 180), LZ = 3.7;
const lp = ([x, y, z]) => [LX + (x * L_CA + y * L_SA) * LK, LY - (z * L_CP + (y * L_CA - x * L_SA) * L_SP) * LK], ldep = ([x, y, z]) => (x * L_SA - y * L_CA) * L_CP + z * L_SP;
const PCS = ['straight', 'wave', 'spiral', 'tunnel', 'bells'], SEATS = ['ring', 'mat', 'card'], DUCKS = ['h_fever_3', 'h_tummy_3', 'h_cold_3'], LEGK = .2129;
const GADS = ['bubble', 'spray', 'drum', 'horn', 'party', 'xylo'], LANDS = ['ball', 'foam', 'cube'], NSTAR = 12;
const BALLC = ['#ff7f9f', '#ffd454', '#6cc3ea', '#a9d86e', '#c5a3ee', '#ff9a5c'];
const kl = (n, p, k = 1) => { const q = SLP[n], s = LK / 170 * k, [x, y] = p.length === 3 ? lp(p) : p; X.drawImage(A[n], x - q[0] * s, y - q[1] * s, q[2] * s, q[3] * s); };
let SD = null, ZM = { z: 1, x: 0, y: 0 };
const lsaid = {}, lsay = (n, max = 1) => { if ((lsaid[n] || 0) < max) { lsaid[n] = (lsaid[n] || 0) + 1; AU.say('l_' + n); return true; } };
function newSlide(keep) {
  SD = { pcs: keep ? SD.pcs : [], gad: keep ? SD.gad : [], land: keep ? SD.land : null, landT: now - 9, star: [], bag: [], train: 0, slow: 0, ph: keep ? 'seat' : 'build', t: now, did: false, fly: null, drag: null, seat: null, q: [], rides: [], pool: [], bell: {}, stars: 0, e0: 0, st: 0, poolT: now - 9, wob: {}, cam: 1 };
  relay(); for (const k in lsaid) delete lsaid[k];
}
// 每截擺喺邊：前一截嘅尾就係下一截嘅頭；砌滿三截自動加出口同波波池（冇用螺旋就用長出口補返高度）
function relay() {
  let p = [0, 0, LZ]; const L = []; const put = k => { const o = p, Q = SLP['path_' + k]; L.push({ k, o, P: Q.map(q => [q[0] + o[0], q[1] + o[1], q[2] + o[2]]) }); p = L[L.length - 1].P[48]; };
  SD.pcs.forEach(put); SD.next = p; if (SD.pcs.length === 3) { put(SD.pcs.includes('spiral') ? 'exit' : 'exitL'); SD.poolAt = [p[0] + 1.25, 0, 0]; } SD.L = L;
  let s = 0; SD.R = []; SD.slots = []; L.forEach((m, i) => m.P.forEach((q, j) => { if (j) s += Math.hypot(q[0] - m.P[j - 1][0], q[1] - m.P[j - 1][1], q[2] - m.P[j - 1][2]); if (j || !i) SD.R.push({ s, q, i, u: j / 48 }); })); SD.len = s;
  // 機關企喺滑梯後面：普通滑道兩個位，出口一個；螺旋冇位（後面有彎）
  L.forEach((m, i) => { if (m.k === 'spiral') return; for (const u of m.k[0] === 'e' ? [.5] : m.k === 'bells' ? [.37, .64] : [.3, .75]) { const q = m.P[Math.round(u * 48)], b = q[2] + (m.k === 'tunnel' ? 1.42 : m.k === 'bells' ? 1.5 : .44); SD.slots.push({ q, at: [q[0], .68, b], s: SD.R.find(e => e.i === i && e.u >= u - .01).s }); } });
}
// 星星：每人落去之前擺三粒新嘅；一齊瀡嗰陣擺返未攞到嗰啲（行過就自動攞到）。隧道入面同螺旋下層唔放
function stars(n, off) { const D = SD; D.star = []; for (let i = 0; i < n; i++) { let s = D.len * (n < 4 ? .13 + off + .27 * i : .06 + .88 * i / Math.max(1, n - 1)); if (n < 4) for (let k = 0; k < 40; k++) { const o = onTrack(s), m = D.L[o.i].k; if ((m === 'spiral' && o.u > .5) || (m === 'tunnel' && o.u > .08 && o.u < .92) || D.star.some(e => Math.abs(e.s - s) < 1.1)) s += .1; else break; } s = Math.min(s, D.len - .15); const p = onTrack(s).q; D.star.push({ s, p: [p[0], p[1], p[2] + 1.42], got: 0 }); } }
const nStar = () => SD.bag.length;
function grab(r, e) {
  const D = SD; if (e.got) return; e.got = now; D.bag.push(e); const [x, y] = lp(e.p); burst(x, y, 9, 300); AU.play('ding'); if (D.slow) { D.slow = 0; D.taught = 1; }
  if (nStar() === NSTAR) later(.4, () => { AU.play('magic'); lsay('all'); AU.ducks(6, .6, .9); for (let i = 0; i < 3; i++) later(i * .25, () => { const q = r && r.ph === 'go' ? lp(onTrack(Math.min(r.s, D.len)).q) : [x, y]; burst(q[0], q[1] - 60, 18, 560); }); });
}
// 機關：有人經過或者撳佢就發動
function trig(g, r) {
  const D = SD, sl = D.slots[g.i]; if (!sl || now - g.t < .5) return; g.t = now; const [x, y] = lp(sl.at), Y = y - 50;
  if (g.n === 'bubble') { AU.play('pop'); for (let i = 0; i < 16; i++) add({ x: x + rnd(-20, 20), y: Y, k: 'bubble', vx: rnd(-90, 90), vy: rnd(-170, -50), g: -40, r: rnd(6, 17), life: rnd(1.2, 2.2), t: now + i * .05 }); }
  if (g.n === 'spray') { AU.fx('d_swater', .6, 1.3); for (let i = 0; i < 26; i++) add({ x, y: Y - 10, k: 'drop', vx: rnd(-200, 200), vy: rnd(-330, -160), g: 620, r: rnd(4, 7), life: rnd(.6, 1), t: now + i * .03 }); }
  if (g.n === 'drum') { AU.fx('l_drum', 1); later(.16, () => AU.fx('l_drum', 1, 1.2)); later(.32, () => AU.fx('l_drum', 1, 1.4)); burst(x, Y - 20, 8, 260); if (r) r.hop = now; }
  if (g.n === 'horn') { AU.fx('l_horn', .8); later(.3, () => AU.ducks(2, .3, .8)); burst(x - 40, Y, 7, 260, 'spark'); }
  if (g.n === 'party') { AU.play('whoosh'); AU.play('pop'); for (let i = 0; i < 26; i++) add({ x: x + rnd(-14, 14), y: Y - 30, k: 'petal', vx: rnd(-210, 210), vy: rnd(-430, -190), g: 420, r: rnd(5, 9), life: rnd(1, 1.7), c: pickOne(BALLC) }); }
  if (g.n === 'xylo') { AU.play('glitter'); [0, 1, 2, 3, 4].forEach(i => later(i * .08, () => { add({ x: x - 32 + i * 16, y: Y - 20, vx: 0, vy: -170, g: 60, r: 13, c: ['#ff7f7f', '#ff9a5c', '#ffd454', '#6cc3ea', '#c5a3ee'][i], life: .8 }); })); }
}
function putGad(n, i) { const D = SD; if (i < 0) return; D.gad.push({ n, i, t: now - 9, p: now }); D.did = true; AU.play('stamp'); later(.12, () => { const g = D.gad.find(e => e.n === n); if (g) trig(g); }); react(pickOne(['p04', 'p06', 'p00']), 1); if (D.gad.length === Math.min(GADS.length, D.slots.length)) later(1.5, () => { if (SD.ph === 'gad') toLand(); }); }
const freeSlot = () => SD.slots.findIndex((_, i) => !SD.gad.some(g => g.i === i));
function toLand() { const D = SD; D.ph = 'land'; D.t = now; D.did = false; AU.play('magic'); lsay('land'); }
function pickLand(n) { const D = SD; if (D.land) return; D.land = n; D.landT = now; D.did = true; AU.play('pick'); AU.fx('l_balls', .7); const [x, y] = lp(D.poolAt); burst(x, y - 40, 16, 460); later(1.1, () => { if (SD === D && D.ph === 'land') { D.ph = 'seat'; D.t = now; D.did = false; lsay('seat'); } }); }
function onTrack(s) { const R = SD.R; let a = 0, b = R.length - 1; while (b - a > 1) { const m = a + b >> 1; if (R[m].s <= s) a = m; else b = m; } const A_ = R[a], B = R[b], k = cl((s - A_.s) / (B.s - A_.s || 1)), u0 = B.i === A_.i ? A_.u : 0; return { q: [0, 1, 2].map(i => lerp(A_.q[i], B.q[i], k)), i: B.i, u: lerp(u0, B.u, k), d: [B.q[0] - A_.q[0], B.q[1] - A_.q[1], B.q[2] - A_.q[2]] }; }
// 排隊位：0＝台上，1、2＝樓梯，3＝地下
const stair = k => [-1.8 - (8 - k) * .27 + .2, 0, (k + 1) * LZ / 9], QPT = [[-.75, 0, LZ], stair(5), stair(1.6), [-4.55, -.35, 0], [-5.1, -.6, 0]];
const qpos = s => { const i = Math.min(3, Math.floor(s)), k = s - i; if (i === 0 && k > 0) { const e = stair(8); return k < .35 ? QPT[0].map((v, j) => lerp(v, e[j], k / .35)) : e.map((v, j) => lerp(v, QPT[1][j], (k - .35) / .65)); } return QPT[i].map((v, j) => lerp(v, QPT[i + 1][j], k)); };
const Wm = () => X.setTransform(ZM.z, 0, 0, ZM.z, ZM.x, ZM.y), W0 = () => X.setTransform(1, 0, 0, 1, 0, 0), toScr = p => { const [x, y] = lp(p); return [x * ZM.z + ZM.x, y * ZM.z + ZM.y]; };
function lgirl(x, feet, H, o = {}) { CAM = [ZM.z, 0, 0, ZM.z, ZM.x, ZM.y]; GS.pose = o.pose || null; puppet(x, feet, H, { shadow: o.shadow || 'rgba(0,0,0,0)', face: o.face }); GS.pose = null; CAM = [1, 0, 0, 1, 0, 0]; Wm(); }
const lduck = (n, x, y, h, r = 0, flip) => { X.save(); X.translate(x, y); if (flip) X.scale(-1, 1); at(n, 0, -h / 2, h, flip ? -r : r); X.restore(); };
// ---------- 砌 ----------
function layPc(k, x, y) { const D = SD; if (D.fly || D.pcs.length >= 3 || D.pcs.includes(k)) return; D.fly = { k, t: now, from: [x, y] }; D.did = true; AU.play('whoosh'); }
function landed() {
  const D = SD, k = D.fly.k; D.fly = null; D.pcs.push(k); relay(); D.pop = { i: D.pcs.length - 1, t: now }; D.t = now; const q = lp(D.L[D.pcs.length - 1].P[24]); AU.play('stamp'); burst(q[0], q[1] - 20, 16, 480); react(pickOne(['p04', 'p00', 'p06']), 1); setAct(pickOne(['jump', 'wave']));
  if (D.pcs.length === 3) { D.ph = 'done'; D.poolT = now + .25; later(.35, () => { lsay('done'); AU.ducks(5, .5, .8); }); later(2.6, () => { if (SD.ph === 'done') { SD.ph = 'gad'; SD.t = now; SD.did = false; lsay('gad'); } }); } else { D.did = false; later(.5, () => lsay('more', 2)); }
}
function unplace(i) { const D = SD; const [k] = D.pcs.splice(i, 1); relay(); D.ph = 'build'; D.t = now; D.did = false; D.pop = { i: 9, t: now }; LATER = []; AU.play('pop'); D.wob[k] = now; }
function pickSeat(n) { const D = SD; D.seat = n; D.ph = 'ride'; D.t = now + .5; D.did = false; D.q = [...DUCKS, 'me'].map((w, i) => ({ w, s: i })); AU.play('pick'); burst(960, 940, 12, 420); later(.5, () => lsay('push')); }
// ---------- 瀡 ----------
function push() {
  const D = SD, h = D.q[0]; if (D.ph !== 'ride' || !h || h.s > .02 || D.rides.length) return; D.did = true;
  stars(D.train ? NSTAR - nStar() : 3, (D.pool.length % 3) * .05); if (D.train) { D.q.forEach((h, i) => D.rides.push({ w: h.w, me: h.w === 'me', s0: h.s, t0: now, t: now + i * .5, s: 0, v: .4, ph: 'sit', hop: -9, m: -1, bl: 0 })); D.q = []; AU.play('giggle'); AU.ducks(6, .6, .9); return; } D.q.shift(); const me = h.w === 'me'; D.rides.push({ w: h.w, me, t: now, s: 0, v: .4, ph: 'sit', hop: -9, m: -1, bl: 0 }); AU.play('pop'); AU.fx('l_swish', .7, 1.1); if (me) AU.play('giggle'); else AU.ducks(2, .3, .9);
}
function ride(r, dt) {
  const D = SD; if (r.ph === 'sit') { if (now - r.t > .45) r.ph = 'go'; return; }
  if (r.ph === 'go') {
    const lead = r === D.rides[0], sp = { ring: 1, mat: 1.2, card: .88 }[D.seat], top = D.train ? 2 * sp : r.me ? 1.9 * sp : 2.5; r.v = Math.min(top, r.v + dt * 2.2);
    // 第一粒星星：慢鏡教佢撳
    if (lead && !D.taught && !D.train) { const e = D.star.find(e => !e.got); if (e && e.s - r.s < .5 && e.s > r.s - .1) { if (!D.slow) { D.slow = now; lsay('star'); } else if (now - D.slow > 6) { grab(r, e); r.hop = now; } } }
    const s0 = r.s; r.s += r.v * dt * (D.slow ? .04 : 1); for (const g of D.gad) { const q = D.slots[g.i]; if (q && s0 < q.s && r.s >= q.s) trig(g, r); } if (D.train && lead) D.star.forEach(e => { if (!e.got && e.s <= r.s) grab(r, e); }); if (D.train && lead && Math.random() < dt * 30) { const [a, b] = lp(onTrack(Math.min(s0, D.len)).q); add({ x: a, y: b - 20, k: 'spark', r: rnd(13, 20), vy: -30, c: pickOne(BALLC), life: 1 }); } const o = onTrack(Math.min(r.s, D.len)), k = D.L[o.i].k;
    if (o.i !== r.m) { r.m = o.i; r.bl = 0; AU.fx('l_swish', .65, rnd(.9, 1.15)); if (r.me && o.i === 1) lsay('whee'); if (k === 'spiral') AU.play('whoosh'); }
    if (k === 'bells') for (const u of [14 / 60, .5, 46 / 60]) if (o.u > u && r.bl < u) { r.bl = u; AU.play('ding'); D.bell[u] = now; const p = o.q; const [x, y] = lp([p[0], p[1], p[2] + 1.4]); burst(x, y, 7, 260); }
    if (k === 'wave' && ((o.u > .3 && r.bl < .3) || (o.u > .75 && r.bl < .75))) { r.bl = o.u > .75 ? .75 : .3; r.hop = now; AU.play('pop'); }
    if (r.s >= D.len) { r.ph = 'fly'; r.t = now; r.from = D.L[3].P[48]; AU.play('whoosh'); }
  } else if (r.ph === 'fly' && now - r.t > .55) { D.rides.splice(D.rides.indexOf(r), 1); D.pool.push({ w: r.w, t: now }); splash(r); }
}
const SEATP = { h_fever_3: [-.72, -.12, .62], h_tummy_3: [.74, -.12, .62], h_cold_3: [.28, .72, .72], me: [0, .1, .62] };
function splash(r) {
  const D = SD, me = r.me, K_ = { ball: 'ball', foam: 'bubble', cube: 'cube' }[D.land], [x, y] = lp([D.poolAt[0], 0, .7]); AU.fx('l_balls', 1); AU.play('pop'); AU.ducks(me ? 9 : 3, .5, .9); for (let i = 0; i < (me ? 34 : 18); i++) add({ x: x + rnd(-70, 70), y: y + rnd(-20, 20), k: K_, vx: rnd(-330, 330), vy: rnd(-760, -300), g: K_ === 'bubble' ? 760 : 1150, r: rnd(12, 17), c: pickOne(BALLC), life: rnd(.8, 1.3) });
  D.t = now; D.did = false; if (me) { AU.say('l_splash'); setAct('jump'); react('p00', 1); }
  if (D.train) { if (!D.rides.length) { D.ph = 'end'; D.e0 = now; } }
  else if (me) later(2.6, () => {                                       // 壓軸：全部返上去，排成一行一齊瀡
    if (SD !== D || D.ph !== 'ride') return; D.pool.forEach(m => { const e = SEATP[m.w], [a, b] = lp(e.map((v, j) => v + D.poolAt[j])); burst(a, b - 40, 10, 380); }); D.pool = []; D.train = 1; AU.play('magic'); D.q = ['me', ...DUCKS].map((w, i) => ({ w, s: i })); D.t = now + .4; lsay('train'); }); else if (D.q[0] && D.q[0].w === 'me') later(.5, () => lsay('me')); else later(.5, () => lsay('next', 2));
}
// 泳圈圍住條腰：後半圈喺身後，前半圈疊返喺裙前面。wy＝條腰嘅高度
const waist = (n, x, wy, H) => { const q = SLP[n], s = H / 190 * LK / 340; X.drawImage(A[n], x - q[0] * s, wy - q[1] * s, q[2] * s, q[3] * s); };
const waistY = (feet, H) => feet - LEGK * H - .093 * H + (lastPose ? lastPose.bodyY : 0) * H * .000385;
function sgirl(x, feet, H, o) { const rg = SD.seat === 'ring' && SD.ph !== 'seat'; if (rg) waist('l_waist', x, waistY(feet, H), H); lgirl(x, feet, H, o); if (rg) waist('l_waist_f', x, waistY(feet, H), H); }
// 坐墊：跟住滑道方向同斜度計四隻角，唔係貼平面圖
function mat(n, p, d) {
  const l = Math.hypot(...d) || 1, T = d.map(v => v / l), h = Math.hypot(T[0], T[1]) || 1, S = [-T[1] / h, T[0] / h, 0], P_ = (a, b, z = 0) => lp([p[0] + T[0] * a + S[0] * b, p[1] + T[1] * a + S[1] * b, p[2] + T[2] * a + z]), poly = L => { X.beginPath(); L.forEach(q => X.lineTo(...q)); X.closePath(); }, card = n === 'card', a0 = -.42, a1 = .62, b = .3, C = [[a0, -b], [a1, -b], [a1, b], [a0, b]];
  X.lineJoin = 'round'; X.lineWidth = 2.4; X.strokeStyle = card ? '#6b4524' : '#24446e'; X.fillStyle = card ? '#a87748' : '#33619c'; poly(C.map(q => P_(...q))); X.fill(); X.stroke(); X.fillStyle = card ? '#d3a468' : '#5b93d6'; poly(C.map(q => P_(...q, .05))); X.fill(); X.stroke();
  if (card) { X.lineWidth = 1.2; X.strokeStyle = 'rgba(120,78,38,.55)'; for (let i = 1; i < 9; i++) { const a = lerp(a0, a1, i / 9); X.beginPath(); X.moveTo(...P_(a, -b + .03, .05)); X.lineTo(...P_(a, b - .03, .05)); X.stroke(); } }
  else { X.lineWidth = 1.5; X.strokeStyle = '#fff'; X.setLineDash([4, 4]); poly([[a0 + .05, -b + .05], [a1 - .05, -b + .05], [a1 - .05, b - .05], [a0 + .05, b - .05]].map(q => P_(...q, .05))); X.stroke(); X.setLineDash([]); X.fillStyle = '#fff'; poly(Array.from({ length: 10 }, (_, i) => { const w = i / 10 * TAU, q = i % 2 ? .06 : .14; return P_(.42 + Math.cos(w) * q, Math.sin(w) * q, .05); })); X.fill(); }
}
function drawRider(r) {
  const D = SD, H = 190; let p, o = null, hop = 0, wait = r.ph === 'sit' && now < r.t; let tilt = 0, dir = 1;
  if (wait) { const [x, y] = lp(qpos(r.s0 * Math.max(0, 1 - (now - r.t0) / Math.max(.01, r.t - r.t0)))); lduck(r.w, x, y + 6 - Math.abs(Math.sin(now * 10)) * 8, 84); kl('l_tower_f', [0, 0, 0]); return; }
  if (r.ph === 'sit') { const k = ease(cl((now - r.t) / .45)); p = QPT[0].map((v, i) => lerp(v, [.12, 0, LZ][i], k)); hop = Math.sin(k * Math.PI) * 26; }
  else if (r.ph === 'fly') { const k = cl((now - r.t) / .55), e = SEATP[r.w]; p = r.from.map((v, i) => lerp(v, e[i] + D.poolAt[i], k)); hop = Math.sin(k * Math.PI) * 95; tilt = r.me ? 0 : k * TAU; }
  else { o = onTrack(r.s); p = o.q; const l = Math.hypot(...o.d) || 1; dir = (o.d[0] * L_CA + o.d[1] * L_SA) / l; tilt = cl(-o.d[2] / l, 0) * .5 * dir; const h = (now - r.hop) / .4; if (h < 1) hop = Math.sin(h * Math.PI) * (D.L[o.i].k === 'tunnel' ? 5 : 26); }
  r.dir = lerp(r.dir === undefined ? 1 : r.dir, dir, .25); let [x, y] = lp([p[0], p[1], p[2] + .05]); y -= hop; const kind = o && D.L[o.i].k;
  if (r.me) {
    const c = r.dir, inT = kind === 'tunnel', up = r.ph === 'go' && !inT, w = Math.sin(now * 9) * 7; r.arm = lerp(r.arm || 0, up ? 1 : 0, .18); y -= 6;
    if (D.seat !== 'ring' && r.ph !== 'fly') mat(D.seat, [p[0], p[1], p[2] + .05 + hop / LK], o ? o.d : [1, 0, -.3]);
    const lg = -68 * c, wy = y - H * .143; if (D.seat === 'ring') waist('l_waist', x, wy, H);
    lgirl(x, y + LEGK * H - H * .05, H, { face: inT ? 'p01' : D.slow ? 'p00' : r.s > 1 ? 'p04' : 'p00', pose: { hipR: lg + 6 + 52 * (1 - Math.abs(c)), hipL: lg - 6 - 52 * (1 - Math.abs(c)), knR: -7 * c, knL: -4 * c, shR: lerp(38, 112 + w, r.arm), shL: lerp(-38, -118 + w, r.arm), elR: 12 * r.arm, elL: -12 * r.arm, body: 6 * c, headR: 4 * c + w * .3, bodyY: 0, hairR: -14 * c, hairL: -14 * c } });
    if (D.seat === 'ring') waist('l_waist_f', x, wy, H);
  } else lduck(r.w, x, y + 8, 84, tilt, r.dir < -.2);
  // 近嗰邊圍欄疊返上面
  if (r.ph === 'sit') { kl('l_tower_f', [0, 0, 0]); kl(frontOf(0, 0), D.L[0].o); return; } if (r.ph !== 'go') return;
  const back_ = p[1] > .5; if (back_ && o.i === 0) kl('l_tower', [0, 0, 0]);
  for (const j of [o.i - 1, o.i + 1]) { const m = D.L[j]; if (!m) continue; if (back_) kl('l_' + m.k, m.o); else kl(frontOf(j, j < o.i ? 1 : 0), m.o); }
  kl(frontOf(o.i, o.u), D.L[o.i].o); if (o.i === 0 && p[0] < .9) kl('l_tower_f', [0, 0, 0]);
}
const frontOf = (i, u) => { const k = SD.L[i].k; return k === 'spiral' ? 'l_spiral_' + Math.min(15, u * 16 | 0) : `l_${k}_f`; };
// ---------- 畫滑梯 ----------
const popK = i => { const D = SD, u = D.pop && D.pop.i === i ? now - D.pop.t : 9; return u < .4 ? Math.sin(u / .4 * Math.PI * 2) * 7 * (1 - u / .4) : 0; };
function gshadow() {                                                    // 地下影：幾層淡色闊線，唔用濾鏡（Safari 冇）
  const D = SD, G = q => lp([q[0] + q[2] * .1, q[1] + q[2] * .16, 0]); X.lineCap = X.lineJoin = 'round'; const L = D.L.filter(m => m.k[0] !== 'e');
  for (const [w, a] of [[74, .05], [60, .06], [46, .07]]) { X.strokeStyle = `rgba(96,84,58,${a * 1.5})`; X.lineWidth = w; X.beginPath(); let f = 1; for (const m of L) for (const q of m.P) { const p = G(q); f ? X.moveTo(...p) : X.lineTo(...p); f = 0; } X.stroke(); X.fillStyle = `rgba(96,84,58,${a * 1.5})`; X.beginPath(); for (const q of [[-1.8 - w / 700, -.75], [w / 700, -.75], [w / 700, .75], [-1.8 - w / 700, .75]]) X.lineTo(...G([...q, LZ])); X.fill(); }
}
function drawSlide() {
  const D = SD, n = D.pcs.length, si = D.pcs.indexOf('spiral'), jz = i => D.L[i].P[48]; gshadow();
  const pn = i => 4 - 0 && Math.round((LZ - jz(i)[2]) / .87), posts = b => { for (let i = 0; i < Math.min(3, n); i++) { const k = pn(i); if (k <= 3) kl(`l_post${k}${b}`, [jz(i)[0], 0, 0]); } }; posts('_b');
  if (si >= 0) { X.save(); X.translate(0, popK(si)); kl('l_spiral', D.L[si].o); X.restore(); }
  kl('l_tower', [0, 0, 0]);
  if (si === 0) { X.save(); X.beginPath(); for (const q of [[-.2, -.5, LZ - .05], [.45, -.5, LZ - .2], [.45, .6, LZ + .5], [-.2, .6, LZ + .5]]) X.lineTo(...lp(q)); X.clip(); kl('l_spiral', D.L[0].o); X.restore(); }
  drawGads();
  D.L.forEach((m, i) => { if (m.k === 'spiral' || (i === 3 && now < D.poolT)) return; X.save(); X.translate(0, popK(i)); kl('l_' + m.k, m.o); X.restore(); });
  if (n === 3 && D.land) { const k = back(cl((now - D.landT) / .5)), [x, y] = lp(D.poolAt); shadeS(x, y + 12, 165); kl('l_pool_' + D.land, [x, y], Math.max(.05, k)); }
  posts('');
  drawBells();
}
function drawBells() {
  const D = SD; const b = D.pcs.indexOf('bells'); if (b >= 0) for (const [j, u] of [[14 / 60, 14 / 60], [.5, .5], [46 / 60, 46 / 60]]) { const f = j * 48, P = D.L[b].P, a = P[f | 0], c = P[Math.min(48, (f | 0) + 1)], q = a.map((v, i) => lerp(v, c[i], f % 1)), [x, y] = lp([q[0], q[1], q[2] + 1.5]), t = now - (D.bell[u] || -9), r = t < 1.6 ? Math.sin(t * 16) * .5 * (1 - t / 1.6) : Math.sin(now * 1.6 + j * 9) * .04; X.save(); X.translate(x, y + popK(b)); X.rotate(r); at('l_bell', 0, 20, 38); X.restore(); }
}
const gadAt = (n, x, y, z = 1, r = 0) => { const i = A['l_g_' + n], s = Math.min(88 / i.height, 92 / i.width) * z; X.save(); X.translate(x, y); X.rotate(r); X.drawImage(i, -i.width * s / 2, -i.height * s, i.width * s, i.height * s); X.restore(); };
const stake = (sl, a = 1) => { const [x, y] = lp(sl.at), [, g] = lp([sl.at[0], sl.at[1], 0]); X.globalAlpha = a; X.fillStyle = '#c98e50'; X.strokeStyle = '#5c3a24'; X.lineWidth = 2.2; X.beginPath(); X.rect(x - 5, y - 2, 10, g - y + 2); X.fill(); X.stroke(); X.beginPath(); X.rect(x - 26, y - 4, 52, 8); X.fill(); X.stroke(); X.globalAlpha = 1; return [x, y - 3]; };
function drawGads() { const D = SD; for (const g of D.gad) { const sl = D.slots[g.i]; if (!sl) continue; const [x, y] = stake(sl), u = now - g.t, p = back(cl((now - g.p) / .35)); gadAt(g.n, x, y, p * (u < .5 ? 1 + .22 * Math.sin(u / .5 * Math.PI) : 1), u < .7 ? Math.sin(u * 28) * .14 * (1 - u / .7) : 0); } }
function drawStars() { const D = SD; if (D.ph !== 'ride') return; D.star.forEach((e, i) => { if (e.got) return; const [x, y] = lp(e.p), k = 1 + .1 * Math.sin(now * 4 + i); X.save(); X.translate(x, y + Math.sin(now * 2.4 + i) * 4); X.rotate(Math.sin(now * 1.7 + i) * .2); starPath(X, 0, 0, 19 * k, .48); X.lineJoin = 'round'; X.strokeStyle = '#fff'; X.lineWidth = 7; X.stroke(); X.strokeStyle = '#d9921e'; X.lineWidth = 2.5; X.stroke(); X.fillStyle = '#ffd84a'; X.fill(); X.restore(); }); }
function starBar() {                                                    // 右上角：攞咗幾多粒；啱啱攞到嗰粒飛上去
  const D = SD, n = NSTAR, w = 52; let j = 0; for (let i = 0; i < n; i++) { X.save(); X.translate(1858 - (n - 1 - i) * w, 82); starPath(X, 0, 0, 22, .48); X.lineJoin = 'round'; X.strokeStyle = '#fff'; X.lineWidth = 9; X.stroke(); X.fillStyle = '#efe0c2'; X.fill(); X.restore(); }
  D.bag.forEach(e => { const u = ease(cl((now - e.got) / .6)), a = toScr(e.p), x = lerp(a[0], 1858 - (n - 1 - j) * w, u), y = lerp(a[1], 82, u) - Math.sin(u * Math.PI) * 60; X.save(); X.translate(x, y); X.rotate(u * TAU); starPath(X, 0, 0, lerp(38, 22, u), .48); X.lineJoin = 'round'; X.strokeStyle = '#fff'; X.lineWidth = 9; X.stroke(); X.fillStyle = '#ffc928'; X.fill(); X.restore(); j++; });
}
function drawPool() {
  const D = SD, end = D.ph === 'end', L = D.pool.slice().sort((a, b) => SEATP[b.w][1] - SEATP[a.w][1]);
  L.forEach((m, i) => { const e = SEATP[m.w], [x, y] = lp(e.map((v, j) => v + D.poolAt[j])), u = now - m.t, j = u < .5 ? Math.sin(u / .5 * Math.PI) * 24 : Math.abs(Math.sin(now * (end ? 5 : 2.6) + e[0] * 3)) * (end ? 13 : 5); if (m.w === 'me') { const H = 250; if (now - (GS.actAt || 0) > 2.2) setAct(pickOne(['dance', 'wave', 'dance'])); const s = Math.sin(now * 6) * 14; sgirl(x, y + LEGK * H * .72 - j, H, { face: now < GS.faceUntil ? GS.face : 'p04', pose: { shR: 118 + s, shL: -118 + s, elR: s * .6, elL: s * .6, bodyY: 0, body: s * .2 } }); } else lduck(m.w, x, y + 22 - j, 88, Math.sin(now * 4 + e[0] * 5) * .07, e[0] > .5); });
  if (L.length) kl(`l_pool_${D.land}_f`, D.poolAt);
}
function drawQueue() {
  const D = SD, L = D.q.map((h, i) => { h.s = Math.max(i, h.s - (D.dt || .016) * 1.5); return h; }); let f = 0;
  L.slice().reverse().forEach(h => { const p = qpos(h.s), [x, y] = lp(p), mv = h.s % 1 > .01, b = mv ? Math.abs(Math.sin(now * 10)) * 10 : 0; if (p[2] < .1) shadeS(x, y, 40); if (h.w === 'me') { if (h.s < 3 && mv && st.act !== 'walk') setAct('walk'); else if (!mv && now - (GS.actAt || 0) > 2.4) setAct(pickOne(['idle', 'wave'])); sgirl(x, y + 6 - b * .4, 205); } else lduck(h.w, x, y + 6 - b, 86, Math.sin(now * 3 + h.s) * .05); if (h.s < .9) f = 1; });
  if (f) kl('l_tower_f', [0, 0, 0]);
}
// ---------- 手勢 ----------
const midM = i => lp(SD.L[i].P[24]);
INP.slide = {
  down(x, y) {
    const D = SD; if (D.ph === 'build') { const h = HIT.find(q => q.id.startsWith('t_') && Math.hypot(x - q.x, y - q.y) < q.r); if (h) { const k = h.id.slice(2); if (D.pcs.includes(k) || D.fly) { AU.play('giggle'); D.wob[k] = now; return true; } D.drag = { k, x0: x, y0: y }; D.did = true; AU.play('pick'); return true; } }
    if (D.ph === 'gad') {
      const h = HIT.find(q => q.id.startsWith('g_') && Math.hypot(x - q.x, y - q.y) < q.r); if (h) { const n = h.id.slice(2), g = D.gad.find(e => e.n === n); if (g) { trig(g); return true; } D.drag = { g: n, x0: x, y0: y }; D.did = true; AU.play('pick'); return true; }
      for (const g of D.gad) { const [a, b] = lp(D.slots[g.i].at); if (Math.hypot(a - x, b - 45 - y) < 70) { D.drag = { g: g.n, x0: x, y0: y, old: g }; D.did = true; return true; } }
    }
    if (isBtn(x, y)) return false; if ((D.ph === 'build' || (D.ph === 'gad' && !D.gad.length)) && !D.fly) { for (let i = D.pcs.length - 1; i >= 0; i--) { const m = midM(i); if (Math.hypot(m[0] - x, m[1] - y) < 105) { unplace(i); return true; } } }
    if (D.ph === 'ride') {
      if (D.rides.length) {
        const wx = (x - ZM.x) / ZM.z, wy = (y - ZM.y) / ZM.z; for (const g of D.gad) { const [a, b] = lp(D.slots[g.i].at); if (Math.hypot(a - wx, b - 45 - wy) < 48) { trig(g); return true; } }
        const go_ = D.rides.filter(r => r.ph === 'go'); go_.forEach(r => { if (now - r.hop > .35) { r.hop = now; const e = D.star.filter(e => !e.got && Math.abs(e.s - r.s) < .95).sort((a, b) => Math.abs(a.s - r.s) - Math.abs(b.s - r.s))[0]; if (e) grab(r, e); const [a, b] = lp(onTrack(Math.min(r.s, D.len)).q); burst(a, b - 40, 5, 200); if (r.me) snd('giggle', .9); else AU.ducks(1, .1, .9); } }); return true; }
      if (D.q[0] && D.q[0].s < .02) { push(); return true; } return false; }
    return false;
  }, move() {},
  up(x, y) { const D = SD, d = D.drag; if (!d) return; D.drag = null;
    if (d.g) { if (D.ph !== 'gad') return; const far = Math.hypot(x - d.x0, y - d.y0) > 40; if (d.old && !far) { trig(d.old); return; } let i = -1, k = 260; if (far) D.slots.forEach((s, j) => { const [a, b] = lp(s.at), q = Math.hypot(a - x, b - 45 - y), o = D.gad.find(g => g.i === j); if (q < k && (!o || o === d.old)) { k = q; i = j; } }); if (d.old) { if (i >= 0) { d.old.i = i; d.old.p = now; AU.play('stamp'); } return; } putGad(d.g, i >= 0 ? i : freeSlot()); return; }
    if (D.ph === 'build') { const tap_ = Math.hypot(x - d.x0, y - d.y0) < 40; layPc(d.k, x, tap_ ? y - 40 : y); } }
};
const matIcon = (n, x, y, q) => { X.save(); X.translate(x, y); X.scale(q / 74, q / 74); X.translate(-LX, -LY); mat(n, [-.1, 0, .05], [1, 0, -.42]); X.restore(); };
// ---------- 場景 ----------
const rdep = r => r.ph === 'go' ? ldep(onTrack(Math.min(r.s, SD.len)).q) : r.ph === 'fly' ? 99 : -9;
function sSlide() {
  const D = SD, dt = Math.min(.05, now - (D.last || now)); D.last = now; D.dt = dt; D.rides.slice().forEach(r => ride(r, dt)); const r = D.rides.find(r => r.me) || D.rides[0], big = r && (r.me || D.train), end = D.ph === 'end', eu = now - D.e0;
  // 鏡頭：瀡嗰陣跟住，Quinney 推得近啲；入池之後影住波波池
  let z = 1, fx = 960, fy = 540; if (r && r.ph !== 'sit') { const p = r.ph === 'go' ? onTrack(Math.min(r.s, D.len)).q : D.poolAt; [fx, fy] = lp(p); fy -= r.me ? 90 : 50; fx += D.train ? -50 : 60; z = D.train ? 1.7 : r.me ? 2.1 : 1.65; } else if (r) { z = r.me ? 1.7 : 1.4; [fx, fy] = lp(QPT[0]); fy -= 90; } else if (end) { z = 1.75; [fx, fy] = lp(D.poolAt); fx -= 40; fy -= 110; }
  const e = 1 - Math.exp(-dt * (r ? 5 : 3)); D.cz = lerp(D.cz || 1, z, e); D.cx = lerp(D.cx || 960, fx, e); D.cy = lerp(D.cy || 540, fy, e); ZM = { z: D.cz, x: Math.min(0, Math.max(1920 * (1 - D.cz), 960 - D.cx * D.cz)), y: Math.min(0, Math.max(1080 * (1 - D.cz), 540 - D.cy * D.cz)) };
  Wm(); X.drawImage(A.bg_slide, 0, 0, VW, VH); drawSlide(); const next = D.next;
  // 下一截嘅位：半透明影子
  const free = PCS.filter(k => !D.pcs.includes(k)), sug = ['wave', 'spiral', 'bells', 'tunnel', 'straight'].find(k => free.includes(k));
  if (D.ph === 'build' && !D.fly) { const k = D.drag ? D.drag.k : sug; X.globalAlpha = (D.drag ? .5 : .26) + .12 * Math.sin(now * 5); kl('l_' + k, next); X.globalAlpha = 1; if (!D.drag) { const q = SLP['path_' + k][24], [x, y] = lp(next.map((v, i) => v + q[i])); target([x, y], 120); } }
  if (D.fly) { const u = cl((now - D.fly.t) / .42), k = ease(u), n = 'l_' + D.fly.k, q = SLP[n], s = LK / 170, [tx, ty] = lp(next), cx = q[2] * s / 2 - q[0] * s, cy = q[3] * s / 2 - q[1] * s; kl(n, [lerp(D.fly.from[0] - cx, tx, k), lerp(D.fly.from[1] - cy, ty, k) - Math.sin(u * Math.PI) * 60]); if (u >= 1) landed(); }
  if (D.ph === 'ride') drawQueue(); drawStars(); drawPool(); D.rides.slice().sort((a, b) => rdep(a) - rdep(b)).forEach(drawRider); if (r) drawBells(); if (r) { for (let i = 0; i < 3; i++) { const k = Math.round((LZ - D.L[i].P[48][2]) / .87); if (k <= 3) kl(`l_post${k}`, [D.L[i].P[48][0], 0, 0]); } }
  if (['seat', 'done', 'gad', 'land'].includes(D.ph)) { const w = ease(seg(now, D.poolT, D.poolT + 1.3)), [x1, y1] = lp(QPT[3]); if (w < 1 && D.poolT > now - 5 && st.act !== 'walk') setAct('walk'); else if (w >= 1 && now - (GS.actAt || 0) > 2.4) setAct(pickOne(['idle', 'wave', 'jump'])); const x = lerp(1740, x1, w), y = lerp(930, y1 + 6, w), H = lerp(500, 205, w); shadeS(x, y - 2, H * .2); lgirl(x, y, H); }
  W0(); if (D.ph === 'build') { girlS(1740, 930, 500); }
  X.save(); Wm(); drawFX(); X.restore(); W0();
  // 底部掣
  const show = !PT.down && !TR && now - D.t > .5 && (!D.did || now - idleAt > 5), d = (now - D.t) % 2.8, k = ease(seg(d, .2, 1.05)), al = Math.max(0, Math.min(seg(d, 0, .15), 1 - seg(d, 2.4, 2.8)));
  if (D.ph === 'build') {
    const bx = i => 960 + (i - 2) * 224; PCS.forEach((n, i) => { const used = D.pcs.includes(n) || (D.fly && D.fly.k === n), wb = Math.sin((now - (D.wob[n] || -9)) * 30) * 8 * Math.max(0, 1 - (now - (D.wob[n] || -9)) * 2); X.globalAlpha = used ? .3 : 1; bubble('t_' + n, bx(i) + wb, 960, 94, D.drag && D.drag.k === n, 'l_' + n, null); X.globalAlpha = 1; });
    if (D.drag) { const n = 'l_' + D.drag.k, q = SLP[n], s = LK / 170; X.drawImage(A[n], PT.x - q[2] * s / 2, PT.y - q[3] * s / 2 - 30, q[2] * s, q[3] * s); }
    if (show && !D.fly) { const n = 'l_' + sug, q = SLP[n], s = LK / 170, m = SLP['path_' + sug][24], [tx, ty] = lp(next.map((v, i) => v + m[i])), x = lerp(bx(PCS.indexOf(sug)), tx, k), y = lerp(940, ty, k); X.globalAlpha = al * .85; X.drawImage(A[n], x - q[2] * s / 2, y - q[3] * s / 2, q[2] * s, q[3] * s); X.globalAlpha = 1; finger(x + 10, y + 10, al); }
  }
  if (D.ph === 'gad') {
    const bx = i => 960 + (i - 2.5) * 200, fs = freeSlot(), full = fs < 0, nx = GADS.find(n => !D.gad.some(g => g.n === n));
    if (D.drag) D.slots.forEach((s, i) => { if (D.gad.some(g => g.i === i && g !== D.drag.old)) return; const [a, b] = lp(s.at); target([a, b - 45], 52); }); else if (!full && nx) { const [a, b] = lp(D.slots[fs].at); target([a, b - 45], 56); }
    GADS.forEach((n, i) => { const used = D.gad.some(g => g.n === n); X.globalAlpha = used || full ? .35 : 1; bubble('g_' + n, bx(i), 960, 86, D.drag && D.drag.g === n && !D.drag.old, 'l_g_' + n, null); X.globalAlpha = 1; });
    if (D.drag && Math.hypot(PT.x - D.drag.x0, PT.y - D.drag.y0) > 12) gadAt(D.drag.g, PT.x, PT.y + 45, 1.25); const ok = D.gad.length >= 2; if (ok) nextBtn('l_pool_ball', 1770, 250, 104, toLand, D.gad.length >= 3);
    if (show && !D.drag) { if (ok) tapAt(1750, 260); else if (nx && !full) { const [a, b] = lp(D.slots[fs].at), i = GADS.indexOf(nx), x = lerp(bx(i), a, k), y = lerp(960, b, k); X.globalAlpha = al * .9; gadAt(nx, x, y, 1.1); X.globalAlpha = 1; finger(x + 6, y - 40, al); } }
  }
  if (D.ph === 'land') { LANDS.forEach((n, i) => bubble('t_' + n, 960 + (i - 1) * 270, 945, 110, D.land === n, 'l_pool_' + n, () => pickLand(n))); if (show && !D.land) finger(960 + ((Math.floor((now - D.t) / 1.4) % 3) - 1) * 270, 945 - Math.abs(Math.sin(now * 4.5)) * 30); }
  if (D.ph === 'seat') { SEATS.forEach((n, i) => bubble('t_' + n, 960 + (i - 1) * 260, 950, 104, false, n === 'ring' ? 'l_waist' : (x, y, q) => matIcon(n, x, y, q), () => pickSeat(n))); if (show) finger(960 + ((Math.floor((now - D.t) / 1.4) % 3) - 1) * 260, 950 - Math.abs(Math.sin(now * 4.5)) * 30); }
  if (D.ph === 'ride' || end) starBar();
  if (D.slow && D.rides[0]) { const e = D.star.find(e => !e.got); if (e) { const q = toScr(e.p); target(q, 62); finger(q[0], q[1] + Math.abs(Math.sin(now * 5)) * 34); } }
  if (D.ph === 'ride' && !r && D.q[0] && D.q[0].s < .02) { const [x, y] = toScr(QPT[0]); target([x, y - 60 * ZM.z], 100 * ZM.z); if (show) finger(x + 10 + (now * 2.2 % 1) * 40, y - 60 * ZM.z, 1); }
  button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('map'); });
  if (end) {
    if (now - (D.pet || 0) > .13) { D.pet = now; const v = ZM; add({ x: (rnd(VW) - v.x) / v.z, y: -v.y / v.z - 20, k: 'petal', vy: rnd(80, 150), r: rnd(6, 11), life: 6, c: pickOne(['#ffe08a', '#ffb3c9', '#9fe0c8', '#fff', '#a9d8f5']) }); }
    if (eu > 2.4) { if (!D.st) { D.st = 1; AU.play('stamp'); SL.award++; try { localStorage.setItem('duckpark_slide', SL.award); } catch (e) {} AU.say('l_award'); later(4.9, () => AU.ducks(12, 1, .9, true)); later(6.4, () => lsay('again')); } at('l_award', 330, 330, 380 * lerp(2.2, 1, ease(seg(eu, 2.4, 2.62))), -.06 + Math.sin(now * 2) * .03); }
    if (eu > 3.8) { bubble('b_ride', 200, 690, 84, false, 'l_waist', () => { AU.play('magic'); newSlide(true); later(.4, () => lsay('seat')); }); button('again', 400, 690, 76, '#ff9fc0', () => { AU.play('magic'); go('slide'); }); button('home', 590, 690, 76, '#7ccf72', () => { AU.play('pop'); go('map'); }, true); }
  }
}
const SLIDE = { enter(n) { if (n === 'slide') { newSlide(); SD.t = now + 1; later(.8, () => lsay('build')); } } };
Object.assign(SCN, { slide: sSlide }); OPEN.slide = 'slide';
