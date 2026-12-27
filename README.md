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
- 10 mini-jeux d'une minute maximum, défis du jour, album photo, mode nuit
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

Réglages > Mode debug. « Mesure libre » enregistre pendant qu'on joue ; « Test auto » passe les dix chaînes avec la qualité auto, puis balaie les crans de finesse sur une chaîne simple et sur la plus lourde, et dessine enfin chaque image deux ou trois fois (l'écran plafonne à 60, c'est ce qui révèle la marge restante). Le réglage trouvé est gardé. À l'arrêt, le rapport JSON se copie ou s'enregistre. Rien n'est envoyé.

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

## Choix de performance

- À l'horizontale sur un écran tenu droit, l'image est dessinée directement couchée (`QUART` dans `main.js`) : seule l'interface est pivotée par le navigateur.
- Les pièces de la coque ne calculent que leur face visible ; l'envers de la façade et du dos (`lining`) n'apparaît que lorsqu'on le voit à travers le bac.
- Les reflets dansants sont calculés une fois par image dans une petite texture répétée.
- Neuf crans de finesse (`NIV` dans `main.js`). De 0 à 3 la définition baisse, avec tous les effets ; dès le cran 4, matières légères (`LEGER`), sans ombres, flou ni halos, télé à moitié moins de triangles, d'abord bien nette puis de moins en moins définie. Sur une tablette Adreno 610, ces matières font passer de 7 à 60 images par seconde.
- La qualité auto décide en une seconde, saute directement au cran utile, garde un réglage par chaîne, taille et format, rend la finesse si baisser ne sert à rien, et remonte d'un cran quand il reste de la marge. Elle vise 60 images par seconde, ou 30 régulières sur un petit appareil.

## Interface

- La télé sert d'interface : le compteur de pièces en bas à gauche ouvre la fenêtre unique (poissons, boutique, jeux, album, réglages en onglets), la lumière est en haut à droite, le gros bouton change de chaîne, la trémie nourrit. Un appui long sur le gros bouton ouvre le panneau de la télé (format vertical ou horizontal, taille, volume, musique, puis les chaînes en vignettes), sur la trémie le plateau de friandises (on peut glisser le doigt dessus sans le lever).
- Réglages > Interface : « Complète » ajoute des raccourcis à l'écran, « Épurée » ne laisse que la télé.
- Menu Poissons : « Ranger » libère une place, un poisson de la réserve la prend. Le curseur « Petits voisins » règle le nombre de poissons sans nom, pour chaque taille de bac.
- `vignettes/` : aperçus des dix chaînes tirés du rendu du jeu, en télé debout et panoramique. À refaire si l'allure d'une chaîne change.
- Mini-jeux (`jeux.js`) : une partie ne dépasse jamais 60 secondes. Les bonus de temps fondent au fil de la partie (`plus`), et chaque chaîne a son effet sur les jeux d'adresse (`AMB` : glisse, rebond, gravité, courant, rafales, houle, vitesse, taille, butin doré).
- Trois niveaux (`DUR` : Tranquille, Corsé, Expert) pour tous les jeux sauf Reporter. `dur` décrit ce qui change, `ok` est le score qui fait proposer « Plus difficile », `g.d` vaut 0, 1 ou 2 dans le code des jeux. Chaque niveau a son record.
- Caméra en jeu (`cam` dans `LIST`) : `fixe` (de face, cadrée sur la vitre), `libre` (il faut tourner autour), `jeu` (le jeu tient le bac).
