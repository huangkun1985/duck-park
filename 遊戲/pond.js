// 森林魚塘：揀魚網 pick → 落水撈 scoop → 睇桶仔 look → 砌石仔 stone → 過河 cross → 放返屋企 free → 大魚跳 big → end
// 水入面嘅嘢罩一層水色；人企水＝畫完成個人再用背景蓋返水面以下。網：身 → 水面 → 網 → 長柄 → 拳頭
const POND = (() => {
  const G = { award: 0, s: null }; try { G.award = +localStorage.getItem('duckpark_pond') || 0; } catch (e) {}
  const INK = '#5c3b28', NETS = ['net_heart', 'net_duck', 'net_star'], NX = [830, 1180, 1530], SCL = [1, 1.122, 1.26, 1.335, 1.498, 1.682, 1.888, 2], BK = [1715, 1048, 300];
  let D = null; const say = n => AU.say('n_' + n), idle0 = () => now - idleAt > 1;
  const phase = p => { D.ph = p; D.t = now; D.did = false; D.voT = now; D.show = now; idleAt = now; };
  const PADS = () => [[300, 660, 1, 1, 1], [850, 505, .82, 0, 1], [1335, 560, .9, 0, -1], [1130, 850, 1.05, 0, 1]].map(([x, y, s, f, m]) => ({ x, y, s, f, m, vx: 0, vy: 0, hx: x, hy: y }));
  function fresh() { D = G.s = { ph: 'pick', t: now, voT: now, show: now, net: 0, rip: [], spl: [], fly: [], pads: PADS(), an: [], got: [], gx: 620, gy: 700, gm: 1, N: [1015, 640], to: [1015, 640], side: 1, last: now, taps: 0 }; later(.7, () => D.ph === 'pick' && say('net')); }

  // ---------- 畫嘢 ----------
  const pic = (n, x, y, s, r = 0, ax = .5, ay = .5, fx = 1) => { const i = A['n_' + n]; X.save(); X.translate(x, y); X.rotate(r); X.scale(s * fx, s); X.drawImage(i, -i.width * ax, -i.height * ay); X.restore(); };
  const bg = () => X.drawImage(A.bg_pond, 0, 0, VW, VH), shade = (x, y, w, al = .22, k = .2) => { X.fillStyle = `rgba(50,80,60,${al})`; X.beginPath(); X.ellipse(x, y, w, w * k, 0, 0, TAU); X.fill(); };
  const wet = {}; function under(n, x, y, s, r = 0, fx = 1, al = .93) { if (!wet[n]) { const i = A['n_' + n], q = wet[n] = mk(i.width, i.height), g = q.getContext('2d'); g.drawImage(i, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(190,232,246,.32)'; g.fillRect(0, 0, 999, 999); } const i = wet[n]; shade(x + 10, y + i.height * s * .62, i.width * s * .38, .15 * al); X.save(); X.globalAlpha = al; X.translate(x, y); X.rotate(r); X.scale(s * fx, s); X.drawImage(i, -i.width / 2, -i.height / 2); X.restore(); }
  const rings = (x, y, w, n = 3, al = .85, part = 0) => { X.save(); if (part) { X.beginPath(); X.rect(0, part < 0 ? 0 : y, VW, part < 0 ? y : VH); X.clip(); } X.lineCap = 'round'; for (let i = 0; i < n; i++) for (const [a, b] of [[.15, 1.35], [1.8, 2.95], [3.5, 4.7], [5, 6]]) { const q = w * (1 + i * .38 + .05 * Math.sin(now * 3 - i)); X.strokeStyle = `rgba(255,255,255,${al * (1 - i / n * .75)})`; X.lineWidth = 6 - i * 1.2; X.beginPath(); X.ellipse(x, y, q, q * .27, 0, a + i * .3, b + i * .3); X.stroke(); } X.restore(); };
  const rip = (x, y, w = 110) => { D.rip.push({ x, y, w, t: now }); if (D.rip.length > 26) D.rip.shift(); };
  function drawRip() { D.rip = D.rip.filter(q => now - q.t < 1.3); X.lineCap = 'round'; for (const q of D.rip) for (const o of [0, .22]) { const u = (now - q.t - o) / 1.05; if (u <= 0 || u >= 1) continue; const w = q.w * (.25 + u); X.strokeStyle = `rgba(255,255,255,${.75 * (1 - u)})`; X.lineWidth = 6 * (1 - u) + 1.5; X.beginPath(); X.ellipse(q.x, q.y, w, w * .3, 0, 0, TAU); X.stroke(); } }
  function splash(x, y, k = 1, v = 1) { D.spl.push({ x, y, k, t: now }); rip(x, y, 190 * k); for (let i = 0; i < 16 * k; i++) { const a = rnd(-2.6, -.54), s = rnd(260, 620) * Math.sqrt(k); add({ x: x + Math.cos(a) * 60 * k, y: y - 10, k: 'drop', vx: Math.cos(a) * s * .7, vy: Math.sin(a) * s, g: 1100, r: rnd(5, 11), life: rnd(.6, .95) }); } if (v) AU.fx(k > 1.1 ? 'n_plop' : 'n_splash', .9 * v, rnd(.92, 1.1)); }
  function drawSpl() { D.spl = D.spl.filter(q => now - q.t < .55); for (const q of D.spl) { const u = (now - q.t) / .55, s = q.k * lerp(.35, 1.05, back(cl(u * 2.2))); X.globalAlpha = cl((1 - u) * 2.4); pic('splash', q.x, q.y + 26 * q.k, s, 0, .5, .82); X.globalAlpha = 1; } }
  const ring = (x, y, r, k = 1) => { X.save(); X.setLineDash([22, 22]); X.lineDashOffset = -now * 40; for (const [w, c] of [[15, '#fff'], [8, '#ff6f9c']]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.ellipse(x, y, r, r * k, 0, 0, TAU); X.stroke(); } X.restore(); };
  const ptr = (x, y, tap = 0) => { const k = 1 - .1 * tap; at('pointer', x + 74 * k, y + 92 * k + (1 - tap) * 22, 210 * k); };
  const duck = (i, x, y, h, f = 1, r = 0) => { const im = A['b_d' + (i + 1) + '_' + f], s = h / 700; X.save(); X.translate(x, y); X.rotate(r); X.drawImage(im, -im.width * s / 2, -752 * s, im.width * s, im.height * s); X.restore(); };
  const pal = (i, x, y, h) => { const w = now - ((D.wob || (D.wob = {}))[i] || -9), j = w < .5 ? Math.sin(w / .5 * Math.PI) * 60 : 0; shade(x, y - 4, h * .3); duck(i, x, y - j, h, j ? 2 : 1); HIT.push({ id: 'p_' + i, x, y: y - h * .5, r: h * .45, low: 1, f: () => { D.wob[i] = now; AU.ducks(2, .3, .9); burst(x, y - h, 6, 260, 'heart', { c: '#ff8fb4' }); } }); };
  const girl = (x, y, H, acts, sh = 1) => { if (acts && now - (GS.actAt || 0) > 3) setAct(pickOne(acts)); GS.pose = null; if (sh) shade(x, y - 8, H * .15); puppet(x, y, H, { shadow: 'rgba(0,0,0,0)' }); };
  const pad = p => { const b = Math.sin(now * 1.3 + p.hx) * 3; shade(p.x, p.y + 60 * p.s, 118 * p.s, .15, .3); pic(p.f ? 'lily' : 'lily2', p.x, p.y + b, p.s, 0, .5, .5, p.m); };
  // 桶：L＝[圖, x, y（桶圖座標）, 大細, 轉, 左右]，水面以下俾桶邊遮住
  function bucket(x, y, h, L, sh = 1) { const s = h / 243, x0 = x - 121 * s, y0 = y - h; if (sh) shade(x, y - 8, h * .44); X.drawImage(A.n_bucket, x0, y0, 243 * s, h); X.save(); X.beginPath(); X.rect(x0 - 600, y0 - 900, 243 * s + 1200, 900 + 42 * s); X.ellipse(x0 + 122 * s, y0 + 42 * s, 93 * s, 25 * s, 0, 0, Math.PI); X.clip(); for (const [n, a, b, k, r, f] of L) pic(n, x0 + a * s, y0 + b * s, k * s, r || 0, .5, .5, f || 1); X.restore(); return [x0, y0, s]; }

  // ---------- 揸網 ----------
  const HK = { on: 0, q: [] }, hk = HOOK.draw; HOOK.draw = (g, n, m, r) => { if (HK.on && /^hand_/.test(n)) { HK.q.push([n, m, r]); return true; } return hk(g, n, m, r); };
  function armTo(k, to) {                                                // 拳頭中心（唔係手腕）去到 to（身體座標）
    const d = k === 'R' ? 'a' : 'b', id = 'hand_fist_' + d, w = A[id].width / SC, pv = P.hand[id], o = [((d === 'b' ? 98 : w - 98) - pv[0]) * ARM_S, (150 - pv[1]) * ARM_S]; let t = to, a = 0, e = 0;
    for (let i = 0; i < 7; i++) { [a, e] = reach(k, t); const r = (a + e * .75) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); t = [to[0] - (o[0] * c - o[1] * s), to[1] - (o[0] * s + o[1] * c)]; } return [a, e];
  }
  function pole(x0, y0, x1, y1, w) { X.save(); X.lineCap = 'round'; for (const [c, q] of [[INK, w], ['#eef0ee', w * .72]]) { X.strokeStyle = c; X.lineWidth = q; X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke(); } const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L * w * .16, ny = (x1 - x0) / L * w * .16, f = nx + ny > 0 ? 1 : -1; X.strokeStyle = '#b9c2c6'; X.lineWidth = w * .2; X.beginPath(); X.moveTo(x0 + nx * f, y0 + ny * f); X.lineTo(x1 + nx * f, y1 + ny * f); X.stroke(); X.restore(); }
  function netAt(n, x0, y0, x, y, s, inside) { const a = Math.atan2(y - y0, x - x0), i = A['n_' + n], d = (i.height * .6 - 3) * s; pic(n, x, y, s, a + Math.PI / 2, .5, .4); if (inside) inside(); if (Math.hypot(x - x0, y - y0) > d) pole(x0, y0, x - Math.cos(a) * d, y - Math.sin(a) * d, 15 * s); }
  function wade(x, wl, H, N, o = {}) {                                    // wl＝水面高度，N＝網心
    const feet = wl + .09 * H, Z = H * .88 / 2286, hipY = feet - 379 * Z, C = [x, feet - .29 * H], dx = N[0] - C[0], dy = N[1] - C[1], L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L], k = H / 600, m = D.gm, body = p => [270 + (p[0] - x) / (.78 * Z), 218 + ((p[1] - hipY) / Z + 792) / .78];
    const g1 = [C[0] - u[0] * 46 * k, C[1] - u[1] * 46 * k], g2 = [C[0] + u[0] * 84 * k, C[1] + u[1] * 84 * k], mix = q => [lerp(g1[0], g2[0], q), lerp(g1[1], g2[1], q)], q = (m + 1) / 2, ps = { bodyY: 0, body: 0, headR: Math.sin(now * 1.7) * 1.5 + m * 3, hairR: 4 + (o.v || 0) * 8, hairL: -4 + (o.v || 0) * 8, flap: 10 + Math.sin(now * 3) * 4, skirt: (o.v || 0) * 2 };
    [ps.shL, ps.elL] = armTo('L', body(mix(q))); [ps.shR, ps.elR] = armTo('R', body(mix(1 - q)));
    const wx = Math.round(x - .3 * H), wy = Math.round(wl - .04 * H), ww = Math.round(.6 * H), wh = Math.round(.28 * H), W0 = wade.c || (wade.c = mk(420, 200)), wg = W0.getContext('2d'); wg.globalCompositeOperation = 'copy'; wg.drawImage(cv, wx, wy, ww, wh, 0, 0, ww, wh);      // 影低人未企落去嗰忽水
    rings(x, wl + 4, .2 * H, 3, .85, -1); const hh = HOOK.hand, kh = GS.hold; HOOK.hand = () => 'fist'; GS.hold = null; HK.on = 1; HK.q = []; GS.pose = ps; lastPose = null; P0.from = null; P0.act = st.act; puppet(x, feet, H, { shadow: 'rgba(0,0,0,0)' }); GS.pose = null; HOOK.hand = hh; GS.hold = kh; HK.on = 0; lastPose = null;
    X.save(); X.beginPath(); X.moveTo(x - .28 * H, wl); X.ellipse(x, wl, .28 * H, .028 * H, 0, Math.PI, 0, true); X.lineTo(x + .28 * H, wl + .22 * H); X.lineTo(x - .28 * H, wl + .22 * H); X.closePath(); X.clip(); X.globalAlpha = .62; X.drawImage(W0, 0, 0, ww, wh, wx, wy, ww, wh); X.restore(); rings(x, wl + 4, .2 * H, 3, .85, 1);
    netAt(NETS[D.net], g1[0] - u[0] * 44 * k, g1[1] - u[1] * 44 * k, N[0], N[1], o.s || 1.2, o.inside); X.save(); for (const [n, M, r] of HK.q) draw0(X, n, M, ...r); X.restore();
  }

  // ---------- 小動物 ----------
  const KIND = { gold: { s: .85, sp: 60 }, blue: { s: .8, sp: 120 }, tad: { s: .55, sp: 70 }, shrimp: { s: .75, sp: 45 }, turtle: { s: .85, sp: 26 }, frog: { s: .8 }, snail: { s: .7 } };
  const ZONE = [230, 1420, 580, 880], rz = () => [rnd(ZONE[0], ZONE[1]), rnd(ZONE[2], ZONE[3])];
  function stock() { const mkA = (n, x, y, o) => ({ n, x, y, d: -1, to: null, hit: 0, ph: rnd(TAU), t: -9, ...o }); D.an = [mkA('gold', 300, 660, { hide: 0 }), mkA('turtle', 1130, 850, { hide: 3 }), mkA('blue', 1230, 720), mkA('tad', 440, 850), mkA('tad', 530, 890, { lead: 3 }), mkA('tad', 400, 900, { lead: 3 }), mkA('shrimp', 960, 730), mkA('frog', 1335, 540, { on: 2 }), mkA('snail', 760, 878)]; }
  function swim(a, dt) {
    if (a.hop) { const u = (now - a.hop.t) / a.hop.d, k = cl(u); a.x = lerp(a.hop.a[0], a.hop.b[0], k); a.y = lerp(a.hop.a[1], a.hop.b[1], k); a.z = Math.sin(k * Math.PI) * a.hop.h; if (u >= 1) { a.hop = null; a.z = 0; if (a.n === 'frog') rip(a.x, a.y + 30, 120); } return; }
    if (a.n === 'frog') { const p = D.pads[a.on]; a.x = p.x; a.y = p.y - 20; return; } if (a.n === 'snail') return;
    if (a.hide !== undefined) { const p = D.pads[a.hide]; if (Math.hypot(p.x - a.x, p.y - a.y) > 95) { a.hide = undefined; AU.play('ding'); burst(a.x, a.y - 30, 8, 300, 'spark'); } else return; }
    if (a.lead) { const b = D.an.find(q => q.n === 'tad' && !q.lead); if (b) { const i = D.an.indexOf(a) % 2; a.x = lerp(a.x, b.x + (b.d < 0 ? 95 : -95), dt * 1.6); a.y = lerp(a.y, b.y + (i ? 46 : -34), dt * 1.6); a.d = b.d; } return; }
    if (now < (a.stop || 0)) return; if (!a.to || Math.hypot(a.to[0] - a.x, a.to[1] - a.y) < 20) a.to = rz(); const dx = a.to[0] - a.x, dy = a.to[1] - a.y, L = Math.hypot(dx, dy) || 1, v = KIND[a.n].sp * (now < (a.dash || 0) ? 6 : 1) * dt; a.x += dx / L * v; a.y += dy / L * v; if (Math.abs(dx) > 12) a.d = dx < 0 ? -1 : 1;
  }
  function animal(a) { const k = KIND[a.n], w = Math.sin(now * (now < (a.dash || 0) ? 16 : 5) + a.ph), fx = a.d < 0 ? 1 : -1; if (a.n === 'frog') { const j = a.hop, z = a.z || 0; if (j) shade(a.x, a.y + 40, 50, .16); pic(j ? 'frog_j' : 'frog', a.x, a.y + 34 - z, k.s, 0, .5, 1); } else if (a.n === 'snail') pic(now < (a.shy || 0) ? 'snail_h' : 'snail', a.x, a.y - 20, k.s, 0, .5, 1, fx); else if (a.n === 'turtle') under(now < (a.shy || 0) ? 'turtle_h' : 'turtle', a.x, a.y, k.s, w * .04, fx); else under(a.n, a.x, a.y - (a.z || 0), k.s, w * (a.n === 'shrimp' ? .06 : .09) * fx, fx); }

  // ---------- 1 揀網 ----------
  function pick() {
    const c = D.pk, u = c ? now - c.t : 0; bg(); D.pads.forEach(p => p.x > 400 && p.y < 600 && pad(p)); drawRip();
    if (!c) {
      NETS.forEach((n, i) => { shade(NX[i], 1034, 46, .25); netAt(n, NX[i], 1030, NX[i] + Math.sin(now * 1.6 + i) * 6, 655, 1.2); HIT.push({ id: 'k_' + i, x: NX[i], y: 690, r: 185, f: () => { if (D.pk) return; D.net = i; D.pk = { t: now, i }; AU.play('magic'); burst(NX[i], 640, 16, 460); setAct('jump'); } }); });
      [660, 1005, 1355].forEach((x, i) => pal(i, x, 1048, 210)); girl(380, 1044, 780, ['wave', 'idle', 'jump']); if (!PT.down && !TR && now - D.t > 1 && idle0()) { const q = (now - D.t - 1) / 1.2, i = Math.floor(q) % 3, k = q % 1; ring(NX[i], 655, 185); ptr(NX[i], 665, cl(1 - Math.abs(k - .5) * 5)); } return;
    }
    const k = cl((u - .3) / .8), z = ease(k), x = lerp(380, D.gx, z), H = lerp(780, 600 * dep(D.gy), z); NETS.forEach((n, i) => { if (i !== c.i && u < .4) { X.globalAlpha = 1 - u / .4; netAt(n, NX[i], 1030, NX[i], 655, 1.2); X.globalAlpha = 1; } }); [660, 1005, 1355].forEach((q, i) => pal(i, q, 1048, 210));
    if (u < 1.1) { girl(x, lerp(1044, D.gy + .09 * H, z) - Math.sin(k * Math.PI) * 190, H, null, 0); const a = lerp(NX[c.i], D.N[0], z), b = lerp(655, D.N[1], z), an = Math.atan2(lerp(375, -45, z), lerp(0, -385, z)), l = lerp(375, 395, z); netAt(NETS[c.i], a + Math.cos(an) * l, b + Math.sin(an) * l, a, b, 1.2); }
    else { splash(D.gx, D.gy + 10, 1.05); setAct('idle'); react('p00', 1); D.pk = null; stock(); phase('scoop'); later(.6, () => D.ph === 'scoop' && say('scoop')); wade(D.gx, D.gy, 600 * dep(D.gy), D.N); }
  }
  const dep = y => lerp(.88, 1.06, cl((y - 640) / 150));

  // ---------- 2 撈 ----------
  function scoop(dt, idle) {
    bg(); const N = D.N, o = [N[0], N[1]], L = D.lift; let hx = D.to[0], hy = D.to[1]; if (L) { const u = now - L.t; hy = L.y - 95 * ease(cl(u / .3)); hx = L.x; if (u > .95 && !L.q) { L.q = 1; L.list.forEach((a, i) => toss(a, i)); } if (u > 1.25) { D.lift = null; D.to = [L.x, Math.max(560, L.y)]; } }
    const f = 1 - Math.exp(-dt * 13); N[0] = lerp(N[0], hx, f); N[1] = lerp(N[1], hy, f); const sp = Math.hypot(N[0] - o[0], N[1] - o[1]) / Math.max(dt, .001);
    if (D.side > 0 ? N[0] < 700 : N[0] > 1220) D.side = -D.side; const tx = cl(N[0] - D.side * 395, 250, 1640), ty = cl(N[1] + 60, 640, 755), g = 1 - Math.exp(-dt * (Math.abs(N[0] - D.gx) < 300 ? 9 : 3.4)), gx = D.gx; D.gx = lerp(D.gx, tx, g); D.gy = lerp(D.gy, ty, g); D.gm = lerp(D.gm, cl((N[0] - D.gx) / 130, -1, 1), 1 - Math.exp(-dt * 10)); const gv = (D.gx - gx) / Math.max(dt, .001); if (Math.abs(gv) > 90 && now - (D.wt || 0) > .28) { D.wt = now; rip(D.gx, D.gy + 14, 150); AU.fx('n_drop', .25, rnd(.7, .95)); }
    if (!L && sp > 150 && now - (D.rt || 0) > .13) { D.rt = now; rip(N[0], N[1] + 60, 130); if (now - (D.sw || 0) > .55) { D.sw = now; AU.fx('n_splash', .22, rnd(1.1, 1.4)); } }
    for (const p of D.pads) { const dx = p.x - N[0], dy = (p.y - N[1]) * 1.4, d = Math.hypot(dx, dy) || 1; if (!L && d < 190 && D.did) { p.vx += dx / d * (190 - d) * 16 * dt; p.vy += dy / d * (190 - d) * 9 * dt; } const ex = p.x - D.gx, ey = (p.y - D.gy - 40) * 1.6, e = Math.hypot(ex, ey) || 1; if (e < 230) { p.vx += ex / e * (230 - e) * 9 * dt; p.vy += ey / e * (230 - e) * 5 * dt; } p.vx *= 1 - 2.6 * dt; p.vy *= 1 - 2.6 * dt; p.x = cl(p.x + p.vx * dt * 6, 130, 1470); p.y = cl(p.y + p.vy * dt * 6, 500, 885); }
    D.an.forEach(a => swim(a, dt)); if (!L && D.did) touch(N, dt);
    rings(760, 912, 92, 2, .5); pic('stoneB', 760, 884, .62); const top = a => a.n === 'frog' || a.n === 'snail'; D.an.filter(a => !top(a)).forEach(animal); D.pads.forEach(pad); drawRip(); D.an.filter(top).forEach(animal);
    drawSpl(); wade(D.gx, D.gy, 600 * dep(D.gy), N, { v: cl(gv / 400, -1, 1), inside: L && !L.q ? () => L.list.forEach((a, i) => { const w = Math.sin(now * 17 + i * 2); pic(a.n === 'turtle' ? 'turtle_h' : a.n, N[0] + (i - (L.list.length - 1) / 2) * 62, N[1] + (i % 2) * 40 - Math.abs(w) * 12, KIND[a.n].s * .84, w * .16); }) : 0 });
    if (L && !L.q && Math.random() < .4) add({ x: N[0] + rnd(-90, 90), y: N[1] + 110, k: 'drop', vy: 60, g: 900, r: rnd(5, 9), life: .5 });
    const j = Math.max(0, 1 - (now - (D.bj || -9)) * 4); bucket(BK[0], BK[1], BK[2] * (1 + .05 * j), peek()); D.fly = D.fly.filter(q => { const u = (now - q.t) / .7; if (u < 0) return true; if (u >= 1) { D.got.push(q.n); D.bj = now; AU.fx('n_drop', .9, SCL[Math.min(7, D.got.length)]); burst(BK[0], BK[1] - 290, 10, 380, 'drop', { r: 8 }); return false; } pic(q.n === 'frog' ? 'frog_j' : q.n, lerp(q.x, BK[0], u), lerp(q.y, BK[1] - 270, u) - Math.sin(u * Math.PI) * 260, lerp(KIND[q.n].s * .84, .6, u), u * 5); return true; });
    const n = new Set(D.got).size; hearts(n, 7); if (n >= 7 && !D.fly.length && !D.done) { D.done = 1; AU.play('cheer'); AU.ducks(8, .6, .8); later(1.3, toLook); } else if (n >= 4 && !D.done) nextBtn('n_bucket', 1780, 145, 92, () => { D.done = 1; AU.play('magic'); toLook(); }, idle > 5);
    if (!D.done && !L && !PT.down && !TR && now - D.t > .5 && (!D.did || idle > 5)) { const a = D.an.find(a => a.n === 'blue') || D.an.find(a => a.n !== 'tad' || !a.lead); if (a) { const A0 = D.did ? N : [N[0], N[1]], q = ((now - Math.max(D.show, D.did ? idleAt + 5 : 0)) % 2.6) / 2.6, z = ease(cl((q - .15) / .55)), x = lerp(A0[0], a.x, z), y = lerp(A0[1], a.y, z); ring(a.x, a.y - 14, 105); X.globalAlpha = cl(q * 8) * cl((1 - q) * 8); ptr(x, y, q > .12 ? 1 : 0); X.globalAlpha = 1; } }
    if (!D.done && idle > 9 && now - D.voT > 9) { D.voT = now; say(D.an.length && D.an.every(a => a.hide !== undefined) ? 'leaf' : 'scoop'); }
  }
  function touch(N, dt) {
    for (const a of [...D.an]) {
      if (a.hide !== undefined || a.hop || a.lead) continue; const y = a.n === 'frog' || a.n === 'snail' ? a.y - 50 : a.y, d = Math.hypot(a.x - N[0], y - N[1]), n = a.n;
      if (n === 'blue' && a.hit < 2 && d < 210 && now > (a.dash || 0) + .5) { a.hit++; a.dash = now + .42; const s = a.x < N[0] ? -1 : 1, x = a.x + s * 380; a.to = [x < 240 || x > 1420 ? a.x - s * 420 : x, cl(a.y + rnd(-130, 130), ZONE[2], ZONE[3])]; AU.play('whoosh'); rip(a.x, a.y, 130); if (a.hit === 1) say('slow'); continue; }
      if (d > 118) { if (n === 'snail') a.h = 0; continue; }
      if (n === 'shrimp' && a.hit < 1) { a.hit++; const s = a.x < 830 ? 1 : -1; a.d = -s; a.hop = { t: now, d: .45, a: [a.x, a.y], b: [a.x + s * 260, a.y - 10], h: 120 }; AU.play('pump'); splash(a.x, a.y, .55, .5); continue; }
      if (n === 'frog' && a.hit < 2) { a.hit++; const p = D.pads.map((q, i) => [i, Math.hypot(q.x - a.x, q.y - a.y)]).filter(q => q[0] !== a.on && q[1] > 200).sort((q, w) => q[1] - w[1])[0]; if (p) { a.on = p[0]; const q = D.pads[p[0]]; a.hop = { t: now, d: .65, a: [a.x, a.y], b: [q.x, q.y - 20], h: 170 }; AU.fx('n_frog', .8); rip(a.x, a.y + 30, 130); continue; } }
      if (n === 'snail') { if (!a.h) { AU.play('pick'); a.shy = now + 1; } a.h = (a.h || 0) + dt; if (a.h < .45) { a.x = 760 + Math.sin(now * 50) * 3; continue; } }
      if (n === 'turtle') a.shy = now + 9; const list = n === 'tad' ? D.an.filter(q => q.n === 'tad') : [a]; D.an = D.an.filter(q => !list.includes(q)); D.lift = { t: now, x: cl(N[0], 260, 1560), y: Math.max(N[1], 600), list }; splash(N[0], N[1] + 90, .8, .9); react(pickOne(['p00', 'p04', 'p06']), 1.4); burst(N[0], N[1] - 60, 12, 460); AU.play('ding'); D.c = (D.c || 0) + 1;
      if (n === 'frog') AU.fx('n_frog', 1); if (D.c === 1 || D.c === 4 || D.c === 7) later(.15, () => D.ph === 'scoop' && say('got')); if (D.c === 2 || (D.an.length && D.an.every(q => q.hide !== undefined))) later(2, () => D.ph === 'scoop' && D.an.some(q => q.hide !== undefined) && say('leaf')); return;
    }
  }
  function toss(a, i) { AU.play('whoosh'); D.fly.push({ n: a.n, x: D.N[0], y: D.N[1], t: now + i * .12 }); }
  const SEAT = { turtle: [58, 34, .4], frog: [122, 14, .46], snail: [186, 26, .4], gold: [84, 48, .36], tad: [128, 62, .34], shrimp: [160, 52, .36], blue: [108, 56, .36] }, ORD = ['turtle', 'frog', 'snail', 'gold', 'shrimp', 'blue', 'tad'];
  function peek() { const S = new Set(D.got); return ORD.filter(n => S.has(n)).map((n, i) => { const [x, y, k] = SEAT[n], a = (D.act || {})[n] || -9, u = (now - a) / .8, z = u < 1 ? Math.sin(cl(u) * Math.PI) : 0, big = u < 1, pose = n === 'frog' ? (big ? 'frog_j' : now % 5 < .8 ? 'frog_l' : 'frog') : n === 'turtle' ? ((now + 1) % 4 < 1.1 || (u >= 1 && u < 2) ? 'turtle_h' : 'turtle') : n === 'snail' ? (u < 1.4 ? 'snail_h' : 'snail') : n; return [pose, x, y + Math.sin(now * 2.2 + i * 1.7) * 2.5 - z * (n === 'snail' || n === 'turtle' ? 26 : 74), k, Math.sin(now * 3 + i) * .05 + (n === 'frog' || !big ? 0 : cl(u) * TAU * (n === 'gold' || n === 'blue' || n === 'shrimp' ? 1 : 0)), 1]; }); }

  // ---------- 3 睇桶仔 ----------
  function toLook() { if (D.ph !== 'scoop') return; for (const a of D.an) if (!D.got.includes(a.n)) a.free = 1; D.got = [...new Set([...D.got, ...D.fly.map(q => q.n)])]; D.fly = []; D.lift = null; D.act = {}; D.taps = 0; phase('look'); setAct('idle'); later(.5, () => D.ph === 'look' && say('look')); }
  function look(dt, idle) {
    bg(); D.pads.forEach(p => p.y < 760 && pad(p)); drawRip(); const u = ease(cl((now - D.t) / .7)), x = lerp(BK[0], 1010, u), y = lerp(BK[1], 1052, u), h = lerp(BK[2], 640, u); girl(330, 1040, 760, ['wave', 'idle', 'jump', 'dance']); [1500, 1650, 1800].forEach((q, i) => pal(i, q, 1030 - (i % 2) * 40, 230));
    const [x0, y0, s] = bucket(x, y, h, peek()); if (u >= 1) for (const n of D.got) { const [a, b] = SEAT[n]; HIT.push({ id: 'a_' + n, x: x0 + a * s, y: y0 + (b - 14) * s, r: 96, f: () => poke(n, x0 + a * s, y0 + (b - 20) * s) }); }
    if (u >= 1 && D.taps < 1 && !PT.down) { const n = D.got[Math.floor(now / 1.4) % D.got.length], [a, b] = SEAT[n]; ptr(x0 + a * s, y0 + (b - 10) * s, (now / 1.4) % 1 > .55 ? 1 : 0); }
    if (D.taps >= 3) nextBtn('n_stoneA', 1780, 145, 92, () => { AU.play('magic'); toStone(); }, D.taps >= 6 || idle > 4); if (idle > 9 && now - D.voT > 9 && D.taps < 3) { D.voT = now; say('look'); }
  }
  function poke(n, x, y) { if (now - (D.act[n] || -9) < .7) return; D.act[n] = now; D.taps++; D.did = true; burst(x, y - 60, 9, 360, 'heart', { c: '#ff8fb4' }); if (n === 'frog') AU.fx('n_frog', 1, rnd(.95, 1.15)); else if (n === 'snail' || n === 'turtle') AU.play('giggle'); else { AU.fx('n_splash', .7, rnd(1, 1.3)); burst(x, y, 12, 460, 'drop', { r: 9, g: 900 }); } later(.75, () => D.ph === 'look' && n !== 'snail' && n !== 'turtle' && AU.fx('n_drop', .7, rnd(.9, 1.2))); react(pickOne(['p04', 'p00', 'p06']), .9); }

  // ---------- 4 砌石仔 ----------
  const SL = [[540, 590], [790, 660], [1040, 725], [1290, 790], [1520, 875]].map(([x, y], i) => ({ x, y, s: .88 + i * .05, n: i % 2 ? 'stoneB' : 'stoneA', m: i > 2 ? -1 : 1 })), PILE = [[215, 985], [425, 1000], [635, 985], [845, 1000], [1055, 985]], WAIT = [[330, 512, 480], [215, 470, 170], [110, 495, 180], [45, 440, 160]];
  function toStone() { if (D.ph !== 'look') return; phase('stone'); D.st = SL.map((s, i) => ({ i, x: PILE[i][0], y: PILE[i][1], n: s.n, slot: null })); D.stT = now; setAct('idle'); later(.5, () => D.ph === 'stone' && say('stone')); }
  const stoneY = i => { const w = now - (D.hopT && D.hopT[i] || -9); return SL[i].y + (w < .5 ? Math.sin(w / .5 * Math.PI) * 9 : 0) + Math.sin(now * 1.5 + i) * 1.5; };
  function drawStones() { for (const q of D.st) if (q.slot !== null && !q.fly) { const s = SL[q.slot], y = stoneY(q.slot); rings(s.x, y + 44 * s.s, 148 * s.s, 2, .6); pic(q.n, s.x, y, s.s, 0, .5, .5, s.m); } }
  function crowd() { [[3, 2], [2, 1], [1, 0]].forEach(([w, i]) => { const [x, y, h] = WAIT[w]; pal(i, x, y, h); }); girl(WAIT[0][0], WAIT[0][1], WAIT[0][2], ['wave', 'idle', 'jump', 'dance']); }
  function place(q, sl, x, y) { q.slot = sl; q.fly = { t: now, a: [x, y] }; }
  function stone(dt, idle) {
    bg(); drawRip(); crowd(); drawStones(); const free = SL.map((s, i) => i).filter(i => !D.st.some(q => q.slot === i)); if (free.length) { const s = SL[free[0]]; ring(s.x, s.y + 10, 138 * s.s, .5); }
    drawSpl(); for (const q of D.st) { if (q === D.dr) continue; if (q.fly) { const s = SL[q.slot], u = (now - q.fly.t) / .55; if (u >= 1) { q.fly = null; splash(s.x, s.y + 36, 1.35, 1); react(pickOne(['p00', 'p04']), 1); const n = SL.length - free.length; if (n === 1 || n === 3) later(.45, () => D.ph === 'stone' && say('loud')); AU.ducks(2, .4, .7); if (!free.length) later(1.5, toCross); pic(q.n, s.x, s.y, s.s, 0, .5, .5, s.m); } else pic(q.n, lerp(q.fly.a[0], s.x, u), lerp(q.fly.a[1], s.y, u) - Math.sin(u * Math.PI) * 170, s.s * (1 + .15 * Math.sin(u * Math.PI)), 0, .5, .5, s.m); } else if (q.slot === null) { shade(q.x, q.y + 48, 105, .2, .24); pic(q.n, q.x, q.y, .85 * (1 + .02 * Math.sin(now * 3 + q.i))); } }
    if (D.dr) { shade(D.dr.x, D.dr.y + 100, 90, .14, .25); pic(D.dr.n, D.dr.x, D.dr.y - 20, 1.06, Math.sin(now * 5) * .03); }
    if (free.length && !D.dr && !PT.down && !TR && now - D.t > .5 && (!D.did || idle > 5) && !D.st.some(q => q.fly)) { const q = D.st.find(q => q.slot === null), s = SL[free[0]], v = ((now - D.show) % 2.6) / 2.6, z = ease(cl((v - .2) / .5)), x = lerp(q.x, s.x, z), y = lerp(q.y, s.y, z); X.globalAlpha = .5 * cl(v * 8) * cl((1 - v) * 8); pic(q.n, x, y, .9); X.globalAlpha = cl(v * 8) * cl((1 - v) * 8); ptr(x, y, v > .15 && v < .75 ? 1 : 0); X.globalAlpha = 1; } hearts(SL.length - free.length, 5);
    if (free.length && idle > 9 && now - D.voT > 9) { D.voT = now; say('stone'); }
  }

  // ---------- 5 過河 ----------
  const END = [[1745, 1030, 640], [1590, 1040, 205], [1430, 1050, 205], [1290, 1056, 205]], spot = (w, p) => { if (p <= 0) return WAIT[w]; if (p > 5) return END[w]; const s = SL[p - 1]; return [s.x, stoneY(p - 1) + 8, w ? 190 + p * 6 : 480 + p * 26]; };
  function toCross() { if (D.ph !== 'stone') return; phase('cross'); D.hopT = {}; D.w = [0, 1, 2, 3].map(i => ({ i, p: 0, q: 0, t: -9 })); D.adv = 0; setAct('idle'); later(.3, () => D.ph === 'cross' && say('cross')); }
  function advance() { if (D.w.every(w => w.q >= 6) || now < (D.advT || 0)) return; D.advT = now + .55; D.adv++; D.did = true; D.w.forEach(w => { if (D.adv > w.i && w.q < 6) { w.q++; w.t = now + w.i * .13; } }); if (D.adv === 3) say('care'); }
  function cross(dt, idle) {
    bg(); drawRip(); drawStones(); drawSpl(); const L = D.w.map(w => { const u = (now - w.t) / .5; let x, y, h, z = 0; if (w.q > w.p) { const a = spot(w.i, w.p), b = spot(w.i, w.q), k = cl(u); [x, y, h] = [0, 1, 2].map(j => lerp(a[j], b[j], ease(k))); z = Math.sin(k * Math.PI) * 130; if (u >= 1) { w.p = w.q; if (w.p < 6) { D.hopT[w.p - 1] = now; rip(SL[w.p - 1].x, SL[w.p - 1].y + 50, 210); } AU.fx('n_drop', .8, SCL[w.p] * (w.i ? 1 : .75)); if (w.i && w.p === 6) AU.ducks(2, .3, .8); } } else [x, y, h] = spot(w.i, w.p); return { w, x, y, h, z }; });
    L.sort((a, b) => a.y - b.y).forEach(({ w, x, y, h, z }) => { shade(x, y - 4, h * (w.i ? .28 : .14), .2); if (w.i) duck(w.i - 1, x, y - z, h, z ? 2 : 1, Math.sin(now * 3 + w.i) * .03); else { if (z) setAct('idle'); else if (w.p === 6 && now - (GS.actAt || 0) > 2.6) setAct(pickOne(['jump', 'wave', 'dance'])); const f = z / 130; GS.pose = z ? { shR: 60 * f + 10, shL: -60 * f - 10, elR: 10, elL: -10, hairR: -20 * f, hairL: 20 * f, hipR: 6 * f, hipL: -6 * f } : null; puppet(x, y + 12 - z, h, { shadow: 'rgba(0,0,0,0)' }); GS.pose = null; } });
    const over = D.w.every(w => w.p >= 6); if (over && !D.done2) { D.done2 = 1; AU.play('cheer'); AU.ducks(10, .8, .9, true); burst(1600, 600, 24, 760); react('p04', 1.6); later(2, toFree); }
    if (!over && !PT.down && !TR && now - D.t > 1 && (D.adv < 1 || idle > 3)) { const q = L.find(q => q.w.i === 0 && q.w.p < 6) || L.find(q => q.w.p < 6); if (q) { ring(q.x, q.y - q.h * .35, q.w.i ? 110 : 130); ptr(q.x + 10, q.y - q.h * .35, (now * 1.2) % 1 > .5 ? 1 : 0); } }
    if (!over && idle > 9 && now - D.voT > 9) { D.voT = now; say('cross'); }
  }

  // ---------- 6 放返屋企 ----------
  const HOME = { frog: [1290, 800], snail: [120, 465], turtle: [320, 470], gold: [820, 700], blue: [620, 800], shrimp: [1010, 840], tad: [760, 900] }, FB = [330, 1052, 330];
  function toFree() { if (D.ph !== 'cross') return; phase('free'); D.w = null; D.act = {}; D.home = {}; D.q = ORD.filter(n => D.got.includes(n)); D.got = [...D.q]; D.pads = [{ x: 1290, y: 805, hx: 9, s: 1.2, f: 0, m: 1 }, { x: 960, y: 500, hx: 5, s: .8, f: 1, m: 1 }]; setAct('idle'); later(.4, () => D.ph === 'free' && say('home')); }
  const tag = n => n === 'frog' || n === 'snail' || n === 'turtle';
  function release(n, x, y) { D.q = D.q.filter(q => q !== n); D.got = D.got.filter(q => q !== n); D.home[n] = { t: now, a: [x, y], d: cl(Math.hypot(x - HOME[n][0], y - HOME[n][1]) / 900, .35, .9) }; D.dg = null; AU.play('whoosh'); D.did = true; }
  function roam(n, q, al) { const [x, y] = HOME[n], a = q * .5 + x; if (n === 'tad') for (const i of [0, 1, 2]) under('tad', x + Math.cos(a) * 70 + i * 88 - 88, y + Math.sin(a * 1.3) * 12 + (i % 2) * 34 - 20, .5, Math.sin(now * 6 + i) * .1, 1, al); else under(n, x + Math.cos(a) * 90, y + Math.sin(a * 1.4) * 16, KIND[n].s, Math.sin(now * 5 + x) * .08, Math.sin(a) > 0 ? 1 : -1, al); }
  function free(dt, idle) {
    bg(); const H = D.home, land = n => H[n] && now - H[n].t > H[n].d; for (const n in H) { const h = H[n]; if (!h.in && land(n)) { h.in = 1; h.lt = now; const [x, y] = HOME[n]; if (tag(n)) { AU.play('pop'); if (n === 'frog') AU.fx('n_frog', 1); } else splash(x, y, .7, .8); burst(x, y - 70, 9, 380, 'heart', { c: '#ff8fb4' }); if (!D.q.length && Object.values(H).every(q => q.in)) { AU.play('cheer'); later(.5, () => D.ph === 'free' && say('bye')); later(3.1, toBig); } } }
    for (const n in H) if (H[n].in && !tag(n)) roam(n, now - H[n].lt, 1); D.pads.forEach(pad); drawRip(); for (const n of ['snail', 'turtle', 'frog']) if (land(n)) { const [x, y] = HOME[n], z = Math.max(0, Math.sin((now - H[n].lt) * 7)) * 22 * cl(1.6 - (now - H[n].lt)); shade(x, y, 62, .22); pic(n === 'frog' && now % 4 < 1.2 ? 'frog_l' : n, x, y - z, .82, 0, .5, 1); }
    [1300, 1440].forEach((x, i) => pal(i, x, 1056, 190)); pal(2, 1818, 1062, 190); girl(1630, 1046, 640, ['wave', 'idle', 'jump', 'dance']); bucket(FB[0], FB[1], FB[2], peek()); drawSpl();
    for (const n in H) if (!land(n)) { const h = H[n], u = cl((now - h.t) / h.d), p = HOME[n]; pic(n === 'frog' ? 'frog_j' : n, lerp(h.a[0], p[0], u), lerp(h.a[1], p[1] - (tag(n) ? 60 : 0), u) - Math.sin(u * Math.PI) * 130, .8, Math.sin(u * 9) * .2); }
    const g = D.dg; if (g) { const [x, y] = HOME[g.n]; ring(x, y - (tag(g.n) ? 10 : 0), 135, .5); if (g.n === 'tad') for (const i of [-1, 1]) pic('tad', g.x + i * 105, g.y - 62 - i * 26, .62, Math.sin(now * 14 + i) * .15); pic(g.n === 'turtle' || g.n === 'snail' ? g.n : g.n === 'frog' ? 'frog_j' : g.n, g.x, g.y - 30, .95, Math.sin(now * 13) * .1); if (Math.random() < .15) add({ x: g.x + rnd(-50, 50), y: g.y + 20, k: 'drop', vy: 60, g: 800, r: 6, life: .5 }); }
    if (D.q.length && !g && !PT.down && !TR && now - D.t > .5 && (!D.did || idle > 4)) { const n = D.q[0], p = HOME[n], v = ((now - D.show) % 2.6) / 2.6, z = ease(cl((v - .2) / .5)), x = lerp(FB[0], p[0], z), y = lerp(FB[1] - 330, p[1], z), al = cl(v * 8) * cl((1 - v) * 8); ring(p[0], p[1], 130, .5); X.globalAlpha = al * .55; pic(n, x, y - 30, .85); X.globalAlpha = al; ptr(x, y, v > .15 && v < .78 ? 1 : 0); X.globalAlpha = 1; }
    if (D.q.length && idle > 9 && now - D.voT > 9) { D.voT = now; say('home'); }
  }

  // ---------- 7 大魚 ----------
  function toBig() { if (D.ph !== 'free') return; phase('big'); D.jump = 0; D.J = null; D.bx = 960; later(.5, () => { if (D.ph === 'big') { say('big'); AU.fx('n_bub', .9); } }); }
  function leap(x, y) { if (D.J || D.pic) return; D.did = true; D.jump++; const s = x < D.bx ? -1 : 1; D.J = { t: now + .35, x0: cl(x - s * 210, 330, 1330), x1: cl(x + s * 210, 330, 1330), y: cl(y, 620, 800), s, n: D.jump }; rip(x, y, 170); AU.fx('n_bub', .8, 1.1); }
  function big(dt, idle) {
    bg(); const H = D.home; for (const n in H) if (!tag(n)) roam(n, now - H[n].lt, .8); D.pads.forEach(pad); drawRip(); for (const n of ['snail', 'turtle', 'frog']) if (H[n]) { const [x, y] = HOME[n], z = D.J ? Math.abs(Math.sin(now * 7 + x)) * 26 : 0; shade(x, y, 62, .22); pic(n === 'frog' ? (z ? 'frog_j' : 'frog_l') : n, x, y - z, .82, 0, .5, 1); }
    const J = D.J, u = J ? (now - J.t) / 1.15 : -1; if (u < 0) { const tx = J ? J.x0 : 830 + Math.sin(now * .5) * 330, ty = J ? J.y : 690, o = D.bx; D.bx = lerp(D.bx, tx, 1 - Math.exp(-dt * (J ? 9 : 1.6))); D.by = lerp(D.by || 690, ty, 1 - Math.exp(-dt * 5)); const s = D.bx - o; if (Math.abs(s) > .3) D.bd = s < 0 ? 1 : -1; X.globalAlpha = cl((now - D.t) * 1.5); if (X.globalAlpha > 0) { const al = X.globalAlpha; X.globalAlpha = 1; under('rain', D.bx, D.by, 1.45, Math.sin(now * 4) * .05, D.bd || 1, al * .75); } X.globalAlpha = 1; if (now - (D.wt || 0) > .5) { D.wt = now; rip(D.bx, D.by + 30, 190); } }
    [1300, 1440].forEach((x, i) => pal(i, x, 1056, 190)); pal(2, 1818, 1062, 190); girl(1630, 1046, 640, ['wave', 'jump', 'dance']);
    if (J && u >= 0) { if (!J.a) { J.a = 1; splash(J.x0, J.y, 1.5); react('p00', 1.6); setAct('jump'); AU.ducks(5, .5, .9); for (let i = 0; i < 16; i++) add({ t: now + rnd(.7), x: lerp(J.x0, J.x1, rnd()), y: rnd(300, 420), k: pickOne(['star', 'heart', 'spark']), c: pickOne(['#ff6f7f', '#ffb03a', '#ffe14a', '#6ed07a', '#5fb8f0', '#b98af0']), vy: rnd(-90, 60), g: 260, r: rnd(12, 22), life: 1.2 }); }
      const k = cl(u), x = lerp(J.x0, J.x1, k), y = J.y - 20 - Math.sin(k * Math.PI) * 400, r = lerp(.75, -.75, k) * -J.s; X.save(); X.beginPath(); X.rect(-50, -400, VW + 100, 400 + J.y + 20); X.clip(); pic('rain_l', x, y, 1.65, r, .5, .5, J.s < 0 ? 1 : -1); X.restore(); if (J.n >= 3 && k >= .5 && !D.pic) { const c = D.pic = mk(960, 540); c.getContext('2d').drawImage(cv, 0, 0, 960, 540); AU.play('shutter'); D.fl = now; }
      if (u >= 1) { splash(J.x1, J.y, 1.6); D.bx = J.x1; D.by = J.y; D.J = null; if (J.n === 1) later(.6, () => D.ph === 'big' && say('again')); if (J.n >= 3) { AU.play('cheer'); AU.ducks(10, .8, .9, true); later(1.1, toEnd); } } }
    drawSpl(); hearts(D.jump, 3); if (!J && !D.pic && !PT.down && !TR && now - D.t > 2 && (D.jump < 1 || idle > 3)) { const x = 700, y = 700; ring(x, y, 130, .5); ptr(x, y, (now * 1.2) % 1 > .5 ? 1 : 0); } if (idle > 9 && now - D.voT > 9 && !D.pic) { D.voT = now; say('again'); }
  }
  function toEnd() { if (D.ph !== 'big') return; phase('end'); AU.play('stamp'); G.award++; try { localStorage.setItem('duckpark_pond', G.award); } catch (e) {} later(.8, () => say('award')); burst(1450, 380, 28, 800); AU.ducks(12, 1, .9, true); setAct('jump'); }
  function end() {
    bg(); D.pads.forEach(pad); const v = now - D.t; X.fillStyle = `rgba(60,90,120,${.3 * cl(v * 3)})`; X.fillRect(0, 0, VW, VH); const k = back(cl(v / .5)), h = 640, w = h * 16 / 9; X.save(); X.translate(690, lerp(-500, 480, k)); X.rotate(-.04); X.shadowColor = 'rgba(40,40,60,.4)'; X.shadowBlur = 26; X.shadowOffsetY = 12; X.fillStyle = '#fffaf0'; X.beginPath(); X.roundRect(-w / 2 - 28, -h / 2 - 28, w + 56, h + 96, 22); X.fill(); X.shadowColor = 'transparent'; X.drawImage(D.pic, -w / 2, -h / 2, w, h); X.restore();
    at('n_award', 1560, 400, 560 * lerp(2.2, 1, ease(cl((v - .3) / .22))) * (v > .3 ? 1 : 0) || 1, Math.sin(now * 2) * .04); if (Math.random() < .12) add({ x: rnd(VW), y: -20, k: 'petal', vx: rnd(-30, 30), vy: rnd(110, 200), g: 20, r: rnd(8, 13), c: pickOne(['#ff8fb4', '#ffd84a', '#8cc9ee', '#7ccf72']), life: 4.5 });
    if (v > 1.3) { button('again', 1470, 880, 80, '#ff9fc0', () => { AU.play('magic'); fresh(); }); button('home', 1670, 880, 80, '#7ccf72', () => { AU.play('pop'); go('map'); }, true); }
  }

  // ---------- 每格、手勢 ----------
  function sPond() { const dt = Math.min(.05, now - D.last); D.last = now; const idle = now - idleAt, p = D.ph; ({ pick, scoop, look, stone, cross, free, big, end })[p](dt, idle); drawFX(); if (D.fl && now - D.fl < .3) { X.fillStyle = `rgba(255,255,255,${1 - (now - D.fl) / .3})`; X.fillRect(0, 0, VW, VH); } if (p !== 'end') button('back', 90, 90, 58, '#ffd84a', () => { AU.play('pop'); go('map'); }); }
  const isB = (x, y) => HIT.some(q => q.f && !q.low && Math.hypot(x - q.x, y - q.y) < q.r), low = (x, y) => HIT.some(q => q.low && Math.hypot(x - q.x, y - q.y) < q.r), inWater = (x, y) => y > 430 && y < 930 && !(x < 430 && y < 560) && !(x > 1700 && y < 640);
  const clN = (x, y) => [cl(x, 150, 1640), cl(y, 500, 900)];
  INP.pond = {
    down(x, y) {
      const p = D.ph; if (isB(x, y)) return false;
      if (p === 'scoop') { if (D.done) return false; D.did = true; D.hold = true; if (!D.lift) D.to = clN(x, y); rip(x, y, 110); return true; }
      if (p === 'stone') { const q = D.st.filter(q => q.slot === null).sort((a, b) => Math.hypot(x - a.x, y - a.y) - Math.hypot(x - b.x, y - b.y))[0]; if (q && Math.hypot(x - q.x, y - q.y) < 150) { D.dr = q; D.did = true; D.ds = [x, y, now]; q.ox = q.x; q.oy = q.y; AU.play('pick'); return true; } }
      if (p === 'cross' && !D.done2) { advance(); return true; }
      if (p === 'free' && D.q.length && !D.dg && Math.hypot(x - FB[0], y - (FB[1] - 230)) < 240) { const [x0, y0, s] = [FB[0] - 121 * FB[2] / 243, FB[1] - FB[2], FB[2] / 243], n = [...D.q].sort((a, b) => Math.hypot(x0 + SEAT[a][0] * s - x, y0 + SEAT[a][1] * s - y) - Math.hypot(x0 + SEAT[b][0] * s - x, y0 + SEAT[b][1] * s - y))[0]; D.dg = { n, x, y, t: now }; D.got = D.got.filter(q => q !== n); D.did = true; AU.fx('n_drop', .9, 1.2); if (n === 'frog') AU.fx('n_frog', .9); return true; }
      if (p === 'big' && inWater(x, y) && !low(x, y) && now - D.t > .8) { leap(x, y); return true; }
      if (inWater(x, y) && !low(x, y) && p !== 'end') { rip(x, y, 130); AU.fx('n_drop', .5, rnd(.9, 1.3)); return true; } return false;
    },
    move(x, y) { if (!D) return; if (D.hold && !D.lift && !D.done) D.to = clN(x, y); if (D.dr) { D.dr.x = cl(x, 80, 1840); D.dr.y = cl(y, 200, 1000); } if (D.dg) { D.dg.x = x; D.dg.y = y; } },
    up(x, y) {
      if (!D) return; D.hold = false; const q = D.dr; if (q) { D.dr = null; const f = SL.map((s, i) => i).filter(i => !D.st.some(k => k.slot === i)), tap = Math.hypot(x - D.ds[0], y - D.ds[1]) < 40; if (tap || q.y < 900) place(q, tap ? f[0] : f.sort((a, b) => Math.hypot(SL[a].x - q.x, SL[a].y - q.y) - Math.hypot(SL[b].x - q.x, SL[b].y - q.y))[0], q.x, q.y); else { q.x = q.ox; q.y = q.oy; } if (q.slot !== null) AU.play('whoosh'); }
      if (D.dg) release(D.dg.n, D.dg.x, D.dg.y);
    }
  };
  SCN.pond = sPond; OPEN.pond = 'pond'; G.enter = n => { if (n === 'pond') fresh(); }; G.t = { SL, HOME, FB, SEAT, stock, phase }; return G;
})();
