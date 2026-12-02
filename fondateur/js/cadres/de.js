// Cadre allemand : GmbH, Wandeldarlehen, VSOP, notaire obligatoire, KfW, Forschungszulage.
import { creerCadre } from './base.js';

export default creerCadre({
  id: 'de',
  nom: { fr: 'Allemagne', en: 'Germany' },
  notaire: true, // toute augmentation de capital d'une GmbH passe devant un notaire
  personnages: {
    cofondatrice: 'Lena', cto: 'Jonas', flatteur: 'Maximilian', surnomFlatteur: 'Max', claire: 'Katrin',
    angel: 'Klaus', avocat: 'Dr. Hartmann', agent: 'Aylin', corpo: 'Sabine', croissance: 'Bernd',
    cfo: 'Holger', ami: 'Felix',
  },
  termes: {
    fr: {
      warrants: 'warrants',
      pays: "l'Allemagne", forme: 'GmbH',
      convertible: 'Wandeldarlehen', stockOptions: 'VSOP', pool: 'Pool VSOP (salariés)', pacte: 'Gesellschaftervereinbarung',
      agence: 'la KfW', aideInnovation: 'un prêt ERP de la KfW : 150 k€ à taux bonifié, avec deux ans de différé',
      remboursementAide: 'la première échéance du prêt KfW : 75 k€',
      statutRD: 'la Forschungszulage', effetStatutRD: "rembourse une partie de vos salaires de R&D en crédit d'impôt",
      regulateurDonnees: "l'autorité de protection des données du Land", autoriteConcurrence: 'le Bundeskartellamt', fisc: 'le Finanzamt',
      cousinStable: "chez Siemens, avec 30 jours de congés et une retraite d'entreprise", avantages: "un Jobticket, une retraite d'entreprise",
      paysExpansion: 'la France', villeExpansion: 'Paris', villeExpansion2: 'Lyon', langueExpansion: 'français',
      notaire: 'notaire (Notar)',
      noteConvertible: "En Allemagne, les business angels prêtent souvent par Wandeldarlehen : un prêt converti en parts sociales à la levée suivante, avec décote et plafond.",
      noteStockOptions: "Les VSOP sont des parts virtuelles : pas de vraies parts (tout transfert de parts de GmbH exige un notaire), mais un droit sur le prix de vente. À la sortie, elles diluent tout autant.",
    },
    en: {
      warrants: 'warrants',
      pays: 'Germany', forme: 'GmbH',
      convertible: 'Wandeldarlehen', stockOptions: 'VSOP', pool: 'VSOP pool (employees)', pacte: "shareholders' agreement (Gesellschaftervereinbarung)",
      agence: 'KfW', aideInnovation: 'a KfW ERP loan: €150k at a subsidised rate, with two years before repayments start',
      remboursementAide: 'the first instalment of the KfW loan: €75k',
      statutRD: 'the Forschungszulage', effetStatutRD: 'refunds part of your R&D salaries as a tax credit',
      regulateurDonnees: "your state's data protection authority", autoriteConcurrence: 'the Bundeskartellamt', fisc: 'the Finanzamt',
      cousinStable: 'at Siemens with 30 days of holiday and a company pension', avantages: 'a Jobticket and a company pension',
      paysExpansion: 'France', villeExpansion: 'Paris', villeExpansion2: 'Lyon', langueExpansion: 'French',
      notaire: 'notary (Notar)',
      noteConvertible: 'German business angels often invest through a Wandeldarlehen: a loan that converts into shares at the next round, with a discount and a cap.',
      noteStockOptions: 'VSOPs are virtual shares: no real equity (any transfer of GmbH shares needs a notary), just a right to part of the sale price. At exit, they dilute just the same.',
    },
  },
});
