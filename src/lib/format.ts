import type { Locale } from "./i18n/config";

/**
 * Locales utilisées pour formater les nombres.
 *
 * - `fr-FR` : virgule décimale (1,09) et espace fine pour les milliers.
 * - `ar-u-nu-latn` : arabe AVEC chiffres latins (1.09). Sans l'extension
 *   `-u-nu-latn`, certains navigateurs affichent des chiffres arabes orientaux
 *   (١٫٠٩), contraire à la décision validée (chiffres occidentaux partout).
 */
const NUMBER_LOCALES: Record<Locale, string> = {
  fr: "fr-FR",
  ar: "ar-u-nu-latn",
};

/**
 * Formate un nombre selon la langue, toujours en chiffres occidentaux.
 *
 * @example formatNumber("fr", 1.09, { signDisplay: "always" }) // "+1,09"
 * @example formatNumber("ar", 1.09, { signDisplay: "always" }) // "+1.09" (précédé d'une marque de direction invisible)
 */
export function formatNumber(
  locale: Locale,
  value: number,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(NUMBER_LOCALES[locale], options).format(value);
}
