// Lecture brute d'une page PDF avec MuPDF : glyphes musicaux, traits, polygones, courbes, texte.
const CHIFFRES = ['zero','one','two','three','four','five','six','seven','eight','nine'];

// ---- Table des noms de glyphes d'une police CFF (Emmentaler n'a pas d'Unicode dans le PDF) ----
function nomsCFF(b) {
  if (b[0] === 0x4f && b[1] === 0x54) { // conteneur OpenType : on cherche la table « CFF »
    const n = b[4] << 8 | b[5];
    for (let i = 0; i < n; i++) {
      const o = 12 + 16 * i;
      if (String.fromCharCode(b[o], b[o+1], b[o+2]) === 'CFF' && b[o+3] === 32) {
        const off = (b[o+8] << 24 | b[o+9] << 16 | b[o+10] << 8 | b[o+11]) >>> 0;
        return nomsCFF(b.subarray(off));
      }
    }
    return null;
  }
  const index = p => {
    const n = b[p] << 8 | b[p+1]; if (!n) return { n: 0, fin: p + 2, at: () => [0, 0] };
    const s = b[p+2], off = i => { let v = 0; for (let k = 0; k < s; k++) v = v * 256 + b[p + 3 + i * s + k]; return v; };
    const base = p + 2 + (n + 1) * s;
    return { n, fin: base + off(n), at: i => [base + off(i), base + off(i + 1)] };
  };
  const noms = index(b[2]), top = index(noms.fin), str = index(top.fin);
  let [p, fin] = top.at(0), pile = [], charset = 0, cs = 0;
  while (p < fin) {
    const c = b[p++];
    if (c === 28) { pile.push((b[p] << 8 | b[p+1]) << 16 >> 16); p += 2; }
    else if (c === 29) { pile.push(b[p] << 24 | b[p+1] << 16 | b[p+2] << 8 | b[p+3]); p += 4; }
    else if (c === 30) { while ((b[p] & 15) !== 15 && (b[p] >> 4) !== 15) p++; p++; pile.push(0); }
    else if (c >= 32 && c <= 246) pile.push(c - 139);
    else if (c >= 247 && c <= 250) pile.push((c - 247) * 256 + b[p++] + 108);
    else if (c >= 251 && c <= 254) pile.push(-(c - 251) * 256 - b[p++] - 108);
    else {
      if (c === 12) { if (b[p++] === 30) return null; } // police CID : pas de noms
      else if (c === 15) charset = pile.at(-1);
      else if (c === 17) cs = pile.at(-1);
      pile = [];
    }
  }
  const n = index(cs).n, out = ['.notdef'];
  if (charset < 3) return null;
  const nom = sid => {
    if (sid >= 391) { const [a, z] = str.at(sid - 391); return String.fromCharCode(...b.subarray(a, z)); }
    return sid >= 17 && sid <= 26 ? CHIFFRES[sid - 17] : 'sid' + sid;
  };
  p = charset; const f = b[p++];
  while (out.length < n) {
    let s = b[p] << 8 | b[p+1]; p += 2;
    if (f === 0) out.push(nom(s));
    else { let r = b[p++]; if (f === 2) r = r << 8 | b[p++]; for (let k = 0; k <= r && out.length < n; k++) out.push(nom(s++)); }
  }
  return out;
}

const cache = new WeakMap();
function polices(doc, page) {
  let vus = cache.get(doc); if (!vus) cache.set(doc, vus = new Map());
  const res = {}; const faits = new Set();
  const visite = (r, prof) => {
    if (!r || r.isNull() || prof > 5) return;
    const f = r.get('Font');
    if (f && !f.isNull()) f.forEach(v => {
      try {
        const num = v.isIndirect() ? v.asIndirect() : -1;
        let noms = num >= 0 ? vus.get(num) : undefined;
        const base = v.get('BaseFont').asName().replace(/^[A-Z]{6}\+/, '');
        if (noms === undefined) {
          noms = null;
          const ff = v.get('FontDescriptor', 'FontFile3');
          if (ff && !ff.isNull()) noms = nomsCFF(ff.readStream().asUint8Array());
          if (num >= 0) vus.set(num, noms);
        }
        if (noms) (res[base] ??= []).includes(noms) || res[base].push(noms);
      } catch { /* police illisible : on se rabat sur l'Unicode */ }
    });
    const x = r.get('XObject');
    if (x && !x.isNull()) x.forEach(v => {
      const k = v.isIndirect() ? v.asIndirect() : -1; if (faits.has(k)) return; faits.add(k);
      try { if (v.get('Subtype').asName() === 'Form') visite(v.get('Resources'), prof + 1); } catch { /* */ }
    });
  };
  try { visite(page.getObject().getInheritable('Resources'), 0); } catch { /* */ }
  return res;
}

