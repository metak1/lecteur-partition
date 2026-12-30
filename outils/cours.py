"""Fabrique les morceaux des leçons (site/morceaux/) et les PDF du cours (site/cours/).  python outils/cours.py [morceaux|pdf]"""
import json, pathlib, re, subprocess, sys, tempfile, shutil, time
from concurrent.futures import ThreadPoolExecutor
import lilypond, pymupdf; from music21 import converter
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent.parent; sys.path[:0] = [str(R / 'outils'), str(R / 'tests')]; from morceaux import LECONS, FIN; from reprises import joue
T = pathlib.Path(tempfile.mkdtemp())
ORDRE = re.findall(r"\['([a-z0-9-]+)', '", ''.join((R / f'site/js/cours/niveau{k}.js').read_text(encoding='utf8') for k in (1, 2, 3)))
CAT = [(n, k, m) for n, L in enumerate(LECONS, 1) for k, m in enumerate(L)]
def partition(m, midi=False):
    _, t, a, arm, mes, tempo, h, b = m
    if midi: h, b = (re.sub(r"\\acciaccatura \S+", '', x) for x in (h, b))
    c = f"\\new PianoStaff << \\new Staff {{ \\key {arm} \\time {mes} \\tempo {tempo} {h}{FIN} }} \\new Staff {{ \\clef bass \\key {arm} \\time {mes} {b} }} >>"
    if midi: return "\\score { \\unfoldRepeats %s \\midi {} }" % c
    return "\\score { %s \\header { piece = \\markup { \\fontsize #3 \\bold \"%s\" } opus = \"%s\" } \\layout { \\context { \\Staff \\override VerticalAxisGroup.default-staff-staff-spacing.basic-distance = 11 } } }" % (c, t, a)
def graver(f, corps, plus=''):
    f.write_text(f'\\version "2.24.0" \\language "français" \\header {{ tagline = ##f }} \\paper {{ indent = 0 {plus} ragged-last-bottom = ##t top-margin = 16\\mm left-margin = 18\\mm right-margin = 18\\mm bottom-margin = 18\\mm system-system-spacing.basic-distance = 17 score-markup-spacing.basic-distance = 20 }} {corps}', encoding='utf8')
    r = subprocess.run([lilypond.executable(), '-dno-point-and-click', '-o', str(f.with_suffix('')), str(f)], capture_output=True, text=True, encoding='utf8'); return r.stderr[-900:] if 'error' in r.stderr or 'warning' in r.stderr else ''
def morceau(c):
    n, k, m = c; d = T / m[0]; d.mkdir(); e = graver(d / 'm.ly', partition(m)) + graver(d / 'x.ly', partition(m, True)); s = R / 'site/morceaux' / m[0]; shutil.rmtree(s, ignore_errors=True); s.mkdir(parents=True)
    r = subprocess.run(['node', str(R / 'outils/convertir.mjs'), str(d / 'm.pdf'), str(s)], capture_output=True, text=True, encoding='utf8'); msg = (r.stdout + r.stderr).splitlines()
    f = s / 'partition.json'
    if not f.exists(): return f'ECHEC {n}.{k + 1} {m[0]} : {msg} {e}'
    p = json.loads(f.read_text(encoding='utf8')); p.update(titre=m[1], compositeur=m[2], lecon=n); f.write_text(json.dumps(p, ensure_ascii=False), encoding='utf8')
    v = converter.parse(str(next(d.glob('x.mid*'))), quantizePost=False); X = sorted({(round(float(q.getOffsetInHierarchy(v)), 2), h.midi) for q in v.recurse().notes for h in (q.notes if q.isChord else [q]) if not (h.tie and h.tie.type != 'start') for h in [h.pitch]}); Y = sorted(set(map(tuple, joue(s)[0]))) # contrôle : on doit retrouver le MIDI de LilyPond
    proche = len(X) == len(Y) and all(a[1] == b[1] and abs(a[0] - b[0]) < .03 for a, b in zip(X, Y)); c = p['controle']
    return ('OK   ' if proche and not e and not c['incoherentes'] else 'ECHEC') + f" {n}.{k + 1} {m[0]} ({len(p['mesures'])} mesures)" + ('' if proche else f" MIDI différent : manque {sorted(set(X) - set(Y))[:6]}, en trop {sorted(set(Y) - set(X))[:6]}") + ''.join(f" | {x['mesure']} : {x['texte']}" for x in c['incoherentes']) + e
def feuille(n): return graver(T / f'f{n}.ly', ' '.join(partition(m) for m in sorted(LECONS[n - 1], key=lambda m: ORDRE.index(m[0]))))
def pdf():
    s = subprocess.Popen([sys.executable, str(R / 'lancer.py'), '8126'], stdout=subprocess.DEVNULL); time.sleep(.6); (R / 'site/cours').mkdir(exist_ok=True)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(channel='msedge'); g = b.new_page(); L = []
            for n in range(1, len(LECONS) + 1):
                g.goto(f'http://127.0.0.1:8126/apprendre.html?papier={n}'); g.wait_for_selector('html[data-pret]'); g.pdf(path=str(T / f'l{n}.pdf'), prefer_css_page_size=True, print_background=True, tagged=True); L.append(g.title())
            b.close()
    finally: s.terminate()
    tout = pymupdf.open(); toc = []; police = r'C:\Windows\Fonts\segoeui.ttf'
    def pied(d, texte):
        for i, q in enumerate(d):
            q.insert_font('S', police); f = pymupdf.Font(fontfile=police); y = q.rect.height - 28; q.insert_text((51, y), texte(i)[0], fontname='S', fontsize=8.5, color=(.35, .4, .43)); s = texte(i)[1]; q.insert_text((q.rect.width - 51 - f.text_length(s, 8.5), y), s, fontname='S', fontsize=8.5, color=(.35, .4, .43))
    for n in range(1, len(LECONS) + 1):
        d = pymupdf.open(T / f'l{n}.pdf'); d.insert_pdf(pymupdf.open(T / f'f{n}.pdf')); toc.append([1, L[n - 1], len(tout) + 1]); tout.insert_pdf(d)
        pied(d, lambda i: (L[n - 1], f'{i + 1} / {len(d)}')); d.set_metadata({'title': L[n - 1]}); d.save(R / f'site/cours/lecon-{n}.pdf', garbage=4, deflate=True); print(L[n - 1], len(d), 'pages')
    noms = [next(t for t in reversed(toc) if t[2] <= i + 1)[1] for i in range(len(tout))]; pied(tout, lambda i: (noms[i], f'{i + 1} / {len(tout)}')); tout.set_toc(toc); tout.set_metadata({'title': 'Apprendre à lire une partition'}); tout.save(R / 'site/cours/cours-complet.pdf', garbage=4, deflate=True); print('Cours complet', len(tout), 'pages')
if __name__ == '__main__':
    quoi = sys.argv[1] if len(sys.argv) > 1 else ''; ko = 0
    with ThreadPoolExecutor(6) as e:
        if quoi != 'pdf':
            (R / 'site/morceaux').mkdir(exist_ok=True)
            for r in e.map(morceau, CAT): print(r); ko += r.startswith('ECHEC')
        if quoi != 'morceaux':
            for r in e.map(feuille, range(1, len(LECONS) + 1)): r and print(r)
            pdf()
    shutil.rmtree(T, ignore_errors=True); sys.exit(ko > 0)
