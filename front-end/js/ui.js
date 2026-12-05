// Capa de interfaz: panel, tabla, formulario, notificaciones y navegacion.
// Usa las funciones de app.js para comunicarse con el backend.

import {
    obtenerTodos,
    crearRegistro,
    actualizarRegistro,
    parchearRegistro,
    eliminarRegistro,
    buscarAprendices,
    consultarResumenInicial,
} from "./app.js";

// Modulo 1: Configuracion de modulos y estado de la interfaz

// Tiempos de las notificaciones y espera del buscador en milisegundos
const TOAST_SUCCESS_MS = 2000;
const TOAST_ERROR_MS = 5000;
const TOAST_LEAVE_MS = 200;
const SEARCH_DEBOUNCE_MS = 300;

// Estado actual de la interfaz
const state = {
    activeSection: "inicio",
    records: {
        programas: [],
        aprendices: [],
    },
    filtered: [],
    editingId: null,
    editingRecord: null,
    initialFormSnapshot: null,
    lastFocusedElement: null,
    confirmResolver: null,
    confirmReturnFocus: null,
    lastSyncAt: 0,
    busy: false,
};

// Referencias a los elementos de la pagina
const els = {
    sidebar: document.getElementById("sidebar"),
    sidebarBackdrop: document.getElementById("sidebar-backdrop"),
    btnToggleMenu: document.getElementById("btn-toggle-menu"),
    navLinks: document.querySelectorAll(".nav-link[data-section]"),
    brandLink: document.querySelector(".brand[data-section]"),
    topbarTitle: document.getElementById("topbar-title"),

    dashboardView: document.getElementById("dashboard-view"),
    dashboardGrid: document.getElementById("dashboard-grid"),
    friendlyAlert: document.getElementById("friendly-alert"),
    friendlyAlertTitle: document.getElementById("friendly-alert-title"),
    friendlyAlertMessage: document.getElementById("friendly-alert-message"),
    btnCloseFriendlyAlert: document.getElementById("btn-close-friendly-alert"),

    crudView: document.getElementById("crud-view"),
    moduleTitle: document.getElementById("module-title"),
    moduleSubtitle: document.getElementById("module-subtitle"),
    btnNew: document.getElementById("btn-new"),
    btnNewLabel: document.getElementById("btn-new-label"),
    searchInput: document.getElementById("search-input"),
    btnClearSearch: document.getElementById("btn-clear-search"),
    statsBox: document.querySelector(".stats"),
    totalCount: document.getElementById("total-count"),
    loadingState: document.getElementById("loading-state"),
    emptyState: document.getElementById("empty-state"),
    emptyStateIcon: document.getElementById("empty-state-icon"),
    emptyStateTitle: document.getElementById("empty-state-title"),
    emptyStateDesc: document.getElementById("empty-state-desc"),
    btnEmptyAction: document.getElementById("btn-empty-action"),
    table: document.getElementById("crud-table"),
    tableHead: document.getElementById("table-head"),
    tableBody: document.getElementById("table-body"),

    modalBackdrop: document.getElementById("modal-backdrop"),
    modalTitle: document.getElementById("modal-title"),
    btnCloseModal: document.getElementById("btn-close-modal"),
    btnCancel: document.getElementById("btn-cancel"),
    form: document.getElementById("crud-form"),
    formFields: document.getElementById("form-fields"),
    btnSave: document.getElementById("btn-save"),

    confirmBackdrop: document.getElementById("confirm-backdrop"),
    confirmIcon: document.getElementById("confirm-icon"),
    confirmTitle: document.getElementById("confirm-title"),
    confirmMessage: document.getElementById("confirm-message"),
    btnCloseConfirm: document.getElementById("btn-close-confirm"),
    btnConfirmCancel: document.getElementById("btn-confirm-cancel"),
    btnConfirmAccept: document.getElementById("btn-confirm-accept"),

    toastContainer: document.getElementById("toast-container"),
};

