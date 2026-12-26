/**
 * Bench screen: the mixer, saved formulas, dosimetry and the two kinds of run.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

/* ---------- banco ---------- */
export const EXPL_VIA = {
 local:"Se inyecta directamente en la zona. Tres cuartos de la dosis quedan ahí y el resto se escapa a la circulación. Barata y precisa sin guía, pero solo sirve donde llegue una aguja.",
 iv:"Entra entera a la circulación y se reparte según la afinidad de cada reactivo. La que menos desperdicia y la que más colaterales produce si no la apuntás.",
 im:"Depósito en el músculo que se libera despacio. Llega un 85% y en rampa, así que el pico es más bajo y el sujeto lo tolera mejor.",
 oral:"El hígado destruye casi todo: pasa cerca del 10%, más algo si hay un vehículo lipofílico. Carísima en material, y la única que se puede dar sin que el sujeto lo sepa.",
 topica:"Crema sobre la piel. Casi nada cruza salvo que el compuesto sea muy lipofílico. Lentísima."
};
export function preAnalisis(){
  const av=[], act=Object.entries(G.partes).filter(([k,d])=>d>0);
  if(!act.length) return [["bad","El vaso está vacío."]];
  for(const [k] of act){ const [lo,hi]=CAT[k].ph;
    if(G.ph<lo||G.ph>hi){ const f=Math.max(.05,1-Math.min(Math.abs(G.ph-lo),Math.abs(G.ph-hi))*.55);
      av.push([f<.6?"bad":"",`${CAT[k].n} conserva solo el ${Math.round(f*100)}% de su potencia: su ventana es pH ${lo}–${hi}`
        +(f<.6&&["regulador","inhibidor"].includes(CAT[k].mec)?" · va a generar un subproducto":"")]); } }
  const mecs=act.map(([k])=>CAT[k].mec);
  if(!mecs.includes("regulador")&&!mecs.includes("inhibidor"))
    av.push(["bad","No hay carga activa: solo vehículos o material. No va a pasar nada."]);
  if(mecs.includes("regulador")&&!mecs.includes("andamio"))
    av.push(["","Regulador sin andamio: el cuerpo recibe la orden y no tiene material. Se frena enseguida."]);
  if(G.via==="oral"&&!act.some(([k])=>CAT[k].lip>.7))
    av.push(["","Vía oral sin vehículo lipofílico: el hígado va a destruir casi todo."]);
  return av;
}
export function proyectar(){
  const {ef}=componer(G.partes,G.ph,G.purificado);
  const guia=(G.usaGuia||G.via==="local"||G.via==="topica")?G.guia:null;
  const frac=reparto(ef,G.via,guia,G.usaGuia?0.9:0);
  const filas=[];
  for(const [clave,mapa] of Object.entries(frac)){
    const r=ef[clave].r, tot=Object.values(mapa).reduce((a,b)=>a+b,0);
    if(tot<0.002) continue;
    filas.push({nombre:r.n,mec:r.mec,mapa,tot});
  }
  return filas;
}
export function filaReparto(kk,fr,total){
  return `<div class="proy"><div class="t"><span>${g(kk,NOMBRE_COMP[kk])}</span>
    <b>${(fr*100).toFixed(1)}%</b></div>
    <div class="track"><i style="width:${Math.min(100,fr/total*100)}%"></i></div></div>`;
}
export function fichaRx(k){
  const r=CAT[k], afs=Object.entries(r.af).sort((a,b)=>b[1]-a[1]), cg=Object.entries(r.carga||{});
  return `<div class="det">
    <div style="color:var(--ink);margin-bottom:6px">${g(r.mec)}: ${GLOS[r.mec][1].replace(/<[^>]+>/g,"")}</div>
    ${afs.length?`<div class="kv"><span>${g("afinidad","Afinidad tisular")}</span><b></b></div>
      ${afs.map(([c,v])=>`<div style="font-size:10.5px;color:var(--dim)">${NOMBRE_COMP[c]}
        <span style="float:right;color:var(--bone)">${v.toFixed(2)}<span class="u">de 1</span></span></div>
        <div class="minib"><i style="width:${v*100}%"></i></div>`).join("")}`
      :`<div class="kv"><span>${g("afinidad","Afinidad tisular")}</span><b>ninguna, no actúa solo</b></div>`}
    <div class="kv"><span>${g("potencia","Potencia")}</span><b>${r.pot}<span class="u">índice 0–100</span></b></div>
    <div class="kv"><span>${g("vidamedia","Vida media")}</span><b>${r.vm}<span class="u">h</span> ${r.vm>48?"(muy larga)":r.vm<8?"(corta, hace pico)":""}</b></div>
    <div class="kv"><span>${g("lipofilia","Lipofilia")}</span><b>${r.lip.toFixed(2)} ${r.lip>.7?"— cruza barreras":r.lip<.2?"— necesita inyección":""}</b></div>
    <div class="kv"><span>Ventana de ${g("ph","pH")}</span><b>${r.ph[0]} – ${r.ph[1]}</b></div>
    <div class="kv"><span>${g("carga","Castiga")}</span><b>${cg.length?cg.map(([o,v])=>o+" "+v).join(" · "):"nada"}</b></div>
    <div class="kv"><span>${g("pureza","Pureza del lote")}</span><b>${purezaReal(k).toFixed(3)}${
      purezaDe(k)?' <span class="u">purificado</span>':""}</b></div>
    <div class="kv"><span>Precio</span><b>${fmt(r.precio*ESCALA_PRECIO)}<span class="u">por DP</span></b></div></div>`;
}

