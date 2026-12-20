// Échos d'Aubrume : réglages, 50 étages, mana, capture, objets, coffres, bâtiments, intro
// ======================================================================
// RÉGLAGES : tout l'équilibrage se modifie ici
// ======================================================================
const CFG = {
  floors: 50,                                   // étages connus de la tour
  checkpoints: [10, 20, 30, 40],                // seules sauvegardes (+ le sommet)
  haltes: [5, 15, 25, 35, 45],                  // Halte des Dresseurs après ces étages
  bossHp: { 15: 4, 30: 5, 45: 6, 50: 8 },       // gardiens : multiplicateur de PV
  lvl: fl => Math.round(3 + fl * 1.05 + fl * fl * .016), // niveau des Échos par étage (1:4, 4:7, 10:15, 30:49, 50:96)
  cycleLvl: 15,                                 // niveaux en plus à chaque ascension terminée
  elite: .02,                                   // +2 % de stats par étage pour les Échos de la tour
  size: [[44, 34, 7], [52, 40, 9], [60, 46, 11], [66, 50, 12], [72, 54, 14]], // largeur, hauteur, salles par tranche de 10 étages
  mobs: fl => Math.round(5 + fl * .35),         // Échos qui rôdent par étage
  ai: {
    calmFloors: 3,                              // étages 1 à 3 : Échos calmes
    calmAggro: .2,                              // part d'Échos agressifs sur ces étages
    detect: fl => fl <= 3 ? 3 : Math.min(9, 3 + fl * .1),        // portée de détection (cases)
    chase: fl => fl <= 3 ? 45 : Math.min(900, 150 + fl * 12),     // poursuite après t'avoir perdu de vue (images)
    step: fl => fl <= 3 ? 12 : Math.max(6.5, 10 - fl * .07),      // images par case en poursuite (toi : 8 en marchant, 4 en courant)
    think: fl => fl <= 3 ? 14 : Math.max(2, 7 - fl * .1),         // délai entre deux décisions
    leash: 9,                                   // distance max depuis sa place avant d'abandonner
    spot: 30,                                   // délai entre le « ! » et le début de la poursuite (images)
  },
  mana: { base: 20, perLvl: .25, regen: 2, status: 4, cost: p => Math.max(0, Math.round((p - 40) / 4)) }, // PM max = base + niveau x perLvl ; coût : 40 gratuit, 70 = 8, 95 = 14
  capture: { min: .01, max: .95, margin: 8, pow: 4 },  // au-delà de (ton meilleur niveau + margin), la capture s'effondre
  obey: { margin: 10, chance: .12, gap: 4 },    // un Écho capturé trop fort désobéit rarement, jamais deux tours de suite
  chest: { base: .3, perSize: .1, perFloor: .004, perLuck: .05, decay: .82, trap: .09 },
  rest: { seconds: 60 },
  build: { repos: .25, help: .25, marchand: .15, puits: .12 },
  boxCap: 60,
};
const lvlAt = fl => clamp(CFG.lvl(fl) + (save.cycle || 0) * CFG.cycleLvl, 2, 100);

// ---------- mana
const PM_CAP = 15; // PM max gagnés avec des Feuilles de brume, au plus, par Écho
const maxMp = m => CFG.mana.base + Math.floor(m.lvl * CFG.mana.perLvl) + Math.min(PM_CAP, m.bon?.pm || 0) + (save?.home?.lit ? 5 : 0);
const curMp = m => Math.min(m.mp ?? maxMp(m), maxMp(m));
const mpCost = k => k === 'lutte' ? 0 : MOVES[k][2] ? CFG.mana.cost(MOVES[k][2]) : CFG.mana.status;

// ---------- obéissance et capture
const ownMons = () => [...save.team, ...save.box];
function obeyCap(m) { const o = ownMons().filter(x => x !== m && !x.foreign).map(x => x.lvl); const t = save.team.filter(x => x !== m).map(x => x.lvl); return Math.max(o.length ? Math.max(...o) : m?.lvl || 5, t.length ? t.reduce((a, b) => a + b, 0) / t.length : 0) + CFG.obey.margin; } // l'équipe entière compte, pas seulement tes premiers Échos
function disobeys(m) { if (!m.foreign || m.lvl <= obeyCap(m)) return false; const t = B.turns || 0; if (t - (B.disT ?? -9) < CFG.obey.gap || Math.random() >= CFG.obey.chance) return false; B.disT = t; return true; }
function catchChance(f, mult) {
  const mx = stat(f, 'hp'), top = Math.max(...save.team.map(m => m.lvl));
  const hpF = (3 * mx - 2 * f.hp) / (3 * mx), lvF = clamp((top + CFG.capture.margin) / f.lvl, .05, 1) ** CFG.capture.pow;
  return clamp(hpF * SP[f.id].rate * mult * 1.3 * lvF, CFG.capture.min, CFG.capture.max);
}
const boxCap = () => CFG.boxCap + 30 * (save.home?.reserve || 0);

