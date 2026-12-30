// Ordre de jeu : reprises, 1re et 2e fois, D.C., D.S., Fine, Coda. -> [{a, z}] en indices de mesures (z compris)
export function parcours(M) {
  const n = M.length, ordre = [], nav = i => M[i].nav ?? {}; let i = 0, debut = 0, fois = 1, retour = null, garde = 0; const faits = new Set();
  const cherche = k => M.findIndex((_, j) => nav(j)[k]);
  // nombre de passages d'une section : 2, ou le plus grand numéro de ses fins
  const passages = d => { let m = 1, vu = false; for (let j = d; j < n; j++) { if (j > d && M[j].repDeb) break; if (vu && !M[j].volta) break; if (M[j].volta) m = Math.max(m, ...M[j].volta); if (M[j].repFin) { vu = true; m = Math.max(m, 2, M[j].repFin === true ? 2 : M[j].repFin); } } return m; };
  while (i < n && garde++ < 20 * n + 100) {
    const m = M[i];
    if (m.repDeb && i !== debut) { debut = i; fois = 1; }
    const max = passages(debut);
    if (m.volta && !m.volta.includes(retour ? max : fois)) { i++; continue; } // après un D.C., on prend la dernière fin
    ordre.push(i); const v = nav(i);
    if (retour) { if (retour.fine && v.fine) break; if (retour.coda && v.versCoda && !retour.saute) { const c = cherche('coda'); if (c > i) { retour.saute = true; debut = i = c; fois = 1; continue; } } }
    else if (m.repFin && fois < max) { fois++; i = debut; continue; }
    if (m.repFin || m.volta && !M[i + 1]?.volta) { debut = i + 1; fois = 1; }
    if (v.saut && !faits.has(i)) { faits.add(i); const d = v.saut === 'segno' ? Math.max(0, cherche('segno')) : 0; retour = { fine: v.jusqua !== 'coda', coda: v.jusqua === 'coda' }; i = debut = d; fois = 1; continue; }
    i++;
  }
  const S = []; for (const k of ordre) { const s = S.at(-1); if (s && s.z === k - 1) s.z = k; else S.push({ a: k, z: k }); } return S;
}
// Segments en temps de partition, ou null si la partition se joue tout droit
export function segments(M) { const S = parcours(M); return S.length === 1 && S[0].a === 0 && S[0].z === M.length - 1 ? null : S.map(s => ({ a: M[s.a].debut, z: M[s.z].debut + M[s.z].duree, m: s })); }
export const enTexte = (M, S) => S.map(s => s.m.a === s.m.z ? `${M[s.m.a].n}` : `${M[s.m.a].n}–${M[s.m.z].n}`).join(', ');
