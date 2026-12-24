> Revue du 24 décembre 2026 par l'agent `playtest-critic` du dépôt Games, sur la branche `claude/dilution-depots`. Les captures citées n'ont pas été versionnées. Rien de ce rapport n'est appliqué sans accord, sauf les répliques corrigées dans le commit « corrige des répliques relevées par la critique narrative ».

# Dilution : avis du playtesteur

## Ce que j'ai fait

- J'ai lu le README, EQUILIBRE.md, le moteur, l'interface et les 11 captures.
- J'ai joué 6 parties complètes dans le navigateur avec Playwright, dans trois styles. Zéro erreur dans la console sur les 6.
- J'ai relancé les bots (200 parties par stratégie). J'ai aussi écrit 6 petits scripts de mesure, joués sur 150 à 2 000 parties chacun.

Scripts, journaux et captures : `/tmp/claude-0/s/590637896516/scratchpad/revue/playtest/`.

| Partie | Style | Cartes | Durée machine | Lecture estimée* | Fin |
|---|---|---:|---:|---:|---|
| presse (graine aléatoire) | bureau, flèche droite à chaque carte | 56 | 24 s | 8,7 min | vente à 123 M€ au mois 55, **sans aucune levée** |
| presse, graine 2 | idem | 50 | 23 s | 8,4 min | vente à 142 M€ au mois 47 |
| lecteur (graine aléatoire) | mode prof, lit, choisit à moitié au hasard | **5** | 2 s | 1 min | **faillite au mois 5** |
| lecteur, graine 3 | mode prof, ouvre « Décrypter », négocie | 44 | 22 s | 7,5 min | produit dépassé au mois 42 |
| mobile (graine aléatoire) | 390 px, glisse au doigt, au hasard | 55 | 40 s | 8,7 min | vente à 32,8 M€ au mois 54 |
| mobile, graine 5 | idem | 86 | 64 s | 13,2 min | vente à 27,3 M€ au mois 83 |

\* Nombre de mots affichés lus à 230 mots par minute, plus 1,5 s de décision par carte. Une vraie partie dure donc 8 à 13 minutes.

## Trois points forts

1. **La pédagogie tombe pile au moment du choix.** « Décrypter cette offre » donne votre part avant de signer : « 60,0 % → 45,6 % » (`playtest/lecteur3-decrypter.png`). La fenêtre de choc montre l'escalier avec les chiffres de la partie : « règle de trois 45,7 %, vous finissez à 41,1 %, 4,6 points, 1,7 M€ » (capture 07). Les marches cachées sont roses **et** hachurées, donc lisibles par un daltonien. C'est le meilleur moment du jeu.
2. **Le geste est soigné.** Il y a un seuil à 110 px et un geste vif suffit (0,6 px/ms). La carte rebondit si on la lâche trop tôt et penche au survol de la souris. Le tampon, les billets et les sons (fabriqués par le code) répondent tout de suite (`ui.js`, `brancherGlisser`). J'ai joué deux parties entières au doigt sur mobile sans aucun raté. Si le système demande moins d'animations, le jeu le respecte, côté JS (`reduit`) comme côté CSS.
3. **Les textes ont du ton, et le contenu est bien réparti.** Gérard trouve votre contre-offre « très 2021 ». Marc-Antoine dit « appelle-moi Marco ». Le journal explique chaque variation de votre part (capture 06). Toutes les cartes sortent : les bots en tirent 119 679 et aucune ne manque. Les graines rendent chaque partie rejouable à l'identique et permettent le défi entre amis.

## Changements prioritaires

### 1. Ne plus tuer le joueur qui négocie Gérard (pic de difficulté au début)
**Observation.** Au mois 0, négocier le BSA AIR de Gérard échoue une fois sur deux (`regles.js` : `chance: 0.5`). Dans ce cas, on démarre avec 140 k€ et 7 mois de runway. Or aucune levée ne peut s'ouvrir avant le mois 6 (`moteur.js`, `doitLever` : `e.mois < 6`). Sur 2 000 parties jouées au hasard :
- quand Gérard part, **30 % des parties meurent avant le mois 8** (147 sur 496) ;
- quand il signe, presque aucune ne meurt (1 sur 1 504).

