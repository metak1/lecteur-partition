import { Moteur } from './audio.js'; import { Vue, Clavier } from './vue.js'; import * as biblio from './bibliotheque.js'; import { segments, enTexte } from './parcours.js'; import * as midi from './midi.js'; import { doigterPartition, placerSansEncre, doigtsPossibles, corriger } from './doigtes.js';
import { battements, pasDe, debuts, juger, noterMesure, difficiles, etapes } from './mesure.js'; import { interpreter } from './interpretation.js'; import { Annotations } from './annoter.js'; import * as suivi from './suivi.js'; import * as donnees from './donnees.js'; import { Accompagnateur, chemin } from './accompagner.js';
const $ = s => document.querySelector(s), NOMS = ['Do', 'Do♯', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
const CLE = 'lecteur-partition', etroit = matchMedia('(max-width: 700px)').matches;
let sauve = {}; try { sauve = JSON.parse(localStorage.getItem(CLE)) ?? {}; } catch { /* */ }
const R = { vue: etroit ? 'defile' : 'page', tempo: 100, haut: true, bas: true, noms: true, doigts: true, silence: 2, boucles: {}, derniere: null, reprises: true, ...sauve };
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify({ ...R, ...seance?.avant })); } catch { /* */ } }; // une séance ne change pas les réglages enregistrés
let seance = null;

const moteur = new Moteur(), vue = new Vue($('#zone')), clavier = new Clavier($('#clavier'), m => { if (mesure?.on && actif) { moteur.essai([m]); clavier.jouee(m, 'libre'); frapperMesure(m, performance.now()); return; } if (attente) { if (actif) pause(); moteur.reveiller(); moteur.essai([m]); clavier.jouee(m, frapper(m)); return; } moteur.essai([m]); if (!moteur.joue) { choisir([]); clavier.allumer([{ midi: m }]); info(NOMS[m % 12] + (Math.floor(m / 12) - 1)); } });
let P = null, id = null, pos = 0, passage = 0, attente = null, urls = [], actif = false, brut = null;

