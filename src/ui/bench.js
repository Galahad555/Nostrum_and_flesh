/**
 * The bench: build a compound, choose where it goes, and see what it would do
 * before spending a subject on it.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

/* ---------- el estante ---------- */
export function enVaso(){ return Object.keys(CAT).filter(k=>G.partes[k]>0); }
export const purezaReal = k => purezaDe(k) || CAT[k].pur;

export function pasaFiltro(k){
  const r=CAT[k], q=(G.buscar||"").toLowerCase().trim();
  if(q && !(r.n.toLowerCase().includes(q) || r.nota.toLowerCase().includes(q))) return false;
  if(G.tejido && !(r.af[G.tejido]>0)) return false;
  return true;
}

export function buscador(){
  return `<div class="dos"><input id="rx-q" class="busca" placeholder="Buscar reactivo" value="${esc(G.buscar||"")}"
      oninput="G.buscar=this.value;pintarEstante()">
    <select id="tejidos" class="busca" onchange="G.tejido=this.value||null;pintarEstante()">
      <option value="">Todo tejido</option>
      ${TEJIDOS.map(t=>`<option value="${t}" ${G.tejido===t?"selected":""}>Llega a ${NOMBRE_TEJ[t]}</option>`).join("")}
    </select></div>`;
}
/** The shelf alone, so typing in the search box never replaces the box. */
export function pintarEstante(){
  $("#estante").innerHTML=FAMILIAS.map(([m,t,p])=>familia(m,t,p)).join("")
    || `<div class="nada">Ningún reactivo coincide.</div>`;
  const faltan=Object.keys(CAT).filter(k=>!desbloqueado(k)).length;
  if(faltan) $("#estante").innerHTML+=leyenda(`Faltan ${faltan} reactivos: se abren en Laboratorio.`);
  const cortados=Object.keys(CAT).filter(k=>desbloqueado(k)&&faltaReactivo(k)).map(k=>CAT[k].n);
  if(cortados.length) $("#estante").innerHTML+=leyenda(`El proveedor no entrega: ${cortados.join(", ")}.`, true);
}

/**
 * A reagent's row. On the shelf it has one button, `Agregar`, because on the
 * shelf the amount is always zero and there is nothing to step: tapping `+`
 * used to drop it into the glass at 0.1 and make it jump up the screen. In the
 * glass it has the stepper and a cross, because taking something out by
 * pressing `−` nine times is not a decision, it is a chore.
 */
export function filaRx(claves, vaso, sec){
  if(!claves.length) return "";
  // the same bottle can stand in two sections: each row opens on its own
  return claves.map(k=>{const r=CAT[k], d=G.partes[k], cual=sec?sec+":"+k:k, ab=G.abierto===cual;
      return `<div class="rx ${d>0?'active':''}">
        <div class="rx-n" onclick="G.abierto=G.abierto==='${cual}'?null:'${cual}';renderBanco()">
          <b>${r.n}</b><i>${ejesTxt(r)}</i></div>
        ${vaso
          ? `<div class="step"><button onclick="dosRx('${k}',-0.1)">−</button>
              <span>${d.toFixed(1)}</span><button onclick="dosRx('${k}',0.1)">+</button></div>
             <button class="quitar" title="Sacar del vaso" onclick="sacarRx('${k}')">✕</button>`
          : `<button class="sumar" onclick="sumarRx('${k}')">Agregar</button>`}</div>
      ${vaso?ventana(k):""}${ab?fichaRx(k):""}`}).join("");
}

/** What a reagent moves, as a chip: the axis and which way. */
export function ejesTxt(r){
  if(r.cubre) return r.cubre.map(o=>`<span class="mec">${NOMBRE_ORG[o]}</span>`).join("");
  if(!r.ejes) return `<span class="mec">${r.mec==="vehiculo"?"vehículo":r.mec}</span>`;
  return r.ejes.map(([p,d])=>`<span class="mec ${d>0?'sube':'baja'}">${d>0?"↑":"↓"} ${nomProp(p)}</span>`).join("");
}

