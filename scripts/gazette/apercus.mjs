/**
 * Choix des aperçus de la gazette à fabriquer ou à supprimer. Fonction pure, testée.
 * Un PDF « X.pdf » a pour aperçu « X.png », avec le nom en forme NFC : c'est le nom que
 * la page cherche (src/lib/gazette.ts normalise aussi en NFC).
 */

/** Nom sans extension, en forme NFC. */
export const baseDe = (nom) => nom.normalize('NFC').replace(/\.(pdf|png)$/i, '');

/**
 * @param {{ pdfs: { nom: string, modifie: number }[], apercus: { nom: string, modifie: number }[] }} etat
 *   modifie : date de modification (mtimeMs)
 * @returns {{ aGenerer: string[], aSupprimer: string[] }} noms de PDF à rendre, noms de PNG à supprimer
 */
export function planifierApercus({ pdfs, apercus }) {
  const parBase = new Map(apercus.map((a) => [baseDe(a.nom), a]));
  const bases = new Set(pdfs.map((p) => baseDe(p.nom)));
  return {
    aGenerer: pdfs
      .filter((p) => {
        const apercu = parBase.get(baseDe(p.nom));
        return !apercu || apercu.modifie < p.modifie;
      })
      .map((p) => p.nom),
    aSupprimer: apercus.filter((a) => !bases.has(baseDe(a.nom))).map((a) => a.nom),
  };
}
