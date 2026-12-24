// L'histoire d'Inès : le partage du capital entre cofondateurs.
// Ce fichier s'écrit en ink (https://www.inklestudios.com/ink/). Après une modification, lancer :
//   node tools/fondateur/compiler-histoires.mjs
//
// Les étiquettes après # agissent sur la partie :
//   equipe +10, produit -5, investisseurs +5 : bougent les jauges ; tresorerie -30000, burn +4000 : l'argent
//   ceder 5 : vous cédez à Inès 5 % du capital, pris sur vos actions
//   depart : Inès quitte l'entreprise (le vesting décide de ce qu'elle garde)
//   drapeau nom : retient un fait pour la suite
//   qui avocat : ce passage est dit par un autre personnage (voir ROLES dans cartes.js)
//   pause 8 : l'histoire reprend au plus tôt 8 mois plus tard ; fin : l'histoire est terminée
// Le jeu renseigne les variables ci-dessous avant chaque passage.
VAR vesting = false
VAR mois = 0

Inès referme la porte de la salle de réunion, ce qui n'arrive jamais. « Au début, on a fait 60/40 parce que l'idée était à toi. Ça fait {mois} mois que je travaille autant que toi. Je voudrais qu'on en reparle. »
* [Rééquilibrer : lui céder 5 % du capital]
    Vous lui cédez 5 % du capital, pris sur vos actions. Elle relâche les épaules : « Merci. Je ne te le redemanderai pas. » Personne d'autre n'est dilué : c'est une cession entre vous deux, pas une création d'actions. # ceder 5 # equipe +12 # pause 9
    -> leaver
* [« L'idée vaut quelque chose »]
    « D'accord. » Elle sourit poliment. Dans une startup, un cofondateur qui se sent lésé ne le dit qu'une fois. # equipe -12 # drapeau inesFroissee # pause 7
    -> tentation

=== tentation ===
Inès pose son téléphone retourné sur la table. « Un concurrent m'a appelée. Directrice générale, salaire de marché, et des BSPCE. Je n'ai rien dit. Pour l'instant. »
* [Lui céder 3 % et un vrai salaire]
    Vous lui cédez 3 % du capital et augmentez son salaire de 4 k€ par mois. Elle reste, et vous le rappelle à chaque désaccord. # ceder 3 # burn +4000 # equipe +6 # pause 10
    -> leaver
* [« Si tu veux partir, pars »]
    {vesting: Elle part. Le vesting fait son travail : ce qu'elle n'a pas encore acquis revient à la société.|Elle part. Sans vesting, elle emporte toutes ses actions : une grosse part de votre capital appartient désormais à quelqu'un qui travaille chez un concurrent.} # depart # fin
    -> END

=== leaver ===
Maître Jean-Pierre glisse un document sur la table. « Il manque à votre pacte une clause de good leaver et de bad leaver. Si l'un de vous part en mauvais termes, il revend ses actions à bas prix. Inès est d'accord, elle demande seulement que la règle vaille pour vous deux. » # qui avocat
* [Signer la clause pour tous les deux]
    Le pacte est signé. Les investisseurs adorent ce genre de clause : elle dit que l'équipe ne se déchirera pas devant eux. # drapeau leaver # investisseurs +8 # fin
    -> END
* [« Entre nous, pas besoin »]
    Maître Jean-Pierre range son stylo, et sa facture. Les fonds poseront la question à la prochaine levée. # investisseurs -4 # fin
    -> END
