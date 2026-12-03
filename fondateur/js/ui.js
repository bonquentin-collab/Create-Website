// Interface du jeu : accueil (langue et pays), situation, cartes de choix, table des offres, fenêtres pédagogiques.
import { nouvellePartie, tirerDepart, SECTEURS, partVous, runway, jauges, feve } from './etat.js';
import { piocher, jouer, apercu, decrypter, options, agirLevee, composerTour, SEUIL_SUIVEUR } from './moteur.js';
import { cascade } from './captable.js';
import { contenusPour, lignesTermSheet, accroche, issueNego, semaines, nomEtape, texteJournal } from './contenus/index.js';
import { CADRES } from './cadres/index.js';
import { loc, LANGUES } from './i18n.js';
import { formats } from './format.js';
import { UI } from './ui-textes.js';
import { portrait } from './portraits.js';
import { ICONES } from './icones.js';
import { galette } from './galette.js';

const $ = (id) => document.getElementById(id);
const stock = {
  lire(k) { try { return localStorage.getItem(k); } catch { return null; } },
  ecrire(k, v) { try { localStorage.setItem(k, v); } catch { /* navigation privée */ } },
};

// Choix de langue et de pays : retenus d'une partie à l'autre ; par défaut, la langue du navigateur.
let langue = stock.lire('dilution-langue') ?? ((navigator.language || 'fr').startsWith('fr') ? 'fr' : 'en');
let pays = stock.lire('dilution-pays') ?? 'fr';
if (!LANGUES[langue]) langue = 'fr';
if (!CADRES[pays]) pays = 'fr';
let secteurChoisi = stock.lire('dilution-secteur') ?? 'hasard';
if (secteurChoisi !== 'hasard' && !SECTEURS.includes(secteurChoisi)) secteurChoisi = 'hasard';

let e = null;
let carte;
let contenus = contenusPour(langue);
let t = UI[langue];
let F = formats(langue);
let prof = stock.lire('dilution-prof') === '1';
let selection = []; // offres choisies pendant une levée, le chef de file en premier
let appris = stock.lire('dilution-glisse') === '1'; // le joueur a déjà tiré une carte : plus besoin d'aide
let voirChoix = false; // « Afficher les choix » demandé pour la carte en cours

// Résolution des textes : bilingues, fonctions de l'état, vocabulaire du pays.
const etatTexte = () => e ?? { langue, pays };
const x = (v) => loc(etatTexte(), v);
const jx = (v) => texteJournal(etatTexte(), v);
const points = (d) => `${d > 0 ? '+' : '−'}${F.pct(Math.abs(d)).replace(/\s?%/, '')} pt`;
const texteRiche = (v) => x(v).replace(/\[\[([a-z]+)\|([^\]]+)\]\]/g, '<button type="button" class="terme" data-terme="$1">$2</button>');
const terme = (id) => contenus.lexique.find((l) => l.id === id);

// ───────── Langue et textes fixes de la page ─────────

function appliquerLangue() {
  contenus = contenusPour(langue);
  t = UI[langue];
  F = formats(langue);
  document.documentElement.lang = langue;
  document.title = t.titrePage;
  $('lien-evitement').textContent = t.evitement;
  $('btn-tableau').textContent = t.tableau;
  $('btn-journal').textContent = t.journal;
  $('btn-lexique').textContent = t.lexique;
  $('btn-prof').textContent = t.prof;
  $('btn-prof').title = t.profTitre;
  $('btn-reglages').textContent = CADRES[pays].nom[langue];
  $('btn-reglages').title = t.reglagesTitre;
  $('menu').setAttribute('aria-label', t.outils);
  $('options').setAttribute('aria-label', t.choix);
  $('pied').textContent = t.pied;
}

// ───────── Accueil : langue et pays ─────────

function ouvrirAccueil() {
  appliquerLangue();
  const boutonsLangue = Object.entries(LANGUES).map(([k, n]) => `<button type="button" class="choix-reglage" data-langue="${k}" aria-pressed="${k === langue}">${n}</button>`).join('');
  const boutonsPays = Object.values(CADRES).map((c) => {
    const tm = c.termes[langue];
    return `<button type="button" class="choix-reglage pays" data-pays="${c.id}" aria-pressed="${c.id === pays}"><strong>${c.nom[langue]}</strong><span>${tm.forme} · ${tm.convertible} · ${tm.stockOptions}</span></button>`;
  }).join('');
  ouvrir(`<div class="accueil">
    <h2>${t.accueilTitre}</h2><p class="sous">${t.accueilSous}</p>
    <h3>${t.langue}</h3><div class="reglages">${boutonsLangue}</div>
    <h3>${t.pays}</h3><div class="reglages grille-pays">${boutonsPays}</div>
    <p class="note">${t.paysNote}</p>
    <h3>${t.secteur}</h3><div class="reglages">${['hasard', ...SECTEURS].map((k) => `<button type="button" class="choix-reglage" data-secteur="${k}" aria-pressed="${k === secteurChoisi}">${t.secteurs[k]}</button>`).join('')}</div>
    <p class="note">${t.secteurNote}</p>
    <p class="actions"><button class="bouton-plein" type="button" data-action="commencer">${t.commencer}</button></p>
  </div>`, { large: true });
}

// ───────── Démarrage ─────────

function demarrer() {
  stock.ecrire('dilution-langue', langue);
  stock.ecrire('dilution-pays', pays);
  stock.ecrire('dilution-secteur', secteurChoisi);
  appliquerLangue();
  const tirage = tirerDepart(Math.random, secteurChoisi === 'hasard' ? null : secteurChoisi);
  e = nouvellePartie({ langue, pays, ...tirage });
  contenus.debut(e, Math.random);
  construireJauges();
  suivante();
}