// ---------- Partition ----------
function preparer(p, id) {
  const vus = new Map(); p.jouables = [];
  for (const n of p.notes) { n.d0 = n.duree; if (n.liee) continue; n.debut = Math.max(0, n.debut); const k = n.debut + '|' + n.midi + '|' + n.portee, o = vus.get(k); if (o) { o.duree = Math.max(o.duree, n.duree); continue; } const j = { ...n, cle: `${n.debut.toFixed(3)}|${n.midi}|${n.portee}`, lue: { midi: n.midi, nom: n.nom, octave: n.octave, duree: n.duree } }; vus.set(k, j); p.jouables.push(j); }
  p.ordre = segments(p.mesures); p.jouables.sort((a, b) => a.debut - b.debut); p.toutes = p.jouables; p.notes.sort((a, b) => a.debut - b.debut);
  // n.jeu : la note jouée, commune à toutes ses têtes (unissons et notes liées)
  const tenu = new Map(); for (const n of p.notes) { const k = n.midi + '|' + n.portee; n.jeu = n.liee ? tenu.get(k) : vus.get(n.debut + '|' + k); if (!n.liee) tenu.set(k, n.jeu); }
  const C = lireDe('doigts', id), N = lireDe('notes', id); for (const n of p.toutes) { const f = C[n.cle]; if (f >= 1 && f <= 5) n.corrige = f; const c = N[n.cle]; if (c && typeof c === 'object') n.change = c; } notes(p); doigts(p); placerSansEncre(p); return p;
}
// ---------- Doigtés conseillés, et corrigés par l'utilisateur ----------
function doigts(p) { doigterPartition(p.jouables); for (const n of p.notes) { const j = n.jeu; n.doigt = j?.supprimee ? 0 : j?.doigt; n.corrige = j?.corrige; n.ecarte = j?.ecarte; } }
// Ce qui est gardé pour chaque partition : doigts, notes, annot(ations), travail (mesures ratées)
const GENRES = ['doigts', 'notes', 'annot', 'travail'], cleDe = (quoi, id) => `${CLE}:${quoi}:${id ?? 'demo'}`;
function lireDe(quoi, id) { try { return JSON.parse(localStorage.getItem(cleDe(quoi, id))) ?? {}; } catch { return {}; } }
function garderDe(quoi, v) { try { if (v && Object.keys(v).length) localStorage.setItem(cleDe(quoi, id), JSON.stringify(v)); else localStorage.removeItem(cleDe(quoi, id)); } catch { info('Non enregistré : espace insuffisant'); } }
// Notes corrigées par l'utilisateur : hauteur, durée, ou note retirée
function notes(p) {
  for (const j of p.toutes) { const c = j.change; Object.assign(j, j.lue, c && !c.supprimee ? c : {}); j.supprimee = !!c?.supprimee; } p.jouables = p.toutes.filter(j => !j.supprimee);
  for (const n of p.notes) { const j = n.jeu; if (!j) continue; n.midi = j.midi; n.nom = j.nom; n.octave = j.octave; n.supprimee = j.supprimee; n.modifiee = !!j.change; n.duree = !n.liee && j.change?.duree ? j.duree : n.d0; } p.long = Math.max(...p.notes.map(n => n.duree), 1); interpreter(p);
}
const LETTRES = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'], DEMIS = [0, 2, 4, 5, 7, 9, 11];
function nommer(midi, j) { // la lettre lue si une altération suffit, sinon le nom courant
  const l = LETTRES.findIndex(x => j.lue.nom.startsWith(x)); if (l >= 0) for (const o of [j.lue.octave - 1, j.lue.octave, j.lue.octave + 1]) { const a = midi - (12 * (o + 1) + DEMIS[l]); if (!a || Math.abs(a) === 1 && NOMS[midi % 12].length > 2 && /[♯♭]/.test(NOMS[midi % 12])) return { midi, nom: LETTRES[l] + ['♭', '', '♯'][a + 1], octave: o }; } return { midi, nom: NOMS[midi % 12], octave: Math.floor(midi / 12) - 1 };
}
function changerNote(c) { // champs à changer, ou null pour revenir à la note lue
  if (!choisie) return; const n = choisie, j = n.jeu, x = c && { ...j.change, ...c }; if (x?.midi === j.lue.midi) { delete x.midi; delete x.nom; delete x.octave; } if (x && Math.abs(x.duree - j.lue.duree) < .01) delete x.duree; if (x && !x.supprimee) delete x.supprimee;
  if (x && Object.keys(x).length) j.change = x; else delete j.change; notes(P); doigts(P); moteur.notes = P.jouables; vue.nommer(); vue.chiffrer(); garderDe('notes', Object.fromEntries(P.toutes.filter(j => j.change).map(j => [j.cle, j.change]))); if (!j.supprimee) moteur.essai([j.midi]); choisir(j.supprimee ? [] : [n], n); info(j.supprimee ? 'Note retirée' : n.nom + n.octave);
}
const DUREES = [[4, 'Ronde'], [3, 'Blanche pointée'], [2, 'Blanche'], [1.5, 'Noire pointée'], [1, 'Noire'], [2 / 3, 'Noire de triolet'], [.75, 'Croche pointée'], [.5, 'Croche'], [1 / 3, 'Croche de triolet'], [.25, 'Double croche'], [.125, 'Triple croche']]; let modeNote = false;
function panneauNote() {
  const h = $('#doigter'), j = choisie.jeu; h.classList.toggle('mode-note', modeNote || j.supprimee); $('#note-bas').disabled = j.supprimee || j.midi <= 21; $('#note-haut').disabled = j.supprimee || j.midi >= 108; $('#note-origine').disabled = !j.change; $('#note-suppr').disabled = j.supprimee; $('#vers-doigt').disabled = j.supprimee;
  const s = $('#note-duree'); s.disabled = j.supprimee; const L = DUREES.some(([d]) => Math.abs(d - j.duree) < .01) ? DUREES : [[j.duree, `${+j.duree.toFixed(2)} temps`.replace('.', ',')], ...DUREES]; s.replaceChildren(...L.map(([d, t]) => new Option(t, d, false, Math.abs(d - j.duree) < .01)));
}
let choisie = null; // note dont on peut changer le doigt
function corrigeable(n) {
  const h = $('#doigter'); choisie = n?.jeu && R.doigts && !actif && !attente && !annot.actif ? n : null; h.hidden = !choisie; if (!choisie) return; const j = n.jeu, F = doigtsPossibles(P.jouables, j); $('#doigter-note').textContent = n.nom + n.octave;
  for (const b of h.querySelectorAll('[data-f]')) { const f = +b.dataset.f; b.setAttribute('aria-pressed', f === j.doigt); b.disabled = !F.includes(f); b.title = b.disabled ? 'Impossible avec les autres notes de l’accord' : ''; } $('#doigter-auto').disabled = !j.corrige; panneauNote();
  const z = $('#zone').getBoundingClientRect(), v = vue.svgs[n.systeme].getBoundingClientRect(), s = P.systemes[n.systeme]; h.classList.toggle('en-haut', v.top + (n.y + s.margeHaut) * v.width / s.largeur > z.top + z.height / 2); // du côté opposé à la note
}
function changerDoigt(f) {
  if (!choisie || choisie.jeu.supprimee) return; const n = choisie; if (f && !doigtsPossibles(P.jouables, n.jeu).includes(f)) return; corriger(P.jouables, n.jeu, f); doigts(P); vue.chiffrer(); choisir([n], n);
  garderDe('doigts', Object.fromEntries(P.toutes.filter(j => j.corrige).map(j => [j.cle, j.corrige])));
}
const ANCIENS = ['premiers-pas', 'au-clair-de-la-lune', 'vous-dirai-je', 'ode-a-la-joie', 'frere-jacques', 'menuet-en-sol', 'vive-le-vent', 'row-your-boat']; // cours:1 à cours:8, avant les 20 leçons
async function ouvrir(quoi) {
  if (/^cours:\d$/.test(quoi ?? '')) quoi = 'cours:' + (ANCIENS[quoi.slice(6) - 1] ?? '');
  let part, src; if (seance) finSeance(); if (mesure) annulerMesure(); if (actif) pause(); garderVisite(); annot.basculer(false);
  if (quoi?.startsWith?.('cours:')) { const b = `morceaux/${quoi.slice(6)}/`, r = await fetch(b + 'partition.json', { cache: 'no-cache' }).catch(() => null); if (r?.ok) { part = await r.json(); src = part.systemes.map(s => b + s.image); } else quoi = null; }
  else if (quoi) { const c = await biblio.lire(quoi).catch(() => null); if (c) { part = structuredClone(c.partition); src = c.images.map(i => URL.createObjectURL(new Blob([i], { type: 'image/png' }))); } else quoi = null; }
  if (!part) { part = await (await fetch('partition.json', { cache: 'no-cache' })).json(); src = part.systemes.map(s => s.image); }
  urls.forEach(u => u.startsWith('blob:') && URL.revokeObjectURL(u)); urls = src; brut = JSON.stringify(part, null, 1); P = preparer(part, quoi); id = quoi; R.derniere = quoi; pos = passage = 0;
  $('#apprendre').href = 'apprendre.html' + (P.lecon ? `#${P.lecon}/morceau` : ''); $('#titre').textContent = P.titre; $('#auteur').textContent = P.compositeur; document.title = `${P.titre} – Lecteur de partition`;
  moteur.charger(P); if (attente) finAttente(); majReprises(); vue.charger(P, src); annot.charger(); $('#barre').max = P.dureeTotale; const n0 = P.mesures[0].n, n1 = P.mesures.at(-1).n;
  for (const c of ['#de', '#a']) { $(c).min = n0; $(c).max = n1; } const b = R.boucles[id ?? 'demo'] ?? {}; $('#de').value = b.de ?? Math.max(1, n0); $('#a').value = b.a ?? Math.min(n1, Math.max(1, n0) + 3); $('#boucle').setAttribute('aria-pressed', !!b.active);
  const c = P.controle, nb = c.incoherentes.length + c.ambigues.length; $('#nb').textContent = nb || ''; $('#nb').hidden = !nb;
  majBoucle(); majTempo(); placer(0); garder();
}
const sonnant = (t, net) => { const L = [], a = P.notes; let i = 0, z = a.length; while (i < z) { const m = i + z >> 1; if (a[m].debut < t - P.long - 1e-6) i = m + 1; else z = m; } for (; i < a.length && a[i].debut <= t + 1e-6; i++) { const n = a[i], f = n.debut + n.duree; if (!n.supprimee && t < f - (net ? 1e-6 : Math.min(.07, n.duree * .2)) && !(n.portee ? !R.bas : !R.haut)) L.push(n); } return L; };
const lisible = L => [...new Map(L.filter(n => !n.liee || !L.some(o => o !== n && o.midi === n.midi)).sort((a, b) => a.midi - b.midi).map(n => [n.midi, n.nom + n.octave])).values()].join(' ');
function choisir(L, bulle) { vue.surligner(L); clavier.allumer(L); vue.bulle(bulle); corrigeable(bulle); }
const info = t => { const o = $('#info'); if (o.textContent !== t) o.textContent = o.title = t; };
const remplirRail = i => i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min || 1));
function reperer(t) { const m = P.mesures[vue.mesureA(Math.min(t, P.dureeTotale - 1e-3))]; $('#mesure').textContent = `Mesure ${m.n} / ${P.mesures.at(-1).n}${fois(P.mesures.indexOf(m))}`; if (document.activeElement !== $('#barre') || !$('#barre').matches(':active')) $('#barre').value = t; $('#barre').setAttribute('aria-valuetext', `Mesure ${m.n}`); remplirRail($('#barre')); }
// « 2e fois » quand la mesure en cours est rejouée
function fois(i) { const O = moteur.boucle ? null : moteur.ordre; if (!O) return ''; let k = 0; for (let j = 0; j <= passage && j < O.length; j++) if (O[j].m.a <= i && i <= O[j].m.z) k++; return k > 1 ? ` (${k}e fois)` : ''; }
function majReprises() { const b = $('#reprises'); b.hidden = !P.ordre; b.setAttribute('aria-pressed', R.reprises); moteur.ordre = R.reprises ? P.ordre : null; if (P.ordre) b.title = `Reprises : mesures ${enTexte(P.mesures, P.ordre)}`; passage = Math.max(0, moteur.segmentDe(pos, passage)); }
function placer(t, bulle, suivre = true) { // en pause
  pos = Math.min(Math.max(0, t), P.dureeTotale); passage = Math.max(0, moteur.segmentDe(pos, passage)); const q = Math.min(pos, P.dureeTotale - 1e-3); vue.curseur(q); if (suivre) vue.suivre(q, true); const L = bulle ? bulle.supprimee ? [] : [bulle] : sonnant(q, true); choisir(L, bulle); info(bulle ? bulle.nom + bulle.octave : lisible(L)); reperer(pos); if (attente && !actif) etape(pos, true);
}

