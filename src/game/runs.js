/**
 * Tests in flight (`corridas` in code, *pruebas* on screen).
 *
 * A protocol used to swallow thirty days whole: you pressed the button and
 * the calendar jumped a month. Now time moves one day at a time and every
 * run advances inside it, so several can be going at once — two cultures on
 * the bench while a subject is on the table, which is what a laboratory
 * actually looks like.
 *
 * A culture advances CICLOS_DIA cycles per calendar day, because the
 * bioreactor runs accelerated. A subject advances one day per day, because a
 * person cannot.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

let proximoId = 1;
/** After a load, ids carry on from the highest one in the save. */
export const seguirIds = () => { proximoId = Math.max(0,...G.corridas.map(c=>c.id))+1; };

export const corridasDe = tipo => G.corridas.filter(c=>c.tipo===tipo);
export const corridaDe = id => G.corridas.find(c=>c.id===id);
export const pendientes = () => G.corridas.filter(c=>c.evento);
export const libreBancada = () => G.bancadas - corridasDe("cultivo").length;
export const libreCamilla = () => G.camillas - corridasDe("real").length;
export const ocupado = cod => G.corridas.some(c=>c.tipo==="real" && c.s.cod===cod);

/** How far along, 0 to 1. */
export const avance = c => Math.min(1, c.opc.estado.hora/(c.total*24));
/** A culture counts cycles; a person counts days. */
export const unidad = c => c.tipo==="cultivo" ? "ciclo" : "día";

/** What a test is called everywhere: where it is running, and on what part. */
export const nombrePrueba = c =>
  (c.tipo==="cultivo" ? "Cultivo" : c.s.cod)+" · "+cortoSlot(c.pieza);

/** The outcome in a few words: the strongest changes, by name. */
export function resumenCambios(s, n){
  const des = desvios(s).sort((a,b)=>Math.abs(b.etapa)-Math.abs(a.etapa)
    || (b.prop==="tamano"?1:0)-(a.prop==="tamano"?1:0));
  if(!des.length) return "sin cambios";
  const txt = d => (s.cultivo?"":cortoSlot(d.id)+" ")+nomProp(d.prop)+" "+
    (d.prop==="tamano" ? enReal(d.id,d.prop,d.etapa,s).cambio : pct(d.prop,d.etapa));
  const t = des.slice(0,n||1).map(txt).join(", ")+(des.length>(n||1)?` y ${des.length-(n||1)} más`:"");
  return t[0].toUpperCase()+t.slice(1);
}
/** Last day (or cycle) on record. The first one is number 0. */
export const ultimoDia = c => Math.max(0, c.s.historia.length-1);

/** Put a protocol on the bench or on the table. Returns the run, or null. */
export function lanzar(seco){
  const c = seco ? costoSeco() : costo();
  if(c>G.caja) return null;
  if(!G.sandbox && (seco ? libreBancada()<=0 : libreCamilla()<=0)) return null;

  let s;
  if(seco){
    const real = tiene("cultivos") && G.sujetos.find(x=>x.cod===G.sujetoSel);
    s = nuevoSujeto("CULTIVO",0,true); s.origen="cultivo";
    s.cultivo = G.guia;
    s.chip = tiene("cultivos");
    s.anota = quien("cultivos") ? quien("cultivos").nombre : "";
    s.cod = "CULTIVO de "+nomCorto(G.guia);
    if(real){ s.sens=real.sens; s.nutricion=real.nutricion; s.fragil=real.fragil;
              s.reserva={...real.reserva}; s.fisico=real.fisico; s.cod+=" · "+real.cod; }
  } else if(G.sandbox){
    s = G.sujetoSel ? G.sujetos.find(x=>x.cod===G.sujetoSel) : nuevoSujeto("PATRÓN",30,true);
    if(!G.sujetoSel){ s.origen="voluntario"; s.info=1; s.firmados=99; s.reservaOrig={...s.reserva}; }
  } else {
    s = G.sujetos.find(x=>x.cod===G.sujetoSel);
    if(!s || agotado(s) || ocupado(s.cod)) return null;
  }
  gastar(c, seco ? "Ensayo en cultivo" : "Protocolo sobre "+s.cod);
  preparar(s);
  const guia=(G.usaGuia||VIAS[G.via].loc>0)?G.guia:null;
  if(!seco && !G.sandbox) for(const o of ORGANOS) s.reserva[o]*=bonoReserva(s);

  s.pauta = {pieza:G.guia, tomas:G.tomas, cada:G.cada, dosis:G.dosis, via:VIAS[G.via].n.toLowerCase(),
    buscadas:!seco && G.activo ? [...new Set(pedidos(G.activo).map(p=>p[0]))] : []};
  const run = {id:proximoId++, formula:mezclaActual(), tipo:seco?"cultivo":"real", s,
    partes:{...G.partes}, ph:G.ph, via:G.via, dias:diasDosis().slice(),
    dosis:G.dosis*(seco?1:bonoEntrega(s)), guia, sel:G.usaGuia?0.9:0,
    total:duracion(), opc:{estado:{conc:{},prot:{},picoDia:{},hora:0}, pureza:G.purificado},
    visto:{}, dia:0, seco, costo:c, pieza:G.guia,
    desde:{...G.fecha}, evento:null, interv:false,
    contrato: (!seco && !G.sandbox && G.activo) ? G.activo : null,
    pedido: G.activo ? pedidos(G.activo) : []};
  G.corridas.push(run);
  // the first dose goes in the day the protocol starts, so the report has
  // something to show at once; the remaining steps belong to the calendar
  let sigue = paso(run);
  if(G.sandbox){
    // no calendar in here: the whole thing runs now, and the report is the point
    while(sigue) sigue = paso(run);
    guardar(); abrirHist(G.historial.length-1);
    return run;
  }
  // the list, not the report: launching one thing should not open another
  G.recien = run.id;
  guardar(); ir("s-pruebas");
  return run;
}

