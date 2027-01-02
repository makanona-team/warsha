# متى يُطلب الحساب، والدخول بغوغل، مع السيرفر الحقيقي محلياً: python3 tests/gate.py <مجلد الصور>
import base64,html as H_,urllib.parse as Q
_s=open('tests/acct.py').read(); _s=_s[:_s.index('\ntry:\n  with sync_playwright')].replace('8791','8793').replace("'TG':'7:abc'","'TG':'7:abc','GG':'1'"); exec(_s)
def google(n,sub='12345678',em='huda@gmail.com',nm='هدى'):
    r=U.urlopen(B+'/g/'+n); t=r.read().decode(); ck=r.headers['set-cookie'].split(';')[0]; u=H_.unescape(re.search(r'class="b" href="([^"]+)"',t)[1]); q=dict(Q.parse_qsl(Q.urlparse(u).query)); assert q['scope']=='openid email profile'
    c=base64.urlsafe_b64encode(json.dumps({'aud':'gid','iss':'https://accounts.google.com','exp':time.time()+99,'nonce':q['nonce'],'sub':sub,'email':em,'email_verified':True,'name':nm}).encode()).decode().rstrip('=')
    return t,U.urlopen(U.Request(B+'/g/cb?'+Q.urlencode({'code':c,'state':q['state']}),headers={'cookie':ck})).read().decode()
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def phone(dev,adm=False,w=360,**k):
        c=b.new_context(viewport={'width':w,'height':760},is_mobile=True,has_touch=True,reduced_motion='reduce'); c.expose_function('br',bridge); c.add_init_script(mock(dev,adm)+''.join(f"if(!localStorage.getItem('{a}'))localStorage.setItem('{a}','{v}');" for a,v in k.items())); g=c.new_page(); g.on('pageerror',lambda e:errs.append(f'{dev}: {e}')); g.goto(APP); g.wait_for_timeout(900); g.evaluate('Native.refresh(true)'); g.wait_for_timeout(400); return g
    def shot(g,n):
        g.wait_for_timeout(250); assert g.evaluate('document.documentElement.scrollWidth<=innerWidth'),n; g.screenshot(path=f'{out}/{n}.png',full_page=True)
    def go(g,h): g.evaluate("h=>{location.hash=h}",h); g.wait_for_timeout(450)
    at=lambda g:g.evaluate('location.hash.slice(1)'); ask=lambda g:g.locator('#dlg:has-text("ادخل مجاناً")').count()
    # مطفأة: كل شيء مفتوح
    a=phone('gate-aaaa-1'); [go(a,h) for h in ('qz-day',)]; assert at(a)=='qz-day' and not ask(a)
    d=phone('gate-admin-1',True); go(d,'admin'); d.wait_for_selector('#srs'); d.click('[data-tb=acc]'); d.click('[data-aa=bind]'); d.wait_for_selector('#abot:has-text("تلغرام يعمل")'); assert 'غوغل يعمل' in d.inner_text('#abot') and 'لا يُطلب' in d.inner_text('#agate .v'); d.click('[data-gm=feat]'); shot(d,'gt-admin'); d.click('[data-gm=all]'); assert 'يخسر كثيراً' in d.inner_text('#agate'); d.click('[data-gm=feat]'); d.click('[data-aa=gate]'); d.click('#dlg .go'); d.wait_for_selector('#agate .v.ok')
    go(d,'home'); d.evaluate('Native.refresh(true)'); d.wait_for_timeout(400); go(d,'qz-day'); assert at(d)=='qz-day' # هاتف المطوّر لا يُطلب منه
    # من كان عنده التطبيق: أسبوع مهلة مع سطر
    a.evaluate('Native.refresh(true)'); a.wait_for_timeout(400); go(a,'home'); assert 'حساباً مجانياً' in a.inner_text('#gln'); shot(a,'gt-grace'); go(a,'qz-rank'); assert at(a)=='qz-rank' and not ask(a); go(a,'home'); a.click('#glx'); go(a,'more'); go(a,'home'); assert a.locator('#gln').count()==0
    # جديد: مفتوح ما يجب أن يبقى مفتوحاً
    g=phone('gate-bbbb-1',born=str(int(time.time()*1000)+60000)); assert g.locator('#gln').count()==0
    for h in ('t-ppow','fix','fx-psuc','forms','dict','road','l-'+g.evaluate('Road.units[1].L[0].id'),'quiz','qz-all','scene','saved','c-flow','fk','sm','gm','msg','privacy'):
        go(g,h); [g.wait_for_timeout(250) for _ in range(12) if at(g)!=h]; assert at(g)==h and not ask(g),(h,at(g),ask(g),g.inner_text('#dlg')[:200] if g.locator('#dlg').count() else '')
    for h in ('fk-pump','sm-pump'): go(g,h); assert at(g)==h and not ask(g),h
    go(g,'home'); go(g,'fk-pump'); assert at(g)=='fk-pump' and not ask(g); go(g,'fk-ro'); assert ask(g)==1 and at(g)=='fk-pump'; shot(g,'gt-ask'); g.click('#dlg button:has-text("ليس الآن")')
    L=g.evaluate("[Road.units[0].L[1].id,Road.units[3].L[0].id,Road.units[3].L[2].id]"); go(g,'road'); go(g,'l-'+L[1]); assert at(g)=='l-'+L[1]; go(g,'l-'+L[2]); assert ask(g)==1; g.click('#dlg button:has-text("ليس الآن")'); g.evaluate("i=>{const r=JSON.parse(localStorage.road||'{}');r[i]=2;localStorage.road=JSON.stringify(r)}",L[0])
    go(g,'t-ppow'); g.click('#rp'); g.wait_for_timeout(500); assert ask(g)==1 and at(g)=='t-ppow' and g.evaluate("JSON.parse(localStorage.gto)")=='t-ppow'; g.click('#dlg button:has-text("ليس الآن")'); go(g,'home'); go(g,'qz-day'); assert ask(g)==1 and at(g)=='home'
    # الدخول بغوغل ثم العودة إلى التحدي نفسه
    g.click('#dlg .go'); g.wait_for_timeout(500); assert at(g)=='acct' and 'تحدي اليوم' in g.inner_text('#acy') and g.locator('[data-in]').count()==2; shot(g,'gt-in'); g.click('[data-in=g]'); g.wait_for_selector('#acw:has-text("غوغل")'); shot(g,'gt-wait'); c4=g.inner_text('.acn'); g.click('#acg'); g.wait_for_timeout(200); t1,t2=google(URLS[-1].rsplit('/',1)[1]); assert c4 in t1 and 'تم إنشاء حسابك' in t2
    g.wait_for_function("location.hash=='#qz-day'",timeout=9000); g.wait_for_timeout(400); assert not ask(g); go(g,'fk-ro'); assert at(g)=='fk-ro'; go(g,'acct'); t=g.inner_text('#acm'); assert 'هدى' in t and 'hu•••@gmail.com' in t and 'وثّق رقمك' in t,t; shot(g,'gt-me')
    # يضيف تلغرام إلى الحساب نفسه
    g.click('#acm [data-in=t]'); g.wait_for_selector('#acw:has-text("تلغرام")'); g.click('#acg'); g.wait_for_timeout(200); n=URLS[-1].split('start=')[1]; tg(9,{'text':'/start '+n}); tg(9,{'contact':{'phone_number':'963911222333','user_id':9}}); g.wait_for_selector('#acm:has-text("موثّق")',timeout=9000); assert g.locator('#acm [data-in]').count()==0 and len(api('/admin/api/state')['accs'])==1
    # لكل شيء، وبعد مهلة
    api('/admin/api/acc',{'op':'gate','m':'all'}); z=phone('gate-cccc-1',born=str(int(time.time()*1000)+60000)); assert at(z)=='acct' or (go(z,'t-ppow') or at(z)=='acct'),at(z); go(z,'home'); assert at(z)=='acct'; go(z,'more'); assert at(z)=='more'; go(z,'t-ppow'); assert at(z)=='acct' and z.is_visible('#acy'); shot(z,'gt-all')
    api('/admin/api/acc',{'op':'gate','m':'late','d':3}); z.evaluate('Native.refresh(true)'); z.wait_for_timeout(400); go(z,'t-ppow'); assert at(z)=='t-ppow'; y=phone('gate-eeee-1',born=str(int(time.time()*1000)-4*86400000)); y.evaluate("()=>{const c=JSON.parse(localStorage.T_cfg);c.gate.t=1;App.onNative('config',JSON.stringify(c))}"); go(y,'c-flow'); assert at(y)=='acct',at(y)
    # صفحتا غوغل والعودة كما يراهما الناس
    k=json.loads(req('/acc',{'a':'start','v':'g','id':'gate-dddd-1','model':'Samsung Galaxy A54'})[1]); z.goto(B+'/g/'+k['n']); shot(z,'gt-gpage'); z.goto(B+'/back'); shot(z,'gt-back'); b.close()
finally: s.kill()
print('أخطاء:',errs)
