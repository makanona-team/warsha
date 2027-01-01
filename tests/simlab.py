# «محاكاة»: أشرطة ومخطط ومهمات بلمس حقيقي: python3 tests/simlab.py <مجلد الصور>
import os,sys,subprocess,json
from playwright.sync_api import sync_playwright
out=sys.argv[1]; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root); src=open('tests/ui.py').read(); ns={'subprocess':subprocess}; exec(src[src.index('STATE='):src.index('with sync_playwright')],ns)
SEED="if(!localStorage.wel){localStorage.setItem('wel','1');localStorage.setItem('trm','1');localStorage.setItem('prof','{\"name\":\"فراس\",\"co\":\"x\"}');localStorage.setItem('tour','{\"home\":{\"done\":1},\"tool\":{\"done\":1}}')}"
SOL={'pump':[{'n':2510,'o':100},{'o':35},{'d':158}],'gears':[{'b':100},{'b':100},{'b':61}],'belt':[{'t':80},{'d':300},{'d':380}],'cyl':[{'D':95},{'Q':26},{'d':71}],'rosim':[{'P':12},{'P':17},{'R':72}],'comp':[{'p':5.8},{'c':4},{'n':840,'c':3}],'acsim':[{'e':90},{'c':95},{'g':96}],'hxsim':[{'c':5},{'w':1},{'h':10,'c':13}],'hamsim':[{'t':12},{'v':.6},{'t':14}]}
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); c.add_init_script(SEED); c.add_init_script(ns['MOCK']); g=c.new_page(); g.on('pageerror',lambda x:errs.append(str(x))); g.goto('file://'+root+'/app/src/main/assets/www/index.html'); g.wait_for_timeout(1200)
    V=lambda:g.evaluate('SimLab._.s.v'); g.click('.smh'); g.wait_for_timeout(300); assert g.locator('#view .li').count()==9
    for d,T in SOL.items():
        g.evaluate(f"location.hash='sm-{d}'"); g.wait_for_timeout(1300); assert g.locator('#smo div').count()==4 and g.locator('#sms input').count()>=4; f0=g.evaluate('SimLab._.s.st.a+SimLab._.s.st.u+SimLab._.s.st.x+(SimLab._.s.st.t||0)'); g.wait_for_timeout(500); assert g.evaluate('SimLab._.s.st.a+SimLab._.s.st.u+SimLab._.s.st.x+(SimLab._.s.st.t||0)')!=f0,(d,'لا تتحرك')
        for k in g.evaluate('SimLab._.s.m.S.map(s=>s[0])'): # كل شريط من طرف إلى طرف بلا خطأ، والرقم يتبعه
            for q in ('min','max'): g.evaluate("([k,q])=>{const e=document.getElementById('si_'+k);e.value=e[q];e.dispatchEvent(new Event('input',{bubbles:true}))}",[k,q]); g.wait_for_timeout(60); t_=g.inner_text('#sv_'+k); assert t_==g.evaluate("k=>{const s=SimLab._.s.m.S.find(s=>s[0]===k),v=SimLab._.s.v[k];return String(s[7]?s[7][v]:v)}",k); assert 'NaN' not in g.inner_html('#smg') and '—' not in g.inner_text('#smo')
            g.evaluate("([k])=>{const s=SimLab._.s.m.S.find(s=>s[0]===k);SimLab._.set({[k]:s[6]})}",[k])
        if g.evaluate('!!SimLab._.s.m.drag'): # سحب النقطة على المخطط
            x0=V(); bx=g.locator('#smc').bounding_box(); g.mouse.move(bx['x']+bx['width']*.4,bx['y']+60); g.mouse.down(); g.mouse.move(bx['x']+bx['width']*.55,bx['y']+60,steps=4); g.mouse.up(); assert V()!=x0,d
        for i,o in enumerate(T):
            g.evaluate("scrollTo(0,9999)"); g.click(f'[data-st2="{i}"]'); g.wait_for_timeout(200); assert not g.evaluate('SimLab._.s.done'); fx=g.evaluate(f'SimLab._.s.m.T[{i}].fix'); assert g.locator('#sms input:disabled').count()==len(fx) and not set(o)&set(fx),(d,i); g.evaluate('o=>SimLab._.set(o)',o); g.wait_for_timeout(80); assert g.evaluate('SimLab._.s.done'),(d,i,g.evaluate('SimLab._.s.r')); assert 'أحسنت' in g.inner_text('#smt')
        g.evaluate('scrollTo(0,0)'); g.wait_for_timeout(200); g.screenshot(path=f'{out}/sim-{d}.png'); g.click('.smp'); g.wait_for_timeout(150); a=g.evaluate('SimLab._.s.st.a+SimLab._.s.st.u+SimLab._.s.st.x+(SimLab._.s.st.t||0)'); g.wait_for_timeout(300); assert g.evaluate('SimLab._.s.st.a+SimLab._.s.st.u+SimLab._.s.st.x+(SimLab._.s.st.t||0)')==a; assert g.evaluate('document.documentElement.scrollWidth')<=390; print(d,'✓')
    assert g.evaluate('App.back()') and g.evaluate('location.hash')=='#sm'; g.wait_for_timeout(300); assert '3 من 3' in g.inner_text('#view'); u=json.loads(g.evaluate('localStorage.use')); assert u['sm_task']==27 and u['sm_play']>=6 and u['sm_pump']
    g.evaluate("location.hash='home'"); g.wait_for_timeout(300); g.fill('#q','ضاغط'); g.wait_for_timeout(300); assert g.locator('a[href="#sm-comp"]').count()==1; g.fill('#q','')
    g.evaluate("App.onNative('config',JSON.stringify({switches:{simlab:false}}))"); g.evaluate("location.hash='sm-pump'"); g.wait_for_timeout(300); assert g.evaluate('location.hash')=='#home' and g.locator('.smh').count()==0 and g.locator('.fkc').count()==1; b.close()
print('أخطاء:',errs); sys.exit(bool(errs))
