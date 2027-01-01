# لوحة التحكم وراسلنا مع السيرفر الحقيقي محلياً: python3 tests/panel.py <مجلد الصور>
import sys,subprocess,time,json,urllib.request as U
import urllib.error; U.HTTPError=urllib.error.HTTPError
from playwright.sync_api import sync_playwright
out=sys.argv[1]; B='http://localhost:8788'; s=subprocess.Popen(['node','--no-warnings','tests/serve.mjs','8788'])
def api(p,b=None,h={'x-key':'k','content-type':'application/json'}): return json.load(U.urlopen(U.Request(B+p,data=json.dumps(b,ensure_ascii=False).encode() if b is not None else None,headers=h)))
for _ in range(40):
    try: api('/config'); break
    except Exception: time.sleep(.2)
MOCK="""window.Native=new Proxy({info:()=>JSON.stringify({vc:27,vn:'2.3'}),config:()=>'{}',batteryOk:()=>true,notifOk:()=>true,isAdmin:()=>true,autoState:()=>'{}',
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
  with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':390,'height':800},is_mobile=True,has_touch=True,reduced_motion='reduce'); c.expose_function('srv',srv); c.add_init_script(MOCK); pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/warsha/app/src/main/assets/www/index.html#msg'); pg.wait_for_timeout(700); pg.fill('#mx','السلام عليكم، أريد أداة <b> للنوابض'); pg.click('#msn'); pg.wait_for_selector('.mb:has-text("للنوابض"):not(:has-text("جارٍ"))'); assert pg.input_value('#mx')==''
    pg.evaluate("location.hash='admin'"); pg.wait_for_selector('#srs'); pg.wait_for_timeout(300); t=pg.inner_text('#view'); assert 'فيسبوك' in t and 'ألمانيا' in t and 'سوريا' in t and 'رسائل (1)' in t, t[:300]; ct=[[c.inner_text() for c in r.query_selector_all('td')] for r in pg.query_selector_all('#cty tbody tr')]; assert ['سوريا','8','4','0'] in ct and any(r[0]=='ألمانيا' and r[1]=='4' for r in ct), ct; pg.locator('#cty').screenshot(path=f'{sys.argv[1]}/cty.png')
    def shot(n):
        assert pg.evaluate('document.documentElement.scrollWidth')<=390,n; pg.screenshot(path=f'{out}/{n}.png',full_page=True)
    shot('sum'); pg.click('[data-tb=msg]'); shot('msgs'); pg.click('[data-th]'); pg.wait_for_selector('#thr'); pg.fill('#mrx','أهلاً بك، نضيفها قريباً.'); pg.click('[data-a=mreply]'); pg.wait_for_selector('.mb.ma'); shot('thread'); pg.click('[data-a=mback]'); assert 'رددت' in pg.inner_text('#ap')
    pg.click('[data-tb=qz]'); assert '75%' in pg.inner_text('#hrd') and pg.evaluate("[...document.querySelectorAll('#hrd b')].every(b=>b.getBoundingClientRect().left>=16)"); shot('hard'); pg.click('[data-tb=rel]'); pg.click('[data-p="10"]'); pg.click('#dlg .go'); pg.wait_for_selector('#pct'); assert 'متدرّج: 10%' in pg.inner_text('#pct'); pg.wait_for_timeout(300); shot('staged'); pg.click('#pct [data-p="50"]'); pg.click('#dlg .go'); pg.wait_for_selector('#pct:has-text("50%")'); assert api('/config',h={})['latestVersion']==26; pg.click('#pct [data-p="100"]'); pg.click('#dlg .go'); pg.wait_for_selector('#pct',state='detached')
    pg.click('[data-tb=ann]'); pg.fill('#at','تجربة'); pg.select_option('#ato','sp:pump'); shot('ann'); pg.click('[data-a=ann]'); pg.click('#dlg .go'); pg.wait_for_selector('text=اختصاص مضخات وأنابيب >> nth=-1'); assert len(api('/admin/api/state')['ann'])==1 and api('/admin/api/state')['ann'][0]['to']=={'sp':'pump'}
    # الاختصاصات: مغلقة، ثم يفتحها الأدمن من اللوحة. سؤال مدني يظهر باسم قسمه
    api('/ping',{'id':'device-0000','vc':31,'vn':'3.0','model':'Samsung A54','android':'14','use':{'eng_cv':3},'qa':{'x.cv-b1':6,'l.cv-1a':4}}); pg.click('[data-tb=ctl]'); pg.wait_for_selector('#egsw'); assert pg.locator('#egsw input:checked').count()==0 and pg.locator('#egsw input').count()==4; pg.check('[data-sw=eng_cv]'); shot('ctl'); pg.click('[data-a=save]'); pg.wait_for_timeout(900); w=api('/config')['switches']; assert w['eng_cv'] and not w['eng_el'] and w['quiz'] and w['tool_mcb'],w
    pg.click('[data-tb=qz]'); assert 'مدني ومعماري' in pg.inner_text('#hrd'); pg.click('[data-tb=sum]'); e=[[c.inner_text() for c in r.query_selector_all('td')] for r in pg.query_selector_all('#egst tbody tr')]; assert ['مدني ومعماري','1','3','4','6'] in e,e; assert 'مدني' in pg.inner_text('#lss'); pg.locator('#egst').screenshot(path=f'{out}/egst.png')
    # مراجعة الأدوات الخطرة
    pg.click('[data-tb=rev]'); pg.wait_for_selector('#rvt'); assert 'rvd' not in api('/config'); pg.click('#rvt summary >> nth=0'); pg.check('[data-rvk=sling]'); pg.check('[data-rvk=cog]'); pg.click('[data-a=rvon]'); assert pg.locator('#dlg').count()==0; pg.fill('#rvs1','مهندس ميكانيك'); pg.fill('#rvn1','م. سامر'); shot('rvt'); pg.click('[data-a=rvon]'); assert 'هل وافق' in pg.inner_text('#dlg'); pg.click('#dlg .row button >> nth=0'); pg.wait_for_selector('#rvt p:has-text("2 من")'); r=api('/config')['rvd']; assert set(r)=={'sling','cog'} and r['cog']['n']=='م. سامر' and '/' in r['cog']['d'],r
    pg.click('#rvt summary >> nth=0'); pg.check('[data-rvk=cog]'); pg.click('[data-a=rvoff]'); pg.click('#dlg .row button >> nth=0'); pg.wait_for_selector('#rvt p:has-text("1 من")'); assert set(api('/config')['rvd'])=={'sling'}; assert 'مطبوع' not in '' and U.urlopen(U.Request(B+'/p',headers={'user-agent':'Android'})).status==200
    # مخطط لها مستقبلاً: الأرقام والإضافة والتعديل والحذف والعودة
    api('/ping',{'id':'device-0000','vc':52,'vn':'4.1','model':'Samsung A54','android':'14','qa':{'v.sn_plc':3}}); pg.click('[data-a=load]'); pg.wait_for_timeout(900); pg.click('[data-tb=fb]'); pg.wait_for_selector('#snl'); r0=pg.locator('.snr').count(); assert 'PLC' in pg.locator('.snr').first.inner_text() and '1' in pg.locator('.snr .snn').first.inner_text(); assert 'soon' not in api('/config'); shot('soon')
    pg.fill('#snn','فكرة جديدة'); pg.fill('#snd','شرح قصير'); pg.select_option('#sne','og'); pg.click('[data-a=snsave]'); pg.wait_for_selector('.snr:has-text("فكرة جديدة")'); assert pg.locator('.snr').count()==r0+1 and len(api('/config')['soon'])==r0+1
    pg.click('.snr:has-text("فكرة جديدة") [data-se]'); assert pg.input_value('#snn')=='فكرة جديدة' and pg.input_value('#sne')=='og'; pg.fill('#snn','فكرة معدّلة'); pg.click('[data-a=snsave]'); pg.wait_for_selector('.snr:has-text("فكرة معدّلة")'); assert pg.locator('.snr').count()==r0+1
    pg.click('.snr:has-text("فكرة معدّلة") [data-sd]'); pg.click('#dlg .row button >> nth=0'); pg.wait_for_function("n=>document.querySelectorAll('.snr').length===n",arg=r0); pg.click('[data-a=snreset]'); pg.click('#dlg .row button >> nth=0'); pg.wait_for_selector('[data-a=snreset]',state='detached'); assert 'soon' not in api('/config')
    pg.evaluate("location.hash='msg'"); pg.wait_for_selector('.mb.ma'); shot('user-thread'); pg.goto(B+'/privacy'); shot('privacy'); b.close()
finally: s.kill()
print('أخطاء:',errs)
