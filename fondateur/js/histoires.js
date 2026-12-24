// Les histoires à embranchements : chaque histoire est écrite en ink (fondateur/histoires/*.ink), compilée en
// données, et jouée ici avec inkjs (MIT). Une histoire devient une carte de la pioche : son texte est le passage en
// cours, ses deux choix sont les deux côtés de la carte. Les étiquettes ink (# equipe +10, # pause 8…) agissent sur
// la partie. L'état de chaque histoire est gardé dans la partie, donc une partie rejouée la retrouve à l'identique.
import { Story } from './vendor/ink.mjs';
import { bouger, noter } from './etat.js';

// Les étiquettes communes à toutes les histoires. Les histoires peuvent en ajouter (voir `effets`).
const JAUGES = new Set(['equipe', 'produit', 'investisseurs']);
function appliquer(e, etiquette, effets, rng) {
  const [nom, ...reste] = etiquette.trim().split(/\s+/);
  const arg = reste.join(' ');
  if (JAUGES.has(nom)) bouger(e, { [nom]: Number(arg) });
  else if (nom === 'tresorerie') e.tresorerie += Number(arg);
  else if (nom === 'burn') e.burn += Number(arg);
  else if (nom === 'drapeau') e.drapeaux[arg] = true;
  else if (effets[nom]) effets[nom](e, arg, rng);
}

// Un petit cache : le texte et les deux libellés d'une même carte sont demandés séparément.
const memoire = new Map();
function ouvrir(h, e, json) {
  const s = new Story(json);
  const etat = e.histoires?.[h.id]?.etat;
  if (etat) s.state.LoadJson(etat);
  else s.state.storySeed = (e.graine ?? 0) % 1000; // ink a son propre hasard : on le cale sur la graine de la partie
  for (const [k, v] of Object.entries(h.variables(e))) s.variablesState[k] = v;
  return s;
}
function lire(h, e, json) {
  const cle = `${h.id}|${e.histoires?.[h.id]?.etat ?? ''}|${JSON.stringify(h.variables(e))}`;
  if (memoire.has(cle)) return memoire.get(cle);
  const s = ouvrir(h, e, json);
  const lignes = [];
  let qui = h.qui;
  while (s.canContinue) {
    lignes.push(s.Continue().trim());
    for (const t of s.currentTags) { const [nom, arg] = t.trim().split(/\s+/); if (nom === 'qui') qui = arg; }
  }
  const r = { texte: lignes.filter(Boolean).join(' '), qui, choix: s.currentChoices.map((c) => c.text) };
  if (memoire.size > 50) memoire.clear();
  memoire.set(cle, r);
  return r;
}

function choisir(h, e, json, i, rng) {
  const s = ouvrir(h, e, json);
  s.ContinueMaximally();
  if (!s.currentChoices[i]) return;
  s.ChooseChoiceIndex(i);
  const lignes = [];
  let pause = null;
  let fin = false;
  while (s.canContinue) {
    const ligne = s.Continue().trim();
    if (ligne) lignes.push(ligne);
    for (const t of s.currentTags) {
      const [nom, arg] = t.trim().split(/\s+/);
      if (nom === 'pause') pause = Number(arg);
      else if (nom === 'qui') continue;
      else if (nom === 'fin') fin = true;
      else appliquer(e, t, h.effets, rng);
    }
    if (pause !== null || fin) break;
  }
  if (!s.canContinue && !s.currentChoices.length) fin = true;
  e.histoires ??= {};
  e.histoires[h.id] = { etat: s.state.ToJson(), prochain: e.mois + (pause ?? 6), fini: fin };
  noter(e, { type: 'evenement', titre: h.titre, texte: lignes.join(' ') });
}

// Fabrique la carte d'une histoire.
// h : { id, qui, titre, poids, debut(e), continuer(e), variables(e), effets }
export function carteHistoire(h, json) {
  const pret = (e) => {
    const etat = e.histoires?.[h.id];
    if (!etat) return h.debut(e);
    return !etat.fini && e.mois >= etat.prochain && h.continuer(e);
  };
  return {
    id: `histoire-${h.id}`, qui: (e) => (e ? lire(h, e, json).qui : h.qui), histoire: true, delai: 0, poids: h.poids ?? 3,
    cond: pret,
    texte: (e) => lire(h, e, json).texte,
    g: { label: (e) => lire(h, e, json).choix[0], effet: (e, rng) => choisir(h, e, json, 0, rng) },
    d: { label: (e) => lire(h, e, json).choix[1], effet: (e, rng) => choisir(h, e, json, 1, rng) },
  };
}
