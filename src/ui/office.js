/**
 * Subjects, office, payroll and the flow of time — plus running a treatment,
 * which now stops to ask whenever something happens.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

/* ---------- sujetos ---------- */
export function renderSuj(){
  while(G.candidatos.length<4) G.candidatos.push(nuevoCandidato());
  const mios=G.sujetos.filter(s=>s.vivo);
  $("#s-suj").innerHTML=`
  <div class="card"><h3>En el laboratorio <span>${mios.length}</span></h3><div>
    ${mios.length?mios.map(s=>{const ag=agotado(s);
      return `<div class="suj ${G.sujetoSel===s.cod?'sel':''} ${ag?'gastado':''}"
        onclick="${ag?'':`G.sujetoSel='${s.cod}';guardar();renderSuj();renderBanco()`}">
      <div class="sh"><b>${s.cod}</b>
        <span>${ag?"NO PUEDE MÁS":G.sujetoSel===s.cod?"SELECCIONADO":"tocá para seleccionar"}</span></div>
      ${fichaSujeto(s,true)}
      ${tiene("fisiologo")&&s.info<0.99?`<button class="gh" style="margin-top:6px"
        onclick="event.stopPropagation();estudio('${s.cod}')">Estudio completo ·
        ${fmt(costoAccion(quien("fisiologo"),38000))} · ${diasAccion(quien("fisiologo"),2)} días</button>`:""}
    </div>`}).join("")
    :`<div style="color:var(--faint);font-size:11.5px">No tenés ningún sujeto. Contratá uno abajo.</div>`}
    ${mios.some(agotado)?`<div class="leyenda">Un sujeto deja de servir cuando cumplió los
      tratamientos que firmó o cuando algún órgano quedó por debajo de 28 UTX de reserva.</div>`:""}
  </div></div>
  <div class="card"><h3>Candidatos disponibles</h3><div>
    ${G.candidatos.map((s,i)=>`<div class="suj">
      <div class="sh"><b>${s.cod}</b><span>${fmt(s.precio)}</span></div>
      <div style="font-size:10.5px;color:var(--faint);margin-bottom:4px">
        ${esc(origenDe(s).nota)}</div>
      ${fichaSujeto(s,false)}
      <button class="gh" style="margin-top:7px" onclick="contratar(${i})"
        ${s.precio>G.caja?"disabled":""}>${s.precio>G.caja?"No te alcanza":"Contratar · "+fmt(s.precio)}</button>
    </div>`).join("")}
    <div class="leyenda">Lo que ves de cada uno depende de su procedencia. Un sujeto se queda hasta
      que se muere o cumple los tratamientos que firmó, así que el que preparaste bien vale más que
      la plata que cuesta. Los sin papeles calientan el ${g("expediente","expediente")}.</div>
  </div></div>`;
  hud();
}
export function contratar(i){
  const s=G.candidatos[i];
  if(s.precio>G.caja) return;
  G.caja-=s.precio; G.sujetos.push(s); G.sujetoSel=s.cod;
  subirExpediente(origenDe(s).calor);
  G.candidatos.splice(i,1); G.candidatos.push(nuevoCandidato());
  guardar(); renderSuj(); renderBanco(); hud();
}
/** The physiologist turns a range into a number. */
export function estudio(cod){
  const e=quien("fisiologo"), s=G.sujetos.find(x=>x.cod===cod);
  if(!e||!s) return;
  const c=costoAccion(e,38000); if(c>G.caja) return;
  G.caja-=c; avanzar(diasAccion(e,2));
  if(falla(e)) nota(`${e.nombre} perdió la muestra de ${cod}. Hay que repetir el estudio.`);
  else s.info=1;
  guardar(); renderSuj(); hud();
}

