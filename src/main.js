import { createApp } from 'vue'
import 'bootstrap/dist/css/bootstrap.min.css'
// Polices embarquées dans le jeu (aucun appel à un site extérieur)
import '@fontsource/baloo-bhaijaan-2/latin-500.css'
import '@fontsource/baloo-bhaijaan-2/latin-800.css'
import '@fontsource/baloo-bhaijaan-2/latin-ext-500.css'
import '@fontsource/baloo-bhaijaan-2/latin-ext-800.css'
import '@fontsource/baloo-bhaijaan-2/arabic-500.css'
import '@fontsource/baloo-bhaijaan-2/arabic-800.css'
import '@fontsource/amiri-quran/arabic-400.css'
import './game.css'
import App from './App.vue'

createApp(App).mount('#app')
