# RAM Project Hub

Internship project management platform, built during my internship at the Digital Factory of Royal Air Maroc.

Supervisors create projects and assign interns, interns submit their progress, and administrators follow everything from one place.

**Stack:** Laravel 12 (REST API, JWT), React 19, Vite, Tailwind CSS 4, MySQL

[Version française](README.fr.md)

![Administrator dashboard](docs/screenshots/admin-dashboard.png)

The interface is in French. All names and data in the screenshots are fictional.

## What each role can do

| Role | Features |
|------|----------|
| Administrator | Creates, edits, disables and deletes accounts. Sees all projects, progress and statistics. |
| Supervisor | Creates and edits their own projects, assigns several interns, comments on progress. |
| Student (intern) | Sees assigned projects, submits progress with a file and a Figma link, reads comments. |

## Screenshots

| Supervisor: project details | Administrator: user management |
|---|---|
| ![Project details](docs/screenshots/supervisor-project.png) | ![User management](docs/screenshots/admin-users.png) |

| Student dashboard | Login |
|---|---|
| ![Student dashboard](docs/screenshots/student-dashboard.png) | ![Login](docs/screenshots/login.png) |

<img src="docs/screenshots/student-mobile.png" alt="Student dashboard on a phone" width="260">

## How it is built

```
backend/     Laravel 12 REST API
  Http/        controllers, form requests, API resources, role middleware
  Services/    business logic and authorization
  Repositories/  interfaces and their Eloquent implementations
frontend/    React 19 single-page app
  api/         Axios client and one module per domain
  context/     JWT session
  pages/       Login, Dashboard, Projects, ProjectDetail, Users
```

- **Thin controllers.** Controllers pass the work to services. Services read and write data through repository interfaces.
- **Two levels of access control.** A role middleware protects the routes. The services then check ownership, so a supervisor manages only their own projects and an intern submits only on projects assigned to them.
- **Validated input.** Form requests check every write, including the type and size (10 MB maximum) of uploaded files.

## Run it locally

You need PHP 8.2 or later (with `pdo_mysql`, `mbstring`, `openssl`, `sodium` and `fileinfo`), Composer 2, Node.js with npm, and MySQL 8 or MariaDB.

**1. Create the database**

```sql
CREATE DATABASE ram_project_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**2. Start the API**

```bash
cd backend
composer install
cp .env.example .env          # set DB_USERNAME and DB_PASSWORD if needed
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed    # tables, roles and demo data
php artisan storage:link
php artisan serve             # http://127.0.0.1:8000
```

**3. Start the front end**

```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

Vite forwards `/api` and `/storage` to the API, so there is no CORS setup to do locally.

**Demo accounts** (password: `password`, for local use only)

| Role | Email |
|------|-------|
| Administrator | `admin@ram.ma` |
| Supervisor | `supervisor@ram.ma` |
| Student | `salma@ram.ma` |

## Main API endpoints

All routes start with `/api` and expect `Authorization: Bearer <token>`, except the login.

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/auth/login` | Public |
| GET | `/dashboard` | All roles, content depends on the role |
| GET | `/projects`, `/projects/{id}` | All roles, filtered by role |
| POST | `/projects` | Supervisor |
| POST | `/projects/{id}/students` | Administrator, supervisor |
| POST | `/progress` | Student |
| POST | `/comments` | Administrator, supervisor |
| GET, POST, PUT, DELETE | `/users` | Administrator |

The full list and the database schema are in the [French README](README.fr.md).

## Author

Chouaib Hachki, full stack developer in Casablanca: [portfolio](https://chouaib-hachki.vercel.app) and [LinkedIn](https://www.linkedin.com/in/chouaib-hachki-283818296/)
