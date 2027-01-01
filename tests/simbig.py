# الشاشة المكبّرة للمحاكاة في كل الأقسام: python3 tests/simbig.py <مجلد الصور> [عرض] [ارتفاع] [dark]
import os,sys,subprocess
from playwright.sync_api import sync_playwright
out=sys.argv[1]; WW=int(sys.argv[2]) if len(sys.argv)>2 else 360; HH=int(sys.argv[3]) if len(sys.argv)>3 else 700; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root); src=open('tests/ui.py').read(); ns={'subprocess':subprocess}; exec(src[src.index('STATE='):src.index('with sync_playwright')],ns)
errs=[]; n=0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':WW,'height':HH},is_mobile=True,has_touch=True,color_scheme='dark' if 'dark' in sys.argv else 'light'); c.add_init_script("if(!localStorage.wel){localStorage.setItem('wel','1');localStorage.setItem('trm','1');localStorage.setItem('prof','{\"name\":\"x\"}');localStorage.setItem('tour','{\"home\":{\"done\":1},\"tool\":{\"done\":1}}')}"); c.add_init_script(ns['MOCK']); c.add_init_script('window.ADM=1'); g=c.new_page(); g.on('pageerror',lambda x:errs.append(str(x))); g.goto('file://'+root+'/app/src/main/assets/www/index.html'); g.wait_for_timeout(1200)
    R=lambda s:g.locator(s).bounding_box()
    for e in ('me','cv','el','og'):
        if g.evaluate('Eng.id')!=e: g.evaluate(f"Eng.go('{e}','sm')"); g.wait_for_timeout(1800)
        for d in g.evaluate('SimLab.list().map(m=>m.id)'):
            g.evaluate(f"location.hash='sm-{d}'"); g.wait_for_timeout(1000)
            # الصفحة العادية: الآلة تبقى ظاهرة عند الأشرطة
            g.evaluate("document.getElementById('sms').scrollIntoView({block:'end'})"); g.wait_for_timeout(150); assert R('#sm3')['y']>=-1,(d,'الآلة اختفت')
            g.click('.smb.op'); g.wait_for_timeout(400); m,s,q,o,k=[R(x) for x in ('#sm3','#sms','#smq','#smo','.smch')]; assert m['height']>=195 and s['y']>=m['y'] and s['y']+s['height']<=m['y']+m['height']+1 and m['y']+m['height']<=q['y']+7 and q['y']<o['y']<k['y'] and k['y']+k['height']<=HH+1,(d,m,s,q,o,k)
            assert g.evaluate("(()=>{const r=document.querySelector('.smch').getBoundingClientRect();return !!document.elementFromPoint(r.x+r.width/2,r.bottom-6).closest('.smch')})()"),(d,'الشريط السفلي يغطي')
            g.screenshot(path=f'{out}/{e}-{d}.png')
            i=g.locator('#sms input').first; x=i.bounding_box(); g.mouse.move(x['x']+x['width']*.5,x['y']+x['height']/2); g.mouse.down(); g.mouse.move(x['x']+x['width']*.8,x['y']+x['height']/2,steps=5); g.wait_for_timeout(250)
            assert g.evaluate("[...document.querySelectorAll('.sm1')].filter(e=>+getComputedStyle(e).opacity>.5).length")==1,(d,'عند السحب')
            if d in('pump','rodsim'): g.screenshot(path=f'{out}/drag-{d}.png')
            g.mouse.up(); g.wait_for_timeout(250); assert g.evaluate("[...document.querySelectorAll('.sm1')].every(e=>+getComputedStyle(e).opacity>.5)"),(d,'بعد السحب')
            g.click('.smb.hd'); assert not g.locator('#sms').is_visible(); g.click('.smb.hd'); assert g.locator('#sms').is_visible(); g.click('.smp'); g.click('.smp'); assert g.evaluate('App.back()') and g.evaluate('location.hash')==f'#sm-{d}' and g.locator('.smx.full').count()==0; g.click('.smb.op'); g.click('.smb.cl'); assert g.locator('.smx>#sms').count()==1 and g.evaluate('document.documentElement.scrollWidth')<=WW; n+=1
    g.evaluate("App.onNative('config',JSON.stringify({switches:{simbig:false}}))"); b.close()
print(n,'محاكاة. أخطاء:',errs); sys.exit(bool(errs))
