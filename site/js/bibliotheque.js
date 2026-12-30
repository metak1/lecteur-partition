// Partitions importées, gardées dans le navigateur (IndexedDB). Rien n'est envoyé ailleurs.
const ouvrir = () => new Promise((ok, non) => {
  const r = indexedDB.open('lecteur-partition', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('fiches', { keyPath: 'id' }); r.result.createObjectStore('contenus'); };
  r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error);
});
const tx = async (mode, f) => { const db = await ouvrir(); return new Promise((ok, non) => { const t = db.transaction(['fiches', 'contenus'], mode), q = f(t); t.oncomplete = () => { db.close(); ok(q?.result); }; t.onerror = t.onabort = () => { db.close(); non(t.error); }; }); };
export const lister = async () => (await tx('readonly', t => t.objectStore('fiches').getAll())).sort((a, b) => b.date - a.date);
export const lire = id => tx('readonly', t => t.objectStore('contenus').get(id));
export const supprimer = id => tx('readwrite', t => { t.objectStore('fiches').delete(id); t.objectStore('contenus').delete(id); });
export const remettre = (fiche, partition, images) => tx('readwrite', t => { t.objectStore('fiches').put(fiche); t.objectStore('contenus').put({ partition, images }, fiche.id); }); // depuis une sauvegarde
export async function ajouter(partition, images) {
  const id = 'p' + Date.now().toString(36);
  await tx('readwrite', t => { t.objectStore('fiches').put({ id, titre: partition.titre, compositeur: partition.compositeur, date: Date.now() }); t.objectStore('contenus').put({ partition, images }, id); });
  navigator.storage?.persist?.(); return id;
}