/* ---------- oficina ---------- */
export function renderOfi(){
  const libres=Object.keys(ROLES).filter(r=>!tiene(r));
  const q=quien("quimico");
  $("#s-ofi").innerHTML=`
  <div class="card"><h3>Caja <span>${fCorta(G.fecha)}</span></h3><div>
    <div class="kv"><span>Disponible</span><b class="pago">${fmt(G.caja)}</b></div>
    <div class="kv"><span>Alquiler e instalaciones</span><b>${fmt(ALQUILER)} por mes</b></div>
    <div class="kv"><span>Sueldos</span><b>${fmt(gastoMensual()-ALQUILER)} por mes</b></div>
    <div class="kv" style="border-top:1px solid var(--line2);margin-top:4px;padding-top:6px">
      <span>Gasto fijo mensual</span><b style="color:var(--amber)">${fmt(gastoMensual())}</b></div>
    <div class="leyenda">Se cobra el día 1 de cada mes, haya trabajo o no.</div>
  </div></div>

  <div class="card"><h3>Reputación</h3><div>
    <div class="kv"><span>${g("prestigio","Prestigio")}</span><b>${G.prestigio} de 100 ·
      nivel ${["","I","II","III","IV"][nivelPorPrestigio(G.prestigio)]}</b></div>
    ${barrita(G.prestigio,100)}
    <div class="kv" style="margin-top:7px"><span>${g("expediente","Expediente")}</span>
      <b style="color:${G.expediente>=40?'var(--blood)':'var(--ink)'}">${G.expediente} de 100 ·
      ${nivelCalor()}</b></div>
    ${barrita(G.expediente,100,G.expediente>=40?'var(--blood)':'var(--amber)')}
    <div class="leyenda">El prestigio abre contratos mejores. El expediente los cierra: con el calor
      alto hay inspecciones y clientes que dejan de llamar.
      ${tiene("gestor")?"":"Un gestor en el plantel sabe cómo bajarlo."}</div>
    ${tiene("gestor")&&G.expediente>0?`<button class="gh" onclick="archivar()">Archivar expedientes ·
      ${fmt(costoAccion(quien("gestor"),60000))} · ${diasAccion(quien("gestor"),3)} días</button>`:""}
  </div></div>

  <div class="card"><h3>Plantel <span>${G.plantel.length} de 4</span></h3><div>
    ${G.plantel.length?G.plantel.map((e,i)=>`<div class="emp">
      <div><b>${esc(e.nombre)}</b><i>${ROLES[e.rol].n} · ${fmt(ROLES[e.rol].sueldo)}/mes ·
        nivel ${nivel(e)}</i>
      <i style="color:var(--phos)">${ROLES[e.rol].abre}</i>
      <i style="color:var(--amber)">${CARACTERES.find(c=>c.k===e.caracter).n}:
        ${CARACTERES.find(c=>c.k===e.caracter).d}${e.caracter==="contactos"?" ("+CAT[e.consigue].n+")":""}${
        e.caracter==="roce"?" ("+ROLES[e.roce].n+")":""}</i></div>
      <button onclick="echar(${i})">✕</button></div>`).join("")
    :`<div style="color:var(--faint);font-size:11.5px">Trabajás solo.</div>`}
    ${libres.length&&G.plantel.length<4?`<p class="lbl" style="margin-top:12px">Para contratar</p>
      ${libres.map(r=>`<div class="emp">
        <div><b>${ROLES[r].n}</b><i>${ROLES[r].detalle}</i>
        <i style="color:var(--phos)">${ROLES[r].abre}</i></div>
        <button class="mas" onclick="contratarEmp('${r}')">${fmt(ROLES[r].sueldo)}/mes</button></div>`).join("")}`:""}
    <div class="leyenda">Cuatro lugares y seis roles. Cada uno habilita algo que sin él no existe;
      ninguno es un porcentaje escondido. El carácter se sortea al contratar y se ve antes de firmar.</div>
  </div></div>

  ${q?`<div class="card"><h3>Purificación <span>${esc(q.nombre)}</span></h3><div>
    <div class="leyenda" style="margin-top:0">Sube la pureza de un reactivo al 99,5% para todos los
      protocolos que vengan. Menos subproductos, más efecto por dosis.</div>
    ${Object.keys(CAT).filter(k=>CAT[k].pur<0.99&&disponible(k)).map(k=>`<div class="emp">
      <div><b>${CAT[k].n}</b><i>pureza ${(purezaDe(k)||CAT[k].pur).toFixed(2)}</i></div>
      ${purezaDe(k)?`<button disabled>listo</button>`
        :`<button class="mas" onclick="purificar('${k}')">${fmt(costoAccion(q,22000))}</button>`}</div>`).join("")}
  </div></div>`:""}

  <div class="card"><h3>Historial <span>${G.historial.length}</span></h3><div>
    ${G.historial.length?G.historial.slice().reverse().slice(0,30).map(h=>`
      <div class="hist" onclick="abrirHist(${G.historial.indexOf(h)})">
        <div><b>${h.fecha} · ${h.cod}</b><i>${esc(h.resumen)}</i></div>
        <span class="${h.ok?'ok':'no'}">${h.tipo==="seco"?"ensayo":h.tipo==="gasto"?"gasto"
          :h.ok?"CUMPLE":"falla"}</span></div>`).join("")
    :`<div style="color:var(--faint);font-size:11.5px">Todavía no hiciste ninguna prueba.</div>`}
    ${G.historial.length>30?`<div class="leyenda">Se muestran las últimas 30.</div>`:""}
  </div></div>

  <div class="card"><h3>Partida</h3><div>
    <button class="gh" onclick="modoLibre()">${G.sandbox
      ? "Volver a la clínica" : "Laboratorio libre · sin contratos ni plata"}</button>
    <div class="leyenda">${G.sandbox
      ? "Estás en el laboratorio libre: todo desbloqueado, nada cuesta y los días no corren."
      : "Un modo para probar química sin que nada cueste: todos los reactivos, sujetos a medida, resultado instantáneo y un comparador."}</div>
    <button class="gh" style="margin-top:8px" onclick="borrarPartida()">Borrar y empezar de nuevo</button>
  </div></div>`;
  hud();
}
export function purificar(k){
  const e=quien("quimico"); if(!e) return;
  const c=costoAccion(e,22000); if(c>G.caja) return;
  G.caja-=c; avanzar(diasAccion(e,1));
  if(falla(e)) nota(`${e.nombre} arruinó el lote de ${CAT[k].n}. Hay que volver a empezar.`);
  else G.purificado[k]=0.995;
  guardar(); renderOfi(); renderBanco(); hud();
}
export function archivar(){
  const e=quien("gestor"); if(!e) return;
  const c=costoAccion(e,60000); if(c>G.caja) return;
  G.caja-=c; avanzar(diasAccion(e,3));
  subirExpediente(falla(e)?-4:-25);
  guardar(); renderOfi(); hud();
}
export function nota(t){
  G.historial.push({fecha:fCorta(G.fecha), cod:"—", tipo:"nota", ok:false, resumen:t});
}

