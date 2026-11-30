import { z } from "zod";

import { locales, type Locale } from "@/lib/i18n/config";

import type { QuizAnswer, QuizSource } from "./schemas";

/**
 * Vérification d'une réponse au quiz (logique pure, testable).
 *
 * Utilisée par la Server Action `src/app/[lang]/quiz/actions.ts`. Ce fichier
 * ne contacte pas la base lui-même : il reçoit la fonction de lecture en
 * paramètre (le site lui passe la lecture Supabase avec cache, les tests une
 * fausse lecture).
 *
 * Sécurité :
 * - tout ce qui vient du navigateur est validé par Zod (objet strict : aucun
 *   champ en plus n'est accepté) ;
 * - la réponse et l'explication ne sont renvoyées qu'en réponse à un choix ;
 * - en cas d'échec, seul un code générique est renvoyé, jamais le détail
 *   technique (message de la base, nom de table…).
 */

/** Données envoyées par le navigateur quand l'utilisateur clique sur Vrai ou Faux. */
export const AnswerSubmissionSchema = z.strictObject({
  /** Mis en minuscules : la base renvoie les UUID en minuscules. */
  questionId: z.uuid().transform((id) => id.toLowerCase()),
  /** `true` = « Vrai », `false` = « Faux ». */
  choice: z.boolean(),
  locale: z.enum(locales),
});

export type AnswerSubmission = z.infer<typeof AnswerSubmissionSchema>;

/** Codes d'erreur renvoyés au navigateur (aucun détail technique). */
export type CheckAnswerError =
  /** Données envoyées invalides. */
  | "invalid-input"
  /** Question inexistante, non publiée ou dans une catégorie inactive. */
  | "not-found"
  /** La base n'a pas pu être lue. */
  | "unavailable";

export type CheckAnswerResult =
  | {
      ok: true;
      /** L'utilisateur a-t-il bien répondu ? */
      correct: boolean;
      /** Verdict de l'affirmation. */
      isTrue: boolean;
      explanation: string;
      sources: QuizSource[];
    }
  | { ok: false; error: CheckAnswerError };

/** Lecture de la réponse d'une question publiée (null si elle n'existe pas). */
export type AnswerReader = (questionId: string, locale: Locale) => Promise<QuizAnswer | null>;

/**
 * Valide la soumission, lit la réponse, compare avec le choix.
 * Ne lève jamais d'exception : toute erreur devient un code générique, et le
 * détail n'est transmis qu'à `onError` (journal côté serveur).
 */
export async function checkAnswer(
  input: unknown,
  readAnswer: AnswerReader,
  onError: (error: unknown) => void = () => {},
): Promise<CheckAnswerResult> {
  const submission = AnswerSubmissionSchema.safeParse(input);
  if (!submission.success) return { ok: false, error: "invalid-input" };

  const { questionId, choice, locale } = submission.data;

  let answer: QuizAnswer | null;
  try {
    answer = await readAnswer(questionId, locale);
  } catch (error) {
    onError(error);
    return { ok: false, error: "unavailable" };
  }

  if (!answer || answer.questionId !== questionId) return { ok: false, error: "not-found" };

  return {
    ok: true,
    correct: choice === answer.isTrue,
    isTrue: answer.isTrue,
    explanation: answer.explanation,
    sources: answer.sources.map(({ title, organization, url }) => ({ title, organization, url })),
  };
}
