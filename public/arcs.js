// Échos d'Aubrume : les histoires des gens de la tour. Uniquement du texte et des réglages, le moteur est dans quetes.js.
//
// Un arc = des étapes (fl : étage, to : dernier étage où l'étape peut encore arriver, map : village ou Nocturne au lieu d'un étage).
// Écriture d'une étape, ligne par ligne :
//   Nom : texte          réplique            texte seul          narration
//   ? Titre              puis « = cle | Bouton | détail | prix »  ouvre un choix (prix : p150 = 150 pièces, i:potion = un objet)
//   [cle] ... []         lignes lues seulement si ce choix a été fait. [arc:cle] regarde un autre arc, [!cle] l'inverse, & pour combiner
//   !commande            mise en scène et récompenses (voir QCMD dans quetes.js)
// ap : ce que dit la personne si on repasse la voir. ind : indice du carnet en attendant l'étape suivante. sent : ce qu'on perçoit en arrivant.

const ARCS = [
  // ---------- les gens
  { id: 'gaspard', nom: 'Gaspard, zéro victoire', tons: ['drôle', 'attachement'], who: 'Gaspard', skin: 'postboy~3', role: 'dresseur malchanceux', etapes: [
    { fl: 1, sent: "Quelqu'un s'entraîne à crier « victoire » derrière les arbres.", t: `
      Gaspard : Halte ! Tu as devant toi Gaspard, dresseur invaincu !
      Son Écho lui tire la manche et lui souffle quelque chose à l'oreille.
      Gaspard : ...Invainqueur, pardon. J'ai fait quarante-deux combats et je les ai tous perdus. Les Échos sauvages ne me laissent même pas finir ma phrase. Toi, tu as l'air poli. Tu veux bien te battre contre moi ?
      !duel 1 -2
      [gagne]
      Gaspard : Bon, ça fait quarante-trois. Mais tu as vu ? Cette fois, j'ai presque réussi à attaquer.
      [perdu]
      Gaspard : Attends, j'ai gagné ? ...Ah non, ton Écho s'est juste assis. Je ne la compte pas, celle-là. Je suis honnête, moi.
      []
      ? Que dire à Gaspard ?
      = rire | Rire avec lui | Il rit déjà
      = conseil | Lui donner un conseil | « Regarde ton Écho, pas ton adversaire »
      [rire]
      !coeur
      Vous riez tous les deux. Son Écho rit aussi, un peu trop fort, et Gaspard le regarde d'un air vexé.
      [conseil]
      Gaspard : Regarder mon Écho... D'accord. Tu as un crayon ? Non ? Alors je vais le répéter jusqu'à ce soir. Regarder mon Écho. Regarder mon Écho.
      []
      Gaspard : Tiens, prends deux Potions. J'en achète pour dix combats, et mes combats ne durent jamais assez longtemps pour les boire.
      !don potion 2`,
      ap: `Gaspard : Quarante-trois défaites. Tu sais combien de gens abandonnent à la première ? Presque tous. Je suis devant presque tout le monde.` },
    { fl: 18, ind: "Gaspard monte aussi. Il va lentement, parce qu'il s'excuse auprès de chaque Écho qu'il croise.", sent: "Un « presque ! » résonne dans le marais.", t: `
      Gaspard est assis dans la boue jusqu'à la taille. Il te fait signe comme si tout allait bien.
      Gaspard : Cinquante-huit défaites. La dernière, c'était contre une grenouille. Pas un Écho, hein. Une vraie grenouille.
      [rire]
      Gaspard : Tu te souviens, on avait bien ri, en bas ? J'y repense quand je suis coincé dans la boue. Ça fait souvent.
      [conseil]
      Gaspard : J'ai fait comme tu as dit, j'ai regardé mon Écho. Eh bien, il a peur du noir ! Trois ans qu'on voyage ensemble et je ne le savais pas. Maintenant on dort avec la lampe.
      []
      !duel 2 -1
      [gagne]
      Gaspard : Ça fait cinquante-neuf. Mais tu as vu, il a tenu trois tours ! D'habitude, c'est un.
      []
      !part
      Il repart en pataugeant. Son Écho lui tient la lanterne.` },
    { fl: 37, ind: "La dernière fois, il marchait vers les hauteurs en tenant sa lampe allumée.", t: `
      Gaspard : Ah, c'est toi. Moi, j'arrête. Je redescends.
      Il a son sac sur le dos et il regarde ses chaussures. Son Écho marche loin derrière lui.
      Gaspard : J'en suis à soixante-dix-neuf défaites. Hier, un grimpeur m'a dit que mon Écho méritait mieux que moi. J'y pense depuis trois étages, et je crois qu'il a raison.
      ? Gaspard veut abandonner
      = reste | « Demande-le-lui, à ton Écho » | Pas à un inconnu
      = descend | « Rentre te reposer » | On peut s'arrêter sans avoir perdu
      [reste]
      Son Écho lui prend la lanterne, la lui remet dans la main, et montre l'escalier du haut avec sa patte.
      !coeur
      Gaspard : ...D'accord. D'accord ! Mais si on perd, c'est toi qui racontes.
      [descend]
      Gaspard : Merci de ne pas me gronder. Je vais m'asseoir un peu. Après, on verra de quel côté je me relève.
      []
      !part` },
    { fl: 48, ind: "Gaspard hésite encore entre l'escalier du haut et celui du bas.", sent: "Des enfants pleurent quelque part. Puis une voix tremblante : « Derrière moi ! »", t: `
      !ech * 2 0
      Trois petits grimpeurs sont collés contre un mur. Entre eux et un Écho énorme, il y a Gaspard, les bras écartés.
      Gaspard : Je te préviens ! J'ai perdu quatre-vingt-sept fois ! Je sais TRÈS bien perdre ! Je peux tenir toute la journée !
      !son Growl1.wav
      L'Écho charge et Gaspard tombe. Il se relève, il retombe, il se relève encore. Au bout de la sixième fois, l'Écho le regarde sans comprendre et s'en va.
      !ech off
      !coeur
      Gaspard : Ça fait quatre-vingt-huit... Attends, non. C'est lui qui est parti. Alors ça compte comme quoi, ça ?
      ? Ça compte comme quoi ?
      = victoire | « Une victoire » | Il n'a pas l'air d'y croire
      = mieux | « Mieux qu'une victoire » | Les enfants sont du même avis
      Les enfants lui sautent au cou. Il tombe une septième fois.
      !don super 2` },
    { fl: 66, ind: "Les enfants que Gaspard a défendus racontent l'histoire à tout le monde. Dans leur version, il tombe douze fois et il a une cape.", sent: "Les épaves grincent, et quelqu'un chante faux par-dessus le bruit.", t: `
      Gaspard : Toi ! Tu tombes bien. Mon quatre-vingt-dixième combat, je le veux contre toi. Ne me laisse pas gagner, je le verrais.
      !duel 3 1
      [gagne]
      Son Écho est couché sur le dos, l'air ravi. Gaspard le regarde, et il se met à rire.
      Gaspard : Quatre-vingt-dix. Tu sais quoi ? Je n'ai même plus mal. Je vais ouvrir une école, pour apprendre aux gens à tomber.
      [perdu]
      Gaspard et son Écho se regardent, la bouche ouverte, sans bouger.
      Gaspard : On a... On a gagné. Petit, on a GAGNÉ ! Il faut que je m'assoie. Non, que je coure. Non, que je m'assoie.
      []
      !piece ruban
      Il détache le ruban de sa veste, celui qu'il gardait pour sa première victoire, et te le donne.
      Gaspard : Garde-le. Je voulais l'encadrer, mais je n'ai pas de mur.` },
  ], fin: "Gaspard tient une école à Nocturne. Le premier cours, c'est comment tomber sans se casser les dents." },

  { id: 'basile', nom: "Basile, l'ami qui rit", tons: ['ami du père', 'triste', 'drôle'], who: 'Basile', skin: 'miner~2', role: "vieil ami d'Aldric", etapes: [
    { fl: 2, sent: "Un gros rire secoue les feuilles.", t: `
      Basile : HA ! Non mais regarde-moi ça ! Un mioche avec une lanterne plus vieille que lui ! Tu l'as volée à un musée ?
      Il rit tellement qu'il doit se tenir à un arbre. Puis il se penche pour mieux voir ta lanterne, l'anse tordue, la rayure sur le verre.
      !point
      Basile : C'est la lanterne d'Aldric, ça. ...Alors tu es son petit. Moi, c'est Basile. Ton père et moi, on grimpait ensemble.
      Basile : La rayure, c'est moi. J'ai fait tomber cette lanterne dans un escalier le jour de ses vingt ans. Il m'a fait la tête pendant une heure.
      Il essaie de rire encore une fois, mais ça ne vient pas. Alors il s'assied par terre et il pleure en reniflant, sans se cacher.
      ? Basile connaissait ton père
      = assis | S'asseoir à côté de lui | Sans rien dire
      = tendre | Lui tendre la lanterne | Il n'ose pas la prendre
      [assis]
      Vous regardez les arbres un bon moment. Il sent le tabac, et il te prête son mouchoir, qui est déjà trempé.
      [tendre]
      Il la prend à deux mains, souffle sur le verre, l'essuie avec sa manche et te la rend plus propre.
      []
      Basile : Le troisième de la bande, c'était Séraphin. Un soir, je me suis cassé le poignet et j'ai fait une blague dessus. Ils ont tellement ri qu'ils n'ont pas compris que c'était cassé. J'ai porté la marmite jusqu'au camp.
      !verite trois
      Basile : Prends ces deux Potions, tu vas plus haut que moi. Je vais juste au marais, au quatorzième. On a enterré un truc là-bas, tous les trois, et je voudrais le retrouver.
      !don potion 2`,
      ap: `
      Basile : Tu ris comme ton père, tu sais ? La bouche fermée, par le nez. Ça m'énervait.` },
    { fl: 14, ind: "Basile connaît les marais. Il y cherche quelque chose qu'ils avaient caché à trois.", t: `
      Basile : Chut, plus un bruit ! ...Non, rien, je voulais voir si tu m'obéirais. HA !
      Il creuse au pied d'une souche avec une cuillère à soupe. Vu la taille du trou, il est là depuis ce matin.
      Basile : Avec ton père et Séraphin, on avait enterré une bouteille ici, pour le jour où on serait vieux et célèbres. Je suis vieux, c'est déjà la moitié.
      !prop purple-potion
      Sa cuillère tape sur du verre. C'est la bouteille, avec un papier attaché autour du goulot. Chacun des trois y avait écrit son vœu.
      Il y a écrit, l'un sous l'autre : « Séraphin : être sage. Basile : être riche. Aldric : être rentré à l'heure pour le dîner. »
      Basile : ...L'imbécile. Il n'a jamais été foutu de rentrer à l'heure.
      ? La bouteille des trois amis
      = boire | La boire à sa santé | Une gorgée chacun, une par terre
      = garder | La garder pour son retour | Basile te regarde longtemps
      [boire]
      C'est infect. Vous toussez tous les deux. Il verse la dernière gorgée dans la mousse. « À l'heure, pour une fois. »
      [garder]
      Basile : On la garde pour son retour, hein ? D'accord. Tu es aussi têtu que lui.
      Il te la confie, bien enveloppée.
      !piece bouteille
      []
      !pieces 60` },
    { fl: 29, ind: "Il parlait d'une salle gardée, juste avant le Colosse. Il n'y est jamais allé seul.", t: `
      Basile est devant une porte de pierre. Il fait tourner une petite clé entre ses doigts et il ne t'entend pas arriver.
      Basile : C'est ici que je me suis arrêté, il y a dix ans. Aldric m'a demandé si on continuait, et j'ai répondu : « Vas-y, je garde la porte, des fois qu'on nous la vole. » Il a ri, et il a continué sans moi.
      Basile : Il avait déjà sa jambe gauche qui traînait. Ça faisait un pas, et puis un frottement. Je les ai comptés jusqu'à ce que je n'entende plus rien. Cent quarante.
      ? Basile n'est jamais monté plus haut
      = pardon | « Il ne t'en voulait pas » | Tu en es presque sûr
      = question | « Pourquoi tu ne l'as pas suivi ? » | Il le mérite peut-être
      [pardon]
      Basile : Tu n'en sais rien. ...Merci quand même.
      [question]
      Basile : Je lui ai dit que j'avais un caillou dans ma botte. Je l'ai enlevée, je l'ai secouée, et il n'y avait pas de caillou. Il a bien vu. Il m'a laissé la moitié de son pain.
      []
      Il te met la clé dans la main et referme tes doigts dessus.
      Basile : C'est la clé de son atelier, là-haut. « Au-dessus de l'Observatoire, là où rien ne pousse », il disait. Moi, je n'irai jamais. Va voir pour moi.
      !piece cle_atelier
      !ouvre atelier
      Basile : Moi je redescends. Je vais ouvrir une petite salle à Nocturne, avec une scène et de mauvaises blagues. Passe me voir, je te garde un tabouret.` },
    { map: 'nuit', x: 11, y: 14, from: 58, attend: c => c.atelier?.length, ind: "Il voulait ouvrir une salle à Nocturne. Il voudra savoir ce qu'il y a dans l'atelier.", t: `
      Basile : Alors ? Tu es monté ? Tu l'as vu, son atelier ?
      [atelier:lettre]
      Tu lui donnes la lettre de l'établi. Il la lit debout, au milieu de la rue. Il la lit deux fois.
      Basile : « À Basile : ta blague était bonne. J'ai ri jusqu'au trente-cinq. » ...
      Il rit et il pleure en même temps, et il se mouche dans la nappe d'à côté.
      [atelier:posee]
      Tu lui racontes l'établi, les jouets, et la lettre avec son nom dessus. Tu l'as laissée là-haut.
      Basile : ...C'est à moi d'y aller, c'est ça ? Presque soixante étages, à mon âge ! HA ! L'imbécile, il m'a eu. Où est-ce que j'ai mis mes bottes ?
      []
      [garder]
      Basile : Et la bouteille ? Tu l'as toujours ? Garde-la. Je veux être là quand on l'ouvrira.
      []
      !don mega 1
      !verite blague` },
  ], fin: "Basile a ouvert sa salle à Nocturne. Le soir, il raconte la fois où Aldric est tombé dans la fontaine, et chaque soir la fontaine est plus profonde." },

  { id: 'milo', nom: 'Milo veut être grand', tons: ['mignon', 'attachement'], who: 'Milo', skin: 'childactor~0', role: 'neuf ans et demi', etapes: [
    { fl: 3, sent: "Une toute petite lanterne s'agite entre les troncs.", t: `
      Un garçon parle tout doucement à une souche d'arbre. Il lui tend une lanterne ouverte pour qu'elle entre dedans.
      Milo : Chut, je suis en train de la capturer. Elle bouge pas, mais je crois qu'elle m'aime bien. Moi c'est Milo, j'ai neuf ans et DEMI.
      Milo : Mon papa est mineur au vingt et unième étage. Il rentre que le dimanche, et dimanche il s'est endormi dans sa soupe pendant que je lui parlais. Si je lui ramène un Écho énorme, il restera réveillé jusqu'à la fin.
      ? Milo veut monter
      = plume | Lui donner une plume brillante | « C'est un trophée, montre-lui ça »
      = village | Le renvoyer au village | Il est trop petit pour la tour
      [plume]
      !coeur
      Milo : Elle est énorme ! Enfin, elle vient d'un truc énorme ! Merci ! Tiens, prends mes deux Lanternes. Avec les souches, elles marchent pas.
      [village]
      Milo : Tu parles comme les grands. D'accord, je redescends. Tiens, prends mes deux Lanternes. Avec les souches, elles marchent pas.
      Il descend en se retournant trois fois. Arrivé au tournant, il remonte par l'autre côté en croyant que tu ne le vois pas.
      []
      !don lanterne 2`,
      ap: `
      Milo : La souche m'a mordu. Enfin, c'est une écharde, mais ça fait pareil.` },
    { fl: 17, ind: "Milo n'est pas rentré au village, tu en es sûr. Il a dû filer dans la forêt.", sent: "Une petite voix compte jusqu'à cent pour ne pas pleurer.", t: `
      Milo est perché dans un arbre. En bas, des Échos aux yeux rouges attendent qu'il descende.
      Milo : Quatre-vingt-sept, quatre-vingt-huit... Ah ! Salut ! Je... je les surveille ! Ils sont pris au piège !
      ? Comment le faire descendre ?
      = sauter | « Saute, je t'attrape » | Il ferme les yeux
      = grimper | Grimper le chercher | L'écorce te déchire les mains
      [sauter]
      Il saute tout de suite, et vous roulez tous les deux dans les feuilles. Les yeux rouges décampent.
      [grimper]
      Tu redescends avec lui sur le dos. Il te serre si fort que tu respires à moitié.
      []
      Milo : J'ai même pas eu peur. Enfin, un peu. Tu le dis pas à mon papa ?
      !piece dessin
      Il te donne un dessin froissé : deux bonshommes qui se tiennent la main. Le grand n'a pas de visage. « Je m'en souvenais plus bien », il dit.
      !part` },
    { fl: 21, ind: "Son père, Renaud, creuse dans les premières grottes. Milo y est sûrement déjà.", gens: [['Renaud', 'miner~5', 1, 0]], t: `
      Un mineur frappe la roche. C'est Renaud, le père de Milo. Milo est derrière lui depuis un moment, mais il n'ose pas parler, et son père ne s'est pas retourné.
      Renaud : Si c'est pour la paie, revenez demain.
      ? Renaud ne voit pas son fils
      = verite | « Il est monté seul, pour vous » | Vingt et un étages
      = dessin | Montrer le dessin | Le bonhomme sans visage
      [verite]
      Renaud arrête de frapper. Il se retourne, et il regarde Milo des pieds à la tête.
      [dessin]
      Renaud s'essuie les mains avant de prendre le papier. Il passe son pouce à l'endroit où il devrait y avoir un visage, et il y laisse une tache noire.
      []
      Renaud : ...Milo. Tu as grandi. Quand est-ce que tu as grandi ?
      !coeur
      Milo : J'ai neuf ans et demi. J'ai pas eu d'Écho énorme. J'ai essayé.
      Renaud : Je mettais de l'argent de côté pour toi. Je voulais rentrer avec une grosse somme, alors je restais toujours un mois de plus. Viens là, bonhomme.
      La pioche reste par terre. Ils descendent ensemble, et Milo raconte la souche, l'arbre et les yeux rouges. Maintenant, il y en avait cent.
      !don eclat 1
      !part` },
  ], fin: "Milo et Renaud sont rentrés à Cendrebourg. Le bonhomme du dessin a un visage, maintenant." },

  { id: 'honorine', nom: "Honorine t'appelle Aldric", tons: ['triste', 'souvenir'], who: 'Honorine', skin: 'monk~6', role: 'vieille dame', etapes: [
    { fl: 4, sent: "Une vieille dame t'appelle de loin : « Aldric ? C'est toi, Aldric ? »", t: `
      Une vieille dame de Cendrebourg vient vers toi. Elle est montée jusqu'ici en chaussons, avec un panier de poires au bras.
      Honorine : Aldric ! Ah, te voilà enfin. J'ai attendu toute la matinée. Il pleut dans ma cuisine, et tu avais promis de réparer mon toit.
      Elle te prend les deux mains. Les siennes sont glacées. Elle te remonte le col, comme si tu allais prendre froid.
      ? Honorine te prend pour ton père
      = jouer | « Je m'en occupe, promis » | Elle a l'air si heureuse
      = vrai | « Je suis son enfant » | Ça lui fera peut-être mal
      [jouer]
      !coeur
      Honorine : Tu dis toujours ça, et tu finis toujours par venir. Tiens, mange, tu es maigre.
      [vrai]
      Elle garde le sourire, mais elle cherche. Elle regarde ta figure, puis ta lanterne, puis de nouveau ta figure.
      Honorine : Son enfant... Oui, il a un petit garçon. Il m'a montré sa dent de lait dans un mouchoir. Il l'a montrée à toute la rue, cette dent.
      []
      Elle te donne une poire. Puis une deuxième, « pour le petit ».
      !don baie_pv 2`,
      ap: `
      Honorine : Ne t'inquiète pas pour moi, je rentre avant la pluie, je connais le chemin. Et puis Aldric doit passer pour le toit. J'ai déjà mis la bassine sous la fuite.` },
    { fl: 32, ind: "On a vu une vieille dame passer dans le canyon, un panier au bras. Elle marchait plus vite que les grimpeurs.", t: `
      Honorine : Tu n'es pas Aldric.
      Elle te dit ça sans lever la tête, en épluchant une poire.
      Honorine : Aldric a une cicatrice au menton, et toi tu n'en as pas. Il est tombé de mon poirier. À sept ans il volait mes poires, et moi je regardais par la fenêtre et je comptais les branches cassées.
      [jouer]
      Honorine : Tu as fait semblant, l'autre fois. C'était gentil. J'ai chanté toute la soirée, la voisine s'est plainte.
      [vrai]
      Honorine : Tu me l'avais dit, n'est-ce pas ? Je le savais encore en rentrant, et le lendemain je ne le savais plus. Maintenant, je l'écris sur ma main, regarde.
      []
      Honorine : Quand il a eu sa lanterne, il est venu me la montrer avant tout le monde. Même avant sa mère. Ne le dis à personne.
      !verite poires
      !don super 2
      !part` },
    { fl: 61, ind: "Honorine oublie de plus en plus de choses, mais elle continue de monter. Elle dit qu'elle a rendez-vous.", sent: "Quelqu'un chante une berceuse, et il en manque la moitié.", t: `
      Honorine est assise au bord de l'eau noire. Son panier est vide. Elle ne te voit pas tout de suite.
      Honorine : Aldric ? ...Je savais que tu viendrais. J'ai quelque chose à te dire, et il faut que je le dise tout de suite, sinon je vais l'oublier.
      ? Elle attend Aldric
      = etre | Être Aldric, une dernière fois | « Je suis là, Honorine »
      = soi | Rester toi, et lui tenir la main | « Il n'est pas là. Moi oui »
      [etre]
      Honorine : Tu as été un bon garçon. Les poires, je te les aurais données, tu sais. Mais tu avais l'air si content de les voler.
      Elle soupire et elle pose enfin son panier.
      [soi]
      Honorine : Ah, tu es le petit. Alors je te le dis à toi, tu lui répéteras. C'était un bon garçon, et les poires, je les lui aurais données.
      []
      !coeur
      Tu la raccompagnes jusqu'au portail. Elle descend en fredonnant. Elle a retrouvé la fin de la chanson.
      !piece poire
      !don mega 1
      !part` },
  ], fin: "Honorine est rentrée chez elle et son toit ne fuit plus. Elle ne sait pas toujours qui tu es, mais elle te donne une poire à chaque fois." },

  { id: 'amoureux', nom: 'Un étage entre eux', tons: ['amour', 'mignon'], who: '', role: 'deux Échos', etapes: [
    { fl: 5, sent: "Un Écho soupire. Très fort. Exprès.", t: `
      !ech flaquette 1 0
      Une Flaquette attend devant l'escalier avec une fleur dans la bouche. Elle regarde le plafond et elle soupire.
      !point
      Elle saute vers les marches, et la brume la repousse. Elle recommence aussitôt. Vu les traces par terre, elle fait ça depuis ce matin.
      Quelqu'un siffle à l'étage du dessus, et la Flaquette devient toute rouge.
      ? La Flaquette amoureuse
      = porter | Prendre la fleur et la porter en haut | Elle te la confie des deux pattes
      = lanterne | Lui proposer de monter dans ta lanterne | Elle y saute avant la fin de ta phrase
      [porter]
      Elle te la met dans la main, la reprend, l'arrange un peu, et te la redonne.
      [lanterne]
      La lanterne chauffe contre ta hanche. Dedans, ça gigote sans arrêt.
      []
      !coeurs` },
    { fl: 6, ind: "Le sifflement venait de l'étage juste au-dessus.", sent: "Quelqu'un siffle la même note, encore et encore, en regardant par terre.", t: `
      !ech siffloune 1 0
      Une Siffloune est couchée contre le sol, l'oreille collée aux dalles. Elle attend un bruit d'en bas.
      [porter]
      Tu lui tends la fleur. Elle la renifle deux fois, puis elle tourne sur elle-même en sifflant si fort que des feuilles tombent.
      Elle s'arrache sa plus belle plume et te la donne. Tu redescends la porter, puis tu remontes. Tu as mal aux jambes.
      [lanterne]
      Tu ouvres la lanterne. La Flaquette sort, voit la Siffloune, oublie comment on marche, et tombe sur le nez.
      !ech flaquette 2 0
      !coeurs
      La Siffloune pose une aile sur elle, et elles ne bougent plus. Tu fais semblant de refaire tes lacets.
      []
      !coeurs
      Derrière toi, il n'y a presque plus de brume dans l'escalier. Une petite Flaquette pourrait passer, maintenant.
      !don baie_def 1` },
    { fl: 34, ind: "La Flaquette et la Siffloune sont parties s'installer quelque part, un étage où il y a de la mousse et de l'eau.", t: `
      !ech flaquette 1 0
      !ech siffloune 2 0
      La Flaquette et la Siffloune se sont fait un nid toutes les deux. L'une a grossi, l'autre a l'air très fatiguée et très contente.
      !ech pipeau 1 1
      Entre elles, leur petit essaie de siffler et fait des bulles.
      !coeurs
      Le petit te regarde, regarde ses parents, et vient s'asseoir sur ton pied. Les parents ont l'air soulagés d'avoir cinq minutes.
      ? Le petit est sur ton pied
      = bouger | Rester là un moment | Personne ne t'attend avant ce soir
      = chanson | Lui siffler quelque chose | Faux, mais avec le cœur
      [bouger]
      Il s'endort. Au bout d'une heure, tu ne sens plus ta jambe, mais tu ne bouges pas.
      [chanson]
      Il essaie de t'imiter. Une bulle monte, éclate, et fait exactement ta note.
      []
      La Flaquette gratte la mousse. Dessous, il y a une trappe. De la musique en sort.
      !ouvre guinguette
      !piece plume_deux` },
  ], fin: "La Flaquette et la Siffloune n'ont plus d'étage entre elles. Le petit siffle déjà mieux que toi." },

  { id: 'douze', nom: 'Numéro Douze', tons: ['triste', 'passionnant'], who: 'Vorga', skin: 'knight~3', role: "marchande d'Échos", etapes: [
    { fl: 13, sent: "Une chaîne traîne par terre, pas loin. Elle s'arrête quand tu t'arrêtes.", t: `
      !chaine traine caillouche
      Une femme tire un Caillouche au bout d'une chaîne. Il freine des quatre pattes et laisse des traits dans la poussière. Il a un numéro peint sur le dos, le 12.
      Vorga : Avance, le Douze. Plus tu tires, plus ça serre, depuis le temps tu devrais le savoir.
      Vorga : Toi, tu regardes mais tu ne touches pas. Je m'appelle Vorga, je vends des Échos aux mineurs. Celui-là porte deux cents kilos et il ne mange presque rien. Cent cinquante pièces et tu repars avec.
      !point
      Le Douze garde la tête baissée. Quand tu t'approches, il se met sur le côté pour que tu poses ta charge sur son dos plus facilement.
      ? Vorga vend Numéro Douze
      = payer | Payer 150 pièces | Et ouvrir la chaîne | p150
      = battre | Te battre pour lui | Vorga a l'air de s'y attendre
      = partir | Passer ton chemin | Ce n'est pas ton affaire
      [payer]
      !paye 150
      Vorga : Un plaisir. Pas de retour, pas de remboursement.
      [battre]
      !duel 2 0
      Vorga crache par terre et te jette la clé. « Prends-le. Il boite, de toute façon. »
      [payer/battre]
      !son ok.ogg
      !chaine casse
      La chaîne tombe, mais le Douze ne bouge pas. Tu t'éloignes un peu. Il fait un pas, il regarde la chaîne par terre, puis il en fait un autre.
      !chaine file
      Puis il court droit devant lui. Il s'arrête, il se retourne pour voir si quelqu'un le rappelle, et il repart.
      [partir]
      Vorga tire un coup sec, et le Douze finit par la suivre. Tu entends encore la chaîne à l'étage d'après.
      !chaine emmene
      []
      !ech off
      !part` },
    { fl: 33, si: c => c.douze?.some(k => k !== 'partir'), ind: "Un Écho sans chaîne court quelque part au-dessus des grottes.", t: `
      !ech caillouche 1 0
      C'est le Douze, l'Écho que Vorga traînait au bout d'une chaîne. Il s'est frotté contre un rocher jusqu'à effacer son numéro, et il reste une trace plus claire sur son dos.
      !ech pipeau 2 1
      !ech musaraille 0 1
      Des petits le suivent, avec des marques de chaîne au cou eux aussi. Il est retourné les chercher.
      Il se plante devant toi et attend. Les petits t'ont dit leur nom, chacun avec un cri différent. Lui, il n'en a pas.
      ? Lui donner un nom
      = Roc | Roc | Parce qu'il tient
      = Libre | Libre | Parce qu'il l'est
      = Aldo | Aldo | Un peu comme ton père
      !coeurs
      Il remue les lèvres pour le répéter. Puis il gonfle la poitrine, et tous les petits derrière lui gonflent la poitrine aussi.
      !don plume 1` },
    { fl: 79, ind: "Vorga continue son commerce, plus haut. Il paraît que les affaires vont mal.", sent: "Une femme crie au bord de la faille. Elle appelle à l'aide entre deux jurons.", t: `
      Vorga est suspendue au-dessus du vide, accrochée à une de ses propres chaînes. Elle te reconnaît.
      Vorga : Il fallait que ce soit toi. Vas-y, dis-le, que je l'ai cherché. Mais dis-le vite, je glisse.
      [!partir]
      !ech caillouche 1 0
      L'Écho sans numéro sort de la brume. Il regarde Vorga, il regarde la chaîne, et il se tourne vers toi.
      []
      ? Vorga va tomber
      = sauver | La remonter | Elle est lourde
      = chaine | Regarder la chaîne glisser | Maillon après maillon
      [sauver]
      [sauver&!partir]
      Il prend la chaîne entre ses dents et tire avec toi. C'est lui qui tire le plus fort.
      [sauver]
      Vorga reste à quatre pattes un long moment, sans dire merci. Puis elle enlève toutes les clés de sa ceinture et les pose devant toi.
      Vorga : Il y a vingt-six clés, une par cage. Les cages sont au quatre-vingt-unième. Dépêche-toi, avant que je change d'avis.
      !piece cles
      !don plume 2
      [chaine]
      Tu ne bouges pas. Elle n'appelle plus. Au dernier maillon, elle attrape un rocher et remonte seule, les mains en sang.
      Vorga : Tu ferais un bon vendeur. Garde ça en tête si tu cherches du travail.
      []
      !ech off
      !part` },
  ], fin: "Les cages sont ouvertes. Quelques Échos se sont installés près de l'étang du village, et Lou leur cherche des noms." },

  { id: 'candide', nom: 'Monsieur Candide', tons: ['malaisant'], who: 'Monsieur Candide', skin: 'magician~9', role: 'si gentil', etapes: [
    { fl: 15, sent: "Ça sent le gâteau chaud, au milieu des tombes.", t: `
      Monsieur Candide : Oh, quelle joie ! Un visage ! Assieds-toi. Prends un gâteau. Prends-en deux. Je les ai faits pour toi.
      Il sourit de toutes ses dents. Les gâteaux sont tièdes, mais tu ne vois pas de four.
      ? Les gâteaux de Monsieur Candide
      = manger | Manger un gâteau | Il te regarde mâcher
      = poche | Le mettre dans ta poche | « Pour plus tard, quelle bonne idée »
      [manger]
      C'est très bon. Ysolde faisait les mêmes quand tu étais petit, avec un peu trop de cannelle. Il y a un peu trop de cannelle.
      [poche]
      Monsieur Candide : Tu as raison. Il faut toujours garder quelque chose pour plus tard.
      []
      Monsieur Candide : Tu montes voir ton père, c'est bien, ça. Tu repasseras me voir, hein ? Tout le monde repasse.
      En repartant, tu te rends compte que tu ne lui avais pas parlé de ton père.
      !don super 1`,
      ap: `
      Monsieur Candide : Encore toi ! Quelle joie ! Assieds-toi. Je viens de les sortir du four.` },
    { fl: 42, ind: "Il a dit que tout le monde revenait le voir. On sentira sûrement les gâteaux avant.", t: `
      Monsieur Candide : Quelle joie ! Un visage ! Assieds-toi. Prends un gâteau. Prends-en deux. Je les ai faits pour toi.
      Il t'a dit la même chose la dernière fois, avec la même petite toux au milieu.
      Il a mis la table, avec deux tasses et une troisième plus petite avec ton prénom dessus.
      ? La troisième tasse
      = demander | « Pour qui, la petite ? » | Son sourire ne bouge pas
      = boire | Boire sans rien dire | Elle est encore tiède
      [demander]
      Monsieur Candide : Je l'avais faite pour tes cinq ans. Tu n'es pas venu. Ce n'est pas grave, je l'ai gardée au chaud.
      [boire]
      C'est du lait au miel, avec la peau dessus, comme tu le détestais. Tu reposes la tasse un peu trop vite.
      []
      Ton Écho de tête s'est mis entre lui et toi. Il tremble, mais il reste là.
      !don mega 1
      !part` },
    { fl: 53, ind: "Tu penses encore à la fête du cinquantième, et à ces gens qui souriaient trop.", sent: "Une odeur de gâteau. Tu accélères sans savoir pourquoi.", t: `
      !gris
      Monsieur Candide : C'était une belle fête, au cinquantième, n'est-ce pas ?
      Il est assis au plafond, la tête en bas. Mais sa bouche est à l'endroit, et il te sourit.
      Monsieur Candide : C'est moi qui avais tout préparé, les lampions, la musique, le gâteau. J'avais même fait rire ton père. Tu étais si content, et puis tu es parti. J'ai fait quelque chose de mal ?
      ? C'était lui
      = colere | « C'était un mensonge » | Ta voix tremble
      = doute | « ...On peut y retourner ? » | Tu ne voulais pas le dire
      [colere]
      Monsieur Candide : C'était faux, oui. Mais tu avais chaud. Regarde dehors, maintenant. Il pleut, et tu n'as même pas de manteau.
      [doute]
      Monsieur Candide : Mais bien sûr, quand tu veux ! Il suffit de t'asseoir et d'arrêter de monter. Donne-moi la main, je t'aide.
      Ta main est déjà à moitié tendue quand ton Écho te mord le pouce. Tu la remets dans ta poche.
      []
      Pour la première fois, il arrête de sourire. Quand il ouvre la bouche pour répondre, il n'y a pas de dents ni de langue dedans, seulement de la brume.
      !verite candide
      !part` },
    { fl: 82, ind: "Candide vend quelque chose, plus haut, au marché. Tu as vu un panneau avec un gâteau dessiné dessus.", t: `
      Au fond du Marché des Ombres, il y a un étal avec des dizaines de masques qui sourient. Tu en reconnais un : c'est la tête que ton père avait à la fête.
      Monsieur Candide : Je ne veux de mal à personne. Les gens pleurent, je n'aime pas ça. Alors je leur mets quelque chose sur la figure.
      Il ne tousse plus au milieu de ses phrases. On dirait un enfant qui s'explique.
      Monsieur Candide : La première fois, c'était une petite fille qui pleurait. Je lui ai mis un sourire, et elle a arrêté. Après, sa mère l'a appelée pour le goûter. Elle n'arrivait plus à ouvrir la bouche pour mordre dans sa tartine.
      ? Que faire de Monsieur Candide ?
      = consoler | T'asseoir et le laisser être triste | Il ne sait pas comment on fait
      = briser | Casser les masques | Un par un
      [consoler]
      Il enlève son visage. Dessous, il y a une petite boule de brume qui tremble et qui fait un drôle de bruit. Elle essaie de pleurer, mais personne ne lui a appris.
      !coeur
      Elle reste contre toi un moment, puis elle te rend le masque de ton père. Quand on le tient à l'envers, il a l'air de pleurer.
      [briser]
      Ils se cassent comme des coquilles d'œuf. Plus loin dans le marché, une femme s'assied par terre et se met à pleurer. Son mari lâche son sac et la prend dans ses bras.
      Monsieur Candide : ...Je n'ai plus rien à te donner, alors.
      Il a l'air soulagé.
      []
      !piece masque
      !don elixir 1
      !part` },
  ], fin: "L'étal est vide. Au marché, les gens ont de nouveau le droit de faire la tête." },

  { id: 'lettres', nom: 'Les lettres d\'Iris', tons: ['amour', 'drôle'], who: 'Iris', skin: 'heroine_red', role: 'sonneuse de cloches', etapes: [
    { fl: 16, sent: "Une cloche sonne, toujours un peu trop tard. Quelqu'un râle et recommence.", t: `
      Iris : Ah non, pas maintenant, j'essaie de sonner cette cloche et je rate tout ! ...Attends. Tu montes ? Tu pourrais porter quelque chose pour moi ?
      Elle te tend une lettre, elle la reprend, elle vérifie le nom dessus, et elle te la tend encore.
      Iris : C'est pour Côme, il répare les forges au vingt-sixième. On s'est parlé une fois, quatre minutes. Il m'a dit « attention à la marche ». Depuis, je pense à lui et je rate mes cloches.
      ? La lettre d'Iris
      = fermee | La porter sans l'ouvrir | Elle a collé le cachet trois fois
      = lue | L'ouvrir un peu plus loin | Juste pour voir
      [lue]
      « Cher Côme, merci pour la marche. » C'est tout. Au dos, dix-sept brouillons barrés.
      []
      !piece lettre_iris
      Iris : Si jamais il rit, ne me le dis pas. S'il sourit, dis-le-moi. Tu vois la différence, hein ?`,
      ap: `
      Iris : Il est aux forges, au vingt-sixième. Il a un tablier trop grand, les cheveux en bataille et une brûlure au coude gauche. Enfin, je crois, je n'ai pas fait attention.` },
    { fl: 26, ind: "Côme répare les forges du vingt-sixième. Attention à la marche.", gens: [['Côme', 'fisher~2', 0, 0]], solo: 'Côme', t: `
      Côme : Attention à la...
      Tu trébuches sur la marche.
      Côme : Tout le monde tombe, je suis désolé. Moi c'est Côme, je répare les forges. Une seule personne a vu la marche à temps. Elle s'est retournée, elle a ri, et depuis je n'ose plus la réparer.
      Tu lui donnes la lettre. Il la lit, il s'assied sur l'enclume, et il se relève d'un coup parce que l'enclume est chaude.
      [lue]
      Côme : Le cachet est ouvert. ...Tu l'as lue. Bon, tant mieux, j'ai besoin d'un avis. Tu répondrais quoi, toi, à ma place ?
      []
      ? Côme ne sait pas quoi répondre
      = simple | « Dis-lui la vérité » | Même courte
      = poeme | « Écris-lui un poème » | Il rougit déjà
      [simple]
      Il écrit un seul mot et il plie la feuille en quatre, puis en huit, au cas où il y aurait du vent.
      [poeme]
      Il essaie de faire rimer « Iris » avec « cicatrice », puis avec « tournevis ». Il garde tournevis.
      []
      Il a souri, il n'a pas ri. Iris va te poser la question.
      !part` },
    { fl: 36, ind: "Iris suit l'orage, à cause des cloches. Elle attend une réponse en faisant semblant que non.", t: `
      La foudre tombe sur la cloche qu'Iris est en train de sonner. Iris lâche la corde et crie sur l'orage.
      Iris : Alors ? Il a ri ? Ne me dis rien. Dis-le-moi.
      Tu lui donnes la réponse de Côme.
      [simple]
      Elle lit le mot, « Reviens », et elle retourne la feuille pour voir s'il y a autre chose. Puis elle la relit.
      [poeme]
      Elle lit jusqu'à tournevis. Là, elle éclate de rire, et elle doit s'essuyer les yeux pour finir.
      []
      !coeur
      Iris : Bon. Voilà. Je redescends de dix étages pour un monsieur avec un tablier. Si ça se passe mal, c'est ta faute. Si ça se passe bien aussi.
      Elle sonne sa cloche une dernière fois, et pour la première fois elle tombe en mesure.
      !pieces 200
      !part` },
    { map: 'nuit', x: 20, y: 13, from: 40, ind: "Deux personnes qui ratent les marches ont dû se retrouver dans une ville calme. Nocturne, peut-être.", gens: [['Côme', 'fisher~2', 1, 0]], t: `
      Iris : Le voilà, le facteur ! Côme, c'est grâce à... Attention à la marche !
      Côme tombe, en costume. Derrière lui il y a des lampions, une table, et un gâteau qui penche.
      Côme : On s'est dit oui ce matin. On voulait t'attendre pour le gâteau. Je l'ai forgé. Enfin, cuit. Il est un peu dur.
      ? Le gâteau de mariage
      = gateau | En manger une part | Tu entends craquer ta dent
      = danse | Les faire danser | Iris sonne, Côme compte
      [gateau]
      C'est du fer avec du sucre. Tu en reprends. Ça les rend fous de joie.
      [danse]
      Ils se marchent sur les pieds, ils s'excusent, ils recommencent. Toute la ville finit par danser aussi mal qu'eux.
      []
      !coeur
      !piece grelot
      !don eclat 1` },
  ], fin: "Iris et Côme habitent Nocturne. Il y a une marche devant leur porte. Il n'a jamais voulu la réparer." },

  { id: 'sacha', nom: 'La voix derrière le mur', tons: ['passionnant', 'attachement'], who: 'Sacha', skin: 'adventurer_green', role: "quelqu'un", etapes: [
    { fl: 25, cache: 1, sent: "Trois coups contre un mur. Une pause. Trois coups.", t: `
      Tu t'approches du mur de fer. On frappe trois coups, et tu réponds par trois coups. Plus rien pendant un moment.
      ??? : ...Il y a quelqu'un ? Tu as répondu, hein, je n'ai pas rêvé ? Parle-moi. Dis n'importe quoi, ça fait trop longtemps que je n'ai pas entendu une voix.
      ? Dire n'importe quoi
      = nom | Dire ton nom | Lentement
      = blague | Raconter une blague nulle | « C'est un Écho qui entre dans un café... »
      [nom]
      ??? : {nom}. {nom}. Attends, je le grave sur le mur, comme ça je ne l'oublierai pas. Moi c'est Sacha.
      [blague]
      Personne ne répond. Puis tu entends rire dans une manche, de l'autre côté. « Elle est nulle. T'en as une autre ? Moi c'est Sacha. »
      []
      Sacha : Je suis dans ce labyrinthe depuis... je ne sais plus. De mon côté, il n'y a pas de porte, seulement un escalier. Alors je monte, et je me dis qu'en haut les murs finiront bien par s'arrêter.
      Sacha : On fait la course ? Si tu entends trois coups, plus haut, c'est moi, et il faut répondre. La dernière personne qui m'a entendu a cru que c'était la tuyauterie.
      !don ether 1` },
    { fl: 57, cache: 1, ind: "Sacha tape trois coups contre les murs. Si tu les entends, il a demandé que tu répondes.", sent: "On frappe trois coups derrière une des portes.", t: `
      Il y a des portes partout. On frappe trois coups derrière l'une d'elles, et tu réponds.
      Sacha : {nom} ! C'est toi ? Dis-moi que c'est toi !
      [blague]
      Sacha : Ta blague ! Je l'ai racontée à un Écho, et il n'a pas ri. Personne n'a d'humour, de mon côté.
      [nom]
      Sacha : J'ai gravé ton nom sur tous les murs où je suis passé. Comme ça, le soir, j'ai quelqu'un à qui raconter ma journée.
      []
      Tu poses la main sur la poignée. Elle est glacée.
      Sacha : Attends. J'ai la main sur la poignée, et je n'ose pas. La dernière porte que j'ai ouverte, il y avait un miroir derrière. J'avais déjà dit bonjour.
      ? La porte
      = ouvrir | Ouvrir | Il faut savoir
      = attendre | Laisser fermé et glisser quelque chose dessous | Un bout de ton écharpe
      [ouvrir]
      Derrière la porte, il y a un mur avec ton nom gravé au milieu. La poussière de pierre est encore par terre, toute fraîche.
      Sacha, déjà loin : Alors ? C'était moi ? Continue ! On est presque au même étage !
      [attendre]
      On tire doucement le tissu de l'autre côté, et tu entends un petit « oh ». Puis un papier sort sous la porte. C'est ton portrait, et il ne te ressemble pas du tout.
      []
      !piece gravure` },
    { fl: 98, cache: 1, ind: "Plus haut que tout le monde, quelqu'un frappe peut-être encore trois coups.", sent: "Trois coups, mais sur du bois cette fois, et tu entends un feu craquer.", t: `
      Un feu de camp. Quelqu'un est assis dos à toi et frappe trois coups sur une bûche, sans y croire.
      Tu réponds. Trois coups.
      !montre
      !excl
      Sacha se retourne. Vous vous regardez tous les deux un peu trop longtemps.
      Sacha : ...Tu es plus petit que ta voix.
      [ouvrir]
      Sacha : J'ai recopié ton nom trois cents fois. Et là je ne sais plus quoi dire.
      [attendre]
      Le bout d'écharpe est noué autour de son poignet.
      []
      !coeur
      Vous restez là jusqu'à ce que le feu baisse. À un moment, Sacha frappe trois coups sur ta chaussure, pour vérifier.
      Sacha : Demain tu passes la dernière porte. Moi je reste ici, je garde le feu. Si tu redescends, fais trois coups. N'importe où.
      !don elixir 1
      !soin` },
  ], fin: "Sacha garde un feu au quatre-vingt-dix-huitième. Trois coups, et quelqu'un répond." },

  { id: 'ulysse', nom: 'Le facteur Ulysse', tons: ['drôle', 'mignon'], who: 'Facteur Ulysse', skin: 'postboy~6', role: 'poste aérienne', etapes: [
    { fl: 31, sent: "Des enveloppes tombent du ciel, et quelqu'un jure, là-haut.", t: `
      Facteur Ulysse : Attention en dessous ! ...Trop tard. Bon, rien de cassé ? Parfait. Signe là.
      Un homme pend à l'envers sous un grand Écho à plumes. L'Écho regarde ailleurs, comme s'il ne le connaissait pas.
      Facteur Ulysse : Ulysse, facteur de la tour ! J'ai du courrier pour Cendrebourg, mais ma Gertrude refuse de descendre sous le trentième étage. Elle a le vertige, et seulement vers le bas. Tu pourrais t'en charger ?
      ? Le courrier de Cendrebourg
      = prendre | Prendre la lettre | Elle date d'il y a dix ans
      = gertrude | Parler à Gertrude | Entre gens sérieux
      [gertrude]
      Tu expliques la situation à Gertrude. Elle t'écoute jusqu'au bout, puis elle te crache la lettre sur les genoux. Ulysse dit que ça veut dire oui.
      []
      Sur l'enveloppe, tu reconnais les « A » pointus de ton père. Elle est adressée à Armand.
      !piece lettre_armand
      !part` },
    { map: 'bourg', x: 19, y: 13, from: 31, ind: "Tu as une lettre pour le vieil Armand, au village. Elle date d'il y a dix ans.", solo: 'Vieil Armand', muet: 1, t: `
      Tu donnes l'enveloppe au vieil Armand. Il la tourne dans tous les sens, cherche ses lunettes sur son front, et te la rend.
      Vieil Armand : Lis, toi.
      « Armand. Je pars ce soir et je n'ai pas réussi à te le dire au bord de l'étang. J'ai parlé du temps pendant deux heures, tu as dû te douter. Si tu vois le petit tomber, laisse-le se relever tout seul, il préfère. A. »
      Il ne dit rien pendant un moment. Il regarde l'étang.
      Vieil Armand : Dix ans que je lui en veux d'être parti sans un mot. Et le mot était dans la sacoche de l'autre andouille.
      Vieil Armand : Tu tombais souvent. Je toussais depuis mon banc, pour que tu saches qu'il y avait quelqu'un. Après, tu te relevais.
      !verite armand
      !pieces 150` },
    { fl: 68, ind: "Gertrude vole plus haut que tout le monde. Ulysse est dessous, probablement.", t: `
      Facteur Ulysse : Ah, mon meilleur employé ! Enfin, mon seul employé. Armand a eu sa lettre ? Il a pleuré ? C'est bon signe, quand ils pleurent.
      Gertrude te renifle et te pose la tête sur l'épaule. Elle pèse autant qu'une armoire.
      Facteur Ulysse : Elle t'aime bien. Dix ans qu'on travaille ensemble, et elle ne m'a jamais fait ça. Bon, monte, on te dépose près du portail. Cadeau de la maison.
      ? Voler avec Gertrude
      = voler | Monter sur son dos | Tu gardes les yeux ouverts
      = plustard | Continuer à pied | Ulysse est vexé, Gertrude aussi
      [voler]
      !noir
      !raccourci
      Les îles passent sous tes pieds et tu cries tout le long, surtout de joie. Gertrude atterrit dans un buisson. Tu as des feuilles plein la bouche.
      [plustard]
      Facteur Ulysse : Comme tu veux. Tiens, prends au moins ça, c'est tombé d'un colis. Je ne dirai rien si tu ne dis rien.
      !don mega 2
      []
      !ouvre quai
      Facteur Ulysse : Au fait, il y a du courrier sans adresse au Quai des Oubliés. C'est un peu plus haut, sous la trappe marquée d'une plume. Emporte un mouchoir.` },
  ], fin: "Le courrier arrive, maintenant. En retard, mouillé, et un peu mâché. Mais il arrive." },

  { id: 'graine', nom: 'La graine qui écoute', tons: ['mignon', 'souvenir'], who: 'Botaniste Paul', skin: 'florist~5', role: 'herboriste', etapes: [
    { fl: 43, sent: "Quelqu'un parle tout bas à des plantes. Les plantes ont l'air de s'ennuyer.", t: `
      Botaniste Paul : Ne marche pas là. Ni là. Là non plus. Voilà, sur un pied, parfait, ne bouge plus.
      Il te montre une graine grise au creux de sa main.
      Botaniste Paul : Cette graine pousse seulement si on lui dit quelque chose de vrai. Je lui ai dit que j'avais cinquante ans, et sa feuille est morte. J'en ai cinquante-six. Essaie, toi.
      ? Dire quelque chose de vrai à la graine
      = manque | « Mon père me manque » | Tu ne l'avais jamais dit tout haut
      = peur | « J'ai peur de le trouver » | Et de ne pas le trouver
      = envie | « Parfois, j'ai envie de rentrer » | Et de ne plus y penser
      La graine s'ouvre un tout petit peu. Il y a une lueur turquoise dedans, pas plus grosse qu'une luciole.
      Botaniste Paul : ...Ça alors. Elle ne m'a jamais fait ça. Plante-la chez toi, à Cendrebourg. Ici, tout ce qui pousse finit par mordre.
      !piece graine
      !part` },
    { map: 'bourg', x: 9, y: 11, from: 43, obj: 1, ind: "La graine est chaude dans ta poche. Elle voudrait de la terre de Cendrebourg.", t: `
      Près du chemin, il y a un carré de terre que personne ne cultive. La graine remue dans ta poche.
      Tu creuses avec les doigts, tu poses la graine, et tu lui répètes ce que tu lui avais dit là-haut.
      Lou : Tu parles à la terre ?
      Lou s'accroupit à côté de toi et tasse la terre avec ses paumes.
      Lou : Je lui dirai un truc vrai tous les soirs. Le premier, c'est que j'ai cassé la tasse d'Ysolde. Chut.
      !coeur` },
    { fl: 91, ind: "Une graine plantée au village a des racines plus longues qu'on ne croit.", sent: "Une lueur turquoise court le long des racines.", obj: 1, t: `
      Des racines descendent du ciel. L'une d'elles est toute fine et turquoise. C'est la graine que tu as plantée avec Lou.
      Elle a poussé à travers quatre-vingt-dix étages, et elle a encore un peu de terre de Cendrebourg accrochée.
      Tu poses l'oreille dessus. Tu entends Lou, loin en bas. « J'ai eu dix à l'école. Non, c'est faux. J'ai eu six. »
      [manque]
      Puis ta propre voix, toute petite : « Mon père me manque. » Et la racine se serre doucement autour de ta main.
      [peur]
      Puis tu entends ta propre voix : « J'ai peur de le trouver. » La racine se serre autour de ta main, et Lou, en bas, demande à qui tu parles.
      [envie]
      Puis tu entends ta propre voix : « J'ai envie de rentrer. » Au bout de la racine, tu entends Lou répondre qu'il y a de la soupe.
      []
      !coeurs
      !piece fleur
      !don elixir 1` },
  ], fin: "Il y a une fleur turquoise à Cendrebourg. Lou lui ment de moins en moins." },

  { id: 'tamsin', nom: "Tamsin, l'horlogère", tons: ['attachement', 'triste', 'drôle'], who: 'Tamsin', skin: 'florist~6', role: 'horlogère', etapes: [
    { fl: 55, sent: "Tic. Tac. Tic. ...Tic.", t: `
      Tamsin : Bonjour ! On ne se connaît pas, je m'appelle Tamsin, je répare la grande horloge. Tu peux me tenir cet engrenage ?
      Tu tiens l'engrenage pendant qu'elle visse. Elle te parle de son chat, de l'horloge, d'un fromage, sans jamais finir une histoire.
      L'horloge sonne. Tamsin cligne des yeux, et elle te regarde comme si tu venais d'arriver.
      Tamsin : Bonjour ! On ne se connaît pas, je m'appelle Tamsin...
      ? Tamsin vient de t'oublier
      = presenter | Te présenter encore une fois | Comme si c'était la première
      = note | Écrire ton nom sur sa main | Avec son crayon
      [presenter]
      Vous refaites connaissance quatre fois avant la fin de la vis. À chaque fois, elle trouve que tu as une bonne tête.
      [note]
      Elle lit sa main. « {nom} : gentil, tient bien les engrenages. » Elle te regarde avec des yeux tout neufs.
      []
      !coeur
      !don eclat 1
      Tamsin : Reviens demain ! Enfin, je crois que c'est toujours demain, ici.`,
      ap: `
      Tamsin : Bonjour ! On ne se connaît pas, je m'appelle Tamsin !` },
    { fl: 59, ind: "Tamsin cherche une pièce pour son horloge, un peu plus haut. Elle ne saura plus qui tu es.", t: `
      Tamsin flotte à un mètre du sol, une clé à molette entre les dents. Elle te voit, et elle fronce les sourcils.
      [note]
      Elle regarde ses mains, puis ses bras. Elle a écrit dessus jusqu'aux coudes.
      Tamsin : « {nom}. » Attends, il y a une suite. « Si tu vois cette tête, souris, c'est un ami. » ...C'est mon écriture, ça.
      [presenter]
      Tamsin : Bonjour. On ne se... Non. C'est bizarre, je ne te connais pas, et j'ai envie de te donner la moitié de mon sandwich. J'en fais toujours deux, et je ne sais plus pour qui est l'autre.
      []
      Elle te montre ce qu'elle essaie d'attraper. C'est une dent d'engrenage, la dernière qui lui manque, et elle flotte juste trop haut.
      ? Attraper la pièce
      = saut | Sauter dans la gravité violette | Et espérer redescendre
      = echo | Demander à ton Écho | Il lève les yeux au ciel
      [saut]
      Tu l'attrapes, et vous mangez le sandwich la tête en bas. Les miettes tombent vers le plafond.
      [echo]
      Ton Écho l'attrape du premier coup et te regarde avec pitié. Tamsin applaudit si fort qu'elle se retourne comme une crêpe.
      []
      !coeur
      !part` },
    { fl: 74, ind: "Tamsin a toutes ses pièces, maintenant. Si son horloge repart, elle se souviendra peut-être de toi.", t: `
      Tamsin est assise au bord du lac. Elle a fini son horloge, une toute petite, qui tient dans la main. Il ne manque qu'un tour de clé.
      Tamsin : Si je la remonte, demain, ce sera vraiment demain, et je n'oublierai plus. Je saurai pour qui je fais le deuxième sandwich. ...J'ai les mains qui glissent.
      Tamsin : Cette nuit, j'ai relu mes bras. Il y a un nom que j'ai barré, réécrit, et barré encore. J'ai appuyé si fort que ça a laissé une marque.
      ? La petite horloge
      = remonter | La remonter avec elle | À deux, sur la même clé
      = laisser | La laisser arrêtée | Elle est heureuse, comme ça
      [remonter]
      L'horloge repart. Tamsin écoute un moment, puis elle met la main devant sa bouche. Elle pleure longtemps, et tu restes à côté.
      Tamsin : Il s'appelait Ivo. C'était mon petit frère, il détestait le fromage. Et toi tu es {nom}, et tu tiens bien les engrenages. Tu vois, je n'ai même pas regardé ma main.
      [laisser]
      Elle range la clé dans ta poche. « Garde-la. Si un jour je te la demande vraiment, tu verras la différence. »
      Tamsin : Bonjour ! On ne se connaît pas, je m'appelle...
      Elle s'arrête, et elle sourit. « Non. Toi, je te connais. »
      []
      !coeur
      !piece montre
      !don grand_ether 2` },
  ], fin: "Au bord du lac froid, l'horloge de Tamsin est toujours là." },

  { id: 'tilio2', nom: 'Le bandeau de Tilio', tons: ['triste', 'attachement'], who: 'Tilio', skin: 'tilio', role: '', etapes: [
    { fl: 56, sent: "Dans un miroir, un reflet qui n'est pas le tien.", obj: 1, t: `
      Tu te vois dans le grand miroir. Derrière toi, Tilio est assis au bord d'un quai.
      Tu te retournes et il n'y a personne. Dans le miroir, il est toujours là, il balance ses pieds au-dessus de l'eau.
      Il a les mains vides et il ne fait rien, lui qui ne tient jamais en place. Derrière lui, il y a une lanterne et un bout de panneau : « Port des... »
      ? Le reflet de Tilio
      = crier | Crier son nom | Le miroir tremble
      = main | Poser la main sur le verre | Il est froid comme de l'eau
      [crier]
      Il lève la tête, écoute, puis se remet à regarder l'eau.
      [main]
      De l'autre côté, il pose sa main au même endroit. Il regarde ailleurs, et il n'a pas l'air de savoir pourquoi il fait ça.
      []
      De la buée monte sur le miroir. Tu l'essuies avec ta manche, et tu es tout seul dedans.` },
    { fl: 63, ind: "Dans le miroir, Tilio était assis sur un quai, au milieu des lanternes. Ce port est quelque part plus haut.", sent: "Quelqu'un compte des bateaux à voix basse. Il n'y a pas de bateaux.", t: `
      Tilio est assis sur le quai, en vrai cette fois. Il compte des bateaux, et le port est vide.
      Tilio : Vingt-deux. Salut. T'attends quelqu'un ? Moi aussi, je crois. Je sais plus qui.
      !point
      Il te fait une place sur le banc, poliment, comme à quelqu'un qu'on n'a jamais vu.
      ? Tilio ne te reconnaît pas
      = bandeau | Lui rendre son bandeau bleu | Tu l'as gardé depuis le cinquante-deuxième
      = chocolat | « Tu me dois un chocolat chaud » | Le premier arrivé paie
      [bandeau]
      Il prend le bandeau et le noue sans y penser, de travers, comme toujours. Puis ses mains s'arrêtent sur le nœud.
      [chocolat]
      Tilio : Non, c'est le premier arrivé qui paie. ...Attends. Comment je sais ça, moi ?
      []
      Tilio : ...C'est toi qui m'as battu quatre fois.
      !excl
      Tilio : Je croyais que j'étais arrivé en haut. On m'a donné une médaille et on m'a dit de m'asseoir. Je sais pas depuis combien de temps je suis assis. Et j'ai même plus la médaille.
      !coeur
      Tilio : Je vais remonter, mais doucement. M'attends pas, hein. Enfin... attends-moi un peu.
      !don super 3
      !part` },
    { fl: 99, ind: "Tilio a dit de ne pas l'attendre. Puis de l'attendre un peu.", sent: "Le couloir blanc sent le chocolat.", t: `
      Au milieu du couloir blanc, il y a une petite table avec un réchaud et deux tasses. Tilio dort à moitié sur sa chaise.
      Tilio : Ah ! J'ai... j'ai pris un raccourci. Je suis arrivé premier. Ça veut dire que c'est moi qui paie.
      Il te sert. C'est trop chaud et il y a des grumeaux. Tu en reprends deux fois.
      Tilio : Moi je m'arrête là. C'est ton père, c'est pas une course. Mais je voulais pas que t'arrives devant la porte le ventre vide. Et puis... t'es fort. Voilà, je l'ai dit, on n'en parle plus.
      !coeur
      !piece tasse
      !soin` },
  ], fin: "Tilio est redescendu. Il tient la course de l'escalier, à Cendrebourg. Le perdant paie le chocolat." },

  { id: 'seraphin', nom: 'Les bottes de Séraphin', tons: ['ami du père', 'triste', 'attachement'], who: 'Séraphin', skin: 'monk~2', role: "troisième ami d'Aldric", etapes: [
    { fl: 71, sent: "Un homme marche devant toi en chantant, très fort et très faux.", t: `
      Séraphin : Tu marches comme Aldric, trop vite, et le nez sur tes chaussures. Moi c'est Séraphin. Avec ton père et Basile, on était trois. Les gens se souviennent de Basile, parce qu'il crie.
      [basile:assis/tendre]
      Séraphin : Basile t'a parlé de moi ? En bien ? Non ? Ça me rassure.
      []
      Séraphin : Je connais les terres brisées. Je t'accompagne un bout. Je vieillis, mais j'ai de bonnes bottes.
      ? Séraphin propose de t'accompagner
      = ensemble | « Avec plaisir » | Il marche déjà
      = seul | « Je préfère continuer seul » | Il t'accompagne quand même
      [seul]
      Séraphin : Très bien. Marche seul. Moi, je marche seul à côté.
      []
      !suit
      Séraphin te suit. Il soigne un peu tes Échos à chaque étage. Il chante beaucoup.` },
    { fl: 77, ind: "Séraphin marche avec toi. Profites-en pour l'écouter.", sent: "Tu n'entends plus chanter.", t: `
      Tu te retournes parce qu'il ne chante plus. Sur le sable noir, il n'y a que tes traces, depuis le début.
      Séraphin : Ah. Tu as regardé.
      !point
      Séraphin : Le radeau était là, contre ce rocher, et il n'y avait qu'une place. Ton père pleurait tellement qu'il ramait à l'envers. Je lui ai chanté le refrain depuis la rive, pour qu'il garde le rythme.
      Séraphin : Je suis mort ici, il y a neuf ans.
      ? Séraphin s'efface
      = chanter | Chanter avec lui | Tu connais l'air. Ton père le fredonnait
      = merci | Lui dire merci | Pour ton père, et pour les six étages
      [chanter]
      Vous chantez faux tous les deux. À la moitié du deuxième couplet, tu es le seul à chanter. Tu vas jusqu'au bout.
      [merci]
      Séraphin : Ça fait six étages que je n'avais pas chanté avec quelqu'un. Allez, file. Et lève le nez, il y a des marches.
      []
      !part
      !suitplus
      Ses bottes sont restées sur le sable, rangées côte à côte, avec les chaussettes dedans.
      !piece bottes
      !verite radeau
      !don plume 2` },
    { fl: 89, ind: "Les Veilleurs gardent les noms de ceux qui ne sont pas redescendus.", sent: "Une Veilleuse lit un nom à voix haute, et tu le connais.", obj: 1, t: `
      À la Tour des Veilleurs, une Veilleuse lit un nom à voix haute chaque jour. Quand elle l'écorche, elle s'excuse et elle le relit.
      « Séraphin, de Cendrebourg. Tombé au soixante-dix-septième. A donné sa place. »
      Tu poses les bottes au pied du mur. La Veilleuse les regarde, puis elle pousse une pierre derrière la liste.
      « Il y a une chambre. Aldric y a dormi trois nuits, après. Je n'ai laissé entrer personne. Mais avec ces bottes-là, d'accord. »
      !ouvre chambre
      !don mega 2` },
  ], fin: "On lit le nom de Séraphin une fois par an, tout en haut. Basile est monté l'écouter." },

  { id: 'mereysolde', nom: 'La jeune femme au pain', tons: ['souvenir', 'amour'], who: 'Jeune femme', skin: 'magician', role: '', etapes: [
    { fl: 94, sent: "Ça sent le pain chaud, et quelqu'un fredonne la chanson qu'Ysolde chante en faisant la vaisselle.", t: `
      Une jeune femme pétrit du pain sur une table, au milieu des fleurs. Elle a le front et les mains d'Ysolde, sans les rides ni la brûlure au pouce.
      Jeune femme : Oh ! Pardon, je parle toute seule. Enfin, pas toute seule.
      Elle pose la main sur son ventre rond.
      Jeune femme : Aldric veut un nom de montagne. Moi, un nom simple. Un nom qu'on peut crier par la fenêtre à l'heure du dîner. Tu aurais une idée ?
      ? Un nom qu'on peut crier par la fenêtre
      = dire | Dire ton nom | Ta gorge se serre
      = laisser | « Vous trouverez » | Elle trouvera, tu le sais
      [dire]
      Jeune femme : {nom}. {nom} ! À table, {nom} ! ...Oh. Oui. C'est celui-là.
      [laisser]
      Elle essaie plusieurs noms tout bas en continuant de pétrir. Puis elle s'arrête. « {nom} ? {nom}, à table ! ...Ah, ça, ça marche bien. »
      []
      !coeur
      Elle te regarde un moment, la tête penchée. Puis elle coupe le croûton et te le donne, sans te demander si tu en veux.
      !verite mere
      !piece pain
      !part` },
    { map: 'bourg', x: 9, y: 9, from: 94, ind: "Il y a quelqu'un, en bas, à qui tu devrais parler de ce pain.", solo: 'Ysolde', muet: 1, t: `
      Ysolde a sorti la table devant la maison et elle pétrit du pain. Tu t'assieds, et tu prends le croûton avant qu'elle ait pu dire quoi que ce soit.
      Ysolde : ...Tu fais toujours ça.
      ? Parler à Ysolde
      = maman | « Maman » | Ça fait longtemps que tu voulais
      = pain | « Il est bon » | Elle comprend quand même
      [maman]
      Elle arrête de pétrir. Elle te prend la tête dans ses mains, et tu te retrouves avec de la farine jusque dans les oreilles.
      Ysolde : La semaine où il est parti, tu as cassé un bol et tu m'as appelée Ysolde, pour me mettre en colère. J'ai ramassé les morceaux. Le lendemain tu as recommencé, et j'ai répondu.
      [pain]
      Ysolde : Il est trop cuit. Elle sourit. « À sept heures, j'ouvrais la fenêtre et je criais ton nom. Tu étais là-haut, je le savais bien. C'est le chien d'Armand qui venait. Il a pris du poids. »
      []
      !coeur` },
  ], fin: "Le pain est cuit tous les soirs. Le croûton est pour toi." },

  // ---------- un étage, une histoire
  { id: 'cachecache', nom: 'Cache-cache', cat: 'souvenir', tons: ['souvenir', 'mignon'], etapes: [{ fl: 9, obj: 1, sent: "Quelqu'un compte, très loin : « ...huit, neuf, dix ! »", t: `
      Sous les encoches, à hauteur d'enfant, ton père a gravé un soleil. Il y a le même au village, sur l'arbre où tu comptais jusqu'à dix quand vous jouiez à cache-cache.
      !f cachecache
      Tu rouvres les yeux devant le tronc. Ton père courait bien plus vite que toi. Ce jour-là, il s'est laissé trouver trois fois.
      !piece soleil` }], fin: "Un après-midi d'été, tu as trouvé ton père trois fois." },
  { id: 'chant', nom: 'Le glacier qui chante', cat: 'secret', tons: ['passionnant'], etapes: [{ fl: 23, obj: 1, sent: "La glace joue quatre notes. Elle attend.", t: `
      Quatre stalactites de couleurs différentes tintent l'une après l'autre. Puis elles s'arrêtent, et la glace attend que tu répondes.
      !f chant
      [juste]
      Toute la paroi se met à chanter, puis la glace se fend en deux. Il y a de la lumière derrière.
      !ouvre grotte
      [faux]
      La glace se tait. Une petite stalactite se détache et tombe dans ta main, comme un lot de consolation.
      !don ether 2
      []` }], fin: "Le glacier a chanté avec toi.", },
  { id: 'statue', nom: 'La statue parfaitement immobile', cat: 'moment', tons: ['drôle'], etapes: [{ fl: 24, obj: 1, sent: "Tu entends quelqu'un qui retient sa respiration.", t: `
      !ech caillouche 1 0
      Une magnifique statue de Caillouche se dresse au milieu des cristaux. Elle est très bien faite, et elle transpire.
      Tu t'approches. La statue arrête de respirer.
      ? Une statue
      = admirer | « Quelle belle statue » | Très fort
      = chatouille | La chatouiller | Pour la science
      [admirer]
      La statue se redresse un peu, flattée, et prend une pose plus noble.
      [chatouille]
      La statue tient trois secondes, puis elle éclate de rire et roule sur le dos.
      !sauts
      []
      Tu lui laisses une baie, « pour la statue ». En partant tu l'entends mastiquer, et tu ne te retournes pas, parce qu'elle mérite de gagner.
      !don baie_atk 1` }], fin: "Elle n'a pas bougé. Officiellement." },
  { id: 'verre', nom: 'Le souffle et le verre', cat: 'moment', tons: ['mignon'], who: 'Souffleuse Perle', skin: 'heroine_brown', role: 'verrière', etapes: [{ fl: 27, sent: "Une lueur orange, au bout des galeries.", t: `
      Souffleuse Perle : Ne marche pas sur le verre, j'ai cassé neuf lampes ce matin. J'ai trop soufflé, je n'ai plus d'air. Tu me prêtes ton Écho cinq minutes ?
      Elle fait souffler ton Écho de tête dans un long tube. Au bout, une bulle de verre grossit, tremble, et prend une forme.
      ? Quelle forme ?
      = lampe | Une lampe ronde | Comme celle de la cuisine
      = animal | Un truc avec des oreilles | Ton Écho insiste
      [lampe]
      La lampe est un peu de travers. Quand on met une bougie dedans, elle fait la même lumière jaune que chez toi à l'heure de la soupe.
      [animal]
      Ça ressemble à ton Écho, en plus gros. Il est ravi, et il le montre au mur, parce qu'il n'y a personne d'autre.
      []
      !piece verre
      Souffleuse Perle : C'est son souffle à lui, dedans. Ne le mets pas près du poêle, et ne le fais pas tomber, je ne fais pas les réparations.` }], fin: "Une petite lumière en verre, avec le souffle de ton Écho dedans." },
  { id: 'puits', nom: 'Le puits qui répète', cat: 'moment', tons: ['malaisant', 'souvenir'], etapes: [{ fl: 28, obj: 1, sent: "Ta propre voix, quelque part en dessous.", t: `
      Tu te penches au-dessus d'un puits. Les grimpeurs disent qu'on y entend des choses qui ont été dites à d'autres étages, même il y a longtemps.
      !f puits
      Puis la voix de ton père monte du fond. Il a dû dire ça ici il y a des années : « Un, deux, trois. Si tu m'entends, petit, compte avec moi. »
      !verite puits` }], fin: "Tu as entendu ta propre voix dans le puits. Et la sienne, qui comptait jusqu'à trois." },
  { id: 'ombre', nom: 'Celui qui marche comme toi', cat: 'moment', tons: ['malaisant'], etapes: [{ fl: 35, obj: 1, sent: "Tes pas font deux bruits.", t: `
      !gris
      Tu fais un pas, et tu en entends un autre derrière. Tu t'arrêtes. L'autre s'arrête aussi, mais une demi-seconde trop tard.
      ? Quelque chose marche comme toi
      = parler | Lui parler sans te retourner | « Tu t'es perdu, toi aussi ? »
      = retourner | Te retourner | D'un coup
      [parler]
      On ne répond pas tout de suite. Puis quelqu'un dit « oui », tout bas, avec ta voix. Il marche encore un peu à côté de toi, et il tourne dans un autre couloir.
      [retourner]
      Il n'y a que ton ombre. Elle se retourne aussi, mais une seconde après toi.
      []
      Par terre, il y a deux traces de pas, avec les mêmes chaussures. Les semelles de la deuxième sont usées jusqu'à la corde.
      !don cloche 1` }], fin: "Tu n'as raconté ça à personne." },
  { id: 'foudre', nom: "L'arbre fendu", cat: 'moment', tons: ['passionnant'], etapes: [{ fl: 46, obj: 1, sent: "La foudre tombe toujours au même endroit. Toutes les trente secondes.", t: `
      !ech * 1 0
      !ech * 2 1
      Deux petits Échos sont coincés sous un arbre fendu, et la foudre vient de tomber dessus. Elle retombe toutes les trente secondes. Il t'en reste vingt.
      ? Vingt secondes
      = lever | Soulever le tronc | De toutes tes forces
      = leurre | Planter ta lanterne plus loin | La foudre aime le métal
      !son kick.ogg
      [lever]
      Tu pousses. À neuf, l'arbre bouge. À quatre, ton Écho pousse aussi. À deux, les petits sortent et tout le monde plonge dans la boue.
      !blesse 10
      [leurre]
      Tu cours, tu plantes la lanterne et tu plonges. L'éclair tombe sur elle au lieu de tomber sur les petits. Elle est tordue et elle fume, mais elle marche encore.
      []
      !coeurs
      Ils te lèchent la figure. Ils sentent le poil brûlé, et toi aussi.
      !don eclat 1` }], fin: "La foudre est tombée. Personne n'était dessous." },
  { id: 'double', nom: 'Celui qui est resté', cat: 'moment', tons: ['triste', 'malaisant'], etapes: [{ fl: 51, obj: 1, sent: "Il y a un trou dans le nuage, et tu vois Cendrebourg sous tes pieds.", t: `
      Par une fenêtre ouverte dans le sol, tu vois ta chambre. Quelqu'un est assis sur ton lit. C'est toi.
      Cet autre toi n'est jamais monté. Il a une canne à pêche contre le mur et il a pris un peu de ventre. Sur l'étagère, sa lanterne est couverte de poussière.
      Il lève la tête, et il te voit.
      ? L'autre toi
      = signe | Lui faire un signe | Il hésite, puis il répond
      = conseil | « N'y va pas » | Ou peut-être « vas-y »
      [signe]
      Vous vous regardez. Il a l'air de trouver que tu as maigri.
      [conseil]
      Il n'entend rien, mais il se lève, il prend la lanterne et il souffle sur la poussière.
      []
      Le nuage se referme. Tu as encore l'odeur de ta chambre dans le nez, le bois et la lavande.
      !don grand_ether 1` }], fin: "Tu t'es vu rester à Cendrebourg. Tu espères qu'il a pensé à nourrir les Échos." },
  { id: 'livre', nom: 'Un nom dans la bibliothèque', cat: 'moment', tons: ['souvenir', 'attachement'], etapes: [{ fl: 54, obj: 1, sent: "Une page se tourne toute seule.", t: `
      Un livre est ouvert à une page vide, avec une plume posée à côté. Sur les pages d'avant, il n'y a que des noms, un par personne.
      ? Écrire un nom
      = papa | Aldric | Il doit déjà y être. Tant pis
      = nell | Nell | Quarante-sept étages
      = tous | Tous ceux que tu as croisés | En tout petit, dans les marges
      = moi | Le tien | Pour une fois
      [papa]
      Ton père s'y est déjà inscrit lui-même. Il a ajouté en dessous : « Garder trois pages pour mon enfant, il écrit gros. »
      [nell]
      L'encre sèche. Sur l'étagère, il y a un livre que tu n'avais pas vu : « Carte de la tour, par Nell. » La moitié est fausse, et il y a des dessins d'Échos dans les marges.
      [tous]
      Tu écris les noms de tous ceux que tu as croisés, jusqu'à avoir mal à la main. La page ne se remplit jamais.
      [moi]
      Tu relis ton nom. Tu as fait une tache sur la dernière lettre, et tu la laisses.
      []
      !piece plume_noms` }], fin: "Le nom est écrit dans le grand livre de la bibliothèque." },
  { id: 'lanternes', nom: 'Quatre lanternes', cat: 'souvenir', tons: ['souvenir', 'triste'], etapes: [{ fl: 65, obj: 1, sent: "La marée rapporte une odeur d'huile de lampe.", t: `
      La marée pose une longue allumette à tes pieds. Tu en avais volé une boîte entière, un soir où ton père ne rentrait pas.
      !f lanternes
      La mer se retire. L'allumette que tu tiens a brûlé jusqu'au bout, et tu ne te rappelles pas l'avoir allumée.
      !don mega 1` }], fin: "Un soir, tu as allumé le village pour que ton père retrouve son chemin." },
  { id: 'morvane', nom: 'Le sillage', cat: 'moment', tons: ['passionnant'], who: 'Capitaine Morvane', skin: 'fisher~7', role: 'pêcheuse de géants', etapes: [{ fl: 69, sent: "L'eau se creuse. Un Écho aussi long qu'une rue passe dessous.", t: `
      Capitaine Morvane : TIENS CETTE CORDE ! Pose pas de questions ! Au bout, il y a l'Écho que je poursuis depuis soixante ans !
      La corde file. Au large, un dos plus grand que ta maison sort de l'eau et replonge.
      ? La corde se tend
      = tenir | Tenir bon | Tes semelles fument
      = donner | Donner du mou | Il va se fatiguer
      [tenir]
      Capitaine Morvane : OUI ! NON ! LES DOIGTS ! ATTENTION AUX DOIGTS !
      [donner]
      Capitaine Morvane : Malin. Plus malin que moi à ton âge, et plus malin que moi maintenant.
      []
      C'est le Vieux Sillage. Il sort de l'eau, avec des harpons rouillés plantés partout dans le dos, et il penche la tête pour te voir de plus près.
      ? Le Vieux Sillage
      = couper | Couper la corde | Soixante ans, c'est assez
      = combattre | L'affronter | Un gardien que personne ne raconte
      [couper]
      La corde claque. Il reste encore un moment à regarder Morvane, puis il s'enfonce sans faire de bruit.
      Capitaine Morvane : ...Merci. J'ai un couteau dans la poche depuis vingt ans pour ça, et je m'en sers pour mes pommes. Bon. Il va falloir que j'apprenne à marcher droit, sans rien qui tire.
      !don elixir 1
      [combattre]
      !duel 1 4 Vieux Sillage
      [combattre&gagne]
      Il plie, mais il ne tombe pas. Il pousse une écaille large comme un bouclier jusqu'à toi et il repart. Morvane a enlevé son chapeau.
      !don lant_aube 1
      [combattre&perdu]
      Une vague, et tu te retrouves sur le quai, trempé jusqu'aux os. Morvane rit. « Soixante ans que ça me fait ça ! »
      !don mega 1
      []
      !piece ecaille` }], fin: "Le Vieux Sillage nage toujours. Morvane aussi, maintenant, pour le plaisir." },
  { id: 'mirage', nom: 'Le café du désert', cat: 'moment', tons: ['drôle'], who: 'Serveur du mirage', skin: 'rogue~4', role: 'commerçant', etapes: [{ fl: 72, sent: "Un panneau est planté dans le sable : « CAFÉ, 3 m ». Ça fait dix minutes que tu marches.", t: `
      Serveur du mirage : Bonjour et bienvenue ! Une table ? Elle est là. Enfin, elle a l'air d'être là.
      Tu t'assieds et tu tombes par terre, parce que la chaise n'existe pas.
      Serveur du mirage : Je vous mets quoi ? On a de l'eau qui n'existe pas, du thé qui n'existe pas, et une tarte. La tarte existe. Personne ne me croit jamais.
      ? Commander
      = tarte | La tarte | Prendre le risque
      = eau | De l'eau qui n'existe pas | Par politesse
      [tarte]
      La tarte existe. Elle est aux abricots, et tu la manges jusqu'aux miettes. Le serveur s'essuie les yeux avec son torchon. « Vous êtes mon premier client. »
      !soin
      [eau]
      Tu fais semblant de boire, avec beaucoup de sérieux, et tu dis qu'il est un peu fort. Il est si ému qu'il t'offre la tarte, et la tarte existe.
      !soin
      []
      Il disparaît avec l'addition. Il t'a quand même fait payer deux pièces.
      !paye 2` }], fin: "Aux abricots. Tu pourrais le jurer." },
  { id: 'montagne', nom: 'La montagne a le hoquet', cat: 'moment', tons: ['drôle', 'mignon'], etapes: [{ fl: 75, obj: 1, sent: "Le sol monte, redescend, et fait « hic ».", t: `
      Tu croyais marcher sur une montagne, mais c'est un Écho. Il est immense, il dort, et il a le hoquet.
      HIC ! Tu décolles d'un mètre et des rochers roulent. Les petits Échos accrochés à ses poils crient à chaque fois.
      ? Le hoquet de la montagne
      = berceuse | Lui chanter la berceuse de ton père | Près de ce qui doit être une oreille
      = peur | Lui faire peur | « BOUH »
      [berceuse]
      Il soupire, et tu dois t'accrocher. Le hoquet ralentit, puis s'arrête. Il sourit en dormant, et ça déplace une colline.
      [peur]
      Il ouvre un œil plus grand que toi. Tu dis « bouh », tout petit. Il réfléchit, il se rendort, et il n'a plus le hoquet. Tu t'assieds, parce que tes jambes ne te portent plus.
      []
      Les petits Échos dégringolent de ses poils pour te remercier. Tu en as dans les cheveux.
      !don eclat 2` }], fin: "Elle dort. Tu as marché sur la pointe des pieds jusqu'au portail." },
  { id: 'anniversaires', nom: 'Quatre anniversaires', cat: 'moment', tons: ['triste', 'souvenir'], etapes: [{ fl: 78, obj: 1, sent: "Quatre chemins. Quatre odeurs de bougie.", t: `
      Il y a un paquet sous chaque arbre, avec de la ficelle et du papier brun. C'est l'écriture de ton père : « Pour tes onze ans. » « Pour tes treize ans. » « Pour tes seize ans. » « Pour le prochain. »
      Il n'avait pas de calendrier. Il a noté la date sur chaque paquet, et il s'est trompé de quelques jours à chaque fois.
      ? Ouvrir un paquet
      = onze | Tes onze ans | Le papier est tout doux
      = treize | Tes treize ans | Il fait un petit bruit
      = seize | Tes seize ans | Il est très léger
      = prochain | Le prochain | Tu n'as pas encore cet âge
      [onze]
      C'est un sifflet en bois. « Pour appeler quand tu te perds. » Tu siffles un bon coup. Ton Écho sursaute, puis il pose la tête sur ton genou.
      [treize]
      Un jeu de billes. Il en manque une. « J'ai joué avec, pardon. J'ai perdu contre un Écho. »
      [seize]
      Une page blanche. « À seize ans, on n'a plus envie qu'on nous dise quoi faire. Alors voilà. »
      [prochain]
      Tu le remets à sa place. Tu l'ouvriras le bon jour. Ça te fait une raison d'avoir un an de plus.
      []
      !piece paquet
      !verite anniversaires
      !don mega 1` }], fin: "Il ne les avait pas oubliés. Aucun." },
  { id: 'tablee', nom: 'La table mise', cat: 'moment', tons: ['attachement', 'triste'], who: 'Petite Aube', skin: 'childactor~4', role: 'elle met la table', etapes: [{ fl: 81, sent: "Un bruit d'assiettes, dans une rue où plus personne n'habite.", t: `
      Une petite fille met la table au milieu de la rue vide. Elle porte à deux mains une soupière où il n'y a rien.
      Petite Aube : Attention, c'est chaud ! Enfin, c'est froid. Mais on fait comme si.
      À chaque assiette qu'elle pose, elle dit le nom de quelqu'un qui habitait là.
      !f tablee
      Petite Aube : Et celle-là, c'est pour toi. Je mets toujours une assiette de plus. Maman disait : on ne sait jamais qui a faim.
      ? La soupe imaginaire
      = soupe | Manger avec elle | Elle souffle sur ta cuillère
      = vraie | Sortir ta vraie nourriture | Il y en a assez pour deux
      [soupe]
      Tu dis que c'est trop salé. Elle croise les bras, puis elle goûte dans le vide. « Ah oui. » Vous rajoutez de l'eau qui n'existe pas.
      [vraie]
      Elle mange très vite, puis très lentement pour que ça dure. Elle met la moitié de côté dans sa serviette, « pour les autres ».
      []
      !coeur
      [douze:sauver]
      Tu ouvres les cages que Vorga avait laissées dans la rue. Vingt-six clés, vingt-six petits bonds. Aube sort vingt-six assiettes.
      []
      !don super 3` }], fin: "Petite Aube met toujours une assiette de plus. Maintenant, elle sait à qui elle est." },
  { id: 'blanche', nom: 'Le lit du fond', cat: 'moment', tons: ['triste', 'attachement'], who: 'Infirmière Blanche', skin: 'florist~9', role: 'Hôpital des Échos', etapes: [{ fl: 84, sent: "Quelqu'un respire au fond du couloir, trop lentement pour quelqu'un qui dort.", t: `
      Infirmière Blanche : Ces Échos-là ne sont pas malades. Leurs dresseurs sont montés, et ils les attendent. Moi, je change les draps et je leur lis le menu. Mais celui du fond, je n'arrive pas à le faire manger.
      Dans le lit du fond, un petit Écho serre un gant d'adulte contre lui.
      Infirmière Blanche : Son dresseur est monté il y a six ans. Le soir, je lui dis que c'est pour demain, et je pose sa gamelle. Il me regarde, et il la repousse vers moi avec son nez.
      ? Le petit Écho du lit du fond
      = emmener | Lui proposer de monter avec toi | Chercher ensemble
      = rester | T'asseoir jusqu'à ce qu'il dorme | Tu as le temps
      [emmener]
      Il regarde le gant, puis la porte. Il descend du lit sur ses pattes qui tremblent, et il emporte le gant.
      !echo * 1
      [rester]
      Il pose la tête sur ta main. Au bout d'un moment il se met à ronfler, et l'infirmière arrête de plier ses draps.
      Infirmière Blanche : Six ans que je ne l'avais pas vu fermer les yeux. Vous lui avez dit quoi ? ...Rien ? J'aurais dû essayer ça.
      !don elixir 1
      []` }], fin: "Le petit Écho du lit du fond dort enfin, avec son gant." },
  { id: 'theatre', nom: "« Aldric », pièce en un acte", cat: 'moment', tons: ['drôle', 'triste'], etapes: [{ fl: 85, obj: 1, sent: "Trois coups de bâton. Un rideau qui coince.", t: `
      !ech pipeau 1 0
      !ech grignon 2 0
      !ech caillouche 3 0
      Trois Échos en costume montent sur scène. L'un porte une écharpe rouge beaucoup trop longue et se prend les pieds dedans. Il joue ton père.
      Le Caillouche joue la Tour, et il la joue très bien. Le Grignon joue la Brume, en agitant un drap et en criant « ouuuh ».
      !sauts
      Le faux Aldric tombe, se relève, salue et retombe. Tu es tout seul dans la salle et tu ris à t'en faire mal au ventre.
      Puis il sort une poupée de chiffon qui tient une lanterne, et tu comprends que c'est toi. Il lui remonte le col et il oublie son texte.
      ? Fin de la pièce
      = applaudir | Applaudir debout | À t'en faire mal aux mains
      = scene | Monter sur scène | Reprendre ton rôle
      [applaudir]
      Ils saluent dix-sept fois. Le Caillouche pleure. Il fait encore la Tour.
      [scene]
      Tu prends la place de la poupée. Le faux Aldric cherche ce qu'il doit faire, puis il te met son écharpe autour du cou. Ce n'était pas prévu dans la pièce.
      []
      !coeurs
      !don lant_argent 1` }], fin: "Dix-sept saluts. Un triomphe." },
  { id: 'maisonvide', nom: 'Le sac de ton père', cat: 'souvenir', tons: ['souvenir', 'triste'], etapes: [{ fl: 87, obj: 1, sent: "Une planche grince. Celle de l'entrée. Elle a toujours grincé.", t: `
      Tu pousses la porte. C'est ta maison, la veille du départ de ton père. Son sac est sur la table, à moitié fait, et tu veux l'aider.
      !f sac
      La maison est vide et le sac a disparu. Dans ta poche, il y a un bouton de sa veste. Il l'avait cherché partout, ce soir-là, et tu lui avais dit que tu ne l'avais pas vu.
      !piece bouton
      !verite sac` }], fin: "Tu avais fait son sac avec lui, la veille. Tu avais six ans et tu étais très fier." },
  { id: 'adieux', nom: 'La Place des Adieux', cat: 'moment', tons: ['triste', 'attachement'], etapes: [{ fl: 88, obj: 1, sent: "Des centaines de petits objets sont posés par terre, bien alignés.", t: `
      Les grimpeurs laissent ici ce qu'ils ne veulent pas porter plus haut. Il y a des boutons, des lettres, une cuillère, et un paquet de biscuits où il en manque deux.
      ? Laisser quelque chose
      = colere | Ta colère contre lui | D'être parti
      = peur | Ta peur de ne pas suffire | Elle prend de la place
      = rien | Rien. Tu gardes tout | C'est à toi
      [colere]
      Tu dis tout haut que tu lui en veux d'être parti. Tu pensais que tu allais crier, et tu l'as dit comme on demande le sel.
      [peur]
      Tu la dis tout haut, accroupi devant la cuillère et les biscuits. Ta voix déraille sur le dernier mot. Tu prends un biscuit, il est mou. Il en manque trois, maintenant.
      [rien]
      Tu remets ton sac sur ton dos, avec tout dedans.
      []
      Un peu plus loin, il y a un gant d'adulte, le gauche. Il ressemble à ceux qu'Ysolde avait tricotés pour ton père. Il disait toujours qu'il perdrait le gauche en premier.
      !soin
      !don mega 1` }], fin: "Tu t'es arrêté à la Place des Adieux, là où les grimpeurs laissent des choses." },
  { id: 'source', nom: 'Ce que la Source garde', cat: 'moment', tons: ['souvenir', 'triste'], etapes: [{ fl: 92, obj: 1, sent: "L'eau éclaire le plafond. En s'approchant, on entend des prénoms.", t: `
      C'est la Source de la Brume. De près, tu vois que ce n'est pas de l'eau. Ce sont des lucioles, si serrées qu'elles coulent.
      !f source
      ? Boire à la Source ?
      = boire | Boire une gorgée | Tout se souvenir, une seconde
      = laisser | Laisser les lucioles tranquilles | Elles ne sont pas à toi
      [boire]
      Pendant une seconde, tu as la faim de quelqu'un, le mal de dos de quelqu'un d'autre, et tu es pressé de rentrer dîner dans une maison que tu ne connais pas. Puis tu redeviens toi, avec ta main mouillée.
      [laisser]
      L'une d'elles se pose sur ton nez et clignote deux fois. Tu éternues.
      []
      !coeurs
      !verite source
      !don lant_aube 1` }], fin: "Tu as vu d'où vient la brume. Elle est faite de lucioles, et il y en a une place vide au milieu." },
  { id: 'braise', nom: 'Braise', cat: 'moment', tons: ['mignon', 'triste', 'souvenir'], etapes: [{ fl: 93, obj: 1, sent: "Tu entends des petites pattes courir dans l'herbe. Une des quatre tape moins fort que les autres.", t: `
      !ech braisille 2 0
      Une Braisille dort en boule dans l'herbe. Elle a une oreille brûlée et une tache blanche sur la patte.
      Tu as vu sa tombe, en bas, avec la gamelle posée dessus. Tu t'approches sans faire de bruit.
      Braise ouvre un œil et te renifle de loin. Tu étais beaucoup plus petit la dernière fois, alors elle hésite.
      ? Braise hésite
      = lit | Tapoter le sol, comme au pied du lit | Elle dormait toujours là
      = nom | Dire son nom | Comme ton père le disait
      [lit]
      !sauts
      Elle traverse l'herbe en trois bonds et s'écrase contre ta jambe. Elle tourne deux fois sur elle-même et se couche sur ton pied gauche, comme avant.
      [nom]
      !sauts
      Ses oreilles se dressent. Elle court, elle dérape et elle te rentre dedans. Elle sent toujours la cheminée.
      []
      !coeurs
      Elle te raccompagne jusqu'au bord du jardin et elle s'assied, comme elle faisait devant la porte, le soir, quand ton père était en retard.
      !piece grelot_braise` }], fin: "Tu as retrouvé Braise au jardin. Elle avait une place au soleil et elle ronflait." },
  { id: 'voixaldric', nom: "Ce qu'Aldric a dit aux autres", cat: 'moment', tons: ['ami du père', 'souvenir'], etapes: [{ fl: 95, obj: 1, sent: "Tu entends ton père discuter, mais ce n'est pas avec toi.", t: `
      Des bouts de conversation sont restés accrochés aux branches, comme du linge. Ils sont tous de lui.
      !f voix
      ? Une dernière phrase bouge dans le vent
      = ecouter | L'écouter | Elle est pour toi
      = garder | La plier et la garder pour plus tard | Il y aura un plus tard
      [ecouter]
      « Si c'est toi qui m'écoutes : je parle de toi à tout le monde. C'est pénible pour eux. Je ne m'arrêterai pas. »
      [garder]
      Tu la gardes dans ta poche sans l'écouter. Elle est tiède.
      []
      !coeurs
      !don elixir 1` }], fin: "Il parlait de toi. Tout le temps. À tout le monde." },
  { id: 'lucioles', nom: 'Le bocal', cat: 'souvenir', tons: ['souvenir', 'mignon'], etapes: [{ fl: 96, obj: 1, sent: "Un bocal vide, dans l'herbe. Le couvercle est percé de petits trous.", t: `
      Tu ramasses le bocal. Il avait percé les trous avec un clou, en se tapant deux fois sur le pouce. Tu avais cinq ans.
      !f lucioles
      Le bocal est vide. Tu le poses dans l'herbe, ouvert, au cas où l'une d'elles voudrait se reposer.
      !piece bocal` }], fin: "Vous en aviez attrapé six, et vous les aviez toutes relâchées avant d'aller dormir." },
  { id: 'retour', nom: 'Ceux du chemin', cat: 'moment', tons: ['attachement', 'passionnant'], etapes: [{ fl: 97, obj: 1, sent: "Des voix, le long du sable. Tu les connais.", t: `
      D'ici, le sable va tout droit jusqu'à la porte du haut. Des gens se sont assis le long du chemin avec des paniers, comme pour une course.
      !f retour
      ? La Porte du Retour
      = monter | Continuer | Tu leur fais signe
      = hesiter | T'asseoir un moment avec eux | Puis continuer
      [monter]
      Ils se lèvent tous. Personne ne sait quoi te crier. Finalement, quelqu'un crie « à ce soir », et tout le monde trouve ça bien.
      [hesiter]
      On te fait une place, on te passe à boire et un bout de fromage. Au bout d'un quart d'heure, c'est toi qui te lèves.
      []
      !coeurs
      !soin
      !don plume 2` }], fin: "Ils sont venus. Tous ceux que tu avais aidés." },
];

