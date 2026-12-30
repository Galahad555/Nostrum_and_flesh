/**
 * The work: which jobs the lab is offered, and what an offer is made of.
 *
 * Every job is written by hand in the bank (`src/data/jobs.js`) and nothing
 * there declares a level or a fee — both are read off the clauses by
 * `difficulty.js` when the offer is built. Reputation decides which two bands
 * the lab hears from. Past the hundred and twenty written jobs the generator
 * below keeps going out of the same pieces.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { CL } from './clauses.js';
import { TRABAJOS } from '../data/jobs.js';
import { puntos, nivelDe, pagoDe } from './difficulty.js';
import { factible, cupoOfertas, alcanzable, desbloqueado, guionActivo, avisarGuion } from './progression.js';
import { SLOTS, SLOT, PIEZA, PROPIEDADES, PROP, UMBRAL, COSTO_BAJA,
         tieneProp, nombreSlot , nomPieza} from '../data/body.js';

/**
 * The five that used to live here are in the job bank now (`src/data/jobs.js`),
 * which is the only place a job is written. They were the same five twice.
 */
export const CONTRATOS = [];

export const CLIENTES = [
 {k:"oficio", n:["Vance Orthotics","Arlt & Sons Foundry","Mazzola Shipyard",
    "Port of Detroit Longshoremen","Pons Lumber"], calor:0, cl:["plazo","sinCrisis"],
  txt:["Trabajo manual pesado. Al cliente no le molesta que se note.",
       "Operarios de turno largo. Quieren rendimiento y lo quieren ya.",
       "Un oficio que desgasta el cuerpo. Vienen a reponer lo que perdieron."]},
 {k:"clinica", n:["Farrell Clinic","Eastside Hospital","Lacross Institute"],
  calor:0, cl:["notoriedad","integridad","sinCrisis"],
  txt:["Paciente privado. Discreción total.",
       "El cliente pide que ningún colega pueda darse cuenta."]},
 {k:"deporte", n:["Hamtramck Athletic Club","Michigan Rowing Federation","Vialli Team"],
  calor:2, cl:["reversible","plazo","cualidad"],
  txt:["Compite en dos meses y pasa control médico.",
       "Quieren rendimiento ahora y que no quede rastro después."]},
 {k:"seguridad", n:["Ironside Security LLC","Brandt Consortium (sin membrete)",
    "Ferry Private Security"], calor:4, cl:["exclusivo","integridad","cualidad"],
  txt:["No preguntan y no quieren que preguntes. Pagan por adelantado.",
       "El sujeto lo ponen ellos. Quieren que aguante."]},
 {k:"estetica", n:["Dalton Aesthetics","Pratt Image Studio","Encargo particular"],
  calor:0, cl:["notoriedad","plazo"],
  txt:["Quiere cambiar cómo se ve y volver al trabajo el lunes.",
       "Es por estética. Paga bien y pregunta poco."]},
 {k:"ciencia", n:["Anselm Research Group","Corktown Physiology Lab"],
  calor:0, cl:["sinCrisis"], paga_fallo:1,
  txt:["Quieren los datos, salga como salga. Pagan igual si el informe es completo.",
       "Estudio de dosis-respuesta. Les sirve tanto un éxito como un fracaso documentado."]}
];

const elegir = a => a[Math.floor(Math.random()*a.length)];
let contador = 1200;
export const contadorMR = n => n===undefined ? contador : (contador = Math.max(contador, n));

/** Every part-and-property a contract could be about, with what it costs to move. */
export function objetivosPosibles(nivel){
  const out=[];
  for(const sl of SLOTS){
    if(PIEZA[sl.k].sis && !["piel","medula","vasos","grasa"].includes(sl.k)) continue;
    for(const pr of PROPIEDADES){
      if(!tieneProp(sl.id,pr.k)) continue;
      for(const dir of [1,-1]){
        const base = UMBRAL[1]*PIEZA[sl.k].esc*(dir<0?COSTO_BAJA[pr.k]:1);
        out.push({id:sl.id, prop:pr.k, dir, base});
      }
    }
  }
  out.sort((a,b)=>a.base-b.base);
  const corte = {1:.35, 2:.60, 3:.82, 4:1}[nivel]||1;
  return out.slice(0, Math.max(6, Math.round(out.length*corte)));
}

