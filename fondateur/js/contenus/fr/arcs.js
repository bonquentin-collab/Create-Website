// Les histoires à embranchements de la version française, branchées sur la partie.
// Le texte est dans fondateur/histoires/*.ink ; ici, seulement quand elles commencent et ce que font leurs étiquettes.
import { carteHistoire } from '../../histoires.js';
import { HISTOIRES } from './histoires.js';
import { departInes } from './cartes.js';
import { diluer, feve, ajouterFile } from '../../etat.js';
import { ceder, total } from '../../captable.js';
import { genererSortie } from '../../moteur.js';
import cadreFr from '../../cadres/fr.js';

const ines = (e) => e.table.find((d) => d.id === 'ines');
const marco = (e) => e.table.find((d) => d.id.startsWith('ma-'));

export const ARCS = [
  carteHistoire({
    id: 'ines', qui: 'ines', titre: 'Inès et le partage du capital', poids: 1.2,
    debut: (e) => e.mois >= 14 && !!ines(e) && !e.drapeaux.inesPartie && !e.vus['ines-part'],
    continuer: (e) => !!ines(e) && !e.drapeaux.inesPartie,
    variables: (e) => ({ vesting: !!e.drapeaux.vesting, mois: e.mois }),
    effets: {
      ceder(e, pctTexte) {
        const vous = e.table.find((d) => d.id === 'vous');
        const n = Math.min(vous.actions, Math.round(total(e.table) * Number(pctTexte) / 100));
        diluer(e, ceder(e.table, 'vous', 'ines', 'Inès, cofondatrice', n), {
          titre: `Vous cédez ${pctTexte} % à Inès`,
          texte: `${n.toLocaleString('fr-FR')} de vos actions passent à Inès. Aucune action n'est créée : votre part baisse, celle d'Inès monte d'autant, celle des autres ne bouge pas.`,
        });
      },
      depart: (e) => departInes(e),
    },
  }, HISTOIRES.ines),
  carteHistoire({
    id: 'marco', qui: 'marcantoine', titre: 'Marc-Antoine veut sa liquidité', poids: 1.2,
    debut: (e) => e.mois >= 24 && !!marco(e) && !e.levee,
    continuer: (e) => !!marco(e) && !e.levee,
    variables: (e) => ({ drag: !!e.drapeaux.drag, mois: e.mois, controle_perdu: !feve(e) }),
    effets: {
      sortie: (e, _arg, rng) => ajouterFile(e, { special: 'sortie', sortie: genererSortie(e, cadreFr, rng) }, true),
    },
  }, HISTOIRES.marco),
];
