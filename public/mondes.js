// Échos d'Aubrume : les 5 mondes de la tour (10 étages chacun).
// Tout l'équilibrage des étages se règle dans WORLDS et PHASES, rien ailleurs.

const WORLDS = [
  { n: 1, name: 'Lisière des Lucioles', from: 1, to: 10, cap: 3, dmg: .55, capture: 1, mobs: 5, chasers: 1,
    ai: { detect: 3, chase: 150, step: 10, think: 7, leash: 9, spot: 30 }, mech: [],
    boss: { fl: 10, hp: 1.1, dmg: 1.3, intro: "Le gardien est couché devant le portail, gros comme une grange. Ses coups sont lents mais ils font très mal. Quand il lève les pattes, soigne-toi ou change d'Écho.", phase: "Le gardien gronde et plante ses pattes dans la terre. Il ne reculera plus, et il va frapper plus fort." },
    reward: [['grande', 5, 'Grandes Lanternes']], frag: ["Une page du carnet de ton père est coincée sous l'autel. Elle est pliée en deux, avec une trace de pouce noire.", "« Dix étages. Braise boite, moi aussi, on fait la paire. J'ai cueilli une fleur pour Ysolde mais je me suis assis dessus. »"] },
  { n: 2, name: "Marais d'Aubrume", from: 11, to: 20, cap: 4, dmg: .36, capture: .9, mobs: 6, chasers: 1,
    ai: { detect: 4, chase: 180, step: 9.5, think: 6, leash: 10, spot: 30 }, mech: ['brouillard', 'poison', 'embuscade'], fog: 8,
    boss: { fl: 20, hp: 2.33, dmg: 0.76, intro: "Les grenouilles se sont arrêtées toutes en même temps. Une bosse de vase se soulève devant le portail, et elle a des yeux.", phase: "L'eau se met à bouillir autour du gardien. Il se tient plus loin, et il surveille chacun de tes gestes." },
    reward: [['bottes', 1, 'Bottes de brume (+15 % de fuite, pour toujours)']], frag: ["Un mouchoir bleu est accroché à une racine. C'est celui de ton père, il se mouchait avec un bruit de trompette.", "Dans un coin, tu retrouves un « A » cousu de travers avec du fil vert. Tu avais six ans, et tu avais volé le fil dans la boîte d'Ysolde."] },
  { n: 3, name: 'Grottes de Cristal', from: 21, to: 30, cap: 4, dmg: .5, capture: .8, mobs: 7, chasers: 2,
    ai: { detect: 4, chase: 200, step: 9, think: 5, leash: 10, spot: 30 }, mech: ['obscurite', 'charge', 'protection'], light: 4.2,
    boss: { fl: 30, hp: 1.95, dmg: 0.92, intro: "La grotte débouche sur une salle immense. Le gardien est debout au fond, la tête contre le plafond, et il t'a déjà vu.", phase: "Les cristaux s'allument d'un coup, et le gardien se couvre de pierre. Tes attaques vont moins passer, cherche son point faible." },
    reward: [['super', 5, 'Super Potions']], frag: ["Quelqu'un a gravé un cristal à hauteur d'homme : « 30. J'ai chanté tout le long dans le noir. Séraphin m'a demandé d'arrêter. A. »", "Juste en dessous, deux autres mains ont signé. Un « B » énorme, et un « S » bien propre."] },
  { n: 4, name: 'Cité Suspendue', from: 31, to: 40, cap: 5, dmg: .34, capture: .7, mobs: 7, chasers: 1,
    ai: { detect: 5, chase: 220, step: 8.5, think: 4, leash: 11, spot: 30 }, mech: ['vent', 'tirs', 'renfort'],
    boss: { fl: 40, hp: 1.53, dmg: 0.71, intro: "Le gardien est perché au milieu du dernier pont, les ailes repliées. Il n'y a pas d'autre passage.", phase: "Une rafale manque de te faire tomber. Le gardien se protège derrière ses ailes et te laisse venir." },
    reward: [['plume', 3, "Plumes d'aube"], ['super', 3, 'Super Potions']], frag: ["Une boîte en fer est attachée à la rambarde du pont, avec le nœud que ton père faisait à tes lacets.", "Tu déplies le papier qui est dedans : « Je laisse ici ce qui pèse trop lourd. La lanterne fendue, la poêle, la lettre pour Armand. Je garde le doudou. »"] },
  { n: 5, name: 'Cœur de la Tour', from: 41, to: 50, cap: 5, dmg: .24, capture: .6, mobs: 8, chasers: 1,
    ai: { detect: 5, chase: 240, step: 8.5, think: 4, leash: 11, spot: 30 }, mech: ['brume', 'corrompus', 'feinte', 'charge', 'tirs'],
    boss: { fl: 50, hp: 0.63, dmg: 0.29, intro: "Quelqu'un t'appelle par ton prénom, derrière la brume. Il l'appelle comme on appelle un enfant pour le dîner.", phase: "La brume s'ouvre, et la même voix dit : « Viens, mon grand, c'est fini. Tu peux poser ton sac. »" },
    reward: [], frag: [] },
  // après la fausse fin : la tour continue
  { n: 6, name: 'Tour Renversée', from: 51, to: 60, cap: 5, dmg: .26, capture: .65, mobs: 7, chasers: 1,
    ai: { detect: 5, chase: 220, step: 8.5, think: 4, leash: 11, spot: 30 }, mech: ['gravite', 'fausses', 'copie', 'miroir'],
    boss: { fl: 60, hp: 1.42, dmg: 0.55, intro: "La porte est couverte d'entailles au couteau. Tu reconnais la main de ton père, il taillait toujours de gauche à droite. Le gardien est assis devant.", phase: "Le gardien heurte la porte, puis il recule et il la regarde, comme un chien qui a cassé un vase. Il fait plus attention, et il vise mieux." },
    reward: [['super', 4, 'Super Potions']], frag: ["Il a écrit tout un paragraphe sur le montant de la porte : « 60. J'ai recompté mes étages, j'en trouve soixante et j'ai l'impression d'en avoir monté dix. »", "« Au cinquantième, le petit a couru vers moi. Il lui manquait la dent de devant, la même qu'à mon départ. Je lui ai remonté ses chaussettes, et j'ai remis mes bottes. »"] },
  { n: 7, name: 'Mers de Mémoire', from: 61, to: 70, cap: 5, dmg: .26, capture: .6, mobs: 7, chasers: 1,
    ai: { detect: 5, chase: 220, step: 8.5, think: 4, leash: 11, spot: 30 }, mech: ['courant', 'marees', 'bulles', 'embuscade'],
    boss: { fl: 70, hp: 1.16, dmg: 0.55, intro: "Une grosse boule d'eau flotte devant le portail, et le gardien nage dedans. Il y a aussi une chaussure d'enfant et une cuillère.", phase: "La boule d'eau se fend et t'éclabousse. Pendant une seconde, tu entends rire un enfant, et tu reconnais ton propre rire." },
    reward: [['plume', 3, "Plumes d'aube"]], frag: ["Une boîte à biscuits s'est échouée sur la plage. Elle est pleine de dessins d'enfant, et ce sont les tiens.", "Il a pris des notes au dos du dernier dessin : « Demander au petit si c'est un cheval ou la maison. »"] },
  { n: 8, name: 'Terres des Éléments Brisés', from: 71, to: 80, cap: 5, dmg: .25, capture: .55, mobs: 8, chasers: 2,
    ai: { detect: 5, chase: 230, step: 8.5, think: 4, leash: 11, spot: 30 }, mech: ['elements', 'charge', 'tirs'],
    boss: { fl: 80, hp: 0.63, dmg: 0.6, intro: "Le Titan change de couleur à chaque pas. Rouge, il brûle. Bleu, il gèle. Garde deux Échos de types différents en bonne santé.", phase: "Le Titan s'arrête et change d'élément. Regarde sa couleur avant de choisir ton Écho." },
    reward: [['super', 4, 'Super Potions']], frag: ["Quelqu'un a installé un petit fourneau avec quatre pierres. La première est encore chaude, il s'en servait pour sa soupe.", "Il a gratté quelques mots au fond de la marmite : « Pas assez de sel. Ysolde avait raison pour le sel. Elle avait raison pour le reste aussi. »"] },
  { n: 9, name: 'Cité des Veilleurs', from: 81, to: 90, cap: 5, dmg: .24, capture: .55, mobs: 8, chasers: 2,
    ai: { detect: 5, chase: 240, step: 8.5, think: 4, leash: 11, spot: 30 }, mech: ['alarme', 'duo', 'charge'],
    boss: { fl: 90, hp: 0.68, dmg: 3.47, intro: "Treize fauteuils vides sont rangés en cercle, et le gardien est assis sur le plus grand. Il te fait signe d'avancer.", phase: "Une voix polie sort du plus grand fauteuil : « Il a parlé d'une femme qui met une assiette pour son frère. Il s'est excusé pour ses bottes sales. Et vous, qui êtes-vous venu chercher ? »" },
    reward: [['plume', 3, "Plumes d'aube"], ['super', 3, 'Super Potions']], frag: ["Tu feuillettes le registre du Conseil. Sur la dernière page, quelqu'un a noté : « Aldric, de Cendrebourg. Entré dans la Source. N'a pas repris son manteau. »", "Vingt pages plus tôt, tu tombes sur une autre ligne : « Ysolde, de Cendrebourg. Repartie seule. »"] },
  { n: 10, name: 'Origine de la Brume', from: 91, to: 100, cap: 5, dmg: .22, capture: .7, mobs: 6, chasers: 1,
    ai: { detect: 4, chase: 200, step: 9, think: 5, leash: 10, spot: 30 }, mech: ['charge', 'tirs', 'courant', 'embuscade', 'doux'],
    boss: { fl: 100, hp: 0.63, dmg: 0.34, intro: "Il n'y a plus d'escalier. Brumâtre est assise au milieu du sommet, dans l'herbe, et elle te fait de la place à côté d'elle.", phase: "Brumâtre baisse la tête. Elle frappe encore, mais elle regarde ailleurs, comme quelqu'un qui n'en a plus envie." },
    reward: [], frag: [] },
];
// rythme dans chaque monde : X1-X3 calme, X4-X7 normal, X8-X9 tendu, X0 gardien
const PHASES = { calme: { mobs: .7, detect: -1, chase: .7 }, normal: { mobs: 1, detect: 0, chase: 1 }, tendu: { mobs: 1.25, detect: 1, chase: 1.3 }, gardien: { mobs: .6, detect: 0, chase: 1 } };
const TOWER = {
  floors: 100, fake: 50,                 // la tour compte 100 étages, fausse fin au 50
  lvlKeys: [[1, 3], [10, 9], [20, 15], [30, 21], [40, 27], [50, 34], [60, 40], [70, 46], [80, 52], [90, 58], [100, 64]], // niveau de base des Échos sauvages
  lvl: fl => { const K = TOWER.lvlKeys; for (let i = 1; i < K.length; i++) if (fl <= K[i][0]) { const [a, la] = K[i - 1], [b, lb] = K[i]; return Math.round(la + (lb - la) * (fl - a) / (b - a)); } return K[K.length - 1][1]; },
  xp: { fights: 2.2, over: .22, min: .08 }, // ~2 combats par niveau à niveau égal, beaucoup moins si tu es au-dessus de l'étage
  size: [[44, 34, 7], [50, 38, 8], [56, 42, 9], [60, 46, 10], [66, 50, 12], [66, 50, 12], [70, 52, 13], [72, 54, 13], [76, 56, 14], [72, 54, 12]],
  shape: { boucle: [6, 10, 5, 8, 1], dedale: [4, 7, 4, 6, 1.6], clairiere: [9, 13, 7, 10, .6], S: [6, 9, 5, 7, 1.1], arene: [7, 10, 6, 8, .8], memoire: [9, 12, 7, 9, .55], couloir: [5, 6, 4, 5, 1] },
  elem: { every: 1200, warn: 120, kinds: [['feu', 'brûlant', '232,96,40'], ['glace', 'gelé', '120,200,255'], ['foudre', 'électrique', '250,230,80']] },
  tide: { every: 1500, warn: 150, n: 14 },
  deuil: { from: 51, hope: 91, refuse: .2, desat: .55 },
  comfort: { catch: 2.2, heal: .12 },
  bossLvl: 2,                            // gardien = niveau de l'étage + 2
  elite: .006,                           // +0,6 % de stats par étage (pas d'éponge)
  shiny: .18,                            // chance par étage d'un Écho brillant (une fois par monde et par ascension)
  multiHp: .15,                          // +15 % de PV aux Échos sauvages quand l'allié de guilde est sur l'étage (jamais pour un inconnu, jamais pour un gardien)
  wind: { every: 1500, warn: 120 },      // rafale toutes les 25 s, annoncée 2 s avant
  charge: { range: 5, wind: 40, cd: 240, feint: .5 },
  shot: { range: 6, wind: 45, cd: 260, speed: .2, dmg: .12 },
  poison: { n: [6, 10], every: 50, dmg: .04 },
  shapes: ['boucle', 'dedale', 'clairiere', 'S'], // formes prévues ; seule la boucle (2 chemins) est active
};

