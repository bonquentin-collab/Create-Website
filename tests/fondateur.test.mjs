// Tests du jeu « Dilution » : moteur de cap table et parties simulées.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { creerTable, lever, cascade, part, total, preferencesTotales } from '../fondateur/js/captable.js';
import { nouvellePartie, partVous } from '../fondateur/js/etat.js';
import { piocher, jouer, decrypter, genererOffres } from '../fondateur/js/moteur.js';
import { contenus } from '../fondateur/js/contenus/fr/index.js';
import { LEXIQUE } from '../fondateur/js/contenus/fr/lexique.js';

const proche = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);
const fondateurs = () => creerTable([
  { id: 'vous', nom: 'Vous', actions: 600_000 },
  { id: 'ines', nom: 'Inès', actions: 400_000 },
]);
const base = { id: 'fonds', nom: 'Fonds', serie: 'Seed', multiple: 1 };

test('levée simple : 2 M€ sur 8 M€ pré-money donnent 20 % au fonds', () => {
  const r = lever(fondateurs(), { ...base, montant: 2e6, preMoney: 8e6 });
  proche(part(r.table, 'fonds'), 0.2);
  proche(part(r.table, 'vous'), 0.48);
  proche(r.postMoney, 10e6, 1e-3);
});

test('pool BSPCE créé avant la levée : il pèse exactement la cible et seuls les anciens le paient', () => {
  const r = lever(fondateurs(), { ...base, montant: 2e6, preMoney: 8e6, poolCible: 0.1, poolPreMoney: true });
  proche(part(r.table, 'esop'), 0.1);
  proche(part(r.table, 'fonds'), 0.2);
  assert.ok(r.preMoneyEffective < 8e6);
  proche(r.preMoneyEffective, 8e6 - r.ajoutPool * r.prix, 1e-3);
});

test('pool créé après la levée : il dilue aussi le nouveau fonds', () => {
  const r = lever(fondateurs(), { ...base, montant: 2e6, preMoney: 8e6, poolCible: 0.1, poolPreMoney: false });
  proche(part(r.table, 'esop'), 0.1);
  proche(part(r.table, 'fonds'), 0.18);
});

test('BSA AIR : conversion au plafond quand il est plus bas que le prix décoté', () => {
  const notes = [{ id: 'angels', nom: 'Angels', montant: 200_000, decote: 0.2, plafondValo: 2e6 }];
  const r = lever(fondateurs(), { ...base, montant: 2e6, preMoney: 8e6, notes });
  proche(r.conversions[0].prix, 2); // 2 M€ / 1 000 000 actions
  proche(r.conversions[0].actions, 100_000);
});

test('BSA AIR : conversion à la décote quand le plafond est plus haut', () => {
  const notes = [{ id: 'angels', nom: 'Angels', montant: 200_000, decote: 0.2, plafondValo: 20e6 }];
  const r = lever(fondateurs(), { ...base, montant: 2e6, preMoney: 8e6, notes });
  proche(r.conversions[0].prix, 8 * 0.8);
});

test('pool BSPCE avec BSA AIR : la cible est tenue après conversion', () => {
  const notes = [{ id: 'angels', nom: 'Angels', montant: 200_000, decote: 0.2, plafondValo: 2e6 }];
  const r = lever(fondateurs(), { ...base, montant: 3e6, preMoney: 12e6, poolCible: 0.15, poolPreMoney: true, notes });
  proche(part(r.table, 'esop'), 0.15, 1e-6);
});

test('down round : le ratchet donne plus d’actions que la moyenne pondérée', () => {
  const t = lever(fondateurs(), { ...base, montant: 2e6, preMoney: 8e6, antiDilution: 'ratchet' }).table;
  const t2 = lever(fondateurs(), { ...base, montant: 2e6, preMoney: 8e6, antiDilution: 'moyenne' }).table;
  const bas = { id: 'b', nom: 'B', serie: 'A', montant: 1e6, preMoney: 4e6, multiple: 1 };
  const r1 = lever(t, bas);
  const r2 = lever(t2, bas);
  assert.equal(r1.ajustements.length, 1);
  assert.ok(r1.ajustements[0].actionsAjoutees > r2.ajustements[0].actionsAjoutees);
  proche(r1.table.find((d) => d.id === 'fonds').pref.prixConv, r1.prix);
  assert.ok(part(r1.table, 'vous') < part(r2.table, 'vous'));
});

