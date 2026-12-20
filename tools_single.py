# يجمع الواجهة في ملف HTML واحد يعمل بدون إنترنت: python3 tools_single.py <الملف الناتج>
import re,sys
d='app/src/main/assets/www/'; s=open(d+'index.html').read()
s=s.replace('<link rel="stylesheet" href="style.css">','<style>\n'+open(d+'style.css').read()+'</style>')
s=re.sub(r'<script src="([\w.]+)"></script>',lambda m:'<script>\n'+open(d+m[1]).read().replace('</script','<\\/script')+'</script>',s)
assert 'src="' not in s; open(sys.argv[1],'w').write(s)
