// Exercices d'oreille : intervalles, accords, mélodies à rejouer. Même format de question que les leçons.
import { dessiner, midi, nomDe, altArmure } from './gravure.js';
const hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), un = L => L[Math.floor(Math.random() * L.length)], BRUT = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'], ecrit = d => BRUT[d % 7] + Math.floor(d / 7);
const suite = (L, pas) => L.map((m, i) => ({ m: [m], t: i * pas, d: pas * .95 })), fois = (n, f) => () => { let prec; return Array.from({ length: n }, () => { let q, s; do { q = f(); s = JSON.stringify(q.ecoute); } while (s === prec); prec = s; return { sons: [], ...q }; }); };
// [demi-tons, nom, repère]
const INT = [[1, 'Seconde mineure', 'un demi-ton : très serré, tendu'], [2, 'Seconde majeure', 'un ton : le début de « Frère Jacques »'], [3, 'Tierce mineure', 'trois demi-tons : douce et sombre'], [4, 'Tierce majeure', 'quatre demi-tons : douce et claire'], [5, 'Quarte', 'cinq demi-tons : le saut de « en-fants » au début de « La Marseillaise »'], [6, 'Triton', 'six demi-tons : instable, il demande une suite'], [7, 'Quinte', 'sept demi-tons : ouverte, un peu creuse'], [8, 'Sixte mineure', 'huit demi-tons : large et mélancolique'], [9, 'Sixte majeure', 'neuf demi-tons : large et chantante'], [10, 'Septième mineure', 'dix demi-tons : elle veut redescendre'], [11, 'Septième majeure', 'onze demi-tons : très tendue, presque l’octave'], [12, 'Octave', 'douze demi-tons : la même note, plus haut']];
const intervalles = (D, sens = [1]) => { const C = INT.filter(i => D.includes(i[0])); return fois(10, () => { const [n, nom, r] = un(C), s = un(sens), a = 60 + hasard(-3, 6) + (s < 0 ? n : 0), b = a + s * n; return { type: 'choix', q: 'Quel intervalle entends-tu ?', ecoute: [...suite([a, b], .75), { m: [a, b], t: 1.7, d: 1.4 }], rep: nom, choix: C.map(i => i[1]), pourquoi: `${nom}, ${r}.` }; }); };
const ACC = { Majeur: [[0, 4, 7], 'clair et stable'], Mineur: [[0, 3, 7], 'plus sombre, stable'], 'Diminué': [[0, 3, 6], 'serré et tendu'], 'Augmenté': [[0, 4, 8], 'étrange, comme suspendu'], 'Septième': [[0, 4, 7, 10], 'majeur, avec une note qui demande une suite'], 'Majeur 7': [[0, 4, 7, 11], 'majeur, doux et rêveur'], 'Mineur 7': [[0, 3, 7, 10], 'mineur, adouci'] };
const accords = K => fois(10, () => { const k = un(K), [I, r] = ACC[k], b = 57 + hasard(-4, 6), N = I.map(i => b + i); return { type: 'choix', q: 'Quel accord entends-tu ?', ecoute: [{ m: N, t: 0, d: 1.3 }, ...suite(N, .4).map(x => ({ ...x, t: x.t + 1.5 })), { m: N, t: 1.6 + .4 * N.length, d: 1.5 }], rep: k, choix: K, pourquoi: `${k} : ${r}.` }; });
// Mélodies par notes de la gamme ; d : numéros de notes, arm : armure
const melodie = (n, sauts, [bas, haut], armures = [0]) => fois(6, () => { const arm = un(armures), L = [un([28, 30, 32])]; while (L.length < n) { const d = L.at(-1) + un(sauts); if (d >= bas && d <= haut && !(L.length > 1 && d === L.at(-2) && Math.random() < .6)) L.push(d); } const M = L.map(d => midi(d, altArmure(arm, d))), T = L.map(d => ecrit(d) + '-4').join(' ');
  return { type: 'echo', q: 'Rejoue cette mélodie.', ecoute: suite(M, .6), notes: M, clavier: [Math.min(60, ...M) < 60 ? 53 : 60, Math.max(...M) > 72 ? 77 : 72], rep: M, corrige: dessiner({ haut: T + ' |', armure: arm, noms: true, u: 12, titre: `La mélodie : ${L.map(d => nomDe(d, altArmure(arm, d))).join(', ')}` }) }; });
const PAS = [1, 1, -1, -1, 2, -2];
export const OREILLE = [
  { id: 'int1', fam: 'intervalles', titre: 'Premiers intervalles', but: 'Tierce, quinte ou octave', gen: intervalles([4, 7, 12]) },
  { id: 'int2', fam: 'intervalles', titre: 'Petits intervalles', but: 'De la seconde mineure à la quarte', gen: intervalles([1, 2, 3, 4, 5]) },
  { id: 'int3', fam: 'intervalles', titre: 'Grands intervalles', but: 'De la quinte à l’octave', gen: intervalles([7, 8, 9, 10, 11, 12]) },
  { id: 'int4', fam: 'intervalles', titre: 'Tous les intervalles', but: 'Les douze, en montant et en descendant', gen: intervalles(INT.map(i => i[0]), [1, -1]) },
  { id: 'acc1', fam: 'accords', titre: 'Majeur ou mineur', but: 'La différence la plus utile', gen: accords(['Majeur', 'Mineur']) },
  { id: 'acc2', fam: 'accords', titre: 'Quatre couleurs', but: 'Majeur, mineur, diminué, augmenté', gen: accords(['Majeur', 'Mineur', 'Diminué', 'Augmenté']) },
  { id: 'acc3', fam: 'accords', titre: 'Accords de septième', but: 'Septième, majeur 7, mineur 7', gen: accords(['Majeur', 'Mineur', 'Septième', 'Majeur 7', 'Mineur 7']) },
  { id: 'mel1', fam: 'melodies', titre: 'Trois notes', but: 'Des notes voisines, autour de Do', gen: melodie(3, [1, -1], [28, 32]) },
  { id: 'mel2', fam: 'melodies', titre: 'Cinq notes', but: 'Avec de petits sauts', gen: melodie(5, PAS, [28, 35]) },
  { id: 'mel3', fam: 'melodies', titre: 'Sept notes', but: 'Avec de grands sauts et des touches noires', gen: melodie(7, [...PAS, 3, -3, 4, -4], [27, 37], [0, 1, -1, 2, -2]) },
].map(x => ({ ...x, cle: 'o:' + x.id, oreille: true }));
