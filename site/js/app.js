import { Moteur } from './audio.js'; import { Vue, Clavier } from './vue.js'; import * as biblio from './bibliotheque.js'; import { segments, enTexte } from './parcours.js'; import * as midi from './midi.js'; import { doigterPartition, placerSansEncre, doigtsPossibles, corriger } from './doigtes.js';
const $ = s => document.querySelector(s), NOMS = ['Do', 'Do♯', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
const CLE = 'lecteur-partition', etroit = matchMedia('(max-width: 700px)').matches;
let sauve = {}; try { sauve = JSON.parse(localStorage.getItem(CLE)) ?? {}; } catch { /* */ }
const R = { vue: etroit ? 'defile' : 'page', tempo: 100, haut: true, bas: true, noms: true, doigts: true, silence: 2, boucles: {}, derniere: null, reprises: true, ...sauve };
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(R)); } catch { /* */ } };

const moteur = new Moteur(), vue = new Vue($('#zone')), clavier = new Clavier($('#clavier'), m => { if (attente && !actif) { moteur.reveiller(); moteur.essai([m]); clavier.jouee(m, frapper(m)); return; } moteur.essai([m]); if (!moteur.joue) { choisir([]); clavier.allumer([{ midi: m }]); info(NOMS[m % 12] + (Math.floor(m / 12) - 1)); } });
let P = null, id = null, pos = 0, passage = 0, attente = null, urls = [], actif = false, brut = null;

