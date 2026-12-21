# Roux et le Gardien d'ambre

Jeu de plateforme en pixel art façon fin de génération 16 bits. Un niveau, trois ambiances
(prairie, grotte de cristal, ruines au crépuscule) et un boss. Aucune dépendance, aucun fichier image
ni son : graphismes, musique et bruitages sont générés au chargement.

Ouvrir `index.html` dans un navigateur suffit.

| Action | Clavier | Tactile | Manette |
|---|---|---|---|
| Courir | Flèches / ZQSD | Stick flottant sous le pouce gauche | Stick / croix |
| Sauter, double saut, saut mural | Espace | N'importe où à droite | A / Y |
| Dash (sol et air) | X ou Maj | Bouton bleu, qui suit le pouce droit | B / X / RB |
| Rouler / plonger en l'air | Bas | Glisser vers le bas | Bas |
| Pause / son | Échap / M | Boutons en haut | Start |

- `js/art.js` : primitives pixel art (volumes ombrés, contours, planches)
- `js/hero.js`, `js/sprites.js` : héros, ennemis, objets, boss
- `js/level.js` : géométrie du niveau et placement des objets
- `js/world.js` : terrain, végétation, plans de parallaxe
- `js/player.js`, `js/entities.js`, `js/game.js` : physique, comportements, boucle et affichage
- `js/input.js`, `js/audio.js`, `js/text.js` : commandes, son, police et logo
