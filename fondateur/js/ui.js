// Interface du jeu : rendu, glisser-déposer des cartes, fenêtres pédagogiques.
import { partVous, runway, jauges, feve } from './etat.js';
import { apercu, decrypter } from './moteur.js';
import { creerPartie, avancer, rejouer, empreinte, graineEnTexte, lireGraine } from './partie.js';
import { cascade } from './captable.js';
import { contenus, lignesTermSheet } from './contenus/fr/index.js';
import { terme } from './contenus/fr/lexique.js';
import { euros, eurosPrecis, pct, nombre, mois } from './contenus/fr/format.js';
import { portrait } from './portraits.js';
import { ICONES } from './icones.js';
import { galette } from './galette.js';
import { resultat, dessinerResultat, partager, telecharger, ADRESSE } from './partage.js';
import { tamponner, flotter, eclairer, pluieBillets, secouer, compter } from './effets.js';
import { son, accord, sonActif, basculerSon } from './son.js';
import { basculerMusique, humeurMusique } from './musique.js';

const $ = (id) => document.getElementById(id);
const stock = {
  lire(k) { try { return localStorage.getItem(k); } catch { return null; } },
  ecrire(k, v) { try { localStorage.setItem(k, v); } catch { /* navigation privée */ } },
};
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

let partie;
let e;
let carte;
// Défi reçu par lien : ce qu'a fait l'ami·e avec la même graine.
let defi = null;
let prof = stock.lire('dilution-prof') === '1';
let occupe = false;
let derniereEntreeVue = 0;
// Aperçus des deux choix de la carte en cours : calculés une fois par carte, pas à chaque mouvement du doigt.
let apercus = {};
const apercuDe = (cote) => (apercus[cote] ??= apercu(e, carte, cote));

const points = (x) => `${x > 0 ? '+' : '−'}${pct(Math.abs(x)).replace(' %', '')} pt`;
const texteRiche = (t) => (typeof t === 'function' ? t(e) : t ?? '')
  .replace(/\[\[([a-z]+)\|([^\]]+)\]\]/g, '<button type="button" class="terme" data-terme="$1">$2</button>');
const libelle = (l) => (typeof l === 'function' ? l(e) : l);

// ───────── Démarrage ─────────

function demarrer(graine, choix = '') {
  partAffichee = null; galettePrecedente = null;
  partie = choix ? rejouer(contenus, graine, choix) : creerPartie(contenus, graine);
  e = partie.e;
  derniereEntreeVue = choix ? e.journal.length : 0;
  construireJauges();
  enregistrer();
  suivante();
}

function suivante() {
  carte = partie.carte;
  occupe = false;
  // La musique se fait plus sombre quand il reste moins d'un an de trésorerie.
  humeurMusique(e.fin ? 0 : (12 - Math.min(12, runway(e))) / 10);
  rendre();
  if (e.fin) afficherFin();
}

// ───────── Partie enregistrée, défi par lien ─────────

const CLE_PARTIE = 'dilution-partie';
const VERSION = empreinte(contenus);
function enregistrer() {
  if (e.fin) { try { localStorage.removeItem(CLE_PARTIE); } catch { /* rien */ } return; }
  stock.ecrire(CLE_PARTIE, JSON.stringify({ g: partie.graine, c: partie.choix, v: VERSION }));
}
function partieEnregistree() {
  try {
    const s = JSON.parse(stock.lire(CLE_PARTIE) || 'null');
    if (s && s.v === VERSION && Number.isInteger(s.g) && /^[gd]*$/.test(s.c) && s.c.length) return s;
  } catch { /* enregistrement illisible : on repart de zéro */ }
  return null;
}
const entier = (x, max) => (/^\d{1,9}$/.test(x ?? '') && Number(x) <= max ? Number(x) : null);
function lireDefi() {
  const q = new URLSearchParams(location.search);
  const g = lireGraine(q.get('defi'));
  if (g === null) return null;
  return { graine: g, part: entier(q.get('part'), 1000), gain: entier(q.get('gain'), 1e9) };
}
function lienDefi(part, gain) {
  return `${ADRESSE}?defi=${graineEnTexte(partie.graine)}&part=${Math.round(part * 1000)}&gain=${Math.round(gain / 1000)}`;
}
function bandeau(html) {
  const b = $('bandeau-partie');
  b.innerHTML = html;
  b.hidden = !html;
}
function lancer() {
  defi = lireDefi();
  if (defi) {
    history.replaceState(null, '', location.pathname);
    demarrer(defi.graine);
    const cible = defi.part !== null ? ` Votre ami·e a fini avec <b>${pct(defi.part / 1000)}</b>${defi.gain !== null ? ` et <b>${euros(defi.gain * 1000)}</b> en poche` : ''}.` : '';
    bandeau(`<span><b>Défi.</b> Même graine de départ que votre ami·e : mêmes tirages tant que vous faites les mêmes choix.${cible}</span>`);
    return;
  }
  const s = partieEnregistree();
  if (s) {
    demarrer(s.g, s.c);
    if (!e.fin) {
      bandeau(`<span>Partie reprise au mois ${e.mois}.</span><button class="outil discret" type="button" data-action="nouvelle">Nouvelle partie</button>`);
      return;
    }
  }
  demarrer();
}

// ───────── Jauges ─────────

const NOMS_JAUGES = [['tresorerie', 'Trésorerie'], ['equipe', 'Équipe'], ['produit', 'Produit'], ['investisseurs', 'Investisseurs']];

function construireJauges() {
  $('jauges').innerHTML = `${NOMS_JAUGES.map(([k, n]) => `
    <div class="jauge" data-jauge="${k}" role="meter" aria-label="${n}" aria-valuemin="0" aria-valuemax="100">
      <i class="apercu"></i>${ICONES[k]}
      <div class="tube"><i></i></div><span class="nom">${n}</span>
    </div>`).join('')}
    <button type="button" class="jauge-galette" id="galette" title="Votre part du capital. La fève indique qui contrôle le board.">
      <i class="apercu"></i><span class="dessin"></span>
      <span><span class="chiffre" id="part"></span><span class="legende">votre part<br>de la galette</span></span>
    </button>`;
  $('galette').addEventListener('click', ouvrirJournal);
}

function rendreJauges() {
  const g = jauges(e);
  for (const [k] of NOMS_JAUGES) {
    const el = document.querySelector(`[data-jauge="${k}"]`);
    el.querySelector('.tube i').style.height = `${g[k]}%`;
    el.classList.toggle('basse', g[k] < 22);
    el.setAttribute('aria-valuenow', Math.round(g[k]));
  }
  const parts = ordreTable().map((d) => ({ id: d.id, categorie: d.categorie, pct: d.actions / totalActions() }));
  animerGalette(parts);
  const p = $('part');
  const v = partVous(e);
  if (partAffichee !== null && Math.abs(partAffichee - v) > 0.00005 && !reduit) {
    p.classList.remove('bouge'); void p.offsetWidth; p.classList.add('bouge');
    compter(p, partAffichee, v, (x) => pct(x), 900);
  } else p.textContent = pct(v);
  partAffichee = v;
}

