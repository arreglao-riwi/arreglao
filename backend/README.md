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
- `DATABASE_URL`: Supabase Transaction Pooler URL used by the API.
- `DIRECT_URL`: Direct PostgreSQL connection URL for Prisma commands and migrations.
- `JWT_SECRET`: random secret of at least 32 characters used to sign and verify tokens.

Example format only; never commit real credentials to the repository:

```dotenv
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://USER:PASSWORD@POOLER_HOST:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://USER:PASSWORD@DIRECT_HOST:5432/postgres"
JWT_SECRET="replace-with-a-random-secret-at-least-32-characters"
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
- Authenticated profile: `GET /api/v1/auth/me` (Bearer JWT)

JWTs expire after 15 minutes and include `user_id` and `role`. Routes can be protected with `JwtAuthGuard` and `RolesGuard`, using the `@Roles(...)` decorator. Public registration rejects `ADMIN`; that role must be assigned through a controlled administrative process.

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
