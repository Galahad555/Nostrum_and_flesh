/**
 * The monitor: thirty days of the subject's state, scrubbable, with the body
 * map as its main view.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

const $$ = q => document.querySelector(q);
let reloj = null;

const TABS = [["cue","Cuerpo"],["pro","Medidas"],["cua","Lectura"],
              ["vit","Órganos"],["cmp","Mezcla"],["reg","Registro"]];
/** A dish with no organ modules has nothing to show on the organ tab. */
const tabsDe = s => TABS.filter(([k])=>!(k==="vit" && s.cultivo && !s.chip));

/** Where each part sits on the figure. Systemic parts are listed below it. */
const MAPA = {
 "craneo":[94,8,32,24,10], "oreja:i":[83,16,9,15,4], "oreja:d":[128,16,9,15,4],
 "ojo:i":[99,22,8,6,2], "ojo:d":[113,22,8,6,2], "nariz":[105,31,10,10,3],
 "mandibula":[96,43,28,11,4], "lengua":[104,56,12,6,3],
 "cuello":[101,63,18,10,3], "torax":[84,75,52,44,8], "columna":[105,75,10,62,4],
 "abdomen":[88,121,44,28,7],
 "brazo:i":[62,79,18,38,8], "brazo:d":[140,79,18,38,8],
 "antebrazo:i":[64,119,14,34,6], "antebrazo:d":[142,119,14,34,6],
 "mano:i":[61,155,20,16,6], "mano:d":[139,155,20,16,6],
 "dedosmano:i":[61,173,20,12,4], "dedosmano:d":[139,173,20,12,4],
 "muslo:i":[87,153,21,44,8], "muslo:d":[112,153,21,44,8],
 "pantorrilla:i":[89,199,17,42,7], "pantorrilla:d":[114,199,17,42,7],
 "pie:i":[85,243,21,14,5], "pie:d":[114,243,21,14,5],
 "dedospie:i":[85,259,21,9,3], "dedospie:d":[114,259,21,9,3]
};

/** The strongest deviation on a part, which is what the map colours by. */
function picoSlot(h, id){
  let m=0;
  for(const pr of PROPIEDADES){
    const v=(h.etapa||{})[id+"|"+pr.k]||0;
    if(Math.abs(v)>Math.abs(m)) m=v;
  }
  return m;
}
const colorEtapa = v => v===0 ? "#d9d4c4"
  : v>0 ? `rgba(31,111,74,${(0.18+Math.abs(v)*0.2).toFixed(2)})`
        : `rgba(179,38,30,${(0.18+Math.abs(v)*0.2).toFixed(2)})`;

export function mapa(h){
  const cuerpo = Object.entries(MAPA).map(([id,[x,y,w,ht,r]])=>{
    const v=picoSlot(h,id);
    return `<g style="cursor:pointer" onclick="verPieza('${id}')">
      <title>${nombreSlot(id)}${v?" · "+(v>0?"+":"")+v:""}</title>
      <rect x="${x}" y="${y}" width="${w}" height="${ht}" rx="${r}"
        fill="${colorEtapa(v)}" stroke="#2b2f3a" stroke-width="1"/></g>`;
  }).join("");
  const sis = SLOTS.filter(s=>PIEZA[s.k].sis).map(s=>{
    const v=picoSlot(h,s.id);
    return `<button class="sisb" style="background:${colorEtapa(v)}" onclick="verPieza('${s.id}')">
      ${esc(cortoSlot(s.id))}${v?`<b>${v>0?"+":""}${v}</b>`:""}</button>`;
  }).join("");
  return `<svg viewBox="0 0 220 272" style="width:100%;max-width:210px;display:block;margin:0 auto">
      ${cuerpo}</svg>
    <p class="lbl" style="margin:10px 0 4px">Sistémico</p>
    <div class="sisrow">${sis}</div>`;
}

/* ---------- pestañas ---------- */
/** A dish counts cycles; a person counts days. */
export const uDia = s => (s&&s.cultivo) ? "ciclo" : "día";

