// Sauvegarde et transfert : un seul fichier avec les partitions, les corrections, les annotations et la progression.
import * as biblio from './bibliotheque.js'; import { fusionner, lire as lireSuivi, vider } from './suivi.js';
const FORMAT = 'lecteur-partition-sauvegarde', APP = 'lecteur-partition', PAR = /^lecteur-partition:(doigts|notes|annot|travail):[\w:-]+$/;
const json = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, objet = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, nb = x => Number.isFinite(+x) ? +x : 0;
const base64 = async o => { const u = await new Promise((ok, non) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => non(r.error); r.readAsDataURL(new Blob([o])); }); return u.slice(u.indexOf(',') + 1); };
const octets = s => { const b = atob(s), o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; };
export async function sauvegarder() { // -> Fichier
  vider(); const local = {}; for (const k of Object.keys(localStorage)) if (PAR.test(k) || k === 'apprendre' || k === 'technique' || k === 'suivi') local[k] = json(k); local.boucles = objet(json(APP)?.boucles);
  const partitions = []; for (const f of await biblio.lister()) { const c = await biblio.lire(f.id); if (c) partitions.push({ fiche: f, partition: c.partition, images: await Promise.all(c.images.map(base64)) }); }
  const d = new Date(), nom = `piano-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
  return { fichier: new File([JSON.stringify({ format: FORMAT, version: 1, date: d.toISOString(), local, partitions })], nom, { type: 'application/json' }), nb: partitions.length };
}
export async function ouvrir(fichier) { // -> contenu vérifié
  let D; try { D = JSON.parse(await fichier.text()); } catch { throw new Error('Ce fichier n’est pas une sauvegarde de l’appli.'); }
  if (D?.format !== FORMAT || !Array.isArray(D.partitions)) throw new Error('Ce fichier n’est pas une sauvegarde de l’appli.'); if (D.version > 1) throw new Error('Cette sauvegarde vient d’une version plus récente. Mets d’abord l’appli à jour.');
  for (const p of D.partitions) if (!/^[\w-]+$/.test(p?.fiche?.id ?? '') || !Array.isArray(p.partition?.notes) || !Array.isArray(p.images) || p.images.length !== p.partition.systemes?.length) throw new Error('Cette sauvegarde est incomplète ou abîmée.'); return D;
}
const maxi = (A, B) => { const R = { ...A }; for (const k in objet(B)) R[k] = Math.max(nb(R[k]), nb(B[k])); return R; };
// Réunit la sauvegarde et ce qui est déjà là : rien n'est effacé, le meilleur résultat gagne
export async function restaurer(D) {
  const ici = new Set((await biblio.lister()).map(f => f.id)); let ajoutees = 0;
  for (const p of D.partitions) if (!ici.has(p.fiche.id)) { await biblio.remettre({ id: p.fiche.id, titre: String(p.fiche.titre ?? ''), compositeur: String(p.fiche.compositeur ?? ''), date: nb(p.fiche.date) }, p.partition, p.images.map(octets)); ajoutees++; }
  const L = objet(D.local), met = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  try {
    for (const k of Object.keys(L)) { const m = PAR.exec(k); if (!m) continue; const a = json(k), b = L[k]; if (m[1] === 'annot') { const A = Array.isArray(a) ? a : [], vus = new Set(A.map(x => JSON.stringify(x))); met(k, [...A, ...(Array.isArray(b) ? b : []).filter(x => !vus.has(JSON.stringify(x)))]); }
      else if (m[1] === 'travail') { const A = objet(a), B = objet(b), M = { ...objet(A.m) }; for (const [i, x] of Object.entries(objet(B.m))) if (!(M[i]?.n >= nb(x?.n))) M[i] = { n: nb(x?.n), e: nb(x?.e) }; met(k, { m: M }); }
      else met(k, { ...objet(a), ...objet(b) }); } // doigts et notes : la correction du fichier l'emporte
    if (L.apprendre) { const a = objet(json('apprendre')), b = L.apprendre; met('apprendre', { ...a, scores: maxi(a.scores, b.scores), cartes: { ...objet(b.cartes), ...objet(a.cartes) } }); }
    if (L.technique) { const a = objet(json('technique')), b = objet(L.technique), F = { ...objet(a.f) }; for (const [k, x] of Object.entries(objet(b.f))) { const y = F[k], z = nb(x?.j) > nb(y?.j) ? x : y ?? x; F[k] = { t: Math.max(nb(x?.t), nb(y?.t)), j: Math.max(nb(x?.j), nb(y?.j)), s: nb(z?.s), r: nb(z?.r), ...(nb(z?.c ?? x?.c) ? { c: nb(z?.c ?? x?.c) } : {}) }; }
      met('technique', { ...b, ...a, f: F, opt: { ...objet(b.opt), ...objet(a.opt) }, temps: maxi(a.temps, b.temps) }); }
    if (L.suivi) met('suivi', fusionner(lireSuivi(), L.suivi)); const R = objet(json(APP)); met(APP, { ...R, boucles: { ...objet(L.boucles), ...objet(R.boucles) } });
  } catch (e) { throw new Error(e?.name === 'QuotaExceededError' ? 'Espace insuffisant dans ce navigateur : une partie des données n’a pas pu être ajoutée.' : e.message); }
  return { ajoutees, deja: D.partitions.length - ajoutees };
}
