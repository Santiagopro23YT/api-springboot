# Gestión Académica SENA

Aplicación web por capas para gestionar **programas** y **aprendices**: cliente web (`front-end/`), API REST en **Spring Boot** (`backend/`) y base de datos **PostgreSQL** en Docker.

## Arquitectura

| Capa | Carpeta | Contenido |
|---|---|---|
| Presentación | `front-end/` | HTML, CSS y JavaScript. `js/app.js` hace las peticiones `fetch` y `js/ui.js` maneja la interfaz. |
| Lógica y API REST | `backend/` | `controller`, `repository` (Spring Data JPA y `@Query`), `model` y `exception`. |
| Datos | `docker-compose.yml` | PostgreSQL 16 con el volumen persistente `postgres_data`. |

## Modelo de datos

- **Programa:** `id`, `nombre`, `codigo`, `nivel`, `duracion` (meses) y `estado`.
- **Aprendiz:** `id`, `documento`, `nombres`, `apellidos`, `correo`, `telefono`, `fechaNacimiento`, `ciudad` y `estado`.

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/health` | Estado del servidor |
| `GET`, `POST` | `/api/programas` | Listar y crear programas |
| `GET`, `PUT`, `PATCH`, `DELETE` | `/api/programas/{id}` | Consultar, actualizar y eliminar un programa |
| `GET`, `POST` | `/api/aprendices` | Listar y crear aprendices |
| `GET`, `PUT`, `PATCH`, `DELETE` | `/api/aprendices/{id}` | Consultar, actualizar y eliminar un aprendiz |
| `GET` | `/api/aprendices/buscar?texto=...` | Buscar por nombre, apellido o documento, sin distinguir tildes |

Códigos de respuesta: `200`, `201`, `400`, `404`, `409` y `500`. Los errores devuelven un JSON con el mensaje en el campo `error`.

## Ejecución local

1. Copia `.env.example` a `.env` y completa `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST` y `DB_PORT`.
2. Levanta la base de datos:

   ```bash
   docker compose up -d
   ```

3. Ejecuta el backend desde `backend/`:
   - **Windows:** `.\mvnw.cmd spring-boot:run`
   - **Linux / macOS:** `./mvnw spring-boot:run`
4. Comprueba `http://localhost:8080/health`.
5. Sirve el cliente web desde la raíz del repositorio y abre `http://localhost:5500`:
   - **Windows:** `py -m http.server 5500 --directory front-end`
   - **Linux / macOS:** `python3 -m http.server 5500 --directory front-end`

Pruebas (con PostgreSQL activo): `.\mvnw.cmd test` en Windows o `./mvnw test` en Linux / macOS. Se ejecutan en el esquema aislado `pruebas`, sin tocar tus datos.

## Evidencias

| Evidencia | Captura |
|---|---|
| Contenedor de PostgreSQL activo | [01-postgresql-docker.png](docs/evidencias/01-postgresql-docker.png) |
| Respuesta de `/health` | [02-health.png](docs/evidencias/02-health.png) |
| Crear un aprendiz desde el cliente web | [03](docs/evidencias/03-crear-aprendiz-formulario.png) · [04](docs/evidencias/04-aprendiz-creado.png) |
| Editar un aprendiz | [05](docs/evidencias/05-editar-aprendiz.png) · [06](docs/evidencias/06-aprendiz-actualizado.png) |
| Buscar un aprendiz | [07-busqueda-aprendiz.png](docs/evidencias/07-busqueda-aprendiz.png) |
| Registros en PostgreSQL | [08-registros-postgresql.png](docs/evidencias/08-registros-postgresql.png) |

## Documentación

- [Repaso del proyecto](docs/repaso.md): conceptos explicados de forma simple, con preguntas para practicar.
- [Guía paso a paso](docs/guia.md): instalar, ejecutar, usar y resolver problemas comunes.
- [Guía de colaboración](CONTRIBUTING.md) · [Convenciones de commits](docs/COMMITS.md) · [Historial de cambios](CHANGELOG.md)
