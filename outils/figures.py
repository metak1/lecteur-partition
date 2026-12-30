"""Figures du cours que notre petit dessinateur ne sait pas faire, gravées par LilyPond -> site/figures/*.svg"""
import pathlib, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import lilypond
R = pathlib.Path(__file__).parent.parent; T = lambda s: '\\markup \\sans \\fontsize #-1 "%s"' % s
S = lambda s: "\\new Staff { %s }" % s; P = lambda a, b: "\\new PianoStaff << \\new Staff { %s } \\new Staff { \\clef bass %s } >>" % (a, b)
E = "\\once \\hide Score.BarLine "; B = ' \\bar "||" '
F = {
 'soufflets': S("\\time 4/4 do'4\\p\\< mi' sol' do''\\f | do''\\> sol' mi' do'\\p \\bar \"|.\""),
 'articulations': S("\\time 4/4 sol'4-.^" + T('staccato') + " la'-. si'-. la'-. | sol'4--^" + T('tenuto') + " la'-- si'-- la'-- | sol'4->^" + T('accent') + " la'-> si'-> la'-> | sol'4(^" + T('legato') + " la' si' la') \\bar \"|.\""),
 'phrases': S("\\time 4/4 mi'4( fa' sol' la' | sol'2) r4 mi'4( | re'4 mi' fa' re' | do'1) \\bar \"|.\""),
 'changement-cle': S("\\time 4/4 \\clef bass do4_" + T('Do3') + " mi sol do'_" + T('Do4') + " | \\clef treble mi'_" + T('Mi4') + " sol' do''_" + T('Do5') + " r | \\clef bass sol_" + T('Sol3') + " mi do2 \\bar \"|.\""),
 'changement-armure': S("\\time 4/4 \\key re \\major re'4 fad' la' dod'' | \\bar \"||\" \\key do \\major do''_" + T('Do') + " la' fa'_" + T('Fa') + " re' | \\bar \"||\" \\key sib \\major sib'_" + T('Si♭') + " sol' mib'_" + T('Mi♭') + " re' \\bar \"|.\""),
 'ottava': S("\\time 4/4 \\set Staff.ottavationMarkups = #ottavation-simple-ordinals \\override Staff.OttavaBracket.font-size = #3 \\ottava 1 do'''4 mi''' sol''' mi''' | do'''1 \\ottava 0 \\bar \"|.\""),
 'ottava-jouee': S("\\time 4/4 do'''4 mi''' sol''' mi''' | do'''1 \\bar \"|.\""),
 'deux-fins': S("\\time 4/4 \\repeat volta 2 { do'4^" + T('A') + " mi' sol' mi' | fa'^" + T('B') + " la' sol'2 } \\alternative { { re'1^" + T('C') + " } { do'1^" + T('D') + " } }"),
 'da-capo': S("\\time 4/4 do'4^" + T('A') + " mi' sol'2 | re'4^" + T('B') + " si do'2_" + T('Fine') + " \\bar \"||\" la'4^" + T('C') + " fa' la'2 | sol'4^" + T('D') + " si' sol'2_" + T('D.C. al Fine') + " \\bar \"||\""),
 'pedale': P("\\time 4/4 mi''4 re'' do'' sol' | la' do'' si'2 \\bar \"|.\"", "\\set Staff.pedalSustainStyle = #'%s <do sol mi'>1\\sustainOn | <fa la do'>2\\sustainOff\\sustainOn <sol si re'>\\sustainOff\\sustainOn <>\\sustainOff" % 'text'),
 'pedale-ligne': P("\\time 4/4 mi''4 re'' do'' sol' | la' do'' si'2 \\bar \"|.\"", "\\set Staff.pedalSustainStyle = #'%s <do sol mi'>1\\sustainOn | <fa la do'>2\\sustainOff\\sustainOn << <sol si re'>2\\sustainOff\\sustainOn { s4. s8\\sustainOff } >>" % 'bracket'),
 'appoggiature': S("\\time 2/4 \\acciaccatura re''8 do''2^" + T('s’écrit') + B + "re''32^" + T('se joue') + " do''8..~ do''4 \\bar \"|.\""),
 'trille': S("\\time 2/4 do''2\\trill^" + T('s’écrit') + B + "re''32^" + T('se joue') + " do'' re'' do'' re'' do'' re'' do'' re'' do'' re'' do'' re'' do'' si' do'' \\bar \"|.\""),
 'mordant': S("\\time 2/4 do''2\\prall^" + T('s’écrit') + B + "do''32^" + T('se joue') + " re'' do''8.~ do''4" + B + "do''2\\mordent^" + T('s’écrit') + B + "do''32^" + T('se joue') + " si' do''8.~ do''4 \\bar \"|.\""),
 'gruppetto': S("\\time 2/4 do''2\\turn^" + T('s’écrit') + B + "re''16^" + T('se joue') + " do'' si' do''~ do''4 \\bar \"|.\""),
 'arpege': S("\\time 2/4 <do' mi' sol' do''>2\\arpeggio^" + T('s’écrit') + B + "<< { s16. do''32~ do''4. } \\\\ { do'32^" + T('se joue') + " mi' sol' s s4. } >> \\bar \"|.\""),
 'deux-voix': S("\\time 4/4 << { sol'2 la' | sol'4 fa' mi'2 } \\\\ { mi'4 re' do' fa' | mi' re' do'2 } >> \\bar \"|.\""),
 'voix-haute': S("\\time 4/4 \\stemUp sol'2 la' | sol'4 fa' mi'2 \\bar \"|.\""), 'voix-basse': S("\\time 4/4 \\stemDown mi'4 re' do' fa' | mi' re' do'2 \\bar \"|.\""),
 'voix-silence': S("\\time 3/4 << { sol'2. | r4 la' si' } \\\\ { r4 mi' mi' | re'2. } >> \\bar \"|.\""),
 'note-tenue': S("\\time 4/4 << { do''1 } \\\\ { mi'4 fa' sol' fa' } >> | << { re''2 do'' } \\\\ { sol'8 fa' mi' fa' mi'2 } >> \\bar \"|.\""),
}
def une(c):
    nom, m = c; d = pathlib.Path(tempfile.mkdtemp()); (d / 'f.ly').write_text('\\version "2.24.0" \\language "français" \\header { tagline = ##f } \\paper { indent = 0 line-width = 150\\mm ragged-right = ##t } \\layout { \\context { \\Score \\omit BarNumber } } \\score { %s }' % m, encoding='utf8')
    r = subprocess.run([lilypond.executable(), '-dno-point-and-click', '--svg', '-dcrop', '-o', str(d / 'f'), str(d / 'f.ly')], capture_output=True, text=True, encoding='utf8'); f = d / 'f.cropped.svg'
    if 'error' in (E := r.stderr.replace('warning: ignoring unsupported formats (png)', '')) or 'warning' in E or not f.exists(): return nom + ' : ' + E[:900]
    t = f.read_text(encoding='utf8'); t = re.sub(r'font-family="[^"]*"', 'font-family="Segoe UI, system-ui, sans-serif"', t); t = t.replace('font-size="0.4936"', 'font-size="1.75"')  # LilyPond écrit ses textes quatre fois trop petits en SVG
    (R / 'site/figures').mkdir(exist_ok=True); (R / f'site/figures/{nom}.svg').write_text(t, encoding='utf8')
if __name__ == '__main__':
    with ThreadPoolExecutor(5) as e: L = [x for x in e.map(une, F.items()) if x]
    print(*L, sep='\n'); print(len(F) - len(L), 'figures'); sys.exit(bool(L))