// ---------- Partition ----------
function preparer(p, id) {
  const vus = new Map(); p.jouables = [];
  for (const n of p.notes) { if (n.liee) continue; n.debut = Math.max(0, n.debut); const k = n.debut + '|' + n.midi + '|' + n.portee, o = vus.get(k); if (o) { o.duree = Math.max(o.duree, n.duree); continue; } const j = { ...n }; vus.set(k, j); p.jouables.push(j); }
  p.ordre = segments(p.mesures); p.jouables.sort((a, b) => a.debut - b.debut); p.long = Math.max(...p.notes.map(n => n.duree), 1); p.notes.sort((a, b) => a.debut - b.debut);
  // n.jeu : la note jouée, commune à toutes ses têtes (unissons et notes liées)
  const tenu = new Map(); for (const n of p.notes) { const k = n.midi + '|' + n.portee; n.jeu = n.liee ? tenu.get(k) : vus.get(n.debut + '|' + k); if (!n.liee) tenu.set(k, n.jeu); }
  const C = lireCorrections(id); for (const n of p.jouables) { const f = C[cleNote(n)]; if (f >= 1 && f <= 5) n.corrige = f; } doigts(p); placerSansEncre(p); return p;
}
// ---------- Doigtés conseillés, et corrigés par l'utilisateur ----------
function doigts(p) { doigterPartition(p.jouables); for (const n of p.notes) { const j = n.jeu; n.doigt = j?.doigt; n.corrige = j?.corrige; n.ecarte = j?.ecarte; } }
const cleNote = n => `${n.debut.toFixed(3)}|${n.midi}|${n.portee}`, cleCorrections = id => `${CLE}:doigts:${id ?? 'demo'}`;
function lireCorrections(id) { try { return JSON.parse(localStorage.getItem(cleCorrections(id))) ?? {}; } catch { return {}; } }
let choisie = null; // note dont on peut changer le doigt
function corrigeable(n) {
  const h = $('#doigter'); choisie = n?.jeu && R.doigts && !actif && !attente ? n : null; h.hidden = !choisie; if (!choisie) return; const j = n.jeu, F = doigtsPossibles(P.jouables, j); $('#doigter-note').textContent = n.nom + n.octave;
  for (const b of h.querySelectorAll('[data-f]')) { const f = +b.dataset.f; b.setAttribute('aria-pressed', f === j.doigt); b.disabled = !F.includes(f); b.title = b.disabled ? 'Impossible avec les autres notes de l’accord' : ''; } $('#doigter-auto').disabled = !j.corrige;
  const z = $('#zone').getBoundingClientRect(), v = vue.svgs[n.systeme].getBoundingClientRect(), s = P.systemes[n.systeme]; h.classList.toggle('en-haut', v.top + (n.y + s.margeHaut) * v.width / s.largeur > z.top + z.height / 2); // du côté opposé à la note
}
function changerDoigt(f) {
  if (!choisie) return; const n = choisie; if (f && !doigtsPossibles(P.jouables, n.jeu).includes(f)) return; corriger(P.jouables, n.jeu, f); doigts(P); vue.chiffrer(); choisir([n], n);
  const C = P.jouables.filter(j => j.corrige).map(j => [cleNote(j), j.corrige]); try { if (C.length) localStorage.setItem(cleCorrections(id), JSON.stringify(Object.fromEntries(C))); else localStorage.removeItem(cleCorrections(id)); } catch { info('Doigté non enregistré : espace insuffisant'); }
}
const ANCIENS = ['premiers-pas', 'au-clair-de-la-lune', 'vous-dirai-je', 'ode-a-la-joie', 'frere-jacques', 'menuet-en-sol', 'vive-le-vent', 'row-your-boat']; // cours:1 à cours:8, avant les 20 leçons
async function ouvrir(quoi) {
  if (/^cours:\d$/.test(quoi ?? '')) quoi = 'cours:' + (ANCIENS[quoi.slice(6) - 1] ?? '');
  let part, src; if (moteur.joue) pause();
  if (quoi?.startsWith?.('cours:')) { const b = `morceaux/${quoi.slice(6)}/`, r = await fetch(b + 'partition.json', { cache: 'no-cache' }).catch(() => null); if (r?.ok) { part = await r.json(); src = part.systemes.map(s => b + s.image); } else quoi = null; }
  else if (quoi) { const c = await biblio.lire(quoi).catch(() => null); if (c) { part = structuredClone(c.partition); src = c.images.map(i => URL.createObjectURL(new Blob([i], { type: 'image/png' }))); } else quoi = null; }
  if (!part) { part = await (await fetch('partition.json', { cache: 'no-cache' })).json(); src = part.systemes.map(s => s.image); }
  urls.forEach(u => u.startsWith('blob:') && URL.revokeObjectURL(u)); urls = src; brut = JSON.stringify(part, null, 1); P = preparer(part, quoi); id = quoi; R.derniere = quoi; pos = passage = 0;
  $('#apprendre').href = 'apprendre.html' + (P.lecon ? `#${P.lecon}/morceau` : ''); $('#titre').textContent = P.titre; $('#auteur').textContent = P.compositeur; document.title = `${P.titre} – Lecteur de partition`;
  moteur.charger(P); if (attente) finAttente(); majReprises(); vue.charger(P, src); $('#barre').max = P.dureeTotale; const n0 = P.mesures[0].n, n1 = P.mesures.at(-1).n;
  for (const c of ['#de', '#a']) { $(c).min = n0; $(c).max = n1; } const b = R.boucles[id ?? 'demo'] ?? {}; $('#de').value = b.de ?? Math.max(1, n0); $('#a').value = b.a ?? Math.min(n1, Math.max(1, n0) + 3); $('#boucle').setAttribute('aria-pressed', !!b.active);
  const c = P.controle, nb = c.incoherentes.length + c.ambigues.length; $('#nb').textContent = nb || ''; $('#nb').hidden = !nb;
  majBoucle(); majTempo(); placer(0); garder();
}
const sonnant = (t, net) => { const L = [], a = P.notes; let i = 0, z = a.length; while (i < z) { const m = i + z >> 1; if (a[m].debut < t - P.long - 1e-6) i = m + 1; else z = m; } for (; i < a.length && a[i].debut <= t + 1e-6; i++) { const n = a[i], f = n.debut + n.duree; if (t < f - (net ? 1e-6 : Math.min(.07, n.duree * .2)) && !(n.portee ? !R.bas : !R.haut)) L.push(n); } return L; };
const lisible = L => [...new Map(L.filter(n => !n.liee || !L.some(o => o !== n && o.midi === n.midi)).sort((a, b) => a.midi - b.midi).map(n => [n.midi, n.nom + n.octave])).values()].join(' ');
function choisir(L, bulle) { vue.surligner(L); clavier.allumer(L); vue.bulle(bulle); corrigeable(bulle); }
const info = t => { const o = $('#info'); if (o.textContent !== t) o.textContent = o.title = t; };
const remplirRail = i => i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min || 1));
function reperer(t) { const m = P.mesures[vue.mesureA(Math.min(t, P.dureeTotale - 1e-3))]; $('#mesure').textContent = `Mesure ${m.n} / ${P.mesures.at(-1).n}${fois(P.mesures.indexOf(m))}`; if (document.activeElement !== $('#barre') || !$('#barre').matches(':active')) $('#barre').value = t; $('#barre').setAttribute('aria-valuetext', `Mesure ${m.n}`); remplirRail($('#barre')); }
// « 2e fois » quand la mesure en cours est rejouée
function fois(i) { const O = moteur.boucle ? null : moteur.ordre; if (!O) return ''; let k = 0; for (let j = 0; j <= passage && j < O.length; j++) if (O[j].m.a <= i && i <= O[j].m.z) k++; return k > 1 ? ` (${k}e fois)` : ''; }
function majReprises() { const b = $('#reprises'); b.hidden = !P.ordre; b.setAttribute('aria-pressed', R.reprises); moteur.ordre = R.reprises ? P.ordre : null; if (P.ordre) b.title = `Reprises : mesures ${enTexte(P.mesures, P.ordre)}`; passage = Math.max(0, moteur.segmentDe(pos, passage)); }
function placer(t, bulle, suivre = true) { // en pause
  pos = Math.min(Math.max(0, t), P.dureeTotale); passage = Math.max(0, moteur.segmentDe(pos, passage)); const q = Math.min(pos, P.dureeTotale - 1e-3); vue.curseur(q); if (suivre) vue.suivre(q, true); const L = bulle ? [bulle] : sonnant(q, true); choisir(L, bulle); info(bulle ? bulle.nom + bulle.octave : lisible(L)); reperer(pos); if (attente && !actif) etape(pos, true);
}

