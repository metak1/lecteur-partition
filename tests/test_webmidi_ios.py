"""iPad avec Web MIDI Browser : le vrai code que cette app ajoute aux pages (tests/webmidi-ios.js, licence Apache 2.0, github.com/mizuhiki/WebMIDIAPIShimForiOS), le côté iPad étant simulé.
python tests/test_webmidi_ios.py [DOSSIER_DU_SITE]"""
import sys, subprocess, time, pathlib
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; D = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else R
MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko)'
AVANT = """delete Navigator.prototype.requestMIDIAccess; delete Navigator.prototype.serviceWorker; Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 5 }); { const q = navigator.permissions.query.bind(navigator.permissions); navigator.permissions.query = o => o.name === 'midi' ? Promise.reject(new TypeError()) : q(o); }
window.SOURCES = JSON.parse(sessionStorage.S ?? '[]'); window.webkit = { messageHandlers: { onready: { postMessage() { setTimeout(() => _callback_onReady(SOURCES, []), 30); } }, send: { postMessage() {} }, clear: { postMessage() {} } } };
window.allumer = () => { const s = { id: 7, name: 'FP-10 Bluetooth', manufacturer: 'Roland', version: 0 }; SOURCES.push(s); sessionStorage.S = JSON.stringify(SOURCES); window._callback_addSource?.(0, s); }; window.eteindre = () => { SOURCES.pop(); _callback_removeSource(0); }; window.midi = (m, on = true) => { _callback_receiveMIDIMessage(0, performance.now(), [254]); _callback_receiveMIDIMessage(0, performance.now(), [0x90, m, on ? 80 : 0]); };"""
def cas(moment, w, h):
    L = []; ok = lambda n, c, d='': L.append((bool(c), f'piano allumé {moment}, {w} : {n}', d))
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge'); c = b.new_context(viewport={'width': w, 'height': h}, user_agent=MAC, has_touch=True); c.add_init_script(AVANT); c.add_init_script(path=str(R / 'tests/webmidi-ios.js')); g = c.new_page(); g.set_default_timeout(6000); err = []; g.on('pageerror', lambda e: err.append(str(e))); J = g.evaluate; U = 'http://127.0.0.1:8291/'
        def accord(): t = J('lecteur.position'); [J(f'midi({m})') for m in J('[...lecteur.attente.but]')]; return J('lecteur.position') > t
        try:
            g.goto(U)
            if moment == 'avant': g.wait_for_timeout(400); J('allumer()'); g.reload()
            g.wait_for_function('window.lecteur?.partition'); g.wait_for_timeout(200); g.click('#piano'); g.wait_for_timeout(200)
            if moment == 'après': ok('rien au départ', 'Aucun piano' in g.inner_text('.etat-piano'), g.inner_text('.etat-piano')[:80]); J('allumer()')
            ok('piano reconnu', 'FP-10 Bluetooth' in g.inner_text('.etat-piano'), g.inner_text('.etat-piano')); J('midi(60)'); ok('touche reçue', 'Do4 reçu' in g.inner_text('.etat-piano'), g.inner_text('.etat-piano')); g.click('#fen-piano footer button.plein'); g.wait_for_timeout(300); ok('Commencer : la partition attend', g.is_visible('#guide') and J('!!lecteur.attente?.but')); ok('elle avance', accord() and accord()); g.screenshot(path=str(R / f'tests/captures/ios-{w}.png'))
            J('eteindre()'); J('allumer()'); ok('éteint puis rallumé : elle avance encore', accord()); g.click('#guide-fin'); g.goto(U + 'technique.html#cinq'); g.wait_for_selector('.sys'); g.click('#midi'); g.wait_for_timeout(200); J('midi(62)'); ok('Technique : touche reçue', 'Ré4 reçu' in g.inner_text('.etat-piano'), g.inner_text('.etat-piano'))
            g.goto(U + 'apprendre.html#oreille/mel1'); g.wait_for_selector('.piano'); g.wait_for_timeout(300); n = J('apprendre.attendu().length && apprendre.attendu()[0]'); J(f'midi({n})'); ok('Apprendre : le piano marche sans rouvrir la fenêtre', g.locator('.points .bon').count() == 1)
        except Exception as e: ok('exécution', False, str(e)[:300])
        ok('aucune erreur', not err, str(err[:3])); b.close()
    return L
srv = subprocess.Popen([sys.executable, str(D / 'lancer.py'), '8291'], stdout=subprocess.DEVNULL); time.sleep(.5); ko = 0
try:
    with ThreadPoolExecutor(4) as x: T = list(x.map(lambda a: cas(*a), [('avant', 820, 1180), ('après', 820, 1180), ('avant', 1180, 700), ('après', 390, 760)]))
finally: srv.terminate()
for t in T:
    for c, n, d in t: ko += not c; print('OK   ' if c else 'ECHEC', n, d)
print('ÉCHECS :', ko); sys.exit(ko > 0)
