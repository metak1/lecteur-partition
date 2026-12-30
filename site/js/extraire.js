// PDF vectoriel -> partition (notes, durées, mesures, images). Fonctionne dans un Web Worker ou sous Node.
import { lirePage } from './primitives.js'; import { placerDoigts } from './doigtes.js';
import { resoudre, modes, N } from './rythme.js';
import { segments, enTexte } from './parcours.js';

const DO = [0, 2, 4, 5, 7, 9, 11], NOM = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
const SIGNE = { '-2': '♭♭', '-1': '♭', 0: '', 1: '♯', 2: '♯♯' };
const ORDRE_D = [3, 0, 4, 1, 5, 2, 6], ORDRE_B = [6, 2, 5, 1, 4, 0, 3];
const CLES = { G: { lig: 2, dia: 32 }, F: { lig: 6, dia: 24 }, C: { lig: 4, dia: 28 } }; // position de référence -> hauteur diatonique (Do4 = 28)
const MOTS_TEMPO = [['larghetto', 63], ['larghissimo', 30], ['largo', 50], ['lento', 52], ['lent', 56], ['grave', 40], ['adagietto', 70], ['adagio', 60], ['andantino', 84], ['andante', 76], ['moderato', 100], ['modéré', 96], ['allegretto', 108], ['allegrissimo', 170], ['allegro', 126], ['vivace', 150], ['vif', 144], ['vivo', 150], ['prestissimo', 200], ['presto', 176], ['polonaise', 96], ['mazurka', 132], ['menuet', 120], ['tempo di marcia', 112], ['valse', 160], ['langsam', 56], ['mäßig', 92], ['lebhaft', 132], ['schnell', 144]];
const med = a => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
export class ErreurPDF extends Error { constructor(code, m) { super(m); this.code = code; } }

// ---------- Portées et systèmes ----------
function fusionH(H, tol) {
  const s = [...H].sort((a, b) => a.y - b.y || a.x0 - b.x0), out = [];
  for (const h of s) {
    let o = null;
    for (let i = out.length - 1; i >= 0 && h.y - out[i].y < .12; i--) if (h.x0 <= out[i].x1 + tol && h.x1 >= out[i].x0 - tol) { o = out[i]; break; }
    if (o) { o.x1 = Math.max(o.x1, h.x1); o.x0 = Math.min(o.x0, h.x0); } else out.push({ ...h });
  }
  return out;
}
function portees(P) {
  const W = P.cadre[2] - P.cadre[0];
  const L = fusionH(P.h.filter(h => h.e < 2.5), .6).filter(h => h.x1 - h.x0 > W * .08).sort((a, b) => a.y - b.y);
  const pris = new Set(), S = [];
  for (let i = 0; i < L.length; i++) {
    if (pris.has(i)) continue;
    for (let j = i + 1; j < L.length; j++) {
      const d = L[j].y - L[i].y; if (d > 16) break; if (d < 2 || pris.has(j)) continue;
      const g = [i, j];
      for (let k = 2; k < 5; k++) {
        const y = L[i].y + k * d;
        const q = L.findIndex((l, n) => !pris.has(n) && Math.abs(l.y - y) < .07 * d + .03 && Math.abs(l.x0 - L[i].x0) < 2 * d && Math.abs(l.x1 - L[i].x1) < 2 * d);
        if (q < 0) break; g.push(q);
      }
      if (g.length === 5 && Math.abs(L[j].x0 - L[i].x0) < 2 * d) {
        g.forEach(q => pris.add(q));
        S.push({ haut: L[i].y, bas: L[g[4]].y, sp: (L[g[4]].y - L[i].y) / 4, x0: Math.min(...g.map(q => L[q].x0)), x1: Math.max(...g.map(q => L[q].x1)) }); break;
      }
    }
  }
  S.sort((a, b) => a.haut - b.haut || a.x0 - b.x0);
  if (!S.length) return S;
  const m = med(S.map(s => s.sp)); return S.filter(s => s.sp > .82 * m);
}
function fusionV(V) {
  const s = [...V].sort((a, b) => a.x - b.x || a.y0 - b.y0), out = [];
  for (const v of s) {
    let o = null;
    for (let i = out.length - 1; i >= 0 && v.x - out[i].x < .1; i--) if (v.y0 <= out[i].y1 + .3 && v.y1 >= out[i].y0 - .3) { o = out[i]; break; }
    if (o) { o.y0 = Math.min(o.y0, v.y0); o.y1 = Math.max(o.y1, v.y1); o.e = Math.max(o.e, v.e); } else out.push({ ...v });
  }
  return out;
}
function systemes(S, V) {
  const g = S.map((_, i) => i);
  for (let i = 0; i + 1 < S.length; i++) {
    const a = S[i], b = S[i + 1], t = .4 * a.sp;
    if (V.some(v => v.y0 <= a.haut + t && v.y1 >= b.bas - t && v.x > a.x0 - 3 * a.sp && v.x < a.x1 + 2 * a.sp)) g[i + 1] = g[i];
  }
  const out = []; S.forEach((s, i) => { if (i && g[i] === g[i - 1]) out.at(-1).push(s); else out.push([s]); });
  return out;
}

// ---------- Analyse d'une page ----------
function analyserPage(P, ip, ctx) {
  const S = portees(P); if (!S.length) return [];
  const V0 = fusionV(P.v), sys = systemes(S, V0);
  const G = P.glyphes, tetes0 = G.filter(g => g.c === 'tete');
  const h = P.h;
  S.forEach(s => { s.tetes = []; s.pos = y => (s.bas - y) / (s.sp / 2); s.gly = []; });
  // Rattachement des têtes : la portée doit être reliée par ses lignes supplémentaires
  const lignesSup = h.filter(l => l.x1 - l.x0 < 6 * S[0].sp);
  for (const t of tetes0) {
    const c = S.filter(s => t.x > s.x0 - 1 && t.x < s.x1 + 1).map(s => {
      const k = t.t / (4 * s.sp), xc = t.x + .6 * s.sp * k, hors = Math.max(s.haut - t.y, t.y - s.bas, 0) / s.sp;
      const n = Math.floor(hors + .2); let ok = 0;
      for (let i = 1; i <= n; i++) { const y = t.y < s.haut ? s.haut - i * s.sp : s.bas + i * s.sp; if (lignesSup.some(l => Math.abs(l.y - y) < .2 * s.sp && l.x0 < xc + .35 * s.sp && l.x1 > xc - .35 * s.sp)) ok++; }
      return { s, hors, k, plein: n === 0 || ok >= n - (n > 4 ? 1 : 0) };
    }).filter(o => o.plein && o.hors < 14).sort((a, b) => a.hors - b.hors)[0];
    if (!c) continue;
    if (P.mots.some(m => m.s.startsWith('=') && m.x - t.x > 0 && m.x - t.x < 4 * c.s.sp && Math.abs(m.y - t.y) < 1.2 * c.s.sp)) continue;
    const p = c.s.pos(t.y), pos = Math.round(p);
    c.s.tetes.push({ x: t.x, y: t.y, v: t.v, k: c.k, petit: c.k < .82, pos, flou: Math.abs(p - pos) > .3, s: c.s, l: (t.v >= 4 ? 1.7 : 1.25) * c.s.sp * c.k });
  }
  const proche = y => S.reduce((a, s) => { const d = Math.max(s.haut - y, y - s.bas, 0); return d < a[0] ? [d, s] : a; }, [1e9, null])[1];
  // Hors d'une portée, une altération ou un point suit la portée de sa note, même si une autre est plus proche
  const portee = g => {
    const s = proche(g.y); if (g.c !== 'alt' && g.c !== 'point' || g.y > s.haut - .8 * s.sp && g.y < s.bas + .8 * s.sp) return s;
    let b = null; for (const q of S) for (const t of q.tetes) { const dx = (g.c === 'alt' ? t.x - g.x : g.x - t.x - t.l) / q.sp, dy = Math.abs(t.y - g.y) / q.sp; if (dx > (g.c === 'alt' ? .4 : -.2) && dx < (g.c === 'alt' ? 6 : 3.2) && dy < (g.c === 'alt' ? .3 : .8) && (!b || dx + 4 * dy < b.d)) b = { d: dx + 4 * dy, s: q }; }
    if (b) g.sur = true; return b ? b.s : s;
  };
  for (const g of G) if (g.c !== 'tete') portee(g).gly.push(g);
  // Points dessinés comme petits disques
  for (const c of P.courbes) { const s0 = proche(c.y0), d = c.x1 - c.x0, g0 = { c: 'point', x: c.x0, y: (c.haut + c.bas) / 2, t: 4 * s0.sp }, s = d < s0.sp ? portee(g0) : s0; if (c.n >= 2 && Math.abs(d - (c.h || d)) < .3 * d && d > .2 * s.sp && d < .62 * s.sp) s.gly.push(g0); }

  return sys.map(tous => {
    if (tous.length > 2) ctx.choix.add(`Un système de ${tous.length} portées : seules les deux portées du bas (piano) sont jouées.`);
    const st = tous.slice(-2), sp = st[0].sp;
    return analyserSysteme(P, ip, st, tous, V0, S, sp, ctx);
  });
}

