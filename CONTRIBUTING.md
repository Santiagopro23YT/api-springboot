# Guía de colaboración

Para consultar la arquitectura, el modelo de datos y los pasos de preparación del entorno, revisa el [README](README.md).

## Ramas

| Rama | Propósito |
|---|---|
| `dev` | Integración del trabajo de desarrollo. |
| `qa` | Verificación de los cambios integrados antes de promoverlos a la rama estable. |
| `main` | Estado estable aprobado del aplicativo. |

1. Crea la rama de trabajo a partir de `dev` y abre un Pull Request hacia `dev`.
2. Promueve los cambios de `dev` a `qa` mediante un Pull Request. Comprueba en `qa` el levantamiento de PostgreSQL en Docker, `/health`, los flujos CRUD (`GET`, `POST`, `PUT`, `DELETE`), la búsqueda con `@Query` y la integración con `front-end/`.
3. Promueve de `qa` a `main` mediante un Pull Request una vez aprobada la verificación. Si encuentras un problema, corrígelo en `dev` y repite la promoción.

El propietario puede autorizar publicaciones directas en `dev`. Consulta las [reglas de autoría y publicación](docs/COMMITS.md).

## Trabajo en copias aisladas

Trabaja siempre en copias aisladas para no alterar la copia principal ni los datos de desarrollo:

1. **Código:** crea cada rama de trabajo desde `dev` en una copia aislada con `git worktree`, y elimínala al integrar el cambio:

   ```bash
   git worktree add ../api-springboot-<rama> -b <rama> origin/dev
   git worktree remove ../api-springboot-<rama>
   ```

2. **Pruebas:** `mvnw test` usa el esquema aislado `pruebas` de PostgreSQL (`backend/src/test/resources/application.properties`). Crea las tablas al iniciar y las elimina al terminar, sin tocar los datos del esquema `public`.
3. **Datos:** usa solo datos ficticios en pruebas, ejemplos y capturas.

## Issues

- Usa un título específico e indica el módulo o capa afectada (`programas`, `aprendices`, `health`, `controller`, `repository`, `model`, `front-end` o `docker`).
- Para un error, describe los pasos para reproducirlo, el código HTTP (`200`, `201`, `400`, `404`, `500`) o mensaje mostrado y el resultado esperado.
- Para una mejora, explica la necesidad, el alcance y el resultado esperado.
- Usa datos ficticios en ejemplos, variables de plantilla y capturas; nunca expongas credenciales reales ni archivos `.env`.

## Pruebas locales en entorno controlado

Antes de abrir un Pull Request o promover cambios a `qa`:

1. Verifica que estás usando un archivo `.env` local derivado de `.env.example` (nunca confirmes `.env` en Git).
2. Comprueba que el contenedor de PostgreSQL esté activo con `docker compose ps` y que el volumen mantenga la persistencia.
3. Ejecuta las pruebas con `mvnw test` desde `backend/` en tu copia aislada.
4. Verifica que el backend responda en `GET /health` y prueba los endpoints `/api/programas`, `/api/aprendices` y `/api/aprendices/buscar?texto=...`.
5. Comprueba en el cliente web (`front-end/`) que la creación, listado, búsqueda, edición y eliminación funcionen sin errores de CORS y con mensajes claros ante errores HTTP (`400`, `404`, `500`).
6. Confirma que `git status` no incluya `.env`, `target/`, `node_modules/` ni temporales del IDE.

## Pull Requests

- Usa en la descripción dos secciones: **Objetivo**, con una frase sobre qué se integra y en qué rama, y **Cambios incorporados**, con un punto breve por cambio. No incluyas verificaciones ni pendientes. Referencia el Issue si existe.
- Comprueba que los archivos incluidos correspondan al alcance y que la rama de destino sea la correcta.
- Atiende las observaciones de revisión antes de integrar el cambio.