const worldOf = fl => WORLDS[clamp(Math.ceil(fl / 10), 1, WORLDS.length) - 1];

// ---------- les 100 étages, dans l'ordre. Un nom déjà connu garde son décor, les nouveaux suivent la table NEWF.
// [nom, types, forme de carte]. Forme : boucle, dedale, clairiere, S, arene (gardiens), memoire, couloir.
const FLOORS = [null,
  ['Lisière des Lucioles', 'plante/normal'], ['Bois Murmurant', 'plante/vent'], ["Clairière d'Automne", 'plante/feu', 'clairiere'], ['Vallée des Lanternes', 'astral/plante'], ['Marais Brumeux', 'eau/poison'],
  ['Jardin des Spectres', 'ombre/plante'], ['Forêt de Givre', 'glace/plante'], ['Champs de Cendre', 'roche/feu', 'clairiere'], ['Étage de la Lune Rouge', 'ombre/feu'], ['Cœur de Brume', 'ombre/astral', 'arene'],
  ['Racines Englouties', 'eau/plante'], ['Lagon des Murmures', 'eau/glace'], ['Serres Pourpres', 'plante/poison', 'dedale'], ['Marais Toxique', 'poison/eau'], ['Cimetière des Échos', 'ombre/normal', 'S'],
  ['Tourbière des Cloches', 'eau/ombre'], ['Sous-bois Sanglant', 'ombre/poison', 'dedale'], ['Marée Violette', 'poison/eau', 'S'], ['Étage du Sang', 'ombre/feu'], ['Trône de Brume', 'ombre/astral', 'arene'],
  ['Bosquet Fossile', 'roche/plante'], ["Mines d'Opale", 'metal/astral', 'dedale'], ['Glacier Chantant', 'glace/eau'], ['Forêt de Cristal', 'glace/astral', 'clairiere'], ['Halles de Fer', 'metal/foudre', 'dedale'],
  ['Forge Endormie', 'feu/metal'], ['Galeries de Verre', 'glace/astral', 'S'], ['Puits des Échos', 'ombre/roche', 'clairiere'], ['Chambre des Veilleurs', 'roche/metal'], ['Sanctuaire du Colosse', 'roche/metal', 'arene'],
  ['Pic des Aigles', 'vent/normal'], ['Canyon Rouge', 'roche/feu', 'S'], ["Désert d'Ambre", 'roche/feu', 'clairiere'], ['Jardin Céleste', 'astral/plante'], ['Bois des Silences', 'ombre/normal', 'dedale'],
  ['Orage Éternel', 'foudre/vent'], ['Ciel Renversé', 'vent/astral', 'S'], ['Récif de Brume', 'eau/astral'], ["Cendres d'Étoiles", 'astral/feu'], ['Arène du Titan', 'normal/metal', 'arene'],
  ['Prairie des Lucioles Mortes', 'normal/ombre', 'clairiere'], ['Plaine des Échos Perdus', 'normal/vent', 'clairiere'], ['Serres Vénéneuses', 'poison/plante', 'dedale'], ['Banquise Noire', 'glace/ombre'], ['Toundra Hurlante', 'glace/vent', 'S'],
  ['Forêt Foudroyée', 'foudre/ombre', 'dedale'], ['Étage du Brasier', 'feu/roche'], ["Étage de l'Éclipse", 'ombre/astral'], ['Nuit Sans Fin', 'ombre/astral', 'S'], ['Sommet Inconnu', 'astral/ombre', 'arene'],
  ['Seuil du Rêve', 'astral/vent', 'clairiere'], ['Escalier Sans Fin', 'astral/normal', 'S'], ["Jardins à l'Envers", 'plante/vent'], ['Bibliothèque des Noms', 'normal/ombre', 'dedale'], ['Horloge Brisée', 'metal/roche'],
  ['Couloir des Reflets', 'glace/astral', 'S'], ['Salle des Portes', 'normal/metal', 'dedale'], ['Observatoire Mort', 'metal/ombre', 'clairiere'], ['Gravité Violette', 'astral/roche'], ["Porte d'Aldric", 'metal/normal', 'arene'],
  ['Abysses Verticales', 'eau/ombre', 'S'], ['Cité Engloutie', 'metal/eau', 'dedale'], ['Port des Disparus', 'eau/normal'], ['Phare Éteint', 'eau/roche', 'clairiere'], ['Marée des Souvenirs', 'eau/normal'],
  ['Épaves Chantantes', 'eau/plante', 'dedale'], ['Fond des Larmes', 'eau/glace', 'clairiere'], ['Îles Flottantes', 'vent/plante'], ['Sillage du Léviathan', 'eau/ombre', 'S'], ["Cœur de l'Océan", 'eau/astral', 'arene'],
  ['Volcan Muet', 'feu/roche'], ['Désert de Verre', 'roche/glace', 'clairiere'], ['Forêt de Pierre', 'roche/plante', 'dedale'], ['Lac de Lave Froide', 'feu/glace'], ['Montagne qui Respire', 'roche/feu', 'S'],
  ['Plaines de Foudre', 'foudre/normal', 'clairiere'], ['Mer de Sable Noir', 'roche/astral'], ['Vallée des Quatre Saisons', 'plante/glace'], ['Faille du Monde', 'roche/ombre', 'S'], ['Titan des Éléments', 'feu/foudre', 'arene'],
  ['Faubourgs Abandonnés', 'normal/ombre', 'dedale'], ['Marché des Ombres', 'ombre/poison'], ['École des Lanternes', 'normal/feu'], ['Hôpital des Échos', 'normal/glace', 'S'], ['Théâtre des Derniers Jours', 'ombre/feu', 'clairiere'],
  ["Archives d'Aubrume", 'normal/astral', 'dedale'], ["Maison d'Aldric", 'normal/plante', 'memoire'], ['Place des Adieux', 'normal/vent', 'clairiere'], ['Tour des Veilleurs', 'metal/roche', 'S'], ['Conseil des Brumes', 'ombre/astral', 'arene'],
  ['Racines du Ciel', 'plante/vent'], ['Source de la Brume', 'eau/astral', 'clairiere'], ['Jardin des Premiers Échos', 'plante/normal', 'memoire'], ["Mémoire d'Ysolde", 'plante/astral', 'memoire'], ["Voix d'Aldric", 'normal/feu', 'S'],
  ['Enfance Perdue', 'normal/plante', 'memoire'], ['Porte du Retour', 'vent/normal', 'clairiere'], ["Nuit avant l'Aube", 'ombre/astral'], ['Dernier Seuil', 'astral/normal', 'couloir'], ['Aubrume', 'astral/ombre', 'arene'],
];
// décor des étages nouveaux : [particules, teinte, opacité, fond, filtre, mares]
const NEWF = {
  'Tourbière des Cloches': ['fog', '#2a2414', .36, 'night_plain', 'sepia(.4) hue-rotate(150deg) saturate(.6) brightness(.72)', .9, 'bells'],
  'Galeries de Verre': ['sparks', '#3040a0', .25, 'cave', 'hue-rotate(185deg) saturate(.7) brightness(1.05)'],
  'Puits des Échos': ['wisps', '#000000', .5, 'cavern', 'grayscale(.6) brightness(.5)'],
  'Chambre des Veilleurs': ['bluefire', '#1a2030', .35, 'cave', 'grayscale(.7) brightness(.78)'],
  'Escalier Sans Fin': ['stars', '#c0c0d0', .2, 'night_snow', 'grayscale(.5) brightness(1.1)'],
  "Jardins à l'Envers": ['leavesUp', '#304060', .2, 'forest', 'hue-rotate(20deg) saturate(.8)'],
  'Bibliothèque des Noms': ['dust', '#2a1808', .36, 'cave', 'sepia(.6) brightness(.72)'],
  'Horloge Brisée': ['dust', '#3a2408', .3, 'cave', 'sepia(.7) saturate(1.3) brightness(.7)'],
  'Couloir des Reflets': ['sparks', '#a0c0e0', .2, 'night_snow', 'grayscale(.6) brightness(1.1) hue-rotate(180deg)'],
  'Salle des Portes': ['dust', '#3a2410', .3, 'cave', 'sepia(.5) brightness(.8)'],
  'Observatoire Mort': ['dust', '#05070c', .5, 'night_plain', 'grayscale(.9) brightness(.6)'],
  'Gravité Violette': ['rocks', '#4a1a6a', .3, 'night_valley', 'hue-rotate(240deg) saturate(1.2) brightness(.75)'],
  "Porte d'Aldric": ['turquoise', '#2a1a08', .35, 'cavern', 'sepia(.6) brightness(.65)'],
  'Port des Disparus': ['lanterns', '#102030', .36, 'night_plain', 'saturate(.7) brightness(.8)', .9],
  'Phare Éteint': ['rain', '#0a0c10', .45, 'night_plain', 'grayscale(.7) brightness(.6)', .8],
  'Marée des Souvenirs': ['bubbles', '#d0c8a0', .15, 'sunset', 'sepia(.3) saturate(.6) brightness(1.1)', .9],
  'Épaves Chantantes': ['wisps', '#0a3020', .36, 'night_forest', 'hue-rotate(60deg) saturate(.7) brightness(.75)', .7],
  'Fond des Larmes': ['bubbles', '#e0f0ff', .16, 'night_snow', 'hue-rotate(170deg) saturate(.4) brightness(1.2)', .6],
  'Îles Flottantes': ['petals', '#ffa0c0', .12, 'sunset', 'saturate(1.1)'],
  'Sillage du Léviathan': ['bubbles', '#000814', .5, 'night_plain', 'hue-rotate(160deg) saturate(.6) brightness(.6)', 1],
  "Cœur de l'Océan": ['bubbles', '#004060', .36, 'cavern', 'hue-rotate(160deg) saturate(1.1) brightness(.8)', 1],
  'Désert de Verre': ['sparks', '#f0e0a0', .15, 'sunset', 'sepia(.4) saturate(.8) brightness(1.25)', .05],
  'Forêt de Pierre': ['dust', '#505050', .25, 'cave', 'grayscale(.85) brightness(.85)'],
  'Lac de Lave Froide': ['embers', '#1040a0', .3, 'night_desert', 'hue-rotate(180deg) saturate(1.5) brightness(.7)', .8],
  'Montagne qui Respire': ['fog', '#602818', .3, 'cavern', 'sepia(.6) hue-rotate(-20deg) brightness(.8)'],
  'Plaines de Foudre': ['storm', '#402060', .3, 'night_valley', 'sepia(.5) saturate(1.5) hue-rotate(10deg)'],
  'Mer de Sable Noir': ['stars', '#000000', .45, 'night_desert', 'grayscale(1) brightness(.45)', .05],
  'Vallée des Quatre Saisons': ['seasons', '#806040', .1, 'forest', 'saturate(1.05)'],
  'Faille du Monde': ['dust', '#000000', .5, 'cavern', 'grayscale(.7) brightness(.55)'],
  'Titan des Éléments': ['embers', '#300808', .3, 'cavern', 'saturate(1.3) brightness(.75)'],
  'Faubourgs Abandonnés': ['dust', '#b0b0b8', .15, 'night_plain', 'grayscale(.6) brightness(.95)'],
  'Marché des Ombres': ['lanterns', '#300a40', .4, 'night_valley', 'hue-rotate(230deg) saturate(.9) brightness(.7)'],
  'École des Lanternes': ['lanterns', '#ffc070', .12, 'sunset', 'sepia(.3) saturate(.9)'],
  'Hôpital des Échos': ['dust', '#c0d8e8', .2, 'night_snow', 'grayscale(.5) brightness(1.15)'],
  'Théâtre des Derniers Jours': ['dust', '#400008', .4, 'cave', 'sepia(.5) hue-rotate(-30deg) brightness(.6)'],
  "Archives d'Aubrume": ['dust', '#3a2810', .3, 'cave', 'sepia(.6) brightness(.8)'],
  "Maison d'Aldric": ['fireflies', '#203050', .3, 'grass', 'saturate(.6) brightness(.85)'],
  'Place des Adieux': ['petals', '#c0b8a0', .15, 'sunset', 'saturate(.5) brightness(1.05)'],
  'Tour des Veilleurs': ['leaves', '#2a2010', .35, 'night_valley', 'sepia(.6) brightness(.7)', 0, 'bells'],
  'Conseil des Brumes': ['mist', '#2a0848', .45, 'cave', 'hue-rotate(250deg) brightness(.55)'],
  'Racines du Ciel': ['fireflies', '#f0f0ff', .12, 'grass', 'saturate(.9) brightness(1.1)'],
  'Source de la Brume': ['fog', '#d0c0f0', .2, 'night_snow', 'hue-rotate(220deg) saturate(.6) brightness(1.15)', 1],
  'Jardin des Premiers Échos': ['petals', '#fff0c0', .1, 'grass', 'saturate(1.1) brightness(1.1)'],
  "Mémoire d'Ysolde": ['petals', '#ffd0e0', .12, 'sunset', 'saturate(.9) brightness(1.15) sepia(.15)'],
  "Voix d'Aldric": ['lanterns', '#3a2808', .2, 'sunset', 'sepia(.4)'],
  'Enfance Perdue': ['fireflies', '#ffe8c0', .1, 'grass', 'saturate(.85) brightness(1.1)'],
  'Porte du Retour': ['leaves', '#ffe0a0', .12, 'sunset', 'brightness(1.15)'],
  "Nuit avant l'Aube": ['stars', '#0a1030', .4, 'night_valley', 'saturate(.8) brightness(.7)'],
  'Dernier Seuil': ['onefly', '#ffffff', .35, 'snow', 'grayscale(1) brightness(1.6)'],
  'Aubrume': ['fireflies', '#ffe0b0', .1, 'sunset', 'saturate(1.05) brightness(1.05)'],
};
const deuilK = fl => { const D = TOWER.deuil; if (fl < D.from) return 0; return fl < D.hope ? 1 : Math.max(0, (100 - fl) / (101 - D.hope)); };
(function rebuildFloors() {
  const old = new Map(THEMES.filter(Boolean).map(t => [t.name, t])); old.set('Halles de Fer', old.get('Dédale de Fer'));
  for (let fl = 1; fl <= TOWER.floors; fl++) {
    const [name, types, shape] = FLOORS[fl], tp = types.split('/'), o = old.get(name), nf = NEWF[name], b = BIOME[tp[0]], band = Math.floor((fl - 1) / 10);
    let t;
    if (o) t = { ...o };
    else if (nf) t = { trees: b.trees, ponds: nf[5] ?? b.ponds, fx: nf[0], tint: [nf[1], nf[2]], bg: nf[3], filter: nf[4], snd: nf[6] };
    else t = { ...b };
    delete t.boss; delete t.pool; delete t.rival;
    if (o?.rival) t.rival = true;
    t.name = name; t.types = tp; t.shape = shape || 'boucle'; t.id = fl;
    t.music = fl % 10 === 0 ? 'boss' : fl > 90 ? 'maison' : t.music || (fl % 2 ? 'donjon' : 'donjon2');
    const k = deuilK(fl); // deuil : couleurs éteintes du 51 au 90, puis elles reviennent
    if (k) { t.filter = `${t.filter || ''} saturate(${(1 - TOWER.deuil.desat * k).toFixed(2)})`.trim(); t.fx2 = fl < 91 ? (fl % 3 ? 'rain' : 'mist') : null; }
    if (fl > 50 && !o && !nf) t.filter = `${t.filter || ''} brightness(${1 - band * .03})`;
    THEMES[fl] = t;
  }
  THEMES.length = TOWER.floors + 1;
  // intros des étages (anciennes gardées par nom)
  Object.assign(THEMES[25], { intro: "Tous les couloirs de fer se ressemblent. Le portail est à l'autre bout, et les coffres sont dans les culs-de-sac." });
  Object.assign(THEMES[51], { intro: "Le ciel est sous tes pieds et les marches partent à l'envers. Tu montes, et ton écharpe pend vers le haut." });
  Object.assign(THEMES[54], { intro: "Il y a des livres jusqu'au plafond, avec un nom sur chacun. Tu te surprends à chercher le tien." });
  Object.assign(THEMES[56], { intro: "Les murs sont couverts de miroirs. Dans l'un d'eux, tu as une canne à pêche et un gros ventre. Dans un autre, il n'y a personne." });
  Object.assign(THEMES[57], { intro: "Il y a des dizaines de portes, et une seule mène plus haut. Les fausses brillent un peu trop." });
  Object.assign(THEMES[63], { intro: "Les bateaux sont attachés au quai et il n'y a personne dedans. On a quand même laissé les lanternes allumées." });
  Object.assign(THEMES[78], { intro: "Il neige à gauche et c'est l'été à droite. Tu as une joue gelée et l'autre qui transpire." });
  Object.assign(THEMES[84], { intro: "Des Échos dorment dans des lits blancs, bien bordés. Aucun ne se réveille quand tu passes." });
  Object.assign(THEMES[87], { intro: "C'est ta maison, avec la marque de brûlure sur la table. Il n'y a personne, et la soupe est froide." });
  Object.assign(THEMES[94], { intro: "Ça sent le pain et les fleurs. Quelqu'un fredonne derrière les rosiers, et on dirait Ysolde, en plus jeune." });
  Object.assign(THEMES[97], { intro: "Un chemin de sable descend jusqu'au village. Tu reconnais ta porte, en bas, et il y a de la lumière." });
  Object.assign(THEMES[99], { intro: "Le couloir est tout blanc. Une luciole vole devant toi et t'attend à chaque porte." });
  // étages spéciaux replacés sur les bons noms
  Object.assign(CFG.special, { maze: 25, paradis: 34, horreur: 35, ville: 30 });
  Object.assign(CFG, { floors: TOWER.floors, checkpoints: [10, 20, 30, 40, 50, 60, 70, 80, 90], haltes: [5, 15, 25, 35, 45, 55, 65, 75, 85, 95], size: TOWER.size, lvl: TOWER.lvl });
  // Échos : 10 tranches de puissance, une par monde, rangées par type d'étage
  const all = Object.keys(SP).filter(id => !STARTERS.includes(id) && !SP[id].noWild && id !== 'brumatre'), per = all.length / 10;
  const ids = all.sort((a, b) => total(a) - total(b)), bosses = {};
  for (let band = 0; band < 10; band++) {
    const list = ids.slice(Math.round(band * per), Math.round((band + 1) * per)), fls = [...Array(10)].map((_, i) => band * 10 + 1 + i);
    const boss = band === 0 ? list.slice().sort((a, b) => (SP[b].st[1] - SP[b].st[3]) - (SP[a].st[1] - SP[a].st[3]))[0] : list.slice().sort((a, b) => total(b) - total(a))[0];
    bosses[band * 10 + 10] = boss;
    const rest = list.filter(id => id !== boss), cap = Math.ceil(rest.length / 9);
    fls.forEach(fl => THEMES[fl].pool = []);
    const score = (id, fl) => SP[id].types.reduce((s, t, i) => s + (THEMES[fl].types.includes(t) ? 2 - i : 0), 0);
    for (const id of rest.sort((a, b) => Math.max(...fls.map(f => score(b, f))) - Math.max(...fls.map(f => score(a, f))))) {
      const fl = fls.filter(f => THEMES[f].pool.length < cap).sort((a, b) => score(id, b) - score(id, a) || THEMES[a].pool.length - THEMES[b].pool.length)[0];
      THEMES[fl].pool.push(id);
    }
    THEMES[band * 10 + 10].pool.push(...rest.slice(0, 3)); // le gardien a aussi sa cour
    // raretés recalculées par tranche
    const sc = id => total(id) + SP[id].st[1] * .5, R = CFG.rarity;
    list.slice().sort((a, b) => sc(a) - sc(b)).forEach((id, i) => { let r = R.cut.findIndex(c => i / list.length < c); if (r < 0) r = 4; if (SP[id].stage === 'variant') r = Math.min(4, r + 1); SP[id].rar = r; });
  }
  bosses[50] = bosses[100] = 'brumatre';
  for (const fl in bosses) THEMES[fl].boss = bosses[fl];
  for (const id of Object.keys(SP)) delete SP[id].fl;
  THEMES.forEach((t, fl) => t?.pool.forEach(id => SP[id].fl ??= fl));
  for (const fl in bosses) { SP[bosses[fl]].rar = 4; SP[bosses[fl]].fl ??= +fl; }
  // traces du père replacées là où le décor colle au texte, et lettres plus fréquentes après le 50
  const mv = (a, b) => { if (TRACES[a]) { TRACES[b] = TRACES[a]; delete TRACES[a]; } };
  mv(21, 12); mv(28, 23); mv(47, 18);
  Object.assign(TRACES, {
    55: [null, ["Une lettre est coincée entre deux engrenages. Tu tires doucement pour ne pas la déchirer.", "« Les horloges sont toutes arrêtées, alors je compte avec mes repas. Ce soir, c'était des racines. Je crois que tu as dix ans. Ou onze. Pardon, j'ai dû sauter des repas. »"]],
    65: [null, ["Une bouteille roule au bord de l'eau. Il y a une page dedans, pliée en bateau.", "« Ta mère plie les bateaux mieux que moi, les miens coulent. J'en ai mis quarante à l'eau. Si tu lis celui-ci, dis-lui qu'il y en a un qui a flotté. »"]],
    75: [null, ["Une grande pierre est couverte de charbon. Il a écrit, effacé avec sa manche, et recommencé.", "« J'ai froid aux mains, alors je fais court. J'ai retrouvé un bonbon au miel au fond de ma poche. Je t'en garde la moitié. »"]],
    85: [null, ["Un cahier d'écolier est resté ouvert sur un pupitre. La dernière page est de la main de ton père.", "« Les enfants d'ici apprenaient à porter la lanterne le bras tendu. Moi je t'ai montré le bras plié, c'est pour ça qu'elle te tapait dans le genou. Je suis désolé pour ton genou. »"]],
    95: [null, ["Une lanterne allumée est posée au milieu du chemin. Il y a une feuille pliée dessous.", "« J'ai commencé cette lettre onze fois. Je voulais t'expliquer, et à chaque fois je te raconte ma journée. Il fait beau ici. Tu devrais voir les lucioles, j'en suis à deux cent douze. J'en ai sauté une. Papa. »"]],
  });
})();
const phaseOf = fl => { const r = fl % 10; return r === 0 ? 'gardien' : r <= 3 ? 'calme' : r <= 7 ? 'normal' : 'tendu'; };
const curW = () => save?.map === 'donjon' && DG ? worldOf(DG.fl) : null;
const hasMech = k => curW()?.mech.includes(k);

