"""Cahier de gammes, arpèges et cadences -> site/cours/technique.pdf.  python outils/technique.py"""
import pathlib, subprocess, sys, time, pymupdf
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).parent.parent; srv = subprocess.Popen([sys.executable, str(R / 'lancer.py'), '8127'], stdout=subprocess.DEVNULL); time.sleep(.6)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge'); g = b.new_page(); g.goto('http://127.0.0.1:8127/technique.html?papier=1'); g.wait_for_selector('html[data-pret]'); o = g.pdf(prefer_css_page_size=True, print_background=True, tagged=True); b.close()
finally: srv.terminate()
d = pymupdf.open(stream=o); toc = []
for i, pg in enumerate(d):
    pg.insert_text((51, pg.rect.height - 28), 'Gammes, arpèges et cadences', fontsize=8, color=(.4, .4, .4)); pg.insert_text((pg.rect.width - 80, pg.rect.height - 28), f'{i + 1} / {len(d)}', fontsize=8, color=(.4, .4, .4))
    for t in ('Gammes majeures', 'Gammes mineures harmoniques', 'Arpèges majeurs', 'Arpèges mineurs', 'Cadences majeures', 'Cadences mineures'):
        if t in pg.get_text().split('\n')[:3]: toc.append([1, t, i + 1])
d.set_toc(toc); d.set_metadata({'title': 'Gammes, arpèges et cadences'}); d.save(R / 'site/cours/technique.pdf', garbage=4, deflate=True); print(len(d), 'pages', toc)
