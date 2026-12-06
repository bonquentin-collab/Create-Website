// Affaires courantes : board, clients, produit, concurrence. Le quotidien, avec ses pièges.
import { carte, suite, note, clause, ensuite, donner, pool, payer, bouger, et, etapeMin, avecInvestisseurs, voixDuBoard, proposerRachat } from '../aides.js';

export const AFFAIRES = [
  // ───────── Le board ─────────
  carte({
    id: 'aff-board-observateur', qui: 'marcantoine', cond: et(avecInvestisseurs, etapeMin(1)), unique: true,
    texte: ['« Je fais venir un jeune associé de mon fonds au board, comme observateur. Il ne votera pas. Il prendra juste des notes. Et il parlera beaucoup. »', '"I\'m bringing a junior partner from my fund to the board, as an observer. He won\'t vote. He\'ll just take notes. And talk a lot."'],
    options: [
      ['Refuser', 'Refuse', (e) => bouger(e, { investisseurs: -6 })],
      ['Accepter', 'Accept', (e) => { bouger(e, { investisseurs: 3, produit: -2 }); ensuite(e, 'aff-observateur-suite', 6, ['Vous avez accepté un observateur au board', 'You accepted a board observer']); }],
    ],
  }),
  suite({
    id: 'aff-observateur-suite', qui: 'marcantoine',
    texte: ['« L’observateur a rédigé un mémo de 30 pages sur votre stratégie. Il recommande un pivot. Vers le secteur de la start-up qu’il vient de quitter. »', '"The observer wrote a 30-page memo on your strategy. He recommends a pivot. Towards the sector of the start-up he just left."'],
    options: [['Le lire poliment', 'Read it politely', (e) => bouger(e, { produit: -3 })]],
  }),
  carte({
    id: 'aff-board-budget', qui: voixDuBoard, cond: et(avecInvestisseurs, (e) => e.mois >= 12), delai: 20,
    texte: ['« Le budget de l’année prévoit +200 % de chiffre d’affaires. Vous avez fait +40 % l’an dernier. Expliquez-nous comment, avec des cellules Excel colorées. »', '"The yearly budget plans +200% revenue. You did +40% last year. Explain how, with coloured Excel cells."'],
    options: [
      ['Présenter un budget réaliste', 'Present a realistic budget', (e) => bouger(e, { investisseurs: -8 })],
      ['Présenter le budget voulu', 'Present the budget they want', (e) => { bouger(e, { investisseurs: 6 }); e.burn *= 1.15; ensuite(e, 'aff-budget-rate', 9, ['Vous avez promis +200 %', 'You promised +200%']); }],
    ],
  }),
  suite({
    id: 'aff-budget-rate', qui: voixDuBoard,
    texte: ['« Neuf mois après, vous êtes à 35 % de l’objectif. Les recrutements faits pour l’atteindre sont toujours là. L’argent, beaucoup moins. »', '"Nine months later, you\'re at 35% of target. The hires made to reach it are still here. The money, much less."'],
    options: [
      ['Licencier les recrues', 'Let the new hires go', (e) => { e.burn *= 0.85; payer(e, 0.5); bouger(e, { equipe: -15, investisseurs: -6 }); }],
      ['Défendre le plan', 'Defend the plan', (e) => bouger(e, { investisseurs: -18 })],
    ],
  }),
  carte({
    id: 'aff-board-cooptation', qui: 'croissance', cond: (e) => e.etape >= 3, unique: true,
    texte: ['« Il vous faut un administrateur indépendant. J’ai quelqu’un : ancien patron d’un grand groupe, très respecté. Mon parrain de golf. Totalement indépendant. »', '"You need an independent director. I have someone: former CEO of a large group, highly respected. My golf mentor. Completely independent."'],
    options: [
      ['Choisir le vôtre', 'Choose your own', (e) => bouger(e, { investisseurs: -6, equipe: 3 })],
      ['Accepter', 'Accept', (e) => { bouger(e, { investisseurs: 6 }); note(e, ['Un indépendant au board', 'An independent director'], ['Les fonds ont désormais une voix de plus, de fait.', 'The funds now effectively have one more vote.']); }],
    ],
  }),
  carte({
    id: 'aff-reporting', qui: 'claire', cond: et(avecInvestisseurs, (e) => e.mois >= 8), delai: 24,
    texte: ['« Votre reporting mensuel arrive avec trois semaines de retard, et les chiffres changent d’un mois sur l’autre. Nos associés commencent à s’en inquiéter. »', '"Your monthly reporting arrives three weeks late, and the numbers change from one month to the next. Our partners are starting to worry."'],
    options: [
      ['Recruter un contrôleur de gestion', 'Hire a financial controller', (e) => { e.burn += 7_000; bouger(e, { investisseurs: 8 }); }],
      ['Faire mieux, promis', 'Do better, promise', (e) => bouger(e, { investisseurs: -5 })],
    ],
  }),
  carte({
    id: 'aff-secondaire-fonds', qui: 'marcantoine', cond: et(avecInvestisseurs, etapeMin(2)), unique: true,
    texte: ['« Mon fonds a besoin de rendre de l’argent à ses souscripteurs. Je vends ma ligne à un fonds secondaire, avec 40 % de décote. Ça fixera une valorisation de référence. Plus basse. »', '"My fund needs to return money to its LPs. I\'m selling my stake to a secondary fund, at a 40% discount. That will set a reference valuation. A lower one."'],
    options: [
      ['Racheter sa ligne vous-même', 'Buy his stake yourself', (e) => { payer(e, 3); bouger(e, { investisseurs: 4 }); }],
      ['Le laisser vendre', 'Let him sell', (e) => { e.marche *= 0.93; bouger(e, { investisseurs: -4 }); }],
    ],
  }),

  // ───────── Les clients ─────────
  carte({
    id: 'aff-client-retard', qui: 'comptable', cond: (e) => e.mrr > 10_000, delai: 16,
    texte: ['« Notre plus gros client paie à 120 jours. Le délai légal est de 60. Si on le relance, il menace de partir. »', '"Our biggest customer pays at 120 days. The legal limit is 60. If we chase them, they threaten to leave."'],
    options: [
      ['Ne rien dire', 'Say nothing', (e) => { e.tresorerie -= e.mrr * 1.5; }],
      ['Faire valoir la loi', 'Enforce the law', (e, rng) => { if (rng() < 0.3) e.mrr *= 0.85; }],
      ['Affacturer les factures', 'Factor the invoices', (e) => { e.tresorerie -= e.mrr * 0.2; }],
    ],
  }),
  carte({
    id: 'aff-client-sur-mesure', qui: 'corporate', cond: (e) => e.mois >= 5, delai: 18,
    texte: ['« Nous signons si vous développez trois fonctionnalités rien que pour nous. Personne d’autre ne les utilisera. Mais c’est un gros chèque. »', '"We\'ll sign if you build three features just for us. Nobody else will use them. But it\'s a big cheque."'],
    options: [
      ['Refuser', 'Refuse', (e) => bouger(e, { produit: 3 })],
      ['Accepter', 'Accept', (e) => { e.mrr += 12_000; bouger(e, { produit: -10, equipe: -4 }); }],
    ],
  }),
  carte({
    id: 'aff-client-faillite', qui: 'comptable', cond: (e) => e.mrr > 15_000, delai: 28,
    texte: ['« Un client important vient de déposer le bilan. Il nous devait six mois de factures. Nous sommes en bas de la liste des créanciers. Comme d’habitude. »', '"An important customer has just gone bankrupt. They owed us six months of invoices. We\'re at the bottom of the creditors\' list. As usual."'],
    options: [['Passer en perte', 'Write it off', (e) => { e.tresorerie -= e.mrr * 0.6; e.mrr *= 0.92; }]],
  }),
  carte({
    id: 'aff-avis-negatif', qui: 'marche', cond: (e) => e.mrr > 5_000, delai: 20,
    texte: ['Un client mécontent publie une longue critique de votre produit. Elle est en tête des résultats de recherche quand on tape votre nom.', 'An unhappy customer publishes a long critical review of your product. It\'s the top search result for your name.'],
    options: [
      ['Répondre publiquement, avec humilité', 'Reply publicly, humbly', (e) => bouger(e, { investisseurs: 2 })],
      ['Le menacer de poursuites', 'Threaten to sue', (e) => { bouger(e, { investisseurs: -6 }); e.mrr *= 0.95; note(e, ['Effet Streisand', 'Streisand effect'], ['La menace de procès a fait dix fois plus de bruit que la critique.', 'The legal threat made ten times more noise than the review.']); }],
    ],
  }),
  carte({
    id: 'aff-client-reference', qui: 'corporate', cond: (e) => e.mrr > 10_000, unique: true,
    texte: ['« Nous acceptons d’être votre client de référence : logo sur votre site, témoignage, études de cas. En échange, 50 % de remise. À vie. »', '"We agree to be your reference customer: logo on your website, testimonial, case studies. In exchange, 50% off. For life."'],
    options: [
      ['Refuser', 'Refuse', () => {}],
      ['Accepter', 'Accept', (e) => { e.mrr *= 0.96; e.croissanceBonus += 0.03; bouger(e, { investisseurs: 4 }); }],
    ],
  }),
  carte({
    id: 'aff-appel-gros-contrat', qui: 'corporate', cond: (e) => e.mois >= 12, unique: true,
    texte: ['« Le contrat de l’année : 2 M€ sur trois ans. Il faut livrer en six mois une version que vous n’avez pas. Si vous échouez, pénalités de 30 %. »', '"The deal of the year: €2M over three years. You must deliver in six months a version you don\'t have. If you fail, 30% penalties."'],
    options: [
      ['Décliner', 'Decline', (e) => bouger(e, { equipe: 2 })],
      ['Signer', 'Sign', (e) => { e.burn += 15_000; ensuite(e, 'aff-gros-contrat-livraison', 6, ['Vous avez signé le contrat de l’année', 'You signed the deal of the year']); }],
    ],
  }),
  suite({
    id: 'aff-gros-contrat-livraison', qui: 'corporate',
    texte: (e) => (e.jauges.produit > 55 && e.jauges.equipe > 40
      ? ['« Livré. Avec deux semaines de retard, mais livré. Nous renouvelons d’office. »', '"Delivered. Two weeks late, but delivered. We\'re renewing automatically."']
      : ['« Rien ne fonctionne. Nous appliquons les pénalités et cherchons un autre prestataire. »', '"Nothing works. We\'re applying penalties and looking for another supplier."']),
    options: [[(e) => 'Suite', (e) => 'Next', (e) => { e.burn -= 15_000; if (e.jauges.produit > 55 && e.jauges.equipe > 40) { e.mrr += 55_000; bouger(e, { investisseurs: 10 }); } else { e.tresorerie -= 200_000; bouger(e, { investisseurs: -10, equipe: -8 }); } }]],
  }),

  // ───────── Le produit ─────────
  carte({
    id: 'aff-dette-technique', qui: 'cto', cond: (e) => e.mois >= 12, delai: 22,
    texte: ['« Chaque nouvelle fonctionnalité casse deux anciennes. On a accumulé trop de dette technique. Je demande trois mois sans rien livrer pour nettoyer. »', '"Every new feature breaks two old ones. We\'ve built up too much technical debt. I\'m asking for three months of shipping nothing, to clean up."'],
    options: [
      ['Non, on livre', 'No, we ship', (e) => bouger(e, { produit: -8, equipe: -6 })],
      ['Un mois', 'One month', (e) => bouger(e, { produit: 4 })],
      ['Trois mois', 'Three months', (e) => { bouger(e, { produit: 12, investisseurs: -5 }); e.croissanceBonus -= 0.02; }],
    ],
  }),
  carte({
    id: 'aff-lancement-rate', qui: 'cto', cond: (e) => e.mois >= 6, delai: 24,
    texte: ['« Le grand lancement est demain. Le produit n’est pas prêt : un bug sur dix inscriptions. Les journalistes sont invités. »', '"The big launch is tomorrow. The product isn\'t ready: one sign-up in ten hits a bug. The journalists are invited."'],
    options: [
      ['Reporter le lancement', 'Postpone the launch', (e) => bouger(e, { investisseurs: -4, produit: 4 })],
      ['Lancer quand même', 'Launch anyway', (e, rng) => { if (rng() < 0.5) e.mrr *= 1.08; else { bouger(e, { produit: -10, investisseurs: -5 }); note(e, ['Lancement raté', 'Botched launch'], ['La démo a planté en direct. La vidéo a circulé.', 'The demo crashed live. The video went round.']); } }],
    ],
  }),
  carte({
    id: 'aff-ia-partout', qui: 'marcantoine', cond: (e) => e.mois >= 8 && !e.drapeaux.ia, unique: true,
    texte: ['« Mettez de l’IA dans le produit. N’importe où. Les fonds ne regardent que ça. Même un chatbot qui dit bonjour fera l’affaire. »', '"Put AI in the product. Anywhere. Funds only look at that. Even a chatbot that says hello will do."'],
    options: [
      ['Non', 'No', (e) => bouger(e, { investisseurs: -4, produit: 2 })],
      ['Un chatbot qui dit bonjour', 'A chatbot that says hello', (e) => { e.drapeaux.ia = true; bouger(e, { produit: -3, investisseurs: 4 }); }],
      ['Une vraie fonctionnalité d’IA', 'A real AI feature', (e) => { e.drapeaux.ia = true; e.burn += 10_000; bouger(e, { produit: 6 }); }],
    ],
  }),
  carte({
    id: 'aff-ia-facture', qui: 'cto', cond: (e) => e.drapeaux.ia, unique: true,
    texte: ['« La facture du fournisseur de modèles d’IA a été multipliée par dix ce mois-ci. Un client a branché un script qui appelle notre API toutes les secondes. »', '"The AI model provider\'s bill went up tenfold this month. A customer plugged in a script that calls our API every second."'],
    options: [
      ['Payer et limiter les usages', 'Pay and add usage limits', (e) => { e.tresorerie -= 60_000; e.mrr *= 0.97; }],
      ['Facturer l’usage au client', 'Bill the customer for usage', (e, rng) => { if (rng() < 0.5) e.mrr += 6_000; else e.mrr *= 0.93; }],
    ],
  }),
  carte({
    id: 'aff-roadmap-promesse', qui: 'cto', cond: (e) => e.mois >= 10, delai: 26,
    texte: ['« Les commerciaux ont vendu une fonctionnalité qui n’existe pas. Livraison promise dans un mois. On l’estime à six. »', '"Sales sold a feature that doesn\'t exist. Delivery promised in a month. We estimate six."'],
    options: [
      ['Dire la vérité aux clients', 'Tell customers the truth', (e) => { e.mrr *= 0.94; bouger(e, { equipe: 4 }); }],
      ['Faire des nuits blanches', 'Pull all-nighters', (e) => bouger(e, { equipe: -14, produit: 4 })],
    ],
  }),

  // ───────── La concurrence ─────────
  carte({
    id: 'aff-fusion-concurrent', qui: 'claire', cond: et(avecInvestisseurs, (e) => e.mois >= 20), unique: true,
    texte: ['« Votre concurrent direct est dans le même état que vous : il brûle de l’argent. Fusionnez. Vous serez un vrai leader. Il faudra juste décider qui est CEO, et la parité. »', '"Your direct competitor is in the same state as you: burning cash. Merge. You\'ll be a real leader. You just have to decide who\'s CEO, and the exchange ratio."'],
    options: [
      ['Refuser', 'Refuse', () => {}],
      ['Fusionner à égalité, lui CEO', 'Merge as equals, him as CEO', (e) => { donner(e, 'fusion', ['Actionnaires du concurrent fusionné', 'Shareholders of the merged competitor'], 0.45, ['Fusion : 45 % pour l’autre camp', 'Merger: 45% for the other side'], ['Une fusion se paie en actions : votre part est presque divisée par deux, votre marché aussi grand que prévu.', 'A merger is paid in shares: your stake almost halves, your market is as large as planned.']); e.mrr *= 1.8; e.burn *= 1.5; bouger(e, { investisseurs: 10, equipe: -15 }); }],
      ['Fusionner, vous CEO, 35 % pour eux', 'Merge, you as CEO, 35% for them', (e, rng) => { if (rng() < 0.4) { donner(e, 'fusion', ['Actionnaires du concurrent fusionné', 'Shareholders of the merged competitor'], 0.35, ['Fusion : 35 % pour l’autre camp', 'Merger: 35% for the other side'], ['Vous gardez la direction, au prix d’un tiers du capital.', 'You keep control, at the price of a third of the equity.']); e.mrr *= 1.6; e.burn *= 1.45; bouger(e, { equipe: -10 }); } else bouger(e, { investisseurs: -5 }); }],
    ],
  }),
  carte({
    id: 'aff-espion', qui: 'cto', cond: (e) => e.mois >= 14, unique: true,
    texte: ['« Le nouveau stagiaire envoie notre code sur un compte personnel. Son père est le directeur technique de notre principal concurrent. Coïncidence, dit-il. »', '"The new intern is sending our code to a personal account. His father is our main competitor\'s CTO. Coincidence, he says."'],
    options: [
      ['Le renvoyer et porter plainte', 'Fire him and press charges', (e) => { e.tresorerie -= 15_000; bouger(e, { equipe: 3 }); }],
      ['Le renvoyer discrètement', 'Let him go quietly', (e) => bouger(e, { produit: -3 })],
    ],
  }),
  carte({
    id: 'aff-guerre-prix', qui: 'marche', cond: (e) => e.mrr > 20_000, delai: 30,
    texte: ['Un concurrent subventionné par un fonds géant divise ses prix par deux. Il perd de l’argent sur chaque client. Il peut se le permettre deux ans. Vous, deux trimestres.', 'A competitor backed by a giant fund halves its prices. It loses money on every customer. It can afford that for two years. You, two quarters.'],
    options: [
      ['Suivre', 'Match it', (e) => { e.mrr *= 0.7; }],
      ['Ne pas suivre', 'Don\'t match', (e) => { e.mrr *= 0.85; bouger(e, { produit: 4 }); }],
    ],
  }),
  carte({
    id: 'aff-salon-concurrent', qui: 'marche', cond: (e) => e.mois >= 9, unique: true,
    texte: ['À un salon, le CEO concurrent vous propose un café. Il veut “échanger sur le marché”. Il pose surtout des questions sur vos prix et votre trésorerie.', 'At a trade fair, the rival CEO offers you a coffee. He wants to \'chat about the market\'. Mostly he asks about your prices and your cash.'],
    options: [
      ['Bluffer sur la trésorerie', 'Bluff about your cash', (e) => bouger(e, { investisseurs: 2 })],
      ['Retourner les questions', 'Turn the questions around', (e) => bouger(e, { produit: 2 })],
      ['Lui proposer de racheter sa boîte', 'Offer to buy his company', (e) => { note(e, ['Il a ri', 'He laughed'], ['Puis il a demandé combien.', 'Then he asked how much.']); bouger(e, { investisseurs: 1 }); }],
    ],
  }),
  carte({
    id: 'aff-international', qui: 'claire', cond: et(avecInvestisseurs, etapeMin(2), (e) => !e.drapeaux.us), unique: true,
    texte: ['« Pour la Série suivante, il faut une histoire internationale. Ouvrez {paysExpansion}. Un bureau à {villeExpansion}, un directeur pays, un an de pertes. Minimum. »', '"For the next round you need an international story. Open {paysExpansion}. An office in {villeExpansion}, a country manager, a year of losses. Minimum."'],
    options: [
      ['Pas encore', 'Not yet', (e) => bouger(e, { investisseurs: -6 })],
      ['Ouvrir le pays', 'Open the country', (e) => { e.burn += 45_000; e.croissanceBonus += 0.04; ensuite(e, 'aff-international-bilan', 10, ['Vous avez ouvert un pays voisin', 'You opened a neighbouring country']); }],
    ],
  }),
  suite({
    id: 'aff-international-bilan', qui: 'claire',
    texte: (e) => (e.jauges.produit > 50
      ? ['« Le bureau de {villeExpansion} décolle. Il fait déjà 20 % du chiffre d’affaires. »', '"The {villeExpansion} office is taking off. It already makes 20% of revenue."']
      : ['« Le directeur pays a démissionné. Le produit n’était pas traduit en {langueExpansion}. Vos clients là-bas étaient trois. Ils sont deux. »', '"The country manager resigned. The product was never translated into {langueExpansion}. You had three customers there. Now two."']),
    options: [[(e) => (e.jauges.produit > 50 ? 'Continuer' : 'Fermer le bureau'), (e) => (e.jauges.produit > 50 ? 'Keep going' : 'Close the office'), (e) => { if (e.jauges.produit > 50) e.mrr *= 1.2; else { e.burn -= 40_000; payer(e, 0.5); bouger(e, { investisseurs: -8 }); } }]],
  }),
  carte({
    id: 'aff-subvention-region', qui: 'bpi', cond: (e) => e.mois >= 6, unique: true,
    texte: ['« La région offre 300 000 € si vous installez votre siège dans une ville moyenne, à trois heures de la capitale. Vos salariés vivent tous dans la capitale. »', '"The region offers €300,000 if you move your headquarters to a mid-sized town, three hours from the capital. All your employees live in the capital."'],
    options: [
      ['Refuser', 'Refuse', () => {}],
      ['Déménager', 'Move', (e) => { e.tresorerie += 300_000; e.burn *= 0.92; bouger(e, { equipe: -25 }); }],
      ['Un siège sur le papier', 'A headquarters on paper', (e, rng) => { e.tresorerie += 300_000; if (rng() < 0.5) ensuite(e, 'aff-region-controle', 12, ['Votre siège régional n’existait que sur le papier', 'Your regional HQ only existed on paper']); }],
    ],
  }),
  suite({
    id: 'aff-region-controle', qui: 'bpi',
    texte: ['« Le contrôleur de la région est passé à votre siège. Il a trouvé une boîte aux lettres et une plante en plastique. Remboursement intégral exigé. »', '"The region\'s inspector visited your headquarters. He found a letterbox and a plastic plant. Full repayment required."'],
    options: [['Rembourser', 'Repay', (e) => { e.tresorerie -= 330_000; bouger(e, { investisseurs: -8 }); }]],
  }),
  carte({
    id: 'aff-equity-crowdfunding', qui: 'marche', cond: (e) => e.etape <= 1 && e.mois >= 6, unique: true,
    texte: ['Une plateforme de financement participatif vous propose de lever 500 000 € auprès de 1 200 particuliers. Ils deviendront tous actionnaires. Tous. Avec une adresse e-mail.', 'A crowdfunding platform offers to raise €500,000 from 1,200 individuals. They\'ll all become shareholders. All of them. With an e-mail address.'],
    options: [
      ['Non', 'No', () => {}],
      ['Lancer la campagne', 'Launch the campaign', (e) => { e.tresorerie += 500_000; donner(e, 'foule', ['Petits porteurs (crowdfunding)', 'Retail investors (crowdfunding)'], 0.08, ['8 % pour 1 200 petits porteurs', '8% for 1,200 retail investors'], ['De l’argent, et 1 200 actionnaires à informer à chaque décision. Les fonds suivants exigeront souvent de les regrouper dans une holding.', 'Money, and 1,200 shareholders to inform about every decision. Later funds will often require them to be pooled in a holding.']); bouger(e, { investisseurs: -4 }); }],
    ],
  }),
];
