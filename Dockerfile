# Little Heroes Academy — image Docker : un petit serveur web (nginx) qui sert le jeu.
#
#   docker build -t little-heroes-academy .
#   docker run -d --name little-heroes -p 8080:8080 little-heroes-academy
#   puis ouvrir http://localhost:8080 (ou http://ADRESSE-DE-L-ORDINATEUR:8080 depuis la tablette)
#
# Étape 1 : construire le jeu (Node). Étape 2 : servir `dist/` avec nginx. Node ne reste pas
# dans l'image finale : seuls les fichiers du jeu et le serveur web sont livrés.

# ---------- Étape 1 : construction ----------
FROM node:24-alpine AS build
WORKDIR /app

# Les dépendances d'abord : tant que package*.json ne change pas, Docker réutilise cette couche.
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Le reste du projet, puis la construction (manifeste, service worker et icônes compris).
COPY . .
RUN npm run build

# ---------- Étape 2 : serveur ----------
FROM nginx:1.27-alpine

# Configuration du serveur (en-têtes, cache, etc.) : voir nginx.conf.
# Copiée lisible par tous : nginx tourne sans privilèges et doit pouvoir la lire.
COPY nginx.conf /etc/nginx/conf.d/default.conf
# En-têtes de sécurité, répétés par chaque `location` (voir la note dans nginx.conf).
COPY nginx-securite.conf /etc/nginx/securite.conf
COPY --from=build /app/dist /usr/share/nginx/html

# nginx démarre sans privilèges (`USER nginx`) : sa configuration, les fichiers du jeu et les
# dossiers temporaires du serveur doivent appartenir au même utilisateur, sinon nginx refuse de
# démarrer (« Permission denied », et ses propres fichiers d'erreur redeviennent des 403).
# On en profite pour retirer la directive `user`, inutile sans root.
RUN chown -R nginx:nginx /etc/nginx/conf.d /etc/nginx/securite.conf /usr/share/nginx/html /var/cache/nginx /var/log/nginx /run \
    && sed -i 's/^user  nginx;/# user : inutile, nginx tourne sans privilèges (voir Dockerfile)/' /etc/nginx/nginx.conf

# nginx tourne sans privilèges root : une faille dans le serveur ne donnerait pas la main sur
# le système. L'image officielle utilise déjà des sous-dossiers de cache appartenant à nginx,
# et les fichiers copiés sont lisibles par tous : rien à changer de ce côté.
USER nginx

# Port non privilégié : `docker run -p 8080:8080` (voir nginx.conf).
EXPOSE 8080

# Le conteneur est « en bonne santé » si la page d'accueil répond.
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
