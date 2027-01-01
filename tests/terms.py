# قبول الشروط لمستخدم جديد ولمن حدّث، والتنبيه تحت النتيجة وفي التقرير: python3 tests/terms.py <مجلد الصور>
import os,sys,re
from playwright.sync_api import sync_playwright
out=sys.argv[1]; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root); src=open('tests/ui.py').read(); ns={'subprocess':__import__('subprocess')}; exec(src[src.index('STATE='):src.index('with sync_playwright')],ns); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); U='file://'+root+'/app/src/main/assets/www/index.html'
    def new(seed,w=360,dark=0):
        c=b.new_context(viewport={'width':w,'height':740},is_mobile=True,has_touch=True,color_scheme='dark' if dark else 'light'); c.add_init_script("if(!sessionStorage.s){sessionStorage.s=1;"+seed+"}"); c.add_init_script(ns['MOCK'].replace('vc:1,vn:"1.0"','vc:48,vn:"3.9.8"')); g=c.new_page(); g.on('pageerror',lambda x:errs.append(str(x))); g.goto(U); g.wait_for_timeout(1000); return g
    # الموافقة إجبارية: لا شيء يظهر ولا يُرسل قبلها، والرفض يعرض الخروج
    AG="window.ag=[];window.ex=0;addEventListener('DOMContentLoaded',()=>{if(window.Native){const o=Native;window.Native=new Proxy(o,{get:(t,k)=>k=='agree'?y=>ag.push(y):k=='exit'?()=>ex++:t[k]})}});"
    def new2(seed,**k):
        c=b.new_context(viewport={'width':k.get('w',360),'height':640},is_mobile=True,has_touch=True,color_scheme=k.get('th','light')); c.add_init_script("if(!sessionStorage.s){sessionStorage.s=1;"+seed+"}"); c.add_init_script(ns['MOCK'].replace('vc:1,vn:"1.0"','vc:51,vn:"4.0.1"')+';'+AG.replace("addEventListener('DOMContentLoaded',()=>{","").replace("})}});","})};")); g=c.new_page(); g.on('pageerror',lambda x:errs.append(str(x))); g.goto(U); g.wait_for_timeout(1000); return g
    for th in ('light','dark'):
        g=new2('localStorage.clear();',th=th); t=g.inner_text('#dlg'); assert 'قبل أن تبدأ' in t and 'لا أوافق' in t and 'سياسة الخصوصية' in t; assert g.evaluate('ag')==[False],g.evaluate('ag'); assert not g.is_visible('#tabs') and not g.is_visible('#front') and not g.is_visible('#view'); g.screenshot(path=f'{out}/tm-ask-{th}.png')
        for q in '.go','.b': x=g.locator('#dlg .row '+q).bounding_box(); assert x['y']+x['height']<640 and x['height']>=44,(q,x)
        g.evaluate("App.dialog('x','y',[['z']])"); assert 'قبل أن تبدأ' in g.inner_text('#dlg'); g.evaluate("location.hash='t-gear'"); g.wait_for_timeout(300); assert not g.is_visible('#view'); g.evaluate("location.hash='home'")
        g.click('#trp summary'); g.wait_for_timeout(200); assert 'Cloudflare' in g.inner_text('#trp') and 'واسمك ورقم واتساب' in g.inner_text('#dlg'); g.screenshot(path=f'{out}/tm-priv.png'); g.click('#dlg .row .b'); g.wait_for_timeout(200); assert 'لا يمكن فتح التطبيق' in g.inner_text('#dlg') and not g.is_visible('#front'); g.screenshot(path=f'{out}/tm-no-{th}.png')
        g.click('#dlg .row .b'); assert g.evaluate('ex')==1 and g.locator('#dlg').count(); assert g.evaluate('App.back()') and 'قبل أن تبدأ' in g.inner_text('#dlg'); assert g.evaluate('App.back()') and 'لا يمكن' in g.inner_text('#dlg'); assert g.evaluate('localStorage.trm') is None
        g.reload(); g.wait_for_timeout(900); assert 'قبل أن تبدأ' in g.inner_text('#dlg'); g.click('#dlg .go'); g.wait_for_timeout(600); assert g.evaluate('ag')==[False,True] and g.is_visible('#front') and g.locator('.wic').count() and not g.locator('#pn').count(),g.evaluate('ag'); assert g.evaluate("localStorage.trm")=='2'; [(g.evaluate("localStorage.setItem('trm','2')"),g.wait_for_timeout(1800),g.reload(),g.wait_for_timeout(900)) for _ in range(5) if _==0 or 'قبل أن تبدأ' in g.inner_text('body')]; assert 'قبل أن تبدأ' not in g.inner_text('body') and g.evaluate('ag')==[True]; g.context.close()
    TR="localStorage.setItem('tour','{\"home\":{\"done\":1},\"tool\":{\"done\":1}}');"
    g=new("localStorage.setItem('wel','1');localStorage.setItem('seenV','20');"+TR,390,1); assert 'قبل أن تبدأ' in g.inner_text('#dlg'); g.click('#dlg .go'); g.wait_for_timeout(500); assert 'الجديد' in g.inner_text('#dlg'),'ما الجديد بعد الشروط'; g.evaluate('App.back()')
    for t,w in (('sling','الرفع'),('ppow','')):
        g.evaluate(f"location.hash='t-{t}'"); g.wait_for_timeout(500); x=g.inner_text('.tmx'); assert 'تقريبية' in x and (not w or ('قد يقتل' in x and 'لم يراجع' in x)) and ('لم يراجع' in x)==bool(w),x; g.locator('.tmx').scroll_into_view_if_needed(); g.screenshot(path=f'{out}/tm-{t}.png')
        g.evaluate("location.hash='report'"); g.wait_for_timeout(400); assert 'وليست وثيقة للتنفيذ' in g.inner_text('.sheet')
    g.screenshot(path=f'{out}/tm-rep.png',full_page=True); g.evaluate("location.hash='terms'"); g.wait_for_timeout(300); assert 'وافقت عليها' in g.inner_text('#view'); g.screenshot(path=f'{out}/tm-page.png'); g.evaluate("location.hash='more'"); g.wait_for_timeout(300); g.click('#tm'); g.wait_for_timeout(200); assert g.evaluate('location.hash')=='#terms'; g.evaluate('App.back()'); g.wait_for_timeout(200); assert g.evaluate('location.hash')=='#more'; b.close()
print('أخطاء:',errs); sys.exit(bool(errs))