Ma partie « lecteur » s'est arrêtée là : faillite au mois 5, après 5 cartes. Le journal ne contient que le vesting et « Gérard part jouer au golf ». L'écran de fin dit alors « vous avez appris ce qu'est une préférence de liquidation », alors qu'il n'y a aucun investisseur (`playtest/lecteur-fin.png`). Ce texte s'affiche dans 125 parties au hasard sur 1 000.

**Changement.**
- Si la négociation échoue, Gérard met quand même un petit ticket, ou la carte Bpifrance (ou l'aide familiale) arrive avant le mois 6.
- Ou bien on autorise une levée d'urgence dès que le runway passe sous 3 mois.
- On adapte le texte de fin quand il n'y a pas de préférences.

**Impact attendu.** Les morts avant le mois 12 passent d'environ 8 % à environ 1 % des parties au hasard. Surtout, le premier réflexe que le jeu veut enseigner (négocier) cesse d'être puni.

### 2. Remplir la seconde moitié : une deuxième levée, et une anti-dilution qui se déclenche vraiment
**Observation.** Pour le joueur appliqué, la partie compte 37 cartes après la première levée (médiane), **avec 0 événement de capital** pendant ce temps. La plus longue série de cartes sans rien sur le capital est de 35, soit plus de la moitié de la partie et environ 6 minutes de gestion de jauges hors sujet. La série A n'arrive que dans 12 parties sur 300 (4 %).

Le README promet « une anti-dilution qui se réveille pendant une crise ». Pourtant le ratchet ne s'est **jamais** déclenché chez les bots (0 sur environ 1 400 levées). Au hasard, l'anti-dilution joue 1 fois en 500 parties, alors que 167 de ces parties ont signé un ratchet.

**Changement.**
- Prévoir une série A (ou un tour de crise) 12 à 18 mois après le seed. Aujourd'hui, `doitLever` exige un runway sous 18 mois après 18 mois d'attente ; il faut forcer cette levée.
- Prévoir une carte « krach du marché » qui, si un ratchet a été signé, déclenche une levée en baisse.
- En échange, raccourcir la partie à environ 35 cartes.

**Impact attendu.** Deux levées par partie au lieu d'une (0,93 aujourd'hui). La leçon ratchet et anti-dilution arrive enfin chez le joueur. Les plateaux de 35 cartes disparaissent.

### 3. Faire payer le fait de ne pas lire (la récompense contredit la leçon)
**Observation.**
- « Signe tout » ne perd jamais : 0 % de faillite, 100 % de vente. Il gagne autant que le joueur appliqué : 45,2 M€ contre 43,3 M€ sur 500 parties, 42,0 M€ contre 48,4 M€ sur 200. Ma partie « presse » (flèche droite seulement) a vendu à 123 M€.
- Le grand moment de l'écran de fin, « ce que vous pensiez toucher » contre « ce que vous touchez », ne mord presque jamais. Un écart de plus de 10 % n'apparaît que dans 0,3 % des parties du joueur appliqué et 17 % de celles de « Signe tout ». L'écart médian est de 0 %.
- Même en signant exprès l'offre de Marc-Antoine (2x participative, ratchet, drag), la préférence ne coûte que 5,1 % à la vente (médiane, 295 parties). Cause : `genererSortie` fixe le prix de rachat à partir de la dernière post-money, multipliée par 0,55 à 2,05. La valorisation gonflée du fonds flatteur gonfle donc aussi les offres de rachat. La plupart des ventes passent largement au-dessus des préférences.
- Le joueur appliqué choisit le côté droit 61 % du temps. Toujours à gauche, on meurt en 18 cartes ; toujours à droite, on gagne.

**Changement.**
- Fonder le prix de rachat sur la valeur de marché (`valoMarche`), pas sur la post-money.
- Ajouter des ventes « modestes », entre 1 et 2 fois le total des préférences.
- Rééquilibrer quelques cartes pour que « oui » soit le choix risqué environ une fois sur deux.

**Impact attendu.** Le score suit la lecture des term sheets. L'écran de fin montre un vrai écart dans une bonne part des parties où un piège a été signé. Appuyer sur la flèche droite en boucle ne gagne plus.

