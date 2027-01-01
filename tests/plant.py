# مشهد محطة العزل: python3 tests/plant.py <مجلد الصور> [img]. الوقفات والمسارات والتبديل بين المشهدين والوضع الخفيف، ومشهد الكهرباء بعد تعديل المحرك
import sys,json,os
from playwright.sync_api import sync_playwright
out=sys.argv[1]; W='file://'+os.path.abspath('app/src/main/assets/www/index.html'); errs=[]
def seed(**k): return "window.Native=new Proxy({info:()=>JSON.stringify({vc:50,vn:'4.0'}),config:()=>JSON.stringify({switches:{eng_og:true,eng_el:true}}),batteryOk:()=>true,notifOk:()=>true,isAdmin:()=>false,autoState:()=>'{}'},{get:(t,k)=>t[k]||(()=>{})});const o="+json.dumps({'trm':2,'wel':1,'eng1':1,'eng':'og','tour':{'home':{'done':1},'tool':{'done':1}},**k})+";for(const k in o)if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(o[k]));"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
    def page(w=390,**k):
        c=b.new_context(viewport={'width':w,'height':780},device_scale_factor=1.5); c.add_init_script(seed(**k)); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:m.type=='error' and errs.append(m.text)); g.goto(W+'#scene'); g.wait_for_timeout(2200); return g
    g=page(360,theme='dark'); assert g.evaluate('Eng.id')=='og' and g.locator('#nav button').count()==10 and g.locator('#flow button').count()==3
    assert g.evaluate('document.documentElement.scrollWidth')<=360
    for f in 'ogw': g.click(f'[data-fl={f}]'); assert g.get_attribute(f'[data-fl={f}]','aria-pressed')=='true' and g.locator('#flow [aria-pressed=true]').count()==1
    g.click('[data-fl=w]'); assert g.locator('#flow [aria-pressed=true]').count()==0
    for i in range(10): g.evaluate(f'__dbg.set({i},2)'); g.wait_for_timeout(700); assert g.locator('#deck .on').count()==1; 
    for a in g.evaluate("[...document.querySelectorAll('#deck a')].map(x=>x.getAttribute('href'))"): g.evaluate('h=>{location.hash=h}',a); g.wait_for_timeout(350); assert g.evaluate('location.hash')==a and g.is_visible('#view'),a
    g.evaluate("location.hash='scene'"); g.wait_for_timeout(600); g.click('#scs'); g.wait_for_timeout(300); assert g.locator('[data-sc=og]').count()==2 and g.locator('[data-sc][aria-current=true]').count()==1; g.screenshot(path=f'{out}/scenes.png'); g.click('[data-sv="ogsc:well"]'); g.wait_for_timeout(3500); assert g.locator('#nav button').count()==8 and g.locator('#flow button').count()==0,g.locator('#nav button').count()
    g.screenshot(path=f'{out}/well.png'); g.evaluate("scrollTo(0,0)"); g.wait_for_timeout(500); g.click('#scalt'); g.wait_for_timeout(3500); assert g.locator('#nav button').count()==10; g.context.close()
    g=page(theme='light',lite='on'); g.evaluate('__dbg.set(3,2)'); g.wait_for_timeout(900); g.mouse.click(190,290); g.wait_for_timeout(600); g.screenshot(path=f'{out}/lite.png'); g.context.close()
    g=page(theme='light',eng='el'); assert g.evaluate('Eng.id')=='el'; g.evaluate('__dbg.set(2,2)'); g.wait_for_timeout(900); g.screenshot(path=f'{out}/el.png'); g.context.close()
    if len(sys.argv)>2: g=page(theme='light'); g.set_viewport_size({'width':600,'height':900}); g.add_style_tag(content='header,#deck,#tabs,#labels{visibility:hidden}'); g.wait_for_timeout(900); g.evaluate('__dbg.set(0,1)'); g.wait_for_timeout(900); g.screenshot(path=f'{out}/cover.png')
    b.close()
print('أخطاء:',errs)
