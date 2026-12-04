// Fiscalité : crédits d'impôt, contrôles, TVA, holding, prix de transfert. Le fisc a toujours le temps.
import { carte, suite, note, clause, ensuite, payer, bouger, et, etapeMin, avecInvestisseurs, moisDeBurn } from '../aides.js';

const tech = (e) => e.secteur !== 'saas' || e.mois >= 6;

export const FISCALITE = [
  carte({
    id: 'fisc-cir', qui: 'comptable', cond: et(tech, (e) => e.mois >= 8), unique: true,
    texte: ['« Vous avez droit à {creditImpot} : 30 % de vos dépenses de recherche remboursées. Il faut documenter chaque heure de chaque ingénieur. Un cabinet le fait pour vous, contre 25 % du montant. »', '"You\'re entitled to {creditImpot}: 30% of your research spending refunded. Every hour of every engineer must be documented. A firm will do it for you, for 25% of the amount."'],
    options: [
      ['Ne pas le demander', 'Don\'t claim it', () => {}],
      ['Le faire soi-même', 'Do it yourselves', (e) => { e.tresorerie += moisDeBurn(e, 2.4); bouger(e, { produit: -5 }); ensuite(e, 'fisc-controle-cir', 18, ['Vous avez demandé le crédit d’impôt vous-même', 'You claimed the tax credit yourselves']); }],
      ['Passer par le cabinet', 'Use the firm', (e) => { e.tresorerie += moisDeBurn(e, 1.8); ensuite(e, 'fisc-cabinet-cir', 16, ['Un cabinet a monté votre dossier de crédit d’impôt', 'A firm prepared your tax credit claim']); }],
    ],
  }),
  suite({
    id: 'fisc-controle-cir', qui: 'comptable',
    texte: (e) => (e.jauges.produit > 50
      ? ['« Contrôle de {fisc} sur votre crédit d’impôt. Votre documentation est propre. Le contrôleur est presque déçu. »', '"{fisc} is auditing your tax credit. Your paperwork is clean. The inspector looks almost disappointed."']
      : ['« Contrôle de {fisc} : la moitié des projets déclarés n’étaient pas de la recherche, selon eux. Il faut rembourser, avec pénalités. »', '"{fisc} audit: half the declared projects were not research, they say. You must pay it back, with penalties."']),
    options: [[(e) => (e.jauges.produit > 50 ? 'Ouf' : 'Rembourser'), (e) => (e.jauges.produit > 50 ? 'Phew' : 'Pay it back'), (e) => { if (e.jauges.produit <= 50) { payer(e, 1.5); bouger(e, { investisseurs: -6 }); } }]],
  }),
  suite({
    id: 'fisc-cabinet-cir', qui: 'comptable',
    texte: ['« Le cabinet qui a monté votre dossier vient d’être épinglé : il gonflait systématiquement les montants. {fisc} contrôle tous ses clients. Vous en êtes. »', '"The firm that prepared your claim has just been caught systematically inflating amounts. {fisc} is auditing all its clients. You\'re one of them."'],
    options: [
      ['Rembourser sans discuter', 'Pay back without arguing', (e) => { payer(e, 1.2); }],
      ['Contester', 'Contest', (e, rng) => { e.tresorerie -= 25_000; if (rng() < 0.5) payer(e, 2); bouger(e, { produit: -4 }); }],
    ],
  }),
  carte({
    id: 'fisc-statut-rd', qui: 'comptable', cond: (e) => e.mois >= 4 && e.mois <= 36, unique: true,
    texte: ['« Avec {statutRD}, on {effetStatutRD}. Il faut que la R&D représente au moins 15 % des charges et que vous restiez indépendants. Après une grosse levée, vous pourriez le perdre. »', '"With {statutRD}, we {effetStatutRD}. R&D must be at least 15% of costs and you must stay independent. After a big round, you might lose it."'],
    options: [
      ['Ne pas s’embêter', 'Don\'t bother', () => {}],
      ['Demander le statut', 'Apply for the status', (e) => { e.burn *= 0.93; e.drapeaux.statutRD = true; note(e, ['Statut fiscal pour la R&D', 'R&D tax status'], ['Vos charges baissent tant que vous remplissez les conditions.', 'Your costs drop as long as you meet the conditions.']); }],
    ],
  }),
  carte({
    id: 'fisc-statut-perdu', qui: 'comptable', cond: (e) => e.drapeaux.statutRD && e.etape >= 2, unique: true,
    texte: ['« Mauvaise nouvelle : depuis la dernière levée, un fonds contrôle plus de 50 % du capital avec ses fonds frères. Vous perdez {statutRD}, avec effet rétroactif sur l’année. »', '"Bad news: since the last round, one fund controls over 50% of the equity together with its sister funds. You lose {statutRD}, retroactively for the year."'],
    options: [['Payer le rappel', 'Pay the back taxes', (e) => { e.drapeaux.statutRD = false; e.burn /= 0.93; payer(e, 0.8); }]],
  }),
  carte({
    id: 'fisc-tva', qui: 'comptable', cond: (e) => e.mrr > 8_000, unique: true,
    texte: ['« Vous facturez des clients dans six pays européens. Vous appliquez la TVA française à tout le monde. Ce n’est pas la bonne règle, depuis le début. »', '"You invoice customers in six European countries. You charge French VAT to everyone. That\'s been the wrong rule from the start."'],
    options: [
      ['Régulariser spontanément', 'Correct it voluntarily', (e) => { payer(e, 0.6); bouger(e, { produit: -3 }); }],
      ['Corriger pour l’avenir seulement', 'Fix it going forward only', (e, rng) => { if (rng() < 0.4) ensuite(e, 'fisc-tva-redressement', 10, ['Vous n’avez pas régularisé la TVA', 'You did not correct past VAT']); }],
    ],
  }),
  suite({
    id: 'fisc-tva-redressement', qui: 'comptable',
    texte: ['« Redressement de TVA sur trois ans, plus 40 % de majoration pour manquement délibéré. Ils ont trouvé l’e-mail où je vous prévenais. »', '"VAT reassessment over three years, plus a 40% surcharge for deliberate failure. They found the e-mail where I warned you."'],
    options: [['Payer', 'Pay', (e) => { payer(e, 2.2); bouger(e, { investisseurs: -10 }); }]],
  }),
  carte({
    id: 'fisc-holding', qui: 'avocat', cond: et(etapeMin(1), (e) => e.mois >= 18), unique: true,
    texte: ['« Avant une éventuelle vente, apportez vos actions à une holding personnelle : {holdingFiscale}. Coût : 15 000 € de frais. Économie potentielle : énorme, si vous vendez un jour. »', '"Before a possible sale, contribute your shares to a personal holding company: {holdingFiscale}. Cost: €15,000 in fees. Potential saving: huge, if you ever sell."'],
    options: [
      ['Plus tard', 'Later', () => {}],
      ['Créer la holding', 'Set up the holding', (e) => { e.drapeaux.holding = true; e.encaisse -= 15_000; note(e, ['Holding personnelle', 'Personal holding'], ['Payée de votre poche. Vos actions sont désormais détenues par votre holding.', 'Paid out of your own pocket. Your shares are now held by your holding.']); }],
    ],
  }),
  carte({
    id: 'fisc-secondaire-impot', qui: 'comptable', cond: (e) => e.encaisse > 50_000, unique: true,
    texte: (e) => [`« Vous avez vendu des actions lors d’un secondaire. Rappel : ${e.drapeaux.holding ? 'votre holding diffère l’impôt, tant que vous réinvestissez' : '{impotPlusValue} s’applique. Vous avez déjà dépensé l’argent ?'} »`, `"You sold shares in a secondary. Reminder: ${e.drapeaux.holding ? 'your holding defers the tax, as long as you reinvest' : '{impotPlusValue} applies. Have you already spent the money?'}"`],
    options: [[(e) => 'Payer ce qu’il faut', (e) => 'Pay what\'s due', (e) => { e.encaisse -= e.drapeaux.holding ? 0 : e.encaisse * 0.3; }]],
  }),
  carte({
    id: 'fisc-exit-tax', qui: 'avocat', cond: (e) => e.drapeaux.us || e.mois >= 30, unique: true, poids: 0.7,
    texte: ['« Vous envisagez de vous installer à l’étranger pour développer la filiale ? Attention à {exitTax} : vos plus-values latentes peuvent être imposées au départ, même si vous n’avez rien vendu. »', '"Thinking of moving abroad to grow the subsidiary? Beware of {exitTax}: your unrealised gains can be taxed when you leave, even if you\'ve sold nothing."'],
    options: [
      ['Rester', 'Stay', (e) => bouger(e, { investisseurs: -3 })],
      ['Partir quand même', 'Move anyway', (e) => { e.encaisse -= 40_000; e.croissanceBonus += 0.03; bouger(e, { equipe: -5 }); }],
    ],
  }),
  carte({
    id: 'fisc-controle-surprise', qui: 'comptable', cond: (e) => e.mois >= 20, unique: true,
    texte: ['« Avis de vérification de comptabilité. Trois exercices. Le contrôleur s’installe dans la salle de réunion pendant six semaines. Il aime le café fort. »', '"Notice of tax audit. Three financial years. The inspector moves into the meeting room for six weeks. He likes strong coffee."'],
    options: [
      ['Coopérer en tout', 'Cooperate fully', (e, rng) => { bouger(e, { produit: -4 }); if (rng() < 0.5) payer(e, 0.4); }],
      ['Prendre un avocat fiscaliste', 'Hire a tax lawyer', (e) => { e.tresorerie -= 30_000; }],
    ],
  }),
  carte({
    id: 'fisc-notes-frais', qui: 'comptable', cond: (e) => e.mois >= 10, unique: true,
    texte: ['« Petite question : pourquoi la société a-t-elle payé un week-end à Ibiza, “séminaire stratégique”, pour quatre personnes dont votre conjoint ? »', '"Quick question: why did the company pay for a weekend in Ibiza, \'strategy offsite\', for four people including your partner?"'],
    options: [
      ['Rembourser de ma poche', 'Pay it back myself', (e) => { e.encaisse -= 6_000; }],
      ['C’était vraiment un séminaire', 'It really was an offsite', (e, rng) => { if (rng() < 0.5) { bouger(e, { investisseurs: -12, equipe: -6 }); note(e, ['L’affaire d’Ibiza', 'The Ibiza affair'], ['Les photos Instagram de votre conjoint ont circulé au board.', "Your partner's Instagram photos made the rounds at the board."]); } }],
    ],
  }),
  carte({
    id: 'fisc-prix-transfert', qui: 'avocat', cond: (e) => e.drapeaux.us, unique: true,
    texte: ['« Votre filiale américaine utilise votre logiciel sans rien payer à la maison mère. Pour {fisc}, c’est un transfert de bénéfices. Il faut une convention de prix de transfert, et la documenter. »', '"Your US subsidiary uses your software without paying the parent company anything. For {fisc}, that\'s profit shifting. You need a transfer-pricing agreement, documented."'],
    options: [
      ['Faire la convention', 'Draw up the agreement', (e) => { e.tresorerie -= 45_000; }],
      ['On verra au contrôle', 'We\'ll see at the audit', (e) => ensuite(e, 'fisc-prix-transfert-redressement', 14, ['Vous n’avez pas documenté vos prix de transfert', 'You did not document transfer pricing'])],
    ],
  }),
  suite({
    id: 'fisc-prix-transfert-redressement', qui: 'comptable',
    texte: ['« Redressement : {fisc} estime que la filiale aurait dû payer des redevances. Et le fisc américain estime le contraire. Vous êtes imposés deux fois. »', '"Reassessment: {fisc} believes the subsidiary should have paid royalties. And the US tax authorities think the opposite. You\'re taxed twice."'],
    options: [['Payer, deux fois', 'Pay, twice', (e) => { payer(e, 1.8); bouger(e, { investisseurs: -6 }); }]],
  }),
  carte({
    id: 'fisc-subvention-imposable', qui: 'comptable', cond: (e) => e.depart === 'subvention' && e.mois >= 10, unique: true,
    texte: ['« Petit détail : la subvention que vous avez reçue est imposable. Vous pensiez qu’elle ne l’était pas. Votre premier bénéfice fiscal est donc… une subvention. »', '"Small detail: the grant you received is taxable. You thought it wasn\'t. Your first taxable profit is therefore… a grant."'],
    options: [['Payer l’impôt', 'Pay the tax', (e) => payer(e, 0.5)]],
  }),
  carte({
    id: 'fisc-stock-options-taxe', qui: 'drh', cond: et(avecInvestisseurs, (e) => e.mois >= 24), unique: true,
    texte: ['« Les salariés qui ont exercé leurs {stockOptions} découvrent qu’ils doivent de l’impôt sur un gain qu’ils n’ont pas encaissé. Ils sont furieux. Contre vous. »', '"Employees who exercised their {stockOptions} discover they owe tax on a gain they never received. They\'re furious. With you."'],
    options: [
      ['Leur prêter de quoi payer', 'Lend them the money to pay', (e) => { payer(e, 0.5); bouger(e, { equipe: 8 }); }],
      ['Leur expliquer la loi', 'Explain the law to them', (e) => bouger(e, { equipe: -10 })],
    ],
  }),
  carte({
    id: 'fisc-cotisations', qui: 'comptable', cond: (e) => e.mois >= 6, delai: 30,
    texte: ['« {organismeSocial} a recalculé vos cotisations : vos “freelances” travaillaient à plein temps, avec vos horaires et votre matériel. Pour eux, ce sont des salariés. Rappel sur deux ans. »', '"{organismeSocial} has recalculated your contributions: your \'freelancers\' worked full-time, on your schedule and with your equipment. To them, they\'re employees. Back-payments over two years."'],
    options: [
      ['Payer et les embaucher', 'Pay and hire them', (e) => { payer(e, 1); e.burn *= 1.06; bouger(e, { equipe: 6 }); }],
      ['Contester', 'Contest', (e, rng) => { e.tresorerie -= 20_000; if (rng() < 0.6) payer(e, 1.3); }],
    ],
  }),
  carte({
    id: 'fisc-paradis', qui: 'marcantoine', cond: et(avecInvestisseurs, etapeMin(2)), unique: true,
    texte: ['« Les vrais fondateurs installent leur holding au Luxembourg, ou à Dubaï. Je connais quelqu’un. Tout est légal. Presque tout. »', '"Real founders set up their holding in Luxembourg, or Dubai. I know someone. It\'s all legal. Almost all."'],
    options: [
      ['Non merci', 'No thanks', (e) => bouger(e, { equipe: 2 })],
      ['Écouter son contact', 'Hear out his contact', (e, rng) => { e.encaisse -= 25_000; if (rng() < 0.4) ensuite(e, 'fisc-abus-droit', 18, ['Vous avez monté une holding à l’étranger', 'You set up a holding abroad']); }],
    ],
  }),
  suite({
    id: 'fisc-abus-droit', qui: 'avocat',
    texte: ['« {fisc} qualifie votre montage d’abus de droit : une holding sans bureau, sans salarié, sans raison autre que fiscale. Pénalité de 80 %. Et un article dans la presse économique. »', '"{fisc} calls your structure an abuse of law: a holding with no office, no staff, no reason other than tax. 80% penalty. And an article in the business press."'],
    options: [['Payer et se taire', 'Pay and keep quiet', (e) => { e.encaisse -= 120_000; bouger(e, { investisseurs: -15, equipe: -6 }); }]],
  }),
  carte({
    id: 'fisc-lettre-recommandee', qui: 'comptable', cond: (e) => e.mois >= 3, delai: 24,
    texte: ['« Une lettre recommandée de {fisc}. Je l’ai ouverte. C’est un remboursement de 312 €. Ils se sont trompés en votre faveur. Profitez-en, ça n’arrivera plus. »', '"A registered letter from {fisc}. I opened it. It\'s a €312 refund. They made a mistake in your favour. Enjoy it, it won\'t happen again."'],
    options: [['Encadrer la lettre', 'Frame the letter', (e) => { e.tresorerie += 312; bouger(e, { equipe: 2 }); }]],
  }),
  carte({
    id: 'fisc-taxe-numerique', qui: 'comptable', cond: (e) => e.secteur === 'saas' && e.mrr > 50_000, unique: true,
    texte: ['Une nouvelle taxe sur les services numériques vise les géants américains. Le seuil a été mal calibré : vous êtes dedans, eux ont trouvé un montage pour en sortir.', 'A new digital services tax targets the US giants. The threshold was poorly set: you\'re caught by it, they found a structure to avoid it.'],
    options: [['Payer', 'Pay', (e) => { e.mrr *= 0.97; bouger(e, { investisseurs: -2 }); }]],
  }),
  carte({
    id: 'fisc-cfo-erreur', qui: 'comptable', cond: et(avecInvestisseurs, (e) => e.mois >= 15), unique: true,
    texte: ['« J’ai une confession : je n’ai pas payé les acomptes d’impôt du trimestre. J’ai cru que vous étiez en perte. Vous l’êtes. Mais pas fiscalement, à cause du crédit d’impôt. »', '"I have a confession: I didn\'t pay the quarterly tax instalments. I thought you were loss-making. You are. But not for tax purposes, because of the tax credit."'],
    options: [
      ['Payer avec les pénalités', 'Pay with penalties', (e) => payer(e, 0.4)],
      ['Changer de cabinet comptable', 'Change accounting firm', (e) => { payer(e, 0.5); bouger(e, { produit: -3 }); }],
    ],
  }),
];
