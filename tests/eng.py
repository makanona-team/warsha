# الاختصاصات في متصفح: python3 tests/eng.py <مجلد الصور>. مستخدم قديم لا يفقد شيئاً، والتبديل، والتقدم المنفصل، والرابط، والنسخة، والإغلاق
import sys,json
from playwright.sync_api import sync_playwright
out=sys.argv[1]; URL='http://localhost:8791/index.html' # عبر خادم محلي: كروم المكتبي قد يضيّع آخر كتابة عند ترك صفحة file://
import subprocess,time; srv=subprocess.Popen([sys.executable,'-m','http.server','8791','-d','app/src/main/assets/www'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1); import atexit; atexit.register(srv.kill)
TOUR="localStorage.setItem('wel','1');localStorage.setItem('trm','2');localStorage.setItem('tour','{\"home\":{\"done\":1},\"tool\":{\"done\":1},\"forms\":{\"done\":1},\"prj\":{\"done\":1}}');"
def mock(sw,adm=False): return "window.calls=[];window.Native=new Proxy({info:()=>JSON.stringify({vc:31,vn:'3.0'}),config:()=>localStorage.CFG||'"+json.dumps({'switches':sw})+"',batteryOk:()=>true,notifOk:()=>true,isAdmin:()=>"+str(adm).lower()+",autoState:()=>'{}',autoPut:()=>{},rank:j=>calls.push(['rank',j])},{get:(t,k)=>t[k]||((...a)=>{calls.push([k,...a])})});"+TOUR
OLD={'quiz':{'p':340,'n':20,'ok':15,'cat':{},'seen':{'b1':1},'iv':{},'hist':{},'str':0},'road':{'l1':2,'l2':2},'saved':[{'id':1700000000000,'tool':'gear','name':'مسنن قديم','prj':'ورشة','v':{},'sum':['m = 2']}],'prof':{'name':'سامر','co':''}}
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    def page(sw,adm=False,seed=None,h=''):
        c=b.new_context(viewport={'width':390,'height':800},is_mobile=True,has_touch=True,reduced_motion='reduce'); c.add_init_script(mock(sw,adm)); 
        if seed: c.add_init_script("if(!localStorage.S0){localStorage.S0='1';const o="+json.dumps(seed)+";for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]))}")
        g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:m.type=='error' and errs.append(m.text)); g.goto(URL+h); g.wait_for_timeout(900); return g
    st=lambda g,k:g.evaluate("k=>JSON.parse(localStorage.getItem(k)||'null')",k); eid=lambda g:g.evaluate('Eng.id')
    def nav(g,h): g.evaluate('h=>{location.hash=h}',h); g.wait_for_timeout(250)
    # 1) الناس قبل فتح أي اختصاص: التطبيق كما هو، بلا زر ولا شاشة
    g=page({},seed=OLD); assert eid(g)=='me' and not g.is_visible('#eng') and g.is_visible('#ttl') and g.is_visible('#t3d'); nav(g,'eng'); assert g.evaluate('location.hash')=='#home'; assert st(g,'quiz')['p']==340 and st(g,'road')=={'l1':2,'l2':2}; nav(g,'saved'); assert 'ورشة' in g.inner_text('#view'); 
    g.evaluate("Eng.go('el','home')"); g.wait_for_timeout(1200); assert eid(g)=='me','اختصاص مغلق فُتح'; g.context.close()
    # 2) المدني مفتوح: بطاقتان فقط، والتبديل، والتقدم منفصل
    g=page({'eng_cv':True},seed=OLD); assert g.is_visible('#eng') and 'ميكانيك' in g.inner_text('#eng'); g.click('#eng'); g.wait_for_timeout(300); assert g.locator('.egc').count()==2 and not g.is_visible('#eng') and not g.is_visible('#t3d'); assert g.evaluate("[...document.querySelectorAll('.egc img')].every(i=>i.naturalWidth===600)"); g.screenshot(path=f'{out}/eng-two.png')
    g.click('[data-eg=cv]'); g.wait_for_timeout(1300); assert eid(g)=='cv' and 'مدني' in g.inner_text('#eng') and g.evaluate("document.documentElement.dataset.eng")=='cv'
    assert g.evaluate("Eng.key('quiz')")=='cv:quiz' and st(g,'cv:quiz') is None
    nav(g,'qz-day'); 
    for i in range(5):
        g.evaluate("document.querySelector('#view [data-o2]').click()"); g.wait_for_timeout(200); x=g.locator('#qc'); x.click(); g.wait_for_timeout(250)
    Q=st(g,'cv:quiz'); assert Q and len(Q['ch']['a'])==5,Q; assert st(g,'quiz')['p']==340; R=[json.loads(c[1]) for c in g.evaluate('calls') if c[0]=='rank']; assert R and all(r.get('e')=='cv' for r in R),R
    nav(g,'t-conc'); g.click('text=حفظ >> nth=0'); g.wait_for_timeout(200); g.fill('#dlg input','صبة السقف'); g.click('#dlg .go'); g.wait_for_timeout(300); S=st(g,'saved'); assert len(S)==2 and any(s.get('e')=='cv' for s in S),S
    nav(g,'saved'); t=g.inner_text('#view'); assert 'صبة السقف' in t and 'من أقسام أخرى' in t and 'مسنن قديم' in t
    # يتذكر آخر اختصاص بعد الإغلاق والفتح
    assert st(g,'eng')=='cv'; g.wait_for_timeout(1500); g.goto('about:blank'); g.goto(URL); g.wait_for_timeout(1000); assert eid(g)=='cv',(st(g,'eng'),g.evaluate('Object.keys(localStorage)'))
    # نسخة احتياطية من الاثنين معاً، ثم استرجاع على هاتف جديد
    snap=g.evaluate('JSON.stringify(App.snap())'); J=json.loads(snap); assert J['eng']['cv']['quiz']['ch'] and J['quiz']['p']==340
    g.click('#eng'); g.wait_for_timeout(200); g.click('[data-eg=me]'); g.wait_for_timeout(1300); assert eid(g)=='me' and st(g,'quiz')['p']==340; nav(g,'saved'); assert 'من أقسام أخرى' in g.inner_text('#view') and 'صبة السقف' in g.inner_text('#view')
    g.click('#far [data-far]'); g.wait_for_timeout(1400); assert eid(g)=='cv' and g.evaluate('location.hash')=='#t-conc'; g.context.close()
    g=page({'eng_cv':True}); g.evaluate('s=>App.absorb(JSON.parse(s))',snap); g.wait_for_timeout(400); assert st(g,'quiz')['p']==340 and st(g,'cv:quiz')['ch'] and len(st(g,'saved'))==2; g.context.close()
    # نسخة قديمة من 2.5 بلا اختصاصات
    g=page({}); g.evaluate('s=>App.absorb(JSON.parse(s))',json.dumps({**{k:OLD[k] for k in OLD},'forms':[]})); g.wait_for_timeout(300); assert st(g,'quiz')['p']==340 and st(g,'road')=={'l1':2,'l2':2}; g.context.close()
    # 3) رابط سؤال مدني يفتح قسمه، ورابط ميكانيك يعود إليه
    g=page({'eng_cv':True},h='#qz-l-cv-b1-5'); assert eid(g)=='cv' and g.locator('#view [data-o2]').count()==4,g.inner_text('#view')[:200]; g.context.close(); g=page({'eng_cv':True},seed={'eng':'cv'},h='#qz-l-b1-5'); assert eid(g)=='me' and g.locator('#view [data-o2]').count()==4; g.context.close()
    # 4) أُغلق الاختصاص وهو مفتوح عنده: يعود إلى الميكانيك ولا يضيع شيء
    g=page({},seed={'eng':'cv','cv:quiz':{'p':50,'n':3,'ok':3,'cat':{},'seen':{},'iv':{},'hist':{}}}); assert eid(g)=='me' and st(g,'cv:quiz')['p']==50; g.context.close()
    # 5) المطوّر يرى الأربعة، والكهرباء تدريب بلا تحدٍّ
    g=page({},True); g.click('#eng'); g.wait_for_timeout(200); assert g.locator('.egc').count()==5 and g.locator('.egx').count()==4; g.click('[data-eg=el]'); g.wait_for_timeout(1300); assert eid(g)=='el' and 'تحدي اليوم' in g.inner_text('#ls') and g.is_visible('#t3d'); nav(g,'qz-day'); assert g.locator('#view [data-o2]').count()==4; g.goto('about:blank'); g.goto(URL); g.wait_for_timeout(1200); g.fill('#q','مسنن'); g.wait_for_timeout(300); assert 'في قسم ميكانيك' in g.inner_text('#ls'); g.click('[data-fe=me]'); g.wait_for_timeout(1500); assert eid(g)=='me'; g.evaluate("Eng.go('el','home')"); g.wait_for_timeout(1500)
    nav(g,'qz-all'); 
    for _ in range(12): 
        g.evaluate("document.querySelector('#view [data-o2]').click()"); g.wait_for_timeout(120); g.click('#qn'); g.wait_for_timeout(150)
    assert st(g,'el:quiz')['n']>=6 and st(g,'quiz') is None; nav(g,'t-mcb'); assert '2.5' in g.inner_text('#res'); nav(g,'admin'); g.wait_for_timeout(1300); assert eid(g)=='me' and g.evaluate('location.hash')=='#admin'; g.context.close(); b.close()
errs=[e for e in errs if 'Access is denied for this document' not in e] # about:blank
print('أخطاء:',errs); sys.exit(bool(errs))
