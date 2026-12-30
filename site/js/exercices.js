// Exercices de chaque leçon. Une question : { q, fig, type: 'choix' | 'touche' | 'rythme', rep, choix, pourquoi, sons }
import { LECONS } from './cours.js'; import { image } from './cours/outils.js'; import { dessiner, dessinerClavier, midi, nomDe, altArmure, NOMS, DEMI } from './gravure.js';
const hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), un = L => L[Math.floor(Math.random() * L.length)];
export const melanger = L => { const M = [...L]; for (let i = M.length - 1; i > 0; i--) { const j = hasard(0, i);[M[i], M[j]] = [M[j], M[i]]; } return M; };
const BRUT = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'], ecrit = (dia, sig = '') => BRUT[dia % 7] + sig + Math.floor(dia / 7), D = s => { const [, n, o] = s.match(/^(\D+)(\d)$/); return +o * 7 + BRUT.indexOf(n); };
const portee = (cle, notes, o = {}) => dessiner({ [cle === 'fa' ? 'bas' : 'haut']: notes, u: 13, titre: 'Note à lire', ...o });
const U = 13, ryt = (haut, o = {}) => dessiner({ cle: 'rythme', haut, u: U, titre: 'Rythme', ...o }), kb = (m, o = {}) => dessinerClavier({ de: 60, a: 71, marques: m, u: 11, ...o });

// Chaque question a une « carte » : son identité, pour la reposer plus tard (voir refaire)
const qNote = (cle, d) => ({ carte: `n:${cle}:${d}`, type: 'choix', q: 'Quelle est cette note ?', fig: portee(cle, ecrit(d) + '-0'), rep: nomDe(d), choix: NOMS, sons: [midi(d)], pourquoi: `C’est un ${nomDe(d)}.`, corrige: portee(cle, ecrit(d) + '-0', { noms: true }) });
const qTouche = (cle, d, s, arm, clavier) => { const alt = { '#': 1, b: -1 }[s] ?? altArmure(arm, d), m = midi(d, alt); return { carte: `t:${cle}:${d}:${s}:${arm}:${clavier.join('-')}`, type: 'touche', q: 'Joue cette note sur le clavier.', fig: portee(cle, ecrit(d, s) + '-0', { armure: arm }), rep: m, clavier, sons: [m], pourquoi: `C’est un ${nomDe(d, alt)}${arm && alt ? ' : l’armure s’applique à cette note' : ''}.` }; };
// Lire une note : par son nom, ou en la jouant
const notes = (cles, bornes, n = 10) => () => { let prec; return Array.from({ length: n }, (_, i) => { const cle = cles[i % cles.length], [a, z] = bornes[cle].map(D); let d; do d = hasard(a, z); while (d === prec); prec = d; return qNote(cle, d); }); };
const touches = (cles, bornes, clavier, o = {}) => () => { let prec; return Array.from({ length: 10 }, (_, i) => {
  const cle = cles[i % cles.length], [a, z] = bornes[cle].map(D), arm = o.armures ? un(o.armures) : 0; let d, s = ''; do { d = hasard(a, z); if (o.armures && Math.random() < .55) { const L = []; for (let k = a; k <= z; k++) if (altArmure(arm, k)) L.push(k); d = un(L); } if (o.alt) s = un(['#', 'b', '']); if (o.alt && (s === '#' && [2, 6].includes(d % 7) || s === 'b' && [0, 3].includes(d % 7))) s = ''; } while (d + s === prec); prec = d + s; return qTouche(cle, d, s, arm, clavier);
}); };
const qNom = i => ({ carte: `k:${i}`, type: 'touche', q: `Joue un ${NOMS[i]}.`, grand: NOMS[i], rep: 60 + DEMI[i], octave: true, clavier: [48, 71], sons: [], pourquoi: `Le ${NOMS[i]} est ici. Do est à gauche des deux touches noires, Fa à gauche des trois.` }), nomTouche = () => melanger([0, 1, 2, 3, 4, 5, 6]).concat(melanger([0, 3, 5])).map(qNom);
// Questions écrites : la première réponse est la bonne
const banque = (L, faire) => { const une = (cle, i) => ({ carte: `q:${cle}:${i}`, ...faire(L[i]) }), gen = function () { return L.map((_, i) => une(this.cle, i)); }; return Object.assign(gen, { une, nb: L.length }); };
const qcm = L => { const g = banque(L, ([q, fig, r, pourquoi]) => ({ type: 'choix', q, fig: typeof fig === 'function' ? fig() : fig, rep: r[0], choix: melanger(r), pourquoi, sons: [] })); return Object.assign(function () { return melanger(g.call(this)); }, { une: g.une, nb: g.nb }); };
const NI = ['', '', 'Seconde', 'Tierce', 'Quarte', 'Quinte', 'Sixte', 'Septième', 'Octave'];
const qIntervalle = n => { const a = hasard(D('do4'), D('fa5') - n + 1), b = a + n - 1, L = []; for (let k = a; k <= b; k++) L.push(NOMS[k % 7]); return { carte: `i:${n}`, type: 'choix', q: 'Quel est cet intervalle ?', fig: portee('sol', `${ecrit(a)}+${ecrit(b)}-1`), rep: NI[n], choix: NI.slice(2), sons: [midi(a), midi(b)], pourquoi: `${L.join(', ')} : ${n} notes, c’est une ${NI[n].toLowerCase()}.` }; };
const intervalles = () => { let prec; return Array.from({ length: 10 }, () => { let n; do n = hasard(2, 8); while (n === prec); prec = n; return qIntervalle(n); }); };
const ACC = ['Do majeur', 'Ré mineur', 'Mi mineur', 'Fa majeur', 'Sol majeur', 'La mineur'];
const qAccord = i => { const cle = un(['sol', 'fa']), d = (cle === 'sol' ? 28 : 21) + i, T = [d, d + 2, d + 4]; return { carte: `a:${i}`, type: 'choix', q: 'Quel est cet accord ?', fig: portee(cle, T.map(k => ecrit(k)).join('+') + '-1'), rep: ACC[i], choix: ACC, sons: T.map(k => midi(k)), pourquoi: `De bas en haut : ${T.map(k => NOMS[k % 7]).join(', ')}. La note du bas donne son nom à l’accord.` }; };
const accords = () => { let prec; return Array.from({ length: 8 }, () => { let i; do i = hasard(0, 5); while (i === prec); prec = i; return qAccord(i); }); };
const rythmes = (L, tempo) => banque(L, ([mesure, haut]) => ({ type: 'rythme', q: 'Frappe ce rythme au bon moment.', mesure, haut, tempo }));

const SOL = { sol: ['mi4', 'fa5'] };

// Doigtés : positions de cinq notes
const POS = { do: { d: 28, g: 21 }, sol: { d: 32, g: 18 } };
const qDoigt = (main, pos, k) => { const cle = main === 'd' ? 'sol' : 'fa', d = POS[pos][main] + k, r = main === 'd' ? k + 1 : 5 - k; return { carte: `d:${main}:${pos}:${k}`, type: 'choix', q: `Quel doigt ? Main ${main === 'd' ? 'droite' : 'gauche'}, position de ${pos === 'do' ? 'Do' : 'Sol'}.`, fig: portee(cle, ecrit(d) + '-0'), rep: `${r}`, choix: ['1', '2', '3', '4', '5'], sons: [midi(d)], pourquoi: `C’est un ${nomDe(d)} : ${main === 'd' ? 'le pouce est sur la note la plus grave de la position' : 'l’auriculaire est sur la note la plus grave, le pouce sur la plus aiguë'}.` }; };
const doigts = () => melanger(['do', 'sol'].flatMap(p => ['d', 'g'].flatMap(m => [0, 1, 2, 3, 4].map(k => [m, p, k])))).slice(0, 10).map(a => qDoigt(...a));
// Renversements
const qRen = (quoi, i, inv) => { const d = 28 + (i > 3 ? i - 7 : i), T = [d, d + 2, d + 4].map((k, n) => n < inv ? k + 7 : k).sort((a, b) => a - b), nom = NOMS[i], etats = ['État fondamental', '1er renversement', '2e renversement']; return { carte: `r:${quoi}:${i}:${inv}`, type: 'choix', q: quoi === 'nom' ? 'Quelle est la fondamentale de cet accord ?' : 'Dans quelle position est cet accord ?', fig: portee('sol', T.map(k => ecrit(k)).join('+') + '-1'), rep: quoi === 'nom' ? nom : etats[inv], choix: quoi === 'nom' ? NOMS : etats, sons: T.map(k => midi(k)), pourquoi: [`Deux tierces empilées : la note du bas, ${nom}, est la fondamentale.`, `La quarte est en haut : 1er renversement. Sa note du haut est ${nom}.`, `La quarte est en bas : 2e renversement. Sa note du haut est ${nom}.`][inv] }; };
const renversements = quoi => () => { let prec; return Array.from({ length: 10 }, () => { let a; do a = [un([0, 1, 3, 4, 5]), hasard(0, 2)]; while (a.join() === prec); prec = a.join(); return qRen(quoi, ...a); }); };
// Une main pose un accord ou deux notes : on les joue ensemble ou l'une après l'autre
const jouerAccords = L => () => melanger(L).slice(0, 8).map(o => ({ type: 'lecture', q: 'Joue ces notes sur le clavier.', ...o }));
const accordsEcrits = [0, 1, 3, 4, 5].flatMap(i => [0, 1, 2].map(inv => ({ haut: [0, 2, 4].map((k, n) => 28 + (i > 3 ? i - 7 : i) + k + (n < inv ? 7 : 0)).sort((a, b) => a - b).map(k => ecrit(k)).join('+') + '-1', clavier: [55, 84] })));