// ---------- Lecture ----------
const bornes = () => { const M = P.mesures, n0 = M[0].n; let a = Math.round(+$('#de').value) - n0, z = Math.round(+$('#a').value) - n0; a = Math.min(Math.max(0, a || 0), M.length - 1); z = Math.min(Math.max(a, z || 0), M.length - 1); return { a, z, debut: M[a].debut, fin: M[z].debut + M[z].duree }; };
function majBoucle() { const on = $('#boucle').getAttribute('aria-pressed') === 'true', b = bornes(); moteur.boucle = on ? b : null; vue.boucle(on ? b : null); const g = $('#plage'); g.hidden = !on; g.style.setProperty('--a', b.debut / P.dureeTotale); g.style.setProperty('--z', b.fin / P.dureeTotale); R.boucles[id ?? 'demo'] = { active: on, de: b.a + P.mesures[0].n, a: b.z + P.mesures[0].n }; garder(); if (on && moteur.joue) { const t = moteur.position().b; if (t < b.debut || t >= b.fin) moteur.deplacer(b.debut); } }
function majTempo() { moteur.pct = R.tempo / 100; attente?.acc?.allure.remettre(); $('#tempo').value = R.tempo; remplirRail($('#tempo')); const b = P ? moteur.vitesse(moteur.joue ? moteur.position().b : pos) * 60 : 0; $('#valtempo').textContent = `${R.tempo} %`; $('#bpm').textContent = `♩ = ${Math.round(b)}`; }
function silence(b) { const S = seance ? 1 : mesure ? Math.max(1, R.silence) : R.silence; if (!S) return null; const m = P.mesures[vue.mesureA(b)], [n, d] = m.chiffrage.split('/').map(Number), comp = d >= 8 && n > 3 && n % 3 === 0; return { battements: S * n * 4 / d, temps: S * (comp ? n / 3 : n) }; }
async function jouer() {
  if (!P || actif) return; actif = true; etat(true); let b = pos; if (pos >= P.dureeTotale - 1e-3) b = passage = 0; const bl = moteur.boucle; if (bl && (b < bl.debut - 1e-6 || b >= bl.fin - 1e-6)) b = bl.debut;
  pos = b; placer(b); vue.libreJusque = 0; vue.marquer(); if (mesure) preparerMesure(b); const charge = setTimeout(() => info('Chargement des sons…'), 250);
  try { if (!await moteur.lire(b, silence(b), passage)) return; } catch (e) { actif = false; etat(false); info('Son indisponible : ' + e.message); return; } finally { clearTimeout(charge); }
  info(''); veille(true); requestAnimationFrame(image);
}
function pause() { if (mesure?.on) return conclureMesure(); arreter(); }
function arreter() { const q = moteur.joue ? moteur.position() : { b: pos }; actif = false; moteur.stop(); etat(false); veille(!!attente); vue.decompte(null); passage = q.fini ? 0 : q.o ?? passage; placer(q.fini ? 0 : q.b, null, false); }
const etat = on => { if (on) attente?.acc?.arreter(); if (attente) guider(); const b = $('#lecture'); b.dataset.joue = on; b.setAttribute('aria-label', on ? 'Pause' : 'Lecture'); b.title = (on ? 'Pause' : 'Lecture') + ' (espace)'; };
function image() {
  if (!actif || !moteur.joue) return; const q = moteur.position(); suivi.activite('lecteur', piece()); if (mesure?.on && (q.fini || seance && q.tour > mesure.tour0)) { moteur.stop(); mesure.fin = setTimeout(conclureMesure, 350 + midi.retard() * 1000); return; } if (q.fini) { pause(); return; }
  pos = q.b; passage = q.o ?? passage; const t = Math.min(q.b, P.dureeTotale - 1e-3), L = sonnant(t, !!q.compte); vue.curseur(t); vue.suivre(t); vue.surligner(L); clavier.allumer(mesure && !midi.reglages.montrer ? [] : L); info(lisible(L)); vue.decompte(q.compte ?? null, t); reperer(t); requestAnimationFrame(image);
}
let verrou = null; async function veille(on) { try { if (on) verrou = await navigator.wakeLock?.request('screen'); else { await verrou?.release(); verrou = null; } } catch { /* */ } }

