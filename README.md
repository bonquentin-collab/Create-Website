# La grande transmission

Outil citoyen en trois espaces, **Héritage**, **Retraites** et **Santé**, chacun découpé en trois pages :
**Comprendre** (contexte et chiffres), **Simuler** (simulateurs et leurs effets) et **Méthode**. Une page
d'accueil (`index.html`) mène aux deux espaces ; un interrupteur Héritage | Retraites est présent partout.

L'espace Héritage (`heritage.html`, `heritage-simuler.html`) part de l'impôt sur les grandes successions (IGS)
proposé par la Fondation Jean-Jaurès en novembre 2024 et répond à deux questions :

- **Mon héritage** : combien paierais-je avec le droit actuel, et avec la réforme ?
- **Mon salaire**, en deux onglets. D'abord le gain direct sur le salaire si une part des recettes allait
  aux actifs. Ensuite **salaire ou services publics** : chacun répartit les recettes entre le salaire net des actifs et des services publics
  (école, hôpital, recherche, transition écologique, logement, justice), comparés à leur budget actuel.
  La répartition se partage par un lien. L'étude, elle, affecte les recettes à la transition écologique,
  à la recherche et à l'éducation : le reste est une variante du simulateur.

L'espace **Retraites** (`retraites.html`, `retraites-simuler.html`) propose six réformes à essayer, précédées d'une comparaison « à rendement égal » de l'IPP (note n° 129) :

- **TVA sociale** : une hausse de TVA dont toute la recette baisse la CSG des actifs ; gain sur la paie,
  hausse des prix, effet sur les retraités.
- **CSG des retraités** alignée sur celle des actifs (9,2 %), taux normal seul ou taux médian et normal, recette
  nette (calée sur l'IPP) reversée aux actifs.
- **Abattement de 10 %** sur les pensions supprimé ou plafonné, recette calée sur l'IPP, hausse d'impôt d'un foyer.
- **Retraites sans impôts** : la décomposition du financement des retraites (COR, juin 2026), le choix des
  ressources jugées « logiques », ce que cela coûterait aux retraités ou aux actifs, et l'usage de l'argent
  public libéré (salaires ou services publics).
- **Plafond des pensions** : toute pension au-delà d'un plafond choisi y est ramenée ; l'économie est répartie
  par l'utilisateur entre salaires et services publics.
- **Gel des hautes pensions** : pas de revalorisation de la pension de base au-delà d'un seuil ; économie,
  retraités concernés, perte et poids dans leur épargne.
- Calage sur l'IPP (2026) : économie nette pour les finances publiques, option « futurs retraités » (baisse du
  taux d'annuité à la liquidation) et valeur d'un trimestre.
- **Retraités et actifs : qui vit le mieux ?** Dans l'esprit du graphique du Financial Times (J. Burn-Murdoch,
  2025) : niveaux de vie médians des retraités et des personnes en emploi de 1996 à 2024 (Insee), par âge,
  et où les mèneraient les réformes réglées dans les onglets, cumulées au choix. Un premier onglet,
  « Logement et patrimoine », compare jeunes et retraités sur leurs besoins : loyers imputés (COR),
  propriétaires et endettement selon l'âge (Insee), taux d'épargne (Insee).

Les recettes de l'IGS sont recalculées avec le modèle du classeur de l'étude (flux successoral, piliers 1 et 2) :
scénario « Étude 2024 » ou « Actualisé 2026 », hypothèses réglables dans Héritage › Comprendre, reprises par Simuler.

Chaque page Méthode propose un classeur Excel (`site/chiffrages/`) qui refait les calculs avec des formules
modifiables ; il est généré par `tools/chiffrages/construire.sh`.

