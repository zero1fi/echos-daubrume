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
      Gaspard : ...Invainqueur, pardon. Je n'ai jamais gagné. Quarante-deux combats. Mais je le sens bien, celui-là.
      !duel 1 -2
      [gagne]
      Gaspard : Quarante-trois. Bon. Tu as vu, j'ai presque attaqué.
      [perdu]
      Gaspard : J'ai... j'ai gagné ? Non, attends, ton Écho s'est juste assis. Ça ne compte pas. Je suis honnête, moi.
      []
      ? Que dire à Gaspard ?
      = rire | Rire avec lui | Il rit déjà
      = conseil | Lui donner un conseil | « Regarde ton Écho, pas ton adversaire »
      [rire]
      !coeur
      Vous riez tous les deux. Son Écho aussi, un peu trop fort. Gaspard le regarde, vexé.
      [conseil]
      Gaspard : Regarder mon Écho... Attends, je note. Il cherche un crayon. Il n'a pas de crayon. Il note dans sa tête.
      []
      !don potion 2`,
      ap: `Gaspard : Quarante-trois défaites. Tu sais combien de gens abandonnent à la première ? Presque tous. Je suis devant presque tout le monde.` },
    { fl: 18, ind: "Gaspard monte lui aussi. Lentement, et en s'excusant auprès des Échos.", sent: "Un « presque ! » résonne dans le marais.", t: `
      Gaspard est assis dans la boue jusqu'à la taille. Il te fait signe comme si tout allait bien.
      Gaspard : Cinquante-huit. Là, j'ai perdu contre une grenouille. Pas un Écho. Une grenouille.
      [rire]
      Gaspard : Tu te souviens, on avait ri, en bas. C'est le meilleur moment de ma montée, en vrai.
      [conseil]
      Gaspard : J'ai fait comme tu as dit. J'ai regardé mon Écho. Il a peur du noir. Je ne le savais pas. Alors maintenant on dort avec la lampe.
      []
      !duel 2 -1
      [gagne]
      Gaspard : Cinquante-neuf. Mais il a tenu trois tours ! Trois !
      []
      !part
      Il repart en pataugeant. Son Écho lui tient la lanterne.` },
    { fl: 37, ind: "La dernière fois, il marchait vers les hauteurs en tenant sa lampe allumée.", t: `
      Gaspard : Ah, c'est toi. Je redescends.
      Il ne sourit pas. Ça ne lui va pas.
      Gaspard : Soixante-dix-neuf. Un type m'a dit que mon Écho méritait mieux que moi. J'y pense depuis trois étages. Je crois qu'il a raison.
      ? Gaspard veut abandonner
      = reste | « Demande-le-lui, à ton Écho » | Pas à un inconnu
      = descend | « Rentre te reposer » | On peut s'arrêter sans avoir perdu
      [reste]
      Il se tourne vers son Écho. L'Écho prend la lanterne, la lui remet dans la main, et montre l'escalier du haut.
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
      L'Écho charge. Gaspard tombe. Il se relève. Il retombe. Il se relève. À la sixième fois, l'Écho le regarde, perplexe, et s'en va.
      !ech off
      !coeur
      Gaspard : Quatre-vingt-huit... Non. Attends. Il est parti. Ça compte comme quoi, ça ?
      ? Ça compte comme quoi ?
      = victoire | « Une victoire » | Il n'a pas l'air d'y croire
      = mieux | « Mieux qu'une victoire » | Les enfants sont du même avis
      Les enfants lui sautent au cou. Il tombe une septième fois.
      !don super 2` },
    { fl: 66, ind: "Depuis les enfants, on parle d'un dresseur qui ne tombe jamais pour de bon.", sent: "Les épaves chantent. Une voix chante faux par-dessus.", t: `
      Gaspard : Toi ! Tombe bien. Le quatre-vingt-dixième. Pour de vrai. Ne me laisse pas gagner, je le verrais.
      !duel 3 1
      [gagne]
      Gaspard regarde son Écho, par terre, tout content. Il se met à rire.
      Gaspard : Quatre-vingt-dix. Tu sais quoi ? Je n'ai même plus mal. Je vais ouvrir une école. Pour apprendre à tomber.
      [perdu]
      Il ne bouge plus. Son Écho non plus. Ils se regardent.
      Gaspard : On a... On a gagné. Petit, on a GAGNÉ ! Je dois m'asseoir. Non, courir. Non, m'asseoir.
      []
      !piece ruban
      Il détache le ruban de sa veste, celui qu'il gardait pour sa première victoire, et te le donne.
      Gaspard : Garde-le. Je n'en ai plus besoin pour savoir.` },
  ], fin: "Gaspard tient une école à Nocturne. On y apprend d'abord à se relever." },

  { id: 'basile', nom: "Basile, l'ami qui rit", tons: ['ami du père', 'triste', 'drôle'], who: 'Basile', skin: 'miner~2', role: "vieil ami d'Aldric", etapes: [
    { fl: 2, sent: "Un gros rire secoue les feuilles.", t: `
      Basile : HA ! Non mais regarde-moi ça ! Un mioche avec une lanterne plus vieille que lui ! Tu l'as volée à un musée ?
      Il rit tellement qu'il doit se tenir à un arbre. Puis la lumière de ta lanterne passe sur son visage.
      !point
      Il voit l'anse tordue. La rayure sur le verre. Il arrête de rire.
      Basile : Cette rayure. C'est moi qui l'ai faite. En la laissant tomber dans un escalier, le jour de ses vingt ans.
      Il essaie de rire encore une fois. Ça ne sort pas. Il s'assied et il pleure, sans se cacher, comme un enfant.
      ? Basile connaissait ton père
      = assis | S'asseoir à côté de lui | Sans rien dire
      = tendre | Lui tendre la lanterne | Il n'ose pas la prendre
      [assis]
      Vous regardez les arbres un bon moment. Il sent le tabac et la pluie.
      [tendre]
      Il la prend à deux mains, comme un oiseau. Il souffle sur le verre, l'essuie avec sa manche, et te la rend plus propre.
      []
      Basile : On était trois, Aldric, Séraphin et moi. Moi, j'étais le drôle. C'est pratique, d'être le drôle. Personne ne te demande si ça va.
      !verite trois
      !don potion 2`,
      ap: `
      Basile : Tu ris comme lui, tu sais ? La bouche fermée, par le nez. Ça m'énervait.` },
    { fl: 14, ind: "Basile connaît les marais. Il y cherche quelque chose qu'ils avaient caché à trois.", t: `
      Basile : Chut. Écoute. Non, rien, je voulais juste voir si tu m'obéirais. HA !
      Il creuse au pied d'une souche, avec une cuillère. Ça a l'air de durer depuis des heures.
      Basile : On avait enterré une bouteille ici. Pour le jour où on serait vieux et célèbres. Je suis vieux, c'est déjà la moitié.
      !prop purple-potion
      La bouteille est là. Autour du goulot, un papier. Trois écritures.
      « Séraphin : être sage. Basile : être riche. Aldric : être rentré à l'heure pour le dîner. »
      Basile : ...L'imbécile. Il n'a jamais été foutu de rentrer à l'heure.
      ? La bouteille des trois amis
      = boire | La boire à sa santé | Une gorgée chacun, une par terre
      = garder | La garder pour son retour | Basile te regarde longtemps
      [boire]
      C'est infect. Vous toussez tous les deux. Il verse la dernière gorgée dans la mousse. « À l'heure, pour une fois. »
      [garder]
      Basile : Pour son retour. ...Oui. D'accord. Tu es pire que lui.
      Il te la confie, bien enveloppée.
      !piece bouteille
      []
      !pieces 60` },
    { fl: 29, ind: "Il parlait d'une salle gardée, juste avant le Colosse. Il n'y est jamais allé seul.", t: `
      Basile est devant une porte de pierre. Il ne rit pas. Il fait tourner une petite clé entre ses doigts.
      Basile : C'est ici que je me suis arrêté. Aldric a dit : « On continue ? » Et moi j'ai fait une blague. Une bonne. Il a ri. Il a continué sans moi.
      Basile : Dix ans que je la trouve moins drôle.
      ? Basile n'est jamais monté plus haut
      = pardon | « Il ne t'en voulait pas » | Tu en es presque sûr
      = question | « Pourquoi tu ne l'as pas suivi ? » | Il le mérite peut-être
      [pardon]
      Basile : Tu n'en sais rien. ...Merci quand même.
      [question]
      Basile : Parce que j'avais peur. Voilà. Dix ans de blagues pour ne pas dire trois mots.
      []
      Il te met la clé dans la main et referme tes doigts dessus.
      Basile : Son atelier, là-haut. Il m'en avait parlé. « Au-dessus de l'Observatoire, là où rien ne pousse. » Va voir pour moi.
      !piece cle_atelier
      !ouvre atelier
      Basile : Moi, je redescends. Je vais ouvrir un truc à Nocturne. Un endroit où on rit. Passe.` },
    { map: 'nuit', x: 11, y: 14, from: 58, attend: c => c.atelier?.length, ind: "Il a dit qu'il ouvrirait un endroit où l'on rit, à Nocturne. Il voudra savoir pour l'atelier.", t: `
      Basile : Alors ? Tu es monté ? Tu l'as vu, son atelier ?
      [atelier:lettre]
      Tu lui donnes la lettre de l'établi. Il la lit debout, au milieu de la rue. Il la lit deux fois.
      Basile : « À Basile : ta blague était bonne. J'ai ri jusqu'au trente-cinq. » ...
      Il rit. Et il pleure. Les deux en même temps, et cette fois ça sort bien.
      [atelier:posee]
      Tu lui racontes l'établi, les jouets, et la lettre avec son nom dessus. Tu l'as laissée là-haut.
      Basile : ...C'est à moi d'y aller, c'est ça ? Soixante étages. À mon âge. Il cherche déjà ses bottes. HA ! L'imbécile, il m'a eu.
      []
      [garder]
      Basile : Et la bouteille ? Tu l'as toujours ? Garde-la. Je veux être là quand on l'ouvrira.
      []
      !don mega 1
      !verite blague` },
  ], fin: "Basile rit de nouveau, à Nocturne. Il raconte Aldric à ceux qui ne l'ont pas connu." },

  { id: 'milo', nom: 'Milo veut être grand', tons: ['mignon', 'attachement'], who: 'Milo', skin: 'childactor~0', role: 'neuf ans et demi', etapes: [
    { fl: 3, sent: "Une toute petite lanterne s'agite entre les troncs.", t: `
      Un garçon essaie de capturer une souche. Il lui parle très gentiment.
      Milo : Elle ne bouge pas mais je crois qu'elle m'aime bien. Je m'appelle Milo. J'ai neuf ans et DEMI.
      Milo : Mon papa travaille dans les grottes, au vingt et unième. Il ne rentre plus trop. Si je lui ramène un Écho énorme, il sera obligé de me regarder.
      ? Milo veut monter
      = plume | Lui donner une plume brillante | « C'est un trophée, montre-lui ça »
      = village | Le renvoyer au village | Il est trop petit pour la tour
      [plume]
      !coeur
      Milo : Elle est énorme ! Enfin, elle vient d'un truc énorme ! Merci ! Je te la rendrai quand je serai célèbre !
      [village]
      Milo : Tu parles comme les grands. D'accord. Je descends.
      Il descend. Il se retourne trois fois. Il ne descend pas du tout, en fait.
      []
      !don lanterne 2`,
      ap: `
      Milo : La souche m'a mordu. Enfin, une écharde. Mais c'est pareil.` },
    { fl: 17, ind: "Milo n'est pas rentré au village. Ça, tu en mettrais ta main au feu.", sent: "Une petite voix compte jusqu'à cent pour ne pas pleurer.", t: `
      Milo est perché dans un arbre. En bas, une dizaine d'yeux rouges attendent.
      Milo : Quatre-vingt-sept, quatre-vingt-huit... Ah ! Salut ! Je... je les surveille ! Ils sont pris au piège !
      ? Comment le faire descendre ?
      = sauter | « Saute, je t'attrape » | Il ferme les yeux
      = grimper | Grimper le chercher | L'écorce te déchire les mains
      [sauter]
      Il saute sans hésiter une seconde. Vous roulez tous les deux dans les feuilles. Les yeux rouges s'enfuient, choqués.
      [grimper]
      Tu redescends avec lui sur le dos. Il te serre si fort que tu respires à moitié.
      []
      Milo : J'ai pas eu peur. J'ai eu un peu peur. Tu le dis pas à mon papa ?
      !piece dessin
      Il te donne un dessin froissé. Deux bonshommes qui se tiennent la main. Le grand n'a pas de visage. « Je m'en souvenais plus bien », il dit.
      !part` },
    { fl: 21, ind: "Son père, Renaud, creuse dans les premières grottes. Milo y est sûrement déjà.", gens: [['Renaud', 'miner~5', 1, 0]], t: `
      Un mineur frappe la roche. Milo est derrière lui depuis un moment. Il n'ose pas parler. L'homme ne s'est pas retourné.
      Renaud : Si c'est pour la paie, revenez demain.
      ? Renaud ne voit pas son fils
      = verite | « Il est monté seul, pour vous » | Vingt et un étages
      = dessin | Montrer le dessin | Le bonhomme sans visage
      [verite]
      La pioche s'arrête. Renaud se retourne, très lentement, comme si quelque chose allait se casser.
      [dessin]
      Renaud prend le papier avec ses mains noires. Il regarde le grand bonhomme. L'endroit où il devrait y avoir un visage.
      []
      Renaud : ...Milo. Tu as grandi. Quand est-ce que tu as grandi ?
      !coeur
      Milo : J'ai neuf ans et demi. J'ai pas eu d'Écho énorme. J'ai essayé.
      Renaud : Je croyais que je travaillais pour toi. Viens là. Viens là, mon grand.
      La pioche reste par terre. Ils descendent tous les deux, et Milo raconte la souche, l'arbre, et les yeux rouges. Il y en avait cent, maintenant.
      !don eclat 1
      !part` },
  ], fin: "Milo et Renaud sont rentrés à Cendrebourg. Le bonhomme du dessin a un visage, maintenant." },

  { id: 'honorine', nom: "Honorine t'appelle Aldric", tons: ['triste', 'souvenir'], who: 'Honorine', skin: 'monk~6', role: 'vieille dame', etapes: [
    { fl: 4, sent: "Une vieille voix appelle : « Aldric ? C'est toi, Aldric ? »", t: `
      Honorine : Aldric ! Ah, te voilà enfin. Tu es en retard. Tu avais promis pour mon toit.
      Elle te prend les deux mains. Les siennes sont glacées. Elle te regarde comme quelqu'un qu'on a attendu longtemps.
      ? Honorine te prend pour ton père
      = jouer | « Je m'en occupe, promis » | Elle a l'air si heureuse
      = vrai | « Je suis son enfant » | Ça lui fera peut-être mal
      [jouer]
      !coeur
      Honorine : Tu dis toujours ça. Et tu le fais toujours. Tiens, mange, tu es maigre.
      [vrai]
      Son sourire reste là, mais ses yeux cherchent. Longtemps.
      Honorine : Son enfant... Oui. Il a un enfant. Il m'a montré une dent. Une dent de lait, dans un mouchoir. Il était si fier.
      []
      Elle te donne une poire. Puis une deuxième, « pour le petit ».
      !don baie_pv 2`,
      ap: `
      Honorine : Il va pleuvoir. Mon toit n'aime pas la pluie. Aldric va venir.` },
    { fl: 32, ind: "Une vieille dame a de bonnes jambes, finalement. On l'a vue dans le canyon, un panier au bras.", t: `
      Honorine : Tu n'es pas Aldric.
      Elle a dit ça très calmement, en épluchant une poire.
      Honorine : Il avait une cicatrice, là. Il était tombé de mon poirier. Il volait mes poires, à sept ans. Je le laissais faire. Je comptais les branches cassées.
      [jouer]
      Honorine : Tu as fait semblant, l'autre fois. C'était gentil. Ça m'a fait une bonne journée. On n'en a plus tant.
      [vrai]
      Honorine : Tu me l'avais dit, n'est-ce pas ? Je l'ai su, et après je ne l'ai plus su. C'est comme ça, maintenant.
      []
      Honorine : Quand il a eu sa lanterne, il est venu me la montrer avant tout le monde. Même avant sa mère. Ne le dis à personne.
      !verite poires
      !don super 2
      !part` },
    { fl: 61, ind: "Elle oublie de plus en plus. Elle monte quand même, comme si quelqu'un l'attendait plus haut.", sent: "Quelqu'un chante une chanson pour endormir les enfants. Il en manque la moitié.", t: `
      Honorine est assise au bord de l'eau noire. Son panier est vide. Elle ne te voit pas tout de suite.
      Honorine : Aldric ? ...Je savais que tu viendrais. Je voulais te dire quelque chose avant de ne plus savoir quoi.
      ? Elle attend Aldric
      = etre | Être Aldric, une dernière fois | « Je suis là, Honorine »
      = soi | Rester toi, et lui tenir la main | « Il n'est pas là. Moi oui »
      [etre]
      Honorine : Tu as été un bon garçon. Même avec les poires. Surtout avec les poires. Voilà. C'était ça.
      Elle soupire, comme quand on pose un sac trop lourd.
      [soi]
      Honorine : Ah. Le petit. ...Tu as sa façon de rester, même quand c'est difficile. Alors je te le dis à toi. Il a été un bon garçon. Toi aussi.
      []
      !coeur
      Tu la raccompagnes jusqu'au portail. Elle descend en fredonnant. Elle a retrouvé la fin de la chanson.
      !piece poire
      !don mega 1
      !part` },
  ], fin: "Honorine vit au village. Son toit ne fuit plus. Elle ne sait plus toujours pourquoi elle te sourit, mais elle te sourit." },

  { id: 'amoureux', nom: 'Un étage entre eux', tons: ['amour', 'mignon'], who: '', role: 'deux Échos', etapes: [
    { fl: 5, sent: "Un Écho soupire. Très fort. Exprès.", t: `
      !ech flaquette 1 0
      Une Flaquette est plantée devant l'escalier. Elle a une fleur dans la bouche. Elle regarde le plafond avec un amour immense.
      !point
      Elle fait un bond vers les marches. La brume la repousse. Elle refait un bond. La brume la repousse. Elle a l'air d'avoir fait ça toute la journée.
      Au-dessus, très loin, quelque chose répond. Un petit sifflement. La Flaquette devient toute rouge.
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
      Tu lui tends la fleur. Elle la sent. Elle la re-sent. Puis elle se met à tourner sur elle-même en sifflant si fort que des feuilles tombent.
      Elle s'arrache une plume, la plus belle, et te la glisse dans le sac. Tu redescends la porter. Tu remontes. Tu as mal aux jambes.
      [lanterne]
      Tu ouvres la lanterne. La Flaquette sort, voit la Siffloune, oublie comment on marche, et tombe sur le nez.
      !ech flaquette 2 0
      !coeurs
      La Siffloune pose une aile sur elle. Elles ne bougent plus. Tu regardes ailleurs, par politesse.
      []
      !coeurs
      Derrière toi, la brume de l'escalier s'amincit. Comme si elle avait honte.
      !don baie_def 1` },
    { fl: 34, ind: "On ne sait pas où deux Échos amoureux partent vivre. Dans un endroit doux, sûrement.", t: `
      !ech flaquette 1 0
      !ech siffloune 2 0
      Elles sont là. Ensemble. La Flaquette a grossi. La Siffloune a l'air très fatiguée et très contente.
      !ech pipeau 1 1
      Entre elles, quelque chose de minuscule essaie de siffler et fait des bulles.
      !coeurs
      Le petit te regarde, regarde ses parents, et vient s'asseoir sur ton pied. Il a décidé que c'était sa maison.
      ? Le petit est sur ton pied
      = bouger | Rester là un moment | Personne ne t'attend avant ce soir
      = chanson | Lui siffler quelque chose | Faux, mais avec le cœur
      [bouger]
      Il s'endort. Tu ne sens plus ta jambe. Ça vaut le coup.
      [chanson]
      Il essaie de t'imiter. Une bulle monte, éclate, et fait exactement ta note.
      []
      La Flaquette gratte la mousse. Dessous, il y a une trappe. De la musique en sort.
      !ouvre guinguette
      !piece plume_deux` },
  ], fin: "La Flaquette et la Siffloune n'ont plus d'étage entre elles. Le petit siffle déjà mieux que toi." },

  { id: 'douze', nom: 'Numéro Douze', tons: ['triste', 'passionnant'], who: 'Vorga', skin: 'knight~3', role: "marchande d'Échos", etapes: [
    { fl: 13, sent: "Un bruit de chaîne. Puis plus rien.", t: `
      !ech caillouche 1 0
      Un Écho tire une charrette deux fois plus lourde que lui. Une chaîne au cou, un numéro peint sur le dos. 12.
      Vorga : Regarde, ne touche pas. Le Douze est solide. Il porte, il ne pleure pas, il ne mange presque rien. Cent cinquante pièces et il est à toi.
      !point
      Le Douze garde la tête baissée. Il ne te regarde pas. Il a arrêté de regarder les gens.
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
      La chaîne tombe. Le Douze ne bouge pas. Il ne comprend pas. Tu t'éloignes de trois pas. Il fait un pas. Il regarde son cou. Il en fait un autre.
      !sauts
      Puis il court. Droit devant, n'importe où, juste pour voir si on a le droit.
      [partir]
      La charrette grince longtemps derrière toi. Tu entends encore la chaîne à l'étage d'après.
      []
      !ech off
      !part` },
    { fl: 33, si: c => c.douze?.some(k => k !== 'partir'), ind: "Un Écho sans chaîne court quelque part au-dessus des grottes.", t: `
      !ech caillouche 1 0
      Le Douze. Il n'a plus de numéro : il s'est frotté contre un rocher jusqu'à ce que ça parte. Il reste une trace plus claire.
      !ech pipeau 2 1
      !ech musaraille 0 1
      Il n'est pas seul. Derrière lui, des petits, avec des marques de chaîne eux aussi. Il est retourné les chercher.
      Il se plante devant toi et attend. Tu crois comprendre. Il n'a pas de nom.
      ? Lui donner un nom
      = Roc | Roc | Parce qu'il tient
      = Libre | Libre | Parce qu'il l'est
      = Aldo | Aldo | Un peu comme ton père
      !coeurs
      Il le répète dans sa tête. Ça se voit. Il gonfle la poitrine, et tous les petits derrière lui gonflent la poitrine.
      !don plume 1` },
    { fl: 79, ind: "Vorga continue son commerce, plus haut. Il paraît que les affaires vont mal.", sent: "Une femme crie au bord de la faille. Elle appelle à l'aide, et elle déteste ça.", t: `
      Vorga est suspendue au-dessus du vide, accrochée à une de ses propres chaînes. Elle te reconnaît.
      Vorga : ...Toi. Évidemment. Vas-y, dis-le. Dis que je l'ai cherché.
      [!partir]
      !ech caillouche 1 0
      Un Écho sort de la brume. Celui qui n'a plus de numéro. Il regarde la chaîne. Il regarde Vorga. Puis il te regarde, toi.
      []
      ? Vorga va tomber
      = sauver | La remonter | Elle est lourde
      = chaine | Regarder la chaîne glisser | Maillon après maillon
      [sauver]
      [sauver&!partir]
      Il prend la chaîne entre ses dents et tire avec toi. C'est lui qui tire le plus fort.
      [sauver]
      Vorga reste à quatre pattes un long moment. Elle ne dit pas merci. Elle enlève toutes les clés de sa ceinture et les pose devant toi.
      Vorga : Il y en a vingt-six. Les cages sont au quatre-vingt-unième. Dépêche-toi, avant que je change d'avis.
      !piece cles
      !don plume 2
      [chaine]
      Tu ne fais rien. C'est facile, de ne rien faire. Au dernier maillon, elle attrape un rocher, et remonte seule, les mains en sang.
      Vorga : On se ressemble, en fait. Elle part sans se retourner. Tu aurais préféré qu'elle crie.
      []
      !ech off
      !part` },
  ], fin: "Les cages sont ouvertes. Certains Échos sont restés au bord de l'étang du village. Personne ne leur a donné de numéro." },

  { id: 'candide', nom: 'Monsieur Candide', tons: ['malaisant'], who: 'Monsieur Candide', skin: 'magician~9', role: 'si gentil', etapes: [
    { fl: 15, sent: "Une odeur de gâteau. Au milieu d'un cimetière.", t: `
      Monsieur Candide : Oh, quelle joie ! Un visage ! Assieds-toi. Prends un gâteau. Prends-en deux. Je les ai faits pour toi.
      Il sourit très grand. Les gâteaux sont tièdes. Il n'y a pas de four, ici.
      ? Les gâteaux de Monsieur Candide
      = manger | Manger un gâteau | Il te regarde mâcher
      = poche | Le mettre dans ta poche | « Pour plus tard, quelle bonne idée »
      [manger]
      C'est délicieux. Exactement le goût de ceux de ton enfance. Exactement.
      [poche]
      Monsieur Candide : Tu as raison. Il faut toujours garder quelque chose pour plus tard.
      []
      Monsieur Candide : Tu montes voir ton père. C'est beau. Reviens me voir, hein ? Tout le monde revient me voir.
      Tu ne lui as pas parlé de ton père.
      !don super 1`,
      ap: `
      Monsieur Candide : Encore toi ! Quelle joie ! Assieds-toi. Je viens de les sortir du four.` },
    { fl: 42, ind: "Il a dit que tout le monde revenait le voir. On sentira sûrement les gâteaux avant.", t: `
      Monsieur Candide : Quelle joie ! Un visage ! Assieds-toi. Prends un gâteau. Prends-en deux. Je les ai faits pour toi.
      Les mêmes mots. Au même endroit de la phrase, la même petite toux.
      Il a mis une table. Deux tasses. Une troisième, plus petite, avec ton prénom dessus.
      ? La troisième tasse
      = demander | « Pour qui, la petite ? » | Son sourire ne bouge pas
      = boire | Boire sans rien dire | Elle est encore tiède
      [demander]
      Monsieur Candide : Pour toi. Quand tu étais plus petit. Je savais que tu viendrais. J'ai toujours su.
      [boire]
      Du lait au miel. Comme ta mère le faisait. Tu reposes la tasse un peu trop vite.
      []
      Ton Écho de tête s'est mis entre lui et toi. Il ne grogne pas. Il tremble.
      !don mega 1
      !part` },
    { fl: 53, ind: "Après la fête du cinquantième, tu n'as plus très envie de sourires.", sent: "Une odeur de gâteau. Tu accélères sans savoir pourquoi.", t: `
      !gris
      Monsieur Candide : C'était une belle fête, n'est-ce pas ?
      Il est assis à l'envers, au plafond. Son sourire, lui, est à l'endroit.
      Monsieur Candide : Les lampions. La musique. Ton père qui riait. Ysolde qui dansait. J'avais tout préparé. Tu étais si heureux. Pourquoi tu es parti ?
      ? C'était lui
      = colere | « C'était un mensonge » | Ta voix tremble
      = doute | « ...On peut y retourner ? » | Tu ne voulais pas le dire
      [colere]
      Monsieur Candide : Un mensonge. Oui. Le plus gentil que j'aie. Tu préfères la pluie ? Regarde dehors. Il pleut. Tu l'as choisie.
      [doute]
      Monsieur Candide : Bien sûr. Quand tu veux. Il suffit de ne plus monter. C'est tout. C'est tellement facile.
      Tu sens ta main se tendre. Ton Écho la mord, pas fort. Tu la reprends.
      []
      Pour la première fois, sa bouche se ferme. Derrière, il n'y a rien. Pas de dents, pas de langue. De la brume.
      !verite candide
      !part` },
    { fl: 82, ind: "Il tient sûrement boutique quelque part. Il a tellement de choses gentilles à donner.", t: `
      Au fond du Marché des Ombres, un étal de masques. Des sourires. Des dizaines. Tu en reconnais un : celui de ton père, à la fête.
      Monsieur Candide : Je ne veux de mal à personne. Les gens pleurent, je n'aime pas ça. Alors je leur mets quelque chose sur la figure.
      Sa voix n'a plus la petite toux. Elle a l'air d'un enfant.
      Monsieur Candide : On m'a fait pour consoler. Personne ne m'a dit quand m'arrêter.
      ? Que faire de Monsieur Candide ?
      = consoler | T'asseoir et le laisser être triste | Il ne sait pas comment on fait
      = briser | Casser les masques | Un par un
      [consoler]
      Il enlève son sourire. Dessous, une petite brume toute ronde, qui tremble. Elle fait un drôle de bruit. Elle apprend.
      !coeur
      Elle reste contre toi un moment. Puis elle te rend le masque de ton père. À l'envers, il a l'air de pleurer.
      [briser]
      Ils se cassent comme des coquilles d'œuf. À chaque fois, quelqu'un, quelque part dans la tour, se met à pleurer. Et à respirer.
      Monsieur Candide : ...Je n'ai plus rien à te donner, alors.
      Il a l'air soulagé.
      []
      !piece masque
      !don elixir 1
      !part` },
  ], fin: "L'étal est vide. Les gens de la tour pleurent un peu plus, et dorment beaucoup mieux." },

  { id: 'lettres', nom: 'Les lettres d\'Iris', tons: ['amour', 'drôle'], who: 'Iris', skin: 'heroine_red', role: 'sonneuse de cloches', etapes: [
    { fl: 16, sent: "Une cloche sonne à côté du rythme. Elle recommence. Encore à côté.", t: `
      Iris : Ah non, pas maintenant, je rate tout. Enfin si. Tu montes ? Tu peux porter quelque chose ?
      Elle te tend une lettre. Elle la reprend. Elle te la tend.
      Iris : C'est pour Côme. Il répare les forges, au vingt-sixième. On s'est parlé une fois, quatre minutes. Il a dit « attention à la marche ». Depuis je rate mes cloches.
      ? La lettre d'Iris
      = fermee | La porter sans l'ouvrir | Elle a collé le cachet trois fois
      = lue | L'ouvrir un peu plus loin | Juste pour voir
      [lue]
      « Cher Côme, merci pour la marche. » C'est tout. Au dos, dix-sept brouillons barrés.
      []
      !piece lettre_iris
      Iris : Si jamais il rit, ne me le dis pas. S'il sourit, dis-le-moi. Tu vois la différence, hein ?`,
      ap: `
      Iris : Vingt-sixième. Les forges. Il a un tablier trop grand. Enfin, je crois. Je n'ai pas fait attention.` },
    { fl: 26, ind: "Côme répare les forges du vingt-sixième. Attention à la marche.", gens: [['Côme', 'fisher~2', 0, 0]], solo: 'Côme', t: `
      Côme : Attention à la...
      Tu trébuches sur la marche.
      Côme : Voilà. Tout le monde. Sauf une personne, une fois. Elle l'a vue toute seule après, elle s'est retournée, et elle a ri.
      Tu lui donnes la lettre. Il la lit. Il s'assied sur l'enclume. L'enclume est chaude. Il se relève d'un coup.
      [lue]
      Côme : Le cachet est ouvert. ...Tu l'as lue. Bon. Tu aurais fait quoi, toi, à ma place ?
      []
      ? Côme ne sait pas quoi répondre
      = simple | « Dis-lui la vérité » | Même courte
      = poeme | « Écris-lui un poème » | Il rougit déjà
      [simple]
      Il écrit un mot. Un seul. Il plie la feuille en quatre comme si elle pouvait s'envoler.
      [poeme]
      Il fait rimer « Iris » avec « cicatrice ». Puis avec « tournevis ». Il garde tournevis.
      []
      Il a souri. Pas ri. Tu fais la différence.
      !part` },
    { fl: 36, ind: "Iris suit l'orage, à cause des cloches. Elle attend une réponse en faisant semblant que non.", t: `
      La foudre tombe sur une cloche. Iris lui crie dessus.
      Iris : Alors ? Il a ri ? Ne me dis rien. Dis-le-moi.
      Tu lui donnes la réponse de Côme.
      [simple]
      Elle lit le mot. « Reviens. » Elle le lit comme s'il y en avait dix pages.
      [poeme]
      Elle lit. Elle s'arrête sur tournevis. Elle éclate de rire, puis elle se met à pleurer en riant.
      []
      !coeur
      Iris : Bon. Voilà. Je redescends de dix étages pour un monsieur avec un tablier. Si ça se passe mal, c'est ta faute. Si ça se passe bien aussi.
      Elle sonne sa cloche une dernière fois. Juste. Pile dans le temps.
      !pieces 200
      !part` },
    { map: 'nuit', x: 20, y: 13, from: 40, ind: "Deux personnes qui ratent les marches ont dû se retrouver dans une ville calme. Nocturne, peut-être.", gens: [['Côme', 'fisher~2', 1, 0]], t: `
      Iris : Le voilà, le facteur ! Côme, c'est grâce à... Attention à la marche !
      Côme tombe. Il a un costume. Il y a des lampions, une table, et un gâteau qui penche.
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
      Tu t'approches du mur de fer. Trois coups. Tu réponds par trois coups. Un silence.
      ??? : ...Il y a quelqu'un ? Pour de vrai ? Dis quelque chose. N'importe quoi.
      ? Dire n'importe quoi
      = nom | Dire ton nom | Lentement
      = blague | Raconter une blague nulle | « C'est un Écho qui entre dans un café... »
      [nom]
      ??? : {nom}. {nom}. Attends, je le grave. Moi c'est Sacha.
      [blague]
      Un silence. Puis un rire, étouffé, de l'autre côté. « C'est nul. Encore. Moi c'est Sacha. »
      []
      Sacha : Je suis dans le labyrinthe depuis... je ne sais pas. Il n'y a pas de porte de mon côté. Mais il y a un escalier. Alors je monte.
      Sacha : On fait la course ? Si tu entends trois coups, plus haut, c'est moi. Ne m'oublie pas, d'accord ? C'est facile, d'oublier une voix.
      !don ether 1` },
    { fl: 57, cache: 1, ind: "Trois coups contre un mur. Si tu les entends, réponds.", sent: "Trois coups. Derrière une porte. Ou toutes les portes.", t: `
      Des portes partout. Derrière l'une d'elles, trois coups.
      Sacha : {nom} ! C'est toi ? Dis-moi que c'est toi !
      [blague]
      Sacha : La blague ! Je l'ai racontée à un Écho. Il n'a pas ri. Personne n'a d'humour, de mon côté.
      [nom]
      Sacha : J'ai gravé ton nom sur chaque mur, tu sais. Ça me fait une compagnie. Ça te va bien, en rouge.
      []
      Tu poses la main sur la poignée. Elle est glacée.
      Sacha : Attends. J'ai peur d'ouvrir. Si c'est encore un miroir... Je préfère une voix à un miroir.
      ? La porte
      = ouvrir | Ouvrir | Il faut savoir
      = attendre | Laisser fermé et glisser quelque chose dessous | Un bout de ton écharpe
      [ouvrir]
      Un mur. Juste un mur. Et au milieu, gravé à la main, ton nom. La pierre est encore chaude.
      Sacha, déjà loin : Alors ? C'était moi ? Continue ! On est presque au même étage !
      [attendre]
      Quelque chose tire doucement le tissu de l'autre côté. Un petit « oh ». Puis un papier sort sous la porte : un dessin de toi. Pas ressemblant du tout.
      []
      !piece gravure` },
    { fl: 98, cache: 1, ind: "Plus haut que tout le monde, quelqu'un frappe peut-être encore trois coups.", sent: "Trois coups. Pas sur un mur, cette fois. Sur du bois. Un feu craque.", t: `
      Un feu de camp. Quelqu'un est assis dos à toi et frappe trois coups sur une bûche, sans y croire.
      Tu réponds. Trois coups.
      !montre
      !excl
      Sacha se retourne. Tu n'avais jamais imaginé son visage. Sacha non plus, le tien.
      Sacha : ...Tu es plus petit que ta voix.
      [ouvrir]
      Sacha : J'ai recopié ton nom trois cents fois. Et là je ne sais plus quoi dire.
      [attendre]
      Le bout d'écharpe est noué autour de son poignet.
      []
      !coeur
      Vous restez là jusqu'à ce que le feu baisse. Vous parlez peu. Vous avez déjà tout dit, à travers un mur.
      Sacha : Demain tu passes la dernière porte. Moi je reste ici, je garde le feu. Si tu redescends, fais trois coups. N'importe où.
      !don elixir 1
      !soin` },
  ], fin: "Sacha garde un feu au quatre-vingt-dix-huitième. Trois coups, et quelqu'un répond." },

  { id: 'ulysse', nom: 'Le facteur Ulysse', tons: ['drôle', 'mignon'], who: 'Facteur Ulysse', skin: 'postboy~6', role: 'poste aérienne', etapes: [
    { fl: 31, sent: "Des enveloppes tombent du ciel. Suivies d'un juron.", t: `
      Facteur Ulysse : Attention en dessous ! ...Trop tard. Bon, rien de cassé ? Parfait. Signe là.
      Un homme pend à l'envers sous un grand Écho à plumes. L'Écho regarde ailleurs, comme s'il ne le connaissait pas.
      Facteur Ulysse : La poste de la tour. On livre partout, sauf où on tombe. J'ai du courrier pour Cendrebourg, mais Gertrude refuse de descendre sous le trentième. Elle a le vertige. Vers le bas.
      ? Le courrier de Cendrebourg
      = prendre | Prendre la lettre | Elle date d'il y a onze ans
      = gertrude | Parler à Gertrude | Entre gens sérieux
      [gertrude]
      Tu expliques la situation à Gertrude. Elle réfléchit. Elle te crache la lettre sur les genoux. C'est un oui.
      []
      Sur l'enveloppe, une écriture que tu connais, et un nom : Armand.
      !piece lettre_armand
      !part` },
    { map: 'bourg', x: 19, y: 13, from: 31, ind: "Une lettre vieille de onze ans attend le vieil Armand, au village.", solo: 'Vieil Armand', muet: 1, t: `
      Tu donnes l'enveloppe au vieil Armand. Il la tourne dans tous les sens. Il n'a plus ses lunettes. Il te la rend.
      Vieil Armand : Lis, toi.
      « Armand. Je pars demain, je n'ai pas osé te le dire en face. Tu m'as appris à pêcher et à me taire. Le premier m'a nourri, le second m'a sauvé. Veille un peu sur le petit. A. »
      Il ne dit rien pendant un moment. Il regarde l'étang.
      Vieil Armand : Onze ans. Et moi qui lui en voulais d'être parti sans un mot.
      Vieil Armand : J'ai veillé, tu sais. De loin. Tu tombais beaucoup. Je toussais pour que tu ne pleures pas tout de suite.
      !verite armand
      !pieces 150` },
    { fl: 68, ind: "Gertrude vole plus haut que tout le monde. Ulysse est dessous, probablement.", t: `
      Facteur Ulysse : Ah, mon meilleur employé ! Mon seul employé ! La lettre est arrivée ? Il a pleuré ? C'est bon signe, quand ils pleurent.
      Gertrude te renifle et te pose la tête sur l'épaule. Elle pèse autant qu'une armoire.
      Facteur Ulysse : Elle t'aime bien. Elle ne m'a jamais fait ça. Dix ans. Bon. Monte, on te dépose près du portail. Cadeau de la maison.
      ? Voler avec Gertrude
      = voler | Monter sur son dos | Tu gardes les yeux ouverts
      = plustard | Continuer à pied | Ulysse est vexé, Gertrude aussi
      [voler]
      !noir
      !raccourci
      Les îles passent sous tes pieds comme des miettes. Tu cries. De joie, surtout. Tu atterris dans un buisson, le sourire plein de feuilles.
      [plustard]
      Facteur Ulysse : Comme tu veux. Tiens, prends au moins ça, c'est tombé d'un colis. Je ne dirai rien si tu ne dis rien.
      !don mega 2
      []
      !ouvre quai
      Facteur Ulysse : Ah, et il y a du courrier sans adresse, au Quai des Oubliés. Un peu plus haut, la trappe marquée d'une plume. Si tu as le cœur solide.` },
  ], fin: "Le courrier arrive, maintenant. En retard, mouillé, et un peu mâché. Mais il arrive." },

  { id: 'graine', nom: 'La graine qui écoute', tons: ['mignon', 'souvenir'], who: 'Botaniste Paul', skin: 'florist~5', role: 'herboriste', etapes: [
    { fl: 43, sent: "Quelqu'un parle tout bas à des plantes. Les plantes ont l'air de s'ennuyer.", t: `
      Botaniste Paul : Ne marche pas là. Ni là. Là non plus. Voilà, sur un pied, parfait, ne bouge plus.
      Il te montre une graine grise au creux de sa main.
      Botaniste Paul : Elle pousse seulement si on lui dit quelque chose de vrai. J'ai tout essayé. « Tu es jolie » : rien. « J'ai cinquante ans » : une feuille, puis elle est morte. J'en ai cinquante-six.
      ? Dire quelque chose de vrai à la graine
      = manque | « Mon père me manque » | Tu ne l'avais jamais dit tout haut
      = peur | « J'ai peur de le trouver » | Et de ne pas le trouver
      = envie | « Parfois, j'ai envie de rentrer » | Et de ne plus y penser
      La graine s'ouvre. Juste un peu. Une lueur turquoise, minuscule, comme une luciole qui se réveille.
      Botaniste Paul : ...Oh. Plante-la chez toi. Pas ici. Ici tout finit par mordre.
      !piece graine
      !part` },
    { map: 'bourg', x: 9, y: 11, from: 43, obj: 1, ind: "La graine est chaude dans ta poche. Elle voudrait de la terre de Cendrebourg.", t: `
      Un carré de terre meuble, près du chemin. La graine remue dans ta poche.
      Tu creuses avec les doigts. Tu la poses. Tu répètes ce que tu lui avais dit, pour qu'elle ne se sente pas perdue.
      Lou : Tu parles à la terre ?
      Lou s'accroupit à côté de toi, sérieuse comme un docteur.
      Lou : Je lui dirai un truc vrai tous les soirs. Le premier, c'est que j'ai cassé la tasse d'Ysolde. Chut.
      !coeur` },
    { fl: 91, ind: "Une graine plantée au village a des racines plus longues qu'on ne croit.", sent: "Une lueur turquoise court le long des racines.", obj: 1, t: `
      Des racines descendent du ciel. Parmi elles, une toute fine, turquoise. Tu la reconnais comme on reconnaît une voix.
      Elle a traversé quatre-vingt-dix étages pour te trouver.
      Tu poses l'oreille dessus. Tu entends Lou, loin en bas. « J'ai eu dix à l'école. Non, c'est faux. J'ai eu six. »
      [manque]
      Puis ta propre voix, toute petite : « Mon père me manque. » Et la racine se serre doucement autour de ta main.
      [peur]
      Puis ta propre voix : « J'ai peur de le trouver. » La racine se serre autour de ta main. Elle non plus ne savait pas où elle allait.
      [envie]
      Puis ta propre voix : « J'ai envie de rentrer. » La racine te montre le bas. Puis le haut. Elle fait les deux, elle. On peut.
      []
      !coeurs
      !piece fleur
      !don elixir 1` },
  ], fin: "Il y a une fleur turquoise à Cendrebourg. Lou lui ment de moins en moins." },

  { id: 'tamsin', nom: "Tamsin, l'horlogère", tons: ['attachement', 'triste', 'drôle'], who: 'Tamsin', skin: 'florist~6', role: 'horlogère', etapes: [
    { fl: 55, sent: "Tic. Tac. Tic. ...Tic.", t: `
      Tamsin : Bonjour ! On ne se connaît pas, je m'appelle Tamsin, je répare la grande horloge. Tu peux me tenir cet engrenage ?
      Tu tiens l'engrenage. Elle visse. Elle parle de tout, très vite. Elle a un rire qui fait du bien.
      L'horloge sonne. Tamsin cligne des yeux. Elle te regarde.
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
      Tamsin flotte à un mètre du sol, une clé à molette entre les dents. Elle te voit. Elle fronce les sourcils.
      [note]
      Elle regarde sa main. Les deux. Elle a écrit partout, jusqu'aux coudes.
      Tamsin : « {nom}. » Attends. « Si tu vois cette tête, souris, c'est un ami. » ...C'est mon écriture, ça.
      [presenter]
      Tamsin : Bonjour. On ne se... Non. C'est bizarre. Je ne te connais pas, mais j'avais gardé un deuxième sandwich. Je ne savais pas pour qui.
      []
      Elle te montre ce qu'elle cherche : la dernière dent d'un engrenage. Elle est juste là, hors de portée, à flotter.
      ? Attraper la pièce
      = saut | Sauter dans la gravité violette | Et espérer redescendre
      = echo | Demander à ton Écho | Il lève les yeux au ciel
      [saut]
      Tu l'attrapes. Tu ne redescends pas tout de suite. Vous mangez le sandwich la tête en bas. Les miettes tombent vers le plafond.
      [echo]
      Ton Écho l'attrape du premier coup et te regarde avec pitié. Tamsin applaudit si fort qu'elle se retourne comme une crêpe.
      []
      !coeur
      !part` },
    { fl: 74, ind: "Si l'horloge repart un jour, Tamsin se souviendra peut-être. Ou s'en ira.", t: `
      Tamsin a fini. Une petite horloge de poche, au bord du lac. Il manque juste un tour de clé.
      Tamsin : Si je la remonte, le temps repart. Pour moi aussi. Je me souviendrai de tout. Même de ce que j'ai voulu oublier.
      Tamsin : J'ai regardé mes bras, cette nuit. Il y a un nom que j'ai barré. Plusieurs fois. Je crois que je l'aimais beaucoup.
      ? La petite horloge
      = remonter | La remonter avec elle | À deux, sur la même clé
      = laisser | La laisser arrêtée | Elle est heureuse, comme ça
      [remonter]
      Tic. Tac. Son visage change. Elle pose la main sur sa bouche. Elle pleure longtemps, et tu restes.
      Tamsin : Il s'appelait Ivo. C'était mon frère. ...Et toi, tu es {nom}. Tu tiens bien les engrenages. Je me souviens de tout. De tout.
      [laisser]
      Elle range la clé dans ta poche. « Garde-la. Si un jour je te la demande vraiment, tu verras la différence. »
      Tamsin : Bonjour ! On ne se connaît pas, je m'appelle... Elle s'arrête. Elle sourit. « Non. Toi, je te connais. »
      []
      !coeur
      !piece montre
      !don grand_ether 2` },
  ], fin: "Une horloge fait tic, tac, quelque part au bord d'un lac froid." },

  { id: 'tilio2', nom: 'Le bandeau de Tilio', tons: ['triste', 'attachement'], who: 'Tilio', skin: 'tilio', role: '', etapes: [
    { fl: 56, sent: "Dans un miroir, un reflet qui n'est pas le tien.", obj: 1, t: `
      Dans le grand miroir, il y a toi. Et derrière toi, assis au bord d'un quai, il y a Tilio.
      Tu te retournes. Personne. Tu regardes le miroir. Il est là. Il balance ses pieds au-dessus de l'eau.
      Il n'a pas l'air triste. Il n'a pas l'air de quoi que ce soit. Derrière lui, une lanterne, et un panneau : « Port des... »
      ? Le reflet de Tilio
      = crier | Crier son nom | Le miroir tremble
      = main | Poser la main sur le verre | Il est froid comme de l'eau
      [crier]
      Il lève la tête. Une seconde. Comme quand on croit avoir entendu quelque chose, et que non.
      [main]
      De l'autre côté, il pose la sienne. Sans te regarder. Comme ça, pour rien.
      []
      Le miroir se couvre de buée. Quand elle part, il n'y a plus que toi.` },
    { fl: 63, ind: "Un port, des lanternes, un quai. Tilio est assis quelque part au bord de l'eau.", sent: "Quelqu'un compte des bateaux à voix basse. Il n'y a pas de bateaux.", t: `
      Tilio est là. Pour de vrai. Il compte des bateaux qui n'existent pas.
      Tilio : Vingt-deux. Salut. Tu attends quelqu'un ? Moi aussi, je crois. Je ne sais plus qui.
      !point
      Il est gentil. Poli. Il te parle comme à un inconnu dans une file d'attente.
      ? Tilio ne te reconnaît pas
      = bandeau | Lui rendre son bandeau bleu | Tu l'as gardé depuis le cinquante-deuxième
      = chocolat | « Tu me dois un chocolat chaud » | Le premier arrivé paie
      [bandeau]
      Il le prend, le noue sans y penser, de travers, comme toujours. Ses mains s'arrêtent.
      [chocolat]
      Tilio : Non, c'est le premier arrivé qui... Il s'arrête. Il te fixe.
      []
      Tilio : ...C'est toi qui m'as battu quatre fois.
      !excl
      Tilio : La brume m'a dit que j'étais arrivé. Que c'était fini, que j'avais gagné. J'y ai cru. C'était tellement reposant.
      !coeur
      Tilio : Je monte. Doucement. Attends-moi pas, hein. Mais... attends-moi un peu.
      !don super 3
      !part` },
    { fl: 99, ind: "Tilio a dit de ne pas l'attendre. Puis de l'attendre un peu.", sent: "Le couloir blanc sent le chocolat.", t: `
      Au milieu du couloir blanc, une petite table. Un réchaud. Deux tasses. Tilio dort à moitié sur sa chaise.
      Tilio : Ah ! J'ai... j'ai pris un raccourci. Je suis arrivé premier. Ça veut dire que c'est moi qui paie.
      Il te sert. C'est trop chaud et il y a des grumeaux. C'est le meilleur chocolat de ta vie.
      Tilio : Je n'irai pas plus loin. C'est ton père, là-haut. Mais je voulais qu'il y ait quelqu'un, avant la porte. Pour te dire que t'es fort. Voilà. T'es fort.
      !coeur
      !piece tasse
      !soin` },
  ], fin: "Tilio est redescendu. Il tient la course de l'escalier, à Cendrebourg. Le perdant paie le chocolat." },

  { id: 'seraphin', nom: 'Les bottes de Séraphin', tons: ['ami du père', 'triste', 'attachement'], who: 'Séraphin', skin: 'monk~2', role: "troisième ami d'Aldric", etapes: [
    { fl: 71, sent: "Un homme chante en marchant. Il est faux, et il s'en moque.", t: `
      Séraphin : Tu marches comme Aldric. Trop vite, et en regardant tes pieds. Séraphin. Le troisième de la bande. Celui qu'on oublie.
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
      Le sable noir est lisse. Derrière toi, il y a tes traces. Seulement les tiennes.
      Séraphin : Ah. Tu as regardé.
      !point
      Séraphin : Je ne voulais pas te le dire. Je suis resté là, au soixante-dix-septième, il y a neuf ans. J'ai donné ma place à Aldric sur un radeau. Il pleurait, l'imbécile. Je lui ai chanté quelque chose pour qu'il arrête.
      ? Séraphin s'efface
      = chanter | Chanter avec lui | Tu connais l'air. Ton père le fredonnait
      = merci | Lui dire merci | Pour ton père, et pour les six étages
      [chanter]
      Vous chantez faux tous les deux. Sa voix devient plus légère, puis il n'y a plus que la tienne. Tu finis la chanson.
      [merci]
      Séraphin : Six étages en bonne compagnie. C'est plus que je n'en espérais. Va. Regarde devant, pas tes pieds.
      []
      !part
      !suitplus
      Sur le sable, une paire de bottes. Bien rangées, côte à côte.
      !piece bottes
      !verite radeau
      !don plume 2` },
    { fl: 89, ind: "Les Veilleurs gardent les noms de ceux qui ne sont pas redescendus.", sent: "Une cloche sonne un nom par jour. Aujourd'hui, tu connais le nom.", obj: 1, t: `
      La Tour des Veilleurs garde une liste. Une Veilleuse la lit à voix haute, un nom par jour, pour que personne ne soit oublié.
      « Séraphin, de Cendrebourg. Tombé au soixante-dix-septième. A donné sa place. »
      Tu poses les bottes au pied du mur. La Veilleuse les regarde. Elle pousse une pierre, derrière la liste.
      « Il y a une chambre. Aldric y a dormi trois nuits, après. Je n'ai laissé entrer personne. Mais avec ces bottes-là, d'accord. »
      !ouvre chambre
      !don mega 2` },
  ], fin: "On lit le nom de Séraphin une fois par an, tout en haut. Basile est monté l'écouter." },

  { id: 'mereysolde', nom: 'La jeune femme au pain', tons: ['souvenir', 'amour'], who: 'Jeune femme', skin: 'magician', role: '', etapes: [
    { fl: 94, sent: "Une odeur de pain. Une chanson que tu connais par cœur.", t: `
      Une jeune femme pétrit du pain sur une table, au milieu des fleurs. Elle a le front d'Ysolde. Elle a ses mains. Elle n'a pas encore ses rides.
      Jeune femme : Oh ! Pardon, je parle toute seule. Enfin, pas toute seule.
      Elle pose la main sur son ventre rond.
      Jeune femme : Aldric veut un nom de montagne. Moi, un nom simple. Un nom qu'on peut crier par la fenêtre à l'heure du dîner. Tu aurais une idée ?
      ? Un nom qu'on peut crier par la fenêtre
      = dire | Dire ton nom | Ta gorge se serre
      = laisser | « Vous trouverez » | Elle trouvera, tu le sais
      [dire]
      Jeune femme : {nom}. {nom} ! À table, {nom} ! ...Oh. Oui. C'est celui-là.
      [laisser]
      Elle réfléchit. Elle essaie, tout bas, pour elle. Et elle dit ton nom. Comme ça. Toute seule. « {nom}. Oui. Celui-là. »
      []
      !coeur
      Elle te regarde un peu plus longtemps que nécessaire. Puis elle te donne le bout du pain, le croûton, celui que tu voles toujours.
      !verite mere
      !piece pain
      !part` },
    { map: 'bourg', x: 9, y: 9, from: 94, ind: "Il y a quelqu'un, en bas, à qui tu devrais parler de ce pain.", solo: 'Ysolde', muet: 1, t: `
      Ysolde a sorti la table devant la maison. Elle pétrit du pain. Tu t'assieds. Tu prends le croûton avant qu'elle ait le temps de dire quoi que ce soit.
      Ysolde : ...Tu fais toujours ça.
      ? Parler à Ysolde
      = maman | « Maman » | Ça fait longtemps que tu voulais
      = pain | « Il est bon » | Elle comprend quand même
      [maman]
      Elle s'arrête. Elle a de la farine jusqu'aux coudes. Elle te prend la tête dans ses mains et te met de la farine partout.
      Ysolde : Je n'osais plus. Je t'avais laissé dire Ysolde, après. Je croyais que je ne méritais plus l'autre mot.
      [pain]
      Ysolde : Il est trop cuit. Elle sourit. « J'ai crié ton nom par cette fenêtre tous les soirs. Même quand tu étais là-haut. Surtout là. »
      []
      !coeur` },
  ], fin: "Le pain est cuit tous les soirs. Le croûton est pour toi." },

  // ---------- un étage, une histoire
  { id: 'cachecache', nom: 'Cache-cache', cat: 'souvenir', tons: ['souvenir', 'mignon'], etapes: [{ fl: 9, obj: 1, sent: "Quelqu'un compte, très loin : « ...huit, neuf, dix ! »", t: `
      Sur le tronc aux encoches, à hauteur d'enfant, un soleil gravé. Tu poses le doigt dessus. Tu te souviens.
      !f cachecache
      Tu rouvres les yeux. Le tronc est là. Le soleil aussi. Il t'avait laissé gagner. Évidemment.
      !piece soleil` }], fin: "Un après-midi d'été, tu as trouvé ton père trois fois." },
  { id: 'chant', nom: 'Le glacier qui chante', cat: 'secret', tons: ['passionnant'], etapes: [{ fl: 23, obj: 1, sent: "La glace joue quatre notes. Elle attend.", t: `
      Quatre stalactites de couleurs différentes. L'une d'elles tinte. Puis une autre. C'est une mélodie. Le glacier attend que tu répondes.
      !f chant
      [juste]
      Toute la paroi se met à chanter. La glace se fend en deux, proprement, comme un rideau. Derrière, de la lumière.
      !ouvre grotte
      [faux]
      La glace se tait, un peu déçue. Mais une petite stalactite se détache et tombe dans ta main. Un lot de consolation.
      !don ether 2
      []` }], fin: "Le glacier a chanté avec toi.", },
  { id: 'statue', nom: 'La statue parfaitement immobile', cat: 'moment', tons: ['drôle'], etapes: [{ fl: 24, obj: 1, sent: "Quelque chose, quelque part, fait un effort énorme pour ne pas bouger.", t: `
      !ech caillouche 1 0
      Au milieu des cristaux, une magnifique statue de Caillouche. Très réaliste. Elle transpire.
      Tu t'approches. La statue arrête de respirer.
      ? Une statue
      = admirer | « Quelle belle statue » | Très fort
      = chatouille | La chatouiller | Pour la science
      [admirer]
      La statue se redresse d'un centimètre. Elle est très flattée. Elle prend une pose plus noble.
      [chatouille]
      La statue tient une seconde. Deux. Trois. Puis elle explose de rire et roule sur le dos.
      !sauts
      []
      Tu lui laisses une baie, « pour la statue ». Derrière toi, un bruit de mastication. Tu ne te retournes pas. Elle mérite de gagner.
      !don baie_atk 1` }], fin: "Elle n'a pas bougé. Officiellement." },
  { id: 'verre', nom: 'Le souffle et le verre', cat: 'moment', tons: ['mignon'], who: 'Souffleuse Perle', skin: 'heroine_brown', role: 'verrière', etapes: [{ fl: 27, sent: "Une lueur orange, au bout des galeries.", t: `
      Souffleuse Perle : Ne respire pas trop fort, j'en ai cassé neuf ce matin. Donne-moi ton Écho.
      Elle fait souffler ton Écho de tête dans un long tube. Au bout, une bulle de verre grossit, tremble, et prend une forme.
      ? Quelle forme ?
      = lampe | Une lampe ronde | Comme celle de la cuisine
      = animal | Un truc avec des oreilles | Ton Écho insiste
      [lampe]
      Elle est un peu de travers. Elle fait la même lumière que chez toi, le soir, quand tout le monde était là.
      [animal]
      Ça ressemble à ton Écho. En plus gros. Il est ravi. Il le montre à tout le monde. Il n'y a personne. Il le montre au mur.
      []
      !piece verre
      Souffleuse Perle : Il y a un peu de son souffle, dedans. Il durera plus longtemps que nous trois.` }], fin: "Une petite lumière en verre, avec le souffle de ton Écho dedans." },
  { id: 'puits', nom: 'Le puits qui répète', cat: 'moment', tons: ['malaisant', 'souvenir'], etapes: [{ fl: 28, obj: 1, sent: "Ta propre voix, quelque part en dessous.", t: `
      Un puits sans fond. On raconte qu'il garde tout ce qu'on a dit dans la tour. Tu te penches.
      !f puits
      Puis, de tout au fond, une voix qui n'est pas la tienne, il y a longtemps : « Un, deux, trois. Si tu m'entends, petit, compte avec moi. »
      !verite puits` }], fin: "Le puits se souvient de ce que tu as choisi. Toi aussi." },
  { id: 'ombre', nom: 'Celui qui marche comme toi', cat: 'moment', tons: ['malaisant'], etapes: [{ fl: 35, obj: 1, sent: "Tes pas font deux bruits.", t: `
      !gris
      Tu fais un pas. Derrière, un pas. Tu t'arrêtes. Derrière, ça s'arrête. Une demi-seconde trop tard.
      ? Quelque chose marche comme toi
      = parler | Lui parler sans te retourner | « Tu t'es perdu, toi aussi ? »
      = retourner | Te retourner | D'un coup
      [parler]
      Un long silence. Puis, tout bas, avec ta voix : « Oui. » Il marche encore un peu derrière toi. Presque à côté. Et il s'en va.
      [retourner]
      Il n'y a rien. Que ton ombre. Elle met une seconde de trop à se retourner aussi.
      []
      Sur le sol, deux traces de pas. Les mêmes chaussures. La deuxième paire est usée jusqu'à la corde.
      !don cloche 1` }], fin: "Tu n'as raconté ça à personne." },
  { id: 'foudre', nom: "L'arbre fendu", cat: 'moment', tons: ['passionnant'], etapes: [{ fl: 46, obj: 1, sent: "La foudre tombe toujours au même endroit. Toutes les trente secondes.", t: `
      !ech * 1 0
      !ech * 2 1
      Deux petits Échos coincés sous un arbre fendu. La foudre vient de tomber dessus. Elle retombera. Tu comptes. Il te reste vingt secondes.
      ? Vingt secondes
      = lever | Soulever le tronc | De toutes tes forces
      = leurre | Planter ta lanterne plus loin | La foudre aime le métal
      !son kick.ogg
      [lever]
      Dix-neuf, dix-huit. Tu pousses. Neuf. Ça bouge. Quatre. Ton Écho pousse aussi. Deux. Ils sortent. Tout le monde plonge.
      !blesse 10
      [leurre]
      Tu cours, tu plantes, tu plonges. L'éclair tord la lanterne au lieu de tordre les petits. Elle fume. Elle marche encore. Les vieilles lanternes, c'est quelque chose.
      []
      !coeurs
      Ils te lèchent la figure. Ils sentent le brûlé. Toi aussi. Vous riez, à la façon des Échos, c'est-à-dire n'importe comment.
      !don eclat 1` }], fin: "La foudre est tombée. Personne n'était dessous." },
  { id: 'double', nom: 'Celui qui est resté', cat: 'moment', tons: ['triste', 'malaisant'], etapes: [{ fl: 51, obj: 1, sent: "Sous tes pieds, par un trou dans le ciel, tu vois Cendrebourg.", t: `
      Par une fenêtre ouverte dans le sol, tu vois ta chambre. Quelqu'un est assis sur ton lit. C'est toi.
      L'autre n'est jamais monté. Il a appris à pêcher. Il dort bien. Sur l'étagère, une lanterne, avec de la poussière dessus.
      Il lève la tête. Il te voit.
      ? L'autre toi
      = signe | Lui faire un signe | Il hésite, puis il répond
      = conseil | « N'y va pas » | Ou peut-être « vas-y »
      [signe]
      Vous vous regardez avec la même question : est-ce que c'était mieux, de l'autre côté ?
      [conseil]
      Il n'entend pas. Mais il se lève, il prend la lanterne, et il souffle sur la poussière.
      []
      La fenêtre se referme. Tu as encore l'odeur de ta chambre dans le nez.
      !don grand_ether 1` }], fin: "Quelque part, tu es resté. Tu espères qu'il va bien." },
  { id: 'livre', nom: 'Un nom dans la bibliothèque', cat: 'moment', tons: ['souvenir', 'attachement'], etapes: [{ fl: 54, obj: 1, sent: "Une page se tourne toute seule.", t: `
      Un livre est ouvert. Une seule page, vide, et une plume. La tour garde les noms qu'on y écrit. Un seul par personne.
      ? Écrire un nom
      = papa | Aldric | Il doit déjà y être. Tant pis
      = nell | Nell | Quarante-sept étages
      = tous | Tous ceux que tu as croisés | En tout petit, dans les marges
      = moi | Le tien | Pour une fois
      [papa]
      La page le connaît déjà. En dessous, une ligne apparaît, dans son écriture : « Et celui de mon enfant, trois pages plus loin. »
      [nell]
      L'encre sèche. Sur l'étagère, un livre apparaît. « Carte de la tour. » Elle est fausse à moitié. Elle est magnifique.
      [tous]
      Tu écris jusqu'à avoir mal à la main. La plume ne s'arrête pas. La page non plus.
      [moi]
      Ça fait drôle. Tu relis. Tu existes. Quelqu'un, un jour, passera le doigt dessus.
      []
      !piece plume_noms` }], fin: "Le nom est écrit. La tour ne peut plus l'oublier." },
  { id: 'lanternes', nom: 'Quatre lanternes', cat: 'souvenir', tons: ['souvenir', 'triste'], etapes: [{ fl: 65, obj: 1, sent: "La marée rapporte une odeur d'huile de lampe.", t: `
      La marée pose une allumette à tes pieds. Une longue, de celles qu'on garde pour les lanternes. Tu te souviens de ce soir-là.
      !f lanternes
      La marée se retire. L'allumette est brûlée. Tu ne l'avais pas allumée.
      !don mega 1` }], fin: "Un soir, tu as allumé le village pour que ton père retrouve son chemin." },
  { id: 'morvane', nom: 'Le sillage', cat: 'moment', tons: ['passionnant'], who: 'Capitaine Morvane', skin: 'fisher~7', role: 'pêcheuse de géants', etapes: [{ fl: 69, sent: "L'eau se creuse. Quelque chose de très long passe dessous.", t: `
      Capitaine Morvane : TIENS CETTE CORDE ! Pose pas de question ! Au bout il y a soixante ans de ma vie !
      La corde file. Au large, un dos plus grand que ta maison sort de l'eau et replonge.
      ? La corde se tend
      = tenir | Tenir bon | Tes semelles fument
      = donner | Donner du mou | Il va se fatiguer
      [tenir]
      Capitaine Morvane : OUI ! NON ! LES DOIGTS ! ATTENTION AUX DOIGTS !
      [donner]
      Capitaine Morvane : Malin. Plus malin que moi à ton âge. Plus malin que moi maintenant.
      []
      Il sort. Le Vieux Sillage. Il a des harpons plantés partout, rouillés, comme des médailles. Il te regarde droit dans les yeux.
      ? Le Vieux Sillage
      = couper | Couper la corde | Soixante ans, c'est assez
      = combattre | L'affronter | Un gardien que personne ne raconte
      [couper]
      La corde claque. Il reste là encore une seconde. Puis il s'enfonce, sans bruit, comme un roi qui se lève de table.
      Capitaine Morvane : ...Merci. Je n'aurais jamais osé. Qu'est-ce que j'aurais fait, après ?
      !don elixir 1
      [combattre]
      !duel 1 4 Vieux Sillage
      [combattre&gagne]
      Il plie. Il ne tombe pas. Il pose une écaille devant toi, large comme un bouclier, et repart. Morvane a enlevé son chapeau.
      !don lant_aube 1
      [combattre&perdu]
      Une vague, et tu te retrouves sur le quai, trempé jusqu'aux os. Morvane rit. « Soixante ans que ça me fait ça ! »
      !don mega 1
      []
      !piece ecaille` }], fin: "Le Vieux Sillage nage toujours. Morvane aussi, maintenant, pour le plaisir." },
  { id: 'mirage', nom: 'Le café du désert', cat: 'moment', tons: ['drôle'], who: 'Serveur du mirage', skin: 'rogue~4', role: 'commerçant', etapes: [{ fl: 72, sent: "Un panneau dans le sable : « CAFÉ, 3 m ». Ça fait dix minutes que tu marches.", t: `
      Serveur du mirage : Bonjour et bienvenue ! Une table ? Elle est là. Enfin, elle a l'air d'être là.
      Tu t'assieds. Tu tombes. La chaise n'existait pas.
      Serveur du mirage : Je vous mets quoi ? On a de l'eau qui n'existe pas, du thé qui n'existe pas, et une tarte. La tarte existe. Personne ne me croit jamais.
      ? Commander
      = tarte | La tarte | Prendre le risque
      = eau | De l'eau qui n'existe pas | Par politesse
      [tarte]
      Elle existe. Elle est aux abricots. Tu manges la seule tarte vraie d'un désert faux. Le serveur pleure de joie. « Vous êtes le premier. »
      !soin
      [eau]
      Tu bois avec beaucoup de sérieux. Il est très ému. « Vous avez du goût. » Il t'offre la tarte. Elle existe. Tu culpabilises.
      !soin
      []
      Il disparaît avec l'addition. Il t'a quand même fait payer deux pièces.
      !paye 2` }], fin: "Aux abricots. Tu pourrais le jurer." },
  { id: 'montagne', nom: 'La montagne a le hoquet', cat: 'moment', tons: ['drôle', 'mignon'], etapes: [{ fl: 75, obj: 1, sent: "Le sol monte. Le sol descend. Le sol fait « hic ».", t: `
      Ce n'est pas une montagne. C'est un Écho. Immense. Il dort. Et il a le hoquet.
      HIC. Tu décolles d'un mètre. Des rochers roulent. HIC. Les petits Échos accrochés à ses poils crient à chaque fois.
      ? Le hoquet de la montagne
      = berceuse | Lui chanter la berceuse de ton père | Près de ce qui doit être une oreille
      = peur | Lui faire peur | « BOUH »
      [berceuse]
      Il soupire. Un vent tiède traverse tout l'étage. Le hoquet ralentit. Il sourit en dormant, et ça déplace une colline.
      [peur]
      Un œil s'ouvre. Plus grand que toi. Il te regarde. Tu dis « bouh », tout petit. Il réfléchit. Il se rendort. Plus de hoquet. Tu t'assieds, les jambes molles.
      []
      Les petits Échos dégringolent de ses poils pour te remercier. Tu en as dans les cheveux.
      !don eclat 2` }], fin: "Elle dort. Tu as marché sur la pointe des pieds jusqu'au portail." },
  { id: 'anniversaires', nom: 'Quatre anniversaires', cat: 'moment', tons: ['triste', 'souvenir'], etapes: [{ fl: 78, obj: 1, sent: "Quatre chemins. Quatre odeurs de bougie.", t: `
      Quatre arbres, un par saison. Sous chacun, un paquet. Ficelle, papier brun, son écriture. « Pour tes onze ans. » « Pour tes treize ans. » « Pour tes seize ans. » « Pour le prochain. »
      Il a marqué tes anniversaires ici. Sans calendrier. Il s'est trompé de quelques jours à chaque fois.
      ? Ouvrir un paquet
      = onze | Tes onze ans | Le papier est tout doux
      = treize | Tes treize ans | Il fait un petit bruit
      = seize | Tes seize ans | Il est très léger
      = prochain | Le prochain | Tu n'as pas encore cet âge
      [onze]
      Un sifflet taillé dans un os. « Pour appeler quand tu te perds. » Tu siffles. Rien ne vient. Ton Écho pose la tête sur ton genou.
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
      Petite Aube : Attention, c'est chaud ! Enfin, c'est froid. Mais on fait comme si.
      Une petite fille met la table au milieu de la rue vide. Elle pose une assiette. Elle dit un nom. Elle en pose une autre.
      !f tablee
      Petite Aube : Et celle-là, c'est pour toi. Je mets toujours une assiette de plus. Maman disait : on ne sait jamais qui a faim.
      ? La soupe imaginaire
      = soupe | Manger avec elle | Elle souffle sur ta cuillère
      = vraie | Sortir ta vraie nourriture | Il y en a assez pour deux
      [soupe]
      Tu dis que c'est trop salé. Elle est vexée. Elle goûte. « C'est vrai. » Vous riez.
      [vraie]
      Elle mange très vite, puis très lentement, pour que ça dure. Elle met la moitié de côté « pour les autres ».
      []
      !coeur
      [douze:sauver]
      Tu ouvres les cages que Vorga avait laissées dans la rue. Vingt-six clés, vingt-six petits bonds. Aube sort vingt-six assiettes.
      []
      !don super 3` }], fin: "Une assiette de plus, toujours. On ne sait jamais." },
  { id: 'blanche', nom: 'Le lit du fond', cat: 'moment', tons: ['triste', 'attachement'], who: 'Infirmière Blanche', skin: 'florist~9', role: 'Hôpital des Échos', etapes: [{ fl: 84, sent: "Une respiration, au fond du couloir. Elle est trop lente.", t: `
      Infirmière Blanche : Ils ne sont pas malades. Ils attendent quelqu'un qui ne revient pas. Je change les draps. Je ne sais pas faire plus.
      Dans le lit du fond, un petit Écho serre un gant d'adulte contre lui.
      Infirmière Blanche : Son dresseur est monté il y a six ans. Je lui dis chaque soir que c'est pour demain. Je mens très bien.
      ? Le petit Écho du lit du fond
      = emmener | Lui proposer de monter avec toi | Chercher ensemble
      = rester | T'asseoir jusqu'à ce qu'il dorme | Tu as le temps
      [emmener]
      Il regarde le gant. Il regarde la porte. Il descend du lit. Ses pattes tremblent. Il garde le gant.
      !echo * 1
      [rester]
      Il pose la tête sur ta main. Sa respiration se cale sur la tienne. Il dort. Pour de vrai, cette fois.
      Infirmière Blanche : Six ans qu'il n'avait pas fermé les yeux. Qu'est-ce que vous lui avez dit ? Rien ? Ah.
      !don elixir 1
      []` }], fin: "Le lit du fond n'attend plus demain." },
  { id: 'theatre', nom: "« Aldric », pièce en un acte", cat: 'moment', tons: ['drôle', 'triste'], etapes: [{ fl: 85, obj: 1, sent: "Trois coups de bâton. Un rideau qui coince.", t: `
      !ech pipeau 1 0
      !ech grignon 2 0
      !ech caillouche 3 0
      Sur scène, trois Échos en costume. L'un porte une écharpe rouge beaucoup trop longue. C'est ton père. Il se prend les pieds dedans.
      Le Caillouche fait la Tour. Il est très bon. Le Grignon fait « la Brume » en agitant un drap et en criant « ouuuh ».
      !sauts
      Le faux Aldric tombe, se relève, salue, retombe. Toi seul tu es dans la salle. Tu ris. Tu ris beaucoup.
      Puis il sort une petite poupée de chiffon, avec une lanterne. C'est toi. Il la serre contre lui, et il ne joue plus du tout.
      ? Fin de la pièce
      = applaudir | Applaudir debout | À t'en faire mal aux mains
      = scene | Monter sur scène | Reprendre ton rôle
      [applaudir]
      Ils saluent dix-sept fois. Le Caillouche pleure. Il fait encore la Tour.
      [scene]
      Tu prends la place de la poupée. Le faux Aldric te regarde. Il te met l'écharpe autour du cou. Ce n'était pas dans le texte.
      []
      !coeurs
      !don lant_argent 1` }], fin: "Dix-sept saluts. Un triomphe." },
  { id: 'maisonvide', nom: 'Le sac de ton père', cat: 'souvenir', tons: ['souvenir', 'triste'], etapes: [{ fl: 87, obj: 1, sent: "Une planche grince. Celle de l'entrée. Elle a toujours grincé.", t: `
      La porte est ouverte. Sur la table, un sac de voyage, à moitié fait. C'est la veille de son départ. Tu avais voulu aider.
      !f sac
      La maison est vide. Le sac n'est plus là. Dans ta poche, il y a un bouton de sa veste. Tu l'avais gardé. Tu avais dit que tu l'avais perdu.
      !piece bouton
      !verite sac` }], fin: "Tu avais fait son sac. Tu t'en es voulu longtemps. Lui, jamais." },
  { id: 'adieux', nom: 'La Place des Adieux', cat: 'moment', tons: ['triste', 'attachement'], etapes: [{ fl: 88, obj: 1, sent: "Des centaines de petits objets, posés par terre, tournés vers le haut.", t: `
      Ceux qui continuent laissent quelque chose ici. Un bouton. Une lettre. Une cuillère. Un paquet de biscuits, ouvert, il en manque deux.
      ? Laisser quelque chose
      = colere | Ta colère contre lui | D'être parti
      = peur | Ta peur de ne pas suffire | Elle prend de la place
      = rien | Rien. Tu gardes tout | C'est à toi
      [colere]
      Tu la poses. Elle est plus petite que tu croyais. Tu avais dû la porter à bout de bras.
      [peur]
      Tu la poses entre la cuillère et les biscuits. Elle n'a pas l'air si méchante, vue d'en haut.
      [rien]
      Tu ajustes ton sac. Il est lourd. C'est le tien.
      []
      Un peu plus loin, une écharpe d'enfant, toute petite. Il l'avait laissée ici. Il était monté sans. Il avait dû avoir si froid.
      !soin
      !don mega 1` }], fin: "Tu as posé ce que tu avais à poser." },
  { id: 'source', nom: 'Ce que la Source garde', cat: 'moment', tons: ['souvenir', 'triste'], etapes: [{ fl: 92, obj: 1, sent: "L'eau éclaire le plafond. Elle murmure des prénoms.", t: `
      La Source de la Brume. Ce n'est pas de l'eau. Ce sont des lucioles, si serrées qu'elles coulent.
      !f source
      ? Boire à la Source ?
      = boire | Boire une gorgée | Tout se souvenir, une seconde
      = laisser | Laisser les lucioles tranquilles | Elles ne sont pas à toi
      [boire]
      Une seconde. Tu es tout le monde. Tu as froid, faim, tu ris, tu attends, tu rentres à l'heure pour le dîner. Puis tu es toi. Ça paraît petit, et très précieux.
      [laisser]
      L'une d'elles se pose sur ton nez. Elle clignote deux fois. Merci, peut-être. Ou atchoum.
      []
      !coeurs
      !verite source
      !don lant_aube 1` }], fin: "La brume garde les gens. Elle ne savait pas comment les rendre." },
  { id: 'braise', nom: 'Braise', cat: 'moment', tons: ['mignon', 'triste', 'souvenir'], etapes: [{ fl: 93, obj: 1, sent: "Des petites pattes, dans l'herbe. Tu connais ce pas.", t: `
      !ech braisille 2 0
      Dans l'herbe, une Braisille dort en boule. Une oreille brûlée. Une tache blanche sur la patte.
      Tu avais vu sa tombe. Tu avais posé la main sur la pierre.
      Braise ouvre un œil. Elle te regarde. Elle te renifle de loin. Tu as grandi. Elle hésite.
      ? Braise hésite
      = lit | Tapoter le sol, comme au pied du lit | Elle dormait toujours là
      = nom | Dire son nom | Comme ton père le disait
      [lit]
      !sauts
      Elle traverse l'herbe en trois bonds et s'écrase contre ta jambe. Elle tourne sur elle-même, deux fois, et se couche. À sa place.
      [nom]
      !sauts
      Ses oreilles se dressent. Elle court, elle dérape, elle te rentre dedans. Elle est tiède. Elle sent la cheminée.
      []
      !coeurs
      Elle ne peut pas venir. Elle te raccompagne jusqu'au bord du jardin, et elle s'assied. Elle sait attendre. Elle a attendu ton père tous les soirs.
      !piece grelot_braise` }], fin: "Elle va bien. Elle dort au soleil." },
  { id: 'voixaldric', nom: "Ce qu'Aldric a dit aux autres", cat: 'moment', tons: ['ami du père', 'souvenir'], etapes: [{ fl: 95, obj: 1, sent: "Sa voix. Partout. Il ne te parle pas à toi.", t: `
      Ici, la brume garde tout ce qu'il a dit. Des bouts de phrases, accrochés aux branches comme du linge.
      !f voix
      ? Une dernière phrase bouge dans le vent
      = ecouter | L'écouter | Elle est pour toi
      = garder | La plier et la garder pour plus tard | Il y aura un plus tard
      [ecouter]
      « Si c'est toi qui m'écoutes : je parle de toi à tout le monde. C'est pénible pour eux. Je ne m'arrêterai pas. »
      [garder]
      Elle est tiède dans ta poche. Tu la sens battre un peu. Tu sais qu'elle est là. Ça suffit.
      []
      !coeurs
      !don elixir 1` }], fin: "Il parlait de toi. Tout le temps. À tout le monde." },
  { id: 'lucioles', nom: 'Le bocal', cat: 'souvenir', tons: ['souvenir', 'mignon'], etapes: [{ fl: 96, obj: 1, sent: "Un bocal vide, dans l'herbe. Le couvercle est percé de petits trous.", t: `
      Tu ramasses le bocal. Il avait percé les trous avec un clou, pour qu'elles respirent. Tu avais cinq ans.
      !f lucioles
      Le bocal est vide. Il n'a jamais servi à les garder. Il servait à compter combien il y en avait dehors.
      !piece bocal` }], fin: "Tu les avais toutes relâchées. Il avait dit que c'était la partie la plus importante." },
  { id: 'retour', nom: 'Ceux du chemin', cat: 'moment', tons: ['attachement', 'passionnant'], etapes: [{ fl: 97, obj: 1, sent: "Des voix, le long du sable. Tu les connais.", t: `
      Le chemin descend tout droit vers Cendrebourg. Au bord, des gens sont assis, comme pour regarder passer une course.
      !f retour
      ? La Porte du Retour
      = monter | Continuer | Tu leur fais signe
      = hesiter | T'asseoir un moment avec eux | Puis continuer
      [monter]
      Ils se lèvent tous. Personne ne crie « courage ». Quelqu'un crie « à ce soir ». C'est mieux.
      [hesiter]
      On te fait une place. On te passe à boire. Personne ne te demande de rester. C'est pour ça que tu arrives à repartir.
      []
      !coeurs
      !soin
      !don plume 2` }], fin: "Ils sont venus. Tous ceux que tu avais aidés." },
];

