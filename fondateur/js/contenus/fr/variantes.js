// Répliques qui changent d'une partie à l'autre. Une petite grammaire dans l'esprit de tracery (Apache 2.0),
// écrite ici en quelques lignes : « #symbole# » est remplacé par l'une de ses formes, au hasard.
// Le hasard vient de la graine de la partie, de la carte et du mois : il ne touche pas au hasard du jeu, et une
// partie rejouée (reprise, défi) garde exactement les mêmes phrases.

function hacher(texte) {
  let h = 2166136261;
  for (let i = 0; i < texte.length; i++) h = Math.imul(h ^ texte.charCodeAt(i), 16777619);
  return h >>> 0;
}
function alea(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function developper(regle, grammaire, hasard, profondeur = 0) {
  if (profondeur > 8) return regle;
  return regle.replace(/#([a-zA-Zé]+)#/g, (tout, nom) => {
    const formes = grammaire[nom];
    if (!formes) return tout;
    return developper(formes[Math.floor(hasard() * formes.length)], grammaire, hasard, profondeur + 1);
  });
}

// Le texte d'une carte : on tire l'une des origines, puis on développe ses symboles.
export function varier(e, cle, grammaire) {
  const hasard = alea(hacher(`${e.graine ?? 0}:${cle}:${e.mois}`));
  return developper('#origine#', grammaire, hasard);
}

// ───────── Les grammaires ─────────

