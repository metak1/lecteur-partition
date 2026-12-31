"""Section Technique, dans Edge.  python tests/test_technique.py mobile|bureau 1|2   (1 : pages, réglages, écoute, pas à pas, séance ; 2 : métronome, jugement, accords éclair)"""
import sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; mode, part = sys.argv[1], int(sys.argv[2]); mob = mode == 'mobile'; cap = R / 'tests/captures'; port = 8170 + part * 2 + mob; ko = 0
def ok(nom, c, det=''):
    global ko; ko += not c; print('OK   ' if c else 'ECHEC', nom, det)
FAUX = """(() => { const i = { name: 'Piano de test', state: 'connected', onmidimessage: null }, a = { inputs: new Map(), onstatechange: null }; window.brancher = () => { a.inputs.set('1', i); a.onstatechange?.({}); }; navigator.requestMIDIAccess = async () => a;
 window.midi = (m, on = true, f = 90) => i.onmidimessage({ data: [on ? 0x90 : 0x80, m, on ? f : 0], target: i, timeStamp: performance.now() }); })()"""
# joue l'exercice avec le métronome ; o : { dec: décalage en s, rate: notes sautées, faible: main+doigt joué doucement }
JOUER = """async o => { document.querySelector('[data-m=metro]').click(); const T = window.technique; while (!T.moteur?.joue) await new Promise(r => setTimeout(r, 10)); const M = T.moteur, v = T.tempo / 60; let n = 0;
 for (const p of T.P) { const c = p.t + (o.dec ?? 0) * v; for (;;) { const q = M.position(), b = q.avant !== undefined ? -q.avant : q.b; if (b >= c) break; await new Promise(r => setTimeout(r, 2)); } for (const l of p.L) { if (o.rate && n++ % o.rate === 0) continue; midi(l.a.m, true, o.faible === `${l.h}${l.a.f}` ? 40 : 90); midi(l.a.m, false); } }
 while (!T.bilan) await new Promise(r => setTimeout(r, 30)); return T.bilan; }"""
