"""La partition attend la bonne note, même si les sons tardent, manquent, ou si l'on joue pendant l'écoute.  python tests/test_attente.py"""
import sys, subprocess, time, pathlib
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from test_nouveautes import FAUX
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; D = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else R; PORT = 8261
def cas(nom, w, h):
    L = []; ok = lambda n, c, d='': L.append((bool(c), f'{nom} {w} : {n}', d))
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge'); c = b.new_context(viewport={'width': w, 'height': h}); c.add_init_script(FAUX)
        if nom == 'pris': c.add_init_script("navigator.requestMIDIAccess().then(a => { for (const i of a.inputs.values()) { i.id = '1'; i.open = () => Promise.reject(new Error('pris')); } })")
        g = c.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e))); J = g.evaluate
        if nom == 'lents': g.route('**/son/*', lambda r: None)
        if nom == 'absents': g.route('**/son/*', lambda r: r.abort())
        try:
            g.goto(f'http://127.0.0.1:{PORT}/'); g.wait_for_function('window.lecteur?.partition'); g.set_input_files('#fichier', str(R / 'tests/pdf/k545-lily.pdf')); g.wait_for_function("lecteur.partition.jouables.length > 150 && !document.querySelector('#import').open", timeout=60000); J("document.querySelector('#rapport').close()"); g.wait_for_timeout(300); g.click('#piano')
            if nom == 'pris': g.wait_for_timeout(100); ok('piano pris par une autre application : expliqué', 'autre application' in g.inner_text('.etat-piano'), g.inner_text('.etat-piano'))
            else: J('midi(60)'); J('midi(60, false)'); ok('touche essayée dans la fenêtre', 'Do4 reçu' in g.inner_text('.etat-piano'), g.inner_text('.etat-piano'))
            g.screenshot(path=str(R / f'tests/captures/attente-{nom}-{w}.png')); g.click('#fen-piano footer button.plein'); g.wait_for_timeout(600); ok('la partition attend', J('!!lecteur.attente?.but')); p0 = J('lecteur.position'); but = J('[...lecteur.attente.but]')
            J('midi(%d)' % (but[0] - 12)); ok('mauvaise octave : dit laquelle', 'octave trop bas' in g.inner_text('#guide'), g.inner_text('#guide').replace(chr(10), ' ')); tient = lambda: J("document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#commandes button, #commandes select')].filter(e => e.offsetParent).every(e => e.getBoundingClientRect().right <= innerWidth + 1)"); ok('message sans pousser les boutons', tient()); g.screenshot(path=str(R / f'tests/captures/attente-faux-{w}.png')); J("document.querySelector('#info').textContent = 'Joue Do3 Mi3 Sol3 Do4 Mi4 Sol4 Do5 Mi5'"); ok('grand accord sans pousser les boutons', tient())
            for m in but: J(f'midi({m})')
            ok('avance au piano', J('lecteur.position') > p0); p1 = J('lecteur.position')
            for m in J('[...lecteur.attente.but]'): J("m => document.querySelector(`#clavier [data-midi='${m}']`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))", m)
            ok('avance au clavier à l’écran', J('lecteur.position') > p1)
            ok('bandeau visible', g.is_visible('#guide') and 'Joue' in g.inner_text('#guide'), g.inner_text('#guide').replace(chr(10), ' ')); r = g.locator('#guide').bounding_box(); ok('bandeau dans l’écran', r['x'] >= 0 and r['x'] + r['width'] <= w)
            for etat, prep in [('à la fin du morceau', "const b = document.querySelector('#barre'); b.value = b.max; b.dispatchEvent(new Event('input'))"), ('les deux mains coupées', "document.querySelector('#haut').click(); document.querySelector('#bas').click()")] if nom != 'pris' else []:
                g.click('#guide-fin'); ok('arrêter', not g.is_visible('#guide') and J('!lecteur.attente')); J('() => { %s }' % prep); g.click('#piano'); g.click('#fen-piano footer button.plein'); g.wait_for_timeout(200); q = J('lecteur.position'); n = J('[...lecteur.attente.but ?? []]'); [J(f'midi({m})') for m in n]; ok('commencer ' + etat, len(n) > 0 and J('lecteur.position') > q, str(n))
            if nom == 'normal':
                g.click('#lecture'); g.wait_for_function('lecteur.enLecture && lecteur.moteur.joue'); g.wait_for_timeout(300); J('midi(21)'); ok('jouer pendant l’écoute : la partition attend de nouveau', J('!lecteur.enLecture && !!lecteur.attente?.but')); p2 = J('lecteur.position')
                for m in J('[...lecteur.attente.but]'): J(f'midi({m})')
                ok('et avance', J('lecteur.position') > p2); g.click('#piano'); J('midi(60)'); ok('hors du mode : indique le bouton', 'Mon piano' in g.inner_text('#info'), g.inner_text('#info'))
        except Exception as e: ok('exécution', False, str(e)[:300])
        ok('aucune erreur', not err, str(err[:2])); b.close()
    return L
srv = subprocess.Popen([sys.executable, str(D / 'lancer.py'), str(PORT)], stdout=subprocess.DEVNULL); time.sleep(.5); ko = 0
try:
    with ThreadPoolExecutor(5) as x: T = list(x.map(lambda a: cas(*a), [('normal', 390, 760), ('normal', 1000, 800), ('lents', 390, 760), ('absents', 1000, 800), ('pris', 390, 760)]))
finally: srv.terminate()
for t in T:
    for c, n, d in t: ko += not c; print('OK   ' if c else 'ECHEC', n, d)
print('ÉCHECS :', ko); sys.exit(ko > 0)
