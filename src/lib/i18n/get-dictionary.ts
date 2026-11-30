import "server-only";

import type { Locale } from "./config";
import type { Dictionary } from "./dictionaries/types";

/**
 * Chargement des dictionnaires côté serveur uniquement.
 *
 * - `import "server-only"` fait échouer le build si ce fichier est importé
 *   par erreur dans un Client Component : les traductions ne sont jamais
 *   envoyées en bloc au navigateur.
 * - L'import dynamique ne charge que la langue demandée.
 */
const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  fr: () => import("./dictionaries/fr").then((module) => module.default),
  ar: () => import("./dictionaries/ar").then((module) => module.default),
};

export function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}
