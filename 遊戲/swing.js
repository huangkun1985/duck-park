// 鞦韆：揀座椅 pick → 自己識盪 swing（伸腳踢嘢）→ 用腳 give me five → 腳印畫 paint → 大家一齊盪 all → end
// 鏡頭喺正面：橫樑 z=0，盪向鏡頭 z 變大，大細一律等比 s=D/(D-z)。次序：鏈 → 座椅 → 人 → 腳 → 座椅前欄
const SWING = (() => {
  const G = { award: 0, s: null }; try { G.award = +localStorage.getItem('duckpark_swing') || 0; } catch (e) {}
  const HY = 480, CD = 800, BAR = 158, ROPE = 478, GR = 905, H0 = 620, rad = Math.PI / 180, INK = '#5c3b28';
  const SEATS = ['duck', 'berry', 'star'], SX = [730, 1070, 1410], PAINT = [['red', '#f0504a'], ['yellow', '#ffc928'], ['blue', '#4a9cf0'], ['pink', '#ff7db0'], ['green', '#5fc45a'], ['purple', '#a066dc']];
  const OBJ = [['sun', 12, 1, 210], ['ball', 16, -1, 190], ['tamb', 20, 1, 210], ['balloon', 24, -1, 250], ['cloud', 28, 1, 170], ['star', 32, -1, 190]];      // 名、要盪幾高、邊隻腳、高度
  const ROUND = [['me', [1]], ['me', [-1]], ['me', [-1, 1]], [0, [1]], [1, [-1]], [2, [-1, 1]]];                      // give me five：邊個坐、用邊隻腳
  let D = null; const say = n => AU.say('w_' + n);
  const phase = p => { D.ph = p; D.t = now; D.did = false; D.voT = now; };
  function fresh() { D = G.s = { ph: 'pick', t: now, voT: now, seat: 'duck', a: 0, A: 6, f: 0, e: 0, hit: 0, fly: [], pop: [], who: 'me', x0: 960, kicks: [], prints: 0, col: 3, side: 1, faces: {}, last: now }; later(.7, () => D.ph === 'pick' && say('sit')); }

  // ---------- 畫嘢 ----------
  const pic = (n, x, y, s, r = 0, ax = .5, ay = .5) => { const i = A['w_' + n]; X.save(); X.translate(x, y); X.rotate(r); X.scale(s, s); X.drawImage(i, -i.width * ax, -i.height * ay); X.restore(); };
  const bg = () => X.drawImage(A.bg_swing, 0, 0, VW, VH), shade = (x, y, w, al = .2) => { X.fillStyle = `rgba(60,80,110,${al})`; X.beginPath(); X.ellipse(x, y, w, w * .17, 0, 0, TAU); X.fill(); };
  function geom(x0, deg, H1 = H0, up = 0) { const z = ROPE * Math.sin(deg * rad), s = CD / (CD - z), x = 960 + (x0 - 960) * s, y = HY + (BAR + ROPE * Math.cos(deg * rad) - HY) * s - up, H = H1 * s, k = H / 1190; return { x, y, s, H, k, top: y - 123 * k, gy: HY + (GR - HY) * s, half: 157 * H1 / 1190 }; }
  const LK = {};                                                         // 一節鏈（平、企）預先畫好，唔使每格描
  function link(i) { if (!LK[i]) { const c = mk(66, 40), g = c.getContext('2d'); g.translate(8, 20); g.lineCap = 'round'; for (const [q, w] of [['#5c4a40', 12.4], ['#b9bcc4', 6.8]]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); if (i) { g.moveTo(0, 0); g.lineTo(50, 0); } else g.ellipse(25, 0, 25, 12.4, 0, 0, TAU); g.stroke(); } LK[i] = c; } return LK[i]; }
  function chain(x0, y0, x1, y1, w0, w1) { const L = Math.hypot(x1 - x0, y1 - y0), an = Math.atan2(y1 - y0, x1 - x0); let d = 0, i = 0; X.save(); X.translate(x0, y0); X.rotate(an); while (d < L) { const w = lerp(w0, w1, d / L) / 20; X.drawImage(link(i % 2), d - 8 * w, -20 * w, 66 * w, 40 * w); d += 41 * w; i++; } X.restore(); }
  // 人偶坐鞦韆：企嗰陣嘅腳、鞋、水靴、泳圈、魚尾唔畫，改由座椅腳窿伸出嚟
  let sit = false; const hk = HOOK.draw; HOOK.draw = (g, n, m, r) => sit && /^(p13|p14|p15|p17|p18|p19|p28|p29|p31|p32|cp_#shoe|cp_#low|wg_shoe|cp_shoe|rc_boot|rc_ring|torso_shorts)/.test(n) ? true : hk(g, n, m, r);
  function grip(k, to) {                                                 // 同 reach 一樣去到嗰點，但手踭喺下面（沿膊頭至手腕條線反轉）
    const [a, e] = reach(k, to), q = k === 'R' ? P.upR : P.upL, f = k === 'R' ? P.foR : P.foL, v = p => [p.low[0] - p.pivot[0], p.low[1] - p.pivot[1]], A1 = v(q), B1 = v(f), rot = ([x, y], d) => { d *= rad; return [x * Math.cos(d) - y * Math.sin(d), x * Math.sin(d) + y * Math.cos(d)]; }, p = rot(A1, a), r = rot(B1, a + e);
    const t = Math.atan2(p[1] + r[1], p[0] + r[0]), w = x => ((x + 540) % 360 + 360) % 360 - 180, a2 = w((2 * t - Math.atan2(p[1], p[0]) - Math.atan2(A1[1], A1[0])) / rad); return [a2, w((2 * t - Math.atan2(r[1], r[0]) - Math.atan2(B1[1], B1[0])) / rad - a2)];
  }
  function girlIn(x0, g, o) {
    const Z = g.H * .88 / 2286, hipY = g.y + 14 * g.k + 424 * Z, feet = hipY + 379 * Z, hy = hipY + ((330 - 218) * .78 - 792) * Z, u = cl((hy - BAR) / (g.top + 40 * g.k - BAR)), cx = d => lerp(x0 + d * g.half, g.x + d * 157 * g.k, u), bx = p => 270 + (p - g.x) / (.78 * Z);
    sit = true; const hh = HOOK.hand, kh = GS.hold; HOOK.hand = () => 'fist'; GS.hold = null; st.suit = GS.suit; const hr = -(o.v || 0) * 9, ps = { bodyY: 0, body: 0, headR: Math.sin(now * 1.7) * 1.5, hairR: hr, hairL: -hr, flap: 12 + (o.v || 0) * 8, skirt: 0 };
    [ps.shR, ps.elR] = grip('R', [bx(cx(-1)) + 84, 330]); [ps.shL, ps.elL] = grip('L', [bx(cx(1)) - 84, 330]); GS.pose = ps; lastPose = null; P0.from = null; P0.act = st.act;
    puppet(g.x, feet, g.H, { shadow: 'rgba(0,0,0,0)', idleFace: o.face || 'p04' }); GS.pose = null; HOOK.hand = hh; GS.hold = kh; sit = false; lastPose = null;
  }
  const duckIn = (i, g, f) => { const im = A['b_d' + (i + 1) + '_' + f], s = .62 * g.k; X.drawImage(im, g.x - im.width * s / 2, g.y + 34 * g.k - 640 * s, im.width * s, im.height * s); };
  // 鴨腳掌：三隻圓腳趾，向上
  function webPath(g) { g.beginPath(); g.moveTo(-.15, .4); g.bezierCurveTo(-.2, .2, -.36, .02, -.45, -.22); g.bezierCurveTo(-.5, -.38, -.34, -.44, -.25, -.33); g.quadraticCurveTo(-.17, -.25, -.12, -.36); g.bezierCurveTo(-.09, -.54, .09, -.54, .12, -.36); g.quadraticCurveTo(.17, -.25, .25, -.33); g.bezierCurveTo(.34, -.44, .5, -.38, .45, -.22); g.bezierCurveTo(.36, .02, .2, .2, .15, .4); g.bezierCurveTo(.1, .52, -.1, .52, -.15, .4); g.closePath(); }
  function web(g, x, y, h, r, c) {                                       // c＝淨係印顏色
    g.save(); g.translate(x, y); g.rotate(r); g.scale(h, h); webPath(g); if (c) g.fillStyle = c; else { const q = g.createLinearGradient(-.3, -.4, .3, .5); q.addColorStop(0, '#ffab58'); q.addColorStop(1, '#ee7f2e'); g.fillStyle = q; } g.fill(); g.lineCap = g.lineJoin = 'round';
    if (!c) { g.strokeStyle = '#7a3f1c'; g.lineWidth = .028; g.stroke(); } g.strokeStyle = c ? 'rgba(255,255,255,.75)' : 'rgba(150,72,24,.6)'; g.lineWidth = .02; for (const [a, b] of [[-.33, -.26], [0, -.36], [.33, -.26]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a * .5, .05, a * .16, .3); g.stroke(); }
    if (!c) { g.fillStyle = 'rgba(255,214,150,.75)'; for (const [a, b, q] of [[-.33, -.24, .06], [0, -.36, .065], [.33, -.24, .06], [0, .28, .09]]) { g.beginPath(); g.arc(a, b, q, 0, TAU); g.fill(); } } g.restore();
  }
  function hang(who, d, x, y, g, r) {
    const s = .74 * g.H * .88 / 2286 / .4; if (who === 'me') { const i = A[d < 0 ? 'p28' : 'p32']; X.save(); X.translate(x, y); X.rotate(r); X.scale(s, s); X.drawImage(i, d < 0 ? -62 : -(i.width - 62), -26); X.restore(); return; }
    stick(x, y - 20 * g.k, x + r * 60 * g.k, y + 62 * g.k, 17 * g.k, 17 * g.k, '#f59a48', '#7a3f1c'); web(X, x + r * 80 * g.k, y + 92 * g.k, 92 * g.k, Math.PI + d * -.1);
  }
  function stick(x, y, fx, fy, w0, w1, c, ink, cap) {                      // cap＝腳根喺腳窿入面：圓頭、冇邊、向窿漸暗
    const dx = fx - x, dy = fy - y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, t = Math.atan2(ny, nx), side = () => { X.moveTo(x + nx * w0, y + ny * w0); X.lineTo(fx + nx * w1, fy + ny * w1); }, sid2 = () => X.lineTo(x - nx * w0, y - ny * w0);
    X.beginPath(); side(); X.lineTo(fx - nx * w1, fy - ny * w1); sid2(); if (cap) X.arc(x, y, w0, t + Math.PI, t, true); X.closePath(); X.fillStyle = c; X.fill();
    let q = X.createLinearGradient(fx + nx * w1, fy + ny * w1, fx - nx * w1, fy - ny * w1); q.addColorStop(0, 'rgba(120,80,70,.22)'); q.addColorStop(.3, 'rgba(120,80,70,0)'); q.addColorStop(.7, 'rgba(120,80,70,0)'); q.addColorStop(1, 'rgba(120,80,70,.26)'); X.fillStyle = q; X.fill();
    if (cap) { q = X.createLinearGradient(x - dx / L * w0, y - dy / L * w0, x + dx / L * w0 * 2.6, y + dy / L * w0 * 2.6); q.addColorStop(0, 'rgba(90,45,40,.42)'); q.addColorStop(1, 'rgba(90,45,40,0)'); X.fillStyle = q; X.fill(); }
    X.lineJoin = 'round'; X.strokeStyle = ink; X.lineWidth = Math.max(2, w0 * .15); X.beginPath(); side(); X.moveTo(fx - nx * w1, fy - ny * w1); sid2(); X.stroke();
  }
  function kick(who, d, x, y, fx, fy, g, q, r, cap) {                          // 腳伸向鏡頭，腳板底向住螢幕
    if (who === 'me') { const w = g.H * .036; stick(x, y, fx, fy, w, w * lerp(1, q, .8), '#f6f3ee', INK, cap); pic(d < 0 ? 'soleL' : 'soleR', fx, fy, g.H * .155 * q / 288, r); } else { stick(x, y, fx, fy, 17 * g.k, 17 * g.k * lerp(1, q, .8), '#f59a48', '#7a3f1c', cap); web(X, fx, fy, g.H * .15 * q, r); }
  }
  const hole = (g, d) => [g.x + d * 96 * g.k, g.top + 205 * g.k];
  // o：who、e 伸腳 0–1、tg {-1|1:[x,y,力度,大細]} 腳要去嘅螢幕位、v 速度
  function draw(x0, deg, o = {}) {
    const g = geom(x0, deg, o.H, o.up); shade(g.x, Math.min(g.gy, 1062), 105 * g.s * (o.H || H0) / H0); for (const d of [-1, 1]) chain(x0 + d * g.half, BAR, g.x + d * 157 * g.k, g.top + 40 * g.k, 8 * (o.H || H0) / H0, 8 * g.s * (o.H || H0) / H0);
    const L = g.x - 177 * g.k, seat = 'w_seat_' + (o.seat || D.seat); X.drawImage(A[seat], L, g.top, 354 * g.k, 367 * g.k); if (o.who === undefined || o.who === null) return g;
    X.save(); X.beginPath(); X.rect(-600, -900, 3200, 900 + g.top + 104 * g.k); X.rect(g.x - 158 * g.k, g.top + 100 * g.k, 316 * g.k, 105 * g.k); X.clip(); o.who === 'me' ? girlIn(x0, g, o) : duckIn(o.who, g, o.df || 1); X.restore();
    const e = o.e || 0, L2 = []; for (const d of [-1, 1]) { const [hx, hy] = hole(g, d), t = o.tg && o.tg[d], w = t ? t[2] : 0; if (e < .22 && !w) { hang(o.who, d, hx, g.top + 225 * g.k, g, -(o.v || 0) * .1); continue; } const z = cl((e - .22) / .78); let fx = lerp(hx + d * 4 * g.k, g.x + d * 122 * g.k, z), fy = lerp(g.top + 316 * g.k, g.top + 335 * g.k, z), q = lerp(.62, 1, z), r = d * .1; if (w) { fx = lerp(fx, t[0], w); fy = lerp(fy, t[1], w); q = lerp(q, t[3], w); r = lerp(r, t[4] || 0, w); } L2.push([d, hx, hy, fx, fy, q, r, w]); }
    const over = l => l[7] > .12 && l[4] < g.top + 330 * g.k;      // 隻腳抬高就喺前欄前面（腳窿位圓頭），垂低就由前欄後面伸出嚟
    L2.filter(l => !over(l)).forEach(l => kick(o.who, l[0], l[1], l[2], l[3], l[4], g, l[5], l[6])); X.drawImage(A[seat + '_f'], L, g.top, 354 * g.k, 367 * g.k); L2.filter(over).forEach(l => kick(o.who, l[0], g.x + l[0] * 92 * g.k, g.top + 262 * g.k, l[3], l[4], g, l[5], l[6], 1));
    if (L2.some(over)) X.drawImage(A[seat + '_f'], 122, 238, 110, 129, L + 122 * g.k, g.top + 238 * g.k, 110 * g.k, 129 * g.k);      // 中間條帶喺腳根前面
    return g;
  }
  const tint = {}; function print(g, who, d, x, y, h, r, c) { if (who !== 'me') return web(g, x, y, h, r, c); const id = d + c; if (!tint[id]) { const i = A[d < 0 ? 'w_printL' : 'w_printR'], q = mk(i.width, i.height), k = q.getContext('2d'); k.drawImage(i, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = c; k.fillRect(0, 0, i.width, i.height); tint[id] = q; } const i = tint[id], s = h / i.height; g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.drawImage(i, -i.width / 2, -i.height / 2); g.restore(); }
  const PALM = {}; function palm(x, y, h, on, flip) { if (!PALM.c) { const i = A.w_palm, q = PALM.c = mk(i.width + 60, i.height + 60), g = q.getContext('2d'), m = mk(i.width, i.height), n = m.getContext('2d'); n.drawImage(i, 0, 0, i.width, i.height * .86, 0, 0, i.width, i.height * .86); n.globalCompositeOperation = 'source-in'; n.fillStyle = '#fff'; n.fillRect(0, 0, 999, 999); g.shadowColor = '#ff4f8a'; g.shadowBlur = 24; for (let j = 0; j < 3; j++) g.drawImage(m, 30, 30); } const s = h / PALM.c.height; X.save(); X.translate(x, y); X.scale(flip * s, s); X.globalAlpha = on ? 1 : .72 + .2 * Math.sin(now * 5); X.drawImage(PALM.c, -PALM.c.width / 2, -PALM.c.height / 2); X.restore(); X.globalAlpha = 1; }
  function ring(x, y, r, k = .8) { X.save(); X.setLineDash([22, 22]); X.lineDashOffset = -now * 40; for (const [w, c] of [[15, '#fff'], [8, '#ff6f9c']]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.ellipse(x, y, r, r * k, 0, 0, TAU); X.stroke(); } X.restore(); }
  const ptr = (x, y, tap = 0) => { const k = 1 - .1 * tap; at('pointer', x + 74 * k, y + 92 * k + (1 - tap) * 26, 210 * k); };
  const stand = (i, x, y, h) => { const im = A['b_d' + (i + 1) + '_1'], s = h / 700; shade(x, y - 4, h * .32); X.drawImage(im, x - im.width * s / 2, y - 752 * s, im.width * s, im.height * s); };
  const girl = (x, y, H, acts) => { if (now - (GS.actAt || 0) > 3) setAct(pickOne(acts)); GS.pose = null; shade(x, y - 8, H * .16); puppet(x, y, H, { shadow: 'rgba(0,0,0,0)' }); };
  const pal = (i, x, y, h) => { const w = now - (D.wob ? D.wob[i] || -9 : -9), j = w < .5 ? Math.sin(w / .5 * Math.PI) * 60 : 0; if (D.who !== i && !(D.join && (D.join.from === i || D.join.to === i))) { stand(i, x, y - j, h); HIT.push({ id: 'p_' + i, x, y: y - h * .5, r: h * .42, low: 1, f: () => { (D.wob = D.wob || {})[i] = now; AU.ducks(2, .3, .9); burst(x, y - h, 6, 260, 'heart', { c: '#ff8fb4' }); } }); } };
  const PALS = [[300, 985], [1510, 985], [1660, 1010]];

  // ---------- 盪：角度＝A·sin(f) ----------
  function step(dt, sp = 1) { if (now < (D.fz || 0)) return; const o = D.f; D.f += 2.42 * sp * dt; if (Math.floor(o / TAU) !== Math.floor(D.f / TAU) && D.A > 17) snd('whoosh', 1); D.a = D.A * Math.sin(D.f); D.v = Math.cos(D.f); }
  const fwd = () => Math.cos(D.f) > -.05;
  function toFive() { phase('five'); D.r = 0; D.kicks = []; setRound(); later(.5, () => D.ph === 'five' && say('five')); }
  function setRound() { const [who, f] = ROUND[D.r]; D.tg = f.map((d, i) => ({ d, x: 960 + d * (f.length > 1 ? 300 : 275 + (D.r % 3) * 20), y: [640, 560, 610, 650, 570, 600][D.r], on: 0, done: 0 })); D.rt = now; if (who !== D.who) { D.join = { from: D.who, to: who, t: now }; D.who = null; } }
  function swap() {                                                      // 落嚟一個、上去一個
    const J = D.join; if (!J) return; const u = (now - J.t) / 1.5; if (u > .55 && !J.q) { J.q = 1; AU.play('whoosh'); } const g = geom(D.x0, D.a);
    for (const [w, k, p] of [[J.from, 1 - cl(u / .5), 0], [J.to, cl((u - .5) / .5), 1]]) { if (w === null || w === undefined || (p ? k <= 0 : k <= 0)) continue; const z = ease(k), P = w === 'me' ? [520, 1022] : PALS[w], x = lerp(P[0], g.x, z), y = lerp(P[1], g.y + 150, z) - Math.sin(k * Math.PI) * 190; if (w === 'me') { GS.pose = null; puppet(x, y + 90 * z, 560, { shadow: 'rgba(0,0,0,0)' }); } else { const im = A['b_d' + (w + 1) + '_1'], s = lerp(250 / 700, .62 * g.k, z); X.drawImage(im, x - im.width * s / 2, y - 752 * s, im.width * s, im.height * s); } }
    if (u >= 1) { D.who = J.to; D.join = null; AU.play('pop'); if (D.who !== 'me') AU.ducks(2, .3, 1); D.A = 8; D.f = 0; if (D.nx) { const f = D.nx; D.nx = null; f(); } }
  }

  // ---------- 每格 ----------
  function sSwing() {
    const dt = Math.min(.05, now - D.last); D.last = now; const p = D.ph; bg(); const idle = now - idleAt;
    if (p === 'pick') pick(dt); else if (p === 'swing') swing(dt, idle); else if (p === 'five') five(dt, idle); else if (p === 'paint') paintS(dt, idle); else all(dt, p);
    D.fly = D.fly.filter(q => now - q.t < 1.1); for (const q of D.fly) { const u = now - q.t, s = q.h * (1 + u * .9) / A['w_' + q.n].height; X.globalAlpha = cl((1.1 - u) * 3); pic(q.n, q.x + q.vx * u, q.y - 760 * u + 900 * u * u, s, q.d * u * 5); X.globalAlpha = 1; }
    drawFX(); D.pop = D.pop.filter(q => now - q.t < 1); for (const q of D.pop) { X.globalAlpha = cl((1 - (now - q.t)) * 4); label('啪！', q.x, q.y, 150, .1 * q.d, (now - q.t) * 5, '#ff8fb4'); X.globalAlpha = 1; }
    if (p !== 'end') button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('map'); });
  }
  function pick(dt) {
    const c = D.pk, u = c ? now - c.t : 0; if (!c) {
      SEATS.forEach((n, i) => { draw(SX[i], Math.sin(now * 1.6 + i * 1.3) * 4, { seat: n, H: 760 }); HIT.push({ id: 'k_' + n, x: SX[i], y: 670, r: 165, f: () => { if (D.pk) return; D.pk = { t: now, i }; D.seat = n; D.did = true; AU.play('magic'); burst(SX[i], 640, 16, 460); setAct('jump'); } }); });
      [760, 1130, 1500].forEach((x, i) => stand(i, x, 1036, 230)); girl(440, 1030, 780, ['wave', 'idle', 'jump']); if (!PT.down && !TR && now - D.t > 1 && (idle0() || !D.sh)) { const q = (now - D.t - 1) / 1.2, i = Math.floor(q) % 3, k = q % 1; ring(SX[i], 690, 165); ptr(SX[i], 700, cl(1 - Math.abs(k - .5) * 5)); } return;
    }
    SEATS.forEach((n, i) => { if (i !== c.i) { X.globalAlpha = cl(1 - u * 3); if (u < .34) draw(SX[i], 0, { seat: n, H: 760 }); X.globalAlpha = 1; } }); const m = ease(cl(u / .7)), x = lerp(SX[c.i], 960, m); PALS.forEach(([a, b], i) => stand(i, lerp([760, 1130, 1500][i], a, m), lerp(1036, b, m), lerp(230, 250, m)));
    D.x0 = 960; if (u < 1.35) { draw(x, 0, { H: lerp(760, H0, m) }); const k = cl((u - .55) / .8), g = geom(960, 0), z = ease(k); puppet(lerp(440, g.x, z), lerp(1030, g.y + 235, z) - Math.sin(k * Math.PI) * 210, lerp(780, H0, z), { shadow: 'rgba(0,0,0,0)' }); } else { AU.play('pop'); burst(960, 620, 12, 380, 'heart', { c: '#ff8fb4' }); setAct('idle'); D.who = 'me'; D.f = 0; D.A = 7; D.pk = null; phase('swing'); later(.35, () => D.ph === 'swing' && say('kick')); draw(960, 0, { who: 'me' }); }
  }
  const idle0 = () => now - idleAt > 1;
  function objAt(o) { const g = geom(960, o[1]); return [g.x + o[2] * 178 * g.k, g.top + 322 * g.k, g.k / .62, g]; }
  function swing(dt, idle) {
    const o = OBJ[D.hit], lim = o ? o[1] + 3 : 34, press1 = D.hold || now < (D.tapT || 0); if (D.hold) { D.A = Math.min(lim, D.A + dt * (fwd() ? 7 : 2.5)); } else if (!press1) D.A = Math.max(7, D.A - dt * .7);
    const wait = now - D.t > .4 && !press1 && !TR && (!D.did || idle > 5) && o, dm = wait && fwd(); D.e = lerp(D.e, press1 || dm ? 1 : 0, 1 - Math.exp(-dt * 11)); step(dt);
    PALS.forEach(([x, y], i) => pal(i, x, y, 250)); const tg = {}; let q; if (o) { q = objAt(o); const w = (now - (D.ht || 0) > 1.4 ? 1 : 0) * ease(cl((D.a - (o[1] - 13)) / 11)) * cl((D.e - .3) * 2) * (press1 ? 1 : 0); if (w > .01) tg[o[2]] = [q[0], q[1], w, 1.12, o[2] * .16]; }
    const face = D.A > 26 && fwd() ? 'p00' : 'p04', g = draw(960, D.a, { who: 'me', e: D.e, tg, v: D.v * D.A / 34, face });
    if (o) {
      const bob = Math.sin(now * 2.6) * 7, h = o[3] * q[2] * (1 + .03 * Math.sin(now * 5)) * back(cl((now - (D.ot || D.t)) / .4)), I = A['w_' + o[0]]; if (h > 1) pic(o[0], q[0] + o[2] * 34, q[1] + bob, h / I.height, Math.sin(now * 1.9) * .07);
      if (D.a >= o[1] - 1.5 && D.e > .6 && press1 && now - (D.ht || 0) > 2) hitObj(o, q);
    } else if (now - D.ht > 1.7) return toFive();
    if (wait) { const [hx] = hole(g, -o[2]), fy = g.top + 300 * g.k; ring(g.x, fy, 190 * g.k + 60, .74); ptr(hx + 20 * g.k, fy, dm ? 1 : 0); } hearts(D.hit, 6);
    if (idle > 9 && now - D.voT > 9) { D.voT = now; say('kick'); }
  }
  function hitObj(o, q) {
    const [n, , d, h] = o, x = q[0] + d * 34, y = q[1]; D.hit++; D.ht = now; D.ot = now + .7; D.fz = now + .1; react(pickOne(['p00', 'p04', 'p06']), 1.1); D.voT = now;
    if (n === 'balloon') { AU.fx('w_bang', .8); burst(x, y, 20, 620, 'petal', { c: '#ff7fa8', r: 16 }); } else if (n === 'cloud') { AU.play('magic'); D.fly.push({ n, x, y, d, vx: d * 160, h: h * q[2], t: now }); for (let i = 0; i < 26; i++) add({ t: now + rnd(1.3), x: rnd(300, 1620), y: rnd(60, 260), k: pickOne(['star', 'drop']), vy: rnd(200, 380), g: 200, r: rnd(11, 20), life: 1.6 }); }
    else { n === 'tamb' ? AU.fx('w_tamb', .9) : n === 'star' ? AU.play('ding') : AU.play('pump'); D.fly.push({ n, x, y, d, vx: d * 420, h: h * q[2], t: now }); if (n === 'sun') burst(x, y, 18, 520, 'petal', { c: '#ffc928', r: 15 }); }
    burst(x, y, 12, 480); const k = D.hit; if (k === 1) later(.2, () => D.ph === 'swing' && say('hit')); if (k === 3) { say('high'); AU.ducks(4, .5, .8); } if (k === 5) later(.5, () => D.ph === 'swing' && say('slow')); if (k === 6) { AU.play('cheer'); AU.ducks(10, .8, .9, true); burst(960, 330, 26, 760); }
  }
  function five(dt, idle) {
    const [, fs] = ROUND[D.r], T = D.tg, ready_ = T.every(t => t.on), J = D.join; D.A = lerp(D.A, J ? 0 : 31, 1 - Math.exp(-dt * (J ? 5 : 1.6))); D.e = lerp(D.e, !J && D.a > 5 ? .8 : 0, 1 - Math.exp(-dt * 9)); step(dt, ready_ && !D.slap ? 1.7 : 1.05);
    PALS.forEach(([x, y], i) => pal(i, x, y, 250)); if (J && D.join.from !== 'me' && J.to !== 'me') girl(520, 1022, 560, ['wave', 'jump', 'dance']); else if (D.who !== 'me' && D.who !== null) girl(520, 1022, 560, ['wave', 'jump', 'dance']);
    const live = now - D.rt > .5 && !J && D.who !== null; if (live) for (const t of T) if (!t.done) { if (!t.on) ring(t.x, t.y, 178, 1); palm(t.x, t.y, 300 * (1 + (t.on ? .05 : .03) * Math.sin(now * 6)) * back(cl((now - D.rt - .5) / .4)), t.on, t.d); }
    const tg = {}; if (ready_ && !D.slap && fwd() && D.A > 24) for (const t of T) { const w = ease(cl((D.a / D.A - .45) / .5)); if (w > .01) tg[t.d] = [t.x, t.y, w, 1.95, t.d * .14]; } else if (D.slap) { const w = 1 - ease(cl((now - D.slap - .42) / .45)); if (w > .01) for (const t of T) tg[t.d] = [t.x, t.y, w, 1.95, t.d * .14]; }
    if (D.who === null) { draw(D.x0, D.a); swap(); } else draw(D.x0, D.a, { who: D.who, e: D.e, tg, v: D.v * D.A / 34, face: 'p04', df: D.slap && now - D.slap < .8 ? 2 : 1 });
    if (ready_ && !D.slap && fwd() && D.A > 24 && D.a > D.A * .97) {
      D.slap = now; D.fz = now + .42; T.forEach(t => { t.done = 1; burst(t.x, t.y, 20, 760); burst(t.x, t.y, 8, 480, 'heart', { c: '#ff8fb4' }); D.pop.push({ t: now, x: t.x + t.d * 150, y: t.y - 235, d: t.d }); }); AU.fx('w_clap', 1.2, T.length > 1 ? .92 : 1); if (T.length > 1) later(.07, () => AU.fx('w_clap', 1.1, 1.05)); if (D.who === 'me') react(pickOne(['p00', 'p04', 'p06']), 1.2); else AU.ducks(3, .3, 1);
      const r = D.r; later(.55, () => { if (D.ph !== 'five') return; if (r === 0) say('foot'); if (r === 2 || r === 5) { AU.play('cheer'); AU.ducks(6, .6, .8); } });
      later(r === 0 ? 2.4 : 1.5, () => { if (D.ph !== 'five') return; D.slap = 0; if (r + 1 < ROUND.length) { D.r++; setRound(); if (r === 1) say('both'); if (r === 2) say('duck'); idleAt = now; } else { D.tg = []; D.r = 5; D.join = { from: D.who, to: 'me', t: now }; D.who = null; D.nx = toPaint; } });
    }
    if (live && !ready_ && !PT.down && !TR && (!D.did || idle > 4)) { const t = T.find(t => !t.on), k = (now * .9) % 1; if (t) ptr(t.x, t.y, cl(1 - Math.abs(k - .5) * 4)); } if (live && !ready_ && idle > 8 && now - D.voT > 8) { D.voT = now; say('five'); } hearts(D.r + (D.slap ? 1 : 0), 6);
  }
  function toPaint() { phase('paint'); D.art = mk(VW, VH); D.prints = 0; D.kicks = []; D.x0 = 960; D.rider = 'me'; later(.4, () => D.ph === 'paint' && say('paint')); }
  const TRAY = i => 460 + i * 200;
  function paintS(dt, idle) {
    const K = D.kicks[0]; let tg; D.up = 0; D.e = lerp(D.e, 0, 1 - Math.exp(-dt * 8)); if (!K) { D.A = lerp(D.A, 14, 1 - Math.exp(-dt * 2)); step(dt); D.x0 = lerp(D.x0, 960, 1 - Math.exp(-dt * .8)); }
    else {
      if (!K.t) { K.t = now; K.a = D.a; K.x = D.x0; const g = geom(960, 32), X1 = cl(K.px - K.d * 150, 960 - 560 * g.s, 960 + 560 * g.s); K.to = 960 + (X1 - 960) / g.s; } const u = now - K.t, w = u < .42 ? ease(cl(u / .42)) : 1 - ease(cl((u - .5) / .42)); D.x0 = lerp(K.x, K.to, ease(cl(u / .4))); D.a = u < .46 ? lerp(K.a, 32, ease(cl(u / .42))) : lerp(32, -4, ease(cl((u - .5) / .5))); D.v = u < .46 ? 1 : -1; if (w > .01) tg = { [K.d]: [K.px, K.py, w, 1.85, K.rot] }; D.up = Math.max(0, 470 - K.py) * .5 * w;
      if (u >= .42 && !K.done) { K.done = 1; const g = D.art.getContext('2d'); g.globalAlpha = .93; print(g, K.who, K.d, K.px, K.py, 250, K.rot, K.c); g.globalAlpha = 1; D.prints++; AU.play('pop'); burst(K.px, K.py, 12, 420, 'grain', { c: K.c, r: 9 }); if (K.who === 'me') react(pickOne(['p04', 'p06', 'p00']), .8); else AU.ducks(1, .1, .8); if (D.prints === 5) later(.4, () => D.ph === 'paint' && say('many')); }
      if (u >= 1 || (u > .72 && D.kicks.length > 1)) { D.kicks.shift(); D.A = 14; D.f = Math.PI - Math.asin(cl(D.a / 14, -1, 1)); }
    }
    draw(D.x0, D.a, { who: D.rider, up: D.up, e: D.e, tg, v: D.v * .5, face: 'p04' }); X.fillStyle = 'rgba(255,255,255,.12)'; X.fillRect(0, 0, VW, VH); X.drawImage(D.art, 0, 0);
    if (K && !K.done) ring(K.px, K.py, 120, 1); frame(X, VW, VH);
    PAINT.forEach(([n, c], i) => { const on = D.col === i, s = on ? .84 : .7, y = on ? 938 : 962; pic('paint_' + n, TRAY(i), y, s * (press.id === 'c_' + i ? 1 - .1 * Math.max(0, 1 - (now - press.t) * 4) : 1)); HIT.push({ id: 'c_' + i, x: TRAY(i), y, r: 98, f: () => { D.col = i; AU.play('pick'); D.did = D.did || false; D.show = now; } }); if (on) for (let j = 0; j < 3; j++) { starPath(X, TRAY(i) + (j - 1) * 66, y - 78 - (j === 1 ? 14 : 0), 15); X.strokeStyle = '#fff'; X.lineWidth = 6; X.lineJoin = 'round'; X.stroke(); X.fillStyle = '#ffd84a'; X.fill(); } });
    [['me', 'w_soleR'], [0, null]].forEach(([w, n], i) => bubble('r_' + i, 1790, 520 + i * 190, 78, D.rider === w || (i && D.rider !== 'me'), n || ((x, y, q) => web(X, x, y, q * 1.25, 0)), () => { AU.play('pick'); const v = i ? (D.rider === 'me' ? D.dk = ((D.dk === undefined ? -1 : D.dk) + 1) % 3 : D.rider = D.dk = (D.dk + 1) % 3) : 'me'; D.rider = v; D.kicks = []; burst(960, 560, 12, 380); if (i) AU.ducks(2, .3, .9); D.show = now; }));
    if (D.prints >= 4) nextBtn('camera', 1770, 170, 88, snapArt, D.prints >= 8 || idle > 5);
    if (!PT.down && !TR && !K && (!D.did || idle > 6)) { if (D.prints >= 6) hint(1750, 180, 3); else { const q = (now - Math.max(D.t, D.show || 0)) % 3.2, S = [[560, 360], [1360, 330], [480, 640]][Math.floor(now / 3.2) % 3], z = ease(cl((q - .5) / .8)), x = lerp(TRAY(D.col), S[0], z), y = lerp(930, S[1], z), al = cl(q * 5) * cl((3.1 - q) * 5), t = q > 1.4 ? 1 : 0; X.globalAlpha = al * .5; if (t) print(X, D.rider, 1, S[0], S[1], 250, 0, PAINT[D.col][1]); X.globalAlpha = al; ptr(x, y, q > 1.3 && q < 1.7 ? 1 : 0); X.globalAlpha = 1; } }
    if (idle > 10 && now - D.voT > 10 && D.prints < 4) { D.voT = now; say('paint'); }
  }
  function frame(g, W, H) { for (const [w, c] of [[64, '#8a5a34'], [52, '#d9a066'], [12, '#edc08c']]) { g.strokeStyle = c; g.lineWidth = w; g.strokeRect(22, 22, W - 44, H - 44); } }
  function snapArt() { AU.play('shutter'); const c = D.pic = mk(VW, VH), g = c.getContext('2d'); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, VW, VH); g.drawImage(D.art, 0, 0); frame(g, VW, VH); phase('all'); D.kicks = []; const ot = SEATS.filter(n => n !== D.seat); D.L = [0, 'me', 1, 2].map((w, i) => ({ w, x: 420 + i * 360, A: 14, f: i * .55, e: 0, tap: 0, hop: 0, seat: [ot[0], D.seat, ot[1], ot[0]][i] })); D.taps = 0; later(1.9, () => D.ph === 'all' && say('all')); }
  function all(dt, p) {
    const u = now - D.t, m = ease(cl((u - 1.3) / .8)); if (Math.random() < .08) add({ x: rnd(VW), y: -20, k: 'petal', vx: rnd(-30, 30), vy: rnd(110, 200), g: 20, r: rnd(8, 13), c: pickOne(PAINT)[1], life: 4.5 });
    const L = [...D.L]; L.forEach(q => { q.A = Math.max(p === 'end' ? 20 : 12, q.A - dt * 1.2); q.f += 2.42 * dt; q.e = lerp(q.e, now < q.tap ? 1 : 0, 1 - Math.exp(-dt * 10)); q.a = q.A * Math.sin(q.f); }); L.sort((a, b) => a.a - b.a).forEach(q => { draw(q.x, q.a, { who: q.w, e: q.e, seat: q.seat, H: q.w === 'me' ? 520 : 500, v: Math.cos(q.f) * .6, face: 'p04' }); const g = geom(q.x, q.a, 500); HIT.push({ id: 'a_' + q.w, x: g.x, y: g.y - 40, r: 165, f: () => { q.tap = now + 1.1; q.A = Math.min(31, q.A + 7); D.taps++; q.w === 'me' ? (AU.play('giggle'), react(pickOne(['p00', 'p06', 'p04']), 1)) : AU.ducks(2, .3, 1); burst(g.x, g.y - 160, 10, 420, 'heart', { c: '#ff8fb4' }); } }); });
    if (u > 1.3) { const c = lerp(960, 960, m), h = lerp(720, 215, m), y = lerp(520, 945, m), w = h * 16 / 9; if (m >= 1) { X.fillStyle = '#8a5a34'; X.fillRect(960 - 120, y + h / 2 - 6, 18, 40); X.fillRect(960 + 102, y + h / 2 - 6, 18, 40); } X.drawImage(D.pic, c - w / 2, y - h / 2, w, h); } else { X.fillStyle = `rgba(90,60,80,${.35 * cl(u * 4)})`; X.fillRect(0, 0, VW, VH); const k = lerp(1.15, 1, back(cl(u / .4))), h = 720 * k; X.drawImage(D.pic, 960 - h * 8 / 9, 520 - h / 2, h * 16 / 9, h); }
    if (u < .3) { X.fillStyle = `rgba(255,255,255,${1 - u / .3})`; X.fillRect(0, 0, VW, VH); }
    if (p === 'all' && u > 3 && D.taps < 1) { const q = geom(D.L[1].x, D.L[1].a, 520); ring(q.x, q.y - 40, 175, 1); ptr(q.x + 10, q.y - 20, (now * 1.1 % 1) > .5 ? 1 : 0); }
    if (p === 'all' && u > 4 && (D.taps >= 5 || u > 13)) { phase('end'); AU.play('stamp'); G.award++; try { localStorage.setItem('duckpark_swing', G.award); } catch (e) {} AU.ducks(12, 1, .9, true); later(.8, () => say('award')); burst(960, 330, 28, 800); D.L.forEach(q => { q.A = 28; q.tap = now + 2; }); }
    if (p === 'end') { const v = now - D.t; at('w_award', 960, 270, 430 * lerp(2.2, 1, ease(cl(v / .22))), Math.sin(now * 2) * .04); if (v > 1.3) { button('again', 1430, 965, 74, '#ff9fc0', () => { AU.play('magic'); fresh(); }); if (!NET.on || NET.dl) button('save', 1600, 965, 74, '#8cc9ee', saveArt); button('home', 1770, 965, 74, '#7ccf72', () => { AU.play('pop'); go('map'); }, true); } }
  }
  function saveArt() { AU.play('pop'); const n = '腳印畫.png', c = D.pic; if (NET.on) { if (NET.dl) c.toBlob(b => NET.dl.save({ filename: n, data: b }).catch(() => {}), 'image/png'); return; } try { const a = document.createElement('a'); a.download = n; a.href = c.toDataURL('image/png'); a.click(); } catch (e) { console.warn('直接開檔案時瀏覽器唔准存相，用單檔版或伺服器開就得'); } }   // 幅畫淨係有腳印，冇相

  // ---------- 手勢 ----------
  const isB = (x, y) => HIT.some(q => q.f && !q.low && Math.hypot(x - q.x, y - q.y) < q.r);
  INP.swing = {
    down(x, y) {
      const p = D.ph; if (!['swing', 'five', 'paint'].includes(p) || isB(x, y)) return false;
      if (p === 'swing') { const g = geom(960, D.a); if (!OBJ[D.hit] || HIT.some(q => q.low && Math.hypot(x - q.x, y - q.y) < q.r) || Math.hypot(x - g.x, (y - g.y - 40) * .8) > 520) return false; const lim = OBJ[D.hit][1] + 3; D.did = true; D.hold = true; D.tapT = now + .5; D.A = Math.min(lim, D.A + (fwd() ? 2.4 : 1.2)); add({ x, y, k: 'heart', vy: -160, r: 16, c: '#ff8fb4' }); snd('brush', .12); return true; }
      if (p === 'five') { if (D.join || D.slap || now - D.rt < .5) return false; const t = D.tg.filter(t => !t.on).sort((a, b) => Math.hypot(x - a.x, y - a.y) - Math.hypot(x - b.x, y - b.y))[0]; if (!t || Math.hypot(x - t.x, y - t.y) > 260) return false; t.on = now; D.did = true; AU.play('pick'); burst(t.x, t.y, 8, 300, 'spark'); return true; }
      if (y > 850 || y < 80 || x < 80 || x > 1840 || D.kicks.length > 2) return true; D.did = true; const d = x < 420 ? -1 : x > 1500 ? 1 : (D.side = -D.side); D.kicks.push({ px: cl(x, 150, 1770), py: cl(y, 180, 800), d, who: D.rider, c: PAINT[D.col][1], rot: cl((x - 960) / 1500, -.5, .5) + rnd(-.2, .2) }); AU.play('pick'); return true;
    },
    move() {}, up() { if (D) { if (D.hold) D.tapT = Math.max(D.tapT, now + .25); D.hold = false; } }
  };
  SCN.swing = sSwing; OPEN.swing = 'swing'; G.enter = n => { if (n === 'swing') fresh(); }; G.t = { geom, objAt, OBJ, TRAY, draw }; return G;
})();
