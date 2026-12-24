// 3D 首頁：紙板卡片企喺 3D 場景（自己寫嘅 WebGL2，冇外部程式庫）。素材 m_*.webp 同輪廓 M3C 由 ../首頁3D/裁卡片.py 出
// 座標：x 右、y 上、z 向觀眾；地面 y=0。每張卡片＝正面圖＋背面圖＋跟輪廓行一圈嘅紙皮側邊。
const M3 = (() => {
  const G = { ok: false, yaw: 0, pitch: 0, bump: {}, focus: null, seen: {}, hit: null }, gc = document.createElement('canvas'); gc.id = 'gl'; gc.style.visibility = 'hidden'; if (typeof M3C === 'undefined') console.error('缺 M3C'); document.body.insertBefore(gc, cv);
  // ---------- 場景 ----------
  // c(圖, x, z, 高, {ry 轉角, y 離地, th 厚, own 屬邊個設施, …})
  const L = [], c = (t, x, z, h, o = {}) => { const q = { t, x, z, h, y: 0, ry: 0, th: .13, ...o }; L.push(q); return q; };
  const flat = (t, x, z, h, o = {}) => c(t, x, z, h, { flat: 1, th: .16, ...o });
  // 開場：由中間向外，卡片逐張彈起身
  const grow = (x, z, t) => { if (G.t0 === undefined) return 1; const u = (t - G.t0 - .35 - Math.hypot(x, z * 1.2) * .1) / .62; return u <= 0 ? 0 : u >= 1 ? 1 : 1 + Math.pow(2, -9 * u) * Math.sin((u * 9 - .75) * TAU / 3) ; };
  const at3 = (n, f) => { const [ox, oz] = SP3[n]; f((t, x, z, h, o) => c(t, ox + x, oz + z, h, { own: n, ...o }), (t, x, z, h, o) => flat(t, ox + x, oz + z, h, { own: n, ...o })); };
  // 設施中心 [x, z, 撳中高度, 撳中半徑, 光點圈半徑 x, z, 獎章位 x, z]
  const SP3 = { hospital: [-7.0, -2.7, 1.25, 1.75, 2.35, 1.6, 1.75, 1.25], princess: [-3.05, -4.5, 1.35, 1.7, 2.1, 1.35, 1.75, 1.15], swing: [2.85, -4.5, 1.85, 1.6, 2.0, 1.3, 1.75, 1.05], salon: [7.0, -2.9, 1.3, 1.75, 2.35, 1.6, -1.8, 1.25], sand: [-7.5, 2.5, .6, 1.65, 2.2, 1.65, 1.75, 1.35], slide: [-3.2, 1.55, 1.2, 1.5, 1.95, 1.2, -1.6, 1.0], climb: [3.35, 2.7, 1.45, 1.5, 1.55, 1.15, -1.12, .92], pond: [7.2, 2.4, .7, 1.75, 2.4, 1.75, -1.9, 1.3], duck: [0, -.75, 1.35, 1.35, 0, 0, 0, 0] };
  const AWD = { princess: ['award', () => GS.award], hospital: ['h_award', () => HS.award], sand: ['s_award', () => SP.award], slide: ['l_award', () => SL.award], salon: ['b_award', () => SALON.award], swing: ['w_award', () => SWING.award], pond: ['n_award', () => POND.award], climb: ['c_award', () => CLIMB.award] };
  // 勛章貼喺邊張道具卡：[卡, 橫位, 頂邊位（道具高＝1，由底計）, 勛章高, 斜, 第幾張]
  const STICK = { hospital: ['m_hosp', .4, .92, 1.42, -.1], princess: ['m_stage', .33, .95, 1.38, .1], swing: ['m_frame', .36, .98, 1.4, .06], salon: ['m_salon', .3, .8, 1.4, .1], sand: ['m_wall', 0, 2.35, 1.22, .06, 5], slide: ['m_slide', .165, .6, 1.2, 0, 1], climb: ['m_glassframe', -.31, .96, 1.32, -.05], pond: ['m_tree2', .02, .92, 1.45, -.06] };
  const sw = (a, f, p) => (q, t) => { q.rz = Math.sin(t * f + p) * a; }, hop = (a, f, p) => (q, t) => { const k = Math.abs(Math.sin(t * f + p)); q.y = q.y0 + k * a; };
  function build() {
    flat('m_ground', 0, -.3, 12.6, { th: .8, ground: 1 });
    at3('hospital', (c, f) => { f('m_pl_blue', 0, 0, 3.0); c('m_hosp', -.1, -.75, 2.9, { ry: 4 }); c('m_steth', -1.55, .1, 1.25, { ry: 8 }); c('m_bed', .95, .25, 1.25, { ry: -4 }); c('m_patient', -.35, .85, .82, { an: hop(.09, 2.6, 0) }); });
    at3('princess', (c, f) => { f('m_pl_pink', 0, 0, 2.7); c('m_stage', 0, -.72, 3.0, { ry: 2 }); c('m_vanity', -.42, -.1, 1.55, { ry: 2 }); c('m_stool', -.62, .72, .68); c('m_gown', 1.08, .35, 1.7, { ry: -5, an: sw(.025, 1.3, 0) }); });
    at3('swing', (c, f) => { f('m_pl_green', 0, 0, 2.5); c('m_frame', 0, -.05, 2.85, { th: .2 }); c('m_swingduck', 0, -.05, 1.95, { hang: 2.42, th: .09, an: (q, t) => { q.rx = Math.sin(t * 1.9) * .5; } }); });
    at3('salon', (c, f) => { f('m_pl_pink', 0, 0, 3.0); c('m_salon', .15, -.78, 2.85, { ry: -4 }); c('m_table', .5, -.2, 1.15, { ry: -3 }); c('m_tub', -.95, .5, 1.25, { ry: 2 }); c('m_comb', 1.6, .3, 1.7, { ry: -8 }); });
    at3('sand', (c, f) => {
      f('m_pl_sand', 0, 0, 3.1); const P = [[-1.95, -.5], [-1.0, -1.32], [1.0, -1.32], [1.95, -.5], [1.95, .5], [1.0, 1.32], [-1.0, 1.32], [-1.95, .5]];
      P.forEach((p, i) => { const q = P[(i + 1) % 8], dx = q[0] - p[0], dz = q[1] - p[1], w = Math.hypot(dx, dz); c('m_wall', (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, .46, { ry: Math.atan2(-dz, dx) * 180 / Math.PI, w: w + .06, th: .1 }); });
      c('m_sandhill', .1, -.35, 1.25); c('m_bucket', -.95, .45, .98, { ry: 4 }); c('m_shovel', 1.05, .3, 1.25, { rz0: -.14 });
    });
    at3('slide', (c, f) => { f('m_pl_green', 0, .05, 2.4); c('m_slide', 0, -.42, 2.75, { th: .1 }); c('m_slide', 0, .38, 2.75, { th: .1 }); L.push({ ribbon: 1, x: SP3.slide[0], z: SP3.slide[1] - .02, h: 2.75, own: 'slide', y: 0 }); c('m_slideduck', 0, -.02, .72, { th: .08, slide: 1 }); });
    at3('climb', (c, f) => {
      f('m_pl_mat', 0, .1, 1.9, { th: .24 }); c('m_glassframe', 0, 0, 3.05, { y: .02, th: .17 }); L.push({ glass: 1, x: SP3.climb[0], z: SP3.climb[1], own: 'climb', y: 0, h: 1 });
      c('m_climbduck', -.02, -.16, .95, { y: .98, th: .06, an: (q, t) => { q.y = .98 + .07 * Math.sin(t * 1.6); q.rz = .09 * Math.sin(t * 1.6 + .8); } });
      [['heart', -.56, .62], ['star', .58, .85], ['flower', -.6, 1.25], ['cloud', .55, 1.5], ['duck', -.5, 1.82], ['dome', .1, .42]].forEach(([n, x, y]) => c('c_' + n + '_b', x, -.06, .42, { y, th: .05 }));
    });
    at3('pond', (c, f) => { f('m_pond', 0, 0, 3.5); c('m_fish', .25, .1, .85, { th: .08, fish: 1 }); c('m_reed', -1.6, -.75, 1.15, { ry: 6, an: sw(.05, 1.4, 1) }); c('m_reed', 1.75, .75, .95, { ry: -6, an: sw(.05, 1.5, 2) }); c('m_tree1', -.7, -1.75, 2.35, { ry: 4, soft: 1 }); c('m_tree2', .85, -1.95, 2.8, { ry: -3, soft: 1 }); c('m_pine', 2.3, -1.5, 2.35, { ry: -8, soft: 1 }); });
    c('m_bigduck', 0, -.75, 2.95, { own: 'duck', th: .26 }); c('m_foot', .35, -.56, .34, { own: 'duck', th: .12 });
    for (let i = 0; i < 6; i++) c(i % 2 ? 'm_walk1' : 'm_walk2', 0, 0, i ? .6 : .74, { th: .09, walk: i });
    c('m_arch', 0, 4.5, 2.6, { th: .2 });
    // 樹、花叢
    c('m_tree1', -9.0, -5.1, 2.6, { ry: 8, an: sw(.012, .9, 0) }); c('m_pine', -6.3, -5.75, 2.35, { an: sw(.012, .9, 1) }); c('m_tree2', -.35, -5.95, 2.5, { an: sw(.012, .8, 2) }); c('m_tree1', 5.4, -5.8, 2.7, { an: sw(.012, .9, 3) }); c('m_tree2', 9.0, -5.3, 2.5, { ry: -8, an: sw(.012, .8, 4) });
    c('m_tree1', -9.35, .35, 2.15, { ry: 8, an: sw(.012, 1, 5) });
    c('m_bush', -4.95, -5.9, .95); c('m_bush', 1.25, -5.75, .8); c('m_bush', 7.3, -5.9, .95); c('m_bush', -9.2, 5.15, 1.35, { ry: 6 }); c('m_flowers', -7.1, 5.3, 1.0, { ry: 4 }); c('m_flowers', -2.6, 5.05, .95); c('m_bush', 9.25, 5.15, 1.35, { ry: -6 }); c('m_flowers', 6.9, 5.3, 1.0, { ry: -4 }); c('m_flowers', 2.5, 5.15, .8);
    for (const [x, z, s] of [[-5.1, -.6, .4], [4.9, -.7, .4], [-1.9, 3.5, .38], [5.3, 4.7, .4], [-5.2, 4.6, .42], [9.4, -.2, .4], [.9, -3.6, .36]]) c('m_grass', x, z, s, { th: .06 });
    for (const [x, z] of [[-4.6, 4.4], [4.75, .35], [-1.7, -3.1], [1.85, 4.15], [-9.4, -.9], [9.35, .35]]) c('m_daisy', x, z, .55, { th: .06, an: sw(.08, 1.7, x) });
    // 後面嘅雲同太陽：紙板條插喺枱面撐住
    for (const [t, x, y, z, h] of [['m_cloud', -11.6, 1.15, -7.4, 1.6], ['m_cloud', -5.1, 2.35, -8.2, 1.25], ['m_sun', 5.05, 2.1, -8.4, 1.75], ['m_cloud', 11.7, 1.1, -7.2, 1.6]]) { c(t, x, z, h, { y, th: .12, sky: 1, an: (q, t) => { q.rz = .035 * Math.sin(t * .8 + x); q.y = y + .1 * Math.sin(t * .6 + x); } }); c('m_wall', x, z - .02, 9, { y: y + h * .9, w: .045, th: .03, sky: 1 }); }
    // 紙海上面、天上面嘅嘢：船、鯨魚、膠鴨、熱氣球、海鷗、彩虹、蝴蝶
    const bob = (y, p, a = .1) => (q, t) => { q.y = y + a * Math.sin(t * 1.5 + p); q.rz = .09 * Math.sin(t * 1.15 + p); };
    c('m_boat', 0, -7.75, 2.1, { sky: 1, an: (q, t) => { const u = (t * .022 + .62) % 1; q.x = -19 + 38 * u; bob(-.75, 0)(q, t); } }); c('m_boat', 12.1, 3.6, 1.7, { sky: 1, an: bob(-.75, 2) });
    c('m_whale', -8.2, 7.0, 2.0, { sky: 1, an: (q, t) => { q.x = -8.2 + .5 * Math.sin(t * .3); q.y = -.72 + .22 * Math.sin(t * .9); q.rz = .08 * Math.cos(t * .9); } });
    for (const [x, z, h, p] of [[5.2, 7.0, 1.15, 0], [6.7, 7.1, .85, 1.4], [-11.6, 2.4, 1.15, 3]]) c('m_bigduck', x, z, h, { sky: 1, th: .12, an: bob(-.42, p) });
    c('m_balloon', 9.4, -9.2, 3.3, { sky: 1, an: (q, t) => { q.x = 9.4 + .5 * Math.sin(t * .23); q.y = 1.0 + .22 * Math.sin(t * .7); q.rz = .04 * Math.sin(t * .5); } });
    for (const [x, y, z, p] of [[-8.4, 3.0, -8.6, 0], [2.2, 3.1, -9.4, 2]]) c('m_gull', x, z, .75, { sky: 1, th: .05, an: (q, t) => { q.x = x + 1.1 * Math.sin(t * .35 + p); q.y = y + .25 * Math.sin(t * .8 + p); q.rz = .16 * Math.sin(t * .8 + p + 1); } });
    c('m_rainbow', -9.8, -12.2, 5.2, { sky: 1, y: -.9, th: .2 });
    for (const [x, z, p] of [[-4.9, 4.3, 0], [4.9, -.4, 2.4]]) c('m_fly', x, z, .55, { sky: 1, th: .04, an: (q, t) => { q.x = x + 1.3 * Math.sin(t * .5 + p); q.z = z + .5 * Math.sin(t * .83 + p); q.y = 1.0 + .35 * Math.sin(t * 1.3 + p); q.ry = 62 * Math.sin(t * 9 + p); q.rz = .25 * Math.sin(t * .9 + p); } });
    for (const n in AWD) { const [t, u, v, h, r, i] = STICK[n], on = L.filter(q => q.own === n && q.t === t)[i || 0]; c(AWD[n][0], 0, 0, h, { own: n, awd: n, th: .06, on, u, v, rz: r, r0: r, ph: L.length * 1.37 }); }
    for (const q of L) { if (q.y0 === undefined) q.y0 = q.y; q.ry0 = q.ry; q.back0 = Math.abs(q.ry) > 90; }
  }
  // ---------- 小矩陣（直欄次序） ----------
  const mm = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return o; };
  const v4 = (m, x, y, z) => [0, 1, 2, 3].map(j => m[j] * x + m[4 + j] * y + m[8 + j] * z + m[12 + j]);
  const look = (e, t) => { const n = v => { const l = Math.hypot(...v); return v.map(q => q / l); }, X_ = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], z = n([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = n(X_([0, 1, 0], z)), y = X_(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -d(x, e), -d(y, e), -d(z, e), 1]); };
  const D2R = Math.PI / 180;
  function model(q) {                                                    // 卡片矩陣：底部中間做支點；吊住嘅以頂做支點
    if (q.on) return stuck(q); const s = q.h, C = M3C[q.t], ry = (q.ry || 0) * D2R, rz = (q.rz || 0) + (q.rz0 || 0), b = q.bs || 1, gk = q.gk === undefined ? 1 : q.gk, sx = (q.w ? q.w / (C.a) : s) * (2 - b) * lerp(.55, 1, gk), sy = s * b * Math.max(.004, gk);
    if (q.flat) { const cy = Math.cos(ry), sn = Math.sin(ry), s = q.h * (q.ground ? 1 : Math.max(.01, gk)); return new Float32Array([s * cy, 0, -s * sn, 0, -s * sn, 0, -s * cy, 0, 0, q.th, 0, 0, q.x - s * sn * -.5, q.y + q.th / 2 + (q.ground ? -q.th : -.02), q.z + s * cy * .5, 1]); }
    const cz = Math.cos(rz), sz = Math.sin(rz), cy = Math.cos(ry), sy_ = Math.sin(ry); let R = [cy * cz, sz, -sy_ * cz, -cy * sz, cz, sy_ * sz, sy_, 0, cy];      // Ry·Rz
    if (q.hang) { const cx = Math.cos(q.rx), sX = Math.sin(q.rx); R = [1, 0, 0, 0, cx, sX, 0, -sX, cx]; return new Float32Array([R[0] * s, 0, 0, 0, 0, R[4] * s, R[5] * s, 0, 0, R[7] * q.th, R[8] * q.th, 0, q.x, q.hang - R[4] * s + PLY, q.z - R[5] * s, 1]); }
    return new Float32Array([R[0] * sx, R[1] * sx, R[2] * sx, 0, R[3] * sy, R[4] * sy, R[5] * sy, 0, R[6] * q.th, 0, R[8] * q.th, 0, q.x, q.y * (q.own ? gk : 1) + (q.own && q.own !== 'duck' ? PLY : 0), q.z, 1]);
  }
  const SHINE = 3.6;
  function stuck(q) {                                                    // 用道具嘅矩陣計位：頂邊中間做支點；背向觀眾嘅卡（沙池前面塊板）就貼佢背面
    const o = q.on, p = o.m, H = o.h, f = o.back0 ? -1 : 1, U = (i, k) => { const l = Math.hypot(p[i], p[i + 1], p[i + 2]); return [p[i] / l * k, p[i + 1] / l * k, p[i + 2] / l * k]; }, b = o.bs || 1, R = U(0, f * (2 - b)), Y = U(4, b), N = U(8, f), s = q.h * (q.pop || 1), c = Math.cos(q.rz), n = Math.sin(q.rz), z = o.th / 2 + q.th / 2 + .1 + (q.lift || 0), cw = Math.cos(q.tw || 0), sw_ = Math.sin(q.tw || 0), N2 = N.map((a, i) => a * cw - R[i] * sw_);
    const x = [0, 1, 2].map(i => ((R[i] * cw + N[i] * sw_) * c + Y[i] * n) * s), y = [0, 1, 2].map(i => (Y[i] * c - (R[i] * cw + N[i] * sw_) * n) * s); return new Float32Array([...x, 0, ...y, 0, ...N2.map(a => a * q.th), 0, ...[0, 1, 2].map(i => p[12 + i] + R[i] * q.u * H + Y[i] * q.v * H + N[i] * z - y[i]), 1]);
  }
  const PLY = .14;                                                       // 設施底板面嘅高度
  // ---------- WebGL ----------
  let gl, P, PS, U, US, tex = {}, mesh = {}, sh, fbo, spr, sprB, VP, EYE = [0, 0, 0], LVP, built = false, SM = 2048; const LD = (() => { const v = [-.42, .82, .52], l = Math.hypot(...v); return v.map(q => q / l); })();
  const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 uv; layout(location=3) in vec4 col;
uniform mat4 M, VP, LVP; uniform vec3 bias; out vec2 v; out vec3 N, W; out vec4 S, K;
void main(){ vec4 w=M*vec4(p,1.); W=w.xyz; N=normalize(mat3(M)*n+1e-6); v=uv; K=col; S=LVP*vec4(w.xyz+N*.035,1.); gl_Position=VP*w; }`;
  const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec2 v; in vec3 N, W; in vec4 S, K; uniform sampler2D T; uniform sampler2DShadow D; uniform vec3 LD, EYE, BG; uniform float mode, len, hz, px, tm; out vec4 o;
float cloud(){ vec2 p=W.xz*.17+vec2(tm*.035,tm*.012); return smoothstep(.15,.75,.5+.25*sin(p.x*2.1+sin(p.y*1.7)*1.3)+.25*sin(p.y*2.6-p.x*.9+1.7)); }   // 飄過嘅雲影
vec3 light(float nl,float sh,float ny){ sh*=mix(.72,1.,cloud()); return vec3(.70,.745,.90)*(1.-.07*ny)+vec3(.64,.545,.40)*nl*sh*(1.-.22*max(ny,0.)); }
float shade(){ vec3 q=S.xyz/S.w*.5+.5; if(q.x<.002||q.y<.002||q.x>.998||q.y>.998||q.z>1.) return 1.; float s=0.; for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) s+=texture(D,vec3(q.xy+vec2(i,j)*px,q.z-.0012)); return s/9.; }
void main(){
  if(mode==4.){ o=texture(T,v)*K.a; if(o.a<.02) discard; return; }                        // 光點
  vec3 n=normalize(N); float nl=max(dot(n,LD),0.);
  if(mode==3.){ vec3 e=normalize(EYE-W); float g=v.x*1.1+v.y*.8+e.x*1.6-e.y*.5, s=smoothstep(.06,.0,abs(fract(g)-.5)-.07)*.34+smoothstep(.03,.0,abs(fract(g)-.72)-.015)*.3; vec2 b=min(v,1.-v); float ed=1.-smoothstep(.0,.03,min(b.x*1.3,b.y*2.2)); float a=.2+s+ed*.25; o=vec4(mix(vec3(.72,.9,.98),vec3(1.),clamp(s*2.+ed*.4,0.,1.))*a,a); return; }   // 玻璃
  if(mode==6.){ vec2 q=vec2(W.x-6.,W.y-4.5); float a=atan(q.y,q.x), r=length(q), ray=smoothstep(-.12,.12,sin(a*18.+tm*.05)); vec3 c=mix(vec3(.80,.945,.985),vec3(.36,.74,.94),smoothstep(-1.,11.,W.y)); c+=ray*.05*smoothstep(26.,3.,r)+vec3(1.,.9,.6)*.22*smoothstep(9.,.0,r); o=vec4(c+(texture(T,W.xy*.11).g-.72)*.12,1.); return; }     // 天：紙光芒
  float sh=nl>0.?shade():0.; vec4 t;
  if(mode==5.){ vec3 x=texture(T,vec2(v.x*.23,v.y*.23)).rgb; float g=dot(x,vec3(.33)); vec3 c=K.rgb*(1.+(g-hz)*1.5); c*=mix(1.12,.80,smoothstep(.0,1.6,v.y)); float e=len; c=mix(c,vec3(.99,.975,.93),smoothstep(e,e*.8,v.y)); c=mix(c,K.rgb*.55,smoothstep(e*.95,e*1.05,v.y)*smoothstep(e*1.6,e*1.4,v.y)*.55); o=vec4(min(c*light(nl,sh,0.),1.),1.); return; }     // 紙海浪、遠山：白邊＋鉛筆線＋蠟筆紋
  if(mode==1.){ vec2 v=len>12.?vec2(v.x*.6,fract(v.y*2.)):v; float a=v.x*len*14., w=fwidth(a)+fwidth(v.y)*3.; float f=abs(v.y-.5-.27*sin(a*6.2831*.55)); vec3 c=mix(vec3(.50,.36,.23),vec3(.83,.67,.47),smoothstep(.05,.2,f)); c=mix(c,vec3(.74,.58,.40),smoothstep(.25,.9,w)); float l=min(v.y,1.-v.y); c=mix(vec3(.90,.76,.57),c,smoothstep(.06,.14,l)); t=vec4(c,1.); }   // 坑紙側邊
  else if(mode==2.){ o=vec4(vec3(.16,.50,.72)*light(nl,sh,1.),1.); return; }     // 海底
  else { t=texture(T,v); if(t.a<.02) discard; }
  float gl=0.; if(hz>=0.&&hz<=1.){ float d=v.x*.8+v.y*.45-mix(-.35,1.6,hz); gl=smoothstep(.2,.03,abs(d))*.88+smoothstep(.06,.015,abs(d+.29))*.7; }   // 勛章掃光：闊一道、幼一道
  vec3 li=light(nl,sh,n.y); if(mode==1.) li=li*.82+.05; else if(n.y<.5&&hz>-1.5) li*=mix(vec3(.80,.82,.92),vec3(1.),smoothstep(.0,.6,W.y-.1)); vec3 c0=min(t.rgb*li,vec3(t.a)); o=vec4(mix(c0,vec3(1.,.985,.9)*t.a,min(gl,.9)),t.a);
}`;
  const FSS = `#version 300 es
precision mediump float; in vec2 v; uniform sampler2D T; uniform float mode; void main(){ if(mode<.5&&texture(T,v).a<.5) discard; }`;
  // 後期：景深（遠景、前景化開）＋柔光＋調色
  const VQ = `#version 300 es
out vec2 v; void main(){ v=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(v*2.-1.,0.,1.); }`, FB = `#version 300 es
precision mediump float; in vec2 v; uniform sampler2D S; uniform vec2 dir; out vec4 o; void main(){ vec3 c=texture(S,v).rgb*.196; c+=(texture(S,v+dir*1.41).rgb+texture(S,v-dir*1.41).rgb)*.297; c+=(texture(S,v+dir*3.29).rgb+texture(S,v-dir*3.29).rgb)*.095; c+=(texture(S,v+dir*5.18).rgb+texture(S,v-dir*5.18).rgb)*.0105; o=vec4(c,1.); }`, FC = `#version 300 es
precision highp float; in vec2 v; uniform sampler2D S, B, Z; uniform float foc, on; out vec4 o;
void main(){ vec3 c=texture(S,v).rgb; if(on>.5){ float z=texture(Z,v).r*2.-1., d=2.*90.*6./(96.-z*84.)-foc; vec3 b=texture(B,v).rgb; float k=smoothstep(8.2,17.,d)*.92+smoothstep(-7.4,-12.,d)*.9; c=mix(c,b,k); vec3 h=max(b-.70,0.); c+=h*h*1.1*vec3(1.,.93,.78); }
  float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.17); c=mix(c,c*c*(3.-2.*c),.32); vec2 q=v-.5; c*=mix(vec3(1.),vec3(.80,.84,.98),smoothstep(.36,.80,length(q*vec2(1.,.92)))); o=vec4(c,1.); }`;
  let PB, UB, PC, UC, qv, pf = null;
  function target(w, h) {                                                // 畫布大細變咗先重整
    if (pf && pf.w === w && pf.h === h) return pf; if (pf) { for (const k of ['ms', 'sc', 'a', 'b']) gl.deleteFramebuffer(pf[k]); for (const k of ['ct', 'zt', 'at', 'bt']) gl.deleteTexture(pf[k]); gl.deleteRenderbuffer(pf.cr); gl.deleteRenderbuffer(pf.zr); }
    const p = { w, h, bw: w >> 2, bh: h >> 2 }, tx = (i, f, t, w, h, m) => { const q = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, q); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, m); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return q; }, fb = (c, z) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); if (z) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, z, 0); return f; };
    p.ct = tx(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, w, h, gl.LINEAR); p.zt = tx(gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, w, h, gl.NEAREST); p.at = tx(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, p.bw, p.bh, gl.LINEAR); p.bt = tx(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, p.bw, p.bh, gl.LINEAR); p.sc = fb(p.ct, p.zt); p.a = fb(p.at); p.b = fb(p.bt);
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); p.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, p.ms); for (const [k, f, a] of [['cr', gl.RGBA8, gl.COLOR_ATTACHMENT0], ['zr', gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { p[k] = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, p[k]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, p[k]); }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && !gl.isContextLost()) throw Error('後期畫布開唔到'); return pf = p;
  }
  function post() {
    const p = pf, tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3), tx = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }; gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(qv); const on = slow < 2 ? 1 : 0;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, p.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, p.sc); gl.blitFramebuffer(0, 0, p.w, p.h, 0, 0, p.w, p.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    if (on) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, p.sc); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, p.a); gl.blitFramebuffer(0, 0, p.w, p.h, 0, 0, p.bw, p.bh, gl.COLOR_BUFFER_BIT, gl.LINEAR); gl.useProgram(PB); gl.uniform1i(UB.S, 0); gl.viewport(0, 0, p.bw, p.bh); for (let i = 0; i < 2; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, p.b); tx(0, p.at); gl.uniform2f(UB.dir, (1 + i * .6) / p.bw, 0); tri(); gl.bindFramebuffer(gl.FRAMEBUFFER, p.a); tx(0, p.bt); gl.uniform2f(UB.dir, 0, (1 + i * .6) / p.bh); tri(); } }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, p.w, p.h); gl.useProgram(PC); tx(0, p.ct); tx(1, p.at); tx(2, p.zt); gl.uniform1i(UC.S, 0); gl.uniform1i(UC.B, 1); gl.uniform1i(UC.Z, 2); gl.uniform1f(UC.foc, G.dist); gl.uniform1f(UC.on, on); tri(); tx(2, null); tx(1, null); gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(null);
  }
  // 紙海浪同遠山：長長一條紙，頂邊跟 f(x)，後面加紙皮厚度
  function strip(f, x0, x1, st, th, bot) { const a = [], e = []; let l = 0; for (let x = x0; x < x1 - 1e-6; x += st) { const u = x + st, y0 = f(x), y1 = f(u), d = Math.hypot(st, y1 - y0), nx = -(y1 - y0) / d, ny = st / d; for (const [X_, y, t] of [[x, bot, y0], [u, bot, y1], [u, y1, y1], [x, bot, y0], [u, y1, y1], [x, y0, y0]]) a.push(X_, y, 0, 0, 0, 1, X_, t - y); for (const [X_, y, z, u_, v_] of [[x, y0, 0, l, 1], [u, y1, 0, l + d, 1], [u, y1, -th, l + d, 0], [x, y0, 0, l, 1], [u, y1, -th, l + d, 0], [x, y0, -th, l, 0]]) e.push(X_, y, z, nx, ny, 0, u_, v_); l += d; } return { f: vao(a), e: vao(e) }; }
  const ROW = []; for (let i = 0, z = -10.6; z < 13; z += 1.22, i++) ROW.push({ z, k: i % 3, i }); const SEAC = [[.33, .74, .90], [.20, .60, .85], [.47, .83, .93]], HILL = [[-12.9, [.50, .80, .42], 0], [-15.6, [.38, .73, .56], 1], [-18.6, [.52, .80, .84], 2]];
  let wavM, hillM, skyM;
  function prog(a, b) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (const k of ['M', 'VP', 'LVP', 'T', 'D', 'LD', 'EYE', 'BG', 'mode', 'len', 'hz', 'px', 'tm', 'S', 'B', 'Z', 'foc', 'on', 'dir']) u[k] = gl.getUniformLocation(p, k); return [p, u]; }
  function vao(a) { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); }); gl.bindVertexArray(null); return { v, n: a.length / 8 }; }
  function makeMesh(t) {                                                 // 高 1、底部中間做原點；輪廓點係 0..1 圖座標
    const C = M3C[t], a = C.a, X_ = u => (u - .5) * a, face = z => { const u0 = X_(0), u1 = X_(1), s = z > 0 ? 1 : -1, q = [[u0, 0, 0, 1], [u1, 0, 1, 1], [u1, 1, 1, 0], [u0, 0, 0, 1], [u1, 1, 1, 0], [u0, 1, 0, 0]]; return q.flatMap(([x, y, u, v]) => [x, y, z, 0, 0, s, u, v]); };
    const w = []; for (const c of C.c) { let l = 0; for (let i = 0; i < c.length; i += 2) { const j = (i + 2) % c.length, x0 = X_(c[i] / 1000), y0 = 1 - c[i + 1] / 1000, x1 = X_(c[j] / 1000), y1 = 1 - c[j + 1] / 1000, d = Math.hypot(x1 - x0, y1 - y0) || 1e-6, nx = -(y1 - y0) / d * C.s, ny = (x1 - x0) / d * C.s, l1 = l + d; for (const [x, y, z, u, v] of [[x0, y0, -.5, l, 0], [x1, y1, -.5, l1, 0], [x1, y1, .5, l1, 1], [x0, y0, -.5, l, 0], [x1, y1, .5, l1, 1], [x0, y0, .5, l, 1]]) w.push(x, y, z, nx, ny, 0, u, v); l = l1; } }
    return { f: vao(face(.5)), b: vao(face(-.5)), w: vao(w) };
  }
  function mkTex(src) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameteri(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t; }
  let table, glassM, ribM, white;
  const RIB = () => M3C.m_slide.r.map(([u, v]) => [(u - .5) * M3C.m_slide.a, 1 - v]);   // 滑梯面嘅曲線（圖座標 → 卡片座標）
  function init() {
    gl = gc.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) throw Error('冇 WebGL2');
    [P, U] = prog(VS, FS); [PS, US] = prog(VS, FSS); [PB, UB] = prog(VQ, FB); [PC, UC] = prog(VQ, FC); qv = gl.createVertexArray(); pf = null; tex = {}; mesh = {}; if (!L.length) build();
    for (const t of new Set(L.map(q => q.t).filter(Boolean))) { if (!M3C[t]) throw Error('缺輪廓 ' + t); tex[t] = mkTex(A[t]); mesh[t] = makeMesh(t); if (!G.mask) G.mask = {}; if (!G.mask[t]) { const w = 72, h = Math.max(8, Math.round(72 / M3C[t].a)), k = mk(w, h), g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(A[t], 0, 0, w, h); G.mask[t] = { w, h, d: g.getImageData(0, 0, w, h).data }; } }
    white = mk(4, 4); { const g = white.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 4, 4); white = mkTex(white); }
    table = vao([[-60, -45], [60, -45], [60, 60], [-60, -45], [60, 60], [-60, 60]].flatMap(([x, z]) => [x, -1.2, z, 0, 1, 0, 0, 0]));
    const g = M3C.m_glassframe.g, a = M3C.m_glassframe.a, X0 = (g[0] - .5) * a, X1 = (g[2] - .5) * a, Y0 = 1 - g[3], Y1 = 1 - g[1]; glassM = vao([[X0, Y0, 0, 1], [X1, Y0, 1, 1], [X1, Y1, 1, 0], [X0, Y0, 0, 1], [X1, Y1, 1, 0], [X0, Y1, 0, 0]].flatMap(([x, y, u, v]) => [x, y, 0, 0, 0, 1, u, v]));
    const r = RIB(), rv = []; let l = 0; for (let i = 0; i < r.length - 1; i++) { const [x0, y0] = r[i], [x1, y1] = r[i + 1], d = Math.hypot(x1 - x0, y1 - y0); let nx = -(y1 - y0) / d, ny = (x1 - x0) / d; if (ny < 0) { nx = -nx; ny = -ny; } const u0 = l * 1.1, u1 = (l += d) * 1.1; for (const [x, y, z, u, v] of [[x0, y0, -.5, u0, .04], [x1, y1, -.5, u1, .04], [x1, y1, .5, u1, .96], [x0, y0, -.5, u0, .04], [x1, y1, .5, u1, .96], [x0, y0, .5, u0, .96]]) rv.push(x, y, z, nx, ny, 0, u, v); } ribM = vao(rv);
    wavM = [0, 1, 2].map(k => strip(x => { const s = Math.sin(x * [1.45, 1.2, 1.65][k] + k * 2); return .30 * Math.pow(.5 + .5 * s, 1.7) - .46; }, -36, 36, .12, .11, -1.6)); hillM = [0, 1, 2].map(k => strip(x => [.7, 1.5, 2.5][k] + [.55, .85, 1.1][k] * Math.sin(x * [.52, .36, .27][k] + k * 1.7) + .22 * Math.sin(x * 1.13 + k), -46, 46, .3, .2, -2));
    skyM = vao([[-90, -4], [90, -4], [90, 60], [-90, -4], [90, 60], [-90, 60]].flatMap(([x, y]) => [x, y, -24, 0, 0, 1, 0, 0])); for (const n of ['m_seatex', 'm_hilltex']) { tex[n] = mkTex(A[n]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT); }
    tex.m_chute = mkTex(A.m_chute); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    // 影：一張深度圖
    sh = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, sh); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SM, SM, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sh, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('影圖開唔到'); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    { const lv = look(LD.map(q => q * 30), [0, 0, 0]), r = 12.6, n = 4, f = 52; LVP = mm(new Float32Array([1 / (r + 1.2), 0, 0, 0, 0, 1 / 10.2, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]), lv); }
    // 光點圖：左＝星，右＝心
    const k = mk(256, 128), q = k.getContext('2d'); q.lineJoin = 'round'; q.strokeStyle = '#fff'; q.lineWidth = 20; q.translate(64, 66); starPath(q, 0, 0, 46); q.stroke(); q.fillStyle = '#ffd84a'; q.fill(); q.translate(128, -2); heartPath(q, 38); q.stroke(); q.fillStyle = '#ff7fa8'; q.fill(); tex.spr = mkTex(k);
    spr = gl.createVertexArray(); sprB = gl.createBuffer(); gl.bindVertexArray(spr); gl.bindBuffer(gl.ARRAY_BUFFER, sprB); [[0, 3, 0], [2, 2, 12], [3, 4, 20]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, o); }); gl.bindVertexArray(null);
    G.ok = true;
  }
  gc.addEventListener('webglcontextlost', e => { e.preventDefault(); G.ok = false; hide(); }); gc.addEventListener('webglcontextrestored', () => { try { init(); } catch (e) { G.ok = false; } });
  // ---------- 鏡頭 ----------
  const BASE = 28, FOV = 27; let FW = VW, FH = VH, zoom = 0, slow = 0, res = 1, lastT = 0, cost = 0, nF = 0;
  function camera() {
    const f = G.focus && SP3[G.focus]; zoom += ((f ? 1 : 0) - zoom) * .09; const y = G.yaw * D2R, it = G.t0 === undefined ? 1 : ease(cl((G.now - G.t0) / 1.9)), p = (BASE + G.pitch + (1 - it) * 16) * D2R, d = 26.9 + (1 - it) * 9 - zoom * 8.5 + Math.abs(G.yaw) * .075, t = [0, .66 + (G.pitch > 0 ? G.pitch * .012 : -G.pitch * .075), -.15]; if (f || G.lf) { const q = SP3[G.focus || G.lf]; if (f) G.lf = G.focus; t[0] += q[0] * zoom * .75; t[2] += q[1] * zoom * .75; }
    G.dist = d; EYE = [t[0] + Math.sin(y) * Math.cos(p) * d, t[1] + Math.sin(p) * d, t[2] + Math.cos(y) * Math.cos(p) * d]; const s = 1 / Math.tan(FOV * D2R / 2), n = 6, fr = 90; VP = mm(new Float32Array([s * VH / VW, 0, 0, 0, 0, s, 0, 0, 0, 0, -(fr + n) / (fr - n), -1, 0, 0, -2 * fr * n / (fr - n), 0]), look(EYE, t));
  }
  G.project = (x, y, z) => { const q = v4(VP, x, y, z); return [(q[0] / q[3] + 1) / 2 * VW, (1 - q[1] / q[3]) / 2 * VH, q[3]]; };
  // 設施而家喺畫面邊度：[x, y, 半徑]
  G.spot = n => { const s = SP3[n], a = G.project(s[0], s[2], s[1]), k = VH / 2 / Math.tan(FOV * D2R / 2) / a[2]; return { x: a[0], y: a[1], r: s[3] * k, k }; };
  // 手指下面最前嗰張卡片（逐點睇透唔透明，手指位放寬少少）；冇就 null
  G.pick = (sx, sy) => {
    let best = null, bz = 1e9; for (const [ox, oy] of [[0, 0], [16, 0], [-16, 0], [0, 16], [0, -16]]) { for (const q of L) { if (!q.t || q.hide || q.ground || !q.m) continue; const h = hit(q, sx + ox, sy + oy); if (h && h < bz) { bz = h; best = q; } } if (best) break; } return best;
  };
  function hit(q, sx, sy) {                                              // 解平面上嘅 (u, v)：VP·M·(u, v, 0, 1) 投影去 (sx, sy)
    const m = mm(VP, q.m), nx = sx / VW * 2 - 1, ny = 1 - sy / VH * 2, a = m[0] - nx * m[3], b = m[4] - nx * m[7], e = nx * m[15] - m[12], c_ = m[1] - ny * m[3], d = m[5] - ny * m[7], f = ny * m[15] - m[13], D = a * d - b * c_; if (Math.abs(D) < 1e-9) return 0;
    const x = (e * d - b * f) / D, y = (a * f - e * c_) / D, C = M3C[q.t], u = x / C.a + .5, v = 1 - y; if (u < 0 || v < 0 || u >= 1 || v >= 1) return 0; const k = G.mask[q.t]; if (k.d[((v * k.h | 0) * k.w + (u * k.w | 0)) * 4 + 3] < 100) return 0; return m[3] * x + m[7] * y + m[15];
  }
  // ---------- 每格 ----------
  function hide() { gc.style.visibility = 'hidden'; }
  G.hide = () => { if (gc.style.visibility !== 'hidden') hide(); };
  function fit() {                                                       // 鋪滿成個屏幕：中間 16:9 同介面對齊，多出嚟嘅兩邊（或者上下）畫多啲海同天
    const r = FIT.rot, W_ = (r ? FIT.h : FIT.w) / FIT.s, H_ = (r ? FIT.w : FIT.h) / FIT.s, k = Math.min(1, FIT.s * Math.min(2.5, devicePixelRatio || 1), 2300 / W_) * res, w = Math.max(480, Math.round(W_ * k)), h = Math.round(w * H_ / W_); if (gc.width !== w || gc.height !== h) { gc.width = w; gc.height = h; } const z = W_ / w; FW = W_; FH = H_; gc.style.transform = r ? `translate(${FIT.w}px,0px) rotate(90deg) scale(${FIT.s * z})` : `scale(${FIT.s * z})`;
    let c = 0; if (TR) { const u = now - TR.t; c = u < .55 ? ease(u / .55) : u < .8 ? 1 : 1 - ease(seg(u, .8, 1.5)); } const cx = c * (W_ - VW) / 2 / z, cy = c * (H_ - VH) / 2 / z; gc.style.clipPath = c ? `inset(${cy}px ${cx}px)` : '';      // 拉幕時兩邊一齊收埋
  }
  G.snap = g => g.drawImage(gc, (FW - VW) / 2 / FW * gc.width, (FH - VH) / 2 / FH * gc.height, VW / FW * gc.width, VH / FH * gc.height, 0, 0, g.canvas.width, g.canvas.height);
  function animate(t) {
    const N = L.filter(q => q.walk !== undefined).length;
    for (const q of L) {
      if (q.an) q.an(q, t); q.gk = q.ground || q.sky ? 1 : q.own ? grow(SP3[q.own][0], SP3[q.own][1], t) : grow(q.x, q.z, t); const b = q.own && G.bump[q.own] !== undefined ? now - G.bump[q.own] : 9; q.bs = b < .8 && !q.flat && !q.ground && !q.own.glass ? 1 + .11 * Math.sin(b * 17) * (1 - b / .8) : 1; if (q.own && q.own === G.hint && b >= .8 && !q.flat) { const w = (t % 2.6) / .7; if (w < 1) q.bs = 1 + .075 * Math.sin(w * 13) * (1 - w); }      // 下一個去邊：自己彈兩彈
      if (q.awd) {                                                      // 新攞到嘅：返到首頁先「啪」一聲貼上去
        q.rz = q.r0 + .085 * Math.sin(t * 1.9 + q.ph); q.tw = .24 * Math.sin(t * 1.25 + q.ph * 1.7); q.sh = ((t + q.ph * .985) % SHINE) / .95;      // 似掛飾咁搖、左右轉；每隔幾秒一道光掃過（0→1）
        const n = q.awd, has = AWD[n][1]() > 0; if (!has) G.seen[n] = 0; else if (G.seen[n] === undefined) G.seen[n] = -9; else if (!G.seen[n] && !TR) G.seen[n] = t + .35;
        const u = has && G.seen[n] ? t - G.seen[n] : -1, k = cl(u / .28); q.hide = u < 0; q.pop = lerp(2.4, 1, k * k); q.lift = (1 - k) * 1.2; if (u > .28 && u < 2 && G.hit !== n) { G.hit = n; G.bump[n] = now; const a = v4(q.m, 0, .5, 0, 1); AU.play('stamp'); burst(...G.project(a[0], a[1], a[2]).slice(0, 2), 24, 620); later(.15, () => AU.ducks(3, .4, .9)); }
      }
      if (q.walk !== undefined) { const a = t * .24 - q.walk * .37 - (q.walk ? .1 : 0), rx = 2.75, rz = 1.75, dx = -Math.sin(a) * rx, dz = Math.cos(a) * rz; q.x = Math.cos(a) * rx; q.z = -.55 + Math.sin(a) * rz; q.ry = 90 + 90 * Math.tanh(2.6 * dx / 2.75) - 14 * dz; q.y = .03 + .07 * Math.abs(Math.sin(t * 6 + q.walk)); q.rz = .07 * Math.sin(t * 6 + q.walk); }
      if (q.fish) { const u = (t % 5.2) / 1.5, k = u < 1 ? u : -1; q.hide = k < 0; q.x = SP3.pond[0] + .75 - 1.35 * Math.max(0, k); q.y = -.75 + Math.sin(Math.max(0, k) * Math.PI) * 1.75; q.rz = lerp(-.55, 1.35, Math.max(0, k)); }
      if (q.slide) { const r = RIB(), u = (t % 4.4) / 4.4, k = u < .28 ? 0 : u < .62 ? ((u - .28) / .34) ** 1.7 : 1, f = 1 + k * (r.length - 2.001), i = f | 0, w = f - i, p = [lerp(r[i][0], r[i + 1][0], w), lerp(r[i][1], r[i + 1][1], w)], an = Math.atan2(r[i + 1][1] - r[i][1], r[i + 1][0] - r[i][0]); q.x = SP3.slide[0] + p[0] * 2.75; q.y = p[1] * 2.75 - .03 + (u < .28 ? .1 * Math.abs(Math.sin(u * 22)) : 0) + (u > .7 ? .12 * Math.abs(Math.sin((u - .7) * 32)) : 0); q.rz = u < .28 || u > .66 ? 0 : (an + Math.PI) * .8; q.rz = Math.atan2(Math.sin(q.rz), Math.cos(q.rz)); const s = u > .93 ? 1 - (u - .93) / .07 : u < .06 ? u / .06 : 1; q.h = .72 * Math.max(.02, s); }
      if (G.t0 !== undefined && t - G.t0 < 4) { if (q.gk < .03) q.ih = 1; else if ((q.awd || q.hang) && t - G.t0 < 1.9) q.ih = 1; else q.ih = 0; } else q.ih = 0;
      if (q.t && !q.hide) q.m = model(q);
    }
  }
  function card(q, u, part) { gl.uniformMatrix4fv(u.M, false, q.m); const g = mesh[q.t][part]; gl.bindVertexArray(g.v); gl.drawArrays(gl.TRIANGLES, 0, g.n); }
  const RM = () => { const s = SP3.slide, h = 2.75 * Math.max(.01, grow(s[0], s[1], G.now)); return new Float32Array([h, 0, 0, 0, 0, h, 0, 0, 0, 0, .74, 0, s[0], PLY, s[1] - .02, 1]); }, GM = () => { const s = SP3.climb, h = 3.05 * Math.max(.01, grow(s[0], s[1], G.now)); return new Float32Array([h, 0, 0, 0, 0, h, 0, 0, 0, 0, 1, 0, s[0], PLY + .02, s[1], 1]); };
  G.render = (t) => {
    // 慢機自動減解像度，再慢就減影
    const ms = performance.now(), dt = ms - lastT; lastT = ms; if (dt < 200) { cost = cost * .95 + dt * .05; if (++nF > 90 && cost > 27 && slow < 3) { slow++; res = [1, .8, .65, .5][slow]; nF = 0; cost = 16; } }
    G.now = t; if (G.t0 === undefined && !G.noIntro) G.t0 = t; fit(); camera(); animate(t); target(gc.width, gc.height); if (gc.style.visibility !== 'visible') gc.style.visibility = 'visible';
    const V = L.filter(q => q.t && !q.hide && !q.ih); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0);
    if (slow < 2 || !built || nF % 3 === 0) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(PS); gl.uniformMatrix4fv(US.VP, false, LVP); gl.uniformMatrix4fv(US.LVP, false, LVP); gl.uniform1i(US.T, 0); gl.uniform1f(US.mode, 0);
      for (const q of V) { if (q.sky) continue; gl.bindTexture(gl.TEXTURE_2D, tex[q.t]); card(q, US, 'f'); if (q.th > .15 && !q.flat) card(q, US, 'b'); } gl.uniform1f(US.mode, 1); gl.uniformMatrix4fv(US.M, false, RM()); gl.bindVertexArray(ribM.v); gl.drawArrays(gl.TRIANGLES, 0, ribM.n); gl.bindFramebuffer(gl.FRAMEBUFFER, null); built = true;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, pf.ms); gl.viewport(0, 0, gc.width, gc.height); gl.clearColor(.984, .925, .875, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(P); gl.uniformMatrix4fv(U.VP, false, mm(new Float32Array([VW / FW, 0, 0, 0, 0, VH / FH, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), VP)); gl.uniformMatrix4fv(U.LVP, false, LVP); gl.uniform1i(U.T, 0); gl.uniform1i(U.D, 1); gl.uniform3fv(U.LD, LD); gl.uniform3fv(U.EYE, EYE); gl.uniform3f(U.BG, .984, .925, .875); gl.uniform1f(U.px, 1.15 / SM); gl.uniform1f(U.tm, t);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sh); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, white);
    const I = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); gl.uniform1f(U.mode, 2); gl.uniformMatrix4fv(U.M, false, I); gl.bindVertexArray(table.v); gl.drawArrays(gl.TRIANGLES, 0, table.n);
    gl.uniform1f(U.mode, 6); gl.bindTexture(gl.TEXTURE_2D, tex.m_seatex); gl.bindVertexArray(skyM.v); gl.drawArrays(gl.TRIANGLES, 0, skyM.n);
    const paper = (M, x, y, z, c, e, g) => { gl.uniformMatrix4fv(U.M, false, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1])); gl.uniform1f(U.mode, 5); gl.uniform1f(U.len, e); gl.uniform1f(U.hz, g); gl.vertexAttrib4f(3, ...c, 1); gl.bindVertexArray(M.f.v); gl.drawArrays(gl.TRIANGLES, 0, M.f.n); gl.uniform1f(U.mode, 1); gl.uniform1f(U.len, 1); gl.bindVertexArray(M.e.v); gl.drawArrays(gl.TRIANGLES, 0, M.e.n); };
    for (const r of ROW) paper(wavM[r.k], .55 * Math.sin(t * .75 + r.i * 1.9), .05 * Math.sin(t * 1.3 + r.i * 1.1), r.z, SEAC[r.k], .075, .70); gl.bindTexture(gl.TEXTURE_2D, tex.m_hilltex); for (const [z, c, k] of HILL) paper(hillM[k], 0, 0, z, c, .1, .72); gl.vertexAttrib4f(3, 0, 0, 0, 1);
    gl.uniform1f(U.hz, -1); gl.uniform1f(U.mode, 1); for (const q of V) { gl.uniform1f(U.len, q.h); card(q, U, 'w'); }
    gl.uniform1f(U.hz, -1); gl.uniform1f(U.mode, 0); gl.bindTexture(gl.TEXTURE_2D, tex.m_chute); gl.uniformMatrix4fv(U.M, false, RM()); gl.bindVertexArray(ribM.v); gl.drawArrays(gl.TRIANGLES, 0, ribM.n);
    // 正面：由遠到近，白邊先會貼得靚
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const q of V) if (q.flat && q.t) { gl.bindTexture(gl.TEXTURE_2D, tex[q.t]); card(q, U, 'f'); }
    const S = V.filter(q => !q.flat); S.push({ glass: 1, m: GM() }); for (const q of S) { const w = v4(VP, q.m[12], 0, q.m[14]); q.d = w[3]; const nx = q.m[8], nz = q.m[10]; q.back = nx * (EYE[0] - q.m[12]) + nz * (EYE[2] - q.m[14]) + (q.hang ? 0 : q.m[9] * EYE[1]) < 0; } for (const q of S) if (q.on) { q.d = q.on.d - .001; q.back = false; } S.sort((a, b) => b.d - a.d);
    for (const q of S) { if (q.glass) { gl.uniform1f(U.mode, 3); gl.uniformMatrix4fv(U.M, false, q.m); gl.depthMask(false); gl.bindVertexArray(glassM.v); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.depthMask(true); gl.uniform1f(U.mode, 0); continue; } gl.bindTexture(gl.TEXTURE_2D, tex[q.t]); gl.uniform1f(U.hz, q.awd ? q.sh : q.sky ? -2 : -1); card(q, U, q.back ? 'b' : 'f'); } gl.uniform1f(U.hz, -1);
    // 設施四圍嘅星星心心
    const y = G.yaw * D2R, rx = Math.cos(y), rz = -Math.sin(y), a = []; for (const n in SP3) { const s = SP3[n]; if (n !== G.hint || (G.t0 !== undefined && t - G.t0 < 2.2)) continue; const on = true; for (let i = 0; i < 12; i++) { const w = i / 12 * TAU + t * .35, z = (i % 2 ? .19 : .21) * (on ? 1.25 + .25 * Math.sin(t * 5) : 1), px = s[0] + Math.cos(w) * s[4] * 1.08, pz = s[1] + .1 + Math.sin(w) * s[5] * 1.1, py = .3 + .1 * Math.sin(t * 2.4 + i), u = i % 2 ? .5 : 0; for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) a.push(px + rx * e * z, py + f * z, pz + rz * e * z, u + (e + 1) / 4, (1 - f) / 2, 1, 1, 1, .96); } }
    for (const q of V) if (q.awd && q.sh > .75 && q.sh < 1.7) for (const [u, v, d, z] of [[.3, .82, 0, .26], [-.34, .5, .25, .17]]) {      // 光掃完：角落閃星
      const k = cl((q.sh - .75 - d) / .65), s = Math.sin(k * Math.PI) * z, m = q.m, w = M3C[q.t].a, p = [0, 1, 2].map(i => m[i] * u * w + m[4 + i] * v + m[12 + i]), n = Math.hypot(EYE[0] - p[0], EYE[1] - p[1], EYE[2] - p[2]); if (s < .01) continue; for (let i = 0; i < 3; i++) p[i] += (EYE[i] - p[i]) / n * .3;
      for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) a.push(p[0] + rx * e * s, p[1] + f * s, p[2] + rz * e * s, (e + 1) / 4, (1 - f) / 2, 1, 1, 1, 1);
    }
    gl.depthMask(false); gl.uniform1f(U.mode, 4); gl.uniformMatrix4fv(U.M, false, I); gl.bindTexture(gl.TEXTURE_2D, tex.spr); gl.bindVertexArray(spr); gl.bindBuffer(gl.ARRAY_BUFFER, sprB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, a.length / 9); gl.depthMask(true); gl.bindVertexArray(null); post(); G.frames = (G.frames || 0) + 1;
  };
  G.start = () => { try { init(); } catch (e) { G.ok = false; G.err = String(e); console.info('用返平面地圖：' + e.message); } };
  G.SP3 = SP3; G.L = L; G.gc = gc; G.info = () => ({ w: gc.width, h: gc.height, slow, cost }); return G;
})();