// ---------- réglages branchés sur la table
Object.assign(CFG, {
  lvl: TOWER.lvl, elite: TOWER.elite,
  bossHp: Object.fromEntries(WORLDS.map(w => [w.boss.fl, w.boss.hp])),
  mobs: fl => fl === 99 ? 0 : Math.round(worldOf(fl).mobs * PHASES[phaseOf(fl)].mobs),
});
CFG.ai.calmAggro = 0;
const aiOf = fl => { const w = worldOf(fl), p = PHASES[phaseOf(fl)]; return { ...w.ai, detect: fl <= CFG.ai.calmFloors ? 3 : w.ai.detect + p.detect, chase: Math.round(w.ai.chase * p.chase) }; };
Object.assign(CFG.ai, { detect: fl => aiOf(fl).detect, chase: fl => fl <= CFG.ai.calmFloors ? 45 : aiOf(fl).chase, step: fl => fl <= CFG.ai.calmFloors ? 12 : aiOf(fl).step, think: fl => fl <= CFG.ai.calmFloors ? 14 : aiOf(fl).think, chasers: fl => worldOf(fl).chasers });
CFG.lvlCap = { until: 100, gap: 3, gapAt: fl => worldOf(fl).cap };

// gardiens tous les 10 étages
for (const w of WORLDS) { THEMES[w.boss.fl].intro = w.boss.intro; THEMES[w.boss.fl].music = 'boss'; }
// pas de fond de neige dans la forêt et le marais : le combat garde le décor du monde
for (let f = 1; f <= 20; f++) if (/snow/.test(THEMES[f]?.bg || '')) THEMES[f].bg = f <= 10 ? 'forest' : 'night_forest';

