import { readFileSync } from "node:fs";
import path from "node:path";

import { expect, test } from "@playwright/test";

import { isDesktop, LOCALES, scrollThroughPage } from "./helpers";

/**
 * Accessibilité et animations.
 *
 * Audit axe-core : la bibliothèque est déjà présente dans node_modules (installée
 * avec les règles d'accessibilité d'ESLint) ; elle est injectée dans la page,
 * sans dépendance supplémentaire.
 */
const axeSource = readFileSync(
  path.join(process.cwd(), "node_modules", "axe-core", "axe.min.js"),
  "utf8",
);

type AxeResult = { violations: { id: string; impact: string; nodes: { target: string[] }[] }[] };

for (const { locale } of LOCALES) {
  test.describe(`Accessibilité /${locale}`, () => {
    test("audit axe-core (WCAG 2.2 A/AA + bonnes pratiques) : aucune violation", async ({ page }) => {
      await page.goto(`/${locale}`);
      await scrollThroughPage(page);
      await page.waitForTimeout(900);
      await page.addScriptTag({ content: axeSource });
      const result = await page.evaluate(async () => {
        const axe = (window as unknown as { axe: { run: (ctx: Document, opts: object) => Promise<AxeResult> } }).axe;
        return axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
        });
      });
      const violations = result.violations.map((v) => `${v.id} [${v.impact}] → ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
      expect(violations).toEqual([]);
    });

    test("chaque arrêt clavier a un indicateur de focus visible", async ({ page }) => {
      await page.goto(`/${locale}`);
      const withoutIndicator: string[] = [];
      let stops = 0;
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press("Tab");
        await page.waitForTimeout(220); // fin de la transition de couleur du contour
        const state = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          const style = getComputedStyle(el);
          const outline = style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2;
          const ring = style.boxShadow !== "none";
          return { label: (el.getAttribute("aria-label") ?? el.textContent ?? el.tagName).trim().slice(0, 30), visible: outline || ring };
        });
        if (!state) break;
        stops++;
        if (!state.visible) withoutIndicator.push(state.label);
      }
      expect(stops).toBeGreaterThan(10);
      expect(withoutIndicator).toEqual([]);
    });
  });
}

test.describe("Animations", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(!isDesktop(testInfo), "Comportement identique sur toutes les tailles");
  });

  test("le hero s'anime, puis tout est visible", async ({ page }) => {
    await page.goto("/fr");
    const animated = page.locator(".hero-rise");
    await expect(animated).toHaveCount(5);
    expect(await animated.first().evaluate((el) => getComputedStyle(el).animationName)).toBe("rise");
    await expect.poll(() => animated.evaluateAll((els) => els.every((el) => getComputedStyle(el).opacity === "1"))).toBe(true);
  });

  test("les sections apparaissent au défilement et restent visibles", async ({ page }) => {
    await page.goto("/fr");
    // Reveal masque les blocs sous l'écran APRÈS l'hydratation de React, qui peut
    // survenir juste après l'événement « load » : on attend donc ce moment
    // (avant, le contenu est simplement visible — comportement voulu).
    await expect
      .poll(() => page.locator('.reveal[data-reveal="hidden"]').count())
      .toBeGreaterThan(0);
    await scrollThroughPage(page);
    await expect(page.locator('.reveal[data-reveal="hidden"]')).toHaveCount(0);
    await expect
      .poll(() => page.locator(".reveal").evaluateAll((els) => els.every((el) => getComputedStyle(el).opacity === "1")))
      .toBe(true);
  });

  test("la bordure de l'en-tête n'apparaît qu'au défilement", async ({ page }) => {
    await page.goto("/fr");
    const border = () => page.locator("header").evaluate((h) => getComputedStyle(h).borderBottomColor);
    expect(await border()).toBe("rgba(0, 0, 0, 0)");
    await page.mouse.wheel(0, 400);
    await expect.poll(border).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("mouvement réduit : aucune animation, rien de masqué, défilement instantané", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr");
    expect(await page.locator(".hero-rise").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    expect(await page.locator("h1").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
    await page.waitForTimeout(500);
    await expect(page.locator('.reveal[data-reveal="hidden"]')).toHaveCount(0);
  });
});