// ---------- objets
Object.assign(ITEMS, {
  mega: ['Méga Potion', 'Soigne 150 PV'], imperial: ['Potion impériale', 'Soigne tous les PV'], elixir: ['Élixir de vie', "Soigne toute l'équipe, PV et PM"],
  ether: ["Fiole d'éther", 'Rend 15 PM'], grand_ether: ['Grand éther', 'Rend tous les PM'], the_brume: ['Thé de brume', "Rend 10 PM à toute l'équipe"],
  lant_argent: ["Lanterne d'argent", 'Capture 3 fois mieux'], lant_aube: ["Lanterne d'aube", 'Capture 5 fois mieux'], lant_ancienne: ['Lanterne ancienne', 'Capture 8 fois mieux'],
  eclat_grand: ['Grand éclat', 'Un Écho gagne 3 niveaux'], vigueur: ['Sève de vigueur', '+6 PV max, pour toujours'], force: ['Poudre de force', '+3 Attaque, pour toujours'],
  armure: ["Écorce d'armure", '+3 Défense, pour toujours'], vif: ['Plume vive', '+3 Vitesse, pour toujours'], perle: ['Feuille de brume', `+3 PM max, pour toujours (${PM_CAP} au plus par Écho)`],
  bois: ['Bois de brume', 'Matériau : se vend, sert à la maison'], pierre: ['Pierre de lune', 'Matériau : se vend, sert à la maison'], gemme: ["Gemme d'écho", 'Matériau précieux'],
  etoile: ["Fragment d'étoile", 'Matériau rare'], cristal: ['Cristal primordial', 'Matériau légendaire'],
});
const ITEM_FX = {
  potion: { heal: 20 }, super: { heal: 60 }, mega: { heal: 150 }, imperial: { heal: 9999 }, plume: { revive: 1 }, elixir: { team: 'heal' },
  ether: { mana: 15 }, grand_ether: { mana: 999 }, the_brume: { team: 'mana' },
  lanterne: { ball: 1 }, grande: { ball: 2 }, lant_argent: { ball: 3 }, lant_aube: { ball: 5 }, lant_ancienne: { ball: 8 },
  eclat: { lvl: 1 }, eclat_grand: { lvl: 3 }, vigueur: { stat: ['hp', 6] }, force: { stat: ['atk', 3] }, armure: { stat: ['def', 3] }, vif: { stat: ['spd', 3] }, perle: { stat: ['pm', 3], max: PM_CAP },
  bois: { mat: 20 }, pierre: { mat: 45 }, gemme: { mat: 120 }, etoile: { mat: 300 }, cristal: { mat: 900 },
};
Object.assign(ITEM_ICON, { mega: 'mega_potion', imperial: 'imperial_potion', elixir: 'elixir_of_life', ether: 'blue-potion', grand_ether: 'purple-potion', the_brume: 'tea',
  lant_argent: 'tuxeball_hardened', lant_aube: 'tuxeball_majestic', lant_ancienne: 'tuxeball_ancient', eclat_grand: 'gem_pink_emerald', vigueur: 'raise_hp', force: 'raise_melee',
  armure: 'raise_armour', vif: 'raise_speed', perle: 'revive', bois: 'ox_stick', pierre: 'marble', gemme: 'gem_blue_emerald', etoile: 'starry_night', cristal: 'gem_red_triangular' });
POCKETS.length = 0;
POCKETS.push(['Soins', ['potion', 'super', 'mega', 'imperial', 'plume', 'elixir', 'ether', 'grand_ether', 'the_brume']], ['Capture', ['lanterne', 'grande', 'lant_argent', 'lant_aube', 'lant_ancienne']],
  ['Boosts', ['eclat', 'eclat_grand', 'vigueur', 'force', 'armure', 'vif', 'perle']], ['Matériaux', ['bois', 'pierre', 'gemme', 'etoile', 'cristal']], ['Ferme', ['baie_pv', 'baie_atk', 'baie_def', 'baie_spd']]);
function itemTarget(it) {
  const f = ITEM_FX[it];
  if (f.revive) return m => m.hp <= 0;
  if (f.heal) return m => m.hp > 0 && m.hp < stat(m, 'hp');
  if (f.mana) return m => m.hp > 0 && curMp(m) < maxMp(m);
  if (f.lvl) return m => m.lvl < 100;
  if (f.max) return m => (m.bon?.[f.stat[0]] || 0) < f.max;
  return () => true;
}
function applyItem(it, m) {
  const f = ITEM_FX[it];
  if (f.team === 'heal') { for (const x of save.team) { x.hp = stat(x, 'hp'); x.mp = maxMp(x); } if (B) B.dh.me = B.me.hp; return "Toute l'équipe est soignée."; }
  if (f.team === 'mana') { for (const x of save.team) x.mp = Math.min(maxMp(x), curMp(x) + 10); return "Toute l'équipe récupère 10 PM."; }
  if (f.revive) { m.hp = Math.floor(stat(m, 'hp') / 2); return `${nm(m)} se relève !`; }
  if (f.heal) { const b = m.hp; m.hp = Math.min(stat(m, 'hp'), m.hp + f.heal); return `${nm(m)} récupère ${m.hp - b} PV.`; }
  if (f.mana) { const b = curMp(m); m.mp = Math.min(maxMp(m), b + f.mana); return `${nm(m)} récupère ${m.mp - b} PM${m.mp - b < f.mana && f.mana < 999 ? ` (la fiole en rend ${f.mana}, mais il est au maximum)` : ''}.`; }
  if (f.max) { const b = m.bon?.[f.stat[0]] || 0, n = Math.min(f.stat[1], f.max - b); boost(m, f.stat[0], n); return `${nm(m)} : +${n} ${STATN[f.stat[0]]}, pour toujours (${b + n} sur ${f.max}).`; }
  if (f.stat) { boost(m, f.stat[0], f.stat[1]); return `${nm(m)} : +${f.stat[1]} ${STATN[f.stat[0]]}, pour toujours.`; }
  return '';
}
Object.assign(TYPE_SFX, { glace: 'shiney.ogg', metal: 'crumble.ogg', poison: 'bubble.ogg', astral: 'shiney.ogg' });
function fixSave() {
  for (const k of Object.keys(ITEMS)) save.bag[k] ||= 0;
  if (save.ckpt === 1) save.ckpt = 10;
  for (const m of [...save.team, ...save.box]) { if (!SP[m.id]) continue; loadMon(m.id); if (!MOVES[m.moves[0]]) m.moves = mkMon(m.id, m.lvl).moves; }
}

