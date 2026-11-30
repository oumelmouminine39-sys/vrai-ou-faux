import type { Locale } from "./i18n/config";
import type { Dictionary } from "./i18n/dictionaries/types";

/**
 * Identifiants des sections de la page d'accueil, cibles des liens d'ancre.
 * Les sections elles-mêmes seront créées à l'étape 7 avec ces mêmes `id`.
 */
export const SECTION_IDS = {
  howItWorks: "how-it-works",
  categories: "categories",
  mission: "mission",
} as const;

/** Identifiant du contenu principal, cible du lien d'évitement. */
export const MAIN_CONTENT_ID = "main-content";

export type NavItem = {
  href: string;
  label: string;
};

/** Chemin de la page du quiz dans la langue donnée : /fr/quiz, /ar/quiz. */
export function getQuizHref(locale: Locale): string {
  return `/${locale}/quiz`;
}

/** Liens d'ancre vers les sections de l'accueil (en-tête, menu mobile, pied de page). */
export function getSectionNavItems(
  locale: Locale,
  labels: Dictionary["navigation"],
): NavItem[] {
  return [
    { href: `/${locale}#${SECTION_IDS.howItWorks}`, label: labels.howItWorks },
    { href: `/${locale}#${SECTION_IDS.categories}`, label: labels.categories },
    { href: `/${locale}#${SECTION_IDS.mission}`, label: labels.mission },
  ];
}

/**
 * Liens principaux du site (en-tête, menu mobile) : la page du quiz d'abord,
 * puis les sections de l'accueil.
 */
export function getPrimaryNavItems(
  locale: Locale,
  labels: Dictionary["navigation"],
): NavItem[] {
  return [
    { href: getQuizHref(locale), label: labels.quiz },
    ...getSectionNavItems(locale, labels),
  ];
}
