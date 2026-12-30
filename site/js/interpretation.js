// Force de chaque note à la lecture (0 à 1) : nuances écrites, mélodie en avant, premier temps un peu appuyé
export const FORCE = { pppp: .2, ppp: .26, pp: .33, p: .42, mp: .52, mf: .62, f: .76, ff: .88, fff: .95, ffff: 1 };
export function interpreter(P) {
  const L = [...(P.nuances ?? [])].filter(d => FORCE[d.v]).sort((a, b) => a.t - b.t), I = [0, 0], cours = [.62, .62], haut = new Map(), temps = new Set(P.mesures.map(m => m.debut.toFixed(3)));
  for (const n of P.jouables) { const k = n.debut.toFixed(3); if (n.portee === 0 && !n.ornement) haut.set(k, Math.max(haut.get(k) ?? 0, n.midi)); }
  for (const n of [...P.jouables].sort((a, b) => a.debut - b.debut)) {
    const p = n.portee ? 1 : 0, k = n.debut.toFixed(3); while (I[p] < L.length && L[I[p]].t <= n.debut + 1e-3) { const d = L[I[p]++]; if (d.portee === undefined || d.portee === p) cours[p] = FORCE[d.v]; }
    n.force = Math.min(1, Math.max(.15, cours[p] + (n.ornement ? -.08 : p ? -.05 : haut.get(k) === n.midi ? .04 : -.04) + (temps.has(k) ? .02 : 0)));
  }
}
