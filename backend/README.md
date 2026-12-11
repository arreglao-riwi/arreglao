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

La integración con el pooler de Supabase aún no está activa porque no se dispone de sus credenciales ni URL. Cuando estén disponibles se configurarán `DATABASE_URL` y, para migraciones directas si se usan, `DIRECT_URL`.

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
