// Doigtés conseillés : pour chaque main, la suite de doigts la moins coûteuse (écarts, passages du pouce, touches noires, notes tenues).
// Étendues entre deux doigts en demi-tons, main droite, d'après Parncutt et al. (1997) : [min possible, min à l'aise, min détendu, max détendu, max à l'aise, max possible]
const ETENDUE = { 12: [-5, -3, 1, 5, 8, 10], 13: [-4, -2, 3, 7, 10, 12], 14: [-3, -1, 5, 9, 12, 14], 15: [-1, 1, 7, 10, 13, 15], 23: [1, 1, 1, 2, 3, 5], 24: [1, 1, 3, 4, 5, 7], 25: [2, 2, 5, 6, 8, 10], 34: [1, 1, 1, 2, 2, 4], 35: [1, 1, 3, 4, 5, 7], 45: [1, 1, 1, 2, 3, 5] };
import { doigtGamme, doigtArpege, GAMMES } from './technique/theorie.js';
export const POIDS = { idee: 8, rel: 1.14, comf: 0.07, prac: 3.24, plafond: 30, meme: 11.36, memeD: 0.75, nat: 0.7, natP: 0.43, pouceN: 0.95, petitN: 0.24, quatre: 1.21, cinq: 0.11, passe: 2.26, passeN: 13.15, passe4: 0.42, passe2: 0.17, tri: 0.4, triMeme: 0.85, retour: 1.36, change: 0.48, tenue: 25, pos: 0.44, vnat: 1.08, vnatP: 0.66, vert: 1.07, silence: .35 };
const NOIRE = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0], PLACE = [0, 0, 2, 4, 5, 7], LETTRE = { Do: 0, 'Ré': 1, Mi: 2, Fa: 3, Sol: 4, La: 5, Si: 6 };
const noire = m => NOIRE[((m % 12) + 12) % 12], pas = n => n.octave * 7 + LETTRE[n.nom.replace(/[♯♭♮x𝄪𝄫]+$/u, '')];
const ecart = (W, a, b, d) => { // d : demi-tons du doigt a vers le doigt b, a < b
  const e = ETENDUE[a * 10 + b], sous = d < e[2] ? [e[2] - d, e[1] - d, e[0] - d] : [d - e[3], d - e[4], d - e[5]]; return d >= e[2] && d <= e[3] ? 0 : Math.min(W.plafond, W.rel * sous[0] + W.comf * Math.max(0, sous[1]) + W.prac * Math.max(0, sous[2]));
};
// D'une note à la suivante ; s : écart en noms de notes
function lien(W, x, fx, y, fy) {
  const d = y.h - x.h, s = y.s - x.s; if (fx === fy) return d ? Math.min(W.plafond, W.meme + W.memeD * Math.abs(d)) : 0; if (!d) return W.change;
  let c = fx < fy ? ecart(W, fx, fy, d) : ecart(W, fy, fx, -d); const croise = (d > 0) !== (fy > fx);
  if (croise) { const autre = fx === 1 ? fy : fx, pouce = fx === 1 ? x : y; c += fx !== 1 && fy !== 1 ? W.plafond : W.passe + (noire(pouce.m) ? W.passeN : 0) + (autre === 4 ? W.passe4 : autre === 2 ? W.passe2 : autre === 5 ? W.passe * 3 : 0); }
  else c += (fx === 1 || fy === 1 ? W.natP : W.nat) * Math.min(5, Math.abs(Math.abs(s) - Math.abs(fy - fx)));
  return c;
}
const seul = (W, n, f) => (f === 1 && noire(n.m) ? W.pouceN : 0) + (f === 5 && noire(n.m) ? W.petitN : 0) + (f === 4 ? W.quatre : f === 5 ? W.cinq : 0);
const CHOIX = [[], ...[1, 2, 3, 4, 5].map(k => { const L = []; const f = (p, a) => { if (p.length === k) return L.push(p); for (let i = a; i <= 5; i++) f([...p, i], i + 1); }; f([], 1); return L; })];
const position = (N, F) => N.reduce((a, n, i) => a + n.h - PLACE[F[i]], 0) / N.length;