// ======================================================================
// LES 50 ÉTAGES
// ======================================================================
const BIOME = {
  eau: { trees: ['pineD', 'tree'], filter: 'hue-rotate(160deg) saturate(.8) brightness(.85)', tint: ['#0a3050', .3], fx: 'fog', bg: 'night_plain', ponds: .9 },
  roche: { trees: ['treeY'], filter: 'sepia(.5) saturate(1.2) brightness(.9)', tint: ['#5a3a18', .2], fx: 'ash', bg: 'cavern', ponds: .1 },
  metal: { trees: ['pineD'], filter: 'grayscale(.85) brightness(.85) contrast(1.1)', tint: ['#203040', .3], fx: 'ash', bg: 'cave', ponds: .2 },
  poison: { trees: ['tree', 'pineD'], filter: 'hue-rotate(60deg) saturate(1.6) brightness(.75)', tint: ['#3a1050', .3], fx: 'fog', bg: 'night_forest', ponds: .7 },
  vent: { trees: ['pine'], filter: 'saturate(.6) brightness(1.2)', tint: ['#a0c8f0', .15], fx: 'leaves', bg: 'night_valley' },
  astral: { trees: ['tree'], filter: 'hue-rotate(230deg) saturate(1.3) brightness(.7)', tint: ['#100a40', .4], fx: 'stars', bg: 'night_snow' },
  feu: { trees: ['treeY', 'pineD'], filter: 'hue-rotate(-40deg) saturate(1.8) brightness(.8)', tint: ['#701800', .3], fx: 'embers', bg: 'night_desert', ponds: .05 },
  glace: { trees: ['pine', 'pine'], filter: 'hue-rotate(110deg) saturate(.25) brightness(1.4)', tint: ['#d0e8ff', .2], fx: 'snow', bg: 'snow' },
  ombre: { trees: ['pineD'], filter: 'grayscale(.6) hue-rotate(200deg) brightness(.55)', tint: ['#0a0418', .45], fx: 'wisps', bg: 'night_forest' },
  foudre: { trees: ['pineD', 'pine'], filter: 'saturate(.4) brightness(.6) hue-rotate(40deg)', tint: ['#101840', .38], fx: 'storm', bg: 'night_forest' },
  plante: { trees: ['tree', 'tree', 'treeY'], filter: 'saturate(1.15)', tint: ['#06301c', .15], fx: 'fireflies', bg: 'forest', ponds: .4 },
  normal: { trees: ['tree', 'treeY'], filter: 'saturate(.9)', tint: ['#203010', .1], fx: 'fireflies', bg: 'grass' },
};
[ // nom, biome(s), texte d'arrivée éventuel
  ['Lagon des Murmures', 'eau/glace'], ['Bosquet Fossile', 'roche/plante'], ['Halles de Fer', 'metal/foudre'], ['Marais Toxique', 'poison/eau'], ['Pic des Aigles', 'vent/normal'],
  ['Jardin Céleste', 'astral/plante'], ['Forge Endormie', 'feu/metal'], ['Glacier Chantant', 'glace/eau'], ['Sous-bois Sanglant', 'ombre/poison'],
  ['Sanctuaire du Colosse', 'roche/metal', "Le sol tremble, s'arrête, puis tremble encore. Le Colosse fait les cent pas devant le portail."],
  ['Prairie des Lucioles Mortes', 'normal/ombre'], ['Récif de Brume', 'eau/astral'], ['Canyon Rouge', 'roche/feu'], ['Orage Éternel', 'foudre/vent'], ['Bois des Silences', 'ombre/normal'],
  ['Mines d\'Opale', 'metal/astral'], ['Serres Vénéneuses', 'poison/plante'], ['Banquise Noire', 'glace/ombre'], ['Ciel Renversé', 'vent/astral'], ['Cendres d\'Étoiles', 'astral/feu'],
  ['Forêt de Cristal', 'glace/astral'], ['Abysses Verticales', 'eau/ombre'], ['Volcan Muet', 'feu/roche'], ['Cité Engloutie', 'metal/eau'],
  ['Arène du Titan', 'normal/metal', "Les gradins sont vides et le sable a été ratissé. Le gardien est debout au milieu de l'arène."],
  ['Plaine des Échos Perdus', 'normal/vent'], ['Marée Violette', 'poison/eau'], ['Nuit Sans Fin', 'ombre/astral'], ['Seuil du Rêve', 'astral/vent'],
  ['Sommet Inconnu', 'astral/ombre', "Le dernier étage connu. Brumâtre est réveillée, et derrière elle, l'escalier continue..."],
].forEach(([name, bio, intro], i) => {
  const fl = 21 + i, tp = bio.split('/'), b = BIOME[tp[0]], band = Math.floor((fl - 1) / 10);
  THEMES[fl] = { name, ...b, filter: `${b.filter} hue-rotate(${(fl * 37) % 40 - 20}deg) brightness(${1 - band * .04})`, tint: [b.tint[0], Math.min(.6, b.tint[1] + band * .03)],
    music: CFG.bossHp[fl] ? 'boss' : fl % 2 ? 'donjon' : 'donjon2', types: tp, intro };
});
THEMES[13].types = ['foudre', 'vent'];
THEMES.forEach((t, i) => { if (!t) return; t.id = i; if (!t.types) t.types = [...new Set(t.pool.flatMap(id => SP[id].types))]; delete t.boss; });
THEMES[15].intro = "Il fait nuit en plein jour. Le gardien est couché près de l'escalier, et tu ne vois que ses yeux.";
THEMES[5].intro = "La lune est rouge et les Échos sont énervés. Ils te verront de plus loin, garde une Cloche de fuite à portée de main.";
THEMES[10].intro = "Le plafond se soulève et retombe lentement. Il y a un Écho énorme qui dort à l'étage du dessus.";
THEMES[20].intro = "Le Trône de Brume est vide. Celle qui l'occupait est montée plus haut.";

