# خطة النشر و«ما الجديد» المجمّع ومشاهد 3D: python3 tests/plan.py <مجلد الصور>
import sys,subprocess,time,json,urllib.request as U
import urllib.error; U.HTTPError=urllib.error.HTTPError
from playwright.sync_api import sync_playwright
out=sys.argv[1]; B='http://localhost:8794'; s=subprocess.Popen(['node','--no-warnings','tests/serve.mjs','8794'])
def api(p,b=None,h={'x-key':'k','content-type':'application/json'}): return json.load(U.urlopen(U.Request(B+p,data=json.dumps(b,ensure_ascii=False).encode() if b is not None else None,headers=h)))
for _ in range(40):
    try: api('/config'); break
    except Exception: time.sleep(.2)
MOCK="""window.Native=new Proxy({info:()=>JSON.stringify({vc:46,vn:'3.9.6'}),config:()=>'{}',batteryOk:()=>true,notifOk:()=>true,isAdmin:()=>true,autoState:()=>'{}',
api:(id,p,b)=>srv('/admin/api/'+p,b||'','k').then(r=>App.onNative('api',JSON.stringify({id,status:r[0],body:r[1]}))),
msg:j=>srv('/msg',JSON.stringify({...JSON.parse(j),id:'phone-user-1',vn:'2.3',model:'Samsung A54'}),'').then(r=>App.onNative('msg',r[1]))},{get:(t,k)=>t[k]||(()=>{})});localStorage.setItem('wel','1');localStorage.setItem('trm','2');localStorage.setItem('tour','{"home":{"done":1},"tool":{"done":1},"forms":{"done":1},"prj":{"done":1}}');"""
def srv(p,b,k):
    try: r=U.urlopen(U.Request(B+p,data=b.encode() if b else None,headers={'x-key':k} if k else {})); return [r.status,r.read().decode()]
    except U.HTTPError as e: return [e.code,e.read().decode()]
import atexit; atexit.register(s.terminate); errs=[]
L=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./app/src/main/assets/www/relnotes.js').L))"])); ALL=[{k:r[k] for k in ('c','n','u','x') if k in r} for r in L]
for r in L: api('/admin/api/build',{'code':r['c'],'name':r['n'],'notes':'عام','dev':'• تفصيل '+r['n'],'all':ALL})
api('/admin/api/publish',{'code':29})
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,color_scheme='dark'); c.expose_function('srv',srv); c.add_init_script(MOCK); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e))); g.goto('file:///home/claude/warsha/app/src/main/assets/www/index.html#admin'); g.wait_for_timeout(1500)
    # خطة بثلاث مراحل للتجربة، لأن الفعلية تتغير مع كل نشر
    g.evaluate("RelNotes.L.forEach(r=>{const P={30:'2027-01-04',36:'2027-01-11',39:'2027-01-18',46:'2027-01-25'};if(r.c<30)return;if(r.c>46){delete r.p;delete r.in;r.me=1;return}delete r.in;delete r.p;if(P[r.c])r.p=P[r.c];else r.in=r.c<36?'3.5':r.c<39?'3.8':'3.9.6'})")
    shot=lambda n:g.screenshot(path=f'{out}/plan-{n}.png'); g.click('[data-tb=rel]'); g.wait_for_selector('#pln'); T=lambda k:g.inner_text(f'#rl_{k} .pnh span'); assert 'مقترح' in T(30) and '3.5' in T(33) and 'منشور الآن' in T(29) and '2.5' in g.inner_text('#nxt'); g.evaluate("document.getElementById('pln').scrollIntoView()"); g.wait_for_timeout(200); shot('list')
    g.click('#rl_30 [data-pa]'); g.wait_for_selector('#rl_30 [data-pa]',state='detached'); assert 'موعدك' in T(30); g.fill('#rl_36 input','2027-03-05'); g.dispatch_event('#rl_36 input','change'); g.wait_for_function("document.querySelector('#rl_36 .pnh span').textContent.includes('موعدك')"); assert api('/admin/api/state')['plan']['36']['d']=='2027-03-05'
    g.click('#rl_36 [data-ri]'); x=g.input_value('#nt36'); assert 'RO' in x and 'علبة سرعة' in x and '⚡' not in x and 'لعبة العطل' not in x; g.evaluate("document.getElementById('rl_36').scrollIntoView()"); g.wait_for_timeout(200); shot('info'); g.click('#rl_41 [data-ri]'); assert g.locator('#rl_41 [data-pub]').count()==0; g.click('#rl_eng_og [data-ri]'); g.evaluate("document.getElementById('ple').scrollIntoView()"); g.wait_for_timeout(200); shot('eng'); assert g.evaluate('document.documentElement.scrollWidth')<=390
    g.click('#rl_36 .go[data-pub="36"]'); g.click('#dlg .go'); g.wait_for_function("document.querySelector('#rl_36 .pnh span').textContent.includes('منشور الآن')"); S=api('/admin/api/state'); assert S['plan']['36'].get('ok')==1 and not S['release'].get('own')
    w=lambda v:api(f'/config?vc={v}',h={})['whatsNew']; assert 'RO' in w(29) and 'RO' not in w(30) and 'محاكاة' in w(33)
    for a,t in ((29,'s29'),(44,'s44')): # ما يراه من حدّث من نسخة قديمة
        g.evaluate(f"localStorage.setItem('seenV','{a}')"); g.evaluate("location.hash='home'")
        for _ in range(5): # كروم المكتبي يضيّع أحياناً آخر كتابة عند إعادة فتح file://
            g.evaluate(f"localStorage.setItem('seenV','{a}')"); g.wait_for_timeout(1800); g.reload(); g.wait_for_timeout(1500)
            if g.locator('.wn').count(): break
        g.wait_for_selector('.wn',timeout=3000); g.wait_for_timeout(300); shot(t); d=g.inner_text('#dlg'); assert ('منذ نسختك' in d) and ('3.9.5' in d) and (('بقية التغييرات' in d)==(a==29)); g.click('#dlg .go')
    for e in ('me','cv','el','og'):
        if g.evaluate('Eng.id')!=e: g.evaluate(f"Eng.go('{e}','scene')"); g.wait_for_timeout(2500)
        else: g.evaluate("location.hash='scene'"); g.wait_for_timeout(1500)
        assert g.locator('#t3d').inner_text().strip().endswith('3D'); g.click('#scs'); assert g.locator('.scg button').count()==5; g.wait_for_timeout(200)
        if e in('me','og'): shot('sc-'+e)
        g.click('#dlg .row button'); shot('bar-'+e); assert g.evaluate("[...document.querySelectorAll('.bar')[0].children].every(x=>{const r=x.getBoundingClientRect();return !r.width||(r.left>=0&&r.right<=390)})"),e
    g.click('#scs'); g.click('[data-sc=cv]'); g.wait_for_timeout(2500); assert g.evaluate('Eng.id+location.hash')=='cv#scene'
    b.close()
s.terminate(); print('أخطاء:',errs); sys.exit(bool(errs))