/* ---------- el paso del tiempo ---------- */
export function avanzar(n){
  if(G.sandbox) return;
  for(let i=0;i<n;i++){
    G.fecha=sumarDias(G.fecha,1);
    if(G.fecha.d===1){
      const gasto=gastoMensual();
      G.caja-=gasto;
      G.plantel.forEach(e=>e.adelanto=0);
      G.historial.push({fecha:fCorta(G.fecha), cod:"—", tipo:"gasto", ok:true,
        resumen:`Gastos fijos de ${MES[(G.fecha.m+10)%12]}: ${fmt(gasto)}`});
    }
  }
}

/* ---------- ejecutar un protocolo ---------- */
export function ejecutar(seco){
  const c = seco ? costoSeco() : costo();
  if(c>G.caja) return;
  if(!seco && !G.sujetoSel && !G.sandbox) return;
  G.caja-=c;
  let s;
  if(seco){
    // with a cultures technician the assay runs on the subject's own tissue
    const real = tiene("cultivos") && G.sujetos.find(x=>x.cod===G.sujetoSel);
    s = nuevoSujeto("CULTIVO",0,true); s.origen="cultivo";
    s.cultivo = G.guia;              // el plato contiene una sola pieza
    s.chip = tiene("cultivos");      // el chip perfundido sí trae módulos de órgano
    s.cod = "CULTIVO de "+cortoSlot(G.guia).toLowerCase();
    if(real){ s.sens=real.sens; s.nutricion=real.nutricion; s.fragil=real.fragil;
              s.reserva={...real.reserva}; s.cod+=" · "+real.cod; }
  } else if(G.sandbox){
    s = G.sujetoSel ? G.sujetos.find(x=>x.cod===G.sujetoSel) : nuevoSujeto("PATRÓN",30,true);
    if(!G.sujetoSel){ s.origen="voluntario"; s.info=1; s.firmados=99; s.reservaOrig={...s.reserva}; }
  } else {
    s = G.sujetos.find(x=>x.cod===G.sujetoSel);
    if(!s || agotado(s)) return;
  }
  preparar(s);
  const guia=(G.usaGuia||VIAS[G.via].loc>0)?G.guia:null;
  G.sujeto=s; G.seco=seco; G.dia=0; G.tab="cue"; G.evento=null; s.log=null;

  const T = {s, partes:{...G.partes}, ph:G.ph, via:G.via, dias:diasDosis().slice(),
             dosis:G.dosis*(seco?1:bonoEntrega(s)), guia, sel:G.usaGuia?0.9:0,
             total:duracion(), opc:{estado:{conc:{},prot:{},picoDia:{},hora:0}, pureza:G.purificado},
             visto:{}, dia:0, seco, costo:c,
             pedido:G.activo?pedidos(G.activo):[], interv:false};
  if(!seco && !G.sandbox) for(const o of ORGANOS) s.reserva[o]*=bonoReserva(s);
  G.enCurso = T;
  // an assay and the free laboratory run straight through: nobody is on the table
  correrTramo(seco||G.sandbox);
  ir("s-inf");
}