function analyserSysteme(P, ip, st, tous, V0, S, sp, ctx) {
  const X0 = Math.min(...st.map(s => s.x0)), X1 = Math.max(...st.map(s => s.x1));
  const tetes = st.flatMap((s, i) => (s.tetes.forEach(t => t.st = i), s.tetes));
  const iv = S.indexOf(tous[0]), prec = S[iv - 1], suiv = S[S.indexOf(tous.at(-1)) + 1];
  const yH = prec ? (prec.bas + tous[0].haut) / 2 : tous[0].haut - 14 * sp, yB = suiv ? (suiv.haut + tous.at(-1).bas) / 2 : tous.at(-1).bas + 14 * sp;
  // --- barres de mesure
  const cand = V0.filter(v => v.x > X0 + .6 * sp && v.x < X1 + .8 * sp && v.y1 > st[0].haut - sp && v.y0 < st.at(-1).bas + sp);
  const couvre = (v, s, t) => v.y0 <= s.haut + t * sp && v.y1 >= s.bas - t * sp;
  const surTete = v => tetes.some(t => t.y > v.y0 - .5 * sp && t.y < v.y1 + .5 * sp && (Math.abs(v.x - t.x) < .25 * sp || Math.abs(v.x - t.x - t.l) < .3 * sp));
  const barres = [];
  for (const v of cand) {
    const traverse = st.length > 1 && couvre(v, st[0], .35) && couvre(v, st[1], .35) && v.y0 > st[0].haut - sp && v.y1 < st[1].bas + sp;
    const exact = st.every((s, i) => cand.some(w => Math.abs(w.x - v.x) < .15 * sp && couvre(w, s, .2) && w.y0 > (i ? st[i-1].bas : s.haut) - .2 * sp && w.y1 < (i + 1 < st.length ? st[i+1].haut : s.bas) + .2 * sp && !surTete(w)));
    if (traverse || exact) barres.push(v);
  }
  barres.sort((a, b) => a.x - b.x);
  const grp = []; for (const b of barres) { const g = grp.at(-1); if (g && b.x - g.x1 < 1.4 * sp) { g.x1 = b.x; g.n++; } else grp.push({ x0: b.x, x1: b.x, n: 1 }); }
  const horsBarre = v => !barres.some(b => Math.abs(b.x - v.x) < .05 && v.y0 >= b.y0 - .1 && v.y1 <= b.y1 + .1);
  const hampesV = V0.filter(v => v.x > X0 && v.x < X1 + .8 * sp && v.y1 > yH - 2 * sp && v.y0 < yB + 2 * sp && v.y1 - v.y0 > 1.3 * sp && v.e < .4 * sp && horsBarre(v));

  // --- altérations, clés, chiffrage
  const gl = c => st.flatMap((s, i) => s.gly.filter(g => g.c === c && g.x > X0 - sp && g.x < X1 + sp && (g.sur || g.y > yH && g.y < yB)).map(g => ({ ...g, st: i, s })));
  const cles = gl('cle').filter(g => g.y > g.s.haut - 1.2 * sp && g.y < g.s.bas + 1.2 * sp);
  for (const c of cles) {
    c.type = c.v[0]; c.dec = +c.v.slice(1); c.pos = Math.round(c.s.pos(c.y));
    for (const m of P.mots) if (/^\(?8\)?$/.test(m.s) && Math.abs(m.x - c.x - sp) < 2 * sp && m.t < 3.2 * sp) {
      if (m.y > c.s.bas && m.y < c.s.bas + 4.5 * sp) c.dec = -1; else if (m.y < c.s.haut - .3 * sp && m.y > c.s.haut - 4 * sp) c.dec = 1;
    }
    c.base = CLES[c.type].dia - c.pos + 7 * c.dec; // hauteur diatonique de la ligne du bas
  }
  const clef0 = st.map((s, i) => cles.filter(c => c.st === i && c.x < s.x0 + 7 * sp).sort((a, b) => a.x - b.x)[0]);
  st.forEach((s, i) => { if (!clef0[i]) clef0[i] = ctx.cle[i] ?? { base: i && st.length > 1 ? 18 : 30, type: i && st.length > 1 ? 'F' : 'G', x: s.x0 }; });
  const cleA = (i, x) => { let c = clef0[i]; for (const k of cles) if (k.st === i && k.x < x - .05 * sp && k.x >= c.x) c = k; return c; };
  const alts = gl('alt').sort((a, b) => a.x - b.x);
  const libres = [];
  for (const a of alts) {
    const k = a.t / (4 * sp), larg = { '-2': 1.6, '-1': .85, 0: .7, 1: 1.05, 2: 1.05 }[a.v] * sp * k;
    a.x1 = a.x + larg;
    const dehors = a.y < a.s.haut - .8 * sp || a.y > a.s.bas + .8 * sp;
    const c = tetes.filter(t => (t.st === a.st || dehors) && Math.abs(t.y - a.y) < .3 * sp && t.x > a.x + .4 * larg && t.x - a.x1 < 5 * sp && !grp.some(b => b.x0 > a.x && b.x0 < t.x)).sort((p, q) => p.x - q.x)[0];
    if (c && c.st !== a.st) { a.st = c.st; a.s = c.s; } a.tete = c; a.ecart = c ? (c.x - a.x1) / sp : 1e9; libres.push(a);
  }
  // Armures : suite réglementaire de dièses ou bémols, juste après une clé, une barre ou des bécarres
  const armures = [{ x: X0, n: 0 }];
  const zones = [{ x: X0, deb: true }, ...grp.map(g => ({ x: g.x1 }))];
  let trouve0 = false;
  for (const z of zones) {
    const xt = Math.min(...tetes.filter(t => t.x > z.x).map(t => t.x), ...gl('sil').filter(t => t.x > z.x).map(t => t.x), X1 + 3 * sp);
    const par = st.map((s, i) => {
      const fin = z.x + 26 * sp; const L = [];
      const c0 = z.deb ? clef0[i].x : z.x; let px = Math.max(z.x, c0) + (z.deb ? 4.6 * sp : 2.2 * sp) ;
      const cz = cles.filter(c => c.st === i && c.x > z.x && c.x < z.x + 5 * sp && !z.deb)[0]; if (cz) px = cz.x + 4.2 * sp;
      for (const a of libres) if (a.st === i && a.x > z.x && a.x < Math.min(fin, xt) && a.t > 3.3 * sp) {
        if (a.x > px + .9 * sp) break; L.push(a); px = a.x1 + .3 * sp;
      }
      while (L.length) {
        const dern = L.at(-1), sig = L.filter(a => a.v), sens = sig[0]?.v, c = cleA(i, dern.x + .1);
        const ordre = sens > 0 ? ORDRE_D : ORDRE_B;
        const regle = sig.every((a, k) => a.v === sens && ((c.base + Math.round(a.s.pos(a.y))) % 7 + 7) % 7 === ordre[k]);
        const colle = tetes.some(t => t.x > dern.x && t.x - dern.x1 < .75 * sp);
        const distinct = L.every((a, k) => !k || a.x - L[k-1].x > .5 * sp);
        if (regle && !colle && distinct && Math.abs(sens ?? 1) === 1) return { n: sig.length * (sens ?? 0), L };
        L.pop();
      }
      return { n: 0, L: [] };
    });
    const ok = par.filter(p => p.L.length);
    if (!ok.length || (!z.deb && (ok.length < st.length || par.some(p => p.n !== par[0].n)))) continue;
    const n = ok[0].n; if (z.deb) { armures[0].n = n; trouve0 = true; } else armures.push({ x: z.x, n });
    for (const p of par) for (const a of p.L) { a.arm = true; }
  }
  if (!trouve0 && !cles.some(c => c.x < X0 + 7 * sp)) armures[0].n = ctx.armure;
  const armA = x => armures.findLast(a => a.x < x).n;
  for (const a of libres) if (!a.arm && a.tete) { a.tete.alt = a.v; }
  // Chiffrages
  const chif = gl('chiffre').filter(g => g.t > 3.2 * sp && g.y > g.s.haut - .5 * sp && g.y < g.s.bas + .7 * sp), ms = [];
  for (const g of gl('mes')) if (g.y > g.s.haut && g.y < g.s.bas + .5 * sp) ms.push({ x: g.x, n: g.v === 'C' ? 4 : 2, d: g.v === 'C' ? 4 : 2 });
  for (let i = 0; i < st.length; i++) {
    const c = chif.filter(g => g.st === i).sort((a, b) => a.x - b.x); const cols = [];
    for (const g of c) { const o = cols.at(-1); if (o && g.x - o.x1 < 2.2 * sp) { o.g.push(g); o.x1 = g.x; } else cols.push({ x: g.x, x1: g.x, g: [g] }); }
    for (const o of cols) {
      const ys = o.g.map(g => g.y), my = (Math.min(...ys) + Math.max(...ys)) / 2; if (Math.max(...ys) - Math.min(...ys) < 1.2 * sp) continue;
      const num = +o.g.filter(g => g.y < my).map(g => g.v).join(''), den = +o.g.filter(g => g.y > my).map(g => g.v).join('');
      if (num && [1, 2, 4, 8, 16, 32].includes(den)) ms.push({ x: o.x, n: num, d: den });
    }
  }
  ms.sort((a, b) => a.x - b.x);

  // --- 8va / 8vb
  const oct = [], marques = alts.filter(a => a.tete).map(a => ({ x0: a.x, x1: a.x1, y0: a.y - 2 * sp, y1: a.y + 1.2 * sp })); // signes à garder dans l'image de ce système
  const cands = [...P.mots.filter(m => /^\(?(8|15)(va|vb|ma|mb|ba|v)?\)?$/i.test(m.s)).map(m => ({ x: m.x, x1: m.x1, y: m.y - .3 * m.t, v: m.s })), ...st.flatMap(s => s.gly).filter(g => g.c === 'oct').map(g => ({ x: g.x, x1: g.x + 1.5 * sp, y: g.y - .5 * sp, v: g.v, sur: true })), ...P.glyphes.filter(g => g.c === 'chiffre' && g.v === 8 && g.t < 5 * sp).map(g => ({ x: g.x, x1: g.x + sp, y: g.y - .5 * sp, v: '8' }))];
  const vus = new Set();
  for (const m of cands) {
    if (m.y < yH || m.y > yB || m.x < X0 - sp || st.some(s => m.y > s.haut && m.y < s.bas)) continue;
    const segs = P.h.filter(l => Math.abs(l.y - m.y) < 1.4 * sp && l.x1 > m.x1 && l.x0 < X1 + 2 * sp && !S.some(s => l.y > s.haut - .1 && l.y < s.bas + .1)).sort((a, b) => a.x0 - b.x0);
    let fin = m.x1, y = null, n = 0;
    for (const l of segs) if ((y === null ? l.x0 - fin < 5 * sp : Math.abs(l.y - y) < .1 * sp && l.x0 - fin < 2.6 * sp) && (y !== null || l.x1 - l.x0 < 1.2 * sp || l.x1 - l.x0 > 2.4 * sp)) { fin = Math.max(fin, l.x1); y = l.y; n++; }
    if (y === null || fin - m.x1 < .8 * sp) { if (!m.sur) continue; fin = m.x + 2 * sp; y = m.y; }
    const suf = /15/.test(m.v) ? 2 : 1, cro = P.v.find(v => Math.abs(v.x - fin) < .4 * sp && Math.min(Math.abs(v.y0 - y), Math.abs(v.y1 - y)) < .3 * sp && v.y1 - v.y0 < 2.5 * sp && v.y1 - v.y0 > .3 * sp);
    let sens = 0; // +1 : la ligne est au-dessus de la portée visée
    if (cro) sens = Math.abs(cro.y0 - y) < Math.abs(cro.y1 - y) ? 1 : -1;
    else if (/b/i.test(m.v)) sens = -1; else if (/va|ma/i.test(m.v)) sens = 1;
    let s; if (sens) s = S.filter(s => sens > 0 ? s.haut > y : s.bas < y).sort((a, b) => sens * (a.haut - b.haut))[0];
    else { s = S.reduce((a, b) => Math.min(Math.abs(b.haut - y), Math.abs(b.bas - y)) < Math.min(Math.abs(a.haut - y), Math.abs(a.bas - y)) ? b : a); sens = y < s.haut ? 1 : -1; }
    const i = st.indexOf(s), cle = `${i}|${Math.round(fin)}|${Math.round(y)}`; if (i < 0 || vus.has(cle)) continue; vus.add(cle);
    oct.push({ st: i, x0: m.x - 1 * sp, x1: fin + .4 * sp, d: sens * suf });
    marques.push({ oct: true, x0: m.x - .3 * sp, x1: fin + .4 * sp, y0: Math.min(y, m.y) - 1.2 * sp, y1: Math.max(y, m.y) + 1.2 * sp });
  }

  // --- hampes et accords
  const hampes = [];
  for (const v of hampesV) {
    const o = hampes.find(q => Math.abs(q.x - v.x) < .12 * sp && v.y0 < q.y1 && v.y1 > q.y0); if (o) { o.y0 = Math.min(o.y0, v.y0); o.y1 = Math.max(o.y1, v.y1); continue; }
    hampes.push({ ...v, t: [] });
  }
  for (const t of tetes) {
    t.h = [];
    if (t.v >= 4) continue;
    for (const v of hampes) {
      const d = (v.x - t.x) / (sp * t.k); if (t.y < v.y0 - .7 * sp || t.y > v.y1 + .7 * sp) continue;
      if (Math.abs(d) < .28 || (d > .9 && d < 1.55)) t.h.push([v, Math.abs(d) < .28 ? 'g' : 'd']);
    }
    for (const q of t.h) (q[0].cand ??= []).push([t, q[1]]);
  }
  // Sens de chaque hampe : la tête du bout est à droite de la note si la hampe monte, à gauche si elle descend
  const voisin = (L, t) => L.some(o => Math.abs(o.pos - t.pos) === 1 && o.v === t.v && o.st === t.st);
  for (const v of [...hampes]) {
    const c = v.cand ?? []; if (!c.length) continue;
    const D = c.filter(q => q[1] === 'd').map(q => q[0]), Ga = c.filter(q => q[1] === 'g').map(q => q[0]);
    const garde = (L, autres) => [...L, ...autres.filter(t => voisin(L, t) && !L.includes(t))];
    const monte = D.some(t => Math.abs(v.y1 - t.y) < .8 * sp * Math.max(t.k, .8)), descend = Ga.some(t => Math.abs(v.y0 - t.y) < .8 * sp * Math.max(t.k, .8));
    const depH = Math.min(...c.map(q => q[0].y)) - v.y0, depB = v.y1 - Math.max(...c.map(q => q[0].y));
    if (monte && (!descend || depH >= depB)) v.t = garde(D, Ga);
    else if (descend) v.t = garde(Ga, D);
    else if (D.length && Ga.length && depH > 1.8 * sp && depB > 1.8 * sp) { // deux hampes bout à bout, voix opposées
      const w = { ...v, y0: Math.min(...Ga.map(t => t.y)), t: Ga }; v.y1 = Math.max(...D.map(t => t.y)); v.t = D; hampes.push(w);
      for (const t of Ga) t.h.push([w, 'g']);
    } else v.t = c.map(q => q[0]);
  }
  for (const t of tetes) t.h = t.h.filter(([v]) => v.t.includes(t));
  // Une tête décalée d'accord n'appartient qu'à la hampe où elle n'est pas orpheline
  const quads = P.quads.filter(q => { const e = (q.g[1] - q.g[0] + q.d[1] - q.d[0]) / 2; return e > .2 * sp && e < .85 * sp && q.x1 - q.x0 > .5 * sp && q.x1 < X1 + sp && q.x0 > X0 - sp && Math.min(...q.g, ...q.d) > yH - 4 * sp && Math.max(...q.g, ...q.d) < yB + 4 * sp; });
  const evts = [];
  const parent = quads.map((_, i) => i), rac = i => parent[i] === i ? i : (parent[i] = rac(parent[i]));
  for (const v of hampes) {
    if (!v.t.length) continue;
    const ys = v.t.map(t => t.y), mh = Math.min(...ys), mb = Math.max(...ys), petit = v.t.every(t => t.petit);
    const at = quads.map((q, i) => { if (v.x < q.x0 - .25 * sp || v.x > q.x1 + .25 * sp) return null; const f = Math.min(1, Math.max(0, (v.x - q.x0) / (q.x1 - q.x0))); return { i, y: ((q.g[0] + q.g[1]) * (1 - f) + (q.d[0] + q.d[1]) * f) / 2 }; }).filter(Boolean);
    const compte = bout => { let y = bout, L = []; const s = bout === v.y0 ? 1 : -1, c = at.filter(a => a.y > v.y0 - .7 * sp && a.y < v.y1 + .7 * sp && (a.y - bout) * s > -.4 * sp).sort((a, b) => Math.abs(a.y - bout) - Math.abs(b.y - bout)); for (const a of c) { if (Math.abs(a.y - y) < (L.length ? 1.2 : .75) * sp) { if (!L.length || Math.abs(a.y - y) > .3 * sp) { y = a.y; } L.push(a); } else break; } return L; };
    let haut = mh - v.y0 > v.y1 - mb, L = compte(haut ? v.y0 : v.y1);
    if (!L.length && v.t.length > 1 && (mb - mh) > (v.y1 - v.y0) * .6) { const M = compte(haut ? v.y1 : v.y0); if (M.length) { L = M; haut = !haut; } }
    const niv = []; for (const a of L) if (!niv.some(y => Math.abs(y - a.y) < .3 * sp)) niv.push(a.y);
    for (const a of L) parent[rac(a.i)] = rac(L[0].i);
    const bout = haut ? v.y0 : v.y1;
    let cro = 0; for (const g of G_(P, 'crochet')) if (Math.abs(g.x - v.x) < .45 * sp && Math.abs(g.y - bout) < 1.6 * sp && g.x > X0) cro += g.v;
    const nbas = v.t.filter(t => t.h.find(q => q[0] === v)[1] === (haut ? 'd' : 'g'));
    const pr = nbas.length ? nbas : v.t, noire = pr.some(t => t.v === 1);
    const e = { x: Math.min(...pr.map(t => t.x)), t: v.t, dir: haut ? 1 : -1, petit, base: noire || niv.length + cro ? 1 / 2 ** (niv.length + cro) : 2, creuse: !noire && niv.length + cro > 0, q: L.length ? L[0].i : null, bout };
    const cnt = [0, 0]; v.t.forEach(t => cnt[t.st]++); e.st = cnt[1] > cnt[0] ? 1 : 0; evts.push(e);
  }
  for (const e of evts) if (e.q !== null) e.lig = rac(e.q);
  const seules = tetes.filter(t => !t.h.length).sort((a, b) => a.st - b.st || a.x - b.x), gr = [];
  for (const t of seules) { const o = gr.findLast(o => o.st === t.st && o.v === t.v && Math.abs(o.x - t.x) < 1.6 * sp && t.v >= 4 || o.st === t.st && o.v === t.v && Math.abs(o.x - t.x) < .3 * sp); if (o) o.t.push(t); else gr.push({ st: t.st, v: t.v, x: t.x, t: [t] }); }
  for (const o of gr) evts.push({ x: o.x, t: o.t, dir: 0, petit: o.t.every(t => t.petit), base: o.v, st: o.st, sansHampe: o.v < 4 });
  // silences
  const sil = gl('sil').filter(g => g.t > 3.2 * sp && g.y > g.s.haut - 6 * sp && g.y < g.s.bas + 6 * sp);
  for (const r of sil) evts.push({ x: r.x, sil: true, y: r.y, t: [], dir: 0, base: r.v, st: r.st });
  if (P.glyphes.some(g => g.c === 'multi' && g.y > yH && g.y < yB)) ctx.choix.add('Silence de plusieurs mesures : compté comme une seule mesure.');

  // --- points d'augmentation
  const pts = gl('point').filter(p => !grp.some(b => Math.min(Math.abs(p.x + .2 * sp - b.x0), Math.abs(p.x + .2 * sp - b.x1)) < 1.7 * sp && st.some(s => { const q = s.pos(p.y); return Math.abs(q - 3) < .4 || Math.abs(q - 5) < .4; }) && gl('point').some(o => o !== p && Math.abs(o.x - p.x) < .2 * sp && Math.abs(Math.abs(o.y - p.y) - sp) < .25 * sp)));
  for (const p of pts) {
    let best = null;
    for (const e of evts) for (const t of e.sil ? [{ x: e.x, y: Math.min(Math.max(e.y, e.y), 1e9), l: (e.base >= 2 ? 1.4 : 1) * sp, k: 1, sil: true, s: st[e.st] }] : e.t) {
      const dx = (p.x - t.x - t.l) / sp, dy = (p.y - t.y) / sp; if (dx < -.15 || dx > 3.2) continue;
      if (t.sil ? Math.abs(dy) > 1.3 : Math.abs(dy) > .8) continue;
      const ligne = !t.sil && t.pos % 2 === 0, c = dx + (t.sil ? Math.abs(dy) * .8 : ligne ? Math.abs(Math.abs(dy) - .5) * 3 + (dy > 0 ? .3 : 0) : Math.abs(dy) * 3);
      if (!best || c < best.c - 1e-6 || (Math.abs(c - best.c) < 1e-6)) best = best && Math.abs(c - best.c) < 1e-6 ? { c, e: [...best.e, e] } : { c, e: [e] };
    }
    // Tête partagée par deux voix : le point va à la blanche ; entre deux noires, le solveur tranche
    if (best) { const L = best.e.some(e => !e.creuse) ? best.e.filter(e => !e.creuse) : best.e; for (const e of L) { (e.pts ??= []).push(p.x); if (L.length > 1) e.pointDouteux = true; } }
  }
  for (const e of evts) { const c = []; for (const x of (e.pts ?? []).sort((a, b) => a - b)) if (!c.length || x - c.at(-1) > .3 * sp) c.push(x); e.np = Math.min(c.length, 3); e.d = Math.round(N * e.base * (2 - 1 / 2 ** e.np)); }
  // Tête d'une ronde/blanche partagée etc. : rien de plus à faire, chaque hampe est un événement

  // --- chiffres de n-olets
  const nol = [...gl('nolet').map(g => ({ x: g.x, y: g.y - .4 * sp, n: g.v, xc: g.x + .45 * sp })), ...P.mots.filter(m => /^(\d{1,2})(:\d+)?$/.test(m.s) && m.t < 4.5 * sp && m.y > yH - 2 * sp && m.y < yB + 2 * sp && m.x > X0).map(m => ({ x: m.x, y: m.y - .35 * m.t, n: parseInt(m.s), mot: true, xc: (m.x + m.x1) / 2 }))]; 
  nol.sort((a, b) => a.x - b.x); for (let i = 0; i + 1 < nol.length; i++) if (Math.abs(nol[i].y - nol[i+1].y) < .1 * sp && nol[i+1].x - nol[i].x < 1.3 * sp && nol[i].n === 1) { nol[i].n = 10 + nol[i+1].n; nol[i].xc = (nol[i].xc + nol[i+1].xc) / 2; nol.splice(i + 1, 1); }
  for (let i = nol.length; i--;) if (nol[i].n < 2 || nol[i].n > 24) nol.splice(i, 1);

  // --- mesures
  const bornes = [X0, ...grp.map(g => (g.x0 + g.x1) / 2)];
  if (!grp.length || evts.some(e => e.x > grp.at(-1).x1)) bornes.push(X1);
  const mes = [];
  for (let i = 0; i + 1 < bornes.length; i++) {
    const a = bornes[i], b = bornes[i + 1], E = evts.filter(e => e.x > a - .2 * sp && e.x < b - .2 * sp).sort((p, q) => p.x - q.x);
    if (!E.length && (i === 0 || i + 2 === bornes.length || b - a < 7 * sp || armures.some(k => Math.abs(k.x - (grp[i-1]?.x1 ?? -1e9)) < .1))) { if (ms.some(m => m.x > a && m.x < b)) ctx.mesAttente = ms.findLast(m => m.x > a && m.x < b); continue; }
    mes.push({ x0: a, x1: b, E, chiffre: ms.find(m => m.x > a && m.x < b), double: grp[i]?.n > 1, page: ip });
  }
  lireReprises(P, st, tous, grp, mes, { X0, X1, yH, yB, sp }, ctx);
  // courbes
  const courbes = []; for (const c of P.courbes) { const y = (c.y0 + c.y1) / 2; if (c.x1 - c.x0 < (c.x1 > X1 - 1.2 * sp ? .25 : .9) * sp || y < yH - 3 * sp || y > yB + 3 * sp || c.x1 < X0) continue; if (!courbes.some(d => Math.abs(d.x0 - c.x0) + Math.abs(d.x1 - c.x1) + Math.abs(d.y0 - c.y0) + Math.abs(d.haut - c.haut) + Math.abs(d.bas - c.bas) < .4 * sp)) courbes.push(c); }
  ctx.cle = st.map((s, i) => cleA(i, 1e9)); ctx.armure = armures.at(-1).n;

  // --- hauteurs
  const arrA = {}; let kb = 0;
  for (const t of [...tetes].sort((a, b) => a.x - b.x)) {
    while (kb < grp.length && t.x > grp[kb].x0) { kb++; for (const k in arrA) delete arrA[k]; }
    const c = cleA(t.st, t.x), dia = c.base + t.pos, o = oct.find(o => o.st === t.st && t.x > o.x0 && t.x < o.x1), d8 = o ? o.d : 0;
    const l = ((dia % 7) + 7) % 7, arm = armA(t.x), iDef = arm > 0 ? (ORDRE_D.indexOf(l) < arm ? 1 : 0) : ORDRE_B.indexOf(l) < -arm ? -1 : 0;
    const cle = t.st + ':' + dia; let alt;
    if (t.alt !== undefined) { alt = arrA[cle] = t.alt; }
    else { alt = arrA[cle] ?? iDef; for (const k in arrA) { const [s2, d2] = k.split(':').map(Number); if (s2 === t.st && d2 !== dia && (d2 - dia) % 7 === 0 && arrA[k] !== alt) t.ambigu = arrA[k]; } }
    t.dia = dia + 7 * d8; t.a = alt; t.l7 = l; t.midi = 12 * (Math.floor(t.dia / 7) + 1) + DO[l] + alt;
  }
  return { marques, page: ip, st, tous, sp, X0, X1, yH, yB, mes, nol, courbes, evts, tetes, P, armures };
}
const G_ = (P, c) => (P['_' + c] ??= P.glyphes.filter(g => g.c === c));

