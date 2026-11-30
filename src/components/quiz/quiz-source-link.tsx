import { ArrowUpRight } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { QuizSource } from "@/lib/quiz/schemas";

type QuizSourceLinkProps = {
  sources: QuizSource[];
  locale: Locale;
  labels: { source: string; sources: string; opensInNewTab: string };
};

/**
 * Sources d'une réponse du quiz : « Source : IPCC — Chapter 6: Energy systems ↗ ».
 *
 * Même présentation que `SourceCitation` (accueil), adaptée au format de la
 * base (organisme + titre + lien, sans année) ; `SourceCitation` reste inchangé.
 * - Une même adresse n'est affichée qu'une fois.
 * - `<bdi>` isole le nom et le titre (souvent en anglais) dans un texte arabe,
 *   pour que la ponctuation reste à sa place.
 * - Nouvel onglet, annoncé aux lecteurs d'écran.
 */
export function QuizSourceLink({ sources, locale, labels }: QuizSourceLinkProps) {
  const unique = sources.filter((source, index) => sources.findIndex((other) => other.url === source.url) === index);
  if (unique.length === 0) return null;

  const label = unique.length > 1 ? labels.sources : labels.source;
  // « Source : » en français (espace insécable), « المصدر: » en arabe.
  const separator = locale === "fr" ? String.fromCharCode(0x00a0) + ": " : ": ";

  return (
    <p className="text-small text-muted-foreground">
      <span>
        {label}
        {separator}
      </span>
      {unique.map((source, index) => (
        <span key={source.url}>
          {index > 0 ? " · " : null}
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-border underline-offset-4 transition-colors duration-(--duration-fast) hover:text-primary hover:decoration-current"
          >
            <bdi>
              {source.organization} — {source.title}
            </bdi>
            <ArrowUpRight
              aria-hidden="true"
              className="ms-0.5 inline-block size-3.5 align-[-0.125em] rtl:-scale-x-100"
            />
            <span className="sr-only"> {labels.opensInNewTab}</span>
          </a>
        </span>
      ))}
    </p>
  );
}
