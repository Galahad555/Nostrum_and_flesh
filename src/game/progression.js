/**
 * The campaign: what the laboratory has done, what that lets it claim, what is
 * on the shelf because of it, and what the file brings down on it.
 *
 * State lives in `G.lab` (`G.campana` is taken: it parks the save while the
 * free lab is open). No `G.lab` at all means nothing is locked, which is what
 * the model tests want.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { PAQUETES, TIERS, HITOS, NOMBRES_SUJETO } from '../data/progression.js';
import { ESCENAS, ACTOS, FINALES, AVISO_INSPECCION, PRIMER_ENCARGO } from '../data/story.js';
import { CAT } from '../data/reagents.js';
import { PIEZA, SLOT, PROP, NECESITA_ANDAMIO } from '../data/body.js';
import { TRABAJOS } from '../data/jobs.js';

/** A fresh campaign. `veterano` is a save from before there was one. */
export function nuevoLab(veterano){
  return {cuaderno:{}, semanas:0, faltan:{},
    guion:0, guionAviso:-1, guionCerrado:0, contactos:0, plantel:0,tier:veterano?5:0, hitos:[], paquetes:["base"], veterano:!!veterano, nombre:"",
    cultivos:0, racha:0, muertes:0, veteranos:0, limpias:0, ingresos:0, calma:0,
    porNivel:[0,0,0,0,0,0], dias:0, ultimaInsp:-15, avisada:false, helix:null, final:null};
}
const lab = () => (typeof G!=="undefined" && G.lab) || null;
export const todoAbierto = () => !lab() || lab().veterano;

export function desbloqueado(k){
  if(todoAbierto() || (G.sandbox && lab().final)) return true;
  return lab().paquetes.some(p=>PAQUETES[p].includes(k));
}
export const nombreSujeto = cod => NOMBRES_SUJETO[(+String(cod).replace(/\D/g,"")||0)%NOMBRES_SUJETO.length];

/* ---------- lo que se puede pedir ---------- */

/** Is there, among these reagents, a way to move this property of this part that way? */
export function alcanzable(slot, prop, dir, hay){
  const tej = Object.keys(PIEZA[SLOT[slot].k].tej).filter(t=>PROP[prop].tej.includes(t));
  const toca = k => tej.some(t=>(CAT[k].af||{})[t]>0);
  const mueve = Object.keys(CAT).some(k=>hay(k) && toca(k)
    && (CAT[k].ejes||[]).some(e=>e[0]===prop && Math.sign(e[1])===dir));
  if(!mueve) return false;
  return !(dir>0 && NECESITA_ANDAMIO(prop,dir))
    || Object.keys(CAT).some(k=>hay(k) && CAT[k].mec==="andamio" && toca(k));
}
/** A job the current shelf can at least attempt: every ask has something that pushes it. */
export const factible = (cl, hay) => cl.every(c=>{
  const dir = Math.sign(c.cm || c.etapa || 0);
  return !c.slot || !dir || alcanzable(c.slot, c.prop, dir, hay||enMercado);
});

/* ---------- topes que pone la escala del laboratorio ---------- */
export const cupoPlantel  = () => todoAbierto() ? 4 : Math.min(4, 1+lab().tier+(lab().plantel||0));
export const topeBancadas = () => todoAbierto() ? Infinity : 2+lab().tier;
export const topeCamillas = () => todoAbierto() ? Infinity : 1+lab().tier;
export const cupoOfertas  = () => !lab() ? 3
  : (G.expediente>=70 ? 1 : G.expediente>=40 ? 2 : 3) + (lab().contactos||0);
export const libreAbierto = () => todoAbierto() || lab().tier>=3 || !!lab().final;

/* ---------- los hitos ---------- */
const MEDIDAS = {
  entregas:  [()=>G.hechos||0,                     "entregas"],
  nivel1:    [()=>sumaDesde(1),                    "encargos de categoría I o más"],
  nivel3:    [()=>sumaDesde(3),                    "encargos de categoría III o más"],
  nivel4:    [()=>sumaDesde(4),                    "encargos de categoría IV o más"],
  nivel5:    [()=>sumaDesde(5),                    "encargo de categoría V"],
  cultivos:  [()=>lab().cultivos,                  "cultivos terminados"],
  racha:     [()=>lab().racha,                     "entregas seguidas sin una muerte"],
  veteranos: [()=>lab().veteranos,                 "sujeto tratado dos veces"],
  limpias:   [()=>lab().limpias,                   "entregas de categoría II o más sin cambios a la vista que no se pidieron"],
  ingresos:  [()=>lab().ingresos,                  "cobrados por encargos"],
  prestigio: [()=>G.prestigio,                     "de prestigio"],
  calma:     [()=>lab().calma,                     "días seguidos con expediente menor a 15"]
};
const sumaDesde = n => lab().porNivel.slice(n).reduce((a,x)=>a+x,0);

