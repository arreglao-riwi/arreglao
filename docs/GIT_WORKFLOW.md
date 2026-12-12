# Guía de Flujo de Trabajo Git y Reglas de Ramas — Arreglao

Este proyecto utiliza un **Monorepo** con una estrategia **GitFlow simplificada**. Por normativa de evaluación, **está estrictamente prohibido hacer `git push` directo a las ramas `main` o `develop`**. Toda integración debe realizarse mediante **Pull Request (PR)** revisado y aprobado.

---

## 1. Estructura del Repositorio

Cada integrante debe trabajar exclusivamente dentro de la carpeta correspondiente a su módulo para evitar conflictos de fusión:

* `/database` — Esquemas SQL (3FN), migraciones, datos semilla (*seeds*) y diagramas ER.
* `/backend` — API en Node.js estructurada bajo Clean Architecture.
* `/frontend` — Aplicación web en TypeScript.
* `/ai` — Módulo de prompts, procesamiento multimodal y esquemas JSON de salida.
* `/docs` — Documentación técnica, contratos de API y evidencias.

---

## 2. Jerarquía de Ramas

1. **`main` (Producción — Protegida):**
   * Contiene únicamente código estable, probado y desplegado en la nube.
   * Solo recibe cambios desde `develop` al finalizar cada Sprint o hito importante.
2. **`develop` (Integración — Protegida):**
   * Rama principal de desarrollo donde convergen las funcionalidades terminadas del Sprint.
   * Toda rama de trabajo debe nacer desde `develop` actualizada y apuntar de vuelta a `develop` en su Pull Request.
3. **Ramas de trabajo temporal (Creadas por cada desarrollador):**
   * Deben seguir obligatoriamente el formato: `<tipo>/<area>-<descripcion-corta>` (en minúsculas y separadas por guiones).

### Prefijos permitidos (`<tipo>`):
* `feat/` — Nueva funcionalidad o historia de usuario.
* `fix/` — Corrección de un error o bug.
* `docs/` — Cambios únicamente en documentación, contratos o README.
* `refactor/` — Mejora interna de código sin alterar funcionalidad.
* `chore/` — Configuración de entorno, dependencias o estructura inicial.

### Ejemplos válidos de nombres de ramas:
* `feat/db-initial-schema`
* `feat/back-clean-architecture-setup`
* `feat/front-auth-screens`
* `feat/ai-damage-classifier`
* `fix/back-quote-expiration-validation`

---

## 3. Convención de Commits

Para mantener trazabilidad individual en el historial de Git, los mensajes de commit deben ser claros y seguir el estándar **Conventional Commits**:

```text
<tipo>(<area>): <descripción breve en imperativo>
```
Ademas de eso todos los commits deberan estar en inglés

**Ejemplos:**

* `feat(db): add 3NF relational tables and seed data`
* `feat(back): implement user registration use case`
* `fix(front): resolve responsive layout issue on quotes card`
* `docs(ai): add JSON output schemas for price estimation`

## 4. Ciclo de Vida para Subir Cambios (Paso a Paso)

1. **Actualizar `develop` local antes de empezar cualquier tarea:**

```bash
git checkout develop
git pull origin develop
```

2. **Crear tu rama desde `develop`:**

```bash
git checkout -b feat/area-nombre-tarea
```

3. **Trabajar en tu carpeta asignada y hacer commits frecuentes:**

```bash
git add .
git commit -m "feat(area): descripcion clara del cambio"
```

4. **Subir tu rama al repositorio remoto:**

```bash
git push -u origin feat/area-nombre-tarea
```

5. **Abrir el Pull Request (PR) en GitHub:**
   * **Base:** `develop` ← **Compare:** `feat/area-nombre-tarea`
   * **Título:** `tipo(area): descripcion del ultimo commit hecho`
   * **Descripción:** Explicar brevemente qué se hizo, cómo probarlo y adjuntar captura si es interfaz o endpoint.
   * **Reviewer:** Asignar al par técnico de tu área o al Scrum Master.

6. **Fusión y limpieza:**
   * Una vez aprobado el PR, hacer **Squash and merge** (o *Merge pull request*) hacia `develop` y eliminar la rama temporal.

## 5. Reglas de Revisión y Cierre

* **Ningún PR se auto-aprueba:** Al menos dos compañeros deben revisar que el código no rompa la estructura y cumpla los criterios de aceptación.
* **Cero credenciales en el repo:** Prohibido subir archivos `.env`, llaves de API o contraseñas. Usar siempre `.env.example`.
* **Congelamiento pre-sustentación:** Por regla de RIWI, ningún commit o merge podrá realizarse dentro de las **2 horas previas** al inicio de las sustentaciones.