export function generarContrato(nivel){
  const cliente = elegir(CLIENTES.filter(c=>nivel>=3 || c.k!=="seguridad"));
  const o = elegir(objetivosPosibles(nivel).filter(x=>alcanzable(x.id,x.prop,x.dir,desbloqueado)));
  const mag = Math.max(1, Math.min(3, Math.round(nivel*0.7)+Math.floor(Math.random()*2)));
  const et = o.dir * mag;
  const dif = UMBRAL[Math.abs(et)-1]*PIEZA[SLOT[o.id].k].esc*(et<0?COSTO_BAJA[o.prop]:1);
  const cl=[]; let mult=1;

  if(Math.random()<0.35){ cl.push(CL.objetivo(o.id,o.prop,et)); mult*=1.18; }
  else cl.push(CL.minimo(o.id,o.prop,et));

  for(const k of cliente.cl.slice().sort(()=>Math.random()-0.5).slice(0,Math.min(cliente.cl.length,nivel))){
    if(k==="plazo"){ const d=16+Math.floor(Math.random()*10); cl.push(CL.plazo(d)); mult*= d<20?1.2:1.08; }
    if(k==="notoriedad"){ const m=[0.8,1.2,1.8][Math.floor(Math.random()*3)];
      cl.push(CL.notoriedad(m)); mult*= m<1?1.4:1.2; }
    if(k==="integridad"){ const m=35+Math.floor(Math.random()*35);
      cl.push(CL.integridad(m)); mult*= m<50?1.3:1.15; }
    if(k==="sinCrisis"){ cl.push(CL.sinCrisis()); mult*=1.1; }
    if(k==="exclusivo"){ cl.push(CL.exclusivo(o.id,o.prop)); mult*=1.45; }
    if(k==="reversible" && PROP[o.prop].rev){ cl.push(CL.reversible(o.id,o.prop)); mult*=1.05; }
    if(k==="cualidad"){
      const c=elegir(["fuerza","destreza","movilidad","resistencia"]);
      cl.push(CL.cualidad(c, Math.random()<0.5?-1:1)); mult*=1.25;
    }
  }

  const pago = Math.round((80000 + dif*900)*mult/5000)*5000;
  return {cod:"MR-"+(contador++), cli:elegir(cliente.n), pago, nivel,
          calor:cliente.calor, pagaFallo:!!cliente.paga_fallo, cliente:cliente.k,
          txt:elegir(cliente.txt), cl,
          resumen:`${PROP[o.prop].n} de ${nomPieza(o.id)} ${et>0?"+":""}${et}`};
}

/** What the lab is offered, and what it is not, by reputation. */
export const nivelPorPrestigio = p => p>=88?5 : p>=66?4 : p>=42?3 : p>=20?2 : p>=8?1 : 0;

/** The two bands a lab of this standing hears from: its own, and the one below. */
export const bandaOfrecida = p => { const n=nivelPorPrestigio(p); return n ? [n-1,n] : [0,1]; };

/**
 * A job from the bank, made into an offer: the level and the fee come out of
 * the clauses, so nothing here can promise what the model will not give.
 */
export function armar(j){
  const p = puntos(j.cl), nv = nivelDe(p);
  return {cod:"MR-"+(contador++), cli:j.cli, txt:j.txt, cl:j.cl, trabajo:j.k,
    nivel:nv, puntos:p, pago:j.pago || pagoDe(p, nv),
    calor:j.calor||0, pagaFallo:!!j.pagaFallo,
    resumen:(j.cl.find(c=>c.slot) ? resumenDe(j.cl.find(c=>c.slot)) : "")};
}
const resumenDe = c => `${PROP[c.prop].n} de ${nomPieza(c.slot)}`;

export function reponerOfertas(){
  G.ofertas = (G.ofertas||[]).filter(o=>o);
  // the scripted opening goes first, and Ray says so once, when it is offered
  const guion = guionActivo();
  if(guion && !G.ofertas.some(o=>o.trabajo===guion.trabajo)){
    if(G.lab.guionAviso!==1){ G.lab.guionAviso = 1; avisarGuion("bienvenida"); }
    G.ofertas.unshift(armar(TRABAJOS.find(j=>j.k===guion.trabajo)));
    if(G.ofertas.length>cupoOfertas()) G.ofertas.pop();
  }
  const banda = bandaOfrecida(G.prestigio||0);
  while(G.ofertas.length<cupoOfertas()){
    const libres = TRABAJOS.filter(j=>banda.includes(j.nv) && factible(j.cl)
      && !(G.usados||[]).includes(j.k) && !G.ofertas.some(o=>o.trabajo===j.k));
    // the bank is 120 jobs deep; past that the lab generates its own
    G.ofertas.push(libres.length
      ? armar(libres[Math.floor(Math.random()*libres.length)])
      : generarContrato(Math.max(1,nivelPorPrestigio(G.prestigio||0))));
  }
}