/** Run until something happens, or to the end. */
export function correrTramo(deCorrido){
  const T=G.enCurso; if(!T) return;
  while(T.opc.estado.hora < T.total*24 && T.s.vivo){
    T.dia = Math.floor(T.opc.estado.hora/24);
    T.opc.hasta = T.dia+1;
    tratar(T.s,T.partes,T.ph,T.via,T.dias,T.dosis,T.guia,T.sel,T.total,T.opc);
    if(deCorrido) continue;
    const ev = detectar(T.s,T);
    if(ev){ G.evento=ev; G.log=T.s.log; G.dia=T.s.historia.length-1; renderInf(); return; }
  }
  terminar();
}

/** Apply the player's choice and carry on. */
export function decidir(k){
  const T=G.enCurso, ev=G.evento; if(!T||!ev) return;
  const op=(ev.op||[]).find(o=>o.k===k);
  if(op&&op.costo){ if(op.costo>G.caja) return; G.caja-=op.costo; }
  if(op&&op.dias) avanzar(op.dias);
  G.evento=null;
  if(k==="suspender"){ T.suspendido=true; return terminar(); }
  if(k==="saltear"){
    const prox=tomasRestantes(T)[0];
    if(prox!==undefined) T.dias=T.dias.filter(d=>d!==prox);
  }
  if(k==="proteger") T.partes.nacetilcisteina=(T.partes.nacetilcisteina||0)+1.5;
  if(k==="riego")    T.partes.minoxidil=(T.partes.minoxidil||0)+1.0;
  if(k==="hueso")    T.partes.calcitriol=(T.partes.calcitriol||0)+1.2;
  if(k==="analgesia")   T.s.carga.nervioso+=6;
  if(k==="intervenir"){
    T.interv=true;
    T.s.crisis=T.s.crisis.filter(o=>o!==ev.org);
    T.s.carga[ev.org]*=0.5; T.s.vivo=true;
    T.s.log.push({d:T.dia,tipo:"hallazgo",
      t:`${quien("medico").nombre} corta el episodio de ${ev.org}. La carga baja a la mitad.`});
  }
  guardar(); correrTramo(false);
}

