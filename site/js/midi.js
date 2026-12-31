// Piano branché en MIDI (USB ou Bluetooth), partagé par le lecteur et les leçons.
const CLE = 'piano'; let acces = null, refus = false, pedale = false; const pris = new Set(), abonnes = new Set(), tenues = new Set(), recents = new Map();
export const reglages = { son: true, montrer: true, delai: 0 }; try { Object.assign(reglages, JSON.parse(localStorage.getItem(CLE))); } catch { /* */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(reglages)); } catch { /* */ } };
export const retard = () => pianos().length ? reglages.delai / 1000 : 0; // secondes entre la touche et sa réception
let essai = null; // pendant la mesure du délai, les notes ne vont qu'à elle
export const possible = () => !!navigator.requestMIDIAccess;
// iPad et iPhone : Safari (et Chrome, même moteur) ne reçoit pas les pianos ; l'iPad se présente comme un Mac tactile
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
// Web MIDI Browser (iPad) donne une liste que ni « for…of » ni « [...] » ne savent parcourir, seulement forEach
const entrees = () => { const L = []; acces?.inputs?.forEach(i => L.push(i)); return L; };
export const pianos = () => entrees().filter(i => i.state !== 'disconnected').map(i => i.name || 'Piano');
export const ecouter = f => { abonnes.add(f); return () => abonnes.delete(f); };
const dire = o => { for (const f of [...abonnes]) f(o); };
function recevoir(e) {
  const [s, m, v] = e.data, k = s & 0xf0, ici = performance.now(), quand = Math.abs(ici - e.timeStamp) < 1000 ? e.timeStamp : ici; // horodatage absent ou d'une autre horloge : l'heure de réception
  if (k === 0x90 && v) { // certains pianos envoient chaque note sur deux ports
    const r = recents.get(m); if (r && r.port !== e.target && quand - r.t < 8) return; recents.set(m, { port: e.target, t: quand }); tenues.delete(m); if (essai) return essai(quand); dire({ type: 'on', midi: m, force: v / 127, timeStamp: quand - reglages.delai });
  } else if (k === 0x80 || k === 0x90) pedale ? tenues.add(m) : dire({ type: 'off', midi: m });
  else if (k === 0xB0 && m === 64) { pedale = v >= 64; if (!pedale) { for (const n of tenues) dire({ type: 'off', midi: n }); tenues.clear(); } }
}
// Chaque piano n'est ouvert qu'une fois : l'ouverture, même ratée, prévient la page et relancerait brancher() sans fin
const vus = new Set();
function brancher() {
  for (const i of entrees()) {
    if (i.state === 'disconnected') { vus.delete(i); pris.delete(i); continue; } if (vus.has(i)) continue; vus.add(i); i.onmidimessage = recevoir;
    i.open?.().then(() => { if (pris.delete(i)) dire({ type: 'etat' }); }, () => { pris.add(i); dire({ type: 'etat' }); });
  } dire({ type: 'etat' });
}
export async function connecter() {
  if (acces) { if (pris.size) { for (const i of pris) vus.delete(i); brancher(); } return; } if (!possible()) return; // piano pris ailleurs : un nouvel essai à chaque ouverture de la fenêtre
  try { acces = await navigator.requestMIDIAccess(); refus = false; acces.onstatechange = brancher; brancher(); } catch { refus = true; dire({ type: 'etat' }); }
}
// Au chargement : seulement si l'accès a déjà été accordé, pour ne rien demander sans geste
export async function reconnecter() { if (IOS && possible()) return connecter(); try { if ((await navigator.permissions.query({ name: 'midi' })).state === 'granted') await connecter(); } catch { /* */ } }
const etat = () => { const L = pianos(); return !possible() ? IOS ? 'Safari ne peut pas recevoir un piano. Il faut passer par une app gratuite.' : 'Ce navigateur ne peut pas recevoir un piano. Utilise Chrome ou Edge, à l’adresse localhost ou en https.' : refus ? 'L’accès au piano a été refusé. Autorise les appareils MIDI dans les réglages du site, puis recharge la page.' : !acces ? 'Le navigateur va te demander l’autorisation d’utiliser ton piano.' : L.length && pris.size >= L.length ? `${[...new Set(L)].join(', ')} est détecté, mais une autre application l’utilise. Ferme-la (logiciel de musique, autre onglet), puis débranche et rebranche le piano.` : L.length ? `Piano branché : ${[...new Set(L)].join(', ')}. Joue une touche pour vérifier.` : IOS ? 'Aucun piano détecté. Allume-le, puis choisis-le dans le menu Bluetooth MIDI de cette app, pas dans les Réglages.' : 'Aucun piano détecté. Branche-le en USB et allume-le : il apparaîtra ici.'; };
const AIDE = () => `<ol class="aide-ipad"><li>Installe <a href="https://apps.apple.com/app/id953846217" target="_blank" rel="noopener">Web MIDI Browser</a> depuis l’App Store.</li><li>Allume le piano et le Bluetooth, sans choisir le piano dans les Réglages.</li><li>Dans Web MIDI Browser, ouvre le menu Bluetooth MIDI et choisis ton piano.</li><li>Dans cette même app, ouvre l’adresse <b>${location.host}${location.pathname}</b></li><li>Touche de nouveau le bouton du piano : « Piano branché » doit s’afficher.</li></ol><p class="note">Cette app garde ses propres partitions et sa propre progression, à part de Safari.</p><p class="note">Le piano n’apparaît pas ? Ferme les autres apps de piano. S’il est déjà dans les Réglages Bluetooth, oublie-le, puis recommence.</p>`;
// Mesure du délai : on joue avec le métronome, l'écart médian est ce qu'il faut compenser
const PAS = .75, ECOUTE = 4, BATTEMENTS = 12;
function mesurer(M, boite, fini) {
  const c = M.ctx, t0 = c.currentTime + .3, coups = new Map(), clics = []; let h = 0;
  for (let i = 0; i < ECOUTE + BATTEMENTS; i++) { M.clic(t0 + i * PAS, i % 4 === 0); clics.push([...M.clics].at(-1)); }
  const entendu = () => c.currentTime - Math.min(.3, c.outputLatency || c.baseLatency || 0) - t0;
  essai = quand => { const e = entendu() - Math.max(0, performance.now() - quand) / 1000, k = Math.floor((e + .15) / PAS); if (k >= ECOUTE && k < ECOUTE + BATTEMENTS && !coups.has(k)) coups.set(k, (e - k * PAS) * 1000); };
  const arreter = () => { clearInterval(h); essai = null; for (const o of clics) try { o.stop(); } catch { /* */ } };
  h = setInterval(() => {
    const k = Math.floor(entendu() / PAS); if (entendu() < (ECOUTE + BATTEMENTS) * PAS) { boite.textContent = k < ECOUTE ? 'Écoute les quatre premiers battements…' : `Joue une touche sur chaque battement : ${Math.min(BATTEMENTS, k - ECOUTE + 1)} sur ${BATTEMENTS}`; return; }
    arreter(); const L = [...coups.values()].sort((a, b) => a - b), med = (L[L.length >> 1] + L[L.length - 1 >> 1]) / 2, ecarts = L.map(x => Math.abs(x - med)).sort((a, b) => a - b);
    if (L.length < 8) return fini(null, L.length ? `Seulement ${L.length} note${L.length > 1 ? 's' : ''} reçue${L.length > 1 ? 's' : ''} sur ${BATTEMENTS}. Recommence en jouant sur chaque battement.` : 'Aucune note reçue. Vérifie que ton piano est branché.');
    if (ecarts[Math.floor(L.length * .75)] > 60) return fini(null, 'Tes notes étaient trop irrégulières pour une mesure fiable. Recommence, une note par battement.');
    fini(med < 15 ? 0 : Math.round(med));
  }, 60); return arreter;
}
// Fenêtre de branchement -> vrai si l'on commence
export function dialogue({ texte, action, montrer, son, modes }) { // modes : [{ v, t, d, non? }] -> la valeur choisie
  return new Promise(fini => {
    const d = document.createElement('dialog'); d.id = 'fen-piano'; d.innerHTML = `<h2>Jouer sur mon piano</h2><p>${texte}</p>${modes ? `<div class="modes-piano" role="radiogroup" aria-label="Façon de jouer">${modes.map((m, i) => `<label class="case"><input type="radio" name="mode" value="${m.v}" ${i ? '' : 'checked'} ${m.non ? 'disabled' : ''}> <b>${m.t}</b> <small>${m.d}</small></label>${m.main !== undefined && !m.non ? `<div class="mains-piano" role="radiogroup" aria-label="Main que tu joues" hidden><span>Je joue</span>${['Main droite', 'Main gauche'].map((t, k) => `<label><input type="radio" name="main" value="${k}" ${k === m.main ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>` : ''}`).join('')}</div>` : ''}<p class="etat-piano" role="status"></p>${IOS && !possible() ? AIDE() : ''}<label class="case"><input type="checkbox" data-r="son"> Entendre mes notes dans l’app <small>(à décocher si ton piano a déjà son propre son)</small></label>${montrer ? '<label class="case"><input type="checkbox" data-r="montrer"> Montrer les touches à jouer</label>' : ''}${son && possible() ? '<div class="delai"><p role="status"></p><p class="actions"><button data-mesurer>Mesurer le délai</button><button data-zero>Remettre à zéro</button></p></div>' : ''}<footer><button class="plein" data-ok>${action}</button><button data-non>Fermer</button></footer>`;
    const z = d.querySelector('.delai'), dit = z?.querySelector('p'), bm = z?.querySelector('[data-mesurer]'), b0 = z?.querySelector('[data-zero]'); let arreter = null, prepare = false;
    const majDelai = t => { if (!z || arreter || prepare) return; z.hidden = !pianos().length; bm.textContent = 'Mesurer le délai'; b0.hidden = !reglages.delai; dit.textContent = t ?? (reglages.delai ? `Délai compensé : ${reglages.delai} ms.` : 'L’app te trouve toujours en retard, surtout en Bluetooth ? Mesure le délai de ton piano.'); };
    const p = d.querySelector('.etat-piano'), maj = () => { p.textContent = etat(); p.dataset.branche = pianos().length > 0; majDelai(); }, fin = ecouter(o => { if (o.type === 'etat') maj(); else if (o.type === 'on') { p.textContent = `Ton piano fonctionne : ${['Do', 'Do♯', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'][o.midi % 12]}${Math.floor(o.midi / 12) - 1} reçu.`; p.dataset.branche = true; } }); let oui = false; maj();
    for (const c of d.querySelectorAll('[data-r]')) { c.checked = reglages[c.dataset.r]; c.onchange = () => { reglages[c.dataset.r] = c.checked; garder(); }; }
    if (z) {
      bm.onclick = async () => {
        if (arreter) { arreter(); arreter = null; return majDelai(); } if (prepare) return;
        const M = son(); if (M.joue && !M.position().fini) { dit.textContent = 'Arrête d’abord l’exercice en cours.'; return; }
        prepare = true; dit.textContent = 'Chargement…'; await M.reveiller(); prepare = false; if (!d.isConnected) return; bm.textContent = 'Arrêter'; b0.hidden = true;
        arreter = mesurer(M, dit, (ms, t) => { arreter = null; if (ms !== null) { reglages.delai = ms; garder(); t = ms ? `Délai mesuré : ${ms} ms. L’app en tient compte.` : 'Aucun délai à compenser.'; } majDelai(t); });
      };
      b0.onclick = () => { reglages.delai = 0; garder(); majDelai(); };
    }
    const mains = d.querySelector('.mains-piano'); if (mains) for (const r of d.querySelectorAll('[name=mode]')) r.onchange = () => { mains.hidden = d.querySelector('[name=mode]:checked').value !== 'accomp'; };
    d.querySelector('footer [data-ok]').onclick = () => { oui = modes ? d.querySelector('[name=mode]:checked').value : true; if (oui === 'accomp') { reglages.main = +mains.querySelector(':checked').value; garder(); } d.close(); }; d.querySelector('[data-non]').onclick = () => d.close(); d.onclose = () => { arreter?.(); fin(); d.remove(); fini(oui); }; document.body.append(d); d.showModal(); connecter();
  });
}
