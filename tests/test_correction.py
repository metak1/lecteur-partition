"""Changer un doigt dans le lecteur.  python tests/test_correction.py"""
import sys, subprocess, time, pathlib
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; ko = 0; srv = subprocess.Popen([sys.executable, str(R / 'lancer.py'), '8217'], stdout=subprocess.DEVNULL); time.sleep(.5)
AIDE = """window.H = { P: () => lecteur.partition, tete: i => H.P().notes.findIndex(n => n.jeu === H.P().jouables[i] && !n.liee),
  ecran: i => { const n = H.P().notes[H.tete(i)], v = lecteur.vue.svgs[n.systeme], s = H.P().systemes[n.systeme], z = document.querySelector('#zone'), k = () => v.getBoundingClientRect(); if (lecteur.vue.mode === 'page') z.scrollTop += k().top - z.getBoundingClientRect().top - 40; else z.scrollLeft += k().left + n.x * k().width / s.largeur - innerWidth / 2; const r = k(), e = r.width / s.largeur; return [r.left + n.x * e, r.top + (n.y + s.margeHaut) * e]; },
  chiffre: i => { const n = H.P().notes[H.tete(i)]; const c = lecteur.vue.chiffres.find(([, o]) => o.systeme === n.systeme && o.nx === n.nx && o.ny === n.ny); return c && [c[0].textContent, c[0].getAttribute('class')]; },
  doigts: () => H.P().jouables.map(n => n.doigt) }"""
