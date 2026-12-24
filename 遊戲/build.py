"""python build.py          → 整理素材、由 動態預覽/index.html 抽出人偶引擎 rig.js
   python build.py single   → 再出 單檔版（全部素材包埋，手機平板直接開）"""
import os,sys,json,base64,io,glob
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); PR='../公主化妝間/assets/'; RG='../動態預覽/assets/'
# ---- 人偶引擎 ----
s=open('../動態預覽/index.html',encoding='utf8').read().split('<script>')[1].split('// ---------- UI ----------')[0]
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
rep("NAMES.forEach(n => { const im = new Image(); im.onload = () => { loaded++; }; im.src = 'assets/' + n + '.png?v=' + VER; IMG[n] = im; });","// 素材由 game.js 載入")
rep("ctx.clearRect(0,0,W,H);","")
rep("const a = pose(st.t, st.act, st.actT);","const a = HOOK.pose();")
rep("ctx.save(); ctx.fillStyle = 'rgba(40,70,30,0.25)';","ctx.save(); ctx.setTransform(...HOOK.base); ctx.fillStyle = HOOK.shadow;")
rep("const root = mul(T(W/2","const root = mul(mul(HOOK.base, T(W/2"); rep("S(Z * a.squash, Z / a.squash ** 0.2));","0?0:ID), S(Z * a.squash, Z / a.squash ** 0.2));")
rep("const tm = bodyM(tm0);","const tm = HOOK.tm = bodyM(tm0);")
rep("const pose = (st.act === 'wave' && A.key === 'L') ? 'wave' : st.handPose;","const pose = HOOK.hand(A.key);")
rep("function draw(ctx, name, m,","function draw0(ctx, name, m,"); rep("function drawCrownFront(ctx, m) {","function drawCrownFront(ctx, m) {\n  if (HOOK.hideHat) return;")
rep("const BODY_S = 0.78, HEAD_S = +new URLSearchParams(location.search).get('hs') || 1.3","const BODY_S = 0.78, HEAD_S = 1.3")
rep("  if (kit && kit.under) { arms.forEach(armUp); kitBody();","  if (kit && kit.over) { kitBody(); arms.forEach(armUp); arms.forEach(armLow); }                // 闊膊外套：衫身 → 袖＋上臂 → 前臂\n  else if (kit && kit.under) { arms.forEach(armUp); kitBody();")
rep("if (hooded && st.act === 'wave') {","if (hooded && st.act === 'wave' && !HOOK.two) {")   # 捧花球就用右手揮
open('rig.js','w',encoding='utf8').write("// 由 build.py 自動抽自 ../動態預覽/index.html，唔好直接改\nconst HOOK = { base:[1,0,0,1,0,0], shadow:'rgba(120,60,90,.22)', tm:null, hideHat:false, pose:()=>pose(st.t,st.act,st.actT), hand:()=>'open', draw:null };\nfunction draw(ctx, name, m, ...r) { if (HOOK.draw && HOOK.draw(ctx, name, m, r)) return; draw0(ctx, name, m, ...r); }\n"+s)
# ---- 素材 → webp ----
used=['p%02d'%i for i in range(8)]+'p08 p13 p14 p15 p17 p18 p19 p23 p25 p26 p28 p29 p30 p31 p32 p33 p34 arm_up_a arm_up_b arm_fo_a arm_fo_b torso_shorts vest sleeve_a sleeve_b'.split()+[f'hand_{k}_{x}' for k in('open','fist','point','wave') for x in'ab']
names=[]
def conv(src,n,q=90):
    d=f'assets/{n}.webp'; names.append(n); alt=f'../小遊戲美術/成品/{n}.png'; src=alt if os.path.exists(alt) else src      # 新美術背景優先
    if not os.path.exists(d) or os.path.getmtime(d)<os.path.getmtime(src): Image.open(src).save(d,'WEBP',quality=q,method=6,exact=False)
for n in used: conv(RG+n+'.png',n)
for f in sorted(os.listdir(RG)):
    if f.startswith(('rc_','wg_','cp_')) and f.endswith('.png'): conv(RG+f,f[:-4])
for f in sorted(os.listdir(PR)):
    if f.endswith('.png'): conv(PR+f,f[:-4],86 if f.startswith('bg_') else 90)
HO='../鴨仔醫院/assets/'
for f in sorted(os.listdir(HO)):
    if f.endswith('.png'): conv(HO+f,f[:-4],86 if f.startswith('bg_') else 90)
SO='../挖沙/assets/'
for f in sorted(os.listdir(SO)):
    if f.endswith('.png'): conv(SO+f,f[:-4],86 if f.startswith('bg_') else 90)