// Expresiones regulares para validar los campos
const PATTERNS = {
    codigo: {
        regex: /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/,
        message: "Usa letras o números; solo se permiten guiones en medio (ej. ADSO-01).",
    },
    soloLetras: {
        regex: /^\p{L}[\p{L}\p{M}]*(?:(?: |'|-|\. )\p{L}[\p{L}\p{M}]*)*\.?$/u,
        message: "Usa solo letras y espacios (sin números ni signos repetidos).",
    },
    documento: {
        regex: /^(?!0+$)\d{5,12}$/,
        message: "Ingresa entre 5 y 12 números, sin puntos ni todos en cero.",
    },
    telefono: {
        regex: /^(?!0+$)\d{7,10}$/,
        message: "Ingresa entre 7 y 10 números, sin espacios ni todos en cero.",
    },
    correo: {
        regex: /^(?!.*\.\.)[a-z0-9](?:[a-z0-9._+-]*[a-z0-9])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i,
        message: "Ingresa un correo electrónico válido (ej. usuario@dominio.com).",
    },
};

// Configuracion de cada modulo: columnas, campos y mensajes
const MODULES = {
    programas: {
        key: "programas",
        title: "Programas",
        singular: "Programa",
        article: "el",
        newLabel: "Nuevo programa",
        emptyMessage: "No hay programas registrados todavía.",
        description: "Programas de formación",
        icon: "graduation-cap.png",
        uniqueFields: [{ fields: ["codigo"], message: "Ya existe un programa con este código." }],
        columns: [
            { key: "codigo", label: "Código", className: "cell-nowrap" },
            { key: "nombre", label: "Nombre del programa" },
            { key: "nivel", label: "Nivel", className: "cell-nowrap" },
            { key: "duracion", label: "Duración", type: "months", className: "cell-num" },
            { key: "estado", label: "Estado", type: "badge", className: "cell-nowrap" },
        ],
        fields: [
            {
                name: "codigo",
                label: "Código *",
                type: "text",
                required: true,
                uppercase: true,
                minLength: 2,
                maxLength: 20,
                pattern: PATTERNS.codigo,
                placeholder: "Ej. ADSO",
            },
            {
                name: "nombre",
                label: "Nombre *",
                type: "text",
                required: true,
                minLength: 3,
                maxLength: 120,
                textType: "titulo",
                placeholder: "Ej. Análisis y Desarrollo de Software",
            },
            {
                name: "nivel",
                label: "Nivel *",
                type: "select",
                required: true,
                options: ["Tecnólogo", "Técnico", "Operario", "Curso Corto"],
            },
            {
                name: "duracion",
                label: "Duración (meses)",
                type: "number",
                integer: true,
                min: 1,
                max: 60,
                placeholder: "Ej. 24",
            },
            { name: "estado", label: "Estado", type: "select", options: ["Activo", "Inactivo"] },
        ],
    },

    aprendices: {
        key: "aprendices",
        title: "Aprendices",
        singular: "Aprendiz",
        article: "el",
        newLabel: "Nuevo aprendiz",
        emptyMessage: "No hay aprendices registrados todavía.",
        description: "Gestión de aprendices",
        remoteSearch: true,
        icon: "users-round.png",
        uniqueFields: [
            { fields: ["documento"], message: "Ya existe un aprendiz con este número de documento." },
            { fields: ["correo"], message: "Ya existe un aprendiz con este correo electrónico." },
        ],
        columns: [
            { key: "nombreCompleto", label: "Nombre completo" },
            { key: "documento", label: "Documento", className: "cell-num" },
            { key: "correo", label: "Correo electrónico" },
            { key: "telefono", label: "Teléfono", className: "cell-num" },
            { key: "ciudad", label: "Ciudad", className: "cell-nowrap" },
            { key: "estado", label: "Estado", type: "switch", className: "cell-nowrap" },
        ],
        fields: [
            {
                name: "documento",
                label: "Documento *",
                type: "text",
                required: true,
                maxLength: 12,
                pattern: PATTERNS.documento,
                placeholder: "Ej. 1001234567",
            },
            {
                name: "nombres",
                label: "Nombres *",
                type: "text",
                required: true,
                minLength: 2,
                maxLength: 60,
                pattern: PATTERNS.soloLetras,
                placeholder: "Ej. Juan David",
            },
            {
                name: "apellidos",
                label: "Apellidos *",
                type: "text",
                required: true,
                minLength: 2,
                maxLength: 60,
                pattern: PATTERNS.soloLetras,
                placeholder: "Ej. Pérez López",
            },
            {
                name: "correo",
                label: "Correo electrónico *",
                type: "email",
                required: true,
                lowercase: true,
                maxLength: 120,
                pattern: PATTERNS.correo,
                placeholder: "juan.perez@example.com",
            },
            {
                name: "telefono",
                label: "Teléfono",
                type: "tel",
                maxLength: 10,
                pattern: PATTERNS.telefono,
                placeholder: "Ej. 3001234567",
            },
            {
                name: "fechaNacimiento",
                label: "Fecha de nacimiento",
                type: "date",
                minDate: "1920-01-01",
                minAgeYears: 14,
                noFutureDate: true,
            },
            {
                name: "ciudad",
                label: "Ciudad",
                type: "text",
                minLength: 2,
                maxLength: 60,
                pattern: PATTERNS.soloLetras,
                placeholder: "Ej. Neiva",
            },
            { name: "estado", label: "Estado", type: "select", options: ["Activo", "Inactivo"] },
        ],
    },
};

// Modulo 2: Notificaciones emergentes

// Cola de notificaciones y notificacion visible
const toastQueue = [];
let activeToast = null;

// Crea el elemento HTML de una notificacion
function buildToastElement(item) {
    const isError = item.type === "error";
    const toast = document.createElement("div");
    toast.className = `toast ${isError ? "toast-error" : "toast-success"}`;
    toast.setAttribute("role", isError ? "alert" : "status");
    toast.style.setProperty("--toast-duration", `${item.duration}ms`);

    const icon = document.createElement("span");
    icon.className = "icon toast-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.style.setProperty(
        "--icon-url",
        `url('../icons/${isError ? "circle-alert.png" : "circle-check.png"}')`
    );

    const content = document.createElement("div");
    content.className = "toast-content";

    const headerLine = document.createElement("div");
    headerLine.className = "toast-header-line";

    const codeEl = document.createElement("span");
    codeEl.className = "toast-code";
    codeEl.textContent = String(item.code);

    const titleEl = document.createElement("p");
    titleEl.className = "toast-title";
    titleEl.textContent = item.title;

    headerLine.append(codeEl, titleEl);

    const descText = String(item.description ?? "").trim();
    if (descText && descText.toLowerCase() !== item.title.toLowerCase()) {
        const descEl = document.createElement("p");
        descEl.className = "toast-desc";
        descEl.textContent = descText;
        content.append(headerLine, descEl);
    } else {
        content.append(headerLine);
    }

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "toast-close";
    closeBtn.setAttribute("aria-label", "Cerrar notificación");
    const closeIcon = document.createElement("span");
    closeIcon.className = "icon";
    closeIcon.setAttribute("aria-hidden", "true");
    closeIcon.style.setProperty("--icon-url", "url('../icons/x.png')");
    closeBtn.appendChild(closeIcon);

    const progress = document.createElement("span");
    progress.className = "toast-progress";
    progress.setAttribute("aria-hidden", "true");

    toast.append(icon, content, closeBtn, progress);
    return { toast, closeBtn };
}

// Cierra la notificacion visible
function dismissCurrentToast() {
    if (!activeToast || activeToast.closing) return;
    const current = activeToast;
    current.closing = true;
    clearTimeout(current.timer);

    current.element.classList.remove("toast-visible");
    current.element.classList.add("toast-leaving");

    setTimeout(() => {
        current.element.remove();
        if (activeToast === current) {
            activeToast = null;
            processNextToast();
        }
    }, TOAST_LEAVE_MS);
}

// Muestra la siguiente notificacion de la cola
function processNextToast() {
    if (activeToast || toastQueue.length === 0) return;

    const item = toastQueue.shift();
    const { toast, closeBtn } = buildToastElement(item);
    els.toastContainer.appendChild(toast);

    const current = {
        key: item.key,
        type: item.type,
        section: item.section,
        element: toast,
        timer: null,
        closing: false,
    };
    activeToast = current;

    requestAnimationFrame(() => {
        if (activeToast === current && !current.closing) {
            toast.classList.add("toast-visible");
        }
    });

    current.timer = setTimeout(() => dismissCurrentToast(), item.duration);
    closeBtn.addEventListener("click", () => dismissCurrentToast());
}

// Quita de la cola las notificaciones de una seccion
function clearSectionPendingToasts(nextSection) {
    for (let i = toastQueue.length - 1; i >= 0; i -= 1) {
        if (toastQueue[i].type === "success" && toastQueue[i].section !== nextSection) {
            toastQueue.splice(i, 1);
        }
    }
    if (activeToast && activeToast.type === "success" && activeToast.section !== nextSection) {
        dismissCurrentToast();
    }
}

// Agrega una notificacion a la cola, los errores van primero
function showToast(type, code, title, description = "", section = state.activeSection) {
    const cleanType = type === "error" ? "error" : "success";
    const cleanTitle = String(title ?? "").trim();
    const rawDesc = String(description ?? "").trim();
    const cleanDesc = rawDesc.toLowerCase() === cleanTitle.toLowerCase() ? "" : rawDesc;
    const key = `${cleanType}|${code}|${cleanTitle}|${cleanDesc}`;

    if (activeToast?.key === key || toastQueue.some((t) => t.key === key)) {
        return;
    }

    const entry = {
        key,
        type: cleanType,
        section,
        code,
        title: cleanTitle,
        description: cleanDesc,
        duration: cleanType === "error" ? TOAST_ERROR_MS : TOAST_SUCCESS_MS,
    };

    if (cleanType === "error") {
        const firstSuccessIndex = toastQueue.findIndex((t) => t.type !== "error");
        if (firstSuccessIndex === -1) {
            toastQueue.push(entry);
        } else {
            toastQueue.splice(firstSuccessIndex, 0, entry);
        }
    } else {
        toastQueue.push(entry);
    }

    processNextToast();
}

// Modulo 3: Utilidades y dibujo del panel, la tabla y el formulario

// Escapa texto para insertarlo de forma segura en el HTML
function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Devuelve el id de un registro
function getRecordId(item) {
    return item.id ?? item._id;
}

// Ajusta la terminacion de una palabra segun el genero del modulo
function inflect(mod, stem) {
    return `${stem}${mod.article === "la" ? "a" : "o"}`;
}

// Pasa el texto a minusculas y sin tildes para comparar
function normalizeSearchText(value) {
    return String(value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

// Une nombres y apellidos
function getFullName(item) {
    return `${item?.nombres || ""} ${item?.apellidos || ""}`.trim();
}

// Da formato al valor de una celda de la tabla
function formatCellValue(col, item) {
    const key = col.key;
    if (key === "nombreCompleto") {
        return getFullName(item) || item.documento || "—";
    }
    const val = item[key];
    const hasValue = val !== null && val !== undefined && String(val).trim() !== "";
    if (!hasValue) return "—";

    if (col.type === "months") {
        const n = Number(val);
        return `${val} ${n === 1 ? "mes" : "meses"}`;
    }
    return String(val);
}

// Texto corto que identifica un registro
function getRecordSummary(mod, item) {
    if (!item) return "";
    if (mod.key === "programas") return `${item.codigo || ""} — ${item.nombre || ""}`.replace(/^ — | — $/g, "");
    if (mod.key === "aprendices") return getFullName(item) || item.documento || "";
    return "";
}

// Texto de un registro usado por el filtro local
function getSearchableText(mod, item) {
    const parts = mod.columns.map((col) => formatCellValue(col, item));
    for (const field of mod.fields) {
        if (!field.relation && item[field.name] !== undefined && item[field.name] !== null) {
            parts.push(String(item[field.name]));
        }
    }
    return normalizeSearchText(parts.join(" "));
}

// Dibuja las tarjetas del panel de inicio
function renderDashboard() {
    els.dashboardGrid.innerHTML = Object.values(MODULES)
        .map((mod) => {
            const count = state.records[mod.key]?.length ?? 0;
            return `
                <button type="button" class="module-card" data-open-module="${escapeHtml(mod.key)}">
                    <span class="module-card-icon">
                        <span class="icon" style="--icon-url: url('../icons/${escapeHtml(mod.icon)}')" aria-hidden="true"></span>
                    </span>
                    <span>
                        <div class="module-card-title">${escapeHtml(mod.title)}</div>
                        <div class="module-card-desc">${escapeHtml(mod.description)}</div>
                        <div class="module-card-count">${count} ${count === 1 ? "registro" : "registros"}</div>
                    </span>
                </button>
            `;
        })
        .join("");
}

// Muestra u oculta el mensaje de carga
function setLoading(isLoading) {
    els.loadingState.classList.toggle("hidden", !isLoading);
    if (isLoading) {
        els.table.classList.add("hidden");
        els.emptyState.classList.add("hidden");
    }
}

// Actualiza el contador de registros
function updateStatsLabel(filteredCount, totalCount, hasQuery) {
    if (!els.statsBox) return;
    if (hasQuery) {
        els.statsBox.innerHTML = `Mostrando <strong id="total-count">${filteredCount}</strong> de ${totalCount}`;
    } else {
        els.statsBox.innerHTML = `Total: <strong id="total-count">${totalCount}</strong>`;
    }
    els.totalCount = document.getElementById("total-count");
}

// Control de la busqueda remota de aprendices
let remoteSearchTimer = null;
let remoteSearchSeq = 0;

// Busca aprendices en el backend con GET /api/aprendices/buscar
function applyRemoteSearch(rawQuery) {
    clearTimeout(remoteSearchTimer);
    const seq = ++remoteSearchSeq;
    remoteSearchTimer = setTimeout(async () => {
        const res = await buscarAprendices(rawQuery);
        if (seq !== remoteSearchSeq || state.activeSection !== "aprendices") return;
        if (!res.ok) {
            showToast("error", res.status, "No se pudo realizar la búsqueda", res.descripcion, "aprendices");
            return;
        }
        state.filtered = Array.isArray(res.data) ? res.data : [];
        renderTable();
    }, SEARCH_DEBOUNCE_MS);
}

// Filtra la tabla segun el texto del buscador
function applyFilter() {
    const mod = MODULES[state.activeSection];
    const currentList = state.records[state.activeSection] || [];
    const rawQuery = els.searchInput.value.trim();
    const q = normalizeSearchText(rawQuery);

    els.btnClearSearch.classList.toggle("hidden", rawQuery.length === 0);

    if (mod?.remoteSearch && rawQuery) {
        applyRemoteSearch(rawQuery);
        return;
    }
    remoteSearchSeq++;
    clearTimeout(remoteSearchTimer);

    if (!q || !mod) {
        state.filtered = [...currentList];
    } else {
        const tokens = q.split(/\s+/).filter(Boolean);
        state.filtered = currentList.filter((item) => {
            const haystack = getSearchableText(mod, item);
            return tokens.every((token) => haystack.includes(token));
        });
    }

    renderTable();
}

// Clase CSS segun el estado del registro
function getStatusBadgeClass(value) {
    return value === "Inactivo" ? "estado-inactivo" : "estado-activo";
}

// Dibuja la tabla del modulo activo
function renderTable() {
    const mod = MODULES[state.activeSection];
    if (!mod) return;

    const totalInModule = (state.records[mod.key] || []).length;
    const rawQuery = els.searchInput.value.trim();
    const hasQuery = rawQuery.length > 0;

    updateStatsLabel(state.filtered.length, totalInModule, hasQuery);

    if (state.filtered.length === 0) {
        els.table.classList.add("hidden");
        els.tableHead.innerHTML = "";
        els.tableBody.innerHTML = "";
        els.emptyState.classList.remove("hidden");

        if (totalInModule === 0) {
            els.emptyStateIcon.style.setProperty("--icon-url", `url('../icons/${mod.icon}')`);
            els.emptyStateTitle.textContent = mod.emptyMessage;
            els.emptyStateDesc.textContent = `Haz clic en «${mod.newLabel}» para agregar el primer registro.`;
            els.btnEmptyAction.textContent = mod.newLabel;
            els.btnEmptyAction.dataset.emptyAction = "create";
            els.btnEmptyAction.className = "btn btn-primary btn-sm";
            els.btnEmptyAction.classList.remove("hidden");
        } else {
            els.emptyStateIcon.style.setProperty("--icon-url", "url('../icons/search.png')");
            els.emptyStateTitle.textContent = `Sin resultados para «${rawQuery}»`;
            els.emptyStateDesc.textContent = `Prueba con otro término o limpia la búsqueda para ver los ${totalInModule} registros disponibles.`;
            els.btnEmptyAction.textContent = "Limpiar búsqueda";
            els.btnEmptyAction.dataset.emptyAction = "clear-search";
            els.btnEmptyAction.className = "btn btn-secondary btn-sm";
            els.btnEmptyAction.classList.remove("hidden");
        }
        return;
    }

    els.emptyState.classList.add("hidden");
    els.table.classList.remove("hidden");

    const columns = mod.columns;

    els.tableHead.innerHTML = `
        <tr>
            ${columns.map((col) => `<th>${escapeHtml(col.label)}</th>`).join("")}
            <th class="th-actions">Acciones</th>
        </tr>
    `;

    els.tableBody.innerHTML = state.filtered
        .map((item) => {
            const id = getRecordId(item);
            const recordLabel = getRecordSummary(mod, item) || mod.singular;

            const cells = columns
                .map((col) => {
                    const text = formatCellValue(col, item);
                    const classes = [col.className || ""];
                    if (text === "—") classes.push("cell-muted");
                    const classAttr = classes.filter(Boolean).join(" ");
                    const dataLabel = `data-label="${escapeHtml(col.label)}"`;

                    if (col.type === "switch") {
                        const isActivo = item.estado !== "Inactivo";
                        const targetEstado = isActivo ? "Inactivo" : "Activo";
                        return `
                            <td class="${classAttr}" ${dataLabel}>
                                <div class="status-switch">
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked="${isActivo ? "true" : "false"}"
                                        aria-label="Cambiar estado de ${escapeHtml(recordLabel)} a ${targetEstado}"
                                        title="${isActivo ? "Desactivar aprendiz" : "Activar aprendiz"}"
                                        class="switch-control"
                                        data-action="toggle-estado"
                                        data-id="${escapeHtml(id)}"
                                    >
                                        <span class="switch-thumb" aria-hidden="true"></span>
                                    </button>
                                    <span class="switch-label ${isActivo ? "is-active" : ""}">${escapeHtml(text)}</span>
                                </div>
                            </td>
                        `;
                    }

                    if (col.type === "badge") {
                        const cls = getStatusBadgeClass(item[col.key]);
                        return `<td class="${classAttr}" ${dataLabel}><span class="estado-badge ${cls}">${escapeHtml(text)}</span></td>`;
                    }

                    const titleAttr = col.className === "cell-wrap" && text !== "—" ? ` title="${escapeHtml(text)}"` : "";
                    return `<td class="${classAttr}" ${dataLabel}${titleAttr}>${escapeHtml(text)}</td>`;
                })
                .join("");

            return `
                <tr>
                    ${cells}
                    <td class="td-actions">
                        <div class="actions-cell">
                            <button
                                type="button"
                                class="btn-icon-action"
                                data-action="edit"
                                data-id="${escapeHtml(id)}"
                                aria-label="Editar ${escapeHtml(mod.singular.toLowerCase())} ${escapeHtml(recordLabel)}"
                                title="Editar"
                            >
                                <span class="icon" style="--icon-url: url('../icons/pencil.png')" aria-hidden="true"></span>
                            </button>
                            <button
                                type="button"
                                class="btn-icon-action btn-danger-ghost"
                                data-action="delete"
                                data-id="${escapeHtml(id)}"
                                aria-label="Eliminar ${escapeHtml(mod.singular.toLowerCase())} ${escapeHtml(recordLabel)}"
                                title="Eliminar"
                            >
                                <span class="icon" style="--icon-url: url('../icons/trash-2.png')" aria-hidden="true"></span>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        })
        .join("");
}

// Elementos que pueden recibir el foco dentro de un contenedor
function getFocusableElements(container) {
    if (!container) return [];
    return [...container.querySelectorAll(
        'button:not([disabled]):not(.hidden), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter((el) => el.offsetParent !== null);
}

// Guarda los valores actuales del formulario
function captureFormSnapshot() {
    const mod = MODULES[state.activeSection];
    if (!mod) return {};
    const snapshot = {};
    for (const field of mod.fields) {
        const ctrl = els.form.elements.namedItem(field.name);
        snapshot[field.name] = ctrl ? String(ctrl.value ?? "") : "";
    }
    return snapshot;
}

// Indica si el formulario tiene cambios sin guardar
function hasUnsavedChanges() {
    if (els.modalBackdrop.classList.contains("hidden") || !state.initialFormSnapshot) return false;
    const current = captureFormSnapshot();
    return Object.keys(state.initialFormSnapshot).some(
        (key) => current[key] !== state.initialFormSnapshot[key]
    );
}

// Abre el formulario para crear o editar un registro
function openModal(item = null) {
    const mod = MODULES[state.activeSection];
    if (!mod) return;

    state.lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    state.editingId = item ? getRecordId(item) : null;
    state.editingRecord = item ? { ...item } : null;
    els.modalTitle.textContent = item ? `Editar ${mod.singular.toLowerCase()}` : mod.newLabel;

    els.formFields.innerHTML = mod.fields
        .map((field) => {
            const rawVal = item
                ? item[field.name] ?? ""
                : typeof field.defaultValue === "function"
                ? field.defaultValue()
                : "";
            const fullClass = field.fullWidth ? " full-width" : "";
            const idAttr = `field-${field.name}`;
            const errorId = `${idAttr}-error`;

            let controlHtml = "";
            if (field.type === "select") {
                const options = field.relation
                    ? (state.records[field.relation] || []).map((rel) => ({
                          value: String(getRecordId(rel)),
                          label: field.optionLabel(rel),
                      }))
                    : (field.options || []).map((opt) => ({ value: opt, label: opt }));

                const firstOpt = field.emptyOption
                    ? `<option value="">${escapeHtml(field.emptyOption)}</option>`
                    : "";

                const isLocked = Boolean(item && field.fixedOnEdit);
                controlHtml = `
                    <select id="${idAttr}" name="${field.name}" aria-describedby="${errorId}" ${field.required ? "required" : ""} ${
                        isLocked ? "disabled" : ""
                    }>
                        ${firstOpt}
                        ${options
                            .map(
                                (o) =>
                                    `<option value="${escapeHtml(o.value)}" ${
                                        String(rawVal) === String(o.value) ? "selected" : ""
                                    }>${escapeHtml(o.label)}</option>`
                            )
                            .join("")}
                    </select>
                `;
            } else if (field.type === "textarea") {
                const maxAttr = field.maxLength ? `maxlength="${field.maxLength}"` : "";
                controlHtml = `<textarea id="${idAttr}" name="${field.name}" rows="3" aria-describedby="${errorId}" ${maxAttr} placeholder="${escapeHtml(
                    field.placeholder || ""
                )}">${escapeHtml(rawVal)}</textarea>`;
            } else {
                const extra = [
                    field.min !== undefined ? `min="${field.min}"` : "",
                    field.max !== undefined ? `max="${field.max}"` : "",
                    field.step !== undefined ? `step="${field.step}"` : "",
                    field.minLength !== undefined ? `minlength="${field.minLength}"` : "",
                    field.maxLength !== undefined ? `maxlength="${field.maxLength}"` : "",
                    field.minDate !== undefined ? `min="${field.minDate}"` : "",
                    field.noFutureDate ? `max="${new Date().toISOString().slice(0, 10)}"` : "",
                    field.uppercase ? 'spellcheck="false" autocapitalize="characters"' : "",
                ]
                    .filter(Boolean)
                    .join(" ");

                controlHtml = `<input type="${field.type}" id="${idAttr}" name="${field.name}" value="${escapeHtml(
                    rawVal
                )}" aria-describedby="${errorId}" placeholder="${escapeHtml(field.placeholder || "")}" ${
                    field.required ? "required" : ""
                } ${extra} />`;
            }

            return `
                <div class="form-group${fullClass}">
                    <label for="${idAttr}">${escapeHtml(field.label)}</label>
                    ${controlHtml}
                    <span id="${errorId}" class="field-error" data-error-for="${field.name}" aria-live="polite"></span>
                </div>
            `;
        })
        .join("");

    state.initialFormSnapshot = captureFormSnapshot();

    els.modalBackdrop.classList.remove("hidden");
    els.modalBackdrop.setAttribute("aria-hidden", "false");
    const firstControl = els.formFields.querySelector("input:not([disabled]), select:not([disabled]), textarea:not([disabled])");
    (firstControl || els.btnCloseModal)?.focus();
}

