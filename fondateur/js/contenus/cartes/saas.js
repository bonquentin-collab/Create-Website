// Cartes propres au SaaS.
import { carte, suite, note, clause, ensuite, payer, bouger, secteur, et, etapeMin, avecInvestisseurs, voixDuBoard, proposerRachat } from '../aides.js';

const saas = secteur('saas');

export const SAAS = [
  carte({
    id: 'saas-securite', qui: 'corporate', cond: et(saas, (e) => e.mrr > 15_000), unique: true,
    texte: ['« Pour signer, notre RSSI exige une certification ISO 27001. Sans elle, pas de contrat. Avec elle, six mois de travail et deux personnes à temps plein. »', '"To sign, our CISO requires ISO 27001 certification. Without it, no contract. With it, six months of work and two full-time people."'],
    options: [
      ['Renoncer à ce client', 'Give up this customer', (e) => bouger(e, { investisseurs: -5 })],
      ['Certifier', 'Get certified', (e) => { e.burn += 14_000; bouger(e, { produit: -6 }); ensuite(e, 'saas-certifie', 6, ['Vous avez lancé la certification', 'You started the certification']); }],
    ],
  }),
  suite({
    id: 'saas-certifie', qui: 'corporate',
    texte: ['Certification obtenue. Trois grands comptes qui attendaient ce sésame signent dans la foulée.', 'Certification obtained. Three key accounts that were waiting for it sign right away.'],
    options: [['Fêter ça', 'Celebrate', (e) => { e.burn -= 10_000; e.mrr += 30_000; bouger(e, { investisseurs: 10 }); }]],
  }),
  carte({
    id: 'saas-panne', qui: 'cto', cond: saas, delai: 18,
    texte: ['« Panne de notre hébergeur cloud : dix-huit heures d’indisponibilité. Nos contrats prévoient 99,9 %. Les clients réclament des pénalités. »', '"Our cloud provider is down: eighteen hours of outage. Our contracts promise 99.9%. Customers want penalties."'],
    options: [
      ['Payer les pénalités', 'Pay the penalties', (e) => { e.tresorerie -= Math.max(20_000, e.mrr * 0.8); bouger(e, { investisseurs: -3 }); }],
      ['Négocier au cas par cas', 'Negotiate case by case', (e) => { e.mrr *= 0.9; bouger(e, { equipe: -5 }); }],
      ['Passer en multi-cloud', 'Go multi-cloud', (e) => { e.burn += 9_000; bouger(e, { produit: 8 }); }],
    ],
  }),
  carte({
    id: 'saas-marketplace', qui: 'marche', cond: et(saas, etapeMin(1)), unique: true,
    texte: ['Le plus grand éditeur de CRM du monde vous propose d’être mis en avant dans sa marketplace. Il prend 20 % de chaque vente et peut copier votre produit quand il veut.', "The world's biggest CRM vendor offers to feature you in its marketplace. It takes 20% of every sale and can copy your product whenever it likes."],
    options: [
      ['Rester indépendant', 'Stay independent', () => {}],
      ['Signer', 'Sign', (e) => { e.croissanceBonus += 0.05; e.mrr *= 0.95; ensuite(e, 'saas-marketplace-copie', 12, ['Vous dépendez de la marketplace du CRM', "You depend on the CRM's marketplace"]); }],
    ],
  }),
  suite({
    id: 'saas-marketplace-copie', qui: 'marche',
    texte: ['Le CRM annonce une fonctionnalité native qui fait exactement ce que vous faites. Gratuite pour ses clients. La moitié des vôtres viennent de sa marketplace.', 'The CRM announces a native feature that does exactly what you do. Free for its customers. Half of yours come from its marketplace.'],
    options: [
      ['Se replier sur le haut de gamme', 'Retreat upmarket', (e) => { e.mrr *= 0.6; bouger(e, { produit: 8 }); }],
      ['Proposer de vous faire racheter', 'Offer to be acquired', (e, rng) => { if (rng() < 0.4) proposerRachat(e, e.mrr * 12 * 3, ['le géant du CRM', 'the CRM giant']); else { e.mrr *= 0.5; bouger(e, { investisseurs: -10 }); } }],
    ],
  }),
  carte({
    id: 'saas-usage', qui: 'claire', cond: et(saas, avecInvestisseurs), unique: true,
    texte: ['« Passez à une tarification à l’usage : vos meilleurs clients paieront trois fois plus. Les autres découvriront leur facture. »', '"Move to usage-based pricing: your best customers will pay three times more. The others will discover their bill."'],
    options: [
      ['Garder l’abonnement', 'Keep subscriptions', () => {}],
      ['Basculer tout le monde', 'Switch everyone', (e) => { e.mrr *= 1.25; ensuite(e, 'saas-factures-choc', 2, ['Vous êtes passés à la tarification à l’usage', 'You moved to usage-based pricing']); }],
    ],
  }),
  suite({
    id: 'saas-factures-choc', qui: 'corporate',
    texte: ['« Notre facture a été multipliée par quatre. Notre directeur financier veut résilier. Il n’est pas le seul, d’après le groupe LinkedIn de vos clients. »', '"Our bill went up fourfold. Our CFO wants to cancel. He\'s not alone, judging by your customers\' LinkedIn group."'],
    options: [
      ['Plafonner les factures', 'Cap the bills', (e) => { e.mrr *= 0.88; }],
      ['Tenir la position', 'Hold firm', (e) => { e.mrr *= 0.72; bouger(e, { investisseurs: -6, produit: -4 }); }],
    ],
  }),
  carte({
    id: 'saas-plg', qui: 'cto', cond: saas, unique: true,
    texte: ['« Débat interne : on vend avec une équipe commerciale, ou on laisse le produit se vendre seul, essai gratuit et carte bancaire ? »', '"Internal debate: do we sell with a sales team, or let the product sell itself, free trial and credit card?"'],
    options: [
      ['Équipe commerciale', 'Sales team', (e) => { e.burn += 25_000; e.croissanceBonus += 0.04; }],
      ['Les deux, à moitié', 'Both, halfway', (e) => { e.burn += 10_000; e.croissanceBonus += 0.015; bouger(e, { equipe: -4 }); }],
      ['Le produit se vend seul', 'Product-led', (e) => { bouger(e, { produit: 6 }); ensuite(e, 'saas-plg-bilan', 6, ['Vous avez misé sur le produit seul', 'You bet on product-led growth']); }],
    ],
  }),
  suite({
    id: 'saas-plg-bilan', qui: 'cto',
    texte: (e) => (e.jauges.produit > 55
      ? ['« Le bouche-à-oreille fonctionne : les inscriptions doublent chaque trimestre sans un seul commercial. »', '"Word of mouth works: sign-ups double every quarter without a single salesperson."']
      : ['« Des milliers d’essais gratuits, presque aucune conversion. Les grands comptes veulent parler à un humain. »', '"Thousands of free trials, almost no conversions. Key accounts want to talk to a human."']),
    options: [
      [(e) => (e.jauges.produit > 55 ? 'Continuer' : 'Recruter des commerciaux'), (e) => (e.jauges.produit > 55 ? 'Keep going' : 'Hire salespeople'), (e) => { if (e.jauges.produit > 55) e.croissanceBonus += 0.05; else e.burn += 25_000; }],
    ],
  }),
  carte({
    id: 'saas-clone-ia', qui: 'marche', cond: et(saas, (e) => e.mois >= 14), unique: true,
    texte: ['Une start-up de trois personnes a recréé votre produit avec l’IA, en quatre semaines. Elle le vend dix fois moins cher.', 'A three-person start-up rebuilt your product with AI in four weeks. It sells it for a tenth of your price.'],
    options: [
      ['Baisser nos prix de 50 %', 'Cut our prices by 50%', (e) => { e.mrr *= 0.62; bouger(e, { investisseurs: -8 }); }],
      ['Monter en gamme', 'Move upmarket', (e) => { e.mrr *= 0.85; e.burn += 8_000; bouger(e, { produit: 10 }); }],
      ['Les racheter', 'Buy them', (e) => { e.tresorerie -= 300_000; bouger(e, { produit: 8, equipe: -5 }); }],
    ],
  }),
  carte({
    id: 'saas-monolithe', qui: 'cto', cond: et(saas, etapeMin(2)), unique: true,
    texte: ['« Le monolithe ne tient plus la charge. Je propose de tout découper en microservices. Neuf mois, toute l’équipe. »', '"The monolith can\'t handle the load any more. I propose splitting everything into microservices. Nine months, the whole team."'],
    options: [
      ['Optimiser l’existant', 'Optimise what we have', (e) => { bouger(e, { produit: -6 }); }],
      ['Réécrire en microservices', 'Rewrite into microservices', (e) => { e.croissanceBonus -= 0.03; ensuite(e, 'saas-microservices', 9, ['Vous avez lancé la réécriture', 'You started the rewrite']); }],
    ],
  }),
  suite({
    id: 'saas-microservices', qui: 'cto',
    texte: ['« La réécriture a pris quatorze mois au lieu de neuf. Ça marche. Pendant ce temps, aucune nouvelle fonctionnalité, et deux concurrents sont passés devant. »', '"The rewrite took fourteen months instead of nine. It works. Meanwhile, no new features, and two competitors overtook us."'],
    options: [['Rattraper le temps perdu', 'Make up for lost time', (e) => { e.mrr *= 0.9; bouger(e, { produit: 15, equipe: -8 }); }]],
  }),
  carte({
    id: 'saas-open-source', qui: 'cto', cond: saas, unique: true,
    texte: ['« Si on met le cœur du produit en open source, les développeurs nous adopteront. On vendra la version hébergée et le support. »', '"If we open-source the core product, developers will adopt us. We\'ll sell the hosted version and support."'],
    options: [
      ['Rester propriétaire', 'Stay proprietary', () => {}],
      ['Ouvrir le code', 'Open the code', (e) => { e.croissanceBonus += 0.04; e.mrr *= 0.9; ensuite(e, 'saas-fork', 10, ['Vous avez ouvert votre code', 'You open-sourced your code']); }],
    ],
  }),
  suite({
    id: 'saas-fork', qui: 'marche',
    texte: ['Un géant du cloud propose votre logiciel open source en service géré, à moitié prix. Il ne vous reverse rien. C’est légal.', "A cloud giant offers your open-source software as a managed service, at half price. It pays you nothing. It's legal."],
    options: [
      ['Changer de licence', 'Change the licence', (e) => { bouger(e, { produit: -6, investisseurs: 4 }); note(e, ['Changement de licence', 'Licence change'], ['La communauté crie à la trahison, mais le géant doit négocier.', 'The community cries betrayal, but the giant has to negotiate.']); }],
      ['Accepter et innover plus vite', 'Accept it and innovate faster', (e) => { e.mrr *= 0.8; e.burn += 10_000; }],
    ],
  }),
  carte({
    id: 'saas-acquihire', qui: 'avocat', cond: et(saas, (e) => e.mois >= 18 && e.mois <= 50), unique: true,
    texte: (e) => [`« Un géant américain propose de racheter l’équipe, pas le produit, pour ${Math.round(e.mrr * 12 * 2 / 1e5) / 10} M€. Il fermera le produit le mois suivant. Vos clients ne le savent pas encore. »`, `"A US giant offers to buy the team, not the product, for €${Math.round(e.mrr * 12 * 2 / 1e5) / 10}M. It will shut down the product the following month. Your customers don\'t know yet."`],
    options: [
      ['Refuser', 'Refuse', (e) => bouger(e, { equipe: 5 })],
      ['Accepter', 'Accept', (e) => proposerRachat(e, e.mrr * 12 * 2, ['un géant américain', 'a US giant'], true)],
    ],
  }),
  carte({
    id: 'saas-annuel', qui: 'claire', cond: et(saas, avecInvestisseurs), unique: true,
    texte: ['« Proposez 20 % de remise à vos clients pour un paiement annuel d’avance. Vous aurez du cash tout de suite. Les fonds aiment ça. »', '"Offer customers 20% off for paying a year upfront. You\'ll get cash right away. Funds love it."'],
    options: [
      ['Non', 'No', () => {}],
      ['Proposer la remise', 'Offer the discount', (e) => { e.tresorerie += e.mrr * 5; e.mrr *= 0.92; }],
    ],
  }),
  carte({
    id: 'saas-revendeur', qui: 'marcantoine', cond: et(saas, etapeMin(1)), unique: true,
    texte: ['« J’ai un ami qui revend des logiciels aux États-Unis. Exclusivité sur le continent, 40 % de marge. Il est très fort. Enfin, il était très fort. »', '"I have a friend who resells software in the US. Exclusive on the continent, 40% margin. He\'s very good. Well, he used to be very good."'],
    options: [
      ['Non', 'No', () => {}],
      ['Signer l’exclusivité', 'Sign the exclusivity', (e) => { e.croissanceBonus += 0.03; ensuite(e, 'saas-revendeur-bilan', 8, ['Vous avez signé avec le revendeur américain', 'You signed with the US reseller']); }],
    ],
  }),
  suite({
    id: 'saas-revendeur-bilan', qui: 'avocat',
    texte: ['« Le revendeur a encaissé six mois de licences sans vous les reverser, puis a déposé le bilan. Votre exclusivité vous interdit de vendre vous-même aux États-Unis pendant encore deux ans. »', '"The reseller collected six months of licences without paying you, then went bankrupt. Your exclusivity bars you from selling in the US yourself for two more years."'],
    options: [
      ['Plaider', 'Sue', (e) => { e.tresorerie -= 70_000; e.croissanceBonus -= 0.03; }],
      ['Racheter la clause', 'Buy out the clause', (e) => { payer(e, 3); }],
    ],
  }),
  carte({
    id: 'saas-donnees', qui: 'corporate', cond: et(saas, (e) => e.mois >= 10), unique: true,
    texte: ['« Une entreprise d’IA veut acheter les données de vos clients, anonymisées, pour entraîner ses modèles : 400 000 € par an. Anonymisées, on a dit. »', '"An AI company wants to buy your customers\' data, anonymised, to train its models: €400,000 a year. Anonymised, we said."'],
    options: [
      ['Refuser', 'Refuse', (e) => bouger(e, { equipe: 3 })],
      ['Vendre les données', 'Sell the data', (e) => { e.tresorerie += 400_000; ensuite(e, 'saas-donnees-amende', 9, ['Vous avez vendu les données de vos clients', "You sold your customers' data"]); }],
    ],
  }),
  suite({
    id: 'saas-donnees-amende', qui: 'avocat',
    texte: ['« {regulateurDonnees} a été saisi par un client : les données n’étaient pas vraiment anonymes. L’amende peut atteindre 4 % du chiffre d’affaires mondial. Et la presse est au courant. »', '"{regulateurDonnees} received a complaint from a customer: the data was not really anonymous. The fine can reach 4% of global revenue. And the press knows."'],
    options: [
      ['Payer et s’excuser', 'Pay and apologise', (e) => { e.tresorerie -= Math.max(200_000, e.mrr * 6); e.mrr *= 0.8; bouger(e, { investisseurs: -12 }); }],
      ['Contester', 'Contest it', (e) => { e.mrr *= 0.65; bouger(e, { investisseurs: -20, equipe: -10 }); }],
    ],
  }),
  carte({
    id: 'saas-chiffres-gonfles', qui: 'comptable', cond: et(saas, avecInvestisseurs, (e) => e.mois >= 20), unique: true,
    texte: ['« En préparant l’audit, je trouve un problème : votre équipe commerciale comptait dans le MRR des contrats signés mais jamais facturés. Le vrai MRR est 22 % plus bas que celui présenté aux fonds. »', '"While preparing the audit I found a problem: your sales team counted signed but never-invoiced contracts in MRR. The real MRR is 22% lower than what the funds were shown."'],
    options: [
      ['Corriger discrètement', 'Correct it quietly', (e) => { e.mrr *= 0.78; ensuite(e, 'saas-audit-revele', 4, ['Vous avez corrigé le MRR sans prévenir', 'You corrected MRR without telling anyone']); }],
      ['Tout dire au board', 'Tell the board everything', (e) => { e.mrr *= 0.78; bouger(e, { investisseurs: -18, equipe: -6 }); clause(e, ['MRR corrigé de −22 %', 'MRR restated by −22%'], ['La transparence coûte cher, mais moins que le mensonge.', 'Transparency is expensive, but cheaper than a lie.']); }],
    ],
  }),
  suite({
    id: 'saas-audit-revele', qui: 'claire',
    texte: ['« Notre audit annuel a trouvé l’écart, et le fait que vous ne nous l’avez pas dit. Le board se réunit demain. Sans vous. »', '"Our annual audit found the gap, and the fact that you didn\'t tell us. The board meets tomorrow. Without you."'],
    options: [['Affronter le board', 'Face the board', (e) => { bouger(e, { investisseurs: -40 }); e.drapeaux.confianceBrisee = true; }]],
  }),
  carte({
    id: 'saas-cle-fuite', qui: 'cto', cond: saas, unique: true,
    texte: ['« Un stagiaire a publié nos clés d’accès au cloud sur un dépôt public. Quelqu’un a lancé des serveurs de minage de cryptomonnaie pendant le week-end. Facture : 85 000 €. »', '"An intern published our cloud access keys in a public repository. Someone ran crypto-mining servers all weekend. Bill: €85,000."'],
    options: [
      ['Payer et former l’équipe', 'Pay and train the team', (e) => { e.tresorerie -= 85_000; bouger(e, { produit: 3 }); }],
      ['Négocier avec l’hébergeur', 'Negotiate with the provider', (e, rng) => { e.tresorerie -= rng() < 0.5 ? 15_000 : 85_000; }],
    ],
  }),
  carte({
    id: 'saas-achats', qui: 'corporate', cond: et(saas, (e) => e.mrr > 20_000), delai: 18,
    texte: ['« Notre direction des achats exige 30 % de remise au renouvellement. Sinon, appel d’offres. Bonne journée. »', '"Our procurement department demands a 30% discount at renewal. Otherwise, a tender. Have a nice day."'],
    options: [
      ['Céder 30 %', 'Give 30%', (e) => { e.mrr *= 0.9; }],
      ['Céder 10 % contre trois ans', 'Give 10% for three years', (e) => { e.mrr *= 0.96; bouger(e, { investisseurs: 3 }); }],
      ['Aller à l’appel d’offres', 'Go to tender', (e, rng) => { if (rng() < 0.5) bouger(e, { investisseurs: 5 }); else e.mrr *= 0.8; }],
    ],
  }),
  carte({
    id: 'saas-vertical', qui: 'claire', cond: et(saas, (e) => e.mois >= 8), unique: true,
    texte: ['« Vous vendez à tout le monde, donc à personne. Choisissez un secteur, par exemple les cabinets d’avocats, et devenez indispensables. Quitte à perdre les autres. »', '"You sell to everyone, so to no one. Pick a vertical, say law firms, and become indispensable. Even if you lose the others."'],
    options: [
      ['Rester généraliste', 'Stay horizontal', () => {}],
      ['Se spécialiser', 'Go vertical', (e) => { e.mrr *= 0.8; e.croissanceBonus += 0.05; bouger(e, { produit: 10 }); }],
    ],
  }),
  carte({
    id: 'saas-bundle', qui: 'marche', cond: et(saas, (e) => e.mois >= 24), unique: true, poids: 0.7,
    texte: ['Un géant de la bureautique ajoute votre fonctionnalité principale à sa suite. Gratuitement. Pour ses 300 millions d’utilisateurs.', 'An office-software giant adds your core feature to its suite. For free. For its 300 million users.'],
    options: [
      ['Devenir le meilleur sur un créneau', 'Become the best at a niche', (e) => { e.mrr *= 0.7; bouger(e, { produit: 12 }); }],
      ['Couper les coûts et attendre', 'Cut costs and wait', (e) => { e.mrr *= 0.75; e.burn *= 0.7; bouger(e, { equipe: -18 }); }],
      ['Chercher un acheteur', 'Look for a buyer', (e) => { e.mrr *= 0.75; e.drapeaux.chercheAcheteur = true; bouger(e, { investisseurs: -5 }); }],
    ],
  }),
  carte({
    id: 'saas-objectif-board', qui: voixDuBoard, cond: et(saas, avecInvestisseurs), unique: true,
    texte: ['« Le board fixe l’objectif du trimestre : +40 % de MRR. Prime triplée pour l’équipe commerciale si elle l’atteint. »', '"The board sets the quarter\'s target: +40% MRR. Triple bonus for the sales team if it hits it."'],
    options: [
      ['Négocier +20 %', 'Negotiate +20%', (e) => bouger(e, { investisseurs: -6 })],
      ['Accepter le défi', 'Accept the challenge', (e) => { e.mrr *= 1.25; e.burn += 12_000; ensuite(e, 'saas-ventes-forcees', 4, ['Vous avez promis +40 % au board', 'You promised the board +40%']); }],
    ],
  }),
  suite({
    id: 'saas-ventes-forcees', qui: 'cto',
    texte: ['« L’objectif a été atteint grâce à des remises énormes et des clients qui ne correspondaient pas au produit. Ils résilient tous en même temps. »', '"The target was hit through huge discounts and customers who didn\'t fit the product. They\'re all cancelling at once."'],
    options: [['Encaisser le choc', 'Take the hit', (e) => { e.mrr *= 0.78; bouger(e, { investisseurs: -10, equipe: -6 }); }]],
  }),
  carte({
    id: 'saas-poc-gratuits', qui: 'corporate', cond: saas, delai: 14,
    texte: ['« Trois grands groupes veulent un pilote gratuit de six mois avant de décider. Chacun mobilise un développeur à plein temps. »', '"Three large groups want a free six-month pilot before deciding. Each one ties up a full-time developer."'],
    options: [
      ['Les faire payer', 'Charge for them', (e, rng) => { if (rng() < 0.4) e.mrr += 8_000; else bouger(e, { investisseurs: -3 }); }],
      ['Un seul pilote', 'One pilot only', (e) => { bouger(e, { produit: -3 }); e.mrr += 4_000; }],
      ['Les trois, gratuitement', 'All three, for free', (e, rng) => { bouger(e, { produit: -10, equipe: -6 }); if (rng() < 0.5) e.mrr += 20_000; }],
    ],
  }),
  carte({
    id: 'saas-net-retention', qui: 'claire', cond: et(saas, etapeMin(2)), unique: true,
    texte: ['« Votre rétention nette est de 92 %. Les meilleurs sont au-dessus de 120 %. Montez une équipe dédiée à faire grossir les clients existants, ou les valorisations ne suivront pas. »', '"Your net revenue retention is 92%. The best are above 120%. Build a team dedicated to growing existing customers, or valuations won\'t follow."'],
    options: [
      ['Pas maintenant', 'Not now', (e) => bouger(e, { investisseurs: -6 })],
      ['Monter l’équipe', 'Build the team', (e) => { e.burn += 30_000; e.croissanceBonus += 0.04; }],
    ],
  }),
  carte({
    id: 'saas-analyste', qui: 'marche', cond: et(saas, etapeMin(2)), unique: true,
    texte: ['Un cabinet d’analystes vous propose d’apparaître dans son classement annuel des leaders. Indépendant, bien sûr. Le « programme de relations analystes » coûte 90 000 € par an.', 'An analyst firm offers to feature you in its annual leaders ranking. Independent, of course. The "analyst relations programme" costs €90,000 a year.'],
    options: [
      ['Refuser', 'Decline', () => {}],
      ['Payer', 'Pay', (e) => { e.tresorerie -= 90_000; e.croissanceBonus += 0.02; bouger(e, { investisseurs: 4 }); }],
    ],
  }),
  carte({
    id: 'saas-refonte-ui', qui: 'cto', cond: saas, unique: true,
    texte: ['« Notre interface date de 2019. Une refonte complète séduirait les nouveaux clients. Les anciens détestent le changement. »', '"Our interface is from 2019. A complete redesign would win new customers. Old ones hate change."'],
    options: [
      ['Petites touches', 'Small tweaks', (e) => bouger(e, { produit: 3 })],
      ['Refonte complète', 'Full redesign', (e, rng) => { e.burn += 6_000; bouger(e, { produit: 10 }); if (rng() < 0.4) e.mrr *= 0.92; }],
    ],
  }),
  carte({
    id: 'saas-churn-cohorte', qui: 'cto', cond: et(saas, (e) => e.mois >= 9), delai: 16,
    texte: ['« Les clients signés il y a un an partent en masse : ils n’ont jamais vraiment utilisé le produit. Personne ne les a accompagnés. »', '"Customers signed a year ago are leaving in droves: they never really used the product. Nobody onboarded them."'],
    options: [
      ['Laisser partir', 'Let them go', (e) => { e.mrr *= 0.86; }],
      ['Créer une équipe d’accompagnement', 'Build a customer success team', (e) => { e.mrr *= 0.94; e.burn += 14_000; bouger(e, { produit: 4 }); }],
    ],
  }),
];

