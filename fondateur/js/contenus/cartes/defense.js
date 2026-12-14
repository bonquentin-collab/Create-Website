// Cartes propres à la défense : habilitations, cycles d'achat interminables, éthique et contrôle des capitaux.
import { carte, suite, note, clause, ensuite, donner, payer, bouger, secteur, et, etapeMin, avecInvestisseurs, voixDuBoard, proposerRachat } from '../aides.js';

const def = secteur('defense');
const habilite = (e) => !!e.drapeaux.habilitation;

export const DEFENSE = [
  suite({
    id: 'defense-habilitation', qui: 'colonel',
    texte: (e) => (e.table.some((d) => d.id.startsWith('us-') || d.id === 'shenzhen')
      ? ['« Habilitation refusée : un de vos actionnaires est étranger. Revenez quand votre capital sera… plus national. »', '"Clearance refused: one of your shareholders is foreign. Come back when your cap table is… more domestic."']
      : ['« Habilitations accordées. Vous pouvez désormais accéder aux programmes classifiés. Ne parlez de rien à personne, y compris à vos investisseurs. »', '"Clearances granted. You can now access classified programmes. Don\'t tell anyone anything, including your investors."']),
    options: [[(e) => 'Compris', (e) => 'Understood', (e) => {
      if (e.table.some((d) => d.id.startsWith('us-') || d.id === 'shenzhen')) { e.drapeaux.habilitation = false; bouger(e, { investisseurs: -8 }); }
      else { e.drapeaux.habilitation = true; e.mrr += 8_000; bouger(e, { produit: 6 }); ensuite(e, 'def-premier-contrat', 6, ['Vous avez obtenu vos habilitations', 'You obtained your clearances']); }
    }]],
  }),
  suite({
    id: 'def-premier-contrat', qui: 'colonel',
    texte: ['« Premier contrat : une étude de faisabilité. 300 000 €. Payés à 120 jours après service fait. Le service fait, c’est nous qui le constatons. »', '"First contract: a feasibility study. €300,000. Paid 120 days after delivery. We decide when it\'s delivered."'],
    options: [
      ['Signer', 'Sign', (e) => { e.burn += 8_000; ensuite(e, 'def-paiement', 5, ['Vous avez livré l’étude de faisabilité', 'You delivered the feasibility study']); }],
    ],
  }),
  suite({
    id: 'def-paiement', qui: 'comptable',
    texte: ['« Le paiement de l’État est arrivé. Avec trois mois de retard. Entre-temps, on a payé les salaires avec le découvert. »', '"The state payment arrived. Three months late. Meanwhile we paid salaries with the overdraft."'],
    options: [['Respirer', 'Breathe', (e) => { e.tresorerie += 300_000; e.mrr += 12_000; bouger(e, { investisseurs: 6 }); }]],
  }),
  carte({
    id: 'def-appel-offres', qui: 'colonel', cond: et(def, habilite), delai: 18,
    texte: ['« Appel d’offres pour 40 M€ sur huit ans. Dossier de 900 pages. Réponse dans quatorze mois. Vous concourez contre deux groupes qui ont rédigé le cahier des charges. »', '"Tender for €40M over eight years. 900-page file. Answer in fourteen months. You compete against two groups who wrote the specifications."'],
    options: [
      ['Ne pas répondre', 'Don\'t bid', () => {}],
      ['Se faire sous-traitant d’un grand', 'Become a large group\'s subcontractor', (e) => { e.mrr += 15_000; bouger(e, { investisseurs: 3, produit: -4 }); }],
      ['Répondre seul', 'Bid alone', (e) => { e.tresorerie -= 120_000; bouger(e, { produit: -6 }); ensuite(e, 'def-resultat-ao', 14, ['Vous avez répondu seul à l’appel d’offres', 'You bid alone on the tender']); }],
    ],
  }),
  suite({
    id: 'def-resultat-ao', qui: 'colonel',
    texte: (e) => (e.jauges.produit > 60
      ? ['« Vous avez gagné. Contre toute attente. Les deux groupes contestent l’attribution devant le tribunal administratif. »', '"You won. Against all odds. The two groups are challenging the award in the administrative court."']
      : ['« Attribué au groupe le mieux connu. Votre offre était “techniquement remarquable”. »', '"Awarded to the better-known group. Your bid was \'technically remarkable\'."']),
    options: [[(e) => (e.jauges.produit > 60 ? 'Attendre le tribunal' : 'Encaisser'), (e) => (e.jauges.produit > 60 ? 'Wait for the court' : 'Take it'), (e) => {
      if (e.jauges.produit > 60) { e.mrr += 60_000; bouger(e, { investisseurs: 15 }); }
      else bouger(e, { equipe: -8, investisseurs: -6 });
    }]],
  }),
  carte({
    id: 'def-fonds-esg', qui: voixDuBoard, cond: et(def, avecInvestisseurs), unique: true,
    texte: ['« Nos propres investisseurs, des fonds de pension nordiques, ont une politique d’exclusion des armes. Nous devons sortir de votre capital. Ou vous devez sortir de la défense. »', '"Our own investors, Nordic pension funds, have a weapons exclusion policy. We must exit your cap table. Or you must exit defence."'],
    options: [
      ['Les laisser sortir', 'Let them exit', (e) => { bouger(e, { investisseurs: -15 }); e.drapeaux.leverVite = true; note(e, ['Un fonds veut sortir', 'A fund wants out'], ['Ses actions devront être rachetées par quelqu’un : il faut lever plus tôt que prévu.', 'Someone will have to buy its shares: you must raise earlier than planned.']); }],
      ['Créer une filiale civile', 'Create a civilian subsidiary', (e) => { e.drapeaux.dual = true; e.burn += 15_000; bouger(e, { produit: -6 }); }],
    ],
  }),
  carte({
    id: 'def-export', qui: 'avocat', cond: et(def, (e) => e.mois >= 14), unique: true,
    texte: ['« Un pays du Golfe veut commander pour 12 M€. Il faut une licence d’{exportDefense}. Délai : un an. Le pays en question fait la une pour de mauvaises raisons. »', '"A Gulf country wants to order €12M worth. You need an {exportDefense} licence. Delay: a year. The country is in the headlines for bad reasons."'],
    options: [
      ['Refuser', 'Refuse', (e) => bouger(e, { equipe: 6 })],
      ['Demander la licence', 'Apply for the licence', (e) => { ensuite(e, 'def-export-decision', 10, ['Vous avez demandé une licence d’exportation', 'You applied for an export licence']); }],
    ],
  }),
  suite({
    id: 'def-export-decision', qui: 'avocat',
    texte: (e) => (e.jauges.investisseurs > 50
      ? ['« Licence accordée. Le contrat est signé. Une ONG publie votre nom dans un rapport. Trois ingénieurs démissionnent. »', '"Licence granted. The contract is signed. An NGO publishes your name in a report. Three engineers resign."']
      : ['« Licence refusée pour raisons diplomatiques. Le pays commande à un concurrent américain. »', '"Licence refused for diplomatic reasons. The country orders from a US competitor."']),
    options: [[(e) => 'Suite', () => 'Next', (e) => { if (e.jauges.investisseurs > 50) { e.mrr += 70_000; bouger(e, { equipe: -15 }); } else bouger(e, { investisseurs: -5 }); }]],
  }),
  carte({
    id: 'def-guerre', qui: 'marche', cond: et(def, (e) => e.mois >= 10), unique: true, poids: 0.8,
    texte: ['La guerre éclate aux frontières de l’Europe. En une semaine, tous les ministères veulent tout, tout de suite.', 'War breaks out on Europe\'s borders. Within a week, every ministry wants everything, now.'],
    options: [
      ['Produire au maximum', 'Produce flat out', (e) => { e.mrr *= 2.2; e.burn *= 1.5; bouger(e, { equipe: -10, investisseurs: 15 }); }],
      ['Rester sur la feuille de route', 'Stick to the roadmap', (e) => { e.mrr *= 1.4; bouger(e, { produit: 6 }); }],
    ],
  }),
  carte({
    id: 'def-cyberattaque', qui: 'cto', cond: def, unique: true,
    texte: ['« Nous avons été piratés. Probablement un État. Ils ont eu accès aux plans pendant trois mois. Nous devons le déclarer. »', '"We\'ve been hacked. Probably a state actor. They had access to the designs for three months. We must report it."'],
    options: [
      ['Déclarer immédiatement', 'Report immediately', (e) => { e.drapeaux.habilitation = false; bouger(e, { investisseurs: -10 }); payer(e, 2); ensuite(e, 'def-rehabilitation', 8, ['Vous avez déclaré la cyberattaque', 'You reported the cyberattack']); }],
      ['Ne rien dire', 'Say nothing', (e, rng) => { if (rng() < 0.6) ensuite(e, 'def-cyber-decouverte', 6, ['Vous avez caché la cyberattaque', 'You hid the cyberattack']); }],
    ],
  }),
  suite({
    id: 'def-rehabilitation', qui: 'colonel',
    texte: ['« Vos systèmes ont été audités et reconstruits. Vous récupérez vos habilitations. Merci de nous avoir prévenus. Peu le font. »', '"Your systems have been audited and rebuilt. You get your clearances back. Thank you for telling us. Few do."'],
    options: [['Merci', 'Thank you', (e) => { e.drapeaux.habilitation = true; bouger(e, { investisseurs: 8 }); }]],
  }),
  suite({
    id: 'def-cyber-decouverte', qui: 'colonel',
    texte: ['« Les services ont retrouvé vos plans chez un concurrent étranger. Et ils savent que vous saviez. Toutes vos habilitations sont retirées. Les contrats en cours sont suspendus. »', '"The services found your designs at a foreign competitor. And they know you knew. All your clearances are withdrawn. Ongoing contracts are suspended."'],
    options: [['Encaisser', 'Take it', (e) => { e.drapeaux.habilitation = false; e.mrr *= 0.4; bouger(e, { investisseurs: -25, equipe: -10 }); }]],
  }),
  carte({
    id: 'def-fonds-americain', qui: 'croissance', cond: et(def, (e) => e.mois >= 12), unique: true,
    texte: ['Un fonds américain spécialisé défense offre 15 M€ à une valorisation record. Avec un siège au board et un droit de regard sur les clients.', 'A US defence-specialist fund offers €15M at a record valuation. With a board seat and a say over customers.'],
    options: [
      ['Décliner', 'Decline', (e) => bouger(e, { investisseurs: -3 })],
      ['Accepter', 'Accept', (e) => { e.tresorerie += 15_000_000; donner(e, 'us-defense', ['Fonds américain défense', 'US defence fund'], 0.18, ['18 % pour le fonds américain', '18% for the US fund'], ['Plus d’argent que jamais. Mais un actionnaire étranger regarde vos contrats nationaux.', 'More money than ever. But a foreign shareholder now looks at your national contracts.']); ensuite(e, 'def-controle-ide', 3, ['Vous avez accepté un fonds américain', 'You accepted a US fund']); }],
    ],
  }),
  suite({
    id: 'def-controle-ide', qui: 'avocat',
    texte: ['« {controleIDE} impose des conditions : le fonds américain n’aura ni siège au board ni accès aux informations sensibles. Le fonds menace de retirer son offre. »', '"{controleIDE} imposes conditions: the US fund will get neither a board seat nor access to sensitive information. The fund threatens to withdraw."'],
    options: [
      ['Accepter les conditions', 'Accept the conditions', (e, rng) => { if (rng() < 0.5) { bouger(e, { investisseurs: -6 }); } else { e.tresorerie -= 15_000_000; const d = e.table.find((x) => x.id === 'us-defense'); if (d) d.actions = 0; bouger(e, { investisseurs: -15 }); note(e, ['Le fonds américain se retire', 'The US fund pulls out'], ['L’argent repart. Les actions sont annulées.', 'The money goes back. The shares are cancelled.']); } }],
    ],
  }),
  carte({
    id: 'def-ethique-equipe', qui: 'drh', cond: def, delai: 20,
    texte: ['« Une pétition interne circule : quarante salariés demandent que nos drones ne soient jamais armés. Ils l’ont envoyée à un journaliste “par erreur”. »', '"An internal petition is circulating: forty employees demand that our drones never be armed. They sent it to a journalist \'by mistake\'."'],
    options: [
      ['Signer la charte', 'Sign the charter', (e) => { bouger(e, { equipe: 10, investisseurs: -6 }); e.mrr *= 0.92; }],
      ['Ignorer', 'Ignore it', (e) => bouger(e, { equipe: -12 })],
      ['Licencier les meneurs', 'Fire the ringleaders', (e) => { bouger(e, { equipe: -22, investisseurs: 4 }); payer(e, 1); note(e, ['Licenciements', 'Dismissals'], ['Les {prudhommes} vous attendent.', 'The {prudhommes} await you.']); }],
    ],
  }),
  carte({
    id: 'def-salon', qui: 'colonel', cond: def, delai: 12,
    texte: ['« Le grand salon de la défense, c’est dans un mois. Un stand coûte 150 000 €. Tous les décideurs y sont. Vos concurrents aussi, avec des stands à un million. »', '"The big defence fair is in a month. A booth costs €150,000. Every decision-maker is there. So are your competitors, with million-euro booths."'],
    options: [
      ['Y aller en visiteur', 'Go as a visitor', (e) => bouger(e, { investisseurs: 2 })],
      ['Prendre un stand', 'Take a booth', (e, rng) => { e.tresorerie -= 150_000; if (rng() < 0.5) e.mrr += 20_000; bouger(e, { investisseurs: 5 }); }],
    ],
  }),
  carte({
    id: 'def-cycle-achat', qui: 'colonel', cond: et(def, (e) => e.mois >= 6), delai: 15,
    texte: ['« Excellente nouvelle : votre produit est retenu. Mauvaise nouvelle : le budget est décalé à l’année prochaine. Peut-être celle d’après. »', '"Great news: your product is selected. Bad news: the budget is pushed to next year. Maybe the one after."'],
    options: [
      ['Attendre', 'Wait', (e) => { bouger(e, { investisseurs: -6 }); }],
      ['Chercher des clients civils', 'Look for civilian customers', (e) => { e.drapeaux.dual = true; e.burn += 8_000; e.croissanceBonus += 0.02; }],
    ],
  }),
  carte({
    id: 'def-grand-groupe', qui: 'corporate', cond: et(def, (e) => e.mois >= 18), unique: true,
    texte: ['« Notre groupe de défense voudrait prendre 30 % de votre capital. Vous auriez accès à tous nos clients. Et nous aurions un œil sur tout ce que vous faites. »', '"Our defence group would like to take 30% of your equity. You\'d get access to all our customers. And we\'d have an eye on everything you do."'],
    options: [
      ['Refuser', 'Refuse', () => {}],
      ['Accepter', 'Accept', (e) => { e.tresorerie += 6_000_000; donner(e, 'groupe-defense', ['Groupe de défense', 'Defence group'], 0.3, ['30 % pour le groupe de défense', '30% for the defence group'], ['Un actionnaire stratégique : il apporte des clients, et fait fuir ses concurrents… qui étaient aussi vos clients.', 'A strategic shareholder: it brings customers, and scares off its competitors… who were also your customers.']); e.mrr *= 1.3; e.drapeaux.preemption = true; bouger(e, { investisseurs: 6 }); }],
    ],
  }),
  carte({
    id: 'def-souverainete', qui: 'colonel', cond: et(def, (e) => e.mois >= 20), unique: true,
    texte: ['« Le gouvernement veut créer un “champion national”. Il propose de vous fusionner avec deux concurrents. Le directeur général serait l’un des deux autres fondateurs. »', '"The government wants to create a \'national champion\'. It proposes merging you with two competitors. The CEO would be one of the other two founders."'],
    options: [
      ['Refuser', 'Refuse', (e) => bouger(e, { investisseurs: -8 })],
      ['Accepter la fusion', 'Accept the merger', (e) => { proposerRachat(e, Math.max(5_000_000, e.mrr * 12 * 5), ['le champion national', 'the national champion']); }],
    ],
  }),
  carte({
    id: 'def-drone-test', qui: 'cto', cond: def, delai: 14,
    texte: ['« Le prototype s’est écrasé pendant la démonstration devant le ministre. Sur le parking. Le ministre était sur le parking. »', '"The prototype crashed during the demo in front of the minister. In the car park. The minister was in the car park."'],
    options: [
      ['Faire de l’humour', 'Make a joke of it', (e, rng) => { if (rng() < 0.5) bouger(e, { investisseurs: 4 }); else bouger(e, { investisseurs: -10 }); }],
      ['Refaire une démo dans un mois', 'Redo the demo in a month', (e) => { payer(e, 1); bouger(e, { produit: 6, equipe: -6 }); }],
    ],
  }),
  carte({
    id: 'def-banque', qui: 'comptable', cond: def, unique: true,
    texte: ['« Notre banque ferme notre compte. Politique interne : pas de clients dans l’armement. Vous avez trente jours. »', '"Our bank is closing our account. Internal policy: no clients in arms. You have thirty days."'],
    options: [
      ['Chercher une banque en urgence', 'Find a bank urgently', (e) => { bouger(e, { equipe: -6 }); payer(e, 0.5); }],
      ['Passer par une néobanque', 'Use a neobank', (e, rng) => { if (rng() < 0.4) { note(e, ['La néobanque gèle vos fonds', 'The neobank freezes your funds'], ['« Vérification de conformité. » Trois semaines sans pouvoir payer personne.', '"Compliance check." Three weeks unable to pay anyone.']); bouger(e, { equipe: -12 }); } }],
    ],
  }),
  carte({
    id: 'def-fonds-souverain', qui: 'bpi', cond: et(def, (e) => e.mois >= 10), unique: true,
    texte: ['« Le fonds souverain de défense peut entrer à votre capital : 3 M€. Il ne demande rien. Sauf un droit de veto sur toute vente à un acheteur étranger. »', '"The sovereign defence fund can invest: €3M. It asks for nothing. Except a veto on any sale to a foreign buyer."'],
    options: [
      ['Refuser', 'Refuse', () => {}],
      ['Accepter', 'Accept', (e) => { e.tresorerie += 3_000_000; donner(e, 'fonds-souverain', ['Fonds souverain de défense', 'Sovereign defence fund'], 0.1, ['10 % pour le fonds souverain', '10% for the sovereign fund'], ['Un actionnaire patient… qui réduit le nombre d’acheteurs possibles.', 'A patient shareholder… who reduces the number of possible buyers.']); e.drapeaux.preemption = true; bouger(e, { investisseurs: 8 }); clause(e, ['Veto sur les ventes à l’étranger', 'Veto on foreign sales'], ['Moins d’acheteurs, c’est un prix de sortie plus bas.', 'Fewer buyers means a lower exit price.'], { terme: 'preemption' }); }],
    ],
  }),
  carte({
    id: 'def-recrutement', qui: 'drh', cond: def, delai: 16,
    texte: ['« Pour un poste habilité, il faut des nationaux, sans casier, sans lien avec l’étranger. Le candidat idéal a passé un an en Erasmus en Russie. »', '"A cleared position needs nationals, no record, no foreign ties. The ideal candidate spent an Erasmus year in Russia."'],
    options: [
      ['L’embaucher sur un projet non classifié', 'Hire him on an unclassified project', (e) => bouger(e, { produit: 4 })],
      ['Attendre un autre candidat', 'Wait for another candidate', (e) => bouger(e, { produit: -5, equipe: -3 })],
    ],
  }),
  carte({
    id: 'def-ia-autonome', qui: 'colonel', cond: et(def, (e) => e.mois >= 16), unique: true,
    texte: ['« Pouvez-vous rendre le système totalement autonome ? Sans humain dans la boucle. Les Américains le font déjà, paraît-il. »', '"Can you make the system fully autonomous? No human in the loop. The Americans already do, apparently."'],
    options: [
      ['Non : un humain décide', 'No: a human decides', (e) => bouger(e, { equipe: 8, investisseurs: -4 })],
      ['Oui', 'Yes', (e) => { e.mrr += 25_000; bouger(e, { equipe: -16 }); note(e, ['Système autonome', 'Autonomous system'], ['Le contrat est signé. Votre directrice technique a pris un congé sabbatique.', 'The contract is signed. Your CTO took a sabbatical.']); }],
    ],
  }),
  carte({
    id: 'def-dual-civil', qui: 'corporate', cond: et(def, (e) => !!e.drapeaux.dual), delai: 18,
    texte: ['Un industriel civil veut votre technologie pour surveiller ses pipelines. Mêmes capteurs, aucun problème éthique, des marges plus faibles.', 'A civilian manufacturer wants your technology to monitor its pipelines. Same sensors, no ethical issues, thinner margins.'],
    options: [
      ['Décliner', 'Decline', () => {}],
      ['Signer', 'Sign', (e) => { e.mrr += 15_000; bouger(e, { equipe: 4 }); }],
    ],
  }),
  carte({
    id: 'def-audit-secu', qui: 'colonel', cond: et(def, habilite), delai: 20,
    texte: ['« Audit de sécurité surprise. Un salarié avait un mot de passe sur un post-it. Le post-it était sur l’écran. L’écran était devant la fenêtre. »', '"Surprise security audit. An employee had a password on a sticky note. The note was on the screen. The screen faced the window."'],
    options: [
      ['Sanctionner le salarié', 'Discipline the employee', (e) => bouger(e, { equipe: -6 })],
      ['Former tout le monde', 'Train everyone', (e) => { payer(e, 0.5); bouger(e, { produit: -3 }); }],
    ],
  }),
  carte({
    id: 'def-paiement-retard', qui: 'comptable', cond: et(def, (e) => e.mrr > 10_000), delai: 14,
    texte: ['« L’État nous doit 400 000 €. Le service payeur a changé de logiciel. Les factures “sont dans le système”. »', '"The state owes us €400,000. The paying office changed software. The invoices \'are in the system\'."'],
    options: [
      ['Attendre', 'Wait', (e) => { e.tresorerie -= 200_000; ensuite(e, 'def-paiement-arrive', 4, ['L’État vous devait 400 000 €', 'The state owed you €400,000']); }],
      ['Affacturer la créance', 'Factor the receivable', (e) => { e.tresorerie -= 40_000; }],
    ],
  }),
  suite({
    id: 'def-paiement-arrive', qui: 'comptable',
    texte: ['« Les 400 000 € sont arrivés. Avec des intérêts moratoires de 1 800 €. Le service payeur nous souhaite une bonne journée. »', '"The €400,000 arrived. With €1,800 in late-payment interest. The paying office wishes us a good day."'],
    options: [['Respirer', 'Breathe', (e) => { e.tresorerie += 201_800; }]],
  }),
];
