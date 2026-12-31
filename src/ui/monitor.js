/**
 * The monitor: thirty days of the subject's state, scrubbable, with the body
 * map as its main view.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

const $$ = q => document.querySelector(q);
let reloj = null;

/** What happened comes first; what it means part by part comes after. */
const TABS = [["reg","Registro"],["cue","Cuerpo"],["pro","Medidas"],
              ["cua","Capacidades"],["vit","Órganos"],["cmp","Sustancias"]];
/** A dish is one part with no body around it: no whole-body reading, and no
 *  organs unless there are organ modules. */
const tabsDe = s => TABS.filter(([k])=>
  !(s.cultivo && (k==="cua" || (k==="vit" && !s.chip))));

export function tabPropiedades(s,h){
  const mias=buscadas(s,piezaVista()), D=h.detalle||{};
  const claves=Object.keys(D).filter(k=>mias.has(slotDe(k)) && Math.abs(D[k].pide===undefined?D[k].senal:D[k].pide)>=1)
    // what is being held back comes first: it is what the reader came for
    .sort((a,b)=>(D[b].tope?1:0)-(D[a].tope?1:0) || (b.endsWith("|tamano")?1:0)-(a.endsWith("|tamano")?1:0) || Math.abs(D[b].senal)-Math.abs(D[a].senal));
  const otras=clavesOtras(s,h);
  // the free lab also audits the parts nobody is looking at
  const raras=G.sandbox?Object.keys(D).map(k=>balance(k,D[k],h.etapa[k]||0)).filter(b=>b&&!b.cierra&&!mias.has(b.id)):[];
  return `${raras.length?`<div class="warn bad" style="margin-bottom:10px"><b>Esto no cierra</b> en ${
      raras.slice(0,4).map(b=>esc(nomCorto(b.id))+" "+nomProp(b.prop)).join(", ")}: es una falla del software.</div>`:""}
  ${claves.length?claves.map(k=>{ const b=balance(k,D[k],h.etapa[k]||0);
      return b ? tarjetaBalance(b) : `<div class="card"><h3>${esc(cortoSlot(slotDe(k)))} · ${nomProp(propDe(k))}
        <span>${pct(propDe(k),h.etapa[k]||0)}</span></h3><div>${kv(`Señal útil`,`${ur(Math.abs(D[k].senal))}`)}
        <div class="leyenda">Esta prueba es anterior a que el informe guardara el andamio.</div></div></div>`; }).join("")
    :`<div class="card"><h3>Medidas</h3><div><div class="nada">Todavía no le llegó señal a la pieza.</div></div></div>`}
  ${s.cultivo?"":`<div class="card"><h3>Otras piezas alcanzadas <span>${otras.length} · en UR</span></h3><div>
    ${otras.length?filasOtras(h,agrupadas(h,otras).slice(0,6),true):`<div class="nada">Ninguna de forma medible.</div>`}
    ${otras.length>6?`<button class="gh" onclick="verAlcance()">Ver las ${otras.length}, una por una</button>`:""}
    <div class="leyenda">Tocá una para ver qué reactivo fue y por qué llegó ahí.</div>
  </div></div>`}`;
}

export function tabCualidades(s,h){
  const falso={etapa:h.etapa};
  const c=cualidades(falso);
  return `<div class="card"><h3>Cuerpo entero <span>${uDia(s)} ${h.dia}</span></h3><div>
    ${CUALIDADES.map(q=>{const v=c[q.k];
      const ancho=Math.min(100,Math.abs(v)/4*100);
      return `<div style="margin-bottom:11px">
        <div class="kv"><span>${esc(q.n)}</span>
          <b class="${q.k==='notoriedad'?(v>1.2?'baja':''):(v>0.3?'sube':v<-0.3?'baja':'')}">
            ${q.k==='notoriedad'?v:(v>0?"+":"")+v} · ${leer(q.k,v)}</b></div>
        <div class="bar2"><s></s><i class="${v<0?'baja':'sube'}"
          style="width:${ancho/2}%;${v<0?"right:50%":"left:50%"}"></i></div>
        <div class="leyenda" style="margin:2px 0 0">${esc(q.d)}</div></div>`}).join("")}
    <div class="leyenda">Ninguna de estas se puede tocar directamente. Salen de lo que les hiciste
      a las piezas, que es la única forma honesta de medirlo.</div>
  </div></div>`;
}

