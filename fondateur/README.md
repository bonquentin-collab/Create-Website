# Dilution, le jeu du fondateur

Un jeu de cartes, en français ou en anglais, sur le parcours d'un fondateur de startup : chaque mois, une situation qu'on tire à gauche, à droite
ou, quand il y a une option intermédiaire, vers le haut. Les choix sont expliqués la première fois, puis la carte suffit
(« Afficher les choix » et les flèches du clavier restent disponibles). Vous levez des fonds, choisissez vos investisseurs, recrutez, survivez aux crises… et découvrez à la vente ce que
vous touchez vraiment.

Le sujet central est la dilution qu'on ne voit pas venir : un BSA AIR qui ne change rien le jour de la signature, un pool
BSPCE créé avant la levée, une anti-dilution qui se réveille pendant une crise, une préférence de liquidation
participative qui passe devant vos actions à la vente.

En ligne : https://bonquentin-collab.github.io/Create-Website/fondateur/

## Ce que le joueur voit

- **Un début différent à chaque partie** : le joueur choisit un secteur (logiciel SaaS, deeptech, défense) ou le
  laisse au hasard. L'équipe fondatrice (seul, à deux, à trois, avec un associé parti qui garde ses parts, avec une
  agence payée en actions) et la situation de départ (garage, client pilote, subvention, spin-off de laboratoire,
  ex-salarié d'un grand groupe, love money) sont tirées au hasard. Quelques ouvertures sont ensuite programmées à
  des mois différents : une variante du pacte (vesting, avocat, partage à 50/50), un premier financement parmi six
  (convertible, angels en actions, prêt d'honneur, accélérateur, concours, client qui paie d'avance), et ce qu'implique
  la situation de départ.
- **Les secteurs** changent le rythme : en deeptech, peu de revenus avant le prototype mais une valorisation tirée par
  la technologie ; en défense, des habilitations, des cycles d'achat publics et le contrôle des investisseurs étrangers.
  Chacun a ses propres cartes (`js/contenus/cartes/saas.js`, `deeptech.js`, `defense.js`).
- **Les thèmes communs** (`js/contenus/cartes/`) : fiscalité, ressources humaines, juridique, affaires courantes,
  chocs violents où aucune option n'est bonne, et des cartes de vie sans grand enjeu pour respirer.
- **Les dépenses après une levée** montent progressivement vers le rythme prévu (recrutements) : le runway affiché
  compte à ce rythme-là, environ dix-huit mois au closing.
- **Les levées** : toutes les offres arrivent ensemble sur une table (fonds « propre », fonds flatteur, corporate,
  club d'angels, fonds de croissance), avec des valorisations proches du marché français (Seed de 2 à 9 M€ de
  pré-money, Série A de 8 à 40 M€…). On choisit un **chef de file**, qui fixe la valorisation et les conditions, et
  éventuellement des fonds qui le **suivent** au même prix avec un ticket réduit. Un suiveur dont l'offre est plus de
  15 % sous la valorisation du chef de file refuse de suivre. Négocier une offre prend une à trois semaines ; écarter
  une offre ne prend pas de temps. Le texte rappelle la trésorerie restante, et quand elle est courte, qu'on n'a pas
  vraiment le choix.
- **Les conséquences** : une trentaine de cartes ne sortent jamais au hasard. Un choix les programme et elles reviennent
  quelques mois plus tard, avec un rappel du choix d'origine (« Suite de votre choix : … ») : le grand compte devient
  exigeant, la pub coûte de plus en plus cher, le fonds flatteur veut caser son neveu, la banque invoque ses covenants,
  le ratchet se rappelle à vous pendant la crise… Les liens choix → conséquence sont dans `js/contenus/fr/suites.js`.
- **Les dilemmes** (`js/contenus/fr/dilemmes.js`) : des choix sans bonne réponse évidente, où l'option la plus
  tentante coûte cher plus tard. Quitter la boîte pour un géant américain avant la fin de son vesting, hypothéquer son
  appartement, céder la place à un « CEO expérimenté », donner 5 % au CTO, protéger un commercial accusé de
  harcèlement, payer une rançon, déclarer 100 % de R&D pour la JEI, accepter un down round de ses propres
  investisseurs… Chacun programme ses conséquences.
- **La difficulté** : le produit s'use face à la concurrence, l'équipe se fatigue et la confiance s'érode chaque mois.
  En simulation (200 parties par profil), un joueur au hasard atteint une vente dans environ 30 % des cas, un joueur
  attentif dans environ 85 %.
- **Quatre jauges** (Trésorerie, Équipe, Produit, Investisseurs) : si l'une tombe à zéro, la partie s'arrête.
- **La galette** : votre part du capital. La fève indique qui contrôle le board. Au survol d'une carte de choix, un
  point annonce les jauges qui vont bouger ; sur la galette, seule la dilution visible est annoncée.
- **Le tableau de bord**, ouvert à la demande : cap table, chiffres (trésorerie, runway, MRR, burn) et board.
- **Les outils pédagogiques**, pour qui veut comprendre :
  - « Décrypter cette offre » : ce que dit chaque clause, le calcul pas à pas (pré-money effective, prix par action,
    conversion du BSA AIR, anti-dilution, part réelle contre règle de trois) et ce que vous toucheriez à la vente ;
  - « Pourquoi ? » sous la carte et le journal : chaque variation de votre part avec son explication ;
  - le lexique : définition simple, exemple chiffré et piège pour chaque terme, cliquable depuis les cartes ;
  - le mode prof : surligne les clauses piégeuses et signale toute la dilution, même différée ;
  - l'écran de fin : ce que vous pensiez toucher, ce que vous touchez, le film de la dilution et la cascade.

## Langues et pays

Au début de chaque partie, le joueur choisit sa **langue** (français ou anglais) et le **pays** de sa start-up. Les deux
sont indépendants : on peut jouer en anglais une start-up allemande.

Le pays change le vocabulaire et quelques règles, dans les deux langues :

| Pays | Société | Prêt convertible | Options salariés | Financement public | Crédit R&D | Notaire à chaque levée |
| --- | --- | --- | --- | --- | --- | --- |
| France | SAS | BSA AIR | BSPCE | Bpifrance | JEI | non |
| Allemagne | GmbH | Wandeldarlehen | VSOP | KfW | Forschungszulage | oui |
| Pays-Bas | BV | converteerbare lening | certificats STAK | RVO (Innovatiekrediet) | WBSO | oui |
| Espagne | SL | préstamo convertible | stock options | ENISA | déduction I+D | oui |
| Italie | Srl | SFP convertibles | stock option | Invitalia (Smart&Start) | credito d'imposta R&S | oui |

Il change aussi le nom des personnages (Inès devient Lena à Berlin, Sanne à Amsterdam…), le marché voisin où
s'étendre, l'autorité de protection des données, l'autorité de la concurrence, l'administration fiscale et quelques
clins d'œil (le cousin « chez EDF avec ses RTT » devient « chez Siemens, avec 30 jours de congés »).

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | la page du jeu |
| `css/style.css`, `css/jeu.css` | système visuel (feutre bleu, papier, surligneurs, galette) |
| `js/captable.js` | moteur de cap table, sans DOM : levées, pool, anti-dilution, convertibles, cascade |
| `js/etat.js` | état d'une partie (langue, pays, jauges, journal, dilution expliquée) |
| `js/moteur.js` | règles : mois qui passent, levées et offres, ventes, fins, aperçus, décryptage |
| `js/i18n.js` | langue et vocabulaire local : textes bilingues, étiquettes `{convertible}`, `{agence}`… |
| `js/cadres/` | un fichier par pays : vocabulaire en français et en anglais, personnages, notaire |
| `js/contenus/fr/` | logique et textes français des cartes, dilemmes (`dilemmes.js`), conséquences (`suites.js`), lexique |
| `js/contenus/en/` | textes anglais : cartes (par identifiant), journal, lexique, personnages |
| `js/contenus/aides.js` | outils pour écrire une carte bilingue en quelques lignes (`carte`, `suite`, `ensuite`, `donner`…) |
| `js/contenus/cartes/` | cartes bilingues par thème : ouvertures, secteurs, fiscalité, RH, juridique, vie, chocs, affaires |
| `js/contenus/index.js` | assemble les contenus dans la langue choisie ; début de partie, cartes générées (levées, ventes) et fins |
| `js/format.js`, `js/ui-textes.js` | nombres et textes de l'interface dans chaque langue |
| `js/ui.js` | interface : accueil, situation, cartes de choix, table des offres, fenêtres pédagogiques |
| `js/portraits.js`, `js/galette.js`, `js/icones.js` | dessins en SVG |
| `maquettes/` | maquettes d'intention (HTML et captures) |

La logique d'une carte (conditions, effets, conséquences) n'est écrite qu'une fois. Les cartes historiques sont dans
`contenus/fr/`, traduites par identifiant dans `contenus/en/` ; les nouvelles (`contenus/cartes/`) portent leurs deux
langues côte à côte. Dans les
textes, tout ce qui dépend du pays est une étiquette entre accolades, remplie au moment de l'affichage.

## Ajouter un pays

1. copier `js/cadres/de.js` (par exemple en `pt.js`), remplir le vocabulaire en français et en anglais, les personnages
   et `notaire` ;
2. l'enregistrer dans `js/cadres/index.js`.

Les tests vérifient qu'il ne manque aucune étiquette et qu'aucune `{…}` ne reste à l'écran.

## Ajouter une langue

1. ajouter la langue dans `LANGUES` (`js/i18n.js`), ses textes d'interface dans `js/ui-textes.js` et ses nombres dans
   `js/format.js` ;
2. créer `js/contenus/<langue>/` sur le modèle de `contenus/en/` et le brancher dans `js/contenus/index.js` ;
3. ajouter, dans chaque cadre de `js/cadres/`, le vocabulaire dans cette langue.

## Simplifications assumées

Chiffres stylisés ; séries d'actions de préférence traitées pari passu ; pool BSPCE compté comme entièrement
attribué ; pas de fiscalité ; un seul fondateur joueur. Ce jeu n'est ni un conseil juridique ni un conseil financier.

## Tests

`npm test` à la racine du dépôt : calculs de la cap table (levées, pool, BSA AIR, anti-dilution, cascade) et 300
parties jouées au hasard (aucune erreur, chaque partie se termine, la cascade distribue exactement le prix de vente).

Rien n'est envoyé : tout se calcule dans le navigateur. Seuls le mode prof et le meilleur score sont gardés dans le
`localStorage` du visiteur.
