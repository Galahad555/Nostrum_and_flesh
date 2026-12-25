/**
 * Subjects, office and the flow of time: hiring, payroll, history, actions.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

/* ---------- sujetos ---------- */
export function renderSuj(){
  while(G.candidatos.length<4) G.candidatos.push(nuevoCandidato());
  const mios=G.sujetos.filter(s=>!s.gastado);
  $("#s-suj").innerHTML=`
  <div class="card"><h3>En el laboratorio <span>${mios.length}</span></h3><div>
    ${mios.length?mios.map(s=>`<div class="suj ${G.sujetoSel===s.cod?'sel':''}"
        onclick="G.sujetoSel='${s.cod}';guardar();renderSuj();renderBanco()">
      <div class="sh"><b>${s.cod}</b>
        <span>${G.sujetoSel===s.cod?"SELECCIONADO":"tocá para seleccionar"}</span></div>
      ${fichaSujeto(s,true)}</div>`).join("")
    :`<div style="color:var(--faint);font-size:11.5px">No tenés ningún sujeto. Contratá uno abajo.</div>`}
  </div></div>
  <div class="card"><h3>Candidatos disponibles</h3><div>
    ${G.candidatos.map((s,i)=>`<div class="suj">
      <div class="sh"><b>${s.cod}</b><span>${fmt(s.precio)}</span></div>
      <div style="font-size:10.5px;color:var(--faint);margin-bottom:4px">
        ${esc(ORIGENES.find(o=>o.k===s.origen).nota)}</div>
      ${fichaSujeto(s,false)}
      <button class="gh" style="margin-top:7px" onclick="contratar(${i})"
        ${s.precio>G.caja?"disabled":""}>${s.precio>G.caja?"No te alcanza":"Contratar · "+fmt(s.precio)}</button>
    </div>`).join("")}
    <div class="leyenda">Lo que ves de cada uno depende de su procedencia. Un voluntario con estudios
      completos te deja planificar; uno sin papeles es barato y te sorprende.
      Un ${g("fisiologo","fisiólogo")} en el plantel reduce a la mitad el margen de error de estos números.</div>
  </div></div>`;
  hud();
}
export function contratar(i){
  const s=G.candidatos[i];
  if(s.precio>G.caja) return;
  G.caja-=s.precio; G.sujetos.push(s); G.sujetoSel=s.cod;
  G.candidatos.splice(i,1); G.candidatos.push(nuevoCandidato());
  guardar(); renderSuj(); renderBanco(); hud();
}

/* ---------- oficina ---------- */
export function renderOfi(){
  const libres=Object.keys(ROLES).filter(r=>!tiene(r));
  $("#s-ofi").innerHTML=`
  <div class="card"><h3>Caja <span>${fCorta(G.fecha)}</span></h3><div>
    <div class="kv"><span>Disponible</span><b class="pago">${fmt(G.caja)}</b></div>
    <div class="kv"><span>Alquiler e instalaciones</span><b>${fmt(ALQUILER*descFijo())} por mes</b></div>
    <div class="kv"><span>Sueldos</span><b>${fmt(G.plantel.reduce((a,e)=>a+ROLES[e.rol].sueldo,0)*descFijo())} por mes</b></div>
    <div class="kv" style="border-top:1px solid var(--line2);margin-top:4px;padding-top:6px">
      <span>Gasto fijo mensual</span><b style="color:var(--amber)">${fmt(gastoMensual())}</b></div>
    <div class="leyenda">Se cobra el día 1 de cada mes, haya trabajo o no.</div>
  </div></div>

  <div class="card"><h3>Plantel <span>${G.plantel.length} de 4</span></h3><div>
    ${G.plantel.length?G.plantel.map((e,i)=>`<div class="emp">
      <div><b>${esc(e.nombre)}</b><i>${ROLES[e.rol].n} · ${fmt(ROLES[e.rol].sueldo)}/mes</i>
      <i style="color:var(--phos)">${ROLES[e.rol].efecto}</i></div>
      <button onclick="echar(${i})">✕</button></div>`).join("")
    :`<div style="color:var(--faint);font-size:11.5px">Trabajás solo.</div>`}
    ${libres.length?`<p class="lbl" style="margin-top:12px">Para contratar</p>
      ${libres.map(r=>`<div class="emp">
        <div><b>${ROLES[r].n}</b><i>${ROLES[r].detalle}</i>
        <i style="color:var(--phos)">${ROLES[r].efecto}</i></div>
        <button class="mas" onclick="contratarEmp('${r}')">${fmt(ROLES[r].sueldo)}/mes</button></div>`).join("")}`:""}
  </div></div>

  <div class="card"><h3>Historial de pruebas <span>${G.historial.length}</span></h3><div>
    ${G.historial.length?G.historial.slice().reverse().slice(0,30).map(h=>`
      <div class="hist" onclick="abrirHist(${G.historial.indexOf(h)})">
        <div><b>${h.fecha} · ${h.cod}</b><i>${esc(h.resumen)}</i></div>
        <span class="${h.ok?'ok':'no'}">${h.tipo==="seco"?"ensayo":h.ok?"CUMPLE":"falla"}</span></div>`).join("")
    :`<div style="color:var(--faint);font-size:11.5px">Todavía no hiciste ninguna prueba.</div>`}
    ${G.historial.length>30?`<div class="leyenda">Se muestran las últimas 30.</div>`:""}
  </div></div>

  <div class="card"><h3>Partida</h3><div>
    <button class="gh" onclick="borrarPartida()">Borrar y empezar de nuevo</button>
    <div class="leyenda">La partida se guarda sola en este navegador.</div>
  </div></div>`;
  hud();
}
export function contratarEmp(rol){
  if(G.plantel.length>=4) return;
  const usados=G.plantel.map(e=>e.nombre);
  const n=NOMBRES.filter(x=>!usados.includes(x))[Math.floor(Math.random()*(NOMBRES.length-usados.length))]||"Sin nombre";
  G.plantel.push({nombre:n, rol}); guardar(); renderOfi(); renderBanco();
}
export function echar(i){ G.plantel.splice(i,1); guardar(); renderOfi(); renderBanco(); }
export function abrirHist(i){
  const h=G.historial[i];
  if(!h.sujeto){ alert("Esta prueba es de una sesión anterior y no guardó el detalle."); return; }
  G.sujeto=h.sujeto; G.log=h.log; G.res=h.res; G.seco=h.tipo==="seco"; G.dia=0;
  ir("s-inf"); renderInf();
}