// Une main : notes { t, d, m, s, impose?, sur? (choisi par l'utilisateur) } -> tableau de doigts (0 : pas de proposition)
export function doigter(notes, main, W = POIDS) {
  const sens = main === 'g' ? -1 : 1, N = notes.map((n, i) => ({ ...n, i, h: sens * n.m, s: sens * n.s })).sort((a, b) => a.t - b.t || a.h - b.h), R = new Array(notes.length).fill(0), T = [];
  for (let i = 0; i < N.length;) { let j = i; while (j < N.length && N[j].t - N[i].t < .02) j++; T.push(N.slice(i, j)); i = j; }
  // Chaque instant : notes attaquées, plus celles encore tenues si la main peut tout couvrir
  const instants = []; let sonne = [];
  for (const neuves of T) {
    const t = neuves[0].t; if (neuves.length > 5 || neuves.at(-1).h - neuves[0].h > 16) { sonne = []; instants.push(null); continue; }
    let tenues = sonne.filter(n => n.t + n.d > t + .05 && !neuves.some(o => o.m === n.m)); const etendue = L => Math.max(...L.map(n => n.h)) - Math.min(...L.map(n => n.h));
    while (tenues.length && (tenues.length + neuves.length > 5 || etendue([...tenues, ...neuves]) > 14)) { const c = (neuves[0].h + neuves.at(-1).h) / 2; tenues.sort((a, b) => Math.abs(b.h - c) - Math.abs(a.h - c)); tenues.shift(); } // tenues par la pédale
    // Doigts imposés : ils passent avant les notes tenues, et ceux de l'utilisateur avant ceux du PDF
    let L = [...tenues, ...neuves].sort((a, b) => a.h - b.h); const tient = L => CHOIX[L.length].some(f => L.every((n, i) => !n.impose || !neuves.includes(n) || n.impose === f[i]));
    if (!tient(L)) { if (!tient(neuves)) for (const n of neuves) if (!n.sur) n.impose = undefined; if (!tient(L)) L = neuves; }
    instants.push({ L, neuves: new Set(neuves), t, avant: 0 }); sonne = L;
  }
  const suites = []; let c = []; for (const x of instants) if (x) c.push(x); else if (c.length) { suites.push(c); c = []; } if (c.length) suites.push(c);
  for (const S of suites) { idees(S, main); resoudre(S, W, R); } return R;
}
// Gammes, passages chromatiques et arpèges : le doigté des manuels sert d'indication, pas d'obligation
const mod = (a, n) => ((a % n) + n) % n;
function idees(S, main) {
  let i = 0; const sol = k => S[k]?.L.length === 1 ? S[k].L[0] : null;
  while (i < S.length - 1) {
    const a = sol(i), b = sol(i + 1); if (!a || !b || a.m === b.m) { i++; continue; } const sens = Math.sign(b.m - a.m), genre = Math.abs(b.m - a.m) === 1 && sol(i + 2)?.m - b.m === sens && sol(i + 3)?.m - b.m === 2 * sens ? 'chrom' : Math.abs(b.s - a.s) === 1 ? 'gamme' : 'arpege'; let j = i + 1;
    for (let c; (c = sol(j + 1)); j++) { const o = sol(j), d = (c.m - o.m) * sens, s = Math.abs(c.s - o.s); if (d <= 0 || S[j + 1].t - S[j].t > 1.01 || (genre === 'chrom' ? d !== 1 : genre === 'gamme' ? s !== 1 || d > 3 : s < 2 || s > 3 || d > 5)) break; }
    const L = S.slice(i, j + 1).map(x => x.L[0]), min = genre === 'arpege' ? 4 : genre === 'gamme' ? 6 : 5; if (L.length >= min) { const f = genre === 'chrom' ? L.map(n => noire(n.m) ? 3 : (main === 'd' ? [0, 5] : [4, 11]).includes(mod(n.m, 12)) ? 2 : 1) : genre === 'gamme' ? deGamme(L, main) : dArpege(L, main); const dehors = n => n && (n.m < Math.min(a.m, L.at(-1).m) || n.m > Math.max(a.m, L.at(-1).m));
      f?.forEach((x, k) => { if (!(k === 0 && dehors(sol(i - 1)) || k === L.length - 1 && dehors(sol(j + 1)))) L[k].idee = x; }); } // le bout d'une gamme qui continue ailleurs reste libre
    i = j;
  }
}
function deGamme(L, main) {
  const bas = Math.min(...L.map(n => n.m)), haut = Math.max(...L.map(n => n.m)); let mieux = null;
  for (const [forme, malus] of [['maj', 0], ['harm', .3], ['nat', .4]]) for (let pc = 0; pc < 12; pc++) {
    const G = GAMMES[forme]; if (!L.every(n => G.includes(mod(n.m - pc, 12)))) continue; const c = malus + (mod(L[0].m, 12) === pc ? 0 : 2) + (mod(L.at(-1).m, 12) === pc ? 0 : 1); if (!mieux || c < mieux.c) mieux = { c, forme, pc, G };
  }
  if (!mieux) return null; const { forme, pc, G } = mieux, k = m => 7 * Math.floor((m - pc) / 12) + G.indexOf(mod(m - pc, 12)); return L.map(n => doigtGamme(pc, forme, main, k(n.m), k(bas), k(haut)));
}
function dArpege(L, main) {
  const bas = Math.min(...L.map(n => n.m)), haut = Math.max(...L.map(n => n.m));
  for (const mineur of [false, true]) for (let pc = 0; pc < 12; pc++) { const A = [0, mineur ? 3 : 4, 7]; if (!L.every(n => A.includes(mod(n.m - pc, 12))) || mod(bas, 12) !== pc && mod(haut, 12) !== pc) continue; const k = m => 3 * Math.floor((m - pc) / 12) + A.indexOf(mod(m - pc, 12)); return L.map(n => doigtArpege(pc, mineur, main, k(n.m), mod(bas, 12) === pc ? k(bas) : NaN, mod(haut, 12) === pc ? k(haut) : NaN)); } return null;
}
function resoudre(S, W, R) {
  let fin = 0; S.forEach((x, k) => { const a = S[k - 1]; x.g = a && x.t - fin > .4 ? W.silence : 1; for (const n of x.L) fin = Math.max(fin, n.t + n.d);
    let F = CHOIX[x.L.length].filter(f => x.L.every((n, i) => !n.impose || !x.neuves.has(n) || n.impose === f[i])); if (!F.length) F = CHOIX[x.L.length]; x.F = F;
    x.c = F.map(f => { let c = 0; x.L.forEach((n, i) => { if (x.neuves.has(n)) c += seul(W, n, f[i]) - (n.idee === f[i] ? W.idee : 0); for (let j = i + 1; j < f.length; j++) { const o = x.L[j]; c += W.vert * ecart(W, f[i], f[j], o.h - n.h) + (j === i + 1 ? (f[i] === 1 ? W.vnatP : W.vnat) * Math.abs(o.s - n.s - (f[j] - f[i])) : 0); } }); return c; }); });
  const passage = (a, b, f, g) => { let c = 0, n = 0; const X = a.L, Y = b.L; for (let j = 0; j < Y.length; j++) { const i = X.indexOf(Y[j]); if (i >= 0 && f[i] !== g[j]) c += W.tenue; }
    if (X.length > 1 && Y.length > 1) { c += W.pos * Math.min(10, Math.abs(position(X, f) - position(Y, g))); for (let i = 0; i < X.length; i++) for (let j = 0; j < Y.length; j++) if (X[i].m === Y[j].m && X[i] !== Y[j] && f[i] !== g[j]) c += W.change; return c; }
    let q = 0; for (let i = 0; i < X.length; i++) for (let j = 0; j < Y.length; j++) if (b.neuves.has(Y[j])) { q += lien(W, X[i], f[i], Y[j], g[j]); n++; } return c + (n ? q / n : 0) * b.g; };
  const loin = (a, b, f, g) => { if (a.L.length > 1 || b.L.length > 1) return 0; const x = a.L[0], y = b.L[0], d = y.h - x.h, u = f[0], v = g[0]; if (u === v) return d ? W.triMeme * Math.min(3, Math.abs(d) / 2) : 0; if (!d) return W.retour; return (u < v) === (d > 0) ? W.tri * (u < v ? ecart(W, u, v, d) : ecart(W, v, u, -d)) : 0; };
  // Meilleur chemin ; un état : les doigts de deux instants de suite
  const mat = (a, b, fn) => a.F.map(f => b.F.map(g => fn(a, b, f, g))), P = []; let C = [S[0].c.slice()]; // C[i][j] : doigts i à l'instant k - 1, j à l'instant k
  for (let k = 1; k < S.length; k++) {
    const A = S[k - 1], B = S[k], M = mat(A, B, passage), U = k > 1 ? mat(S[k - 2], B, loin) : null, g = Math.min(A.g, B.g), D = A.F.map(() => new Float64Array(B.F.length)), Q = A.F.map(() => new Uint8Array(B.F.length));
    for (let i = 0; i < A.F.length; i++) for (let j = 0; j < B.F.length; j++) { let m = Infinity, q = 0; for (let h = 0; h < C.length; h++) { const c = C[h][i] + (U ? g * U[h][j] : 0); if (c < m - 1e-9) { m = c; q = h; } } D[i][j] = m + M[i][j] + B.c[j]; Q[i][j] = q; }
    C = D; P.push(Q);
  }
  let m = Infinity, i = 0, j = 0; C.forEach((L, a) => L.forEach((c, b) => { if (c < m - 1e-9) { m = c; i = a; j = b; } }));
  for (let k = S.length - 1; k >= 0; k--) { const x = S[k]; x.L.forEach((n, q) => { if (x.neuves.has(n)) R[n.i] = x.F[j][q]; }); if (!k) break; const h = P[k - 1][i][j]; j = i; i = h; }
}
// Toute une partition : pose « doigt » sur les notes
export function doigterPartition(jouables, W) {
  for (const st of [0, 1]) { const L = jouables.filter(n => n.portee === st), F = doigter(L.map(n => ({ t: n.debut, d: n.duree, m: n.midi, s: pas(n), impose: n.corrige ?? n.imprime, sur: !!n.corrige })), st ? 'g' : 'd', W); L.forEach((n, i) => { n.doigt = n.corrige ?? F[i]; });
    for (const n of L) n.ecarte = !!n.imprime && !n.corrige && n.doigt !== n.imprime && L.some(o => o.corrige && Math.abs(o.debut - n.debut) < .02); } // chiffre du PDF devenu injouable à côté d'une correction
}
// Corrections de l'utilisateur
const accord = (jouables, n) => jouables.filter(o => o.portee === n.portee && Math.abs(o.debut - n.debut) < .02).sort((a, b) => n.portee ? b.midi - a.midi : a.midi - b.midi); // du pouce vers le petit doigt
export function doigtsPossibles(jouables, n) { const A = accord(jouables, n), i = A.indexOf(n); if (i < 0) return []; const libre = A.length > 5 || Math.abs(A.at(-1).midi - A[0].midi) > 16; return [1, 2, 3, 4, 5].filter(f => libre || f > i && f <= 6 - A.length + i); }
export function corriger(jouables, n, f) { // f : 1 à 5, ou rien pour revenir au conseil ; une correction voisine devenue impossible est retirée
  if (!f) { delete n.corrige; return; } n.corrige = f; const A = accord(jouables, n), i = A.indexOf(n); A.forEach((o, j) => { if (o !== n && o.corrige && (o.corrige - f) * Math.sign(j - i) < Math.abs(j - i)) delete o.corrige; });
}

