// Bots d'équilibrage de Dilution : quatre façons de jouer, des centaines de parties chacune, et un rapport.
// Usage : node tools/fondateur/equilibre.mjs [parties par stratégie, défaut 500] [fichier .md de sortie]
// La méthode vient du « playtest bot » du dépôt Games (scripts reproductibles, graines notées, mesures chiffrées)
// et des tests de vraisemblance de colonies_and_companies (MIT) : on vérifie que le jeu reste crédible.
import { writeFileSync } from 'node:fs';
import { creerPartie, avancer, generateur } from '../../fondateur/js/partie.js';
import { contenus, lignesTermSheet } from '../../fondateur/js/contenus/fr/index.js';
import { partVous, jauges } from '../../fondateur/js/etat.js';
import { jouer } from '../../fondateur/js/moteur.js';
import { part, partCategorie } from '../../fondateur/js/captable.js';

const copie = (x) => structuredClone(x);
const pieges = (o) => lignesTermSheet(o).filter((l) => l.piege).length;
const resteOffres = (e) => e.file.some((c) => c.special === 'offre');
const gainVente = (e, s) => {
  const f = copie(e);
  jouer(f, contenus.special({ special: 'sortie', sortie: s }, f), 'droite', () => 0.5);
  return f.fin?.reel ?? 0;
};
// Valeur d'un état pour le joueur appliqué : rester en vie d'abord, puis garder sa part.
function valeur(e) {
  if (e.fin) return e.fin.prix > 0 ? 1000 + e.fin.reel / 1e5 : -1000;
  const j = jauges(e);
  return Math.min(j.tresorerie, j.equipe, j.produit, j.investisseurs) * 2 + (j.tresorerie + j.equipe + j.produit + j.investisseurs) / 4 + partVous(e) * 60;
}
function glouton(p) {
  let mieux = 'droite', vmax = -Infinity;
  for (const cote of ['gauche', 'droite']) {
    let v = 0;
    for (let k = 0; k < 3; k++) {
      const f = copie(p.e);
      try { jouer(f, p.carte, cote, generateur(k * 7919 + 1)); } catch { v -= 1e6; }
      v += valeur(f);
    }
    if (v > vmax) { vmax = v; mieux = cote; }
  }
  return mieux;
}

export const STRATEGIES = {
  hasard: { nom: 'Au hasard', decrit: 'pile ou face à chaque carte', choisir: (p, rng) => (rng() < 0.5 ? 'gauche' : 'droite') },
  signeTout: { nom: 'Signe tout', decrit: 'dit oui à tout : signe la première offre, vend à la première occasion', choisir: () => 'droite' },
  negociateur: {
    nom: 'Négociateur', decrit: 'négocie chaque offre une fois puis signe ; ailleurs, joue comme le joueur appliqué',
    choisir: (p) => (p.carte.type === 'offre' ? (p.carte.offre.negociee ? 'droite' : 'gauche') : p.carte.type === 'sortie' ? 'droite' : glouton(p)),
  },
  applique: {
    nom: 'Joueur appliqué', decrit: 'lit les term sheets (refuse plus d’un piège tant qu’une autre offre reste), vend seulement si cela rapporte 1 M€, et ailleurs choisit le côté qui garde les jauges au plus haut',
    choisir: (p) => {
      const c = p.carte;
      if (c.type === 'offre') {
        if (!c.offre.negociee) return 'gauche';
        return pieges(c.offre) <= 1 || !resteOffres(p.e) ? 'droite' : 'gauche';
      }
      if (c.type === 'sortie') return c.sortie.acquihire || p.e.mois >= 84 || gainVente(p.e, c.sortie) >= 1_000_000 ? 'droite' : 'gauche';
      return glouton(p);
    },
  },
};

export const mediane = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const quantile = (xs, q) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };

