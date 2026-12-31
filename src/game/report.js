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
         NECESITA_ANDAMIO, pct, lee, MEDIBLE, partes, slotDe , nomCorto, nomPieza, nomProp} from '../data/body.js';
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
  const [id,prop]=partes(key), dir=d.pide<0?-1:1, pide=Math.abs(d.pide);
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
    // the ceilings explain where the part is heading; it may still be on the way
    cierra: Math.abs(piso-Math.abs(d.et===undefined?et:d.et))<0.12
      || (piso<MEDIBLE && Math.abs(d.et===undefined?et:d.et)<MEDIBLE), material, tope:d.tope||null, llega,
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
  const pz=nomPieza(b.id), quiere=lee(b.id,b.prop,b.conTodo);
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

/* what a change looks like to whoever is measuring, [down, up] */
const SENAS = {
  tamano:["Se ve flojo, como sobrado.","Está tirante."],
  dureza:["Al apretar cede más.","Al apretar está más firme."],
  fuerza:["Responde flojo al estímulo.","Responde con más fuerza."],
  movilidad:["Se nota rígido.","Se mueve más suelto."],
  sensibilidad:["Casi no responde al roce.","Salta al menor roce."],
  irrigacion:["El color se apaga.","Toma más color."]
};
const FRENOS = { riego:"Lo nuevo se ve pálido.", hueso:"La base cede al apretar, como sin apoyo.",
  andamio:"Lo que crece se ve fino." };

/** One part's value as the notebook writes it: a ruler where there is one. */
const lectura = (id,prop,e,s) => { const r=enReal(id,prop,e,s);
  return prop==="tamano" ? {v:r.ahora, u:" "+r.u} : {v:pct(prop,e), u:""}; };
const resta = (a,b) => { const d=Math.round((parseFloat(a)-parseFloat(b))*10)/10;
  return (d>0?"+":"")+d.toFixed(1); };

/**
 * The measurement notebook: what was seen, cycle by cycle, without causes.
 * Built from the history, so a later day only adds to it.
 *
 * @param s        subject with its log and history
 * @param pieza    the part the test was aimed at
 * @param termino  true once the test is over
 * @param detallista  the technician is measuring and writes the share too
 * @returns entries {d, hasta?, tipo, t:[lines]} in order
 */
export function bitacora(s, pieza, termino, detallista){
  const H=s.historia||[], log=s.log||[], mias=buscadas(s,pieza), out=[];
  const mia = k => mias.has(slotDe(k));
  const claves=[...new Set(H.flatMap(h=>Object.keys(h.etapa||{}).filter(mia)))];
  const antes={}, dicho=new Set(), familias=new Set();
  const una = (marca,lineas,t) => { if(!dicho.has(marca)){ dicho.add(marca); lineas.push(t); } };
  let tomas=0;
  for(const h of H){
    const lineas=[];
    for(const l of log) if(l.d===h.dia && l.tipo==="dosis") lineas.push(`Toma ${++tomas}.`);
    for(const k of claves){
      const [id,prop]=partes(k), e=(h.etapa||{})[k]||0;
      const previa=antes[k]||lectura(id,prop,0,s), hoy=lectura(id,prop,e,s);
      const nombre=mias.size>1 ? mayus(nomCorto(id))+": " : "";
      if(hoy.v!==previa.v){
        antes[k]=hoy;
        lineas.push(prop==="tamano"
          ? `${nombre}${hoy.v}${hoy.u} (${resta(hoy.v,previa.v)}${detallista?", "+pct(prop,e)+" en total":""}).`
          : `${nombre}${mayus(nomProp(prop))} ${hoy.v}.`);
        const sube=parseFloat(hoy.v)>parseFloat(previa.v);
        if(SENAS[prop]) una(k+sube, lineas, SENAS[prop][sube?1:0]);
      }
      // the sign of a brake shows once the part has got as far as it can
      const d=(h.detalle||{})[k];
      // (a saved record drops `et` once the part is there)
      if(d && (d.et===undefined || Math.abs(e)>=Math.abs(d.et)-0.1)){
        if(d.tope) una("f"+k, lineas, FRENOS[d.tope]);
        else if(d.pide>0 && NECESITA_ANDAMIO(prop,1) && d.pide>d.material*1.08 && e>=MEDIBLE)
          una("f"+k, lineas, FRENOS.andamio);
      }
    }
    /* anything else, the first time it can be read; a family counts as one */
    const nuevas=[];
    for(const [k,e] of Object.entries(h.etapa||{})){
      if(mia(k) || Math.abs(e)<MEDIBLE) continue;
      const [id,prop]=partes(k), g=PIEZA[SLOT[id].k].gr+"|"+prop;
      if(familias.has(g)) continue;
      familias.add(g);
      nuevas.push(`${nomCorto(id)} (${nomProp(prop)} ${pct(prop,e)})`);
    }
    if(nuevas.length) lineas.push("Ojo, cambió algo más: "+nuevas.slice(0,3).join(", ")+
      (nuevas.length>3?` y ${nuevas.length-3} cosas más`:"")+".");
    for(const l of log) if(l.d===h.dia && ["sintoma","crisis","muerte","decision"].includes(l.tipo)) lineas.push(l.t);

    const ultima=out[out.length-1];
    if(lineas.length) out.push({d:h.dia, tipo:"medida", t:lineas});
    else if(ultima && ultima.tipo==="quieto") ultima.hasta=h.dia;
    else out.push({d:h.dia, hasta:h.dia, tipo:"quieto", t:["Sin cambios."]});
  }
  if(termino && s.vivo!==false && H.length){
    const fin=claves.map(k=>{ const [id,prop]=partes(k), e=(H[H.length-1].etapa||{})[k]||0;
      const a=lectura(id,prop,0,s), b=lectura(id,prop,e,s);
      if(a.v===b.v) return "";
      const n=mias.size>1?mayus(nomCorto(id))+", ":"";
      return prop==="tamano" ? `${n}de ${a.v} a ${b.v}${b.u}` : `${n}${nomProp(prop)} ${b.v}`; }).filter(Boolean);
    out.push({d:H[H.length-1].dia, tipo:"final", t:[fin.length ? `Fin: ${fin.join("; ")}.` : "Fin: sin cambios."]});
  }
  return out;
}

/** What the physiologist writes under the notebook: the cause, in numbers. */
export function notaClinica(s, pieza){
  const H=s.historia||[]; if(!H.length) return [];
  const h=H[H.length-1], mias=buscadas(s,pieza);
  const cuentas=Object.keys(h.detalle||{}).filter(k=>mias.has(slotDe(k)))
    .map(k=>balance(k,h.detalle[k],(h.etapa||{})[k]||0)).filter(Boolean);
  return [
    ...cuentas.filter(b=>b.tope).map(frase),
    ...cuentas.filter(b=>b.usa && !b.tope && Math.abs(b.conTodo)>Math.abs(b.et)+0.1).map(b=>
      `Falta andamio: recibió ${b.material.toFixed(0)} UR y la señal pedía ${b.pide.toFixed(0)}. Con el resto llegaba a ${lee(b.id,b.prop,b.conTodo)}.`)
  ].filter(Boolean);
}
