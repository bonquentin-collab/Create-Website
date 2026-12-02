// Cadre italien : Srl (startup innovativa), SFP, stock option, notaire, Invitalia, credito d'imposta R&S.
import { creerCadre } from './base.js';

export default creerCadre({
  id: 'it',
  nom: { fr: 'Italie', en: 'Italy' },
  notaire: true, // aumento di capitale par acte notarié
  personnages: {
    cofondatrice: 'Giulia', cto: 'Matteo', flatteur: 'Gianmarco', surnomFlatteur: 'Gimmi', claire: 'Chiara',
    angel: 'Gianni', avocat: "l'avv. Bianchi", agent: 'Sara', corpo: 'Francesca', croissance: 'Roberto',
    cfo: 'Massimo', ami: 'Luca',
  },
  termes: {
    fr: {
      warrants: 'warrants',
      pays: "l'Italie", forme: 'Srl (startup innovativa)',
      convertible: 'SFP convertibles', stockOptions: 'stock option', pool: 'Pool de stock option (salariés)', pacte: 'patto parasociale',
      agence: 'Invitalia', aideInnovation: 'un financement Smart&Start de 150 k€ à taux zéro',
      remboursementAide: 'la première échéance du prêt Smart&Start : 75 k€',
      statutRD: "le crédit d'impôt R&S (credito d'imposta)", effetStatutRD: 'rembourse une partie de vos dépenses de recherche',
      regulateurDonnees: 'le Garante privacy', autoriteConcurrence: "l'AGCM", fisc: "l'Agenzia delle Entrate",
      cousinStable: 'à la banque, avec un CDI et son TFR', avantages: 'des buoni pasto, le TFR',
      paysExpansion: 'la France', villeExpansion: 'Paris', villeExpansion2: 'Lyon', langueExpansion: 'français',
      notaire: 'notaire (notaio)',
      noteConvertible: "En Italie, les SFP (strumenti finanziari partecipativi) servent souvent d'instrument convertible pour les premiers investisseurs.",
      noteStockOptions: "Les startup innovative bénéficient d'un régime fiscal favorable pour les stock option et le « work for equity ».",
    },
    en: {
      warrants: 'warrants',
      pays: 'Italy', forme: 'Srl (startup innovativa)',
      convertible: 'convertible SFP', stockOptions: 'stock options', pool: 'stock option pool (employees)', pacte: "shareholders' agreement (patto parasociale)",
      agence: 'Invitalia', aideInnovation: 'a Smart&Start zero-interest loan of €150k',
      remboursementAide: 'the first instalment of the Smart&Start loan: €75k',
      statutRD: "the R&D tax credit (credito d'imposta)", effetStatutRD: 'refunds part of your research spending',
      regulateurDonnees: 'the Garante privacy', autoriteConcurrence: 'the AGCM', fisc: "the Agenzia delle Entrate",
      cousinStable: 'at the bank with a permanent contract and his TFR', avantages: 'buoni pasto meal vouchers and the TFR',
      paysExpansion: 'France', villeExpansion: 'Paris', villeExpansion2: 'Lyon', langueExpansion: 'French',
      notaire: 'notary (notaio)',
      noteConvertible: 'In Italy, SFP (strumenti finanziari partecipativi) are often used as a convertible instrument for early investors.',
      noteStockOptions: 'Innovative startups (startup innovative) enjoy favourable tax treatment for stock options and "work for equity".',
    },
  },
});
