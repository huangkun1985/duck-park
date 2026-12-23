"""滑滑梯由頭玩到尾：OUT=輸出資料夾 [SEQ=wave,spiral,bells] [SINGLE=單檔版] python test_slide.py [闊 高]"""
import sys,threading,http.server,functools,time,os
from playwright.sync_api import sync_playwright
OUT=os.environ['OUT']; SINGLE=os.environ.get('SINGLE'); SEQ=os.environ.get('SEQ','wave,spiral,bells').split(','); SEAT=os.environ.get('SEAT','ring'); LAND=os.environ.get('LAND','ball')
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1280,720); TAG=f'L{W}x{H}_{"".join(k[0]+k[1] for k in SEQ)}_'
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
        if errs: print('錯',errs[:3]); shot('錯'); sys.exit(1)
    def shot(n): g.screenshot(path=f'{OUT}/{TAG}{n}.png')
    def tap(q,w=.2): a=xy(q); g.mouse.move(*a); g.mouse.down(); g.mouse.up(); time.sleep(w); chk()
    def pos(id):
        q=ev("id=>{const h=HIT.find(h=>h.id===id);return h&&[h.x,h.y]}",id); assert q,('冇掣',id); return q
    def hit(id,w=.25): tap(pos(id),w)
    def wait(s,t=12000):
        try: g.wait_for_function(s,timeout=t)
        except Exception: shot('卡住'); print('卡住',s,ev('[GS.scene,SD&&SD.ph,SD&&SD.pcs,SD&&SD.q.length]'),errs); sys.exit(1)
    def scene(n): wait(f"GS.scene==='{n}'&&!TR")
    time.sleep(.3); hit('m_slide'); scene('slide'); time.sleep(1.9); shot('01砌_示範'); tap((60,500)); assert ev('SD.pcs.length')==0
    for i,k in enumerate(SEQ):
        a=pos('t_'+k)
        if i==1: tap(a,.1)                                              # 撳一下都得
        else:
            m=ev('lp(SD.next)'); g.mouse.move(*xy(a)); g.mouse.down(); g.mouse.move(*xy((m[0]+120,m[1]+60)),steps=8); time.sleep(.1); chk()
            if i==0: shot('02拖緊')
            g.mouse.up()
        wait(f'SD.pcs.length==={i+1}'); time.sleep(.45); shot(f'03砌咗{i+1}')
        if i==1:                                                       # 撳返一截拆咗，再砌
            hit('t_'+SEQ[0]); assert ev('SD.pcs.length')==2; tap(ev('midM(1)')); assert ev('SD.pcs.length')==1; hit('t_'+k); wait('SD.pcs.length===2'); time.sleep(.2)
    wait("SD.ph==='gad'"); time.sleep(1.6); shot('04機關_示範'); GN=ev('GADS'); mx=ev('Math.min(GADS.length,SD.slots.length)')
    for i in range(mx):
        a=pos('g_'+GN[i])
        if i%2: s=ev('lp(SD.slots[freeSlot()].at)'); g.mouse.move(*xy(a)); g.mouse.down(); g.mouse.move(*xy((s[0]+15,s[1]-30)),steps=6); time.sleep(.08); (shot('04機關_拖緊') if i==1 else 0); g.mouse.up(); chk()
        else: tap(a,.05)
        time.sleep(.45); assert ev('SD.gad.length')==i+1; shot(f'04機關{i}')
    wait("SD.ph==='land'"); time.sleep(.9); shot('04落點'); hit('t_'+LAND); wait("SD.ph==='seat'"); time.sleep(.8); shot('04揀坐墊'); hit('t_'+SEAT); wait("SD.ph==='ride'"); time.sleep(1.2); shot('05排隊_示範')
    def run(tag,every,tapit):
        t0=time.time(); k=0
        while ev('SD.rides.length') and time.time()-t0<22:
            if every and k%every==0: shot(f'06瀡{tag}_{k:02d}')
            if tapit and ev("SD.star.some(e=>!e.got&&SD.rides.some(r=>r.ph==='go'&&Math.abs(e.s-r.s)<.6))"): tap((900,520),.01)
            k+=1; time.sleep(.06)
        wait('!SD.rides.length',14000); chk()
    for i in range(4):
        wait('SD.q[0]&&SD.q[0].s<.02&&!SD.rides.length'); time.sleep(.4); tap(ev('toScr(QPT[0])'),.05); assert ev('SD.rides.length')==1
        run(i,3 if i in(0,3) else 0,i!=1)
        if i==0: time.sleep(.2); shot('07落池')
    time.sleep(.7); shot('07落池我'); wait('SD.train===1&&SD.q[0]&&SD.q[0].s<.02'); time.sleep(.9); shot('08一齊_示範'); print('星',ev('nStar()')); tap(ev('toScr(QPT[0])'),.05); assert ev('SD.rides.length')==4
    run('T',4,True)
    wait("SD.ph==='end'"); time.sleep(1.2); shot('08入池'); time.sleep(3.2); shot('09獎章'); assert ev('SL.award')==1 and ev('nStar()')==12
    fps=ev("new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>1000?r(n):requestAnimationFrame(f)})()})")
    hit('b_ride'); assert ev("SD.ph")=='seat' and ev('SD.gad.length')==mx and ev('SD.pcs.length')==3; time.sleep(.8); shot('10再瀡'); hit('b_back'); scene('map'); time.sleep(.3); shot('11返地圖'); hit('m_slide'); scene('slide'); assert ev('SD.pcs.length')==0
    print(TAG,'語音',ev('AU.said'),'fps',fps,'錯誤',errs or '冇'); b.close()
