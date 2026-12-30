// Usage sans connexion : actif seulement sur le site publié (https), pour que la version locale reste toujours à jour.
const actif = location.protocol === 'https:' || window.essaiHorsLigne, sw = navigator.serviceWorker;
const IOS = /iPad|iPhone/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, installee = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const dire = t => { const o = document.querySelector('#horsligne'); if (o) { o.hidden = !t; o.textContent = t; } };
const pret = () => dire('L’appli est gardée sur cet appareil : elle marche sans connexion.' + (IOS && !installee ? ' Pour l’avoir comme une app : bouton Partager, puis « Sur l’écran d’accueil ». Fais-le avant d’importer tes partitions, car l’app installée garde les siennes à part.' : ''));
if (actif && !sw) dire('Dans ce navigateur, l’appli a besoin d’Internet.');
else if (actif) {
  sw.addEventListener('message', ({ data: { horsligne: h } }) => { if (h === 'pret') pret(); else if (h === 'interrompu') { if (!sw.controller) dire('Téléchargement interrompu : il reprendra à la prochaine ouverture.'); } else if (h !== undefined && !sw.controller) dire(`Téléchargement pour l’usage sans connexion : ${Math.round(h * 100)} %`); });
  if (sw.controller) pret(); else dire('Téléchargement pour l’usage sans connexion…');
  sw.register('sw.js', { updateViaCache: 'none' }).then(r => {
    // Une nouvelle version, téléchargée la fois d'avant, prend place à l'ouverture
    if (r.waiting && sw.controller) { sw.addEventListener('controllerchange', () => location.reload(), { once: true }); r.waiting.postMessage('activer'); }
  }).catch(() => { if (!sw.controller) dire('Dans ce navigateur, l’appli a besoin d’Internet.'); });
}
