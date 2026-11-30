/**
 * Tests de la lecture des numéros de la gazette (src/lib/gazette.ts) : node --test tests/*.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lireNumeros, filtrerMenu } from '../src/lib/gazette.ts';

test('lireNumeros lit titre, mois, lien et ancre', () => {
  const [n] = lireNumeros(['2026-12 Gazette de décembre.pdf']);
  assert.deepEqual(n, {
    fichier: '2026-12 Gazette de décembre.pdf',
    base: '2026-12 Gazette de décembre',
    titre: 'Gazette de décembre',
    mois: '2026-12',
    moisLabel: 'Décembre 2026',
    href: '/gazette/2026-12%20Gazette%20de%20d%C3%A9cembre.pdf',
    ancre: '2026-12',
  });
});

test('lireNumeros trie du plus récent au plus ancien, ancres numérotées dans un même mois', () => {
  const r = lireNumeros(['2026-10 Octobre.pdf', '2026-12 B spécial.pdf', '2026-12 A.pdf', '2025-06 Juin.pdf']);
  assert.deepEqual(
    r.map((n) => n.ancre),
    ['2026-12', '2026-12-2', '2026-10', '2025-06'],
  );
  assert.deepEqual(
    r.map((n) => n.titre),
    ['A', 'B spécial', 'Octobre', 'Juin'],
  );
});

test('lireNumeros ignore les fichiers qui ne sont pas des PDF', () => {
  assert.deepEqual(lireNumeros(['.gitkeep', '.DS_Store', 'notes.txt']), []);
});

test('lireNumeros accepte .PDF, un tiret après la date et les accents décomposés', () => {
  const [n] = lireNumeros(['2026-11 - Gazette de novémbre.PDF']);
  assert.equal(n.titre, 'Gazette de novémbre');
  assert.equal(n.mois, '2026-11');
});

test('lireNumeros encode les caractères spéciaux du lien', () => {
  const [n] = lireNumeros(["2026-09 L'été #1 & co.pdf"]);
  assert.equal(n.href, '/gazette/' + encodeURIComponent("2026-09 L'été #1 & co.pdf"));
});

test('lireNumeros refuse un nom sans date, un mois impossible ou sans titre', () => {
  for (const nom of ['Gazette décembre.pdf', '2026-13 Gazette.pdf', '2026-00 Gazette.pdf', '2026-12.pdf']) {
    assert.throws(
      () => lireNumeros([nom]),
      (e) => e.message.startsWith(`public/gazette/${nom} : le nom doit commencer par AAAA-MM`),
      nom,
    );
  }
});

test('filtrerMenu retire la gazette seulement sans numéro', () => {
  const menu = [
    {
      label: 'Le club',
      enfants: [
        { label: 'Histoire', href: '/histoire/' },
        { label: 'La Gazette', href: '/gazette/' },
      ],
    },
  ];
  assert.deepEqual(
    filtrerMenu(menu, false)[0].enfants.map((l) => l.href),
    ['/histoire/'],
  );
  assert.equal(filtrerMenu(menu, true)[0].enfants.length, 2);
  assert.equal(menu[0].enfants.length, 2);
});

test('lireNumeros garde le nom exact du fichier pour le lien (accents décomposés)', () => {
  const brut = '2026-12 Gazette de décembre.pdf';
  const [n] = lireNumeros([brut]);
  assert.equal(n.fichier, brut);
  assert.equal(n.href, '/gazette/' + encodeURIComponent(brut));
  assert.equal(n.titre, 'Gazette de décembre');
  assert.equal(n.base, '2026-12 Gazette de décembre');
});

test('lireNumeros avec avertir : ignore un nom invalide au lieu d’échouer', () => {
  const messages = [];
  const r = lireNumeros(['Gazette décembre.pdf', '2026-11 Novembre.pdf'], (m) => messages.push(m));
  assert.deepEqual(r.map((n) => n.titre), ['Novembre']);
  assert.equal(messages.length, 1);
  assert.match(messages[0], /^public\/gazette\/Gazette décembre\.pdf : le nom doit commencer par AAAA-MM/);
});
