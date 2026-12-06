// Ce qui est commun à tous les cadres nationaux. Chaque pays complète ou remplace ces valeurs.

export const ETAPES = {
  fr: ['Pré-seed', 'Seed', 'Série A', 'Série B', 'Série C'],
  en: ['Pre-seed', 'Seed', 'Series A', 'Series B', 'Series C'],
};

export const USAGES = {
  vesting: { duree: 48, cliff: 12 },
  convertible: { decote: 0.2 },
  poolBspce: { seed: 0.1, serieA: 0.12 },
};

// Fabrique un cadre : les personnages (mêmes noms dans les deux langues) sont fusionnés dans les termes.
export function creerCadre({ id, nom, devise = 'EUR', notaire = null, personnages, termes, usages = {} }) {
  const p = {
    ...personnages,
    // Noms de fonds et de sociétés fictifs, construits à partir des personnages.
    fondsFlatteur: `${personnages.flatteur} Capital`,
    clubAngels: { fr: `Club des angels de ${personnages.angel}`, en: `${personnages.angel}'s angel club` },
    angels: `${personnages.angel} & co`,
  };
  const fusion = (langue) => {
    const t = { ...termes[langue] };
    for (const [k, v] of Object.entries(p)) t[k] = typeof v === 'object' ? v[langue] : v;
    return t;
  };
  return {
    id, nom, devise, notaire,
    termes: { fr: fusion('fr'), en: fusion('en') },
    usages: { ...USAGES, ...usages },
    etapes: ETAPES,
    noms: {
      fondsPropre: 'Granit Ventures',
      fondsFlatteur: p.fondsFlatteur,
      corporate: 'Hexaflow Ventures',
      fondsCroissance: 'Altitude Growth',
      clubAngels: p.clubAngels,
      angels: p.angels,
      acheteurs: ['Hexaflow', 'Orbis Systems', 'Quadrant', 'Nordline', 'Celsius Group'],
    },
  };
}
