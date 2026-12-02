// Cadre espagnol : SL, préstamo convertible, stock options (Ley de Startups), notaire, ENISA, déductions I+D.
import { creerCadre } from './base.js';

export default creerCadre({
  id: 'es',
  nom: { fr: 'Espagne', en: 'Spain' },
  notaire: true, // ampliación de capital par escritura notariale
  personnages: {
    cofondatrice: 'Lucía', cto: 'Pablo', flatteur: 'Álvaro', surnomFlatteur: 'Varo', claire: 'Carmen',
    angel: 'Paco', avocat: 'Don Ignacio', agent: 'Nuria', corpo: 'Elena', croissance: 'Jaime',
    cfo: 'Borja', ami: 'Javi',
  },
  termes: {
    fr: {
      warrants: 'warrants',
      pays: "l'Espagne", forme: 'SL',
      convertible: 'préstamo convertible', stockOptions: 'stock options', pool: 'Pool de stock options (salariés)', pacte: 'pacto de socios',
      agence: 'ENISA', aideInnovation: 'un prêt participatif ENISA de 150 k€, sans garantie personnelle',
      remboursementAide: 'la première échéance du prêt ENISA : 75 k€',
      statutRD: 'la déduction fiscale I+D', effetStatutRD: 'réduit votre impôt sur les dépenses de R&D',
      regulateurDonnees: "l'AEPD", autoriteConcurrence: 'la CNMC', fisc: "l'Agencia Tributaria",
      cousinStable: 'chez Telefónica, avec ses quatorze mois de salaire', avantages: 'des tickets restaurant, une mutuelle privée',
      paysExpansion: 'le Portugal', villeExpansion: 'Lisbonne', villeExpansion2: 'Porto', langueExpansion: 'portugais',
      notaire: 'notaire (notario)',
      noteConvertible: "En Espagne, les business angels utilisent souvent le préstamo convertible : un prêt converti en parts à la levée suivante.",
      noteStockOptions: "La Ley de Startups de 2022 a rendu les stock options moins taxées pour les salariés ; beaucoup de startups utilisaient avant des phantom shares.",
    },
    en: {
      warrants: 'warrants',
      pays: 'Spain', forme: 'SL',
      convertible: 'préstamo convertible', stockOptions: 'stock options', pool: 'stock option pool (employees)', pacte: "shareholders' agreement (pacto de socios)",
      agence: 'ENISA', aideInnovation: 'an ENISA participative loan of €150k, with no personal guarantee',
      remboursementAide: 'the first instalment of the ENISA loan: €75k',
      statutRD: 'the I+D tax deduction', effetStatutRD: 'cuts your corporate tax on R&D spending',
      regulateurDonnees: 'the AEPD', autoriteConcurrence: 'the CNMC', fisc: 'the Agencia Tributaria',
      cousinStable: 'at Telefónica with fourteen salary payments a year', avantages: 'meal vouchers and private health insurance',
      paysExpansion: 'Portugal', villeExpansion: 'Lisbon', villeExpansion2: 'Porto', langueExpansion: 'Portuguese',
      notaire: 'notary (notario)',
      noteConvertible: 'Spanish business angels often use a préstamo convertible: a loan that converts into shares at the next round.',
      noteStockOptions: "Spain's 2022 Startup Law made stock options cheaper to tax for employees; many startups used phantom shares before.",
    },
  },
});
