import { readFileSync } from "node:fs";
import path from "node:path";

import type { Page, Request, TestInfo } from "@playwright/test";

import type { Locale } from "../../src/lib/i18n/config";

/** Les deux langues du site, avec leur sens d'écriture attendu. */
export const LOCALES: { locale: Locale; dir: "ltr" | "rtl" }[] = [
  { locale: "fr", dir: "ltr" },
  { locale: "ar", dir: "rtl" },
];

/** Vrai pour le projet « mobile » (390 px), où la navigation passe dans un panneau. */
export function isMobile(testInfo: TestInfo): boolean {
  return testInfo.project.name === "mobile";
}

/** Vrai pour le projet « desktop » (1280 px). */
export function isDesktop(testInfo: TestInfo): boolean {
  return testInfo.project.name === "desktop";
}

/**
 * Fait défiler toute la page par paliers, pour déclencher les apparitions
 * au défilement (composant Reveal), puis revient en haut.
 */
export async function scrollThroughPage(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  });
}

/** Vrai si la page déborde horizontalement (barre de défilement horizontale). */
export async function hasHorizontalOverflow(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
}

/* -------------------------------------------------------------------------- */
/* Quiz                                                                       */
/* -------------------------------------------------------------------------- */

/** Vrai pour un appel de Server Action (requête POST portant l'en-tête `Next-Action`). */
export function isServerActionRequest(request: Request): boolean {
  return request.method() === "POST" && request.headers()["next-action"] !== undefined;
}

/**
 * Répond à la question affichée (bouton Vrai ou Faux), attend le retour du
 * serveur et indique si la réponse était juste (d'après le titre du retour).
 */
export async function answerQuestion(
  page: Page,
  choice: boolean,
  labels: { verdictTrue: string; verdictFalse: string; resultCorrect: string },
): Promise<boolean> {
  const group = page.locator('main [role="group"]');
  await group
    .getByRole("button", { name: choice ? labels.verdictTrue : labels.verdictFalse, exact: true })
    .click();
  const result = page.locator("main h3").first();
  await result.waitFor();
  return (await result.textContent())?.trim() === labels.resultCorrect;
}

/** Contenu de l'écran de fin du quiz (score, compteurs, message, récapitulatif). */
export async function readQuizSummary(page: Page) {
  return page.evaluate(() => {
    const recap = document.querySelector("#quiz-recap-title");
    const card = recap?.closest('[data-slot="card"]');
    const score = card?.querySelector("h2");
    return {
      score: score?.textContent?.trim() ?? null,
      scoreFocused: score !== null && score !== undefined && document.activeElement === score,
      message: score?.nextElementSibling?.textContent?.trim() ?? null,
      counts: [...(card?.querySelectorAll("ul > li") ?? [])].map((li) => li.textContent?.trim() ?? ""),
      recapItems: card?.querySelectorAll("ol > li").length ?? 0,
    };
  });
}

const axeSource = readFileSync(path.join(process.cwd(), "node_modules", "axe-core", "axe.min.js"), "utf8");

type AxeResult = { violations: { id: string; impact: string; nodes: { target: string[] }[] }[] };

/**
 * Audit axe-core (WCAG 2.2 A/AA + bonnes pratiques) de la page dans son état
 * actuel ; renvoie la liste des violations (vide = aucune).
 * axe-core est déjà dans node_modules : aucune dépendance ajoutée.
 */
export async function runAxe(page: Page): Promise<string[]> {
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (ctx: Document, opts: object) => Promise<AxeResult> } }).axe;
    return axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
    });
  });
  return result.violations.map(
    (v) => `${v.id} [${v.impact}] → ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
  );
}
