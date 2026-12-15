// Récit « trente ans d'écart » : la courbe du niveau de vie médian des retraités et des personnes en emploi
// se trace année par année au défilement, avec l'écart entre les deux en surface et le rapport en grand.
// Les étapes s'arrêtent sur les années que donnent les données : le creux avant 2017, le point le plus
// proche (2017) et 2024. Données : Insee, ERFS, euros constants 2024 (params/niveau-de-vie.js).

import { h } from "./dom.js";
import { niveauDeVie } from "../params/niveau-de-vie.js";
import { euros, nombre, pourcent } from "../engine/format.js";
import { creerRecit, phase, attr, style, texte } from "./recit.js";

export function monter(racine) {
  const { annees, series } = niveauDeVie;
  const mois = (v) => v / 12;
  const ratio = annees.map((_, i) => series.retraites[i] / series.emploi[i]);
  const iMax = ratio.indexOf(Math.max(...ratio));
  const iCreux = ratio.slice(0, iMax).indexOf(Math.min(...ratio.slice(0, iMax)));
  const iFin = annees.length - 1;
  const a = (i) => annees[i];

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "recit-courbe");

  const fort = (t) => h("strong", {}, t);
  const etapes = [
    h("p", {}, `En ${a(0)}, un retraité vit avec `, fort(pourcent(ratio[0])), " du niveau de vie d'une personne en emploi."),
    h("p", {}, `En ${a(iCreux)}, l'écart s'est creusé\u00a0: `, fort(pourcent(ratio[iCreux])), "."),
    h("p", {}, `Puis il se resserre. En ${a(iMax)}, les retraités atteignent `, fort(pourcent(ratio[iMax])), " : jamais ils n'ont été aussi proches des actifs."),
    h(
      "p",
      {},
      "Depuis, l'écart s'est de nouveau creusé : ",
      fort(pourcent(ratio[iFin])),
      ` en ${a(iFin)}. Les retraités vivent au niveau de l'ensemble de la population, mais environ ${Math.round((1 - ratio[iFin]) * 100)} % sous les personnes en emploi.`,
    ),
  ];

  const titre = h("h2", { class: "titre-section", id: "titre-ecart" }, "Trente ans d'écart entre retraités et actifs");
  const note = h(
    "p",
    { class: "note" },
    "Niveau de vie médian par mois, après impôts et prestations, en euros de 2024. Source : ",
    h("a", { href: niveauDeVie.url }, "Insee, niveau de vie selon le statut d'activité (ERFS)"),
    ". Changements de méthode de l'enquête en 2010, 2012 et 2020. Le détail est plus bas, dans l'onglet « Niveau de vie depuis 1996 ».",
  );

  // Le fond (grille, axes) n'est construit qu'à chaque changement de largeur ; à chaque image, on ne met à
  // jour que les tracés, les points et les textes qui bougent.
  const S = (tag, a = {}) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(a)) el.setAttribute(k, v);
    return el;
  };
  const fond = S("g");
  const ecart = S("path", { class: "recit-courbe__ecart" });
  const lEns = S("path", { class: "recit-courbe__ligne recit-courbe__ligne--ensemble" });
  const lEmp = S("path", { class: "recit-courbe__ligne recit-courbe__ligne--emploi" });
  const lRet = S("path", { class: "recit-courbe__ligne recit-courbe__ligne--retraites" });
  const repere = S("line", { class: "recit-courbe__repere" });
  const pEmp = S("circle", { class: "recit-courbe__point recit-courbe__point--emploi", r: 5 });
  const pRet = S("circle", { class: "recit-courbe__point recit-courbe__point--retraites", r: 5 });
  const tAnnee = S("text", { class: "recit-courbe__annee" });
  const tRapport = S("text", { class: "recit-courbe__rapport" });
  const tEmp = S("text", { class: "recit-courbe__etiquette recit-courbe__etiquette--emploi" });
  const tRet = S("text", { class: "recit-courbe__etiquette recit-courbe__etiquette--retraites" });
  const traces = S("g");
  traces.append(ecart, lEns, lEmp, lRet, repere, pEmp, pRet, tRapport, tEmp, tRet);
  svg.append(fond, tAnnee, traces);

  let geo = null;
  const construire = () => {
    const L = Math.max(320, Math.min(760, svg.parentElement?.clientWidth || 640));
    const etroit = L < 520;
    const H = etroit ? 300 : 380;
    const m = { haut: 24, droite: etroit ? 64 : 150, bas: 30, gauche: etroit ? 40 : 52 };
    const lp = L - m.gauche - m.droite;
    const hp = H - m.haut - m.bas;
    const yMin = 1700;
    const yMax = 2500;
    const x = (i) => m.gauche + (i / iFin) * lp;
    const y = (v) => m.haut + hp - ((mois(v) - yMin) / (yMax - yMin)) * hp;
    svg.setAttribute("viewBox", `0 0 ${L} ${H}`);
    fond.replaceChildren();
    for (let v = yMin; v <= yMax; v += 200) {
      fond.append(S("line", { class: "grille", x1: m.gauche, x2: m.gauche + lp, y1: y(v * 12), y2: y(v * 12) }));
      const t = S("text", { x: m.gauche - 8, y: y(v * 12) + 4, "text-anchor": "end" });
      t.textContent = nombre(v);
      fond.append(t);
    }
    for (const i of [0, 9, 19, iFin]) {
      const t = S("text", { x: x(i), y: H - 8, "text-anchor": "middle" });
      t.textContent = String(a(i));
      fond.append(t);
    }
    tAnnee.setAttribute("x", m.gauche + 12);
    tAnnee.setAttribute("y", m.haut + (etroit ? 40 : 58));
    // Points précalculés de chaque série, en coordonnées de l'écran.
    const pts = (valeurs) => valeurs.map((v, i) => [x(i), y(v)]);
    geo = { etroit, lp, m, x, y, emploi: pts(series.emploi), retraites: pts(series.retraites), ensemble: pts(series.ensemble) };
  };

  const dessiner = (p) => {
    if (!geo) construire();
    const { etroit, lp, m, x, y } = geo;
    const t = phase(p, 0.27, 0.45) * iCreux + phase(p, 0.52, 0.7) * (iMax - iCreux) + phase(p, 0.77, 0.92) * (iFin - iMax);
    style(traces, "opacity", phase(p, 0.02, 0.12).toFixed(3));
    const n = Math.floor(t);
    const f = t - n;
    // Tracé jusqu'à t, le dernier point interpolé.
    const jusqua = (pts) => {
      const r = pts.slice(0, n + 1);
      if (f > 0 && n < iFin) r.push([pts[n][0] + (pts[n + 1][0] - pts[n][0]) * f, pts[n][1] + (pts[n + 1][1] - pts[n][1]) * f]);
      return r;
    };
    const chemin = (pts) => pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join("");
    const emploi = jusqua(geo.emploi);
    const retr = jusqua(geo.retraites);
    attr(lEmp, "d", chemin(emploi));
    attr(lRet, "d", chemin(retr));
    attr(lEns, "d", chemin(jusqua(geo.ensemble)));
    attr(ecart, "d", emploi.length > 1 ? `${chemin(emploi)}${chemin([...retr].reverse()).replace("M", "L")}Z` : "");
    const [xe, ye] = emploi.at(-1);
    const [, yr] = retr.at(-1);
    attr(pEmp, "cx", xe.toFixed(1));
    attr(pEmp, "cy", ye.toFixed(1));
    attr(pRet, "cx", xe.toFixed(1));
    attr(pRet, "cy", yr.toFixed(1));
    const passe = t >= iMax - 0.01;
    style(repere, "visibility", passe ? "visible" : "hidden");
    if (passe) {
      attr(repere, "x1", x(iMax));
      attr(repere, "x2", x(iMax));
      attr(repere, "y1", y(series.emploi[iMax]) - 6);
      attr(repere, "y2", y(series.retraites[iMax]) + 6);
    }
    const rCourant = n < iFin ? ratio[n] + (ratio[n + 1] - ratio[n]) * f : ratio[iFin];
    const xr = Math.min(xe + 10, m.gauche + lp + 8);
    texte(tAnnee, String(Math.round(a(0) + t)));
    texte(tRapport, pourcent(rCourant));
    attr(tRapport, "x", xr.toFixed(1));
    attr(tRapport, "y", ((ye + yr) / 2 + 8).toFixed(1));
    style(tEmp, "display", etroit ? "none" : "");
    style(tRet, "display", etroit ? "none" : "");
    if (!etroit) {
      const k = Math.round(t);
      texte(tEmp, `En emploi ${euros(mois(series.emploi[k]))}`);
      texte(tRet, `Retraités ${euros(mois(series.retraites[k]))}`);
      attr(tEmp, "x", xr.toFixed(1));
      attr(tEmp, "y", (ye - 12).toFixed(1));
      attr(tRet, "x", xr.toFixed(1));
      attr(tRet, "y", (yr + 26).toFixed(1));
    }
  };

  const legende = h(
    "div",
    { class: "legende" },
    h("span", {}, h("i", { class: "trait", style: { background: "var(--serie-actifs)" } }), "Personnes en emploi"),
    h("span", {}, h("i", { class: "trait", style: { background: "var(--serie-actuel)" } }), "Retraités"),
    h("span", {}, h("i", { class: "trait", style: { background: "var(--serie-neutre)" } }), "Ensemble de la population"),
    h("span", {}, "En grand : niveau de vie des retraités en % de celui des personnes en emploi"),
  );
  const visuel = h("div", { class: "recit-courbe__cadre" }, legende, svg);
  const recit = creerRecit(racine, { titre, visuel, etapes, dessiner, apres: [note] });
  // Largeur changée : on reconstruit le fond, puis on redessine à la progression courante.
  let largeur = 0;
  new ResizeObserver(() => {
    if (visuel.clientWidth === largeur) return;
    largeur = visuel.clientWidth;
    construire();
    recit ? recit.maj() : dessiner(1);
  }).observe(visuel);
}