// ---- Classement des glyphes : {c: catégorie, v: valeur} ----
const T = (c, v) => ({ c, v });
const SMUFL = new Map([
  [0xE0A0, T('tete', 8)], [0xE0A1, T('tete', 8)], [0xE0A2, T('tete', 4)], [0xE0A3, T('tete', 2)], [0xE0A4, T('tete', 1)],
  [0xE0A7, T('tete', 4)], [0xE0A8, T('tete', 2)], [0xE0A9, T('tete', 1)], [0xE0D8, T('tete', 4)], [0xE0D9, T('tete', 2)], [0xE0DB, T('tete', 1)],
  [0xE050, T('cle', 'G0')], [0xE051, T('cle', 'G-2')], [0xE052, T('cle', 'G-1')], [0xE053, T('cle', 'G1')], [0xE054, T('cle', 'G2')], [0xE07A, T('cle', 'G0')],
  [0xE05C, T('cle', 'C0')], [0xE05D, T('cle', 'C-1')], [0xE07B, T('cle', 'C0')],
  [0xE062, T('cle', 'F0')], [0xE063, T('cle', 'F-2')], [0xE064, T('cle', 'F-1')], [0xE065, T('cle', 'F1')], [0xE066, T('cle', 'F2')], [0xE07C, T('cle', 'F0')],
  [0xE260, T('alt', -1)], [0xE261, T('alt', 0)], [0xE262, T('alt', 1)], [0xE263, T('alt', 2)], [0xE264, T('alt', -2)],
  [0xE08A, T('mes', 'C')], [0xE08B, T('mes', 'C|')], [0xE1E7, T('point')],
  [0xE510, T('oct', '8')], [0xE511, T('oct', '8va')], [0xE512, T('oct', '8vb')], [0xE513, T('oct', '8vb')], [0xE514, T('oct', '15')], [0xE515, T('oct', '15ma')], [0xE516, T('oct', '15mb')], [0xE51C, T('oct', '8vb')], [0xE51D, T('oct', '15mb')],
  [0xECA2, T('metro', 4)], [0xECA3, T('metro', 2)], [0xECA5, T('metro', 1)], [0xECA7, T('metro', .5)], [0xECA9, T('metro', .25)], [0xECB7, T('mpoint')],
  [0xE1D2, T('metro', 4)], [0xE1D3, T('metro', 2)], [0xE1D5, T('metro', 1)], [0xE1D7, T('metro', .5)], [0xE1D9, T('metro', .25)],
  [0xE4E2, T('sil', 8)], [0xE4E3, T('sil', 4)], [0xE4E4, T('sil', 2)], [0xE4F4, T('sil', 4)], [0xE4F5, T('sil', 2)],
  [0xE4EE, T('multi')], [0xE043, T('reprise', 2)], [0xE044, T('reprise', 1)], [0xE047, T('nav', 'segno')], [0xE04A, T('nav', 'segno')], [0xE048, T('nav', 'coda')], [0xE049, T('nav', 'coda')],
]);
for (let i = 0; i < 10; i++) { SMUFL.set(0xE080 + i, T('chiffre', i)); SMUFL.set(0xE880 + i, T('nolet', i)); }
for (let i = 1; i < 6; i++) for (const b of [0xED10, 0xED80]) SMUFL.set(b + i, T('doigt', i)); // doigtés imprimés
for (const [u, v] of [[0xE520, 'p'], [0xE521, 'm'], [0xE522, 'f'], [0xE523, 'r'], [0xE524, 's'], [0xE525, 'z'], [0xE529, 'pppp'], [0xE52A, 'ppp'], [0xE52B, 'pp'], [0xE52C, 'mp'], [0xE52D, 'mf'], [0xE52E, 'pf'], [0xE52F, 'ff'], [0xE530, 'fff'], [0xE531, 'ffff'], [0xE534, 'fp'], [0xE535, 'fz'], [0xE536, 'sf'], [0xE537, 'sfp'], [0xE539, 'sfz'], [0xE53B, 'sffz'], [0xE53C, 'rf'], [0xE53D, 'rfz']]) SMUFL.set(u, T('dyn', v)); // nuances
for (let i = 0; i < 6; i++) { SMUFL.set(0xE4E5 + i, T('sil', 1 / 2 ** i)); }
for (let i = 0; i < 5; i++) { SMUFL.set(0xE240 + 2 * i, T('crochet', i + 1)); SMUFL.set(0xE241 + 2 * i, T('crochet', i + 1)); }
// Anciennes polices (Petrucci, Maestro, Opus…) : disposition « Sonata », codes Mac et WinAnsi.
const SONATA = new Map();
for (const [s, t] of [['\u0153\u00CF', T('tete', 1)], ['\u02D9\u00FA', T('tete', 2)], ['w', T('tete', 4)], ['W', T('tete', 8)], ['&', T('cle', 'G0')], ['?', T('cle', 'F0')], ['B', T('cle', 'C0')], ['V', T('cle', 'G-1')],
  ['#', T('alt', 1)], ['b', T('alt', -1)], ['n', T('alt', 0)], ['\u2039\u00DC', T('alt', 2)], ['\u222B\u00BA', T('alt', -2)], ['\u2211\u00B7', T('sil', 4)], ['\u00D3\u00EE', T('sil', 2)], ['\u0152\u00CE', T('sil', 1)],
  ['\u2030\u00E4', T('sil', .5)], ['\u2248\u00C5', T('sil', .25)], ['\u00AE\u00A8', T('sil', .125)], ['jJ', T('crochet', 1)], ['rR', T('crochet', 2)], ['.', T('point')], ['p', T('dyn', 'p')], ['f', T('dyn', 'f')], ['P', T('dyn', 'mp')], ['F', T('dyn', 'mf')], ['c', T('mes', 'C')], ['C', T('mes', 'C|')]])
  for (const c of s) SONATA.set(c.codePointAt(0), t);