function suivante() {
  carte = piocher(e, contenus, Math.random);
  selection = [];
  voirChoix = false;
  rendre();
  if (e.fin) afficherFin();
}

// ───────── Jauges ─────────

const JAUGES = ['tresorerie', 'equipe', 'produit', 'investisseurs'];

function construireJauges() {
  $('jauges').innerHTML = `${JAUGES.map((k) => `
    <div class="jauge" data-jauge="${k}" role="meter" aria-label="${t.jauges[k]}" aria-valuemin="0" aria-valuemax="100">
      <i class="apercu"></i>${ICONES[k]}
      <div class="tube"><i></i></div><span class="nom">${t.jauges[k]}</span>
    </div>`).join('')}
    <button type="button" class="jauge-galette" id="galette" title="${t.galetteTitre}">
      <i class="apercu"></i><span class="dessin"></span>
      <span><span class="chiffre" id="part"></span><span class="legende">${t.galetteLegende}</span></span>
    </button>`;
  $('galette').addEventListener('click', ouvrirTableau);
}

const totalActions = () => e.table.reduce((s, d) => s + d.actions, 0);
function ordreTable() {
  const rang = (d) => (d.id === 'vous' ? 0 : d.categorie === 'fondateur' ? 1 : d.categorie === 'esop' ? 2 : 3);
  return [...e.table].filter((d) => d.actions > 0).sort((a, b) => rang(a) - rang(b) || b.actions - a.actions);
}

function rendreJauges() {
  const g = jauges(e);
  for (const k of JAUGES) {
    const el = document.querySelector(`[data-jauge="${k}"]`);
    el.querySelector('.tube i').style.height = `${g[k]}%`;
    el.classList.toggle('basse', g[k] < 22);
    el.setAttribute('aria-valuenow', Math.round(g[k]));
  }
  const parts = ordreTable().map((d) => ({ id: d.id, categorie: d.categorie, pct: d.actions / totalActions() }));
  $('galette').querySelector('.dessin').innerHTML = galette(parts, { taille: innerWidth < 900 ? 52 : 84, feve: feve(e) === 'investisseurs' ? 'investisseurs' : 'vous' });
  const p = $('part');
  const nouveau = F.pct(partVous(e));
  if (p.textContent && p.textContent !== nouveau) { p.classList.remove('bouge'); void p.offsetWidth; p.classList.add('bouge'); }
  p.textContent = nouveau;
}

function montrerApercu(index) {
  const zone = $('jauges');
  zone.querySelectorAll('.apercu').forEach((a) => a.classList.remove('on', 'petit'));
  if (index === null || !carte || carte.type === 'levee') return;
  const a = apercu(e, carte, index);
  for (const k of JAUGES) {
    if (!a[k]) continue;
    const dot = zone.querySelector(`[data-jauge="${k}"] .apercu`);
    dot.classList.add('on');
    if (a[k] === 1) dot.classList.add('petit');
  }
  if (a.part || (prof && (Math.abs(a.partReelle) > 0.0005 || a.differee))) $('galette').querySelector('.apercu').classList.add('on');
}

// ───────── Rendu de la situation ─────────

function etapeEnCours() {
  if (e.levee) return t.leveeEnCours(nomEtape(e, e.levee.etapeCible));
  return e.etape === 0 ? nomEtape(e, 0) : t.apres(nomEtape(e, e.etape));
}

function corpsCarte() {
  let cause = '';
  if (carte.cause) {
    const c = jx(carte.cause);
    cause = `<p class="cause">${t.cause(c.charAt(0).toLowerCase() + c.slice(1))}</p>`;
  }
  if (carte.type === 'sortie') {
    return `${cause}<p class="ts-titre">${t.offreRachat}${carte.sortie.acquihire ? t.acquihire : ''}</p><p class="prix-sortie">${F.euros(carte.sortie.prix)}</p><p>${texteRiche(carte.texte)}</p>`;
  }
  return `${cause}<p>${texteRiche(carte.texte)}</p>`;
}

