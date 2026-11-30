/**
 * Les deux seules API Node utilisées au build par src/lib/gazette-fichiers.ts.
 * Déclarées ici pour ne pas ajouter @types/node (aucune dépendance de plus).
 * Si @types/node est ajouté un jour, supprimer ce fichier.
 */
declare module 'node:fs' {
  export function readdirSync(chemin: string): string[];
}

declare const process: { cwd(): string; env: Record<string, string | undefined> };
