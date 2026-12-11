# Backend — Arreglao

Backend construido con NestJS y TypeScript, organizado para seguir Clean Architecture.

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

Las dependencias apuntan hacia el dominio. Domain y Application no deben importar Prisma, Postgres ni Supabase.

## API

- Versión global: `/api/v1`
- Swagger: `http://localhost:3000/docs`
- OpenAPI JSON: `http://localhost:3000/docs-json`
- Salud: `GET /api/v1/health/live`

### Contrato de salud

```json
{
  "status": "ok",
  "checks": {
    "process": "ok"
  }
}
```

## Variables de entorno

```bash
cp .env.example .env
```

Variables actuales:

- `NODE_ENV`: entorno de ejecución.
- `PORT`: puerto HTTP; actualmente `3000`.

Prisma usa `DATABASE_URL` para las conexiones de la API y `DIRECT_URL` para comandos CLI y migraciones. No se ejecutan migraciones automáticamente al iniciar el backend.

### Verificar conexión a PostgreSQL

Configura las URLs reales en `.env` y no las compartas ni las subas al repositorio. Ejecuta `npm run db:check` desde `backend/`: genera Prisma Client y ejecuta únicamente `SELECT 1`. El comando no crea tablas ni modifica registros.

## Instalación y ejecución

```bash
npm install
npm run start:dev
```

## Verificación

```bash
npm run build
npm run test
npm run test:e2e
```
