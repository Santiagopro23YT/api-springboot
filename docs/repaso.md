# Repaso del proyecto

Resumen fácil para entender **qué hace** este proyecto, **cómo está armado** y **los conceptos clave**. Al final hay preguntas para practicar.

---

## 1. ¿Qué es este proyecto?

Una aplicación web para gestionar **programas de formación** y **aprendices** del SENA.

Antes funcionaba con `json-server`, un servidor de prueba que guardaba todo en un archivo `db.json`. Ahora tiene un backend real:

| Antes | Ahora |
|---|---|
| `json-server` + `db.json` | **Spring Boot** (Java) + **PostgreSQL** |
| Datos en un archivo | Datos en una base de datos real, dentro de **Docker** |

---

## 2. Las 3 capas

Piensa en un restaurante:

| Capa | En el restaurante | En el proyecto | Carpeta |
|---|---|---|---|
| **Presentación** | El mesero y el menú | La página web que ve el usuario | `front-end/` |
| **Lógica y API** | La cocina | Spring Boot recibe pedidos y responde | `backend/` |
| **Datos** | La despensa | PostgreSQL guarda la información | `docker-compose.yml` |

**Regla de oro:** la página web **nunca** habla directo con la base de datos. Siempre pasa por el backend.

```text
Navegador (front-end)  --HTTP-->  Spring Boot (backend)  --SQL-->  PostgreSQL (Docker)
```

---

## 3. ¿Qué hay dentro del backend?

El backend está dividido en módulos (paquetes). Cada uno tiene una sola tarea:

| Módulo | Qué hace | Ejemplo |
|---|---|---|
| `model` | Define cómo es cada dato (las tablas) | `Aprendiz.java`: documento, nombres, correo... |
| `repository` | Habla con la base de datos | `AprendizRepository.java`: guardar, buscar, borrar |
| `controller` | Recibe las peticiones HTTP y responde | `AprendizController.java`: `/api/aprendices` |
| `exception` | Convierte los errores en respuestas claras | Responde `404` si el aprendiz no existe |
| `config` | Ajustes generales | `CorsConfig.java`: deja entrar al front-end |

---

## 4. Los datos

**Programa:** `id`, `nombre`, `codigo`, `nivel`, `duracion` (meses), `estado`.

**Aprendiz:** `id`, `documento`, `nombres`, `apellidos`, `correo`, `telefono`, `fechaNacimiento`, `ciudad`, `estado`.

Reglas importantes:

- El `id` lo pone la base de datos sola (autogenerado).
- No se pueden repetir: el **código** del programa, ni el **documento** o el **correo** del aprendiz.
- El documento tiene entre 5 y 12 números. El teléfono, entre 7 y 10.
- El estado es `Activo` o `Inactivo` (por defecto `Activo`).

---

## 5. Conceptos clave

### API REST

Una forma ordenada de pedirle cosas al servidor usando **URL + método HTTP**.

| Método | Significa | Ejemplo |
|---|---|---|
| `GET` | Consultar | `GET /api/aprendices` → lista de aprendices |
| `POST` | Crear | `POST /api/aprendices` → crea uno nuevo |
| `PUT` | Actualizar todo | `PUT /api/aprendices/5` → reemplaza los datos del 5 |
| `PATCH` | Actualizar una parte | `PATCH /api/aprendices/5` → solo cambia el estado |
| `DELETE` | Eliminar | `DELETE /api/aprendices/5` → borra el 5 |

### Códigos de respuesta HTTP

Son como un semáforo que dice cómo salió la petición:

| Código | Significado | Cuándo pasa aquí |
|---|---|---|
| `200` | Todo bien | Consultar, editar o eliminar |
| `201` | Creado | Al crear un programa o aprendiz |
| `400` | Datos inválidos | Correo mal escrito, documento con letras |
| `404` | No existe | Buscar un id que no está |
| `409` | Conflicto | Documento, correo o código repetido |
| `500` | Error del servidor | Algo falló por dentro |

### JSON

El formato en que viajan los datos. Ejemplo de un aprendiz:

```json
{ "documento": "1001234567", "nombres": "Ana", "apellidos": "Pérez", "correo": "ana@example.com" }
```

### JPA y `@Query`

