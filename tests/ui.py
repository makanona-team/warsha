# فحص الواجهة في متصفح: python3 tests/ui.py <مجلد الصور>
import sys,json
from playwright.sync_api import sync_playwright
out=sys.argv[1]; W=int(sys.argv[2]) if len(sys.argv)>2 else 390; dark=len(sys.argv)>3
MOCK='''window.calls=[];window.Native=new Proxy({info:()=>JSON.stringify({vc:1,vn:"1.0",night:matchMedia("(prefers-color-scheme:dark)").matches}),config:()=>"{}",batteryOk:()=>false,notifOk:()=>true,isAdmin:()=>!!window.ADM},{get:(t,k)=>t[k]||((...a)=>{calls.push([k,...a])})});'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':W,'height':800},color_scheme='dark' if dark else 'light',reduced_motion='reduce',has_touch=True,is_mobile=True)
    c.add_init_script(MOCK); pg=c.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto('file:///home/claude/warsha/app/src/main/assets/www/index.html'); pg.wait_for_timeout(900)
    def shot(n,full=True):
        w=pg.evaluate('document.documentElement.scrollWidth'); 
        if w>W: errs.append(f'عرض زائد {n}: {w}')
        pg.screenshot(path=f'{out}/{n}.png',full_page=full)
    def nav(h): pg.evaluate('h=>{location.hash=h}',h); pg.wait_for_timeout(250)
    shot('00home',False)
    pg.click('#sync'); assert pg.evaluate("calls.some(c=>c[0]=='refresh'&&c[1]===true)"); pg.evaluate('App.onNative("checked","ok")'); assert 'هي الأحدث' in pg.inner_text('#toast'); assert 'فراس الموسى' in pg.inner_text('#deck'); pg.wait_for_timeout(2900)
    for i in (3,8,9): pg.evaluate('i=>__dbg.set(i,4)',i); pg.wait_for_timeout(600); shot(f'0{i}scene',False)
    nav('tools'); shot('10tools')
    for t in 'drive shaft key bearing fits bend tdh ppow npsh popt paff ptest motor cable energy'.split():
        nav('t-'+t); shot('20'+t)
        pg.click('#r2 summary'); pg.click('#rp'); pg.wait_for_timeout(200); shot('30rep-'+t); nav('t-'+t)
    # إدخال خاطئ ثم عربي
    nav('t-drive'); pg.fill('#f-P',''); assert pg.is_visible('#f-P-e'); pg.fill('#f-P','٧٫٥'); assert '49.4' in pg.inner_text('#r2') or '49' in pg.inner_text('#r2'); 
    pg.click('[data-add]'); assert pg.locator('.it').count()==3; pg.click('[data-del="st.2"]'); assert pg.locator('.it').count()==2
    pg.click('#sv'); pg.fill('#nm','سير <b>1'); pg.click('#dlg .go'); pg.click('#rs'); pg.click('#dlg .go'); assert pg.input_value('#f-P')=='5.5'
    nav('saved'); shot('40saved'); pg.click('[data-o]'); pg.wait_for_timeout(200); assert pg.input_value('#f-P')=='٧٫٥'
    nav('t-fits'); pg.select_option('#f-adv','press'); assert 'H7/p6' in pg.inner_text('#r1'); pg.select_option('#f-s','n'); assert pg.input_value('#f-adv')=='own'
    nav('t-bend'); pg.select_option('#f-pr','hat'); assert pg.locator('.it').count()==5; pg.fill('#f-lg-0-l','30'); assert pg.input_value('#f-pr')=='own'
    nav('t-tdh'); pg.fill('#f-Q','60'); H=pg.inner_text('#r1 .big strong').split()[0]; pg.click('[data-nx="0"]'); pg.wait_for_timeout(250); assert pg.input_value('#f-Q')=='60' and abs(float(pg.input_value('#f-H'))-float(H))<.1; pg.click('[data-nx="0"]'); pg.wait_for_timeout(250); assert pg.evaluate('location.hash')=='#t-motor'; pg.click('[data-nx="0"]'); pg.wait_for_timeout(250); assert pg.evaluate('location.hash')=='#t-cable'
    nav('t-popt'); pg.select_option('#f-arr','p'); assert 'ضعف' in pg.inner_text('#r1'); pg.click('[data-del="pt.3"]'); assert pg.locator('.it').count()==3
    nav('t-npsh'); pg.fill('#f-z','-9'); assert 'ستتكهف' in pg.inner_text('#r1'); shot('21npsh-bad')
    for t in ('vernier','micro'):
        nav('t-'+t); shot('50'+t)
        pg.click('[data-v=hard]'); pg.fill('#ans','3'); pg.click('#ck'); pg.wait_for_timeout(100); shot('51'+t+'-ans'); pg.click('#nx')
        pg.click('#zm'); shot('52'+t+'-zoom',False); pg.click('#zm'); pg.click('[data-v=explore]'); b0=pg.inner_text('#sum'); bx=pg.locator('#scr').bounding_box()
        pg.mouse.move(bx['x']+100,bx['y']+60); pg.mouse.down(); pg.mouse.move(bx['x']+160,bx['y']+62,steps=4); pg.mouse.up(); assert pg.inner_text('#sum')!=b0; shot('53'+t+'-exp')
        pg.click('[data-v=practice]'); pg.click('#xm')
        for i in range(10): pg.fill('#ans','5'); pg.click('#ck')
        pg.wait_for_timeout(100); assert 'نتيجة الاختبار' in pg.inner_text('#dlg'); pg.click('#dlg .go')
    nav('more'); shot('60more'); nav('report')
    cfg={'latestVersion':2,'latestName':'1.1','minVersion':0,'whatsNew':'تحسينات','announcements':[{'id':'a','title':'أهلاً','body':'نص <script>','ts':1790000000000,'url':'https://x.y'}],'switches':{'tool_key':False}}
    pg.evaluate('c=>App.onNative("config",JSON.stringify(c))',cfg); nav('home'); pg.wait_for_timeout(400); shot('70update',False); assert pg.is_visible('#up') and pg.inner_text('#unread')=='2' and pg.is_visible('#updot'); pg.click('#sync'); assert pg.evaluate("calls.some(c=>c[0]=='update')"); pg.evaluate('calls.length=0')
    nav('tools'); assert 'الخوابير' not in pg.inner_text('#view'); nav('t-key'); assert 'متوقفة' in pg.inner_text('#view'); nav('news'); shot('71news'); assert 'متوفر إصدار 1.1' in pg.inner_text('#view'); pg.evaluate('window.ADM=1'); nav('more'); pg.click('#mw'); assert 'للمطوّر' in pg.inner_text('#dlg'); pg.click('#dlg .go'); pg.evaluate('window.ADM=0'); pg.fill('#pn','فراس'); pg.click('#mg'); assert 'يومين' in pg.inner_text('#dlg'); pg.evaluate('App.back()'); nav('home'); assert 'مرحباً فراس' in pg.inner_text('#hi')
    cfg['minVersion']=2; pg.evaluate('c=>App.onNative("config",JSON.stringify(c))',cfg); assert pg.is_visible('#dlg'); pg.evaluate("App.back()"); nav('tools'); assert pg.is_visible('#dlg'); shot('72force',False)
    pg.click('#dlg .go'); assert pg.evaluate("calls.some(c=>c[0]=='update')"); pg.evaluate('App.onNative("dl","40")'); pg.evaluate('App.onNative("dlfail","x")'); pg.click('text=إغلاق'); pg.wait_for_timeout(100); assert pg.is_visible('#dlg')
    print('أخطاء:',[e for e in errs]); b.close()