// ---------- génération : boucles, poison, embuscades, chargeurs, tireurs, corrompus, brillants
const _genW = genFloor;
genFloor = (fl, seed) => {
  const f = _genW(fl, seed); if (f.worldDone) return f; f.worldDone = 1;
  const w = worldOf(fl), R = rng(seed ^ 0x51c3), rows = f.rows, at = (x, y) => rows[y]?.[x];
  const taken = new Set([...f.chests, ...f.mobs, ...f.npcs].map(o => o.x + ',' + o.y).concat([f.start + '', f.stairs + '']));
  for (const o of f.objs) for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) taken.add((o.x + x) + ',' + (o.y + y));
  const sd = (x, y) => Math.abs(x - f.start[0]) + Math.abs(y - f.start[1]);
  for (const o of f.mobs) {
    if (o.boss) { o.lvl = clamp(lvlAt(fl) + TOWER.bossLvl, 2, 100); continue; }
    if (o.guard || o.tame || o.caged || o.ghost || o.still) continue;
    if (w.mech.includes('embuscade') && sd(o.x, o.y) > 6 && R() < .4) { o.amb = 1; rows[o.y] = rows[o.y].slice(0, o.x) + ',' + rows[o.y].slice(o.x + 1); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(o.x + dx, o.y + dy) === '.') rows[o.y + dy] = rows[o.y + dy].slice(0, o.x + dx) + ',' + rows[o.y + dy].slice(o.x + dx + 1); }
    if (w.mech.includes('charge') && R() < .35) o.chg = 1;
    if (w.mech.includes('tirs') && !o.chg && R() < .35) o.rng = 1;
    if (w.mech.includes('corrompus') && R() < .35) { const src = THEMES[1 + Math.floor(R() * 40)].pool; if (src.length) { o.sp = src[Math.floor(R() * src.length)]; o.corrupt = 1; } }
  }
  // deuil : certains Échos sauvages sont tristes (assis, ils ne chassent plus), d'autres sont rongés par le chagrin
  const dk = deuilK(fl);
  if (dk) for (const o of f.mobs) {
    if (o.boss || o.guard || o.gate || o.tame || o.caged || o.ghost || o.amb) continue;
    const r = R();
    if (r < .3 * dk) { o.sad = 1; o.aggro = false; o.still = true; o.chg = o.rng = 0; }
    else if (r < .45 * dk) o.grief = 1;
  }
  // monde 6 : fausses portes et coffres-miroirs (ils scintillent de travers, on peut les repérer)
  if (w.mech.includes('fausses') || w.mech.includes('miroir')) {
    const free = []; for (let y = 1; y < rows.length - 1; y++) for (let x = 1; x < rows[0].length - 1; x++) if (at(x, y) === '.' && !taken.has(x + ',' + y) && sd(x, y) > 5 && Math.abs(x - f.stairs[0]) + Math.abs(y - f.stairs[1]) > 6) free.push([x, y]);
    const take = () => { for (let t = 0; t < 40 && free.length; t++) { const [x, y] = free.splice(Math.floor(R() * free.length), 1)[0]; if (!taken.has(x + ',' + y)) { taken.add(x + ',' + y); return [x, y]; } } return null; };
    if (w.mech.includes('fausses')) { f.fakes = []; for (let i = 0; i < 2 + (fl % 3 === 0 ? 1 : 0); i++) { const p = take(); if (p) f.fakes.push(p); } }
    if (w.mech.includes('miroir')) for (let i = 0; i < 2; i++) { const p = take(); if (p) f.chests.push({ id: 'mir' + i, x: p[0], y: p[1], sz: 1, mirror: 1 }); }
  }
  // monde 7 : marées. Seules des cases dont la fermeture ne coupe ni le portail ni un coffre peuvent être inondées
  if (w.mech.includes('marees')) {
    const H = rows.length, W = rows[0].length, need = [f.stairs, ...f.chests.map(c => [c.x, c.y])];
    const reach = shut => { const seen = new Set([f.start + '']), q = [f.start]; for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen.has(k) || shut.has(k) || !WALK.includes(rows[ny][nx])) continue; seen.add(k); q.push([nx, ny]); } } return need.every(p => seen.has(p + '')); };
    const cand = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (at(x, y) === '=' && !taken.has(x + ',' + y) && sd(x, y) > 4) cand.push([x, y]);
    const shut = new Set();
    for (let t = 0; t < 60 && shut.size < TOWER.tide.n && cand.length; t++) { const [x, y] = cand.splice(Math.floor(R() * cand.length), 1)[0], k = x + ',' + y; shut.add(k); if (!reach(shut)) shut.delete(k); }
    f.tidal = [...shut];
  }
  if (w.mech.includes('poison') || w.mech.includes('elements')) {
    f.poison = []; const [a, b] = TOWER.poison.n;
    for (let n = a + Math.floor(R() * (b - a + 1)), t = 0; n > 0 && t < 600; t++) {
      const x = 1 + Math.floor(R() * (rows[0].length - 2)), y = 1 + Math.floor(R() * (rows.length - 2));
      if ('.,'.includes(at(x, y)) && !taken.has(x + ',' + y) && sd(x, y) > 6) { f.poison.push([x, y]); taken.add(x + ',' + y); n--; }
    }
  }
  const key = 'br' + w.n + '_' + (save?.cycle || 0), cand = f.mobs.filter(o => !o.boss && !o.guard && !o.tame && !o.caged && !o.ghost);
  if (phaseOf(fl) !== 'gardien' && !save?.story?.[key] && cand.length && R() < TOWER.shiny) cand[Math.floor(R() * cand.length)].shiny = 1;
  return f;
};
const _buildW = buildFloor;
buildFloor = () => {
  _buildW();
  const f = LASTF || genFloor(save.dun.fl, save.dun.seed);
  DG.poison = new Set((f.poison || []).map(p => p + '')); DG.shots = []; DG.gust = null;
  DG.nextGust = tick + TOWER.wind.every;
};

