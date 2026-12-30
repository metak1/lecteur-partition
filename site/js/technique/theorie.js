// Tonalités, gammes, accords et doigtés. Une note : { dia, alt, m (midi), f (doigt) }
import { midi, altArmure, nomDe } from '../gravure.js';
export const TONS = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5]; // cycle des quintes
const MAJ = { 0: [0, 0, 0], 7: [4, 0, 1], 2: [1, 0, 2], 9: [5, 0, 3], 4: [2, 0, 4], 11: [6, 0, 5], 6: [3, 1, 6], 1: [1, -1, -5], 8: [5, -1, -4], 3: [2, -1, -3], 10: [6, -1, -2], 5: [3, 0, -1] }; // [nom, altération, armure]
const MIN = { 9: [5, 0, 0], 4: [2, 0, 1], 11: [6, 0, 2], 6: [3, 1, 3], 1: [0, 1, 4], 8: [4, 1, 5], 3: [2, -1, -6], 10: [6, -1, -5], 5: [3, 0, -4], 0: [0, 0, -3], 7: [4, 0, -2], 2: [1, 0, -1] };
const table = mineur => mineur ? MIN : MAJ;
export const armure = (pc, mineur) => table(mineur)[pc][2], nomTon = (pc, mineur) => nomDe(table(mineur)[pc][0], table(mineur)[pc][1]);
export const noire = m => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
// Tonique la plus grave à partir de « plancher »
export function tonique(pc, mineur, plancher) { const [i, alt] = table(mineur)[pc], m = plancher + ((pc - plancher) % 12 + 12) % 12, dia = 7 * (Math.floor((m - alt) / 12) - 1) + i; return { dia, alt, m }; }
export const note = (r, pas, demi, f) => { const dia = r.dia + pas, m = r.m + demi; return { dia, alt: m - midi(dia), m, f }; };
export const GAMMES = { maj: [0, 2, 4, 5, 7, 9, 11], nat: [0, 2, 3, 5, 7, 8, 10], harm: [0, 2, 3, 5, 7, 8, 11], mel: [0, 2, 3, 5, 7, 9, 11] };
const mod = (k, n) => ((k % n) + n) % n;
export const degre = (r, forme, k, f) => note(r, k, GAMMES[forme][mod(k, 7)] + 12 * Math.floor(k / 7), f);

