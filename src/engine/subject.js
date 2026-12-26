/**
 * Subject model. Every subject differs in sensitivity, organ fragility,
 * nutrition and reserve, so an identical protocol lands differently on each.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { COMP, K, ORGANOS, cero } from '../data/tissues.js';
import { RASGOS } from '../data/traits.js';

export function nuevoSujeto(cod,edad,patron){
  // un sujeto real no es el patron: tiene su reserva, su sensibilidad y su nutricion
  const rnd=(a,b)=>patron?(a+b)/2:a+Math.random()*(b-a);
  const s={cod,edad,vivo:true,crisis:[],etapas:{},auc:{},pico:{},
    carga:cero(),
    reserva:Object.fromEntries(ORGANOS.map(o=>[o,rnd(78,122)])),
    cargaPico:cero(),
    sens:rnd(0.86,1.14), nutricion:rnd(0.86,1.14), fragil:rnd(0.84,1.16),
    deficit:{}, frenoAvisado:{}, topeAvisado:{},
    historia:[], detalle:{}};
  s.reserva.corazon *= 0.78;   // el corazon avisa menos y aguanta menos
  RASGOS.forEach(g=>s.etapas[g.n]=0);
  for(const c of COMP) for(const m of ["regulador","inhibidor","andamio","potenciador"])
    s.auc[K(c)+"|"+m]=0;
  return s;
}
