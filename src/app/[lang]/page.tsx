import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CategoriesSection } from "@/components/home/categories-section";
import { HeroSection } from "@/components/home/hero-section";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { MissionSection } from "@/components/home/mission-section";
import { allCategories, allKeyStats, heroStatement } from "@/lib/content";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { MAIN_CONTENT_ID } from "@/lib/navigation";
import { languageAlternates } from "@/lib/site";

/**
 * Métadonnées propres à l'accueil : adresse canonique et versions linguistiques
 * (<link rel="alternate" hreflang="fr|ar|x-default">). Définies ici et non dans
 * le layout, pour que chaque future page déclare SES propres adresses.
 */
export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  // Pas de champ `openGraph` ici : Next.js fusionne les métadonnées de façon
  // superficielle, il remplacerait tout le bloc Open Graph défini dans le layout.
  return {
    alternates: {
      canonical: `/${lang}`,
      languages: languageAlternates(),
    },
  };
}

/**
 * Page d'accueil : Hero → Comment ça marche → Catégories → Mission (avec les
 * chiffres clés). L'en-tête et le pied de page sont fournis par le layout.
 *
 * Tous les textes viennent des dictionnaires, tout le contenu climatique de
 * `@/lib/content` (validé par Zod au build).
 */
export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dictionary = await getDictionary(lang);
  const { home, common } = dictionary;

  return (
    <main
      id={MAIN_CONTENT_ID}
      tabIndex={-1}
      className="flex flex-1 flex-col outline-none"
    >
      <HeroSection
        locale={lang}
        labels={home.hero}
        statement={heroStatement}
        statementLabels={common}
      />
      <HowItWorksSection locale={lang} labels={home.howItWorks} />
      <CategoriesSection
        locale={lang}
        labels={home.categories}
        categories={allCategories}
      />
      <MissionSection
        locale={lang}
        labels={home.mission}
        stats={allKeyStats}
        citationLabels={common}
      />
    </main>
  );
}
