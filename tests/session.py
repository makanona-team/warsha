# جلسة اليوم والاستراحة وحفظ التقدم وبطاقات الرئيسية: python3 tests/session.py <مجلد الصور> [العرض] [dark]
import sys,re,subprocess
from playwright.sync_api import sync_playwright
out=sys.argv[1]; W=int(sys.argv[2]) if len(sys.argv)>2 else 390; dark=len(sys.argv)>3
src=open('tests/ui.py').read(); ns={'subprocess':subprocess}; exec(src[src.index('STATE='):src.index('with sync_playwright')],ns)
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':W,'height':800},color_scheme='dark' if dark else 'light',has_touch=True,is_mobile=True,reduced_motion='reduce')
    c.add_init_script("""if(!localStorage.wel){localStorage.setItem('wel','1');localStorage.setItem('trm','2');localStorage.setItem('tour','{"home":{"done":1},"tool":{"done":1},"forms":{"done":1},"prj":{"done":1}}')}"""); c.add_init_script(ns['MOCK'])
    c.add_init_script("let _q;Object.defineProperty(window,'Quiz',{configurable:true,get:()=>_q,set:v=>{_q=v;const m=v.make;v.make=(...a)=>window.__q=m(...a);window.__dbg2=()=>window.__q}})") # يعرف السؤال المعروض
    pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and errs.append(m.text)); pg.goto('file:///home/claude/warsha/app/src/main/assets/www/index.html'); pg.wait_for_timeout(700)
    def shot(n,full=False):
        w=pg.evaluate('document.documentElement.scrollWidth'); w>W and errs.append(f'عرض زائد {n}: {w}'); pg.screenshot(path=f'{out}/{n}.png',full_page=full)
    H=lambda: pg.evaluate('location.hash'); T=lambda s='#view': pg.inner_text(s)
    def nav(h): pg.evaluate('h=>{location.hash=h}',h); pg.wait_for_timeout(200)
    def load(): # المتصفح بلا نافذة قد يفقد آخر ما كُتب عند إعادة التحميل، فنعيده كما كان ثم نفتح
        w=pg.evaluate("({...localStorage})")
        for _ in range(6):
            pg.wait_for_timeout(250); pg.reload(); pg.wait_for_timeout(600)
            if not pg.evaluate("w=>{const bad=['ses','lst','road','rev'].some(k=>(localStorage[k]??null)!==(w[k]??null));if(bad)for(const k in w)localStorage[k]=w[k];return bad}",w): return
        raise SystemExit('لم يثبت التخزين')
    # يجيب صحيحاً أو خطأ
    def ans(good=True):
        i=pg.evaluate("g=>{const B=[...document.querySelectorAll('[data-lo]')];const id=__dbg2();return id.o.findIndex(o=>!!o.ok===g)}",good); pg.click(f'[data-lo="{i}"]'); pg.wait_for_timeout(60)
    nav('more'); nav('home'); shot('s01home',True)
    assert pg.evaluate("(s=>s.color!==s.backgroundColor)(getComputedStyle(document.querySelector('#qgo')))"); assert 'تحدي اليوم' in T('#qh') and 'ابدأ التحدي' in T('#qh') and pg.locator('#hb').count()==0 and 'درسان' in T('.hl') and '10 دقائق' in T('.hl') and pg.locator('.fy').count()==1
    a,d_=pg.locator('.hl').bounding_box(),pg.locator('.hd').bounding_box(); assert a['width']>d_['width']*1.5 and abs(a['y']-d_['y'])<2 and pg.locator('#qh').bounding_box()['width']>W-50
    # جلسة أولى: درسان ثم يكفي
    pg.click('.hl'); pg.wait_for_timeout(300); L=pg.evaluate("JSON.parse(localStorage.ses).L"); assert len(L)==2 and H()=='#l-'+L[0],H(); assert '1 من 2' in T('.sst'); shot('s02l1')
    def lesson():
        if pg.locator('#ldn').count(): pg.click('#ldn')
        else: ans(); pg.click('#ln'); pg.wait_for_timeout(80); pg.click('#sgn')
        pg.wait_for_timeout(250)
    lesson(); assert H()=='#l-'+L[1]; nav('home'); assert 'درس' in T('.hl') and 'تابع' in T('.hl'); load(); assert 'تابع' in T('.hl'); pg.click('.hl'); pg.wait_for_timeout(250); assert H()=='#l-'+L[1]; lesson(); assert H()=='#l-day' and 'يكفي لليوم' in T() and 'غداً' in T() and 'تعلمت اليوم' in T(); shot('s03done',True)
    nav('home'); assert 'أكملتها' in T('.hl'); shot('s04home2'); nav('l-day'); pg.click('#smr'); pg.wait_for_timeout(250); assert H().startswith('#l-') and '3 من 3' in T('.sst')
    # صفحة المسار مختصرة، والإيقاع
    nav('road'); shot('s05road',True); assert pg.locator('details.ru[open]').count()==0 and not pg.evaluate("document.querySelector('#alu').open"); n0=pg.locator('.rl').count(); assert n0==190+22+15,n0
    pg.click('[data-pc="20"]'); pg.wait_for_timeout(100); assert len(pg.evaluate("JSON.parse(localStorage.ses).L"))>=4 and pg.get_attribute('[data-pc="20"]','aria-pressed')=='true'; pg.click('[data-pc="5"]'); pg.click('#alu>summary'); pg.wait_for_timeout(150); assert pg.is_visible('#sps'); pg.click('[data-sp="pipe"]') if pg.locator('[data-sp="pipe"]').count() else pg.click('[data-sp] >> nth=1'); pg.wait_for_timeout(100); assert pg.evaluate("document.querySelector('#alu').open"); shot('s06all',True)
    # جواب خطأ في درس يعيد السؤال نفسه، بلا استراحة
    nav('l-1f')
    for i in range(3): ans(False); pg.click('#ln'); pg.wait_for_timeout(60); assert pg.locator('#brk').count()==0 and pg.locator('[data-lo]').count()==4
    ans(); pg.click('#ln'); pg.wait_for_timeout(60); assert pg.locator('#le').count()==1
    # اختبار من 10: استراحة بعد 5، وحفظ بعد كل جواب حتى بعد إغلاق التطبيق
    t=pg.evaluate("Road.units.find(u=>Road.exam(u).length===10).test.id"); nav('l-'+t); 
    for i in range(2): ans(i==0); pg.click('#ln'); pg.wait_for_timeout(60)
    q0=pg.inner_text('.qq h2'); assert 'سؤال 3 من 10' in T('.qq'); load(); assert 'سؤال 3 من 10' in T('.qq') and pg.inner_text('.qq h2')==q0
    ans(); load(); assert pg.locator('#lr').count()==1 and 'صحيح' in T('#lr'); nav('road'); assert '2 من 10' in T('.hld'); shot('s07held'); pg.click('.hld'); pg.wait_for_timeout(200); assert pg.locator('#lr').count()==1; pg.click('#ln')
    for i in range(2): ans(); pg.click('#ln'); pg.wait_for_timeout(80)
    assert '4 من 5 صحيحة' in T('#brk') and 'بقي 5 أسئلة' in T('#brk') and 'هل تعلم' in T('#brk') and pg.locator('#ban svg').count()==1; shot('s08break',True); load(); assert pg.locator('#brk').count()==1; pg.click('#bsv'); pg.wait_for_timeout(200); assert H()=='#road' and '5 من 10' in T('.hld'); pg.click('.hld'); pg.wait_for_timeout(200); pg.click('#bgo'); pg.wait_for_timeout(100); assert 'سؤال 6 من 10' in T('.qq')
    for i in range(5): ans(); pg.click('#ln'); pg.wait_for_timeout(80)
    assert 'نجحت: 9 من 10' in T('#le'),T('#le'); assert t not in pg.evaluate("localStorage.lst||''"); nav('road'); assert pg.locator('.hld').count()==0
    # مراجعة متراكمة: 21 سؤالاً، فتظهر 3 فقط ثم الدروس
    pg.evaluate("()=>{const D=Quiz.day(),R={};Quiz.T.slice(0,21).forEach(q=>R[q.id]=[0,D-1]);localStorage.setItem('rev',JSON.stringify(R));localStorage.setItem('pace','10');localStorage.setItem('ses','null')}"); nav('home'); s=T('.hl'); assert 'مراجعة 3 أسئلة ثم درسان' in s and '21' not in s,s; shot('s09rev'); pg.click('.hl'); pg.wait_for_timeout(250); assert H()=='#l-rev' and 'من 3' in T('.qq')
    ans(False); pg.click('#ln'); load(); assert 'سؤال 2 من 3' in T('.qq'); 
    for i in range(2): ans(); pg.click('#ln'); pg.wait_for_timeout(60)
    assert 'انتهت المراجعة' in T('#le') and 'التالي' in T('#sgn'); pg.click('#sgn'); pg.wait_for_timeout(200); assert '2 من 3' in T('.sst'); nav('road'); assert 'مراجعة إضافية: 5 أسئلة' in T('#rvb'),T('#rvb'); pg.click('#rvb'); pg.wait_for_timeout(200); assert 'من 5' in T('.qq') and pg.locator('.sst').count()==0
    for i in range(5): ans(); pg.click('#ln'); pg.wait_for_timeout(60)
    assert 'انتهت المراجعة' in T('#le'); assert pg.evaluate("Object.keys(JSON.parse(localStorage.rev)).length")==21
    # المسابقة: بداية، ثم نصف، ثم سطر بعد الإكمال
    nav('home'); pg.click('#qgo'); pg.wait_for_timeout(200); assert H()=='#qz-day'
    for i in range(5):
        pg.click('[data-o2="0"]'); pg.click('#qc'); pg.wait_for_timeout(60)
        if i==1: nav('home'); assert 'بقي 3 أسئلة' in T('#qh') and 'أكمل التحدي' in T('#qh'); nav('qz-day')
    nav('home'); assert 'أكملت اليوم' in T('#qh') and pg.locator('#qgo').count()==0; shot('s10qdone',True)
    R="{week:[['سامر الأحمد الطويل الاسم',400],['Samsung A54',300],['Redmi 12',200]].map((x,i)=>({r:i+1,n:x[0],c:'ABC',p:x[1]})),n:20,min:3,me:%s,at:Date.now(),now:Date.now(),name:'فراس',code:'XYZ',wk:Play.week()}"
    pg.evaluate("App.onNative('rank',JSON.stringify("+R%7+"))"); pg.wait_for_timeout(100); assert '7 من 20' in T('#qh'); shot('s11rank'); pg.evaluate("()=>{const q=JSON.parse(localStorage.quiz);delete q.ch;localStorage.setItem('quiz',JSON.stringify(q))}"); nav('more'); nav('home'); assert 'مركزك 7 من 20' in T('#qh'); shot('s12rank'); pg.evaluate("localStorage.setItem('rk','{}')"); nav('more'); nav('home'); assert pg.locator('.qhk.top span').count()>=3 and 'Redmi 12' in T('#qh'); shot('s13top')
    # إيقاف الجلسة من اللوحة يعيد المسار القديم
    pg.evaluate("App.onNative('config',JSON.stringify({switches:{session:false}}))"); nav('more'); nav('home'); assert 'مسار التعلم' in T('.hl'); nav('road'); assert pg.locator('#sesc').count()==0 and 'تابع:' in T(); nav('l-day'); assert H()=='#road'; pg.evaluate("App.onNative('config',JSON.stringify({switches:{road:false}}))"); nav('more'); nav('home'); assert pg.locator('.hl').count()==0 and pg.locator('.hd').count()==1; pg.evaluate("App.onNative('config','{}')")
    print('أخطاء:',errs); b.close(); sys.exit(1 if errs else 0)
