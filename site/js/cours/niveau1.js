// Niveau 1 : débuter (leçons 1 à 8)
import { F, C, retenir, conseil, table, petit, ex, nom, remplir } from './outils.js';
export default [
{ code: '1', titre: 'La portée, les clés et le clavier', but: 'Comprendre où s’écrivent les notes et où elles se jouent.', cours: `
<h2>Cinq lignes pour écrire les sons</h2>
<p>La musique s’écrit sur une <b>portée</b> : cinq lignes et quatre espaces entre elles. On compte toujours <b>de bas en haut</b>. Une note se pose soit <b>sur</b> une ligne, soit <b>dans</b> un espace.</p>
${F({ haut: 'mi4-0=ligne_1 sol4-0=2 si4-0=3 ré5-0=4 fa5-0=5', esp: 1.3 }, 'Les notes posées sur les lignes')}
${F({ haut: 'fa4-0=espace_1 la4-0=2 do5-0=3 mi5-0=4', esp: 1.3 }, 'Les notes posées dans les espaces')}
<p>Plus une note est haute sur la portée, plus le son est <b>aigu</b>, et plus la touche est <b>à droite</b> du clavier.</p>
<h2>Sept noms qui se répètent</h2>
<p>Il n’y a que sept noms de notes : <b>Do, Ré, Mi, Fa, Sol, La, Si</b>. Après Si, on recommence à Do. De ligne à espace, on avance chaque fois d’un seul nom, sans jamais en sauter.</p>
<h2>Se repérer sur le clavier</h2>
<p>Les touches noires vont par groupes de <b>deux</b> et de <b>trois</b>. Ce sont tes repères :</p>
<ul><li><b>Do</b> est la touche blanche juste à gauche d’un groupe de <b>deux</b> noires ;</li><li><b>Fa</b> est la touche blanche juste à gauche d’un groupe de <b>trois</b> noires.</li></ul>
${C({ de: 48, a: 71, marques: { 48: 'Do', 50: 'Ré', 52: 'Mi', 53: 'Fa', 55: 'Sol', 57: 'La', 59: 'Si', 60: 'Do', 62: 'Ré', 64: 'Mi', 65: 'Fa', 67: 'Sol', 69: 'La', 71: 'Si' }, ton: { 48: 'p1', 53: 'p1', 60: 'p0', 65: 'p0', 50: 'x', 52: 'x', 55: 'x', 57: 'x', 59: 'x', 62: 'x', 64: 'x', 67: 'x', 69: 'x', 71: 'x' } }, 'Do et Fa, colorés, se trouvent juste à gauche des groupes de touches noires')}
<h2>Deux clés, deux mains</h2>
<p>Au piano, on lit deux portées à la fois, reliées par une accolade. La <b>clé</b>, dessinée au début, dit quelles notes portent les lignes.</p>
<ul><li>La <b>clé de sol</b>, en haut, sert aux sons aigus : le plus souvent la <b>main droite</b>. Elle s’enroule autour de la 2<sup>e</sup> ligne, celle du <b>Sol</b>.</li><li>La <b>clé de fa</b>, en bas, sert aux sons graves : le plus souvent la <b>main gauche</b>. Ses deux points entourent la 4<sup>e</sup> ligne, celle du <b>Fa</b>.</li></ul>
${F({ haut: 'sol4-1 s-1 do4-1', bas: 's-1 fa3-1 do4-1', noms: true, esp: 1.2 }, 'Le Sol et le Fa donnés par les clés, puis le Do du milieu, écrit de deux façons')}
<p>Le <b>Do du milieu</b> est placé entre les deux portées, sur une petite ligne ajoutée. En clé de sol, il est juste dessous ; en clé de fa, juste dessus. C’est <b>la même touche</b> du piano.</p>
${retenir('<p>On compte les lignes de bas en haut. La clé de sol montre le Sol, la clé de fa montre le Fa, et le Do du milieu relie les deux.</p>')}
<p class="note">Le chiffre après le nom, comme dans Do4, indique l’octave. Ce lecteur appelle Do4 le Do du milieu ; dans beaucoup de livres français, il s’appelle Do3.</p>`,
  papier: [ex('Écris le numéro de la ligne ou de l’espace sous chaque note, par exemple L2 ou E3.', F({ haut: 'sol4-0=..... fa4-0=..... ré5-0=..... mi5-0=..... si4-0=..... la4-0=..... mi4-0=..... do5-0=.....', esp: 1.1 }), F({ haut: 'sol4-0=L2 fa4-0=E1 ré5-0=L4 mi5-0=E4 si4-0=L3 la4-0=E2 mi4-0=L1 do5-0=E3', esp: 1.1 })),
    ex('Écris le nom de chaque touche colorée.', C({ de: 48, a: 71, ton: { 48: 'p0', 53: 'p0', 57: 'p0', 62: 'p0', 67: 'p0', 71: 'p0' } }), C({ de: 48, a: 71, marques: { 48: 'Do', 53: 'Fa', 57: 'La', 62: 'Ré', 67: 'Sol', 71: 'Si' } }))],
  pieces: [['premiers-pas', 'Premiers pas', 'Tu ne sais pas encore lire les durées : écoute, et regarde les notes monter et descendre en même temps sur la portée et sur le clavier.'],
    ['main-gauche', 'La main gauche se promène', 'Seule la portée du bas joue. Suis les notes rouges sur le clavier.'],
    ['questions-reponses', 'Questions et réponses', 'Les deux mains se répondent : regarde la musique passer d’une portée à l’autre.']] },

{ code: '2', titre: 'Lire en clé de sol', but: 'Nommer les notes de la main droite, du Do du milieu au Sol aigu.', cours: `
<h2>Partir de repères sûrs</h2>
<p>Inutile de réciter toute la gamme à chaque note. Apprends quelques <b>notes repères</b>, puis compte une ou deux marches à partir de la plus proche.</p>
${F({ haut: 'do4-1 sol4-1 do5-1 sol5-1', noms: true, esp: 1.4 }, 'Quatre repères : Do sous la portée, Sol sur la 2<sup>e</sup> ligne, Do dans le 3<sup>e</sup> espace, Sol posé au-dessus')}
<h2>Les cinq premières notes</h2>
<p>Place le pouce droit sur le Do du milieu : chaque doigt tombe sur une touche blanche.</p>
${F({ haut: 'do4-4 ré4-4 mi4-4 fa4-4 | sol4-4 fa4-4 mi4-4 ré4-4 | do4-1 ||', noms: true }, 'Du pouce (1) à l’auriculaire (5), et retour')}
${C({ de: 60, a: 72, marques: { 60: 'Do 1', 62: 'Ré 2', 64: 'Mi 3', 65: 'Fa 4', 67: 'Sol 5' }, ton: { 60: 'p0', 62: 'p0', 64: 'p0', 65: 'p0', 67: 'p0' }, u: 12 }, 'Les doigts sont numérotés de 1 (pouce) à 5 (auriculaire)')}
<h2>Toutes les notes de la portée</h2>
${F({ haut: 'mi4-0 sol4-0 si4-0 ré5-0 fa5-0 | fa4-0 la4-0 do5-0 mi5-0 |', noms: true, esp: 1.1 }, 'À gauche les lignes, à droite les espaces')}
<p>Pour les lignes, retiens la suite <b>Mi Sol Si Ré Fa</b>. Pour les espaces, <b>Fa La Do Mi</b>.</p>
<h2>Monter, descendre, sauter</h2>
<p>Regarde surtout le <b>chemin</b> entre deux notes :</p>
<ul><li>d’une ligne à l’espace voisin : on va à la touche blanche <b>d’à côté</b> ;</li><li>d’une ligne à la ligne voisine, ou d’un espace à l’espace voisin : on <b>saute une</b> touche blanche ;</li><li>à la même hauteur : on <b>rejoue</b> la même touche.</li></ul>
${F({ haut: 'sol4-4=départ la4-4=voisine la4-4=répétée do5-4=saut |', esp: 1.3 })}
${conseil('<p>Cinq minutes chaque jour valent mieux qu’une heure le dimanche. Dis le nom des notes à voix haute en les jouant.</p>')}
${retenir('<p>Lignes : Mi Sol Si Ré Fa. Espaces : Fa La Do Mi. Et quatre repères : Do, Sol, Do, Sol.</p>')}`,
  papier: [nom('Nomme ces notes, toutes entre Do et Sol.', {}, 'mi4 do4 sol4 ré4 fa4 mi4 sol4 do4 fa4 ré4'), nom('Nomme ces notes sur toute la portée.', {}, 'sol4 si4 do5 la4 mi5 ré5 fa4 fa5 sol5 si4')],
  pieces: [['au-clair-de-la-lune', 'Au clair de la lune', 'La main droite joue seule. Dis le nom des notes avant d’écouter, puis masque-les avec le bouton « Noms ».'],
    ['petit-agneau', 'Marie avait un petit agneau', 'Quatre notes suffisent : Do, Ré, Mi et Sol. Garde toute la main posée sur les touches.'],
    ['bon-tabac', 'J’ai du bon tabac (début)', 'Cinq notes voisines, du Do au Sol. Repère les notes répétées avant de jouer.']] },

{ code: '3', titre: 'Lire en clé de fa', but: 'Nommer les notes de la main gauche et relier les deux portées.', cours: `
<h2>Une autre clé, d’autres noms</h2>
<p>En clé de fa, les lignes ne portent pas les mêmes noms qu’en clé de sol. Les deux points de la clé entourent la 4<sup>e</sup> ligne : c’est le <b>Fa</b>.</p>
${F({ bas: 'sol2-1 do3-1 fa3-1 do4-1', noms: true, esp: 1.4 }, 'Quatre repères : Sol sur la 1<sup>re</sup> ligne, Do dans le 2<sup>e</sup> espace, Fa sur la 4<sup>e</sup> ligne, Do du milieu au-dessus')}
<h2>Toutes les notes de la portée</h2>
${F({ bas: 'sol2-0 si2-0 ré3-0 fa3-0 la3-0 | la2-0 do3-0 mi3-0 sol3-0 |', noms: true, esp: 1.1 }, 'À gauche les lignes, à droite les espaces')}
<p>Lignes : <b>Sol Si Ré Fa La</b>. Espaces : <b>La Do Mi Sol</b>.</p>
<h2>La position de la main gauche</h2>
<p>Pose l’auriculaire (5) sur Do. Le pouce (1) arrive sur Sol : à gauche, la numérotation des doigts est inversée.</p>
${F({ bas: 'do3-4 ré3-4 mi3-4 fa3-4 | sol3-4 fa3-4 mi3-4 ré3-4 | do3-1 ||', noms: true })}
${C({ de: 48, a: 60, marques: { 48: 'Do 5', 50: 'Ré 4', 52: 'Mi 3', 53: 'Fa 2', 55: 'Sol 1' }, ton: { 48: 'p1', 50: 'p1', 52: 'p1', 53: 'p1', 55: 'p1' }, u: 12 })}
<h2>Les deux portées ensemble</h2>
<p>En montant, on passe de la clé de fa à la clé de sol sans rupture. Le Do du milieu est le point de rencontre.</p>
${F({ haut: 's-1 s-1 s-1 do4-1 mi4-1 sol4-1', bas: 'fa3-1 la3-1 si3-1 do4-1 s-1 s-1', noms: true })}
${conseil('<p>Ne traduis pas de la clé de sol vers la clé de fa : apprends-la comme une seconde langue, avec ses propres repères.</p>')}
${retenir('<p>Lignes : Sol Si Ré Fa La. Espaces : La Do Mi Sol. Les deux points entourent le Fa.</p>')}`,
  papier: [nom('Nomme ces notes, toutes entre Do et Sol.', { bas: true }, 'do3 mi3 sol3 fa3 ré3 mi3 do3 sol3 ré3 fa3'), nom('Nomme ces notes sur toute la portée.', { bas: true }, 'sol2 fa3 la2 do4 si2 la3 ré3 sol3 si3 do3')],
  pieces: [['vous-dirai-je', 'Ah ! vous dirai-je, maman', 'Cette fois, la mélodie est à la main gauche. Coupe le son avec « Bas », puis chante ou joue-la toi-même.'],
    ['basse-qui-marche', 'La basse qui marche', 'Presque tout avance par notes voisines. Vers la fin, la main commence à sauter : repère où.'],
    ['dialogue', 'Dialogue', 'La main gauche propose, la main droite répète une octave plus haut. Compare les deux portées : mêmes noms, autres places.']] },

{ code: '4', titre: 'Le rythme : rondes, blanches, noires', but: 'Lire la durée des notes et des silences, et compter les temps.', cours: `
<h2>La forme dit la durée</h2>
<p>La <b>hauteur</b> d’une note sur la portée dit quelle touche jouer. Son <b>dessin</b> dit combien de temps la tenir. On mesure la durée en <b>temps</b>, des battements réguliers comme ceux d’une horloge.</p>
${table(['Figure', 'Nom', 'Durée', 'Silence de même durée'], [[petit('si4-1'), 'ronde', '4 temps', `${petit('s-1')} pause`], [petit('si4-2'), 'blanche', '2 temps', `${petit('s-2')} demi-pause`], [petit('si4-4'), 'noire', '1 temps', `${petit('s-4')} soupir`]])}
<p>Chaque figure vaut <b>la moitié</b> de la précédente : une ronde dure autant que deux blanches, ou que quatre noires.</p>
<p>Pendant un silence, on ne joue pas, mais <b>on continue de compter</b>. Pour ne pas confondre : la pause est suspendue <b>sous</b> une ligne, la demi-pause est posée <b>sur</b> une ligne.</p>
<h2>Les mesures</h2>
<p>Les <b>barres de mesure</b> découpent la musique en paquets de même durée. Au début, deux chiffres indiquent leur contenu :</p>
<ul><li>le chiffre du <b>haut</b> : le nombre de temps par mesure ;</li><li>le chiffre du <b>bas</b> : la figure qui vaut un temps. Un 4 désigne la noire.</li></ul>
${F({ haut: 'do4-4=1 mi4-4=2 sol4-4=3 mi4-4=4 | fa4-2=1 mi4-4=3 s-4=4 | do4-1=1 ||', mesure: '4/4' }, 'À quatre temps, on compte « 1, 2, 3, 4 »')}
${F({ haut: 'sol4-4=1 mi4-4=2 mi4-4=3 | fa4-4=1 ré4-4=2 ré4-4=3 | do4-2=1 s-4=3 ||', mesure: '3/4' }, 'À trois temps, comme une valse, on compte « 1, 2, 3 »')}
<p>Un grand <b>C</b> à la place des chiffres signifie 4/4. Le premier temps de chaque mesure est légèrement appuyé.</p>
<h2>Compter sans se tromper</h2>
<ol><li>Bats un temps régulier avec le pied, sans jouer.</li><li>Compte à voix haute : « 1, 2, 3, 4 ».</li><li>Frappe le rythme dans tes mains en continuant de compter.</li><li>Seulement ensuite, ajoute les notes.</li></ol>
${retenir('<p>Ronde : 4 temps. Blanche : 2. Noire : 1. La somme de chaque mesure correspond toujours aux chiffres du début.</p>')}`,
  papier: [ex('Place les barres de mesure manquantes (mesure à 4 temps).', F({ haut: 'do4-4 ré4-4 mi4-2 fa4-2 mi4-4 ré4-4 sol4-1 mi4-4 s-4 do4-2', mesure: '4/4' }), F({ haut: 'do4-4 ré4-4 mi4-2 | fa4-2 mi4-4 ré4-4 | sol4-1 | mi4-4 s-4 do4-2 |', mesure: '4/4' })),
    ex('Écris sous chaque note ou silence le temps où il commence.', F({ haut: 'sol4-2=..... la4-4=..... | si4-4=..... s-4=..... la4-4=..... | sol4-4=..... mi4-2=..... ||', mesure: '3/4' }), F({ haut: 'sol4-2=1 la4-4=3 | si4-4=1 s-4=2 la4-4=3 | sol4-4=1 mi4-2=2 ||', mesure: '3/4' }))],
  pieces: [['ode-a-la-joie', 'Ode à la joie', 'Beethoven, version simplifiée en noires et en blanches. Choisis « Silence avant » : 1 mesure, et compte avec le décompte.'],
    ['valse-des-silences', 'Valse des silences', 'Trois temps par mesure. Lève la main pendant les soupirs, sans arrêter de compter.'],
    ['when-the-saints', 'When the Saints', 'Chaque phrase commence après un silence : compte « 1 » en silence, puis joue sur « 2, 3, 4 ».']] },

{ code: 'pos', titre: 'La main et les doigtés', but: 'S’installer au clavier et utiliser le bon doigt au bon moment.', cours: `
<h2>S’asseoir</h2>
<ul><li>Assieds-toi au milieu du clavier, sur la moitié avant du siège, les pieds au sol.</li><li>Règle la hauteur pour que l’avant-bras soit à peu près <b>horizontal</b>.</li><li>Laisse les épaules basses et les poignets souples.</li><li>Arrondis les doigts, comme si tu tenais une balle. On joue avec le bout du doigt, et le pouce sur son côté.</li></ul>
<p>Si quelque chose fait mal, arrête-toi. On ne force jamais au piano.</p>
<h2>Cinq doigts, cinq numéros</h2>
<p>Dans les deux mains, le <b>pouce</b> est le <b>1</b> et l’<b>auriculaire</b> le <b>5</b>. Les petits chiffres écrits au-dessus ou au-dessous des notes sont des <b>doigtés</b> : ils indiquent le doigt à utiliser, jamais le nom ni la durée.</p>
<h2>La position de Do</h2>
<p>Un doigt par touche blanche, sans en sauter. La main ne bouge plus : c’est le doigt qui choisit la note.</p>
${F({ haut: 'do4-4=1 ré4-4=2 mi4-4=3 fa4-4=4 sol4-1=5 |', bas: 'do3-4=5 ré3-4=4 mi3-4=3 fa3-4=2 sol3-1=1 |', esp: 1.1 }, 'Position de Do : 1 à 5 à droite, 5 à 1 à gauche')}
${C({ de: 48, a: 71, marques: { 48: '5', 50: '4', 52: '3', 53: '2', 55: '1', 60: '1', 62: '2', 64: '3', 65: '4', 67: '5' }, ton: { 48: 'p1', 50: 'p1', 52: 'p1', 53: 'p1', 55: 'p1', 60: 'p0', 62: 'p0', 64: 'p0', 65: 'p0', 67: 'p0' } }, 'Les deux pouces se font face, au centre')}
<h2>La position de Sol</h2>
<p>Même main, même forme, posée plus loin. Le pouce droit va sur Sol, et l’auriculaire gauche sur le Sol grave.</p>
${F({ haut: 'sol4-4=1 la4-4=2 si4-4=3 do5-4=4 ré5-1=5 |', bas: 'sol2-4=5 la2-4=4 si2-4=3 do3-4=2 ré3-1=1 |', esp: 1.1 })}
<h2>Pourquoi respecter les doigtés</h2>
<p>Le même doigt sur la même note à chaque fois : tes mains apprennent le trajet et tu n’as plus à y penser. Si un doigté ne te convient pas, choisis-en un autre, écris-le, et n’en change plus.</p>
${conseil('<p>Avant de jouer, cherche la note la plus grave et la plus aiguë du passage. Si elles sont à cinq touches ou moins, la main peut rester en place.</p>')}
${retenir('<p>Pouce 1, auriculaire 5, dans les deux mains. Une position : cinq touches voisines, un doigt sur chacune.</p>')}`,
  papier: [remplir('Main droite en position de Do : écris le doigt sous chaque note.', { haut: 'mi4-0=3 do4-0=1 sol4-0=5 ré4-0=2 fa4-0=4 do4-0=1 mi4-0=3 sol4-0=5', esp: 1.1 }), remplir('Main gauche en position de Do : écris le doigt sous chaque note.', { bas: 'do3-0=5 sol3-0=1 mi3-0=3 fa3-0=2 ré3-0=4 do3-0=5 mi3-0=3 sol3-0=1', esp: 1.1 })],
  pieces: [['cinq-doigts', 'Cinq doigts en position de Do', 'Les premiers doigtés sont écrits. Ensuite, chaque doigt garde sa touche jusqu’à la fin.'],
    ['lightly-row', 'Petit Jean (Hänschen klein)', 'Une chanson allemande qui tient entièrement sous cinq doigts. Pose la main une fois, et ne la déplace plus.'],
    ['position-de-sol', 'Cinq doigts en position de Sol', 'Trouve la position des deux mains avant d’appuyer sur la première note.']] },

{ code: 'vite', titre: 'Lire plus vite', but: 'Lire le chemin entre les notes au lieu de les épeler une par une.', cours: `
<h2>Lire comme on lit un mot</h2>
<p>Quand tu lis « maison », tu ne dis plus m, a, i, s, o, n. En musique aussi, on finit par voir des <b>groupes</b>. Il faut deux choses : quelques repères connus par cœur, et l’œil qui suit le <b>chemin</b> d’une note à l’autre.</p>
<h2>Sept repères pour les deux clés</h2>
${F({ haut: 's-1 s-1 s-1 do4-1 sol4-1 do5-1 sol5-1', bas: 'sol2-1 do3-1 fa3-1 do4-1 s-1 s-1 s-1', noms: true, esp: 1.1 }, 'Des Sol, des Do et un Fa : toutes les autres notes sont à deux pas au plus')}
<h2>Trois chemins à reconnaître</h2>
${F({ haut: 'sol4-4=répétée sol4-4 | sol4-4=voisine la4-4 | sol4-4=saut si4-4 |', esp: 1.35 })}
<ul><li><b>Répétée</b> : même hauteur, même touche.</li><li><b>Note voisine</b> : d’une ligne à l’espace d’à côté, ou l’inverse. C’est le doigt d’à côté.</li><li><b>Petit saut</b> : d’une ligne à la ligne suivante, ou d’un espace à l’espace suivant. On saute une touche et un doigt.</li></ul>
<h2>Les grands sauts</h2>
<p>Au-delà, regarde si les deux notes sont du <b>même type</b>. De ligne à ligne en sautant une ligne, il y a cinq touches de la première à la dernière : c’est du doigt 1 au doigt 5.</p>
${F({ haut: 'mi4-4=1 si4-4=5 | fa4-4=1 do5-4=5 | sol4-4=1 ré5-4=5 |', esp: 1.3 }, 'Trois fois le même écart, trois fois les mêmes doigts')}
<h2>Garder les yeux en avance</h2>
<ol><li>Trouve seulement la <b>première</b> note par son nom.</li><li>Pour les suivantes, pense « même, voisine, saut », en montant ou en descendant.</li><li>Vérifie de temps en temps sur un repère.</li><li>Pendant que tu joues une note, regarde déjà la suivante.</li></ol>
${conseil('<p>L’exercice « Lecture éclair » mesure ton temps par note. Ne cherche pas à aller vite : cherche à ne plus hésiter, et le temps baissera tout seul.</p>')}
${retenir('<p>On nomme la première note, puis on suit le dessin : même, voisine, saut.</p>')}`,
  papier: [remplir('Écris M (même note), V (voisine) ou S (saut) sous chaque note, par rapport à la précédente.', { haut: 'sol4-0=départ la4-0=V do5-0=S do5-0=M si4-0=V sol4-0=S fa4-0=V ré4-0=S', esp: 1.2 }), nom('Nomme ces notes le plus régulièrement possible.', {}, 'sol4 la4 do5 si4 ré5 mi5 do5 sol5 fa5 ré5'), nom('Même exercice en clé de fa.', { bas: true }, 'fa3 mi3 do3 ré3 si2 sol2 la2 do3 sol3 la3')],
  pieces: [['marches-et-sauts', 'Marches et sauts', 'Avant de jouer, entoure du regard chaque saut. Tout le reste avance par notes voisines.'],
    ['westminster', 'Le carillon de Westminster', 'Les cloches de Big Ben : quatre notes seulement, mais de vrais sauts. Prépare le suivant pendant la note longue.'],
    ['chasse-aux-tierces', 'La chasse aux tierces', 'Ligne à ligne, espace à espace : presque tout avance par petits sauts.']] },

{ code: '5', titre: 'Croches, points et liaisons', but: 'Lire les rythmes plus rapides et les notes prolongées.', cours: `
<h2>Couper le temps en deux</h2>
<p>La <b>croche</b> dure un <b>demi-temps</b>. Seule, elle porte un crochet ; à plusieurs, les croches sont reliées par une barre. Deux croches remplissent un temps.</p>
${F({ cle: 'rythme', haut: 'si4-4=1 si4-8=2 si4-8=et si4-4=3 si4-8=4 si4-8=et |', mesure: '4/4', esp: 1.15 }, 'On compte « 1, 2 et, 3, 4 et »')}
<p>La <b>double croche</b> a deux barres et vaut un quart de temps : il en faut quatre pour un temps. Le silence de la croche est le <b>demi-soupir</b>, celui de la double croche le <b>quart de soupir</b>.</p>
${table(['Figure', 'Nom', 'Durée', 'Silence de même durée'], [[petit('si4-8'), 'croche', '½ temps', `${petit('s-8')} demi-soupir`], [petit('si4-16'), 'double croche', '¼ de temps', `${petit('s-16')} quart de soupir`]])}
<h2>Le point ajoute la moitié</h2>
<p>Un <b>point</b> placé après une note la prolonge de la <b>moitié</b> de sa durée.</p>
${table(['Figure', 'Calcul', 'Durée'], [[petit('si4-2.'), 'blanche pointée : 2 + 1', '3 temps'], [petit('si4-4.'), 'noire pointée : 1 + ½', '1 temps et demi'], [petit('si4-8.'), 'croche pointée : ½ + ¼', '¾ de temps']])}
<p>La noire pointée est souvent suivie d’une croche. Ensemble, elles durent deux temps :</p>
${F({ cle: 'rythme', haut: 'si4-4.=1_(2) si4-8=et si4-4=3 si4-4=4 |', mesure: '4/4', esp: 1.2 })}
<p class="note">Attention : un point placé <b>au-dessus ou au-dessous</b> de la tête veut dire autre chose. C’est un staccato : la note est jouée courte.</p>
<h2>Deux courbes à ne pas confondre</h2>
${F({ haut: 'sol4-2 sol4-4~ sol4-4 | ( do4-4 ré4-4 mi4-4 fa4-4 ) |', mesure: '4/4' }, 'À gauche une liaison de prolongation, à droite une liaison d’expression')}
<ul><li>La <b>liaison de prolongation</b> unit deux notes de <b>même hauteur</b> : on joue la première et on la tient pendant la durée des deux. On ne rejoue pas la seconde.</li><li>La <b>liaison d’expression</b> couvre des notes <b>différentes</b> : on les joue bien liées, sans trou entre elles.</li></ul>
${retenir('<p>Croche : ½ temps. Le point ajoute la moitié. Même hauteur : on prolonge. Hauteurs différentes : on lie.</p>')}`,
  papier: [ex('Écris la durée en temps sous chaque note.', F({ cle: 'rythme', haut: 'si4-4=..... si4-2.=..... si4-8=..... si4-4.=..... si4-1=..... si4-2=..... si4-16=.....', esp: 1.2 }), F({ cle: 'rythme', haut: 'si4-4=1 si4-2.=3 si4-8=½ si4-4.=1½ si4-1=4 si4-2=2 si4-16=¼', esp: 1.2 })),
    ex('Compte en écrivant « 1 », « et », « 2 »… sous chaque note.', F({ haut: 'do4-8=..... ré4-8=..... mi4-4=..... | fa4-4.=..... mi4-8=..... | ré4-4=..... do4-4=..... ||', mesure: '2/4' }), F({ haut: 'do4-8=1 ré4-8=et mi4-4=2 | fa4-4.=1 mi4-8=et_(2) | ré4-4=1 do4-4=2 ||', mesure: '2/4' }))],
  pieces: [['frere-jacques', 'Frère Jacques', 'Les croches arrivent sur « Sonnez les matines ». Mets ce passage en boucle à 60 %, puis accélère peu à peu.'],
    ['pont-avignon', 'Sur le pont d’Avignon', 'Deux temps par mesure. Dis « 1 et 2 et » d’une voix régulière avant de jouer.'],
    ['london-bridge', 'London Bridge', 'La noire pointée ouvre la chanson : compte « 1, 2 et », et place la croche sur « et ».']] },

{ code: 'deux', titre: 'Jouer à deux mains', but: 'Lire deux portées en même temps et coordonner les mains.', cours: `
<h2>Lire à la verticale</h2>
<p>Ce qui est écrit <b>l’un au-dessus de l’autre</b> se joue <b>en même temps</b>. Lis chaque instant de bas en haut : la main gauche, puis la main droite, et joue les deux ensemble.</p>
${F({ haut: 'mi4-4=1 fa4-4=2 sol4-4=3 mi4-4=4 | ré4-2=1 do4-2=3 ||', bas: 'do3-2 mi3-2 | sol3-2 do3-2 ||', mesure: '4/4', esp: 1.15 }, 'Les deux mains se rencontrent sur les temps 1 et 3')}
<p>Ici, la main droite joue seule sur les temps 2 et 4, pendant que la gauche <b>tient</b> sa note. Tenir est aussi important que jouer.</p>
<h2>Trois façons de bouger ensemble</h2>
${F({ haut: 'do4-4 ré4-4 mi4-4 fa4-4 |', bas: 'do3-4 ré3-4 mi3-4 fa3-4 |', esp: 1.1 }, '<b>Mouvement parallèle</b> : les deux mains vont dans le même sens, avec des doigts différents')}
${F({ haut: 'do5-4 ré5-4 mi5-4 fa5-4 |', bas: 'do4-4 si3-4 la3-4 sol3-4 |', esp: 1.1 }, '<b>Mouvement contraire</b> : elles s’éloignent ou se rapprochent, avec les mêmes doigts. C’est le plus facile pour les mains')}
${F({ haut: 'do4-4 ré4-4 mi4-4 fa4-4 |', bas: 'do3-1 |', esp: 1.1 }, '<b>Mouvement oblique</b> : une main tient, l’autre avance')}
<h2>Assembler sans s’emmêler</h2>
<ol><li>Joue chaque main <b>seule</b>, jusqu’à ne plus hésiter.</li><li>Frappe les deux rythmes sur tes genoux, une main par genou.</li><li>Joue ensemble <b>une seule mesure</b>, très lentement.</li><li>Ajoute la première note de la mesure suivante, puis la mesure entière.</li><li>Quand une main se trompe, reviens à cette main seule, juste sur le passage qui bloque.</li></ol>
${conseil('<p>Dans le lecteur, active « Mon piano » : la partition attend que les notes des deux mains soient justes. Coupe d’abord « Haut » ou « Bas » pour travailler une main.</p>')}
${retenir('<p>Aligné verticalement : en même temps. Mains séparées d’abord, puis ensemble, une mesure à la fois.</p>')}`,
  papier: [remplir('Écris les numéros des temps où les deux mains jouent ensemble, sous la première note de chaque mesure.', { haut: 'do4-4 mi4-4 sol4-2 | la4-2 sol4-4 fa4-4 | mi4-1 ||', bas: 'do3-2=1_et_3 mi3-2 | fa3-1=1 | do3-1=1 ||', mesure: '4/4', esp: 1.2 }), nom('Nomme les notes de la main droite, puis celles de la main gauche.', {}, 'mi4 sol4 do5 la4 ré4 si4'), nom('Main gauche.', { bas: true }, 'do3 mi3 la2 fa3 sol3 si2')],
  pieces: [['miroir', 'Le miroir', 'Les deux pouces partent d’un Do et s’éloignent : mêmes doigts des deux côtés.'],
    ['ensemble', 'Ensemble', 'Les deux mains commencent dans le même sens, puis se séparent. Travaille les deux premières mesures en boucle.'],
    ['mathurin', 'Le vieux MacDonald', 'La gauche change toutes les deux noires. Accentue légèrement les temps où les mains tombent ensemble.']] },
];
