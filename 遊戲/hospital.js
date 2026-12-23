// 鴨仔醫院：候診室 wait → 診症室 exam → 出院 door。共用 game.js 嘅人偶、按鈕、特效、語音
Object.assign(KITS, { doctor: { ...KITS.rose, gown: 'doctor', over: true, tee: { pivot: [236, 4], at: [270, 236], s: 2.05 }, shX: 70, shY: 322, slA: { pivot: [88, 22], cuff: [46, 160] }, slB: { pivot: [27, 22], cuff: [69, 160] }, slS: 1.75, shoeA: { pivot: [142.6, 52] }, shoeB: { pivot: [53.4, 52] }, shoeS: 1.5 } });
CRN.doctor = [118, 1.35]; A.necklace_doctor = IMG['cp_@necklace_doctor'] = A.h_neck; A.necklace_doctor2 = IMG['cp_@necklace_doctor2'] = A.h_neck2;
const HS = { cured: {}, over: false, award: 0 }; try { HS.award = +localStorage.getItem('duckpark_doctor') || 0; } catch (e) {}
// 病人：s 喺床上嘅大細；seat 候診室位 [x, 腳, 大細]；steps 由頭到尾要做嘅嘢
const PAT = {
  fever: { s: .98, last: 3, seat: [262, 802, .5], icon: 'thermo', steps: ['thermo', 'ice'] },
  tummy: { s: .92, last: 3, seat: [468, 790, .43], icon: 'xray', steps: ['xray'] },
  bump: { s: 1.02, last: 3, seat: [678, 780, .49], icon: 'plaster', steps: ['wipe', 'plaster'] },
  cold: { s: .98, last: 3, seat: [905, 915, .54], icon: 'steth', steps: ['steth', 'bp', 'med'] },
  jab: { s: .68, last: 4, seat: [480, 1040, .36], icon: 'syringe', steps: ['phone', 'brave', 'jab'] }
}, PIDS = Object.keys(PAT), HTOOLS = ['thermo', 'steth', 'bp', 'xray', 'plaster', 'syringe'];
// 步驟：tool 要先喺底部揀；at 鴨仔身上嘅位（貼圖座標）；r 幾近先算掂到；dur 掂到之後做幾耐
const STEP = {
  thermo: { tool: 'thermo', at: [240, 165], r: 165, dur: 2, say: 'fever', spr: ['h_thermo', .5, .94, 330, .28] }, ice: { at: [235, 112], r: 170, dur: 1.7, say: 'ice', spr: ['h_icebag', .5, .86, 210, 0] },
  steth: { tool: 'steth', at: [150, 352], r: 150, dur: 2.9, say: 'steth', spr: ['h_chest', .5, .6, 200, -1.15] }, bp: { tool: 'bp', say: 'bp' }, med: { at: [160, 190], r: 165, dur: 1.5, say: 'med', spr: ['h_spoon', .23, .75, 185, 0, 1] },
  xray: { tool: 'xray', at: [213, 452], r: 130, say: 'xray', spr: ['h_xray', .5, .495, 384, 0] }, wipe: { tool: 'plaster', at: [193, 97], r: 125, say: 'plaster', spr: ['h_cotton', .2, .72, 215, 0, 1] }, plaster: { at: [193, 97], r: 140 },
  phone: {}, brave: { at: [330, 480], r: 260, say: 'brave' }, jab: { tool: 'syringe', at: [135, 398], r: 160, dur: 1.9, spr: ['h_syr_1', .015, .5, 150, .12, 1] }
};
const PLAS = ['heart', 'duck', 'star', 'rainbow', 'berry', 'daisy'], STKH = ['heart', 'star', 'rainbow'], SWAL = ['cookie', 'berry', 'banana', 'donut', 'melon', 'corn', 'icecream', 'cake'], INPOS = [[166, 424], [256, 422], [172, 502], [254, 500]];
const DUCKX = 1200, BEDY = 752, REST = [760, 560]; let EX = null;
function doctor(x, feet, H, o = {}) {                                    // 換上醫生袍，畫完還原公主造型；化妝同蝴蝶結照留
  const k = ['suit', 'crown', 'shoes', 'neck', 'hold', 'pose'], old = k.map(n => GS[n]); Object.assign(GS, { suit: 'doctor', crown: 'doctor', shoes: 'doctor', neck: o.neck || 'doctor', hold: null, pose: o.pose || null }); puppet(x, feet, H, { shadow: 'rgba(60,90,80,.2)', ...o }); k.forEach((n, i) => GS[n] = old[i]);
}
const shadeH = (x, y, w) => { X.fillStyle = 'rgba(60,80,70,.18)'; X.beginPath(); X.ellipse(x, y, w, w * .13, 0, 0, TAU); X.fill(); };
const BROW = { 1: [193, 97], 2: [193, 97], 3: [233, 87] };
function pduck(id, n, x, feet, s, sq = 0, r = 0) { const i = A['h_' + id + '_' + n]; X.save(); X.translate(x, feet); X.rotate(r); X.scale(s * (1 - sq * .6), s * (1 + sq)); X.drawImage(i, -i.width / 2, -i.height);
  if (id === 'bump') { const [u, v] = BROW[n], in_ = EX && EX.id === 'bump' && GS.scene === 'exam', dirt = in_ ? EX.dirt : n === 1 ? 1 : 0, pl = n > 1 && HS.pl; X.translate(u - i.width / 2, v - i.height); if (dirt > 0) { X.globalAlpha = cl(dirt * 1.3); X.drawImage(A.h_scrape, -52, -40, 104, 80); X.globalAlpha = 1; } if (pl) { const z = 1 + .5 * Math.max(0, 1 - (now - (HS.plT || -9)) * 5), q = A['h_pl_' + pl]; X.rotate(-.14); X.scale(z, z); X.fillStyle = 'rgba(120,70,20,.22)'; X.beginPath(); X.roundRect(-66, -20, 134, 46, 23); X.fill(); X.drawImage(q, -66, -23.5, 132, 47); } }   // 額頭傷口、膠布跟住鴨仔一齊郁
  X.restore(); }
