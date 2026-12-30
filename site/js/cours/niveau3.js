// Niveau 3 : jouer de vraies partitions (leçons 16 à 20)
import { F, C, G, image, retenir, conseil, table, petit, ex, nom, remplir, questions } from './outils.js';
export default [
{ code: 'hors', titre: 'Au-delà de la portée', but: 'Lire les notes très hautes ou très basses, et les changements en cours de route.', cours: `
<h2>Les lignes supplémentaires</h2>
<p>Au-delà de la portée, on ajoute de petites lignes. Continue de compter comme sur la portée, ou pars d’un repère : en clé de sol, <b>La</b> est sur la 1<sup>re</sup> ligne ajoutée au-dessus et <b>Do</b> sur la 2<sup>e</sup>.</p>
${F({ haut: 'sol5-0 la5-0 si5-0 do6-0 | si3-0 la3-0 |', noms: true, esp: 1.2 })}
<p>En clé de fa, <b>Mi</b> est sur la 1<sup>re</sup> ligne ajoutée au-dessous, et <b>Do</b> sur la 2<sup>e</sup>. Les deux clés se répondent : deux lignes au-dessus en clé de sol, deux lignes au-dessous en clé de fa, c’est toujours un Do.</p>
${F({ bas: 'do4-0 ré4-0 mi4-0 | fa2-0 mi2-0 ré2-0 do2-0 |', noms: true, esp: 1.2 })}
<h2>L’octave</h2>
<p>Pour éviter trop de lignes, on écrit <b>8va</b>, ou simplement <b>8</b>, au-dessus du passage : on le joue <b>une octave plus haut</b>, tant que dure le pointillé. Sous la portée, <b>8vb</b> demande une octave plus bas.</p>
${G('ottava', 'Quatre notes sous un signe 8va', 'Ce qui est écrit')}
${G('ottava-jouee', 'Les mêmes notes une octave plus haut', 'Ce que l’on joue')}
<h2>Changer de clé en route</h2>
<p>Quand la main gauche monte, elle peut passer en clé de sol, puis revenir. La nouvelle clé, dessinée en plus petit, vaut <b>à partir de cet endroit</b>, pour cette portée seulement.</p>
${G('changement-cle', 'Clé de fa, puis clé de sol, puis retour en clé de fa', 'La main continue de monter, même si les notes descendent sur la portée')}
<h2>Changer d’armure</h2>
<p>Un morceau peut changer de tonalité. Une double barre l’annonce, et la nouvelle armure <b>remplace</b> l’ancienne. Des bécarres peuvent rappeler ce qui est annulé.</p>
${G('changement-armure', 'Ré majeur, puis Do majeur, puis Si bémol majeur', 'Deux dièses, puis rien, puis deux bémols')}
${conseil('<p>Au premier coup d’œil sur un morceau, cherche tous les changements de clé et d’armure, et entoure-les au crayon.</p>')}
${retenir('<p>Deux lignes au-dessus en clé de sol : Do. Deux lignes au-dessous en clé de fa : Do. Une nouvelle clé ou armure remplace la précédente.</p>')}`,
  papier: [nom('Nomme ces notes en clé de sol.', {}, 'la5 si3 do6 sol5 la3 si5 do4'), nom('Nomme ces notes en clé de fa.', { bas: true }, 'mi4 mi2 ré4 do2 fa2 do4 ré2')],
  pieces: [['boite-a-musique', 'La boîte à musique', 'La première moitié est sous un 8va : tout sonne une octave plus haut. La gauche est écrite en clé de fa, très haut.'],
    ['au-fond-du-puits', 'Au fond du puits', 'La main gauche passe en clé de sol le temps d’une mesure, puis redescend. Repère les deux clés avant de jouer.'],
    ['deux-paysages', 'Deux paysages', 'On part en Do majeur et on arrive en Sol majeur. Après la double barre, pense au Fa♯.']] },

{ code: 'comp', titre: 'Mesures à 6/8 et reprises', but: 'Sentir les temps ternaires et suivre le trajet dans la partition.', cours: `
<h2>La mesure à 6/8</h2>
<p>Un 8 en bas désigne la croche : la mesure en contient six, groupées <b>par trois</b>. On sent donc <b>deux grands temps</b>, chacun valant une noire pointée.</p>
${F({ haut: 'do4-8=1 ré4-8=2 mi4-8=3 fa4-8=4 mi4-8=5 ré4-8=6 | do4-4.=1 sol4-4.=4 ||', mesure: '6/8', esp: 1.1 })}
<p>Ne confonds pas avec <b>3/4</b>. Les deux mesures contiennent six croches, mais 3/4 les groupe <b>par deux</b>, en trois temps, et 6/8 <b>par trois</b>, en deux temps.</p>
${F({ cle: 'rythme', haut: 'si4-8=1 si4-8 si4-8=2 si4-8 si4-8=3 si4-8 |', mesure: '3/4', esp: 1.1 }, '3/4 : une valse')}
${F({ cle: 'rythme', haut: 'si4-8=1 si4-8 si4-8 si4-8=2 si4-8 si4-8 |', mesure: '6/8', esp: 1.1 }, '6/8 : un balancement')}
<p>Le rythme le plus fréquent est « longue, brève » : une noire et une croche. On trouve aussi <b>3/8</b>, un seul grand temps, <b>9/8</b>, trois, et <b>12/8</b>, quatre.</p>
<h2>Les reprises</h2>
<p>Deux points devant une double barre : on <b>rejoue</b> depuis la double barre à deux points précédente, ou depuis le début s’il n’y en a pas.</p>
${F({ haut: '|: do4-4 mi4-4 sol4-4 mi4-4 | ré4-2 do4-2 :|', mesure: '4/4' }, 'On joue ces deux mesures deux fois')}
<h2>Première et deuxième fois</h2>
<p>Quand la fin change, des crochets numérotés l’indiquent. Au premier passage, joue la mesure sous <b>1.</b> et reprends. Au second, <b>saute-la</b> et joue celle sous <b>2.</b></p>
${G('deux-fins', 'Reprise avec première et deuxième fois', 'On joue A B C, puis A B D')}
<h2>Les renvois</h2>
<ul><li><b>D.C.</b> (da capo) : retourne au début.</li><li><b>D.S.</b> (dal segno) : retourne au signe 𝄋, le <i>segno</i>.</li><li><b>al Fine</b> : arrête-toi au mot <i>Fine</i>.</li><li><b>al Coda</b> : arrivé à l’indication « To Coda » ou au signe 𝄌, saute à la <i>coda</i>, la section finale.</li></ul>
${G('da-capo', 'Quatre mesures avec Fine et D.C. al Fine', 'On joue A B C D, puis A B, et c’est fini')}
${conseil('<p>Le lecteur suit ces signes. Écoute une fois en regardant le curseur sauter, puis montre le trajet du doigt, sans le son.</p>')}
${retenir('<p>6/8 : deux grands temps de trois croches. Deux points : on rejoue. D.C. : au début. D.S. : au signe.</p>')}`,
  papier: [remplir('Compte les croches de 1 à 6 sous chaque note.', { haut: 'sol4-4=1 mi4-8=3 sol4-4=4 mi4-8=6 | do5-4.=1 sol4-8=4 la4-8=5 si4-8=6 ||', mesure: '6/8' }),
    ex('Écris l’ordre dans lequel on joue les mesures A, B, C et D.', G('deux-fins', 'Reprise avec deux fins') + G('da-capo', 'Da capo al Fine'), '<p>Première ligne : A B C A B D. Deuxième ligne : A B C D A B.</p>')],
  pieces: [['row-your-boat', 'Rame, rame, rame donc', 'La chanson traditionnelle Row, Row, Row Your Boat, à 6/8. Balance-toi sur les deux grands temps.'],
    ['au-matin', 'Au matin (Peer Gynt)', 'Le lever du soleil de Grieg, simplifié. Six croches par mesure, sans jamais presser.'],
    ['gigue', 'Petite gigue', 'Une reprise avec deux fins différentes. Vérifie ton trajet avant de jouer.']] },

{ code: 'ped', titre: 'La pédale et les ornements', but: 'Lire les signes de pédale et les petites notes qui décorent la mélodie.', cours: `
<h2>La pédale de droite</h2>
<p>Elle laisse vibrer toutes les cordes : les sons continuent même quand on lâche les touches. On la note de deux façons.</p>
${G('pedale', 'Indications de pédale avec Ped. et une étoile', '<b>Ped.</b> : on appuie. L’<b>étoile</b> : on lâche')}
${G('pedale-ligne', 'Indications de pédale avec une ligne', 'La ligne : on garde le pied enfoncé. La <b>pointe</b> : on lâche et on reprend aussitôt')}
<p>Le geste s’appelle la <b>pédale syncopée</b> : à chaque nouvel accord, le pied <b>remonte au moment où les doigts descendent</b>, puis s’enfonce juste après. Ainsi, l’ancien accord s’arrête et le nouveau est pris, sans trou.</p>
<ul><li>Garde le talon au sol.</li><li>Change de pédale à chaque changement d’accord, même si rien n’est écrit.</li><li>Si le son devient brouillé, tu changes trop peu.</li></ul>
<p>La pédale de gauche, <b>una corda</b>, adoucit le son. Elle s’arrête à <b>tre corde</b>.</p>
<h2>Les petites notes</h2>
<p>L’<b>appoggiature brève</b> est une petite note barrée. Elle ne compte pas dans la mesure : on la joue très vite, collée à la note principale.</p>
${G('appoggiature', 'Appoggiature brève : écriture et exécution')}
<h2>Les signes d’ornement</h2>
<p>Un signe placé au-dessus d’une note ajoute ses <b>voisines</b>, celle du dessus ou celle du dessous.</p>
${G('trille', 'Trille : écriture et exécution', '<b>Trille</b> : on alterne vite avec la note du dessus, pendant toute la durée. Avant 1800, il commence souvent par la note du dessus')}
${G('mordant', 'Mordants supérieur et inférieur', '<b>Mordant</b> : un seul aller-retour. Vers le haut, sans barre ; vers le bas, avec une barre verticale')}
${G('gruppetto', 'Gruppetto : écriture et exécution', '<b>Gruppetto</b> : dessus, note, dessous, note')}
<p>Un trait ondulé <b>vertical</b> devant un accord demande de l’<b>arpéger</b> : les notes partent l’une après l’autre, vite, du grave à l’aigu, et restent tenues.</p>
${G('arpege', 'Accord arpégé : écriture et exécution')}
<p class="note">L’exécution exacte dépend de l’époque et du morceau. Ces modèles sont les plus courants. Le lecteur joue la note principale sans développer les trilles ni les mordants.</p>
${conseil('<p>Apprends toujours le passage <b>sans les ornements</b>. Ajoute-les quand le rythme est solide, sans le faire bouger.</p>')}
${retenir('<p>Pédale : le pied remonte quand l’accord change. Trille : plusieurs battements. Mordant : un seul. Petite note barrée : très brève.</p>')}`,
  papier: [questions([['À quel moment le pied remonte-t-il dans la pédale syncopée ?', 'Quand les doigts jouent le nouvel accord.'], ['Que faire si le son se brouille ?', 'Changer de pédale plus souvent.'], ['Quelle différence entre trille et mordant ?', 'Le trille bat pendant toute la durée ; le mordant ne fait qu’un aller-retour.'], ['Quelles notes joue un gruppetto sur Do ?', 'Ré, Do, Si, Do.'], ['Une appoggiature brève compte-t-elle dans la mesure ?', 'Non.']])],
  pieces: [['gymnopedie', 'Gymnopédie n° 1 (début)', 'Erik Satie, « lent et douloureux ». Une pédale par mesure : elle relie la basse à l’accord.'],
    ['lettre-a-elise', 'La lettre à Élise (début)', 'Beethoven, à 3/8. Les deux mains se passent les notes : l’une finit où l’autre commence.'],
    ['rossignol', 'Le rossignol', 'Des trilles, des mordants et de petites notes. Joue-le d’abord sans aucun ornement.']] },

{ code: 'voix', titre: 'Plusieurs voix sur une portée', but: 'Démêler deux mélodies écrites sur les mêmes lignes.', cours: `
<h2>Deux chanteurs, une portée</h2>
<p>Une seule main peut jouer deux mélodies à la fois. Pour les distinguer, on regarde les <b>hampes</b> : vers le <b>haut</b> pour la voix du dessus, vers le <b>bas</b> pour celle du dessous.</p>
${G('deux-voix', 'Deux voix superposées sur une portée', 'Ce que tu lis')}
${G('voix-haute', 'La voix du haut seule', 'La voix du haut : hampes vers le haut')}
${G('voix-basse', 'La voix du bas seule', 'La voix du bas : hampes vers le bas')}
<h2>Chaque voix remplit la mesure</h2>
<p>Compte chaque voix <b>séparément</b> : la somme de chacune fait une mesure complète. Si une voix se tait, elle a ses propres <b>silences</b>, placés plus haut ou plus bas que d’habitude.</p>
${G('voix-silence', 'Deux voix dont chacune a des silences', 'À trois temps : quand une voix tient ou se tait, l’autre bouge')}
<h2>Tenir pendant qu’on joue</h2>
<p>C’est la vraie difficulté : un doigt reste <b>enfoncé</b> sur une note longue pendant que les autres avancent.</p>
${G('note-tenue', 'Une note tenue au-dessus de notes plus rapides', 'Le Do aigu dure quatre temps, au-dessus de quatre noires')}
<p>Deux notes de même hauteur, une hampe en haut et une en bas : les deux voix se croisent sur la <b>même touche</b>. On la joue une seule fois, et on la garde pour la plus longue des deux durées.</p>
<h2>Comment travailler</h2>
<ol><li>Joue la voix du haut seule, <b>avec ses vrais doigtés</b>.</li><li>Joue la voix du bas seule, de la même façon.</li><li>Chante l’une en jouant l’autre.</li><li>Réunis-les très lentement, en vérifiant que les notes longues ne sont pas lâchées.</li><li>Fais ressortir une voix : le plus souvent celle du haut, un peu plus fort.</li></ol>
${conseil('<p>Les notes tenues décident du doigté. Si une main n’y arrive pas, change de doigt sur la touche, sans la relâcher : c’est la <b>substitution</b>.</p>')}
${retenir('<p>Hampes en haut : voix du dessus. Hampes en bas : voix du dessous. Chaque voix compte sa mesure entière.</p>')}`,
  papier: [ex('Écris combien de temps dure chaque note de la voix du haut, puis de la voix du bas.', G('deux-voix', 'Deux voix superposées'), '<p>Voix du haut : 2, 2, puis 1, 1, 2. Voix du bas : 1, 1, 1, 1, puis 1, 1, 2.</p>'), questions([['Comment reconnaît-on la voix du bas ?', 'Ses hampes vont vers le bas.'], ['Deux voix ont la même note : combien de fois la joue-t-on ?', 'Une seule fois.'], ['Laquelle fait-on ressortir le plus souvent ?', 'Celle du haut.']])],
  pieces: [['deux-voix', 'Deux voix, une main', 'La main droite chante à deux. Apprends chaque voix seule avant de les réunir.'],
    ['chant-du-pouce', 'Le chant du pouce', 'L’auriculaire tient la mélodie pendant que les autres doigts balancent des croches. Ne lâche pas la note du haut.'],
    ['prelude-en-do', 'Prélude en do majeur (début)', 'Bach, premier prélude du Clavier bien tempéré. La gauche a deux voix tenues. Joue d’abord chaque mesure en un seul accord.']] },

{ code: 'sait', titre: 'Travailler un morceau de A à Z', but: 'Suivre une méthode, du premier regard au morceau su.', cours: `
<h2>1. Choisir</h2>
<p>Prends un morceau que tu <b>aimes</b> et dont tu peux jouer lentement une ligne sans t’arrêter plus de deux ou trois fois. S’il bloque à chaque mesure, garde-le pour plus tard.</p>
<h2>2. Regarder avant de jouer</h2>
<p>Deux minutes suffisent, loin du clavier :</p>
<ul><li>clés, armure, mesure, tempo ;</li><li>reprises et changements en cours de route ;</li><li><b>passages qui reviennent</b> : souvent, la moitié du morceau est déjà apprise ;</li><li>l’endroit le plus difficile. C’est par lui qu’on commence.</li></ul>
<h2>3. Découper</h2>
<p>Travaille par morceaux de <b>deux à quatre mesures</b>, qui finissent sur la première note du morceau suivant. Sans cette note commune, tu auras un trou à chaque raccord.</p>
<h2>4. Déchiffrer</h2>
<ol><li><b>Frappe le rythme</b> des deux mains sur tes genoux.</li><li><b>Mains séparées</b>, lentement, avec les doigtés définitifs.</li><li><b>Mains ensemble</b>, à la moitié du tempo. Lis de bas en haut : grave, puis aigu.</li><li><b>Garde les yeux en avance</b> d’une mesure et ne t’arrête pas pour une fausse note.</li></ol>
<h2>5. Réparer</h2>
<p>Ne reprends pas du début à chaque erreur. Isole la <b>note d’avant et la note d’après</b>, et trouve la cause :</p>
${table(['Ce qui arrive', 'Cause probable', 'Remède'], [['une fausse note, toujours la même', 'doigté ou lecture', 'nomme la note, fixe le doigté, joue 3 fois juste'], ['une hésitation avant un saut', 'la main part trop tard', 'répète seulement le déplacement, sans jouer'], ['le rythme se tord', 'une main n’est pas sûre', 'frappe, puis mains séparées avec métronome'], ['tout se dégrade en accélérant', 'tempo monté trop vite', 'reviens 20 % plus lent']])}
<h2>6. Monter le tempo</h2>
<p>Pars de la vitesse où tu joues <b>sans faute et sans tension</b>. Après trois essais justes de suite, ajoute 5 %. Après deux erreurs, redescends. Termine toujours par une fois lente.</p>
<h2>7. Faire de la musique</h2>
<p>Relis les nuances et les phrases. Enregistre-toi : on entend bien mieux ce qui manque en écoutant qu’en jouant.</p>
<h2>Une séance de trente minutes</h2>
${table(['Durée', 'Quoi'], [['5 min', 'gamme ou accords, lentement'], ['5 min', 'déchiffrage : une ligne inconnue, facile'], ['15 min', 'le passage difficile du morceau en cours'], ['5 min', 'un morceau que tu sais déjà, pour le plaisir']])}
${conseil('<p>Dans le lecteur : mets deux mesures en boucle, règle le tempo à 50 %, et coupe la main que tu joues pour accompagner l’autre. Avec « Mon piano », la partition attend tes notes.</p>')}
${retenir('<p>Regarde, découpe, ralentis, répare. Lentement et sans s’arrêter, c’est mieux que vite et avec des trous. Tu as maintenant toutes les bases : choisis un morceau que tu aimes.</p>')}`,
  papier: [ex('Prends un morceau que tu ne connais pas et remplis cette fiche avant de jouer.', `${table(['À repérer', 'Ta réponse'], ['Clés', 'Armure et tonalité', 'Mesure', 'Tempo et caractère', 'Reprises, changements', 'Mesures qui se répètent', 'Endroit le plus difficile', 'Tempo de départ'].map(t => [t, '&nbsp;']))}`, '<p>Pas de corrigé unique. Vérifie la tonalité avec la dernière note grave, et ton tempo de départ en jouant la mesure la plus difficile : elle doit passer sans erreur.</p>')],
  pieces: [['ode-complete', 'Ode à la joie, version à deux mains', 'La mélodie de la leçon 4, avec ses rythmes pointés, ses accords et ses nuances. Mesure le chemin parcouru.'],
    ['sonate-facile', 'Sonate facile (début)', 'Les quatre premières mesures de la sonate K. 545 de Mozart. La gauche est en clé de sol ; le trille est facultatif.'],
    ['grand-voyage', 'Le grand voyage', 'Tout y est : 6/8, mineur, accords brisés, nuances et point d’orgue. Applique la méthode en sept étapes.']] },
];
