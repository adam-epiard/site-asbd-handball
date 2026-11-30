/**
 * Tests du choix des aperçus de la gazette à refaire (scripts/gazette/apercus.mjs).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planifierApercus } from '../scripts/gazette/apercus.mjs';

test('un PDF sans aperçu est à générer', () => {
  assert.deepEqual(planifierApercus({ pdfs: [{ nom: 'A.pdf', modifie: 1 }], apercus: [] }), {
    aGenerer: ['A.pdf'],
    aSupprimer: [],
  });
});

test('un PDF plus récent que son aperçu est à régénérer', () => {
  assert.deepEqual(
    planifierApercus({ pdfs: [{ nom: 'A.pdf', modifie: 5 }], apercus: [{ nom: 'A.png', modifie: 2 }] }).aGenerer,
    ['A.pdf'],
  );
});

test('un aperçu à jour est gardé', () => {
  assert.deepEqual(planifierApercus({ pdfs: [{ nom: 'A.pdf', modifie: 1 }], apercus: [{ nom: 'A.png', modifie: 2 }] }), {
    aGenerer: [],
    aSupprimer: [],
  });
});

test('un aperçu dont le PDF a disparu est à supprimer', () => {
  assert.deepEqual(planifierApercus({ pdfs: [], apercus: [{ nom: 'Vieux.png', modifie: 1 }] }).aSupprimer, ['Vieux.png']);
});

test('.PDF en majuscules correspond à .png', () => {
  assert.deepEqual(
    planifierApercus({ pdfs: [{ nom: 'A.PDF', modifie: 1 }], apercus: [{ nom: 'A.png', modifie: 2 }] }).aGenerer,
    [],
  );
});

test('un PDF au nom décomposé (NFD) correspond à son aperçu en NFC', () => {
  assert.deepEqual(
    planifierApercus({
      pdfs: [{ nom: 'Été.pdf', modifie: 1 }],
      apercus: [{ nom: 'Été.png', modifie: 2 }],
    }),
    { aGenerer: [], aSupprimer: [] },
  );
});
