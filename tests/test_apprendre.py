"""Module Apprendre, dans Edge.  python tests/test_apprendre.py mobile|bureau 1|2|3|4   (1 : leçons 1 à 7, 2 : 8 à 14, 3 : 15 à 20, chacune avec le bilan du niveau ; 4 : pages, erreurs, rythme, lecteur)"""
import sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; mode = sys.argv[1]; mob = mode == 'mobile'; cap = R / 'tests/captures'; part = int(sys.argv[2]); port = 8130 + part * 2 + mob; ko = 0
def ok(nom, c, det=''):
    global ko; ko += not c; print('OK   ' if c else 'ECHEC', nom, det)
srv = subprocess.Popen([sys.executable, str(R / 'lancer.py'), str(port)], stdout=subprocess.DEVNULL); U = f'http://127.0.0.1:{port}/'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge'); c = b.new_context(viewport={'width': 390, 'height': 760} if mob else {'width': 1000, 'height': 800}, device_scale_factor=2 if mob else 1, color_scheme='dark' if mob else 'light'); g = c.new_page(); err = []; time.sleep(.5)
        g.on('pageerror', lambda e: err.append(str(e))); g.on('console', lambda m: m.type == 'error' and err.append(m.text)); shot = lambda n, f=False: g.screenshot(path=str(cap / f'app-{mode}-{n}.png'), full_page=f); large = lambda: g.evaluate('document.documentElement.scrollWidth <= innerWidth')
        g.goto(U + 'apprendre.html'); g.wait_for_selector('.lecons'); ok('sommaire', g.locator('.lecons li').count() == 23 and large()); shot('sommaire')
        larg = []
        for n in range(1, 21) if part == 4 else ():
            for s in ('cours', 'exercices', 'morceau'):
                g.goto(U + f'apprendre.html#{n}/{s}'); g.wait_for_timeout(120)
                if not large(): larg.append((n, s))
                if (n, s) in ((5, 'cours'), (6, 'cours'), (10, 'cours'), (13, 'cours'), (14, 'cours'), (15, 'cours'), (16, 'cours'), (17, 'cours'), (18, 'cours'), (19, 'cours'), (14, 'morceau')): g.wait_for_timeout(300); shot(f'{n}-{s}', s == 'cours')
        ok('20 leçons, rien ne déborde', not larg, str(larg)); ok('PDF servis', all(c.request.get(U + f'cours/{f}.pdf').ok for f in ['cours-complet'] + [f'lecon-{n}' for n in range(1, 21)]))
        L = g.evaluate("import('./js/exercices.js').then(m => m.EXERCICES.map(x => x.map(e => e.id)))"); bilans = []; hors = []; muets = []
        J = """async dec => { const a = await import('./js/gravure.js'), d = apprendre.question, E = a.lire(d.haut).E.filter(e => e.notes.length && !e.suite), pad = document.querySelector('.pad'); pad.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); const v = apprendre.depart; while (apprendre.depart === v) await new Promise(r => setTimeout(r, 10)); const c = apprendre.ctx(), T = apprendre.depart, s = apprendre.secondes, lat = () => Math.min(.3, c.outputLatency || c.baseLatency || 0); for (const e of E) { while (c.currentTime - lat() < T + e.t * s + dec) await new Promise(r => setTimeout(r, 2)); pad.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); } while (!document.querySelector('.v button')) await new Promise(r => setTimeout(r, 30)); return [document.querySelector('.v').className, document.querySelector('.v p').textContent, E.length] }"""
        # répond à la question en cours, juste ou faux, puis passe à la suivante ; renvoie le verdict
        REP = """([faux, passer]) => { const A = window.apprendre, d = A.question, tap = m => document.querySelector(`.piano [data-midi="${m}"]`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
          if (d.type === 'choix') [...document.querySelectorAll('.choix button')].find(b => (b.value === d.rep) !== faux).click();
          else if (d.type === 'lecture') { for (let k = 0; k < 99 && A.attendu().length; k++) { const L = A.attendu(); if (faux) tap(L.includes(d.clavier[0]) ? d.clavier[1] : d.clavier[0]); L.forEach(tap); } }
          else tap(d.rep + (faux ? (d.rep < d.clavier[1] ? 1 : -1) : 0));
          const v = document.querySelector('.v'), r = [v.className, v.innerText, d.type + ' ' + d.q + ' ' + d.rep]; if (passer) v.querySelector('button').click(); return r; }"""
        rep = lambda faux=False, passer=False: g.evaluate(REP, [faux, passer]); JOLIS = ('2d', '2e', '4c', '5a', '6b', '8c', '10b', '13a', '14d', '17a', '18a', '19b')
        for i, X in enumerate(L):
            if part == 4 or part != (1 if i < 7 else 2 if i < 14 else 3): continue
            for e in X:
                g.goto(U + f'apprendre.html#{i + 1}/{e}'); g.wait_for_selector('.q h2'); g.wait_for_timeout(60); typ = g.evaluate('apprendre.question.type')
                if typ == 'rythme': continue
                nom = f'{i + 1}{e}'
                for k in range(g.evaluate('apprendre.total')):
                    if k == 0:
                        g.wait_for_timeout(150); bas = g.evaluate("Math.max(...[...document.querySelectorAll('.choix button, .piano')].map(e => e.getBoundingClientRect().bottom)) <= innerHeight + scrollY")
                        if nom in JOLIS: shot(f'ex-{nom}')
                        if not bas: hors.append((nom, 'défile'))
                        if g.locator('.ecouter button').count():
                            g.click('.ecouter button')
                            try: g.wait_for_function('apprendre.entendu > 0', timeout=9000)
                            except Exception: muets.append(nom)
                    if not large(): hors.append((nom, k))
                    x = rep(False, True); assert 'juste' in x[0], (nom, k, x)
                bilans.append(g.evaluate('apprendre.score'))
        if part < 4: ok('tous les exercices réussis à 100 % avec les bonnes réponses', bilans and all(s == 100 for s in bilans), f'{len(bilans)} exercices'); ok('tout tient à l’écran', not hors, str(hors[:9])); ok('les écoutes ont du son', not muets, str(muets))
        if part < 4:
            for v, a in {1: [('1', False)], 2: [('2', False)], 3: [('3', True), ('3', False)]}[part]:
                g.goto(U + 'apprendre.html#0'); g.goto(U + f'apprendre.html#bilan/{v}'); g.wait_for_selector('.q h2'); n = g.evaluate('apprendre.total')
                while not g.evaluate('!!apprendre.fini'):
                    if g.evaluate('apprendre.question.type') == 'rythme': g.evaluate(J, .3 if a else 0); g.locator('.v button').click()
                    else: rep(a, True)
                s = g.evaluate('apprendre.score'); ok(f'bilan {v}, réponses {"fausses" if a else "justes"}', (s == 0 if a else s == 100) and g.locator('.relire li').count() == (5 if a else 0), f'{n} questions, {s} %'); shot(f'bilan-{v}-{a}')
            g.goto(U + 'apprendre.html'); g.wait_for_selector('.lecons'); att = g.evaluate("[...document.querySelectorAll('.niveau li a.finie .num')].map(e => e.textContent)"); ok('progression enregistrée', len(att) >= {1: 5, 2: 4, 3: 4}[part], str(att)); shot(f'progres-{part}'); ok('aucune erreur JavaScript', not err, str(err[:3])); b.close(); print('ÉCHECS :', ko); sys.exit(ko > 0)
        # mauvaises réponses
        g.goto(U + 'apprendre.html#2/b'); g.wait_for_selector('.choix'); rep(True); ok('erreur signalée et corrigée', g.locator('.v.faux').count() == 1 and g.locator('.choix .bon').count() == 1 and g.locator('.fig .etiq').count() == 1, g.locator('.v p').inner_text()); shot('erreur')
        g.goto(U + 'apprendre.html#2/d'); g.wait_for_selector('.piano'); x = rep(True); ok('déchiffrage tout faux : signalé', 'faux' in x[0], x[1][:60]); shot('dechiffrage-faux')
        g.goto(U + 'apprendre.html#3/c'); g.wait_for_selector('.piano'); rep(True); ok('fausse touche signalée', g.locator('.piano .bon').count() == 1 and g.locator('.piano .mauvais').count() == 1); g.wait_for_timeout(1600); ok('on attend « Continuer » après une erreur', g.evaluate('apprendre.numero') == 0)
        # rythme : frappes programmées à l'heure exacte, puis décalées
        for k, (ex, dec, att) in enumerate([('4/b', 0, 'v juste'), ('7/c', .02, 'v juste'), ('17/b', 0, 'v juste'), ('14/b', 0, 'v juste'), ('14/c', 0, 'v juste'), ('4/b', .3, 'v faux')]):
            g.goto(U + 'apprendre.html#0'); g.goto(U + f'apprendre.html#{ex}'); g.wait_for_selector('.pad'); r = g.evaluate(J, dec); ok(f'rythme {ex}, décalage {dec} s', r[0] == att, str(r))
            if k in (1, 4): shot(f'rythme-{k}')
        # lien avec le lecteur
        g.goto(U + 'apprendre.html#4/morceau'); g.locator('text=Jouer dans le lecteur').first.click(); g.wait_for_function("window.lecteur?.partition?.titre === 'Ode à la joie'"); g.wait_for_timeout(400); shot('lecteur'); g.click('#lecture'); g.wait_for_function('lecteur.moteur.niveau() > .005', timeout=20000); ok('morceau joué dans le lecteur', True); g.click('#apprendre'); g.wait_for_selector('.lecon'); ok('retour à la leçon', g.url.endswith('#4/morceau')); ok('aucune erreur JavaScript', not err, str(err[:3])); b.close()
finally: srv.terminate()
print('ÉCHECS :', ko); sys.exit(ko > 0)
