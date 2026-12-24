// 啊呱呱鴨鴨公園：大地圖＋公主化妝間
const cv = document.getElementById('cv'), X = cv.getContext('2d'), VW = 1920, VH = 1080, TAU = Math.PI * 2;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), seg = (t, a, b) => cl((t - a) / (b - a));
const back = k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pickOne = a => a[Math.random() * a.length | 0];
const A = {};                                                       // 素材（人偶零件同時放入 rig 嘅 IMG）
let ready = 0, T0 = 0, now = 0;
ASSETS.forEach(n => { const i = new Image(); i.onload = i.onerror = () => { ready++; if (!i.naturalWidth) console.error('缺素材', n); }; i.src = typeof DATA !== 'undefined' ? DATA[n] : 'assets/' + n + '.webp'; A[n] = i; IMG[n] = i; IMG['cp_@' + n] = i; });

// ---------- 存檔（只存喺呢部機嘅瀏覽器）：三個位，每個位有自己嘅勛章同造型；傾斜開關係成部機共用 ----------
const SV = (() => {
  const P = 'duckpark_', KEYS = ['princess', 'doctor', 'sand', 'slide', 'salon', 'swing', 'pond', 'climb', 'look'], mem = {}, G = { N: 3, n: 1, ok: true };
  const rd = k => { try { const v = localStorage.getItem(P + k); return v === null && k in mem ? mem[k] : v; } catch (e) { return k in mem ? mem[k] : null; } };
  const wr = (k, v) => { mem[k] = String(v); try { localStorage.setItem(P + k, v); G.ok = true; } catch (e) { G.ok = false; } }, rm = k => { delete mem[k]; try { localStorage.removeItem(P + k); } catch (e) {} };
  G.at = (i, k) => rd(`s${i}_${k}`); G.get = k => G.at(G.n, k); G.time = i => +G.at(i, 't') || 0; G.has = i => i === G.n || G.time(i) > 0;
  G.set = (k, v) => { wr(`s${G.n}_${k}`, v); wr(`s${G.n}_t`, Date.now()); if (!G.asked && navigator.storage && navigator.storage.persist && !/Firefox/.test(navigator.userAgent)) { G.asked = 1; navigator.storage.persist().catch(() => {}); } };      // 請瀏覽器唔好自動清走（Firefox 會彈框，唔問）
  G.use = i => { G.n = i; wr('slot', i); wr(`s${i}_t`, Date.now()); }; G.wipe = i => { for (const k of [...KEYS, 't']) rm(`s${i}_${k}`); };
  const s = +rd('slot'); if (s >= 1 && s <= G.N) G.n = s; else { const old = KEYS.filter(k => rd(k) !== null); for (const k of old) wr('s1_' + k, rd(k)); if (old.length) wr('s1_t', Date.now()); wr('slot', 1); }      // 舊版得一份紀錄：搬去第 1 個位
  return G;
})();
// ---------- 遊戲狀態 ----------
const GS = { scene: 'load', suit: 'duck', crown: null, shoes: 'rose', neck: null, hold: null, bow: null, stickers: [], glitter: [], used: {}, tried: {}, face: 'p04', faceUntil: 0, autoC: true, autoS: true, award: 0 };
GS.award = +SV.get('princess') || 0;
const SUITS = ['rose', 'star', 'swan', 'ice', 'butterfly', 'mermaid', 'duck', 'rain', 'wings', 'captain'];
const MATCH = { rose: ['rose', 'rose'], star: ['star', 'star'], swan: ['duck', 'rose'], ice: ['ice', 'crystal'], butterfly: ['butterfly', 'crystal'], mermaid: ['shell', null] };
const CRN = { rose: [150, 1.12], star: [150, 1.12], duck: [128, 1.5], ice: [150, 1.15], butterfly: [150, 1.15], flower: [190, 1.28], shell: [146, 1.22] };
const STK = ['heart', 'star', 'flower', 'butterfly', 'duck', 'crown', 'moon', 'rainbow', 'strawberry', 'gem', 'rose', 'pearl'];
const BLUSH = ['#ff7d9c', '#ff9a76', '#c98be6'], BOWS = ['pink', 'lilac', 'blue', 'yellow'];
const HOLD = ['wand_heart', 'wand_star', 'wand_duck', 'wand_starfish', 'bouquet'], NECK = ['heart', 'star', 'duck', 'shell'];
// 設置揀咗嘅造型：跟存檔走，帶入所有遊戲；fresh() 之後會著返呢套
const readLook = i => { try { const l = JSON.parse(SV.at(i, 'look') || 'null'), ok = (v, a) => v === null || a.includes(v); if (l && SUITS.includes(l.suit)) return { suit: l.suit, crown: ok(l.crown, [...Object.keys(CRN), 'doctor']) ? l.crown : null, shoes: ['rose', 'star', 'crystal'].includes(l.shoes) ? l.shoes : 'rose', neck: ok(l.neck, NECK) ? l.neck : null, hold: ok(l.hold, HOLD) ? l.hold : null, autoC: !!l.autoC, autoS: !!l.autoS }; } catch (e) {} return null; }; let LOOK = readLook(SV.n);
const wearLook = () => { if (LOOK) Object.assign(GS, LOOK); }; wearLook();
function saveLook() { const { suit, crown, shoes, neck, hold, autoC, autoS } = GS; LOOK = { suit, crown, shoes, neck, hold, autoC, autoS }; SV.set('look', JSON.stringify(LOOK)); }
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const paint = mk(540, 670), PG = paint.getContext('2d');            // 腮紅圖層（頭嘅座標）

// ---------- 公主裙、人魚裝嘅骨架參數 ----------
for (const n of ['rose', 'star', 'swan', 'ice', 'butterfly', 'mermaid'])
  KITS[n] = { gown: n, pre: 'cp_#', under: true, shX: 122, shY: 345, tee: { pivot: [180, 2], at: [270, 236], s: 3.02 }, low: { n: 'low', pivot: [0, 0], at: [0, 0], s: 1 }, slA: { pivot: [59, 26], cuff: [39, 119] }, slB: { pivot: [34, 26], cuff: [54, 119] }, slS: 2.35, shoeA: { pivot: [170.6, 62] }, shoeB: { pivot: [66.4, 62] }, shoeS: 1.265, hipX: 135, top: { n: 'x', pivot: [0, 0], at: [0, 0], s: 1 }, hat: { n: 'x', pivot: [0, 0], at: [0, 0], s: 1 } };
