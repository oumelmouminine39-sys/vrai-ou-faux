import { categories } from "./categories";
import { keyStats } from "./key-stats";
import { organizations } from "./organizations";
import { ContentSchema, type CategoryId, type Statement } from "./schemas";
import { heroStatementId, statements } from "./statements";

/**
 * Point d'entrée unique du contenu éditorial.
 *
 * Tout le contenu est validé par Zod AU CHARGEMENT de ce module : si une
 * affirmation n'a pas de source complète, si une traduction manque, si un
 * identifiant est en double ou si la typographie est incorrecte, le serveur
 * (et donc le build) échoue avec un message explicite au lieu d'afficher un
 * contenu invalide.
 *
 * Les pages doivent importer le contenu depuis ce fichier, jamais directement
 * depuis les fichiers de données.
 */
const content = ContentSchema.parse({
  categories,
  statements,
  keyStats,
  organizations,
  heroStatementId,
});

export const allCategories = content.categories;
export const allKeyStats = content.keyStats;
export const allOrganizations = content.organizations;

/** Seules les affirmations vérifiées sont publiables. */
export const publishedStatements: Statement[] = content.statements.filter(
  (statement) => statement.review.status === "verified",
);

/** Affirmations publiées d'une catégorie. */
export function getStatementsByCategory(categoryId: CategoryId): Statement[] {
  return publishedStatements.filter(
    (statement) => statement.categoryId === categoryId,
  );
}

/** Affirmation d'exemple du hero (son existence et sa vérification sont contrôlées par le schéma). */
export const heroStatement: Statement = getHeroStatement();

function getHeroStatement(): Statement {
  const statement = content.statements.find(
    (candidate) => candidate.id === content.heroStatementId,
  );
  if (!statement) {
    throw new Error(`Affirmation du hero introuvable : ${content.heroStatementId}`);
  }
  return statement;
}

export type {
  Category,
  CategoryId,
  KeyStat,
  LocalizedText,
  Organization,
  Source,
  Statement,
} from "./schemas";
