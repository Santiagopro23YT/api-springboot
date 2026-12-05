# Gestión Académica SENA

Aplicación web con **arquitectura por capas** que migra el prototipo previo (`json-server`) hacia **Spring Boot**, **PostgreSQL en Docker** y un cliente web (`front-end/`).

> **Estado actual:** Docker (`postgres:16-alpine`), `.env` / `.env.example`, `GET /health`, CORS y la API REST de `programas` y `aprendices` (CRUD, búsqueda con `@Query` y manejo de errores HTTP) están funcionando, junto con el cliente web `front-end/` conectado al backend.

## Arquitectura

- **Presentación (`front-end/`):** HTML, CSS y JavaScript (módulos ES). `js/app.js` centraliza las peticiones `fetch` a `http://localhost:8080/api` y `js/ui.js` gestiona la interfaz; no accede directamente a la base de datos.
- **Backend (`backend/` — Java / Spring Boot):** `controller`, `repository` (Spring Data JPA + `@Query`), `model` y `exception` (respuestas de error uniformes).
- **Datos (`docker-compose.yml`):** PostgreSQL con volumen persistente `postgres_data`.

## Modelo y endpoints

- **`programas`** (`id`, `nombre`, `codigo`, `nivel`, `duracion`, `estado`) → `/api/programas` (`GET`, `GET /{id}`, `POST`, `PUT`, `PATCH`, `DELETE`)
- **`aprendices`** (`id`, `documento`, `nombres`, `apellidos`, `correo`, `telefono`, `fechaNacimiento`, `ciudad`, `estado`) → `/api/aprendices` (`GET`, `GET /{id}`, `POST`, `PUT`, `PATCH`, `DELETE`) y `GET /api/aprendices/buscar?texto=...` (nombre, apellido o documento)
- **Estado del servidor** → `GET /health`

Respuestas: `200` (consulta, actualización o eliminación), `201` (creación), `400` (datos inválidos), `404` (registro inexistente), `409` (documento, correo o código duplicado) y `500` (error interno). Los errores devuelven JSON con `status`, `error` (mensaje para el usuario) y, en validaciones, `detalles` por campo.

## Ejecución local

1. **Variables de entorno:** copia `.env.example` a `.env` y define `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST` y `DB_PORT` (usa otro puerto como `5433` si el `5432` ya está ocupado en tu equipo).
2. **Base de datos:**

   ```bash
   docker compose up -d
   ```

3. **Backend (desde `backend/`):**
   - **Windows:** `.\mvnw.cmd spring-boot:run`
   - **Linux / macOS:** `./mvnw spring-boot:run`

4. **Pruebas (con PostgreSQL activo):** `.\mvnw.cmd test` en Windows o `./mvnw test` en Linux / macOS.
5. **Comprobación:** consulta `http://localhost:8080/health` (debe responder `200 OK`).
6. **Cliente web:** con el backend activo, sirve `front-end/` desde un servidor local (los módulos ES no funcionan abriendo el archivo directamente):
   - **Windows:** `py -m http.server 5500 --directory front-end`
   - **Linux / macOS:** `python3 -m http.server 5500 --directory front-end`
   - También sirve la extensión *Live Server* de VS Code.

   Abre `http://localhost:5500` para listar, crear, editar, cambiar el estado, buscar y eliminar programas y aprendices. La búsqueda de aprendices consulta `GET /api/aprendices/buscar` sin distinguir mayúsculas ni tildes.

## Evidencias de funcionamiento

| # | Evidencia | Captura |
|---|---|---|
| 1 | Contenedor de PostgreSQL activo (`docker compose ps`) | [01-postgresql-docker.png](docs/evidencias/01-postgresql-docker.png) |
| 2 | Respuesta de `GET /health` | [02-health.png](docs/evidencias/02-health.png) |
| 3 | Formulario de creación de un aprendiz en el cliente web | [03-crear-aprendiz-formulario.png](docs/evidencias/03-crear-aprendiz-formulario.png) |
| 4 | Aprendiz creado (`201`) | [04-aprendiz-creado.png](docs/evidencias/04-aprendiz-creado.png) |
| 5 | Edición del aprendiz (ciudad) | [05-editar-aprendiz.png](docs/evidencias/05-editar-aprendiz.png) |
| 6 | Aprendiz actualizado (`200`) | [06-aprendiz-actualizado.png](docs/evidencias/06-aprendiz-actualizado.png) |
| 7 | Búsqueda sin tildes con `GET /api/aprendices/buscar` | [07-busqueda-aprendiz.png](docs/evidencias/07-busqueda-aprendiz.png) |
| 8 | Registros reflejados en PostgreSQL (`psql`) | [08-registros-postgresql.png](docs/evidencias/08-registros-postgresql.png) |

## Documentación

- [Guía de colaboración](CONTRIBUTING.md) · [Convenciones de commits](docs/COMMITS.md) · [Historial de cambios](CHANGELOG.md)
