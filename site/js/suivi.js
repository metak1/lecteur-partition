// Temps de travail et résultats par morceau. Chaque appareil n'écrit que sa part : réunir deux sauvegardes ne compte rien deux fois.
import { jour } from './revision-jour.js';
const CLE = 'suivi', nombre = x => Number.isFinite(+x) ? +x : 0;
export function lire() { let S = null; try { S = JSON.parse(localStorage.getItem(CLE)); } catch { /* */ } if (!S?.id || typeof S.par !== 'object') S = { id: Math.random().toString(36).slice(2, 10), par: {} }; S.par[S.id] ??= { jours: {}, morceaux: {} }; return S; }
const ecrire = S => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch { /* */ } };
let der = 0, dernier = '', attente = new Map(), vide = 0;
// À appeler à chaque geste ou image de lecture : le temps écoulé compte s'il est court
export function activite(genre, piece, pause = 20) {
  const t = performance.now(), k = genre + '|' + (piece?.id ?? ''); if (k === dernier && t - der < pause * 1000) ajouter(genre, (t - der) / 1000, piece); der = t; dernier = k;
}
export function ajouter(genre, s, piece) { const k = genre + '|' + (piece?.id ?? ''), o = attente.get(k) ?? { genre, piece, s: 0 }; o.s += s; o.piece = piece; attente.set(k, o); if (performance.now() - vide > 5000) vider(); }
const fiche = (moi, p) => { const f = moi.morceaux[p.id] ??= { s: 0 }; f.titre = p.titre; f.j = jour(); return f; };
export function vider() {
  vide = performance.now(); if (!attente.size) return; const S = lire(), moi = S.par[S.id], j = moi.jours[jour()] ??= {};
  for (const { genre, piece, s } of attente.values()) { j[genre] = Math.round((nombre(j[genre]) + s) * 10) / 10; if (piece) { const f = fiche(moi, piece); f.s = Math.round((nombre(f.s) + s) * 10) / 10; } } attente = new Map(); ecrire(S);
}
export function resultat(piece, { notes, tempo }) { vider(); const S = lire(), f = fiche(S.par[S.id], piece); if (notes !== undefined) f.n = Math.max(nombre(f.n), notes); if (tempo) f.t = Math.max(nombre(f.t), tempo); ecrire(S); }
for (const e of ['pagehide', 'visibilitychange']) addEventListener(e, vider, true);
export const fusionner = (A, B) => { // B : suivi venu d'une sauvegarde
  for (const [id, p] of Object.entries(B?.par ?? {})) { const a = A.par[id] ??= { jours: {}, morceaux: {} }; for (const [j, g] of Object.entries(p?.jours ?? {})) if (/^\d+$/.test(j)) for (const k of Object.keys(g)) { const o = a.jours[j] ??= {}; o[k] = Math.max(nombre(o[k]), nombre(g[k])); }
    for (const [m, f] of Object.entries(p?.morceaux ?? {})) { const o = a.morceaux[m]; a.morceaux[m] = { titre: String(o?.titre ?? f.titre ?? ''), s: Math.max(nombre(o?.s), nombre(f.s)), j: Math.max(nombre(o?.j), nombre(f.j)), n: Math.max(nombre(o?.n), nombre(f.n)), t: Math.max(nombre(o?.t), nombre(f.t)) }; } } return A;
};
// Tous appareils réunis : { jours: { jour: { genre: secondes } }, morceaux: { id: … } }
export function bilan(technique = {}) {
  vider(); const R = { jours: {}, morceaux: {} }; for (const p of Object.values(lire().par)) {
    for (const [j, g] of Object.entries(p.jours)) for (const k in g) { const o = R.jours[j] ??= {}; o[k] = (o[k] ?? 0) + nombre(g[k]); }
    for (const [m, f] of Object.entries(p.morceaux)) { const o = R.morceaux[m] ??= { titre: f.titre, s: 0, j: 0, n: 0, t: 0 }; o.s += nombre(f.s); if (nombre(f.j) >= o.j) o.titre = f.titre; for (const k of ['j', 'n', 't']) o[k] = Math.max(o[k], nombre(f[k])); } }
  for (const [j, s] of Object.entries(technique)) { const o = R.jours[j] ??= {}; o.technique = Math.max(o.technique ?? 0, nombre(s)); } return R; // la Technique comptait déjà son temps avant
}
