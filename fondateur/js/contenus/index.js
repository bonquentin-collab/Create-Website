// Assemble les contenus du jeu dans la langue du joueur.
// La logique des cartes (effets, conditions, conséquences) est écrite une seule fois, dans contenus/fr/ ;
// l'anglais remplace seulement les textes (contenus/en/), carte par carte.
import { CARTES, ROLES } from './fr/cartes.js';
import { brancherSuites } from './fr/suites.js';
import { DILEMMES, SUITES_DILEMMES, LIENS_DILEMMES } from './fr/dilemmes.js';
import { LEXIQUE } from './fr/lexique.js';
import { CARTES_EN } from './en/cartes.js';
import { JOURNAL_EN, CAUSES_EN } from './en/journal.js';
import { LEXIQUE_EN } from './en/lexique.js';
import { ROLES_EN } from './en/roles.js';
import { formats } from '../format.js';
import { vendre, valoMarche, runway, partVous } from '../moteur.js';
import { bouger, noter, voixDuBoard, programmer } from '../etat.js';
import { preferencesTotales } from '../captable.js';
import { cadre } from '../cadres/index.js';
import { L, loc } from '../i18n.js';
import { OUVERTURES } from './cartes/ouvertures.js';
import { SAAS } from './cartes/saas.js';
import { DEEPTECH } from './cartes/deeptech.js';
import { DEFENSE } from './cartes/defense.js';
import { THEMES } from './cartes/index.js';

const T = (e, fr, en) => (e.langue === 'en' ? en : fr);

// Hors de France, chaque augmentation de capital passe devant un notaire.
const NOTAIRE = {
  id: 'notaire-levee', qui: 'avocat', force: true, info: true, sansTemps: true,
  texte: "« Pour enregistrer l'augmentation de capital, tout le monde doit passer devant le {notaire} : lecture intégrale de l'acte à voix haute, 18 k€ de frais, et chaque investisseur présent ou représenté. »",
  g: { label: 'Payer et signer', effet: () => {} },
  d: {
    label: 'Payer et signer',
    effet: (e) => {
      e.tresorerie -= 18_000;
      noter(e, { type: 'evenement', titre: 'Frais de notaire pour la levée', texte: "Hors de France, l'augmentation de capital passe par un acte notarié : du temps et des frais, à chaque levée." });
    },
  },
};

// Une carte où parle {cofondatrice} n'a de sens que si elle est là.
const avecInes = (c) => (c.qui !== 'ines' ? c : {
  ...c, cond: (e) => e.table.some((d) => d.id === 'ines' && d.actions > 0) && !e.drapeaux.inesPartie && (!c.cond || c.cond(e)),
});

const BASE = [...brancherSuites(CARTES, LIENS_DILEMMES), ...DILEMMES, ...SUITES_DILEMMES, NOTAIRE,
  ...OUVERTURES, ...SAAS, ...DEEPTECH, ...DEFENSE, ...THEMES].map(avecInes);

// Remplace les textes d'une carte par leur version anglaise, en gardant ses effets.
function traduireCarte(c) {
  const t = CARTES_EN[c.id];
  if (!t) return c;
  const copie = { ...c, texte: t.texte };
  if (c.options) copie.options = c.options.map((o, i) => ({ ...o, label: t.options[i] ?? o.label }));
  else {
    const cles = c.info ? ['d'] : ['g', 'h', 'd'].filter((k) => c[k]);
    cles.forEach((k, i) => { copie[k] = { ...c[k], label: t.options[i] ?? c[k].label }; });
    if (c.info && c.g) copie.g = { ...c.g, label: t.options[0] ?? c.g.label };
  }
  return copie;
}

const CARTES_PAR_LANGUE = { fr: BASE, en: BASE.map(traduireCarte) };

