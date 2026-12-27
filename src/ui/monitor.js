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

/** Where each part sits on the figure. Systemic parts are listed below it. */
const MAPA = {
 "craneo":[94,8,32,24,10], "oreja:i":[83,16,9,15,4], "oreja:d":[128,16,9,15,4],
 "ojo:i":[99,22,8,6,2], "ojo:d":[113,22,8,6,2], "nariz":[105,31,10,10,3],
 "mandibula":[96,43,28,11,4], "lengua":[104,58,12,5,2],
 "cuello":[101,63,18,10,3], "torax":[84,75,52,44,8], "columna":[105,75,10,62,4],
 "abdomen":[88,121,44,28,7],
 "brazo:i":[62,79,18,38,8], "brazo:d":[140,79,18,38,8],
 "antebrazo:i":[64,119,14,34,6], "antebrazo:d":[142,119,14,34,6],
 "mano:i":[61,155,20,16,6], "mano:d":[139,155,20,16,6],
 "pulgar:i":[57,166,4,9,2],   "pulgar:d":[159,166,4,9,2],
 "indice:i":[61.5,173,3.6,12,2],  "indice:d":[139.5,173,3.6,12,2],
 "mayor:i":[65.6,173,3.6,13,2],   "mayor:d":[143.6,173,3.6,13,2],
 "anular:i":[69.7,173,3.6,12,2],  "anular:d":[147.7,173,3.6,12,2],
 "menique:i":[73.8,173,3.4,10,2], "menique:d":[151.8,173,3.4,10,2],
 "muslo:i":[87,153,21,44,8], "muslo:d":[112,153,21,44,8],
 "pantorrilla:i":[89,199,17,42,7], "pantorrilla:d":[114,199,17,42,7],
 "pie:i":[85,243,21,14,5], "pie:d":[114,243,21,14,5],
 "gordo:i":[85,259,6,9,2],   "gordo:d":[129,259,6,9,2],
 "dedo2:i":[91.5,259,3.4,8,2],  "dedo2:d":[125.1,259,3.4,8,2],
 "dedo3:i":[95.3,259,3.4,7.5,2],"dedo3:d":[121.3,259,3.4,7.5,2],
 "dedo4:i":[99.1,259,3.4,7,2],  "dedo4:d":[117.5,259,3.4,7,2],
 "dedo5:i":[102.9,259,3.1,6,2], "dedo5:d":[114.4,259,3.1,6,2],
 "dientes":[103,52,14,4,1]
};

/** The strongest deviation on a part, which is what the map colours by. */
/** The furthest a slot has been moved, and on which axis, so a chip can say
 *  it in that property's own percentage. */
function picoSlot(h, id){
  let m=0, cual=null;
  for(const pr of PROPIEDADES){
    const v=(h.etapa||{})[id+"|"+pr.k]||0;
    if(Math.abs(v)>Math.abs(m)){ m=v; cual=pr.k; }
  }
  picoSlot.prop = cual;
  return m;
}
const colorEtapa = v => v===0 ? "#d9d4c4"
  : v>0 ? `rgba(31,111,74,${(0.18+Math.abs(v)*0.2).toFixed(2)})`
        : `rgba(179,38,30,${(0.18+Math.abs(v)*0.2).toFixed(2)})`;

export function mapa(h){
  const cuerpo = Object.entries(MAPA).map(([id,[x,y,w,ht,r]])=>{
    const v=picoSlot(h,id);
    return `<g style="cursor:pointer" onclick="verEnInforme('${id}')">
      <title>${nombreSlot(id)}${v?" · "+PROP[picoSlot.prop].n.toLowerCase()+" "+pct(picoSlot.prop,v):""}</title>
      <rect x="${x}" y="${y}" width="${w}" height="${ht}" rx="${r}"
        fill="${colorEtapa(v)}" stroke="#2b2f3a" stroke-width="1"/></g>`;
  }).join("");
  const sis = SLOTS.filter(s=>PIEZA[s.k].sis).map(s=>{
    const v=picoSlot(h,s.id);
    return `<button class="sisb" style="background:${colorEtapa(v)}" onclick="verEnInforme('${s.id}')">
      ${esc(cortoSlot(s.id))}${v?`<b>${pct(picoSlot.prop,v)}</b>`:""}</button>`;
  }).join("");
  return `<div class="figura"><svg viewBox="58 6 104 264">${cuerpo}</svg>
    <div class="sisrow"><p class="lbl">Por dentro</p>${sis}</div></div>`;
}

