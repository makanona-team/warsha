# الوضع الخفيف وقياس التعلم: python3 tests/lite.py
import os,sys,subprocess
from playwright.sync_api import sync_playwright
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root); src=open('tests/ui.py').read(); ns={'subprocess':subprocess}; exec(src[src.index('STATE='):src.index('with sync_playwright')],ns)
SEED="if(!localStorage.wel){localStorage.setItem('wel','1');localStorage.setItem('trm','1');localStorage.setItem('prof','{\"name\":\"فراس\",\"co\":\"x\"}');localStorage.setItem('tour','{\"home\":{\"done\":1},\"tool\":{\"done\":1}}')}"
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    def page(cores,ram):
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,is_mobile=True,has_touch=True); c.add_init_script(SEED); c.add_init_script(ns['MOCK']); c.add_init_script(f"Object.defineProperty(navigator,'hardwareConcurrency',{{get:()=>{cores}}});Object.defineProperty(navigator,'deviceMemory',{{get:()=>8}});window.K={{}};{{const N=window.Native,i=JSON.parse(N.info());window.Native=new Proxy(N,{{get:(t,k)=>k==='info'?()=>JSON.stringify({{...i,ram:{ram}}}):k==='stat'?x=>{{K[x]=(K[x]||0)+1}}:k==='statn'?(x,n)=>{{K[x]=(K[x]||0)+n}}:t[k]}})}}")
        g=c.new_page(); g.on('pageerror',lambda x:errs.append(str(x))); g.goto('file://'+root+'/app/src/main/assets/www/index.html'); g.wait_for_timeout(1000); return g
    go=lambda g,h,t=900:(g.evaluate('h=>{location.hash=h}',h),g.wait_for_timeout(t)); W=lambda g:g.evaluate("(()=>{const c=document.querySelector('.v3c');return [c.width/c.clientWidth,Lite.on(),Mat.hi()]})()")
    g=page(8,7800); assert not g.evaluate('Lite.on()'); go(g,'fk-pump',700); r=W(g); assert r[0]>1.3 and not r[1] and r[2],r; go(g,'more'); assert 'كامل التفاصيل' in g.inner_text('#view'); g.click('[data-lt=on]'); g.wait_for_timeout(200); assert 'يعمل الآن الوضع الخفيف' in g.inner_text('#view') and g.evaluate("document.documentElement.classList.contains('lite')"); go(g,'fk-pump'); r=W(g); assert r[0]<1.05 and r[1] and not r[2],r; go(g,'sm-pump',2500); n=g.evaluate("document.querySelectorAll('#smo div').length"); assert n==4; go(g,'scene',1500); go(g,'more'); g.click('[data-lt=off]'); go(g,'fk-ro'); assert not W(g)[1]; go(g,'home')
    def again(k,v): # كروميوم بلا واجهة يمحو تخزين file:// أحياناً عند إعادة الفتح، فنعيد المحاولة
        for _ in range(5):
            g.evaluate('([k,v])=>localStorage.setItem(k,v)',[k,v]); g.wait_for_timeout(600); g.reload(); g.wait_for_timeout(900)
            if g.evaluate('k=>localStorage[k]',k)==v: return
    again('lt','"off"'); z=g.evaluate("[Lite.on(),Lite.pref(),localStorage.lt||'',localStorage.ltslow||'',Object.keys(localStorage).length]"); assert z[:2]==[False,'off'],z; assert g.evaluate("(()=>{Lite.set('auto');const a=Lite.on(),b=Lite.slow();return [a,b,Lite.on()].join()})()")=='false,true,true'; again('ltslow','true'); assert g.evaluate('Lite.on()'),'البطء الثابت يبقى محفوظاً'
    g=page(8,2900); assert g.evaluate('Lite.on()'),'ذاكرة قليلة'; g=page(4,0); assert g.evaluate('Lite.on()'),'أنوية قليلة'
    # القياس: ثلاث محاولات، ثم آلة جديدة، ثم مهمة صيانة ومحاكاة
    go(g,'fk-pump'); K=g.evaluate("Strip.list()[0].parts.map(p=>p.k)"); Q=g.evaluate("Strip.list()[0].seq")
    for t in range(3):
        g.click('.fkm [data-fm=test]'); [g.evaluate("Strip._.tap('imp')") for _ in range(4-2*t)]
        for k in K+Q: g.evaluate(f"Strip._.act('{k}');Strip._.fast()")
        assert g.evaluate('!!Strip._.s.test.end'),t
    k=g.evaluate('K'); assert k['k.r0']==1 and k['k.ast']==3 and k['k.adn']==3 and k['k.fn']==1 and k['k.fe']==9 and k['k.pn']==1 and k['k.p1']==9 and 'k.p3' not in k,k
    go(g,'fk-gv'); g.click('.fkm [data-fm=job]'); g.click('[data-fj="0"]'); assert g.evaluate('K')['k.jst']==1; go(g,'sm-gears',5500); g.evaluate("document.querySelector('[data-st2=\"2\"]').click()"); g.evaluate("SimLab._.set({b:61})"); k=g.evaluate('K'); assert k['k.tst']==1 and k['k.tdn']==1 and k['k.r0']==3 and k.get('k.dvn')==1 and k.get('k.ltn')==1 and sum(k.get('k.fp'+x,0) for x in 'abc')==1,k
    g.evaluate("App.onNative('config',JSON.stringify({switches:{lite:false}}))"); go(g,'more'); assert g.locator('[data-lt]').count()==0; b.close()
print('أخطاء:',errs); sys.exit(bool(errs))