// Texte d'une entrée de journal ou d'un rappel : bilingue, ou français traduit par le dictionnaire.
export function texteJournal(e, v) {
  if (typeof v === 'string' && e.langue === 'en') return loc(e, JOURNAL_EN[v] ?? CAUSES_EN[v] ?? v);
  return loc(e, v);
}

export const nomEtape = (e, i) => cadre(e.pays).etapes[e.langue === 'en' ? 'en' : 'fr'][i];

export const accroche = (e, profil) => ({
  propre: T(e, "« J'ai lu vos chiffres deux fois. Offre standard, sans surprise. Je lis aussi les annexes. »", '"I read your numbers twice. A standard offer, no surprises. I read the appendices too."'),
  flatteur: T(e, "« Tu es le meilleur fondateur que j'ai vu cette année. La valo la plus haute du marché, crois-moi. On signe ce soir ? »", '"You\'re the best founder I\'ve seen this year. The highest valuation on the market, trust me. Shall we sign tonight?"'),
  corporate: T(e, "« Notre groupe croit énormément en vous. De l'argent et des synergies. La préemption ? Une formalité. »", '"Our group believes in you enormously. Money and synergies. The right of first refusal? A formality."'),
  croissance: T(e, "« On aime les boîtes qui scalent. Préférence un peu participative, mais plafonnée : très standard. »", '"We like companies that scale. A slightly participating preference, but capped: very standard."'),
  angels: T(e, "« Petit ticket, pas de siège, pas de chichis. On suit volontiers un fonds, on ne mène pas. »", '"Small ticket, no seat, no fuss. We happily follow a fund; we don\'t lead."'),
})[profil];

export const issueNego = (e, issue, n) => ({
  mieux: T(e, `${n} fait un geste : une clause s'améliore.`, `${n} makes a concession: one clause improves.`),
  pareil: T(e, `${n} ne bouge pas : « C'est notre dernier mot. »`, `${n} won't budge: "That's our final offer."`),
  retrait: T(e, `${n} se retire : « Ce n'est pas vous, c'est notre thèse d'investissement. »`, `${n} walks away: "It's not you, it's our investment thesis."`),
  ecartee: T(e, `Vous avez écarté ${n}.`, `You set ${n} aside.`),
})[issue];

export const semaines = (e, n) => T(e, `${n} semaine${n > 1 ? 's' : ''}`, `${n} week${n > 1 ? 's' : ''}`);

// Lignes de la term sheet, avec le niveau de risque de chaque clause (pour le mode prof).
export function lignesTermSheet(e, o) {
  const F = formats(e.langue);
  const mult = e.langue === 'en' ? String(o.multiple) : String(o.multiple).replace('.', ',');
  const pref = T(e,
    `${mult}x, ${o.participatif ? (o.plafond ? `participative, plafonnée à ${o.plafond}x` : 'participative') : 'non participative'}`,
    `${mult}x, ${o.participatif ? (o.plafond ? `participating, capped at ${o.plafond}x` : 'participating') : 'non-participating'}`);
  const autres = o.autres.map((a) => ({
    drag: T(e, 'Drag-along (sortie forcée)', 'Drag-along (forced sale)'),
    preemption: T(e, 'Droit de préemption sur la vente', 'Right of first refusal on a sale'),
  })[a]);
  const sieges = o.sieges
    ? T(e, `${o.sieges} siège${o.sieges > 1 ? 's' : ''} investisseur${o.sieges > 1 ? 's' : ''}${o.independant ? ' et 1 indépendant' : ''}`, `${o.sieges} investor seat${o.sieges > 1 ? 's' : ''}${o.independant ? ' and 1 independent' : ''}`)
    : T(e, 'Aucun siège', 'No seat');
  const pool = o.poolCible
    ? T(e, `${F.pct(o.poolCible, 0)} après la levée, créé ${o.poolPreMoney ? 'avant la levée' : 'après la levée'}`, `${F.pct(o.poolCible, 0)} post-round, created ${o.poolPreMoney ? 'before the round' : 'after the round'}`)
    : T(e, 'Pas de nouveau pool', 'No new pool');
  return [
    { cle: T(e, 'Montant', 'Amount'), val: F.euros(o.montant) },
    { cle: T(e, 'Valorisation pré-money', 'Pre-money valuation'), val: F.euros(o.preMoney), terme: 'premoney' },
    { cle: T(e, 'Préférence de liquidation', 'Liquidation preference'), val: pref, terme: o.participatif ? 'participative' : 'preference', piege: o.participatif || o.multiple > 1 },
    { cle: 'Anti-dilution', val: o.antiDilution === 'ratchet' ? T(e, 'Ratchet total', 'Full ratchet') : T(e, 'Moyenne pondérée large', 'Broad-based weighted average'), terme: o.antiDilution === 'ratchet' ? 'ratchet' : 'moyenne', piege: o.antiDilution === 'ratchet' },
    { cle: T(e, 'Pool de {stockOptions}', '{stockOptions} pool'), val: pool, terme: o.poolPreMoney ? 'shuffle' : 'bspce', piege: o.poolPreMoney && o.poolCible >= 0.15 },
    { cle: 'Board', val: sieges, terme: 'board', piege: o.sieges >= 2 },
    ...(autres.length ? [{ cle: T(e, 'Autres clauses', 'Other clauses'), val: autres.join(', '), terme: o.autres[0] === 'drag' ? 'drag' : 'preemption', piege: true }] : []),
  ];
}

