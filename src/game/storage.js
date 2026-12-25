/**
 * Save game. One slot in localStorage, best effort: a failure to persist
 * never interrupts play.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

function guardar(){
  try{ localStorage.setItem("nostrum_flesh_v2", JSON.stringify({
    fecha:G.fecha, caja:G.caja, formulas:G.formulas, plantel:G.plantel,
    idx:G.idx, hechos:G.hechos, contadorSJ,
    historial:G.historial.map(h=>({...h, hist:null})),
    candidatos:G.candidatos, sujetos:G.sujetos,
    mezcla:{partes:G.partes, ph:G.ph, via:G.via, guia:G.guia,
            usaGuia:G.usaGuia, tomas:G.tomas, cada:G.cada, dosis:G.dosis}
  })); }catch(e){}
}
export function cargar(){
  try{
    const d=JSON.parse(localStorage.getItem("nostrum_flesh_v2")||localStorage.getItem("vesalio_v2")||"null");
    if(!d) return false;
    /* saves from the first prototype start in 1987: carry them to 2030 */
    const shift = d.fecha && d.fecha.a<2030 ? 2030-1987 : 0;
    if(shift){
      d.fecha.a += shift;
      (d.historial||[]).forEach(h=>{ if(typeof h.fecha==="string")
        h.fecha=h.fecha.replace(/\/(\d{4})$/,(m,y)=>"/"+(+y+shift)); });
    }
    Object.assign(G,{fecha:d.fecha,caja:d.caja,formulas:d.formulas||[],
      plantel:d.plantel||[],idx:d.idx||0,hechos:d.hechos||0,
      historial:d.historial||[],candidatos:d.candidatos||[],sujetos:d.sujetos||[]});
    contadorSJ=d.contadorSJ||7100;
    if(d.mezcla) Object.assign(G,d.mezcla);
    return true;
  }catch(e){ return false; }
}
export function borrarPartida(){
  if(!confirm("¿Borrar la partida y empezar de nuevo?")) return;
  try{ localStorage.removeItem("nostrum_flesh_v2"); localStorage.removeItem("vesalio_v2"); }catch(e){}
  location.reload();
}
