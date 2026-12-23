"""鞦韆由頭玩到尾：OUT=輸出資料夾 [SUIT=著邊套衫] [SINGLE=單檔版] python test_swing.py [闊 高]"""
import sys,threading,http.server,functools,time,os
from playwright.sync_api import sync_playwright
OUT=os.environ['OUT']; SINGLE=os.environ.get('SINGLE'); SUIT=os.environ.get('SUIT')
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1280,720); TAG=f'W{W}x{H}_'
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
        q=ev("id=>{const h=HIT.find(h=>h.id===id);return h&&[h.x,h.y]}",id); assert q or (shot('冇掣') or 0),('冇掣',id,ev('[SWING.s&&SWING.s.ph,SWING.s&&SWING.s.hit,!!TR]')); tap(q,w)
    def wait(s,t=12000):
        try: g.wait_for_function(s,timeout=t)
        except Exception: shot('卡住'); print('卡住',s,ev('[GS.scene,SWING.s&&SWING.s.ph]'),errs); sys.exit(1)
    ph=lambda n,t=15000: wait(f"SWING.s.ph==='{n}'",t)
    if SUIT: ev("n=>{GS.suit=n}",SUIT); TAG+=SUIT+'_'
    time.sleep(.3); hit('m_swing'); wait("GS.scene==='swing'&&!TR"); time.sleep(1.8); shot('01揀座椅'); hit(os.environ.get('SEAT','k_berry')); time.sleep(.95); shot('02跳上去'); ph('swing'); time.sleep(1.1); shot('03示範')
    g.mouse.move(*xy((960,720))); t0=time.time(); last=0
    while ev("SWING.s.ph")=='swing':
        g.mouse.down(); time.sleep(.9); 
        if last<8 and ev("SWING.s.a>SWING.s.A*.7"): last+=1; shot(f'04盪{last}')
        g.mouse.up(); time.sleep(.12); chk(); assert time.time()-t0<60,('盪唔到',ev('[SWING.s.A,SWING.s.hit]'))
    print('盪用咗',round(time.time()-t0,1),'秒'); time.sleep(.9); shot('05手印')
    for r in range(6):
        wait(f"SWING.s.r==={r}&&!SWING.s.join&&!SWING.s.slap&&now-SWING.s.rt>.9",12000)
        if r==3: time.sleep(.3); shot('06到小鴨')
        for q in ev("SWING.s.tg.map(t=>[t.x,t.y])"): tap(q,.2)
        g.wait_for_function("SWING.s.slap",timeout=9000); time.sleep(.12); shot(f'07啪{r}')
        if r==2: g.wait_for_function("SWING.s.join&&now-SWING.s.join.t>.35",timeout=5000); shot('08換人a'); time.sleep(.75); shot('08換人b')
    ph('paint'); time.sleep(2.6); shot('09示範'); P=[(420,300),(700,220),(1100,240),(1450,300),(330,620),(640,520),(1300,560),(1600,560)]
    for i,q in enumerate(P):
        hit(f'c_{i%6}',.1)
        if i==5: hit('r_1')
        n=ev('SWING.s.prints'); tap(q,0); g.wait_for_function("SWING.s.kicks[0]&&SWING.s.kicks[0].t&&now-SWING.s.kicks[0].t>.36",timeout=4000); shot(f'10印{i}') if i in(0,1,4,6) else 0; wait(f'SWING.s.prints>{n}',4000)
    time.sleep(.8); shot('11畫好'); fps=ev("new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>1000?r(n):requestAnimationFrame(f)})()})")
    hit('b_ok'); ph('all'); time.sleep(.9); shot('12幅畫'); time.sleep(2.3); shot('13一齊盪')
    for i in range(6):
        if ev("SWING.s.ph")=='all': hit(['a_me','a_0','a_1','a_2'][i%4],.25)
    fps2=ev("new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>1000?r(n):requestAnimationFrame(f)})()})"); ph('end',15000); time.sleep(1.9); shot('14獎章'); assert ev('SWING.award')==1
    hit('b_again'); ph('pick'); hit('b_back'); wait("GS.scene==='map'&&!TR"); time.sleep(.3); shot('15地圖')
    print(TAG,'語音',ev('AU.said'),'fps',fps,fps2,'錯誤',errs or '冇'); b.close()
