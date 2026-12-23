"""攀石牆由頭玩到尾：OUT=輸出資料夾 [SUIT=著邊套衫] [SINGLE=單檔版] [PART=1|2] python test_climb.py [闊 高]"""
import sys,threading,http.server,functools,time,os
from playwright.sync_api import sync_playwright
OUT=os.environ['OUT']; SINGLE=os.environ.get('SINGLE'); SUIT=os.environ.get('SUIT'); PART=os.environ.get('PART')
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1280,720); TAG=f'C{W}x{H}_'+('S_' if SINGLE else '')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
class T(http.server.ThreadingHTTPServer): request_queue_size=256
v=T(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=v.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport={'width':W,'height':H}); g=c.new_page(); errs=[]
    g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else None); c.set_offline(bool(SINGLE))
    g.goto('file:///'+SINGLE.replace('\\','/') if SINGLE else f'http://127.0.0.1:{v.server_port}/index.html'); g.wait_for_function("GS.scene==='map'",timeout=30000); ev=g.evaluate
    def xy(q): return ev("([x,y])=>FIT.rot?[FIT.x+(1080-y)*FIT.s,FIT.y+x*FIT.s]:[FIT.x+x*FIT.s,FIT.y+y*FIT.s]",list(q))
    def shot(n): g.screenshot(path=f'{OUT}/{TAG}{n}.png')
    def chk():
        if errs: print('錯',errs[:3]); shot('錯'); sys.exit(1)
    def tap(q,w=.15): a=xy(q); g.mouse.move(*a); g.mouse.down(); g.mouse.up(); time.sleep(w); chk()
    def hit(id,w=.2):
        q=ev("id=>{const h=HIT.find(h=>h.id===id);return h&&[h.x,h.y]}",id); assert q or (shot('冇掣') or 0),('冇掣',id); tap(q,w)
    def wait(s,t=12000):
        try: g.wait_for_function(s,timeout=t)
        except Exception: shot('卡住'); print('卡住',s,ev('[GS.scene,CLIMB.s&&CLIMB.s.ph]'),errs); sys.exit(1)
    ph=lambda n,t=15000: wait(f"CLIMB.s.ph==='{n}'",t)
    fpsn=lambda: ev("new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>700?r(Math.round(n/.7)):requestAnimationFrame(f)})()})")
    hold=lambda i: ev("i=>[CLIMB.t.HP(i)[0],CLIMB.t.HP(i)[1]-CLIMB.s.cy]",i)
    if SUIT: ev("n=>{GS.suit=n}",SUIT); TAG+=SUIT+'_'
    F=[]; time.sleep(.3); hit('m_climb'); wait("GS.scene==='climb'&&!TR"); time.sleep(1.9); shot('01砌石示範')
    if PART!='2':
        for i in range(6):
            q=ev("(()=>{const q=CLIMB.s.tray.filter(q=>q.on<0)[%d];return [q.x,q.y]})()"%(i%2))
            if i in(1,4): tap(q)
            else:
                e=hold(i); a,z=xy(q),xy((e[0]+20,e[1]-10)); g.mouse.move(*a); g.mouse.down(); g.mouse.move((a[0]+z[0])/2,(a[1]+z[1])/2); time.sleep(.05); g.mouse.move(*z); shot('02拖石') if i==2 else 0; g.mouse.up()
            time.sleep(.55); chk()
        assert ev("CLIMB.s.slot.every(s=>s)"); shot('03砌好'); ph('climb'); time.sleep(1); shot('04起步'); F.append(fpsn())
        tap(hold(ev("CLIMB.s.k")+3),.5); assert ev("!!CLIMB.s.slip"); shot('05甩手'); wait("!CLIMB.s.slip"); time.sleep(.2)
        while ev("CLIMB.s.k")<ev("CLIMB.t.N"):
            k=ev("CLIMB.s.k"); tap(hold(k+1),.3); assert ev("CLIMB.s.k")==k+1,('唔郁',k); shot(f'06爬{k}中') if k==5 else 0; time.sleep(.5); shot(f'06爬{k+1}') if k+1 in(3,4,6,7,9,12) else 0; time.sleep(.25)
        ph('rest'); time.sleep(1.2); shot('07手攰'); q=ev("[757,-665-CLIMB.s.cy]"); g.mouse.move(*xy(q)); g.mouse.down(); time.sleep(.8); shot('08吹吹'); time.sleep(1); g.mouse.up(); shot('09好返'); chk()
    else: ev("CLIMB.s.slot=['dome','bean','star','heart','stone','flower'];CLIMB.s.k=12;CLIMB.s.cy=-1250;CLIMB.t.phase('ring')")
    if PART=='1': ph('ring'); print(TAG,'上半','語音',ev('AU.said'),'fps',F,'錯誤',errs or '冇'); b.close(); sys.exit()
    ph('ring'); time.sleep(1.2); shot('10吊環示範')
    for i in range(3):
        n=ev("CLIMB.t.target()"); tap(n,.35); shot(f'11盪{i+1}中') if i in(0,1) else 0; time.sleep(.75); shot(f'11盪{i+1}') if i<2 else 0; time.sleep(.2)
        if i==1: F.append(fpsn())
    ph('ladder'); time.sleep(.9); shot('12繩梯')
    for i in range(6): tap((1390,400),.3); shot(f'13梯{i+1}中') if i in(1,) else 0; time.sleep(.32); shot(f'13梯{i+1}') if i in(0,1,3,5) else 0
    time.sleep(.45); shot('14跳上山頂'); ph('bell'); time.sleep(1.3); shot('15打鐘')
    for i in range(3): tap((652,570),.55); shot('16鐘響') if i==1 else 0; time.sleep(.1)
    ph('pull'); time.sleep(1.2); shot('17拉繩')
    for d in range(3):
        for j in range(9):
            if ev(f"CLIMB.s.duck>{d}||!!CLIMB.s.jd||CLIMB.s.plv>=1"): break
            if d==1: tap((1748,712),.12); continue
            a,z=xy((1748,700)),xy((1755,930)); g.mouse.move(*a); g.mouse.down()
            for s in range(1,6): g.mouse.move(a[0]+(z[0]-a[0])*s/5,a[1]+(z[1]-a[1])*s/5); time.sleep(.02)
            shot('18拉緊') if j==1 and d==0 else 0; g.mouse.up(); time.sleep(.08); chk()
        wait(f"CLIMB.s.duck>{d}")
        if d==0: time.sleep(.3); shot('19一隻')
    ph('view'); time.sleep(1.9); shot('20風景'); hit('cam'); ph('end'); time.sleep(2.2); shot('21獎章'); assert ev('CLIMB.award')==1
    hit('b_again'); ph('build'); time.sleep(.3); hit('b_back'); wait("GS.scene==='map'&&!TR"); time.sleep(.3); shot('22地圖')
    print(TAG,'語音',ev('AU.said'),'fps',F,'錯誤',errs or '冇'); b.close()
