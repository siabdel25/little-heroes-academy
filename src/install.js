// Installation de l'application (PWA) sur l'écran d'accueil.
// Android et Chrome proposent un vrai bouton « Installer » (événement `beforeinstallprompt`) ;
// iPhone et iPad n'en ont pas : on y montre la marche à suivre dans Safari.
// Importé tout au début (main.js) : l'événement peut arriver avant que l'écran soit affiché.
import { reactive } from 'vue'

const ua = navigator.userAgent
// Les iPad récents se présentent comme un Mac : on les reconnaît à l'écran tactile.
const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

const dejaInstallee = () =>
  (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true

export const install = reactive({
  platform: ios ? 'ios' : /Android/i.test(ua) ? 'android' : 'ordinateur',
  installed: dejaInstallee(),
  prompt: null,          // proposition d'installation du navigateur, quand il en fait une
})

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault()     // on garde la proposition pour notre propre bouton « Installer »
  install.prompt = e
})
window.addEventListener('appinstalled', () => {
  install.installed = true
  install.prompt = null
})

// Ouvre la fenêtre d'installation du navigateur. Renvoie true si l'application a été installée.
export async function askInstall() {
  const p = install.prompt
  if (!p) return false
  install.prompt = null  // une proposition ne sert qu'une fois
  try {
    p.prompt()
    const { outcome } = await p.userChoice
    if (outcome === 'accepted') install.installed = true
    return outcome === 'accepted'
  } catch (e) {
    return false
  }
}