for (let i = 0; i < 10; i++) SONATA.set(48 + i, T('chiffre', i));
const RE_SONATA = /opus(?!.*text)|maestro(?!.*(text|times))|petrucci|sonata|engraver(?!.*text)|helsinki(?!.*text)|inkpen2(?!.*(text|script))|reprise(?!.*(text|title|stamp|script))/i;
const EMM = /^(noteheads|rests|flags|accidentals|clefs|timesig|dots|scripts|brace|fattened|pedal)/;

function classer(nom, u, police) {
  if (nom) {
    let m;
    if ((m = /^noteheads\.[sud](M1|0|1|2)/.exec(nom))) return T('tete', { M1: 8, 0: 4, 1: 2, 2: 1 }[m[1]]);
    if ((m = /^rests\.(M?\d)/.exec(nom))) return m[1][0] === 'M' ? T('sil', m[1] === 'M1' ? 8 : 16) : T('sil', 4 / 2 ** +m[1]);
    if ((m = /^flags\.[ud](\d)/.exec(nom))) return T('crochet', +m[1] - 2);
    if ((m = /^accidentals\.(sharp|flat|natural|doublesharp|flatflat)$/.exec(nom))) return T('alt', { sharp: 1, flat: -1, natural: 0, doublesharp: 2, flatflat: -2 }[m[1]]);
    if ((m = /^clefs\.([GFC])(_change)?$/.exec(nom))) return T('cle', m[1] + '0');
    if (nom === 'timesig.C44') return T('mes', 'C'); if (nom === 'timesig.C22') return T('mes', 'C|');
    if (nom === 'dots.dot') return T('point');
    if ((m = /^scripts\.(var)?(segno|coda)$/.exec(nom))) return T('nav', m[2]);
    if ((m = /^fattened\.(\w+)/.exec(nom)) && CHIFFRES.includes(m[1])) return T('fois', CHIFFRES.indexOf(m[1]));
    if (EMM.test(nom)) return T('autre');
    if (/emmentaler|feta/i.test(police)) { const i = CHIFFRES.indexOf(nom), d = { sid71: 'f', sid78: 'm', sid81: 'p', sid83: 'r', sid84: 's', sid91: 'z' }[nom] ?? (/^[fmprsz]$/.test(nom) ? nom : null); if (d) return T('dyn', d); return i >= 0 ? T('chiffre', i) : T('autre'); }
    if ((m = /^uni(E[0-9A-F]{3})/.exec(nom))) u = parseInt(m[1], 16);
  }
  if (u >= 0xE000 && u <= 0xF3FF) return SMUFL.get(u) ?? T('autre');
  if (RE_SONATA.test(police)) return SONATA.get(u >= 0xF000 ? u - 0xF000 : u) ?? T('autre');
  return null;
}

