# Historial de cambios

Los cambios se agrupan por versión y fecha de desarrollo en el repositorio.

## [En preparación] — Arquitectura por capas (Spring Boot + PostgreSQL)

Inicio de la migración del trabajo previo basado en `json-server` (`actividadJson`) hacia una aplicación web por capas con backend en **Java + Spring Boot**, base de datos **PostgreSQL** en Docker y cliente web en `front-end/`.

### Cambios incluidos

- **Adaptación documental inicial:** Se ajustaron `README.md`, `CONTRIBUTING.md`, `CHANGELOG.md` y `docs/COMMITS.md` al alcance del proyecto `api-springboot` (capas `controller`/`repository`/`model`, entidades `programas` y `aprendices`, endpoints `/health` y `/api/*`, búsqueda con `@Query`, Docker + `.env`).
- **Base Docker y entorno (Paso 1):** Se agregaron `.gitignore`, `.env.example` y `docker-compose.yml` con PostgreSQL 16 y volumen persistente `postgres_data`.
- **Esqueleto Spring Boot y Health Check (Paso 2):** Se creó `backend/` con Maven Wrapper, conexión JPA a PostgreSQL desde `.env`, configuración CORS y `HealthController` (`GET /health`).
- **Limpieza de evidencias previas:** Se retiraron las capturas heredadas del prototipo anterior con `json-server` para registrar evidencias propias del nuevo backend con PostgreSQL una vez implementado.
- **Modelo y repositorios (Paso 3):** Se definieron las entidades `Programa` y `Aprendiz` con validaciones y los repositorios JPA, incluida la búsqueda personalizada con `@Query` por nombre, apellido o documento.
- **Controladores REST y manejo de errores (Paso 4):** Se expusieron los CRUD de `/api/programas` y `/api/aprendices` (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), el endpoint `GET /api/aprendices/buscar?texto=...` y un manejador global que responde `400`, `404`, `409` y `500` en JSON.
- **Integración del cliente web (Paso 5):** Se incorporó `front-end/` desde el prototipo, limitado a `programas` y `aprendices`, conectado a `http://localhost:8080/api`, con búsqueda de aprendices en el backend y mensajes de error del servidor en el formulario. La búsqueda `@Query` pasó a SQL nativo para ignorar tildes.
- **Evidencias de funcionamiento (Paso 6):** Se agregaron en `docs/evidencias/` las capturas del contenedor de PostgreSQL, `/health`, la creación, edición y búsqueda de un aprendiz desde el cliente web y los registros en PostgreSQL, enlazadas desde el README.
