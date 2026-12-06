// Outils pour écrire des cartes bilingues de façon compacte.
// Une carte : carte({ id, qui, texte: [fr, en], options: [[fr, en, effet], …] , cond, poids, delai, unique })
// - texte peut être une fonction (e) => [fr, en] ;
// - options dans l'ordre gauche, (haut), droite ;
// - les {étiquettes} sont remplies par le vocabulaire du pays à l'affichage.
import { bouger, diluer, noter, programmer, present, voixDuBoard, runway, ajouterFile } from '../etat.js';
import { emettre, annuler, total } from '../captable.js';
import { L } from '../i18n.js';

const bilingue = (v) => {
  if (typeof v === 'function') return (e) => bilingue(v(e));
  if (Array.isArray(v)) return { fr: v[0], en: v[1] };
  return v;
};

export function carte({ texte, options = [], ...reste }) {
  return {
    ...reste,
    texte: bilingue(texte),
    options: options.map(([fr, en, effet, extra = {}]) => ({ label: typeof fr === 'function' ? (e) => ({ fr: fr(e), en: en(e) }) : { fr, en }, effet, ...extra })),
  };
}

// Une carte « suite » : jamais tirée au hasard, programmée par un choix.
export const suite = (c) => carte({ force: true, unique: true, ...c });

// Montants dans les deux langues.
export const kfr = (x) => (Math.abs(x) >= 1e6 ? `${(x / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} M€` : `${Math.round(x / 1000).toLocaleString('fr-FR')} k€`);
export const ken = (x) => (Math.abs(x) >= 1e6 ? `€${(x / 1e6).toLocaleString('en-GB', { maximumFractionDigits: 1 })}M` : `€${Math.round(x / 1000).toLocaleString('en-GB')}k`);

// Journal : une ligne bilingue.
export const note = (e, [tf, te], [xf, xe] = ['', ''], extra = {}) => noter(e, { type: 'evenement', titre: L(tf, te), texte: L(xf, xe), ...extra });
export const clause = (e, [tf, te], [xf, xe] = ['', ''], extra = {}) => noter(e, { type: 'clause', titre: L(tf, te), texte: L(xf, xe), ...extra });

// Programme une conséquence, avec le rappel du choix dans les deux langues.
export const ensuite = (e, id, delai, [fr, en]) => programmer(e, id, delai, L(fr, en));

// Émet des actions pour un nouveau détenteur, en expliquant la dilution.
export function donner(e, id, [nfr, nen], partCible, titre, texte, categorie = 'investisseur') {
  const T = total(e.table);
  diluer(e, emettre(e.table, { id, nom: L(nfr, nen), categorie, actions: (T * partCible) / (1 - partCible) }), { titre: L(...titre), texte: L(...texte) });
}
// Ajoute au pool d'options salariés.
export function pool(e, partCible, titre, texte) {
  const T = total(e.table);
  diluer(e, emettre(e.table, { id: 'esop', nom: '{pool}', categorie: 'esop', actions: (T * partCible) / (1 - partCible) }), { titre: L(...titre), texte: L(...texte) });
}
// Annule les actions d'un détenteur (rachat, départ).
export function retirer(e, id, titre, texte) {
  const d = e.table.find((x) => x.id === id);
  if (!d) return;
  diluer(e, annuler(e.table, id, d.actions), { titre: L(...titre), texte: L(...texte) });
}

// Une offre de rachat qui arrive tout de suite, avec la cascade et la négociation habituelles.
export function proposerRachat(e, prix, [fr, en], acquihire = false) {
  ajouterFile(e, { special: 'sortie', sortie: { prix: Math.max(300_000, Math.round(prix / 1e5) * 1e5), acheteur: e.langue === 'en' ? en : fr, acquihire } }, true);
}

// Coûts proportionnels à la taille de l'entreprise : une amende ne pèse pas pareil en garage et en Série B.
export const moisDeBurn = (e, n) => Math.round(e.burn * n);
export const payer = (e, n) => { e.tresorerie -= moisDeBurn(e, n); };
export const perdreMrr = (e, part) => { e.mrr *= 1 - part; };
export const gagnerMrr = (e, part) => { e.mrr *= 1 + part; };

// Conditions courantes.
export const secteur = (s) => (e) => e.secteur === s;
export const avecInvestisseurs = (e) => e.table.some((d) => d.pref);
export const etapeMin = (n) => (e) => e.etape >= n;
export const et = (...conds) => (e) => conds.every((c) => c(e));

export { bouger, present, voixDuBoard, runway, L };
