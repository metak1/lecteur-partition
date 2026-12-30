// Vérifie tous les exercices dans toutes les tonalités et tous les réglages.  node tests/technique.mjs
import { EXOS, regler, tonsDe, estMineur } from '../site/js/technique/exos.js'; import { ecrire, noire, nomTon, doigtGamme, doigtArpege, GAMMES, TONS } from '../site/js/technique/theorie.js'; import { dessiner, lire, midi, altArmure } from '../site/js/gravure.js';
let n = 0, ko = 0; const dire = (...a) => { if (++ko < 25) console.log('ECHEC', ...a); };
const combos = R => R.reduce((L, r) => L.flatMap(o => r.choix.map(c => ({ ...o, [r.k]: c[0] }))), [{}]);
for (const x of EXOS) for (const c of combos(x.reglages)) { if (c.v === 4 && c.ryt && c.ryt !== 'egal') continue; for (const ton of tonsDe(x, c)) {
  const o = regler(x, { ...c, ton }), id = `${x.id} ${JSON.stringify(o)}`; n++; let q; try { q = x.gen(o); } catch (e) { dire(id, e.message); continue; }
  const fins = []; for (const h of ['d', 'g']) if (q[h]) {
    let t = 0; for (const e of q[h]) { if (Math.abs(e.t - t) > 1e-6) dire(id, h, 'trou à', t); t += e.d; } fins.push(t); if (Math.abs(t / 4 - Math.round(t / 4)) > 1e-6) dire(id, h, 'mesure incomplète', t);
    for (const e of q[h]) { const f = e.n.map(a => a.f).filter(Boolean); if (new Set(f).size !== f.length) dire(id, h, 'doigt en double', f); if (f.some(a => a < 1 || a > 5)) dire(id, 'doigt', f); const tri = [...e.n].sort((a, b) => a.m - b.m); for (let k = 1; k < tri.length; k++) if (tri[k].f && (tri[k].f > tri[k - 1].f) !== (h === 'd')) dire(id, h, 'doigts croisés', tri.map(a => a.f)); if (tri.length && tri.at(-1).m - tri[0].m > 12) dire(id, 'trop large'); for (const a of e.n) if (a.m < 28 || a.m > 96) dire(id, h, 'hors clavier utile', a.m); }
    try { const M = ecrire(q[h], q.armure), txt = M.map(m => m.map(z => z.s).join(' ')).join(' | ') + ' ||', L = lire(txt); // relecture : les altérations écrites redonnent les bonnes touches
      const V = q[h]; if (L.E.length !== V.length) dire(id, 'nombre'); let etat = new Map(), mes = -1; L.E.forEach((e, i) => { const k = Math.floor(e.t / 4 + 1e-6); if (k !== mes) { mes = k; etat = new Map(); } const lu = e.notes.map(a => { if (a.sig) etat.set(a.dia, a.alt); return midi(a.dia, etat.get(a.dia) ?? altArmure(q.armure, a.dia)); }).sort((a, b) => a - b).join(), att = V[i].n.map(a => a.m).sort((a, b) => a - b).join(); if (lu !== att) dire(id, h, 'lu', lu, 'attendu', att); }); dessiner({ [h === 'd' ? 'haut' : 'bas']: txt, armure: q.armure, mesure: '4/4' });
    } catch (e) { dire(id, e.message); }
    // legato : jamais deux fois le même doigt de suite sur deux touches différentes, croisements par le pouce seulement
    if (['majeures', 'mineures', 'chromatique', 'arpeges', 'arpeges7', 'blues', 'dixiemes'].includes(x.id)) q[h].filter(e => e.n.length).forEach((e, i, E) => { if (!i) return; let a = E[i - 1].n[0], b = e.n[0]; if (a.m > b.m) [a, b] = [b, a]; const ok = h === 'd' ? b.f > a.f || b.f === 1 : b.f < a.f || a.f === 1; if (!ok || a.f === b.f) dire(id, h, `doigté ${a.m}:${a.f} ${b.m}:${b.f}`); if (/gamm|maj|min|chro|dix/.test(x.id) && [a, b].some(z => z.f === 1 && noire(z.m))) dire(id, h, 'pouce sur une noire'); });
  }
  if (fins.length > 1 && Math.abs(fins[0] - fins[1]) > 1e-6) dire(id, 'mains de longueurs différentes', fins);
  if (o.mains === '2' && ['majeures', 'mineures', 'arpeges'].includes(x.id)) q.d.forEach((e, i) => { if (e.n[0] && (e.n[0].m - q.g[i].n[0].m) % 12) dire(id, 'mains désaccordées'); });
} }
// Doigtés de référence sur deux octaves (manuels de gammes)
const REF = { 'maj d 0': '123123412312345', 'maj g 0': '543213214321321', 'maj d 5': '123412312341234', 'maj g 11': '432143213214321', 'maj d 10': '212312341231234', 'maj g 10': '321432132143213', 'maj d 3': '312341231234123', 'maj d 8': '341231234123123', 'maj d 1': '231234123123412', 'maj d 6': '234123123412312', 'maj g 6': '432132143213214', 'harm d 6': '341231234123123', 'harm g 6': '432132143213214', 'harm g 10': '213214321321432', 'harm g 3': '214321321432132' };
for (const [k, v] of Object.entries(REF)) { const [f, h, pc] = k.split(' '), L = Array.from({ length: 15 }, (_, i) => doigtGamme(+pc, f, h, i, 0, 14)).join(''); if (L !== v) dire('référence', k, L, v); }
console.log(`${n} variantes, ${EXOS.length} exercices, ${ko} échecs`); process.exit(ko ? 1 : 0);
