"""Le bouton « Mon piano » ne doit jamais bloquer la page, avec des pianos fidèles au standard (chaque ouverture prévient la page).  python tests/test_gel.py"""
import sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; ko = 0
def ok(n, c, d=''): global ko; ko += not c; print('OK   ' if c else 'ECHEC', n, d)
VRAI = """(() => { const a = { inputs: new Map(), onstatechange: null }; window.N = { ouvertures: 0, etats: 0 }; const dire = () => queueMicrotask(() => { N.etats++; a.onstatechange?.({}); });
 const port = (id, casse) => { let f = null; const p = { id, name: 'FP-10', state: 'connected', connection: 'closed', get onmidimessage() { return f; }, set onmidimessage(x) { f = x; this.open().catch(() => {}); }, open() { N.ouvertures++; if (N.ouvertures > 3000) return new Promise(() => {}); if (this.connection === 'open') return Promise.resolve(this); if (casse) { dire(); return Promise.reject(new DOMException('pris', 'InvalidAccessError')); } this.connection = 'open'; dire(); return Promise.resolve(this); } }; return p; };
 a.inputs.set('1', port('1', CASSE)); a.inputs.set('2', port('2', CASSE)); window.N.port = a.inputs.get('1'); navigator.requestMIDIAccess = async () => a; })()"""
srv = subprocess.Popen([sys.executable, str(R / 'lancer.py'), '8271'], stdout=subprocess.DEVNULL); time.sleep(.5)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        for nom, script in [('piano libre', VRAI.replace('CASSE', 'false')), ('piano pris ailleurs', VRAI.replace('CASSE', 'true')), ('MIDI réel de cet ordinateur', None)]:
            for page, bouton in [('index.html', '#piano'), ('technique.html', '#midi')]:
                c = b.new_context(permissions=['midi']); g = c.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e)))
                if script: g.add_init_script(script)
                g.goto('http://127.0.0.1:8271/' + page); g.wait_for_timeout(700); t = time.time(); g.evaluate("s => { setTimeout(() => document.querySelector(s).click(), 0); }", bouton); g.wait_for_selector('#fen-piano'); g.wait_for_timeout(1000)
                n = g.evaluate("window.N ? [N.ouvertures, N.etats] : null"); ok(f'{nom}, {page} : réactif', time.time() - t < 3 and (not n or n[0] < 20) and not err, f"{time.time() - t:.1f} s {n} {g.inner_text('.etat-piano')} {err}")
                if 'pris' in nom: # le piano se libère : la fenêtre rouverte le retrouve
                    g.click('#fen-piano [data-non]'); g.evaluate("() => { N.port.open = async function () { return this; }; }"); g.click(bouton); g.wait_for_timeout(300); g.evaluate("N.port.onmidimessage({ data: [0x90, 60, 80], target: N.port, timeStamp: performance.now() })"); ok('piano libéré : reconnu à la réouverture', 'Do4' in g.inner_text('.etat-piano'), g.inner_text('.etat-piano'))
                c.close()
        b.close()
finally: srv.terminate()
print('ÉCHECS :', ko); sys.exit(ko > 0)