const tip = (spr, p, img, extra) => { const [n, u, v, h, r, fl] = spr, i = A[img || n], z = h / i.height; X.save(); X.translate(p[0], p[1]); X.rotate(r); X.scale(fl ? -z : z, z); X.translate(-i.width * u, -i.height * v); if (extra) extra(i); X.drawImage(i, 0, 0); X.restore(); };
const dpt = (u, v) => { const i = A['h_' + EX.id + '_1'], s = PAT[EX.id].s; return [DUCKX + EX.dx + (u - i.width / 2) * s, BEDY + (v - i.height) * s]; }, undpt = (x, y) => { const i = A['h_' + EX.id + '_1'], s = PAT[EX.id].s; return [(x - DUCKX - EX.dx) / s + i.width / 2, (y - BEDY) / s + i.height]; };
const near = (x, y, p, r) => Math.hypot(x - p[0], y - p[1]) < r, onDuck = (x, y) => Math.abs(x - DUCKX) < 270 && y > 130 && y < 800, nCured = () => PIDS.filter(p => HS.cured[p]).length;
const finger = (x, y, a = 1) => { X.globalAlpha = a; at('pointer', x + 74, y + 92, 210); X.globalAlpha = 1; }, tapAt = (x, y) => finger(x, y + Math.abs(Math.sin(now * 3.6)) * 26);
const target = (p, r) => { X.save(); X.globalAlpha = .55 + .4 * Math.sin(now * 6); for (const [w, c] of [[13, '#fff'], [7, '#ff6f9c']]) { X.beginPath(); X.arc(p[0], p[1], r * (1.02 + .04 * Math.sin(now * 6)), 0, TAU); X.setLineDash([20, 22]); X.lineDashOffset = -now * 40; X.lineCap = 'round'; X.lineWidth = w; X.strokeStyle = c; X.stroke(); } X.restore(); };
function thinkH(x, y, r, n, tx, ty) { X.save(); X.fillStyle = '#fff'; X.shadowColor = 'rgba(60,90,90,.35)'; X.shadowBlur = 14; X.shadowOffsetY = 5; for (const [a, b, c] of [[tx, ty, r * .13], [lerp(tx, x, .32), lerp(ty, y, .32), r * .2], [x, y, r]]) { X.beginPath(); X.arc(a, b, c, 0, TAU); X.fill(); } X.restore(); X.lineWidth = 7; X.strokeStyle = '#9fdcc6'; X.beginPath(); X.arc(x, y, r * .92, 0, TAU); X.stroke(); at(n, x, y, r * 1.25, 0, r * 1.3); }
// ---------- 候診室 ----------
const WT = { hop: {}, call: null };
function sWait() {
  X.drawImage(A.bg_wait, 0, 0, VW, VH); const left = PIDS.filter(p => !HS.cured[p]), n = nCured(); if (st.act !== 'idle' && now - (GS.actAt || 0) > 2.6) setAct('idle');
  const nurse = Math.sin(now * 2.4); X.save(); shadeH(1735, 985, 95); at('h_nurse', 1735, 845 - Math.abs(nurse) * 8, 300, nurse * .03); X.restore(); doctor(1330, 1000, 860); drawFX();
  PIDS.forEach((p, i) => {
    const q = PAT[p], [x, y, s] = q.seat, ok = HS.cured[p], img = A['h_' + p + '_1'], h = img.height * s, u = now - (WT.hop[p] || -9), hop = u < .6 ? Math.sin(u / .6 * Math.PI) * 60 : ok ? Math.abs(Math.sin(now * 4 + i)) * 16 : 0; let v = 1, r = ok ? Math.sin(now * 4 + i) * .04 : Math.sin(now * 2 + i * 1.7) * .02;
    if (ok) v = q.last; else if (p === 'cold' && (now + 1) % 4 < .5) { v = 2; if (!TR && now - (WT.sn || 0) > 2) { WT.sn = now; AU.fx('h_sneeze', .5, 1.2); for (let j = 0; j < 6; j++) add({ x: x - 80, y: y - 170, vx: rnd(-260, -60), vy: rnd(-80, 80), k: 'bubble', r: rnd(5, 12), life: .7 }); } } else if (p === 'jab') { v = now % 5 < 2.6 ? 1 : 2; r = Math.sin(now * 22) * .008; }
    shadeH(x, y - 6, h * .3); pduck(p, v, x, y - hop, s, Math.sin(now * 3 + i) * .012, r); if (!ok) { const j = 1 + .05 * Math.sin(now * 4 + i); thinkH(x + (p === 'jab' ? 150 : 26), y - h * (p === 'jab' ? .82 : p === 'fever' ? .84 : 1) - (p === 'jab' ? 20 : 84), 64 * j, 'h_t_' + q.icon, x + (p === 'jab' ? 72 : 4), y - h * (p === 'jab' ? .72 : p === 'fever' ? .84 : 1) + 4); }
    HIT.push({ id: 'p_' + p, x, y: y - h * .45, r: Math.max(110, h * .52), f: () => { WT.hop[p] = now; if (ok) { AU.ducks(3, .3, .8); burst(x, y - h * .5, 8, 300, 'heart', { c: '#ff8fb4' }); return; } if (WT.call) return; WT.call = p; AU.play('pop'); AU.fx('h_bell', .4); AU.say('h_nextone'); setAct('wave'); burst(x, y - h * .5, 10, 360); later(.75, () => { HS.now = p; go('exam'); }); } });
  });
  HIT.push({ id: 'girl', x: 1330, y: 560, r: 190, low: 1, f: () => { AU.play('giggle'); react(pickOne(['p01', 'p06', 'p00'])); setAct(pickOne(['wave', 'jump', 'dance'])); } }); label('下一位！', 1330, 96, 100, -.03, WT.call ? 1 : 0, '#5cc9a7');
  hearts(n, 5); button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('map'); }); if (n >= 3) nextBtn('h_award', 1780, 135, 104, () => { AU.play('magic'); go('door'); }, true);
  if (WT.call) return; if (left.length && (n < 3 || now - idleAt < 9)) { const q = PAT[left[0]].seat; hint(q[0] + 10, q[1] - 130, 1.4); } else hint(1760, 150, 2);
}
// ---------- 診症室 ----------
const cur = () => STEP[PAT[EX.id].steps[EX.i]], curN = () => PAT[EX.id].steps[EX.i], ready_ = () => { const s = cur(); return !s.tool || EX.tool === s.tool; };
function startStep(quiet) { const s = cur(); Object.assign(EX, { hold: false, snap: 0, did: false, t: now, p: REST.slice(), ring: 0 }); if (s.say && !quiet) AU.say('h_' + s.say); const n = curN(); if (n === 'bp') Object.assign(EX, { pump: 0, press: -9, ang: -130, book: 0, mark: null }); if (n === 'xray') EX.items = SWAL.slice().sort(() => Math.random() - .5).slice(0, 4).map((n, i) => ({ n, a: INPOS[i], out: 0 })); if (n === 'wipe') EX.dirt = 1; if (n === 'brave') EX.st = 2; if (n === 'phone') EX.st = 1; }
function nextStep() { const P_ = PAT[EX.id]; AU.play('magic'); burst(DUCKX, 430, 18, 560); react(pickOne(['p04', 'p06']), 1.2); if (EX.i + 1 < P_.steps.length) { EX.i++; startStep(); } else cure(); }
function cure() { EX.cure = now; EX.snap = 0; EX.st = PAT[EX.id].last; HS.cured[EX.id] = 1; setAct('jump'); react('p04', 3); burst(DUCKX, 450, 30, 820, 'heart', { c: '#ff8fb4' }); AU.ducks(6, .6, 1); if (EX.id !== 'jab') later(.35, () => AU.say('h_good')); later(3, () => go('wait')); }
function touch(x, y) {                                                  // 揸住件工具郁：掂到位就黐實，跟住自己做完
  const s = cur(), n = curN(), T_ = dpt(...s.at); EX.p = [x, y];
  if (n === 'wipe') { if (near(x, y, T_, s.r)) { const L = EX.lp || [x, y]; EX.dirt -= Math.hypot(x - L[0], y - L[1]) / 900 + (EX.lp ? 0 : .12); snd('wash', .2); if (Math.random() < .5) add({ x: x + rnd(-40, 40), y, k: 'bubble', vy: -120, vx: rnd(-50, 50), r: rnd(8, 20), life: 1 }); if (EX.dirt <= 0) { EX.st = 2; EX.hold = false; nextStep(); } } EX.lp = [x, y]; return; }
  if (near(x, y, T_, s.r)) { EX.snap = now; EX.hold = false; EX.beat = 0; SNAP[n](T_); }
}
const SNAP = {
  thermo: () => AU.play('scan'), ice: T_ => { AU.play('pop'); EX.st = 2; for (let i = 0; i < 8; i++) add({ x: T_[0] + rnd(-90, 90), y: T_[1], k: 'spark', c: '#bfe6ff', vy: -120, r: rnd(12, 22), life: 1.1 }); }, steth: () => react('p03', 2.6),
  med: () => { AU.play('gulp'); react('p04', 1); }, xray: () => { AU.play('scan'); AU.say('h_ate'); react('p01', 2); }, jab: T_ => { AU.say('h_jab'); later(.75, () => { AU.play('ding'); EX.st = 3; burst(T_[0], T_[1], 24, 620); }); later(1.5, () => AU.say('h_good')); }
};
const EXIN = {
  down(x, y) {
    if (!EX || EX.cure || y > 862 || (x < 190 && y < 190)) return false; const s = cur(), n = curN(); if (EX.snap && n !== 'xray') return onDuck(x, y);
    if (!ready_()) { if (onDuck(x, y)) { EX.wob = now; AU.play('giggle'); burst(x, y, 5, 200); return true; } return false; }
    if (n === 'xray' && EX.snap) { let best = null, d = 170; for (const q of EX.items) if (!q.out) { const c = dpt(...q.a), k = Math.hypot(c[0] - x, c[1] - y); if (k < d) { d = k; best = q; } } if (best) { EX.pull = best; EX.did = true; AU.play('pick'); return true; } return false; }
    if (n === 'plaster' || n === 'brave') { const h = HIT.find(q => q.id.startsWith('k_') && near(x, y, [q.x, q.y], q.r)); if (h) { EX.sel = h.id.slice(2); EX.drag = true; EX.did = true; EX.from = [x, y]; AU.play('pick'); return true; } if (onDuck(x, y)) { EX.did = true; EXIN.put(x, y); return true; } return false; }
    if (!s.spr) return false; if (x < 560 && !near(x, y, EX.p, 170)) return false; EX.did = EX.hold = true; EX.lp = null; touch(x, y); return true;
  },
  move(x, y) { if (EX && EX.hold && !EX.snap && !EX.cure) touch(x, y); },
  up(x, y) { if (!EX || EX.cure) return; if (EX.pull) { const q = EX.pull, k = EX.items.filter(i => i.out).length; q.out = now; q.from = [x, y]; q.to = [1530 + k % 2 * 165, 560 + (k / 2 | 0) * 165]; EX.pull = null; AU.play('pop'); AU.play('pick'); burst(x, y, 10, 380); react(pickOne(['p01', 'p00', 'p03']), 1); if (k === 3) later(.8, () => { EX.snap = 0; EX.burp = now; EX.st = 2; AU.fx('h_burp', .7, .85); for (let i = 0; i < 8; i++) add({ x: DUCKX - 80, y: 330, k: 'bubble', vx: rnd(-320, -90), vy: rnd(-120, 40), r: rnd(10, 26), life: 1 }); later(1.1, cureStep); }); } if (EX.drag) { EX.drag = false; if (onDuck(x, y) && !near(x, y, EX.from, 60)) EXIN.put(x, y); } EX.hold = false; EX.lp = null; if (cur() && cur().spr && !EX.snap) EX.p = REST.slice(); },
  put(x, y) {
    const n = curN(), T_ = dpt(...cur().at), [u, v] = undpt(x, y); AU.play('pop'); burst(x, y, 9, 300);
    if (n === 'plaster') { HS.pl = EX.sel || 'heart'; HS.plT = now; EX.snap = now; const q = dpt(...BROW[2]); burst(q[0], q[1], 12, 420); later(.8, () => { EX.snap = 0; nextStep(); }); }   // 掂到隻鴨就貼正喺傷口
    else { EX.stk.push({ n: EX.sel || 'heart', u, v, t: now }); EX.snap = now; EX.st = 3; AU.play('kiss'); burst(x, y, 12, 420, 'heart', { c: '#ff8fb4' }); later(1, () => { EX.snap = 0; nextStep(); }); }
  }
};
const cureStep = () => nextStep();
INP.exam = EXIN;
function tubes(L) { X.lineCap = 'round'; for (const [w, c] of [[17, '#8c4a4a'], [11, L[4] || '#e98a8a']]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.moveTo(...L[0]); X.bezierCurveTo(...L[1], ...L[2], ...L[3]); X.stroke(); } }
function sExam() {
  const id = EX.id, P_ = PAT[id], s = cur(), n = curN(), rdy = ready_(), T_ = s.at && dpt(...s.at), u = EX.snap ? now - EX.snap : 0, xr = n === 'xray' && !EX.cure;
  X.drawImage(A.bg_exam, 0, 0, VW, VH); EX.dim = lerp(EX.dim, xr && rdy && !EX.burp ? .6 : 0, .1); if (EX.dim > .01) { X.fillStyle = `rgba(28,38,84,${EX.dim})`; X.fillRect(0, 0, VW, VH); }
  EX.arm = lerp(EX.arm, EX.cure ? 0 : EX.hold || EX.snap ? 74 : rdy ? 40 : 6, .14); if (EX.cure) { if (now - EX.cure > 2.2 && st.act === 'jump') setAct('wave'); } else if (st.act !== 'idle' && now - (GS.actAt || 0) > 1.6) setAct('idle');
  if (st.act === 'idle' && !EX.cure) doctor(340, 1010, 850, { pose: { shL: -EX.arm + Math.sin(now * 3) * 2, elL: -EX.arm * .12, shR: 8, headR: EX.arm * .06 }, neck: n === 'steth' && rdy ? 'doctor2' : 0 }); else doctor(340, 1010, 850, { neck: n === 'steth' && rdy && !EX.cure ? 'doctor2' : 0 }); EX.neck = app(place(HOOK.tm, [270, 250], [146, 0], 0, 1.05), 146, 346);
  // 病鴨
  if (id === 'cold' && !EX.cure && !EX.snap && n !== 'bp' && now - EX.sn > 5) { EX.sn = now; AU.fx(pickOne(['h_sneeze', 'h_sneeze2']), .75, 1.15); const q = dpt(110, 200); for (let i = 0; i < 12; i++) add({ x: q[0], y: q[1], vx: rnd(-520, -160), vy: rnd(-120, 120), k: 'bubble', r: rnd(6, 16), life: .8 }); react('p03', .9); }
  const sneeze = id === 'cold' && !EX.cure && now - EX.sn < .7, wob = now - EX.wob < .6 ? Math.sin((now - EX.wob) * 26) * .06 * (1 - (now - EX.wob) / .6) : 0, jump = EX.cure ? Math.abs(Math.sin((now - EX.cure) * 5)) * 60 * cl(1 - (now - EX.cure - 1.6)) : 0, still = xr || id === 'jab' && n !== 'jab', sq = still || EX.cure ? 0 : Math.sin(now * (n === 'steth' && EX.snap ? 9 : 2.6)) * .012;
  EX.dx = lerp(EX.dx, n === 'bp' && rdy && !EX.cure ? -130 : 0, .12); shadeH(DUCKX + EX.dx, BEDY - 10, 190); if (n === 'jab' && EX.snap && u < .75) X.translate(Math.sin(now * 60) * 2, 0); const bpS = n === 'bp' && rdy && !EX.cure && !EX.mark ? (EX.pump && now - EX.press < (EX.pump >= 5 ? 1.7 : .45) ? 5 : 4) : 0; pduck(id, bpS || (sneeze ? 2 : EX.st), DUCKX + EX.dx, BEDY - jump, P_.s, sq, wob + (id === 'jab' && EX.st < 3 ? Math.sin(now * 24) * .006 : 0)); X.setTransform(1, 0, 0, 1, 0, 0);
  { if (!EX.cure) for (const q of EX.stk) { const c = dpt(q.u, q.v), z = 1 + .4 * Math.max(0, 1 - (now - q.t) * 5); at('sticker_' + q.n, c[0], c[1], 96 * z); } }
  if (!EX.cure) {
    if (!rdy) thinkH(1515, 235, 92, 'h_t_' + s.tool, 1385, 330); else if (T_ && !EX.snap && !(n === 'wipe' && EX.hold) && n !== 'brave') target(T_, n === 'xray' ? 150 : 74);
    // 示範：未落手就即刻做俾佢睇；停手 5 秒再做
    const show = !PT.down && !TR && !EX.snap && now - EX.t > .5 && (!EX.did || now - idleAt > 5); if (!show) EX.dt = now; const d = (now - EX.dt) % 3, go_ = ease(seg(d, .35, 1.2)), al = Math.min(seg(d, 0, .15), 1 - seg(d, 2.75, 3)); let tapp = null;
    if (rdy && s.spr) {
      let p = EX.snap ? T_ : EX.p; if (show) { p = [lerp(REST[0], T_[0], go_), lerp(REST[1], T_[1], go_)]; if (n === 'wipe' && d > 1.2) p[0] += Math.sin(d * 14) * 46; } EX.q = EX.q && !show && !EX.hold ? [lerp(EX.q[0], p[0], .3), lerp(EX.q[1], p[1], .3)] : p; const q = EX.q;
      if (n === 'thermo') { const k = EX.snap ? cl(u / 1.5) : 0; tip(s.spr, q, 0, i => { X.fillStyle = '#fff'; X.fillRect(i.width * .32, i.height * .32, i.width * .36, i.height * .27); const h = i.height * .25 * (.12 + .88 * k); X.fillStyle = '#f0506e'; X.fillRect(i.width * .34, i.height * .58 - h, i.width * .32, h); }); { const [nm, uu, vv, hh, rr] = s.spr, i = A[nm], z = hh / i.height; X.save(); X.translate(q[0], q[1]); X.rotate(rr); X.scale(z, z); X.translate(-i.width * uu, -i.height * vv); const h = i.height * .235 * (.12 + .88 * k); X.fillStyle = '#f0506e'; X.beginPath(); X.roundRect(i.width * .4, i.height * .572 - h, i.width * .2, h, 6); X.fill(); X.restore(); } }
      else if (n === 'steth') { { const [, uu, vv, hh, rr] = s.spr, i = A.h_chest, z = hh / i.height, dx = (.502 - uu) * i.width * z, dy = (.235 - vv) * i.height * z, e = [q[0] + dx * Math.cos(rr) - dy * Math.sin(rr), q[1] + dx * Math.sin(rr) + dy * Math.cos(rr)], d = [Math.sin(rr), -Math.cos(rr)], a = EX.neck; tubes([a, [a[0] + 10, a[1] + 190], [e[0] + d[0] * 230, e[1] + d[1] * 230], e, '#ee9fa8']); } tip(s.spr, q); if (EX.snap) { if (now - EX.beat > .62) { EX.beat = now; AU.fx('h_heart1', .85); add({ x: q[0] + rnd(-30, 30), y: q[1] - 60, k: 'heart', vy: -230, vx: rnd(-110, 110), r: rnd(18, 34), c: pickOne(['#ff6f9c', '#ff9fc0']), life: 1.3 }); } const z = 1 + .25 * Math.max(0, 1 - (now - EX.beat) * 4); X.save(); X.translate(q[0], q[1]); X.rotate(-1.15); heartPath(X, 44 * z); X.fillStyle = 'rgba(255,90,130,.55)'; X.fill(); X.restore(); } }
      else if (n === 'xray') {
        if (EX.burp) { } else {
          const i = A.h_xray, x0 = q[0] - i.width / 2, y0 = q[1] - i.height * .495, D = A.h_tummy_1, z = P_.s; X.save(); X.beginPath(); X.roundRect(x0 + 114, y0 + 38, 381, 304, 20); X.clip(); X.fillStyle = '#213450'; X.fillRect(x0, y0, 620, 400); X.drawImage(A.h_tummy_x, DUCKX - D.width / 2 * z, BEDY - D.height * z, D.width * z, D.height * z);
          const bg_ = dpt(212, 462); X.beginPath(); X.ellipse(bg_[0], bg_[1], 104 * P_.s, 92 * P_.s, 0, 0, TAU); X.fillStyle = 'rgba(255,170,190,.28)'; X.fill(); X.lineWidth = 7; X.strokeStyle = '#ffc4d2'; X.stroke();
          for (const t of EX.items) if (!t.out && EX.pull !== t) { const c = dpt(...t.a), b = Math.sin(now * 3 + t.a[0]) * 4; X.shadowColor = '#9fe0ff'; X.shadowBlur = 16; at('h_in_' + t.n, c[0], c[1] + b * .5, 82, Math.sin(now * 2 + t.a[1]) * .12); } const sy = y0 + 42 + (now * 160) % 300; X.shadowBlur = 0; X.fillStyle = 'rgba(160,230,255,.16)'; X.fillRect(x0 + 114, sy, 381, 14); X.restore(); X.drawImage(i, x0, y0);
        }
      }
      else if (n === 'jab') { const go2 = EX.snap ? cl((u - .3) / .45) : 0; tip(s.spr, q, go2 >= 1 ? 'h_syr_2' : 'h_syr_1'); }
      else if (n === 'ice') { if (!EX.snap) tip(s.spr, q); } else if (n === 'med') { if (u < 1.05) tip(s.spr, [q[0] + 0, q[1] + (EX.snap ? Math.sin(u * 14) * 6 : 0)]); if (EX.snap && u > .25 && u < .3) burst(q[0], q[1], 3, 200, 'heart', { c: '#ff8fb4' }); }
      else tip(s.spr, q);
      if (show) finger(q[0] + (s.spr[5] ? -96 : n === 'xray' ? 250 : 20), q[1] + (n === 'thermo' ? -150 : n === 'xray' ? 40 : n === 'jab' ? 0 : -40), al);
    }
    if (n === 'bp' && rdy) bpDraw(show, t => tapp = t);
    if (n === 'phone') { const j = EX.snap ? Math.sin(now * 40) * .05 : Math.sin(now * 30) * .04 * (now % 1.6 < .7 ? 1 : 0); if (!EX.snap && now % 1.6 < .1) snd('ring', 1); at('h_phone', 1600, 560, 330, j); HIT.push({ id: 'phone', x: 1600, y: 560, r: 190, f: () => { if (EX.snap) return; EX.snap = now; EX.did = true; AU.play('pick'); AU.say('h_phone'); setAct('wave'); later(3.2, () => { EX.snap = 0; nextStep(); }); } }); tapp = [1590, 560]; }
    if (n === 'plaster' || n === 'brave') {
      const L = n === 'plaster' ? PLAS : STKH; if (!L.includes(EX.sel)) EX.sel = L[0]; if (!EX.snap) L.forEach((k, i) => bubble('k_' + k, n === 'plaster' ? 1580 + i % 2 * 180 : 1640, n === 'plaster' ? 330 + (i / 2 | 0) * 180 : 290 + i * 200, n === 'plaster' ? 78 : 84, EX.sel === k, (n === 'plaster' ? 'h_pl_' : 'sticker_') + k, null));
      const g = (x, y) => at((n === 'plaster' ? 'h_pl_' : 'sticker_') + EX.sel, x, y, n === 'plaster' ? 48 : 100, n === 'plaster' ? -.14 : 0); if (EX.drag) g(PT.x, PT.y); else if (show) { const h = HIT.find(q => q.id === 'k_' + EX.sel); if (h) { const x = lerp(h.x, T_[0], go_), y = lerp(h.y, T_[1], go_); X.globalAlpha = al; g(x, y); finger(x, y, al); } }
    }
    if (EX.pull) at('h_in_' + EX.pull.n, PT.x, PT.y, 150); if (n === 'xray' && EX.snap && !EX.pull && !PT.down && (!EX.did || now - idleAt > 4)) { const q = EX.items.find(i => !i.out); if (q) { const c = dpt(...q.a), k = ease(seg((now * .5) % 1, .1, .75)); finger(lerp(c[0], 1540, k), lerp(c[1], 560, k), 1 - seg((now * .5) % 1, .85, 1)); } }
    if (!rdy) EX.point = show ? 640 + HTOOLS.indexOf(s.tool) * 212 : 0; else if (tapp && show && !EX.snap) tapAt(...tapp);
    if (s.dur && EX.snap && u > s.dur) { EX.snap = 0; nextStep(); }
  }
  if (EX.items) for (const q of EX.items) if (q.out) { const k = back(cl((now - q.out) / .45)); at('h_in_' + q.n, lerp(q.from[0], q.to[0], k), lerp(q.from[1], q.to[1], k), 150, Math.sin(now * 2 + q.to[0]) * .05); }
  drawFX();
  HTOOLS.forEach((t, i) => { const need = !EX.cure && cur().tool === t && !ready_(), y = 960 - (need ? Math.abs(Math.sin(now * 5)) * 14 : 0); bubble('h_' + t, 640 + i * 212, y, 88, EX.tool === t && !EX.cure && cur().tool === t, 'h_t_' + t, () => { if (EX.cure || EX.snap) return; if (cur().tool === t) { if (EX.tool !== t) { EX.tool = t; EX.did = false; EX.t = now - .4; EX.q = null; EX.p = REST.slice(); AU.play('pick'); burst(640 + i * 212, 900, 8, 300); } } else { AU.play('giggle'); EX.wob = now; react(pickOne(['p01', 'p00']), .8); } }); });
  if (!EX.cure && !ready_() && EX.point) tapAt(EX.point, 915);
  hearts(nCured(), 5); button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('wait'); }); if (EX.cure) label('好返喇！', 1200, 105, 116, -.04, (now - EX.cure) * 2.5, '#5cc9a7');
}
function bpDraw(show, tapp) {                                            // 泵氣 → 睇針 → 病歷簿蓋印（兩個印都啱）
  const c1 = dpt(378, 372), c2 = dpt(408, 372), dial = [1660, 265], pm = [1625, 650], sq = now - EX.press < .22, pi = A[sq ? 'h_pump_2' : 'h_pump_1'], ph = 215, pw = ph * pi.width / pi.height, noz = [pm[0] - pw * .43, pm[1] + ph * .36];
  if (!EX.book) tubes([c2, [c2[0] + 20, c2[1] + 150], [dial[0] - 10, dial[1] + 330], [dial[0], dial[1] + 120], '#79c2ad']);
  const done = EX.pump >= 5, since = now - EX.press, want = done ? (since < .3 ? 95 : lerp(95, 0, ease(seg(since, .3, 1.7))) + Math.sin(since * 12) * 6 * cl(2.2 - since)) : -130 + EX.pump * 45; EX.ang = lerp(EX.ang, want, .2);
  if (!EX.book) {
    at('h_dial', dial[0], dial[1], 300); X.save(); X.translate(dial[0], dial[1]); X.rotate(EX.ang * Math.PI / 180); X.lineCap = 'round'; X.lineWidth = 15; X.strokeStyle = '#7a3b57'; X.beginPath(); X.moveTo(0, 16); X.lineTo(0, -92); X.stroke(); X.restore(); X.save(); X.translate(dial[0], dial[1] - 2); heartPath(X, 26 + 4 * Math.max(0, Math.sin(now * 8))); X.fillStyle = '#ff6f9c'; X.strokeStyle = '#7a3b57'; X.lineWidth = 5; X.stroke(); X.fill(); X.restore();
    at(pi, pm[0], pm[1], ph); tubes([c1, [c1[0], c1[1] + 230], [noz[0] - 150, noz[1] + 90], noz, '#79c2ad']); HIT.push({ id: 'pump', x: pm[0], y: pm[1], r: 200, f: () => { if (EX.pump >= 5) return; EX.pump++; EX.press = now; EX.did = true; AU.play('pump'); for (let i = 0; i < 4; i++) add({ x: pm[0] - 100, y: pm[1] + 40, k: 'bubble', vx: rnd(-200, -40), vy: rnd(-120, 40), r: rnd(6, 13), life: .6 }); if (EX.pump === 5) { later(.5, () => AU.play('hiss')); later(2.5, () => { EX.book = now; EX.did = false; EX.t = now; AU.play('whoosh'); AU.say('h_write'); }); } } }); if (!done) tapp([pm[0], pm[1]]); return;
  }
  const b = now - EX.book, k = back(cl(b / .5)), bx = 1130, by = lerp(1300, 480, k); X.fillStyle = `rgba(60,90,90,${.32 * cl(b * 2)})`; X.fillRect(0, 0, VW, VH); at('h_book', bx, by, 560); X.save(); X.lineCap = 'round'; X.lineWidth = 7; X.strokeStyle = '#6b6f8f'; const w = cl((b - .5) / 1.1), Lx = bx - 290, Ly = by - 95; X.beginPath(); for (let i = 0; i <= 90 * w; i++) { const r = i / 30 | 0, x = Lx + (i % 30) * 8, y = Ly + r * 66 + Math.sin(i * 1.3) * 13; i % 30 ? X.lineTo(x, y) : X.moveTo(x, y); } X.stroke(); if (w < 1) { const i = 90 * w; at('h_pencil', Lx + (i % 30) * 8 + 40, Ly + (i / 30 | 0) * 66 - 70, 170); snd('brush', .12); } X.restore();
  if (EX.mark) { const z = lerp(2, 1, ease(cl((now - EX.markT) / .16))); at('h_st_' + EX.mark, bx + 195, by - 20, 250 * z, -.12); } else if (w >= 1) { ['ok', 'bad'].forEach((n, i) => { const y = 300 + i * 290, z = press.id === 'st_' + n ? .9 : 1 + .04 * Math.sin(now * 5 + i * 2); at('h_st_' + n, 1680, y, 230 * z); HIT.push({ id: 'st_' + n, x: 1680, y, r: 145, f: () => { if (EX.mark) return; EX.mark = n; EX.markT = now; EX.did = true; AU.play('stamp'); AU.say('h_' + n); burst(bx + 195, by, 14, 480); react(n === 'ok' ? 'p04' : 'p03', 1.5); later(1.9, () => { EX.book = 0; nextStep(); }); } }); }); tapp([1670, 300]); }
}
// ---------- 出院 ----------
const DR = { t: 0 };
function sDoor() {
  const u = now - DR.t, ok = PIDS.filter(p => DR.who[p]), all = ok.length === 5; X.drawImage(A.bg_door, 0, 0, VW, VH); if (now - (DR.pet || 0) > .13) { DR.pet = now; add({ x: rnd(VW), y: -30, k: 'petal', vy: rnd(130, 240), r: rnd(9, 17), life: 6, c: pickOne(['#9fe0c8', '#ffb3c9', '#ffd84a', '#fff', '#a9d8f5']) }); }
  const pos = [[215, 1000, .66], [490, 940, .52], [1420, 945, .6], [1700, 1010, .66], [735, 1030, .5]]; if (now - (GS.actAt || 0) > 3) setAct(pickOne(['jump', 'wave', 'dance'])); [...ok, 'nurse'].forEach((p, i) => { if (p === 'nurse') { shadeH(1210, 985, 80); at('h_nurse', 1210, 850 - Math.abs(Math.sin(now * 4)) * 24, 270); return; } const [x, y, s] = pos[i], j = Math.abs(Math.sin(now * 4.6 + i * 1.3)) * (36 + 40 * cl(1 - (now - (DR.hop || -9)) / 1.5)); shadeH(x, y - 6, 100); pduck(p, PAT[p].last, x, y - j, s * (p === 'jab' ? .68 : p === 'tummy' ? .92 : 1), 0, Math.sin(now * 4.6 + i) * .06); HIT.push({ id: 'd_' + p, x, y: y - 160, r: 130, f: () => { AU.ducks(4, .4, 1); DR.hop = now; burst(x, y - 200, 10, 360, 'heart', { c: '#ff8fb4' }); } }); });
  doctor(960, 1012, 940); drawFX(); HIT.push({ id: 'girl', x: 960, y: 520, r: 200, low: 1, f: () => { AU.play('giggle'); react(pickOne(['p00', 'p01', 'p06'])); setAct(pickOne(['wave', 'dance', 'jump'])); AU.ducks(6, .5, .9); DR.hop = now; } });
  label(all ? '全部好返晒！' : '好醫生！', 440, 215, all ? 112 : 128, -.06, (u - .5) * 3, '#5cc9a7'); if (u > 3.2) { if (!DR.st) { DR.st = 1; AU.play('stamp'); HS.award++; try { localStorage.setItem('duckpark_doctor', HS.award); } catch (e) {} burst(1650, 240, 26, 700); later(.8, () => AU.say('h_doctor')); later(3.4, () => { AU.ducks(14, 1.1, .9, true); DR.hop = now; }); } at('h_award', 1650, 235, 380 * lerp(2.2, 1, ease(seg(u, 3.2, 3.42))), .08 + Math.sin(now * 2) * .03); }
  button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('map'); }); if (u > 4.4) { button('again', 1560, 520, 70, '#ff9fc0', () => { AU.play('magic'); go('wait'); }); button('home', 1740, 520, 70, '#7ccf72', () => { AU.play('pop'); go('map'); }, true); }
}
const HOSPITAL = { enter(n, from) {
  if (n === 'wait') { WT.call = null; WT.sn = now; if (HS.over || from === 'door') { HS.cured = {}; HS.over = false; } if (from !== 'exam') later(.8, () => AU.say('h_who')); else if (nCured() === 5) later(1.6, () => go('door')); }
  if (n === 'exam') { EX = { id: HS.now, i: 0, st: 1, tool: null, dx: 0, dim: 0, arm: 6, wob: -9, sn: now - 2, stk: [], dt: now, dirt: HS.now === 'bump' ? 1 : 0 }; if (EX.id === 'bump') HS.pl = null; HS.cured[EX.id] = 0; startStep(true); EX.t = now + .8; const s = cur().say; later(.8, () => { if (s && !EX.cure && EX.i === 0) AU.say('h_' + s); }); }
  if (n === 'door') { DR.t = now; DR.st = 0; DR.who = { ...HS.cured }; HS.over = true; setAct('jump'); AU.play('cheer'); AU.ducks(8, .8, .8); later(.7, () => AU.say(DR.who && PIDS.every(p => DR.who[p]) ? 'h_allwell' : 'h_good')); later(3, () => { DR.hop = now; }); }
} };
Object.assign(SCN, { wait: sWait, exam: sExam, door: sDoor });
