// État d'une partie et petits outils utilisés par les règles et par les cartes.
import { creerTable, part, total } from './captable.js';

export const clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));

export const SECTEURS = ['saas', 'deeptech', 'defense'];
export const EQUIPES = ['duo', 'solo', 'trio', 'dormant', 'agence'];
export const DEPARTS = ['garage', 'pilote', 'subvention', 'spinoff', 'exgroupe', 'lovemoney'];

const VOUS = { id: 'vous', nom: { fr: 'Vous', en: 'You' }, categorie: 'fondateur' };
const INES = { id: 'ines', nom: { fr: '{cofondatrice}, cofondatrice', en: '{cofondatrice}, co-founder' }, categorie: 'fondateur' };

// L'équipe fondatrice : qui détient quoi au premier jour.
const TABLES = {
  duo: () => [{ ...VOUS, actions: 600_000 }, { ...INES, actions: 400_000 }],
  solo: () => [{ ...VOUS, actions: 1_000_000 }],
  trio: () => [{ ...VOUS, actions: 450_000 }, { ...INES, actions: 330_000 }, { id: 'theo', nom: { fr: '{cto}, cofondateur', en: '{cto}, co-founder' }, categorie: 'fondateur', actions: 220_000 }],
  dormant: () => [{ ...VOUS, actions: 550_000 }, { ...INES, actions: 300_000 }, { id: 'dormant', nom: { fr: '{dormant}, associé parti', en: '{dormant}, departed partner' }, categorie: 'fondateur', actions: 150_000 }],
  agence: () => [{ ...VOUS, actions: 800_000 }, { id: 'agence', nom: { fr: "CodeFactory (agence payée en parts)", en: 'CodeFactory (agency paid in equity)' }, categorie: 'investisseur', actions: 200_000 }],
};

// La situation de départ : trésorerie, revenus, dépenses, et parfois un actionnaire de plus.
const SITUATIONS = {
  garage: { tresorerie: 60_000, mrr: 0, burn: 8_000 },
  pilote: { tresorerie: 90_000, mrr: 6_000, burn: 19_000 },
  subvention: { tresorerie: 210_000, mrr: 0, burn: 21_000 },
  spinoff: { tresorerie: 150_000, mrr: 0, burn: 20_000, actionnaire: { id: 'labo', nom: { fr: '{tto} (spin-off)', en: '{tto} (spin-off)' }, categorie: 'investisseur', part: 0.08 } },
  exgroupe: { tresorerie: 170_000, mrr: 2_500, burn: 24_000, equipe: 8 },
  lovemoney: { tresorerie: 100_000, mrr: 1_500, burn: 17_000, actionnaire: { id: 'famille', nom: { fr: 'Votre famille (love money)', en: 'Your family (love money)' }, categorie: 'investisseur', part: 0.06 } },
};

// Tire un départ au hasard ; le secteur peut être imposé par le joueur.
export function tirerDepart(rng = Math.random, secteur = null) {
  const pioche = (l) => l[Math.floor(rng() * l.length)];
  const s = SECTEURS.includes(secteur) ? secteur : pioche(SECTEURS);
  // Un spin-off de laboratoire est surtout deeptech ou défense ; un client pilote, surtout SaaS ou défense.
  const departs = s === 'saas' ? DEPARTS.filter((d) => d !== 'spinoff') : s === 'deeptech' ? DEPARTS.filter((d) => d !== 'pilote') : DEPARTS;
  return { secteur: s, equipe: pioche(EQUIPES), depart: pioche(departs) };
}

