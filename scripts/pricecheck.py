import re,json,sys,html
A=sys.argv[1]; s=open('cat/index.html').read(); bad=0
for x in json.load(open('ar/items.json')):
    m=re.search(r"\['"+x[0]+r"', '[^']*', \[(.*?)\]",s)[1]
    page=[int(v) for v in re.findall(r', (\d+)',re.sub(r"'[^']*'","'z'",m))]; sizes=re.findall(r'(\d+ mL)',m)
    d=open(f'{A}/project/{x[1]}.dc.html').read(); d=re.sub(r'<[^>]+>','|',html.unescape(d[d.index('bottom: 0; height'):d.index('</x-dc>')]))
    pic=[int(v) for v in re.findall(r'\|\$(\d+)\|',d)]; ps=re.findall(r'(\d+ mL)',d)
    if pic[:len(page)]!=page or (ps and ps!=sizes): bad+=1; print('DIFF',x[0],page,pic,sizes,ps)
print(len(json.load(open('ar/items.json'))),'checked, differences:',bad)
