// Révision espacée : une question ratée revient le jour même, puis après 1, 3, 7 et 14 jours si elle est juste.
import { EXERCICES, refaire, melanger } from './exercices.js';
const DELAIS = [1, 3, 7, 14], TAILLE = 10; export const jour = (d = new Date()) => Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5);
// C : { carte: { b: réussites de suite, du: jour } }
export function noter(C, carte, juste) {
  if (!carte) return; const c = C[carte], j = jour(); if (!juste) { C[carte] = { b: 0, du: j }; return; } if (!c || c.du > j) return;
  if (c.b >= DELAIS.length) delete C[carte]; else C[carte] = { b: c.b + 1, du: j + DELAIS[c.b] };
}
export const dues = C => Object.keys(C).filter(k => C[k].du <= jour()).sort((a, b) => C[a].b - C[b].b || C[a].du - C[b].du);
export const prochaine = C => { const L = Object.values(C).map(c => c.du - jour()).filter(d => d > 0); return L.length ? Math.min(...L) : 0; };
// Les cartes du jour d'abord, complétées par des questions des exercices déjà faits
export function composer(C, faits) {
  const Q = dues(C).map(refaire).filter(Boolean).slice(0, TAILLE), vus = new Set(Q.map(q => q.carte)), X = EXERCICES.flat().filter(x => faits(x.cle)), rab = melanger(X.flatMap(x => [1, 2, 3, 4, 5].flatMap(() => x.gen()))).filter(q => q.carte && q.type !== 'rythme' && !(q.carte in C));
  for (const q of rab) { if (Q.length >= TAILLE) break; if (!vus.has(q.carte)) { vus.add(q.carte); Q.push(q); } } return melanger(Q);
}
