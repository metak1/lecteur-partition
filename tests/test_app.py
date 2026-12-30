"""Tests de l'app dans Edge/Chromium. python tests/test_app.py mobile|bureau [dossier captures]"""
import sys, subprocess, time, pathlib, json
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; mode = sys.argv[1]; cap = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else R / 'tests' / 'captures'); cap.mkdir(exist_ok=True)
W, H = (390, 760) if mode == 'mobile' else (1000, 800); port = 8123 if mode == 'mobile' else 8124
srv = subprocess.Popen([sys.executable, str(R / 'lancer.py'), str(port)], stdout=subprocess.DEVNULL); ko = 0
def ok(nom, c, det=''):
    global ko; ko += not c; print(('OK   ' if c else 'ECHEC'), nom, det)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge', args=['--autoplay-policy=user-gesture-required'])
        c = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2 if mode == 'mobile' else 1, has_touch=mode == 'mobile', color_scheme='dark' if mode == 'mobile' else 'light')
        g = c.new_page(); err = []; g.on('pageerror', lambda e: err.append(str(e))); g.on('console', lambda m: m.type == 'error' and err.append(m.text)); g.on('requestfailed', lambda r: err.append(r.url + ' ' + str(r.failure)))
        time.sleep(.5); g.goto(f'http://127.0.0.1:{port}/'); g.wait_for_function('window.lecteur?.partition'); g.wait_for_timeout(400)
        J = g.evaluate; shot = lambda n: g.screenshot(path=str(cap / f'{mode}-{n}.png'))
        ok('vue par défaut', J("document.querySelector('#zone').dataset.vue") == ('defile' if mode == 'mobile' else 'page'))
        vis = "() => ['#debut','#lecture','#barre','#tempo','#haut','#bas','#noms','#boucle','#de','#a','#silence','#clavier','#v-page','#importer'].filter(s => { const r = document.querySelector(s).getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2); return !(r.width > 0 && r.left >= 0 && r.right <= innerWidth + .5 && r.top >= 0 && r.bottom <= innerHeight + .5 && e && document.querySelector(s).contains(e)); })"
        for v in ('page', 'defile'):
            g.click('#v-' + v); g.wait_for_timeout(500); shot(v); cache = J(vis); ok(f'commandes visibles ({v})', not cache, str(cache)); ok(f'page non défilante ({v})', J('document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth'))
        ok('88 touches et Do du milieu', J("document.querySelectorAll('.touche').length === 88 && document.querySelector('.milieu').parentNode.dataset.midi === '60'"))
        # note touchée en pause
        g.evaluate("document.querySelector('#zone').scrollTo(0,0)"); g.wait_for_timeout(150)
        pt = lambda i: J("""i => { const n = lecteur.partition.notes[i], v = lecteur.vue.svgs[n.systeme], s = lecteur.partition.systemes[n.systeme], r = v.getBoundingClientRect(), k = r.width / s.largeur; return { x: r.left + n.x * k, y: r.top + (n.y + s.margeHaut) * k, nom: n.nom + n.octave, midi: n.midi, t: n.debut } }""", i)
        n = pt(J("lecteur.partition.notes.findIndex(n => n.mesure === 1 && n.debut === 1 && n.portee === 0)")); g.mouse.click(n['x'], n['y']); g.wait_for_function('lecteur.moteur.sons.size === 30', timeout=20000); g.mouse.click(n['x'], n['y']); fort = g.wait_for_function('() => { const n = lecteur.moteur.niveau(); return n > .001 && n }', timeout=5000).json_value()
        r = J("""() => { const m = lecteur.moteur, d = new Float32Array(m.sonde.frequencyBinCount); m.sonde.fftSize = 16384; const e = new Float32Array(m.sonde.frequencyBinCount); m.sonde.getFloatFrequencyData(e); return { on: [...lecteur.clavier.on.keys()], bulle: document.querySelector('.bulle text')?.textContent, info: document.querySelector('#info').textContent, niveau: m.niveau() } }"""); g.wait_for_timeout(350)
        pic = J("""() => { const m = lecteur.moteur, e = new Float32Array(m.sonde.frequencyBinCount); m.sonde.getFloatFrequencyData(e); let k = 5; for (let i = 5; i < e.length; i++) if (e[i] > e[k]) k = i; m.sonde.fftSize = 2048; return k * m.ctx.sampleRate / 16384 }"""); f = 440 * 2 ** ((n['midi'] - 69) / 12)
        ok('note touchée en pause', r['on'] == [n['midi']] and r['bulle'] == n['nom'] == r['info'] and fort > .001, f"{n['nom']} {r}"); ok('hauteur entendue', min(abs(pic / (f * h) - 1) for h in (1, 2, 3)) < .02, f'pic {pic:.0f} Hz, attendu {f:.0f}'); shot('note')
        # à côté : tout ce qui sonne
        x = J("""() => { const v = lecteur.vue.svgs[0], s = lecteur.partition.systemes[0], r = v.getBoundingClientRect(), k = r.width / s.largeur, n = lecteur.partition.notes.find(n => n.mesure === 1 && n.debut === 1); return [r.left + n.x * k, r.top + (s.margeHaut + (s.portees[0][1] + s.portees[1][0]) / 2) * k] }"""); g.mouse.click(*x); g.wait_for_timeout(100)
        att = J("[...new Set(lecteur.partition.notes.filter(n => n.debut <= 1 && n.debut + n.duree > 1).map(n => n.midi))].sort()"); ok('toucher à côté : les deux mains', sorted(J('[...lecteur.clavier.on.keys()]')) == att and len(att) > 1, str(att))
        # silence de départ (2 mesures par défaut)
        ok('silence par défaut = 2', J("document.querySelector('#silence').value") == '2'); g.click('#debut'); J("lecteur.moteur.journal = []"); g.click('#lecture'); g.wait_for_function('lecteur.moteur.segs.length > 0'); g.wait_for_timeout(500); shot('decompte')
        d = J("({n: document.querySelector('.decompte text')?.textContent, on: lecteur.clavier.on.size, j: lecteur.moteur.journal.length, s: lecteur.moteur.niveau(), t0: lecteur.moteur.segs[0].t, v: lecteur.moteur.vitesse(0)})"); ok('décompte affiché, touches allumées, silence', d['n'] in ('8', '7') and d['on'] >= 2 and d['j'] == 0 and d['s'] < .001, str(d))
        # début réel et ponctualité
        g.wait_for_function('lecteur.moteur.journal.length > 12', timeout=15000); j = J('lecteur.moteur.journal'); v = d['v']; ok('silence de 2 mesures exactes', abs(j[0]['quand'] - d['t0'] - 8 / v) < .02, f"{j[0]['quand'] - d['t0']:.3f} s, attendu {8 / v:.3f}")
        ec = max(abs((q['quand'] - j[0]['quand']) - (q['debut'] - j[0]['debut']) / v) for q in j); ok('notes au bon moment', ec < .002, f'écart max {ec * 1000:.2f} ms'); g.wait_for_timeout(300); niv = [J('lecteur.moteur.niveau()') for _ in range(5)]; ok('signal audio non nul', max(niv) > .005, f'{max(niv):.3f}'); shot('lecture')
        syn = J("""() => { const t = lecteur.moteur.position().b, c = lecteur.vue.xA(t), l = +lecteur.vue.svgs[c.s]._curseur.getAttribute('x1'); return { t, ecart: Math.abs(l - c.x), tetes: lecteur.vue.allumees.size, touches: lecteur.clavier.on.size, son: lecteur.moteur.muet.paused, r: (r => r.left)(lecteur.vue.svgs[c.s]._curseur.getBoundingClientRect()) } }"""); ok('curseur, surlignage et piste muette', syn['ecart'] < 60 and syn['tetes'] and syn['touches'] and not syn['son'] and 0 < syn['r'] < W, str(syn))
        # tempo pendant la lecture
        J("lecteur.moteur.journal = []"); g.evaluate("() => { const t = document.querySelector('#tempo'); t.value = 50; t.dispatchEvent(new Event('input')) }"); g.wait_for_function("new Set(lecteur.moteur.journal.slice(3).map(z => z.debut)).size >= 4", timeout=15000); j = J('lecteur.moteur.journal'); q = j[3:]; pente = (q[-1]['quand'] - q[0]['quand']) / (q[-1]['debut'] - q[0]['debut']); ok('tempo changé en cours de lecture', abs(pente * v / 2 - 1) < .01, f'{60 / pente:.1f} à la noire, base {60 * v:.1f}; {len(q)} notes'); ok('hauteur inchangée au ralenti', J("[...lecteur.moteur.actives].every(v => Math.abs(v.src.playbackRate.value - 1) < .07)"))
        g.click('#valtempo'); ok('lecture continue', J('lecteur.enLecture'))
        # toucher pendant la lecture
        cible = J("() => { const z = document.querySelector('#zone').getBoundingClientRect(); const L = lecteur.partition.notes.map((n, i) => { const v = lecteur.vue.svgs[n.systeme], r = v.getBoundingClientRect(), s = lecteur.partition.systemes[n.systeme], k = r.width / s.largeur; return { x: r.left + n.x * k, y: r.top + (n.y + s.margeHaut) * k, t: n.debut } }).filter(q => q.x > 20 && q.x < z.right - 20 && q.y > z.top + 5 && q.y < z.bottom - 5); return L.at(-1) }"); g.mouse.click(cible['x'], cible['y']); g.wait_for_timeout(120); t = J('lecteur.moteur.position().b'); ok('toucher déplace la lecture', cible['t'] - .1 <= t < cible['t'] + 1, f"{t:.2f} / {cible['t']}")
        g.keyboard.press('Space'); g.wait_for_timeout(150); e = J("({l: lecteur.enLecture, on: lecteur.clavier.on.size, t: lecteur.position})"); ok('espace = pause, touches gardées', not e['l'] and e['on'] > 0, str(e)); g.wait_for_timeout(600); ok('silence après pause', J('lecteur.moteur.niveau()') < .002)
        # boucle
        g.fill('#de', '2'); g.press('#de', 'Tab'); g.fill('#a', '2'); g.press('#a', 'Tab'); g.click('#boucle'); g.select_option('#silence', '0'); g.evaluate("() => { const t = document.querySelector('#tempo'); t.value = 150; t.dispatchEvent(new Event('input')); lecteur.moteur.journal = [] }"); g.click('#lecture'); g.wait_for_timeout(4600); shot('boucle'); j = J('lecteur.moteur.journal'); m = J("lecteur.partition.mesures.find(m => m.n === 2)"); deb = [z['quand'] for z in j if z['debut'] == m['debut']]; deb = sorted(set(round(z, 4) for z in deb)); per = m['duree'] / (v * 1.5)
        ok('boucle sans coupure', len(deb) >= 2 and all(abs(y - x - per) < .002 for x, y in zip(deb, deb[1:])) and all(m['debut'] <= z['debut'] < m['debut'] + m['duree'] for z in j), f'{deb} période {per:.3f}')
        g.click('#haut'); g.wait_for_timeout(150); ok('portée du haut coupée', J('lecteur.moteur.bus[0].gain.value') < .01 and J('lecteur.moteur.bus[1].gain.value') == 1 and J("![...lecteur.vue.allumees].some(n => n.portee === 0)")); g.click('#haut'); g.keyboard.press('Space'); g.click('#boucle')
        g.click('#noms'); ok('noms masquables', J("getComputedStyle(document.querySelector('.noms')).display") == 'none')
        # réglages gardés
        g.reload(); g.wait_for_function('window.lecteur?.partition'); ok('réglages gardés', J("[document.querySelector('#tempo').value, document.querySelector('#silence').value, document.querySelector('#noms').getAttribute('aria-pressed')]") == ['150', '0', 'false']); g.click('#noms'); g.click('#valtempo')
        # import de PDF
        t0 = time.time(); g.set_input_files('#fichier', str(R / 'tests/pdf' / ('clara1-lily.pdf' if mode == 'mobile' else 'joplin-bravura.pdf'))); g.wait_for_function('lecteur.partition.mesures.length > 30', timeout=60000); g.wait_for_timeout(500); ok('import d’un PDF', True, f"{time.time() - t0:.1f} s, {J('lecteur.partition.notes.length')} notes"); shot('rapport'); 
        if J("document.querySelector('#rapport').open"): g.click('#rapport [data-fermer]')
        for v2 in ('page', 'defile'): g.click('#v-' + v2); g.wait_for_timeout(700); shot('import-' + v2); cache = J(vis); ok(f'commandes visibles après import ({v2})', not cache, str(cache))
        g.reload(); g.wait_for_function('window.lecteur?.partition'); ok('partition importée retrouvée', J('lecteur.partition.mesures.length') > 30); g.click('#ouvrir'); g.wait_for_timeout(300); shot('biblio'); g.click('#biblio [data-fermer]')
        g.set_input_files('#fichier', str(R / 'tests/pdf/scan.pdf')); g.wait_for_selector('#etape.erreur', timeout=30000); ok('PDF scanné refusé clairement', 'scann' in g.inner_text('#etape'), g.inner_text('#etape')); shot('scan'); g.click('#annuler')
        ok('aucune erreur JavaScript', not err, str(err)); b.close()
finally: srv.terminate()
print('ÉCHECS :', ko); sys.exit(ko > 0)