/* ---------- pestañas ---------- */
/** A dish counts cycles; a person counts days. */
export const uDia = s => (s&&s.cultivo) ? "ciclo" : "día";

export function tabCuerpo(s,h){
  const des=Object.entries(h.etapa||{}).filter(([,v])=>Math.abs(v)>=MEDIBLE);
  return `<div class="card"><h3>Mapa corporal <span>${uDia(s)} ${h.dia}</span></h3><div>
    ${mapa(h)}
    <div class="leyenda">${s.cultivo
      ? "El resto del cuerpo aparece en cero porque no estaba en el plato, no porque no le pase nada."
      : "Verde es por encima de lo normal, rojo por debajo."} Tocá una pieza para ver
      qué le pasó y por qué.</div>
  </div></div>
  <div class="card"><h3>Qué cambió <span>${des.length}</span></h3><div>
    ${des.length?des.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).map(([k,v])=>{
      const [id,prop]=k.split("|");
      const vis=Math.abs(v)>=visibleDesde(id,prop);
      return `<div class="kv" onclick="verCausa('${k}')"><span><span class="g">${esc(nombreSlot(id))}</span> · ${PROP[prop].n.toLowerCase()}</span>
        <b class="${v>0?'sube':'baja'}">${enReal(id,prop,v,s).cambio} <span class="u">${pct(prop,v)}${vis?" · se ve":""}</span></b></div>`;
    }).join("")
    :`<div class="empty" style="padding:12px">Todavía no se movió nada.</div>`}
  </div></div>`;
}

/* ---------- medidas: el balance ---------- */
const ur = v => `${v.toFixed(0)}<span class="u">UR</span>`;
/** Every reading on this screen goes through here: measurement first. */
const et = (v, prop, id) => prop ? lee(id||piezaVista(), prop, v, G.sujeto) : pct("tamano", v);

/** Before, after and difference, in what a clinic would write down. */
export const medicion = (id,prop,v,s) => { const r=enReal(id,prop,v,s||G.sujeto);
  return `<div class="medicion"><span>${r.n[0].toUpperCase()+r.n.slice(1)}</span>
    <b>${v?`${r.antes} → ${r.ahora}`:r.antes}${r.u&&(r.u.length<3||!v)?`&nbsp;${r.u}`:""}</b>
    <i class="${v>0?"sube":v<0?"baja":""}">${v?r.cambio:"sin cambios"}</i></div>`; };

