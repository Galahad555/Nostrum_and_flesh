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

import { nombreSlot, cortoSlot, PROP, SLOT, PIEZA, enReal, tieneProp, etapaDe, umbralDe, alcance,
         NECESITA_ANDAMIO, pct, lee, MEDIBLE } from '../data/body.js';
import { CAT } from '../data/reagents.js';
import { HOLGURA } from '../engine/simulate.js';
import { NOMBRE_ORG } from '../data/tissues.js';

/**
 * Signal against scaffold for one property of one part, all in UR.
 *
 * @param key  "slot|property"
 * @param d    the day's record: {senal, pide, material, tope}
 * @param et   the stage it stands at
 * @returns null for reports saved before the engine kept these numbers
 */
export function balance(key, d, et){
  if(!d || d.pide===undefined) return null;
  const [id,prop]=key.split("|"), dir=d.pide<0?-1:1, pide=Math.abs(d.pide);
  const usa=NECESITA_ANDAMIO(prop,dir), material=usa?d.material:null;
  const llega=usa?Math.min(pide,material):pide;
  // there is no last stage any more: the next one is simply the next whole step
  const sig=(Math.floor(Math.abs(et))+1)*dir;
  const meta=umbralDe(id,prop,sig);
  const conTodo = d.porSenal===undefined ? etapaDe(dir*pide,id,prop) : d.porSenal;
  /* every ceiling and the stage it allows; the result is the lowest one */
  const limites=[{k:"senal", n:"Señal", v:conTodo, d:`${pide.toFixed(0)} UR`}];
  if(usa) limites.push({k:"andamio", n:"Andamio", d:`${material.toFixed(0)} UR`,
    v:d.porAndamio===undefined ? etapaDe(dir*material,id,prop) : d.porAndamio});
  if(d.general!==undefined) limites.push({k:"riego", n:"Sangre", v:Math.max(0,d.general+d.propia+HOLGURA),
    d:tieneProp(id,"irrigacion") ? `capilares ${pct("irrigacion",d.general)} · propia ${pct("irrigacion",d.propia)}`
      : `capilares ${pct("irrigacion",d.general)}`});
  if(d.dur!==undefined) limites.push({k:"hueso", n:"Hueso", v:Math.max(0,d.dur+HOLGURA), d:`dureza ${pct("dureza",d.dur)}`});
  const piso=Math.min(...limites.map(l=>Math.abs(l.v)));
  return {id, prop, dir, et, pide, usa,
    limites, piso, manda:limites.filter(l=>Math.abs(l.v)===piso).map(l=>l.k),
    // false means the game contradicts itself, and the report should say so
    // rounding, not arithmetic: a saved report keeps one decimal, and below
    // what a clinic can measure there is nothing to disagree about
    cierra: Math.abs(piso-Math.abs(et))<0.12 || (piso<MEDIBLE && Math.abs(et)<MEDIBLE), material, tope:d.tope||null, llega,
    cubre: usa&&pide>0 ? Math.min(1,material/pide) : 1,
    falta: usa ? Math.max(0,pide-material) : 0,
    // the stage the signal alone was enough for
    conTodo,
    sig, meta,
    faltaSenal:   meta ? Math.max(0,meta-pide) : 0,
    faltaAndamio: meta&&usa ? Math.max(0,meta-material) : 0,
    // the ladder follows the part instead of stopping at four
    escala: Array.from({length:4},(_,i)=>Math.max(1,Math.floor(Math.abs(et))-1)+i)
      .map(n=>[n*dir, umbralDe(id,prop,n*dir)])};
}

/**
 * Which reagents delivered the signal of a property, strongest first, in the
 * same UR the report shows: the subject's own response is shared out evenly.
 */
export function causas(s, key, d){
  const f=(s.fuente||{})[key]; if(!f || !d) return [];
  const total=Object.values(f).reduce((a,b)=>a+b,0), pide=d.pide===undefined?d.senal:d.pide;
  const k=Math.abs(total)>0.01 ? pide/total : 1;
  return Object.entries(f).map(([rx,v])=>[rx,v*k]).filter(([,v])=>Math.abs(v)>=0.5)
    .sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
}
/** The same for the scaffold that reached a part. */
export function origenAndamio(s, id){
  return Object.entries((s.fuente||{})[id+"|and"]||{}).map(([rx,v])=>[rx,v*(s.nutricion||1)])
    .filter(([,v])=>v>=0.5).sort((a,b)=>b[1]-a[1]);
}

