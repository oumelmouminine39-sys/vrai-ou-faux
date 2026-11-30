/**
 * Score du quiz (logique pure, testable).
 *
 * Les réponses sont gardées dans le navigateur, pendant la partie seulement :
 * rien n'est enregistré ni envoyé au serveur (pas de compte, pas de base).
 * Chaque enregistrement provient d'une réponse déjà vérifiée par le serveur.
 */

/** Une réponse donnée par l'utilisateur, après vérification par le serveur. */
export type QuizAnswerRecord = {
  questionId: string;
  /** Choix de l'utilisateur : `true` = Vrai, `false` = Faux. */
  choice: boolean;
  correct: boolean;
  /** Verdict de l'affirmation (révélé après la réponse). */
  isTrue: boolean;
};

/** Niveau du message de fin : élevé, moyen ou faible. */
export type ScoreBand = "high" | "medium" | "low";

/**
 * Seuils proportionnels (valables quel que soit le nombre de questions) :
 * - « high »   : au moins 80 % de bonnes réponses (5 ou 6 sur 6) ;
 * - « medium » : au moins 50 % (3 ou 4 sur 6) ;
 * - « low »    : en dessous (0 à 2 sur 6).
 */
export function getScoreBand(correct: number, total: number): ScoreBand {
  if (total <= 0) return "low";
  const ratio = correct / total;
  if (ratio >= 0.8) return "high";
  if (ratio >= 0.5) return "medium";
  return "low";
}

/** Nombre de bonnes et de mauvaises réponses. */
export function countResults(records: readonly QuizAnswerRecord[]): { correct: number; incorrect: number } {
  const correct = records.filter((record) => record.correct).length;
  return { correct, incorrect: records.length - correct };
}

/**
 * Ajoute (ou remplace) la réponse d'une question : une seule réponse par
 * question, même si l'utilisateur a dû réessayer après une erreur réseau.
 */
export function upsertRecord(records: readonly QuizAnswerRecord[], record: QuizAnswerRecord): QuizAnswerRecord[] {
  return [...records.filter((existing) => existing.questionId !== record.questionId), record];
}
