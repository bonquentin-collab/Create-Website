// Récit au défilement de l'accroche : le mur de 500 carrés reste à l'écran pendant que trois étapes défilent
// (les 8 600 Md€ transmis, puis les 10 % les plus riches, puis les 50 % les moins riches).
// Aucun calcul à chaque image : un IntersectionObserver repère l'étape qui passe la ligne de lecture et les carrés
// changent de couleur par transition CSS. Mouvement réduit : rien ne change, les boutons de bascule restent.
import { flux, patrimoine } from "../donnees/sources.js";
import { nombre } from "./format.js";

const ETAPES = [
  {
    vue: "transmis",
    source: () => `Fondation Jean-Jaurès (2024), d'après le CAE ; BCE et Banque de France, ${patrimoine.periode}.`,
    texte: () => {
      const parCarre = Math.round(patrimoine.total / 500);
      const part = Math.round((100 * flux.total) / patrimoine.total);
      return `Chaque carré vaut 1/500 du patrimoine des ménages, soit environ ${nombre(parCarre)}\u00a0Md€. `
        + `<strong>Les ${nombre(Math.round(flux.total / 100) * 100)}\u00a0Md€ qui seront transmis d'ici 2040 en représentent l'équivalent de ${nombre(part)}\u00a0%.</strong>`;
    },
  },
  {
    vue: "d10",
    source: () => `World Inequality Database, ${patrimoine.wid.annee}.`,
    texte: () => `Ce patrimoine est très concentré : <strong>les 10 % les plus riches en détiennent ${nombre(patrimoine.wid.top10)}\u00a0%.</strong> `
      + "Ce sont eux qui transmettront la plus grande part.",
  },
  {
    vue: "b50",
    source: () => `World Inequality Database, ${patrimoine.wid.annee}.`,
    texte: () => `À l'autre bout, <strong>la moitié de la population n'en détient que ${nombre(patrimoine.wid.bas50, 1)}\u00a0%.</strong> `
      + "Comment taxer cette transmission, et que faire des recettes : c'est le choix que ce site vous propose de faire.",
  },
];

export function recitAccroche(racine, liste, afficher) {
  if (!racine || !liste || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  liste.innerHTML = ETAPES.map((e, i) => `<li class="pas-recit" data-vue="${e.vue}" data-rang="${i}"><div><p>${e.texte()}</p><p class="source">${e.source()}</p></div></li>`).join("");
  liste.hidden = false;
  racine.dataset.recit = "";
  afficher(ETAPES[0].vue);
  const etapes = [...liste.children];
  let active = -1;
  const activer = (i) => {
    if (i === active) return;
    active = i;
    etapes.forEach((e, j) => e.classList.toggle("active", j === i));
    afficher(ETAPES[Math.max(0, i)].vue);
  };

  // Ligne de lecture : au milieu de l'écran sur ordinateur ; sur téléphone, dans la zone laissée libre sous le mur.
  const etroit = matchMedia("(max-width: 820px)");
  let observateur;
  const observer = () => {
    observateur?.disconnect();
    const ligne = etroit.matches ? 72 : 55;
    observateur = new IntersectionObserver((entrees) => {
      for (const e of entrees) {
        const i = Number(e.target.dataset.rang);
        if (e.isIntersecting) activer(i);
        // En remontant au-dessus de la première étape, on revient à la première vue.
        else if (i === 0 && e.boundingClientRect.top > 0 && active === 0) activer(-1);
      }
    }, { rootMargin: `-${ligne}% 0px -${99 - ligne}% 0px` });
    etapes.forEach((e) => observateur.observe(e));
  };
  observer();
  etroit.addEventListener?.("change", observer);
}
