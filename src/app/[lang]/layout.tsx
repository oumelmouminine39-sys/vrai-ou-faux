import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";
import { DirectionProvider } from "@/components/ui/direction";
import { fontVariables } from "@/lib/fonts";
import { getDirection, isLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { openGraphLocales, siteUrl } from "@/lib/site";

import "../globals.css";

/** Pré-génère une version statique du site par langue : /fr et /ar. */
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/** Toute langue absente de generateStaticParams (ex. /en) renvoie une 404. */
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);
  const { title, description } = dictionary.metadata;

  return {
    // Base des URL absolues (Open Graph, hreflang, canonique).
    metadataBase: siteUrl,
    // Les futures pages n'indiqueront que leur propre titre : « Quiz · Vrai ou Faux ? ».
    title: { default: title, template: `%s · ${title}` },
    description,
    applicationName: dictionary.brand.name,
    openGraph: {
      type: "website",
      siteName: dictionary.brand.name,
      title,
      description,
      locale: openGraphLocales[lang],
      alternateLocale: locales
        .filter((locale) => locale !== lang)
        .map((locale) => openGraphLocales[locale]),
    },
    twitter: { card: "summary", title, description },
  };
}

/** Couleur de l'interface du navigateur mobile : l'ivoire du fond (token --background). */
export const viewport: Viewport = {
  themeColor: "#faf6ee",
  colorScheme: "light",
};

/**
 * Layout racine de l'application.
 *
 * Il se trouve DANS le segment [lang] (et non dans src/app/) pour connaître la
 * langue dès le rendu serveur : `lang` et `dir` sont ainsi écrits directement
 * dans le HTML envoyé au navigateur, sans JavaScript côté client.
 */
export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  // Dans Next.js 16, `params` est une Promise : on l'attend avant de lire la langue.
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dir = getDirection(lang);
  const dictionary = await getDictionary(lang);

  return (
    <html
      lang={lang}
      dir={dir}
      className={`${fontVariables} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/*
          Les composants Radix (Sheet, menus…) calculent leur placement en JavaScript.
          Ce fournisseur leur transmet le sens d'écriture ; l'attribut `dir` de <html>
          ne suffit pas pour eux. C'est le seul composant client du layout.
        */}
        <DirectionProvider dir={dir}>
          {/* Ordre de tabulation : lien d'évitement → en-tête → contenu → pied de page. */}
          <SkipLink label={dictionary.navigation.skipToContent} />
          <SiteHeader locale={lang} dictionary={dictionary} />
          {children}
          <SiteFooter locale={lang} dictionary={dictionary} />
        </DirectionProvider>
      </body>
    </html>
  );
}
