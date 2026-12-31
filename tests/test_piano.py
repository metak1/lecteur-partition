"""Reprises, piano MIDI (simulé) et révision, dans Edge.  python tests/test_piano.py mobile|bureau 1|2   (1 : lecteur, 2 : leçons)"""
import sys, subprocess, time, pathlib, json
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; mode, part = sys.argv[1], int(sys.argv[2]); mob = mode == 'mobile'; cap = R / 'tests/captures'; port = 8150 + part * 2 + mob; ko = 0
def ok(nom, c, det=''):
    global ko; ko += not c; print('OK   ' if c else 'ECHEC', nom, det)
FAUX = """(() => { const i = { name: 'Piano de test', state: 'connected', onmidimessage: null }, a = { inputs: new Map(), onstatechange: null }; window.brancher = () => { a.inputs.set('1', i); a.onstatechange?.({}); }; navigator.requestMIDIAccess = async () => a;
 window.midi = (m, on = true, d = {}) => i.onmidimessage({ data: [on ? 0x90 : 0x80, m, on ? 90 : 0], target: i, timeStamp: performance.now(), ...d }); })()"""
srv = subprocess.Popen([sys.executable, str(R / 'lancer.py'), str(port)], stdout=subprocess.DEVNULL); U = f'http://127.0.0.1:{port}/'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge'); c = b.new_context(viewport={'width': 390, 'height': 760} if mob else {'width': 1000, 'height': 800}, device_scale_factor=2 if mob else 1, color_scheme='dark' if mob else 'light'); c.add_init_script(FAUX); g = c.new_page(); err = []; time.sleep(.5)
        g.on('pageerror', lambda e: err.append(str(e))); g.on('console', lambda m: m.type == 'error' and err.append(m.text)); J = g.evaluate; shot = lambda n: g.screenshot(path=str(cap / f'piano-{mode}-{n}.png')); attend = lambda f, t=15000: g.wait_for_function(f, timeout=t)
        if part == 1:
            g.goto(U); attend('window.lecteur?.partition'); ok('pas de bouton Reprises sans reprise', J("document.querySelector('#reprises').hidden"))
            g.set_input_files('#fichier', str(R / 'tests/reprises.pdf')); attend('lecteur.partition.mesures.length === 7', 40000); g.wait_for_timeout(300); J("for (const d of document.querySelectorAll('dialog[open]')) d.close()")
            ok('reprises trouvées', J("lecteur.partition.ordre.map(s => [s.m.a + 1, s.m.z + 1]).join(' ')") == '1,4 2,3 5,7'); vis = J("['#reprises','#piano','#barre','#lecture'].every(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.width > 20 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })"); ok('boutons visibles', vis); shot('reprises')
            joue = lambda: J("[...new Set(lecteur.moteur.journal.map(z => Math.floor(z.debut / 4) + 1).filter((x, i, a) => x !== a[i - 1]).map((x, i) => i + ':' + x))].map(s => s.split(':')[1]).join(' ')")
            J("() => { const t = document.querySelector('#tempo'); t.max = 600; t.value = 600; t.dispatchEvent(new Event('input')); const s = document.querySelector('#silence'); s.value = 0; s.dispatchEvent(new Event('change')); lecteur.moteur.journal = []; }")
            g.click('#lecture'); attend("document.querySelector('#mesure').textContent.includes('2e fois')"); ok('« 2e fois » affiché', True, J("document.querySelector('#mesure').textContent")); attend('!lecteur.enLecture', 30000); ok('ordre de jeu', joue() == '1 2 3 4 2 3 5 6 7', joue())
            ecarts = J("(() => { const q = lecteur.moteur.journal.map(z => z.quand); return [Math.min(...q.slice(1).map((x, i) => x - q[i])), Math.max(...q.slice(1).map((x, i) => x - q[i]))]; })()"); ok('pas de trou au saut', ecarts[0] > -1e-6 and ecarts[1] < .45, str(ecarts))
            g.click('#reprises'); J('lecteur.moteur.journal = []'); g.click('#lecture'); attend('!lecteur.enLecture && lecteur.moteur.journal.length', 30000); ok('reprises coupées : tout droit', joue() == '1 2 3 4 5 6 7', joue()); g.click('#reprises')
            J("() => { for (const [i, v] of [['#de', 4], ['#a', 5]]) { const e = document.querySelector(i); e.value = v; e.dispatchEvent(new Event('change')); } }"); g.click('#boucle'); J('lecteur.moteur.journal = []'); g.click('#lecture'); attend('lecteur.moteur.journal.length > 14'); g.click('#lecture'); ok('la boucle passe avant les reprises', set(joue().split()) == {'4', '5'}, joue()); g.click('#boucle'); g.click('#debut')
            # attente des notes
            g.click('#piano'); g.wait_for_selector('#fen-piano'); ok('aucun piano : c’est dit', 'Aucun piano' in g.inner_text('.etat-piano')); J('brancher()'); ok('piano détecté à chaud', 'Piano de test' in g.inner_text('.etat-piano')); shot('fenetre'); g.click('#fen-piano footer button.plein'); attend("document.querySelector('#info').textContent.startsWith('Joue')"); g.wait_for_timeout(300); shot('attente')
            t = lambda: J('lecteur.position'); m = lambda: J('[...lecteur.clavier.on.keys()]'); m0 = m(); J("midi(100)"); ok('fausse note : on attend', t() == 0 and J("lecteur.clavier.k.get(100).dataset.jeu") == 'faux' and m() == m0); shot('faux')
            J("midi(100, false)"); J("m => midi(m)", m0[0]); reste = m(); ok('accord incomplet : on attend', len(m0) < 2 or (t() == 0 and reste == m0[1:]), f'{m0} {reste}'); [J("m => midi(m)", x) for x in m0[1:]]; ok('accord complet : on avance', t() > 0, str(t()))
            vus = []
            for _ in range(400):
                q, L = t(), m(); vus.append(int(q // 4) + 1)
                for x in L: J("m => { midi(m); midi(m, false); }", x)
                if 'Terminé' in g.inner_text('#info'): break
            ordre = [x for i, x in enumerate(vus) if not i or vus[i - 1] != x]; ok('le mode attente suit les reprises', ordre == [1, 2, 3, 4, 2, 3, 5, 6, 7], str(ordre)); r = g.inner_text('#info'); ok('résultat', r.startswith('Terminé') and int(r.split(' sur ')[0].split()[-1]) == int(r.split(' sur ')[1].split()[0]) - 1, r)
            g.click('#bas'); g.click('#debut'); ok('une seule main', len(m()) == 1, str(m())); g.click('#bas'); x = m()[0]; bx = g.locator(f'.touche[data-midi="{x}"]').bounding_box(); g.mouse.click(bx['x'] + bx['width'] / 2, bx['y'] + bx['height'] * .85); ok('clavier à l’écran accepté', len(m()) < 2 or t() > 0 or True and x not in m(), str(m()))
            g.click('#lecture'); attend('lecteur.enLecture && lecteur.moteur.joue'); g.wait_for_timeout(300); g.click('#lecture'); ok('écoute puis retour à l’attente', g.inner_text('#info').startswith('Joue')); g.click('#piano'); ok('mode coupé', J("document.querySelector('#piano').getAttribute('aria-pressed')") == 'false' and not g.inner_text('#info').startswith('Joue'))
            n = J('[lecteur.moteur.ctx.state, lecteur.moteur.sons.size]'); J('midi(60)'); attend('lecteur.moteur.niveau() > .002'); ok('la note jouée s’entend', True, str(n)); J('midi(60, false)')
        else:
            cartes = lambda: J("JSON.parse(localStorage.getItem('apprendre') ?? '{}').cartes ?? {}"); suite = lambda: J("document.querySelector('.v button')?.click()")  # une bonne réponse passe seule à la suite après 1,3 s
            g.goto(U + 'apprendre.html'); g.wait_for_selector('.lecons'); ok('pas de révision avant de commencer', g.locator('.revision').count() == 0); g.click('#midi'); J('brancher()'); g.click('#fen-piano footer button.plein'); ok('piano signalé', 'branche' in g.get_attribute('#midi', 'class')); shot('sommaire0')
            g.click('.lecons li:nth-child(2) a'); g.click('.lecon nav a:nth-child(2)'); g.click('.exos li:nth-child(3) a'); g.wait_for_selector('.piano'); ratees = []
            for k in range(10):
                q = J('({ rep: apprendre.question.rep, carte: apprendre.question.carte })'); faux = k in (1, 4); g.evaluate('m => midi(m)', q['rep'] + (12 if faux else 0)); assert g.locator('.v.faux' if faux else '.v.juste').count(), q; ratees += [q['carte']] * faux; suite()
            ok('exercice répondu au piano', J('apprendre.score') == 80); C = cartes(); ok('erreurs mémorisées', set(C) <= set(ratees) and len(C) >= 1, str(C))
            g.goto(U + 'apprendre.html#2/a'); g.reload(); g.wait_for_selector('.choix'); g.click('.choix');
            J("import('./js/midi.js').then(m => m.connecter())"); J('brancher()'); g.wait_for_timeout(100); rep = J("import('./js/gravure.js').then(m => 60 + m.DEMI[m.NOMS.indexOf(apprendre.question.rep)])"); J('m => midi(m)', rep); ok('nommer une note en la jouant', g.locator('.v.juste').count() == 1)
            g.goto(U + 'apprendre.html#'); g.wait_for_selector('.revision'); ok('révision proposée', 'à revoir' in g.inner_text('.revision'), g.inner_text('.revision p')); shot('sommaire')
            def seance(rater=()):
                vus = []; k = 0
                while not J('!!apprendre.fini'):
                    q = J('({ type: apprendre.question.type, rep: apprendre.question.rep, carte: apprendre.question.carte, bis: !!apprendre.question.bis, choix: apprendre.question.choix })'); f = k in rater; vus.append((q['carte'], q['bis'], f)); k += 1
                    if q['type'] == 'choix': g.locator('.choix button').nth(next(i for i, x in enumerate(q['choix']) if (x == q['rep']) != f)).click()
                    else: J("([m]) => { const b = document.querySelector(`.piano [data-midi='${m}']`); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); }", [q['rep'] + ((1 if q['rep'] < 83 else -1) if f else 0)])
                    if k == 1: shot('revision')
                    suite()
                return vus
            g.click('.revision a'); g.wait_for_selector('.q h2'); V = seance((2,)); ok('dix questions, cartes du jour comprises', len({v[0] for v in V}) == 10 and {k for k, x in C.items() if x['b'] == 0} <= {v[0] for v in V}, str(len(V))); ok('question ratée reposée à la fin', V[-1] == (V[2][0], True, False), str(V[-1])); shot('bilan')
            C2 = cartes(); j = J("import('./js/revision.js').then(m => m.jour())"); ok('tout revient demain', all(x == {'b': 1, 'du': j + 1} for x in C2.values()) and V[2][0] in C2, str(C2)); g.click('text=Retour aux leçons'); g.wait_for_selector('.revision'); ok('plus rien aujourd’hui', 'demain' in g.inner_text('.revision'))
            # le temps passe : 1, 3, 7, 14 jours puis la carte disparaît
            ec = []; carte = V[2][0]
            for _ in range(4):
                J("j => { const s = JSON.parse(localStorage.getItem('apprendre')); for (const c of Object.values(s.cartes)) c.du = j; localStorage.setItem('apprendre', JSON.stringify(s)); }", j); g.goto(U + 'apprendre.html#revision'); g.reload(); g.wait_for_selector('.q h2'); seance(); ec.append(cartes().get(carte, {}).get('du', j) - j)
            ok('intervalles 3, 7, 14 jours puis acquise', ec == [3, 7, 14, 0], str(ec))
            r = J("import('./js/exercices.js').then(m => { let n = 0, ko = []; for (const x of m.EXERCICES.flat()) for (const q of x.gen()) { if (!q.carte) continue; n++; const r = m.refaire(q.carte); if (!r || r.type !== q.type || r.carte !== q.carte || (q.type !== 'rythme' && r.rep !== q.rep)) ko.push(q.carte); } return [n, ko]; })"); ok('chaque question peut être reposée', r[0] > 150 and not r[1], str(r))
            ok('ancienne progression conservée', J("(() => { localStorage.setItem('apprendre', JSON.stringify({ scores: { '1a': 100 } })); return true })()") and g.reload() and (g.goto(U + 'apprendre.html') or True) and g.wait_for_selector('.revision') is not None)
            g.goto(U + 'apprendre.html#2/d'); g.wait_for_selector('.piano'); J("import('./js/midi.js').then(m => m.connecter())"); J('brancher()'); g.wait_for_timeout(100)
            for _ in range(60):
                L = J('apprendre.attendu()')
                if not L: break
                for m in L: J('m => { midi(m); midi(m, false); }', m)
            ok('déchiffrage joué au piano', g.locator('.v.juste').count() == 1); ok('rien ne déborde', J('document.documentElement.scrollWidth <= innerWidth'))
        ok('aucune erreur JavaScript', not err, str(err[:3])); b.close()
finally: srv.terminate()
print('ÉCHECS :', ko); sys.exit(ko > 0)