// ---------- IA par monde
const sees = (o, d) => { // ligne de vue : pas d'aggro à travers arbres et murs
  let x = o.x, y = o.y; const tx = P.x, ty = P.y, n = Math.max(Math.abs(tx - x), Math.abs(ty - y));
  if (n > d) return false;
  for (let i = 1; i < n; i++) { const cx = Math.round(o.x + (tx - o.x) * i / n), cy = Math.round(o.y + (ty - o.y) * i / n); if (!'.,=F~'.includes(tileAt(cx, cy))) return false; }
  return true;
};
const aligned = (o, r) => (o.x === P.x || o.y === P.y) && Math.abs(o.x - P.x) + Math.abs(o.y - P.y) <= r && Math.abs(o.x - P.x) + Math.abs(o.y - P.y) >= 2 && sees(o, r);
const _mobTickW = mobTick;
mobTick = () => {
  if (!DG) return _mobTickW();
  const C = TOWER.charge, S = TOWER.shot, fl = DG.fl;
  for (const o of DG.mobs) {
    if (o.amb) { // caché dans les herbes : se révèle à 2 cases avec « ! » et un délai
      if (Math.abs(o.x - P.x) + Math.abs(o.y - P.y) <= 2 && sees(o, 2)) { o.amb = 0; o.alert = tick; o.seen = 1; o.last = tick; o.cd = CFG.ai.spot; sfx('Growl1.wav', .3); }
      else { o.cd = 999; continue; }
    }
    if (o.wind) { // préparation d'une charge ou d'un tir
      o.cd = 999;
      if (tick - o.wind.t >= o.wind.n) {
        const [dx, dy] = o.wind.d;
        if (o.wind.k === 'chg') { if (hasMech('feinte') && Math.random() < C.feint) { o.alert = tick; } else o.dash = C.range + 1; o.ccd = tick + C.cd; }
        else { DG.shots.push({ x: o.x + dx * .5, y: o.y + dy * .5, dx, dy }); o.ccd = tick + S.cd; sfx('cry2.ogg', .2); }
        o.wind = null; o.cd = 20;
      }
      continue;
    }
    if (o.dash > 0 && o.t >= 1) {
      const [dx, dy] = o.dashD || [0, 0], nx = o.x + dx, ny = o.y + dy;
      if (!o.dashD || !mobFree(nx, ny)) { o.dash = 0; o.dashD = null; o.cd = 30; continue; }
      o.fx = o.x; o.fy = o.y; o.x = nx; o.y = ny; o.t = 0; o.stepF = 3; o.dash--; o.cd = 999; if (!o.dash) { o.dashD = null; o.cd = 30; }
      continue;
    }
    if (!o.seen || o.boss || mode !== 'world' || lock) continue;
    if ((o.chg || o.rng) && (o.ccd || 0) < tick && o.t >= 1 && aligned(o, o.chg ? C.range : S.range)) {
      const d = [Math.sign(P.x - o.x), Math.sign(P.y - o.y)];
      o.wind = { k: o.chg ? 'chg' : 'rng', t: tick, n: o.chg ? C.wind : S.wind, d, x: P.x, y: P.y }; if (o.chg) o.dashD = d; o.alert = tick; o.cd = 999;
    }
  }
  const r = _mobTickW();
  if (DG) for (const o of DG.mobs) if (o.dash > 0 || o.wind || o.amb) o.stepF = o.dash > 0 ? 3 : o.stepF;
  return r;
};

