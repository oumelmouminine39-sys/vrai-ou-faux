import type { ReactNode, Ref } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import type { QuizLabels, QuizQuestionView } from "./types";

type QuestionCardProps = {
  question: QuizQuestionView;
  /** Identifiant du titre de la question (référencé par les boutons). */
  statementId: string;
  /** Pour placer le focus sur la question (question suivante, étape 6.4). */
  statementRef?: Ref<HTMLHeadingElement>;
  labels: Pick<QuizLabels, "categoryLabel" | "difficultyLabel" | "difficulty">;
  /**
   * Texte lu par les lecteurs d'écran avant l'affirmation (« Question 2 sur 6 ») :
   * annoncé quand le focus arrive sur une nouvelle question.
   */
  srPrefix?: string;
  /** Boutons de réponse, puis l'explication après la réponse. */
  children: ReactNode;
};

/**
 * Carte d'une question : catégorie et difficulté (badges), affirmation (h2),
 * puis les boutons de réponse. Même style que les cartes de l'accueil
 * (fond carte ivoire clair, ombre douce, filet discret).
 */
export function QuestionCard({ question, statementId, statementRef, labels, srPrefix, children }: QuestionCardProps) {
  return (
    <Card className="gap-stack-md bg-card py-stack-md text-body shadow-soft ring-border [--card-spacing:--spacing(6)] motion-safe:animate-in motion-safe:fade-in motion-safe:duration-150 md:[--card-spacing:--spacing(8)]">
      <CardContent className="flex flex-col gap-stack-md">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="h-6 px-2.5 text-small">
            <span className="sr-only">{labels.categoryLabel} </span>
            {question.categoryName}
          </Badge>
          <Badge variant="outline" className="h-6 px-2.5 text-small text-muted-foreground">
            <span className="sr-only">{labels.difficultyLabel} </span>
            {labels.difficulty[question.difficulty]}
          </Badge>
        </div>

        <h2
          id={statementId}
          ref={statementRef}
          tabIndex={-1}
          className="font-heading text-h3 text-primary outline-none"
        >
          {srPrefix ? <span className="sr-only">{srPrefix}. </span> : null}
          {question.statement}
        </h2>

        {children}
      </CardContent>
    </Card>
  );
}
