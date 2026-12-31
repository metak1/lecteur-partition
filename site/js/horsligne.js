// Usage sans connexion : actif seulement sur le site publié (https), pour que la version locale reste toujours à jour.
const actif = location.protocol === 'https:' || window.essaiHorsLigne, sw = navigator.serviceWorker;
const IOS = /iPad|iPhone/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, installee = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const dire = t => { const o = document.querySelector('#horsligne'); if (o) { o.hidden = !t; o.textContent = t; } };
const pret = () => dire('L’appli est gardée sur cet appareil : elle marche sans connexion.' + (IOS && !installee ? ' Pour l’avoir comme une app : bouton Partager, puis « Sur l’écran d’accueil ». Fais-le avant d’importer tes partitions, car l’app installée garde les siennes à part.' : ''));
let touche = false; for (const e of ['pointerdown', 'keydown', 'dragenter']) addEventListener(e, () => { touche = true; }, { capture: true, once: true });
function proposer(w) {
  const prendre = () => { sw.addEventListener('controllerchange', () => location.reload(), { once: true }); w.postMessage('activer'); }; if (!touche) return prendre(); if (document.querySelector('#nouvelle')) return;
  const d = document.createElement('div'); d.id = 'nouvelle'; d.setAttribute('role', 'status'); d.style.cssText = 'position:fixed;z-index:50;top:62px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:8px;width:max-content;max-width:calc(100vw - 16px);padding:7px 7px 7px 14px;border:1px solid var(--trait);border-radius:12px;background:var(--plan);color:var(--encre);box-shadow:0 3px 14px #0005;font-size:15px';
  const b = (t, f, c) => Object.assign(document.createElement('button'), { textContent: t, onclick: f, className: c }); d.append(Object.assign(document.createElement('span'), { textContent: 'Nouvelle version prête' }), b('Mettre à jour', prendre, 'plein'), b('Plus tard', () => d.remove(), '')); document.body.append(d);
}
import('./version.js').then(({ VERSION }) => { const o = document.querySelector('#version'); if (o) o.textContent = `Version du ${VERSION}.`; }).catch(() => {});
if (actif && !sw) dire('Dans ce navigateur, l’appli a besoin d’Internet.');
else if (actif) {
  sw.addEventListener('message', ({ data: { horsligne: h } }) => { if (h === 'pret') pret(); else if (h === 'interrompu') { if (!sw.controller) dire('Téléchargement interrompu : il reprendra à la prochaine ouverture.'); } else if (h !== undefined && !sw.controller) dire(`Téléchargement pour l’usage sans connexion : ${Math.round(h * 100)} %`); });
  if (sw.controller) pret(); else dire('Téléchargement pour l’usage sans connexion…');
  sw.register('sw.js', { updateViaCache: 'none' }).then(r => {
    // Nouvelle version : prise tout de suite si l'on n'a encore touché à rien, sinon proposée
    const surveiller = w => { if (w && sw.controller) w.addEventListener('statechange', () => { if (w.state === 'installed') proposer(w); }); };
    if (sw.controller) { if (r.waiting) proposer(r.waiting); surveiller(r.installing); r.addEventListener('updatefound', () => surveiller(r.installing)); }
    else { const w = r.installing, voir = () => { if (w.state === 'redundant') dire('Téléchargement interrompu : il reprendra à la prochaine ouverture.'); }; if (w) { voir(); w.addEventListener('statechange', voir); } } // le message du service worker peut arriver trop tôt
    let vu = Date.now(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - vu > 6e5) { vu = Date.now(); r.update().catch(() => {}); } }); // page restée ouverte
  }).catch(() => { if (!sw.controller) dire('Dans ce navigateur, l’appli a besoin d’Internet.'); });
}
