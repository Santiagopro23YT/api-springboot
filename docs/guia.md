# Guía paso a paso

Cómo poner en marcha el proyecto, usarlo y resolver los problemas más comunes. Si quieres entender primero los conceptos, lee el [repaso](repaso.md).

---

## 1. Lo que necesitas instalar

| Programa | Para qué | Cómo comprobarlo |
|---|---|---|
| **Git** | Descargar el proyecto | `git --version` |
| **Docker Desktop** | Correr PostgreSQL | `docker --version` |
| **Java 21 o superior** | Correr el backend | `java -version` |
| **Python 3** | Servir la página web | `python --version` (en Windows también `py --version`) |

> No necesitas instalar Maven ni PostgreSQL: el proyecto trae `mvnw` (Maven incluido) y PostgreSQL corre dentro de Docker.

---

## 2. Descargar el proyecto

```bash
git clone https://github.com/Santiagopro23YT/api-springboot.git
cd api-springboot
```

---

## 3. Configurar el archivo `.env`

1. Copia la plantilla:
   - **Windows (PowerShell):** `Copy-Item .env.example .env`
   - **Linux / macOS:** `cp .env.example .env`
2. Abre `.env` y cambia `DB_PASSWORD` por una clave tuya.
3. Si el puerto `5432` ya está ocupado en tu equipo, cambia `DB_PORT` a otro, por ejemplo `5433`.

```text
DB_NAME=gestion_academica
DB_USER=postgres
DB_PASSWORD=tu_clave
DB_HOST=localhost
DB_PORT=5432
```

---

## 4. Encender la base de datos

Abre **Docker Desktop** y espera a que diga que está corriendo. Luego:

```bash
docker compose up -d
docker compose ps
```

Debes ver el contenedor `api-springboot-postgres` con estado **healthy**.

---

## 5. Encender el backend

```bash
cd backend
```

- **Windows:** `.\mvnw.cmd spring-boot:run`
- **Linux / macOS:** `./mvnw spring-boot:run`

La primera vez tarda un poco porque descarga lo necesario. Cuando termine, abre en el navegador:

**http://localhost:8080/health** → debe mostrar `"status": "UP"`.

> Deja esta terminal abierta: si la cierras, el backend se apaga.

---

## 6. Abrir la página web

En **otra terminal**, desde la carpeta principal del proyecto:

- **Windows:** `py -m http.server 5500 --directory front-end`
- **Linux / macOS:** `python3 -m http.server 5500 --directory front-end`

Abre **http://localhost:5500**.

> No abras `index.html` con doble clic: la página necesita un servidor para funcionar.

---

## 7. Usar la aplicación

| Quiero... | Pasos |
|---|---|
| **Crear un programa** | Menú **Programas** → **Nuevo programa** → llenar → **Guardar** |
| **Crear un aprendiz** | Menú **Aprendices** → **Nuevo aprendiz** → llenar → **Guardar** |
| **Buscar un aprendiz** | Escribe en el buscador un nombre, apellido o documento (con o sin tildes) |
| **Editar** | Botón del lápiz ✏️ en la fila → cambiar → **Guardar** |
| **Activar o desactivar un aprendiz** | Clic en el interruptor de la columna **Estado** |
| **Eliminar** | Botón de la papelera 🗑️ → **Eliminar** |

Los campos con `*` son obligatorios. Si algo está mal, el campo se marca en rojo con el motivo.

---

## 8. Probar la API desde el navegador

Con el backend encendido, puedes abrir estas direcciones:

| Dirección | Muestra |
|---|---|
| http://localhost:8080/health | Estado del servidor |
| http://localhost:8080/api/programas | Todos los programas |
| http://localhost:8080/api/aprendices | Todos los aprendices |
| http://localhost:8080/api/aprendices/1 | El aprendiz con id 1 |
| http://localhost:8080/api/aprendices/buscar?texto=ana | Aprendices que coinciden con "ana" |

Para crear, editar o eliminar usa la página web (o una herramienta como Postman).

---

## 9. Ver los datos en PostgreSQL

```bash
docker exec -it api-springboot-postgres psql -U postgres -d gestion_academica
```

Si cambiaste `DB_USER` o `DB_NAME` en `.env`, usa esos valores en el comando. Dentro escribe:

```sql
SELECT * FROM aprendices;
SELECT * FROM programas;
\q
```

(`\q` sirve para salir.)

---

## 10. Ejecutar las pruebas

Con PostgreSQL encendido, desde `backend/`:

- **Windows:** `.\mvnw.cmd test`
- **Linux / macOS:** `./mvnw test`

Debe terminar con `BUILD SUCCESS`. Las pruebas usan un espacio aparte llamado `pruebas`, así que **no tocan tus datos**.

---

## 11. Apagar todo

1. En la terminal del backend y en la de la página: `Ctrl + C`.
2. Apagar la base de datos:

```bash
docker compose stop
```

> `docker compose down -v` **borra todos los datos** guardados. Úsalo solo si quieres empezar de cero.

---

## 12. Problemas comunes

| Problema | Causa | Solución |
|---|---|---|
| La página dice **"Sin conexión"** | El backend no está encendido | Repite el paso 5 |
| `docker compose up` falla | Docker Desktop no está abierto | Abre Docker Desktop y espera |
| Error de **puerto ocupado** (`5432`) | Otro PostgreSQL usa ese puerto | Cambia `DB_PORT` en `.env` (por ejemplo `5433`) |
| Error de **puerto ocupado** (`8080` o `5500`) | Ya hay algo corriendo ahí | Cierra el otro programa o la terminal anterior |
| La página sale en blanco | Abriste `index.html` con doble clic | Usa el servidor del paso 6 |
| Aviso **409** al guardar | Documento, correo o código repetido | Usa un dato distinto |
| Aviso **400** al guardar | Algún campo está mal escrito | Corrige el campo marcado en rojo |
| `permission denied: ./mvnw` (Linux) | Falta permiso de ejecución | `chmod +x mvnw` |
| Las pruebas fallan al conectar | PostgreSQL está apagado | `docker compose up -d` |

---

## 13. Si vas a colaborar

- Lee la [guía de colaboración](../CONTRIBUTING.md): ramas `dev` → `qa` → `main` y trabajo en copias aisladas.
- Escribe los commits como dice [Convenciones de commits](COMMITS.md).
- Usa solo datos ficticios y nunca subas el archivo `.env`.
