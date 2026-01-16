let chartEstado = null;

function renderGrafica() {
    const data = obtenerDataFiltrada();

    const estados = {
        VISITADO: 0,
        PENDIENTE: 0,
        "NO VISITADO": 0
    };

    data.forEach(r => {
        if (estados[r.estado] !== undefined) {
            estados[r.estado]++;
        }
    });

    const ctx = document.getElementById("grafica").getContext("2d");

    // 🔥 destruir gráfica anterior
    if (chartEstado) chartEstado.destroy();

    chartEstado = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: Object.keys(estados),
            datasets: [{
                data: Object.values(estados),
                backgroundColor: [
                    "#16a34a", // verde
                    "#eab308", // amarillo
                    "#dc2626"  // rojo
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

function toggleDark() {
    document.body.classList.toggle("dark");
}

