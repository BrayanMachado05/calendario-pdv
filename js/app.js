const API_URL = "https://script.google.com/macros/s/AKfycbwAjS35VWRDnPsIHnQU3n_dauE5nA7bpugql36N-iDk_tNm8gxFw-jrEKm74I78ZEw/exec";

let pagina = 1;
const MAX = 10;
const paleta = ["#2563eb", "#16a34a", "#dc2626", "#9333ea", "#ea580c", "#0891b2"];
const colores = {};
let cronograma = [];
let dataFiltrada = [];

// ======================
// CARGA CSV
// ======================
fetch(API_URL)
    .then(r => r.json())
    .then(data => procesarDesdeSheets(data))
    .catch(err => console.error("Error Sheets:", err));

// ======================
// PROCESAR CSV
// ======================
function procesarCSV(data) {
    cronograma = [];
    const centros = {};

    data.replace(/\uFEFF/g, "").split(/\r?\n/).forEach((linea, idx) => {
        linea = linea.trim();
        if (!linea) return;

        let sep = ";";
        if (linea.includes("\t")) sep = "\t";
        else if (linea.includes(",")) sep = ",";

        const partes = linea.split(sep).map(x => x.trim());
        if (idx === 0 || partes[0].toLowerCase().includes("centro")) return;
        if (partes.length < 6) return;

        const item = {
            centro: partes[0],
            pdv: partes[1],
            tipo: partes[2] || "SIN TIPO",
            zona: partes[3] || "",
            resp: partes[4] || "",
            fecha: partes[5],
            estado: partes[6] || "PENDIENTE"
        };

        if (isNaN(new Date(item.fecha))) return;

        if (!centros[item.centro]) centros[item.centro] = [];
        centros[item.centro].push(item);
    });

    let colorIdx = 0;
    Object.entries(centros).forEach(([centro, lista]) => {
        colores[centro] = paleta[colorIdx++ % paleta.length];
        lista.forEach((x, i) => {
            cronograma.push({ ...x, dia: Math.floor(i / 25) + 1 });
        });
    });

    cronograma.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

    cargarFiltro();
    cargarFiltrosExtras();
    actualizarTodo();
}

function procesarDesdeSheets(data) {

    // ======================
    // LIMPIAR ESTRUCTURAS
    // ======================
    cronograma = [];
    totalesDia = {};
    rutasPasajes = {};
    const centros = {};

    // ======================
    // CRONOGRAMA (pdv)
    // ======================
    data.cronograma.forEach(r => {

        const fechaISO = r.fecha
            ? r.fecha.toString().split("T")[0]
            : "";

        const item = {
            centro: r.centro,
            pdv: r.pdv,
            tipo: r.tipo || "SIN TIPO",
            zona: r.zona || "",
            resp: r.resp || "",
            fecha: fechaISO,
            estado: r.estado || "PENDIENTE"
        };

        if (isNaN(new Date(item.fecha))) return;

        if (!centros[item.centro]) centros[item.centro] = [];
        centros[item.centro].push(item);
    });

    let colorIdx = 0;
    Object.entries(centros).forEach(([centro, lista]) => {
        colores[centro] = paleta[colorIdx++ % paleta.length];
        lista.forEach((x, i) => {
            cronograma.push({
                ...x,
                dia: Math.floor(i / 25) + 1
            });
        });
    });

    cronograma.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

    // ======================
    // TOTALES POR DÍA
    // ======================
    data.totales.forEach(t => {
        const fechaISO = new Date(t.fecha).toISOString().split("T")[0];
        totalesDia[fechaISO] = Number(t.total) || 0;
    });

    // ======================
    // PASAJES
    // ======================
    data.pasajes.forEach(p => {
        if (!p.origen || !p.destino) return;
        rutasPasajes[`${p.origen}-${p.destino}`] = Number(p.costo) || 0;
    });

    console.log("✅ Totales cargados:", totalesDia);

    // ======================
    // ACTUALIZAR UI
    // ======================
    cargarFiltro();
    cargarFiltrosExtras();
    actualizarTodo();
}

// ======================
// FILTROS
// ======================
function cargarFiltro() {
    const s = document.getElementById("filtroCentro");
    s.innerHTML = `<option value="">Todos Los centros de costo</option>`;
    Object.keys(colores).sort().forEach(c => {
        const o = document.createElement("option");
        o.value = c; o.textContent = c;
        s.appendChild(o);
    });
}

function cargarFiltrosExtras() {
    const tipos = new Set();
    const zonas = new Set();
    const estados = new Set();

    cronograma.forEach(r => {
        if (r.tipo) tipos.add(r.tipo);
        if (r.zona) zonas.add(r.zona);
        if (r.estado) estados.add(r.estado);
    });

    const filtroTipo = document.getElementById("filtroTipo");
    filtroTipo.innerHTML = `<option value="">Todos los tipos</option>`;
    tipos.forEach(t => filtroTipo.appendChild(new Option(t, t)));

    const filtroZona = document.getElementById("filtroZona");
    filtroZona.innerHTML = `<option value="">Todas las zonas</option>`;
    zonas.forEach(z => filtroZona.appendChild(new Option(z, z)));

    const filtroEstado = document.getElementById("filtroEstado");
    filtroEstado.innerHTML = `<option value="">Todos los estados</option>`;
    estados.forEach(e => filtroEstado.appendChild(new Option(e, e)));
}

function aplicarFiltros() {
    const fCentro = document.getElementById("filtroCentro").value;
    const fTipo = document.getElementById("filtroTipo").value;
    const fZona = document.getElementById("filtroZona").value;
    const fEstado = document.getElementById("filtroEstado").value;

    dataFiltrada = cronograma.filter(r =>
        (!fCentro || r.centro === fCentro) &&
        (!fTipo || r.tipo === fTipo) &&
        (!fZona || r.zona === fZona) &&
        (!fEstado || r.estado === fEstado)
    );
}

function obtenerDataFiltrada() {
    const fCentro = document.getElementById("filtroCentro").value;
    const fTipo = document.getElementById("filtroTipo").value;
    const fZona = document.getElementById("filtroZona").value;
    const fEstado = document.getElementById("filtroEstado").value;

    return cronograma.filter(r =>
        (!fCentro || r.centro === fCentro) &&
        (!fTipo || r.tipo === fTipo) &&
        (!fZona || r.zona === fZona) &&
        (!fEstado || r.estado === fEstado)
    );
}


function actualizarTodo() {
    pagina = 1;
    aplicarFiltros();
    renderDashboard();
    renderTabla();
    renderCalendario();
    renderGrafica();
}