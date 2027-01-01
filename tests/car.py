# قسم السيارات بلمس حقيقي: كل صفحة تفتح بلا خطأ، والقسم مقفل على الناس: python3 tests/car.py <مجلد الصور>
import os,sys,subprocess
from playwright.sync_api import sync_playwright
out=sys.argv[1]; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root); src=open('tests/ui.py').read(); ns={'subprocess':subprocess}; exec(src[src.index('STATE='):src.index('with sync_playwright')],ns)
SEED="if(!localStorage.wel){localStorage.setItem('wel','1');localStorage.setItem('trm','2');localStorage.setItem('prof','{\"name\":\"فراس\",\"co\":\"x\"}');localStorage.setItem('tour','{\"home\":{\"done\":1},\"tool\":{\"done\":1}}')}"
errs=[]
def boot(b,adm,w=390):
    c=b.new_context(viewport={'width':w,'height':844},is_mobile=True,has_touch=True); c.add_init_script(SEED); c.add_init_script(ns['MOCK']); c.add_init_script(f'window.ADM={adm}'); g=c.new_page(); g.on('pageerror',lambda x:errs.append(str(x)[:300])); g.on('requestfailed',lambda r:errs.append(r.url[-80:]) if 'img/' not in r.url else None); g.goto('file://'+root+'/app/src/main/assets/www/index.html'); g.wait_for_timeout(900); return g
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=boot(b,0); g.evaluate("Eng.go('cr','home')"); g.wait_for_timeout(1800); assert g.evaluate('Eng.id')=='me','مفتوح للناس!'; g.evaluate("location.hash='eng'"); g.wait_for_timeout(300); assert g.locator('[data-eg=cr]').count()==0; g.context.close()
    for w in (390,360):
        g=boot(b,1,w); g.evaluate("location.hash='eng'"); g.wait_for_timeout(400); assert g.locator('[data-eg=cr]').count()==1 and 'تراه أنت وحدك' in g.inner_text('[data-eg=cr]'); g.locator('[data-eg=cr]').scroll_into_view_if_needed(); g.screenshot(path=f'{out}/eng-{w}.png'); g.click('[data-eg=cr]'); g.wait_for_timeout(2000); assert g.evaluate('Eng.id')=='cr'; g.screenshot(path=f'{out}/home-{w}.png',full_page=True)
        H=g.evaluate("[...Road.all.map(l=>'l-'+l.id),...Diag.list.map(d=>'fx-'+d.id),...Calc.cats.map(c=>'c-'+c.id),...Calc.cats.flatMap(c=>c.t).map(t=>'t-'+t),...Dict.list.filter((_,i)=>i%5==0).map(d=>'d-'+d.id),'dict','road','quiz','qz-all','fix','forms','go','more','saved',...Link.paths().map(p=>'go-'+p.id)]")
        for h in H:
            g.evaluate('h=>{location.hash=h}',h); g.wait_for_timeout(170); assert g.evaluate('location.hash')=='#'+h,(h,g.evaluate('location.hash')); assert g.evaluate('document.documentElement.scrollWidth')<=w,(h,g.evaluate('document.documentElement.scrollWidth')); t=g.inner_text('#view'); assert 'undefined' not in t and 'NaN' not in t and len(t)>40,h; g.evaluate("document.querySelector('#dlg')&&App.back()")
        for h,k in (('l-3a','k3'),('l-4c','k6'),('l-4d','k5'),('fx-nost','k7'),('fx-brks','k5')): g.evaluate('h=>{location.hash=h}',h); g.wait_for_timeout(300); assert g.locator(f'#view img[src$="{k}.webp"]').count()==1,(h,k)
        g.evaluate("location.hash='road'"); g.wait_for_timeout(300); assert g.locator('#view img[src*="img/k"]').count()>=3
        g.evaluate("location.hash='scene'"); g.wait_for_timeout(250); assert g.evaluate('location.hash') in('#home','')
        for h in ('t-lamp','t-obd','t-chrg','t-tyre','t-serv','l-3b','fx-nost'): g.evaluate('h=>{location.hash=h}',h); g.wait_for_timeout(350); g.screenshot(path=f'{out}/{h}-{w}.png')
        g.evaluate("location.hash='t-obd'"); g.wait_for_timeout(250); g.fill('#f-n','0420'); g.wait_for_timeout(300); assert 'P0420' in g.inner_text('#res') and 'دبة البيئة' in g.inner_text('#res'),g.inner_text('#res')[:200]
        g.evaluate("location.hash='home'"); g.wait_for_timeout(300); g.fill('#q','بطارية'); g.wait_for_timeout(200); assert g.locator('#ls a[href="#t-chrg"]').count()==1; g.evaluate("location.hash='forms'"); g.wait_for_timeout(250); assert g.locator('[data-new]').count()==2; g.click('[data-new=used]'); g.wait_for_timeout(300); assert g.evaluate("location.hash").startswith('#fm-'); g.evaluate("location.hash='home'"); g.wait_for_timeout(200)
        g.evaluate("location.hash='qz-all'"); g.wait_for_timeout(200)
        for _ in range(12): (g.click('#qn') if g.locator('#qn').count() else None); g.wait_for_timeout(60); g.locator('[data-o2]').first.click(); g.wait_for_timeout(60); assert g.locator('#qr').count()==1
        print(w,len(H),'صفحة ✓',flush=True); g.context.close()
    b.close()
print('أخطاء:',errs); sys.exit(bool(errs))
