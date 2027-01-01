# لوحة التحكم وراسلنا مع السيرفر الحقيقي محلياً: python3 tests/panel.py <مجلد الصور>
import sys,subprocess,time,json,urllib.request as U
import urllib.error; U.HTTPError=urllib.error.HTTPError
from playwright.sync_api import sync_playwright
out=sys.argv[1]; B='http://localhost:8790'; s=subprocess.Popen(['node','--no-warnings','tests/serve.mjs','8790'])
def api(p,b=None,h={'x-key':'k','content-type':'application/json'}): return json.load(U.urlopen(U.Request(B+p,data=json.dumps(b,ensure_ascii=False).encode() if b is not None else None,headers=h)))
for _ in range(40):
    try: api('/config'); break
    except Exception: time.sleep(.2)
MOCK="""window.ST0=[];window.LG="ar";window.CFG={};window.Native=new Proxy({info:()=>JSON.stringify({vc:31,vn:'3.0',lg:LG}),config:()=>JSON.stringify(CFG),stat:k=>{ST0.push(k)},batteryOk:()=>true,notifOk:()=>true,isAdmin:()=>true,autoState:()=>'{}',
api:(id,p,b)=>srv('/admin/api/'+p,b||'','k').then(r=>App.onNative('api',JSON.stringify({id,status:r[0],body:r[1]}))),
msg:j=>srv('/msg',JSON.stringify({...JSON.parse(j),id:'phone-user-1',vn:'2.3',model:'Samsung A54'}),'').then(r=>App.onNative('msg',r[1]))},{get:(t,k)=>t[k]||(()=>{})});localStorage.setItem('wel','1');localStorage.setItem('trm','2');localStorage.setItem('tour','{"home":{"done":1},"tool":{"done":1},"forms":{"done":1},"prj":{"done":1}}');"""
def srv(p,b,k):
    try: r=U.urlopen(U.Request(B+p,data=b.encode() if b else None,headers={'x-key':k} if k else {})); return [r.status,r.read().decode()]
    except U.HTTPError as e: return [e.code,e.read().decode()]
