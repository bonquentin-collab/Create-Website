// Récit « d'où viennent 100 € de retraite » : un billet de 100 € se découpe au défilement selon qui le paie
// (cotisations, État, impôts, autres caisses, placements), chaque morceau prend la couleur de sa source,
// puis les morceaux se rangent en ruban. Données : COR, rapport annuel de juin 2026 (params/retraites.js).

import { h } from "./dom.js";
import { retraites } from "../params/retraites.js";
import { totalRessources } from "../engine/retraites.js";
import { creerRecit, phase, melanger } from "./recit.js";

// Décalages des morceaux une fois éparpillés (px et degrés), fixes pour un rendu stable.
const EPARPILLE = [
  { dy: -26, rot: -4 },
  { dy: 34, rot: 5 },
  { dy: -14, rot: -3 },
  { dy: 28, rot: 6 },
  { dy: -22, rot: -5 },
];

export function monter(racine) {
  const note = racine.querySelector(".note");
  const total = totalRessources(retraites.ressources);
  const groupes = retraites.groupes.map((g) => ({ ...g, part: totalRessources(retraites.ressources.filter((r) => r.groupe === g.id)) / total }));
  // Parts entières qui somment à 100 (méthode du plus fort reste), comme le ruban d'origine.
  const entiers = groupes.map((g) => Math.floor(g.part * 100));
  let reste = 100 - entiers.reduce((a, b) => a + b, 0);
  [...groupes.keys()].sort((a, b) => ((groupes[b].part * 100) % 1) - ((groupes[a].part * 100) % 1)).forEach((i) => {
    if (reste-- > 0) entiers[i] += 1;
  });
  const horsCotisations = 100 - entiers[groupes.findIndex((g) => g.id === "cotisations")];

  const tranches = groupes.map((g, i) => {
    const montant = h("span", { class: "billet__montant" });
    const couleur = h("span", { class: "billet__couleur", style: { background: g.couleur } });
    const corps = h("span", { class: "billet__corps" }, h("span", { class: "billet__fond" }), couleur);
    const el = h("div", { class: "billet__tranche", style: { flexGrow: g.part, flexBasis: 0 } }, corps, montant);
    if (g.id === "transferts" || g.id === "autres") el.classList.add("billet__tranche--claire");
    return { el, corps, couleur, montant, valeur: entiers[i], texte: "" };
  });
  const face = h(
    "div",
    { class: "billet__face" },
    h("span", { class: "billet__valeur" }, "100 €"),
    h("span", { class: "billet__mention" }, "Cent euros de retraite · 2025"),
    h("span", { class: "billet__sceau" }),
  );
  const accolade = h("div", { class: "billet__accolade" }, h("span", {}, `${horsCotisations} € hors cotisations`));
  accolade.style.left = `${groupes.find((g) => g.id === "cotisations").part * 100}%`;
  const billet = h("div", { class: "billet" }, tranches.map((t) => t.el), face, accolade);

  const fort = (t) => h("strong", {}, t);
  const [cot, etat, impots, transferts, autres] = entiers;
  const etapes = [
    h("p", {}, "Prenons ", fort("100 €"), " de retraite versés en 2025."),
    h("p", {}, "Découpons-les selon qui les paie."),
    h(
      "p",
      {},
      fort(`${cot} €`),
      " viennent des cotisations des salariés et des employeurs. Le reste vient de l'État employeur et de subventions (",
      `${etat} €), d'impôts comme la CSG ou la TVA (${impots} €), d'autres caisses (${transferts} €) et de placements (${autres} €).`,
    ),
    h("p", {}, "Au total, ", fort(`${horsCotisations} € sur 100`), " ne viennent pas des cotisations : un euro de retraite sur trois."),
  ];

  const legende = h(
    "ul",
    { class: "ruban__legende" },
    groupes.map((g, i) => h("li", {}, h("i", { class: "pastille", style: { background: g.couleur } }), h("span", {}, h("strong", {}, `${entiers[i]} €`), ` ${g.legende}`))),
  );

  // Un morceau trop étroit n'affiche pas son montant (il est dans la légende). Mesuré seulement quand la
  // taille change : pendant le défilement, on ne touche qu'aux transformations et à l'opacité.
  let hauteur = 210;
  let petit = false;
  const mesurer = () => {
    hauteur = billet.clientHeight || hauteur;
    petit = billet.clientWidth < 560;
    for (const t of tranches) t.el.toggleAttribute("data-etroit", t.el.clientWidth < 58);
  };
  new ResizeObserver(mesurer).observe(billet);
  document.fonts?.ready.then(mesurer);

  // N'écrit une propriété que si elle change, pour épargner le travail du navigateur.
  const poser = (el, prop, valeur) => {
    if (el.style[prop] !== valeur) el.style[prop] = valeur;
  };
  const milieu = (tranches.length - 1) / 2;

  const dessiner = (p) => {
    const decoupe = phase(p, 0.22, 0.3);
    const ecart = phase(p, 0.27, 0.45);
    const range = phase(p, 0.76, 0.88);
    const eparpille = ecart * (1 - range);
    // Le ruban final fait un peu moins de la moitié de la hauteur du billet.
    const echelle = melanger(1, petit ? 0.48 : 0.46, range);
    const decalage = ((1 - echelle) * hauteur) / 2;
    const espace = (petit ? 10 : 22) * eparpille + 2 * range;
    poser(face, "opacity", String(1 - phase(p, 0.2, 0.28)));
    tranches.forEach((t, i) => {
      const e = EPARPILLE[i];
      poser(t.el, "transform", `translate(${((i - milieu) * espace).toFixed(2)}px, ${(e.dy * eparpille).toFixed(2)}px) rotate(${(e.rot * eparpille).toFixed(2)}deg)`);
      poser(t.corps, "transform", `scaleY(${echelle.toFixed(4)})`);
      poser(t.corps, "borderLeftColor", i ? `color-mix(in srgb, var(--encre) ${Math.round(decoupe * (1 - range) * 100)}%, transparent)` : "");
      const c = phase(p, 0.5 + i * 0.035, 0.6 + i * 0.035);
      poser(t.couleur, "opacity", c.toFixed(3));
      poser(t.montant, "opacity", c.toFixed(3));
      poser(t.montant, "transform", `translateY(${(-decalage).toFixed(2)}px)`);
      const texte = `${Math.round(t.valeur * c)}\u00a0€`;
      if (texte !== t.texte) t.montant.textContent = t.texte = texte;
    });
    poser(accolade, "opacity", phase(p, 0.88, 0.96).toFixed(3));
    poser(accolade, "transform", `translateY(${decalage.toFixed(2)}px)`);
  };

  creerRecit(racine, { visuel: billet, etapes, dessiner, apres: [legende, note] });
  mesurer();
}