srv = subprocess.Popen([sys.executable, str(R / 'lancer.py'), str(port)], stdout=subprocess.DEVNULL); U = f'http://127.0.0.1:{port}/technique.html'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge'); c = b.new_context(viewport={'width': 390, 'height': 760} if mob else {'width': 1000, 'height': 800}, device_scale_factor=2 if mob else 1, color_scheme='dark' if mob else 'light'); c.add_init_script(FAUX); g = c.new_page(); err = []; time.sleep(.5)
        g.on('pageerror', lambda e: err.append(str(e))); g.on('console', lambda m: m.type == 'error' and err.append(m.text)); J = g.evaluate; shot = lambda n, f=False: g.screenshot(path=str(cap / f'tech-{mode}-{n}.png'), full_page=f); attend = lambda f, t=20000: g.wait_for_function(f, timeout=t); large = lambda: J('document.documentElement.scrollWidth <= innerWidth')
        VIS = "[...document.querySelectorAll('.modes button, .tempo button, .piano')].every(e => { const r = e.getBoundingClientRect(); return r.width > 20 && r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; })"
        def va(h): g.goto(U + '#'); g.goto(U + h); g.wait_for_timeout(60)
        if part == 1:
            g.goto(U); g.wait_for_selector('.etapes'); ok('accueil', g.locator('.etapes li').count() == 6 and large()); shot('accueil', True); ids = J("import('./js/technique/exos.js').then(m => m.EXOS.map(x => x.id))"); mal = []
            for x in ids:
                va('#' + x); g.wait_for_selector('.sys')
                if not large() or not J(VIS) or J("document.querySelectorAll('.portees .musique').length && [...document.querySelectorAll('.portees .musique')].some(s => s.getBoundingClientRect().right > innerWidth)"): mal.append(x)
                if x in ('majeures', 'renversements', 'trois-deux', 'blues12', 'hanon'): shot(x)
            ok(f'{len(ids)} exercices, commandes et clavier visibles', not mal, str(mal))
            va('#majeures'); g.click('.reglages'); ok('douze tonalités', g.locator('.tons button').count() == 12); g.click('.tons button:nth-child(4)'); g.click("dialog [data-k=mains][data-v='2']"); g.click("dialog [data-k=oct][data-v='2']"); ok('réglages lisibles', J("(d => d.scrollWidth <= d.clientWidth)(document.querySelector('dialog'))")); shot('reglages'); g.click('[data-ok]'); g.wait_for_timeout(100)
            ok('réglages appliqués', J('[technique.o.ton, technique.o.mains, technique.o.oct]') == [9, '2', 2], g.inner_text('.reglages')); shot('la-2-octaves'); g.reload(); g.wait_for_selector('.sys'); ok('réglages gardés', J('technique.o.ton') == 9)
            J("() => { for (let i = 0; i < 60; i++) document.querySelector('[data-t=\"1\"]').click(); }"); g.click('[data-m=ecoute]'); attend('technique.moteur?.niveau() > .004'); attend("document.querySelectorAll('.piano .main0').length && document.querySelectorAll('.piano .main1').length && document.querySelector('.ev.ici')"); g.wait_for_timeout(700); shot('ecoute'); ok('écoute : son, touches et notes allumées', True); ok('doigts sur les touches', g.locator('.piano b').count() >= 1); attend('technique.mode === null', 30000); ok('fin de l’écoute', True)
            va('#cinq'); g.click('[data-m=pas]'); g.wait_for_timeout(100); m = J('technique.attendu()'); tap = "m => document.querySelector(`.piano [data-midi='${m}']`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))"
            J(tap, m[0] + 1); ok('fausse note signalée, on attend', J('technique.attendu()') == m and g.locator('.ev.mauvais').count() == 1); shot('pas')
            for _ in range(99):
                L = J('technique.attendu()')
                if not L: break
                for n in L: J(tap, n)
            ok('pas à pas terminé', '1 hésitation' in g.inner_text('.bulle'), g.inner_text('.bulle p'))
            g.goto(U + '#'); g.wait_for_selector('.etapes'); g.click('text=Commencer la séance'); g.wait_for_selector('.bandeau'); ton = J('technique.o.ton'); ok('étape de séance', 'Étape 1 sur 6' in g.inner_text('.bandeau')); shot('seance')
            for k in range(6): g.wait_for_selector('.bandeau'); g.click('.bandeau button'); g.wait_for_timeout(80)
            g.wait_for_selector('.etapes'); ok('séance terminée', g.locator('.etapes .faite').count() == 6 and 'Séance terminée' in g.inner_text('.jour')); g.click('[data-k=niv][data-v="3"]'); g.click('[data-k=duree][data-v="10"]'); ok('séance courte, avancée', g.locator('.etapes li').count() == 4)
            r = J("""import('./js/technique.js').then(() => 1)"""); va('#methodes'); ok('méthodes', g.locator('.methode').count() == 12 and large()); shot('methodes'); g.click('text=Gamme en rythmes'); g.wait_for_selector('.sys'); ok('méthode ouverte avec ses réglages', J('technique.o.ryt') == 'long')
            g.goto(U.replace('technique', 'apprendre')); g.wait_for_selector('.onglets'); shot('onglets'); g.click('.onglets a:nth-child(2)'); g.wait_for_selector('.etapes'); ok('passage des leçons à la technique', True); ok('PDF servi', c.request.get(U.replace('technique.html', 'cours/technique.pdf')).ok)
        else:
            va('#cinq'); g.wait_for_selector('.sys'); J("() => { for (let i = 0; i < 20; i++) document.querySelector('[data-t=\"1\"]').click(); }"); t0 = J('technique.tempo'); g.click('[data-m=metro]'); attend("document.querySelector('.decompte')"); shot('decompte'); ok('décompte affiché', True); J('technique.moteur.journalClics = []'); attend("document.querySelector('.bulle button')", 40000)
            K = J('technique.moteur.journalClics'); e = [y - x for x, y in zip(K, K[1:])]; ok('métronome régulier', len(K) >= 10 and max(abs(x - 60 / t0) for x in e) < .002, f'{len(K)} battements à {t0}'); ok('sans piano : on me demande', 'propre' in g.inner_text('.bulle')); shot('question')
            for k in range(3):
                if k: J("() => { document.querySelector('[data-m=metro]').click(); }"); attend("[...document.querySelectorAll('.bulle button')].some(b => b.textContent === 'Oui, propre')", 40000)
                g.click('text=Oui, propre')
            ok('trois fois propre : +5 %', J('technique.tempo') == round(t0 * 1.05) and str(t0) in g.inner_text('.fiche'), g.inner_text('.bulle p')); shot('palier')
            for k in range(2): J("() => { document.querySelector('[data-m=metro]').click(); }"); attend("[...document.querySelectorAll('.bulle button')].some(b => b.textContent === 'Pas encore')", 40000); g.click('text=Pas encore')
            ok('deux ratés : -10 %', J('technique.tempo') < t0, str(J('technique.tempo')))
            g.click('#midi'); J('brancher()'); g.click('#fen-piano footer button.plein'); g.wait_for_timeout(150); r = J(JOUER, {}); ok('jeu exact : propre', r['propre'] and r['bons'] == r['total'] and r['reg'] < 25, str(r)); shot('juge')
            va('#zigzag'); r = J(JOUER, {'rate': 4}); ok('notes sautées : pas propre', not r['propre'] and r['bons'] < r['total'], str(r['dit'])); shot('rate'); ok('notes manquées en rouge', g.locator('.ev.mauvais').count() == r['total'] - r['bons'])
            va('#lie-pique'); r = J(JOUER, {'dec': .07, 'faible': '04'}); ok('retard et doigt faible reconnus', any('après le métronome' in x for x in r['dit']) and any('4<sup>' in x and 'droite' in x for x in r['dit']), str(r['dit'])); ok('mains ensemble', r['total'] == 34 and r['bons'] == 34, str(r['bons']))
            va('#eclair'); g.wait_for_selector('.carte h2'); shot('eclair')
            for k in range(12):
                L = J('technique.attendu()')
                if k == 2: J('midi(61 + (technique.attendu()[0] % 2)); midi(66)')
                if k == 4: g.click('[data-voir]'); shot('eclair-voir'); g.click('.bulle button:nth-of-type(1)'); g.wait_for_timeout(50); continue
                for m in L: J('m => { midi(m); midi(m, false); }', m)
                if k < 11: attend(f'technique.numero === {k + 1}')
            attend('technique.fini'); ok('accords éclair, bilan', 'par accord' in g.inner_text('.bilan'), g.inner_text('.bilan').replace('\n', ' ')); shot('eclair-bilan'); g.goto(U + '#'); g.wait_for_selector('.etapes'); ok('progression sur l’accueil', '1 / 12' in g.inner_text('#f-doigts'), g.inner_text('.semaine .note')); shot('progression')
        ok('aucune erreur JavaScript', not err, str(err[:3])); b.close()
finally: srv.terminate()
print('ÉCHECS :', ko); sys.exit(ko > 0)
