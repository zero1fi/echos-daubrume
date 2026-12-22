# Crédits des packs graphiques ajoutés

Le jeu est non commercial. Les sprites Tuxemon et les sons ont leurs propres crédits dans le jeu (Réglages, Crédits) et dans `public/CREDITS-Tuxemon.md`.

## Utilisés

| Pack | Auteur | Licence | Lien | Ce qui est pris |
|---|---|---|---|---|
| Free RPG Town, Interior & World Map Tileset 16x16 | Arslan Eren (Pixemith) | CC0 | https://arslaneren-dev.itch.io/free-rpg-town-world-tileset-16x16 | Meubles, sols, murs et objets animés des scènes de bâtiments, dans `public/img/deco.png` |

## Maisons des mondes
`public/img/tiles/houses2.png` : maisons découpées dans la planche Tuxemon `houses.png` (cabanes, maison à colombages, maisons en terre de la planche Superpowers), recolorées vers la palette brume. Mêmes licences que la planche d'origine (voir `public/CREDITS-Tuxemon.md`).

## Ambiance du café
Musique lofi, feu de cheminée et machine à café générés dans le navigateur (Web Audio), sans fichier son.

## Sons fabriqués
Fenêtres, quêtes, soin, portail, étage, fuite, gardien, pas selon le sol, pluie, vent, eau, grillons et oiseaux : générés dans le navigateur (`public/sons.js`), sans fichier son ni pack ajouté.

## Intro
Motif d'Aldric (4 notes de boîte à musique), eau, vent, lucioles et pas : générés dans le navigateur (Web Audio), sans fichier son. L'intro réutilise les cartes et sprites Tuxemon déjà présents.

## Ambiance des mondes (lumière, pluie, brume, reflets, lune, arrière-plans)
Tout est dessiné par le moteur du jeu (`public/decor.js` et `public/atmo.js`), sans image ajoutée.

Packs regardés pour l'inspiration, aucun fichier repris :

| Pack | Pourquoi il n'est pas dans le jeu |
|---|---|
| Pixel Burst Weather, Atmospheric Pixel Effects, Cooked FX | Gratuits, mais interdiction de redistribuer les fichiers, et ce dépôt est public |
| Mystic Woods | Même interdiction, et usage non commercial seulement |
| Pixel Weather Ambience | Payant |
| Pixel Weather Environment FX | Licence non vérifiée |
| Ninja Adventure (CC0) | Autorisé, mais le moteur fait déjà les mêmes effets à la taille de pixel du jeu |

Inspiration de lumière : Until Then (Polychroma Games), aucune ressource reprise.

## Interface (cadres, boutons, icônes, écran titre)
Cadres, boutons et textures de papier, parchemin, bois, pierre et brume : générés par `tools/ui.py` dans `public/img/ui`. Polices « Aubrume Texte » et « Aubrume Titre » (`public/fonts/aubrume-*.ttf`) : dessinées pour le jeu, pixel par pixel, dans `tools/polices.py`, aucune police reprise.

Icônes `page.png`, `bottes.png` et `cloche.png` (`public/img/items`) : dessinées pour le jeu par `tools/objets.py`, sans ressource extérieure.
Icônes 16x16 : dessinées en code dans `public/carnet.js`. Écran titre, logo, cartes d'entrée et musique du titre : faits en code dans `public/entree.js` et `public/entree-scene.js`. Aucun fichier de pack ajouté.

Packs proposés, non utilisés : Kenney UI RPG, Pixel UI, Minimap, Free Pixel UI (arslaneren), Hearthmark, Gilded Night, Ninja Adventure.
Raison : chacun a sa propre taille de bordure et sa palette. Un seul jeu de cadres, aux couleurs du carnet et de la brume, tient mieux ensemble.

Inspirations de mise en page, aucune ressource reprise : Pokémon HeartGold, Pokémon Donjon Mystère, Sea of Stars, Chained Echoes. Ambiance de couleurs : palettes « mist » de Lospec.

## Villes, guilde, vélo, cosmétiques
Bâtiments, fontaines, mobilier, sols, vélo, chapeaux, auras et blasons : dessinés en code (`public/villes.js`, `villes-int.js`, `cosmetiques.js`, `guilde.js`). Aucun fichier de pack ajouté.
Habitants : planches Tuxemon déjà créditées, recolorées par le moteur.

Voilier, barques, champignons et bocaux à lucioles de Sylvelueur, tasses et assiettes : dessinés en code dans `public/objets.js`, sans fichier de pack. Silhouettes « aieule » et « sage » : recolorées en code (`public/skins.js`) à partir des planches Tuxemon `heroine` et `florist`, mêmes licences.

## Dos d'Échos complétés

Tuxemon n'a pas de vue de dos pour 13 espèces (famille Proto, Xéon, Xéon Prime, Bearloch, Foxko, Rocktot, Chrome Robo, Dark Robo) et leurs 6 variantes. Ces dos sont dérivés des faces d'origine par `tools/dos.py` et gardent leur licence et leurs auteurs, voir `public/CREDITS-Tuxemon.md`.

## Site officiel

`site/` : captures et vidéos du jeu, matières de `tools/ui.py`, Échos et habitants de Tuxemon (mêmes licences). Les captures du site montrent encore l'ancienne police du jeu, PKMN RBYGSC (David Fens, FontStruct, usage non commercial), jusqu'à ce qu'elles soient refaites.

| Police | Auteur | Licence | Lien |
|---|---|---|---|
| Jersey 15 | The Soft Type Project Authors | SIL OFL 1.1 | https://github.com/scfried/soft-type-jersey |
| Aleo | The Aleo Project Authors | SIL OFL 1.1 | https://github.com/AlessioLaiso/aleo |
