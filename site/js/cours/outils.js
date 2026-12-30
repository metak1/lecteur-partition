// Briques communes aux textes des leçons.
import { dessiner, dessinerClavier } from '../gravure.js';
const fig = (h, legende) => `<figure>${h}${legende ? `<figcaption>${legende}</figcaption>` : ''}</figure>`;
export const F = (o, legende = '') => fig(dessiner(o), legende), C = (o, legende = '') => fig(dessinerClavier(o), legende);
// Figure gravée par LilyPond (outils/figures.py)
export const image = (nom, alt) => `<img class="gravee" src="figures/${nom}.svg" alt="${alt}">`, G = (nom, alt, legende = '') => fig(image(nom, alt), legende);
export const retenir = t => `<aside class="retenir"><strong>À retenir</strong>${t}</aside>`, conseil = t => `<aside class="conseil"><strong>Conseil</strong>${t}</aside>`;
export const table = (t, L) => `<table><thead><tr>${t.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${L.map(l => `<tr>${l.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
export const petit = haut => dessiner({ cle: 'rythme', haut, u: 8 });
// Exercice sur papier : une suite de notes à nommer, avec son corrigé
const nommer = (o, notes) => { const cote = o.bas === true ? 'bas' : 'haut', { bas, ...reste } = o; return { q: F({ ...reste, [cote]: notes.split(' ').map(n => n === '|' ? n : `${n}-0=.....`).join(' '), esp: 1.05 }), r: F({ ...reste, [cote]: notes.split(' ').map(n => n === '|' ? n : `${n}-0`).join(' '), noms: true, esp: 1.05 }) }; };
export const ex = (consigne, q, r) => ({ consigne, q, r }), nom = (consigne, o, notes) => { const e = nommer(o, notes); return ex(consigne, e.q, e.r); };
// Même portée, étiquettes à remplir puis remplies : « do4-4=1 » devient « do4-4=..... »
export const remplir = (consigne, o) => { const vide = s => s?.replace(/=\S+/g, '=.....'); return ex(consigne, F({ ...o, haut: vide(o.haut), bas: vide(o.bas) }), F(o)); };
export const questions = L => ex('Réponds en quelques mots.', `<ol class="ecrire">${L.map(([q]) => `<li>${q}</li>`).join('')}</ol>`, `<ol>${L.map(([, r]) => `<li>${r}</li>`).join('')}</ol>`);