// ---------- mécaniques de monde (tick)
function worldTick() {
  if (save?.map !== 'donjon' || !DG || mode !== 'world') return;
  const lead = save.team.find(m => m.hp > 0);
  // projectiles visibles et esquivables
  for (const s of DG.shots) {
    s.x += s.dx * TOWER.shot.speed; s.y += s.dy * TOWER.shot.speed;
    const tx = Math.round(s.x), ty = Math.round(s.y);
    if (!'.,=F~'.includes(tileAt(tx, ty))) s.dead = 1;
    else if (tx === P.x && ty === P.y && lead && !lock) { s.dead = 1; flash = tick; lead.hp = Math.max(1, lead.hp - Math.ceil(stat(lead, 'hp') * TOWER.shot.dmg)); sfx('Growl1.wav', .25); floatTxt('-' + Math.ceil(stat(lead, 'hp') * TOWER.shot.dmg) + ' PV'); }
  }
  DG.shots = DG.shots.filter(s => !s.dead);
  // poison : dégâts si on reste dessus
  if (DG.poison.size && lead && !P.moving && DG.poison.has(P.x + ',' + P.y)) {
    DG.pz = (DG.pz || 0) + 1;
    if (DG.pz % TOWER.poison.every === 0) { const d = Math.max(1, Math.ceil(stat(lead, 'hp') * TOWER.poison.dmg)); lead.hp = Math.max(1, lead.hp - d); floatTxt(`Poison -${d} PV`); }
  } else DG.pz = 0;
  // rafales : annoncées par des traits de vent à l'écran, puis le joueur glisse d'une case
  const push = hasMech('vent') || hasMech('gravite') || hasMech('courant');
  if (push && !lock) {
    if (!DG.gust && tick >= DG.nextGust - TOWER.wind.warn) { const d = pick(Object.keys(DIRS)); DG.gust = { d, at: DG.nextGust }; }
    if (DG.gust && tick >= DG.gust.at) {
      const [dx, dy] = DIRS[DG.gust.d]; if (!P.moving && walkable(P.x + dx, P.y + dy)) { P.tx = P.x + dx; P.ty = P.y + dy; P.prog = 0; P.moving = true; netStep(P.tx, P.ty); }
      DG.gust = null; DG.nextGust = tick + TOWER.wind.every;
    }
  }
}
const FLOATS = [];
function floatTxt(t) { FLOATS.push({ t, at: tick }); }

