// Tests de vraisemblance de Dilution : des bots jouent des parties complètes et l'on vérifie que le jeu reste
// crédible (dilution proche des repères réels) et jouable (aucune partie bloquée, toutes les cartes sortent).
// Rapport complet : node tools/fondateur/equilibre.mjs 500 fondateur/EQUILIBRE.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STRATEGIES, jouerStrategie, mediane } from '../tools/fondateur/equilibre.mjs';
import { contenus } from '../fondateur/js/contenus/fr/index.js';

const N = 60;
const res = Object.fromEntries(Object.keys(STRATEGIES).map((k) => [k, jouerStrategie(k, N)]));

test('vraisemblance : chaque partie de chaque bot se termine, sans pool BSPCE impossible', () => {
  for (const [k, r] of Object.entries(res)) {
    assert.equal(r.bloquees, 0, `${k} : parties bloquées`);
    assert.equal(r.poolIncomplet, 0, `${k} : pool hors d'atteinte`);
  }
});

test('vraisemblance : toutes les cartes finissent par sortir', () => {
  const vues = new Set(Object.values(res).flatMap((r) => Object.keys(r.cartes)));
  const jamais = contenus.cartes.map((c) => c.id).filter((id) => !vues.has(id));
  assert.deepEqual(jamais, []);
});

test('vraisemblance : après le Seed, l’équipe fondatrice garde une part proche des repères Carta (56 %)', () => {
  const parts = Object.values(res).flatMap((r) => r.parSerie.Seed?.fondateurs ?? []);
  const m = mediane(parts);
  assert.ok(m > 0.45 && m < 0.75, `médiane ${m}`);
});

test('vraisemblance : lire les term sheets paie mieux que jouer au hasard', () => {
  assert.ok(mediane(res.applique.gain) > mediane(res.hasard.gain));
  assert.ok(mediane(res.applique.vous) > mediane(res.signeTout.vous));
});
