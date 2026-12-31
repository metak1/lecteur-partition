"""Mesure et compensation du délai d'un piano simulé en retard.  python tests/test_delai.py"""
import sys, subprocess, time, pathlib
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; ko = 0
FAUX = "(() => { const i = { name: 'FP-10', state: 'connected' }, a = { inputs: new Map([['1', i]]) }; navigator.requestMIDIAccess = async () => a; window.midi = m => i.onmidimessage({ data: [144, m, 90], target: i, timeStamp: performance.now() }); })()"
# joue sur les battements de la mesure, avec retard (s), dispersion (s) et une proportion de notes
BATTRE = """async ([ret, disp, part]) => { const { Moteur } = await import('./js/audio.js'), P = Moteur.prototype, vieux = P.clic, T = []; let M; P.clic = function (t, f) { M = this; T.push(t); return vieux.call(this, t, f); }; document.querySelector('[data-mesurer]').click(); while (T.length < 16) await new Promise(r => setTimeout(r, 10)); P.clic = vieux; const lat = () => Math.min(.3, M.ctx.outputLatency || M.ctx.baseLatency || 0);
 let n = 0; for (const t of T.slice(4)) { n++; const but = t + ret + (n % 2 ? disp : -disp); while (M.ctx.currentTime - lat() < but) await new Promise(r => setTimeout(r, 1)); if (n / 12 <= part) midi(60); } while (document.querySelector('[data-mesurer]').textContent === 'Arrêter') await new Promise(r => setTimeout(r, 30)); return [document.querySelector('.delai p').textContent, JSON.parse(localStorage.getItem('piano') ?? '{}').delai ?? 0]; }"""
JOUER = """async ret => { document.querySelector('[data-m=metro]').click(); const T = window.technique; while (!T.moteur?.joue) await new Promise(r => setTimeout(r, 5)); await Promise.all(T.P.map(async p => { for (;;) { const q = T.moteur.position(), b = q.avant !== undefined ? -q.avant : q.b; if (b >= p.t) break; await new Promise(r => setTimeout(r, 2)); } await new Promise(r => setTimeout(r, ret * 1000)); for (const l of p.L) midi(l.a.m); })); while (!T.bilan) await new Promise(r => setTimeout(r, 20)); return T.bilan; }"""
FRAPPER = """async ret => { const a = await import('./js/gravure.js'), E = a.lire(apprendre.question.haut).E.filter(e => e.notes.length && !e.suite), v = apprendre.depart; midi(60); while (apprendre.depart === v) await new Promise(r => setTimeout(r, 5)); const c = apprendre.ctx(), T = apprendre.depart, s = apprendre.secondes, lat = () => Math.min(.3, c.outputLatency || c.baseLatency || 0);
 for (const e of E) { while (c.currentTime - lat() < T + e.t * s + ret) await new Promise(r => setTimeout(r, 2)); midi(60); } while (!document.querySelector('.v button')) await new Promise(r => setTimeout(r, 30)); return [document.querySelector('.v').className, document.querySelector('.v').innerText]; }"""
def cas(nom, port, f):
    L = []; ok = lambda n, c, d='': L.append((bool(c), f'{nom} : {n}', d)); srv = subprocess.Popen([sys.executable, str(R / 'lancer.py'), str(port)], stdout=subprocess.DEVNULL); time.sleep(.5)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(channel='msedge'); c = b.new_context(viewport={'width': 390, 'height': 760}, device_scale_factor=2); c.add_init_script(FAUX); g = c.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e)))
            def ouvrir(page='technique.html#cinq'): g.goto(f'http://127.0.0.1:{port}/{page}'); g.wait_for_selector('#midi'); g.wait_for_timeout(300); g.click('#midi'); g.wait_for_selector('.delai:not([hidden])')
            f(g, ok, ouvrir); ok('aucune erreur', not err, str(err)); b.close()
    except Exception as e: ok('exécution', False, str(e)[:600])
    finally: srv.terminate()
    return L
