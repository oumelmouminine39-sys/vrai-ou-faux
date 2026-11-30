import { existsSync } from "node:fs";
import path from "node:path";

import { loadEnvConfig } from "@next/env";
import { expect, test } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { fetchPublishedQuestions, fetchQuestionAnswer, fetchQuizCategories } from "../../src/lib/quiz/fetch-quiz";
import { AnswerRowSchema, CategoryRowSchema, QuestionRowSchema, SourceRowSchema } from "../../src/lib/quiz/schemas";
import { parseSupabaseEnv } from "../../src/lib/supabase/env-schema";

import { isDesktop } from "./helpers";

/**
 * Données du quiz (sans navigateur).
 *
 * 1. Schémas Zod, avec des lignes FICTIVES.
 * 2. Lecture de la vraie base Supabase en LECTURE SEULE (requêtes `select`),
 *    avec la clé publique de `.env.local`. Ignoré s'il n'y a pas de `.env.local`.
 */
test.beforeEach(({}, testInfo) => {
  test.skip(!isDesktop(testInfo), "Indépendant de la taille d'écran");
});

const UUID = "5ab67135-7e5e-42b6-ace3-a049309fc7d0";

test.describe("Quiz — schémas des lignes Supabase", () => {
  const category = {
    id: UUID, slug: "energy", name_fr: "Énergie", name_ar: "الطاقة",
    description_fr: "Description.", description_ar: "وصف.", is_active: true,
  };
  const question = {
    id: UUID, category_id: UUID, statement_fr: "Affirmation.", statement_ar: "عبارة.",
    difficulty: "easy", is_published: true, categories: { slug: "energy", is_active: true },
  };
  const answer = { question_id: UUID, locale: "fr", is_true: true, explanation: "Explication." };
  const source = { id: UUID, question_id: UUID, title: "Chapter 6", organization: "IPCC", url: "https://www.ipcc.ch/" };

  test("lignes valides acceptées", () => {
    expect(CategoryRowSchema.safeParse(category).success).toBe(true);
    expect(QuestionRowSchema.safeParse(question).success).toBe(true);
    expect(AnswerRowSchema.safeParse(answer).success).toBe(true);
    expect(SourceRowSchema.safeParse(source).success).toBe(true);
  });

  const invalid: [string, () => boolean][] = [
    ["catégorie sans nom arabe", () => CategoryRowSchema.safeParse({ ...category, name_ar: "" }).success],
    ["slug qui n'est pas en kebab-case", () => CategoryRowSchema.safeParse({ ...category, slug: "Énergie" }).success],
    ["difficulté inconnue", () => QuestionRowSchema.safeParse({ ...question, difficulty: "extreme" }).success],
    ["question sans catégorie jointe", () => QuestionRowSchema.safeParse({ ...question, categories: null }).success],
    ["identifiant qui n'est pas un UUID", () => QuestionRowSchema.safeParse({ ...question, id: "42" }).success],
    ["réponse dans une langue non gérée", () => AnswerRowSchema.safeParse({ ...answer, locale: "en" }).success],
    ["réponse sans explication", () => AnswerRowSchema.safeParse({ ...answer, explanation: "  " }).success],
    ["verdict qui n'est pas un booléen", () => AnswerRowSchema.safeParse({ ...answer, is_true: "true" }).success],
    ["source non https", () => SourceRowSchema.safeParse({ ...source, url: "http://www.ipcc.ch/" }).success],
  ];
  for (const [label, parse] of invalid) {
    test(`ligne refusée : ${label}`, () => {
      expect(parse()).toBe(false);
    });
  }
});

test.describe("Quiz — lecture de la base Supabase (lecture seule)", () => {
  let client: SupabaseClient;

  test.beforeAll(() => {
    test.skip(!existsSync(path.join(process.cwd(), ".env.local")), "Pas de .env.local sur cette machine");
    loadEnvConfig(process.cwd(), false, { info: () => {}, error: () => {} });
    const env = parseSupabaseEnv({
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
    });
    client = createClient(env.url, env.publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  });

  test("catégories : lues et traduites", async () => {
    const [fr, ar] = await Promise.all([fetchQuizCategories(client, "fr"), fetchQuizCategories(client, "ar")]);
    test.info().annotations.push({ type: "catégories", description: String(fr.length) });
    expect(fr.length).toBeGreaterThan(0);
    expect(ar.map((c) => c.id)).toEqual(fr.map((c) => c.id));
    for (const category of ar) expect(category.name).toMatch(/\p{Script=Arabic}/u);
  });

  test("questions : publiées, traduites, et SANS réponse", async () => {
    const [fr, ar] = await Promise.all([fetchPublishedQuestions(client, "fr"), fetchPublishedQuestions(client, "ar")]);
    test.info().annotations.push({ type: "questions", description: String(fr.length) });
    expect(fr.length).toBeGreaterThan(0);
    expect(ar.map((q) => q.id)).toEqual(fr.map((q) => q.id));
    for (const question of ar) expect(question.statement).toMatch(/\p{Script=Arabic}/u);
    for (const question of fr) {
      expect(Object.keys(question).sort()).toEqual(["categoryId", "categorySlug", "difficulty", "id", "statement"]);
    }
  });

  test("réponses : une par question et par langue, même verdict en FR et en AR, avec source", async () => {
    const questions = await fetchPublishedQuestions(client, "fr");
    let sources = 0;
    for (const question of questions) {
      const [fr, ar] = await Promise.all([
        fetchQuestionAnswer(client, question.id, "fr"),
        fetchQuestionAnswer(client, question.id, "ar"),
      ]);
      expect(fr, question.id).not.toBeNull();
      expect(ar, question.id).not.toBeNull();
      expect(ar!.isTrue, question.id).toBe(fr!.isTrue);
      expect(ar!.explanation).toMatch(/\p{Script=Arabic}/u);
      expect(fr!.explanation).not.toMatch(/\p{Script=Arabic}/u);
      expect(fr!.sources.length, question.id).toBeGreaterThan(0);
      sources += fr!.sources.length;
    }
    test.info().annotations.push({ type: "réponses lues", description: String(questions.length * 2) });
    test.info().annotations.push({ type: "sources", description: String(sources) });
  });

  test("réponse : identifiant invalide ou inconnu → null", async () => {
    expect(await fetchQuestionAnswer(client, "pas-un-uuid", "fr")).toBeNull();
    expect(await fetchQuestionAnswer(client, "' OR 1=1 --", "fr")).toBeNull();
    expect(await fetchQuestionAnswer(client, "00000000-0000-4000-8000-000000000000", "fr")).toBeNull();
  });
});
