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
  vSprite('vb_lanterne', 32, 64, R => { // la première lanterne du village, sur son socle
    R(3, 50, 26, 14, INK); R(4, 51, 24, 12, '#84949a'); R(4, 51, 24, 2, '#c2cfcd'); R(8, 56, 16, 3, '#4e5a62'); R(8, 44, 16, 7, INK); R(9, 45, 14, 6, '#9aa8ac');
    R(14, 26, 4, 19, INK); R(15, 26, 2, 19, '#7a5234'); R(6, 6, 20, 24, INK); R(8, 8, 16, 20, '#2c6a5e'); R(9, 9, 14, 18, '#5fd8b4'); R(11, 12, 10, 12, '#b8ffe6'); R(14, 15, 4, 6, '#ffffff'); R(15, 8, 2, 20, INK); R(4, 3, 24, 5, INK); R(5, 4, 22, 3, '#c9a45c'); R(11, 0, 10, 4, INK); R(13, 1, 6, 2, '#c9a45c'); R(5, 28, 22, 4, INK); R(6, 29, 20, 2, '#c9a45c');
  }); OBJ.vb_lanterne[5] = 1;
  vSprite('vb_souche', 32, 26, R => { R(3, 6, 26, 19, INK); R(4, 7, 24, 17, '#7a5234'); R(4, 7, 5, 17, '#96643a'); R(1, 20, 30, 5, INK); R(2, 20, 28, 4, '#6a4428'); R(5, 2, 22, 7, INK); R(6, 3, 20, 5, '#c9a06c'); R(10, 4, 12, 3, '#a87c4c'); R(13, 13, 7, 11, INK); R(14, 14, 5, 10, '#ffd88a'); R(17, 18, 1, 2, '#7a4a1c'); R(22, 12, 4, 4, INK); R(23, 13, 2, 2, '#ffd88a'); R(6, 10, 4, 2, '#4f9a5c'); R(3, 17, 5, 2, '#4f9a5c'); });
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
  Object.assign(m.signs, { '10,17': "Place de la Fontaine. À gauche, l'épicerie. À droite, La Veillée. Au fond, le jardin de la Première Lanterne." });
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
    ['Mamie Colette', 'magician', 6, 3, 'right', () => inDeuil() ? ["Mamie Colette : Assieds-toi. On n'est pas obligés de parler."] : (save.best || 0) >= 10 ? [`Mamie Colette : Étage ${save.best}. Ton père s'asseyait sur cette chaise et comptait pareil, sur ses doigts.`, 'Mamie Colette : Je garde le feu allumé. Comme ça, la fumée se voit de la tour.'] : ["Mamie Colette : Tu as ses oreilles, à ton père. Le reste, c'est toi.", 'Mamie Colette : Ici, on raconte sa journée avant de dormir. Les jours ordinaires comptent double.']],
    ['Cordonnier Jules', 'miner', 12, 5, 'left', ["Cordonnier Jules : Ton père usait une paire de bottes par mois. Le meilleur client que j'aie eu.", 'Cordonnier Jules : Là-haut, marche. Courir réveille les Échos.']]] });
  sortie('vi_epicerie', 3, 24); sortie('vi_veillee', 20, 24);
  const c = NPCS.vi_veillee.find(n => n.name === 'Mamie Colette'), dit = c.talk; c.talk = async () => { for (const t of dit()) await say(t); };
}

// ---------- habitants et choses à regarder
NPCS.bourg.push(
  { id: 'vb_pim', name: 'Pim', skin: 'childactor', x: 13, y: 27, dir: 'up', lines: () => inDeuil() ? ["Pim : Maman m'a dit de ne pas te poser de questions. Alors je joue à côté de toi."] : (save.best || 0) >= 30 ? ["Pim : J'ai sauté les sept cases sans tomber ! Et toi, tu as monté combien d'étages ?", 'Pim : Oh. Tu gagnes.'] : ['Pim : La marelle va jusqu\'à sept. Après, il n\'y a plus de craie.', 'Pim : Si tu lances une pièce dans la fontaine, il faut fermer les yeux. Sinon ça compte pas.'] },
  { id: 'vb_flore', name: 'Jardinière Flore', skin: 'florist', x: 15, y: 29, dir: 'down', lines: () => ['Jardinière Flore : Les fleurs du fond, personne ne les a plantées. Elles poussent là où les lucioles dorment.', (save.best || 0) >= 20 ? 'Jardinière Flore : Depuis que tu montes, il en sort deux nouvelles par semaine.' : 'Jardinière Flore : Va voir la souche, de l\'autre côté. Frappe doucement.'] },
  { id: 'vb_remi', name: 'Rémi', skin: 'adventurer', x: 6, y: 20, dir: 'right', lines: () => inDeuil() ? ['Rémi : Je n\'ai rien chanté depuis ton retour. Je ne trouve pas la note.'] : ['Rémi : J\'ai composé une chanson sur la tour. Elle n\'a pas de fin, forcément.', 'Rémi : Le refrain, c\'est la fontaine qui le fait. Écoute.'] });
for (const n of NPCS.bourg) if (n.id.startsWith('vb_')) FACES[n.name] = n.skin;
Object.assign(BUILD_ACT, {
  vb_epicerie: async () => {
    if (!vs().vu.epi) { vs().vu.epi = 1; await say('Perrine : Tout ce qui se mange et tout ce qui soigne. Le reste, je ne vends pas.'); }
    await vEtal('Épicerie de Perrine', 'Perrine', [['potion', 20, 9], ['super', 60, 4], ['lanterne', 45, 6], ['plume', 130, 2]]);
  },
  vb_fontaine: async () => {
    if (!vs().vu.fontb) { vs().vu.fontb = 1; await say("Au fond, des pièces vertes de mousse. Une seule brille encore."); await say("Quelqu'un a gravé un A dessus, au couteau."); return; }
    const c = await menu([{ html: '<span>Lancer une pièce<small>1 pièce</small></span>', value: 1, cls: 'center', disabled: (save.coins || 0) < 1 }, { label: "Écouter l'eau", value: 2, cls: 'center' }, { label: 'Partir', value: 0, cls: 'center' }], { cancel: true, cols: 1, title: 'La fontaine' });
    if (c === 1) { save.coins--; store(); updateHUD(); sfx('ok.ogg', .3); await say('Tu fermes les yeux. Plouf.'); } else if (c === 2) await say("Trois notes, toujours les mêmes. Rémi les siffle sans s'en rendre compte.");
  },
  vb_lanterne: async () => { await say('« La Première Lanterne. Allumée la nuit où la brume est descendue. »'); await say('Des prénoms sont gravés tout autour du socle. Celui de ton père est plus lisse que les autres. Quelqu\'un passe souvent le doigt dessus.'); },
  vb_souche: async () => { await say('Une souche, avec une porte haute comme ta main. Tu frappes doucement.'); await say(vs().vu.souche ? 'Une petite voix : Repasse demain, on mange !' : "La lumière s'éteint. Ça chuchote. Puis elle se rallume."); vs().vu.souche = 1; },
  vb_portrait: async () => { await say("Une photo du village. Aldric est au deuxième rang, flou : il a bougé pour remettre ton bonnet."); },
});
// la fontaine coule aussi pendant l'intro et les souvenirs, où l'horloge des villes ne tourne pas
{ const t = storyTick; storyTick = () => { t(); OBJ.fontaineB[1] = (Math.floor(tick / 7) % 8) * OBJ.fontaineB[3]; }; }
