/**
 * Tests des événements de l'accueil (src/lib/evenements.ts) : node --test tests/*.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { libelleDateEvenement, prochainsEvenements } from '../src/lib/evenements.ts';

const liste = [
  { date: '2027-06-05', titre: 'Les 50 ans du club' },
  { date: '2026-12-13', titre: 'Après-midi sponsors' },
  { date: '2027-03-06', titre: 'Tournoi de hand' },
  { date: '2026-11-20', titre: 'Événement passé' },
];

test('prochainsEvenements : à venir seulement, du plus proche au plus lointain', () => {
  assert.deepEqual(
    prochainsEvenements(liste, '2026-12-01').map((e) => e.titre),
    ['Après-midi sponsors', 'Tournoi de hand', 'Les 50 ans du club'],
  );
});

test("prochainsEvenements : affiché le jour même, retiré le lendemain", () => {
  assert.equal(prochainsEvenements(liste, '2026-12-13')[0].titre, 'Après-midi sponsors');
  assert.equal(prochainsEvenements(liste, '2026-12-14')[0].titre, 'Tournoi de hand');
  assert.deepEqual(prochainsEvenements(liste, '2027-06-06'), []);
});

test('libelleDateEvenement : jour et mois en toutes lettres, « 1er » pour le premier', () => {
  assert.equal(libelleDateEvenement('2026-12-13'), '13 décembre');
  assert.equal(libelleDateEvenement('2027-03-01'), '1er mars');
  assert.equal(libelleDateEvenement('2027-06-05'), '5 juin');
});