// ---------- Mon piano : la partition attend la bonne note ----------
function chercher(t, inclus) { // prochain accord des mains choisies, dans l'ordre de jeu
  const N = P.jouables.filter(n => !n.ornement && (attente?.acc ? +!!n.portee === attente.acc.main : n.portee ? R.bas : R.haut)), bl = moteur.boucle, O = bl ? [{ a: bl.debut, z: bl.fin }] : moteur.ordre ?? [{ a: 0, z: P.dureeTotale + 1 }]; let i = bl ? 0 : Math.max(0, moteur.segmentDe(t, passage)), min = t + (inclus ? -1e-4 : .02);
  if (bl && (t < bl.debut - 1e-4 || t >= bl.fin)) min = bl.debut - 1e-4;
  for (let tour = 0; tour <= O.length; tour++) { const s = O[i], n = s && N.find(n => n.debut >= min && n.debut >= s.a - 1e-4 && n.debut < s.z - 1e-4); if (n) return { t: n.debut, passage: i, notes: N.filter(o => Math.abs(o.debut - n.debut) < .02) }; if (++i >= O.length) { if (!bl) return null; i = 0; } min = O[i].a - 1e-4; } return null;
}
const main = () => attente?.acc || R.haut || R.bas;
function terminer() { const { vus, justes } = attente, T = `Terminé : ${justes} sur ${vus} du premier coup`; garderVisite(); attente.vus = attente.justes = 0; attente.repos = true; passage = 0; placer(moteur.boucle?.debut ?? 0); attente.repos = false; info(T); $('#guide-texte').textContent = T + '. Tu peux recommencer.'; }
function etape(t, inclus) {
  const acc = attente.acc, ici = { t, passage }, route = B => chemin(ici, B, { boucle: moteur.boucle, ordre: moteur.ordre, fin: P.dureeTotale }), e = chercher(t, inclus); if (e && seance && !inclus && e.t <= pos + 1e-6) { garderVisite(); return tourSeance(attente.justes >= Math.min(attente.vus - 1, Math.ceil(attente.vus * .85)) && attente.justes > 0, `${attente.justes} sur ${attente.vus} du premier coup`); } if (!e) { if (!main()) { attente.but = null; return info('Active Haut ou Bas'); } if (inclus) { attente.but = null; const d = moteur.boucle?.debut ?? 0; if (t > d + 1e-6) { passage = 0; placer(d); } else if (acc) { acc.arreter(); info('Rien à jouer pour cette main ici'); } return; } if (!acc) return terminer(); attente.but = null; attente.notes = []; vue.surligner([]); clavier.allumer([]); acc.suite(route(null), P.dureeTotale, () => { if (attente?.acc === acc) terminer(); }); return accompagner(); }
  const avant = pos; attente.but = new Set(e.notes.map(n => n.midi)); attente.notes = e.notes; attente.faits = new Set(); attente.rate = false; if (!moteur.boucle) passage = e.passage; pos = e.t;
  attente.admis = new Set(P.notes.filter(n => n.ornement && n.debut > avant - .5 && n.debut < e.t + 1 || n.debut < e.t - .02 && n.debut + n.duree > e.t + .02 || acc && +!!n.portee !== acc.main && n.debut > avant - .5 && n.debut < e.t + .5).map(n => n.midi)); // ornements, notes déjà tenues, main jouée par l'appli
  if (acc) { const S = inclus && Math.abs(e.t - t) < 1e-3 || attente.repos ? [] : route(e); if (inclus) acc.depuis(S, e.t); else acc.suite(S, e.t); vue.bulle(null); vue.libreJusque = 0; montrer(); return accompagner(); }
  vue.bulle(null); vue.curseur(e.t); vue.libreJusque = 0; let k = 0; const suit = () => { if (attente?.but && !actif && pos === e.t && k++ < 40) { vue.suivre(e.t); requestAnimationFrame(suit); } }; suit(); reperer(e.t); montrer();
}
// Accompagnement : le curseur avance avec l'appli jusqu'à la prochaine note du pianiste
let tourAcc = 0; function accompagner() {
  const j = ++tourAcc, acc = attente.acc; let k = 0; const pas = () => { if (j !== tourAcc || attente?.acc !== acc || actif) return; const q = acc.position(), t = Math.min(q.b, P.dureeTotale - 1e-3), seul = q.reste > 1.2 || !attente.but; vue.curseur(t); vue.suivre(t); reperer(t); if (seul !== !!attente.seul) { attente.seul = seul; guider(); } if (q.reste > 0 || k++ < 40) requestAnimationFrame(pas); }; attente.seul = false; pas();
}
function montrer() { const L = attente.notes.filter(n => !attente.faits.has(n.midi)); vue.surligner(L); clavier.allumer(midi.reglages.montrer ? L : []); info(midi.reglages.montrer ? 'Joue ' + lisible(L) : 'À toi'); guider(); }
// Bandeau du mode sans tempo : ce qu'il faut jouer, et ce que l'appli a entendu
function guider(faux) {
  const g = $('#guide'); g.hidden = !attente || !!seance || actif; if (g.hidden) return; const n = attente.notes?.filter(n => !attente.faits.has(n.midi)) ?? [], t = $('#guide-texte');
  $('#guide-titre').textContent = midi.reglages.montrer && n.length ? 'Joue ' + [...n].sort((a, b) => a.midi - b.midi).map(n => n.nom + n.octave).join(' + ') : attente.acc ? 'À toi : joue les notes entourées' : 'À toi : joue les notes sous le curseur'; t.dataset.e = faux ? 'faux' : '';
  if (attente.seul && !faux) { $('#guide-titre').textContent = 'Écoute : l’appli joue seule'; t.textContent = n.length ? `Ensuite, à toi : ${lisible(n)}.` : 'C’est la fin du morceau.'; return; }
  t.textContent = faux ?? (attente.entendu ? n.length < attente.but?.size ? 'Bien. Il manque encore cette note.' : attente.acc ? 'L’appli joue l’autre main et suit ta vitesse.' : 'La partition avance quand tu joues juste.' : midi.pianos().length ? 'La partition t’attend. Aucune note reçue de ton piano pour l’instant.' : 'La partition t’attend. Aucun piano détecté : joue sur le clavier à l’écran.');
}
$('#guide-fin').onclick = () => { finAttente(); placer(pos, null, false); };
function frapper(m) { // -> 'juste', 'faux' ou 'libre'
  suivi.activite('lecteur', piece()); if (!attente?.but || actif) return 'libre'; attente.entendu = true; if (!attente.but.has(m)) { if (attente.admis.has(m)) return 'libre'; attente.rate = true; const o = attente.notes.find(n => n.midi % 12 === m % 12 && !attente.faits.has(n.midi)); info(`${NOMS[m % 12]}${Math.floor(m / 12) - 1}${o ? ` : joue plus ${m < o.midi ? 'haut' : 'bas'}` : midi.reglages.montrer ? ` ✗ ${lisible(attente.notes.filter(n => !attente.faits.has(n.midi)))}` : ' ✗'}`); guider(`Reçu : ${NOMS[m % 12]}${Math.floor(m / 12) - 1}.${o ? ` C’est la bonne note, mais une octave trop ${m < o.midi ? 'bas' : 'haut'}.` : ' Ce n’est pas la bonne note.'}`); return 'faux'; }
  attente.faits.add(m); if (attente.faits.size < attente.but.size) { montrer(); return 'juste'; } attente.vus++; if (!attente.rate) attente.justes++; visiter(vue.mesureA(pos), attente.rate); etape(pos, false); return 'juste';
}
function finAttente() { garderVisite(); if (attente?.acc) { attente.acc.arreter(); if (attente.mains && R.haut && R.bas) { Object.assign(R, attente.mains); majMains(); } } attente = null; guider(); $('#piano').setAttribute('aria-pressed', false); veille(false); }
$('#piano').onclick = async () => {
  if (seance) return finSeance(); if (mesure) { annulerMesure(); return; } if (attente) { finAttente(); if (!actif) placer(pos, null, false); return; } if (actif) pause(); annot.basculer(false); try { moteur.reveiller(); } catch { /* le son doit s'ouvrir pendant l'appui */ } const deux = [0, 1].every(i => P.jouables.some(n => +!!n.portee === i && !n.ornement)), D = difficiles(travail(), P.mesures.length);
  const oui = midi.dialogue({ action: 'Commencer', montrer: true, texte: 'Avec les deux mains, joue toutes les notes affichées. Coupe Haut ou Bas pour n’en travailler qu’une. Sans piano, joue sur le clavier à l’écran.', son: () => moteur, modes: [
    { v: 'attente', t: 'Sans tempo', d: 'La partition t’attend et avance quand tu joues les bonnes notes.' },
    { v: 'accomp', t: 'Accompagné', non: !deux, d: deux ? 'Tu joues une main, l’appli joue l’autre et suit ta vitesse.' : 'Cette partition n’a qu’une seule main.', main: R.haut !== R.bas ? +R.bas : midi.reglages.main ?? 0 },
    { v: 'mesure', t: 'En mesure', d: 'Joue avec le métronome, puis découvre ton résultat : notes, rythme et nuances.' },
    { v: 'passages', t: 'Mes passages difficiles', non: !D.length, d: D.length ? `À travailler : ${D.slice(0, 3).map(nomPassage).join(', ')}.` : 'Joue d’abord la partition avec ton piano : l’appli notera les mesures à revoir.' }] });
  const mode = await oui; if (!mode || !P) return; try { moteur.reveiller(); } catch { /* sans son, la partition attend quand même */ } if (!R.haut && !R.bas) { R.haut = R.bas = true; majMains(); garder(); } if (mode === 'passages') return lancerSeance(D.slice(0, 3)); if (mode === 'mesure') return lancerMesure(); attente = { vus: 0, justes: 0 }; if (mode === 'accomp') { attente.acc = new Accompagnateur(moteur, midi.reglages.main); if (!R.haut || !R.bas) { attente.mains = { haut: R.haut, bas: R.bas }; R.haut = R.bas = true; majMains(); } } $('#piano').setAttribute('aria-pressed', true); veille(true); placer(pos);
};
midi.ecouter(e => { if (e.type === 'etat' && attente) guider(); if (e.type === 'on') { if (attente && actif && !mesure) pause(); // jouer pendant l'écoute rend la main au pianiste
  if (midi.reglages.son) moteur.enfoncer(e.midi, e.force); if (mesure?.on && actif) { frapperMesure(e.midi, e.timeStamp, e.force); clavier.jouee(e.midi, 'libre'); } else { clavier.jouee(e.midi, frapper(e.midi)); if (!attente && !actif && !mesure) info('Touche « Mon piano »'); } } else if (e.type === 'off') moteur.relacher(e.midi); });
