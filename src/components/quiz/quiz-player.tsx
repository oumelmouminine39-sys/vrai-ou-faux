"use client";

import { CircleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { checkAnswerAction } from "@/app/[lang]/quiz/actions";
import type { Locale } from "@/lib/i18n/config";
import { upsertRecord, type QuizAnswerRecord } from "@/lib/quiz/score";

import { AnswerButtons } from "./answer-buttons";
import { AnswerFeedback, type RevealedAnswer } from "./answer-feedback";
import { QuestionCard } from "./question-card";
import { formatProgress, QuizProgress } from "./quiz-progress";
import { QuizSummary } from "./quiz-summary";
import type { QuizLabels, QuizQuestionView } from "./types";

type QuizPlayerProps = {
  /** Questions SANS réponse (voir `QuizQuestionView`), dans l'ordre de la base. */
  questions: QuizQuestionView[];
  locale: Locale;
  labels: QuizLabels;
};

/** État de la question affichée. */
type QuestionState =
  | { status: "idle" }
  | { status: "pending"; choice: boolean }
  | { status: "error" }
  | { status: "answered"; choice: boolean; answer: RevealedAnswer };

const STATEMENT_ID = "quiz-statement";

/**
 * Déroulé du quiz, une question à la fois — seul composant interactif de la page.
 *
 * 1. Un clic sur Vrai / Faux envoie le choix à la Server Action (vérification
 *    côté serveur, lecture seule). Un seul envoi à la fois : un verrou (ref)
 *    bloque tout second clic avant même le nouvel affichage.
 * 2. La réponse arrive : retour (résultat, verdict, explication, source) et
 *    focus sur le résultat, pour qu'il soit lu par les lecteurs d'écran.
 * 3. « Question suivante » : focus sur la nouvelle affirmation.
 * 4. Après la dernière question, « Voir mon résultat » : écran de fin (score,
 *    bonnes / mauvaises réponses, message, récapitulatif), focus sur le score.
 *    Il n'apparaît que si TOUTES les questions ont reçu une réponse.
 * 5. « Recommencer » : retour à la question 1, réponses et score effacés.
 * En cas d'échec, message d'erreur et boutons de nouveau utilisables.
 *
 * Les réponses restent dans le navigateur, le temps de la partie (rien n'est
 * enregistré) ; chacune a été vérifiée par le serveur.
 */
export function QuizPlayer({ questions, locale, labels }: QuizPlayerProps) {
  const [index, setIndex] = useState(0);
  const [state, setState] = useState<QuestionState>({ status: "idle" });
  const [records, setRecords] = useState<QuizAnswerRecord[]>([]);
  const [view, setView] = useState<"questions" | "summary">("questions");

  const inFlight = useRef(false);
  const feedbackRef = useRef<HTMLHeadingElement>(null);
  const statementRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLHeadingElement>(null);
  const focusStatementOnChange = useRef(false);

  // Après la réponse : focus sur le titre du résultat.
  useEffect(() => {
    if (state.status === "answered") feedbackRef.current?.focus();
  }, [state.status]);

  // Après « Question suivante » ou « Recommencer » : focus sur l'affirmation
  // (pas au premier affichage). Écran de fin : focus sur le score.
  useEffect(() => {
    if (view === "summary") {
      summaryRef.current?.focus();
    } else if (focusStatementOnChange.current) {
      focusStatementOnChange.current = false;
      statementRef.current?.focus();
    }
  }, [index, view]);

  const question = questions[index];
  if (!question) return null;

  const total = questions.length;
  const isLast = index === total - 1;

  async function submit(choice: boolean) {
    if (inFlight.current || !question) return;
    inFlight.current = true;
    setState({ status: "pending", choice });

    try {
      const result = await checkAnswerAction({ questionId: question.id, choice, locale });
      if (result.ok) {
        const { correct, isTrue, explanation, sources } = result;
        setState({ status: "answered", choice, answer: { correct, isTrue, explanation, sources } });
        // Une seule réponse par question (même après une erreur suivie d'un nouvel essai).
        setRecords((current) => upsertRecord(current, { questionId: question.id, choice, correct, isTrue }));
      } else {
        setState({ status: "error" });
      }
    } catch {
      // Réseau coupé, serveur injoignable… : même message, nouvel essai possible.
      setState({ status: "error" });
    } finally {
      inFlight.current = false;
    }
  }

  function goToNext() {
    focusStatementOnChange.current = true;
    setState({ status: "idle" });
    setIndex((current) => Math.min(current + 1, total - 1));
  }

  /** Écran de fin, uniquement quand chaque question a une réponse vérifiée. */
  const allAnswered = questions.every((q) => records.some((record) => record.questionId === q.id));

  function showResults() {
    if (allAnswered) setView("summary");
  }

  /** Nouvelle partie : question 1, réponses et score effacés. */
  function restart() {
    focusStatementOnChange.current = true;
    setRecords([]);
    setState({ status: "idle" });
    setIndex(0);
    setView("questions");
  }

  if (view === "summary" && allAnswered) {
    return (
      <QuizSummary
        questions={questions}
        records={records}
        locale={locale}
        labels={labels}
        headingRef={summaryRef}
        onRestart={restart}
        homeHref={`/${locale}`}
      />
    );
  }

  return (
    <div className="flex flex-col gap-stack-md">
      <QuizProgress current={index + 1} total={total} locale={locale} labels={labels} />

      <QuestionCard
        key={question.id}
        question={question}
        statementId={STATEMENT_ID}
        statementRef={statementRef}
        srPrefix={formatProgress(labels.progress, index + 1, total, locale)}
        labels={labels}
      >
        <div aria-busy={state.status === "pending"} className="flex flex-col gap-stack-md">
          <AnswerButtons
            labelledBy={STATEMENT_ID}
            labels={labels}
            onAnswer={submit}
            pendingChoice={state.status === "pending" ? state.choice : null}
            answered={state.status === "answered" ? { choice: state.choice, correct: state.answer.correct } : null}
          />

          {state.status === "error" ? (
            <p role="alert" className="flex items-start gap-2 text-small text-destructive">
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {labels.checkError}
            </p>
          ) : null}

          {state.status === "answered" ? (
            <AnswerFeedback
              answer={state.answer}
              locale={locale}
              labels={labels}
              headingRef={feedbackRef}
              onNext={isLast ? showResults : goToNext}
              nextLabel={isLast ? labels.seeResults : labels.next}
            />
          ) : null}
        </div>
      </QuestionCard>
    </div>
  );
}
