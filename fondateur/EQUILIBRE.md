# Équilibre de Dilution

Rapport produit par `node tools/fondateur/equilibre.mjs 500` : 500 parties par stratégie, graines 1 à 500. Les mêmes graines donnent les mêmes résultats.

## Les quatre façons de jouer

- **Au hasard** : pile ou face à chaque carte.
- **Signe tout** : dit oui à tout : signe la première offre, vend à la première occasion.
- **Négociateur** : négocie chaque offre une fois puis signe ; ailleurs, joue comme le joueur appliqué.
- **Joueur appliqué** : lit les term sheets (refuse plus d’un piège tant qu’une autre offre reste), vend seulement si cela rapporte 1 M€, et ailleurs choisit le côté qui garde les jauges au plus haut.

## Comment finissent les parties

| Fin | Au hasard | Signe tout | Négociateur | Joueur appliqué |
|---|---:|---:|---:|---:|
| drag | 10,6 % | 0,0 % | 0,0 % | 0,0 % |
| faillite | 6,2 % | 0,0 % | 0,0 % | 0,0 % |
| liquidite | 8,0 % | 4,8 % | 4,6 % | 4,0 % |
| produit | 20,6 % | 0,0 % | 0,0 % | 0,0 % |
| vente | 54,6 % | 95,2 % | 95,4 % | 96,0 % |
| **dont une vente** | **73,2 %** | **100,0 %** | **100,0 %** | **100,0 %** |

## Durée, part et gain

| Mesure | Au hasard | Signe tout | Négociateur | Joueur appliqué |
|---|---:|---:|---:|---:|
| Durée médiane (mois) | 53 | 54 | 54 | 55 |
| Votre part à la fin (médiane) | 37,1 % | 36,2 % | 53,9 % | 56,9 % |
| Gain médian | 8,9 M€ | 43,5 M€ | 50,1 M€ | 49,5 M€ |
| Gain du meilleur quart (75e centile) | 29,3 M€ | 87,7 M€ | 104,4 M€ | 99,9 M€ |
| Levées signées par partie | 1,06 | 1,02 | 0,93 | 0,91 |
| Levées qui ouvrent le « choc de dilution » | 94,5 % | 97,1 % | 98,9 % | 100,0 % |

## Part des fondateurs après chaque levée (médiane)

Part de l’équipe fondatrice (vous et Inès, si elle est restée), puis la vôtre seule, et le mois médian de la levée. Le repère est la part médiane de l’équipe fondatrice mesurée par Carta sur les startups américaines financées par du capital-risque ([Founder Ownership Report 2025](https://carta.com/data/founder-ownership-full-report/) : 56,2 % après le Seed, 36,1 % après la série A, 23 % après la série B).

| Après la… | Repère Carta | Au hasard | Signe tout | Négociateur | Joueur appliqué |
|---|---:|---:|---:|---:|---:|
| Seed | 56,2 % | 59,8 % (vous 36,1 %, mois 12, 391 parties) | 59,1 % (vous 35,5 %, mois 11, 392 parties) | 65,8 % (vous 52,2 %, mois 20, 443 parties) | 67,8 % (vous 55,7 %, mois 21, 438 parties) |
| Série A | 36,1 % | 39,7 % (vous 25,0 %, mois 28, 130 parties) | 36,0 % (vous 22,9 %, mois 28, 117 parties) | 49,9 % (vous 34,0 %, mois 36, 21 parties) | 51,0 % (vous 34,5 %, mois 39, 17 parties) |
| Série B | 23 % | 25,4 % (vous 18,7 %, mois 37, 7 parties) | 23,3 % (vous 18,4 %, mois 41, 3 parties) | – | – |

## Cartes

124820 cartes tirées en tout. Jamais tirées : aucune.

Les plus fréquentes : `pub` (7,6 %), `dette-technique` (6,6 %), `dev-gafam` (6,5 %), `burnout` (6,4 %), `churn` (6,4 %), `client-grand-compte` (6,3 %).
Les plus rares : `secondaire` (226), `usa` (231), `pool-refresh` (231), `scandale` (466), `cfo` (565), `couper-burn` (1190).

## Contrôles

- Parties sans fin après 900 cartes : 0.
- Levées où le pool BSPCE n’a pas pu atteindre sa cible : 0.
