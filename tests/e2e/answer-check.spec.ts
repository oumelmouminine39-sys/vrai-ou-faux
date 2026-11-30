import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { loadEnvConfig } from "@next/env";
import { expect, test } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { AnswerSubmissionSchema, checkAnswer, type AnswerReader } from "../../src/lib/quiz/answer-check";
import { fetchPublishedQuestions, fetchQuestionAnswer, QuizDataError } from "../../src/lib/quiz/fetch-quiz";
import type { QuizAnswer } from "../../src/lib/quiz/schemas";
import { parseSupabaseEnv } from "../../src/lib/supabase/env-schema";

import { isDesktop } from "./helpers";

/**
 * Vérification des réponses côté serveur (sans navigateur).
 *
 * 1. Validation des données envoyées à la Server Action.
 * 2. Logique de vérification, avec une FAUSSE lecture de la base.
 * 3. Requête envoyée à Supabase, interceptée par un faux réseau : on contrôle
 *    les filtres (question publiée, catégorie active) et la lecture seule.
 * 4. Vraie base, en LECTURE SEULE (ignoré sans `.env.local`).
 */
test.beforeEach(({}, testInfo) => {
  test.skip(!isDesktop(testInfo), "Indépendant de la taille d'écran");
});

const QUESTION_ID = "5ab67135-7e5e-42b6-ace3-a049309fc7d0";
const FAKE_URL = "https://abcdefghijklmnopqrst.supabase.co";
const FAKE_KEY = "sb_publishable_FAKEfakeFAKEfake_1234567890";

const fakeAnswer: QuizAnswer = {
  questionId: QUESTION_ID,
  isTrue: false,
  explanation: "Explication fictive.",
  sources: [{ title: "Chapter 6", organization: "IPCC", url: "https://www.ipcc.ch/" }],
};

/* -------------------------------------------------------------------------- */

test.describe("Réponse — validation des données reçues", () => {
  const valid = { questionId: QUESTION_ID, choice: true, locale: "fr" };

  test("soumission valide acceptée (identifiant mis en minuscules)", () => {
    expect(AnswerSubmissionSchema.safeParse(valid).success).toBe(true);
    expect(AnswerSubmissionSchema.parse({ ...valid, questionId: QUESTION_ID.toUpperCase(), locale: "ar" })).toEqual({
      questionId: QUESTION_ID,
      choice: true,
      locale: "ar",
    });
  });

  const invalid: Record<string, unknown> = {
    "rien (undefined)": undefined,
    null: null,
    "une chaîne": "vrai",
    "un tableau": [QUESTION_ID, true, "fr"],
    "objet vide": {},
    "identifiant manquant": { choice: true, locale: "fr" },
    "identifiant non UUID": { ...valid, questionId: "42" },
    "injection SQL": { ...valid, questionId: "' OR 1=1 --" },
    "choix en texte": { ...valid, choice: "true" },
    "choix numérique": { ...valid, choice: 1 },
    "choix absent": { questionId: QUESTION_ID, locale: "fr" },
    "langue non gérée": { ...valid, locale: "en" },
    "champ supplémentaire": { ...valid, isTrue: true },
  };
  for (const [label, input] of Object.entries(invalid)) {
    test(`soumission refusée : ${label}`, async () => {
      expect(AnswerSubmissionSchema.safeParse(input).success).toBe(false);
      let called = false;
      const result = await checkAnswer(input, async () => ((called = true), fakeAnswer));
      expect(result).toEqual({ ok: false, error: "invalid-input" });
      expect(called, "la base ne doit pas être lue").toBe(false);
    });
  }
});

/* -------------------------------------------------------------------------- */

test.describe("Réponse — logique de vérification", () => {
  const reader: AnswerReader = async (id) => (id === QUESTION_ID ? fakeAnswer : null);

  test("bon choix → correct, avec verdict, explication et sources", async () => {
    expect(await checkAnswer({ questionId: QUESTION_ID, choice: false, locale: "fr" }, reader)).toEqual({
      ok: true,
      correct: true,
      isTrue: false,
      explanation: "Explication fictive.",
      sources: fakeAnswer.sources,
    });
  });

  test("mauvais choix → incorrect, avec le vrai verdict", async () => {
    const result = await checkAnswer({ questionId: QUESTION_ID, choice: true, locale: "fr" }, reader);
    expect(result).toMatchObject({ ok: true, correct: false, isTrue: false });
  });

  test("question inconnue (ou non publiée, ou catégorie inactive) → not-found", async () => {
    const result = await checkAnswer({ questionId: "00000000-0000-4000-8000-000000000000", choice: true, locale: "fr" }, reader);
    expect(result).toEqual({ ok: false, error: "not-found" });
  });

  test("réponse d'une autre question → not-found", async () => {
    const result = await checkAnswer({ questionId: QUESTION_ID, choice: true, locale: "fr" }, async () => ({
      ...fakeAnswer,
      questionId: "00000000-0000-4000-8000-000000000000",
    }));
    expect(result).toEqual({ ok: false, error: "not-found" });
  });

  test("erreur de la base → code générique, aucun détail technique renvoyé", async () => {
    const secretDetail = 'relation "internal_table" does not exist — host db.internal:5432';
    const logged: unknown[] = [];
    const result = await checkAnswer(
      { questionId: QUESTION_ID, choice: true, locale: "fr" },
      async () => {
        throw new Error(secretDetail);
      },
      (error) => logged.push(error),
    );
    expect(result).toEqual({ ok: false, error: "unavailable" });
    expect(JSON.stringify(result)).not.toContain("internal");
    expect(logged).toHaveLength(1);
  });

  test("seuls les champs prévus des sources sont renvoyés", async () => {
    const result = await checkAnswer({ questionId: QUESTION_ID, choice: false, locale: "fr" }, async () => ({
      ...fakeAnswer,
      sources: [{ ...fakeAnswer.sources[0]!, internalNote: "ne pas envoyer" } as QuizAnswer["sources"][number]],
    }));
    expect(JSON.stringify(result)).not.toContain("internalNote");
  });
});

