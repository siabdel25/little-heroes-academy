import { defineConfig } from '@playwright/test'

// Parcours complets dans un vrai navigateur, sur le jeu construit (npm run build) puis servi en local.
//
// Première fois : `npx playwright install chromium`.
// Pour utiliser le Google Chrome déjà installé à la place : `PW_CHANNEL=chrome npm run test:e2e`.
// Pour jouer TOUS les niveaux (plus long) : `E2E_ALL=1 npm run test:e2e`.
// Pour jouer contre un autre serveur (conteneur Docker, site en ligne) :
//   PLAYWRIGHT_TEST_BASE_URL=https://heroes.dimatlas.com PW_CHANNEL=chrome npx playwright test
// Le serveur local n'est alors pas lancé (scripts/test-docker.mjs s'en sert pour le conteneur).
const PORT = 4173
const AILLEURS = process.env.PLAYWRIGHT_TEST_BASE_URL

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  fullyParallel: true,
  workers: process.env.CI ? 1 : 2,
  reporter: 'list',
  use: {
    baseURL: AILLEURS || `http://127.0.0.1:${PORT}`,
    channel: process.env.PW_CHANNEL || undefined,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  // Un petit serveur de fichiers pour `dist/`, avec les en-têtes d'un vrai serveur : c'est la seule
  // façon de tester le service worker et le jeu hors-ligne en local (voir scripts/serve-dist.mjs).
  webServer: AILLEURS ? undefined : {
    command: `npm run build && node scripts/serve-dist.mjs ${PORT} 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
