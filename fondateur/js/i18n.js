// Langue et vocabulaire local. Deux notions séparées :
// - la langue du joueur (fr, en) : choisit le texte ;
// - le pays (cadre juridique) : remplit les étiquettes {convertible}, {stockOptions}, {agence}… avec le vocabulaire local.
import { cadre } from './cadres/index.js';

export const LANGUES = { fr: 'Français', en: 'English' };

// Un texte dans les deux langues. Stocké tel quel dans l'état (journal, noms), résolu à l'affichage.
export const L = (fr, en) => ({ fr, en });

const estBilingue = (v) => v && typeof v === 'object' && !Array.isArray(v) && 'fr' in v;

// Remplace {cle} par le vocabulaire du pays, dans la langue du joueur. Les clés inconnues restent visibles.
export function gabarit(texte, langue, pays) {
  if (typeof texte !== 'string') return texte;
  const termes = cadre(pays).termes[langue] ?? cadre(pays).termes.fr;
  return texte.replace(/\{([a-zA-Z]+)\}/g, (m, cle) => (cle in termes ? termes[cle] : m));
}

// Résout une valeur affichable : fonction de l'état, texte bilingue, puis vocabulaire local.
export function loc(e, v) {
  let x = typeof v === 'function' ? v(e) : v;
  if (estBilingue(x)) x = x[e.langue] ?? x.fr;
  return gabarit(x ?? '', e.langue, e.pays);
}

// Choisit la valeur selon la langue, sans résoudre les étiquettes (utile pour composer des textes).
export const selon = (e, fr, en) => (e.langue === 'en' ? en : fr);
