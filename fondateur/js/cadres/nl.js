// Cadre néerlandais : BV, converteerbare lening, certificats STAK, notaire, RVO, WBSO.
import { creerCadre } from './base.js';

export default creerCadre({
  id: 'nl',
  nom: { fr: 'Pays-Bas', en: 'Netherlands' },
  notaire: true, // émission d'actions de BV par acte notarié
  personnages: {
    cofondatrice: 'Sanne', cto: 'Daan', flatteur: 'Joost-Jan', surnomFlatteur: 'JJ', claire: 'Femke',
    angel: 'Henk', avocat: 'Mr. De Vries', agent: 'Fatima', corpo: 'Esther', croissance: 'Bram',
    cfo: 'Pieter', ami: 'Thijs',
  },
  termes: {
    fr: {
      warrants: 'warrants',
      pays: 'les Pays-Bas', forme: 'BV',
      convertible: 'converteerbare lening', stockOptions: 'certificats STAK', pool: 'Pool STAK (salariés)', pacte: 'aandeelhoudersovereenkomst',
      agence: 'RVO', aideInnovation: "un Innovatiekrediet de 150 k€ : un prêt qu'on ne rembourse qu'en cas de succès technique",
      remboursementAide: "la première échéance de l'Innovatiekrediet : 75 k€",
      statutRD: 'la WBSO', effetStatutRD: 'réduit les charges salariales de vos développeurs',
      regulateurDonnees: "l'Autoriteit Persoonsgegevens", autoriteConcurrence: "l'ACM", fisc: 'la Belastingdienst',
      cousinStable: 'chez Philips, avec un 13e mois et un vélo de fonction', avantages: 'un 13e mois, un vélo de fonction',
      paysExpansion: "l'Allemagne", villeExpansion: 'Berlin', villeExpansion2: 'Munich', langueExpansion: 'allemand',
      notaire: 'notaire (notaris)',
      noteConvertible: "Aux Pays-Bas, la converteerbare lening joue le rôle du SAFE : un prêt converti en actions à la levée suivante.",
      noteStockOptions: "Les salariés reçoivent souvent des certificats d'actions via une fondation (STAK) : ils touchent la valeur économique sans droit de vote. La dilution, elle, est bien réelle.",
    },
    en: {
      warrants: 'warrants',
      pays: 'the Netherlands', forme: 'BV',
      convertible: 'converteerbare lening', stockOptions: 'STAK certificates', pool: 'STAK pool (employees)', pacte: "shareholders' agreement (aandeelhoudersovereenkomst)",
      agence: 'RVO', aideInnovation: 'an Innovatiekrediet of €150k: a loan you only repay if the technology succeeds',
      remboursementAide: 'the first instalment of the Innovatiekrediet: €75k',
      statutRD: 'the WBSO', effetStatutRD: "cuts payroll taxes on your developers' salaries",
      regulateurDonnees: 'the Autoriteit Persoonsgegevens', autoriteConcurrence: 'the ACM', fisc: 'the Belastingdienst',
      cousinStable: 'at Philips with a 13th month and a lease bike', avantages: 'a 13th month and a lease bike',
      paysExpansion: 'Germany', villeExpansion: 'Berlin', villeExpansion2: 'Munich', langueExpansion: 'German',
      notaire: 'notary (notaris)',
      noteConvertible: 'In the Netherlands the converteerbare lening plays the role of the SAFE: a loan that converts into shares at the next round.',
      noteStockOptions: 'Employees often receive depositary receipts through a foundation (STAK): the economic value without voting rights. The dilution is very real.',
    },
  },
});
