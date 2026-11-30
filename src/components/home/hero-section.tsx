import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { HeroIllustration } from "@/components/home/hero-illustration";
import { Container } from "@/components/shared/container";
import { Eyebrow } from "@/components/shared/eyebrow";
import {
  StatementCard,
  type StatementCardLabels,
} from "@/components/shared/statement-card";
import { Button } from "@/components/ui/button";
import type { Statement } from "@/lib/content";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/types";
import { getQuizHref, SECTION_IDS } from "@/lib/navigation";

type HeroSectionProps = {
  locale: Locale;
  labels: Dictionary["home"]["hero"];
  statement: Statement;
  statementLabels: StatementCardLabels;
};

const TITLE_ID = "hero-title";

/**
 * Hero de l'accueil : titre principal (h1), description, deux actions, et un
 * visuel — illustration au trait + carte d'affirmation statique (V1) qui montre
 * le principe du quiz en un coup d'œil.
 *
 * « Commencer le quiz » mène à la page du quiz, dans la langue courante.
 */
export function HeroSection({
  locale,
  labels,
  statement,
  statementLabels,
}: HeroSectionProps) {
  return (
    <section aria-labelledby={TITLE_ID} className="py-section">
      {/*
        Mise en page : texte au début de la ligne, visuel à la fin (inversé
        automatiquement en arabe par la grille). Dès 768 px, deux colonnes
        égales (le visuel occupe ~45 % de la zone, écart compris).
        En dessous : empilés, texte d'abord.
      */}
      <Container className="grid items-center gap-stack-lg md:grid-cols-2 md:gap-10 lg:gap-16">
        <div>
          {/* Apparition en cascade (CSS, globals.css) : --rise-index fixe l'ordre. */}
          <Eyebrow className="hero-rise [--rise-index:0]">{labels.eyebrow}</Eyebrow>

          <h1
            id={TITLE_ID}
            className="hero-rise mt-stack-md max-w-[16ch] text-display [--rise-index:1]"
          >
            {labels.title}
          </h1>

          <p className="hero-rise mt-stack-md max-w-[60ch] text-lead text-muted-foreground [--rise-index:2]">
            {labels.description}
          </p>

          <div className="hero-rise mt-stack-lg flex flex-col gap-3 sm:flex-row sm:items-center [--rise-index:3]">
            <Button asChild size="lg" className="h-12 px-6 text-body">
              <Link href={getQuizHref(locale)}>
                {labels.primaryCta}
                <ArrowRight
                  data-icon="inline-end"
                  aria-hidden="true"
                  className="size-4 transition-transform duration-(--duration-fast) ease-out-soft group-hover/button:translate-x-0.75 rtl:-scale-x-100 rtl:group-hover/button:-translate-x-0.75"
                />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="h-12 px-6 text-body text-primary hover:bg-muted"
            >
              <Link href={`/${locale}#${SECTION_IDS.howItWorks}`}>
                {labels.secondaryCta}
              </Link>
            </Button>
          </div>
        </div>

        {/*
          Visuel : l'illustration est affichée en entier dans son cadre sauge.
          Le cadre se prolonge d'une bande vide sous l'illustration (pb-*) ;
          la carte d'affirmation ne chevauche QUE cette bande (-mt-* de même
          valeur) : soleil, feuilles, collines, horizon et vagues restent
          entièrement visibles.
          Sur mobile : sous le texte, largeur limitée.
        */}
        <div className="hero-rise mx-auto w-full max-w-md [--rise-index:4] md:max-w-none">
          <div
            aria-hidden="true"
            className="overflow-hidden rounded-xl bg-muted pb-10 lg:pb-12"
          >
            <HeroIllustration />
          </div>
          <div className="relative -mt-10 px-4 sm:px-6 lg:-mt-12 lg:px-8">
            <StatementCard
              statement={statement}
              locale={locale}
              labels={statementLabels}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
