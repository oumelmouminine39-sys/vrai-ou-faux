import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { loadEnvConfig } from "@next/env";
import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

import ar from "../../src/lib/i18n/dictionaries/ar";
import fr from "../../src/lib/i18n/dictionaries/fr";
import { interpolate } from "../../src/lib/i18n/interpolate";
import { fetchPublishedQuestions, fetchQuestionAnswer } from "../../src/lib/quiz/fetch-quiz";
import { getScoreBand } from "../../src/lib/quiz/score";
import { parseSupabaseEnv } from "../../src/lib/supabase/env-schema";

import {
  answerQuestion,
  hasHorizontalOverflow,
  isDesktop,
  isMobile,
  isServerActionRequest,
  LOCALES,
  readQuizSummary,
  runAxe,
} from "./helpers";

/**
 * Page du quiz (/fr/quiz, /ar/quiz), de bout en bout, dans un vrai navigateur.
 *
 * La page lit la vraie base Supabase (LECTURE SEULE) : ces tests sont ignorés
 * s'il n'y a pas de `.env.local`. Aucune bonne réponse n'est écrite ici : le
 * test apprend si chaque réponse était juste grâce au retour affiché, pour
 * rester valable si les questions changent.
 */
const HAS_ENV = existsSync(path.join(process.cwd(), ".env.local"));

test.beforeEach(() => {
  test.skip(!HAS_ENV, "Pas de .env.local sur cette machine");
});

const DICTIONARIES = { fr, ar };

/** Textes de la page du quiz dans une langue (quiz + libellés communs). */
function labelsFor(locale: "fr" | "ar") {
  const dictionary = DICTIONARIES[locale];
  return { ...dictionary.quiz, ...dictionary.common };
}

/** Nombre de questions, lu sur la barre de progression (aucune valeur codée en dur). */
async function readTotal(page: Page): Promise<number> {
  const total = Number(await page.getByRole("progressbar").getAttribute("aria-valuemax"));
  expect(total).toBeGreaterThan(0);
  return total;
}

function progressText(locale: "fr" | "ar", current: number, total: number): string {
  return interpolate(labelsFor(locale).progress, { current: String(current), total: String(total) });
}

/** Compte les appels de Server Action envoyés par la page. */
function countActionRequests(page: Page): { count: number } {
  const counter = { count: 0 };
  page.on("request", (request) => {
    if (isServerActionRequest(request)) counter.count++;
  });
  return counter;
}

/** Les boutons Vrai / Faux sont cliquables (ni désactivés, ni en attente). */
async function expectAnswerButtonsUsable(page: Page) {
  const buttons = page.locator('main [role="group"] button');
  await expect(buttons).toHaveCount(2);
  for (const button of await buttons.all()) {
    await expect(button).toBeEnabled();
    await expect(button).not.toHaveAttribute("aria-disabled", "true");
  }
}

/** Joue toute la partie avec `choose(i)` ; renvoie la justesse de chaque réponse. */
async function playGame(page: Page, locale: "fr" | "ar", total: number, choose: (index: number) => boolean) {
  const labels = labelsFor(locale);
  const correctness: boolean[] = [];
  for (let i = 0; i < total; i++) {
    correctness.push(await answerQuestion(page, choose(i), labels));
    const isLast = i === total - 1;
    // Pas d'écran de fin avant la dernière réponse.
    await expect(page.locator("#quiz-recap-title")).toHaveCount(0);
    await expect(page.getByRole("button", { name: labels.seeResults })).toHaveCount(isLast ? 1 : 0);
    await page.getByRole("button", { name: isLast ? labels.seeResults : labels.next }).click();
  }
  return correctness;
}

/** Vérifie l'écran de fin pour un score donné. */
async function expectSummary(page: Page, locale: "fr" | "ar", score: number, total: number) {
  const { summary } = labelsFor(locale);
  await expect(page.locator("#quiz-recap-title")).toHaveText(summary.recapTitle);
  const read = await readQuizSummary(page);
  expect(read).toEqual({
    score: interpolate(summary.score, { score: String(score), total: String(total) }),
    scoreFocused: true,
    message: summary.messages[getScoreBand(score, total)],
    counts: [
      interpolate(summary.correctCount, { count: String(score) }),
      interpolate(summary.incorrectCount, { count: String(total - score) }),
    ],
    recapItems: total,
  });
  // Plus de barre de progression ni de boutons Vrai / Faux.
  await expect(page.getByRole("progressbar")).toHaveCount(0);
  await expect(page.locator('main [role="group"]')).toHaveCount(0);
}