// La galette se redécoupe en douceur : les parts glissent de l'ancienne répartition à la nouvelle.
let partAffichee = null;
let galettePrecedente = null;
let galetteImage = 0;
function animerGalette(parts) {
  const opts = { taille: innerWidth < 900 ? 52 : 92, feve: feve(e) === 'investisseurs' ? 'investisseurs' : 'vous' };
  const zone = $('galette').querySelector('.dessin');
  const avant = galettePrecedente;
  galettePrecedente = parts;
  cancelAnimationFrame(galetteImage);
  const change = avant && (avant.length !== parts.length || avant.some((p, i) => p.id !== parts[i]?.id || Math.abs(p.pct - parts[i].pct) > 0.0005));
  if (!change || reduit) { zone.innerHTML = galette(parts, opts); return; }
  const ancien = new Map(avant.map((p) => [p.id, p.pct]));
  const t0 = performance.now();
  const pas = (t) => {
    const k = Math.min(1, (t - t0) / 800);
    const f = 1 - (1 - k) ** 3;
    zone.innerHTML = galette(parts.map((p) => ({ ...p, pct: (ancien.get(p.id) ?? 0) + (p.pct - (ancien.get(p.id) ?? 0)) * f })), opts);
    if (k < 1) galetteImage = requestAnimationFrame(pas);
  };
  galetteImage = requestAnimationFrame(pas);
}

function montrerApercu(cote) {
  const zone = $('jauges');
  zone.querySelectorAll('.apercu').forEach((a) => a.classList.remove('on', 'petit'));
  zone.classList.toggle('apercu-actif', !!cote);
  if (!cote || !carte) return;
  const a = apercuDe(cote);
  for (const [k] of NOMS_JAUGES) {
    if (!a[k]) continue;
    const dot = zone.querySelector(`[data-jauge="${k}"] .apercu`);
    dot.classList.add('on');
    if (a[k] === 1) dot.classList.add('petit');
  }
  const montrerPart = a.part || (prof && (Math.abs(a.partReelle) > 0.0005 || a.differee));
  if (montrerPart) $('galette').querySelector('.apercu').classList.add('on');
}

// Les jauges touchées par un choix, en petites icônes dans le bandeau de la carte : on les voit sous le doigt,
// sans lever les yeux vers les jauges. Comme les points, elles disent ce qui bouge, pas dans quel sens.
function effetsChoix(cote) {
  if (!carte || (carte.info && cote === 'gauche')) return '';
  const a = apercuDe(cote);
  const montrerPart = a.part || (prof && (Math.abs(a.partReelle) > 0.0005 || a.differee));
  const icones = NOMS_JAUGES.filter(([k]) => a[k]).map(([k, n]) => `<span class="effet${a[k] === 2 ? ' fort' : ''}" title="${n}">${ICONES[k]}</span>`);
  if (montrerPart) icones.push('<span class="effet fort part" title="Votre part">%</span>');
  return icones.length ? `<span class="effets">${icones.join('')}</span>` : '';
}

// ───────── Colonne de droite ─────────

const totalActions = () => e.table.reduce((s, d) => s + d.actions, 0);
function ordreTable() {
  const rang = (d) => (d.id === 'vous' ? 0 : d.categorie === 'fondateur' ? 1 : d.categorie === 'esop' ? 2 : 3);
  return [...e.table].filter((d) => d.actions > 0).sort((a, b) => rang(a) - rang(b) || b.actions - a.actions);
}
const couleur = (d) => (d.id === 'vous' ? 'var(--galette)' : d.categorie === 'fondateur' ? 'var(--galette-2)' : d.categorie === 'esop' ? 'var(--part-esop)' : 'var(--part-inv)');

function decrirePref(p) {
  return `préférence ${String(p.multiple).replace('.', ',')}x ${p.participatif ? (p.plafond ? `participative (plafond ${p.plafond}x)` : 'participative') : 'non participative'} sur ${euros(p.investi)}`;
}

