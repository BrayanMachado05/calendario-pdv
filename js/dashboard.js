// ======================
// DASHBOARD
// ======================
function renderDashboard() {
    const dash = document.getElementById("dashboard");
    dash.innerHTML = "";

    const resumen = {};
    dataFiltrada.forEach(r => {
        if (!resumen[r.centro]) resumen[r.centro] = { total: 0, visitados: 0 };
        resumen[r.centro].total++;
        if (r.estado.toUpperCase() === "VISITADO") resumen[r.centro].visitados++;
    });

    Object.entries(resumen).forEach(([centro, data]) => {
        const porcentaje = data.total === 0 ? 0 : Math.round((data.visitados / data.total) * 100);
        let colorSemaforo = "#dc2626";
        if (porcentaje >= 90) colorSemaforo = "#16a34a";
        else if (porcentaje >= 70) colorSemaforo = "#eab308";

        const div = document.createElement("div");
        div.className = "kpi";
        div.style.setProperty("--color", colores[centro]);
        div.innerHTML = `<b style="color:${colorSemaforo}">${porcentaje}%</b>
        <span>${centro}</span>
        <small>${data.visitados} / ${data.total} PDV visitados</small>`;
        dash.appendChild(div);
    });
}