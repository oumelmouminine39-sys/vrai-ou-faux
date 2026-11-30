import { z } from "zod";

import { locales } from "@/lib/i18n/config";

/**
 * Schémas Zod des lignes lues dans Supabase (tables categories, questions,
 * answers, sources).
 *
 * Les données de la base sont une entrée EXTERNE : elles sont validées avant
 * d'être utilisées (AGENTS.md). Une ligne inattendue provoque une erreur
 * claire au lieu d'un affichage cassé.
 *
 * Les colonnes correspondent à la base existante (inspectée en lecture seule) ;
 * seules les colonnes utiles au quiz sont lues.
 */

const nonEmptyText = z.string().trim().min(1);

/** Niveaux de difficulté (la base contient actuellement « easy » et « medium »). */
export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const CategoryRowSchema = z.object({
  id: z.uuid(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug attendu en kebab-case."),
  name_fr: nonEmptyText,
  name_ar: nonEmptyText,
  description_fr: nonEmptyText,
  description_ar: nonEmptyText,
  is_active: z.boolean(),
});

export const QuestionRowSchema = z.object({
  id: z.uuid(),
  category_id: z.uuid(),
  statement_fr: nonEmptyText,
  statement_ar: nonEmptyText,
  difficulty: z.enum(DIFFICULTIES),
  is_published: z.boolean(),
  /** Catégorie jointe (lecture `categories!inner(...)`). */
  categories: z.object({ slug: z.string().min(1), is_active: z.boolean() }),
});

export const AnswerRowSchema = z.object({
  question_id: z.uuid(),
  locale: z.enum(locales),
  is_true: z.boolean(),
  explanation: nonEmptyText,
});

export const SourceRowSchema = z.object({
  id: z.uuid(),
  question_id: z.uuid(),
  title: nonEmptyText,
  organization: nonEmptyText,
  url: z.url({ protocol: /^https$/ }),
});

/** Question avec sa réponse et ses sources (lecture de la réponse seule). */
export const QuestionWithAnswerRowSchema = z.object({
  id: z.uuid(),
  answers: z.array(AnswerRowSchema),
  sources: z.array(SourceRowSchema),
});

/* -------------------------------------------------------------------------- */
/* Données prêtes pour l'interface (une seule langue)                         */
/* -------------------------------------------------------------------------- */

export type QuizCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
};

/**
 * Question telle qu'elle peut être envoyée au navigateur : SANS la réponse
 * ni l'explication (décision : la réponse n'est révélée qu'après le choix).
 */
export type QuizQuestion = {
  id: string;
  categoryId: string;
  categorySlug: string;
  statement: string;
  difficulty: Difficulty;
};

export type QuizSource = {
  title: string;
  organization: string;
  url: string;
};

/** Réponse d'une question, lue séparément, uniquement côté serveur. */
export type QuizAnswer = {
  questionId: string;
  isTrue: boolean;
  explanation: string;
  sources: QuizSource[];
};
