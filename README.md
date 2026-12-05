# Gestión Académica SENA

Aplicación web con **arquitectura por capas** que migra el prototipo previo (`json-server`) hacia **Spring Boot**, **PostgreSQL en Docker** y un cliente web (`front-end/`).

> **Estado actual:** Docker (`postgres:16-alpine`), `.env.example`, `.gitignore` y el esqueleto en `backend/` (`GET /health` y CORS) están funcionando. Quedan pendientes los módulos `programas` y `aprendices` y la integración con `front-end/`.

## Arquitectura

- **Presentación (`front-end/`):** HTML, CSS y JavaScript comunicándose por HTTP sin errores de CORS *(pendiente de integrar)*.
- **Backend (`backend/` — Java / Spring Boot):** `controller`, `repository` (Spring Data JPA + `@Query`) y `model`.
- **Datos (`docker-compose.yml`):** PostgreSQL con volumen persistente `postgres_data`.

## Modelo y endpoints

- **`programas`** (`id`, `nombre`, `codigo`, `nivel`, `duracion`, `estado`) → `/api/programas` (`GET`, `POST`, `PUT`, `DELETE`) *(pendiente)*
- **`aprendices`** (`id`, `documento`, `nombres`, `apellidos`, `correo`, `telefono`, `fechaNacimiento`, `ciudad`, `estado`) → `/api/aprendices` (`GET`, `POST`, `PUT`, `DELETE`) y `GET /api/aprendices/buscar?texto=...` *(pendiente)*
- **Estado del servidor** → `GET /health` *(implementado)*

## Ejecución local

1. **Variables de entorno:** copia `.env.example` a `.env` y define `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST` y `DB_PORT` (usa otro puerto como `5433` si el `5432` ya está ocupado en tu equipo).
2. **Base de datos:**

   ```bash
   docker compose up -d
   ```

3. **Backend (desde `backend/`):**
   - **Windows:** `.\mvnw.cmd spring-boot:run`
   - **Linux / macOS:** `./mvnw spring-boot:run`

4. **Comprobación:** consulta `http://localhost:8080/health` (debe responder `200 OK`). Cuando se integre `front-end/`, ábrelo desde un servidor local.

## Documentación

- [Guía de colaboración](CONTRIBUTING.md) · [Convenciones de commits](docs/COMMITS.md) · [Historial de cambios](CHANGELOG.md)
