"""髮型屋由頭玩到尾：OUT=輸出資料夾 [N=做幾多隻] [SINGLE=單檔版] python test_salon.py [闊 高]"""
import sys,threading,http.server,functools,time,os
from playwright.sync_api import sync_playwright
OUT=os.environ['OUT']; SINGLE=os.environ.get('SINGLE'); N=int(os.environ.get('N','2'))
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1280,720); TAG=f'B{W}x{H}_'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
class T(http.server.ThreadingHTTPServer): request_queue_size=256
v=T(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=v.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport={'width':W,'height':H}); g=c.new_page(); errs=[]
    g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else None); c.set_offline(bool(SINGLE))
    g.goto('file:///'+SINGLE.replace('\\','/') if SINGLE else f'http://127.0.0.1:{v.server_port}/index.html'); g.wait_for_function("GS.scene==='map'",timeout=20000); ev=g.evaluate
    def xy(q): return ev("([x,y])=>FIT.rot?[FIT.x+(1080-y)*FIT.s,FIT.y+x*FIT.s]:[FIT.x+x*FIT.s,FIT.y+y*FIT.s]",list(q))
    def shot(n): g.screenshot(path=f'{OUT}/{TAG}{n}.png')
    def chk():
        if errs: print('錯',errs[:3]); shot('錯'); sys.exit(1)
    def tap(q,w=.15): a=xy(q); g.mouse.move(*a); g.mouse.down(); g.mouse.up(); time.sleep(w); chk()
    def hit(id,w=.2):
        q=ev("id=>{const h=HIT.find(h=>h.id===id);return h&&[h.x,h.y]}",id); assert q or (shot('冇掣') or 0),('冇掣',id,ev('[SALON.s&&SALON.s.ph,SALON.s&&SALON.s.tool,!!TR]')); tap(q,w)
    def wait(s,t=12000):
        try: g.wait_for_function(s,timeout=t)
        except Exception: shot('卡住'); print('卡住',s,ev('[GS.scene,SALON.s&&SALON.s.ph]'),errs); sys.exit(1)
    def drag(L,n=None,hold=0,step=5):                                     # 鴨仔座標
        P=[xy(ev('q=>SALON.t.L2S(...q)',list(q))) for q in L]; g.mouse.move(*P[0]); g.mouse.down()
        for q in P[1:]: g.mouse.move(*q,steps=step); time.sleep(.05)
        if n: shot(n)
        if hold: time.sleep(hold)
        g.mouse.up(); chk()
    ph=lambda n,t=12000: wait(f"SALON.s.ph==='{n}'",t); st=lambda s: ev('SALON.s.'+s)
    def until(cond,path,tag=None,lim=25):
        k=0
        while not ev(cond) and k<lim: drag(path,tag if k==1 else None); k+=1
        assert ev(cond),(cond,'做唔完',k); return k
    time.sleep(.3); hit('m_salon'); wait("GS.scene==='salon'&&!TR"); time.sleep(1.9); shot('01揀客人')
    order=[int(k) for k in os.environ.get('ORDER','1032')][:N]
    for r,i in enumerate(order):
        T_=f'{r}_'; hit(f'd_{i}'); ph('chair'); time.sleep(.7); shot(T_+'02揀椅') if r<1 else 0; hit(['k_horse','k_car'][r%2]); ph('wash'); time.sleep(1.9 if r<2 else .2); shot(T_+'03洗頭示範') if r<2 else 0
        arc=[(30,110),(40,50),(90,20),(150,10),(210,30),(245,80),(250,120)]; until("SALON.s.cur.foam.length>=18",arc); 
        if r==0: drag([(140,10),(138,-30),(140,-70),(138,-100)],None,0,8)
        shot(T_+'04泡泡'); time.sleep(.1); hit('b_ok'); ph('rinse'); time.sleep(.3)
        if r==0: time.sleep(1.6); shot('05沖水示範')
        until("SALON.s.ph!=='rinse'",[(40,120),(50,30),(130,-10),(220,30),(240,130),(150,40),(140,-90),(60,60)],T_+'05沖水'); wait("['dry','style'].includes(SALON.s.ph)"); time.sleep(.3); shot(T_+'06濕')
        until("SALON.s.ph!=='dry'",[(30,150),(30,60),(130,20),(240,60),(250,170),(140,60)],T_+'06吹乾'); ph('style'); time.sleep(1.5); shot(T_+'07整髮示範') if r<1 else 0
        a0=ev("SALON.s.cur.h.reduce((s,h)=>s+h.len,0)")
        if i==1: drag([(330,170),(200,170)],T_+'08剪'); drag([(-60,170),(70,170)]); drag([(40,86),(235,86)]); time.sleep(.3); shot(T_+'08剪完')
        elif i==0: drag([(40,80),(235,80)]); drag([(-60,90),(40,60)]); drag([(330,60),(230,30)]); shot(T_+'08剪完')
        else: drag([(-40,80),(240,80)]); drag([(330,40),(-60,-10)],T_+'08剪完')
        a1=ev("SALON.s.cur.h.reduce((s,h)=>s+h.len,0)"); assert a1<a0-60,('剪唔到',a0,a1)
        if r==0: time.sleep(2.3); shot('08唔好郁')
        hit('t_comb'); drag([(20,40),(0,150),(20,40),(0,150)],None); drag([(255,40),(280,150),(255,40),(280,150)],T_+'09梳'); drag([(60,30),(210,30)])
        hit('t_grow'); l0=ev("SALON.s.cur.h.reduce((s,h)=>s+h.len,0)"); drag([(250,60),(262,130)],T_+'10生髮',.8); assert ev("SALON.s.cur.h.reduce((s,h)=>s+h.len,0)")>l0
        hit('t_roller'); time.sleep(.2); 
        if r==1: hit('c_4')
        for k in range(3): drag([(20,30+k*45),(60,10+k*45),(140,0+k*36),(220,10+k*45),(260,30+k*45)],T_+'11染' if k==1 else None,0,9)
        drag([(50,50),(230,50),(230,75),(50,75)],None,0,9); assert ev("SALON.s.used.roller")==1; shot(T_+'11染完')
        if r!=1: hit('t_curl'); drag([(255,60),(270,160),(255,60),(270,160)],T_+'12捲',.4); drag([(20,60),(5,160),(20,60),(5,160)],None,.4); shot(T_+'12捲完')
        hit('b_ok'); ph('deco'); time.sleep(1.4); shot(T_+'13頭飾示範') if r<1 else 0
        hit('u_bow_yellow'); q=ev("HIT.find(h=>h.id==='u_crown_flower')&&[HIT.find(h=>h.id==='u_crown_flower').x,972]"); g.mouse.move(*xy(q)); g.mouse.down(); g.mouse.move(*xy((1040,420)),steps=6); time.sleep(.1); shot(T_+'13拖緊'); g.mouse.up(); hit('u_sticker_heart'); assert ev('SALON.s.cur.deco.length')==3; time.sleep(.3); shot(T_+'13頭飾')
        hit('b_ok'); ph('mirror'); time.sleep(2.6); shot(T_+'14照鏡')
        if r<N-1: hit('b_ok'); ph('pick'); time.sleep(.6); shot(T_+'15下一位')
    fps=ev("new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>1000?r(n):requestAnimationFrame(f)})()})")
    if N<4: q=ev("(()=>{const h=HIT.filter(h=>h.id==='b_ok').sort((a,b)=>b.x-a.x)[0];return[h.x,h.y]})()"); tap(q)
    else: hit('b_ok')
    ph('show'); time.sleep(1.6); shot('16髮型騷'); ph('end',15000); time.sleep(2.2); shot('17獎章'); hit('d_0'); assert ev('SALON.award')==1
    hit('b_again'); ph('pick'); hit('b_back'); wait("GS.scene==='map'&&!TR"); time.sleep(.3); shot('18地圖')
    print(TAG,'語音',ev('AU.said'),'fps',fps,'錯誤',errs or '冇'); b.close()
