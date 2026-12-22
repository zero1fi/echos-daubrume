# Échos d'Aubrume, application Windows

Le jeu est dans le programme : il démarre et se joue sans internet. Render reste le serveur du multijoueur, du classement et de la copie en ligne de la partie. Le site ne change pas.

## Installer

1. Lancer `Echos-d-Aubrume-setup.exe`. Il ne demande pas les droits administrateur.
2. Windows peut afficher « Windows a protégé votre ordinateur », car l'installateur n'a pas de certificat payant. Cliquer « Informations complémentaires », puis « Exécuter quand même ».
3. Le jeu apparaît sur le bureau et dans le menu Démarrer.

Il faut Windows 10 ou 11. WebView2 est déjà dans Windows 11 ; sinon l'installateur le télécharge.

Plein écran : F11, Alt + Entrée ou Réglages. La taille et la place de la fenêtre sont retenues. La qualité se règle seule selon le PC, ou à la main dans Réglages (Petit, Moyen, Gros PC).

## Où est la partie

- Dans le jeu, puis une seconde plus tard dans `%APPDATA%\fr.zero1fi.aubrume\partie.json`.
- `copies`, à côté, garde douze versions plus anciennes, et une avant chaque remplacement.
- Une copie part sur le serveur au plus une minute après un changement. La clé (Réglages, Voir ma clé) la retrouve sur un autre PC ou sur le site.
- Si deux PC ont joué chacun de leur côté, le jeu demande laquelle garder. L'autre reste dans Réglages, « Partie mise de côté ».

Passer du site à l'application : sur le site, Réglages, Voir ma clé. Dans l'application, Réglages, Entrer une clé.

## Mettre à jour

Côté joueur : le jeu prévient sur l'écran titre, un clic installe et relance. La partie n'est pas touchée.

Côté zero, pour sortir une version :

1. Mettre le même numéro dans `appli/tauri.conf.json`, `appli/Cargo.toml`, `appli/package.json`, `appli/package-lock.json`, `VERSION` dans `public/entree.js` et `site/config.mjs`, puis `node site/construire.mjs`.
2. Écrire les nouveautés dans `appli/nouveautes.txt` et `appli/nouveautes.en.txt`, une par ligne, sept au plus.
3. Commit et push.
4. Dans `appli/` : `npm install` la première fois, puis `npm run publier`. Ça construit, signe et crée la version sur GitHub.

`npm run build` fait la même chose sans rien publier, le résultat est dans `sortie/`.

**La clé de signature est dans `%USERPROFILE%\.tauri\aubrume-updater.key`. Garde-en une copie ailleurs que sur ce PC.** Sans elle, les joueurs ne pourront plus recevoir de mise à jour. Elle ne doit jamais aller sur GitHub.

## Désinstaller

Paramètres Windows, Applications, Échos d'Aubrume. La partie est gardée, sauf si la case « Supprimer les données » est cochée.

## Pourquoi Tauri

| | PWA | Tauri | Electron |
|---|---|---|---|
| Installateur | aucun | 16 Mo | 90 à 100 Mo |
| Jouer sans internet | dépend du cache du navigateur | oui, tout est dans le programme | oui |
| Premier lancement | attend Render (22 s s'il dort) | moins d'une seconde et demie | comparable à Tauri |
| Sauvegarde | navigateur seul, perdue si on le vide | navigateur, fichier et serveur | pareil que Tauri |
| Mises à jour | automatiques | signées, proposées dans le jeu | possibles, 90 Mo à chaque fois |

Les chiffres d'Electron viennent de la taille de ses paquets, ils n'ont pas été mesurés avec ce jeu.

## Mesures, avant et après

Petit, moyen et gros PC simulés sur un Ryzen 5 3600 avec GTX 1650 (processeur ralenti, qualité du jeu changée), dans Chrome. Pas testé sur un vrai petit PC. Les images par seconde sont limitées à 30 sur petit PC et à 72 ici sur un écran 144 Hz.

| | Petit PC | Moyen PC | Gros PC |
|---|---|---|---|
| Lancement | 6,4 s → 3,0 s | 2,9 s → 1,8 s | 1,4 s → 0,9 s |
| Mémoire des images | 383 Mo → 102 Mo | 372 Mo → 105 Mo | 375 Mo → 105 Mo |
| Images par seconde, moyenne | 26,6 → 28,4 | 68,5 → 69,6 | 71,5 → 71,9 |
| Accrocs (images en retard) | 4,6 % → 0,6 % | 1,5 % → 0,5 % | 0,4 % → 0,1 % |
| Valombre, pire arrêt | 370 ms → 126 ms | 111 ms → 20 ms | 47 ms → 15 ms |
| Étage 4, calcul d'une image | 24 ms → 17 ms | 14,2 ms → 12,7 ms | 5,7 ms → 5,1 ms |
| Valombre, calcul d'une image | 16,2 ms → 20 ms | 9,6 ms → 11,5 ms | 4,5 ms → 4,3 ms |
| Trouver un long chemin | 98,9 ms → 19,6 ms | 44,1 ms → 9,7 ms | 10,6 ms → 2,5 ms |
| Ouvrir la grande carte | 146 ms → 146 ms | 63 ms → 64 ms | 18 ms → 19 ms |

Sur petit PC, les villes coûtent un peu plus à chaque image, parce que le sol est préparé petit à petit au lieu de bloquer le jeu d'un coup. La grande carte n'a pas gagné.

Le programme Windows : installateur 16 Mo, 19 Mo une fois installé, fenêtre prête en 0,6 à 1,3 s, environ 280 Mo de mémoire sur l'écran titre (moteur Edge compris).

## Limites

- Le multijoueur de l'application demande un serveur de la version 0.9.0 ou plus récent : les anciens refusent ce qui ne vient pas du site.
- Les mises à jour marcheront à partir de la première version publiée sur GitHub.
- Sans certificat de signature (payant), SmartScreen peut prévenir au premier lancement. Windows Defender ne signale rien.
- L'offre gratuite de Render efface son disque à chaque redémarrage : classement, guildes et copies en ligne. Pour les parties, l'application et le site renvoient leur copie tout seuls. Le classement et les guildes, eux, sont perdus. Seul un disque payant règle ça.
- La clé ouvre la partie à qui la possède.
- Windows 64 bits seulement.

## Tester

```
cd tests && npm install
node lancer.js liaison        copies, deux PC, coupure, retour
node ensemble.js              un joueur sur le site, un dans l'application
node appli.js                 le vrai programme, avec un serveur jetable
PC=faible node mesure.js nom  images par seconde, mémoire, lancement
```

`node appli.js` met de côté la partie de ce PC pendant l'essai. Pour ne pas y toucher, construire un programme d'essai avec un autre identifiant, dans `appli/` :

```
node node_modules/@tauri-apps/cli/tauri.js build --no-bundle --config essai.json   {"identifier":"fr.zero1fi.aubrume.essai","bundle":{"createUpdaterArtifacts":false}}
AUBRUME_ID=fr.zero1fi.aubrume.essai node ../tests/appli.js
```
