"""醫院由頭玩到尾：OUT=輸出資料夾 [PART=1或2] [SINGLE=單檔版] python test_hospital.py [闊 高]"""
import sys,threading,http.server,functools,time,os,base64
from playwright.sync_api import sync_playwright
OUT=os.environ['OUT']; SINGLE=os.environ.get('SINGLE'); PART=os.environ.get('PART','12')   # PART=1 前三隻、2 後兩隻＋出院；可以同時行
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1280,720); TAG=f'H{W}x{H}_'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
class T(http.server.ThreadingHTTPServer): request_queue_size=256
v=T(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=v.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport={'width':W,'height':H}); g=c.new_page(); errs=[]
    g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else None); c.set_offline(bool(SINGLE))
    g.goto('file:///'+SINGLE.replace('\\','/') if SINGLE else f'http://127.0.0.1:{v.server_port}/index.html'); g.wait_for_function("GS.scene==='map'",timeout=8000); ev=g.evaluate
    def xy(q): return ev("([x,y])=>FIT.rot?[FIT.x+(1080-y)*FIT.s,FIT.y+x*FIT.s]:[FIT.x+x*FIT.s,FIT.y+y*FIT.s]",list(q))
    def chk(): 
        if errs: print('錯',errs[:3]); sys.exit(1)
    def tap(q,w=.25): a=xy(q); g.mouse.move(*a); g.mouse.down(); g.mouse.up(); time.sleep(w); chk()
    def hit(id,w=.3):
        q=ev("id=>{const h=HIT.find(h=>h.id===id);return h&&[h.x,h.y]}",id); assert q,('冇掣',id,ev('EX&&[EX.id,EX.i,EX.snap,EX.cure]')); tap(q,w)
    def drag(pts,step=8,up=True):
        g.mouse.move(*xy(pts[0])); g.mouse.down()
        for q in pts[1:]: g.mouse.move(*xy(q),steps=step)
        if up: g.mouse.up()
        chk()
    def shot(n): g.screenshot(path=f'{OUT}/{TAG}{n}.png')
    def wait(s,t=9000):
        try: g.wait_for_function(s,timeout=t)
        except Exception: shot('卡住'); print('卡住',s,ev('[GS.scene,EX&&EX.id,EX&&EX.i,EX&&EX.tool,EX&&EX.snap]'),errs); sys.exit(1)
    def scene(n): wait(f"GS.scene==='{n}'&&!TR")
    D=lambda u,w: ev(f'dpt({u},{w})'); step=lambda n: wait(f"EX&&!EX.cure&&curN()==='{n}'&&!EX.snap")
    def enter(i): scene('wait'); time.sleep(.3); hit('p_'+i); scene('exam'); time.sleep(.75)
    time.sleep(.5); shot('00地圖'); hit('m_hospital'); ev("(()=>{const [ac,o]=AU.node(),d=ac.createMediaStreamDestination();o.connect(d);window.REC=new MediaRecorder(d.stream);window.CH=[];REC.ondataavailable=e=>CH.push(e.data);REC.start()})()"); scene('wait'); time.sleep(.6); shot('01候診室')
    if '1' in PART:
        enter('fever'); shot('02發燒_入房'); hit('h_syringe',.2); assert ev('EX.tool')is None; hit('h_thermo',1.5); shot('03探熱_示範'); drag([ev('REST'),D(240,175)],up=False); time.sleep(1.1); shot('04探熱'); g.mouse.up(); step('ice'); time.sleep(1.4); shot('05冰袋_示範'); drag([ev('REST'),D(235,120)]); time.sleep(.7); shot('06冰袋'); wait('EX.cure'); time.sleep(.9); shot('07好返')
        enter('tummy'); hit('h_xray',.9); drag([ev('REST'),(900,600),(1050,560)],up=False); shot('08X光_掃'); g.mouse.move(*xy(D(213,452)),steps=8); g.mouse.up(); time.sleep(1.2); shot('09X光_見到嘢')
        for k in range(4):
            q=ev("(()=>{const t=EX.items.find(i=>!i.out);return dpt(...t.a)})()"); drag([q,(1450,560)]) if k%2 else tap(q); time.sleep(.35)
        shot('10攞晒'); time.sleep(.75); shot('11打嗝'); wait('EX.cure'); time.sleep(.6); shot('12肚好返')
        enter('bump'); hit('h_plaster',1.6); shot('13抹_示範'); K=D(193,97); drag([K]+[(K[0]+(50 if i%2 else -50),K[1]) for i in range(6)],up=False); shot('14抹緊'); g.mouse.move(*xy((K[0]+60,K[1]+20)),steps=4)
        for i in range(16):
            if ev("curN()")=='plaster': break
            g.mouse.move(*xy((K[0]+(55 if i%2 else -55),K[1])),steps=4)
        g.mouse.up(); step('plaster'); time.sleep(1.5); shot('15揀膠布'); hit('k_duck'); q=ev("(()=>{const h=HIT.find(h=>h.id==='k_rainbow');return[h.x,h.y]})()"); drag([q,D(240,330)]); time.sleep(.35); shot('16貼膠布'); wait('EX.cure'); time.sleep(.8); shot('17額頭好返')
        scene('wait'); time.sleep(.3); shot('18候診室_三隻好返')
    if '2' not in PART: print(TAG,'前半 錯誤',errs or '冇'); b.close(); sys.exit()
    if '1' not in PART: ev("HS.cured={fever:1,tummy:1,bump:1};HS.pl='star'")
    enter('cold'); hit('h_steth',1.4); shot('19聽診_示範'); drag([ev('REST'),D(150,350)],up=False); time.sleep(1.3); shot('20聽診'); g.mouse.up(); step('bp'); hit('h_bp',.8); shot('21血壓')
    for k in range(5): hit('pump',.3)
    shot('22泵完'); wait('EX.book',5000); time.sleep(1); shot('23寫病歷'); time.sleep(1.2); shot('24揀印'); hit('st_bad' if W==1280 else 'st_ok',.8); shot('25蓋印'); step('med'); time.sleep(1.3); shot('26藥水_示範'); drag([ev('REST'),D(160,190)]); time.sleep(.5); shot('27飲藥'); wait('EX.cure')
    enter('jab'); time.sleep(.5); shot('28電話'); hit('phone',1); step('brave'); time.sleep(1.5); shot('29貼紙氹'); hit('k_star'); tap(D(330,480),.5); shot('30貼咗'); step('jab'); hit('h_syringe',1.4); shot('31打針_示範'); drag([ev('REST'),D(135,398)]); time.sleep(1.1); shot('32打針'); wait('EX.cure'); time.sleep(.8); shot('33打完')
    scene('wait'); shot('34全部好返'); scene('door'); time.sleep(1.4); shot('35出院'); time.sleep(3.6); shot('36獎章'); fps=ev("new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>1000?r(n):requestAnimationFrame(f)})()})"); print('語音',ev('AU.said'),'fps',fps)
    open(f'{OUT}/{TAG}錄音.webm','wb').write(base64.b64decode(ev("new Promise(r=>{REC.onstop=()=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(new Blob(CH))};REC.stop()})")))
    hit('b_home'); scene('map'); time.sleep(.3); shot('37返地圖'); hit('m_hospital'); scene('wait'); print('再玩 已醫',ev('nCured()')); hit('b_back'); scene('map'); hit('m_princess'); scene('vanity'); print('公主化妝間照入得',ev('GS.suit')); print(TAG,'錯誤',errs or '冇'); b.close()