test('cascade 1x non participative : préférence à petit prix, conversion à gros prix', () => {
  const t = lever(fondateurs(), { ...base, montant: 2e6, preMoney: 8e6 }).table;
  const petit = cascade(t, 5e6).find((d) => d.id === 'fonds');
  assert.equal(petit.mode, 'préférence');
  proche(petit.montant, 2e6, 1e-3);
  const gros = cascade(t, 50e6).find((d) => d.id === 'fonds');
  assert.equal(gros.mode, 'conversion');
  proche(gros.montant, 10e6, 1e-3);
});

test('cascade participative : préférence plus part du reste ; plafond respecté', () => {
  const t = lever(fondateurs(), { ...base, montant: 2e6, preMoney: 8e6, multiple: 2, participatif: true }).table;
  const f = cascade(t, 20e6).find((d) => d.id === 'fonds');
  proche(f.montant, 4e6 + 0.2 * 16e6, 1e-3);
  const tc = lever(fondateurs(), { ...base, montant: 2e6, preMoney: 8e6, multiple: 1, participatif: true, plafond: 2 }).table;
  const fc = cascade(tc, 15e6).find((d) => d.id === 'fonds');
  assert.ok(fc.montant <= 4e6 + 1e-3);
});

test('cascade : la somme des montants égale le prix de vente', () => {
  let t = lever(fondateurs(), { ...base, montant: 2e6, preMoney: 8e6, multiple: 2, participatif: true, poolCible: 0.1, poolPreMoney: true }).table;
  t = lever(t, { id: 'a', nom: 'A', serie: 'A', montant: 6e6, preMoney: 20e6, multiple: 1 }).table;
  for (const prix of [0, 1e6, 7e6, 30e6, 200e6]) {
    proche(cascade(t, prix).reduce((s, d) => s + d.montant, 0), prix, 1e-2);
  }
  proche(preferencesTotales(t), 2 * 2e6 + 6e6);
});

test('décryptage : la part annoncée par règle de trois est plus haute que la part réelle avec pool et BSA AIR', () => {
  const e = nouvellePartie();
  e.notes.push({ id: 'angels', nom: 'Angels', montant: 200_000, decote: 0.2, plafondValo: 2e6 });
  const o = { ...base, montant: 3e6, preMoney: 12e6, poolCible: 0.15, poolPreMoney: true, multiple: 2, participatif: true, antiDilution: 'ratchet' };
  const d = decrypter(e, o);
  assert.ok(d.apres < d.partNaive);
  assert.ok(d.scenarios[0].reel < d.scenarios[0].naif);
  assert.equal(partVous(e), 0.6); // décrypter ne modifie pas la partie
});

