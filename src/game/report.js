/**
 * The log as a story: what a test did, in the few lines worth reading.
 *
 * The engine records everything. This decides what the player is told first:
 * how it was given, what moved in the part being treated, which organ started
 * to complain, what was decided, and how it ended. See docs/design.md.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { nombreSlot, cortoSlot, PROP } from '../data/body.js';
import { NOMBRE_ORG } from '../data/tissues.js';

const mayus = t => t ? t[0].toUpperCase()+t.slice(1) : t;
const signo = v => (v>0?"+":"")+v;

/** Parts this test was about: the target, plus whatever the contract asks for. */
export const buscadas = (s, pieza) =>
  new Set([pieza, s.cultivo, ...((s.pauta||{}).buscadas||[])].filter(Boolean));

/**
 * @param s        subject with its log and history
 * @param pieza    the part the test was aimed at
 * @param termino  true once the test is over
 * @returns entries {d, tipo, t} in the order they happened
 */
export function relato(s, pieza, termino){
  const log=s.log||[], H=s.historia||[], out=[], mias=buscadas(s, pieza);
  const ult=H.length ? H[H.length-1].dia : 0, etapas=H.length ? H[H.length-1].etapa||{} : {};
  const va=(d,tipo,t)=>out.push({d,tipo,t});
  const u=s.cultivo?"ciclo":"día";

  /* how it was given: one line, not one per dose */
  const p=s.pauta, n=log.filter(l=>l.tipo==="dosis").length;
  if(p) va(0,"inicio",`${p.tomas} ${p.tomas===1?"toma":"tomas"} de ${p.dosis.toFixed(2)} DP`+
    `${p.tomas>1?`, una cada ${p.cada===1?u:p.cada+" "+u+"s"}`:""}, vía ${p.via}.`);
  else if(n) va(0,"inicio",`${n} ${n===1?"toma":"tomas"}.`);
  const mal=log.filter(l=>l.tipo==="sintesis" && / se degradó /.test(l.t)).map(l=>l.t.split(" se degradó ")[0]);
  if(mal.length) va(0,"hallazgo",`El pH arruinó parte de la mezcla: ${mal.join(", ")}.`);

  /* what moved in the part being treated: the last step of each day */
  const pasos=new Map();
  for(const l of log) if(l.prop && mias.has(l.id)) pasos.set([l.d,l.id,l.prop].join("|"), l);
  for(const l of pasos.values())
    va(l.d,"vis",`${nombreSlot(l.id)}: ${PROP[l.prop].n.toLowerCase()} ${l.et?signo(l.et):"vuelve a lo normal"}`+
      `${l.et && l.tipo==="vis" && !s.cultivo?", se nota a simple vista":""}.`);

  /* what held it back, only where it matters */
  const freno=new Set();
  for(const l of log){
    const id=l.falta||l.freno, k=(l.falta?"a":"t")+id;
    if(!id || !mias.has(id) || freno.has(k)) continue;
    freno.add(k);
    va(l.d,"hallazgo", l.falta ? `Falta andamio en ${nombreSlot(id).toLowerCase()}: crece menos de lo que podría.` : l.t);
  }

  /* organs: when each one starts to complain, and the worst it got */
  const org={};
  for(const l of log) if(l.org && l.tipo==="sintoma") (org[l.org]=org[l.org]||[]).push(l);
  const quejas=new Map();
  for(const [o,ls] of Object.entries(org))
    for(const l of new Set([ls[0],ls[ls.length-1]]))
      quejas.set(l.d,[...(quejas.get(l.d)||[]),`${mayus(NOMBRE_ORG[o])}: ${l.t[0].toLowerCase()+l.t.slice(1).replace(/\.$/,"")}`]);
  for(const [d,ts] of quejas) va(d,"sintoma",ts.join(". ")+".");

  for(const l of log) if(["crisis","muerte","decision"].includes(l.tipo)) va(l.d,l.tipo,l.t);

  /* everything else that moved, once, as it stands */
  const otras=Object.entries(etapas).filter(([k,v])=>v && !mias.has(k.split("|")[0]))
    .sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  if(otras.length) va(ult,"colateral","También cambió: "+otras.slice(0,3).map(([k,v])=>{
      const [id,prop]=k.split("|");
      return `${cortoSlot(id).toLowerCase()} ${PROP[prop].n.toLowerCase()} ${signo(v)}`; }).join(", ")+
    (otras.length>3?` y ${otras.length-3} más`:"")+".");

  if(termino && s.vivo!==false){
    const fin=Object.entries(etapas).filter(([k,v])=>v && mias.has(k.split("|")[0]))
      .map(([k,v])=>{ const [id,prop]=k.split("|");
        return (mias.size>1?cortoSlot(id).toLowerCase()+" ":"")+PROP[prop].n.toLowerCase()+" "+signo(v); });
    va(ult,"final", fin.length ? `Termina con ${fin.join(", ")}.`
      : `Termina sin cambios en ${nombreSlot(pieza||s.cultivo||"").toLowerCase()||"la pieza"}. `+
        (freno.size ? "Algo la frenó: mirá el aviso." : "La señal no alcanzó: hace falta más dosis o más tomas."));
  }
  const orden={inicio:0,hallazgo:1,vis:2,sintoma:3,crisis:4,decision:5,muerte:6,colateral:7,final:8};
  return out.sort((a,b)=>a.d-b.d || orden[a.tipo]-orden[b.tipo]);
}