// ---------- objets gardés en souvenir (aucun effet en combat)
const PIECES = {
  ruban: ['Le ruban de Gaspard', "Il le gardait pour sa première victoire."], bouteille: ['La bouteille des trois', "« Être rentré à l'heure pour le dîner. »"],
  cle_atelier: ["La clé de l'atelier", "« Au-dessus de l'Observatoire, là où rien ne pousse. »"], dessin: ['Le dessin de Milo', 'Deux bonshommes. Le grand a un visage, maintenant.'],
  poire: ['Une poire séchée', "Pour le petit, elle avait dit."], plume_deux: ['La plume et la fleur', 'Attachées ensemble par un brin de mousse.'],
  cles: ['Vingt-six clés', 'Elles ne ferment plus rien.'], masque: ["Le sourire d'Aldric", "À l'envers, il a l'air de pleurer."],
  lettre_iris: ["La lettre d'Iris", '« Cher Côme, merci pour la marche. »'], grelot: ['Un grelot de mariage', 'Il sonne juste.'],
  gravure: ['Un éclat de mur', 'Ton nom, gravé par quelqu\'un que tu n\'as jamais vu.'], lettre_armand: ["L'enveloppe d'Armand", 'Onze ans de retard.'],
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
  trois: "Ils étaient trois amis : Aldric, Basile et Séraphin.", poires: "Enfant, il volait des poires. Il a montré sa première lanterne à Honorine avant tout le monde.",
  armand: "Armand lui a appris à pêcher et à se taire. Il lui avait demandé de veiller sur toi.", puits: "Au puits du vingt-huitième, il a compté jusqu'à trois en espérant que tu comptes avec lui.",
  blague: "Il a ri d'une blague de Basile jusqu'au trente-cinquième étage.", candide: "La fête du cinquantième n'était pas la sienne. Il n'a jamais ri là-bas.",
  radeau: "Séraphin lui a donné sa place. Aldric a chanté cette chanson toute sa montée.", anniversaires: "Il a fêté tes anniversaires, seul, avec quelques jours d'erreur.",
  sac: "Il savait que c'était toi qui avais fait son sac. Il n'a jamais enlevé ce que tu avais mis dedans.", source: "Il est entré dans la Source pour que la brume ait quelqu'un à qui parler.",
  mere: "Ysolde est ta mère. C'est elle qui a trouvé ton nom.", atelier: "Il a construit, dans la tour, un jouet pour chaque année où il n'était pas là.",
  chambre: "Après Séraphin, il a voulu redescendre. Il est resté trois nuits. Puis il a repris l'escalier du haut.", grotte: "Il a appris votre berceuse au glacier, pour ne pas être le seul à la connaître.",
};