/* ---------- el estante: 40 reactivos que tienen que caber en un telefono ---------- */

/** Reagents currently in the glass, whatever the filter says. */
export function enVaso(){ return Object.keys(CAT).filter(k=>G.partes[k]>0); }

/** Purity as it stands today: the catalogue value, or what the chemist bought. */
export const purezaReal = k => purezaDe(k) || CAT[k].pur;

/** Does this reagent survive the search box and the system filter? */
export function pasaFiltro(k){
  const r=CAT[k], q=(G.buscar||"").toLowerCase().trim();
  if(q && !(r.n.toLowerCase().includes(q) || r.nota.toLowerCase().includes(q)
            || r.mec.includes(q))) return false;
  if(G.sistema){
    const dianas=SISTEMA[G.sistema];
    if(!dianas.some(c=>(r.af[c]||0)>0)) return false;
  }
  return true;
}

export function buscador(){
  return `<input id="rx-q" class="busca" placeholder="Buscar reactivo" value="${esc(G.buscar||"")}"
      oninput="G.buscar=this.value;renderBanco();foco()">
    <div class="chips">
      <button class="pick ${!G.sistema?'on':''}" onclick="G.sistema=null;renderBanco()">Todos</button>
      ${Object.keys(SISTEMA).map(n=>`<button class="pick ${G.sistema===n?'on':''}"
        onclick="G.sistema=G.sistema==='${esc(n)}'?null:'${esc(n)}';renderBanco()">${esc(n)}</button>`).join("")}
    </div>
    ${G.sistema?`<div class="leyenda" style="margin:0 0 8px">Solo los reactivos que llegan a
      ${esc(G.sistema.toLowerCase())}. Protectores y vehículos no tienen diana, así que no aparecen.</div>`:""}`;
}

/** One reagent row. `vaso` rows ignore the filter so nothing in the mix hides. */
export function filaRx(claves, vaso){
  if(!claves.length) return "";
  return (vaso?`<div class="fam-h vaso"><b>En el vaso</b><span>${claves.length}</span></div>`:"")
    + claves.map(k=>{const r=CAT[k], d=G.partes[k], ab=G.abierto===k;
      return `<div class="rx ${d>0?'active':''}">
        <div class="rx-n" onclick="G.abierto=G.abierto==='${k}'?null:'${k}';renderBanco()">
          <b>${r.n}</b><i><span class="mec">${r.mec}</span>${esc(r.nota)}</i></div>
        <div class="step"><button onclick="dosRx('${k}',-0.1)">−</button>
          <span>${d.toFixed(1)}</span><button onclick="dosRx('${k}',0.1)">+</button></div></div>
      ${ab?fichaRx(k):""}`}).join("");
}

