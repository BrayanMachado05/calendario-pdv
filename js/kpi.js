function renderDashboard() {

    const dash = document.getElementById("dashboard");
    const filtro = document.getElementById("filtroCentro").value;
    dash.innerHTML = "";

    const resumen = {};

    cronograma
        .filter(r => !filtro || r.centro === filtro)
        .forEach(r => {

            if (!resumen[r.centro]) {
                resumen[r.centro] = {
                    total: 0,
                    visitados: 0
                };
            }

            resumen[r.centro].total++;

            if (r.estado === "VISITADO") {
                resumen[r.centro].visitados++;
            }
        });

    Object.entries(resumen).forEach(([centro, data]) => {

        const porcentaje = data.total === 0
            ? 0
            : Math.round((data.visitados / data.total) * 100);

        // color semáforo
        let colorSemaforo = "#dc2626"; // rojo
        if (porcentaje >= 90) colorSemaforo = "#16a34a"; // verde
        else if (porcentaje >= 70) colorSemaforo = "#eab308"; // amarillo

        const div = document.createElement("div");
        div.className = "kpi";
        div.style.setProperty("--color", colores[centro]);

        div.innerHTML = `
      <b style="color:${colorSemaforo}">${porcentaje}%</b>
      <span>${centro}</span>
      <small>${data.visitados} / ${data.total} PDV visitados</small>
    `;

        dash.appendChild(div);
    });
}
