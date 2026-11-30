import type { Dictionary } from "@/lib/i18n/dictionaries/types";
import type { Difficulty } from "@/lib/quiz/schemas";

/**
 * Question telle qu'elle est ENVOYÉE AU NAVIGATEUR.
 *
 * Volontairement réduite à ce qui s'affiche avant la réponse : aucun champ
 * « verdict » ni « explication » n'existe dans ce type, ils ne peuvent donc
 * pas être transmis par erreur. La réponse n'arrive qu'après le choix, via la
 * Server Action (étape 6.4).
 */
export type QuizQuestionView = {
  id: string;
  statement: string;
  categoryName: string;
  difficulty: Difficulty;
};

/** Textes du quiz : dictionnaire `quiz` + étiquettes communes (verdict, sources). */
export type QuizLabels = Dictionary["quiz"] &
  Pick<Dictionary["common"], "verdictTrue" | "verdictFalse" | "source" | "sources" | "opensInNewTab">;