/** Point the report at a run. */
export function verRun(id){
  const c = corridaDe(id); if(!c) return;
  G.verCorrida = id; G.sujeto = c.s; G.log = c.s.log||[];
  G.seco = c.tipo==="cultivo"; G.res = null; G.resContrato = null; G.verHist = null;
  G.dia = Math.max(0, c.s.historia.length-1);
}
/** The run the report is currently showing, if it is still going. */
export const corridaVista = () => corridaDe(G.verCorrida);

/* ---------- el paso del tiempo ---------- */

/** One calendar day: rent if it lands on the first, then every run moves. */
export function avanzarDia(){
  if(G.sandbox || pendientes().length) return false;
  G.fecha = sumarDias(G.fecha,1); G.recien = null;
  const cv = corridaVista(), alDia = cv && G.dia >= ultimoDia(cv);
  if(G.fecha.d===1) cobrarMes();
  for(const c of G.corridas.slice()) avanzarCorrida(c);
  // a report that was on the latest day stays on the latest day
  if(alDia && corridaVista()) G.dia = ultimoDia(cv);
  revisarVencimiento();
  diaDeCampana();
  semanaNueva();
  turnoDelDia();
  guardar(); pintarTodo();
  return true;
}

/** Days pass until something wants you: a decision, a result, a deadline. */
export function avanzarHasta(tope){
  let n=0; G.ultimoFin=null; G.turnoFin=false;
  while(n < (tope||60)){
    if(!avanzarDia()) break;
    n++;
    if(pendientes().length || G.ultimoFin || G.turnoFin) break;
  }
  return n;
}

/** One step of a run: a day for a person, a cycle for a dish. Returns false
 *  when the run should stop here (finished, or waiting on a decision). */
function paso(c){
  c.dia = Math.floor(c.opc.estado.hora/24);
  c.opc.hasta = c.dia+1;
  tratar(c.s, c.partes, c.ph, c.via, c.dias, c.dosis, c.guia, c.sel, c.total, c.opc);
  c.dia = Math.floor(c.opc.estado.hora/24);
  // a dish has no organs: strip what it cannot know as the run goes, not only at the end
  if(c.tipo==="cultivo") recortarCultivo(c.s);
  aligerar(c.s);
  if(c.opc.estado.hora >= c.total*24 || !c.s.vivo){ terminarCorrida(c); return false; }
  // a dish has nothing to decide: no organs, no subject, no one to ask
  if(c.tipo==="real" && !G.sandbox){
    const ev = detectar(c.s, c);
    if(ev){ c.evento = ev; avisar("Hay que decidir algo", `${c.s.cod}: ${ev.t}.`, "aviso"); return false; }
  }
  return true;
}

function avanzarCorrida(c){
  if(c.evento) return;
  const pasos = c.tipo==="cultivo" ? CICLOS_DIA : 1;
  for(let i=0; i<pasos; i++) if(!paso(c)) return;
}