export function tabVitales(s,h,p){
  return `<div class="card"><h3>Carga por órgano <span>UTX</span></h3><div>
    ${ORGANOS.map(o=>{const v=h.carga[o], r=s.reserva[o], pct=Math.min(100,v/r*100);
      const d=p?v-p.carga[o]:0;
      return `<div style="margin-bottom:9px">
        <div class="kv"><span>${NOMBRE_ORG[o]}${h.crisis.includes(o)?' <b style="color:var(--blood)">CRISIS</b>':""}</span>
          <b>${v.toFixed(0)} <span class="u">de ${r.toFixed(0)}</span>
          ${Math.abs(d)>=0.5?`<span class="${d>0?'baja':'sube'}">${d>0?"+":""}${d.toFixed(0)}</span>`:""}</b></div>
        ${(h.red||{})[o]>=0.01?`<div class="leyenda" style="margin:0">El protector le saca ${Math.round(h.red[o]*100)}% de la carga.</div>`:""}
        <div class="bar"><i class="${pct>85?'max':pct>60?'hi':''}" style="width:${pct}%"></i></div></div>`}).join("")}
    <div class="leyenda">Cuando la carga pasa la reserva hay crisis. Dos crisis y el sujeto no vuelve.</div>
  </div></div>
  <div class="card"><h3>Entró y salió hoy <span>UTX</span></h3><div>
    ${ORGANOS.map(o=>`<div class="kv"><span>${NOMBRE_ORG[o]}</span>
      <b><span class="baja">+${(h.sumado[o]||0).toFixed(1)}</span> /
         <span class="sube">−${(h.recuperado[o]||0).toFixed(1)}</span></b></div>`).join("")}
    <div class="leyenda">Lo que el protocolo sumó y lo que el cuerpo alcanzó a eliminar.</div>
  </div></div>`;
}

export function tabCompuesto(s,h){
  return `<div class="card"><h3>Qué hay circulando <span>${uDia(s)} ${h.dia}</span></h3><div>
    ${h.rx.length?h.rx.map(k=>`<div class="kv" onclick="verRx('${k}')"><span>${CAT[k]?CAT[k].n:k}</span>
      <b>${CAT[k]&&CAT[k].ejes?CAT[k].ejes.map(([p,d])=>(d>0?"↑":"↓")+nomProp(p)).join(" "):CAT[k]?CAT[k].mec:""}</b></div>`).join("")
    :`<div class="empty" style="padding:12px">Nada por encima del umbral de detección.</div>`}
    <p class="lbl" style="margin-top:10px">Piezas alcanzadas hoy</p>
    ${h.slots.length?`<div class="chips">${h.slots.map(id=>
      `<button class="pick" onclick="verPieza('${id}')">${esc(cortoSlot(id))}</button>`).join("")}</div>`
    :`<div class="empty" style="padding:8px">Ninguna.</div>`}
  </div></div>`;
}

/* ---------- registro ---------- */
const RUBRO = {inicio:"Inicio", dosis:"Dosis", sintoma:"Síntoma", vis:"Cambio", rasgo:"Cambio",
               hallazgo:"Aviso", sintesis:"Mezcla", crisis:"Crisis", muerte:"Muerte",
               decision:"Decisión", colateral:"Colateral", final:"Final"};