export function tabCuerpo(s,h){
  const des=Object.entries(h.etapa||{}).filter(([,v])=>v!==0);
  return `<div class="card"><h3>Mapa corporal <span>${uDia(s)} ${h.dia}</span></h3><div>
    ${mapa(h)}
    <div class="leyenda">${s.cultivo
      ? "El resto del cuerpo aparece en cero porque no estaba en el plato, no porque no le pase nada."
      : "Verde es por encima de lo normal, rojo por debajo."} Tocá una pieza para ver sus
      propiedades y con qué se mueven.</div>
  </div></div>
  <div class="card"><h3>Qué cambió <span>${des.length}</span></h3><div>
    ${des.length?des.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).map(([k,v])=>{
      const [id,prop]=k.split("|");
      const vis=Math.abs(v)>=visibleDesde(id,prop);
      return `<div class="kv"><span>${esc(nombreSlot(id))} · ${PROP[prop].n.toLowerCase()}</span>
        <b class="${v>0?'sube':'baja'}">${v>0?"+":""}${v}${vis?' <span class="u">se ve</span>':""}</b></div>`;
    }).join("")
    :`<div class="empty" style="padding:12px">Todavía no se movió nada.</div>`}
  </div></div>`;
}

export function tabPropiedades(s,h,p){
  const des=Object.entries(h.etapa||{}).filter(([,v])=>v!==0);
  if(!des.length) return `<div class="card"><h3>Propiedades</h3><div>
    <div class="empty" style="padding:14px">Nada medible todavía.</div></div></div>`;
  return `<div class="card"><h3>Lecturas <span>100 = sin tratar</span></h3><div>
    <table class="izq"><tr><th>Pieza</th><th>Propiedad</th><th>Etapa</th><th>Medida</th></tr>
    ${des.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).map(([k,v])=>{
      const [id,prop]=k.split("|");
      const ant=p?((p.etapa||{})[k]||0):0;
      return `<tr><td>${esc(cortoSlot(id))}</td><td>${PROP[prop].n.toLowerCase()}</td>
        <td class="${v>0?'sube':'baja'}">${v>0?"+":""}${v}${v!==ant?" ●":""}</td>
        <td>${medida(prop,v).toFixed(0)}<span class="u">${PROP[prop].u}</span></td></tr>`;
    }).join("")}</table>
    <div class="leyenda">El punto marca lo que se movió hoy. La medida es el índice clínico:
      100 es lo que tenía antes de empezar.</div>
  </div></div>
  <div class="card"><h3>Señal acumulada <span>UR, con signo</span></h3><div>
    ${des.map(([k])=>{const d=(h.detalle||{})[k]; if(!d) return "";
      const [id,prop]=k.split("|");
      return `<div class="kv"><span>${esc(cortoSlot(id))} · ${PROP[prop].n.toLowerCase()}</span>
        <b>${d.senal>0?"+":""}${d.senal.toFixed(0)}${d.tope?' <span class="u">'+
        (d.tope==="riego"?"frenado por riego":"frenado por hueso")+'</span>':""}</b></div>`;
    }).join("")}
    <div class="leyenda">Positivo empuja hacia arriba, negativo hacia abajo. Bajar una propiedad
      cuesta menos señal que subirla: deshacer siempre es más rápido.</div>
  </div></div>`;
}

