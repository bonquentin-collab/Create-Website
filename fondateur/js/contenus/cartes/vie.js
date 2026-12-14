// La vie de fondateur : des moments sans enjeu énorme, souvent absurdes. Pour respirer entre deux term sheets.
import { carte, suite, note, ensuite, payer, bouger, et, etapeMin, avecInvestisseurs } from '../aides.js';

export const VIE = [
  carte({
    id: 'vie-diner-famille', qui: 'mere', delai: 30,
    texte: ['« Ton oncle demande ce que tu fais exactement. J’ai dit “start-up”. Il a demandé si c’était un vrai travail. Tu viens dimanche ? »', '"Your uncle asks what exactly you do. I said \'start-up\'. He asked if it was a real job. Are you coming on Sunday?"'],
    options: [
      ['Y aller et tout expliquer', 'Go and explain everything', (e) => bouger(e, { equipe: 3 })],
      ['Dire que vous travaillez', 'Say you\'re working', (e) => bouger(e, { produit: 2, equipe: -2 })],
    ],
  }),
  carte({
    id: 'vie-podcast', qui: 'marche', cond: (e) => e.mois >= 6, unique: true,
    texte: ['Un podcast sur l’entrepreneuriat vous invite. Quatre auditeurs par épisode, dont l’animateur. Il insiste pour que vous racontiez votre “routine du matin”.', 'An entrepreneurship podcast invites you. Four listeners per episode, including the host. He insists you describe your \'morning routine\'.'],
    options: [
      ['Inventer une routine héroïque', 'Invent a heroic routine', (e) => bouger(e, { investisseurs: 2, equipe: -2 })],
      ['Dire la vérité : café et panique', 'Tell the truth: coffee and panic', (e) => bouger(e, { equipe: 3 })],
    ],
  }),
  carte({
    id: 'vie-linkedin', qui: 'marcantoine', cond: (e) => e.mois >= 4, delai: 25,
    texte: ['« Ton post LinkedIn “Ce que mon chien m’a appris sur le SaaS” fait 200 000 vues. Bravo. Le chien a plus d’abonnés que la boîte maintenant. »', '"Your LinkedIn post \'What my dog taught me about SaaS\' got 200,000 views. Well done. The dog has more followers than the company now."'],
    options: [
      ['Recommencer', 'Do it again', (e) => { bouger(e, { investisseurs: 3, produit: -2 }); }],
      ['Supprimer le post, honteux', 'Delete the post, ashamed', (e) => bouger(e, { equipe: 2 })],
    ],
  }),
  carte({
    id: 'vie-machine-cafe', qui: 'cto', cond: (e) => e.mois >= 3, unique: true,
    texte: ['« La machine à café est en panne. Une machine italienne coûte 4 000 €. La productivité de l’équipe a baissé de 30 % depuis lundi, à vue de nez. »', '"The coffee machine is broken. An Italian machine costs €4,000. Team productivity has dropped 30% since Monday, roughly."'],
    options: [
      ['Acheter la machine italienne', 'Buy the Italian machine', (e) => { e.tresorerie -= 4_000; bouger(e, { equipe: 5 }); }],
      ['Bouilloire et café soluble', 'Kettle and instant coffee', (e) => bouger(e, { equipe: -5 })],
    ],
  }),
  carte({
    id: 'vie-stagiaire-tiktok', qui: 'cto', cond: (e) => e.mois >= 5, unique: true,
    texte: ['« Le stagiaire a fait une vidéo TikTok sur notre produit. Elle est drôle. Elle est aussi un peu fausse. Un million de vues. »', '"The intern made a TikTok video about our product. It\'s funny. It\'s also a bit inaccurate. A million views."'],
    options: [
      ['Le laisser continuer', 'Let him carry on', (e, rng) => { if (rng() < 0.6) e.mrr *= 1.05; else bouger(e, { investisseurs: -3 }); }],
      ['Lui demander de la retirer', 'Ask him to take it down', (e) => bouger(e, { equipe: -2 })],
    ],
  }),
  carte({
    id: 'vie-salon-vivatech', qui: 'marche', cond: (e) => e.mois >= 6, delai: 24,
    texte: ['Le grand salon tech de l’année. Un ministre passe sur votre stand, demande ce que vous faites, n’écoute pas la réponse, et pose pour une photo.', 'The big tech fair of the year. A minister stops at your booth, asks what you do, doesn\'t listen to the answer, and poses for a photo.'],
    options: [
      ['Poster la photo partout', 'Post the photo everywhere', (e) => bouger(e, { investisseurs: 3 })],
      ['Rentrer coder', 'Go back to coding', (e) => bouger(e, { produit: 2 })],
    ],
  }),
  carte({
    id: 'vie-anniversaire', qui: 'ines', cond: (e) => e.mois >= 11, unique: true,
    texte: ['« Un an ! J’ai commandé un gâteau en forme de courbe de croissance. Le pâtissier n’a pas compris : il a fait une courbe qui descend. »', '"One year! I ordered a cake shaped like a growth curve. The baker didn\'t get it: he made a curve going down."'],
    options: [['Le manger quand même', 'Eat it anyway', (e) => bouger(e, { equipe: 5 })]],
  }),
  carte({
    id: 'vie-chat-bureau', qui: 'cto', cond: (e) => e.mois >= 2, unique: true,
    texte: ['« Un chat s’est installé au bureau. Il dort sur le serveur de test parce qu’il est chaud. Trois personnes veulent l’adopter, une est allergique. »', '"A cat has moved into the office. It sleeps on the test server because it\'s warm. Three people want to adopt it, one is allergic."'],
    options: [
      ['Adopter le chat', 'Adopt the cat', (e) => { bouger(e, { equipe: 6, produit: -2 }); e.drapeaux.chat = true; }],
      ['Le confier à un refuge', 'Take it to a shelter', (e) => bouger(e, { equipe: -3 })],
    ],
  }),
  carte({
    id: 'vie-chat-board', qui: 'claire', cond: (e) => e.drapeaux.chat && e.table.some((d) => d.pref), unique: true,
    texte: ['« Pendant la visio du board, votre chat a marché sur le clavier et validé le budget. Honnêtement, c’était le meilleur moment de la réunion. »', '"During the board video call, your cat walked on the keyboard and approved the budget. Honestly, it was the best moment of the meeting."'],
    options: [['Le nommer observateur au board', 'Make it a board observer', (e) => bouger(e, { investisseurs: 4, equipe: 3 })]],
  }),
  carte({
    id: 'vie-angel-conseil', qui: 'gerard', delai: 26, cond: (e) => e.mois >= 4,
    texte: ['« Petit conseil d’ancien : en 2014, j’ai réussi parce que je me levais à 5 heures et que je ne mangeais pas le midi. Bon, et parce que mon beau-père a racheté la boîte. »', '"A tip from an old hand: in 2014 I succeeded because I got up at 5 am and skipped lunch. Well, and because my father-in-law bought the company."'],
    options: [
      ['Se lever à 5 heures', 'Get up at 5 am', (e) => bouger(e, { produit: 2, equipe: -3 })],
      ['Remercier poliment', 'Thank him politely', () => {}],
    ],
  }),
  carte({
    id: 'vie-velo', qui: 'mere', cond: (e) => e.mois >= 8, unique: true,
    texte: ['« Le fils des voisins a lancé une start-up de vélos. Il a levé 3 millions. Toi, tu as levé combien déjà ? Je demande pour la voisine. »', '"The neighbours\' son launched a bike start-up. He raised 3 million. How much did you raise again? Asking for the neighbour."'],
    options: [['Changer de sujet', 'Change the subject', (e) => bouger(e, { equipe: -1 })]],
  }),
  carte({
    id: 'vie-velo-faillite', qui: 'mere', cond: (e) => e.vus['vie-velo'] !== undefined && e.mois >= 20, unique: true,
    texte: ['« Tu sais, le fils des voisins, avec ses vélos ? Faillite. Il est revenu vivre chez ses parents. Toi au moins tu tiens. Tu tiens, hein ? »', '"You know the neighbours\' son, with the bikes? Bankrupt. He moved back in with his parents. At least you\'re holding on. You are holding on, right?"'],
    options: [['Rassurer maman', 'Reassure mum', (e) => bouger(e, { equipe: 2 })]],
  }),
  carte({
    id: 'vie-horoscope', qui: 'marche', cond: (e) => e.mois >= 3, delai: 40, poids: 0.5,
    texte: ['Un fonds lance une stratégie d’investissement fondée sur l’astrologie des fondateurs. Il vous demande votre date et heure de naissance.', 'A fund launches an investment strategy based on founders\' astrology. It asks for your date and time of birth.'],
    options: [
      ['Mentir pour être Lion', 'Lie to be a Leo', (e, rng) => { if (rng() < 0.3) bouger(e, { investisseurs: 5 }); }],
      ['Raccrocher', 'Hang up', () => {}],
    ],
  }),
  carte({
    id: 'vie-hackathon', qui: 'cto', cond: (e) => e.mois >= 6, delai: 20,
    texte: ['« L’équipe propose un hackathon interne de 48 heures. Pizza, nuit blanche, idées folles. On perd deux jours de travail “normal”. »', '"The team proposes a 48-hour internal hackathon. Pizza, all-nighter, crazy ideas. We lose two days of \'normal\' work."'],
    options: [
      ['Organiser le hackathon', 'Run the hackathon', (e, rng) => { bouger(e, { equipe: 6 }); if (rng() < 0.3) { bouger(e, { produit: 8 }); note(e, ['Idée du hackathon', 'Hackathon idea'], ['Une idée de 3 h du matin devient la fonctionnalité préférée des clients.', 'A 3 am idea becomes the customers\' favourite feature.']); } }],
      ['Pas maintenant', 'Not now', (e) => bouger(e, { equipe: -3 })],
    ],
  }),
  carte({
    id: 'vie-prix', qui: 'marche', cond: (e) => e.mois >= 10, unique: true,
    texte: ['Vous êtes nommé dans le classement “30 de moins de 30 ans” d’un magazine économique. Vous avez 34 ans. Personne n’a vérifié.', 'You\'re named in a business magazine\'s \'30 under 30\' list. You\'re 34. Nobody checked.'],
    options: [
      ['Ne rien dire', 'Say nothing', (e) => bouger(e, { investisseurs: 3 })],
      ['Signaler l’erreur', 'Report the error', (e) => bouger(e, { equipe: 3 })],
    ],
  }),
  carte({
    id: 'vie-demenagement', qui: 'cto', cond: (e) => e.mois >= 9, unique: true,
    texte: ['« Le propriétaire récupère les locaux. Deux options : un loft magnifique et cher en centre-ville, ou un open space au-dessus d’un garage automobile, avec l’odeur. »', '"The landlord is taking back the premises. Two options: a beautiful, expensive loft downtown, or an open space above a car repair shop, with the smell."'],
    options: [
      ['Le garage', 'The garage', (e) => bouger(e, { equipe: -4 })],
      ['Le loft', 'The loft', (e) => { e.burn += 6_000; bouger(e, { equipe: 6, investisseurs: 2 }); }],
    ],
  }),
  carte({
    id: 'vie-voisin-bruyant', qui: 'cto', cond: (e) => e.depart === 'garage' && e.mois <= 18, unique: true,
    texte: ['« Le voisin du garage fait de la batterie tous les après-midi. Il dit que c’est son garage à lui aussi. Il n’a pas tort. »', '"The neighbour in the garage plays drums every afternoon. He says it\'s his garage too. He\'s not wrong."'],
    options: [
      ['Lui proposer de rejoindre la boîte', 'Offer him a job', (e, rng) => { if (rng() < 0.5) { note(e, ['Le batteur devient commercial', 'The drummer becomes a salesman'], ['Il a un talent fou au téléphone.', 'He\'s brilliant on the phone.']); e.mrr += 1_500; } }],
      ['Casque antibruit pour tout le monde', 'Noise-cancelling headphones for all', (e) => { e.tresorerie -= 1_200; }],
    ],
  }),
  carte({
    id: 'vie-recrutement-famille', qui: 'mere', cond: (e) => e.mois >= 6, unique: true,
    texte: ['« Ton cousin cherche du travail. Il est très bon en informatique, il a réparé mon imprimante. Tu pourrais le prendre ? Ça ferait plaisir à ta tante. »', '"Your cousin is looking for work. He\'s very good with computers, he fixed my printer. Could you take him on? It would please your aunt."'],
    options: [
      ['L’embaucher', 'Hire him', (e) => { e.burn += 3_500; bouger(e, { equipe: -4 }); note(e, ['Le cousin est embauché', 'The cousin is hired'], ['Il a cassé l’environnement de production le premier jour.', 'He broke the production environment on day one.']); }],
      ['Refuser poliment', 'Politely decline', (e) => note(e, ['Ta tante ne te parle plus', 'Your aunt has stopped speaking to you'], ['Noël va être long.', 'Christmas will be long.'])],
    ],
  }),
  carte({
    id: 'vie-retraite-silencieuse', qui: 'ines', cond: (e) => e.mois >= 14, unique: true,
    texte: ['« Je pars dix jours en retraite de méditation silencieuse. Sans téléphone. Pile pendant la semaine de clôture des comptes. Tu t’en sortiras très bien. »', '"I\'m going on a ten-day silent meditation retreat. No phone. Right during the closing-the-books week. You\'ll be fine."'],
    options: [
      ['Lui souhaiter bon voyage', 'Wish her a good trip', (e) => bouger(e, { equipe: 4, produit: -3 })],
      ['Lui demander de décaler', 'Ask her to postpone', (e) => bouger(e, { equipe: -5 })],
    ],
  }),
  carte({
    id: 'vie-journaliste', qui: 'marche', cond: (e) => e.mois >= 8, delai: 22,
    texte: ['Un journaliste prépare un portrait de vous. Il a contacté votre ancien professeur de maths, votre ex et votre banquier. Le titre provisoire : « Le génie et le chaos ».', 'A journalist is writing a profile of you. He contacted your old maths teacher, your ex and your banker. Working title: \'Genius and chaos\'.'],
    options: [
      ['Accorder l’interview', 'Give the interview', (e, rng) => { if (rng() < 0.5) bouger(e, { investisseurs: 5 }); else bouger(e, { investisseurs: -5, equipe: -3 }); }],
      ['Refuser', 'Decline', (e) => bouger(e, { investisseurs: -1 })],
    ],
  }),
  carte({
    id: 'vie-mariage', qui: 'mere', cond: (e) => e.mois >= 12, unique: true,
    texte: ['« Le mariage de ta sœur tombe le jour de ton board. Elle a choisi la date il y a deux ans. Ton board a été fixé hier. »', '"Your sister\'s wedding falls on the day of your board meeting. She picked the date two years ago. Your board was set yesterday."'],
    options: [
      ['Aller au mariage', 'Go to the wedding', (e) => bouger(e, { equipe: 4, investisseurs: -3 })],
      ['Faire le board depuis les toilettes de la salle des fêtes', 'Do the board from the venue\'s toilets', (e) => { bouger(e, { investisseurs: 2 }); note(e, ['Le discours du témoin', 'The best man\'s speech'], ['Il a beaucoup parlé de vous. Pas en bien.', 'He talked about you a lot. Not kindly.']); }],
    ],
  }),
  carte({
    id: 'vie-salle-sport', qui: 'cto', cond: (e) => e.etape >= 1, unique: true,
    texte: ['« Le board a validé le budget. Quelqu’un propose une salle de sport au bureau et un mur d’escalade. Pour la culture d’entreprise. »', '"The board approved the budget. Someone proposes an office gym and a climbing wall. For company culture."'],
    options: [
      ['Le mur d’escalade', 'The climbing wall', (e) => { e.tresorerie -= 45_000; bouger(e, { equipe: 4 }); }],
      ['Une corbeille de fruits', 'A fruit basket', (e) => bouger(e, { equipe: 1 })],
    ],
  }),
  carte({
    id: 'vie-ia-ceo', qui: 'marcantoine', cond: et(avecInvestisseurs, (e) => e.mois >= 20), unique: true,
    texte: ['« Idée géniale : on remplace les comptes rendus du board par un résumé fait par une IA. Elle a lu les vingt derniers. Elle recommande de vous remplacer. C’est une blague. Je crois. »', '"Great idea: we replace board minutes with an AI summary. It read the last twenty. It recommends replacing you. It\'s a joke. I think."'],
    options: [['Rire jaune', 'Laugh nervously', (e) => bouger(e, { investisseurs: -2 })]],
  }),
  carte({
    id: 'vie-vacances', qui: 'ines', cond: (e) => e.mois >= 16, delai: 40,
    texte: ['« Tu n’as pas pris de vacances depuis deux ans. Je t’ai réservé une semaine en Bretagne. Sans ordinateur. J’ai déjà prévenu le board. »', '"You haven\'t taken a holiday in two years. I booked you a week in Brittany. No laptop. I\'ve already told the board."'],
    options: [
      ['Partir', 'Go', (e) => bouger(e, { equipe: 6 })],
      ['Partir avec l’ordinateur caché dans la valise', 'Go with the laptop hidden in the suitcase', (e) => bouger(e, { produit: 2, equipe: -2 })],
    ],
  }),
  carte({
    id: 'vie-nom-salle', qui: 'cto', cond: (e) => e.mois >= 7, unique: true,
    texte: ['« Débat de deux heures en réunion d’équipe : comment nommer les salles de réunion ? Les planètes ? Les fromages ? Les échecs célèbres de la tech ? »', '"Two-hour debate in the team meeting: what to name the meeting rooms? Planets? Cheeses? Famous tech failures?"'],
    options: [
      ['Les fromages', 'Cheeses', (e) => bouger(e, { equipe: 3 })],
      ['Les échecs de la tech', 'Tech failures', (e) => bouger(e, { equipe: 2, investisseurs: -1 })],
    ],
  }),
  carte({
    id: 'vie-retour-ecole', qui: 'marche', cond: (e) => e.mois >= 15, unique: true,
    texte: ['Votre ancienne école vous demande de faire un discours aux étudiants sur “le succès”. Vous ne savez toujours pas si vous en êtes un.', 'Your old school asks you to give a speech to students about \'success\'. You still don\'t know whether you are one.'],
    options: [
      ['Parler de l’échec, honnêtement', 'Talk about failure, honestly', (e) => bouger(e, { equipe: 3 })],
      ['Faire le discours attendu', 'Give the expected speech', (e) => { bouger(e, { investisseurs: 2 }); e.mrr += 500; }],
    ],
  }),
];
