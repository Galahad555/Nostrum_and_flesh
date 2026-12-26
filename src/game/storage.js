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
    hechos:G.hechos, contadorSJ, prestigio:G.prestigio, expediente:G.expediente,
    purificado:G.purificado, usados:G.usados, sandbox:G.sandbox,
    activo:G.activo?G.activo.cod:null, vence:G.vence,
    historial:G.historial.map(h=>({...h, hist:null})),
    candidatos:G.candidatos, sujetos:G.sujetos,
    correo:G.correo, movs:G.movs, bancadas:G.bancadas, camillas:G.camillas,
    arrancado:1, app:G.app,
    corridas:G.corridas.map(c=>({...c, contrato:undefined, conContrato:!!c.contrato})),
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
      plantel:d.plantel||[],hechos:d.hechos||0,
      prestigio:d.prestigio||0, expediente:d.expediente||0,
      purificado:d.purificado||{}, usados:d.usados||[], sandbox:!!d.sandbox,
      vence:d.vence||null,
      historial:d.historial||[],candidatos:d.candidatos||[],sujetos:d.sujetos||[],
      correo:d.correo||[], movs:d.movs||[],
      bancadas:d.bancadas||2, camillas:d.camillas||1,
      corridas:d.corridas||[], arrancado:!!d.arrancado});
    // contracts carry functions, so only the code is stored: rebuild from it
    if(d.activo){
      G.activo = CONTRATOS.find(c=>c.cod===d.activo) ||
        (G.usados.includes(d.activo) ? null : null);
      if(!G.activo) G.vence=null;
    }
    // subjects saved before persistence existed have no original reserve on file
    G.sujetos.forEach(s=>{ if(!s.reservaOrig) s.reservaOrig={...s.reserva};
      if(s.firmados===undefined) s.firmados=1;
      if(s.gastado) s.usos=Math.max(s.usos||0,s.firmados); });
    // a run in flight points at the contract it was launched under
    G.corridas.forEach(c=>{ if(c.conContrato) c.contrato=G.activo; delete c.conContrato; });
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