/** Raisers first, then lowerers; each by what it gives the chosen part. */
export function ordenar(claves, sec){
  const props=EJES_DE[sec]; if(!props) return claves;
  const da = k => { const [p,d,w]=CAT[k].ejes.find(([p])=>props.includes(p));
    return {baja:d<0?1:0, cuanto:tieneProp(G.guia,p) ? Math.abs(rendimiento(k,G.guia,p)) : 0, pot:CAT[k].pot*w}; };
  return [...claves].sort((a,b)=>{ const x=da(a), y=da(b);
    return x.baja-y.baja || y.cuanto-x.cuanto || y.pot-x.pot; });
}

export function familia(mec,titulo,para){
  const todos=ordenar(enEstante().filter(k=>enSeccion(k,mec)), mec);
  const visibles=todos.filter(k=>pasaFiltro(k) && !(G.partes[k]>0));
  const usados=todos.filter(k=>G.partes[k]>0).length;
  if(!visibles.length && !usados) return "";
  const abierta = G.fam===mec || !!(G.buscar||"").trim() || !!G.tejido;
  return `<div class="fam-h ${abierta?'on':''}" onclick="G.fam=G.fam==='${mec}'?null:'${mec}';pintarEstante()">
      <b>${titulo}</b><i>${para}</i>
      <span>${visibles.length}${usados?` · ${usados} en uso`:""}</span></div>
    ${abierta?filaRx(visibles,false,mec):""}`;
}

export function fichaRx(k){
  const r=CAT[k];
  const tej=Object.entries(r.af).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  return `<div class="det">
    <p class="que">${esc(QUE_ES[k]||"")}</p>
    <p class="nota">${esc(r.nota)}</p>
    ${r.ejes?`<div class="kv"><span>Mueve</span><b>${r.ejes.map(([p,d,w])=>
      `${nomProp(p)} ${d>0?"hacia arriba":"hacia abajo"}${w<1?" ("+Math.round(w*100)+"%)":""}`).join(" · ")}</b></div>
      ${r.ejes.filter(([p])=>tieneProp(G.guia,p)).map(([p])=>{
        const v=rendimiento(k,G.guia,p);
        return `<div class="kv"><span>En ${esc(nomCorto(G.guia))}, ${nomProp(p)}</span>
          <b class="${v<0?'baja':'sube'}">${v>0?"+":"−"}${Math.abs(v).toFixed(1)}<span class="u">UR por DP</span></b></div>`}).join("")}`
    :r.mec==="andamio"||r.mec==="potenciador"
      ? `${kv(`Función`,`${r.mec==="vehiculo"?"vehículo":r.mec}`)}
         <div class="kv"><span>En ${esc(nomCorto(G.guia))}</span><b>${
         r.mec==="potenciador" ? "×"+multDe(rendimiento(k,G.guia)).toFixed(2)
         : rendimiento(k,G.guia).toFixed(1)+' <span class="u">UR de material por DP</span>'}</b></div>`
      : `${kv(`Función`,`${r.mec==="vehiculo"?"vehículo":r.mec}`)}
         ${r.cubre?kv("Protege",r.cubre.map(o=>NOMBRE_ORG[o]).join(" y ")):""}`}
    ${tej.length?`<div class="kv"><span>Llega a</span><b>${tej.map(([t,v])=>
      `${NOMBRE_TEJ[t]} ${v.toFixed(2)}`).join(" · ")}</b></div>`:""}
    ${kv(`${g("potencia","Potencia")}`,`${r.pot}`)}
    ${kv(`${g("vm","Vida media")}`,`${r.vm} h`)}
    ${kv(`${g("lip","Lipofilia")}`,`${r.lip.toFixed(2)}`)}
    ${kv(`${g("ph","Ventana de pH")}`,`${r.ph[0]} a ${r.ph[1]}`)}
    <div class="kv"><span>${g("pureza","Pureza del lote")}</span><b>${purezaReal(k).toFixed(3)}${
      purezaDe(k)?' <span class="u">purificado</span>':""}</b></div>
    <div class="kv"><span>${g("carga","Castiga")}</span><b>${Object.keys(r.carga||{}).length
      ? Object.entries(r.carga).map(([o,v])=>`${NOMBRE_ORG[o]} ${v}`).join(" · ") : "nada"}</b></div>
    ${kv(`Precio`,`${fmt(r.precio*ESCALA_PRECIO)}<span class="u">por DP</span>`)}</div>`;
}

