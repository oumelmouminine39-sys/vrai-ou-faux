"use server";

import { checkAnswer, type CheckAnswerResult } from "@/lib/quiz/answer-check";
import { getQuestionAnswer, QuizDataError } from "@/lib/quiz/queries";

/**
 * Server Action : vérifie la réponse choisie (Vrai / Faux) à une question.
 *
 * Une Server Action est une adresse publique : n'importe qui peut l'appeler
 * avec n'importe quelles données. D'où :
 * - validation Zod stricte de l'entrée (identifiant UUID, choix booléen,
 *   langue fr/ar ; aucun champ supplémentaire) — voir `answer-check.ts` ;
 * - lecture SEULE : la réponse n'est lue que pour une question existante,
 *   publiée et appartenant à une catégorie active (filtres de
 *   `fetchQuestionAnswer`), et rien n'est jamais écrit dans la base ;
 * - le navigateur ne reçoit qu'un code d'erreur générique ; le détail
 *   technique est seulement journalisé sur le serveur.
 *
 * @param input Données envoyées par le navigateur : { questionId, choice, locale }.
 */
export async function checkAnswerAction(input: unknown): Promise<CheckAnswerResult> {
  return checkAnswer(input, getQuestionAnswer, (error) => {
    // Journal serveur uniquement : nom de l'erreur, sans les données de la requête.
    const kind = error instanceof QuizDataError ? error.message : "Erreur inattendue";
    console.error(`[quiz] Vérification d'une réponse impossible : ${kind}`);
  });
}
