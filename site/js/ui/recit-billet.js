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
    const el = h("div", { class: "billet__tranche", style: { flexGrow: g.part, flexBasis: 0 } }, h("span", { class: "billet__fond" }), couleur, montant);
    if (g.id === "transferts" || g.id === "autres") el.classList.add("billet__tranche--claire");
    return { el, couleur, montant, valeur: entiers[i] };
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

  // Un morceau trop étroit affiche son montant sous le ruban.
  const verifierLargeurs = () => {
    for (const t of tranches) t.el.toggleAttribute("data-etroit", t.el.clientWidth < 58);
  };
  new ResizeObserver(verifierLargeurs).observe(billet);
  document.fonts?.ready.then(verifierLargeurs);

  const dessiner = (p) => {
    const decoupe = phase(p, 0.22, 0.3);
    const ecart = phase(p, 0.27, 0.45);
    const range = phase(p, 0.76, 0.88);
    const eparpille = ecart * (1 - range);
    const petit = billet.clientWidth < 560;
    billet.style.height = `${melanger(petit ? 150 : 210, petit ? 72 : 96, range)}px`;
    billet.style.gap = `${melanger(0, petit ? 10 : 22, eparpille) + 2 * range}px`;
    billet.style.setProperty("--decoupe", decoupe * (1 - range));
    face.style.opacity = String(1 - phase(p, 0.2, 0.28));
    tranches.forEach((t, i) => {
      const e = EPARPILLE[i];
      t.el.style.transform = `translateY(${e.dy * eparpille}px) rotate(${e.rot * eparpille}deg)`;
      const c = phase(p, 0.5 + i * 0.035, 0.6 + i * 0.035);
      t.couleur.style.opacity = String(c);
      t.montant.style.opacity = String(c);
      t.montant.textContent = `${Math.round(t.valeur * c)} €`;
    });
    accolade.style.opacity = String(phase(p, 0.88, 0.96));
  };

  creerRecit(racine, { visuel: billet, etapes, dessiner, apres: [legende, note] });
  verifierLargeurs();
}