// gardiens : 15, 30, 45 et 50, puis répartition des 500 Échos (une dizaine d'espèces propres à chaque étage)
const total = id => SP[id].st.reduce((a, b) => a + b, 0);
(function assignPools() {
  const all = Object.keys(SP).filter(id => !STARTERS.includes(id));
  const strongest = f => all.filter(f).sort((a, b) => total(b) - total(a))[0];
  const bosses = { 15: 'galetor', 30: strongest(id => SP[id].stage === 'standalone'), 45: strongest(id => SP[id].stage === 'variant'), 50: 'brumatre' };
  for (const fl in bosses) THEMES[fl].boss = bosses[fl];
  const ids = all.filter(id => !Object.values(bosses).includes(id)).sort((a, b) => total(a) - total(b)), per = ids.length / 5;
  for (let band = 0; band < 5; band++) {
    const list = ids.slice(Math.round(band * per), Math.round((band + 1) * per)), cap = Math.ceil(list.length / 10), fls = [...Array(10)].map((_, i) => band * 10 + 1 + i);
    fls.forEach(fl => THEMES[fl].pool = []);
    const score = (id, fl) => SP[id].types.reduce((s, t, i) => s + (THEMES[fl].types.includes(t) ? 2 - i : 0), 0);
    for (const id of list.sort((a, b) => Math.max(...fls.map(f => score(b, f))) - Math.max(...fls.map(f => score(a, f))))) {
      const fl = fls.filter(f => THEMES[f].pool.length < cap).sort((a, b) => score(id, b) - score(id, a) || THEMES[a].pool.length - THEMES[b].pool.length)[0];
      THEMES[fl].pool.push(id);
    }
  }
})();