function rendreTable() {
  const T = totalActions();
  $('captable').innerHTML = ordreTable().map((d) => `
    <li class="${d.id === 'vous' ? 'vous' : ''}"><i class="pastille" style="background:${couleur(d)}"></i>
      <span>${d.nom}${d.pref ? `<span class="pref">${decrirePref(d.pref)}</span>` : ''}</span>
      <span class="pct">${pct(d.actions / T)}</span></li>`).join('')
    + e.notes.map((n) => `
    <li class="attente"><i class="pastille" style="background:var(--part-inv)"></i>
      <span>${n.nom}<span class="pref">${euros(n.montant)} en attente de conversion${n.plafondValo ? `, plafond ${euros(n.plafondValo)}` : ''}</span></span>
      <span class="pct">0,0 %</span></li>`).join('');

  const r = runway(e);
  $('kpis').innerHTML = [
    ['Trésorerie', euros(e.tresorerie)],
    ['Runway', mois(r)],
    ['MRR', euros(e.mrr)],
    ['Burn mensuel', euros(e.burn + (e.dette?.mensualite ?? 0))],
    ...(e.derniere ? [['Dernière post-money', euros(e.derniere.postMoney)]] : []),
    ...(e.encaisse ? [['Déjà encaissé', euros(e.encaisse)]] : []),
  ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

  const b = e.board;
  const f = feve(e);
  $('board').innerHTML = `${'<i class="siege f"></i>'.repeat(b.fondateurs)}${'<i class="siege i"></i>'.repeat(b.investisseurs)}${'<i class="siege n"></i>'.repeat(b.independants)}
    <span>&nbsp;${f === 'vous' ? 'la fève est à vous : vous contrôlez le board' : f === 'partage' ? "égalité : l'indépendant fait la majorité" : 'les investisseurs ont la majorité du board'}</span>`;
}

// ───────── La carte ─────────

function etapeEnCours() {
  if (e.levee) return `Levée ${contenus.cadre.etapes[e.levee.etapeCible]} en cours`;
  return e.etape === 0 ? 'Pré-seed' : `Après la ${contenus.cadre.etapes[e.etape]}`;
}

function corpsCarte() {
  if (carte.type === 'offre') {
    const o = carte.offre;
    const lignes = lignesTermSheet(o).map((l) => `<tr><th>${l.cle}</th><td>${prof && l.piege ? `<span class="piege">${l.val}</span>` : l.val}</td></tr>`).join('');
    return `<p class="ts-titre">Term sheet, strictement confidentielle</p>
      <p class="ts-fonds">${o.nom}${o.negociee ? ' <span class="ts-petit">après négociation</span>' : ''}</p>
      <table class="ts">${lignes}</table><p class="ts-petit">${texteRiche(libelle(carte.texte))}</p>`;
  }
  if (carte.type === 'sortie') {
    return `<p class="ts-titre">Offre de rachat${carte.sortie.acquihire ? ' (acqui-hire)' : ''}</p><p class="prix-sortie">${euros(carte.sortie.prix)}</p><p>${texteRiche(libelle(carte.texte))}</p>`;
  }
  return `<p>${texteRiche(libelle(carte.texte))}</p>`;
}

function rendre() {
  const cal = $('calendrier');
  const moisAvant = Number(cal.dataset.mois ?? e.mois);
  cal.innerHTML = `<strong>Mois ${e.mois}</strong>${etapeEnCours()}`;
  cal.dataset.mois = e.mois;
  if (e.mois > moisAvant && !reduit) cal.querySelector('strong').animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
  rendreJauges();
  rendreTable();
  if (!carte) return;
  const qui = libelle(carte.qui);
  const r = contenus.roles[qui] ?? contenus.roles.marche;
  // Les cartes de récit portent le portrait en grand ; les term sheets et offres de rachat restent des documents.
  const illustree = carte.type !== 'offre' && carte.type !== 'sortie';
  $('qui').innerHTML = `${illustree ? '' : portrait(qui, 58)}<div><strong>${r.nom}</strong><span>${r.role}</span></div>`;
  apercus = {};
  const el = $('carte');
  // La nouvelle carte monte de la pioche, sans revenir de là où l'ancienne est partie.
  el.className = `carte sans-transition${carte.info ? ' info' : ''}${illustree ? ' illustree' : ''}`;
  el.style.transform = '';
  el.style.opacity = '';
  void el.offsetWidth;
  el.classList.remove('sans-transition');
  if (!reduit) el.classList.add('arrivee');
  const g = libelle(carte.g.label);
  const d = libelle(carte.d.label);
  el.innerHTML = `<div class="bandeau-choix gauche"><span>${g}</span>${effetsChoix('gauche')}</div><div class="bandeau-choix droite"><span>${d}</span>${effetsChoix('droite')}</div>
    <div class="contenu">${corpsCarte()}</div>${illustree ? `<div class="illustration">${portrait(qui, 132)}</div>` : ''}`;
  $('btn-g').innerHTML = carte.info ? '' : `<kbd>←</kbd> ${g}`;
  $('btn-d').innerHTML = carte.info ? `${d} <kbd>→</kbd>` : `${d} <kbd>→</kbd>`;
  $('btn-g').hidden = !!carte.info;

  const outils = [];
  if (carte.type === 'offre') outils.push('<button class="outil" type="button" data-action="decrypter">Décrypter cette offre</button>');
  if (carte.type === 'sortie') outils.push('<button class="outil" type="button" data-action="sortie">Qui toucherait quoi ?</button>');
  if (carte.calcul) outils.push('<button class="outil" type="button" data-action="calcul">Voir le calcul</button>');
  $('outils').innerHTML = outils.join('');
  rendrePourquoi();
  montrerApercu(null);
}

// Le ruban « Pourquoi ? » : la dernière variation de votre part.
function rendrePourquoi() {
  const entrees = e.journal.filter((j) => j.type === 'dilution' && Math.abs(j.apres - j.avant) > 0.0005);
  const z = $('pourquoi');
  if (!entrees.length) { z.hidden = true; return; }
  const j = entrees[entrees.length - 1];
  const delta = j.apres - j.avant;
  z.hidden = false;
  z.innerHTML = `<b class="${delta > 0 ? 'hausse' : ''}">${points(delta)}</b><span>${j.titre}. <span class="lien" role="button" tabindex="0">Pourquoi ?</span></span>`;
  z.onclick = () => (j.calcul ? ouvrirCalcul(j.calcul, j) : ouvrirJournal());
}

// ───────── Choisir ─────────

// Ce qu'il faut tamponner : seulement les décisions qui engagent (term sheets, offres de rachat).
function texteTampon(cote) {
  if (carte.type === 'offre') return cote === 'droite' ? 'Signé' : carte.offre.negociee ? 'Refusé' : 'À négocier';
  if (carte.type === 'sortie') return cote === 'droite' ? 'Vendu' : 'Refusé';
  return null;
}

async function choisir(cote, vitesse = 0) {
  if (occupe || !carte || e.fin) return;
  if (carte.info) cote = 'droite';
  occupe = true;
  const el = $('carte');
  const sens = cote === 'gauche' ? -1 : 1;
  const tampon = texteTampon(cote);
  if (tampon) {
    son('tampon', reduit ? 0 : 0.15);
    el.classList.remove('penche');
    await tamponner(el, tampon, sens);
  }
  el.classList.remove('arrivee', 'penche', 'pret');
  el.classList.add('sortie-anim');
  son('glisse');
  // Lancée fort, la carte part plus vite.
  el.style.transitionDuration = vitesse > 1.2 ? '.18s' : '';
  el.style.transform = `perspective(900px) translateX(${sens * Math.max(560, innerWidth * 0.7)}px) translateY(40px) rotate(${sens * 24}deg) rotateY(${sens * 18}deg)`;
  el.style.opacity = '0';
  const avant = { jauges: jauges(e), part: partVous(e), tresorerie: e.tresorerie, journal: e.journal.length };
  setTimeout(() => {
    el.classList.remove('sortie-anim');
    el.style.transitionDuration = '';
    avancer(partie, contenus, cote);
    if (!defi) bandeau('');
    enregistrer();
    suivante();
    apresCoup(avant);
  }, reduit ? 0 : vitesse > 1.2 ? 170 : 260);
}

// Après chaque choix : ce qui a bougé s'envole des jauges, l'argent levé tombe dans la trésorerie, les gros coups
// secouent la table, et une levée qui dilue plus que prévu ouvre la fenêtre du calcul.
function apresCoup(avant) {
  const apres = jauges(e);
  let pire = 0;
  for (const [k] of NOMS_JAUGES) {
    const d = Math.round(apres[k] - avant.jauges[k]);
    if (Math.abs(d) < 2) continue;
    const el = document.querySelector(`[data-jauge="${k}"]`);
    flotter(el?.querySelector('.tube'), `${d > 0 ? '+' : '−'}${Math.abs(d)}`, d > 0 ? 'hausse' : 'baisse');
    eclairer(el?.querySelector('.tube'), d > 0);
    pire = Math.min(pire, d);
  }
  const dp = partVous(e) - avant.part;
  if (Math.abs(dp) > 0.0005) flotter($('part'), points(dp), dp > 0 ? 'hausse' : 'baisse fort');
  const gainJauge = NOMS_JAUGES.some(([k]) => apres[k] - avant.jauges[k] >= 2);
  if (dp < -0.0005 || pire <= -2) son('baisse', 0.25);
  else if (gainJauge || dp > 0.0005) son('hausse', 0.25);
  const gain = e.tresorerie - avant.tresorerie;
  if (gain > 150_000 && gain > Math.abs(avant.tresorerie) * 0.4) {
    pluieBillets($('carte'), document.querySelector('[data-jauge="tresorerie"] .tube'), Math.min(22, 8 + Math.round(gain / 400_000)));
    for (let i = 0; i < 6; i++) son('billet', 0.55 + i * 0.13 + Math.random() * 0.05);
  }
  if (pire <= -15 || dp < -0.05) { secouer(document.querySelector('.plateau'), pire <= -25 ? 1.4 : 1); son('secousse'); }

  if (e.fin) return;
  const nouvelles = e.journal.slice(avant.journal);
  const levee = nouvelles.find((j) => j.type === 'dilution' && j.calcul?.type === 'levee');
  if (levee && cache(levee.calcul).length && levee.calcul.escalier.naive - levee.calcul.escalier.apres > 0.003) {
    setTimeout(() => { if (!$('fenetre').open) ouvrirChoc(levee.calcul); }, reduit ? 0 : 1100);
  }
}

// Glisser : la carte suit le doigt (une écriture par image), penche autour d'un pivot sous la carte, annonce le choix
// et ses effets dès qu'on s'écarte, et se décide au-delà d'un seuil ou sur un geste vif. Relâchée avant, elle revient
// avec un léger rebond. À la souris, survoler un bord de la carte la penche déjà de ce côté.
const SEUIL = 110;
function brancherGlisser() {
  const el = $('carte');
  let x0 = null;
  let dx = 0;
  let image = 0;
  let pret = false;
  let traces = [];
  let penche = null;

  const bandeaux = (v) => {
    const g = el.querySelector('.bandeau-choix.gauche');
    const d = el.querySelector('.bandeau-choix.droite');
    if (!g || !d) return;
    g.style.opacity = v < 0 ? Math.min(1, -v / SEUIL) : 0;
    d.style.opacity = v > 0 ? Math.min(1, v / SEUIL) : 0;
  };
  const dessiner = () => {
    image = 0;
    el.style.transform = `perspective(900px) translateX(${dx}px) translateY(${Math.abs(dx) * 0.06}px) rotate(${dx / 16}deg) rotateY(${Math.max(-16, Math.min(16, dx / 12))}deg)`;
    bandeaux(dx);
    const cote = Math.abs(dx) > 24 ? (dx < 0 ? 'gauche' : 'droite') : null;
    montrerApercu(cote);
    const p = Math.abs(dx) > SEUIL;
    if (p !== pret) {
      pret = p;
      el.classList.toggle('pret', p);
      if (p) navigator.vibrate?.(8);
    }
  };
  const relacher = () => {
    el.style.transform = '';
    bandeaux(0);
    el.classList.remove('pret');
    pret = false;
    montrerApercu(null);
  };

  el.addEventListener('pointerdown', (ev) => {
    if (occupe || ev.target.closest('button') || ev.button > 0) return;
    x0 = ev.clientX; dx = 0; traces = [[ev.timeStamp, ev.clientX]];
    penche = null;
    el.setPointerCapture(ev.pointerId);
    el.classList.remove('arrivee', 'penche');
    el.classList.add('drag');
  });
  el.addEventListener('pointermove', (ev) => {
    if (x0 === null) {
      // Survol à la souris : pencher la carte vers le bord survolé, et montrer ce choix.
      if (ev.pointerType !== 'mouse' || occupe || reduit) return;
      const r = el.getBoundingClientRect();
      const f = (ev.clientX - r.left) / r.width;
      const cote = f < 0.3 && !carte?.info ? 'gauche' : f > 0.7 ? 'droite' : null;
      if (cote === penche) return;
      penche = cote;
      el.classList.toggle('penche', !!cote);
      el.style.transform = cote ? `rotate(${cote === 'gauche' ? -2.5 : 2.5}deg)` : '';
      bandeaux(cote ? (cote === 'gauche' ? -0.75 : 0.75) * SEUIL : 0);
      montrerApercu(cote);
      return;
    }
    dx = ev.clientX - x0;
    if (carte?.info) dx = Math.max(0, dx);
    traces.push([ev.timeStamp, ev.clientX]);
    if (traces.length > 6) traces.shift();
    if (!image) image = requestAnimationFrame(dessiner);
  });
  el.addEventListener('pointerleave', () => {
    if (x0 !== null || !penche) return;
    penche = null;
    el.classList.remove('penche');
    relacher();
  });
  const fin = () => {
    if (x0 === null) return;
    x0 = null;
    if (image) { cancelAnimationFrame(image); image = 0; }
    el.classList.remove('drag');
    // Vitesse sur les derniers mouvements (px/ms) : un geste vif suffit, même court.
    const [t0, xa] = traces[0];
    const [t1, xb] = traces[traces.length - 1];
    const vitesse = t1 > t0 ? (xb - xa) / (t1 - t0) : 0;
    const vif = Math.abs(vitesse) > 0.6 && Math.abs(dx) > 40 && Math.sign(vitesse) === Math.sign(dx);
    if (Math.abs(dx) > SEUIL || vif) choisir(dx < 0 ? 'gauche' : 'droite', Math.abs(vitesse));
    else { el.classList.add('rebond'); relacher(); setTimeout(() => el.classList.remove('rebond'), 450); }
  };
  el.addEventListener('pointerup', fin);
  el.addEventListener('pointercancel', fin);

  for (const [id, cote] of [['btn-g', 'gauche'], ['btn-d', 'droite']]) {
    const b = $(id);
    b.addEventListener('click', () => choisir(cote));
    b.addEventListener('pointerenter', () => montrerApercu(cote));
    b.addEventListener('focus', () => montrerApercu(cote));
    b.addEventListener('pointerleave', () => montrerApercu(null));
    b.addEventListener('blur', () => montrerApercu(null));
  }
  addEventListener('keydown', (ev) => {
    if ($('fenetre').open || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === 'ArrowLeft' && !carte?.info) choisir('gauche');
    if (ev.key === 'ArrowRight') choisir('droite');
  });
}

// ───────── Fenêtres ─────────

function ouvrir(html, { large = false } = {}) {
  const f = $('fenetre');
  f.classList.toggle('large', large);
  $('fenetre-contenu').innerHTML = html;
  if (!f.open) f.showModal();
  f.querySelector('.fenetre-corps').scrollTop = 0;
}

function etapesCalcul(d) {
  const o = d.offre;
  const nouvelles = o.montant / d.prix;
  const etapes = [];
  etapes.push(`<b>Avant la levée.</b> L'entreprise compte ${nombre(d.actionsAvant)} actions. Vous en détenez ${pct(d.avant)}.`);
  if (d.ajoutPool > 0 && o.poolPreMoney) {
    etapes.push(`<b>Le pool BSPCE est créé avant la levée.</b> Pour qu'il pèse ${pct(o.poolCible, 0)} après la levée, on crée ${nombre(d.ajoutPool)} actions. Seuls les actionnaires actuels en paient le prix.
      <div class="formule">pré-money effective = ${euros(o.preMoney)} − valeur du pool ${euros(d.valeurPool)} = <span class="piege">${euros(d.preMoneyEffective)}</span></div>`);
  }
  etapes.push(`<b>Le prix par action.</b>
    <div class="formule">${euros(o.preMoney)} ÷ ${nombre(d.actionsAvant + (o.poolPreMoney ? d.ajoutPool : 0))} actions = <span class="surligne">${eurosPrecis(d.prix)} par action</span></div>`);
  etapes.push(`<b>Les actions du fonds.</b>
    <div class="formule">${euros(o.montant)} ÷ ${eurosPrecis(d.prix)} = ${nombre(nouvelles)} actions <em>soit ${pct(d.partInvestisseur)} du capital après la levée</em></div>`);
  for (const c of d.conversions) {
    const parPlafond = c.prixPlafond !== null && c.prixPlafond < c.prixDecote;
    etapes.push(`<b>${c.nom} se convertit.</b> Prix décoté : ${eurosPrecis(d.prix)} × ${pct(1 - c.decote, 0)} = ${eurosPrecis(c.prixDecote)}.${c.prixPlafond !== null ? ` Prix plafond : ${euros(c.plafondValo)} ÷ ${nombre(d.actionsAvant)} actions = ${eurosPrecis(c.prixPlafond)}.` : ''} On retient le plus bas${parPlafond ? ', le plafond' : ', la décote'}.
      <div class="formule">${euros(c.montant)} ÷ ${eurosPrecis(c.prix)} = <span class="piege">${nombre(c.actions)} actions</span>${parPlafond ? ` <em>${(c.prixDecote / c.prix).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} fois plus qu'avec la seule décote</em>` : ''}</div>`);
  }
  for (const a of d.ajustements) {
    etapes.push(`<b>L'anti-dilution de ${a.nom} se déclenche</b> (${a.mode === 'ratchet' ? 'ratchet total' : 'moyenne pondérée'}) : le prix baisse par rapport à sa levée, il reçoit gratuitement des actions en plus.
      <div class="formule"><span class="piege">+ ${nombre(a.actionsAjoutees)} actions</span> <em>payées par tous les autres actionnaires</em></div>`);
  }
  etapes.push(`<b>Votre part.</b>
    <div class="formule">${pct(d.avant)} <em>avant</em> → <span class="surligne">${pct(d.apres)}</span> <em>après. Une règle de trois sur ${euros(o.montant)} pour ${euros(o.preMoney + o.montant)} post-money promettait ${pct(d.partNaive)}.</em></div>`);
  return `<ol class="etapes">${etapes.map((x) => `<li><div>${x}</div></li>`).join('')}</ol>`;
}

function tableauVente(d) {
  return `<table class="compare"><thead><tr><th>Prix de vente</th><th>Votre % × prix</th><th>Ce que vous touchez</th><th>Ce que touche ${d.offre.nom}</th></tr></thead><tbody>
    ${d.scenarios.map((s) => `<tr><td>${euros(s.prix)}</td><td>${euros(s.naif)}</td><td class="${s.reel < s.naif * 0.97 ? 'ecart' : ''}">${euros(s.reel)}</td><td>${euros(s.investisseur)} <span class="note">(${s.modeInvestisseur})</span></td></tr>`).join('')}
  </tbody></table>
  <p class="note" style="margin-top:14px">« Votre % × prix » est ce qu'on imagine en regardant la cap table. La cascade réelle sert d'abord les préférences de liquidation.</p>`;
}

function ouvrirDecrypter(onglet = 'signez') {
  const d = decrypter(e, carte.offre);
  const lignes = lignesTermSheet(carte.offre).map((l) => {
    const t = l.terme ? terme(l.terme) : null;
    return `<div class="${l.piege ? 'piege-ligne' : ''}"><dt>${l.cle} : ${l.val}</dt>${t ? `<dd class="explique">${t.definition} ${l.piege ? `<b>Le piège :</b> ${t.piege}` : ''} <button type="button" class="lien" data-terme="${t.id}">Lexique</button></dd>` : ''}</div>`;
  }).join('');
  const contenu = { signez: `<dl class="lignes-ts">${lignes}</dl>`, calcul: etapesCalcul(d), vente: tableauVente(d) }[onglet];
  ouvrir(`<h2>Décrypter l'offre de ${carte.offre.nom}</h2>
    <p class="sous">Ce que la term sheet annonce, et ce qu'elle fait vraiment à votre part : ${pct(d.avant)} → ${pct(d.apres)}.</p>
    <div class="onglets" role="tablist">
      ${[['signez', 'Ce que vous signez'], ['calcul', 'Le calcul'], ['vente', 'À la vente']].map(([k, n]) => `<button role="tab" type="button" data-onglet="${k}" aria-selected="${k === onglet}">${n}</button>`).join('')}
    </div>${contenu}`);
}

// ───────── Le choc de dilution ─────────

// Les marches cachées de l'escalier : tout ce qui dilue en plus de l'argent du nouveau fonds.
const cache = (d) => (d.escalier?.marches ?? []).filter((m) => !m.attendue && m.delta < -0.00005);
const NOMS_MARCHES = (d) => ({
  investisseur: `L'argent de ${d.offre.nom}`,
  pool: 'Le pool BSPCE',
  antiDilution: "L'anti-dilution",
  conversion: d.conversions.length > 1 ? 'Les BSA AIR' : `Le BSA AIR${d.conversions[0] ? ` (${d.conversions[0].nom.replace(/ ?\(BSA AIR\)/, '')})` : ''}`,
});
const COURTS = { investisseur: 'Argent du fonds', pool: 'Pool BSPCE', antiDilution: 'Anti-dilution', conversion: 'BSA AIR' };

// L'escalier : votre part avant, chaque mécanisme qui la fait baisser, votre part après. La ligne pointillée est ce
// que promettait la règle de trois.
// Sur téléphone, les noms de colonnes passent sur deux lignes.
function nomColonne(nom, x, etroit) {
  const i = nom.indexOf(' ');
  if (!etroit || i < 0) return nom;
  return `<tspan x="${x.toFixed(1)}">${nom.slice(0, i)}</tspan><tspan x="${x.toFixed(1)}" dy="14">${nom.slice(i + 1)}</tspan>`;
}

function escalierSvg(d) {
  const esc = d.escalier;
  const cols = [{ cle: 'avant', haut: esc.avant, bas: 0 }];
  let cumul = esc.avant;
  for (const m of esc.marches) { cols.push({ cle: m.cle, haut: cumul, bas: cumul + m.delta, delta: m.delta, attendue: m.attendue }); cumul += m.delta; }
  cols.push({ cle: 'apres', haut: esc.apres, bas: 0 });
  const etroit = matchMedia('(max-width: 600px)').matches;
  const W = etroit ? 360 : 640, H = etroit ? 300 : 290, g = etroit ? 36 : 46, b = etroit ? 52 : 40, haut = 46;
  const pas = (W - g - 10) / cols.length, lb = Math.min(74, pas * 0.62);
  const Y = (p) => haut + (H - haut - b) * (1 - p / esc.avant);
  const X = (i) => g + pas * i + (pas - lb) / 2;
  const graduations = [0, esc.avant / 2, esc.avant].map((p) => `<path d="M${g} ${Y(p).toFixed(1)}H${W - 10}" class="grille"/><text x="${g - 8}" y="${(Y(p) + 4).toFixed(1)}" text-anchor="end">${pct(p, 0)}</text>`).join('');
  const barres = cols.map((c, i) => {
    const y = Y(c.haut), h = Math.max(2, Y(c.bas) - Y(c.haut));
    const classe = c.cle === 'avant' || c.cle === 'apres' ? 'pleine' : c.attendue ? 'attendue' : 'cachee';
    const etiquette = c.delta !== undefined ? points(c.delta) : pct(c.haut);
    const lien = i < cols.length - 1 ? `<path class="lien" d="M${(X(i) + lb).toFixed(1)} ${Y(c.cle === 'avant' ? c.haut : c.bas).toFixed(1)}H${X(i + 1).toFixed(1)}"/>` : '';
    return `<g class="marche ${classe}" style="--i:${i}">
      <rect x="${X(i).toFixed(1)}" y="${y.toFixed(1)}" width="${lb.toFixed(1)}" height="${h.toFixed(1)}" rx="4"/>
      <text class="val" x="${(X(i) + lb / 2).toFixed(1)}" y="${(c.delta !== undefined ? Y(c.bas) + 16 : y - 7).toFixed(1)}" text-anchor="middle">${etiquette}</text>
      <text class="nom" x="${(X(i) + lb / 2).toFixed(1)}" y="${H - b + 18}" text-anchor="middle">${nomColonne(c.cle === 'avant' ? 'Avant' : c.cle === 'apres' ? 'Après' : COURTS[c.cle], X(i) + lb / 2, etroit)}</text>${lien}</g>`;
  }).join('');
  const yn = Y(esc.naive);
  return `<svg class="escalier" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Votre part : ${pct(esc.avant)} avant, ${pct(esc.naive)} promis par la règle de trois, ${pct(esc.apres)} après.">
    <defs><pattern id="hachures" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="var(--stabilo-rose)"/><path d="M0 0V7" stroke="rgba(21,24,44,.28)" stroke-width="3"/></pattern></defs>
    ${graduations}${barres}
    <g class="promis"><path d="M${g} ${yn.toFixed(1)}H${W - 10}"/><path d="M${W - 10 - 26} 10H${W - 10}"/><text x="${W - 10 - 32}" y="14" text-anchor="end">promis par la règle de trois : ${pct(esc.naive)}</text></g>
  </svg>`;
}

function explicationMarche(m, d) {
  const o = d.offre;
  if (m.cle === 'pool') {
    return o.poolPreMoney
      ? `Le fonds exige un pool de ${pct(o.poolCible, 0)} <em>après</em> la levée, créé <em>avant</em> son arrivée : ${nombre(d.ajoutPool)} actions nouvelles, que seuls les actionnaires actuels paient.
        <div class="formule">pré-money annoncée ${euros(o.preMoney)} − pool ${euros(d.valeurPool)} = <span class="piege">pré-money effective ${euros(d.preMoneyEffective)}</span></div>`
      : `Le pool de ${pct(o.poolCible, 0)} est créé après la levée : ${nombre(d.ajoutPool)} actions qui diluent tout le monde, le nouveau fonds compris.`;
  }
  if (m.cle === 'conversion') {
    return d.conversions.map((c) => {
      const parPlafond = c.prixPlafond !== null && c.prixPlafond < c.prixDecote;
      const avecDecote = c.montant / c.prixDecote;
      return `<b>${c.nom}</b> avait apporté ${euros(c.montant)} sans recevoir d'actions. À la levée, il les convertit au plus bas de deux prix :
        <div class="formule">prix de la levée ${eurosPrecis(d.prix)} × (1 − ${pct(c.decote, 0)} de décote) = ${eurosPrecis(c.prixDecote)}</div>
        ${c.prixPlafond !== null ? `<div class="formule">plafond ${euros(c.plafondValo)} ÷ ${nombre(d.actionsAvant)} actions = ${eurosPrecis(c.prixPlafond)}</div>` : ''}
        <div class="formule">${euros(c.montant)} ÷ ${eurosPrecis(c.prix)} = <span class="piege">${nombre(c.actions)} actions</span>${parPlafond ? ` <em>au lieu de ${nombre(avecDecote)} avec la seule décote : ${(avecDecote ? c.actions / avecDecote : 1).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} fois plus</em>` : ''}</div>`;
    }).join('');
  }
  if (m.cle === 'antiDilution') {
    return d.ajustements.map((a) => {
      const A = d.actionsAvant, B = o.montant / a.prixAvant, C = o.montant / d.prix;
      return `Le prix par action tombe à ${eurosPrecis(d.prix)}, sous les ${eurosPrecis(a.prixAvant)} payés par <b>${a.nom}</b> : sa clause d'anti-dilution ${a.mode === 'ratchet' ? '(ratchet total) ramène son prix de conversion au nouveau prix' : '(moyenne pondérée) recalcule son prix de conversion'}.
        ${a.mode === 'ratchet' ? `<div class="formule">nouveau prix de conversion = prix de la levée = ${eurosPrecis(a.prixApres)}</div>`
        : `<div class="formule">P2 = P1 × (A + B) ÷ (A + C) = ${eurosPrecis(a.prixAvant)} × (${nombre(A)} + ${nombre(B)}) ÷ (${nombre(A)} + ${nombre(C)}) = ${eurosPrecis(a.prixApres)}</div>`}
        <div class="formule"><span class="piege">+ ${nombre(a.actionsAjoutees)} actions gratuites</span> <em>payées par tous les autres, vous compris</em></div>`;
    }).join('');
  }
  return '';
}

function ouvrirChoc(d) {
  const esc = d.escalier;
  const noms = NOMS_MARCHES(d);
  const caches = cache(d);
  const pire = [...caches].sort((a, b) => a.delta - b.delta)[0];
  const titres = { conversion: `${noms.conversion} s'est converti`, antiDilution: "L'anti-dilution s'est déclenchée", pool: 'Le pool BSPCE est passé avant vous' };
  const perdus = esc.naive - esc.apres;
  const vosActions = esc.avant * d.actionsAvant;
  ouvrir(`<div class="choc">
    <p class="choc-sur">Levée ${d.offre.serie} avec ${d.offre.nom}</p>
    <h2>${pire ? titres[pire.cle] : 'Le calcul de la levée'}</h2>
    <p class="choc-chiffres"><span class="de">${pct(esc.avant)}</span><span class="fleche">→</span><span class="a" id="choc-part">${pct(esc.avant)}</span></p>
    <p class="sous">La règle de trois sur l'argent de ${d.offre.nom} promettait <b>${pct(esc.naive)}</b>. Vous finissez à <b>${pct(esc.apres)}</b> : <span class="surligne">${pct(perdus).replace(' %', '')} points</span> ont disparu en route${d.postMoney ? `, soit ${euros(perdus * d.postMoney)} de valeur au prix de cette levée` : ''}.</p>
    ${escalierSvg(d)}
    <ol class="choc-etapes">
      <li><span class="pastille-marche attendue"></span><div><h3>${noms.investisseur} : ${points(esc.marches[0].delta)}</h3>
        La dilution attendue. ${euros(d.offre.montant)} pour ${euros(d.offre.preMoney + d.offre.montant)} de post-money annoncée :
        <div class="formule">${pct(esc.avant)} × ${euros(d.offre.preMoney)} ÷ ${euros(d.offre.preMoney + d.offre.montant)} = ${pct(esc.naive)}</div></div></li>
      ${caches.map((m) => `<li><span class="pastille-marche cachee"></span><div><h3>${noms[m.cle]} : ${points(m.delta)}</h3>${explicationMarche(m, d)}</div></li>`).join('')}
      <li><span class="pastille-marche pleine"></span><div><h3>Votre part, au bout du compte</h3>
        <div class="formule">vos ${nombre(vosActions)} actions ÷ ${nombre(vosActions / esc.apres)} actions au total = <span class="surligne">${pct(esc.apres)}</span></div></div></li>
    </ol>
    <p class="actions"><button class="bouton-plein" type="button" data-fermer>Compris</button><button class="outil discret" type="button" data-action="calcul-complet">Tout le calcul de la levée</button></p>
  </div>`, { large: true });
  chocCourant = d;
  son('choc');
  compter($('choc-part'), esc.avant, esc.apres, (x) => pct(x), 1600);
}
let chocCourant = null;

function ouvrirCalcul(calcul, entree) {
  ouvrir(`<h2>${entree?.titre ?? 'Le calcul'}</h2><p class="sous">Mois ${entree?.mois ?? e.mois}. Le calcul pas à pas, avec vos chiffres.</p>${etapesCalcul(calcul)}
    <h3 style="font:800 18px var(--titre);margin:18px 0 10px">Et à la vente ?</h3>${tableauVente(calcul)}`);
}

function tableauCascade(prix) {
  const c = cascade(e.table, prix).filter((x) => x.montant > 0 || x.pct > 0).sort((a, b) => b.montant - a.montant);
  return `<table class="compare"><thead><tr><th>Actionnaire</th><th>% du capital</th><th>Mode</th><th>Touche</th></tr></thead><tbody>
    ${c.map((x) => `<tr><td>${x.id === 'vous' ? '<b>Vous</b>' : x.nom}</td><td>${pct(x.pct)}</td><td>${x.mode}</td><td>${euros(x.montant)}</td></tr>`).join('')}</tbody></table>`;
}

function ouvrirSortie() {
  const s = carte.sortie;
  const v = cascade(e.table, s.prix).find((x) => x.id === 'vous');
  ouvrir(`<h2>Si vous vendez à ${s.acheteur} pour ${euros(s.prix)}</h2>
    <p class="sous">Vous détenez ${pct(v.pct)}, soit ${euros(v.pct * s.prix)} sur le papier. La cascade de liquidation vous donne <b>${euros(v.montant)}</b>.</p>
    ${tableauCascade(s.prix)}
    <p class="note" style="margin-top:14px">Chaque investisseur choisit le plus avantageux pour lui : récupérer sa préférence, ou convertir en actions ordinaires et prendre son pourcentage. <button type="button" class="lien" data-terme="cascade">Lexique : la cascade</button></p>`);
}

function ouvrirJournal() {
  const entrees = [...e.journal].reverse();
  ouvrir(`<h2>Journal</h2><p class="sous">Tout ce qui a changé votre part, et les clauses que vous avez signées.</p>
    ${entrees.length ? `<ul class="journal">${entrees.map((j, i) => {
      const delta = j.type === 'dilution' ? j.apres - j.avant : 0;
      return `<li><span class="m">Mois ${j.mois}</span><div><b>${j.titre}${j.cachee ? '<span class="etiquette-cachee">dilution à venir</span>' : ''}</b>${j.texte ? `<span>${j.texte}</span>` : ''}
        ${j.calcul ? ` <button type="button" class="lien" data-journal="${e.journal.length - 1 - i}">Voir le calcul</button>` : ''}
        ${j.terme ? ` <button type="button" class="lien" data-terme="${j.terme}">Lexique</button>` : ''}</div>
        <span class="delta ${delta < 0 ? 'baisse' : delta > 0 ? 'hausse' : ''}">${Math.abs(delta) > 0.0005 ? points(delta) : ''}</span></li>`;
    }).join('')}</ul>` : '<p>Rien encore. Signez quelque chose.</p>'}`);
}

function ouvrirLexique(id = 'dilution') {
  const t = terme(id) ?? contenus.lexique[0];
  const frise = t.frise ? `<div class="frise-vesting"><span style="flex:12;background:var(--stabilo-rose)">cliff : 0 %</span><span style="flex:36;background:linear-gradient(90deg,var(--stabilo),var(--galette))">puis 1/48 par mois jusqu'à 100 %</span></div>` : '';
  ouvrir(`<h2>Lexique</h2><p class="sous">Les mots des term sheets, expliqués simplement.</p>
    <nav class="lexique-nav">${contenus.lexique.map((x) => `<button type="button" data-terme="${x.id}" aria-current="${x.id === t.id}">${x.terme}</button>`).join('')}</nav>
    <div class="definition"><h3>${t.terme}</h3><p>${t.definition}</p>${frise}<p class="ex"><b>Exemple :</b> ${t.exemple}</p><p class="piege-texte"><b>Le piège :</b> ${t.piege}</p></div>`);
}

// ───────── Écran de fin ─────────

function film() {
  const h = e.historique;
  const W = 440; const H = 200; const g = 40; const max = Math.max(...h.map((x) => x.part), 0.01);
  const X = (m) => g + ((W - g - 10) * m) / Math.max(1, e.mois);
  const Y = (p) => 20 + (150 * (1 - p / max));
  let d = `M${X(0)} ${Y(h[0].part)}`;
  for (const pt of h.slice(1)) d += `H${X(pt.mois).toFixed(1)}V${Y(pt.part).toFixed(1)}`;
  const marques = e.journal.map((j, i) => ({ j, i })).filter(({ j }) => j.type === 'dilution' && Math.abs(j.apres - j.avant) > 0.002);
  const grad = [0, max / 2, max].map((p) => `<path d="M${g} ${Y(p)}H${W - 10}" stroke="var(--trait)"/><text x="0" y="${Y(p) + 4}">${pct(p, 0)}</text>`).join('');
  return `<svg class="film" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Votre part du capital au fil des mois">${grad}
    <path d="${d}H${X(e.mois)}" stroke="var(--galette-croute)" stroke-width="3" fill="none"/>
    ${marques.map(({ j, i }) => `<g class="point" tabindex="0" role="button" data-journal="${i}" aria-label="${j.titre}"><circle cx="${X(j.mois)}" cy="${Y(j.apres)}" r="6" fill="var(--papier)" stroke="var(--encre)" stroke-width="2"/><title>${j.titre} : ${points(j.apres - j.avant)}</title></g>`).join('')}
    <text x="${g}" y="${H - 4}">mois 0</text><text x="${W - 60}" y="${H - 4}">mois ${e.mois}</text></svg>`;
}

function afficherFin() {
  const f = e.fin;
  const t = contenus.fins[f.type]({ ...f, mois: e.mois });
  const pctVous = partVous(e);
  const vente = f.prix > 0;
  const c = vente ? [...f.cascade].filter((x) => x.montant > 0).sort((a, b) => b.montant - a.montant) : [];
  const max = c[0]?.montant || 1;
  const clauses = e.journal.filter((j) => j.type === 'clause' || (j.type === 'dilution' && j.calcul));
  const record = Number(stock.lire('dilution-record') || 0);
  // Vente : trois notes qui montent ; échec : trois qui descendent.
  if (!f.sonne) { f.sonne = true; accord(vente ? [523.25, 659.25, 783.99, 1046.5] : [392, 329.63, 261.63], vente ? 0.1 : 0.18); }
  if (f.reel > record) stock.ecrire('dilution-record', String(Math.round(f.reel)));
  ouvrir(`<div class="fin">
    <h2>${t.titre}</h2><p style="color:var(--encre-douce)">${t.texte}</p>
    ${defi?.part !== null && defi?.part !== undefined ? `<p class="duel">${(() => { const [a, b] = defi.gain !== null ? [Math.round(f.reel / 1000), defi.gain] : [Math.round(pctVous * 1000), defi.part]; return a > b ? 'Défi gagné' : a < b ? 'Défi perdu' : 'Égalité'; })()} : vous finissez avec <b>${pct(pctVous)}</b>, votre ami·e avec <b>${pct(defi.part / 1000)}</b>${defi.gain !== null ? ` (${euros(f.reel)} contre ${euros(defi.gain * 1000)})` : ''}.</p>` : ''}
    <div class="verdict">
      <div class="${vente && f.reel < (pctVous * f.prix + f.encaisse) * 0.97 ? 'naif' : ''}"><span class="montant">${euros(vente ? pctVous * f.prix + f.encaisse : 0)}</span><p>${vente ? `Ce que vous pensiez toucher : ${pct(pctVous)} de ${euros(f.prix)}${f.encaisse ? ', plus votre vente secondaire' : ''}.` : 'Ce que valent vos actions.'}</p></div>
      <div><span class="montant">${euros(f.reel)}</span><p>${vente ? (f.reel < (pctVous * f.prix + f.encaisse) * 0.97 ? `Ce que vous touchez vraiment, après ${euros(f.preferences)} de préférences de liquidation.` : `Ce que vous touchez vraiment. À ce prix, les investisseurs ont préféré convertir leurs ${euros(f.preferences)} de préférences : pas d'écart, cette fois.`) : f.encaisse ? 'Seule votre vente secondaire vous reste.' : 'Rien. Mais vous avez appris ce qu’est une préférence de liquidation.'}${record && f.reel > record ? ' Nouveau record !' : ''}</p></div>
    </div>
    <div class="fin-grille">
      <div><h3>Le film de la dilution</h3>${film()}<p class="note">Cliquez sur un point pour revoir le calcul de chaque chute.</p></div>
      <div>${vente ? `<h3>Qui touche quoi sur ${euros(f.prix)}</h3><div class="cascade">${c.map((x) => `
        <div class="ligne"><span>${x.id === 'vous' ? '<b>Vous</b>' : x.nom}</span><i class="barre ${x.id === 'vous' ? 'vous' : x.categorie === 'esop' ? 'esop' : ''}" style="width:${Math.max(2, (x.montant / max) * 100)}%;${x.categorie === 'fondateur' && x.id !== 'vous' ? 'background:var(--galette-2)' : ''}"></i><span class="val">${euros(x.montant)}</span>${x.mode !== 'ordinaire' ? `<span class="mode">${x.mode}</span>` : ''}</div>`).join('')}</div>` : `<h3>La table au moment de la fin</h3>${tableauCascade(0).replace(/<th>Mode<\/th><th>Touche<\/th>/, '<th>Mode</th><th>Touche</th>')}`}</div>
    </div>
    <div class="clauses"><h3>Ce que vous avez signé</h3>${clauses.length ? `<ul>${clauses.map((j) => `<li>Mois ${j.mois} : ${j.titre}</li>`).join('')}</ul>` : '<p>Rien du tout. Prudent.</p>'}</div>
    <div class="partage-fin"><img id="image-resultat" alt="" width="216" height="270" hidden>
      <div><h3>Partager votre résultat</h3><p class="note">Une image avec votre part finale et ce que vous avez touché, et un lien qui lance un ami sur la même graine. Rien n'est envoyé sans vous.</p>
      <p class="actions" style="margin-top:12px"><button class="bouton-plein" type="button" data-action="partager" disabled>Partager mon résultat</button><button class="outil discret" type="button" data-action="telecharger" disabled>Télécharger l'image</button><button class="outil discret" type="button" data-action="copier-defi">Copier le lien du défi</button></p>
      <p class="note" id="partage-etat" aria-live="polite"></p></div></div>
    <p class="actions"><button class="bouton-plein" type="button" data-action="rejouer">Rejouer</button><button class="outil discret" type="button" data-action="journal">Ouvrir le journal complet</button></p>
  </div>`, { large: true });
  preparerPartage(pctVous);
}

// L'image de résultat est dessinée dès l'écran de fin, pour que « Partager » réponde tout de suite au clic
// (les navigateurs n'acceptent le partage que pendant le geste de l'utilisateur).
let imageFin = null;
async function preparerPartage(part) {
  imageFin = null;
  const r = resultat(e, e.fin, part);
  r.lien = lienDefi(part, e.fin.reel);
  const vars = getComputedStyle(document.documentElement);
  const teinte = (nom) => vars.getPropertyValue(nom).trim();
  const T = totalActions();
  const couleurPart = (d) => teinte(d.id === 'vous' ? '--galette' : d.categorie === 'fondateur' ? '--galette-2' : d.categorie === 'esop' ? '--part-esop' : '--part-inv');
  const parts = ordreTable().map((d) => ({ pct: d.actions / T, couleur: couleurPart(d) }));
  const blob = await dessinerResultat(r, parts);
  if (!blob || !e.fin) return;
  imageFin = { blob, r };
  const img = $('image-resultat');
  if (!img) return;
  img.src = URL.createObjectURL(blob);
  img.alt = `${r.titre}. ${r.issue}`;
  img.hidden = false;
  document.querySelectorAll('[data-action="partager"],[data-action="telecharger"]').forEach((b) => { b.disabled = false; });
}

// ───────── Délégation des clics ─────────

document.addEventListener('click', (ev) => {
  const t = ev.target.closest('[data-terme],[data-action],[data-onglet],[data-journal],[data-fermer]');
  if (!t) return;
  if (t.dataset.fermer !== undefined) { $('fenetre').close(); return; }
  if (t.dataset.terme) ouvrirLexique(t.dataset.terme);
  else if (t.dataset.onglet) ouvrirDecrypter(t.dataset.onglet);
  else if (t.dataset.journal) {
    const j = e.journal[Number(t.dataset.journal)];
    if (j.calcul && cache(j.calcul).length) ouvrirChoc(j.calcul);
    else if (j.calcul) ouvrirCalcul(j.calcul, j); else ouvrirJournal();
  } else if (t.dataset.action === 'decrypter') ouvrirDecrypter();
  else if (t.dataset.action === 'sortie') ouvrirSortie();
  else if (t.dataset.action === 'calcul') (cache(carte.calcul).length ? ouvrirChoc(carte.calcul) : ouvrirCalcul(carte.calcul, { titre: 'Le calcul de cette levée', mois: e.mois }));
  else if (t.dataset.action === 'calcul-complet' && chocCourant) ouvrirCalcul(chocCourant, { titre: `Levée ${chocCourant.offre.serie} avec ${chocCourant.offre.nom}`, mois: e.mois });
  else if (t.dataset.action === 'journal') ouvrirJournal();
  else if (t.dataset.action === 'rejouer') { $('fenetre').close(); defi = null; bandeau(''); demarrer(); }
  else if (t.dataset.action === 'nouvelle') { defi = null; bandeau(''); demarrer(); }
  else if (t.dataset.action === 'copier-defi' && e.fin) {
    const lien = lienDefi(partVous(e), e.fin.reel);
    navigator.clipboard?.writeText(lien).then(() => { const z = $('partage-etat'); if (z) z.textContent = 'Lien du défi copié.'; }, () => prompt('Lien du défi :', lien));
  }
  else if (t.dataset.action === 'partager' && imageFin) {
    partager(imageFin.blob, imageFin.r).then((r) => { const z = $('partage-etat'); if (z) z.textContent = r === 'telecharge' ? "Image téléchargée : ajoutez-la à votre message." : ''; });
  } else if (t.dataset.action === 'telecharger' && imageFin) telecharger(imageFin.blob);
});
document.addEventListener('keydown', (ev) => {
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('.film .point, .pourquoi .lien')) { ev.preventDefault(); ev.target.click(); }
});
$('fenetre').addEventListener('click', (ev) => { if (ev.target === $('fenetre')) $('fenetre').close(); });
$('fenetre').addEventListener('close', () => { if (e?.fin && !$('fenetre').dataset.rejoue) { /* la partie reste affichée, on peut rouvrir la fin */ } });

$('btn-journal').addEventListener('click', () => (e.fin ? afficherFin() : ouvrirJournal()));
$('btn-lexique').addEventListener('click', () => ouvrirLexique('dilution'));
const btnProf = $('btn-prof');
btnProf.setAttribute('aria-pressed', String(prof));
btnProf.addEventListener('click', () => {
  prof = !prof;
  btnProf.setAttribute('aria-pressed', String(prof));
  stock.ecrire('dilution-prof', prof ? '1' : '0');
  rendre();
});
const btnSon = $('btn-son');
btnSon.setAttribute('aria-pressed', String(sonActif()));
btnSon.addEventListener('click', () => btnSon.setAttribute('aria-pressed', String(basculerSon())));
const btnMusique = $('btn-musique');
btnMusique.addEventListener('click', async () => {
  btnMusique.disabled = true;
  try { btnMusique.setAttribute('aria-pressed', String(await basculerMusique())); }
  catch { btnMusique.textContent = 'Musique indisponible'; }
  btnMusique.disabled = false;
});
addEventListener('resize', () => rendreJauges());

brancherGlisser();
lancer();

// Accès pour les tests de bout en bout.
window.__dilution = { etat: () => e, carte: () => carte, partie: () => partie, choisir, image: () => imageFin, choc: ouvrirChoc };
