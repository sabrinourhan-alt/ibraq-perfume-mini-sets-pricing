# Packs the posting pictures into one zip per language. Run from the repository folder.
import json, zipfile
names = [x[0] for x in json.load(open('ar/items.json'))]
sets = ['set-' + k for k in ('her', 'him', 'musk', 'tobacco3', 'diamond3', 'any-tobacco')]
for lang, folder in (('English', ''), ('Arabic', 'ar/')):
    out = f'ar/ibraq-pictures-with-prices-{lang}.zip'
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_STORED) as z:
        for i, n in enumerate(names, 1): z.write(f'ar/post/{folder}{n}.jpg', f'{lang}/{i:02d}-{n}.jpg')
        for i, n in enumerate(sets, 1): z.write(f'ar/post/{folder}{n}.jpg', f'{lang}/S{i}-{n}.jpg')
    print(out, len(names) + len(sets))
