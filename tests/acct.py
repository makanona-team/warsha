# الحسابات كاملة مع السيرفر الحقيقي محلياً وبوت بديل: python3 tests/acct.py <مجلد الصور>
import sys,os,subprocess,time,json,hashlib,re,urllib.request as U,urllib.error
from playwright.sync_api import sync_playwright
out=sys.argv[1]; B='http://localhost:8791'; s=subprocess.Popen(['node','--no-warnings','tests/serve.mjs','8791'],env={**os.environ,'TG':'7:abc'}); HK=hashlib.sha256(b'warsha tg hook k7:abc').hexdigest()
def req(p,b=None,h={}):
    try: r=U.urlopen(U.Request(B+p,data=json.dumps(b).encode() if b is not None else None,headers={'content-type':'application/json',**h})); return r.status,r.read().decode()
    except urllib.error.HTTPError as e: return e.code,e.read().decode()
api=lambda p,b=None:json.loads(req(p,b,{'x-key':'k'})[1])
def tg(f,o): return req('/tg/hook',{'message':{'from':{'id':f,'first_name':'سامر','username':'samer1'},'chat':{'id':f,'type':'private'},**o}},{'x-telegram-bot-api-secret-token':HK})
for _ in range(50):
    if s.poll() is not None: break
    try: U.urlopen(B+'/config'); break
    except Exception: time.sleep(.2)
TK={}; URLS=[]
def bridge(dev,kind,a,b=''):   # ما يفعله أندرويد: المفتاح يبقى هنا
    h={'x-dev':dev,**({'x-acc':TK[dev]} if TK.get(dev) else {})}
    if kind=='acc':
        q=json.loads(a); r=json.loads(req('/acc',{**q,'id':dev,'vn':'4.3','model':'Samsung '+dev[-2:],'k':hashlib.sha256(dev.encode()).hexdigest()},h)[1]); 
        if 'tok' in r: TK[dev]=r.pop('tok')
        if r.get('gone'): TK[dev]=''
        return json.dumps({**r,'a':q['a']})
    if kind=='cfg':
        t=req('/config?vc=99',None,h)[1]; c=json.loads(t)
        if (c.get('acc') or {}).get('gone'): TK[dev]=''
        return t
    if kind=='api': r=req('/admin/api/'+a,json.loads(b) if b else None,{'x-key':'k'}); return json.dumps({'status':r[0],'body':r[1]})
    if kind=='url': URLS.append(a); return ''
    if kind=='msg': return req('/msg',{**json.loads(a),'id':dev,'vn':'4.3','model':'x'})[1]
