"""魚塘由頭玩到尾：OUT=輸出資料夾 [SUIT=著邊套衫] [NET=k_0|k_1|k_2] [SINGLE=單檔版] python test_pond.py [闊 高]"""
import sys,threading,http.server,functools,time,os
from playwright.sync_api import sync_playwright
OUT=os.environ['OUT']; SINGLE=os.environ.get('SINGLE'); SUIT=os.environ.get('SUIT')
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1280,720); TAG=f'N{W}x{H}_'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
class T(http.server.ThreadingHTTPServer): request_queue_size=256
v=T(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=v.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport={'width':W,'height':H}); g=c.new_page(); errs=[]
    g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else None); c.set_offline(bool(SINGLE))
    g.goto('file:///'+SINGLE.replace('\\','/') if SINGLE else f'http://127.0.0.1:{v.server_port}/index.html'); g.wait_for_function("GS.scene==='map'",timeout=20000); ev=g.evaluate
    def xy(q): return ev("([x,y])=>FIT.rot?[FIT.x+(1080-y)*FIT.s,FIT.y+x*FIT.s]:[FIT.x+x*FIT.s,FIT.y+y*FIT.s]",list(q))
    def shot(n):
        g.screenshot(path=f'{OUT}/{TAG}{n}.png')
    def chk():
        if errs: print('錯',errs[:3]); shot('錯'); sys.exit(1)
    def tap(q,w=.15): a=xy(q); g.mouse.move(*a); g.mouse.down(); g.mouse.up(); time.sleep(w); chk()
    def hit(id,w=.2):
        q=ev("id=>{const h=HIT.find(h=>h.id===id);return h&&[h.x,h.y]}",id); assert q or (shot('冇掣') or 0),('冇掣',id,ev('[POND.s&&POND.s.ph,!!TR]')); tap(q,w)
    def wait(s,t=12000):
        try: g.wait_for_function(s,timeout=t)
        except Exception: shot('卡住'); print('卡住',s,ev('[GS.scene,POND.s&&POND.s.ph]'),errs); sys.exit(1)
    ph=lambda n,t=15000: wait(f"POND.s.ph==='{n}'",t)
    def go(a,b,n=9,w=.02,up=True):
        g.mouse.move(*xy(a)); g.mouse.down()
        for i in range(1,n+1): g.mouse.move(*xy((a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))); time.sleep(w)
        if up: g.mouse.up()
        chk()
    fpsn=lambda: ev("new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>700?r(Math.round(n/.7)):requestAnimationFrame(f)})()})")
    if SUIT: ev("n=>{GS.suit=n}",SUIT); TAG+=SUIT+'_'
    time.sleep(.3); hit('m_pond'); wait("GS.scene==='pond'&&!TR"); time.sleep(1.8); shot('01揀網'); hit(os.environ.get('NET','k_0')); time.sleep(.75); shot('02跳落水'); ph('scoop'); time.sleep(1.5); shot('03示範')
    t0=time.time(); k=0; F=[]
    while ev("new Set(POND.s.got).size")<7:
        chk(); assert time.time()-t0<75,('撈唔晒',ev('[POND.s.an.map(a=>[a.n,a.x|0,a.y|0,a.hide]),POND.s.got]'))
        if ev("!!POND.s.lift||!POND.s.an.length"): time.sleep(.1); continue
        q=ev("(()=>{const a=POND.s.an.find(a=>a.hide===undefined&&!a.hop&&!a.lead)||POND.s.an.find(a=>!a.lead);const p=a.hide!==undefined?POND.s.pads[a.hide]:a;return [a.n,Math.min(1600,Math.max(160,p.x+(a.hide!==undefined?-40:0))),p.y-(a.n==='frog'||a.n==='snail'?50:0),a.hide]})()")
        a=ev("POND.s.N"); go(a,(q[1],q[2]),7,.02,False); time.sleep(.5); chk()
        if ev("!!POND.s.lift&&!POND.s.lift.q"): k+=1; time.sleep(.12); shot(f'04撈{k}_{q[0]}')
        g.mouse.up()
        if k==2 and not F: F.append(fpsn())
    print('撈用咗',round(time.time()-t0,1),'秒',ev('POND.s.got')); ph('look'); time.sleep(1.4); shot('05睇桶')
    for i,n in enumerate(['frog','gold','turtle','snail','shrimp','tad','blue']):
        hit('a_'+n,.3); shot(f'06撳{n}') if i in(0,1,3) else 0; time.sleep(.45)
    hit('b_ok'); ph('stone'); time.sleep(1.8); shot('07砌石示範')
    for i in range(5):
        q=ev("(()=>{const q=POND.s.st.find(q=>q.slot===null);return [q.x,q.y]})()")
        if i==3: tap(q)
        else:
            e=ev(f"[POND.t.SL[{i}].x,POND.t.SL[{i}].y]"); go(q,(e[0]+20,e[1]-30),8,.02,False)
            if i==1: shot('08拖石')
            g.mouse.up()
        time.sleep(.68); shot(f'09落水{i}') if i in(0,4) else 0; time.sleep(.3); chk()
    ph('cross'); time.sleep(1.3); shot('10過河示範'); i=0
    while not ev("POND.s.done2"):
        tap((960,500),.25); i+=1; shot(f'11跳{i}') if i in(2,7,14,20) else 0; time.sleep(.38); assert i<40
    time.sleep(1.2); shot('12過晒'); F.append(fpsn()); ph('free'); time.sleep(1.8); shot('13放返示範')
    for i in range(7):
        n0=ev("POND.s.q.length"); go((330,800),(700+i*90,500+i*50),8,.02,False)
        if i in(0,1,3): shot(f'14拎住{i}')
        g.mouse.up(); time.sleep(.25); shot('14飛') if i==0 else 0; time.sleep(.25); chk(); assert ev("POND.s.q.length")==n0-1
    time.sleep(1.3); shot('15返晒屋企'); ph('big'); time.sleep(2.6); shot('16大魚影')
    for i in range(3):
        wait("!POND.s.J"); time.sleep(.3); tap(([700,720],[1150,740],[520,700])[i],0); wait("POND.s.J&&now-POND.s.J.t>.4"); shot(f'17跳{i}')
        if i==1: F.append(fpsn())
    ph('end'); time.sleep(2); shot('18獎章'); assert ev('POND.award')==1
    hit('b_again'); ph('pick'); hit('b_back'); wait("GS.scene==='map'&&!TR"); time.sleep(.3); shot('19地圖')
    print(TAG,'語音',ev('AU.said'),'fps',F,'錯誤',errs or '冇'); b.close()