/** Apply a decision and let the run carry on from where it stopped. */
export function decidir(k, id){
  const c = corridaDe(id); if(!c || !c.evento) return;
  const ev = c.evento, op = (ev.op||[]).find(o=>o.k===k);
  if(op && op.costo){ if(op.costo>G.caja) return; gastar(op.costo, "Intervención en "+c.s.cod); }
  c.evento = null;
  // carrying on is not news; anything else is part of the story
  if(k==="callar") c.visto["sin:"+ev.k]=1;
  if(k!=="seguir" && k!=="intervenir" && k!=="callar")
    c.s.log.push({d:ultimoDia(c), tipo:"decision", t:(op?op.t:"Suspender").replace(/ acá$/,"")+"."});
  if(k==="suspender"){ c.suspendido=true; terminarCorrida(c); guardar(); return pintarTodo(); }
  if(k==="saltear"){
    const prox = tomasRestantes(c)[0];
    if(prox!==undefined) c.dias = c.dias.filter(d=>d!==prox);
  }
  if(k==="proteger") c.partes[op.rx]=(c.partes[op.rx]||0)+1.5;
  if(k==="riego")    c.partes.minoxidil=(c.partes.minoxidil||0)+1.0;
  if(k==="hueso")    c.partes.calcitriol=(c.partes.calcitriol||0)+1.2;
  if(k==="analgesia") c.s.carga.nervioso+=6;
  if(k==="intervenir"){
    c.interv=true;
    c.s.crisis = c.s.crisis.filter(o=>o!==ev.org);
    c.s.carga[ev.org]*=0.5; c.s.vivo=true;
    c.s.log.push({d:ultimoDia(c),tipo:"decision",
      t:`${quien("medico").nombre} corta el episodio de ${NOMBRE_ORG[ev.org]}. La carga baja a la mitad.`});
  }
  // the day the decision was taken is spent on it; the run resumes tomorrow
  guardar(); pintarTodo();
}

/** Stopping by hand: what is done is kept, and the job is judged on it. */
export function pedirSuspender(id){
  const c = corridaDe(id); if(!c) return;
  abrirHoja("Suspender la prueba", `<p style="margin:0 0 10px">Se corta acá, sin más tomas ni más cambios.
    ${c.contrato?"El encargo se evalúa con lo logrado hasta hoy.":"Queda registrado lo logrado hasta hoy."}</p>
    <button class="go" onclick="suspender(${JSON.stringify(id).replace(/"/g,"&quot;")})">Suspender ahora</button>`);
}
export function suspender(id){
  const c = corridaDe(id); if(!c) return;
  c.evento = null; c.suspendido = true;
  c.s.log.push({d:ultimoDia(c), tipo:"decision", t:"Suspendido a mano."});
  cerrarG(); terminarCorrida(c); guardar(); pintarTodo();
}

/** Close the books on one run. */
export function terminarCorrida(c){
  const s=c.s;
  if(c.tipo==="cultivo") recortarCultivo(s);
  const res = c.contrato ? c.contrato.cl.map(x=>x.chk(s,s.log||[])) : [];
  const log = s.log = compactar(s.log||[]);
  const ok = res.length ? res.every(r=>r[0]) : s.vivo;
  const act = Object.entries(c.partes).filter(([,d])=>d>0)
    .map(([k])=>CAT[k].n.split(" ")[0]).join("+");

  // the report keeps its own copy: the person goes on living and may be treated again
  const copia = JSON.parse(JSON.stringify({...s, auc:undefined, deficit:undefined}));
  aligerar(copia);
  // what never amounted to a unit explains nothing
  for(const [k,f] of Object.entries(copia.fuente||{})){
    for(const r of Object.keys(f)) if(Math.abs(f[r])<1) delete f[r]; else f[r]=Math.round(f[r]*10)/10;
    if(!Object.keys(f).length) delete copia.fuente[k];
  }
  G.historial.push({fecha:fCorta(G.fecha), cod:s.cod, tipo:c.seco?"seco":"real", ok,
    pieza:c.pieza, nuevo:G.verCorrida===c.id && G.app==="s-inf" ? 0 : 1,
    resumen:`${act} · ${VIAS[c.via].n.toLowerCase()} · ${c.dias.length}×${c.dosis.toFixed(2)} DP`+
      (c.suspendido?" · suspendido":"")+(G.sandbox?" · simulado":` · ${fmt(c.costo)}`),
    sujeto:copia, log, res, contrato:c.contrato, formula:c.formula});

  if(c.tipo==="cultivo" && !G.sandbox){ anotarCultivo(); anotarFormula(c.formula); }
  if(c.tipo==="real" && !G.sandbox){
    const visibles = desvios(s).filter(d=>Math.abs(d.etapa)>=visibleDesde(d.id,d.prop)
      && !c.pedido.some(p=>p[0]===d.id&&p[1]===d.prop)).length;
    subirExpediente(visibles*3 + (s.vivo?0:12));
    G.historial[G.historial.length-1].limpio = visibles===0;
    if(!s.vivo) escribir("Un sujeto no sobrevivió",
      `${nombreSujeto(s.cod)} (${s.cod}) murió durante el protocolo. Queda un expediente abierto.`, "malo");
    desgastar(s);
    anotarSujeto(s);
    if(agotado(s) && G.sujetoSel===s.cod) G.sujetoSel=null;
  }
  if(c.contrato){
    avisar(ok?"Protocolo cumplido":"Protocolo fallido",
      ok ? `${s.cod} cumple todas las cláusulas de ${c.contrato.cod}. Podés entregar.`
         : `${s.cod} no cumple ${c.contrato.cod}. Mirá el informe para ver cuál falló.`,
      ok?"bueno":"malo");
  } else if(c.tipo==="cultivo"){
    avisar("Cultivo terminado", `Listo el cultivo de ${nomPieza(c.pieza)}: ${resumenCambios(s,2).toLowerCase()}.`, "aviso");
  }

  G.corridas = G.corridas.filter(x=>x!==c);
  G.ultimoFin = 1;
  if(G.verCorrida===c.id){
    G.sujeto=copia; G.log=log; G.res=res; G.resContrato=c.contrato;
    G.dia=Math.max(0,copia.historia.length-1); G.verCorrida=null;
    G.verHist=G.historial.length-1;
  }
  if(c.tipo==="real") { s.historia=[]; s.log=[]; }
}

