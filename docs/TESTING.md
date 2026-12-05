# Plan de pruebas y criterios de verificación

Este documento define los criterios de verificación, el semáforo de evaluación y la matriz de comprobaciones pendientes para **Gestión Académica — API Spring Boot + PostgreSQL**.

## Entorno de prueba previsto

- **Base de datos en contenedor:** PostgreSQL levantado mediante `docker-compose.yml` con volumen persistente y credenciales cargadas desde `.env` (a partir de `.env.example`).
- **Backend REST:** Aplicación Java con Spring Boot ejecutándose y conectada a PostgreSQL vía Spring Data JPA.
- **Cliente web:** `front-end/` consumiendo los endpoints de Spring Boot sin errores de CORS y mostrando mensajes claros ante respuestas `400`, `404` y `500`.

## Criterio del semáforo de evaluación

- 🟢 **Verde:** Aprobado. Cumple el comportamiento esperado sin errores ni desviaciones, con evidencia ejecutada.
- 🟡 **Amarillo:** Pendiente o parcial. Aún no implementado o requiere ajustes menores sin bloquear el proyecto.
- 🔴 **Rojo:** Grave. Presenta fallo bloqueante, inconsistencia de datos o incumplimiento funcional.

## Matriz de verificación requerida

| Requisito | Qué se verificará | Estado | Evidencia |
|---|---|---|---|
| **RNF1 / RNF2** — PostgreSQL en Docker y `.env` | Contenedor PostgreSQL activo mediante `docker-compose.yml`, persistencia con volumen y plantilla `.env.example` sin exponer `.env`. | 🟡 Pendiente | Por registrar tras configurar Docker |
| **RF1** — Health Check | `GET /health` responde `200 OK` confirmando que el servidor está activo. | 🟡 Pendiente | Por registrar tras implementar backend |
| **RF3** — CRUD de Programas | `GET`, `POST`, `PUT` y `DELETE` sobre `/api/programas` persistiendo en PostgreSQL. | 🟡 Pendiente | Por registrar tras implementar módulo |
| **RF2** — CRUD de Aprendices | `GET`, `POST`, `PUT` y `DELETE` sobre `/api/aprendices` persistiendo en PostgreSQL. | 🟡 Pendiente | Por registrar tras implementar módulo |
| **RF4** — Búsqueda personalizada (`@Query`) | `GET /api/aprendices/buscar?texto=...` filtra por nombre, apellido o documento usando `@Query` en el repositorio. | 🟡 Pendiente | Por registrar tras implementar consulta |
| **RNF4** — Manejo de errores HTTP | Respuestas estándar (`200`, `201`, `400`, `404`, `500`) y mensajes comprensibles en la interfaz web. | 🟡 Pendiente | Por registrar tras pruebas de integración |
| **RF5** — Integración con `front-end/` | Crear, listar, buscar, editar y eliminar desde el cliente web reflejado en PostgreSQL, sin errores de CORS. | 🟡 Pendiente | Por registrar tras integrar cliente web |
| **RNF3 / RNF5** — Git y documentación | `.gitignore` excluyendo `.env`, `target/`, `node_modules/` y temporales; `README.md` actualizado para Windows y Linux. | 🟡 Pendiente | Parcial: documentación base adaptada; `.gitignore` pendiente |

## Evidencias solicitadas para la entrega

Una vez completado el desarrollo, en esta sección (y en `docs/img/`) se registrarán capturas o video corto que demuestren:

1. Contenedor de PostgreSQL corriendo en Docker.
2. Respuesta exitosa de `GET /health`.
3. Creación, edición y búsqueda de un aprendiz desde el cliente web reflejada en la base de datos PostgreSQL.
