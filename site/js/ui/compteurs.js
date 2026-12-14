// Les chiffres défilent de zéro à leur valeur quand ils entrent à l'écran, une seule fois.
// Activation : poser data-compteurs sur un conteneur de la page (voir main.js).
// Sans IntersectionObserver ou avec prefers-reduced-motion: reduce, rien ne bouge : la valeur finale reste affichée.
// Un chiffre redessiné entre-temps par un module (réglage, case à cocher) n'est plus animé.

const CIBLES = [
  ".anneau__total", // centre de l'anneau des dépenses
  ".ruban__segment > span", // ruban « sur 100 € », en même temps que son déroulé
  ".barre__valeur", // valeurs au bout des barres
  ".chiffres dd", // chiffres clés
].join(", ");

const DUREE = 900; // ms, comme le déroulé du ruban
const DECALAGE = 60; // ms entre deux chiffres d'une même liste
const NOMBRE = /(\d{1,3}(?:([   ])\d{3})+|\d+)(?:,(\d+))?/;

const adoucir = (t) => 1 - (1 - t) ** 3;

function lireNombre(texte) {
  const m = texte.match(NOMBRE);
  if (!m) return null;
  const entier = m[1].replace(/[   ]/g, "");
  const decimales = m[3]?.length ?? 0;
  return {
    debut: m.index,
    fin: m.index + m[0].length,
    valeur: Number(`${entier}.${m[3] ?? "0"}`),
    decimales,
    separateur: m[2] ?? null, // espace des milliers d'origine, ou aucun (« 1672 »)
  };
}

function ecrire(n, valeur) {
  const [entier, dec] = valeur.toFixed(n.decimales).split(".");
  const groupe = n.separateur ? entier.replace(/\B(?=(\d{3})+(?!\d))/g, n.separateur) : entier;
  return dec ? `${groupe},${dec}` : groupe;
}

/** Prépare un élément : renvoie la fonction qui l'anime, ou null s'il n'a pas de chiffre. */
function preparer(el) {
  const noeud = [...el.childNodes].find((c) => c.nodeType === Node.TEXT_NODE && NOMBRE.test(c.data));
  if (!noeud) return null;
  const final = noeud.data;
  const n = lireNombre(final);
  if (!n || n.valeur === 0) return null;
  const avant = final.slice(0, n.debut);
  const apres = final.slice(n.fin);
  const texte = (v) => `${avant}${ecrire(n, v)}${apres}`;

  // Un lecteur d'écran lit la valeur finale, jamais les étapes : le texte animé est masqué pour lui
  // si l'élément ne l'est pas déjà.
  const visible = !el.closest("[aria-hidden='true'], svg[role='img']");
  let lecteur = null;
  if (visible) {
    lecteur = document.createElement("span");
    lecteur.className = "compteur-lecteur";
    lecteur.textContent = final;
    el.insertBefore(lecteur, noeud);
    const anime = document.createElement("span");
    anime.setAttribute("aria-hidden", "true");
    el.insertBefore(anime, noeud);
    anime.append(noeud);
  }
  noeud.data = texte(0);
  el.classList.add("compteur");

  const finir = () => {
    noeud.data = final;
    if (lecteur) {
      const anime = noeud.parentNode;
      lecteur.remove();
      anime.replaceWith(noeud);
    }
  };

  let fini = false;
  return {
    finir() {
      if (!fini) finir();
      fini = true;
    },
    lancer(retard) {
      const depart = performance.now() + retard;
      const image = (t) => {
        if (fini) return;
        if (!noeud.isConnected) return; // redessiné par son module : on laisse faire
        const p = Math.min(1, Math.max(0, (t - depart) / DUREE));
        noeud.data = texte(n.valeur * adoucir(p));
        if (p < 1) requestAnimationFrame(image);
        else this.finir();
      };
      requestAnimationFrame(image);
    },
  };
}

export function activerCompteurs(racine) {
  if (!("IntersectionObserver" in window)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const compteurs = new Map();
  for (const el of racine.querySelectorAll(CIBLES)) {
    const c = preparer(el);
    if (c) compteurs.set(el, c);
  }
  if (!compteurs.size) return;

  const observateur = new IntersectionObserver(
    (entrees) => {
      const visibles = entrees.filter((e) => e.isIntersecting).map((e) => e.target);
      for (const el of visibles) {
        observateur.unobserve(el);
        // Décalage selon le rang dans sa liste (barres, chiffres clés, segments du ruban).
        const rang = [...(el.closest("li, div")?.parentElement?.children ?? [])].indexOf(el.closest("li, div"));
        compteurs.get(el).lancer(Math.max(0, rang) * DECALAGE);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  for (const el of compteurs.keys()) observateur.observe(el);

  // À l'impression, tout s'affiche d'un coup.
  addEventListener("beforeprint", () => {
    for (const c of compteurs.values()) c.finir();
    observateur.disconnect();
  });
}