export function familia(mec,titulo,para){
  const todos=enEstante().filter(k=>CAT[k].mec===mec);
  const visibles=todos.filter(k=>pasaFiltro(k) && !(G.partes[k]>0));
  const usados=todos.filter(k=>G.partes[k]>0).length;
  if(!visibles.length && !usados) return "";
  const abierta = !!G.fam[mec] || !!(G.buscar||"").trim() || !!G.sistema;
  return `<div class="fam-h ${abierta?'on':''}" onclick="G.fam['${mec}']=!G.fam['${mec}'];renderBanco()">
      <b>${titulo}</b><i>${para}</i>
      <span>${visibles.length}${usados?` · ${usados} en uso`:""}</span></div>
    ${abierta?filaRx(visibles,false):""}`;
}

/** Keep the caret in the search box across the re-render. */
export function foco(){ const e=document.querySelector("#rx-q");
  if(e){ const v=e.value; e.focus(); e.setSelectionRange(v.length,v.length); } }

/* ---------- vademecum: el catalogo de rasgos ---------- */

/** Which reagents can reach this trait, read off their affinities. */
export function alcanzan(rasgo){
  const sig=Object.entries(CAT).filter(([,r])=>r.mec===rasgo.m && (r.af[rasgo.c]||0)>0)
    .sort((a,b)=>b[1].af[rasgo.c]-a[1].af[rasgo.c]);
  const mat=Object.entries(CAT).filter(([,r])=>r.mec==="andamio" && (r.af[rasgo.c]||0)>0)
    .sort((a,b)=>b[1].af[rasgo.c]-a[1].af[rasgo.c]);
  const amp=Object.entries(CAT).filter(([,r])=>r.mec==="potenciador" && (r.af[rasgo.c]||0)>0)
    .sort((a,b)=>b[1].af[rasgo.c]-a[1].af[rasgo.c]);
  return {sig,mat,amp};
}

export function verRasgo(n){
  const r=RASGOS.find(x=>x.n===n); if(!r) return;
  const {sig,mat,amp}=alcanzan(r);
  const lista=(t,arr)=>arr.length?`<div class="kv"><span>${t}</span><b></b></div>`+
    arr.map(([k,x])=>`<div style="font-size:10.5px;color:var(--dim);padding-left:8px">${esc(x.n)}
      <span style="float:right;color:var(--bone)">${x.af[r.c].toFixed(2)}</span></div>`).join(""):"";
  const dep=(DEPENDE[r.n]||[]).map(d=>`${d.de} en etapa ${d.et} o más`);
  const par=ANTAGONISTAS.find(p=>p.includes(r.n));
  document.querySelector("#sh-t").textContent=r.n;
  document.querySelector("#sh-b").innerHTML=`
    <p style="margin:0 0 10px">${esc(r.d)}</p>
    <div class="det">
      <div class="kv"><span>Vive en</span><b>${NOMBRE_COMP[r.c]}</b></div>
      <div class="kv"><span>Se dispara con</span><b>${r.m}</b></div>
      <div class="kv"><span>Material</span><b>${r.and?"necesita andamio":"no necesita"}</b></div>
      <div class="kv"><span>Umbrales</span><b>${r.u.join(" · ")}<span class="u">UR</span></b></div>
      <div class="kv"><span>A simple vista</span><b>${r.vis>4?"nunca, solo en análisis":"desde etapa "+r.vis}</b></div>
      <div class="kv"><span>Al suspender</span><b>${r.rev?"revierte":"es permanente"}</b></div>
      ${dep.length?`<div class="kv"><span>Exige</span><b>${dep.join(", ")}</b></div>`:""}
      ${par?`<div class="kv"><span>Compite con</span><b>${par.find(x=>x!==r.n)}</b></div>`:""}
    </div>
    <div class="det" style="margin-top:8px">
      ${lista("Lo disparan",sig)}${lista("Material",mat)}${lista("Lo amplifican",amp)}
    </div>`;
  document.querySelector("#sheet").classList.add("on");
}