const porDia = (s, lineas) => {
  const dias=new Map();
  for(const l of lineas){ if(!dias.has(l.d)) dias.set(l.d,[]); dias.get(l.d).push(l); }
  return [...dias.entries()].map(([d,ls])=>`<div class="rg">
      <div class="rg-d">${uDia(s)}<b>${d}</b></div>
      <div class="rg-l">${ls.map(l=>`<div class="rg-i r-${l.tipo}">
        <span class="rg-t">${RUBRO[l.tipo]||"Nota"}</span>${esc(l.t)}</div>`).join("")}</div>
    </div>`).join("");
};
const piezaVista = () => { const c=corridaVista();
  return c ? c.pieza : (G.historial[G.verHist]||{}).pieza || (G.sujeto||{}).cultivo; };

/** The notebook: who measured, one row per cycle, and the physiologist's note. */
const hojaRegistro = s => {
  const fin=!corridaVista(), u=uDia(s), mayusU=u[0].toUpperCase()+u.slice(1);
  const filas=bitacora(s, piezaVista(), fin, !!s.anota).map(e=>`<div class="bit${e.tipo==="final"?" fin":""}">
    <span>${e.tipo==="final"?"":mayusU+" "+e.d+":"}</span><div>${e.t.map(t=>`<p>${esc(t)}</p>`).join("")}</div></div>`).join("")
    || `<div class="bit"><span></span><div><p>Todavía sin cambios.</p></div></div>`;
  const nota = fin && veLimites() ? notaClinica(s, piezaVista()) : [];
  const firma = quien("fisiologo");
  return `<div class="leyenda" style="margin-top:0">Anota: ${s.anota?esc(s.anota):"vos"}.</div>${filas}
    ${nota.length?`<div class="nota"><b>Nota de ${firma?esc(firma.nombre):"la fisióloga"}</b>
      ${nota.map(t=>`<p>${esc(t)}</p>`).join("")}</div>`:""}`;
};

/** The notebook first; every entry the engine wrote is one tap behind it. */
export function tabRegistro(s){
  const f=formulaVista();
  return `<div class="card registro"><h3>Registro <span>${corridaVista()?"en curso":"completo"}</span></h3><div>
    ${hojaRegistro(s)}
    <button class="gh" onclick="verTodo()">Ver cada detalle</button>
  </div></div>
  ${f?`<div class="card"><h3>Fórmula usada</h3><div>
    <div class="leyenda" style="margin-top:0">${resumenFormula(f)}</div>
    <div class="par"><button class="gh" onclick="pedirNombre(formulaVista())">Guardar fórmula</button>
      <button class="gh" onclick="ponerFormula(formulaVista())">Llevar a la Mesa</button></div>
  </div></div>`:""}`;
}
export function verTodo(){
  const s=G.sujeto, falta=(s.log||[]).filter(l=>l.falta);
  const resto=(s.log||[]).filter(l=>!l.falta);
  if(falta.length) resto.push({d:falta[0].d, tipo:"hallazgo", t:"Sin material para crecer: "+
    [...new Set(falta.map(l=>nomCorto(l.falta)))].join(", ").replace(/\.$/,"")+"."});
  abrirHoja("Cada detalle", porDia(s, resto.sort((a,b)=>a.d-b.d)) || "Sin novedades.");
}