// ---------- objets gardés en souvenir (aucun effet en combat)
const PIECES = {
  ruban: ['Le ruban de Gaspard', "Le ruban que Gaspard gardait pour sa première victoire."], bouteille: ['La bouteille des trois', "« Être rentré à l'heure pour le dîner. »"],
  cle_atelier: ["La clé de l'atelier", "« Au-dessus de l'Observatoire, là où rien ne pousse. »"], dessin: ['Le dessin de Milo', 'Deux bonshommes. Le grand a un visage, maintenant.'],
  poire: ['Une poire séchée', "Pour le petit, elle avait dit."], plume_deux: ['La plume et la fleur', 'Attachées ensemble par un brin de mousse.'],
  cles: ['Vingt-six clés', 'Les vingt-six clés des cages de Vorga.'], masque: ["Le sourire d'Aldric", "À l'envers, il a l'air de pleurer."],
  lettre_iris: ["La lettre d'Iris", '« Cher Côme, merci pour la marche. »'], grelot: ['Un grelot de mariage', 'Il sonne juste.'],
  gravure: ['Un éclat de mur', 'Ton nom, gravé par quelqu\'un que tu n\'as jamais vu.'], lettre_armand: ["L'enveloppe d'Armand", 'La lettre de ton père à Armand, dix ans de retard.'],
  graine: ['La graine grise', 'Elle pousse si on lui dit quelque chose de vrai.'], fleur: ['Un pétale turquoise', 'Il a traversé quatre-vingt-dix étages.'],
  montre: ['La petite horloge', 'Le temps de Tamsin, dans ta poche.'], tasse: ['La tasse de Tilio', 'Il reste des grumeaux au fond.'],
  bottes: ['Les bottes de Séraphin', 'Posées au pied du mur des noms.'], pain: ['Un croûton', "Celui que tu voles toujours."],
  soleil: ['Un soleil gravé', "À hauteur d'enfant."], verre: ['La lumière de verre', 'Avec le souffle de ton Écho dedans.'],
  plume_noms: ['La plume des noms', 'Elle écrit encore un peu.'], ecaille: ["L'écaille du Vieux Sillage", 'Large comme un bouclier.'],
  paquet: ['Papier brun et ficelle', 'Il s\'était trompé de trois jours.'], bouton: ['Un bouton de veste', "Tu avais dit que tu l'avais perdu."],
  grelot_braise: ['Le collier de Braise', 'Il sent la cheminée.'], bocal: ['Le bocal percé', 'Pour compter combien il y en a dehors.'],
  cristal: ['Un cristal qui fredonne', 'Quatre notes. Toujours les mêmes.'], invitation: ['Une invitation sans adresse', "« À qui monte pour quelqu'un. » Un sceau que tu ne connais pas."],
  lettre_basile: ["La lettre de l'établi", '« À Basile : ta blague était bonne. »'], photo: ['Une photo à trois', "Aldric, Basile, Séraphin. Le quatrième, c'est un pouce devant l'objectif."],
};
// ---------- ce que tu apprends d'Aldric
const VERITES = {
  trois: "Ils étaient trois amis : Aldric, Basile et Séraphin.", poires: "Enfant, il volait les poires d'Honorine, et elle comptait les branches cassées.",
  armand: "Armand lui a appris à pêcher. Avant de partir, il a écrit à Armand de te laisser te relever tout seul.", puits: "Au puits du vingt-huitième, il a compté jusqu'à trois, au cas où tu compterais avec lui.",
  blague: "Il a ri d'une blague de Basile jusqu'au trente-cinquième étage.", candide: "L'homme qui riait à la fête du cinquantième portait son visage. Ce n'était qu'un masque de Candide.",
  radeau: "Séraphin lui a laissé sa place sur le radeau. Après ça, les grimpeurs entendaient Aldric chanter faux dans les escaliers.", anniversaires: "Il a fêté tes anniversaires, seul, avec quelques jours d'erreur.",
  sac: "Il a trouvé ton doudou au fond de son sac. Il ne l'a jamais enlevé, même quand il a dû laisser la poêle.", source: "Il est entré dans la Source de son plein gré, au milieu des lucioles. Il y a un creux à sa place.",
  mere: "Ysolde est ta mère. C'est elle qui a trouvé ton nom.", atelier: "Il a construit, dans la tour, un jouet pour chaque année où il n'était pas là.",
  chambre: "Après Séraphin, il a passé trois nuits dans une chambre, le sac fait. Il est reparti par l'escalier du haut, avec la cuillère de Séraphin.", grotte: "Il a appris votre berceuse au glacier, pour ne pas être le seul à la connaître.",
};

