"""Compare l'extraction au MIDI produit par LilyPond lui-même : python tests/midi.py nom"""
import sys, re, json, subprocess, pathlib, lilypond
from collections import Counter
from music21 import converter
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent; nom = sys.argv[1]; T = R / 'pdf' / f'_{nom}'; T.mkdir(exist_ok=True)
t = (R / 'sources' / f'{nom}.ly').read_text(encoding='utf8'); t = re.sub(r'%\s*\\midi', r'\\midi', t)
if '\\midi' not in t: t = t.replace('\\layout {}', '\\layout {} \\midi {}')
(T / 'x.ly').write_text(t, encoding='utf8'); subprocess.run([lilypond.executable(), '-dno-point-and-click', '-o', str(T / 'x'), str(T / 'x.ly')], capture_output=True)
subprocess.run(['node', str(R.parent / 'outils/convertir.mjs'), str(T / 'x.pdf'), str(T)], capture_output=True)
s = converter.parse(str(next(T.glob('x.mid*'))), quantizePost=False); M = sorted((float(n.getOffsetInHierarchy(s)), p.midi) for n in s.recurse().notes for p in n.pitches)
J = json.loads((T / 'partition.json').read_text(encoding='utf8')); L = sorted((n['debut'], n['midi']) for n in J['notes'] if not n.get('liee') and not n.get('ornement'))
a, b = Counter(m for _, m in M), Counter(n['midi'] for n in J['notes'] if not n.get('liee')); print(nom, 'notes MIDI', len(M), 'lues', sum(b.values()), 'hauteurs communes', sum((a & b).values()))
fin = max(t for t, _ in M); reste = list(M); ok = 0; faux = []
for d, m in L:
    k = next((i for i, q in enumerate(reste) if q[1] == m and abs(q[0] - d) < .14), None)
    if k is None: faux.append(round(d, 2))
    else: reste.pop(k); ok += 1
print('  au bon moment', ok, '/', len(L), 'premiers écarts', faux[:12], 'fin MIDI', fin, 'lue', J['dureeTotale'], [x['mesure'] for x in J['controle']['incoherentes']][:20])
