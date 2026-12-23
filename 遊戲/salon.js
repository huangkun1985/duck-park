// 髮型屋：揀客人 pick → 揀椅 chair → 坐低 sit → 洗頭 wash → 沖水 rinse → 吹乾 dry → 自由整髮 style → 戴頭飾 deco → 照鏡 mirror →（下一位）→ 髮型騷 show → end
// 頭髮唔係圖：每條獨立記住長短、顏色、鬈度、亂度，即時用程式畫，所以剪到邊就短到邊。鴨仔座標＝276 闊，頭頂 y 32，腳底 y 389（圖係兩倍大）
const SALON = (() => {
  const G = { award: 0, s: null }; try { G.award = +localStorage.getItem('duckpark_salon') || 0; } catch (e) {}
  const INK = '#6b4030', HC = { x: 138, y: 118, rx: 101, ry: 86 }, NP = 24, SLT = 12, FEET = 389, S0 = 1.55, DX = 1040, DY = 880;
  const L2S = (x, y) => [DX + (x - 138) * S0, DY + (y - FEET) * S0], S2L = (x, y) => [(x - DX) / S0 + 138, (y - DY) / S0 + FEET];
  const NAT = { d1: '#e8a24a', d2: '#f0a6b8', d3: '#8a5638', d4: '#6377bd' };
  const DYE = ['#ff8088', '#ffab5c', '#ffdc5e', '#93d77c', '#7cc4f4', '#b993ee', '#ff9fcb', '#8a5638'], RAIN = DYE.slice(0, 6);
  const seedR = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const TOOLS = ['shampoo', 'shower', 'dryer', 'comb', 'scissors', 'grow', 'roller', 'curl'], VO = { shampoo: 'wash', shower: 'rinse', dryer: 'dry', comb: 'comb', scissors: 'cut', grow: 'grow', roller: 'color', curl: 'curl' };
  const DECO = ['bow_pink', 'bow_yellow', 'bow_blue', 'crown_flower', 'crown_star', 'crown_duck', 'sticker_star', 'sticker_heart', 'sticker_flower'];
  const PX = [640, 985, 1330, 1675], said = {}, say = (n, max = 1) => { if ((said[n] || 0) < max) { said[n] = (said[n] || 0) + 1; AU.say('b_' + n); return true; } };
  let D = null;
  // ---------- 頭髮 ----------
  function mkHair(k) {
    const o = { d1: { n: 25, len: 118, up: .93, mess: .4, un: .6, curl: .3, fr: 74, s: 11 }, d2: { n: 25, len: 236, up: .2, mess: .26, un: .3, curl: .35, fr: 96, s: 23 }, d3: { n: 27, len: 112, up: .6, mess: .25, un: .3, curl: 1, fr: 66, s: 31 }, d4: { n: 24, len: 126, up: .88, mess: .45, un: .7, curl: .15, fr: 100, s: 47 } }[k], R = seedR(o.s), h = [], F = 11;
    const put = (r, a, side, len, w, f, u) => { len *= 1 + (R() - .5) * o.un; h.push({ r, a, side, len, w, f, u, off: (R() - .5) * 2, mess: o.mess, up: f ? .5 : o.up, curl: o.curl, ph: R() * TAU, col: Array(32).fill(NAT[k]), cut: null, sw: 0, sv: 0, wet: 0 }); };
    for (let i = 0; i < o.n; i++) { const u = (i + .5) / o.n, a = Math.PI * (1 + u); put([HC.x + Math.cos(a) * HC.rx * .92, HC.y + Math.sin(a) * HC.ry * .9 - 3], a, u < .5 ? 1 : -1, o.len, 31, 0, u); }
    for (let i = 0; i < F; i++) { const u = (i + .5) / F, x = HC.x + (u - .5) * 184; put([x, HC.y - HC.ry * 1.1 * Math.sqrt(Math.max(0, 1 - ((x - HC.x) / 111) ** 2)) + 3], Math.PI / 2 + (u - .5) * 1.1, u < .5 ? 1 : -1, o.fr, 29, 1, u); } return h;
  }
  function shape(h) {                                                    // 每條頭髮嘅中線
    const st_ = h.len / NP, P = [h.r], dn = Math.PI / 2, up = h.up * (1 - h.wet * .95), ms = h.mess * (1 - h.wet * .7), cu = h.curl * 13 * (1 - h.wet) * (h.f ? .55 : 1), fq = (h.f ? 7.5 : 16) * Math.max(.35, Math.min(1, h.len / 190)); let d = h.a + h.off * ms, [x, y] = h.r;
    for (let i = 1; i <= NP; i++) { const t = i / NP; let k = Math.atan2(Math.sin(dn - d), Math.cos(dn - d)); if (Math.abs(k) > 2.6) k = h.side * Math.abs(k); d += k * (1 - up) * .21 + h.sw * .05 * t; x += Math.cos(d) * st_; y += Math.sin(d) * st_; const c = cu ? Math.sin(t * fq + h.ph) * cu * Math.min(1, t * 3) : 0; P.push([x - Math.sin(d) * c, y + Math.cos(d) * c]); } h.P = P; return P;
  }
  function ribbon(h, P) {
    const L = [], R = [], w = h.w * (1 - h.wet * .3); for (let i = 0; i <= NP; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(NP, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / NP, tx = (b[0] - a[0]) / m, ty = (b[1] - a[1]) / m, q = w * (h.cut === null ? Math.sqrt(1 - t ** 2.4) : 1 - .2 * t) * Math.sqrt(Math.min(1, (i + .4) / NP * 7)) / 2; let e = 0;
      if (i === NP && h.cut !== null) { const cx = Math.cos(h.cut), cy = Math.sin(h.cut), D_ = cx * 0 - cy * 1; e = Math.abs(D_) > .3 ? cl(-q * (cx * 1 - cy * 0) / D_, -q, q) : 0; }   // 剪口跟返剪刀嗰條線
      L.push([P[i][0] - ty * q + tx * e, P[i][1] + tx * q + ty * e]); R.push([P[i][0] + ty * q - tx * e, P[i][1] - tx * q - ty * e]); } return [L, R];
  }
  const cm = {}, mix = (c, k) => cm[c + k] || (cm[c + k] = (v => `rgb(${v.map(q => Math.round(k < 0 ? q * (1 + k) : q + (255 - q) * k)).join()})`)([1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))));
  const poly = (g, L, R, a = 0, b = NP) => { g.beginPath(); for (let i = a; i <= b; i++) g.lineTo(L[i][0], L[i][1]); for (let i = b; i >= a; i--) g.lineTo(R[i][0], R[i][1]); g.closePath(); };
  function strands(g, hs) {
    g.lineJoin = g.lineCap = 'round'; const Q = hs.map(h => { const P = shape(h), [L, R] = ribbon(h, P); return { h, P, L, R }; });
    g.strokeStyle = INK; g.lineWidth = 5; for (const q of Q) { poly(g, q.L, q.R); g.stroke(); }
    for (const { h, P, L, R } of Q) {
      const st_ = h.len / NP, C = i => h.col[Math.min(31, i * st_ / SLT | 0)]; for (let i = 0; i < NP;) { const c = C(i); let j = i + 1; while (j < NP && C(j) === c) j++; poly(g, L, R, i, j); g.fillStyle = h.wet > .02 ? mix(c, -.2 * Math.round(h.wet * 5) / 5) : c; g.fill(); if (j < NP) { g.strokeStyle = g.fillStyle; g.lineWidth = 1; g.stroke(); } i = j; }
      const c = C(NP >> 1); for (const [o, k, w] of [[.24, .45, 2.4], [.78, -.2, 2], [.52, -.1, 1.2]]) { g.beginPath(); for (let i = 1; i < NP; i++) g.lineTo(lerp(L[i][0], R[i][0], o), lerp(L[i][1], R[i][1], o)); g.strokeStyle = mix(c, k); g.lineWidth = w; g.stroke(); }
      poly(g, L, R); g.lineWidth = 1.1; g.strokeStyle = 'rgba(107,64,48,.45)'; g.stroke();
    }
  }
  const img = (g, n, x, y, h, r = 0, ay = .5) => { const i = A[n], s = h / i.height; g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.drawImage(i, -i.width / 2, -i.height * ay); g.restore(); };
  const DH = n => n[0] === 'c' ? 74 : n[0] === 'b' ? 58 : 44;
  function foamDraw(g, L) {
    for (const p of [0, 1]) { g.fillStyle = p ? '#fdfeff' : '#8fc3de'; for (const f of L) { const r = f.r * back(cl((now - f.t) / .25)); if (r <= 0) continue; g.beginPath(); g.arc(f.x, f.y, p ? r : r + 3.5, 0, TAU); g.fill(); } }
    g.lineWidth = 2.6; g.lineCap = 'round'; L.forEach((f, i) => { if (i % 3) return; g.beginPath(); g.arc(f.x + 2, f.y + 2, f.r * .7, .2, 1.5); g.strokeStyle = 'rgba(143,195,222,.75)'; g.stroke(); g.beginPath(); g.arc(f.x - 2, f.y - 2, f.r * .6, 3.5, 4.4); g.strokeStyle = 'rgba(255,180,208,.85)'; g.stroke(); });
  }
  function duckIn(g, d, face, mid) {                                     // 喺鴨仔座標畫：身 →（車頭）→ 後層頭髮 → 頭 → 瀏海 → 頭飾 → 泡泡
    const i = A[`b_${d.k}_${face}`]; g.drawImage(i, 0, 390, 552, 450, 0, 195, 276, 225); if (mid) mid(); strands(g, d.h.filter(h => !h.f)); g.drawImage(i, 0, 58, 552, 348, 0, 29, 276, 174); strands(g, d.h.filter(h => h.f));
    for (const e of d.deco) img(g, e.n, e.x, e.y, DH(e.n) * (1 + .4 * Math.max(0, 1 - (now - e.t) * 5)), e.r || 0, e.n[0] === 'c' ? 1 : .5); if (d.foam.length) foamDraw(g, d.foam);
  }
  function pic(d) { if (!d.pic) { const c = mk(840, 730), g = c.getContext('2d'); g.scale(1.3, 1.3); g.translate(185, 155); duckIn(g, d, 1); d.pic = c; } return d.pic; }   // 企喺度等嘅鴨仔用現成圖，慳力
  function stand(d, x, y, s, r = 0, sq = 0) { const c = pic(d); X.save(); X.translate(x, y); X.rotate(r); X.scale(s * (1 - sq * .5) / 1.3, s * (1 + sq) / 1.3); X.drawImage(c, -(138 + 185) * 1.3, -(FEET + 155) * 1.3); X.restore(); }
  // ---------- 狀態 ----------
  const ph = (p, v) => { D.ph = p; D.drag = null; D.t = now; D.did = false; idleAt = now; if (v) later(.45, () => say(v, 2)); };
  function fresh() { for (const k in said) delete said[k]; D = G.s = { ducks: ['d1', 'd2', 'd3', 'd4'].map(k => ({ k, h: mkHair(k), deco: [], foam: [], done: 0, cuts: 0, snz: 0 })), ph: 'pick', t: now, did: false, cur: null, chair: null, tool: null, dye: 'rain', used: {}, drag: null, bits: [], face: 1, faceT: 0, shake: -9, last: 0, wob: {}, snd: 0 }; later(.9, () => say('who')); }
  function pick(d) { if (D.ph !== 'pick' || d.done) return; D.cur = d; AU.play('pick'); AU.ducks(2, .3, .9); D.before = shot(d); ph('chair', 'chair'); }
  function sit(k) { if (D.ph !== 'chair') return; D.chair = k; AU.play(k === 'car' ? 'pop' : 'whoosh'); if (k === 'car') AU.fx('l_horn', .7); ph('sit'); D.used = {}; D.tool = 'shampoo'; later(1.1, () => { AU.play('stamp'); burst(DX, 760, 14, 460); ph('wash', 'wash'); }); }
  function choose(n) { D.tool = n; D.t = now; D.did = false; AU.play('pick'); say(VO[n], 1); }
  const face = (f, d = 1) => { D.face = f; D.faceT = now + d; };
  function toDeco() { ph('deco', 'deco'); D.tool = null; AU.play('magic'); D.cur.foam = []; D.cur.h.forEach(h => { h.wet = 0; }); }
  function toMirror() { const d = D.cur; d.pic = null; d.done = now; D.after = shot(d); ph('mirror'); AU.play('shutter'); later(.7, () => { AU.play('magic'); AU.ducks(7, .6, .9); say('mirror', 4); burst(1240, 420, 24, 700); setAct('jump'); react('p00', 1.4); }); }
  function shot(d) { const c = mk(420, 460), g = c.getContext('2d'); g.fillStyle = '#d9effa'; g.fillRect(0, 0, 420, 460); g.save(); g.translate(210, 258); g.scale(1.02, 1.02); g.translate(-138, -118); duckIn(g, d, 1); g.restore(); return c; }
  function nextDuck() { AU.play('pop'); D.cur = null; D.bits = []; ph('pick'); later(.5, () => AU.say('b_next')); }
  function toShow() { AU.play('magic'); D.bits = []; D.cur = null; ph('show'); D.L = D.ducks.filter(d => d.done).sort((a, b) => a.done - b.done).map((d, i) => ({ d, i, hop: -9 })); AU.mode('grand'); say('show'); setAct('wave'); }
  // ---------- 工具 ----------
  const near = (h, x, y, r) => { let b = 1e9, k = 0; for (let i = 0; i <= NP; i += 2) { const p = h.P[i], q = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (q < b) { b = q; k = i; } } return b < r * r ? k + .01 : 0; };
  const loop = (n, g, gap, rate = 1) => { if (now - D.snd > gap) { D.snd = now; AU.fx(n, g, rate); } };
  function cutLine(a, b) {                                               // 剪刀由 a 行到 b（鴨仔座標），穿過邊條就喺嗰度剪斷
    const d = D.cur; let n = 0; const cr = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (const h of d.h) { for (let i = 1; i <= NP; i++) { const p = h.P[i - 1], q = h.P[i]; if (cr(a, b, p) * cr(a, b, q) < 0 && cr(p, q, a) * cr(p, q, b) < 0) {
      const old = h.len, k = Math.max(16, (i - .5) / NP * old); if (old - k < 8) break; const P = h.P.slice(Math.max(1, Math.round(k / old * NP))), t = Math.atan2(q[1] - p[1], q[0] - p[0]); let c = ang - t; c = Math.atan2(Math.sin(c), Math.cos(c));
      for (let z = 0, st_ = Math.max(3, Math.round(52 / (old / NP))); z + 2 < P.length && D.bits.length < 60; z += st_) { const Z = P.slice(z, z + st_ + 1); if (Z.length < 3) break; const m = Z[Z.length >> 1], [X_, Y_] = L2S(...m); D.bits.push({ P: Z.map(e => [e[0] - m[0], e[1] - m[1]]), w: h.w, c: h.col[Math.min(31, k / SLT | 0)], x: X_, y: Y_, vx: rnd(-150, 150), vy: rnd(-160, 0), r: 0, vr: rnd(-2.4, 2.4), t: now, fl: rnd(960, 1050) }); }
      h.len = k; h.cut = c; h.sv += rnd(-3, 3); n++; break; } } }
    if (n) { d.cuts++; D.used.scissors = 1; if (now - D.snd > .13) { D.snd = now; AU.fx('b_snip', 1, rnd(.95, 1.12)); } D.snip = now; if (d.cuts > 5 && !d.snz) sneeze(); }
  }
  function sneeze() {                                                    // 真事：「唔好郁啊！」
    const d = D.cur; d.snz = 1; later(.5, () => { if (D.cur !== d || D.ph !== 'style') return; face(3, 1.5); later(.55, () => { D.shake = now; AU.fx('h_sneeze2', .9); AU.ducks(1, .1, .8); d.h.forEach(h => { h.sv += rnd(-14, 14); }); react('p00', 1.2); later(.8, () => say('still', 4)); }); });
  }
  function work(x, y, dt) {                                              // 手指撳住嗰陣每格行一次
    const d = D.cur, n = D.tool, [a, b] = S2L(x, y), inR = a > -190 && a < 470 && b > -190 && b < 400; if (!inR || !d) return; let hit = 0;
    if (n === 'shampoo') { const p = D.fp; if (!p || Math.hypot(p[0] - a, p[1] - b) > 17 || now - D.ft > .22) { const j = [a + rnd(-7, 7), b + rnd(-7, 7)], ok = (Math.hypot((j[0] - HC.x) / 1.25, j[1] - 96) < 118 && j[1] < 128 && !(Math.abs(j[0] - 138) < 74 && j[1] > 88)) || d.h.some(h => near(h, j[0], j[1], 22)) || d.foam.some(f => f.y < 130 && Math.hypot(f.x - j[0], f.y - j[1]) < f.r + 24); if (ok && !(Math.abs(j[0] - 138) < 74 && j[1] > 88 && j[1] < 200)) { D.fp = [a, b]; D.ft = now; d.foam.push({ x: j[0], y: j[1], r: rnd(16, 27), t: now }); if (d.foam.length > 90) d.foam.splice(Math.random() * 60 | 0, 1); hit = 1; if (now - D.snd > .12) { D.snd = now; AU.play('wash'); } if (Math.random() < .3) add({ x: x + rnd(-40, 40), y: y - 30, k: 'bubble', vx: rnd(-50, 50), vy: rnd(-130, -50), g: -30, r: rnd(8, 20), life: rnd(1.2, 2) }); } } }
    if (n === 'shower') { loop('d_swater', .55, .5, 1.1); for (let i = 0; i < 2; i++) add({ x: x + 60 + rnd(-46, 46), y: y - 120 + rnd(-34, 34), k: 'drop', rot: .42, vr: 0, vx: -190, vy: 430, g: 300, r: rnd(4, 7), life: rnd(.32, .5) }); const m = d.foam.length; d.foam = d.foam.filter(f => Math.hypot(f.x - a, f.y - b) > 46 || Math.random() > dt * 14); if (d.foam.length < m) { hit = 1; if (Math.random() < .5) add({ x, y, k: 'bubble', vx: rnd(-120, 120), vy: rnd(-90, 60), g: 260, r: rnd(7, 15), life: .8 }); } for (const h of d.h) if (near(h, a, b, 70)) { h.wet = Math.min(1, h.wet + dt * 2.4); h.curl *= 1 - dt * 1.6; h.mess = Math.min(h.mess, .3); h.up = Math.min(h.up, h.f ? .5 : .5); hit = 1; } }
    if (n === 'dryer') { loop('b_blow', .75, .8); const sd = x < DX - 30 ? 1 : -1; for (const h of d.h) if (near(h, a, b, 95)) { h.wet = Math.max(0, h.wet - dt * 1.9); h.sv += sd * (h.r[0] < 0 ? 1 : 1) * dt * rnd(20, 62) * -1; if (!h.f && h.wet < .3) h.up = Math.min(.55, h.up + dt * .35); hit = 1; } if (Math.random() < dt * 26) add({ x: x - sd * 40, y: y + rnd(-34, 34), k: 'spark', vx: sd * rnd(260, 430), vy: rnd(-50, 50), r: rnd(7, 12), c: '#fff', life: .5 }); }
    if (n === 'comb') { for (const h of d.h) if (near(h, a, b, 48)) { h.mess *= 1 - dt * 7; if (!h.f) h.up = lerp(h.up, .04, dt * 5); h.curl *= 1 - dt * 1.5; hit = 1; } if (hit && now - D.snd > .22) { D.snd = now; AU.play('brush'); } }
    if (n === 'grow') { for (const h of d.h) if (near(h, a, b, 58)) { const o = h.len, mx = h.f ? 122 : 285; h.len = Math.min(mx, h.len + dt * (h.f ? 60 : 120)); if (h.len - o > 0) { const i = Math.min(31, o / SLT | 0); for (let j = i + 1; j < 32; j++) h.col[j] = h.col[i]; if (h.cut !== null) { h.gr = (h.gr || 0) + h.len - o; if (h.gr > 14) { h.cut = null; h.gr = 0; } } hit = 1; } } if (now - D.snd > .55) { D.snd = now; AU.fx('b_spray', .9); } for (let i = 0; i < 2; i++) add({ x: x + rnd(-10, 60), y: y + rnd(-24, 24), k: 'grain', vx: rnd(-150, -30), vy: rnd(-40, 50), g: 60, r: rnd(2, 5), c: '#c9f2dc', life: .45 }); }
    if (n === 'roller') { for (const h of d.h) { const st_ = h.len / NP; for (let i = 0; i <= NP; i++) { const p = h.P[i]; if (Math.hypot(p[0] - a, p[1] - b) < 34) { const j = Math.min(31, i * st_ / SLT | 0), c = D.dye === 'rain' ? RAIN[h.f ? Math.min(5, h.u * 6 | 0) : Math.min(5, h.u * 6 | 0)] : D.dye, e = Math.min(31, Math.ceil((i + 1) * st_ / SLT)); for (let q = j; q <= e; q++) if (h.col[q] !== c) { h.col[q] = c; hit = 2; } if (i >= NP - 1) for (let q = e; q < 32; q++) h.col[q] = c; } } } if (hit === 2 && now - D.snd > .14) { D.snd = now; AU.play('glitter'); add({ x, y, k: 'spark', vx: rnd(-90, 90), vy: rnd(-160, -40), r: 15, c: D.dye === 'rain' ? pickOne(RAIN) : D.dye, life: .6 }); } }
    if (n === 'curl') { for (const h of d.h) if (near(h, a, b, 46)) { if (h.curl < .98) hit = 1; h.curl = Math.min(1, h.curl + dt * 2.6); h.mess *= 1 - dt * 3; } if (hit && now - D.snd > .3) { D.snd = now; AU.play('pop'); } if (hit && Math.random() < dt * 14) add({ x, y: y - 20, k: 'bubble', vx: rnd(-20, 20), vy: -90, r: rnd(6, 12), life: .7 }); }
    if (hit) { D.did = true; D.used[n] = 1; d.pic = null; }
  }
  function tick(dt) {
    const d = D.cur; if (!d) return; const live = ['wash', 'rinse', 'dry', 'style'].includes(D.ph); if (live && PT.down && D.drag && !TR && D.tool !== 'scissors') work(PT.x, PT.y, dt); const sh = now - D.shake < .5 ? Math.sin(now * 46) * 26 * dt : 0;
    for (const h of d.h) { h.sv += (-h.sw * 46 - h.sv * 5.5 + Math.sin(now * 1.7 + h.ph) * .5) * dt + sh; h.sw = cl(h.sw + h.sv * dt, -2.2, 2.2); }
    if (D.ph === 'wash' && d.foam.length >= 84 && now - D.t > 3 && !PT.down) toRinse();
    if (D.ph === 'rinse' && D.did && !d.foam.length && now - D.t > .8) { d.h.forEach(h => { h.wet = 1; h.curl *= .2; }); D.tool = 'dryer'; AU.play('ding'); burst(DX, 400, 12, 460, 'bubble'); ph('dry', 'dry'); }
    if (D.ph === 'rinse' && D.did && d.foam.length && d.foam.length < 7 && !PT.down) d.foam.pop();
    if (D.ph === 'dry' && D.did && d.h.reduce((s, h) => s + h.wet, 0) / d.h.length < .22) { d.h.forEach(h => { h.wet = 0; }); face(1, 9); AU.play('magic'); AU.ducks(3, .4, .9); burst(DX, 420, 18, 560); ph('style'); D.tool = 'scissors'; D.used = {}; later(.5, () => say('cut')); }
  }
  const toRinse = () => { if (D.ph !== 'wash') return; D.tool = 'shower'; AU.play('pick'); ph('rinse', 'rinse'); };
  // ---------- 工具圖：尖嘴、梳齒對住手指 ----------
  const TB = { shampoo: { h: 300, a: [.03, .07], o: [26, -34], fl: 1 }, shower: { h: 300, a: [.3, .3], o: [84, -150] }, dryer: { h: 250, a: [0, .24], o: [66, 0], fl: 1 }, comb: { h: 260, a: [.12, .3], o: [0, 0] }, scissors: { h: 250, a: [.5, .02], o: [-8, 0], r: -Math.PI / 2, fl: 1 }, grow: { h: 230, a: [.02, .07], o: [70, -8], fl: 1 }, roller: { h: 230, a: [.4, .17], o: [0, 0] }, curl: { h: 300, a: [.42, .16], o: [0, 0], r: -.55 } };
  function hold(n, x, y, al = 1, act = 0) {
    const t = TB[n], i = A['b_' + n], s = t.h / i.height, f = t.fl && x < DX - 30 ? -1 : 1; X.save(); X.globalAlpha = al; X.translate(x + t.o[0] * f, y + t.o[1]); X.scale(f, 1); X.rotate((t.r || 0) + (act ? Math.sin(now * (n === 'curl' ? 5 : 16)) * (n === 'comb' ? .05 : n === 'curl' ? .16 : .025) : 0)); const sn = n === 'scissors' ? (act ? .62 + .38 * Math.abs(Math.sin(now * 11)) : 1) : 1; X.scale(s * sn, s); X.drawImage(i, -i.width * t.a[0], -i.height * t.a[1]); if (n === 'roller' && D.dye !== 'rain') { X.globalAlpha = al * .88; X.fillStyle = D.dye; X.beginPath(); X.roundRect(-i.width * t.a[0] + 14, -i.height * t.a[1] + 7, i.width * .72, i.height * .285, 14); X.fill(); } X.restore(); X.globalAlpha = 1;
  }
  const DEMO = { shampoo: [[70, 40], [205, 36], [80, 20], [200, 0]], shower: [[60, 60], [215, 60], [70, 30], [210, 30]], dryer: [[250, 70], [262, 150], [250, 70], [262, 150]], comb: [[250, 60], [256, 200], [250, 60], [256, 200]], scissors: [[318, 178], [212, 178], [318, 150], [212, 150]], grow: [[250, 90], [250, 180], [230, 60], [250, 170]], roller: [[60, 30], [215, 30], [235, 130], [240, 180]], curl: [[250, 120], [250, 190], [250, 120], [250, 190]] };
  function demo() {
    const n = D.tool; if (!n || PT.down || TR || (D.did && now - idleAt < 5) || now - D.t < .35) return; const u = (now - Math.max(D.t + .35, D.did ? idleAt + 5 : 0)) % 3.8, al = Math.min(cl(u / .2), cl((3.7 - u) / .25)), i = TOOLS.indexOf(n), from = D.ph === 'style' ? [TX(i), 930] : [960, 930], q = DEMO[n].map(p => L2S(...p)), k = cl((u - .75) / 2.6) * 3, j = Math.min(2, k | 0), a = lerp(q[j][0], q[j + 1][0], ease(k - j)), b = lerp(q[j][1], q[j + 1][1], ease(k - j)), g = ease(cl(u / .75)), x = lerp(from[0], a, g), y = lerp(from[1], b, g);
    if (al <= 0) return; if (u > .8 && now % .1 < .04) { if (n === 'shower') add({ x: x + 60 + rnd(-40, 40), y: y - 110, k: 'drop', rot: .42, vr: 0, vx: -190, vy: 430, g: 300, r: 5, life: .35 }); if (n === 'shampoo') add({ x: x, y: y, k: 'bubble', vx: rnd(-40, 40), vy: rnd(-60, 40), r: rnd(8, 15), life: .5 }); } hold(n, x, y, al, u > .8); X.globalAlpha = al; at('pointer', x + 96, y + 104, 190); X.globalAlpha = 1;
  }
  // ---------- 畫面 ----------
  const TX = i => 330 + i * 176, shade = (x, y, w) => { X.fillStyle = 'rgba(150,90,100,.2)'; X.beginPath(); X.ellipse(x, y, w, w * .13, 0, 0, TAU); X.fill(); };
  const bg = z => { const w = VW * z, h = VH * z, k = (z - 1) / .25; X.drawImage(A.bg_salon, -240 * k, -60 * k, w, h); };
  const girl = (x, y, H, o = {}) => { if (now - (GS.actAt || 0) > 3.4) setAct(o.acts ? pickOne(o.acts) : 'idle'); GS.pose = null; puppet(x, y, H, { shadow: 'rgba(150,90,100,.22)' }); };
  const horse = (x, y, s) => { const i = A.b_horse; X.drawImage(i, x - i.width * s * .6, y - i.height * s * .47, i.width * s, i.height * s); };
  function car(x, y, s, whole) {                                         // 坐低之後淨係畫車頭（車窗喺鴨仔後面，畀佢遮住晒）
    const i = A.b_car, W = i.width * s; X.save(); X.translate(x - W / 2, y); X.scale(s, s); if (whole) X.drawImage(i, 0, -140); else { X.drawImage(A.b_carf, 0, 0); } X.restore();
  }
  function bitsDraw(dt) {
    for (const b of D.bits) { const land = b.y >= b.fl; if (!land) { b.vy += 900 * dt; b.x += b.vx * dt; b.y = Math.min(b.fl, b.y + b.vy * dt); b.r += b.vr * dt; } else if (!b.lt) b.lt = now; const k = b.lt ? cl((now - b.lt - 5) / .8) : 0; if (k >= 1) { b.x = -999; continue; } X.save(); X.globalAlpha = 1 - k; X.translate(b.x, b.y); X.rotate(b.r); X.scale(S0, S0); X.lineCap = 'butt'; X.lineJoin = 'round'; for (const [c, w] of [[INK, b.w * .8 + 4], [b.c, b.w * .8]]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); b.P.forEach(p => X.lineTo(...p)); X.stroke(); } X.strokeStyle = mix(b.c, .45); X.lineWidth = 2.2; X.beginPath(); b.P.forEach(p => X.lineTo(p[0] + 4, p[1] - 3)); X.stroke(); X.restore(); }
    D.bits = D.bits.filter(b => b.x > -900);
  }
  function seated(dt) {
    const d = D.cur, u = D.ph === 'sit' ? ease(cl((now - D.t) / .9)) : 1, i0 = D.ducks.indexOf(d), hop = Math.sin(u * Math.PI) * 150, x = lerp(PX[i0], DX, u), y = lerp(960, DY, u) - hop, s = lerp(1.12, S0, u); bg(lerp(1, 1.25, u));
    if (D.chair === 'horse') { X.globalAlpha = u; horse(DX - 22, DY - 46, 1.44 * lerp(.8, 1, u)); X.globalAlpha = 1; }
    const wash = ['wash', 'rinse'].includes(D.ph), f = now < D.faceT ? D.face : wash || (D.ph === 'dry' && PT.down) ? 2 : 1, sk = now - D.shake < .5 ? Math.sin(now * 46) * 7 : 0, blink = f === 1 && now % 4.1 < .13 ? 2 : f;
    const front = () => { if (D.chair === 'car' && u > .75) { X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = cl((u - .75) * 4); car(DX, DY - 142, 1.52); X.globalAlpha = 1; X.translate(x, y); X.scale(s, s); X.translate(-138, -FEET); } };
    X.save(); X.translate(x + sk, y); X.scale(s, s * (1 + Math.sin(now * 2.2) * .004)); X.translate(-138, -FEET); duckIn(X, d, blink, front); X.restore(); X.setTransform(1, 0, 0, 1, 0, 0); bitsDraw(dt);
    if (D.ph === 'sit') { X.globalAlpha = 1 - u; D.ducks.forEach((e, i) => { if (e !== d) { shade(PX[i], 954, 180); stand(e, PX[i], i % 2 ? 1000 : 960, 1.12); } }); X.globalAlpha = 1; }
  }
  const tray = () => TOOLS.forEach((n, i) => bubble('t_' + n, TX(i), 972, 78, D.tool === n, 'b_' + n, () => choose(n)));
  function dyes() { [...DYE, 'rain'].forEach((c, i) => bubble('c_' + i, 1610 + i % 3 * 112, 232 + (i / 3 | 0) * 112, 48, D.dye === c, (x, y, r) => { if (c === 'rain') RAIN.forEach((e, j) => { X.fillStyle = e; X.beginPath(); X.moveTo(x, y); X.arc(x, y, r * .74, j / 6 * TAU, (j + 1) / 6 * TAU + .02); X.fill(); }); else { X.fillStyle = c; X.beginPath(); X.arc(x, y, r * .74, 0, TAU); X.fill(); X.strokeStyle = 'rgba(255,255,255,.7)'; X.lineWidth = 5; X.beginPath(); X.arc(x, y, r * .5, 3.5, 4.6); X.stroke(); } }, () => { D.dye = c; AU.play('pick'); D.did = false; D.t = now - .3; })); }
  function card(c, x, y, r, k, w = 1) { if (k <= 0) return; X.save(); X.translate(x, y); X.rotate(r); X.scale(k * w, k * w); X.shadowColor = 'rgba(90,40,70,.4)'; X.shadowBlur = 24; X.shadowOffsetY = 10; X.fillStyle = '#fff'; X.beginPath(); X.roundRect(-240, -262, 480, 580, 22); X.fill(); X.shadowColor = 'transparent'; X.save(); X.beginPath(); X.roundRect(-210, -232, 420, 460, 12); X.clip(); X.drawImage(c, -210, -232); X.restore(); X.restore(); }
  function sSalon() {
    const dt = Math.min(.05, now - (D.last || now)); D.last = now; const P = D.ph; tick(dt); const p = D.ph;
    if (p === 'pick') {
      bg(1); const left = D.ducks.filter(d => !d.done); D.ducks.forEach((d, i) => { const y = i % 2 ? 1000 : 960, w = now - (D.wob[i] || -9), hop = w < .5 ? Math.sin(w / .5 * Math.PI) * 60 : 0; shade(PX[i], y - 6, 180); stand(d, PX[i], y - hop, 1.12, Math.sin(now * 1.8 + i) * .018, Math.sin(now * 2.6 + i) * .01); HIT.push({ id: 'd_' + i, x: PX[i], y: y - 210, r: 185, f: () => { if (d.done) { D.wob[i] = now; AU.ducks(2, .3, .9); burst(PX[i], y - 420, 9, 320, 'heart', { c: '#ff8fb4' }); } else pick(d); } });
        if (d.done) { X.save(); X.translate(PX[i] + 118, y - 130); X.rotate(.15); heartPath(X, 34 + 2 * Math.sin(now * 4)); X.lineJoin = 'round'; X.strokeStyle = '#fff'; X.lineWidth = 11; X.stroke(); X.fillStyle = '#ff6f9c'; X.fill(); X.restore(); } });
      girl(255, 1010, 800, { acts: ['wave', 'idle', 'wave'] }); const n = left[0]; if (n) hint(PX[D.ducks.indexOf(n)] + 10, 760, D.did ? 5 : 1.6);
      if (left.length < 4) nextBtn('b_award', 1800, 130, 78, toShow); if (!left.length) toShow();
    } else if (p === 'chair') {
      bg(1); X.fillStyle = 'rgba(255,240,246,.55)'; X.fillRect(0, 0, VW, VH); const u = back(cl((now - D.t) / .45)); X.save(); X.translate(960, 560); X.scale(u, u); X.translate(-960, -560); const w = k => 1 + .02 * Math.sin(now * 4 + k); shade(800, 890, 210); shade(1450, 890, 210); horse(830, 510, 1.12 * w(0)); { const s = 1.24 * w(2); X.save(); X.translate(1450, 535); X.scale(s, s); X.drawImage(A.b_car, -A.b_car.width / 2, -A.b_car.height / 2); X.restore(); } X.restore(); girl(300, 1010, 850, { acts: ['wave', 'idle'] }); stand(D.cur, 1125, 1010, .6, Math.sin(now * 4) * .04);
      HIT.push({ id: 'k_horse', x: 800, y: 560, r: 290, f: () => sit('horse') }, { id: 'k_car', x: 1450, y: 560, r: 290, f: () => sit('car') }); hint(now % 4 < 2 ? 800 : 1450, 560, 1.8);
    } else if (p === 'show' || p === 'end') show(p);
    else {
      seated(dt); girl(290, 1000, 850); const d = D.cur, live = p === 'wash' || p === 'rinse' || p === 'dry' || p === 'style';
      if (live) {
        if (p === 'style') { tray(); if (D.tool === 'roller') dyes(); if (Object.keys(D.used).length >= 2) nextBtn('bow_pink', 1770, 790, 86, toDeco, now - idleAt > 6); } else bubble('t_' + D.tool, 960, 972, 88, true, 'b_' + D.tool, () => { D.did = false; D.t = now - .3; AU.play('pick'); AU.say('b_' + VO[D.tool]); });
        if (p === 'wash' && d.foam.length >= 18) { nextBtn('b_shower', 1770, 790, 86, toRinse, now - idleAt > 4); hint(1750, 780, 5); } drawFX(); if (PT.down && D.drag) hold(D.tool, PT.x, PT.y, 1, 1); else if (!(p === 'wash' && d.foam.length >= 18 && D.did)) demo();
        HIT.push({ id: 'beak', low: 1, x: L2S(138, 160)[0], y: L2S(138, 160)[1], r: 1, f: null });
      } else if (p === 'deco') {
        DECO.forEach((n, i) => { const on = d.deco.some(e => e.n === n); bubble('u_' + n, 330 + i * 158, 972, 72, on, n, null); }); nextBtn('hand_mirror', 1770, 760, 92, toMirror, D.did && now - idleAt > 4); drawFX(); const g = D.drag; if (g && g.n) { X.globalAlpha = .95; img(X, g.n, PT.x, PT.y - 20, DH(g.n) * S0); X.globalAlpha = 1; }
        else if (!PT.down && !TR && (!D.did || now - idleAt > 5) && now - D.t > .5) { const u = (now - D.t - .5) % 3, k = ease(cl((u - .3) / 1.1)), t = L2S(208, 46), x = lerp(330, t[0], k), y = lerp(960, t[1], k), al = Math.min(cl(u / .2), cl((2.8 - u) / .3)); X.globalAlpha = al; img(X, 'bow_pink', x, y, 58 * S0, .3 * k); at('pointer', x + 74, y + 92, 200); X.globalAlpha = 1; }
      } else if (p === 'mirror') {
        const u = now - D.t; X.fillStyle = `rgba(90,40,80,${.4 * cl(u / .4)})`; X.fillRect(0, 0, VW, VH); if (u < .25) { X.fillStyle = `rgba(255,255,255,${1 - u / .25})`; X.fillRect(0, 0, VW, VH); } card(D.before, 560, 440, -.07, back(cl((u - .25) / .45)), .92); card(D.after, 1250, 460, .05, back(cl((u - .75) / .5)) * (1 + .012 * Math.sin(now * 3)), 1.12);
        if (u > .8) { X.save(); X.translate(893 + Math.sin(now * 5) * 8, 450); X.lineCap = X.lineJoin = 'round'; for (const [c, w] of [['#fff', 44], ['#ff7fa8', 24]]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.moveTo(-44, 0); X.lineTo(40, 0); X.moveTo(8, -34); X.lineTo(44, 0); X.lineTo(8, 34); X.stroke(); } X.restore(); }
        drawFX(); if (u > 2.1) { const left = D.ducks.filter(e => !e.done); if (left.length) { nextBtn(pic(left[0]), 1130, 950, 92, nextDuck, true); nextBtn('b_award', 1420, 950, 80, toShow); hint(1120, 930, 5); } else { nextBtn('b_award', 1250, 950, 96, toShow, true); hint(1240, 930, 5); } }
      }
      if (p === 'sit') drawFX();
    }
    if (p === 'pick' || p === 'chair') drawFX(); if (p !== 'mirror' && p !== 'end') button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('map'); });
  }
  function show(p) {
    bg(1); const u = now - D.t, n = D.L.length, xs = { 1: [560], 2: [560, 1370], 3: [330, 660, 1290], 4: [330, 660, 1290, 1620] }[n], e0 = n * .9 + 2.6;
    X.save(); X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = Math.sin(now * .9 + i * 2.1) * .3; X.save(); X.translate(480 + i * 480, -60); X.rotate(a); const g = X.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, 'rgba(255,240,170,.3)'); g.addColorStop(1, 'rgba(255,240,170,0)'); X.fillStyle = g; X.beginPath(); X.moveTo(-26, 0); X.lineTo(26, 0); X.lineTo(210, 1100); X.lineTo(-210, 1100); X.fill(); X.restore(); } X.restore();
    D.L.forEach((m, i) => { const a = cl((u - .3 - i * .9) / .85), x = lerp(xs[i] < 960 ? -300 : 2220, xs[i], ease(a)), mv = a < 1 ? Math.abs(Math.sin(a * Math.PI * 4)) * 56 : 0, h = now - m.hop, j = h < .5 ? Math.sin(h / .5 * Math.PI) * 90 : a < 1 ? 0 : Math.abs(Math.sin(now * 3.4 + i)) * 14; if (a >= 1 && !m.in) { m.in = 1; m.hop = now; AU.ducks(3, .4, .9); AU.play('ding'); burst(xs[i], 480, 16, 520); } shade(x, 944, 180 - j * .5); stand(m.d, x, 950 - mv - j, 1.12, a < 1 ? Math.sin(a * 24) * .06 : Math.sin(now * 3 + i) * .03); if (a >= 1) HIT.push({ id: 'd_' + i, x, y: 720, r: 170, f: () => { m.hop = now; AU.ducks(2, .3, 1); burst(x, 470, 12, 460, 'heart', { c: '#ff8fb4' }); } }); });
    girl(n < 3 ? 965 : 970, 1015, 900, { acts: ['dance', 'jump', 'wave', 'dance'] }); if (Math.random() < .16) add({ x: rnd(VW), y: -20, k: 'petal', vx: rnd(-30, 30), vy: rnd(110, 210), g: 20, r: rnd(8, 13), c: pickOne(DYE), life: 4.5 });
    if (p === 'show' && u > e0) { D.ph = 'end'; D.e = now; AU.play('stamp'); G.award++; try { localStorage.setItem('duckpark_salon', G.award); } catch (e) {} AU.ducks(12, 1, .9, true); later(.8, () => AU.say('b_award')); burst(575, 260, 28, 800); } drawFX();
    if (p === 'end') { const v = now - D.e; at('b_award', 575, 250, 380 * lerp(2.2, 1, ease(cl(v / .22))), Math.sin(now * 2) * .04); if (v > 1.3) { button('again', 1590, 130, 70, '#ff9fc0', () => { AU.play('magic'); fresh(); }); button('home', 1780, 130, 70, '#7ccf72', () => { AU.play('pop'); go('map'); }, true); } }
  }
  SCN.salon = sSalon; OPEN.salon = 'salon';
  const isB = (x, y) => HIT.some(q => q.f && Math.hypot(x - q.x, y - q.y) < q.r);
  function drop(n, x, y) { const d = D.cur; let [a, b] = S2L(x, y); if (n[0] === 'c') { d.deco = d.deco.filter(e => e.n[0] !== 'c'); a = 138; b = n === 'crown_flower' ? 74 : 52; } d.deco.push({ n, x: a, y: b, t: now, r: n[0] === 'c' ? 0 : cl((a - 138) / 260, -.5, .5) }); if (d.deco.length > 16) d.deco.shift(); D.did = true; AU.play('stamp'); const q = L2S(a, b); burst(q[0], q[1], 10, 340); react(pickOne(['p04', 'p06', 'p00']), .9); }
  const SPOTD = [[208, 46], [66, 48], [138, 22], [232, 96], [44, 96], [100, 30], [176, 30]];
  INP.salon = {
    down(x, y) {
      const p = D.ph; if (p === 'deco') { const h = HIT.find(q => q.id.startsWith('u_') && Math.hypot(x - q.x, y - q.y) < q.r); if (h) { D.drag = { n: h.id.slice(2), x0: x, y0: y }; press = { id: h.id, t: now }; AU.play('pick'); return true; } if (isB(x, y)) return false; const d = D.cur, [a, b] = S2L(x, y), i = d.deco.findIndex(e => Math.hypot(e.x - a, e.y - (e.n[0] === 'c' ? 34 : 0) - b) < 34); if (i >= 0) { const e = d.deco.splice(i, 1)[0]; D.drag = { n: e.n, x0: x, y0: y, old: e }; AU.play('pick'); return true; } return false; }
      if (!['wash', 'rinse', 'dry', 'style'].includes(p) || isB(x, y)) return false; const [a, b] = S2L(x, y); if (a < -190 || a > 470 || b > 400) return false; D.drag = { x, y }; if (Math.hypot(a - 138, b - 160) < 44 && now - (D.tk || 0) > 1.2 && (p === 'style')) { D.tk = now; AU.ducks(1, .1, .9); face(3, .5); }
      if (D.tool === 'scissors') { cutLine([a - 24, b], [a + 24, b]); D.did = true; } return true;
    },
    move(x, y) { const g = D.drag; if (!g || g.n || D.tool !== 'scissors' || D.ph !== 'style') return; const a = S2L(g.x, g.y), b = S2L(x, y); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 5) { cutLine(a, b); D.did = true; g.x = x; g.y = y; } },
    up(x, y) { const g = D.drag; D.drag = null; if (!g || !g.n || D.ph !== 'deco') return; if (Math.hypot(x - g.x0, y - g.y0) < 26) { if (g.old) { AU.play('pop'); return; } const f = SPOTD.find(q => !D.cur.deco.some(e => Math.hypot(e.x - q[0], e.y - q[1]) < 24)) || [rnd(50, 226), rnd(20, 90)]; drop(g.n, ...L2S(...f)); } else { const [a, b] = S2L(x, y - 20); if (a > -170 && a < 450 && b > -170 && b < 330 && y < 890) drop(g.n, x, y - 20); else AU.play('pop'); } }
  };
  G.enter = n => { if (n === 'salon') fresh(); };
  G.t = { L2S, S2L, TX, DEMO }; return G;
})();