// ---------- étages secrets : petits lieux sans combat, ouverts par une histoire. fl : étage où la trappe apparaît
const SECRETS = {
  grotte: { nom: 'Étage 23 et demi, la Grotte qui fredonne', fl: 23, bg: 'cavern', music: 'maison', tint: ['#2040a0', .22], stars: true, porte: 'Une fente dans la glace, pleine de lumière.', ind: "La glace du vingt-troisième s'est ouverte.",
    rows: ['TTTTTTTTTTTTTT', 'TT....FF....TT', 'T..~~....~~..T', 'T..~~....~~..T', 'T............T', 'T....F..F....T', 'TT..........TT', 'TTT..==....TTT', 'TTTTTTTTTTTTTT'], at: [5, 7], sortie: [8, 6],
    choses: [['rock', 6, 1, 'Cristaux', `
      Les cristaux fredonnent la berceuse de ton père, avec la petite faute à la fin.
      Il a gravé un mot dans la glace : « J'ai appris notre chanson au glacier. Il la retient mieux que moi. »
      !verite grotte
      !piece cristal
      !don eclat_grand 1`]] },
  guinguette: { nom: 'Étage 34 et demi, la Guinguette des Échos', fl: 34, bg: 'forest', music: 'boutique', tint: ['#ffb050', .14], stars: false, porte: "Il y a une trappe sous la mousse, et de la musique dessous.", ind: "Il y a une trappe sous la mousse du trente-quatrième.",
    rows: ['TTTTTTTTTTTTTTTT', 'TT............TT', 'T..F........F..T', 'T....======....T', 'T....======....T', 'T....======....T', 'T..F........F..T', 'TT............TT', 'TTTTTTTTTTTTTTTT'], at: [7, 7], sortie: [11, 6], mons: [['grignon', 5, 3], ['pipeau', 7, 4], ['flaquette', 9, 3], ['siffloune', 10, 4], ['musaraille', 6, 5]],
    choses: [['rock', 3, 1, 'Comptoir', `
      Un Caillouche tient le bar. Il a un nœud papillon. Il te sert un verre de jus sans te quitter des yeux.
      Au mur, il y a un grand tableau : « DANSEURS DU MOIS ». La Flaquette et la Siffloune sont premières depuis toujours.
      !sauts
      On te tire par la manche. Tu danses. Un Grignon te note : quatre sur dix. C'est sévère, mais juste.
      !soin
      !don elixir 1
      !tenue postboy
      Le Caillouche te donne sa veste de rechange. Elle te va. Tu fais partie de la maison.`]] },
  atelier: { nom: "Étage 58 et demi, l'Atelier d'Aldric", fl: 58, bg: 'cave', music: 'maison', tint: ['#ffb060', .16], stars: true, porte: "Une petite porte derrière un télescope mort. Elle a une serrure.", ind: "La clé de Basile ouvre une porte, près de l'Observatoire.",
    rows: ['TTTTTTTTTTTT', 'TT........TT', 'T..........T', 'T..======..T', 'T..======..T', 'T..........T', 'TT........TT', 'TTTTTTTTTTTT'], at: [5, 6], sortie: [8, 5],
    choses: [['stone', 2, 1, 'Étagère', `
      Dix jouets en bois sont alignés sur une planche : un canard, un bateau, un Écho à trois pattes. Ton père a écrit un âge sous chacun. Six ans, sept ans, huit ans. Il en a fait un par anniversaire manqué.
      Le dernier n'est pas fini. C'est une petite lanterne. Elle s'ouvre. Dedans, il a gravé : « Tu es trop grand pour les jouets. Tant pis. »
      !verite atelier
      !tenue miner`], ['rock', 8, 1, 'Établi', `
      Ses outils sont bien rangés, à côté d'une tasse. Il y a aussi une lettre pliée, avec « À Basile » écrit dessus.
      ? La lettre pour Basile
      = lettre | La prendre pour lui | Sans la lire
      = posee | La laisser ici | C'est lui qui devrait monter
      [lettre]
      !piece lettre_basile
      [posee]
      Tu la redresses un peu, pour qu'on la voie en entrant.
      []
      !piece photo
      Une photo est punaisée au mur. Aldric, Basile et Séraphin rient, et le pouce de quelqu'un cache la moitié du ciel.`]] },
  quai: { nom: 'Étage 68 et demi, le Quai des Oubliés', fl: 68, bg: 'night_plain', music: 'donjon2', tint: ['#102040', .4], stars: true, porte: "Une trappe marquée d'une plume. Ça sent le sel et le papier.", ind: "Ulysse a parlé d'une trappe marquée d'une plume.",
    rows: ['TTTTTTTTTTTTTTTT', 'TT~~~~~~~~~~~~TT', 'T~~~~~~~~~~~~~~T', 'T~~~==~~~~==~~~T', 'T..============T', 'T..============T', 'TT............TT', 'TTTTTTTTTTTTTTTT'], at: [7, 6], sortie: [12, 5],
    choses: [['stone', 2, 5, 'Sacs de courrier', `
      Les sacs sont pleins de lettres sans adresse. « À celui qui m'a tenu la porte. » « À maman, où qu'elle soit. » « À mon Écho, pardon. »
      ? Tu peux en lire une
      = porte | « À celui qui m'a tenu la porte »
      = echo | « À mon Écho, pardon »
      [porte]
      « Vous ne vous en souvenez pas. C'était un mardi. J'allais très mal. Vous avez tenu la porte et vous avez dit "après vous". J'ai pensé : il y a un après. Merci. »
      [echo]
      « Au trentième, je t'ai dit que j'allais chercher de l'eau. J'ai même pris ta gourde, pour faire vrai. Elle est chez moi, à côté de l'évier. Je ne bois pas dedans. »
      Tu la plies avec soin. Ton Écho n'a pas bougé d'à côté de toi.
      []
      !piece invitation
      Au fond du sac, il y a une enveloppe épaisse, sans nom. Tu n'as jamais vu ce sceau de cire. Dessus, on lit : « À qui monte pour quelqu'un. » Le reste est illisible, pour l'instant.
      !don mega 2`]] },
  chambre: { nom: 'Étage 89 et demi, la Chambre des trois nuits', fl: 89, bg: 'cave', music: null, tint: ['#203040', .35], stars: false, porte: "Une pierre descellée, derrière la liste des noms.", ind: "La Veilleuse a laissé une pierre ouverte, derrière la liste.",
    rows: ['TTTTTTTTTTTT', 'TT........TT', 'T..........T', 'T..........T', 'T....FF....T', 'TT........TT', 'TTTTTTTTTTTT'], at: [5, 5], sortie: [8, 4],
    choses: [['stone', 2, 1, 'Mur gravé', `
      Après la mort de Séraphin, ton père a dormi trois nuits ici. Il a gravé une ligne par nuit, au couteau. La dernière est toute de travers.
      « Première nuit. Ce matin, j'ai attendu que Séraphin chante pour me lever. Je me suis levé à midi. »
      « Deuxième nuit. Je redescends demain. J'ai ciré mes bottes, pour l'arrivée. »
      « Troisième nuit. J'ai refait mon sac deux fois. Il y a sa cuillère dedans. Je monte. »
      !verite chambre`], ['rock', 8, 1, 'Paillasse', `
      Tu soulèves une couverture pliée au carré. Dessous, ton père a écrit une quatrième phrase au charbon, toute petite, pour que personne ne la voie.
      « Pardon, {nom}. »
      !point
      Tu t'allonges un moment sur la couverture. Le plafond est plein de petites croix, une par heure sans dormir.
      !soin
      !don eclat_grand 1
      !tenue monk`]] },
};

