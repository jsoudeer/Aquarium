# Aquarium de poche

Un aquarium 3D dans une vieille télé arrondie, habité par des poissons en pixel art. On les nourrit, on les câline, on fait éclore des œufs et on joue avec eux.

**Jouer : https://jsoudeer.github.io/Aquarium/**

![Aquarium de poche](icons/icon-512.png)

## Dans le bac

- 10 aquariums, chacun avec ses habitants, son œuf, sa musique, sa tenue, son événement surprise et son jeu maison
- 54 espèces, 113 évolutions, huit motifs héréditaires et dix tenues
- Plusieurs évolutions par poisson : ce qu'on lui donne le plus (à manger, des câlins, du jeu, ou le calme lampe éteinte) décide de sa forme
- Des poissons qui ont faim, besoin de câlins et envie de jouer, des amis, et leur propre façon de s'en aller
- Gros plans : un poisson vient se coller à la vitre et te suit du regard
- Œufs livrés dans un sachet, à faire éclater au-dessus de la télé
- Des conseils de temps en temps sur ce qui se voit à l'écran, et les règles de chaque jeu en images
- 14 mini-jeux d'une minute maximum, dont 12 aussi en mode sans fin, avec trois trophées chacun : des pièces, un chapeau, une statuette en or
- Douze « instants » entre poissons (bisou, ronde, pyramide, sieste en tas…) à photographier d'un seul toucher pour remplir l'album
- L'aquarium posé dans la vraie pièce, à travers l'appareil photo du téléphone
- Défis du jour, album photo, garde-robe, rangs de soigneur
- 3 tailles d'aquarium (6, 12 et 20 poissons), de plus en plus peuplées, en vertical ou en horizontal
- Des sons doux, tous fabriqués par le jeu, et un mode posé pour laisser vivre l'aquarium tout seul

## Les dix aquariums

| Aquarium | Prix | Ses deux vedettes | Tenue | Événement | Jeu maison | Instrument |
| --- | --- | --- | --- | --- | --- | --- |
| Naturel | offert | Virgule, Caracole | Feuillage | Le bal des lucioles | Festin, Le banc s'en va | Kalimba |
| Jouet | offert | Clic, Doudou | Confettis | La fête aux ballons | Chacun son bocal | Boîte à musique |
| Noël | 450 | Épice, Flocon | Pull de Noël | Averse de cadeaux | Marée, Carillon | Célesta |
| Sakura | 700 | Yuzu, Lampion | Pluie de pétales | Le grand vent de printemps | Reporter | Koto |
| Néon | 950 | Glitch, Octet | Circuits | Panne de courant | Écho | Synthé |
| Abysses | 1200 | Hublot, Arête | Laiton riveté | Le trésor de l'épave | Nuit noire | Bols |
| Atlantide | 1500 | Amphore, Hoplite | Frise antique | Le chant des sirènes | Cache-cache, Mosaïque | Harpe |
| Espace | 1800 | Orbite, Soucoupe | Nuit étoilée | Pluie d'étoiles filantes | Bulles d'or | Verre |
| Rétro HD | 2200 | Paladin, Coffret | Armure de héros | Monstres en vue | Course, Pixel par pixel | Puce de console |
| Briques | 2600 | Plot, Pelle | Plots | Livraison de briques | Bulles jumelles | Marimba |

Un poisson né dans un aquarium y **habite** : on l'y retrouve à chaque visite. Un toucher dans sa fiche en fait un **voyageur**, qui te suit partout. Un aquarium fermé se visite trois minutes par jour. Le jeu maison paie une fois et demie et donne des souvenirs ; trente souvenirs valent un œuf. Un poisson heureux quatre minutes quelque part gagne la tenue du lieu. Tous les habitants trouvés et évolués : la télé passe à la nacre dorée.

Tout est décrit dans `mondes.js` (habitants, œufs, prix, tenue, événement, jeu) ; la musique et les bruits sont dans `PARTITION`, en tête de `sons.js`. Pour vendre un aquarium plus tard, il suffit d'ajouter son nom à `S.mo`.

## Gestes

