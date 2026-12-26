/**
 * Runs in flight.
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

/** Put a protocol on the bench or on the table. Returns the run, or null. */
export function lanzar(seco){
  const c = seco ? costoSeco() : costo();
  if(c>G.caja) return null;
  if(seco ? libreBancada()<=0 : libreCamilla()<=0) return null;

  let s;
  if(seco){
    const real = tiene("cultivos") && G.sujetos.find(x=>x.cod===G.sujetoSel);
    s = nuevoSujeto("CULTIVO",0,true); s.origen="cultivo";
    s.cultivo = G.guia;
    s.chip = tiene("cultivos");
    s.cod = "CULTIVO de "+cortoSlot(G.guia).toLowerCase();
    if(real){ s.sens=real.sens; s.nutricion=real.nutricion; s.fragil=real.fragil;
              s.reserva={...real.reserva}; s.cod+=" · "+real.cod; }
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

  const run = {id:proximoId++, tipo:seco?"cultivo":"real", s,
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
  paso(run);
  verRun(run.id);
  guardar(); pintarTodo(); ir("s-inf");
  return run;
}

/** Point the report at a run. */
export function verRun(id){
  const c = corridaDe(id); if(!c) return;
  G.verCorrida = id; G.sujeto = c.s; G.log = c.s.log||[];
  G.seco = c.tipo==="cultivo"; G.res = null;
  G.dia = Math.max(0, c.s.historia.length-1);
}
/** The run the report is currently showing, if it is still going. */
export const corridaVista = () => corridaDe(G.verCorrida);

/* ---------- el paso del tiempo ---------- */

/** One calendar day: rent if it lands on the first, then every run moves. */
export function avanzarDia(){
  if(G.sandbox || pendientes().length) return false;
  G.fecha = sumarDias(G.fecha,1);
  if(G.fecha.d===1) cobrarMes();
  for(const c of G.corridas.slice()) avanzarCorrida(c);
  revisarVencimiento();
  guardar(); pintarTodo();
  return true;
}

/** Days pass until something wants you: a decision, a result, a deadline. */
export function avanzarHasta(tope){
  let n=0; G.ultimoFin=null;
  while(n < (tope||60)){
    if(!avanzarDia()) break;
    n++;
    if(pendientes().length || G.ultimoFin) break;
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
  if(c.opc.estado.hora >= c.total*24 || !c.s.vivo){ terminarCorrida(c); return false; }
  // a dish has nothing to decide: no organs, no subject, no one to ask
  if(c.tipo==="real"){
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
export function decidir(k){
  const c = pendientes()[0] || corridaVista(); if(!c || !c.evento) return;
  const ev = c.evento, op = (ev.op||[]).find(o=>o.k===k);
  if(op && op.costo){ if(op.costo>G.caja) return; gastar(op.costo, "Intervención en "+c.s.cod); }
  c.evento = null;
  if(k==="suspender"){ c.suspendido=true; return terminarCorrida(c), pintarTodo(); }
  if(k==="saltear"){
    const prox = tomasRestantes(c)[0];
    if(prox!==undefined) c.dias = c.dias.filter(d=>d!==prox);
  }
  if(k==="proteger") c.partes.nacetilcisteina=(c.partes.nacetilcisteina||0)+1.5;
  if(k==="riego")    c.partes.minoxidil=(c.partes.minoxidil||0)+1.0;
  if(k==="hueso")    c.partes.calcitriol=(c.partes.calcitriol||0)+1.2;
  if(k==="analgesia") c.s.carga.nervioso+=6;
  if(k==="intervenir"){
    c.interv=true;
    c.s.crisis = c.s.crisis.filter(o=>o!==ev.org);
    c.s.carga[ev.org]*=0.5; c.s.vivo=true;
    c.s.log.push({d:c.dia,tipo:"hallazgo",
      t:`${quien("medico").nombre} corta el episodio de ${ev.org}. La carga baja a la mitad.`});
  }
  // the day the decision was taken is spent on it; the run resumes tomorrow
  guardar(); pintarTodo();
}

/** Close the books on one run. */
export function terminarCorrida(c){
  const s=c.s;
  if(c.tipo==="cultivo") recortarCultivo(s);
  const log = s.log||[];
  const res = c.contrato ? c.contrato.cl.map(x=>x.chk(s,log)) : [];
  const ok = res.length ? res.every(r=>r[0]) : s.vivo;
  const act = Object.entries(c.partes).filter(([,d])=>d>0)
    .map(([k])=>CAT[k].n.split(" ")[0]).join("+");

  G.historial.push({fecha:fCorta(G.fecha), cod:s.cod, tipo:c.seco?"seco":"real", ok,
    resumen:`${act} · ${VIAS[c.via].n.toLowerCase()} · ${c.dias.length}×${c.dosis.toFixed(2)} DP`+
      (c.suspendido?" · suspendido":"")+(G.sandbox?" · libre":` · ${fmt(c.costo)}`),
    sujeto:s, log, res, contrato:c.contrato});

  if(c.tipo==="real" && !G.sandbox){
    const visibles = desvios(s).filter(d=>Math.abs(d.etapa)>=visibleDesde(d.id,d.prop)
      && !c.pedido.some(p=>p[0]===d.id&&p[1]===d.prop)).length;
    subirExpediente(visibles*3 + (s.vivo?0:12));
    if(!s.vivo) avisar("Un sujeto no sobrevivió",
      `${s.cod} murió durante el protocolo. Queda un expediente abierto.`, "malo");
    desgastar(s);
    if(agotado(s) && G.sujetoSel===s.cod) G.sujetoSel=null;
  }
  if(c.contrato){
    avisar(ok?"Protocolo cumplido":"Protocolo fallido",
      ok ? `${s.cod} cumple todas las cláusulas de ${c.contrato.cod}. Podés entregar.`
         : `${s.cod} no cumple ${c.contrato.cod}. Mirá el informe para ver cuál falló.`,
      ok?"bueno":"malo");
  } else if(c.tipo==="cultivo"){
    avisar("Ensayo terminado", `Listo el cultivo de ${cortoSlot(c.pieza).toLowerCase()}.`, "aviso");
  }

  G.corridas = G.corridas.filter(x=>x!==c);
  G.ultimoFin = {cod:s.cod, ok, res, sujeto:s, log, contrato:c.contrato};
  if(G.verCorrida===c.id){
    G.sujeto=s; G.log=log; G.res=res; G.resContrato=c.contrato;
    G.dia=Math.max(0,s.historia.length-1); G.verCorrida=null;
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
