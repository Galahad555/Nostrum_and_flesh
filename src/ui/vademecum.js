/**
 * The vademecum: what a reagent would do to a part, and what reaches a part
 * from the shelf. It is the reference half of the bench — the half you read
 * before mixing — and it is the only place that knows how a yield is quoted.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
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
      ${p.med?`${kv(`Mide`,`${enReal(id,"tamano",0).antes} ${p.med[2]} <span class="u">${p.med[0]}</span>`)}`:""}
      ${kv(`Escala`,`×${p.esc.toFixed(2)} de señal`)}
      ${kv(`Qué tan visible es`,`${Math.round(p.vis*100)}%`)}</div>
    ${props.map(pr=>`<p class="lbl" style="margin:11px 0 3px">${pr.n}</p>
      <div style="font-size:11px;color:var(--dim);margin-bottom:4px">${esc(pr.d)}</div>
      <div class="vd" onclick="verEje('${id}','${pr.k}')">
        <b>${nombreSlot(id)} · ${pr.n.toLowerCase()}</b>
        <i>↑ ${pr.mas} · ↓ ${pr.menos} — tocá para ver con qué</i></div>`).join("")}`,
    "verVademecum()");
}
/** One reagent's card, opened from any list that names it. */
export function verRx(k, volver){ abrirHoja(CAT[k].n, fichaRx(k), volver); }
export function verEje(id, prop){
  const {act,mat,amp}=alcanzan(id,prop);
  const pr=PROP[prop];
  const u=(t,arr,como)=>arr.length?`<p class="lbl" style="margin:10px 0 3px">${t}</p>`+
    arr.slice(0,8).map(([k,r,v])=>{
      const et=como==="eje" ? etapaDe(v*ETAPA_REF, id, prop) : 0;
      const txt = como==="amp" ? "×"+multDe(v).toFixed(2)
        : como==="mat" ? Math.abs(v).toFixed(1)+" UR"
        : (v>0?"↑":"↓")+" "+Math.abs(v).toFixed(1)+" UR";
      return `<div class="rend" onclick="verRx('${k}','verEje(\\'${id}\\',\\'${prop}\\')')">
        <span>${esc(r.n)}${disponible(k)?"":` <span class="u">sin conseguir</span>`}</span>
        <b class="${como==="eje"&&v<0?'baja':como==="eje"?'sube':''}">${txt}</b>
        ${como==="eje"?`<i>${et?`${pct(prop,et)} con ${ETAPA_REF} DP`:`hacen falta más de ${ETAPA_REF} DP`}</i>`:""}
      </div>`}).join(""):"";
  abrirHoja(`${nombreSlot(id)} · ${pr.n.toLowerCase()}`, `
    <p style="margin:0 0 9px">${esc(pr.d)}</p>
    <div class="det">
      ${kv(`Subir`,`${pr.mas}`)}
      ${kv(`Bajar`,`${pr.menos}`)}
      <div class="kv"><span>Señal para ${[1,2,3,4].map(n=>pct(prop,n)).join(" · ")}</span><b>${UMBRAL.map(u=>
        Math.round(u*PIEZA[SLOT[id].k].esc)).join(" · ")} …<span class="u">UR</span></b></div>
      ${kv(`Un ${pct(prop,1)} es`,`${enReal(id,prop,1).cambio.slice(1)}`)}
      ${kv(`Hasta dónde`,`no hay tope: lo frena el cuerpo`)}
      ${kv(`Bajarla cuesta`,`${Math.round(COSTO_BAJA[prop]*100)}% de eso`)}
      ${kv(`Al suspender`,`${pr.rev?"revierte sola":"es permanente"}`)}
      <div class="kv"><span>Se nota desde</span><b>${visibleDesde(id,prop)>4
        ? "nunca, solo en un análisis" : "desde "+pct(prop,visibleDesde(id,prop))}</b></div>
      ${NECESITA_ANDAMIO(prop,1)?`${kv(`Para subirla`,`hace falta andamio`)}`:""}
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
