"""Usage sans connexion, avec un hébergeur simulé (il retire « .html » comme Cloudflare Pages).  python tests/test_horsligne.py"""
import re, sys, pathlib, shutil, subprocess, tempfile, threading, http.server, functools, urllib.parse
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; ko = 0; tmp = pathlib.Path(tempfile.mkdtemp()); S = tmp / 'site'; shutil.copytree(R / 'site', S)
publier = lambda: subprocess.run([sys.executable, str(R / 'outils/publier.py'), str(S)], check=True, stdout=subprocess.DEVNULL); publier(); vus = []; panne = {'apres': None}
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json'}; protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def do_GET(self):
        p, _, q = self.path.partition('?'); vus.append(p)
        if panne['apres'] is not None and len(vus) > panne['apres']: self.send_response(503); self.send_header('Content-Length', '0'); return self.end_headers()
        if p.endswith('.html'): self.send_response(308); self.send_header('Location', (p[:-5].removesuffix('index') or '/') + ('?' + q if q else '')); self.send_header('Content-Length', '0'); return self.end_headers()
        if p != '/' and '.' not in p.rsplit('/')[-1] and (S / (p[1:] + '.html')).exists(): self.path = p + '.html'
        super().do_GET()
class Srv(http.server.ThreadingHTTPServer): request_queue_size = 128
def servir(port=0): s = Srv(('127.0.0.1', port), functools.partial(H, directory=str(S))); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
def ok(n, c, d=''): global ko; ko += not c; print('OK   ' if c else 'ECHEC', n, d if not c or d else '')
s = servir(); port = s.server_port; U = f'http://127.0.0.1:{port}/'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='msedge'); c = b.new_context(viewport={'width': 390, 'height': 760}, device_scale_factor=2); err = []
        g = c.new_page(); g.goto(U); g.wait_for_function('window.lecteur?.partition'); g.wait_for_timeout(500); ok('version locale : rien d’installé', g.evaluate('navigator.serviceWorker.getRegistrations().then(r => r.length)') == 0 and not g.evaluate("document.querySelector('#horsligne').textContent")); g.close()
        c.add_init_script('window.essaiHorsLigne = true'); g = c.new_page(); g.on('pageerror', lambda e: err.append(str(e))); txt = lambda: g.evaluate("document.querySelector('#horsligne').textContent"); nb = lambda: g.evaluate("caches.open('lecteur-partition').then(c => c.keys()).then(k => k.length)")
        panne['apres'] = len(vus) + 160; g.goto(U); g.wait_for_function("document.querySelector('#horsligne').textContent.includes('interrompu')", timeout=30000); g.wait_for_timeout(500); n1 = nb(); ok('coupure pendant le téléchargement : signalée', 0 < n1 < 240, f'{n1} fichiers gardés')
        panne['apres'] = None; vus.clear(); g.reload(); g.wait_for_function("document.querySelector('#horsligne').textContent.includes('marche sans')", timeout=60000); total = sum(1 for l in (S / 'sw-liste.js').read_text('utf-8').splitlines() if l.startswith('"')); ok('reprise, puis tout est gardé', nb() == total, f'{nb()} sur {total}')
        s.shutdown(); s.server_close(); g.close(); g = c.new_page(); g.on('pageerror', lambda e: err.append(str(e))); J = g.evaluate # plus de serveur du tout
        g.goto(U); g.wait_for_function('window.lecteur?.partition'); ok('hors connexion : le lecteur s’ouvre', True); g.click('#ouvrir'); g.wait_for_timeout(200); g.screenshot(path=str(R / 'tests/captures/horsligne.png')); ok('état affiché', 'marche sans connexion' in txt()); g.click('#biblio [data-fermer]')
        g.click('#lecture'); g.wait_for_function('lecteur.moteur.joue', timeout=20000); ok('hors connexion : les sons', J('lecteur.moteur.sons.size') == 30); g.click('#lecture')
        t0 = J('lecteur.partition.titre'); g.set_input_files('#fichier', str(R / 'tests/pdf/k545-lily.pdf')); g.wait_for_function('t => lecteur.partition.titre !== t && !document.querySelector("#import").open', arg=t0, timeout=60000); ok('hors connexion : importer un PDF', J('lecteur.partition.jouables.length') > 150)
        g.goto(U + 'index.html?morceau=ode-a-la-joie'); g.wait_for_function('window.lecteur?.partition'); ok('hors connexion : morceau de leçon', 'oie' in J('lecteur.partition.titre') and J("fetch(document.querySelector('image').getAttribute('href') ?? lecteur.vue.svgs[0]._src).then(r => r.ok)"))
        g.click('#apprendre'); g.wait_for_selector('.gamme, h1, h2'); ok('hors connexion : Apprendre', 'apprendre' in g.url); g.goto(U + 'technique'); g.wait_for_selector('h1, h2'); ok('hors connexion : Technique', 'echnique' in g.title()); ok('hors connexion : PDF des leçons', J("fetch('cours/lecon-3.pdf').then(async r => r.headers.get('content-type') + (await r.blob()).size)").startswith('application/pdf'))
        # nouvelle version : prise tout de suite si l'on n'a touché à rien, proposée sinon
        def version(n): global s; f = S / 'index.html'; f.write_text(re.sub('<html[^>]*>', f'<html lang="fr" data-v="{n}">', f.read_text('utf-8')), 'utf-8'); publier(); vus.clear()
        s = servir(port); version(2); g.goto(U); g.wait_for_function("document.documentElement.dataset.v === '2' && window.lecteur?.partition", timeout=20000); lus = {v for v in vus if v not in ('/sw.js', '/sw-liste.js')}; ok('mise à jour : dès la première ouverture', True); ok('seuls les fichiers modifiés sont téléchargés', lus <= {'/', '/index.html', '/js/version.js'} and lus, str(lus)); ok('partitions importées gardées', J("import('./js/bibliotheque.js').then(b => b.lister()).then(l => l.length)") == 1); g.wait_for_timeout(1500); ok('pas de rechargement en boucle', g.evaluate('performance.now()') > 1400 and nb() == total)
        g.mouse.click(5, 300); version(3); J("navigator.serviceWorker.getRegistration().then(r => r.update()).then(() => 1)"); g.wait_for_selector('#nouvelle'); g.wait_for_timeout(500); ok('en cours d’utilisation : proposée, sans recharger', J('document.documentElement.dataset.v') == '2'); r = g.locator('#nouvelle').bounding_box(); ok('message dans l’écran', r['x'] >= 0 and r['x'] + r['width'] <= 390, str(r)); g.screenshot(path=str(R / 'tests/captures/nouvelle.png')); g.click('#nouvelle .plein'); g.wait_for_function("document.documentElement.dataset.v === '3'", timeout=15000); ok('acceptée : appliquée', True); g.wait_for_function('window.lecteur?.partition'); g.click('#ouvrir'); ok('date de la version', 'Version du' in g.inner_text('#version'), g.inner_text('#version'))
        ok('manifeste et icônes', J("fetch('manifest.webmanifest').then(r => r.json()).then(m => Promise.all(m.icons.map(i => fetch(i.src).then(r => r.ok)))).then(l => l.every(Boolean))")); ok('aucune erreur', not err, str(err)); b.close()
finally: shutil.rmtree(tmp, ignore_errors=True)
print('ÉCHECS :', ko); sys.exit(ko > 0)