// ======================================================================
// COFFRES : tailles, dix raretés, butin qui grandit avec la hauteur
// ======================================================================
const SIZES = [['Petit coffre', 1, ''], ['Coffre', 1.2, 'hue-rotate(-15deg) saturate(1.4)'], ['Grand coffre', 1.45, 'grayscale(1) brightness(1.35)'], ['Coffre royal', 1.75, 'sepia(1) saturate(5) hue-rotate(-12deg) brightness(1.15)']];
RAR.length = 0;
RAR.push(['Commun', '#d8d0c0'], ['Insolite', '#8fd88a'], ['Rare', '#5fa8ff'], ['Or', '#ffcc33'], ['Platine', '#bfeaff'], ['Légendaire', '#ff7a1a'], ['Mythique', '#ff4bd8'], ['Ultra mythique', '#b04bff'], ['Astral', '#7ff0ff'], ['Primordial', '#fff6d0']);
function chestSize(fl, R) { const r = R(); return fl >= 20 && r < .04 + fl * .002 ? 3 : r < .1 + fl * .006 ? 2 : r < .35 + fl * .006 ? 1 : 0; }
function rollRarity(sz = 0, min = 0) {
  const c = CFG.chest, q = c.base + sz * c.perSize + DG.fl * c.perFloor + ((save.run.luck || 0) + (save.home?.atelier ? 1 : 0) + (save.home?.talisman ? 1 : 0)) * c.perLuck;
  let t = 0; while (t < 9 && Math.random() < q * c.decay ** t) t++;
  return Math.max(t, min);
}
const give = (k, n = 1) => { save.bag[k] = (save.bag[k] || 0) + n; return `${n > 1 ? n + ' x ' : ''}${ITEMS[k][0]}`; };
const coins = n => { save.coins = (save.coins || 0) + n; return n + ' pièces'; };
const teamStats = n => { for (const m of save.team) allStats(n, m); };
const poolMon = (dl, k) => { const fl = clamp(DG.fl + dl, 1, CFG.floors), id = pick(THEMES[fl].pool); const m = towerMon(id, lvlAt(DG.fl) + k); m.foreign = 1; return m; };
const LOOT2 = [
  fl => pick([() => [give('potion', 3), 'Soigne 20 PV'], () => [give('lanterne', 2), 'Pour capturer'], () => [give('ether'), 'Rend 15 PM'], () => [coins(10 + fl * 2), 'Pour la Halte et ta maison'], () => [give('bois', 2), 'Matériau']]),
  fl => pick([() => [give('super', 2), 'Soigne 60 PV'], () => [give('ether', 2), 'Rend 15 PM'], () => [give('grande', 2), 'Capture deux fois mieux'], () => [coins(30 + fl * 4), 'Une bourse bien pleine'], () => [give('pierre', 2), 'Matériau']]),
  fl => pick([() => [give('mega'), 'Soigne 150 PV'], () => [give('grand_ether'), 'Rend tous les PM'], () => [give('lant_argent', 2), 'Capture 3 fois mieux'], () => [give('eclat'), '+1 niveau'], () => [give(pick(['vigueur', 'force', 'armure', 'vif'])), 'Boost permanent'], () => [give('gemme'), 'Matériau précieux']]),
  fl => pick([() => perk('luck'), () => perk('xp'), () => perk('regen'), () => [coins(100 + fl * 10), 'Bourse dorée'], () => { allStats(4); return ['Cristal de force', `+4 dans toutes les stats de ${nm(lead())}`]; }, () => [give('eclat', 2), '+1 niveau chacun'], () => [give('lant_aube'), 'Capture 5 fois mieux'], () => [give('perle'), ITEMS.perle[1]]]),
  fl => pick([() => (give('imperial', 2), give('elixir'), ['Trousse impériale', '2 Potions impériales et un Élixir de vie']), () => [give('lant_aube', 2), 'Capture 5 fois mieux'], () => [give('eclat_grand'), '+3 niveaux'], () => [give('etoile', 2), 'Matériau rare'], () => (['vigueur', 'force', 'armure', 'vif'].forEach(k => give(k)), ['Coffret de boosts', 'Un de chaque boost permanent'])]),
  fl => pick([() => ['Brume dorée', '+2 niveaux à toute ton équipe', () => teamUp(2)], () => { allStats(8); return ['Couronne de brume', `+8 dans toutes les stats de ${nm(lead())}`]; }, () => { const m = poolMon(0, 2); return ['Un Écho rare', `${nm(m)} N.${m.lvl} sort du coffre`, () => joinTeam(m)]; }, () => [give('lant_ancienne'), 'Capture 8 fois mieux']]),
  fl => pick([() => ["Pluie d'étoiles", '+3 niveaux à toute ton équipe', () => teamUp(3)], () => { teamStats(6); return ['Bénédiction de la tour', '+6 dans toutes les stats de toute ton équipe']; }, () => { const m = poolMon(5, 3); return ['Un Écho des hauteurs', `${nm(m)} N.${m.lvl}, venu de plus haut dans la tour`, () => joinTeam(m)]; }, () => [give('cristal'), 'Matériau légendaire']]),
  fl => pick([() => (give('elixir', 2), ['Marée de lumière', '+4 niveaux à toute ton équipe et 2 Élixirs', () => teamUp(4)]), () => { teamStats(10); return ['Souffle ancien', '+10 dans toutes les stats de toute ton équipe']; }, () => [coins(1000 + fl * 30), 'Le trésor oublié d\'un dresseur']]),
  fl => pick([() => { teamStats(15); return ['Cœur d\'étoile', '+15 dans toutes les stats de toute ton équipe']; }, () => (give('lant_ancienne', 5), give('eclat_grand', 3), ['Reliquaire astral', '5 Lanternes anciennes et 3 Grands éclats'])]),
  fl => { teamStats(25); give('cristal', 3); return ['Fragment de l\'origine', '+25 dans toutes les stats de toute ton équipe, et +5 niveaux', () => teamUp(5)]; },
];
const lootRoll = r => { const x = LOOT2[r](DG.fl); return typeof x === 'function' ? x() : x; };
function drawChest(c, T) {
  const sz = c.sz || 0, sc = SIZES[sz][1], k = 'chest' + sz;
  if (!TSHEET[k]) { const cv2 = mkCanvas(32, 16), x = cv2.getContext('2d'); x.filter = SIZES[sz][2] || 'none'; x.drawImage(IMG['tiles/objects'], 0, 0, 32, 16, 0, 0, 32, 16); TSHEET[k] = cv2; }
  const w = 16 * sc * Z, x = c.x * T - cam.x + (T - w) / 2, y = c.y * T - cam.y + T - w;
  g.imageSmoothingEnabled = false; g.drawImage(TSHEET[k], 0, 0, 16, 16, x, y, w, w);
  if ((tick + c.x * 13) % (80 - sz * 15) < 12) { g.fillStyle = '#fff'; const sx = x + w * .75, sy = y + w * .15; g.fillRect(sx, sy, Z, Z * 3); g.fillRect(sx - Z, sy + Z, Z * 3, Z); }
}

