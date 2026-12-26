# فحص الواجهة في متصفح: python3 tests/ui.py <مجلد الصور>
import sys,json
from playwright.sync_api import sync_playwright
out=sys.argv[1]; W=int(sys.argv[2]) if len(sys.argv)>2 else 390; dark=len(sys.argv)>3
import subprocess
STATE=subprocess.run(['node','--input-type=module','-e','''
import {readFileSync,writeFileSync} from "node:fs";const F="/tmp/w"+process.pid+".mjs";writeFileSync(F,readFileSync("worker/src/index.js"));const W=(await import(F)).default,M=new Map(),env={ADMIN_KEY:"k",KV:{get:async(k,t)=>{const v=M.get(k);return v==null?null:t==="json"?JSON.parse(v.v):v.v},put:async(k,v,o)=>{M.set(k,{v,m:o?.metadata})},delete:async k=>M.delete(k),getWithMetadata:async k=>({metadata:M.get(k)?.m}),list:async({prefix})=>({keys:[...M].filter(([k])=>k.startsWith(prefix)).map(([name,x])=>({name,metadata:x.m})),list_complete:true})}};
const c=async(p,b)=>(await W.fetch(new Request("https://s.dev"+p,{method:b?"POST":"GET",headers:{"x-key":"k"},body:b?JSON.stringify(b):undefined}),env,{waitUntil(){}})).json();
await c("/admin/api/build",{code:6,name:"1.1",notes:"a"});await c("/admin/api/publish",{code:6});await c("/admin/api/build",{code:7,name:"1.2",notes:"• المسننات",dev:"• للمطور"});
for(const [i,m] of ["Samsung A54","Xiaomi Redmi 12","Samsung S21"].entries())await c("/ping",{id:"abcdefgh-"+i,vc:2,vn:"1.1",model:m,android:"14",use:{gear:5+i,bearing:9,want_bolt:1,v3:3},...(i==1?{name:"أحمد العلي",open:Date.now()-72e5}:{})});
await c("/crash",{vn:"1.1",model:"Samsung A54",trace:"v1.1\\nTypeError: x <b>\\nat f:1"});await c("/admin/api/ann",{title:"أهلاً",body:"نص"});await c("/qr",{q:"ppow",s:5,why:0,note:"الرقم أكبر",vn:"1.9.5"});console.log(JSON.stringify(await c("/admin/api/state")))'''],capture_output=True,text=True,check=True,cwd='/home/claude/warsha').stdout
MOCK='window.STATE='+STATE+';window.ADM=0;window.ST=200;'+'''window.calls=[];window.Native=new Proxy({info:()=>JSON.stringify({vc:1,vn:"1.0",night:matchMedia("(prefers-color-scheme:dark)").matches}),config:()=>"{}",batteryOk:()=>false,notifOk:()=>true,isAdmin:()=>!!window.ADM,admin:k=>{calls.push(['admin',k]);ADM=k==='right'?1:0;if(k)setTimeout(()=>App.onNative('admin',ADM?'ok':'bad'),50)},api:(id,p,b)=>{calls.push(['api',p,b]);setTimeout(()=>App.onNative('api',JSON.stringify({id,status:ST,body:JSON.stringify(ST==200?STATE:{error:'خطأ تجريبي'})})),30)}},{get:(t,k)=>t[k]||((...a)=>{calls.push([k,...a])})});'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':W,'height':800},color_scheme='dark' if dark else 'light',reduced_motion='reduce',has_touch=True,is_mobile=True)
    c.add_init_script('''const D='{"home":{"done":1},"tool":{"done":1},"forms":{"done":1},"prj":{"done":1}}',cl=Storage.prototype.clear;Storage.prototype.clear=function(){cl.call(this);if(this===localStorage&&location.search!=='?tt')localStorage.setItem('tour',D)};try{if(location.search!=='?tt')localStorage.setItem('tour',D)}catch(e){}''')
    c.add_init_script(MOCK); pg=c.new_page(); errs=[]
    _rl=pg.reload
    def reload():
        want=pg.evaluate("({...localStorage})")
        for _ in range(5):
            _rl()
            if not pg.evaluate("w=>{const bad=Object.keys(w).some(k=>localStorage[k]==null);if(bad)for(const k in w)localStorage[k]=w[k];return bad}",want): return
    pg.reload=reload
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto('file:///home/claude/warsha/app/src/main/assets/www/index.html'); pg.wait_for_timeout(900)
    def shot(n,full=True):
        w=pg.evaluate('document.documentElement.scrollWidth'); 
        if w>W: errs.append(f'عرض زائد {n}: {w}')
        pg.screenshot(path=f'{out}/{n}.png',full_page=full)
    def nav(h): pg.evaluate('h=>{location.hash=h}',h); pg.wait_for_timeout(250)
    shot('00home',False)
    pg.click('#sync'); assert pg.evaluate("calls.some(c=>c[0]=='refresh'&&c[1]===true)"); pg.evaluate('App.onNative("checked","ok")'); assert 'هي الأحدث' in pg.inner_text('#toast'); assert 'فراس الموسى' in pg.inner_text('#view') and not pg.evaluate('!!window.Scene'); pg.wait_for_timeout(2900)
    nav('scene'); pg.wait_for_timeout(900); assert not pg.is_visible('#front') and pg.is_visible('#deck article.on'); shot('01scene0',False); pg.click('#bare'); assert not pg.is_visible('#deck article.on') and not pg.is_visible('#tabs'); pg.wait_for_timeout(500); shot('02bare',False); assert pg.evaluate('App.back()') and pg.is_visible('#deck article.on') and pg.evaluate('location.hash')=='#scene'
    for i in (1,4,8): pg.evaluate('i=>__dbg.set(i,4)',i); pg.wait_for_timeout(600); shot(f'0{i}scene',False)
    assert pg.evaluate('App.back()'); pg.wait_for_timeout(200); nav('tools'); assert pg.evaluate('location.hash')=='#home' and pg.is_visible('#front') and pg.locator('#cts a').count()==12; nav('home'); shot('10tools'); assert pg.locator('#cts a').count()==12; pg.fill('#q','ترس'); assert pg.locator('#ls a[href^="#t-"]').count()==4; pg.fill('#q','لحام'); assert pg.locator('#ls a[href^="#t-"]').count()==3; pg.fill('#q','كامات'); assert pg.locator('#ls a[href="#t-cam"]').count()==1; pg.fill('#q','')
    ids=pg.evaluate("App.cats.map(c=>c.id)"); allt=pg.evaluate("App.cats.flatMap(c=>c.t)"); assert len(allt)==58 and len(set(allt))==58
    for c_ in ids: nav('c-'+c_); shot('11cat-'+c_)
    nav('t-gear'); assert pg.evaluate('App.back()') and pg.evaluate('location.hash')=='#c-mach'; assert pg.evaluate('App.back()') and pg.evaluate('location.hash')=='#home'
    # ثلاثي الأبعاد
    def v3(t,o,name): pg.evaluate('o=>View3D._.frame(o[0],o[1])',[t,o]); pg.wait_for_timeout(60); pg.locator('.v3').screenshot(path=f'{out}/{name}.png')
    for t in 'bearing fits gear gcut gfind drive shaft key bend bolt tap weld rod ppow ptest paff popt tdh npsh motor cable flange tank ptank sub solar hammer acload cold wt sch'.split():
        nav('t-'+t); pg.click('[data-m="3"]'); pg.wait_for_timeout(250); assert pg.evaluate('View3D.on'); shot('80'+t); v3(1.3,{'e':0},'81'+t)
        if t in('bearing','fits'): v3(1.3,{'e':1},'82'+t); v3(1.3,{'e':0,'cut':False},'83'+t)
        if t in('gear','gcut'): v3(1.3,{'zoom':1},'82'+t)
        pg.click('[data-m="2"]'); assert not pg.evaluate('View3D.on') and pg.locator('#pic svg').count()==1; pg.evaluate("localStorage.removeItem('v3')")
    nav('t-fits'); pg.click('[data-m="3"]'); pg.select_option('#f-adv','shrink'); pg.wait_for_timeout(250); v3(1,{'e':0,'cut':True},'84fits-press'); pg.click('[data-st="1"]'); pg.click('#rp'); pg.wait_for_timeout(200); assert pg.locator('.sheet svg').count()==1 and not pg.evaluate('View3D.on'); nav('t-bearing'); assert pg.evaluate('View3D.on'); pg.select_option('#f-b','own'); pg.select_option('#f-ty','r'); pg.wait_for_timeout(250); v3(1,{'e':0},'84roller')
    bx=pg.locator('.v3c').bounding_box(); pg.mouse.move(bx['x']+80,bx['y']+80); pg.mouse.down(); pg.mouse.move(bx['x']+160,bx['y']+110,steps=3); pg.mouse.up(); pg.click('[data-v3=big]'); pg.click('[data-v3=ex]'); pg.click('[data-v3=home]')
    nav('t-ppow'); pg.select_option('.uu[data-u=Q]','US gpm'); pg.wait_for_timeout(150); assert abs(float(pg.input_value('#f-Q'))-220.1)<1; pg.select_option('.uu[data-u=Q]','m³/h'); pg.wait_for_timeout(150); assert abs(float(pg.input_value('#f-Q'))-50)<.1; pg.select_option('#f-pt','rc'); assert pg.input_value('#f-eta')=='85'; assert 'الوضع المتقدم' in pg.inner_text('#form')
    nav('t-bend'); pg.click('[data-v3=ex]'); pg.wait_for_timeout(1500); assert 'طول الفرد' in pg.inner_text('.v3l'); nav('t-bolt'); pg.fill('#f-FA','200'); shot('86fix'); pg.click('#res [data-fx="0"]'); shot('87fixdlg',False); pg.click('#dlg .go'); pg.wait_for_timeout(200); assert 'شُدّ كل برغي' in pg.inner_text('#res'); nav('t-weld'); pg.fill('#f-F','90'); pg.click('#res [data-fx="0"]'); pg.click('#dlg .go'); pg.wait_for_timeout(200); assert 'يتحمل' in pg.inner_text('#res')
    nav('t-gear'); pg.fill('#f-P','30'); assert pg.input_value('#f-pre')=='own'; pg.wait_for_timeout(250); v3(1,{'zoom':0},'85gear-bad'); pg.click('#res [data-fx="0"]'); pg.click('#dlg .go'); pg.wait_for_timeout(250); assert 'آمن' in pg.inner_text('#res'); pg.select_option('#f-pre','hvy'); assert pg.input_value('#f-m')=='6'; pg.click('[data-m="2"]')
    nav('t-drive'); pg.click('#res [data-nx="0"]'); pg.wait_for_timeout(200); assert pg.input_value('#f-z2')=='80'; nav('t-gfind'); pg.click('#res [data-nx="0"]'); pg.wait_for_timeout(200); assert pg.evaluate('location.hash')=='#t-gcut'
    pg.evaluate("localStorage.clear()"); nav('home'); pg.reload(); pg.wait_for_timeout(700)
    for t in 'drive gear gfind gcut bolt tap weld rod shaft key bearing fits bend tdh ppow npsh popt paff ptest motor cable energy solar sub peco hammer ptank tank flange p2h acload cold acrun units wt sch hard mats'.split():
        nav('t-'+t); shot('20'+t)
        pg.click('#stp summary'); pg.click('#rp'); pg.wait_for_timeout(200); shot('30rep-'+t); nav('t-'+t)
    # 1.5: وحدات التقرير، المشاركة، شريط النتيجة، المشاريع
    nav('t-ppow'); pg.select_option('.uu[data-u=Q]','US gpm'); pg.fill('#f-Q','180'); assert not pg.is_visible('#sb'); pg.evaluate('scrollTo(0,1500)'); pg.wait_for_timeout(250); assert pg.is_visible('#sb') and 'kW' in pg.inner_text('#sb'); shot('45bar',False); pg.fill('#f-Q',''); assert 'أكمل' in pg.inner_text('#sb'); pg.fill('#f-Q','180'); pg.evaluate('scrollTo(0,1500)'); pg.wait_for_timeout(200); pg.click('#sb'); pg.wait_for_timeout(500); assert not pg.is_visible('#sb')
    pg.click('#sh'); q=pg.evaluate("calls.filter(c=>c[0]=='share').pop()[1]"); assert '180 US gpm = 40.88' in q and 'فراس' not in q and 'ورشة المهندس' in q; open(out+'/share.txt','w').write(q)
    pg.click('#rp'); pg.wait_for_timeout(150); assert '180 US gpm = 40.88 m³/h' in pg.inner_text('.sheet'); nav('t-ppow')
    pg.click('#sv'); pg.fill('#pj','محطة 1/2 & <ب>%'); shot('46save',False); pg.click('#dlg .go'); pg.click('[data-nx="0"]'); pg.wait_for_timeout(250); pg.click('#sv'); assert pg.input_value('#pj')=='محطة 1/2 & <ب>%'; pg.click('#dlg .go')
    nav('t-tank'); pg.click('#sv'); pg.click('[data-pj]'); pg.click('#dlg .go'); nav('saved'); shot('47saved'); pg.click('#ls a.li'); pg.wait_for_timeout(200); assert pg.locator('[data-o]').count()==3; shot('48prj'); pg.click('.btns a.go'); pg.wait_for_timeout(300); assert pg.locator('.part').count()==3 and pg.locator('.sheet svg').count()==3; shot('49prjrep'); pg.emulate_media(media='print'); pg.pdf(path=out+'/project.pdf',format='A4') ; pg.emulate_media(media='screen')
    assert pg.evaluate('App.back()'); pg.wait_for_timeout(150); pg.click('[data-o] >> nth=0'); pg.wait_for_timeout(200); pg.click('#sv'); assert 'تحديث المحفوظ' in pg.inner_text('#dlg'); pg.click('#dlg .go'); nav('saved'); pg.click('#ls a.li'); pg.wait_for_timeout(150); assert pg.locator('[data-o]').count()==3
    pg.click('#pn2'); pg.fill('#nn','الجفرة'); pg.click('#dlg .go'); pg.wait_for_timeout(200); assert 'الجفرة' in pg.inner_text('#view h1') and pg.locator('[data-o]').count()==3; pg.click('#ps'); assert 'الجفرة' in pg.evaluate("calls.filter(c=>c[0]=='share').pop()[1]"); assert pg.evaluate('App.back()') and pg.evaluate('location.hash')=='#saved'
    # 1.9: المسابقة والرموز والأدوات الجديدة
    pg.evaluate("localStorage.clear()"); nav('home'); shot('110home'); pg.click('.qday'); pg.wait_for_timeout(200); shot('111hub'); pg.click('.qday'); pg.wait_for_timeout(200); shot('112day'); assert pg.locator('.chp i').count()==5 and pg.locator('#qs').count()==0
    Qz="JSON.parse(localStorage.quiz)"; RT=lambda i: pg.evaluate("i=>{const c="+Qz+".ch.q[i];return Quiz.make(...c).o.findIndex(o=>o.ok)}",i)
    pg.click(f'[data-o2="{RT(0)}"]'); assert 'صحيح' in pg.inner_text('#qr'); shot('113dayok'); z=pg.evaluate(Qz); assert z['p']==10 and z['n']==1; pg.click(f'[data-o2="{RT(0)}"]',force=True); assert pg.evaluate(Qz+".n")==1; pg.wait_for_timeout(1700); assert pg.evaluate("calls.filter(c=>c[0]=='keep'&&c[1]=='quiz').length")>=1
    pg.evaluate("window._k=calls.filter(c=>c[0]=='keep'&&c[1]=='quiz').pop()[2];localStorage.removeItem('quiz');Native.kept=k=>k=='quiz'?JSON.stringify({p:77}):'';App.start()"); assert pg.evaluate(Qz+".p")==77; pg.evaluate("localStorage.quiz=window._k"); pg.reload(); pg.wait_for_timeout(500); assert pg.locator('#qr').count()==0 and pg.locator('.chp .y').count()==1 and pg.locator('.chp .now').count()==1
    for i in range(1,5):
        k=RT(i); pg.click(f'[data-o2="{k if i!=2 else (k+1)%4}"]'); assert pg.locator('#qb').count()==1
        if i<4: pg.click('#qc'); pg.wait_for_timeout(60)
    assert 'النتيجة' in pg.inner_text('#qc'); pg.click('#qc'); pg.wait_for_timeout(100); shot('112end'); z=pg.evaluate(Qz); assert z['p']==70 and z['str']==1 and list(z['hist'].values())==[70] and 'حللت 4 من 5' in pg.inner_text('#che') and pg.locator('.chr .n').count()==1,z; pg.click('#chs'); pg.wait_for_timeout(400); b64=pg.evaluate("calls.filter(c=>c[0]=='shareImg').pop()"); assert 'حللت 4 من 5' in b64[2]; import base64; open(out+'/chcard.jpg','wb').write(base64.b64decode(b64[1]))
    nav('home'); nav('qz-day'); assert pg.locator('#che').count()==1; pg.evaluate("(()=>{const q="+Qz+";q.lastc--;q.ch.n--;const k=Object.keys(q.hist)[0];q.hist={[k-1]:q.hist[k]};localStorage.quiz=JSON.stringify(q)})()"); old5=pg.evaluate(Qz+".ch.q.map(x=>x[0])"); pg.reload(); pg.wait_for_timeout(500); new5=pg.evaluate(Qz+".ch.q.map(x=>x[0])"); assert pg.locator('[data-o2]').count()==4 and not set(old5)&set(new5)
    pg.click('#qb'); pg.click('[data-fw="2"]'); pg.fill('#fn','الرسم مقلوب'); shot('112flag',False); pg.click('#dlg .go'); r_=json.loads(pg.evaluate("calls.filter(c=>c[0]=='report').pop()[1]")); assert r_['q']==new5[0] and r_['why']==2 and r_['note']; assert pg.evaluate("JSON.parse(localStorage.qrq).length")==1; pg.evaluate("App.onNative('report','ok')"); assert pg.evaluate("JSON.parse(localStorage.qrq).length")==0; pg.click('#qb'); assert pg.locator('#fw').count()==0
    for i in range(5): pg.click('[data-o2="0"]'); pg.click('#qc'); pg.wait_for_timeout(60)
    assert pg.evaluate(Qz+".str")==2 and len(pg.evaluate(Qz+".hist"))==2; pg.evaluate("App.onNative('config',JSON.stringify({now:Date.now()+864e5*2,qoff:{ppow:1}}));App.onNative('cfgAt',String(Date.now()))"); assert pg.evaluate("Play.today()-Math.floor((Date.now()+108e5)/864e5)")==2; pg.evaluate("App.onNative('config','{}')")
    for c in pg.evaluate("Object.keys(Quiz.CAT)"):
        nav('qz-'+c); shot('114'+c)
        for i in range(3):
            pg.click('[data-o2="1"]'); assert pg.locator('.qo .r').count()==1 and 'undefined' not in pg.inner_text('#view') and 'NaN' not in pg.inner_text('#view'); pg.click('#qn'); assert pg.locator('#qr').count()==0
    miss=pg.evaluate("Quiz.T.filter(t=>!t.st&&!Quiz.make(t.id,3).sv&&!Quiz.make(t.id,3).ph&&!Play.am[t.id]).map(t=>t.id)"); assert set(miss)<=set('nba nrod nsf neul nth nspg nc2f ninch napi nper nrpn nscl nslp nspi neac ncrew nlel nmass nel'.split()),miss
    nav('quiz'); shot('115hub2'); pg.click('[data-lv="3"]'); nav('qz-all'); assert 'متقدم' in pg.inner_text('.qm'); nav('quiz'); pg.click('[data-lv="0"]'); nav('qz-str')
    for i in range(25):
        pg.click('[data-o2="0"]')
        if pg.locator('#qt').count() and 'بالأرقام' in pg.inner_text('#qt'): break
        pg.click('#qn')
    old=pg.inner_text('.qq'); pg.click('#qt'); pg.wait_for_timeout(300); assert pg.evaluate('location.hash').startswith('#t-') and pg.locator('#res .big').count()==1; assert pg.evaluate('App.back()'); pg.wait_for_timeout(200); assert pg.evaluate('location.hash')=='#qz-str' and pg.inner_text('.qq')==old
    pg.click('#qs'); pg.wait_for_timeout(900); im=pg.evaluate("calls.filter(c=>c[0]=='shareImg').pop()[1]"); import base64; open(out+'/card.jpg','wb').write(base64.b64decode(im)); assert len(im)>20000
    for n2,i2 in enumerate(['lead','clamp','sym','fit','k3']): open(out+f'/card{n2}.jpg','wb').write(base64.b64decode(pg.evaluate("async i=>(await Play.paint(Quiz.make(i,5))).toDataURL('image/jpeg',.9).split(',')[1]",i2)))
    nav('qz-iv'); assert pg.locator('.iv').count()==42; pg.click('.iv summary >> nth=0'); shot('116iv',False); pg.click('.iv[open] [data-k="1"]'); assert '1 / 42' in pg.inner_text('#view'); pg.click('#io'); assert pg.locator('.iv').count()==41; pg.click('#io'); pg.click('.qc button >> nth=2'); assert 0<pg.locator('.iv').count()<20; assert pg.evaluate('App.back()'); pg.wait_for_timeout(150); assert pg.evaluate('location.hash')=='#quiz'
    nav('c-hyd'); pg.click('a[href="#t-sym"]'); pg.wait_for_timeout(200); assert pg.locator('.syg button').count()==40; shot('117sym'); pg.fill('#sq','ارجوع'); pg.fill('#sq','relief'); assert pg.locator('.syg button').count()==1; pg.click('.syg button'); shot('118symd',False); pg.click('#dlg .go')
    for t2,sel in (('beam',['ss','ov','cant','fix']),('torsion',['r','p','q']),('spindle',['c','t'])):
        nav('home'); pg.evaluate("localStorage.setItem('d-beam','{}');localStorage.setItem('d-torsion','{}');localStorage.setItem('d-spindle','{}')"); nav('t-'+t2); shot('119'+t2); pg.click('[data-m="3"]'); pg.wait_for_timeout(900); shot('120'+t2+'3d')
        for v2 in sel: pg.select_option({'beam':'#f-sup','torsion':'#f-st','spindle':'#f-dr'}[t2],v2); pg.wait_for_timeout(400); assert pg.locator('#res .big').count()==1 and pg.locator('.v3').count()==1; pg.evaluate("document.getElementById('r3').scrollIntoView()"); pg.wait_for_timeout(250); shot('121'+t2+v2,False)
        pg.click('[data-m="2"]'); pg.wait_for_timeout(150); shot('122'+t2)
    nav('home'); pg.evaluate("localStorage.setItem('d-beam','{}')"); nav('t-beam'); pg.fill('#f-L','9'); pg.wait_for_timeout(300); (pg.locator('.fixb').count() or (shot('ERRbeam'),print(pg.evaluate("localStorage['d-beam']")))); assert pg.locator('.fixb').count()>=1; pg.click('.fixb >> nth=0'); pg.click('#dlg .go'); pg.wait_for_timeout(200); assert pg.locator('#res .v.ok').count()==1
    nav('t-bolt'); pg.select_option('#f-kn','t'); assert pg.is_visible('#f-TA'); pg.fill('#f-TA','300'); pg.wait_for_timeout(150); assert pg.locator('#res .v.bad').count()==1; shot('123bolt')
    nav('home'); pg.fill('#q','مقابل'); assert pg.locator('a[href="#qz-iv"]').count()==1; pg.fill('#q',''); pg.evaluate("App.onNative('restore',JSON.stringify({saved:[],quiz:{p:9999,n:1,ok:1,cat:{},seen:{},str:1,best:1,last:0,day:null,iv:{}}}))"); assert pg.evaluate("JSON.parse(localStorage.quiz).p")==9999
    pg.evaluate("App.onNative('config',JSON.stringify({switches:{quiz:false}}))"); nav('more'); nav('home'); assert pg.locator('.qday').count()==0; pg.evaluate("App.onNative('config','{}')")
    # 1.9.1: الأدوات الجديدة والقاموس والمسار وملخص الأجهزة
    pg.evaluate("localStorage.clear()"); nav('home'); shot('130home')
    for t2,o2 in (('sling',[('n','3'),('ty','rs'),('hi','c')]),('cog',[]),('vib',[('g','1')]),('align',[]),('grease',[('bt','t')]),('cyl',[('fl','a'),('dr','i')]),('air',[]),('vbelt',[]),('chain',[]),('cutp',[('op','d'),('op','m')]),('hx',[('pr','sw'),('ty','p')]),('cam',[])):
        nav('t-'+t2); shot('131'+t2); assert pg.locator('#res .big').count()>=1; pg.click('[data-m="3"]'); pg.wait_for_timeout(300); assert pg.evaluate('View3D.on'),t2; v3(1.3,{'e':0},'132'+t2)
        for k2,v2 in o2:
            pg.evaluate("document.querySelectorAll('#adv').forEach(d=>d.open=true)"); pg.select_option('#f-'+k2,v2); pg.wait_for_timeout(350); assert pg.locator('.big').count()>=1 and pg.locator('.v3').count()==1,(t2,k2,v2); v3(1.3,{'e':0},f'133{t2}-{k2}{v2}')
        pg.click('[data-m="2"]'); pg.wait_for_timeout(100); shot('134'+t2)
        pg.click('#rp'); pg.wait_for_timeout(150); assert pg.locator('.sheet svg').count()==1; shot('135rep-'+t2)
    pg.evaluate("localStorage.clear()"); nav('t-cog'); pg.fill('#f-x2','1'); pg.wait_for_timeout(150); assert pg.locator('#res .v.bad').count()==1; pg.click('.fixb >> nth=0'); pg.click('#dlg .go'); pg.wait_for_timeout(200); assert pg.locator('#res .v.ok').count()==1
    pg.evaluate("localStorage.clear()"); nav('t-align'); pg.click('[data-m="3"]'); pg.wait_for_timeout(300); v3(1.3,{'e':1},'136align-done'); pg.click('[data-m="2"]')
    nav('home'); pg.click('a[href="#dict"]'); pg.wait_for_timeout(200); assert pg.locator('.dw').count()==pg.evaluate('Dict.list.length'); shot('137dict'); pg.fill('#dq','الصاموله'); assert pg.locator('.dw').count()>=1; pg.fill('#dq','gasket'); assert pg.locator('.dw').count()>=1; pg.click('[data-w="flg.gsk"]'); assert 'Gasket' in pg.inner_text('#dlg'); shot('138word',False); pg.click('#dlg .go'); pg.wait_for_timeout(100); assert 'Stud bolt' in pg.inner_text('#dlg'); assert pg.evaluate('App.back()') and pg.locator('#dlg').count()==0; pg.fill('#dq',''); pg.click('[data-dm=az]'); assert pg.inner_text('.dw >> nth=0').strip()!=''; shot('139az',False); assert pg.evaluate('App.back()') and pg.evaluate("location.hash")=='#home'
    pg.wait_for_timeout(150); pg.fill('#q','shackle'); pg.wait_for_timeout(100); assert pg.locator('a[href="#d-rig.shk"]').count()==1 and pg.locator('a[href="#t-sling"]').count()==1; shot('140search'); pg.click('a[href="#d-rig.shk"]'); pg.wait_for_timeout(200); assert 'Shackle' in pg.inner_text('#dlg'); pg.evaluate('App.back()'); pg.evaluate('App.back()'); pg.wait_for_timeout(150)
    pg.click('a[href="#road"]'); pg.wait_for_timeout(200); assert pg.locator('.rl').count()==141; shot('141road'); pg.click('.go'); pg.wait_for_timeout(200); assert pg.evaluate("location.hash")=='#l-1f'; shot('142lesson')
    pg.click('#lt'); pg.wait_for_timeout(250); assert pg.evaluate("location.hash")=='#t-bolt' and pg.evaluate('App.back()'); pg.wait_for_timeout(200); assert pg.evaluate("location.hash")=='#l-1f'
    bad=pg.evaluate("[...document.querySelectorAll('[data-lo]')].length"); assert bad==4
    def ans2():
        while True:
            pg.click('[data-lo="0"]')
            if pg.locator('#lr .v.ok').count(): shot('143right'); pg.click('#ln'); pg.wait_for_timeout(100); return
            pg.click('#ln'); pg.wait_for_timeout(60)
    ans2(); assert 'سؤال 2' in pg.inner_text('#lq'); ans2(); assert pg.locator('#le').count()==1 and pg.evaluate("Object.keys(JSON.parse(localStorage.road))")==['1f']; shot('144end'); assert pg.evaluate('App.back()'); pg.wait_for_timeout(150); assert '1 / 120' in pg.inner_text('#view') and pg.locator('.rl.ok').count()==1
    def solve():
        for _ in range(20):
            if pg.locator('#le').count(): return
            pg.click('[data-lo="0"]'); pg.click('#ln'); pg.wait_for_timeout(30)
        assert pg.locator('#le').count()
    # التخصص والمستوى والمراجعة والشهادة
    pg.evaluate("localStorage.clear();['road','rev'].forEach(k=>localStorage.setItem(k,'{}'))"); nav('road'); pg.click('[data-sp=insp]'); assert 'اللحام والتفتيش' in pg.inner_text('.ru >> nth=0') and pg.evaluate("Road.all.length")==120; shot('146sp'); pg.click('#plb'); pg.wait_for_timeout(150); shot('147place')
    pg.evaluate("window._m=Quiz.make;Quiz.make=(i,s)=>{const q=_m(i,s);q.o.sort((a,b)=>!!b.ok-!!a.ok);return q};0"); nav('l-1f'); nav('l-place')
    for _ in range(10): pg.click('[data-lo]:not([disabled]) >> nth=%d'%(1 if _==0 else 0)); pg.click('#ln'); pg.wait_for_timeout(30)
    assert 'تخطيت 24' in pg.inner_text('#le'),pg.inner_text('#le'); shot('148placed'); nav('road'); assert pg.locator('.rl.ok').count()==24 and pg.locator('[data-cert]').count()==0 and pg.evaluate("window.store0=k=>JSON.parse(localStorage[k]||'{}'),Object.keys(store0('rev')).length")==1
    pg.evaluate("(()=>{const r=store0('rev');Object.keys(r).forEach(k=>r[k][1]=1);localStorage.rev=JSON.stringify(r)})()"); nav('home'); assert 'سؤال واحد للمراجعة' in pg.inner_text('.learn'); nav('road'); pg.click('#rvb'); pg.wait_for_timeout(120); shot('149rev'); pg.click('[data-lo="0"]'); pg.click('#ln'); assert 'انتهت المراجعة: سؤال واحد' in pg.inner_text('#le'); assert pg.evaluate("Object.values(store0('rev'))[0][0]")==1
    for x2 in pg.evaluate("Road.units[8].L.map(x=>x.id)"):
        nav('l-'+x2); solve(); assert pg.locator('#le').count()==1
    nav('l-s9'); shot('150site'); solve(); assert pg.locator('[data-cert]').count()==1; shot('151siteend'); nav('road'); pg.evaluate("document.querySelector('.ru').open=true"); shot('152done')
    assert pg.evaluate("Object.keys(Road.units).length")==21; pg.click('[data-cert="9"]'); pg.fill('#ctn','م. فراس الموسى'); shot('153ask',False); d4=pg.evaluate("Learn.certImg(Road.units[8],'م. فراس الموسى').toDataURL('image/jpeg',.9)"); open(f'{out}/154cert.jpg','wb').write(__import__('base64').b64decode(d4.split(',')[1])); pg.evaluate('App.back()'); pg.evaluate("Quiz.make=_m;0"); nav('home')
    # 1.9.3: الصور والمؤشر الحي
    pg.evaluate("localStorage.setItem('prof','{}');localStorage.setItem('nlater','0')"); nav('home'); shot('165name',False); pg.click('#ns'); pg.click('#dlg .go'); assert 'اسمك أولاً' in pg.inner_text('#toast'); pg.fill('#pn','سامر'); pg.fill('#po','شركة الفرات'); pg.click('#dlg .go'); pg.wait_for_timeout(80); assert pg.locator('#nc').count()==0 and 'سامر' in pg.inner_text('#hi'); nav('dict'); nav('home'); assert pg.locator('#nc').count()==0; pg.click('#hi'); assert pg.input_value('#po')=='شركة الفرات'; shot('166edit',False); pg.fill('#pn',''); pg.click('#dlg .go'); pg.wait_for_timeout(80); assert pg.locator('#nc').count()==1; pg.click('#nl'); assert pg.locator('#nc').count()==0; nav('dict'); nav('home'); assert pg.locator('#nc').count()==0
    # 1.9.4: خط القياس، الرسوم، المسطرة، الترتيب، الجودة
    assert pg.locator('.hero').count()==1; assert pg.evaluate("App.cats.flatMap(c=>c.t).filter(i=>!Icons.has(i))")==[] and pg.evaluate("Icons.ids.length")==58; nav('c-flow'); assert pg.locator('.li svg.ic').count()==9
    for t in pg.evaluate("App.cats.flatMap(c=>c.t)"):
        nav('t-'+t)
        if pg.locator('#res .big>div').count(): assert pg.locator('#res .dm1').count()==1,t; o=pg.evaluate("[...document.querySelectorAll('#res .dm strong')].filter(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().height>130).length"); assert o==0,t; pg.locator('#res .big').screenshot(path=f'{out}/170{t}.png')
    nav('road'); assert pg.locator('.rul .r2').count()==22; shot('171road',False)
    pg.evaluate("localStorage.setItem('quiz',JSON.stringify({p:120,n:9,ok:7,hist:{[Play.week()*7+2]:70,[Play.week()*7-3]:50},lastc:Play.today()-1,cat:{},seen:{},iv:{}}));localStorage.removeItem('rk');calls.length=0"); nav('quiz'); assert 'لم تبدأ' not in pg.inner_text('#view') and pg.locator('.w7 .on').count()==1 and '70' in pg.inner_text('.w7') and '976' in pg.inner_text('#view'); shot('172hub'); pg.click('a[href="#qz-rank"]'); pg.wait_for_timeout(200); assert pg.evaluate("!calls.some(c=>c[0]=='rank')"); shot('172join',False); pg.click('#rkj'); pg.fill('#rkn','سامر'); pg.click('#dlg .go'); pg.wait_for_timeout(120); r_=json.loads(pg.evaluate("calls.filter(c=>c[0]=='rank').pop()[1]")); assert len(r_['id'])==16 and r_['name']=='سامر' and sorted(r_['d'].values())==[50,70]
    pg.evaluate("App.onNative('rank',JSON.stringify({now:Date.now(),at:Date.now()-3e5,n:14,min:10,code:'4K2',name:'سامر',me:2,week:[{r:1,n:'ليلى <b>',c:'AB2',p:90},{r:2,n:'سامر',c:'4K2',p:70,me:1},{r:2,n:'رامي',c:'ZZ9',p:70,ch:1,k:'rk:x',on:'كريم'}],win:[{w:Play.week()-1,top:[{r:1,n:'هدى',c:'P3Q',p:400}]}]}))"); assert pg.locator('.rk li').count()==3 and pg.locator('.rk .me').count()==1 and pg.locator('.rk b b').count()==0 and 'هدى' in pg.inner_text('#view') and 'غيّر اسمه' in pg.inner_text('#view') and '#4K2' in pg.inner_text('#view'); shot('173rank')
    pg.click('#rke'); assert pg.input_value('#rkn')=='سامر'; pg.fill('#rkn','سامر م'); shot('173name',False); pg.click('#dlg .go'); pg.wait_for_timeout(120); r2=json.loads(pg.evaluate("calls.filter(c=>c[0]=='rank').pop()[1]")); assert r2['name']=='سامر م' and r2['id']==r_['id']; pg.evaluate("App.onNative('rank',JSON.stringify({now:1,at:1,n:3,min:10,code:'4K2',name:'سامر',wait:5,me:0,week:[],win:[]}))"); assert '5 أيام' in pg.inner_text('#toast') and 'المشاركون الآن 3' in pg.inner_text('#view') and pg.evaluate("JSON.parse(localStorage.rk).name")=='سامر'; shot('173few'); pg.click('#rkb'); assert '"rk":{' in pg.evaluate("calls.filter(c=>c[0]=='backup').pop()[1]")
    pg.evaluate("Play.mergeRk({id:'zzzzzzzzzzzzzzzz',on:1,name:'غيره'})"); assert pg.evaluate("JSON.parse(localStorage.rk).id")==r_['id']; pg.click('#rko'); pg.click('#dlg .b.red'); assert json.loads(pg.evaluate("calls.filter(c=>c[0]=='rank').pop()[1]"))['off']==1; pg.wait_for_timeout(200); assert pg.evaluate('location.hash')=='#quiz' and not pg.evaluate("JSON.parse(localStorage.rk).on"); pg.evaluate("Play.mergeRk({id:'zzzzzzzzzzzzzzzz',on:1,name:'غيره'})"); assert pg.evaluate("JSON.parse(localStorage.rk).name")=='غيره'; pg.evaluate("localStorage.removeItem('rk')")
    pg.evaluate("localStorage.setItem('q3','\"hi\"')"); nav('scene'); pg.wait_for_timeout(1500); assert pg.evaluate('__dbg.hq')==1; shot('174scene',False); pg.click('#q3'); pg.wait_for_timeout(200); assert pg.evaluate('__dbg.hq')==0 and 'عادية' in pg.inner_text('#q3'); shot('175scene-lo',False); pg.click('#q3'); nav('t-gear'); pg.click('[data-m="3"]'); pg.wait_for_timeout(900); assert pg.evaluate('View3D._.tx'); shot('176v3',False); pg.click('[data-v3=q]'); assert 'عادية' in pg.inner_text('[data-v3=q]'); pg.click('[data-v3=q]'); pg.click('[data-m="2"]')
    nav('more'); assert pg.locator('#pn').count()==0
    nav('road'); pg.evaluate("document.querySelectorAll('.ru')[0].open=true"); pg.wait_for_timeout(250); assert pg.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth).length")==0; shot('155covers')
    nav('l-20s'); assert '200 °C' in pg.text_content('#lv'); pg.evaluate("$l=document.getElementById('ls');$l.value=3;$l.dispatchEvent(new Event('input'))"); assert 'عطل' in pg.text_content('#lv'); shot('156live0'); pg.evaluate("$l.value=16;$l.dispatchEvent(new Event('input'))"); assert '300 °C' in pg.text_content('#lv'); shot('156live')
    for l2 in ['20p','12g','11u','16z','4d','15r']: nav('l-'+l2); pg.wait_for_timeout(150); assert pg.locator('.ph img').count()==1; shot('157'+l2)
    pg.click('.ph button'); pg.wait_for_timeout(200); assert pg.locator('#dlg.lb').count()==1; shot('158zoom',False); pg.click('.lbi'); pg.wait_for_timeout(150); assert pg.locator('.lbi.zin').count()==1; shot('159zoom2',False); assert pg.evaluate('App.back()'); assert pg.locator('#dlg').count()==0
    nav('fx-ice'); assert pg.locator('.ph img').count()==1; shot('160fx'); nav('fx-acfan'); shot('161acfan'); nav('t-loop'); shot('162loop'); assert '200' in pg.inner_text('#res'); pg.fill('#f-I','2'); pg.wait_for_timeout(150); assert 'عطل' in pg.inner_text('#res') or 'مقطوع' in pg.inner_text('#res'); shot('163loopbad'); nav('l-s20'); shot('164site20')
    assert 'NEWS.by' not in pg.evaluate("Learn.certImg.toString()")
    assert pg.evaluate("Play.pic(Quiz.make('pgr',4)).includes('gauge.webp')"); pg.evaluate("localStorage.setItem('quiz','{}')")
    for x2 in pg.evaluate("Road.units.map(u=>u.site.id)"): nav('l-'+x2); assert 'undefined' not in pg.inner_text('#view') and pg.locator('[data-lo]').count()==4
    pg.evaluate("localStorage.clear();localStorage.setItem('road','{\"1f\":9}')")
    for x2 in pg.evaluate("Road.all.map(x=>x.id)"): nav('l-'+x2); assert 'undefined' not in pg.inner_text('#view') and pg.locator('[data-lo]').count()==4; (x2 in('3c','7c','8l') and shot('145l-'+x2))
    pg.evaluate("App.onNative('restore',JSON.stringify({saved:[],road:{'2s':5}}))"); assert pg.evaluate("Object.keys(JSON.parse(localStorage.road)).length")==2
    pg.evaluate("App.onNative('config',JSON.stringify({switches:{dict:false,road:false}}))"); nav('more'); nav('home'); assert pg.locator('.learn').count()==0; nav('dict'); assert 'متوقف' in pg.inner_text('#view'); pg.evaluate("App.onNative('config','{}')"); nav('home')
    # 1.8: الترتيب الجديد والفقاعات
    pg.evaluate("localStorage.clear()"); nav('t-drive')
    for t in pg.evaluate("App.cats.flatMap(c=>c.t)"):
        nav('t-'+t); o=pg.evaluate("['form','r1','r2','r3','xp'].map(i=>document.getElementById(i)).filter(e=>e&&!e.hidden).map(e=>e.getBoundingClientRect().top)")
        if o: assert len(o)>=4 and o==sorted(o),(t,o)
    nav('t-solar'); shot('100order'); pg.click('#gp'); pg.wait_for_timeout(700); assert pg.evaluate("Math.abs(document.getElementById('r3').getBoundingClientRect().top)<60"); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(200); assert pg.is_visible('#sb'); shot('101bar',False)
    pg.set_viewport_size({'width':W,'height':430}); pg.wait_for_timeout(200); assert not pg.is_visible('#tabs') and pg.is_visible('#sb'); pg.click('#form input >> nth=0'); shot('102kb',False); pg.set_viewport_size({'width':W,'height':800}); pg.wait_for_timeout(200); assert pg.is_visible('#tabs')
    U='file:///home/claude/warsha/app/src/main/assets/www/index.html'; pg.goto(U+'?tt'); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(1000); assert '1 من 7' in pg.inner_text('#tour'); shot('103t1',False); pg.click('[data-tr=next]'); pg.click('[data-tr=next]'); assert '3 من 7' in pg.inner_text('#tour'); pg.wait_for_timeout(250); shot('104t3',False); pg.click('[data-tr=later]'); assert pg.locator('#tour').count()==0; nav('more'); nav('home'); pg.wait_for_timeout(900); assert pg.locator('#tour').count()==0
    pg.reload(); pg.wait_for_timeout(1000); assert '3 من 7' in pg.inner_text('#tour'); pg.click('[data-tr=next]'); pg.wait_for_timeout(250); shot('105t4',False); pg.click('[data-tr=next]'); pg.wait_for_timeout(250); shot('106t5',False); pg.click('[data-tr=next]'); pg.wait_for_timeout(250); pg.click('[data-tr=next]'); pg.wait_for_timeout(250); pg.click('[data-tr=done]'); assert pg.evaluate("JSON.parse(localStorage.tour).home.done")==1 and pg.evaluate("JSON.parse(localStorage.use).tour_home_ok")==1; pg.reload(); pg.wait_for_timeout(1000); assert pg.locator('#tour').count()==0
    nav('t-ppow'); pg.wait_for_timeout(800)
    for i in range(4):
        pg.wait_for_timeout(300); shot(f'107tool{i}',False); bx=pg.locator('.tb1').bounding_box(); assert bx['y']>=0 and bx['y']+bx['height']<=800
        if i<3: pg.click('[data-tr=next]')
    assert pg.evaluate('App.back()') and pg.evaluate('location.hash')=='#t-ppow' and pg.locator('#tour').count()==0
    pg.reload(); pg.wait_for_timeout(1000); assert '4 من 4' in pg.inner_text('#tour'); pg.click('[data-tr=never]'); assert pg.evaluate("JSON.parse(localStorage.use).tour_tool_no")==1; nav('t-gear'); pg.wait_for_timeout(800); assert pg.locator('#tour').count()==0
    nav('t-vernier'); pg.wait_for_timeout(800); assert pg.locator('#tour').count()==0
    nav('forms'); pg.click('[data-new=pump]'); pg.wait_for_timeout(1000)
    for i in range(3):
        pg.wait_for_timeout(300); shot(f'108form{i}',False); pg.click('#tour .go')
    assert pg.evaluate('scrollY')==0
    pg.fill('[data-t=prj]','م'); nav('p-م'); pg.wait_for_timeout(900); shot('109prj0',False); pg.click('#tour .go'); pg.wait_for_timeout(300); shot('109prj1',False); pg.set_viewport_size({'width':W,'height':560}); pg.wait_for_timeout(300); bx=pg.locator('.tb1').bounding_box(); assert bx['y']+bx['height']<=560; pg.set_viewport_size({'width':W,'height':800}); pg.click('#tour .go')
    nav('more'); pg.click('#tr'); pg.wait_for_timeout(1000); assert '1 من 7' in pg.inner_text('#tour'); nav('saved'); assert pg.locator('#tour').count()==0; pg.evaluate("App.onNative('config',JSON.stringify({switches:{tour:false}}))"); nav('more'); assert pg.locator('#tr').count()==0; pg.evaluate("App.onNative('config','{}')"); pg.goto(U); pg.evaluate('localStorage.clear()'); nav('home'); pg.reload(); pg.wait_for_timeout(500)
    # 1.7: التشخيص والنماذج ولحام PE
    pg.route('https://photo.warsha/**',lambda r:r.fulfill(status=200,content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#7aa"/><circle cx="200" cy="150" r="90" fill="#246"/></svg>') if 'gone' not in r.request.url else r.fulfill(status=404,body=''))
    pg.evaluate("localStorage.clear()"); nav('home'); pg.reload(); pg.wait_for_timeout(600); pg.click('.site a >> nth=0'); pg.wait_for_timeout(200); assert pg.locator('#view a.li').count()==18; shot('91fix'); pg.click('a[href="#fx-psuc"]'); pg.wait_for_timeout(200); shot('92q',False)
    pg.click('[data-an=n]'); pg.click('[data-an="?"]'); assert 'السؤال 3' in pg.inner_text('#view'); pg.click('[data-an=back]'); assert 'السؤال 2' in pg.inner_text('#view')
    while pg.locator('[data-an=y]').count(): pg.click('[data-an=n]')
    t1=pg.inner_text('#view h2 >> nth=0'); shot('93cause'); pg.click('[data-an=share]'); assert 'الأرجح' in pg.evaluate("calls.filter(c=>c[0]=='share').pop()[1]"); pg.click('[data-an=out]'); assert pg.inner_text('#view h2 >> nth=0')!=t1
    while pg.locator('[data-an=out]').count(): pg.click('[data-an=out]')
    assert 'جرّبت كل الأسباب' in pg.inner_text('#view'); pg.click('[data-an=new]'); assert pg.evaluate('App.back()') and pg.evaluate('location.hash')=='#fix'
    nav('fx-plow'); pg.click('[data-an=n]')
    while pg.locator('[data-an=y]').count(): pg.click('[data-an=n]')
    if pg.locator('[data-an=go]').count(): pg.click('[data-an=go]'); pg.wait_for_timeout(250); assert pg.evaluate('location.hash').startswith('#t-'); assert pg.evaluate('App.back()'); pg.wait_for_timeout(150); assert pg.evaluate('location.hash')=='#fx-plow'
    nav('forms'); shot('94forms'); pg.click('[data-new=hydro]'); pg.wait_for_timeout(200); assert pg.evaluate("(JSON.parse(localStorage.forms||'[]')).length")==0
    pg.fill('[data-t=loc]','خط <1> القهار'); pg.fill('[data-t=prj]','محطة & الجفرة'); pg.select_option('[data-h=cd]','b313'); pg.fill('[data-h=p]','١٠'); pg.fill('[data-h=pt]','14'); assert 'أقل من 15' in pg.inner_text('#ck2'); pg.fill('[data-h=pt]','15'); assert pg.locator('#ck2 .bad').count()==0
    pg.click('[data-q2="0.0"] [data-s=ok]'); pg.click('[data-q2="0.1"] [data-s=no]'); pg.fill('[data-q2="0.1"] textarea','الصمام <V3> لم يُعزل'); pg.click('[data-q2="0.1"] [data-cam]'); pg.click('#dlg .go'); k=pg.evaluate("calls.filter(c=>c[0]=='photo').pop()[1]"); pg.evaluate("k=>{let L=[k];Native.shots=()=>{const x=JSON.stringify(L);L=[];return x};App.onNative('photo','')}",k); assert pg.locator('[data-q2="0.1"] img').count()==1
    pg.wait_for_timeout(200); shot('95form'); pg.click('[data-sn="0"]'); assert 'اختر القرار' in pg.inner_text('#toast'); pg.click('[data-dc=ok]'); assert 'اخترت القبول' in pg.inner_text('#sg2'); pg.click('[data-dc=co]'); pg.click('[data-sn="0"]'); pg.fill('#sgn','م. فراس'); b2=pg.locator('#sgp').bounding_box(); pg.mouse.move(b2['x']+30,b2['y']+40); pg.mouse.down()
    for i in range(24): pg.mouse.move(b2['x']+30+i*8,b2['y']+40+(i%5)*9)
    pg.mouse.up(); shot('96sign',False); pg.click('#dlg .go'); pg.wait_for_timeout(200); assert 'موقّع ومقفل' in pg.inner_text('#view') and pg.is_disabled('[data-h=p]') and pg.locator('.sgn').count()==1
    pg.click('#fs'); q=pg.evaluate("calls.filter(c=>c[0]=='share').pop()[1]"); assert 'الصمام <V3>' in q and 'null' not in q and 'undefined' not in q; open(out+'/form.txt','w').write(q); pg.click('.btns a.go'); pg.wait_for_timeout(400); shot('97minutes'); assert pg.locator('.phs img').count()==1; pg.click('#pr'); pg.wait_for_timeout(200); assert 'محضر' in pg.evaluate("calls.filter(c=>c[0]=='print').pop()[1]"); pg.emulate_media(media='print'); pg.pdf(path=out+'/form.pdf',format='A4'); pg.emulate_media(media='screen')
    assert pg.evaluate('App.back()'); pg.wait_for_timeout(200); pg.click('#ul2'); pg.click('#dlg .go'); pg.wait_for_timeout(200); assert pg.locator('.sgn').count()==0 and not pg.is_disabled('[data-h=p]'); pg.click('#ft'); pg.wait_for_timeout(200); assert pg.evaluate('location.hash')=='#t-sch' and pg.evaluate('App.back()'); pg.wait_for_timeout(200); assert pg.evaluate('location.hash').startswith('#fm-')
    nav('saved'); pg.click('#ls a.li'); pg.wait_for_timeout(200); assert pg.locator('a[href^="#fm-"]').count()==1; pg.click('.btns a.go'); pg.wait_for_timeout(300); assert 'نماذج الاستلام' in pg.inner_text('.sheet'); shot('98prj'); assert pg.evaluate('App.back()'); pg.wait_for_timeout(150); pg.click('#pn2'); pg.fill('#nn','جديد'); pg.click('#dlg .go'); pg.wait_for_timeout(200); assert pg.locator('a[href^="#fm-"]').count()==1; pg.click('a[href^="#fm-"]'); pg.wait_for_timeout(200); assert pg.input_value('[data-t=prj]')=='جديد'
    for f2 in ('pe','tank','steel','pump'):
        nav('forms'); pg.click(f'[data-new={f2}]'); pg.wait_for_timeout(200)
        if f2!='pump': pg.click('#ra'); pg.click('#ra'); pg.fill('[data-r="0.no"]','J1'); assert pg.input_value('[data-r="0.no"]')=='J1'; pg.click('[data-rd="1"]'); assert pg.locator('[data-rd]').count()==1
        shot('99'+f2)
    pg.click('[data-q2="0.0"] [data-s=ok]'); pg.click('#fd'); pg.click('#dlg .red'); pg.wait_for_timeout(200); assert pg.evaluate('location.hash')=='#forms' and pg.evaluate("JSON.parse(localStorage.forms).length")==4
    nav('t-pefus'); shot('89pe'); pg.fill('#f-Ac','20'); pg.wait_for_timeout(100); assert pg.is_visible('#f-pd') and 'bar' in pg.inner_text('#res'); pg.click('[data-m="3"]'); pg.wait_for_timeout(1200); shot('89pe3',False); pg.click('[data-m="2"]')
    nav('home'); pg.fill('#q','يبرد'); assert pg.locator('a[href="#fx-accool"]').count()==1; pg.fill('#q',''); pg.evaluate("App.onNative('config',JSON.stringify({switches:{diag:false,forms:false}}))"); nav('more'); nav('home'); assert pg.locator('.site:not(.learn)').count()==0; pg.evaluate("App.onNative('config','{}')")
    # 1.6: النصائح، أصلحها، قارن، طلب المورّد، المصطلح
    pg.evaluate("localStorage.clear()"); nav('home'); pg.reload(); pg.wait_for_timeout(600); nav('t-tdh'); pg.fill('#f-Dd','60'); pg.wait_for_timeout(100); assert pg.locator('.ad.warn').count()>=1; pg.click('.fixb'); assert 'قبل وبعد' in pg.inner_text('#dlg'); shot('88fixtdh',False); pg.click('#dlg .go'); pg.wait_for_timeout(150); assert float(pg.input_value('#f-Dd'))>78 and pg.locator('.ad.warn').count()==0
    pg.click('#cm'); pg.fill('#f-Q','70'); pg.wait_for_timeout(100); assert 'التدفق' in pg.inner_text('#cmp') and pg.locator('#cmp td.new').count()>2; shot('89cmp'); pg.click('[data-cm=back]'); assert pg.input_value('#f-Q')=='50' and not pg.is_visible('#cmp')
    pg.click('#why details >> nth=0'); k=pg.locator('#why details[open]').count(); pg.fill('#f-Ld','210'); assert pg.locator('#why details[open]').count()==k==1
    nav('t-ppow'); pg.click('#res u.q >> nth=0'); assert '❓' in pg.inner_text('#dlg'); pg.evaluate('App.back()'); pg.click('#form u.q >> nth=0'); assert '❓' in pg.inner_text('#dlg'); pg.evaluate('App.back()'); pg.click('#od'); pg.wait_for_timeout(200); shot('90order'); assert 'طلب عرض سعر: مضخة' in pg.inner_text('.sheet'); pg.click('#shs'); assert 'عرض سعر' in pg.evaluate("calls.filter(c=>c[0]=='share').pop()[1]"); assert pg.evaluate('App.back()'); pg.wait_for_timeout(200); assert pg.evaluate('location.hash')=='#t-ppow'
    nav('home'); assert 'تابع: قدرة المضخة' in pg.inner_text('#view')
    nav('t-tdh'); pg.click('#adv summary'); pg.fill('#f-Ld','x'); pg.fill('#f-Ld','200'); shot('44tdh'); pg.evaluate("localStorage.clear()"); nav('home'); pg.reload(); pg.wait_for_timeout(700)
    # إدخال خاطئ ثم عربي
    nav('t-drive'); pg.fill('#f-P',''); assert pg.is_visible('#f-P-e'); pg.fill('#f-P','٧٫٥'); assert '49.4' in pg.inner_text('#r2') or '49' in pg.inner_text('#r2'); 
    pg.click('[data-add]'); assert pg.locator('.it').count()==3; pg.click('[data-del="st.2"]'); assert pg.locator('.it').count()==2
    pg.click('#sv'); pg.fill('#nm','سير <b>1'); pg.click('#dlg .go'); pg.click('#rs'); pg.click('#dlg .go'); assert pg.input_value('#f-P')=='5.5'
    nav('saved'); shot('40saved'); pg.click('[data-o]'); pg.wait_for_timeout(200); assert pg.input_value('#f-P')=='٧٫٥'
    nav('t-fits'); pg.select_option('#f-adv','press'); assert 'H7/p6' in pg.inner_text('#view'); pg.select_option('#f-s','n'); assert pg.input_value('#f-adv')=='own'
    nav('t-bend'); pg.select_option('#f-pr','hat'); assert pg.locator('.it').count()==5; pg.fill('#f-lg-0-l','30'); assert pg.input_value('#f-pr')=='own'
    nav('t-tdh'); pg.fill('#f-Q','60'); H=pg.inner_text('#r1 .big strong').split()[0]; pg.click('[data-nx="0"]'); pg.wait_for_timeout(250); assert pg.input_value('#f-Q')=='60' and abs(float(pg.input_value('#f-H'))-float(H))<.1; pg.click('[data-nx="0"]'); pg.wait_for_timeout(250); assert pg.evaluate('location.hash')=='#t-motor'; pg.click('[data-nx="0"]'); pg.wait_for_timeout(250); assert pg.evaluate('location.hash')=='#t-cable'
    nav('t-popt'); pg.select_option('#f-arr','p'); assert 'ضعف' in pg.inner_text('#r1'); pg.click('[data-del="pt.3"]'); assert pg.locator('.it').count()==3
    nav('t-npsh'); pg.fill('#f-z','-9'); assert 'ستتكهف' in pg.inner_text('#r1'); shot('21npsh-bad')
    for t in ('vernier','micro'):
        nav('t-'+t); shot('50'+t)
        pg.click('[data-v=hard]'); pg.fill('#ans','3'); pg.click('#ck'); pg.wait_for_timeout(100); shot('51'+t+'-ans'); pg.click('#nx')
        pg.click('#zm'); shot('52'+t+'-zoom',False); pg.click('#zm'); pg.click('[data-v=explore]'); b0=pg.inner_text('#sum'); bx=pg.locator('#scr').bounding_box()
        pg.mouse.move(bx['x']+100,bx['y']+60); pg.mouse.down(); pg.mouse.move(bx['x']+160,bx['y']+62,steps=4); pg.mouse.up(); assert pg.inner_text('#sum')!=b0; shot('53'+t+'-exp')
        pg.click('[data-v=practice]'); pg.click('#xm')
        for i in range(10): pg.fill('#ans','5'); pg.click('#ck')
        pg.wait_for_timeout(100); assert 'نتيجة الاختبار' in pg.inner_text('#dlg'); pg.click('#dlg .go')
    nav('more'); shot('60more'); nav('report')
    # لوحة التحكم داخل التطبيق
    nav('home'); [pg.click('#ttl') for _ in range(5)]; shot('61login',False); pg.fill('#ak','wrong'); pg.click('#dlg .go'); pg.wait_for_timeout(150); assert 'خاطئة' in pg.inner_text('#dlg'); pg.fill('#ak','right'); pg.click('#dlg .go'); pg.wait_for_timeout(400); assert pg.evaluate('location.hash')=='#admin' and 'أجهزة مثبّتة' in pg.inner_text('#view'); shot('62adm-sum'); st0=pg.evaluate('JSON.stringify(STATE.devices)'); assert 'Xiaomi' in pg.inner_text('#view') and 'عطل واحد على' in pg.inner_text('#view'); pg.click('.hd summary >> nth=0'); shot('62b-fleet'); pg.fill('#fq','أحمد'); assert pg.locator('#fl .hd').count()==1 and 'آخر فتح قبل ساعتين' in pg.inner_text('#fl'); pg.fill('#fq','xiaomi'); assert pg.locator('#fl .hd').count()==1; pg.click('#fl .hd summary'); assert 'أول تشغيل' in pg.inner_text('#fl') and 'الأكثر استخداماً' in pg.inner_text('#fl'); pg.click('[data-fo=old]'); pg.fill('#fq',''); assert pg.locator('#fl .hd').count()==3; pg.click('[data-fo=""]'); pg.click('#fact'); pg.wait_for_timeout(100); assert pg.is_checked('#fact'); shot('62adm-fleet')
    for t in ('rel','ctl','ann','qz','err'): pg.click(f'[data-tb={t}]'); shot('62adm-'+t)
    pg.click('[data-tb=qz]'); assert 'بلاغ واحد' in pg.inner_text('#view') and 'جواب التطبيق' in pg.inner_text('#view') and 'undefined' not in pg.inner_text('#view'); pg.click('[data-qo]'); pg.click('#dlg .go, #dlg .b.red'); pg.wait_for_timeout(250); assert pg.evaluate("calls.some(c=>c[1]=='qoff'&&JSON.parse(c[2]).off===true)")
    pg.click('[data-tb=rel]'); pg.click('#view .go[data-pub="7"]'); pg.click('#dlg .go'); pg.wait_for_timeout(250); assert pg.evaluate("calls.some(c=>c[1]=='publish'&&JSON.parse(c[2]).code==7)")
    pg.click('[data-tb=ann]'); pg.fill('#at','تجربة'); pg.click('[data-a=ann]'); pg.click('#dlg .go'); pg.wait_for_timeout(250); assert pg.evaluate("calls.some(c=>c[1]=='ann')")
    pg.click('[data-tb=ctl]'); pg.uncheck('[data-sw=tool_gear]'); pg.select_option('#amin','6'); pg.click('[data-a=save]'); assert 'أجهزة' in pg.inner_text('#dlg'); pg.click('#dlg .go'); pg.wait_for_timeout(250); assert pg.evaluate("calls.some(c=>c[1]=='config'&&JSON.parse(c[2]).switches.tool_gear===false&&JSON.parse(c[2]).minVersion===6)")
    pg.click('[data-tb=err]'); pg.fill('.ft','سبب'); pg.click('[data-a=fix]'); pg.wait_for_timeout(200); assert pg.evaluate("calls.some(c=>c[1]=='fix')"); pg.evaluate('ST=0'); pg.click('[data-a=load]'); pg.wait_for_timeout(200); pg.evaluate('ST=401'); pg.click('[data-a=load]'); pg.wait_for_timeout(250); assert pg.is_visible('#ak'); pg.evaluate('App.back();ST=200;ADM=0'); nav('home')
    cfg={'latestVersion':2,'latestName':'1.1','minVersion':0,'whatsNew':'تحسينات','announcements':[{'id':'a','title':'أهلاً','body':'نص <script>','ts':1790000000000,'url':'https://x.y'}],'switches':{'tool_key':False}}
    pg.evaluate('c=>App.onNative("config",JSON.stringify(c))',cfg); nav('home'); pg.wait_for_timeout(400); shot('70update',False); assert pg.is_visible('#up') and pg.inner_text('#unread')=='2' and pg.is_visible('#updot'); pg.click('#sync'); assert pg.evaluate("calls.some(c=>c[0]=='update')"); pg.evaluate('calls.length=0')
    nav('c-mach'); assert 'الخوابير' not in pg.inner_text('#view'); nav('t-key'); assert 'متوقفة' in pg.inner_text('#view'); nav('news'); shot('71news'); assert 'متوفر إصدار 1.1' in pg.inner_text('#view'); pg.evaluate('window.ADM=1'); nav('more'); assert pg.locator('#mu').count()==0; pg.click('#mw'); assert 'للمطوّر' in pg.inner_text('#dlg'); pg.click('#dlg .go'); pg.evaluate('window.ADM=0'); pg.click('#mg'); assert 'يومين' in pg.inner_text('#dlg'); pg.evaluate('App.back()'); pg.evaluate("App.ui.setName('فراس')"); nav('home'); assert 'مرحباً فراس' in pg.inner_text('#hi')
    cfg['minVersion']=2; pg.evaluate('c=>App.onNative("config",JSON.stringify(c))',cfg); assert pg.is_visible('#dlg'); pg.evaluate("App.back()"); nav('tools'); assert pg.is_visible('#dlg'); shot('72force',False)
    pg.click('#dlg .go'); assert pg.evaluate("calls.some(c=>c[0]=='update')"); pg.evaluate('App.onNative("dl","40")'); pg.evaluate('App.onNative("dlfail","x")'); pg.click('text=إغلاق'); pg.wait_for_timeout(100); assert pg.is_visible('#dlg')
    print('أخطاء:',[e for e in errs]); b.close()
