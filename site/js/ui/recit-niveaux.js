// Récit « trente ans d'écart » : la courbe du niveau de vie médian des retraités et des personnes en emploi
// se trace année par année au défilement, avec l'écart entre les deux en surface et le rapport en grand.
// Les étapes s'arrêtent sur les années que donnent les données : le creux avant 2017, le point le plus
// proche (2017) et 2024. Données : Insee, ERFS, euros constants 2024 (params/niveau-de-vie.js).

import { h } from "./dom.js";
import { niveauDeVie } from "../params/niveau-de-vie.js";
import { euros, nombre, pourcent } from "../engine/format.js";
import { creerRecit, phase } from "./recit.js";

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

  const dessiner = (p) => {
    // Année atteinte (fractionnaire), étape par étape.
    const t =
      phase(p, 0.27, 0.45) * iCreux + phase(p, 0.52, 0.7) * (iMax - iCreux) + phase(p, 0.77, 0.92) * (iFin - iMax);
    const apparition = phase(p, 0.02, 0.12);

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

    // Points jusqu'à t, le dernier interpolé.
    const jusqua = (valeurs) => {
      const pts = [];
      const n = Math.floor(t);
      for (let i = 0; i <= n; i++) pts.push([x(i), y(valeurs[i])]);
      const f = t - n;
      if (f > 0 && n < iFin) pts.push([x(n + f), y(valeurs[n] + (valeurs[n + 1] - valeurs[n]) * f)]);
      return pts;
    };
    const chemin = (pts) => pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join("");
    const emploi = jusqua(series.emploi);
    const retr = jusqua(series.retraites);
    const ens = jusqua(series.ensemble);
    const surface = emploi.length > 1 ? `${chemin(emploi)}${chemin([...retr].reverse()).replace("M", "L")}Z` : "";
    const [xe, ye] = emploi.at(-1);
    const [, yr] = retr.at(-1);
    const n = Math.floor(t);
    const f = t - n;
    const rCourant = n < iFin ? ratio[n] + (ratio[n + 1] - ratio[n]) * f : ratio[iFin];
    const annee = Math.round(a(0) + t);

    let html = "";
    for (let v = yMin; v <= yMax; v += 200) {
      html += `<line class="grille" x1="${m.gauche}" x2="${m.gauche + lp}" y1="${y(v * 12)}" y2="${y(v * 12)}"/>`;
      html += `<text x="${m.gauche - 8}" y="${y(v * 12) + 4}" text-anchor="end">${nombre(v)}</text>`;
    }
    for (const i of [0, 9, 19, iFin]) html += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${a(i)}</text>`;
    html += `<text class="recit-courbe__annee" x="${m.gauche + 12}" y="${m.haut + (etroit ? 40 : 58)}">${annee}</text>`;
    html += `<g style="opacity:${apparition}">`;
    html += `<path class="recit-courbe__ecart" d="${surface}"/>`;
    html += `<path class="recit-courbe__ligne recit-courbe__ligne--ensemble" d="${chemin(ens)}"/>`;
    html += `<path class="recit-courbe__ligne recit-courbe__ligne--emploi" d="${chemin(emploi)}"/>`;
    html += `<path class="recit-courbe__ligne recit-courbe__ligne--retraites" d="${chemin(retr)}"/>`;
    // Repère du point le plus proche, une fois dépassé.
    if (t >= iMax - 0.01) {
      html += `<line class="recit-courbe__repere" x1="${x(iMax)}" x2="${x(iMax)}" y1="${y(series.emploi[iMax]) - 6}" y2="${y(series.retraites[iMax]) + 6}"/>`;
    }
    html += `<circle class="recit-courbe__point recit-courbe__point--emploi" cx="${xe}" cy="${ye}" r="5"/>`;
    html += `<circle class="recit-courbe__point recit-courbe__point--retraites" cx="${xe}" cy="${yr}" r="5"/>`;
    // Rapport en grand, entre les deux courbes.
    const xr = Math.min(xe + 10, m.gauche + lp + 8);
    html += `<text class="recit-courbe__rapport" x="${xr}" y="${(ye + yr) / 2 + 8}">${pourcent(rCourant)}</text>`;
    if (!etroit) {
      html += `<text class="recit-courbe__etiquette recit-courbe__etiquette--emploi" x="${xr}" y="${ye - 12}">En emploi ${euros(mois(series.emploi[Math.round(t)]))}</text>`;
      html += `<text class="recit-courbe__etiquette recit-courbe__etiquette--retraites" x="${xr}" y="${yr + 26}">Retraités ${euros(mois(series.retraites[Math.round(t)]))}</text>`;
    }
    html += "</g>";
    svg.innerHTML = html;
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
  new ResizeObserver(() => (recit ? recit.maj() : dessiner(1))).observe(visuel);
}
