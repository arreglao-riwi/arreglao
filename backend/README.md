# Arreglao Backend

Backend built with NestJS and TypeScript, organized according to Clean Architecture.

## Requirements

- Node.js 22.12 or later (Node.js 24 LTS recommended)
- npm
- Access to a PostgreSQL database, such as Supabase
- PostgreSQL credentials provided privately

## Quick Start

From the repository root:

```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```

Do not run the backend from the repository root with `npm run start:dev`; that script is defined inside `backend/`.

Environment variables are loaded from `backend/.env`, even when the process is started from the repository root with `npm --prefix backend run start:dev`.

## Environment Variables

Edit `backend/.env` and replace all example values:

- `NODE_ENV`: `development`, `test`, or `production`; defaults to `development`.
- `PORT`: HTTP port; defaults to `3000`.
- `DATABASE_URL`: required outside tests; Supabase Transaction Pooler URL used by the API.
- `DIRECT_URL`: Direct PostgreSQL connection URL for Prisma commands and migrations.
- `JWT_SECRET`: required outside tests; random secret of at least 32 characters used to sign and verify tokens.
- `FRONTEND_ORIGIN`: required outside tests; browser origin for credentialed CORS. Set it to `http://localhost:5173` for local development.
- `AUTH_COOKIE_SAME_SITE`: cookie policy, `strict`, `lax`, or `none`; defaults to `lax`. `none` requires Secure cookies.
- `AI_DAMAGE_CLASSIFICATION_URL`: optional HTTP endpoint implementing the `damage_classification` envelope. When missing or unavailable, creation continues with the safe classification fallback.
- `AI_PRICE_ESTIMATE_URL`: optional HTTP endpoint implementing the `price_estimate` envelope. When missing or unavailable, creation continues with the safe zero-range fallback.
- `AI_TIMEOUT_MS`: AI request timeout in milliseconds; defaults to `2500` so model outages do not block publishing.

Example format only; never commit real credentials to the repository:

```dotenv
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://USER:PASSWORD@POOLER_HOST:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://USER:PASSWORD@DIRECT_HOST:5432/postgres"
JWT_SECRET="replace-with-a-random-secret-at-least-32-characters"
FRONTEND_ORIGIN="http://localhost:5173"
AUTH_COOKIE_SAME_SITE=lax
AI_DAMAGE_CLASSIFICATION_URL="http://localhost:8000/damage-classification"
AI_PRICE_ESTIMATE_URL="http://localhost:8000/price-estimate"
AI_TIMEOUT_MS=2500
```

Do not commit `.env`. The `.env.example` template may be versioned and must contain placeholder values only.

## Installation and Running

```bash
cd backend
npm install
npm run start:dev
```

The first run generates the Prisma client before starting Nest.

You can also start it from the repository root:

```bash
npm --prefix backend run start:dev
```

When the server starts successfully:

- API: `http://localhost:3000/api/v1`
- Swagger: `http://localhost:3000/docs`
- OpenAPI JSON: `http://localhost:3000/docs-json`

## Database Check

The check runs `prisma generate` followed by `SELECT 1`. It does not create tables, apply migrations, or modify records:

```bash
cd backend
npm run db:check
```

Successful output:

```text
Prisma/PostgreSQL connection verified with SELECT 1.
```

## Database Changes

`database/schema.sql` is the source of truth for the database structure. This project does not use Prisma migrations: `prisma/schema.prisma` only describes the existing tables so the Prisma client can use them.

To change the structure:

1. Agree on the change with the team, because everyone shares the same Supabase database.
2. Run the SQL change (for example, `ALTER TABLE ...`) in the Supabase SQL Editor.
3. Update `database/schema.sql` so it creates the same structure from scratch.
4. Update `prisma/schema.prisma` to match and run `npx prisma generate`.
5. Commit both files in the same PR and include the SQL from step 2 in the PR description.

Check that `schema.prisma` matches the database. This command is read-only and does not change anything:

```bash
cd backend
npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma
```

The expected output is `No difference detected.` Prisma does not model CHECK constraints, so they are not compared: keep them in `database/schema.sql`.

### Commands That Must Never Run Against Supabase

- `npx prisma migrate dev`: there are no migrations, so Prisma treats the existing tables as drift and offers to reset the database, deleting all data.
- `npx prisma migrate reset`: drops and recreates the database.
- `npx prisma db push`: changes the database directly to match `schema.prisma` and can drop tables or columns.