export function jouerStrategie(cle, n, graineDepart = 1) {
  const strat = STRATEGIES[cle];
  const res = { fins: {}, mois: [], vous: [], gain: [], ventes: 0, parSerie: {}, cartes: {}, chocs: 0, levees: 0, poolIncomplet: 0, bloquees: 0 };
  for (let i = 0; i < n; i++) {
    const graine = graineDepart + i;
    const p = creerPartie(contenus, graine);
    const rng = generateur(graine ^ 0x9e3779b9);
    let etape = 0, coups = 0;
    while (!p.e.fin && p.carte && coups < 900) {
      const c = p.carte;
      const nom = c.id ?? (c.type ? c.type : c.info ? 'information' : 'autre');
      res.cartes[nom] = (res.cartes[nom] ?? 0) + 1;
      const nj = p.e.journal.length;
      avancer(p, contenus, strat.choisir(p, rng));
      coups++;
      for (const j of p.e.journal.slice(nj)) {
        if (j.type !== 'dilution' || j.calcul?.type !== 'levee') continue;
        res.levees++;
        const esc = j.calcul.escalier;
        if (esc.marches.some((m) => !m.attendue && m.delta < -0.00005) && esc.naive - esc.apres > 0.003) res.chocs++;
        const o = j.calcul.offre;
        if (o.poolPreMoney && o.poolCible > 0 && part(p.e.table, 'esop') < o.poolCible - 0.001) res.poolIncomplet++;
      }
      if (p.e.etape > etape) {
        etape = p.e.etape;
        const serie = contenus.cadre.etapes[etape];
        (res.parSerie[serie] ??= { vous: [], fondateurs: [], mois: [] });
        res.parSerie[serie].vous.push(partVous(p.e));
        res.parSerie[serie].fondateurs.push(partCategorie(p.e.table, 'fondateur'));
        res.parSerie[serie].mois.push(p.e.mois);
      }
    }
    if (!p.e.fin) { res.bloquees++; continue; }
    res.fins[p.e.fin.type] = (res.fins[p.e.fin.type] ?? 0) + 1;
    res.mois.push(p.e.mois);
    res.vous.push(partVous(p.e));
    res.gain.push(p.e.fin.reel);
    if (p.e.fin.prix > 0) res.ventes++;
  }
  return res;
}

const REPERES = { Seed: '56,2 %', 'Série A': '36,1 %', 'Série B': '23 %' };
const pc = (x) => (x === null ? '–' : `${(x * 100).toFixed(1).replace('.', ',')} %`);
const eur = (x) => (x === null ? '–' : x >= 1e6 ? `${(x / 1e6).toFixed(1).replace('.', ',')} M€` : `${Math.round(x / 1000)} k€`);

