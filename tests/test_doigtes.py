"""Doigtés dans le lecteur, sur téléphone et ordinateur.  python tests/test_doigtes.py"""
import sys, subprocess, time, pathlib
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; ko = 0; srv = subprocess.Popen([sys.executable, str(R / 'lancer.py'), '8215'], stdout=subprocess.DEVNULL); time.sleep(.5)
# chevauchements entre chiffres et noms, dans les unités de l'image
CHEVAUCHE = """(() => { let n = 0, tot = 0; for (const s of document.querySelectorAll('svg.systeme')) { const B = [...s.querySelectorAll('.noms text, .doigts text')].map(e => { const r = e.getBBox(), u = r.height * .2; return { d: e.parentNode.classList.contains('doigts'), x0: r.x, x1: r.x + r.width, y0: r.y + u, y1: r.y + r.height - u }; }), v = s.viewBox.baseVal; for (const a of B) if (a.d) { tot++; if (a.y0 < v.y || a.y1 > v.y + v.height || B.some(b => b !== a && a.x0 < b.x1 - 1 && a.x1 > b.x0 + 1 && a.y0 < b.y1 - 1 && a.y1 > b.y0 + 1)) n++; } } return [n, tot]; })()"""
def cas(nom, w, h, pdf):
    L = []; ok = lambda n, c, d='': L.append((bool(c), f'{nom} {pdf} : {n}', d))
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(channel='msedge'); c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 500 else 1); g = c.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e))); J = g.evaluate
            g.goto('http://127.0.0.1:8215/'); g.wait_for_function('window.lecteur?.partition'); t0 = J('lecteur.partition.titre'); g.set_input_files('#fichier', str(R / 'tests/pdf' / pdf)); g.wait_for_function('t => lecteur.partition.titre !== t && !document.querySelector("#import").open', arg=t0, timeout=90000)
            if g.locator('#rapport[open]').count(): g.click('#rapport [data-fermer]')
            g.wait_for_timeout(300); n, tot = J(CHEVAUCHE); ok('chiffres lisibles', tot > 100 and n <= tot * .01, f'{n} gênés sur {tot}'); ok('réglages sur la page', J("[...document.querySelectorAll('.reglages button, .reglages input')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })")); g.screenshot(path=str(R / f'tests/captures/doigtes-{nom}-{pdf[:6]}.png'))
            vis = lambda s: J(f"getComputedStyle(document.querySelector('{s}')).display !== 'none'"); m = J("lecteur.partition.systemes[0].margeHaut"); g.click('#doigts'); ok('doigts masquables', not vis('.doigts') and vis('.noms') and J("lecteur.partition.systemes[0].margeHaut") < m); g.click('#doigts'); g.click('#noms'); ok('doigts sans les noms', vis('.doigts') and not vis('.noms')); g.wait_for_timeout(150); g.screenshot(path=str(R / f'tests/captures/doigtes-{nom}-{pdf[:6]}-seuls.png')); g.reload(); g.wait_for_function('window.lecteur?.partition'); ok('réglage gardé', not vis('.noms') and vis('.doigts')); g.click('#noms')
            if w > 900: x = J("(() => { const n = lecteur.partition.jouables.find(n => n.doigt && !n.ornement); return [n.midi, n.doigt, n.debut]; })()"); J("t => { const b = document.querySelector('#barre'); b.value = t; b.dispatchEvent(new Event('input')); }", x[2]); ok('doigt sur la touche', J("m => document.querySelector(`.touche[data-midi='${m}']`).dataset.doigt", x[0]) == str(x[1]))
            # partition importée avant cet ajout : ni chiffres imprimés, ni places réservées
            J("""async () => { const B = await import('./js/bibliotheque.js'), f = (await B.lister())[0], c = await B.lire(f.id), p = structuredClone(c.partition); p.titre = 'Ancienne'; for (const s of p.systemes) delete s.margesDoigts; for (const n of p.notes) { delete n.dy; delete n.imprime; } await B.ajouter(p, c.images); }"""); g.click('#ouvrir'); g.click('.fiche:has-text("Ancienne")'); g.wait_for_function("lecteur.partition.titre === 'Ancienne'"); g.wait_for_timeout(200); n, tot = J(CHEVAUCHE); ok('ancienne partition : doigtés aussi', tot > 100 and n <= tot * .01, f'{n} gênés sur {tot}'); ok('aucune erreur', not err, str(err)); b.close()
    except Exception as e: ok('exécution', False, str(e)[:700])
    return L
try:
    with ThreadPoolExecutor(5) as x: T = [x.submit(cas, *a) for a in [('mobile', 390, 760, 'clara3-lily.pdf'), ('mobile', 390, 760, 'joplin-bravura.pdf'), ('bureau', 1000, 800, 'k545-lily.pdf'), ('bureau', 1000, 800, 'chopin-bravura.pdf'), ('petit', 360, 640, 'clara1-lily.pdf')]]
finally: srv.terminate()
for t in T:
    for c, n, d in t.result(): ko += not c; print('OK   ' if c else 'ECHEC', n, d)
print('ÉCHECS :', ko); sys.exit(ko > 0)