Object.assign(KITS.mermaid, { shX: 104, tee: { pivot: [134, 2], at: [270, 236], s: 1.6 }, low: { n: 'low', pivot: [136, 0], at: [270, 632], s: 1.6 }, tail: { end: [136, 452], root: [228, 10] }, slA: { pivot: [76, 32], cuff: [48, 148] }, slB: { pivot: [44, 32], cuff: [72, 148] }, slS: 1.9 });
const HB = { L: 0 };                                                // 頭、手矩陣
const inv = m => { const d = m[0] * m[3] - m[1] * m[2]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; };
const app = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const img0 = (g, n, m, px, py, s, r = 0) => { const i = A[n]; g.save(); g.setTransform(...m); g.translate(px, py); g.rotate(r); g.scale(s, s); g.drawImage(i, -i.width / 2, -i.height / 2); g.restore(); };
HOOK.draw = (g, name, m, r) => {
  const K = KITS[st.suit];
  if (st.outfit && K && K.gown) {
    if (name === 'p14' || name === 'p17') return true;                                   // 長裙入面唔畫大腿
    if (K.tail && (name === 'p15' || name === 'p18')) return true;
    if (name.startsWith('arm_up_')) { g.save(); g.setTransform(...m); g.beginPath(); g.rect(-200, 205, 800, 600); g.clip(); draw0(g, name, m, ...r); g.restore(); return true; }   // 袖入面嗰截手臂唔畫
    if (name.startsWith('cp_#')) {
      const q = name.slice(4), n = K.gown;
      if (q === 'tee') draw0(g, 'cp_@' + (K.tail ? 'mermaid_top' : 'gown_' + n), m);
      else if (q.startsWith('sl')) draw0(g, 'cp_@sleeve_' + n + '_' + q.slice(2), m);
      else if (q.startsWith('shoe')) { if (!K.tail) draw0(g, 'cp_@shoe_' + GS.shoes + '_' + q.slice(4), m); }
      else if (q === 'low' && K.tail) {                                                  // 魚尾、尾鰭兩節擺
        const t = st.t, f = { dance: 5, jump: 9, walk: 6, flap: 8, wave: 3, shy: 2.2 }[st.act] || 2.4, k = { dance: 6, jump: 4, walk: 5, flap: 5 }[st.act] || 2.2, pv = K.low.pivot;
        const M = mul(mul(mul(m, T(...pv)), R(Math.sin(t * f) * k)), T(-pv[0], -pv[1]));
        draw0(g, 'cp_@mermaid_fin', place(M, K.tail.end, K.tail.root, Math.sin(t * f - .9) * k * 2.2, 1)); draw0(g, 'cp_@mermaid_tail', M);
      }
      return true;
    }
  }
  if (K && !K.gown && K.hat && name === K.pre + K.hat.n && (HOOK.hideHat || GS.crown)) return true;
  if (/^hand_/.test(name) && GS.hold === 'bouquet' && !HB.bare) {                        // 花球：花頭向上，喺兩隻手中間（揮手嗰陣得左手揸）
    if (name.endsWith(st.act === 'wave' ? '_b' : '_a')) draw0(g, 'cp_@bouquet', place(HOOK.tm, BQ.at, [88, 178], Math.sin(st.t * 2.2) * 2, BQ.s));
    draw0(g, name, m, ...r); BQ.q.push([name, m, r]); return true;
  }
  if (name === 'arm_fo_a') BQ.q = [];
  if (GS.hold === 'bouquet' && !HB.bare && (K ? !K.gown && name === K.pre + K.top.n : name === 'sleeve_b' || name === 'rc_slB_up')) {   // 袖、領、蝴蝶結之後再疊一次花球同手，唔好遮住啲花
    draw0(g, name, m, ...r); draw0(g, 'cp_@bouquet', place(HOOK.tm, BQ.at, [88, 178], Math.sin(st.t * 2.2) * 2, BQ.s)); BQ.q.forEach(([n, a, b]) => { if (n.endsWith('_b') || st.act !== 'wave') draw0(g, n, a, ...b); }); return true;
  }
  if (/^hand_.*_b$/.test(name) && GS.hold && !HB.bare) {
    const i = A[GS.hold]; draw0(g, name, m, ...r); g.save(); g.setTransform(...m); g.translate(98, 180); g.rotate(2.6); g.scale(2, 2); g.drawImage(i, -i.width / 2, -i.height * .74); g.restore(); return true;
  }
  if (name === 'p08' || name === 'p23') { draw0(g, name, m, ...r); if (GS.bow) img0(g, 'bow_' + GS.bow, m, name === 'p08' ? 108 : 263, name === 'p08' ? 310 : 282, 1.75, name === 'p08' ? .15 : -.15); return true; }
  if (name === st.face || name.startsWith('rc_head')) {
    if (GS.neck && !HB.bare) { const i = A['necklace_' + GS.neck]; draw0(g, 'cp_@necklace_' + GS.neck, place(HOOK.tm, [270, 250], [i.width / 2, 0], 0, 1.05)); }
    draw0(g, name, m, ...r); HB.head = m; makeup(g, m);
    if (GS.crown && !HB.noCrown) { const c = CRN[GS.crown], i = A['crown_' + GS.crown]; draw0(g, 'cp_@crown_' + GS.crown, place(m, [266, c[0]], [i.width / 2, i.height], 0, c[1])); }
    return true;
  }
  return false;
};
function starPath(g, x, y, r, k = .42, n = 5) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
function makeup(g, m) {                                               // 腮紅 → 閃粉 → 貼紙（全部喺頭貼紙上面，相片冇改）
  if (HB.plain) return; g.save(); g.setTransform(...m); g.globalAlpha = .8; g.drawImage(paint, 0, 0); g.globalAlpha = 1;
  for (const p of GS.glitter) { const k = .65 + .35 * Math.sin(now * 4 + p.p); g.globalAlpha = .5 + .5 * k; starPath(g, p.x, p.y, p.r * (.75 + .35 * k), p.n === 4 ? .32 : .45, p.n); g.fillStyle = p.c; g.fill(); } g.globalAlpha = 1;
  for (const s of GS.stickers) { const i = A['sticker_' + s.n], k = s.s * (1 + .5 * Math.max(0, 1 - (now - s.t) * 5)); g.save(); g.translate(s.x, s.y); g.rotate(s.r); g.scale(k, k); g.drawImage(i, -i.width / 2, -i.height / 2); g.restore(); }
  g.restore();
}
// 姿勢：轉動作時平滑過渡
const P0 = { act: 'idle', from: null, t: 0 }; let lastPose = null;
const BQ = { at: [270, 775], s: 2.75, R: [206, 712], L: [334, 712], q: [] };
function reach(k, to) {                                                // 兩節手臂伸去指定位（身體座標），手踭向外
  const K = KITS[st.suit], R_ = k === 'R', u = R_ ? P.upR : P.upL, f = R_ ? P.foR : P.foL, sh = K && K.under ? [R_ ? K.shX : 540 - K.shX, K.shY] : R_ ? P.torso.shR : P.torso.shL;
  const v = q => [(q.low[0] - q.pivot[0]) * ARM_S, (q.low[1] - q.pivot[1]) * ARM_S], a = v(u), b = v(f), dx = to[0] - sh[0], dy = to[1] - sh[1], l1 = Math.hypot(...a), l2 = Math.hypot(...b), d = Math.min(Math.hypot(dx, dy), l1 + l2 - 1);
  const t1 = Math.atan2(dy, dx) + (R_ ? 1 : -1) * Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1)), ex = sh[0] + Math.cos(t1) * l1, ey = sh[1] + Math.sin(t1) * l1, dg = 180 / Math.PI, w = x => ((x + 540) % 360) - 180;
  const A1 = w((t1 - Math.atan2(a[1], a[0])) * dg); return [A1, w((Math.atan2(to[1] - ey, to[0] - ex) - Math.atan2(b[1], b[0])) * dg - A1)];
}
function holdFlowers(a) {
  const sw = Math.sin(st.t * 2.2) * 3; [a.shL, a.elL] = reach('L', [BQ.L[0], BQ.L[1] + sw]);
  if (st.act === 'wave') { const h = st.suit === 'rain' && st.hood; a.shR = (h ? 100 : 112) - Math.sin(st.t * 3) * 3; a.elR = (h ? -4 : 12) - Math.sin(st.t * 9) * (h ? 22 : 28); } else [a.shR, a.elR] = reach('R', [BQ.R[0], BQ.R[1] + sw]);
}
HOOK.pose = () => { const a = Object.assign(pose(st.t, st.act, st.actT), GS.pose || {}); HOOK.two = GS.hold === 'bouquet' && !HB.bare; if (HOOK.two) holdFlowers(a); if (P0.act !== st.act) { P0.act = st.act; P0.from = lastPose; P0.t = st.t; } const k = ease(seg(st.t, P0.t, P0.t + .28)); if (P0.from && k < 1) for (const n in a) if (typeof a[n] === 'number' && n in P0.from) a[n] = lerp(P0.from[n], a[n], k); lastPose = { ...a }; return a; };
HOOK.hand = k => GS.hold === 'bouquet' && !HB.bare ? (k === 'R' && st.act === 'wave' ? 'wave' : 'fist') : k === 'L' && GS.hold && !HB.bare ? 'fist' : k === 'L' && st.act === 'wave' ? 'wave' : 'open';
function setAct(a) { st.act = a; st.actT = 0; GS.actAt = now; }
let CAM = [1, 0, 0, 1, 0, 0];
function puppet(x, feet, H, o = {}) {
  HOOK.base = mul(mul(CAM, T(x, feet - H * .94)), S_(o.sx === undefined ? 1 : Math.max(.03, Math.abs(o.sx)), 1)); HOOK.shadow = o.shadow || 'rgba(120,60,90,.22)'; HB.noCrown = !!o.noCrown; HB.bare = !!o.bare;
  st.suit = o.suit || GS.suit; st.outfit = true; st.hood = !GS.crown && !o.noCrown; HOOK.hideHat = !!o.noCrown || !!GS.crown; st.face = o.face || (now < GS.faceUntil ? GS.face : o.idleFace || 'p04');
  if (o.noCrown) st.hood = false; render(X, 0, H); X.setTransform(1, 0, 0, 1, 0, 0);
}
const S_ = (a, b) => [a, 0, 0, b, 0, 0];
const react = (f, d = 1.2) => { GS.face = f; GS.faceUntil = now + d; };