for (const { locale, dir } of LOCALES) {
  const labels = labelsFor(locale);

  test.describe(`Quiz /${locale}`, () => {
    test("affichage : titre, progression, affirmation et boutons, sans retour", async ({ page }) => {
      await page.goto(`/${locale}/quiz`);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("html")).toHaveAttribute("dir", dir);
      await expect(page.locator("h1")).toHaveText(labels.title);

      const total = await readTotal(page);
      await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuetext", progressText(locale, 1, total));
      await expect(page.locator("h2#quiz-statement")).toBeVisible();
      await expectAnswerButtonsUsable(page);
      await expect(page.locator("main h3")).toHaveCount(0);
      expect(await hasHorizontalOverflow(page)).toBe(false);
    });

    test.describe("desktop", () => {
      test.beforeEach(({}, testInfo) => {
        test.skip(!isDesktop(testInfo), "Logique indépendante de la taille d'écran (testée sur desktop)");
      });

      test("sécurité : aucune explication dans le HTML, les données serveur ni le JavaScript", async ({ request }) => {
        loadEnvConfig(process.cwd(), false, { info: () => {}, error: () => {} });
        const env = parseSupabaseEnv({
          SUPABASE_URL: process.env.SUPABASE_URL,
          SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
        });
        const client = createClient(env.url, env.publishableKey, {
          auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        });

        const html = await (await request.get(`/${locale}/quiz`)).text();
        const rscResponse = await request.get(`/${locale}/quiz?_rsc=e2e`, { headers: { RSC: "1" } });
        expect(rscResponse.headers()["content-type"]).toContain("text/x-component");
        const rsc = await rscResponse.text();
        const js = readJavaScriptBundles();

        const questions = await fetchPublishedQuestions(client, locale);
        expect(questions.length).toBeGreaterThan(0);
        for (const question of questions) {
          // Témoin : l'affirmation, elle, est bien dans la page (la méthode de recherche fonctionne).
          const statement = searchableFragment(question.statement);
          expect(html).toContain(statement);
          expect(rsc).toContain(statement);

          const answer = await fetchQuestionAnswer(client, question.id, locale);
          expect(answer).not.toBeNull();
          const explanation = searchableFragment(answer!.explanation);
          for (const [where, content] of [["HTML", html], ["RSC", rsc], ["JS", js]] as const) {
            expect(content, `explication trouvée dans ${where}`).not.toContain(explanation);
            expect(content.toLowerCase(), `explication échappée trouvée dans ${where}`).not.toContain(
              escapeNonAscii(explanation).toLowerCase(),
            );
          }
        }

        for (const content of [html, rsc, js]) {
          expect(content).not.toContain(new URL(env.url).host);
          expect(content).not.toContain(env.publishableKey);
        }
      });

      test("répondre : un seul envoi, attente visible, puis retour complet et focus", async ({ page }) => {
        const actions = countActionRequests(page);
        // Retient la requête de vérification le temps d'observer l'état d'attente.
        let release: () => void = () => {};
        const gate = new Promise<void>((resolve) => {
          release = resolve;
        });
        await page.route(/\/quiz(\?.*)?$/, async (route) => {
          if (isServerActionRequest(route.request())) await gate;
          await route.continue();
        });
        await page.goto(`/${locale}/quiz`);

        const group = page.locator('main [role="group"]');
        await group.getByRole("button", { name: labels.verdictTrue, exact: true }).dblclick();

        // Attente : texte « Vérification… », boutons en aria-disabled (le focus reste), zone occupée.
        await expect(group.getByText(labels.checking)).toBeVisible();
        for (const button of await group.locator("button").all()) {
          await expect(button).toHaveAttribute("aria-disabled", "true");
        }
        await expect(page.locator('main [aria-busy="true"]')).toHaveCount(1);
        release();

        // Retour : résultat (focus), verdict, explication, source.
        const result = page.locator("main h3");
        await expect(result).toHaveText(new RegExp(`^(${labels.resultCorrect}|${labels.resultIncorrect})$`));
        await expect(result).toBeFocused();
        await expect(page.getByText(labels.verdictIntro)).toBeVisible();
        await expect(page.locator("main h4")).toHaveText(labels.explanation);
        expect(((await page.locator("main h4 + p").textContent()) ?? "").trim().length).toBeGreaterThan(20);
        const sources = page.locator("main a[target=_blank]");
        expect(await sources.count()).toBeGreaterThan(0);
        for (const source of await sources.all()) {
          await expect(source).toHaveAttribute("rel", "noopener noreferrer");
          await expect(source).toHaveAttribute("href", /^https:\/\//);
        }

        // Boutons désactivés, choix indiqué ; un double clic = UN seul envoi.
        for (const button of await group.locator("button").all()) await expect(button).toBeDisabled();
        await expect(group.locator("button").first()).toContainText(labels.yourChoice);
        await page.waitForTimeout(500);
        expect(actions.count).toBe(1);
      });

      test("erreur réseau : message, boutons de nouveau utilisables, nouvel essai réussi", async ({ page }) => {
        let blocked = 0;
        await page.route(/\/quiz(\?.*)?$/, async (route) => {
          if (isServerActionRequest(route.request()) && blocked === 0) {
            blocked++;
            await route.abort("failed");
          } else {
            await route.continue();
          }
        });
        await page.goto(`/${locale}/quiz`);

        await page.locator('main [role="group"]').getByRole("button", { name: labels.verdictTrue, exact: true }).click();
        await expect(page.locator('main p[role="alert"]')).toHaveText(labels.checkError);
        await expect(page.locator("main h3")).toHaveCount(0);
        await expectAnswerButtonsUsable(page);

        await answerQuestion(page, true, labels);
        await expect(page.locator('main p[role="alert"]')).toHaveCount(0);
        expect(blocked).toBe(1);
      });

      test("question suivante : progression, focus sur l'affirmation, retour effacé", async ({ page }) => {
        await page.goto(`/${locale}/quiz`);
        const total = await readTotal(page);
        test.skip(total < 2, "Une seule question");
        const firstStatement = await page.locator("h2#quiz-statement").textContent();

        await answerQuestion(page, true, labels);
        await page.getByRole("button", { name: labels.next }).click();

        await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuetext", progressText(locale, 2, total));
        await expect(page.locator("h2#quiz-statement")).toBeFocused();
        await expect(page.locator("h2#quiz-statement")).not.toHaveText(firstStatement ?? "");
        await expect(page.locator("main h3")).toHaveCount(0);
        await expectAnswerButtonsUsable(page);
      });

      test("partie complète : écran de fin seulement à la fin, score, message, récapitulatif", async ({ page }) => {
        test.setTimeout(120_000);
        const actions = countActionRequests(page);
        await page.goto(`/${locale}/quiz`);
        const total = await readTotal(page);

        const correctness = await playGame(page, locale, total, () => true);
        const score = correctness.filter(Boolean).length;
        await expectSummary(page, locale, score, total);
        await expect(page.getByRole("link", { name: labels.summary.backHome })).toHaveAttribute("href", `/${locale}`);
        expect(actions.count).toBe(total);
      });

      test("recommencer : question 1, réponses effacées, nouvelle partie indépendante", async ({ page }) => {
        test.setTimeout(150_000);
        const actions = countActionRequests(page);
        await page.goto(`/${locale}/quiz`);
        const total = await readTotal(page);

        const first = (await playGame(page, locale, total, () => true)).filter(Boolean).length;
        await expectSummary(page, locale, first, total);

        await page.getByRole("button", { name: labels.summary.restart }).click();
        await expect(page.locator("h2#quiz-statement")).toBeFocused();
        await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuetext", progressText(locale, 1, total));
        await expect(page.locator("#quiz-recap-title")).toHaveCount(0);
        await expect(page.locator("main h3")).toHaveCount(0);
        await expectAnswerButtonsUsable(page);

        // Réponses inverses : chaque réponse change de justesse, donc score = total − premier score.
        const second = (await playGame(page, locale, total, () => false)).filter(Boolean).length;
        expect(second).toBe(total - first);
        await expectSummary(page, locale, second, total);
        expect(actions.count).toBe(2 * total);
      });
    });

    test("sans JavaScript : message présent dans le HTML du serveur (<noscript>)", async ({ request }, testInfo) => {
      // Vérifié dans le HTML et non à l'écran : avec JavaScript coupé par
      // Playwright, Chromium n'affiche pas le contenu des balises <noscript>.
      test.skip(!isDesktop(testInfo), "Indépendant de la taille d'écran");
      const html = await (await request.get(`/${locale}/quiz`)).text();
      const noscript = html.match(/<noscript>([\s\S]*?)<\/noscript>/);
      expect(noscript?.[1]).toContain(labels.noScript);
    });

    test("mobile, animations réduites : sens d'écriture, pas de débordement, écran de fin", async ({ page }, testInfo) => {
      test.skip(!isMobile(testInfo), "Vérification propre au mobile");
      test.setTimeout(120_000);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/${locale}/quiz`);
      await expect(page.locator("html")).toHaveAttribute("dir", dir);
      const total = await readTotal(page);

      const card = page.locator("main [data-slot=card]").first();
      expect(await card.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");

      const correctness = [await answerQuestion(page, true, labels)];
      const panel = page.locator("main h3").locator("..");
      expect(await panel.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
      expect(await hasHorizontalOverflow(page)).toBe(false);
      await page.getByRole("button", { name: total === 1 ? labels.seeResults : labels.next }).click();

      for (let i = 1; i < total; i++) {
        correctness.push(await answerQuestion(page, i % 2 === 0, labels));
        await page.getByRole("button", { name: i === total - 1 ? labels.seeResults : labels.next }).click();
      }
      await expectSummary(page, locale, correctness.filter(Boolean).length, total);
      expect(await hasHorizontalOverflow(page)).toBe(false);
    });

    test("accessibilité (axe-core) : question, retour et écran de fin", async ({ page }, testInfo) => {
      test.skip(!isDesktop(testInfo) && !isMobile(testInfo), "Desktop et mobile");
      test.setTimeout(120_000);
      await page.goto(`/${locale}/quiz`);
      const total = await readTotal(page);
      expect(await runAxe(page), "question").toEqual([]);

      await answerQuestion(page, true, labels);
      await page.waitForTimeout(300); // fin de l'apparition du retour
      expect(await runAxe(page), "retour").toEqual([]);

      await page.getByRole("button", { name: total === 1 ? labels.seeResults : labels.next }).click();
      for (let i = 1; i < total; i++) {
        await answerQuestion(page, true, labels);
        await page.getByRole("button", { name: i === total - 1 ? labels.seeResults : labels.next }).click();
      }
      await expect(page.locator("#quiz-recap-title")).toBeVisible();
      await page.waitForTimeout(300);
      expect(await runAxe(page), "écran de fin").toEqual([]);
    });
  });
}

/* -------------------------------------------------------------------------- */
/* Outils de recherche de texte (test de sécurité)                            */
/* -------------------------------------------------------------------------- */

/**
 * Plus long morceau du texte sans caractère que HTML ou JSON échapperait
 * (& < > " ' \ et retours à la ligne) : il apparaîtrait tel quel s'il était envoyé.
 */
function searchableFragment(text: string): string {
  const fragment = text
    .split(/[&<>"'\\\n]/)
    .map((part) => part.trim())
    .sort((a, b) => b.length - a.length)[0];
  expect(fragment.length, `fragment trop court pour « ${text.slice(0, 40)}… »`).toBeGreaterThanOrEqual(15);
  return fragment;
}

/** Forme « \uXXXX » des caractères non ASCII (écriture possible dans un fichier JavaScript minifié). */
function escapeNonAscii(text: string): string {
  return text.replace(/[^\x20-\x7e]/g, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`);
}

/** Contenu de tous les fichiers JavaScript envoyés au navigateur (dossier `.next/static`). */
function readJavaScriptBundles(): string {
  const root = path.join(process.cwd(), ".next", "static");
  const contents: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith(".js")) contents.push(readFileSync(full, "utf8"));
    }
  };
  walk(root);
  expect(contents.length).toBeGreaterThan(0);
  return contents.join("\n");
}