// ---------- Lecture ----------
const bornes = () => { const M = P.mesures, n0 = M[0].n; let a = Math.round(+$('#de').value) - n0, z = Math.round(+$('#a').value) - n0; a = Math.min(Math.max(0, a || 0), M.length - 1); z = Math.min(Math.max(a, z || 0), M.length - 1); return { a, z, debut: M[a].debut, fin: M[z].debut + M[z].duree }; };
function majBoucle() { const on = $('#boucle').getAttribute('aria-pressed') === 'true', b = bornes(); moteur.boucle = on ? b : null; vue.boucle(on ? b : null); const g = $('#plage'); g.hidden = !on; g.style.setProperty('--a', b.debut / P.dureeTotale); g.style.setProperty('--z', b.fin / P.dureeTotale); R.boucles[id ?? 'demo'] = { active: on, de: b.a + P.mesures[0].n, a: b.z + P.mesures[0].n }; garder(); if (on && moteur.joue) { const t = moteur.position().b; if (t < b.debut || t >= b.fin) moteur.deplacer(b.debut); } }
function majTempo() { moteur.pct = R.tempo / 100; $('#tempo').value = R.tempo; remplirRail($('#tempo')); const b = P ? moteur.vitesse(moteur.joue ? moteur.position().b : pos) * 60 : 0; $('#valtempo').textContent = `${R.tempo} %`; $('#bpm').textContent = `♩ = ${Math.round(b)}`; }
function silence(b) { if (!R.silence) return null; const m = P.mesures[vue.mesureA(b)], [n, d] = m.chiffrage.split('/').map(Number), comp = d >= 8 && n > 3 && n % 3 === 0; return { battements: R.silence * n * 4 / d, temps: R.silence * (comp ? n / 3 : n) }; }
async function jouer() {
  if (!P || actif) return; actif = true; etat(true); let b = pos; if (pos >= P.dureeTotale - 1e-3) b = passage = 0; const bl = moteur.boucle; if (bl && (b < bl.debut - 1e-6 || b >= bl.fin - 1e-6)) b = bl.debut;
  pos = b; placer(b); vue.libreJusque = 0; const charge = setTimeout(() => info('Chargement des sons…'), 250);
  try { if (!await moteur.lire(b, silence(b), passage)) return; } catch (e) { actif = false; etat(false); info('Son indisponible : ' + e.message); return; } finally { clearTimeout(charge); }
  info(''); veille(true); requestAnimationFrame(image);
}
function pause() { const q = moteur.joue ? moteur.position() : { b: pos }; actif = false; moteur.stop(); etat(false); veille(!!attente); vue.decompte(null); passage = q.fini ? 0 : q.o ?? passage; placer(q.fini ? 0 : q.b, null, false); }
const etat = on => { const b = $('#lecture'); b.dataset.joue = on; b.setAttribute('aria-label', on ? 'Pause' : 'Lecture'); b.title = (on ? 'Pause' : 'Lecture') + ' (espace)'; };
function image() {
  if (!actif || !moteur.joue) return; const q = moteur.position(); if (q.fini) { pause(); return; }
  pos = q.b; passage = q.o ?? passage; const t = Math.min(q.b, P.dureeTotale - 1e-3), L = sonnant(t, !!q.compte); vue.curseur(t); vue.suivre(t); vue.surligner(L); clavier.allumer(L); info(lisible(L)); vue.decompte(q.compte ?? null, t); reperer(t); requestAnimationFrame(image);
}
let verrou = null; async function veille(on) { try { if (on) verrou = await navigator.wakeLock?.request('screen'); else { await verrou?.release(); verrou = null; } } catch { /* */ } }

