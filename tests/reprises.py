"""Reprises : compare l'ordre de jeu au MIDI déplié de LilyPond et à music21."""
import json, pathlib, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import lilypond
from music21 import converter
sys.stdout.reconfigure(encoding='utf-8'); R = pathlib.Path(__file__).parent; T = pathlib.Path(tempfile.mkdtemp()); ko = 0
D = "do'4 re' mi' fa' | sol' la' si' do'' |"; E = "si'4 la' sol' fa' | mi' re' do' re' |"; F = "mi'1 |"; G = "do''1 |"; H = "fa'2 sol' |"
CAS = {
 'simple': f"\\repeat volta 2 {{ {D} }} {E}",
 'deux-sections': f"\\repeat volta 2 {{ {D} }} \\repeat volta 2 {{ {E} }}",
 'fins': f"{H} \\repeat volta 2 {{ {D} }} \\alternative {{ {{ {F} }} {{ {G} }} }} {E}",
 'fins-longues': f"\\repeat volta 2 {{ {D} {E} }} \\alternative {{ {{ {E} }} {{ {D} }} }} \\repeat volta 2 {{ {H} {E} }}",
 'trois-fois': f"\\repeat volta 3 {{ {D} }} \\alternative {{ \\volta 1,2 {{ {F} }} \\volta 3 {{ {G} }} }} {H}",
 'coupure': f"\\repeat volta 2 {{ {D} {E} \\break {H} }} \\alternative {{ {{ {F} \\break {H} }} {{ {G} }} }} \\break \\repeat volta 2 {{ {E} \\break {D} }}",
 'da-capo-fine': f"\\repeat segno 2 {{ {D} \\volta 2 \\fine \\volta 1 {{ {E} }} }}",
 'dal-segno': f"{H} \\repeat segno 2 {{ {D} \\volta 2 \\fine \\volta 1 {{ {E} }} }}",
 'coda': f"{H} \\repeat segno 2 {{ {D} \\alternative {{ \\volta 1 {{ {E} }} \\volta 2 {{ {G} {F} }} }} }}",
 'pointees': "do'2. mi'4 | <do' mi'>2. <re' fa'>4 | <la' do''>2 <la' do''>4. r8 | r4 <la' do''>2. | do'1",
}
def joue(dossier):
    js = "import{segments}from'file:///%s';import fs from'node:fs';const p=JSON.parse(fs.readFileSync(process.argv[1]));const S=segments(p.mesures)??[{a:0,z:p.dureeTotale}];let t=0;const o=[];for(const s of S){for(const n of p.notes)if(!n.liee&&!n.ornement&&n.debut>=s.a-1e-6&&n.debut<s.z-1e-6)o.push([+(t+n.debut-s.a).toFixed(2),n.midi]);t+=s.z-s.a}console.log(JSON.stringify([o,p.mesures.map(m=>[m.n,m.repDeb?1:0,m.repFin?1:0,m.volta??0,m.nav??0]),p.controle.choix]))" % str(R.parent / 'site/js/parcours.js').replace('\\', '/')
    r = subprocess.run(['node', '--input-type=module', '-e', js, str(dossier / 'partition.json')], capture_output=True, text=True, encoding='utf8'); return json.loads(r.stdout) if r.stdout else r.stderr
def cas(c):
    nom, m = c; d = T / nom; d.mkdir(); bas = "\\new Staff { \\clef bass \\repeat unfold 40 { do1 } }"
    for f, corps in (('p', '\\layout { indent = 0 }'), ('m', '\\midi {}')):
        mus = f"\\new PianoStaff << \\new Staff {{ \\time 4/4 {m} }} \\new Staff {{ \\clef bass {m} }} >>"; u = '\\unfoldRepeats ' if f == 'm' else ''
        (d / f'{f}.ly').write_text(f'\\version "2.24.0" \\language "français" \\header {{ tagline = ##f }} \\score {{ {u}{mus} {corps} }}', encoding='utf8'); r = subprocess.run([lilypond.executable(), '-dno-point-and-click', '-o', str(d / f), str(d / f'{f}.ly')], capture_output=True, text=True, encoding='utf8')
    subprocess.run(['node', str(R.parent / 'outils/convertir.mjs'), str(d / 'p.pdf'), str(d)], capture_output=True)
    s = converter.parse(str(next(d.glob('m.mid*'))), quantizePost=False); X = sorted((round(float(n.getOffsetInHierarchy(s)), 2), p.midi) for n in s.recurse().notes for p in n.pitches); Y = joue(d)
    return nom, X == sorted(map(tuple, Y[0])) if isinstance(Y, list) else False, Y
if __name__ == '__main__':
    with ThreadPoolExecutor(5) as e:
        for nom, ok, Y in e.map(cas, CAS.items()):
            ko += not ok; print('OK   ' if ok else 'ECHEC', nom, '|', [c for c in Y[2] if 'Reprises' in c] if isinstance(Y, list) else Y); ok or print('   ', Y[1], T / nom)
    print('ÉCHECS :', ko); sys.exit(ko > 0)
