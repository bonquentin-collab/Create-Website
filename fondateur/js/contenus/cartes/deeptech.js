// Cartes propres à la deeptech : du temps, du matériel, des brevets, et des industriels qui hésitent.
import { carte, suite, note, clause, ensuite, donner, payer, bouger, secteur, et, etapeMin, avecInvestisseurs, voixDuBoard, proposerRachat, present } from '../aides.js';

const deep = secteur('deeptech');
const proto = (e) => !!e.drapeaux.prototype;
const sansProto = (e) => !e.drapeaux.prototype;

export const DEEPTECH = [
  // ───────── Les suites de l'ouverture ─────────
  suite({
    id: 'deeptech-demonstrateur', qui: 'professeure',
    texte: ['« Le démonstrateur fonctionne. Sur la paillasse. À 20 °C. Les industriels ont poliment applaudi et demandé quand ils pourraient tester en conditions réelles. »', '"The demonstrator works. On the lab bench. At 20°C. The industrial buyers applauded politely and asked when they could test it in real conditions."'],
    options: [
      ['Lancer le vrai prototype', 'Start the real prototype', (e) => { e.burn += 8_000; bouger(e, { investisseurs: 6 }); ensuite(e, 'deeptech-prototype', 14, ['Vous avez lancé le vrai prototype', 'You started the real prototype']); }],
      ['Vendre le démonstrateur tel quel', 'Sell the demonstrator as is', (e) => { e.mrr += 3_000; bouger(e, { produit: -8 }); ensuite(e, 'deeptech-prototype', 20, ['Vous avez d’abord vendu le démonstrateur', 'You sold the demonstrator first']); }],
    ],
  }),
  suite({
    id: 'deeptech-prototype', qui: 'professeure', cond: sansProto,
    texte: (e) => (e.jauges.produit > 45
      ? ['« Le prototype tient en conditions réelles. Trois industriels veulent des préséries. Pour la première fois, on a quelque chose à vendre. »', '"The prototype holds up in real conditions. Three manufacturers want pre-series units. For the first time we have something to sell."']
      : ['« Le prototype marche, à moitié. Il faut six mois de plus pour la fiabilité. Les industriels acceptent d’attendre, pas de payer. »', '"The prototype works, halfway. Reliability needs six more months. The manufacturers accept to wait, not to pay."']),
    options: [
      [(e) => (e.jauges.produit > 45 ? 'Lancer les préséries' : 'Encore six mois'), (e) => (e.jauges.produit > 45 ? 'Launch pre-series' : 'Six more months'), (e) => {
        if (e.jauges.produit > 45) { e.drapeaux.prototype = true; e.mrr += 6_000; bouger(e, { investisseurs: 12, produit: 6 }); note(e, ['Prototype validé', 'Prototype validated'], ['Les fonds deeptech attendaient ce moment : votre valorisation change de catégorie.', 'Deeptech funds were waiting for this: your valuation moves up a league.']); }
        else { bouger(e, { produit: 10 }); ensuite(e, 'deeptech-prototype', 6, ['Le prototype n’était pas assez fiable', 'The prototype was not reliable enough']); }
      }],
    ],
  }),

  // ───────── Les cartes du secteur ─────────
  carte({
    id: 'deep-brevet', qui: 'avocat', cond: deep, unique: true,
    texte: ['« Déposer le brevet en Europe seulement : 40 000 €. Dans le monde entier : 250 000 € sur trois ans. Sinon, il suffit de lire la publication pour vous copier en Chine. »', '"Filing the patent in Europe only: €40,000. Worldwide: €250,000 over three years. Otherwise anyone can read the publication and copy you in China."'],
    options: [
      ['Ne rien déposer, garder le secret', 'File nothing, keep it secret', (e) => { e.drapeaux.secret = true; bouger(e, { investisseurs: -8 }); }],
      ['Europe seulement', 'Europe only', (e) => { e.tresorerie -= 40_000; bouger(e, { investisseurs: 4 }); }],
      ['Le monde entier', 'Worldwide', (e) => { e.tresorerie -= 120_000; e.burn += 4_000; bouger(e, { investisseurs: 10 }); e.drapeaux.brevetMonde = true; }],
    ],
  }),
  carte({
    id: 'deep-brevet-conteste', qui: 'avocat', cond: et(deep, (e) => e.mois >= 14), unique: true,
    texte: (e) => (e.drapeaux.brevetMonde
      ? ['« Un groupe japonais conteste votre brevet. Vous avez les moyens de vous défendre : il est solide et couvre l’Asie. »', '"A Japanese group is challenging your patent. You can defend it: it\'s solid and covers Asia."']
      : ['« Un groupe japonais a déposé un brevet très proche du vôtre, là où vous n’êtes pas protégés. Il propose une licence croisée. Ou un procès. »', '"A Japanese group filed a patent very close to yours, where you\'re not protected. It offers a cross-licence. Or a lawsuit."']),
    options: [
      ['Licence croisée', 'Cross-licence', (e) => { if (!e.drapeaux.brevetMonde) { e.croissanceBonus -= 0.02; bouger(e, { investisseurs: -5 }); } else e.tresorerie += 150_000; }],
      ['Aller au procès', 'Go to court', (e, rng) => { payer(e, 3); if (e.drapeaux.brevetMonde || rng() < 0.3) bouger(e, { investisseurs: 10 }); else { bouger(e, { investisseurs: -15, produit: -8 }); note(e, ['Procès perdu', 'Lawsuit lost'], ['Vous ne pouvez plus vendre en Asie.', 'You can no longer sell in Asia.']); } }],
    ],
  }),
  carte({
    id: 'deep-salle-blanche', qui: 'professeure', cond: et(deep, sansProto), unique: true,
    texte: ['« La salle blanche du laboratoire est réservée pour les six prochains mois. On peut louer celle d’un industriel : 25 000 € par mois. Ou attendre. »', '"The lab\'s clean room is booked for the next six months. We can rent an industrial one: €25,000 a month. Or wait."'],
    options: [
      ['Attendre', 'Wait', (e) => { e.suites.forEach((s) => { if (s.id === 'deeptech-prototype') s.mois += 5; }); bouger(e, { equipe: -6 }); }],
      ['Louer six mois', 'Rent for six months', (e) => { e.tresorerie -= 150_000; e.suites.forEach((s) => { if (s.id === 'deeptech-prototype') s.mois = Math.max(e.mois + 1, s.mois - 3); }); }],
    ],
  }),
  carte({
    id: 'deep-composant', qui: 'cto', cond: deep, delai: 20,
    texte: ['« Notre fournisseur unique de composants a une usine à Taïwan. Délai de livraison : passé de six à quarante semaines. »', '"Our single component supplier has a factory in Taiwan. Lead time: from six to forty weeks."'],
    options: [
      ['Attendre', 'Wait', (e) => { e.mrr *= 0.85; bouger(e, { produit: -8 }); }],
      ['Stock de deux ans, payé d’avance', 'Two years of stock, paid upfront', (e) => { payer(e, 4); bouger(e, { produit: 4 }); }],
      ['Redessiner la carte', 'Redesign the board', (e) => { e.burn += 7_000; bouger(e, { produit: -4, equipe: -5 }); e.drapeaux.secondeSource = true; }],
    ],
  }),
  carte({
    id: 'deep-these', qui: 'professeure', cond: deep, unique: true,
    texte: ['« Mon meilleur doctorant veut publier sa thèse. Elle décrit votre procédé en détail. Il soutient dans trois mois et refuse le huis clos : “la science appartient à tous”. »', '"My best PhD student wants to publish his thesis. It describes your process in detail. He defends in three months and refuses confidentiality: \'science belongs to everyone\'."'],
    options: [
      ['Laisser publier', 'Let him publish', (e) => { bouger(e, { investisseurs: -8, equipe: 4 }); e.drapeaux.publie = true; }],
      ['L’embaucher avant', 'Hire him first', (e) => { e.burn += 6_000; bouger(e, { produit: 6 }); }],
      ['Déposer un brevet en urgence', 'File an urgent patent', (e) => { e.tresorerie -= 35_000; bouger(e, { investisseurs: 3 }); }],
    ],
  }),
  carte({
    id: 'deep-industriel-exclu', qui: 'corporate', cond: et(deep, (e) => e.mois >= 8), unique: true,
    texte: ['« Nous finançons votre industrialisation : 2 M€. En échange, l’exclusivité mondiale sur notre marché pendant dix ans, et un droit de préemption si vous vendez. »', '"We\'ll fund your industrialisation: €2M. In exchange, global exclusivity in our market for ten years, and a right of first refusal if you sell."'],
    options: [
      ['Refuser', 'Refuse', (e) => bouger(e, { investisseurs: 3 })],
      ['Exclusivité de trois ans seulement', 'Three-year exclusivity only', (e, rng) => { if (rng() < 0.5) { e.tresorerie += 900_000; bouger(e, { produit: 6 }); } else bouger(e, { investisseurs: -3 }); }],
      ['Accepter', 'Accept', (e) => { e.tresorerie += 2_000_000; e.drapeaux.preemption = true; e.croissanceBonus -= 0.02; clause(e, ['Droit de préemption de l’industriel', "The manufacturer's right of first refusal"], ['Si un acheteur se présente, l’industriel peut s’aligner. Les autres acheteurs le savent et proposent moins.', 'If a buyer comes along, the manufacturer can match. Other buyers know it and offer less.'], { terme: 'preemption' }); }],
    ],
  }),
  carte({
    id: 'deep-fonds-deeptech', qui: 'claire', cond: et(deep, avecInvestisseurs, (e) => e.mois >= 18), unique: true,
    texte: ['« Notre fonds a une durée de vie de dix ans. Il nous en reste six. Votre technologie mettra huit ans à arriver sur le marché. Vous voyez le problème. »', '"Our fund has a ten-year life. Six are left. Your technology will take eight years to reach the market. You see the problem."'],
    options: [
      ['Accélérer, quitte à bâcler', 'Speed up, even if it\'s rushed', (e) => { e.burn *= 1.2; bouger(e, { produit: -8, investisseurs: 8 }); }],
      ['Trouver un fonds plus patient', 'Find a more patient fund', (e) => { bouger(e, { investisseurs: -10 }); e.drapeaux.leverVite = true; }],
    ],
  }),
  carte({
    id: 'deep-labo-ip', qui: 'professeure', cond: et(deep, (e) => e.mois >= 10), unique: true,
    texte: ['« Le conseil d’administration de l’université a relu votre licence. Il veut des redevances de 4 % sur toutes vos ventes, à vie. C’était dans l’annexe 7. »', '"The university board re-read your licence. It wants 4% royalties on all your sales, for life. It was in appendix 7."'],
    options: [
      ['Payer les redevances', 'Pay the royalties', (e) => { e.mrr *= 0.96; bouger(e, { investisseurs: -5 }); }],
      ['Racheter la licence', 'Buy out the licence', (e) => { payer(e, 5); bouger(e, { investisseurs: 6 }); }],
      ['Convertir en actions', 'Convert into shares', (e) => { donner(e, 'labo', ['{tto} (spin-off)', '{tto} (spin-off)'], 0.04, ['Les redevances converties en actions', 'Royalties converted into shares'], ['Le laboratoire préfère une part de la société à des redevances. Vous êtes dilué, mais vos marges sont sauvées.', 'The lab prefers a stake to royalties. You\'re diluted, but your margins are safe.']); }],
    ],
  }),
  carte({
    id: 'deep-certif', qui: 'corporate', cond: et(deep, proto), unique: true,
    texte: ['« Pour l’intégrer à nos lignes, votre produit doit être certifié. Comptez dix-huit mois d’essais et 600 000 €. Nous ne participerons pas aux frais. »', '"To integrate your product into our lines, it must be certified. Allow eighteen months of testing and €600,000. We won\'t contribute."'],
    options: [
      ['Viser un marché sans certification', 'Target an uncertified market', (e) => { e.mrr *= 0.7; bouger(e, { investisseurs: -6 }); }],
      ['Lancer la certification', 'Start certification', (e) => { e.burn += 30_000; ensuite(e, 'deep-certifie', 18, ['Vous avez lancé la certification', 'You started the certification']); }],
    ],
  }),
  suite({
    id: 'deep-certifie', qui: 'corporate',
    texte: ['Certifié. L’industriel commande pour trois ans. Le carnet de commandes rassure enfin les banques.', 'Certified. The manufacturer orders for three years. The order book finally reassures the banks.'],
    options: [['Enfin', 'At last', (e) => { e.burn -= 25_000; e.mrr += 45_000; bouger(e, { investisseurs: 15 }); }]],
  }),
  carte({
    id: 'deep-explosion', qui: 'cto', cond: deep, unique: true, poids: 0.6,
    texte: ['« Incident au labo : le banc d’essai a pris feu. Personne n’est blessé. Six mois de matériel détruits. L’assurance demande si le protocole était respecté. Il ne l’était pas. »', '"Lab incident: the test bench caught fire. Nobody hurt. Six months of equipment destroyed. The insurer asks whether protocol was followed. It wasn\'t."'],
    options: [
      ['Tout racheter', 'Buy everything again', (e) => { payer(e, 4); bouger(e, { equipe: -6 }); }],
      ['Reconstruire petit à petit', 'Rebuild bit by bit', (e) => { bouger(e, { produit: -18, equipe: -8 }); e.suites.forEach((s) => { if (s.id.startsWith('deeptech-')) s.mois += 4; }); }],
    ],
  }),
  carte({
    id: 'deep-chercheur-star', qui: 'drh', cond: deep, delai: 18,
    texte: ['« La chercheuse qui maîtrise le procédé a une offre de Google DeepMind : trois fois son salaire. Elle part dans un mois. Elle seule sait le refaire. »', '"The researcher who masters the process has an offer from Google DeepMind: three times her salary. She leaves in a month. Only she knows how to do it."'],
    options: [
      ['La laisser partir', 'Let her go', (e) => { bouger(e, { produit: -16, equipe: -6 }); }],
      ['Égaler le salaire', 'Match the salary', (e) => { e.burn += 10_000; bouger(e, { equipe: -3 }); }],
      ['1,5 % du capital', '1.5% of the equity', (e) => { donner(e, 'chercheuse', ['La chercheuse clé', 'The key researcher'], 0.015, ['1,5 % pour la chercheuse clé', '1.5% for the key researcher'], ['Des actions plutôt que du salaire : elle reste, vous êtes dilué.', 'Shares rather than salary: she stays, you\'re diluted.'], 'esop'); bouger(e, { equipe: 4 }); }],
    ],
  }),
  carte({
    id: 'deep-subvention-eu', qui: 'bpi', cond: et(deep, (e) => e.mois >= 6), unique: true,
    texte: ['« Le Conseil européen de l’innovation peut vous financer : 2,5 M€ de subvention, plus une prise de participation de son fonds. Dossier de 70 pages, réponse dans neuf mois, 5 % d’acceptation. »', '"The European Innovation Council can fund you: a €2.5M grant, plus an equity stake from its fund. 70-page application, answer in nine months, 5% acceptance."'],
    options: [
      ['Pas le temps', 'No time', () => {}],
      ['Écrire le dossier', 'Write the application', (e) => { bouger(e, { produit: -6 }); e.tresorerie -= 20_000; ensuite(e, 'deep-eic-reponse', 9, ['Vous avez candidaté au Conseil européen de l’innovation', 'You applied to the European Innovation Council']); }],
    ],
  }),
  suite({
    id: 'deep-eic-reponse', qui: 'bpi',
    texte: (e) => (e.jauges.produit + e.jauges.equipe > 105
      ? ['« Félicitations : dossier retenu. 2,5 M€ de subvention. Le fonds européen veut aussi 5 % du capital pour 2 M€. »', '"Congratulations: application accepted. €2.5M grant. The European fund also wants 5% of the equity for €2M."']
      : ['« Votre dossier a obtenu 13,5/15. Le seuil était 13,6. Vous pouvez candidater à nouveau dans un an. »', '"Your application scored 13.5/15. The threshold was 13.6. You can reapply in a year."']),
    options: [
      [(e) => (e.jauges.produit + e.jauges.equipe > 105 ? 'Accepter' : 'Soupirer'), (e) => (e.jauges.produit + e.jauges.equipe > 105 ? 'Accept' : 'Sigh'), (e) => {
        if (e.jauges.produit + e.jauges.equipe > 105) { e.tresorerie += 4_500_000; donner(e, 'eic', ['Fonds européen de l’innovation', 'European innovation fund'], 0.05, ['5 % pour le fonds européen', '5% for the European fund'], ['La subvention ne dilue pas ; la prise de participation, si.', 'The grant doesn\'t dilute; the equity stake does.']); bouger(e, { investisseurs: 12 }); }
        else bouger(e, { equipe: -6 });
      }],
    ],
  }),
  carte({
    id: 'deep-pilote-industriel', qui: 'corporate', cond: et(deep, proto), delai: 14,
    texte: ['« Notre usine veut tester votre machine pendant six mois. Gratuitement, puisque c’est un pilote. Vous payez l’installation : 180 000 €. »', '"Our plant wants to test your machine for six months. For free, since it\'s a pilot. You pay for installation: €180,000."'],
    options: [
      ['Refuser', 'Refuse', (e) => bouger(e, { investisseurs: -5 })],
      ['Faire payer la moitié', 'Make them pay half', (e, rng) => { if (rng() < 0.45) { e.tresorerie -= 90_000; e.mrr += 15_000; } else bouger(e, { investisseurs: -3 }); }],
      ['Payer l’installation', 'Pay for installation', (e, rng) => { e.tresorerie -= 180_000; if (rng() < 0.6) { e.mrr += 25_000; bouger(e, { investisseurs: 8 }); } else note(e, ['Le pilote ne débouche sur rien', 'The pilot leads nowhere'], ['« Très intéressant. On reviendra vers vous au prochain budget. »', '"Very interesting. We\'ll come back to you with next year\'s budget."']); }],
    ],
  }),
  carte({
    id: 'deep-chine', qui: 'corporate', cond: et(deep, (e) => e.mois >= 12), unique: true,
    texte: ['Un fonds de Shenzhen propose 8 M€ à une valorisation trois fois supérieure à celle du marché. Condition : transférer une partie de la production en Chine.', 'A Shenzhen fund offers €8M at three times the market valuation. Condition: move part of production to China.'],
    options: [
      ['Décliner', 'Decline', (e) => bouger(e, { equipe: 3 })],
      ['Accepter', 'Accept', (e) => { e.tresorerie += 8_000_000; donner(e, 'shenzhen', ['Fonds de Shenzhen', 'Shenzhen fund'], 0.12, ['12 % pour le fonds de Shenzhen', '12% for the Shenzhen fund'], ['Une valorisation flatteuse… et un actionnaire que {controleIDE} regardera de près.', 'A flattering valuation… and a shareholder {controleIDE} will look at closely.']); ensuite(e, 'deep-chine-blocage', 5, ['Vous avez accepté le fonds de Shenzhen', 'You accepted the Shenzhen fund']); }],
    ],
  }),
  suite({
    id: 'deep-chine-blocage', qui: 'avocat',
    texte: ['« {controleIDE} considère votre technologie comme sensible. L’entrée du fonds chinois est suspendue. L’argent est sur un compte séquestre. Les autres investisseurs ne veulent plus vous parler. »', '"{controleIDE} considers your technology sensitive. The Chinese fund\'s entry is suspended. The money sits in escrow. The other investors won\'t talk to you."'],
    options: [
      ['Annuler l’opération', 'Cancel the deal', (e) => { e.tresorerie -= 8_000_000; const d = e.table.find((x) => x.id === 'shenzhen'); if (d) d.actions = 0; bouger(e, { investisseurs: -20 }); e.tresorerie -= 60_000; }],
    ],
  }),
  carte({
    id: 'deep-pivot-defense', qui: 'colonel', cond: et(deep, (e) => e.mois >= 15 && !e.drapeaux.dual), unique: true,
    texte: ['« Votre capteur nous intéresse. Pour un usage militaire. Le budget est là, tout de suite. Vos chercheurs, eux, ont signé une charte éthique. »', '"Your sensor interests us. For military use. The budget is there, right now. Your researchers, though, signed an ethics charter."'],
    options: [
      ['Refuser', 'Refuse', (e) => bouger(e, { equipe: 6, investisseurs: -4 })],
      ['Accepter le contrat', 'Accept the contract', (e) => { e.drapeaux.dual = true; e.mrr += 30_000; bouger(e, { equipe: -18 }); note(e, ['Contrat militaire', 'Military contract'], ['Deux chercheurs démissionnent. Le chiffre d’affaires, lui, décolle.', 'Two researchers resign. Revenue takes off.']); }],
    ],
  }),
  carte({
    id: 'deep-usine', qui: 'claire', cond: et(deep, proto, etapeMin(2)), unique: true,
    texte: ['« Pour passer à l’échelle, il faut une usine : 25 M€. Les fonds de capital-risque ne financent pas le béton. Il faudra de la dette, des subventions régionales et un industriel. »', '"To scale, you need a factory: €25M. Venture funds don\'t finance concrete. You\'ll need debt, regional grants and a manufacturer."'],
    options: [
      ['Sous-traiter la production', 'Outsource production', (e) => { e.mrr *= 0.9; bouger(e, { produit: -6, investisseurs: 4 }); }],
      ['Monter le financement', 'Put the financing together', (e) => { e.tresorerie += 4_000_000; e.burn += 120_000; e.croissanceBonus += 0.06; clause(e, ['Dette industrielle de 12 M€', '€12M industrial debt'], ['La dette ne dilue pas. Mais si l’usine tourne à vide, les banques se servent en premier.', 'Debt doesn\'t dilute. But if the factory runs idle, the banks get paid first.']); e.drapeaux.dette = true; }],
    ],
  }),
  carte({
    id: 'deep-energie', qui: 'cto', cond: et(deep, proto), delai: 24,
    texte: ['Le prix de l’électricité triple. Vos fours consomment autant qu’un village.', 'Electricity prices triple. Your furnaces use as much as a village.'],
    options: [
      ['Absorber le coût', 'Absorb the cost', (e) => { e.burn += 18_000; }],
      ['Répercuter sur les clients', 'Pass it on to customers', (e) => { e.mrr *= 0.85; }],
      ['Arrêter la production deux mois', 'Stop production for two months', (e) => { e.mrr *= 0.8; bouger(e, { equipe: -6 }); }],
    ],
  }),
  carte({
    id: 'deep-publication', qui: 'professeure', cond: deep, delai: 16,
    texte: ['« Notre article est accepté dans Nature. C’est la gloire scientifique. Il révèle aussi trois de nos astuces. »', '"Our paper has been accepted in Nature. Scientific glory. It also reveals three of our tricks."'],
    options: [
      ['Retirer l’article', 'Withdraw the paper', (e) => bouger(e, { equipe: -10 })],
      ['Publier', 'Publish', (e) => { bouger(e, { equipe: 8, investisseurs: 6 }); e.croissanceBonus += 0.01; }],
    ],
  }),
  carte({
    id: 'deep-grand-groupe-copie', qui: 'marche', cond: et(deep, (e) => e.mois >= 20), unique: true, poids: 0.7,
    texte: ['Un grand groupe annonce un projet concurrent : 200 ingénieurs, 400 M€ de budget. Votre équipe en compte dix-sept.', 'A large group announces a competing project: 200 engineers, €400M budget. Your team has seventeen.'],
    options: [
      ['Se concentrer sur une niche', 'Focus on a niche', (e) => { e.mrr *= 0.85; bouger(e, { produit: 6 }); }],
      ['Leur proposer de vous racheter', 'Offer to be acquired', (e) => { proposerRachat(e, Math.max(3_000_000, e.mrr * 12 * 6), ['le grand groupe', 'the large group']); }],
      ['Accélérer, tout de suite', 'Speed up, now', (e) => { e.burn *= 1.35; e.croissanceBonus += 0.05; }],
    ],
  }),
  carte({
    id: 'deep-ia-chimie', qui: 'cto', cond: deep, unique: true,
    texte: ['« Un modèle d’IA open source prédit en une nuit ce que nos expériences mettent trois mois à mesurer. Ça nous rend deux fois plus rapides. Ou ça rend notre savoir-faire inutile. »', '"An open-source AI model predicts overnight what our experiments take three months to measure. It makes us twice as fast. Or makes our know-how useless."'],
    options: [
      ['L’ignorer', 'Ignore it', (e) => bouger(e, { produit: -6 })],
      ['L’adopter', 'Adopt it', (e) => { e.drapeaux.ia = true; bouger(e, { produit: 10, equipe: -4 }); e.suites.forEach((s) => { if (s.id === 'deeptech-prototype') s.mois -= 3; }); }],
    ],
  }),
  carte({
    id: 'deep-norme', qui: 'avocat', cond: et(deep, (e) => e.mois >= 24), unique: true, poids: 0.8,
    texte: ['Bruxelles prépare une norme qui rendrait votre technologie obligatoire dans toute l’Europe. Ou interdite. Le texte n’est pas encore écrit, et vos concurrents ont des lobbyistes.', "Brussels is preparing a standard that would make your technology mandatory across Europe. Or banned. The text isn't written yet, and your competitors have lobbyists."],
    options: [
      ['Laisser faire', 'Let it happen', (e, rng) => { if (rng() < 0.5) e.croissanceBonus += 0.06; else { e.mrr *= 0.7; bouger(e, { investisseurs: -12 }); } }],
      ['Payer un cabinet de lobbying', 'Hire a lobbying firm', (e, rng) => { e.tresorerie -= 150_000; if (rng() < 0.75) e.croissanceBonus += 0.06; else e.mrr *= 0.85; }],
    ],
  }),
  carte({
    id: 'deep-premier-client', qui: 'corporate', cond: et(deep, sansProto, (e) => e.mois >= 6), unique: true,
    texte: ['« Nous voulons être votre premier client. Nous payons 500 000 € d’avance pour le premier exemplaire. Livraison dans douze mois. Pénalités de retard : 5 % par mois. »', '"We want to be your first customer. We pay €500,000 upfront for the first unit. Delivery in twelve months. Late penalties: 5% a month."'],
    options: [
      ['Refuser', 'Refuse', () => {}],
      ['Signer', 'Sign', (e) => { e.tresorerie += 500_000; ensuite(e, 'deep-livraison', 12, ['Vous avez promis une livraison en douze mois', 'You promised delivery in twelve months']); }],
    ],
  }),
  suite({
    id: 'deep-livraison', qui: 'corporate',
    texte: (e) => (e.drapeaux.prototype
      ? ['« Machine livrée, à l’heure. Notre directeur industriel veut en commander dix. »', '"Machine delivered, on time. Our plant manager wants to order ten."']
      : ['« Douze mois. Pas de machine. Nous appliquons les pénalités et demandons le remboursement de l’avance. »', '"Twelve months. No machine. We are applying penalties and want the advance back."']),
    options: [
      [(e) => (e.drapeaux.prototype ? 'Accepter la commande' : 'Rembourser'), (e) => (e.drapeaux.prototype ? 'Take the order' : 'Pay it back'), (e) => {
        if (e.drapeaux.prototype) { e.mrr += 40_000; bouger(e, { investisseurs: 10 }); }
        else { e.tresorerie -= 650_000; bouger(e, { investisseurs: -15 }); }
      }],
    ],
  }),
  carte({
    id: 'deep-thesard-fondateur', qui: 'professeure', cond: et(deep, (e) => present(e, 'labo')), unique: true,
    texte: ['« En tant que cofondatrice scientifique, je pense mériter 10 % du capital. Le laboratoire est d’accord. Il est aussi d’accord pour me laisser à 20 % de mon temps chez vous. »', '"As scientific co-founder, I think I deserve 10% of the equity. The lab agrees. It also agrees to let me spend 20% of my time with you."'],
    options: [
      ['Refuser', 'Refuse', (e) => bouger(e, { produit: -8, equipe: -6 })],
      ['3 % avec vesting', '3% with vesting', (e) => { donner(e, 'professeure', ['{professeure}, cofondatrice scientifique', '{professeure}, scientific co-founder'], 0.03, ['3 % pour la cofondatrice scientifique', '3% for the scientific co-founder'], ['Avec vesting : si elle retourne à plein temps au labo, elle rend ce qu’elle n’a pas acquis.', 'With vesting: if she goes back to the lab full-time, she returns what she hasn\'t vested.'], 'fondateur'); bouger(e, { produit: 4 }); }],
      ['10 %', '10%', (e) => { donner(e, 'professeure', ['{professeure}, cofondatrice scientifique', '{professeure}, scientific co-founder'], 0.1, ['10 % pour la cofondatrice scientifique', '10% for the scientific co-founder'], ['Dix pour cent pour un cinquième de son temps. Les fonds compteront ça comme du capital à moitié mort.', 'Ten per cent for a fifth of her time. Funds will count it as half-dead equity.'], 'fondateur'); bouger(e, { produit: 8, investisseurs: -6 }); }],
    ],
  }),
  carte({
    id: 'deep-rendement', qui: 'cto', cond: et(deep, proto), delai: 15,
    texte: ['« Le rendement de production est de 38 %. Six pièces sur dix partent à la poubelle. Chaque vente nous fait perdre de l’argent. »', '"Production yield is 38%. Six parts out of ten go in the bin. Every sale loses us money."'],
    options: [
      ['Vendre quand même', 'Keep selling', (e) => { e.burn += 12_000; e.mrr *= 1.05; }],
      ['Ralentir les ventes et corriger', 'Slow sales and fix it', (e) => { e.mrr *= 0.85; bouger(e, { produit: 10 }); }],
    ],
  }),
  carte({
    id: 'deep-pret-amorcage', qui: 'bpi', cond: et(deep, (e) => e.mois <= 30), unique: true,
    texte: ['« {aideInnovation} peut vous accorder une avance remboursable de 600 000 €. Remboursable seulement en cas de succès. Le succès est défini dans l’annexe 4. »', '"{aideInnovation} can grant you a €600,000 repayable advance. Repayable only if you succeed. Success is defined in appendix 4."'],
    options: [
      ['Non merci', 'No thanks', () => {}],
      ['Accepter', 'Accept', (e) => { e.tresorerie += 600_000; ensuite(e, 'deep-remboursement', 30, ['Vous avez reçu une avance remboursable', 'You received a repayable advance']); }],
    ],
  }),
  suite({
    id: 'deep-remboursement', qui: 'bpi',
    texte: (e) => (e.mrr > 30_000
      ? ['« D’après l’annexe 4, votre chiffre d’affaires constitue un succès. Le remboursement commence ce mois-ci : 600 000 €. »', '"Under appendix 4, your revenue counts as success. Repayment starts this month: €600,000."']
      : ['« D’après l’annexe 4, le programme est un échec technique. L’avance est abandonnée. Félicitations, en quelque sorte. »', '"Under appendix 4, the programme is a technical failure. The advance is written off. Congratulations, in a way."']),
    options: [[(e) => (e.mrr > 30_000 ? 'Rembourser' : 'Merci ?'), (e) => (e.mrr > 30_000 ? 'Repay' : 'Thanks?'), (e) => { if (e.mrr > 30_000) e.tresorerie -= 600_000; }]],
  }),
  carte({
    id: 'deep-banc-essai', qui: 'corporate', cond: et(deep, (e) => e.mois >= 10), delai: 20,
    texte: ['Les essais chez le client tournent mal : la machine fonctionne, mais le client l’utilise à l’envers. Il publie un rapport défavorable.', 'The customer trials go badly: the machine works, but the customer uses it backwards. They publish a negative report.'],
    options: [
      ['Envoyer un ingénieur sur place', 'Send an engineer on site', (e) => { e.burn += 7_000; bouger(e, { produit: 4 }); }],
      ['Contester le rapport', 'Contest the report', (e) => { bouger(e, { investisseurs: -6 }); e.mrr *= 0.92; }],
    ],
  }),
  carte({
    id: 'deep-valo-trou', qui: voixDuBoard, cond: et(deep, avecInvestisseurs, sansProto, (e) => e.mois >= 26), unique: true,
    texte: ['« Vingt-six mois, pas de prototype, pas de revenus. Le board vote une réduction des effectifs de 40 % pour tenir jusqu’au résultat. Votre avis est consultatif. »', '"Twenty-six months, no prototype, no revenue. The board votes a 40% headcount cut to last until results. Your opinion is advisory."'],
    options: [
      ['Appliquer', 'Apply it', (e) => { e.burn *= 0.62; bouger(e, { equipe: -25, produit: -6 }); }],
      ['Mettre votre poste en jeu', 'Put your job on the line', (e, rng) => { if (rng() < 0.5) bouger(e, { investisseurs: -25 }); else { e.burn *= 0.8; bouger(e, { equipe: -10, investisseurs: -8 }); } }],
    ],
  }),
];