export function tabCualidades(s,h){
  const falso={etapa:h.etapa};
  const c=cualidades(falso);
  return `<div class="card"><h3>Lectura de cuerpo entero <span>${uDia(s)} ${h.dia}</span></h3><div>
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
  return `<div class="card"><h3>Carga orgánica <span>en UTX · reserva propia</span></h3><div>
    ${ORGANOS.map(o=>{const v=h.carga[o], r=s.reserva[o], pct=Math.min(100,v/r*100);
      const d=p?v-p.carga[o]:0;
      return `<div style="margin-bottom:9px">
        <div class="kv"><span>${NOMBRE_ORG[o]}${h.crisis.includes(o)?' <b style="color:var(--blood)">CRISIS</b>':""}</span>
          <b>${v.toFixed(0)} <s style="color:var(--faint)">de ${r.toFixed(0)}</s>
          ${d?`<span class="${d>0?'baja':'sube'}">${d>0?"+":""}${d.toFixed(0)}</span>`:""}</b></div>
        <div class="bar"><i class="${pct>85?'max':pct>60?'hi':''}" style="width:${pct}%"></i></div></div>`}).join("")}
    ${h.prot>0.5?`<div class="kv"><span>Protector circulante</span><b>${h.prot.toFixed(0)}</b></div>`:""}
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
    ${h.rx.length?h.rx.map(k=>`<div class="kv"><span>${CAT[k]?CAT[k].n:k}</span>
      <b>${CAT[k]&&CAT[k].ejes?CAT[k].ejes.map(([p,d])=>(d>0?"↑":"↓")+PROP[p].n.toLowerCase()).join(" "):CAT[k]?CAT[k].mec:""}</b></div>`).join("")
    :`<div class="empty" style="padding:12px">Nada por encima del umbral de detección.</div>`}
    <p class="lbl" style="margin-top:10px">Piezas alcanzadas hoy</p>
    ${h.slots.length?`<div class="chips">${h.slots.map(id=>
      `<button class="pick" onclick="verPieza('${id}')">${esc(cortoSlot(id))}</button>`).join("")}</div>`
    :`<div class="empty" style="padding:8px">Ninguna.</div>`}
  </div></div>`;
}

export function tabRegistro(s,h){
  const hasta=(s.log||[]).filter(l=>l.d<=h.dia);
  return `<div class="card"><h3>Registro <span>hasta el ${uDia(s)} ${h.dia}</span></h3><div>
    ${hasta.length?hasta.slice().reverse().map(l=>`<div class="l-${l.tipo}">
      <span class="d">${uDia(s)} ${l.d}</span><span class="t">${esc(l.t)}</span></div>`).join("")
    :`<div class="empty" style="padding:12px">Sin novedades.</div>`}
  </div></div>`;
}

/* ---------- la pantalla ---------- */
export function renderInf(){
  if(!G.log||!G.sujeto||!G.sujeto.historia.length){
    $$("#s-inf").innerHTML=`<div class="empty">Sin informe.<br>Ejecutá un protocolo en el banco.</div>`;
    return;
  }
  const s=G.sujeto, H=s.historia, ult=H.length-1;
  if(G.dia===undefined||G.dia>ult) G.dia=0;
  $$("#s-inf").innerHTML=`
    ${avisoCultivo(s)}
    ${tarjetaEvento()}
    <div class="card"><h3>Monitor <span>${s.origen==="cultivo"?"cultivo de tejido":s.cod+" · "+s.edad+" años"}</span></h3><div>
      <div class="scrub">
        <button onclick="irDia(G.dia-1)" ${G.dia<=0?"disabled":""}>◀</button>
        <div class="sd"><b>${uDia(s)} ${H[G.dia].dia}</b><s>de ${H[ult].dia}</s></div>
        <button onclick="irDia(G.dia+1)" ${G.dia>=ult?"disabled":""}>▶</button>
        <button onclick="auto()">${reloj?"❚❚":"▶▶"}</button>
      </div>
      <input type="range" min="0" max="${ult}" value="${G.dia}" oninput="irDia(+this.value)">
      <div class="rowtab">${tabsDe(s).map(([k,n])=>
        `<button class="tb ${G.tab===k?'on':''}" onclick="G.tab='${k}';pintar()">${n}</button>`).join("")}</div>
    </div></div>
    <div id="monitor"></div><div id="post"></div>`;
  pintar();
}
export function irDia(n){
  if(!G.sujeto || !G.sujeto.historia.length) return;
  const ult=G.sujeto.historia.length-1;
  G.dia=Math.max(0,Math.min(ult,n));
  if(G.dia>=ult){ clearInterval(reloj); reloj=null; }
  renderInf();
}
export function auto(){
  if(reloj){ clearInterval(reloj); reloj=null; renderInf(); return; }
  reloj=setInterval(()=>{
    if(!G.sujeto || !G.sujeto.historia.length){ clearInterval(reloj); reloj=null; return; }
    const ult=G.sujeto.historia.length-1;
    if(G.dia>=ult){ clearInterval(reloj); reloj=null; renderInf(); return; }
    G.dia++; renderInf();
  },1400);
  renderInf();
}
export function pintar(){
  const s=G.sujeto, H=s.historia, h=H[G.dia], p=G.dia>0?H[G.dia-1]:null, ult=H.length-1;
  if(!tabsDe(s).some(([k])=>k===G.tab)) G.tab="cue";
  const f={cue:tabCuerpo, pro:tabPropiedades, cua:tabCualidades,
           vit:tabVitales, cmp:tabCompuesto, reg:tabRegistro}[G.tab]||tabCuerpo;
  $$("#monitor").innerHTML=f(s,h,p);
  const tabs=tabsDe(s);
  document.querySelectorAll("#s-inf .tb").forEach((b,i)=>
    b.classList.toggle("on", tabs[i][0]===G.tab));
  const cv = corridaVista();
  $$("#post").innerHTML = cv && cv.evento
    ? `<div class="leyenda">El tratamiento está detenido en el día ${cv.dia}.
        Resolvé la tarjeta de arriba para que siga.</div>`
    : cv
    ? `<div class="leyenda">Esta corrida sigue. Va por el ${uDia(s)} ${Math.floor(cv.opc.estado.hora/24)}
        de ${cv.total}: dejá pasar los días desde Inicio o desde Corridas.</div>`
    : G.dia>=ult ? dictamen()
    : `<button class="gh" onclick="irDia(${ult})">Saltar al final y ver el dictamen</button>`;
}

/** Says plainly what a culture run is, and what it is not. */
export function avisoCultivo(s){
  if(!s.cultivo) return "";
  return `<div class="card cultivo"><h3>Ensayo en cultivo <span>${DIAS_SECO} días de calendario</span></h3><div>
    <p style="margin:0 0 8px;font-size:12.5px">El biorreactor corre <b>acelerado</b>: hace
    ${CICLOS_DIA} <b>ciclos</b> por cada día de calendario, así que los ${duracion()} ciclos de tejido
    que ves acá pasan en ${DIAS_SECO} días. Un ciclo no es un día: es lo que el plato envejece
    en poco más de una hora y media. Por eso sale casi nada y lo podés repetir todas las veces
    que quieras.</p>
    <div class="kv"><span>En el plato hay</span><b>${esc(nombreSlot(s.cultivo))}, y nada más</b></div>
    <div class="kv"><span>Órganos</span><b>${s.chip
      ? "chip perfundido: la carga es una estimación"
      : "ninguno — un plato no tiene hígado"}</b></div>
    <div class="leyenda">Lo que no está en el plato, el ensayo no lo puede ver: ni lo que la dosis
      le hace al resto del cuerpo${s.chip?"":", ni lo que le cuesta a los órganos"}. Eso se averigua
      en una persona${s.chip?"":", o contratando un técnico de cultivos"}.</div>
  </div></div>`;
}

export const tarjetaEvento = () => { const c=corridaVista(); return c?tarjetaEventoDe(c):""; };
export function tarjetaEventoDe(c){
  const e=c.evento; if(!e) return "";
  return `<div class="card ev ${e.grave?'grave':''}"><h3>${esc(e.t)}
    <span>${esc(c.s.cod)} · día ${c.dia}</span></h3><div>
    <p style="margin:0 0 10px;font-size:12.5px">${esc(e.d)}</p>
    ${e.op.map(o=>`<button class="go ${o.k==="seguir"?"seco":""}" style="margin-bottom:6px"
      onclick="decidir('${o.k}')" ${o.costo&&o.costo>G.caja?"disabled":""}>
      ${esc(o.t)}${o.costo?" · "+fmt(o.costo):""}${o.dias?" · "+o.dias+"d":""}</button>
      <div class="leyenda" style="margin:-3px 0 9px">${esc(o.sub||"")}</div>`).join("")}
  </div></div>`;
}

const CTM = () => G.resContrato||G.activo;
export function dictamen(){
  const s=G.sujeto;
  if(!s.vivo) return `<div class="card"><h3>Dictamen</h3><div>
    <div class="stamp">El sujeto murió</div>
    <p style="font-size:12px;color:var(--dim);margin:8px 0 0">No hay nada que entregar.</p>
    ${CTM()?`<button class="gh" onclick="reintentar()">Volver a intentar</button>
      <button class="gh" onclick="perderContrato()">Dar de baja el expediente</button>`:""}
  </div></div>`;
  const CT = G.resContrato||G.activo;
  if(!G.res||!G.res.length) return G.seco
    ? `<div class="card"><h3>Fin del ensayo</h3><div>
        <div class="leyenda" style="margin-top:0">Era tejido de cultivo: no hay cláusulas que
          verificar. Ajustá la fórmula y volvé a probar.</div></div></div>` : "";
  const ok=G.res.every(r=>r[0]);
  return `<div class="card"><h3>Dictamen</h3><div>
    ${G.res.map(([v,t])=>`<div class="cl-r ${v?'ok':'no'}">
      <span>${v?"✔":"✕"}</span><span>${esc(t)}</span></div>`).join("")}
    ${ok?`<div class="stamp ok">Aceptado · ${fmt(CT.pago)}</div>
         <button class="gh" onclick="entregar()">Cobrar y volver al tablero</button>`
       :`<div class="stamp">Rechazado</div>
         ${CT.pagaFallo?`<button class="gh" onclick="cobrarDatos()">Cobrar el informe ·
           ${fmt(Math.round(CT.pago*0.35/5000)*5000)}</button>`:""}
         <button class="gh" onclick="reintentar()">Volver a intentar</button>
         <button class="gh" onclick="perderContrato()">Dar de baja el expediente</button>`}
  </div></div>`;
}
export const barrita = (v,max,col) =>
  `<div class="bar"><i style="width:${Math.min(100,v/max*100)}%;${col?`background:${col}`:""}"></i></div>`;