/** A finished record keeps, per property, the crossings and the last change: the
 *  steps in between are already in the history, and in the notebook. */
export function compactar(log){
  const cambio = l => l.tipo==="rasgo" || l.tipo==="vis", ultimo={};
  for(const l of log) if(cambio(l) && !(l.paso<0.2)) ultimo[l.id+"|"+l.prop]=l;
  return log.filter(l=>!cambio(l) || l.cruza || ultimo[l.id+"|"+l.prop]===l);
}

/** Drop from a finished record what no screen reads: it is most of its weight. */
export function aligerar(s){
  const r2 = o => { for(const k in o) o[k]=Math.round(o[k]*100)/100; };
  const r1 = v => Math.round(v*10)/10;
  const hoy = s.historia[s.historia.length-1];
  const medidas = buscadas(s, (s.pauta||{}).pieza);
  for(const h of s.historia){
    [h.carga,h.dano,h.sumado,h.recuperado].forEach(r2);
    delete h.pico; delete h.medidas;
    for(const k in h.etapa) h.etapa[k]=Math.round(h.etapa[k]*1000)/1000;
    /* Magnitudes are continuous, so a dose leaves a trace on nearly every one
       of the 54 slots. Prune the readings first: what is below half of what a
       clinic could measure is not a reading, and the detail behind it is not
       worth a line either. (This ran the other way round once, and every slot
       looked like it had moved, so nothing was ever dropped.) */
    const corte = h===hoy ? MEDIBLE/2 : MEDIBLE;   // a past day keeps what a clinic could read that day
    // the notebook's own parts keep every reading: a written row never vanishes
    for(const k of Object.keys(h.etapa))
      if(Math.abs(h.etapa[k])<corte && !medidas.has(slotDe(k))) delete h.etapa[k];
    for(const [k,d] of Object.entries(h.detalle||{})){
      const mia = slotDe(k)===(s.pauta||{}).pieza;
      /* The treated part keeps its arithmetic for every day, because that is
         the story. Every other part keeps it for the last day only: that is
         where "everything else the dose reached" is read from, and thirty days
         of it for fifty-four slots is a megabyte of save for nothing. */
      if(!mia && (h!==hoy || (!h.etapa[k] && Math.abs(d.pide)<8))) delete h.detalle[k];
      else h.detalle[k] = {senal:r1(d.senal), pide:d.pide===undefined ? undefined : r1(d.pide),
        material:d.material===undefined ? undefined : r1(d.material), tope:d.tope||undefined,
        // stored only while the part is still on its way there
        et:d.et===undefined || Math.abs(d.et-(h.etapa[k]||0))<0.1 ? undefined : r1(d.et), porSenal:d.porSenal, porAndamio:d.porAndamio, general:d.general, propia:d.propia, dur:d.dur};
    }
  }
}

/** Expire the active contract if its date has passed. */
function revisarVencimiento(){
  if(!G.activo || !G.vence) return;
  if(diasEntre(G.fecha,G.vence)<=0 && !G.avisoVence){
    G.avisoVence=1;
    avisar("Contrato vencido",
      `${G.activo.cod} se pasó de fecha. El cliente lo da de baja y el prestigio lo paga.`, "malo");
  }
}