| Geste | Effet |
| --- | --- |
| Glisser sur le cadre ou le fond | Tourner l'aquarium |
| Glisser sur la vitre | Les poissons suivent le doigt |
| Toucher un poisson | Le câliner, et voir ses trois jauges |
| Garder le doigt sur un poisson, ou toucher son étiquette | Ouvrir sa fiche |
| Toquer deux fois à la vitre, puis attendre | Le plus proche vient en gros plan, plus détaillé. Toquer en série ne dérange personne |
| Toucher la trémie, sur le toit | Nourrir les poissons |
| Secouer le cadre de gauche à droite | L'eau déborde par l'ouverture du toit |
| Tapoter le sachet | Faire éclater l'œuf |
| Deux doigts | Zoomer et tourner |
| Toucher une bulle | Répondre à la demande : jouer, séparer, changer d'aquarium, évoluer, s'unir. La faim se règle à la trémie |
| Toucher la balle | La relancer |
| Garder le gros bouton appuyé | Aquariums, format, taille, volume, fond sonore |
| Bouton retour du téléphone | Remonter d'une page, fermer la fenêtre, quitter un jeu |
| Frotter ou tapoter une tache | L'éponge suit le doigt, mousse et efface là où elle passe |
| Caresser un œuf au nid | Avancer l'éclosion de 20 secondes |

## La vie d'un poisson

| Étape | Ce qui se passe |
| --- | --- |
| Petit | Il grandit avec les repas et les câlins |
| Adulte | Il accumule du bonheur tant que son humeur est bonne (55 et plus), et cherche son déclic : 25 repas pour Pépin, la nuit pour Nimbus… |
| Évolué | Les deux barres pleines, on le touche : il change de forme, de nom et de couleurs. Heureux, il offre des pièces |
| Union | Deux adultes présents ensemble deviennent complices, puis pondent un œuf au nid. Les parents restent ; le petit hérite de l'espèce de l'un, parfois des couleurs et du motif de l'autre |
| Duos | Neuf couples d'espèces donnent un poisson introuvable en boutique ; cinq autres espèces naissent de deux poissons pareils, dont un évolué. La dernière arrive quand toutes les autres sont au Carnet |
| Doublon | Il sert aux unions, ou devient une étoile (cinq au plus) pour son jumeau |
| Départ | Trois jauges baissent pendant qu'on joue : ventre, cœur, jeu. Vides, il devient gris, puis fait sa valise : quarante-cinq secondes pour le retenir. Il envoie ensuite une carte postale, et peut revenir |

Jeu fermé, ou deux minutes sans toucher l'écran, l'humeur ne descend jamais jusqu'à la tristesse : l'absence n'est pas punie. Ce choix garde aussi le jeu dans les critères PEGI 7.

Oublié dans le petit bac, un poisson réclame après deux minutes et part après cinq. Le réglage « Exigence des poissons » divise ce besoin par deux, ou l'augmente des deux tiers.