// Place des chiffres au-delà des noms : au-dessus pour la portée du haut, au-dessous pour les autres. Pose « dy » et renvoie les marges utiles.
export const PAS_DOIGT = 1.25;
export function placerDoigts(notes, S, libre, prend, pas = 2) {
  const u = S.interligne, G = new Map(); let mh = S.margeHaut, mb = S.margeBas; for (const n of notes) if (n.ny !== undefined && !n.liee) { const k = [n.portee, n.nx, n.debut, n.ornement ? 1 : 0].join(); (G.get(k) ?? G.set(k, []).get(k)).push(n); }
  for (const g of [...G.values()].sort((a, b) => a[0].nx - b[0].nx)) {
    const Y = [...new Set(g.map(n => n.ny))].sort((a, b) => a - b), ht = Y.length * PAS_DOIGT * u, x0 = g[0].nx - .45 * u, x1 = g[0].nx + .45 * u, haut = g[0].portee === 0; let y = haut ? Y[0] - .72 * u - ht : Y.at(-1) + .72 * u;
    for (let i = 0; i < 400 && !libre(x0, x1, y, y + ht); i++) y += haut ? -pas : pas; prend(x0, x1, y, y + ht); mh = Math.max(mh, -y + .2 * u); mb = Math.max(mb, y + ht - S.hauteur + .2 * u);
    for (const n of g) n.dy = +(y + (Y.indexOf(n.ny) + .5) * PAS_DOIGT * u).toFixed(1);
  }
  return [Math.ceil(mh), Math.ceil(mb)];
}
// Partition importée avant les doigtés : on évite les noms, sans connaître l'encre de la page
export function placerSansEncre(p) {
  p.systemes.forEach((s, is) => {
    if (s.margesDoigts) return; const L = p.notes.filter(n => n.systeme === is), u = s.interligne, B = []; for (const n of L) if (n.ny !== undefined) { const l = (.2 + n.nom.length * .85) * u / 2; B.push([n.nx - l, n.nx + l, n.ny - .72 * u, n.ny + .72 * u]); }
    s.margesDoigts = placerDoigts(L, s, (a, b, c, d) => !B.some(r => r[0] < b && r[1] > a && r[2] < d - .5 && r[3] > c + .5), (a, b, c, d) => B.push([a, b, c, d]));
  });
}