/** What is braking a part, in one sentence with its numbers. */
export function frase(b){
  const l=b.limites.find(x=>x.k===b.tope); if(!l) return "";
  const pz=nombreSlot(b.id).toLowerCase(), quiere=lee(b.id,b.prop,b.conTodo);
  return b.tope==="riego"
    ? `La sangre frenó ${pz} en ${lee(b.id,b.prop,b.et)}: la señal pedía ${quiere} y la irrigación (${l.d.replace(" · "," y ")}) solo alimenta hasta ahí.`
    : `El hueso frenó ${pz} en ${lee(b.id,b.prop,b.et)}: la señal pedía ${quiere} y con ${l.d} no sostiene más.`;
}

/** The scaffolds of a formula that actually reach a part. */
export const andamiosEn = (partes, id) => Object.keys(partes)
  .filter(k=>partes[k]>0 && CAT[k] && CAT[k].mec==="andamio" && alcance(CAT[k].af,id)>0);

/**
 * What to change in a formula so the same subject reaches the next stage.
 * Dose scales signal and scaffold together; the scaffold covers what is left.
 * Both are linear in the engine, so this is arithmetic and not a guess.
 */
/**
 * What to add to a formula to lift the brake that is stopping a part: more
 * irrigation, or harder bone. Returns the formula with the best reagent for
 * that axis raised, so the advice is something the player can run and not an
 * instruction to go and figure it out.
 */
export function destrabar(f, b, k){
  if(!f || !b || !b.tope || !k) return null;
  const out = {...f, partes:{...f.partes}};
  out.partes[k] = Math.round(Math.max(1.5, (f.partes[k]||0)*1.6)*10)/10;
  return out.partes[k] > 12 ? null : {...out, suma:k};
}
/** Which axis has to come up, and on which part, to lift that brake. */
export const destrabarEje = b => !b || !b.tope ? null
  : {prop: b.tope==="hueso" ? "dureza" : "irrigacion",
     id: (b.tope==="hueso" || tieneProp(b.id,"irrigacion")) ? b.id : "vasos"};

export function ajustar(f, b){
  if(!f || !b || !b.sig || b.tope || b.pide<=0) return null;
  const out={...f, partes:{...f.partes}}, M=1.06;      // a hair over the line
  const arriba=(x,p)=>Math.ceil(x/p-1e-9)*p, red=x=>Math.round(x*100)/100;
  let k=Math.max(1, b.meta*M/b.pide);
  if(k>1){
    if(f.dosis*k<=5){ out.dosis=red(arriba(f.dosis*k,0.05)); k=out.dosis/f.dosis; }
    else { const n=Math.ceil(f.tomas*k);
      if(n>20 || (n-1)*f.cada>20) return null;
      out.tomas=n; k=n/f.tomas; }
  }
  if(b.usa && b.material*k < b.meta*M){
    const ks=andamiosEn(f.partes,b.id); if(!ks.length || b.material<=0) return null;
    const m=b.meta*M/(b.material*k);
    for(const x of ks){ out.partes[x]=red(arriba(f.partes[x]*m,0.1)); if(out.partes[x]>12) return null; }
  }
  return out;
}
const mayus = t => t ? t[0].toUpperCase()+t.slice(1) : t;
/* the player never reads a magnitude: a size is centimetres, the rest is a share */