// ---------- dessin
const DARK = {};
function darkMask(R) { if (DARK[R]) return DARK[R]; const c = mkCanvas(R * 2, R * 2), x = c.getContext('2d'); x.fillStyle = 'rgba(4,4,12,.86)'; x.fillRect(0, 0, R * 2, R * 2); x.globalCompositeOperation = 'destination-out'; const gr = x.createRadialGradient(R, R, R * .25, R, R, R); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, R * 2, R * 2); return DARK[R] = c; }
function worldDraw() {
  if (save?.map !== 'donjon' || !DG) return;
  const T = 16 * Z, W = cv.width, H = cv.height, sx = x => Math.round(x * Z - cam.x), sy = y => Math.round(y * Z - cam.y), w = worldOf(DG.fl);
  const ppx0 = (P.x * 16 + (P.tx - P.x) * P.prog) * Z - cam.x + T / 2, ppy0 = (P.y * 16 + (P.ty - P.y) * P.prog) * Z - cam.y + T / 2, ppx = Math.round(ppx0), ppy = Math.round(ppy0);
  // annonces de charge / tir : ligne rouge sur le sol
  for (const o of DG.mobs) if (o.wind) {
    const [dx, dy] = o.wind.d, k = (tick - o.wind.t) / o.wind.n; g.fillStyle = `rgba(232,72,56,${.18 + .3 * k * (Math.floor(tick / 5) % 2)})`;
    for (let i = 1; i <= (o.wind.k === 'chg' ? TOWER.charge.range : TOWER.shot.range); i++) { const x = o.x + dx * i, y = o.y + dy * i; if (!'.,=F~'.includes(tileAt(x, y))) break; g.fillRect(sx(x * 16 + 2), sy(y * 16 + 2), T - 4 * Z, T - 4 * Z); }
  }
  for (const s of DG.shots) { const X = sx(s.x * 16 + 8), Y = sy(s.y * 16 + 6); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(X, Y, 3 * Z, 0, 7); g.fill(); g.fillStyle = 'rgba(255,200,80,.35)'; g.beginPath(); g.arc(X, Y, 6 * Z, 0, 7); g.fill(); }
  // traits de vent avant une rafale
  if (DG.gust) {
    const [dx, dy] = DIRS[DG.gust.d], k = 1 - Math.max(0, DG.gust.at - tick) / TOWER.wind.warn; g.fillStyle = `rgba(236,224,196,${.12 + k * .3})`;
    for (let i = 0; i < 26; i++) { const sp2 = 5 + i % 4 * 2, X = ((i * 397 + dx * tick * sp2 * Z / 2) % W + W) % W, Y = ((i * 241 + dy * tick * sp2 * Z / 2) % H + H) % H, l = (10 + i % 3 * 6) * Z; g.fillRect(Math.round(X), Math.round(Y), dx ? l : Z, dy ? l : Z); }
  }
  // brume violette du dernier monde
  if (w.mech.includes('brume')) { g.fillStyle = `rgba(90,30,140,${.12 + Math.sin(tick / 90) * .03})`; g.fillRect(0, 0, W, H); }
  // obscurité : la lanterne éclaire un rayon, les cristaux brillent près des coffres
  if (w.light) {
    if (!window.ATMO?.lit) { const R = Math.round(T * w.light), m = darkMask(R); g.drawImage(m, ppx - R, ppy - R); g.fillStyle = 'rgba(4,4,12,.86)';
    g.fillRect(0, 0, W, Math.max(0, ppy - R)); g.fillRect(0, ppy + R, W, H); g.fillRect(0, ppy - R, Math.max(0, ppx - R), R * 2); g.fillRect(ppx + R, ppy - R, W, R * 2); }
    for (const c of DG.chests) { const k = (Math.sin(tick / 12 + c.x) + 1) / 2; for (const [ox, oy] of [[-6, -2], [14, 4], [4, 14]]) { g.fillStyle = `rgba(150,230,255,${.4 + k * .5})`; const X = sx(c.x * 16 + ox), Y = sy(c.y * 16 + oy); g.fillRect(X, Y, 2 * Z, 4 * Z); g.fillRect(X - Z, Y + Z, 4 * Z, 2 * Z); } }
    const st = DG.stairs; g.fillStyle = `rgba(185,160,255,${.35 + Math.sin(tick / 15) * .2})`; g.beginPath(); g.arc(sx(st[0] * 16 + 8), sy(st[1] * 16 + 8), T * .7, 0, 7); g.fill();
  }
  // brillants : luciole dorée
  for (const o of DG.mobs) if (o.shiny && !o.amb) { const [px, py] = mobPos(o); for (let i = 0; i < 3; i++) { const a = tick / 20 + i * 2.1; g.fillStyle = 'rgba(255,215,90,.9)'; g.fillRect(sx(px + 8 + Math.cos(a) * 12), sy(py - 6 + Math.sin(a) * 8), 2 * Z, 2 * Z); } }
  // textes flottants
  g.textAlign = 'center'; g.font = `${8 * Math.max(1, Math.round(6 * Z / 8))}px ${FONT}`;
  for (let i = FLOATS.length; i--;) { const f = FLOATS[i], e = tick - f.at; if (e > 70) { FLOATS.splice(i, 1); continue; } g.fillStyle = `rgba(255,120,110,${1 - e / 70})`; g.fillText(f.t, ppx, ppy - T * 1.2 - e * .6); }
}
const _groundW = drawGroundFast;
drawGroundFast = (m, x0, y0, x1, y1, T, wf) => {
  _groundW(m, x0, y0, x1, y1, T, wf);
  if (save?.map !== 'donjon' || !DG?.poison?.size) return;
  for (const p of DG.poison) { const [x, y] = p.split(',').map(Number); if (x < x0 || x > x1 || y < y0 || y > y1) continue; const X = x * T - cam.x, Y = y * T - cam.y, k = Math.sin(tick / 20 + x) * .06;
    g.fillStyle = `rgba(120,40,160,${.55 + k})`; g.beginPath(); g.ellipse(X + T / 2, Y + T * .6, T * .42, T * .26, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(200,120,255,.5)'; g.fillRect(X + T * .3, Y + T * .45, T * .12, T * .08); }
};
const _drawMobW = drawMob;
drawMob = (o, labels, T) => {
  if (o.amb) return; // caché dans les herbes
  if (o.corrupt || o.shiny) { g.save(); if (GFX.glow) g.filter = o.corrupt ? 'hue-rotate(250deg) saturate(1.7) brightness(.8)' : 'sepia(.6) saturate(2.5) brightness(1.15)'; }
  _drawMobW(o, labels, T);
  if (o.corrupt || o.shiny) g.restore();
};
const _storyDrawW = storyDraw;
storyDraw = () => { _storyDrawW(); worldDraw(); };
const _storyTickW = storyTick;
storyTick = () => { _storyTickW(); worldTick(); };

// ---------- combat : gardiens annoncés, protection, renfort, multijoueur, brillants
let CURMOB = null;
const _mobFightW = mobFight;
mobFight = async o => { CURMOB = o; try { return await _mobFightW(o); } finally { CURMOB = null; } };
const _battleW = battle;
battle = async o => {
  if (o.floor && o.wild) {
    const n = !o.boss && CO.s && coVoit() ? 1 : 0;
    const again = o.wild.boosted; o.wild.boosted = 1; // déjà renforcé avant une fuite
    if (n && !again) boost(o.wild, 'hp', Math.round(stat(o.wild, 'hp') * TOWER.multiHp * n));
    if (CURMOB?.shiny && !again) { o.wild.shiny = 1; save.story ||= {}; save.story['br' + worldOf(o.floor).n + '_' + (save.cycle || 0)] = 1; boost(o.wild, 'atk', Math.round(stat(o.wild, 'atk') * .1)); boost(o.wild, 'def', Math.round(stat(o.wild, 'def') * .1)); }
    if (CURMOB?.corrupt && !again) { o.wild.corrupt = 1; boost(o.wild, 'atk', Math.round(stat(o.wild, 'atk') * .1)); }
  }
  const r = await _battleW(o); return r;
};
const _sayW = say;
say = async (text, auto) => {
  if (B?.wild && B.foe && /sauvage apparaît/.test(text)) { if (B.foe.shiny) text += ' Il brille d\'une lueur dorée !'; else if (B.foe.corrupt) text += ' Sa brume est violette, corrompue.'; }
  $('#dialog').classList.toggle('danger', /te chassent|Rafale|gravité|courant|bloque l'escalier|Alarme/.test(text));
  return _sayW(text, auto);
};
const _turnW = runTurn;
runTurn = async act => {
  if (!B) return _turnW(act);
  B.turns = (B.turns || 0) + 1;
  const w = B.floor ? worldOf(B.floor) : null;
  const r = await _turnW(act);
  if (r || !B || !B.foe || B.foe.hp <= 0) return r;
  if (w?.mech.includes('renfort') && B.wild && !B.boss && !B.called && B.turns >= 5) {
    B.called = 1; const m = towerMon(pick(THEMES[B.floor].pool), Math.max(2, B.foe.lvl - 2)); m.mp ??= maxMp(m); await loadMon(m.id);
    B.foeTeam.push(m); B.multi = 1; await say(`${nm(B.foe)} pousse un cri. Un ${nm(m)} arrive en renfort derrière lui !`, 1500);
  }
  return r;
};
const _aiW = aiPick;
aiPick = () => {
  const w = B?.floor ? worldOf(B.floor) : null, f = B?.foe;
  if (w?.mech.includes('protection') && f && !B.prot && f.hp < stat(f, 'hp') * .3) {
    const k = f.moves.find(k => MOVES[k][4] && MOVES[k][4].startsWith('me+def') && mpCost(k) <= curMp(f));
    if (k) { B.prot = 1; return k; }
  }
  return _aiW();
};
const _catchW = catchChance;
catchChance = (f, mult) => { const p = _catchW(f, mult); if (!B?.floor) return p; return clamp(p * worldOf(B.floor).capture * (f.shiny ? 2 : 1), CFG.capture.min, CFG.capture.max); };

// ---------- paliers : récompense, fragment d'histoire, réaction d'Ysolde
Object.assign(ITEMS, { bottes: ['Bottes de brume', '+15 % de chances de fuite, pour toujours'] });
ITEM_ICON.bottes = 'bottes';
const _victW = victory;
victory = async fl => {
  const w = WORLDS.find(w => w.boss.fl === fl), first = w && !(save.story ||= {})['pal' + fl];
  await _victW(fl);
  if (!w || !first) return;
  save.story['pal' + fl] = 1; save.story.ypal = fl;
  await script(async () => {
    for (const l of w.frag) await say(l);
    for (const [k, n, label] of w.reward) { if (k === 'bottes') save.flags.bottes = 1; else save.bag[k] = (save.bag[k] || 0) + n; await say(`Palier ${fl} : tu reçois ${n > 1 ? n + ' ' : ''}${label}.`, 1400); }
    store();
  });
};
const YPAL = { 10: "Ysolde : Tu as battu le gardien du dixième ? Ton père y avait passé trois semaines. Il avait un œil au beurre noir et il voulait que j'invite les voisins.", 20: "Ysolde : Enlève ces bottes avant d'entrer, tu sens la vase. Je fais du thé. Tu me raconteras, et tu n'es pas obligé de me raconter que les bons moments.", 30: "Ysolde : Tu es passé à Nocturne ? J'y ai travaillé un hiver, au café. Je cassais deux tasses par jour, et Ozan ne disait rien, il comptait.", 40: "Ysolde : J'ai dû rallonger ta veste de trois doigts. Je l'ai mise sur la chaise. Armand m'a demandé des nouvelles du petit, et je ne savais plus de qui il parlait." };
const ys = NPCS.bourg.find(n => n.id === 'ysolde'), _ysTalk = ys.talk;
ys.talk = async () => {
  const p = save.story?.ypal;
  if (p && YPAL[p] && !save.story['ys' + p]) { save.story['ys' + p] = 1; healAll(); await say(YPAL[p]); return; }
  return _ysTalk();
};

// ---------- gardiens de passage : dès l'étage 4, on ne rejoint pas le portail sans au moins 2 combats
// Deux « coupes » disjointes entre l'arrivée et le portail : chaque chemin traverse un gardien de la coupe A
// (vers le tiers du trajet) et un de la coupe B (vers les trois quarts). Ils ne bougent pas, ne se chassent pas,
// et restent en place après une fuite.
const GATE = { from: 4, maxPerCut: 3 };
function gateLayout(f) {
  const H = f.rows.length, W = f.rows[0].length, blk = new Set();
  for (const o of f.objs) { const s = OBJ[o.k], w = o.w || Math.ceil(s[3] / 16), h = o.h || Math.ceil(s[4] / 16); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) blk.add((o.x + x) + ',' + (o.y + y)); }
  for (const c of f.chests) blk.add(c.x + ',' + c.y);
  for (const n of f.npcs) blk.add(n.x + ',' + n.y);
  const [ex, ey] = f.stairs, goal = ex + ',' + ey;
  const ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H && (WALK.includes(f.rows[y][x]) || (x === ex && y === ey)) && !blk.has(x + ',' + y);
  const path = stop => {
    const from = new Map([[f.start + '', null]]), q = [f.start];
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i];
      if (x + ',' + y === goal) { const p = []; for (let k = goal; k; k = from.get(k)) p.unshift(k.split(',').map(Number)); return p; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (!from.has(k) && ok(nx, ny) && !stop.has(k)) { from.set(k, x + ',' + y); q.push([nx, ny]); } }
    }
    return null;
  };
  // coupe : on choisit sur le chemin une case de couloir étroit (3 cases de large au plus),
  // on resserre le couloir avec des arbres autour d'elle et on y met le gardien
  const walls = new Set();
  const across = (p, i, stop) => {
    const [x0, y0] = p[i - 1], [x, y] = p[i], [x2, y2] = p[i + 1];
    if (x0 !== x2 && y0 !== y2) return null; // virage
    const px = y0 === y2 ? 0 : 1, py = y0 === y2 ? 1 : 0, side = [];
    for (const sg of [1, -1]) for (let k = 1; k <= 3; k++) { const nx = x + px * k * sg, ny = y + py * k * sg, kk = nx + ',' + ny; if (!ok(nx, ny) || stop.has(kk)) break; side.push(kk); }
    return side.length <= 2 ? side : null;
  };
  const near = (k, set) => { const [x, y] = k.split(',').map(Number); return [...set].some(v => { const [vx, vy] = v.split(',').map(Number); return Math.abs(vx - x) + Math.abs(vy - y) < 4; }); };
  const cut = (frac, avoid) => {
    const G = new Set();
    for (let n = 0; n < GATE.maxPerCut; n++) {
      const p = path(G); if (!p) return G;
      const L = p.length; let best = null, bs = 1e9;
      for (let i = 4; i < L - 4; i++) {
        const k = p[i] + '', sd = across(p, i, G); if (!sd || avoid.has(k) || near(k, avoid) || sd.some(t => walls.has(t))) continue;
        const sc = sd.length * 2 + Math.abs(i / L - frac) * 10; if (sc < bs) { bs = sc; best = [k, sd]; }
      }
      if (!best) return null;
      G.add(best[0]); for (const t of best[1]) { walls.add(t); blk.add(t); }
    }
    return path(G) ? null : G;
  };
  const wl = new Set(blk);
  for (const [fa, fb] of [[.33, .72], [.25, .8], [.42, .62]]) {
    blk.clear(); for (const k of wl) blk.add(k); walls.clear();
    const A = cut(fa, new Set()); if (!A) continue;
    const B = cut(fb, new Set([...A, ...walls])); if (!B) continue;
    return { gates: [...A, ...B].map(k => k.split(',').map(Number)), walls: [...walls].map(k => k.split(',').map(Number)) };
  }
  return null;
}
// accès garanti : portail et coffres atteignables, même marée haute
function reachOK(f, shut = []) {
  const H = f.rows.length, W = f.rows[0].length, blk = new Set(shut);
  for (const o of f.objs) { const s = OBJ[o.k], w = o.w || Math.ceil(s[3] / 16), h = o.h || Math.ceil(s[4] / 16); for (let y = o.k.startsWith('cabin') ? 2 : 0; y < h; y++) for (let x = 0; x < w; x++) blk.add((o.x + x) + ',' + (o.y + y)); }
  const seen = new Set([f.start + '']), q = [f.start];
  for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen.has(k) || blk.has(k)) continue; if (!WALK.includes(f.rows[ny][nx]) && k !== f.stairs + '') continue; seen.add(k); q.push([nx, ny]); } }
  return [f.stairs, ...f.chests.map(c => [c.x, c.y])].every(p => seen.has(p + '') || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has((p[0] + dx) + ',' + (p[1] + dy))));
}
const _genReach = genFloor;
genFloor = (fl, seed) => {
  let f = _genReach(fl, seed);
  for (let k = 1; k <= 12 && !reachOK(f); k++) f = _genReach(fl, seed + 7717 * k);
  return f;
};
const _genGate = genFloor;
genFloor = (fl, seed) => {
  let f = _genGate(fl, seed); if (f.gateDone || fl < GATE.from || THEMES[fl].boss || fl === 99) return f;
  // plan sans passage à garder : on reprend l'étage avec une autre graine (toujours la même, donc stable)
  for (let k = 1; k <= 8 && !gateLayout(f); k++) f = _genGate(fl, seed + 1013 * k);
  f.gateDone = 1;
  const R = rng(seed ^ 0x6a7e), pool = THEMES[fl].pool, norm = f.mobs.filter(o => !o.boss && !o.guard && !o.tame), lvl = norm.length ? norm.map(o => o.lvl).sort((a, b) => a - b)[norm.length >> 1] : lvlAt(fl);
  const lay = gateLayout(f), spots = lay ? lay.gates : []; f.gates = spots.length;
  if (lay) {
    const rows = f.rows.map(r => [...r]);
    for (const [x, y] of lay.walls) { rows[y][x] = 'T'; for (let i = f.mobs.length; i--;) if (f.mobs[i].x === x && f.mobs[i].y === y) f.mobs.splice(i, 1); }
    f.rows = rows.map(r => r.join('')); f.walls = lay.walls;
  }
  for (const [x, y] of spots) {
    for (let i = f.mobs.length; i--;) if (!f.mobs[i].boss && !f.mobs[i].gate && Math.abs(f.mobs[i].x - x) + Math.abs(f.mobs[i].y - y) <= 1) f.mobs.splice(i, 1);
    f.mobs.push({ id: `g${x}_${y}`, sp: pool[Math.floor(R() * pool.length)], lvl, x, y, aggro: true, still: true, gate: true });
  }
  return f;
};
const _genTide = genFloor;
genFloor = (fl, seed) => { const f = _genTide(fl, seed); if (f.tidal?.length && !f.tideOk) { const keep = []; for (const t of f.tidal) if (reachOK(f, [...keep, t])) keep.push(t); f.tidal = keep; f.tideOk = 1; } return f; };
// contrôle final avec les vraies collisions : portail accessible coffres fermés, et 2 gardiens à battre même coffres ouverts
function gatesCrossed(f, solid) {
  const m = { name: '', rows: f.rows, objs: f.objs, warp: () => null, signs: {}, gwall: new Set() }; prepMap(m); // gwall : mêmes collisions qu'en jeu, on passe derrière le haut des maisons
  const G = new Set(f.mobs.filter(o => o.gate).map(o => o.x + ',' + o.y)), C = new Set(solid.map(o => o.x + ',' + o.y)), end = f.stairs + '', D = new Map([[f.start + '', 0]]), q = [f.start];
  while (q.length) {
    const [x, y] = q.shift(), d = D.get(x + ',' + y);
    for (const [a, b] of Object.values(DIRS)) {
      const nx = x + a, ny = y + b, k = nx + ',' + ny; if (k !== end && (!WALK.includes(f.rows[ny]?.[nx] || 'T') || m.block.has(k) || C.has(k))) continue;
      const w = d + (G.has(k) ? 1 : 0); if (D.has(k) && D.get(k) <= w) continue; D.set(k, w); if (G.has(k)) q.push([nx, ny]); else q.unshift([nx, ny]);
    }
  }
  return D.has(end) ? D.get(end) : -1;
}
const floorOK = (f, fl) => gatesCrossed(f, [...f.chests, ...f.npcs]) >= 0 && (fl < GATE.from || THEMES[fl].boss || fl === 99 || gatesCrossed(f, []) >= 2);
const _genSafe = genFloor;
genFloor = (fl, seed) => {
  let f = _genSafe(fl, seed);
  for (let k = 1; k <= 25 && !floorOK(f, fl); k++) f = _genSafe(fl, seed + 5003 * k);
  return f;
};
// un gardien de passage reste en place après une fuite et laisse le temps de reculer
const _mobFightG = mobFight;
mobFight = async o => {
  if (!o.gate) return _mobFightG(o);
  if (!o.told) { o.told = 1; await say(`${SP[o.sp].name} te barre le passage. Il ne bougera pas tant que tu ne l'as pas battu.`, 1500); }
  return _mobFightG(o);
};
// repère des gardiens de passage : cercle de garde au sol et petite épée pixel au-dessus
const SWORD = ['....k', '...kp', '..kp.', 'kkp..', '.kk..', 'k.k..'];
const _drawMobG = drawMob;
drawMob = (o, labels, T) => {
  if (o.gate) {
    const [px, py] = mobPos(o), cx = px * Z - cam.x + T / 2, cy = py * Z - cam.y + T * .92, k = (Math.sin(tick / 18) + 1) / 2;
    g.strokeStyle = `rgba(196,80,63,${.45 + k * .35})`; g.lineWidth = Z; g.beginPath(); g.ellipse(cx, cy, T * .55, T * .2, 0, 0, 7); g.stroke();
  }
  _drawMobG(o, labels, T);
  if (o.gate) {
    const [px, py] = mobPos(o), s = Z * 1.5, x0 = px * Z - cam.x + T / 2 - 2.5 * s, y0 = py * Z - cam.y - T * .55 + Math.sin(tick / 20) * Z;
    SWORD.forEach((r, y) => [...r].forEach((c, x) => { if (c === '.') return; g.fillStyle = c === 'k' ? '#241d12' : '#ece0c4'; g.fillRect(x0 + x * s, y0 + y * s, s, s); }));
  }
};
