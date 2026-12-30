"""Flèches, molette, dépôt de fichier, autres tailles d'écran. python tests/test_ui.py"""
import sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; cap = R / 'tests' / 'captures'; ko = 0
def ok(nom, c, det=''):
    global ko; ko += not c; print('OK   ' if c else 'ECHEC', nom, det)
srv = subprocess.Popen([sys.executable, str(R / 'lancer.py'), '8125'], stdout=subprocess.DEVNULL)
VIS = "() => ['#debut','#lecture','#barre','#tempo','#valtempo','#haut','#bas','#noms','#boucle','#de','#a','#silence','#clavier','#v-page','#importer','#controle','#ouvrir'].filter(s => { const r = document.querySelector(s).getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2); return !(r.width && r.left >= 0 && r.right <= innerWidth + .5 && r.bottom <= innerHeight + .5 && e && document.querySelector(s).contains(e)) })"
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge'); time.sleep(.5)
        for nom, w, h, th in (('couche', 760, 360, 'dark'), ('petit', 340, 600, 'light'), ('tablette', 800, 1100, 'light'), ('grand', 1600, 950, 'light')):
            g = b.new_context(viewport={'width': w, 'height': h}, color_scheme=th).new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e))); g.goto('http://127.0.0.1:8125/'); g.wait_for_function('window.lecteur?.partition'); g.click('#v-defile'); g.wait_for_timeout(500)
            c = [s for s in g.evaluate(VIS) if not (s == '#controle' and w <= 700)]; ok(f'{nom} {w}x{h} : tout est visible', not c and not err, f"{c} {err} partition {g.evaluate('document.querySelector(`#zone`).clientHeight')} px"); g.screenshot(path=str(cap / f'ui-{nom}.png'))
        m = lambda: g.evaluate("document.querySelector('#mesure').textContent")
        g.keyboard.press('ArrowRight'); g.keyboard.press('ArrowRight'); a = m(); g.keyboard.press('ArrowLeft'); ok('flèches', a.startswith('Mesure 3 ') and m().startswith('Mesure 2 '), a + ' puis ' + m())
        x = g.evaluate("document.querySelector('#zone').scrollLeft"); g.mouse.move(800, 300); g.mouse.wheel(0, 300); g.wait_for_timeout(200); ok('molette en vue Défilé', g.evaluate("document.querySelector('#zone').scrollLeft") > x + 100)
        ev = lambda t: g.evaluate("t => { const d = new DataTransfer(); d.items.add(new File(['x'], 'a.pdf')); document.body.dispatchEvent(new DragEvent(t, { dataTransfer: d, bubbles: true, cancelable: true })) }", t)
        ev('dragover'); v = g.is_visible('#depot'); ev('dragleave'); ok('voile de dépôt', v and not g.is_visible('#depot'))
        ev('drop'); g.wait_for_selector('#etape.erreur', timeout=20000); ok('dépôt : import lancé, faux PDF refusé', not g.is_visible('#depot'), g.inner_text('#etape')); b.close()
finally: srv.terminate()
print('ÉCHECS :', ko); sys.exit(ko > 0)
