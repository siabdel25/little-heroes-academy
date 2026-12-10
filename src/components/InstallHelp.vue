<script setup>
// « Installer l'application » : bandeau de l'accueil (mode `banner`) et fiche complète de l'espace
// parent (mode `parent`). Marche à suivre pour iPhone/iPad et Android, avec l'icône telle qu'elle
// apparaîtra sur l'écran d'accueil.
import { ref, computed } from 'vue'
import { install, askInstall } from '../install.js'
import { save } from '../store.js'
import { sfx } from '../audio.js'

const props = defineProps({ mode: { type: String, default: 'banner' } })
const ouvert = ref(props.mode === 'parent')
const adresse = location.host
// Chemins relatifs à la page (le jeu peut vivre dans un sous-dossier) : pas d'import Vite.
const base = import.meta.env.BASE_URL
const icone = { ios: `${base}apple-touch-icon.png`, android: `${base}icon-maskable-512.png`, bandeau: `${base}icon-192.png` }

// L'appareil de l'enfant d'abord : sur iPhone, la marche à suivre iPhone en premier.
const ordre = computed(() => (install.platform === 'ios' ? ['ios', 'android'] : ['android', 'ios']))

async function installer() {
  sfx.click()
  await askInstall()
}
function plusTard() {
  sfx.click()
  save.installLater = true
}
</script>

<template>
  <section class="install" :class="mode" aria-labelledby="install-titre">
    <div class="install-head">
      <img :src="icone.bandeau" alt="" class="install-icon" width="56" height="56">
      <div class="install-text">
        <h2 id="install-titre" class="install-title">Installer Little Heroes sur la tablette ou le téléphone</h2>
        <p v-if="install.installed" class="install-sub">✅ L'application est déjà installée sur cet appareil.</p>
        <p v-else class="install-sub">L'icône de Nour sur l'écran d'accueil, le jeu en plein écran… et même sans réseau !</p>
        <div v-if="mode === 'banner'" class="install-actions">
          <button v-if="install.prompt" class="btn-toon green" @click="installer">📲 Installer</button>
          <button v-else class="btn-toon green" :aria-expanded="ouvert" @click="ouvert = !ouvert">❔ Comment faire ?</button>
          <button class="btn-toon" @click="plusTard">Plus tard</button>
        </div>
        <div v-else-if="install.prompt" class="install-actions">
          <button class="btn-toon green" @click="installer">📲 Installer sur cet appareil</button>
        </div>
      </div>
    </div>

    <div v-if="ouvert" class="install-steps">
      <div v-for="p in ordre" :key="p" class="install-col">
        <template v-if="p === 'ios'">
          <h3 class="install-os">📱 iPhone et iPad <small>(Safari)</small></h3>
          <ol>
            <li>Ouvrir <strong>{{ adresse }}</strong> dans <strong>Safari</strong>.</li>
            <li>Toucher le bouton <strong>Partager</strong> <span aria-hidden="true">⬆️</span> (le carré avec une flèche), en bas sur iPhone, en haut sur iPad.</li>
            <li>Choisir <strong>« Sur l'écran d'accueil »</strong>, puis <strong>« Ajouter »</strong>.</li>
            <li>Le jeu se lance avec cette icône :</li>
          </ol>
          <div class="home-preview ios">
            <img :src="icone.ios" alt="Icône de Little Heroes sur iPhone" width="64" height="64">
            <span>Little Heroes</span>
          </div>
        </template>
        <template v-else>
          <h3 class="install-os">🤖 Android <small>(Chrome)</small></h3>
          <ol>
            <li>Ouvrir <strong>{{ adresse }}</strong> dans <strong>Chrome</strong>.</li>
            <li>Toucher <strong>« Installer »</strong> dans le bandeau du jeu, ou le menu <strong>⋮</strong> puis <strong>« Ajouter à l'écran d'accueil »</strong> (parfois « Installer l'application »).</li>
            <li>Confirmer avec <strong>« Installer »</strong>.</li>
            <li>L'icône apparaît avec les autres applications :</li>
          </ol>
          <div class="home-preview android">
            <img :src="icone.android" alt="Icône de Little Heroes sur Android" width="64" height="64">
            <span>Little Heroes</span>
          </div>
        </template>
      </div>
      <p class="install-note">Ouvrez le jeu une première fois avec le réseau : ensuite, il marche même en mode avion.
        La progression reste sur l'appareil, rien n'est envoyé ailleurs.</p>
    </div>
  </section>
</template>