// ---------- Mon piano : la partition attend la bonne note ----------
function chercher(t, inclus) { // prochain accord des mains choisies, dans l'ordre de jeu
  const N = P.jouables.filter(n => !n.ornement && (n.portee ? R.bas : R.haut)), bl = moteur.boucle, O = bl ? [{ a: bl.debut, z: bl.fin }] : moteur.ordre ?? [{ a: 0, z: P.dureeTotale + 1 }]; let i = bl ? 0 : Math.max(0, moteur.segmentDe(t, passage)), min = t + (inclus ? -1e-4 : .02);
  if (bl && (t < bl.debut - 1e-4 || t >= bl.fin)) min = bl.debut - 1e-4;
  for (let tour = 0; tour <= O.length; tour++) { const s = O[i], n = s && N.find(n => n.debut >= min && n.debut >= s.a - 1e-4 && n.debut < s.z - 1e-4); if (n) return { t: n.debut, passage: i, notes: N.filter(o => Math.abs(o.debut - n.debut) < .02) }; if (++i >= O.length) { if (!bl) return null; i = 0; } min = O[i].a - 1e-4; } return null;
}
const main = () => R.haut || R.bas;
function etape(t, inclus) {
  const e = chercher(t, inclus); if (!e) { if (!main()) { attente.but = null; return info('Active Haut ou Bas'); } if (inclus) { attente.but = null; return; } const { vus, justes } = attente; attente.vus = attente.justes = 0; passage = 0; placer(moteur.boucle?.debut ?? 0); return info(`Terminé : ${justes} sur ${vus} du premier coup`); }
  const avant = pos; attente.but = new Set(e.notes.map(n => n.midi)); attente.notes = e.notes; attente.faits = new Set(); attente.rate = false; if (!moteur.boucle) passage = e.passage; pos = e.t;
  attente.admis = new Set(P.notes.filter(n => n.ornement && n.debut > avant - .5 && n.debut < e.t + 1 || n.debut < e.t - .02 && n.debut + n.duree > e.t + .02).map(n => n.midi)); // ornements et notes déjà tenues
  vue.bulle(null); vue.curseur(e.t); vue.libreJusque = 0; let k = 0; const suit = () => { if (attente?.but && !actif && pos === e.t && k++ < 40) { vue.suivre(e.t); requestAnimationFrame(suit); } }; suit(); reperer(e.t); montrer();
}
function montrer() { const L = attente.notes.filter(n => !attente.faits.has(n.midi)); vue.surligner(L); clavier.allumer(midi.reglages.montrer ? L : []); info(midi.reglages.montrer ? 'Joue ' + lisible(L) : 'À toi'); }
function frapper(m) { // -> 'juste', 'faux' ou 'libre'
  if (!attente?.but || actif) return 'libre'; if (!attente.but.has(m)) { if (attente.admis.has(m)) return 'libre'; attente.rate = true; return 'faux'; }
  attente.faits.add(m); if (attente.faits.size < attente.but.size) { montrer(); return 'juste'; } attente.vus++; if (!attente.rate) attente.justes++; etape(pos, false); return 'juste';
}
function finAttente() { attente = null; $('#piano').setAttribute('aria-pressed', false); veille(false); }
$('#piano').onclick = async () => {
  if (attente) { finAttente(); if (!actif) placer(pos, null, false); return; } if (actif) pause(); const oui = midi.dialogue({ action: 'Commencer', montrer: true, texte: 'La partition t’attend : elle avance quand tu joues les bonnes notes. Coupe Haut ou Bas pour travailler une seule main. Sans piano, joue sur le clavier à l’écran.' });
  if (!await oui || !P) return; moteur.reveiller(); attente = { vus: 0, justes: 0 }; $('#piano').setAttribute('aria-pressed', true); veille(true); placer(pos);
};
midi.ecouter(e => { if (e.type === 'on') { if (midi.reglages.son) moteur.enfoncer(e.midi, e.force); clavier.jouee(e.midi, frapper(e.midi)); } else if (e.type === 'off') moteur.relacher(e.midi); });
midi.reconnecter();

