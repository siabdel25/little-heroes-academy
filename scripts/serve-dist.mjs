// Sert `dist/` avec les en-têtes d'un vrai serveur (nginx, Netlify…), pour les tests et l'essai
// sur tablette. `vite preview` suffit à voir le jeu, mais il ne reconnaît pas `../` dans les
// URL du service worker : l'application ne pourrait pas se relancer sans réseau.
//
//   node scripts/serve-dist.mjs [port] [hôte]
//
// Aucun paquet à installer : uniquement les modules de Node.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const PORT = Number(process.argv[2] || process.env.PORT || 4173)
const HOST = process.argv[3] || process.env.HOST || '127.0.0.1'

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8',
}

if (!fs.existsSync(path.join(ROOT, 'index.html'))) {
  console.error('Dossier dist/ absent : lance d’abord « npm run build ».')
  process.exit(1)
}

// Répond avec le fichier demandé, ou le jeu lui-même (index.html) pour une adresse inconnue.
function servir(req, res) {
  let chemin
  try { chemin = decodeURIComponent(new URL(req.url, 'http://x').pathname) } catch { chemin = '/' }
  let fichier = path.join(ROOT, chemin)
  if (!fichier.startsWith(ROOT)) { res.writeHead(403).end('Interdit'); return }
  if (fs.existsSync(fichier) && fs.statSync(fichier).isDirectory()) fichier = path.join(fichier, 'index.html')
  if (!fs.existsSync(fichier)) {
    if (path.extname(chemin)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Introuvable'); return }
    fichier = path.join(ROOT, 'index.html')
  }
  const type = TYPES[path.extname(fichier).toLowerCase()] || 'application/octet-stream'
  const entetes = {
    'Content-Type': type,
    // Les fichiers de `dist/assets` ont un nom qui change à chaque build : cache long.
    'Cache-Control': chemin.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    'Service-Worker-Allowed': '/',
    'X-Content-Type-Options': 'nosniff',
  }
  res.writeHead(200, entetes)
  if (req.method === 'HEAD') return res.end()
  fs.createReadStream(fichier).pipe(res)
}

http.createServer(servir).listen(PORT, HOST, () => {
  console.log(`Little Heroes Academy servi depuis dist/ sur http://${HOST}:${PORT}`)
})