function rendre() {
  $('calendrier').innerHTML = `<strong>${t.mois(e.mois)}</strong>${etapeEnCours()}`;
  rendreJauges();
  if (!carte) return;
  // Le personnage peut dépendre de la partie (le fonds qui parle au nom du board, par exemple).
  const qui = typeof carte.qui === 'function' ? carte.qui(e) : carte.qui;
  const r = contenus.roles[qui] ?? contenus.roles.marche;
  $('qui').innerHTML = `${portrait(qui, 52)}<div><strong>${x(r.nom)}</strong><span>${x(r.role)}</span></div>`;
  const el = $('carte');
  // La nouvelle carte apparaît directement au centre, sans revenir de là où l'ancienne est partie.
  el.className = `carte${carte.info ? ' info' : ''}`;
  el.style.transition = 'none';
  el.style.transform = '';
  el.style.opacity = '';
  void el.offsetWidth;
  el.style.transition = '';
  el.classList.add('entre');
  // La carte se tire : à gauche la première option, vers le haut l'option du milieu, à droite la dernière.
  const opts = carte.type === 'levee' ? [] : options(carte);
  const sens = sensOptions(opts.length);
  const glissable = opts.length > 0;
  el.classList.toggle('glissable', glissable);
  el.classList.toggle('trois', opts.length === 3);
  const bandeau = (cote, fleche) => (sens[cote] !== undefined ? `<div class="bandeau-choix ${cote}" aria-hidden="true">${cote === 'gauche' ? `${fleche} ` : ''}${x(opts[sens[cote]].label)}${cote !== 'gauche' ? ` ${fleche}` : ''}</div>` : '');
  const indice = glissable && !appris
    ? `<p class="indice" aria-hidden="true">${opts.length === 1 ? t.indiceUn : t.indice(['gauche', 'haut', 'droite'].filter((c) => sens[c] !== undefined).map((c) => t.pour(t.sens[c], x(opts[sens[c]].label))))}</p>`
    : '';
  el.innerHTML = (glissable ? bandeau('gauche', '←') + bandeau('haut', '↑') + bandeau('droite', '→') : '') + corpsCarte() + indice;
  $('options').className = carte.type === 'levee' ? 'options levee' : 'options';
  if (carte.type === 'levee') rendreLevee();
  else {
    const fleches = Object.fromEntries(Object.entries(sens).map(([c, i]) => [i, ({ gauche: '←', haut: '↑', droite: '→' })[c]]));
    $('options').innerHTML = opts.map((o, i) => `<button type="button" class="option${opts.length === 1 ? ' seule' : ''}" data-choix="${i}"><kbd>${fleches[i] ?? i + 1}</kbd>${x(o.label)}</button>`).join('');
    // Une fois le geste appris, les choix ne s'affichent que sur demande.
    $('options').classList.toggle('masque', appris && !voirChoix);
  }

  const outils = [];
  if (appris && carte.type !== 'levee' && !voirChoix) outils.push(`<button class="lien-discret" type="button" data-action="voir-choix">${t.voirChoix}</button>`);
  if (carte.type === 'sortie') outils.push(`<button class="outil" type="button" data-action="sortie">${t.quiToucherait}</button>`);
  if (carte.calcul) outils.push(`<button class="outil" type="button" data-action="calcul">${t.voirCalcul}</button>`);
  $('outils').innerHTML = outils.join('');
  rendrePourquoi();
  montrerApercu(null);
}

// ───────── La table des offres ─────────

function statutOffre(o) {
  const i = selection.indexOf(o.id);
  if (i === 0) return { badge: t.chefDeFile };
  if (i > 0) {
    const chef = e.levee.offres.find((y) => y.id === selection[0]);
    return chef.preMoney <= o.preMoney * SEUIL_SUIVEUR ? { badge: t.suit } : { badge: t.nonSuit, non: true };
  }
  return null;
}

function rendreLevee() {
  const dernier = e.levee.messages[e.levee.messages.length - 1];
  const nego = dernier ? `<p class="nego">${issueNego(e, dernier.issue, x(dernier.nom))}${dernier.semaines ? t.discussions(semaines(e, dernier.semaines)) : ''}${e.levee.semaines ? t.ceMois(semaines(e, e.levee.semaines)) : ''}</p>` : '';
  const cartes = e.levee.offres.map((o) => {
    const st = statutOffre(o);
    const lignes = lignesTermSheet(e, o).map((l) => `<tr><th>${x(l.cle)}</th><td>${prof && l.piege ? `<span class="piege">${x(l.val)}</span>` : x(l.val)}</td></tr>`).join('');
    const r = contenus.roles[o.perso];
    return `<article class="offre${st ? ' choisie' : ''}${st?.non ? ' refuse' : ''}">
      ${st ? `<span class="badge${st.non ? ' non' : ''}">${st.badge}</span>` : ''}
      <div class="tete">${portrait(o.perso, 40)}<div><strong>${x(o.nom)}</strong><span>${x(r.nom)}${o.negociee ? t.apresNego : ''}${o.dernierMot ? t.dernierMot : ''}</span></div></div>
      <table class="ts">${lignes}</table>
      <p class="citation">${accroche(e, o.profil)}</p>
      <div class="actions">
        <button type="button" class="prendre" data-offre="${o.id}">${st ? t.retirer : selection.length ? t.ajouter : t.choisirChef}</button>
        <button type="button" data-negocier="${o.id}" ${o.dernierMot ? `disabled title="${t.dernierMotTitre}"` : ''}>${t.negocier}</button>
        <button type="button" data-decrypter="${o.id}">${t.decrypter}</button>
        <button type="button" data-ecarter="${o.id}" title="${t.ecarterTitre}">${t.ecarter}</button>
      </div>
    </article>`;
  }).join('');

  let recap = `<p>${t.recapIntro}</p>`;
  if (selection.length) {
    const c = composerTour(e, selection);
    const d = decrypter(e, c.tour);
    const post = c.tour.preMoney + c.tour.montant;
    recap = `<dl>
      <div><dt>${t.vousLevez}</dt><dd>${F.euros(c.tour.montant)}</dd></div>
      <div><dt>${t.preMoney}</dt><dd>${F.euros(c.tour.preMoney)}</dd></div>
      <div><dt>${t.postAnnoncee}</dt><dd>${F.euros(post)}</dd></div>
      <div><dt>${t.partNouveaux}</dt><dd>${F.pct(c.tour.montant / post)}</dd></div>
      <div><dt>${t.runwayApres}</dt><dd>${F.mois((e.tresorerie + c.tour.montant) / Math.max(1, e.burn * 1.3 - e.mrr))}</dd></div>
      ${prof ? `<div><dt>${t.partReelle}</dt><dd class="prof">${F.pct(d.apres)}</dd></div>` : ''}
    </dl>
    ${c.refus.length ? `<p>${t.refusSuivre(c.refus.map((o) => x(o.nom)).join(t.et), c.refus.length)}</p>` : ''}`;
  }
  $('options').innerHTML = `${nego}<div class="offres">${cartes}</div>
    <div class="recap">${recap}
      <div class="boutons">
        <button type="button" class="signer" data-signer ${selection.length ? '' : 'disabled'}>${selection.length > 1 ? t.signerN(selection.length) : t.signer}</button>
        ${selection.length ? `<button type="button" class="refuser" data-decrypter-tour>${t.decrypterTour}</button>` : ''}
        <button type="button" class="refuser" data-refuser title="${runway(e) < 4 ? t.refuserTitreCourt(F.mois(runway(e))) : t.refuserTitre}">${t.refuserTout}</button>
      </div>
    </div>`;
}

