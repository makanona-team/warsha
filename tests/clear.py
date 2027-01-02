# 4.2: الأدوات أولاً، والمثال، وحالة المراجعة، والاسم عند أول تقرير، ورمز المحضر: python3 tests/clear.py <مجلد الصور>
import os,sys,json
from playwright.sync_api import sync_playwright
out=sys.argv[1]; U='file://'+os.path.abspath('app/src/main/assets/www/index.html'); errs=[]
def seed(cfg,**k): return "window.calls=[];window.Native=new Proxy({info:()=>JSON.stringify({vc:53,vn:'4.2'}),config:()=>JSON.stringify("+json.dumps(cfg)+"),batteryOk:()=>true,notifOk:()=>true,isAdmin:()=>false,autoState:()=>'{}'},{get:(t,k)=>t[k]||((...a)=>{calls.push([k,...a])})});const o="+json.dumps({'trm':2,'wel':1,'eng1':1,'tour':{'home':{'done':1},'tool':{'done':1},'forms':{'done':1}},**k})+";for(const k in o)if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(o[k]));"
ON={'eng_og':True,'eng_el':True,'eng_cv':True,'eng_cr':True}
with sync_playwright() as p:
    b=p.chromium.launch()
    def page(cfg,w=360,dark=0,h='',**k):
        c=b.new_context(viewport={'width':w,'height':760},is_mobile=True,has_touch=True,color_scheme='dark' if dark else 'light'); c.add_init_script(seed(cfg,**k)); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e))); g.goto(U+h); g.wait_for_timeout(1000); return g
    vis=lambda g:g.evaluate("[...document.querySelectorAll('#cts a')].filter(x=>x.offsetParent).length")
    g=page({'switches':ON}); g.evaluate("window.K=0;App.dialog('🔑 تجربة','<div class=\"chips\"><button id=\"ch\">📋 خيار</button></div>',[['📤 أرسل',()=>{K++}],['إغلاق']])"); g.wait_for_timeout(300); assert g.locator('#dlg .msi').count()>=3
    for q in ('#ch .msi','#dlg .row .msi'): b2=g.locator(q).bounding_box(); g.touchscreen.tap(b2['x']+b2['width']/2,b2['y']+b2['height']/2); g.wait_for_timeout(200)
    assert g.evaluate('K')==1 and g.locator('#dlg').count()==0 # لمس الأيقونة داخل الزر
    for e in ('me','cv','el','og','cr'):
        g=page({'switches':ON},dark=e=='og',eng=e); n=g.locator('#cts a').count(); assert vis(g)==(4 if n>6 else n),(e,n); g.screenshot(path=f'{out}/cl-home-{e}.png')
        if n>6: assert f'({n})' in g.inner_text('#cxb'); g.click('#cxb'); assert vis(g)==n and 'إخفاء' in g.inner_text('#cxb'); g.evaluate("location.hash='more'"); g.wait_for_timeout(150); g.evaluate("location.hash='home'"); g.wait_for_timeout(250); assert vis(g)==n; g.click('#cxb'); assert vis(g)==4 and f'({n})' in g.inner_text('#cxb'); g.click('#cxb'); g.reload(); g.wait_for_timeout(900); assert vis(g)==4
        Y=[g.evaluate("s=>document.querySelector(s).getBoundingClientRect().top",q) for q in ('#q','#qh','.gok','#cts')]; assert Y==sorted(Y) and g.evaluate("document.querySelector('#cts').getBoundingClientRect().top")<620,Y; assert g.evaluate("[...document.querySelectorAll('.cats.site a')].every(a=>{const r=a.getBoundingClientRect();return r.height>=44&&a.scrollWidth<=a.clientWidth+1})")
        assert g.evaluate('document.documentElement.scrollWidth')<=360; g.context.close()
    # كل أداة: المثال ظاهر في البداية ويختفي بعد أول تعديل
    for e in ('me','cv','el','og','cr'):
        g=page({'switches':ON},eng=e); ids=g.evaluate("App.cats.flatMap(c=>c.t).filter((x,i,a)=>a.indexOf(x)===i)"); bad=[]
        for t in ids:
            g.evaluate("t=>{location.hash='t-'+t}",t); g.wait_for_timeout(60)
            if not g.locator('#exm').count(): continue
            r=g.evaluate("[!document.querySelector('#exm').hidden,!!document.querySelector('.exr'),!!document.querySelector('.tmx')]"); ok=r==[True,True,True]
            i=g.evaluate("(()=>{const q=[...document.querySelectorAll('#form input[data-p]')].find(x=>x.offsetParent&&!isNaN(parseFloat(x.value))&&parseFloat(x.value)>0);if(!q)return 0;q.value=String(parseFloat(q.value)*1.01);q.dispatchEvent(new Event('input',{bubbles:true}));return 1})()")
            if not ok or (i and not g.evaluate("document.querySelector('#exm').hidden&&!document.querySelector('.exr')")): bad.append((t,r))
        assert not bad,(e,bad); g.context.close()
    R={'sling':{'s':'مهندس رفع','n':'م. <b>تجربة</b>','d':'1/2027'}}
    g=page({'switches':{},'rvd':R},h='#t-sling'); t=g.inner_text('.tmx'); assert 'راجع هذه الأداة: م. <b>تجربة</b>، مهندس رفع، 1/2027' in t,t; g.screenshot(path=f'{out}/cl-rev.png',full_page=True)
    g.evaluate("location.hash='t-ptest'"); g.wait_for_timeout(300)
    g.evaluate("location.hash='t-tank'"); g.wait_for_timeout(300); g.evaluate("location.hash='t-flange'"); g.wait_for_timeout(300); assert 'لم يراجع هذه الأداة' in g.inner_text('.tmx'); g.screenshot(path=f'{out}/cl-norev.png',full_page=True)
    g.click('#rp'); g.wait_for_timeout(300); assert 'باسم من هذا التقرير' in g.inner_text('#dlg'); g.screenshot(path=f'{out}/cl-name.png'); g.click('#dlg .b >> text=لاحقاً'); g.wait_for_timeout(100); assert 'لم يراجع هذه الأداة' in g.inner_text('.sheet') and g.locator('.qr').count()==0
    if g.locator('[data-en="1"]').count(): g.click('[data-en="1"]'); g.wait_for_timeout(1200); assert 'not yet been reviewed' in g.inner_text('.sheet'); assert g.locator('#dlg').count()==0
    g.context.close(); g=page({'switches':{'revst':False}},h='#t-sling'); assert 'لم يراجع' not in g.inner_text('.tmx'); g.context.close()
    # المحضر والرمز
    F=json.loads('[]'); g=page({'switches':{}},h='#forms',prof={'name':'سامر'}); g.click('#view button, #view a.li >> nth=0') if 0 else None
    g.evaluate("localStorage.setItem('forms','[]')"); g.click('[data-new] >> nth=0'); g.wait_for_timeout(300); g.evaluate("location.hash=location.hash.replace('fm-','fr-')"); g.wait_for_timeout(600)
    assert g.locator('.sheet .qr').count()==1,g.inner_text('#view')[:300]; g.locator('.qrf').scroll_into_view_if_needed(); g.screenshot(path=f'{out}/cl-qr.png'); g.locator('.qr').screenshot(path=f'{out}/cl-qr1.png',scale='css')
    g.emulate_media(media='print'); g.locator('.qrf').screenshot(path=f'{out}/cl-qrp.png'); g.emulate_media(media='screen')
    g.click('#qrc'); assert g.locator('.qr').count()==0; g.click('#qrc'); assert g.locator('.qr').count()==1; g.context.close()
    try:
        import cv2; im=cv2.imread(f'{out}/cl-qr1.png'); im=cv2.resize(im,None,fx=6,fy=6,interpolation=cv2.INTER_NEAREST); d=cv2.QRCodeDetector().detectAndDecode(im)[0]; assert d=='https://warsha-team.pages.dev/p',d
    except ImportError: pass
    g=page({'switches':ON},wel=0,eng1=0); g.wait_for_timeout(600); assert g.evaluate('location.hash')=='#eng' and g.locator('#dlg').count()==0; g.context.close(); b.close()
print('أخطاء:',errs); sys.exit(bool(errs))