If the Supabase direct host in `DIRECT_URL` cannot be reached (direct connections use IPv6), use the Supabase **Session Pooler** connection string (pooler host, port `5432`) as `DIRECT_URL`.

## Architecture

```text
src/
├── main.ts
├── app.module.ts
├── shared/
│   ├── config/
│   └── infrastructure/database/prisma/
└── modules/
  ├── auth/
  │   ├── domain/
  │   ├── application/
  │   └── interface/http/
    └── health/
        ├── domain/
        ├── application/use-cases/
        └── interface/http/
```

### Dependency Rules

- `Domain`: entities and business rules, without framework or infrastructure dependencies.
- `Application`: use cases and application contracts.
- `Infrastructure`: Prisma, Supabase, and external adapters.
- `Interface`: HTTP controllers, DTOs, and Swagger.

Dependencies point inward toward the domain. Domain and Application must not import Prisma, PostgreSQL, or Supabase.

## API

- Global prefix: `/api/v1`
- Swagger: `http://localhost:3000/docs`
- OpenAPI JSON: `http://localhost:3000/docs-json`
- Liveness: `GET /api/v1/health/live`
- Readiness: `GET /api/v1/health/ready`
- Registration: `POST /api/v1/auth/register` (accepts `CLIENT` or `PROFESSIONAL`; requires `fullName`, `email`, `password`, `phone`, and `city`; `address` is optional)
- Login: `POST /api/v1/auth/login`
- CSRF token: `GET /api/v1/auth/csrf`
- Authenticated profile: `GET /api/v1/auth/me` (HttpOnly session cookie)
- Logout: `POST /api/v1/auth/logout` (requires CSRF token)
- Create service request: `POST /api/v1/service-requests` (CLIENT only, requires CSRF token; multipart fields `description`, `serviceAddress`, `zoneId`, and optional `damagePhoto`)

Service request creation uses the strict AI envelopes from `ai/docs/JSON_CONTRACTS.md`, sends up to 20 historical prices for the classified category and selected zone, and persists the request as `OPEN`. AI failure or an invalid envelope uses safe fallback values and does not block creation. The image field is optional until the shared storage and image-sanitizer adapter from PR #12 is integrated; a supplied photo is never accepted as a client-provided URL.

Registration and login set a 15-minute `HttpOnly` cookie containing the signed JWT (`user_id` and `role`); the token is not returned in the response body. The browser retains the cookie across page reloads, so reload does not end the session; users must sign in again after the cookie expires or is cleared. Browser clients must send requests with credentials enabled. Before registration, login, or logout, call `GET /api/v1/auth/csrf`, keep the returned CSRF cookie, and send the returned token in the `X-CSRF-Token` header. The CSRF cookie is JavaScript-readable; the session cookie is not. CORS allows the configured `FRONTEND_ORIGIN` with credentials. Use HTTPS in production. For cross-site deployments, set `AUTH_COOKIE_SAME_SITE=none` and serve over HTTPS.

Browser client example:

```ts
const csrfResponse = await fetch('http://localhost:3000/api/v1/auth/csrf', {
  credentials: 'include',
});
const { csrfToken } = await csrfResponse.json();

await fetch('http://localhost:3000/api/v1/auth/login', {
  method: 'POST',
  credentials: 'include',
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': csrfToken,
  },
  body: JSON.stringify({ email: 'alex.morgan@example.com', password: 'StrongPass123!' }),
});
```

Routes can be protected with `JwtAuthGuard` and `RolesGuard`, using the `@Roles(...)` decorator. Public registration rejects `ADMIN`; that role must be assigned through a controlled administrative process.

### Health Response Contract

**Live — 200 OK**

```json
{
  "status": "ok",
  "checks": {
    "process": "ok"
  }
}
```

**Ready — 200 OK**

```json
{
  "status": "ok",
  "checks": {
    "process": "ok",
    "database": "ok"
  }
}
```

**Readiness — 503 Service Unavailable**

```json
{
  "status": "degraded",
  "checks": {
    "process": "ok",
    "database": "unavailable"
  },
  "statusCode": 503
}
```

## Verification

From `backend/`:

```bash
npm run build
npm test
npm run test:e2e
npm run lint
```

From the repository root:

```bash
npm --prefix backend run build
npm --prefix backend test
npm --prefix backend run test:e2e
npm --prefix backend run lint
```

Unit and end-to-end tests use Prisma mocks and do not require a live Supabase connection.
