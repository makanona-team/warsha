# «فكّ وركّب» و«محاكاة» و«تمرين التوصيل» في قسم غير الميكانيك، بلمس حقيقي: python3 tests/parts.py <el|og|cv> <مجلد الصور>
import os,sys,subprocess,json,re
from playwright.sync_api import sync_playwright
E,out=sys.argv[1],sys.argv[2]; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root); src=open('tests/ui.py').read(); ns={'subprocess':subprocess}; exec(src[src.index('STATE='):src.index('with sync_playwright')],ns)
SEED="if(!localStorage.wel){localStorage.setItem('wel','1');localStorage.setItem('trm','1');localStorage.setItem('prof','{\"name\":\"فراس\",\"co\":\"x\"}');localStorage.setItem('tour','{\"home\":{\"done\":1},\"tool\":{\"done\":1}}')}"
st=open('tests/strip.py').read(); FIND=re.search(r'FIND=("""|\'\'\'|")(.*?)\1',st,re.S).group(2)
SOL={'mstart':[{'m':2},{'m':2},{'z':.7}],'vdsim':[{'s':5},{'p':0},{'L':45}],'pvsim':[{'v':378},{'n':11},{'v':360}],'brk':[{'n':2},{'c':1},{'c':0}],'pfsim':[{'q':60},{'q':60},{'q':14}],'rodsim':[{'n':3.5},{'s':3,'n':5},{'d':50}],'sepsim':[{'T':60},{'o':62,'i':42},{'o':54,'i':40}],'linesim':[{'D':3},{'u':60},{'w':0}],'corsim':[{'d':45},{'v':2},{'d':50}],'mixsim':[{'c':350,'w':185,'a':.3},{'w':195,'a':.4},{'s':38}],'beamsim':[{'n':4,'p':4},{'h':65},{'b':40,'n':6,'p':3}],'gainsim':[{'t':7},{'d':8},{'k':1}],'soilsim':[{'B':2.7},{'B':2.6},{'B':3.8}]}
errs=[]; only=sys.argv[3].split(',') if len(sys.argv)>3 else None
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); c.add_init_script(SEED); c.add_init_script(ns['MOCK']); c.add_init_script('window.ADM=1'); g=c.new_page(); g.on('pageerror',lambda x:errs.append(str(x)[:300])); g.goto('file://'+root+'/app/src/main/assets/www/index.html'); g.wait_for_timeout(1000); g.evaluate("i=>Eng.go(i,'home')",E); g.wait_for_timeout(2000); assert g.evaluate('Eng.id')==E
    S=lambda:g.evaluate('Strip._.s'); M=g.evaluate("window.Strip?Strip.list().map(m=>m.id):[]"); Q=g.evaluate("window.SimLab?SimLab.list().map(m=>m.id):[]"); assert M and Q; assert g.locator('.fkc').count()==1 and g.locator('.smh').count()==1
    g.evaluate("location.hash='fk'"); g.wait_for_timeout(300); assert g.locator('#view .li').count()==len(M); g.evaluate("location.hash='sm'"); g.wait_for_timeout(300); assert g.locator('#view .li').count()==len(Q)
    def guided(ph,N,miss):
        for i in range(N):
            g.evaluate('Strip._.fast()'); g.wait_for_timeout(120); k=S()['hot']; assert k,(ph,i); at=g.evaluate(FIND,k)
            if not at: miss.append((ph,k)); g.click('#fkp .go[data-fa]')
            else: g.touchscreen.tap(at[0],at[1])
            g.wait_for_timeout(140); s=S(); assert (k in s['out'])==(ph=='off'),(ph,k,s)
    bad=[]
    for d in M:
        if only and d not in only: continue
        g.evaluate(f"location.hash='fk-{d}'"); g.wait_for_timeout(1300); N=g.evaluate("Strip._.D().parts.length"); miss=[]; assert g.evaluate("Strip._.D().id")==d; mk=g.evaluate('!!Strip._.D().make')
        if mk: assert g.locator('.fkm button').count()==3; g.click('.fkm [data-fm=test]'); K=g.evaluate('Strip._.D().seq'); g.click(f'[data-fa={K[-1]}]'); assert S()['test']['err']==1 and S()['msg'][0]=='bad'; [(g.evaluate('Strip._.fast()'),g.click(f'[data-fa={k}]')) for k in K]; assert S()['test']['end'] and S()['test']['err']==1,S()['test']; g.click('.fkm [data-fm=on]')
        else: g.click('.fkm [data-fm=off]'); g.wait_for_timeout(300); guided('off',N,miss); g.click('#fkp .go')
        g.wait_for_timeout(300); guided('on',N,miss); print(d,N,'لا تظهر:',miss,flush=True); assert not S()['out']; bad+=[(d,)+x for x in miss]
        J=g.evaluate("(Strip._.D().jobs||[]).length")
        for j in range(J):
            g.click('.fkm [data-fm=job]'); g.click(f'[data-fj="{j}"]'); n=0
            while g.evaluate("Strip._.phase()") in('off','on','mid') and n<80: g.evaluate('Strip._.fast()'); g.click('[data-fb]' if g.evaluate("Strip._.phase()")=='mid' else '#fkp .go[data-fa]'); g.wait_for_timeout(20); n+=1
            assert g.evaluate("Strip._.phase()")=='end' and not S()['out'],(d,j,S())
        for a in g.evaluate("(Strip._.D().links||[]).map(l=>l[0])"): # كل رابط تحت الآلة يفتح صفحة حقيقية
            g.evaluate('h=>{location.hash=h}',a); g.wait_for_timeout(500); h=g.evaluate('location.hash'); assert h=='#'+a,(d,a,h); g.evaluate("document.querySelector('#dlg')&&App.back()"); g.evaluate(f"location.hash='fk-{d}'"); g.wait_for_timeout(500)
    assert not bad,bad
    K='SimLab._.s.st.a+SimLab._.s.st.u+SimLab._.s.st.x+(SimLab._.s.st.t||0)+SimLab._.s.st.w'
    for d in Q:
        if only and d not in only: continue
        g.evaluate(f"location.hash='sm-{d}'"); g.wait_for_timeout(1300); assert g.locator('#smo div').count()==4; f0=g.evaluate(K); g.wait_for_timeout(500); assert g.evaluate(K)!=f0,(d,'لا تتحرك')
        for k,lb in g.evaluate('SimLab._.s.m.S.map(s=>[s[0],s[7]||null])'):
            for q in ('min','max'):
                g.evaluate("([k,q])=>{const e=document.getElementById('si_'+k);e.value=e[q];e.dispatchEvent(new Event('input',{bubbles:true}))}",[k,q]); g.wait_for_timeout(60); v=g.evaluate('SimLab._.s.v')[k]; t=g.inner_text('#sv_'+k); assert (t==lb[v] if lb else float(t)==v),(d,k,t,v); assert 'NaN' not in g.inner_html('#smg') and '—' not in g.inner_text('#smo')
            g.evaluate("([k])=>{const s=SimLab._.s.m.S.find(s=>s[0]===k);SimLab._.set({[k]:s[6]})}",[k])
        for i,o in enumerate(SOL[d]):
            g.evaluate("scrollTo(0,9999)"); g.click(f'[data-st2="{i}"]'); g.wait_for_timeout(200); assert not g.evaluate('SimLab._.s.done'); fx=g.evaluate(f'SimLab._.s.m.T[{i}].fix'); assert not set(o)&set(fx),(d,i); g.evaluate('o=>SimLab._.set(o)',o); g.wait_for_timeout(80); assert g.evaluate('SimLab._.s.done'),(d,i,g.evaluate('SimLab._.s.r'))
        g.evaluate('scrollTo(0,0)'); g.wait_for_timeout(200); g.screenshot(path=f'{out}/sim-{d}.png'); assert g.evaluate('document.documentElement.scrollWidth')<=390; print(d,'✓',flush=True)
    if E=='el': # التوصيل: أسلاك باللمس، ثم تشغيل بإصبع مضغوط، ثم خطأ، ثم الحل
        g.evaluate("location.hash='wr'"); g.wait_for_timeout(300); assert g.locator('#view .li').count()==4
        for l in g.evaluate('WireX.LV.map(l=>l.id)'):
            g.evaluate(f"location.hash='wr-{l}'"); g.wait_for_timeout(400); g.click('[data-wc]'); g.wait_for_timeout(200); assert g.locator('#wrq .bad').count()==1; g.evaluate("scrollTo(0,0)"); g.wait_for_timeout(400)
            for x,y in g.evaluate('Wire._.s.L.sol'):
                for t in (x,y): bx=g.locator(f'[data-wt="{t}"] .dot').bounding_box(); g.touchscreen.tap(bx['x']+bx['width']/2,bx['y']+bx['height']/2); g.wait_for_timeout(40)
            assert len(g.evaluate('Wire._.s.W'))==len(g.evaluate('Wire._.s.L.sol')),(l,g.evaluate('Wire._.s.W')); bx=g.locator('[data-wh=S1]').bounding_box(); g.mouse.move(bx['x']+20,bx['y']+20); g.mouse.down(); g.wait_for_timeout(100); assert g.locator('.wmt.on').count()==1; g.mouse.up(); g.wait_for_timeout(100); assert g.locator('.wmt.on').count()==(0 if l=='jog' else 1); g.click('[data-wc]'); g.wait_for_timeout(300); assert g.locator('#wrq .ok').count()==1,(l,g.inner_text('#wrq')); assert g.evaluate('document.documentElement.scrollWidth')<=390; print('توصيل',l,'✓',flush=True)
        g.click('[data-wx]'); g.evaluate("Wire._.tap('L.L');Wire._.tap('N.N')"); assert 'قصر' in g.inner_text('#wrq'); [g.click('[data-wc]') for _ in range(2)]; g.click('[data-ws]'); assert g.evaluate('WireX.check(Wire._.s.L,Wire._.s.W).ok')==1; assert g.evaluate('App.back()'); g.wait_for_timeout(300); assert g.evaluate('location.hash')=='#wr' and g.locator('#view .li').count()==4; g.evaluate("location.hash='home'"); g.wait_for_timeout(400); assert '4 من 4' in g.inner_text('.wrc')
    b.close()
print('أخطاء:',errs); sys.exit(bool(errs))
