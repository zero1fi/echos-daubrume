# Site officiel d'Échos d'Aubrume

```
node site/construire.mjs     fabrique le site dans site/dist
node site/servir.mjs         le montre sur http://localhost:4173/echos-daubrume/
node site/outils/verifie.js  tests et captures (servir.mjs lancé ; LIENS=1 pour tester aussi les liens)
```

Aucune dépendance. `dist` est le site à mettre en ligne, ne rien modifier dedans.

- `config.mjs` : adresse du site, lien du jeu, application Windows (`null` la retire), Steam (`null` tant que la page n'existe pas), hébergeur, mesure d'audience (désactivée).
- `textes.mjs` : tous les textes, français et anglais. `page.mjs` : la page. `legales.mjs` : mentions, confidentialité, conditions, crédits.
- `src/` : styles, animations, images, vidéos, polices.
- `outils/captures.js`, `outils/videos.js` et `outils/deux.js` (combat à deux) : refont les images et séquences dans le vrai jeu, avec un serveur jetable. `LANGUE=en-US` pour l'anglais. Les lancer un par un, sinon les vidéos saccadent.

Le décor du haut est repris de l'écran titre du jeu (`public/entree-scene.js`) à chaque construction. Une version qui sort : changer `version` et `mo` dans `config.mjs`, puis reconstruire.

## Mettre en ligne

Vérifier d'abord `adresse` et `hebergeur` dans `config.mjs`, puis reconstruire.

- Render : nouveau « Static Site », dossier à publier `site/dist`, commande `node site/construire.mjs`.
- GitHub Pages (choisi) : `.github/workflows/site.yml` publie tout seul à chaque push sur `main` qui touche `site/`. Dans GitHub, Settings, Pages, la source doit être « GitHub Actions ».

La langue suit le navigateur : français à la racine, anglais dans `en/`.

Newsletter et liste de souhaits : absentes, il n'y a pas de serveur prévu pour garder des adresses mail. Avis de joueurs : absents tant qu'il n'y en a pas de vrais.
