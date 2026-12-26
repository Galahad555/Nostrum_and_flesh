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
    ${mios.length?mios.map(s=>{const ag=agotado(s), oc=ocupado(s.cod);
      return `<div class="suj ${G.sujetoSel===s.cod?'sel':''} ${ag||oc?'gastado':''}"
        onclick="${ag||oc?'':`G.sujetoSel='${s.cod}';guardar();renderSuj();renderBanco()`}">
      <div class="sh"><b>${s.cod}</b>
        <span>${oc?"EN TRATAMIENTO":ag?"NO PUEDE MÁS":G.sujetoSel===s.cod?"SELECCIONADO":"tocá para seleccionar"}</span></div>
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
  pintarBarra();
}
export function contratar(i){
  const s=G.candidatos[i];
  if(s.precio>G.caja) return;
  gastar(s.precio, "Alta de sujeto "+s.cod); G.sujetos.push(s); G.sujetoSel=s.cod;
  subirExpediente(origenDe(s).calor);
  G.candidatos.splice(i,1); G.candidatos.push(nuevoCandidato());
  guardar(); renderSuj(); renderBanco(); pintarBarra();
}
/** The physiologist turns a range into a number. */
export function estudio(cod){
  const e=quien("fisiologo"), s=G.sujetos.find(x=>x.cod===cod);
  if(!e||!s) return;
  const c=costoAccion(e,38000); if(c>G.caja) return;
  gastar(c, "Estudio completo de "+cod); avanzar(diasAccion(e,2));
  if(falla(e)) nota(`${e.nombre} perdió la muestra de ${cod}. Hay que repetir el estudio.`);
  else s.info=1;
  guardar(); renderSuj(); pintarBarra();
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

  <div class="card"><h3>Instalaciones</h3><div>
    <div class="kv"><span>Bancadas de cultivo</span>
      <b>${corridasDe("cultivo").length} de ${G.bancadas} ocupadas</b></div>
    <button class="gh" onclick="comprarBancada()"
      ${PRECIO_BANCADA(G.bancadas)>G.caja?"disabled":""}>Sumar una bancada ·
      ${fmt(PRECIO_BANCADA(G.bancadas))}</button>
    <div class="kv" style="margin-top:9px"><span>Camillas</span>
      <b>${corridasDe("real").length} de ${G.camillas} ocupadas</b></div>
    <button class="gh" onclick="comprarCamilla()"
      ${PRECIO_CAMILLA(G.camillas)>G.caja?"disabled":""}>Sumar una camilla ·
      ${fmt(PRECIO_CAMILLA(G.camillas))}</button>
    <div class="leyenda">Cada corrida ocupa su lugar de punta a punta. Más lugares es más cosas
      a la vez, y también más gente mirando: el alquiler ya los incluye, la compra no.</div>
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
  pintarBarra();
}
export function purificar(k){
  const e=quien("quimico"); if(!e) return;
  const c=costoAccion(e,22000); if(c>G.caja) return;
  G.caja-=c; avanzar(diasAccion(e,1));
  if(falla(e)) nota(`${e.nombre} arruinó el lote de ${CAT[k].n}. Hay que volver a empezar.`);
  else G.purificado[k]=0.995;
  guardar(); renderOfi(); renderBanco(); pintarBarra();
}
export function archivar(){
  const e=quien("gestor"); if(!e) return;
  const c=costoAccion(e,60000); if(c>G.caja) return;
  G.caja-=c; avanzar(diasAccion(e,3));
  subirExpediente(falla(e)?-4:-25);
  guardar(); renderOfi(); pintarBarra();
}
export function nota(t){
  G.historial.push({fecha:fCorta(G.fecha), cod:"—", tipo:"nota", ok:false, resumen:t});
}

/* ---------- el paso del tiempo ---------- */
/** Staff actions cost days, and days are days: everything running moves too. */
export function avanzar(n){
  if(G.sandbox) return;
  for(let i=0;i<n;i++) if(!avanzarDia()) break;
}

/* ---------- instalaciones ---------- */
export function comprarBancada(){
  const p=PRECIO_BANCADA(G.bancadas);
  if(p>G.caja) return;
  gastar(p,"Bancada de cultivo"); G.bancadas++;
  guardar(); renderOfi(); pintarBarra();
}
export function comprarCamilla(){
  const p=PRECIO_CAMILLA(G.camillas);
  if(p>G.caja) return;
  gastar(p,"Camilla"); G.camillas++;
  guardar(); renderOfi(); pintarBarra();
}

/* ---------- el tablero de contratos ---------- */
export function tomar(i){
  G.activo=G.ofertas[i]; G.ofertas.splice(i,1);
  G.usados=[...(G.usados||[]), G.activo.cod];
  G.vence=sumarDias(G.fecha,52); G.avisoVence=0;
  avisar("Encargo aceptado",
    `${G.activo.cod} para ${G.activo.cli}. Vence el ${fFecha(G.vence)}.`, "aviso");
  guardar(); renderExp(); renderBanco(); ir("s-exp");
}
export function rechazar(i){
  if(!tiene("admin")) subirPrestigio(-3);
  G.ofertas.splice(i,1); reponerOfertas();
  guardar(); renderExp();
}
export function negociar(i){
  const e=quien("admin"); if(!e) return;
  const o=G.ofertas[i];
  o.pago=Math.round(o.pago*0.85/5000)*5000;
  o.cl=o.cl.map(c=>c.tipo==="plazo" ? CL.plazo(+c.txt.match(/día (\d+)/)[1]+10) : c);
  o.negociado=1; guardar(); renderExp();
}
export function entregar(){
  const c=G.resContrato||G.activo; if(!c) return;
  ingresar(c.pago, "Cobro de "+c.cod);
  G.hechos++;
  subirPrestigio(6+(c.nivel||1)*2); subirExpediente(c.calor||0);
  avisar("Pago acreditado", `Entraron ${fmt(c.pago)} por ${c.cod}.`, "bueno");
  cerrarCaso();
}
export function cobrarDatos(){
  const c=G.resContrato||G.activo; if(!c) return;
  const n=Math.round(c.pago*0.35/5000)*5000;
  ingresar(n, "Informe de "+c.cod);
  subirPrestigio(1);
  cerrarCaso();
}
export function perderContrato(){
  subirPrestigio(-8);
  avisar("Encargo dado de baja", `${(G.activo||{}).cod||"El expediente"} se cerró sin entregar.`, "malo");
  cerrarCaso();
}
function cerrarCaso(){
  G.activo=null; G.vence=null; G.avisoVence=0;
  G.sujeto=null; G.log=null; G.res=null; G.resContrato=null; G.ultimoFin=null;
  reponerOfertas();
  guardar(); pintarTodo(); ir("s-exp");
}
export function reintentar(){
  G.sujeto=null; G.log=null; G.res=null; G.resContrato=null; G.ultimoFin=null;
  guardar(); pintarTodo(); ir("s-banco");
}

/* ---------- laboratorio libre ---------- */
export function modoLibre(){
  G.sandbox=!G.sandbox;
  G.activo=null; G.sujeto=null; G.log=null; G.res=null; G.corridas=[]; G.verCorrida=null;
  G.ultimoFin=null; G.sujetoSel=null; G.comparar=null;
  if(!G.sandbox) reponerOfertas();
  guardar(); pintarTodo(); ir("s-exp");
}

/* ---------- navegación del aparato ---------- */
const PANTALLAS = {
  "s-inicio":   ()=>renderInicio(),
  "s-correo":   ()=>renderCorreo(),
  "s-exp":      ()=>renderExp(),
  "s-banco":    ()=>renderBanco(),
  "s-suj":      ()=>renderSuj(),
  "s-corridas": ()=>renderCorridas(),
  "s-inf":      ()=>renderInf(),
  "s-ofi":      ()=>renderOfi(),
  "s-plata":    ()=>renderPlata()
};
export function ir(id){
  if(!PANTALLAS[id]) id="s-inicio";
  G.app=id;
  if(id==="s-inf") G.ultimoFin=null;        // visto el informe, se apaga la insignia
  if(id==="s-banco") fijaBanco(); else $("#fija").className="";
  document.querySelectorAll("section").forEach(x=>x.classList.toggle("on",x.id===id));
  PANTALLAS[id]();
  renderDock(); pintarBarra(); window.scrollTo(0,0);
}
/** Redraw whatever is on screen, plus the chrome around it. */
export function pintarTodo(){
  if(PANTALLAS[G.app]) PANTALLAS[G.app]();
  renderDock(); pintarBarra();
}
export function abrirHist(i){
  const h=G.historial[i];
  if(!h.sujeto){ alert("Esta prueba no guardó el detalle."); return; }
  G.sujeto=h.sujeto; G.log=h.log; G.res=h.res; G.resContrato=h.contrato;
  G.seco=h.tipo==="seco"; G.dia=0; G.verCorrida=null;
  ir("s-inf");
}
