# Arreglao — Frontend

Aplicación web de Arreglao, construida con React, TypeScript, Vite y Tailwind CSS v4. La estructura agrupa las pantallas por funcionalidad dentro de `src/features` y mantiene los elementos compartidos en `src/components`.

## Ejecutar localmente

Desde `frontend/`:

```bash
npm install
npm run dev
```

Crea `frontend/.env` a partir de `.env.example` y configura la URL de la API:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

El backend debe estar disponible y permitir solicitudes con credenciales desde el origen de Vite (`http://localhost:5173`). No incluyas archivos `.env` ni credenciales reales en Git.

## Pantallas

| Ruta | Pantalla |
| --- | --- |
| `/` | Landing con servicios, pasos, verificación y planes profesionales |
| `/registro` | Registro con selector de rol (`CLIENT` / `PROFESSIONAL`) |
| `/login` | Inicio de sesión |
| `/perfil-profesional` | Configuración del perfil profesional con selección y vista previa de fotos |

La landing y el acceso siguen la propuesta visual v2. Registro y configuración del perfil adaptan la misma paleta y tipografía, ya que la propuesta no define esas pantallas en detalle.

## Autenticación

El cliente usa el contrato de Auth de NestJS:

1. Al abrir la aplicación, consulta `GET /auth/me` para recuperar la sesión de la cookie.
2. Antes de registro, login o logout, solicita `GET /auth/csrf` y envía el token en `X-CSRF-Token`.
3. Incluye `credentials: "include"` para que el navegador gestione la cookie `HttpOnly`.
4. Después de registro e inicio de sesión, consulta `GET /auth/me` para guardar el rol en memoria y decidir a qué pantalla navegar.
5. Al cerrar sesión, usa `POST /auth/logout`; el backend elimina las cookies.

El frontend no guarda el JWT en `localStorage` ni lo adjunta manualmente; el navegador envía la cookie. La ruta de perfil profesional exige sesión y rol `PROFESSIONAL`. Las fotos del perfil todavía solo tienen selección y vista previa local.

## Avance de la historia

**Avance estimado: 70%.** Las cuatro pantallas tienen una primera implementación responsive y el flujo de registro, login, recuperación de sesión y logout usa los endpoints de Auth. La historia aún no está completa porque falta la integración de fotos con Supabase Storage, un endpoint backend para guardar el perfil profesional y la validación visual y funcional con el backend.

### Completado

- Landing, registro, login y configuración inicial del perfil profesional.
- Sistema visual azul cobalto, azul noche y verde lima basado en la propuesta v2.
- Fotografía del hero servida como archivo local para no depender de enlaces externos.
- Registro con rol, datos de contacto y manejo de errores del API.
- Login, sesión mediante cookie `HttpOnly`, solicitud de CSRF, consulta de sesión y logout.
- Selector de fotos con vistas previas locales.

### Pendiente

- Confirmar el bucket, las políticas y las credenciales públicas necesarias para Supabase Storage.
- Subir la foto de perfil y las fotos del portafolio directamente a Supabase y enviar sus URL al backend.
- Crear en backend e integrar el endpoint y el DTO para guardar el perfil profesional.
- Revisar las pantallas en escritorio y móvil y validar registro/login contra el backend actualizado.

## Verificación

En el último cambio se ejecutó `git diff --check`; no reportó errores de formato. No se ejecutaron el build ni pruebas automatizadas.
