# Mise en ligne sur un VPS Hostinger (Debian 13)

Ce guide amène le jeu d'un dépôt Git local à une adresse `https://heroes.dimatlas.com` que la tablette
ouvre, installe sur l'écran d'accueil et retrouve **sans réseau**. Il suit l'ordre des opérations :
serveur → nom de domaine → construction → https → installation sur la tablette → mises à jour.

> Ce que l'on installe : **une seule image Docker** (le jeu construit avec Node, puis servi par nginx),
> sans base de données, sans compte, sans serveur applicatif. Rien ne sort du VPS, et le jeu ne
> contacte aucun site extérieur.
>
> **Architecture retenue : nginx + Certbot sur le VPS.** Le nginx du système (fourni par Debian,
> port 80/443) termine le https et transmet au conteneur, qui n'écoute que sur `127.0.0.1:8080`.
> Certbot obtient et renouvelle le certificat gratuit. C'est la voie la plus simple et la plus connue
> ; le conteneur reste interchangeable (on peut le remplacer sans toucher au certificat).

```text
Internet ──80/443──► nginx du VPS (Debian, certbot) ──127.0.0.1:8080──► conteneur Docker : nginx + jeu
```

**Sommaire** : [0. Prérequis](#0-ce-dont-tu-as-besoin) · [1. Accès SSH](#1-se-connecter-au-vps) ·
[2. Pare-feu](#2-ouvrir-les-bons-ports) · [3. Docker](#3-installer-docker-docker-engine-officiel) ·
[4. Projet](#4-récupérer-le-projet) · [5. Lancer le conteneur](#5-construire-limage-et-la-lancer) ·
[6. Domaine + https](#6-nom-de-domaine-et-certificat-https) · [7. Tablette](#7-installer-le-jeu-sur-la-tablette) ·
[8. Mises à jour](#8-mises-à-jour) · [9. Vérifications](#9-vérifications-après-déploiement) ·
[10. Dépannage](#10-sauvegarde-restauration-dépannage)

## 0. Ce dont tu as besoin

| Élément | Où le trouver |
|---|---|
| VPS Hostinger (Debian 13, 1 Go de RAM suffit) | hPanel → VPS |
| L'adresse IP du VPS | hPanel → VPS → *Vue d'ensemble* |
| Un nom de domaine (ou un sous-domaine, ex. `heroes.dimatlas.com`) | hPanel → Domaines |
| Le dépôt Git du projet (GitHub, GitLab…) | à créer si ce n'est pas fait, voir étape 4 |

Le domaine est **`heroes.dimatlas.com`** (sous-domaine de `dimatlas.com`). `203.0.113.10` est un exemple : remplace-le par l'IP réelle du VPS.

---

## 1. Se connecter au VPS

Dans hPanel → VPS → ta machine → **Navigateur** (terminal web), ou depuis ton ordinateur :

```bash
ssh root@203.0.113.10          # mot de passe ou clé défini à la création du VPS
```

Le compte `root` n'est pas idéal : on crée un compte de travail et on ferme la porte à `root`.

```bash
adduser deploy
usermod -aG sudo deploy
# facultatif mais recommandé : copier ta clé publique depuis ton ordinateur
#   ssh-copy-id deploy@203.0.113.10
```

Ensuite, depuis ton ordinateur, dans `/etc/ssh/sshd_config` du VPS (via `sudo nano`) :

```ini
PermitRootLogin no
PasswordAuthentication no      # seulement si ta clé fonctionne déjà !
```

```bash
sudo systemctl restart ssh
```

Relogue-toi ensuite avec `ssh deploy@203.0.113.10`.

---

## 2. Ouvrir les bons ports

Deux filtres se superposent sur un VPS Hostinger :

1. **Le pare-feu du panneau Hostinger** (hPanel → VPS → **Pare-feu**).
2. **`ufw` sur Debian**, que Hostinger active en général au premier démarrage.

Débloquer seulement ce qui est utile :

```bash
sudo ufw status verbose
sudo ufw allow 22/tcp       # SSH (déjà ouvert normalement)
sudo ufw allow 80/tcp       # http (redirige vers https)
sudo ufw allow 443/tcp      # https
sudo ufw enable
```

Dans hPanel → VPS → **Pare-feu**, vérifie que `22`, `80` et `443` sont autorisés (ajoute-les sinon).

> **Les ports du jeu ne sont pas exposés sur Internet.** Le conteneur écoute sur `127.0.0.1:8080`
> (voir `docker-compose.prod.yml`) : seul nginx du VPS parle à Internet, en https. Le port `8080`
> n'a donc **pas besoin** d'être ouvert au pare-feu.

> ⚠️ **Docker et ufw** : Docker contourne `ufw` pour les ports qu'il publie (documentation Docker,
> « Firewall limitations »). C'est pourquoi ici tous les ports des conteneurs sont liés à
> `127.0.0.1` uniquement : même sans pare-feu, ils ne sont pas joignables de l'extérieur.

---

## 3. Installer Docker (Docker Engine officiel)

Docker supporte Debian 13 (« trixie »). Reprends la procédure officielle
(<https://docs.docker.com/engine/install/debian/>) :

```bash
sudo apt update
sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/debian
Suites: trixie
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# le compte deploy peut lancer docker sans sudo
sudo usermod -aG docker deploy
newgrp docker              # ou se déconnecter / se reconnecter

docker run --rm hello-world
docker compose version
```

Si `hello-world` échoue parce que le registre Docker Hub n'est pas joignable, voir
« Données à conserver » et la question *Faut-il publier l'image ?* plus bas.

---

## 4. Récupérer le projet

Le propre du déploiement : **le VPS construit le jeu à partir du dépôt Git**, comme ton ordinateur.
Le dossier `dist/` et `node_modules/` ne partent pas sur le serveur (ils sont reconstruits).

```bash
sudo apt install -y git
git clone https://github.com/<ton-compte>/little-heroes-academy.git /home/deploy/little-heroes
cd /home/deploy/little-heroes
```

*(Dépôt privé : utiliser une clé de déploiement GitHub avec accès en lecture —* hPanel n'est pas
impliqué ; sur GitHub : *Settings → Deploy keys*, ou *Fine-grained token* avec `git clone
https://<token>@github.com/...`.)*

**S'il n'y a encore aucun dépôt**, on peut déposer le dossier par `scp` depuis l'ordinateur ; le reste
du guide est identique :

```bash
# depuis ton ordinateur, à la racine du projet
tar --exclude=node_modules --exclude=dist --exclude=.git -czf little-heroes.tgz .
scp little-heroes.tgz deploy@203.0.113.10:/home/deploy/
# sur le VPS
mkdir -p ~/little-heroes && tar -xzf ~/little-heroes.tgz -C ~/little-heroes
```

---

## 5. Construire l'image et la lancer

**Le port 8080 est-il libre ?** Si le VPS héberge déjà d'autres sites, il peut être pris :

```bash
sudo ss -ltnp | grep ':8080 '      # rien = libre
```

S'il est pris, choisir un port libre (ex. `8097`) et le noter dans un fichier `.env` à côté du
projet ; il faudra le même port dans `proxy_pass` du fichier nginx (étape 6.2) :

```bash
echo "HEROES_PORT=8097" > /home/deploy/little-heroes/.env
```

```bash
cd /home/deploy/little-heroes
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml ps      # doit afficher « healthy »
curl -I http://127.0.0.1:8080/                     # HTTP/1.1 200 OK (ou le port de .env)
```

> En cas d'échec de la construction, voir le tableau de dépannage (étape 10).

Sur un VPS modeste (1 Go de RAM), la construction du jeu (Node) peut demander une ou deux minutes :
c'est normal, Docker réutilise ensuite les couches déjà faites.

---

## 6. Nom de domaine et certificat https

### 6.1 DNS

Chez le fournisseur du domaine (ou hPanel → Domaines → DNS), crée un enregistrement **A** :

```
heroes    A    203.0.113.10      (zone dimatlas.com ; IP = celle du VPS)
```

Attends la propagation (`dig heroes.dimatlas.com +short` doit renvoyer l'adresse du VPS).

### 6.2 nginx du VPS (le « portier »)

Ce n'est pas le nginx de l'image : c'est celui du VPS, qui gère https et transmet au conteneur.
Installer le fichier fourni dans le dépôt (le domaine `heroes.dimatlas.com` y est déjà ; changer le port 8080 seulement si l'étape 5 a utilisé `HEROES_PORT`) :

```bash
sudo cp deploy/nginx-vps.conf /etc/nginx/sites-available/little-heroes
sudo nano /etc/nginx/sites-available/little-heroes        # vérifier server_name et proxy_pass
```

Contenu du fichier (à titre indicatif) :

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name heroes.dimatlas.com;

    # Certbot ajoutera ici : listen 443 ssl, ssl_certificate…, et la redirection http → https.
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_http_version 1.1;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/little-heroes /etc/nginx/sites-enabled/
# Ne PAS supprimer les autres sites déjà présents (dimatlas.com…) : ce fichier s'ajoute à côté.
sudo nginx -t && sudo systemctl reload nginx
```

Vérifier `http://heroes.dimatlas.com` : le jeu doit apparaître (en http pour l'instant, la suite ajoute le cadenas).

> ⚠️ L'installation sur la tablette (l'application de l'écran d'accueil) **exige le https** :
> laisser le conteneur derrière nginx en `127.0.0.1` et passer à l'étape 6.3 avant d'ouvrir la
> tablette. Lancer l'étape 6.3 **avant** de tester l'installation, pas après.

### 6.3 Certificat gratuit Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d heroes.dimatlas.com
```

Réponds « rediriger le http vers https » à la question posée. Certbot modifie la configuration
(ajout du `listen 443 ssl` et de la redirection) et renouvelle le certificat automatiquement
(`systemctl list-timers | grep certbot`).

Vérifier : `https://heroes.dimatlas.com` s'ouvre avec un cadenas, et `http://heroes.dimatlas.com` renvoie vers
https.

---

## 7. Installer le jeu sur la tablette

Plus aucune visite sur l'ordinateur n'est nécessaire : ouvrir l'adresse sur la tablette.

1. **Android (Chrome)** : ouvrir `https://heroes.dimatlas.com`, puis menu **⋮ → « Ajouter à l'écran d'accueil »
   → Installer**.
2. **iPad (Safari)** : ouvrir le site, puis **Partager → « Sur l'écran d'accueil » → Ajouter**.
3. Lancer l'icône de **Nour** : le jeu s'ouvre en plein écran, il reste **jouable sans réseau**
   (mode avion pour vérifier).
4. Au besoin, dans l'espace parent (multiplication), vérifier la voix et les sons : le comportement
   du son dépend de l'appareil.

Une nouvelle version se met en place à la visite suivante (le service worker s'actualise tout seul) ;
en cas de doute, regarder la page une fois avec le réseau, puis relancer l'icône.

---

## 8. Mises à jour

Quand une version est prête et poussée sur GitHub :

```bash
cd /home/deploy/little-heroes
git pull
docker compose -f docker-compose.prod.yml up -d --build
```

Quelques secondes d'interruption pendant la reconstruction ; la tablette garde l'ancienne version
jusqu'à la visite suivante. Nettoyer les anciennes images de temps en temps :

```bash
docker image prune -f
```

### Déploiement automatique (facultatif)

Sur le VPS, un petit script appelé par GitHub Actions à chaque `git push` sur `main` :

```bash
mkdir -p ~/bin && cat > ~/bin/little-heroes-deploy.sh <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
cd /home/deploy/little-heroes
git pull --ff-only
docker compose -f docker-compose.prod.yml up -d --build
EOF
chmod +x ~/bin/little-heroes-deploy.sh
```

Le déclencher par SSH depuis GitHub Actions (secret `VPS_HOST` = adresse, `VPS_KEY` = clé privée
dédiée, dont la clé publique est dans `~/.ssh/authorized_keys` du compte `deploy`) :

```yaml
# .github/workflows/deploy.yml
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.VPS_HOST }}
          username: deploy
          key: ${{ secrets.VPS_KEY }}
          script: ~/bin/little-heroes-deploy.sh
```

---

## 9. Vérifications après déploiement

```bash
# tout est sain ?
docker compose -f docker-compose.prod.yml ps
# la page, le service worker et le manifeste répondent
curl -sI https://heroes.dimatlas.com/ | head -5
curl -sI https://heroes.dimatlas.com/sw.js | grep -i "^{" ; curl -s https://heroes.dimatlas.com/manifest.webmanifest | head -c 200
```

- Cadenas https, nom du jeu « Little Heroes Academy » dans l'onglet.
- Le service worker n'est **pas** mis en cache (`Cache-Control: no-cache` sur `sw.js`) : sinon les
  mises à jour n'arriveraient jamais.
- Sur la tablette : installation, lancement en mode avion, une partie complète.

---

## 10. Sauvegarde, restauration, dépannage

**Données à conserver** : il n'y a **aucune donnée côté serveur**. Points, étoiles et réglages restent
dans le navigateur de chaque appareil (`localStorage`). Le serveur ne garde que l'image Docker, que l'on
peut toujours reconstruire depuis Git. C'est une force : une perte du VPS ne perd rien des enfants.

| Symptôme | Cause probable | Solution |
|---|---|---|
| `docker build` échoue sur `npm ci` | pas d'accès à npmjs.org depuis le VPS | tester `curl -I https://registry.npmjs.org` ; sinon construire l'image ailleurs et la pousser (voir ci-dessous) |
| la page renvoie 502 dans nginx | conteneur arrêté ou pas encore prêt | `docker compose -f docker-compose.prod.yml logs --tail=50` |
| `curl 127.0.0.1:8080` échoue | port lié à autre chose | `sudo ss -ltnp \| grep 8080`, changer le port dans `docker-compose.prod.yml` et `deploy/nginx-vps.conf` |
| le site est en http seulement | certbot non lancé ou DNS pas propagé | revoir 6.1 et 6.3 |
| « Ajouter à l'écran d'accueil » absent | page ouverte en http, ou navigateur non compatible | ouvrir en https, Chrome ou Safari |
| vieille version sur la tablette | service worker d'une ancienne visite | ouvrir la page une fois (réseau), fermer, relancer l'icône ; sinon effacer les données du site |

**Faut-il publier l'image ?** Avec la méthode du guide, non : le VPS construit lui-même.
Si le VPS ne peut pas joindre npmjs.org ni Docker Hub, construire l'image sur ton ordinateur puis
l'envoyer (la machine doit être de la même architecture, généralement `amd64`) :

```bash
# sur ton ordinateur
docker save little-heroes-academy:latest | gzip > little-heroes-image.tgz
scp little-heroes-image.tgz deploy@203.0.113.10:/home/deploy/
# sur le VPS
gunzip -c ~/little-heroes-image.tgz | docker load
```

Vérifier l'architecture du VPS : `uname -m` (`x86_64` = `amd64`).

---

## Résumé pour les impatients

```bash
# une seule fois sur le VPS
sudo apt update && sudo apt install -y ca-certificates curl git          # + Docker (étape 3)
sudo ufw allow 80/tcp && sudo ufw allow 443/tcp
git clone https://github.com/<compte>/little-heroes-academy.git ~/little-heroes

# à chaque mise à jour
cd ~/little-heroes && git pull && docker compose -f docker-compose.prod.yml up -d --build

# https (une seule fois)
sudo certbot --nginx -d heroes.dimatlas.com
```

Puis sur la tablette : ouvrir `https://heroes.dimatlas.com` → « Ajouter à l'écran d'accueil ».
