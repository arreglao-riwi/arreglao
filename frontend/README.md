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

La landing y el acceso siguen los patrones visuales del ZIP de Stitch. El ZIP no incluye diseños dedicados para registro y configuración del perfil, así que esas pantallas adaptan el mismo sistema visual.

## Autenticación

El cliente usa el contrato de Auth de NestJS:

1. Solicita `GET /auth/csrf`.
2. Envía el token CSRF en `X-CSRF-Token` al hacer `POST /auth/register` o `POST /auth/login`.
3. Incluye `credentials: "include"` en las solicitudes para que el navegador gestione la cookie de sesión `HttpOnly`.
4. Consulta `GET /auth/me` después del login para identificar el rol.

El frontend no guarda el JWT en `localStorage` ni lo adjunta manualmente; el navegador envía la cookie. Las fotos del perfil todavía solo tienen selección y vista previa local.

## Avance de la historia

**Avance estimado: 65%.** Las cuatro pantallas tienen una primera implementación responsive y registro/login están conectados al contrato de Auth. La historia aún no está completa porque falta la integración de fotos con Supabase Storage, el guardado del perfil profesional y la validación visual y funcional del flujo completo con el backend.

### Completado

- Landing, registro, login y configuración inicial del perfil profesional.
- Sistema visual con paleta, tipografías, fotografías y espaciado basados en Stitch.
- Registro con rol, datos de contacto y manejo de errores del API.
- Login, sesión mediante cookie `HttpOnly` y solicitud de CSRF.
- Selector de fotos con vistas previas locales.

### Pendiente

- Confirmar el bucket, las políticas y las credenciales públicas necesarias para Supabase Storage.
- Subir la foto de perfil y las fotos del portafolio directamente a Supabase y enviar sus URL al backend.
- Confirmar e integrar el endpoint y el DTO para guardar el perfil profesional.
- Revisar las pantallas en escritorio y móvil y validar registro/login contra el backend actualizado.

## Verificación

En el último cambio se ejecutó `git diff --check`; no reportó errores de formato. No se ejecutaron el build ni pruebas automatizadas.