let LATER = []; const later = (t, f) => LATER.push({ t: now + t, f });   // 換場景會清走
// ---------- 特效 ----------
let FX = []; const COL = ['#ffd84a', '#fff3b0', '#ff9fc0', '#d8b4f8', '#fff'];
const add = p => { FX.push(Object.assign({ t: now, life: .9, vx: 0, vy: 0, g: 0, r: 12, rot: rnd(TAU), vr: rnd(-3, 3), c: pickOne(COL), k: 'star' }, p)); if (FX.length > 260) FX.splice(0, FX.length - 260); };
const burst = (x, y, n = 14, sp = 420, k = 'star', o = {}) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(.4), v = sp * rnd(.5, 1); add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, k, r: rnd(9, 22), life: rnd(.6, 1.1), ...o }); } };
function heartPath(g, s) { g.beginPath(); g.moveTo(0, .9 * s); g.bezierCurveTo(-1.5 * s, -.1 * s, -.9 * s, -1.1 * s, 0, -.4 * s); g.bezierCurveTo(.9 * s, -1.1 * s, 1.5 * s, -.1 * s, 0, .9 * s); g.closePath(); }
function drawFX() {
  FX = FX.filter(p => now - p.t < p.life);
  for (const p of FX) {
    const u = now - p.t, k = u / p.life; if (u < 0) continue; const x = p.x + p.vx * u + (p.k === 'petal' ? Math.sin(u * 2.4 + p.rot) * 40 : 0), y = p.y + p.vy * u + p.g * u * u / 2;
    X.save(); X.translate(x, y); X.rotate(p.rot + p.vr * u); X.globalAlpha = k > .7 ? (1 - k) / .3 : 1; X.lineJoin = 'round';
    if (p.k === 'star') { starPath(X, 0, 0, p.r, .42, 5); X.strokeStyle = '#fff'; X.lineWidth = 5; X.stroke(); X.fillStyle = p.c; X.fill(); }
    else if (p.k === 'heart') { X.rotate(-p.rot - p.vr * u + Math.sin(u * 4) * .2); heartPath(X, p.r); X.strokeStyle = '#fff'; X.lineWidth = 6; X.stroke(); X.fillStyle = p.c; X.fill(); }
    else if (p.k === 'petal') { X.scale(1, .55 + .4 * Math.sin(u * 3 + p.rot)); X.beginPath(); X.ellipse(0, 0, p.r, p.r * .6, 0, 0, TAU); X.fillStyle = p.c; X.fill(); }
    else if (p.k === 'bubble') { X.beginPath(); X.arc(0, 0, p.r, 0, TAU); X.fillStyle = 'rgba(255,255,255,.35)'; X.fill(); X.strokeStyle = 'rgba(255,255,255,.9)'; X.lineWidth = 3; X.stroke(); X.beginPath(); X.arc(-p.r * .35, -p.r * .35, p.r * .2, 0, TAU); X.fillStyle = '#fff'; X.fill(); }
    else if (p.k === 'spark') { starPath(X, 0, 0, p.r * (1 - k * .5), .25, 4); X.fillStyle = p.c; X.fill(); }
    else if (p.k === 'grain') { X.beginPath(); X.arc(0, 0, p.r, 0, TAU); X.fillStyle = p.c; X.fill(); X.strokeStyle = 'rgba(140,95,45,.55)'; X.lineWidth = 2; X.stroke(); }
    else if (p.k === 'ball') { X.rotate(-p.rot - p.vr * u); X.beginPath(); X.arc(0, 0, p.r, 0, TAU); X.fillStyle = p.c; X.fill(); X.strokeStyle = 'rgba(92,58,36,.8)'; X.lineWidth = 2.5; X.stroke(); X.beginPath(); X.arc(-p.r * .35, -p.r * .4, p.r * .24, 0, TAU); X.fillStyle = 'rgba(255,255,255,.75)'; X.fill(); }
    else if (p.k === 'cube') { X.fillStyle = p.c; X.strokeStyle = 'rgba(92,58,36,.8)'; X.lineWidth = 2.5; X.beginPath(); X.rect(-p.r, -p.r, p.r * 2, p.r * 2); X.fill(); X.stroke(); }
    else if (p.k === 'drop') { X.rotate(-p.rot - p.vr * u); X.beginPath(); X.ellipse(0, 0, p.r * .7, p.r * 1.5, 0, 0, TAU); X.fillStyle = '#8fd0f5'; X.fill(); X.strokeStyle = '#fff'; X.lineWidth = 2; X.stroke(); }
    else if (p.k === 'gua') label('呱！', 0, 0, p.r, 0, Math.min(1, u * 5), p.c);
    X.restore();
  }
}
// ---------- 介面 ----------
let HIT = [];                                                          // 每格重建：{x,y,r,f}
const at = (n, x, y, h, r = 0, maxW = 0) => { const i = typeof n === 'string' ? A[n] : n; let s = h / i.height; if (maxW) s = Math.min(s, maxW / i.width); if (h > 250 && typeof n === 'string' && n.endsWith('award')) return STAGE.medal(i, x, y, i.width * s, i.height * s, r); X.save(); X.translate(x, y); X.rotate(r); X.drawImage(i, -i.width * s / 2, -i.height * s / 2, i.width * s, i.height * s); X.restore(); };
let press = { id: null, t: 0 };
function bubble(id, x, y, r, on, content, f) {
  const dn = press.id === id ? Math.max(0, 1 - (now - press.t) * 4) : 0, q = r * (1 - .08 * dn) * (on ? 1.06 + .02 * Math.sin(now * 5) : 1); STAGE.row(x, y, r); HIT.push({ id, x, y, r: r * 1.12, f }); const e = q * .1, arc = (yy, R, c) => { X.fillStyle = c; X.beginPath(); X.arc(x, yy, R, 0, TAU); X.fill(); };
  X.save(); X.shadowColor = 'rgba(90,40,80,.34)'; X.shadowBlur = 12; X.shadowOffsetY = 6; arc(y + e, q, on ? '#d98a12' : '#d58fab'); X.restore(); arc(y + e * dn, q, on ? '#ffc62e' : '#ffc3d6');
  const g = X.createLinearGradient(0, y - q, 0, y + q); g.addColorStop(0, '#ffffff'); g.addColorStop(1, on ? '#ffe9a8' : '#ffe6ef'); arc(y + e * dn, q * .87, g);
  if (typeof content === 'function') content(x, y, q); else at(content, x, y + e * dn, q * 1.32, 0, q * 1.36);
  if (on) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + now * .6; starPath(X, x + Math.cos(a) * q * 1.1, y + Math.sin(a) * q * 1.1, q * .15); X.strokeStyle = '#fff'; X.lineWidth = 4; X.lineJoin = 'round'; X.stroke(); X.fillStyle = '#ffd84a'; X.fill(); }
}
const ICON = {
  back: g => { g.moveTo(.2, -.42); g.lineTo(-.26, 0); g.lineTo(.2, .42); }, ok: g => { g.moveTo(-.42, .05); g.lineTo(-.1, .36); g.lineTo(.46, -.32); },
  home: g => { g.moveTo(-.46, .02); g.lineTo(0, -.4); g.lineTo(.46, .02); g.moveTo(-.3, -.05); g.lineTo(-.3, .4); g.lineTo(.3, .4); g.lineTo(.3, -.05); }, again: g => { g.arc(0, 0, .34, -.35, 4.6); g.moveTo(-.2, -.56); g.lineTo(.02, -.34); g.lineTo(-.2, -.14); },
  save: g => { g.moveTo(0, -.42); g.lineTo(0, .16); g.moveTo(-.25, -.06); g.lineTo(0, .18); g.lineTo(.25, -.06); g.moveTo(-.4, .4); g.lineTo(.4, .4); },
  snd: g => { g.moveTo(-.42, -.14); g.lineTo(-.2, -.14); g.lineTo(.05, -.36); g.lineTo(.05, .36); g.lineTo(-.2, .14); g.lineTo(-.42, .14); g.closePath(); g.moveTo(.22, -.18); g.arc(.05, 0, .26, -.8, .8); g.moveTo(.36, -.32); g.arc(.05, 0, .45, -.8, .8); }, mute: g => { g.moveTo(-.42, -.14); g.lineTo(-.2, -.14); g.lineTo(.05, -.36); g.lineTo(.05, .36); g.lineTo(-.2, .14); g.lineTo(-.42, .14); g.closePath(); g.moveTo(.2, -.16); g.lineTo(.48, .16); g.moveTo(.48, -.16); g.lineTo(.2, .16); }
};
const tone = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
function button(k, x, y, r, col, f, pulse) {                            // 膠掣：深色厚邊、上光、撳落去會沉
  const id = 'b_' + k, dn = press.id === id ? Math.max(0, 1 - (now - press.t) * 4) : 0, q = r * (1 - .06 * dn) * (pulse ? 1 + .06 * Math.sin(now * 6) : 1), e = q * .15, y1 = y + e * dn, arc = (yy, R, c) => { X.fillStyle = c; X.beginPath(); X.arc(x, yy, R, 0, TAU); X.fill(); }; HIT.push({ id, x, y, r: r * 1.2, f });
  X.save(); X.shadowColor = 'rgba(70,30,80,.4)'; X.shadowBlur = 16; X.shadowOffsetY = 8; arc(y + e, q * 1.1, '#fff'); X.restore(); arc(y1, q * 1.1, '#fff'); arc(y + e, q * .96, tone(col, -.32));
  const g = X.createLinearGradient(0, y1 - q, 0, y1 + q); g.addColorStop(0, tone(col, .3)); g.addColorStop(.5, col); g.addColorStop(1, tone(col, -.1)); arc(y1, q * .96, g); X.save(); X.beginPath(); X.arc(x, y1, q * .88, 0, TAU); X.clip(); X.fillStyle = 'rgba(255,255,255,.3)'; X.beginPath(); X.ellipse(x, y1 - q * .62, q * .74, q * .42, 0, 0, TAU); X.fill(); X.restore();
  X.save(); X.translate(x, y1); X.scale(q, q); X.lineWidth = k === 'back' || k === 'ok' ? .24 : .15; X.lineCap = X.lineJoin = 'round'; X.save(); X.translate(0, .06); X.strokeStyle = tone(col, -.42); X.beginPath(); ICON[k](X); X.stroke(); X.restore(); X.strokeStyle = '#fff'; X.beginPath(); ICON[k](X); X.stroke(); X.restore();
}
// 去下一個場景：圖＋箭嘴（一睇就知去邊）
function nextBtn(img, x, y, r, f, strong) {
  const q = r * (press.id === 'b_ok' ? 1 - .14 * Math.max(0, 1 - (now - press.t) * 4) : 1) * (1 + (strong ? .07 : .025) * Math.sin(now * (strong ? 6 : 3))); HIT.push({ id: 'b_ok', x, y, r: r * 1.25, f });
  const e_ = q * .14, arc_ = (yy, R, c) => { X.fillStyle = c; X.beginPath(); X.arc(x, yy, R, 0, TAU); X.fill(); }; X.save(); X.shadowColor = 'rgba(70,30,80,.42)'; X.shadowBlur = 18; X.shadowOffsetY = 8; arc_(y + e_, q * 1.09, '#fff'); X.restore(); arc_(y, q * 1.09, '#fff'); arc_(y + e_, q * .97, '#4c9c45'); const g_ = X.createLinearGradient(0, y - q, 0, y + q); g_.addColorStop(0, '#a5e58b'); g_.addColorStop(1, '#62c158'); arc_(y, q * .97, g_); arc_(y, q * .82, '#fbfff3');
  at(img, x - q * .04, y, q * 1.4, 0, q * 1.4); const ax = x + q * .74 + Math.sin(now * 5) * 5, ay = y + q * .66; X.fillStyle = '#ff7fa8'; X.beginPath(); X.arc(ax, ay, q * .4, 0, TAU); X.fill(); X.lineWidth = 7; X.stroke(); X.save(); X.translate(ax, ay); X.scale(q * .4, q * .4); X.lineWidth = .26; X.lineCap = X.lineJoin = 'round'; X.beginPath(); X.moveTo(-.42, 0); X.lineTo(.4, 0); X.moveTo(.06, -.36); X.lineTo(.42, 0); X.lineTo(.06, .36); X.stroke(); X.restore();
}
const hearts = (n, max) => { const hw = max * 78 + 26; X.save(); X.shadowColor = 'rgba(70,30,80,.3)'; X.shadowBlur = 12; X.shadowOffsetY = 6; X.fillStyle = '#fff'; X.beginPath(); X.roundRect(163, 46, hw, 84, 42); X.fill(); X.restore(); X.fillStyle = '#ffe3ec'; X.beginPath(); X.roundRect(171, 54, hw - 16, 68, 34); X.fill(); for (let i = 0; i < max; i++) { X.save(); X.translate(215 + i * 78, 88); const k = i < n ? 1 + .06 * Math.sin(now * 3 + i) : 1; heartPath(X, 26 * k); X.lineJoin = 'round'; X.strokeStyle = '#fff'; X.lineWidth = 10; X.stroke(); X.fillStyle = i < n ? '#ff6f9c' : '#f7dbe6'; X.fill(); X.restore(); } };
function label(t, x, y, s, rot, k, col = '#ff8fb4') { if (k <= 0) return; X.save(); X.translate(x, y); X.rotate(rot); const z = Math.max(.01, back(cl(k))); X.scale(z, z); X.font = `900 ${s}px "Microsoft JhengHei","PingFang HK","Noto Sans TC",sans-serif`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; for (const [w, c, d] of [[.36, '#b0688a', 7], [.36, '#fff8fb', 0], [.12, '#7a3b57', 0]]) { X.lineWidth = s * w; X.strokeStyle = c; X.strokeText(t, 0, d); } if (s > 50 && col[0] === '#') { const g = X.createLinearGradient(0, -s * .5, 0, s * .5); g.addColorStop(0, tone(col, .38)); g.addColorStop(.5, col); g.addColorStop(1, tone(col, -.12)); X.fillStyle = g; } else X.fillStyle = col; X.fillText(t, 0, 0); X.restore(); }
// 提示手指：閒咗一陣先出現
let idleAt = 0; const hint = (x, y, wait = 5, mv = 0) => { if (now - idleAt < wait || TR) return; const u = now * 3.4, k = Math.min(1, now - idleAt - wait), px = x + (mv ? Math.sin(u) * mv : 0), py = y + (mv ? Math.cos(u * 2) * mv * .2 : Math.abs(Math.sin(u)) * 26); X.globalAlpha = k; at('pointer', px + 74, py + 92, 210); X.globalAlpha = 1; };
// 帷幕轉場
let TR = null; function go(sc) { if (TR) return; TR = { t: now, to: sc, done: false }; AU.play('curtain'); }
function curtains() {
  if (!TR) return; const u = now - TR.t, k = u < .55 ? ease(u / .55) : u < .8 ? 1 : 1 - ease(seg(u, .8, 1.5));
  if (u >= .6 && !TR.done) { TR.done = true; enter(TR.to); } if (u >= .8 && !TR.o) { TR.o = 1; AU.play('curtain'); }
  for (const s of [-1, 1]) for (const j of [1, 0]) { const i = A[s < 0 ? 'curtain_L' : 'curtain_R'], h = 1240, w = h * i.width / i.height * 1.12, x = 960 + s * (lerp(1010 + w, w * .46, k) + j * w * .62 * k); X.drawImage(i, x - w / 2, -70, w, h); }
  if (u >= 1.5) TR = null;
}
// ---------- 大地圖 ----------
const SPOT = [['princess', 480, 165, 112], ['hospital', 262, 270, 112], ['swing', 870, 160, 95], ['salon', 1100, 230, 108], ['sand', 215, 540, 105], ['slide', 425, 510, 95], ['climb', 890, 610, 92], ['pond', 1120, 580, 118], ['duck', 690, 300, 108]].map(([n, x, y, r]) => ({ n, x: x * 1.4286, y: y * 1.4286, r: r * 1.4286 }));
const OPEN = { princess: 'vanity', hospital: 'wait' };               // 已開放嘅設施 → 第一個場景
let wob = { n: '', t: -9 };
const nextSpot = () => { const q = [['princess', GS], ['hospital', HS], ['sand', SP], ['slide', SL], ['salon', SALON], ['swing', SWING], ['pond', POND], ['climb', CLIMB]].find(([, g]) => !g.award); return q ? q[0] : 'princess'; };   // 提示手指：下一個未攞獎章嘅設施
function sMap() {
  if (M3.ok) return sMap3();                                           // 3D 首頁；下面係冇 WebGL2 時嘅平面地圖
  X.drawImage(A.bg_map, 0, 0, VW, VH);
  const w = SPOT.find(s => s.n === wob.n), u = now - wob.t;
  if (w && u < .7) { const z = 1 + .09 * Math.sin(u / .7 * Math.PI) * Math.cos(u * 14); X.save(); X.beginPath(); X.arc(w.x, w.y, w.r * 1.15, 0, TAU); X.clip(); X.translate(w.x, w.y); X.scale(Math.abs(z) + .03, 2 - Math.abs(z)); X.translate(-w.x, -w.y); X.drawImage(A.bg_map, 0, 0, VW, VH); X.restore(); }
  const p = SPOT[0]; for (const p of SPOT) if (OPEN[p.n]) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + now * .5, q = p.r * (1.18 + .03 * Math.sin(now * 3 + i)); X.save(); X.translate(p.x + Math.cos(a) * q * 1.12, p.y + 6 + Math.sin(a) * q); if (i % 2) { heartPath(X, 15); X.fillStyle = '#ff7fa8'; } else { starPath(X, 0, 0, 18); X.fillStyle = '#ffd84a'; } X.lineJoin = 'round'; X.strokeStyle = '#fff'; X.lineWidth = 8; X.stroke(); X.fill(); X.restore(); }
  if (GS.award) at('award', p.x + 150, p.y + 118, 130, .1); if (HS.award) at('h_award', SPOT[1].x - 130, SPOT[1].y + 128, 140, -.1); if (SP.award) at('s_award', SPOT[4].x + 140, SPOT[4].y + 100, 140, .1); if (SL.award) at('l_award', SPOT[5].x + 135, SPOT[5].y + 85, 135, -.08); if (SALON.award) at('b_award', SPOT[3].x + 130, SPOT[3].y + 110, 140, .08); if (SWING.award) at('w_award', SPOT[2].x + 150, SPOT[2].y + 90, 145, .06); if (POND.award) at('n_award', SPOT[7].x + 150, SPOT[7].y + 100, 150, .08); if (CLIMB.award) at('c_award', SPOT[6].x + 125, SPOT[6].y + 95, 150, -.06);
  for (const s of SPOT) HIT.push({ id: 'm_' + s.n, x: s.x, y: s.y, r: s.r, f: () => { if (OPEN[s.n]) { AU.play('magic'); burst(s.x, s.y, 18, 520); go(OPEN[s.n]); } else { AU.play('quack'); wob = { n: s.n, t: now }; burst(s.x, s.y - 40, 7, 260); } } });
  mapUI(); drawFX();
  const h = SPOT.find(q => q.n === nextSpot()); hint(h.x + 10, h.y + 20, 1.2);
}
// ---------- 化妝枱 ----------
const TOOLS = [['blush', 'tool_blush'], ['sticker', 'tool_stickers'], ['glitter', 'tool_glitter'], ['balm', 'tool_balm'], ['bow', 'bow_pink'], ['towel', 'towel']];
const MIR = { x: 966, y: 509, rx: 212, ry: 287 }, V = { tool: null, blush: 0, stk: 'heart', drag: null, last: null };
const headXY = (x, y) => app(inv(HB.head), x, y), inHead = (x, y) => ((x - 266) / 262) ** 2 + ((y - 345) / 330) ** 2 < 1, inFace = (x, y) => ((x - 266) / 200) ** 2 + ((y - 440) / 180) ** 2 < 1;
const useTool = n => { if (!GS.used[n]) { GS.used[n] = 1; AU.play('magic'); burst(MIR.x, MIR.y - 60, 16, 520, 'heart', { c: '#ff8fb4' }); } };
const nUsed = () => ['blush', 'sticker', 'glitter', 'balm', 'bow'].filter(k => GS.used[k]).length;
function sVanity() {
  V.z = lerp(V.z || 1, V.tool && V.tool !== 'bow' ? 1.5 : V.tool ? 1.18 : 1, .12); CAM = [V.z, 0, 0, V.z, 966 * (1 - V.z), 555 * (1 - V.z)];      // 揀咗工具就推近塊鏡，細手指先夠位
  X.setTransform(...CAM); STAGE.draw('vanity', 0, 0, VW, VH);
  X.save(); X.beginPath(); X.ellipse(MIR.x, MIR.y, MIR.rx, MIR.ry, 0, 0, TAU); X.clip(); GS.pose = { headR: Math.sin(st.t * 1.1) * 1.4 - 1, shR: 6, shL: -6, elR: 0, elL: 0, bodyY: 0, hairR: Math.sin(st.t * 1.6) * 3, hairL: Math.sin(st.t * 1.6 + 1) * -3 };
  puppet(MIR.x, 1262, 1230, { noCrown: true, bare: true, shadow: 'rgba(0,0,0,0)' }); X.setTransform(...CAM); const G = X.createLinearGradient(760, 220, 1170, 800); G.addColorStop(0, 'rgba(255,255,255,.26)'); G.addColorStop(.2, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(230,205,255,.22)'); X.fillStyle = G; X.fillRect(700, 200, 540, 620); X.restore(); X.setTransform(1, 0, 0, 1, 0, 0); CAM = [1, 0, 0, 1, 0, 0]; GS.pose = null;
  TOOLS.forEach(([k, n], i) => bubble('t_' + k, 360 + i * 240, 952, 90, V.tool === k, k === 'bow' && GS.bow ? 'bow_' + GS.bow : n, () => { V.tool = k; V.did = false; V.demoT = now; LATER = []; AU.play('pick'); if (k === 'bow' && !GS.bow) setBow('pink'); AU.say(k); }));
  // 兩邊窗口：揀顏色／貼紙
  const side = (n, i) => { const c = n > 6 ? 2 : 1, per = n / 2, L = i < per, j = L ? i : i - per, row = c === 2 ? j / 2 | 0 : j, col = c === 2 ? j % 2 : .5; return [(L ? 268 : 1536) + col * 128, (c === 2 ? 310 : per === 1 ? 440 : 370) + row * 142]; };
  if (V.tool === 'sticker') STK.forEach((n, i) => { const [x, y] = side(12, i); bubble('s_' + n, x, y, 58, V.stk === n, 'sticker_' + n, null); });
  if (V.tool === 'bow') BOWS.forEach((n, i) => { const [x, y] = side(4, i); bubble('w_' + n, x, y, 72, GS.bow === n, 'bow_' + n, () => { V.did = true; setBow(n); }); });
  if (V.tool === 'blush') BLUSH.forEach((c, i) => { const y = 310 + i * 160; bubble('c_' + i, 332, y, 68, V.blush === i, (x, y, q) => { X.save(); X.translate(x, y + 3); heartPath(X, q * .5); X.fillStyle = c; X.fill(); X.restore(); }, () => { V.blush = i; AU.play('pick'); }); });
  drawFX();
  if (V.drag && V.drag.k === 'new') at('sticker_' + V.drag.n, PT.x, PT.y, 92);
  else if (PT.down && V.act) { const q = INUSE[V.tool]; if (q) at(q[0], PT.x + q[1], PT.y + q[2], q[3], q[4]); }
  hearts(nUsed(), 5); button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('map'); }); nextBtn('gown_rose', 1780, 135, 104, () => { AU.play('magic'); go('wardrobe'); }, nUsed() >= 2);
  // 揀完工具未落手：即刻示範；停咗手一陣：示範多次或者指住去下一場
  const idle = now - idleAt, next = nUsed() >= 3 && (V.did || !V.tool), show = V.tool && !PT.down && !TR && (!V.did || (!next && idle > 5));
  if (show) { if (!V.show) V.demoT = now; demo(); } else if (next) { hint(1760, 150, 3); if (idle > 3 && !PT.down && !TR && !V.said) { V.said = true; AU.say('done'); } } else if (!V.tool) hint(360, 930, 1.5); V.show = show;
}
// 工具喺手指邊嘅位置：[圖, 右, 下, 高, 轉]
const INUSE = { blush: ['tool_brush', 54, 46, 240, -1.0], glitter: ['tool_glitter', 80, -70, 190, -2.2], balm: ['tool_balm', 64, 80, 200, -.35], towel: ['towel', 32, 20, 170, 0] };
// 示範：手指由工具掣攞起工具 → 去塊面 → 做一次動作（座標係頭貼紙座標；蝴蝶結就指住兩邊嘅掣）
const SPOTS = { blush: [[118, 452, 74, 58], [414, 452, 74, 58]], sticker: [[112, 474, 52, 52], [420, 474, 52, 52], [266, 250, 52, 52]], glitter: [[266, 262, 190, 92]], balm: [[266, 512, 96, 58]], towel: [[266, 400, 222, 250]], bow: [[332, 370, 92, 92], [332, 512, 92, 92], [1600, 370, 92, 92], [1600, 512, 92, 92]] };
const HATCH = [...Array(26)].map((_, i) => { const a = i * 2.4, q = Math.sqrt((i + .5) / 26); return [Math.cos(a) * q, Math.sin(a) * q, 3 + i % 3]; });
const demoAt = (k, a) => {
  const S4 = SPOTS[k], n = S4.length, w = a * TAU;
  if (k === 'glitter') return [266 + Math.sin(w * 2) * 150, 262 + Math.sin(w * 4) * 26]; if (k === 'balm') return [266 + Math.sin(w * 4) * 56, 512]; if (k === 'towel') return [266 - Math.cos(w * 2.5) * 160, lerp(220, 580, a)];
  const i = Math.min(n - 1, a * n | 0), f = a * n - i, m = ease(seg(f, 0, .22)), p = S4[Math.max(0, i - 1)], q = S4[i], z = [lerp(p[0], q[0], m), lerp(p[1], q[1], m)]; if (k === 'blush') { z[0] += Math.sin(w * 6) * 46 * m; z[1] += Math.cos(w * 6) * 16 * m; } return z;
};
function demo() {
  const k = V.tool, bow = k === 'bow', M = bow ? [1, 0, 0, 1, 0, 0] : HB.head, u = (now - V.demoT) % 4.2, a = seg(u, .75, 3.6), go_ = ease(seg(u, .12, .75)), al = Math.min(seg(u, 0, .12), 1 - seg(u, 3.8, 4.15)), q = INUSE[k], S4 = SPOTS[k], n = S4.length;
  X.save(); X.setTransform(...M);
  if (k === 'blush') { X.lineCap = 'round'; X.strokeStyle = BLUSH[V.blush]; S4.forEach((c, i) => { const f = seg(a, i / 2 + .1, i / 2 + .42) * HATCH.length; X.globalAlpha = al * .62; HATCH.forEach((h, j) => { if (j > f) return; const x = c[0] + h[0] * 58, y = c[1] + h[1] * 44; X.lineWidth = h[2] + 2; X.beginPath(); X.moveTo(x - 11, y + 9); X.lineTo(x + 11, y - 9); X.stroke(); }); }); }
  if (k === 'sticker') S4.forEach((c, i) => { const f = a - (i + .45) / n; if (f < 0) return; const I = A['sticker_' + V.stk], z = .4 * (1 + .6 * Math.max(0, 1 - f * 12)); X.globalAlpha = al * .8; X.drawImage(I, c[0] - I.width * z / 2, c[1] - I.height * z / 2, I.width * z, I.height * z); });
  X.lineCap = 'round'; for (const c of S4) for (const [w, col, da] of [[13, '#fff', 1], [7, '#ff6f9c', 1]]) { X.globalAlpha = .55 + .4 * Math.sin(now * 6); X.beginPath(); const z = 1.04 + .04 * Math.sin(now * 6); X.ellipse(c[0], c[1], c[2] * z, c[3] * z, 0, 0, TAU); X.setLineDash([20, 22]); X.lineDashOffset = -now * 40; X.lineWidth = w; X.strokeStyle = col; X.stroke(); }
  X.restore();
  const T1 = app(M, ...demoAt(k, a)), B0 = [360 + TOOLS.findIndex(t => t[0] === k) * 240, 930], tap = k === 'sticker' || bow ? Math.max(0, Math.cos((a * n - .5) * TAU)) * -30 * (a > 0 && a < 1 ? 1 : 0) : 0, x = lerp(B0[0], T1[0], go_), y = lerp(B0[1], T1[1], go_) + (tap ? tap + 0 : 0);
  if (a > 0 && a < 1 && now - (V.dfx || 0) > .09) { V.dfx = now; if (k === 'glitter') for (let i = 0; i < 2; i++) add({ x: x + rnd(-45, 45), y: y + 10, k: 'spark', g: 420, r: rnd(9, 18), life: .8 }); if (k === 'towel') add({ x: x + rnd(-50, 50), y, k: 'bubble', vy: -110, vx: rnd(-40, 40), r: rnd(9, 22), life: 1 }); if (k === 'balm' && Math.random() < .5) add({ x: x + rnd(-40, 40), y, k: 'heart', vy: -220, vx: rnd(-90, 90), r: rnd(11, 20), c: '#ff86b0', life: 1 }); }
  X.globalAlpha = al; let hx = 0, hy = 0; if (q) { at(q[0], x + q[1], y + q[2], q[3], q[4]); hx = q[1]; hy = q[2]; } else if (k === 'sticker' && u < .95) at('sticker_' + V.stk, x, y, 92); at('pointer', x + hx + 74, y + hy + 92, 210); X.globalAlpha = 1;
}
function setBow(n) { GS.bow = n; useTool('bow'); AU.play('pop'); react('p06', .9); for (const x of [-215, 215]) burst(MIR.x + x, 670, 8, 260); }
function blushAt(x0, y0, x1, y1) {
  PG.save(); PG.beginPath(); PG.ellipse(266, 440, 196, 176, 0, 0, TAU); PG.clip(); PG.lineCap = 'round'; const d = Math.max(1, Math.hypot(x1 - x0, y1 - y0) / 9 | 0);
  for (let i = 0; i <= d; i++) { const x = lerp(x0, x1, i / d), y = lerp(y0, y1, i / d); for (let j = 0; j < 4; j++) { const a = rnd(TAU), q = Math.sqrt(rnd()) * 34; PG.globalAlpha = rnd(.25, .7); PG.strokeStyle = BLUSH[V.blush]; PG.lineWidth = rnd(2.5, 5); const px = x + Math.cos(a) * q, py = y + Math.sin(a) * q * .85; PG.beginPath(); PG.moveTo(px - 9, py + 8); PG.lineTo(px + 9, py - 8); PG.stroke(); } }
  PG.globalAlpha = 1; PG.globalCompositeOperation = 'destination-out'; for (const [x, y, a, b] of [[186, 356, 46, 24], [340, 354, 46, 24], [266, 516, 78, 44]]) { PG.beginPath(); PG.ellipse(x, y, a, b, 0, 0, TAU); PG.fill(); } PG.restore();     // 眼同嘴唔會塗花
}
const VAN = {
  down(x, y) {
    const h = HIT.find(q => q.id.startsWith('s_') && Math.hypot(x - q.x, y - q.y) < q.r); if (h) { V.stk = h.id.slice(2); V.drag = { k: 'new', n: V.stk, x, y }; V.demoT = now; AU.play('pick'); return true; }
    const [a, b] = headXY(x, y); if (!inHead(a, b) || !V.tool || V.tool === 'bow') { if (inHead(a, b)) { react(pickOne(['p01', 'p06', 'p00', 'p04'])); AU.play('giggle'); burst(x, y, 6, 220); } return false; }
    V.act = V.did = true; V.last = [a, b];
    if (V.tool === 'sticker') { const i = GS.stickers.findLastIndex ? GS.stickers.findLastIndex(s => Math.hypot(s.x - a, s.y - b) < 42) : -1; if (i >= 0) { const s = GS.stickers.splice(i, 1)[0]; GS.stickers.push(s); V.drag = { k: 'old', s, dx: s.x - a, dy: s.y - b }; AU.play('pick'); } else stick(V.stk, a, b, x, y); }
    else VAN.move(x, y); return true;
  },
  move(x, y) {
    if (V.drag) { if (V.drag.k === 'old') { const [a, b] = headXY(x, y); V.drag.s.x = a + V.drag.dx; V.drag.s.y = b + V.drag.dy; } return; } if (!V.act) return;
    const [a, b] = headXY(x, y), L = V.last || [a, b], far = Math.hypot(a - L[0], b - L[1]);
    if (V.tool === 'blush') { blushAt(L[0], L[1], a, b); if (inFace(a, b)) V.n = (V.n || 0) + 1; if (V.n > 6) useTool('blush'); snd('brush', .13); if (Math.random() < .3) add({ x, y, k: 'spark', r: 13, c: '#ffd0de', life: .5, vy: -60 }); if (now > GS.faceUntil) react('p02', .4); }
    if (V.tool === 'glitter' && (!V.last2 || Math.hypot(a - V.lg[0], b - V.lg[1]) > 14)) { V.last2 = 1; V.lg = [a, b]; for (let i = 0; i < 2; i++) { const q = [a + rnd(-46, 46), b + rnd(-34, 60)]; if (inHead(...q)) GS.glitter.push({ x: q[0], y: q[1], r: rnd(5, 11), n: pickOne([4, 4, 5]), c: pickOne(['#ffe27a', '#fff6cf', '#ffd0e4', '#e8d2ff']), p: rnd(TAU) }); } if (GS.glitter.length > 110) GS.glitter.splice(0, GS.glitter.length - 110); if (GS.glitter.length > 10) useTool('glitter'); for (let i = 0; i < 2; i++) add({ x: x + rnd(-40, 40), y: y + 20, k: 'spark', g: 500, r: rnd(8, 16), life: .7 }); snd('glitter', .16); if (now > GS.faceUntil) react('p03', .5); }
    if (V.tool === 'balm') { if (now - (V.kt || 0) > .22) { V.kt = now; V.kn = (V.kn || 0) + 1; const m = app(HB.head, 266 + rnd(-60, 60), 505); add({ x: m[0], y: m[1], k: 'heart', vx: rnd(-120, 120), vy: -260, r: rnd(12, 24), c: pickOne(['#ff6f9c', '#ff9fc0', '#ff86b0']), life: 1.2 }); AU.play('kiss'); react(V.kn % 2 ? 'p06' : 'p04', .5); if (V.kn > 3) useTool('balm'); } }
    if (V.tool === 'towel') { PG.save(); PG.globalCompositeOperation = 'destination-out'; PG.beginPath(); PG.lineCap = 'round'; PG.lineWidth = 110; PG.moveTo(...L); PG.lineTo(a + .1, b); PG.stroke(); PG.restore(); GS.glitter = GS.glitter.filter(p => Math.hypot(p.x - a, p.y - b) > 62); GS.stickers = GS.stickers.filter(s => { const k = Math.hypot(s.x - a, s.y - b) > 58; if (!k) burst(x, y, 4, 160, 'bubble'); return k; }); if (Math.random() < .5) add({ x: x + rnd(-50, 50), y, k: 'bubble', vy: -130, vx: rnd(-50, 50), r: rnd(9, 24), life: 1.1 }); snd('wash', .2); if (now > GS.faceUntil) react('p03', .4); }
    V.last = [a, b];
  },
  up(x, y) {
    const [a, b] = headXY(x, y);
    if (V.drag && V.drag.k === 'new') { if (inHead(a, b)) { V.did = true; stick(V.drag.n, a, b, x, y); } else if (Math.hypot(x - V.drag.x, y - V.drag.y) > 60) { AU.play('pop'); burst(x, y, 5, 200); } }
    if (V.drag && V.drag.k === 'old' && !inHead(V.drag.s.x, V.drag.s.y)) { GS.stickers = GS.stickers.filter(s => s !== V.drag.s); AU.play('pop'); burst(x, y, 8, 260); }
    V.drag = null; V.act = false; V.last = null; V.last2 = 0;
  }
};
const INP = { vanity: VAN };                                           // 有自己手勢嘅場景
const ST = {}; const snd = (n, gap) => { if (now - (ST[n] || -9) > gap) { ST[n] = now; AU.play(n); } };
function stick(n, a, b, x, y) { GS.stickers.push({ n, x: a, y: b, s: .36, r: rnd(-.25, .25), t: now }); if (GS.stickers.length > 24) GS.stickers.shift(); useTool('sticker'); AU.play('pop'); burst(x, y, 7, 240); react(pickOne(['p04', 'p01', 'p06']), .8); }
// ---------- 衣帽間 ----------
const W = { tab: 'dress', spin: null, page: 0 }, THUMB = {};
function thumbs() {                                                    // 舊四套衫同人魚裝嘅細圖，用人偶即場影
  const keep = { ...GS }; for (const n of ['duck', 'rain', 'wings', 'captain']) { const c = mk(210, 312), g = c.getContext('2d'); GS.suit = n; GS.crown = GS.hold = GS.neck = GS.bow = null; st.t = 0; st.act = 'idle'; st.actT = 0; HOOK.base = T(105, -34); HOOK.shadow = 'rgba(0,0,0,0)'; HOOK.hideHat = false; HB.bare = false; HB.noCrown = false; st.suit = n; st.outfit = true; st.hood = true; st.face = 'p04'; lastPose = null; P0.from = null; const s = GS.stickers, l = GS.glitter; GS.stickers = []; GS.glitter = []; g.imageSmoothingQuality = 'high'; render(g, 0, 362); GS.stickers = s; GS.glitter = l; THUMB[n] = c; }
  Object.assign(GS, keep); const c = mk(300, 520), g = c.getContext('2d'); const t = A.mermaid_top, l = A.mermaid_tail, f = A.mermaid_fin; g.drawImage(f, 150 - f.width * .3, 385, f.width * .6, f.height * .6); g.drawImage(l, 150 - l.width * .3, 112, l.width * .6, l.height * .6); g.drawImage(t, 150 - t.width * .3, 0, t.width * .6, t.height * .6); THUMB.mermaid = c;
}
const TABS = [['dress', 'gown_rose'], ['crown', 'crown_rose'], ['shoes', 'shoe_rose_A'], ['jewel', 'wand_heart']];
const canShoes = () => KITS[GS.suit] && KITS[GS.suit].gown && !KITS[GS.suit].tail;
const wear = (k, f, big) => { GS.tried[k] = 1; W.spin = { t: now, f, big, done: false }; AU.play(big ? 'whoosh' : 'pop'); };
function sWardrobe() {
  STAGE.draw('wardrobe', 0, 0, VW, VH); let sx = 1;
  if (W.spin) { const u = (now - W.spin.t) / (W.spin.big ? .85 : .5); if (u >= .5 && !W.spin.done) { W.spin.done = true; W.spin.f(); if (W.spin.big) { AU.play('magic'); burst(960, 520, 26, 760); react(pickOne(['p04', 'p00', 'p06']), 1.4); setAct(pickOne(['dance', 'wave', 'jump'])); } else { burst(960, 420, 10, 420); react('p04', .8); } } if (u >= 1) W.spin = null; else sx = W.spin.big ? Math.cos(u * TAU * 1.5) : Math.cos(u * Math.PI * 2) * .5 + .5; }
  if (st.act !== 'idle' && now - (GS.actAt || 0) > 2.6) setAct('idle');
  puppet(960, 893, 880, { sx }); drawFX();
  const items = { dress: SUITS.map(n => [n, THUMB[n] || 'gown_' + n, GS.suit === n, () => wear('dress', () => { GS.suit = n; const m = MATCH[n]; if (m) { if (GS.autoC) GS.crown = m[0]; if (m[1] && GS.autoS) GS.shoes = m[1]; } else if (GS.autoC) GS.crown = n === 'duck' ? null : null; }, true)]),
    crown: Object.keys(CRN).map(n => [n, 'crown_' + n, GS.crown === n, () => wear('crown', () => { GS.autoC = false; GS.crown = GS.crown === n ? null : n; })]),
    shoes: ['rose', 'star', 'crystal'].map(n => [n, 'shoe_' + n + '_A', GS.shoes === n && canShoes(), () => canShoes() ? wear('shoes', () => { GS.autoS = false; GS.shoes = n; setAct('dance'); }) : (AU.play('giggle'), react('p01'), setAct('jump'))]),
    jewel: [...NECK.map(n => ['n' + n, 'necklace_' + n, GS.neck === n, () => wear('jewel', () => GS.neck = GS.neck === n ? null : n)]), ...HOLD.map(n => [n, n, GS.hold === n, () => wear('jewel', () => { GS.hold = GS.hold === n ? null : n; setAct('wave'); })])] }[W.tab];
  const gap = Math.min(190, 1770 / items.length), r = Math.min(82, gap * .45); items.forEach(([n, c, on, f], i) => bubble('i_' + W.tab + n, 960 + (i - (items.length - 1) / 2) * gap, 975, r, on, c, () => { if (!W.spin) f(); }));
  TABS.forEach(([k, n], i) => bubble('t_' + k, 700 + i * 172, 96, 66, W.tab === k, n, () => { W.tab = k; AU.play('pick'); }));
  HIT.unshift({ id: 'girl', x: 960, y: 480, r: 230, low: 1, f: () => { AU.play('giggle'); react(pickOne(['p01', 'p06', 'p00', 'p04'])); setAct(pickOne(['wave', 'jump', 'dance', 'shy'])); burst(960, 400, 8, 380, 'heart', { c: '#ff8fb4' }); } });
  const n = ['dress', 'crown', 'shoes', 'jewel'].filter(k => GS.tried[k]).length; hearts(n, 4);
  button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('vanity'); }); nextBtn('sticker_crown', 1780, 135, 104, () => { AU.play('magic'); go('ball'); }, n >= 2);
  if (!GS.tried.dress) hint(960 - gap * 4.5, 955, 2); else if (n < 3) hint(700 + 172 * (GS.tried.crown ? GS.tried.shoes || !canShoes() ? 3 : 2 : 1), 110, 5); else { hint(1760, 150, 3); if (now - idleAt > 3 && !PT.down && !TR && !W.said) { W.said = true; AU.say('next'); } }
}
// ---------- 公主駕到 ----------
const B = { t: 0, snap: null, stamped: false, fw: 0, pet: 0 };
// 一班鴨歡呼：聲＋「呱！」字＋跳高啲
function hooray(n, spread, g, big) { AU.ducks(n, spread, g, big); B.hop = now; for (let i = 0; i < Math.min(7, Math.ceil(n * .6)); i++) add({ t: now + rnd(spread), x: Math.random() < .5 ? rnd(90, 420) : rnd(1510, 1840), y: rnd(610, 830), k: 'gua', r: rnd(38, 60), rot: rnd(-.2, .2), vr: 0, vy: -95, life: 1.1, c: pickOne(['#ffcf33', '#ff8fb4', '#ffb03a']) }); }
function sBall() {
  STAGE.draw('ballroom', 0, 0, VW, VH); X.save(); X.globalCompositeOperation = 'soft-light'; const G = X.createRadialGradient(960, 560, 60, 960, 560, 780); G.addColorStop(0, 'rgba(255,250,215,.9)'); G.addColorStop(1, 'rgba(90,50,130,.5)'); X.fillStyle = G; X.fillRect(0, 0, VW, VH); X.restore();
  const u = now - B.t, k = ease(seg(u, .9, 4.3)), H = lerp(330, 1030, k), feet = lerp(650, 1012, k), walk = u < 4.3;
  if (walk) { if (st.act !== 'walk') setAct('walk'); } else if (st.act === 'walk') { setAct('wave'); AU.play('cheer'); burst(960, 420, 30, 900); hooray(7, .5, .8); AU.say('ball'); later(1.75, () => hooray(18, 1.4, 1, true)); later(5.6, () => { if (!B.snap && !B.want) AU.say('photo'); }); B.amb = now + 7.5; } else if (now - GS.actAt > 3.4) setAct(pickOne(['wave', 'dance', 'jump', 'wave', 'flap']));
  if (!B.snap && u > .5 && now > B.amb) { hooray(walk ? 5 : 3, .8, walk ? .75 : .5); B.amb = now + (walk ? .95 : rnd(2.6, 4)); }
  if (!B.snap) { if (now - B.pet > .11) { B.pet = now; add({ x: rnd(VW), y: -30, k: 'petal', vy: rnd(130, 240), r: rnd(9, 17), life: 6, c: pickOne(['#ffb3c9', '#ff8fae', '#ffd84a', '#fff', '#d9b8f2']) }); } if (!walk && now - B.fw > 1.3) { B.fw = now; burst(pickOne([rnd(120, 560), rnd(1360, 1800)]), rnd(170, 420), 18, 330, 'spark', { r: 16, g: 120, life: 1.1 }); } }
  puppet(960, feet, H); drawFX();
  if (!walk) for (const [x, p] of [[330, 0], [520, 1.3], [1330, 2.1]]) { const j = Math.abs(Math.sin(now * 5 + p)) * (34 + 46 * cl(1 - (now - (B.hop || -9)) / 1.6)); at('sticker_duck', x, 975 - j, 128, Math.sin(now * 5 + p) * .08); }
  if (B.want === 1) { const c = mk(900, 900); c.getContext('2d').drawImage(cv, 445, 50, 1030, 1030, 0, 0, 900, 900); B.want = c; }   // 喺字同按鈕未畫之前影，相先乾淨
  label('公主駕到！', 480, 205, 128, -.07, seg(u, 4.4, 4.75) * (B.snap ? 0 : 1));
  if (!B.snap) {
    if (!walk) { const j = 1 + .04 * Math.sin(now * 5); X.save(); X.globalAlpha = .55 + .25 * Math.sin(now * 5); const q = X.createRadialGradient(1650, 850, 20, 1650, 850, 230); q.addColorStop(0, '#fff6c0'); q.addColorStop(1, 'rgba(255,246,192,0)'); X.fillStyle = q; X.fillRect(1400, 600, 520, 480); X.restore(); at('duck_photo', 1650, 850, 380 * j);
      HIT.push({ id: 'girl', x: 960, y: 540, r: 270, f: () => { AU.play('giggle'); react(pickOne(['p00', 'p01', 'p06', 'p04', 'p03'])); setAct(pickOne(['wave', 'dance', 'jump', 'flap', 'shy'])); hooray(9, .6, .9); burst(960, 420, 14, 560, 'heart', { c: '#ff8fb4' }); } }); HIT.push({ id: 'cam', x: 1650, y: 850, r: 190, f: snap }); hint(1610, 830, 4); }
    button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('wardrobe'); });
  } else photo();
}
function snap() { if (!B.snap && !B.want) { AU.play('shutter'); AU.stopSay(); B.want = 1; later(.35, () => AU.ducks(11, .8, 1)); } }
function photo() {
  const u = now - B.ph; X.fillStyle = `rgba(90,40,80,${.45 * seg(u, .1, .5)})`; X.fillRect(0, 0, VW, VH);
  const f = A.photo_frame, h = 960, w = h * f.width / f.height, k = back(seg(u, .15, .75)), hole = B.hole; X.save(); X.translate(700, lerp(-700, 540, k)); X.rotate(-.05); const z = h / f.height; X.scale(z, z); X.translate(-f.width / 2, -f.height / 2); X.save(); X.beginPath(); X.rect(hole[0], hole[1], hole[2], hole[3]); X.clip(); X.drawImage(B.snap, hole[0], hole[1], hole[2], hole[3]); X.restore(); X.drawImage(f, 0, 0); X.restore();
  if (u > 1.5) { if (!B.stamped) { B.stamped = true; AU.play('stamp'); GS.award++; SV.set('princess', GS.award); burst(1400, 420, 26, 800); AU.ducks(8, .6, .8); later(.8, () => AU.say('award')); later(4.2, () => AU.ducks(16, 1.2, .9, true)); } const s = lerp(2.3, 1, ease(seg(u, 1.5, 1.72))); at('award', 1400, 410, 560 * s, .08 + Math.sin(now * 2) * .03); }
  drawFX();
  if (u > 2.3) { button('again', 1230, 900, 78, '#ff9fc0', () => { AU.play('magic'); fresh(); go('vanity'); }); if (!NET.on || NET.dl) button('save', 1420, 900, 78, '#8cc9ee', savePhoto); button('home', 1610, 900, 78, '#7ccf72', () => { AU.play('pop'); go('map'); }, true); }
  if (u < .3) { X.fillStyle = `rgba(255,255,255,${1 - u / .3})`; X.fillRect(0, 0, VW, VH); }
}
const NET = { on: !!(window.claude && window.claude.use), dl: null }; if (NET.on) window.claude.use('downloads').then(d => { NET.dl = d; }).catch(() => {});   // 線上版：存相要用平台嘅功能
function savePhoto() {                                                  // 相只會存入部機，唔會上載
  const f = A.photo_frame, z = 3, c = mk(f.width * z, f.height * z), g = c.getContext('2d'), h = B.hole; g.scale(z, z); g.drawImage(B.snap, h[0], h[1], h[2], h[3]); g.drawImage(f, 0, 0); AU.play('pop');
  if (NET.on) { if (NET.dl) c.toBlob(b => NET.dl.save({ filename: '啊呱呱公主.png', data: b }).catch(() => {}), 'image/png'); return; }
  try { const a = document.createElement('a'); a.download = '啊呱呱公主.png'; a.href = c.toDataURL('image/png'); a.click(); } catch (e) { console.warn('直接開檔案時瀏覽器唔准存相，用單檔版或伺服器開就得'); }
}
function fresh() { GS.stickers = []; GS.glitter = []; PG.clearRect(0, 0, 540, 670); GS.used = {}; GS.tried = {}; GS.bow = GS.hold = GS.neck = GS.crown = null; GS.suit = 'duck'; GS.autoC = GS.autoS = true; V.tool = null; V.n = V.kn = 0; wearLook(); }
function findHole() { const f = A.photo_frame, c = mk(f.width, f.height), g = c.getContext('2d'); g.drawImage(f, 0, 0); let d; try { d = g.getImageData(0, 0, f.width, f.height).data; } catch (e) { return [f.width * .17, f.height * .12, f.width * .66, f.height * .66]; } const op = (x, y) => d[(y * f.width + x) * 4 + 3] > 128, cx = f.width / 2 | 0, cy = f.height * .45 | 0; let l = cx, r = cx, t = cy, b = cy; while (l > 0 && !op(l, cy)) l--; while (r < f.width - 1 && !op(r, cy)) r++; while (t > 0 && !op(cx, t)) t--; while (b < f.height - 1 && !op(cx, b)) b++; const m = 12, s = Math.max(r - l, b - t) + m * 2; return [(l + r) / 2 - s / 2, (t + b) / 2 - s / 2, s, s]; }
// ---------- 場景切換、輸入、主迴圈 ----------
const SCN = { map: sMap, vanity: sVanity, wardrobe: sWardrobe, ball: sBall };
function enter(n) { const from = GS.scene; GS.scene = n; if (n === 'map' && M3.focus) M3.focus = null; FX = []; LATER = []; AU.stopSay(); V.did = !!V.tool; V.show = false; idleAt = now; setAct('idle'); GS.pose = null; W.spin = null; B.snap = B.want = null; B.stamped = false; AU.mode(n === 'ball' || n === 'door' ? 'grand' : 'soft'); if (n === 'ball') { B.t = now; B.amb = 0; setAct('walk'); } if (n === 'wardrobe') { W.tab = 'dress'; W.said = false; if (!GS.tried.dress) later(.8, () => AU.say('dress')); } if (n === 'vanity' && from !== 'wardrobe') { V.tool = null; V.said = false; later(.8, () => AU.say('hello')); } HOSPITAL.enter(n, from); SANDPIT.enter(n, from); SLIDE.enter(n); SALON.enter(n); SWING.enter(n); POND.enter(n); CLIMB.enter(n); }
const PT = { x: 0, y: 0, down: false, id: null }; let FIT = { s: 1, x: 0, y: 0, rot: false };
function fitView() { const w = innerWidth, h = innerHeight, rot = h > w * 1.1, a = rot ? h : w, b = rot ? w : h, s = Math.min(a / VW, b / VH); FIT = { s, rot, x: (w - (rot ? VH : VW) * s) / 2, y: (h - (rot ? VW : VH) * s) / 2, w, h }; cv.style.transform = rot ? `translate(${FIT.x + VH * s}px,${FIT.y}px) rotate(90deg) scale(${s})` : `translate(${FIT.x}px,${FIT.y}px) scale(${s})`; }
addEventListener('resize', fitView); fitView();
const toV = e => FIT.rot ? [(e.clientY - FIT.y) / FIT.s, VH - (e.clientX - FIT.x) / FIT.s] : [(e.clientX - FIT.x) / FIT.s, (e.clientY - FIT.y) / FIT.s];
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); AU.start(); if (PT.down || GS.scene === 'load') return; const [x, y] = toV(e); PT.x = x; PT.y = y; PT.down = true; PT.id = e.pointerId; idleAt = now; try { cv.setPointerCapture(e.pointerId); } catch (_) {} if (TR) return;
  const h = HIT.filter(q => Math.hypot(x - q.x, y - q.y) < q.r).sort((a, b) => (a.low || 0) - (b.low || 0) || Math.hypot(x - a.x, y - a.y) / a.r - Math.hypot(x - b.x, y - b.y) / b.r)[0];
  if (INP[GS.scene] && INP[GS.scene].down(x, y)) return; if (h && h.f) { press = { id: h.id, t: now }; h.f(); } else for (let i = 0; i < 3; i++) add({ x, y, k: 'spark', vx: rnd(-120, 120), vy: rnd(-160, 20), r: 13, life: .5 });
});
cv.addEventListener('pointermove', e => { if (e.pointerId !== PT.id || !PT.down) return; const L = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; for (const q of L.length ? L : [e]) { const [x, y] = toV(q); PT.x = x; PT.y = y; if (INP[GS.scene] && !TR) INP[GS.scene].move(x, y); } idleAt = now; });
const up = e => { if (e.pointerId !== PT.id) return; if (INP[GS.scene]) INP[GS.scene].up(PT.x, PT.y, e.type === 'pointercancel'); PT.down = false; PT.id = null; idleAt = now; };
cv.addEventListener('pointerup', up); for (const e of ['pointerup', 'touchend', 'click']) addEventListener(e, () => AU.start());   // iPad、手機要手指放開嗰下先准出聲
 cv.addEventListener('pointercancel', up); addEventListener('contextmenu', e => e.preventDefault());