// ---------- Commandes ----------
$('#lecture').onclick = () => actif ? pause() : jouer();
$('#debut').onclick = () => { const b = moteur.boucle ? moteur.boucle.debut : 0; vue.libreJusque = 0; passage = 0; if (moteur.joue) moteur.deplacer(b, 0); else placer(b); };
$('#reprises').onclick = () => { R.reprises = !R.reprises; majReprises(); garder(); if (!moteur.joue) placer(pos, null, false); };
$('#barre').oninput = e => { const t = +e.target.value; vue.libreJusque = 0; if (moteur.joue) moteur.deplacer(Math.min(t, P.dureeTotale - .01)); else placer(t); };
$('#tempo').oninput = e => { R.tempo = +e.target.value; majTempo(); garder(); };
$('#valtempo').onclick = () => { R.tempo = 100; majTempo(); garder(); };
for (const [c, i] of [['haut', 0], ['bas', 1]]) { const b = $('#' + c); const f = () => { b.setAttribute('aria-pressed', R[c]); moteur.couper(i, !R[c]); }; b.onclick = () => { R[c] = !R[c]; f(); garder(); if (P && !moteur.joue) placer(pos, null, false); }; f(); }
const noms = () => { $('#noms').setAttribute('aria-pressed', R.noms); $('#doigts').setAttribute('aria-pressed', R.doigts); $('#clavier').classList.toggle('sans-doigts', !R.doigts); vue.etiqueter(R.noms, R.doigts); }; for (const c of ['noms', 'doigts']) $('#' + c).onclick = () => { R[c] = !R[c]; noms(); garder(); if (choisie) corrigeable(choisie); }; noms();
for (const b of document.querySelectorAll('#doigter [data-f]')) b.onclick = () => changerDoigt(+b.dataset.f); $('#doigter-auto').onclick = () => changerDoigt(0); $('#doigter-fermer').onclick = () => choisir(sonnant(pos, true));
addEventListener('keydown', e => { if (!choisie || e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input[type=number], select, dialog')) return; if (/^[1-5]$/.test(e.key)) changerDoigt(+e.key); else if (e.key === 'Delete' || e.key === 'Backspace') changerDoigt(0); else if (e.key === 'Escape') choisir(sonnant(pos, true)); else return; e.preventDefault(); }); // 1 à 5, Suppr, Échap
$('#silence').value = R.silence; $('#silence').onchange = e => { R.silence = +e.target.value; garder(); };
$('#boucle').onclick = e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); majBoucle(); };
for (const c of ['#de', '#a']) $(c).onchange = () => { const d = $('#de'), a = $('#a'); if (+a.value < +d.value) (c === '#de' ? a : d).value = $(c).value; const b = bornes(), n = P.mesures[0].n; d.value = b.a + n; a.value = b.z + n; majBoucle(); };
const choixVue = m => { R.vue = m; $('#v-defile').setAttribute('aria-pressed', m === 'defile'); $('#v-page').setAttribute('aria-pressed', m === 'page'); vue.changer(m); garder(); if (choisie) corrigeable(choisie); };
$('#v-defile').onclick = () => choixVue('defile'); $('#v-page').onclick = () => choixVue('page');
$('#zone').addEventListener('click', e => { if (!P) return; const c = vue.viser(e); if (!c) return; if (actif) { if (moteur.joue) { vue.libreJusque = 0; moteur.deplacer(c.note ? Math.max(0, c.note.debut) : c.t); } return; } if (c.note) { moteur.essai([c.note.midi]); placer(c.note.debut, c.note, false); } else placer(c.t, null, false); });
addEventListener('keydown', e => { if (e.code !== 'Space' || e.target.closest('input[type=number], dialog')) return; e.preventDefault(); if (!e.repeat) actif ? pause() : jouer(); });
// Flèches : mesure précédente ou suivante
addEventListener('keydown', e => {
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || !P || e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input, select, dialog')) return; e.preventDefault();
  const M = P.mesures, t = moteur.joue ? moteur.position().b : pos, i = vue.mesureA(Math.min(t, P.dureeTotale - 1e-3)), b = M[Math.min(M.length - 1, Math.max(0, d < 0 && t - M[i].debut > .5 ? i : i + d))].debut; vue.libreJusque = 0; if (moteur.joue) moteur.deplacer(b); else if (!actif) placer(b);
});
addEventListener('keyup', e => { if (e.code === 'Space' && !e.target.closest('input[type=number], dialog')) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && actif) { moteur.reveiller(); veille(true); } else if (document.hidden && !actif) moteur.muet?.pause(); });

