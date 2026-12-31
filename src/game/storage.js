/**
 * Save game. One slot in localStorage, best effort: a failure to persist
 * never interrupts play.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

const RANURA = "nostrum_flesh_v2";

/** Contracts carry functions; only what rebuilds them goes into the save. */
const plano = c => c ? {...c, cl:c.cl.map(x=>({k:x.k, a:x.a}))} : null;

function empacar(){
  return JSON.stringify({
    fecha:G.fecha, caja:G.caja, formulas:G.formulas, plantel:G.plantel,
    hechos:G.hechos, contadorSJ, contadorMR:contadorMR(),
    prestigio:G.prestigio, expediente:G.expediente,
    purificado:G.purificado, usados:G.usados, sandbox:G.sandbox,
    contrato:plano(G.activo), ofertas:(G.ofertas||[]).map(plano),
    vence:G.vence, avisoVence:G.avisoVence||0,
    historial:G.historial.map(h=>({...h, contrato:plano(h.contrato)})),
    candidatos:G.candidatos, sujetos:G.sujetos, sujetoSel:G.sujetoSel,
    correo:G.correo, correoVisto:G.correoVisto, avisos:G.avisos, movs:G.movs, bancadas:G.bancadas, camillas:G.camillas,
    arrancado:1, campana:G.campana, lab:G.lab, intro:G.intro,
    corridas:G.corridas.map(c=>({...c, contrato:plano(c.contrato)})),
    mezcla:{partes:G.partes, ph:G.ph, via:G.via, guia:G.guia,
            usaGuia:G.usaGuia, tomas:G.tomas, cada:G.cada, dosis:G.dosis}
  });
}

/**
 * Write the save. If the browser runs out of room, the oldest reports lose
 * their day-by-day record and the write is tried again: losing an old chart
 * is better than silently not saving anything from then on.
 */
function guardar(){
  for(let i=0; i<200; i++){
    try{ localStorage.setItem(RANURA, empacar()); return true; }
    catch(e){
      const viejo = G.historial.find(h=>h.sujeto);
      if(!viejo) return false;
      viejo.sujeto = null; viejo.log = null;
    }
  }
  return false;
}
export function cargar(){
  try{
    const t = localStorage.getItem(RANURA)||localStorage.getItem("vesalio_v2");
    return t ? desempacar(t) : false;
  }catch(e){ return false; }
}
function desempacar(texto){
  const d=JSON.parse(texto);
  if(!d) return false;
  /* saves from the first prototype start in 1987: carry them to 2030 */
  const shift = d.fecha && d.fecha.a<2030 ? 2030-1987 : 0;
  if(shift){
    d.fecha.a += shift;
    if(d.vence) d.vence.a += shift;
    (d.historial||[]).forEach(h=>{ if(typeof h.fecha==="string")
      h.fecha=h.fecha.replace(/\/(\d{4})$/,(m,y)=>"/"+(+y+shift)); });
  }
  // older saves kept only the code of the active contract
  const viejo = cod => CONTRATOS.find(c=>c.cod===cod) || null;
  const volver = c => c && c.cl && c.cl.every(x=>x.k) ? revivir(c) : c && c.cod ? viejo(c.cod) : null;
  Object.assign(G,{fecha:d.fecha,caja:d.caja,formulas:d.formulas||[],
    plantel:d.plantel||[],hechos:d.hechos||0,
    prestigio:d.prestigio||0, expediente:d.expediente||0,
    purificado:d.purificado||{}, usados:d.usados||[], sandbox:!!d.sandbox,
    vence:d.vence||null, avisoVence:d.avisoVence||0,
    activo:d.contrato ? revivir(d.contrato) : viejo(d.activo),
    ofertas:(d.ofertas||[]).map(revivir).filter(Boolean),
    historial:d.historial||[],candidatos:d.candidatos||[],sujetos:d.sujetos||[],
    sujetoSel:d.sujetoSel||null,
    correo:d.correo||[], correoVisto:d.correoVisto||0, avisos:d.avisos||[], movs:d.movs||[],
    bancadas:d.bancadas||2, camillas:d.camillas||1,
    corridas:d.corridas||[], arrancado:!!d.arrancado, campana:d.campana||null,
    // a save from before the campaign keeps everything it could already do
    lab:d.lab ? {...nuevoLab(), ...d.lab} : nuevoLab(true),
    intro:d.intro||0,
    verCorrida:null, verHist:null, sujeto:null, log:null, res:null, resContrato:null});
  if(!G.activo) G.vence=null;
  G.historial.forEach(h=>{ h.contrato=volver(h.contrato);
    if(h.sujeto && h.sujeto.auc){ delete h.sujeto.auc; aligerar(h.sujeto); } });
  // subjects saved before persistence existed have no original reserve on file
  G.sujetos.forEach(s=>{ if(!s.reservaOrig) s.reservaOrig={...s.reserva};
    if(s.firmados===undefined) s.firmados=1;
    if(s.gastado) s.usos=Math.max(s.usos||0,s.firmados); });
  if(!G.sujetos.some(s=>s.cod===G.sujetoSel && !agotado(s))) G.sujetoSel=null;
  G.corridas.forEach(c=>{
    c.contrato = c.contrato ? volver(c.contrato) : c.conContrato ? G.activo : null;
    delete c.conContrato;
    // JSON made two people out of one: the one on the table is the one on file
    if(c.tipo==="real"){ const i=G.sujetos.findIndex(s=>s.cod===c.s.cod);
      if(i>=0) G.sujetos[i]=c.s; }
  });
  contadorSJ=d.contadorSJ||7100;
  contadorMR(d.contadorMR||1200);
  if(d.mezcla) Object.assign(G,d.mezcla);
  seguirIds(); seguirMsgs();
  return true;
}
export function borrarPartida(seguro){
  // an in-app sheet: confirm() does nothing inside an embedded page
  if(!seguro) return abrirHoja("Borrar el aparato",
    `<p style="margin:0 0 10px">Se borra todo: plata, sujetos, pruebas y encargos. No se puede deshacer.</p>
     <button class="go" onclick="borrarPartida(true)">Borrar todo</button>`);
  try{ localStorage.removeItem(RANURA); localStorage.removeItem("vesalio_v2"); }catch(e){}
  location.reload();
}
