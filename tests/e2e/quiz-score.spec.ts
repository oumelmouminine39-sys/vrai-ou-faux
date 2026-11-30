import { expect, test } from "@playwright/test";

import { countResults, getScoreBand, upsertRecord, type QuizAnswerRecord } from "../../src/lib/quiz/score";

import { isDesktop } from "./helpers";

/** Score du quiz : seuils du message de fin, comptage, une réponse par question. */
test.beforeEach(({}, testInfo) => {
  test.skip(!isDesktop(testInfo), "Indépendant de la taille d'écran");
});

const record = (questionId: string, correct: boolean): QuizAnswerRecord => ({
  questionId,
  choice: true,
  correct,
  isTrue: correct,
});

test("message de fin selon le score (sur 6)", () => {
  const bands = [0, 1, 2, 3, 4, 5, 6].map((score) => getScoreBand(score, 6));
  expect(bands).toEqual(["low", "low", "low", "medium", "medium", "high", "high"]);
});

test("seuils proportionnels pour un autre nombre de questions", () => {
  expect(getScoreBand(8, 10)).toBe("high");
  expect(getScoreBand(5, 10)).toBe("medium");
  expect(getScoreBand(4, 10)).toBe("low");
  expect(getScoreBand(0, 0)).toBe("low");
});

test("bonnes et mauvaises réponses comptées", () => {
  expect(countResults([])).toEqual({ correct: 0, incorrect: 0 });
  expect(countResults([record("a", true), record("b", false), record("c", true)])).toEqual({ correct: 2, incorrect: 1 });
});

test("une seule réponse par question (nouvel essai après une erreur)", () => {
  let records: QuizAnswerRecord[] = [];
  records = upsertRecord(records, record("a", false));
  records = upsertRecord(records, record("b", true));
  records = upsertRecord(records, record("a", true));
  expect(records).toHaveLength(2);
  expect(countResults(records)).toEqual({ correct: 2, incorrect: 0 });
});
