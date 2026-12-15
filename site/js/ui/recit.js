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

/** N'écrit un attribut ou un style que s'il change : le navigateur n'a alors rien à refaire. */
export const attr = (el, nom, valeur) => {
  if (el.getAttribute(nom) !== valeur) el.setAttribute(nom, valeur);
};
export const style = (el, prop, valeur) => {
  if (el.style[prop] !== valeur) el.style[prop] = valeur;
};
export const texte = (el, valeur) => {
  if (el.textContent !== valeur) el.textContent = valeur;
};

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

  // Géométrie mesurée une fois (et à chaque changement de taille), jamais pendant le défilement :
  // la progression se déduit alors de scrollY seul, sans forcer le navigateur à recalculer la page.
  let debut = 0;
  let course = 1;
  const mesurer = () => {
    const haut = parseFloat(getComputedStyle(scene).top) || 0;
    debut = recit.getBoundingClientRect().top + scrollY - haut;
    course = Math.max(1, recit.offsetHeight - scene.offsetHeight);
  };

  // Le dessin ne saute pas d'un cran de molette à l'autre : la progression affichée rejoint la
  // progression réelle en douceur (demi-vie d'environ 60 ms), image par image.
  const DEMI_VIE = 60;
  let cible = 0;
  let affichee = -1;
  let precedente = 0;
  let enCours = false;
  let derniere = -1;
  const afficher = (p) => {
    const etape = Math.min(etapes.length - 1, Math.floor(p * etapes.length));
    if (etape !== derniere) {
      textes.forEach((t, i) => t.toggleAttribute("data-active", i === etape));
      derniere = etape;
    }
    dessiner(p, etape);
  };
  const image = (t) => {
    const dt = Math.min(64, t - precedente);
    precedente = t;
    const k = affichee < 0 ? 1 : 1 - 2 ** (-dt / DEMI_VIE);
    affichee = Math.abs(cible - affichee) < 0.0008 ? cible : affichee + (cible - affichee) * k;
    afficher(affichee);
    if (affichee !== cible) requestAnimationFrame(image);
    else enCours = false;
  };
  const suivre = () => {
    cible = bornes((scrollY - debut) / course);
    if (!enCours && cible !== affichee) {
      enCours = true;
      precedente = performance.now();
      requestAnimationFrame(image);
    }
  };

  // On n'écoute le défilement que lorsque le récit est proche de l'écran.
  let visible = false;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) suivre();
  }, { rootMargin: "50% 0px" }).observe(recit);
  addEventListener("scroll", () => visible && suivre(), { passive: true });
  // Le contenu au-dessus du récit (polices, autres modules) peut changer de hauteur : on remesure.
  const taille = new ResizeObserver(() => (mesurer(), suivre()));
  taille.observe(recit);
  taille.observe(document.body);
  addEventListener("load", () => (mesurer(), suivre()));
  mesurer();
  suivre();
  return { maj: () => (mesurer(), suivre(), afficher(Math.max(0, affichee))) };
}

// Hauteur de l'en-tête collant, pour coller les scènes juste dessous.
export function mesurerEntete() {
  const entete = document.querySelector(".entete");
  if (!entete) return;
  const poser = () => document.documentElement.style.setProperty("--haut-entete", `${entete.offsetHeight}px`);
  poser();
  new ResizeObserver(poser).observe(entete);
}
