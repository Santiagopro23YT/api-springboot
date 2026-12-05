// Cliente HTTP para la API REST de Spring Boot.
// Centraliza las peticiones GET, POST, PUT, PATCH y DELETE hacia el backend.

// Modulo 1: Configuracion de la API y mensajes de error HTTP

// Direccion del backend, tiempo de espera y recursos permitidos
const API_URL = "http://localhost:8080/api";
const TIMEOUT_MS = 8000;
const RECURSOS = new Set(["programas", "aprendices"]);

// Mensajes por codigo HTTP cuando el servidor no envia uno
const MENSAJES_HTTP = {
    400: "La solicitud contiene datos inválidos.",
    404: "No se encontró el recurso o registro solicitado.",
    405: "El método HTTP no está permitido para este recurso.",
    409: "Existe un conflicto con los datos actuales del servidor.",
    500: "Ocurrió un error interno en el servidor.",
    503: "El servidor no está disponible en este momento.",
};

// Modulo 2: Validacion de datos y funcion fetch

// Construye una ruta valida para el recurso y el id
function construirRuta(recurso, id = null) {
    if (!RECURSOS.has(recurso)) return null;
    if (id === null) return `/${recurso}`;
    const idLimpio = String(id ?? "").trim();
    return idLimpio ? `/${recurso}/${encodeURIComponent(idLimpio)}` : null;
}

// Verifica que los datos enviados sean un objeto
function esObjetoValido(datos) {
    return typeof datos === "object" && datos !== null && !Array.isArray(datos);
}

// Ejecuta una peticion HTTP con tiempo limite y devuelve ok, status, data y descripcion
async function peticion(ruta, opciones = {}, mensajeExito = "Solicitud completada.") {
    const controlador = new AbortController();
    const temporizador = setTimeout(() => controlador.abort(), TIMEOUT_MS);

    const headers = { Accept: "application/json", ...(opciones.headers || {}) };
    if (opciones.body) headers["Content-Type"] = "application/json";

    try {
        const res = await fetch(`${API_URL}${ruta}`, {
            cache: "no-store",
            ...opciones,
            headers,
            signal: controlador.signal,
        });

        const data = await res.json().catch(() => null);

        if (!res.ok) {
            const errorServidor = typeof data?.error === "string" ? data.error : "";
            return {
                ok: false,
                status: res.status,
                data,
                descripcion:
                    errorServidor ||
                    MENSAJES_HTTP[res.status] ||
                    res.statusText ||
                    "Error al procesar la solicitud.",
            };
        }

        return { ok: true, status: res.status, data, descripcion: mensajeExito };
    } catch (error) {
        const esTimeout = error?.name === "AbortError";
        return {
            ok: false,
            status: esTimeout ? "Tiempo agotado" : "Sin conexión",
            data: null,
            descripcion: esTimeout
                ? "El servidor tardó demasiado en responder."
                : "No se pudo conectar con el servidor local.",
        };
    } finally {
        clearTimeout(temporizador);
    }
}

// Modulo 3: Metodos CRUD y busqueda

// GET: consulta todos los registros de un recurso
export async function obtenerTodos(recurso) {
    const ruta = construirRuta(recurso);
    if (!ruta) {
        return { ok: false, status: 400, data: null, descripcion: MENSAJES_HTTP[400] };
    }

    const res = await peticion(ruta);
    if (res.ok && Array.isArray(res.data)) {
        const n = res.data.length;
        res.descripcion = `Se consultaron ${n} ${n === 1 ? "registro" : "registros"} correctamente.`;
    }
    return res;
}

// POST: crea un registro
export function crearRegistro(recurso, datos) {
    const ruta = construirRuta(recurso);
    if (!ruta || !esObjetoValido(datos)) {
        return Promise.resolve({ ok: false, status: 400, data: null, descripcion: MENSAJES_HTTP[400] });
    }

    return peticion(
        ruta,
        { method: "POST", body: JSON.stringify(datos) },
        "El nuevo registro se guardó correctamente en el servidor."
    );
}

// PUT: actualiza un registro completo
export function actualizarRegistro(recurso, id, datos) {
    const ruta = construirRuta(recurso, id);
    if (!ruta || !esObjetoValido(datos)) {
        return Promise.resolve({ ok: false, status: 400, data: null, descripcion: MENSAJES_HTTP[400] });
    }

    return peticion(
        ruta,
        { method: "PUT", body: JSON.stringify(datos) },
        `El registro #${id} se actualizó correctamente.`
    );
}

// PATCH: actualiza parte de un registro
export function parchearRegistro(recurso, id, datosParciales) {
    const ruta = construirRuta(recurso, id);
    if (!ruta || !esObjetoValido(datosParciales)) {
        return Promise.resolve({ ok: false, status: 400, data: null, descripcion: MENSAJES_HTTP[400] });
    }

    return peticion(
        ruta,
        { method: "PATCH", body: JSON.stringify(datosParciales) },
        `El registro #${id} se actualizó parcialmente.`
    );
}

// DELETE: elimina un registro
export function eliminarRegistro(recurso, id) {
    const ruta = construirRuta(recurso, id);
    if (!ruta) {
        return Promise.resolve({ ok: false, status: 400, data: null, descripcion: MENSAJES_HTTP[400] });
    }

    return peticion(
        ruta,
        { method: "DELETE" },
        `El registro #${id} se eliminó correctamente.`
    );
}

// GET /aprendices/buscar: busca por nombre, apellido o documento
export async function buscarAprendices(texto) {
    const consulta = String(texto ?? "").trim();
    const res = await peticion(`/aprendices/buscar?texto=${encodeURIComponent(consulta)}`);
    if (res.ok && Array.isArray(res.data)) {
        const n = res.data.length;
        res.descripcion = `Se encontraron ${n} ${n === 1 ? "aprendiz" : "aprendices"}.`;
    }
    return res;
}

// Carga programas y aprendices al mismo tiempo para el panel de inicio
export async function consultarResumenInicial() {
    const lista = await Promise.all([...RECURSOS].map(async (r) => [r, await obtenerTodos(r)]));
    const colecciones = {};
    let primerError = null;
    let total = 0;

    for (const [recurso, res] of lista) {
        colecciones[recurso] = res.ok && Array.isArray(res.data) ? res.data : [];
        total += colecciones[recurso].length;
        if (!res.ok && !primerError) primerError = res;
    }

    if (primerError) {
        return { ok: false, status: primerError.status, colecciones, descripcion: primerError.descripcion };
    }

    return {
        ok: true,
        status: 200,
        colecciones,
        descripcion: `Se cargó el resumen general con ${total} ${total === 1 ? "registro" : "registros"}.`,
    };
}