/** Two bars on one scale, and what they add up to. */
export function tarjetaBalance(b){
  const max=Math.max(b.pide, b.meta||0, 1), w=v=>Math.min(100,v/max*100).toFixed(1);
  const barra=(v,cls)=>`<div class="bar medidor"><i class="${cls}" style="width:${w(v)}%"></i>${
    b.escala.filter(([,u])=>u<=max*1.001).map(([,u])=>`<s style="left:${w(u)}%"></s>`).join("")}</div>`;
  const nom=PROP[b.prop].n.toLowerCase();
  const falta=[b.faltaSenal>0?`${b.faltaSenal.toFixed(0)} UR de señal`:"",
               b.faltaAndamio>0?`${b.faltaAndamio.toFixed(0)} UR de andamio`:""].filter(Boolean).join(" y ");
  const dice = b.tope==="riego" ? "Frenada por sangre: no le llega suficiente para crecer más."
    : b.tope==="hueso" ? "Frenada por hueso: no sostiene más tamaño."
    : b.usa && Math.abs(b.conTodo)>Math.abs(b.et) ? `Hay señal para llegar a ${et(b.conTodo,b.prop,b.id)}, pero el andamio solo alcanza para ${b.et?et(b.et,b.prop,b.id):"quedarse en 0"}.`
    : "";
  return `<div class="card balance"><h3>${esc(cortoSlot(b.id))} · ${nom} <span>${et(b.et,b.prop,b.id)}</span></h3><div>
    ${medicion(b.id,b.prop,b.et)}
    <div class="kv"><span>${g("senal","Señal recibida")}</span><b class="n-senal">${ur(b.pide)}</b></div>
    ${barra(b.pide,b.dir<0?"baja":"")}
    ${b.usa?`<div class="kv"><span>${g("andamio","Andamio recibido")}</span><b class="n-andamio">${ur(b.material)}</b></div>
      ${barra(b.material,b.cubre<0.93?"hi":"")}
      <div class="kv"><span>Cubre de la señal</span><b class="${b.cubre<0.93?"baja":"sube"}">${Math.floor(b.cubre*100)}%${
        b.falta>=1?` · faltan ${b.falta.toFixed(0)} UR`:""}</b></div>`
     :`<div class="leyenda" style="margin:0 0 5px">Este cambio no necesita andamio.</div>`}
    <div class="escalera">${b.escala.map(([n,u])=>`<div class="${Math.abs(b.et)>=Math.abs(n)?"on":""}">
      <b>${pct(b.prop,n)}</b>${u.toFixed(0)} UR<i>${enReal(b.id,b.prop,n,G.sujeto).cambio.replace("\u00a0cap/mm²","")}</i></div>`).join("")}</div>
    ${dice?`<div class="warn ${b.sig?"bad":""}">${dice}</div>`:""}
    ${tablaLimites(b)}
    ${causas(G.sujeto,b.id+"|"+b.prop,{pide:b.pide*b.dir}).length?`<div class="leyenda" style="margin:0 0 6px"><span class="g"
      onclick="verCausa('${b.id}|${b.prop}')">De dónde salió cada UR</span></div>`:""}
    ${b.sig&&!b.tope&&falta?`<div class="kv"><span>Para ${et(b.sig,b.prop,b.id)} faltan</span><b class="falta">${falta}</b></div>`:""}
    ${consejo(b)}
  </div></div>`;
}

/** Who gets to see the inner workings: the free lab always, a clinic if it hires. */
export const veLimites = () => G.sandbox || tiene("fisiologo");

/**
 * Every ceiling, the stage it allows, and which one rules. Also the place
 * where the game notices if its own numbers stop agreeing.
 */
