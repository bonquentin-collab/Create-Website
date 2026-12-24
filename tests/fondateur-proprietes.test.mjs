// Tests de propriétés (fast-check) : des milliers de cap tables et de levées tirées au hasard, et des règles qui
// doivent tenir à chaque fois. Quand une règle casse, fast-check réduit le contre-exemple au plus simple.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import { creerTable, lever, cascade, part, total } from '../fondateur/js/captable.js';
import { decrypter, genererOffres } from '../fondateur/js/moteur.js';
import { creerPartie, avancer } from '../fondateur/js/partie.js';
import { contenus } from '../fondateur/js/contenus/fr/index.js';

const RUNS = Number(process.env.FC_RUNS || 300);
const proche = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} ≠ ${b}`);

const note = fc.record({
  montant: fc.integer({ min: 10_000, max: 1_000_000 }),
  decote: fc.constantFrom(0, 0.1, 0.2, 0.3),
  plafondValo: fc.option(fc.integer({ min: 500_000, max: 50_000_000 }), { nil: null }),
});
// Le fonds apporte entre 2 % et 100 % de la pré-money : au-delà, un pool créé avant la levée ne peut plus atteindre
// sa cible (les fondateurs tomberaient à zéro), et le jeu ne propose jamais de tels tours.
const tour = fc.record({
  preMoney: fc.integer({ min: 200_000, max: 200_000_000 }),
  ratio: fc.double({ min: 0.02, max: 1, noNaN: true }),
  poolCible: fc.constantFrom(0, 0.05, 0.1, 0.15, 0.2),
  poolPreMoney: fc.boolean(),
  multiple: fc.constantFrom(1, 1.5, 2, 3),
  participatif: fc.boolean(),
  plafond: fc.constantFrom(null, 2, 3),
  antiDilution: fc.constantFrom('aucune', 'moyenne', 'ratchet'),
  // Les BSA AIR en attente pèsent au plus 15 % de la pré-money chacun.
  notes: fc.array(fc.record({ r: fc.double({ min: 0.005, max: 0.15, noNaN: true }), decote: fc.constantFrom(0, 0.1, 0.2, 0.3),
    plafondValo: fc.option(fc.integer({ min: 500_000, max: 50_000_000 }), { nil: null }) }), { maxLength: 2 }),
}).map(({ ratio, ...o }) => ({ ...o, montant: Math.round(o.preMoney * ratio),
  notes: o.notes.map(({ r, ...n }) => ({ ...n, montant: Math.max(10_000, Math.round(o.preMoney * r)) })) }));
const depart = () => creerTable([
  { id: 'vous', nom: 'Vous', categorie: 'fondateur', actions: 600_000 },
  { id: 'ines', nom: 'Inès', categorie: 'fondateur', actions: 400_000 },
]);
// Rejoue une suite de tours ; chaque tour reçoit un identifiant et des notes uniques.
function historique(tours) {
  let t = depart();
  const etapes = [];
  tours.forEach((o, i) => {
    const r = lever(t, { ...o, id: `fonds-${i}`, nom: `Fonds ${i}`, serie: `S${i}`, notes: o.notes.map((n, j) => ({ ...n, id: `air-${i}-${j}`, nom: `BSA ${i}.${j}` })) });
    etapes.push({ avant: t, o, r });
    t = r.table;
  });
  return { table: t, etapes };
}

test('propriété : après n’importe quelle suite de levées, les parts font 100 % et personne n’a d’actions négatives', async () => {
  await fc.assert(fc.property(fc.array(tour, { minLength: 1, maxLength: 5 }), (tours) => {
    const { table, etapes } = historique(tours);
    proche(table.reduce((s, d) => s + part(table, d.id), 0), 1, 1e-9);
    for (const d of table) assert.ok(d.actions >= 0 && Number.isFinite(d.actions), `${d.id} : ${d.actions}`);
    for (const { r } of etapes) assert.ok(r.prix > 0 && Number.isFinite(r.prix));
    // Une levée ne touche jamais au nombre d'actions des fondateurs : seule leur part baisse.
    assert.equal(table.find((d) => d.id === 'vous').actions, 600_000);
  }), { numRuns: RUNS });
});

test('propriété : une levée ne fait jamais monter la part du fondateur', async () => {
  await fc.assert(fc.property(fc.array(tour, { minLength: 1, maxLength: 4 }), (tours) => {
    for (const { avant, r } of historique(tours).etapes) {
      assert.ok(part(r.table, 'vous') <= part(avant, 'vous') + 1e-12);
    }
  }), { numRuns: RUNS });
});

test('propriété : le pool BSPCE pèse exactement la cible demandée après la levée (s’il était plus petit)', async () => {
  await fc.assert(fc.property(fc.array(tour, { maxLength: 3 }), tour, (avant, o) => {
    fc.pre(o.poolCible > 0);
    const t = historique(avant).table;
    const esopAvant = part(t, 'esop');
    fc.pre(esopAvant < o.poolCible - 1e-6);
    const r = lever(t, { ...o, id: 'x', nom: 'X', serie: 'X', notes: o.notes.map((n, j) => ({ ...n, id: `n${j}`, nom: `N${j}` })) });
    // Cible hors d'atteinte (effondrement du prix avec anti-dilution) : le moteur le signale au lieu de diverger.
    if (r.poolIncomplet) { assert.ok(Number.isFinite(total(r.table))); return; }
    proche(part(r.table, 'esop'), o.poolCible, 1e-6, 'pool');
  }), { numRuns: RUNS });
});

test('propriété : l’anti-dilution ne profite jamais au fondateur', async () => {
  await fc.assert(fc.property(fc.array(tour, { minLength: 1, maxLength: 3 }), tour, (avant, o) => {
    const t = historique(avant).table;
    const sans = t.map((d) => (d.pref ? { ...d, pref: { ...d.pref, antiDilution: 'aucune' } } : d));
    const oo = { ...o, id: 'x', nom: 'X', serie: 'X', notes: [] };
    assert.ok(part(lever(t, oo).table, 'vous') <= part(lever(sans, oo).table, 'vous') + 1e-12);
  }), { numRuns: RUNS });
});

test('propriété : un ratchet donne au fonds protégé au moins autant d’actions qu’une moyenne pondérée', async () => {
  await fc.assert(fc.property(tour, tour, (o1, o2) => {
    const base = depart();
    const a = lever(base, { ...o1, antiDilution: 'ratchet', id: 'a', nom: 'A', serie: 'A', notes: [] }).table;
    const m = lever(base, { ...o1, antiDilution: 'moyenne', id: 'a', nom: 'A', serie: 'A', notes: [] }).table;
    const suite = { ...o2, id: 'b', nom: 'B', serie: 'B', notes: [] };
    const ra = lever(a, suite).table.find((d) => d.id === 'a').actions;
    const rm = lever(m, suite).table.find((d) => d.id === 'a').actions;
    assert.ok(ra >= rm - 1e-6);
  }), { numRuns: RUNS });
});

test('propriété : un BSA AIR se convertit au plus bas du prix décoté et du prix plafond', async () => {
  await fc.assert(fc.property(fc.array(tour, { maxLength: 2 }), tour, fc.array(note, { minLength: 1, maxLength: 2 }), (avant, o, notes) => {
    const t = historique(avant).table;
    const S = total(t);
    const ns = notes.map((n, j) => ({ ...n, id: `n${j}`, nom: `N${j}` }));
    const r = lever(t, { ...o, id: 'x', nom: 'X', serie: 'X', notes: ns });
    for (const c of r.conversions) {
      const n = ns.find((x) => x.id === c.id);
      const attendu = Math.min(r.prix * (1 - n.decote), n.plafondValo ? n.plafondValo / S : Infinity);
      proche(c.prix, attendu, 1e-9 * attendu);
      proche(c.actions * c.prix, n.montant, 1e-6);
    }
  }), { numRuns: RUNS });
});

test('propriété : la cascade distribue exactement le prix de vente, sans montant négatif', async () => {
  await fc.assert(fc.property(fc.array(tour, { maxLength: 4 }), fc.integer({ min: 0, max: 2_000_000_000 }), (tours, prix) => {
    const c = cascade(historique(tours).table, prix);
    proche(c.reduce((s, d) => s + d.montant, 0), prix, Math.max(1, prix * 1e-9));
    for (const d of c) assert.ok(d.montant >= -1e-6, `${d.id} : ${d.montant}`);
  }), { numRuns: RUNS });
});

test('propriété : à un prix de vente plus haut, le fondateur ne touche jamais moins', async () => {
  await fc.assert(fc.property(fc.array(tour, { maxLength: 4 }), fc.integer({ min: 0, max: 500_000_000 }), fc.integer({ min: 1, max: 500_000_000 }), (tours, p, plus) => {
    const t = historique(tours).table;
    const a = cascade(t, p).find((d) => d.id === 'vous').montant;
    const b = cascade(t, p + plus).find((d) => d.id === 'vous').montant;
    assert.ok(b >= a - 1e-6 * Math.max(1, a), `${p} → ${a}, ${p + plus} → ${b}`);
  }), { numRuns: RUNS });
});

test('propriété : dans une vraie partie, les marches de l’escalier mènent exactement à la part finale', async () => {
  await fc.assert(fc.property(fc.integer({ min: 0, max: 2 ** 32 - 1 }), fc.array(fc.boolean(), { maxLength: 40 }), (graine, choix) => {
    const p = creerPartie(contenus, graine);
    for (const c of choix) { if (p.e.fin) break; avancer(p, contenus, c ? 'droite' : 'gauche'); }
    if (p.e.fin) return;
    let x = graine || 1;
    const rng = () => ((x = (x * 16807) % 2147483647) / 2147483647);
    for (const o of genererOffres(p.e, contenus.cadre, rng)) {
      const d = decrypter(p.e, o);
      const esc = d.escalier;
      proche(esc.avant + esc.marches.reduce((s, m) => s + m.delta, 0), esc.apres, 1e-9);
      proche(esc.apres, d.apres, 1e-9);
      assert.ok(esc.apres <= esc.avant + 1e-12);
    }
  }), { numRuns: Math.max(60, RUNS / 5) });
});