/** Close the books on a treatment. */
export function terminar(){
  const T=G.enCurso; if(!T) return;
  const s=T.s;
  if(T.seco) recortarCultivo(s);
  const log=s.log||[];
  G.log=log; G.dia=0; G.enCurso=null; G.evento=null;
  G.res = G.activo ? G.activo.cl.map(x=>x.chk(s,log)) : [];
  const ok = G.res.length ? G.res.every(r=>r[0]) : s.vivo;
  G.ultimoCosto=T.costo;
  const act=Object.entries(T.partes).filter(([,d])=>d>0).map(([k])=>CAT[k].n.split(" ")[0]).join("+");
  G.historial.push({fecha:fCorta(G.fecha), cod:s.cod, tipo:T.seco?"seco":"real", ok,
    resumen:`${act} · ${VIAS[T.via].n.toLowerCase()} · ${T.dias.length}×${T.dosis.toFixed(2)} DP`+
      (T.suspendido?" · suspendido":"")+(G.sandbox?" · libre":` · ${fmt(T.costo)}`),
    sujeto:s, log, res:G.res});
  if(!T.seco && !G.sandbox){
    const visibles = desvios(s).filter(d=>Math.abs(d.etapa)>=visibleDesde(d.id,d.prop)
      && !T.pedido.some(p=>p[0]===d.id&&p[1]===d.prop)).length;
    subirExpediente(visibles*3 + (s.vivo?0:12));
    if(!s.vivo) nota(`${s.cod} no sobrevivió al protocolo. Queda un expediente abierto.`);
    desgastar(s);
    if(agotado(s) && G.sujetoSel===s.cod) G.sujetoSel=null;
  }
  avanzar(T.seco?DIAS_SECO:duracion());
  guardar(); ir("s-inf"); renderInf(); renderExp(); renderSuj(); renderOfi();
}

/* ---------- el tablero de contratos ---------- */
export function tomar(i){
  G.activo=G.ofertas[i]; G.ofertas.splice(i,1);
  G.usados=[...(G.usados||[]), G.activo.cod];
  G.vence=sumarDias(G.fecha,52);
  G.sujeto=null; G.log=null; G.res=null;
  guardar(); renderExp(); renderBanco(); ir("s-exp");
}
export function rechazar(i){
  const libre=tiene("admin");
  if(!libre) subirPrestigio(-3);
  G.ofertas.splice(i,1); reponerOfertas();
  guardar(); renderExp();
}
export function negociar(i){
  const e=quien("admin"); if(!e) return;
  const o=G.ofertas[i];
  o.pago=Math.round(o.pago*0.85/5000)*5000;
  o.cl=o.cl.map(c=>c.tipo==="plazo"
    ? CL.plazo(+c.txt.match(/día (\d+)/)[1]+10) : c);
  o.negociado=1; guardar(); renderExp();
}
export function entregar(){
  const c=G.activo;
  G.caja+=c.pago; G.hechos++;
  subirPrestigio(6+(c.nivel||1)*2); subirExpediente(c.calor||0);
  cerrarCaso();
}
export function cobrarDatos(){
  const c=G.activo;
  G.caja+=Math.round(c.pago*0.35/5000)*5000;
  subirPrestigio(1);
  cerrarCaso();
}
export function perderContrato(){
  nota(`${G.activo.cod} venció sin entregar`);
  subirPrestigio(-8);
  cerrarCaso();
}
function cerrarCaso(){
  G.activo=null; G.sujeto=null; G.log=null; G.res=null; G.enCurso=null; G.evento=null;
  clearInterval(reloj); reloj=null;
  reponerOfertas();
  guardar(); renderExp(); renderInf(); renderBanco(); renderSuj(); renderOfi(); ir("s-exp");
}
export function reintentar(){
  G.sujeto=null; G.log=null; G.res=null; G.enCurso=null; G.evento=null;
  clearInterval(reloj); reloj=null;
  guardar(); renderExp(); renderInf(); renderBanco(); ir("s-banco");
}

/* ---------- laboratorio libre ---------- */
export function modoLibre(){
  G.sandbox=!G.sandbox;
  G.activo=null; G.sujeto=null; G.log=null; G.res=null; G.enCurso=null; G.evento=null;
  G.sujetoSel=null; G.comparar=null;
  if(!G.sandbox) reponerOfertas();
  guardar(); renderExp(); renderBanco(); renderSuj(); renderOfi(); renderInf(); ir("s-exp");
}

export function ir(id){
  if(id==="s-banco") fijaBanco(); else $("#fija").className="";
  document.querySelectorAll("section").forEach(x=>x.classList.toggle("on",x.id===id));
  document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.go===id));
  window.scrollTo(0,0);
}
export function abrirHist(i){
  const h=G.historial[i];
  if(!h.sujeto){ alert("Esta prueba no guardó el detalle."); return; }
  G.sujeto=h.sujeto; G.log=h.log; G.res=h.res; G.seco=h.tipo==="seco"; G.dia=0;
  ir("s-inf"); renderInf();
}
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>ir(b.dataset.go));