export function tablaLimites(b){
  // nothing to explain at the top of the scale, or when signal is all there is
  if(b.cierra && (!b.sig || b.limites.length<2)) return "";
  if(!veLimites()) return b.tope ? `<div class="leyenda" style="margin:0 0 6px">Un fisiólogo en el plantel te muestra cuánto le falta y con qué subirla.</div>` : "";
  const DICE={riego:"Sangre", hueso:"Hueso"};
  const sube=k=>{ // what raises a brake, and how far it has to go for the next stage
    const l=b.limites.find(x=>x.k===k), falta=Math.abs(b.sig)-l.v;
    if(falta<=0) return "";
    const mia=k==="hueso"||tieneProp(b.id,"irrigacion"), prop=k==="hueso"?"dureza":"irrigacion";
    const con=alcanzan(mia?b.id:"vasos",prop).act.filter(([,,v])=>v>0).slice(0,3).map(([,r])=>r.n).join(", ");
    return `Para ${et(b.sig,b.prop,b.id)} hay que subir ${falta.toFixed(1)} de ${PROP[prop].n.toLowerCase()}${
      mia?` en ${esc(nombreSlot(b.id).toLowerCase())}`:" en capilares, porque esta pieza no tiene vasos propios"}. Lo suben: ${esc(con)}.`; };
  return `<p class="lbl" style="margin:8px 0 2px">Qué la limita</p>
    <table class="izq limites">${b.limites.map(l=>`<tr class="${b.manda.includes(l.k)?"manda":""}">
      <td>${l.n}</td><td>${l.d}</td><td>hasta ${et(l.v*b.dir,b.prop,b.id)}</td></tr>`).join("")}</table>
    <div class="leyenda" style="margin:3px 0 6px">Manda el más bajo.
      ${b.sig?["riego","hueso"].filter(k=>b.manda.includes(k)).map(sube).join(" ")
        +(b.limites.some(l=>l.k==="riego")&&b.manda.includes("riego")?" La sangre es la suma de los capilares del cuerpo y la irrigación propia.":""):""}</div>
    ${b.cierra?"":`<div class="warn bad"><b>Esto no cierra.</b> Los límites dan ${et(b.piso*b.dir,b.prop,b.id)} y la pieza está en ${et(b.et,b.prop,b.id)}.
      Es un error del juego, no de tu fórmula.</div>`}`;
}

/** What the physiologist adds: the same gap, turned into a formula. */
function consejo(b){
  const f=formulaVista();
  if(corridaVista() || !f) return "";
  if(b.usa && !andamiosEn(f.partes,b.id).length){
    const sirven=alcanzan(b.id,b.prop).mat.slice(0,3).map(([,r])=>r.n).join(", ");
    return `<div class="leyenda">La mezcla no tenía ningún andamio que llegue acá. Sirven: ${esc(sirven)}.</div>`;
  }
  const e=quien("fisiologo");
  if(!e && !G.sandbox) return `<div class="leyenda">Un fisiólogo en el plantel te calcula cuánto cambiar.</div>`;
  const quienEs = e?esc(e.nombre):"Cálculo";
  if(b.tope){
    const d=destrabar(f,b,rxDestrabe(f,b)), eje=b.tope==="hueso"?"la dureza":"la irrigación";
    if(!d) return `<div class="leyenda"><b>${quienEs}:</b> está frenada por ${
      b.tope==="hueso"?"el hueso":"la sangre"}, y no hay con qué subir ${eje} desde esta mezcla.</div>`;
    return `<div class="consejo"><b>${quienEs}:</b> la dosis no es el problema: está frenada por ${
        b.tope==="hueso"?"el hueso":"la sangre"}. Para pasar de ${et(b.et,b.prop,b.id)} hay que subir ${eje}, y
      ${esc(CAT[d.suma].n.toLowerCase())} de ${(f.partes[d.suma]||0).toFixed(1)} a ${d.partes[d.suma].toFixed(1)} lo hace.
      <button class="gh" onclick="llevarDestrabe('${b.id}|${b.prop}')">Llevar a la Mesa con eso</button></div>`;
  }
  const a=ajustar(f,b), quienDice=quienEs;
  if(!a) return `<div class="leyenda"><b>${quienDice}:</b> con esta mezcla no se llega a ${et(b.sig,b.prop,b.id)}. Hace falta otra.</div>`;
  const cambia=[a.dosis!==f.dosis?`dosis de ${f.dosis.toFixed(2)} a ${a.dosis.toFixed(2)} DP`:"",
    a.tomas!==f.tomas?`tomas de ${f.tomas} a ${a.tomas}`:"",
    ...Object.keys(a.partes).filter(k=>a.partes[k]!==f.partes[k])
      .map(k=>`${CAT[k].n.toLowerCase()} de ${f.partes[k].toFixed(1)} a ${a.partes[k].toFixed(1)}`)].filter(Boolean);
  return `<div class="consejo"><b>${quienDice}:</b> para llegar a ${et(b.sig,b.prop,b.id)}, ${esc(cambia.join(" y "))}.
      ${G.sujeto.cultivo?"":"Vale para este sujeto; otro puede responder distinto."}
    <button class="gh" onclick="llevarAjuste('${b.id}|${b.prop}')">Llevar a la Mesa con el ajuste</button></div>`;
}
/** The reagent that lifts a brake: the best one for that axis, preferring one
 *  already in the glass so the mix does not grow a stranger. */