// Cierra el formulario y limpia su estado
function closeModal() {
    els.modalBackdrop.classList.add("hidden");
    els.modalBackdrop.setAttribute("aria-hidden", "true");
    els.form.reset();
    state.editingId = null;
    state.editingRecord = null;
    state.initialFormSnapshot = null;

    if (state.lastFocusedElement && document.contains(state.lastFocusedElement)) {
        state.lastFocusedElement.focus();
    }
    state.lastFocusedElement = null;
}

// Pide confirmacion antes de cerrar si hay cambios
async function requestCloseModal() {
    if (state.busy) return;
    if (!hasUnsavedChanges()) {
        closeModal();
        return;
    }

    const discard = await showConfirmDialog({
        title: "Descartar cambios",
        message: "Tienes cambios sin guardar en el formulario. ¿Deseas descartarlos y cerrar?",
        confirmText: "Descartar cambios",
        cancelText: "Seguir editando",
        variant: "warning",
    });

    if (discard) {
        closeModal();
    }
}

// Cierra el dialogo de confirmacion con la respuesta elegida
function closeConfirmDialog(accepted) {
    if (!state.confirmResolver) return;
    const resolve = state.confirmResolver;
    state.confirmResolver = null;

    els.confirmBackdrop.classList.add("hidden");
    els.confirmBackdrop.setAttribute("aria-hidden", "true");

    const returnTarget = state.confirmReturnFocus;
    state.confirmReturnFocus = null;
    if (returnTarget && document.contains(returnTarget)) {
        returnTarget.focus();
    }

    resolve(Boolean(accepted));
}

