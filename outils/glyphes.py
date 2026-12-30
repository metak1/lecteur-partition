"""Extrait de Bravura (SMuFL, licence OFL) les contours utiles au dessin des portées -> site/js/glyphes.js"""
import json, pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
R = pathlib.Path(__file__).parent.parent; f = TTFont(R / 'tests/bravura.otf'); c = f.getBestCmap(); gs = f.getGlyphSet()
G = dict(accolade=0xE000, cleSol=0xE050, cleFa=0xE062, ronde=0xE0A2, blanche=0xE0A3, noire=0xE0A4, point=0xE1E7, croH=0xE240, croB=0xE241, dcroH=0xE242, dcroB=0xE243, b=0xE260, n=0xE261, d=0xE262,
         accent=0xE4A0, staccato=0xE4A2, orgue=0xE4C0, s1=0xE4E3, s2=0xE4E4, s4=0xE4E5, s8=0xE4E6, s16=0xE4E7, ottava=0xE511, p=0xE520, pp=0xE52B, mp=0xE52C, mf=0xE52D, f=0xE522, ff=0xE52F, **{f'c{i}': 0xE080 + i for i in range(10)}, mesureC=0xE08A)
out = {}
for k, u in G.items():  # unité : interligne ; y vers le bas
    p = SVGPathPen(gs, ntos=lambda v: f'{v:.3f}'.rstrip('0').rstrip('.')); gs[c[u]].draw(TransformPen(p, (.004, 0, 0, -.004, 0, 0))); out[k] = p.getCommands()
(R / 'site/js/glyphes.js').write_text('// Contours tirés de Bravura, © Steinberg Media Technologies GmbH, licence SIL OFL 1.1. Produit par outils/glyphes.py.\nexport const GLYPHES = ' + json.dumps(out) + ';\n', encoding='utf8')