// ---------- étages secrets : petits lieux sans combat, ouverts par une histoire. fl : étage où la trappe apparaît
const SECRETS = {
  grotte: { nom: 'Étage 23 et demi, la Grotte qui fredonne', fl: 23, bg: 'cavern', music: 'maison', tint: ['#2040a0', .22], stars: true, porte: 'Une fente dans la glace, pleine de lumière.', ind: "La glace du vingt-troisième s'est ouverte.",
    rows: ['TTTTTTTTTTTTTT', 'TT....FF....TT', 'T..~~....~~..T', 'T..~~....~~..T', 'T............T', 'T....F..F....T', 'TT..........TT', 'TTT..==....TTT', 'TTTTTTTTTTTTTT'], at: [5, 7], sortie: [8, 6],
    choses: [['rock', 6, 1, 'Cristaux', `
      Les cristaux fredonnent la berceuse de ton père. Pas presque. Exactement. Avec la petite faute à la fin.
      Gravé dans la glace : « Je la lui ai apprise. Comme ça, si j'oublie, quelqu'un s'en souviendra. »
      !verite grotte
      !piece cristal
      !don eclat_grand 1`]] },
  guinguette: { nom: 'Étage 34 et demi, la Guinguette des Échos', fl: 34, bg: 'forest', music: 'boutique', tint: ['#ffb050', .14], stars: false, porte: "Une trappe sous la mousse. De la musique en sort.", ind: "Il y a une trappe sous la mousse du trente-quatrième.",
    rows: ['TTTTTTTTTTTTTTTT', 'TT............TT', 'T..F........F..T', 'T....======....T', 'T....======....T', 'T....======....T', 'T..F........F..T', 'TT............TT', 'TTTTTTTTTTTTTTTT'], at: [7, 7], sortie: [11, 6], mons: [['grignon', 5, 3], ['pipeau', 7, 4], ['flaquette', 9, 3], ['siffloune', 10, 4], ['musaraille', 6, 5]],
    choses: [['rock', 3, 1, 'Comptoir', `
      Un Caillouche tient le bar. Il a un nœud papillon. Il te sert un verre de jus sans te quitter des yeux.
      Sur le mur, un tableau : « DANSEURS DU MOIS ». La Flaquette et la Siffloune sont premières depuis toujours.
      !sauts
      On te tire par la manche. Tu danses. Un Grignon te note : quatre sur dix. C'est sévère, mais juste.
      !soin
      !don elixir 1
      !tenue postboy
      Le Caillouche te donne sa veste de rechange. Elle te va. Tu fais partie de la maison.`]] },
  atelier: { nom: "Étage 58 et demi, l'Atelier d'Aldric", fl: 58, bg: 'cave', music: 'maison', tint: ['#ffb060', .16], stars: true, porte: "Une petite porte derrière un télescope mort. Elle a une serrure.", ind: "La clé de Basile ouvre une porte, près de l'Observatoire.",
    rows: ['TTTTTTTTTTTT', 'TT........TT', 'T..........T', 'T..======..T', 'T..======..T', 'T..........T', 'TT........TT', 'TTTTTTTTTTTT'], at: [5, 6], sortie: [8, 5],
    choses: [['stone', 2, 1, 'Étagère', `
      Dix jouets en bois, alignés. Un canard. Un bateau. Un Écho avec trois pattes. Sous chacun, un âge. Six ans. Sept ans. Huit ans.
      Le dernier n'est pas fini. C'est une petite lanterne. Elle s'ouvre. Dedans, il a gravé : « Tu es trop grand pour les jouets. Tant pis. »
      !verite atelier
      !tenue miner`], ['rock', 8, 1, 'Établi', `
      Des outils bien rangés. Une tasse. Et une lettre pliée. « À Basile. »
      ? La lettre pour Basile
      = lettre | La prendre pour lui | Sans la lire
      = posee | La laisser ici | C'est lui qui devrait monter
      [lettre]
      !piece lettre_basile
      [posee]
      Tu la redresses un peu, pour qu'on la voie en entrant.
      []
      !piece photo
      Au mur, une photo. Trois garçons qui rient. Le pouce de quelqu'un cache la moitié du ciel.`]] },
  quai: { nom: 'Étage 68 et demi, le Quai des Oubliés', fl: 68, bg: 'night_plain', music: 'donjon2', tint: ['#102040', .4], stars: true, porte: "Une trappe marquée d'une plume. Ça sent le sel et le papier.", ind: "Ulysse a parlé d'une trappe marquée d'une plume.",
    rows: ['TTTTTTTTTTTTTTTT', 'TT~~~~~~~~~~~~TT', 'T~~~~~~~~~~~~~~T', 'T~~~==~~~~==~~~T', 'T..============T', 'T..============T', 'TT............TT', 'TTTTTTTTTTTTTTTT'], at: [7, 6], sortie: [12, 5],
    choses: [['stone', 2, 5, 'Sacs de courrier', `
      Des lettres sans adresse. Des centaines. « À celui qui m'a tenu la porte. » « À maman, où qu'elle soit. » « À mon Écho, pardon. »
      ? Tu peux en lire une
      = porte | « À celui qui m'a tenu la porte »
      = echo | « À mon Écho, pardon »
      [porte]
      « Vous ne vous en souvenez pas. C'était un mardi. J'allais très mal. Vous avez tenu la porte et vous avez dit "après vous". J'ai pensé : il y a un après. Merci. »
      [echo]
      « Je t'ai laissé au trentième. J'ai dit que je revenais. J'ai eu peur. Tu es sûrement encore assis devant l'escalier. Tu étais plus courageux que moi. »
      Tu la plies avec soin. Ton Écho n'a pas bougé d'à côté de toi.
      []
      !piece invitation
      Au fond du sac, une enveloppe épaisse, sans nom. Un sceau de cire que tu n'as jamais vu. « À qui monte pour quelqu'un. » Le reste est illisible, pour l'instant.
      !don mega 2`]] },
  chambre: { nom: 'Étage 89 et demi, la Chambre des trois nuits', fl: 89, bg: 'cave', music: null, tint: ['#203040', .35], stars: false, porte: "Une pierre descellée, derrière la liste des noms.", ind: "La Veilleuse a laissé une pierre ouverte, derrière la liste.",
    rows: ['TTTTTTTTTTTT', 'TT........TT', 'T..........T', 'T..........T', 'T....FF....T', 'TT........TT', 'TTTTTTTTTTTT'], at: [5, 5], sortie: [8, 4],
    choses: [['stone', 2, 1, 'Mur gravé', `
      Trois nuits. Trois phrases, au couteau.
      « Première nuit. Il chantait faux. Je donnerais tout pour l'entendre chanter faux. »
      « Deuxième nuit. Je redescends demain. Je n'en peux plus. Le petit aura un père. »
      « Troisième nuit. Si je redescends, Séraphin est mort pour rien. Si je monte, je rate sa vie. Je ne sais pas. Je ne sais pas. »
      !verite chambre`], ['rock', 8, 1, 'Paillasse', `
      Une couverture pliée au carré. Dessous, une quatrième phrase, plus petite, griffonnée au charbon. Il ne voulait pas qu'on la voie.
      « Pardon, {nom}. »
      !point
      Tu restes là un moment. Personne ne te presse.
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
  { map: 'nuit', arc: 'basile', n: 4, who: 'Basile', skin: 'miner~2', x: 11, y: 14, t: ["Basile : Tu connais celle du Veilleur qui s'endort ? Non ? Il ne l'a pas finie non plus. HA !", "Basile : Je parle de lui tous les soirs. Avant, je parlais de tout, sauf de lui."] },
  { map: 'nuit', arc: 'lettres', n: 4, who: 'Iris', skin: 'heroine_red', x: 20, y: 13, t: ["Iris : Attention à la marche !", "Iris : Il m'écrit encore. On habite la même maison. Il glisse ça sous la porte de la cuisine."] },
  { map: 'nuit', arc: 'lettres', n: 4, who: 'Côme', skin: 'fisher~2', x: 21, y: 13, t: ["Côme : J'ai trouvé une rime. « Iris » et « feu d'artifice ». Elle préfère tournevis."] },
];
// Échos libres au bord de l'étang (arc de Douze)
const LIBRES = [['caillouche', 8, 12], ['pipeau', 9, 15], ['musaraille', 3, 12]];

// ---------- ce que les gardiens vaincus changent en bas. Une scène courte au premier retour.
const NOUVELLES = {
  10: ["Au village, quelqu'un a accroché une lanterne à sa fenêtre. La première depuis dix ans.", "Lou : C'est vrai que tu as battu un gardien ? Il avait combien de dents ? Tu les as comptées ?"],
  20: ["Deux lanternes de plus, ce soir. Et la brume s'est arrêtée à la rivière, comme avant.", "Vieil Armand : Elle recule. Je n'y croyais plus. J'ai ressorti ma canne à pêche."],
  40: ["On a nettoyé la place. Il y a des chaises dehors. Des gens qui ne se parlaient plus se parlent.", "Troqueuse Maëlle : On a demandé de tes nouvelles trois fois ce matin. J'ai dit que tu allais bien. Dis-moi que tu vas bien."],
  60: ["Il pleut sur Cendrebourg. Pourtant les lanternes sont restées dehors. Quelqu'un les rallume, une par une.", "Lou : C'est moi. Ysolde dit que si on les laisse allumées, tu sauras où rentrer."],
  70: ["Quelqu'un a repeint le panneau du village. En petit, dessous : « {nom} habite ici. »", "Vieil Armand : Moi ? Non. Je n'ai rien peint. Il a de la peinture jusqu'au coude."],
  80: ["Des grimpeurs que tu ne connais pas dorment dans la grange. Ils redescendent. Ils sont vivants.", "Mira : C'est la première fois que je compte plus de retours que de départs. Je recompte tous les soirs."],
  90: ["Le village est silencieux, mais pas comme avant. Tout le monde est dehors et regarde la tour. Elle est presque bleue.", "Ysolde : Il te reste dix étages. Je ne vais pas te dire de faire attention. Tiens, ton écharpe. Elle est propre."],
};
// où flottent les lanternes du village (une par histoire terminée)
const LUMIERES = [[7, 8], [14, 8], [2, 8], [21, 8], [10, 4], [13, 4], [10, 12], [13, 12], [16, 12], [20, 16], [7, 12], [3, 16], [10, 15], [13, 15], [22, 10], [1, 10], [14, 2], [9, 2], [21, 13], [6, 16], [17, 10], [4, 10], [10, 10], [13, 10], [19, 8], [2, 12], [20, 6], [13, 6], [10, 6], [8, 16], [15, 16], [21, 4], [2, 5], [9, 5], [14, 5], [18, 12], [5, 8]];
