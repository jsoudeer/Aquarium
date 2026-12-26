# Aquarium de poche

Un aquarium 3D dans une vieille télé arrondie, habité par des poissons en pixel art. On les nourrit, on les câline, on fait éclore des œufs et on joue avec eux.

**Jouer : https://jsoudeer.github.io/Aquarium/**

![Aquarium de poche](icons/icon-512.png)

## Dans le bac

- 22 espèces à faire éclore, avec garde-robe et friandises
- Gros plans : un poisson vient se coller à la vitre et te suit du regard
- 10 chaînes (ambiances), dont Rétro HD et Briques
- Œufs livrés dans un sachet, à faire éclater au-dessus de la télé
- Réglages : FPS, qualité d'image, vibrations, mouvements du téléphone, son
- 8 mini-jeux, défis du jour, album photo, mode nuit
- 3 tailles d'aquarium (6, 12 et 20 poissons), de plus en plus peuplées, en vertical ou en horizontal

## Gestes

| Geste | Effet |
| --- | --- |
| Glisser sur le cadre ou le fond | Tourner l'aquarium |
| Glisser sur la vitre | Les poissons suivent le doigt |
| Toucher un poisson | Le câliner |
| Toquer deux fois à la vitre | Le plus proche vient en gros plan, plus détaillé |
| Toucher la trémie, sur le toit | Nourrir les poissons |
| Secouer le cadre de gauche à droite | L'eau déborde par l'ouverture du toit |
| Tapoter le sachet | Faire éclater l'œuf |
| Deux doigts | Zoomer et tourner |

## Installer sur le téléphone

Ouvrir la page du jeu, puis :

- **iPhone** : Safari, Partager, « Sur l'écran d'accueil »
- **Android** : Chrome, menu, « Ajouter à l'écran d'accueil »

Après un premier chargement complet, le jeu marche hors ligne. La partie est enregistrée dans le navigateur, sur l'appareil.

## Mettre la page en ligne

Dans le dépôt : **Settings > Pages > Deploy from a branch**, branche `main`, dossier `/ (root)`. Chaque envoi sur `main` met ensuite le jeu à jour.

## Mesurer les performances

Réglages > Mode debug. « Mesure libre » enregistre pendant qu'on joue ; « Test auto » passe les dix chaînes, puis retire un effet à la fois sur les deux plus lourdes. L'écran plafonnant à 60 images, il dessine aussi chaque image deux ou trois fois pour révéler la marge restante. À l'arrêt, le rapport JSON se copie ou s'enregistre. Rien n'est envoyé.

## Lancer en local

Aucune compilation :

```sh
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page, interface et styles |
| `main.js` | Partie, poissons, gestes, boucle de rendu |
| `tele.js` | Télé, eau et ambiances |
| `decor.js`, `grand.js` | Décors, et pièces ajoutées aux tailles 2 et 3 |
| `art.js` | Pixel art des poissons et accessoires |
| `jeux.js`, `objets.js` | Mini-jeux, jouets et musique |
| `atelier.js` | Peint les poissons détaillés dans un fil séparé |
| `debug.js` | Mode debug : mesures et rapport JSON |
| `effets.js` | Débordements, flaque, œuf dans son sachet |
| `post.js` | Reflets dynamiques, flou et finition de l'image |
| `sw.js`, `manifest.webmanifest` | Installation et jeu hors ligne |
| `vendor/` | Three.js 0.170 (MIT), polices Fredoka et Pixelify Sans (OFL) |
