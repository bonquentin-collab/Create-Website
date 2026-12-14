// Ouvertures : ce qui peut arriver dans les premiers mois, selon l'équipe, la situation et le secteur tirés au hasard.
// Aucune n'est obligatoire : debut() en programme quelques-unes, à des mois différents.
import { carte, suite, note, clause, ensuite, donner, retirer, bouger, present, kfr, ken, L } from '../aides.js';
import { total, part } from '../../captable.js';

const associes = (e) => e.table.filter((d) => d.categorie === 'fondateur' && d.id !== 'vous' && d.actions > 0).length;

export const OUVERTURES = [
  // ───────── Le pacte entre fondateurs, en variantes ─────────
  suite({
    id: 'vesting-avocat', qui: 'avocat', cond: (e) => associes(e) > 0,
    texte: ["« Je rédige votre pacte d'associés. Question simple : que se passe-t-il si l'un de vous part ? Je peux écrire un [[leaver|bad leaver]] strict, un régime doux, ou rien du tout. Rien du tout, c'est gratuit. Pour l'instant. »",
      '"I\'m drafting your {pacte}. Simple question: what happens if one of you leaves? I can write a strict [[leaver|bad leaver]] clause, a soft regime, or nothing at all. Nothing at all is free. For now."'],
    options: [
      ['Rien du tout', 'Nothing at all', (e) => { e.drapeaux.vesting = false; clause(e, ['Pacte sans clause de départ', 'Agreement with no leaver clause'], ['Celui qui part garde tout. Les fonds le remarqueront.', 'Whoever leaves keeps everything. Funds will notice.'], { terme: 'leaver' }); }],
      ['Régime doux : vesting sur 3 ans', 'Soft regime: 3-year vesting', (e) => { e.drapeaux.vesting = true; e.drapeaux.debutVesting = e.mois - 12; e.tresorerie -= 4_000; bouger(e, { investisseurs: 4 }); clause(e, ['Vesting de 3 ans, sans cliff', '3-year vesting, no cliff'], ['Un compromis : vos actions vous sont acquises plus vite, et un départ coûte moins cher.', 'A compromise: your shares vest faster, and leaving costs less.'], { terme: 'vesting' }); }],
      ['Bad leaver strict, vesting 4 ans', 'Strict bad leaver, 4-year vesting', (e) => { e.drapeaux.vesting = true; e.drapeaux.debutVesting = e.mois; e.drapeaux.badLeaverStrict = true; e.tresorerie -= 6_000; bouger(e, { investisseurs: 8, equipe: -4 }); clause(e, ['Vesting de 4 ans et bad leaver strict', '4-year vesting and strict bad leaver'], ['Qui démissionne revend ses actions à la valeur nominale. Y compris vous.', 'Whoever resigns sells their shares back at nominal value. Including you.'], { terme: 'leaver' }); }],
    ],
  }),
  suite({
    id: 'egalite-parts', qui: 'ines', cond: (e) => present(e, 'ines') && part(e.table, 'vous') > part(e.table, 'ines') + 0.1,
    texte: ["« J'ai réfléchi à la répartition. Je code la moitié du produit, je fais toutes les démos. Pourquoi tu aurais plus que moi ? Je veux qu'on passe à 50/50. »",
      '"I\'ve been thinking about the split. I build half the product and run every demo. Why should you own more than me? I want us to go 50/50."'],
    options: [
      ['Refuser', 'Refuse', (e) => { bouger(e, { equipe: -14 }); ensuite(e, 'ines-rancune', 6, ['Vous avez refusé le 50/50', 'You refused the 50/50 split']); }],
      ['Un geste : 5 points', 'A gesture: 5 points', (e) => { const v = e.table.find((d) => d.id === 'vous'); const i = e.table.find((d) => d.id === 'ines'); const T = total(e.table); const n = T * 0.05; v.actions -= n; i.actions += n; note(e, ['Vous cédez 5 % à votre associée', 'You give 5% to your partner'], ['Un transfert entre fondateurs : ce n’est pas une dilution, c’est une cession.', 'A transfer between founders: not dilution, a transfer of shares.']); bouger(e, { equipe: 6 }); }],
      ['Accepter le 50/50', 'Accept 50/50', (e) => { const v = e.table.find((d) => d.id === 'vous'); const i = e.table.find((d) => d.id === 'ines'); const s = v.actions + i.actions; v.actions = s / 2; i.actions = s / 2; note(e, ['Répartition à 50/50', '50/50 split'], ['Plus juste, peut-être. Mais à égalité, qui tranche en cas de désaccord ?', 'Fairer, perhaps. But with a tie, who breaks a deadlock?']); e.drapeaux.egalite = true; bouger(e, { equipe: 12 }); }],
    ],
  }),
  suite({
    id: 'ines-rancune', qui: 'ines', cond: (e) => present(e, 'ines') && !e.drapeaux.inesPartie,
    texte: ["« Je ne vais pas faire semblant : depuis l'histoire du partage, je travaille moins. Pas par vengeance. Juste parce que ce n'est plus vraiment ma boîte. »",
      '"I won\'t pretend: since the split argument, I work less. Not out of revenge. Just because it doesn\'t really feel like my company any more."'],
    options: [
      ['Lui proposer du sens, pas des parts', 'Offer her meaning, not shares', (e) => bouger(e, { equipe: -6, produit: -4 })],
      ['Rééquilibrer de 5 points', 'Rebalance by 5 points', (e) => { const v = e.table.find((d) => d.id === 'vous'); const i = e.table.find((d) => d.id === 'ines'); const n = total(e.table) * 0.05; v.actions -= n; i.actions += n; bouger(e, { equipe: 8 }); }],
    ],
  }),
  suite({
    id: 'dormant-rachat', qui: 'dormant', cond: (e) => present(e, 'dormant'),
    texte: ["« Salut ! Je suis parti au bout de trois mois, mais j'ai toujours mes parts. J'en ferais quoi ? Je te les revends 30 000 €, si tu veux. Ou je les garde, on verra bien. »",
      '"Hi! I left after three months, but I still have my shares. What would I do with them? I\'ll sell them back for €30,000 if you like. Or I keep them and we\'ll see."'],
    options: [
      ['Les lui laisser', 'Let him keep them', (e) => { e.drapeaux.capitalMort = true; note(e, ['{dormant} garde ses parts', '{dormant} keeps his shares'], ['Un associé parti, qui détient une part sans travailler : les fonds appellent ça du capital mort et baissent leur offre.', 'A departed partner holding a stake without working: funds call it dead equity and lower their offers.']); }],
      ['Négocier à 15 000 €', 'Negotiate €15,000', (e, rng) => { if (rng() < 0.5) { e.tresorerie -= 15_000; retirer(e, 'dormant', ['Rachat des parts de {dormant}', "Buyback of {dormant}'s shares"], ['Pour 15 000 €, la société rachète et annule ses parts : tout le monde remonte.', 'For €15,000 the company buys back and cancels his shares: everyone goes up.']); } else { e.drapeaux.capitalMort = true; note(e, ['{dormant} se vexe', '{dormant} takes offence'], ['Il garde ses parts « par principe ».', 'He keeps his shares "on principle".']); } }],
      ['Racheter à 30 000 €', 'Buy back for €30,000', (e) => { e.tresorerie -= 30_000; retirer(e, 'dormant', ['Rachat des parts de {dormant}', "Buyback of {dormant}'s shares"], ['La société rachète et annule ses parts : c’est une relution, payée en trésorerie.', 'The company buys back and cancels his shares: accretion, paid in cash.']); }],
    ],
  }),
  suite({
    id: 'agence-parts', qui: 'cto', cond: (e) => present(e, 'agence'),
    texte: ["« CodeFactory, l'agence qui a codé la v1 contre des parts, refuse de faire la v2 sans 10 % de plus. Et elle seule comprend son code. »",
      '"CodeFactory, the agency that built v1 in exchange for equity, refuses to build v2 without 10% more. And only they understand their code."'],
    options: [
      ['Tout réécrire en interne', 'Rewrite everything in-house', (e) => { e.burn += 12_000; bouger(e, { produit: -15, equipe: 5 }); }],
      ['Payer en cash', 'Pay in cash', (e) => { e.tresorerie -= 60_000; bouger(e, { produit: 6 }); }],
      ['Leur donner 10 %', 'Give them 10%', (e) => { donner(e, 'agence', ['CodeFactory (agence payée en parts)', 'CodeFactory (agency paid in equity)'], 0.1, ['10 % de plus pour l’agence', '10% more for the agency'], ['Payer un prestataire en parts, c’est le payer au prix de votre future valorisation.', 'Paying a supplier in equity means paying at your future valuation.']); bouger(e, { produit: 10 }); }, { diluteVisible: true }],
    ],
  }),
  suite({
    id: 'spinoff-licence', qui: 'professeure', cond: (e) => present(e, 'labo'),
    texte: ["« {tto} veut une licence exclusive sur nos brevets : soit 3 % de royalties sur tout votre chiffre d'affaires, à vie, soit 5 % de capital en plus. »",
      '"{tto} wants an exclusive licence on our patents: either 3% royalties on all your revenue, forever, or 5% more equity."'],
    options: [
      ['Royalties de 3 %', '3% royalties', (e) => { e.drapeaux.royalties = true; clause(e, ['Royalties de 3 % au laboratoire', '3% royalties to the lab'], ['Pas de dilution, mais 3 % de chaque euro encaissé part ailleurs, et les acheteurs le déduiront du prix.', 'No dilution, but 3% of every euro goes elsewhere, and buyers will deduct it from the price.']); }],
      ['5 % de capital', '5% equity', (e) => donner(e, 'labo', ['{tto} (spin-off)', '{tto} (spin-off)'], 0.05, ['5 % de plus pour le laboratoire', '5% more for the lab'], ['Une licence payée en parts : le laboratoire monte au capital.', 'A licence paid in equity: the lab increases its stake.']), { diluteVisible: true }],
    ],
  }),
  suite({
    id: 'famille-avis', qui: 'mere', cond: (e) => present(e, 'famille'),
    texte: ["« Ton oncle a mis 20 000 € dans ta boîte, il voudrait juste être tenu au courant. Tous les dimanches. Et il a des idées sur ton logo. »",
      '"Your uncle put €20,000 into your company, he\'d just like to be kept informed. Every Sunday. And he has ideas about your logo."'],
    options: [
      ['Un e-mail par trimestre', 'One e-mail per quarter', (e) => bouger(e, { equipe: -2 })],
      ['Le repas du dimanche', 'Sunday lunch it is', (e) => bouger(e, { equipe: -5, produit: 2 })],
    ],
  }),
  suite({
    id: 'exgroupe-ip', qui: 'avocat', cond: (e) => e.depart === 'exgroupe',
    texte: ["« Votre ancien employeur estime que votre produit ressemble beaucoup à un projet interne que vous dirigiez. Il évoque votre clause de non-concurrence et la propriété intellectuelle. »",
      '"Your former employer thinks your product looks a lot like an internal project you led. It mentions your non-compete clause and intellectual property."'],
    options: [
      ['Ignorer', 'Ignore it', (e) => ensuite(e, 'exgroupe-proces', 6, ['Vous avez ignoré votre ancien employeur', 'You ignored your former employer'])],
      ['Négocier une licence', 'Negotiate a licence', (e) => { e.tresorerie -= 40_000; clause(e, ['Licence de votre ancien employeur', 'Licence from your former employer'], ['40 k€ pour dormir tranquille : les acheteurs vérifieront la chaîne des droits.', '€40k for peace of mind: buyers will check the chain of title.']); }],
      ['Lui proposer 3 % du capital', 'Offer it 3% of the company', (e) => donner(e, 'exgroupe', ['Votre ancien employeur', 'Your former employer'], 0.03, ['3 % à votre ancien employeur', '3% to your former employer'], ['Un litige transformé en actionnaire : il aura son mot à dire à la vente.', 'A dispute turned shareholder: it will have a say at the sale.']), { diluteVisible: true }],
    ],
  }),
  suite({
    id: 'exgroupe-proces', qui: 'avocat',
    texte: ["« Assignation reçue : votre ancien employeur demande l'arrêt de la commercialisation. Tant que l'affaire est pendante, aucun fonds ne signera. »",
      '"Summons received: your former employer asks for sales to stop. While the case is pending, no fund will sign."'],
    options: [
      ['Plaider', 'Go to court', (e, rng) => { e.burn += 8_000; if (rng() < 0.5) note(e, ['Procès gagné', 'Case won'], ['Le juge estime que votre produit est différent. Six mois perdus quand même.', 'The judge rules your product is different. Six months lost anyway.']); else { e.mrr *= 0.6; bouger(e, { investisseurs: -20 }); note(e, ['Procès perdu', 'Case lost'], ['Il faut retirer deux modules du produit.', 'Two modules must be removed from the product.']); } }],
      ['Transiger à prix fort', 'Settle at a high price', (e) => { e.tresorerie -= Math.max(120_000, e.burn * 4); }],
    ],
  }),
  suite({
    id: 'subvention-conditions', qui: 'bpi', cond: (e) => e.depart === 'subvention',
    texte: ["« Petit rappel sur votre subvention : elle impose de garder vos emplois dans la région et de justifier chaque euro. Un contrôle est prévu dans un an. »",
      '"A small reminder about your grant: you must keep your jobs in the region and justify every euro. An audit is scheduled in a year."'],
    options: [
      ['Tout documenter', 'Document everything', (e) => { e.burn += 2_000; bouger(e, { equipe: -3 }); }],
      ['On verra le moment venu', "We'll see when it comes", (e) => ensuite(e, 'subvention-controle', 12, ['Vous n’avez pas documenté la subvention', "You didn't document the grant"])],
    ],
  }),
  suite({
    id: 'subvention-controle', qui: 'bpi',
    texte: ["« Le contrôle révèle que 40 % de la subvention a payé des frais non éligibles, dont un séminaire à Lisbonne. Il faut rembourser. »",
      '"The audit shows that 40% of the grant paid for ineligible costs, including an offsite in Lisbon. It must be repaid."'],
    options: [
      ['Contester', 'Contest it', (e, rng) => { if (rng() < 0.3) note(e, ['Contrôle allégé', 'Audit softened'], ['Vous ne remboursez que la moitié.', 'You only repay half.']); e.tresorerie -= rng() < 0.3 ? 40_000 : 95_000; }],
      ['Rembourser 85 000 €', 'Repay €85,000', (e) => { e.tresorerie -= 85_000; }],
    ],
  }),

  // ───────── Le premier argent, en variantes ─────────
  suite({
    id: 'angels-actions', qui: 'gerard',
    texte: ["« Avec deux amis, on met 250 000 € en actions ordinaires, à 2 M€ de valorisation. Pas de BSA AIR, pas de conversion : un vrai prix, tout de suite. On voudrait juste un siège d'observateur. »",
      '"Two friends and I put in €250,000 in ordinary shares, at a €2M valuation. No convertible, no conversion: a real price, right now. We\'d just like an observer seat."'],
    options: [
      ['Refuser', 'Decline', (e) => bouger(e, { investisseurs: -3 })],
      ['Négocier 3 M€', 'Negotiate €3M', (e, rng) => { if (rng() < 0.45) { e.tresorerie += 250_000; donner(e, 'angels-actions', ['{angels} (actions)', '{angels} (shares)'], 250_000 / 3.25e6, ['Business angels à 3 M€', 'Business angels at €3M'], ['250 000 € pour 7,7 % : un prix fixé dès maintenant, sans surprise à la conversion.', '€250,000 for 7.7%: a price set now, with no surprise at conversion.']); } else note(e, ['{angel} décline', '{angel} declines'], ['« Trop cher pour une boîte sans revenus. »', '"Too expensive for a company without revenue."']); }],
      ['Accepter à 2 M€', 'Accept at €2M', (e) => { e.tresorerie += 250_000; donner(e, 'angels-actions', ['{angels} (actions)', '{angels} (shares)'], 250_000 / 2.25e6, ['Business angels à 2 M€', 'Business angels at €2M'], ['250 000 € pour 11,1 % : contrairement à un convertible, la dilution se voit tout de suite.', '€250,000 for 11.1%: unlike a convertible, the dilution shows immediately.']); }, { diluteVisible: true }],
    ],
  }),
  suite({
    id: 'pret-honneur', qui: 'bpi',
    texte: ["« Un réseau d'entrepreneurs peut vous accorder un prêt d'honneur : 40 000 € à taux zéro, à titre personnel, à remettre dans la société. Il faudra le rembourser, même si la boîte échoue. »",
      '"An entrepreneurs\' network can grant you an honour loan: €40,000 at zero interest, to you personally, to put into the company. You must repay it, even if the company fails."'],
    options: [
      ['Non merci', 'No thanks', () => {}],
      ['Accepter', 'Accept', (e) => { e.tresorerie += 40_000; e.drapeaux.dettePerso = (e.drapeaux.dettePerso ?? 0) + 40_000; clause(e, ["Prêt d'honneur de 40 k€", '€40k honour loan'], ['Non dilutif pour la société, mais c’est vous qui le devez, personnellement.', 'Non-dilutive for the company, but you owe it, personally.']); }],
    ],
  }),
  suite({
    id: 'accelerateur', qui: 'claire',
    texte: ["« Notre accélérateur prend 7 % de votre capital contre 120 000 €, trois mois de programme et un Demo Day devant 200 investisseurs. Les meilleures boîtes passent par là. Paraît-il. »",
      '"Our accelerator takes 7% of your company for €120,000, a three-month programme and a Demo Day in front of 200 investors. The best companies go through it. Apparently."'],
    options: [
      ['Refuser', 'Decline', () => {}],
      ['Négocier 5 % pour 80 000 €', 'Negotiate 5% for €80,000', (e) => { e.tresorerie += 80_000; donner(e, 'accelerateur', ['Accélérateur', 'Accelerator'], 0.05, ['Accélérateur : 5 % pour 80 k€', 'Accelerator: 5% for €80k'], ['Valorisation implicite : 1,6 M€. Le réseau vaut-il la différence ?', 'Implied valuation: €1.6M. Is the network worth it?']); bouger(e, { investisseurs: 8 }); }],
      ['Signer : 7 % pour 120 000 €', 'Sign: 7% for €120,000', (e) => { e.tresorerie += 120_000; donner(e, 'accelerateur', ['Accélérateur', 'Accelerator'], 0.07, ['Accélérateur : 7 % pour 120 k€', 'Accelerator: 7% for €120k'], ['Valorisation implicite : 1,7 M€, bien plus bas que ce que vous lèverez plus tard. C’est le prix du réseau.', 'Implied valuation: €1.7M, far below what you will raise later. That is the price of the network.']); bouger(e, { investisseurs: 14, equipe: -4 }); }, { diluteVisible: true }],
    ],
  }),
  suite({
    id: 'concours-innovation', qui: 'bpi',
    texte: ["« Un concours national d'innovation récompense les projets technologiques : jusqu'à 200 000 € de subvention. Le dossier vous prendra un mois plein. »",
      '"A national innovation competition rewards tech projects: up to €200,000 in grants. The application will take you a full month."'],
    options: [
      ['Pas le temps', 'No time', () => {}],
      ['Candidater', 'Apply', (e, rng) => { bouger(e, { produit: -4 }); if (rng() < (e.secteur === 'saas' ? 0.25 : 0.55)) { e.tresorerie += 200_000; clause(e, ['Lauréat du concours : 200 k€', 'Competition winner: €200k'], ['Non dilutif, et un label qui rassure les fonds.', 'Non-dilutive, and a badge that reassures funds.']); bouger(e, { investisseurs: 8 }); } else note(e, ['Dossier refusé', 'Application rejected'], ['« Projet pas assez innovant. » Un mois de perdu.', '"Not innovative enough." One month lost.']); }],
    ],
  }),
  suite({
    id: 'client-avance', qui: 'corporate', cond: (e) => e.secteur !== 'deeptech',
    texte: ["« Nous payons douze mois d'avance, 120 000 €, si vous développez en priorité les fonctionnalités de notre liste. La liste fait quatre pages. »",
      '"We pay twelve months upfront, €120,000, if you build the features on our list first. The list is four pages long."'],
    options: [
      ['Refuser', 'Decline', () => {}],
      ['Accepter', 'Accept', (e) => { e.tresorerie += 120_000; e.mrr += 4_000; bouger(e, { produit: -10 }); ensuite(e, 'client-avance-liste', 5, ['Vous avez accepté l’avance du client', "You accepted the customer's prepayment"]); }],
    ],
  }),
  suite({
    id: 'client-avance-liste', qui: 'corporate',
    texte: ["« Les fonctionnalités promises n'avancent pas. Notre service juridique parle de remboursement anticipé de l'avance. »",
      '"The promised features aren\'t moving. Our legal department is talking about early repayment of the prepayment."'],
    options: [
      ['Rembourser', 'Repay', (e) => { e.tresorerie -= 70_000; e.mrr = Math.max(0, e.mrr - 4_000); }],
      ['Tout arrêter pour livrer', 'Drop everything to deliver', (e) => { bouger(e, { produit: -8, equipe: -10 }); }],
    ],
  }),
  suite({
    id: 'premier-salarie', qui: 'cto',
    texte: ["« J'ai trouvé notre premier développeur. Il accepte 30 % de moins que le marché… contre 2 % du capital. »",
      '"I found our first developer. He\'ll take 30% below market… in exchange for 2% of the company."'],
    options: [
      ['Payer le prix du marché', 'Pay the market rate', (e) => { e.burn += 6_500; bouger(e, { produit: 5 }); }],
      ['Salaire bas et 2 % de {stockOptions}', 'Low salary and 2% in {stockOptions}', (e) => { e.burn += 4_500; donner(e, 'esop', ['{pool}', '{pool}'], 0.02, ['{stockOptions} du premier salarié (2 %)', "First employee's {stockOptions} (2%)"], ['Moins de salaire, plus de dilution : le pari classique des débuts.', 'Less salary, more dilution: the classic early bet.'], 'esop'); bouger(e, { produit: 6, equipe: 4 }); }],
    ],
  }),
  suite({
    id: 'garage-nuit', qui: 'mere', cond: (e) => e.depart === 'garage',
    texte: ["« Tu dors au bureau ? Dans un garage ? Ta grand-mère a fait la guerre pour que tu dormes dans un lit. »",
      '"You sleep at the office? In a garage? Your grandmother didn\'t survive the war so you could sleep on a floor."'],
    options: [
      ['Rentrer dormir chez moi', 'Go home to sleep', (e) => bouger(e, { equipe: 4, produit: -2 })],
      ['C’est comme ça qu’on réussit', "That's how you make it", (e) => bouger(e, { equipe: -6, produit: 4 })],
    ],
  }),

  // ───────── Un premier contact propre au secteur ─────────
  suite({
    id: 'ouverture-saas', qui: 'cto', cond: (e) => e.secteur === 'saas',
    texte: ["« Deux options pour le lancement : gratuit pendant six mois pour faire du volume, ou payant tout de suite et grandir lentement. »",
      '"Two options for launch: free for six months to build volume, or paid right away and grow slowly."'],
    options: [
      ['Payant tout de suite', 'Paid right away', (e) => { e.mrr += 1_500; bouger(e, { produit: -2 }); }],
      ['Gratuit six mois', 'Free for six months', (e) => { e.mrr *= 0.5; e.croissanceBonus += 0.04; bouger(e, { produit: 4 }); }],
    ],
  }),
  suite({
    id: 'ouverture-deeptech', qui: 'professeure', cond: (e) => e.secteur === 'deeptech',
    texte: ["« Le prototype demande deux ans de recherche. On peut viser un démonstrateur moins ambitieux en neuf mois, mais il ne convaincra pas les industriels. »",
      '"The prototype needs two years of research. We could aim for a less ambitious demonstrator in nine months, but it won\'t convince industrial buyers."'],
    options: [
      ['Le démonstrateur en neuf mois', 'The demonstrator in nine months', (e) => { ensuite(e, 'deeptech-demonstrateur', 9, ['Vous avez choisi le démonstrateur rapide', 'You chose the quick demonstrator']); }],
      ['Le vrai prototype en deux ans', 'The real prototype in two years', (e) => { e.burn += 6_000; ensuite(e, 'deeptech-prototype', 20, ['Vous avez choisi le vrai prototype', 'You chose the real prototype']); bouger(e, { produit: 6 }); }],
    ],
  }),
  suite({
    id: 'ouverture-defense', qui: 'colonel', cond: (e) => e.secteur === 'defense',
    texte: ["« Votre technologie nous intéresse. Pour aller plus loin, il faut une habilitation de sécurité pour vous et vos développeurs. Comptez douze à dix-huit mois. Et pas de capitaux étrangers sans autorisation. »",
      '"Your technology interests us. To go further, you and your developers need security clearance. Allow twelve to eighteen months. And no foreign capital without authorisation."'],
    options: [
      ['Viser aussi le civil', 'Target civilian markets too', (e) => { e.drapeaux.dual = true; e.croissanceBonus += 0.02; bouger(e, { investisseurs: 4 }); }],
      ['Lancer les habilitations', 'Start the clearances', (e) => { e.drapeaux.habilitation = true; e.burn += 4_000; ensuite(e, 'defense-habilitation', 14, ['Vous avez lancé les habilitations', 'You started the security clearances']); }],
    ],
  }),
];

export const nbAssocies = associes;
export { kfr, ken, L };
