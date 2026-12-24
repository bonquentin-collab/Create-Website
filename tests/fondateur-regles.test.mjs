// Les règles en données : ce qu'une carte annonce (avec les chiffres de regles.js) est bien ce qui se produit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES as R, pc } from '../fondateur/js/regles.js';
import { contenus } from '../fondateur/js/contenus/fr/index.js';
import { nouvellePartie, partVous } from '../fondateur/js/etat.js';
import { valoMarche, jouer, appliquerChoix } from '../fondateur/js/moteur.js';
import { total, part } from '../fondateur/js/captable.js';

const carte = (id) => contenus.cartes.find((c) => c.id === id);
const texte = (c, e) => (typeof c.texte === 'function' ? c.texte(e) : c.texte);
const libelle = (l, e) => (typeof l === 'function' ? l(e) : l);
const proche = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≠ ${b}`);
const rngFixe = (v) => () => v;
function partieApresSeed() {
  const e = nouvellePartie();
  contenus.debut(e);
  e.etape = 2;
  e.derniere = { montant: 3e6, prix: 2.5 };
  e.table.push({ id: 'fonds', nom: 'Fonds', categorie: 'investisseur', actions: 400_000, pref: { investi: 3e6, multiple: 1 } });
  return e;
}

test('les multiplicateurs de valorisation annoncés sont ceux appliqués', () => {
  for (const [drapeau, facteur] of Object.entries(R.valorisation)) {
    const e = nouvellePartie();
    const v0 = valoMarche(e);
    e.drapeaux[drapeau] = true;
    proche(valoMarche(e) / v0, facteur, 1e-12);
  }
  assert.ok(texte(carte('pivot-ia')).includes(`+${pc(R.valorisation.ia - 1)}`));
});

test('le BSA AIR signé porte le montant, la décote et le plafond du texte', () => {
  const e = nouvellePartie();
  const c = carte('bsa-air');
  assert.ok(texte(c).includes(pc(R.bsaAir.decote)));
  appliquerChoix(e, c.d, rngFixe(0));
  const n = e.notes.at(-1);
  assert.deepEqual([n.montant, n.decote, n.plafondValo], [R.bsaAir.montant, R.bsaAir.decote, R.bsaAir.plafond]);
  const f = nouvellePartie();
  appliquerChoix(f, c.g, rngFixe(0));
  assert.equal(f.notes.at(-1).plafondValo, R.bsaAir.nego.plafond);
  assert.ok(libelle(c.g.label).includes('4 M€'));
});

test('recharge du pool, BSPCE de la VP Sales, BSA de la banque : la part annoncée est exacte', () => {
  let e = partieApresSeed();
  appliquerChoix(e, carte('pool-refresh').d);
  proche(part(e.table, 'esop'), R.poolRecharge);
  e = partieApresSeed();
  appliquerChoix(e, carte('vp-sales').d);
  proche(part(e.table, 'esop'), R.vpSales.bspce);
  e = partieApresSeed();
  appliquerChoix(e, carte('venture-debt').d);
  proche(part(e.table, 'banque'), R.ventureDebt.bsa);
  assert.equal(e.dette.restant, R.ventureDebt.mois);
  assert.ok(texte(carte('venture-debt'), partieApresSeed()).includes(`${R.ventureDebt.mois} mois`));
});

test('secondaire et crowdfunding : actions et argent conformes au texte', () => {
  let e = partieApresSeed();
  const vous = e.table.find((d) => d.id === 'vous').actions;
  appliquerChoix(e, carte('secondaire').d);
  proche(e.table.find((d) => d.id === 'vous').actions, vous * (1 - R.secondaire.part), 1e-6);
  proche(e.encaisse, vous * R.secondaire.part * e.derniere.prix * R.secondaire.prix, 1e-6);
  e = nouvellePartie();
  const T = total(e.table);
  const t0 = e.tresorerie;
  appliquerChoix(e, carte('crowdfunding').d);
  proche(e.tresorerie - t0, R.crowdfunding.montant);
  proche(part(e.table, 'foule'), R.crowdfunding.montant / (R.crowdfunding.valo + R.crowdfunding.montant), 1e-12);
  assert.ok(T > 0);
});

test('crise, coupe du burn, vesting : les pourcentages annoncés sont appliqués', () => {
  const e = partieApresSeed();
  e.marche = 1; e.burn = 100_000;
  appliquerChoix(e, carte('crise').g);
  proche(e.marche, 1 - R.crise.valorisations);
  proche(e.burn, 100_000 * (1 - R.crise.coupeBurn));
  e.burn = 100_000;
  appliquerChoix(e, carte('couper-burn').d);
  proche(e.burn, 100_000 * (1 - R.couperBurn));
  assert.ok(texte(carte('pacte-vesting')).includes(`${R.vesting.annees} ans`));
});

test('effets sur les jauges écrits en données : jauges connues, valeurs entières, appliqués par le moteur', () => {
  const noms = Object.keys(nouvellePartie().jauges);
  let n = 0;
  for (const c of contenus.cartes) for (const ch of [c.g, c.d]) {
    if (!ch.jauges) continue;
    n++;
    for (const [k, v] of Object.entries(ch.jauges)) {
      assert.ok(noms.includes(k), `${c.id} : jauge inconnue ${k}`);
      assert.ok(Number.isInteger(v) && v !== 0, `${c.id} : ${k} ${v}`);
    }
    const e = nouvellePartie();
    for (const k of noms) e.jauges[k] = 50;
    jouer(e, c, ch === c.g ? 'gauche' : 'droite', rngFixe(0.5));
    // passerMois peut encore bouger les jauges : on vérifie seulement le sens.
    for (const [k, v] of Object.entries(ch.jauges)) assert.ok(Math.sign(e.jauges[k] - 50) === Math.sign(v) || Math.abs(v) < 3, `${c.id} ${k}`);
  }
  assert.ok(n >= 10, `${n} choix seulement`);
  assert.ok(partVous(nouvellePartie()) > 0);
});
