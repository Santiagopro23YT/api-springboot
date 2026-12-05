# Historial de cambios

Los cambios se agrupan por versión y fecha de desarrollo en el repositorio.

## [En preparación] — Arquitectura por capas (Spring Boot + PostgreSQL)

Inicio de la migración del trabajo previo basado en `json-server` (`actividadJson`) hacia una aplicación web por capas con backend en **Java + Spring Boot**, base de datos **PostgreSQL** en Docker y cliente web en `front-end/`.

### Cambios incluidos

- **Adaptación documental inicial:** Se ajustaron `README.md`, `CONTRIBUTING.md`, `CHANGELOG.md` y `docs/COMMITS.md` al alcance del proyecto `api-springboot` (capas `controller`/`repository`/`model`, entidades `programas` y `aprendices`, endpoints `/health` y `/api/*`, búsqueda con `@Query`, Docker + `.env`).
- **Limpieza de evidencias previas:** Se retiraron las capturas heredadas del prototipo anterior con `json-server` para registrar evidencias propias del nuevo backend con PostgreSQL una vez implementado.
