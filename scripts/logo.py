# python3 logo.py: from logo/logo.png makes the page's gold lettering, the picture shown when the link is shared, and the WhatsApp profile picture.
from PIL import Image
import numpy as np
im = Image.open('logo/logo.png').convert('RGB'); a = np.asarray(im).astype(float)
PLUM = (44, 24, 54)
# Gold and white are bright in green, the purple silk is not, so green tells how solid each dot is.
solid = np.clip((a[..., 1] - 58) / 95, 0, 1)
ink = np.clip((a - (1 - solid[..., None]) * np.array(PLUM)) / np.maximum(solid[..., None], .05), 0, 255)
def cut(box, hide=None):
    s = solid.copy()
    if hide is not None: s[hide] = 0
    return Image.fromarray(np.dstack([ink, s * 255]).astype('uint8'), 'RGBA').crop(box)
cut((385, 468, 1152, 712)).save('cat/img/logo.webp', quality=90, method=6)
im.crop((0, 70, 1536, 876)).resize((1200, 630), Image.LANCZOS).save('cat/img/share.jpg', quality=90)
# The bottle alone: without the circle around it, or the lettering.
Y, X = np.mgrid[0:im.height, 0:im.width]; slope = np.clip(Y - 185, 0, 75) * .5
bottle = cut((610, 125, 955, 472), ((Y < 308) & ((X < 664 + slope) | (X > 866 - slope))) | ((Y >= 308) & ((X < 616) | (X > 950))) | (Y > 470))
p = Image.new('RGB', (800, 800), PLUM); b = bottle.resize((540, round(540 * bottle.height / bottle.width)), Image.LANCZOS)
p.paste(b, ((800 - b.width) // 2 + 8, (800 - b.height) // 2 - 10), b); p.save('logo/whatsapp-profile.png')
