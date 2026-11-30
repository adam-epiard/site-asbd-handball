/**
 * Aperçus de la gazette : rend la première page de chaque PDF de public/gazette/
 * en PNG dans src/assets/gazette/ (non commité), pour que la page l'affiche.
 *
 *   npm run gazette:apercus
 *
 * Utilise pdftoppm (paquet système poppler-utils, installé par le workflow de déploiement).
 * Ne refait que les aperçus manquants ou plus anciens que leur PDF, et supprime ceux
 * dont le PDF a disparu.
 *
 * Le script se termine toujours sans erreur : sans aperçu, la page affiche une vignette
 * sans image. Les problèmes sont signalés en avertissements.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { baseDe, planifierApercus } from './gazette/apercus.mjs';

const DOSSIER_PDF = 'public/gazette';
const DOSSIER_APERCUS = 'src/assets/gazette';

const enAction = Boolean(process.env.GITHUB_ACTIONS);
const avertir = (message) => console.warn(enAction ? `::warning::${message}` : `ATTENTION : ${message}`);

const lister = (dossier, extension) => {
  let noms;
  try {
    noms = readdirSync(dossier);
  } catch {
    return [];
  }
  return noms
    .filter((nom) => extension.test(nom))
    .map((nom) => ({ nom, modifie: statSync(join(dossier, nom)).mtimeMs }));
};

mkdirSync(DOSSIER_APERCUS, { recursive: true });

const { aGenerer, aSupprimer } = planifierApercus({
  pdfs: lister(DOSSIER_PDF, /\.pdf$/i),
  apercus: lister(DOSSIER_APERCUS, /\.png$/i),
});

for (const nom of aSupprimer) rmSync(join(DOSSIER_APERCUS, nom), { force: true });

let faits = 0;
for (const nom of aGenerer) {
  const resultat = spawnSync(
    'pdftoppm',
    ['-png', '-f', '1', '-l', '1', '-singlefile', '-scale-to-x', '800', '-scale-to-y', '-1', join(DOSSIER_PDF, nom), join(DOSSIER_APERCUS, baseDe(nom))],
    { encoding: 'utf8' },
  );
  if (resultat.error?.code === 'ENOENT') {
    avertir('Gazette : pdftoppm absent, aperçus non générés (installer poppler-utils).');
    break;
  }
  if (resultat.status !== 0) {
    avertir(`Gazette : aperçu impossible pour ${nom} (${(resultat.stderr || resultat.error?.message || '').trim()}).`);
    continue;
  }
  faits += 1;
}

console.log(`Gazette : ${faits} aperçu(s) fabriqué(s), ${aSupprimer.length} supprimé(s).`);
