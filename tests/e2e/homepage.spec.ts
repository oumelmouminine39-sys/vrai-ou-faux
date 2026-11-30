import { expect, test } from "@playwright/test";

import { hasHorizontalOverflow, isMobile, LOCALES, scrollThroughPage } from "./helpers";

/**
 * Contenu et mise en page de l'accueil, dans les deux langues et sur les
 * 3 tailles d'écran (bureau, tablette, mobile).
 */
for (const { locale, dir } of LOCALES) {
  test.describe(`Accueil /${locale}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/${locale}`);
    });

    test("structure : un seul h1 et 4 sections nommées", async ({ page }) => {
      await expect(page.locator("html")).toHaveAttribute("dir", dir);
      await expect(page.locator("h1")).toHaveCount(1);

      const main = page.locator("main#main-content");
      const sections = main.locator(":scope > section");
      await expect(sections).toHaveCount(4);
      for (const section of await sections.all()) {
        const labelledBy = await section.getAttribute("aria-labelledby");
        expect(labelledBy).toBeTruthy();
        await expect(page.locator(`[id="${labelledBy}"]`)).toHaveCount(1);
      }
      for (const id of ["how-it-works", "categories", "mission"]) {
        await expect(main.locator(`section#${id}`)).toHaveCount(1);
      }
    });

    test("hiérarchie des titres sans saut de niveau", async ({ page }) => {
      const levels = await page
        .locator("main")
        .locator("h1, h2, h3, h4, h5, h6")
        .evaluateAll((headings) => headings.map((h) => Number(h.tagName[1])));
      expect(levels[0]).toBe(1);
      for (let i = 1; i < levels.length; i++) {
        expect(levels[i] - levels[i - 1], `titre n°${i + 1}`).toBeLessThanOrEqual(1);
      }
    });

    test("contenu : 3 étapes, 6 catégories, 3 chiffres clés sourcés", async ({ page }) => {
      await expect(page.locator("#how-it-works ol > li")).toHaveCount(3);
      await expect(page.locator("#categories li")).toHaveCount(6);
      // Les catégories ne sont pas cliquables tant que les quiz n'existent pas.
      await expect(page.locator("#categories a")).toHaveCount(0);

      const stats = page.locator("#mission li");
      await expect(stats).toHaveCount(3);
      for (const stat of await stats.all()) {
        const source = stat.locator("a[target=_blank]");
        await expect(source).toHaveCount(1);
        await expect(source).toHaveAttribute("rel", "noopener noreferrer");
        await expect(source).toHaveAttribute("href", /^https:\/\//);
      }
    });

    test("carte d'affirmation du hero : verdict et sources", async ({ page }) => {
      const hero = page.locator("main > section").first();
      await expect(hero.locator("[data-slot=card]")).toHaveCount(1);
      await expect(hero.locator("[data-slot=badge]")).toHaveText(locale === "fr" ? "Faux" : "خطأ");
      await expect(hero.locator("a[target=_blank]")).toHaveCount(2);
    });

    test("chiffres : toujours occidentaux (1, 2, 3), jamais ١٢٣", async ({ page }) => {
      const text = await page.locator("body").innerText();
      expect(text).not.toMatch(/[٠-٩۰-۹]/);
      await expect(page.locator("#mission [dir=ltr]").first()).toContainText(
        locale === "fr" ? "+1,09" : "+1.09",
      );
    });

    test("traduction : aucun texte de l'autre langue", async ({ page }) => {
      // On ignore les éléments qui déclarent leur propre langue (ex. « Français » dans le sélecteur).
      const text = await page.evaluate(() => {
        const parts: string[] = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node: Node | null;
        while ((node = walker.nextNode())) {
          const parent = node.parentElement;
          if (!parent || parent.closest("script, style, svg, [lang]:not(html)")) continue;
          parts.push(node.textContent ?? "");
        }
        return parts.join(" ");
      });
      if (locale === "ar") {
        const allowed = new Set(["NASA", "IPCC", "C3S", "ADEME", "FR", "AR", "CO"]);
        const latinWords = (text.match(/[A-Za-zÀ-ÿ]{2,}/g) ?? []).filter((w) => !allowed.has(w));
        expect(latinWords).toEqual([]);
      } else {
        expect(text).not.toMatch(/[؀-ۿ]/);
      }
    });

    test("RTL/LTR : le texte du hero est au début de la ligne", async ({ page }, testInfo) => {
      test.skip(isMobile(testInfo), "Sur mobile, texte et visuel sont empilés");
      const hero = page.locator("main > section").first();
      const textBox = await hero.locator("h1").boundingBox();
      const cardBox = await hero.locator("[data-slot=card]").boundingBox();
      expect(textBox && cardBox).toBeTruthy();
      if (dir === "ltr") expect(textBox!.x).toBeLessThan(cardBox!.x);
      else expect(textBox!.x).toBeGreaterThan(cardBox!.x);

      // La flèche du bouton principal est retournée en arabe.
      const arrowScale = await hero
        .locator("a[data-slot=button] svg")
        .first()
        .evaluate((svg) => getComputedStyle(svg).scale);
      expect(arrowScale).toBe(dir === "rtl" ? "-1 1" : "none");
    });

    test("illustration du hero entièrement visible (non recouverte par la carte)", async ({ page }) => {
      // Attendre la mise en page définitive : polices chargées (le texte au-dessus
      // du visuel change de hauteur sur mobile) et animation d'entrée terminée.
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1200);

      // Mesurer l'illustration et la carte au MÊME instant (un seul appel),
      // pour qu'un éventuel déplacement ne fausse pas la comparaison.
      // L'illustration est le seul SVG du hero avec preserveAspectRatio (les icônes n'en ont pas).
      const gap = await page.locator("main > section").first().evaluate((hero) => {
        const art = hero.querySelector("svg[preserveAspectRatio]")!.getBoundingClientRect();
        const card = hero.querySelector("[data-slot=card]")!.getBoundingClientRect();
        return card.top - art.bottom;
      });
      // La carte commence là où l'illustration se termine (écart ≥ 0, tolérance d'arrondi 1 px).
      expect(gap).toBeGreaterThanOrEqual(-1);
    });

    test("aucun débordement horizontal", async ({ page }) => {
      await scrollThroughPage(page);
      expect(await hasHorizontalOverflow(page)).toBe(false);
    });

    test("capture pleine page (pour relecture visuelle)", async ({ page }, testInfo) => {
      await scrollThroughPage(page);
      await page.waitForTimeout(800);
      await testInfo.attach(`accueil-${locale}-${testInfo.project.name}`, {
        body: await page.screenshot({ fullPage: true }),
        contentType: "image/png",
      });
    });
  });
}
