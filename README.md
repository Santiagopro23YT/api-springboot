# Gestión Académica SENA

Aplicación web con **arquitectura por capas** que migra el prototipo previo (`json-server`) hacia **Spring Boot**, **PostgreSQL en Docker** y un cliente web (`front-end/`).

> **Estado actual:** Docker (`postgres:16-alpine`), `.env` / `.env.example`, `GET /health`, CORS y la API REST de `programas` y `aprendices` (CRUD, búsqueda con `@Query` y manejo de errores HTTP) están funcionando. Queda pendiente la integración con `front-end/`.

## Arquitectura

- **Presentación (`front-end/`):** HTML, CSS y JavaScript comunicándose por HTTP sin errores de CORS *(pendiente de integrar)*.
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
5. **Comprobación:** consulta `http://localhost:8080/health` (debe responder `200 OK`). Cuando se integre `front-end/`, ábrelo desde un servidor local.

## Documentación

- [Guía de colaboración](CONTRIBUTING.md) · [Convenciones de commits](docs/COMMITS.md) · [Historial de cambios](CHANGELOG.md)
