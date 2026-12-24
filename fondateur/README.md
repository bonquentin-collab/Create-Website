# Dilution, le jeu du fondateur

Un jeu de cartes à deux choix (glisser à gauche ou à droite) sur le parcours d'un fondateur de startup. Vous levez des
fonds, signez des term sheets, recrutez, survivez aux crises… et découvrez à la vente ce que vous touchez vraiment.

Le sujet central est la dilution qu'on ne voit pas venir : un BSA AIR qui ne change rien le jour de la signature, un pool
BSPCE créé avant la levée, une anti-dilution qui se réveille pendant une crise, une préférence de liquidation
participative qui passe devant vos actions à la vente.

En ligne : https://bonquentin-collab.github.io/Create-Website/fondateur/

## Ce que le joueur voit

- **Quatre jauges** (Trésorerie, Équipe, Produit, Investisseurs) : si l'une tombe à zéro, la partie s'arrête.
- **La galette** : votre part du capital. La fève indique qui contrôle le board. Avant un choix, un point annonce les
  jauges qui vont bouger, mais seule la dilution visible (l'argent du nouvel investisseur) est annoncée sur la galette.
- **Les outils pédagogiques**, pour qui veut comprendre :
  - « Décrypter cette offre » : ce que dit chaque clause, le calcul pas à pas (pré-money effective, prix par action,
    conversion du BSA AIR, anti-dilution, part réelle contre règle de trois) et ce que vous toucheriez à la vente ;
  - « Pourquoi ? » sous la carte et le journal : chaque variation de votre part avec son explication ;
  - le lexique : définition simple, exemple chiffré et piège pour chaque terme, cliquable depuis les cartes ;
  - le mode prof : surligne les clauses piégeuses et signale toute la dilution, même différée ;
  - l'écran de fin : ce que vous pensiez toucher, ce que vous touchez, le film de la dilution et la cascade, avec une
    image de résultat à partager (« J'ai fini avec 12,4 % de ma boîte »), dessinée dans le navigateur.
- **Le geste** : la carte suit le doigt ou la souris et penche ; son bandeau annonce le choix et les jauges qu'il
  touchera (sans dire dans quel sens). Au-delà du seuil, la carte s'entoure de jaune ; un geste vif suffit. Relâchée
  avant, elle revient avec un rebond. À la souris, survoler un bord de la carte la penche déjà de ce côté. Les cartes de
  récit portent le portrait du personnage en grand ; la suivante monte de la pioche.
- **Les réactions** : un tampon « Signé », « Refusé » ou « Vendu » claque sur la carte avant qu'elle parte ; les jauges
  qui bougent affichent leur écart ; la galette se redécoupe en direct et votre part défile ; une levée fait pleuvoir
  des billets dans la trésorerie ; un coup dur secoue l'écran. Le mois en cours défile comme un compteur. Tout est
  coupé si le système demande moins d'animations.
- **Le choc de dilution** : quand une levée vous dilue plus que la règle de trois (pool BSPCE créé avant le fonds,
  conversion d'un BSA AIR plafonné, anti-dilution d'un fonds déjà là), une fenêtre s'ouvre d'elle-même. Elle montre
  l'escalier de votre part, mécanisme par mécanisme (les marches cachées en rose hachuré, la promesse en pointillé
  vert), puis la formule de chaque marche avec les vrais chiffres de la partie. On la rouvre depuis le journal.
- **Les histoires** : Inès (le partage du capital entre cofondateurs) et Marc-Antoine (un fonds pressé de revendre) ont
  des histoires à embranchements qui reviennent au fil de la partie et se souviennent de vos choix.
- **Les répliques** changent d'une partie à l'autre (accroches des fonds, cartes fréquentes), sans changer les règles.
- **Le son** : sons courts fabriqués par le code (bouton « Son », mémorisé). **La musique** est coupée par défaut ;
  le bouton « Musique » la télécharge et la lance. Elle s'assombrit quand il reste moins d'un an de trésorerie.
- **La reprise et le défi** : une partie interrompue reprend où elle en était. À la fin, « Copier le lien du défi »
  donne un lien qui rejoue la même pioche (même graine) : votre ami doit faire mieux que votre gain.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | la page du jeu |
| `css/style.css`, `css/jeu.css` | système visuel (feutre bleu, papier, surligneurs, galette) |
| `js/captable.js` | moteur de cap table, sans DOM : levées, pool, anti-dilution, BSA AIR, cascade |
| `js/etat.js` | état d'une partie et petits outils (jauges, journal, dilution expliquée) |
| `js/moteur.js` | règles : mois qui passent, levées et offres, ventes, fins, aperçus, décryptage et décomposition de la dilution |
| `js/regles.js` | les chiffres des règles (multiplicateurs de valorisation, BSA AIR, dette, secondaire…), utilisés à la fois par le moteur et par les textes des cartes |
| `js/partie.js` | hasard reproductible (graine), avancée d'une partie, rejeu d'une suite de choix (reprise et défi) |
| `js/histoires.js` | moteur des histoires ink : une histoire devient une carte, ses étiquettes agissent sur la partie |
| `histoires/*.ink` | textes des histoires, en [ink](https://www.inklestudios.com/ink/) ; compilés dans `js/contenus/fr/histoires.js` par `node tools/fondateur/compiler-histoires.mjs` |
| `js/contenus/fr/variantes.js` | petite grammaire de répliques à variantes, tirées selon la graine et le mois |
| `js/contenus/fr/arcs.js` | branchement des histoires sur la partie (quand elles commencent, ce que font leurs étiquettes) |
| `js/son.js`, `js/musique.js` | sons (ZzFX) et musique générée (Tone.js, chargée au premier clic) |
| `js/vendor/` | bibliothèques copiées telles quelles, avec leur licence : ZzFX, inkjs, Tone.js (toutes MIT) |
| `img/` | textures CC0 de papier et de feutre (ambientCG), sources dans `img/SOURCES.md` |
| `EQUILIBRE.md` | rapport des bots d'équilibrage (voir plus bas) |
| `js/cadres/` | cadres nationaux (`fr.js`) : noms des instruments, usages, financements locaux |
| `js/contenus/fr/` | cartes, personnages, textes, lexique et mise en forme en français |
| `js/ui.js` | interface : rendu, glisser, fenêtres pédagogiques |
| `js/effets.js` | effets visuels : tampon, écarts flottants, pluie de billets, secousse, compteurs |
| `js/partage.js` | image de résultat de fin de partie et partage (natif sur téléphone, sinon téléchargement) |
| `js/portraits.js`, `js/galette.js`, `js/icones.js` | dessins en SVG |
| `maquettes/` | maquettes d'intention (HTML et captures) |

## Ajouter un autre pays

Le moteur ne manipule que des notions neutres (`convertible`, `stockOptions`, préférences…). Pour un cadre européen ou
un autre pays :

1. copier `js/cadres/fr.js` (par exemple en `de.js`) et l'enregistrer dans `js/cadres/index.js` ;
2. créer `js/contenus/<langue>/` sur le modèle de `contenus/fr/` (cartes universelles traduites, cartes propres au pays,
   lexique avec les noms locaux : VSOP, Wandeldarlehen…) ;
3. importer ces contenus dans `js/ui.js` à la place de `contenus/fr/`.

## Simplifications assumées

Chiffres stylisés ; séries d'actions de préférence traitées pari passu ; pool BSPCE compté comme entièrement
attribué ; pas de fiscalité ; un seul fondateur joueur. Ce jeu n'est ni un conseil juridique ni un conseil financier.

## Écrire une carte

Une carte est un objet de `js/contenus/fr/cartes.js` : `{ id, qui, texte, g, d, cond, poids, unique, delai }`. Chaque
choix (`g` à gauche, `d` à droite) a un `label`, ses effets sur les jauges écrits en données (`jauges: { equipe: -5 }`)
et, si besoin, un `effet(e, rng)` programmé. Un nombre qui apparaît à la fois dans le texte et dans le calcul se met
dans `js/regles.js` : le texte l'écrit avec `pc()`, `me()` ou `ke()`, et le test de cohérence vérifie que l'effet annoncé
est bien celui qui se produit.

## Tests et outils

`npm install` puis `npm test` à la racine du dépôt :
- calculs de la cap table (levées, pool, BSA AIR, anti-dilution, cascade) et 300 parties jouées au hasard ;
- tests de propriétés avec [fast-check](https://fast-check.dev/) (`tests/fondateur-proprietes.test.mjs`) : des milliers
  de levées tirées au hasard vérifient que les parts font toujours 100 %, que le pool atteint sa cible, que
  l'anti-dilution n'aide jamais le fondateur, que la cascade distribue exactement le prix… `FC_RUNS=3000 npm test` pour
  chercher plus loin ;
- cohérence entre textes et effets (`tests/fondateur-regles.test.mjs`) ;
- équilibre (`tests/fondateur-equilibre.test.mjs`) : aucune partie bloquée, toutes les cartes tirées, part de l'équipe
  après le Seed proche des repères Carta, un joueur attentif fait mieux qu'un joueur au hasard ;
- histoires : le module compilé est à jour et chaque passage se lit.

`node tools/fondateur/equilibre.mjs 500 fondateur/EQUILIBRE.md` refait le rapport d'équilibrage : quatre bots (au
hasard, signe tout, négociateur, joueur appliqué) jouent 500 parties chacun avec les mêmes graines, et le rapport
compare la part des fondateurs après chaque levée aux médianes de Carta.

Rien n'est envoyé : tout se calcule dans le navigateur. Le mode prof, le meilleur score, le choix du son et la partie
en cours (sa graine et ses choix) sont gardés dans le `localStorage` du visiteur.
