# تقرير كل أداة بالإنكليزية في المتصفح: python3 tests/en.py <مجلد الصور>
import os,sys,subprocess,re
from playwright.sync_api import sync_playwright
out=sys.argv[1]; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root); src=open('tests/ui.py').read(); ns={'subprocess':subprocess}; exec(src[src.index('STATE='):src.index('with sync_playwright')],ns)
errs=[]; n=0
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); c.add_init_script("if(!localStorage.wel){localStorage.setItem('wel','1');localStorage.setItem('trm','1');localStorage.setItem('prof','{\"name\":\"فراس\",\"org\":\"ACME\"}');localStorage.setItem('tour','{\"home\":{\"done\":1},\"tool\":{\"done\":1}}')}"); c.add_init_script(ns['MOCK']); c.add_init_script('window.ADM=1'); g=c.new_page(); g.on('pageerror',lambda x:errs.append(str(x))); g.goto('file://'+root+'/app/src/main/assets/www/index.html'); g.wait_for_timeout(1200)
    for e in ('me','el','og'):
        if g.evaluate('Eng.id')!=e: g.evaluate(f"Eng.go('{e}','home')"); g.wait_for_timeout(1800)
        for t in g.evaluate('Calc.tools.filter(t=>t.calc&&EN.has(t.id)).map(t=>t.id)'):
            g.evaluate(f"location.hash='t-{t}'"); g.wait_for_timeout(250); g.evaluate("location.hash='report'"); g.wait_for_timeout(250)
            if g.locator('#enb').count()==0: errs.append((e,t,'لا زر')); continue
            if g.locator('#enb [aria-pressed=true]').get_attribute('data-en')=='0': g.click('[data-en="1"]')
            g.wait_for_function("document.querySelector('.sheet').lang==='en'"); g.wait_for_timeout(60); x=g.evaluate("(()=>{const s=document.querySelector('.sheet').cloneNode(true);['oe','oj','oo'].forEach(i=>{const q=s.querySelector('#'+i);if(q)q.textContent=''});s.querySelectorAll('style').forEach(x=>x.remove());return s.textContent})()"); a=re.findall(r'[\u0600-\u06ff][\u0600-\u06ff ]*',x)
            if a: errs.append((e,t,a[:6]))
            w=g.evaluate("[...document.querySelectorAll('.sheet svg text')].filter(q=>{const s=q.closest('svg').getBoundingClientRect(),r=q.getBoundingClientRect();return r.width&&(r.left<s.left-2||r.right>s.right+2)}).map(q=>q.textContent)")
            if w: print('خارج الرسم',e,t,w)
            if g.evaluate('document.documentElement.scrollWidth')>390: errs.append((e,t,'عرض'))
            if e=='me': g.locator('.sheet').screenshot(path=f'{out}/{t}.png')
            n+=1
    g.click('[data-en="0"]'); assert g.locator('.sheet').get_attribute('lang') is None; g.evaluate("App.onNative('config',JSON.stringify({switches:{enrep:false}}))"); b.close()
print(n,'تقريراً. أخطاء:',errs); sys.exit(bool(errs))