export function verVademecum(){
  const porSist={};
  for(const r of RASGOS){
    const sis=Object.keys(SISTEMA).find(n=>SISTEMA[n].includes(r.c))||"Otros";
    (porSist[sis]=porSist[sis]||[]).push(r);
  }
  document.querySelector("#sh-t").textContent="Vadem\u00e9cum";
  document.querySelector("#sh-b").innerHTML=
    `<p style="margin:0 0 10px">Todo lo que un cuerpo puede hacer con este catálogo.
      Tocá un rasgo para ver con qué se consigue.</p>`+
    Object.entries(porSist).map(([sis,rs])=>`
      <p class="lbl" style="margin:10px 0 4px">${esc(sis)}</p>
      ${rs.map(r=>`<div class="vd" onclick="verRasgo('${esc(r.n).replace(/'/g,"\\'")}')">
        <b>${esc(r.n)}</b><i>${esc(r.d)}</i></div>`).join("")}`).join("");
  document.querySelector("#sheet").classList.add("on");
}

/* ---------- barrido: la herramienta de laboratorio del sandbox ---------- */
const BARRIDOS = {
  dosis:{n:"Dosis por toma", u:"DP", v:[0.4,0.8,1.2,1.6,2.0,2.6,3.2,4.0]},
  tomas:{n:"Número de tomas", u:"", v:[1,2,3,4,6,8,12,16]},
  cada: {n:"Intervalo", u:"días", v:[1,2,3,4,5,6]},
  ph:   {n:"pH de la mezcla", u:"", v:[5.0,5.5,6.0,6.5,7.0,7.5,8.0,8.5]}
};
/** Run the same protocol over a range of one parameter and tabulate it. */
export function barrer(par){
  const campo=BARRIDOS[par], filas=[];
  const guia=(G.usaGuia||G.via==="local"||G.via==="topica")?G.guia:null;
  for(const v of campo.v){
    const tomas = par==="tomas"?v:G.tomas, cada = par==="cada"?v:G.cada;
    const s=nuevoSujeto("BARRIDO",30,true);
    tratar(s, G.partes, par==="ph"?v:G.ph, G.via,
      Array.from({length:tomas},(_,i)=>i*cada),
      par==="dosis"?v:G.dosis, guia, G.usaGuia?0.9:0, 30, {pureza:G.purificado});
    const et=Object.entries(s.etapas).filter(([,x])=>x>0);
    filas.push({v, et, carga:Math.max(...Object.values(s.cargaPico)),
      crisis:s.crisis.length, vivo:s.vivo});
  }
  G.barrido={par, filas}; renderBanco();
}
export function tarjetaBarrido(){
  const b=G.barrido;
  return `<div class="card"><h3>Barrido <span>una variable por vez</span></h3><div>
    <div class="leyenda" style="margin-top:0">Corre el protocolo actual variando un solo parámetro,
      sobre el sujeto patrón. Es la forma de ver una curva en vez de un punto.</div>
    <div class="chips">${Object.entries(BARRIDOS).map(([k,c])=>
      `<button class="pick ${b&&b.par===k?'on':''}" onclick="barrer('${k}')">${c.n}</button>`).join("")}</div>
    ${b?`<table class="cmp"><tr><th>${BARRIDOS[b.par].n} ${BARRIDOS[b.par].u}</th>
        <th>etapas</th><th>carga</th></tr>
      ${b.filas.map(f=>`<tr><td>${f.v}</td>
        <td>${f.et.length?f.et.map(([n,x])=>n.split(" ")[0].toLowerCase()+" "+x).join(", "):"—"}</td>
        <td class="${f.crisis?'up':''}">${f.carga.toFixed(0)}${f.vivo?"":" ✕"}</td></tr>`).join("")}
      </table>`:""}
  </div></div>`;
}

