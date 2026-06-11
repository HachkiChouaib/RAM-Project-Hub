# RAM Project Hub — Internship Project Management Platform (MVP)

Plateforme web interne de la **Digital Factory (Royal Air Maroc)** pour la gestion
centralisée des projets de stagiaires : création et suivi des projets par les
superviseurs, partage d'avancement par les étudiants, et supervision globale par
l'administrateur.

> Stack : **Laravel 12** (API REST, JWT) · **React 19 + Vite** · **Tailwind CSS v4** · **MySQL/MariaDB 8**

---

## ✨ Fonctionnalités

| Rôle | Capacités |
|------|-----------|
| **ADMIN** | Crée des superviseurs et des étudiants · gère/active/désactive les comptes · consulte tous les projets, progressions et statistiques |
| **SUPERVISOR** | Crée / modifie / supprime ses projets · affecte plusieurs étudiants · suit les progressions · commente les progressions |
| **STUDENT** | Consulte ses projets assignés · soumet des progressions (fichier + lien Figma) · lit les commentaires reçus |

- 🔐 Authentification **JWT** + contrôle d'accès par rôle (middleware + autorisations objet)
- 📊 Tableaux de bord adaptés à chaque rôle (statistiques + graphiques)
- 📁 Upload de fichiers (stockage local, **compatible AWS S3**)
- 🎨 Thème inspiré de Royal Air Maroc (Rouge Royal `#C8102E`), responsive mobile/desktop

---

## 🏗️ Architecture

```
RAM Project Hub/
├── backend/            # API REST Laravel 12
│   ├── app/
│   │   ├── Models/                 # Role, User, Project, Progress, Comment
│   │   ├── Repositories/           # Contracts/ (interfaces) + Eloquent/ (impl.)
│   │   ├── Services/               # Auth, User, Project, Progress, Comment, Dashboard
│   │   ├── Http/
│   │   │   ├── Controllers/Api/    # AuthController, ProjectController, …
│   │   │   ├── Requests/           # Form Requests (validation)
│   │   │   ├── Resources/          # API Resources (sérialisation JSON)
│   │   │   └── Middleware/         # EnsureUserHasRole (role:…)
│   │   └── Providers/              # RepositoryServiceProvider (binding interfaces)
│   ├── database/migrations|seeders|factories
│   └── routes/api.php
└── frontend/           # SPA React 19 (Vite)
    └── src/
        ├── api/         # client Axios + modules par domaine
        ├── context/     # AuthContext (session JWT)
        ├── components/  # Layout, ProtectedRoute, Modal, badges, formulaires…
        ├── pages/       # Login, Dashboard, Projects, ProjectDetail, Users
        └── utils/       # constantes (rôles, statuts, helpers)
```

**Backend** : MVC + **Repository Pattern** (interfaces liées aux implémentations Eloquent
via `RepositoryServiceProvider`) + **Service Layer** (logique métier et autorisations).
Les contrôleurs restent fins et délèguent aux services.

---

## ✅ Prérequis

- **PHP ≥ 8.2** avec les extensions `pdo_mysql`, `mbstring`, `openssl`, `sodium`, `fileinfo`
- **Composer 2**
- **Node.js ≥ 18** et **npm**
- **MySQL 8** ou **MariaDB** (ex. via XAMPP)

> ℹ️ L'extension **`sodium`** est requise par la librairie JWT (`lcobucci/jwt`).
> Sous XAMPP : décommentez `extension=sodium` dans `php.ini` puis relancez.

---

## 🚀 Installation

### 1. Base de données

Démarrez MySQL/MariaDB puis créez la base :

```sql
CREATE DATABASE ram_project_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend (Laravel)

```bash
cd backend
composer install
cp .env.example .env          # puis ajustez DB_USERNAME / DB_PASSWORD si besoin
php artisan key:generate
php artisan jwt:secret         # génère JWT_SECRET
php artisan migrate --seed     # tables + rôles + données de démo
php artisan storage:link       # rend les fichiers uploadés accessibles
php artisan serve              # http://127.0.0.1:8000
```

### 3. Frontend (React)

```bash
cd frontend
npm install
npm run dev                    # http://localhost:5173
```

Le serveur de dev Vite **proxifie** `/api` et `/storage` vers le backend
(`http://127.0.0.1:8000`) — aucune config CORS nécessaire en local.

Ouvrez **http://localhost:5173** 🎉

---

## 👤 Comptes de démonstration