### 4. Garder le « choc de dilution » pour les vrais pièges, et corriger son titre
**Observation.**
- La fenêtre s'ouvre sur 95 à 100 % des levées (bots). Dans mes 3 parties avec levée, elle portait chaque fois le même titre : « Le pool BSPCE est passé avant vous ».
- Ce titre contredit la term sheet quand le pool est « créé après la levée ». Comparer la capture 05 (Hexaflow : « créé après la levée ») et la capture 07 (même levée : « passé avant vous »). Le titre est fixe dans `ui.js`, ligne 635.
- Le mode prof ne surligne le pool qu'à partir de 15 % créé avant la levée, mais le choc s'ouvre aussi pour un pool à 10 %. Ce qui ne s'évite pas ne peut pas surprendre deux fois.

**Changement.**
- Ouvrir la fenêtre d'elle-même seulement quand la perte vient d'une clause refusable : pool de 15 % ou plus créé avant la levée, BSA AIR plafonné, anti-dilution. Dans les autres cas, laisser le ruban « Pourquoi ? ».
- Écrire un titre propre au pool créé après la levée (« Le pool créé après la levée vous dilue aussi »).

**Impact attendu.** Le choc redevient un événement rare et mérité. On supprime une contradiction visible dans un jeu dont le sujet est la précision.

### 5. Finitions et accessibilité (corrections rapides)
- **La dernière carte reste hors de l'écran après la fin.** La page fait 1 657 px de large pour une fenêtre de 1 280 px, et 1 038 px sur un téléphone de 390 px. Il y a donc un défilement horizontal sous l'écran de fin (capture 10, `playtest/debord.cjs` : `ARTICLE.carte#carte right=1657`).
- **Au clavier, les flèches choisissent sans aperçu.** Les points sur les jauges n'apparaissent qu'au survol, au focus d'un bouton ou pendant le glisser (`ui.js`, lignes 484 à 488). Or les flèches sont le contrôle annoncé.
- **Lecteur d'écran.** Seuls la carte, le calendrier et deux zones de statut ont `aria-live`. Les écarts de jauges et « −4,2 pt » sur votre part ne sont jamais lus : on entend la carte suivante, pas la conséquence de son choix.
- **« Runway illimité » alors qu'on perd de l'argent** (capture 04 : MRR 118 k€, burn 133 k€). `runway` renvoie 99 au-delà de 99 mois et l'affichage traduit cela par « illimité ». Mieux vaut écrire « plus de 8 ans ».
- **Le son est actif par défaut.** C'est correct : les sons sont doux, la musique est coupée par défaut et le bouton est accessible (`aria-pressed`).

## Grille, en bref

- **Boucle.** Très bonne au geste. Mais la décision perd vite de l'enjeu : toujours à droite, on gagne (point 3).
- **Clarté.** Les clauses sont très bien expliquées. Les jauges sont lisibles par leur hauteur, pas seulement par la couleur. En revanche, le choc dit parfois l'inverse de la term sheet (point 4).
- **Rythme.** Un pic de mort précoce au mois 5 à 8 (point 1), puis un plateau de 35 cartes après le seed (point 2). Une partie dure de 44 à 86 cartes, soit 8 à 13 minutes.
- **Écart aux intentions.** Les mécanismes promis dans le README ne se produisent presque pas : anti-dilution qui se réveille, préférence qui « passe devant » à la vente, découverte à la vente. Celui qui revient tout le temps, le pool, n'est plus une surprise.
- **Accessibilité.** Mouvement réduit et daltonisme : bien traités. Clavier : jouable, mais sans aperçu. Lecteur d'écran : les conséquences ne sont pas annoncées. Son : coupable, et la musique est coupée par défaut.

## Verdict

**Excellent outil pédagogique autour de la levée, jeu encore peu tendu.**

Les 15 premières cartes et le moment de la term sheet sont vraiment réussis. On comprend la dilution cachée avec ses propres chiffres, et c'est rare. Mais la partie se joue une seule levée à la fois, puis s'étire sans rapport avec le sujet. Et le jeu ne récompense pas ce qu'il enseigne : celui qui signe tout sans lire gagne autant que celui qui lit.

Ordre conseillé :
1. Corriger les points 1 et 5 : petits changements, effet immédiat.
2. Faire le point 3, qui rend la leçon payante.
3. Faire les points 2 et 4, qui donnent au jeu une deuxième moitié.

Pour vérifier : après ces changements, relancer `equilibre.mjs`. On doit voir que « Signe tout » gagne nettement moins que le joueur appliqué, qu'il y a environ 2 levées par partie et que le ratchet se déclenche dans plus de 0 % des parties.