/* ---------- el paso del tiempo ---------- */
export function avanzar(n){
  for(let i=0;i<n;i++){
    G.fecha=sumarDias(G.fecha,1);
    if(G.fecha.d===1){
      const gasto=gastoMensual();
      G.caja-=gasto;
      G.historial.push({fecha:fCorta(G.fecha), cod:"—", tipo:"gasto", ok:true,
        resumen:`Gastos fijos de ${MES[(G.fecha.m+10)%12]}: ${fmt(gasto)}`});
    }
  }
}

/* ---------- ejecutar ---------- */
export function ejecutar(seco){
  const c = seco ? costoSeco() : costo();
  if(c>G.caja) return;
  if(!seco && !G.sujetoSel) return;
  G.caja-=c;
  let s;
  if(seco){ s=nuevoSujeto("TEJIDO",0,true); s.origen="cultivo"; }
  else {
    s=G.sujetos.find(x=>x.cod===G.sujetoSel);
    if(!s) return;
    s.usos=(s.usos||0)+1;
    for(const o of Object.keys(s.reserva)) s.reserva[o]*=bonoReserva();
  }
  const log=tratar(s,G.partes,G.ph,G.via,diasDosis(),G.dosis,
    (G.usaGuia||G.via==="local"||G.via==="topica")?G.guia:null, G.usaGuia?0.9:0, duracion());
  G.sujeto=s; G.log=log; G.seco=seco; G.dia=0; G.tab="vit";
  G.res=contrato().cl.map(x=>x.chk(s,log));
  const ok=G.res.every(r=>r[0]);
  const act=Object.entries(G.partes).filter(([,d])=>d>0).map(([k])=>CAT[k].n.split(" ")[0]).join("+");
  G.historial.push({fecha:fCorta(G.fecha), cod:s.cod, tipo:seco?"seco":"real", ok,
    resumen:`${act} · ${VIAS[G.via].n.toLowerCase()} · ${G.tomas}×${G.dosis.toFixed(2)} DP · ${fmt(c)}`,
    sujeto:s, log, res:G.res});
  avanzar(seco?DIAS_SECO:duracion());
  if(!seco){ s.gastado=true; G.sujetoSel=null; }
  guardar(); ir("s-inf"); renderInf(); renderExp(); renderSuj(); renderOfi();
}
export function perderContrato(){
  G.historial.push({fecha:fCorta(G.fecha), cod:"—", tipo:"vencido", ok:false,
    resumen:`${contrato().cod} venció sin entregar`});
  if(G.idx<CONTRATOS.length-1) G.idx++;
  G.sujeto=null; G.log=null; G.res=null; G.vence=sumarDias(G.fecha,52);
  guardar(); renderExp(); renderInf(); renderOfi(); ir("s-exp");
}
export function siguiente(){
  G.caja+=contrato().pago; G.hechos++;
  if(G.idx<CONTRATOS.length-1) G.idx++;
  G.sujeto=null; G.log=null; G.res=null; G.vence=sumarDias(G.fecha,52);
  clearInterval(reloj); reloj=null;
  guardar(); renderExp(); renderInf(); renderBanco(); renderSuj(); ir("s-exp");
}
export function reintentar(){
  G.sujeto=null; G.log=null; G.res=null; clearInterval(reloj); reloj=null;
  guardar(); renderExp(); renderInf(); renderBanco(); ir("s-banco");
}
export function ir(id){
  if(id==="s-banco") renderFija(); else $("#fija").className="";
  document.querySelectorAll("section").forEach(x=>x.classList.toggle("on",x.id===id));
  document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.go===id));
  window.scrollTo(0,0);
}
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>ir(b.dataset.go));
