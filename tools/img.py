# يضع صورة مولّدة في مكانها: python3 tools/img.py e6=/path/a.png o1=/path/b.png ثم node tools/engidx.js. الهدف نحو 65 كيلوبايت للصورة
import sys, os
from PIL import Image
I = os.path.join(os.path.dirname(__file__), '../app/src/main/assets/www/img/')
for a in sys.argv[1:]:
    k, f = a.split('=', 1); src = Image.open(f).convert('RGB'); w, h = src.size; r = 1.5
    if w / h > r: d = (w - h * r) / 2; src = src.crop((int(d), 0, int(w - d), h))
    else: d = (h - w / r) / 2; src = src.crop((0, int(d), w, int(h - d)))
    for W, q in ((960, 62), (960, 54), (960, 46), (840, 50), (840, 44), (750, 46), (750, 40)):
        p = I + k + '.webp'; src.resize((W, round(W / r)), Image.LANCZOS).save(p, quality=q, method=6)
        if os.path.getsize(p) < 68000: break
    print(k, W, q, os.path.getsize(p) // 1024, 'KB')
