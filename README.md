# PixelForge Nexus

Secure full-stack role-based project management system for a game development company.

## 1) Tech Stack
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Database: PostgreSQL
- Auth: JWT (short-lived access token) + CSRF token validation
- Password hashing: bcrypt

## 2) Security Controls Implemented
- `helmet` security headers
- Global + login-specific rate limiting (`express-rate-limit`)
- Strict role-based authorization middleware on every protected endpoint
- Admin-only registration (no public signup route)
- JWT verification with expiration checks
- Password hashing (`bcrypt`, configurable rounds)
- Input validation (`express-validator`) and sanitization (`xss`)
- Parameterized SQL queries (`pg`) to mitigate SQL Injection
- CSRF protections:
  - Trusted-origin validation for unsafe methods
  - `X-CSRF-Token` header required for state-changing requests
- Secure file uploads:
  - MIME + extension allowlist (`pdf`, `doc`, `docx`)
  - Max file size limit
  - Randomized stored filenames
  - File download only through authorized API route
- Centralized error handling that avoids leaking sensitive internals

## 3) Folder Structure
```text
PixelForge Nexus/
  backend/
    db/
      schema.sql
    scripts/
      initDb.js
      seedAdmin.js
    src/
      config/
        env.js
      constants/
        roles.js
      controllers/
        authController.js
        documentController.js
        projectController.js
        settingsController.js
        userController.js
      db/
        pool.js
        query.js
      middleware/
        applySecurity.js
        authenticate.js
        errorHandler.js
        handleValidationErrors.js
        notFoundHandler.js
        requireCsrf.js
        requireRoles.js
        sanitizeRequest.js
        upload.js
      routes/
        authRoutes.js
        documentRoutes.js
        index.js
        projectRoutes.js
        settingsRoutes.js
        teamRoutes.js
        userRoutes.js
        validators.js
      utils/
        ApiError.js
        asyncHandler.js
        projectPermissions.js
        sanitize.js
      app.js
      server.js
    uploads/
      .gitkeep
    .env.example
    package.json
  frontend/
    src/
      api/client.js
      components/
      context/AuthContext.jsx
      pages/
      utils/roles.js
      App.jsx
      index.css
      main.jsx
    index.html
    package.json
    postcss.config.js
    tailwind.config.js
    vite.config.js
  docker-compose.yml
  .gitignore
```

## 4) Database Schema
Defined in `backend/db/schema.sql`.

Tables:
- `users`:
  - `id`, `name`, `email`, `password_hash`, `role`, timestamps
- `projects`:
  - `id`, `name`, `description`, `deadline`, `status`, `lead_id`, `created_by`, timestamps
- `assignments`:
  - `id`, `project_id`, `user_id`, `assigned_by`, `created_at`
- `documents`:
  - `id`, `project_id`, `original_name`, `stored_name`, `mime_type`, `file_size`, `file_path`, `uploaded_by`, `upload_date`

## 5) API Routes List
Base URL: `http://localhost:4000/api`

Public:
- `GET /health`
- `POST /auth/login`

Protected (JWT + CSRF for unsafe methods):

Users:
- `GET /users` (ADMIN)
- `POST /users` (ADMIN)
- `PATCH /users/:id` (ADMIN)
- `DELETE /users/:id` (ADMIN)

Team:
- `GET /team/developers` (ADMIN, PROJECT_LEAD)

Projects:
- `GET /projects` (all authenticated roles, scoped by role)
- `GET /projects/:id` (authorized project members only)
- `POST /projects` (ADMIN)
- `PATCH /projects/:id/complete` (ADMIN)
- `DELETE /projects/:id` (ADMIN)
- `POST /projects/:id/assignments` (ADMIN, PROJECT_LEAD owner)
- `DELETE /projects/:id/assignments/:userId` (ADMIN, PROJECT_LEAD owner)

Documents:
- `GET /projects/:id/documents` (authorized project members)
- `POST /projects/:id/documents` (ADMIN, PROJECT_LEAD owner)
- `GET /documents/:id/download` (authorized project members)

Account Settings:
- `GET /settings/me`
- `PATCH /settings/password`

## 6) RBAC Middleware
Implemented in:
- `backend/src/middleware/requireRoles.js`
- `backend/src/middleware/authenticate.js`
- `backend/src/utils/projectPermissions.js`

Behavior:
- Verifies JWT for all protected routes.
- Enforces required roles per endpoint.
- Enforces project-level object authorization (ownership/assignment checks).

## 7) Setup Instructions

### Prerequisites
- Node.js 20+
- PostgreSQL 15+ (or Docker)

### Start PostgreSQL (option A: Docker)
```bash
docker compose up -d
```

### Backend Setup
```bash
cd backend
cp .env.example .env
npm install
npm run db:init
npm run db:seed
npm run dev
```

### Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

## 8) Example Admin Credentials
Seeded by `npm run db:seed` (from backend defaults):
- Email: `admin@pixelforge.local`
- Password: `Admin#12345Secure`

You can override these via backend `.env`:
- `ADMIN_DEFAULT_NAME`
- `ADMIN_DEFAULT_EMAIL`
- `ADMIN_DEFAULT_PASSWORD`

## 9) Notes for University Submission
- This project intentionally demonstrates OWASP-oriented protections in code comments and middleware design.
- For production deployment, add HTTPS termination, centralized logging/monitoring, secret manager integration, and refresh-token/session revocation strategy.
# PixelForge-Nexus