// ======================================================================
// BÂTIMENTS : repos, marchand, puits, archives (avec pancarte)
// ======================================================================
const BUILD = { repos: ['cabin1', 'Salle de repos'], help: ['cabin3', 'Hutte de Brindille'], marchand: ['cabin2', 'Marchand'], puits: ['cabin1', 'Puits aux vœux'], biblio: ['cabin3', 'Archives de la tour'] };
const JOURNAL = {
  7: "Carnet d'Aldric, page 1 : « Septième étage. J'ai mis trois jours au lieu d'un. J'avais dit demain au petit. Il va me faire la tête, et il aura raison. »",
  14: "Carnet d'Aldric, page 2 : « J'ai glissé au quatorzième et j'ai fendu ma lanterne. Un vieil Écho a marché devant moi jusqu'à l'escalier. Il s'arrêtait pour voir si je suivais. Je lui ai donné mon fromage. »",
  22: "Carnet d'Aldric, page 3 : « Ici il pleut de bas en haut. J'ai les chaussettes trempées et les cheveux secs. Il faudra que je raconte ça au petit, il ne me croira pas. »",
  29: "Carnet d'Aldric, page 4 : « Il y a un Colosse au-dessus, on l'entend marcher. Je n'arrive pas à dormir, alors j'écris n'importe quoi. Ysolde, si tu lis ça, la clé de la remise est dans le pot bleu. »",
  36: "Carnet d'Aldric, page 5 : « Trente-six. J'ai encore les jambes qui tremblent. Des gens redescendaient ce matin, j'aurais pu partir avec eux. J'ai refait mon lacet très lentement, et quand j'ai levé la tête, ils étaient loin. »",
  43: "Carnet d'Aldric, page 6 : « Cette nuit, quelqu'un a appelé mon fils avec ma voix. Je me suis levé, il n'y avait personne. J'ai mis du coton dans mes oreilles et j'ai compté jusqu'au matin. »",
  49: "Carnet d'Aldric, page 7 : « Je passe la porte du cinquantième demain. J'écris demain, et je pense à la tête qu'il faisait devant la maison. Il doit avoir toutes ses grandes dents, maintenant. »",
};
function floorBuildings(fl, R) {
  const k = [];
  if (fl === 1 || THEMES[fl].boss) return k;
  if (JOURNAL[fl]) k.push('biblio');
  for (const [b, p] of Object.entries(CFG.build)) if (R() < p) k.push(b);
  return k.slice(0, 2);
}
function drawSign(o) {
  if (poRebord(o)) return; // quelqu'un est assis devant : le panneau s'efface
  const fs = 8 * Math.max(1, Math.round(5.2 * Z / 8)); g.font = `${fs}px ${FONT}`; const cx = (o.x * 16) * Z - cam.x + (g.measureText(o.label).width + fs * 1.4) / 2 - 6 * Z, top = ((o.y + o.h) * 16 + 4) * Z - cam.y - 5 * Z;
  g.font = `${fs}px ${FONT}`; const w = g.measureText(o.label).width + fs * 1.4, h = fs * 1.6;
  // le panneau ne cache jamais la porte : il se met à côté, et une flèche claire montre l'entrée quand on approche
  let cx0 = cx;
  if (o.door) {
    const dx = (o.x + o.door[0]) * 16 * Z - cam.x, dy = (o.y + o.door[1]) * 16 * Z - cam.y, T = 16 * Z;
    cx0 = o.door[0] >= o.w / 2 ? dx - 2 * Z - w / 2 : dx + T + 2 * Z + w / 2;
    if (Math.abs(o.x + o.door[0] - P.x) + Math.abs(o.y + o.door[1] - P.y) <= 5) { const by = dy - 7 * Z + Math.round(Math.sin(tick / 8) * 1.5) * Z, ax = dx + T / 2; g.fillStyle = '#3a2410'; g.beginPath(); g.moveTo(ax - 5 * Z, by - 5 * Z); g.lineTo(ax + 5 * Z, by - 5 * Z); g.lineTo(ax, by + Z); g.fill(); g.fillStyle = '#7fe7d2'; g.beginPath(); g.moveTo(ax - 3.5 * Z, by - 4 * Z); g.lineTo(ax + 3.5 * Z, by - 4 * Z); g.lineTo(ax, by - .5 * Z); g.fill(); }
  }
  const x = Math.round(cx0 - w / 2), y = Math.round(top - h);
  g.fillStyle = '#3a2410'; g.fillRect(x + w * .2 - Z, y + h, Z * 2, 5 * Z); g.fillRect(x + w * .8 - Z, y + h, Z * 2, 5 * Z);
  g.fillRect(x - Z, y - Z, w + 2 * Z, h + 2 * Z); g.fillStyle = '#9a6a34'; g.fillRect(x, y, w, h); g.fillStyle = '#b8834a'; g.fillRect(x, y, w, Z);
  g.fillStyle = '#3a2410'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.label, cx0 + Z * .5, y + h / 2 + Z * .5);
  g.fillStyle = '#fff3d0'; g.fillText(o.label, cx0, y + h / 2); g.textBaseline = 'bottom';
}
const used = k => { save.dun.used ||= {}; if (save.dun.used[k]) return true; save.dun.used[k] = 1; return false; };
async function restRoom() {
  if (save.dun.used?.repos) return say('Les Échos dorment encore. Tu t\'es déjà reposé ici, tu ressors sur la pointe des pieds.');
  await say('Il fait bon ici, et des dizaines d\'Échos sauvages dorment en tas. Les tiens bâillent et regardent s\'il reste une place.');
  const ok = await menu([{ html: `<span>Dormir ici<small>Environ ${CFG.rest.seconds} secondes, puis PV et PM au maximum</small></span>`, value: 1, cls: 'c-grn center' }, { label: 'Repartir', value: 0, cls: 'center' }], { cols: 1, title: 'Salle de repos' });
  if (!ok) return;
  const wild = [...THEMES[DG.fl].pool].sort(() => Math.random() - .5).slice(0, 4);
  const b = openWin('Salle de repos', false);
  b.innerHTML = `<div class="rest">${[...save.team.map(m => m.id), ...wild].map((id, i) => `<div class="zz${i >= save.team.length ? ' wild' : ''}"><img src="${icon(id)}" alt=""><i>z</i><i>z</i><i>Z</i></div>`).join('')}</div>
    <div class="restbar"><i></i></div><p class="hint">Tes Échos dorment... <b class="left"></b></p><div style="display:flex;gap:6px"><button class="btn center skip">Passer le temps (soin complet)</button><button class="btn center wake">Se réveiller (sans soin)</button></div>`;
  const t0 = Date.now(), dur = CFG.rest.seconds * 1000;
  const done = await new Promise(res => {
    const iv = setInterval(() => { const k = (Date.now() - t0) / dur; if (!b.isConnected) { clearInterval(iv); return res(false); } b.querySelector('.restbar i').style.width = Math.min(100, k * 100) + '%'; b.querySelector('.left').textContent = Math.max(0, Math.ceil((dur - (Date.now() - t0)) / 1000)) + ' s'; if (k >= 1) { clearInterval(iv); res(true); } }, 250);
    b.querySelector('.wake').onclick = () => { clearInterval(iv); res(false); };
    b.querySelector('.skip').onclick = () => { clearInterval(iv); res(true); };
  });
  closeWin();
  if (!done) return say('Tu te lèves trop tôt et tu marches sur une queue. Tout le monde se réveille, personne n\'a récupéré.');
  save.dun.used ||= {}; save.dun.used.repos = 1; healAll(); sfx('niveau.ogg', .4);
  await say('Tes Échos se réveillent en pleine forme. PV et PM au maximum !');
}
async function wanderShop() {
  const pool = [['mega', 180], ['grand_ether', 200], ['lant_argent', 320], ['lant_aube', 650], ['eclat_grand', 900], ['imperial', 420], ['vigueur', 380], ['force', 380], ['armure', 380], ['vif', 380], ['perle', 1500], ['the_brume', 260], ['elixir', 1100]];
  const R = rng(save.dun.seed + 7), wares = pool.filter(() => R() < .45).slice(0, 5);
  await say("Marchand ambulant : Dépêche-toi de choisir, je change d'étage ce soir. Et si tu as des matériaux qui t'encombrent, je te les rachète.", 900);
  while (true) {
    const i = await menu([...wares.map(([k, p], i) => ({ html: `<img src="img/items/${ITEM_ICON[k]}.png" alt="" class="ico"><span>${ITEMS[k][0]} <b class="price">${p}</b><small>${ITEMS[k][1]}</small></span>`, value: i + 1, disabled: (save.coins || 0) < p })), { label: 'Vendre des matériaux', value: 'sell', cls: 'center' }], { cancel: true, title: `Marchand ambulant, tu as ${save.coins || 0} pièces` });
    if (!i) return;
    if (i === 'sell') { await sellMats(); continue; }
    const [k, p] = wares[i - 1]; save.coins -= p; give(k); sfx('coinecho.wav', .35);
  }
}
async function sellMats() {
  while (true) {
    const mats = Object.keys(ITEM_FX).filter(k => ITEM_FX[k].mat && save.bag[k] > 0);
    if (!mats.length) return say("Tu n'as aucun matériau à vendre.", 900);
    const k = await menu(mats.map(k => ({ html: `<img src="img/items/${ITEM_ICON[k]}.png" alt="" class="ico"><span>${ITEMS[k][0]} x${save.bag[k]} <b class="price">${ITEM_FX[k].mat}</b><small>Prix pour un</small></span>`, value: k })), { cancel: true, title: `Vendre, tu as ${save.coins || 0} pièces` });
    if (!k) return;
    save.bag[k]--; coins(ITEM_FX[k].mat); sfx('coinecho.wav', .35);
  }
}
async function wishWell() {
  const p = 30 + DG.fl * 8;
  await say(`Tu lâches un caillou dans le puits et tu n'entends rien tomber. Une plaque indique : « ${p} pièces pour un vœu ».`);
  const ok = await menu([{ html: `<span>Faire un vœu<small>${p} pièces, un coffre surgit du fond</small></span>`, value: 1, cls: 'gold center', disabled: (save.coins || 0) < p }, { label: 'Partir', value: 0, cls: 'center' }], { cols: 1, title: 'Puits aux vœux' });
  if (!ok) return;
  save.coins -= p; sfx('coinecho.wav', .4);
  const r = rollRarity(1), res = lootRoll(r);
  await chestAnim(r, res); if (res[2]) await res[2]();
}
async function archives() {
  const page = JOURNAL[DG.fl];
  await say("Les étagères sont pleines de poussière. Quelqu'un a laissé un carnet ouvert sur la table, et tu reconnais l'écriture de ton père.");
  if (page) { await say(page); save.flags['page' + DG.fl] = 1; }
  if (!used('biblio')) { give('eclat'); await say('Un Éclat de brume sert de marque-page. Tu le prends, et tu cornes la page à la place.', 1200); }
}
const BUILD_ACT = { repos: restRoom, marchand: wanderShop, puits: wishWell, biblio: archives };

