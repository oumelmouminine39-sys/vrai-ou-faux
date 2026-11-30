import { ArrowRight, CircleCheck, CircleX } from "lucide-react";
import type { Ref } from "react";

import { VerdictBadge } from "@/components/shared/verdict-badge";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n/config";
import type { QuizSource } from "@/lib/quiz/schemas";
import { cn } from "@/lib/utils";

import { QuizSourceLink } from "./quiz-source-link";
import type { QuizLabels } from "./types";

export type RevealedAnswer = {
  correct: boolean;
  isTrue: boolean;
  explanation: string;
  sources: QuizSource[];
};

type AnswerFeedbackProps = {
  answer: RevealedAnswer;
  locale: Locale;
  labels: QuizLabels;
  /** Le titre du résultat reçoit le focus à l'apparition (lu par les lecteurs d'écran). */
  headingRef: Ref<HTMLHeadingElement>;
  /** « Question suivante », ou « Voir mon résultat » après la dernière question. */
  onNext: () => void;
  nextLabel: string;
};

/**
 * Retour après la réponse — n'existe dans la page qu'APRÈS la soumission
 * (les données viennent de la Server Action).
 *
 * Panneau sauge avec un filet doré (décoratif) : résultat (✓ / ✕ + mot, la
 * couleur n'est jamais seule), verdict de l'affirmation, explication, source,
 * puis « Question suivante ». Apparition douce (fondu + légère montée),
 * supprimée si l'utilisateur demande moins d'animations.
 */
export function AnswerFeedback({ answer, locale, labels, headingRef, onNext, nextLabel }: AnswerFeedbackProps) {
  const ResultIcon = answer.correct ? CircleCheck : CircleX;

  return (
    <div className="flex flex-col gap-stack-sm rounded-xl border-t-2 border-highlight bg-muted p-5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-200 md:p-6">
      <h3
        ref={headingRef}
        tabIndex={-1}
        className={cn(
          "flex items-center gap-2 text-h3 outline-none",
          answer.correct ? "text-verdict-true" : "text-verdict-false",
        )}
      >
        <ResultIcon aria-hidden="true" className="size-6 shrink-0" strokeWidth={2} />
        {answer.correct ? labels.resultCorrect : labels.resultIncorrect}
      </h3>

      <p className="flex flex-wrap items-center gap-2 text-body text-foreground">
        <span>{labels.verdictIntro}</span>
        {/* Socle ivoire : la teinte légère du badge est calculée pour un fond
            ivoire (contraste AA) ; posée directement sur la sauge, elle ne
            l'est plus. Rendu identique au badge de l'accueil. */}
        <span className="inline-flex rounded-4xl bg-card">
          <VerdictBadge isTrue={answer.isTrue} labels={{ true: labels.verdictTrue, false: labels.verdictFalse }} />
        </span>
      </p>

      <h4 className="sr-only">{labels.explanation}</h4>
      <p className="text-body text-foreground">{answer.explanation}</p>

      <QuizSourceLink sources={answer.sources} locale={locale} labels={labels} />

      <div className="mt-stack-sm flex sm:justify-end">
        <Button type="button" size="lg" onClick={onNext} className="h-12 w-full px-6 text-body sm:w-auto">
          {nextLabel}
          <ArrowRight
            data-icon="inline-end"
            aria-hidden="true"
            className="size-4 transition-transform duration-(--duration-fast) ease-out-soft group-hover/button:translate-x-0.75 rtl:-scale-x-100 rtl:group-hover/button:-translate-x-0.75"
          />
        </Button>
      </div>
    </div>
  );
}
