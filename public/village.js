// Échos d'Aubrume : Cendrebourg, le village de départ. La place, la fontaine, le jardin et deux maisons où entrer.
// Le haut du village (lignes 0 à 15) garde ses coordonnées : sauvegardes, quêtes, souvenirs et sorties s'y accrochent.
// Les cartes de l'intro, de la fête et des souvenirs copient celle-ci : elles ont donc la même place.
{
  const m = MAPS.bourg, r = m.rows.slice(0, 16);
  r.push(
    'TT.........==.........TT', 'TTT.......====.......TTT', 'TT......========......TT', 'T.....============.....T', 'T.....============.....T', 'T.....============.....T',
    'T.....============.....T', 'T.....============.....T', 'T======================T', 'T.....============.....T', 'T......==========......T', 'T..F....========....F..T',
    'T.F.F......==......F.F.T', 'TT.........==..........T', 'TT~~~~.....==...F.F.F..T', 'TT~~~~~....==....F.F...T', 'TT~~~~~...====..F.F.F..T', 'TTT~~~...======........T', 'TTTTT....======.......TT', 'TTTTTTTTTTTTTTTTTTTTTTTT');
  m.rows = r;
  // place pavée : matière dessinée dans decor.js, anneaux centrés sur la fontaine
  m.pave = new Set(); m.paveC = [12 * 16, 23.2 * 16]; for (let y = 17; y < 28; y++) for (let x = 5; x < 19; x++) if (r[y][x] === '=') m.pave.add(x + ',' + y);
  for (let y = 32; y < 35; y++) for (let x = 9; x < 15; x++) if (r[y][x] === '=') m.pave.add(x + ',' + y);

  // sixième nombre d'un dessin : rangées du bas qui bloquent, le reste passe devant le joueur
  OBJ.vo_fer[5] = 1; vFontaine('fontaineB', ['#4e5a62', '#84949a', '#c2cfcd'], ['#1f4a5c', '#4f9aa8', '#d8fff4']); OBJ.fontaineB[5] = 3;
  const bat = (k, s) => { const c = batC({ w: 5, h: 5, mh: 1.8, d: 2, seed: s.seed, forme: 'pignon', tex: 'colomb', toit: s.toit, mur: ['#b89c74', '#dcc49a', '#f0dfba'], ouvert: 1, chem: 1, fleurs: 1, ens: s.ens, store: s.store }); IMG['tiles/' + k] = c; OBJ[k] = [k, 0, 0, c.width, c.height]; };
  bat('cabin_epicerie', { seed: 11, toit: ['#22525a', '#34747a', '#5aa39c'], ens: 'bag', store: '#4a9a8c' });
  bat('cabin_veillee', { seed: 23, toit: ['#5e2c34', '#8a4246', '#b4685c'], ens: 'lamp' });
  vSprite('vb_lanterne', 32, 64, R => vPx(R, ['..............KKKK..............', '..............KGGK..............', '.............KGggGK.............', '..........KKKKggggKKKK..........', '........KKGGGGGGGGGGGGKK........', '.......KGGGGggggggggGGGGK.......', '......KKKKKKKKKKKKKKKKKKKK......', '.......KbbbbbbbKKbbbbbbbK.......', '......KgKKKKKKKKKKKKKKKKgK......', '......KgKtccccCKKCcccctKgK......', '......KgKtcCCCwKKwCCCctKgK......', '......KgKtcCCwwKKwwCCctKgK......', '......KgKtccCCwKKwCCcctKgK......', '......KgKtccccCKKCcccctKgK......', '......KgKtcccccKKccccctKgK......', '......KgKtccccCKKCcccctKgK......', '......KgKtcccccKKccccctKgK......', '......KgKtccccCKKCcccctKgK......', '......KgKtcccccKKccccctKgK......', '......KgKtcccccKKccccctKgK......', '......KgKttccccKKccccttKgK......', '......KgKttcccCKKCcccttKgK......', '......KgKtttccCKKCcctttKgK......', '......KgKKKKKKKKKKKKKKKKgK......', '......KKKKKKKKKKKKKKKKKKKK......', '.......KbbbbbbbKKbbbbbbbK.......', '........KKKKKKKKKKKKKKKK........', '..........KKKKKKKKKKKK..........', '.............KPppPK.............', '.............KPppPK.............', '.............KPppPK.............', '.............KPppPK.............', '.............KPppPK.............', '.............KPppPK.............', '............KggGGggK............', '.............KPppPK.............', '.............KPppPK.............', '.............KPppPK.............', '.............KPppPK.............', '.............KPppPK.............', '.............KPppPK.............', '.............KPppPK.............', '.............KPppPK.............', '.............KPppPK.............', '.........KKKKKKKKKKKKKK.........', '........KSSSSSSSSSSSSSSK........', '........KsSSSSSSSSSSSSsK........', '........KsssSssssssSsssK........', '........KKKKKKKKKKKKKKKK........', '...KKKKKKKKKKKKKKKKKKKKKKKKKK...', '...KSSSSSSSSSSSSSSSSSSSSSSSSK...', '...KsSsssssssSssssSsssssssSsK...', '...KsssnnsnnsnssssnsnnsnnsssK...', '...KsnsssnsnssnssnssnsnsssnsK...', '...KssssssssssssssssssssssssK...', '...KsnnsnsnnsnssssnsnnsnsnnsK...', '...KssssssssssssssssssssssssK...', '...KddddddddddddddddddddddddK...', '..KKKKKKKKKKKKKKKKKKKKKKKKKKKK..', '..KSSSSSSSSSSSSSSSSSSSSSSSSSSK..', '..KssssssssssssssssssssssssssK..', '..KddddddddddddddddddddddddddK..', '..KKKKKKKKKKKKKKKKKKKKKKKKKKKK..', '................................'], { g: '#c9a45c', G: '#efd690', b: '#8a6a34', t: '#2c6a5e', c: '#5fd8b4', C: '#b8ffe6', w: '#ffffff', P: '#9c6c44', p: '#6a4428', s: '#84949a', S: '#c2cfcd', d: '#5c6870', n: '#3e4a52' })); OBJ.vb_lanterne[5] = 1;
  vSprite('vb_souche', 32, 26, R => vPx(R, ['................................', '................................', '.......KKKKKKKKKKKKKKKKKK.......', '.....KKrrrrrrrrrrrrrrrrrrKK.....', '....KrrRRRRRRRRRRRRRRRRRRrrK....', '....KrRrrrrrrrrrrrrrrrrrrRrK....', '....KrRrRRRRRRRRRRRRRRRRrRrK....', '....KrRrRrrrrrrrrrrrrrrRrRrK....', '....KKrrRRRRRRRRRRRRRRRRrrKK....', '....KBbKKKKKKKKKKKKKKKKKKbdK....', '....KBbbdbbmmbdbbbbbdbbbbddK....', '....KBbbdbmMmmdbbbbbdbbmbddK....', '....KBbbdbbbbbdbbbbbdbbbbddK....', '....KBbbdbbbbKKKKKKbdbbbbddK....', '....KBbbdbbbbKoOOoKbdbbbbddK....', '....KBbbdbbbbKoooOKbdbbbbddK....', '....KBbbdbbbbKooOyKbdbbbbddK....', '....KBbbdbbbbKoooOKbdbbbbddK....', '....KBbbdbbbbKoooOKbdbbbbddK....', '....KBbbdbbbbKoooOKbdbbbbddK....', '....KBbbdbmmbKKKKKKbdbbmmddK....', '....KBmmMmmMmmmmmmmMmmmMmddK....', '...KBbbbKKKKKKKKKKKKKKKKbbdK....', '..KBbbK..................KbbdK..', '.KBbK......................KbdK.', '.KKKK......................KKKK.'], { b: '#7a5234', B: '#9c6c44', d: '#4e3220', r: '#d8b07a', R: '#b08050', m: '#5c8a4c', M: '#86b06a', o: '#c9a45c', O: '#8a6a34', y: '#f7e0a0' }));
  OBJ.vb_souche[5] = 1;
  vSprite('vb_marelle', 16, 48, R => { for (const [x, y, w] of [[4, 40, 8], [4, 32, 8], [0, 24, 8], [8, 24, 8], [4, 16, 8], [0, 8, 8], [8, 8, 8]]) { R(x, y, w, 1, '#f4ecd8aa'); R(x, y + 7, w, 1, '#f4ecd8aa'); R(x, y, 1, 8, '#f4ecd8aa'); R(x + w - 1, y, 1, 8, '#f4ecd8aa'); } R(4, 1, 8, 1, '#7fe7d2bb'); R(3, 2, 1, 5, '#7fe7d2bb'); R(12, 2, 1, 5, '#7fe7d2bb'); R(6, 11, 3, 1, '#f2a0c8bb'); });
  vSprite('vb_coeur', 16, 16, R => { R(2, 3, 4, 2, '#f2a0c8cc'); R(9, 3, 4, 2, '#f2a0c8cc'); R(1, 5, 13, 3, '#f2a0c8cc'); R(3, 8, 9, 2, '#f2a0c8cc'); R(5, 10, 5, 2, '#f2a0c8cc'); R(7, 12, 1, 1, '#f2a0c8cc'); });

  const obj = (k, x, y, o) => m.objs.push({ k, x, y, ...o });
  obj('cabin_epicerie', 1, 19, { door: [2, 4], act: 'vi_epicerie', label: 'Épicerie de Perrine' }); obj('cabin_veillee', 18, 19, { door: [2, 4], act: 'vi_veillee', label: 'La Veillée' });
  obj('fontaineB', 9, 19, { act: 'vb_fontaine' }); obj('vb_lanterne', 11, 30, { act: 'vb_lanterne' }); obj('vb_souche', 1, 27, { act: 'vb_souche' });
  for (const [x, y] of [[10, 6], [13, 6], [9, 12], [14, 12], [7, 17], [16, 17], [7, 25], [16, 25], [9, 29], [14, 29]]) obj('vo_fer', x, y);
  for (const [x, y] of [[8, 20], [15, 20]]) obj('vo_bac', x, y); for (const [x, y] of [[5, 25], [17, 25], [8, 32], [15, 32]]) obj('vo_bac', x, y);
  for (const [x, y] of [[7, 21], [15, 21], [17, 33], [5, 33]]) obj('vo_banc', x, y, { deco: 1 });
  obj('vb_marelle', 14, 25, { deco: 1 }); obj('vb_coeur', 7, 23, { deco: 1 }); obj('d_cat_sleeping', 18, 27, { deco: 1 });
  Object.assign(m.signs, { '10,17': "Place de la Fontaine. À gauche, l'épicerie de Perrine. À droite, La Veillée. Le jardin est au fond, merci de fermer la barrière." });
  m.rows[17] = m.rows[17].slice(0, 10) + 'S' + m.rows[17].slice(11); m.gc = null; prepMap(m);
  for (const o of m.objs) if (o.deco) for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) m.block.delete((o.x + x) + ',' + (o.y + y));
  PLACES.bourg.wx = [...PLACES.bourg.wx, ['flies', .5]];
}