errs=[]
try:
  for c,n in ((26,'2.2.4'),(27,'2.3')): api('/admin/api/build',{'code':c,'name':n,'notes':'• جديد','dev':'x'})
  api('/admin/api/publish',{'code':26})
  for i in range(12): api('/ping',{'id':f'device-{i:04d}','vc':27 if i<2 else 26,'vn':'2.3' if i<2 else '2.2.4','model':'Samsung A54','android':'14','first':int(time.time()*1000-(i+1)*3*864e5),'qa':{'o.b12':1,'x.b12':3,'l.i1a':2}},{'cf-ipcountry':'SY' if i%3 else 'DE','content-type':'application/json'})
  for x in ('fb','fb','wa',''): U.urlopen(U.Request(B+'/'+x,headers={'user-agent':'Android','x-cc':'SY'}))
  assert len(json.dumps(api('/admin/api/poll',{'q':'أي قسم تريد أن نكبّره؟','o':['المضخات والأنابيب','معالجة المياه','الكهرباء']})))
  with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':390,'height':800},is_mobile=True,has_touch=True,reduced_motion='reduce'); c.expose_function('srv',srv); c.add_init_script(MOCK); pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    nav=lambda h:(pg.evaluate(f"location.hash='{h}'"),pg.wait_for_timeout(250)); st=lambda:pg.evaluate('ST0')
    def shot(n): assert pg.evaluate('document.documentElement.scrollWidth')<=390,n; pg.screenshot(path=f'{out}/{n}.png',full_page=True)
    pg.goto('file:///home/claude/warsha/app/src/main/assets/www/index.html'); pg.wait_for_timeout(600); assert pg.locator('#ask').count()==0 and pg.is_visible('#sgh')
    # الاستطلاع مرة واحدة
    pg.evaluate("c=>App.onNative('config',JSON.stringify(c))",api('/config')); nav('more'); nav('home'); assert pg.locator('#ask[data-w=poll]').count()==1; shot('v1poll'); pg.click('#ask [data-ak="1"]'); pid=api('/config')['poll']['id']; assert st()==[f'v.{pid}_1'],st(); nav('more'); nav('home'); assert pg.locator('#ask').count()==0
    # النجوم بعد 3 أيام و5 فتحات
    pg.evaluate("localStorage.setItem('born',JSON.stringify(Date.now()-4*864e5));localStorage.setItem('use',JSON.stringify({ro:3,tdh:2}))"); nav('more'); nav('home'); assert pg.locator('#ask[data-w=rate]').count()==1; shot('v2rate'); pg.click('#ask [data-ak="2"]'); assert 'ما أهم شيء' in pg.inner_text('#dlg'); pg.click('#dlg .go'); pg.wait_for_timeout(250); assert pg.input_value('#mx').startswith('أهم تحسين'); assert st()[-1]=='r.2'; nav('home'); assert pg.locator('#ask').count()==0
    # اللغة لغير العربي فقط
    pg.evaluate("window.LG='tr';App.start()"); nav('more'); nav('home'); pg.evaluate("c=>App.onNative('config',JSON.stringify(c))",{}); nav('more'); nav('home'); assert pg.locator('#ask[data-w=lang]').count()==1; shot('v3lang'); pg.click('#ask [data-ak=y]'); assert st()[-1]=='g.y'
    # تحت النتيجة
    nav('t-ro'); assert pg.is_visible('#fbk'); shot('v4tool'); pg.click('[data-fb="0"]'); shot('v5why'); pg.click('[data-w="1"]'); pg.wait_for_timeout(250); assert st()[-2:]==['f.dn_ro','f.w1_ro'] and 'محطة تحلية RO: تنقصها' in pg.input_value('#mx'); nav('t-ro'); assert pg.locator('[data-fb="0"]').count()==0; nav('t-tdh'); pg.click('[data-fb="1"]'); assert 'شكراً' in pg.inner_text('#fbk') and st()[-1]=='f.up_tdh'
    pg.evaluate("localStorage.setItem('tele','false')"); nav('t-gear'); assert pg.locator('[data-fb="1"]').count()==0 and pg.locator('[data-fb=m]').count()==1; pg.evaluate("localStorage.removeItem('tele')")
    for i,(k,l) in enumerate([({'f.up_ro':1,'r.5':1,f'v.{pid}_1':1},'ar'),({'f.dn_ro':1,'f.w1_ro':1,'r.4':1,f'v.{pid}_0':1},'ar'),({'f.up_tdh':1,'r.2':1,'g.y':1,f'v.{pid}_1':1},'tr')]): api('/ping',{'id':f'voice-dev-{i}','vc':30,'vn':'2.5','model':'A54','lg':l,'qa':k},{'content-type':'application/json'})
    nav('admin'); pg.wait_for_selector('#srs'); pg.click('[data-tb=fb]'); pg.wait_for_timeout(200); t=pg.inner_text('#ap'); assert '3.7' in t and 'محطة تحلية RO' in t and 'تنقصها خانة: 1' in t and '2 (67%)' in t and 'التركية' in t,t; shot('v6panel')
    pg.click('[data-a=pstop]'); pg.click('#dlg .b.red'); pg.wait_for_selector('#pq'); assert 'استطلاعات سابقة (1)' in pg.inner_text('#fpl'); pg.fill('#pq','تجربة؟'); pg.click('[data-a=poll]'); pg.fill('#po1','نعم'); pg.fill('#po2','لا'); shot('v7new'); pg.click('[data-a=poll]'); pg.click('#dlg .go'); pg.wait_for_selector('[data-a=pstop]'); assert api('/config')['poll']['o']==['نعم','لا']; b.close()
finally: s.kill()
print('أخطاء:',errs)