/* ---------- elegir la pieza ---------- */
export function selectorPieza(){
  const sl=SLOT[G.guia], lado=G.guia.split(":")[1]||"i", grupos={};
  for(const p of PIEZAS) (grupos[p.gr]=grupos[p.gr]||[]).push(p);
  return `<div class="card" id="piezas"><h3>Dónde <span>${cortoSlot(G.guia)}</span></h3><div>
    ${Object.entries(grupos).map(([gr,ps])=>`
      <p class="lbl" style="margin:5px 0 2px">${gr}</p>
      <div class="chips piezas">${ps.map(p=>`<button class="pick ${sl.k===p.k?'on':''}"
        onclick="G.guia='${p.par?p.k+":"+lado:p.k}';renderBanco()">${esc(cortoPieza(p.k))}</button>`).join("")}</div>`).join("")}
    ${sl.lado?`<p class="lbl" style="margin:8px 0 2px">Lado</p>
      <div class="chips tres" id="lado">${["i","d"].map(x=>`<button class="pick ${lado===x?'on':''}"
        onclick="G.guia='${sl.k}:${x}';renderBanco()">${SLOT[sl.k+":"+x].lado}</button>`).join("")}</div>`:""}
  </div></div>`;
}

/* ---------- proyección ---------- */
export function proyectar(){
  const {ef}=componer(G.partes,G.ph,G.purificado);
  const act=Object.entries(ef).filter(([,o])=>o.r.mec==="activo");
  if(!act.length) return null;
  const guia=(G.usaGuia||VIAS[G.via].loc>0)?G.guia:null;
  const fr=reparto(ef,G.via,guia,G.usaGuia?0.9:0);
  const por={};
  for(const [clave,o] of Object.entries(ef)){
    if(o.r.mec!=="activo") continue;
    for(const [id,x] of Object.entries(fr[clave]||{}))
      for(const [prop,dir,peso] of o.r.ejes){
        const f=fraccion(o.r.af,id,prop); if(f<=0) continue;
        const key=id+"|"+prop;
        por[key]=(por[key]||0)+x*(o.r.pot/100)*dir*peso*f;
      }
  }
  return Object.entries(por).filter(([,v])=>Math.abs(v)>0.02)
    .sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
}

/**
 * Signal and scaffold this protocol delivers to the chosen part, on an
 * average subject. It runs the engine, so it cannot disagree with the report.
 * Amounts only: which stage that reaches is for the player to work out.
 */
export function dosimetria(){
  const s=nuevoSujeto("CALCULO",30,true);
  // an average subject who cannot die halfway through the sum
  for(const o of ORGANOS) s.reserva[o]=1e9;
  const guia=(G.usaGuia||VIAS[G.via].loc>0)?G.guia:null;
  tratar(s,G.partes,G.ph,G.via,diasDosis(),G.dosis,guia,G.usaGuia?0.9:0,duracion(),{pureza:G.purificado});
  return Object.keys(s.detalle).filter(k=>slotDe(k)===G.guia && Math.abs(s.detalle[k].pide)>=1)
    .map(k=>balance(k,s.detalle[k],s.etapa[k]||0)).sort((a,b)=>b.pide-a.pide);
}
export function tarjetaDosimetria(){
  const bs=dosimetria();
  return `<div class="card" id="dosimetria"><h3>Cuánto le llega <span>${esc(cortoSlot(G.guia))}</span></h3><div>
    ${bs.length?bs.map(b=>`<div class="kv"><span>${g("senal","Señal")} de ${nomProp(b.prop)} ${b.dir>0?"↑":"↓"}</span>
        <b class="n-senal">${b.pide.toFixed(0)}<span class="u">UR</span></b></div>
      ${b.usa?`<div class="kv"><span>${g("andamio","Andamio")}</span><b class="n-andamio">${b.material.toFixed(0)}<span class="u">UR</span></b></div>
        <div class="kv"><span>El andamio cubre</span><b class="${b.cubre<0.93?"baja":"sube"}">${Math.floor(b.cubre*100)}%${
          b.falta>=1?` · faltan ${b.falta.toFixed(0)} UR`:""}</b></div>`:""}
      ${G.sandbox?`<div class="kv"><span>Llegaría a</span><b>${b.et?enReal(b.id,b.prop,b.et).cambio:"nada"}${
          b.et?` <span class="u">${pct(b.prop,b.et)}</span>`:""}</b></div>${tablaLimites(b)}`:""}`).join("")
      :`<div class="nada">A esta pieza no le llega ninguna señal.</div>`}
    <div class="leyenda">Total de todas las tomas en un sujeto promedio. Cuántos UR pide cada tramo está en el vademécum.
      <span class="g" onclick="verPieza('${G.guia}')">Ver ${esc(nomPieza(G.guia))}</span></div>
  </div></div>`;
}

