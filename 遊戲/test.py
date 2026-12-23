"""用真 Chrome 模擬手指玩一次：python test.py [w h]"""
import sys,threading,http.server,functools,time,os
from playwright.sync_api import sync_playwright
OUT=os.environ['OUT']; W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1280,720); TAG=f'{W}x{H}_'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
class T(http.server.ThreadingHTTPServer): request_queue_size=256
v=T(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=v.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport={'width':W,'height':H},accept_downloads=True); g=c.new_page(); errs=[]
    g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else None)
    SINGLE=os.environ.get('SINGLE'); c.set_offline(bool(SINGLE))   # SINGLE=單檔版路徑：斷網直接開檔測
    t0=time.time(); g.goto('file:///'+SINGLE.replace('\\','/') if SINGLE else f'http://127.0.0.1:{v.server_port}/index.html'); (g.wait_for_function("GS.scene==='map'",timeout=6000) if g.wait_for_timeout(1500) is None and not errs else sys.exit('錯: '+str(errs[:4]))); print('載入',round(time.time()-t0,1),'秒')
    def xy(x,y): return g.evaluate("([x,y])=>FIT.rot?[FIT.x+(1080-y)*FIT.s,FIT.y+x*FIT.s]:[FIT.x+x*FIT.s,FIT.y+y*FIT.s]",[x,y])
    def tap(x,y,w=.25): a=xy(x,y); g.mouse.move(*a); g.mouse.down(); g.mouse.up(); time.sleep(w)
    def hit(id,w=.3):
        q=g.evaluate("id=>{const h=HIT.find(h=>h.id===id);return h&&[h.x,h.y]}",id); assert q,('冇掣',id); tap(*q,w)
    def drag(pts,step=6,w=.2,up=True):
        a=xy(*pts[0]); g.mouse.move(*a); g.mouse.down()
        for q in pts[1:]: g.mouse.move(*xy(*q),steps=step)
        if up: g.mouse.up()
        time.sleep(w)
    def shot(n): g.screenshot(path=f'{OUT}/{TAG}{n}.png')
    def ev(s): return g.evaluate(s)
    def scene(n): g.wait_for_function(f"GS.scene==='{n}'&&!TR",timeout=6000)
    head=lambda x,y: ev(f"app(HB.head,{x},{y})")
    time.sleep(1.6); shot('01地圖'); hit('m_duck',.15); shot('02撳未開放'); hit('m_princess',.45); shot('03帷幕'); scene('vanity'); print('音效',ev('AU.state()'))
    ev("(()=>{const [ac,o]=AU.node(),d=ac.createMediaStreamDestination();o.connect(d);window.REC=new MediaRecorder(d.stream);window.CH=[];REC.ondataavailable=e=>CH.push(e.data);REC.start()})()"); R0=time.time(); time.sleep(.3); shot('04化妝枱')
    g.wait_for_function("AU.said.includes('hello')",timeout=3000); demo=[]
    for k in ('blush','sticker','glitter','balm','bow','towel'):
        hit('t_'+k,1.5); demo.append((k,ev('V.show'),ev('AU.said.at(-1)'))); shot('04教學_'+k); time.sleep(1.4)
    n=ev('AU.said.length'); hit('t_towel',.1); hit('t_towel',.1); print('示範',demo,'連撳兩次只播',ev('AU.said.length')-n)
    assert all(b and k==v for k,b,v in demo),demo
    hit('t_blush',.9); L=head(120,430); R=head(410,430); drag([L,(L[0]+20,L[1]+14),(L[0]-14,L[1]+8),(L[0]+16,L[1]-10)]); hit('c_1'); drag([R,(R[0]-20,R[1]+14),(R[0]+14,R[1]),(R[0]-12,R[1]-8)],up=False); shot('05腮紅'); assert not ev('V.show'),'掃緊仲有示範'; g.mouse.up()
    hit('t_sticker'); hit('s_star'); 
    q=ev("(()=>{const h=HIT.find(h=>h.id==='s_butterfly');return [h.x,h.y]})()"); E=head(150,170); drag([q,E],up=False,step=10); shot('06拖貼紙'); g.mouse.up(); hit('s_gem'); tap(*head(266,285)); hit('s_heart'); tap(*head(112,470)); n0=ev('GS.stickers.length')
    s=ev("(()=>{const s=GS.stickers[0];return app(HB.head,s.x,s.y)})()"); drag([s,(300,250)],step=10); print('貼紙',n0,'→ 拖走一粒後',ev('GS.stickers.length')); tap(*head(380,200))
    hit('t_glitter'); a=head(170,300); d=head(380,300); drag([a,d,a],step=14); hit('t_balm'); m=head(266,510)
    x=xy(*m); g.mouse.move(*x); g.mouse.down()
    for i in range(14): g.mouse.move(x[0]+(i%2)*8,x[1]); time.sleep(.09)
    shot('07潤唇'); g.mouse.up(); hit('t_bow'); hit('w_lilac',.5); shot('08化妝完成'); print('用過',ev('nUsed()'),'閃粉',ev('GS.glitter.length'))
    hit('b_ok'); scene('wardrobe'); time.sleep(.3); shot('09衣帽間')
    bad=[]
    for i,n in enumerate(ev('SUITS')):
        hit('t_dress',.1); hit('i_dress'+n,1.15); 
        if ev('GS.suit')!=n: bad.append(n)
        g.evaluate("setAct('wave')"); time.sleep(.45); shot(f'10衫_{i:02d}{n}')
    print('換衫失敗',bad)
    hit('i_dressstar',1.1); hit('t_crown'); 
    for n in ev('Object.keys(CRN)'): hit('i_crown'+n,.6)
    shot('11皇冠'); hit('i_crownflower',.6); hit('t_shoes'); hit('i_shoescrystal',.7); shot('12鞋'); hit('t_jewel'); hit('i_jewelnheart',.7); hit('i_jewelwand_star',.9); shot('13首飾'); hit('i_jewelbouquet',1.5); shot('13花球'); time.sleep(5); print('衣帽間語音',ev('AU.said.slice(-2)'))
    print('造型',ev("[GS.suit,GS.crown,GS.shoes,GS.neck,GS.hold,GS.bow]")); hit('b_ok'); scene('ball'); B0=time.time()-R0; time.sleep(1.2); shot('14行紅地毯'); time.sleep(3); shot('15公主駕到'); hit('girl',.6); shot('16撳佢')
    fps=ev("new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>1500?r(Math.round(n/1.5)):requestAnimationFrame(f)})()})"); print('fps',fps); time.sleep(3.2)
    hit('cam',1.1); shot('17影相'); time.sleep(1.8); shot('18獎章'); time.sleep(4.5); print('語音次序',ev('AU.said'),'皇宮由',round(B0,1),'秒開始')
    import base64; open(f'{OUT}/{TAG}錄音.webm','wb').write(base64.b64decode(ev("new Promise(r=>{REC.onstop=()=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(new Blob(CH))};REC.stop()})")))
    with g.expect_download(timeout=4000) as dl: hit('b_save',.2)
    dl.value.save_as(f'{OUT}/{TAG}相.png'); hit('b_home'); scene('map'); time.sleep(.3); shot('19返地圖'); hit('m_princess'); scene('vanity'); print('返嚟仲有妝',ev('GS.stickers.length')); 
    hit('t_towel',.9); drag([head(100,150),head(430,200),head(100,330),head(430,430),head(110,520),head(420,560)],step=14); shot('20抹走'); print('抹完 貼紙',ev('GS.stickers.length'),'閃粉',ev('GS.glitter.length')); print(TAG,'錯誤',errs or '冇'); b.close()
