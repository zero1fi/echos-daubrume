// Toutes les cartes du jeu : chaque menu et chaque fenêtre illustrée est ouvert, photographié et contrôlé (textes coupés, image présente, boutons dans l'écran).
// Puis le vrai portail : flèches, chiffres, souris, Échap, abandon. CARTES=avant range les photos sous un autre nom.
exports.limite = 170;
const C = (a, b, v, cls = 'center', disabled = false) => ({ html: `<span>${a}${b ? `<small>${b}</small>` : ''}</span>`, value: v, cls, disabled }), N = (t, v = 0, cls = 'center') => ({ label: t, value: v, cls });
const O = (k, n, p, d) => ({ obj: k, n, p, d });
const portail = (fl, go, sous, quit = 1) => [C(go, sous, 'go', 'c-red center'), N('Utiliser un objet', 'item'), N('Rester ici'), ...(quit ? [C('Abandonner', 'Tu perds tout le butin de cette ascension', 'quit')] : [])];
const T = fl => `Portail, étage ${fl}`;
// [photo, étage (0 = village), titre, boutons, options]
const LISTE = exports.LISTE = [
  ...[[1, 'Bois Murmurant'], [7, 'Champs de Cendre'], [9, 'Cœur de Brume'], [14, 'Cimetière des Échos'], [24, 'Halles de Fer'], [34, 'Bois des Silences'], [43, 'Banquise Noire'], [54, 'Horloge Brisée'], [63, 'Phare Éteint'], [71, 'Désert de Verre'], [82, 'École des Lanternes'], [85, "Archives d'Aubrume"]].map(([f, n]) => ['portail-' + f, f, T(f), portail(f, `Monter à l'étage ${f + 1}`, n)]),
  ['portail-halte-5', 5, T(5), portail(5, 'Monter', "La Halte des Dresseurs t'attend")],
  ['checkpoint-10', 10, T(10), portail(10, 'Sauvegarder et rentrer', "Une clé pour ta maison, tu reprendras à l'étage 11", 0)],
  ['checkpoint-40', 40, T(40), portail(40, 'Sauvegarder et rentrer', "Une clé pour ta maison, tu reprendras à l'étage 41", 0)],
  ['portail-eteint', 89, T(89), [C('Rentrer au village', 'Tu gardes tes objets, pièces, niveaux et Échos', 1, 'gold center'), N('Utiliser un objet', 2), N('Rester ici')], { cancel: true, cols: 1 }],
  ['portail-deux', 12, T(12), [C('Monter à deux', 'Étage 13, Serres Pourpres', 'go', 'gold center'), N('Utiliser un objet', 'item'), N('Rester ici'), C('Quitter le groupe', 'Tu continues seul, chacun garde tout', 'seul')]],
  ['halte-portail', 5, 'Portail', [C("Monter à l'étage 6", 'Jardin des Spectres', 1, 'c-red center'), N('Rester à la Halte')], { cols: 1 }],
  ['abandon', 7, 'Tout perdre ?', [N('Oui, abandonner', 1, 'c-red center'), N('Non')], { cols: 1 }],
  ['tour', 0, 'Tour de Brume', [C('Entrer dans la tour', 'Tes Échos sont soignés en entrant. Ascension 1, Échos sauvages dès le niveau 2', 1, 'gold center'), C("Reprendre à l'étage 21", 'Bosquet Fossile, Échos niveau 15', 21, 'c-red center'), N('Pas maintenant'), C('Aller à Nocturne', "La ville de l'étage 30, sans combat", 'ville')], { cols: 1 }],
  ['tour-anciens', 0, 'Anciens étages', [C("Marais d'Aubrume", "Étage 11. Quelqu'un que tu n'as pas croisé", 11), C('Grottes de Cristal', 'Étage 21. Tu y connais tout le monde', 21)], { cols: 1, cancel: true }],
  ['seuil', 0, 'Le seuil de la tour', [C('Entrer seul', "Ta tour, à ton rythme. Tu choisis l'étage.", 'seul', 'coch'), C('Entrer avec ta guilde', 'Les Lucioles, en ligne : Nino', 'guilde', 'gold coch')], { cols: 2, cancel: true, wide: true }],
  ['nocturne-portail', 'nuit', 'Portail de Nocturne', [C("Monter à l'étage 31", 'Pic des Aigles, Échos niveau 21', 1, 'c-red center'), N('Rester en ville')], { cols: 1 }],
  ['voyager', 0, 'Voyager', [C('Ta maison', 'Cendrebourg', 'maison'), C('Nocturne', 'La ville du 30e étage', 'nuit'), N('Rester ici')], { cols: 1, def: 0 }],
  ['quitter', 17, 'Quitter la tour ? (étage 17)', [C('Ta maison', 'Cendrebourg', 'maison'), C('Le village', 'Au pied de la tour', 'bourg'), N('Rester ici')], { cols: 1, def: 0 }],
  ['sortir', 17, 'Sortir de la tour', [C('Oui, sortir', "Tu gardes tes objets, pièces, niveaux et Échos. Le bouton Voyager te ramènera au début de l'étage 17.", 1, 'gold center'), N('Non')], { cols: 1 }],
  ['continuer', 0, 'Et maintenant ?', [C('Continuer la montée', 'Étage 21, tes Échos sont soignés', 1, 'gold center'), C('Rester au village', "Tu reprendras à l'étage 21 par la porte de la tour", 0)], { cols: 1 }],
  ...[10, 20, 30, 60].map(f => ['gardien-' + f, f, 'Affronter le gardien ?', [N('Combattre', 1, 'c-red center'), N('Pas encore, je me prépare')], { cols: 2 }]),
  ['coffre-garde', 8, 'Musaraille garde un coffre', [N('Le chasser', 1), N('Combattre', 2)], { cols: 2, cancel: true }],
  ['attaque', 12, 'Nino est attaqué', [N('Aider', 1, 'c-red center'), N('Passer ton chemin')], { cols: 2 }],
  ['repos', 14, 'Salle de repos', [C('Dormir ici', 'Environ 30 secondes, puis PV et PM au maximum', 1, 'c-grn center'), N('Repartir')], { cols: 1 }],
  ['hutte', 12, 'La hutte de Dame Brindille', [C('Soin complet', 'Toute ton équipe, PV au max', 0), C('Bénédiction', 'Un bonus au hasard pour cette ascension', 1), C('Panier', '2 Éclats de brume et 2 Super Potions', 2)], { cols: 1 }],
  ['autel', 16, 'Autel de brume', [N("Toucher l'autel", 1, 'c-red center'), N('Partir')], { cols: 1 }],
  ['puits', 12, 'Puits aux vœux', [C('Faire un vœu', '126 pièces, un coffre surgit du fond', 1, 'gold center'), N('Partir')], { cols: 1 }],
  ['runes', 28, 'Pierre des runes', [C('Faire tourner', 'Une fois par étage. Le crâne porte malheur.', 1, 'c-red center'), N('Partir')], { cols: 1 }],
  ['secret', 23, 'Un passage secret', [C('Entrer', "Rien ne t'attaque, là-dedans", 1, ''), N('Plus tard')], { cols: 1 }],
  ['note', 16, 'Note 1 sur 4', ['Do', 'Ré', 'Mi', 'Sol'].map((t, i) => N(t, i)), { cols: 2 }],
  ['soins', 'valombre', 'Soigneuse Aline', [C('Se faire soigner', "Gratuit, toute l'équipe", 1, 'gold center'), N('Discuter', 2), N('Partir')], { cols: 1, cancel: true }],
  ['boutique', 0, 'Boutique, tu as 5000 pièces', [N('Acheter', 'buy', 'gold center'), N('Vendre des matériaux', 'sell')], { cols: 2, cancel: true }],
  ['boutique-liste', 0, 'Boutique, tu as 5000 pièces', [O('potion', 0, 25, 1), O('super', 1, 70, 1), O('mega', 2, 180, 1), O('plume', 3, 140, 1), O('lanterne', 4, 40, 1), O('grande', 5, 120, 1), O('ether', 6, 60, 1), O('eclat', 7, 260, 1)], { cancel: true }],
  ['marchand', 14, 'Marchand ambulant, tu as 5000 pièces', [O('mega', 1, 180, 1), O('vigueur', 2, 380, 1), O('elixir', 3, 1100, 1), N('Vendre des matériaux', 'sell')], { cancel: true }],
  ['vendre', 0, 'Vendre, tu as 5000 pièces', [O('bois', 1, 20), O('pierre', 2, 45), O('gemme', 3, 120)], { cancel: true }],
  ['entrainement', 0, 'Entraînement, tu as 5000 pièces', ['PV', 'attaque', 'défense', 'vitesse'].map((t, i) => C(`+3 ${t} <b class="price">200</b>`, 'Pour un Écho, pour toujours', i + 1, '')), { cancel: true }],
  ['tailleur', 'nuit', 'Tailleur, tu as 5000 pièces', [1, 2, 3, 4, 5].map(i => C('Cape de brume', '300 pièces', i, '')).concat(N('Partir')), { cols: 3, wide: true }],
  ['cafe', 'nuit', 'Café de la Lune', [C('Café noir', '15 pièces, tes Échos sont soignés', 'cafe', ''), C('Chocolat chaud', '30 pièces, un trèfle de brume pour ta prochaine ascension', 'choco', ''), C("S'asseoir un moment", 'Écouter la musique, ne penser à rien', 'chill', ''), N('Partir')]],
  ['etal-fruits', 'sylve', 'Fruits et baies, tu as 5000 pièces', [O('baie_pv', 1, 260, 1), O('baie_atk', 2, 260, 1), O('baie_def', 3, 260, 1), O('potion', 4, 25, 1)], { cancel: true }],
  ['etal-poissons', 'ondee', 'Poissons, tu as 5000 pièces', [O('potion', 1, 25, 1), O('super', 2, 70, 1), O('the_brume', 3, 240, 1)], { cancel: true }],
  ['etal-lanternes', 'valombre', 'Lanternes, tu as 5000 pièces', [O('lanterne', 1, 35, 1), O('grande', 2, 110, 1), O('lant_argent', 3, 280, 1)], { cancel: true }],
  ['fleurs', 'valombre', 'Fleurs', [N('Pour mon père', 'p'), N("Pour quelqu'un ici", 'i'), N('Pour personne')], { cols: 1 }],
  ['brocante', 'feste', 'Brocante', [N('Fouiller les caisses', 1, 'gold center'), N('Vendre des matériaux', 2)], { cols: 2, cancel: true }],
  ['fontaine', 0, 'La fontaine', [C('Lancer une pièce', '1 pièce', 1), N("Écouter l'eau", 2), N('Partir')], { cols: 1 }],
  ['voeu', 'valombre', 'Un vœu', [C('Que papa revienne', '5 pièces', 1), C('Que mes Échos soient forts', '5 pièces', 2), C('Que la brume se lève', '5 pièces', 3), N('Garder sa pièce')], { cols: 1 }],
  ['scene', 'feste', 'La Scène', [N('Saluer la foule', 1, 'gold center'), N('Non merci')], { cols: 2 }],
  ['roue', 'feste', 'Grande roue', [C('Faire un tour', '10 pièces', 1, 'gold center'), N('Rester en bas')], { cols: 1 }],
  ['gobelets', 'feste', 'Où est la luciole ?', ['Gobelet de gauche', 'Gobelet du milieu', 'Gobelet de droite'].map((t, i) => C(t, '10 pièces, tu en gagnes 22', i)), { cols: 3, cancel: true }],
  ['velo', 'valombre', 'Le vélo rouge', [N("J'y vais", 1, 'gold center'), N('Plus tard')], { cols: 2 }],
  ['guilde-comptoir', 'valombre', 'Comptoir de la guilde', [C('Fonder ma guilde', '300 pièces, un nom et un blason', 'f', 'gold center'), C('Missions', 'Trois par jour', 'm'), N('Partir')], { cols: 1 }],
  ['guilde-missions', 'valombre', 'Missions, 1 en cours sur 3', [C('Vaincre 5 Échos de type eau', '80 pièces et 20 points de guilde', 'a1', ''), C('Rapporter 3 morceaux de bois', '60 pièces et 15 points de guilde', 'a2', '')], { cols: 1, cancel: true, wide: true }],
  ['guilde-mission', 'valombre', 'Mission', [N('Garder la mission', 0, 'gold center'), N('Abandonner', 1)], { cols: 2 }],
  ['guilde-epreuves', 'valombre', 'Épreuves de palier', [C('Épreuve du palier 10', 'Prête', 10), C('Épreuve du palier 20', '2 missions à faire avant', 20, 'center', true)], { cols: 1, cancel: true }],
  ['guilde-duel', 'valombre', 'Le duel de la fondatrice', [C('Affronter Oriane', 'Trois Échos, au niveau des tiens', 1, 'c-red center'), N('Pas tout de suite')], { cols: 1 }],
  ['arene', 'nuit', 'Arène', [C('Arène en ligne', 'Un adversaire réel, tour par tour, en direct', 'q', 'c-red'), C('Inviter un joueur', 'Personne en ville', 'inv', '', true), C('Classement', 'Points et victoires', 'rank', ''), C('Entraînement', 'Contre le champion, avec ou sans mise', 'ia', ''), N('Partir')], { cols: 2 }],
  ['mise', 'nuit', 'Ta mise', [N('Combat amical', 1, ''), N('Miser 50 pièces', 51, ''), N('Miser 200 pièces', 201, ''), N('Annuler')]],
  ['invitation-arene', 'nuit', "Nino t'invite à l'arène", [C('Accepter', "Règles : 3 Échos chacun, tous ramenés au niveau 50. Pas d'objets. 30 secondes par tour, sinon une attaque est choisie au hasard. Si un joueur se déconnecte, il a 20 secondes pour revenir.", 1, 'c-red center'), N('Refuser')], { cols: 1 }],
  ['invitation-renfort', 0, "Nino t'appelle en renfort", [C('Y aller', 'Étage 20, Trône de Brume', 1, 'c-red center'), N('Refuser')], { cols: 1 }],
  ['echange', 0, 'Quel Écho proposer ?', 'equipe'],
  ['echo-blesse', 8, 'Un Écho blessé', [N('Le soigner', 1), N('Essayer de le capturer', 2), N('Partir')], { cols: 1 }],
  ['echo-perdu', 6, 'Un Écho perdu', [C('Le rassurer', "Tu t'assieds un moment près de lui", 1, ''), C('Lui montrer le portail', 'Il saura où aller', 2, ''), N('Le laisser')], { cols: 1 }],
  ['echo-pleure', 52, 'Nocturne pleure', [N('Réconforter', 'c', 'c-grn center'), N('Combattre', 'f', 'c-red center'), N('Laisser')], { cols: 3 }],
  ['reconforter', 0, 'Réconforter qui ?', 'equipe'],
  ['bastien', 12, 'Bastien est perdu', [C('Lui donner une Potion', 'Il redescendra seul', 1, ''), C("Le porter jusqu'au portail", 'Ça prend du temps, mais il sera en sécurité', 2, ''), N('Le laisser')], { cols: 1 }],
  ['souvenir', 64, 'Un souvenir contre un autre', [C('Payer 600 pièces', 'Un Grand Éclat et une Méga Potion', 1, ''), C('Donner un souvenir', "Celui de l'étang, avec ton père", 2, ''), N('Refuser')], { cols: 1 }],
  ['voix', 48, 'La voix de ton père', [N('Suivre la voix', 1, 'c-red center'), N('Ne pas bouger')], { cols: 1 }],
  ['corvin', 0, 'Le secret de Corvin', [N('Garder le secret', 1), N('Le dire aux Veilleurs', 2)], { cols: 1 }],
  ['choix-fin', 50, 'Le choix', [C('Rentrer avec lui', 'La tour garde le reste', 'a'), C('Continuer seul', 'Il reste dans la brume', 'b')], { cols: 1 }],
  ['promesse', 0, 'La promesse', [N("Tant qu'elle brille, on rentre.", 1), N('Dis-le avec moi.', 2)], { cols: 1 }],
  ['capacites', 0, 'Capacités de palier, étage 10', 'equipe'],
  ['capacite-nouvelle', 0, 'Nouvelle : Lame de brume (astral, puissance 70, 8 PM)', [C('Oublier Griffe', 'normal, puissance 40, 4 PM', 0, 'c-red'), C('Oublier Morsure', 'ombre, puissance 50, 5 PM', 1, 'c-red'), C('Garder mes attaques', 'Ne pas apprendre Lame de brume', 9, '')], { cols: 1 }],
  ['capacite-remplacer', 0, 'Remplacer Griffe par Lame de brume ?', [N('Oui, oublier Griffe', 1, 'c-red center'), N('Non, revenir')]],
  ['maison', 'maison', 'Carnet de la maison', [C('Améliorations', 'Avec tes pièces et tes matériaux', 'up', 'gold'), C('Grands projets', 'Avec les clés de maison, tu en as 2', 'proj', ''), C('Nourrir un Écho', 'Les baies donnent des stats', 'n', '')], { cancel: true, cols: 1 }],
  ['maison-projets', 'maison', 'Carnet de projets', [C('La ferme', 'Des baies à chaque ascension', 1, ''), C("L'étang", 'Le carré où ton père pêchait', 2, '')], { cancel: true }],
  ['ameliorations', 'maison', 'Améliorations, tu as 5000 pièces', ['Réserve agrandie', 'Garde-manger', 'Lit douillet', 'Grande serre', 'Talisman de chance', 'Coffre-fort'].map((t, i) => C(`${t} <b class="price">${400 + i * 300}</b>`, 'Chaque ascension commence avec 3 Potions et 2 Fioles d\'éther, et 5 Bois', i + 1, '')), { cancel: true, cols: 2, wide: true }],
  ['nourrir', 'maison', 'Nourrir un Écho', [O('baie_pv', 1, 0, 1), O('baie_atk', 2, 0, 1)], { cancel: true }],
  ['bureau', 'maison', 'Le bureau', [N('Lire le carnet du père', 1, 'gold center'), N('Changer les murs et le sol', 2), N('Regarder la lanterne', 3)], { cols: 1, cancel: true }],
  ['garde-robe', 'maison', 'Garde-robe', [N('Tenues', 1, 'center gold'), N('Accessoires', 2)], { cols: 2, cancel: true }],
  ['sac-objet', 7, 'Sac', [O('potion', 1, 0, 1), O('super', 2, 0, 1), O('plume', 3, 0, 1), O('eclat', 4, 0, 1)], { cancel: true }],
  ['premier-echo', 0, 'Ton premier Écho', 'starters'],
  ['joueur', 0, 'Nino', [C('Donner des pièces', 'Tu en as 5000', 'coins', ''), C('Donner un objet', 'Depuis ton sac', 'item', ''), C('Proposer un échange', 'Un de tes Échos contre un des siens', 'trade', ''), N('Fermer')]],
  ['quete', 'sylve', 'Le panier de Mina', [N("D'accord", 1, 'gold center'), N('Plus tard')], { cols: 2 }],
];
const FEN = [['f-quetes', 'quest'], ['f-benedictions', 'bless'], ['f-reserve-vide', 'box'], ['f-guilde', 'guilde']];
const va = (p, ou) => p.evaluate(o => { const D = __aubrumeDebug; curMenu = null; if (typeof o === 'number' && o) return DG?.fl === o && save.map === 'donjon' ? D.fermer() : D.etage(o); const id = !o ? 'bourg' : ['maison', 'nuit'].includes(o) ? o : 'v_' + o; if (id.startsWith('v_')) { vs().vu[o] = 1; if (!MAPS[id]) { vArbres(o); vBuild(id); } } if (save.map !== id) { save.dun = null; D.lieu(id, ...(id === 'bourg' ? [11, 8] : id === 'maison' ? [5, 8] : [])); } else D.fermer(); }, ou);
const ouvre = (p, [, , titre, it, o]) => p.evaluate(([t, it, o]) => {
  const L = it === 'equipe' ? save.team.map((m, i) => ({ html: monBtn(m), value: i })).concat({ label: 'Annuler', value: 0, cls: 'center' }) : it === 'starters' ? STARTERS.map(id => ({ html: `<img src="${icon(id)}" alt=""><span><b>${SP[id].name}</b><br>${tags(SP[id].types)}<small style="margin-top:6px">${SP[id].desc}</small></span>`, value: id, cls: 'big' })) : it.map(x => x.obj ? { html: `<img src="img/items/${ITEM_ICON[x.obj]}.png" alt="" class="ico"><span>${ITEMS[x.obj][0]}${x.p ? ` <b class="price">${x.p}</b>` : ''}${x.d ? `<small>${ITEMS[x.obj][1]}</small>` : ''}</span>`, value: x.n + 1 } : x);
  menu(L, { ...(it === 'starters' ? { cols: 3, wide: true } : {}), ...(o || {}), title: t });
}, [titre, it, o]);
exports.essai = async ({ joueur, vrai, infos, photo, attends }) => {
  const pre = 'cartes/' + (process.env.CARTES || 'apres') + '-', avant = process.env.CARTES === 'avant', seul = process.env.SEUL?.split(',');
  const L = LISTE.filter(x => !seul || seul.some(s => x[0].startsWith(s))), q = [...L], pb = [], vues = {};
  await Promise.all([0, 1, 2].map(async () => { const p = await joueur({ niveau: 30, best: 49 }); await p.evaluate(async () => { const e = document.createElement('script'); e.src = 'audit.js'; document.head.append(e); await new Promise(r => e.onload = r); });
    while (q.length) { const x = q.shift(); try { await va(p, x[1]); await attends(250); await p.evaluate(async () => { for (let i = 0; i < 40 && msg; i++) { advance(); await new Promise(r => setTimeout(r, 30)); } }); await ouvre(p, x); await attends(700); await photo(p, pre + x[0]);
      const r = await p.evaluate(w => { const out = new Set(), W = $('#win'); auVue(w, out, W); const P = W.querySelector('.panel').getBoundingClientRect(); if (P.top < 0 || P.bottom > innerHeight) out.add(w + ' : sort de l\'écran'); const b = W.querySelector('.wbody'); if (b.scrollHeight > b.clientHeight + 2) out.add(w + ' : défile de ' + (b.scrollHeight - b.clientHeight)); const c = W.querySelector('.carte canvas'); if (window.CARTE && !c) out.add(w + ' : sans image'); return { out: [...out], k: window.CARTE?.kind, u: c ? c.toDataURL().length + '' : 0 }; }, x[0]); pb.push(...r.out); if (r.k) (vues[r.k] ||= []).push(x[0]); } catch (e) { pb.push(x[0] + ' ' + e.message.slice(0, 300)); } }
    if (!seul) while (FEN.length) { const f = FEN.shift(); await va(p, 0); await p.evaluate(w => openInfo(w), f[1]); await attends(600); await photo(p, pre + f[0]); } }));
  infos.push(L.length + ' cartes', ...pb); infos.push(Object.entries(vues).map(([k, l]) => k + ':' + l.length).join(' ')); if (avant || seul) return;
  vrai(!pb.length, pb.length + ' défauts');
};
