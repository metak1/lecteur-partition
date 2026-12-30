// node outils/convertir.mjs partition.pdf [dossier]  ->  partition.json + img/   (par défaut dans site/, comme partition d'accueil)
import fs from 'node:fs'; import path from 'node:path'; import * as mupdf from '../site/vendor/mupdf/mupdf.js'; import { extraire } from '../site/js/extraire.js';
const [pdf, dossier = new URL('../site/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')] = process.argv.slice(2);
if (!pdf) { console.error('Usage : node outils/convertir.mjs partition.pdf [dossier]'); process.exit(1); }
try {
  const { partition, images } = await extraire(mupdf, fs.readFileSync(pdf), path.basename(pdf)); fs.mkdirSync(path.join(dossier, 'img'), { recursive: true });
  images.forEach((b, i) => fs.writeFileSync(path.join(dossier, partition.systemes[i].image), b)); fs.writeFileSync(path.join(dossier, 'partition.json'), JSON.stringify(partition, null, 1));
  const c = partition.controle; console.log(`${partition.titre} : ${partition.mesures.length} mesures, ${partition.notes.length} notes, ${images.length} systèmes`);
  for (const [t, L] of [['Mesures incohérentes', c.incoherentes], ['Notes ambiguës', c.ambigues]]) { console.log(`${t} : ${L.length || 'aucune'}`); for (const x of L) console.log(`  mesure ${x.mesure} : ${x.texte}`); } for (const x of c.choix) console.log('Choix : ' + x);
} catch (e) { console.error(e.message); process.exit(1); }
