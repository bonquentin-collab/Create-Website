// Récit au défilement (« scrollytelling ») : une scène reste collée à l'écran pendant que le lecteur fait
// défiler la page ; la progression (0 → 1) pilote le dessin, et le texte avance d'étape en étape.
// Avec prefers-reduced-motion: reduce, rien n'est collé ni animé : l'état final s'affiche et toutes les
// étapes se lisent à la suite, comme un texte ordinaire.

import { h } from "./dom.js";

export const bornes = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Progression locale d'une phase [debut, fin] de la progression globale, adoucie. */
export const phase = (p, debut, fin) => adoucir(bornes((p - debut) / (fin - debut)));
export const adoucir = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const melanger = (a, b, t) => a + (b - a) * t;

export const mouvementReduit = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * @param {HTMLElement} racine élément qui reçoit le récit
 * @param {{ titre?:Node, visuel:Node, etapes:(string|Node)[], dessiner:(p:number, etape:number)=>void, apres?:Node[], longueur?:number }} config
 *   `longueur` : hauteur de défilement par étape, en hauteurs d'écran (0,9 par défaut).
 */
export function creerRecit(racine, { titre, visuel, etapes, dessiner, apres = [], longueur = 0.9 }) {
  const textes = etapes.map((e, i) => h("div", { class: "recit__etape", "data-i": i }, e));
  const scene = h("div", { class: "recit__scene" }, h("div", { class: "recit__visuel", "aria-hidden": "true" }, visuel), h("div", { class: "recit__textes" }, textes));
  const recit = h("div", { class: "recit" }, scene);
  racine.replaceChildren(...[titre, recit, ...apres].filter(Boolean));

  if (mouvementReduit()) {
    recit.classList.add("recit--statique");
    dessiner(1, etapes.length - 1);
    return;
  }

  recit.style.setProperty("--recit-longueur", String(etapes.length * longueur));
  let derniere = -1;
  let enAttente = false;
  const maj = () => {
    enAttente = false;
    const r = recit.getBoundingClientRect();
    const course = r.height - scene.offsetHeight;
    const haut = parseFloat(getComputedStyle(scene).top) || 0;
    const p = bornes((haut - r.top) / (course || 1));
    const etape = Math.min(etapes.length - 1, Math.floor(p * etapes.length));
    if (etape !== derniere) {
      textes.forEach((t, i) => t.toggleAttribute("data-active", i === etape));
      derniere = etape;
    }
    dessiner(p, etape);
  };
  const demander = () => {
    if (!enAttente) (enAttente = true), requestAnimationFrame(maj);
  };
  addEventListener("scroll", demander, { passive: true });
  addEventListener("resize", demander);
  maj();
  return { maj: demander };
}

// Hauteur de l'en-tête collant, pour coller les scènes juste dessous.
export function mesurerEntete() {
  const entete = document.querySelector(".entete");
  if (!entete) return;
  const poser = () => document.documentElement.style.setProperty("--haut-entete", `${entete.offsetHeight}px`);
  poser();
  new ResizeObserver(poser).observe(entete);
}
