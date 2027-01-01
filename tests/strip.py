# «فكّ وركّب» بلمس حقيقي على المجسم: python3 tests/strip.py <مجلد الصور>
import os,sys,subprocess,json
from playwright.sync_api import sync_playwright
out=sys.argv[1]; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root); src=open('tests/ui.py').read(); ns={'subprocess':subprocess}; exec(src[src.index('STATE='):src.index('with sync_playwright')],ns)
SEED="if(!localStorage.wel){localStorage.setItem('wel','1');localStorage.setItem('trm','1');localStorage.setItem('prof','{\"name\":\"فراس\",\"co\":\"x\"}');localStorage.setItem('tour','{\"home\":{\"done\":1},\"tool\":{\"done\":1}}')}"
errs=[]; URL='file://'+root+'/app/src/main/assets/www/index.html'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    def page(init='',w=390):
        c=b.new_context(viewport={'width':w,'height':800},is_mobile=True,has_touch=True); c.add_init_script(SEED); c.add_init_script(ns['MOCK']); init and c.add_init_script(init); g=c.new_page(); g.on('pageerror',lambda x:errs.append(str(x))); g.goto(URL); g.wait_for_timeout(1200); return g
    S=lambda g:g.evaluate('(()=>{const s=Strip._.s;return {mode:s.mode,out:s.out,hot:s.hot,msg:s.msg,test:s.test,busy:s.busy}})()')
    FIND="""k=>{const b=document.querySelector('.v3c').getBoundingClientRect(),al=Object.entries(Strip._.D().also||{}).filter(x=>x[1]===k).map(x=>x[0]),q=View3D._.spot(k)||(k==='unit'&&View3D._.spot('frame'))||al.map(a=>View3D._.spot(a)).find(Boolean);return q?[b.left+q[0],b.top+q[1],q[2]]:null}"""
    g=page(); g.click('.fkc'); g.wait_for_timeout(400); assert g.locator('#view .li').count()==11; g.click('a[href="#fk-pump"]'); g.wait_for_timeout(1500); assert S(g)['mode']=='know' and g.locator('.fkm button').count()==5
    at=g.evaluate(FIND,'imp'); g.touchscreen.tap(at[0],at[1]); g.wait_for_timeout(300); assert 'Impeller' in g.inner_text('#fkp'); at=g.evaluate(FIND,'casing'); g.touchscreen.tap(at[0],at[1]); g.wait_for_timeout(300); assert 'Volute' in g.inner_text('#fkp')
    # سحب لا يُحسب لمسة
    g.click('[data-fm=off] >> nth=0'); g.wait_for_timeout(1800); bx=g.locator('.v3c').bounding_box(); g.mouse.move(bx['x']+150,bx['y']+150); g.mouse.down(); g.mouse.move(bx['x']+230,bx['y']+170,steps=5); g.mouse.up(); assert not S(g)['msg'] and not S(g)['out']; g.click('[data-v3=home]')
    # الفك الموجّه بلمس المجسم وحده: الكاميرا يجب أن تُظهر كل قطعة مطلوبة
    miss=[]; N=22; g.wait_for_timeout(1200)
    def guided(ph):
        for i in range(N):
            g.evaluate('Strip._.fast()'); g.wait_for_timeout(120); k=S(g)['hot']; assert k,(ph,i); at=g.evaluate(FIND,k)
            if not at: miss.append((ph,k)); g.click('#fkp .go[data-fa]')
            else: g.touchscreen.tap(at[0],at[1])
            g.wait_for_timeout(140); s=S(g); assert (k in s['out'])==(ph=='off'),(ph,k,s)
            if N==22 and i in (4,9,14): g.evaluate('Strip._.fast()'); g.wait_for_timeout(250); g.screenshot(path=f'{out}/strip-{ph}-{i}.png')
    guided('off'); assert 'مفكوكة' in g.inner_text('#fkp'); g.click('#fkp .go'); g.wait_for_timeout(300); assert S(g)['mode']=='on'; guided('on'); assert 'جاهزة' in g.inner_text('#fkp') and not S(g)['out']; print('لا تظهر في الخطوة الموجّهة:',miss); assert not miss
    # تراجع، ثم خروج وعودة إلى المكان نفسه، ثم زر الرجوع
    g.click('.fkm [data-fm=off]'); g.evaluate("for(const k of ['lock','vd','vs']){Strip._.act(k);Strip._.fast()}"); g.click('[data-fu]'); assert S(g)['out']==['lock','vd']; g.evaluate("location.hash='home'"); g.wait_for_timeout(500); g.evaluate("location.hash='fk-pump'"); g.wait_for_timeout(1200); s=S(g); assert s['mode']=='off' and s['out']==['lock','vd'] and s['hot']=='vs',s; assert g.evaluate('App.back()') and g.evaluate('location.hash')=='#fk'
    # التحدي كاملاً بخطأ واحد، ثم التلميح بعد ثلاثة أخطاء متتالية
    g.evaluate("location.hash='fk-pump'"); g.wait_for_timeout(900); g.click('.fkm [data-fm=test]'); g.evaluate("Strip._.tap('guard')"); s=S(g); assert s['test']['err']==1 and 'الكهرباء' in s['msg'][1]; n=0
    def hit(k):
        g.evaluate('Strip._.fast()'); g.click(f'[data-fa={k}]'); g.wait_for_timeout(30)
    K=g.evaluate("Strip.list()[0].parts.map(p=>p.k)"); [hit(k) for k in K]; assert S(g)['test']['ph']=='on'; [hit(k) for k in g.evaluate('Strip._.D().seq||Strip._.D().parts.map(p=>p.k).reverse()')]; s=S(g); assert s['test']['end'] and s['test']['err']==1 and s['test']['end']['rec']; g.wait_for_timeout(300); g.screenshot(path=f'{out}/strip-end.png',full_page=True); assert g.evaluate("JSON.parse(localStorage.fk).pump.best.e")==1
    g.click('[data-fm=test] >> nth=1'); [g.evaluate("Strip._.tap('guard')") for _ in range(3)]; assert S(g)['hot']=='lock' and S(g)['test']['hint']==1
    g.evaluate("location.hash='home'"); g.wait_for_timeout(400); assert 'آل' in g.inner_text('.fkc'); g.fill('#q','impeller'); g.wait_for_timeout(300); assert g.locator('a[href="#fk-pump"]').count()==1; u=json.loads(g.evaluate('localStorage.use')); assert u['fk_pump'] and u['fk_off'] and u['fk_on'] and u['fk_test']==1
    # بقية الآلات: فك وتركيب بلمس المجسم وحده، ثم كل مهمات الصيانة
    for d in ['ro','fl','gv','bt','br','gb','cm','hy','sp','sb']:
        g.evaluate(f"location.hash='fk-{d}'"); g.wait_for_timeout(1300); N=g.evaluate("Strip._.D().parts.length"); miss=[]; assert g.evaluate("Strip._.D().id")==d; g.click('.fkm [data-fm=off]'); g.wait_for_timeout(300); guided('off'); g.click('#fkp .go'); g.wait_for_timeout(300); guided('on'); print(d,N,'لا تظهر:',miss); assert not S(g)['out'] and not miss
        J=g.evaluate("(Strip._.D().jobs||[]).length"); assert g.locator('.fkm [data-fm=job]').count()==(1 if J else 0)
        for j in range(J):
            g.click('.fkm [data-fm=job]'); g.click(f'[data-fj="{j}"]'); c=0
            while g.evaluate("Strip._.phase()") in('off','on','mid') and c<80:
                g.evaluate('Strip._.fast()'); g.click('[data-fb]' if g.evaluate("Strip._.phase()")=='mid' else '#fkp .go[data-fa]'); g.wait_for_timeout(20); c+=1
            assert g.evaluate("Strip._.phase()")=='end' and not S(g)['out'],(d,j,S(g))
        if J: g.click('.fkm [data-fm=job]'); g.click('[data-fj="0"]'); g.evaluate("Strip._.act(Strip._.D().parts.slice(-1)[0].k)"); assert 'لا تحتاجها' in S(g)['msg'][1]
    # شاشة ضيقة: لا تمرير أفقي. وبلا WebGL: يكمل بالأسماء
    g.context.close(); g=page(w=320); g.evaluate("location.hash='sm-cyl'"); g.wait_for_timeout(900); assert g.evaluate('document.documentElement.scrollWidth')<=320; g.screenshot(path=f'{out}/sim-320.png'); g.evaluate("location.hash='fk-pump'"); g.wait_for_timeout(1000); assert g.evaluate('document.documentElement.scrollWidth')<=320; g.screenshot(path=f'{out}/strip-320.png'); g.context.close()
    g=page("const _g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){return /webgl/.test(t)?null:_g.call(this,t,o)}"); g.evaluate("location.hash='fk-pump'"); g.wait_for_timeout(800); g.click('.fkm [data-fm=off]'); g.click('#fkp .go[data-fa]'); g.wait_for_timeout(1400); g.click('#fkp .go[data-fa]'); g.wait_for_timeout(100); assert S(g)['out']==['lock','vd']; g.evaluate("location.hash='sm-pump'"); g.wait_for_timeout(500); assert 'لا يعرض' in g.inner_text('#sm3'); g.evaluate('SimLab._.set({o:100})'); assert g.locator('#smc path.hq').count()==1; g.context.close()
    # الإيقاف من اللوحة، والأقسام الأخرى بلا بطاقة
    g=page(); assert g.locator('.fkc').count()==1; g.evaluate("App.onNative('config',JSON.stringify({switches:{diag:false,forms:false}}))"); g.evaluate("location.hash='more'"); g.wait_for_timeout(300); g.evaluate("location.hash='home'"); g.wait_for_timeout(300); assert g.locator('.fkc').count()==1; g.evaluate("App.onNative('config',JSON.stringify({switches:{strip:false}}))"); g.evaluate("location.hash='more'"); g.wait_for_timeout(300); g.evaluate("location.hash='home'"); g.wait_for_timeout(300); off=g.locator('.fkc').count(); g.evaluate("location.hash='fk-pump'"); g.wait_for_timeout(300); assert off==0 and g.evaluate('location.hash')=='#home'; g.context.close(); b.close()
print('أخطاء:',errs); sys.exit(bool(errs))
