"""Icônes de l'appli : site/icones/.  python outils/icones.py"""
import pathlib
from PIL import Image, ImageDraw
D = pathlib.Path(__file__).parent.parent / 'site/icones'; D.mkdir(exist_ok=True); N = 2048; k = N / 100; I = Image.new('RGB', (N, N), '#171b1e'); d = ImageDraw.Draw(I)
R = lambda x0, y0, x1, y1, c: d.rectangle([x0 * k, y0 * k, x1 * k, y1 * k], fill=c)
R(0, 62, 100, 65, '#7d2233'); R(0, 65, 100, 100, '#fbfbf8')
for x in (20, 40, 60, 80): R(x - .4, 65, x + .4, 100, '#9aa1a5')
for x in (20, 40, 80): R(x - 5.5, 65, x + 5.5, 84, '#171b1e')
R(60.4, 65, 79.6, 100, '#dba63f'); R(74.5, 65, 85.5, 84, '#171b1e')
R(40, 15, 43, 47, '#fff'); R(63, 15, 66, 47, '#fff'); R(40, 13, 66, 20, '#fff')
for x in (36.2, 59.2): # têtes de notes
    e = Image.new('L', (int(17 * k), int(17 * k)), 0); ImageDraw.Draw(e).ellipse([1 * k, 3 * k, 16 * k, 14 * k], fill=255); e = e.rotate(20, Image.BICUBIC); I.paste('#fff', (int((x - 8.5) * k), int((47 - 8.5) * k)), e)
for n in (180, 192, 512): I.resize((n, n), Image.LANCZOS).save(D / f'{n}.png', optimize=True)
