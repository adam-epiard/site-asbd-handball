/**
 * Les seules API Node utilisées au build : src/lib/gazette-fichiers.ts
 * et le sitemap d'astro.config.mjs.
 * Déclarées ici pour ne pas ajouter @types/node (aucune dépendance de plus).
 * Si @types/node est ajouté un jour, supprimer ce fichier.
 */
declare module 'node:fs' {
  export function readdirSync(chemin: string): string[];
  export function readFileSync(chemin: string, encodage: 'utf8'): string;
  export function writeFileSync(chemin: string, contenu: string): void;
}

declare module 'node:url' {
  export function fileURLToPath(url: URL | string): string;
}

declare const process: { cwd(): string; env: Record<string, string | undefined> };
