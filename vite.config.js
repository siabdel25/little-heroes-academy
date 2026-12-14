import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))

// Application installable (PWA) : une fois ajoutée à l'écran d'accueil, la tablette garde le jeu
// et le relance sans réseau. Aucun appel vers un site extérieur : tout est préparé dans `dist/`.
export default defineConfig({
  // Chemins relatifs : le jeu marche aussi dans un sous-dossier (GitHub Pages, /jeu/ sur un serveur).
  base: './',
  // Version affichée dans Réglages › À propos : celle de package.json, et la date du build.
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
  },
  plugins: [
    vue(),
    VitePWA({
      // `autoUpdate` : une nouvelle version se met en place au prochain lancement du jeu.
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Little Heroes Academy',
        short_name: 'Little Heroes',
        description: 'Jeu éducatif pour apprendre l\'arabe, l\'anglais et les bases de l\'islam (6 à 10 ans).',
        lang: 'fr',
        dir: 'ltr',
        display: 'standalone',
        orientation: 'any',
        // Chemins relatifs : valides à la racine comme dans un sous-dossier.
        start_url: './',
        scope: './',
        background_color: '#59C9FF',
        // Barre du téléphone aux couleurs du bandeau (rouge marocain).
        theme_color: '#C1272D',
        categories: ['education', 'kids', 'games'],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Tout le jeu (code, polices embarquées, icônes) est gardé sur l'appareil dès la première
        // visite. Les récitations mp3 facultatives (public/audio/*.mp3) ne sont PAS téléchargées
        // d'avance : chacune entre dans un second cache (`mp3-recitations`) la première fois
        // qu'elle est écoutée, puis rejoue sans réseau.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest,woff,woff2}'],
        runtimeCaching: [{
          urlPattern: ({ url }) => url.pathname.endsWith('.mp3'),
          handler: 'CacheFirst',
          options: {
            cacheName: 'mp3-recitations',
            // Le lecteur audio demande souvent un morceau du fichier (requête « Range »).
            rangeRequests: true,
            cacheableResponse: { statuses: [200] },
            expiration: { maxEntries: 300 },
          },
        }],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 1500 },
})