// ---------- deux intérieurs
{
  const sortie = (id, x, y) => MAPS[id].warp = (_, Y) => Y === MAPS[id].h - 1 ? ['bourg', x, y, 'down'] : null;
  VI('vi_epicerie', 'bourg', 'Épicerie de Perrine', 12, 10, 'miel', [['wshelf', 1, 1, { deco: 1 }], ['wshelf', 2, 1, { deco: 1 }], ['cupboard', 4, 1], ['potion_shelf', 6, 1], ['fireplace', 8, 1], ['comptoir', 2, 4, [5, 'vb_epicerie']], ['food_plate', 5, 4, { deco: 2 }], ['sack', 1, 6], ['sack', 1, 7], ['barrel', 10, 5], ['crate', 10, 7], ['crate', 10, 8], ['tapis', 4, 6, [4, 2, 'r']], ['cat_sleeping', 8, 4, { deco: 1 }]], { gens: [
    ['Perrine', 'heroine', 4, 3, 'down', () => BUILD_ACT.vb_epicerie()]] });
  VI('vi_veillee', 'bourg', 'La Veillée', 16, 11, 'miel', [['fireplace', 7, 1], ['bookshelf', 1, 1], ['bookshelf', 2, 1], ['cupboard', 13, 1], ['window', 4, 1, { deco: 1 }], ['window', 11, 1, { deco: 1 }], ['painting', 5, 1, { act: 'vb_portrait' }], ['table', 4, 5, 'mug'], ['table', 11, 5, 'food_plate'], ['table', 11, 8, 'mug'], ['tapis', 6, 4, [4, 3, 'r']], ['cat_sleeping', 9, 3, { deco: 1 }], ['barrel', 14, 8], ['plant_pot', 1, 9], ['plant_pot', 14, 2]], { gens: [
    ['Mamie Colette', 'magician', 6, 3, 'right', () => inDeuil() ? ["Mamie Colette : Prends la chaise près du feu. J'ai deux rangs à finir, et après je t'écoute, si tu as envie de causer."] : (save.best || 0) >= 10 ? [`Mamie Colette : Étage ${save.best}, déjà ? Ton père s'asseyait là où tu es, et il recomptait ses étages sur ses doigts. Il fallait que je lui prête les miens.`, 'Mamie Colette : Je mets du bois vert dans le feu, le soir. Ça pique les yeux, mais la fumée se voit de plus loin. Il y en a qui la cherchent, de là-haut.'] : ["Mamie Colette : Tu as les oreilles de ton père. Ne te vexe pas, ce sont de bonnes oreilles.", 'Mamie Colette : Le soir, chacun raconte sa journée. Hier, Jules nous a parlé d\'un clou pendant une heure. On l\'a laissé finir.']],
    ['Cordonnier Jules', 'miner', 12, 5, 'left', ["Cordonnier Jules : Ton père usait une paire de bottes par mois, et toujours la gauche avant la droite. J'ai encore une paire à lui, réparée. Il ne l'a pas reprise.", 'Cordonnier Jules : Ne cours pas, dans la tour. Les semelles claquent, et les Échos t\'entendent venir. Je peux te mettre du feutre dessous, si tu veux.']]] });
  sortie('vi_epicerie', 3, 24); sortie('vi_veillee', 20, 24);
  const c = NPCS.vi_veillee.find(n => n.name === 'Mamie Colette'), dit = c.talk; c.talk = async () => { for (const t of dit()) await say(t); };
}

