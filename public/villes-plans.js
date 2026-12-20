// Échos d'Aubrume : le plan des cinq villes (rues, places, parcs, bâtiments, secrets). Les outils « t » viennent de vAtelier, dans villes.js.
const VPLANS = {
  // ---------- Valombre : la capitale au crépuscule, pavés, colombages, canal, grande fontaine
  valombre(t) {
    const { m, C, W, H } = t, [T0, T1, T2, T3] = C.toits, [M0, M1, M2] = C.murs;
    t.cadre(3); t.rect(104, 0, 4, H, '~', 'eau');
    t.trait([[10, 10], [118, 10], [118, 90], [10, 90], [10, 10]], 3); // boulevard
    t.trait([[0, 48.5], [119, 48.5]], 4); t.trait([[63.5, 10], [63.5, 99]], 4); // deux avenues
    for (const y of [28.5, 69.5]) t.trait([[10, y], [118, y]], 2); for (const x of [34.5, 92.5]) t.trait([[x, 10], [x, 90]], 2);
    for (const [a, b, y] of [[10, 34, 19.5], [66, 92, 17.5], [94, 118, 19.5], [10, 34, 38.5], [36, 62, 37.5], [94, 118, 38.5], [36, 62, 59.5], [94, 118, 59.5], [10, 62, 79.5], [66, 118, 79.5]]) t.trait([[a, y], [b, y]], 2, 'brique'); // ruelles
    for (const [x, a, b] of [[22, 10, 47], [113, 10, 90], [50, 51, 90], [79, 70, 90], [22, 70, 90]]) t.trait([[x, a], [x, b]], 1, 'brique');
    // grande place et fontaine
    t.disque(63.5, 48.5, 15, 12, '=', 'pave'); t.disque(63.5, 48.5, 13, 10, '=', 'mosa'); t.disque(63.5, 48.5, 7, 6, '=', 'dalle');
    t.obj(vFontaine('fontaine', ['#5e5468', '#8d8298', '#c4b8c8'], ['#23506a', '#4f9ab4', '#d8f6ff']), 61, 44, { sol: 3, act: 'v_fontaine', label: 'La Grande Fontaine' }); m.fontaine = [63, 50];
    for (const [x, y] of [[54, 43], [71, 43], [54, 54], [71, 54], [58, 57], [67, 57]]) t.banc(x, y);
    t.obj('vo_statue', 56, 38, { act: 'v_statue' }); for (const [x, y] of [[53, 46], [74, 46], [53, 51], [74, 51]]) t.obj('vo_bac', x, y);
    // bâtiments importants : on entre dans tous
    t.grand({ cle: 'cafe', w: 9, h: 8, mh: 3, d: 4, forme: 'pente', toit: T1, mur: M0, tex: 'colomb', ens: 'cup', store: '#48608a', chem: 1, fleurs: 1 }, 40, 46, { act: 'v_cafe', label: 'Café de la Lune' });
    t.grand({ cle: 'galerie', w: 13, h: 9, mh: 4, d: 5, dl: 2, forme: 'plat', toit: ['#4c2f52', '#7a4f7e', '#a67aa4'], mur: M1, tex: 'pierre', ens: 'bag', store: '#94404a' }, 78, 46, { act: 'vi_galerie', label: 'Galerie des Lucioles' });
    t.grand({ cle: 'archives', w: 10, h: 9, mh: 4, d: 4, dl: 2, forme: 'pente', toit: T3, mur: M1, tex: 'pierre', cadran: 1, drap: '#3f7670', ens: 'book' }, 69, 27, { act: 'vi_archives', label: 'Archives de la ville' });
    t.grand({ cle: 'velo', w: 8, h: 7, mh: 3, d: 2, dl: 2, forme: 'pignon', toit: T2, mur: M2, tex: 'planche', ens: 'star', chem: 1 }, 37, 68, { act: 'vi_velo', label: 'Cycles Rosalie' });
    t.grand({ cle: 'soins', w: 8, h: 7, mh: 2, d: 3, forme: 'pente', toit: T0, mur: M1, tex: 'platre', ens: 'heart', fleurs: 1 }, 53, 68, { act: 'vi_soins', label: 'Maison de soins' });
    t.grand({ cle: 'pain', w: 8, h: 7, mh: 2, d: 5, forme: 'pignon', toit: T2, mur: M0, tex: 'colomb', ens: 'cup', store: '#b08658', chem: 1 }, 24, 46, { act: 'vi_pain', label: 'Boulangerie Levain' });
    t.rect(37, 11, 24, 17, '.', 'herbe'); t.rect(40, 25, 20, 3, '=', 'dalle'); m.guilde = [43, 14]; t.pris(38, 12, 22, 16); // terrain de la guilde : chantier puis bâtiment, posé par guilde.js
    // marché couvert de toiles
    t.rect(67, 52, 25, 16, '=', 'pave'); t.rect(69, 54, 21, 12, '=', 'dalle'); const et = [['v_etal_fruits', 'Fruits'], ['v_etal_soins', 'Fioles'], ['v_etal_lanternes', 'Lanternes'], ['v_etal_brocante', 'Brocante'], ['v_etal_fleurs', 'Fleurs'], ['v_etal_matos', 'Matériaux']];
    et.forEach(([a, l], i) => t.etal(71 + (i % 3) * 7, 55 + (i / 3 | 0) * 6, i & 1, a, l)); for (const [x, y, k] of [[68, 53, 'd_crate'], [90, 53, 'd_barrel'], [68, 66, 'd_sack'], [90, 66, 'd_hay_bale'], [74, 65, 'd_crate'], [84, 53, 'vo_caisses'], [80, 64, 'vo_puitsv']]) t.obj(k, x, y);
    t.banc(76, 59); t.banc(84, 59);
    // parc des Murmures : étang, bancs, hautes herbes, Échos en liberté
    t.rect(12, 51, 22, 18, '.', 'herbe'); t.disque(24, 60, 6, 4, '~', 'eau'); t.anneau(24, 60, 8, 6, 2, 'terre'); t.trait([[23, 51], [23, 55]], 2, 'terre'); t.trait([[12, 60], [16, 60]], 2, 'terre'); t.trait([[31, 60], [34, 60]], 2, 'terre'); t.trait([[23, 65], [23, 69]], 2, 'terre');
    for (const [x, y] of [[18, 53], [28, 53], [13, 57], [18, 67], [28, 67], [13, 64]]) t.banc(x, y); for (const [x, y] of [[13, 52], [32, 52], [13, 67], [32, 66], [16, 52], [31, 56]]) t.arbre(x, y);
    for (const [x, y] of [[14, 54], [15, 54], [14, 55], [30, 54], [31, 54], [30, 65], [31, 65], [14, 66], [15, 66]]) t.set(x, y, ','); m.parc = [12, 51, 22, 18];
    for (const [s, x, y] of [['pipeau', 15, 55], ['musaraille', 30, 55], ['flaquette', 17, 66], ['lampyre', 30, 64], ['pousson', 26, 67], ['brumelin', 13, 62]]) t.mon(s, x, y); for (const p of [[16, 60], [32, 60], [23, 54], [23, 67]]) m.poi.parc.push([...p, 'down']);
    t.panneau(60, 54, 'Valombre. Ouest : café, boulangerie, parc des Murmures. Est : galerie, marché, quartier du canal. Nord : archives et guilde. Sud : porte de Festelune.'); t.panneau(7, 46, "Valombre, la ville des lanternes. À l'ouest, le pied de la Tour."); t.panneau(36, 30, 'Rue de la Guilde. Attention aux chutes de marteau.'); t.panneau(102, 46, 'Canal des Dormeuses. Passeur au ponton. Ne pas nourrir les canards, ils sont énormes.'); t.panneau(26, 51, 'Parc des Murmures. Les Échos y sont libres. On caresse, on ne capture pas.');
    for (const y of [22, 40, 62, 84]) t.obj('vo_barque', 104, y, { sansOmbre: 1 });
    for (const [x, y] of [[90, 36], [60, 12], [102, 77], [6, 96], [114, 95], [99, 33], [36, 77]]) t.secret('poche', x, y); t.secret('note', 80, 35, { n: 0 }); t.secret('ticket', 102, 14, { q: 'feste' });
    t.sortie([[0, 47], [0, 48], [0, 49], [0, 50]], ['tour', 22, 10, 'left']); t.sortie([[62, 99], [63, 99], [64, 99], [65, 99]], ['v_feste', 62, 3, 'down'], 'feste'); m.entree = [2, 48]; m.gateS = [62, 94, 'feste'];
    t.bordure(4, 8, W - 5, H - 5, .95); t.ouvre(10); t.lampes(8); t.verdure(.16, .1);
  },
  // ---------- Port-Ondée : pluie fine, quais, bateaux, phare
  ondee(t) {
    const { m, C, W, H } = t, [T0, T1, T2] = C.toits, [M0, M1, M2] = C.murs, cote = x => 64 + 3 * Math.sin(x / 13) + 1.5 * Math.sin(x / 5);
    t.cadre(3); for (let x = 0; x < W; x++) for (let y = Math.floor(cote(x)); y < H; y++) t.set(x, y, '~', 'eau');
    for (let x = 4; x < W - 4; x++) for (let y = Math.floor(cote(x)) - 2; y < cote(x); y++) t.set(x, y, '.', 'sable');
    for (const y of [11.5, 23.5, 35.5]) t.trait([[8, y], [116, y]], 2); t.trait([[6, 47.5], [118, 47.5]], 3); t.trait([[116, 35.5], [123, 35.5]], 2); t.courbe(x => [x, cote(x) - 5], 6, 117, 3, 'dalle');
    for (const x of [8.5, 34.5, 62.5, 90.5, 116.5]) { t.trait([[x, 11], [x, cote(x) - 4]], 2); for (const y of [17, 18, 29, 30, 41, 42]) for (const i of [0, 1]) t.mt[y * W + Math.floor(x) + i] = VMI.marche; }
    for (const [x, a, b] of [[21, 12, 47], [48, 24, 60], [76, 12, 47], [104, 12, 60]]) t.trait([[x, a], [x, b]], 1, 'brique');
    // jetées, île du phare
    for (const x of [24, 52, 80]) { t.rect(x, Math.floor(cote(x)) - 3, 3, 84 - Math.floor(cote(x)), '=', 'planche'); t.rect(x - 3, 79, 9, 2, '=', 'planche'); }
    t.disque(106, 84, 9, 7, '.', 'sable'); t.disque(106, 84, 7, 5, '.', 'herbe'); t.rect(105, Math.floor(cote(105)) - 3, 2, 24, '=', 'planche'); t.trait([[100, 87], [112, 87]], 2, 'terre'); t.trait([[105.5, 80], [105.5, 87]], 2, 'terre');
    t.grand({ cle: 'phare', w: 5, h: 8, mh: 5, d: 2, forme: 'dome', toit: T2, mur: ['#a05a5a', '#e8dcd4', '#fff6ee'], tex: 'pierre' }, 107, 86, { act: 'vi_phare', label: 'Le Phare' }); m.lamps.push({ x: 109.5 * 16, y: 79.4 * 16, r: 7, c: '255,236,170', s: 3, k: 'lanterne' });
    t.grand({ cle: 'cafe', w: 8, h: 7, mh: 2, d: 3, forme: 'pignon', toit: T0, mur: M0, tex: 'planche', ens: 'cup', store: '#35577e', chem: 1 }, 52, 45, { act: 'v_cafe', label: 'Café de la Lune' });
    t.grand({ cle: 'auberge', w: 10, h: 8, mh: 3, d: 4, forme: 'pente', toit: T2, mur: M1, tex: 'platre', ens: 'heart', chem: 1, fleurs: 1 }, 65, 45, { act: 'vi_auberge', label: 'Auberge du Môle' });
    t.grand({ cle: 'criee', w: 12, h: 7, mh: 3, d: 5, dl: 2, forme: 'plat', toit: T1, mur: M0, tex: 'planche', ens: 'fish', store: '#5d86ac' }, 92, 45, { act: 'vi_criee', label: 'La Criée' });
    t.rect(64, 50, 22, 6, '=', 'dalle'); t.etal(66, 51, 0, 'v_etal_poisson', 'Poissons'); t.etal(73, 51, 1, 'v_etal_soins', 'Fioles'); t.etal(80, 51, 0, 'v_etal_brocante', 'Épaves');
    for (const [x, y] of [[20, 74], [28, 71], [48, 73], [76, 76], [84, 72], [98, 76]]) t.obj('vo_barque', x, y, { sansOmbre: 1 }); t.obj('vo_voilier', 58, 73, { sansOmbre: 1 }); t.obj('vo_voilier', 12, 76, { sansOmbre: 1 });
    for (const x of [12, 30, 42, 60, 70, 96, 110]) t.obj(x % 4 ? 'vo_caisses' : 'vo_filet', x, Math.floor(cote(x)) - 8); for (const x of [17, 38, 57, 88, 100]) t.banc(x, Math.floor(cote(x)) - 8);
    t.rect(10, 37, 10, 9, '.', 'herbe'); t.banc(12, 40); t.banc(15, 43); for (const [x, y] of [[11, 38], [18, 38], [11, 44]]) t.arbre(x, y); t.mon('flaquette', 14, 42); t.mon('ondelin', 17, 41); t.mon('flaquette', 103, 84); m.poi.parc.push([14, 41, 'down'], [104, 87, 'down']);
    t.panneau(118, 33, "Port-Ondée. Il pleut toute l'année. Parapluies à la criée, prix fixe."); t.panneau(60, 50, 'Quais au sud. Criée et auberge sur la grande rue. Le phare se rejoint par la longue jetée, à l\'est.'); t.panneau(103, 88, 'Phare du Dernier Retour. Allumé de six heures du soir à six heures du matin. Frapper fort, le gardien est en haut.');
    for (const [x, y] of [[21, 79], [58, 79], [110, 89], [5, 21], [78, 20], [119, 60]]) t.secret('poche', x, y); t.secret('note', 83, 80, { n: 1 }); t.secret('ticket', 27, 83, { q: 'feste' });
    t.sortie([[123, 35], [123, 36]], ['bourg', 1, 9, 'right']); m.entree = [121, 35];
    t.bordure(4, 7, W - 5, 60, .95); t.ouvre(4); t.lampes(8); t.verdure(.14, .06);
  },
  // ---------- Sylvelueur : clairières, maisons champignons, lucioles
  sylve(t) {
    const { m, C, W, H } = t, [T0, T1, T2, T3] = C.toits, [M0, M1] = C.murs; t.rect(0, 0, W, H, 'T', 'herbe');
    const K = [[16, 50, 12, 10], [37, 27, 14, 10], [38, 72, 14, 10], [63, 50, 19, 15], [64, 15, 15, 10], [64, 86, 16, 9], [91, 30, 14, 11], [92, 70, 14, 11], [111, 50, 10, 11], [109, 13, 11, 8], [110, 87, 10, 8], [14, 19, 10, 9], [14, 83, 10, 8]];
    for (const [x, y, a, b] of K) t.disque(x, y, a, b, '.', 'herbe');
    const L = (a, b) => t.trait([K[a].slice(0, 2), [(K[a][0] + K[b][0]) / 2 + (a - b) % 3 * 2, (K[a][1] + K[b][1]) / 2 + (a % 2 ? 3 : -3)], K[b].slice(0, 2)], 2, 'terre');
    for (const [a, b] of [[0, 1], [0, 2], [1, 4], [2, 5], [4, 6], [5, 7], [6, 8], [7, 8], [6, 9], [7, 10], [1, 11], [2, 12], [0, 11], [0, 12], [1, 3], [2, 3], [6, 3], [7, 3], [4, 9], [5, 10]]) L(a, b);
    t.trait([[0, 50], [16, 50]], 2, 'terre'); for (const [x, y, a, b] of K.filter((_, i) => i !== 3)) { t.trait([[x - a + 2, y], [x + a - 2, y]], 2, 'terre'); if (b > 9) t.trait([[x - a * .55, y + b - 3], [x + a * .55, y + b - 3]], 1, 'terre'); }
    // lac central, ponton en croix et grand champignon
    t.disque(63, 50, 11, 8, '~', 'eau'); t.anneau(63, 50, 14, 11, 2, 'terre'); t.rect(62, 41, 3, 19, '=', 'planche'); t.rect(51, 49, 25, 2, '=', 'planche'); t.disque(63.5, 49.5, 4, 3, '=', 'planche'); t.obj('vo_champg', 63, 47, { sol: 1, act: 'v_champignon', label: 'Le Vieux Bolet' }); m.lamps.push({ x: 64 * 16, y: 48 * 16, r: 5, c: '120,240,200', s: 5, k: 'lanterne' }); m.fontaine = [63, 51];
    for (const [x, y] of [[53, 37], [71, 37], [53, 62], [71, 62], [14, 54], [36, 31], [40, 77], [91, 35], [92, 75], [111, 55], [64, 20]]) t.banc(x, y);
    t.grand({ cle: 'souche', w: 9, h: 9, mh: 3, d: 4, forme: 'champi', toit: T0, mur: M1, tex: 'planche', ens: 'leaf', fleurs: 1 }, 60, 14, { act: 'vi_souche', label: 'La Grande Souche' });
    t.grand({ cle: 'cafe', w: 8, h: 7, mh: 2, d: 4, forme: 'champi', toit: T2, mur: M0, tex: 'platre', ens: 'cup', fleurs: 1 }, 34, 26, { act: 'v_cafe', label: 'Café de la Lune' });
    t.grand({ cle: 'serre', w: 9, h: 7, mh: 2, d: 4, forme: 'dome', toit: ['#2a6a5c', '#4fa58a', '#9fe8c8'], mur: M0, tex: 'planche', ens: 'leaf' }, 87, 29, { act: 'vi_serre', label: 'Serre aux lucioles' });
    t.grand({ cle: 'herbo', w: 7, h: 7, mh: 2, d: 3, forme: 'champi', toit: T3, mur: M0, tex: 'platre', ens: 'heart' }, 36, 71, { act: 'vi_soinsS', label: 'Herboristerie' });
    t.etal(88, 71, 0, 'v_etal_fruits', 'Baies'); t.etal(94, 71, 1, 'v_etal_fleurs', 'Fleurs'); t.etal(61, 88, 0, 'v_etal_lanternes', 'Bocaux');
    for (const [x, y] of [[8, 44], [30, 36], [50, 33], [76, 64], [100, 24], [84, 78], [104, 8], [117, 84], [8, 14], [20, 88], [56, 91]]) t.obj('vo_champg', x, y, { sol: 1 }); for (const [x, y] of [[8, 45], [31, 37], [77, 65], [101, 25], [57, 92], [85, 79]]) m.lamps.push({ x: x * 16 + 8, y: y * 16, r: 3.4, c: '110,240,200', s: x, k: 'lanterne' });
    for (const [s, x, y] of [['lampyre', 58, 63], ['lampyre', 70, 35], ['pipeau', 14, 46], ['brumelin', 92, 38], ['grignon', 41, 78], ['lampyre', 110, 57], ['musaraille', 63, 92]]) t.mon(s, x, y); for (const p of [[63, 51], [53, 38], [72, 38], [63, 60]]) m.poi.parc.push([...p, 'up']);
    t.panneau(5, 48, 'Sylvelueur. On marche doucement, on parle bas.'); t.panneau(48, 48, 'Au nord-ouest le café. Au nord la Grande Souche. À l\'est la serre. Au sud-ouest l\'herboristerie.');
    for (const [x, y] of [[106, 8], [117, 88], [6, 16], [8, 86], [64, 93], [118, 45]]) t.secret('poche', x, y); t.secret('note', 103, 90, { n: 2 }); t.secret('ticket', 115, 10, { q: 'feste' });
    t.sortie([[0, 49], [0, 50], [0, 51]], ['bourg', 22, 9, 'left']); m.entree = [2, 50];
    t.bordure(3, 8, W - 4, H - 4, 1); t.ouvre(4); t.lampes(8); t.verdure(.16, .16);
  },
  // ---------- Pic-Azur : quatre terrasses dans la neige, cristaux, observatoire
  azur(t) {
    const { m, C, W, H } = t, [T0, T1, T2] = C.toits, [M0, M1] = C.murs; t.cadre(3);
    for (const y of [28, 51, 73]) t.rect(0, y, W, 3, '^', 'falaise');
    for (const y of [15.5, 25.5, 38.5, 48.5, 61.5, 70.5, 84.5, 92.5]) t.trait([[7, y], [117, y]], 2); t.trait([[117, 84.5], [123, 84.5]], 2);
    for (const x of [7.5, 45.5, 76.5, 116.5]) for (const [a, b] of [[15, 26], [38, 49], [61, 71], [84, 93]]) t.trait([[x, a], [x, b]], 2);
    for (const [x, y, a, b] of [[30, 73, 70, 85], [94, 73, 70, 85], [60, 51, 48, 62], [106, 51, 48, 62], [24, 28, 25, 39], [86, 28, 25, 39]]) { t.trait([[x + 1.5, a], [x + 1.5, b]], 4, 'dalle'); t.rect(x, y, 4, 3, '=', 'marche'); }
    // place haute, lac gelé, source chaude
    t.disque(62, 20, 12, 7, '=', 'dalle'); t.disque(62, 20, 8, 5, '=', 'mosa'); t.obj(vFontaine('fontaineA', ['#5a6290', '#8e98c0', '#d4dcf2'], ['#4f9ac4', '#a8dcf4', '#ffffff']), 59, 16, { sol: 3, act: 'v_fontaine', label: 'Fontaine de givre' }); m.fontaine = [61, 22];
    for (const [x, y] of [[53, 18], [70, 18], [53, 23], [70, 23]]) t.banc(x, y);
    t.disque(26, 88.5, 11, 3, '~', 'glace'); t.disque(90, 43.5, 8, 3, '~', 'glace'); t.obj('vo_source', 99, 18, { sol: 2, act: 'v_source', label: 'Source chaude' }); t.obj('vo_source', 106, 20, { sol: 2, act: 'v_source' }); t.banc(103, 23); m.lieux.source = { x: 99, y: 18 };
    t.grand({ cle: 'obs', w: 9, h: 9, mh: 3, d: 4, forme: 'dome', toit: T1, mur: M0, tex: 'pierre', ens: 'star', drap: '#6f5a94' }, 30, 14, { act: 'vi_obs', label: 'Observatoire' });
    t.grand({ cle: 'cafe', w: 8, h: 7, mh: 2, d: 3, forme: 'pignon', toit: T0, mur: M1, tex: 'planche', ens: 'cup', chem: 1 }, 48, 60, { act: 'v_cafe', label: 'Café de la Lune' });
    t.grand({ cle: 'refuge', w: 10, h: 8, mh: 3, d: 4, forme: 'pente', toit: T2, mur: M1, tex: 'planche', ens: 'heart', chem: 1 }, 80, 83, { act: 'vi_refuge', label: 'Refuge des Cordées' });
    t.grand({ cle: 'taille', w: 9, h: 7, mh: 3, d: 5, forme: 'plat', toit: T1, mur: M0, tex: 'pierre', ens: 'gem' }, 64, 37, { act: 'vi_taille', label: 'Taillerie de cristal' });
    t.etal(12, 59, 0, 'v_etal_matos', 'Minerais'); t.etal(19, 59, 1, 'v_etal_soins', 'Fioles'); t.etal(26, 59, 0, 'v_etal_lanternes', 'Lanternes');
    for (const [x, y] of [[10, 33], [52, 34], [110, 33], [36, 45], [112, 56], [70, 56], [38, 78], [60, 79], [110, 78], [12, 10], [84, 10], [114, 10], [20, 22]]) { t.obj('vo_cristaux', x, y, { sol: 1 }); m.lamps.push({ x: x * 16 + 16, y: y * 16 + 18, r: 2.6, c: '120,200,255', s: x, k: 'lanterne' }); }
    for (const [s, x, y] of [['caillouche', 96, 24], ['cristalin', 72, 12], ['caillouche', 40, 89], ['givrine', 98, 46]]) if (SP[s]) t.mon(s, x, y); for (const p of [[62, 24], [97, 23], [84, 47], [40, 88]]) m.poi.parc.push([...p, 'down']);
    t.panneau(119, 82, 'Pic-Azur. Quatre terrasses, deux cents marches. Soufflez.'); t.panneau(34, 68, 'Plus haut : taillerie, puis la place de givre et l\'observatoire.'); t.panneau(56, 27, 'Place de Givre. La fontaine gèle chaque nuit et repart chaque matin.');
    for (const [x, y] of [[5, 6], [118, 5], [5, 48], [118, 34], [5, 95], [70, 95]]) t.secret('poche', x, y); t.secret('note', 5, 26, { n: 3 });
    t.sortie([[123, 84], [123, 85]], ['tour', 1, 10, 'right']); m.entree = [121, 84];
    t.bordure(4, 6, W - 5, H - 4, .9); t.ouvre(4); t.lampes(9); t.verdure(.15, .02);
  },
  // ---------- Festelune : la fête qui ne s'arrête pas, chapiteaux, grande roue, scène
  feste(t) {
    const { m, C, W, H } = t, [T0, T1, T2, T3, T4] = C.toits, [M0, M1, M2] = C.murs, cx = 62.5, cy = 50; t.cadre(3);
    const oct = (a, b, w, k) => { const p = [[-.62, -1], [.62, -1], [1, -.5], [1, .5], [.62, 1], [-.62, 1], [-1, .5], [-1, -.5], [-.62, -1]]; t.trait(p.map(([x, y]) => [cx + x * a, cy + y * b]), w, k); };
    oct(54, 42, 3, 'pave'); oct(40, 30, 3, 'pave'); oct(26, 18, 3, 'mosa'); t.trait([[cx, 0], [cx, 92]], 4); t.trait([[9, cy], [116, cy]], 3);
    for (const s of [-1, 1]) for (const q of [-1, 1]) t.trait([[cx + s * 12, cy + q * 9], [cx + s * 44, cy + q * 32]], 2, 'brique'); for (const y of [26, 74]) t.trait([[14, y], [111, y]], 2, 'brique'); for (const y of [14, 86]) t.trait([[28, y], [97, y]], 1, 'brique');
    t.disque(cx, cy, 14, 11, '=', 'pave'); t.disque(cx, cy, 11, 8, '=', 'mosa'); t.obj('vo_scene', 59, 42, { sol: 3, act: 'v_scene', label: 'La Scène' }); t.obj(vFontaine('fontaineF', ['#6a3a62', '#a8688e', '#f0b8c8'], ['#3a3a8a', '#8a7ae0', '#ffd8f0']), 60, 51, { sol: 3, act: 'v_fontaine', label: 'Fontaine aux lampions' }); m.fontaine = [62, 57]; m.scene = [62, 47];
    for (const [x, y] of [[53, 46], [71, 46], [52, 55], [72, 55], [57, 48], [67, 48]]) t.banc(x, y);
    t.grand({ cle: 'loge', w: 10, h: 8, mh: 3, d: 4, dl: 2, forme: 'tente', toit: T0, mur: M0, tex: 'platre', ens: 'star', aveugle: 1 }, 40, 30, { act: 'vi_loge', label: 'Loge des Costumes' });
    t.grand({ cle: 'cafe', w: 8, h: 7, mh: 2, d: 4, forme: 'tente', toit: T3, mur: M1, tex: 'platre', ens: 'cup', aveugle: 1 }, 74, 30, { act: 'v_cafe', label: 'Café de la Lune' });
    t.grand({ cle: 'voyante', w: 6, h: 7, mh: 2, d: 2, forme: 'tente', toit: T1, mur: M1, tex: 'platre', ens: 'star', aveugle: 1 }, 84, 73, { act: 'vi_voyante', label: 'Madame Sélène' });
    t.grand({ cle: 'infirm', w: 7, h: 7, mh: 2, d: 3, forme: 'dome', toit: T4, mur: M2, tex: 'platre', ens: 'heart' }, 34, 73, { act: 'vi_soinsF', label: 'Infirmerie' });
    [['v_etal_brocante', 'Souvenirs'], ['v_etal_fruits', 'Pommes d\'amour'], ['v_jeu', 'Jeu des gobelets'], ['v_etal_lanternes', 'Lampions'], ['v_etal_fleurs', 'Fleurs'], ['v_peche', 'Pêche aux pièces']].forEach(([a, l], i) => t.etal([42, 48, 54, 68, 74, 80][i], 63, i & 1, a, l));
    m.roue = [98, 62]; t.rect(92, 56, 13, 8, '=', 'planche'); t.pris(92, 46, 13, 16); for (let x = 95; x < 102; x++) m.block.add(x + ',61'); m.doors['98,61'] = 'v_roue'; m.anim.push({ x: 92, y: 62, w: 13, ht: 13, fn: vRoue }); m.lamps.push({ x: 98.5 * 16, y: 55 * 16, r: 6, c: '255,150,190', s: 3, k: 'lanterne' });
    for (const [s, x, y] of [['siffloune', 54, 58], ['braisille', 72, 58], ['lampyre', 30, 50]]) t.mon(s, x, y); for (const p of [[58, 50], [66, 50], [94, 64], [102, 64]]) m.poi.parc.push([...p, 'up']);
    t.panneau(66, 5, "Festelune. Fête tous les soirs depuis l'arrivée de la brume. Les enfants perdus attendent sous le grand chapiteau."); t.panneau(58, 60, 'Costumes au nord-ouest, café au nord-est, grande roue à l\'est, voyante au sud-est.');
    for (const [x, y] of [[8, 8], [116, 92], [8, 92], [117, 8], [62, 95], [20, 50]]) t.secret('poche', x, y); t.secret('note', 108, 86, { n: 4 });
    t.sortie([[61, 0], [62, 0], [63, 0], [64, 0]], ['v_valombre', 63, 97, 'up']); m.entree = [62, 3];
    t.bordure(4, 6, W - 5, H - 4, .95); t.ouvre(3); t.lampes(7); t.verdure(.14, .14);
  },
};
// la grande roue : douze nacelles, elle tourne tout le temps
function vRoue(T) {
  const X = 98.5 * 16 * Z - cam.x, Y = 53.5 * 16 * Z - cam.y, R = 84 * Z, a0 = tick / 420, col = ['#f06a78', '#f4d07c', '#7fcbd8', '#a99ae0', '#86d4ac', '#f6ead6'], px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x / Z) * Z, Math.round(y / Z) * Z, w * Z, h * Z); };
  const seg = (a, b, c, d, w, k) => { const n = Math.ceil(Math.hypot(c - a, d - b) / Z / 1.5); for (let i = 0; i <= n; i++) px(a + (c - a) * i / n, b + (d - b) * i / n, w, w, k); };
  seg(X, Y, X - 46 * Z, Y + 130 * Z, 4, '#2c1c34'); seg(X, Y, X + 46 * Z, Y + 130 * Z, 4, '#2c1c34'); seg(X + Z, Y, X - 45 * Z, Y + 130 * Z, 2, '#a8688e'); seg(X + Z, Y, X + 47 * Z, Y + 130 * Z, 2, '#a8688e');
  for (let i = 0; i < 120; i++) { const a = i / 120 * 6.2832 + a0; px(X + Math.cos(a) * R, Y + Math.sin(a) * R, 3, 3, '#2c1c34'); px(X + Math.cos(a) * R, Y + Math.sin(a) * R, 2, 2, i % 5 ? '#c24468' : (i + (tick >> 4)) % 2 ? '#fff0bc' : '#f4d07c'); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + a0, x = X + Math.cos(a) * R, y = Y + Math.sin(a) * R; if (i % 2 === 0) seg(X, Y, x, y, 1, '#7a4a6e'); px(x - 8 * Z, y, 17, 14, '#1b1420'); px(x - 7 * Z, y + Z, 15, 4, col[i % 6]); px(x - 7 * Z, y + 5 * Z, 15, 4, '#ffd6a0'); px(x - 7 * Z, y + 9 * Z, 15, 4, col[i % 6]); if (i % 3 === 0) px(x - 2 * Z, y + 5 * Z, 4, 4, '#4a2c3a'); }
  px(X - 6 * Z, Y - 6 * Z, 13, 13, '#2c1c34'); px(X - 5 * Z, Y - 5 * Z, 11, 11, '#f4d07c');
}
