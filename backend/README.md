# Backend — Arreglao

Backend construido con NestJS y TypeScript, organizado para seguir Clean Architecture.

## Requisitos

- Node.js 22.12 o superior (recomendado Node.js 24 LTS)
- npm
- Acceso a una base PostgreSQL, por ejemplo Supabase
- Credenciales PostgreSQL proporcionadas de forma privada

## Inicio rápido

Desde la raíz del repositorio:

```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```

No ejecutes el backend desde el repositorio raíz con `npm run start:dev`; ese script existe dentro de `backend/`.

La configuración de entorno se carga desde `backend/.env`, aunque el proceso se lance desde la raíz del repositorio con `npm --prefix backend run start:dev`.

## Variables de entorno

Edita `backend/.env` y reemplaza todos los valores de ejemplo:

- `NODE_ENV`: `development`, `test` o `production`; predeterminado `development`.
- `PORT`: puerto HTTP; predeterminado `3000`.
- `DATABASE_URL`: URL del Transaction Pooler de Supabase para la API.
- `DIRECT_URL`: URL de conexión directa de PostgreSQL para comandos de Prisma y migraciones.
- `JWT_SECRET`: secreto aleatorio de al menos 32 caracteres para firmar y verificar tokens.

Ejemplo de forma, nunca uses credenciales reales en el repositorio:

```dotenv
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://USUARIO:PASSWORD@HOST_POOLER:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://USUARIO:PASSWORD@HOST_DIRECTO:5432/postgres"
JWT_SECRET="reemplaza-por-un-secreto-aleatorio-de-al-menos-32-caracteres"
```

No confirmes `.env`. La plantilla `.env.example` sí puede versionarse y debe conservar valores ficticios.

## Instalación y ejecución

```bash
cd backend
npm install
npm run start:dev
```

La primera ejecución genera el cliente de Prisma antes de iniciar Nest.

Puedes arrancarlo también desde la raíz:

```bash
npm --prefix backend run start:dev
```

Al iniciar correctamente:

- API: `http://localhost:3000/api/v1`
- Swagger: `http://localhost:3000/docs`
- OpenAPI JSON: `http://localhost:3000/docs-json`

## Verificar la base de datos

El chequeo ejecuta `prisma generate` y luego `SELECT 1`. No crea tablas, no aplica migraciones y no modifica registros:

```bash
cd backend
npm run db:check
```

Una salida exitosa es:

```text
Conexión Prisma/PostgreSQL verificada con SELECT 1.
```

## Arquitectura

```text
src/
├── main.ts
├── app.module.ts
├── shared/
│   ├── config/
│   └── infrastructure/database/prisma/
└── modules/
    └── health/
        ├── domain/
        ├── application/use-cases/
        └── interface/http/
```

### Reglas de dependencia

- `Domain`: entidades y reglas de negocio, sin frameworks ni infraestructura.
- `Application`: casos de uso y contratos de aplicación.
- `Infrastructure`: Prisma, Supabase y adaptadores externos.
- `Interface`: controladores HTTP, DTO y Swagger.

Las dependencias apuntan hacia el dominio. Domain y Application no deben importar Prisma, PostgreSQL ni Supabase.

## API

- Versión global: `/api/v1`
- Swagger: `http://localhost:3000/docs`
- OpenAPI JSON: `http://localhost:3000/docs-json`
- Salud: `GET /api/v1/health/live`
- Disponibilidad: `GET /api/v1/health/ready`
- Registro: `POST /api/v1/auth/register` (acepta `CLIENT` o `PROFESSIONAL`; exige `fullName`, `email`, `password`, `phone` y `city`)
- Inicio de sesión: `POST /api/v1/auth/login`
- Perfil autenticado: `GET /api/v1/auth/me` (Bearer JWT)

Los JWT tienen una vigencia de 15 minutos e incluyen `user_id` y `role`. Las rutas pueden protegerse con `JwtAuthGuard` y `RolesGuard`, usando el decorador `@Roles(...)`. El registro público rechaza `ADMIN`; ese rol debe asignarse por un flujo administrativo controlado.

### Contrato de salud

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

**Ready — 503 Service Unavailable**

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

## Verificación

Desde `backend/`:

```bash
npm run build
npm test
npm run test:e2e
npm run lint
```

Desde la raíz:

```bash
npm --prefix backend run build
npm --prefix backend test
npm --prefix backend run test:e2e
npm --prefix backend run lint
```

Las pruebas unitarias y e2e usan mocks para Prisma y no requieren una conexión real a Supabase.
