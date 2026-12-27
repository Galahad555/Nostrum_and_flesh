/**
 * The body, drawn: the figure on the report and the same thing as a list.
 * Where each part sits is MAPA, and nothing else needs to know it.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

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
      <title>${nombreSlot(id)}${v?" · "+nomProp(picoSlot.prop)+" "+pct(picoSlot.prop,v):""}</title>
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
      const [id,prop]=partes(k);
      const vis=Math.abs(v)>=visibleDesde(id,prop);
      return `<div class="kv" onclick="verCausa('${k}')"><span><span class="g">${esc(nombreSlot(id))}</span> · ${nomProp(prop)}</span>
        <b class="${v>0?'sube':'baja'}">${enReal(id,prop,v,s).cambio} <span class="u">${pct(prop,v)}${vis?" · se ve":""}</span></b></div>`;
    }).join("")
    :`<div class="empty" style="padding:12px">Todavía no se movió nada.</div>`}
  </div></div>`;
}

/* ---------- medidas: el balance ---------- */
