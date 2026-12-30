// Dessin de portées en SVG, unité : l'interligne. Sert aux cours, aux exercices et aux PDF.
// Notation : "do4-4 fa#4-8. do4+mi4+sol4-2 s-4 | ..."  altérations : # b n x (double dièse)  durée 1, 2, 4, 8, 16 (0 : tête seule), points, t triolet (avant le point), puis ~ lié, ! piqué, > accent, ^ point d'orgue, =étiquette
// Autres signes : | || |: :|   @mf nuance   ( ) liaison d'expression   [8 8] octave supérieure
import { GLYPHES } from './glyphes.js';
export const NOMS = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'], DEMI = [0, 2, 4, 5, 7, 9, 11], SIGNE = { '-1': '♭', 0: '', 1: '♯', 2: '♯♯' };
const IDX = { do: 0, 're': 1, 'ré': 1, mi: 2, fa: 3, sol: 4, la: 5, si: 6 }, BASE = { sol: 30, fa: 18, rythme: 30 }; // hauteur diatonique de la ligne du bas
export const midi = (dia, alt = 0) => 12 * (Math.floor(dia / 7) + 1) + DEMI[(dia % 7 + 7) % 7] + alt;
export const nomDe = (dia, alt = 0) => NOMS[(dia % 7 + 7) % 7] + (SIGNE[alt] ?? '');
const CLEARM = { 1: [8, 5, 9, 6, 3, 7, 4], '-1': [4, 7, 3, 6, 2, 5, 1] };
export const ORDRE = { 1: [3, 0, 4, 1, 5, 2, 6], '-1': [6, 2, 5, 1, 4, 0, 3] };
export const altArmure = (n, dia) => ORDRE[Math.sign(n) || 1].slice(0, Math.abs(n)).includes((dia % 7 + 7) % 7) ? Math.sign(n) : 0;

