# كل أسئلة الجزء الملون: لا لون إلا الأحمر، ومساحته مرئية
import sys,io,numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
import os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
eng=os.environ.get('ENG',''); MK=''
if eng: import subprocess; os.chdir(root); u=open('tests/ui.py').read(); ns={'subprocess':subprocess}; exec(u[u.index('STATE='):u.index('with sync_playwright')],ns); MK=ns['MOCK']+';'
with sync_playwright() as p:
    b=p.chromium.launch(); tot=0; bad=[]; small=[]
    for th in ('light','dark'):
        pg=b.new_page(viewport={'width':1480,'height':1000},color_scheme=th); eng and pg.add_init_script(MK+"window.ADM=1;localStorage.setItem('wel','1');localStorage.setItem('trm','1');localStorage.setItem('eng',JSON.stringify('"+eng+"'))"); pg.goto(f'file://{root}/app/src/main/assets/www/index.html'); pg.wait_for_timeout(1000)
        assert not eng or pg.evaluate('Eng.id')==eng; ids=pg.evaluate("Quiz.T.filter(t=>t.id.startsWith('d_')).map(t=>t.id)"); n=len(ids)
        for k in range(0,n,32):
            L=ids[k:k+32]
            pg.evaluate("""L=>{document.body.innerHTML='<div id=S style="display:grid;grid-template-columns:repeat(4,360px);gap:10px;background:'+(document.documentElement.dataset.theme=='dark'?'#121316':'#fff')+'">'+L.map(i=>'<div style="height:150px;overflow:hidden">'+Play.pic(Quiz.make(i,5))+'</div>').join('')+'</div>';document.body.style.overflow='visible'}""",L)
            im=np.array(Image.open(io.BytesIO(pg.locator('#S').screenshot())).convert('RGB')).astype(int)
            if len(sys.argv)>1: Image.fromarray(im.astype('uint8')).save(f'{sys.argv[1]}/mono_{th}_{k//32}.png')
            for i,d in enumerate(L):
                y,x=(i//4)*160,(3-i%4)*370; a=im[y:y+150,x:x+360]; r,g,bl=a[...,0],a[...,1],a[...,2]; sat=a.max(2)-a.min(2)
                red=(sat>60)&(r>g+40)&(r>bl+40); oth=(sat>45)&~((r>g+25)&(r>bl+25)); tot+=1
                if oth.sum()>3: bad.append((th,d,int(oth.sum())))
                if red.sum()<55: small.append((th,d,int(red.sum())))
    print(tot,'رسم. لون زائد:',len(bad),bad[:12],'أحمر صغير:',len(small),small[:40]); b.close(); sys.exit(1 if bad or small else 0)
