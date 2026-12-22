# فحص الواجهة في متصفح: python3 tests/ui.py <مجلد الصور>
import sys,json
from playwright.sync_api import sync_playwright
out=sys.argv[1]; W=int(sys.argv[2]) if len(sys.argv)>2 else 390; dark=len(sys.argv)>3
import subprocess
STATE=subprocess.run(['node','--input-type=module','-e','''
import {readFileSync,writeFileSync} from "node:fs";writeFileSync("/tmp/w.mjs",readFileSync("worker/src/index.js"));const W=(await import("/tmp/w.mjs")).default,M=new Map(),env={ADMIN_KEY:"k",KV:{get:async(k,t)=>{const v=M.get(k);return v==null?null:t==="json"?JSON.parse(v.v):v.v},put:async(k,v,o)=>{M.set(k,{v,m:o?.metadata})},delete:async k=>M.delete(k),getWithMetadata:async k=>({metadata:M.get(k)?.m}),list:async({prefix})=>({keys:[...M].filter(([k])=>k.startsWith(prefix)).map(([name,x])=>({name,metadata:x.m})),list_complete:true})}};
const c=async(p,b)=>(await W.fetch(new Request("https://s.dev"+p,{method:b?"POST":"GET",headers:{"x-key":"k"},body:b?JSON.stringify(b):undefined}),env,{waitUntil(){}})).json();
await c("/admin/api/build",{code:6,name:"1.1",notes:"a"});await c("/admin/api/publish",{code:6});await c("/admin/api/build",{code:7,name:"1.2",notes:"• المسننات",dev:"• للمطور"});
for(const [i,m] of ["Samsung A54","Xiaomi Redmi 12","Samsung S21"].entries())await c("/ping",{id:"abcdefgh-"+i,vc:2,vn:"1.1",model:m,android:"14",use:{gear:5+i,bearing:9,want_bolt:1,v3:3}});
await c("/crash",{vn:"1.1",model:"Samsung A54",trace:"v1.1\\nTypeError: x <b>\\nat f:1"});await c("/admin/api/ann",{title:"أهلاً",body:"نص"});console.log(JSON.stringify(await c("/admin/api/state")))'''],capture_output=True,text=True,check=True,cwd='/home/claude/warsha').stdout
MOCK='window.STATE='+STATE+';window.ADM=0;window.ST=200;'+'''window.calls=[];window.Native=new Proxy({info:()=>JSON.stringify({vc:1,vn:"1.0",night:matchMedia("(prefers-color-scheme:dark)").matches}),config:()=>"{}",batteryOk:()=>false,notifOk:()=>true,isAdmin:()=>!!window.ADM,admin:k=>{calls.push(['admin',k]);ADM=k==='right'?1:0;if(k)setTimeout(()=>App.onNative('admin',ADM?'ok':'bad'),50)},api:(id,p,b)=>{calls.push(['api',p,b]);setTimeout(()=>App.onNative('api',JSON.stringify({id,status:ST,body:JSON.stringify(ST==200?STATE:{error:'خطأ تجريبي'})})),30)}},{get:(t,k)=>t[k]||((...a)=>{calls.push([k,...a])})});'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':W,'height':800},color_scheme='dark' if dark else 'light',reduced_motion='reduce',has_touch=True,is_mobile=True)
    c.add_init_script(MOCK); pg=c.new_page(); errs=[]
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
    assert pg.evaluate('App.back()'); pg.wait_for_timeout(200); nav('tools'); assert pg.evaluate('location.hash')=='#home' and pg.is_visible('#front') and pg.locator('.cats').count()==1; nav('soon'); shot('12soon'); nav('home'); shot('10tools'); assert pg.locator('.cats a').count()==8; pg.fill('#q','ترس'); assert pg.locator('#ls .li').count()==3; pg.fill('#q','لحام'); assert pg.locator('#ls a.li').count()==2; pg.fill('#q','كامات'); assert 'قريباً' in pg.inner_text('#ls'); pg.fill('#q','')
    ids=pg.evaluate("App.cats.map(c=>c.id)"); allt=pg.evaluate("App.cats.flatMap(c=>c.t)"); assert len(allt)==40 and len(set(allt))==40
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
        pg.click('#r2 summary'); pg.click('#rp'); pg.wait_for_timeout(200); shot('30rep-'+t); nav('t-'+t)
    # 1.5: وحدات التقرير، المشاركة، شريط النتيجة، المشاريع
    nav('t-ppow'); pg.select_option('.uu[data-u=Q]','US gpm'); pg.fill('#f-Q','180'); assert not pg.is_visible('#sb'); pg.evaluate('scrollTo(0,900)'); pg.wait_for_timeout(250); assert pg.is_visible('#sb') and 'kW' in pg.inner_text('#sb'); shot('45bar',False); pg.fill('#f-Q',''); assert 'أكمل' in pg.inner_text('#sb'); pg.fill('#f-Q','180'); pg.click('#sb'); pg.wait_for_timeout(500); assert not pg.is_visible('#sb')
    pg.click('#sh'); q=pg.evaluate("calls.filter(c=>c[0]=='share').pop()[1]"); assert '180 US gpm = 40.88' in q and 'فراس' in q; open(out+'/share.txt','w').write(q)
    pg.click('#rp'); pg.wait_for_timeout(150); assert '180 US gpm = 40.88 m³/h' in pg.inner_text('.sheet'); nav('t-ppow')
    pg.click('#sv'); pg.fill('#pj','محطة 1/2 & <ب>%'); shot('46save',False); pg.click('#dlg .go'); pg.click('[data-nx="0"]'); pg.wait_for_timeout(250); pg.click('#sv'); assert pg.input_value('#pj')=='محطة 1/2 & <ب>%'; pg.click('#dlg .go')
    nav('t-tank'); pg.click('#sv'); pg.click('[data-pj]'); pg.click('#dlg .go'); nav('saved'); shot('47saved'); pg.click('#ls a.li'); pg.wait_for_timeout(200); assert pg.locator('[data-o]').count()==3; shot('48prj'); pg.click('.btns a.go'); pg.wait_for_timeout(300); assert pg.locator('.part').count()==3 and pg.locator('.sheet svg').count()==3; shot('49prjrep'); pg.emulate_media(media='print'); pg.pdf(path=out+'/project.pdf',format='A4') ; pg.emulate_media(media='screen')
    assert pg.evaluate('App.back()'); pg.wait_for_timeout(150); pg.click('[data-o] >> nth=0'); pg.wait_for_timeout(200); pg.click('#sv'); assert 'تحديث المحفوظ' in pg.inner_text('#dlg'); pg.click('#dlg .go'); nav('saved'); pg.click('#ls a.li'); pg.wait_for_timeout(150); assert pg.locator('[data-o]').count()==3
    pg.click('#pn2'); pg.fill('#nn','الجفرة'); pg.click('#dlg .go'); pg.wait_for_timeout(200); assert 'الجفرة' in pg.inner_text('#view h1') and pg.locator('[data-o]').count()==3; pg.click('#ps'); assert 'الجفرة' in pg.evaluate("calls.filter(c=>c[0]=='share').pop()[1]"); assert pg.evaluate('App.back()') and pg.evaluate('location.hash')=='#saved'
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
    nav('t-fits'); pg.select_option('#f-adv','press'); assert 'H7/p6' in pg.inner_text('#r1'); pg.select_option('#f-s','n'); assert pg.input_value('#f-adv')=='own'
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
    nav('home'); [pg.click('#ttl') for _ in range(5)]; shot('61login',False); pg.fill('#ak','wrong'); pg.click('#dlg .go'); pg.wait_for_timeout(150); assert 'خاطئة' in pg.inner_text('#dlg'); pg.fill('#ak','right'); pg.click('#dlg .go'); pg.wait_for_timeout(400); assert pg.evaluate('location.hash')=='#admin' and 'أجهزة مثبّتة' in pg.inner_text('#view'); shot('62adm-sum')
    for t in ('rel','ctl','ann','err'): pg.click(f'[data-tb={t}]'); shot('62adm-'+t)
    pg.click('[data-tb=rel]'); pg.click('#view .go[data-pub="7"]'); pg.click('#dlg .go'); pg.wait_for_timeout(250); assert pg.evaluate("calls.some(c=>c[1]=='publish'&&JSON.parse(c[2]).code==7)")
    pg.click('[data-tb=ann]'); pg.fill('#at','تجربة'); pg.click('[data-a=ann]'); pg.click('#dlg .go'); pg.wait_for_timeout(250); assert pg.evaluate("calls.some(c=>c[1]=='ann')")
    pg.click('[data-tb=ctl]'); pg.uncheck('[data-sw=tool_gear]'); pg.select_option('#amin','6'); pg.click('[data-a=save]'); assert 'أجهزة' in pg.inner_text('#dlg'); pg.click('#dlg .go'); pg.wait_for_timeout(250); assert pg.evaluate("calls.some(c=>c[1]=='config'&&JSON.parse(c[2]).switches.tool_gear===false&&JSON.parse(c[2]).minVersion===6)")
    pg.click('[data-tb=err]'); pg.fill('.ft','سبب'); pg.click('[data-a=fix]'); pg.wait_for_timeout(200); assert pg.evaluate("calls.some(c=>c[1]=='fix')"); pg.evaluate('ST=0'); pg.click('[data-a=load]'); pg.wait_for_timeout(200); pg.evaluate('ST=401'); pg.click('[data-a=load]'); pg.wait_for_timeout(250); assert pg.is_visible('#ak'); pg.evaluate('App.back();ST=200;ADM=0'); nav('home')
    cfg={'latestVersion':2,'latestName':'1.1','minVersion':0,'whatsNew':'تحسينات','announcements':[{'id':'a','title':'أهلاً','body':'نص <script>','ts':1790000000000,'url':'https://x.y'}],'switches':{'tool_key':False}}
    pg.evaluate('c=>App.onNative("config",JSON.stringify(c))',cfg); nav('home'); pg.wait_for_timeout(400); shot('70update',False); assert pg.is_visible('#up') and pg.inner_text('#unread')=='2' and pg.is_visible('#updot'); pg.click('#sync'); assert pg.evaluate("calls.some(c=>c[0]=='update')"); pg.evaluate('calls.length=0')
    nav('c-mach'); assert 'الخوابير' not in pg.inner_text('#view'); nav('t-key'); assert 'متوقفة' in pg.inner_text('#view'); nav('news'); shot('71news'); assert 'متوفر إصدار 1.1' in pg.inner_text('#view'); pg.evaluate('window.ADM=1'); nav('more'); assert pg.locator('#mu').count()==0; pg.click('#mw'); assert 'للمطوّر' in pg.inner_text('#dlg'); pg.click('#dlg .go'); pg.evaluate('window.ADM=0'); pg.fill('#pn','فراس'); pg.click('#mg'); assert 'يومين' in pg.inner_text('#dlg'); pg.evaluate('App.back()'); nav('home'); assert 'مرحباً فراس' in pg.inner_text('#hi')
    cfg['minVersion']=2; pg.evaluate('c=>App.onNative("config",JSON.stringify(c))',cfg); assert pg.is_visible('#dlg'); pg.evaluate("App.back()"); nav('tools'); assert pg.is_visible('#dlg'); shot('72force',False)
    pg.click('#dlg .go'); assert pg.evaluate("calls.some(c=>c[0]=='update')"); pg.evaluate('App.onNative("dl","40")'); pg.evaluate('App.onNative("dlfail","x")'); pg.click('text=إغلاق'); pg.wait_for_timeout(100); assert pg.is_visible('#dlg')
    print('أخطاء:',[e for e in errs]); b.close()
