> Revue du 24 décembre 2026 par l'agent `visual-critic` du dépôt Games, sur la branche `claude/dilution-depots`. Les captures citées n'ont pas été versionnées. Rien de ce rapport n'est appliqué sans accord, sauf les répliques corrigées dans le commit « corrige des répliques relevées par la critique narrative ».

# Critique visuelle : « Dilution »

J'ai regardé les 11 captures fournies, plus 22 captures faites par moi dans `/tmp/claude-0/s/590637896516/scratchpad/revue/visuel/` : survol, glissé à 70 et 160 px, tampon, mouvement réduit en mode sombre, 768 px, 320 px, coins des fenêtres, bas de l'écran de fin et zooms sur le feutre et la galette. J'ai aussi mesuré le poids chargé au démarrage et la fluidité avec le processeur ralenti 4 fois.

## Notes

| Critère | Note | En bref |
|---|---|---|
| Lisibilité (×2) | **3** | Carte, jauges et boutons se lisent bien. En revanche, la fève est illisible. Le lien « Pourquoi ? » est quasi invisible. Pendant le glissé, le bandeau semi-transparent laisse voir le texte en dessous, ce qui brouille la lecture. |
| Cohérence (×2) | **4** | Un seul univers : feutre bleu, papier, stabilo jaune et rose, Bricolage avec Source Serif, portraits en aplats. Deux exceptions : la galette ressemble à un camembert de tableur, et l'écran de fin pose un panneau blanc uni sur le papier texturé. |
| Crédibilité | **3** | La page déborde en largeur sur l'écran de fin et à 320 px. Des coins jaunes apparaissent sur chaque fenêtre. À l'écran de fin, les colonnes ne sont pas alignées (652 px puis 678 px). « 34,9 M€ » se coupe en fin de ligne sur mobile. |
| Finition | **3** | Les textures sont réussies et aucune répétition ne se voit. Mais les boutons de l'en-tête n'ont pas d'état au survol, le survol des boutons de choix se voit à peine, et les feuilles de la pioche sont d'un gris uni sans grain de papier. |
| Budget | **4** | 646 Ko au démarrage. Tone.js n'est chargé qu'au clic sur « Musique » (vérifié). On reste à 60 images/s avec le processeur ralenti 4 fois. Points faibles : 255 Ko de polices et ink.mjs (128 Ko) chargés dès le départ. |

**Verdict : REFUSÉ.** La lisibilité est à 3 alors qu'il faut au moins 4. Aucune note n'est sous 3.

## Défauts, du plus grave au moins grave

### 1. La page déborde en largeur, surtout sur l'écran de fin
- **Où :**
  - `10-fin.png` fait 1657 px de large au lieu de 1280, avec une bande bleue sans feutre à droite.
  - `11-fin-mobile.png` fait 1038 px de large au lieu de 390.
  - Je l'ai mesuré : `scrollWidth` vaut 1657 à 1280 px. Les éléments qui dépassent sont `article.carte`, son `bandeau-choix` et ses icônes. La dernière carte jouée reste dans la page, poussée hors de l'écran.
  - À 320 px (`visuel/v13-mobile-320.png`, `v15-ts-320.png`), la page fait 332 px. La galette est coupée au bord droit et « 60,0 % » passe sur deux lignes, le « % » seul en dessous.
- **Pourquoi c'est grave :** sur téléphone, l'écran de fin est le moment le plus important de la partie (on y partage son résultat). Or la page y glisse de côté et le fond s'arrête net. Ça casse l'illusion de la table et ça fait « bug ».
- **Résultat attendu :** aucun défilement horizontal de 320 à 1440 px, à toutes les étapes, fin comprise. Galette entière et pourcentage sur une seule ligne à 320 px.