- **JPA** permite guardar y leer objetos Java en la base de datos sin escribir SQL a mano.
- **`@Query`** sirve para escribir una consulta personalizada. Aquí se usa para **buscar aprendices** por nombre, apellido o documento, **sin importar mayúsculas ni tildes** (`gomez` encuentra a `Gómez`).

### CORS

Por seguridad, el navegador bloquea las peticiones entre direcciones distintas (la página está en el puerto `5500` y el backend en el `8080`). `CorsConfig.java` le dice al navegador que sí está permitido.

### Docker

Programa que corre aplicaciones dentro de **contenedores** (como cajas listas para usar). Aquí PostgreSQL corre en un contenedor, así nadie tiene que instalarlo a mano.

- `docker-compose.yml` describe el contenedor.
- El **volumen** `postgres_data` hace que los datos no se borren al apagarlo.

### Archivo `.env`

Guarda datos privados como la contraseña de la base de datos.

- `.env` **nunca** se sube a GitHub (está en `.gitignore`).
- `.env.example` es la plantilla que sí se sube, sin claves reales.

---

## 6. ¿Qué pasa cuando creas un aprendiz?

1. Llenas el formulario y das clic en **Guardar**.
2. `ui.js` revisa que los datos estén bien escritos.
3. `app.js` envía un `POST /api/aprendices` con los datos en JSON.
4. `CorsConfig` deja pasar la petición.
5. `AprendizController` valida los datos y revisa que el documento y el correo no estén repetidos.
6. `AprendizRepository` guarda el aprendiz en PostgreSQL.
7. El backend responde `201` con el aprendiz creado.
8. La página muestra el aviso **"Aprendiz creado"** y actualiza la tabla.

Si algo falla, el backend responde `400`, `404` o `409` y la página muestra el mensaje del error.

---

## 7. Requerimientos del taller

| Código | Qué pide | Dónde se cumple |
|---|---|---|
| RF1 | `GET /health` | `HealthController.java` |
| RF2 | CRUD de aprendices | `AprendizController.java` |
| RF3 | CRUD de programas | `ProgramaController.java` |
| RF4 | Búsqueda con `@Query` | `AprendizRepository.java` |
| RF5 | Front-end conectado sin CORS | `front-end/` y `CorsConfig.java` |
| RNF1 | PostgreSQL en Docker | `docker-compose.yml` |
| RNF2 | Credenciales en `.env` | `.env.example` |
| RNF3 | `.gitignore` | `.gitignore` |
| RNF4 | Códigos HTTP y mensajes claros | `ManejadorErrores.java` y `ui.js` |
| RNF5 | Documentación | `README.md` y esta carpeta `docs/` |

---

## 8. Preguntas para practicar

<details>
<summary>1. ¿Por qué el front-end no se conecta directo a PostgreSQL?</summary>

Porque en una arquitectura por capas cada capa solo habla con la siguiente. El front-end pide todo al backend, y el backend es el único que toca la base de datos. Así es más seguro y ordenado.
</details>

<details>
<summary>2. ¿Qué diferencia hay entre PUT y PATCH?</summary>

`PUT` reemplaza **todos** los datos del registro. `PATCH` cambia **solo** los campos enviados (por ejemplo, solo el estado).
</details>

<details>
<summary>3. ¿Qué código responde el backend si intento crear un aprendiz con un documento repetido?</summary>

`409 Conflict`, con el mensaje "Ya existe un aprendiz con este número de documento."
</details>

<details>
<summary>4. ¿Para qué sirve el volumen <code>postgres_data</code>?</summary>

Para que los datos se conserven aunque el contenedor se apague o se reinicie.
</details>

<details>
<summary>5. ¿Por qué <code>.env</code> no se sube a GitHub?</summary>

Porque tiene la contraseña de la base de datos. Se sube `.env.example`, que es solo la plantilla.
</details>

<details>
<summary>6. ¿Qué hace la consulta con <code>@Query</code>?</summary>

Busca aprendices por nombre, apellido, nombre completo o documento, sin importar mayúsculas ni tildes.
</details>

<details>
<summary>7. ¿Qué capa valida que el correo tenga un formato correcto?</summary>

Las dos: `ui.js` lo revisa antes de enviar (para avisar rápido) y el `model` en el backend lo vuelve a validar (para que nunca entre un dato malo, aunque alguien salte la página).
</details>

---

Para poner el proyecto en marcha paso a paso, mira la [guía](guia.md).
