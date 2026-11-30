// @ts-check
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, fontProviders } from 'astro/config';

const SITE = 'https://labruffierehandball.com';

/**
 * sitemap.xml écrit à la fin du build, sans dépendance : toutes les pages
 * construites, sauf celles marquées noindex (404, confirmations de formulaire).
 */
/** @type {import('astro').AstroIntegration} */
const sitemap = {
  name: 'sitemap-asbd',
  hooks: {
    'astro:build:done': ({ dir, pages }) => {
      const racine = fileURLToPath(dir);
      const adresses = pages
        .map(({ pathname }) => pathname)
        .filter((chemin) => {
          const fichier = chemin === '' ? 'index.html' : `${chemin.replace(/\/$/, '')}/index.html`;
          try {
            return !readFileSync(`${racine}${fichier}`, 'utf8').includes('name="robots" content="noindex');
          } catch {
            return false; // pas de dossier/index.html (ex. 404.html) : hors sitemap
          }
        })
        .map((chemin) => `${SITE}/${chemin}`.replace(/([^:])\/\/+/g, '$1/'))
        .sort();
      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...adresses.map((url) => `  <url><loc>${url}</loc></url>`),
        '</urlset>',
        '',
      ].join('\n');
      writeFileSync(`${racine}sitemap.xml`, xml);
    },
  },
};

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Adresse définitive du site : sert aux URL canoniques et au futur sitemap.
  site: SITE,
  integrations: [sitemap],

  // Une page = un dossier avec index.html (/matchs/index.html),
  // ce qui garde les adresses actuelles du WordPress avec la barre finale.
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },

  // Astro 7 compresse le HTML façon JSX par défaut : les espaces entre
  // éléments en ligne peuvent disparaître. On garde l'ancien comportement.
  compressHTML: true,

  // Polices téléchargées au build et servies depuis le site (pas d'appel à Google
  // chez le visiteur, donc rien à déclarer côté RGPD).
  // https://docs.astro.build/en/guides/fonts/
  fonts: [
    {
      // Titres et chiffres : étroite et grasse, esprit tableau de score.
      name: 'Big Shoulders',
      cssVariable: '--font-titre',
      provider: fontProviders.fontsource(),
      weights: ['700 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Arial Narrow', 'sans-serif'],
    },
    {
      // Texte courant : lisible et chaleureuse.
      name: 'Archivo',
      cssVariable: '--font-texte',
      provider: fontProviders.fontsource(),
      weights: ['400 700'],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
});