def cas(nom, w, h, pdf, vue):
    L = []; ok = lambda n, c, d='': L.append((bool(c), f'{nom} {pdf} : {n}', d))
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(channel='msedge'); g = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 500 else 1).new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e))); J = g.evaluate; g.on('dialog', lambda d: d.accept())
            pret = lambda: (g.wait_for_function('window.lecteur?.partition'), g.wait_for_timeout(300), J(AIDE))
            g.goto('http://127.0.0.1:8217/'); pret(); t0 = J('lecteur.partition.titre')
            if pdf: g.set_input_files('#fichier', str(R / 'tests/pdf' / pdf)); g.wait_for_function('t => lecteur.partition.titre !== t && !document.querySelector("#import").open', arg=t0, timeout=90000)
            if g.locator('#rapport[open]').count(): g.click('#rapport [data-fermer]')
            g.click('#v-' + vue); g.wait_for_timeout(200)
            clic = lambda i: (g.mouse.click(*J('i => H.ecran(i)', i)), g.wait_for_timeout(80)); visible = lambda: g.locator('#doigter').is_visible(); doigt = lambda i: J('i => H.P().jouables[i].doigt', i)
            seule = J("H.P().jouables.findIndex((n, i) => i > 8 && n.doigt && !n.imprime && !n.ornement && !H.P().jouables.some(o => o !== n && Math.abs(o.debut - n.debut) < .3 && o.portee === n.portee && Math.abs(o.debut - n.debut) < .02))")
            avant = J('H.doigts()'); ok('barre cachée au départ', not visible()); clic(seule); ok('toucher une note ouvre la barre', visible() and J('lecteur.vue._b !== null')); ok('la bonne note', g.inner_text('#doigter-note') == J('i => H.P().jouables[i].nom + H.P().jouables[i].octave', seule))
            ok('doigt actuel marqué', g.locator('#doigter [aria-pressed=true]').inner_text() == str(avant[seule])); r = J("(() => { const r = document.querySelector('#doigter').getBoundingClientRect(), z = document.querySelector('#zone').getBoundingClientRect(); return [r.left, r.right, r.top - z.top, z.bottom - r.bottom, r.top, r.bottom]; })()"); y = J('i => H.ecran(i)[1]', seule); ok('barre dans la partition, sans cacher la note', r[0] >= 0 and r[1] <= w and r[2] >= 0 and r[3] >= 0 and not r[4] <= y <= r[5], str((r, y)))
            f = 5 if avant[seule] != 5 else 3; g.click(f'#doigter [data-f="{f}"]'); ok('chiffre changé et en brun', doigt(seule) == f and J('i => H.chiffre(i)', seule) == [str(f), 'corrige']); g.screenshot(path=str(R / f'tests/captures/correction-{nom}.png'))
            apres = J('H.doigts()'); ch = [i for i, (a, z) in enumerate(zip(avant, apres)) if a != z]; ok('changements limités au voisinage', max(abs(i - seule) for i in ch) < 60, f'{len(ch)} notes : {ch[:12]}')
            g.reload(); pret(); ok('gardé après rechargement', J('H.doigts()') == apres and J('i => H.chiffre(i)', seule) == [str(f), 'corrige'])
            clic(seule); g.keyboard.press('2'); ok('touche 2 du clavier', doigt(seule) == 2); g.keyboard.press('Delete'); ok('Suppr : retour exact au conseil', J('H.doigts()') == avant and g.locator('#doigter-auto').is_disabled() and J("Object.keys(localStorage).filter(k => k.includes(':doigts:')).length") == 0); g.keyboard.press('Escape'); ok('Échap ferme', not visible())
            acc = J("H.P().jouables.findIndex(n => { const A = H.P().jouables.filter(o => o.portee === n.portee && Math.abs(o.debut - n.debut) < .02); return A.length > 1 && A.length < 5 && !n.ornement && Math.max(...A.map(o => o.midi)) - Math.min(...A.map(o => o.midi)) < 13; })")
            if acc >= 0:
                A = J("i => { const n = H.P().jouables[i], A = H.P().jouables.map((o, k) => [o, k]).filter(([o]) => o.portee === n.portee && Math.abs(o.debut - n.debut) < .02); return A.sort((a, b) => n.portee ? b[0].midi - a[0].midi : a[0].midi - b[0].midi).map(a => a[1]); }", acc); clic(A[0]); ok('accord : doigts impossibles grisés', g.locator('#doigter [data-f="5"]').is_disabled()); k = 6 - len(A); g.click(f'#doigter [data-f="{k}"]'); D = [doigt(i) for i in A]; ok('accord : le reste suit', D == list(range(k, 6)), str(D))
                clic(A[1]); g.click('#doigter [data-f="2"]'); D = [doigt(i) for i in A]; ok('accord : la dernière correction gagne', D[:2] == [1, 2] and all(x < y for x, y in zip(D, D[1:])), str(D)); g.click('#doigter-auto')
            imp = J("H.P().jouables.findIndex(n => n.imprime && !n.ornement)")
            if imp >= 0: a = doigt(imp); q = 1 if a != 1 else 2; clic(imp); libre = not g.locator(f'#doigter [data-f="{q}"]').is_disabled(); q = q if libre else int(g.locator('#doigter .duo button:not([disabled]):not([aria-pressed=true])').first.inner_text()); ok('doigté imprimé : non répété', J('i => H.chiffre(i)', imp) is None); g.click(f'#doigter [data-f="{q}"]'); ok('doigté imprimé : corrigeable', J('i => H.chiffre(i)', imp) == [str(q), 'corrige']); g.click('#doigter-auto'); ok('doigté imprimé : rétabli', doigt(imp) == a and J('i => H.chiffre(i)', imp) is None)
            clic(seule); ms = J("(() => { const t = performance.now(); document.querySelector('#doigter [data-f=\"1\"]').click(); return performance.now() - t; })()"); ok('réponse rapide', ms < 700, f'{ms:.0f} ms pour {len(avant)} notes')
            g.click('#doigts'); ok('Doigts coupé : pas de barre', not visible()); clic(seule); ok('… ni au toucher', not visible()); g.click('#doigts'); clic(seule); g.click('#lecture'); g.wait_for_timeout(200); ok('barre fermée pendant la lecture', not visible()); g.click('#lecture')
            if pdf:
                g.click('#ouvrir'); g.click('.fiche:has-text("démonstration")'); g.wait_for_function('t => lecteur.partition.titre === t', arg=t0); ok('autre partition intacte', J('!H.P().jouables.some(n => n.corrige)')); g.click('#ouvrir'); g.click('.discret'); g.wait_for_timeout(300); ok('suppression : corrections effacées', J("Object.keys(localStorage).filter(k => k.includes(':doigts:')).length") == 0)
            ok('aucune erreur', not err, str(err)); b.close()
    except Exception as e: ok('exécution', False, str(e)[:700])
    return L
try:
    with ThreadPoolExecutor(5) as x: T = [x.submit(cas, *a) for a in [('mobile', 390, 760, 'clara3-lily.pdf', 'defile'), ('petit', 360, 640, '', 'page'), ('bureau', 1000, 800, 'chopin-bravura.pdf', 'page'), ('large', 1300, 800, 'joplin-bravura.pdf', 'defile'), ('couche', 760, 360, 'k545-lily.pdf', 'defile')]]
finally: srv.terminate()
for t in T:
    for c, n, d in t.result(): ko += not c; print('OK   ' if c else 'ECHEC', n, d)
print('ÉCHECS :', ko); sys.exit(ko > 0)
