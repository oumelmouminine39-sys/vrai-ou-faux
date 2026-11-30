import { z } from "zod";

import { defaultLocale, locales, type Locale } from "./i18n/config";

/**
 * Configuration du site (métadonnées, liens absolus).
 *
 * L'adresse publique du site vient de la variable d'environnement
 * `NEXT_PUBLIC_SITE_URL` (ex. https://vrai-ou-faux.example). Elle est validée
 * avec Zod : une valeur mal formée fait échouer le build au lieu de produire
 * des liens « hreflang » ou Open Graph incorrects.
 * En développement, sans variable, on utilise http://localhost:3000.
 */
const SiteUrlSchema = z.url({ protocol: /^https?$/ });

export const siteUrl = new URL(
  SiteUrlSchema.parse(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
);

/** Codes de langue Open Graph (format langue_PAYS). */
export const openGraphLocales: Record<Locale, string> = {
  fr: "fr_FR",
  ar: "ar_AR",
};

/**
 * Liens vers chaque version linguistique d'un chemin (balises <link hreflang>).
 * `x-default` désigne la version proposée par défaut : le français.
 *
 * @param path Chemin sans préfixe de langue, ex. "" pour l'accueil.
 */
export function languageAlternates(path = ""): Record<string, string> {
  return {
    ...Object.fromEntries(locales.map((locale) => [locale, `/${locale}${path}`])),
    "x-default": `/${defaultLocale}${path}`,
  };
}
