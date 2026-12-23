"""挖沙由頭玩到尾：OUT=輸出資料夾 [PART=1或2] [SINGLE=單檔版] python test_sandpit.py [闊 高]
PART=1 挖寶（挖晒五件）＋入到沙堡；2 起沙堡（全部零件）＋裝飾＋入伙；可以同時行"""
import sys,threading,http.server,functools,time,os
from playwright.sync_api import sync_playwright
OUT=os.environ['OUT']; SINGLE=os.environ.get('SINGLE'); PART=os.environ.get('PART','12')
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1280,720); TAG=f'S{W}x{H}_'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
class T(http.server.ThreadingHTTPServer): request_queue_size=256
v=T(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=v.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport={'width':W,'height':H}); g=c.new_page(); errs=[]
    g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else None); c.set_offline(bool(SINGLE))
    g.goto('file:///'+SINGLE.replace('\\','/') if SINGLE else f'http://127.0.0.1:{v.server_port}/index.html'); g.wait_for_function("GS.scene==='map'",timeout=15000); ev=g.evaluate
    def xy(q): return ev("([x,y])=>FIT.rot?[FIT.x+(1080-y)*FIT.s,FIT.y+x*FIT.s]:[FIT.x+x*FIT.s,FIT.y+y*FIT.s]",list(q))
    def chk():
        if errs: print('錯',errs[:3]); sys.exit(1)
    def tap(q,w=.2): a=xy(q); g.mouse.move(*a); g.mouse.down(); g.mouse.up(); time.sleep(w); chk()
    def hit(id,w=.25):
        q=ev("id=>{const h=HIT.find(h=>h.id===id);return h&&[h.x,h.y]}",id); assert q,('冇掣',id); tap(q,w)
    def drag(pts,step=6,up=True):
        g.mouse.move(*xy(pts[0])); g.mouse.down()
        for q in pts[1:]: g.mouse.move(*xy(q),steps=step)
        if up: g.mouse.up()
        chk()
    def shot(n): g.screenshot(path=f'{OUT}/{TAG}{n}.png')
    def wait(s,t=9000):
        try: g.wait_for_function(s,timeout=t)
        except Exception: shot('卡住'); print('卡住',s,ev('[GS.scene,CT&&CT.ph,CT&&CT.mold,DG&&DG.got.length]'),errs); sys.exit(1)
    def scene(n): wait(f"GS.scene==='{n}'&&!TR")
    time.sleep(.4)
    if '1' in PART:
        shot('00地圖'); hit('m_sand'); scene('dig'); time.sleep(1.9); shot('01挖_示範'); tap((60,600)); assert ev('DG.m.every(m=>!m.s)')
        for i,tl in enumerate(['shovel','rake','sieve','shovel','rake']):
            hit('t_'+tl,.3)
            for k in range(3):
                hit(f'm{i}',.25)
                if i<3 and k==1: shot(f'02挖_{tl}')
                wait('!DG.act')
            wait('DG.cl&&DG.cl.pts'); hit('t_'+('spray' if i%2 else 'brush'),.1); time.sleep(1.3 if i<2 else .4)
            if i<2: shot(f'03掃_示範{i}')
            if i==0: hit('t_shovel',.1); assert ev('DG.ctool')=='brush'
            w,h=ev('[DG.cl.w,DG.cl.h]'); pts=[(1130+(1 if j%2 else -1)*w*.42,500-h*.42+j*h*.14) for j in range(7)]; drag(pts[:4],up=False)
            if i<2: shot(f'04掃緊{i}')
            for q in pts[4:]: g.mouse.move(*xy(q),steps=6)
            g.mouse.up(); wait('DG.cl.done'); time.sleep(.6)
            if i==0: shot('05搵到')
            wait(f'DG.got.length==={i+1}'); time.sleep(.3)
            if i==2: time.sleep(.5); shot('06夠三件')
        shot('07挖晒'); assert ev("DG.got[0].n==='shell'"); hit('b_ok'); scene('castle'); chk()
    if '2' not in PART: print(TAG,'挖寶 語音',ev('AU.said'),'錯誤',errs or '冇'); b.close(); sys.exit()
    if '1' not in PART: hit('m_sand'); scene('dig'); ev("DG.got=['shell','crab','dino','boat','gem'].map(n=>({n,t:0}));go('castle')"); scene('castle')
    time.sleep(1.9); shot('10淋水_示範'); tap((1760,780),.9); shot('11淋水'); wait("CT.ph==='mold'"); time.sleep(.8); shot('12揀沙模'); hit('t_cone'); assert ev("CT.ph==='mold'")   # 未有塔唔放得屋頂
    PLAN=[('gate','G'),('round','L'),('flower','R'),('square','K'),('cup','K'),('cone','L'),('hex','R'),('dome','R'),('swirl','K')]
    if W==1024: PLAN=[('square','K'),('flower','L'),('square','R'),('gate','G'),('hex','L'),('hex','K'),('cone','K'),('cup','R'),('swirl','R'),('dome','L')]
    for i,(m,s) in enumerate(PLAN):
        hit('t_'+m); wait("CT.ph==='fill'"); 
        if i in(0,1): time.sleep(1.2); shot(f'13入沙_示範{i}')
        for k in range(2):
            tap((1500,600),.35)
            if i==1 and k==0: shot('14入沙')
            wait('!CT.act')
        wait("CT.ph==='put'"); q=ev('CT.q'); t=ev(f"slotXY('{s}')")
        if i<2: time.sleep(1.4); shot(f'15放_示範{i}')
        if i==2: tap((t[0],t[1]-90))                                     # 撳個位都得
        else:
            a=(q[0],q[1]-80); drag([a,(t[0]+60,t[1]-150)],up=False)
            if i in(1,4,5): time.sleep(.12); shot(f'16拖緊{i}')
            g.mouse.move(*xy((t[0]+18,t[1]-95)),steps=4); g.mouse.up()
        if i==1: time.sleep(.42); shot('17反轉')
        wait("CT.ph==='pat'"); assert ev(f"topCol()==='{s}'"),(m,s,ev('topCol()'))
        if i<2: time.sleep(.6); shot(f'18拍{i}')
        tap((t[0],t[1]-60),.25); tap((t[0],t[1]-60),.1); wait("CT.ph==='lift'")
        if i<2: time.sleep(.9); shot(f'19拎_示範{i}')
        if i%2: tap((t[0],t[1]-60),.05)
        else: drag([(t[0],t[1]-40),(t[0],t[1]-200)])
        time.sleep(.22)
        if i<3: shot(f'20拎起{i}')
        wait("CT.ph!=='lift'"); time.sleep(.45); shot(f'21砌咗{i+1}')
    if ev("CT.ph")=='mold': hit('b_ok')
    wait("CT.ph==='deco'"); time.sleep(1.8); shot('30裝飾_示範')
    U=lambda n:ev("id=>{const h=HIT.find(h=>h.id===id);return[h.x,h.y]}",'u_'+n); L=ev('decoList()')
    for k,n in enumerate(['flag','flag2','flag3','pinwheel','parasol']): tap(U(n),.2)
    for k,n in enumerate(L[5:]):
        if k%2: tap(U(n),.2)
        else: drag([U(n),(870+k*120,700)]); time.sleep(.2)
    n0=ev('CT.deco.length'); d=ev("(()=>{const d=CT.deco[CT.deco.length-1];return[d.x,d.y]})()"); drag([d,(1500,840)]); assert ev('CT.deco.length')==n0; time.sleep(.4); shot('31裝飾完')
    hit('b_ok'); wait("CT.ph==='end'"); time.sleep(1.2); shot('32鴨仔行入去'); time.sleep(2.7); shot('33入伙'); time.sleep(1.6); shot('34獎章'); fps=ev("new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>1000?r(n):requestAnimationFrame(f)})()})"); print('語音',ev('AU.said'),'fps',fps)
    assert ev("SP.award")==1; hit('b_home'); scene('map'); time.sleep(.3); shot('35返地圖'); hit('m_sand'); scene('dig'); assert ev('DG.got.length')==0; hit('b_back'); scene('map'); hit('m_hospital'); scene('wait'); print(TAG,'錯誤',errs or '冇'); b.close()