const info = (qui, texte, label, extra = {}) => ({
  qui, texte, info: true, sansTemps: true,
  g: { label, effet: () => {} }, d: { label, effet: () => {} }, ...extra,
});

function carteSortie(c, e) {
  const F = formats(e.langue);
  const s = c.sortie;
  const pv = partVous(e);
  const carte = {
    type: 'sortie', qui: 'avocat', sortie: s,
    texte: s.acquihire
      ? T(e, `« ${s.acheteur} propose de racheter l'entreprise pour ${F.euros(s.prix)}, surtout pour récupérer l'équipe. Vous détenez ${F.pct(pv)}. Avant de rêver, regardons les préférences : il y en a pour ${F.euros(preferencesTotales(e.table))}. »`,
        `"${s.acheteur} offers to buy the company for ${F.euros(s.prix)}, mostly to get the team. You own ${F.pct(pv)}. Before you dream, look at the preferences: ${F.euros(preferencesTotales(e.table))} of them."`)
      : T(e, `« ${s.negociee ? `Après négociation, ${s.acheteur} monte à` : `${s.acheteur} propose de racheter 100 % de l'entreprise pour`} ${F.euros(s.prix)}. Vous détenez ${F.pct(pv)}, soit ${F.euros(pv * s.prix)} sur le papier. Sur le papier. »`,
        `"${s.negociee ? `After negotiation, ${s.acheteur} goes up to` : `${s.acheteur} offers to buy 100% of the company for`} ${F.euros(s.prix)}. You own ${F.pct(pv)}, that's ${F.euros(pv * s.prix)} on paper. On paper."`),
    g: {
      label: T(e, 'Refuser', 'Refuse'),
      effet: (et, rng) => {
        if (et.drapeaux.drag && s.prix >= preferencesTotales(et.table) * 1.2 && rng() < 0.5) et.file.unshift({ special: 'drag', sortie: s });
        else bouger(et, { investisseurs: -6 });
      },
    },
    h: {
      label: T(e, 'Négocier le prix', 'Negotiate the price'),
      effet: (et, rng) => {
        if (rng() < 0.5) et.file.unshift({ special: 'sortie', sortie: { ...s, prix: Math.round(s.prix * 1.15 / 1e5) * 1e5, negociee: true } });
        else noter(et, { type: 'evenement', titre: L(`${s.acheteur} se retire`, `${s.acheteur} walks away`), texte: 'L’acheteur a trouvé une autre cible pendant que vous négociiez.' });
      },
    },
    d: { label: T(e, 'Vendre', 'Sell'), effet: (et) => vendre(et, s) },
  };
  if (s.negociee || s.acquihire) delete carte.h;
  return carte;
}

