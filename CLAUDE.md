# Échos d'Aubrume — contexte projet

Jeu web PC pixel art, Pokémon-like + donjon type SAO, histoire du père Aldric, brume et lucioles. Créé par zero pour jouer avec ses amis. Version actuelle en ligne sur Render, multijoueur. Objectif possible plus tard : version solo offline Steam à 5 €, donc garder le code et les licences aussi propres que possible.

Claude a très bien bossé sur ce projet : structure 100 étages, fake ending, intro père, ambiance, biomes et HUD ont fait un vrai saut de qualité. Continuer dans cette direction. Corriger les bugs signalés sans tout refaire, sans casser les systèmes qui marchent.

## Lancer / tester

- Node >= 18, aucune dépendance à installer.
- Lancer : `node server.js` ou `npm start`
- Ouvrir : http://localhost:3210
- Déploiement : Render, `render.yaml`
- Avant commit : tester en PC paysage, console sans erreur, sauvegarde existante intacte, aucun softlock.

## Chaque push est une nouvelle version

Demande de zero (2026-12-22) : le jeu vit sur le navigateur et dans l'application. Un push met à jour Render et le site, mais l'application ne propose la mise à jour que si une version est publiée. Donc « commit et push » veut toujours dire, dans l'ordre :

1. Monter le numéro (0.9.5 puis 0.9.6…), le même dans `appli/tauri.conf.json`, `appli/Cargo.toml`, `appli/package.json`, `appli/package-lock.json`, `VERSION` de `public/entree.js` et `site/config.mjs`.
2. Écrire les nouveautés pour les joueurs dans `appli/nouveautes.txt` et `appli/nouveautes.en.txt` : une par ligne, sept lignes au plus.
3. `node site/construire.mjs`, puis regarder l'accueil du site : il reprend le décor de `entree-scene.js`. Si l'interface a changé, refaire ses images : `site/outils/captures.js`, `videos.js` et `deux.js`.
4. Commit « Version 0.9.x : ce qui change », push.
5. Dans `appli/` : `npm run publier` (construit, signe, crée la version sur GitHub). Vérifier que `latest.json` en ligne donne le nouveau numéro.

Essayer le programme sans toucher à la vraie partie : le construire avec un autre identifiant, voir `APPLICATION.md`, partie Tester.

## Structure des fichiers

