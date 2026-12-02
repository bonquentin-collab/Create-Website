// English text for every card, by id. `options` follows the order of the French options (left, up, right).
// {placeholders} are filled with the local vocabulary of the chosen country.
import { nonAcquis } from '../fr/dilemmes.js';

const k = (x) => (Math.abs(x) >= 1e6 ? `€${(x / 1e6).toLocaleString('en-GB', { maximumFractionDigits: 1 })}M` : `€${Math.round(x / 1000).toLocaleString('en-GB')}k`);
const pct = (x) => `${(x * 100).toLocaleString('en-GB', { maximumFractionDigits: 1 })}%`;

export const CARTES_EN = {
  'pacte-vesting': {
    texte: '"Before we pitch any investor, let\'s put our shares under [[vesting|vesting]]: 4 years, with a 1-year [[cliff|cliff]]. If one of us leaves early, they give back what isn\'t vested. It\'s not that I doubt you. Well, maybe myself a bit."',
    options: ['We trust each other', 'Sign the vesting'],
  },
  'bsa-air': {
    texte: '"I sold my company in 2014, so I know a good deal when I see one. My friends and I put in €200k through a [[bsaair|{convertible}]]: 20% [[decote|discount]], [[plafond|valuation cap]] of €2M. It doesn\'t dilute you today, that\'s the beauty of it."',
    options: ['Negotiate a €4M cap', 'Decline: no angels for now', 'Sign with a €2M cap'],
  },
  'ines-part': {
    texte: '"I got an offer from a big corporate. A real salary, {avantages}. I think I need some sleep. I\'m leaving."',
    options: ['Let her go', 'Offer her part-time', 'Keep her: salary and {stockOptions}'],
  },
  'vp-sales': {
    texte: '"I met an incredible VP Sales. She doubled revenue at her last company. She wants €180k a year and 2% in [[bspce|{stockOptions}]]."',
    options: ['Too expensive', 'A junior profile, no {stockOptions}', 'Hire her'],
  },
  'dev-gafam': {
    texte: '"Your best developer has an offer from a US tech giant: +40% salary and a slide in the office."',
    options: ["We can't match it", 'A 15% raise', 'Counter-offer in {stockOptions}'],
  },
  burnout: {
    texte: '"You look tired. How many hours do you sleep? Your cousin works {cousinStable}."',
    options: ['Take two weeks off', "I'll hold on"],
  },
  teletravail: {
    texte: '"The team wants to go fully remote. We\'d save on rent, but 14-person Zoom meetings…"',
    options: ['Everyone back in the office', 'Fully remote'],
  },
  'pool-refresh': {
    texte: '"To hire the senior profiles in the plan, we need to top up the [[bspce|{stockOptions} pool]] by 5%. Now, before the next round."',
    options: ['Refuse', 'Top up by 2% only', 'Top up the pool'],
  },
  'dette-technique': {
    texte: '"The code looks like a plate of spaghetti someone dropped on the floor. I need three months to rewrite it."',
    options: ['Later, we ship', 'Rewrite the core only', 'Three months of rewrite'],
  },
  'pivot-ia': {
    texte: '"Between us: everyone does AI now. Put "AI-powered" on your website and I guarantee +15% on the valuation. We\'ll sort out the product later."',
    options: ['Stay honest', '"AI-first"'],
  },
  fuite: {
    texte: '"A security flaw exposed your customers\' e-mail addresses. European rules give you 72 hours to notify {regulateurDonnees}. My hourly rate is €450, by the way."',
    options: ['Fix it quietly', 'Notify {regulateurDonnees} and customers'],
  },
  scandale: {
    texte: 'A journalist reveals the data leak you covered up. Customers cancel, {regulateurDonnees} opens an investigation, and {flatteur} pretends not to know you.',
    options: ['Apologise publicly', 'Blame an intern'],
  },
  'client-grand-compte': {
    texte: '"Our group wants to sign €300k a year. We just need six custom features, and we pay at 120 days, as always."',
    options: ['Stick to our product', 'Sign without custom work, at a discount', 'Sign the key account'],
  },
  pub: {
    texte: '"If we double the paid acquisition budget, the curves go up. So does the cost per customer, but the curves go up."',
    options: ['Organic growth', 'Test a single channel', 'Double the budget'],
  },
  prix: {
    texte: '"Your prices are too low. Raise them by 30%. The good customers will stay."',
    options: ["Don't touch prices", 'Raise for new customers only', 'Raise by 30%'],
  },
  freemium: {
    texte: '"What if we launched a free tier? More users, more word of mouth. More servers too."',
    options: ['Stay paid-only', 'Launch freemium'],
  },
  viral: {
    texte: 'An article about you goes viral on LinkedIn. Sign-ups explode and support drowns in tickets.',
    options: ['The team absorbs it', 'Hire support staff'],
  },
  churn: {
    texte: 'Your third-largest customer cancels. They found a "simpler" competitor.',
    options: ['Find out why', 'Discounts for the others'],
  },
  crise: {
    texte: 'Interest rates rise, funds freeze their investments and valuations drop by 40%. On LinkedIn, everyone suddenly talks about "profitability".',
    options: ['Cut burn by 30%', 'Stay the course', 'Four-day week, four days paid'],
  },
  bulle: {
    texte: "The market goes wild: funds fight over deals and sign in 48 hours. Your intern is getting messages from investors.",
    options: ['Stay frugal', 'Raise fast while it is expensive', 'Hire ten people'],
  },
  concurrent: {
    texte: 'An American competitor raises $80M. Its CEO explains on a podcast that your market "is already won".',
    options: ['Focus on a niche', 'Ignore it and carry on', 'Accelerate'],
  },
  reglementation: {
    texte: '"Brussels is preparing a new regulation for your sector. We can prepare now or wait and see. Both options are billable."',
    options: ['Wait', 'Get compliant'],
  },
  allemagne: {
    texte: '"The big neighbouring market is {paysExpansion}. Open an office in {villeExpansion}. Just make sure someone speaks {langueExpansion}."',
    options: ['Not now', 'Go through a local partner', 'Open {villeExpansion}'],
  },
  usa: {
    texte: '"The real valuations are in the States. We set up a Delaware holding, you move to New York, and we talk Series B at $100M."',
    options: ['Stay in Europe', 'Send a salesperson to New York', 'Move to New York'],
  },
  distributeur: {
    texte: '"We distribute your product across Europe, exclusively, for a 30% commission. Sign and you won\'t need a sales team."',
    options: ['Keep our freedom', 'Sign the exclusivity'],
  },
  'couper-burn': {
    texte: '"Your burn is not sustainable. The board asks you to cut it by 25%. This is not a suggestion."',
    options: ['Refuse', 'Counter-offer a 10% cut', 'Lay off 20% of the team'],
  },
  cfo: {
    texte: '"Meet {cfo}, a CFO from my network. Brilliant. He starts Monday, I\'ve already told your team."',
    options: ['I choose my own CFO', '{cfo}, but part-time', 'Welcome, {cfo}'],
  },
  bpi: {
    texte: '"Hello! Your project qualifies for {aideInnovation}. There\'s just a 40-page application."',
    options: ['No time', 'Fill in the application'],
  },
  'venture-debt': {
    texte: (e) => `"A bank can lend you ${k(Math.min(2e6, e.derniere.montant * 0.4))} in [[venturedebt|venture debt]] over 36 months, with {warrants} giving it 1% of the company. Almost no dilution."`,
    options: ['No debt', 'A loan half that size', 'Sign the loan'],
  },
  secondaire: {
    texte: (e) => `"I'll buy 10% of your shares at 80% of the last round's price. That's ${k(e.table.find((d) => d.id === 'vous').actions * 0.1 * e.derniere.prix * 0.8)} for you, not for the company. To give you some breathing room."`,
    options: ['Keep everything', 'Sell 5% only', 'Sell 10% of my shares'],
  },
  crowdfunding: {
    texte: '"We could raise €300k through equity crowdfunding from our users, at a €4M valuation. Six hundred new shareholders who love us!"',
    options: ['No thanks', 'Launch the campaign'],
  },
  'apres-levee-flatteur': {
    texte: '"Quick weekly check-in! I need reporting every Monday, access to your Slack, and I\'d like my nephew to do his internship with you. He\'s very motivated."',
    options: ['Reporting, nothing more', 'Reporting and Slack', 'Everything, nephew included'],
  },
  'apres-levee-corporate': {
    texte: '"Good news: our group wants you to prioritise our internal needs on your roadmap. And one of our competitors contacted you? We would be… disappointed."',
    options: ['Our roadmap first', 'Prioritise the group'],
  },
  'apres-levee-propre': {
    texte: '"Let me introduce you to three customers from my portfolio and an HR director who hired for three unicorns. No obligation. Just so you know: I look at your numbers every month."',
    options: ["We'll manage on our own", 'Accept the introductions'],
  },
  'apres-levee-croissance': {
    texte: '"Our model assumes you triple in eighteen months. I\'ve prepared a hiring plan for 40 people. Just a suggestion, of course."',
    options: ['Reasonable growth', 'Hire 15 people', 'Follow the plan'],
  },
  'apres-levee-angels': {
    texte: '"I\'m hosting a business angels dinner on Thursday. Come and pitch: they all have a nephew to place, but also contacts in retail."',
    options: ['No time', 'Go'],
  },
  're-vesting': {
    texte: '"A small legal point after closing: there is no [[vesting|vesting]] between founders. For us it\'s a condition: your shares go back under four-year vesting, starting today."',
    options: ['Refuse', 'Negotiate two years', 'Accept four years'],
  },
  'racheter-ines': {
    texte: (e) => `"{cofondatrice} still holds her stake without working here. The funds want the company to buy her shares back. She agrees to ${k(Math.max(50_000, (e.derniere?.prix ?? 1) * 0.3 * (e.table.find((d) => d.id === 'ines')?.actions ?? 0)))}, paid from the company's cash."`,
    options: ['Keep {cofondatrice} as a shareholder', 'Buy back her shares'],
  },
  'mi-temps-ines': {
    texte: '"Six months part-time… I feel like a guest in my own company. Either I come back full-time, or I really leave."',
    options: ['Let her leave', 'Full-time, at last'],
  },
  'holding-crowdfunding': {
    texte: '"Your 600 crowdfunding shareholders must sign every important decision. The funds want them pooled into a holding company. Expect €25k in fees… and a lot of e-mails."',
    options: ['Leave it as it is', 'Set up the holding'],
  },
  'ia-preuve': {
    texte: '"Your website says "AI-powered". Our procurement team would like an AI demo on Tuesday. Where exactly is it?"',
    options: ["Admit it: it's marketing", 'Hack together a demo', 'Build real AI'],
  },
  'grand-compte-exigeant': {
    texte: '"To renew, we need three new features before the end of the quarter. And our payment terms move to 150 days, new group policy."',
    options: ['Let them go', 'One feature out of three', 'Accept everything'],
  },
  'cac-explose': {
    texte: '"The cost of acquiring a customer has doubled in three months: everyone is bidding on the same keywords. Each new customer costs more than it brings in the first year."',
    options: ['Cut the ads', 'Keep going, growth first'],
  },
  'freemium-serveurs': {
    texte: '"40,000 free users, 300 paying ones. The server bill just tripled and support is swamped by people who will never pay."',
    options: ['Limit the free tier', 'Charge for support', "Own it, it's our acquisition"],
  },
  'prix-churn': {
    texte: 'After the price increase, small customers leave one by one. The big ones stay and say nothing. For now.',
    options: ['A cheaper "starter" plan', 'Own the repositioning'],
  },
  'scandale-demi': {
    texte: '"A former intern threatens to talk about the flaw you fixed quietly. He wants "nothing", just a LinkedIn recommendation… and €20,000."',
    options: ['Refuse and disclose everything', 'Pay'],
  },
  'remote-isolement': {
    texte: '"Since going fully remote, nobody talks outside meetings. Two junior developers feel lost and are thinking of leaving."',
    options: ['A team offsite every quarter', 'An office two days a week', "That's remote life"],
  },
  glassdoor: {
    texte: '"The Glassdoor reviews after the layoffs are terrible: "toxic management", "broken promises". Three candidates turned us down this week."',
    options: ['Reply publicly', 'Raise hiring salaries'],
  },
  'vp-sales-bilan': {
    texte: (e) => (e.drapeaux.vpPerf
      ? '"Your VP Sales beat her targets by 40%. She wants to become COO, with 1% more in {stockOptions}."'
      : '"Your VP Sales hit only 40% of her targets in six months. She blames the product; the product team blames her."'),
    options: [(e) => (e.drapeaux.vpPerf ? 'No, she stays VP' : 'Let her go'), (e) => (e.drapeaux.vpPerf ? 'Make her COO' : 'Give her six more months')],
  },
  malaise: {
    texte: '"Your doctor called me. Well, he called you, but I picked up. He says if you keep going at this pace, you\'ll collapse."',
    options: ['A real month off', 'After the next round'],
  },
  'talents-partent': {
    texte: '"Without topping up the {stockOptions} pool, I have nothing to offer senior people. Our data lead is leaving for a competitor offering him 0.5% of the company."',
    options: ['Too bad', 'Counter-offer in salary'],
  },
  'secondaire-equipe': {
    texte: '"The team found out you sold some of your shares. Some wonder if you still believe in the project. And why they can\'t sell their {stockOptions}."',
    options: ['Explain at an all-hands', 'Open a buyback of {stockOptions} for the team'],
  },
  'berlin-bilan': {
    texte: (e) => (e.croissanceBonus > 0.02
      ? '"{villeExpansion} is taking off: three key accounts signed. Your country manager wants to open {villeExpansion2}."'
      : '"{villeExpansion} isn\'t working. Your country manager resigned and the office costs €22k a month."'),
    options: [(e) => (e.croissanceBonus > 0.02 ? 'Consolidate {villeExpansion}' : 'Close {villeExpansion}'), (e) => (e.croissanceBonus > 0.02 ? 'Open {villeExpansion2}' : 'Hire a new manager')],
  },
  'usa-flip': {
    texte: '"A small detail of the Delaware flip: your current {stockOptions} are now worthless; you need US stock options, less tax-efficient for the team. And €120k in legal fees. On both sides of the Atlantic."',
    options: ['Do the minimum', 'Do everything properly'],
  },
  'hugues-espion': {
    texte: '"{cfo}, the CFO, sends our numbers to {flatteur} before we even see them. Yesterday {flatteur} congratulated me on a contract I hadn\'t signed yet."',
    options: ['Rein {cfo} in', 'Let it be'],
  },
  'exclusivite-piege': {
    texte: '"A big customer wants to buy from you directly, without us. Friendly reminder: our exclusivity runs for two more years. We\'ll take our 30%."',
    options: ['Buy back the exclusivity', 'Honour the contract'],
  },
  covenant: {
    texte: '"The bank looked at your numbers: you no longer meet the loan covenants, your revenue-to-costs ratio is below the threshold. They can demand immediate repayment."',
    options: ['Repay now', 'Negotiate a delay (more {warrants})', 'Cut burn by 25%'],
  },
  'bpi-remboursement': {
    texte: '"Hello! As planned, here is {remboursementAide}. The 40-page form to request a delay is, for its part, 60 pages long."',
    options: ['Ask for a delay', 'Repay'],
  },
  'ratchet-reveil': {
    texte: '"With the crisis, your next round will probably be priced below ours. A friendly reminder of our [[ratchet|full ratchet]] clause: we\'ll be repriced at the new price. It\'s in the contract, you signed it."',
    options: ['Ask him to waive it', 'Take note'],
  },
  'offre-gafam-vous': {
    texte: (e) => `"A US tech giant offers you a Head of Product job: €380k a year, plus listed shares. Your father says it's time to be sensible."${nonAcquis(e) > 0 ? ` Careful: ${pct(nonAcquis(e))} of your shares are not vested yet.` : ''}`,
    options: ['Stay, obviously', 'Ask the board for a real salary', 'Accept and leave'],
  },
  'epargne-perso': {
    texte: '"Your bank adviser says you can mortgage the flat for €200,000. Or put in your €40,000 of savings. Or let your company fend for itself, like a grown-up."',
    options: ["Don't mix my money", 'Put in my €40k savings', 'Mortgage the flat'],
  },
  'ceo-experimente': {
    texte: '"The board thinks it\'s time for an experienced CEO. You would become Chief Product Officer and keep your shares. We already have a candidate, a former corporate executive."',
    options: ['Refuse and fight', 'Propose a COO instead', 'Accept, for the company'],
  },
  'theo-equity': {
    texte: '"I\'ve worked like a co-founder from day one, on an intern\'s salary. I want 5% of the company, like a partner. Otherwise I\'ll start taking recruiters\' calls."',
    options: ['Refuse', '2% in {stockOptions} with vesting', 'Give him 5%'],
  },
  'ami-sous-performe': {
    texte: '"{ami}, your school friend and our first employee, can\'t keep up any more. The team fixes his mistakes and is starting to grumble. He has no idea."',
    options: ['Keep him, he was there at the start', 'Offer him another role', 'Let him go'],
  },
  harcelement: {
    texte: '"Two people accuse our best salesperson of harassment. He brings in 30% of revenue. He denies everything and threatens to leave with his clients."',
    options: ["Protect him: it's his word against theirs", 'External investigation, he stays meanwhile', 'Suspend him immediately'],
  },
  'promesses-bspce': {
    texte: '"You verbally promised {stockOptions} to the first five employees. The pool had nothing set aside for them. They\'re asking when they sign."',
    options: ['"I never promised anything"', 'Keep your word: 3% in {stockOptions}'],
  },
  'salaires-marche': {
    texte: '"The market has exploded: big companies pay 20% more. The whole tech team asks for a 10% raise. Collectively."',
    options: ['Refuse', '5% plus {stockOptions}', 'Accept the 10%'],
  },
  debauchage: {
    texte: '"The competitor that raised $80M offers double salary to five of our developers. Three have already done the interviews."',
    options: ['Let them go', 'Retention {stockOptions} (2%)', 'Match the salaries'],
  },
  'pivot-b2b': {
    texte: '"Our users love us but don\'t pay enough. Businesses would pay ten times more. Do we pivot to B2B? It means rebuilding everything for six months."',
    options: ['Stay consumer', 'Pivot to businesses'],
  },
  'v2-bugs': {
    texte: '"Version 2 is 80% ready. The trade show where all our customers go is in three weeks. Do we launch anyway?"',
    options: ['Postpone by three months', 'Launch at the show'],
  },
  rancongiciel: {
    texte: '"All our servers are encrypted. A message demands €120,000 in bitcoin within 48 hours. Our backups are three weeks old."',
    options: ['Restore the backups', 'Report it and warn customers', 'Pay the ransom'],
  },
  brevet: {
    texte: '"A company that makes nothing accuses you of infringing its 2009 patent on "a button to submit a form". It offers to settle for €150,000. A lawsuit would cost as much, over two years."',
    options: ['Fight', 'Settle'],
  },
  'client-faillite': {
    texte: (e) => `Your largest customer goes into insolvency proceedings. It owes you ${k(Math.max(40_000, e.mrr * 2))} in invoices.`,
    options: ['File the claim and wait', 'Keep serving them for free'],
  },
  plateforme: {
    texte: 'A tech giant offers to feature your product in its app store, with promotion. It takes 30% and sets the rules on its own.',
    options: ['Stay independent', 'Sign'],
  },
  licence: {
    texte: '"We would like a licence for your technology for internal use: €400,000 right now. Internal use only, we promise."',
    options: ['Refuse', 'Sign the licence'],
  },
  'rachat-concurrent': {
    texte: '"A small competitor is running out of cash. Good team, good customers. We can buy it in cash or in shares."',
    options: ['Let it sink', 'Pay in cash', 'Pay in shares (8%)'],
  },
  'client-bsa': {
    texte: '"We sign a €200k-a-year contract, on one condition: {warrants} for 3% of your company. We want a share of the growth we contribute to."',
    options: ['Refuse', 'Accept'],
  },
  jei: {
    texte: '"Let\'s talk about {statutRD}: the scheme {effetStatutRD}. We can declare your developers as 100% R&D… which is generous. Or 50%, which is accurate."',
    options: ['Claim nothing', 'Declare 50%, the accurate figure', 'Declare 100%'],
  },
  eic: {
    texte: '"The EIC Accelerator, the European programme, can give you a €2.5M grant, and its fund can invest alongside. The application takes six months and a €40k consultant."',
    options: ['Too heavy', 'Apply'],
  },
  'pont-insiders': {
    texte: (e) => `"The market is closed. We can put money in ourselves, but at half the last round's price, a ${k(e.derniere.postMoney * 0.5)} valuation. Or an uncapped {convertible} with a 30% discount."`,
    options: ['Cut 40% of spending', '{convertible} at a 30% discount', 'Down round at half price'],
  },
  'ceo-externe-bilan': {
    texte: '"Your new CEO restructured the sales team and cut two of your projects. The numbers are better. The team, however, wonders what you are still doing here."',
    options: ['Leave and keep my shares', 'Stay and work with him'],
  },
  'julien-suite': {
    texte: '"Two senior developers resigned: they say they are tired of redoing {ami}\'s work. And {ami} is asking for a raise."',
    options: ['Keep him a bit longer', 'Let him go, finally'],
  },
  'scandale-rh': {
    texte: 'A press investigation comes out: "At this start-up, harassment covered up by management". The testimony of the two employees is damning. Your investors are named.',
    options: ['Fire the salesperson now', 'Deny it'],
  },
  'enquete-rh': {
    texte: '"The investigation report is clear: the facts are established. The salesperson must go. His clients too, probably."',
    options: ['Keep him anyway', 'Fire him'],
  },
  'depart-anciens': {
    texte: '"Three of the first five employees are leaving together. They\'re starting a company in the same market. With everything they know about our product."',
    options: ['Threaten legal action', 'Wish them luck'],
  },
  'pivot-bilan': {
    texte: (e) => (e.jauges.produit > 45
      ? '"The pivot is working: businesses sign and pay. We lost our fans, but we found customers."'
      : '"The pivot is stalling: businesses want features we don\'t have, and our former users are gone."'),
    options: [(e) => (e.jauges.produit > 45 ? 'Double down on B2B' : 'Go back to consumers'), (e) => (e.jauges.produit > 45 ? 'Consolidate' : 'Persist')],
  },
  'v2-incidents': {
    texte: '"V2 crashes every day. Customers from the show are flooding us with tickets, and two key accounts are threatening to cancel."',
    options: ['Stop everything to fix it', 'Fix as we go'],
  },
  'rancon-recidive': {
    texte: '"They\'re back. Same group, same flaw: once you pay, you\'re on the list of reliable customers. They want twice as much."',
    options: ['Restore, this time', 'Pay again'],
  },
  'brevet-proces': {
    texte: (e) => `"Judgment delivered. ${e.mois % 2 === 0 ? 'We won: the patent is invalidated, and the other side pays part of our costs.' : 'We lost at first instance: €350,000 in damages, or an appeal costing €80,000 more.'}"`,
    options: [(e) => (e.mois % 2 === 0 ? 'Enjoy it' : 'Appeal'), (e) => (e.mois % 2 === 0 ? 'Publicise the victory' : 'Pay the €350k')],
  },
  'brevet-appel': {
    texte: '"The appeal is won: the court finds the patent trivial. You owe nothing. My invoice, on the other hand…"',
    options: ['Pay the lawyer', 'Negotiate the invoice'],
  },
  'plateforme-regles': {
    texte: 'The platform changes its rules overnight: your products are delisted in favour of its own app, launched last week. It looks a lot like yours.',
    options: ['Rebuild our channels', 'Complain to {autoriteConcurrence}'],
  },
  'licence-copie': {
    texte: 'Hexaflow launches a product competing with yours, "developed in-house". It looks exactly like your technology, licence included.',
    options: ['Sue for breach of licence', 'Differentiate'],
  },
  integration: {
    texte: '"The two teams can\'t stand each other: two ways of coding, two cultures, two coffee machines. Their best developers want to leave."',
    options: ['Impose our way of working', 'An offsite and integration bonuses'],
  },
  'client-bsa-depart': {
    texte: '"We are not renewing the contract: change of group strategy. We are of course keeping our {warrants}; that was the deal."',
    options: ['Offer to buy back the {warrants}', 'Leave them on the cap table'],
  },
  'controle-fiscal': {
    texte: '"Tax audit: {fisc} is examining {statutRD}. Apparently your developers spent 100% of their time on R&D… customer support included."',
    options: ['Contest it', 'Pay the reassessment'],
  },
  'eic-resultat': {
    texte: (e) => (e.jauges.produit >= 50
      ? '"Congratulations: the EIC grants you €2.5M! Its fund also offers to invest €3M in ordinary shares, with no board seat."'
      : '"The EIC jury praises your application… and rejects it. Score: 11.5 out of 15; you needed 13. You can reapply in a year."'),
    options: [(e) => (e.jauges.produit >= 50 ? 'The grant only' : 'Too bad'), (e) => (e.jauges.produit >= 50 ? 'Grant and investment' : 'Reapply later')],
  },
  'notaire-levee': {
    texte: '"To register the capital increase, everyone must appear before the {notaire}: the full deed is read aloud, €18k in fees, and every investor present or represented."',
    options: ['Pay and sign'],
  },
};