/** Where a milestone stands. */
export function progreso(h){
  const [leer, unidad] = MEDIDAS[h.pide];
  const hecho = lab().hitos.includes(h.k);
  const va = hecho ? h.cuanto : Math.min(h.cuanto, leer());
  return {hecho, va, de:h.cuanto, unidad, cumple:!hecho && va>=h.cuanto};
}
export const hitosDe = tier => HITOS.filter(h=>h.tier===tier);
/** Milestones of the tier in play that are met and unpaid. */
export const porReclamar = () => todoAbierto() ? []
  : hitosDe(lab().tier).filter(h=>progreso(h).cumple);
/** The one to show on the home screen: claimable first, then the closest. */
export function proximo(){
  if(todoAbierto() || lab().final) return null;
  const abiertos = hitosDe(lab().tier).filter(h=>!progreso(h).hecho);
  const parte = h => { const p=progreso(h); return p.va/p.de; };
  return abiertos.sort((a,b)=>parte(b)-parte(a))[0] || null;
}

const firmar = t => t.replace("{n}, ", lab().nombre ? lab().nombre+", " : "");

/** Pay for a met milestone and open what it promises. `bando` settles Helix. */
export function reclamar(k, bando){
  const h = HITOS.find(x=>x.k===k);
  if(!h || todoAbierto() || h.tier!==lab().tier || !progreso(h).cumple || h.costo>G.caja) return false;
  if(h.abre.helix && !["absorber","quebrar"].includes(bando)) return false;
  if(h.costo) gastar(h.costo, "Instalación · "+h.n);
  lab().hitos.push(h.k);
  if(h.abre.paquete) lab().paquetes.push(h.abre.paquete);
  if(h.abre.bancada) G.bancadas += h.abre.bancada;
  if(h.abre.camilla) G.camillas += h.abre.camilla;
  if(h.abre.contactos) lab().contactos += h.abre.contactos;
  if(h.abre.plantel) lab().plantel += h.abre.plantel;
  if(h.abre.caja) ingresar(h.abre.caja, "Aporte · "+h.n);
  if(h.abre.helix) lab().helix = bando;
  for(const [de,asunto,texto] of ESCENAS[h.k]) escribir(asunto, firmar(texto), "bueno", de);
  if(h.abre.final) terminar(G.expediente<15 && lab().muertes<=2 ? "limpio" : "red");
  else if(hitosDe(lab().tier).every(x=>lab().hitos.includes(x.k))){
    lab().tier++;
    const [de,asunto,cuerpo] = ACTOS[lab().tier];
    escribir(asunto, cuerpo, "bueno", de);
  }
  return true;
}
function terminar(cual){
  lab().final = cual;
  escribir(FINALES[cual][0], FINALES[cual][1], cual==="sotano"?"malo":"bueno", "Operaciones");
}

/* ---------- lo que el laboratorio hace ---------- */
export function anotarCultivo(){ if(lab()) lab().cultivos++; }
/** Every reagent a culture really used goes in the notebook, once per culture. */
export function anotarFormula(formula){
  if(!lab()||!formula) return;
  lab().cuaderno = lab().cuaderno||{};
  for(const [k,v] of Object.entries(formula)) if(v>0)
    lab().cuaderno[k] = (lab().cuaderno[k]||0)+1;
}
export function anotarSujeto(s){
  if(!lab()) return;
  if(!s.vivo){ lab().muertes++; lab().racha=0; }
  else if(s.usos===2) lab().veteranos++;
}
/** A contract was delivered and paid. */
export function anotarEntrega(c, pago, limpio){
  if(!lab()) return;
  lab().ingresos += pago; lab().racha++;
  lab().porNivel[c.nivel||0]++;
  if(limpio && (c.nivel||0)>=2) lab().limpias++;
  if(c && c.trabajo===PRIMER_ENCARGO.trabajo) avisarGuion("cierre");
}

/* ---------- el expediente ---------- */
const MULTA = {alta:60000, critica:150000};

