# «مخطط لها مستقبلاً»: python3 tests/soon.py <مجلد الصور>. البطاقة والطلب مرة واحدة، والقائمة من السيرفر، والبحث، والإخفاء، ولوحة التحكم
import os,sys,json
from playwright.sync_api import sync_playwright
out=sys.argv[1]; U='file://'+os.path.abspath('app/src/main/assets/www/index.html'); errs=[]
def seed(cfg,**k): return "window.st=[];window.calls=[];window.S0={};window.Native=new Proxy({info:()=>JSON.stringify({vc:52,vn:'4.1'}),config:()=>JSON.stringify("+json.dumps(cfg)+"),stat:x=>st.push(x),batteryOk:()=>true,notifOk:()=>true,isAdmin:()=>false,autoState:()=>'{}'},{get:(t,k)=>t[k]||((...a)=>{calls.push([k,...a])})});const o="+json.dumps({'trm':2,'wel':1,'eng1':1,'tour':{'home':{'done':1},'tool':{'done':1}},**k})+";for(const k in o)if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(o[k]));"
ON={'eng_og':True,'eng_el':True,'eng_cv':True,'eng_cr':True}
with sync_playwright() as p:
    b=p.chromium.launch()
    def page(cfg,w=360,dark=0,**k):
        c=b.new_context(viewport={'width':w,'height':760},is_mobile=True,has_touch=True,color_scheme='dark' if dark else 'light'); c.add_init_script(seed(cfg,**k)); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e))); g.goto(U); g.wait_for_timeout(1000); return g
    for e in ('me','cv','el','og','cr'):
        g=page({'switches':ON},dark=e=='el',eng=e); assert g.evaluate('Eng.id')==e; t=g.inner_text('.snc'); assert 'مخطط لها مستقبلاً' in t; assert 'إعداد وتجميع' in g.inner_text('#ls') and 'تجهيز:' not in g.inner_text('body')
        g.locator('.snc').scroll_into_view_if_needed(); g.screenshot(path=f'{out}/sn-home-{e}.png'); g.click('.snc'); g.wait_for_timeout(250); assert g.evaluate('location.hash')=='#soon' and g.locator('[data-sn]').count()==g.evaluate("Soon.L.filter(x=>x.e==Eng.id||x.e=='*').length") and g.evaluate('document.documentElement.scrollWidth')<=360; g.screenshot(path=f'{out}/sn-{e}.png',full_page=True)
        q=g.locator('[data-sn]').first; k=q.get_attribute('data-sn'); q.click(); g.wait_for_timeout(150); assert 'مخطط لها مستقبلاً' in g.inner_text('#dlg') and 'أريدها' in g.inner_text('#dlg'); g.screenshot(path=f'{out}/sn-dlg-{e}.png'); g.click('#dlg .go'); g.wait_for_timeout(150); assert g.evaluate('st').count('v.sn_'+k)==1 and 'طلبتها' in q.inner_text(); q.click(); g.wait_for_timeout(100); assert 'أريدها' not in g.inner_text('#dlg') and 'سجّلنا' in g.inner_text('#dlg'); g.evaluate('App.back()'); g.evaluate('App.back()'); g.wait_for_timeout(200); assert g.evaluate('location.hash') in ('#home',''); g.context.close()
    g=page({'switches':ON},eng='el'); g.fill('#q','plc'); g.wait_for_timeout(200); assert 'مخطط لها' in g.inner_text('#ls'); g.evaluate("location.hash='more'"); g.wait_for_timeout(200); assert 'شارك في مراجعة أجزاء منه' in g.inner_text('#view'); g.context.close()
    g=page({'switches':{'soon':False}}); assert g.locator('.snc').count()==0; g.evaluate("location.hash='soon'"); g.wait_for_timeout(300); assert g.evaluate('location.hash')=='#home'; g.context.close()
    g=page({'switches':{},'soon':[{'k':'zz','e':'me','i':'💡','n':'فكرة <b>من اللوحة</b>','d':'شرح <i>'}]}); g.click('.snc'); g.wait_for_timeout(200); assert g.locator('[data-sn]').count()==1 and '<b>' in g.inner_text('[data-sn]'); g.context.close()
    g=page({'switches':{},'soon':[]}); assert g.locator('.snc').count()==0; g.context.close()
    g=page({'switches':{}},tele=False); g.click('.snc'); g.wait_for_timeout(200); g.click('[data-sn] >> nth=0'); assert 'أريدها' not in g.inner_text('#dlg'); g.context.close(); b.close()
print('أخطاء:',errs); sys.exit(bool(errs))