// Le ruban « Pourquoi ? » : la dernière variation de votre part.
function rendrePourquoi() {
  const entrees = e.journal.filter((j) => j.type === 'dilution' && Math.abs(j.apres - j.avant) > 0.0005);
  const z = $('pourquoi');
  if (!entrees.length) { z.hidden = true; return; }
  const j = entrees[entrees.length - 1];
  const delta = j.apres - j.avant;
  z.hidden = false;
  z.className = 'pourquoi';
  z.innerHTML = `<b class="${delta > 0 ? 'hausse' : ''}">${points(delta)}</b> <span>${jx(j.titre)}. <span class="lien">${t.pourquoi}</span></span>`;
  z.onclick = () => (j.calcul ? ouvrirCalcul(j.calcul, j) : ouvrirJournal());
}

// ───────── Choisir ─────────

function choisir(index) {
  if (!carte || e.fin || carte.type === 'levee') return;
  if (index >= options(carte).length) return;
  jouer(e, carte, index, Math.random);
  suivante();
}

// Tirer la carte : le bandeau du choix apparaît, et au-delà du seuil le choix est validé.
function brancherGlisser() {
  const el = $('carte');
  const SEUIL = 90;
  let x0 = null; let y0 = 0; let dx = 0; let dy = 0; let axe = null; let deplace = false;
  const sens = () => sensOptions(options(carte).length);
  const cote = () => {
    if (axe === 'x') return Math.abs(dx) > 20 ? (dx < 0 ? 'gauche' : 'droite') : null;
    if (axe === 'y') return dy < -20 ? 'haut' : null;
    return null;
  };
  const remettre = () => {
    el.classList.remove('tire');
    el.style.transform = '';
    el.querySelectorAll('.bandeau-choix').forEach((b) => { b.style.opacity = 0; });
    montrerApercu(null);
  };
  el.addEventListener('pointerdown', (ev) => {
    const bouton = ev.target.closest('button');
    if (!el.classList.contains('glissable') || (bouton && !bouton.classList.contains('terme')) || ev.button > 0) return;
    x0 = ev.clientX; y0 = ev.clientY; dx = 0; dy = 0; axe = null; deplace = false;
  });
  el.addEventListener('pointermove', (ev) => {
    if (x0 === null) return;
    const ddx = ev.clientX - x0;
    const ddy = ev.clientY - y0;
    const s = sens();
    if (axe === null && Math.hypot(ddx, ddy) > 8) {
      if (Math.abs(ddx) > Math.abs(ddy)) axe = 'x';
      else if (ddy < 0 && s.haut !== undefined) axe = 'y';
      else { x0 = null; return; } // geste vers le bas, ou vertical sans option du haut : la page défile
      deplace = true;
      el.setPointerCapture(ev.pointerId);
      el.classList.add('tire');
    }
    if (!axe) return;
    if (axe === 'x') {
      dx = s.gauche === undefined ? Math.max(0, ddx) : ddx;
      // La carte suit le doigt avec un peu de résistance : elle reste lisible à l'écran.
      el.style.transform = `translateX(${dx * 0.55}px) rotate(${dx / 40}deg)`;
    } else {
      dy = Math.min(0, ddy);
      el.style.transform = `translateY(${dy * 0.5}px)`;
    }
    const c = cote();
    el.querySelectorAll('.bandeau-choix').forEach((b) => {
      const k = b.classList.contains('gauche') ? 'gauche' : b.classList.contains('haut') ? 'haut' : 'droite';
      const force = k === 'gauche' ? -dx : k === 'droite' ? dx : -dy;
      b.style.opacity = c === k ? Math.min(1, force / 60) : 0;
    });
    montrerApercu(c ? s[c] : null);
  });
  const lacher = () => {
    if (x0 === null) return;
    x0 = null;
    if (!axe) return;
    const force = axe === 'x' ? Math.abs(dx) : -dy;
    const c = cote();
    if (force > SEUIL && c && sens()[c] !== undefined) {
      const index = sens()[c];
      el.classList.remove('tire');
      el.classList.add('part');
      el.style.transform = c === 'haut' ? 'translateY(-60%)' : `translateX(${c === 'gauche' ? -120 : 120}%) rotate(${c === 'gauche' ? -14 : 14}deg)`;
      el.style.opacity = '0';
      if (!appris) { appris = true; stock.ecrire('dilution-glisse', '1'); }
      setTimeout(() => { el.classList.remove('part'); choisir(index); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
    } else remettre();
  };
  el.addEventListener('pointerup', lacher);
  el.addEventListener('pointercancel', () => { x0 = null; remettre(); });
  // Un geste parti d'un mot du lexique ne doit pas ouvrir le lexique en plus.
  el.addEventListener('click', (ev) => { if (deplace) { ev.stopPropagation(); ev.preventDefault(); deplace = false; } }, true);
}

function actionLevee(action) {
  const garde = action.type === 'signer' || action.type === 'refuser' ? [] : selection;
  agirLevee(e, action, Math.random);
  suivante();
  if (carte?.type === 'levee') {
    selection = garde.filter((id) => e.levee.offres.some((o) => o.id === id));
    rendreLevee();
  }
}

// Quelle direction pour quelle option : gauche la première, haut celle du milieu, droite la dernière.
function sensOptions(n) {
  if (n === 1) return { droite: 0 };
  if (n === 2) return { gauche: 0, droite: 1 };
  if (n === 3) return { gauche: 0, haut: 1, droite: 2 };
  return {};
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
  const etapes = [];
  const participants = o.participants ?? [{ nom: o.nom, montant: o.montant }];
  etapes.push(t.calcAvant(F.nombre(d.actionsAvant), F.pct(d.avant)));
  if (d.ajoutPool > 0 && o.poolPreMoney) {
    etapes.push(`${t.calcPool(F.pct(o.poolCible, 0), F.nombre(d.ajoutPool))}
      <div class="formule">${t.calcPoolFormule(F.euros(o.preMoney), F.euros(d.valeurPool), F.euros(d.preMoneyEffective))}</div>`);
  }
  etapes.push(`${t.calcPrix}
    <div class="formule">${F.euros(o.preMoney)} ÷ ${F.nombre(d.actionsAvant + (o.poolPreMoney ? d.ajoutPool : 0))} ${t.actions} = <span class="surligne">${F.eurosPrecis(d.prix)} ${t.parAction}</span></div>`);
  etapes.push(`${t.calcFonds}${participants.length > 1 ? t.calcMene(x(participants[0].nom)) : ''}
    ${participants.map((p) => `<div class="formule">${x(p.nom)}${deuxPoints()}${F.euros(p.montant)} ÷ ${F.eurosPrecis(d.prix)} = ${F.nombre(p.montant / d.prix)} ${t.actions}</div>`).join('')}
    <div class="formule"><em>${t.calcEnsemble(F.pct(d.partInvestisseur))}</em></div>`);
  for (const c of d.conversions) {
    const parPlafond = c.prixPlafond !== null && c.prixPlafond < c.prixDecote;
    const plaf = c.prixPlafond !== null ? t.calcPlafond(F.euros(c.plafondValo), F.nombre(d.actionsAvant), F.eurosPrecis(c.prixPlafond)) : '';
    etapes.push(`${t.calcConv(x(c.nom), F.eurosPrecis(d.prix), F.pct(1 - c.decote, 0), F.eurosPrecis(c.prixDecote), plaf)}${t.calcRetient(parPlafond)}
      <div class="formule">${F.euros(c.montant)} ÷ ${F.eurosPrecis(c.prix)} = <span class="piege">${F.nombre(c.actions)} ${t.actions}</span>${parPlafond && c.prixDecote / c.prix >= 1.15 ? ` <em>${t.calcFois((c.prixDecote / c.prix).toLocaleString(langue === 'en' ? 'en-GB' : 'fr-FR', { maximumFractionDigits: 1 }))}</em>` : ''}</div>`);
  }
  for (const a of d.ajustements) {
    etapes.push(`${t.calcAnti(x(a.nom), a.mode === 'ratchet' ? t.ratchet : t.moyenne)}
      <div class="formule"><span class="piege">+ ${F.nombre(a.actionsAjoutees)} ${t.actions}</span> <em>${t.payees}</em></div>`);
  }
  etapes.push(`${t.calcPart}
    <div class="formule">${t.calcPartFormule(F.pct(d.avant), F.pct(d.apres), F.euros(o.montant), F.euros(o.preMoney + o.montant), F.pct(d.partNaive))}</div>`);
  return `<ol class="etapes">${etapes.map((y) => `<li><div>${x(y)}</div></li>`).join('')}</ol>`;
}

const mode = (m) => t.modes[m] ?? m;
const deuxPoints = () => (langue === 'en' ? ': ' : ' : ');

function tableauVente(d) {
  const qui = (d.offre.participants?.length ?? 1) > 1 ? t.fondsDuTour : x(d.offre.nom);
  const cols = t.venteCols(qui);
  return `<div class="defile"><table class="compare"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>
    ${d.scenarios.map((s) => `<tr><td>${F.euros(s.prix)}</td><td>${F.euros(s.naif)}</td><td class="${s.reel < s.naif * 0.97 ? 'ecart' : ''}">${F.euros(s.reel)}</td><td>${F.euros(s.investisseur)} <span class="note">(${mode(s.modeInvestisseur)})</span></td></tr>`).join('')}
  </tbody></table></div>
  <p class="note" style="margin-top:14px">${t.venteNote}</p>`;
}

let decryptage = null; // { tour, titre } affiché dans la fenêtre Décrypter

function ouvrirDecrypter(onglet = 'signez') {
  const { tour, titre } = decryptage;
  const d = decrypter(e, tour);
  const lignes = lignesTermSheet(e, tour).map((l) => {
    const tm = l.terme ? terme(l.terme) : null;
    return `<div class="${l.piege ? 'piege-ligne' : ''}"><dt>${x(l.cle)}${deuxPoints()}${x(l.val)}</dt>${tm ? `<dd class="explique">${x(tm.definition)} ${l.piege ? `<b>${t.lePiege}</b> ${x(tm.piege)}` : ''} <button type="button" class="lien" data-terme="${tm.id}">${t.lienLexique}</button></dd>` : ''}</div>`;
  }).join('');
  const contenu = { signez: `<dl class="lignes-ts">${lignes}</dl>`, calcul: etapesCalcul(d), vente: tableauVente(d) }[onglet];
  ouvrir(`<h2>${titre}</h2>
    <p class="sous">${t.decrypterSous(F.pct(d.avant), F.pct(d.apres))}</p>
    <div class="onglets" role="tablist">
      ${t.onglets.map(([k, n]) => `<button role="tab" type="button" data-onglet="${k}" aria-selected="${k === onglet}">${n}</button>`).join('')}
    </div>${contenu}`);
}

function ouvrirCalcul(calcul, entree) {
  ouvrir(`<h2>${entree?.titre ? jx(entree.titre) : t.leCalcul}</h2><p class="sous">${t.calculSous(entree?.mois ?? e.mois)}</p>${etapesCalcul(calcul)}
    <h3>${t.etALaVente}</h3>${tableauVente(calcul)}`);
}

function tableauCascade(prix) {
  const c = cascade(e.table, prix).filter((y) => y.montant > 0 || y.pct > 0).sort((a, b) => b.montant - a.montant);
  return `<div class="defile"><table class="compare"><thead><tr>${t.cascadeCols.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>
    ${c.map((y) => `<tr><td>${y.id === 'vous' ? `<b>${t.vous}</b>` : x(y.nom)}</td><td>${F.pct(y.pct)}</td><td>${mode(y.mode)}</td><td>${F.euros(y.montant)}</td></tr>`).join('')}</tbody></table></div>`;
}

function ouvrirSortie() {
  const s = carte.sortie;
  const v = cascade(e.table, s.prix).find((y) => y.id === 'vous') ?? { pct: 0, montant: 0 };
  ouvrir(`<h2>${t.sortieTitre(s.acheteur, F.euros(s.prix))}</h2>
    <p class="sous">${t.sortieSous(F.pct(v.pct), F.euros(v.pct * s.prix), F.euros(v.montant))}</p>
    ${tableauCascade(s.prix)}
    <p class="note" style="margin-top:14px">${t.sortieNote} <button type="button" class="lien" data-terme="cascade">${t.lexiqueCascade}</button></p>`);
}

const couleur = (d) => (d.id === 'vous' ? 'var(--galette)' : d.categorie === 'fondateur' ? 'var(--galette-2)' : d.categorie === 'esop' ? 'var(--part-esop)' : 'var(--part-inv)');
function decrirePref(p) {
  const m = langue === 'en' ? String(p.multiple) : String(p.multiple).replace('.', ',');
  const part = p.participatif ? (p.plafond ? t.plafonnee(p.plafond) : t.participative) : t.nonParticipative;
  return t.pref(m, part, F.euros(p.investi));
}

function ouvrirTableau() {
  const T = totalActions();
  const captable = ordreTable().map((d) => `
    <li class="${d.id === 'vous' ? 'vous' : ''}"><i class="pastille" style="background:${couleur(d)}"></i>
      <span>${x(d.nom)}${d.pref ? `<span class="pref">${decrirePref(d.pref)}</span>` : ''}</span><span class="pct">${F.pct(d.actions / T)}</span></li>`).join('')
    + e.notes.map((n) => `<li><i class="pastille" style="background:var(--part-inv)"></i>
      <span>${x(n.nom)}<span class="pref">${F.euros(n.montant)} ${t.enAttente}${n.plafondValo ? `, ${t.plafond} ${F.euros(n.plafondValo)}` : ''}</span></span><span class="pct">${F.pct(0)}</span></li>`).join('');
  const kpis = [
    [t.kpis.tresorerie, F.euros(e.tresorerie)], [t.kpis.runway, F.mois(runway(e))], [t.kpis.mrr, F.euros(e.mrr)],
    [t.kpis.burn, F.euros(e.burn + (e.dette?.mensualite ?? 0))],
    ...(e.derniere ? [[t.kpis.post, F.euros(e.derniere.postMoney)]] : []),
    ...(e.encaisse ? [[t.kpis.encaisse, F.euros(e.encaisse)]] : []),
  ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  const b = e.board;
  const f = feve(e);
  ouvrir(`<h2>${t.tableau}</h2><p class="sous">${t.mois(e.mois)}, ${etapeEnCours()} · ${x('{forme}')}, ${CADRES[e.pays].nom[langue]}</p>
    <div class="tableau">
      <section><h3>${t.capTable}</h3><ul class="captable">${captable}</ul></section>
      <section><h3>${t.chiffres}</h3><dl class="kpis">${kpis}</dl>
        <h3>${t.leBoard}</h3><div class="board">${'<i class="siege f"></i>'.repeat(b.fondateurs)}${'<i class="siege i"></i>'.repeat(b.investisseurs)}${'<i class="siege n"></i>'.repeat(b.independants)}
        <span>&nbsp;${f === 'vous' ? t.feveVous : f === 'partage' ? t.fevePartage : t.feveInv}</span></div>
      </section>
    </div>`);
}

function ouvrirJournal() {
  const entrees = [...e.journal].reverse();
  ouvrir(`<h2>${t.journal}</h2><p class="sous">${t.journalSous}</p>
    ${entrees.length ? `<ul class="journal">${entrees.map((j, i) => {
      const delta = j.type === 'dilution' ? j.apres - j.avant : 0;
      return `<li><span class="m">${t.mois(j.mois)}</span><div><b>${jx(j.titre)}${j.cachee ? `<span class="etiquette-cachee">${t.aVenir}</span>` : ''}</b>${j.texte ? `<span>${jx(j.texte)}</span>` : ''}
        ${j.calcul ? ` <button type="button" class="lien" data-journal="${e.journal.length - 1 - i}">${t.voirCalcul}</button>` : ''}
        ${j.terme ? ` <button type="button" class="lien" data-terme="${j.terme}">${t.lienLexique}</button>` : ''}</div>
        <span class="delta ${delta < 0 ? 'baisse' : delta > 0 ? 'hausse' : ''}">${Math.abs(delta) > 0.0005 ? points(delta) : ''}</span></li>`;
    }).join('')}</ul>` : `<p>${t.rien}</p>`}`);
}

function ouvrirLexique(id = 'dilution') {
  const tm = terme(id) ?? contenus.lexique[0];
  const frise = tm.frise ? `<div class="frise-vesting"><span style="flex:12;background:var(--stabilo-rose)">${t.frise[0]}</span><span style="flex:36;background:linear-gradient(90deg,var(--stabilo),var(--galette))">${t.frise[1]}</span></div>` : '';
  ouvrir(`<h2>${t.lexique}</h2><p class="sous">${t.lexiqueSous}</p>
    <nav class="lexique-nav">${contenus.lexique.map((y) => `<button type="button" data-terme="${y.id}" aria-current="${y.id === tm.id}">${x(y.terme)}</button>`).join('')}</nav>
    <div class="definition"><h3>${x(tm.terme)}</h3><p>${x(tm.definition)}</p>${frise}<p class="ex"><b>${t.exemple}</b> ${x(tm.exemple)}</p><p class="piege-texte"><b>${t.lePiege}</b> ${x(tm.piege)}</p></div>`);
}

// ───────── Écran de fin ─────────

function film() {
  const h = e.historique;
  const W = 440; const H = 200; const g = 40; const max = Math.max(...h.map((y) => y.part), 0.01);
  const X = (m) => g + ((W - g - 10) * m) / Math.max(1, e.mois);
  const Y = (p) => 20 + (150 * (1 - p / max));
  let d = `M${X(0)} ${Y(h[0].part)}`;
  for (const pt of h.slice(1)) d += `H${X(pt.mois).toFixed(1)}V${Y(pt.part).toFixed(1)}`;
  const marques = e.journal.map((j, i) => ({ j, i })).filter(({ j }) => j.type === 'dilution' && Math.abs(j.apres - j.avant) > 0.002);
  const grad = [0, max / 2, max].map((p) => `<path d="M${g} ${Y(p)}H${W - 10}" stroke="var(--trait)"/><text x="0" y="${Y(p) + 4}">${F.pct(p, 0)}</text>`).join('');
  return `<svg class="film" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${t.filmAria}">${grad}
    <path d="${d}H${X(e.mois)}" stroke="var(--galette-croute)" stroke-width="3" fill="none"/>
    ${marques.map(({ j, i }) => `<g class="point" tabindex="0" role="button" data-journal="${i}" aria-label="${jx(j.titre)}"><circle cx="${X(j.mois)}" cy="${Y(j.apres)}" r="6" fill="var(--papier)" stroke="var(--encre)" stroke-width="2"/><title>${jx(j.titre)}${deuxPoints()}${points(j.apres - j.avant)}</title></g>`).join('')}
    <text x="${g}" y="${H - 4}">${t.mois0}</text><text x="${W - 70}" y="${H - 4}">${t.moisN(e.mois)}</text></svg>`;
}

function afficherFin() {
  const f = e.fin;
  const tf = contenus.fin(e, f);
  const pctVous = partVous(e);
  const vente = f.prix > 0;
  const naif = pctVous * f.prix + f.encaisse;
  const ecart = vente && f.reel < naif * 0.97;
  const c = vente ? [...f.cascade].filter((y) => y.montant > 0).sort((a, b) => b.montant - a.montant) : [];
  const max = c[0]?.montant || 1;
  const clauses = e.journal.filter((j) => j.type === 'clause' || (j.type === 'dilution' && j.calcul));
  const record = Number(stock.lire('dilution-record') || 0);
  if (f.reel > record) stock.ecrire('dilution-record', String(Math.round(f.reel)));
  ouvrir(`<div class="fin">
    <h2>${x(tf.titre)}</h2><p style="color:var(--encre-douce)">${x(tf.texte)}</p>
    <div class="verdict">
      <div class="${ecart ? 'naif' : ''}"><span class="montant">${F.euros(vente ? naif : 0)}</span><p>${vente ? t.pensiez(F.pct(pctVous), F.euros(f.prix), f.encaisse) : t.valent}</p></div>
      <div><span class="montant">${F.euros(f.reel)}</span><p>${vente ? (ecart ? t.touchezEcart(F.euros(f.preferences)) : t.touchezSansEcart(F.euros(f.preferences))) : f.encaisse ? t.secondaireSeule : t.rienDuTout}${record && f.reel > record ? t.record : ''}</p></div>
    </div>
    <div class="fin-grille">
      <div><h3>${t.film}</h3>${film()}<p class="note">${t.filmNote}</p></div>
      <div>${vente ? `<h3>${t.quiTouche(F.euros(f.prix))}</h3><div class="cascade">${c.map((y) => `
        <div class="ligne"><span>${y.id === 'vous' ? `<b>${t.vous}</b>` : x(y.nom)}</span><i class="barre ${y.id === 'vous' ? 'vous' : y.categorie === 'esop' ? 'esop' : ''}" style="width:${Math.max(2, (y.montant / max) * 100)}%;${y.categorie === 'fondateur' && y.id !== 'vous' ? 'background:var(--galette-2)' : ''}"></i><span class="val">${F.euros(y.montant)}</span>${y.mode !== 'ordinaire' ? `<span class="mode">${mode(y.mode)}</span>` : ''}</div>`).join('')}</div>` : `<h3>${t.tableFin}</h3>${tableauCascade(0)}`}</div>
    </div>
    <div class="clauses"><h3>${t.signe}</h3>${clauses.length ? `<ul>${clauses.map((j) => `<li>${t.mois(j.mois)}${deuxPoints()}${jx(j.titre)}</li>`).join('')}</ul>` : `<p>${t.prudent}</p>`}</div>
    <p class="actions"><button class="bouton-plein" type="button" data-action="rejouer">${t.rejouer}</button><button class="outil discret" type="button" data-action="journal">${t.journalComplet}</button></p>
  </div>`, { large: true });
}

// ───────── Délégation des clics et du clavier ─────────

document.addEventListener('click', (ev) => {
  const c = ev.target.closest('[data-terme],[data-action],[data-onglet],[data-journal],[data-fermer],[data-choix],[data-offre],[data-negocier],[data-decrypter],[data-decrypter-tour],[data-signer],[data-refuser],[data-ecarter],[data-langue],[data-pays],[data-secteur]');
  if (!c) return;
  const ds = c.dataset;
  if (ds.langue) { langue = ds.langue; ouvrirAccueil(); }
  else if (ds.pays) { pays = ds.pays; ouvrirAccueil(); }
  else if (ds.secteur) { secteurChoisi = ds.secteur; ouvrirAccueil(); }
  else if (ds.action === 'commencer') { $('fenetre').close(); demarrer(); }
  else if (!e) return;
  else if (ds.fermer !== undefined) $('fenetre').close();
  else if (ds.choix !== undefined) choisir(Number(ds.choix));
  else if (ds.terme) ouvrirLexique(ds.terme);
  else if (ds.onglet) ouvrirDecrypter(ds.onglet);
  else if (ds.journal) {
    const j = e.journal[Number(ds.journal)];
    if (j.calcul) ouvrirCalcul(j.calcul, j); else ouvrirJournal();
  } else if (ds.offre) {
    selection = selection.includes(ds.offre) ? selection.filter((y) => y !== ds.offre) : [...selection, ds.offre];
    rendreLevee();
  } else if (ds.negocier) actionLevee({ type: 'negocier', id: ds.negocier });
  else if (ds.ecarter) { selection = selection.filter((y) => y !== ds.ecarter); actionLevee({ type: 'ecarter', id: ds.ecarter }); }
  else if (ds.decrypter) {
    const o = e.levee.offres.find((y) => y.id === ds.decrypter);
    decryptage = { tour: o, titre: t.decrypterOffre(x(o.nom)) };
    ouvrirDecrypter();
  } else if (ds.decrypterTour !== undefined) {
    const tour = composerTour(e, selection);
    decryptage = { tour: tour.tour, titre: tour.tour.participants.length > 1 ? t.decrypterTourDe(x(tour.chef.nom)) : t.decrypterOffre(x(tour.chef.nom)) };
    ouvrirDecrypter();
  } else if (ds.signer !== undefined) { if (selection.length) actionLevee({ type: 'signer', ids: selection }); }
  else if (ds.refuser !== undefined) actionLevee({ type: 'refuser' });
  else if (ds.action === 'voir-choix') { voirChoix = true; $('options').classList.remove('masque'); c.remove(); $('options').querySelector('button')?.focus(); }
  else if (ds.action === 'sortie') ouvrirSortie();
  else if (ds.action === 'calcul') ouvrirCalcul(carte.calcul, { titre: t.calculLevee, mois: e.mois });
  else if (ds.action === 'journal') ouvrirJournal();
  else if (ds.action === 'rejouer') ouvrirAccueil();
});

// Aperçu des jauges au survol ou au focus d'une carte de choix.
for (const evt of ['pointerover', 'focusin']) {
  $('options').addEventListener(evt, (y) => { const b = y.target.closest('[data-choix]'); montrerApercu(b ? Number(b.dataset.choix) : null); });
}
$('options').addEventListener('pointerleave', () => montrerApercu(null));
$('options').addEventListener('focusout', () => montrerApercu(null));

addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' || ev.key === ' ') {
    if (ev.target.matches('.film .point')) { ev.preventDefault(); ev.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
    return;
  }
  if (!e || $('fenetre').open || ev.altKey || ev.ctrlKey || ev.metaKey || ev.target.matches('input, textarea')) return;
  if (/^[1-9]$/.test(ev.key)) choisir(Number(ev.key) - 1);
  const direction = { ArrowLeft: 'gauche', ArrowUp: 'haut', ArrowRight: 'droite' }[ev.key];
  if (direction && carte && carte.type !== 'levee') {
    const i = sensOptions(options(carte).length)[direction];
    if (i !== undefined) { ev.preventDefault(); choisir(i); }
  }
});
$('fenetre').addEventListener('click', (ev) => { if (ev.target === $('fenetre')) $('fenetre').close(); });
// Fermer l'accueil sans cliquer « Commencer » lance quand même la partie avec les choix affichés.
$('fenetre').addEventListener('close', () => { if (!e) demarrer(); });

$('btn-tableau').addEventListener('click', () => e && ouvrirTableau());
$('btn-journal').addEventListener('click', () => e && (e.fin ? afficherFin() : ouvrirJournal()));
$('btn-lexique').addEventListener('click', () => e && ouvrirLexique('dilution'));
$('btn-reglages').addEventListener('click', ouvrirAccueil);
const btnProf = $('btn-prof');
btnProf.setAttribute('aria-pressed', String(prof));
btnProf.addEventListener('click', () => {
  prof = !prof;
  btnProf.setAttribute('aria-pressed', String(prof));
  stock.ecrire('dilution-prof', prof ? '1' : '0');
  if (e) rendre();
});
addEventListener('resize', () => e && rendreJauges());

brancherGlisser();
appliquerLangue();
ouvrirAccueil();

// Accès pour les tests de bout en bout.
window.__dilution = {
  etat: () => e, carte: () => carte, choisir, actionLevee, selection: () => selection,
  commencer: (l = langue, p = pays, s = secteurChoisi) => { langue = l; pays = p; secteurChoisi = s; if ($('fenetre').open) $('fenetre').close(); if (!e || e.langue !== l || e.pays !== p) demarrer(); },
};