function special(c, e) {
  const F = formats(e.langue);
  switch (c.special) {
    case 'depart': return carteDepart(e);
    case 'levee': {
      if (!e.levee) return null;
      const r = F.mois(runway(e));
      const etape = nomEtape(e, e.levee.etapeCible);
      return {
        type: 'levee', qui: 'avocat', sansTemps: true, options: [],
        texte: runway(e) < 4
          ? T(e, `Levée ${etape}. Il vous reste ${r} de trésorerie : vous n'avez pas vraiment le luxe de refuser. Choisissez un chef de file, et éventuellement des fonds qui le suivent au même prix.`,
            `${etape} round. You have ${r} of cash left: you can't really afford to say no. Pick a lead investor, and possibly funds that follow at the same price.`)
          : T(e, `Levée ${etape}. Il vous reste ${r} de trésorerie. Choisissez un chef de file, et éventuellement des fonds qui le suivent au même prix. Chaque négociation prend une à trois semaines.`,
            `${etape} round. You have ${r} of cash left. Pick a lead investor, and possibly funds that follow at the same price. Each negotiation takes one to three weeks.`),
      };
    }
    case 'echecLevee': {
      if (!e.levee) return null;
      e.levee.offres = [];
      const avecInvestisseurs = e.table.some((d) => d.categorie === 'investisseur' && d.pref);
      return {
        qui: avecInvestisseurs ? voixDuBoard(e) : 'mere',
        texte: avecInvestisseurs
          ? T(e, '« Aucun fonds ne signe. Vos investisseurs actuels peuvent faire un pont : un {convertible} avec 25 % de décote, converti à la prochaine levée. Sinon, il faut couper les dépenses. »',
            '"No fund will sign. Your current investors can bridge you: a {convertible} with a 25% discount, converting at the next round. Otherwise, you must cut spending."')
          : T(e, "« Personne n'a voulu de ta start-up ? Ton père et moi pouvons te prêter 50 000 €. Ou alors tu réduis les frais, comme tout le monde. »",
            '"Nobody wanted your start-up? Your father and I can lend you €50,000. Or you cut costs, like everyone else."'),
        g: { label: T(e, 'Couper le burn de 40 %', 'Cut burn by 40%'), effet: (et) => { et.burn *= 0.6; bouger(et, { equipe: -22, produit: -8 }); et.levee = null; et.drapeaux.moisEchecLevee = et.mois; programmer(et, 'epargne-perso', 2, 'Aucun fonds n’a signé'); } },
        d: {
          label: avecInvestisseurs ? T(e, 'Accepter le pont', 'Accept the bridge') : T(e, "Accepter l'aide familiale", "Accept the family's help"),
          effet: (et) => {
            if (avecInvestisseurs) {
              const montant = Math.round(et.burn * 8 / 50_000) * 50_000;
              const fr = formats('fr').euros(montant); const en = formats('en').euros(montant);
              et.notes.push({ id: `pont-${et.mois}`, nom: L('Pont des investisseurs ({convertible})', 'Insider bridge ({convertible})'), montant, decote: 0.25, plafondValo: null });
              et.tresorerie += montant;
              noter(et, { type: 'clause', titre: L(`Pont de ${fr} en {convertible}, décote 25 %`, `${en} bridge in {convertible}, 25% discount`), texte: 'Rien ne bouge aujourd’hui. À la prochaine levée, il se convertira avec 25 % de réduction sur le prix.', terme: 'bsaair', cachee: true });
            } else {
              et.tresorerie += 50_000;
              bouger(et, { equipe: -5 });
            }
            et.levee = null;
            et.drapeaux.moisEchecLevee = et.mois;
            programmer(et, 'epargne-perso', 1, 'Aucun fonds n’a signé');
          },
        },
      };
    }
    case 'bilanLevee': {
      const cl = c.calcul;
      return info(cl.offre.perso,
        T(e, `C'est signé : ${F.euros(cl.offre.montant)} sur un compte en banque. Votre part passe à ${F.pct(partVous(e))}. Une simple règle de trois promettait ${F.pct(cl.partNaive)}.${cl.conversions.length ? ' Le {convertible} s\'est converti au passage.' : ''}${cl.ajustements.length ? " Et l'anti-dilution des anciens investisseurs s'est déclenchée." : ''}`,
          `Signed: ${F.euros(cl.offre.montant)} in the bank. Your stake drops to ${F.pct(partVous(e))}. A simple rule of three promised ${F.pct(cl.partNaive)}.${cl.conversions.length ? ' The {convertible} converted along the way.' : ''}${cl.ajustements.length ? " And the earlier investors' anti-dilution kicked in." : ''}`),
        T(e, 'Au travail', 'Back to work'), { calcul: cl });
    }
    case 'sortie':
      return carteSortie(c, e);
    case 'drag': {
      const label = T(e, 'Vendre, donc', 'Sell, then');
      return info('marcantoine', T(e, `« Désolé, mais le board a voté. Avec le drag-along, tu vends à ${c.sortie.acheteur}, que tu le veuilles ou non. »`, `"Sorry, but the board has voted. With the drag-along, you sell to ${c.sortie.acheteur}, whether you like it or not."`), label, {
        g: { label, effet: (et) => vendre(et, c.sortie, 'drag') },
        d: { label, effet: (et) => vendre(et, c.sortie, 'drag') },
        sansTemps: true,
      });
    }
    case 'liquidite': {
      const s = { prix: Math.round(valoMarche(e, Math.max(1, e.etape)) / 1e5) * 1e5, acheteur: T(e, 'un fonds de rachat', 'a buyout fund') };
      const label = T(e, 'Signer la vente', 'Sign the sale');
      return info(voixDuBoard(e), T(e, `Neuf ans. Les fonds doivent rendre l'argent à leurs propres investisseurs : l'entreprise est vendue à ${s.acheteur} pour ${F.euros(s.prix)}.`, `Nine years. The funds must return money to their own investors: the company is sold to ${s.acheteur} for ${F.euros(s.prix)}.`), label, {
        g: { label, effet: (et) => vendre(et, s, 'liquidite') },
        d: { label, effet: (et) => vendre(et, s, 'liquidite') },
      });
    }
    default:
      return null;
  }
}

