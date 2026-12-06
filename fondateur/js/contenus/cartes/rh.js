// Ressources humaines : recrutements, départs, conflits, burn-out, droit du travail.
import { carte, suite, note, clause, ensuite, pool, payer, bouger, et, etapeMin, avecInvestisseurs } from '../aides.js';

const grande = etapeMin(1); // la DRH arrive avec la première vraie levée

export const RH = [
  carte({
    id: 'rh-brillant-toxique', qui: 'cto', cond: (e) => e.mois >= 6, unique: true,
    texte: ['« Notre meilleur développeur produit le double des autres. Il a aussi fait pleurer trois collègues ce mois-ci. Deux menacent de partir s’il reste. »', '"Our best developer produces twice as much as anyone. He also made three colleagues cry this month. Two threaten to leave if he stays."'],
    options: [
      ['Le garder', 'Keep him', (e) => { bouger(e, { produit: 6, equipe: -14 }); ensuite(e, 'rh-toxique-suite', 5, ['Vous avez gardé le développeur toxique', 'You kept the toxic developer']); }],
      ['Le recadrer, une dernière fois', 'Warn him, one last time', (e, rng) => { if (rng() < 0.4) bouger(e, { equipe: 4 }); else bouger(e, { equipe: -6 }); }],
      ['Le licencier', 'Fire him', (e) => { bouger(e, { produit: -10, equipe: 10 }); payer(e, 0.3); }],
    ],
  }),
  suite({
    id: 'rh-toxique-suite', qui: 'drh',
    texte: ['« Une salariée a déposé une plainte pour harcèlement moral. Elle cite des messages Slack. Elle cite aussi votre réponse : “il est indispensable”. »', '"An employee has filed a harassment complaint. She quotes Slack messages. She also quotes your reply: \'he\'s indispensable\'."'],
    options: [
      ['Le licencier pour faute grave', 'Fire him for gross misconduct', (e) => { bouger(e, { produit: -10, equipe: 6, investisseurs: -6 }); payer(e, 0.8); }],
      ['Négocier avec la salariée', 'Settle with the employee', (e) => { payer(e, 1); bouger(e, { equipe: -10 }); }],
    ],
  }),
  carte({
    id: 'rh-burnout', qui: 'drh', cond: et(grande, (e) => e.jauges.equipe < 55), delai: 14,
    texte: ['« Deux arrêts maladie pour épuisement cette semaine. Le médecin du travail demande un rendez-vous. Avec vous. »', '"Two sick leaves for burnout this week. The occupational doctor wants a meeting. With you."'],
    options: [
      ['Imposer une semaine de fermeture', 'Close the company for a week', (e) => { bouger(e, { equipe: 12, produit: -5 }); e.mrr *= 0.98; }],
      ['Recruter des renforts', 'Hire reinforcements', (e) => { e.burn += 18_000; bouger(e, { equipe: 6 }); }],
      ['Promettre que ça ira mieux après la levée', 'Promise it\'ll be better after the round', (e) => bouger(e, { equipe: -10 })],
    ],
  }),
  carte({
    id: 'rh-vous-burnout', qui: 'mere', cond: (e) => e.mois >= 18, unique: true,
    texte: ['« Tu as une voix bizarre. Tu dors combien d’heures ? Quatre ? Ton père a fait un infarctus à ton âge, je te rappelle. »', '"You sound strange. How many hours do you sleep? Four? Your father had a heart attack at your age, may I remind you."'],
    options: [
      ['Prendre deux semaines', 'Take two weeks off', (e) => { bouger(e, { equipe: 6, investisseurs: -4 }); }],
      ['Ça va, maman', 'I\'m fine, mum', (e, rng) => { if (rng() < 0.35) ensuite(e, 'rh-vous-arret', 4, ['Vous n’avez pas pris de repos', 'You didn\'t take a break']); }],
    ],
  }),
  suite({
    id: 'rh-vous-arret', qui: 'drh',
    texte: ['Vous vous êtes évanoui en plein comité de direction. Arrêt de travail : un mois. L’entreprise tourne sans vous. Un peu trop bien, selon le board.', 'You fainted in the middle of a leadership meeting. Sick leave: one month. The company runs without you. A bit too well, according to the board.'],
    options: [['Se reposer, enfin', 'Rest, finally', (e) => { bouger(e, { investisseurs: -10, equipe: 4 }); }]],
  }),
  carte({
    id: 'rh-cse', qui: 'drh', cond: (e) => e.etape >= 2, unique: true,
    texte: ['« Nous avons passé le seuil des 50 salariés. Il faut élire {cse}, et le consulter avant chaque décision importante. Y compris une vente. »', '"We\'ve crossed 50 employees. We must elect {cse}, and consult it before every major decision. Including a sale."'],
    options: [
      ['Le faire bien', 'Do it properly', (e) => { payer(e, 0.2); bouger(e, { equipe: 6 }); }],
      ['Le faire au minimum', 'Do the bare minimum', (e) => { bouger(e, { equipe: -6 }); ensuite(e, 'rh-delit-entrave', 10, ['Vous avez traité les représentants du personnel au minimum', 'You gave staff representatives the bare minimum']); }],
    ],
  }),
  suite({
    id: 'rh-delit-entrave', qui: 'avocat',
    texte: ['« Les représentants du personnel n’ont pas été consultés sur le plan de réorganisation. C’est un délit d’entrave. Le plan est suspendu par le juge. »', '"Staff representatives weren\'t consulted on the reorganisation plan. That\'s an offence. A judge has suspended the plan."'],
    options: [['Recommencer la procédure', 'Restart the procedure', (e) => { payer(e, 0.5); bouger(e, { equipe: -6, investisseurs: -6 }); }]],
  }),
  carte({
    id: 'rh-licenciement', qui: 'claire', cond: et(avecInvestisseurs, (e) => e.mois >= 20), delai: 24,
    texte: ['« Le marché se retourne. Le board recommande de réduire les effectifs de 25 % ce mois-ci. Ceux qui restent travailleront plus. »', '"The market is turning. The board recommends cutting 25% of headcount this month. Those who stay will work harder."'],
    options: [
      ['Refuser', 'Refuse', (e) => bouger(e, { investisseurs: -14 })],
      ['Baisser tous les salaires de 15 %', 'Cut all salaries by 15%', (e) => { e.burn *= 0.88; bouger(e, { equipe: -14 }); }],
      ['Licencier 25 %', 'Lay off 25%', (e) => { e.burn *= 0.78; payer(e, 1); bouger(e, { equipe: -22, produit: -6, investisseurs: 8 }); note(e, ['Plan de licenciement', 'Layoffs'], ['Vous avez annoncé la nouvelle en visio. Ça a fuité sur LinkedIn avant la fin de la réunion.', 'You announced it on a video call. It leaked on LinkedIn before the meeting ended.']); }],
    ],
  }),
  carte({
    id: 'rh-rupture', qui: 'drh', cond: grande, delai: 16,
    texte: ['« Un commercial qui ne vend rien depuis six mois refuse de partir. Il propose {rupture} avec douze mois de salaire. Sinon, il reste. »', '"A salesman who hasn\'t sold anything in six months refuses to leave. He proposes {rupture} with twelve months\' salary. Otherwise, he stays."'],
    options: [
      ['Payer', 'Pay', (e) => { e.tresorerie -= 70_000; e.burn -= 6_000; }],
      ['Le licencier quand même', 'Fire him anyway', (e, rng) => { e.burn -= 6_000; if (rng() < 0.5) ensuite(e, 'rh-prudhommes', 10, ['Vous avez licencié un commercial sans dossier', 'You fired a salesman without a proper file']); }],
      ['Le garder', 'Keep him', (e) => bouger(e, { equipe: -4 })],
    ],
  }),
  suite({
    id: 'rh-prudhommes', qui: 'avocat',
    texte: ['« Convocation devant {prudhommes}. Le dossier de licenciement tenait sur une page. Le juge a ri. Pas longtemps. »', '"Summons before {prudhommes}. The dismissal file fitted on one page. The judge laughed. Not for long."'],
    options: [['Payer la condamnation', 'Pay the award', (e) => { e.tresorerie -= 110_000; bouger(e, { equipe: -4 }); }]],
  }),
  carte({
    id: 'rh-teletravail', qui: 'drh', cond: grande, unique: true,
    texte: ['« Le board veut que tout le monde revienne au bureau cinq jours par semaine. La moitié de l’équipe vit à plus de 200 km. »', '"The board wants everyone back in the office five days a week. Half the team lives more than 200 km away."'],
    options: [
      ['Tout le monde au bureau', 'Everyone back in the office', (e) => { bouger(e, { equipe: -16, investisseurs: 6, produit: 3 }); }],
      ['Deux jours par semaine', 'Two days a week', (e) => bouger(e, { equipe: -3 })],
      ['Rester en télétravail total', 'Stay fully remote', (e) => { bouger(e, { equipe: 8, investisseurs: -6 }); e.burn *= 0.97; }],
    ],
  }),
  carte({
    id: 'rh-salaire-fuite', qui: 'drh', cond: grande, unique: true,
    texte: ['« Le fichier des salaires a fuité sur le Slack général. Le nouveau directeur commercial gagne deux fois plus que la développeuse qui a codé la v1. »', '"The salary spreadsheet leaked on the main Slack channel. The new sales director earns twice as much as the developer who built v1."'],
    options: [
      ['Augmenter tout le monde', 'Give everyone a raise', (e) => { e.burn *= 1.08; bouger(e, { equipe: 8 }); }],
      ['Publier une grille transparente', 'Publish a transparent pay scale', (e) => { e.burn *= 1.03; bouger(e, { equipe: 4 }); }],
      ['Chercher qui a fait fuiter', 'Find out who leaked it', (e) => bouger(e, { equipe: -14 })],
    ],
  }),
  carte({
    id: 'rh-poaching', qui: 'cto', cond: (e) => e.mois >= 10, delai: 14,
    texte: ['« Un concurrent qui vient de lever 50 M€ appelle nos développeurs un par un. Offre : +40 %. Trois ont déjà accepté un entretien. »', '"A competitor who just raised €50M is calling our developers one by one. Offer: +40%. Three have already taken an interview."'],
    options: [
      ['Les laisser partir', 'Let them go', (e) => bouger(e, { produit: -12, equipe: -6 })],
      ['Augmenter de 20 %', 'Raise salaries by 20%', (e) => { e.burn *= 1.07; bouger(e, { equipe: 4 }); }],
      ['Distribuer des {stockOptions}', 'Hand out {stockOptions}', (e) => { pool(e, 0.03, ['Rallonge de {stockOptions} contre le débauchage', 'Extra {stockOptions} against poaching'], ['3 % du capital en plus pour l’équipe : tout le monde est dilué, mais l’équipe reste.', '3% more of the equity for the team: everyone is diluted, but the team stays.']); bouger(e, { equipe: 6 }); }],
    ],
  }),
  carte({
    id: 'rh-premier-commercial', qui: 'cto', cond: (e) => e.mois >= 5 && e.etape <= 1, unique: true,
    texte: ['« Le candidat au poste de directeur commercial vient d’une grande entreprise de logiciels. Il veut 180 000 € fixe, une voiture et 2 % du capital. Il a l’air formidable en entretien. Ils ont tous l’air formidables en entretien. »', '"The sales director candidate comes from a big software company. He wants €180,000 base, a car and 2% equity. He was great in the interview. They\'re all great in interviews."'],
    options: [
      ['Refuser', 'Refuse', () => {}],
      ['L’embaucher', 'Hire him', (e) => { e.burn += 18_000; pool(e, 0.02, ['2 % pour le directeur commercial', '2% for the sales director'], ['Des actions promises à un salarié : elles sortent du capital de tout le monde.', 'Shares promised to an employee: they come out of everyone\'s stake.']); ensuite(e, 'rh-commercial-bilan', 6, ['Vous avez embauché un directeur commercial venu d’un grand groupe', 'You hired a sales director from a big company']); }],
    ],
  }),
  suite({
    id: 'rh-commercial-bilan', qui: 'cto',
    texte: (e) => (e.jauges.produit > 55
      ? ['« Il a signé quatre gros contrats. Il était vraiment formidable. »', '"He signed four big contracts. He really was great."']
      : ['« Six mois, zéro contrat. Il dit que le produit n’est pas prêt. Il a peut-être raison. Il a surtout besoin d’une équipe de dix personnes et d’une marque connue. »', '"Six months, zero contracts. He says the product isn\'t ready. Maybe he\'s right. Mostly he needs a ten-person team and a famous brand."']),
    options: [[(e) => (e.jauges.produit > 55 ? 'Bravo' : 'Se séparer de lui'), (e) => (e.jauges.produit > 55 ? 'Well done' : 'Let him go'), (e) => { if (e.jauges.produit > 55) e.mrr *= 1.25; else { e.burn -= 18_000; payer(e, 0.5); } }]],
  }),
  carte({
    id: 'rh-stagiaires', qui: 'comptable', cond: (e) => e.mois >= 4, unique: true,
    texte: ['« Vous avez six stagiaires et trois salariés. Les stagiaires font le travail de salariés. L’inspection du travail adore ce genre de ratio. »', '"You have six interns and three employees. The interns do employees\' work. Labour inspectors love that kind of ratio."'],
    options: [
      ['Embaucher les deux meilleurs', 'Hire the best two', (e) => { e.burn += 7_000; bouger(e, { equipe: 6 }); }],
      ['Continuer', 'Carry on', (e, rng) => { if (rng() < 0.35) { payer(e, 0.6); note(e, ['Requalification des stages', 'Internships reclassified'], ['L’inspection du travail est passée.', 'The labour inspectors came by.']); } }],
    ],
  }),
  carte({
    id: 'rh-cofondateur-salaire', qui: 'ines', cond: (e) => e.mois >= 10, unique: true,
    texte: ['« On se paie 2 000 € par mois depuis un an. J’ai deux enfants. Soit on se paie normalement, soit je dois trouver un vrai travail. »', '"We\'ve been paying ourselves €2,000 a month for a year. I have two kids. Either we pay ourselves properly, or I have to find a real job."'],
    options: [
      ['Rester à 2 000 €', 'Stay at €2,000', (e) => bouger(e, { equipe: -12 })],
      ['Passer à un salaire de marché', 'Move to a market salary', (e) => { e.burn += 9_000; bouger(e, { equipe: 8 }); }],
    ],
  }),
  carte({
    id: 'rh-diversite', qui: 'claire', cond: et(avecInvestisseurs, grande), unique: true,
    texte: ['« Votre équipe de direction : sept hommes, même école, même âge. Nos investisseurs institutionnels posent des questions. Moi aussi, d’ailleurs. »', '"Your leadership team: seven men, same school, same age. Our institutional investors are asking questions. So am I, by the way."'],
    options: [
      ['Les prochains recrutements changeront ça', 'The next hires will change that', (e) => bouger(e, { investisseurs: 3, equipe: 3 })],
      ['On recrute les meilleurs, point', 'We hire the best, period', (e) => bouger(e, { investisseurs: -8 })],
    ],
  }),
  carte({
    id: 'rh-offsite', qui: 'drh', cond: grande, delai: 20,
    texte: ['« Pour souder l’équipe : séminaire de trois jours à la montagne. 60 000 €. Ou un apéro au bureau, 400 €. »', '"To bring the team together: a three-day offsite in the mountains. €60,000. Or drinks at the office, €400."'],
    options: [
      ['L’apéro', 'Drinks', (e) => bouger(e, { equipe: 2 })],
      ['La montagne', 'The mountains', (e, rng) => { e.tresorerie -= 60_000; bouger(e, { equipe: 10 }); if (rng() < 0.2) note(e, ['Jambe cassée', 'Broken leg'], ['Votre CTO a voulu montrer qu’il savait skier.', 'Your CTO wanted to show he could ski.']); }],
    ],
  }),
  carte({
    id: 'rh-manager', qui: 'cto', cond: (e) => e.mois >= 14, unique: true,
    texte: ['« Je suis développeur, pas manager. On est vingt-cinq. Je passe mes journées en réunions et je ne code plus. Je suis malheureux. »', '"I\'m a developer, not a manager. There are twenty-five of us. I spend my days in meetings and don\'t code any more. I\'m miserable."'],
    options: [
      ['Recruter un VP Engineering au-dessus de lui', 'Hire a VP Engineering above him', (e, rng) => { e.burn += 15_000; if (rng() < 0.5) bouger(e, { produit: 8 }); else bouger(e, { equipe: -10, produit: -4 }); }],
      ['L’envoyer en formation management', 'Send him on a management course', (e) => { payer(e, 0.1); bouger(e, { equipe: -3 }); }],
    ],
  }),
  carte({
    id: 'rh-clause-non-concurrence', qui: 'avocat', cond: (e) => e.mois >= 8, unique: true,
    texte: ['« Votre ancien directeur produit vient de rejoindre votre principal concurrent. Sa clause de non-concurrence n’a jamais été payée, elle n’est donc pas valable. Il emmène sa connaissance de toute votre feuille de route. »', '"Your former head of product just joined your main competitor. His non-compete was never paid for, so it isn\'t valid. He takes your entire roadmap in his head."'],
    options: [
      ['Accélérer la feuille de route', 'Speed up the roadmap', (e) => { e.burn += 8_000; bouger(e, { equipe: -4, produit: 4 }); }],
      ['Le poursuivre quand même', 'Sue him anyway', (e) => { e.tresorerie -= 40_000; bouger(e, { equipe: -6 }); }],
    ],
  }),
  carte({
    id: 'rh-vesting-salarie', qui: 'drh', cond: et(grande, (e) => e.table.some((d) => d.id === 'esop')), unique: true,
    texte: ['« Une salariée part au bout de quatre ans. Elle veut exercer ses {stockOptions}, mais le prix d’exercice et l’impôt représentent un an de salaire. Elle a 90 jours pour se décider. »', '"An employee is leaving after four years. She wants to exercise her {stockOptions}, but the strike price and the tax add up to a year\'s salary. She has 90 days to decide."'],
    options: [
      ['Appliquer la règle des 90 jours', 'Apply the 90-day rule', (e) => bouger(e, { equipe: -8 })],
      ['Prolonger le délai à dix ans', 'Extend the window to ten years', (e) => { bouger(e, { equipe: 8, investisseurs: -3 }); clause(e, ['Délai d’exercice prolongé', 'Extended exercise window'], ['Les salariés qui partent gardent leurs options plus longtemps : moins d’options reviennent dans le pool.', 'Departing employees keep their options longer: fewer options return to the pool.']); }],
    ],
  }),
  carte({
    id: 'rh-entretien-annuel', qui: 'drh', cond: grande, delai: 22,
    texte: ['« Les entretiens annuels sont dans une semaine. Personne n’a d’objectifs écrits. Tout le monde va demander une augmentation. »', '"Annual reviews are in a week. Nobody has written objectives. Everyone will ask for a raise."'],
    options: [
      ['Augmenter tout le monde de 3 %', 'Give everyone 3%', (e) => { e.burn *= 1.03; bouger(e, { equipe: 3 }); }],
      ['Reporter les entretiens', 'Postpone the reviews', (e) => bouger(e, { equipe: -7 })],
      ['Primes au mérite seulement', 'Merit bonuses only', (e) => { e.burn *= 1.02; bouger(e, { equipe: -2, produit: 3 }); }],
    ],
  }),
  carte({
    id: 'rh-cto-depart', qui: 'cto', cond: (e) => e.mois >= 20 && e.equipe !== 'trio', unique: true, poids: 0.7,
    texte: ['« J’ai une offre d’une licorne. Je ne pars pas pour l’argent. Enfin, un peu. Si vous m’accordez 3 % du capital, je reste. »', '"I have an offer from a unicorn. I\'m not leaving for the money. Well, a bit. If you give me 3% of the equity, I\'ll stay."'],
    options: [
      ['Le laisser partir', 'Let him go', (e) => { bouger(e, { produit: -20, equipe: -10 }); note(e, ['Départ du CTO', 'CTO leaves'], ['Son remplaçant met six mois à comprendre le code.', 'His replacement takes six months to understand the code.']); }],
      ['Lui donner 3 %', 'Give him 3%', (e) => { pool(e, 0.03, ['3 % pour retenir le CTO', '3% to keep the CTO'], ['Une rétention en actions : il reste, tout le monde est dilué.', 'Retention in shares: he stays, everyone is diluted.']); bouger(e, { produit: 4 }); }],
    ],
  }),
  carte({
    id: 'rh-recrutement-rate', qui: 'drh', cond: grande, delai: 18,
    texte: ['« Le directeur marketing que nous avons embauché il y a trois mois a menti sur son CV. Il n’a jamais travaillé chez Google. Il a juste visité les bureaux. »', '"The marketing director we hired three months ago lied on his CV. He never worked at Google. He just visited the offices."'],
    options: [
      ['Le licencier', 'Fire him', (e) => { payer(e, 0.2); bouger(e, { equipe: -3 }); }],
      ['Il est plutôt bon, en fait', 'He\'s actually pretty good', (e) => bouger(e, { equipe: -5, produit: 3 })],
    ],
  }),
  carte({
    id: 'rh-greve', qui: 'drh', cond: (e) => e.etape >= 2 && e.jauges.equipe < 45, unique: true,
    texte: ['« Le support client est en grève. Revendication : les salaires des développeurs. C’est la première grève dans une start-up de la ville. Les journalistes sont devant la porte. »', '"Customer support is on strike. Demand: developer-level pay. It\'s the first strike at a start-up in town. Journalists are at the door."'],
    options: [
      ['Négocier', 'Negotiate', (e) => { e.burn *= 1.05; bouger(e, { equipe: 10 }); }],
      ['Externaliser le support', 'Outsource support', (e) => { e.burn *= 0.97; e.mrr *= 0.93; bouger(e, { equipe: -15, investisseurs: 4 }); }],
    ],
  }),
  carte({
    id: 'rh-reference', qui: 'claire', cond: et(avecInvestisseurs, (e) => e.mois >= 16), unique: true,
    texte: ['« Nous avons appelé vos anciens salariés, comme nous le faisons pour chaque CEO. Plusieurs disent que vous êtes “difficile”. Je voulais vous l’entendre dire. »', '"We called your former employees, as we do for every CEO. Several say you\'re \'difficult\'. I wanted to hear it from you."'],
    options: [
      ['Reconnaître et prendre un coach', 'Admit it and hire a coach', (e) => { payer(e, 0.1); bouger(e, { investisseurs: 6, equipe: 4 }); }],
      ['C’étaient des mauvais', 'They were bad hires', (e) => bouger(e, { investisseurs: -10 })],
    ],
  }),
];
