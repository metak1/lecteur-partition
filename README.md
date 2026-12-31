# Lecteur de partition de piano

App web : importe un PDF de partition vectoriel, l'analyse **dans le navigateur** et le joue. Aucun fichier n'est envoyé.

## Lancer en local
```
python lancer.py
```
puis http://localhost:8000. Depuis un téléphone sur le même Wi-Fi : `python lancer.py --reseau`.
Piano branché à un iPad : Safari ne gère pas le MIDI, il faut ouvrir l'adresse dans l'app gratuite Web MIDI Browser (vérifié avec le code que cette app ajoute aux pages, `python tests/test_webmidi_ios.py`, pas encore sur un vrai iPad) ; les étapes s'affichent dans l'appli avec l'icône de piano.
Le dossier `site/` est entièrement statique : il peut être déposé tel quel chez n'importe quel hébergeur.

## Mettre en ligne
1. `python outils/publier.py` (à refaire avant **chaque** mise en ligne, sinon les appareils gardent l'ancienne version).
2. Cloudflare > Workers & Pages > Create application > Pages > Upload assets : donner un nom, déposer le dossier `site`. Pour une mise à jour : même projet, nouveau déploiement.
- En https, `site/sw.js` garde toute l'appli sur l'appareil (35 Mo) ; une mise à jour ne retélécharge que les fichiers modifiés et s'applique dès qu'elle est téléchargée (ou se propose, si l'on est déjà en train d'utiliser la page). Sa date est affichée dans « Mes partitions ». En local, rien n'est gardé. Test : `python tests/test_horsligne.py`.
- `python outils/icones.py` refait les icônes. Les pages demandent aux moteurs de recherche de ne pas les référencer (`noindex`).

## Organisation
- `site/js/primitives.js` lit les glyphes et les traits du PDF (MuPDF), `extraire.js` en déduit hauteurs, durées, mesures et images, `rythme.js` place les voix dans le temps.
- `site/js/audio.js` moteur sonore, `vue.js` partition et clavier, `app.js` commandes, `bibliotheque.js` partitions importées (IndexedDB).
- `site/partition.json` et `site/img/` : partition d'accueil. Pour la remplacer : `node outils/convertir.mjs ma-partition.pdf`.

## Son du piano
- `site/son/` : 30 notes en trois forces de frappe, en stéréo, et les bruits de relâchement. `audio.js` choisit l'enregistrement selon la force ; le son moyen se charge en premier, les autres pendant la lecture.
- `interpretation.js` donne sa force à chaque note : nuances lues dans le PDF, mélodie en avant. Les soufflets (crescendo, decrescendo) ne sont pas lus.
- `python tests/test_son.py` mesure régularité, justesse, réponse à la force et saturation.

## Doigtés conseillés
- `site/js/doigtes.js` calcule les doigts de chaque main (écarts, passages du pouce, touches noires, notes tenues), suit les doigtés des manuels pour les gammes et arpèges, et respecte les doigtés imprimés que `extraire.js` lit dans le PDF. Le calcul se fait à l'ouverture : une partition déjà importée en profite aussi, seuls ses doigtés imprimés demandent une réimportation.
- Dans le lecteur, en pause : toucher une note ouvre le choix du doigt (touches 1 à 5, Suppr pour revenir au conseil). Les corrections, en brun, restent dans le navigateur (`localStorage`, une entrée par partition) et le reste se recalcule autour. Réimporter le PDF crée une nouvelle partition, sans elles. Test : `python tests/test_correction.py`.
- `node tests/doigtes.mjs` le compare aux manuels et aux doigtés imprimés des PDF de test ; `python tests/test_doigtes.py` teste l'affichage.

## Module « Apprendre »
- `site/apprendre.html` : 20 leçons en 3 niveaux (cours, exercices, 3 morceaux, bilan de niveau). Textes dans `site/js/cours/niveau1.js` à `niveau3.js`, questions dans `site/js/exercices.js`, dessin des portées dans `site/js/gravure.js`, figures LilyPond dans `site/figures/` (`python outils/figures.py`), morceaux dans `outils/morceaux.py`.
- `python outils/cours.py` refait les PDF (`site/cours/`) et les morceaux (`site/morceaux/`) après une modification des leçons.
- `python tests/test_apprendre.py mobile|bureau 1|2|3|4` le teste.

## Section « Technique »
- `site/technique.html` : 29 exercices (doigts, gammes, accords, arpèges, octaves, indépendance) dans toutes les tonalités, accords éclair, séance du jour, 12 façons de travailler. Écran dans `site/js/technique.js`, exercices dans `site/js/technique/exos.js`, tonalités et doigtés dans `theorie.js`, textes de méthode dans `methodes.js`.
- `python outils/technique.py` refait le cahier PDF (`site/cours/technique.pdf`).
- `node tests/technique.mjs` vérifie notes, mesures et doigtés de toutes les variantes ; `python tests/test_technique.py mobile|bureau 1|2` teste l'écran avec un piano simulé.

## Reprises, piano MIDI, révision
- `site/js/parcours.js` : ordre de jeu (reprises, fins numérotées, D.C., D.S., Fine, Coda) à partir des signes lus par `extraire.js`. Une partition importée avant cet ajout doit être réimportée.
- Délai du piano (Bluetooth) : mesuré dans la fenêtre du piano (leçons et Technique), retiré de l'heure de chaque note dans `midi.js`. Test : `python tests/test_delai.py`.
- `site/js/midi.js` : piano branché (Web MIDI : Chrome ou Edge, sur localhost ou en https), utilisé par le lecteur et les exercices.  Jouer pendant l’écoute remet la partition en attente. Test : `python tests/test_attente.py`.
- `site/js/revision.js` : une question ratée revient après 1, 3, 7 et 14 jours.
- `python tests/reprises.py` compare l'ordre de jeu à celui de LilyPond ; `python tests/test_piano.py mobile|bureau 1|2` teste le reste avec un piano simulé.

## Travailler un morceau
- **Corriger une note** : en pause, toucher la note puis « Note » (demi-ton, durée, retirer, revenir à la note lue). **Annoter** : crayon, surligneur, texte, gomme (`annoter.js`).
- **Mon piano** : « Sans tempo » (la partition attend), « Accompagné » (l'appli joue l'autre main, suit l'allure du pianiste et l'attend, `accompagner.js`), « En mesure » (résultat sur les notes, le rythme et les nuances, `mesure.js`), « Mes passages difficiles » (main droite, main gauche, les deux, puis 60, 80 et 100 % du tempo).
- Tolérance rythmique : 90 ms, après avoir retiré l'avance ou le retard moyen, affiché à part. Les nuances sont lues dans le PDF : une partition importée avant cet ajout doit être réimportée.
- **Oreille** (`oreille.js`) et **Progrès** (`progres.js`, temps compté par `suivi.js`) sont dans la page Apprendre.
- **Sauvegarde** (`donnees.js`) : Mes partitions > Sauvegarder crée un fichier, Restaurer le fusionne sur un autre appareil. Le délai du piano n'est pas repris, il dépend de l'appareil.
- Tests : `node tests/mesure.mjs` et `python tests/test_nouveautes.py [notes|annot|mesure|sauvegarde|oreille]`.

## Tests
`node tests/evaluer.mjs` compare l'extraction aux notes connues ; `python tests/test_app.py mobile` et `bureau` pilotent l’app, `python tests/test_ui.py` vérifie les autres tailles d’écran (Playwright, Edge).
`tests/generer.py` recrée les PDF de test.

## Licences
Sons : Salamander Grand Piano, Alexander Holm, CC BY 3.0, trois forces de frappe, convertis en mp3 (`python outils/sons.py DOSSIER`, paquets npm `@audio-samples/piano-mp3-*`). MuPDF : AGPL 3.0 (à respecter si le site est publié). Bravura (portées du cours et tests) : OFL. Morceaux des leçons : domaine public.
