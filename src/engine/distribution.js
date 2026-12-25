/**
 * Dosimetry. Splits each reagent's dose across every compartment it has
 * affinity for. Collateral effects are born here, not in a side-effect table.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { COMP, K } from '../data/tissues.js';
import { VIAS } from '../data/routes.js';

export function reparto(ef, via, guia, sel){
  const v=VIAS[via]; let boost=1;
  for(const o of Object.values(ef))
    if(o.r.mec==="vehiculo" && o.r.lip>.7) boost=1+.5*o.d;
  const out={};
  for(const [clave,o] of Object.entries(ef)){
    if(o.r.mec==="vehiculo") continue;
    const biod=Math.min(1,(v.b+v.l*o.r.lip)*boost);
    const pes={}; let tot=0;
    for(const c of COMP){
      const kk=K(c), a=o.r.af[kk]||0; if(a<=0) continue;
      let w=a;
      if(guia) w = (kk===guia) ? a*(1+9*sel) : a*(1-sel);
      if(v.loc>0 && guia) w = (kk===guia) ? w*(1+3*v.loc) : w*(1-v.loc);
      pes[kk]=w; tot+=w;
    }
    if(tot<=0) continue;
    out[clave]={};
    for(const [kk,w] of Object.entries(pes))
      out[clave][kk]=(w/tot)*biod*o.d*o.f*o.r.pur;
  }
  return out;
}
