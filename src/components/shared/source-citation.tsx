import { ArrowUpRight } from "lucide-react";

import type { Source } from "@/lib/content";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export type SourceCitationLabels = {
  source: string;
  sources: string;
  opensInNewTab: string;
};

type SourceCitationProps = {
  sources: Source[];
  locale: Locale;
  labels: SourceCitationLabels;
  className?: string;
};

/** Virgule entre l'organisme et l'année : latine en français, arabe (،) en arabe. */
const COMMA: Record<Locale, string> = { fr: ",", ar: "،" };

/**
 * Mention de source courte et cliquable : « Source : GIEC (IPCC), 2021 ».
 *
 * - Plusieurs extraits d'un même document (même URL) ne sont affichés qu'une fois.
 * - Les liens s'ouvrent dans un nouvel onglet ; les lecteurs d'écran en sont avertis.
 * - `<bdi>` isole les noms latins (« IPCC ») dans un texte arabe pour éviter
 *   que les parenthèses ou la virgule s'affichent au mauvais endroit.
 * - Le lien reste en ligne (et non en boîte flexible), et l'année est collée à
 *   la flèche : si un long nom passe à la ligne, la flèche n'est jamais isolée.
 */
export function SourceCitation({
  sources,
  locale,
  labels,
  className,
}: SourceCitationProps) {
  const uniqueSources = sources.filter(
    (source, index) =>
      sources.findIndex((other) => other.url === source.url) === index,
  );

  if (uniqueSources.length === 0) return null;

  const label = uniqueSources.length > 1 ? labels.sources : labels.source;
  // Ponctuation : « Source : » en français (espace insécable), « المصدر: » en arabe.
  const separator = locale === "fr" ? String.fromCharCode(0x00a0) + ": " : ": ";

  return (
    <p className={cn("text-small text-muted-foreground", className)}>
      <span>
        {label}
        {separator}
      </span>
      {uniqueSources.map((source, index) => (
        <span key={source.url}>
          {index > 0 ? " · " : null}
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-border underline-offset-4 transition-colors duration-(--duration-fast) hover:text-primary hover:decoration-current"
          >
            <bdi>
              {source.organization[locale]}
              {COMMA[locale]}{" "}
              {/* L'année et la flèche restent toujours sur la même ligne. */}
              <span className="whitespace-nowrap">
                {source.year}
                <ArrowUpRight
                  aria-hidden="true"
                  className="ms-0.5 inline-block size-3.5 align-[-0.125em] rtl:-scale-x-100"
                />
              </span>
            </bdi>
            <span className="sr-only"> {labels.opensInNewTab}</span>
          </a>
        </span>
      ))}
    </p>
  );
}