export function tarjetaProyeccion(){
  const p=proyectar();
  if(!p) return `<div class="card"><h3>Hacia dónde apunta</h3><div>
    <div class="empty" style="padding:14px">No hay ningún reactivo activo en el vaso.
      Agregá uno en Mezcla, de las primeras cinco familias.</div></div></div>`;
  const tope=Math.abs(p[0][1]);
  return `<div class="card"><h3>Hacia dónde apunta <span>reparto relativo</span></h3><div>
    <div class="leyenda" style="margin:0 0 5px">A dónde va la dosis y en qué sentido empuja, no cuánto va a lograr.</div>
    ${p.slice(0,4).map(([k,v])=>{const [id,prop]=partes(k);
      return `<div class="pr">
        <span class="pr-n">${esc(cortoSlot(id))}</span>
        <span class="pr-p ${v>0?'sube':'baja'}">${v>0?"↑":"↓"} ${nomProp(prop)}</span>
        <span class="pr-b"><i class="${v>0?'sube':'baja'}"
          style="width:${Math.round(Math.abs(v)/tope*100)}%"></i></span></div>`}).join("")}
    ${p.length>4?`<div class="leyenda">y ${p.length-4} más, todos por debajo de eso.</div>`:""}
  </div></div>`;
}

/* ---------- la pantalla ---------- */
const PASOS = [["donde","Dónde"],["mezcla","Mezcla"],["pauta","Pauta"],["probar","Probar"]];
export function irPaso(k){ G.paso=k; renderBanco(); window.scrollTo(0,0); registrarVista(); }

/** Four steps instead of one page seven screens long. */
export function renderBanco(){
  // a saved mix, or one from before a raid, cannot smuggle in what is not on the shelf
  for(const k in G.partes) if(!enMercado(k)) G.partes[k]=0;
  if(!PASOS.some(([k])=>k===G.paso)) G.paso="donde";
  const i=PASOS.findIndex(([k])=>k===G.paso), sig=PASOS[i+1];
  $("#s-banco").innerHTML=
    {donde:pasoDonde, mezcla:pasoMezcla, pauta:pasoPauta, probar:pasoProbar}[G.paso]()
    +(sig?`<button class="go" onclick="irPaso('${sig[0]}')">Seguir: ${sig[1].toLowerCase()} ▶</button>`:"");
  if(G.paso==="mezcla"){ pintarEstante(); pintarVaso(); }
  fijaBanco();
}

function pasoDonde(){ return `${selectorPieza()}
  <div class="card"><h3>Cómo llega</h3><div>
    <p class="lbl">${g("via","Vía")}</p>
    <div class="chips tres">${Object.entries(VIAS).map(([k,v])=>`<button class="pick ${G.via===k?'on':''}"
      onclick="G.via='${k}';renderBanco()">${v.n}</button>`).join("")}</div>
    <div class="leyenda">${textoVia()}</div>
    <p class="lbl" style="margin-top:9px">${g("guia","Guía de expresión")}</p>
    <div class="chips tres">
      <button class="pick ${!G.usaGuia?'on':''}" onclick="G.usaGuia=false;renderBanco()">Sin guía</button>
      <button class="pick ${G.usaGuia?'on':''}" onclick="G.usaGuia=true;renderBanco()">Con guía${G.sandbox?"":" · "+fmt(COSTO_GUIA)}</button></div>
    <div class="leyenda">${G.usaGuia?"Nueve de cada diez partes de la dosis van a la pieza elegida."
      :"La dosis también toca todo lo que esté hecho del mismo tejido."}</div>
  </div></div>`; }