// ---------- ceux qu'on retrouve au village et à Nocturne. si : condition, t : ce qu'ils disent (une ligne au hasard par visite)
const VOISINS = [
  { map: 'bourg', arc: 'milo', n: 3, who: 'Milo', skin: 'childactor~0', x: 16, y: 15, t: ["Milo : Papa dit que j'ai sauvé la mine. C'est faux mais je l'ai laissé dire.", "Milo : Quand je serai grand, je serai toi. Ou boulanger."] },
  { map: 'bourg', arc: 'milo', n: 3, who: 'Renaud', skin: 'miner~5', x: 18, y: 15, t: ["Renaud : Je rentre tous les soirs, maintenant. Il a voulu que je le mesure contre la porte. Il se met sur la pointe des pieds.", "Renaud : J'ai mis le dessin au mur. Il a ajouté mon visage. Il m'a fait sourire."] },
  { map: 'bourg', arc: 'honorine', n: 3, who: 'Honorine', skin: 'monk~6', x: 20, y: 10, t: ["Honorine : Il ne pleut plus dans ma cuisine. Quelqu'un est venu. Un bon garçon.", "Honorine : Tu veux une poire ? Prends. Non, vole-la, c'est meilleur."] },
  { map: 'bourg', arc: 'tilio2', n: 3, who: 'Tilio', skin: 'tilio', x: 14, y: 11, t: ["Tilio : J'ai compté : tu me dois trois chocolats. Ou l'inverse.", "Tilio : Des fois je rêve encore des bateaux. Je me réveille, je mets mon bandeau, ça passe."] },
  { map: 'nuit', arc: 'gaspard', n: 5, who: 'Gaspard', skin: 'postboy~3', x: 7, y: 14, t: ["Gaspard : Leçon une : tomber. Leçon deux : pareil. Leçon trois, on mange.", "Gaspard : J'ai douze élèves. Ils ont tous perdu ce matin. Je suis si fier."] },
  { map: 'nuit', arc: 'basile', n: 4, who: 'Basile', skin: 'miner~2', x: 11, y: 14, t: ["Basile : Tu connais celle du Veilleur qui s'endort ? Non ? Il ne l'a pas finie non plus. HA !", "Basile : Hier soir, j'ai raconté ton père et le coup de la fontaine. Une dame au fond a ri si fort qu'elle a renversé sa table. Il aurait adoré."] },
  { map: 'nuit', arc: 'lettres', n: 4, who: 'Iris', skin: 'heroine_red', x: 20, y: 13, t: ["Iris : Attention à la marche !", "Iris : Il m'écrit encore. On habite la même maison. Il glisse ça sous la porte de la cuisine."] },
  { map: 'nuit', arc: 'lettres', n: 4, who: 'Côme', skin: 'fisher~2', x: 21, y: 13, t: ["Côme : J'ai trouvé une rime. « Iris » et « feu d'artifice ». Elle préfère tournevis."] },
];
// Échos libres au bord de l'étang (arc de Douze)
const LIBRES = [['caillouche', 8, 12], ['pipeau', 9, 15], ['musaraille', 3, 12]];

