import {
  SourceCitation,
  type SourceCitationLabels,
} from "@/components/shared/source-citation";
import { VerdictBadge } from "@/components/shared/verdict-badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import type { Statement } from "@/lib/content";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export type StatementCardLabels = SourceCitationLabels & {
  verdictTrue: string;
  verdictFalse: string;
};

type StatementCardProps = {
  statement: Statement;
  locale: Locale;
  labels: StatementCardLabels;
  /** Affiche l'explication sous le verdict (désactivé dans le hero). */
  showExplanation?: boolean;
  className?: string;
};

/**
 * Carte « affirmation + verdict + source ».
 * Utilisée dans le hero de l'accueil (version statique, V1) et réutilisable
 * plus tard dans le quiz. Composant serveur : aucun JavaScript envoyé.
 */
export function StatementCard({
  statement,
  locale,
  labels,
  showExplanation = false,
  className,
}: StatementCardProps) {
  return (
    <Card
      className={cn(
        "gap-stack-md bg-card py-stack-md text-body shadow-soft ring-border [--card-spacing:--spacing(6)]",
        className,
      )}
    >
      <CardContent className="flex flex-col gap-stack-md">
        <p className="font-heading text-h3 text-primary">
          {statement.statement[locale]}
        </p>

        <VerdictBadge
          isTrue={statement.isTrue}
          labels={{ true: labels.verdictTrue, false: labels.verdictFalse }}
        />

        {showExplanation ? (
          <p className="text-body text-foreground">
            {statement.explanation[locale]}
          </p>
        ) : null}
      </CardContent>

      <CardFooter className="border-t-0 bg-transparent pt-0">
        <SourceCitation
          sources={statement.sources}
          locale={locale}
          labels={labels}
        />
      </CardFooter>
    </Card>
  );
}