function fin(e, f) {
  const F = formats(e.langue);
  const m = e.mois;
  const t = {
    vente: [`Mois ${m} : vous vendez à ${f.acheteur} pour ${F.euros(f.prix)}`, 'Une sortie. Reste à savoir pour qui.', `Month ${m}: you sell to ${f.acheteur} for ${F.euros(f.prix)}`, 'An exit. The question is: for whom?'],
    drag: [`Mois ${m} : le board vous fait vendre à ${f.acheteur}`, 'Le drag-along a joué : les investisseurs ont décidé pour vous.', `Month ${m}: the board makes you sell to ${f.acheteur}`, 'The drag-along kicked in: the investors decided for you.'],
    liquidite: [`Mois ${m} : vente forcée pour ${F.euros(f.prix)}`, 'Les fonds avaient une date de fin. Vous, pas vraiment.', `Month ${m}: forced sale for ${F.euros(f.prix)}`, 'The funds had an end date. You, not really.'],
    faillite: [`Mois ${m} : liquidation judiciaire`, 'Plus un euro en banque. Vos actions ne valent plus rien, les préférences non plus : pour une fois, tout le monde est à égalité.', `Month ${m}: insolvency`, 'Not a euro left in the bank. Your shares are worthless, and so are the preferences: for once, everyone is equal.'],
    equipe: [`Mois ${m} : l'équipe démissionne`, 'Un vendredi, tout le monde envoie sa lettre en même temps. Ils ont créé une coopérative.', `Month ${m}: the team resigns`, 'One Friday, everyone sends their letter at the same time. They have started a cooperative.'],
    produit: [`Mois ${m} : votre produit est dépassé`, "Plus personne ne s'en sert. Même votre mère est passée chez le concurrent.", `Month ${m}: your product is obsolete`, 'Nobody uses it any more. Even your mother switched to the competitor.'],
    depart: [`Mois ${m} : vous quittez votre entreprise`, `Vous gardez les actions qui vous étaient acquises. Ce qu'elles vaudraient si l'entreprise était vendue à sa dernière valorisation (${F.euros(f.prix)}) est calculé ci-dessous ; elle continue sans vous.`, `Month ${m}: you leave your company`, `You keep your vested shares. What they would be worth if the company were sold at its last valuation (${F.euros(f.prix)}) is shown below; it carries on without you.`],
    revoque: [`Mois ${m} : le board vous remplace`, 'Les investisseurs ont la majorité du board. Ils nomment un « CEO expérimenté ». Vous gardez vos actions, mais plus votre entreprise.', `Month ${m}: the board replaces you`, 'The investors hold the board majority. They appoint an "experienced CEO". You keep your shares, but not your company.'],
  }[f.type];
  return e.langue === 'en' ? { titre: t[2], texte: t[3] } : { titre: t[0], texte: t[1] };
}

