import { expect, test } from "@playwright/test";

import {
  allCategories,
  allKeyStats,
  allOrganizations,
  heroStatement,
  publishedStatements,
} from "../../src/lib/content";
import { LocalizedTextSchema } from "../../src/lib/content/schemas";
import { isDesktop } from "./helpers";

/**
 * Contenu scientifique (sans navigateur).
 * Importer `src/lib/content` exécute la validation Zod : si une source manque
 * ou si une traduction est absente, ce fichier échoue dès son chargement.
 */
test.beforeEach(({}, testInfo) => {
  test.skip(!isDesktop(testInfo), "Indépendant de la taille d'écran");
});

test("le contenu validé contient les éléments attendus", () => {
  expect(allCategories).toHaveLength(6);
  expect(publishedStatements).toHaveLength(5);
  expect(allKeyStats).toHaveLength(3);
  expect(allOrganizations.length).toBeGreaterThanOrEqual(4);
  expect(heroStatement.id).toBe("cold-winter-disproves-warming");
});

test("chaque affirmation publiée est vérifiée et sourcée (section + citation)", () => {
  for (const statement of publishedStatements) {
    expect(statement.review.status, statement.id).toBe("verified");
    expect(statement.sources.length, statement.id).toBeGreaterThan(0);
    for (const source of statement.sources) {
      expect(source.url, statement.id).toMatch(/^https:\/\//);
      expect(source.section.length, statement.id).toBeGreaterThan(0);
      expect(source.quote.length, statement.id).toBeGreaterThanOrEqual(20);
    }
  }
});

test("les chiffres clés n'ont pas été modifiés", () => {
  expect(allKeyStats.map((stat) => stat.value)).toEqual([1.09, 20, 410]);
});

test("la validation refuse une plage « nombre-nombre » en arabe", () => {
  const result = LocalizedTextSchema.safeParse({ fr: "Entre 1850-1900.", ar: "بين 1850-1900" });
  expect(result.success).toBe(false);
});
