import "server-only";

import { unstable_cache } from "next/cache";

import type { Locale } from "@/lib/i18n/config";
import { getSupabaseServerClient } from "@/lib/supabase/server";

import { fetchPublishedQuestions, fetchQuestionAnswer, fetchQuizCategories } from "./fetch-quiz";

export { QuizDataError } from "./fetch-quiz";
export type { QuizAnswer, QuizCategory, QuizQuestion, QuizSource } from "./schemas";

/**
 * Données du quiz pour le site : lecture Supabase + cache d'une heure.
 *
 * - `server-only` : à utiliser dans les Server Components et Server Actions.
 * - Cache : `unstable_cache` est l'outil recommandé par Next.js 16 pour les
 *   requêtes de base de données quand les « Cache Components » ne sont pas
 *   activés (c'est le cas de ce projet). Les données sont relues au plus une
 *   fois par heure ; la langue fait partie de la clé du cache.
 * - Les erreurs ne sont pas mises en cache : une lecture échouée sera retentée.
 */
const ONE_HOUR = 3600;

/** Étiquette commune, pour pouvoir vider ce cache plus tard (revalidateTag). */
export const QUIZ_CACHE_TAG = "quiz";

const cacheOptions = { revalidate: ONE_HOUR, tags: [QUIZ_CACHE_TAG] };

export const getQuizCategories = unstable_cache(
  (locale: Locale) => fetchQuizCategories(getSupabaseServerClient(), locale),
  ["quiz-categories"],
  cacheOptions,
);

/** Questions publiées, SANS les réponses. */
export const getPublishedQuestions = unstable_cache(
  (locale: Locale) => fetchPublishedQuestions(getSupabaseServerClient(), locale),
  ["quiz-questions"],
  cacheOptions,
);

/** Réponse d'une question (à n'appeler qu'après le choix de l'utilisateur). */
export const getQuestionAnswer = unstable_cache(
  (questionId: string, locale: Locale) => fetchQuestionAnswer(getSupabaseServerClient(), questionId, locale),
  ["quiz-answer"],
  cacheOptions,
);
