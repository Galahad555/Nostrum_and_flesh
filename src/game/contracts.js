/**
 * The work. Five authored contracts teach the game, then it generates its own
 * out of the same pieces: a client, a trait, a handful of clauses and a fee
 * computed from how hard all of that actually is.
 *
 * Three offers sit on the board at a time. Taking one does not burn the
 * others; letting one expire does.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { CL } from './clauses.js';
import { RASGOS, DEPENDE } from '../data/traits.js';

/** The opening five. Hand-written, in order, and each one verified solvable. */
export const CONTRATOS = [
 {cod:"MR-0912", cli:"Taller ortopédico Vence", pago:180000, calor:0, nivel:1,
  txt:"Un luthier perdió alcance en la mano izquierda después de un accidente. Quiere recuperarlo. Firmó todo.",
  cl:[CL.minimo("Falanges alargadas",2), CL.plazo(25)]},
 {cod:"MR-1184", cli:"Fundición Arlt y Cía.", pago:240000, calor:0, nivel:1,
  txt:"Operarios de colada. Necesitan piel que aguante la radiación térmica. Al cliente no le molesta que se note.",
  cl:[CL.minimo("Piel engrosada",2), CL.plazo(22), CL.sinCrisis()]},
 {cod:"MR-2207", cli:"Programa de altura Kessler", pago:510000, calor:1, nivel:2,
  txt:"Expedición a 6.800 m. Quieren más transporte de oxígeno, y que vuelva a la normalidad cuando bajen.",
  cl:[CL.minimo("Eritrocitosis",2), CL.reversible("Eritrocitosis"),
      CL.plazo(22), CL.integridad(65)]},
 {cod:"MR-4471", cli:"Consorcio Brandt (sin membrete)", pago:620000, calor:2, nivel:3,
  txt:"Mismo procedimiento que el del luthier, pero este sujeto sigue trabajando de cara al público. Nadie puede notarle nada.",
  cl:[CL.objetivo("Falanges alargadas",2), CL.sinVisibles(), CL.plazo(20), CL.integridad(40)]},
 {cod:"MR-7730", cli:"Encargo particular · intermediario", pago:1150000, calor:3, nivel:4,
  txt:"Idéntico al anterior. Con un detalle: el sujeto pasa un control médico completo en tres semanas.",
  cl:[CL.objetivo("Falanges alargadas",2), CL.exclusivo("Falanges alargadas"),
      CL.plazo(26), CL.sinCrisis(), CL.indetectable(34)]}
];

/** Who pays, what they care about, and how much attention they attract. */
export const CLIENTES = [
 {k:"oficio", n:["Taller ortopédico Vence","Fundición Arlt y Cía.","Astillero Mazzola",
    "Cooperativa de estibadores","Maderera Pons"], calor:0, cl:["plazo","sinCrisis"],
  txt:["Trabajo manual pesado. Al cliente no le molesta que se note.",
       "Operarios de turno largo. Quieren rendimiento y lo quieren ya.",
       "Un oficio que desgasta el cuerpo. Vienen a reponer lo que perdieron."]},
 {k:"clinica", n:["Clínica Ferrer","Sanatorio del Este","Instituto Lacroze"],
  calor:0, cl:["sinVisibles","integridad","sinCrisis"],
  txt:["Paciente privado. Discreción total: no puede notarse nada.",
       "El cliente pide que ningún colega pueda darse cuenta."]},
 {k:"deporte", n:["Club Atlético Sarandí","Federación de remo","Equipo Vialtti"],
  calor:2, cl:["indetectable","reversible","plazo"],
  txt:["Compite en dos meses y pasa control antidoping.",
       "No puede dejar rastro en un análisis de rutina. Lo demás no importa."]},
 {k:"seguridad", n:["Seguridad Patagonia SRL","Consorcio Brandt (sin membrete)",
    "Custodia privada Ferreyra"], calor:4, cl:["minimo","integridad","exclusivo"],
  txt:["No preguntan y no quieren que preguntes. Pagan por adelantado.",
       "El sujeto lo ponen ellos. Quieren que aguante."]},
 {k:"particular", n:["Encargo particular","Encargo particular · intermediario"],
  calor:1, cl:["plazo"],
  txt:["Alguien que juntó el dinero y vino solo.",
       "Lo pide para sí mismo. Sabe exactamente lo que quiere."]},
 {k:"ciencia", n:["Grupo de investigación Anselmi","Cátedra de fisiología aplicada"],
  calor:0, cl:["sinCrisis"], paga_fallo:1,
  txt:["Quieren los datos, salga como salga. Pagan igual si el informe es completo.",
       "Estudio de dosis-respuesta. Les sirve tanto un éxito como un fracaso bien documentado."]}
];