// ---------- habitants et choses à regarder
NPCS.bourg.push(
  { id: 'vb_pim', name: 'Pim', skin: 'childactor', x: 13, y: 27, dir: 'up', lines: () => inDeuil() ? ["Pim : Maman a dit que j'ai pas le droit de te poser des questions. Alors je joue à côté de toi, et si tu parles tout seul, c'est pas ma faute."] : (save.best || 0) >= 30 ? ["Pim : J'ai fait toute la marelle sur un pied ! Et toi, t'as fait combien d'étages ?", 'Pim : Ah. Bon. Mais sur deux pieds, ça compte moins.'] : ['Pim : Je voulais faire une marelle jusqu\'à cent, comme la tour. J\'ai plus de craie à sept.', 'Pim : Pour le vœu, faut fermer les yeux et pas le dire. J\'ai demandé un vélo. Zut.'] },
  { id: 'vb_flore', name: 'Jardinière Flore', skin: 'florist', x: 15, y: 29, dir: 'down', lines: () => ['Jardinière Flore : Je n\'ai jamais planté les fleurs du fond. Un matin elles étaient là, pile à l\'endroit où les lucioles passent la nuit. Je les arrose quand même.', (save.best || 0) >= 20 ? 'Jardinière Flore : J\'en ai compté deux de plus cette semaine. La fois d\'avant, c\'était quand les gens du moulin sont rentrés.' : 'Jardinière Flore : Va voir la souche, de l\'autre côté de l\'allée. Quelqu\'un a mis une porte dessus. Si tu frappes, frappe avec un doigt.'] },
  { id: 'vb_remi', name: 'Rémi', skin: 'adventurer', x: 6, y: 20, dir: 'right', lines: () => inDeuil() ? ['Rémi : J\'ai rangé la guitare depuis que tu es rentré. Ysolde m\'a demandé de ne pas jouer sous ta fenêtre. Dis-moi quand je peux.'] : ['Rémi : J\'écris une chanson sur la tour, et j\'en suis au cinquante-troisième couplet. Les gens partent vers le dixième.', 'Rémi : J\'ai pris le refrain à la fontaine. Elle fait toujours les mêmes notes en tombant, tends l\'oreille.'] });
