// ======================
// EXPORTAR CSV
// ======================
function exportar(){
    let csv="Centro,PDV,Tipo,Zona,Responsable,Fecha,Estado\n";
    cronograma.forEach(r=>{
        csv+=`${r.centro},${r.pdv},${r.tipo},${r.zona},${r.resp},${r.fecha},${r.estado}\n`;
    });
    const blob=new Blob([csv],{type:"text/csv"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;
    a.download="cronograma.csv";
    a.click();
    URL.revokeObjectURL(url);
}