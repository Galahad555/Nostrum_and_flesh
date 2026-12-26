/**
 * Contract clauses. Each one knows how to phrase itself and how to check
 * itself against a finished treatment.
 *
 * Clauses now talk about a part and a property, so "shorten the nose" is as
 * expressible as "lengthen the fingers" without a single new clause type.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { nombreSlot, PROP, enReal } from '../data/body.js';
import { NOMBRE_ORG } from '../data/tissues.js';
import { visibleDesde } from '../engine/simulate.js';
import { cualidades, CUALIDADES } from './qualities.js';
import { desvios } from '../engine/subject.js';

const etC = (s,id,prop) => (s.etapa||{})[id+"|"+prop]||0;
const firma = (id,prop,e) => `${PROP[prop].n.toLowerCase()} de ${nombreSlot(id).toLowerCase()} a ${e>0?"+":""}${e}`
  // a size is asked for in what it measures, not only in stages
  + (prop==="tamano" ? ` (${enReal(id,prop,e).cambio})` : "");

export const CL = {
 objetivo:(id,prop,e)=>({tipo:"objetivo", slot:id, prop, etapa:e,
   txt:`Llevar ${firma(id,prop,e)}, exactamente`,
   chk:s=>[etC(s,id,prop)===e ? 1:0, `${PROP[prop].n} ${nombreSlot(id).toLowerCase()}: ${sig(etC(s,id,prop))} (pedían ${sig(e)})`]}),

 minimo:(id,prop,e)=>({tipo:"minimo", slot:id, prop, etapa:e,
   txt:e>0 ? `Llevar ${firma(id,prop,e)} o más`
           : `Bajar ${PROP[prop].n.toLowerCase()} de ${nombreSlot(id).toLowerCase()} a ${e} o menos${prop==="tamano"?` (${enReal(id,prop,e).cambio})`:""}`,
   chk:s=>{const v=etC(s,id,prop);
     return [(e>0 ? v>=e : v<=e) ? 1:0,
       `${PROP[prop].n} ${nombreSlot(id).toLowerCase()}: ${sig(v)} (pedían ${e>0?"≥":"≤"} ${sig(e)})`]}}),

 exclusivo:(id,prop)=>({tipo:"prohibicion", slot:id, prop,
   txt:`No tocar ninguna otra parte del cuerpo`,
   chk:s=>{const otros=desvios(s).filter(d=>d.id!==id);
     return [otros.length?0:1, otros.length
       ? `Se movieron además: ${otros.slice(0,3).map(d=>nombreSlot(d.id).toLowerCase()+" "+PROP[d.prop].n.toLowerCase()).join(", ")}`
       : "No se movió nada más"]}}),

 reversible:(id,prop)=>({tipo:"estetica", slot:id, prop,
   txt:`Que revierta al suspender el tratamiento`,
   chk:()=>[PROP[prop].rev?1:0, PROP[prop].rev
     ? `${PROP[prop].n} revierte sola al cortar`
     : `${PROP[prop].n} es permanente: no hay forma de que revierta`]}),

 sinVisibles:(permitidos)=>({tipo:"estetica",
   txt:`Que no se le note nada a simple vista`,
   chk:s=>{const vis=desvios(s).filter(d=>
       Math.abs(d.etapa)>=visibleDesde(d.id,d.prop) &&
       !(permitidos||[]).some(p=>p[0]===d.id&&p[1]===d.prop));
     return [vis.length?0:1, vis.length
       ? `Se le ve: ${vis.map(d=>nombreSlot(d.id).toLowerCase()).join(", ")}`
       : "Nada visible"]}}),

 notoriedad:(max)=>({tipo:"estetica",
   txt:`Que la notoriedad no pase de ${max}`,
   chk:s=>{const n=cualidades(s).notoriedad;
     return [n<=max?1:0, `Notoriedad ${n} (tope ${max})`]}}),

 cualidad:(k,min)=>({tipo:"objetivo",
   txt:min>=0 ? `Subir la ${nombreCual(k)} del cuerpo a ${min} o más`
              : `Que la ${nombreCual(k)} no baje de ${min}`,
   chk:s=>{const v=cualidades(s)[k];
     return [v>=min?1:0, `${nombreCual(k)} ${v>0?"+":""}${v} (pedían ≥ ${min})`]}}),

 integridad:(max)=>({tipo:"integridad",
   txt:`Que ningún órgano pase de ${max} UTX de carga`,
   chk:s=>{const p=Math.max(...Object.values(s.cargaPico));
     return [p<=max?1:0, `Carga máxima ${p.toFixed(0)} UTX (tope ${max})`]}}),

 sinCrisis:()=>({tipo:"integridad",
   txt:`Sin ninguna crisis orgánica`,
   chk:s=>[s.crisis.length?0:1, s.crisis.length?`Hubo crisis de ${s.crisis.map(o=>NOMBRE_ORG[o]).join(", ")}`:"Sin crisis"]}),

 plazo:(d)=>({tipo:"plazo", dias:d,
   txt:`Entregar antes del día ${d}`,
   chk:(s,log)=>{const ok=(log||[]).filter(l=>l.tipo==="rasgo"||l.tipo==="vis");
     const ult=ok.length?ok[ok.length-1].d:0;
     return [ult<=d?1:0, `Último cambio el día ${ult} (tope ${d})`]}})
};

/* A clause carries functions, so a save keeps its name and arguments and
   `revivir` builds it again. */
for(const [k,f] of Object.entries(CL)) CL[k] = (...a) => ({...f(...a), k, a});
export function revivir(c){
  if(!c || !(c.cl||[]).every(x=>CL[x.k])) return null;
  return {...c, cl:c.cl.map(x=>CL[x.k](...x.a))};
}
/** What each clause type is called on screen. */
export const TIPO_CL = {objetivo:"objetivo", minimo:"mínimo", prohibicion:"prohibido",
  estetica:"aspecto", integridad:"salud", plazo:"plazo"};

const sig = v => (v>0?"+":"")+v;
const nombreCual = k => (CUALIDADES.find(c=>c.k===k)||{n:k}).n.toLowerCase();

/** The parts and properties a contract actually asks about. */
export const pedidos = c => (c.cl||[]).filter(x=>x.slot).map(x=>[x.slot,x.prop]);
export const pedidoDe = c => {
  const x=(c.cl||[]).find(y=>y.tipo==="objetivo"&&y.slot) || (c.cl||[]).find(y=>y.slot);
  return x ? [x.slot,x.prop] : null;
};
