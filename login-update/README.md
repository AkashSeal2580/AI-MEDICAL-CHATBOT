# MedAI authentication integration (Phase 1)

This folder contains the Spring Boot authentication service and the React integration used by the main `src/` application.

## Architecture

- React/Vite runs on `http://localhost:5173`.
- Spring Boot authentication runs on `http://localhost:8081`.
- FastAPI remains a separate AI service on `http://localhost:8000`.
- MySQL stores user accounts. Passwords are stored as BCrypt hashes.
- Login and registration return a signed JWT that expires after one hour.
- Public registration always creates a `PATIENT`; it cannot create an admin account.
- `/api/admin/**` is restricted to `ROLE_ADMIN`.

## Requirements

- Java 21+
- Maven 3.9+
- MySQL 8+
- Node.js 20+

## 1. Create the database

```sql
CREATE DATABASE medai CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

The application can also create the database when the MySQL account has permission, because `createDatabaseIfNotExist=true` is enabled.

## 2. Configure Spring Boot environment

Copy `.env.example` to your own environment configuration. Spring Boot does not automatically load `.env` files. Set these as operating-system environment variables, or use your IDE's Run Configuration environment variables:

- `DB_USER`
- `DB_PASSWORD`
- `JWT_SECRET` (at least 32 bytes; generate with `openssl rand -base64 48`)
- optionally `DB_URL`, `AUTH_PORT`, `CORS_ALLOWED_ORIGINS`

Never commit real credentials or JWT secrets.

## 3. Start Spring Boot

From `login-update/auth-service`:

```bash
mvn spring-boot:run
```

The service listens on port 8081 by default.

## 4. Configure and start React

In the project root, copy `.env.example` to `.env` and set `VITE_AUTH_API_BASE_URL` and `VITE_API_BASE_URL` if your services use different URLs. Then:

```bash
npm install
npm run dev
```

## 5. Test the authentication flow

- Register at `/register` using a password of at least 8 characters.
- Sign out and try to sign in with the correct password.
- Try an incorrect password; the server should return `401` and the UI should show an error.
- Registering the same email again should return `409`.
- Refresh the page; React validates the stored JWT through `/api/auth/me`.

Endpoints:

- `POST /api/auth/register` — public; creates PATIENT only.
- `POST /api/auth/login` — public.
- `GET /api/auth/me` — requires `Authorization: Bearer <JWT>`.
- `/api/admin/**` — requires `ROLE_ADMIN`.

## 6. Create an administrator

Do not add a public admin-registration option. First register a normal account, then promote that account manually from a trusted MySQL admin session:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

The user must sign out and sign in again to receive a JWT containing the updated role.

## Important current limitations

- This phase secures registration/login and provides role claims. It does not yet move consultation history into MySQL.
- FastAPI endpoints are still separate and are not yet validating this JWT. Do not expose the services publicly until the next integration phase adds token verification and per-user access checks to the AI service.
- JWT is stored in browser localStorage for this starter. For a production deployment, consider secure, HttpOnly, SameSite cookies, HTTPS, refresh-token rotation, account recovery, email verification, and audit logging.
- Add rate limiting and account lockout before public deployment.
