<div align="center">

<a href="https://echos-daubrume.onrender.com/"><img src=".github/assets/banner.jpg" width="100%" alt="ÉCHOS D'AUBRUME : mon plus gros projet, un jeu d'aventure en pixel art." /></a>

[![Jouer](https://img.shields.io/badge/jouer-dans_le_navigateur-d3141c?style=for-the-badge&labelColor=0d0b0c)](https://echos-daubrume.onrender.com/)
[![Windows](https://img.shields.io/badge/installer-sur_windows-ebe5d8?style=for-the-badge&labelColor=0d0b0c)](https://zero1fi.github.io/echos-daubrume/#installer)
[![Le site](https://img.shields.io/badge/le_site-zero1fi.github.io%2Fechos--daubrume-ebe5d8?style=for-the-badge&labelColor=0d0b0c)](https://zero1fi.github.io/echos-daubrume/)
[![Gratuit](https://img.shields.io/badge/prix-gratuit-ebe5d8?style=for-the-badge&labelColor=0d0b0c)](https://zero1fi.github.io/echos-daubrume/)

**[▶ Jouer maintenant](https://echos-daubrume.onrender.com/)** &nbsp;&nbsp;┃&nbsp;&nbsp; [Installer sur Windows](https://zero1fi.github.io/echos-daubrume/#installer) &nbsp;&nbsp;┃&nbsp;&nbsp; [Le site](https://zero1fi.github.io/echos-daubrume/)

<br />

<a href="https://zero1fi.github.io/echos-daubrume/"><img src=".github/assets/accueil.jpg" width="880" alt="La Tour de Brume la nuit, au bord du lac." /></a>

</div>

<br />

> [!IMPORTANT]
> **Ton père est entré dans la Tour il y a dix ans. Va le chercher.**
>
> C'est le projet sur lequel j'ai passé le plus de temps, et celui où j'ai mis le plus de moi.
>
> *A free pixel art adventure game: climb a hundred floors, catch Echoes, meet other players. Play in your browser or install it on Windows.*

<p align="center"><img src=".github/assets/divider.svg" width="100%" alt="" /></p>

## 第一話 — C'est quoi, Échos d'Aubrume ?

Un jeu d'aventure en pixel art. Tu montes la Tour de Brume, tu captures et entraînes des Échos, tu parles aux habitants de cinq villes et tu croises d'autres joueurs en ligne. Tu peux jouer seul ou à deux.

C'est gratuit, dans ton navigateur ou installé sur Windows.

| | |
|:-:|---|
| **100** | étages dans dix mondes, différents à chaque montée |
| **500+** | Échos répartis en douze types |
| **5** | villes où les habitants travaillent, font leurs courses et dorment à l'heure du serveur |
| **16 Mo** | l'appli Windows, qui se joue sans internet |

<p align="center"><img src=".github/assets/divider.svg" width="100%" alt="" /></p>

## 第二話 — Ce qu'on y fait

- **Monter la Tour.** Un gardien tous les dix étages.
- **Se battre au tour par tour** avec ses Échos, et les faire évoluer.
- **Parler aux gens.** Les habitants des cinq villes ont une vie et répondent.
- **Jouer avec d'autres.** Guilde, échanges, discussion et classement des cent meilleurs.
- **Reprendre sa partie ailleurs.** Une clé de sauvegarde fait passer ta partie du navigateur à l'appli.

<table>
  <tr>
    <td width="50%"><img src=".github/assets/combat.jpg" width="100%" alt="Un combat au tour par tour entre deux Échos." /></td>
    <td width="50%"><img src=".github/assets/echos.jpg" width="100%" alt="Les silhouettes de plus de 500 Échos." /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Les combats</b>, au tour par tour</sub></td>
    <td align="center"><sub><b>Plus de 500 Échos</b> à trouver</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/assets/villes.jpg" width="100%" alt="Les villes autour de Cendrebourg." /></td>
    <td width="50%"><img src=".github/assets/accueil.jpg" width="100%" alt="Le site du jeu, devant la Tour." /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Cinq villes</b>, et des habitants qui parlent</sub></td>
    <td align="center"><sub><b>Le site</b>, en français et en anglais</sub></td>
  </tr>
</table>

<p align="center"><img src=".github/assets/divider.svg" width="100%" alt="" /></p>

## 第三話 — Jouer

| | |
|---|---|
| 🌐 [**Dans le navigateur**](https://echos-daubrume.onrender.com/) | Rien à installer. Le serveur est gratuit et peut mettre 30 secondes à se réveiller. |
| 🪟 [**Sur Windows**](https://zero1fi.github.io/echos-daubrume/#installer) | Windows 10 ou 11. Se joue sans internet, se met à jour tout seul. |
| 🎮 **Sur Steam** | Envisagé, sans date. J'en rêve. |

> [!NOTE]
> Le jeu est encore en test. L'installateur Windows n'est pas signé (je n'ai pas de certificat payant), donc Windows peut afficher « Windows a protégé votre ordinateur ». Clique sur « Informations complémentaires », puis « Exécuter quand même ». Tout est expliqué dans [APPLICATION.md](APPLICATION.md).

<p align="center"><img src=".github/assets/divider.svg" width="100%" alt="" /></p>

## 第四話 — Notes techniques

JavaScript côté jeu et côté serveur (Node), sans aucune dépendance à installer. L'appli Windows est faite avec Tauri (Rust). La plupart des visuels sont dessinés en code, les musiques et les sons sont générés dans le navigateur.

| Dossier | Contenu |
|---|---|
| `public/` | Le jeu : combats, cartes, Échos, interface |
| `server.js` | Le serveur : multijoueur, classement, copie en ligne des parties |
| `appli/` | L'application Windows (Tauri) |
| `site/` | Le site officiel, en français et en anglais |
| `tests/` | Les tests |

Pour le lancer chez toi :

```powershell
node server.js
```

Puis ouvre http://localhost:3210

<p align="center"><img src=".github/assets/divider.svg" width="100%" alt="" /></p>

## 第五話 — Sources et droits

- **Sprites, sons et musiques :** projets libres (Tuxemon, OpenGameArt, packs CC0). Tout est détaillé dans [CREDITS.md](CREDITS.md) et dans le jeu, Réglages, Crédits.
- **Code, textes et dessins du jeu :** pas de licence de réutilisation, tous droits réservés. Le code est public pour que tu puisses le lire.
- Le jeu est non commercial.

<p align="center"><a href="https://echos-daubrume.onrender.com/"><img src=".github/assets/end.svg" width="100%" alt="To be continued" /></a></p>

<div align="center">

<sub><b>ÉCHOS D'AUBRUME</b> ┃ fait par <a href="https://github.com/zero1fi">zero</a><br />Les autres chapitres : <a href="https://github.com/zero1fi/rosace">Rosace</a> ┃ <a href="https://github.com/zero1fi/epure">Épure</a> ┃ <a href="https://zero1fi.github.io/">le portfolio</a></sub>

</div>
