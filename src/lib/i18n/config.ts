/**
 * Configuration centrale des langues de l'application.
 *
 * Ce fichier ne contient que des constantes et des fonctions pures :
 * il peut être importé partout (Server Components, Client Components, proxy).
 */

export const locales = ["fr", "ar"] as const;

/** Union des langues supportées : "fr" | "ar". */
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "fr";

export type Direction = "ltr" | "rtl";

const directions: Record<Locale, Direction> = {
  fr: "ltr",
  ar: "rtl",
};

/**
 * Garde de type : vérifie qu'une chaîne (ex. un paramètre d'URL) est une langue supportée.
 * Après `if (isLocale(value))`, TypeScript sait que `value` est de type `Locale`.
 */
export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Sens d'écriture d'une langue, utilisé pour l'attribut `dir` de <html>. */
export function getDirection(locale: Locale): Direction {
  return directions[locale];
}
