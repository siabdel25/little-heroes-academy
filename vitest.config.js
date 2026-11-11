import { defineConfig } from 'vitest/config'

// Tests unitaires : génération des niveaux et cartes (dossier tests/).
// Les parcours dans le navigateur (dossier e2e/) sont lancés par Playwright, pas par Vitest.
export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    environment: 'node',
  },
})
