// Échos d'Aubrume : les habitants des villes. Chacun a un nom, une tenue, un métier, une journée.
// Leur journée se calcule à partir de l'heure du serveur : tous les joueurs voient la même personne au même endroit,
// sans qu'un seul message passe par le réseau.

// Nom | tenue | vie | ce que cette personne dit
// vies : p promeneur, a acheteur, e enfant, g garde, c causeur (petits groupes), m marchand, o ouvrier, v ancien, d dresseur
const GENS = {
  valombre: `Cordonnier Alphonse|monk~1|o|Des semelles de Tour, je les reconnais. Usées devant, jamais derrière.
Blanchisseuse Perrine|florist~2|a|Je lave le linge de la moitié de la ville. Je sais tout. Je ne dirai rien.
Allumeur Côme|postboy~1|g|Cent vingt lanternes, deux allumettes. Le secret, c'est d'aller vite.
Garde Hortense|knight~1|g|Circule. Enfin, si tu veux. C'est une ville, pas un cachot.
Garde Barnabas|knight~4|g|Interdit de courir autour de la fontaine. Je le dis, personne n'écoute.
Petite Lison|childactor~1|e|T'es pas d'ici ! Moi si ! Au revoir !
Petit Oscar|childactor~5|e|Je suis un Pipeau. Les Pipeaux ne parlent pas. Oups.
Petite Salomé|childactor~8|e|J'ai touché la fontaine trois fois. C'est pour la chance.
Petit Balthazar|childactor~10|e|Ma mère dit de ne pas parler aux grimpeurs. Tu grimpes ?
Petite Jeanne|childactor~6|e|Regarde, je cours plus vite que mon ombre.
Grand-père Firmin|monk~8|v|Je m'assois ici depuis la mort de Louise. Elle aimait les pigeons. Moi, pas du tout.
Mamie Augustine|heroine_black~5|v|J'ai vu cette ville sans lanternes. On se cognait beaucoup.
Vieux Théophile|fisher~7|v|Dans mon temps, la Tour avait trente étages. Je dis ça, je dis rien.
Tante Zélie|heroine_brown~5|v|Assieds-toi. Non, pas là, c'est la place de personne.
Ancien Ulysse|magician~8|v|Aldric et moi, on jouait aux dames ici. Il me laissait gagner. Mal.
Boucher Godefroy|miner~1|a|Je vais chercher du pain. Ne le dis pas au boulanger, on est fâchés.
Couturière Ernestine|heroine~1|a|Ta manche est décousue. Ça me démange de ne rien dire.
Notaire Aristide|magician~9|a|Les gens qui montent font leur testament. Les gens qui redescendent le déchirent. Je vis des deux.
Modiste Capucine|heroine_red~5|a|Un chapeau, ça change la façon d'entrer dans une pièce.
Épicier Fulbert|miner~6|a|Vingt-deux sortes de sel. Personne ne m'a jamais demandé pourquoi.
Servante Agathe|florist~8|a|Trois courses, deux mains, une tête. Devine ce que j'ai oublié.
Cuisinier Pacôme|monk~9|a|La soupe de ce soir est ratée. Viens quand même.
Amoureux Rémi|rogue~1|p|J'attends quelqu'un. Depuis midi. Elle a dit « vers midi ».
Amoureuse Solène|heroine_red~8|p|J'ai rendez-vous à la fontaine. Je fais le tour une dernière fois et j'y vais.
Poète Anatole|magician~10|p|« La brume est une phrase qui... » Non. « La brume... » Non plus.
Promeneuse Iris-Anne|heroine_brown~8|p|Je marche. Le médecin a dit de marcher. Il n'a pas dit quand m'arrêter.
Flâneur Désiré|adventurer~2|p|Je n'ai rien à faire aujourd'hui. Demain non plus. C'est un métier.
Danseuse Olympe|heroine~5|p|Un, deux, trois. Un, deux, trois. Pardon, je répète.
Photographe Léandre|rogue~6|p|Ne bouge pas. Ah, tu as bougé. Tout le monde bouge, dans cette ville.
Étudiante Blanche|heroine_black~8|p|J'apprends les types par cœur. L'ombre craint le vent. Ou l'inverse. Zut.
Infirmière Clarisse|florist~9|p|Ma pause dure neuf minutes. J'en ai passé quatre à te répondre.
Voyageur Siméon|adventurer_yellow~3|p|Je cherche la sortie depuis hier. Finalement, c'est joli.
Grimpeur Tancrède|adventurer_red~1|d|Étage dix-neuf. J'ai fait demi-tour. Pas par peur. Un peu par peur.
Grimpeuse Ysaline|heroine_brown~7|d|On ne gagne pas contre la Tour. On négocie.
Dresseur Ambroisin|adventurer_green~3|d|Mon Musaraille a mangé ma carte. On se débrouille à l'odeur.
Dresseuse Mélusine|heroine~7|d|Je n'utilise pas d'attaque avant d'avoir regardé l'autre dans les yeux.
Recrue Gontran|knight~7|d|Demain, je monte. Je dis ça tous les jours. Demain, je monte.
Charpentier Eudes|miner~7|o|La guilde sort de terre. Doucement. Comme les navets.
Maçonne Gisèle|heroine_red~7|o|Une pierre droite, c'est une pierre qui a bien dormi.
Peintre Lubin|postboy~5|o|Jaune moutarde ou rouge brique ? Ils veulent les deux. Les deux !
Ramoneur Colas|rogue~7|o|Vue d'en haut, la ville a l'air de fumer la pipe.
Balayeur Honoré|monk~10|o|Je balaie la place, le vent la resalit. On est collègues.
Jardinière Violette|florist~10|o|Les roses, il faut leur parler. Pas trop. Elles prennent confiance.
Livreur Firmin-Jean|postboy~8|o|Colis pour la rue de la Guilde. Il n'y a pas encore de rue. Il y a un trou.
Commère Huguette|heroine_brown~9|c|Il paraît que la nièce du notaire a vu une lumière au cinquantième.
Commère Paulette|heroine_black~9|c|Une lumière ? Au cinquantième ? Mais il n'y a personne, au cinquantième.
Joueur Marceau|fisher~2|c|J'avais trois as. Il avait trois as. Le jeu a quatre as.
Joueur Lucien-Paul|adventurer~5|c|C'est une coïncidence. Distribue.
Philosophe Maxime|monk~11|c|Si la Tour n'a pas de sommet, est-ce qu'on monte, ou est-ce qu'on s'éloigne ?
Sceptique Roland|knight~9|c|On transpire, surtout.
Mère Antoinette|florist~11|c|Mon fils ne m'écrit plus. Il dit que les étages n'ont pas de boîte aux lettres.
Voisine Célestine|heroine_red~9|c|Le mien non plus. On se lit nos vieilles lettres, le dimanche.
Marchande Pélagie|heroine~8|m|Goûte. Allez. Une baie. Deux baies. Bon, tu payes les trois.
Apothicaire Nestor|magician~11|m|Secoue avant d'ouvrir. Surtout pas après.
Lanternier Evrard|miner~8|m|Une lanterne, ça n'enferme pas un Écho. Ça lui donne une adresse.
Brocanteur Philibert|rogue~8|m|Tout a déjà servi. Moi aussi.
Fleuriste Amandine|florist~4|m|Les blanches pour les absents. Les jaunes pour les autres.
Ferrailleur Gustave|miner~9|m|De la pierre de lune, du vrai bois de brume. Le faux, c'est l'étal d'à côté.
Colporteuse Rosemonde|heroine_black~10|p|J'ai fait les cinq villes à pied. La plus belle ? Celle où on arrive.
Vieil ami Baudouin|fisher~8|v|Tu as ses yeux. Aldric. On s'est serré la main ici, sous cette lanterne. Il avait les mains gelées, il riait.`,
  ondee: `Docker Ronan|miner~1|o|Une caisse, c'est vingt pas. Mille caisses, c'est une vie.
Docker Ewen|miner~4|o|Le pire, c'est les caisses vides. On se méfie pas.
Ramendeuse Soizic|heroine_brown~1|v|Un filet, c'est des trous bien rangés.
Vieille Marguerite|heroine_black~3|v|Il pleuvait déjà le jour de mon mariage. Et le lendemain. Et hier.
Vieux Fanch|fisher~2|v|Je parle aux vagues. Elles me coupent la parole.
Pêcheur Yvon|fisher~5|a|Rien ce matin. Rien hier. Demain, c'est sûr.
Pêcheuse Nolwenn|heroine_red~2|a|Le poisson, il faut le respecter. Puis le manger.
Marin Loïc|adventurer~1|p|J'ai le mal de terre. Ça tangue pas assez.
Marin Gaël|postboy~2|p|Trois mois en mer, deux jours ici. J'ai déjà perdu mon parapluie.
Capitaine Morgane|heroine~4|p|Mon bateau part demain. Il part demain depuis avril.
Veuve Katell|florist~3|p|Je regarde le phare. Il a promis de rentrer du bon côté.
Cireur Paol|rogue~3|o|Cirer des bottes sous la pluie, il faut aimer recommencer.
Garde-côte Budoc|knight~2|g|J'ai sauvé onze personnes et un piano.
Garde-côte Enora|knight~5|g|Recule du bord. La mer ne rend pas les chaussures.
Petit Elouan|childactor~2|e|Je saute dans toutes les flaques. Il m'en reste quarante.
Petite Maïwenn|childactor~7|e|Mon ciré est jaune. Comme ça maman me retrouve.
Petit Titouan|childactor~3|e|On fait la course jusqu'au phare ? J'ai déjà gagné.
Naturaliste Hervé|magician~1|p|Les Flaquettes d'ici ont un accent. Écoute bien.
Poissonnière Yuna|florist~1|m|Il est frais. Il est tellement frais qu'il te juge.
Apothicaire Tudi|monk~2|m|Contre le rhume, j'ai tout. Contre la pluie, rien.
Chineuse Gaïd|heroine_brown~6|m|Ça vient d'une épave. Laquelle ? La mienne.
Grimpeur Alan|adventurer_red~4|d|Je viens me reposer de la Tour. Le bruit de l'eau, ça efface les étages.
Grimpeuse Rozenn-Lou|heroine_red~6|d|Le onzième m'a mouillée plus que ce port. C'est dire.
Commis Jakez|postboy~5|c|Le patron dit que la marée commande. Moi je croyais que c'était lui.
Commise Aziliz|heroine~6|c|La marée, elle, au moins, elle prévient.
Peintre Perig|rogue~5|c|Je ne peins que le gris. J'en ai déjà trouvé soixante.
Sardinière Bleuenn|florist~7|c|Soixante gris ! Moi j'en vois deux : mouillé et très mouillé.
Vieil ami Goulven|fisher~9|v|L'écharpe rouge ? Il l'a essorée ici, sur ce banc. On a ri comme des gosses.`,
  sylve: `Cueilleur Églantin|rogue~1|o|On prend deux champignons, on en laisse trois. C'est la règle du trois.
Tisseuse Ancolie|heroine_red~3|a|La mousse, ça se tricote humide.
Éclaireur Frêne|adventurer_green~2|g|Je garde la forêt. Surtout la nuit. Surtout des gens.
Éclaireuse Ronce|heroine_brown~3|g|Reste sur les planches. L'eau est plus profonde qu'elle n'en a l'air.
Petite Myrtille|childactor~3|e|J'ai une luciole dans ma poche. Elle dort.
Petit Gland|childactor~9|e|Je suis caché. Tu me vois pas.
Petite Campanule|childactor~5|e|Les champignons, ils écoutent tout. Chut.
Ancien Chêne|monk~4|v|J'ai planté cet arbre. Maintenant il me fait de l'ombre. On est quittes.
Ancienne Bruyère|heroine_black~7|v|Je compte les lucioles. Aldric m'a appris. On n'arrive jamais au bout, c'est le but.
Vieux Houx|fisher~6|v|J'ai mis trente ans à apprendre le silence. Voilà, tu l'as cassé.
Musicienne Clématite|magician~3|p|Le vent joue faux aujourd'hui. Je l'accompagne.
Promeneur Tilleul|adventurer~4|p|Je me perds exprès. On fait de belles rencontres.
Promeneuse Mélisse|florist~5|p|Chaque clairière a une odeur. Celle-ci, c'est le dimanche.
Herboriste Genêt|monk~5|p|Ça soigne tout, sauf la curiosité.
Dresseur Aulne|adventurer_yellow~2|d|Mes Échos dorment dehors. Moi aussi, du coup.
Dresseuse Pervenche|heroine~6|d|J'ai capturé un Brumelin au troisième essai. Il m'avait capturée au premier.
Porteur Charme|miner~3|o|Je porte l'eau des clairières hautes. Elle est plus légère le matin.
Sculptrice Aubier|heroine_brown~4|o|Je ne coupe que le bois tombé. Il a déjà fini sa phrase.
Marchande Airelle|florist~6|m|Les rouges sont sucrées. Les bleues sont honnêtes.
Fleuriste Jacinthe|heroine_red~4|m|Celles-là s'ouvrent quand on chuchote.
Souffleur Lierre|rogue~6|m|Un bocal, une lueur. On ouvre le couvercle avant l'aube, toujours.
Causeuse Sauge|heroine_black~1|c|Il paraît que la Tour a des racines. Elles passent sous le lac.
Causeur Bouleau|postboy~7|c|Des racines ? Alors elle pousse encore.
Rêveur Saule|magician~6|c|J'ai rêvé que la brume nous demandait pardon.
Rêveuse Linaire|florist~9|c|Et tu lui as répondu quoi ?`,
  azur: `Mineur Halvard|miner~2|o|La montagne donne un cristal et garde un gant. C'est honnête.
Mineuse Sigrid|heroine_red~1|o|On creuse vers le haut, ici. Va comprendre.
Guide Aslak|adventurer_green~4|g|Encordé, on est deux fois plus courageux.
Guide Maren|heroine_brown~2|g|La neige fraîche, ça se lit. Là, quelqu'un a hésité.
Petit Nils|childactor~4|e|J'ai fait un bonhomme. Il a fondu. J'en ai fait un autre. Il s'appelle pareil.
Petite Astrid|childactor~8|e|Goûte la neige ! Pas celle-là.
Petit Joar|childactor~1|e|Je glisse mieux que toi. C'est mes chaussures. Elles sont trouées.
Vieux Sven|monk~3|v|Deux cents marches. Je les monte chaque matin pour prouver que je peux. À qui ? Je ne sais plus.
Vieille Greta|heroine_black~6|v|Le froid conserve. Regarde-moi.
Ancien Olaf|fisher~4|v|Le lac chante quand il va craquer. Là, il fredonne.
Patineuse Freya|heroine~2|p|Le secret, c'est de tomber avec élégance.
Patineur Emil|rogue~4|p|Je ne sais pas m'arrêter. Pousse-toi. Pousse-toi !
Astronome Ingrid|magician~4|p|Les étoiles ne bougent pas. C'est nous qui avons le vertige.
Voyageuse Runa|heroine_brown~5|p|Je suis montée pour la vue. Il y avait du brouillard. Je reste jusqu'à ce qu'il s'en aille.
Porteur Knut|postboy~4|o|Le courrier monte, les rhumes descendent.
Tailleur Bjorn|miner~5|a|Le bleu, c'est de la glace qui a réfléchi.
Cuisinière Helga|florist~4|a|Soupe, soupe, et le dimanche, soupe.
Trappeuse Liv|heroine_red~9|a|Je suis les traces. Je n'attrape rien. J'aime bien savoir où ils vont.
Dresseur Torvald|adventurer_red~5|d|Mon Caillouche aime la neige. Il coule dedans avec joie.
Dresseuse Elke|heroine_black~2|d|Au vingtième, il fait plus froid qu'ici. Et personne ne te tend de soupe.
Marchand Ulf|miner~7|m|Cristal, pierre, bois. Le reste, c'est de la décoration.
Apothicaire Signe|magician~5|m|Une fiole par poche. Les gourdes gèlent.
Lanternière Tove|florist~8|m|Ces lanternes brûlent bleu. C'est l'altitude. Ou le prix.
Cordée Anders|adventurer~6|c|Si je tombe, tu me tiens ?
Cordée Birgit|heroine~9|c|Si tu tombes, je ris. Ensuite je te tiens.
Vieil ami Matthis|monk~7|v|Aldric a gravé ses initiales sur la quatrième terrasse. Et les tiennes, juste à côté. Tu n'étais pas né.`,
  feste: `Clown Tartine|adventurer_yellow~1|o|Je suis triste. C'est une blague. Ou pas. C'est ça, le métier.
Échassier Gaston|adventurer~7|o|D'ici je vois la fin de la fête. Il n'y en a pas.
Cracheuse Flambelle|heroine_red~5|o|Recule d'un pas. Encore un. Voilà, tu gardes tes sourcils.
Petite Pompon|childactor~2|e|J'ai mangé trois barbes à papa. Je vois des couleurs.
Petit Grelot|childactor~6|e|Encore un tour ! Encore un tour ! Encore un tour !
Petite Paillette|childactor~10|e|J'ai un masque, donc je suis une princesse. C'est logique.
Petit Ballon|childactor~4|e|Il s'est envolé. Il va voir la Tour.
Danseuse Arabesque|heroine~7|p|La musique s'arrête parfois. Moi, non.
Masqué Arlequin|magician~2|p|Devine qui je suis. Non. Non plus. Moi-même j'hésite.
Masquée Colombine|heroine_brown~8|p|Ici, personne ne demande ton nom. C'est reposant.
Rêveuse Séraphine|heroine_black~4|p|Je viens chaque soir. Chez moi, c'est trop silencieux.
Fêtard Gontrand|rogue~2|p|Il est quelle heure ? Non, ne me dis pas.
Fêtarde Ninon-Lou|heroine_red~8|p|On danse ? On danse. Je danse.
Garde Confettine|knight~3|g|Aucun vol ce soir. Juste un chapeau. Le mien.
Garde Serpentin|knight~8|g|Je surveille la fête. Quelqu'un doit rester sérieux. Pouet.
Vieux Pierrot|monk~6|v|J'ai planté le premier chapiteau. On disait : une nuit, pour leur faire oublier la brume.
Vieille Gigolette|heroine_black~10|v|Mon cavalier est monté en cinquante-deux. Je garde sa danse.
Gourmand Baba|miner~6|a|Un de chaque. Non, deux.
Gourmande Praline|florist~2|a|Je goûte pour une amie. Elle est difficile, il faut tout essayer.
Collectionneur Édouard|magician~7|a|Trois cents lampions. Ma femme dit que c'est elle ou eux. Ils éclairent mieux.
Foraine Nacre|heroine_brown~4|m|Pêche, pêche ! Tout le monde gagne, surtout moi !
Forain Ludo|rogue~8|m|Trois gobelets, une luciole. Suis-la des yeux. Pas ceux-là.
Confiseur Nougat|monk~2|m|C'est cent pour cent sucre. Le reste, c'est de l'amour. Et du sucre.
Marchand Lampion|miner~9|m|Accroche-le à ta fenêtre. Quelqu'un finira par le voir.
Fleuriste Dahlia|florist~10|m|En papier. Elles ne fanent pas, elles déteignent.
Souvenir Marcel|postboy~6|m|Un souvenir d'ici ? Tu l'auras oublié demain, c'est pour ça que j'en vends deux.
Couple Léonie|heroine~3|c|On s'est rencontrés dans la file de la grande roue.
Couple Augustin|adventurer_green~6|c|On y est encore.
Critique Archibald|magician~9|c|Le troisième numéro manquait de sincérité.
Dresseur Esteban|adventurer_red~6|c|Le troisième numéro, c'était un chien perdu.`,
};
const CBULLE = {
  p: ['Quelle belle soirée.', 'Pardon, pardon.', 'Il a encore plu ?', 'Hmm.', 'La la la...', 'Où j\'ai mis mes clés ?', 'Ça sent bon.'], a: ['Trop cher.', 'J\'en prends deux.', 'La liste, la liste...', 'Encore des navets.', 'Merci bien !'],
  e: ['Attrape-moi !', 'C\'est toi le loup !', 'Même pas mal !', 'On recommence !', 'Hihi !', 'Attends-moi !'], g: ['Rien à signaler.', 'Circulez.', 'Bonsoir.', 'Mes pieds...'], c: ['Non ?', 'Si !', 'Je te jure.', 'Et alors ?', 'Ha ha !', 'Tu exagères.'],
  m: ['Approchez !', 'Deux pour un !', 'Frais du jour !', 'On touche avec les yeux !', 'Dernières pièces !'], o: ['Un, deux, hop.', 'Attention derrière !', 'Presque fini.', 'Passe-moi ça.', 'Pause ?'], v: ['Ah, ces jeunes.', 'Mon dos...', 'Il fait doux.', 'Zzz.'], d: ['On remonte demain.', 'Bon travail, toi.', 'Encore un étage.', 'Repos, l\'équipe.'],
};
const CDEUIL = ['Le cinquantième...', 'Pauvre gosse.', 'On baisse la musique.', 'Je n\'arrive pas à y croire.', 'Allume une lanterne.', 'Aldric, quand même...', 'Chut, le voilà.'];
const CREP = { // ce que disent les gens selon ce que tu as vécu
  deuil: ["On a entendu. Pour ton père. Je ne sais pas quoi dire, alors je dis bonjour.", "La ville a laissé ses lanternes allumées toute la nuit. C'était pour toi.", "Tu n'as pas à sourire ici.", "Au cinquantième, il n'y avait rien ? Moi j'ai du mal à croire aux choses qui finissent pile."],
  fin: ["C'est toi. C'est vraiment toi. Merci. Voilà, je voulais le dire une fois.", "La brume est partie ce matin. J'ai vu ma propre rue jusqu'au bout."],
  haut: ["On parle de toi au marché. En bien, surtout.", "Tu as le pas des gens qui ont vu beaucoup d'escaliers."], moyen: ["Tu montes souvent ? Ça se voit aux épaules.", "Fais attention là-haut. Et mange."],
  guilde: ["Une guilde, enfin. Le quartier était mort depuis le chantier.", "J'ai entendu le marteau s'arrêter. Puis des rires. Bon signe."], aide: ["Tu rends service, on me l'a dit. Ici, ça se sait en dix minutes."],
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
  await say(`${k} : ${n.parle && extra ? pick(extra) : inDeuil() && !n.parle ? pick(CREP.deuil) : n.dit}`); n.parle = !n.parle;
}