test('le lexique couvre tous les termes cités dans les cartes', () => {
  const ids = new Set(LEXIQUE.map((t) => t.id));
  const e = nouvellePartie();
  for (const c of contenus.cartes) {
    const texte = typeof c.texte === 'function' ? '' : c.texte;
    for (const [, id] of texte.matchAll(/\[\[([a-z]+)\|/g)) assert.ok(ids.has(id), `${c.id} cite ${id}`);
  }
  assert.ok(e);
});

test('300 parties jouées au hasard : aucune erreur, chaque partie se termine', () => {
  for (let i = 0; i < 300; i++) {
    let s = 1000 + i;
    const rng = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const e = nouvellePartie();
    contenus.debut(e);
    let coups = 0;
    while (!e.fin && coups < 800) {
      const c = piocher(e, contenus, rng);
      assert.ok(c, `partie ${i} : plus de carte au mois ${e.mois}`);
      jouer(e, c, rng() < 0.5 ? 'gauche' : 'droite', rng);
      coups++;
    }
    assert.ok(e.fin, `partie ${i} sans fin`);
    const somme = e.fin.cascade.reduce((t, d) => t + d.montant, 0);
    proche(somme, e.fin.prix, 1);
    assert.ok(total(e.table) > 0);
  }
});

test("décomposition d'une levée : les marches mènent exactement à la part finale", () => {
  for (let graine = 1; graine <= 40; graine++) {
    let x = graine;
    const rng = () => ((x = (x * 16807) % 2147483647) / 2147483647);
    const e = nouvellePartie();
    contenus.debut(e);
    e.notes.push({ id: 'gerard', nom: 'Gérard & co (BSA AIR)', montant: 200_000, decote: 0.2, plafondValo: 2_000_000 });
    e.mrr = 20_000 + rng() * 60_000;
    const o = genererOffres(e, contenus.cadre, rng)[0];
    const d = decrypter(e, o);
    const somme = d.escalier.marches.reduce((s, m) => s + m.delta, d.escalier.avant);
    assert.ok(Math.abs(somme - d.apres) < 1e-9, `graine ${graine}`);
    assert.ok(Math.abs(d.escalier.naive - d.partNaive) < 1e-9);
    assert.ok(d.escalier.marches.some((m) => m.cle === 'conversion' && m.delta < 0));
  }
});

test('une graine et des choix redonnent exactement la même partie', async () => {
  const { creerPartie, avancer, rejouer, graineEnTexte, lireGraine } = await import('../fondateur/js/partie.js');
  for (const graine of [1, 42, 123456789, 4294967295]) {
    const p = creerPartie(contenus, graine);
    let s = graine % 997 + 1;
    const rng = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    while (!p.e.fin && p.choix.length < 800) avancer(p, contenus, rng() < 0.5 ? 'gauche' : 'droite');
    const q = rejouer(contenus, graine, p.choix);
    assert.equal(q.e.mois, p.e.mois);
    assert.equal(q.e.fin?.type, p.e.fin?.type);
    assert.equal(JSON.stringify(q.e.table), JSON.stringify(p.e.table));
    assert.equal(lireGraine(graineEnTexte(graine)), graine);
    // Reprise au milieu : rejouer la moitié des choix redonne l'état de ce moment-là.
    const moitie = p.choix.slice(0, Math.floor(p.choix.length / 2));
    const a = rejouer(contenus, graine, moitie), b = rejouer(contenus, graine, moitie);
    assert.equal(JSON.stringify(a.e.journal), JSON.stringify(b.e.journal));
  }
  assert.equal(lireGraine('ZZ'), null);
  assert.equal(lireGraine('<script>'), null);
});

test('répliques variées : plusieurs formes, stables pour une même partie et un même mois', async () => {
  const { varier, G } = await import('../fondateur/js/contenus/fr/variantes.js');
  for (const [cle, g] of Object.entries(G)) {
    const formes = new Set();
    for (let graine = 0; graine < 200; graine++) {
      const t = varier({ graine, mois: 3 }, cle, g);
      assert.ok(!t.includes('#'), `${cle} : symbole non développé dans « ${t} »`);
      formes.add(t);
    }
    assert.ok(formes.size >= 2, `${cle} : une seule forme`);
    assert.equal(varier({ graine: 7, mois: 12 }, cle, g), varier({ graine: 7, mois: 12 }, cle, g));
  }
});

test('histoires ink : le module compilé est à jour et chaque passage se lit', async () => {
  const { compiler } = await import('../tools/fondateur/compiler-histoires.mjs');
  const { readFileSync } = await import('node:fs');
  assert.equal(readFileSync(new URL('../fondateur/js/contenus/fr/histoires.js', import.meta.url), 'utf8'), compiler(),
    'relancer node tools/fondateur/compiler-histoires.mjs');
  const { creerPartie, avancer, rejouer } = await import('../fondateur/js/partie.js');
  const vues = new Set();
  for (let graine = 1; graine <= 150; graine++) {
    const p = creerPartie(contenus, graine);
    let r = graine;
    while (p.carte && !p.e.fin) {
      if (p.carte.histoire) {
        const t = p.carte.texte(p.e);
        const g = p.carte.g.label(p.e);
        const d = p.carte.d.label(p.e);
        assert.ok(t && g && d && !/#/.test(t + g + d), `${p.carte.id} au mois ${p.e.mois}`);
        assert.ok(contenus.roles[p.carte.qui(p.e)], `${p.carte.id} : personnage inconnu`);
        vues.add(t.slice(0, 30));
      }
      r = (r * 16807) % 2147483647;
      avancer(p, contenus, r % 2 ? 'gauche' : 'droite');
    }
    if (graine % 30 === 0) {
      const bis = rejouer(contenus, graine, p.choix);
      assert.deepEqual(bis.e.histoires, p.e.histoires);
    }
  }
  assert.ok(vues.size >= 6, `seulement ${vues.size} passages vus`);
});
