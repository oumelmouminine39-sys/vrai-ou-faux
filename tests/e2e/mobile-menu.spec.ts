import { expect, test } from "@playwright/test";

import { isMobile, LOCALES } from "./helpers";

/** Menu mobile (panneau latéral), uniquement sur le projet « mobile ». */
test.beforeEach(({}, testInfo) => {
  test.skip(!isMobile(testInfo), "Le menu mobile n'existe que sous 768 px");
});

for (const { locale, dir } of LOCALES) {
  test.describe(`Menu mobile /${locale}`, () => {
    test("liens masqués dans l'en-tête, bouton de menu de 44 px", async ({ page }) => {
      await page.goto(`/${locale}`);
      await expect(page.locator("header nav").first()).toBeHidden();
      const button = page.locator("header button[aria-haspopup=dialog]");
      await expect(button).toBeVisible();
      await expect(button).toHaveAccessibleName(locale === "fr" ? "Ouvrir le menu" : "فتح القائمة");
      const box = await button.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
    });

    test("s'ouvre du côté « fin de ligne », piège le focus, se ferme avec Échap", async ({ page }) => {
      await page.goto(`/${locale}`);
      const button = page.locator("header button[aria-haspopup=dialog]");
      await button.focus();
      await page.keyboard.press("Enter");

      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAttribute("data-side", dir === "rtl" ? "left" : "right");
      await expect(dialog.locator("nav a")).toHaveCount(4);
      // Bouton de fermeture (×) : recherché par son rôle et son nom traduit
      // (les liens du menu portent aussi data-slot="sheet-close", car ils ferment le panneau).
      await expect(dialog.getByRole("button", { name: locale === "fr" ? "Fermer" : "إغلاق" })).toBeVisible();

      // Le panneau est collé au bon bord de l'écran.
      const box = await dialog.boundingBox();
      const viewport = page.viewportSize()!;
      if (dir === "rtl") expect(box!.x).toBeLessThanOrEqual(1);
      else expect(box!.x + box!.width).toBeGreaterThanOrEqual(viewport.width - 1);

      // Le focus reste dans le panneau.
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press("Tab");
        expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
      }

      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(button).toBeFocused();
    });

    test("choisir un lien ferme le panneau et mène à la section", async ({ page }) => {
      await page.goto(`/${locale}`);
      await page.locator("header button[aria-haspopup=dialog]").click();
      const dialog = page.getByRole("dialog");
      await dialog.locator(`a[href="/${locale}#mission"]`).click();
      await expect(dialog).toBeHidden();
      await expect(page).toHaveURL(/#mission$/);
      await expect(page.locator("#mission h2")).toBeInViewport();
    });

    test("lien « Quiz » du menu : ferme le panneau et ouvre le quiz", async ({ page }) => {
      await page.goto(`/${locale}`);
      await page.locator("header button[aria-haspopup=dialog]").click();
      const dialog = page.getByRole("dialog");
      await dialog.locator(`a[href="/${locale}/quiz"]`).click();
      await expect(dialog).toBeHidden();
      await expect(page).toHaveURL(new RegExp(`/${locale}/quiz$`));
      await expect(page.locator("html")).toHaveAttribute("dir", dir);
      await expect(page.locator('[role="progressbar"]')).toBeVisible();
    });
  });
}