function pasoMezcla(){ return `<div class="card"><h3>En el vaso <span>${enVaso().length}</span></h3><div>
    <div id="vaso"></div>
    <div class="kv" style="margin-top:4px"><span>${g("ph","pH de la mezcla")}</span><b id="v-ph"></b></div>
    <input type="range" min="4" max="9" step="0.1" value="${G.ph}" aria-label="pH de la mezcla"
      oninput="G.ph=+this.value;pintarVaso()">
    <div id="ph-aviso"></div>
    ${botonesFormula()}
  </div></div>
  <div class="card"><h3>Estante</h3><div>
    ${buscador()}
    <div id="estante"></div>
    <button class="gh" onclick="verVademecum()">Vademécum: qué mueve cada pieza</button>
  </div></div>`; }

/** A slider with its label. Dragging only touches text: see design.md. */
const regla = (k,n,min,max,paso,u) => `<div class="kv"><span>${n}</span>
    <b><span id="v-${k}">${k==="dosis"?G.dosis.toFixed(2):G[k]}</span><span class="u">${u}</span></b></div>
  <input type="range" min="${min}" max="${max}" step="${paso}" value="${G[k]}" aria-label="${n}"
    oninput="moverRegla('${k}',+this.value)" onchange="renderBanco()">`;
export function moverRegla(k,v){
  G[k]=v; $("#v-"+k).textContent = k==="dosis" ? v.toFixed(2) : v;
  $("#calendario").innerHTML=calendario(); fijaBanco();
}
/** The thirty days, with a mark on each one that gets a dose. */
export function calendario(){
  const d=new Set(diasDosis()), fuera=diasDosis().filter(x=>x>=duracion()).length;
  return `<div class="cal">${Array.from({length:duracion()},(_,i)=>
      `<i class="${d.has(i)?"on":""}">${i}</i>`).join("")}</div>
    ${fuera?`<div class="warn bad">${fuera} ${fuera===1?"toma cae":"tomas caen"} después del día ${duracion()-1}: se ${
      fuera===1?"paga y no se aplica":"pagan y no se aplican"}.</div>`:""}`;
}
function pasoPauta(){ return `<div class="card"><h3>Pauta</h3><div>
    ${regla("dosis","Dosis por toma",0.2,5,0.05,"DP")}
    ${regla("tomas","Cantidad de tomas",1,20,1,"")}
    ${regla("cada","Una toma cada",1,7,1,"días")}
    <p class="lbl" style="margin:8px 0 4px">Días con toma</p>
    <div id="calendario">${calendario()}</div>
    <div class="leyenda">Repartir la misma cantidad en más tomas baja el pico de
      ${g("carga","carga")} sin bajar el efecto.</div>
  </div></div>`; }