// ---------- Reprises, fins numérotées, renvois ----------
function lireReprises(P, st, tous, grp, mes, { X0, X1, yH, yB, sp }, ctx) {
  if (!mes.length) return; const c = g => (g.x0 + g.x1) / 2;
  if (ctx.debAttente) { mes[0].repDeb = true; ctx.debAttente = false; }
  // Deux points superposés, dans les 2e et 3e interlignes de chaque portée
  const pts = [...P.glyphes.filter(g => g.c === 'point' || g.c === 'reprise').flatMap(g => g.v === 2 && g.c === 'reprise' ? [{ x: g.x, y: g.y, deux: true }] : [{ x: g.x, y: g.y }]), ...P.courbes.filter(q => { const d = q.x1 - q.x0; return d > .2 * sp && d < .7 * sp && Math.abs(d - (q.h || d)) < .3 * d; }).map(q => ({ x: q.x0, y: (q.haut + q.bas) / 2 }))];
  const paire = (a, b) => st.every(s => { const L = pts.filter(p => p.x > a && p.x < b && p.y > s.haut && p.y < s.bas); return L.some(p => p.deux) || L.some(p => Math.abs(p.y - s.haut - 1.5 * sp) < .3 * sp && L.some(q => Math.abs(q.x - p.x) < .3 * sp && Math.abs(q.y - s.haut - 2.5 * sp) < .3 * sp)); });
  for (const g of grp) {
    if (st.length < 2 && g.n < 2) continue;
    if (paire(g.x0 - 2.1 * sp, g.x0 - .1 * sp)) { const m = mes.findLast(m => m.x1 <= c(g) + .1); if (m) m.repFin = true; else if (ctx.derniereMes) ctx.derniereMes.repFin = true; }
    if (paire(g.x1 + .1 * sp, g.x1 + 1.9 * sp)) { const m = mes.find(m => m.x0 >= c(g) - .1); if (m) m.repDeb = true; else ctx.debAttente = true; }
  }
  // Crochets des 1re et 2e fois : un trait au-dessus de la portée, un crochet à gauche, un numéro dessous
  const haut = tous[0].haut, dessus = y => y < haut - .8 * sp && y > Math.max(yH - 4 * sp, haut - 18 * sp), nums = [...P.mots.filter(m => /^\d([.,\-–]+\d)*[.,]?$/.test(m.s)).map(m => ({ x: m.x, x1: m.x1, y: m.y, s: m.s }))];
  for (const g of P.glyphes.filter(g => g.c === 'chiffre' || g.c === 'fois').sort((a, b) => a.x - b.x)) { const o = nums.find(o => o.g && Math.abs(o.y - g.y) < .2 * sp && g.x - o.x1 < 1.6 * sp && g.x > o.x); if (o) { o.s += '.' + g.v; o.x1 = g.x + .8 * sp; } else nums.push({ x: g.x, x1: g.x + .8 * sp, y: g.y, s: '' + g.v, g: true }); }
  const V = P.v, crochet = (x, y) => V.some(v => Math.abs(v.x - x) < .3 * sp && Math.abs(v.y0 - y) < .4 * sp && v.y1 - v.y0 > .7 * sp && v.y1 - v.y0 < 5 * sp);
  const pose = (a, b, L) => { for (const m of mes) if ((m.x0 + m.x1) / 2 > a && (m.x0 + m.x1) / 2 < b) m.volta = L; };
  let ouverte = null;
  for (const h of P.h) {
    if (!dessus(h.y) || h.x1 - h.x0 < 3 * sp || h.x0 < X0 - sp || h.x0 > X1) continue;
    if (crochet(h.x0, h.y)) {
      const t = nums.find(q => q.x > h.x0 - .2 * sp && q.x < h.x0 + 3 * sp && q.y > h.y + .7 * sp && q.y < h.y + 4 * sp && q.x1 < h.x1); if (!t) continue;
      const L = []; for (const q of t.s.matchAll(/(\d)(?:[\-–](\d))?/g)) for (let k = +q[1]; k <= +(q[2] ?? q[1]); k++) L.push(k); pose(h.x0 - sp, h.x1 + sp, L); if (h.x1 > X1 - 1.5 * sp && !crochet(h.x1, h.y)) ouverte = L;
    } else if (ctx.voltaOuverte && h.x0 < mes[0].x0 + 12 * sp && !mes[0].volta && (Math.abs(h.x1 - mes[0].x1) < 2 * sp || mes.some(m => Math.abs(h.x1 - m.x1) < 2 * sp)) && !mes[0].repDeb) pose(mes[0].x0 - sp, h.x1 + sp, ctx.voltaOuverte);
  }
  ctx.voltaOuverte = ouverte;
  // Renvois : segno, coda, D.C., D.S., Fine
  const zone = y => y > yH && y < yB && !st.some(s => y > s.haut && y < s.bas), mesDe = x => mes.findLast(m => m.x0 <= x + .5 * sp) ?? mes[0], met = (m, o) => { m.nav = { ...m.nav, ...o }; };
  const dansTexte = [];
  const autour = l => { const L = P.glyphes.filter(g => g.c === 'nav' && Math.abs(g.y - l.y) < 4 * sp && g.x > l.x - 2 * sp && g.x < l.x1 + 8 * sp); dansTexte.push(...L); return L; };
  const lignes = []; for (const m of P.mots.filter(m => zone(m.y)).sort((a, b) => a.y - b.y || a.x - b.x)) { const l = lignes.find(l => Math.abs(l.y - m.y) < .3 * m.t && m.x - l.x1 < 1.2 * m.t && m.x > l.x); if (l) { l.s += ' ' + m.s; l.x1 = m.x1; } else lignes.push({ s: m.s, x: m.x, x1: m.x1, y: m.y }); }
  for (const l of lignes) {
    const finit = mes.reduce((a, m) => Math.abs(m.x1 - l.x1) < Math.abs(a.x1 - l.x1) ? m : a), q = /\b(d\.? ?c\.?|da capo|d\.? ?s\.?|dal segno)(?=\W|$)/i.exec(l.s);
    if (q && (/^d.{0,3}[cs]/i.test(q[0]) && /\./.test(l.s) || /capo|segno/i.test(q[0]))) met(l.x > finit.x0 ? finit : mesDe(l.x1), { saut: /s/i.test(q[0]) ? 'segno' : 'capo', jusqua: /coda/i.test(l.s) || autour(l).some(g => g.v === 'coda') ? 'coda' : /fine/i.test(l.s) ? 'fine' : '' });
    else if (/^fine\.?$/i.test(l.s)) { if (!lignes.some(o => /\bal$/i.test(o.s) && l.y > o.y && l.y - o.y < 5 * sp && l.x < o.x1 + 2 * sp && l.x1 > o.x - 2 * sp)) met(finit, { fine: true }); }
    else if (/^(to|al|alla|vers la) coda/i.test(l.s)) met(finit, { versCoda: true }); else if (/^coda$/i.test(l.s)) met(mes.reduce((a, m) => Math.abs(m.x0 - l.x) < Math.abs(a.x0 - l.x) ? m : a), { coda: true });
  }
  for (const g of [...P.glyphes].sort((a, b) => a.x - b.x)) if (g.c === 'nav' && !dansTexte.includes(g) && zone(g.y) && g.x > X0 - 2 * sp && g.x < X1 + 2 * sp) { const fin = mes.find(m => Math.abs(m.x1 - g.x) < 2.2 * sp), deb = mes.find(m => g.x > m.x0 - 2.2 * sp && g.x < m.x0 + 3 * sp); if (g.v === 'segno') met(deb ?? mesDe(g.x), { segno: true }); else (ctx.codas ??= []).push({ avant: fin ?? mesDe(g.x), ici: deb ?? mesDe(g.x) }); }
  ctx.derniereMes = mes.at(-1);
}