// ---- Parcours de la page ----
export function lirePage(mupdf, doc, page) {
  const noms = polices(doc, page);
  const P = { glyphes: [], h: [], v: [], obl: [], quads: [], courbes: [], images: 0, polices: new Set(), lettres: [], cadre: page.getBounds() };
  const blanc = (cs, col, a) => a < .05 || (col.length === 4 ? col.every(c => c < .05) : col.every(c => c > .95));
  const tr = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const texte = (text, ctm) => text.walk({
    showGlyph(font, trm, gid, u) {
      if (gid < 0) return;
      const pol = font.getName().replace(/^[A-Z]{6}\+/, ''); P.polices.add(pol);
      const [x, y] = tr(ctm, trm[4], trm[5]);
      const m = Math.sqrt(Math.abs((trm[0] * trm[3] - trm[1] * trm[2]) * (ctm[0] * ctm[3] - ctm[1] * ctm[2])));
      const liste = noms[pol]; let nom = null;
      if (liste) nom = (liste.length === 1 ? liste[0] : liste.find(l => l.length > gid))?.[gid];
      const t = classer(nom, u, pol);
      if (t) P.glyphes.push({ c: t.c, v: t.v, x, y, t: m });
      else if (u > 32 && u !== 0xFFFD) P.lettres.push({ s: String.fromCodePoint(u), x, y, t: m, l: font.advanceGlyph(gid, 0) * m });
    },
  });
  const chemin = (path, ctm, plein, ep) => {
    const subs = []; let s = null;
    path.walk({
      moveTo(x, y) { subs.push(s = { p: [tr(ctm, x, y)], c: 0, f: false }); },
      lineTo(x, y) { s?.p.push(tr(ctm, x, y)); },
      curveTo(a, b, c, d, x, y) { if (s) { s.c++; (s.k ??= []).push(tr(ctm, a, b), tr(ctm, c, d)); s.p.push(tr(ctm, x, y)); } },
      closePath() { if (s) s.f = true; },
    });
    for (const q of subs) {
      const xs = q.p.map(p => p[0]), ys = q.p.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      if (q.c) {
        const g = q.p.reduce((a, b) => b[0] < a[0] ? b : a), d = q.p.reduce((a, b) => b[0] > a[0] ? b : a);
        const ky = q.k.map(k => k[1]);
        P.courbes.push({ x0: g[0], y0: g[1], x1: d[0], y1: d[1], haut: Math.min(y0, ...ky), bas: Math.max(y1, ...ky), n: q.c, h: y1 - y0 });
        continue;
      }
      const uniq = q.p.filter((p, i) => !i || Math.hypot(p[0] - q.p[i-1][0], p[1] - q.p[i-1][1]) > .01);
      if (uniq.length > 2 && Math.hypot(uniq[0][0] - uniq.at(-1)[0], uniq[0][1] - uniq.at(-1)[1]) < .01) uniq.pop();
      if (uniq.length === 4 && (plein || q.f)) {
        const col = uniq.map(p => p[0]).sort((a, b) => a - b);
        if (col[1] - col[0] < .15 * (x1 - x0) + .02 && col[3] - col[2] < .15 * (x1 - x0) + .02) {
          const t = [...uniq].sort((a, b) => a[0] - b[0]);
          const g = [t[0][1], t[1][1]].sort((a, b) => a - b), d = [t[2][1], t[3][1]].sort((a, b) => a - b);
          const w = x1 - x0, h = y1 - y0;
          if (Math.abs(g[0] - d[0]) < .05 && Math.abs(g[1] - d[1]) < .05) {
            if (h <= w) P.h.push({ x0, x1, y: (y0 + y1) / 2, e: h }); else P.v.push({ x: (x0 + x1) / 2, y0, y1, e: w });
            if (plein) P.quads.push({ x0, x1, g, d });
          } else if (plein) P.quads.push({ x0, x1, g, d });
          continue;
        }
      }
      if (plein && uniq.length > 4) continue;
      for (let i = 1; i < q.p.length + (q.f ? 1 : 0); i++) {
        const a = q.p[i-1], b = q.p[i % q.p.length], dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]);
        if (dx + dy < .05) continue;
        const e = ep || 0;
        if (dy < .02 * dx + .03 && dx > dy) {
          P.h.push({ x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), y: (a[1] + b[1]) / 2, e });
          if (e > 1) P.quads.push({ x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), g: [a[1] - e/2, a[1] + e/2], d: [b[1] - e/2, b[1] + e/2] });
        } else if (dx < .02 * dy + .03) P.v.push({ x: (a[0] + b[0]) / 2, y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]), e });
        else {
          const [l, r] = a[0] < b[0] ? [a, b] : [b, a];
          P.obl.push({ x0: l[0], y0: l[1], x1: r[0], y1: r[1], e });
          if (e > 1) P.quads.push({ x0: l[0], x1: r[0], g: [l[1] - e/2, l[1] + e/2], d: [r[1] - e/2, r[1] + e/2] });
        }
      }
    }
  };
  const dev = new mupdf.Device({
    fillText(t, ctm, cs, col, a) { if (!blanc(cs, col, a)) texte(t, ctm); },
    strokeText(t, st, ctm, cs, col, a) { if (!blanc(cs, col, a)) texte(t, ctm); },
    fillPath(p, eo, ctm, cs, col, a) { if (!blanc(cs, col, a)) chemin(p, ctm, true, 0); },
    strokePath(p, st, ctm, cs, col, a) { if (!blanc(cs, col, a)) chemin(p, ctm, false, st.getLineWidth() * Math.sqrt(Math.abs(ctm[0] * ctm[3] - ctm[1] * ctm[2]))); },
    fillImage() { P.images++; }, fillImageMask() { P.images++; },
  });
  page.run(dev, mupdf.Matrix.identity); dev.close();
  P.mots = mots(P.lettres);
  return P;
}
function mots(L) {
  L.sort((a, b) => a.y - b.y || a.x - b.x);
  const lignes = [];
  for (const c of L) {
    const l = lignes.findLast(l => Math.abs(l.y - c.y) < .15 * c.t);
    if (l) l.c.push(c); else lignes.push({ y: c.y, c: [c] });
  }
  const out = [];
  for (const l of lignes) {
    l.c.sort((a, b) => a.x - b.x); let m = null;
    for (const c of l.c) {
      if (m && c.x - m.x1 < .18 * c.t && c.x - m.x1 > -.5 * c.t && Math.abs(c.t - m.t) < .3 * m.t) { m.s += c.s; m.x1 = c.x + c.l; }
      else out.push(m = { s: c.s, x: c.x, x1: c.x + c.l, y: c.y, t: c.t });
    }
  }
  return out;
}