// Déchiffrage : une petite phrase inventée à chaque fois. o : { cle: 'sol' | 'fa' | 'deux', de, a, mesure, rythmes, armure, tonique, sensible, mesures }
function phrase(o) {
  const [a, z] = [D(o.de), D(o.a)], ton = o.tonique ?? 0, toniques = []; for (let k = a; k <= z; k++) if (k % 7 === ton) toniques.push(k); let d = un(toniques), out = [], basse = []; const M = Array.from({ length: o.mesures ?? 2 }, () => un(o.rythmes).split(' ')); if (o.finir) M[M.length - 1] = o.finir.split(' ');
  M.forEach((R, m) => { const debut = []; R.forEach((v, k) => {
    if (v[0] === 's') { out.push('s-' + v.slice(1)); return; } const der = m === M.length - 1 && k === R.length - 1;
    if (der) d = toniques.reduce((p, q) => Math.abs(q - d) < Math.abs(p - d) ? q : p); else if (m + k) { let n; do n = d + un([1, 1, 1, -1, -1, -1, 2, -2, 0]); while (n < a || n > z); d = n; }
    debut.push(d); out.push(ecrit(d, o.sensible && d % 7 === (ton + 6) % 7 ? '#' : '') + '-' + v); }); out.push(m === M.length - 1 ? '||' : '|');
    if (o.cle === 'deux') { const f = m === M.length - 1 ? ton : un([0, 5, 3].filter(x => debut.some(q => [0, 2, 4].some(c => (x + c) % 7 === q % 7)) && x !== undefined).concat(ton)), g = 21 + f - (f > 4 ? 7 : 0); basse.push(o.basse === 2 ? `${ecrit(g)}-2 ${ecrit(g + 4 > 28 ? g : g + 4)}-2` : ecrit(g) + (o.mesure === '6/8' || o.mesure === '3/4' ? '-2.' : '-1'), m === M.length - 1 ? '||' : '|'); } });
  return { type: 'lecture', q: o.cle === 'deux' ? 'Joue les deux mains, dans l’ordre.' : 'Joue cette phrase, note après note.', [o.cle === 'fa' ? 'bas' : 'haut']: out.join(' '), ...(o.cle === 'deux' ? { bas: basse.join(' ') } : {}), armure: o.armure, mesure: o.mesure ?? '4/4', clavier: o.clavier };
}
const dechiffrer = (...O) => () => Array.from({ length: 5 }, (_, i) => phrase(O[i % O.length]));
const NOIRES = ['4 4 4 4', '4 4 2', '2 4 4', '2 2'], CROCHES = ['4 8 8 4 4', '8 8 4 2', '4 4 8 8 4', '4. 8 4 4'];

// Écoute : des sons, puis un choix. ecoute : [{ m: notes, t: début, d: durée, v: force }]
const suiteSons = (L, pas = .5, d = pas * .95) => L.map((m, i) => ({ m: [m].flat(), t: i * pas, d })), dixFois = (n, f) => () => { let prec; return Array.from({ length: n }, () => { let q, s; do { q = f(); s = JSON.stringify([q.ecoute, q.rep]); } while (s === prec); prec = s; return { type: 'choix', sons: [], ...q }; }); };
const ecSens = dixFois(8, () => { const a = hasard(26, 33), e = un([0, 1, -1, 1, -1]) * hasard(1, 6), b = a + e; return { q: 'Le second son est…', ecoute: suiteSons([midi(a), midi(b)], .8), rep: e > 0 ? 'plus aigu' : e < 0 ? 'plus grave' : 'identique', choix: ['plus aigu', 'plus grave', 'identique'], corrige: portee('sol', `${ecrit(a)}-0 ${ecrit(b)}-0`, { noms: true }), pourquoi: e ? `On passe de ${nomDe(a)} à ${nomDe(b)}, ${e > 0 ? 'plus haut' : 'plus bas'} sur la portée.` : 'C’est la même note, rejouée.' }; });
const LET = ['A', 'B', 'C'], images = L => Object.fromEntries(L.map((h, i) => [LET[i], h]));
const ecMelodie = (cle, a, z) => dixFois(6, () => { const [x, y] = [D(a), D(z)], V = [], cree = () => { const L = [hasard(x, y)]; while (L.length < 4) { const n = L.at(-1) + un([1, 1, -1, -1, 2, -2, 0]); if (n >= x && n <= y) L.push(n); } return L; }; while (V.length < 3) { const L = cree(); if (!V.some(v => v.join() === L.join())) V.push(L); } const k = hasard(0, 2); return { q: 'Quelle mélodie entends-tu ?', ecoute: suiteSons(V[k].map(d => midi(d)), .6), rep: LET[k], choix: LET, images: images(V.map(L => portee(cle, L.map(d => ecrit(d) + '-4').join(' ') + ' |', { u: 9 }))), pourquoi: `On entend ${V[k].map(d => nomDe(d)).join(', ')}.` }; });
const ecRythme = (L, mesure, tempo = 84) => dixFois(6, () => { const V = melanger(L).slice(0, 3), k = hasard(0, 2), s = 60 / tempo; let t = 0; const N = []; for (const c of V[k].split(' ')) { const [, r, v, tri, pt] = c.match(/^(s?)(\d+)(t?)(\.?)$/), d = 4 / v * (pt ? 1.5 : 1) * (tri ? 2 / 3 : 1) * s; if (!r) N.push({ m: [67], t, d: d * .9 }); t += d; } return { q: 'Quel rythme entends-tu ?', ecoute: N, rep: LET[k], choix: LET, images: images(V.map(r => ryt(r.split(' ').map(c => c[0] === 's' ? 's-' + c.slice(1) : 'si4-' + c).join(' ') + ' |', { mesure, u: 9 }))), pourquoi: `C’est le rythme ${LET[k]}. Réécoute-le en suivant les notes du doigt.` }; });
const ecMode = dixFois(8, () => { const r = 60 + hasard(-3, 5), M = Math.random() < .5, A = [r, r + (M ? 4 : 3), r + 7]; return { q: 'Cet accord est-il majeur ou mineur ?', ecoute: [...suiteSons(A, .45), { m: A, t: 1.6, d: 1.6 }], rep: M ? 'Majeur' : 'Mineur', choix: ['Majeur', 'Mineur'], pourquoi: M ? 'Quatre demi-tons entre les deux premières notes : majeur, plus clair.' : 'Trois demi-tons entre les deux premières notes : mineur, plus sombre.' }; });
const ecTon = dixFois(8, () => { const r = 60 + hasard(0, 9), n = un([1, 2]), s = un([1, -1]); return { q: 'Quel est l’écart entre ces deux sons ?', ecoute: suiteSons([r, r + n * s], .8), rep: n === 1 ? 'Un demi-ton' : 'Un ton', choix: ['Un demi-ton', 'Un ton'], pourquoi: n === 1 ? 'Deux touches qui se touchent, noire ou blanche : un demi-ton.' : 'Il y a une touche entre les deux : un ton.' }; });
const ecIntervalle = dixFois(8, () => { const i = hasard(0, 2), n = [4, 7, 12][i], r = 60 + hasard(-3, 4); return { q: 'Quel intervalle entends-tu ?', ecoute: [...suiteSons([r, r + n], .7), { m: [r, r + n], t: 1.6, d: 1.4 }], rep: ['Tierce', 'Quinte', 'Octave'][i], choix: ['Tierce', 'Quinte', 'Octave'], pourquoi: ['La tierce sonne douce et serrée.', 'La quinte sonne ouverte, un peu creuse.', 'L’octave semble être la même note, plus haut.'][i] }; });
const ecJeu = dixFois(8, () => { const i = hasard(0, 3), G = [60, 62, 64, 65, 67, 65, 64, 62, 60]; return { q: 'Comment ce passage est-il joué ?', ecoute: G.map((m, k) => ({ m: [m], t: k * .34, d: i === 3 ? .09 : .36, v: i === 0 ? .16 + k * .1 : i === 1 ? .96 - k * .1 : .6 })), rep: ['Crescendo', 'Decrescendo', 'Legato', 'Staccato'][i], choix: ['Crescendo', 'Decrescendo', 'Legato', 'Staccato'], pourquoi: ['Le son grandit de la première à la dernière note.', 'Le son diminue peu à peu.', 'Les notes se rejoignent, à force égale.', 'Les notes sont courtes et séparées.'][i] }; });
const ecOrnement = dixFois(8, () => { const i = hasard(0, 3), b = 72 + hasard(-4, 2), h = b + 2, N = [], q = .085; const met = (L, t0 = 0) => L.forEach((m, k) => N.push({ m: [m], t: t0 + k * q, d: q })); if (i === 0) met(Array.from({ length: 16 }, (_, k) => k % 2 ? h : b)); if (i === 1) { met([b, h]); N.push({ m: [b], t: 2 * q, d: 1.2 }); } if (i === 2) { met([h, b, b - 1, b]); N.push({ m: [b], t: 4 * q, d: 1 }); } if (i === 3) N.push({ m: [b], t: 0, d: 1.36 }); return { q: 'Quel ornement entends-tu ?', ecoute: N, rep: ['Trille', 'Mordant', 'Gruppetto', 'Aucun'][i], choix: ['Trille', 'Mordant', 'Gruppetto', 'Aucun'], pourquoi: ['Le trille bat pendant toute la durée de la note.', 'Le mordant : un seul aller-retour, puis la note tenue.', 'Le gruppetto tourne autour de la note : dessus, note, dessous, note.', 'La note est jouée simplement.'][i] }; });
const mouvements = dixFois(8, () => { const i = hasard(0, 2), a = 28 + hasard(0, 2), b = 23 + hasard(0, 2), s = un([1, -1]), H = [0, 1, 2].map(k => ecrit(a + (s > 0 ? k : 2 - k)) + '-4').join(' '), B = i === 2 ? ecrit(b) + '-2.' : [0, 1, 2].map(k => ecrit(b + ((i === 0) === (s > 0) ? k : 2 - k)) + '-4').join(' '); return { q: 'Comment bougent les deux mains ?', fig: dessiner({ haut: H + ' |', bas: B + ' |', u: 10 }), rep: ['Mouvement parallèle', 'Mouvement contraire', 'Mouvement oblique'][i], choix: ['Mouvement parallèle', 'Mouvement contraire', 'Mouvement oblique'], pourquoi: ['Les deux mains vont dans le même sens.', 'Une main monte pendant que l’autre descend.', 'Une main tient sa note, l’autre avance.'][i] }; });
const chemins = dixFois(10, () => { const i = hasard(0, 2), s = un([1, -1]), cle = un(['sol', 'fa']), a = hasard(...(cle === 'sol' ? [32, 36] : [20, 24])), b = a + s * i; return { q: 'De la première à la seconde note, c’est…', fig: portee(cle, `${ecrit(a)}-0 ${ecrit(b)}-0`, { esp: 1.4 }), rep: ['La même note', 'La note voisine', 'Un petit saut'][i], choix: ['La même note', 'La note voisine', 'Un petit saut'], sons: [midi(a), midi(b)], pourquoi: [`Même hauteur : ${nomDe(a)} deux fois.`, `D’une ligne à un espace : ${nomDe(a)}, puis ${nomDe(b)}.`, `On saute une touche : ${nomDe(a)}, puis ${nomDe(b)}.`][i] }; });
const fg = (nom, alt) => () => image(nom, alt);

