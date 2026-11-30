/**
 * Numéros de la gazette, lus à partir des noms des PDF de public/gazette/.
 * Règle du nom : « AAAA-MM Titre.pdf » (ex. « 2026-12 Gazette de décembre.pdf »).
 * Aucun import « astro:* », pour rester testable directement avec Node.
 */

export interface Numero {
  /** Nom d'origine du fichier. */
  fichier: string;
  /** Nom sans l'extension .pdf : l'aperçu s'appelle « <base>.png ». */
  base: string;
  titre: string;
  /** « AAAA-MM ». */
  mois: string;
  /** « Décembre 2026 ». */
  moisLabel: string;
  /** Adresse du PDF sur le site, encodée. */
  href: string;
  /** « 2026-12 », puis « 2026-12-2 »… pour plusieurs numéros du même mois. */
  ancre: string;
}

const NOM = /^(\d{4})-(0[1-9]|1[0-2])\s*(?:-\s*)?(.+?)\s*\.pdf$/i;

const formatMois = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function libelleMois(annee: number, mois: number): string {
  const texte = formatMois.format(new Date(Date.UTC(annee, mois - 1, 1)));
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

/**
 * Numéros triés du plus récent au plus ancien ; dans un même mois, par ordre des noms.
 * Les fichiers qui ne sont pas des PDF sont ignorés. Un PDF mal nommé lève une erreur
 * (le build échoue, avec le nom du fichier) ; avec `avertir`, il est ignoré et signalé.
 */
export function lireNumeros(noms: string[], avertir?: (message: string) => void): Numero[] {
  const lus = noms
    .filter((nom) => /\.pdf$/i.test(nom))
    .flatMap((fichier) => {
      // Titre et aperçu en NFC ; le lien garde les octets exacts du fichier
      // (un nom venu d'un Mac peut être en NFD, et le serveur compare les octets).
      const nfc = fichier.normalize('NFC');
      const m = NOM.exec(nfc);
      if (!m) {
        const message = `public/gazette/${fichier} : le nom doit commencer par AAAA-MM (ex. « 2026-12 Gazette de décembre.pdf »)`;
        if (!avertir) throw new Error(message);
        avertir(message);
        return [];
      }
      return [{
        fichier,
        base: nfc.replace(/\.pdf$/i, ''),
        titre: m[3],
        mois: `${m[1]}-${m[2]}`,
        moisLabel: libelleMois(Number(m[1]), Number(m[2])),
        href: '/gazette/' + encodeURIComponent(fichier),
      }];
    })
    .sort((a, b) => (a.mois === b.mois ? a.fichier.localeCompare(b.fichier, 'fr') : b.mois.localeCompare(a.mois)));

  const parMois = new Map<string, number>();
  return lus.map((n) => {
    const rang = (parMois.get(n.mois) ?? 0) + 1;
    parMois.set(n.mois, rang);
    return { ...n, ancre: rang === 1 ? n.mois : `${n.mois}-${rang}` };
  });
}

/** Menu sans l'entrée « /gazette/ » tant qu'il n'y a aucun numéro. Ne modifie pas le menu reçu. */
export function filtrerMenu<T extends { href?: string; enfants?: T[] }>(menu: T[], aDesNumeros: boolean): T[] {
  if (aDesNumeros) return menu;
  return menu
    .filter((lien) => lien.href !== '/gazette/')
    .map((lien) => (lien.enfants ? { ...lien, enfants: filtrerMenu(lien.enfants, false) } : lien));
}
