// 由 build.py 自動抽自 ../動態預覽/index.html，唔好直接改
const HOOK = { base:[1,0,0,1,0,0], shadow:'rgba(120,60,90,.22)', tm:null, hideHat:false, pose:()=>pose(st.t,st.act,st.actT), hand:()=>'open', draw:null };
function draw(ctx, name, m, ...r) { if (HOOK.draw && HOOK.draw(ctx, name, m, r)) return; draw0(ctx, name, m, ...r); }

const SC = 0.4;               // 素材縮放（原圖 → assets）
const FULL = new Set(['p00','p01','p02','p03','p04','p05','p06','p07','p08','p23','p34']);   // 頭、辮、皇冠用原尺寸（放大都清楚）
const scOf = n => FULL.has(n) || n.startsWith('rc_') || n.startsWith('wg_') || n.startsWith('cp_') ? 1 : SC;
const NAMES = [];
const VER = '20261222w';     // 改咗素材就改呢個，避免瀏覽器用舊圖
for (let i = 0; i <= 34; i++) NAMES.push('p' + String(i).padStart(2, '0'));
['arm_up_a','arm_up_b','arm_fo_a','arm_fo_b','torso_shorts','vest','sleeve_a','sleeve_b'].forEach(n => NAMES.push(n));
// 橡皮鴨雨衣（原尺寸零件，由 雨衣/裁雨衣.py 產生）
['coat','slA_up','slA_lo','slB_up','slB_lo','collar','ring','ring_f','bootA','bootA_f','bootB','bootB_f','hood','hood_m','hood_in','head0','head1','head2','head3','head4','head5','head6','head7'].forEach(n => NAMES.push('rc_' + n));
// 翅膀運動款（原尺寸零件，由 翅膀運動款/裁翅膀運動款.py 產生）
['wingA','wingB','tee','tee_neck','shorts','visor','slA','slA_f','slB','slB_f','shoeA','shoeA_f','shoeB','shoeB_f'].forEach(n => NAMES.push('wg_' + n));
// 鴨船長水手裝（原尺寸零件，由 鴨船長/裁船長裝.py 產生）
['collar','hat','tee','skirt','slA','slA_f','slB','slB_f','shoeA','shoeA_f','shoeB','shoeB_f'].forEach(n => NAMES.push('cp_' + n));
['open','fist','point','wave'].forEach(k => ['a','b'].forEach(sd => NAMES.push('hand_' + k + '_' + sd)));
const IMG = {};
let loaded = 0;
// 素材由 game.js 載入