export const EXERCICES = [
[ { id: 'a', titre: 'Trouver les touches', but: 'Jouer la touche demandée', gen: nomTouche },
  { id: 'b', titre: 'Portée et clés', but: 'Répondre à des questions sur le cours', gen: qcm([
    ['Combien de lignes compte une portée ?', '', ['5', '4', '6', '7'], 'Une portée a cinq lignes et quatre espaces.'],
    ['Dans quel sens compte-t-on les lignes ?', '', ['De bas en haut', 'De haut en bas', 'Dans les deux sens'], 'La 1<sup>re</sup> ligne est toujours celle du bas.'],
    ['Où est posée cette note ?', () => portee('sol', 'si4-0'), ['3e ligne', '2e ligne', '3e espace', '4e ligne'], 'Compte depuis le bas : c’est la ligne du milieu, la 3<sup>e</sup>.'],
    ['Où est posée cette note ?', () => portee('sol', 'fa4-0'), ['1er espace', '1re ligne', '2e espace', '2e ligne'], 'L’espace du bas est le 1<sup>er</sup> espace.'],
    ['Quelle est cette clé ?', () => portee('sol', 's-1'), ['Clé de sol', 'Clé de fa'], 'Elle s’enroule autour de la ligne du Sol.'],
    ['Quelle est cette clé ?', () => portee('fa', 's-1'), ['Clé de fa', 'Clé de sol'], 'Ses deux points entourent la ligne du Fa.'],
    ['Laquelle de ces notes est la plus aiguë ?', () => portee('sol', 'mi4-0=A do5-0=B sol4-0=C', { esp: 1.3 }), ['B', 'A', 'C'], 'La plus haute sur la portée est la plus aiguë.'],
    ['Quelle note vient après Si en montant ?', '', ['Do', 'La', 'Ré', 'Si'], 'Après Si, la série recommence à Do.']]) },
  { id: 'c', titre: 'Plus aigu ou plus grave ?', but: 'Écouter deux sons et les comparer', gen: ecSens } ],
[ { id: 'a', titre: 'Do à Sol', but: 'Nommer les cinq premières notes', gen: notes(['sol'], { sol: ['do4', 'sol4'] }) },
  { id: 'b', titre: 'Toute la portée', but: 'Nommer les notes de Do à Sol aigu', gen: notes(['sol'], { sol: ['do4', 'sol5'] }, 12) },
  { id: 'c', titre: 'De la portée au clavier', but: 'Jouer la note écrite, à la bonne octave', gen: touches(['sol'], { sol: ['do4', 'sol5'] }, [60, 83]) },
  { id: 'd', titre: 'Déchiffrage', but: 'Jouer de petites phrases nouvelles', gen: dechiffrer({ cle: 'sol', de: 'do4', a: 'sol4', rythmes: ['2 2', '1'], finir: '2 2', clavier: [60, 72] }) },
  { id: 'e', titre: 'À l’oreille', but: 'Trouver la portée qui correspond à ce que tu entends', gen: ecMelodie('sol', 'do4', 'sol4') } ],
[ { id: 'a', titre: 'Do à Sol', but: 'Nommer les notes de la position de base', gen: notes(['fa'], { fa: ['do3', 'sol3'] }) },
  { id: 'b', titre: 'Toute la portée', but: 'Nommer les notes de Sol grave au Do du milieu', gen: notes(['fa'], { fa: ['sol2', 'do4'] }, 12) },
  { id: 'c', titre: 'Les deux clés', but: 'Jouer des notes en clé de sol et en clé de fa', gen: touches(['fa', 'sol'], { fa: ['do3', 'do4'], sol: ['do4', 'si4'] }, [48, 71]) },
  { id: 'd', titre: 'Déchiffrage', but: 'Jouer de petites phrases en clé de fa', gen: dechiffrer({ cle: 'fa', de: 'do3', a: 'sol3', rythmes: ['2 2', '1'], finir: '2 2', clavier: [48, 60] }) } ],
[ { id: 'a', titre: 'Les durées', but: 'Reconnaître figures et silences', gen: qcm([
    ['Combien de temps dure cette note ?', () => ryt('si4-1'), ['4 temps', '1 temps', '2 temps', '3 temps'], 'Tête vide et sans hampe : c’est une ronde.'],
    ['Combien de temps dure cette note ?', () => ryt('si4-2'), ['2 temps', '1 temps', '4 temps', '3 temps'], 'Tête vide avec une hampe : c’est une blanche.'],
    ['Combien de temps dure cette note ?', () => ryt('si4-4'), ['1 temps', '2 temps', '4 temps', '½ temps'], 'Tête pleine avec une hampe : c’est une noire.'],
    ['Quel est ce silence ?', () => ryt('s-4'), ['Soupir', 'Pause', 'Demi-pause'], 'Le soupir dure 1 temps, comme la noire.'],
    ['Quel est ce silence ?', () => ryt('s-2'), ['Demi-pause', 'Pause', 'Soupir'], 'Il est posé sur la ligne : demi-pause, 2 temps.'],
    ['Quel est ce silence ?', () => ryt('s-1'), ['Pause', 'Demi-pause', 'Soupir'], 'Il est suspendu sous la ligne : pause, 4 temps.'],
    ['Combien de noires durent autant qu’une ronde ?', '', ['4', '2', '3', '8'], 'La ronde dure 4 temps, la noire 1.'],
    ['Que signifie le 3 de 3/4 ?', () => ryt('si4-4 si4-4 si4-4 |', { mesure: '3/4' }), ['3 temps par mesure', '3 mesures', 'Une note de 3 temps'], 'Le chiffre du haut donne le nombre de temps par mesure.'],
    ['Quelle figure complète cette mesure à 4 temps ?', () => ryt('si4-2 si4-4 |', { mesure: '4/4' }), ['Une noire', 'Une blanche', 'Une ronde'], '2 + 1 = 3 : il manque 1 temps, donc une noire.'],
    ['Quelle figure complète cette mesure à 3 temps ?', () => ryt('si4-4 |', { mesure: '3/4' }), ['Une blanche', 'Une noire', 'Une ronde'], 'Il manque 2 temps, donc une blanche.']]) },
  { id: 'b', titre: 'Frapper le rythme', but: 'Taper noires, blanches et rondes en mesure', gen: rythmes([['4/4', 'si4-4 si4-4 si4-4 si4-4 | si4-2 si4-2 ||'], ['4/4', 'si4-2 si4-4 si4-4 | si4-1 ||'], ['3/4', 'si4-4 si4-4 si4-4 | si4-2 si4-4 ||'], ['4/4', 'si4-4 s-4 si4-4 s-4 | si4-4 si4-4 si4-2 ||'], ['4/4', 'si4-4 si4-2 si4-4 | s-4 si4-4 si4-2 ||']], 76) },
  { id: 'c', titre: 'Reconnaître un rythme', but: 'Trouver le rythme entendu', gen: ecRythme(['4 4 4 4', '2 4 4', '4 4 2', '4 2 4', '2 2', '4 s4 4 4', '4 4 s4 4', '2. 4'], '4/4') },
  { id: 'd', titre: 'Déchiffrage', but: 'Noires et blanches, dans les deux clés', gen: dechiffrer({ cle: 'sol', de: 'do4', a: 'la4', rythmes: NOIRES, finir: '4 4 2', clavier: [60, 72] }, { cle: 'fa', de: 'do3', a: 'la3', rythmes: NOIRES, finir: '4 4 2', clavier: [48, 60] }) } ],
[ { id: 'a', titre: 'Quel doigt ?', but: 'Positions de Do et de Sol, dans les deux mains', gen: doigts },
  { id: 'b', titre: 'La bonne position', but: 'Répondre à des questions sur le cours', gen: qcm([
    ['Quel numéro porte le pouce ?', '', ['1', '5', '2', '0'], 'Le pouce est le 1, dans les deux mains.'],
    ['Main gauche en position de Do : quel doigt est sur le Do grave ?', '', ['L’auriculaire (5)', 'Le pouce (1)', 'Le majeur (3)'], 'À gauche, l’auriculaire est du côté des graves.'],
    ['Que veut dire un petit 3 écrit au-dessus d’une seule note ?', '', ['Jouer avec le majeur', 'Jouer trois fois', 'Tenir trois temps'], 'C’est un doigté.'],
    ['Main droite en position de Sol : où est le pouce ?', '', ['Sur Sol', 'Sur Do', 'Sur Ré'], 'La position porte le nom de sa note la plus grave.'],
    ['Comment tenir les doigts ?', '', ['Arrondis', 'Tout droits', 'Crispés'], 'Comme si tu tenais une balle.'],
    ['À quelle hauteur doit être l’avant-bras ?', '', ['À peu près horizontal', 'Penché vers le bas', 'Penché vers le haut'], 'Règle le siège en conséquence.'],
    ['Combien de touches blanches couvre une position de cinq doigts ?', '', ['5', '8', '7', '3'], 'Un doigt par touche.']]) },
  { id: 'c', titre: 'Déchiffrage sur place', but: 'Des phrases qui tiennent sous une main', gen: dechiffrer({ cle: 'sol', de: 'sol4', a: 'ré5', tonique: 4, rythmes: NOIRES, finir: '4 4 2', clavier: [60, 77] }, { cle: 'sol', de: 'do4', a: 'sol4', rythmes: NOIRES, finir: '4 4 2', clavier: [60, 77] }, { cle: 'fa', de: 'sol2', a: 'ré3', tonique: 4, rythmes: NOIRES, finir: '4 4 2', clavier: [41, 60] }) } ],
[ { id: 'a', titre: 'Même, voisine ou saut ?', but: 'Voir le chemin entre deux notes', gen: chemins },
  { id: 'b', titre: 'Lecture éclair', but: 'Vingt notes, et ton temps moyen par note', chrono: true, gen: notes(['sol', 'fa'], { sol: ['do4', 'sol5'], fa: ['sol2', 'do4'] }, 20) },
  { id: 'c', titre: 'Déchiffrage avec sauts', but: 'Des phrases sur toute la portée', gen: dechiffrer({ cle: 'sol', de: 'mi4', a: 'fa5', rythmes: NOIRES, finir: '4 4 2', clavier: [60, 77] }, { cle: 'fa', de: 'sol2', a: 'la3', rythmes: NOIRES, finir: '4 4 2', clavier: [41, 60] }) } ],
[ { id: 'a', titre: 'Croches, points, liaisons', but: 'Calculer les durées', gen: qcm([
    ['Combien de temps dure cette note ?', () => ryt('si4-8'), ['½ temps', '1 temps', '¼ de temps', '2 temps'], 'Un crochet : c’est une croche.'],
    ['Combien de temps dure cette note ?', () => ryt('si4-16'), ['¼ de temps', '½ temps', '1 temps', '¾ de temps'], 'Deux crochets : c’est une double croche.'],
    ['Combien de temps dure cette note ?', () => ryt('si4-2.'), ['3 temps', '2 temps', '2 temps et demi', '4 temps'], '2 + la moitié de 2 = 3.'],
    ['Combien de temps dure cette note ?', () => ryt('si4-4.'), ['1 temps et demi', '1 temps', '2 temps', '3 temps'], '1 + la moitié de 1 = 1½.'],
    ['Combien de temps dure cette note ?', () => ryt('si4-8.'), ['¾ de temps', '½ temps', '1 temps', '1 temps et demi'], '½ + ¼ = ¾.'],
    ['Combien de temps dure le Sol ?', () => portee('sol', 'sol4-2~ sol4-4 |', { esp: 1.3 }), ['3 temps', '2 temps', '1 temps', '4 temps'], 'Même hauteur : on additionne, 2 + 1 = 3.'],
    ['Quel est ce silence ?', () => ryt('s-8'), ['Demi-soupir', 'Soupir', 'Quart de soupir', 'Pause'], 'Il dure ½ temps, comme la croche.'],
    ['Que demande cette courbe ?', () => portee('sol', '( do4-4 mi4-4 sol4-4 ) |'), ['Jouer les notes liées', 'Ne jouer que la première', 'Jouer plus fort'], 'Les hauteurs sont différentes : c’est une liaison d’expression.'],
    ['Combien de croches durent autant qu’une blanche ?', '', ['4', '2', '3', '8'], 'Une blanche dure 2 temps, soit 4 fois ½ temps.']]) },
  { id: 'b', titre: 'Frapper les croches', but: 'Taper noires et croches', gen: rythmes([['4/4', 'si4-4 si4-8 si4-8 si4-4 si4-4 | si4-8 si4-8 si4-8 si4-8 si4-2 ||'], ['3/4', 'si4-8 si4-8 si4-4 si4-4 | si4-4 si4-8 si4-8 si4-4 ||'], ['4/4', 'si4-4 si4-4 si4-8 si4-8 si4-4 | si4-8 si4-8 s-4 si4-2 ||'], ['2/4', 'si4-8 si4-8 si4-4 | s-4 si4-8 si4-8 | si4-2 ||']], 72) },
  { id: 'c', titre: 'Points et liaisons', but: 'Taper des rythmes pointés et liés', gen: rythmes([['4/4', 'si4-4. si4-8 si4-4 si4-4 | si4-2. s-4 ||'], ['4/4', 'si4-2 si4-4~ si4-4 | si4-4. si4-8 si4-2 ||'], ['3/4', 'si4-4. si4-8 si4-4 | si4-2. ||'], ['2/4', 'si4-4 si4-4~ | si4-8 si4-8 si4-4 ||']], 66) },
  { id: 'd', titre: 'Déchiffrage en croches', but: 'Lire hauteurs et rythmes ensemble', gen: dechiffrer({ cle: 'sol', de: 'do4', a: 'do5', rythmes: CROCHES, finir: '8 8 4 2', clavier: [60, 72] }, { cle: 'fa', de: 'do3', a: 'do4', rythmes: CROCHES, finir: '4 4 2', clavier: [48, 60] }) } ],
[ { id: 'a', titre: 'Parallèle, contraire, oblique', but: 'Voir comment bougent les mains', gen: mouvements },
  { id: 'b', titre: 'Deux notes à la fois', but: 'Jouer ce qui est aligné', gen: () => Array.from({ length: 8 }, () => ({ type: 'lecture', q: 'Joue les deux notes.', haut: ecrit(hasard(28, 34)) + '-1', bas: ecrit(hasard(21, 27)) + '-1', clavier: [48, 71] })) },
  { id: 'c', titre: 'Déchiffrage à deux mains', but: 'Une mélodie et une basse', gen: dechiffrer({ cle: 'deux', de: 'do4', a: 'sol4', rythmes: NOIRES, finir: '4 4 2', clavier: [45, 67] }, { cle: 'deux', de: 'do4', a: 'la4', basse: 2, rythmes: NOIRES, finir: '2 2', clavier: [45, 71] }) } ],
[ { id: 'a', titre: 'Jouer les altérations', but: 'Trouver dièses et bémols sur le clavier', gen: touches(['sol'], { sol: ['do4', 'si4'] }, [60, 72], { alt: true }) },
  { id: 'b', titre: 'Penser à l’armure', but: 'Jouer la note en tenant compte de la clé', gen: touches(['sol', 'fa'], { sol: ['do4', 'si4'], fa: ['do3', 'si3'] }, [48, 72], { armures: [1, 2, -1, -2] }) },
  { id: 'c', titre: 'Armures et tonalités', but: 'Répondre à des questions sur le cours', gen: qcm([
    ['Quelle tonalité majeure a cette armure ?', () => portee('sol', 's-1', { armure: 1 }), ['Sol majeur', 'Fa majeur', 'Ré majeur', 'Do majeur'], 'Dernier dièse Fa♯, un demi-ton plus haut : Sol.'],
    ['Quelle tonalité majeure a cette armure ?', () => portee('sol', 's-1', { armure: 2 }), ['Ré majeur', 'Sol majeur', 'Si♭ majeur', 'La majeur'], 'Dernier dièse Do♯, un demi-ton plus haut : Ré.'],
    ['Quelle tonalité majeure a cette armure ?', () => portee('sol', 's-1', { armure: -1 }), ['Fa majeur', 'Si♭ majeur', 'Sol majeur', 'Do majeur'], 'Un seul bémol : Fa majeur, à savoir par cœur.'],
    ['Quelle tonalité majeure a cette armure ?', () => portee('sol', 's-1', { armure: -2 }), ['Si♭ majeur', 'Mi♭ majeur', 'Fa majeur', 'Ré majeur'], 'L’avant-dernier bémol est Si♭.'],
    ['Quelle tonalité majeure a cette armure ?', () => portee('sol', 's-1', { armure: 3 }), ['La majeur', 'Ré majeur', 'Mi♭ majeur', 'Sol majeur'], 'Dernier dièse Sol♯, un demi-ton plus haut : La.'],
    ['Quel est le premier dièse à la clé ?', '', ['Fa♯', 'Do♯', 'Si♯', 'Sol♯'], 'L’ordre des dièses commence par Fa Do Sol.'],
    ['Quel est le premier bémol à la clé ?', '', ['Si♭', 'Mi♭', 'Fa♭', 'La♭'], 'L’ordre des bémols commence par Si Mi La.'],
    ['Comment se joue la dernière note ?', () => portee('sol', 'fa#4-4=Fa♯ sol4-4 fa4-4=? |', { esp: 1.2 }), ['Fa♯', 'Fa'], 'Le dièse vaut jusqu’à la barre de mesure.'],
    ['Que fait le bécarre ?', '', ['Il annule l’altération', 'Il monte d’un demi-ton', 'Il baisse d’un ton'], '♮ : la note redevient naturelle.']]) },
  { id: 'd', titre: 'Déchiffrage avec armure', but: 'Un dièse ou un bémol à la clé', gen: dechiffrer({ cle: 'sol', de: 'ré4', a: 'ré5', tonique: 4, armure: 1, rythmes: NOIRES, finir: '4 4 2', clavier: [60, 77] }, { cle: 'sol', de: 'do4', a: 'do5', tonique: 3, armure: -1, rythmes: NOIRES, finir: '4 4 2', clavier: [60, 77] }, { cle: 'fa', de: 'ré3', a: 'do4', tonique: 4, armure: 1, rythmes: NOIRES, finir: '4 4 2', clavier: [48, 60] }) } ],
[ { id: 'a', titre: 'Construire une gamme', but: 'Tons, demi-tons et doigtés', gen: qcm([
    ['Quelle est la suite d’écarts d’une gamme majeure ?', '', ['T T ½ T T T ½', 'T ½ T T ½ T T', 'T T T ½ T T ½'], 'Ton, ton, demi, ton, ton, ton, demi.'],
    ['Quel écart y a-t-il entre Mi et Fa ?', () => kb({ 64: 'Mi', 65: 'Fa' }), ['Un demi-ton', 'Un ton'], 'Aucune touche noire entre les deux.'],
    ['Quel écart y a-t-il entre Fa et Sol ?', () => kb({ 65: 'Fa', 67: 'Sol' }), ['Un ton', 'Un demi-ton'], 'Il y a une touche noire entre les deux.'],
    ['Quelle note est changée en Sol majeur ?', '', ['Fa♯', 'Do♯', 'Si♭', 'Sol♯'], 'La 7e note doit être à un demi-ton de Sol.'],
    ['Quelle note est changée en Fa majeur ?', '', ['Si♭', 'Mi♭', 'Fa♯', 'La♭'], 'La 4e note doit être à un demi-ton de La.'],
    ['Quels sont les dièses de Ré majeur ?', '', ['Fa♯ et Do♯', 'Fa♯ seulement', 'Do♯ et Sol♯'], 'Deux dièses à la clé, dans l’ordre : Fa, Do.'],
    ['Main droite, gamme de Do en montant : quel doigt joue Fa ?', () => portee('sol', 'do4-0=1 ré4-0=2 mi4-0=3 fa4-0=?', { esp: 1.2 }), ['1', '4', '2', '5'], 'Le pouce passe sous la main après le 3.'],
    ['Main droite, gamme de Fa : quel doigt joue Si♭ ?', '', ['4', '1', '3', '5'], '1 2 3 4, puis le pouce sur Do : il évite la touche noire.'],
    ['Comment s’appelle la 5e note de la gamme ?', '', ['La dominante', 'La tonique', 'La sensible'], 'La 1re est la tonique, la 7e la sensible.'],
    ['Quelle note est la sensible de Do majeur ?', '', ['Si', 'Sol', 'Fa', 'Do'], 'La 7e note, juste sous la tonique.']]) },
  { id: 'b', titre: 'Jouer des gammes', but: 'Penser à l’armure, note après note', gen: () => melanger([['do4', 0], ['sol4', 1], ['fa4', -1], ['ré4', 2], ['sib', -2]]).map(([s, arm]) => { const d = s === 'sib' ? 27 : D(s); return { type: 'lecture', q: `Joue la gamme de ${nomDe(d, altArmure(arm, d))} majeur.`, haut: Array.from({ length: 8 }, (_, k) => ecrit(d + k) + '-0').join(' '), armure: arm, clavier: d > 30 ? [60, 79] : [57, 76] }; }) },
  { id: 'c', titre: 'Ton ou demi-ton ?', but: 'Distinguer les deux à l’oreille', gen: ecTon } ],
[ { id: 'a', titre: 'Majeur ou mineur ?', but: 'Reconnaître la couleur d’un accord à l’oreille', gen: ecMode },
  { id: 'b', titre: 'Relatives et indices', but: 'Trouver la tonalité mineure', gen: qcm([
    ['Quelle est la relative mineure de Do majeur ?', '', ['La mineur', 'Mi mineur', 'Do mineur', 'Ré mineur'], 'Trois demi-tons sous Do : Si, Si♭, La.'],
    ['Quelle est la relative mineure de Sol majeur ?', () => portee('sol', 's-1', { armure: 1 }), ['Mi mineur', 'Si mineur', 'La mineur', 'Sol mineur'], 'Trois demi-tons sous Sol : Fa♯, Fa, Mi.'],
    ['Quelle est la relative mineure de Fa majeur ?', () => portee('sol', 's-1', { armure: -1 }), ['Ré mineur', 'La mineur', 'Sol mineur', 'Fa mineur'], 'Trois demi-tons sous Fa : Mi, Mi♭, Ré.'],
    ['Quelle note distingue Do mineur de Do majeur dans l’accord ?', '', ['Mi♭ au lieu de Mi', 'Sol♭ au lieu de Sol', 'Ré♭ au lieu de Ré'], 'La 3e note descend d’un demi-ton.'],
    ['En La mineur harmonique, quelle note est haussée ?', () => portee('sol', 'fa4-0 sol#4-0 la4-0'), ['Sol, qui devient Sol♯', 'Fa, qui devient Fa♯', 'Si, qui devient Do'], 'La 7e note monte vers la tonique.'],
    ['Rien à la clé, des Sol♯ et un La grave à la fin. Quelle tonalité ?', '', ['La mineur', 'Do majeur', 'Sol majeur'], 'La sensible haussée et la dernière basse donnent La mineur.'],
    ['Quel est cet accord ?', () => portee('sol', 'do4+mib4+sol4-1'), ['Do mineur', 'Do majeur', 'Mi♭ majeur'], 'Do, Mi♭, Sol : trois demi-tons, puis quatre.'],
    ['Combien de demi-tons entre la fondamentale et la tierce d’un accord mineur ?', '', ['3', '4', '5', '7'], '3 en mineur, 4 en majeur.']]) },
  { id: 'c', titre: 'Déchiffrage en mineur', but: 'La mineur, avec ses Sol♯', gen: dechiffrer({ cle: 'sol', de: 'mi4', a: 'mi5', tonique: 5, sensible: true, rythmes: NOIRES, finir: '4 4 2', clavier: [60, 77] }) } ],
[ { id: 'a', titre: 'Nommer les intervalles', but: 'De la seconde à l’octave', gen: intervalles },
  { id: 'b', titre: 'Nommer les accords', but: 'Lire un accord de trois notes', gen: accords },
  { id: 'c', titre: 'Intervalles à l’oreille', but: 'Tierce, quinte ou octave', gen: ecIntervalle },
  { id: 'd', titre: 'Jouer des accords', but: 'Trois notes en bonhomme de neige', gen: jouerAccords(accordsEcrits.filter((_, i) => i % 3 === 0).concat([0, 3, 4].map(i => ({ bas: [21 + i, 23 + i, 25 + i].map(k => ecrit(k)).join('+') + '-1', clavier: [48, 67] })))) } ],
[ { id: 'a', titre: 'Quelle position ?', but: 'Fondamental, 1er ou 2e renversement', gen: renversements('etat') },
  { id: 'b', titre: 'Quel accord ?', but: 'Trouver la fondamentale d’un accord renversé', gen: renversements('nom') },
  { id: 'c', titre: 'Jouer les renversements', but: 'Poser l’accord écrit sur le clavier', gen: jouerAccords(accordsEcrits) },
  { id: 'd', titre: 'Accompagnements', but: 'Reconnaître les modèles courants', gen: qcm([
    ['Quel est cet accompagnement ?', () => portee('fa', 'do3-8 sol3-8 mi3-8 sol3-8 do3-8 sol3-8 mi3-8 sol3-8 |', { u: 11 }), ['Basse d’Alberti', 'Valse', 'Accord plaqué'], 'Grave, aigu, milieu, aigu.'],
    ['Quel est cet accompagnement ?', () => portee('fa', 'do3-4 mi3+sol3-4 mi3+sol3-4 |', { mesure: '3/4' }), ['Valse', 'Basse d’Alberti', 'Accord arpégé'], 'La basse, puis l’accord deux fois.'],
    ['Quel est cet accompagnement ?', () => portee('fa', 'do3+mi3+sol3-1 |'), ['Accord plaqué', 'Accord arpégé', 'Valse'], 'Toutes les notes ensemble.'],
    ['Quelles notes forment la septième de dominante de Do ?', '', ['Sol Si Ré Fa', 'Do Mi Sol Si', 'Fa La Do Mi'], 'L’accord de Sol, plus un Fa.'],
    ['À quoi servent surtout les renversements ?', '', ['À enchaîner les accords sans sauter', 'À jouer plus fort', 'À changer de tonalité'], 'Les notes communes restent sous les doigts.'],
    ['Dans un accord renversé, comment trouver la fondamentale ?', () => portee('sol', 'mi4+sol4+do5-1'), ['C’est la note du haut de la quarte', 'C’est toujours la note du bas', 'C’est toujours la note du milieu'], 'Ici la quarte Sol-Do : la fondamentale est Do.'],
    ['Quel accord attend un retour à Do ?', '', ['Sol7', 'La mineur', 'Fa'], 'La septième de dominante se résout sur la tonique.']]) } ],
[ { id: 'a', titre: 'Compter juste', but: 'Doubles croches, triolets, syncopes', gen: qcm([
    ['Combien de temps dure ce groupe ?', () => ryt('si4-16 si4-16 si4-16 si4-16'), ['1 temps', '2 temps', '½ temps', '4 temps'], 'Quatre doubles croches : un temps.'],
    ['Combien de temps dure ce groupe ?', () => ryt('si4-8t si4-8t si4-8t'), ['1 temps', '1 temps et demi', '2 temps', '3 temps'], 'Trois croches de triolet entrent dans un temps.'],
    ['Combien de temps dure ce groupe ?', () => ryt('si4-8. si4-16'), ['1 temps', '½ temps', '1 temps et demi', '2 temps'], '¾ + ¼ = 1.'],
    ['Combien de temps dure ce groupe ?', () => ryt('si4-8 si4-16 si4-16'), ['1 temps', '1 temps et demi', '¾ de temps', '2 temps'], '½ + ¼ + ¼ = 1.'],
    ['Que veut dire le petit 3 au-dessus d’un groupe ?', () => ryt('si4-8t si4-8t si4-8t'), ['Trois notes à la place de deux', 'Jouer trois fois', 'Le 3e doigt'], 'C’est un triolet.'],
    ['Comment s’appelle ce rythme ?', () => ryt('si4-8 si4-4 si4-8 |', { mesure: '2/4' }), ['Une syncope', 'Un triolet', 'Un contretemps'], 'La noire commence à côté du temps et déborde sur le suivant.'],
    ['Comment s’appelle ce rythme ?', () => ryt('s-8 si4-8 s-8 si4-8 |', { mesure: '2/4' }), ['Des contretemps', 'Une syncope', 'Un triolet'], 'Le temps fort est un silence.'],
    ['Combien de doubles croches dans une noire pointée ?', '', ['6', '4', '3', '8'], 'Un temps et demi : 4 + 2.']]) },
  { id: 'b', titre: 'Frapper les doubles croches', but: 'Quatre par temps, bien égales', gen: rythmes([['2/4', 'si4-16 si4-16 si4-16 si4-16 si4-4 | si4-4 si4-4 ||'], ['2/4', 'si4-8 si4-16 si4-16 si4-4 | si4-8 si4-8 si4-4 ||'], ['2/4', 'si4-16 si4-16 si4-8 si4-4 | si4-16 si4-16 si4-8 si4-4 ||'], ['2/4', 'si4-8. si4-16 si4-4 | si4-8. si4-16 si4-4 ||']], 58) },
  { id: 'c', titre: 'Triolets et syncopes', but: 'Trois par temps, puis à côté du temps', gen: rythmes([['2/4', 'si4-4 si4-8t si4-8t si4-8t | si4-4 si4-4 ||'], ['2/4', 'si4-8 si4-8 si4-8t si4-8t si4-8t | si4-2 ||'], ['4/4', 'si4-8 si4-4 si4-8 si4-4 si4-4 | si4-1 ||'], ['4/4', 's-8 si4-8 s-8 si4-8 si4-4 si4-4 | si4-1 ||']], 66) },
  { id: 'd', titre: 'Reconnaître un rythme', but: 'Trouver le rythme entendu', gen: ecRythme(['4 16 16 16 16', '16 16 16 16 4', '4 8t 8t 8t', '8t 8t 8t 4', '8 16 16 4', '16 16 8 4', '8. 16 4', '8 4 8', '8 8 4'], '2/4', 66) } ],
[ { id: 'a', cle: '8b', titre: 'Les signes', but: 'Nuances, reprises et signes de jeu', gen: qcm([
    ['Que signifie cette nuance ?', () => portee('sol', '@p sol4-4 |'), ['Doux', 'Fort', 'Rapide', 'Moyennement fort'], '<i>p</i> : piano, doux.'],
    ['Que signifie cette nuance ?', () => portee('sol', '@mf sol4-4 |'), ['Moyennement fort', 'Très fort', 'Doux', 'Détaché'], '<i>mf</i> : mezzo forte.'],
    ['Que signifie cette nuance ?', () => portee('sol', '@ff sol4-4 |'), ['Très fort', 'Fort', 'Très doux', 'Très vite'], '<i>ff</i> : fortissimo.'],
    ['Comment joue-t-on cette note ?', () => portee('sol', 'sol4-4! |'), ['Courte et détachée', 'Prolongée', 'Plus appuyée'], 'Point au-dessus ou au-dessous de la tête : staccato.'],
    ['Comment joue-t-on cette note ?', () => portee('sol', 'sol4-4> |'), ['Plus appuyée', 'Courte et détachée', 'Plus douce'], 'Ce chevron est un accent.'],
    ['Comment joue-t-on cette note ?', () => portee('sol', 'sol4-2^ |'), ['Tenue plus longtemps', 'Une octave plus haut', 'Courte et détachée'], 'C’est un point d’orgue.'],
    ['Que demandent les deux points ?', () => portee('sol', 'do4-4 mi4-4 sol4-2 :|'), ['Rejouer le passage', 'S’arrêter', 'Jouer deux fois plus vite'], 'C’est une barre de reprise.'],
    ['Que demande 8va ?', () => portee('sol', '[8 do5-4 mi5-4 sol5-4 8] |'), ['Jouer une octave plus haut', 'Jouer une octave plus bas', 'Jouer 8 fois'], '8va au-dessus de la portée : une octave plus haut.'],
    ['Combien de grands temps sent-on à 6/8 ?', () => ryt('si4-8 si4-8 si4-8 si4-8 si4-8 si4-8 |', { mesure: '6/8' }), ['2', '3', '6', '8'], 'Les six croches vont par trois : deux grands temps.']]) },
  { id: 'b', titre: 'Mots de tempo', but: 'Du plus lent au plus vif', gen: qcm([
    ['Que veut dire Allegro ?', '', ['Vif', 'Lent', 'Très lent', 'Doux'], 'Allegro : vif, autour de 115 à 160 battements par minute.'],
    ['Que veut dire Adagio ?', '', ['Lent', 'Vif', 'Fort', 'Très vif'], 'Adagio : lent.'],
    ['Quel mot évoque la marche ?', '', ['Andante', 'Presto', 'Largo'], 'Andante : tranquille, comme en marchant.'],
    ['Lequel est le plus rapide ?', '', ['Presto', 'Allegro', 'Moderato', 'Andante'], 'Presto : très vif.'],
    ['Que veut dire rit. ?', '', ['Ralentir', 'Accélérer', 'Jouer doucement', 'Répéter'], 'Ritenuto ou ritardando : on ralentit.'],
    ['Que veut dire a tempo ?', '', ['Revenir à la vitesse de départ', 'S’arrêter', 'Accélérer'], 'Après un rit. ou un accel.'],
    ['Que demande ce signe ouvert vers la droite ?', fg('soufflets', 'Soufflet ouvert, puis soufflet fermé'), ['Jouer de plus en plus fort', 'Jouer de plus en plus vite', 'Jouer de plus en plus doux'], 'Le premier soufflet s’ouvre : crescendo.'],
    ['Que veut dire ♩ = 60 ?', '', ['Une noire par seconde', '60 mesures', 'Jouer 60 secondes'], '60 noires par minute : une par seconde.'],
    ['Que veut dire tenuto, un trait sur la note ?', '', ['Tenir toute la durée', 'Raccourcir la note', 'Jouer une octave plus haut'], 'La note est tenue, un peu appuyée.']]) },
  { id: 'c', titre: 'Écouter le jeu', but: 'Crescendo, decrescendo, legato ou staccato', gen: ecJeu } ],
[ { id: 'a', cle: '8a', titre: 'Au-delà de la portée', but: 'Nommer des notes sur lignes supplémentaires', gen: () => melanger([['sol', 'la5'], ['sol', 'si5'], ['sol', 'do6'], ['sol', 'si3'], ['sol', 'la3'], ['fa', 'ré4'], ['fa', 'mi4'], ['fa', 'mi2'], ['fa', 'fa2'], ['fa', 'ré2']]).map(([cle, s]) => qNote(cle, D(s))) },
  { id: 'b', titre: 'Octaves et changements', but: 'Clé, armure et 8va en cours de route', gen: qcm([
    ['Comment se jouent ces notes ?', fg('ottava', 'Notes sous un signe 8va'), ['Une octave plus haut', 'Une octave plus bas', 'Comme elles sont écrites'], '8va au-dessus de la portée : une octave plus haut.'],
    ['Une nouvelle clé apparaît au milieu d’une portée. Elle vaut…', fg('changement-cle', 'Changements de clé'), ['À partir de là, pour cette portée', 'Pour tout le morceau', 'Pour les deux portées'], 'Chaque portée a sa propre clé.'],
    ['Que devient l’ancienne armure ?', fg('changement-armure', 'Changements d’armure'), ['La nouvelle la remplace', 'Elles s’additionnent', 'Elle reste valable à gauche'], 'On ne garde que la dernière.'],
    ['Que demande 8vb sous la portée ?', '', ['Jouer une octave plus bas', 'Jouer une octave plus haut', 'Jouer 8 fois'], 'b comme bassa : plus bas.'],
    ['Clé de sol, 2e ligne ajoutée au-dessus : quelle note ?', () => portee('sol', 'do6-0'), ['Do', 'La', 'Ré', 'Si'], 'La sur la 1re, Do sur la 2e.'],
    ['Clé de fa, 2e ligne ajoutée au-dessous : quelle note ?', () => portee('fa', 'do2-0'), ['Do', 'Mi', 'La', 'Ré'], 'Mi sur la 1re, Do sur la 2e.'],
    ['Que signale souvent une double barre au milieu d’un morceau ?', '', ['Un changement de section ou d’armure', 'La fin du morceau', 'Une reprise'], 'Sans points, elle ne demande pas de reprise.']]) },
  { id: 'c', titre: 'Très haut, très bas', but: 'Jouer les notes hors de la portée', gen: touches(['sol', 'fa'], { sol: ['sol5', 'do6'], fa: ['do2', 'sol2'] }, [36, 84]) },
  { id: 'd', cle: '8d', titre: 'Tout mélanger', but: 'Deux clés et armures, au clavier', gen: touches(['sol', 'fa'], { sol: ['do4', 'si4'], fa: ['do3', 'si3'] }, [48, 72], { armures: [1, 2, 3, -1, -2, -3] }) } ],
[ { id: 'a', titre: '6/8 et reprises', but: 'Répondre à des questions sur le cours', gen: qcm([
    ['Combien de grands temps dans une mesure à 6/8 ?', () => ryt('si4-8 si4-8 si4-8 si4-8 si4-8 si4-8 |', { mesure: '6/8' }), ['2', '3', '6', '1'], 'Deux groupes de trois croches.'],
    ['Comment sont groupées les croches à 3/4 ?', () => ryt('si4-8 si4-8 si4-8 si4-8 si4-8 si4-8 |', { mesure: '3/4' }), ['Par deux', 'Par trois', 'Par six'], 'Trois temps de deux croches.'],
    ['Quelle figure vaut un grand temps à 6/8 ?', '', ['La noire pointée', 'La noire', 'La blanche'], 'Trois croches : une noire pointée.'],
    ['Dans quel ordre joue-t-on ces mesures ?', fg('deux-fins', 'Reprise avec deux fins'), ['A B C A B D', 'A B C D', 'A B C A B C D'], 'La 2e fois, on saute la mesure sous 1.'],
    ['Dans quel ordre joue-t-on ces mesures ?', fg('da-capo', 'D.C. al Fine'), ['A B C D A B', 'A B C D', 'A B C D A B C D'], 'On retourne au début et on s’arrête à Fine.'],
    ['Que veut dire D.S. ?', '', ['Reprendre au signe', 'Reprendre au début', 'Jouer doucement'], 'Dal segno : depuis le signe.'],
    ['Deux points devant une double barre, sans autre signe avant. On reprend…', () => portee('sol', 'do4-4 mi4-4 sol4-2 :|'), ['Au début', 'Une mesure avant', 'À la dernière nuance'], 'Sans double barre ouvrante, on repart du début.'],
    ['Que contient une mesure à 9/8 ?', '', ['Trois grands temps', 'Neuf grands temps', 'Deux grands temps'], '9 croches par groupes de trois.']]) },
  { id: 'b', cle: '8c', titre: 'Frapper à 6/8', but: 'Sentir les deux grands temps', gen: rythmes([['6/8', 'si4-4. si4-4. | si4-8 si4-8 si4-8 si4-4. ||'], ['6/8', 'si4-4 si4-8 si4-4 si4-8 | si4-4. si4-4. ||'], ['6/8', 'si4-8 si4-8 si4-8 si4-4 si4-8 | si4-2. ||']], 58) },
  { id: 'c', titre: 'Déchiffrage à 6/8', but: 'Longues et brèves', gen: dechiffrer({ cle: 'sol', de: 'do4', a: 'do5', mesure: '6/8', rythmes: ['4 8 4 8', '8 8 8 4.', '4. 8 8 8', '4 8 4.'], finir: '4 8 4.', clavier: [60, 72] }) } ],
[ { id: 'a', titre: 'Pédale et ornements', but: 'Répondre à des questions sur le cours', gen: qcm([
    ['Que demande l’étoile après Ped. ?', fg('pedale', 'Ped. et étoiles'), ['Lâcher la pédale', 'Appuyer plus fort', 'Changer de main'], 'Ped. : on appuie. Étoile : on lâche.'],
    ['Que demande une pointe dans la ligne de pédale ?', fg('pedale-ligne', 'Ligne de pédale'), ['Lâcher et reprendre aussitôt', 'Garder le pied enfoncé', 'Lâcher jusqu’à la fin'], 'C’est un changement de pédale.'],
    ['Quand change-t-on de pédale, le plus souvent ?', '', ['À chaque changement d’accord', 'À chaque ligne', 'Jamais pendant un morceau'], 'Sinon les accords se mélangent.'],
    ['Quel est l’ornement écrit ici ?', fg('trille', 'Un signe tr et son exécution'), ['Un trille', 'Un mordant', 'Un gruppetto'], 'On alterne pendant toute la durée.'],
    ['Quel est l’ornement écrit ici ?', fg('gruppetto', 'Un S couché et son exécution'), ['Un gruppetto', 'Un trille', 'Une appoggiature'], 'Dessus, note, dessous, note.'],
    ['Comment joue-t-on la petite note barrée ?', fg('appoggiature', 'Petite note barrée et son exécution'), ['Très vite, collée à la suivante', 'Pendant un temps', 'On ne la joue pas'], 'C’est une appoggiature brève.'],
    ['Que demande le trait ondulé vertical ?', fg('arpege', 'Accord précédé d’un trait ondulé'), ['Arpéger du grave à l’aigu', 'Faire un trille', 'Jouer plus fort'], 'Les notes partent l’une après l’autre et restent tenues.'],
    ['Que veut dire una corda ?', '', ['Mettre la pédale de gauche', 'Jouer une seule note', 'Lâcher toutes les pédales'], 'On l’enlève à tre corde.']]) },
  { id: 'b', titre: 'Ornements à l’oreille', but: 'Trille, mordant ou gruppetto', gen: ecOrnement } ],
[ { id: 'a', titre: 'Démêler les voix', but: 'Hampes, silences et notes tenues', gen: qcm([
    ['Quelle est la première note de la voix du haut ?', fg('deux-voix', 'Deux voix sur une portée'), ['Sol', 'Mi', 'Do', 'La'], 'La voix du haut a les hampes vers le haut.'],
    ['Quelle est la première note de la voix du bas ?', fg('deux-voix', 'Deux voix sur une portée'), ['Mi', 'Sol', 'Ré', 'Do'], 'La voix du bas a les hampes vers le bas.'],
    ['Combien de temps faut-il tenir la première note du haut ?', fg('note-tenue', 'Une ronde au-dessus de quatre noires'), ['4 temps', '1 temps', '2 temps'], 'C’est une ronde, pendant que l’autre voix bouge.'],
    ['Combien de temps doit compter chaque voix ?', fg('voix-silence', 'Deux voix à trois temps'), ['Une mesure entière', 'La moitié de la mesure', 'Seulement ses notes'], 'Silences compris.'],
    ['Deux voix écrivent la même touche. On la joue…', '', ['Une seule fois', 'Deux fois', 'Avec les deux mains'], 'Et on la tient pour la plus longue des deux durées.'],
    ['Quelle voix fait-on ressortir, le plus souvent ?', '', ['Celle du haut', 'Celle du bas', 'Aucune'], 'La mélodie est en général au-dessus.'],
    ['Par quoi commencer ?', '', ['Chaque voix seule, avec ses vrais doigtés', 'Les deux voix, vite', 'La voix du bas avec l’autre main'], 'Sinon, il faudra réapprendre les doigtés.']]) },
  { id: 'b', titre: 'Deux notes d’une main', but: 'Jouer ensemble les deux voix', gen: () => Array.from({ length: 8 }, () => { const b = hasard(28, 32), h = b + hasard(1, 5); return { type: 'lecture', q: 'Joue les deux notes.', haut: `${ecrit(b)}+${ecrit(h)}-2`, clavier: [60, 77] }; }) },
  { id: 'c', titre: 'Déchiffrage à deux mains', but: 'Croches à droite, blanches à gauche', gen: dechiffrer({ cle: 'deux', de: 'do4', a: 'do5', basse: 2, rythmes: CROCHES, finir: '4 4 2', clavier: [45, 72] }) } ],
[ { id: 'a', titre: 'La bonne méthode', but: 'Choisir le bon réflexe', gen: qcm([
    ['Que fait-on avant la première note ?', '', ['On repère clés, armure, mesure et reprises', 'On joue vite pour se faire une idée', 'On apprend la dernière ligne'], 'Deux minutes de lecture évitent beaucoup d’erreurs.'],
    ['Tu fais toujours la même fausse note. Que faire ?', '', ['La nommer, fixer le doigté, la jouer juste trois fois', 'Reprendre du début', 'Continuer plus vite'], 'L’erreur répétée vient du doigté ou de la lecture.'],
    ['Où finit un passage de travail ?', '', ['Sur la première note du passage suivant', 'Sur la barre de mesure', 'À la fin de la ligne'], 'Cette note commune évite un trou au raccord.'],
    ['Quand accélérer ?', '', ['Après trois essais justes de suite', 'Dès le premier essai juste', 'Tous les jours, quoi qu’il arrive'], 'Et seulement de 5 % à la fois.'],
    ['Tout se dégrade quand tu accélères. Que faire ?', '', ['Revenir 20 % plus lent', 'Insister au même tempo', 'Mettre plus de pédale'], 'Le tempo est monté trop vite.'],
    ['Quand ajoute-t-on les nuances ?', '', ['Dès le déchiffrage', 'Quand tout est su par cœur', 'Jamais'], 'Elles font partie du geste.'],
    ['Pendant un déchiffrage, une note est fausse. Que faire ?', '', ['Continuer sans s’arrêter', 'Reprendre du début', 'Effacer la note'], 'On garde le fil ; on répare ensuite.'],
    ['Pourquoi s’enregistrer ?', '', ['Pour entendre ce qui manque', 'Pour jouer plus fort', 'Pour aller plus vite'], 'On écoute mal pendant qu’on joue.']]) },
  { id: 'b', titre: 'Grand déchiffrage', but: 'Clés, armures et mesures mélangées', gen: dechiffrer({ cle: 'deux', de: 'do4', a: 'do5', basse: 2, rythmes: CROCHES, finir: '4 4 2', clavier: [45, 72] }, { cle: 'sol', de: 'ré4', a: 'ré5', tonique: 1, armure: 2, rythmes: CROCHES, finir: '8 8 4 2', clavier: [60, 77] }, { cle: 'fa', de: 'la2', a: 'la3', tonique: 5, sensible: true, rythmes: CROCHES, finir: '4 4 2', clavier: [41, 60] }, { cle: 'sol', de: 'do4', a: 'do5', tonique: 3, armure: -1, mesure: '6/8', rythmes: ['4 8 4 8', '8 8 8 4.'], finir: '4 8 4.', clavier: [60, 77] }) } ],
];
EXERCICES.forEach((L, i) => L.forEach(x => { x.cle ??= LECONS[i].code + x.id; x.lecon = i + 1; }));
// Repose la question d'une carte, ou null si elle n'existe plus
export function refaire(carte) {
  try {
    const [k, a, b, s, arm, cl] = carte.split(':'); if (k === 'n') return qNote(a, +b); if (k === 't') return qTouche(a, +b, s, +arm, cl.split('-').map(Number)); if (k === 'k') return qNom(+a); if (k === 'i') return qIntervalle(+a); if (k === 'a') return qAccord(+a); if (k === 'd') return qDoigt(a, b, +s); if (k === 'r') return qRen(a, +b, +s);
    const x = EXERCICES.flat().find(x => x.cle === a); return x && +b < x.gen.nb ? x.gen.une(a, +b) : null;
  } catch { return null; }
}
// Bilan de niveau : des questions prises dans toutes ses leçons
export function composerBilan(de, a) {
  const Q = [], R = []; for (let n = de; n <= a; n++) { const X = EXERCICES[n - 1].flatMap(x => x.gen().map(q => ({ ...q, lecon: n }))); Q.push(...melanger(X.filter(q => q.type !== 'rythme')).slice(0, a - de < 5 ? 4 : 3)); R.push(...X.filter(q => q.type === 'rythme')); }
  return melanger([...Q, ...melanger(R).slice(0, 2)]);
}