// ---------- Bibliothèque et import ----------
const dlg = $('#biblio');
async function remplir() {
  const L = await biblio.lister().catch(() => []), ul = $('#liste'); ul.replaceChildren();
  for (const f of [...L, { id: null, titre: 'Exercice de démonstration', compositeur: 'Fourni avec le lecteur' }]) {
    const li = document.createElement('li'), b = document.createElement('button'); b.className = 'fiche'; b.append(Object.assign(document.createElement('strong'), { textContent: f.titre }), Object.assign(document.createElement('span'), { textContent: f.compositeur || (f.date ? 'Importée le ' + new Date(f.date).toLocaleDateString('fr-FR') : '') })); if (f.id === id) b.setAttribute('aria-current', 'true'); b.onclick = () => { dlg.close(); ouvrir(f.id); }; li.append(b);
    if (f.id) { const s = Object.assign(document.createElement('button'), { className: 'discret', textContent: 'Supprimer' }); s.onclick = async () => { if (!confirm(`Supprimer « ${f.titre} » de ce navigateur ?`)) return; await biblio.supprimer(f.id); delete R.boucles[f.id]; localStorage.removeItem(cleCorrections(f.id)); if (f.id === id) await ouvrir(null); garder(); remplir(); }; li.append(s); } ul.append(li);
  }
}
$('#ouvrir').onclick = () => { remplir(); dlg.showModal(); };
$('#importer').onclick = $('#importer2').onclick = () => $('#fichier').click();
$('#fichier').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importer(f); };
let ouvrier = null;
function importer(f) {
  if (actif) pause(); if (dlg.open) dlg.close(); const d = $('#import'), t = $('#etape'), b = $('#avance'); t.textContent = 'Ouverture du PDF…'; t.className = ''; b.hidden = false; b.value = 0; $('#annuler').textContent = 'Annuler'; if (!d.open) d.showModal();
  const rate = m => { t.textContent = m; t.className = 'erreur'; b.hidden = true; $('#annuler').textContent = 'Fermer'; ouvrier?.terminate(); ouvrier = null; };
  ouvrier?.terminate(); ouvrier = new Worker('js/ouvrier.js', { type: 'module' }); ouvrier.onerror = () => rate('Analyse impossible : le module de lecture des PDF n’a pas pu démarrer.');
  ouvrier.onmessage = async ({ data }) => { if (data.erreur) return rate(data.erreur); if (!data.fini) { t.textContent = data.texte; b.value = data.part; return; } ouvrier.terminate(); ouvrier = null; try { const i = await biblio.ajouter(data.fini.partition, data.fini.images); await ouvrir(i); d.close(); const c = P.controle; if (c.incoherentes.length + c.ambigues.length + c.choix.length) rapport(); } catch (e) { rate('Enregistrement impossible : ' + (e?.message ?? 'espace insuffisant')); } };
  f.arrayBuffer().then(o => ouvrier?.postMessage({ octets: o, nom: f.name }, [o]), () => rate('Fichier illisible.'));
}
$('#annuler').onclick = () => { ouvrier?.terminate(); ouvrier = null; $('#import').close(); }; $('#import').addEventListener('cancel', () => { ouvrier?.terminate(); ouvrier = null; });
const depot = on => { $('#depot').hidden = !on; };
addEventListener('dragover', e => { e.preventDefault(); if (e.dataTransfer?.types.includes('Files')) depot(true); }); addEventListener('dragleave', e => { if (!e.relatedTarget) depot(false); }); addEventListener('drop', e => { e.preventDefault(); depot(false); const f = e.dataTransfer.files[0]; if (f) importer(f); });
function rapport() {
  const c = P.controle, h = $('#contenu'); h.replaceChildren(); $('#resume').textContent = `${P.mesures.length} mesures et ${P.jouables.length} notes lues.`;
  const bloc = (t, L, vide) => { h.append(Object.assign(document.createElement('h3'), { textContent: t })); if (!L.length) { h.append(Object.assign(document.createElement('p'), { textContent: vide })); return; } const ul = document.createElement('ul'); for (const x of L) { const li = document.createElement('li'); if (x.mesure !== undefined) { const b = Object.assign(document.createElement('button'), { className: 'lien', textContent: `Mesure ${x.mesure}` }); b.onclick = () => { $('#rapport').close(); if (actif) pause(); placer(P.mesures[x.mesure - P.mesures[0].n].debut); }; li.append(b, ' : ' + x.texte); } else li.textContent = x; ul.append(li); } h.append(ul); };
  bloc('Mesures incohérentes', c.incoherentes, 'Toutes les mesures ont le bon nombre de temps.'); bloc('Notes ambiguës', c.ambigues, 'Aucune.'); if (c.choix.length) bloc('Choix d’interprétation', c.choix, ''); $('#rapport').showModal();
}
$('#controle').onclick = () => P && rapport(); $('#controle2').onclick = () => { dlg.close(); if (P) rapport(); };
$('#exporter').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([brut], { type: 'application/json' })); a.download = 'partition.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); };
for (const b of document.querySelectorAll('dialog [data-fermer]')) b.onclick = () => b.closest('dialog').close();

window.lecteur = { moteur, vue, clavier, get partition() { return P; }, get position() { return pos; }, get enLecture() { return actif; } };
// Morceau d'une leçon : index.html?morceau=3
const demande = new URLSearchParams(location.search).get('morceau'); if (/^[a-z0-9-]+$/.test(demande ?? '')) { R.derniere = 'cours:' + demande; history.replaceState(null, '', location.pathname); }
choixVue(R.vue); ouvrir(R.derniere).catch(e => info('Partition introuvable : ' + e.message));
