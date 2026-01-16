// ======================
// TABLA
// ======================
function renderTabla() {
    const t = document.getElementById("tabla").querySelector("tbody");
    t.innerHTML = "";

    const ini = (pagina - 1) * MAX;
    const fin = ini + MAX;
    const paginaActual = dataFiltrada.slice(ini, fin);

    paginaActual.forEach(r => {
        const tr = document.createElement("tr");
        tr.style.setProperty("--color", colores[r.centro]);
        tr.innerHTML = `
            <td>${r.fecha}</td>
            <td>${r.centro}</td>
            <td>Día ${r.dia}</td>
            <td>${r.pdv}</td>
            <td>${r.tipo}</td>
            <td>${r.zona}</td>
            <td>${r.resp}</td>
            <td>${r.estado}</td>
        `;
        t.appendChild(tr);
    });

    document.getElementById("pagina").textContent = `Página ${pagina} / ${Math.ceil(dataFiltrada.length / MAX)}`;
}

function paginaAnterior() { if (pagina > 1) { pagina--; renderTabla(); } }
function paginaSiguiente() { if (pagina < Math.ceil(dataFiltrada.length / MAX)) { pagina++; renderTabla(); } }