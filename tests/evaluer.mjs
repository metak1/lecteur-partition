// Compare l'extraction aux notes connues. node tests/evaluer.mjs [nom...] [-v]
import fs from 'node:fs'; import * as mupdf from '../site/vendor/mupdf/mupdf.js'; import { extraire } from '../site/js/extraire.js';
// Associe chaque mesure de référence à une (ou deux) mesures lues, selon les hauteurs
function aligner(V, r) {
  const nm = V[0].length, nj = r.mesures.length; if (nm === nj) return Array.from({ length: nm }, (_, i) => [i]);
  const R = Array.from({ length: nm }, (_, i) => V.flatMap(p => (p[i] ?? []).map(x => x[2]))), L = r.mesures.map(m => r.notes.filter(n => n.mesure === m.n && !n.ornement).map(n => n.midi));
  const sim = (a, b) => { const c = [...b]; let k = 0; for (const x of a) { const q = c.indexOf(x); if (q >= 0) { k++; c.splice(q, 1); } } return k - .3 * (a.length + b.length - 2 * k); };
  const D = new Map(), f = (i, j) => { if (i === nm) return [0, null]; const c = i * 1000 + j; if (D.has(c)) return D.get(c); let b = [f(i + 1, j)[0] - 1, []]; if (j < nj) { for (const js of [[j], [j, j + 1], [j, j+1, j+2]]) if (js.at(-1) < nj) { const s = sim(R[i], js.flatMap(q => L[q])) + f(i + 1, js.at(-1) + 1)[0]; if (s > b[0]) b = [s, js]; } const s = f(i, j + 1)[0] - 1; if (s > b[0]) b = [s, 'saut']; } D.set(c, b); return b; };
  const out = []; let i = 0, j = 0; while (i < nm) { const [, js] = f(i, j); if (js === 'saut') { j++; continue; } out.push(js); if (js.length) j = js.at(-1) + 1; i++; } return out;
}
const args = process.argv.slice(2), v = args.includes('-v'), noms = args.filter(a => a !== '-v'), D = new URL('./pdf/', import.meta.url);
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.pdf') && (!noms.length || noms.some(n => f.includes(n))))) {
  const t0 = Date.now(); let r; try { r = (await extraire(mupdf, fs.readFileSync(new URL(f, D)), f, () => {}, { images: false })).partition; } catch (e) { console.log(f, 'ERREUR', e.stack.slice(0, 500)); continue; }
  const dec = r.mesures[0].n; r.notes.forEach(n => n.mesure += 1 - dec); r.mesures.forEach(m => m.n += 1 - dec);
  const vf = new URL(f.replace(/-(lily|bravura)\.pdf$/, '.verite.json'), D); let bilan = '';
  if (fs.existsSync(vf)) {
    const V = JSON.parse(fs.readFileSync(vf)), nm = V[0].length; let tot = 0, ok = 0, haut = 0, dur = 0, trop = 0; const faux = [];
    const al = aligner(V, r);
    for (let i = 0; i < nm; i++) {
      const js = al[i], m = r.mesures[js[0]]; const E = m ? r.notes.filter(n => js.includes(n.mesure - 1) && !n.ornement).map(n => ({ p: n.midi, st: n.portee, t: n.debut - m.debut, d: n.duree, l: !!n.liee })) : [];
      const R = V.flatMap((p, st) => (p[i] ?? []).map(([t, d, p, l]) => ({ t, d, p, l, st })));
      // unissons : une seule tête suffit
      const U = R.filter((a, k) => !R.some((b, q) => q < k && b.p === a.p && Math.abs(b.t - a.t) < .01)); tot += U.length; let bad = 0;
      for (const a of U) { const k = E.findIndex(b => b.p === a.p && Math.abs(b.t - a.t) < .02); if (k >= 0) { ok++; const same = R.filter(b => b.p === a.p && Math.abs(b.t - a.t) < .01); if (a.l || E[k].l || same.some(b => E[k].d >= b.d - .02)) dur++; if (a.l !== E[k].l) bilan += ` ${i+1}${a.l ? 'manque' : 'trop'}${a.p}@${a.t}`; E.splice(k, 1); haut++; } else { bad++; if (E.some(b => b.p === a.p)) haut++; } }
      const reste = E.filter(b => !U.some(a => a.p === b.p && Math.abs(a.t - b.t) < .02)); trop += reste.length; if (bad || reste.length) faux.push([i + 1, bad, reste.length]);
      if (v && (bad || reste.length)) console.log(' mes', i + 1, m && m.duree, 'attendu', JSON.stringify(U.map(a => [a.t, a.p, a.d])), '\n   lu', JSON.stringify(r.notes.filter(n => js.includes(n.mesure - 1)).map(n => [+(n.debut - m.debut).toFixed(2), n.midi, n.duree, n.ornement ? 'o' : ''])));
    }
    bilan = `mesures ${r.mesures.length}/${nm} notes ${(100 * ok / tot).toFixed(2)}% (${ok}/${tot}) hauteur ${(100 * haut / tot).toFixed(2)}% en trop ${trop} liaisons fausses:${bilan || ' 0'} | mesures fausses ${faux.map(f => f.join('/')).join(' ')}`;
  }
  console.log(f, Date.now() - t0 + 'ms', r.titre, '|', r.compositeur, JSON.stringify(r.tempos), bilan, '\n   signalées', r.controle.incoherentes.map(x => x.mesure + ':' + x.texte).join('; '), '| ambiguës', r.controle.ambigues.length, '|', r.controle.choix.join(' '));
  if (!fs.existsSync(vf) && v) for (const m of r.mesures) console.log(m.n, m.debut, m.duree, m.chiffrage, r.notes.filter(n => n.mesure === m.n).map(n => `${n.portee ? 'b' : 'h'}${+(n.debut - m.debut).toFixed(2)}:${n.nom}${n.octave}(${+n.duree.toFixed(2)})${n.liee ? '~' : ''}${n.ornement ? 'o' : ''}`).join(' '));
}