export function rxDestrabe(f, b){
  const e=destrabarEje(b); if(!e || !f) return null;
  const cand=alcanzan(e.id,e.prop).act.filter(([,,v])=>v>0);
  if(!cand.length) return null;
  return (cand.find(([k])=>f.partes[k]>0) || cand[0])[0];
}
export function llevarDestrabe(key){
  const h=G.sujeto.historia[G.dia], b=balance(key,h.detalle[key],h.etapa[key]||0);
  ponerFormula(destrabar(formulaVista(), b, rxDestrabe(formulaVista(), b)));
}
export function llevarAjuste(key){
  const h=G.sujeto.historia[G.dia];
  ponerFormula(ajustar(formulaVista(), balance(key,h.detalle[key],h.etapa[key]||0)));
}

/** Which reagent put in how much, as bars. */
const aportes = cs => { const m=Math.max(...cs.map(([,v])=>Math.abs(v)));
  return cs.map(([rx,v])=>`<div class="kv"><span>${esc(CAT[rx]?CAT[rx].n:rx)}</span>
    <b class="${v<0?"baja":"sube"}">${v>0?"+":"−"}${Math.abs(v).toFixed(0)}<span class="u">UR</span></b></div>
    <div class="bar"><i class="${v<0?"max":""}" style="width:${Math.abs(v)/m*100}%"></i></div>`).join(""); };