LO='../滑滑梯/assets/'
for f in sorted(os.listdir(LO)):
    if f.endswith('.png'): conv(LO+f,f[:-4],86 if f.startswith('bg_') else 90)
BO='../髮型屋/assets/'
for f in sorted(os.listdir(BO)):
    if f.endswith('.png'): conv(BO+f,f[:-4],86 if f.startswith('bg_') else 90)
WO='../鞦韆/assets/'
for f in sorted(os.listdir(WO)):
    if f.endswith('.png'): conv(WO+f,f[:-4],86 if f.startswith('bg_') else 90)
NO='../魚塘/assets/'
for f in sorted(os.listdir(NO)):
    if f.endswith('.png'): conv(NO+f,f[:-4],86 if f.startswith('bg_') else 90)
CO='../攀石牆/assets/'
for f in sorted(os.listdir(CO)):
    if f.endswith('.png'): conv(CO+f,f[:-4],86 if f.startswith('bg_') else 90)
M3O='../首頁3D/assets/'
for f in sorted(os.listdir(M3O)):
    if f.endswith('.png'): conv(M3O+f,f[:-4],82)
conv('../地圖_v2/公園地圖_v4.png','bg_map',88)      # 冇 WebGL2 先會用
for f in os.listdir('assets'):
    if f[:-5] not in names: os.remove('assets/'+f)
open('assets.js','w',encoding='utf8').write('const ASSETS='+json.dumps(names)+';const KPART='+json.dumps(json.load(open('../挖沙/沙模/零件.json')))+';const SLP='+json.dumps({k:v for f in sorted(glob.glob('../滑滑梯/滑梯模型/零件_*.json')) for k,v in json.load(open(f)).items()},separators=(',',':'))+';const M3C='+open('../首頁3D/輪廓.json').read()+';')
vo={}
for VS in ('../公主化妝間/聲音/成品/','../鴨仔醫院/聲音/成品/','../挖沙/聲音/成品/','../滑滑梯/聲音/成品/','../髮型屋/聲音/成品/','../鞦韆/聲音/成品/','../魚塘/聲音/成品/','../攀石牆/聲音/成品/'): vo.update({f[:-4]:base64.b64encode(open(VS+f,'rb').read()).decode() for f in sorted(os.listdir(VS)) if f.endswith('.mp3')})
open('voice.js','w',encoding='utf8').write('const VOX='+json.dumps(vo)+';'); print(len(vo),'段聲')
size=sum(os.path.getsize('assets/'+f) for f in os.listdir('assets')); print(len(names),'件素材',round(size/1e6,1),'MB')
if 'single' in sys.argv:
    h=open('index.html',encoding='utf8').read(); data={n:'data:image/webp;base64,'+base64.b64encode(open(f'assets/{n}.webp','rb').read()).decode() for n in names}
    for j in('assets.js','rig.js','voice.js','audio.js','game.js','map3d.js','settings.js','hospital.js','sandpit.js','slide.js','salon.js','swing.js','pond.js','climb.js','save.js','stage.js'):
        t=f'<script src="{j}"></script>'; assert h.count(t)==1,j; c=open(j,encoding='utf8').read().replace('</script','<\\/script'); h=h.replace(t,'<script>'+('const DATA='+json.dumps(data)+';' if j=='assets.js' else '')+c+'</script>')
    open('../啊呱呱鴨鴨公園_單檔版.html','w',encoding='utf8').write(h); print('單檔版',round(len(h)/1e6,1),'MB')
    o=h.replace(',viewport-fit=cover','').replace('</title>','</title>\n<meta name="claude:search" content="A touch game for a small child, set in a crayon-and-cardboard duck park. The home map is a 3D pop-up scene of standing paper cards that turns when dragged or when the phone is tilted, and a settings panel dresses the puppet and switches sound and tilt. Tap a building on the map to play: a princess dressing room with make-up, stickers, gowns and a ball, or a duck hospital where sick ducklings are treated with a thermometer, X-ray, plasters and stickers, or a sandpit where toys are dug up and a sandcastle is built from moulds, or a playground slide that is assembled from pieces and ridden with ducklings into a ball pit, or a hair salon where ducks get their hair washed, cut, dyed and curled, or a swing that is pumped with the legs, where the rider gives high fives with her feet and stamps footprint pictures, or a forest pond where small animals are scooped with a net, stepping stones are laid for ducklings and every animal is set free again, or a climbing wall that is built from holds and climbed hand over hand to a bell at the top. Spoken prompts are in Cantonese. Also known as a dress-up game or toy doctor game.">',1); open('../啊呱呱鴨鴨公園_線上版.html','w',encoding='utf8').write(o)   # 線上版（私人連結）