midi.reconnecter();

// ---------- En mesure : jouer avec le métronome, puis voir le résultat ----------
let mesure = null, visite = null; const piece = () => ({ id: id ?? 'demo', titre: P.titre }), travail = () => { const T = lireDe('travail', id); return { m: T.m && typeof T.m === 'object' ? T.m : {} }; };
const nomPassage = p => { const n0 = P.mesures[p.a].n, n1 = P.mesures[p.z].n; return n0 === n1 ? `mesure ${n0}` : `mesures ${n0} à ${n1}`; };
// Sans tempo : part de notes hésitantes à chaque passage dans une mesure
function visiter(i, rate) { if (visite && visite.i !== i) garderVisite(); visite ??= { i, n: 0, f: 0 }; visite.n++; visite.f += rate ? 1 : 0; }
function garderVisite() { if (!visite) return; const T = travail(); noterMesure(T, visite.i, visite.f / visite.n); visite = null; garderDe('travail', T); }
function lancerMesure() { if (!R.haut && !R.bas) return info('Active Haut ou Bas'); mesure = { H: [], on: false }; $('#piano').setAttribute('aria-pressed', true); jouer(); }
function preparerMesure(b) {
  const bl = moteur.boucle, O = bl ? null : moteur.ordre ?? [{ a: 0, z: P.dureeTotale }], o = bl || !moteur.ordre ? 0 : moteur.segmentDe(b, passage), D = O && debuts(O); Object.assign(mesure, { on: true, depart: b, H: [], bl, O, D, tour0: moteur.tours ?? 0, l0: bl ? b - bl.debut : D[o] + b - O[o].a });
  for (const i of [0, 1]) moteur.couper(i, true); const s = silence(b); moteur.metro = { mes: s.temps / (seance ? 1 : Math.max(1, R.silence)), temps: battements(P.mesures) };
}
const deroule = q => { const M = mesure; if (q.avant !== undefined) return M.l0 - q.avant; if (M.bl) return ((q.tour ?? M.tour0) - M.tour0) * (M.bl.fin - M.bl.debut) + q.b - M.bl.debut; const o = moteur.ordre ? q.o ?? 0 : 0; return M.D[o] + q.b - M.O[o].a; };
function frapperMesure(m, quand, force) { suivi.activite('lecteur', piece()); mesure.H.push({ m, force, l: deroule(moteur.position(Math.max(0, performance.now() - quand) / 1000)) }); }
function lacherMesure() { clearTimeout(mesure?.fin); mesure = null; moteur.metro = null; for (const [i, c] of ['haut', 'bas'].entries()) moteur.couper(i, !R[c]); if (!seance) $('#piano').setAttribute('aria-pressed', false); }
function annulerMesure() { const on = mesure?.on; lacherMesure(); if (on || actif) arreter(); }
function conclureMesure() {
  const M = mesure, q = moteur.position(), v = moteur.vitesse(q.b), tot = M.bl ? M.bl.fin - M.bl.debut : M.D.at(-1) + M.O.at(-1).z - M.O.at(-1).a, arret = !M.fin, l1 = arret ? deroule(q) - .3 * v : seance ? tot : tot + 1e-3; // arrêté en route : les toutes dernières notes ne comptent pas
  const S = M.bl ? Array.from({ length: Math.max(1, Math.ceil(l1 / tot - 1e-6)) }, () => ({ a: M.bl.debut, z: M.bl.fin })) : M.O, r = juger(P, { H: M.H, S, l0: M.l0, l1, mains: [R.haut, R.bas], vitesse: b => moteur.vitesse(b) }), tempo = R.tempo; lacherMesure(); arreter(); window.lecteur.resultat = r;
  if (r.total && M.H.length) { const T = travail(); for (const [i, x] of r.mesures) noterMesure(T, i, (x.b + .5 * x.d) / x.t); garderDe('travail', T); vue.marquer(r.manquees, r.decalees); if (!seance && r.total >= 8) suivi.resultat(piece(), { notes: r.notes, tempo: r.notes >= 90 && r.rythme >= 75 ? tempo : 0 }); }
  if (seance && arret) return dire('En pause.', true); if (seance) return M.H.length ? tourSeance(r.notes >= 85 && r.rythme >= 70, `${r.bons} notes sur ${r.total}, ${r.rythme} % en mesure`) : dire('Je n’ai rien entendu. Vérifie que ton piano est branché.', true); if (M.H.length || !arret) bilanMesure(r, M, arret);
}
const NOMNUANCE = { inconnues: 'Réimporte cette partition pour que l’appli lise ses nuances.', 'sans-force': 'Le clavier à l’écran ne mesure pas la force : branche ton piano.', 'une-seule': 'Pas assez de nuances différentes dans ce passage pour comparer.' };
function bilanMesure(r, M, arret) {
  const d = document.createElement('dialog'); d.id = 'bilan-jeu'; const h = (n, t, c) => Object.assign(document.createElement(n), { textContent: t, className: c ?? '' }), D = difficiles(travail(), P.mesures.length).filter(p => [...r.mesures.keys()].some(i => i >= p.a && i <= p.z)), rang = (t, v, x) => { const l = h('div', '', 'rang-bilan'); l.append(h('span', t), h('b', v), h('p', x)); return l; };
  d.append(h('h2', !M.H.length ? 'Je n’ai rien entendu' : r.notes >= 95 && r.rythme >= 85 ? 'Très bien joué' : r.notes >= 80 ? 'Bon passage' : 'Encore un peu de travail'));
  if (!M.H.length) d.append(h('p', 'Vérifie que ton piano est branché, ou joue sur le clavier à l’écran.')); else {
    d.append(rang('Notes', `${r.bons} sur ${r.total}`, r.trop ? `${r.trop} note${r.trop > 1 ? 's' : ''} en trop.` : r.bons === r.total ? 'Aucune erreur.' : 'Les notes manquées sont entourées en rouge.'));
    if (r.bons) d.append(rang('Rythme', `${r.rythme} % en mesure`, (r.rythme < 100 ? 'Les notes décalées sont entourées en orange. ' : '') + (Math.abs(r.recul) > 45 ? `Tu joues en moyenne ${Math.abs(r.recul)} ms ${r.recul > 0 ? 'après' : 'avant'} le métronome.${r.recul > 0 && midi.pianos().length ? ' Si c’est toujours le cas, mesure le délai de ton piano.' : ''}` : '')));
    const N = r.nuances; d.append(rang('Nuances', { net: 'Bien marquées', plat: 'Peu marquées', inverse: 'À l’envers' }[N.etat] ?? 'Non notées', NOMNUANCE[N.etat] ?? (N.etat === 'net' ? `Force moyenne : ${N.L.map(x => `${x.v} ${x.f}`).join(', ')} sur 127.` : `Entre ${N.pire.de.v} et ${N.pire.a.v}, ta force passe de ${N.pire.de.f} à ${N.pire.a.f} sur 127. ${N.etat === 'plat' ? 'Creuse davantage la différence.' : 'Cela devrait être plus fort.'}`)));
  }
  const f = document.createElement('footer'), b = (t, c, fait) => { const x = h('button', t, c); x.onclick = () => { d.close(); fait?.(); }; f.append(x); }; if (D.length && M.H.length) b(`Travailler ${D[0].a === D[0].z ? 'la' : 'les'} ${nomPassage(D[0])}`, 'plein', () => lancerSeance(D.slice(0, 3))); b('Rejouer', D.length && M.H.length ? '' : 'plein', () => { if (!arret || pos >= P.dureeTotale) placer(moteur.boucle?.debut ?? 0); else placer(M.depart ?? 0); lancerMesure(); }); b('Fermer'); d.append(f); d.onclose = () => d.remove(); document.body.append(d); d.showModal();
}

