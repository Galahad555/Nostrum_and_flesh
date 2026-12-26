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
  return `<input id="rx-q" class="busca" placeholder="Buscar reactivo" value="${esc(G.buscar||"")}"
      oninput="G.buscar=this.value;renderBanco();foco()">
    <div class="chips" id="tejidos">
      <button class="pick ${!G.tejido?'on':''}" onclick="G.tejido=null;renderBanco()">Todos</button>
      ${TEJIDOS.map(t=>`<button class="pick ${G.tejido===t?'on':''}"
        onclick="G.tejido=G.tejido==='${t}'?null:'${t}';renderBanco()">${NOMBRE_TEJ[t]}</button>`).join("")}
    </div>
    ${G.tejido?`<div class="leyenda" style="margin:0 0 8px">En las familias de abajo, solo lo que
      llega a ${NOMBRE_TEJ[G.tejido]}. Lo que ya está en el vaso se muestra siempre.</div>`:""}`;
}

export function filaRx(claves, vaso){
  if(!claves.length) return "";
  return (vaso?`<div class="fam-h vaso"><b>En el vaso</b><span>${claves.length}</span></div>`:"")
    + claves.map(k=>{const r=CAT[k], d=G.partes[k], ab=G.abierto===k;
      return `<div class="rx ${d>0?'active':''}">
        <div class="rx-n" onclick="G.abierto=G.abierto==='${k}'?null:'${k}';renderBanco()">
          <b>${r.n}</b><i>${ejesTxt(r)}${esc(r.nota)}</i></div>
        <div class="step"><button onclick="dosRx('${k}',-0.1)">−</button>
          <span>${d.toFixed(1)}</span><button onclick="dosRx('${k}',0.1)">+</button></div></div>
      ${ab?fichaRx(k):""}`}).join("");
}

/** What a reagent moves, as a chip: the axis and which way. */
export function ejesTxt(r){
  if(!r.ejes) return `<span class="mec">${r.mec}</span>`;
  return r.ejes.map(([p,d])=>`<span class="mec ${d>0?'sube':'baja'}">${d>0?"↑":"↓"} ${PROP[p].n.toLowerCase()}</span>`).join("");
}

export function familia(mec,titulo,para){
  const todos=enEstante().filter(k=>CAT[k].fam===mec);
  const visibles=todos.filter(k=>pasaFiltro(k) && !(G.partes[k]>0));
  const usados=todos.filter(k=>G.partes[k]>0).length;
  if(!visibles.length && !usados) return "";
  const abierta = !!G.fam[mec] || !!(G.buscar||"").trim() || !!G.tejido;
  return `<div class="fam-h ${abierta?'on':''}" onclick="G.fam['${mec}']=!G.fam['${mec}'];renderBanco()">
      <b>${titulo}</b><i>${para}</i>
      <span>${visibles.length}${usados?` · ${usados} en uso`:""}</span></div>
    ${abierta?filaRx(visibles,false):""}`;
}

export function fichaRx(k){
  const r=CAT[k];
  const tej=Object.entries(r.af).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  return `<div class="det">
    ${r.ejes?`<div class="kv"><span>Mueve</span><b>${r.ejes.map(([p,d,w])=>
      `${PROP[p].n.toLowerCase()} ${d>0?"hacia arriba":"hacia abajo"}${w<1?" ("+Math.round(w*100)+"%)":""}`).join(" · ")}</b></div>
      ${r.ejes.filter(([p])=>tieneProp(G.guia,p)).map(([p])=>{
        const v=rendimiento(k,G.guia,p);
        return `<div class="kv"><span>En ${esc(cortoSlot(G.guia).toLowerCase())}, ${PROP[p].n.toLowerCase()}</span>
          <b class="${v<0?'baja':'sube'}">${v>0?"+":"−"}${Math.abs(v).toFixed(1)}<span class="u">UR por DP</span></b></div>`}).join("")}`
    :r.mec==="andamio"||r.mec==="potenciador"
      ? `<div class="kv"><span>Función</span><b>${r.mec}</b></div>
         <div class="kv"><span>En ${esc(cortoSlot(G.guia).toLowerCase())}</span><b>${
         r.mec==="potenciador" ? "×"+multDe(rendimiento(k,G.guia)).toFixed(2)
         : rendimiento(k,G.guia).toFixed(1)+' <span class="u">UR de material por DP</span>'}</b></div>`
      : `<div class="kv"><span>Función</span><b>${r.mec}</b></div>`}
    ${tej.length?`<div class="kv"><span>Llega a</span><b>${tej.map(([t,v])=>
      `${NOMBRE_TEJ[t]} ${v.toFixed(2)}`).join(" · ")}</b></div>`:""}
    <div class="kv"><span>${g("potencia","Potencia")}</span><b>${r.pot}</b></div>
    <div class="kv"><span>${g("vm","Vida media")}</span><b>${r.vm} h</b></div>
    <div class="kv"><span>${g("lip","Lipofilia")}</span><b>${r.lip.toFixed(2)}</b></div>
    <div class="kv"><span>${g("ph","Ventana de pH")}</span><b>${r.ph[0]} a ${r.ph[1]}</b></div>
    <div class="kv"><span>${g("pureza","Pureza del lote")}</span><b>${purezaReal(k).toFixed(3)}${
      purezaDe(k)?' <span class="u">purificado</span>':""}</b></div>
    <div class="kv"><span>${g("carga","Castiga")}</span><b>${Object.keys(r.carga||{}).length
      ? Object.entries(r.carga).map(([o,v])=>`${NOMBRE_ORG[o]} ${v}`).join(" · ") : "nada"}</b></div>
    <div class="kv"><span>Precio</span><b>${fmt(r.precio*ESCALA_PRECIO)}<span class="u">por DP</span></b></div></div>`;
}