/* ---------- la pantalla ---------- */
export function renderInf(){
  const s=G.sujeto;
  if(!s||!s.historia||!s.historia.length){
    $$("#s-inf").innerHTML=`<div class="empty">No hay ninguna prueba abierta.</div>
      <button class="gh" onclick="ir('s-pruebas')">Ver las pruebas</button>`;
    return;
  }
  const H=s.historia, ult=H.length-1, cv=corridaVista(), T=tabsDe(s);
  if(G.dia===undefined||G.dia>ult) G.dia=ult;
  if(!T.some(([k])=>k===G.tab)) G.tab="reg";
  const pieza = piezaVista();
  $$("#s-inf").innerHTML=`
    ${cv?tarjetaEventoDe(cv):""}
    ${conmutador()}
    <div class="card ${s.cultivo?"cultivo":""}"><h3>${s.cultivo?"Cultivo":esc(s.cod)}${pieza?" · "+esc(cortoSlot(pieza)):""}
      <span>${estadoInf(s,cv)}</span></h3><div>
      ${avisoCultivo(s)}
      ${solapas(T,G.tab,"G.tab='$k';renderInf()",T.length===4?2:3)}
      <div class="scrub" ${G.tab==="reg"?"hidden":""}>
        <button onclick="irDia(G.dia-1)" aria-label="Día anterior">◀</button>
        <div class="sd"><b></b><input type="range" min="0" max="${Math.max(1,ult)}" value="${G.dia}"
          ${ult?"":"disabled"} oninput="irDia(+this.value)"></div>
        <button onclick="irDia(G.dia+1)" aria-label="Día siguiente">▶</button>
        <button onclick="auto()" aria-label="Reproducir">${reloj?"❚❚":"▶▶"}</button>
      </div>
    </div></div>
    ${!cv&&G.tab==="reg"?dictamen():""}
    <div id="monitor"></div>
    ${corridaVista()?`<button class="go cortar" onclick="pedirSuspender(corridaVista().id)">Suspender acá</button>`:""}
    <button class="gh copiar" onclick="copiarEnsayo(this)">Copiar todo el ensayo</button>`;
  pintar();
}
/** Every test in flight, one tap away from the one being read. */
export function conmutador(){
  const cv=corridaVista();
  if(!G.corridas.length || (G.corridas.length===1 && cv)) return "";
  return `<div class="conmuta">${G.corridas.map(c=>`<button class="pick ${c===cv?"on":""}"
    onclick="verRun(${c.id});renderInf()"><b>${esc(nombrePrueba(c))}</b>
    <i>${c.evento?"hay que decidir":unidad(c)+" "+ultimoDia(c)}</i></button>`).join("")}</div>`;
}
function estadoInf(s,cv){
  if(cv) return cv.evento ? "detenida" : "en curso";
  if(!s.vivo) return "murió";
  if(!G.res||!G.res.length) return "terminada";
  return G.res.every(r=>r[0]) ? "cumple" : "no cumple";
}
/** Moves the day without touching the slider: replacing the input under a
 *  finger ends the drag. */
export function irDia(n){
  if(!G.sujeto || !G.sujeto.historia.length) return;
  const ult=G.sujeto.historia.length-1;
  G.dia=Math.max(0,Math.min(ult,n));
  if(G.dia>=ult && reloj){ clearInterval(reloj); reloj=null; return renderInf(); }
  pintar();
}
export function auto(){
  if(reloj){ clearInterval(reloj); reloj=null; renderInf(); return; }
  if(G.dia>=G.sujeto.historia.length-1) G.dia=0;
  reloj=setInterval(()=>{
    if(G.app!=="s-inf" || !G.sujeto || !G.sujeto.historia.length){ clearInterval(reloj); reloj=null; return; }
    irDia(G.dia+1);
  },900);
  renderInf();
}
export function pintar(){
  const s=G.sujeto, H=s.historia, h=H[G.dia], p=G.dia>0?H[G.dia-1]:null, ult=H.length-1;
  const f={cue:tabCuerpo, pro:tabPropiedades, cua:tabCualidades,
           vit:tabVitales, cmp:tabCompuesto, reg:tabRegistro}[G.tab];
  $$("#monitor").innerHTML=f(s,h,p);
  const sc=$$("#s-inf .scrub"), b=sc.querySelectorAll("button"), r=sc.querySelector("input");
  sc.querySelector("b").innerHTML=`${uDia(s)} ${h.dia} <span class="u">de ${H[ult].dia}</span>`;
  b[0].disabled=G.dia<=0; b[1].disabled=G.dia>=ult; b[2].disabled=ult<1;
  if(+r.value!==G.dia) r.value=G.dia;
}

