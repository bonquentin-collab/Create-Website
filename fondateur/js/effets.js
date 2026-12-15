// Effets du jeu : tampon sur les décisions, variations qui s'envolent des jauges, billets qui tombent dans la
// trésorerie, secousse, compteurs. Tout passe par l'API Web Animations (compositeur : transform et opacity seulement)
// et rien ne se joue en mouvement réduit.

export const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
const calque = () => document.getElementById('effets') ?? document.body.appendChild(Object.assign(document.createElement('div'), { id: 'effets', className: 'effets-calque' }));
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));

// Un tampon qui s'écrase sur la carte : « SIGNÉ », « REFUSÉ »…
export async function tamponner(carte, texte, sens) {
  if (reduit || !carte) return;
  const t = document.createElement('div');
  t.className = `tampon ${sens > 0 ? 'oui' : 'non'}`;
  t.textContent = texte;
  carte.appendChild(t);
  t.animate([
    { transform: 'translate(-50%, -50%) rotate(-14deg) scale(2.4)', opacity: 0 },
    { transform: 'translate(-50%, -50%) rotate(-9deg) scale(.92)', opacity: 1, offset: 0.7 },
    { transform: 'translate(-50%, -50%) rotate(-9deg) scale(1)', opacity: 1 },
  ], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'forwards' });
  await pause(170);
  // Le coup de tampon fait ployer la pile.
  carte.parentElement?.animate([{ transform: 'none' }, { transform: 'translateY(3px) scale(.985)' }, { transform: 'none' }], { duration: 170, easing: 'ease-out' });
  await pause(260);
}

// Une étiquette qui s'élève depuis un élément : « +12 », « −3,4 pt ».
export function flotter(depuis, texte, classe = '') {
  if (reduit || !depuis) return;
  const r = depuis.getBoundingClientRect();
  const b = document.createElement('span');
  b.className = `flotte ${classe}`;
  b.textContent = texte;
  b.style.left = `${r.left + r.width / 2}px`;
  b.style.top = `${r.top + r.height * 0.3}px`;
  calque().appendChild(b);
  b.animate([
    { transform: 'translate(-50%, 6px) scale(.7)', opacity: 0 },
    { transform: 'translate(-50%, -14px) scale(1.08)', opacity: 1, offset: 0.25 },
    { transform: 'translate(-50%, -46px) scale(1)', opacity: 0 },
  ], { duration: 1500, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(() => b.remove());
}

// Un éclair autour d'un élément (vert si ça monte, rouge si ça baisse).
export function eclairer(el, hausse) {
  if (reduit || !el) return;
  el.animate([
    { boxShadow: `0 0 0 0 ${hausse ? 'rgba(63,214,160,.9)' : 'rgba(255,107,84,.95)'}` },
    { boxShadow: `0 0 0 10px ${hausse ? 'rgba(63,214,160,0)' : 'rgba(255,107,84,0)'}` },
  ], { duration: 700, easing: 'ease-out' });
}

// Des billets qui volent de la carte jusqu'à la jauge de trésorerie, sur une courbe.
export function pluieBillets(depuis, vers, n = 14) {
  if (reduit || !depuis || !vers) return;
  const a = depuis.getBoundingClientRect();
  const b = vers.getBoundingClientRect();
  const bx = b.left + b.width / 2, by = b.top + b.height / 2;
  for (let i = 0; i < n; i++) {
    const billet = document.createElement('i');
    billet.className = 'billet';
    const ax = a.left + a.width * (0.2 + 0.6 * Math.random()), ay = a.top + a.height * (0.25 + 0.4 * Math.random());
    billet.style.left = `${ax}px`; billet.style.top = `${ay}px`;
    calque().appendChild(billet);
    const dx = bx - ax, dy = by - ay, arc = -120 - Math.random() * 120, r0 = Math.random() * 60 - 30;
    billet.animate([
      { transform: `translate(-50%,-50%) rotate(${r0}deg) scale(.6)`, opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * 0.35}px), calc(-50% + ${dy * 0.35 + arc}px)) rotate(${r0 + 160}deg) scale(1.1)`, opacity: 1, offset: 0.4 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${r0 + 340}deg) scale(.35)`, opacity: 0.2 },
    ], { duration: 900 + Math.random() * 300, delay: i * 45, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'backwards' })
      .finished.then(() => billet.remove());
  }
}

export function secouer(el, force = 1) {
  if (reduit || !el) return;
  const f = 6 * force;
  el.animate([
    { transform: 'none' }, { transform: `translateX(${-f}px) rotate(-.4deg)` }, { transform: `translateX(${f}px) rotate(.3deg)` },
    { transform: `translateX(${-f * 0.6}px)` }, { transform: `translateX(${f * 0.3}px)` }, { transform: 'none' },
  ], { duration: 420, easing: 'ease-out' });
}

// Fait défiler un nombre affiché de a à b (formaté par fmt).
export function compter(el, a, b, fmt, duree = 900) {
  if (!el) return;
  if (reduit || a === b) { el.textContent = fmt(b); return; }
  const t0 = performance.now();
  const pas = (t) => {
    const k = Math.min(1, (t - t0) / duree);
    const v = a + (b - a) * (1 - (1 - k) ** 3);
    el.textContent = fmt(v);
    if (k < 1) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}
