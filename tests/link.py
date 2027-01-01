# الربط ولعبة العطل والمهمات والمس القطعة بلمس حقيقي: python3 tests/link.py <me|el|og|cv> <مجلد الصور>
import os,sys,subprocess,re
from playwright.sync_api import sync_playwright
E,out=sys.argv[1],sys.argv[2]; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root); src=open('tests/ui.py').read(); ns={'subprocess':subprocess}; exec(src[src.index('STATE='):src.index('with sync_playwright')],ns)
SEED="if(!localStorage.wel){localStorage.setItem('wel','1');localStorage.setItem('trm','2');localStorage.setItem('prof','{\"name\":\"فراس\",\"co\":\"x\"}');localStorage.setItem('tour','{\"home\":{\"done\":1},\"tool\":{\"done\":1}}')}"
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); c.add_init_script(SEED); c.add_init_script(ns['MOCK']); c.add_init_script('window.ADM=1'); g=c.new_page(); g.on('pageerror',lambda x:errs.append(str(x)[:300])); g.goto('file://'+root+'/app/src/main/assets/www/index.html'); g.wait_for_timeout(1000)
    if E!='me': g.evaluate("i=>Eng.go(i,'home')",E); g.wait_for_timeout(2000)
    assert g.evaluate('Eng.id')==E; go=lambda h,t=350:(g.evaluate('h=>{location.hash=h}',h),g.wait_for_timeout(t)); wide=lambda:g.evaluate('document.documentElement.scrollWidth')<=390
    go('home',600); assert g.locator('.gmk').count()==1 and g.locator('.gok').count()==1; g.locator('.cats.site').screenshot(path=f'{out}/lk-home-{E}.png')
    # مرتبط بهذا: يظهر مرة واحدة في كل صفحة، وكل رابط يفتح، ويبقى بعد الحساب والإجابة
    R=g.evaluate("[...new Set(LinkX.G[Eng.id].flat())].filter(r=>/^(l|t|sm|fx|wr)/.test(r))"); none=[]
    for r in R:
        go(r,260); n=g.locator('#view > .lkx').count()
        if n!=1: none.append((r,n,g.evaluate('location.hash')))
        assert wide(),r
    print('صفحات',len(R),'بلا ربط',none,flush=True); assert not none
    bad=g.evaluate("[...new Set(LinkX.G[Eng.id].flat())].filter(r=>!Link.info(r))"); assert not bad,bad
    t=[r for r in R if r[:2]=='t-'][0]; go(t,500); g.evaluate("document.querySelector('.lkx').scrollIntoView()"); g.screenshot(path=f'{out}/lk-tool-{E}.png'); i=g.locator('#view input[inputmode],#view select').first
    if i.count(): i.focus(); g.keyboard.press('ArrowDown'); g.wait_for_timeout(300); assert g.locator('#view > .lkx').count()==1
    g.click('.lkx summary') if not g.evaluate("document.querySelector('.lkx').open") else None; h=g.locator(".lkx a").first.get_attribute('href'); g.locator('.lkx a').first.click(); g.wait_for_timeout(500); assert g.evaluate('location.hash')==h
    # المهمات: كل الخطوات تفتح وزر الرجوع يعيد إلى المهمة
    go('go'); P=g.evaluate('Link.paths().map(p=>[p.id,p.s.length])'); assert g.locator('#view .li').count()==len(P)>=5; g.screenshot(path=f'{out}/go-{E}.png')
    for q,n in P:
        want=g.evaluate('q=>LinkX.P[Eng.id].find(p=>p[0]===q)[4].length',q); assert n==want,(q,n,want)
        for k in range(n):
            go('go-'+q,250); h=g.locator('#view .go').get_attribute('href'); g.click('#view .go'); g.wait_for_timeout(450); assert g.evaluate('location.hash')==h,(q,h); g.evaluate("document.querySelector('#dlg')&&App.back()"); assert g.evaluate('App.back()'); g.wait_for_timeout(250); assert g.evaluate('location.hash')=='#go-'+q,(q,h,g.evaluate('location.hash'))
        assert g.locator('#view .v.ok').count()==1 and g.locator('.gop .nx').count()==0; assert wide()
    g.click('[data-gx]'); g.wait_for_timeout(100); assert g.locator('.gop .nx').count()==1
    # اللعبة: كل حالة تُحل، وتُختار القطعة بلمس المجسم
    go('gm'); A=g.evaluate('Game.list().map(x=>[x.id,x.f,Object.keys(x.x)])'); assert g.locator('#view .li').count()==len(A)
    for id,f,X in A:
        go('gm-'+id,1200); assert g.locator('.gck[data-gc]').count()==5 and g.locator('[data-gk]').count()==5; assert g.locator('#gm3 canvas').count()==1; g.screenshot(path=f'{out}/gm-{E}-{id}.png')
        hit=g.evaluate("""()=>{const c=document.querySelector('#gm3 canvas').getBoundingClientRect(),S=new Set();return [c.x,c.y,c.width,c.height]}"""); found=set()
        for yy in range(6,int(hit[3]),22):
            for xx in range(10,int(hit[2]),22):
                g.touchscreen.tap(hit[0]+xx,hit[1]+yy); k=g.evaluate('Game._.s.sel')
                if k: found.add(k)
        miss=set([f]+X)-found; print(id,'لا تُلمس:',miss,flush=True)
        g.click('[data-gc="1"]'); g.click('[data-gc="4"]') ; g.click(f'[data-gk={X[0]}]'); g.click('[data-ga]'); g.wait_for_timeout(150); assert g.evaluate('Game._.s.wrong')==1 and g.locator('#gmp .v.bad').count()==1; g.click(f'[data-gk={f}]'); g.click('[data-ga]'); g.wait_for_timeout(700); assert g.evaluate('!!Game._.s.end'); assert wide()
        if id==A[0][0]: g.screenshot(path=f'{out}/gm-{E}-end.png')
    go('gm'); assert f'{len(A)} من {len(A)}' in g.inner_text('#view'); assert g.evaluate('App.back()'); g.wait_for_timeout(300); assert g.evaluate('location.hash') in('','#home')
    # المس القطعة على المجسم
    m=g.evaluate('Strip.list()[0].id'); go('fk-'+m,1300); g.click('[data-fq="1"]'); g.wait_for_timeout(900); g.screenshot(path=f'{out}/tq-{E}.png'); N=g.evaluate('Strip._.tq.L.length'); assert N>=5
    for i in range(N):
        k=g.evaluate('Strip._.tq.L[Strip._.tq.i]'); o=g.evaluate('k=>Strip._.D().parts.concat(Object.keys(Strip._.D().fixed).map(k=>({k}))).map(p=>p.k).find(x=>x!==k)',k)
        if i==0: g.evaluate('o=>{Strip._.tap(o);Strip._.tap(o)}',o); assert g.locator('#fkp .v.bad').count()==1
        else: g.evaluate('k=>Strip._.tap(k)',k)
        g.click('[data-fq="2"]')
    assert f'{N-1} من {N}' in g.inner_text('#fkp h2'); g.click('#fkp [data-fm=know]'); assert not g.evaluate('Strip._.tq')
    # المس على الرسم في التدريب
    g.evaluate("window.NOTAP=0; Math.random=()=>.2; App.ui.store.set('qkd','p')"); seen=ok=0
    for i in range(60):
        go('quiz',80); go('qz-all',120)
        for _ in range(3):
            if g.locator('.tq').count(): break
            if g.locator('#qn').count(): g.click('#qn')
            else: g.locator('[data-o2]').first.click(); g.wait_for_timeout(60); g.click('#qn')
            g.wait_for_timeout(60)
        if not g.locator('.tq').count(): continue
        seen+=1; g.evaluate('scrollTo(0,0)'); assert g.locator('.qo').is_hidden(); q=g.evaluate("""()=>{const h=document.querySelector('.qq h2').textContent,r=[...document.querySelectorAll('.tq [data-pk]')];const sc=Dict.scenes.find(s=>s.w.some(w=>h.endsWith(w[2]))&&document.querySelector('.tq svg').getAttribute('aria-label')===s.n),k=sc.w.find(w=>h.endsWith(w[2]))[0];for(const e of r.filter(e=>e.dataset.pk===k)){const b=e.getBoundingClientRect();for(let y=b.top+2;y<b.bottom;y+=3)for(let x=b.left+2;x<b.right;x+=3){const n=document.elementsFromPoint(x,y).find(n=>n.dataset&&n.dataset.pk);if(n&&n.dataset.pk===k)return[x,y,sc.id+'.'+k]}}return[0,0,sc.id+'.'+k]}""")
        if seen==1: g.screenshot(path=f'{out}/tap-{E}.png')
        if seen==2: g.click('#tqx'); g.wait_for_timeout(80); assert g.locator('.tq').count()==0 and g.locator('.qo').is_visible(); continue
        if not q[0]: print('لا تُلمس على الرسم',q[2]); continue
        g.touchscreen.tap(q[0],q[1]); g.wait_for_timeout(200); assert g.locator('#qr .v.ok').count()==1,(q,g.inner_text('#qr .v')); ok+=1
        if seen>=12: break
    print('لمس الرسم',ok,'من',seen); assert ok>=3
    # الإيقاف من بعيد
    g.evaluate("App.onNative('config',JSON.stringify({switches:{game:false,links:false,taptest:false}}))"); go('home',300); assert g.locator('.gmk,.gok').count()==0; go('gm-'+A[0][0]); assert g.evaluate('location.hash')=='#home'; go('go'); assert g.evaluate('location.hash')=='#home'; go(t); assert g.locator('.lkx').count()==0; b.close()
print('أخطاء:',errs); sys.exit(bool(errs))
