# كل طريق يصل منه خطأ يجب أن يُسجَّل بسببه ومكانه، من صفحة محفوظة كما في الهاتف: python3 tests/trap.py
import sys
from playwright.sync_api import sync_playwright
U='file:///home/claude/warsha/app/src/main/assets/www/index.html'
src=open('tests/ui.py').read(); import subprocess; ns={'subprocess':subprocess}; exec(src[src.index('STATE='):src.index('with sync_playwright')],ns)
open('/tmp/bad.js','w').write("""
window.bad=n=>{ const o=null; o['x'+n].y=1; };
window.go={ timer:()=>setTimeout(()=>bad(1),0), raf:()=>requestAnimationFrame(()=>bad(2)), listen:()=>{const b=document.createElement('i');b.addEventListener('click',()=>bad(3));b.click()}, prop:()=>{const b=document.createElement('button');document.body.append(b);b.id='zz';b.onclick=()=>bad(4);b.click();b.remove()}, view:()=>{const v=document.getElementById('view'),o=v.onclick;v.onclick=()=>bad(5);v.click();v.onclick=o}, twice:()=>{setTimeout(()=>bad(1),0);setTimeout(()=>bad(1),0)}, native:()=>App.onNative('rank',{}) };
""")
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(); g.add_init_script(ns['MOCK']); g.add_init_script("addEventListener('DOMContentLoaded',()=>{window.J=[];Native.jsError=s=>J.push(s);const s=document.createElement('script');s.src='file:///tmp/bad.js';document.head.append(s)})")
    g.goto(U); g.wait_for_timeout(900); assert g.evaluate('J.length')==0, g.evaluate('J')
    for k,n in (('timer',1),('raf',2),('listen',3),('prop',4),('view',5)):
        g.evaluate('k=>{J.length=0;go[k]()}',k); g.wait_for_timeout(150); J=g.evaluate('J'); assert len(J)==1 and f"reading 'x{n}'" in J[0] and 'bad.js:' in J[0] and '· الصفحة:' in J[0] and 'Script error' not in J[0] and 'file://' not in J[0],(k,J)
    print(J[0]); g.evaluate('J.length=0;go.twice()'); g.wait_for_timeout(100); assert g.evaluate('J.length')==0 # المكرر لا يُرسل ثانية
    # القارئ يحصل على الدالة الأصلية، والإزالة تعمل
    assert g.evaluate("()=>{const e=document.createElement('p'),f=()=>{window.K=(window.K||0)+1};e.onclick=f;const a=e.onclick===f;e.onclick=null;e.click();e.addEventListener('click',f);e.removeEventListener('click',f);e.click();e.addEventListener('click',f,{once:true});e.click();e.click();return a&&window.K===1}")
    g.evaluate("location.hash='quiz'"); g.wait_for_timeout(200); g.evaluate("()=>{J.length=0;setTimeout(()=>{undefinedThing()},0)}"); g.wait_for_timeout(100); assert 'الصفحة: quiz، وقبلها: home' in g.evaluate('J[0]'),g.evaluate('J')
    g.evaluate("()=>{J.length=0;for(let i=0;i<40;i++)setTimeout(()=>{throw Error('n'+i)},0)}"); g.wait_for_timeout(200); assert g.evaluate('J.length')<=5 # سقف
    print('trap ✓'); b.close()
