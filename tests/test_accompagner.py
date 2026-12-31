"""Accompagnement dans le navigateur : vrais appuis, pianiste simulé.  python tests/test_accompagner.py [ADRESSE]"""
import sys, subprocess, time, pathlib
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from test_nouveautes import FAUX
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; U = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8321/'
# Joue la note attendue dès que l'heure est venue, à l'allure demandée (1 = tempo écrit)
ROBOT = """async ([allure, max]) => { const L = lecteur, m = L.moteur, att = ms => new Promise(r => setTimeout(r, ms)); m.journal = []; window.joues = []; const jouer = () => { joues.push({ quand: m.ctx.currentTime, b: L.position }); for (const n of [...L.attente.but]) { midi(n); midi(n, false); } };
 let t = performance.now(); while (max-- > 0 && L.attente?.but) { const b = L.position; jouer(); if (!L.attente?.but) break; const d = L.attente.acc.prevu / allure * 1000; t += d; await att(Math.max(0, t - performance.now())); } }"""
def cas(nom, w, h):
    L = []; ok = lambda n, c, d='': L.append((bool(c), f'{nom} {w} : {n}', d))
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=['--autoplay-policy=no-user-gesture-required']); c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, color_scheme='dark' if w == 820 else 'light'); c.add_init_script(FAUX); g = c.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e))); J = g.evaluate; g.set_default_timeout(15000)
        def taper(texte, dans=''):
            e = g.locator(dans + ' >> visible=true').get_by_text(texte, exact=True).last if dans else g.get_by_text(texte, exact=True).last; e.scroll_into_view_if_needed(); r = e.bounding_box(); g.touchscreen.tap(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2); g.wait_for_timeout(150)
        def lancer(main):
            g.tap('#piano'); g.wait_for_selector('#fen-piano'); ok('choix de la main caché au départ', not g.is_visible('.mains-piano')); taper('Accompagné'); ok('choix de la main visible', g.is_visible('.mains-piano')); taper(main); g.screenshot(path=str(R / f'tests/captures/acc-fenetre-{w}.png')); taper('Commencer'); g.wait_for_timeout(350); ok('commence', J('!!lecteur.attente?.acc') and not g.locator('#fen-piano').count())
        try:
            g.goto(U); g.wait_for_function('window.lecteur?.partition')
            if nom != 'demo': g.set_input_files('#fichier', str(R / 'tests/pdf/k545-lily.pdf')); g.wait_for_function("lecteur.partition.jouables.length > 150 && !document.querySelector('#import').open", timeout=60000); J("document.querySelector('#rapport').close()"); g.wait_for_timeout(300)
            if nom == 'demo': # main gauche au pianiste, mélodie à l'appli, morceau entier à 1,6 fois le tempo
                g.tap('#haut'); lancer('Main gauche'); ok('les deux mains rétablies', g.get_attribute('#haut', 'aria-pressed') == 'true'); g.wait_for_function('lecteur.moteur.sons.size > 25'); J('window.fini = 0; 0'); J(ROBOT, [1.6, 99]); g.wait_for_function("document.querySelector('#guide-texte').textContent.startsWith('Terminé')")
                n, tot = J("[lecteur.moteur.journal.filter(x => x.accomp).length, lecteur.partition.jouables.filter(n => !n.portee).length]"); ok('toute la mélodie, une fois', n == tot, f'{n}/{tot}'); ok('jamais la main du pianiste', J("lecteur.moteur.journal.every(x => lecteur.partition.jouables.some(n => !n.portee && n.midi === x.midi && n.debut === x.debut))")); ok('l’allure suit', abs(J('lecteur.attente.acc.allure.r') - 1.6) < .15, J('lecteur.attente.acc.allure.r')); ok('un vrai son', J('lecteur.moteur.couches[1].size') > 0); g.tap('#guide-fin'); ok('réglage des mains rendu', g.get_attribute('#haut', 'aria-pressed') == 'false' and J('!lecteur.attente'))
            else:
                lancer('Main droite' if nom == 'droite' else 'Main gauche'); g.wait_for_function('lecteur.moteur.sons.size > 25'); J(ROBOT, [.8, 14]); g.screenshot(path=str(R / f'tests/captures/acc-jeu-{w}.png')); g.wait_for_timeout(1500)
                main = 0 if nom == 'droite' else 1; r = J("m => { const T = joues.at(-1).b, a = joues[0].b, bout = lecteur.position, A = lecteur.moteur.journal.filter(x => x.accomp), att = lecteur.partition.jouables.filter(n => +!!n.portee !== m && n.debut >= a - 1e-4 && n.debut < bout - 1e-4); return [A.length, att.length, T, bout]; }", main); ok('chaque note de l’autre main, une fois', r[0] == r[1] and r[1] > 3, str(r)); n0 = J('lecteur.moteur.journal.length'); g.wait_for_timeout(1200); ok('l’appli attend', J('lecteur.moteur.journal.length') == n0 and J('lecteur.attente.acc.position().reste') == 0); s = J("lecteur.vue.svgs.some(v => v._curseur.getAttribute('visibility') !== 'hidden')"); ok('curseur visible', s)
                # Mauvaise note : rien n'avance
                q = J('lecteur.position'); J('midi(21)'); ok('fausse note : rien ne bouge', J('lecteur.position') == q and J('lecteur.moteur.journal.length') == n0 and 'Reçu' in g.inner_text('#guide'))
                # Départ au milieu d'un silence de la main jouée : l'appli joue seule puis attend
                x = J("""m => { const P = lecteur.partition, N = P.jouables.filter(n => +!!n.portee === m && !n.ornement).map(n => n.debut), T = [...new Set(N)]; let k = 0; for (let i = 1; i < T.length; i++) if (T[i] - T[i - 1] > T[k + 1] - T[k]) k = i - 1; const t = T[k] + .1, e = document.querySelector('#barre'); lecteur.moteur.journal.length = 0; e.step = 'any'; e.value = t; e.dispatchEvent(new Event('input')); return [t, T[k + 1], P.jouables.filter(n => +!!n.portee !== m && n.debut >= t - 1e-4 && n.debut < T[k + 1] - 1e-4).length]; }""", main); g.wait_for_timeout(700); g.wait_for_function('lecteur.attente.acc.position().reste === 0', timeout=20000); g.wait_for_timeout(200); ok('départ dans un silence : l’appli joue seule', J('lecteur.moteur.journal.length') == x[2] and abs(J('lecteur.position') - x[1]) < 1e-6, str(x) + str(J('lecteur.moteur.journal.length')))
                # Boucle, puis écoute normale, puis arrêt
                g.tap('#boucle'); g.wait_for_timeout(200); J("document.querySelector('#debut').click()"); J(ROBOT, [1.8, 45]); r = J('[lecteur.moteur.boucle.debut, lecteur.moteur.boucle.fin]'); hors = J('([a, z]) => lecteur.moteur.journal.filter(x => x.debut < a - 1e-4 || x.debut >= z - 1e-4).length', r); tours = J("joues.filter(x => Math.abs(x.b - joues[0].b) < 1e-4).length"); ok('boucle : reste dedans et recommence', hors == 0 and tours > 1, f'{hors} {tours}'); g.tap('#boucle')
                g.tap('#lecture'); g.wait_for_function('lecteur.enLecture && lecteur.moteur.joue'); g.wait_for_timeout(200); n = J('lecteur.moteur.journal.filter(x => x.accomp).length'); g.wait_for_timeout(900); ok('écoute normale : l’accompagnement se tait', J('lecteur.moteur.journal.filter(x => x.accomp).length') == n); J('midi(21)'); ok('jouer reprend la main', J('!lecteur.enLecture && !!lecteur.attente?.but')); g.tap('#guide-fin'); g.wait_for_timeout(200); n = J('lecteur.moteur.journal.length'); g.wait_for_timeout(700); ok('Arrêter : silence', J('lecteur.moteur.journal.length') == n and J('!lecteur.attente') and g.get_attribute('#piano', 'aria-pressed') == 'false')
        except Exception as e: ok('exécution', False, str(e)[:400])
        ok('aucune erreur', not err, str(err[:2])); b.close()
    return L
srv = subprocess.Popen([sys.executable, str(R / 'lancer.py'), '8321'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(.6); ko = 0
try:
    with ThreadPoolExecutor(4) as x: T = list(x.map(lambda a: cas(*a), [('demo', 820, 1180), ('droite', 390, 760), ('gauche', 1000, 800)]))
finally: srv.terminate()
for t in T:
    for c, n, d in t: ko += not c; print('OK   ' if c else 'ECHEC', n, d)
print('ÉCHECS :', ko); sys.exit(ko > 0)