// ======================================================================
// ÉCONOMIE : améliorations de la maison avec les pièces
// ======================================================================
const UPGRADES = {
  reserve: ['Réserve agrandie', '+30 places dans la réserve', h => 400 * 2 ** (h.reserve || 0), {}, 3],
  garde: ['Garde-manger', 'Chaque ascension commence avec 3 Potions et 2 Fioles d\'éther', () => 600, { bois: 5 }, 1],
  lit: ['Lit douillet', '+5 PM max pour tous tes Échos', () => 900, { bois: 4, pierre: 2 }, 1],
  serre: ['Grande serre', 'La ferme produit deux fois plus (il faut la ferme)', () => 1200, { bois: 8 }, 1],
  talisman: ['Talisman de chance', 'Les coffres de la tour sont plus généreux', () => 1500, { gemme: 3 }, 1],
  coffrefort: ['Coffre-fort', 'Garde 25 % des pièces gagnées si tu tombes dans la tour', () => 2000, { pierre: 5 }, 1],
};
async function upgrades() {
  const h = save.home ||= {};
  while (true) {
    const k = await menu(Object.entries(UPGRADES).map(([k, [n, d, pf, mats, max]]) => {
      const lv = h[k] || 0, p = pf(h), need = Object.entries(mats).map(([m, q]) => `${q} ${ITEMS[m][0]}`).join(', '), done = lv >= max;
      const miss = [(save.coins || 0) < p ? `${p - (save.coins || 0)} pièces` : '', ...Object.entries(mats).filter(([m, q]) => (save.bag[m] || 0) < q).map(([m, q]) => `${q - (save.bag[m] || 0)} ${ITEMS[m][0]}`), k === 'serre' && !h.ferme ? 'la ferme' : ''].filter(Boolean);
      return { html: `<span>${n}${done ? ' <b style="color:#3c8a48">fait</b>' : ` <b class="price">${p}</b>`}${max > 1 ? ` <small style="display:inline">niv. ${lv}/${max}</small>` : ''}<small>${d}${need ? `, et ${need}` : ''}${!done && miss.length ? `. Il manque : ${miss.join(', ')}` : ''}</small></span>`, value: k, disabled: done };
    }), { cancel: true, title: `Améliorations, tu as ${save.coins || 0} pièces`, cols: 2, wide: true });
    if (!k) return;
    { const [, , pf0, mats0] = UPGRADES[k], miss = [(save.coins || 0) < pf0(h) ? 'pièces' : '', ...Object.entries(mats0).filter(([m, q]) => (save.bag[m] || 0) < q).map(([m]) => ITEMS[m][0]), k === 'serre' && !h.ferme ? 'la ferme (construis-la d\'abord)' : ''].filter(Boolean);
      if (miss.length) { await say(`Pas encore : il te manque ${miss.join(', ')}. Les matériaux se trouvent dans les coffres de la tour.`, 1600); continue; } }
    const [n, , pf, mats] = UPGRADES[k]; save.coins -= pf(h); for (const [m, q] of Object.entries(mats)) save.bag[m] -= q;
    h[k] = (h[k] || 0) + 1; sfx('tresor.ogg', .45); await say(`${n} : c'est fait !`, 900);
  }
}