Le seeder crée les comptes suivants (mot de passe : **`password`**) :

| Rôle | E-mail | Mot de passe |
|------|--------|--------------|
| Administrateur | `admin@ram.ma` | `password` |
| Superviseur | `supervisor@ram.ma` | `password` |
| Étudiant | `salma@ram.ma` | `password` |
| Étudiant | `omar@ram.ma` | `password` |
| Étudiant | `imane@ram.ma` | `password` |

---

## 🔌 API REST

Base : `/api` · Auth : `Authorization: Bearer <token>`

| Méthode | Endpoint | Accès | Description |
|---------|----------|-------|-------------|
| POST | `/auth/login` | public | Connexion → JWT + utilisateur |
| GET | `/auth/me` | auth | Utilisateur courant |
| POST | `/auth/logout` | auth | Déconnexion (invalide le token) |
| POST | `/auth/refresh` | auth | Rafraîchit le token |
| GET | `/dashboard` | auth | Statistiques selon le rôle |
| GET | `/users` `?role=` | ADMIN | Liste des utilisateurs |
| POST | `/users` | ADMIN | Crée un superviseur / étudiant |
| PUT | `/users/{id}` | ADMIN | Modifie un utilisateur |
| PATCH | `/users/{id}/toggle-active` | ADMIN | Active / désactive |
| DELETE | `/users/{id}` | ADMIN | Supprime |
| GET | `/students` | ADMIN, SUPERVISOR | Étudiants actifs (affectation) |
| GET | `/projects` | auth | Projets (filtrés selon le rôle) |
| GET | `/projects/{id}` | auth | Détail (étudiants, progressions, commentaires) |
| POST | `/projects` | SUPERVISOR | Crée un projet |
| PUT | `/projects/{id}` | ADMIN, SUPERVISOR | Modifie |
| DELETE | `/projects/{id}` | ADMIN, SUPERVISOR | Supprime |
| POST | `/projects/{id}/students` | ADMIN, SUPERVISOR | Affecte des étudiants |
| GET | `/progress` `?project_id=` | auth | Progressions d'un projet / les siennes |
| POST | `/progress` | STUDENT | Soumet une progression (multipart : fichier) |
| DELETE | `/progress/{id}` | STUDENT (auteur), ADMIN | Supprime |
| GET | `/comments` `?progress_id=` | auth | Commentaires d'une progression |
| POST | `/comments` | ADMIN, SUPERVISOR | Ajoute un commentaire |
| DELETE | `/comments/{id}` | auteur, ADMIN | Supprime |

---

## 🗄️ Schéma de la base

- **roles** `(id, name)` — ADMIN, SUPERVISOR, STUDENT
- **users** `(id, name, email, password, role_id, is_active, timestamps)`
- **projects** `(id, title, description, status, start_date, end_date, supervisor_id, timestamps)`
  - `status` : `pending` · `in_progress` · `completed` · `cancelled`
- **project_student** `(id, project_id, student_id, assigned_at)` — pivot N–N
- **progress** `(id, student_id, project_id, title, description, file_path, figma_link, timestamps)`
- **comments** `(id, progress_id, supervisor_id, content, timestamps)`

---

## 🔐 Sécurité

- Tokens **JWT** (HS256), routes protégées par `auth:api`
- Mots de passe hachés (**bcrypt**)
- Validation systématique via **Form Requests**
- Contrôle d'accès par rôle (`role:…`) **et** autorisations au niveau objet
  (un superviseur ne gère que ses propres projets, un étudiant ne dépose que sur
  ses projets assignés)
- Uploads validés (type + taille max 10 Mo)

---

## ☁️ Stockage S3 (optionnel)

Les fichiers sont stockés sur le disque `public` par défaut. Pour AWS S3, renseignez
les variables `AWS_*` dans `.env`, passez `FILESYSTEM_DISK=s3`, et remplacez
`'public'` par `'s3'` dans `ProgressService`.

---

## 🎨 Thème

| | Couleur |
|---|---|
| Principale | Rouge Royal `#C8102E` |
| Accent | Rouge foncé `#8B0000` |
| Secondaire | Blanc `#FFFFFF` |

Défini comme thème Tailwind v4 (`src/index.css`) → utilitaires `bg-ram-red`, `text-ram-dark`, etc.

---

## 📦 Build de production

```bash
# Frontend
cd frontend && npm run build      # → dist/

# Backend
cd backend && php artisan config:cache && php artisan route:cache
```
