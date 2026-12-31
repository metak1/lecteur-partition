"""Un vrai appui, au milieu du bouton visible, sur chaque bouton de la fenêtre du piano.  python tests/test_boutons.py [ADRESSE]"""
import sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from test_nouveautes import FAUX
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; ko = 0; U = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8311/'
def ok(n, c, d=''): global ko; ko += not c; print('OK   ' if c else 'ECHEC', n, d)
srv = subprocess.Popen([sys.executable, str(R / 'lancer.py'), '8311'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.6)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        for w, h in [(820, 1180), (390, 760), (1000, 800)]:
            c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True); c.add_init_script(FAUX); g = c.new_page(); g.goto(U); g.wait_for_function('window.lecteur?.partition'); g.wait_for_timeout(400)
            def appuyer(texte): # par le texte lu à l'écran, puis à l'endroit exact, comme un doigt
                e = g.get_by_role('button', name=texte, exact=True).last; e.scroll_into_view_if_needed(); r = e.bounding_box(); x, y = r['x'] + r['width'] / 2, r['y'] + r['height'] / 2; assert g.evaluate("([x, y]) => document.elementFromPoint(x, y)?.closest('button')?.textContent.trim()", [x, y]) == texte, texte + ' est caché'; g.touchscreen.tap(x, y); g.wait_for_timeout(350)
            ouverte = lambda: g.locator('#fen-piano').count() > 0; attend = lambda: g.evaluate('!!lecteur.attente?.but')
            g.click('#piano'); appuyer('Fermer'); ok(f'{w} : Fermer', not ouverte() and not attend())
            g.click('#piano'); g.locator('.etat-piano').click(); ok(f'{w} : toucher le cadre d’état ne fait rien', ouverte() and not attend()); g.evaluate('midi(62)'); appuyer('Commencer'); ok(f'{w} : Commencer, sans tempo', not ouverte() and attend() and g.is_visible('#guide'))
            q = g.evaluate('lecteur.position'); g.evaluate('() => { for (const m of [...lecteur.attente.but]) midi(m); }'); ok(f'{w} : la partition avance', g.evaluate('lecteur.position') > q); appuyer('Arrêter'); ok(f'{w} : Arrêter', not attend())
            g.click('#piano'); g.get_by_text('En mesure', exact=True).click(); appuyer('Commencer'); g.wait_for_function('lecteur.mesure?.on', timeout=8000); ok(f'{w} : Commencer, en mesure', not ouverte())
            g.goto(U + 'technique.html'); g.wait_for_selector('#midi'); g.wait_for_timeout(300); g.click('#midi'); t = g.inner_text('#fen-piano footer button.plein'); appuyer(t); ok(f'{w} : Technique, « {t} »', not ouverte()); c.close()
        b.close()
finally: srv.terminate()
print('ÉCHECS :', ko); sys.exit(ko > 0)
