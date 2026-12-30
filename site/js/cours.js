// Les 20 leçons, en trois niveaux. Le même texte sert à l'écran et aux PDF (outils/cours.py).
import n1 from './cours/niveau1.js'; import n2 from './cours/niveau2.js'; import n3 from './cours/niveau3.js';
export const LECONS = [...n1, ...n2, ...n3];
export const NIVEAUX = [
  { titre: 'Débuter', but: 'Lire les deux clés, compter et jouer à deux mains.', de: 1, a: 8 },
  { titre: 'Lire couramment', but: 'Tonalités, accords, rythmes serrés et nuances.', de: 9, a: 15 },
  { titre: 'Jouer de vraies partitions', but: 'Changements, reprises, pédale, plusieurs voix et méthode de travail.', de: 16, a: 20 }];
export const niveauDe = n => NIVEAUX.findIndex(v => n <= v.a) + 1;
// Espaces insécables avant la ponctuation double, hors des balises
const insecable = h => h.replace(/>[^<]+/g, s => s.replace(/ ([;:!?»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0'));
for (const l of LECONS) { l.cours = insecable(l.cours); l.pieces = l.pieces.map(([id, titre, conseil]) => ({ id, titre, conseil: insecable('>' + conseil).slice(1) })); for (const e of l.papier) { e.consigne = insecable('>' + e.consigne).slice(1); e.r = insecable(e.r); } }
