// Juridique : contrats, marques, données, pacte d'associés, procès. Le diable est dans l'annexe.
import { carte, suite, note, clause, ensuite, payer, bouger, et, etapeMin, avecInvestisseurs, voixDuBoard, proposerRachat, donner } from '../aides.js';

export const JURIDIQUE = [
  carte({
    id: 'jur-marque', qui: 'avocat', cond: (e) => e.mois >= 6, unique: true,
    texte: ['« Une société allemande a déposé votre nom comme marque il y a deux ans. Elle vend des tondeuses à gazon. Elle vous demande 150 000 € ou que vous changiez de nom. »', '"A German company registered your name as a trademark two years ago. It sells lawnmowers. It wants €150,000 or for you to change your name."'],
    options: [
      ['Changer de nom', 'Change your name', (e) => { payer(e, 0.5); bouger(e, { produit: -4 }); e.mrr *= 0.97; }],
      ['Payer', 'Pay', (e) => { e.tresorerie -= 150_000; }],
      ['Plaider la différence de produits', 'Argue the products are different', (e, rng) => { e.tresorerie -= 30_000; if (rng() < 0.4) { e.tresorerie -= 150_000; bouger(e, { investisseurs: -5 }); } }],
    ],
  }),
  carte({
    id: 'jur-rgpd', qui: 'avocat', cond: (e) => e.mrr > 5_000, unique: true,
    texte: ['« Votre site dépose des cookies publicitaires sans consentement. Une association de défense de la vie privée a porté plainte devant {regulateurDonnees}, contre vous et quarante autres. »', '"Your site drops advertising cookies without consent. A privacy group has filed a complaint with {regulateurDonnees}, against you and forty others."'],
    options: [
      ['Mettre en conformité immédiatement', 'Comply immediately', (e) => { payer(e, 0.3); e.mrr *= 0.98; }],
      ['Attendre de voir', 'Wait and see', (e, rng) => { if (rng() < 0.5) { e.tresorerie -= 80_000; bouger(e, { investisseurs: -6 }); note(e, ['Amende de {regulateurDonnees}', 'Fine from {regulateurDonnees}'], ['Vous êtes cités dans le communiqué. Avec un lien.', 'You are named in the press release. With a link.']); } }],
    ],
  }),
  carte({
    id: 'jur-fuite-donnees', qui: 'cto', cond: (e) => e.mois >= 10, unique: true, poids: 0.8,
    texte: ['« Une base de données de test, avec de vraies données clients, était accessible publiquement depuis quatre mois. On doit le déclarer sous 72 heures. »', '"A test database, with real customer data, has been publicly accessible for four months. We have 72 hours to report it."'],
    options: [
      ['Déclarer et prévenir les clients', 'Report it and tell customers', (e) => { e.mrr *= 0.9; payer(e, 0.4); bouger(e, { investisseurs: -5 }); }],
      ['Corriger sans rien dire', 'Fix it quietly', (e, rng) => { if (rng() < 0.45) ensuite(e, 'jur-fuite-revelee', 5, ['Vous n’avez pas déclaré la fuite de données', 'You did not report the data leak']); }],
    ],
  }),
  suite({
    id: 'jur-fuite-revelee', qui: 'avocat',
    texte: ['« Un chercheur en sécurité publie l’histoire. Avec captures d’écran. {regulateurDonnees} ouvre une enquête pour défaut de notification. Vos trois plus gros clients suspendent leurs contrats. »', '"A security researcher publishes the story. With screenshots. {regulateurDonnees} opens an investigation for failure to notify. Your three biggest customers suspend their contracts."'],
    options: [['Gérer la crise', 'Handle the crisis', (e) => { e.mrr *= 0.65; payer(e, 1.5); bouger(e, { investisseurs: -20, equipe: -8 }); }]],
  }),
  carte({
    id: 'jur-contrat-illimite', qui: 'avocat', cond: (e) => e.mrr > 15_000, unique: true,
    texte: ['« En relisant le contrat de votre plus gros client : votre responsabilité est illimitée. S’il perd des données, il peut vous réclamer tout son chiffre d’affaires perdu. Le sien fait 2 milliards. »', '"Re-reading your biggest customer\'s contract: your liability is unlimited. If they lose data, they can claim all their lost revenue. Theirs is €2 billion."'],
    options: [
      ['Renégocier', 'Renegotiate', (e, rng) => { if (rng() < 0.6) bouger(e, { investisseurs: 3 }); else e.mrr *= 0.85; }],
      ['Prendre une assurance', 'Take out insurance', (e) => { e.burn += 3_000; }],
      ['Espérer que rien n’arrive', 'Hope nothing happens', (e, rng) => { if (rng() < 0.25) ensuite(e, 'jur-incident-client', 8, ['Votre responsabilité contractuelle était illimitée', 'Your contractual liability was unlimited']); }],
    ],
  }),
  suite({
    id: 'jur-incident-client', qui: 'corporate',
    texte: ['« Votre bug a bloqué nos usines pendant une journée. Selon le contrat, vous nous devez 4 M€. Nous sommes prêts à discuter. De la manière dont vous allez payer. »', '"Your bug stopped our factories for a day. Under the contract, you owe us €4M. We\'re ready to discuss. How you\'ll pay."'],
    options: [
      ['Leur céder des actions', 'Give them shares', (e) => { donner(e, 'client-lese', ['Client lésé', 'Aggrieved customer'], 0.15, ['15 % pour solder le litige', '15% to settle the dispute'], ['Faute de cash, vous payez en capital : la dilution la plus chère qui soit.', 'Lacking cash, you pay in equity: the most expensive dilution there is.']); e.mrr *= 0.8; }],
      ['Plaider', 'Litigate', (e) => { payer(e, 2); bouger(e, { investisseurs: -15 }); e.mrr *= 0.75; }],
    ],
  }),
  carte({
    id: 'jur-pacte-drag', qui: 'avocat', cond: et(avecInvestisseurs, (e) => e.mois >= 20), unique: true,
    texte: ['« J’ai relu votre pacte. Le drag-along se déclenche à 60 % des actions… et les fonds en ont maintenant 58 %. Avec les {stockOptions} exercées, ils passeront au-dessus. »', '"I re-read your shareholders\' agreement. The drag-along triggers at 60% of shares… and the funds now hold 58%. With exercised {stockOptions}, they\'ll go over."'],
    options: [
      ['Rien à faire', 'Nothing to be done', (e) => bouger(e, { investisseurs: 2 })],
      ['Négocier un seuil incluant les fondateurs', 'Negotiate a threshold that includes founders', (e, rng) => { if (rng() < 0.4) clause(e, ['Drag-along protégé', 'Protected drag-along'], ['La vente forcée exige désormais l’accord des fondateurs.', 'A forced sale now requires the founders\' consent.'], { terme: 'drag' }); else bouger(e, { investisseurs: -8 }); }],
    ],
  }),
  carte({
    id: 'jur-brevet-troll', qui: 'avocat', cond: (e) => e.mrr > 20_000 && e.drapeaux.us, unique: true,
    texte: ['« Une société texane sans salariés ni produits vous attaque pour violation d’un brevet sur “la transmission de données via un réseau”. Elle propose de transiger pour 250 000 $. »', '"A Texas company with no staff or products is suing you for infringing a patent on \'transmitting data over a network\'. It offers to settle for $250,000."'],
    options: [
      ['Transiger', 'Settle', (e) => { e.tresorerie -= 230_000; }],
      ['Se battre', 'Fight', (e, rng) => { payer(e, 2); if (rng() < 0.6) note(e, ['Victoire contre le troll', 'Victory over the troll'], ['Le brevet est annulé. Les frais d’avocat, eux, ne sont pas remboursés.', 'The patent is invalidated. The legal fees are not refunded.']); else e.tresorerie -= 400_000; }],
    ],
  }),
  carte({
    id: 'jur-conditions-generales', qui: 'avocat', cond: (e) => e.mois >= 3, unique: true,
    texte: ['« Vos conditions générales sont copiées sur celles d’un concurrent américain. Elles mentionnent le droit de Californie, un tribunal à San Francisco, et le nom du concurrent à deux endroits. »', '"Your terms of service were copied from a US competitor. They cite California law, a court in San Francisco, and the competitor\'s name in two places."'],
    options: [
      ['Les faire réécrire', 'Have them rewritten', (e) => { e.tresorerie -= 12_000; }],
      ['Juste remplacer le nom', 'Just replace the name', (e, rng) => { if (rng() < 0.3) { bouger(e, { investisseurs: -6 }); note(e, ['Conditions générales invalides', 'Invalid terms of service'], ['Un client conteste ses factures : vos conditions ne tiennent pas.', 'A customer disputes their invoices: your terms don\'t hold.']); e.mrr *= 0.95; } }],
    ],
  }),
  carte({
    id: 'jur-ancien-associe', qui: 'avocat', cond: (e) => e.mois >= 12, unique: true, poids: 0.6,
    texte: ['« Un ami avec qui vous aviez “eu l’idée” en école de commerce réclame 10 % du capital. Il a un fil WhatsApp de 2019 où vous écrivez : “si ça marche, on partage”. »', '"A friend you \'had the idea\' with at business school claims 10% of the equity. He has a 2019 WhatsApp thread where you wrote: \'if it works, we\'ll share\'."'],
    options: [
      ['Lui proposer 1 %', 'Offer him 1%', (e, rng) => { if (rng() < 0.6) donner(e, 'ami-ecole', ['Votre ami d’école', 'Your school friend'], 0.01, ['1 % pour l’ami d’école', '1% for the school friend'], ['Une transaction pour éviter un procès : la dilution la plus bête.', 'A settlement to avoid a lawsuit: the silliest dilution.'], 'fondateur'); else { payer(e, 1); bouger(e, { investisseurs: -8 }); } }],
      ['Aller au procès', 'Go to court', (e, rng) => { payer(e, 0.8); if (rng() < 0.3) donner(e, 'ami-ecole', ['Votre ami d’école', 'Your school friend'], 0.05, ['5 % accordés par le juge', '5% awarded by the court'], ['Le juge a lu le fil WhatsApp.', 'The judge read the WhatsApp thread.'], 'fondateur'); }],
    ],
  }),
  carte({
    id: 'jur-due-diligence', qui: voixDuBoard, cond: et(avecInvestisseurs, (e) => e.mois - e.moisDerniereLevee <= 3), unique: true,
    texte: ['« L’audit juridique d’après closing a trouvé : deux contrats de travail non signés, un logiciel sous licence copyleft dans votre code, et une marque jamais déposée. Nous demandons que tout soit régularisé ce trimestre. »', '"The post-closing legal audit found: two unsigned employment contracts, copyleft-licensed software in your code, and a trademark never registered. We want it all fixed this quarter."'],
    options: [['Tout régulariser en urgence', 'Fix everything urgently', (e) => { payer(e, 0.6); bouger(e, { investisseurs: -6, produit: -4 }); }]],
  }),
  carte({
    id: 'jur-open-source-licence', qui: 'cto', cond: (e) => e.mois >= 9, unique: true,
    texte: ['« Un client a scanné notre code : on utilise une bibliothèque sous licence AGPL. Juridiquement, ça pourrait nous obliger à publier tout notre code source. »', '"A customer scanned our code: we use an AGPL-licensed library. Legally, that might force us to publish all our source code."'],
    options: [
      ['Remplacer la bibliothèque', 'Replace the library', (e) => bouger(e, { produit: -8 })],
      ['Ignorer', 'Ignore it', (e, rng) => { if (rng() < 0.3) { e.mrr *= 0.9; bouger(e, { investisseurs: -6 }); } }],
    ],
  }),
  carte({
    id: 'jur-concurrence', qui: 'avocat', cond: (e) => e.etape >= 3, unique: true,
    texte: ['« Vos trois concurrents et vous avez tous augmenté vos prix de 15 % le même mois. Vos directeurs commerciaux déjeunent ensemble tous les jeudis. {autoriteConcurrence} est curieuse. »', '"You and your three competitors all raised prices by 15% in the same month. Your sales directors have lunch together every Thursday. {autoriteConcurrence} is curious."'],
    options: [
      ['Coopérer avec l’enquête', 'Cooperate with the investigation', (e) => { payer(e, 0.8); bouger(e, { investisseurs: -6 }); }],
      ['Demander la clémence en premier', 'Be first to ask for leniency', (e) => { payer(e, 0.2); bouger(e, { equipe: -8 }); note(e, ['Programme de clémence', 'Leniency programme'], ['Celui qui dénonce le premier échappe à l’amende. Vos concurrents ne vous adresseront plus la parole.', 'Whoever reports first escapes the fine. Your competitors will never speak to you again.']); }],
    ],
  }),
  carte({
    id: 'jur-assurance-dirigeant', qui: 'avocat', cond: et(avecInvestisseurs, etapeMin(1)), unique: true,
    texte: ['« Vous n’avez pas d’assurance responsabilité civile des dirigeants. Si un actionnaire vous poursuit personnellement, c’est votre maison qui paie. »', '"You have no directors\' liability insurance. If a shareholder sues you personally, your house pays."'],
    options: [
      ['La souscrire', 'Take it out', (e) => { e.burn += 1_500; e.drapeaux.assuranceDirigeant = true; }],
      ['Qui me poursuivrait ?', 'Who would sue me?', () => {}],
    ],
  }),
  carte({
    id: 'jur-actionnaire-proces', qui: 'avocat', cond: (e) => e.etape >= 2 && e.table.some((d) => d.id === 'angels' || d.id === 'famille' || d.id === 'dormant'), unique: true,
    texte: ['« Un petit actionnaire vous attaque personnellement : selon lui, la dernière levée l’a dilué injustement, au profit des fonds. »', '"A small shareholder is suing you personally: he claims the last round diluted him unfairly, to the funds\' benefit."'],
    options: [
      ['Se défendre', 'Defend yourself', (e) => { if (e.drapeaux.assuranceDirigeant) e.tresorerie -= 10_000; else e.encaisse -= 60_000; bouger(e, { produit: -3 }); }],
      ['Racheter ses actions', 'Buy his shares', (e) => { payer(e, 1); bouger(e, { investisseurs: 3 }); }],
    ],
  }),
  carte({
    id: 'jur-bail', qui: 'comptable', cond: (e) => e.mois >= 10, unique: true,
    texte: ['« Vous avez signé un bail de neuf ans pour 1 500 m² “pour accompagner la croissance”. Vous êtes vingt. Les bureaux ressemblent à un hangar avec des poufs. »', '"You signed a nine-year lease for 1,500 m² \'to support growth\'. There are twenty of you. The offices look like a warehouse with beanbags."'],
    options: [
      ['Sous-louer la moitié', 'Sublet half', (e, rng) => { if (rng() < 0.6) e.burn -= 8_000; else bouger(e, { equipe: -3 }); }],
      ['Garder pour la croissance', 'Keep it for growth', (e) => { e.burn += 5_000; bouger(e, { equipe: 3 }); }],
    ],
  }),
  carte({
    id: 'jur-ia-act', qui: 'avocat', cond: (e) => e.drapeaux.ia || e.secteur === 'defense', unique: true,
    texte: ['« Le règlement européen sur l’IA classe votre produit “à haut risque”. Documentation, audits, registre européen. Neuf mois de travail. Vos concurrents américains ne vendent tout simplement plus en Europe. »', '"The EU AI Act classifies your product as \'high-risk\'. Documentation, audits, an EU register. Nine months of work. Your US competitors simply stopped selling in Europe."'],
    options: [
      ['Se mettre en conformité', 'Comply', (e) => { e.burn += 10_000; bouger(e, { produit: -6, investisseurs: 4 }); e.croissanceBonus += 0.01; }],
      ['Retirer la fonctionnalité en Europe', 'Pull the feature in Europe', (e) => { e.mrr *= 0.88; }],
    ],
  }),
  carte({
    id: 'jur-fournisseur-faillite', qui: 'cto', cond: (e) => e.mois >= 12, delai: 30,
    texte: ['« Notre prestataire de paiement vient d’être placé en liquidation. 140 000 € de nos clients sont bloqués chez lui. L’administrateur judiciaire nous classe “créancier chirographaire”. Ça veut dire : dernier servi. »', '"Our payment provider has gone into liquidation. €140,000 of our customers\' money is stuck there. The administrator lists us as an \'unsecured creditor\'. That means: paid last."'],
    options: [
      ['Avancer l’argent aux clients', 'Advance the money to customers', (e) => { e.tresorerie -= 140_000; bouger(e, { investisseurs: 4 }); }],
      ['Attendre la procédure', 'Wait for the procedure', (e) => { e.mrr *= 0.85; bouger(e, { investisseurs: -6 }); }],
    ],
  }),
  carte({
    id: 'jur-nda', qui: 'corporate', cond: (e) => e.mois >= 6, unique: true,
    texte: ['« Nous ne signons pas d’accord de confidentialité. Politique du groupe. Mais montrez-nous tout votre code et votre feuille de route, pour l’évaluation. »', '"We don\'t sign NDAs. Group policy. But show us all your code and your roadmap, for the evaluation."'],
    options: [
      ['Montrer une démo seulement', 'Show a demo only', (e, rng) => { if (rng() < 0.5) e.mrr += 5_000; }],
      ['Tout montrer', 'Show everything', (e, rng) => { if (rng() < 0.5) e.mrr += 12_000; else { ensuite(e, 'jur-copie-groupe', 9, ['Vous avez tout montré au grand groupe, sans accord de confidentialité', 'You showed the large group everything, with no NDA']); } }],
    ],
  }),
  suite({
    id: 'jur-copie-groupe', qui: 'marche',
    texte: ['Le grand groupe lance “sa” solution interne. Les captures d’écran ressemblent étrangement à votre démo. Même la faute d’orthographe dans le menu.', 'The large group launches "its" in-house solution. The screenshots look strangely like your demo. Even the typo in the menu.'],
    options: [
      ['Les poursuivre', 'Sue them', (e) => { payer(e, 1.5); bouger(e, { investisseurs: -4 }); }],
      ['Passer à autre chose', 'Move on', (e) => { e.mrr *= 0.9; bouger(e, { equipe: -6 }); }],
    ],
  }),
  carte({
    id: 'jur-signature', qui: 'comptable', cond: (e) => e.mois >= 8, unique: true,
    texte: ['« Votre ancien associé a toujours la signature sur le compte bancaire. Il vient de faire un virement de 20 000 € “pour ses frais”. »', '"Your former partner still has signing rights on the bank account. He just made a €20,000 transfer \'for his expenses\'."'],
    options: [
      ['Porter plainte', 'File a complaint', (e) => { e.tresorerie -= 25_000; bouger(e, { equipe: -3 }); }],
      ['Lui demander de rembourser', 'Ask him to pay it back', (e, rng) => { if (rng() < 0.5) note(e, ['Remboursé', 'Paid back'], ['Il s’excuse. Il pensait que c’était encore sa banque.', 'He apologises. He thought it was still his bank.']); else e.tresorerie -= 20_000; }],
    ],
  }),
  carte({
    id: 'jur-statuts', qui: 'avocat', cond: (e) => e.etape >= 1 && e.mois >= 14, unique: true,
    texte: ['« Petite découverte : vos statuts imposent l’unanimité pour toute émission d’actions. {dormant} ou n’importe quel petit actionnaire peut bloquer votre prochaine levée. »', '"Small discovery: your articles require unanimity for any share issue. Any small shareholder can block your next round."'],
    options: [
      ['Modifier les statuts maintenant', 'Amend the articles now', (e) => { e.tresorerie -= 15_000; bouger(e, { investisseurs: 4 }); }],
      ['On verra le jour de la levée', 'We\'ll see on the day of the round', (e) => { e.drapeaux.statutsBloquants = true; }],
    ],
  }),
  carte({
    id: 'jur-statuts-chantage', qui: 'avocat', cond: (e) => e.drapeaux.statutsBloquants && e.mois - e.moisDerniereLevee <= 2, unique: true,
    texte: ['« Pour enregistrer la levée, il fallait l’unanimité. Un petit actionnaire a refusé de voter l’augmentation de capital. Il signera contre 1 % de plus. Gratuitement, bien sûr. Les fonds attendent. »', '"To register the round, unanimity was needed. A small shareholder refused to vote for the capital increase. He\'ll sign for 1% more. For free, of course. The funds are waiting."'],
    options: [
      ['Céder', 'Give in', (e) => { donner(e, 'bloqueur', ['Le petit actionnaire', 'The small shareholder'], 0.01, ['1 % pour débloquer la levée', '1% to unblock the round'], ['Des statuts mal écrits se paient toujours en actions.', 'Badly written articles are always paid for in shares.']); e.drapeaux.statutsBloquants = false; }],
      ['Faire traîner', 'Stall', (e) => { bouger(e, { investisseurs: -10 }); e.drapeaux.statutsBloquants = false; }],
    ],
  }),
];
