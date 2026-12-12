# JPO MMI — IUT de Meaux

Application web dédiée à l'organisation et à la participation à la **Journée Portes Ouvertes (JPO) du 30 janvier 2027** du département **BUT MMI** de l'IUT de Meaux, couplée à un **jumeau numérique 3D** interactif des locaux.

> **Guide d'installation & contribution (PostgreSQL, Spring Boot, React/Vite, branches Git)** : voir **[CONTRIBUTING.md](./CONTRIBUTING.md)**.

---

## Objectifs du projet

- **Espace Public (Visiteurs, lycéens, parents)** : découvrir la formation BUT MMI (parcours, enseignements, débouchés), consulter le programme des conférences/ateliers, lancer la **visite virtuelle 3D** et s'inscrire à la JPO.
- **Espace Participant (Compte vérifié par email + 2FA)** : accéder à son **QR Code personnel** d'entrée jour J, réserver ses créneaux d'événements (_max 10 personnes pour les ateliers/jeux ; illimité pour les conférences Matin/Après-midi_), et — une fois scanné présent le jour J — **commenter les événements** et **répondre au formulaire de satisfaction**.
- **Espace Admin (`/jpo/admin`)** : gérer les participants, scanner les QR Codes de présence, administrer les événements/créneaux/salles, les contenus MMI, le formulaire de satisfaction et consulter les **statistiques** (taux de présence, centres d'intérêt, visiteurs uniques Site & Visite 3D).

---

## Stack technique

| Couche                         | Technologies                                                                    |
| ------------------------------ | ------------------------------------------------------------------------------- |
| **Frontend** (`jpo-frontend/`) | React 19 · Vite 6 · TypeScript · Tailwind CSS v4 · SCSS · React Router · Lucide |
| **Backend** (`jpo-backend/`)   | Java 21 · Spring Boot 4.2 · Spring Data JPA / Hibernate · Flyway                |
| **Base de données**            | PostgreSQL 16 _(19 tables gérées par Flyway `V1__sae.sql`)_                     |
| **Visite Virtuelle 3D**        | Blender 5.0 · Unity 6                                                           |

---

## Architecture du dépôt

```text
sae-jpo/
├── README.md              # Présentation du projet (cette page)
├── CONTRIBUTING.md        # Guide complet : installation, PostgreSQL, React/Vite, branches Git
├── jpo-backend/           # API REST Spring Boot + JPA + migrations Flyway
└── jpo-frontend/          # Application SPA React + Vite + TypeScript + Tailwind + SCSS
```

---

## Démarrage rapide

Consultez **[CONTRIBUTING.md](./CONTRIBUTING.md)** pour la configuration complète (PostgreSQL local ou hébergé Neon, variables locales, workflow Git). En résumé :

```bash
# 1. Backend (port 8080)
cd jpo-backend
cp src/main/resources/application-local.properties.example src/main/resources/application-local.properties
./mvnw spring-boot:run

# 2. Frontend (port 5173, proxy /api -> 8080)
cd jpo-frontend
npm install
npm run dev
```
