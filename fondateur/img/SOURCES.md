# Sources des images

| Fichier | Source | Auteur | Licence | Transformation |
|---|---|---|---|---|
| `papier.webp` | [Paper 001](https://ambientcg.com/view?id=Paper001), carte de couleur 1K | ambientCG (Lennart Demes) | [CC0 1.0](https://docs.ambientcg.com/license/) | niveaux de gris, passe-haut, recentré près du blanc, 512 px, WebP |
| `feutre.webp` | [Fabric 034](https://ambientcg.com/view?id=Fabric034), carte de couleur 1K | ambientCG (Lennart Demes) | [CC0 1.0](https://docs.ambientcg.com/license/) | niveaux de gris, passe-haut, recentré sur le gris moyen, 512 px, WebP |

Les deux textures sont refaites par un script Python (Pillow) : on garde le grain et on enlève l'éclairage, pour
qu'elles se fondent dans les couleurs du jeu (multiply pour le papier, overlay pour le feutre).