// ---------- N-olets d'une mesure ----------
function nolets(E, sys, hyp, habit) {
  const sp = sys.sp; let id = 0;
  for (const e of E) delete e.tup;
  const suites = [];
  for (const e of E) if (e.pointDouteux) { id++; e.tup = { id, choix: [[1, 1, 0], [2, 3, .3]], der: e, n: 0 }; }
  const ligs = new Map(); for (const e of E) if (e.lig !== undefined) (ligs.get(e.lig) ?? ligs.set(e.lig, []).get(e.lig)).push(e);
  for (const [, g] of ligs) { // silences placés à l'intérieur de la ligature
    const a = g[0].x, b = g.at(-1).x, L = [...g, ...E.filter(e => e.sil && e.st === g[0].st && e.x > a && e.x < b)].sort((p, q) => p.x - q.x); suites.push({ L, lig: true });
  }
  const pose = (L, n, choix) => { id++; for (const e of L) e.tup = { id, choix, der: L.at(-1), n }; };
  const unite = (L, n) => { const s = L.reduce((a, e) => a + e.d, 0), u = s / n / N; const l = Math.log2(u); return Math.abs(l - Math.round(l)) < .001; };
  const x0 = Math.min(...E.map(e => e.x)), x1 = Math.max(...E.map(e => e.x));
  for (const k of sys.nol) {
    if (k.xc < x0 - sp || k.xc > x1 + 3 * sp) continue;
    let best = null;
    const crochets = [...sys.P.h, ...sys.P.obl].filter(l => l.x1 - l.x0 > .3 * sp && Math.min(Math.abs((l.y1 ?? l.y) - k.y), Math.abs((l.y0 ?? l.y) - k.y)) < 1.1 * sp && !sys.st.some(s => l.y !== undefined && [0,1,2,3,4].some(q => Math.abs(s.haut + q * s.sp - l.y) < .05)));
    const g = crochets.find(l => l.x1 < k.xc && k.xc - l.x1 < 1.8 * sp), d = crochets.find(l => l.x0 > k.xc && l.x0 - k.xc < 1.8 * sp);
    const essai = (L, c) => { if (L.length < 2 || L.some(e => e.tup?.n) || !unite(L, k.n)) return; if (!best || c < best.c) best = { c, L }; };
    if (g && d) for (const st of [0, 1]) for (const dir of [0, 1, -1]) { const L = E.filter(e => !e.petit && e.st === st && (!dir || !e.dir || e.dir === dir) && e.x > g.x0 - 1.1 * sp && e.x < d.x1 + .2 * sp); if (L.length) { const y = Math.min(...L.map(e => Math.abs((e.bout ?? e.y ?? e.t[0].y) - k.y))) / sp; essai(L, y * .3 + (dir ? .2 : 0)); } }
    const croche = !!best; if (!best && k.mot && [2, 4, 8].includes(k.n)) continue; // plutôt un doigté
    if (!best) for (const s of suites) for (let i = 0; i < s.L.length; i++) for (let j = i + 1; j < s.L.length; j++) {
      const L = s.L.slice(i, j + 1); if (L.some(e => e.petit)) break; const c = (L[0].x + L.at(-1).x) / 2 + .6 * sp, dy = Math.min(...L.map(e => e.bout ? Math.abs(e.bout - k.y) : 1e9)) / sp;
      const ecart = Math.abs(c - k.xc) / sp; if (ecart > 1.6 || dy > 5) continue; essai(L, ecart + (L.length === k.n ? 0 : .8) + dy * .15 + (L[0].lig !== undefined && (i > 0 || j < s.L.length - 1) ? .25 : 0));
    }
    if (best) k.pris = true; if (best) pose(best.L, k.n, [...modes(k.n).map((m, i) => [m[0], m[1], i * .6]), [1, 1, croche || !k.mot ? 3 : 1.2]]);
  }
  if (hyp) for (const s of suites) {
    const L = s.L.filter(e => !e.petit); let i = 0;
    while (i < L.length) {
      let j = i; while (j + 1 < L.length && L[j+1].d === L[i].d && !L[j+1].tup) j++;
      const n = j - i + 1;
      if (!L[i].tup && n >= 3) {
        if (n % 3 === 0) pose(L.slice(i, j + 1), 3, [[1, 1, 0], [2, 3, habit.has(L[i].st + ':' + L[i].d) ? .4 : 1.3]]);
        else if (n === 5 || n === 7) pose(L.slice(i, j + 1), n, [[1, 1, 0], [4, n, 1.8]]);
      }
      i = j + 1;
    }
    if (L.length >= 2 && !L.some(e => e.tup) && unite(L, 3)) pose(L, 3, [[1, 1, 0], [2, 3, 1.4]]);
  }
}

