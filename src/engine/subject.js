/**
 * Subject model. Every subject differs in sensitivity, organ fragility,
 * nutrition and reserve, so an identical protocol lands differently on each.
 *
 * State is held per (slot, property): a signed exposure in UR and the signed
 * stage it has reached, from -4 to +4. A fresh subject is all zeroes, which
 * is what "untreated" means.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { ORGANOS, cero } from '../data/tissues.js';
import { SLOTS, PROPIEDADES, tieneProp, MEDIBLE, partes } from '../data/body.js';
import { nuevoFisico, respuesta, reservas } from '../data/physique.js';

export function nuevoSujeto(cod,edad,patron){
  // a subject is a body first: their measurements, how they answer a dose and
  // what their organs hold all come out of it, instead of three loose numbers
  const fisico = nuevoFisico(edad===undefined?30:edad, patron);
  const r = patron ? {sens:1, nutricion:1, fragil:1} : respuesta(fisico);
  const s={cod, edad:fisico.edad, fisico, vivo:true, crisis:[], auc:{}, etapa:{},
    carga:cero(),
    reserva: patron ? Object.fromEntries(ORGANOS.map(o=>[o,100])) : reservas(fisico),
    cargaPico:cero(),
    sens:r.sens, nutricion:r.nutricion, fragil:r.fragil,
    deficit:{}, topeAvisado:{},
    historia:[], detalle:{}};
  if(patron) s.reserva.corazon *= 0.78;   // el corazon avisa menos y aguanta menos
  for(const sl of SLOTS){
    s.auc[sl.id+"|and"]=0; s.auc[sl.id+"|pot"]=0;
    for(const pr of PROPIEDADES) if(tieneProp(sl.id,pr.k)){
      s.auc[sl.id+"|"+pr.k]=0; s.etapa[sl.id+"|"+pr.k]=0;
    }
  }
  return s;
}

/**
 * Everything a clinic could actually measure, which is the only part worth
 * showing. Magnitudes are continuous now, so "not zero" would list every part
 * the dose brushed against; MEDIBLE is the reading threshold instead.
 */
export const desvios = s => Object.entries(s.etapa)
  .filter(([,v])=>Math.abs(v)>=MEDIBLE)
  .map(([k,v])=>{ const [id,prop]=partes(k); return {id,prop,etapa:v}; });