/** Why a part moved. Every sentence is read off the model. */
export function verCausa(key){
  const s=G.sujeto, h=s.historia[G.dia], [id,prop]=key.split("|"), v=(h.etapa||{})[key]||0;
  const d=(h.detalle||{})[key], nom=PROP[prop].n.toLowerCase(), p=PIEZA[SLOT[id].k];
  // sources are kept as they stand now; the day on screen may be an earlier one
  const cs=causas(s,key,d), and=origenAndamio(s,id), mia=buscadas(s,piezaVista()).has(id);
  const titulo=`${nombreSlot(id)}: ${nom} ${et(v,prop,id)}`;
  if(!cs.length) return abrirHoja(titulo, `<p style="margin:0 0 8px">Esta prueba es anterior a que el informe anotara de dónde venía cada cambio.</p>
    <button class="gh" onclick="verPieza('${id}')">Ver la pieza</button>`);
  const [rx]=cs[0], r=CAT[rx];
  const comun=Object.keys(p.tej).filter(t=>(r.af[t]||0)>0).sort((a,b)=>p.tej[b]*r.af[b]-p.tej[a]*r.af[a]);
  const dir=d&&(d.pide===undefined?d.senal:d.pide)<0?-1:1, uno=umbralDe(id,prop,dir);
  const todos=SLOTS.filter(x=>tieneProp(x.id,prop)).map(x=>[x.id,umbralDe(x.id,prop,dir)]).sort((a,b)=>a[1]-b[1]);
  const medio=todos[Math.floor(todos.length/2)][1], grande=todos[todos.length-1];
  const f=formulaVista();
  abrirHoja(titulo, `
    ${medicion(id,prop,v)}
    <p class="lbl" style="margin:0 0 3px">Qué lo movió</p>
    ${aportes(cs)}
    <p class="lbl" style="margin:11px 0 3px">Por qué llegó acá</p>
    <p style="margin:0">${esc(r.n)} actúa sobre ${comun.map(t=>NOMBRE_TEJ[t]).join(" y ")}, y esta pieza es
      ${comun.map(t=>`${Math.round(p.tej[t]*100)}% ${NOMBRE_TEJ[t]}`).join(" y ")}. Lo que ${mia?"le das":"se escapa de donde apuntaste"}
      se reparte entre todo lo que esté hecho de lo mismo.</p>
    <p class="lbl" style="margin:11px 0 3px">${v?"Por qué se movió":"Por qué no se movió"}</p>
    <p style="margin:0">Acá el primer ${pct(prop,1)} pide ${uno.toFixed(0)} UR${d?` y recibió ${Math.abs(d.pide===undefined?d.senal:d.pide).toFixed(0)}`:""}.
      ${uno<medio*0.9?`Es una pieza que cambia con poco: lo mismo en ${esc(nombreSlot(grande[0]).toLowerCase())} pide ${grande[1].toFixed(0)}.`
       :uno>medio*1.1?"Es una pieza que pide más que la mayoría.":"Es lo que pide la mayoría de las piezas."}</p>
    ${and.length&&NECESITA_ANDAMIO(prop,dir)?`<p class="lbl" style="margin:11px 0 3px">Andamio que recibió</p>${aportes(and)}`:""}
    ${mia||!v?"":`<p class="lbl" style="margin:11px 0 3px">Cómo evitarlo</p>
      <p style="margin:0">${[f&&!f.usaGuia?"Con guía de expresión, nueve de cada diez partes quedan en la pieza elegida.":"",
        f&&f.via!=="local"?"Por vía local se escapa menos que por vía "+VIAS[f.via].n.toLowerCase()+".":"",
        `También podés bajar ${esc(r.n.toLowerCase())} o cambiarlo por otro que no toque ${comun.map(t=>NOMBRE_TEJ[t]).join(" ni ")}.`].filter(Boolean).join(" ")}</p>`}
    <button class="gh" style="margin-top:10px" onclick="verPieza('${id}')">Todo lo que mueve ${esc(nombreSlot(id).toLowerCase())}</button>`);
}
/** On the report's map a part explains what happened to it, if anything did. */
export function verEnInforme(id){
  const h=G.sujeto.historia[G.dia];
  const ks=Object.keys(h.detalle||{}).filter(k=>k.split("|")[0]===id)
    .sort((a,b)=>Math.abs(h.etapa[b]||0)-Math.abs(h.etapa[a]||0)||Math.abs(h.detalle[b].senal)-Math.abs(h.detalle[a].senal));
  if(!ks.length) return verPieza(id);
  if(ks.length===1) return verCausa(ks[0]);
  abrirHoja(nombreSlot(id), ks.map(k=>`<div class="vd" onclick="verCausa('${k}')">
    <b>${PROP[k.split("|")[1]].n} ${et(h.etapa[k]||0,k.split("|")[1],id)}</b><i>Tocá para ver qué pasó</i></div>`).join(""));
}

/** Everything else the dose reached, even where nothing moved. */
const filasOtras = (h, ks, fam) => `<table class="izq alcance"><tr><th>Pieza</th><th>Señal</th><th>Andamio</th><th>Cambio</th></tr>
  ${ks.map((kk,i)=>{ const k=fam?kk.k:kk, [id,prop]=k.split("|"), d=h.detalle[k], v=h.etapa[k]||0, b=balance(k,d,v);
    const cab = fam&&kk.n ? `<span class="g">${esc(kk.n)}</span><i>${PROP[prop].n.toLowerCase()} · ${kk.c} piezas</i>`
      : `<span class="g">${esc(cortoSlot(id))}</span><i>${PROP[prop].n.toLowerCase()}</i>`;
    return `<tr onclick="verCausa('${k}')"><td>${cab}</td>
      <td>${(b?d.pide:d.senal).toFixed(0)}</td>
      <td class="${b&&b.usa&&b.cubre<0.93?"baja":""}">${b?(b.usa?b.material.toFixed(0):"no usa"):"—"}</td>
      <td class="${v>0?"sube":v<0?"baja":""}">${pct(prop,v)}</td></tr>`; }).join("")}</table>`;