// ---------- Temps d'une mesure ----------
function dater(m, sys, M, ctx, bord) {
  let E = m.E.filter(e => !(e.sil && e.base === 4 && (m.E.filter(o => o.st === e.st && !o.petit).length === 1 || M !== 4 * N || (e.x - m.x0) > .3 * (m.x1 - m.x0))));
  const petites = E.filter(e => e.petit), grandes = E.filter(e => !e.petit);
  // Cadence en petites notes
  let suite = 0, maxS = 0; for (const e of E) { suite = e.petit ? suite + 1 : 0; maxS = Math.max(maxS, suite); }
  if (maxS >= 8) {
    let t = 0, i = 0; const cad = N / 4 * (4 / m.cd);
    while (i < E.length) {
      const col = [E[i]]; let j = i + 1; while (j < E.length && E[j].x - E[i].x < .5 * sys.sp) col.push(E[j++]);
      const pas = col.every(e => e.petit) ? cad : Math.min(...col.filter(e => !e.petit).map(e => e.d));
      for (const e of col) { e.T = t; e.D = e.petit ? cad : e.d; } t += pas; i = j;
    }
    m.L = t; m.cadence = true; return;
  }
  for (const e of m.E) if (!E.includes(e)) { e.T = 0; e.D = M; e.plein = true; }
  if (!grandes.length) { m.L = M; let t = 0; for (const e of petites) { e.T = t; e.D = N / 4; t += N / 4; } m.vide = true; return; }
  const col = grandes.map(e => ({ e, x: e.x / sys.sp })).sort((a, b) => a.x - b.x);
  const essai = (hyp, K) => {
    nolets(m.E, sys, hyp, ctx.habit);
    const ev = col.map(({ e, x }, i) => ({ x, st: e.st, dir: e.dir, d: e.d, lig: e.lig, ligSuite: e.lig !== undefined && col.slice(i + 1).some(o => o.e.lig === e.lig), tup: e.tup && { id: e.tup.id, choix: e.tup.choix, fin: col.findIndex(o => o.e === e.tup.der) } }));
    return resoudre(ev, M, bord ? 1.2 : 4, K);
  };
  let r = essai(false, 60), hy = false;
  if (!r || r.cout >= 1.2) { const q = essai(true, 220); if (q && (!r || q.cout < r.cout - .01)) { r = q; hy = true; } else essai(false, 1); }
  if (!r) { m.L = M; m.echec = true; let t = 0; for (const { e } of col) { e.T = t; e.D = e.d; t += e.d; } m.L = Math.max(M, t); return; }
  col.forEach(({ e }, i) => { const p = r.pl[i]; e.T = p.T; e.D = p.d; e.voix = p.v; if (p.r[0] !== p.r[1] && p.r[1] === 3 && e.tup?.n) ctx.habit.add(e.st + ':' + e.d); if (hy && p.r[0] !== p.r[1] && p.r[2] > 0 && e.tup?.n) m.devine = true; });
  m.L = r.L; m.cout = r.cout; m.max = r.max;
  // Appoggiatures : juste avant la note principale
  const g = petites.sort((a, b) => a.x - b.x);
  for (let i = 0; i < g.length;) {
    const s = grandes.filter(e => !e.sil && e.st === g[i].st && e.x > g[i].x).sort((a, b) => a.x - b.x)[0];
    let j = i; const L = []; while (j < g.length && (!s || g[j].x < s.x)) L.push(g[j++]);
    const Lm = L.filter(e => e.st === g[i].st), fin = s ? s.T : m.L, pas = Math.min(N / 8, N / 2 / Lm.length);
    Lm.forEach((e, k) => { e.T = fin - (Lm.length - k) * pas; e.D = pas; e.orn = true; });
    g.splice(i, L.length, ...L.filter(e => !Lm.includes(e))); if (!Lm.length) i++;
  }
}

