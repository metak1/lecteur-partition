// Garde toute l'appli sur l'appareil pour qu'elle marche sans connexion. La liste des fichiers vient de sw-liste.js (python outils/publier.py).
importScripts('sw-liste.js');
const CACHE = 'lecteur-partition', BASE = self.registration.scope, F = self.LISTE;
const cle = p => new URL(p, BASE).href + '?h=' + F[p]; // l'empreinte fait partie de la clé : seuls les fichiers modifiés sont retéléchargés
const dire = async m => { for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage(m); };
async function completer() {
  const c = await caches.open(CACHE), la = new Set((await c.keys()).map(r => r.url)), T = Object.keys(F), reste = T.filter(p => !la.has(cle(p))); let fait = T.length - reste.length, rate = false;
  const suite = async () => { for (let p; (p = reste.shift());) {
    const r = await fetch(new URL(p, BASE), { cache: 'no-cache' }); if (!r.ok) throw new Error(p + ' : ' + r.status);
    await c.put(cle(p), new Response(await r.blob(), { headers: { 'Content-Type': r.headers.get('Content-Type') ?? 'application/octet-stream' } })); // réponse neuve : une réponse redirigée serait refusée à l'ouverture d'une page
    fait++; if (!rate && (fait % 5 === 0 || fait === T.length)) dire({ horsligne: fait / T.length }); } };
  await Promise.all(Array.from({ length: 6 }, () => suite().catch(x => { rate = true; reste.length = 0; throw x; }))); // un échec arrête tout, sans qu'un pourcentage tardif cache le message
}
self.addEventListener('install', e => e.waitUntil(completer().catch(async x => { await dire({ horsligne: 'interrompu' }); throw x; })));
self.addEventListener('activate', e => e.waitUntil((async () => { const c = await caches.open(CACHE), bons = new Set(Object.keys(F).map(cle)); for (const r of await c.keys()) if (!bons.has(r.url)) await c.delete(r); await self.clients.claim(); await dire({ horsligne: 'pret' }); })()));
self.addEventListener('message', e => { if (e.data === 'activer') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(BASE)) return;
  let p = decodeURIComponent(u.href.slice(BASE.length).split(/[?#]/)[0]) || 'index.html'; if (!F[p] && F[p + '.html']) p += '.html'; if (!F[p] || p === 'sw-liste.js') return; // certains hébergeurs retirent « .html »
  e.respondWith((async () => (await (await caches.open(CACHE)).match(cle(p))) ?? fetch(e.request))());
});