function pasoProbar(){
  const mios=G.sujetos.filter(s=>!agotado(s)), sel=G.sujetoSel;
  const traba = G.sandbox ? "" : !mios.length ? "sin" : !sel ? "Elegí un sujeto"
    : ocupado(sel) ? sel+" ya está en tratamiento" : libreCamilla()<=0 ? "No hay camilla libre"
    : costo()>G.caja ? "No te alcanza la plata" : "";
  const trabaC = G.sandbox ? "" : libreBancada()<=0 ? "No hay bancada libre"
    : costoSeco()>G.caja ? "No te alcanza la plata" : "";
  return `${tarjetaDosimetria()}
  ${tarjetaProyeccion()}
  <div class="suelto">${botonesFormula()}</div>
  ${G.sandbox?tarjetaBarrido():""}
  <div class="card"><h3>En cultivo <span>${G.sandbox?"":`${libreBancada()} de ${G.bancadas} libres`}</span></h3><div>
    <button class="go" onclick="lanzar(true)" ${trabaC?"disabled":""}>${trabaC||
      (G.sandbox?"Probar en cultivo":`Probar · ${fmt(costoSeco())} · ${DIAS_SECO} días`)}</button>
    <div class="leyenda">${g("seco","Un cultivo")} de ${esc(nomPieza(G.guia))}. ${tiene("cultivos")
      ? "El chip de tu técnico también estima la carga de los órganos."
      : "No muestra la carga de los órganos ni qué más se toca."}</div>
  </div></div>
  <div class="card"><h3>En un sujeto <span>${G.sandbox?"":`${libreCamilla()} de ${G.camillas} libres`}</span></h3><div>
    ${mios.length?`<div class="chips tres">${mios.map(s=>`<button class="pick ${sel===s.cod?"on":""}"
      onclick="G.sujetoSel='${s.cod}';guardar();renderBanco()">${s.cod}</button>`).join("")}</div>`:""}
    ${traba==="sin"?`<button class="go seco" onclick="ir('s-suj')">Contratar un sujeto ▶</button>`
      :`<button class="go" onclick="lanzar(false)" ${traba?"disabled":""}>${traba||
        (G.sandbox?"Probar en "+(sel||"el sujeto patrón"):`Aplicar · ${fmt(costo())} · ${duracion()} días`)}</button>`}
    ${G.sandbox?"":`<div class="leyenda">${G.activo?`Cuenta para el encargo ${G.activo.cod}.`
      :"No tenés ningún encargo tomado: esta prueba no se va a poder cobrar."}</div>`}
  </div></div>`;
}

/** Where a reagent survives, with the current pH marked on the same scale. */
export function ventana(k){
  const [lo,hi]=CAT[k].ph, dentro=G.ph>=lo&&G.ph<=hi, x=v=>((v-4)/5)*100;
  return `<div class="phwin phm ${dentro?"":"mal"}"><u style="left:${x(lo)}%;width:${x(hi)-x(lo)}%"></u>
    <s style="left:${x(G.ph)}%"></s></div>`;
}
/** The glass alone, so dragging the pH redraws it and not the slider. */
export function pintarVaso(){
  const v=enVaso(), fuera=v.filter(k=>G.ph<CAT[k].ph[0]||G.ph>CAT[k].ph[1]);
  $("#v-ph").textContent=G.ph.toFixed(1);
  $("#vaso").innerHTML = v.length
    ? filaRx(v,true)+`<button class="gh vaciar" onclick="vaciarVaso()">Vaciar el vaso</button>`
    : `<div class="nada">Vacío. Agregá reactivos del estante.${G.vasoPrevio
        ? ` <span class="g" onclick="deshacerVaciado()">Deshacer</span>`:""}</div>`;
  $("#ph-aviso").innerHTML = fuera.length
    ? `<div class="warn bad">Se ${fuera.length===1?"degrada":"degradan"}: ${fuera.map(k=>CAT[k].n).join(", ")}: pierden efecto y se pagan igual.</div>`
    : v.length ? `<div class="leyenda">La marca roja tiene que caer en la zona verde de cada uno.</div>` : "";
  fijaBanco();
}
export function textoVia(){
  return {local:"Se inyecta directo en la pieza elegida. Tres cuartos de la dosis quedan ahí.",
    iv:"Todo entra a circulación y se reparte por tejido. Sin guía no apunta a nada.",
    im:"Casi todo entra, con algo de preferencia por lo lipofílico.",
    oral:"Barata y cómoda, pero solo pasa la décima parte. Sirve con lipofilia alta o ciclodextrina.",
    topica:"Solo superficie. Casi nada entra, pero lo poco que entra queda donde se puso."}[G.via];
}
export function dosRx(k,d){
  G.partes[k]=Math.max(0,Math.round((G.partes[k]+d)*10)/10);
  renderBanco();
}
/** Into the glass, at one part, which is where anybody starts. */
export function sumarRx(k){ G.partes[k]=PARTE_INICIAL; G.vasoPrevio=null; renderBanco(); }
/** Out of the glass, in one tap. */
export function sacarRx(k){ G.partes[k]=0; G.abierto=null; renderBanco(); }
/** Empty it and keep what was there, because emptying by accident is cheap to undo. */
export function vaciarVaso(){
  const v=enVaso(); if(!v.length) return;
  G.vasoPrevio=Object.fromEntries(v.map(k=>[k,G.partes[k]]));
  for(const k of v) G.partes[k]=0;
  G.abierto=null; renderBanco();
}
export function deshacerVaciado(){
  if(!G.vasoPrevio) return;
  Object.assign(G.partes, G.vasoPrevio); G.vasoPrevio=null; renderBanco();
}
export function fijaBanco(){
  if(G.app!=="s-banco") return;     // other screens redraw the bench too
  const caro=!G.sandbox && costo()>G.caja;
  $("#fija").className = caro?"on caro":"on";
  $("#fija").innerHTML=`${solapas(PASOS,G.paso,"irPaso('$k')")}
    <div class="f2"><span><b>${enVaso().length}</b> reactivos</span>
      <span><b>${G.tomas}×${G.dosis.toFixed(2)}</b> DP</span>
      <span>pH <b>${G.ph.toFixed(1)}</b></span>
      <span class="tot"><b>${G.sandbox?"sin costo":fmt(costo())}</b></span></div>`;
}

