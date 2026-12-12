# Zeichnet eigene 2D-Gesichts-Decals (transparente PNGs) fuer die Blockfiguren.
# Aufruf: python tools/faces.py [ZIELORDNER]   (Standard: assets/faces)
import os, sys
from PIL import Image, ImageDraw

SS = 2                    # Supersampling fuer glatte Kanten
N = 1024 * SS
INK = (20, 14, 12, 255)
WHITE = (255, 255, 255, 255)
MOUTH = (70, 12, 18, 255)
TONGUE = (225, 90, 120, 255)
TEAR = (120, 200, 255, 230)


def s(v):
    return int(v * SS)


def canvas():
    im = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def eye(d, cx, cy, rx, ry, px=0, py=0, pr=40, lid=0.0, outline=14):
    """Auge mit weisser Sklera, Pupille (px,py Versatz), optionalem Oberlid (0..1)."""
    box = [s(cx - rx), s(cy - ry), s(cx + rx), s(cy + ry)]
    d.ellipse(box, fill=WHITE, outline=INK, width=s(outline))
    d.ellipse([s(cx + px - pr), s(cy + py - pr), s(cx + px + pr), s(cy + py + pr)], fill=INK)
    d.ellipse([s(cx + px - pr * 0.35 + pr * 0.3), s(cy + py - pr * 0.75), s(cx + px + pr * 0.35 + pr * 0.3), s(cy + py - pr * 0.05)], fill=WHITE)
    if lid > 0:  # Oberlid als Hautfarbe-freie Tuschefuellung (wirkt muede/fies)
        top = cy - ry
        d.rectangle([s(cx - rx - 4), s(top - 4), s(cx + rx + 4), s(top + 2 * ry * lid)], fill=(0, 0, 0, 0))
        d.line([s(cx - rx), s(top + 2 * ry * lid), s(cx + rx), s(top + 2 * ry * lid)], fill=INK, width=s(outline + 4))


def brow(d, x1, y1, x2, y2, w=34):
    d.line([s(x1), s(y1), s(x2), s(y2)], fill=INK, width=s(w))
    for x, y in ((x1, y1), (x2, y2)):
        d.ellipse([s(x - w / 2), s(y - w / 2), s(x + w / 2), s(y + w / 2)], fill=INK)


def mouth_layer(im, shape, box, inner):
    """Mund: dunkle Fuellung, Zaehne/Zunge (inner(d)) auf die Mundform zugeschnitten, Kontur drueber."""
    mask = Image.new('L', im.size, 0); md = ImageDraw.Draw(mask)
    lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
    if shape == 'ellipse':
        md.ellipse(box, fill=255); ld.ellipse(box, fill=MOUTH)
    else:
        md.chord(box, 0, 180, fill=255); ld.chord(box, 0, 180, fill=MOUTH)
    inner(ld)
    im.paste(lay, (0, 0), mask)
    d = ImageDraw.Draw(im)
    if shape == 'ellipse':
        d.ellipse(box, outline=INK, width=s(18))
    else:
        d.chord(box, 0, 180, outline=INK, width=s(18))


def scream():
    im, d = canvas()
    eye(d, 330, 400, 125, 140, pr=22, outline=16)
    eye(d, 694, 400, 125, 140, pr=22, outline=16)
    brow(d, 200, 210, 420, 250); brow(d, 604, 250, 824, 210)
    # weit aufgerissener Mund mit Zaehnen und Zunge
    def inner(ld):
        ld.rectangle([s(300), s(540), s(724), s(625)], fill=WHITE)
        ld.ellipse([s(400), s(790), s(624), s(960)], fill=TONGUE)
    mouth_layer(im, 'ellipse', [s(330), s(560), s(694), s(930)], inner)
    for x in (300, 724):  # Stresslinien
        d.line([s(x), s(560), s(x + (-40 if x < 512 else 40)), s(640)], fill=INK, width=s(12))
    return im


def smirk():
    im, d = canvas()
    # halb geschlossene, ueberhebliche Augen
    for cx in (330, 694):
        d.ellipse([s(cx - 110), s(370), s(cx + 110), s(500)], fill=WHITE, outline=INK, width=s(14))
        d.ellipse([s(cx - 10), s(400), s(cx + 50), s(470)], fill=INK)
        d.rectangle([s(cx - 120), s(340), s(cx + 120), s(420)], fill=(0, 0, 0, 0))
        d.line([s(cx - 112), s(420), s(cx + 112), s(420)], fill=INK, width=s(20))
    brow(d, 220, 300, 430, 330); brow(d, 600, 320, 820, 270)
    # schiefes Grinsen
    d.arc([s(330), s(500), s(760), s(800)], 15, 150, fill=INK, width=s(22))
    d.line([s(735), s(640), s(780), s(600)], fill=INK, width=s(18))
    return im


def shock():
    im, d = canvas()
    eye(d, 330, 420, 140, 150, pr=18, outline=16)
    eye(d, 694, 420, 140, 150, pr=18, outline=16)
    brow(d, 190, 200, 430, 190); brow(d, 594, 190, 834, 200)
    d.ellipse([s(455), s(680), s(570), s(840)], fill=MOUTH, outline=INK, width=s(16))
    return im


def happy():
    im, d = canvas()
    for cx in (330, 694):  # geschlossene, lachende Augen
        d.arc([s(cx - 100), s(360), s(cx + 100), s(520)], 200, 340, fill=INK, width=s(26))
    brow(d, 230, 270, 420, 250); brow(d, 604, 250, 794, 270)
    def inner(ld):
        ld.rectangle([s(300), s(680), s(724), s(740)], fill=WHITE)
        ld.ellipse([s(420), s(760), s(604), s(900)], fill=TONGUE)
    mouth_layer(im, 'chord', [s(300), s(520), s(724), s(860)], inner)
    return im


def cry():
    im = scream(); d = ImageDraw.Draw(im)
    for cx in (330, 694):
        d.polygon([(s(cx - 40), s(520)), (s(cx + 40), s(520)), (s(cx + 30), s(980)), (s(cx - 30), s(980))], fill=TEAR)
    return im


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'assets', 'faces')
    os.makedirs(out, exist_ok=True)
    for name, fn in (('scream', scream), ('smirk', smirk), ('shock', shock), ('happy', happy), ('cry', cry)):
        fn().resize((1024, 1024), Image.LANCZOS).save(os.path.join(out, name + '.png'))
        print('ok', name)
