import { CircleCheck, CircleX, RotateCcw } from "lucide-react";
import Link from "next/link";
import type { Ref } from "react";

import { Eyebrow } from "@/components/shared/eyebrow";
import { VerdictBadge } from "@/components/shared/verdict-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { interpolate } from "@/lib/i18n/interpolate";
import { countResults, getScoreBand, type QuizAnswerRecord } from "@/lib/quiz/score";
import { cn } from "@/lib/utils";

import type { QuizLabels, QuizQuestionView } from "./types";

type QuizSummaryProps = {
  /** Questions dans l'ordre du quiz. */
  questions: QuizQuestionView[];
  /** Une réponse vérifiée par question. */
  records: QuizAnswerRecord[];
  locale: Locale;
  labels: QuizLabels;
  /** Le score reçoit le focus à l'apparition (lu par les lecteurs d'écran). */
  headingRef: Ref<HTMLHeadingElement>;
  onRestart: () => void;
  homeHref: string;
};

/**
 * Écran de fin : score sur le total, nombre de bonnes et de mauvaises
 * réponses, message selon le score, récapitulatif, puis « Recommencer ».
 *
 * Mêmes codes visuels que le reste du quiz : carte ivoire, sur-titre au
 * filet doré, verdicts avec icône + mot (la couleur n'est jamais seule).
 * Toutes les données affichées viennent de réponses déjà vérifiées par le
 * serveur pendant la partie.
 */
export function QuizSummary({ questions, records, locale, labels, headingRef, onRestart, homeHref }: QuizSummaryProps) {
  const { summary } = labels;
  const total = questions.length;
  const { correct, incorrect } = countResults(records);
  const byQuestion = new Map(records.map((record) => [record.questionId, record]));
  const number = (value: number) => formatNumber(locale, value);
  const verdictLabels = { true: labels.verdictTrue, false: labels.verdictFalse };

  return (
    <Card className="gap-stack-md bg-card py-stack-md text-body shadow-soft ring-border [--card-spacing:--spacing(6)] motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200 md:[--card-spacing:--spacing(8)]">
      <CardContent className="flex flex-col gap-stack-md">
        {/* Score et message */}
        <div className="flex flex-col items-center gap-stack-sm text-center">
          <Eyebrow>{summary.eyebrow}</Eyebrow>
          <h2 ref={headingRef} tabIndex={-1} className="text-h2 outline-none">
            {interpolate(summary.score, { score: number(correct), total: number(total) })}
          </h2>
          <p className="max-w-prose text-lead text-muted-foreground">
            {summary.messages[getScoreBand(correct, total)]}
          </p>
          <ul className="mt-stack-sm flex flex-wrap justify-center gap-2">
            <li className="inline-flex items-center gap-1.5 rounded-4xl border border-verdict-true/30 bg-verdict-true/10 px-3 py-1 text-small font-medium text-verdict-true">
              <CircleCheck aria-hidden="true" className="size-4" />
              {interpolate(summary.correctCount, { count: number(correct) })}
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-4xl border border-verdict-false/30 bg-verdict-false/10 px-3 py-1 text-small font-medium text-verdict-false">
              <CircleX aria-hidden="true" className="size-4" />
              {interpolate(summary.incorrectCount, { count: number(incorrect) })}
            </li>
          </ul>
        </div>

        {/* Récapitulatif */}
        <section aria-labelledby="quiz-recap-title" className="flex flex-col gap-stack-sm border-t border-border pt-stack-md">
          <h3 id="quiz-recap-title" className="text-h3">
            {summary.recapTitle}
          </h3>
          <ol className="flex flex-col gap-3">
            {questions.map((question, index) => {
              const record = byQuestion.get(question.id);
              if (!record) return null;

              return (
                <li key={question.id} className="flex gap-3 rounded-lg bg-background p-4">
                  <span aria-hidden="true" className="font-heading text-h3 leading-none text-highlight">
                    {number(index + 1)}
                  </span>
                  <div className="flex min-w-0 flex-col gap-2">
                    <p className="text-body text-foreground">{question.statement}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-small">
                      <span className="inline-flex flex-wrap items-center gap-1.5">
                        <span className="text-muted-foreground">{summary.yourAnswer}</span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 font-semibold",
                            record.correct ? "text-verdict-true" : "text-verdict-false",
                          )}
                        >
                          {record.correct ? (
                            <CircleCheck aria-hidden="true" className="size-4" />
                          ) : (
                            <CircleX aria-hidden="true" className="size-4" />
                          )}
                          {record.choice ? labels.verdictTrue : labels.verdictFalse}
                          <span className="sr-only">
                            {" "}
                            ({record.correct ? labels.resultCorrect : labels.resultIncorrect})
                          </span>
                        </span>
                      </span>
                      <span className="inline-flex flex-wrap items-center gap-1.5">
                        <span className="text-muted-foreground">{summary.correctAnswer}</span>
                        <VerdictBadge isTrue={record.isTrue} labels={verdictLabels} />
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Actions */}
        <div className="flex flex-col gap-3 border-t border-border pt-stack-md sm:flex-row sm:items-center sm:justify-center">
          <Button type="button" size="lg" onClick={onRestart} className="h-12 px-6 text-body">
            <RotateCcw data-icon="inline-start" aria-hidden="true" className="size-4" />
            {summary.restart}
          </Button>
          <Button asChild size="lg" variant="ghost" className="h-12 px-6 text-body text-primary hover:bg-muted">
            <Link href={homeHref}>{summary.backHome}</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