/* ---------- barrido (solo en el laboratorio libre) ---------- */
const BARRIDOS = {
  dosis:{n:"Dosis por toma", u:"DP", v:[0.4,0.8,1.2,1.6,2.0,2.6,3.2,4.0]},
  tomas:{n:"Número de tomas", u:"", v:[1,2,3,4,6,8,12,16]},
  cada: {n:"Intervalo", u:"días", v:[1,2,3,4,5,6]},
  ph:   {n:"pH de la mezcla", u:"", v:[5.0,5.5,6.0,6.5,7.0,7.5,8.0,8.5]}
};
export function barrer(par){
  const campo=BARRIDOS[par], filas=[];
  const guia=(G.usaGuia||VIAS[G.via].loc>0)?G.guia:null;
  for(const v of campo.v){
    const tomas=par==="tomas"?v:G.tomas, cada=par==="cada"?v:G.cada;
    const s=nuevoSujeto("BARRIDO",30,true);
    tratar(s,G.partes,par==="ph"?v:G.ph,G.via,
      Array.from({length:tomas},(_,i)=>i*cada),
      par==="dosis"?v:G.dosis, guia, G.usaGuia?0.9:0, 30, {pureza:G.purificado});
    filas.push({v, des:desvios(s), carga:Math.max(...Object.values(s.cargaPico)),
      crisis:s.crisis.length, vivo:s.vivo});
  }
  G.barrido={par,filas}; renderBanco();
}
export function tarjetaBarrido(){
  const b=G.barrido;
  return `<div class="card"><h3>Barrido <span>una variable por vez</span></h3><div>
    <div class="leyenda" style="margin-top:0">Corre el protocolo actual variando un solo parámetro,
      sobre el sujeto patrón. Una curva en vez de un punto.</div>
    <div class="chips">${Object.entries(BARRIDOS).map(([k,c])=>
      `<button class="pick ${b&&b.par===k?'on':''}" onclick="barrer('${k}')">${c.n}</button>`).join("")}</div>
    ${b?`<table class="cmp"><tr><th>${BARRIDOS[b.par].n} ${BARRIDOS[b.par].u}</th>
        <th>resultado</th><th>carga</th></tr>
      ${b.filas.map(f=>`<tr><td>${f.v}</td>
        <td>${f.des.length?f.des.slice(0,2).map(d=>nomCorto(d.id)+" "+
          nomProp(d.prop).slice(0,4)+" "+pct(d.prop,d.etapa)).join(", ")
          +(f.des.length>2?" +"+(f.des.length-2):""):"—"}</td>
        <td class="${f.crisis?'up':''}">${f.carga.toFixed(0)}${f.vivo?"":" ✕"}</td></tr>`).join("")}
      </table>`:""}
  </div></div>`;
}

/* ---------- vademécum ---------- */
/**
 * What one standard dose of a reagent actually delivers to one property of
 * one part, in UR.
 *
 * This is not a formula written beside the engine: it runs the engine. One
 * dose of the reagent alone, injected into that part with the guide on, at
 * the middle of its own pH window so degradation does not distort the
 * comparison. Whatever comes out is what the catalogue reports, so the
 * figure cannot drift away from what the game does.
 */
