import json, os, re, shutil
SITE='https://ibraqbynourhan.netlify.app/'
o='site/ibraqbynourhan/'
os.makedirs(o+'img/ar',exist_ok=True); os.makedirs(o+'img/tile',exist_ok=True)
for x in json.load(open('ar/items.json')):
    for d in ('img/','img/ar/','img/tile/'):
        shutil.copy(f'cat/{d}{x[0]}.jpg',o+d)
import glob
for f in glob.glob('cat/img/set-*.jpg')+glob.glob('cat/img/ar/set-*.jpg'): shutil.copy(f,o+f[4:])
for f in ('hero.jpg','share.jpg','logo.webp'):
    shutil.copy('cat/img/'+f,o+'img/')
s=open('cat/index.html').read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a)
    s=s.replace(a,b)
s,n=re.subn(r'<meta name="claude:search"[^>]*>\n','',s); assert n==1
desc='Browse IBRAQ perfumes with prices, sizes and scent notes, and order on WhatsApp. All perfumes are original. جميع العطور أصلية'
sub('<link rel="artifact-thumbnail" href="img/share.jpg">',f'''<meta name="description" content="{desc}">
<link rel="canonical" href="{SITE}">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITE}">
<meta property="og:title" content="IBRAQ By Nourhan">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{SITE}img/share.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">''')
s,n=re.subn(r"  // claude\.ai shows this whole link.*\n  const wordsFor = .*\n","  const wordsFor = () => words[lang];\n",s); assert n==1
assert 'claude' not in s.lower(), re.findall(r'.{30}claude.{30}',s,re.I)
open(o+'index.html','w').write(s)
shutil.make_archive('site/ibraqbynourhan','zip','site/ibraqbynourhan')  # index.html must be at the top of the zip for Netlify
print('files',sum(len(f) for _,_,f in os.walk(o)),'zip MB',round(os.path.getsize('site/ibraqbynourhan.zip')/1e6,1))
