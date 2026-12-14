// Récit d'ouverture de la page Retraites : l'anneau des 1 672 Md€ de dépenses publiques se construit poste
// par poste au défilement, puis la part des retraites se détache, se compare à la santé et à l'éducation, et
// grossit quand on y range aussi les pensions des anciens fonctionnaires.

import { h, s } from "./dom.js";
import { construirePostes, depenses } from "../params/depenses.js";
import { nombre, pourcent } from "../engine/format.js";
import { creerRecit, phase, melanger, attr, style, texte } from "./recit.js";

const L = 560;
const H = 460;
const C = { x: L / 2, y: H / 2 };
const R = 165;
const RI = 105;

const arc = (a0, a1, r, ri, dx = 0, dy = 0) => {
  if (a1 - a0 < 1e-4) return "";
  const p = (a, rr) => `${(C.x + dx + Math.cos(a) * rr).toFixed(2)},${(C.y + dy + Math.sin(a) * rr).toFixed(2)}`;
  const grand = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(a0, r)}A${r},${r} 0 ${grand} 1 ${p(a1, r)}L${p(a1, ri)}A${ri},${ri} 0 ${grand} 0 ${p(a0, ri)}Z`;
};
const md = (v) => `${nombre(Math.round(v))} Md€`;
const mots = (v) => `${nombre(Math.round(v))} milliards`;

export function monter(racine) {
  const avant = construirePostes();
  const tout = new Map(construirePostes({ pensionsDansServices: false }).map((p) => [p.id, p.montant]));
  const total = depenses.total;
  const ret = avant.find((p) => p.id === "retraites").montant;
  const retTout = tout.get("retraites");
  const sante = avant.find((p) => p.id === "sante").montant;
  const educ = avant.find((p) => p.id === "education").montant;

  const chemins = new Map(avant.map((p) => [p.id, s("path", { style: `fill:var(--poste-${p.id})`, stroke: "var(--papier)", "stroke-width": 1.5 })]));
  const etiquettes = new Map(
    ["retraites", "sante", "education"].map((id) => [id, { g: s("g", { class: "recit-anneau__etiquette" }), nom: s("text", { class: "recit-anneau__nom" }), val: s("text", { class: "recit-anneau__val" }) }]),
  );
  for (const e of etiquettes.values()) e.g.append(e.nom, e.val);
  const centreVal = s("text", { x: C.x, y: C.y + 6, "text-anchor": "middle", class: "recit-anneau__total" });
  const centreSous = s("text", { x: C.x, y: C.y + 30, "text-anchor": "middle", class: "recit-anneau__sous" });
  const svg = s("svg", { viewBox: `0 0 ${L} ${H}`, class: "recit-anneau" }, [...chemins.values()], [...etiquettes.values()].map((e) => e.g), centreVal, centreSous);

  const fort = (t) => h("strong", {}, t);
  const etapes = [
    h("p", {}, "Chaque année, l'État, les collectivités et la Sécurité sociale dépensent ", fort(`${mots(total)} d'euros`), "."),
    h("p", {}, "Le premier poste, ce sont les retraites : ", fort(mots(ret)), ", près d'un euro sur quatre."),
    h("p", {}, `C'est plus que la santé (${mots(sante)}) et plus du double de l'éducation (${mots(educ)}).`),
    h(
      "p",
      {},
      "Et ce n'est pas tout\u00a0: les pensions des anciens enseignants et militaires sont comptées ici dans l'éducation et la défense. En les ajoutant, les retraites pèsent ",
      fort(mots(retTout)),
      `, soit ${pourcent(retTout / total)} des dépenses.`,
    ),
  ];

  const poserEtiquette = (id, angle, rayon, nom, val, opacite) => {
    const e = etiquettes.get(id);
    const x = C.x + Math.cos(angle) * rayon;
    const y = C.y + Math.sin(angle) * rayon;
    const ancre = Math.cos(angle) > 0.2 ? "start" : Math.cos(angle) < -0.2 ? "end" : "middle";
    for (const [t, dy] of [[e.nom, 0], [e.val, 20]]) {
      attr(t, "x", x.toFixed(1));
      attr(t, "y", (y + dy + (Math.sin(angle) > 0.3 ? 10 : 0)).toFixed(1));
      attr(t, "text-anchor", ancre);
    }
    texte(e.nom, nom);
    texte(e.val, val);
    style(e.g, "opacity", opacite.toFixed(3));
  };

  const dessiner = (p) => {
    const apparition = phase(p, 0.02, 0.2);
    const focus = phase(p, 0.27, 0.4);
    const comparer = phase(p, 0.52, 0.64);
    const elargir = phase(p, 0.77, 0.9);

    const montants = avant.map((q) => melanger(q.montant, tout.get(q.id), elargir));
    const balayage = apparition * Math.PI * 2;
    let angle = 0;
    const depart = -Math.PI / 2;
    const milieux = {};
    avant.forEach((q, i) => {
      const a = (montants[i] / total) * Math.PI * 2;
      const a0 = Math.min(angle, balayage);
      const a1 = Math.min(angle + a, balayage);
      const milieu = depart + angle + a / 2;
      milieux[q.id] = milieu;
      const detache = q.id === "retraites" ? 14 * focus : 0;
      attr(chemins.get(q.id), "d", arc(depart + a0, depart + a1, R, RI, Math.cos(milieu) * detache, Math.sin(milieu) * detache));
      const visible = q.id === "retraites" ? 1 : q.id === "sante" || q.id === "education" ? 1 - 0.8 * focus + 0.8 * comparer - 0.8 * elargir : 1 - 0.8 * focus;
      style(chemins.get(q.id), "opacity", visible.toFixed(3));
      angle += a;
    });

    const montantRet = montants[0];
    poserEtiquette("retraites", milieux.retraites, R + 32, "Retraites", md(montantRet), focus);
    poserEtiquette("sante", milieux.sante, R + 26, "Santé", md(montants[1]), comparer * (1 - elargir));
    poserEtiquette("education", milieux.education, R + 26, "Éducation", md(montants[2]), comparer * (1 - elargir));

    if (focus < 0.5) {
      texte(centreVal, md(total * apparition));
      texte(centreSous, "par an");
      style(centreVal, "opacity", (1 - focus * 2).toFixed(3));
      style(centreSous, "opacity", (1 - focus * 2).toFixed(3));
    } else {
      texte(centreVal, `${Math.round((montantRet / total) * 100)}\u00a0%`);
      texte(centreSous, "pour les retraites");
      style(centreVal, "opacity", (focus * 2 - 1).toFixed(3));
      style(centreSous, "opacity", (focus * 2 - 1).toFixed(3));
    }
  };

  creerRecit(racine, { visuel: svg, etapes, dessiner });
}