// 皇冠前景件：只取 p34 嘅皇冠部分，底部羽化
let CROWN = null;
function buildCrown() {
  const im = IMG.p34; if (CROWN || !im.complete || !im.naturalWidth) return;
  const w = im.naturalWidth, h = im.naturalHeight;
  const x0 = Math.round(w*0.14), x1 = Math.round(w*0.86), y1 = Math.round(h*0.40);
  const c = document.createElement('canvas'); c.width = x1-x0; c.height = y1;
  const g = c.getContext('2d');
  g.drawImage(im, x0, 0, x1-x0, y1, 0, 0, x1-x0, y1);
  g.globalCompositeOperation = 'destination-in';
  const gr = g.createLinearGradient(0, 0, 0, y1);
  gr.addColorStop(0, '#000'); gr.addColorStop(0.78, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  CROWN = { c, ox: x0 };
}
// 表情：頭部件編號
const FACES = [
  ['p02','普通'], ['p04','大笑'], ['p00','嘩！'], ['p05','委屈'],
  ['p03','瞓覺'], ['p06','眨眼'], ['p01','嘥嘴'], ['p07','嬲嬲']
];
const st = { face:'p04', act:'idle', outfit:true, suit:'duck', hood:false, handL:'p09', handR:'p24', t:0, actT:0 };

// ---------- 矩陣工具 ----------
const mul = (a, b) => [
  a[0]*b[0]+a[2]*b[1], a[1]*b[0]+a[3]*b[1],
  a[0]*b[2]+a[2]*b[3], a[1]*b[2]+a[3]*b[3],
  a[0]*b[4]+a[2]*b[5]+a[4], a[1]*b[4]+a[3]*b[5]+a[5]];
const T = (x, y) => [1,0,0,1,x,y];
const R = d => { const r = d*Math.PI/180, c = Math.cos(r), s = Math.sin(r); return [c,s,-s,c,0,0]; };
const S = (sx, sy=sx) => [sx,0,0,sy,0,0];
const ID = [1,0,0,1,0,0];

// 部件：在父件的局部座標（原圖像素）attach 位置，自己的 pivot（原圖像素）
function place(parent, attach, pivot, angle=0, scale=1, sy=null) {
  let m = mul(parent, T(attach[0], attach[1]));
  m = mul(m, R(angle));
  m = mul(m, S(scale, sy === null ? scale : sy));
  m = mul(m, T(-pivot[0], -pivot[1]));
  return m;
}
function draw0(ctx, name, m, alpha=1, crop=1, sq=1, px=0) {
  const im = IMG[name]; if (!im.complete || !im.naturalWidth) return;
  if (sq !== 1) m = mul(m, mul(T(px, 0), mul(S(sq, 1), T(-px, 0))));   // 只收窄呢件，唔影響骨架
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
  ctx.drawImage(im, 0, 0, im.naturalWidth, im.naturalHeight * crop, 0, 0, im.naturalWidth / scOf(name), im.naturalHeight * crop / scOf(name));
  ctx.restore();
}

function drawCrownFront(ctx, m) {
  if (HOOK.hideHat) return;
  buildCrown(); if (!CROWN) return;
  ctx.save(); ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
  ctx.drawImage(CROWN.c, CROWN.ox, 0, CROWN.c.width, CROWN.c.height);
  ctx.restore();
}
// ---------- 骨架參數（單位：原圖像素，來自 nb3 4K 零件圖） ----------
const ARM_SQ = 1, LEG_SQ = 1;           // 不再收窄（只做等比縮小）
// 身材比例 B（2026-12-22 用戶揀）：全部等比縮放。身＋衫以頸位為中心縮細，頭放大少少
const BODY_S = 0.78, HEAD_S = 1.3, COLLAR_S = 1.08;
const ARM_S = 0.63 / BODY_S, LEG_S = 0.74 / BODY_S;      // 分子＝實際大細（手腳掛喺身下面，要除返身嘅縮放）
const FEET = 379;                      // 骨盆軸到腳底（原圖單位）
const bodyM = tm => mul(tm, mul(T(270, 218), mul(S(BODY_S), T(-270, -218))));
const P = {
  torso: { neck:[270,87], shR:[105,318], shL:[435,318], hipR:[160,985], hipL:[380,985], hipR0:[155,1010], hipL0:[385,1010], pivot:[270,1010] },
  head:  { pivot:[266,590], hairR:[98,330], hairL:[435,330], top:[266,-10] },
  // 手臂（R = 畫面左邊，L = 畫面右邊）
  upR:{ id:'arm_up_a', pivot:[136,83], low:[84,351] },  upL:{ id:'arm_up_b', pivot:[101,83], low:[152,353] },
  foR:{ id:'arm_fo_a', pivot:[132,74], low:[77,332] },  foL:{ id:'arm_fo_b', pivot:[94,74], low:[146,336] },
  hand:{ hand_open_a:[179,63], hand_fist_a:[125,64], hand_point_a:[78,50], hand_wave_a:[173,61], hand_open_b:[71,64], hand_fist_b:[71,60], hand_point_b:[71,60], hand_wave_b:[69,61] },
  sleeve:{ sleeve_a:[217,81], sleeve_b:[89,82] },
  thR:{ id:'p14', pivot:[125,100], low:[126,347] }, thL:{ id:'p17', pivot:[148,102], low:[148,349] },
  shnR:{ id:'p15', pivot:[106,77], low:[101,333] }, shnL:{ id:'p18', pivot:[109,78], low:[114,334] },
  sockR:{ id:'p13', pivot:[203,70] }, sockL:{ id:'p19', pivot:[93,70] },
};

function pose(t, act, at) {
  // 回傳各關節角度
  const a = { body:0, bodyY:0, headR:0, shR:0, elR:0, shL:0, elL:0, hipR:0, hipL:0, knR:0, knL:0, flap:0, hairR:0, hairL:0, skirt:0, squash:1, liftR:0, liftL:0 };
  const sw = (f, p=0) => Math.sin(t*f + p);
  // idle 呼吸
  a.bodyY = sw(2.2)*7; a.headR = sw(1.4)*2.2; a.flap = sw(2.6)*4; a.hairR = sw(2.6,0.5)*5; a.hairL = sw(2.6,1.2)*-5; a.skirt = sw(2.2)*1.5;
  a.shR = 4 + sw(1.8)*2; a.shL = -4 - sw(1.8)*2;
  if (act === 'wave') {
    a.shL = -112 + sw(3)*3; a.elL = sw(9)*28 - 12; a.headR = sw(2.2)*4; a.body = sw(2.2)*1.5;
    a.hairR = sw(4.4)*7; a.hairL = -sw(4.4)*7;
  } else if (act === 'jump') {
    const k = Math.abs(Math.sin(at*4.2));
    a.bodyY = -k*230; a.shR = 118 - k*8; a.shL = -118 + k*8; a.elR = -8; a.elL = 8;
    a.hipR = k*9; a.hipL = -k*9; a.knR = k*8; a.knL = -k*8; a.flap = 25*k; a.squash = 1 - (1-k)*0.03;
    a.hairR = -k*26; a.hairL = k*26; a.skirt = k*-5;
  } else if (act === 'dance') {
    a.body = sw(5)*3.5; a.bodyY = Math.abs(sw(5))*-18; a.headR = sw(5,1)*6;
    a.shR = 40 + sw(5)*35; a.shL = -40 + sw(5,Math.PI)*-35; a.elR = sw(10)*18; a.elL = sw(10,1.5)*-18;
    const kR = Math.max(0, sw(5)), kL = Math.max(0, -sw(5));   // 左右腳輪流踢出
    a.hipR = kR*14; a.hipL = -kL*14; a.knR = kR*14; a.knL = -kL*14;
    a.flap = sw(5)*14; a.hairR = sw(5,1)*14; a.hairL = sw(5,2)*-14; a.skirt = sw(5)*3;
  } else if (act === 'walk') {
    // 正面踏步：左右腳輪流提起，對側手擺出
    const g = sw(6), uR = Math.max(0, g), uL = Math.max(0, -g);
    a.bodyY = -Math.abs(g)*10; a.body = g*2; a.headR = -g*2;
    a.liftR = uR*75; a.liftL = uL*75; a.hipR = uR*7; a.hipL = -uL*7; a.knR = uR*5; a.knL = -uL*5;
    a.shR = 6 + uL*30; a.shL = -6 - uR*30; a.elR = uL*10; a.elL = -uR*10; a.hairR = g*7; a.hairL = g*7;
  } else if (act === 'flap') {
    a.flap = sw(9)*28; a.bodyY = -Math.abs(sw(9))*22; a.shR = 100 + sw(9)*10; a.shL = -100 - sw(9)*10;
    a.hairR = sw(9)*9; a.hairL = -sw(9)*9;
  } else if (act === 'shy') {
    a.headR = 7; a.shR = -8; a.elR = -35; a.shL = 8; a.elL = 35; a.body = 1.5; a.hipR = 2; a.hipL = 2;
  }
  return a;
}

// 雨衣各件：pivot（零件像素）、大細；全部等比
const RC = {
  coat:{ pivot:[196.5,73], at:[270,318], s:1.6 }, collar:{ pivot:[177,95], at:[270,262], s:1.36 },
  ring:{ pivot:[176,90], at:[270,572], s:2.12 },
  slA:{ top:[115,46], elb:[86,213] }, slB:{ top:[52,46], elb:[80,213] },
  bootA:{ pivot:[103,120] }, bootB:{ pivot:[67,120] }, bootS:1.62,
  hood:{ pivot:[507,850], at:[266,574], s:0.82 },
};
// 翅膀運動款各件：pivot（零件像素）、at（底身位置）、大細；全部等比
const WG = {
  pre:'wg_',
  tee:{ pivot:[149,33], at:[270,262], s:1.65 }, low:{ n:'shorts', pivot:[162,8], at:[270,700], s:1.85 },
  wingA:{ pivot:[300,228], at:[165,480] }, wingB:{ pivot:[13,228], at:[375,480] }, wingS:2, wingA0:-14, flapK:0.75,
  slA:{ pivot:[108,52], cuff:[51,142] }, slB:{ pivot:[51,52], cuff:[108,142] }, slS:1.9,
  shoeA:{ pivot:[120,49] }, shoeB:{ pivot:[56,49] }, shoeS:1.7, hipX:135,
  top:{ n:'tee_neck', pivot:[149,33], at:[270,262], s:1.65 },      // 領邊疊喺短袖上面
  hat:{ n:'visor', pivot:[132,106], at:[266,232], s:1.75 },
};
// 鴨船長水手裝：同一套骨架位，領係獨立一件
const CP = {
  pre:'cp_', under:true, shX:84, shY:330,                      // under＝袖＋上臂喺背心後面（用戶指定：袖 → 背心 → 水手領）
  tee:{ pivot:[150,33], at:[270,262], s:1.5 }, low:{ n:'skirt', pivot:[196,8], at:[270,700], s:1.6, sway:.6 },
  slA:WG.slA, slB:WG.slB, slS:WG.slS, shoeA:WG.shoeA, shoeB:WG.shoeB, shoeS:WG.shoeS, hipX:WG.hipX,
  top:{ n:'collar', pivot:[150,7], at:[270,232], s:1.35 }, hat:{ n:'hat', pivot:[157,180], at:[266,232], s:1.75 },
};
const KITS = { wings:WG, captain:CP };          // 短袖＋下裝＋鞋＋帽嘅衫都行呢條路，加新衫填一個 kit 就得
// 令零件嘅 a、b 兩點對正目標 A、B（等比縮放＋旋轉）
function fit(parent, A, B, a, b) {
  const s = Math.hypot(B[0]-A[0], B[1]-A[1]) / Math.hypot(b[0]-a[0], b[1]-a[1]);
  const d = (Math.atan2(B[1]-A[1], B[0]-A[0]) - Math.atan2(b[1]-a[1], b[0]-a[0])) * 180 / Math.PI;
  return { m: place(parent, A, a, d, s), s };
}
// 戴帽：頭只留帽形入面嘅部分
let HEADCV = null;
function drawHeadInHood(ctx, face, hdM, hoM) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  if (!HEADCV) HEADCV = document.createElement('canvas');
  if (HEADCV.width !== W || HEADCV.height !== H) { HEADCV.width = W; HEADCV.height = H; }
  const g = HEADCV.getContext('2d');
  g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  draw(g, 'rc_head' + face.slice(-1), hdM);          // 戴帽時用無白邊頭
  g.globalCompositeOperation = 'destination-in'; draw(g, 'rc_hood_m', hoM);
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(HEADCV, 0, 0); ctx.restore();
}
function render(ctx, W, H) {
  ctx.setTransform(1,0,0,1,0,0);
  
  const a = HOOK.pose();
  const Z = H * 0.88 / (230 + FEET + 792 + 681 * HEAD_S);                       // 留返頭頂位俾跳高
  const hipY = H * 0.94 - FEET * Z;
  // 地面影
  ctx.save(); ctx.setTransform(...HOOK.base); ctx.fillStyle = HOOK.shadow;
  const lift = Math.max(0, -a.bodyY) * Z;
  ctx.beginPath(); ctx.ellipse(W/2, hipY + FEET*Z, 230*(1 - lift/700), 34*(1 - lift/700), 0, 0, 7); ctx.fill(); ctx.restore();

  const root = mul(mul(HOOK.base, T(W/2, hipY + a.bodyY*Z), 0?0:ID), S(Z * a.squash, Z / a.squash ** 0.2));
  const tm0 = mul(mul(root, R(a.body)), T(-P.torso.pivot[0], -P.torso.pivot[1]));  // 頭用
  const tm = HOOK.tm = bodyM(tm0);                                                             // 身、手、腳、衫用
  const o = st.outfit && st.suit === 'duck', rc = st.outfit && st.suit === 'rain', kit = (st.outfit && KITS[st.suit]) || null, hooded = rc && st.hood;
  if (hooded && st.act === 'wave' && !HOOK.two) { a.shL += 12; a.elL = Math.sin(st.t*9)*22 + 4; }   // 戴帽揮手：手擺出啲，唔俾帽遮住

  // 一覧：由後至前
  // 翅膀
  if (o) {
    draw(ctx, 'p25', place(tm, [115,265], [350,77], -a.flap*1.0 - 4, 1.25));
    draw(ctx, 'p33', place(tm, [425,265], [82,77],  a.flap*1.0 + 4, 1.25));
  }
  if (kit && kit.wingA) {                                      // 羽毛翅膀：喺背脊後面，拍翼時上下郁
    draw(ctx, 'wg_wingA', place(tm, WG.wingA.at, WG.wingA.pivot,  WG.wingA0 + a.flap*WG.flapK, WG.wingS));
    draw(ctx, 'wg_wingB', place(tm, WG.wingB.at, WG.wingB.pivot, -WG.wingA0 - a.flap*WG.flapK, WG.wingS));
  }
  // 腿
  const legs = [
    { lift:a.liftR, th:P.thR, hip:st.outfit ? P.torso.hipR : P.torso.hipR0, hipA:a.hipR, knA:a.knR, shn:P.shnR, sock:P.sockR, tight:'p29', shoe:'p28', shoePv:[183,82], tPv:[131,330] },
    { lift:a.liftL, th:P.thL, hip:st.outfit ? P.torso.hipL : P.torso.hipL0, hipA:a.hipL, knA:a.knL, shn:P.shnL, sock:P.sockL, tight:'p31', shoe:'p32', shoePv:[101,83], tPv:[131,330] },
  ];
  legs.forEach(L => {
    if (kit) L.hip = [L.shoe === 'p28' ? kit.hipX : 540 - kit.hipX, P.torso.hipR0[1]];
    const thM = place(tm, [L.hip[0], L.hip[1] - L.lift], L.th.pivot, L.hipA, LEG_S);
    if (rc) {                                                  // 水靴：靴後層 → 腿 → 靴前層
      const bn = L.shoe === 'p28' ? 'bootA' : 'bootB';
      const shM = place(thM, L.th.low, L.shn.pivot, L.knA), bM = place(shM, L.shn.low, RC[bn].pivot, 0, RC.bootS);
      draw(ctx, 'rc_' + bn, bM);
      draw(ctx, L.th.id, thM); draw(ctx, L.shn.id, shM);
      draw(ctx, 'rc_' + bn + '_f', bM);
    } else if (kit) {                                          // 波鞋：後層 → 腿 → 前層（隻腳插入襪口）
      const sn = L.shoe === 'p28' ? 'shoeA' : 'shoeB';
      const shM = place(thM, L.th.low, L.shn.pivot, L.knA), sM = place(shM, L.shn.low, kit[sn].pivot, 0, kit.shoeS);
      draw(ctx, kit.pre + sn, sM);
      draw(ctx, L.th.id, thM);
      draw(ctx, L.shn.id, shM);
      draw(ctx, kit.pre + sn + '_f', sM);
    } else if (!o) {
      draw(ctx, L.th.id, thM, 1, 1, LEG_SQ, L.th.pivot[0]);
      const shM = place(thM, L.th.low, L.shn.pivot, L.knA);
      draw(ctx, L.shn.id, shM, 1, 1, LEG_SQ, L.shn.pivot[0]);
      draw(ctx, L.sock.id, place(shM, L.shn.low, L.sock.pivot, 0));
    } else {
      draw(ctx, L.tight, place(thM, L.th.low, L.tPv, 0));      // 大腿襪：郁動時裙腳唔會露罅
      draw(ctx, L.shoe, place(thM, L.th.low, L.shoePv, L.knA), 1, 1, LEG_SQ, L.shoePv[0]);
    }
  });
  // 軀幹
  if (!kit) if (!rc) draw(ctx, 'torso_shorts', mul(tm, T(-20, 0)));     // 短褲腳連身衣底身（左邊預留 20）
  if (rc) {                                                    // 水泡後層 → 雨衣 → 水泡前層
    const rM = place(tm, RC.ring.at, RC.ring.pivot, a.skirt * 0.6, RC.ring.s);
    draw(ctx, 'rc_ring', rM);
    draw(ctx, 'rc_coat', place(tm, RC.coat.at, RC.coat.pivot, 0, RC.coat.s));
    draw(ctx, 'rc_ring_f', rM);
  }
  const kitBody = () => {                                      // 褲／裙 → 上衣
    draw(ctx, kit.pre + kit.low.n, place(tm, kit.low.at, kit.low.pivot, a.skirt * (kit.low.sway || 0), kit.low.s));
    draw(ctx, kit.pre + 'tee', place(tm, kit.tee.at, kit.tee.pivot, 0, kit.tee.s));
  };
  if (kit && !kit.under) kitBody();
  // 裙
  if (o) draw(ctx, 'p26', place(tm, [270, 600], [500, 24], a.skirt, 0.88));
  // 背心（喺手臂後面，手先可以擺到身前）
  if (o) draw(ctx, 'vest', place(tm, [270, 297], [311, 138], 0, 0.76));
  const hdM = place(tm0, [270, 218], P.head.pivot, a.headR - a.body*0.5, HEAD_S);
  // 辮（頭後面、手臂後面，舉手唔會遮住袖）
  if (!hooded) draw(ctx, 'p08', place(hdM, P.head.hairR, [323,99], a.hairR, 0.58));
  if (!hooded) draw(ctx, 'p23', place(hdM, P.head.hairL, [56,126], a.hairL, 0.58));
  // 手臂
  const arms = [
    { up:P.upR, fo:P.foR, sh:P.torso.shR, shA:a.shR, elA:a.elR, hand:st.handR_, key:'R' },
    { up:P.upL, fo:P.foL, sh:P.torso.shL, shA:a.shL, elA:a.elL, hand:st.handL_, key:'L' },
  ];
  const sleeves = [];
  const armUp = A => {
    const sd = A.key === 'R' ? 'a' : 'b';
    const sh = kit && kit.under ? [A.key === 'R' ? kit.shX : 540 - kit.shX, kit.shY] : A.sh;
    const upM = A.upM = place(tm, sh, A.up.pivot, A.shA, ARM_S);
    let wgS = null;
    if (kit) {                                                 // 短袖：袖中線對正上臂；後層 → 手臂 → 前層（隻手由袖窿伸出嚟）
      const k = A.key === 'R' ? 'slA' : 'slB', q = kit[k], u = A.up;
      const d = (Math.atan2(u.low[1]-u.pivot[1], u.low[0]-u.pivot[0]) - Math.atan2(q.cuff[1]-q.pivot[1], q.cuff[0]-q.pivot[0])) * 180 / Math.PI;
      wgS = { n: kit.pre + k, m: place(upM, u.pivot, q.pivot, d, kit.slS) };
      draw(ctx, wgS.n, wgS.m);
    }
    draw(ctx, A.up.id, upM); A.wgS = wgS;
    if (kit && kit.under) draw(ctx, wgS.n + '_f', wgS.m);
  };
  const armLow = A => {
    const sd = A.key === 'R' ? 'a' : 'b', upM = A.upM;
    const foM = place(upM, A.up.low, A.fo.pivot, A.elA);
    draw(ctx, A.fo.id, foM);
    const pose = HOOK.hand(A.key);
    const hid = 'hand_' + pose + '_' + sd;
    draw(ctx, hid, place(foM, A.fo.low, P.hand[hid], A.key==='R'? -a.elR*0.25 : -a.elL*0.25, 1));
    if (rc) {                                                  // 長袖：下截先、上截後，手踭位圓角重疊
      const k = A.key === 'R' ? 'slA' : 'slB', q = RC[k];
      const f = fit(upM, A.up.pivot, A.up.low, q.top, q.elb);
      const dv = [A.fo.low[0]-A.fo.pivot[0], A.fo.low[1]-A.fo.pivot[1]], cu = A.key === 'R' ? [71,345] : [95,345];
      const d = (Math.atan2(dv[1], dv[0]) - Math.atan2(cu[1]-q.elb[1], cu[0]-q.elb[0])) * 180 / Math.PI;
      draw(ctx, 'rc_' + k + '_lo', place(foM, A.fo.pivot, q.elb, d, f.s));
      draw(ctx, 'rc_' + k + '_up', f.m);
    }
    if (A.wgS && !kit.under) draw(ctx, A.wgS.n + '_f', A.wgS.m);
    sleeves.push({ name: 'sleeve_' + sd, upM, A });
  };
  if (kit && kit.over) { kitBody(); arms.forEach(armUp); arms.forEach(armLow); }                // 闊膊外套：衫身 → 袖＋上臂 → 前臂
  else if (kit && kit.under) { arms.forEach(armUp); kitBody(); arms.forEach(armLow); }   // 袖＋上臂 → 背心 → 前臂同手
  else arms.forEach(A => { armUp(A); armLow(A); });
  // 袖（跟住上臂轉）
  if (o) {
    sleeves.forEach(S_ => {
      const piv = P.sleeve[S_.name];
      draw(ctx, S_.name, place(S_.upM, S_.A.up.pivot, piv, 0, 0.9));
    });
  }
  if (kit) draw(ctx, kit.pre + kit.top.n, place(tm, kit.top.at, kit.top.pivot, 0, kit.top.s));   // 領疊喺短袖上面
  // 頭
  if (rc && !st.hood) draw(ctx, 'rc_collar', place(tm, RC.collar.at, RC.collar.pivot, 0, RC.collar.s));   // 除低咗嘅帽：喺頭後、衫前
  if (rc && st.hood) {
    const hoM = place(hdM, RC.hood.at, RC.hood.pivot, 0, RC.hood.s);
    draw(ctx, 'rc_hood_in', hoM);                            // 帽內籠 → 頭 → 帽
    drawHeadInHood(ctx, st.face, hdM, hoM); draw(ctx, 'rc_hood', hoM);
  } else draw(ctx, st.face, hdM);
  if (kit) draw(ctx, kit.pre + kit.hat.n, place(hdM, kit.hat.at, kit.hat.pivot, 0, kit.hat.s));   // 帽疊喺頭上面
  if (o) drawCrownFront(ctx, place(hdM, [266, 0], [196, 120], 0, 1.15));  // 皇冠疊喺頭上面
  if (o) draw(ctx, 'p30', place(tm, [270, 322], [225,126], 0, COLLAR_S));      // 圍脖最上層
}