/**
 * The preview of everything else the dose reached. Ten toes moving the same
 * way is one row, not ten: with 54 slots a systemic dose fills the first page
 * with one family and the reader never gets to the part that matters. The full
 * table (Ver las N) still lists every slot, one by one.
 */
const agrupadas = (h, ks) => {
  const fam=new Map();
  for(const k of ks){ const [id,prop]=k.split("|");
    const g=PIEZA[SLOT[id].k].gr+"|"+prop; fam.set(g,[...(fam.get(g)||[]),k]); }
  const out=[];
  for(const [g,ms] of fam) out.push(ms.length>=3 ? {k:ms[0], n:g.split("|")[0], c:ms.length} : {k:ms[0]});
  for(const [g,ms] of fam) if(ms.length<3) for(const k of ms.slice(1)) out.push({k});
  return out.sort((a,b)=>Math.abs(h.etapa[b.k]||0)-Math.abs(h.etapa[a.k]||0));
};
const clavesOtras = (s,h) => { const mias=buscadas(s,piezaVista());
  return Object.keys(h.detalle||{}).filter(k=>!mias.has(k.split("|")[0]))
    .sort((a,b)=>Math.abs(h.etapa[b]||0)-Math.abs(h.etapa[a]||0)
      || Math.abs(h.detalle[b].senal)-Math.abs(h.detalle[a].senal)); };
export function verAlcance(){
  const s=G.sujeto, h=s.historia[G.dia];
  abrirHoja("Todo lo que alcanzó", filasOtras(h,clavesOtras(s,h)));
}

export function tabPropiedades(s,h){
  const mias=buscadas(s,piezaVista()), D=h.detalle||{};
  const claves=Object.keys(D).filter(k=>mias.has(k.split("|")[0]) && Math.abs(D[k].pide===undefined?D[k].senal:D[k].pide)>=1)
    // what is being held back comes first: it is what the reader came for
    .sort((a,b)=>(D[b].tope?1:0)-(D[a].tope?1:0) || (b.endsWith("|tamano")?1:0)-(a.endsWith("|tamano")?1:0) || Math.abs(D[b].senal)-Math.abs(D[a].senal));
  const otras=clavesOtras(s,h);
  // the free lab also audits the parts nobody is looking at
  const raras=G.sandbox?Object.keys(D).map(k=>balance(k,D[k],h.etapa[k]||0)).filter(b=>b&&!b.cierra&&!mias.has(b.id)):[];
  return `${raras.length?`<div class="warn bad" style="margin-bottom:10px"><b>Esto no cierra</b> en ${
      raras.slice(0,4).map(b=>esc(cortoSlot(b.id).toLowerCase())+" "+PROP[b.prop].n.toLowerCase()).join(", ")}: es un error del juego.</div>`:""}
  ${claves.length?claves.map(k=>{ const b=balance(k,D[k],h.etapa[k]||0);
      return b ? tarjetaBalance(b) : `<div class="card"><h3>${esc(cortoSlot(k.split("|")[0]))} · ${PROP[k.split("|")[1]].n.toLowerCase()}
        <span>${pct(k.split("|")[1],h.etapa[k]||0)}</span></h3><div><div class="kv"><span>Señal útil</span><b>${ur(Math.abs(D[k].senal))}</b></div>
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

/** The story first; every entry the engine wrote is one tap behind it. */
export function tabRegistro(s){
  const f=formulaVista();
  return `<div class="card registro"><h3>Registro <span>${corridaVista()?"en curso":"completo"}</span></h3><div>
    ${porDia(s, relato(s, piezaVista(), !corridaVista()))}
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
    [...new Set(falta.map(l=>cortoSlot(l.falta).toLowerCase()))].join(", ").replace(/\.$/,"")+"."});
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
    <div id="monitor"></div>`;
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
  return `<div class="leyenda aviso-c">Solo tejido de ${esc(nombreSlot(s.cultivo).toLowerCase())}${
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
