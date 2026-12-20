// Échos d'Aubrume : les habitants des villes. Chacun a un nom, une tenue, un métier, une journée.
// Leur journée se calcule à partir de l'heure du serveur : tous les joueurs voient la même personne au même endroit,
// sans qu'un seul message passe par le réseau.

// Nom | tenue | vie | ce que cette personne dit
// vies : p promeneur, a acheteur, e enfant, g garde, c causeur (petits groupes), m marchand, o ouvrier, v ancien, d dresseur
const GENS = {
  valombre: `Cordonnier Alphonse|monk~1|o|Montre tes semelles. Je le savais, des semelles de grimpeur, elles sont mangées au bout. Passe à l'atelier, je te mets un fer.
Blanchisseuse Toinette|florist~2|a|Je lave le linge de la moitié de la ville. Le notaire a des caleçons à fleurs. Je ne t'ai rien dit.
Allumeur Séverin|postboy~1|g|J'ai cent vingt lanternes à allumer avant la nuit, et on m'a donné deux allumettes. Alors je cours.
Garde Hortense|knight~1|g|Bonjour. Tu as le droit de rester là, hein. On m'a dit de surveiller les gens, mais personne ne m'a dit lesquels.
Garde Barnabas|knight~4|g|On ne court pas autour de la fontaine ! ...Ils courent toujours, derrière moi, c'est ça ?
Petite Lison|childactor~1|e|T'es pas d'ici ! Moi si ! Au revoir !
Petit Oscar|childactor~5|e|Je suis un Pipeau. Les Pipeaux, ça parle pas. Oups.
Petite Salomé|childactor~8|e|J'ai touché la fontaine trois fois, ça porte chance. Après, j'ai glissé.
Petit Balthazar|childactor~10|e|Ma mère dit de ne pas parler aux grimpeurs. Tu grimpes ?
Petite Jeanne|childactor~6|e|Regarde comme je cours vite ! T'as vu ? T'as pas regardé ! Je recommence !
Grand-père Eusèbe|monk~8|v|Louise donnait du pain aux pigeons, sur ce banc, tous les matins. Moi je n'aime pas les pigeons. Mais ils attendent, alors je viens.
Mamie Augustine|heroine_black~5|v|Quand j'étais jeune, il n'y avait pas de lanternes dans les rues. C'est comme ça que j'ai rencontré mon mari, je lui suis rentrée dedans.
Vieux Théophile|fisher~7|v|De mon temps, on disait que la Tour avait trente étages. Maintenant, on m'en annonce cent. Tout augmente.
Tante Zélie|heroine_brown~5|v|Assieds-toi donc. Pas là, c'est la chaise de ma sœur. Elle est partie chercher du fil en avril.
Ancien Hippolyte|magician~8|v|Aldric et moi, on jouait aux dames sur ce banc. Il me laissait gagner, et il le faisait si mal que je m'en rendais compte.
Boucher Godefroy|miner~1|a|Je vais acheter du pain à l'autre bout de la ville. Je suis fâché avec le boulanger. Je ne sais plus pourquoi, mais c'est lui qui a commencé.
Couturière Ernestine|heroine~1|a|Ta manche est décousue. Non, ne bouge pas, j'ai une aiguille sur moi. ...Voilà. Ça me rendait malade.
Notaire Aristide|magician~9|a|Les gens font leur testament avant de monter dans la Tour. Quand ils rentrent, ils viennent le déchirer, et souvent ils m'embrassent.
Modiste Capucine|heroine_red~5|a|Tu devrais porter un chapeau. Pas pour la pluie. Pour l'enlever quand tu entres quelque part, les gens adorent ça.
Épicier Fulbert|miner~6|a|J'ai vingt-deux sortes de sel. Ma femme dit que c'est vingt et une de trop.
Servante Agathe|florist~8|a|Des œufs, de la ficelle, et une troisième chose. Elle était importante, la troisième chose.
Cuisinier Pacôme|monk~9|a|J'ai raté la soupe de ce soir. Viens quand même, j'ai mis plus de pain.
Amoureux Lucas|rogue~1|p|J'attends quelqu'un depuis midi. Elle a dit « vers midi ». Il est tôt, encore, non ?
Amoureuse Solène|heroine_red~8|p|J'ai rendez-vous à la fontaine, et ça fait quatre fois que je fais le tour du pâté de maisons. J'ai les mains moites.
Poète Anatole|magician~10|p|Qu'est-ce qui rime avec « brouillard » ? J'ai « canard ». Je ne veux pas mettre « canard ».
Promeneuse Iris-Anne|heroine_brown~8|p|Le médecin m'a dit de marcher. Il n'a pas dit combien de temps, alors je suis partie de chez moi mardi.
Flâneur Désiré|adventurer~2|p|Je n'ai rien à faire aujourd'hui. Demain non plus. Jeudi, j'ai un truc, et ça me gâche la semaine.
Danseuse Olympe|heroine~5|p|Un, deux, trois, un, deux... Pardon, je t'ai marché sur le pied. Un, deux, trois.
Photographe Léandre|rogue~6|p|Ne bouge pas ! ...Tu as cligné des yeux. Sur toutes mes photos, les gens dorment.
Étudiante Blanche|heroine_black~8|p|J'apprends les types par cœur. L'eau éteint le feu, le feu brûle la plante, et après j'ai un trou.
Infirmière Clarisse|florist~9|p|Ma pause dure neuf minutes. J'en suis à six, et je n'ai pas encore réussi à ouvrir mon sandwich.
Voyageur Siméon|adventurer_yellow~3|p|Je cherche la sortie de la ville depuis hier. Trois personnes m'ont indiqué trois directions, et on m'a offert à dîner.
Grimpeur Tancrède|adventurer_red~1|d|Je suis allé jusqu'au dix-neuf et j'ai fait demi-tour. J'ai dit aux autres que j'avais mal au genou.
Grimpeuse Ysaline|heroine_brown~7|d|Avant chaque gardien, je mange et je dors une heure. Les autres se moquent, mais moi je suis à l'étage vingt-six.
Dresseur Ambroisin|adventurer_green~3|d|Mon Musaraille a mangé ma carte. Depuis on se guide à l'odeur, et on est très souvent dans des cuisines.
Dresseuse Mélusine|heroine~7|d|Regarde bien l'Écho d'en face avant d'attaquer. S'il recule d'un pas, il prépare quelque chose de gros.
Recrue Gontran|knight~7|d|Je monte demain. J'ai déjà dit ça hier, mais hier il pleuvait.
Charpentier Eudes|miner~7|o|La guilde aura un toit avant l'hiver. Je n'ai pas dit quel hiver.
Maçonne Gisèle|heroine_red~7|o|Passe la main sur ce mur. Tu sens ? Pas une bosse. Le mur d'en face, c'est mon cousin. Ne touche pas le mur d'en face.
Peintre Lubin|postboy~5|o|Le haut du mur en jaune paille ou en rouge brique ? La moitié du conseil veut l'un, l'autre moitié veut l'autre. Moi je voulais du vert.
Ramoneur Colas|rogue~7|o|De là-haut, on voit dans toutes les cours. Il y a quelqu'un rue du Canal qui élève une chèvre au troisième étage.
Balayeur Honoré|monk~10|o|J'ai fini la place à neuf heures. À neuf heures cinq, le vent a ramené les feuilles. Je crois que ce sont les mêmes.
Jardinière Violette|florist~10|o|Je parle à mes roses tous les matins. Celles de gauche poussent mieux, alors je fais attention à ce que je dis à celles de droite.
Livreur Firmin-Jean|postboy~8|o|J'ai un colis pour le 4, rue de la Guilde. Il y a le 3, il y a le 5, et au milieu il y a un trou.
Commère Huguette|heroine_brown~9|c|Il paraît que la nièce du notaire a vu de la lumière au cinquantième. Avec des guirlandes.
Commère Paulette|heroine_black~9|c|Des guirlandes ? Au cinquantième ? Mais qui irait mettre des guirlandes là-haut ?
Joueur Marceau|fisher~2|c|J'ai trois as ! ...Attends, toi aussi, tu as trois as ?
Joueur Lucien-Paul|adventurer~5|c|C'est un jeu de ma grand-mère. Il y a beaucoup d'as. Distribue.
Philosophe Maxime|monk~11|c|Suppose que la Tour n'ait pas de sommet. Est-ce qu'on monte quand même ? Réfléchis bien, j'ai tout mon après-midi.
Sceptique Roland|knight~9|c|Moi j'ai monté douze étages, Maxime, et je peux te dire que ça monte.
Mère Antoinette|florist~11|c|Mon fils ne m'écrit plus. Il dit qu'il n'y a pas de boîte aux lettres, là-haut. J'ai demandé à un facteur, il y en a une au trentième.
Voisine Célestine|heroine_red~9|c|Le mien non plus. Viens dimanche, on relira les vieilles. J'ai retrouvé celle où il demande des chaussettes.
Marchande Pélagie|heroine~8|m|Goûte cette baie. Et celle-là. Et la rouge, là, derrière. Bon, ça fera trois baies, s'il te plaît.
Apothicaire Nestor|magician~11|m|Secoue le flacon avant de l'ouvrir. Après, c'est trop tard, et j'ai dû repeindre le plafond.
Lanternier Evrard|miner~8|m|Laisse ta lanterne entrouverte la nuit, pour ton Écho. Le mien sort boire et il revient se coucher.
Brocanteur Philibert|rogue~8|m|Cette chaise a appartenu à un comte. Ou à un compte-goutte, l'étiquette est déchirée.
Fleuriste Amandine|florist~4|m|Tu as quelqu'un à fleurir ? Les blanches tiennent trois semaines sur une tombe. Les jaunes, c'est plutôt pour les cuisines.
Ferrailleur Gustave|miner~9|m|J'ai de la vraie pierre de lune et du vrai bois de brume. Va voir l'étal d'à côté, tape dessus, et reviens : chez lui, ça sonne creux.
Colporteuse Rosemonde|heroine_black~10|p|J'ai fait les cinq villes à pied. Mets deux paires de chaussettes pour Pic-Azur, et n'achète pas de parapluie à Port-Ondée, ils savent qu'on en a besoin.
Vieil ami Baudouin|fisher~8|v|Tu es le petit d'Aldric, toi, tu as ses yeux. Je l'ai vu ici, sous cette lanterne, il avait les mains gelées. Je lui ai prêté mes gants. Dis-lui que je ne suis pas pressé.`,
  ondee: `Docker Ronan|miner~1|o|Plie les genoux quand tu soulèves une caisse. Moi je ne l'ai pas fait pendant vingt ans, et regarde comment je marche.
Docker Ewen|miner~4|o|Méfie-toi des caisses vides. Tu tires comme un bœuf, et tu te retrouves assis dans l'eau.
Ramendeuse Soizic|heroine_brown~1|v|J'ai réparé ce filet quarante fois. Il ne reste plus un seul fil de mon père dedans, mais c'est toujours son filet.
Vieille Marguerite|heroine_black~3|v|Il pleuvait le jour de mon mariage. Le gâteau a fondu, et on l'a bu. C'était très bon.
Vieux Fanch|fisher~2|v|Je parle à la mer tous les matins. Aujourd'hui elle m'a coupé la parole, et j'ai de l'eau plein les bottes.
Pêcheur Yvon|fisher~5|a|Je n'ai rien pris ce matin, et rien hier. Mais il y en a un gros, là-dessous. Il me mange mes vers, et il prend son temps.
Pêcheuse Nolwenn|heroine_red~2|a|Yvon pêche toujours à la même place. Le poisson est de l'autre côté de la jetée. Ne lui dis pas, j'attends qu'il trouve.
Marin Loïc|adventurer~1|p|J'ai le mal de terre. Le quai ne bouge pas, et ça me donne envie de vomir.
Marin Gaël|postboy~2|p|Trois mois en mer sans perdre un bouton. Deux jours ici, et je n'ai plus ni parapluie, ni chapeau, ni chaussure gauche.
Capitaine Morgane|heroine~4|p|Mon bateau part demain. Il doit partir demain depuis avril, mais le moteur n'est pas au courant.
Veuve Katell|florist~3|p|Je viens à l'heure où son bateau rentrait. Je sais bien, hein. Mais à cette heure-là, dans la cuisine, je tourne en rond.
Cireur Paol|rogue~3|o|Je cire des bottes dans une ville où il pleut tous les jours. J'ai des clients fidèles.
Garde-côte Budoc|knight~2|g|J'ai sorti de l'eau onze personnes et un piano. C'est le piano qui m'a le moins remercié.
Garde-côte Enora|knight~5|g|Recule un peu du bord, la pierre est couverte d'algues. J'ai déjà repêché deux touristes ce matin.
Petit Elouan|childactor~2|e|Je saute dans toutes les flaques du port. J'en suis à soixante-deux, et j'ai de l'eau dans le slip.
Petite Maïwenn|childactor~7|e|Maman m'a mis un ciré jaune pour me retrouver. Alors j'ai échangé avec Elouan.
Petit Titouan|childactor~3|e|On fait la course jusqu'au phare ? Attention, prêt... J'ai gagné !
Naturaliste Hervé|magician~1|p|Les Flaquettes d'ici roulent les « r ». Je te jure. J'ai rempli deux carnets.
Poissonnière Yuna|florist~1|m|Il est frais, mon poisson ! Regarde-le, il a encore l'air surpris !
Apothicaire Tudi|monk~2|m|J'ai du sirop, des pastilles et des cataplasmes. Contre la pluie je n'ai rien, et on me le demande dix fois par jour.
Chineuse Gaïd|heroine_brown~6|m|Tout vient d'une épave. C'était mon bateau. Autant que ça serve.
Grimpeur Alan|adventurer_red~4|d|Je suis redescendu me reposer. La nuit, dans la Tour, je n'entendais que mon cœur. Ici il y a les mouettes, et elles sont insupportables. Ça fait du bien.
Grimpeuse Rozenn-Lou|heroine_red~6|d|Au onzième, tu marches dans l'eau jusqu'aux genoux. Emporte des chaussettes de rechange, dans un sac fermé. Pas comme moi.
Commis Jakez|postboy~5|c|Le patron dit qu'on part avec la marée. Moi je dis qu'on part quand il a fini son café.
Commise Aziliz|heroine~6|c|La marée, au moins, elle est affichée. Lui, il faut deviner.
Peintre Perig|rogue~5|c|Je peins le port. J'ai déjà utilisé tout mon gris, et je n'en suis qu'au ciel.
Sardinière Bleuenn|florist~7|c|Tu pourrais peindre mes sardines. Elles sont grises aussi, mais elles, elles brillent.
Vieil ami Goulven|fisher~9|v|L'écharpe rouge, je m'en souviens ! Il l'a tordue ici, sur ce banc, et elle a teint toute l'eau. Il avait le cou rose pendant deux jours.`,
  sylve: `Cueilleur Églantin|rogue~1|o|Tu prends deux champignons et tu en laisses trois. Sinon, l'année d'après, il n'y en a plus, et c'est moi qu'on engueule.
Tisseuse Ancolie|heroine_red~3|a|La mousse se tricote mouillée. Ça fait un pull très chaud, et il faut l'arroser le dimanche.
Éclaireur Frêne|adventurer_green~2|g|Je garde la forêt la nuit. Les Échos ne posent pas de problème. Ce sont les gens qui laissent leurs papiers gras.
Éclaireuse Ronce|heroine_brown~3|g|Reste sur les planches. À gauche, l'eau t'arrive aux chevilles. À droite, on n'a jamais touché le fond.
Petite Myrtille|childactor~3|e|J'ai une luciole dans ma poche. Elle dort. Chut ! ...Tu l'as réveillée.
Petit Gland|childactor~9|e|Je suis caché. Tu me vois pas.
Petite Campanule|childactor~5|e|Je raconte mes secrets au gros champignon. Il les répète pas. Frêne, lui, il les répète.
Ancien Chêne|monk~4|v|J'ai planté cet arbre le jour de mes dix ans. Il était plus petit que moi. Je suis un peu vexé.
Ancienne Bruyère|heroine_black~7|v|Aldric m'a appris à compter les lucioles. Quand je me trompe, je recommence à un. Hier, je me suis trompée onze fois, et j'ai très bien dormi.
Vieux Houx|fisher~6|v|Chut, j'écoute le pic-vert. ...Voilà, il est parti. Trois heures que je l'attendais.
Musicienne Clématite|magician~3|p|J'essaie de jouer avec le vent. Il ne respecte pas du tout la mesure.
Promeneur Tilleul|adventurer~4|p|Je me perds une fois par semaine. La dernière fois, des gens m'ont gardé à dormir, et j'ai repeint leur volet.
Promeneuse Mélisse|florist~5|p|Ferme les yeux et renifle. Ici, ça sent le gâteau de ma grand-mère. Il n'y a pas de maison à une heure à la ronde.
Herboriste Genêt|monk~5|p|Deux feuilles dans l'eau chaude pour la toux. Pas trois. Avec trois, tu parles aux chaises.
Dresseur Aulne|adventurer_yellow~2|d|Mes Échos ne veulent plus dormir dans une maison. Alors je dors dehors aussi, et j'ai mal au dos.
Dresseuse Pervenche|heroine~6|d|Il m'a fallu trois lanternes pour attraper mon Brumelin. À la deuxième, c'est moi qui étais coincée dans le buisson.
Porteur Charme|miner~3|o|Je descends l'eau des clairières du haut. Il y en a deux seaux au départ, et un et demi à l'arrivée.
Sculptrice Aubier|heroine_brown~4|o|Je ne travaille que le bois déjà tombé. Après une tempête, je me lève à cinq heures, avant les gens qui font du feu.
Marchande Airelle|florist~6|m|Prends des rouges, elles sont sucrées. Les bleues sont pour la tarte, crues elles te tordent la bouche.
Fleuriste Jacinthe|heroine_red~4|m|Parle tout bas devant celles-là, et elles s'ouvrent. Mon mari a éternué ce matin, et j'ai perdu tout le plateau.
Souffleur Lierre|rogue~6|m|Je vends le bocal, pas la luciole. Le soir, tu enlèves le couvercle, et si elle revient le lendemain, tant mieux pour toi.
Causeuse Sauge|heroine_black~1|c|Mon puits a bougé de deux mètres cet hiver. Il y a une racine de la Tour dessous, large comme un chemin.
Causeur Bouleau|postboy~7|c|Dessous ? Alors c'est ça qui soulève mon carrelage !
Rêveur Saule|magician~6|c|J'ai rêvé que la brume frappait à ma porte. Elle demandait si elle pouvait rentrer se chauffer.
Rêveuse Linaire|florist~9|c|Et tu l'as laissée rentrer ? Avec ses pieds mouillés ?`,
  azur: `Mineur Halvard|miner~2|o|J'ai sorti un cristal gros comme ça, ce matin. Et j'ai perdu un gant. Le septième. Il y a toute une famille de gants, au fond.
Mineuse Sigrid|heroine_red~1|o|Ici on creuse vers le haut. C'est pratique pour la lumière, mais on reçoit tout sur la tête.
Guide Aslak|adventurer_green~4|g|Attache-toi toujours à quelqu'un. Si tu es tout seul, attache-toi à un rocher, et chante, qu'on te trouve.
Guide Maren|heroine_brown~2|g|Tu vois cette trace ? Quelqu'un s'est arrêté là, il a fait demi-tour, puis il est reparti en avant. Il a dû oublier ses gants.
Petit Nils|childactor~4|e|Mon bonhomme de neige a fondu hier. J'en ai fait un autre. Il s'appelle Gérard aussi.
Petite Astrid|childactor~8|e|Goûte la neige ! Pas celle-là.
Petit Joar|childactor~1|e|Je glisse mieux que tout le monde. C'est parce que j'ai plus de semelles. Dis rien à Maman.
Vieux Sven|monk~3|v|Je monte les deux cents marches tous les matins. Le docteur me l'a interdit, et il habite en haut, alors je passe lui dire bonjour.
Vieille Greta|heroine_black~6|v|Quatre-vingt-onze ans et toutes mes dents. C'est le froid. Et la soupe d'Helga, mais elle, il faut la mâcher.
Ancien Olaf|fisher~4|v|Quand le lac siffle, il tient. Quand il claque, tu cours, et tu cours à plat ventre si tu peux.
Patineuse Freya|heroine~2|p|Si tu sens que tu tombes, assieds-toi. Ça fait moins mal, et tout le monde croit que c'était voulu.
Patineur Emil|rogue~4|p|Je ne sais pas m'arrêter ! Pousse-toi ! Non, l'autre côté !
Astronome Ingrid|magician~4|p|J'ai observé la même étoile toute la nuit. Au matin, quelqu'un a éteint, et c'était une fenêtre.
Voyageuse Runa|heroine_brown~5|p|Je suis montée pour la vue, et il y a du brouillard depuis neuf jours. Je commence à bien connaître l'auberge.
Porteur Knut|postboy~4|o|Je monte le courrier et je redescends les réclamations.
Tailleur Bjorn|miner~5|a|Regarde dans ce cristal. Il y a une bulle d'air, au milieu. Ma grand-mère disait que c'était de l'air d'avant les hommes. Moi je dis que c'est une bulle.
Cuisinière Helga|florist~4|a|C'est de la soupe le lundi, le mardi, le mercredi, et le dimanche je fais de la soupe.
Trappeuse Liv|heroine_red~9|a|Je suis des traces depuis ce matin, sans piège. Le petit Écho qui les a faites a un rhume, il s'arrête tous les dix pas pour éternuer.
Dresseur Torvald|adventurer_red~5|d|Mon Caillouche adore la neige. Il saute dedans et il disparaît. J'en suis à ma troisième pelle.
Dresseuse Elke|heroine_black~2|d|Au vingtième, il fait plus froid qu'ici. Mets ton Écho de feu en tête, et mange avant d'entrer, parce qu'après tu ne sens plus ta bouche.
Marchand Ulf|miner~7|m|Du cristal, de la pierre, du bois ! La petite cuillère n'est pas à vendre, c'est mon déjeuner !
Apothicaire Signe|magician~5|m|Garde tes potions contre ton ventre, sous le manteau. Dans le sac, elles gèlent, et tu te retrouves à sucer une potion.
Lanternière Tove|florist~8|m|Elles brûlent bleu à cause de l'altitude. En bas elles redeviennent jaunes, et les gens viennent se plaindre.
Cordée Anders|adventurer~6|c|Si je tombe, tu me tiens ?
Cordée Birgit|heroine~9|c|Si tu tombes, je rigole d'abord, et ensuite je te remonte.
Vieil ami Matthis|monk~7|v|Va voir la quatrième terrasse. Aldric y a gravé ses initiales, et les tiennes à côté. Tu n'étais pas né. Il avait laissé une place, au cas où il se tromperait de prénom.`,
  feste: `Clown Tartine|adventurer_yellow~1|o|Tu veux voir un clown triste ? Attends, je cherche. Non, là j'ai mangé une crêpe, je n'y arrive pas.
Échassier Gaston|adventurer~7|o|D'ici, je vois jusqu'au bout de la ville. Par contre, je n'ai pas vu la flaque.
Cracheuse Flambelle|heroine_red~5|o|Recule d'un pas. Encore un. Voilà, tu gardes tes sourcils.
Petite Pompon|childactor~2|e|J'ai mangé trois barbes à papa. J'entends des couleurs.
Petit Grelot|childactor~6|e|Encore un tour ! Encore un tour ! Encore un tour !
Petite Paillette|childactor~10|e|J'ai un masque, donc je suis une princesse. C'est logique.
Petit Ballon|childactor~4|e|Mon ballon s'est envolé. Il est allé voir la Tour. Il va revenir, il a pas pris ses affaires.
Danseuse Arabesque|heroine~7|p|Les musiciens font une pause à minuit. Moi je compte dans ma tête et je continue, sinon mes pieds se rendent compte qu'ils ont mal.
Masqué Arlequin|magician~2|p|Devine qui je suis ! ...Le boulanger ? Comment tu as fait ?
Masquée Colombine|heroine_brown~8|p|Ici, personne ne te demande ton nom. Chez moi, je suis « la fille du juge ». Ce soir, je mange avec les doigts.
Rêveuse Séraphine|heroine_black~4|p|Je viens tous les soirs depuis que mon mari est monté. Chez moi j'entends l'horloge. Ici, même si je pleure, on croit que c'est le poivre des saucisses.
Fêtard Gontrand|rogue~2|p|Il est quelle heure ? Déjà ? De quel jour ?
Fêtarde Ninon-Lou|heroine_red~8|p|On danse ? J'ai perdu mon cavalier aux autos tamponneuses.
Garde Confettine|knight~3|g|Aucun vol ce soir, à part mon chapeau. Si tu vois quelqu'un avec un chapeau de garde, dis-lui que je le cherche.
Garde Serpentin|knight~8|g|Je surveille la fête, moi, monsieur. C'est très sérieux. Pouet. Pardon, c'est le nez.
Vieux Pierrot|monk~6|v|J'ai monté le premier chapiteau le soir où la brume est descendue. Les enfants avaient peur. On s'était dit : juste une nuit.
Vieille Gigolette|heroine_black~10|v|Mon cavalier m'a dit « garde-moi la prochaine », et il est monté. Ça fait quarante ans. Je refuse tout le monde à la valse.
Gourmand Baba|miner~6|a|Un de chaque, s'il vous plaît. Non, deux. C'est pour offrir. Non, c'est pour moi.
Gourmande Praline|florist~2|a|Je goûte pour une amie, elle hésite entre les douze parfums. Non, elle n'est pas là. Elle me fait confiance.
Collectionneur Édouard|magician~7|a|J'ai trois cents lampions à la maison. Ma femme a dit « c'est eux ou moi ». Je lui ai demandé un délai.
Foraine Nacre|heroine_brown~4|m|Pêche, pêche ! Tout le monde gagne, surtout moi !
Forain Ludo|rogue~8|m|Trois gobelets, une luciole ! Regarde bien mes mains ! Non, pas celle-là, l'autre !
Confiseur Nougat|monk~2|m|Ma recette ? Du sucre. Et quand c'est prêt, je rajoute du sucre.
Marchand Lampion|miner~9|m|Accroche-le à ta fenêtre. La dame du 9 en met un tous les soirs pour son fils, et il dit qu'il le voyait depuis le vingtième.
Fleuriste Dahlia|florist~10|m|Elles sont en papier, elles ne fanent pas. Par contre, ne les mets pas dans l'eau. On me les rapporte tout le temps.
Souvenir Marcel|postboy~6|m|Prends-en deux ! Le premier, tu vas l'oublier dans un manège. C'est comme ça que je vis.
Couple Léonie|heroine~3|c|On s'est rencontrés dans la file de la grande roue.
Couple Augustin|adventurer_green~6|c|Il y a six ans. On n'est toujours pas montés dessus, elle a le vertige.
Critique Archibald|magician~9|c|Le troisième numéro manquait de rythme. L'artiste est parti au milieu, en reniflant le public.
Dresseur Esteban|adventurer_red~6|c|Le troisième numéro, c'était mon chien. Je le cherche depuis une heure.`,
};
const CBULLE = {
  p: ['Quelle belle soirée.', 'Pardon, pardon.', 'Il a encore plu ?', 'Hmm.', 'La la la...', 'Où j\'ai mis mes clés ?', 'Ça sent bon.'], a: ['Trop cher.', 'J\'en prends deux.', 'La liste, la liste...', 'Encore des navets.', 'Merci bien !'],
  e: ['Attrape-moi !', 'C\'est toi le loup !', 'Même pas mal !', 'On recommence !', 'Hihi !', 'Attends-moi !'], g: ['Rien à signaler.', 'Circulez.', 'Bonsoir.', 'Mes pieds...'], c: ['Non ?', 'Si !', 'Je te jure.', 'Et alors ?', 'Ha ha !', 'Tu exagères.'],
  m: ['Approchez !', 'Deux pour un !', 'Frais du jour !', 'On touche avec les yeux !', 'Dernières pièces !'], o: ['Un, deux, hop.', 'Attention derrière !', 'Presque fini.', 'Passe-moi ça.', 'Pause ?'], v: ['Ah, ces jeunes.', 'Mon dos...', 'Il fait doux.', 'Zzz.'], d: ['On remonte demain.', 'Bon travail, toi.', 'Encore un étage.', 'Repos, l\'équipe.'],
};
const CDEUIL = ['Le cinquantième...', 'Pauvre gosse.', 'On baisse la musique.', 'Je n\'arrive pas à y croire.', 'Allume une lanterne.', 'Aldric, quand même...', 'Chut, le voilà.'];
// pioche sans remise : deux voisins ne disent pas la même chose
let cSac = [];
function cDeuil() { if (!cSac.length) cSac = [...CREP.deuil].sort(() => Math.random() - .5); return cSac.pop(); }
const CREP = { // ce que disent les gens selon ce que tu as vécu
  deuil: ["On m'a dit, pour ton père. Je ne sais pas quoi te dire. Tu as mangé, au moins ?", "On a laissé les lanternes allumées cette nuit, dans ma rue. C'est une idée du petit du 12, il pensait que tu rentrerais tard.", "Tu n'es pas obligé de me faire la conversation, hein. Assieds-toi, je finis ce que je fais.", "Alors il n'y avait rien, au cinquantième ? Mon cousin y est allé. Il dit que l'escalier continuait, mais il n'a pas osé.", "Ma femme a fait trop de tarte. Elle en fait toujours trop quand elle ne sait pas quoi dire. Tiens, prends-en.", "Je t'ai vu passer ce matin, et hier matin aussi. Tu fais le tour de la ville ? Le meilleur banc, c'est celui du canal, il a le soleil jusqu'à cinq heures.", "Quand mon frère n'est pas rentré, tout le monde m'a apporté de la soupe. J'en ai eu pour onze jours. Alors je ne t'apporte pas de soupe.", "J'ai ressemelé des bottes rouges pour un grand type en écharpe, autrefois. Il m'a payé d'avance, en disant qu'on ne sait jamais. Je les ai encore."],
  fin: ["C'est toi, hein ? Je voulais juste te dire merci. Voilà. Je ne savais pas quoi faire de mes mains, alors je t'ai apporté une pomme, mais je l'ai mangée.", "Ce matin, il n'y avait plus de brume. J'ai vu ma rue jusqu'au bout. Il y a une boulangerie, au bout de ma rue !"],
  haut: ["On parle de toi au marché. En bien, surtout.", "Tu montes les marches deux par deux, même sur le plat. Tu viens de la Tour, toi."], moyen: ["Tu montes souvent ? Mon frère aussi. Il revenait avec la même tête, et il s'endormait dans son assiette.", "Prends quelque chose de chaud avant de repartir. La boulangerie ouvre tôt."],
  guilde: ["Depuis que la guilde a ouvert, il y a du bruit jusqu'à minuit sous ma fenêtre. Avant, il n'y avait personne. Je préfère le bruit.", "J'ai entendu Eudes poser son marteau, et après ça chantait. Ils ont fini le toit, alors ?"], aide: ["C'est toi qui as aidé ma voisine, l'autre jour ? Elle l'a raconté à tout l'immeuble. Deux fois."],
};
const CIT = { v: { p: 2.3, a: 2.5, e: 4.1, g: 2, c: 2, o: 2.4, v: 1.5, d: 2.7, m: 2 }, now: () => (Date.now() + (net.dt || 0)) / 1000, bul: 0 };

