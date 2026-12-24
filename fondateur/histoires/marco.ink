// L'histoire de Marc-Antoine Capital : un fonds pressé de rendre l'argent.
// Mêmes étiquettes que ines.ink, avec en plus :
//   sortie : une offre de rachat arrive dans la pioche
//   drapeau decoteConnue : les fonds suivants valorisent la société 10 % moins cher
VAR drag = false
VAR mois = 0
VAR controle_perdu = false

Marc-Antoine vous appelle un dimanche. « Petite question entre amis. Mes souscripteurs veulent voir de l'argent revenir. Je pourrais vendre une partie de mes actions à un fonds qui rachète des parts, avec une petite décote. Ça ne change rien pour toi, si ? »
* [« Vends, si ça t'arrange »]
    Il vend 40 % de sa ligne avec 35 % de décote. Rien ne bouge sur votre table, mais le prochain fonds connaîtra ce prix-là, et il s'en servira pour négocier. # investisseurs +6 # drapeau decoteConnue # pause 8
    -> acheteur
* [« Je préfère que tu restes »]
    « Bien sûr, bien sûr. » Le silence au bout du fil dure une seconde de trop. # investisseurs -8 # pause 6
    -> acheteur

=== acheteur ===
« J'ai déjeuné avec un industriel. Il adore ce que tu fais. Il pourrait racheter toute la boîte. {drag: Et tu te souviens du drag-along que tu as signé ? Si le board veut vendre, tout le monde vend. »|Je dis ça, je ne dis rien. »}
* [Rencontrer l'acheteur]
    Vous déjeunez. Il est charmant et pressé. Une offre de rachat arrive dans la semaine. # sortie # fin
    -> END
* [Gagner du temps]
    Vous parlez de feuille de route, de prochaine levée, de patience. Marc-Antoine note tout et ne retient rien. # investisseurs -6 # drapeau marcoPresse # pause 5
    -> pression

=== pression ===
{controle_perdu: Au conseil d'administration, Marc-Antoine pose une question simple : « Le CEO actuel est-il le bon pour la suite ? » Les investisseurs ont la majorité du board.|Marc-Antoine envoie un long courriel à tout le board, avocat en copie. Le mot « liquidité » y figure onze fois.}
* [Ouvrir un processus de vente]
    Une banque d'affaires est mandatée. Les acheteurs défilent, l'équipe s'inquiète. # equipe -8 # sortie # fin
    -> END
* [Trouver un fonds qui rachète ses parts]
    Après trois mois de démarches, un fonds de secondaire reprend sa ligne. Vous y avez perdu du temps, pas des actions. # produit -6 # investisseurs +10 # fin
    -> END
