"""3D 首頁同設置：OUT=輸出資料夾 [SINGLE=單檔版] [PART=1 手勢同設施｜2 傾斜、設置、換裝、冇 WebGL2] python test_home.py [闊 高]"""
import sys,threading,http.server,functools,time,os
from playwright.sync_api import sync_playwright
OUT=os.environ['OUT']; SINGLE=os.environ.get('SINGLE'); PART=os.environ.get('PART')
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1280,720); TAG=f'H{W}x{H}_'+('S_' if SINGLE else '')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
class T(http.server.ThreadingHTTPServer): request_queue_size=256
v=T(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=v.serve_forever,daemon=True).start()
URL='file:///'+SINGLE.replace('\\','/') if SINGLE else f'http://127.0.0.1:{v.server_port}/index.html'; FAC='princess hospital swing salon sand slide climb pond'.split()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport={'width':W,'height':H}); g=c.new_page(); errs=[]
    def hook(g): g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else None)
    hook(g); c.set_offline(bool(SINGLE)); up=lambda: g.wait_for_function("GS.scene==='map'&&!TR&&(!M3.ok||now-M3.t0>2.3)",timeout=30000); g.goto(URL); up(); ev=lambda *a: g.evaluate(*a)
    xy=lambda q: ev("([x,y])=>FIT.rot?[FIT.x+(1080-y)*FIT.s,FIT.y+x*FIT.s]:[FIT.x+x*FIT.s,FIT.y+y*FIT.s]",list(q))
    shot=lambda n: g.screenshot(path=f'{OUT}/{TAG}{n}.png')
    def ok(c,*m):
        if not c or errs: shot('錯'); print(TAG,'失敗',m,errs[:3]); sys.exit(1)
    def tap(q,w=.15,jit=0):
        a=xy(q); g.mouse.move(*a); g.mouse.down()
        if jit: g.mouse.move(a[0]+jit,a[1]+jit*.6); g.mouse.move(a[0]+jit*.7,a[1])
        g.mouse.up(); time.sleep(w)
    at=lambda id: ev("id=>{const h=HIT.find(h=>h.id===id);return h&&[h.x,h.y]}",id)
    def hit(id,w=.2,jit=0): q=at(id); ok(q,'冇掣',id); tap(q,w,jit)
    def drag(a,z,up=True):
        a,z=xy(a),xy(z); g.mouse.move(*a); g.mouse.down()
        for i in range(1,9): g.mouse.move(a[0]+(z[0]-a[0])*i/8,a[1]+(z[1]-a[1])*i/8); time.sleep(.012)
        if up: g.mouse.up()
    def scene(n): 
        try: g.wait_for_function(f"GS.scene==='{n}'&&!TR",timeout=9000)
        except Exception: ok(0,'入唔到',n,ev('GS.scene'))
    ok(ev('M3.ok'),'3D 未開到',ev('M3.err')); time.sleep(.8); shot('01正面')
    if PART!='2':
        # 拖：手指向右 → 場景跟手轉；方向要跟畫面（直揸轉 90 度都一樣）；有上下限；放手彈返
        drag((960,1040),(1500,1040),False); time.sleep(.5); y=ev('M3.yaw'); ok(y<-15,'右拖冇轉',y); shot('02右拖'); g.mouse.up(); ok(ev("GS.scene")=='map' and not ev('!!TR'),'拖完當咗撳')
        drag((1500,1040),(100,1040),False); time.sleep(.5); y=ev('M3.yaw'); ok(20<y<=40,'左拖',y); shot('03左拖'); g.mouse.up(); drag((960,300),(960,1000),False); time.sleep(.5); q=ev('M3.pitch'); ok(5<q<=19,'向下拖冇俯',q); shot('04俯視'); g.mouse.up(); drag((960,1000),(960,150),False); time.sleep(.5); q=ev('M3.pitch'); ok(-9<=q<-3,'向上拖',q); shot('05平視'); g.mouse.up(); time.sleep(4.5); ok(abs(ev('VIEW.y'))<3 and abs(ev('VIEW.p'))<3,'冇彈返',ev('[VIEW.y,VIEW.p]'))
        a=[]; [a.append(ev('M3.yaw')) or time.sleep(.35) for _ in range(5)]; ok(max(a)-min(a)>.2,'冇自己擺',a)
        # 八個設施＋大黃鴨：喺每個角度，投影位置都要認得啱
        bad=ev("""()=>{const r=[],s=[VIEW.y,VIEW.p];for(const y of[-37,-25,-12,0,12,25,37])for(const p of[-8,-4,0,8,17]){M3.yaw=y;M3.pitch=p;M3.render(now);for(const q of SPOT){const h=M3.spot(q.n);if(h.x<30||h.x>1890||h.y<30||h.y>1050)r.push([q.n,y,p,'出界',h.x|0,h.y|0]);HIT=SPOT.map(z=>{const e=M3.spot(z.n);return{id:'m_'+z.n,x:e.x,y:e.y,r:e.r}});const n=spotAt(h.x,h.y);if(n!==q.n)r.push([q.n,y,p,n])}}return r}"""); ok(not bad,'撳錯設施',len(bad),bad[:12])
        fr=[]
        for i,n in enumerate(FAC):                                                                                   # 真係轉完再撳入去；手指震 8px 都當撳
            up(); time.sleep(.15); d=[0,420,-420,250,-250,420,-420,0][i]
            if d: drag((960,1045),(960+d,1045)); time.sleep(.3)
            hit('m_'+n,.35,jit=8 if i%2 else 0); shot(f'06入_{n}') if i in(1,2) else 0; g.wait_for_function("GS.scene!=='map'&&!TR",timeout=9000); f0=ev('M3.frames'); time.sleep(.25); ok(ev('M3.frames')==f0 and ev("M3.gc.style.visibility")=='hidden','入咗遊戲仲繪緊 3D',n); fr.append(ev('GS.scene'))
            hit('b_back',.1) if ev("HIT.some(h=>h.id==='b_back')") else ev("go('map')")
        up(); ok(len(set(fr))==8,'場景唔齊',fr); time.sleep(.6); hit('m_duck',.12); shot('07撳大黃鴨'); ok(ev("GS.scene")=='map','大黃鴨')
        fps=ev("new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>1000?r(n):requestAnimationFrame(f)})()})"); print(TAG,'手勢、設施通過',fr,'fps',fps,ev('M3.info()'))
    if PART!='1':
        # 傾斜：Chrome 模擬感應器。直揸起 60 度，左右轉同前後傾都要啱方向
        if not SINGLE:
            s=c.new_cdp_session(g); O=lambda a,b_,c_: s.send('DeviceOrientation.setDeviceOrientationOverride',dict(alpha=a,beta=b_,gamma=c_)); up(); O(0,45,0); ev('GY.start(false)'); time.sleep(.4); O(0,45.01,0); time.sleep(.3); ok(ev('GY.st')=='ok','收唔到感應',ev('GY.st')); O(0,46,0); time.sleep(.3); ev('GY.zero()'); O(0,45,0); time.sleep(.3); rot=ev('FIT.rot')
            O(0,70,0); time.sleep(.35); A=ev('[GY.yaw,GY.pitch]'); O(0,45,0); time.sleep(.35); Z=ev('[GY.yaw,GY.pitch]'); O(0,20,0); time.sleep(.35); B_=ev('[GY.yaw,GY.pitch]'); O(0,45,0); time.sleep(.2); O(0,45,20); time.sleep(.35); C_=ev('[GY.yaw,GY.pitch]'); time.sleep(.4); shot('08傾斜'); m=ev('[M3.yaw,M3.pitch]')
            k=0 if rot else 1; ok(abs(A[k])>18 and A[k]*B_[k]<0 and abs(A[1-k])<4 and abs(Z[k])<5 and abs(C_[1-k])>8,'傾斜方向',rot,A,Z,B_,C_); ok(A[k]>0 if not rot else A[k]<0,'傾斜正負',rot,A); ok(max(abs(m[0]),abs(m[1]))>7,'3D 冇跟傾斜',m); print(TAG,'傾斜',rot,'前傾',[round(x) for x in A],'後',[round(x) for x in B_],'側',[round(x) for x in C_])
        hit('b_gear',.5); ok(ev('GS.scene')=='set','開唔到設置'); time.sleep(.3); shot('09設置')
        for n in ev('SUITS'): hit('i_dress'+n,1.0); ok(ev('GS.suit')==n,'換唔到衫',n); shot('10衫_'+n) if n in('rain','mermaid') else 0
        hit('i_dressbutterfly',1); hit('t_crown'); shot('11皇冠'); hit('i_crownice',.7); hit('t_shoes'); hit('i_shoesstar',.7); shot('12鞋'); hit('t_neck'); hit('i_neckduck',.7); hit('t_hold'); hit('i_holdwand_star',.9); shot('13手持')
        L=['butterfly','ice','star','duck','wand_star']; now=lambda: ev("[GS.suit,GS.crown,GS.shoes,GS.neck,GS.hold]"); ok(now()==L,'造型',now())
        s0=ev('AU.isOn()'); hit('w_snd'); ok(ev('AU.isOn()')!=s0,'聲音掣'); hit('w_snd2'); ok(ev('AU.isOn()')==s0,'聲音掣'); t0=ev("GY.on&&(GY.st==='ok'||GY.st==='wait')"); hit('w_tilt'); shot('14開關'); ok(ev("GY.on")!=t0,'傾斜掣'); a=ev('GY.on'); g.wait_for_timeout(1700)
        hit('t_dress'); hit('i_dressrose',.02); hit('b_ok',.3); ok(ev('GS.scene')=='map' and ev('GS.suit')=='rose','撳快咗就唔記得件衫'); ev("GS.suit='butterfly';saveLook()"); ev('fresh()'); ok(now()==L,'fresh 洗走咗',now()); g.reload(); up(); ok(now()==L,'重開唔記得',now()); ok(ev('GY.on')==a,'傾斜開關唔記得')
        time.sleep(.5); hit('m_sand',.2); scene('sand') if ev("'sand' in SCN") else g.wait_for_function("GS.scene!=='map'&&!TR"); time.sleep(1.2); ok(now()==L,'入遊戲甩咗造型'); shot('15著住入沙池')
        g2=b.new_context(viewport={'width':W,'height':H}); g2.add_init_script("const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:o.call(this,t,...a)}"); g=g2.new_page(); hook(g); g.goto(URL); up(); time.sleep(.5); ok(not ev('M3.ok'),'應該退返平面'); shot('16平面後備'); hit('b_gear',.6); shot('17平面設置'); hit('b_ok',.3); hit('m_pond',.3); scene('pond'); print(TAG,'傾斜、設置、造型、平面後備通過')
    print(TAG,'錯誤',errs or '冇'); b.close()
