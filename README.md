# ibraq-perfume-mini-sets-pricing

The IBRAQ By Nourhan catalogue, in English and Arabic: 45 items (perfumes and body mists), 5 sets of 3, and ordering on WhatsApp.

## What is here

| Folder | What it holds |
| --- | --- |
| `cat/` | The catalogue page (`index.html`) and its pictures. `img/` is English, `img/ar/` is Arabic, `img/tile/` has the small bottle pictures that phones show two per row. |
| `ar/post/` | The pictures with the price on them, for posting. `ar/post/ar/` is Arabic. |
| `ar/items.json` | The list of perfumes, with the Arabic names and notes. |
| `posters/` | The original poster designs that the pictures are made from. |
| `old-posters/` | The first posters, kept for reference. The catalogue does not use them. |
| `logo/` | The logo design and the WhatsApp profile picture made from it. |
| `scripts/` | The tools that make the pictures, build the Netlify copy and test the page. |

## Changing a price

Prices are in two places, and both must match:

1. `cat/index.html`: the price on the page and in the order.
2. `posters/project/<Name>.dc.html`: the price on the posting picture. Set prices are in `scripts/postsets.js`.

`python3 scripts/pricecheck.py posters` compares the 45 items in both places. It does not check the sets.

## Commands

Run these from this folder. They need Node with Playwright, and Python with Pillow for `logo.py` and `sheet39.py`.

```sh
python3 scripts/site.py                                      # Netlify copy: site/ibraqbynourhan.zip
for i in 0 1 2; do node scripts/pics.js "$PWD" "$PWD/posters" $i en; done      # catalogue pictures (en or ar)
node scripts/tiles.js "$PWD"                                          # small pictures for phones, the same for both languages
node scripts/setpics.js "$PWD" "$PWD/posters"                            # catalogue pictures of the sets
for i in 0 1 2; do node scripts/postpics.js "$PWD" "$PWD/posters" $i en; done  # posting pictures (en or ar)
node scripts/postsets.js "$PWD" "$PWD/posters"                           # posting pictures of the sets
python3 scripts/logo.py                                      # from logo/logo.png: lettering, link picture, WhatsApp profile picture
python3 scripts/packpost.py                                  # zips of the posting pictures
```

Tests, after running `site.py`:

```sh
node scripts/sitetest.js "$PWD/site/ibraqbynourhan"
node scripts/tiletest.js "$PWD/cat"
for t in settest formtest scenttest; do node scripts/$t.js "$PWD/cat" "$PWD/ar" cat; done
for t in cleantest acc toptest floattest uptest bandcheck headtest cattest; do node scripts/$t.js "$PWD"; done
node scripts/freetest.js "$PWD"                                      # free delivery from $70
node scripts/paytest.js "$PWD"                                       # cash, Whish or card
node scripts/shorttest.js "$PWD"                                     # Best sellers, Gifts and Under $20 shortcuts
```