### 2. Deux repères clés ne se voient pas : la fève et le lien « Pourquoi ? »
- **Où :**
  - La fève : `01`, `05`, `v22-zoom-galette.png`. C'est un ovale blanc d'environ 10 px avec un petit arc dedans. On lit un œil ou un bouton, pas une fève. À 390 px, elle tient en 6 à 7 px.
  - Le texte du bloc « Le board » (« la fève est à vous ») renvoie à un objet que le joueur ne repère pas.
  - La galette elle-même : un disque uni à bord brun. Sans feuilletage, dorure ni rosace, elle se lit comme un camembert de tableur, pas comme une galette des rois.
  - « Pourquoi ? » dans le ruban sous la carte (`v15-ts-320.png`, et en bas de `10-fin.png`) : texte bleu nuit sur bleu nuit, contraste d'environ 1,4:1.
- **Pourquoi c'est grave :** la fève dit qui contrôle le board. Le lien « Pourquoi ? » ouvre l'explication de la dilution, c'est-à-dire le cœur pédagogique du jeu. Les deux sont présents à l'écran, mais personne ne les voit.
- **Résultat attendu :**
  - Une fève reconnaissable d'un coup d'œil à la taille mobile, et une galette qu'on identifie comme une galette (pâte feuilletée, dorée) sans lire la légende.
  - Un lien « Pourquoi ? » qui atteint au moins 4,5:1 sur le ruban.

### 3. Des coins jaunes sur chaque fenêtre
- **Où :** `07-choc-dilution.png`, `09-choc-mobile.png`, `10-fin.png`, `11-fin-mobile.png`, zoom dans `visuel/v17-coin-choc.png`. De petits triangles jaunes dépassent aux quatre coins arrondis de la feuille. Ils viennent du contour de focus de `.fenetre-corps`, qui reçoit le focus à l'ouverture.
- **Pourquoi c'est un problème :** le jaune est réservé au stabilo, c'est-à-dire à l'explication. Ces coins apparaissent pile sur la fenêtre la plus spectaculaire du jeu (le choc de dilution) et donnent l'impression d'une feuille mal découpée.
- **Résultat attendu :**
  - Des coins arrondis nets sur toutes les fenêtres.
  - Un contour de focus qui reste visible au clavier sur les éléments qu'on peut activer, sans déborder de la feuille.
- **À traiter en même temps :** dans l'écran de fin (`v18`, `v19`), le panneau blanc uni posé sur le papier texturé laisse voir son bord en haut et à droite.

## Réussi, à ne pas toucher
- **La palette et la matière.**
  - Le feutre bleu (`feutre.webp`) ressemble vraiment à du feutre de près, sans répétition visible (`v21-zoom-feutre.png`).
  - Le grain de papier sur les cartes et les fenêtres est discret.
  - Les deux textures pèsent 41 Ko en tout, et leurs sources et licences CC0 sont notées dans `SOURCES.md`.
- **Le choc de dilution (`07`, `09`).** Il se lit d'un coup :
  - la cascade en marches ;
  - la part cachée en rose hachuré ;
  - la ligne verte « promis par la règle de trois » ;
  - « 41,1 % » au stabilo rose et « 4,6 points » au stabilo jaune.
- **La term sheet sur papier (`05`, `v16`).** Tableau sobre, intitulés en sans-serif, valeurs en serif, montant en gras : on y croit.
- **Les portraits SVG.** Ils sont dans un seul style en aplats, chacun avec une silhouette propre (le brushing de Marc-Antoine, le nœud papillon de l'avocat), et ne pèsent que 4,8 Ko.
- **Le geste de glisser.**
  - La carte penche autour d'un pivot bas, se borde de jaune au-delà du seuil et allume la jauge concernée (`v06`, `v07`).
  - Il reste à 60 images/s avec le processeur ralenti 4 fois : médiane 16,7 ms, aucune image au-dessus de 50 ms.
- **La sobriété du chargement.**
  - Tone.js (346 Ko) ne se charge qu'au clic sur « Musique » (vérifié sur le réseau).
  - Le mouvement réduit coupe proprement les animations (`v10`, `v11`).
  - Le mode sombre garde le même univers.
