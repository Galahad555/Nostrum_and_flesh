/**
 * What makes a job hard, and therefore what level it is and what it pays.
 *
 * The level is not written next to a job: it is read off the job. A number
 * typed by hand drifts the moment the model changes — a finger that used to
 * take five times the signal, a brake that moved — and then the game is
 * offering a beginner something nobody can do. So every job declares its
 * clauses and nothing else, and `puntos` adds up what those clauses cost.
 *
 * `docs/missions.md` is the same thing in words, and it is the document to
 * read before writing a job. Each rule here matches a paragraph there; if one
 * changes, both change.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { PIEZA, SLOT, PROP, umbralDe, tieneProp, NECESITA_ANDAMIO, enReal } from '../data/body.js';
import { HOLGURA } from '../engine/simulate.js';

/** Where each level starts. The bands are in `docs/missions.md`. */
export const BANDAS = [
  {nv:0, desde:0,    n:"Mandado"},
  {nv:1, desde:2.8,  n:"Simple"},
  {nv:2, desde:6.7,  n:"Con condiciones"},
  {nv:3, desde:12.0, n:"Fino"},
  {nv:4, desde:22.0, n:"Difícil"},
  {nv:5, desde:38.0, n:"Casi imposible"}
];
export const ROMANO = ["0","I","II","III","IV","V"];

/** Does this part have blood or bone of its own to carry what is being grown? */
const traeRiego = id => tieneProp(id,"irrigacion");
const traeHueso = id => tieneProp(id,"dureza");

/**
 * What one target costs: the signal it needs, what it needs to build with,
 * and whether the body will brake it before it gets there.
 */
export function puntosObjetivo(slot, prop, etapa, exacto){
  const ur = umbralDe(slot, prop, etapa);
  /* How much is asked for matters more than how big the part is. +4 is hard on
     a finger and on a thigh; the thigh only needs a bigger glass. So the
     magnitude leads and the signal comes in under a square root — otherwise a
     digit, which moves with 8 UR, reads as free work. */
  let p = 0.85*Math.pow(Math.abs(etapa),1.35) + Math.sqrt(ur)/6;
  if(NECESITA_ANDAMIO(prop, Math.sign(etapa))) p *= 1.25;   // and the material for it
  // past the brake you have to bring irrigation (or bone) with you
  if(prop==="tamano" && etapa > HOLGURA){
    p += traeRiego(slot) ? 2.0 : 3.2;
    if(!traeHueso(slot)) p += 0.8;
  }
  if(exacto) p += 2.0;                             // landing on a number, not past it
  return p;
}

/** What each clause adds, over and above its target. */
export function puntosClausula(c, objetivos){
  const vis = objetivos.length ? Math.max(...objetivos.map(o=>PIEZA[SLOT[o[0]].k].vis)) : 0.5;
  switch(c.tipo){
    case "estetica":
      if(c.k==="sinVisibles")  return 1.2 + 3.4*vis;
      if(c.k==="notoriedad")   return Math.max(0, (2.6 - c.a[0]) * 2.2);
      if(c.k==="reversible")   return 0.6;
      return 1;
    case "integridad":
      if(c.k==="sinCrisis")    return 1.0;
      return Math.max(0, (80 - c.a[0]) / 14);
    case "prohibicion":        return 4.2;          // not touching anything else, with 54 slots
    case "plazo":              return c.a[0] < 18 ? 2.2 : c.a[0] < 22 ? 1.1 : 0.3;
    case "objetivo":
      if(c.k==="cualidad")     return 1.4 + Math.abs(c.a[1])*1.6;
      return 0;                                     // a target is scored as a target
    default:                   return 0;
  }
}

/** The whole job, in points. */
export function puntos(cl){
  const objetivos = cl.filter(c=>c.slot && c.prop && (c.etapa!==undefined || c.cm!==undefined))
    .map(c=>[c.slot, c.prop, c.etapa!==undefined ? c.etapa : enEtapas(c.slot,c.prop,c.cm), c.k==="objetivo"]);
  let p = 0;
  for(const [slot,prop,etapa,exacto] of objetivos) p += puntosObjetivo(slot,prop,etapa,exacto);
  if(objetivos.length > 1) p += 1.2*(objetivos.length-1);   // doing two things at once
  for(const c of cl) p += puntosClausula(c, objetivos);
  return Math.round(p*10)/10;
}

/**
 * Centimetres, as the reference body measures them, turned into magnitude.
 * Read off the measurement and not off the printed change: the printed one is
 * rounded to a decimal, and a centimetre of index finger came out as exactly
 * the brake instead of just past it, so the brake never charged for itself.
 */
export function enEtapas(slot, prop, cm){
  const med = PIEZA[SLOT[slot].k].med;
  const paso = med && prop==="tamano" ? med[1]*PROP[prop].paso/100
             : Math.abs(parseFloat(enReal(slot, prop, 1).cambio));
  return paso ? cm/paso : cm;
}

export const nivelDe = p => BANDAS.filter(b=>p>=b.desde).pop().nv;

/**
 * What it pays. Harder work pays more, and the higher bands pay more per point
 * because the lab that can take them has a payroll.
 */
export const pagoDe = (p, nv) =>
  Math.round((55000 + p*34000) * (1 + (nv===undefined?nivelDe(p):nv)*0.07) / 5000) * 5000;