// ---------- Fonction principale ----------
export async function extraire(mupdf, octets, nomFichier = 'Partition', progres = () => {}, options = {}) {
  let doc; try { doc = mupdf.PDFDocument.openDocument(octets, 'application/pdf'); } catch { throw new ErreurPDF('illisible', 'Ce fichier n’est pas un PDF lisible.'); }
  if (doc.needsPassword()) throw new ErreurPDF('motdepasse', 'Ce PDF est protégé par un mot de passe.');
  const np = doc.countPages(), ctx = { choix: new Set(), cle: [], armure: 0, habit: new Set() }, sys = []; let images = 0, portT = 0; const pol = new Set(), P1 = [];
  for (let i = 0; i < np; i++) {
    progres(`Lecture de la page ${i + 1} sur ${np}`, (i + .3) / np * .6);
    const page = doc.loadPage(i), P = lirePage(mupdf, doc, page); images += P.images; P.polices.forEach(p => pol.add(p)); if (i === 0) P1.push(P);
    portT += portees(P).length; if (portT) sys.push(...analyserPage(P, i, ctx));
    await 0;
  }
  if (!portT) throw images ? new ErreurPDF('scan', 'Ce PDF est une image scannée : il ne contient pas de portées vectorielles. Il faut un PDF exporté depuis un logiciel de notation (MuseScore, LilyPond, Finale, Sibelius…).') : new ErreurPDF('vide', 'Aucune portée trouvée dans ce PDF.');
  if (!sys.some(s => s.tetes.length)) throw new ErreurPDF('police', `Les portées sont vectorielles, mais les têtes de notes ne sont pas reconnues (polices du fichier : ${[...pol].join(', ') || 'aucune, tout est tracé en contours'}).`);

  // --- mesures et temps
  const mesures = []; let T = 0, cm = { n: 4, d: 4 }, no = 0; const liste = [];
  sys.forEach((s, is) => s.mes.forEach(m => liste.push({ m, s, is })));
  let vuChiffre = false;
  liste.forEach(({ m, s, is }, i) => {
    if (m.chiffre) { cm = m.chiffre; vuChiffre = true; } m.cd = cm.d; const M = N * 4 * cm.n / cm.d;
    const vois = q => q && (q.m.double || q.m.x1 >= q.s.X1 - .1);
    const bord = i === 0 || i === liste.length - 1 || m.double || !!liste[i-1]?.m.double;
    dater(m, s, M, ctx, bord); m.M = M; m.T = T; T += m.L; no++;
    m.o = { n: no, debut: m.T / N, duree: m.L / N, chiffrage: `${cm.n}/${cm.d}`, systeme: is, x0: m.x0, x1: m.x1 };
    mesures.push(m);
  });
  if (!vuChiffre) ctx.choix.add('Aucun chiffrage trouvé : 4/4 supposé.');
  // Levée : la première mesure porte le numéro 0, comme sur une partition imprimée
  if (mesures.length > 1 && mesures[0].L < mesures[0].M - 2) mesures.forEach(m => m.o.n--);
  // --- diagnostics
  const incoherentes = [], ambigues = [];
  const temps = v => +(v / N).toFixed(3);
  mesures.forEach((m, i) => {
    const bat = v => temps(v) * m.cd / 4, tot = m.M;
    if (m.cadence) { ctx.choix.add(`Mesure ${m.o.n} : cadence non mesurée, jouée dans l’ordre horizontal à 4 petites notes par temps.`); m.o.cadence = true; return; }
    if (m.echec) incoherentes.push({ mesure: m.o.n, texte: 'rythme non résolu, notes jouées à la suite' });
    else if (Math.abs(m.L - tot) > 2) {
      const comp = [mesures[i-1], mesures[i+1]].some(o => o && Math.abs(o.L + m.L - tot) < 3) || (i === 0 && m.L < tot && mesures.length > 1);
      if (comp) m.o.partielle = true;
      else if (i === mesures.length - 1 && m.L < tot) m.o.partielle = true;
      else incoherentes.push({ mesure: m.o.n, texte: `${+bat(m.L).toFixed(2)} temps lus au lieu de ${bat(tot)}${m.L > tot && m.cout < 5.6 ? ' (voix cohérentes entre elles : sans doute un passage non mesuré, joué avec les durées écrites)' : ''}` });
    } else if (m.max !== undefined && m.max < tot - 2) incoherentes.push({ mesure: m.o.n, texte: `les notes ne remplissent que ${+bat(m.max).toFixed(2)} temps sur ${bat(tot)}` });
    else if (m.cout >= 7) incoherentes.push({ mesure: m.o.n, texte: 'total juste, mais répartition des voix incertaine' });
    if (m.devine) ctx.choix.add(`Mesure ${m.o.n} : triolets non chiffrés déduits du total de la mesure.`);
    if (m.E.some(e => e.sansHampe && !e.petit)) ambigues.push({ mesure: m.o.n, texte: 'note noire sans hampe, comptée comme une noire' });
  });

  // --- notes
  let notes = []; const parTete = new Map();
  liste.forEach(({ m, s, is }) => {
    for (const e of m.E) for (const t of e.t) {
      const d = Math.max(0, m.T + e.T), o = parTete.get(t);
      if (o) { o.D = Math.max(o.D, e.D); continue; }
      const n = { d, D: e.D, t, e, m, is, x: t.x + t.l / 2, y: t.y, st: t.st }; parTete.set(t, n); notes.push(n);
      if (t.ambigu !== undefined) ambigues.push({ mesure: m.o.n, texte: `${NOM[t.l7]}${SIGNE[t.a]} (portée ${t.st ? 'du bas' : 'du haut'}) : même note altérée à une autre octave dans la mesure, altération non répétée` });
      if (t.flou) ambigues.push({ mesure: m.o.n, texte: `hauteur imprécise pour ${NOM[t.l7]}${SIGNE[t.a]}` });
    }
  });
  notes.sort((a, b) => a.d - b.d || a.t.midi - b.t.midi);
  // --- liaisons de prolongation
  const demi = [];
  sys.forEach((s, is) => {
    const L = notes.filter(n => n.is === is), sp = s.sp, paires = [], reste = [];
    for (const c of s.courbes) {
      if (Math.abs(c.y0 - c.y1) > .8 * sp) continue;
      const g = L.filter(n => { const dx = (c.x0 - n.t.x) / sp; return dx > .2 && dx < 2.9 && Math.abs(c.y0 - n.y) < 1.45 * sp; });
      const d = L.filter(n => { const dx = (c.x1 - n.t.x) / sp; return dx > -1.7 && dx < 1.1 && Math.abs(c.y1 - n.y) < 1.45 * sp; });
      let trouve = false;
      for (const a of g) for (const b of d) if (a !== b && a.t.dia === b.t.dia && a.st === b.st && b.t.x > a.t.x + sp && Math.abs(a.d + a.D - b.d) < N / 60 + 2 && !(b.t.alt !== undefined && b.t.a !== a.t.a)) {
        const k = Math.abs(c.y0 - a.y) + Math.abs(c.y1 - b.y) + Math.abs(c.x0 - a.t.x - 1.3 * sp) + Math.abs(c.x1 - b.t.x); paires.push({ k, a, b, c }); trouve = true;
      }
      if (trouve) continue;
      const dx = c.x1 - s.X1; if (dx > -2.5 * sp && g.length) demi.push({ is, a: g, y: c.y0 });
      else if (d.length && c.x0 < Math.min(...L.map(n => n.t.x)) && is > 0) demi.push({ is, b: d, y: c.y1, plat: Math.abs(c.y0 - c.y1) < .5 * sp && c.x1 - c.x0 < 7 * sp });
    }
    // Chaque arc relie une seule paire : les plus proches d'abord
    const pris = new Set(); for (const p of paires.sort((x, y) => x.k - y.k)) if (!pris.has(p.c) && !p.b.prec && !p.a.suiv) { pris.add(p.c); p.b.prec = p.a; p.a.suiv = p.b; }
  });
  for (const q of demi) if (q.b) { // liaison coupée par un changement de système
    let best = null;
    for (const p of demi) if (p.a && p.is === q.is - 1) for (const a of p.a) for (const b of q.b) if (!a.suiv && !b.prec && a.t.dia === b.t.dia && a.st === b.st && Math.abs(a.d + a.D - b.d) < N / 60 + 2) { const k = Math.abs(p.y - a.y) + Math.abs(q.y - b.y); if (!best || k < best.k) best = { k, a, b }; }
    if (!best && q.plat) for (const b of q.b) for (const a of notes) if (a.is === q.is - 1 && !a.suiv && !b.prec && a.t.dia === b.t.dia && a.st === b.st && b.t.alt === undefined && Math.abs(a.d + a.D - b.d) < N / 60 + 2) { const k = Math.abs(q.y - b.y); if (!best || k < best.k) best = { k, a, b }; }
    if (best) { best.b.prec = best.a; best.a.suiv = best.b; }
  }
  for (const n of notes) if (n.prec && n.t.alt === undefined) { n.t.a = n.prec.t.a; n.t.midi = n.prec.t.midi; }
  // --- tempo
  const tempos = lireTempos(sys, mesures, ctx);
  lireDoigts(notes, sys); const nuances = lireNuances(sys, N);
  // --- images
  const imgs = [];
  if (options.images !== false) for (let i = 0; i < sys.length; i++) { progres(`Image du système ${i + 1} sur ${sys.length}`, .6 + .4 * i / sys.length); imgs.push(rendre(mupdf, doc, sys, i)); await 0; }
  const X = (is, x) => imgs[is] ? +((x - imgs[is].x) * imgs[is].k).toFixed(1) : x, Y = (is, y) => imgs[is] ? +((y - imgs[is].y) * imgs[is].k).toFixed(1) : y;
  const res = notes.filter(n => n.t.midi >= 21 && n.t.midi <= 108).map((n, i) => (n.id = i, n)).map(n => {
    let D = n.D, q = n; while (q.suiv) { q = q.suiv; D = q.d + q.D - n.d; }
    return { id: n.id, debut: +(n.d / N).toFixed(5), duree: +((n.prec ? n.D : D) / N).toFixed(5), midi: n.t.midi, nom: NOM[n.t.l7] + SIGNE[n.t.a], octave: Math.floor(n.t.dia / 7), portee: n.st, systeme: n.is, mesure: n.m.o.n, x: X(n.is, n.x), y: Y(n.is, n.y), ...(n.prec ? { liee: true } : {}), ...(n.e.orn ? { ornement: true } : {}), ...(n.imprime ? { imprime: n.imprime } : {}) };
  });
  const reperes = []; liste.forEach(({ m, is }) => { const vu = new Set(); for (const e of [...m.E].sort((a, b) => a.T - b.T || a.x - b.x)) if (!e.plein && !e.orn && !vu.has(e.T)) { vu.add(e.T); reperes.push([+((m.T + e.T) / N).toFixed(5), is, X(is, e.x + .6 * sys[is].sp)]); } });
  const systemesJ = sys.map((s, i) => imgs[i] ? { image: `img/systeme-${String(i + 1).padStart(2, '0')}.png`, largeur: imgs[i].w, hauteur: imgs[i].h, interligne: +(s.sp * imgs[i].k).toFixed(2), portees: s.st.map(p => [Y(i, p.haut), Y(i, p.bas)]) } : { page: s.page });
  if (imgs.length) placerNoms(res, sys, imgs, systemesJ);
  for (const m of mesures) { m.o.x0 = X(m.o.systeme, m.o.x0); m.o.x1 = X(m.o.systeme, m.o.x1); }
  // --- reprises
  const J = mesures.map(m => m.o), C = ctx.codas ?? [], a = mesures.some(m => m.nav?.jusqua === 'coda');
  if (a && C.length) { if (!mesures.some(m => m.nav?.coda)) C.at(-1).ici.nav = { ...C.at(-1).ici.nav, coda: true }; if (!mesures.some(m => m.nav?.versCoda) && C.length > 1) C[0].avant.nav = { ...C[0].avant.nav, versCoda: true }; }
  for (const m of mesures) for (const k of ['repDeb', 'repFin', 'volta', 'nav']) if (m[k]) m.o[k] = m[k];
  const ordre = segments(J); if (ordre) ctx.choix.add(`Reprises : mesures jouées dans l’ordre ${enTexte(J, ordre)}.`);
  progres('Terminé', 1);
  return {
    partition: { version: 1, ...entete(P1[0], sys[0], nomFichier), unite: 'noire', dureeTotale: +(T / N).toFixed(5), tempos, mesures: mesures.map(m => m.o), systemes: systemesJ, notes: res, reperes, nuances, controle: { incoherentes, ambigues, choix: [...ctx.choix] } },
    images: imgs.map(i => i.png),
  };
}