// Muestra un dialogo de confirmacion y espera la respuesta
function showConfirmDialog({
    title,
    message,
    confirmText = "Confirmar",
    cancelText = "Cancelar",
    variant = "danger",
}) {
    if (state.confirmResolver) {
        closeConfirmDialog(false);
    }

    state.confirmReturnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    els.confirmTitle.textContent = title;
    els.confirmMessage.textContent = message;
    els.btnConfirmAccept.textContent = confirmText;
    els.btnConfirmCancel.textContent = cancelText;

    els.btnConfirmAccept.className = variant === "primary" ? "btn btn-primary" : "btn btn-danger";
    els.confirmIcon.classList.toggle("is-warning", variant === "warning");

    els.confirmBackdrop.classList.remove("hidden");
    els.confirmBackdrop.setAttribute("aria-hidden", "false");
    els.btnConfirmCancel.focus();

    return new Promise((resolve) => {
        state.confirmResolver = resolve;
    });
}

// Modulo 4: Validacion del formulario y conexion con app.js

// Limpia espacios y ajusta mayusculas o minusculas
function normalizeFieldValue(field, rawValue) {
    let val = String(rawValue ?? "").trim();
    if (field.type !== "textarea") {
        val = val.replace(/\s+/g, " ");
    }
    if (field.uppercase) val = val.toUpperCase();
    if (field.lowercase) val = val.toLowerCase();
    return val;
}

