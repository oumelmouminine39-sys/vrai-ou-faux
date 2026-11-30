import {
  SourceCitation,
  type SourceCitationLabels,
} from "@/components/shared/source-citation";
import type { KeyStat } from "@/lib/content";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

type StatHighlightProps = {
  stat: KeyStat;
  locale: Locale;
  labels: SourceCitationLabels;
  className?: string;
};

/**
 * Chiffre clé sourcé (section Mission) : valeur, unité, explication, source.
 *
 * La valeur est formatée selon la langue (1,09 / 1.09), toujours en chiffres
 * occidentaux, et isolée en sens gauche → droite (`dir="ltr"`) pour que le
 * signe « + » reste devant le nombre dans une page arabe.
 */
export function StatHighlight({
  stat,
  locale,
  labels,
  className,
}: StatHighlightProps) {
  const value = formatNumber(locale, stat.value, {
    signDisplay: stat.showSign ? "exceptZero" : "auto",
    maximumFractionDigits: 2,
  });

  return (
    <div className={cn("flex flex-col gap-stack-sm", className)}>
      <p className="flex flex-wrap items-baseline gap-x-2 font-heading text-primary">
        <span dir="ltr" className="text-h2 tabular-nums">
          {value}
        </span>
        <span className="text-lead">{stat.unit[locale]}</span>
      </p>
      <p className="text-body text-foreground">{stat.label[locale]}</p>
      <SourceCitation sources={stat.sources} locale={locale} labels={labels} />
    </div>
  );
}
