# Gestión Académica SENA — API Spring Boot + PostgreSQL

Aplicación web bajo **arquitectura por capas** que migra el ejercicio previo basado en `json-server` (`db.json`) hacia un backend en **Java con Spring Boot** conectado a **PostgreSQL en Docker**, integrado con un cliente web (`front-end/`).

> **Estado actual del repositorio:** Fase inicial de documentación y preparación en la rama `dev`. La estructura ejecutable (`docker-compose.yml`, `.env.example`, backend Spring Boot y `front-end/`) se implementará de forma incremental a partir de esta base.

## Arquitectura por capas

1. **Capa de Presentación (`front-end/`):**
   - Interfaz web en HTML, CSS y JavaScript.
   - Se comunica exclusivamente mediante peticiones HTTP (`fetch` o `axios`) sin acceder directamente a la base de datos ni presentar errores de CORS.
2. **Capa de Lógica y API REST (Backend — Java / Spring Boot):**
   - `controller`: expone los endpoints REST, recibe peticiones HTTP y responde JSON con códigos de estado estándar (`200`, `201`, `400`, `404`, `500`).
   - `repository`: gestiona el acceso a PostgreSQL mediante Spring Data JPA y consultas personalizadas (`@Query`).
   - `model`: entidades JPA que representan las tablas de la base de datos.
3. **Capa de Datos (PostgreSQL en Docker):**
   - Base de datos relacional levantada con `docker-compose.yml` y persistencia mediante volumen Docker.

## Modelo de datos planificado

- **`programas`:** `id` (autogenerado), `nombre`, `codigo`, `nivel` (`Técnico` / `Tecnólogo`), `duracion` (meses), `estado` (`activo` / `inactivo`).
- **`aprendices`:** `id` (autogenerado), `documento`, `nombres`, `apellidos`, `correo`, `telefono`, `fechaNacimiento`, `ciudad`, `estado`.

## Endpoints previstos

| Recurso / Acción | Método y ruta | Descripción |
|---|---|---|
| Verificación de estado | `GET /health` | Confirma que el servidor está activo. |
| Listar aprendices | `GET /api/aprendices` | Obtiene todos los aprendices registrados. |
| Buscar aprendices | `GET /api/aprendices/buscar?texto=...` | Consulta personalizada (`@Query`) por nombre, apellido o documento. |
| Crear aprendiz | `POST /api/aprendices` | Registra un nuevo aprendiz. |
| Actualizar aprendiz | `PUT /api/aprendices/{id}` | Actualiza los datos de un aprendiz existente. |
| Eliminar aprendiz | `DELETE /api/aprendices/{id}` | Elimina un aprendiz existente. |
| Gestión de programas | `GET`, `POST`, `PUT`, `DELETE` en `/api/programas` | Operaciones CRUD completas para programas de formación. |

## Requisitos y configuración prevista

- **Contenedores y base de datos:** Docker y Docker Compose (`docker-compose.yml` con volumen persistente para PostgreSQL).
- **Backend:** Java (JDK) y Maven / Spring Boot.
- **Variables de entorno:** archivo `.env` (no versionado) creado a partir de `.env.example` con:
  - `DB_NAME`
  - `DB_USER`
  - `DB_PASSWORD`
  - `DB_HOST`
  - `DB_PORT`
- **Control de versiones:** `.gitignore` configurado para excluir `.env`, `node_modules/`, `target/` y archivos temporales del IDE.

## Flujo previsto de ejecución (se completará al implementar)

1. **Configurar variables de entorno:** copiar `.env.example` a `.env` y completar las credenciales de PostgreSQL.
2. **Levantar PostgreSQL en Docker:**

   ```bash
   docker compose up -d
   ```

3. **Ejecutar el backend Spring Boot:**
   - **Windows (PowerShell / CMD):**

     ```powershell
     .\mvnw.cmd spring-boot:run
     ```

   - **Linux / macOS:**

     ```bash
     ./mvnw spring-boot:run
     ```

4. **Verificar el servidor y abrir el cliente web:**
   - Comprobar `GET /health` en el puerto configurado para el backend.
   - Abrir `front-end/index.html` mediante un servidor local y validar operaciones CRUD, búsqueda y manejo de errores HTTP sin bloqueos ni fallos de CORS.

## Documentación del repositorio

- [Guía de colaboración y flujo de ramas](CONTRIBUTING.md)
- [Convenciones de commits y autoría](docs/COMMITS.md)
- [Plan de pruebas y criterios de verificación](docs/TESTING.md)
- [Historial de cambios](CHANGELOG.md)