- `public/index.html` : entrée du jeu
- `public/game.js` : boucle principale, monde, déplacements
- `public/combat.js` : combats, boss, captures, lanternes
- `public/tower.js` : étages, génération, portails, bloqueurs, coffres
- `public/mondes.js` : biomes, niveaux, difficulté, configuration des mondes
- `public/decor.js` + `public/atmo.js` : décors, lumière, pluie, brume, reflets, particules, arrière-plans. Effets dessinés par le moteur, sans image ajoutée.
- `public/ambiance.js` : sons et musiques d'ambiance
- `public/hud.js` : HUD, fenêtres, menus
- `public/carnet.js` + `public/carnet.css` : carnet du père, quêtes et icônes 16x16 dessinées en code
- `public/intro.js` : intro tutoriel avec le père, motif d'Aldric généré Web Audio
- `public/story.js` : histoire, dialogues, happenings
- `public/fin.js` : fake ending et fin
- `public/fete.js` : fête et séquences spéciales
- `public/vie.js` : vie des PNJ et du monde
- `public/arcs.js` + `public/quetes.js` : quêtes et personnes
- `public/villes.js` : moteur des 5 villes (bâtiments, sols, fontaine, cartes) ; `villes-plans.js` : plans ; `villes-int.js` : intérieurs ; `villes-vie.js` : découverte, secrets, services, étals
- `public/citoyens.js` : habitants et horaires, calculés par chaque client avec l'heure du serveur (rien sur le réseau)
- `public/cosmetiques.js` : tenues, galerie, vélo, maison du joueur
- `public/guilde.js` + `public/villes.css` : guilde, missions, épreuves de palier ; côté serveur route `/guild` et `guilds.json`
- `coop-serveur.js` (racine) : donjon à deux en guilde, sessions, invitations, votes, monde partagé, combat de gardien ; route `/coop`
- `public/coop.js` + `public/coop.css` : côté joueur du donjon à deux (entrée, invitations, groupe, combat). Chargé en dernier
- `public/duo.js` : règles du gardien à deux, partagées par le serveur et le navigateur ; difficulté par étage dans `R.force`
- `public/cartes.js` : moteur des cartes illustrées (toile 296×104 peinte en code : ciel, sol du biome, arche, lanternes, brume) ; `cartes-scenes.js` : une peinture par lieu (`PEINT`) et la liste de toutes les cartes par titre (`CARTES`), à compléter pour tout nouveau menu ; `cartes-jeu.js` : branchement sur les fenêtres, boutons, chiffres du clavier, textes et coffre ; `cartes.css` : mise en page. Chargés en dernier
- `public/entree.js` : cartes avant le menu (casque, thèmes durs, lumières, auteur, crédits, vues une fois, `echos_accueil_vu2`), logo, menu du titre, musique du titre, numéro `VERSION` ; `entree-scene.js` : lettres du logo et décor (Tour, lac, village) peints en code ; `entree.css`. Chargés en dernier
- `public/systeme.css` : pièces communes à reprendre pour tout nouvel écran (`.btn.pierre`, `.btn.papier`, `.boite`, `.btn.inter` oui ou non, onglets `.stabs` et `.qtabs` en signets, titre et croix des fenêtres, `#bulle`), chargé après les autres CSS, chargement (`#echarge`), demande avant de passer l'intro (`#ipasse`, `echos_intro_vue`). À l'entrée, `entDoux()` suit le mouvement réduit du système tant que le joueur n'a rien choisi ; en jeu, seul `SET.calme` compte. Test : `node lancer.js entree-zoom`
- `public/notifs.js` : toutes les notifications (`notif('erreur', "Texte")`, types dans `NTYPE` ; `gain()`, `gainPere()`, `sysChat()` avec le chat replié et `coDit()` y passent), une seule pile, `nPlace()` choisit sa place. En combat et en pause, seuls `erreur` et `alerte` passent. Derniers messages dans Quêtes, infobulles à la place du `title` du navigateur, alerte si la sauvegarde échoue (`NSAUVE`). Chargé en dernier. Test : `node lancer.js notifs`
- Taille de l'interface (Réglages, Affichage, `SET.txt` petit, moyen, gros) : `hudTaille()` dans `hud.js` part de la taille de l'écran (mise en page de 1280 × 720 agrandie par quarts, 1,5 en 1080p), y ajoute le réglage, pose `--zt` et le `zoom` CSS sur le HUD, les fenêtres et le combat, sans dépasser l'écran. Dans ces blocs, écrire `calc(94 * var(--vh))` et `var(--vw)`, jamais `vh` ou `vw`. Les classes `lserre` et `rserre` du `body` resserrent une colonne du HUD qui toucherait le chat ou le bas. Test de toutes les fenêtres : `node lancer.js hud` (`GROUPE=a`, `b`, `c` ou `d`, `TXT=petit,gros`). Une toile dessinée dans une fenêtre se mesure avec `HT.z`
- Jetons de l'interface : `:root` de `public/carnet.css` (couleurs, espacements `--e1` à `--e5`, durées `--vite`, `--pose`, `--lent`, plaque de brume `--voile` + `--biseau` + `--reflet`, choix `--cerne`). Sur le jeu, tout ce qui flotte est une plaque de brume ; seul l'objectif est en papier
- Polices maison, dessinées par `tools/polices.py` : `Aubrume Texte` (`--f`, 16 ou 32 px) et `Aubrume Titre` (`--ft`, 24, 48 ou 72 px). Aucun autre corps, rien sous 16 px
- `public/menus.css` : Équipe, Réserve, Quêtes, Bénédictions, pause, dialogues, Crédits. Jauges `jauge()` et `jaugePV()`, attaques `atq()` dans `extra.js`, étiquette de type `ecPuce()` partout. Test : `node lancer.js menus`
- Contraste de tous les textes, mesuré sur l'image (4,5 au moins) : `node lancer.js contraste`
- `public/carte-peinte.js` : plan peint d'un lieu (papier, aquarelle, encre, arbres et maisons réduits), gardé en mémoire dans `m.cmP` ; `carte-monde.js` : grande carte et minicarte (`drawMini`, `openBigMap`), repères, noms sans chevauchement, zoom, légende et filtres (`SET.carteOff`) ; `carte-monde.css`. Bois et chemins autour du lieu : `cmAutour()`. Les flèches des sorties suivent le bord (`cmCote`, icônes `sortie_up`…). Un nouveau lieu avec `label` ou `act` apparaît tout seul, son icône vient de `CMGENRE`. Test : `node lancer.js carte`
- `appli/` : application Windows (Tauri v2). `src/main.rs` sert le jeu depuis le programme sur `http://aubrume.localhost`, `src/copies.rs` écrit la partie dans un fichier, `src/maj.rs` met à jour, `page/appli.js` passe avant le jeu et envoie le réseau vers Render, `page.mjs` prépare `dist/` (anglais compris), `sortie.mjs` construit et publie. Mode d'emploi dans `APPLICATION.md`. Test : `node appli.js` dans `tests/`
- `site/` : site officiel, statique, à part du jeu. `config.mjs` (liens), `textes.mjs` (FR et EN), `page.mjs`, `src/` ; `node site/construire.mjs` fabrique `site/dist`. Reprend le décor de `entree-scene.js` et des lignes de `cartes.js`, `decor.js`, `game.js`, `extra.js` : si l'une change de nom, la construction le dit. Voir `site/LISEZMOI.md`
- `public/camera.js` : la caméra. Un état à la fois, le premier vrai de `CAMETATS` (scène, porte, dialogue, tour, vélo, course, pièce, exploration) ; en ajouter un = une ligne. Position en pixels du monde dans `CAM`, zoom au repos toujours entier (`Z` change, la taille d'origine est `cam.z0`), transition par `transform` sur `#cv` seulement : tout calcul de clic passe par `screenToTile`. Texte du monde : `cam.z0`, pas `Z`. Réglages `SET.camera` (fixe, douce, normale, vive), `SET.zoom`, `SET.plans`. La Tour garde l'ancien cadrage (`camLibre`). Test : `node lancer.js camera camera-tour`
- `public/sols.js` : matière des sols (`SOLMAT` : allure, élan, grains, traces, pneus, enfoncement), réserves fixes de grains et de traces, eau peinte (`solPrepare(m)` puis `m.gue` = cases d'eau où l'on marche, sans changer les lignes de la carte). `solDe(x, y)` dit la matière d'une case (villes par `m.mt`, Tour par `ATMO.B.mat`), `solMouille` les flaques au pixel. Une matière ajoutée à `SOLMAT` a aussi son bruit dans `PASSOL` (`sons.js`). L'allure ne change jamais dans la Tour (les Échos poursuivent)
- `public/matieres.js` : feuilles et cailloux qu'on pousse (`m.lit`), herbes couchées, pas de la foule, givre, bassins gelés (`m.gel`), refaits à chaque arrivée par `solArrive`. Test : `node lancer.js matieres`
- `public/portes.js` : battant animé, seuil, sortie. `porteGeo` : une vieille maison a sa porte dans `PORTEG`, un bâtiment de ville dans `pte` (case, largeur). `toitPeint` : la vraie pièce en coupe à la place du toit. Test : `node lancer.js portes interieurs`
- `public/camera-scenes.js` : caméra de combat (`bcPlan`, un plan par ligne, l'image est recadrée dans la toile, le HUD ne bouge pas), points de vue des villes (`VUES`, par `label`), parapluies, courant de l'eau (`COURANT`). Secousses : multiplier par `SECOU.f` (`SET.secousse` : `false`, `'douce'`, absent). Chargé en dernier. Test : `node lancer.js camera-scenes`
- `public/murs.js` : murs de la Tour dessinés en code (14 sortes, planche `tiles/murs`, `MURL` dit lesquels par étage, un étage absent garde ses arbres), sols et ambiances propres à un étage (`LIEUB`), coins de salles bouchés sans jamais couper un passage (`mursCoins`, dernier `genFloor`). Test : `node lancer.js murs`
- `public/gestes.js` : cheveux longs et écharpe en retard, monter et descendre du vélo
- `public/interieurs.js` : vie dans les pièces (fenêtres, vapeur, braises, service `INTSERV`, clientèle `INTBOUT`), tout local ; la clientèle (`n.vis`) n'est jamais sauvegardée et ne bloque personne
- `public/maj.js` + `maj.css` : grand écran de mise à jour de l'application sur le titre (`majOuvre`, peinture `PEINT.maj`), cherche dès l'ouverture, toutes les 10 minutes et au retour sur la fenêtre ; en jeu, une notification seulement. Test : `node lancer.js maj` (faux programme)
- `public/liaison.js` : état du serveur, copies de la partie (clé de 20 signes, `echos_cle`), fenêtre « Deux parties ». Chargé en dernier ; `sauvegardes-serveur.js` (racine) : route `/sauve`, dossier `saves/`. Toute nouvelle route du serveur s'ajoute aussi à `RESEAU` dans `appli/page/appli.js`
- `public/reglages.js` + `reglages.css` : fenêtre des Réglages par onglets (`REGPAGE`, une ligne par réglage avec `regGl`, `regBt`, `regCh`, `regLi`, valeurs d'origine dans `REGDEF`, `regOnglet('audio')` pour en ouvrir un). Un réglage affiché doit agir : l'ajouter à `SET`, à `applySettings()` (`hud.js`) et à `REGDEF`. Volumes : `AUD.vm` musique, `vs` effets, `vi` menus, `va` ambiance, déjà multipliés par le général ; un son fabriqué change de volume avec `canal('va', () => …)`. Flashs et secousses : tester `FLASHS.matches` et `SECOU.matches`, le reste `CALM.matches`. Test : `node lancer.js parametres`
- `public/sons.js` : sons fabriqués (`SONS`, joués par `son('quete')`), pas selon le sol (`PASSOL`), nappes continues de pluie, vent, eau (`NAP`), baisse de la musique en dialogue et en pause (`AUD.duck`), onglet caché. Chargé en dernier. Dans `extra.js` : `music()` et ses fondus, `sfx()` et le niveau de chaque fichier (`NIV`), `sortie(ac)` : tout son Web Audio s'y branche, jamais sur `ac.destination` (muet immédiat et limiteur). Test : `node lancer.js son`
- `public/pause.js` + `pause.css` : menu de pause (Échap), chargé en dernier. Curseurs : `tools/curseurs.py` dessine `img/ui/c-*.png`, variables `--c-main`, `--c-fleche`, `--c-voir`… dans `carnet.css` ; ne jamais écrire `cursor: pointer` ou `wait`. Test : `node lancer.js pause`
- `tools/icone.py` : logo de l'application à toutes les tailles (`public/icones`, `favicon.ico`, `appli/icons`) ; `public/icones/partage.png` : image de partage
- `tests/mesure.js` : images par seconde, mémoire et lancement, `PC=faible|moyen|gros`
- `public/ecrans.js` + `ecrans.css` : Sac (cuir et toile, onglets, tri, recherche, rareté d'affichage dans `ECRAR`), Classement (Tour miniature, podium, dalles ; le serveur garde 100 records avec tenue, guilde et captures) et Guide des Échos (icônes de type `t_feu`…, couleurs `ECTON`). Tout nouvel objet a sa poche dans `POCKETS` et sa rareté dans `ECRAR`. Test : `node lancer.js ecrans`
- `public/casino.js` : casino « La Luciole d'Or », 12 jeux. Toutes les chances sont dans `CAR` (règles pures, retour visé 98 %, rouleaux 96 %, roulette 97,3 %), comptes dans `save.cas`, seulement avec les pièces du jeu. Aucun jeu ne doit dépasser 100 % de retour. Test : `node lancer.js casino`
- `public/pc.js` + `pc.css` : PC de la maison en plein écran (`#pcos`), écran bombé par `feDisplacementMap` (`pcBombe`), bureau, bestiaire, statistiques, casino ; puis la bibliothèque de la maison (`projects`, un livre par projet et par amélioration)
- `public/simduo.js` : simulation du gardien à deux, non chargée par le jeu
- `public/village.js` : Cendrebourg agrandi (place, fontaine, jardin, épicerie, La Veillée). Les lignes 0 à 15 de la carte gardent leurs coordonnées
- `public/guide.js` : guide du premier jour, points dorés au sol, `save.guide`, seulement pour une nouvelle partie ou depuis les Réglages
- `public/suite.js` : arrêt de l'histoire à l'étage 89 (`CFG.histoire`, et `C.etageMax` dans `coop-serveur.js`). Étages 90 à 100 : direction artistique réservée à zero
- `public/poses.js` : poses assises et vélo, fabriqués en code à partir des planches de marche ; places assises (`poSieges`)
- `public/skins.js` : une tenue par nom (`skNom`), silhouettes `aieule` et `sage` recolorées en code ; tout nouveau PNJ nommé passe par là
- `public/objets.js` : objets redessinés au pixel (voilier, barque, bolet, bocal, tasse, assiette), comptoirs, points d'exclamation de quête, étiquette « Parler »
- `public/debug.js` : outils `window.__aubrumeDebug`, en local seulement avec `?debug`, sauvegarde séparée
- `tests/` : tests de régression. `cd tests && npm install`, puis `node lancer.js` ou `node lancer.js fuite village` (un à la fois, en priorité basse ; jamais plus de deux avec `PARA=2`, quatre ont figé Windows le 2026-12-26)
- `tests/cas/ascension.js` : un robot joue vraiment les étages (marche, combats, dresseurs, dialogues, portail). `node lancer.js ascension` en fait neuf ; `DE=31 A=45` ou `ETAGES=4,12` pour choisir. Compter 30 à 90 s par étage, trois à la fois
- `public/audit.js` : contrôles automatiques des données, villes, fenêtres et dialogues, non chargé par le jeu
- `public/dex.js` : échos, types, attaques
- `public/sim.js` : simulations d'équilibrage
- `public/extra.js` : divers
- `public/style.css` : styles globaux
- `public/fonts`, `public/img`, `public/snd` : assets
- `public/img/ui` : cadres, boutons, textures papier/parchemin/bois/pierre/brume générés par `tools/ui.py`
- `tools/ui.py` : génération de l'UI
- `tools/dos.py` : dos des 19 Échos que Tuxemon n'a jamais dessinés (c'était un « ? »), fabriqués à partir de la face
- `tools/objets.py` : icônes d'objets dessinées en code (page, bottes, cloche)
- `server.js` : serveur multijoueur
- `langue.js` (racine) + `lang/en.json` + `public/trad.js` : version anglaise. Les mêmes fichiers français sont servis sous `/en/`, traduits à la volée. Choix dans les Réglages et sur l'écran titre, langue du navigateur au premier lancement. La sauvegarde reste en français sur le disque
- `records.json` : classement
- `CREDITS.md` + `public/CREDITS-Tuxemon.md` : licences, toujours à jour

Note : `README.md` est dépassé, il parle encore d'une tour de 20 étages. Le jeu vise 100 étages d'histoire.

## Vault Obsidian (retours de jeu, décisions, bugs)

Vault de zero et Muse : `E:\Téléchargements\vault`, hors du dépôt (le dépôt est public, ne jamais la copier dedans). À chaque demande de zero, lire d'abord la note qui correspond, une seule ou deux, jamais toute la vault :

- Bug, débogage, combat : `BUGS-A-RETESTER.md` puis `TECHNIQUE-A-COMPLETER-PAR-CLAUDE.md`
- Histoire, quêtes, dialogues : `VISION-HISTOIRE.md` ; dialogues : `DIALOGUES.md` du dépôt (référence), la note de la vault donne l'esprit
- Villes, maison, PC, casino, guilde, coop : `VILLES-GUILDE.md` ; contrôles et règles de jeu : `GAMEPLAY.md`
- DA, HUD : `DA-HUD.md` ; site, application, versions : `SITE-APPLI.md` ; licences, Steam : `LICENCES-STEAM.md`
- État et priorités : `ETAT.md`

Ce fichier-ci reste la référence technique ; la vault dit ce que zero a vu en jeu et décidé. Ce qui y est « non confirmé » ou « proposition Muse » n'est pas une décision. Après un chantier poussé : mettre à jour `ETAT.md`, la note du domaine et `BUGS-A-RETESTER.md` (marquer « corrigé dans le code », ne retirer une ligne que si zero l'a retestée en jeu).

## Règles à ne jamais casser

- Sauvegarde joueur et migration des anciennes sauvegardes.
- Déplacement principal : cliquer la case de destination, le personnage y va automatiquement. ZQSD pour ajustements fins.
- Cliquer directement la porte d'un bâtiment pour entrer. Les panneaux servent seulement à identifier le bâtiment.
- Minimap : jaune coffre, rouge écho, violet portail, « ! » quête. Grande carte touche C ou clic minimap.
- Écho KO : soin chez Ysolde au village, soins/Halte, ou Plume d'aube.
- Structure : 100 étages d'histoire en 10 mondes, fake ending étage 50, vrai final étage 100. Pas 500 étages d'histoire. Mode infini seulement après le 100 si demandé.
- Hors donjon à deux de guilde, chacun a son propre gardien : rien de partagé (PV, dégâts, statuts, K.O.). Une fuite ratée grise Fuite jusqu'à la fin du combat (`B.fuiteKo`).
- Gardien à deux : même difficulté que seul. Dans `R.force` (`duo.js`), les coups restent à 1 et seuls les PV sont réglés pour retrouver le même taux de victoire.
- Combat dur, long, mais possible. Boss adaptatif au dresseur attaqué, environ 50/50 préparé, jamais one-shot sans annonce.
- Aucun asset Pokémon officiel. Inspirations seulement.
- Packs en ajout seulement, harmonisés au style existant, licences vérifiées et notées dans `CREDITS.md`.
- Polices du jeu : dessinées pour lui (`public/fonts/LICENCE.txt`). Le site utilise les mêmes. L'ancienne PKMN RBYGSC n'est plus nulle part.
- Tout nouveau texte français a sa ligne anglaise dans `lang/en.json`, partie `t` (texte français exact, trous notés `${0}`, `${1}`). Un mot sans accent ni espace va dans `mots`, un message de serveur dans `srv`, un remplacement de code dans `corr`, une expression régulière qui lit un texte affiché dans `rx`. `node lancer.js langue` dit ce qui manque ; `LANGUE=en-US` lance les autres tests en anglais.
- Tout dialogue ou texte narratif suit `DIALOGUES.md` : voix de chaque personnage, phrases interdites, faits à ne pas contredire. À lire avant d'écrire une réplique.
- Glossaire anglais : Écho = Echo, Tour de Brume = Mist Tower, Halte = the Rest, Veilleur = Warden, PV/PM = HP/MP, étage = floor. Les noms inventés et le titre du jeu ne changent pas.

## Licences et assets, état connu

- Jeu actuellement non commercial.
- Sprites, sons et musiques : projets libres Tuxemon et OpenGameArt, crédits dans le jeu et `public/CREDITS-Tuxemon.md`.
- Pack utilisé : Free RPG Town / Interior / World Map 16x16, Arslan Eren, CC0, meubles/sols/murs/objets de bâtiments dans `public/img/deco.png`.
- Maisons des mondes `public/img/tiles/houses2.png` : découpées et recolorées depuis planches Tuxemon/Superpowers, licences d'origine à vérifier avant commercial.
- Café, intro, ambiance des mondes, UI : générés par le moteur, Web Audio ou `tools/ui.py`, sans fichier de pack ajouté.
- Packs regardés mais non repris : Pixel Burst Weather, Atmospheric Pixel Effects, Cooked FX, Mystic Woods, Pixel Weather Ambience, Pixel Weather Environment FX, Ninja Adventure, Kenney UI, Hearthmark, Gilded Night. Ne pas les ajouter sans vérifier licence et redistribution, dépôt public.
- Inspirations sans ressource reprise : Until Then pour lumière/pluie/reflets, Pokémon HeartGold, Donjon Mystère, Sea of Stars, Chained Echoes pour mise en page UI, palettes mist Lospec.

## Ressources déjà utilisées

- Tuxemon / OpenGameArt : sprites, sons, musiques, crédits dans le jeu et `public/CREDITS-Tuxemon.md`.
- Free RPG Town, Interior & World Map 16x16, Arslan Eren, CC0 : https://arslaneren-dev.itch.io/free-rpg-town-world-tileset-16x16 — meubles, sols, murs, objets bâtiments, `public/img/deco.png`.
- Maisons Tuxemon/Superpowers recolorées : `public/img/tiles/houses2.png`, licences d'origine à vérifier avant commercial.
- Moteur maison : `public/decor.js`, `public/atmo.js`, `public/ambiance.js`, `public/intro.js`, `tools/ui.py`, `public/carnet.js` pour pluie, brume, lumière, reflets, sons Web Audio, UI papier/pierre, icônes et titre.

## Ressources à utiliser si besoin, vérifier licence avant ajout

- Kenney UI Pack RPG Expansion, CC0 : https://kenney.nl/assets/ui-pack-rpg-expansion — panneaux, boutons, barres fantasy.
- Kenney Pixel UI / UI Pack Pixel Adventure, CC0 : https://kenney.nl/assets/ui-pack-pixel-adventure — base pixel boutons/panneaux.
- Kenney Minimap Pack, CC0 : https://kenney.nl/assets/minimap-pack — marqueurs carte.
- Free Pixel UI Pack, CC0 : https://arslaneren-dev.itch.io/free-pixel-ui-pack — gros pack UI pixel.
- Ninja Adventure, CC0 : https://pixel-boy.itch.io/ninja-adventure-asset-pack — éléments génériques seulement, pas thème ninja.
- Hearthmark RPG UI : https://colefoster.itch.io/hearthmark-rpg-ui — bois/parchemin, icônes, kit minimap, licence à vérifier.
- Gilded Night UI : https://lebez.itch.io/gilded-night-ui — bleu nuit/doré/cyan, petites touches seulement, licence à vérifier.
- Pixel Burst Weather : https://dotplays.itch.io/pixel-burst-weather — pluie, neige, brume, feuilles, lucioles. Attention redistribution dépôt public.
- Atmospheric Pixel Effects : https://nogitsunegurl.itch.io/cozy-pixel-vfx-pack-50-animated-effects — pluie, feuilles, ripples, vapeur, lucioles. Attention redistribution.
- Pixel Weather Environment FX : https://michelclauwaertgmailcom.itch.io/pixel-weather-environment-fx-pixel-fx-series-pack-7-free — pluie 3 couches, éclaboussures, flaques, foudre, neige, brume. Licence à vérifier.
- Cooked FX Environment & Emotes : https://the-cooked-works.itch.io/cooked-fx-environment-emotes — météo, feuilles, lucioles, flaques. Attention redistribution.
- Mystic Woods : https://game-endeavor.itch.io/mystic-woods — forêt, non commercial seulement selon état connu, ne pas utiliser pour Steam sans licence adaptée.
- Lospec palettes mist : https://lospec.com/palette-list/tag/mist — recolorer ajouts palette brume.

Règle : télécharger seulement utile, harmoniser/recolorer, atlas propre, `image-rendering: pixelated`, noter nom + lien + licence + usage dans `CREDITS.md`. Si un pack ne colle pas visuellement, ne pas l'utiliser.

## Inspirations visuelles, aucune ressource copiée

- Until Then : lumière cinématique, pluie, reflets, ombres, couleurs émotionnelles. https://www.nintendo.com/au/games/nintendo-switch/until-then/
- Pokémon HeartGold/SoulSilver : menu, sac, équipe lisibles. https://images.nintendolife.com/screenshots/143804/300x.jpg et sac https://www.4gamer.net/games/091/G009105/SS/011.jpg
- Pokémon Donjon Mystère Explorers of Sky : donjon, équipe, sac, HUD compact. https://cdn.gamegrin.com/assets/game/pokemon-mystery-dungeon-explorers-of-sky/screenshots/pokemon-mystery-dungeon-explorers-of-sky-screenshots-6.jpg
- Sea of Stars : panneaux RPG, portraits, stats alignées, boutique. https://sabotagestudio.com/presskits/sea_of_stars_(Current)/images/24.png
- Chained Echoes : combat, portraits, PV/PM, menu commandes. https://nintendoeverything.com/wp-content/uploads/Chained-Echoes-release-date.jpg

## Direction artistique

### Biomes
Style Until Then adapté top-down : pixel art moitié réaliste, lumière cinématique, belle pluie en couches avec éclaboussures, flaques et reflets, brume, parallaxe, particules, ombres, couleurs émotionnelles. La qualité vient du moteur procédural, pas de nouveaux sprites complexes.
Chaque monde doit être reconnaissable en capture sans HUD.
Avant/après biomes validé le 2026-12-18 : vrai saut de qualité, surtout Forêt de Cristal, Jardin Céleste, Marché des Ombres.
Corrigé en phase 5 (2026-12-26) : salles trop carrées, murs d'arbres répétés, Banquise Noire, Bibliothèque des Noms, Désert de Verre. Reste : bords rectangulaires de certains effets.

### HUD / UI
Direction carnet du père + brume + lucioles : papier, encre, bois, pierre de la Tour, accent cyan luciole.
Interdit : marine générique, orange/moutarde comme couleur active, emoji, dégradés web, chips mobile, damier tableur, fenêtres empilées sur HUD, textes tronqués ou espaces écrasés.

### Histoire / émotion
Intro = tutoriel émotionnel avec Aldric proche du joueur. Fake ending longue, triste, malaise psychologique. Quêtes qui attachent aux personnes et au père, étages secrets débloqués, village qui évolue. Objectif contenu : 10 h minimum sans répétition ni farm obligatoire.

## Méthode de travail économe en crédits

- Une session par domaine : technique/bugs/combat, DA map/biomes, HUD/UI, histoire/quêtes, Steam/build.
- Un objectif par prompt. Test, commit, résumé court fait/testé/reste + fichiers touchés.
- Ne pas explorer tout le projet si les fichiers concernés sont connus ci-dessus.
- Captures avant/après pour DA et HUD. Simulations pour combat et difficulté.
- À la fin d'une session, laisser un résumé court réutilisable dans la session suivante.
- Bugs signalés par zero ou Muse : corriger précisément, expliquer cause, ne pas refondre les systèmes validés.

## État au 2026-12-18 soir

- Prompts Muse envoyés un par un : bugs monde/multi, combat, intro, ambiance, fake ending, biomes, HUD. Zero dit avoir fait 7 prompts, crédits Claude à 100 %, reprise vers 23 h.
- Biomes : avant/après montré à Muse, différence énorme et validée.
- Restent ensuite : quêtes/structure 10 h, polish final, bugs restants à signaler par zero, retest Muse complet après push.
- Montage vidéo reporté. PWA/Tauri non choisis. Steam solo 5 € seulement envisagé, pas commencé.