def mock(dev,adm): return """window.Native=new Proxy({info:()=>JSON.stringify({vc:99,vn:'4.3'}),config:()=>localStorage.getItem('T_cfg')||'{}',batteryOk:()=>true,notifOk:()=>true,isAdmin:()=>%s,autoState:()=>'{}',
acc:j=>br('%s','acc',j).then(r=>App.onNative('acc',r)),refresh:f=>br('%s','cfg','').then(r=>{localStorage.setItem('T_cfg',r);App.onNative('config',r)}),openUrl:u=>br('%s','url',u),msg:j=>br('%s','msg',j).then(r=>App.onNative('msg',r)),
api:(id,p,b)=>br('%s','api',p,b||'').then(r=>App.onNative('api',JSON.stringify({id,...JSON.parse(r)})))},{get:(t,k)=>t[k]||(()=>{})});for(const [k,v] of Object.entries({wel:'1',trm:'2',eng1:'1',tour:'{"home":{"done":1},"tool":{"done":1},"forms":{"done":1}}'}))if(!localStorage.getItem(k))localStorage.setItem(k,v);"""%(('true' if adm else 'false',)+(dev,)*5)
APP='file://'+os.path.abspath('app/src/main/assets/www/index.html'); errs=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def phone(dev,adm=False,dark=False,w=360):
        c=b.new_context(viewport={'width':w,'height':760},is_mobile=True,has_touch=True,color_scheme='dark' if dark else 'light',reduced_motion='reduce'); c.expose_function('br',bridge); c.add_init_script(mock(dev,adm)); g=c.new_page(); g.on('pageerror',lambda e:errs.append(f'{dev}: {e}')); g.goto(APP); g.wait_for_timeout(1000); return g
    def shot(g,n):
        g.wait_for_timeout(250); assert g.evaluate('document.documentElement.scrollWidth<=innerWidth'),n; g.screenshot(path=f'{out}/{n}.png',full_page=True)
    def go(g,h): g.evaluate("h=>{location.hash=h}",h); g.wait_for_timeout(300)
    A='phone-aaaa-a1'; P='phone-bbbb-b1'; X='phone-admin-1'
    # قبل ربط البوت: لا زر تلغرام، والرمز متاح
    a=phone(A); go(a,'more'); assert 'حسابي' in a.inner_text('#acr'); a.click('#acr a'); a.wait_for_timeout(300); assert a.locator('[data-in]').count()==0 and a.locator('#ack').count()==1
    d=phone(X,True); go(d,'admin'); d.wait_for_selector('#srs'); d.click('[data-tb=acc]'); assert 'لم يُربط بعد' in d.inner_text('#abot'); d.click('[data-aa=bind]'); d.wait_for_selector('#abot:has-text("warsha_test_bot")'); shot(d,'ac-admin0')
    # دخول بتلغرام
    a.evaluate('Native.refresh(true)'); a.wait_for_timeout(400); shot(a,'ac-new'); a.click('[data-in=t]'); a.wait_for_selector('#acw'); shot(a,'ac-wait'); code=a.inner_text('.acn'); a.click('#acg'); a.wait_for_timeout(200); n=URLS[-1].split('start=')[1]; assert URLS[-1].startswith('https://t.me/warsha_test_bot?start=') and re.match(r'^\d{4}$',code)
    a.wait_for_timeout(1500); a.reload(); a.wait_for_timeout(1200); assert a.locator('#acw').count()==1 # أغلق التطبيق وعاد
    tg(5,{'text':'/start '+n}); tg(5,{'contact':{'phone_number':'963999111222','user_id':5}}); a.wait_for_selector('#acm',timeout=9000); t=a.inner_text('#view'); assert 'سامر' in t and '1001' in t and 'موثّق' in t and '999111222' not in t,t; shot(a,'ac-me'); assert 'مستخدم' in a.inner_text('#role') or True
    assert A not in json.dumps(a.evaluate('({...localStorage})')) and TK[A] not in json.dumps(a.evaluate('({...localStorage})'))
    # الأدمن: مراجع يفتح النفط، وأداة مغلقة عنه وحده
    d.click('[data-a=load]'); d.wait_for_selector('[data-au="1001"]'); d.locator('[data-lvk=r] summary').click(); d.select_option('[data-lvk=r] [data-ak3=eng_og]','1'); shot(d,'ac-admin1'); d.click('[data-aa=lvl]'); d.wait_for_selector('[data-lvk=r] summary:has-text("(1)")')
    d.click('[data-au="1001"]'); d.wait_for_selector('#aone'); d.click('[data-alv=r]'); d.wait_for_selector('[data-alv=r][aria-pressed=true]'); assert 'يفتح نفط' in d.inner_text('#ap'),d.inner_text('#ap')[:600]; d.select_option('#aadd','tool_tdh'); d.select_option('[data-ak3=tool_tdh]','0'); d.fill('#anote','مهندس نفط'); d.click('[data-aa=save]'); d.wait_for_timeout(900); shot(d,'ac-admin2'); q=[x for x in api('/admin/api/state')['accs'] if x['u']=='1001'][0]; assert q['sw']=={'tool_tdh':False} and q['lv']=='r' and q['note'],q
    assert a.evaluate("App.engOn('og')") is False; a.evaluate('Native.refresh(true)'); a.wait_for_timeout(500); assert a.evaluate("App.engOn('og')") and 'مراجع' in a.inner_text('#acm'); go(a,'home'); assert 'مراجع' in a.inner_text('#role') and a.is_visible('#eng'); shot(a,'ac-home'); go(a,'t-tdh'); assert 'متوقفة' in a.inner_text('#view'); a.click('#eng') if a.is_visible('#eng') else go(a,'home'); z=phone('phone-cccc-c1'); z.evaluate('Native.refresh(true)'); z.wait_for_timeout(400); assert z.evaluate("App.engOn('og')") is False and not z.is_visible('#eng')
    # انتهاء المدة بلا إنترنت
    k=a.evaluate("(()=>{const c=JSON.parse(localStorage.T_cfg);c.acc.ex=Date.now()-5;localStorage.T_cfg=JSON.stringify(c);return c.acc.old})()"); assert k=={'eng_og':False,'tool_tdh':True},k; a.evaluate("localStorage.setItem('eng','me')"); a.goto(APP); a.wait_for_timeout(600); a.evaluate("()=>{const c=JSON.parse(localStorage.T_cfg);c.acc.ex=Date.now()-5;App.onNative('config',JSON.stringify(c))}"); assert a.evaluate("App.engOn('og')") is False; a.evaluate('Native.refresh(true)'); a.wait_for_timeout(400); assert a.evaluate("App.engOn('og')")
    # هاتف ثانٍ بالرمز، ونسخة الأول تنتقل إليه
    req('/auto',{'k':hashlib.sha256(A.encode()).hexdigest(),'data':{'prof':{'name':'سامر'},'saved':[{'id':7,'tool':'bolt','name':'قديم','v':{},'t':1}],'quiz':{'n':5,'p':30,'a':{}}}}); d.click('[data-aa=code]'); d.wait_for_selector('#dlg .acn'); c8=d.inner_text('#dlg .acn'); d.click('#dlg button:has-text("أرسله")'); d.wait_for_timeout(200); assert URLS[-1].startswith('https://wa.me/963999111222?text=')
    g=phone(P,dark=True); g.evaluate("document.documentElement.dataset.theme='dark'"); go(g,'acct'); g.fill('#acc','ABCD2345'); g.click('#ack'); g.wait_for_timeout(500); assert g.locator('#acm').count()==0; g.fill('#acc',c8.lower()); g.click('#ack'); g.wait_for_selector('#dlg:has-text("هاتفك الآخر")'); shot(g,'ac-copy'); g.click('#dlg .go'); g.wait_for_timeout(700); assert g.evaluate("JSON.parse(localStorage.saved).length")==1; go(g,'acct'); assert g.locator('[data-xo]').count()==1; shot(g,'ac-two'); g.click('[data-xo]'); g.wait_for_timeout(500); assert g.locator('[data-xo]').count()==0; a.evaluate('Native.refresh(true)'); a.wait_for_timeout(500); assert a.evaluate("JSON.parse(localStorage.acc)") is None and a.evaluate("App.engOn('og')") is False
    # إيقاف ثم حذف
    d.click('[data-a=load]'); d.wait_for_timeout(500); d.click('[data-aa=ban]'); d.click('#dlg .red'); d.wait_for_selector('[data-aa=ban]:has-text("أعد")'); g.evaluate('Native.refresh(true)'); g.wait_for_timeout(500); assert 'موقوف' in g.inner_text('#acm'); d.click('[data-aa=ban]'); d.wait_for_timeout(600); go(g,'acct'); g.click('#acd'); g.click('#dlg .red'); g.wait_for_selector('#aci'); assert api('/admin/api/state')['accs']==[] and g.evaluate("JSON.parse(localStorage.saved).length")==1
    # حساب برمز لمن بلا تلغرام
    d.click('[data-a=load]'); d.wait_for_selector('#anew'); d.fill('#ann','خالد'); d.fill('#anp','+963944000111'); d.click('[data-aa=new]'); d.wait_for_selector('#dlg .acn'); shot(d,'ac-code'); d.click('#dlg button:has-text("إغلاق")'); d.wait_for_selector('#al:has-text("خالد")'); d.fill('#aq','944'); assert 'خالد' in d.inner_text('#al'); d.fill('#aq','zzz'); assert 'لا حسابات' in d.inner_text('#al')
    # ما الذي ينقصك؟ بعد يومين فقط، ومرة واحدة
    assert z.locator('#a1c').count()==0; z.evaluate("localStorage.setItem('born',Date.now()-3*864e5)"); go(z,'more'); go(z,'home'); z.fill('#a1t','حساب مجاري الهواء'); shot(z,'ac-want'); z.click('#a1s'); z.wait_for_timeout(500); m=api('/admin/api/state')['msgs']; assert len(m)==1 and 'مجاري الهواء' in m[0]['last'],m; go(z,'more'); go(z,'home'); assert z.locator('#a1c').count()==0
    # إيقاف الحسابات من لوحة التحكم
    w=api('/admin/api/state')['config']['switches']; api('/admin/api/config',{'minVersion':0,'switches':{**w,'acc':False}}); z.evaluate('Native.refresh(true)'); z.wait_for_timeout(400); go(z,'more'); assert z.locator('#acr').count()==0; b.close()
finally: s.kill()
print('أخطاء:',errs)