// langue : 'fr' ou 'en' ; pays : un cadre national ('fr', 'de', 'nl', 'es', 'it').
export function nouvellePartie({ langue = 'fr', pays = 'fr', secteur = 'saas', equipe = 'duo', depart = 'pilote' } = {}) {
  const sit = SITUATIONS[depart] ?? SITUATIONS.pilote;
  const lignes = (TABLES[equipe] ?? TABLES.duo)();
  if (sit.actionnaire) {
    const T = lignes.reduce((t, d) => t + d.actions, 0);
    lignes.push({ ...sit.actionnaire, actions: Math.round((T * sit.actionnaire.part) / (1 - sit.actionnaire.part)) });
  }
  const fondateurs = lignes.filter((d) => d.categorie === 'fondateur' && d.id !== 'dormant').length;
  const table = creerTable(lignes);
  return {
    langue,
    pays,
    secteur,
    equipe,
    depart,
    mois: 0,
    tresorerie: sit.tresorerie,
    burn: sit.burn,
    mrr: secteur === 'deeptech' ? 0 : sit.mrr,
    croissanceBonus: 0,
    marche: 1,
    jauges: { equipe: 60 + (sit.equipe ?? 0), produit: secteur === 'deeptech' ? 35 : 45, investisseurs: 55 },
    etape: 0,
    table,
    notes: [],
    dette: null,
    board: { fondateurs: Math.min(2, fondateurs), investisseurs: 0, independants: 0 },
    drapeaux: {},
    vus: {},
    file: [],
    suites: [], // cartes programmées par un choix : { id, mois, cause }
    journal: [],
    historique: [{ mois: 0, part: part(table, 'vous') }],
    levee: null,
    derniere: null,
    moisDerniereLevee: 0,
    encaisse: 0,
    fin: null,
  };
}

export const partVous = (e) => part(e.table, 'vous');

// Après une levée, on compte au rythme de dépenses prévu (les recrutements arrivent), pas à celui d'avant.
export function runway(e) {
  const net = Math.max(e.burn, e.burnCible ?? 0) + (e.dette?.mensualite ?? 0) - e.mrr;
  return net > 0 ? Math.max(0, e.tresorerie) / net : 99;
}

// Les quatre jauges affichées, de 0 à 100. La trésorerie se lit en mois de runway (18 mois = plein).
export function jauges(e) {
  return {
    tresorerie: e.tresorerie < 0 ? 0 : clamp((runway(e) / 18) * 100),
    equipe: e.jauges.equipe,
    produit: e.jauges.produit,
    investisseurs: e.jauges.investisseurs,
  };
}

export function bouger(e, deltas) {
  for (const [k, v] of Object.entries(deltas)) e.jauges[k] = clamp(e.jauges[k] + v);
}

// Qui a la fève : vous gardez le contrôle tant que les investisseurs n'ont pas plus de sièges que les fondateurs.
export function feve(e) {
  const { fondateurs, investisseurs, independants } = e.board;
  if (investisseurs > fondateurs + independants) return 'investisseurs';
  if (investisseurs > fondateurs) return 'investisseurs';
  if (investisseurs === fondateurs && independants > 0) return 'partage';
  return 'vous';
}

export function noter(e, entree) {
  e.journal.push({ mois: e.mois, ...entree });
}

// Remplace la table et garde la trace de la variation de votre part, avec son explication.
export function diluer(e, table, { titre, texte, calcul = null, cachee = false }) {
  const avant = partVous(e);
  e.table = table;
  const apres = partVous(e);
  noter(e, { type: 'dilution', titre, texte, avant, apres, calcul, cachee });
  return { avant, apres };
}

// Programme une carte « suite » : elle reviendra dans `delai` mois, en rappelant le choix qui l'a causée.
export function programmer(e, id, delai, cause = null) {
  if (e.suites.some((x) => x.id === id) || e.vus[id] !== undefined) return;
  e.suites.push({ id, mois: e.mois + delai, cause });
}

// Le fonds qui parle au nom du board : celui qui a mené la dernière levée.
export const voixDuBoard = (e) => e.derniere?.perso ?? 'claire';
// Un fonds donné est-il au capital ? (préfixe de son identifiant : 'ma-', 'granit-', 'corpo-', 'altitude-', 'angels-')
export const investi = (e, prefixe) => e.table.some((d) => d.id.startsWith(prefixe));
// Un détenteur est-il (encore) au capital ? (« ines », « theo », « dormant »…)
export const present = (e, id) => e.table.some((d) => d.id === id && d.actions > 0);

export const ajouterFile = (e, carte, enTete = false) => (enTete ? e.file.unshift(carte) : e.file.push(carte));

export const actionsTotales = (e) => total(e.table);