/** One line in the report; the whole explanation is a tap away. */
export function avisoCultivo(s){
  if(!s.cultivo) return "";
  return `<div class="leyenda aviso-c">Solo tejido de ${esc(nomPieza(s.cultivo))}${
    s.chip?", con chip de órganos":", sin órganos"}. <span class="g" onclick="verCultivo(${s.chip?1:0})">Qué mide un cultivo</span></div>`;
}
export function verCultivo(chip){
  abrirHoja("Ensayo en cultivo", `<p style="margin:0 0 8px">El biorreactor corre <b>acelerado</b>:
    hace ${CICLOS_DIA} <b>ciclos</b> por cada día de calendario, así que los ${duracion()} ciclos pasan
    en ${DIAS_SECO} días. Un ciclo no es un día: es lo que el plato envejece en poco más de una hora
    y media.</p>
    <p style="margin:0">En el plato hay una sola pieza${chip?" y un chip que estima la carga de los órganos"
      :" y ningún órgano"}. No te puede decir qué le hace la dosis al resto del cuerpo${chip?"":
      " ni cuánto le cuesta a los órganos: eso se averigua en una persona, o contratando un técnico de cultivos"}.</p>`);
}

export function tarjetaEventoDe(c){
  const e=c.evento; if(!e) return "";
  return `<div class="card ev ${e.grave?'grave':''}"><h3>Hay que decidir
    <span>${esc(c.s.cod)} · día ${c.dia}</span></h3><div>
    <p style="margin:0 0 10px;font-size:12.5px"><b>${esc(e.t)}.</b> ${esc(e.d)}</p>
    ${e.op.map(o=>`<button class="go ${o.k==="seguir"?"seco":""}"
      onclick="decidir('${o.k}',${c.id})" ${o.costo&&o.costo>G.caja?"disabled":""}>
      ${esc(o.t)}${o.costo?" · "+fmt(o.costo):""}</button>
      <div class="leyenda" style="margin:2px 0 9px">${esc(o.sub||"")}</div>`).join("")}
  </div></div>`;
}

/** The verdict against the contract the test was launched under. */
export function dictamen(){
  const s=G.sujeto, CT=G.resContrato;
  // a contract is settled once: an old report cannot collect it again
  const abierto = CT && G.activo && G.activo.cod===CT.cod;
  if(!s.vivo) return `<div class="card"><h3>Resultado</h3><div>
    <div class="stamp">El sujeto murió</div>
    <p style="font-size:12px;color:var(--dim);margin:8px 0 0">No hay nada que entregar.</p>
    ${abierto?`<div class="par"><button class="gh" onclick="reintentar()">Volver a intentar</button>
      <button class="gh" onclick="perderContrato()">Abandonar el encargo</button></div>`:""}
  </div></div>`;
  if(!G.res||!G.res.length) return "";
  const ok=G.res.every(r=>r[0]);
  return `<div class="card"><h3>Resultado <span>${CT?CT.cod:""}</span></h3><div>
    ${G.res.map(([v,t])=>`<div class="cl-r ${v?'ok':'no'}">
      <span>${v?"✔":"✕"}</span><span>${esc(t)}</span></div>`).join("")}
    <div class="stamp ${ok?"ok":""}">${ok?"Cumple":"No cumple"}</div>
    ${!abierto?`<div class="leyenda" style="margin-top:8px">Este encargo ya se cerró.</div>`
      :ok?`<button class="go" style="margin-top:10px" onclick="entregar()">Entregar y cobrar ${fmt(CT.pago)}</button>`
      :`${CT.pagaFallo?`<button class="go" style="margin-top:10px" onclick="cobrarDatos()">Vender el informe ·
           ${fmt(Math.round(CT.pago*0.35/5000)*5000)}</button>`:""}
        <div class="par"><button class="gh" onclick="reintentar()">Volver a intentar</button>
        <button class="gh" onclick="perderContrato()">Abandonar el encargo</button></div>`}
  </div></div>`;
}
export const barrita = (v,max,col) =>
  `<div class="bar"><i style="width:${Math.min(100,v/max*100)}%;${col?`background:${col}`:""}"></i></div>`;