const elegir = a => a[Math.floor(Math.random()*a.length)];
let contador = 1200;

/** How much work a trait at a given stage really is. */
function dificultad(g, et){
  const u = g.u[et-1];
  const deps = (DEPENDE[g.n]||[]).length;
  return u * (1 + 0.40*deps) * (g.and ? 1.15 : 1);
}

/** Traits a tier is allowed to ask for: harder ones come later. */
export function rasgosDeNivel(n){
  const orden = RASGOS.slice().sort((a,b)=>dificultad(a,2)-dificultad(b,2));
  const corte = {1:6, 2:11, 3:15, 4:RASGOS.length}[n] || RASGOS.length;
  return orden.slice(0, corte);
}

export function generarContrato(nivel){
  const cliente = elegir(CLIENTES.filter(c=>nivel>=3 || c.k!=="seguridad"));
  const g = elegir(rasgosDeNivel(nivel));
  const et = Math.min(4, 1 + Math.floor(Math.random()*Math.min(3,nivel)));
  const cl = [], etiquetas = [];
  let mult = 1;

  if(Math.random()<0.4){ cl.push(CL.objetivo(g.n,et)); etiquetas.push("exacto"); mult*=1.15; }
  else cl.push(CL.minimo(g.n,et));

  const extras = Math.min(cliente.cl.length, nivel);
  for(const k of cliente.cl.slice().sort(()=>Math.random()-0.5).slice(0,extras)){
    if(k==="plazo"){ const d=16+Math.floor(Math.random()*10); cl.push(CL.plazo(d)); mult*=d<20?1.2:1.08; }
    if(k==="sinVisibles" && g.vis>4){ cl.push(CL.sinVisibles()); mult*=1.25; }
    if(k==="sinVisibles" && g.vis<=4){ cl.push(CL.sinVisibles([g.n])); mult*=1.22; }
    if(k==="integridad"){ const m=35+Math.floor(Math.random()*35); cl.push(CL.integridad(m)); mult*=m<50?1.3:1.15; }
    if(k==="sinCrisis"){ cl.push(CL.sinCrisis()); mult*=1.1; }
    if(k==="indetectable"){ const u=20+Math.floor(Math.random()*20); cl.push(CL.indetectable(u)); mult*=1.5; }
    if(k==="reversible" && g.rev){ cl.push(CL.reversible(g.n)); mult*=1.05; }
    if(k==="exclusivo"){ cl.push(CL.exclusivo(g.n)); mult*=1.45; }
    if(k==="minimo" && Math.random()<0.5){
      const otro = elegir(rasgosDeNivel(nivel).filter(x=>x.n!==g.n));
      cl.push(CL.prohibido(otro.n)); mult*=1.1;
    }
  }

  const pago = Math.round((90000 + dificultad(g,et)*450) * mult / 5000) * 5000;
  return {cod:"MR-"+(contador++), cli:elegir(cliente.n), pago, nivel,
          calor:cliente.calor, pagaFallo:!!cliente.paga_fallo, cliente:cliente.k,
          pedido:g.n, txt:elegir(cliente.txt), cl};
}

/** Tier opens with reputation: stage 4 work does not go to a new laboratory. */
export const nivelPorPrestigio = p => p>=70?4 : p>=40?3 : p>=15?2 : 1;

/** Keep three offers on the board, authored ones first. */
export function reponerOfertas(){
  G.ofertas = (G.ofertas||[]).filter(o=>o);
  while(G.ofertas.length<3){
    const sinUsar = CONTRATOS.filter(c=>!(G.usados||[]).includes(c.cod)
      && !G.ofertas.some(o=>o.cod===c.cod));
    G.ofertas.push(sinUsar.length ? sinUsar[0]
      : generarContrato(nivelPorPrestigio(G.prestigio||0)));
  }
}
