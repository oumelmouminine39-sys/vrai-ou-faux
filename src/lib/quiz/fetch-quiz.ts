import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Locale } from "@/lib/i18n/config";

import {
  CategoryRowSchema,
  QuestionRowSchema,
  QuestionWithAnswerRowSchema,
  type QuizAnswer,
  type QuizCategory,
  type QuizQuestion,
} from "./schemas";

/**
 * Lecture des données du quiz dans Supabase — LECTURE SEULE (`select`).
 *
 * Les fonctions reçoivent le client en paramètre : le site leur passe le
 * client serveur (voir `queries.ts`, avec cache), les tests un client créé
 * pour l'occasion. Aucune fonction n'écrit dans la base.
 *
 * Les filtres `is_active` / `is_published` doublent volontairement les
 * politiques RLS : même si une politique changeait, rien de non publié ne
 * serait affiché.
 */

/** Erreur de lecture : message générique (le détail technique reste dans `cause`, côté serveur). */
export class QuizDataError extends Error {
  constructor(what: string, options?: { cause?: unknown }) {
    super(`Impossible de lire ${what} du quiz depuis Supabase.`, options);
    this.name = "QuizDataError";
  }
}

function parseRows<T extends z.ZodType>(schema: T, data: unknown, what: string): z.infer<T>[] {
  const result = z.array(schema).safeParse(data);
  if (!result.success) {
    throw new QuizDataError(what, {
      cause: result.error.issues.map((issue) => `${issue.path.join(".")} : ${issue.message}`),
    });
  }
  return result.data;
}

/** Texte dans la langue demandée (colonnes `<nom>_fr` / `<nom>_ar`). */
function pick(fr: string, ar: string, locale: Locale): string {
  return locale === "ar" ? ar : fr;
}

const CATEGORY_COLUMNS = "id, slug, name_fr, name_ar, description_fr, description_ar, is_active";
const QUESTION_COLUMNS =
  "id, category_id, statement_fr, statement_ar, difficulty, is_published, categories!inner(slug, is_active)";
// Les réponses et les sources ne sont lues QUE par fetchQuestionAnswer.
const ANSWER_COLUMNS =
  "id, answers(question_id, locale, is_true, explanation), sources(id, question_id, title, organization, url), categories!inner(is_active)";

/** Catégories actives, triées par slug. */
export async function fetchQuizCategories(client: SupabaseClient, locale: Locale): Promise<QuizCategory[]> {
  const { data, error } = await client
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .eq("is_active", true)
    .order("slug");

  if (error) throw new QuizDataError("les catégories", { cause: error });

  return parseRows(CategoryRowSchema, data, "les catégories").map((row) => ({
    id: row.id,
    slug: row.slug,
    name: pick(row.name_fr, row.name_ar, locale),
    description: pick(row.description_fr, row.description_ar, locale),
  }));
}

/** Questions publiées des catégories actives — sans réponse ni explication. */
export async function fetchPublishedQuestions(client: SupabaseClient, locale: Locale): Promise<QuizQuestion[]> {
  const { data, error } = await client
    .from("questions")
    .select(QUESTION_COLUMNS)
    .eq("is_published", true)
    .eq("categories.is_active", true)
    .order("created_at")
    .order("id");

  if (error) throw new QuizDataError("les questions", { cause: error });

  return parseRows(QuestionRowSchema, data, "les questions").map((row) => ({
    id: row.id,
    categoryId: row.category_id,
    categorySlug: row.categories.slug,
    statement: pick(row.statement_fr, row.statement_ar, locale),
    difficulty: row.difficulty,
  }));
}

const QuestionIdSchema = z.uuid();

/**
 * Réponse d'une question publiée, dans la langue demandée, avec ses sources.
 * Renvoie `null` si l'identifiant est invalide ou si la question n'existe pas
 * (ou n'est pas publiée). Destinée au serveur uniquement (Server Action).
 */
export async function fetchQuestionAnswer(
  client: SupabaseClient,
  questionId: string,
  locale: Locale,
): Promise<QuizAnswer | null> {
  const id = QuestionIdSchema.safeParse(questionId);
  if (!id.success) return null;

  const { data, error } = await client
    .from("questions")
    .select(ANSWER_COLUMNS)
    .eq("id", id.data)
    .eq("is_published", true)
    .eq("categories.is_active", true)
    .eq("answers.locale", locale)
    .maybeSingle();

  if (error) throw new QuizDataError("la réponse", { cause: error });
  if (!data) return null;

  const [row] = parseRows(QuestionWithAnswerRowSchema, [data], "la réponse");
  const answer = row?.answers.length === 1 ? row.answers[0] : undefined;
  if (!row || !answer) {
    throw new QuizDataError("la réponse", {
      cause: `Réponses trouvées pour la langue « ${locale} » : ${row?.answers.length ?? 0} (1 attendue).`,
    });
  }

  return {
    questionId: row.id,
    isTrue: answer.is_true,
    explanation: answer.explanation,
    sources: row.sources
      .map(({ title, organization, url }) => ({ title, organization, url }))
      .sort((a, b) => a.title.localeCompare(b.title) || a.url.localeCompare(b.url)),
  };
}