/** Once per calendar day: the file cools a little, and somebody may knock. */
export function diaDeCampana(){
  const l = lab(); if(!l) return;
  l.dias++;
  if(l.dias%5===0 && G.expediente>0) subirExpediente(-1);
  l.calma = G.expediente<15 ? l.calma+1 : 0;
  if(G.expediente>=100) return allanar();
  if(G.expediente<40){ l.avisada=false; return; }
  if(l.dias-l.ultimaInsp<15) return;
  l.ultimaInsp = l.dias;
  if(!l.avisada){
    l.avisada = true;
    const [de,asunto,texto] = AVISO_INSPECCION;
    escribir(asunto, texto, "malo", de);
    return;
  }
  const grave = G.expediente>=70, monto = grave ? MULTA.critica : MULTA.alta;
  gastar(monto, "Multa de la inspección");
  if(grave) subirPrestigio(-5);
  escribir("Inspección", `Multa de ${fmt(monto)}.${grave?" Y algunos clientes ya se enteraron.":""}`,
    "malo", "Inspector Dana Keller");
}
/** The raid: the lab goes back to a basement. */
function allanar(){
  const viejo = lab(), nuevo = nuevoLab(viejo.veterano);
  nuevo.nombre = viejo.nombre; nuevo.dias = viejo.dias; nuevo.muertes = viejo.muertes;
  G.lab = nuevo;
  G.plantel = []; G.bancadas = 2; G.camillas = 1; G.corridas = []; G.sujetos = [];
  G.sujetoSel = null; G.expediente = 30; G.purificado = {};
  if(G.caja>0) gastar(G.caja, "Incautado en el allanamiento");
  ingresar(150000, "Lo que quedaba escondido");
  G.partes = Object.fromEntries(Object.keys(CAT).map(k=>[k,0]));
  Object.assign(G.partes, {retinoico:1.0, hidroxiapatita:1.4, salina:1.0});
  terminar("sotano");
}

/**
 * The scripted opening: one fixed job. `guion` is 0 until it is accepted and
 * 1 after; the offer itself is the only thing the campaign asks of the bank.
 */
export function guionActivo(){
  const l = G.lab; if(!l || l.veterano || l.guion) return null;
  if((G.usados||[]).includes(PRIMER_ENCARGO.trabajo)){ l.guion = 1; return null; }
  return PRIMER_ENCARGO;
}

/** Ray's two mails around the opening job: how it works, then what it was worth. */
export function avisarGuion(paso){
  const [asunto, texto] = PRIMER_ENCARGO[paso];
  const l = lab();
  if(paso==="cierre"){ if(l.guionCerrado) return; l.guionCerrado = 1; }
  escribir(asunto, firmar(texto), "bueno", PRIMER_ENCARGO.de);
}

/** The week's news. Each one lands on a Monday and does one thing to the lab. */
const NOVEDADES = [
  {asunto:"Control en el barrio", texto:"Un inspector pasó por la cuadra y miró el depósito. No encontró nada, pero lo anotó.",
   efecto:()=>subirExpediente(4)},
  {asunto:"Proveedor sin stock", texto:"Un proveedor de reactivos dejó de atender. Uno de tus reactivos no se consigue por dos semanas.",
   efecto:(l)=>{ const libres=cortables(); if(!libres.length) return "";
     const k=libres[Math.floor(Math.random()*libres.length)];
     l.faltan[k]=l.semanas+2; return `Es ${CAT[k].n}.`; }, hay:()=>cortables().length>0},
  {asunto:"Helix pide datos", texto:"Helix ofrece pagar por los datos de tus cultivos. Es poca plata, pero entra sin hacer nada.",
   efecto:()=>ingresar(40000,"Datos vendidos a Helix"), hay:()=>lab().cultivos>0},
  {asunto:"Semana tranquila", texto:"No hay nada que reportar.", efecto:()=>{}, muda:true}
];
/** Called once per calendar day; acts only on Mondays, and only in the campaign. */
export function semanaNueva(){
  const l = lab();
  if(!l || l.veterano) return;
  const f = G.fecha, lunes = new Date(f.a, f.m-1, f.d).getDay()===1;
  if(!lunes) return;
  l.semanas++;
  const posibles = NOVEDADES.filter(x=>!x.hay||x.hay());
  const n = posibles[Math.floor(Math.random()*posibles.length)];
  const extra = n.efecto(l);
  if(!n.muda) avisar(n.asunto, n.texto+(extra?" "+extra:""), "aviso");
}
/** A reagent that the supplier has cut off, until its week comes back. */
export const faltaReactivo = k => { const l=lab(); return !!(l && l.faltan && l.faltan[k]>l.semanas); };
/** On the shelf of the world: unlocked, and the supplier still sells it. */
export const enMercado = k => desbloqueado(k) && !faltaReactivo(k);
/** Reagents a supplier may cut without stranding the opening job, the active
 *  contract or anything on the board. */
export function cortables(){
  const guion = guionActivo(), inicial = guion && TRABAJOS.find(t=>t.k===guion.trabajo);
  const pedidos = [...(G.ofertas||[]), G.activo, inicial].filter(c=>c&&c.cl);
  return Object.keys(CAT).filter(k=>enMercado(k)
    && pedidos.every(c=>!factible(c.cl) || factible(c.cl, x=>x!==k&&enMercado(x))));
}
