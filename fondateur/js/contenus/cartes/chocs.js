// Chocs : les décisions violentes. Aucune bonne réponse, seulement des façons différentes d'avoir mal.
import { carte, suite, note, clause, ensuite, donner, pool, payer, bouger, et, etapeMin, avecInvestisseurs, voixDuBoard, proposerRachat, runway } from '../aides.js';
import { total } from '../../captable.js';

export const CHOCS = [
  carte({
    id: 'choc-banque', qui: 'comptable', cond: (e) => e.tresorerie > 500_000, unique: true, poids: 0.7,
    texte: ['« La banque où dort toute notre trésorerie vient d’être fermée par le régulateur. Les dépôts sont garantis jusqu’à 100 000 €. Le reste… on verra dans quelques mois. Peut-être. »', '"The bank holding all our cash has just been shut down by the regulator. Deposits are guaranteed up to €100,000. The rest… we\'ll see in a few months. Maybe."'],
    options: [
      ['Attendre le liquidateur', 'Wait for the liquidator', (e) => { const bloque = e.tresorerie - 100_000; e.tresorerie = 100_000; ensuite(e, 'choc-banque-retour', 5, ['Votre banque a fait faillite', 'Your bank failed']); e.drapeaux.argentBloque = bloque; bouger(e, { equipe: -10 }); }],
      ['Revendre la créance à un fonds vautour, à 60 %', 'Sell the claim to a vulture fund, at 60%', (e) => { e.tresorerie = 100_000 + (e.tresorerie - 100_000) * 0.6; bouger(e, { investisseurs: -4 }); }],
    ],
  }),
  suite({
    id: 'choc-banque-retour', qui: 'comptable',
    texte: ['« Le liquidateur a revendu la banque. Les dépôts sont récupérés à 95 %. On a survécu cinq mois avec 100 000 €. Je ne sais pas comment. Je ne veux pas savoir. »', '"The liquidator sold the bank. Deposits are recovered at 95%. We survived five months on €100,000. I don\'t know how. I don\'t want to know."'],
    options: [['Respirer', 'Breathe', (e) => { e.tresorerie += (e.drapeaux.argentBloque ?? 0) * 0.95; e.drapeaux.argentBloque = 0; }]],
  }),
  carte({
    id: 'choc-incendie', qui: 'cto', cond: (e) => e.mois >= 6, unique: true, poids: 0.5,
    texte: ['« Le datacenter de notre hébergeur a brûlé. Nos sauvegardes étaient… dans le même datacenter. On a perdu trois semaines de données clients. »', '"Our host\'s datacenter burned down. Our backups were… in the same datacenter. We lost three weeks of customer data."'],
    options: [
      ['Tout avouer aux clients', 'Confess everything to customers', (e) => { e.mrr *= 0.75; bouger(e, { produit: -10, investisseurs: -8 }); }],
      ['Reconstituer à la main, nuit et jour', 'Rebuild by hand, night and day', (e) => { e.mrr *= 0.88; bouger(e, { equipe: -18, produit: -8 }); }],
    ],
  }),
  carte({
    id: 'choc-gros-client', qui: 'corporate', cond: (e) => e.mrr > 20_000, delai: 30,
    texte: ['« Nous avons été rachetés. Le nouveau groupe a son propre outil. Nous résilions tous nos contrats, y compris le vôtre. Nous représentions 40 % de votre chiffre d’affaires, je crois ? »', '"We\'ve been acquired. The new group has its own tool. We\'re cancelling all our contracts, including yours. We were 40% of your revenue, I think?"'],
    options: [
      ['Licencier pour survivre', 'Lay off to survive', (e) => { e.mrr *= 0.6; e.burn *= 0.75; bouger(e, { equipe: -20 }); }],
      ['Garder l’équipe et chercher d’autres clients', 'Keep the team and find new customers', (e) => { e.mrr *= 0.6; e.croissanceBonus += 0.03; bouger(e, { investisseurs: -10 }); }],
    ],
  }),
  carte({
    id: 'choc-pont-humiliant', qui: voixDuBoard, cond: et(avecInvestisseurs, (e) => e.mois - (e.drapeaux.moisEchecLevee ?? -99) <= 5 && runway(e) < 6), delai: 18,
    texte: ['« On peut vous sauver. Prêt relais de six mois, convertible avec une décote de 50 % et une liquidation préférentielle de 3x. Ou vous coulez. Vous avez jusqu’à ce soir. »', '"We can save you. Six-month bridge loan, convertible at a 50% discount with a 3x liquidation preference. Or you sink. You have until tonight."'],
    options: [
      ['Couler la tête haute', 'Sink with dignity', (e) => bouger(e, { investisseurs: -20 })],
      ['Signer', 'Sign', (e) => {
        e.tresorerie += e.burn * 6;
        donner(e, 'pont-3x', ['Fonds du prêt relais (3x)', 'Bridge fund (3x)'], 0.2, ['Prêt relais converti : 20 %, préférence 3x', 'Bridge converted: 20%, 3x preference'], ['Une préférence de 3x : à la vente, ce fonds récupère trois fois sa mise avant que vous touchiez un euro.', 'A 3x preference: on a sale, this fund gets three times its money back before you see a euro.']);
        const d = e.table.find((x) => x.id === 'pont-3x');
        if (d) { const investi = e.burn * 6; const prix = investi / d.actions; d.pref = { serie: 'Pont', investi, prixOrig: prix, prixConv: prix, multiple: 3, participatif: false, plafond: null, antiDilution: 'aucune' }; }
        clause(e, ['Préférence de liquidation 3x', '3x liquidation preference'], ['Le prix de la survie.', 'The price of survival.'], { terme: 'preference' });
      }],
    ],
  }),
  carte({
    id: 'choc-fondatrice-malade', qui: 'ines', cond: (e) => e.mois >= 12, unique: true, poids: 0.4,
    texte: ['« Je dois m’arrêter. Pour longtemps. Je ne peux pas t’en dire plus. Je ne sais pas si je reviendrai. »', '"I have to stop. For a long time. I can\'t tell you more. I don\'t know if I\'ll come back."'],
    options: [
      ['Lui garder sa place et son salaire', 'Keep her job and salary for her', (e) => { bouger(e, { equipe: 8, produit: -10 }); }],
      ['Recruter quelqu’un pour la remplacer', 'Hire someone to replace her', (e) => { e.burn += 12_000; bouger(e, { equipe: -6 }); }],
    ],
  }),
  carte({
    id: 'choc-fraude-cfo', qui: 'comptable', cond: et(avecInvestisseurs, (e) => e.mois >= 18), unique: true, poids: 0.5,
    texte: ['« Votre directeur financier a détourné 600 000 € en trois ans. De fausses factures d’un fournisseur qui n’existe pas. Il est injoignable depuis lundi. Il a posté une photo de plage dimanche. »', '"Your CFO embezzled €600,000 over three years. Fake invoices from a supplier that doesn\'t exist. He\'s been unreachable since Monday. He posted a beach photo on Sunday."'],
    options: [
      ['Porter plainte et prévenir le board', 'File a complaint and tell the board', (e) => { e.tresorerie -= 150_000; bouger(e, { investisseurs: -15 }); }],
      ['Étouffer l’affaire', 'Hush it up', (e) => { e.tresorerie -= 150_000; ensuite(e, 'choc-fraude-revelee', 6, ['Vous avez étouffé le détournement', 'You covered up the embezzlement']); }],
    ],
  }),
  suite({
    id: 'choc-fraude-revelee', qui: voixDuBoard,
    texte: ['« Le commissaire aux comptes a trouvé le trou. Et votre silence. Pour le board, la fraude du directeur financier est un accident. Votre silence, une faute. »', '"The auditor found the hole. And your silence. For the board, the CFO\'s fraud is an accident. Your silence is misconduct."'],
    options: [['Affronter le board', 'Face the board', (e) => { bouger(e, { investisseurs: -45 }); e.drapeaux.confianceBrisee = true; }]],
  }),
  carte({
    id: 'choc-pandemie', qui: 'marche', cond: (e) => e.mois >= 8, unique: true, poids: 0.4,
    texte: ['Une pandémie confine la moitié du continent. Vos clients gèlent tous leurs achats. Les fonds aussi. Le gouvernement propose des prêts garantis.', 'A pandemic locks down half the continent. Your customers freeze all purchases. So do the funds. The government offers guaranteed loans.'],
    options: [
      ['Prendre le prêt garanti', 'Take the guaranteed loan', (e) => { e.tresorerie += Math.max(200_000, e.mrr * 36); e.marche *= 0.8; e.mrr *= 0.8; clause(e, ['Prêt garanti par l’État', 'State-guaranteed loan'], ['De la dette, pas de la dilution. À rembourser dans quatre ans.', 'Debt, not dilution. To be repaid in four years.']); ensuite(e, 'choc-pge-remboursement', 30, ['Vous avez pris un prêt garanti par l’État', 'You took a state-guaranteed loan']); }],
      ['Couper tout ce qui peut l’être', 'Cut everything that can be cut', (e) => { e.marche *= 0.8; e.mrr *= 0.8; e.burn *= 0.7; bouger(e, { equipe: -18 }); }],
    ],
  }),
  suite({
    id: 'choc-pge-remboursement', qui: 'comptable',
    texte: ['« Le prêt garanti commence à se rembourser. Tous les mois. Le monde a oublié la pandémie. La banque, non. »', '"The guaranteed loan starts being repaid. Every month. The world has forgotten the pandemic. The bank hasn\'t."'],
    options: [['Payer', 'Pay', (e) => { e.burn += Math.max(5_000, e.burn * 0.08); }]],
  }),
  carte({
    id: 'choc-investisseur-faillite', qui: 'claire', cond: et(avecInvestisseurs, etapeMin(2)), unique: true, poids: 0.6,
    texte: ['« Le fonds qui devait mener votre prochaine levée ferme. Ses propres investisseurs ont refusé de le refinancer. Vous l’apprenez par la presse, comme moi. »', '"The fund that was going to lead your next round is shutting down. Its own investors refused to refinance it. You learn it from the press, like me."'],
    options: [
      ['Lever plus tôt, à n’importe quel prix', 'Raise earlier, at any price', (e) => { e.drapeaux.leverVite = true; e.marche *= 0.85; }],
      ['Devenir rentable, coûte que coûte', 'Become profitable, whatever it takes', (e) => { e.burn = Math.max(e.mrr * 1.05, e.burn * 0.6); bouger(e, { equipe: -25, produit: -10 }); }],
    ],
  }),
  carte({
    id: 'choc-down-round', qui: voixDuBoard, cond: et(avecInvestisseurs, (e) => e.marche < 0.85 && e.etape >= 2), unique: true,
    texte: ['« Le marché s’est effondré. Les fonds réinvestissent, mais à une valorisation divisée par trois. Avec la clause anti-dilution, les anciens investisseurs vont recevoir des actions gratuites. Vous, non. »', '"The market has collapsed. The funds will reinvest, but at a valuation cut by two thirds. With the anti-dilution clause, the existing investors get free shares. You don\'t."'],
    options: [
      ['Refuser et réduire l’équipe de moitié', 'Refuse and halve the team', (e) => { e.burn *= 0.55; bouger(e, { equipe: -30, produit: -8 }); }],
      ['Accepter', 'Accept', (e) => {
        e.tresorerie += e.burn * 12;
        const T = total(e.table);
        donner(e, 'down-round', ['Fonds du down round', 'Down-round fund'], 0.25, ['Down round : 25 % pour les nouveaux', 'Down round: 25% for the new money'], ['Une levée en baisse : vous êtes dilués deux fois, par l’argent frais et par l’anti-dilution.', 'A down round: you\'re diluted twice, by the fresh money and by anti-dilution.']);
        e.table.filter((d) => d.pref && d.id !== 'down-round' && d.pref.antiDilution !== 'aucune').forEach((d) => { d.actions *= 1.25; d.pref.prixConv /= 1.25; });
        note(e, ['Anti-dilution déclenchée', 'Anti-dilution triggered'], [`Les anciens investisseurs reçoivent ${Math.round(T * 0.05).toLocaleString('fr-FR')} actions supplémentaires environ.`, `Existing investors receive roughly ${Math.round(T * 0.05).toLocaleString('en-GB')} extra shares.`], { terme: 'antidilution' });
        bouger(e, { equipe: -10 });
      }],
    ],
  }),
  carte({
    id: 'choc-cofondateur-concurrent', qui: 'avocat', cond: (e) => e.drapeaux.inesPartie, unique: true,
    texte: ['« {cofondatrice} a lancé une entreprise concurrente. Avec deux de vos développeurs. Et, semble-t-il, une copie de votre base clients. »', '"{cofondatrice} has launched a competing company. With two of your developers. And, apparently, a copy of your customer database."'],
    options: [
      ['Procès', 'Sue', (e) => { payer(e, 2); bouger(e, { equipe: -6 }); }],
      ['Ne rien faire', 'Do nothing', (e) => { e.mrr *= 0.82; bouger(e, { equipe: -10 }); }],
    ],
  }),
  carte({
    id: 'choc-revocation', qui: voixDuBoard, cond: et(avecInvestisseurs, (e) => e.jauges.investisseurs < 30 && e.etape >= 2), unique: true,
    texte: ['« Le board a voté hier soir. Nous voulons un CEO expérimenté. Vous pouvez rester comme “directeur de la vision”, sans pouvoir de décision. Ou partir. »', '"The board voted last night. We want an experienced CEO. You can stay as \'chief vision officer\', with no decision-making power. Or leave."'],
    options: [
      ['Accepter le titre', 'Accept the title', (e) => { bouger(e, { investisseurs: 25, equipe: -15 }); e.burn += 25_000; note(e, ['Un nouveau CEO', 'A new CEO'], ['Il a commencé par changer le logo.', 'He started by changing the logo.']); }],
      ['Se battre au board', 'Fight it out at the board', (e, rng) => { if (rng() < 0.3) bouger(e, { investisseurs: 15 }); else bouger(e, { investisseurs: -40 }); }],
    ],
  }),
  carte({
    id: 'choc-rappel-produit', qui: 'cto', cond: (e) => e.secteur !== 'saas' && e.mrr > 10_000, unique: true,
    texte: ['« Un défaut de conception sur toute la série. Il faut rappeler chaque unité vendue. Ça coûte plus cher que ce qu’elles nous ont rapporté. »', '"A design flaw across the whole series. Every unit sold must be recalled. It costs more than they brought in."'],
    options: [
      ['Rappeler tout', 'Recall everything', (e) => { payer(e, 4); bouger(e, { investisseurs: -6, produit: 6 }); }],
      ['Corriger seulement les prochaines', 'Fix only the next ones', (e, rng) => { if (rng() < 0.5) { e.mrr *= 0.5; bouger(e, { investisseurs: -25 }); note(e, ['Accident chez un client', 'Accident at a customer'], ['Le défaut a causé un accident. La presse a retrouvé vos e-mails internes.', 'The flaw caused an accident. The press found your internal e-mails.']); } }],
    ],
  }),
  carte({
    id: 'choc-ransomware', qui: 'cto', cond: (e) => e.mois >= 10, unique: true, poids: 0.7,
    texte: ['« Rançongiciel. Tout est chiffré : code, données clients, comptabilité. Ils demandent 40 bitcoins. Les sauvegardes ont aussi été chiffrées. »', '"Ransomware. Everything is encrypted: code, customer data, accounts. They want 40 bitcoins. The backups were encrypted too."'],
    options: [
      ['Payer la rançon', 'Pay the ransom', (e, rng) => { payer(e, 2.5); if (rng() < 0.3) { bouger(e, { produit: -20 }); note(e, ['Payé pour rien', 'Paid for nothing'], ['La clé de déchiffrement ne marchait qu’à moitié.', 'The decryption key only half worked.']); } }],
      ['Tout reconstruire', 'Rebuild everything', (e) => { e.mrr *= 0.8; bouger(e, { produit: -18, equipe: -12 }); }],
    ],
  }),
  carte({
    id: 'choc-scandale-fondateur', qui: 'marche', cond: (e) => e.mois >= 14, unique: true, poids: 0.5,
    texte: ['Une vidéo de vous, ivre, à la soirée d’un salon, insultant un concurrent, circule depuis ce matin. Elle a été vue 800 000 fois. Votre visage est très reconnaissable.', 'A video of you, drunk at a trade-fair party, insulting a competitor, has been circulating since this morning. 800,000 views. Your face is very recognisable.'],
    options: [
      ['Excuses publiques', 'Public apology', (e) => bouger(e, { investisseurs: -8, equipe: -4 })],
      ['Silence radio', 'Radio silence', (e, rng) => { if (rng() < 0.5) bouger(e, { investisseurs: -18 }); }],
      ['Se mettre en retrait un mois', 'Step back for a month', (e) => bouger(e, { investisseurs: -3, produit: -6 })],
    ],
  }),
  carte({
    id: 'choc-plateforme', qui: 'marche', cond: (e) => e.secteur === 'saas' && e.mois >= 12, unique: true,
    texte: ['La plateforme sur laquelle repose votre produit change ses conditions d’accès à son API. Votre usage coûte désormais 70 000 € par mois. Préavis : 30 jours.', 'The platform your product relies on changes its API terms. Your usage now costs €70,000 a month. Notice: 30 days.'],
    options: [
      ['Payer', 'Pay', (e) => { e.burn += 70_000; }],
      ['Reconstruire sans la plateforme', 'Rebuild without the platform', (e) => { e.mrr *= 0.7; bouger(e, { produit: -15 }); }],
    ],
  }),
  carte({
    id: 'choc-rachat-hostile', qui: 'croissance', cond: (e) => e.etape >= 3, unique: true,
    texte: ['« Nous avons racheté discrètement les parts de vos premiers investisseurs. Avec elles, nous contrôlons le board. Nous allons vendre à notre autre société de portefeuille. Le prix est fixé. »', '"We quietly bought your early investors\' stakes. With them, we control the board. We are selling to another of our portfolio companies. The price is set."'],
    options: [['Écouter le prix', 'Hear the price', (e) => proposerRachat(e, Math.max(2_000_000, e.mrr * 12 * 2.5), ['une société de leur portefeuille', 'one of their portfolio companies'])]],
  }),
  carte({
    id: 'choc-sanction', qui: 'avocat', cond: (e) => e.mois >= 16, unique: true, poids: 0.5,
    texte: ['« Un de vos clients vient d’être ajouté à la liste des sanctions internationales. Vous lui avez vendu des licences le mois dernier. Le Trésor américain vous écrit. »', '"One of your customers has just been added to the international sanctions list. You sold them licences last month. The US Treasury is writing to you."'],
    options: [
      ['Coopérer et rembourser', 'Cooperate and refund', (e) => { payer(e, 1); e.mrr *= 0.95; }],
      ['Ignorer, vous êtes européens', 'Ignore it, you\'re European', (e, rng) => { if (rng() < 0.5) { bouger(e, { investisseurs: -20 }); e.croissanceBonus -= 0.04; note(e, ['Bloqués par les banques américaines', 'Blocked by US banks'], ['Vos clients américains ne peuvent plus vous payer.', 'Your US customers can no longer pay you.']); } }],
    ],
  }),
  carte({
    id: 'choc-dette-covenant', qui: 'comptable', cond: (e) => e.drapeaux.dette || e.table.some((d) => d.id === 'venture-debt'), unique: true,
    texte: ['« Le chiffre d’affaires a baissé : nous avons enfreint un ratio du contrat de prêt. La banque peut exiger le remboursement immédiat de la totalité. Elle nous appelle cet après-midi. »', '"Revenue dropped: we breached a covenant in the loan agreement. The bank can demand immediate repayment of everything. It\'s calling us this afternoon."'],
    options: [
      ['Négocier une dérogation', 'Negotiate a waiver', (e) => { payer(e, 0.5); clause(e, ['Dérogation au covenant', 'Covenant waiver'], ['La banque accepte… contre des bons de souscription et un taux plus élevé.', 'The bank agrees… for warrants and a higher rate.']); donner(e, 'banque-bons', ['Banque ({warrants})', 'Bank ({warrants})'], 0.01, ['{warrants} pour la banque', '{warrants} for the bank'], ['Même la banque prend sa part.', 'Even the bank takes its slice.']); }],
      ['Rembourser en vidant la trésorerie', 'Repay by emptying the cash', (e) => { e.tresorerie *= 0.4; bouger(e, { equipe: -10 }); }],
    ],
  }),
  carte({
    id: 'choc-concurrent-leve', qui: 'marche', cond: (e) => e.mois >= 10, delai: 26,
    texte: ['Votre principal concurrent lève 100 M€. Il annonce qu’il offre son produit gratuitement pendant un an à tous vos clients. Il a leur liste. Elle est publique : sur votre site, page « Ils nous font confiance ».', 'Your main competitor raises €100M. It announces its product is free for a year for all your customers. It has their list. It\'s public: on your website, \'They trust us\' page.'],
    options: [
      ['Baisser vos prix', 'Cut your prices', (e) => { e.mrr *= 0.78; }],
      ['Tenir sur la qualité', 'Hold on quality', (e) => { e.mrr *= 0.85; bouger(e, { produit: 6 }); }],
      ['Chercher un acheteur', 'Look for a buyer', (e) => { e.drapeaux.chercheAcheteur = true; e.mrr *= 0.88; }],
    ],
  }),
  carte({
    id: 'choc-pool-vide', qui: 'drh', cond: et(etapeMin(2), (e) => e.table.some((d) => d.id === 'esop')), unique: true,
    texte: ['« Le pool de {stockOptions} est vide. Les dix recrutements prévus ce trimestre en attendent. Sans actions, les candidats partent chez les concurrents. »', '"The {stockOptions} pool is empty. The ten hires planned this quarter are waiting for theirs. Without equity, candidates go to competitors."'],
    options: [
      ['Recruter sans options, en payant plus', 'Hire without options, paying more', (e) => { e.burn *= 1.1; }],
      ['Recharger le pool de 5 %', 'Top up the pool by 5%', (e) => pool(e, 0.05, ['Recharge du pool de 5 %', '5% pool top-up'], ['Un pool rechargé entre deux levées : seuls les actionnaires actuels sont dilués, vous en tête.', 'A pool top-up between rounds: only current shareholders are diluted, you first.'])],
      ['Geler les recrutements', 'Freeze hiring', (e) => bouger(e, { produit: -8, equipe: -6 })],
    ],
  }),
  carte({
    id: 'choc-tout-ou-rien', qui: 'claire', cond: et(avecInvestisseurs, (e) => e.mois >= 30 && e.etape <= 2), unique: true,
    texte: ['« Soyons honnêtes : vous n’êtes ni un échec, ni un succès. Un “mort-vivant”. Le board vous propose un choix : tout miser sur un pari risqué, ou vendre maintenant pour ce qu’on peut en tirer. »', '"Let\'s be honest: you\'re neither a failure nor a success. A \'zombie\'. The board offers you a choice: bet everything on a risky gamble, or sell now for what we can get."'],
    options: [
      ['Tout miser', 'Bet everything', (e, rng) => { e.burn *= 1.4; if (rng() < 0.35) { e.mrr *= 2; bouger(e, { investisseurs: 20 }); } else { e.mrr *= 0.8; bouger(e, { investisseurs: -15 }); } }],
      ['Vendre maintenant', 'Sell now', (e) => proposerRachat(e, Math.max(1_500_000, e.mrr * 12 * 2), ['un concurrent plus gros', 'a bigger competitor'])],
    ],
  }),
];
