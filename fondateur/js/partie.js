// Une partie = une graine + la suite des choix. Tout le hasard du jeu passe par un générateur tiré de la graine :
// la même graine et les mêmes choix redonnent exactement la même partie. C'est ce qui permet de reprendre une
// partie fermée par erreur, d'envoyer un défi (même graine, même départ) et de rejouer un bug à l'identique.
import { nouvellePartie } from './etat.js';
import { piocher, jouer } from './moteur.js';

// mulberry32 : petit générateur rapide, assez bon pour un jeu (domaine public).
export function generateur(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function nouvelleGraine() {
  try { return crypto.getRandomValues(new Uint32Array(1))[0]; } catch { return Math.floor(Math.random() * 2 ** 32); }
}

// La graine s'écrit en base 36 dans les liens (sept caractères au plus).
export const graineEnTexte = (g) => (g >>> 0).toString(36);
export function lireGraine(texte) {
  if (typeof texte !== 'string' || !/^[0-9a-z]{1,7}$/.test(texte)) return null;
  const g = parseInt(texte, 36);
  return g >= 0 && g < 2 ** 32 ? g : null;
}

// Empreinte des contenus : une partie enregistrée avec d'autres cartes ne se rejouerait pas à l'identique.
export function empreinte(contenus) {
  let h = 2166136261;
  for (const c of contenus.cartes) for (const ch of c.id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(36);
}

export function creerPartie(contenus, graine = nouvelleGraine()) {
  const rng = generateur(graine);
  const e = nouvellePartie();
  e.graine = graine >>> 0;
  contenus.debut(e);
  const p = { graine: graine >>> 0, choix: '', e, rng, carte: null };
  p.carte = piocher(e, contenus, rng);
  return p;
}

// Joue la carte en cours puis pioche la suivante. Une carte d'information n'a qu'un choix, à droite.
export function avancer(p, contenus, cote) {
  if (!p.carte || p.e.fin) return p;
  const c = p.carte.info ? 'droite' : cote;
  jouer(p.e, p.carte, c, p.rng);
  p.choix += c === 'gauche' ? 'g' : 'd';
  p.carte = p.e.fin ? null : piocher(p.e, contenus, p.rng);
  return p;
}

export function rejouer(contenus, graine, choix) {
  const p = creerPartie(contenus, graine);
  for (const c of choix) {
    if (!p.carte || p.e.fin) break;
    avancer(p, contenus, c === 'g' ? 'gauche' : 'droite');
  }
  return p;
}
