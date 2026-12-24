// Musique de fond générée en direct avec Tone.js (MIT). Coupée par défaut : la bibliothèque (80 ko compressée)
// n'est téléchargée que lorsque le joueur clique sur « Musique ». Une nappe douce, une basse et quelques notes
// de piano tirées au hasard dans la gamme. L'humeur suit la partie : quand la trésorerie fond, les accords
// passent en mineur, le filtre se ferme et le tempo ralentit.

const ACCORDS = {
  serein: [['C3', 'E3', 'G3', 'B3'], ['A2', 'C3', 'E3', 'G3'], ['F2', 'A2', 'C3', 'E3'], ['G2', 'B2', 'D3', 'A3']],
  tendu: [['A2', 'C3', 'E3', 'G3'], ['F2', 'Ab2', 'C3', 'Eb3'], ['D2', 'F2', 'A2', 'C3'], ['E2', 'G#2', 'B2', 'D3']],
};
const GAMMES = {
  serein: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'],
  tendu: ['A4', 'C5', 'D5', 'E5', 'G5', 'A5'],
};

let Tone = null;
let chargement = null;
let joue = false;
let humeur = 'serein';
let tension = 0;
let parties = null;

function charger() {
  if (Tone) return Promise.resolve(Tone);
  chargement ??= new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = new URL('./vendor/tone.js', import.meta.url).href;
    s.onload = () => { Tone = globalThis.Tone; ok(Tone); };
    s.onerror = () => { chargement = null; ko(new Error('Tone.js introuvable')); };
    document.head.appendChild(s);
  });
  return chargement;
}

function construire() {
  const sortie = new Tone.Volume(-11).toDestination();
  const reverb = new Tone.Reverb({ decay: 6, wet: 0.45 }).connect(sortie);
  const filtre = new Tone.Filter(1400, 'lowpass').connect(reverb);
  const nappe = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 1.6, decay: 0.5, sustain: 0.6, release: 3 },
    volume: -10,
  }).connect(filtre);
  const basse = new Tone.MonoSynth({
    oscillator: { type: 'sine' }, filter: { Q: 1 },
    envelope: { attack: 0.05, decay: 0.4, sustain: 0.5, release: 1.2 }, volume: -8,
  }).connect(filtre);
  const piano = new Tone.Synth({
    oscillator: { type: 'sine' }, envelope: { attack: 0.005, decay: 0.8, sustain: 0, release: 1.4 }, volume: -12,
  }).connect(reverb);

  let mesure = 0;
  const boucleAccords = new Tone.Loop((t) => {
    const accord = ACCORDS[humeur][mesure % 4];
    nappe.triggerAttackRelease(accord, '1m', t, 0.5);
    basse.triggerAttackRelease(accord[0].replace(/\d/, (n) => String(Number(n) - 1)), '2n', t, 0.6);
    mesure++;
  }, '1m');
  const notes = new Tone.Loop((t) => {
    // Plus la partie est tendue, moins il y a de notes : le silence s'installe.
    if (Math.random() > 0.55 - tension * 0.35) return;
    const g = GAMMES[humeur];
    piano.triggerAttackRelease(g[Math.floor(Math.random() * g.length)], '8n', t + Math.random() * 0.05, 0.3 + Math.random() * 0.3);
  }, '4n');
  boucleAccords.start(0);
  notes.start('1m');
  return { sortie, filtre, boucles: [boucleAccords, notes] };
}

function appliquerHumeur() {
  if (!parties) return;
  parties.filtre.frequency.rampTo(1800 - tension * 1300, 4);
  Tone.getTransport().bpm.rampTo(76 - tension * 14, 6);
}

export const musiqueActive = () => joue;

// Allume ou coupe la musique. Doit être appelé depuis un clic (règle des navigateurs pour l'audio).
export async function basculerMusique() {
  if (joue) {
    joue = false;
    parties?.sortie.volume.rampTo(-60, 0.8);
    setTimeout(() => { if (!joue) Tone.getTransport().pause(); }, 900);
    return false;
  }
  await charger();
  await Tone.start();
  parties ??= construire();
  appliquerHumeur();
  parties.sortie.volume.value = -60;
  Tone.getTransport().start();
  parties.sortie.volume.rampTo(-11, 2);
  joue = true;
  return true;
}

// Humeur de la partie, de 0 (tout va bien) à 1 (la trésorerie est presque vide).
export function humeurMusique(t) {
  tension = Math.max(0, Math.min(1, t));
  humeur = tension > 0.5 ? 'tendu' : 'serein';
  appliquerHumeur();
}
