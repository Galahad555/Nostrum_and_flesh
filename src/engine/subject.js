/**
 * Subject model. Every subject differs in sensitivity, organ fragility,
 * nutrition and reserve, so an identical protocol lands differently on each.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { COMP, K } from '../data/tissues.js';
import { RASGOS } from '../data/traits.js';

export function nuevoSujeto(cod,edad,patron){
  // un sujeto real no es el patron: tiene su reserva, su sensibilidad y su nutricion
  const rnd=(a,b)=>patron?(a+b)/2:a+Math.random()*(b-a);
  const s={cod,edad,vivo:true,crisis:[],etapas:{},auc:{},pico:{},
    carga:{higado:0,rinon:0,inmune:0,nervioso:0},
    reserva:{higado:rnd(78,122),rinon:rnd(78,122),inmune:rnd(78,122),nervioso:rnd(78,122)},
    cargaPico:{higado:0,rinon:0,inmune:0,nervioso:0},
    sens:rnd(0.86,1.14), nutricion:rnd(0.86,1.14), fragil:rnd(0.84,1.16), deficit:{},
    historia:[], detalle:{}};
  RASGOS.forEach(g=>s.etapas[g.n]=0);
  for(const c of COMP) for(const m of ["regulador","inhibidor","andamio"])
    s.auc[K(c)+"|"+m]=0;
  return s;
}