// ======================================================================
// LUNE ET CIEL : rendu pixel soigné
// ======================================================================
const MOONC = {};
function moonCanvas(kind) {
  if (MOONC[kind]) return MOONC[kind];
  const n = 30, c = mkCanvas(n, n), x = c.getContext('2d'), r = 13.5, cr = [[-4, -3, 3.2], [4, 4, 2.2], [3, -5, 1.6], [-3, 6, 1.4], [6, -1, 1.1]];
  const pal = kind === 'eclipse' ? ['#0a0810', '#0a0810', '#0a0810', '#0a0810'] : ['#ff9a8a', '#e8504a', '#b02a30', '#6a1020'];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const dx = i - n / 2 + .5, dy = j - n / 2 + .5, d = Math.hypot(dx, dy); if (d > r) continue;
    const light = (-dx - dy) / (r * 1.4) + .35 - (d / r) ** 4 * .4;
    let k = light > .55 ? 0 : light > .15 ? 1 : light > -.3 ? 2 : 3;
    if (cr.some(([a, b, s]) => Math.hypot(dx - a, dy - b) < s)) k = Math.min(3, k + 1);
    if (d > r - 1) k = 3;
    x.fillStyle = pal[k]; x.fillRect(i, j, 1, 1);
  }
  return MOONC[kind] = c;
}
function drawMoon(kind, W, H) {
  const s = Math.max(3, Math.round(Z * 1.1)), sz = 30 * s, mx = Math.round(W * .5 - sz / 2), my = Math.round(H * .055), cx = mx + sz / 2, cy = my + sz / 2, t = tick;
  const glow = kind === 'eclipse' ? ['#fff4d0', .55] : ['#ff3040', .35], gl = g.createRadialGradient(cx, cy, sz * .4, cx, cy, sz * 1.7);
  gl.addColorStop(0, glow[0] + Math.round(glow[1] * 255).toString(16).padStart(2, '0')); gl.addColorStop(1, glow[0] + '00');
  g.fillStyle = gl; g.fillRect(cx - sz * 2, cy - sz * 2, sz * 4, sz * 4);
  if (kind === 'eclipse') { g.fillStyle = '#fff8e0'; for (let a = 0; a < 24; a++) { const an = a / 24 * Math.PI * 2 + t / 400, rr = sz * (.52 + .06 * Math.sin(a * 3 + t / 30)); g.fillRect(Math.round(cx + Math.cos(an) * rr), Math.round(cy + Math.sin(an) * rr), s, s); } }
  g.imageSmoothingEnabled = false; g.globalAlpha = .92; g.drawImage(moonCanvas(kind), mx, my, sz, sz); g.globalAlpha = 1;
  g.fillStyle = kind === 'eclipse' ? '#00000055' : '#2a060c88';
  g.save(); g.beginPath(); g.arc(cx, cy, sz * .47, 0, 7); g.clip();
  for (let i = 0; i < 3; i++) { const w = sz * (.5 + i * .15), x = cx - sz + ((t * (.12 + i * .05) * s + i * sz * .7) % (sz * 2)), y = my + sz * (.3 + i * .22); g.fillRect(Math.round(x / s) * s, Math.round(y / s) * s, Math.round(w / s) * s, s * 2); }
  g.restore();
}

// ======================================================================
// IA DES ÉCHOS QUI RÔDENT
// ======================================================================
function bfsStep(o) {
  const goal = [P.moving ? P.tx : P.x, P.moving ? P.ty : P.y], seen = new Map([[o.x + ',' + o.y, null]]), q = [[o.x, o.y]];
  for (let n = 0; q.length && n < 900; n++) {
    const [x, y] = q.shift();
    for (const [dx, dy] of Object.values(DIRS)) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (seen.has(k)) continue;
      if (nx === goal[0] && ny === goal[1]) { let c = [x, y], p = [nx, ny]; while (seen.get(c[0] + ',' + c[1])) { p = c; c = seen.get(c[0] + ',' + c[1]); } return [p[0] - o.x, p[1] - o.y]; }
      if (!mobFree(nx, ny) || DG.mobs.some(m => m !== o && m.x === nx && m.y === ny)) continue;
      seen.set(k, [x, y]); q.push([nx, ny]);
    }
  }
  return null;
}