function entete(P, s, nom) {
  const defaut = nom.replace(/\.pdf$/i, ''); if (!P || !s || s.page !== 0) return { titre: defaut, compositeur: '' };
  const lim = s.tous[0].haut - 2 * s.sp, L = new Map(); for (const m of P.mots) if (m.y < lim) { const k = Math.round(m.y * 2); (L.get(k) ?? L.set(k, []).get(k)).push(m); }
  const lignes = [...L.values()].map(l => ({ s: l.sort((a, b) => a.x - b.x).map(m => m.s).join(' '), t: Math.max(...l.map(m => m.t)), x: l[0].x, y: l[0].y })).filter(l => /\p{L}{2}/u.test(l.s));
  const g = lignes.reduce((a, b) => !a || b.t > a.t + .5 ? b : a, null); if (!g || g.t < 2.6 * s.sp) return { titre: defaut, compositeur: '' };
  const W = P.cadre[2] - P.cadre[0], c = lignes.filter(l => l !== g && l.x > W * .55 && l.y > g.y - 5).sort((a, b) => a.y - b.y)[0];
  return { titre: g.s, compositeur: c ? c.s : '' };
}

function lireTempos(sys, mesures, ctx) {
  const out = [];
  sys.forEach((s, is) => {
    const M = s.P.mots, sp = s.sp, haut = s.tous[0].haut, zone = m => m.y < haut + .5 * sp && m.y > Math.max(s.yH - 6 * sp, haut - 16 * sp);
    for (const m of M) {
      if (!zone(m) || !m.s.startsWith('=')) continue;
      const suite = [m, ...M.filter(o => Math.abs(o.y - m.y) < .3 * m.t && o.x > m.x).sort((a, b) => a.x - b.x)].map(o => o.s).join(' '), v = /=\s*(?:ca?\.?\s*)?(\d{2,3})/.exec(suite); if (!v) continue;
      const pres = s.P.glyphes.filter(g => (g.c === 'tete' || g.c === 'metro') && g.x < m.x && m.x - g.x < 5 * sp && Math.abs(g.y - m.y) < 2 * sp).sort((a, b) => b.x - a.x)[0];
      let u = 1; if (pres) { u = pres.v; if (pres.c === 'tete' && u === 1) { const f = s.P.glyphes.find(g => g.c === 'crochet' && g.x > pres.x && g.x < m.x && Math.abs(g.y - pres.y) < 5 * sp); if (f) u /= 2 ** f.v; } if (s.P.glyphes.some(g => (g.c === 'point' || g.c === 'mpoint') && g.x > pres.x && g.x < m.x && Math.abs(g.y - pres.y) < 1.2 * sp)) u *= 1.5; }
      const x = pres ? pres.x : m.x, me = s.mes.filter(o => o.x0 <= x + 2 * sp).at(-1) ?? s.mes[0]; if (!me) continue;
      const prem = Math.min(...me.E.filter(o => !o.petit).map(o => o.x)), e = me.E.filter(o => !o.petit && o.x > x - 2 * sp && x > prem + 8 * sp).sort((a, b) => a.x - b.x)[0];
      out.push({ debut: (me.T + (e ? Math.max(0, e.T) : 0)) / N, noire: Math.round(+v[1] * u * 100) / 100, source: 'métronome' });
    }
  });
  out.sort((a, b) => a.debut - b.debut);
  if (!out.length || out[0].debut > 0) {
    const s = sys[0], txt = s.P.mots.filter(m => m.y < s.tous[0].haut + s.sp).map(m => m.s).join(' ').toLowerCase(), k = MOTS_TEMPO.find(([w]) => new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, 'u').test(txt));
    out.unshift({ debut: 0, noire: k ? k[1] : 100, source: k ? 'indication' : 'défaut' });
    ctx.choix.add(k ? `Tempo : pas de métronome chiffré, ♩ = ${k[1]} choisi d’après « ${k[0]} ».` : 'Tempo : aucune indication trouvée, ♩ = 100 par défaut.');
  }
  return out.filter((t, i) => !i || t.noire !== out[i-1].noire);
}

