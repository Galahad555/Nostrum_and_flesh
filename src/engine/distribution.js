/**
 * Dosimetry. Splits each reagent's dose across the body parts it reaches.
 *
 * A part gets a share in proportion to how much of what it is made of the
 * reagent has affinity for. That is where collateral effects come from: a
 * cartilage reagent aimed at a hand also finds the nose and the ears, because
 * they are made of the same thing. Nothing here is a side-effect table.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { SLOTS, alcance } from '../data/body.js';
import { VIAS } from '../data/routes.js';

export function reparto(ef, via, guia, sel){
  const v=VIAS[via]; let boost=1;
  for(const o of Object.values(ef))
    if(o.r.mec==="vehiculo" && o.r.lip>.7) boost=1+.5*o.d;
  const out={};
  for(const [clave,o] of Object.entries(ef)){
    if(o.r.mec==="vehiculo" || o.r.mec==="protector") continue;
    const biod=Math.min(1,(v.b+v.l*o.r.lip)*boost);
    const pes={}; let tot=0;
    for(const sl of SLOTS){
      const a=alcance(o.r.af, sl.id); if(a<=0) continue;
      let w=a;
      // the expression guide concentrates on one part at the cost of the rest
      if(guia) w = (sl.id===guia) ? a*(1+9*sel) : a*(1-sel*0.55);
      // a local route does the same, cruder and free
      if(v.loc>0 && guia) w = (sl.id===guia) ? w*(1+3*v.loc) : w*(1-v.loc*0.6);
      pes[sl.id]=w; tot+=w;
    }
    if(tot<=0) continue;
    out[clave]={};
    for(const [id,w] of Object.entries(pes))
      out[clave][id]=(w/tot)*biod*o.d*o.f*o.r.pur;
  }
  return out;
}