Les réglages sont en tête de `vie.js` : `PERTE`, `SEUIL`, `EXIGE` (jauges), `ESP` (aquarium préféré, déclic, carte), `DUREE` (secondes de bonheur pour évoluer), `COUVE` (minutes au nid), `DUOS`, `DOUBLES`, `seuil` (rangs). Pour ajouter une espèce : un dessin, une fiche et une évolution dans `natifs.js`, une ligne dans `ESP` (son aquarium y est, l'œuf suit tout seul), un départ dans `DEP`. Les numéros des espèces sont dans les parties enregistrées : on ajoute à la fin, on ne réordonne pas.

## Pour les petits doigts

- **Envies.** Le déclic d'un poisson se lance depuis sa fiche (« Le faire ») ou sa bulle violette. Le jeu prépare la scène, réserve la vitre à ce seul geste et affiche le compteur. Tout est décrit dans `ENVIES`, en tête de `coach.js`.
- **La main.** Quand une demande reste sans réponse, une main montre où toucher. Trois rappels, puis silence jusqu'au prochain toucher ; elle se coupe dans les réglages.
- **Touchers tolérants.** Un toucher peut durer 0,65 s et rouler de 15 à 30 px selon l'écran, et compte même si l'autre pouce est posé sur l'écran.

## Installer sur le téléphone

Ouvrir la page du jeu, puis :

- **iPhone** : Safari, Partager, « Sur l'écran d'accueil »
- **Android** : Chrome, menu, « Ajouter à l'écran d'accueil »

Après un premier chargement complet, le jeu marche hors ligne.

## La partie, ailleurs

La partie est enregistrée dans le navigateur. **Plus > Sauvegarde** la copie dans un texte ou un fichier, la reprend sur un autre appareil, et sait réunir deux parties sans rien perdre : tous les poissons, toutes les espèces, le meilleur de chaque compteur (`fusion`, dans `sauvegarde.js`).

La sauvegarde en ligne est prête mais pas branchée. Le dossier `serveur/` contient un Worker Cloudflare et sa base D1 : pas de compte, un code de douze caractères, une partie chiffrée avant de partir. Pour la mettre en route :

```sh
cd serveur
npx wrangler d1 create aquarium        # reporter l'identifiant dans wrangler.toml
npx wrangler d1 execute aquarium --remote --file base.sql
npx wrangler deploy
```

puis écrire l'adresse obtenue dans `NUAGE`, dans `main.js`. Deux appareils qui jouent chacun de leur côté se retrouvent tout seuls : le serveur refuse d'écraser une version plus récente, le jeu relit, fusionne et recommence.

## Mode posé

**Plus > Mode posé** laisse vivre l'aquarium sans interface ni demandes : plein écran et écran allumé sur un téléphone, petite fenêtre au-dessus des autres sur un ordinateur (Chrome, Edge et Firefox récents). L'appli installée a aussi un raccourci « Mode posé » : appui long sur son icône, ou clic droit sous Windows. `?pose=1` ouvre directement ainsi.

La version Claude va plus loin : installée depuis l'appli Claude pour ordinateur, la page se pose sur le bureau sans cadre ni fond, comme un gadget des années 2000 (`surBureau`, dans `pose.js` ; permission `overlay`). La barre au-dessus de la télé la déplace, change sa taille et rend le jeu.

Le widget d'accueil Android est un dessin à part, fabriqué pour l'appli Claude : la même télé et les mêmes poissons en pixels, qui changent de place toutes les dix minutes.

## Mettre la page en ligne

Dans le dépôt : **Settings > Pages > Deploy from a branch**, branche `main`, dossier `/ (root)`. Chaque envoi sur `main` met ensuite le jeu à jour.

## Mesurer les performances

Plus > Essais et mesures. « Mesure libre » enregistre pendant qu'on joue ; « Test auto » passe les dix aquariums avec la qualité auto, puis balaie les crans de finesse sur un aquarium simple et sur le plus lourd, et dessine enfin chaque image deux ou trois fois (l'écran plafonne à 60, c'est ce qui révèle la marge restante). Le réglage trouvé est gardé. À l'arrêt, le rapport JSON se copie ou s'enregistre. Rien n'est envoyé.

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
| `tele.js` | Télé, eau et lumière des dix aquariums |
| `decor.js`, `grand.js` | Décors, et pièces ajoutées aux tailles 2 et 3 |
| `art.js`, `especes.js` | Pixel art des poissons, évolutions, motifs et accessoires |
| `vie.js` | Humeur, évolutions, unions, nids, départs, rangs |
| `matieres.js` | Les dix tenues : palette, matière vue de près, signe simple vu de loin |
| `mondes.js` | Les dix aquariums : habitants, œufs, prix, tenue, jeu maison, souvenirs |
| `natifs.js` | Pixel art des vingt espèces propres à chaque aquarium |
| `evenements.js` | L'événement surprise de chaque aquarium |
| `sons.js` | Bruits doux, fonds sonores et musiques, tout en synthèse |
| `grille.js` | Façade à trous et enseigne de la télé |
| `carnet.js` | Bande et fiche des poissons, vitrine des aquariums, page d'une espèce, cartes postales |
| `sauvegarde.js`, `serveur/` | Copie, reprise et fusion des parties ; client et serveur de la sauvegarde en ligne |
| `pose.js` | Mode posé, plein écran ou petite fenêtre |
| `coach.js` | La main qui montre, l'éponge, les envies et leur compteur |
| `jeux.js`, `jeux2.js` | Les dix premiers mini-jeux, puis les quatre suivants (banc, mosaïque, carillon, pixels) |
| `objets.js` | Jouets du bac et statuettes d'or |
| `instants.js` | Ce que les poissons font ensemble de temps en temps, et la collection de photos |
| `ra.js` | L'aquarium dans la pièce : caméra, capteur d'orientation, placement au doigt |
| `atelier.js` | Peint les poissons détaillés dans un fil séparé |
| `debug.js` | Mode debug : mesures et rapport JSON |
| `effets.js` | Débordements, flaque, œuf dans son sachet |
| `post.js` | Reflets dynamiques, flou et finition de l'image |
| `sw.js`, `manifest.webmanifest` | Installation et jeu hors ligne |
| `vendor/` | Three.js 0.170 (MIT), polices Fredoka et Pixelify Sans (OFL) |

## Choix de performance

- À l'horizontale sur un écran tenu droit, l'image est dessinée directement couchée (`QUART` dans `main.js`) : seule l'interface est pivotée par le navigateur.
- Les pièces de la coque ne calculent que leur face visible ; l'intérieur est fermé par des cloisons pleines (`cloison`), teintées par l'eau.
- Les menus n'utilisent qu'une pose de chaque poisson (`portrait`), douze fois moins longue à peindre que sa feuille complète. Sur un processeur six fois ralenti, la page Poissons s'ouvre en moins de 0,2 s.
- Les reflets dansants sont calculés une fois par image dans une petite texture répétée.
- Neuf crans de finesse (`NIV` dans `main.js`). De 0 à 3 la définition baisse, avec tous les effets ; dès le cran 4, matières légères (`LEGER`), sans ombres, flou ni halos, télé à moitié moins de triangles, d'abord bien nette puis de moins en moins définie. Sur une tablette Adreno 610, ces matières font passer de 7 à 60 images par seconde.
- La qualité auto décide en une seconde, saute directement au cran utile, garde un réglage par aquarium, taille et format, rend la finesse si baisser ne sert à rien, et remonte d'un cran quand il reste de la marge. Elle vise 60 images par seconde, ou 30 régulières sur un petit appareil.

## Interface

- La télé sert d'interface : le compteur de pièces en bas à gauche ouvre la fenêtre unique, la lumière est en haut à droite, le gros bouton passe à l'aquarium suivant, la trémie nourrit. Un appui long sur la trémie ouvre le plateau de friandises (on peut glisser le doigt dessus sans le lever).
- Cinq onglets. **Poissons** : une bande de vignettes et une seule fiche, avec trois soins en un toucher, l'arbre petit, adulte, évolué, les tenues, les amis. **Aquariums** : format, taille, volume, fond sonore, puis les dix aquariums et leur vitrine. **Jeux**, **Boutique**, **Plus** (album, réglages, sauvegarde, mode posé, gestes, essais). `MERE`, dans `main.js`, dit de quel onglet sort chaque page.
- Réglages > Interface : « Complète » ajoute des raccourcis à l'écran, « Épurée » ne laisse que la télé.
- Plus > Essais (sept touchers sur la version) : ouvrir tous les aquariums, répéter le départ d'un poisson, le rendre triste, le faire évoluer, lancer l'événement du lieu.
- `vignettes/` : aperçus des dix aquariums tirés du rendu du jeu, avec leurs habitants, en télé debout et panoramique. À refaire si l'allure de l'un d'eux change.
- Page Jeux : les jeux de l'aquarium où l'on est, en grand (`jeu` et `jeu2` dans `mondes.js`), et tous les autres en petites vignettes.
- Mode sans fin (`inf` dans `LIST`) : chaque point redonne `r` secondes, un peu moins à chaque palier (`infini` dans `main.js`), ou pas de chrono du tout (`libre`) quand le jeu a sa propre fin. Une partie rapporte au plus `PLAFOND` pièces, annoncé avant de jouer et affiché pendant.
- Trophées (`paliers`, `couronner`) : bronze et argent au score qui ouvre le niveau suivant, or en sans fin (`or`), ou trois paliers écrits à la main (`tr`). L'argent donne le chapeau dont `tr` est le nom du jeu dans `ACCS`, l'or une statuette taillée dans l'image du jeu.
- Instants (`instants.js`) : le chef d'orchestre de `vie.js` les propose comme le reste, un seul à la fois. Ajouter une entrée à `INSTANTS` et sa figure dans `DEF`.
- Notes enchaînées (`fil` dans `sons.js`) : chaque pièce, bouchée ou câlin joue la note suivante d'une phrase dans la gamme de l'aquarium, avec une réponse calée sur le temps.
- Réalité augmentée (`ra.js`) : deux chemins, choisis tout seuls. **WebXR** (Chrome, Samsung Internet) : la télé se pose sur la table, on en fait le tour ; le moteur du jeu ne change pas, seule sa caméra suit le téléphone (`poserXR`), et la photo lit l'image de la caméra (`camera-access`). **Capteurs** (Firefox) : la caméra derrière la scène ; la télé tient sa place quand le téléphone pivote. Trois sources d'orientation se relaient (`capter`). « Ouvrir dans Chrome » y emporte la partie dans l'adresse (`#partie=`, jamais envoyée au serveur). Rien ne quitte l'appareil.
- Mesures (Réglages > Mesures et FPS, `debug.js`) : enregistrement libre, test des jeux par un robot, test des aquariums. Le rapport a une ligne par scène, la durée de chaque photo et le délai entre le doigt et l'image.
- Mini-jeux (`jeux.js`) : hors mode sans fin, une partie ne dépasse jamais 60 secondes. Les bonus de temps fondent au fil de la partie (`plus`), et chaque aquarium a son effet sur les jeux d'adresse (`AMB` : glisse, rebond, gravité, courant, rafales, houle, vitesse, taille, butin doré).
- Trois niveaux (`DUR` : Tranquille, Corsé, Expert) pour tous les jeux sauf Reporter. `dur` décrit ce qui change, `ok` est le score qui fait proposer « Plus difficile », `g.d` vaut 0, 1 ou 2 dans le code des jeux. Chaque niveau a son record.
- Caméra en jeu (`cam` dans `LIST`) : `fixe` (de face, cadrée sur la vitre), `libre` (il faut tourner autour), `jeu` (le jeu tient le bac).
