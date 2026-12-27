import json
from PIL import Image
n=[x[0] for x in json.load(open('ar/items.json'))]+['set-'+k for k in ('her','him','musk','tobacco3','diamond3','any-tobacco')]
for l,d in (('en',''),('ar','ar/')):
    for h in (0,1):
        part=n[h*23:(h+1)*23]; W=Image.new('RGB',(8*305,3*381),'grey')
        for i,x in enumerate(part): W.paste(Image.open(f'cat/img/{d}{x}.jpg').resize((300,375),Image.LANCZOS),((i%8)*305,(i//8)*381))
        W.save(f'ar/all-{l}{h}.png')
