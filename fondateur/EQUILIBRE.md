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
| drag | 9,4 % | 0,0 % | 0,0 % | 0,0 % |
| faillite | 6,0 % | 0,0 % | 0,0 % | 0,0 % |
| liquidite | 9,0 % | 4,8 % | 3,2 % | 4,4 % |
| produit | 19,4 % | 0,0 % | 0,0 % | 0,0 % |
| vente | 56,2 % | 95,2 % | 96,8 % | 95,6 % |
| **dont une vente** | **74,6 %** | **100,0 %** | **100,0 %** | **100,0 %** |

## Durée, part et gain

| Mesure | Au hasard | Signe tout | Négociateur | Joueur appliqué |
|---|---:|---:|---:|---:|
| Durée médiane (mois) | 49 | 53 | 48 | 55 |
| Votre part à la fin (médiane) | 35,1 % | 37,1 % | 50,9 % | 55,0 % |
| Gain médian | 7,9 M€ | 45,2 M€ | 29,6 M€ | 43,3 M€ |
| Gain du meilleur quart (75e centile) | 24,8 M€ | 83,5 M€ | 67,2 M€ | 90,1 M€ |
| Levées signées par partie | 1,04 | 0,97 | 0,92 | 0,91 |
| Levées qui ouvrent le « choc de dilution » | 94,2 % | 96,3 % | 99,8 % | 99,8 % |

## Part des fondateurs après chaque levée (médiane)

Part de l’équipe fondatrice (vous et Inès, si elle est restée), puis la vôtre seule, et le mois médian de la levée. Le repère est la part médiane de l’équipe fondatrice mesurée par Carta sur les startups américaines financées par du capital-risque ([Founder Ownership Report 2025](https://carta.com/data/founder-ownership-full-report/) : 56,2 % après le Seed, 36,1 % après la série A, 23 % après la série B).

| Après la… | Repère Carta | Au hasard | Signe tout | Négociateur | Joueur appliqué |
|---|---:|---:|---:|---:|---:|
| Seed | 56,2 % | 59,6 % (vous 35,8 %, mois 12, 387 parties) | 59,1 % (vous 35,5 %, mois 10, 379 parties) | 65,8 % (vous 49,4 %, mois 20, 445 parties) | 67,8 % (vous 53,8 %, mois 21, 438 parties) |
| Série A | 36,1 % | 41,4 % (vous 24,6 %, mois 28, 130 parties) | 36,6 % (vous 23,8 %, mois 27, 100 parties) | 49,4 % (vous 43,4 %, mois 34.5, 16 parties) | 51,0 % (vous 38,3 %, mois 39, 15 parties) |
| Série B | 23 % | 28,3 % (vous 14,7 %, mois 41.5, 2 parties) | 23,7 % (vous 14,4 %, mois 93, 5 parties) | – | – |

## Cartes

119679 cartes tirées en tout. Jamais tirées : aucune.

Les plus fréquentes : `pub` (7,4 %), `dette-technique` (6,4 %), `dev-gafam` (6,3 %), `churn` (6,2 %), `burnout` (6,2 %), `client-grand-compte` (6,0 %).
Les plus rares : `secondaire` (204), `usa` (210), `pool-refresh` (215), `scandale` (448), `cfo` (551), `histoire-marco` (1030).

## Contrôles

- Parties sans fin après 900 cartes : 0.
- Levées où le pool BSPCE n’a pas pu atteindre sa cible : 0.
