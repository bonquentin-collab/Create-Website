// Cadre français : SAS, BSA AIR, BSPCE, Bpifrance, JEI, CNIL.
import { creerCadre } from './base.js';

export default creerCadre({
  id: 'fr',
  nom: { fr: 'France', en: 'France' },
  notaire: null, // pas de notaire pour une levée en SAS
  personnages: {
    cofondatrice: 'Inès', cto: 'Théo', flatteur: 'Marc-Antoine', surnomFlatteur: 'Marco', claire: 'Claire',
    angel: 'Gérard', avocat: 'Maître Jean-Pierre', agent: 'Nadia', corpo: 'Sophie', croissance: 'Bertrand',
    cfo: 'Hugues', ami: 'Julien',
  },
  termes: {
    fr: {
      warrants: 'BSA',
      pays: 'la France', forme: 'SAS',
      convertible: 'BSA AIR', stockOptions: 'BSPCE', pool: 'Pool BSPCE (salariés)', pacte: "pacte d'associés",
      agence: 'Bpifrance', aideInnovation: "une aide à l'innovation : 150 k€, moitié subvention, moitié avance remboursable",
      remboursementAide: "la première échéance de l'avance remboursable : 75 k€",
      statutRD: 'le statut de Jeune entreprise innovante (JEI)', effetStatutRD: 'réduit vos charges sociales sur la R&D',
      regulateurDonnees: 'la CNIL', autoriteConcurrence: "l'Autorité de la concurrence", fisc: "l'administration fiscale",
      cousinStable: 'chez EDF et il a des RTT', avantages: 'des tickets resto, une mutuelle',
      paysExpansion: "l'Allemagne", villeExpansion: 'Berlin', villeExpansion2: 'Munich', langueExpansion: 'allemand',
      noteConvertible: "En France, c'est l'équivalent du SAFE américain, très utilisé par les business angels.",
      noteStockOptions: "Les BSPCE sont réservés aux sociétés de moins de 15 ans ; fiscalement avantageux pour les salariés.",
    },
    en: {
      warrants: 'BSA warrants',
      pays: 'France', forme: 'SAS',
      convertible: 'BSA AIR', stockOptions: 'BSPCE', pool: 'BSPCE pool (employees)', pacte: "shareholders' agreement (pacte d'associés)",
      agence: 'Bpifrance', aideInnovation: 'an innovation grant: €150k, half subsidy, half repayable advance',
      remboursementAide: 'the first instalment of the repayable advance: €75k',
      statutRD: 'the Young Innovative Company status (JEI)', effetStatutRD: 'cuts your social charges on R&D salaries',
      regulateurDonnees: 'the CNIL', autoriteConcurrence: 'the French competition authority', fisc: 'the tax authorities',
      cousinStable: 'at EDF with his 35-hour week', avantages: 'meal vouchers and a health plan',
      paysExpansion: 'Germany', villeExpansion: 'Berlin', villeExpansion2: 'Munich', langueExpansion: 'German',
      noteConvertible: "The BSA AIR is France's version of the American SAFE, widely used by business angels.",
      noteStockOptions: 'BSPCE are reserved for companies under 15 years old and are tax-efficient for employees.',
    },
  },
});