// ---------- Séance sur les passages difficiles ----------
const majMains = () => { for (const [i, c] of ['haut', 'bas'].entries()) { $('#' + c).setAttribute('aria-pressed', R[c]); moteur.couper(i, !R[c]); } };
function dire(t, bouton) { $('#seance-texte').textContent = t; $('#seance-rejouer').hidden = !bouton; }
function lancerSeance(L) { if (attente) finAttente(); if (actif) pause(); annot.basculer(false); vue.marquer(); seance = { L, k: 0, i: 0, avant: { haut: R.haut, bas: R.bas, tempo: R.tempo }, E: etapes(P, L[0].a, L[0].z) }; $('#seance').hidden = false; $('#piano').setAttribute('aria-pressed', true); poserEtape(); }
function poserEtape(avant = '') {
  const s = seance, p = s.L[s.k], e = s.E[s.i], M = P.mesures; clearTimeout(s.h); R.haut = e.haut; R.bas = e.bas; R.tempo = e.tempo ?? s.avant.tempo; majMains(); majTempo(); moteur.boucle = { a: p.a, z: p.z, debut: M[p.a].debut, fin: M[p.z].debut + M[p.z].duree }; vue.boucle(moteur.boucle); $('#plage').hidden = true; const t = nomPassage(p); $('#seance-titre').textContent = `${t[0].toUpperCase()}${t.slice(1)} · étape ${s.i + 1} sur ${s.E.length}${s.L.length > 1 ? ` · passage ${s.k + 1} sur ${s.L.length}` : ''}`;
  dire(`${avant}${e.t[0].toUpperCase()}${e.t.slice(1)}.`); vue.libreJusque = 0; if (e.tempo) { attente = null; placer(moteur.boucle.debut); s.h = setTimeout(() => { if (seance === s && !actif) { mesure = { H: [], on: false }; jouer(); } }, avant ? 1800 : 900); } else { attente = { vus: 0, justes: 0 }; veille(true); placer(moteur.boucle.debut); }
}
function tourSeance(ok, texte) {
  const s = seance; if (!ok) return poserEtape(`${texte}. On recommence. `); s.i++; if (s.i < s.E.length) return poserEtape(`Bien : ${texte}. `); const p = s.L[s.k], T = travail(); for (let i = p.a; i <= p.z; i++) if (T.m[i]) T.m[i].e = Math.min(T.m[i].e, .1); garderDe('travail', T); // passage acquis
  s.k++; s.i = 0; if (s.k < s.L.length) { s.E = etapes(P, s.L[s.k].a, s.L[s.k].z); return poserEtape('Passage réussi ! Au suivant. '); } finSeance(); info('Séance terminée. Bravo !');
}
function finSeance() { const s = seance; if (!s) return; clearTimeout(s.h); clearTimeout(mesure?.fin); garderVisite(); attente = null; if (mesure) { mesure = null; moteur.metro = null; } if (actif) arreter(); seance = null; Object.assign(R, s.avant); majMains(); majTempo(); $('#seance').hidden = true; $('#piano').setAttribute('aria-pressed', false); majBoucle(); veille(false); placer(pos, null, false); garder(); }
$('#seance-passer').onclick = () => { if (mesure) annulerMesure(); else if (actif) arreter(); garderVisite(); const s = seance; s.i++; if (s.i >= s.E.length) { s.i = 0; s.k++; if (s.k >= s.L.length) return finSeance(); s.E = etapes(P, s.L[s.k].a, s.L[s.k].z); } poserEtape(); };
$('#seance-rejouer').onclick = () => poserEtape(); $('#seance-fin').onclick = () => finSeance();

