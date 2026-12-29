# Portfolio - Jérémy Duc

Le portfolio de jeremyduc.dev : une fenêtre de nuit sur La Plagne. Le panorama réel vu de la Grande Rochette, le
ciel étoilé de l'heure de la visite, la vraie lune du soir, la météo en direct là-haut ; le nom se lève derrière les
crêtes, les projets défilent dans des vitres, puis le parcours, et la page se pose sur les montagnes, au contact.

**Nuxt 4** pour le site et le back office, **Hono** et SQLite pour l'API, le tout dans **Docker**, sur **Node 26**
(la LTS active, fixée dans `.nvmrc`).

Le code est en anglais (noms, classes, commentaires). Les textes affichés et les adresses (`/projets/<slug>`,
`#parcours`, `#contact`) restent en français.

## Stack technique

### Frontend (`frontend/`)
- **Nuxt 4** (Vue 3, rendu serveur)
- **La scène de nuit** (`app/night/`) : JavaScript sans bibliothèque d'animation, reprise de la maquette
  (`portfolio-maquettes/neige`). Uniquement des animations du compositeur (transform, opacity).
- **Lenis** : défilement doux à la molette
- **Tailwind 4** et **Lucide** : seulement pour le back office (`/admin`)

### Backend (`backend/`)
- **Hono** et **better-sqlite3** (`data/portfolio.db`, captures dans `data/uploads/`, contenu embarqué dans
  `content/`)

### DevOps
- **Docker & Docker Compose**, **GitHub Actions** (CI, puis images sur GHCR et déploiement par SSH)

## Démarrage rapide

```bash
docker compose up --build
# Site et back office : http://localhost:11500 (/admin, mot de passe local « admin »)
# API : http://localhost:11501
```

Après un changement de dépendances, `-V` recrée les volumes anonymes de `node_modules` (sans lui, les conteneurs
gardent les anciens paquets) :

```bash
docker compose up -d --build -V
```

Au premier démarrage, la base locale reçoit le contenu du site depuis `backend/content/` (voir « Le contenu
embarqué » plus bas). Pour reprendre ensuite celui du site en ligne, s'il a changé dans le back office (les images
restent alors celles du site en ligne) :

```bash
docker compose exec backend npx tsx scripts/import-from-live.ts
```

## Le site

| Page | Ce qu'elle montre |
|------|-------------------|
| `/` | Intro (le nom se lève), un écran par projet affiché, le parcours, le contact |
| `/projets/<slug>` | Un projet en grand, son récit, ses captures, puis le projet suivant |
| `/creation-de-sites` | La page pour les clients : les sites déjà en ligne, l'offre, le contact. Ses textes sont dans `app/utils/offer.ts`, ses captures dans `public/references/` |
| `/mentions-legales` | Éditeur et hébergeur (`app/utils/legal.ts`) |
| `/maintenance` | Le site en maintenance (réglage du back office) |
| `/admin` | Le back office |

Les anciennes adresses redirigent : `/projects/<slug>` vers `/projets/<slug>`, `/skills/<id>` vers `/#parcours`.

### Structure du front

```
frontend/
├── app/
│   ├── night/                # la scène : panorama (scenery.js, mountains.js), ciel (sky.js, stars.js),
│   │                         # lune (moon.js), et page.js qui démarre tout et l'arrête au démontage
│   ├── assets/css/night.css  # styles du site public (admin.css : ceux du back office)
│   ├── components/           # ProjectSection, CareerSection, LetterTitle, RollingLink, SiteFooter, CreditsDialog
│   ├── composables/          # usePortfolioData (données de l'API)
│   ├── utils/portfolio.ts    # tri, stack, récit, textes par défaut
│   ├── pages/                # index, projets/[slug], maintenance, admin
│   ├── layouts/default.vue   # charge night.css et précharge les polices
│   └── error.vue             # page introuvable, dans la même nuit
└── public/fonts/             # Big Shoulders Display et Instrument Sans (licence OFL)
```

### Le back office

