import { expect, test } from "@playwright/test";

import { isMobile, LOCALES } from "./helpers";

/** Navigation : lien du quiz, ancres, boutons du hero, sélecteur de langue, lien d'évitement, pied de page. */
for (const { locale } of LOCALES) {
  test.describe(`Navigation /${locale}`, () => {
    test("liens d'en-tête vers les sections, visibles sous l'en-tête collant", async ({ page }, testInfo) => {
      test.skip(isMobile(testInfo), "Sur mobile, les liens sont dans le menu (testé à part)");
      await page.goto(`/${locale}`);
      const nav = page.locator("header nav").first();
      const links = nav.locator("a");
      await expect(links).toHaveCount(4);
      await expect(links.first()).toHaveAttribute("href", `/${locale}/quiz`);
      await expect(links.first()).toHaveText(locale === "fr" ? "Quiz" : "الاختبار");

      for (const id of ["how-it-works", "categories", "mission"]) {
        await nav.locator(`a[href="/${locale}#${id}"]`).click();
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        // Attendre la fin du défilement fluide, puis vérifier que la section n'est pas sous l'en-tête.
        await expect
          .poll(async () => {
            const headerBottom = await page.locator("header").evaluate((h) => h.getBoundingClientRect().bottom);
            const top = await page.locator(`#${id}`).evaluate((s) => s.getBoundingClientRect().top);
            return top >= headerBottom - 1 && top < headerBottom + 40;
          })
          .toBe(true);
      }
    });

    test("boutons du hero : quiz et « comment ça marche »", async ({ page }) => {
      await page.goto(`/${locale}`);
      const hero = page.locator("main > section").first();
      const [primary, secondary] = await hero.locator("a[data-slot=button]").all();
      await expect(primary).toHaveAttribute("href", `/${locale}/quiz`);
      await expect(secondary).toHaveAttribute("href", `/${locale}#how-it-works`);

      await primary.click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/quiz$`));
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("h1")).toHaveText(locale === "fr" ? "Le quiz du climat" : "اختبار المناخ");
    });

    test("lien « Quiz » de l'en-tête : mène au quiz dans la même langue", async ({ page }, testInfo) => {
      test.skip(isMobile(testInfo), "Sur mobile, les liens sont dans le menu (testé à part)");
      await page.goto(`/${locale}`);
      await page.locator(`header nav a[href="/${locale}/quiz"]`).click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/quiz$`));
      await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
      await expect(page.locator('[role="progressbar"]')).toBeVisible();
    });

    test("lien d'évitement : premier arrêt clavier, mène au contenu", async ({ page }) => {
      await page.goto(`/${locale}`);
      await page.keyboard.press("Tab");
      const skip = page.locator("a[href='#main-content']");
      await expect(skip).toBeFocused();
      await expect(skip).toBeVisible();
      await page.keyboard.press("Enter");
      await expect(page.locator("main#main-content")).toBeFocused();
    });

    test("pied de page : navigation (accueil, quiz, sections) et 4 sources scientifiques", async ({ page }) => {
      await page.goto(`/${locale}`);
      const footer = page.locator("footer");
      await expect(footer.locator("nav a")).toHaveCount(5);
      await expect(footer.locator(`nav a[href="/${locale}/quiz"]`)).toHaveCount(1);
      const sources = footer.locator("a[target=_blank]");
      await expect(sources).toHaveCount(4);
      const hrefs = await sources.evaluateAll((links) => links.map((a) => a.getAttribute("href")));
      expect(hrefs).toEqual([
        "https://www.ipcc.ch/",
        "https://science.nasa.gov/climate-change/",
        "https://climate.copernicus.eu/",
        "https://www.ademe.fr/",
      ]);
      for (const source of await sources.all()) {
        await expect(source).toHaveAttribute("rel", "noopener noreferrer");
      }
      await expect(footer).toContainText(String(new Date().getFullYear()));
    });
  });
}

test.describe("Sélecteur de langue", () => {
  test("FR → AR → FR sans rechargement complet, lang et dir mis à jour", async ({ page }) => {
    await page.goto("/fr");
    await page.evaluate(() => {
      (window as unknown as { __sameDocument: boolean }).__sameDocument = true;
    });
    const switcher = page.locator("header [hreflang]");
    await expect(page.locator("header [hreflang=fr]")).toHaveAttribute("aria-current", "true");

    await page.locator("header a[hreflang=ar]").click();
    await expect(page).toHaveURL(/\/ar$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("h1")).toHaveText("ميّز الصحيح من الخطأ في قضايا المناخ.");
    await expect(page.locator("header [hreflang=ar]")).toHaveAttribute("aria-current", "true");
    expect(await page.evaluate(() => (window as unknown as { __sameDocument?: boolean }).__sameDocument)).toBe(true);

    await page.locator("header a[hreflang=fr]").click();
    await expect(page).toHaveURL(/\/fr$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(switcher).toHaveCount(2);
  });

  test("conserve le chemin de la page courante", async ({ page }) => {
    await page.goto("/fr/page-inconnue");
    await expect(page.locator("header a[hreflang=ar]")).toHaveAttribute("href", "/ar/page-inconnue");
    await expect(page.locator("header a[hreflang=fr]")).toHaveAttribute("href", "/fr/page-inconnue");
  });

  test("nom accessible contenant le texte visible (« FR (Français) »)", async ({ page }) => {
    await page.goto("/ar");
    await expect(page.locator("header a[hreflang=fr]")).toHaveAccessibleName("FR (Français)");
    await expect(page.locator("header a[hreflang=ar]")).toHaveAccessibleName("AR (العربية)");
  });
});
