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
  const tab=G.tabSuj||(mios.length?"mios":"cand");
  const cab=(s,der)=>`<div class="sh"><b>${s.cod}</b>${der}</div>
    <div class="exp-cli">${nombreSujeto(s.cod)} · ${s.edad} años · ${origenDe(s).n}</div>`;
  $("#s-suj").innerHTML=`
  ${solapas([["mios",`Tuyos · ${mios.length}`],["cand",`Candidatos · ${G.candidatos.length}`]],tab,"G.tabSuj='$k';renderSuj()")}
  ${tab==="mios"?`
    ${mios.length?mios.map(s=>{const ag=agotado(s), oc=ocupado(s.cod);
      return `<div class="suj ${G.sujetoSel===s.cod?'sel':''} ${ag||oc?'gastado':''}"
        onclick="${ag||oc?'':`G.sujetoSel='${s.cod}';guardar();renderSuj()`}">
      ${cab(s,`<span>${oc?"en tratamiento":ag?"no puede más":G.sujetoSel===s.cod?"elegido":"tocá para elegir"}</span>`)}
      ${fichaSujeto(s,true)}
      ${tiene("fisiologo")&&s.info<0.99?`<button class="gh"
        onclick="event.stopPropagation();estudio('${s.cod}')">Estudio completo ·
        ${fmt(costoAccion(quien("fisiologo"),38000))} · ${diasAccion(quien("fisiologo"),2)} días</button>`:""}
    </div>`}).join("")
    :`<div class="empty">No tenés ningún sujeto.</div>`}
    <div class="leyenda">Deja de servir cuando cumplió los tratamientos que firmó o cuando algún órgano
      quedó por debajo de 28 UTX de reserva.</div>`
  :`${G.candidatos.map((s,i)=>`<div class="suj">
      ${cab(s,`<button class="mas" onclick="contratar(${i})" ${s.precio>G.caja?"disabled":""}>${
        s.precio?"Contratar · "+fmt(s.precio):"Aceptar · gratis"}</button>`)}
      ${fichaSujeto(s,false)}
      ${origenDe(s).calor?`<div class="leyenda" style="margin-top:5px">Suma ${origenDe(s).calor} de ${g("expediente","expediente")}.</div>`:""}
    </div>`).join("")}
    <div class="leyenda">Los números en rango son lo que no se sabe: depende de los papeles que traiga.</div>`}`;
  pintarBarra();
}
export function contratar(i){
  const s=G.candidatos[i];
  if(s.precio>G.caja) return;
  if(s.precio) gastar(s.precio, "Alta de sujeto "+s.cod); G.sujetos.push(s); G.sujetoSel=s.cod; G.tabSuj="mios";
  subirExpediente(origenDe(s).calor);
  G.candidatos.splice(i,1); G.candidatos.push(nuevoCandidato());
  guardar(); renderSuj();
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
  ${solapas([["plantel","Plantel"],["lugar","Lugar"],["nombre","Reputación"],["partida","Partida"]],G.tabOfi,"G.tabOfi='$k';renderOfi()")}
  ${G.tabOfi==="lugar"?`<div class="card"><h3>Instalaciones</h3><div>
    <div class="kv"><span>Bancadas de cultivo</span>
      <b>${corridasDe("cultivo").length} de ${G.bancadas} ocupadas</b></div>
    <button class="gh" onclick="comprarBancada()"
      ${PRECIO_BANCADA(G.bancadas)>G.caja||G.bancadas>=topeBancadas()?"disabled":""}>Sumar una bancada ·
      ${fmt(PRECIO_BANCADA(G.bancadas))}</button>
    ${G.bancadas>=topeBancadas()?leyenda("No entra otra hasta que el laboratorio crezca."):""}
    <div class="kv" style="margin-top:9px"><span>Camillas</span>
      <b>${corridasDe("real").length} de ${G.camillas} ocupadas</b></div>
    <button class="gh" onclick="comprarCamilla()"
      ${PRECIO_CAMILLA(G.camillas)>G.caja||G.camillas>=topeCamillas()?"disabled":""}>Sumar una camilla ·
      ${fmt(PRECIO_CAMILLA(G.camillas))}</button>
    ${G.camillas>=topeCamillas()?leyenda("No entra otra hasta que el laboratorio crezca."):""}
    <div class="leyenda">Cada prueba ocupa su lugar de punta a punta. Más lugares, más pruebas a la vez.
      El alquiler no cambia.</div>
  </div></div>`:""}

  ${G.tabOfi==="nombre"?`<div class="card"><h3>Reputación</h3><div>
    <div class="kv"><span>${g("prestigio","Prestigio")}</span><b>${G.prestigio} de 100 ·
      nivel ${ROMANO[nivelPorPrestigio(G.prestigio)]}</b></div>
    ${barrita(G.prestigio,100)}
    <div class="kv" style="margin-top:7px"><span>${g("expediente","Expediente")}</span>
      <b style="color:${G.expediente>=40?'var(--blood)':'var(--ink)'}">${G.expediente} de 100 ·
      ${nivelCalor()}</b></div>
    ${barrita(G.expediente,100,G.expediente>=40?'var(--blood)':'var(--amber)')}
    <div class="leyenda">El prestigio abre contratos mejores. El expediente los cierra: con el calor
      alto hay inspecciones y clientes que dejan de llamar.
      ${tiene("gestor")?"":"Un gestor en el plantel sabe cómo bajarlo."}</div>
    ${tiene("gestor")&&G.expediente>0?`<button class="gh" onclick="archivar()">Archivar expediente ·
      ${fmt(costoAccion(quien("gestor"),60000))} · ${diasAccion(quien("gestor"),3)} días</button>`:""}
  </div></div>`:""}

  ${G.tabOfi==="plantel"?`<div class="card"><h3>Plantel <span>${G.plantel.length} de ${cupoPlantel()}</span></h3><div>
    ${G.plantel.length?G.plantel.map((e,i)=>`<div class="emp">
      <div><b>${esc(e.nombre)}</b><i>${ROLES[e.rol].n} · ${fmt(ROLES[e.rol].sueldo)}/mes ·
        nivel ${nivel(e)}</i>
      <i style="color:var(--phos)">${ROLES[e.rol].abre}</i>
      <i style="color:var(--amber)">${CARACTERES.find(c=>c.k===e.caracter).n}:
        ${CARACTERES.find(c=>c.k===e.caracter).d}${e.caracter==="contactos"?" ("+CAT[e.consigue].n+")":""}${
        e.caracter==="roce"?" ("+ROLES[e.roce].n+")":""}</i></div>
      <button onclick="echar(${i})">✕</button></div>`).join("")
    :`<div style="color:var(--faint);font-size:11.5px">Trabajás solo.</div>`}
    ${libres.length&&G.plantel.length<cupoPlantel()?`<p class="lbl" style="margin-top:12px">Para contratar</p>
      ${libres.map(r=>`<div class="emp">
        <div><b>${ROLES[r].n}</b><i>${ROLES[r].detalle}</i>
        <i style="color:var(--phos)">${ROLES[r].abre}</i></div>
        <button class="mas" onclick="contratarEmp('${r}')">${fmt(ROLES[r].sueldo)}/mes</button></div>`).join("")}`:""}
    <div class="leyenda">Cuatro lugares como mucho y seis roles. Cada uno habilita algo que sin él no existe;
      ninguno es un porcentaje escondido. El carácter se sortea al contratar. Los turnos se dan desde Turno.
      Si echás a alguien que trabajó un turno este mes, le pagás el mes.</div>
  </div></div>`:""}

  ${q&&G.tabOfi==="lugar"?`<div class="card"><h3>Purificación <span>${esc(q.nombre)}</span></h3><div>
    <div class="leyenda" style="margin-top:0">Sube la pureza de un reactivo al 99,5% para todos los
      protocolos que vengan. Más efecto por la misma dosis.</div>
    ${Object.keys(CAT).filter(k=>CAT[k].pur<0.99&&disponible(k)).map(k=>`<div class="emp">
      <div><b>${CAT[k].n}</b><i>pureza ${(purezaDe(k)||CAT[k].pur).toFixed(2)}</i></div>
      ${purezaDe(k)?`<button disabled>listo</button>`
        :`<button class="mas" onclick="purificar('${k}')">${fmt(costoAccion(q,22000))}</button>`}</div>`).join("")}
  </div></div>`:""}

  ${G.tabOfi==="partida"?`<div class="card"><h3>Partida</h3><div>
    <button class="gh" onclick="modoLibre()" ${G.sandbox||libreAbierto()?"":"disabled"}>${G.sandbox
      ? "Volver a la clínica" : "Laboratorio libre · sin contratos ni plata"}</button>
    <div class="leyenda">${G.sandbox
      ? "Estás en el laboratorio libre: todo desbloqueado, nada cuesta y los días no corren. Tu clínica quedó guardada."
      : !libreAbierto() ? "Se abre cuando el laboratorio llega al acto IV."
      : "Un modo para probar química sin que nada cueste: todos los reactivos, sujetos a medida, resultado instantáneo y un comparador. Tu clínica te espera como la dejaste."}</div>
    <button class="gh" style="margin-top:8px" onclick="borrarPartida()">Borrar y empezar de nuevo</button>
  </div></div>`:""}`;
  pintarBarra();
}
export function purificar(k){
  const e=quien("quimico"); if(!e) return;
  const c=costoAccion(e,22000); if(c>G.caja) return;
  gastar(c, "Purificación de "+CAT[k].n); avanzar(diasAccion(e,1));
  if(falla(e)) nota(`${e.nombre} arruinó el lote de ${CAT[k].n}. Hay que volver a empezar.`);
  else G.purificado[k]=0.995;
  guardar(); renderOfi(); renderBanco(); pintarBarra();
}
export function archivar(){
  const e=quien("gestor"); if(!e) return;
  const c=costoAccion(e,60000); if(c>G.caja) return;
  gastar(c, "Archivo de expedientes"); avanzar(diasAccion(e,3));
  subirExpediente(falla(e)?-4:-25);
  guardar(); renderOfi(); pintarBarra();
}
export function nota(t){
  avisar("Salió mal", t, "malo", "Plantel");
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
  if(p>G.caja || G.bancadas>=topeBancadas()) return;
  gastar(p,"Bancada de cultivo"); G.bancadas++;
  guardar(); renderOfi(); pintarBarra();
}
export function comprarCamilla(){
  const p=PRECIO_CAMILLA(G.camillas);
  if(p>G.caja || G.camillas>=topeCamillas()) return;
  gastar(p,"Camilla"); G.camillas++;
  guardar(); renderOfi(); pintarBarra();
}

/* ---------- el tablero de contratos ---------- */
export function tomar(i){
  G.activo=G.ofertas[i]; G.ofertas.splice(i,1);
  G.usados=[...(G.usados||[]), G.activo.cod, G.activo.trabajo].filter(Boolean);
  G.vence=sumarDias(G.fecha,52); G.avisoVence=0;
  avisar("Encargo aceptado",
    `${G.activo.cod} para ${G.activo.cli}. Vence el ${fFecha(G.vence)}.`, "aviso");
  guardar(); ir("s-exp");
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
/** The contract on this report, while it is still the open one: paid once. */
const aCobrar = () => G.resContrato && G.activo && G.activo.cod===G.resContrato.cod ? G.activo : null;
export function entregar(){
  const c=aCobrar(); if(!c) return;
  ingresar(c.pago, "Cobro de "+c.cod);
  G.hechos++;
  anotarEntrega(c, c.pago, !!(G.historial[G.verHist]||{}).limpio);
  subirPrestigio(6+(c.nivel||1)*2); subirExpediente(c.calor||0);
  avisar("Pago acreditado", `Entraron ${fmt(c.pago)} por ${c.cod}.`, "bueno");
  cerrarCaso();
  cierreEntrega(c);
}
export function cobrarDatos(){
  const c=aCobrar(); if(!c) return;
  const n=Math.round(c.pago*0.35/5000)*5000;
  ingresar(n, "Informe de "+c.cod);
  if(G.lab) G.lab.ingresos+=n;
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
  G.sujeto=null; G.log=null; G.res=null; G.resContrato=null; G.verHist=null;
  reponerOfertas();
  guardar(); ir("s-exp");
}
export function reintentar(){
  G.paso="mezcla";
  guardar(); ir("s-banco");
}

/* ---------- laboratorio libre ---------- */
/** The campaign is parked whole on the way in and put back on the way out. */
export function modoLibre(){
  if(!G.sandbox && !libreAbierto()) return;
  if(G.sandbox){
    const t=G.campana, f=G.formulas;
    G.sandbox=false; G.campana=null; G.comparar=null; G.barrido=null;
    if(t) desempacar(t);
    G.formulas=f;                  // what was worked out in here is the point of coming
    reponerOfertas();
  } else {
    G.campana=empacar();
    Object.assign(G,{sandbox:true, activo:null, vence:null, corridas:[], historial:[],
      sujeto:null, log:null, res:null, resContrato:null, verCorrida:null, verHist:null,
      sujetoSel:null, comparar:null});
  }
  guardar(); ir(G.sandbox?"s-exp":"s-inicio");
}

/* ---------- navegación del aparato ---------- */
const PANTALLAS = {
  "s-turno":   ()=>renderTurno(),
  "s-inicio":   ()=>renderInicio(),
  "s-correo":   ()=>renderCorreo(),
  "s-exp":      ()=>renderExp(),
  "s-banco":    ()=>renderBanco(),
  "s-suj":      ()=>renderSuj(),
  "s-pruebas":  ()=>renderPruebas(),
  "s-inf":      ()=>renderInf(),
  "s-ofi":      ()=>renderOfi(),
  "s-plata":    ()=>renderPlata(),
  "s-lab":      ()=>renderLab()
};
export function ir(id){
  if(!PANTALLAS[id]) id="s-inicio";
  G.app=id;
  if(id!=="s-banco") $("#fija").className="";
  document.querySelectorAll("section").forEach(x=>x.classList.toggle("on",x.id===id));
  PANTALLAS[id]();
  renderDock(); pintarBarra(); window.scrollTo(0,0); registrarVista();
}
/** Redraw whatever is on screen, plus the chrome around it. */
export function pintarTodo(){
  if(PANTALLAS[G.app]) PANTALLAS[G.app]();
  renderDock(); pintarBarra();
}
export function abrirHist(i){
  const h=G.historial[i];
  if(!h||!h.sujeto) return;
  h.nuevo=0; G.verHist=i; G.sujeto=h.sujeto; G.log=h.log; G.res=h.res; G.resContrato=h.contrato;
  G.seco=h.tipo==="seco"; G.dia=Math.max(0,h.sujeto.historia.length-1); G.verCorrida=null;
  guardar(); ir("s-inf");
}
