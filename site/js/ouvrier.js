// Analyse du PDF hors du fil principal : l'interface reste fluide pendant l'import.
self.onmessage = async ({ data }) => {
  try {
    const [mupdf, { extraire }] = await Promise.all([import('../vendor/mupdf/mupdf.js'), import('./extraire.js')]);
    const r = await extraire(mupdf, data.octets, data.nom, (texte, part) => self.postMessage({ texte, part }));
    self.postMessage({ fini: r }, r.images.map(i => i.buffer));
  } catch (e) { self.postMessage({ erreur: e.code ? e.message : `Analyse impossible : ${e.message}`, code: e.code }); }
};
