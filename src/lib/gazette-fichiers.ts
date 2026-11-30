/**
 * Accès aux fichiers de la gazette, au build : les PDF de public/gazette/
 * et leurs aperçus générés dans src/assets/gazette/ (npm run gazette:apercus).
 */
import { readdirSync } from 'node:fs';
import type { ImageMetadata } from 'astro';
import { lireNumeros, type Numero } from './gazette';

/** Numéros présents, du plus récent au plus ancien. Dossier absent : aucun. Nom invalide : erreur. */
export function listerNumeros(): Numero[] {
  let noms: string[];
  try {
    noms = readdirSync(`${process.cwd()}/public/gazette`);
  } catch {
    return [];
  }
  // Sur GitHub, un nom invalide ne bloque pas la mise en ligne (ni les résultats FFHB) :
  // le fichier est ignoré et signalé dans l'Action. En local, le build échoue pour le voir tout de suite.
  if (process.env.GITHUB_ACTIONS) {
    return lireNumeros(noms, (message) => console.warn(`::warning::${message}`));
  }
  return lireNumeros(noms);
}

const apercus = import.meta.glob<ImageMetadata>('/src/assets/gazette/*.png', { eager: true, import: 'default' });
const parBase = new Map(
  Object.entries(apercus).map(([chemin, image]) => [
    chemin
      .split('/')
      .pop()!
      .replace(/\.png$/i, '')
      .normalize('NFC'),
    image,
  ]),
);

/** Aperçu de la première page, s'il a été généré. */
export function apercuDe(numero: Numero): ImageMetadata | undefined {
  return parBase.get(numero.base);
}
