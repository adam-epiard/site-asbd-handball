/**
 * Événements du club (tournoi, après-midi sponsors, anniversaire...) affichés sur l'accueil.
 * Fonctions pures, testées par tests/evenements.test.mjs.
 */

export interface Evenement {
  /** Jour de l'événement, AAAA-MM-JJ. */
  date: string;
  titre: string;
}

/**
 * Événements à venir, du plus proche au plus lointain.
 * Un événement reste affiché toute sa journée et disparaît le lendemain.
 * `aujourdhui` : AAAA-MM-JJ (heure de Paris).
 */
export function prochainsEvenements<T extends Evenement>(evenements: T[], aujourdhui: string): T[] {
  return evenements.filter((e) => e.date >= aujourdhui).sort((a, b) => a.date.localeCompare(b.date));
}

/** « 13 décembre », « 1er mars ». */
export function libelleDateEvenement(date: string): string {
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' })
    .format(new Date(`${date}T12:00:00Z`))
    .replace(/^1 /, '1er ');
}
