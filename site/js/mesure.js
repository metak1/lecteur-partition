// Jeu en mesure : compare ce qui a été joué à la partition (notes, rythme, nuances), et repère les passages à travailler. Sans écran, testé par node tests/mesure.mjs
export const RANG = ['pppp', 'ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff', 'ffff']; const EPS = 1e-4, moy = L => L.reduce((a, b) => a + b, 0) / L.length, mediane = L => { const M = [...L].sort((a, b) => a - b); return M.length ? (M[M.length >> 1] + M[M.length - 1 >> 1]) / 2 : 0; };
export const TOLERANCE = .09, FENETRE = .35; // secondes : note en mesure, note reconnue
// Battements du métronome, d'après le chiffrage de chaque mesure ; une levée se cale sur la fin de la mesure
export const pasDe = m => { const [n, d] = m.chiffrage.split('/').map(Number), compose = d >= 8 && n > 3 && n % 3 === 0; return { pas: compose ? 12 / d : 4 / d, nb: compose ? n / 3 : n }; };
export function battements(mesures) { const T = []; for (const m of mesures) { const { pas, nb } = pasDe(m), plein = pas * nb, levee = Math.max(0, plein - m.duree); for (let k = 0; k < Math.max(nb, m.duree / pas); k++) { const t = k * pas - levee; if (t > -EPS && t < m.duree - EPS) T.push({ t: m.debut + Math.max(0, t), fort: k === 0 }); } } return T; }
// Position dans le déroulé réel : S = segments joués à la suite [{ a, z }]
export const debuts = S => { let l = 0; return S.map(s => { const x = l; l += s.z - s.a; return x; }); };
// H : notes jouées [{ m, l, force? }], l en noires depuis le début du déroulé ; l0 à l1 : partie jouée
export function juger(P, { H, S, l0, l1, mains = [true, true], vitesse }) {
  const D = debuts(S), A = [], O = []; S.forEach((s, i) => { for (const n of P.jouables) { if (n.debut < s.a - EPS || n.debut >= s.z - EPS || !mains[n.portee ? 1 : 0]) continue; const l = D[i] + n.debut - s.a; (n.ornement ? O : A).push({ l, m: n.midi, n, i }); } });
  const vus = new Map(), att = []; for (const a of A.sort((a, b) => a.l - b.l)) { if (a.l < l0 - EPS || a.l >= l1 - EPS) continue; const k = a.l.toFixed(3) + '|' + a.m; if (vus.has(k)) { vus.get(k).N.push(a.n); continue; } const o = { ...a, N: [a.n], v: vitesse(a.n.debut) }; vus.set(k, o); att.push(o); }
  // D'abord les couples les plus proches dans le temps
  const C = []; att.forEach((a, i) => H.forEach((h, j) => { if (h.m !== a.m) return; const d = (h.l - a.l) / a.v; if (Math.abs(d) <= FENETRE) C.push({ i, j, d }); })); C.sort((x, y) => Math.abs(x.d) - Math.abs(y.d)); const pris = new Set(); for (const c of C) if (!att[c.i].joue && !pris.has(c.j)) { pris.add(c.j); att[c.i].joue = { d: c.d, force: H[c.j].force }; }
  const trop = H.filter((h, j) => !pris.has(j) && h.l > l0 - .2 && h.l < l1 && !O.some(o => o.m === h.m && Math.abs(o.l - h.l) < 1.5)).length;
  const J = att.filter(a => a.joue), recul = mediane(J.map(a => a.joue.d)); for (const a of J) a.decale = Math.abs(a.joue.d - recul) > TOLERANCE; // un retard constant vient surtout du matériel
  const mesures = new Map(); for (const a of att) { const i = P.mesures.findLastIndex(m => m.debut <= a.n.debut + EPS), x = mesures.get(i) ?? mesures.set(i, { t: 0, b: 0, d: 0 }).get(i); x.t++; if (!a.joue) x.b++; else if (a.decale) x.d++; }
  const total = att.length, bons = J.length; return { total, bons, trop, notes: total ? Math.round(bons / (total + trop) * 100) : 0, rythme: bons ? Math.round(J.filter(a => !a.decale).length / bons * 100) : 0, recul: Math.round(recul * 1000), mesures, manquees: att.filter(a => !a.joue).flatMap(a => a.N), decalees: J.filter(a => a.decale).flatMap(a => a.N), nuances: nuances(P, J) };
}
// Nuances : la force moyenne doit monter avec l'indication imprimée. On compare les passages entre eux, car chaque piano a sa propre échelle.
function nuances(P, J) {
  const N = P.nuances; if (!N) return { etat: 'inconnues' }; const F = J.filter(a => a.joue.force !== undefined); if (!F.length) return { etat: 'sans-force' }; const G = new Map();
  for (const a of F) { let v = null; for (const d of N) { if (d.t > a.n.debut + EPS) break; if (d.portee === undefined || d.portee === (a.n.portee ? 1 : 0)) v = d.v; } if (v) (G.get(v) ?? G.set(v, []).get(v)).push(a.joue.force * 127); }
  const L = [...G].filter(([, f]) => f.length >= 4).map(([v, f]) => ({ v, f: Math.round(moy(f)) })).sort((a, b) => RANG.indexOf(a.v) - RANG.indexOf(b.v)); if (L.length < 2) return { etat: 'une-seule', L };
  const E = L.slice(1).map((x, i) => ({ de: L[i], a: x, d: x.f - L[i].f })), pire = E.reduce((a, b) => b.d < a.d ? b : a); return { etat: pire.d < 0 ? 'inverse' : pire.d < 6 ? 'plat' : 'net', L, pire };
}
// ---------- Passages difficiles ----------
// T.m[mesure] = { n : passages, e : part d'erreurs, les plus récents comptant le plus }
export function noterMesure(T, i, part) { const x = T.m[i]; T.m[i] = x ? { n: x.n + 1, e: Math.round((.5 * x.e + .5 * part) * 1000) / 1000 } : { n: 1, e: Math.round(part * 1000) / 1000 }; }
export function difficiles(T, nb, seuil = .15) { // jusqu'à quatre mesures par passage, les plus ratées d'abord
  const D = Object.entries(T.m).map(([i, x]) => ({ i: +i, e: x.e })).filter(x => x.e >= seuil && x.i < nb).sort((a, b) => a.i - b.i), L = [];
  for (const x of D) { const d = L.at(-1); if (d && x.i - d.z <= 2 && x.i - d.a < 4) { d.z = x.i; d.E.push(x.e); } else L.push({ a: x.i, z: x.i, E: [x.e] }); }
  return L.map(({ a, z, E }) => ({ a, z, e: Math.max(...E) + .05 * E.length })).sort((a, b) => b.e - a.e);
}
// Étapes d'un passage : chaque main, les deux, puis en mesure de plus en plus vite
export function etapes(P, a, z) {
  const M = P.mesures, t0 = M[a].debut, t1 = M[z].debut + M[z].duree, a2 = [0, 1].map(p => P.jouables.some(n => !n.ornement && (n.portee ? 1 : 0) === p && n.debut >= t0 - EPS && n.debut < t1 - EPS)), deux = a2[0] && a2[1], base = { haut: a2[0], bas: a2[1] };
  return [...(deux ? [{ haut: true, bas: false, t: 'main droite, sans tempo' }, { haut: false, bas: true, t: 'main gauche, sans tempo' }] : []), { ...base, t: deux ? 'deux mains, sans tempo' : 'sans tempo' }, ...[60, 80, 100].map(v => ({ ...base, tempo: v, t: `en mesure, tempo ${v} %` }))];
}