/** "de 4.5 a 5.0 cm" for a size, "+36%" for the rest. */
const conReal = (id,prop,v,s) => { const r=enReal(id,prop,v,s);
  return prop==="tamano" ? `de ${r.antes} a ${r.ahora} ${r.u}` : r.cambio; };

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
  for(const l of log) if(l.prop && mias.has(l.id) && l.cruza!==false) pasos.set([l.d,l.id,l.prop].join("|"), l);
  /* a part that keeps growing crosses many whole magnitudes; the story wants
     the day it started and the day it stopped, not every step in between */
  const porPieza=new Map();
  for(const l of pasos.values()){ const k=l.id+"|"+l.prop; porPieza.set(k,[...(porPieza.get(k)||[]),l]); }
  const vale=new Set();
  for(const ls of porPieza.values()){
    ls.sort((a,b)=>a.d-b.d);
    for(const l of new Set([ls[0], ls[ls.length-1]])) vale.add(l);
  }
  const dias=new Map();                  // one line per part and day
  for(const l of pasos.values()){ if(!vale.has(l)) continue;
    const k=l.d+"|"+l.id; dias.set(k,[...(dias.get(k)||[]),l]); }
  for(const ls of dias.values())
    va(ls[0].d,"vis",`${nombreSlot(ls[0].id)}: ${ls.map(l=>
        `${Math.abs(l.et)>=MEDIBLE?(l.prop==="tamano"?`${enReal(l.id,l.prop,l.et,s).cambio} (${pct(l.prop,l.et)})`:pct(l.prop,l.et)):"vuelve a lo normal"}`).join(", ")}`+
      `${!s.cultivo && ls.some(l=>l.et && l.tipo==="vis")?", se nota a simple vista":""}.`);

  /* what held it back, only where it matters */
  const freno=new Set();
  const viejo=!Object.values(H.length ? H[H.length-1].detalle||{} : {}).some(d=>d.general!==undefined);
  for(const l of log){
    const id=l.falta||l.freno, k=(l.falta?"a":"t")+id;
    if(!id || !mias.has(id) || freno.has(k)) continue;
    freno.add(k);
    // reports from before the balance existed only have the old sentence
    if(l.freno && !viejo) continue;
    if(l.freno) va(l.d,"hallazgo",l.t);
  }
  /* a shortage is told with its numbers, and only if it cost a stage */
  const det=H.length ? H[H.length-1].detalle||{} : {};
  const cuentas=Object.keys(det).filter(k=>mias.has(k.split("|")[0]))
    .map(k=>balance(k,det[k],etapas[k]||0)).filter(Boolean);
  const cortos=cuentas.filter(b=>b.usa && !b.tope && Math.abs(b.conTodo)>Math.abs(b.et));
  for(const b of cuentas) if(b.tope && !viejo) va(ult,"hallazgo",frase(b));
  for(const b of cortos)
    va(ult,"hallazgo",`Falta andamio${mias.size>1?" en "+cortoSlot(b.id).toLowerCase():""}: recibió ${b.material.toFixed(0)} UR y la señal pedía ${
      b.pide.toFixed(0)}. Con lo que falta (${b.falta.toFixed(0)} UR) llegaba a ${lee(b.id,b.prop,b.conTodo)}.`);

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
  if(otras.length){
    /* ten toes moving together is one thing that happened, not ten: parts of
       the same family that moved on the same axis are told as the family */
    const fam=new Map();
    for(const [k,v] of otras){ const [id,prop]=k.split("|");
      const g=PIEZA[SLOT[id].k].gr+"|"+prop;
      fam.set(g,[...(fam.get(g)||[]),[k,v,id,prop]]); }
    const items=[];
    for(const [g,ls] of fam){
      const cuenta = ls.length>=3 ? ls.length : 1;
      for(const grupo of cuenta>1 ? [ls] : ls.map(x=>[x])){
        const [k,v,id,prop]=grupo[0];
        const c=causas(s,k,(H[H.length-1].detalle||{})[k]).filter(([,u])=>u*v>0)[0];
        items.push({mag:Math.abs(v),
          t:`${grupo.length>1 ? g.split("|")[0].toLowerCase() : cortoSlot(id).toLowerCase()} ${
            PROP[prop].n.toLowerCase()} ${pct(prop,v)}${grupo.length>1?` y hasta ${pct(prop,grupo[grupo.length-1][1])}`:""}${
            c&&CAT[c[0]]?` (por ${CAT[c[0]].n.toLowerCase()})`:""}`});
      }
    }
    items.sort((a,b)=>b.mag-a.mag);
    va(ult,"colateral","También cambió: "+items.slice(0,3).map(i=>i.t).join(", ")+
      (items.length>3?` y ${items.length-3} más`:"")+".");
  }

  if(termino && s.vivo!==false){
    const fin=Object.entries(etapas).filter(([k,v])=>v && mias.has(k.split("|")[0]))
      .map(([k,v])=>{ const [id,prop]=k.split("|");
        return (mias.size>1?cortoSlot(id).toLowerCase()+" ":"")+PROP[prop].n.toLowerCase()+" "+pct(prop,v)+` (${conReal(id,prop,v,s)})`; });
    va(ult,"final", fin.length ? `Termina con ${fin.join(", ")}.`
      : `Termina sin cambios en ${nombreSlot(pieza||s.cultivo||"").toLowerCase()||"la pieza"}. `+
        (cortos.length || cuentas.some(b=>b.tope) || [...freno].some(k=>k[0]==="t") ? "Algo la frenó: mirá el aviso."
          : cuentas.length ? `La señal llegó a ${cuentas[0].pide.toFixed(0)} de los ${cuentas[0].meta.toFixed(0)} UR que hacen falta.`
          : "La señal no alcanzó: hace falta más dosis o más tomas."));
  }
  const orden={inicio:0,hallazgo:1,vis:2,sintoma:3,crisis:4,decision:5,muerte:6,colateral:7,final:8};
  return out.sort((a,b)=>a.d-b.d || orden[a.tipo]-orden[b.tipo]);
}
