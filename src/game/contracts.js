/**
 * The work. Five authored contracts teach the game, then it generates its own
 * out of the same pieces: a client, a part, a property, a direction, a
 * handful of clauses, and a fee computed from how hard all of that is.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { CL } from './clauses.js';
import { SLOTS, SLOT, PIEZA, PROPIEDADES, PROP, UMBRAL, COSTO_BAJA,
         tieneProp, nombreSlot } from '../data/body.js';

export const CONTRATOS = [
 {cod:"MR-0912", cli:"Taller ortopédico Vence", pago:180000, calor:0, nivel:1,
  txt:"Un luthier perdió alcance en la mano izquierda después de un accidente. Lo que lo frena es el meñique: con medio centímetro más vuelve a llegar al traste. Firmó todo.",
  cl:[CL.minimo("menique:i","tamano",2), CL.plazo(25)]},

 {cod:"MR-1184", cli:"Fundición Arlt y Cía.", pago:250000, calor:0, nivel:1,
  txt:"Operarios de colada. Necesitan piel que aguante la radiación térmica. Al cliente no le molesta que se note.",
  cl:[CL.minimo("piel","dureza",2), CL.plazo(22), CL.sinCrisis()]},

 {cod:"MR-2207", cli:"Programa de altura Kessler", pago:520000, calor:1, nivel:2,
  txt:"Expedición a 6.800 m. Quieren más transporte de oxígeno, y que todo vuelva a la normalidad cuando bajen.",
  cl:[CL.minimo("medula","irrigacion",2), CL.reversible("medula","irrigacion"),
      CL.plazo(24), CL.integridad(70)]},

 {cod:"MR-4471", cli:"Consorcio Brandt (sin membrete)", pago:640000, calor:2, nivel:3,
  txt:"Lo mismo que el luthier, pero este sujeto sigue trabajando de cara al público. No puede notársele nada.",
  cl:[CL.objetivo("indice:d","tamano",2), CL.sinVisibles([["indice:d","tamano"]]),
      CL.notoriedad(2.0), CL.plazo(22), CL.integridad(55)]},

 {cod:"MR-7730", cli:"Encargo particular · intermediario", pago:980000, calor:4, nivel:4,
  txt:"No quieren que el sujeto gane nada. Quieren que la mano derecha deje de servirle, y que no se le vea por qué. El intermediario no da más detalles.",
  cl:[CL.minimo("mano:d","fuerza",-3), CL.notoriedad(1.6),
      CL.sinCrisis(), CL.plazo(28)]}
];

export const CLIENTES = [
 {k:"oficio", n:["Taller ortopédico Vence","Fundición Arlt y Cía.","Astillero Mazzola",
    "Cooperativa de estibadores","Maderera Pons"], calor:0, cl:["plazo","sinCrisis"],
  txt:["Trabajo manual pesado. Al cliente no le molesta que se note.",
       "Operarios de turno largo. Quieren rendimiento y lo quieren ya.",
       "Un oficio que desgasta el cuerpo. Vienen a reponer lo que perdieron."]},
 {k:"clinica", n:["Clínica Ferrer","Sanatorio del Este","Instituto Lacroze"],
  calor:0, cl:["notoriedad","integridad","sinCrisis"],
  txt:["Paciente privado. Discreción total.",
       "El cliente pide que ningún colega pueda darse cuenta."]},
 {k:"deporte", n:["Club Atlético Sarandí","Federación de remo","Equipo Vialtti"],
  calor:2, cl:["reversible","plazo","cualidad"],
  txt:["Compite en dos meses y pasa control médico.",
       "Quieren rendimiento ahora y que no quede rastro después."]},
 {k:"seguridad", n:["Seguridad Patagonia SRL","Consorcio Brandt (sin membrete)",
    "Custodia privada Ferreyra"], calor:4, cl:["exclusivo","integridad","cualidad"],
  txt:["No preguntan y no quieren que preguntes. Pagan por adelantado.",
       "El sujeto lo ponen ellos. Quieren que aguante."]},
 {k:"estetica", n:["Consultorio Dalmasso","Estudio de imagen Prat","Encargo particular"],
  calor:0, cl:["notoriedad","plazo"],
  txt:["Quiere cambiar cómo se ve y volver al trabajo el lunes.",
       "Es por estética. Paga bien y pregunta poco."]},
 {k:"ciencia", n:["Grupo de investigación Anselmi","Cátedra de fisiología aplicada"],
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
  const o = elegir(objetivosPosibles(nivel));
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
          resumen:`${PROP[o.prop].n} de ${nombreSlot(o.id).toLowerCase()} ${et>0?"+":""}${et}`};
}

export const nivelPorPrestigio = p => p>=70?4 : p>=40?3 : p>=15?2 : 1;

export function reponerOfertas(){
  G.ofertas = (G.ofertas||[]).filter(o=>o);
  while(G.ofertas.length<3){
    const sinUsar = CONTRATOS.filter(c=>!(G.usados||[]).includes(c.cod)
      && !G.ofertas.some(o=>o.cod===c.cod));
    G.ofertas.push(sinUsar.length ? sinUsar[0]
      : generarContrato(nivelPorPrestigio(G.prestigio||0)));
  }
}
