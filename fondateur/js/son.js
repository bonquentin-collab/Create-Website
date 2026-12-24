// Les sons du jeu, fabriqués par le code avec ZzFX (MIT) : aucun fichier à télécharger. Ils sont doux et courts,
// sans effet de vieux jeu vidéo : sinus et triangles filtrés, bruit adouci pour le papier. Un bouton les coupe,
// et le choix reste mémorisé. Le contexte audio n'est créé qu'au premier son, donc après un geste du joueur.
import { zzfxG } from './vendor/zzfx.js';

const CLE = 'dilution-son';
const lire = () => { try { return localStorage.getItem(CLE); } catch { return null; } };
let actif = lire() !== '0';
let ctx = null;
let sortie = null;

// Paramètres ZzFX : volume, hasard, fréquence, attaque, tenue, relâche, forme, courbe, glissé, glissé², saut de
// hauteur, moment du saut, répétition, bruit, modulation, écrasement, écho, volume tenu, déclin, trémolo,
// filtre (négatif : coupe les aigus ; positif : coupe les graves).
const SONS = {
  // Carte qui part : souffle de papier, bruit filtré qui monte un peu.
  glisse: [0.55, 0.1, 700, 0.03, 0.04, 0.12, 4, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0, 0, -1800],
  // Coup de tampon : un choc sourd, grave, avec un peu de grain.
  tampon: [1, 0.05, 72, 0.002, 0.03, 0.2, 0, 1, -1.5, 0, 0, 0, 0, 0.7, 0, 0, 0, 0.45, 0.04, 0, -900],
  // Un billet qui arrive : petit tintement clair.
  billet: [0.32, 0.2, 1250, 0.002, 0.01, 0.12, 1, 2, 0, 0, 380, 0.04, 0, 0, 0, 0, 0, 1, 0, 0, -4200],
  // La table tremble : grondement bas.
  secousse: [0.9, 0.1, 48, 0.01, 0.18, 0.35, 4, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8, 0, 0, -240],
  // Le choc de dilution : deux notes qui descendent, comme un « aïe ».
  choc: [0.6, 0, 233, 0.02, 0.18, 0.55, 1, 1.4, -0.06, 0, -58, 0.2, 0, 0, 0, 0, 0.1, 0.8, 0, 0, -1600],
  // Une jauge qui monte, une part qui baisse.
  hausse: [0.28, 0, 660, 0.005, 0.02, 0.1, 0, 1, 0, 0, 220, 0.05],
  baisse: [0.3, 0, 440, 0.005, 0.02, 0.15, 1, 1, 0, 0, -110, 0.05, 0, 0, 0, 0, 0, 1, 0, 0, -2600],
};
const note = (f, v = 0.4) => [v, 0, f, 0.01, 0.12, 0.45, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0.08, 0.7, 0.05, 0, -3200];

export function contexteAudio() {
  if (!ctx) {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    sortie = ctx.createGain();
    sortie.gain.value = 0.32;
    sortie.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function lancer(params, delai = 0) {
  const c = contexteAudio();
  if (!c) return;
  const b = zzfxG(...params);
  const buf = c.createBuffer(1, b.length, 44100);
  buf.getChannelData(0).set(b);
  const src = c.createBufferSource();
  src.buffer = buf;
  src.connect(sortie);
  src.start(c.currentTime + delai);
}

export function son(nom, delai = 0) {
  if (!actif || !SONS[nom]) return;
  try { lancer(SONS[nom], delai); } catch { /* audio indisponible : le jeu continue en silence */ }
}

// Quelques notes à la suite (fin de partie).
export function accord(frequences, ecart = 0.11, volume = 0.4) {
  if (!actif) return;
  try { frequences.forEach((f, i) => lancer(note(f, volume), i * ecart)); } catch { /* silence */ }
}

export const sonActif = () => actif;
export function basculerSon() {
  actif = !actif;
  try { localStorage.setItem(CLE, actif ? '1' : '0'); } catch { /* navigation privée */ }
  if (actif) son('hausse');
  return actif;
}