// ---------- Images ----------
function rendre(mupdf, doc, sys, i) {
  const s = sys[i], sp = s.sp, page = doc.loadPage(s.page), B = page.getBounds();
  const memes = sys.filter(o => o.page === s.page), j = memes.indexOf(s), a = memes[j - 1], b = memes[j + 1];
  const top = s.tous[0].haut, bas = s.tous.at(-1).bas, yT = s.tetes.length ? Math.min(...s.tetes.map(t => t.y)) : top, yBt = s.tetes.length ? Math.max(...s.tetes.map(t => t.y)) : bas;
  let y0 = Math.max(B[1], Math.min(top - 7 * sp, yT - 3 * sp)), y1 = Math.min(B[3], Math.max(bas + 6 * sp, yBt + 3 * sp));
  const k = Math.min(24 / sp, 3400 / (B[2] - B[0]));
  // coupe entre deux systèmes : ligne la moins encrée
  const coupe = (h, b) => {
    const kk = 2, r = [Math.floor(B[0] * kk), Math.floor(h * kk), Math.ceil(B[2] * kk), Math.ceil(b * kk)]; if (r[3] - r[1] < 2) return (h + b) / 2;
    const p = tirer(mupdf, page, r, kk), px = p.getPixels(), st = p.getStride(), H = p.getHeight(), W = p.getWidth(); let best = [1e18, 0];
    for (let y = 0; y < H; y++) { let e = 0; for (let x = 0; x < W; x++) e += 255 - px[y * st + x]; e = e * 1 + Math.abs(y - H / 2) * 40; if (e < best[0]) best = [e, y]; }
    p.destroy(); return (r[1] + best[1] + .5) / kk;
  };
  if (!a) y0 = coupe(Math.max(B[1], y0 - 2 * sp), Math.min(top - 1.5 * sp, yT - sp)); if (!b) y1 = coupe(Math.max(bas + 1.5 * sp, yBt + sp), Math.min(B[3], y1 + 2 * sp));
  if (a) y0 = coupe(a.tetes.length ? Math.max(a.tous.at(-1).bas, ...a.tetes.map(t => Math.min(t.y, top - sp))) : a.tous.at(-1).bas, Math.min(top, yT));
  if (b) y1 = coupe(Math.max(bas, yBt), b.tetes.length ? Math.min(b.tous[0].haut, ...b.tetes.map(t => Math.max(t.y, bas + sp))) : b.tous[0].haut);
  if (a) y0 = Math.max(y0, Math.min(top - 9 * sp, yT - 4 * sp)); if (b) y1 = Math.min(y1, Math.max(bas + 9 * sp, yBt + 4 * sp));
  // La coupe peut frôler une note très haute ou très basse : on garde tout ce qui est à ce système
  const bouts = s.evts.map(e => e.bout).filter(v => v !== undefined); y0 = Math.max(B[1], Math.min(y0, yT - .9 * sp, ...bouts.map(v => v - .4 * sp), ...s.marques.map(m => m.y0))); y1 = Math.min(B[3], Math.max(y1, yBt + .9 * sp, ...bouts.map(v => v + .4 * sp), ...s.marques.map(m => m.y1)));
  const x0 = Math.max(B[0], s.X0 - 7 * sp), x1 = Math.min(B[2], s.X1 + 2 * sp), r = [Math.floor(x0 * k), Math.floor(y0 * k), Math.ceil(x1 * k), Math.ceil(y1 * k)];
  const p = tirer(mupdf, page, r, k); effacerVoisins(p, a ? 1 : 0, b ? 1 : 0, (top - r[1] / k) * k, (bas - r[1] / k) * k);
  // Le 8va d'un système voisin, imprimé tout près, ne doit pas sembler concerner celui-ci
  { const px = p.getPixels(), st = p.getStride(), W = r[2] - r[0], H = r[3] - r[1]; for (const o of [a, b]) for (const m of o?.marques ?? []) if (m.oct) for (let y = Math.max(0, Math.floor(m.y0 * k - r[1])); y < Math.min(H, m.y1 * k - r[1]); y++) if (o === a ? y < (top - .3 * sp) * k - r[1] : y > (bas + .3 * sp) * k - r[1]) { const Y = (y + r[1]) / k, T = s.tetes.filter(q => Math.abs(q.y - Y) < .62 * sp); for (let x = Math.max(0, Math.floor(m.x0 * k - r[0])); x < Math.min(W, m.x1 * k - r[0]); x++) { const X = (x + r[0]) / k; if (!T.some(q => X > q.x - .4 * sp && X < q.x + q.l + .4 * sp)) px[y * st + x] = 255; } } }
  const out = { x: r[0] / k, y: r[1] / k, k, w: r[2] - r[0], h: r[3] - r[1], png: p.asPNG().slice() };
  // profil d'encre (haut et bas) pour placer les noms sans recouvrir la musique
  const px = p.getPixels(), st = p.getStride(), pas = 4, n = Math.ceil(out.w / pas), enc = new Uint8Array(n * Math.ceil(out.h / pas)); out.pas = pas; out.n = n; out.nh = Math.ceil(out.h / pas);
  for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) if (px[y * st + x] < 190) enc[(y / pas | 0) * n + (x / pas | 0)] = 1;
  out.enc = enc; p.destroy(); return out;
}
// Efface les fragments du système voisin qui entrent par le bord haut ou bas de l'image
function effacerVoisins(p, enHaut, enBas, yHaut, yBas) {
  const px = p.getPixels(), st = p.getStride(), W = p.getWidth(), H = p.getHeight(), vu = new Uint8Array(W * H);
  for (const y of [enHaut ? 0 : -1, enBas ? H - 1 : -1]) if (y >= 0) for (let x = 0; x < W; x++) {
    if (px[y * st + x] > 235 || vu[y * W + x]) continue; const pile = [y * W + x], comp = []; vu[pile[0]] = 1; let garde = false;
    while (pile.length) { const q = pile.pop(), qy = q / W | 0, qx = q % W; comp.push(q); if (qy >= yHaut && qy <= yBas) { garde = true; break; } for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = qx + dx, b = qy + dy; if (a < 0 || b < 0 || a >= W || b >= H) continue; const c = b * W + a; if (!vu[c] && px[b * st + a] <= 235) { vu[c] = 1; pile.push(c); } } }
    if (!garde) for (const q of comp) px[(q / W | 0) * st + q % W] = 255;
  }
}
// Nuances imprimées (pp à ff) : { t, v, portee } ; sans portée, la nuance vaut pour les deux mains
function lireNuances(sys, N) {
  const out = []; sys.forEach(s => {
    const { sp, P } = s, L = P.glyphes.filter(g => g.c === 'dyn' && g.y > s.yH - 2 * sp && g.y < s.yB + 2 * sp).sort((a, b) => a.x - b.x), mots = [];
    for (const g of L) { const m = mots.find(m => Math.abs(m.y - g.y) < .4 * sp && g.x - m.x1 > 0 && g.x - m.x1 < 2.1 * sp); if (m) { m.v += g.v; m.x1 = g.x; } else mots.push({ v: g.v, x: g.x, x1: g.x, y: g.y }); }
    for (const m of mots) {
      const v = m.v === 'fp' || m.v === 'sfp' ? 'p' : m.v; if (!/^(p{1,4}|mp|mf|f{1,4})$/.test(v)) continue; const xc = (m.x + m.x1) / 2 + .6 * sp, me = s.mes.filter(o => o.x0 <= xc + sp).at(-1) ?? s.mes[0]; if (!me) continue;
      const e = me.E.filter(o => !o.orn && !o.petit && !o.plein).sort((a, b) => Math.abs(a.x + .6 * sp - xc) - Math.abs(b.x + .6 * sp - xc))[0], k = s.st.findIndex(p => m.y < p.bas), portee = m.y < s.st[0].haut ? 0 : k < 0 ? s.st.length - 1 : undefined; out.push({ t: +((me.T + (e ? e.T : 0)) / N).toFixed(5), v, ...(portee === undefined || s.st.length < 2 ? {} : { portee }) });
    }
  });
  return out.sort((a, b) => a.t - b.t).filter((d, i, L) => !L.slice(0, i).some(o => o.t === d.t && o.v === d.v && o.portee === d.portee));
}
// Doigtés imprimés : un chiffre de 1 à 5 (ou une pile) juste au-dessus ou au-dessous d'une note, qui n'est pas un n-olet
function lireDoigts(notes, sys) {
  sys.forEach((s, is) => {
    const { sp, P } = s, L = notes.filter(n => n.is === is && !n.prec), nolet = m => sys.some(o => o.page === s.page && o.nol.some(k => k.pris && Math.abs(k.xc - (m.x + m.x1) / 2) < .3 * sp && Math.abs(k.y - m.y + .35 * m.t) < .3 * sp));
    const volta = c => P.h.some(h => h.x1 - h.x0 > 3 * sp && c.x > h.x0 && c.x - h.x0 < 3 * sp && c.y > h.y && c.y - h.y < 3 * sp && P.v.some(v => Math.abs(v.x - h.x0) < .4 * sp && Math.abs(v.y0 - h.y) < .5 * sp));
    const C = [...P.mots.filter(m => /^[1-5]$/.test(m.s) && m.t < 3 * sp && !nolet(m)).map(m => ({ v: +m.s, x: (m.x + m.x1) / 2, y: m.y - .35 * m.t, mot: true })), ...P.glyphes.filter(g => g.c === 'doigt' || g.c === 'fois' && g.t < 3 * sp).map(g => ({ v: g.v, x: g.x + .25 * g.t * .6 + .1 * sp, y: g.y - .4 * sp })).filter(c => c.v > 0 && c.v < 6)].filter(c => c.y > s.yH - 2 * sp && c.y < s.yB + 2 * sp && !volta(c) && !(c.mot && c.v === 3 && notes.some(n => n.e.tup?.n === 3 && sys[n.is].page === s.page && Math.abs(n.x - c.x) < 2.5 * sp && Math.abs(n.y - c.y) < 9 * sp)));
    if (!C.length) return; const piles = new Map();
    const col = new Map(); for (const n of L) { const k = n.st + '|' + n.d + '|' + (n.e.orn ? 1 : 0); (col.get(k) ?? col.set(k, []).get(k)).push(n); }
    for (const c of C) {
      let best = null; for (const G of col.values()) {
        const x = G.reduce((a, n) => a + n.x, 0) / G.length, dx = Math.abs(x - c.x) / sp; if (dx > .95) continue; const p = s.st[G[0].st], Y = [...G.map(n => n.y), ...G.map(n => n.e.bout).filter(Number.isFinite)], h = Math.min(...Y), b = Math.max(...Y);
        const sur = c.y < Math.min(...G.map(n => n.y)), dy = sur ? Math.max(0, Math.min(h, p.haut) - c.y) : c.y - Math.max(...G.map(n => n.y)) < 0 ? 99 * sp : Math.max(0, c.y - Math.max(b, p.bas)), k = dx + dy / sp; if (dy < 5.5 * sp && (!best || k < best.k)) best = { k, G, sur };
      }
      if (best) { const o = piles.get(best.G) ?? { h: [], b: [] }; o[best.sur ? 'h' : 'b'].push(c); piles.set(best.G, o); }
    }
    for (const [G, o] of piles) {
      const N = [...G].sort((a, b) => a.y - b.y), pose = (Q, F) => { if (new Set(F).size === F.length) Q.forEach((n, i) => { n.imprime ??= F[i]; }); };
      for (const [q, sur] of [[o.h, true], [o.b, false]]) { const F = q.sort((a, b) => a.y - b.y).map(c => c.v); if (F.length === 1 && N.length > 1 && (F[0] === 1 || F[0] === 5)) { pose([N[0].st === (F[0] === 1 ? 1 : 0) ? N[0] : N.at(-1)], F); continue; } if (F.length && F.length <= N.length) pose(sur ? N.slice(0, F.length) : N.slice(-F.length), F); }
    }
  });
}
function tirer(mupdf, page, r, k) {
  const p = new mupdf.Pixmap(mupdf.ColorSpace.DeviceGray, r, false); p.clear(255);
  const d = new mupdf.DrawDevice(mupdf.Matrix.identity, p); page.run(d, mupdf.Matrix.scale(k, k)); d.close(); return p;
}
function placerNoms(notes, sys, imgs, S) {
  sys.forEach((s, is) => {
    const im = imgs[is], u = s.sp * im.k, h = 1.55 * u, H = im.nh, n = im.n; let margeH = 0, margeB = 0;
    const occ = new Set(im.enc.reduce((a, v, i) => (v && a.push(i), a), []).map(i => (i / n | 0) * 100000 + i % n));
    const libre = (x0, x1, y0, y1) => { for (let y = Math.floor(y0 / im.pas); y <= Math.floor((y1 - .01) / im.pas); y++) for (let x = Math.max(0, Math.floor(x0 / im.pas)); x <= Math.floor(x1 / im.pas); x++) if (occ.has(y * 100000 + x)) return false; return true; };
    const prend = (x0, x1, y0, y1) => { for (let y = Math.floor(y0 / im.pas); y <= Math.floor((y1 - .01) / im.pas); y++) for (let x = Math.floor(x0 / im.pas); x <= Math.floor(x1 / im.pas); x++) occ.add(y * 100000 + x); };
    for (const st of s.st.map((_, i) => i)) {
      const G = new Map(); for (const q of notes) if (q.systeme === is && q.portee === st && !q.liee) { const k = q.debut + '|' + (q.ornement ? 1 : 0); (G.get(k) ?? G.set(k, []).get(k)).push(q); }
      const haut = st === 0, bord = haut ? S[is].portees[0][0] : S[is].portees[st][1];
      for (const g of [...G.values()].sort((a, b) => a[0].x - b[0].x)) {
        const vus = new Map(); for (const q of g.sort((a, b) => b.midi - a.midi)) if (!vus.has(q.midi)) vus.set(q.midi, q); const L = [...vus.values()];
        const lg = Math.max(...L.map(q => largeur(q.nom))) * u, xc = L.reduce((a, q) => a + q.x, 0) / L.length, x0 = xc - lg / 2, x1 = xc + lg / 2, ht = h * L.length;
        let y = haut ? Math.min(bord, ...L.map(q => q.y - .6 * u)) - ht - .35 * u : Math.max(bord, ...L.map(q => q.y + .6 * u)) + .35 * u;
        for (let i = 0; i < 400 && !libre(x0, x1, y, y + ht); i++) y += haut ? -im.pas : im.pas;
        prend(x0, x1, y, y + ht); margeH = Math.max(margeH, -y); margeB = Math.max(margeB, y + ht - im.h);
        L.forEach((q, i) => { q.nx = +xc.toFixed(1); q.ny = +(y + (i + .5) * h).toFixed(1); });
      }
    }
    S[is].margeHaut = Math.ceil(margeH + (margeH ? .3 * u : 0)); S[is].margeBas = Math.ceil(margeB + (margeB ? .3 * u : 0));
    S[is].margesDoigts = placerDoigts(notes.filter(q => q.systeme === is), S[is], libre, prend, im.pas);
  });
}
const largeur = t => { let l = .2; for (const c of t) l += c === '♯' || c === '♭' ? .8 : c === 'i' || c === 'l' ? .4 : /[A-Z]/.test(c) ? 1.0 : .8; return l; };