export function foco(){ const e=$("#rx-q");
  if(e){ const v=e.value; e.focus(); e.setSelectionRange(v.length,v.length); } }

/* ---------- elegir la pieza ---------- */
export function selectorPieza(){
  const grupos={};
  for(const sl of SLOTS) (grupos[PIEZA[sl.k].gr]=grupos[PIEZA[sl.k].gr]||[]).push(sl);
  return `<div class="card" id="piezas"><h3>Dónde ${G.guia?`<span>${nombreSlot(G.guia)}</span>`:""}</h3><div>
    <div class="leyenda" style="margin-top:0">Elegí la pieza que querés tratar. Lo que se escape
      va a parar a todo lo que esté hecho del mismo tejido, que es de donde salen los efectos
      que nadie pidió.</div>
    ${Object.entries(grupos).map(([gr,sls])=>`
      <p class="lbl" style="margin:9px 0 4px">${gr}</p>
      <div class="chips">${sls.map(sl=>`<button class="pick ${G.guia===sl.id?'on':''}"
        onclick="G.guia='${sl.id}';renderBanco()">${esc(cortoSlot(sl.id))}</button>`).join("")}</div>`).join("")}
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

export function tarjetaProyeccion(){
  const p=proyectar();
  if(!p) return `<div class="card"><h3>Hacia dónde apunta</h3><div>
    <div class="empty" style="padding:14px">No hay ningún reactivo activo en el vaso.
      Agregá uno de las primeras cinco familias.</div></div></div>`;
  const tope=Math.abs(p[0][1]);
  return `<div class="card"><h3>Hacia dónde apunta <span>reparto relativo</span></h3><div>
    <div class="leyenda" style="margin-top:0">Esto es a dónde va la dosis y en qué sentido empuja,
      no cuánto va a lograr. Lo que termina pasando depende de la dosis, las tomas y el sujeto.</div>
    ${p.slice(0,9).map(([k,v])=>{const [id,prop]=k.split("|");
      return `<div class="pr">
        <span class="pr-n">${esc(nombreSlot(id))}</span>
        <span class="pr-p ${v>0?'sube':'baja'}">${v>0?"↑":"↓"} ${PROP[prop].n.toLowerCase()}</span>
        <span class="pr-b"><i class="${v>0?'sube':'baja'}"
          style="width:${Math.round(Math.abs(v)/tope*100)}%"></i></span></div>`}).join("")}
    ${p.length>9?`<div class="leyenda">y ${p.length-9} más, todos por debajo de eso.</div>`:""}
  </div></div>`;
}

/* ---------- la pantalla ---------- */
export function renderBanco(){
  $("#s-banco").innerHTML=`
  <div class="card"><h3>Reactivos <span>${fmt(costo())}</span></h3><div>
    <button class="gh" style="margin:0 0 8px" onclick="verVademecum()">Vademécum ·
      ${SLOTS.length} piezas y ${PROPIEDADES.length} propiedades</button>
    ${buscador()}
    ${filaRx(enVaso(),true)}
    ${FAMILIAS.map(([m,t,p])=>familia(m,t,p)).join("")}
    <div class="leyenda">Tocá el nombre para ver a qué tejidos llega y qué órganos castiga.
      El orden de las familias es el orden en que se arma una fórmula.</div>
  </div></div>

  <div class="card"><h3>Síntesis</h3><div>
    <div class="kv"><span>${g("ph","pH de la mezcla")}</span><b>${G.ph.toFixed(1)}</b></div>
    <input type="range" min="4" max="9" step="0.1" value="${G.ph}"
      oninput="G.ph=+this.value;renderBanco()">
    ${ventanas()}
  </div></div>

  <div class="card"><h3>Administración</h3><div>
    <p class="lbl">${g("via","Vía")}</p>
    <div class="chips">${Object.entries(VIAS).map(([k,v])=>`<button class="pick ${G.via===k?'on':''}"
      onclick="G.via='${k}';renderBanco()">${v.n}</button>`).join("")}</div>
    <div class="leyenda">${textoVia()}</div>
    <p class="lbl" style="margin-top:10px">${g("guia","Guía de expresión")}
      <span class="val">${G.sandbox?"sin costo":G.usaGuia?fmt(COSTO_GUIA):"no contratada"}</span></p>
    <div class="chips">
      <button class="pick ${!G.usaGuia?'on':''}" onclick="G.usaGuia=false;renderBanco()">Sin guía</button>
      <button class="pick ${G.usaGuia?'on':''}" onclick="G.usaGuia=true;renderBanco()">Con guía</button></div>
    <div class="leyenda">Con guía, nueve de cada diez partes de la dosis van a la pieza elegida.
      Sin guía, se reparte por tejido y toca todo lo que esté hecho de lo mismo.</div>
  </div></div>

  ${selectorPieza()}

  <div class="card"><h3>Pauta</h3><div>
    <div class="kv"><span>Dosis por toma</span><b>${G.dosis.toFixed(2)}<span class="u">DP</span></b></div>
    <input type="range" min="0.2" max="5" step="0.05" value="${G.dosis}"
      oninput="G.dosis=+this.value;renderBanco()">
    <div class="kv"><span>Tomas</span><b>${G.tomas}</b></div>
    <input type="range" min="1" max="20" step="1" value="${G.tomas}"
      oninput="G.tomas=+this.value;renderBanco()">
    <div class="kv"><span>Una toma cada</span><b>${G.cada}<span class="u">días</span></b></div>
    <input type="range" min="1" max="7" step="1" value="${G.cada}"
      oninput="G.cada=+this.value;renderBanco()">
    <div class="leyenda">Última toma el día ${(G.tomas-1)*G.cada}. Repartir la misma cantidad en más
      tomas baja el pico de carga sin bajar la exposición total.</div>
  </div></div>

  ${tarjetaProyeccion()}
  ${G.sandbox?tarjetaBarrido():""}

  <div class="card"><h3>Probar</h3><div>
    <button class="go seco" onclick="lanzar(true)" ${costoSeco()>G.caja||libreBancada()<=0?"disabled":""}>
      Ensayo en tejido · ${fmt(costoSeco())} · ${DIAS_SECO} días</button>
    <div class="leyenda" style="margin:7px 0 12px">${g("seco","Un cultivo")} de
      <b>${esc(cortoSlot(G.guia).toLowerCase())}</b> corriendo acelerado: ves los 30 días completos
      y en el calendario pasan ${DIAS_SECO}. ${tiene("cultivos")
      ? "Tu técnico de cultivos usa un chip perfundido, así que también estima la carga de órganos"+
        (G.sujetoSel?" y lo corre sobre tejido de "+G.sujetoSel:"")+"."
      : "Un plato no tiene órganos ni el resto del cuerpo, así que no te va a decir qué cuesta ni qué más toca."}</div>
    <button class="go" onclick="lanzar(false)"
      ${(!G.sandbox&&(costo()>G.caja||!G.sujetoSel||libreCamilla()<=0||ocupado(G.sujetoSel)))?"disabled":""}>
      ${G.sandbox?"Correr sobre "+(G.sujetoSel||"el sujeto patrón")
        :!G.sujetoSel?"Elegí un sujeto en la pestaña Sujetos"
        :ocupado(G.sujetoSel)?G.sujetoSel+" ya está en tratamiento"
        :libreCamilla()<=0?"No hay camilla libre"
        :costo()>G.caja?"Caja insuficiente"
        :"Aplicar en "+G.sujetoSel+" · "+fmt(costo())+" · "+duracion()+" días"}</button>
    ${G.sandbox?"":`<div class="leyenda" style="margin:7px 0 0">Ocupa una camilla durante
      ${duracion()} días de calendario, y el tiempo lo pasás vos desde Inicio. Mientras tanto
      podés formular otra cosa: quedan ${libreBancada()} ${libreBancada()===1?"bancada":"bancadas"}
      y ${libreCamilla()} ${libreCamilla()===1?"camilla":"camillas"}.</div>`}
  </div></div>`;
  fijaBanco();
}

export function ventanas(){
  const act=Object.entries(G.partes).filter(([,d])=>d>0);
  if(!act.length) return `<div class="leyenda">El vaso está vacío.</div>`;
  return `<p class="lbl" style="margin-top:9px">Ventanas de estabilidad</p>
    ${act.map(([k])=>{const [lo,hi]=CAT[k].ph, dentro=G.ph>=lo&&G.ph<=hi;
      const x=v=>((v-4)/5)*100;
      return `<div class="phwin"><span>${CAT[k].n} · ${lo}-${hi}</span>
        <u style="left:${x(lo)}%;width:${x(hi)-x(lo)}%"></u>
        <s style="left:${x(G.ph)}%" class="${dentro?'':'mal'}"></s></div>`}).join("")}
    <div class="leyenda">Fuera de su ventana, un reactivo se degrada y puede generar un
      ${g("subproducto","subproducto")} que empuja al revés.</div>`;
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
export function fijaBanco(){
  const act=enVaso().length;
  const c=costo(), caro=c>G.caja;
  $("#fija").className = caro?"on caro":"on";
  $("#fija").innerHTML=`<div class="f1"><b>${fmt(c)}</b><s>materiales del protocolo</s></div>
    <div class="f2">reactivos <i>${act}</i> · dosis total <i>${(G.dosis*G.tomas).toFixed(1)} DP</i>
      · tomas <i>${G.tomas}</i> · último día <i>${(G.tomas-1)*G.cada}</i><br>
      pH <i>${G.ph.toFixed(1)}</i> · en tejido <i>${fmt(costoSeco())}</i></div>`;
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
        <td>${f.des.length?f.des.slice(0,2).map(d=>cortoSlot(d.id).toLowerCase()+" "+
          PROP[d.prop].n.toLowerCase().slice(0,4)+" "+(d.etapa>0?"+":"")+d.etapa).join(", ")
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
const CACHE_REND = new Map();
export function rendimiento(k, id, prop){
  const clave = k+"|"+id+"|"+(prop||"");
  if(CACHE_REND.has(clave)) return CACHE_REND.get(clave);
  const r = CAT[k];
  const s = nuevoSujeto("CALCULO", 30, true);
  tratar(s, {[k]:1}, (r.ph[0]+r.ph[1])/2, "local", [0], 1, id, 0.9, 30, {});
  const v = r.mec==="andamio"     ? (s.auc[id+"|and"]||0)
          : r.mec==="potenciador" ? (s.auc[id+"|pot"]||0)
          : (s.auc[id+"|"+prop]||0);
  CACHE_REND.set(clave, v);
  return v;
}
/** The multiplier a potentiator reaches at that exposure. */
export const multDe = auc => 1 + POT_MAX*(1-Math.exp(-auc/POT_ESCALA));

export function alcanzan(id, prop){
  const out={act:[],mat:[],amp:[]};
  for(const [k,r] of Object.entries(CAT)){
    if(r.mec==="activo"){
      if(!r.ejes.some(e=>e[0]===prop)) continue;
      const v=rendimiento(k,id,prop);
      if(Math.abs(v)>0.05) out.act.push([k,r,v]);
    } else if(r.mec==="andamio" && NECESITA_ANDAMIO(prop,1)){
      const v=rendimiento(k,id);
      if(v>0.05) out.mat.push([k,r,v]);
    } else if(r.mec==="potenciador"){
      const v=rendimiento(k,id);
      if(v>0.05) out.amp.push([k,r,v]);
    }
  }
  out.act.sort((a,b)=>Math.abs(b[2])-Math.abs(a[2]));
  out.mat.sort((a,b)=>b[2]-a[2]); out.amp.sort((a,b)=>b[2]-a[2]);
  return out;
}

export function verPieza(id){
  const p=PIEZA[SLOT[id].k];
  const props=PROPIEDADES.filter(pr=>tieneProp(id,pr.k));
  abrirHoja(nombreSlot(id), `
    <div class="det"><div class="kv"><span>Hecha de</span><b>${Object.entries(p.tej)
      .sort((a,b)=>b[1]-a[1]).map(([t,v])=>`${NOMBRE_TEJ[t]} ${Math.round(v*100)}%`).join(" · ")}</b></div>
      <div class="kv"><span>Escala</span><b>×${p.esc.toFixed(2)} de señal por etapa</b></div>
      <div class="kv"><span>Qué tan visible es</span><b>${Math.round(p.vis*100)}%</b></div></div>
    ${props.map(pr=>`<p class="lbl" style="margin:11px 0 3px">${pr.n}</p>
      <div style="font-size:11px;color:var(--dim);margin-bottom:4px">${esc(pr.d)}</div>
      <div class="vd" onclick="verEje('${id}','${pr.k}')">
        <b>${nombreSlot(id)} · ${pr.n.toLowerCase()}</b>
        <i>↑ ${pr.mas} · ↓ ${pr.menos} — tocá para ver con qué</i></div>`).join("")}`,
    "verVademecum()");
}
export function verEje(id, prop){
  const {act,mat,amp}=alcanzan(id,prop);
  const pr=PROP[prop];
  const u=(t,arr,como)=>arr.length?`<p class="lbl" style="margin:10px 0 3px">${t}</p>`+
    arr.slice(0,8).map(([k,r,v])=>{
      const et=como==="eje" ? etapaDe(v*ETAPA_REF, id, prop) : 0;
      const txt = como==="amp" ? "×"+multDe(v).toFixed(2)
        : como==="mat" ? Math.abs(v).toFixed(1)+" UR"
        : (v>0?"↑":"↓")+" "+Math.abs(v).toFixed(1)+" UR";
      return `<div class="rend">
        <span>${esc(r.n)}</span>
        <b class="${como==="eje"&&v<0?'baja':como==="eje"?'sube':''}">${txt}</b>
        ${como==="eje"?`<i>${et?`${Math.abs(et)>0?(et>0?"+":"")+et:""} con ${ETAPA_REF} DP`:`hacen falta más de ${ETAPA_REF} DP`}</i>`:""}
      </div>`}).join(""):"";
  abrirHoja(`${nombreSlot(id)} · ${pr.n.toLowerCase()}`, `
    <p style="margin:0 0 9px">${esc(pr.d)}</p>
    <div class="det">
      <div class="kv"><span>Subir</span><b>${pr.mas}</b></div>
      <div class="kv"><span>Bajar</span><b>${pr.menos}</b></div>
      <div class="kv"><span>Señal por etapa</span><b>${UMBRAL.map(u=>
        Math.round(u*PIEZA[SLOT[id].k].esc)).join(" · ")}<span class="u">UR</span></b></div>
      <div class="kv"><span>Bajarla cuesta</span><b>${Math.round(COSTO_BAJA[prop]*100)}% de eso</b></div>
      <div class="kv"><span>Al suspender</span><b>${pr.rev?"revierte sola":"es permanente"}</b></div>
      <div class="kv"><span>Se nota desde</span><b>${visibleDesde(id,prop)>4
        ? "nunca, solo en un análisis" : "etapa ±"+visibleDesde(id,prop)}</b></div>
      ${NECESITA_ANDAMIO(prop,1)?`<div class="kv"><span>Para subirla</span><b>hace falta andamio</b></div>`:""}
    </div>
    ${u("Lo mueven",act,"eje")}${NECESITA_ANDAMIO(prop,1)?u("Material",mat,"mat"):""}${u("Lo amplifican",amp,"amp")}
    <div class="leyenda">Cada número es lo que rinde <b>una dosis estándar del reactivo solo</b>,
      inyectada acá con guía y al pH que más le conviene. Sale de correr el motor, no de una tabla:
      es exactamente lo que va a pasar. En una mezcla real rinde menos, porque la dosis se reparte
      entre todo lo que haya en el vaso.</div>`,
    `verPieza('${id}')`);
}
export function verVademecum(){
  const grupos={};
  for(const sl of SLOTS) (grupos[PIEZA[sl.k].gr]=grupos[PIEZA[sl.k].gr]||[]).push(sl);
  abrirHoja("Vademécum", `<p style="margin:0 0 10px">Cada pieza del cuerpo con las propiedades que
    tiene. Todas suben y todas bajan. Tocá una para ver con qué se mueve.</p>`+
    Object.entries(grupos).map(([gr,sls])=>`
      <p class="lbl" style="margin:10px 0 4px">${esc(gr)}</p>
      ${sls.map(sl=>`<div class="vd" onclick="verPieza('${sl.id}')">
        <b>${esc(nombreSlot(sl.id))}</b>
        <i>${PROPIEDADES.filter(p=>tieneProp(sl.id,p.k)).map(p=>p.n.toLowerCase()).join(" · ")}</i>
      </div>`).join("")}`).join(""));
}