let lastF = 0;
function frame(ms) {
  const dt = Math.min(.05, (ms - lastF) / 1000 || 0); lastF = ms; now += dt; st.t += dt; st.actT += dt; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = 'high';
  if (GS.scene === 'load') {
    X.fillStyle = '#fbdce8'; X.fillRect(0, 0, VW, VH); const k = ready / ASSETS.length; X.fillStyle = '#fff'; X.beginPath(); X.roundRect(560, 520, 800, 46, 23); X.fill(); X.fillStyle = '#ff8fb4'; X.beginPath(); X.roundRect(566, 526, Math.max(34, 788 * k), 34, 17); X.fill();
    if (A.sticker_duck.complete && A.sticker_duck.naturalWidth) at('sticker_duck', 580 + 760 * k, 450 - Math.abs(Math.sin(now * 6)) * 30, 150);
    if (ready >= ASSETS.length) { for (const n in KITS) if (KITS[n].gown && !KITS[n].tail) KITS[n].tee.pivot[0] = A['gown_' + n].width / 2; KITS.mermaid.tee.pivot[0] = A.mermaid_top.width / 2; B.hole = findHole(); thumbs(); M3.start(); enter('map'); }
  } else {
    HIT = []; SCN[GS.scene](); if (GS.scene !== 'map') M3.hide(); STAGE.side(); STAGE.frame(); if (B.want && B.want !== 1 && !B.snap) { B.snap = B.want; B.want = null; B.ph = now; FX = []; } curtains();
  }
  if (LATER.length) { const q = LATER.filter(l => now >= l.t); LATER = LATER.filter(l => now < l.t); q.forEach(l => l.f()); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