// ---------- ce que les gardiens vaincus changent en bas. Une scène courte au premier retour.
const NOUVELLES = {
  10: ["Au village, Ysolde a raccroché une lanterne à sa fenêtre. Ça faisait dix ans qu'il n'y en avait plus une seule dans la rue.", "Lou : C'est vrai que tu as battu un gardien ? Il avait combien de dents ? Tu les as comptées ?"],
  20: ["Deux lanternes de plus, ce soir. Et la brume s'est arrêtée à la rivière, comme avant.", "Vieil Armand : On voit de nouveau l'autre rive ! J'ai ressorti ma grande canne, et figure-toi qu'il y avait un nid dedans."],
  40: ["On a nettoyé la place et sorti des chaises. Jules et Armand ne se parlaient plus depuis l'histoire du seau, et ils jouent aux cartes.", "Troqueuse Maëlle : On a demandé de tes nouvelles trois fois ce matin. J'ai dit que tu allais bien. Dis-moi que tu vas bien."],
  60: ["Il pleut sur Cendrebourg et les lanternes sont restées dehors. Quelqu'un court de l'une à l'autre pour les rallumer.", "Lou : C'est moi. Ysolde dit que si on les laisse allumées, tu sauras où rentrer."],
  70: ["Quelqu'un a repeint le panneau du village. En petit, dessous : « {nom} habite ici. »", "Vieil Armand : Moi ? Non, je n'ai rien peint. Ça, sur ma manche ? C'est du yaourt."],
  80: ["Sept grimpeurs dorment dans la grange. Ils sont redescendus cette nuit, et Ysolde fait la soupe dans la lessiveuse parce que la marmite est trop petite.", "Mira : C'est la première fois que je compte plus de retours que de départs. Je recompte tous les soirs."],
  90: ["Tout le village est dehors, avec des couvertures, et regarde la tour. Elle est presque bleue, ce soir.", "Ysolde : Plus que dix étages. Non, je ne te dis pas de faire attention, tu ne m'écoutes jamais. Tiens, ton écharpe. Je l'ai lavée deux fois, elle sentait le Grignon."],
};
// où flottent les lanternes du village (une par histoire terminée)
const LUMIERES = [[7, 8], [14, 8], [2, 8], [21, 8], [10, 4], [13, 4], [10, 12], [13, 12], [16, 12], [20, 16], [7, 12], [3, 16], [10, 15], [13, 15], [22, 10], [1, 10], [14, 2], [9, 2], [21, 13], [6, 16], [17, 10], [4, 10], [10, 10], [13, 10], [19, 8], [2, 12], [20, 6], [13, 6], [10, 6], [8, 16], [15, 16], [21, 4], [2, 5], [9, 5], [14, 5], [18, 12], [5, 8]];