export const G = {
  // Les accroches des fonds sur leur term sheet.
  propre: {
    origine: ['« #lu# Voici une offre standard, sans surprise. #annexes# »', '« #lu# Notre offre est classique : préférence simple, pas de piège. #annexes# »'],
    lu: ["J'ai lu vos chiffres deux fois.", "J'ai relu votre modèle, cohorte par cohorte.", 'Vos chiffres tiennent, je les ai refaits moi-même.'],
    annexes: ['Je préfère vous prévenir : je lis aussi les annexes.', 'Lisez les annexes : il n’y a rien dedans, et c’est voulu.', 'Prenez le temps de faire relire, je ne suis pas pressée.'],
  },
  flatteur: {
    origine: ['« #compliment# #valo# #presse# »', '« #compliment# #presse# #valo# »'],
    compliment: ['Franchement ? Tu es le meilleur fondateur que j’ai vu cette année.', 'Je l’ai dit à mes associés : toi, tu as le truc.', 'J’ai vu mille pitchs. Le tien m’a donné des frissons.', 'Tu me rappelles moi, en plus jeune. En plus doué, même.'],
    valo: ['La valo, c’est la meilleure du marché, crois-moi.', 'Personne ne te fera une valo pareille, personne.', 'Regarde la valo, juste la valo. Le reste, c’est du juridique.'],
    presse: ['On signe ce soir et je t’invite à dîner.', 'Il faut signer avant vendredi, j’ai un comité.', 'Signe, et on parle des détails après, entre amis.', 'Mon avocat a déjà tout rédigé, tu n’as qu’à parapher.'],
  },
  corporate: {
    origine: ['« #croit# #apporte# #preemption# »'],
    croit: ['Notre groupe croit énormément en vous.', 'Notre direction générale a adoré votre démonstration.', 'Vous êtes exactement ce que notre feuille de route attendait.'],
    apporte: ['Nous apportons de l’argent et des synergies.', 'Avec nous, vous aurez nos clients, nos usines et notre marque.', 'Nos équipes ont déjà hâte de travailler avec les vôtres.'],
    preemption: ['Le droit de préemption ? Une simple formalité.', 'Le droit de préemption, c’est juste pour être informés, rien de plus.', 'La clause de préemption est standard chez nous, personne ne la lit.'],
  },
  croissance: {
    origine: ['« #scale# #prefs# »'],
    scale: ['On aime les boîtes qui scalent.', 'On ne finance que des fusées. Vous en êtes une.', 'Votre courbe nous plaît. On veut la rendre verticale.'],
    prefs: ['Notre préférence est un peu participative, mais plafonnée : c’est très standard chez nous.', 'La préférence participative est plafonnée, rassurez-vous. C’est notre modèle depuis toujours.'],
  },
  mieux: { origine: ['« Bon. J’ai parlé à mes associés. On peut faire un geste. »', '« Vous êtes dur en affaires. On a revu notre copie. »', '« D’accord, on améliore. Mais c’est vraiment notre dernier geste. »'] },
  pareil: { origine: ['« C’est notre dernière offre. À prendre ou à laisser. »', '« On ne bougera plus. Le comité a tranché. »', '« Mes associés ont dit non. C’est cette offre ou rien. »'] },

  // Les cartes qui reviennent le plus souvent (voir EQUILIBRE.md).
  pub: {
    origine: ['« #idee# #mais# »'],
    idee: ['Si on double le budget d’acquisition payante, les courbes montent.', 'Doublons la publicité : 12 k€ de plus par mois, et les inscriptions vont exploser.', 'Doublons la publicité avec un influenceur. Il a 800 000 abonnés, dont certains réels.'],
    mais: ['Le coût par client montera aussi, mais personne ne regarde ce chiffre.', 'Ce qu’ils feront ensuite, on verra.', 'On mesurera le retour sur investissement plus tard. Ou jamais.'],
  },
  detteTechnique: {
    origine: ['« #image# #delai# »'],
    image: ['Le code ressemble à un plat de spaghetti que quelqu’un aurait renversé.', 'Chaque nouvelle fonctionnalité en casse deux anciennes.', 'Le serveur tient avec du scotch et des prières.', 'Personne n’ose plus toucher au module de facturation.'],
    delai: ['Il me faut trois mois pour tout refaire.', 'Laisse-moi trois mois sans nouvelle fonctionnalité et je répare tout.', 'Trois mois de refonte, et après, promis, on accélère.'],
  },
  devGafam: {
    origine: ['« #qui# a une offre #ou# : #quoi#. »'],
    qui: ['Ta meilleure développeuse', 'Notre lead back-end', 'La seule personne qui comprend la base de données'],
    ou: ['d’un géant américain', 'd’une banque d’affaires', 'd’un concurrent qui vient de lever 50 M€'],
    quoi: ['+40 % de salaire et un toboggan dans les bureaux', '+40 % de salaire et un chef cuisinier', '+40 % de salaire et le télétravail depuis Lisbonne'],
  },
  burnout: {
    origine: ['« #mine# #comparaison# »'],
    mine: ['Tu as une petite voix.', 'Je t’entends taper sur ton clavier pendant qu’on parle.', 'Tu m’as rappelée à minuit, mardi.', 'Ta voix est bizarre au téléphone.'],
    comparaison: ['Tu dors combien d’heures ? Ton cousin, lui, est chez EDF et il a des RTT.', 'Ta sœur, elle, part en vacances trois fois par an.', 'Ton père dit que tu devrais te reposer. Il ne dit jamais rien, ton père.'],
  },
  churn: {
    origine: ['#client# résilie. #raison#'],
    client: ['Votre troisième plus gros client', 'Un client historique, là depuis le premier jour,', 'Le client qui figurait sur votre slide de références'],
    raison: ['Il trouve un concurrent « plus simple ».', 'Son nouveau directeur des achats « rationalise les outils ».', 'Il a « tout refait en interne », avec un tableur.'],
  },
  grandCompte: {
    origine: ['« Notre groupe veut signer 300 k€ par an. #mais# »'],
    mais: ['Il nous faut juste six fonctionnalités sur mesure, et nous payons à 120 jours, comme toujours.', 'Juste un petit cahier des charges de 140 pages, et un paiement à 120 jours.', 'Il suffit de passer notre référencement fournisseur : neuf mois environ, paiement à 120 jours.'],
  },
};
