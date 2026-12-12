# Guide d'initialisation & Contribution — JPO MMI

Ce guide explique comment configurer le projet sur votre machine (PostgreSQL, Spring Boot, React/Vite) et comment travailler proprement avec les **branches Git**.

---

## 1. Prérequis

- **Git**
- **Node.js 20+** et **npm** _(pour `jpo-frontend`)_
- **Java 21 (JDK 21+)** _(pour `jpo-backend`)_
- **PostgreSQL 16+** en local **OU** les identifiants de la base PostgreSQL hébergée _(Neon)_ partagés par l'équipe
- _(Optionnel)_ **DBeaver Community** pour visualiser les tables PostgreSQL

---

## 2. Initialisation de la base de données (PostgreSQL + Flyway)

Le schéma (**19 tables** + les **5 centres d'intérêt** pré-remplis) est versionné automatiquement par **Flyway** dans `jpo-backend/src/main/resources/db/migration/V1__sae.sql`. Vous n'avez **jamais** besoin d'importer de fichier `.sql` manuellement.

### Option A — Utiliser la base hébergée partagée (recommandé, rien à installer)

1. Copier le fichier modèle :
    ```bash
    cp jpo-backend/src/main/resources/application-local.properties.example jpo-backend/src/main/resources/application-local.properties
    ```
2. Renseigner `spring.datasource.url`, `spring.datasource.username` et `spring.datasource.password` fournis sur le canal privé de l'équipe _(ne jamais commiter ce fichier — il est ignoré par `.gitignore`)_.

### Option B — Utiliser PostgreSQL en local

1. Démarrer PostgreSQL :
    - **macOS (Homebrew)** : `brew services start postgresql@16`
    - **Windows** : démarrer le service PostgreSQL via l'installeur officiel / pgAdmin
2. Créer la base vide une seule fois :
    ```bash
    createdb sae_jpo
    ```
3. Copier `application-local.properties.example` → `application-local.properties` et renseigner vos identifiants locaux (`soum` / mot de passe vide sous Homebrew macOS, ou `postgres` / votre mot de passe sous Windows).

---

## 3. Lancer le Backend (`jpo-backend` — port `8080`)

```bash
cd jpo-backend
./mvnw spring-boot:run
```

Au premier démarrage :

- **Flyway** crée automatiquement les 19 tables via `V1__sae.sql`.
- **Hibernate** (`ddl-auto=validate`) vérifie que toutes les classes `@Entity` correspondent exactement à la base.

> **Astuce Maven** : si un fichier de migration dans `db/migration/` a été supprimé ou renommé, lancez `./mvnw clean spring-boot:run` pour vider le cache `target/`.

---

## 4. Lancer le Frontend (`jpo-frontend` — port `5173`)

```bash
cd jpo-frontend
cp .env.example .env
npm install
npm run dev
```

- Application : [http://localhost:5173](http://localhost:5173)
- Le proxy Vite redirige automatiquement toutes les requêtes `/api/...` vers Spring Boot (`http://localhost:8080`).

### Scripts npm utiles

- `npm run dev` — serveur de développement Vite (hot reload)
- `npm run build` — vérification TypeScript (`tsc -b`) + build de production
- `npm run preview` — prévisualisation du build de production

---

## 5. Structure du projet

### Backend (`jpo-backend/src/main/java/sae/jpo_backend/`)

- `entity/` — **18 entités JPA** + clé composite `ReservationCreneauId` (couvrant les 19 tables SQL)
- `entity/enums/` — **8 enums** (`Role`, `StatutInscription`, `TypeEvenement`, `TypeQuestion`, `TypeEnseignement`, `TypeRessource`, `CibleVisite`, `TypeAppareil`)
- `repository/` — **18 interfaces `JpaRepository`** avec requêtes personnalisées et `@Query` JPQL
- `service/` — logique métier _(à venir par ticket)_
- `controller/` — endpoints REST `/api/...` _(à venir par ticket)_
- `src/main/resources/db/migration/V1__sae.sql` — script SQL Flyway de référence

### Frontend (`jpo-frontend/src/`)

- `assets/` — images, logos, polices
- `components/` — composants UI réutilisables
- `layouts/` — layouts principaux (`PublicLayout`, futurs `ParticipantLayout`, `AdminLayout`)
- `pages/` — pages de l'application (`HomePage`, programme, inscription, espace perso, `/jpo/admin`)
- `services/` — appels API (`api.ts` + helper `getOrCreateVisitorId()` pour les stats anti-doublon)
- `styles/` — `tailwind.css` (Tailwind v4) et `main.scss` (styles SCSS personnalisés)

---

## 6. Bonnes pratiques — Système de branches Git

> **Règle d'or** : **ne jamais travailler ni pousser directement sur `main`**. Toute modification passe par une **branche dédiée** puis une **Pull Request (PR)** validée sur GitHub.

### Nommage des branches

Format : `<type>/<ticket>-<description-courte>` en **kebab-case** (minuscules, tirets, sans accents ni espaces).

| Préfixe     | Usage                                  | Exemple                                             |
| ----------- | -------------------------------------- | --------------------------------------------------- |
| `feature/`  | Nouvelle fonctionnalité                | `feature/bac-03-auth-2fa`, `feature/fro-02-accueil` |
| `fix/`      | Correction de bug                      | `fix/bac-06-conflit-salle`                          |
| `hotfix/`   | Correctif urgent en prod               | `hotfix/qr-scan-crash`                              |
| `chore/`    | Config, dépendances, tooling           | `chore/update-deps`                                 |
| `docs/`     | Documentation uniquement               | `docs/update-readme`                                |
| `refactor/` | Refactorisation sans changement métier | `refactor/event-service`                            |

### Workflow étape par étape

```bash
# 1. Toujours repartir d'un main à jour
git checkout main
git pull origin main

# 2. Créer sa branche pour son ticket Trello
git checkout -b feature/fro-02-accueil

# 3. Travailler, puis commiter régulièrement
git add .
git commit -m "feat(FRO-02): intégration de la page d'accueil"

# 4. Pousser sa branche sur GitHub
git push -u origin feature/fro-02-accueil
```

5. Ouvrir une **Pull Request** sur GitHub (`feature/fro-02-accueil` → `main`) pour relecture et **Merge** par l'administrateur du dépôt.

### À éviter

- Travailler directement sur `main`.
- Mélanger plusieurs tickets Trello dans la même branche (**1 branche = 1 ticket**).
- Commiter des secrets (`.env`, `application-local.properties`, clés API).
- Laisser des noms de branches vagues (`test`, `wip`, `fix`).
