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
import { SLOTS, PROPIEDADES, tieneProp, MEDIBLE } from '../data/body.js';

export function nuevoSujeto(cod,edad,patron){
  // un sujeto real no es el patron: tiene su reserva, su sensibilidad y su nutricion
  const rnd=(a,b)=>patron?(a+b)/2:a+Math.random()*(b-a);
  const s={cod,edad,vivo:true,crisis:[],auc:{},etapa:{},
    carga:cero(),
    reserva:Object.fromEntries(ORGANOS.map(o=>[o,rnd(78,122)])),
    cargaPico:cero(),
    sens:rnd(0.86,1.14), nutricion:rnd(0.86,1.14), fragil:rnd(0.84,1.16),
    deficit:{}, topeAvisado:{},
    historia:[], detalle:{}};
  s.reserva.corazon *= 0.78;   // el corazon avisa menos y aguanta menos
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
  .map(([k,v])=>{ const [id,prop]=k.split("|"); return {id,prop,etapa:v}; });
