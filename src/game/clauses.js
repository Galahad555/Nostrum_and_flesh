/**
 * Contract clauses. Composable constraints; difficulty is how many apply,
 * not how exotic the request is.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { RASGOS } from '../data/traits.js';

/** The traits a contract actually asks about, so nothing it names counts as collateral. */
export const rasgosPedidos = c =>
  (c.cl||[]).filter(x=>x.rasgo).map(x=>x.rasgo);
/** The one trait the job is about. */
export const pedidoDe = c =>
  c.pedido || ((c.cl||[]).find(x=>x.tipo==="objetivo"||x.tipo==="minimo")||{}).rasgo || null;

export const CL = {
 objetivo:(n,e)=>({tipo:"objetivo",rasgo:n,txt:`Llevar ${n} a etapa exactamente ${e}`,
   chk:s=>{const x=s.etapas[n]||0;
     return x===e?[1,`${n} en etapa ${e}`]
       :x<e?[0,`${n} quedó en etapa ${x}, falta llegar a ${e}`]
       :[0,`${n} se pasó: etapa ${x} en vez de ${e}`]}}),
 minimo:(n,e)=>({tipo:"minimo",rasgo:n,txt:`Llevar ${n} a etapa ${e} o más`,
   chk:s=>{const x=s.etapas[n]||0;
     return x>=e?[1,`${n} en etapa ${x}`]:[0,`${n} en etapa ${x}, se pedía ${e} o más`]}}),
 sinVisibles:(tol=[])=>({tipo:"estetica",
   txt:"Ningún otro cambio visible a simple vista"+(tol.length?` (se tolera: ${tol.join(", ")})`:""),
   chk:s=>{const m=RASGOS.filter(g=>(s.etapas[g.n]||0)>=g.vis && s.etapas[g.n]>0 && !tol.includes(g.n))
     .map(g=>`${g.n} et.${s.etapas[g.n]}`);
     return m.length?[0,"se le nota: "+m.join(", ")]:[1,"sin cambios visibles"]}}),
 prohibido:n=>({tipo:"prohibicion",txt:`No tocar ${n} en absoluto`,
   chk:s=>{const x=s.etapas[n]||0;
     return x===0?[1,`${n} sin tocar`]:[0,`${n} llegó a etapa ${x}`]}}),
 exclusivo:n=>({tipo:"prohibicion",rasgo:n,txt:`Únicamente ${n}. Cero cambios en cualquier otro lado`,
   chk:s=>{const o=RASGOS.filter(g=>(s.etapas[g.n]||0)>0 && g.n!==n).map(g=>g.n);
     return o.length?[0,`${o.length} rasgo(s) de más: ${o.join(", ")}`]:[1,"solo el rasgo pedido"]}}),
 plazo:d=>({tipo:"plazo",txt:`Entregar antes del día ${d}`,
   chk:(s,log)=>{const r=log.filter(l=>l.tipo==="rasgo"||l.tipo==="vis").map(l=>l.d);
     const u=r.length?Math.max(...r):0;
     return u<=d?[1,`terminado el día ${u}`]:[0,`terminado el día ${u}, vencía el ${d}`]}}),
 integridad:m=>({tipo:"integridad",txt:`El sujeto termina con carga orgánica bajo ${m}`,
   chk:s=>{if(!s.vivo) return [0,"sujeto fallecido"];
     const p=Math.max(...Object.values(s.cargaPico));
     return p<=m?[1,`carga máxima ${Math.round(p)}`]:[0,`carga máxima ${Math.round(p)}, el tope era ${m}`]}}),
 sinCrisis:()=>({tipo:"integridad",txt:"Ningún episodio crítico durante el tratamiento",
   chk:s=>s.crisis.length?[0,"crisis de "+s.crisis.join(", ")]:[1,"sin episodios críticos"]}),
 indetectable:(u=12)=>({tipo:"encubrimiento",txt:"No debe dejar rastro en un análisis de rutina",
   chk:s=>{const p=Math.max(...Object.values(s.cargaPico));
     return p<=u?[1,`sin rastro analítico (carga ${Math.round(p)})`]
       :[0,`un análisis lo detecta: carga ${Math.round(p)} sobre ${u}`]}}),
 reversible:n=>({tipo:"tecnica",txt:`${n} tiene que poder revertirse`,
   chk:()=>{const g=RASGOS.find(x=>x.n===n);
     return g.rev?[1,"el rasgo revierte al suspender"]:[0,`${n} es permanente; se pidió reversible`]}})
};
