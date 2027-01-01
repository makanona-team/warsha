# فحص صفحة التحميل ونسخة الآيفون: python3 tests/web.py <مجلد الصور>
import sys,subprocess,time,json,urllib.request as U,re
from playwright.sync_api import sync_playwright
import re; _g=open('app/build.gradle').read(); VC=int(re.search(r'versionCode (\d+)',_g)[1]); VN=re.search(r"versionName '([^']+)'",_g)[1]
out=sys.argv[1]; B='http://localhost:8787'; K={'x-key':'k','content-type':'application/json'}
def api(p,b=None,h=K):
    return json.load(U.urlopen(U.Request(B+p,data=json.dumps(b).encode() if b is not None else None,headers=h)))
IP='Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
AN='Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36'
def start():
    s=subprocess.Popen(['node','tests/serve.mjs'])
    for _ in range(40):
        try: U.urlopen(B+'/config'); return s
        except Exception: time.sleep(.2)
s=start(); errs=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    def ctx(ua,w=390,dark=False,alone=False,h=800):
        c=b.new_context(user_agent=ua,viewport={'width':w,'height':h},is_mobile=w<700,has_touch=w<700,color_scheme='dark' if dark else 'light',reduced_motion='reduce')
        if alone: c.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
        pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and 'net::ERR_INTERNET' not in m.text and errs.append(m.text)); return c,pg
    def shot(pg,n,full=True):
        w=pg.evaluate('[document.documentElement.scrollWidth,innerWidth]')
        if w[0]>w[1]: errs.append(f'عرض زائد {n}: {w}')
        if full: pg.evaluate("async()=>{for(const i of document.images){i.loading='eager'}await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))}")
        pg.screenshot(path=f'{out}/{n}.png',full_page=full)
    # قبل النشر: لا تنزيل ولا نسخة
    c,pg=ctx(AN); pg.goto(B+'/'); assert pg.is_visible('.soon') and not pg.is_visible('.go') and not pg.is_visible('#steps'); shot(pg,'soon')
    pg.goto(B+'/app/'); assert pg.url==B+'/'; pg.goto(B+'/apk'); assert pg.url==B+'/'
    api('/admin/api/build',{'code':29,'name':'2.4.1','notes':'a'}); api('/admin/api/publish',{'code':29}); api('/admin/api/build',{'code':VC,'name':VN,'notes':'جديد'})
    t=api('/admin/api/state')['peek']; assert len(t)==18
    # أندرويد
    pg.goto(B+'/'); assert '2.4.1' in pg.inner_text('.hero') and pg.is_visible('.go') and not pg.is_visible('.ip.wy'); shot(pg,'android')
    pg.evaluate("document.querySelectorAll('details').forEach(d=>{d.open=true})")
    shot(pg,'android-open'); h=pg.content(); assert 'github' not in h.lower() and '{{' not in h
    r=U.urlopen(U.Request(B+'/apk?s=p')); assert r.url.startswith(B) and 'warsha-2.4.1.apk' in r.headers['content-disposition']
    pg.goto(B+'/?t='+t); assert VN in pg.inner_text('.hero') and t in pg.get_attribute('.hero .go','href'); pg.goto(B+'/?t=bad'); assert '2.4.1' in pg.inner_text('.hero'); c.close()
    c,pg=ctx(AN+' [FBAN/FB4A;FBAV/400]',360,True); pg.goto(B+'/'); assert pg.is_visible('#chr'); shot(pg,'android-dark-fb'); c.close()
    c,pg=ctx('Mozilla/5.0 (Windows NT 10.0) Chrome/130',1280,h=900); pg.goto(B+'/'); shot(pg,'desktop'); pg.click('[data-o=ios]'); assert pg.is_visible('.ip .st'); c.close()
    # آيفون
    c,pg=ctx(IP,375); pg.goto(B+'/'); assert pg.is_visible('.ip .st') and not pg.is_visible('#guard') and pg.locator('link[rel=manifest]').count()==1; shot(pg,'iphone'); pg.goto(B+'/app/'); pg.wait_for_timeout(1200); shot(pg,'app-safari',False)
    assert 'الشاشة الرئيسية' in pg.inner_text('#wbx') and not pg.evaluate("caches.open('warsha').then(c=>c.match('/x/ready')).then(x=>!!x)"); c.close()
    c,pg=ctx(IP,390,alone=True); pg.goto(B+'/app/'); pg.wait_for_selector('#wbx.ok',timeout=60000); pg.click('#dlg button:has-text("تخطّي")'); pg.wait_for_timeout(300); shot(pg,'app-ready',False)
    D=lambda:[x for x in api('/admin/api/state')['devices']]; d=D(); assert d and d[0]['a']=='iOS 18' and d[0]['model']=='Apple iPhone' and d[0]['vc']==29,d
    # بلا إنترنت: السيرفر متوقف فعلاً
    s.kill(); s.wait(); pg.close(); pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.goto(B+'/app/'); pg.wait_for_timeout(900); assert 'ورشة المهندس' in pg.inner_text('#front')
    pg.evaluate("document.querySelectorAll('#tour').forEach(x=>x.remove())")
    for h in ('t-ppow','t-gear','l-u1','quiz','qz-rank','dict','forms','more','remind','admin','saved'):
        pg.evaluate('h=>{location.hash=h}',h); pg.wait_for_timeout(350); assert len(pg.inner_text('body'))>100,h
    pg.evaluate("location.hash='more'"); pg.wait_for_timeout(300); assert pg.locator('#mg').count()==0 or not pg.is_visible('#mg'); shot(pg,'app-more')
    imgs=pg.evaluate("""async()=>{const f=(await (await (await caches.open('warsha')).match('/x/ready')).json()).f;let bad=[];for(const k of Object.keys(f)){for(const u of ['/a/'+WEB.b+'/'+k,...(/^img/.test(k)?['/app/'+k]:[])]){const r=await fetch(u).catch(()=>null);if(!r||!r.ok)bad.push(u)}}return [Object.keys(f).length,bad]}"""); assert imgs[0]>200 and [x for x in imgs[1] if 'files.json' not in x]==[],imgs
    pg.evaluate("location.hash='scene'"); pg.wait_for_timeout(1500); shot(pg,'app-scene',False); pg.evaluate("location.hash='home'")
    # عودة السيرفر، ثم تحديث من 2.4.1 إلى 2.5 بعد النشر، وبياناته باقية
    s=start(); api('/admin/api/build',{'code':29,'name':'2.4.1','notes':'a'}); api('/admin/api/publish',{'code':29}); api('/admin/api/build',{'code':VC,'name':VN,'notes':'جديد'})
    pg.evaluate("localStorage.setItem('saved','[{\"id\":7,\"t\":\"ppow\",\"n\":\"س\"}]')"); assert api('/config')['web']['c']==29; api('/admin/api/publish',{'code':VC}); pg.evaluate("localStorage.setItem('w_at','0')"); pg.click('#sync'); pg.wait_for_selector('#ug',timeout=15000)
    b0=pg.evaluate('WEB.b'); n=[]; pg.on('request',lambda r:'/a/%d-'%VC in r.url and r.resource_type=='fetch' and n.append(r.url)); pg.click('#ug'); pg.wait_for_function("window.WEB&&WEB.c===%d"%VC,timeout=60000); pg.wait_for_timeout(800); df=pg.evaluate("""async b0=>{const g=async b=>(await fetch('/a/'+b+'/files.json')).json(),o=new Set(Object.values(await g(b0))),f=Object.values(await g(WEB.b));return [new Set(f.filter(h=>!o.has(h))).size,f.length]}""",b0); assert 0<len(n)<=df[0]+3 and len(n)<df[1]*.6,(len(n),df); assert '"id":7' in pg.evaluate("localStorage.saved"); assert not pg.is_visible('#updot'); shot(pg,'app-updated',False); print('ملفات نزلت في التحديث:',len(n))
    # الموافقة بعد التحديث: لا يصل عطل ولا رقم جهاز قبلها، ويصلان بعدها
    assert 'قبل أن تبدأ' in pg.inner_text('#dlg') and not pg.is_visible('#tabs'); hd=[]; pg.on('request',lambda r:'/config' in r.url and hd.append(('x-dev' in r.headers,r.url))); pg.evaluate("Native.jsError('TypeError: before')"); pg.evaluate("Native.refresh(true)"); pg.wait_for_timeout(900); assert not api('/admin/api/state')['crashes'] and hd and not hd[-1][0] and '&sp=' not in hd[-1][1],hd; shot(pg,'app-agree',False)
    pg.click('#dlg .go'); pg.wait_for_timeout(1200); assert hd[-1][0] and api('/admin/api/state')['crashes'],hd
    # الترتيب والنسخ الاحتياطي من المتصفح
    pg.evaluate("document.querySelectorAll('#dlg,#tour').forEach(x=>x.remove())"); pg.evaluate("location.hash='qz-rank'"); pg.wait_for_timeout(900); shot(pg,'app-rank',False)
    pg.evaluate("Native.backup('{\"saved\":[1]}')"); pg.wait_for_selector('#dlg .sum'); assert len(pg.inner_text('#dlg .sum'))==12
    pg.evaluate("Native.jsError('TypeError: x')"); pg.evaluate("Native.refresh(true)"); pg.wait_for_timeout(700); assert api('/admin/api/state')['crashes'][0]['model']=='Apple iPhone'
    r=U.urlopen(U.Request(B+'/ad.mp4',headers={'range':'bytes=0-9'})); assert r.status==206 and len(r.read())==10 and re.match(r'bytes 0-9/\d+',r.headers['content-range'])
    # الاختصاصات في نسخة الآيفون: يفتحها الأدمن، ثم التبديل والسيرفر متوقف
    assert not pg.is_visible('#eng'); api('/admin/api/config',{'minVersion':0,'switches':{'eng_cv':True}}); pg.evaluate("localStorage.setItem('w_at','0');Native.refresh(true)"); pg.wait_for_timeout(900); s.kill(); s.wait(); pg.goto(B+'/app/'); pg.wait_for_timeout(1200); pg.evaluate("document.querySelectorAll('#dlg,#tour').forEach(x=>x.remove())"); pg.click('#eng'); pg.wait_for_timeout(500); assert pg.locator('.egc').count()==2 and pg.evaluate("[...document.querySelectorAll('.egc img')].every(i=>i.naturalWidth>0)"); shot(pg,'app-eng',False); pg.click('[data-eg=cv]'); pg.wait_for_timeout(1500); assert pg.evaluate('Eng.id')=='cv' and pg.evaluate('App.cats.length')>=3
    for h in ('t-conc','l-1a','dict','qz-day','scene'): pg.evaluate('h=>{location.hash=h}',h); pg.wait_for_timeout(400); assert len(pg.inner_text('body'))>80,h
    c.close(); b.close()
finally: s.kill()
print('أخطاء:',errs)