- **Le site → Intro** : le nom, le métier (titre de l'onglet), le texte d'introduction.
- **Le site → Parcours** : le texte de présentation, les formations et expériences (la plus récente en haut).
- **Le site → Contact** : le grand titre (une ligne par ligne), l'email, GitHub, LinkedIn.
- **Gestion → Compétences** : la stack du parcours, groupée par catégorie, dans l'ordre.
- **Gestion → Projets** : un projet coché « Affiché sur le site » a son écran sur l'accueil (dans l'ordre) et sa
  page. Sorte, accroche, année, description, récit de la page (paragraphes, `## ` intertitres, `- ` listes), liens,
  technologies, capture principale et galerie avec légendes. Les captures PNG et JPEG sont converties en WebP
  dans le navigateur avant l'envoi.

### La connexion au back office

- **Premier démarrage** (table `admin` vide) : le mot de passe est `ADMIN_PASSWORD` s'il est défini ; sinon, en
  production, un mot de passe aléatoire, écrit une seule fois dans les logs du backend (`docker compose logs
  backend`) ; en local, « admin ».
- **Mot de passe** haché avec scrypt et un sel aléatoire. Un hash de l'ancien format (sha256 sans sel) est encore
  accepté, puis remplacé à la connexion suivante.
- **Sessions** de 7 jours : un jeton aléatoire, gardé haché en base (`admin_sessions`) et supprimé à la
  déconnexion. Une session expirée ramène à l'écran de connexion.
- **Essais limités** : 5 échecs par adresse et 50 en tout par quart d'heure, puis une réponse 429 avec
  `Retry-After`. L'adresse est la dernière de `X-Forwarded-For` : l'API doit rester derrière le reverse proxy (en
  production, elle n'écoute que sur `127.0.0.1:3333`).
- **Changer le mot de passe** demande l'actuel. Le nouveau fait au moins 12 caractères, et les autres sessions sont
  déconnectées.

### Le contenu embarqué

`backend/content/` contient le contenu du site préparé en local : `release.json` (à propos, compétences, parcours,
projets avec leurs technologies et leurs captures) et les images dans `uploads/`. Au démarrage, le backend
l'applique une seule fois à chaque base qui ne l'a pas encore reçu, la base de production comprise : il remplace
l'à propos, les compétences, le parcours et les projets, puis note l'identifiant de la version dans la table
`content_releases`. Les textes du site, les réglages et le mot de passe ne sont pas touchés. Ensuite, c'est le back
office qui fait foi.

Pour publier une nouvelle version du contenu local, avec un nouvel identifiant :

```bash
docker compose exec backend npx tsx scripts/export-content.ts 2027-01-15-nouveaux-projets
```

puis commiter `backend/content/` et pousser sur `main`. En production, cette version remplacera les projets, les
compétences, le parcours et l'à propos, y compris ce qui aurait changé entre-temps dans le back office : partir
d'une base locale à jour (`import-from-live.ts`, puis les changements).

### Sources des données affichées

Le relief vient des données Copernicus (EU-DEM), SRTM et GMTED2010 via les AWS Terrain Tiles, les sommets de
Wikidata, les étoiles du Yale Bright Star Catalog, la météo d'Open-Meteo (CC BY 4.0, qui demande un lien près de la
météo affichée : la ligne météo elle-même). Les crédits complets sont dans la fenêtre « Crédits » du pied de page.

## Ports

| Service  | Port local | Port container |
|----------|-----------|----------------|
| Frontend | 11500     | 3000           |
| Backend  | 11501     | 3333           |

## CI/CD

- **CI** (`.github/workflows/ci.yml`) : lint et build du front et du back, puis build des images.
- **Deploy** (`.github/workflows/deploy.yml`) : à chaque push sur `main`, images poussées sur GHCR et déploiement
  par SSH. Secrets : `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`, `DEPLOY_PATH`.

### Dépendances

Les versions sont figées par les `package-lock.json` du front et du back : la CI et les images Docker installent
avec `npm ci`, sur la version de Node de `.nvmrc`. Après un changement dans un `package.json`, régénérer le lockfile
avec Node 26, dans un conteneur (le dossier `node_modules` local est celui des conteneurs) :

```bash
cd frontend   # ou backend
docker run --rm -u "$(id -u):$(id -g)" -e npm_config_cache=/tmp/npm -v "$PWD":/app -w /app node:26-alpine npm install --package-lock-only --ignore-scripts
```

puis `docker compose up -d --build -V`. TypeScript reste en 6.0 tant que typescript-eslint ne prend pas en charge
la 7.

## Licence

MIT - Jérémy Duc. Les polices sont sous licence SIL Open Font License (`frontend/public/fonts/`).