// Doigtés des gammes : p = doigt de chaque degré, bas / haut = doigt aux deux bouts
const D = { p: '1231234', haut: 5 }, G = { p: '1432132', bas: 5 }, GSi = { p: '1321432', bas: 4 }, G3 = { p: '3214321' }, FaD = { p: '1234123', haut: 4 }, SibD = { p: '4123123', bas: 2 };
const GAM = {
  maj: { d: { 5: FaD, 10: SibD, 3: { p: '3123412' }, 8: { p: '3412312' }, 1: { p: '2312341' }, 6: { p: '2341231' } }, g: { 11: GSi, 10: G3, 3: G3, 8: G3, 1: G3, 6: { p: '4321321' } } },
  min: { d: { 5: FaD, 10: SibD, 6: { p: '3412312' }, 1: { p: '3412312' }, 8: { p: '3412312' }, 3: { p: '3123412' } }, g: { 11: GSi, 6: { p: '4321321' }, 1: G3, 8: G3, 10: { p: '2132143' }, 3: { p: '2143213' } } },
};
export function doigtGamme(pc, forme, main, k, k0, k1) {
  let t = GAM[forme === 'maj' ? 'maj' : 'min'][main][pc] ?? (main === 'd' ? D : G); if (forme === 'nat' && main === 'g' && pc === 8) t = { p: '3213214' };
  return +(k === k0 && mod(k, 7) === 0 && t.bas || k === k1 && mod(k, 7) === 0 && t.haut || t.p[mod(k, 7)]);
}
// Arpèges de trois sons
export function doigtArpege(pc, mineur, main, k, k0, k1) {
  const r = noire(pc), t = noire(pc + (mineur ? 3 : 4)), q = noire(pc + 7); let x;
  if (!r || t && q) x = main === 'd' ? { p: '123', haut: 5 } : { p: mineur || [0, 5, 7].includes(pc) ? '142' : '132', bas: 5 };
  else if (!t) x = main === 'd' ? { p: '412', bas: 2 } : { p: q ? '214' : '321' };
  else x = main === 'd' ? { p: '231' } : { p: '321' };
  return +(k === k0 && x.bas || k === k1 && x.haut || x.p[mod(k, 3)]);
}
// Accords : écarts en noms de notes et en demi-tons
export const ACCORDS = { maj: [[0, 0], [2, 4], [4, 7]], min: [[0, 0], [2, 3], [4, 7]], dim: [[0, 0], [2, 3], [4, 6]], sept: [[0, 0], [2, 4], [4, 7], [6, 10]], maj7: [[0, 0], [2, 4], [4, 7], [6, 11]], min7: [[0, 0], [2, 3], [4, 7], [6, 10]], demi: [[0, 0], [2, 3], [4, 6], [6, 10]] };
export const NOMSACC = { maj: ['majeur', ''], min: ['mineur', 'm'], dim: ['diminué', 'dim'], sept: ['septième', '7'], maj7: ['septième majeure', 'maj7'], min7: ['mineur septième', 'm7'], demi: ['demi-diminué', 'm7♭5'] };
const DOIGTS = { d: { 3: ['135', '125', '135'], 4: ['1235', '1235', '1235', '1235'] }, g: { 3: ['531', '531', '521'], 4: ['5321', '5321', '5321', '5321'] } };
export function accord(r, type, inv = 0, main = 'd') { const A = ACCORDS[type], n = A.length, f = DOIGTS[main][n][inv % n]; return A.map(([p, d], k) => (k < inv ? [p + 7, d + 12] : [p, d])).sort((a, b) => a[1] - b[1]).map(([p, d], k) => note(r, p, d, +f[k])); }
// Empilement de tierces sur un degré de la gamme
export const accordDe = (r, forme, k, f = '135') => [0, 2, 4].map((q, i) => degre(r, forme, k + q, +f[i]));

// Écriture : évènements { t, d, n, pique } -> mesures en notation « gravure »
const DUR = [[4, '1'], [3, '2.'], [2, '2'], [1.5, '4.'], [1, '4'], [.75, '8.'], [.5, '8'], [1 / 3, '8t'], [.25, '16']], IDX = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'];
const ecritDur = d => { const x = DUR.find(q => Math.abs(q[0] - d) < 1e-6); if (!x) throw new Error('Durée impossible : ' + d); return x[1]; };
export function ecrire(E, arm, mes = 4) {
  const M = []; let etat = new Map(), im = -1;
  for (const e of E) {
    const i = Math.floor(e.t / mes + 1e-6); if (e.t + e.d > (i + 1) * mes + 1e-6) throw new Error('Note à cheval sur la barre'); if (i !== im) { etat = new Map(); im = i; } M[i] ??= [];
    const q = e.n.map(n => { const la = etat.get(n.dia) ?? altArmure(arm, n.dia); let s = ''; if (n.alt !== la) { s = { '-1': 'b', 0: 'n', 1: '#', 2: 'x' }[n.alt]; if (!s) throw new Error('Altération impossible : ' + n.alt); etat.set(n.dia, n.alt); } return IDX[mod(n.dia, 7)] + s + Math.floor(n.dia / 7); });
    const f = e.n.length && e.n.every(n => n.f) ? '=' + [...e.n].sort((a, b) => b.m - a.m).map(n => n.f).join('/') : '';
    M[i].push({ e, s: `${q.join('+') || 's'}-${ecritDur(e.d)}${e.pique ? '!' : ''}${f}` });
  }
  return M;
}