// ---------- plan de journée : des lieux et des pauses, en boucle
function citPeupler(m) {
  const C = m.city, R = rng(m.C.seed * 331 + 7), l = [], used = new Set(), p = m.poi, K = a => a[0] + ',' + a[1], libre = a => { const f = a.filter(x => !used.has(K(x))); if (!f.length) return null; const x = f[R() * f.length | 0]; used.add(K(x)); return x; }, au = a => a[R() * a.length | 0];
  const fixes = vFixes(m); for (const n of fixes) used.add(n.x + ',' + n.y);
  // points de rue, bien répartis
  for (let i = 0; i < 4000 && p.rue.length < 90; i++) { const x = 4 + R() * (m.w - 8) | 0, y = 4 + R() * (m.h - 8) | 0; if (m.vu[y * m.w + x] && m.rows[y][x] === '=' && !used.has(x + ',' + y) && !p.rue.some(q => Math.abs(q[0] - x) + Math.abs(q[1] - y) < 8)) p.rue.push([x, y, au(['down', 'left', 'right'])]); }
  const [fx, fy] = m.fontaine || m.entree, centre = p.rue.slice().sort((a, b) => Math.hypot(a[0] - fx, a[1] - fy) - Math.hypot(b[0] - fx, b[1] - fy)), autour = []; for (let r = 3; r < 9; r++) for (let a = 0; a < 16; a++) { const x = Math.round(fx + Math.cos(a / 8 * 3.14) * r * 1.2), y = Math.round(fy - 2 + Math.sin(a / 8 * 3.14) * r); if (m.vu[y * m.w + x] && m.rows[y][x] === '=') autour.push([x, y, Math.abs(x - fx) > Math.abs(y - fy + 2) ? (x > fx ? 'left' : 'right') : y > fy - 2 ? 'up' : 'down']); }
  const pr = p.porte.length ? p.porte : p.rue, pk = (p.parc.length ? p.parc : autour); let couple = null;
  for (const s of GENS[C].split('\n')) {
    const [name, sk0, k, dit] = s.split('|'), sk = skNom(name, sk0), n = { id: 'c_' + name, name, sk, skin: 'postboy', k, dit, x: -9, y: -9, dir: 'down', f: 1, nolabel: true, cit: 1, dedans: true, v: CIT.v[k] * (.9 + R() * .2), lag: 0 }; let e = [];
    const maison = () => [...au(pr), 10 + R() * 14, 1], A = (q, d, s) => q && e.push([q[0], q[1], q[2] || 'down', d + R() * d * .6, 0, s]);
    const H = maison(); e.push([H[0], H[1], 'down', H[3], 1]);
    if (k === 'm') { const q = libre(p.travail); if (q) e = [[q[0], q[1], 'down', 9999, 0]]; else A(libre(autour) || au(centre), 60); }
    else if (k === 'c') { let q; if (couple) { q = couple; couple = null; } else { for (let i = 0; i < 60 && !q; i++) { const a = au(R() < .6 ? autour : centre.slice(0, 40)), b = [a[0] + 1, a[1]]; if (a && m.vu[b[1] * m.w + b[0]] && !used.has(K(a)) && !used.has(K(b))) { used.add(K(a)); used.add(K(b)); q = [a[0], a[1], 'right']; couple = [b[0], b[1], 'left']; } } } q ||= au(centre); e = [[q[0], q[1], q[2], 9999, 0]]; }
    else if (k === 'v') { A(libre(p.banc), 90); A(au(autour), 12); }
    else if (k === 'e') { for (let i = 0; i < 4; i++) A(au(i % 2 ? autour : pk), 4); A(au(centre.slice(0, 20)), 3); }
    else if (k === 'g') { e = []; for (let i = 0; i < 5; i++) A(au(p.rue), 6); }
    else if (k === 'a') { A(au(p.etal.length ? p.etal : centre), 14); A(au(p.etal.length ? p.etal : centre), 12); if (R() < .5) A(libre(p.banc), 24); }
    else if (k === 'o') { A(au(p.rue), 28); A(au(centre.slice(0, 50)), 24); }
    else if (k === 'd') { A(au(pk), 26); A(libre(p.banc), 34); A(au(p.rue), 8); }
    else { A(au(autour), 14); A(libre(p.banc) || au(pk), 34); A(au(p.rue), 8); if (R() < .6) A(au(pk), 16); }
    n.et = e.filter(Boolean); n.phase = R() * 900; n.dep = H; if (n.et.length === 1) { Object.assign(n, { x: n.et[0][0], y: n.et[0][1], dir: n.et[0][2], dedans: false, fixe: 1 }); used.add(n.x + ',' + n.y); } l.push(n); n.talk = () => citTalk(n);
  }
  Object.defineProperty(NPCS, vId(C), { value: [...fixes, ...l], configurable: true, writable: true }); m.cits = l; m.todo = l.filter(n => !n.fixe);
  for (const n of l) FACES[n.name] = 'postboy';
}
// plus court chemin à pied, en préférant les rues (files par distance, pas de tri)
function citChemin(m, a, b) {
  const W = m.w, N = W * m.h, D = CIT.D?.length === N ? CIT.D.fill(0) : (CIT.D = new Uint16Array(N)), F = CIT.F?.length === N ? CIT.F : (CIT.F = new Int32Array(N)), q = [[], [], [], []], s = b[1] * W + b[0], o = a[1] * W + a[0], d = [1, -1, W, -W]; D[s] = 1; F[s] = -1; q[1].push(s);
  for (let c = 1, vide = 0; vide < 4; c++) { const Q = q[c & 3]; if (!Q.length) { vide++; continue; } vide = 0; for (let i = 0; i < Q.length; i++) { const u = Q[i]; if (D[u] !== c) continue; if (u === o) { const out = [o]; let k = o; while (F[k] !== -1) { k = F[k]; out.push(k); } return Int32Array.from(out); } for (let j = 0; j < 4; j++) { const v = u + d[j]; if (v < 0 || v >= N || !m.vu[v]) continue; const ch = m.rows[v / W | 0][v % W], w = c + (ch === '=' ? 1 : 3); if (!D[v] || w < D[v]) { D[v] = w; F[v] = u; q[w & 3].push(v); } } } Q.length = 0; }
  return null;
}
function citPrep(m, n) { // calcule la boucle d'un habitant, une étape à la fois
  n.ch ||= []; const i = n.ch.length, e = n.et; if (i < e.length) { const a = e[i], b = e[(i + 1) % e.length]; n.ch.push(citChemin(m, a, b) || Int32Array.of(b[1] * m.w + b[0])); if (n.ch.length < e.length) return false; }
  let t = 0; n.tl = []; n.et.forEach((s, i) => { n.tl.push(t); t += s[3] + (n.ch[i].length - 1) / n.v; }); n.tot = t; n.ok = 1; return true;
}
function citTick() {
  const c = cityOf(save?.map); if (!c || mode === 'title') return; const m = MAPS[vId(c)], l = m.cits, now = CIT.now();
  if (m.todo.length) { const t0 = performance.now(); m.todo.sort((a, b) => Math.hypot(a.dep[0] - P.x, a.dep[1] - P.y) - Math.hypot(b.dep[0] - P.x, b.dep[1] - P.y)); while (m.todo.length && performance.now() - t0 < 4) if (citPrep(m, m.todo[0])) m.todo.shift(); }
  for (const t0 = performance.now(); performance.now() - t0 < 3;) { const n = l.find(n => !n.peau) || npcs().find(n => n.fixe && n.sk && !n.peau && !n.cit); if (!n) break; n.skin = qSkin(n.sk); FACES[n.name] = n.skin; if (n.skin === n.sk || !n.sk.includes('~')) n.peau = 1; else break; }
  const dt = now - (CIT.last || now); CIT.last = now;
  for (const n of l) {
    if (n.fixe) { const d = Math.abs(P.x - n.x) + Math.abs(P.y - n.y); n.nolabel = d > 3; continue; } if (!n.ok) continue;
    if (n.tient && (now < n.tient || lock)) { n.lag += dt; n.f = 1; n.nolabel = false; continue; } if (n.tient) n.tient = 0; if (n.lag > 0) n.lag = Math.max(0, n.lag - dt * .6); if (n.lag > n.tot) n.lag = 0;
    let t = (now + n.phase - n.lag) % n.tot, i = n.tl.length - 1; while (i && n.tl[i] > t) i--; t -= n.tl[i]; const s = n.et[i];
    if (t < s[3]) { n.x = s[0]; n.y = s[1]; n.px = s[0] * 16; n.py = s[1] * 16; n.dir = s[2]; n.f = 1; n.dedans = !!s[4]; n.pas = n.dedans || (P.x === n.x && P.y === n.y); if (n.dedans) n.x = n.y = -9; }
    else { const ch = n.ch[i], q = Math.min(ch.length - 1.001, (t - s[3]) * n.v), a = Math.max(0, Math.floor(q)), f = q - a, u = ch[a], v = ch[Math.min(a + 1, ch.length - 1)], x = u % m.w, y = u / m.w | 0, X = v % m.w, Y = v / m.w | 0; n.dedans = false; n.pas = true; n.px = (x + (X - x) * f) * 16; n.py = (y + (Y - y) * f) * 16; n.x = f < .5 ? x : X; n.y = f < .5 ? y : Y; if (X !== x) n.dir = X > x ? 'right' : 'left'; else if (Y !== y) n.dir = Y > y ? 'down' : 'up'; n.f = [0, 1, 2, 1][Math.floor(q * 2) % 4]; }
    n.nolabel = n.dedans || Math.abs(P.x - n.x) + Math.abs(P.y - n.y) > 2;
  }
  // une bulle de temps en temps, chez quelqu'un qu'on voit
  if (tick % 70 === 0 && !lock) { const vus = l.filter(n => !n.dedans && n.x >= 0 && !horsVue(n) && !(n.bu?.until > Date.now())); if (vus.length) { const n = pick(vus); n.bu = { text: inDeuil() && Math.random() < .6 ? pick(CDEUIL) : pick(CBULLE[n.k]), until: Date.now() + 2800 }; } }
}
const _storyTickC = storyTick; storyTick = () => { _storyTickC(); if (save?.team?.length) citTick(); };
function citEnts(m, l) { for (const n of m.cits || []) if (n.bu && n.bu.until > Date.now() && !n.dedans && !horsVue(n)) l.push({ y: 9e5, fn: T => { const fs = Math.max(8, Math.round(T / 48) * 8); drawBubble(n.bu, Math.round((n.px ?? n.x * 16) * Z - cam.x) + T / 2, Math.round((n.py ?? n.y * 16) * Z - cam.y) - T * .75, fs); } }); }
// cliquer quelqu'un qui marche : la personne s'arrête et attend qu'on arrive
addEventListener('pointerdown', e => {
  if (e.target !== cv || !cityOf(save?.map) || msg || lock || curMenu || mode !== 'world') return; const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) * cv.width / r.width + cam.x) / Z, y = ((e.clientY - r.top) * cv.height / r.height + cam.y) / Z;
  const n = map().cits.find(n => !n.dedans && !n.fixe && Math.abs(x - (n.px + 8)) < 10 && y > n.py - 18 && y < n.py + 17); if (n) { n.tient = CIT.now() + 7; n.px = n.x * 16; n.py = n.y * 16; n.pas = false; if (P.x === n.x && P.y === n.y) n.pas = true; }
}, true);
async function citTalk(n) {
  n.tient = CIT.now() + 2; const b = save.best || 0, v = vs(), k = n.name; n.dir = OPP[P.dir]; const extra = inDeuil() ? CREP.deuil : save.story?.ending ? CREP.fin : v.g?.o && Math.random() < .3 ? CREP.guilde : Object.values(v.m).filter(x => x === 2).length > 2 && Math.random() < .3 ? CREP.aide : b >= 30 ? CREP.haut : b >= 10 ? CREP.moyen : null;
  if (k === 'Forain Ludo') { await say(`${k} : ${n.dit}`); return BUILD_ACT.v_jeu(); }
  await say(`${k} : ${n.parle && extra ? (extra === CREP.deuil ? cDeuil() : pick(extra)) : inDeuil() && !n.parle ? cDeuil() : n.dit}`); n.parle = !n.parle;
}
