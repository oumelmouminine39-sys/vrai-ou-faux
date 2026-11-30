import { defineConfig } from "@playwright/test";

/**
 * Configuration Playwright — tests de bout en bout de la page d'accueil.
 *
 * - Les tests tournent sur la version de PRODUCTION (`next start`), la plus
 *   proche de ce que verront les visiteurs. Lancer `npm run test:e2e`, qui
 *   construit le site puis exécute les tests.
 * - Navigateur : Microsoft Edge déjà installé sur la machine (`channel: "msedge"`),
 *   ce qui évite de télécharger les navigateurs de Playwright (~150 Mo).
 * - 3 projets = 3 tailles d'écran : bureau, tablette, mobile.
 */
const PORT = 3123;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Peu de processus en parallèle : la machine de développement a peu de mémoire.
  workers: 2,
  reporter: [["list"], ["html", { open: "never" }]],
  timeout: 30_000,
  expect: { timeout: 5_000 },

  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: "msedge",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },

  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    { name: "tablet", use: { viewport: { width: 768, height: 1024 } } },
    {
      name: "mobile",
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],

  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/fr`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
