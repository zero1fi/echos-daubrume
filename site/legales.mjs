// Pages légales. Ce qui est dit ici a été vérifié dans server.js, sauvegardes-serveur.js, coop-serveur.js et le code du site.
import { tete, pied, typo as T } from './page.mjs';
const L = (h, x) => `<a href="${h}">${T(x)}</a>`;
const CC4 = 'https://creativecommons.org/licenses/by-sa/4.0/', CC3 = 'https://creativecommons.org/licenses/by/3.0/';
export function legales({ t, lang, cfg }) {
  const en = lang === 'en', r = en ? '../' : '', f = (a, b) => en ? b : a, accueil = './', m = cfg.mesure;
  const P = {
    'mentions.html': [t.pied.mentions, `
<h2>${f('Éditeur', 'Publisher')}</h2><p>${T(f('Zero, particulier. Le site et le jeu sont non commerciaux.', 'Zero, a private individual. The site and the game are non-commercial.'))}</p>
<h2>Contact</h2><p>${T(f('Par les tickets GitHub du projet :', 'Through the project’s GitHub issues:'))} ${L(cfg.contact, f('écrire un message', 'write a message'))}.</p>
<h2>${f('Hébergement', 'Hosting')}</h2><p>${T(f('Ce site : ', 'This site: ') + cfg.hebergeur.nom + ', ' + cfg.hebergeur.adresse)}.</p><p>${T(f('Le jeu en ligne : Render Services, Inc., 525 Brannan Street, San Francisco, CA 94107, USA.', 'The online game: Render Services, Inc., 525 Brannan Street, San Francisco, CA 94107, USA.'))}</p>
<h2>${f('Marques', 'Trademarks')}</h2><p>${T(f("Échos d'Aubrume est un jeu indépendant. Il n'est lié à aucun éditeur et ne reprend aucune image, aucun son ni aucun personnage d'une autre licence.", "Échos d'Aubrume is an independent game. It is not affiliated with any publisher and uses no images, sounds or characters from another franchise."))}</p>`],
    'confidentialite.html': [t.pied.conf, `
<h2>${f('Ce site', 'This site')}</h2><p>${T(f("Le site ne pose aucun cookie et n'enregistre rien dans ton navigateur. Les polices, images et vidéos viennent du site lui-même.", 'The site sets no cookies and stores nothing in your browser. Fonts, images and videos come from the site itself.'))} ${T(m ? f(`Les visites sont comptées avec ${m.nom}, sauf si ton navigateur demande à ne pas être suivi.`, `Visits are counted with ${m.nom}, unless your browser asks not to be tracked.`) : f('Les visites ne sont pas mesurées.', 'Visits are not measured.'))} ${T(f("L'hébergeur peut garder l'adresse IP des visiteurs dans ses journaux techniques.", 'The host may keep visitors’ IP addresses in its technical logs.'))}</p>
<h2>${f('Le jeu', 'The game')}</h2><p>${T(f('Aucun compte, aucune adresse mail. Le jeu envoie à son serveur :', 'No account, no email address. The game sends its server:'))}</p>
<ul>${(en ? ['the name you choose, your outfit and your position, so other players can see you', 'your chat messages and trades, passed on to the other players', 'your best floor, your captures and your guild, for the leaderboard', 'a copy of your save, filed under the fingerprint of a secret key that only you have'] : ['le nom que tu choisis, ta tenue et ta position, pour que les autres te voient', 'tes messages du chat et tes échanges, transmis aux autres joueurs', 'ton meilleur étage, tes captures et ta guilde, pour le classement', "une copie de ta partie, rangée sous l'empreinte d'une clé secrète que toi seul possèdes"]).map(x => `<li>${T(x)}</li>`).join('')}</ul>
<p>${T(f("Ton adresse IP sert pendant une minute, en mémoire, à limiter les envois trop nombreux de copies. Le jeu ne l'écrit pas sur le disque. N'utilise pas ton vrai nom.", "Your IP address is used in memory for one minute to limit repeated save uploads. The game doesn't write it to disk. Don't use your real name."))}</p>
<h2>${f('Effacer tes données', 'Deleting your data')}</h2><p>${T(f("Ta partie est dans ton navigateur ou sur ton PC, tu peux l'effacer quand tu veux. Pour faire retirer un nom du classement ou une copie en ligne :", 'Your save is in your browser or on your PC, and you can delete it whenever you want. To have a name removed from the leaderboard, or an online copy deleted:'))} ${L(cfg.contact, f('écris-moi', 'write to me'))}. ${T(f("N'écris jamais ta clé dans un message public.", 'Never post your key in a public message.'))}</p>`],
    'conditions.html': [t.pied.cond, `
<h2>${f('Jouer', 'Playing')}</h2><p>${T(f('Le jeu est gratuit et encore en test. Tu peux y jouer, le montrer en vidéo et en faire des captures.', 'The game is free and still being tested. You can play it, show it in videos and take screenshots.'))}</p>
<h2>${f('Avec les autres', 'With others')}</h2><p>${T(f("Pas d'insultes, pas de harcèlement, pas de triche dans le classement ni d'attaque contre le serveur. Un nom ou une guilde qui pose problème peut être retiré.", 'No insults, no harassment, no cheating on the leaderboard and no attacks on the server. A name or guild that causes trouble can be removed.'))}</p>
<h2>${f('Sans garantie', 'No warranty')}</h2><p>${T(f("Le serveur peut s'arrêter ou redémarrer, et le classement peut être remis à zéro. Garde ta clé de sauvegarde. Le jeu est fourni tel quel.", 'The server may stop or restart, and the leaderboard may be reset. Keep your save key. The game is provided as is.'))}</p>`],
    'credits.html': [t.pied.credits, `
<p>${T(f("Jeu, histoire, noms, interface, cartes et effets : zero. Le code et l'histoire du jeu restent à leur auteur. Les éléments ci-dessous gardent la licence de leurs auteurs.", "Game, story, names, interface, maps and effects: zero. The game's code and story belong to their author. The items below keep their authors' licences."))}</p>
<h2>${f('Images', 'Graphics')}</h2><ul>
<li>${T(f('Échos, personnages, décors et fonds de combat :', 'Echoes, characters, scenery and battle backgrounds:'))} ${L('https://github.com/Tuxemon/Tuxemon', 'Tuxemon')}, Mike Bramson, Sanglorian, Leo ${T(f('et la communauté', 'and the community'))}, ${L(CC4, 'CC BY-SA 4.0')} ${f('et', 'and')} CC BY. ${T(f('Certains ont été recolorés ou complétés pour le jeu. Les captures de ce site qui les montrent suivent la même licence.', 'Some were recoloured or completed for the game. Screenshots on this site that show them follow the same licence.'))} ${L(r + 'credits-tuxemon.txt', f('Liste complète des auteurs', 'Full list of authors'))}.</li>
<li>${T(f('Meubles et objets de bâtiments :', 'Furniture and building objects:'))} ${L('https://arslaneren-dev.itch.io/free-rpg-town-world-tileset-16x16', 'Free RPG Town, Interior & World Map')}, Arslan Eren (Pixemith), CC0. ${T(f('ArMM1998 et la communauté Tuxemon.', 'ArMM1998 and the Tuxemon community.'))}</li></ul>
<h2>${f('Musiques et sons du jeu', 'Music and sounds in the game')}</h2><ul>
<li>${L('https://opengameart.org/content/jrpg-collection', 'JRPG Collection')} ${f('et', 'and')} ${L('https://opengameart.org/content/jrpg-collection-2', 'JRPG Collection 2')}, Yubatake, ${L(CC3, 'CC BY 3.0')}.</li>
<li>${T(f('Bruitages :', 'Sound effects:'))} Kelvin Shadewing (CC BY 3.0), wubitog (CC0), broumbroum (CC BY 3.0), Mike Koenig (CC BY 3.0).</li></ul>
<h2>${f('Polices', 'Fonts')}</h2><ul>
<li>${T(f('Ce site :', 'This site:'))} Jersey 15, The Soft Type Project Authors, ${L(r + 'polices/jersey-15-OFL.txt', 'SIL OFL 1.1')}. Aleo, The Aleo Project Authors, ${L(r + 'polices/aleo-OFL.txt', 'SIL OFL 1.1')}.</li>
<li>${T(f('Dans le jeu, donc dans les captures : PKMN RBYGSC, David Fens, licence FontStruct non commerciale.', 'In the game, and so in the screenshots: PKMN RBYGSC, David Fens, FontStruct non-commercial licence.'))}</li></ul>`],
  };
  return Object.fromEntries(Object.entries(P).map(([nom, [titre, corps]]) => [nom, tete({ t, lang, cfg, r, page: nom, titre: `${t.titre}, ${titre[0].toLowerCase() + titre.slice(1)}` }) + `</head>
<body class="legal"><a class="evite" href="#contenu">${T(t.aller)}</a>
<header class="poutre"><div class="large"><a class="marque" href="${accueil}"><img src="${r}icone-192.png" width="36" height="36" alt=""><span>${T(t.titre)}</span></a><a class="lien" href="${accueil}">${T(t.retour)}</a></div></header>
<main id="contenu"><article class="papier"><h1>${T(titre)}</h1>${corps}</article></main>
${pied({ t, cfg, accueil, r })}</body></html>
`]));
}