L'espace **Santé** (`sante.html`, `sante-simuler.html`) montre qui finance et qui utilise la santé selon l'âge,
puis simule qui doit payer : retraités (CSG des pensions au taux normal alignée, cotisation maladie sur les
pensions de base), plus gros consommateurs de soins (franchises et participations, ticket modérateur, ALD),
médecins (dépassements d'honoraires plafonnés ou taxés), complémentaires (TSA, forfait social des contrats
d'entreprise), et qui protéger (bouclier santé). Effort ajouté par âge, par niveau de vie et par niveau de dépense.

La page **Bilan** (`bilan.html`) additionne les mesures réglées dans les trois espaces sans double compte : chaque
recette n'a qu'un usage (la CSG des retraités finance soit la baisse de CSG des actifs, soit l'Assurance maladie),
les effets croisés sont chiffrés et expliqués (TVA sociale et alignement de la CSG, gel des pensions et assiette de
la CSG, impôt sur le revenu, revalorisation des pensions), avec l'effet cumulé sur les niveaux de vie.

Site en ligne : https://bonquentin-collab.github.io/Create-Website/

Le dépôt héberge aussi **EU Funding Gateway**, un guichet unique non officiel des financements européens ouverts
(subventions, appels d'offres, fonds régionaux, instruments financiers), mis à jour à la demande :
https://bonquentin-collab.github.io/Create-Website/financements-ue/ (voir [`financements-ue/README.md`](financements-ue/README.md)).

Il héberge enfin l'**Atlas de la Renaissance peinte**, une carte interactive de 41 œuvres avec douze tableaux
expliqués en détail : https://bonquentin-collab.github.io/Create-Website/atlas-renaissance/ (voir
[`atlas-renaissance/README.md`](atlas-renaissance/README.md)).

Il héberge aussi **Dilution**, un jeu de cartes à deux choix sur le parcours d'un fondateur de startup : levées,
term sheets, BSA AIR, pool BSPCE, anti-dilution, et à la fin la cascade de liquidation qui dit ce qu'on touche
vraiment. Chaque calcul est expliqué pas à pas : https://bonquentin-collab.github.io/Create-Website/fondateur/
(voir [`fondateur/README.md`](fondateur/README.md)).

## Travailler sur le site

- Lancer en local : `npm run serve`, puis ouvrir http://localhost:8000 (Python requis)
- Tests du moteur de calcul : `npm test` (Node 20 ou plus récent, aucune installation)
- Système visuel : [`DESIGN.md`](DESIGN.md)
- Animations et illustrations animées : agent [`animateur`](.claude/agents/animateur.md) (CSS natif d'abord, puis anime.js, Motion, Lottie, Konva ou two.js)
- Architecture et ajout de fonctionnalités (réformes, scénarios, sections) : [`site/ARCHITECTURE.md`](site/ARCHITECTURE.md)

## Déploiement

Le workflow `.github/workflows/site.yml` lance les tests sur chaque pull request et publie le dossier `site/`
sur GitHub Pages à chaque push sur `main` (avec `campagne/`, `financements-ue/` et `atlas-renaissance/`). Il collecte aussi, à la demande
(*Run workflow*), les données de `financements-ue/`. À activer une fois : Settings, puis Pages, puis Source « GitHub Actions ».

## Sources

- Fondation Jean-Jaurès, [« Face à la grande transmission, l'impôt sur les grandes successions »](https://www.jean-jaures.org/publication/face-a-la-grande-transmission-limpot-sur-les-grandes-successions/), novembre 2024
- Code général des impôts, art. 777, 779 et 990 I
- Insee : emploi fin 2024, Comptes de la Nation 2024 (salaires bruts)
- Logement et patrimoine : Insee, Les revenus et le patrimoine des ménages 2024 ; Insee Première n° 1815 ; COR juin 2026 (loyers imputés)
- Niveaux de vie : Insee, niveau de vie selon le statut d'activité et selon l'âge (ERFS 1996-2024) ; COR juin 2026 (composition des revenus, projections)
- Retraites : COR, rapport annuel juin 2026 ; CAE Focus n° 121 ; Fipeco ; Fondapol (Beaufret) ; DREES 2025
- TVA : DG Trésor, Trésor-Éco n° 371 (2025) ; Insee Analyses n° 43 (2019). CSG : CCSS mai 2026, Code de la sécurité sociale
- Budgets de référence : PLF 2025, crédits de paiement par mission ([données ouvertes de Bercy](https://data.economie.gouv.fr/explore/dataset/plf25-depenses-2025-selon-destination/)) ; PLFSS 2025, Ondam « établissements de santé »