def bluetooth(g, ok, ouvrir):
    ouvrir(); t, d = g.evaluate(BATTRE, [.18, .02, 1]); ok('180 ms mesurés', abs(d - 180) <= 30, t); g.screenshot(path=str(R / 'tests/captures/delai.png')); g.click('#fen-piano footer button.plein')
    r = g.evaluate(JOUER, .18); ok('jeu exact reconnu malgré le délai', r['propre'] and abs(r['moy']) < 35, str(r)); g.reload(); g.wait_for_selector('.sys'); g.click('#midi'); ok('délai gardé', f'{d} ms' in g.inner_text('.delai')); g.click('[data-zero]'); ok('remis à zéro', 'Mesure le délai' in g.inner_text('.delai')); g.click('#fen-piano footer button.plein')
    r = g.evaluate(JOUER, .18); ok('sans compensation : en retard', not r['propre'] or any('après' in x for x in r['dit']), str(r))
def limites(g, ok, ouvrir):
    ouvrir('apprendre.html'); t, d = g.evaluate(BATTRE, [.004, 0, 1]); ok('USB : presque rien', d <= 30, t); t, d2 = g.evaluate(BATTRE, [.1, 0, .4]); ok('trop peu de notes : refusé', d2 == d and 'Seulement' in t, t)
def rythme(g, ok, ouvrir):
    ouvrir('apprendre.html'); n = g.evaluate("import('./js/exercices.js').then(m => { for (let l = 0; l < m.EXERCICES.length; l++) for (let k = 0; k < m.EXERCICES[l].length; k++) if (m.EXERCICES[l][k].gen()[0]?.type === 'rythme') return [l + 1, 'abcdefgh'[k]]; })"); g.click('#fen-piano [data-non]')
    for d, juste in ((250, True), (0, False)):
        g.evaluate("d => localStorage.setItem('piano', JSON.stringify({ son: false, delai: d }))", d); g.goto(g.url.split('#')[0] + f'#{n[0]}/{n[1]}'); g.reload(); g.wait_for_selector('.pad'); g.evaluate("import('./js/midi.js').then(m => m.connecter())"); g.wait_for_timeout(200); r = g.evaluate(FRAPPER, .25); ok(f'leçon {n[0]}, rythme avec {d} ms compensés', ('juste' in r[0].split()) == juste, str(r))
def erreurs(g, ok, ouvrir):
    ouvrir(); t, d = g.evaluate(BATTRE, [.25, .12, 1]); ok('jeu irrégulier : refusé', d == 0 and 'irrégulières' in t, t)
    g.click('[data-mesurer]'); g.wait_for_function("document.querySelector('.delai p').textContent.startsWith('Écoute')"); g.click('[data-mesurer]'); ok('arrêt', 'Mesure le délai' in g.inner_text('.delai')); g.click('[data-mesurer]'); g.wait_for_timeout(300); g.click('[data-non]'); g.click('[data-m=pas]'); a = g.evaluate('technique.attendu()'); g.evaluate('m => midi(m)', a[0]); ok('fermer rend les notes à l’exercice', g.evaluate('technique.attendu()') != a)
    g.click('[data-m=pas]'); g.click('[data-m=ecoute]'); g.wait_for_timeout(500); g.click('#midi'); ok('ouvrir la fenêtre arrête l’écoute', g.evaluate('technique.mode === null'))
def long(g, ok, ouvrir):
    ouvrir(); t, d = g.evaluate(BATTRE, [.4, .02, 1]); ok('400 ms mesurés', abs(d - 400) <= 30, t); g.click('#fen-piano footer button.plein'); r = g.evaluate(JOUER, .4); ok('dernières notes prises en compte', r['propre'], str(r))
with ThreadPoolExecutor(5) as x: T = [x.submit(cas, n, 8200 + i, f) for i, (n, f) in enumerate([('bluetooth', bluetooth), ('limites', limites), ('rythme', rythme), ('erreurs', erreurs), ('long', long)])]
for t in T:
    for c, n, d in t.result(): ko += not c; print('OK   ' if c else 'ECHEC', n, d)
print('ÉCHECS :', ko); sys.exit(ko > 0)
