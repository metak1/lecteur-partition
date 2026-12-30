// Placement des événements d'une mesure dans le temps : recherche en faisceau sur les voix.
export const N = 10080; // tics par noire (divisible par 2^5, 3², 5, 7)

const MODES = { 2: [[3, 2]], 3: [[2, 3]], 4: [[3, 4]], 5: [[4, 5], [6, 5]], 6: [[4, 6]], 7: [[4, 7], [6, 7], [8, 7]], 8: [[6, 8]], 9: [[8, 9], [6, 9]], 10: [[8, 10]], 11: [[8, 11]], 12: [[8, 12]], 13: [[8, 13], [12, 13]], 14: [[12, 14], [8, 14]], 15: [[8, 15], [12, 15]] };
export const modes = n => MODES[n] ?? [[2 ** Math.floor(Math.log2(n)), n]];

/* ev : [{x, st, dir, d (tics écrits), lig (id de ligature), tup: {id, choix:[[num,den,coût]]}}], triés par x
   M : durée attendue. libre : accepte une autre durée totale (coût donné). */
export function resoudre(ev, M, coutLibre, K = 90) {
  const seuil = .5;
  let F = [{ t: 0, xc: ev[0]?.x ?? 0, stc: [], V: [], lig: {}, rat: {}, c: 0, h: null }];
  for (let i = 0; i < ev.length; i++) {
    const e = ev[i], G = new Map();
    const ajoute = s => {
      const cle = s.t + '|' + s.V.map(v => `${v.f},${v.st},${v.dir},${v.m ? 1 : 0}`).sort().join(';') + '|' + Object.entries(s.lig).map(([k, i]) => `${k}:${s.V[i].f},${s.V[i].st},${s.V[i].dir}`).join() + JSON.stringify(s.rat);
      const o = G.get(cle); if (!o || o.c > s.c + 1e-9) G.set(cle, s);
    };
    for (const s of F) {
      const temps = [];
      if (i === 0) temps.push([0, 0]);
      else {
        const dx = e.x - s.xc, meme = s.stc.some(o => o.st === e.st);
        if (dx < 2.6 || dx < 3.6 && s.stc.some(o => o.st === e.st && o.dir * e.dir < 0)) temps.push([s.t, dx < seuil ? 0 : meme ? .3 + (dx - seuil) * .8 : s.stc.some(o => Math.abs(o.x - e.x) < seuil) ? .2 : 1 + 1.2 * dx]);
        if (dx >= .45) { const c = dx < 1.2 ? 1.2 - dx + .3 : 0; for (const f of new Set(s.V.map(v => v.f))) if (f > s.t) temps.push([f, c]); }
      }
      for (const [T, c0] of temps) {
        let c = s.c + c0, V = s.V;
        if (T > s.t) V = V.map(v => v.f < T && !v.m ? (c += 2, { ...v, m: true }) : v);
        const chx = [];
        const lv = e.lig != null ? s.lig[e.lig] : undefined;
        if (lv !== undefined && V[lv].f <= T) chx.push([lv, V[lv].f === T ? 0 : 5]);
        else {
          if (lv !== undefined) c += 6;
          V.forEach((v, k) => {
            const ext = v.st === e.st ? 0 : 1.5, dir = e.dir && v.dir && e.dir !== v.dir ? .25 : 0;
            if (v.f === T && !v.m) chx.push([k, ext + dir]);
            else if (v.f < T) chx.push([k, .5 + ext + dir]);
          });
          chx.push([-1, T === 0 ? (V.some(v => v.st === e.st && v.dir && v.dir === e.dir) ? 1.5 : 0) : 2.5]);
        }
        const tid = e.tup?.id;
        const rats = !e.tup ? [[1, 1, 0]] : s.rat[tid] ? [s.rat[tid]] : e.tup.choix;
        for (const [k, cv] of chx) {
          if (cv >= 1e9) continue;
          for (const r of rats) {
            const d = Math.round(e.d * r[0] / r[1]), f = T + d;
            let ct = c + cv + (s.rat[tid] ? 0 : r[2]);
            if (f > M + 2 && coutLibre > 50) ct += 6;
            const V2 = V.slice(); const v = { f, st: e.st, dir: e.dir || (k >= 0 ? V[k].dir : 0), m: false };
            let kk = k; if (k < 0) { V2.push(v); kk = V2.length - 1; } else V2[k] = v;
            let lig = s.lig; if (e.lig != null) { lig = { ...s.lig }; if (e.ligSuite) lig[e.lig] = kk; else delete lig[e.lig]; }
            const rat = e.tup ? (e.tup.fin === i ? s.rat : { ...s.rat, [tid]: r }) : s.rat;
            const nouveau = T > s.t || i === 0;
            ajoute({ t: T, xc: nouveau ? e.x : s.xc, stc: nouveau ? [e] : [...s.stc, e], V: V2, lig, rat, c: ct, h: { p: s.h, T, d, v: kk, r } });
          }
        }
      }
    }
    F = [...G.values()].sort((a, b) => a.c - b.c).slice(0, K);
    if (!F.length) return null;
  }
  let best = null;
  for (const s of F) {
    const max = Math.max(0, ...s.V.map(v => v.f));
    for (const [L, cl] of [[M, 0], [max, max > M ? Math.max(4, coutLibre) + 1 : coutLibre]]) {
      if (L === M && cl) continue;
      let c = s.c + cl;
      for (const v of s.V) if (v.f > L + 2) c += 6; else if (v.f < L - 2 && !v.m) c += 2;
      if (max < L - 2) c += 6;
      if (!best || c < best.c) best = { c, L, s, max };
    }
  }
  const pl = []; for (let h = best.s.h; h; h = h.p) pl.unshift({ T: h.T, d: h.d, v: h.v, r: h.r });
  return { cout: best.c, L: best.L, max: best.max, pl, V: best.s.V };
}