// Le début de partie : la carte qui présente votre situation, puis quelques ouvertures tirées au hasard,
// à des mois différents. Aucune n'est obligatoire : chaque partie commence autrement.
const SITUATION_OUVERTURE = { dormant: 'dormant-rachat', agence: 'agence-parts' };
const DEPART_OUVERTURE = { spinoff: 'spinoff-licence', lovemoney: 'famille-avis', exgroupe: 'exgroupe-ip', subvention: 'subvention-conditions', garage: 'garage-nuit' };
const FINANCEMENTS = ['bsa-air', 'angels-actions', 'pret-honneur', 'accelerateur', 'concours-innovation', 'client-avance'];

function debut(e, rng = Math.random) {
  const tirer = (liste) => liste[Math.floor(rng() * liste.length)];
  const mois = (a, b) => a + Math.floor(rng() * (b - a + 1));
  e.file.push({ special: 'depart' });
  programmer(e, `ouverture-${e.secteur}`, mois(0, 2));
  const associes = e.table.some((d) => d.id === 'ines');
  if (associes && rng() < 0.85) programmer(e, tirer(['pacte-vesting', 'pacte-vesting', 'vesting-avocat']), mois(1, 3));
  if (associes && e.equipe === 'duo' && rng() < 0.35) programmer(e, 'egalite-parts', mois(4, 9));
  if (SITUATION_OUVERTURE[e.equipe]) programmer(e, SITUATION_OUVERTURE[e.equipe], mois(1, 4));
  if (DEPART_OUVERTURE[e.depart]) programmer(e, DEPART_OUVERTURE[e.depart], mois(2, 6));
  const financements = FINANCEMENTS.filter((id) => !(id === 'client-avance' && e.secteur === 'deeptech'));
  const premier = tirer(financements);
  programmer(e, premier, mois(2, 6));
  if (rng() < 0.4) programmer(e, tirer(financements.filter((id) => id !== premier)), mois(7, 12));
  if (rng() < 0.5) programmer(e, 'premier-salarie', mois(3, 8));
}