// Opciones validas de una lista desplegable
function getValidSelectValues(field) {
    if (field.relation) {
        return (state.records[field.relation] || []).map((rel) => String(getRecordId(rel)));
    }
    return field.options || [];
}

// Muestra u oculta el error de un campo
function setFieldError(fieldName, message = "") {
    const input = els.form.elements.namedItem(fieldName);
    const errorEl = els.form.querySelector(`[data-error-for="${fieldName}"]`);

    if (input instanceof HTMLElement) {
        if (message) {
            input.classList.add("field-invalid");
            input.setAttribute("aria-invalid", "true");
        } else {
            input.classList.remove("field-invalid");
            input.removeAttribute("aria-invalid");
        }
    }
    if (errorEl) {
        errorEl.textContent = message;
    }
}

// Valida textos tipo titulo
function validateTituloText(value) {
    if (!/^[\p{L}\p{M}0-9 .,'()-]+$/u.test(value)) {
        return "Debe usar solo letras, números, espacios o puntuación básica.";
    }
    if (!/^[\p{L}0-9]/u.test(value) || /[-']$/.test(value)) {
        return "Debe iniciar con letra o número y no terminar en guion o apóstrofo.";
    }
    if (/([.,'-])\1|[.,'-]{2,}/.test(value)) {
        return "No repitas signos de puntuación consecutivos.";
    }
    if ((value.match(/\p{L}/gu) || []).length < 2) {
        return "Debe incluir al menos dos letras (no puede ser solo números).";
    }
    return "";
}

// Valida textos libres
function validateFreeText(value) {
    if (/[<>]/.test(value)) {
        return "No se permiten los caracteres < o >.";
    }
    if (!/[\p{L}0-9]/u.test(value)) {
        return "Ingresa un texto válido con letras o números.";
    }
    return "";
}

// Valida un campo y devuelve el error y el valor limpio
function validateSingleField(field, rawValue) {
    const value = normalizeFieldValue(field, rawValue);

    if (field.type === "select") {
        if (!value) {
            return {
                error: field.required ? `Selecciona una opción para ${field.label.replace(" *", "").toLowerCase()}.` : "",
                parsed: "",
            };
        }
        const validOptions = getValidSelectValues(field);
        if (!validOptions.includes(value)) {
            return { error: "La opción seleccionada no es válida.", parsed: "" };
        }
        return { error: "", parsed: value };
    }

    if (!value) {
        return {
            error: field.required ? "Este campo es obligatorio." : "",
            parsed: "",
        };
    }

    if (field.minLength && value.length < field.minLength) {
        return {
            error: `Debe tener al menos ${field.minLength} caracteres.`,
            parsed: value,
        };
    }

    if (field.maxLength && value.length > field.maxLength) {
        return {
            error: `Usa como máximo ${field.maxLength} caracteres.`,
            parsed: value,
        };
    }

    if (field.textType === "titulo") {
        const errTitulo = validateTituloText(value);
        if (errTitulo) return { error: errTitulo, parsed: value };
    }

    if (field.textType === "libre") {
        const errLibre = validateFreeText(value);
        if (errLibre) return { error: errLibre, parsed: value };
    }

    if (field.pattern && !field.pattern.regex.test(value)) {
        return { error: field.pattern.message, parsed: value };
    }

    if (field.type === "number") {
        const normalizedNum = value.replace(",", ".");
        const numericPattern = field.integer ? /^\d+$/ : /^\d+(?:\.\d{1,2})?$/;
        if (!numericPattern.test(normalizedNum)) {
            return {
                error: field.integer
                    ? "Ingresa solo números enteros positivos."
                    : "Ingresa un número válido con máximo 2 decimales (ej. 4.5).",
                parsed: value,
            };
        }

        const num = Number(normalizedNum);
        if (Number.isNaN(num)) {
            return { error: "Ingresa un número válido.", parsed: value };
        }
        if ((field.min !== undefined && num < field.min) || (field.max !== undefined && num > field.max)) {
            return {
                error: `El valor debe estar entre ${field.min ?? 0} y ${field.max ?? "el máximo permitido"}.`,
                parsed: value,
            };
        }
        return { error: "", parsed: num };
    }

    if (field.type === "date") {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return { error: "Ingresa una fecha válida.", parsed: value };
        }
        const parsedDate = new Date(`${value}T00:00:00`);
        if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== value) {
            return { error: "La fecha ingresada no existe en el calendario.", parsed: value };
        }
        if (field.minDate && value < field.minDate) {
            return { error: `La fecha no puede ser anterior a ${field.minDate}.`, parsed: value };
        }
        const today = new Date().toISOString().slice(0, 10);
        if (field.noFutureDate && value > today) {
            return { error: "La fecha no puede ser futura.", parsed: value };
        }
        if (field.minAgeYears) {
            const limitDate = new Date();
            limitDate.setFullYear(limitDate.getFullYear() - field.minAgeYears);
            const maxBirthDate = limitDate.toISOString().slice(0, 10);
            if (value > maxBirthDate) {
                return { error: `Debe tener al menos ${field.minAgeYears} años de edad.`, parsed: value };
            }
        }
        return { error: "", parsed: value };
    }

    return { error: "", parsed: value };
}

// Revisa duplicados con los datos ya cargados
function checkUniqueConstraints(mod, payload, editingId) {
    if (!mod.uniqueFields?.length) return [];

    const existing = state.records[mod.key] || [];
    const conflicts = [];

    for (const rule of mod.uniqueFields) {
        const allPresent = rule.fields.every((f) => String(payload[f] ?? "") !== "");
        if (!allPresent) continue;

        const isDuplicate = existing.some((item) => {
            if (editingId && String(getRecordId(item)) === String(editingId)) return false;
            return rule.fields.every(
                (f) => String(item[f] ?? "").trim().toLowerCase() === String(payload[f] ?? "").trim().toLowerCase()
            );
        });

        if (isDuplicate) {
            conflicts.push({ field: rule.fields[rule.fields.length - 1], message: rule.message });
        }
    }

    return conflicts;
}

// Valida todo el formulario y arma los datos a enviar
function validateForm(mod) {
    const payload = {};
    let firstInvalidInput = null;
    let hasErrors = false;

    for (const field of mod.fields) {
        const input = els.form.elements.namedItem(field.name);
        const isLocked = Boolean(state.editingId && field.fixedOnEdit);
        const rawInput = isLocked ? state.editingRecord?.[field.name] ?? "" : input ? input.value : "";

        if (!isLocked && input instanceof HTMLInputElement && input.validity?.badInput) {
            hasErrors = true;
            setFieldError(field.name, "Ingresa un número o fecha válida.");
            if (!firstInvalidInput) firstInvalidInput = input;
            continue;
        }

        const { error, parsed } = validateSingleField(field, rawInput);

        if (input && !isLocked && field.type !== "select" && field.type !== "number" && typeof parsed === "string") {
            input.value = parsed;
        }

        if (error) {
            hasErrors = true;
            setFieldError(field.name, error);
            if (!firstInvalidInput && input instanceof HTMLElement) {
                firstInvalidInput = input;
            }
        } else {
            setFieldError(field.name, "");
            payload[field.name] = parsed;
        }
    }

    if (!hasErrors) {
        const duplicates = checkUniqueConstraints(mod, payload, state.editingId);
        for (const dup of duplicates) {
            hasErrors = true;
            setFieldError(dup.field, dup.message);
            const input = els.form.elements.namedItem(dup.field);
            if (!firstInvalidInput && input instanceof HTMLElement) {
                firstInvalidInput = input;
            }
        }
    }

    firstInvalidInput?.focus();
    return { isValid: !hasErrors, payload };
}

// Carga los totales del panel de inicio
async function handleLoadDashboard(notifySuccess = false) {
    const resumen = await consultarResumenInicial();
    state.lastSyncAt = Date.now();
    state.records = { ...state.records, ...resumen.colecciones };
    if (state.activeSection !== "inicio") return;
    renderDashboard();

    if (!resumen.ok) {
        showToast("error", resumen.status, "No se pudo cargar el panel", resumen.descripcion, "inicio");
    } else if (notifySuccess) {
        const total = Object.values(resumen.colecciones).reduce(
            (acc, list) => acc + (Array.isArray(list) ? list.length : 0),
            0
        );
        showToast(
            "success",
            resumen.status,
            "Panel actualizado",
            `${total} ${total === 1 ? "registro" : "registros"} en total.`,
            "inicio"
        );
    }
}

// Carga los registros del modulo activo
async function handleLoadModule(moduleKey, showSuccessToast = false, showLoadingUi = true) {
    const mod = MODULES[moduleKey];
    if (!mod) return;

    if (showLoadingUi) setLoading(true);
    const deps = mod.deps || [];
    const targets = [moduleKey, ...deps];

    const responses = await Promise.all(
        targets.map(async (key) => ({ key, res: await obtenerTodos(key) }))
    );
    state.lastSyncAt = Date.now();

    for (const { key, res } of responses) {
        if (res.ok && Array.isArray(res.data)) {
            state.records[key] = res.data;
        }
    }

    if (state.activeSection !== moduleKey) return;

    const mainRes = responses.find((r) => r.key === moduleKey)?.res;
    if (showLoadingUi) setLoading(false);

    if (!mainRes || !mainRes.ok) {
        state.records[moduleKey] = [];
        applyFilter();
        showToast(
            "error",
            mainRes?.status ?? "Sin conexión",
            `No se pudieron cargar los ${mod.title.toLowerCase()}`,
            mainRes?.descripcion || "Verifica que el servicio local esté activo e intenta nuevamente.",
            moduleKey
        );
        return;
    }

    applyFilter();

    if (showSuccessToast) {
        const n = state.records[moduleKey].length;
        showToast(
            "success",
            mainRes.status,
            `${mod.title} ${inflect(mod, "cargad")}s`,
            `${n} ${n === 1 ? "registro" : "registros"}.`,
            moduleKey
        );
    }
}

// Recarga los datos y revisa duplicados antes de guardar
async function syncLiveReferencesAndCheckDuplicates(mod, payload, editingId) {
    const keys = [mod.key, ...(mod.deps || [])];
    const responses = await Promise.all(keys.map(async (k) => [k, await obtenerTodos(k)]));

    for (const [k, res] of responses) {
        if (!res.ok || !Array.isArray(res.data)) {
            return {
                ok: false,
                status: res.status,
                title: "No pudimos comprobar la información",
                message: res.descripcion,
            };
        }
        state.records[k] = res.data;
    }

    for (const field of mod.fields) {
        if (field.relation && payload[field.name]) {
            const exists = (state.records[field.relation] || []).some(
                (rel) => String(getRecordId(rel)) === String(payload[field.name])
            );
            if (!exists) {
                setFieldError(field.name, "La opción elegida ya no existe. Selecciona otra.");
                return {
                    ok: false,
                    status: "Validación",
                    title: "Opción ya no disponible",
                    message: "El registro relacionado fue eliminado. Elige otra opción.",
                };
            }
        }
    }

    const duplicates = checkUniqueConstraints(mod, payload, editingId);
    if (duplicates.length) {
        for (const dup of duplicates) setFieldError(dup.field, dup.message);
        els.form.elements.namedItem(duplicates[0].field)?.focus();
        return {
            ok: false,
            status: "Validación",
            title: "Registro duplicado",
            message: "Revisa el campo marcado para evitar duplicados.",
        };
    }

    return { ok: true };
}

// Marca en el formulario los errores 400 y 409 que devuelve el backend
function markServerFieldErrors(mod, res) {
    const detalles = res.data?.detalles;
    if (res.status === 400 && detalles && typeof detalles === "object") {
        for (const [campo, mensaje] of Object.entries(detalles)) {
            if (mod.fields.some((f) => f.name === campo)) setFieldError(campo, mensaje);
        }
        return;
    }
    if (res.status === 409) {
        const rule = (mod.uniqueFields || []).find((u) => u.message === res.descripcion);
        if (rule) setFieldError(rule.fields[rule.fields.length - 1], rule.message);
    }
}

// Guarda el registro con POST o PUT
async function handleSaveRecord(event) {
    event.preventDefault();
    if (state.busy) return;
    const mod = MODULES[state.activeSection];
    if (!mod) return;

    const { isValid, payload } = validateForm(mod);
    if (!isValid) {
        showToast(
            "error",
            "Validación",
            "Datos incompletos o con errores",
            "Corrige los campos resaltados antes de guardar."
        );
        return;
    }

    const editingId = state.editingId;
    const isEdit = Boolean(editingId);
    state.busy = true;
    els.btnSave.disabled = true;

    try {
        const integrity = await syncLiveReferencesAndCheckDuplicates(mod, payload, editingId);
        if (!integrity.ok) {
            showToast("error", integrity.status, integrity.title, integrity.message);
            return;
        }

        const body = Object.fromEntries(
            Object.entries(payload).map(([key, value]) => [key, value === "" ? null : value])
        );
        const res = isEdit
            ? await actualizarRegistro(mod.key, editingId, { id: editingId, ...body })
            : await crearRegistro(mod.key, body);

        if (!res.ok) {
            markServerFieldErrors(mod, res);
            showToast(
                "error",
                res.status,
                `No se pudo ${isEdit ? "actualizar" : "crear"} ${mod.article} ${mod.singular.toLowerCase()}`,
                res.descripcion
            );
            return;
        }

        closeModal();
        showToast(
            "success",
            res.status,
            isEdit ? `${mod.singular} ${inflect(mod, "actualizad")}` : `${mod.singular} ${inflect(mod, "cread")}`
        );

        await handleLoadModule(mod.key, false);
    } finally {
        state.busy = false;
        els.btnSave.disabled = false;
    }
}

// Cambia el estado del aprendiz con PATCH
async function handleToggleEstado(id) {
    if (state.busy) return;
    const item = (state.records.aprendices || []).find((a) => String(getRecordId(a)) === String(id));
    if (!item) return;

    const nuevoEstado = item.estado === "Inactivo" ? "Activo" : "Inactivo";
    state.busy = true;
    try {
        const res = await parchearRegistro("aprendices", id, { estado: nuevoEstado });
        if (!res.ok) {
            showToast("error", res.status, "No se pudo cambiar el estado", res.descripcion);
            return;
        }
        showToast(
            "success",
            res.status,
            "Estado actualizado",
            `Aprendiz ${nuevoEstado.toLowerCase()}.`
        );
        await handleLoadModule("aprendices", false);
    } finally {
        state.busy = false;
    }
}

// Muestra una alerta informativa
function showFriendlyAlert(title, message) {
    els.friendlyAlertTitle.textContent = title;
    els.friendlyAlertMessage.textContent = message;
    els.friendlyAlert.classList.remove("hidden");
}

// Oculta la alerta informativa
function hideFriendlyAlert() {
    els.friendlyAlert.classList.add("hidden");
}

// Elimina un registro con DELETE despues de confirmar
async function handleDeleteRecord(id) {
    if (state.busy) return;
    const mod = MODULES[state.activeSection];
    if (!mod) return;

    const item = (state.records[mod.key] || []).find((r) => String(getRecordId(r)) === String(id));
    const summary = getRecordSummary(mod, item);
    const labelText = summary ? `«${summary}»` : "";

    const confirmed = await showConfirmDialog({
        title: `Eliminar ${mod.singular.toLowerCase()}`,
        message: `¿Seguro que deseas eliminar ${mod.article} ${mod.singular.toLowerCase()} ${labelText}? Esta acción no se puede deshacer.`.replace(/\s+\?/, "?"),
        confirmText: "Eliminar",
        cancelText: "Cancelar",
        variant: "danger",
    });
    if (!confirmed) return;

    state.busy = true;
    try {
        const res = await eliminarRegistro(mod.key, id);

        if (!res.ok) {
            showToast(
                "error",
                res.status,
                `No se pudo eliminar ${mod.article} ${mod.singular.toLowerCase()}`,
                res.descripcion
            );
            return;
        }

        showToast("success", res.status, `${mod.singular} ${inflect(mod, "eliminad")}`);
        await handleLoadModule(mod.key, false);
    } finally {
        state.busy = false;
    }
}

// Modulo 5: Navegacion, menu, teclado y eventos

// Cambia entre el panel de inicio y los modulos
function selectSection(sectionKey) {
    state.activeSection = sectionKey;
    els.searchInput.value = "";
    els.btnClearSearch.classList.add("hidden");
    clearSectionPendingToasts(sectionKey);
    closeMobileMenu();

    els.navLinks.forEach((btn) => {
        const isActive = btn.dataset.section === sectionKey;
        btn.classList.toggle("active", isActive);
        if (isActive) {
            btn.setAttribute("aria-current", "page");
        } else {
            btn.removeAttribute("aria-current");
        }
    });

    if (sectionKey === "inicio" || !MODULES[sectionKey]) {
        els.topbarTitle.textContent = "Inicio";
        els.dashboardView.classList.remove("hidden");
        els.crudView.classList.add("hidden");
        handleLoadDashboard(false);
        return;
    }

    const mod = MODULES[sectionKey];
    els.topbarTitle.textContent = mod.title;
    els.moduleTitle.textContent = mod.title;
    els.moduleSubtitle.textContent = mod.description;
    els.btnNewLabel.textContent = mod.newLabel;
    els.searchInput.placeholder = mod.remoteSearch
        ? "Buscar por nombre, apellido o documento..."
        : "Buscar en la tabla...";

    els.dashboardView.classList.add("hidden");
    els.crudView.classList.remove("hidden");
    handleLoadModule(mod.key, false);
}

// Recarga la vista al volver a la pestana
function refreshActiveViewSilently() {
    if (document.hidden || state.busy) return;
    if (!els.modalBackdrop.classList.contains("hidden") || !els.confirmBackdrop.classList.contains("hidden")) {
        return;
    }
    if (Date.now() - state.lastSyncAt < 3000) return;

    if (state.activeSection === "inicio" || !MODULES[state.activeSection]) {
        handleLoadDashboard(false);
    } else {
        handleLoadModule(state.activeSection, false, false);
    }
}

// Actualiza el atributo aria-expanded del menu
function updateMenuExpandedState() {
    const isMobile = window.matchMedia("(max-width: 760px)").matches;
    const isExpanded = isMobile
        ? document.body.classList.contains("menu-open")
        : !document.body.classList.contains("sidebar-collapsed");
    els.btnToggleMenu.setAttribute("aria-expanded", String(isExpanded));
}

// Cierra el menu en pantallas pequenas
function closeMobileMenu() {
    document.body.classList.remove("menu-open");
    els.sidebarBackdrop.classList.add("hidden");
    updateMenuExpandedState();
}

// Abre o cierra el menu lateral
function toggleMenu() {
    const isMobile = window.matchMedia("(max-width: 760px)").matches;
    if (isMobile) {
        const isOpen = document.body.classList.toggle("menu-open");
        els.sidebarBackdrop.classList.toggle("hidden", !isOpen);
        updateMenuExpandedState();
        if (isOpen) {
            els.sidebar.querySelector(".nav-link.active, .nav-link")?.focus();
        }
    } else {
        document.body.classList.toggle("sidebar-collapsed");
        updateMenuExpandedState();
    }
}

// Eventos del menu y la navegacion
els.btnToggleMenu.addEventListener("click", toggleMenu);
els.sidebarBackdrop.addEventListener("click", closeMobileMenu);
els.brandLink.addEventListener("click", (e) => {
    e.preventDefault();
    selectSection("inicio");
});
els.navLinks.forEach((btn) => {
    btn.addEventListener("click", () => selectSection(btn.dataset.section));
});

els.dashboardGrid.addEventListener("click", (e) => {
    const card = e.target.closest("[data-open-module]");
    if (card) selectSection(card.dataset.openModule);
});

// Eventos de botones, ventana y formulario
els.btnCloseFriendlyAlert.addEventListener("click", hideFriendlyAlert);
els.btnNew.addEventListener("click", () => openModal());
window.addEventListener("focus", refreshActiveViewSilently);
document.addEventListener("visibilitychange", refreshActiveViewSilently);
els.btnCloseModal.addEventListener("click", requestCloseModal);
els.btnCancel.addEventListener("click", requestCloseModal);
els.modalBackdrop.addEventListener("click", (e) => {
    if (e.target === els.modalBackdrop) requestCloseModal();
});

// Eventos del dialogo de confirmacion
els.btnCloseConfirm.addEventListener("click", () => closeConfirmDialog(false));
els.btnConfirmCancel.addEventListener("click", () => closeConfirmDialog(false));
els.btnConfirmAccept.addEventListener("click", () => closeConfirmDialog(true));
els.confirmBackdrop.addEventListener("click", (e) => {
    if (e.target === els.confirmBackdrop) closeConfirmDialog(false);
});

// Eventos del buscador y del estado vacio
els.btnClearSearch.addEventListener("click", () => {
    els.searchInput.value = "";
    applyFilter();
    els.searchInput.focus();
});

els.btnEmptyAction.addEventListener("click", () => {
    const action = els.btnEmptyAction.dataset.emptyAction;
    if (action === "clear-search") {
        els.searchInput.value = "";
        applyFilter();
        els.searchInput.focus();
    } else if (action === "create") {
        openModal();
    }
});

// Atajos de teclado: Escape cierra y Tab queda dentro del modal
document.addEventListener("keydown", (e) => {
    const confirmOpen = !els.confirmBackdrop.classList.contains("hidden");
    const modalOpen = !els.modalBackdrop.classList.contains("hidden");

    if (e.key === "Escape") {
        if (confirmOpen) {
            e.preventDefault();
            closeConfirmDialog(false);
            return;
        }
        if (modalOpen) {
            e.preventDefault();
            requestCloseModal();
            return;
        }
        if (document.body.classList.contains("menu-open")) {
            e.preventDefault();
            closeMobileMenu();
            els.btnToggleMenu.focus();
        }
        return;
    }

    if (e.key === "Tab" && (confirmOpen || modalOpen)) {
        const container = confirmOpen ? els.confirmBackdrop : els.modalBackdrop;
        const focusables = getFocusableElements(container);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }
});

// Ajusta el menu cuando cambia el tamano de la ventana
window.addEventListener("resize", updateMenuExpandedState);

// Valida un campo mientras el usuario escribe
function validateFieldEvent(target, normalizeControl = false) {
    const mod = MODULES[state.activeSection];
    if (!mod || !(target instanceof HTMLElement) || !target.getAttribute("name")) return;

    const field = mod.fields.find((f) => f.name === target.getAttribute("name"));
    if (!field) return;

    if (target instanceof HTMLInputElement && target.validity?.badInput) {
        setFieldError(field.name, "Ingresa un número o fecha válida.");
        return;
    }

    const { error, parsed } = validateSingleField(field, target.value);
    if (normalizeControl && field.type !== "select" && field.type !== "number" && typeof parsed === "string") {
        target.value = parsed;
    }

    if (error) {
        setFieldError(field.name, error);
        return;
    }

    // Revisa duplicados mientras el usuario escribe
    const partialPayload = {};
    for (const f of mod.fields) {
        const ctrl = els.form.elements.namedItem(f.name);
        partialPayload[f.name] = f.name === field.name ? parsed : normalizeFieldValue(f, ctrl ? ctrl.value : "");
    }
    const dup = checkUniqueConstraints(mod, partialPayload, state.editingId).find(
        (d) => d.field === field.name || (mod.uniqueFields || []).some((u) => u.fields.includes(field.name) && d.field === u.fields[u.fields.length - 1])
    );
    setFieldError(field.name, dup ? dup.message : "");
}

// Validacion en vivo de los campos del formulario
els.formFields.addEventListener("input", (e) => validateFieldEvent(e.target, false));
els.formFields.addEventListener("change", (e) => validateFieldEvent(e.target, true));
els.formFields.addEventListener("focusout", (e) => validateFieldEvent(e.target, true));

// Busqueda y envio del formulario
els.searchInput.addEventListener("input", applyFilter);
els.form.addEventListener("submit", handleSaveRecord);

// Acciones de cada fila: editar, cambiar estado y eliminar
els.tableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const { action, id } = btn.dataset;
    const currentList = state.records[state.activeSection] || [];

    if (action === "toggle-estado") {
        handleToggleEstado(id);
    } else if (action === "edit") {
        const item = currentList.find((r) => String(getRecordId(r)) === String(id));
        if (item) openModal(item);
    } else if (action === "delete") {
        handleDeleteRecord(id);
    }
});

// Arranque de la aplicacion
updateMenuExpandedState();
selectSection("inicio");
