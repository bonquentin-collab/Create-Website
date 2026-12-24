// Les chiffres du jeu, à un seul endroit. Le moteur calcule avec eux et les cartes les écrivent dans leurs textes :
// changer un nombre ici change à la fois la règle et la phrase qui l'annonce (principe des règles en données
// d'Unciv). tests/fondateur-regles.test.mjs vérifie que chaque effet annoncé est bien celui qui se produit.

export const REGLES = {
  // Ce qui multiplie la valorisation proposée par les fonds.
  valorisation: {
    capitalMort: 0.75, // un cofondateur parti avec toutes ses actions
    ia: 1.15, // « AI-powered » sur le site
    us: 1.25, // holding au Delaware
    decoteConnue: 0.9, // un fonds a revendu ses parts avec décote
  },
  vesting: { annees: 4, cliffAns: 1 },
  bsaAir: {
    montant: 200_000, decote: 0.2, plafond: 2e6,
    // Contre-proposition : plafond plus haut, moins d'argent, une chance sur deux.
    nego: { montant: 150_000, plafond: 4e6, chance: 0.5 },
  },
  poolRecharge: 0.05,
  vpSales: { salaireAn: 180_000, bspce: 0.02 },
  bpi: 150_000,
  ventureDebt: { partDerniereLevee: 0.4, max: 2e6, mois: 36, cout: 1.12, bsa: 0.01 },
  secondaire: { part: 0.1, prix: 0.8 },
  crowdfunding: { montant: 300_000, valo: 4e6, actionnaires: 600 },
  crise: { valorisations: 0.4, coupeBurn: 0.3 },
  couperBurn: 0.25,
  prix: { hausse: 0.3, chance: 0.6, mrrSucces: 1.2, mrrEchec: 0.9 },
};

// Écritures françaises des nombres pour les textes des cartes.
export const pc = (x) => `${Math.round(x * 1000) / 10} %`.replace('.', ',');
export const me = (x) => `${String(x / 1e6).replace('.', ',')} M€`;
export const ke = (x) => `${Math.round(x / 1000).toLocaleString('fr-FR')} k€`;
