// Image de résultat à partager (1080 × 1350, le format portrait des réseaux) : votre part à la fin,
// ce que vous pensiez toucher et ce que vous avez touché. Dessinée dans le navigateur, rien n'est envoyé.
import { euros, pct } from './contenus/fr/format.js';

export const ADRESSE = 'https://bonquentin-collab.github.io/Create-Website/fondateur/';

// Les textes du partage, communs à l'image et au message.
const ISSUES = {
  vente: (f, m) => `Vendue à ${f.acheteur} pour ${euros(f.prix)}, au mois ${m}.`,
  drag: (f, m) => `Vendue à ${f.acheteur} pour ${euros(f.prix)} sur décision du board, au mois ${m}.`,
  liquidite: (f, m) => `Vente forcée pour ${euros(f.prix)}, au mois ${m}.`,
  faillite: (f, m) => `Liquidation judiciaire au mois ${m}.`,
  equipe: (f, m) => `Toute l'équipe a démissionné au mois ${m}.`,
  produit: (f, m) => `Produit dépassé par la concurrence au mois ${m}.`,
  revoque: (f, m) => `Le board a nommé un autre CEO au mois ${m}.`,
};

export function resultat(e, fin, part) {
  const vente = fin.prix > 0;
  return {
    vente,
    prix: fin.prix,
    titre: `J'ai fini avec ${pct(part)} de ma boîte`,
    issue: (ISSUES[fin.type] ?? ISSUES.faillite)(fin, e.mois),
    naif: vente ? fin.naif + fin.encaisse : 0,
    reel: fin.reel,
    message: `J'ai fini avec ${pct(part)} de ma boîte et ${euros(fin.reel)} en poche${vente && fin.reel < (fin.naif + fin.encaisse) * 0.97 ? `, au lieu des ${euros(fin.naif + fin.encaisse)} promis par la cap table` : ''}. Dilution, le jeu du fondateur. Fais mieux avec la même graine :`,
  };
}

function lignes(x, texte, largeurMax) {
  const res = [];
  let ligne = '';
  for (const mot of texte.split(' ')) {
    const essai = ligne ? `${ligne} ${mot}` : mot;
    if (ligne && x.measureText(essai).width > largeurMax) { res.push(ligne); ligne = mot; } else ligne = essai;
  }
  if (ligne) res.push(ligne);
  return res;
}

// parts : [{ pct, couleur }] dans l'ordre de la galette (vous en premier).
export async function dessinerResultat(r, parts) {
  const css = getComputedStyle(document.documentElement);
  const v = (nom, defaut) => css.getPropertyValue(nom).trim() || defaut;
  const bureau = '#2b3a8c', surBureau = '#f2f4ff', doux = '#b9c2f0', papier = '#fbfbf8', encre = '#15182c';
  const croute = v('--galette-croute', '#b87a2e'), bord = v('--galette-bord', '#7a4f1d'), rouge = '#d2432b', stabilo = '#ffe14d';
  const police = '"Bricolage Grotesque", "Segoe UI", system-ui, sans-serif';
  try { await Promise.all([document.fonts.load(`800 80px ${police}`), document.fonts.load(`600 30px ${police}`)]); } catch { /* police de secours */ }

  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1350;
  const x = c.getContext('2d');
  const G = 84;
  x.fillStyle = bureau; x.fillRect(0, 0, 1080, 1350);

  x.fillStyle = surBureau; x.font = `800 46px ${police}`; x.fillText('Dilution', G, 118);
  x.fillStyle = doux; x.font = `600 26px ${police}`; x.fillText('le jeu du fondateur qui ne lisait pas ses term sheets', G, 160);

  // La galette, avec votre part détachée.
  const cx = 540, cy = 430, R = 190;
  x.beginPath(); x.arc(cx, cy, R + 14, 0, 2 * Math.PI); x.fillStyle = croute; x.fill();
  let a = -Math.PI / 2;
  parts.forEach((p, i) => {
    if (p.pct <= 0) return;
    const a1 = a + p.pct * 2 * Math.PI;
    const m = (a + a1) / 2, ecart = i === 0 && p.pct < 0.999 ? 22 : 0;
    const ox = cx + ecart * Math.cos(m), oy = cy + ecart * Math.sin(m);
    x.beginPath(); x.moveTo(ox, oy); x.arc(ox, oy, R, a, a1); x.closePath();
    x.fillStyle = p.couleur; x.fill(); x.lineWidth = 3; x.strokeStyle = bord; x.stroke();
    a = a1;
  });

  x.fillStyle = surBureau; x.font = `800 84px ${police}`;
  let y = 760;
  for (const l of lignes(x, r.titre, 1080 - 2 * G).slice(0, 2)) { x.fillText(l, G, y); y += 90; }
  x.fillStyle = doux; x.font = `600 32px ${police}`;
  for (const l of lignes(x, r.issue, 1080 - 2 * G).slice(0, 2)) { x.fillText(l, G, y); y += 42; }

  // Le verdict sur papier : ce que promettait la cap table, ce que vous touchez.
  const hy = Math.max(y + 24, 1000), h = 210;
  x.beginPath(); x.roundRect(G, hy, 1080 - 2 * G, h, 22); x.fillStyle = papier; x.fill();
  const col = (1080 - 2 * G) / 2;
  const montant = (texte, etiquette, px, barre) => {
    x.fillStyle = '#565b74'; x.font = `600 26px ${police}`; x.fillText(etiquette, px, hy + 62);
    x.fillStyle = barre ? '#565b74' : encre; x.font = `800 64px ${police}`; x.fillText(texte, px, hy + 146);
    if (barre) { const w = x.measureText(texte).width; x.fillStyle = rouge; x.fillRect(px, hy + 122, w, 6); }
  };
  const ecartVisible = r.vente && r.reel < r.naif * 0.97;
  if (r.vente && ecartVisible) {
    montant(euros(r.naif), 'Sur la cap table', G + 36, true);
    montant(euros(r.reel), 'Sur mon compte', G + col + 20, false);
    x.fillStyle = stabilo; x.fillRect(G + col + 20, hy + 160, Math.min(col - 56, x.measureText(euros(r.reel)).width), 10);
  } else if (r.vente) {
    montant(euros(r.prix), 'Prix de vente', G + 36, false);
    montant(euros(r.reel), 'Sur mon compte', G + col + 20, false);
  } else {
    montant(euros(r.reel), 'Sur mon compte', G + 36, false);
  }

  x.fillStyle = doux; x.font = `600 26px ${police}`;
  x.fillText(ADRESSE.replace('https://', ''), G, 1290);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}

// Partage natif avec l'image quand le navigateur le permet (téléphones), sinon téléchargement.
export async function partager(blob, r) {
  const fichier = new File([blob], 'dilution-resultat.png', { type: 'image/png' });
  const lien = r.lien ?? ADRESSE;
  const donnees = { title: 'Dilution, le jeu du fondateur', text: `${r.message} ${lien}` };
  try {
    if (navigator.canShare?.({ files: [fichier] })) { await navigator.share({ ...donnees, files: [fichier] }); return 'partage'; }
    if (navigator.share) { await navigator.share({ ...donnees, url: lien }); return 'partage'; }
  } catch (err) {
    if (err?.name === 'AbortError') return 'annule';
  }
  telecharger(blob);
  return 'telecharge';
}

export function telecharger(blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'dilution-resultat.png';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