export function renderBanco(){
  const av=preAnalisis(), filas=proyectar();
  const regs=Object.entries(G.partes).filter(([k,d])=>d>0&&["regulador","inhibidor","andamio"].includes(CAT[k].mec));
  const dianas=[...new Set(regs.flatMap(([k])=>Object.keys(CAT[k].af)))];
  const act=Object.entries(G.partes).filter(([k,d])=>d>0);
  $("#s-banco").innerHTML=`
  ${G.formulas.length?`<div class="card"><h3>Fórmulas guardadas <span>${G.formulas.length}</span></h3><div>
    ${G.formulas.map((f,i)=>`<div class="frm">
      <div onclick="cargarFormula(${i})"><b>${esc(f.nombre)}</b>
        <i>${Object.entries(f.partes).filter(([,d])=>d>0).map(([k])=>CAT[k].n.split(" ")[0]).join(" + ")}
        · ${VIAS[f.via].n.toLowerCase()} · ${f.tomas}×${f.dosis.toFixed(2)} DP · ${f.fecha}</i></div>
      <button onclick="borrarFormula(${i})">✕</button></div>`).join("")}
  </div></div>`:""}

  <div class="card"><h3>Reactivos <span>${fmt(costo())}</span></h3><div>
    <button class="gh" style="margin:0 0 8px" onclick="verVademecum()">Vadem\u00e9cum \u00b7 ${RASGOS.length} rasgos y qu\u00e9 los produce</button>
    ${buscador()}
    ${filaRx(enVaso(),true)}
    ${FAMILIAS.map(([mec,titulo,para])=>familia(mec,titulo,para)).join("")}
    <div class="leyenda">Tocá el nombre para ver a qué tejidos llega, cuánto dura y qué órganos castiga.
      El orden de las familias es el orden en que se arma una fórmula.</div>
  </div></div>

  <div class="card"><h3>${g("ph","Síntesis")}</h3><div>
    <p class="lbl">pH de la mezcla <span class="val">${G.ph.toFixed(1)}</span></p>
    <input type="range" min="4" max="9.5" step="0.1" value="${G.ph}" oninput="G.ph=+this.value;renderBanco()">
    ${act.length?`<p class="lbl" style="margin-top:8px">Ventanas de estabilidad</p>
      ${act.map(([k])=>{const [lo,hi]=CAT[k].ph, L=x=>(x-4)/5.5*100;
        return `<div class="phwin"><u style="left:${L(lo)}%;width:${L(hi)-L(lo)}%"></u>
          <s style="left:${L(G.ph)}%"></s><em>${CAT[k].n} · ${lo}–${hi}</em></div>`}).join("")}`:""}
    ${av.map(([c,t])=>`<div class="warn ${c}">${glosar(t)}</div>`).join("")}
  </div></div>

  <div class="card"><h3>Administración</h3><div>
    <p class="lbl">${g("via","Vía")}</p>
    <div class="row">${Object.entries(VIAS).map(([k,v])=>
      `<button class="pick ${G.via===k?'on':''}" onclick="G.via='${k}';renderBanco()">${v.n}</button>`).join("")}</div>
    <div class="leyenda" style="margin-top:6px">${esc(EXPL_VIA[G.via])}</div>
    <p class="lbl" style="margin-top:12px">${g("guia","Guía de expresión")}
      <span class="val">${G.sandbox?"sin costo":G.usaGuia?fmt(COSTO_GUIA):"no contratada"}</span></p>
    <div class="row">
      <button class="pick ${!G.usaGuia?'on':''}" onclick="G.usaGuia=false;renderBanco()">Sin guía</button>
      <button class="pick ${G.usaGuia?'on':''}" onclick="G.usaGuia=true;G.guia=G.guia||'cartilago/distal';renderBanco()">Con guía</button></div>
    ${(G.usaGuia||G.via==="local"||G.via==="topica")?`
      <p class="lbl" style="margin-top:10px">${G.usaGuia?"Región objetivo":"Zona de aplicación"}</p>
      <select onchange="G.guia=this.value;renderBanco()" style="width:100%;padding:7px;
        background:var(--panel2);border:1px solid var(--line2);color:var(--ink);
        font-family:var(--mono);font-size:11px">
        ${(dianas.length?dianas:COMP.map(K)).map(c=>
          `<option value="${c}" ${G.guia===c?"selected":""}>${NOMBRE_COMP[c]}</option>`).join("")}
      </select>`:""}
  </div></div>

  <div class="card"><h3>${g("pauta","Pauta")}</h3><div>
    <p class="lbl">${g("dosis","Dosis por toma")} <span class="val">${G.dosis.toFixed(2)} ${g("DP","DP")}</span></p>
    <input type="range" min="0.1" max="8" step="0.05" value="${G.dosis}" oninput="G.dosis=+this.value;renderBanco()">
    <p class="lbl" style="margin-top:8px">Número de tomas <span class="val">${G.tomas}</span></p>
    <input type="range" min="1" max="16" step="1" value="${G.tomas}" oninput="G.tomas=+this.value;renderBanco()">
    <p class="lbl" style="margin-top:8px">Intervalo <span class="val">cada ${G.cada} día(s)</span></p>
    <input type="range" min="1" max="6" step="1" value="${G.cada}" oninput="G.cada=+this.value;renderBanco()">
    <div class="leyenda">Última toma el día ${(G.tomas-1)*G.cada}. La misma cantidad repartida en más
      tomas da casi el mismo ${g("UR","crecimiento")} con bastante menos ${g("carga","carga")}.</div>
  </div></div>

  <div class="card"><h3>${g("proyeccion","Dosimetría")} <span>adónde va a parar</span></h3><div>
    ${filas.length?filas.map(f=>{const ent=Object.entries(f.mapa).sort((a,b)=>b[1]-a[1]);
      return `<div style="margin-bottom:11px"><div style="font-size:11.5px;color:var(--ink)">
        ${esc(f.nombre)}<span class="mec" style="margin-left:4px">${f.mec}</span></div>
        ${ent.map(([kk,fr])=>filaReparto(kk,fr,f.tot)).join("")}</div>`}).join("")
      :`<div style="color:var(--faint);font-size:11.5px">No llega carga activa a ningún tejido.</div>`}
    <div class="leyenda">Qué fracción de la dosis de cada reactivo termina en cada tejido.<br><br>
      <b style="color:var(--bone)">crecimiento pedido (UR) ≈ fracción × potencia × dosis × vida media ÷ 16,6 × tomas</b><br>
      Comparalo con los umbrales del expediente, que están en la misma unidad.</div>
  </div></div>

  ${G.sandbox?tarjetaBarrido():""}

  <div class="card"><h3>Probar</h3><div>
    <button class="go seco" onclick="ejecutar(true)" ${costoSeco()>G.caja?"disabled":""}>
      Ensayo en tejido · ${fmt(costoSeco())} · ${DIAS_SECO} días</button>
    <div class="leyenda" style="margin:7px 0 12px">${tiene("cultivos")&&G.sujetoSel
      ? "Con el técnico de cultivos, el ensayo corre sobre tejido de "+G.sujetoSel+
        ", así que predice mucho mejor lo que va a pasar. "
      : ""}${g("seco","Cultivo de tejido")}: te da la corrida
      completa sin gastar un sujeto. No muestra síntomas y usa tejido estándar, así que el sujeto real
      se va a desviar. Probá acá todas las veces que quieras.</div>
    <button class="go" onclick="ejecutar(false)"
      ${(!G.sandbox&&(costo()>G.caja||!G.sujetoSel))?"disabled":""}>
      ${G.sandbox?"Correr sobre "+(G.sujetoSel||"el sujeto patrón")
        :!G.sujetoSel?"Elegí un sujeto en la pestaña Sujetos"
        :costo()>G.caja?"Caja insuficiente":"Aplicar en "+G.sujetoSel+" · "+fmt(costo())+" · 30 días"}</button>
    <button class="gh" onclick="guardarFormula()">Guardar esta fórmula</button>
  </div></div>`;
  hud(); renderFija();
}
export function dosRx(k,v){ G.partes[k]=Math.max(0,Math.min(3,Math.round((G.partes[k]+v)*10)/10)); guardar(); renderBanco(); }