/* -------------------------------------------------------------------------- */

test.describe("Réponse — requête envoyée à Supabase (faux réseau)", () => {
  type Captured = { method: string; url: URL };

  function fakeClient(respond: () => Response): { client: SupabaseClient; requests: Captured[] } {
    const requests: Captured[] = [];
    const client = createClient(FAKE_URL, FAKE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: {
        fetch: async (input, init) => {
          requests.push({ method: (init?.method ?? "GET").toUpperCase(), url: new URL(String(input)) });
          return respond();
        },
      },
    });
    return { client, requests };
  }
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

  test("une seule requête GET, avec les filtres question publiée + catégorie active + langue", async () => {
    const { client, requests } = fakeClient(() => json([]));
    expect(await fetchQuestionAnswer(client, QUESTION_ID, "ar")).toBeNull();

    expect(requests).toHaveLength(1);
    const [{ method, url }] = requests as [Captured];
    expect(method).toBe("GET");
    expect(url.pathname).toBe("/rest/v1/questions");
    expect(url.searchParams.get("id")).toBe(`eq.${QUESTION_ID}`);
    expect(url.searchParams.get("is_published")).toBe("eq.true");
    expect(url.searchParams.get("categories.is_active")).toBe("eq.true");
    expect(url.searchParams.get("answers.locale")).toBe("eq.ar");
    expect(url.searchParams.get("select")).toContain("categories!inner(is_active)");
  });

  test("identifiant invalide → aucune requête envoyée", async () => {
    const { client, requests } = fakeClient(() => json([]));
    expect(await fetchQuestionAnswer(client, "' OR 1=1 --", "fr")).toBeNull();
    expect(requests).toHaveLength(0);
  });

  test("erreur Supabase → message générique, détail gardé dans `cause`", async () => {
    const { client } = fakeClient(() => json({ code: "42P01", message: 'relation "internal_table" does not exist' }, 500));
    const error = await fetchQuestionAnswer(client, QUESTION_ID, "fr").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(QuizDataError);
    expect((error as Error).message).not.toContain("internal_table");

    const result = await checkAnswer({ questionId: QUESTION_ID, choice: true, locale: "fr" }, (id, locale) =>
      fetchQuestionAnswer(client, id, locale),
    );
    expect(result).toEqual({ ok: false, error: "unavailable" });
  });

  test("question publiée sans réponse dans la langue → unavailable (donnée incohérente)", async () => {
    const { client } = fakeClient(() => json([{ id: QUESTION_ID, answers: [], sources: [] }]));
    const result = await checkAnswer({ questionId: QUESTION_ID, choice: true, locale: "fr" }, (id, locale) =>
      fetchQuestionAnswer(client, id, locale),
    );
    expect(result).toEqual({ ok: false, error: "unavailable" });
  });
});

/* -------------------------------------------------------------------------- */

test.describe("Réponse — code source", () => {
  test("la Server Action est marquée « use server »", () => {
    const source = readFileSync(path.join(process.cwd(), "src", "app", "[lang]", "quiz", "actions.ts"), "utf8");
    expect(source.trimStart().startsWith('"use server";')).toBe(true);
  });

  test("aucune écriture dans la base (insert, update, upsert, delete, rpc)", () => {
    const files = [
      ...readdirSync(path.join(process.cwd(), "src", "lib", "quiz")).map((f) => path.join("src", "lib", "quiz", f)),
      ...readdirSync(path.join(process.cwd(), "src", "lib", "supabase")).map((f) => path.join("src", "lib", "supabase", f)),
      path.join("src", "app", "[lang]", "quiz", "actions.ts"),
    ];
    for (const file of files) {
      const source = readFileSync(path.join(process.cwd(), file), "utf8");
      expect(source, file).not.toMatch(/\.(insert|update|upsert|delete|rpc)\s*\(/);
    }
  });
});

/* -------------------------------------------------------------------------- */

test.describe("Réponse — vraie base Supabase (lecture seule)", () => {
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

  test("chaque question publiée : le bon choix est correct, l'autre non, dans les deux langues", async () => {
    const reader: AnswerReader = (id, locale) => fetchQuestionAnswer(client, id, locale);
    const questions = await fetchPublishedQuestions(client, "fr");
    expect(questions.length).toBeGreaterThan(0);
    for (const question of questions) {
      for (const locale of ["fr", "ar"] as const) {
        const asTrue = await checkAnswer({ questionId: question.id, choice: true, locale }, reader);
        const asFalse = await checkAnswer({ questionId: question.id, choice: false, locale }, reader);
        expect(asTrue.ok && asFalse.ok, `${question.id} ${locale}`).toBe(true);
        if (asTrue.ok && asFalse.ok) {
          expect(asTrue.correct).toBe(asTrue.isTrue);
          expect(asFalse.correct).toBe(!asFalse.isTrue);
          expect(asTrue.explanation.length).toBeGreaterThan(0);
          expect(asTrue.sources.length).toBeGreaterThan(0);
        }
      }
    }
    test.info().annotations.push({ type: "questions vérifiées", description: String(questions.length) });
  });

  test("question inexistante → not-found", async () => {
    const result = await checkAnswer(
      { questionId: "00000000-0000-4000-8000-000000000000", choice: true, locale: "fr" },
      (id, locale) => fetchQuestionAnswer(client, id, locale),
    );
    expect(result).toEqual({ ok: false, error: "not-found" });
  });
});