export function lire(texte) {
  const E = [], barres = []; let t = 0, dyn = null, m0 = 0, lie = false, oct = null; const arcs = [], octaves = [];
  for (const k of texte.trim().split(/\s+/)) {
    if (/^(\||\|\||\|:|:\|)$/.test(k)) { barres.push({ t, type: k }); m0 = t; continue; }
    if (k[0] === '@') { dyn = k.slice(1); continue; } if (k === '(') { arcs.push([E.length]); continue; } if (k === ')') { arcs.at(-1).push(E.length - 1); continue; } if (k === '[8') { oct = E.length; continue; } if (k === '8]') { octaves.push([oct, E.length - 1]); oct = null; continue; }
    const r = k.match(/^(.+?)-(16|[01248])(t?)(\.?)([~!>^]*)(?:=(.*))?$/); if (!r) throw new Error('Notation inconnue : ' + k);
    const v = +r[2], e = { i: E.length, t, tm: t - m0, v, tri: !!r[3], pt: !!r[4], d: (v ? 4 / v : 1) * (r[4] ? 1.5 : 1) * (r[3] ? 2 / 3 : 1), lie: r[5].includes('~'), pique: r[5].includes('!'), accent: r[5].includes('>'), orgue: r[5].includes('^'), etiq: r[6]?.replace(/_/g, ' '), dyn, suite: lie };
    dyn = null; e.notes = r[1] === 's' ? [] : r[1].split('+').map(q => { const s = q.match(/^(do|r[ée]|mi|fa|sol|la|si)([#bnx]?)(\d)$/); if (!s) throw new Error('Note inconnue : ' + q); return { dia: +s[3] * 7 + IDX[s[1]], sig: s[2], alt: { '#': 1, b: -1, x: 2 }[s[2]] ?? 0 }; }).sort((a, b) => a.dia - b.dia);
    lie = e.lie; E.push(e); t += e.d;
  }
  return { E, barres, fin: t, arcs, octaves };
}
const g = (n, x, y, k = 1) => `<path d="${GLYPHES[n]}" transform="translate(${x.toFixed(2)} ${y.toFixed(2)})${k !== 1 ? ` scale(${k})` : ''}"/>`;
const L = (x, y, X, Y, e) => `<path d="M${x.toFixed(2)} ${y.toFixed(2)}L${X.toFixed(2)} ${Y.toFixed(2)}" stroke="currentColor" stroke-width="${e}" fill="none"/>`;

export function dessiner(o) { // {haut, bas, cle, armure, mesure, noms, esp, u, titre}
  const deux = !!(o.haut && o.bas), voix = (deux ? [o.haut, o.bas] : [o.haut ?? o.bas]).map(lire), cles = deux ? ['sol', 'fa'] : [o.cle ?? (o.bas ? 'fa' : 'sol')], ryt = cles[0] === 'rythme', arm = o.armure ?? 0;
  const [mn, md] = (o.mesure ?? '4/4').split('/').map(Number), temps = md === 8 ? 1.5 : 1, H = deux ? 10 : 0; let S = '', yMin = -1, yMax = H + 5, x = ryt ? .3 : .8;
  const etendre = (a, b = a) => { yMin = Math.min(yMin, a); yMax = Math.max(yMax, b); };
  const yDe = (i, dia) => i * H + 4 - (dia - BASE[cles[i]]) / 2;
  // clé, armure, chiffrage
  if (!ryt) { cles.forEach((c, i) => { S += c === 'sol' ? g('cleSol', x, i * H + 3) : g('cleFa', x, i * H + 1); if (c === 'sol') etendre(i * H - 1.6, i * H + 5.8); }); x += 3.3; }
  if (arm) { const s = Math.sign(arm); for (let k = 0; k < Math.abs(arm); k++) { cles.forEach((c, i) => { S += g(s > 0 ? 'd' : 'b', x, i * H + 4 - (CLEARM[s][k] - (c === 'fa' ? 2 : 0)) / 2); }); x += s > 0 ? 1.05 : .95; } x += .5; }
  if (o.mesure) { cles.forEach((_, i) => { S += [...`${mn}`].map((c, k) => g('c' + c, x + k * 1.6, i * H + 1)).join('') + [...`${md}`].map((c, k) => g('c' + c, x + k * 1.6, i * H + 3)).join(''); }); x += `${mn}`.length * 1.6 + 1; }
  x += .5;
  // colonnes : une abscisse par instant, commune aux deux portées
  const inst = [...new Set(voix.flatMap(v => [...v.E.map(e => e.t), ...v.barres.map(b => b.t)]).map(t => +t.toFixed(4)))].sort((a, b) => a - b), col = new Map(), bar = new Map(), esp = o.esp ?? 1;
  const lab = e => e.etiq ?? (o.noms && e.notes.length && !e.suite ? e.notes.map(n => nomDe(n.dia, n.sig === 'n' ? 0 : n.alt || (n.sig ? 0 : altArmure(arm, n.dia)))).reverse().join('/') : ''), larg = e => o.noms && !e.etiq && e.notes.length > 1 ? 2.4 : [...lab(e)].length * .8 + .5;
  inst.forEach((t, k) => {
    const T = q => Math.abs(q.t - t) < 1e-3, b = voix.flatMap(v => v.barres.filter(T))[0], ev = voix.flatMap(v => v.E.filter(T)), suiv = inst[k + 1];
    if (b) { x += k ? .5 : 0; bar.set(t, { x, type: b.type }); x += b.type === '|:' ? 2.4 : 1.4; }
    if (ev.some(e => e.notes.some(n => n.sig))) x += 1.1; const w = Math.max(0, ...ev.map(larg)); if (ev.length) { x += Math.max(0, w / 2 - 1.1); col.set(t, x); x += Math.max((1.9 + 2 * Math.sqrt((suiv ?? t + 1) - t)) * esp, w / 2 + .9 + (ev.some(e => e.pt) ? .4 : 0)); }
  });
  const fini = [...bar.values()].at(-1), W = fini && Math.abs(inst.at(-1) - [...bar.keys()].at(-1)) < 1e-3 ? fini.x + (fini.type === '||' || fini.type === ':|' ? .5 : .08) : x;
  const X = t => col.get(+t.toFixed(4));
  // lignes et barres
  let fond = ''; cles.forEach((_, i) => { for (let k = 0; k < 5; k++) if (!ryt || k === 2) fond += L(0, i * H + k, W, i * H + k, .11); });
  const y0 = ryt ? 1 : 0, y1 = ryt ? 3 : deux ? H + 4 : 4; if (deux) { fond += L(.06, 0, .06, y1, .16) + `<path d="${GLYPHES.accolade}" transform="translate(-1.5 ${y1}) scale(${y1 / 4 * .8} ${y1 / 4})"/>`; }
  for (const { x: b, type } of bar.values()) {
    if (type === '|') { fond += L(b, y0, b, y1, .16); continue; } const epais = q => L(q, y0, q, y1, .5), pts = q => cles.map((_, i) => g('point', q, i * H + 1.5) + g('point', q, i * H + 2.5)).join('');
    if (type === '||') fond += L(b - .45, y0, b - .45, y1, .16) + epais(b + .25); if (type === ':|') fond += pts(b - 1.05) + L(b - .45, y0, b - .45, y1, .16) + epais(b + .25); if (type === '|:') fond += epais(b + .25) + L(b + .95, y0, b + .95, y1, .16) + pts(b + 1.3);
  }
  // événements
  voix.forEach((v, i) => {
    const m = i * H + 2, P = new Map(), corps = v.E.map(() => ''), pos = e => e.notes.map(n => ryt ? m : yDe(i, n.dia));
    for (const e of v.E) { if (!e.notes.length) continue; const Y = pos(e), h = Math.min(...Y), b = Math.max(...Y); P.set(e, { h, b, sens: ryt ? 1 : (h + b) / 2 <= m ? -1 : 1 }); } // sens 1 : hampe vers le haut
    const grp = []; for (const e of v.E) { if (e.v < 8 || !e.notes.length) continue; const G = grp.at(-1), p = G?.at(-1); if (p && p.i === e.i - 1 && Math.floor(p.tm / temps + 1e-6) === Math.floor(e.tm / temps + 1e-6) && e.tm > p.tm && e.tri === p.tri) G.push(e); else grp.push([e]); }
    const lies = new Map();
    for (const G of grp) if (G.length > 1) {
      const q = G.map(e => P.get(e)), h = Math.min(...q.map(a => a.h)), b = Math.max(...q.map(a => a.b)), s = ryt || (h + b) / 2 > m ? 1 : -1, xs = G.map(e => X(e.t) + (s > 0 ? 1.12 : .06)), ref = q.map(a => (s > 0 ? a.h : a.b)), pente = Math.max(-.9, Math.min(.9, (ref.at(-1) - ref[0]) * .4)) / (xs.at(-1) - xs[0]);
      let y = s > 0 ? Math.min(...ref.map((r, k) => r - 3.1 - pente * (xs[k] - xs[0]))) : Math.max(...ref.map((r, k) => r + 3.1 - pente * (xs[k] - xs[0]))); const yA = k => y + pente * (xs[k] - xs[0]), poutre = (a, b, d) => { const f = q => y + pente * (q - xs[0]) + s * d; return `<path d="M${a.toFixed(2)} ${f(a).toFixed(2)}L${b.toFixed(2)} ${f(b).toFixed(2)}v${s * .5}L${a.toFixed(2)} ${(f(a) + s * .5).toFixed(2)}Z"/>`; };
      let c = poutre(xs[0] - .06, xs.at(-1) + .06, 0); G.forEach((e, k) => { q[k].sens = s; lies.set(e, yA(k)); if (e.v === 16) { if (G[k + 1]?.v === 16) c += poutre(xs[k] - .06, xs[k + 1] + .06, .75); else if (G[k - 1]?.v !== 16) c += k ? poutre(xs[k] - 1.1, xs[k] + .06, .75) : poutre(xs[k], xs[k] + 1.1, .75); } }); corps[G[0].i] += `<g class="poutre">${c}</g>`;
      if (G[0].tri) { const xc = (xs[0] + xs.at(-1)) / 2, yc = y + pente * (xc - xs[0]) + (s > 0 ? -.55 : 1.75); S += `<text x="${xc.toFixed(2)}" y="${yc.toFixed(2)}" class="trois">3</text>`; etendre(yc - 1.4, yc + .3); }
    }
    for (const e of v.E) {
      const x = X(e.t), a = P.get(e); let c = '';
      if (!a) { const y = i * H + (e.v === 1 ? 1 : 2); c += g('s' + (e.v || 4), x, y); if (e.pt) c += g('point', x + 1.6, m - .5); if (e.v <= 2 && ryt) c += L(x - .4, y, x + 1.6, y, .13); }
      else {
        const T = { 1: 'ronde', 2: 'blanche' }[e.v] ?? 'noire', lt = e.v === 1 ? 1.69 : 1.18, Y = pos(e);
        e.notes.forEach((n, k) => { const y = Y[k], dec = k && n.dia - e.notes[k - 1].dia === 1 && a.sens > 0 ? 1.12 : 0; c += g(T, x + dec, y); if (n.sig === 'x') c += L(x - 1.25, y - .4, x - .45, y + .4, .2) + L(x - 1.25, y + .4, x - .45, y - .4, .2); else if (n.sig) c += g({ '#': 'd', b: 'b', n: 'n' }[n.sig], x - (n.sig === 'b' ? 1.1 : 1.25), y); if (e.pt) c += g('point', x + lt + (e.v >= 8 && !lies.has(e) && a.sens > 0 ? 1.05 : .35), y % 1 === 0 ? y - .5 : y); });
        if (!ryt) { for (let l = i * H - 1; l >= a.h - .01; l--) c += L(x - .4, l, x + lt + .4, l, .16); for (let l = i * H + 5; l <= a.b + .01; l++) c += L(x - .4, l, x + lt + .4, l, .16); }
        let bout = a.sens > 0 ? a.h : a.b;
        if (e.v >= 2) { const xh = x + (a.sens > 0 ? 1.12 : .06); bout = lies.get(e) ?? (a.sens > 0 ? Math.min(a.h - 3.4, ryt ? 9 : m) : Math.max(a.b + 3.4, m)); c += L(xh, a.sens > 0 ? a.b - .17 : a.h + .17, xh, bout, .12); if (e.v >= 8 && !lies.has(e)) c += g((e.v === 16 ? 'dcro' : 'cro') + (a.sens > 0 ? 'H' : 'B'), xh - .06, bout); }
        const cote = a.sens > 0 ? a.b + 1.1 : a.h - 1.1; if (e.pique) c += g('staccato', x + .42, cote); if (e.accent) c += g('accent', x - .1, a.sens > 0 ? cote + .9 : cote); if (e.orgue) { const y = Math.min(i * H - 1, Math.min(a.h, bout) - .8); c += g('orgue', x - .6, y); etendre(y - 1.4); }
        etendre(Math.min(a.h - .7, bout - .3), Math.max(a.b + .7 + (e.accent ? 1.3 : 0), bout + .3));
      }
      corps[e.i] += c; e.x = x;
    }
    S += v.E.map(e => `<g class="ev" data-i="${e.i}" data-v="${i}">${corps[e.i]}</g>`).join('');
    // liaisons
    const arc = (A, B, tie) => { const a = P.get(A), b = P.get(B), haut = tie ? a.sens < 0 : Math.max(...v.E.slice(A.i, B.i + 1).map(e => P.get(e)?.sens ?? 0)) < 0 || a.sens < 0, s = haut ? -1 : 1, x0 = A.x + (tie ? 1.25 : .6), x1 = B.x + (tie ? -.1 : .6), ent = v.E.slice(A.i, B.i + 1).map(e => P.get(e)).filter(Boolean), y = haut ? Math.min(...ent.map(q => q.h)) - .75 : Math.max(...ent.map(q => q.b)) + .75, Y0 = tie ? (haut ? a.h : a.b) + s * .5 : haut ? a.h - .75 : a.b + .75, Y1 = tie ? Y0 : haut ? b.h - .75 : b.b + .75, c = y + s * (tie ? .55 : 1.2); etendre(c, c); return `<path d="M${x0.toFixed(2)} ${Y0}C${(x0 + (x1 - x0) * .25).toFixed(2)} ${c} ${(x0 + (x1 - x0) * .75).toFixed(2)} ${c} ${x1.toFixed(2)} ${Y1}C${(x0 + (x1 - x0) * .75).toFixed(2)} ${c + s * .22} ${(x0 + (x1 - x0) * .25).toFixed(2)} ${c + s * .22} ${x0.toFixed(2)} ${Y0}Z"/>`; };
    for (const e of v.E) if (e.lie && v.E[e.i + 1]) S += arc(e, v.E[e.i + 1], true); for (const [a, b] of v.arcs) S += arc(v.E[a], v.E[b], false);
    for (const [a, b] of v.octaves) { const y = Math.min(yMin, i * H - 2) - .6; etendre(y - 1.4); S += g('ottava', v.E[a].x - .3, y) + `<path d="M${v.E[a].x + 2.9} ${y - .9}H${v.E[b].x + 1.6}v1" stroke="currentColor" stroke-width=".13" stroke-dasharray=".5 .35" fill="none"/>`; }
  });
  // étiquettes et nuances
  const txt = (x, y, s, c) => `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" class="${c}">${s}</text>`, haut0 = yMin, bas0 = yMax; let hN = 0;
  const nu = voix.flatMap(v => v.E).filter(e => e.dyn); if (nu.length) { const y = deux ? 7.3 : bas0 + 1.6; for (const e of nu) S += g(e.dyn, e.x - .2, y); if (!deux) { etendre(y + .8); hN = 2.2; } }
  voix.forEach((v, i) => { for (const e of v.E) { const s = lab(e); if (!s) continue; const L = s.split('/'), h = deux && !i; L.forEach((q, k) => { const y = h ? haut0 - .5 - (L.length - 1 - k) * 1.8 : bas0 + hN + 1.6 + k * 1.8; etendre(y - 1.4, y + .5); S += /^[.…]+$/.test(q) ? `<path d="M${(e.x - .75).toFixed(2)} ${y + .2}h2.7" stroke="#5a656c" stroke-width=".1"/>` : txt(e.x + .6, y, q, 'etiq' + (cles[i] === 'fa' ? ' fa' : '')); }); } });
  const gauche = deux ? -1.8 : -.1, w = W - gauche + .2, h = yMax - yMin + .8, u = o.u ?? 8;
  return `<svg class="musique" viewBox="${gauche} ${(yMin - .4).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}" style="width:${(w * u).toFixed(0)}px" role="img" aria-label="${o.titre ?? 'Portée musicale'}" fill="currentColor">${fond}${S}</svg>`;
}

// Petit clavier dessiné. marques : {midi: 'texte'}, ton : {midi: 'p0' | 'p1' | 'm'}
export function dessinerClavier({ de = 48, a = 72, marques = {}, ton = {}, u = 8 }) {
  const N = [1, 3, 6, 8, 10], l = 2.6, H = 11; let b = 0, B = '', K = '';
  for (let m = de; m <= a; m++) { const c = ton[m] ?? (marques[m] !== undefined ? 'm' : ''); if (N.includes(m % 12)) { const x = b * l - .8; K += `<rect x="${x.toFixed(2)}" y="0" width="1.6" height="6.8" rx=".2" class="tn ${c}"/>` + (marques[m] ? marques[m].split(' ').map((s, i, L) => `<text x="${(x + .8).toFixed(2)}" y="${6.1 - (L.length - 1 - i) * 1.1}" class="mn">${s}</text>`).join('') : ''); } else { B += `<rect x="${(b * l).toFixed(2)}" y="0" width="${l}" height="${H}" rx=".25" class="tb ${c}"/>` + (marques[m] ? `<text x="${(b * l + l / 2).toFixed(2)}" y="${H - 1}" class="mb ${c}">${marques[m]}</text>` : ''); b++; } }
  return `<svg class="mini-clavier" viewBox="-.1 -.1 ${b * l + .2} ${H + .2}" style="width:${(b * l * u).toFixed(0)}px" role="img" aria-label="Clavier">${B}${K}</svg>`;
}