// ---------- Annotations ----------
const annot = new Annotations(vue, $('#outils-annot'), { lire: () => lireDe('annot', id), garder: L => garderDe('annot', L), change: on => { $('#annoter').setAttribute('aria-pressed', on); if (on) { if (seance) finSeance(); if (mesure) annulerMesure(); if (actif) pause(); if (attente) finAttente(); choisir([]); vue.marquer(); } } });
$('#annoter').onclick = () => P && annot.basculer();

// ---------- Commandes ----------
const libre = () => { if (seance) finSeance(); if (mesure) annulerMesure(); }; // toucher aux réglages quitte la séance
const lecture = () => actif ? pause() : seance?.E[seance.i].tempo ? poserEtape() : jouer(); $('#lecture').onclick = lecture;
$('#debut').onclick = () => { if (seance) return poserEtape(); if (mesure) annulerMesure(); const b = moteur.boucle ? moteur.boucle.debut : 0; vue.libreJusque = 0; passage = 0; if (moteur.joue) moteur.deplacer(b, 0); else placer(b); };
$('#reprises').onclick = () => { libre(); R.reprises = !R.reprises; majReprises(); garder(); if (!moteur.joue) placer(pos, null, false); };
$('#barre').oninput = e => { const t = +e.target.value; libre(); vue.libreJusque = 0; if (moteur.joue) moteur.deplacer(Math.min(t, P.dureeTotale - .01)); else placer(t); };
$('#tempo').oninput = e => { const v = +e.target.value; libre(); R.tempo = v; majTempo(); garder(); };
$('#valtempo').onclick = () => { libre(); R.tempo = 100; majTempo(); garder(); };
for (const [c, i] of [['haut', 0], ['bas', 1]]) { const b = $('#' + c); const f = () => { b.setAttribute('aria-pressed', R[c]); moteur.couper(i, !R[c]); }; b.onclick = () => { libre(); R[c] = !R[c]; f(); garder(); if (P && !moteur.joue) placer(pos, null, false); }; f(); }
const noms = () => { $('#noms').setAttribute('aria-pressed', R.noms); $('#doigts').setAttribute('aria-pressed', R.doigts); $('#clavier').classList.toggle('sans-doigts', !R.doigts); vue.etiqueter(R.noms, R.doigts); }; for (const c of ['noms', 'doigts']) $('#' + c).onclick = () => { R[c] = !R[c]; noms(); garder(); if (choisie) corrigeable(choisie); }; noms();
for (const b of document.querySelectorAll('#doigter [data-f]')) b.onclick = () => changerDoigt(+b.dataset.f); $('#doigter-auto').onclick = () => changerDoigt(0); $('#doigter-fermer').onclick = () => choisir(sonnant(pos, true));
for (const [b, v] of [['#vers-note', true], ['#vers-doigt', false]]) $(b).onclick = () => { modeNote = v; if (choisie) panneauNote(); }; for (const [b, d] of [['#note-bas', -1], ['#note-haut', 1]]) $(b).onclick = () => choisie && changerNote(nommer(choisie.jeu.midi + d, choisie.jeu));
$('#note-duree').onchange = e => changerNote({ duree: +e.target.value }); $('#note-suppr').onclick = () => changerNote({ supprimee: true }); $('#note-origine').onclick = () => changerNote(null);
addEventListener('keydown', e => { if (!choisie || e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input[type=number], select, dialog')) return; if (/^[1-5]$/.test(e.key)) changerDoigt(+e.key); else if (e.key === 'Delete' || e.key === 'Backspace') changerDoigt(0); else if (e.key === 'Escape') choisir(sonnant(pos, true)); else return; e.preventDefault(); }); // 1 à 5, Suppr, Échap
$('#silence').value = R.silence; $('#silence').onchange = e => { R.silence = +e.target.value; garder(); };
$('#boucle').onclick = e => { const b = e.currentTarget; libre(); b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); majBoucle(); };
for (const c of ['#de', '#a']) $(c).onchange = () => { libre(); const d = $('#de'), a = $('#a'); if (+a.value < +d.value) (c === '#de' ? a : d).value = $(c).value; const b = bornes(), n = P.mesures[0].n; d.value = b.a + n; a.value = b.z + n; majBoucle(); };
const choixVue = m => { R.vue = m; $('#v-defile').setAttribute('aria-pressed', m === 'defile'); $('#v-page').setAttribute('aria-pressed', m === 'page'); vue.changer(m); garder(); if (choisie) corrigeable(choisie); };
$('#v-defile').onclick = () => choixVue('defile'); $('#v-page').onclick = () => choixVue('page');
$('#zone').addEventListener('click', e => { if (!P || annot.actif) return; const c = vue.viser(e); if (!c) return; if (seance || mesure) return; if (actif) { if (moteur.joue) { vue.libreJusque = 0; moteur.deplacer(c.note ? Math.max(0, c.note.debut) : c.t); } return; } if (c.note) { if (!c.note.supprimee) moteur.essai([c.note.midi]); placer(c.note.debut, c.note, false); } else placer(c.t, null, false); });
addEventListener('keydown', e => { if (e.code !== 'Space' || e.target.closest('input[type=number], dialog, select')) return; e.preventDefault(); if (!e.repeat) lecture(); });
// Flèches : mesure précédente ou suivante
addEventListener('keydown', e => {
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || !P || e.ctrlKey || e.altKey || e.metaKey || e.target.closest('input, select, dialog')) return; e.preventDefault(); if (seance || mesure) return;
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
    if (f.id) { const s = Object.assign(document.createElement('button'), { className: 'discret', textContent: 'Supprimer' }); s.onclick = async () => { if (!confirm(`Supprimer « ${f.titre} » de ce navigateur ?`)) return; await biblio.supprimer(f.id); delete R.boucles[f.id]; for (const g of GENRES) localStorage.removeItem(cleDe(g, f.id)); if (f.id === id) await ouvrir(null); garder(); remplir(); }; li.append(s); } ul.append(li);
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
// Sauvegarde et transfert
let pret = null; const etatSauve = (t, c = '') => { const p = $('#etat-sauvegarde'); p.textContent = t; p.className = c || 'note'; }, partage = /iPad|iPhone/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
function telecharger(f) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); }
$('#sauvegarder').onclick = async e => { const b = e.currentTarget;
  if (pret) { const f = pret; pret = null; b.textContent = 'Sauvegarder'; try { await navigator.share({ files: [f] }); etatSauve('Sauvegarde enregistrée. Ouvre ce fichier avec « Restaurer » sur l’autre appareil.'); } catch (x) { if (x.name !== 'AbortError') telecharger(f); else etatSauve('Sauvegarde annulée.'); } return; }
  b.disabled = true; etatSauve('Préparation…'); try { const { fichier: f, nb } = await donnees.sauvegarder(), t = `${nb} partition${nb > 1 ? 's' : ''}, ${(f.size / 1e6).toFixed(1).replace('.', ',')} Mo`; if (partage && navigator.canShare?.({ files: [f] })) { pret = f; b.textContent = 'Enregistrer le fichier'; etatSauve(`Sauvegarde prête : ${t}. Touche « Enregistrer le fichier ».`); } else { telecharger(f); etatSauve(`Sauvegarde téléchargée : ${t}. Ouvre ce fichier avec « Restaurer » sur l’autre appareil.`); } } catch (x) { etatSauve('Sauvegarde impossible : ' + x.message, 'erreur'); } b.disabled = false; };
$('#restaurer').onclick = () => $('#fichier-sauvegarde').click(); $('#fichier-sauvegarde').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) restaurer(f); };
async function restaurer(f) { libre(); if (!dlg.open) { remplir(); dlg.showModal(); } etatSauve('Lecture de la sauvegarde…'); try { const r = await donnees.restaurer(await donnees.ouvrir(f)); R.boucles = JSON.parse(localStorage.getItem(CLE))?.boucles ?? R.boucles; await ouvrir(id); remplir(); etatSauve(`${r.ajoutees ? `${r.ajoutees} partition${r.ajoutees > 1 ? 's ajoutées' : ' ajoutée'}` : 'Aucune nouvelle partition'}. Tes corrections, tes annotations et ta progression sont réunies.`); } catch (x) { etatSauve(x.message, 'erreur'); } }
const depot = on => { $('#depot').hidden = !on; };
addEventListener('dragover', e => { e.preventDefault(); if (e.dataTransfer?.types.includes('Files')) depot(true); }); addEventListener('dragleave', e => { if (!e.relatedTarget) depot(false); }); addEventListener('drop', e => { e.preventDefault(); depot(false); const f = e.dataTransfer.files[0]; if (f) /\.json$/i.test(f.name) ? restaurer(f) : importer(f); });
function rapport() {
  const c = P.controle, h = $('#contenu'); h.replaceChildren(); $('#resume').textContent = `${P.mesures.length} mesures et ${P.jouables.length} notes lues.`;
  const bloc = (t, L, vide) => { h.append(Object.assign(document.createElement('h3'), { textContent: t })); if (!L.length) { h.append(Object.assign(document.createElement('p'), { textContent: vide })); return; } const ul = document.createElement('ul'); for (const x of L) { const li = document.createElement('li'); if (x.mesure !== undefined) { const b = Object.assign(document.createElement('button'), { className: 'lien', textContent: `Mesure ${x.mesure}` }); b.onclick = () => { $('#rapport').close(); if (actif) pause(); placer(P.mesures[x.mesure - P.mesures[0].n].debut); }; li.append(b, ' : ' + x.texte); } else li.textContent = x; ul.append(li); } h.append(ul); };
  bloc('Mesures incohérentes', c.incoherentes, 'Toutes les mesures ont le bon nombre de temps.'); bloc('Notes ambiguës', c.ambigues, 'Aucune.'); if (c.choix.length) bloc('Choix d’interprétation', c.choix, ''); $('#rapport').showModal();
}
$('#controle').onclick = () => P && rapport(); $('#controle2').onclick = () => { dlg.close(); if (P) rapport(); };
$('#exporter').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([brut], { type: 'application/json' })); a.download = 'partition.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); };
for (const b of document.querySelectorAll('dialog [data-fermer]')) b.onclick = () => b.closest('dialog').close();

window.lecteur = { annot, get seance() { return seance; }, get mesure() { return mesure; }, get attente() { return attente; }, moteur, vue, clavier, get partition() { return P; }, get position() { return pos; }, get enLecture() { return actif; } };
// Morceau d'une leçon : index.html?morceau=3
const demande = new URLSearchParams(location.search).get('morceau'); if (/^[a-z0-9-]+$/.test(demande ?? '')) { R.derniere = 'cours:' + demande; history.replaceState(null, '', location.pathname); }
const voulue = new URLSearchParams(location.search).get('partition'); if (/^[\w:-]+$/.test(voulue ?? '')) { R.derniere = voulue === 'demo' ? null : voulue; history.replaceState(null, '', location.pathname); }
choixVue(R.vue); ouvrir(R.derniere).catch(e => info('Partition introuvable : ' + e.message));
