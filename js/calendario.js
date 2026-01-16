// ==========================
// CONFIGURACIÓN GLOBAL
// ==========================
let mesActual = new Date().getMonth();
let anioActual = new Date().getFullYear();

const nombresMeses = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

// ==========================
// RENDER CALENDARIO
// ==========================
function renderCalendario() {
    document.getElementById("tituloCalendario").textContent =
        `Calendario de Visitas – ${nombresMeses[mesActual]} ${anioActual}`;

    const cont = document.getElementById("calendario");
    cont.innerHTML = "";

    const primerDia = new Date(anioActual, mesActual, 1).getDay();
    const totalDias = new Date(anioActual, mesActual + 1, 0).getDate();

    // Agrupar eventos por fecha
    const eventosPorFecha = {};
    cronograma.forEach(r => {
        const f = new Date(r.fecha);
        if (f.getMonth() === mesActual && f.getFullYear() === anioActual) {
            if (!eventosPorFecha[r.fecha]) eventosPorFecha[r.fecha] = [];
            eventosPorFecha[r.fecha].push(r);
        }
    });

    // Ajuste del offset (primer día de la semana)
    const offset = primerDia === 0 ? 6 : primerDia - 1;
    for (let i = 0; i < offset; i++) cont.appendChild(document.createElement("div"));

    for (let d = 1; d <= totalDias; d++) {
        const fechaISO = `${anioActual}-${String(mesActual + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const box = document.createElement("div");
        box.className = "dia-cal";

        const eventos = eventosPorFecha[fechaISO] || [];
        const visitados = eventos.filter(e => e.estado === "VISITADO").length;
        const total = eventos.length;
        const porcentaje = total ? Math.round((visitados / total) * 100) : 0;

        if (total > 0) {
            box.classList.add("tiene-eventos");
            if (porcentaje >= 90) box.classList.add("ok");
            else if (porcentaje >= 70) box.classList.add("medio");
            else box.classList.add("mal");

            box.innerHTML = `
                <div class="numero-dia">${d}</div>
                <div class="badge-total">${total} PDV</div>
                <div class="resumen-dia">
                    <span>${visitados} ✔</span>
                    <span>${total - visitados} ⏳</span>
                </div>
            `;
        } else {
            box.innerHTML = `<div class="numero-dia">${d}</div>`;
        }

        box.onclick = () => abrirDetalleFecha(fechaISO);
        cont.appendChild(box);
    }
}

// ==========================
// PANEL DETALLE FECHA
// ==========================
function abrirDetalleFecha(fecha) {
    const panel = document.getElementById("panelDetalle");
    const titulo = document.getElementById("panelFecha");
    const contenido = document.getElementById("panelContenido");

    titulo.textContent = `Visitas – ${fecha}`;
    contenido.innerHTML = "";

    // Filtrar solo los eventos de tipo "urbano"
    const eventos = cronograma.filter(r => r.fecha === fecha && r.tipo?.toLowerCase() === "urbano");
    if (eventos.length === 0) {
        contenido.innerHTML = "<p>No hay visitas urbanas programadas.</p>";
        panel.classList.add("abierto");
        return;
    }

    const visitados = eventos.filter(e => e.estado === "VISITADO").length;
    const pendientes = eventos.length - visitados;
    const porcentaje = Math.round((visitados / eventos.length) * 100);

    contenido.innerHTML += `
        <div class="kpi-panel">
            <div><b>${eventos.length}</b><span>Total</span></div>
            <div><b>${visitados}</b><span>Visitados</span></div>
            <div><b>${pendientes}</b><span>Pendientes</span></div>
            <div><b>${porcentaje}%</b><span>Avance</span></div>
        </div>
    `;

    // Total del día (solo urbano)
    const totalPrecios = totalesDia[fecha] || 0;

    console.log("Fecha panel:", fecha);
    console.log("Totales cargados:", totalesDia);


    // Agrupar por municipio
    const porMunicipio = {};
    eventos.forEach(r => {
        if (!porMunicipio[r.centro]) porMunicipio[r.centro] = [];
        porMunicipio[r.centro].push(r);
    });

    // Calcular pasajes solo entre municipios urbanos
    const municipios = Object.keys(porMunicipio);
    let totalPasajes = 0;
    if (municipios.length > 1) {
        const base = municipios[0];
        for (let i = 1; i < municipios.length; i++) {
            const destino = municipios[i];
            const ruta1 = `${base}-${destino}`;
            const ruta2 = `${destino}-${base}`;
            const costo = rutasPasajes[ruta1] ?? rutasPasajes[ruta2] ?? 0;
            totalPasajes += costo * 2;
        }
    }

    contenido.innerHTML += `
        <div class="totales-dia">
            <div class="total-card precios">
                <span class="label">Total: Pasajes - Puntos - Almuerzo</span>
                <span class="valor">$${totalPrecios.toLocaleString()}</span>
            </div>
        </div>
    `;

    // Mostrar PDV por municipio
    Object.entries(porMunicipio).forEach(([municipio, lista]) => {
        const divMun = document.createElement("div");
        divMun.className = "panel-centro";
        divMun.style.setProperty("--color", colores[municipio] || "#2563eb");
        divMun.innerHTML = `<h4>${municipio}</h4>`;

        lista.forEach(pdv => {
            const item = document.createElement("div");
            item.className = "panel-pdv";
            item.innerHTML = `
                <span>${pdv.pdv}</span>
                <span class="estado ${pdv.estado}">${pdv.estado}</span>
            `;
            divMun.appendChild(item);
        });

        contenido.appendChild(divMun);
    });

    panel.classList.add("abierto");
}


// ==========================
// CERRAR PANEL
// ==========================
function cerrarPanel() {
    document.getElementById("panelDetalle").classList.remove("abierto");
}

// ==========================
// NAVEGACIÓN MESES
// ==========================
function mesAnterior() {
    mesActual--;
    if (mesActual < 0) {
        mesActual = 11;
        anioActual--;
    }
    renderCalendario();
}

function mesSiguiente() {
    mesActual++;
    if (mesActual > 11) {
        mesActual = 0;
        anioActual++;
    }
    renderCalendario();
}

document.addEventListener("DOMContentLoaded", () => {
    renderCalendario();
});
