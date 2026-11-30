import { expect, test } from "@playwright/test";

import { isDesktop, LOCALES } from "./helpers";

/**
 * Routage et rendu serveur.
 * Ces tests ne dépendent pas de la taille d'écran : ils tournent une seule
 * fois (projet « desktop »).
 */
test.beforeEach(({}, testInfo) => {
  test.skip(!isDesktop(testInfo), "Indépendant de la taille d'écran");
});

for (const { locale, dir } of LOCALES) {
  test(`/${locale} : lang et dir sont écrits dans le HTML serveur (sans JavaScript)`, async ({ request }) => {
    const response = await request.get(`/${locale}`);
    expect(response.status()).toBe(200);

    const html = await response.text();
    expect(html).toMatch(new RegExp(`<html[^>]*lang="${locale}"`));
    expect(html).toMatch(new RegExp(`<html[^>]*dir="${dir}"`));
    // Aucun contenu masqué dans le HTML : tout s'affiche même sans JavaScript.
    expect(html).not.toContain("data-reveal");
  });
}

test("/ redirige vers /fr (langue par défaut)", async ({ request }) => {
  const response = await request.get("/", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers()["location"]).toMatch(/\/fr$/);
});

test("une URL sans langue garde son chemin et ses paramètres", async ({ request }) => {
  const response = await request.get("/quiz?x=1", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers()["location"]).toMatch(/\/fr\/quiz\?x=1$/);
});

test("une page inconnue renvoie une 404", async ({ request }) => {
  for (const path of ["/fr/page-inconnue", "/ar/page-inconnue", "/en"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
  }
});

test("le titre de la page est traduit", async ({ page }) => {
  await page.goto("/fr");
  await expect(page).toHaveTitle("Vrai ou Faux ?");
  await page.goto("/ar");
  await expect(page).toHaveTitle("صح أم خطأ؟");
});

test("les polices sont servies localement (aucune requête vers Google Fonts)", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (request) => {
    if (/fonts\.(googleapis|gstatic)\.com/.test(request.url())) external.push(request.url());
  });
  await page.goto("/ar");
  await page.evaluate(() => document.fonts.ready);
  expect(external).toEqual([]);
});

for (const { locale } of LOCALES) {
  test(`/${locale} : métadonnées traduites, hreflang et Open Graph`, async ({ page }) => {
    await page.goto(`/${locale}`);
    const head = page.locator("head");
    const other = locale === "fr" ? "ar" : "fr";
    const ogLocale = { fr: "fr_FR", ar: "ar_AR" } as const;

    await expect(head.locator('meta[name="description"]')).toHaveAttribute("content", /.{30,}/);
    await expect(head.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/${locale}$`));
    await expect(head.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute("href", /\/fr$/);
    await expect(head.locator('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute("href", /\/ar$/);
    await expect(head.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", /\/fr$/);
    await expect(head.locator('meta[property="og:locale"]')).toHaveAttribute("content", ogLocale[locale]);
    await expect(head.locator('meta[property="og:locale:alternate"]')).toHaveAttribute("content", ogLocale[other]);
    await expect(head.locator('meta[property="og:title"]')).toHaveAttribute("content", await page.title());
    await expect(head.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#faf6ee");
  });
}

test("icônes du site : favicon, SVG et Apple servis correctement", async ({ page, request }) => {
  await page.goto("/fr");
  const hrefs = await page
    .locator('head link[rel="icon"], head link[rel="apple-touch-icon"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(hrefs).toHaveLength(3);
  for (const href of hrefs) {
    const response = await request.get(href!);
    expect(response.status(), href!).toBe(200);
    expect(response.headers()["content-type"], href!).toMatch(/^image\//);
  }
});
