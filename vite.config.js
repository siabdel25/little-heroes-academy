import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

// Application installable (PWA) : une fois ajoutée à l'écran d'accueil, la tablette garde le jeu
// et le relance sans réseau. Aucun appel vers un site extérieur : tout est préparé dans `dist/`.
export default defineConfig({
  // Chemins relatifs : le jeu marche aussi dans un sous-dossier (GitHub Pages, /jeu/ sur un serveur).
  base: './',
  plugins: [
    vue(),
    VitePWA({
      // `autoUpdate` : une nouvelle version se met en place au prochain lancement du jeu.
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png', 'audio/LISEZ-MOI.txt'],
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
        theme_color: '#59C9FF',
        categories: ['education', 'kids', 'games'],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Tout le jeu (code, polices embarquées, icônes) est gardé sur l'appareil dès la première
        // visite. Les récitations mp3 facultatives (public/audio/*.mp3) profitent d'un second cache
        // (`mp3-...`) qui grossit au fil des versets écoutés.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest,woff,woff2,mp3}'],
        // Le fichier d'explication des mp3 n'a pas besoin d'être hors-ligne.
        globIgnores: ['**/LISEZ-MOI.txt'],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 1500 },
})