const TEXTES_DEPART = {
  secteur: {
    saas: ['un logiciel vendu par abonnement (SaaS)', 'a subscription software product (SaaS)'],
    deeptech: ['une technologie de rupture issue de la recherche (deeptech)', 'a breakthrough technology from research (deeptech)'],
    defense: ['une technologie pour la défense', 'a defence technology'],
  },
  equipe: {
    duo: ['Vous êtes deux fondateurs, avec {cofondatrice}.', 'You are two founders, with {cofondatrice}.'],
    solo: ['Vous êtes seul fondateur. Seul au capital, seul aux nuits blanches.', 'You are the sole founder. Alone on the cap table, alone with the sleepless nights.'],
    trio: ['Vous êtes trois fondateurs, avec {cofondatrice} et {cto}.', 'There are three founders: you, {cofondatrice} and {cto}.'],
    dormant: ['Vous êtes deux à travailler, avec {cofondatrice}. {dormant}, parti au bout de trois mois, a gardé ses parts.', 'Two of you do the work, you and {cofondatrice}. {dormant}, who left after three months, kept his shares.'],
    agence: ['Vous êtes seul fondateur. L’agence CodeFactory a codé la première version contre des parts.', 'You are the sole founder. The agency CodeFactory built the first version in exchange for equity.'],
  },
  depart: {
    garage: ['Vous démarrez avec vos économies, dans une pièce sans fenêtre.', 'You start with your savings, in a windowless room.'],
    pilote: ['Un premier client pilote paie déjà un peu.', 'A first pilot customer is already paying a little.'],
    subvention: ['Une subvention d’innovation vous donne de l’avance. Avec des conditions.', 'An innovation grant gives you a head start. With conditions.'],
    spinoff: ['Votre technologie vient d’un laboratoire public, qui garde 8 % du capital.', 'Your technology comes from a public lab, which keeps 8% of the equity.'],
    exgroupe: ['Vous avez quitté un grand groupe avec une idée. Et peut-être un peu plus qu’une idée.', 'You left a large group with an idea. And maybe a bit more than an idea.'],
    lovemoney: ['Votre famille a mis 100 000 € contre 6 % du capital. Elle viendra à Noël.', 'Your family put in €100,000 for 6% of the equity. They will come for Christmas.'],
  },
};

function carteDepart(e) {
  const F = formats(e.langue);
  const i = e.langue === 'en' ? 1 : 0;
  const s = TEXTES_DEPART;
  const debutTexte = [`Vous lancez ${s.secteur[e.secteur][0]}.`, `You are launching ${s.secteur[e.secteur][1]}.`][i];
  const chiffres = [`Trésorerie : ${F.euros(e.tresorerie)}. Dépenses : ${F.euros(e.burn)} par mois. Revenus : ${F.euros(e.mrr)} par mois.`,
    `Cash: ${F.euros(e.tresorerie)}. Spending: ${F.euros(e.burn)} a month. Revenue: ${F.euros(e.mrr)} a month.`][i];
  const T0 = e.table.reduce((x, d) => x + d.actions, 0);
  const capital = e.table.map((d) => `${d.id === 'vous' ? ['vous', 'you'][i] : loc(e, d.nom).replace(/,.*| \(.*/, '').replace(/^(Votre|Your) /, (m) => m.toLowerCase())} ${F.pct(d.actions / T0)}`).join(', ');
  const texte = `${debutTexte} ${s.equipe[e.equipe][i]} ${s.depart[e.depart][i]} ${['Au capital', 'Cap table'][i]} : ${capital}. ${chiffres}`.replace(' : ', i ? ': ' : ' : ');
  return info('marche', texte, T(e, 'C’est parti', 'Let’s go'), { id: 'depart' });
}

// Les contenus pour une langue donnée.
export function contenusPour(langue = 'fr') {
  return {
    langue,
    cartes: CARTES_PAR_LANGUE[langue] ?? BASE,
    roles: langue === 'en' ? ROLES_EN : ROLES,
    lexique: langue === 'en' ? LEXIQUE_EN : LEXIQUE,
    debut,
    special,
    fin,
  };
}
