"""Aide au branchement sur iPad (navigateur simulé dans Edge).  python tests/test_ipad.py"""
import sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; ko = 0
def ok(n, c, d=''):
    global ko; ko += not c; print('OK   ' if c else 'ECHEC', n, d)
MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.4 Safari/605.1.15'
SANS = "delete Navigator.prototype.requestMIDIAccess"
# comme une app qui fournit le MIDI avec un horodatage d'une autre horloge et sans « state »
AVEC = "(() => { const i = { name: 'FP-10' }, a = { inputs: new Map() }; navigator.requestMIDIAccess = async () => a; window.brancher = () => { a.inputs.set('1', i); a.onstatechange?.({}); }; window.midi = m => i.onmidimessage({ data: [144, m, 90], target: i, timeStamp: Date.now() }); })()"
srv = subprocess.Popen([sys.executable, str(R / 'lancer.py'), '8191'], stdout=subprocess.DEVNULL); time.sleep(.5)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge')
        for nom, ua, tact, script, taille in [('ipad', MAC, True, SANS, (820, 1180)), ('ipad-couche', MAC, True, SANS, (1180, 700)), ('iphone', MAC.replace('Macintosh', 'iPhone'), True, SANS, (390, 760)), ('mac', MAC, False, SANS, (1000, 800)), ('ipad-app', MAC, True, AVEC, (820, 1180))]:
            c = b.new_context(user_agent=ua, has_touch=tact, viewport={'width': taille[0], 'height': taille[1]}); c.add_init_script(script); c.add_init_script(f"Object.defineProperty(navigator, 'maxTouchPoints', {{ get: () => {5 if tact else 0} }})"); g = c.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e)))
            for page in ('technique.html', 'apprendre.html', 'index.html'):
                g.goto('http://127.0.0.1:8191/' + page); g.wait_for_timeout(500); g.click('#piano' if page == 'index.html' else '#midi'); g.wait_for_selector('#fen-piano'); g.wait_for_timeout(100); t = g.inner_text('#fen-piano'); aide = g.locator('.aide-ipad li').count(); pos = g.evaluate("(d => { const r = d.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && d.scrollWidth <= d.clientWidth })(document.querySelector('#fen-piano'))")
                if nom == 'mac': ok(f'{nom} {page} : conseil Chrome ou Edge', aide == 0 and 'Chrome ou Edge' in t)
                elif nom == 'ipad-app': ok(f'{nom} {page} : menu Bluetooth MIDI conseillé', aide == 0 and 'Bluetooth MIDI' in t); g.evaluate('brancher()'); ok('piano reconnu', 'Piano branché : FP-10' in g.inner_text('#fen-piano'))
                else: ok(f'{nom} {page} : étapes et adresse', aide == 5 and '127.0.0.1:8191/' + page in t and 'Safari' in t and pos)
                g.screenshot(path=str(R / f'tests/captures/{nom}-{page[:4]}.png'))
            if nom == 'ipad-app':
                g.goto('http://127.0.0.1:8191/technique.html#cinq'); g.wait_for_selector('.sys'); g.click('#midi'); g.evaluate('brancher()'); g.click('#fen-piano footer button.plein')
                g.evaluate("() => { for (let i = 0; i < 40; i++) document.querySelector('[data-t=\"1\"]').click(); }")
                r = g.evaluate("""async () => { document.querySelector('[data-m=metro]').click(); const T = window.technique; while (!T.moteur?.joue) await new Promise(r => setTimeout(r, 10)); for (const p of T.P) { for (;;) { const q = T.moteur.position(); if (q.avant === undefined && q.b >= p.t || q.avant !== undefined && -q.avant >= p.t) break; await new Promise(r => setTimeout(r, 2)); } for (const l of p.L) midi(l.a.m); } while (!T.bilan) await new Promise(r => setTimeout(r, 30)); return T.bilan; }"""); ok('horodatage étranger : jeu bien jugé', r['propre'], str(r))
            ok(f'{nom} : aucune erreur', not err, str(err)); c.close()
        b.close()
finally: srv.terminate()
print('ÉCHECS :', ko); sys.exit(ko > 0)
