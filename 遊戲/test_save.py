"""存檔：OUT=輸出資料夾 [SINGLE=單檔版] python test_save.py [闊 高]"""
import sys,threading,http.server,functools,time,os
from playwright.sync_api import sync_playwright
OUT=os.environ['OUT']; SINGLE=os.environ.get('SINGLE')
W,H=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (1280,720); TAG=f'V{W}x{H}_'+('S_' if SINGLE else '')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
class T(http.server.ThreadingHTTPServer): request_queue_size=256
v=T(('127.0.0.1',0),functools.partial(Q,directory='.')); threading.Thread(target=v.serve_forever,daemon=True).start()
URL='file:///'+SINGLE.replace('\\','/') if SINGLE else f'http://127.0.0.1:{v.server_port}/index.html'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--autoplay-policy=no-user-gesture-required']); errs=[]
    def page(init=None):
        c=b.new_context(viewport={'width':W,'height':H}); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else None)
        if init: g.add_init_script(init)
        c.set_offline(bool(SINGLE)); g.goto(URL); return g
    ev=lambda *a: g.evaluate(*a); up=lambda: g.wait_for_function("GS.scene==='map'&&!TR&&(!M3.ok||now-M3.t0>2.3)",timeout=30000); shot=lambda n: g.screenshot(path=f'{OUT}/{TAG}{n}.png')
    def ok(c,*m):
        if not c or errs: shot('錯'); print(TAG,'失敗',m,errs[:3]); sys.exit(1)
    def tap(id,hold=0,w=.25):
        q=ev("id=>{const h=HIT.find(h=>h.id===id);return h&&(FIT.rot?[FIT.x+(1080-h.y)*FIT.s,FIT.y+h.x*FIT.s]:[FIT.x+h.x*FIT.s,FIT.y+h.y*FIT.s])}",id); ok(q,'冇掣',id); g.mouse.move(*q); g.mouse.down(); time.sleep(hold); g.mouse.up(); time.sleep(w)
    AW="[GS,HS,SP,SL,SALON,SWING,POND,CLIMB].map(q=>q.award)"; vis="M3.L.filter(q=>q.awd&&!q.hide).map(q=>q.awd).sort()"
    # 舊版紀錄搬去第 1 個存檔
    g=page("if(!localStorage.getItem('t0')){localStorage.t0=1;localStorage.duckpark_princess='2';localStorage.duckpark_pond='1';localStorage.duckpark_look=JSON.stringify({suit:'ice',crown:'ice',shoes:'crystal',neck:null,hold:'wand_star',autoC:false,autoS:false})}"); up(); time.sleep(.4)
    ok(ev('SV.n')==1 and ev(AW)==[2,0,0,0,0,0,1,0] and ev('GS.suit')=='ice','舊紀錄',ev(AW)); ok(ev(vis)==['pond','princess'],'舊勛章',ev(vis))
    # 新攞勛章：返首頁先貼
    ev("HS.award++;SV.set('doctor',HS.award);go('wait')"); g.wait_for_function("GS.scene==='wait'&&!TR"); ev("go('map')"); up(); time.sleep(.45); shot('01貼緊'); time.sleep(.8); ok(ev(vis)==['hospital','pond','princess'],'新勛章',ev(vis)); ok(ev("M3.hit")=='hospital','冇貼上動作')
    # 存檔畫面：開新存檔 → 換嚟換去 → 重開都記得
    tap('b_medal',w=.7); ok(ev('GS.scene')=='save','開唔到存檔'); shot('02存檔'); tap('v_2'); up(); time.sleep(.3); ok(ev('SV.n')==2 and sum(ev(AW))==0 and ev('GS.suit')=='duck' and ev(vis)==[],'新存檔唔乾淨',ev(AW),ev('GS.suit')); shot('03新存檔首頁')
    ev("SL.award++;SV.set('slide',SL.award);GS.suit='star';saveLook()"); g.reload(); up(); time.sleep(.3); ok(ev('SV.n')==2 and ev(AW)==[0,0,0,1,0,0,0,0] and ev('GS.suit')=='star' and ev(vis)==['slide'],'重開唔記得',ev(AW))
    tap('b_medal',w=.7); shot('04兩個存檔'); tap('v_1'); up(); time.sleep(.3); ok(ev(AW)==[2,1,0,0,0,0,1,0] and ev('GS.suit')=='ice' and ev(vis)==['hospital','pond','princess'],'換返第 1 個',ev(AW))
    # 垃圾桶：掂一下唔會冇；撳住先清除
    tap('b_medal',w=.7); tap('x_2',.15); ok(ev('SV.has(2)') and ev('GS.scene')=='save','掂一下就清咗'); shot('05提示'); tap('x_2',.8); ok(ev('SV.has(2)'),'撳唔夠耐就清咗'); tap('x_2',1.7,.5); ok(not ev('SV.has(2)') and ev('SV.has(1)') and ev('GS.scene')=='save','清唔到'); shot('06清除咗')
    tap('v_1'); ok(ev('GS.scene')=='map' and ev(AW)[0]==2,'撳返而家嗰個'); tap('b_medal',w=.7); tap('x_1',1.7,.5); ok(sum(ev(AW))==0 and ev('SV.n')==1 and ev('GS.suit')=='duck','清除而家嗰個',ev(AW)); tap('b_back'); up(); time.sleep(.3); ok(ev(vis)==[],'清除後仲有勛章'); g.reload(); up(); ok(sum(ev(AW))==0,'清除後舊紀錄返嚟',ev(AW))
    # 八個齊，睇三個角度；每個角度撳勛章都要入啱設施
    ev("KEY=0,['princess','doctor','sand','slide','salon','swing','pond','climb'].forEach(k=>SV.set(k,1));SAVES.load()"); time.sleep(.6); ok(len(ev(vis))==8,'八個勛章',ev(vis))
    for y in(0,-34,34):
        bad=ev("""y=>{const r=[];M3.yaw=y;M3.pitch=0;M3.render(now);for(const q of M3.L)if(q.awd){const m=q.m,a=M3.project(m[4]*.4+m[12],m[5]*.4+m[13],m[6]*.4+m[14]),k=M3.pick(a[0],a[1]);if(a[0]<20||a[0]>1900||a[1]<20||a[1]>1060)r.push([q.awd,'出界']);if(!k||k.own!==q.awd)r.push([q.awd,k&&(k.own||k.t)])}return r}""",y); ok(not bad,'勛章位',y,bad)
        ev("y=>{VIEW.d={x:0,y:0,t:now,y0:y,p0:0,mv:0};VIEW.y=y}",y); time.sleep(.9); shot(f'07八個_{y}'); ev("VIEW.d=null")
    # 記唔到存檔嘅瀏覽器：照玩得
    if not SINGLE: g=page("Storage.prototype.setItem=function(){throw Error('x')};Storage.prototype.getItem=function(){throw Error('x')}"); up(); ev("GS.award++;SV.set('princess',1)"); tap('b_medal',w=.7); ok(ev('SV.ok')==False,'應該話記唔到'); shot('08記唔到')
    print(TAG,'存檔通過，錯誤',errs or '冇'); b.close()