export function rapport(n) {
  const r = Object.fromEntries(Object.keys(STRATEGIES).map((k) => [k, jouerStrategie(k, n)]));
  const typesFin = [...new Set(Object.values(r).flatMap((x) => Object.keys(x.fins)))].sort();
  const series = contenus.cadre.etapes.slice(1);
  const L = [];
  L.push('# Équilibre de Dilution', '');
  L.push(`Rapport produit par \`node tools/fondateur/equilibre.mjs ${n}\` : ${n} parties par stratégie, graines 1 à ${n}. Les mêmes graines donnent les mêmes résultats.`, '');
  L.push('## Les quatre façons de jouer', '');
  for (const [k, s] of Object.entries(STRATEGIES)) L.push(`- **${s.nom}** : ${s.decrit}.`);
  L.push('', '## Comment finissent les parties', '');
  L.push(`| Fin | ${Object.values(STRATEGIES).map((s) => s.nom).join(' | ')} |`, `|---|${Object.keys(STRATEGIES).map(() => '---:').join('|')}|`);
  for (const t of typesFin) L.push(`| ${t} | ${Object.keys(STRATEGIES).map((k) => pc((r[k].fins[t] ?? 0) / n)).join(' | ')} |`);
  L.push(`| **dont une vente** | ${Object.keys(STRATEGIES).map((k) => `**${pc(r[k].ventes / n)}**`).join(' | ')} |`);
  L.push('', '## Durée, part et gain', '');
  L.push(`| Mesure | ${Object.values(STRATEGIES).map((s) => s.nom).join(' | ')} |`, `|---|${Object.keys(STRATEGIES).map(() => '---:').join('|')}|`);
  L.push(`| Durée médiane (mois) | ${Object.keys(STRATEGIES).map((k) => String(mediane(r[k].mois)).replace('.', ',')).join(' | ')} |`);
  L.push(`| Votre part à la fin (médiane) | ${Object.keys(STRATEGIES).map((k) => pc(mediane(r[k].vous))).join(' | ')} |`);
  L.push(`| Gain médian | ${Object.keys(STRATEGIES).map((k) => eur(mediane(r[k].gain))).join(' | ')} |`);
  L.push(`| Gain du meilleur quart (75e centile) | ${Object.keys(STRATEGIES).map((k) => eur(quantile(r[k].gain, 0.75))).join(' | ')} |`);
  L.push(`| Levées signées par partie | ${Object.keys(STRATEGIES).map((k) => (r[k].levees / n).toFixed(2).replace('.', ',')).join(' | ')} |`);
  L.push(`| Levées qui ouvrent le « choc de dilution » | ${Object.keys(STRATEGIES).map((k) => pc(r[k].levees ? r[k].chocs / r[k].levees : null)).join(' | ')} |`);
  L.push('', '## Part des fondateurs après chaque levée (médiane)', '');
  L.push('Part de l’équipe fondatrice (vous et Inès, si elle est restée), puis la vôtre seule, et le mois médian de la levée. Le repère est la part médiane de l’équipe fondatrice mesurée par Carta sur les startups américaines financées par du capital-risque ([Founder Ownership Report 2025](https://carta.com/data/founder-ownership-full-report/) : 56,2 % après le Seed, 36,1 % après la série A, 23 % après la série B).', '');
  L.push(`| Après la… | Repère Carta | ${Object.values(STRATEGIES).map((s) => s.nom).join(' | ')} |`, `|---|---:|${Object.keys(STRATEGIES).map(() => '---:').join('|')}|`);
  for (const s of series) {
    if (!Object.keys(STRATEGIES).some((k) => r[k].parSerie[s])) continue;
    L.push(`| ${s} | ${REPERES[s] ?? '–'} | ${Object.keys(STRATEGIES).map((k) => { const x = r[k].parSerie[s]; return x ? `${pc(mediane(x.fondateurs))} (vous ${pc(mediane(x.vous))}, mois ${mediane(x.mois)}, ${x.vous.length} parties)` : '–'; }).join(' | ')} |`);
  }
  const toutes = {};
  for (const x of Object.values(r)) for (const [c, v] of Object.entries(x.cartes)) toutes[c] = (toutes[c] ?? 0) + v;
  const jamais = contenus.cartes.map((c) => c.id).filter((id) => !toutes[id]);
  const totalCartes = Object.values(toutes).reduce((a, b) => a + b, 0);
  const tri = Object.entries(toutes).filter(([c]) => contenus.cartes.some((x) => x.id === c)).sort((a, b) => b[1] - a[1]);
  L.push('', '## Cartes', '');
  L.push(`${totalCartes} cartes tirées en tout. Jamais tirées : ${jamais.length ? jamais.map((c) => `\`${c}\``).join(', ') : 'aucune'}.`, '');
  L.push(`Les plus fréquentes : ${tri.slice(0, 6).map(([c, v]) => `\`${c}\` (${pc(v / totalCartes)})`).join(', ')}.`);
  L.push(`Les plus rares : ${tri.slice(-6).reverse().map(([c, v]) => `\`${c}\` (${v})`).join(', ')}.`);
  L.push('', '## Contrôles', '');
  const bloq = Object.values(r).reduce((s, x) => s + x.bloquees, 0);
  const inc = Object.values(r).reduce((s, x) => s + x.poolIncomplet, 0);
  L.push(`- Parties sans fin après 900 cartes : ${bloq}.`);
  L.push(`- Levées où le pool BSPCE n’a pas pu atteindre sa cible : ${inc}.`);
  return { md: L.join('\n') + '\n', r };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const n = Number(process.argv[2] || 500);
  const { md } = rapport(n);
  if (process.argv[3]) writeFileSync(process.argv[3], md);
  process.stdout.write(md);
}
