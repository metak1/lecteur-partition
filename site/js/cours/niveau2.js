// Niveau 2 : lire couramment (leçons 9 à 15)
import { F, C, G, image, retenir, conseil, table, petit, ex, nom, remplir, questions } from './outils.js';
export default [
{ code: '6', titre: 'Dièses, bémols et armure', but: 'Jouer les touches noires et lire les signes placés après la clé.', cours: `
<h2>Le demi-ton</h2>
<p>D’une touche à sa voisine immédiate, noire ou blanche, il y a un <b>demi-ton</b>. Trois signes, les <b>altérations</b>, modifient une note :</p>
<ul><li><b>♯ dièse</b> : un demi-ton plus haut, la touche juste à <b>droite</b> ;</li><li><b>♭ bémol</b> : un demi-ton plus bas, la touche juste à <b>gauche</b> ;</li><li><b>♮ bécarre</b> : annule le dièse ou le bémol, retour à la touche blanche.</li></ul>
${F({ haut: 'fa4-2 fa#4-2 | si4-2 sib4-2 | fa#4-2=Fa♯ fan4-2=Fa |', noms: true }, 'L’altération s’écrit toujours juste avant la note')}
${C({ de: 60, a: 72, marques: { 61: 'Do♯ Ré♭', 63: 'Ré♯ Mi♭', 66: 'Fa♯ Sol♭', 68: 'Sol♯ La♭', 70: 'La♯ Si♭' }, u: 12 }, 'Chaque touche noire a deux noms')}
<h2>Combien de temps dure une altération ?</h2>
<p>Elle vaut pour toutes les notes de même hauteur <b>jusqu’à la fin de la mesure</b>. La barre de mesure l’annule.</p>
${F({ haut: 'fa#4-4 sol4-4 fa4-4=Fa♯_encore sol4-4 | fa4-4=Fa sol4-4 la4-2 |', noms: true, esp: 1.15 })}
<h2>L’armure</h2>
<p>Quand une altération revient tout le temps, on l’écrit une fois pour toutes après la clé : c’est l’<b>armure</b>. Elle vaut pour <b>tout le morceau</b> et <b>toutes les octaves</b>.</p>
${F({ haut: 'sol4-4 la4-4 si4-4 do5-4 | ré5-4 mi5-4 fa5-4 sol5-4 |', noms: true, armure: 1 }, 'Un dièse à la clé : tous les Fa deviennent Fa♯')}
<p>Les altérations arrivent toujours dans le même ordre :</p>
${table(['', 'Ordre'], [['Dièses', '<b>Fa Do Sol Ré La Mi Si</b>'], ['Bémols', '<b>Si Mi La Ré Sol Do Fa</b> (le même, à l’envers)']])}
<h2>Trouver la tonalité</h2>
<ul><li>Aucune altération : <b>Do majeur</b>.</li><li>Avec des dièses : prends le dernier et monte d’un demi-ton. Dernier dièse Fa♯ : <b>Sol majeur</b>.</li><li>Avec des bémols : prends l’avant-dernier. Si♭ puis Mi♭ : <b>Si♭ majeur</b>. Avec un seul bémol : <b>Fa majeur</b>.</li></ul>
<p class="note">Une même armure sert aussi à une tonalité mineure : aucune altération peut aussi indiquer La mineur. C’est souvent la dernière note grave du morceau qui tranche.</p>
${retenir('<p>Une altération écrite devant une note vaut jusqu’à la barre. Une altération à la clé vaut partout.</p>')}`,
  papier: [nom('Nomme ces notes sans oublier l’armure.', { armure: 1 }, 'sol4 fa4 la4 fa5 do5 | fa4 mi5 si4 fa5 ré5'), nom('Même exercice, avec deux bémols.', { armure: -2 }, 'si4 mi4 fa4 mi5 do5 | sol4 si4 la4 mi4 ré5')],
  pieces: [['menuet-en-sol', 'Menuet en sol', 'Le début du menuet de Christian Petzold, longtemps attribué à Bach. L’armure a un dièse : repère tous les Fa avant de commencer.'],
    ['surprise', 'La Surprise', 'Le thème de la symphonie n° 94 de Haydn. Rien à la clé, mais un Fa♯ apparaît vers la fin : il vaut jusqu’à la barre.'],
    ['anniversaire', 'Joyeux anniversaire', 'Un bémol à la clé : tous les Si sont des Si♭. Le morceau commence sur le 3<sup>e</sup> temps.']] },

{ code: 'gam', titre: 'Les gammes majeures', but: 'Comprendre comment se construit une gamme et la jouer avec le bon doigté.', cours: `
<h2>Tons et demi-tons</h2>
<p>D’une touche à la suivante, noire ou blanche, il y a un <b>demi-ton</b>. Deux demi-tons font un <b>ton</b>. Entre deux touches blanches, il y a un ton s’il y a une noire au milieu. Il n’y en a pas entre <b>Mi et Fa</b>, ni entre <b>Si et Do</b> : ce sont des demi-tons.</p>
<h2>La recette de la gamme majeure</h2>
<p>Une <b>gamme</b> monte de note en note jusqu’à l’octave. Toutes les gammes majeures suivent la même suite d’écarts :</p>
${F({ haut: 'do4-0=Do ré4-0=ton mi4-0=ton fa4-0=½ sol4-0=ton la4-0=ton si4-0=ton do5-0=½', esp: 1.2 }, 'Sous chaque note, l’écart avec la précédente : ton, ton, ½, ton, ton, ton, ½')}
<h2>D’où viennent les dièses à la clé</h2>
<p>Pars de Sol avec la même recette. Arrivé à la 7<sup>e</sup> note, il faut un ton entier au-dessus de Mi : la touche est <b>Fa♯</b>. Voilà pourquoi Sol majeur a un dièse à la clé.</p>
${F({ haut: 'sol4-0=Sol la4-0=ton si4-0=ton do5-0=½ ré5-0=ton mi5-0=ton fa#5-0=ton sol5-0=½', esp: 1.2 })}
<p>En partant de Fa, c’est le 4<sup>e</sup> degré qui change : il faut un <b>Si♭</b>.</p>
${table(['Gamme', 'À la clé', 'Notes changées'], [['Do majeur', 'rien', 'aucune'], ['Sol majeur', '1 dièse', 'Fa♯'], ['Ré majeur', '2 dièses', 'Fa♯ Do♯'], ['La majeur', '3 dièses', 'Fa♯ Do♯ Sol♯'], ['Fa majeur', '1 bémol', 'Si♭'], ['Si♭ majeur', '2 bémols', 'Si♭ Mi♭']])}
<h2>Le passage du pouce</h2>
<p>Huit notes, cinq doigts : le pouce passe <b>sous</b> la main pour continuer. En montant à la main droite, après le 3, le 1 se glisse sous la main et la suite repart.</p>
${F({ haut: 'do4-4=1 ré4-4=2 mi4-4=3 fa4-4=1 | sol4-4=2 la4-4=3 si4-4=4 do5-4=5 |', bas: 'do3-4=5 ré3-4=4 mi3-4=3 fa3-4=2 | sol3-4=1 la3-4=3 si3-4=2 do4-4=1 |', esp: 1 }, 'À gauche, c’est le 3 qui passe par-dessus le pouce')}
<p>Ces doigtés servent aussi pour Sol, Ré, La et Mi majeur. En <b>Fa majeur</b>, la main droite fait 1 2 3 4, puis 1 2 3 4 : le pouce évite ainsi la touche noire.</p>
<h2>Les notes importantes</h2>
<p>La 1<sup>re</sup> note est la <b>tonique</b> : la musique s’y repose. La 5<sup>e</sup> est la <b>dominante</b> : elle appelle le retour. La 7<sup>e</sup>, la <b>sensible</b>, est tout contre la tonique et veut y monter.</p>
${conseil('<p>Une gamme par semaine suffit. Lentement, mains séparées, en écoutant si toutes les notes ont la même force au passage du pouce.</p>')}
${retenir('<p>Majeur : ton, ton, demi, ton, ton, ton, demi. À droite, on monte 1 2 3, puis 1 2 3 4 5.</p>')}`,
  papier: [remplir('Écris T (ton) ou ½ (demi-ton) entre chaque note et la précédente.', { haut: 'fa4-0=Fa sol4-0=T la4-0=T sib4-0=½ do5-0=T ré5-0=T mi5-0=T fa5-0=½', esp: 1.2 }), remplir('Main droite : écris le doigté de la gamme de Sol en montant.', { haut: 'sol4-0=1 la4-0=2 si4-0=3 do5-0=1 ré5-0=2 mi5-0=3 fa5-0=4 sol5-0=5', armure: 1, esp: 1.1 }), questions([['Combien de dièses en Ré majeur, et lesquels ?', 'Deux : Fa♯ et Do♯.'], ['Quelle est la dominante de Do majeur ?', 'Sol, la 5<sup>e</sup> note.'], ['Entre quelles touches blanches n’y a-t-il qu’un demi-ton ?', 'Mi et Fa, Si et Do.']])],
  pieces: [['gamme-de-do', 'L’escalier de Do', 'La gamme en montant, puis en descendant, avec les doigtés. Le pouce prépare son passage dès qu’il a quitté sa touche.'],
    ['escalier-de-sol', 'L’escalier de Sol', 'La même idée en Sol majeur, à trois temps. Pense au Fa♯ dans les deux mains.'],
    ['joy-to-the-world', 'Joy to the World (début)', 'Une gamme de Ré majeur descendante, et c’est déjà un air célèbre. Deux dièses : Fa et Do.']] },

{ code: 'min', titre: 'Le mode mineur', but: 'Reconnaître le mineur, à l’œil et à l’oreille.', cours: `
<h2>Une autre couleur</h2>
<p>Le <b>majeur</b> sonne plutôt clair, le <b>mineur</b> plutôt sombre. La différence tient surtout à la <b>3<sup>e</sup> note</b> : elle est un demi-ton plus bas en mineur.</p>
${F({ haut: 'do4+mi4+sol4-1=Do_majeur do4+mib4+sol4-1=Do_mineur', esp: 1.6 }, 'Une seule note change')}
<h2>Des gammes parentes</h2>
<p>Chaque armure sert à deux tonalités : une majeure et sa <b>relative mineure</b>. Pour trouver la mineure, descends de <b>trois demi-tons</b> depuis la tonique majeure. De Do : Si, Si♭, La. La relative de Do majeur est <b>La mineur</b>.</p>
${F({ haut: 'la4-0=La si4-0=ton do5-0=½ ré5-0=ton mi5-0=ton fa5-0=½ sol5-0=ton la5-0=ton', esp: 1.2 }, 'La mineur « naturel » : les touches blanches de Do majeur, en partant de La')}
${table(['À la clé', 'Majeur', 'Relative mineure'], [['rien', 'Do', 'La mineur'], ['1 dièse', 'Sol', 'Mi mineur'], ['2 dièses', 'Ré', 'Si mineur'], ['1 bémol', 'Fa', 'Ré mineur'], ['2 bémols', 'Si♭', 'Sol mineur'], ['3 bémols', 'Mi♭', 'Do mineur']])}
<h2>La sensible ajoutée</h2>
<p>En mineur, on hausse souvent la 7<sup>e</sup> note d’un demi-ton pour qu’elle mène mieux à la tonique. En La mineur, <b>Sol devient Sol♯</b>. C’est la gamme mineure <b>harmonique</b>. Ce dièse n’est jamais à la clé : il est écrit devant la note, à chaque fois.</p>
${F({ haut: 'la4-0 si4-0 do5-0 ré5-0 mi5-0 fa5-0 sol#5-0 la5-0', noms: true, esp: 1.2 })}
<h2>Majeur ou mineur ? Trois indices</h2>
<ol><li>L’<b>armure</b> donne deux possibilités.</li><li>La <b>dernière note grave</b> est presque toujours la tonique.</li><li>Un <b>dièse ou un bécarre</b> qui revient devant la 7<sup>e</sup> note trahit le mineur.</li></ol>
${conseil('<p>Joue un accord majeur, baisse la note du milieu d’un demi-ton, puis remonte-la. Ton oreille apprendra la différence plus vite qu’avec des mots.</p>')}
${retenir('<p>Relative mineure : trois demi-tons sous la majeure, même armure. Une altération devant la 7<sup>e</sup> note est un bon indice.</p>')}`,
  papier: [questions([['Quelle est la relative mineure de Sol majeur ?', 'Mi mineur.'], ['Rien à la clé, des Sol♯, un La grave à la fin : quelle tonalité ?', 'La mineur.'], ['Un bémol à la clé, la basse finit sur Ré : quelle tonalité ?', 'Ré mineur.'], ['Quelle note faut-il hausser en Ré mineur harmonique ?', 'Do, qui devient Do♯.']]), remplir('Écris M (majeur) ou m (mineur) sous chaque accord.', { haut: 'do4+mi4+sol4-1=M la4+do5+mi5-1=m do4+mib4+sol4-1=m fa4+la4+do5-1=M ré4+fa4+la4-1=m sol4+si4+ré5-1=M', esp: 1.2 })],
  pieces: [['soir-d-hiver', 'Soir d’hiver', 'La mineur, sans rien à la clé. Les Sol♯ écrits devant les notes ramènent vers La.'],
    ['majeur-mineur', 'Soleil et nuages', 'Quatre mesures en Do majeur, puis presque les mêmes en Do mineur. Écoute où la couleur change.'],
    ['greensleeves', 'Greensleeves', 'Une mélodie anglaise du XVI<sup>e</sup> siècle. Repère les noires pointées : le rythme revient tout au long du morceau.']] },

{ code: '7', titre: 'Intervalles et accords', but: 'Lire par groupes plutôt que note par note.', cours: `
<h2>Mesurer l’écart entre deux notes</h2>
<p>Un <b>intervalle</b> est la distance entre deux notes. On compte les noms, <b>en incluant le premier et le dernier</b>. De Do à Mi : Do, Ré, Mi, donc une <b>tierce</b>.</p>
${F({ haut: 'do4+ré4-1=2de do4+mi4-1=3ce do4+fa4-1=4te do4+sol4-1=5te do4+la4-1=6te do4+si4-1=7e do4+do5-1=8ve', esp: 1.1 }, 'Seconde, tierce, quarte, quinte, sixte, septième, octave')}
<h2>Les reconnaître d’un coup d’œil</h2>
<ul><li><b>Intervalles impairs</b> (3, 5, 7) : les deux notes sont du même type, ligne et ligne, ou espace et espace.</li><li><b>Intervalles pairs</b> (2, 4, 6, 8) : l’une est sur une ligne, l’autre dans un espace.</li></ul>
<p>La tierce occupe deux lignes voisines ou deux espaces voisins. La quinte saute une ligne, ou un espace. Avec ces deux images, tu en liras déjà beaucoup.</p>
<h2>Les accords de trois notes</h2>
<p>Un <b>accord</b> réunit plusieurs notes jouées ensemble. Le plus courant empile deux tierces : trois lignes, ou trois espaces, comme un <b>bonhomme de neige</b>. La note du bas, la <b>fondamentale</b>, lui donne son nom.</p>
${F({ haut: 'do4+mi4+sol4-1=Do_majeur fa4+la4+do5-1=Fa_majeur sol4+si4+ré5-1=Sol_majeur la4+do5+mi5-1=La_mineur', esp: 1 })}
<p>Entre la fondamentale et la tierce, compte les demi-tons : <b>4</b> pour un accord <b>majeur</b>, plutôt lumineux ; <b>3</b> pour un accord <b>mineur</b>, plutôt sombre.</p>
<h2>Les renversements</h2>
<p>Les mêmes notes peuvent être rangées autrement. Si l’accord ne forme plus un bonhomme de neige, c’est un <b>renversement</b> : le nom de l’accord ne change pas.</p>
${F({ haut: 'do4+mi4+sol4-1=Do mi4+sol4+do5-1=Do sol4+do5+mi5-1=Do', esp: 1.4 }, 'Trois dispositions du même accord de Do majeur')}
<h2>L’accord brisé</h2>
<p>Quand les notes d’un accord sont jouées l’une après l’autre, prépare toute la main d’un coup : tu lis un accord, pas quatre notes.</p>
${F({ bas: 'do3-8 sol3-8 mi3-8 sol3-8 do3-8 sol3-8 mi3-8 sol3-8 | do3+mi3+sol3-1 ||', mesure: '4/4' }, 'Le même accord de Do, brisé puis plaqué')}
${retenir('<p>Ligne à ligne : tierce ou quinte. Trois notes en bonhomme de neige : un accord, nommé par sa note du bas.</p>')}`,
  papier: [ex('Écris le nom de chaque intervalle.', F({ haut: 'mi4+sol4-1=..... fa4+do5-1=..... sol4+la4-1=..... ré4+si4-1=..... la4+ré5-1=..... mi4+mi5-1=.....', esp: 1.1 }), F({ haut: 'mi4+sol4-1=3ce fa4+do5-1=5te sol4+la4-1=2de ré4+si4-1=6te la4+ré5-1=4te mi4+mi5-1=8ve', esp: 1.1 })),
    ex('Nomme la fondamentale de chaque accord.', F({ haut: 'fa4+la4+do5-1=..... ré4+fa4+la4-1=..... sol4+si4+ré5-1=..... mi4+sol4+si4-1=..... do4+mi4+sol4-1=.....', esp: 1.1 }), F({ haut: 'fa4+la4+do5-1=Fa ré4+fa4+la4-1=Ré sol4+si4+ré5-1=Sol mi4+sol4+si4-1=Mi do4+mi4+sol4-1=Do', esp: 1.1 }))],
  pieces: [['vive-le-vent', 'Vive le vent', 'Le refrain de James Pierpont (Jingle Bells). La main gauche n’a que trois accords : trouve-les avant de jouer, puis coupe « Haut » pour l’accompagner.'],
    ['accords-en-marche', 'Accords en marche', 'Uniquement des bonshommes de neige. Garde la forme de la main et déplace-la d’un bloc.'],
    ['amazing-grace', 'Amazing Grace', 'Trois accords en Sol majeur. Joue la main gauche plus doucement que la mélodie.']] },

{ code: 'ren', titre: 'Renversements et accompagnements', but: 'Relier les accords sans grands sauts et reconnaître les accompagnements courants.', cours: `
<h2>Trois places pour le même accord</h2>
<p>Un accord garde son nom quand on change l’ordre de ses notes. Seule sa <b>note la plus basse</b> change, et avec elle sa forme sur la portée.</p>
${F({ haut: 'do4+mi4+sol4-1=fondamental mi4+sol4+do5-1=1er_renv. sol4+do5+mi5-1=2e_renv.', esp: 1.8 }, 'Do majeur dans ses trois positions')}
<ul><li><b>État fondamental</b> : deux tierces empilées. La note du bas donne le nom.</li><li><b>1<sup>er</sup> renversement</b> : l’espace le plus large, une quarte, est <b>en haut</b>.</li><li><b>2<sup>e</sup> renversement</b> : la quarte est <b>en bas</b>.</li></ul>
<p>Pour trouver le nom d’un accord renversé, cherche la quarte : <b>la note du haut de la quarte</b> est la fondamentale.</p>
<h2>À quoi ça sert</h2>
<p>À enchaîner les accords <b>sans déplacer la main</b>. Compare :</p>
${F({ bas: 'do3+mi3+sol3-2=Do fa3+la3+do4-2=Fa | sol3+si3+ré4-2=Sol do3+mi3+sol3-2=Do ||', esp: 1.1 }, 'Sans renversement : la main saute')}
${F({ bas: 'do3+mi3+sol3-2=Do do3+fa3+la3-2=Fa | si2+ré3+sol3-2=Sol do3+mi3+sol3-2=Do ||', esp: 1.1 }, 'Avec renversements : les doigts bougent à peine')}
<h2>L’accord de septième</h2>
<p>En ajoutant une 4<sup>e</sup> note à l’accord de Sol, on obtient la <b>septième de dominante</b> : <b>Sol Si Ré Fa</b>, noté Sol7 ou G7. Elle crée une attente, et le retour à Do la résout. On omet souvent une note pour le jouer plus facilement.</p>
${F({ haut: 'sol4+si4+ré5+fa5-1=Sol7 do5+mi5+sol5-1=Do', esp: 1.6 })}
<h2>Quatre accompagnements à reconnaître</h2>
${F({ bas: 'do3+mi3+sol3-1 ||', mesure: '4/4' }, '<b>Plaqué</b> : toutes les notes ensemble')}
${F({ bas: 'do3-8 mi3-8 sol3-8 mi3-8 do3-8 mi3-8 sol3-8 mi3-8 ||', mesure: '4/4', esp: .95 }, '<b>Arpégé</b> : les notes l’une après l’autre')}
${F({ bas: 'do3-8 sol3-8 mi3-8 sol3-8 do3-8 sol3-8 mi3-8 sol3-8 ||', mesure: '4/4', esp: .95 }, '<b>Basse d’Alberti</b> : grave, aigu, milieu, aigu, comme chez Mozart')}
${F({ bas: 'do3-4 mi3+sol3-4 mi3+sol3-4 | sol2-4 fa3+sol3-4 fa3+sol3-4 ||', mesure: '3/4' }, '<b>Valse</b> : la basse, puis l’accord deux fois')}
<p>Dès que tu reconnais le modèle, tu ne lis plus que les <b>changements d’accord</b>, souvent un seul par mesure.</p>
${retenir('<p>Quarte en haut : 1<sup>er</sup> renversement. Quarte en bas : 2<sup>e</sup>. La note du haut de la quarte donne le nom.</p>')}`,
  papier: [remplir('Nomme la fondamentale de chaque accord.', { haut: 'mi4+sol4+do5-1=Do la4+do5+fa5-1=Fa ré4+sol4+si4-1=Sol sol4+do5+mi5-1=Do do4+fa4+la4-1=Fa', esp: 1.2 }), remplir('Écris F (fondamental), 1 ou 2 (renversement).', { haut: 'fa4+la4+do5-1=F si4+ré5+sol5-1=1 do4+fa4+la4-1=2 mi4+la4+do5-1=2 do4+mi4+la4-1=1 ré4+fa4+la4-1=F', esp: 1.2 })],
  pieces: [['voisins', 'Des accords voisins', 'Do, Fa et Sol enchaînés sans saut. Entre deux accords, cherche les notes communes et garde-les sous les doigts.'],
    ['berceuse', 'Berceuse', 'La célèbre berceuse de Brahms, simplifiée. La gauche fait « basse, accord, accord » du début à la fin.'],
    ['basse-d-alberti', 'Comme Mozart', 'Une basse d’Alberti sous une mélodie classique. Joue d’abord chaque mesure de la gauche en accord plaqué.']] },

{ code: 'tri', titre: 'Doubles croches, triolets et syncopes', but: 'Lire les rythmes serrés et ceux qui tombent à côté du temps.', cours: `
<h2>Quatre par temps</h2>
<p>Quatre <b>doubles croches</b> remplissent un temps. Pour les placer, coupe le temps en quatre syllabes égales, par exemple « <b>ca</b>-ra-co-le ».</p>
${F({ cle: 'rythme', haut: 'si4-4=1 si4-16=ca si4-16=ra si4-16=co si4-16=le |', mesure: '2/4', esp: 1.5 })}
<p>Mélangées à des croches, elles forment trois figures très courantes. Chacune dure <b>un temps</b> :</p>
${table(['Figure', 'On dit', 'Valeurs'], [[petit('si4-8 si4-16 si4-16'), 'ca - co-le', '½, ¼, ¼'], [petit('si4-16 si4-16 si4-8'), 'ca-ra - co', '¼, ¼, ½'], [petit('si4-8. si4-16'), 'ca - - le', '¾, ¼']])}
<h2>Trois par temps</h2>
<p>Un <b>triolet</b> fait entrer <b>trois</b> notes égales dans la durée de <b>deux</b>. On le reconnaît au petit <b>3</b> écrit au-dessus. Trois croches en triolet durent un temps : « <b>tri</b>-o-let ».</p>
${F({ cle: 'rythme', haut: 'si4-8=1 si4-8=et si4-8t=tri si4-8t=o si4-8t=let si4-4=3 |', mesure: '3/4', esp: 1.4 }, 'Deux croches, puis trois croches de triolet : le temps, lui, ne change pas')}
<p>Le piège est de jouer « croche, double, double » à la place du triolet. Les trois notes doivent être <b>parfaitement égales</b>.</p>
<h2>À côté du temps</h2>
<p>Une <b>syncope</b> commence sur la partie faible du temps et se prolonge sur la partie forte. L’accent tombe là où on ne l’attend pas. C’est ce qui fait danser le ragtime et le jazz.</p>
${F({ cle: 'rythme', haut: 'si4-8=1 si4-4=et si4-8=et(2) si4-4=3 si4-4=4 |', mesure: '4/4', esp: 1.4 }, 'La noire commence sur « et » et déborde sur le temps 2')}
<p>Un <b>contretemps</b> y ressemble, mais le temps fort est un silence :</p>
${F({ cle: 'rythme', haut: 's-8=1 si4-8=et s-8=2 si4-8=et s-8=3 si4-8=et si4-4=4 |', mesure: '4/4', esp: 1.3 })}
<h2>Comment travailler un rythme difficile</h2>
<ol><li>Prends la plus petite valeur du passage comme unité, et compte-la.</li><li>Écris les temps sous les notes, au crayon.</li><li>Frappe lentement, avec le métronome.</li><li>Pour une syncope, joue d’abord <b>sans la liaison</b> ni la note longue, puis remets-les.</li></ol>
${retenir('<p>Doubles croches : quatre par temps. Triolet : trois à la place de deux. Syncope : on attaque avant le temps, et on tient.</p>')}`,
  papier: [remplir('Écris le temps ou « et » sous chaque note. Laisse un tiret sous les doubles croches qui tombent entre les deux.', { cle: 'rythme', haut: 'si4-8=1 si4-16=et si4-16=- si4-4=2 | si4-16=1 si4-16=- si4-8=et si4-8.=2 si4-16=- ||', mesure: '2/4', esp: 1.5 }), questions([['Combien de doubles croches dans une blanche ?', 'Huit.'], ['Combien de temps durent trois croches en triolet ?', 'Un temps.'], ['Quelle différence entre syncope et contretemps ?', 'Dans la syncope, la note se prolonge sur le temps fort ; dans le contretemps, le temps fort est un silence.']])],
  pieces: [['petit-moulin', 'Le petit moulin', 'Les doubles croches tournent sur les mêmes doigts. Commence à 50 % et garde-les bien égales.'],
    ['clair-de-lune-beethoven', 'Sonate au clair de lune (début)', 'Le début de l’opus 27 n° 2, transposé en La mineur. Des triolets d’un bout à l’autre : lis des accords, pas des notes.'],
    ['entertainer', 'The Entertainer (début)', 'Le ragtime de Scott Joplin, simplifié. La gauche marque les temps, la droite joue à côté : frappe d’abord les deux rythmes.']] },

{ code: 'nua', titre: 'Nuances, articulations et tempo', but: 'Lire tout ce qui dit comment jouer, et pas seulement quoi jouer.', cours: `
<h2>La force du son</h2>
${table(['Signe', 'Nom', 'On joue…'], [['<i>pp</i>', 'pianissimo', 'très doux'], ['<i>p</i>', 'piano', 'doux'], ['<i>mp</i>', 'mezzo piano', 'moyennement doux'], ['<i>mf</i>', 'mezzo forte', 'moyennement fort'], ['<i>f</i>', 'forte', 'fort'], ['<i>ff</i>', 'fortissimo', 'très fort']])}
<p>Une nuance reste valable <b>jusqu’à la suivante</b>. Les soufflets font la transition : ouvert vers la droite, on augmente (<b>crescendo</b>) ; fermé vers la droite, on diminue (<b>decrescendo</b> ou <b>diminuendo</b>).</p>
${G('soufflets', 'Crescendo de piano à forte, puis decrescendo', 'De <i>p</i> à <i>f</i>, puis retour à <i>p</i>')}
<h2>La façon d’attaquer</h2>
${G('articulations', 'Staccato, tenuto, accent et legato')}
<ul><li><b>Staccato</b>, un point : note courte, le doigt rebondit.</li><li><b>Tenuto</b>, un trait : note tenue toute sa durée, un peu appuyée.</li><li><b>Accent</b> : note attaquée plus fort que ses voisines.</li><li><b>Legato</b>, une courbe : chaque note rejoint la suivante, sans trou.</li></ul>
${F({ cle: 'rythme', haut: 'si4-4 si4-4 si4-2^ |', mesure: '4/4', esp: 1.3 })}
<p>Le <b>point d’orgue</b>, un point sous un arc, suspend le temps : tiens la note à ton goût, plus longtemps que sa valeur.</p>
<h2>Les phrases</h2>
<p>Les grandes courbes montrent aussi où <b>respire</b> la musique. À la fin d’une courbe, relâche le poignet et laisse un très léger silence, comme un chanteur reprend son souffle.</p>
${G('phrases', 'Deux phrases, chacune sous une courbe', 'Deux phrases : une question, une réponse')}
<h2>La vitesse</h2>
${table(['Mot', 'Allure', 'Battements par minute, environ'], [['Largo, Lento', 'très lent', '40 à 60'], ['Adagio', 'lent', '60 à 75'], ['Andante', 'tranquille, comme en marchant', '75 à 105'], ['Moderato', 'modéré', '105 à 115'], ['Allegro', 'vif', '115 à 160'], ['Presto', 'très vif', '160 et plus']])}
<p>On trouve aussi : <b>rit.</b> ou <b>rall.</b>, ralentir ; <b>accel.</b>, accélérer ; <b>a tempo</b>, revenir à la vitesse de départ. L’indication ♩ = 96 veut dire 96 noires par minute.</p>
${conseil('<p>Joue les nuances <b>dès le déchiffrage</b>. Ajoutées à la fin, elles demandent de réapprendre le geste.</p>')}
${retenir('<p>La nuance dit avec quelle force, l’articulation avec quelle attaque, le mot de tempo à quelle vitesse.</p>')}`,
  papier: [questions([['Range du plus doux au plus fort : <i>f</i>, <i>pp</i>, <i>mf</i>, <i>p</i>.', '<i>pp</i>, <i>p</i>, <i>mf</i>, <i>f</i>.'], ['Que veut dire un point au-dessus d’une note ?', 'Staccato : la note est courte.'], ['Lequel est le plus rapide : Andante, Allegro ou Adagio ?', 'Allegro.'], ['Que faire quand on lit « a tempo » ?', 'Revenir à la vitesse de départ.'], ['Un soufflet s’ouvre vers la droite : que fait-on ?', 'On joue de plus en plus fort.']])],
  pieces: [['petite-musique', 'Petite musique de nuit (début)', 'Mozart, à l’unisson des deux mains. Franc et décidé, avec des silences bien nets.'],
    ['nouveau-monde', 'Symphonie du Nouveau Monde (Largo)', 'Le grand thème de Dvořák, simplifié. Lie chaque courbe d’un seul geste et suis les soufflets.'],
    ['soldats-de-bois', 'Les soldats de bois', 'Presque tout est staccato, sauf les notes à trait et à accent. Exagère la différence.']] },
];