for (const n of NPCS.bourg) if (n.id.startsWith('vb_')) FACES[n.name] = n.skin;
Object.assign(BUILD_ACT, {
  vb_epicerie: async () => {
    if (!vs().vu.epi) { vs().vu.epi = 1; await say('Perrine : Bonjour ! Les Potions sont à gauche, les provisions à droite. Les bonbons au miel sont derrière moi, parce que Pim se sert.'); }
    await vEtal('Épicerie de Perrine', 'Perrine', [['potion', 20, 9], ['super', 60, 4], ['lanterne', 45, 6], ['plume', 130, 2]]);
  },
  vb_fontaine: async () => {
    if (!vs().vu.fontb) { vs().vu.fontb = 1; await say("Les pièces du fond sont toutes vertes de mousse, sauf une. Quelqu'un doit la nettoyer."); await say("Il y a un « A » gratté dessus au couteau. Ysolde passe justement par là tous les matins, avec un chiffon."); return; }
    const c = await menu([{ html: '<span>Lancer une pièce<small>1 pièce</small></span>', value: 1, cls: 'center', disabled: (save.coins || 0) < 1 }, { label: "Écouter l'eau", value: 2, cls: 'center' }, { label: 'Partir', value: 0, cls: 'center' }], { cancel: true, cols: 1, title: 'La fontaine' });
    if (c === 1) { save.coins--; store(); updateHUD(); sfx('ok.ogg', .3); await say('Tu fermes les yeux et tu lances la pièce. Pim crie que tu as triché.'); } else if (c === 2) await say("L'eau fait trois notes en tombant. Rémi les siffle toute la journée, et les voisins n'en peuvent plus.");
  },
  vb_lanterne: async () => { await say('« La Première Lanterne. Allumée la nuit où la brume est descendue. »'); await say('Les prénoms des absents sont gravés autour du socle. Celui de ton père est usé, à force qu\'on passe le doigt dessus.'); },
  vb_souche: async () => { await say('Il y a une petite porte dans la souche, haute comme ta main. Tu frappes avec un doigt.'); await say(vs().vu.souche ? 'Une petite voix : On est à table ! Repasse plus tard !' : "La lumière s'éteint. Ça chuchote, il y a un bruit de casserole, et elle se rallume."); vs().vu.souche = 1; },
  vb_portrait: async () => { await say("C'est une photo de tout le village. Aldric est flou, au deuxième rang, parce qu'il a bougé pour remettre ton bonnet."); },
});
// la fontaine coule aussi pendant l'intro et les souvenirs, où l'horloge des villes ne tourne pas
{ const t = storyTick; storyTick = () => { t(); OBJ.fontaineB[1] = (Math.floor(tick / 7) % 8) * OBJ.fontaineB[3]; }; }
