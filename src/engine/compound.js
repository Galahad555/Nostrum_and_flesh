/**
 * Mixing. Reagents outside their pH window degrade, and a badly degraded
 * regulator or inhibitor spawns an uncatalogued by-product with its mechanism
 * inverted. Base volume dilutes: same total exposure, lower peak.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { CAT } from '../data/reagents.js';

export function componer(partes, ph, pureza){
  const pur = k => (pureza && pureza[k]) || CAT[k].pur;
  const ef={}, notas=[];
  for(const [k,d] of Object.entries(partes)){
    if(d<=0) continue;
    const r=CAT[k], [lo,hi]=r.ph;
    if(ph>=lo && ph<=hi){ ef[k]={r:{...r,pur:pur(k)},d,f:1}; continue; }
    const dist=Math.min(Math.abs(ph-lo),Math.abs(ph-hi));
    const f=Math.max(.05, 1-dist*.55);
    ef[k]={r:{...r,pur:pur(k)},d,f};
    notas.push(`${r.n} se degradó al ${Math.round(f*100)}%: el pH estaba fuera de su ventana.`);
    if((r.mec==="regulador"||r.mec==="inhibidor") && f<.6){
      const inv = r.mec==="regulador" ? "inhibidor" : "regulador";
      const cod = "SB-"+(1000+Math.abs(hash(k+ph))%9000);
      ef["sub_"+k]={r:{n:"Lote "+cod,mec:inv,af:{...r.af},pot:r.pot*.55,vm:r.vm*.7,
        lip:r.lip,carga:{...r.carga,higado:(r.carga.higado||0)+25},pur:.6},
        d:d*(1-f),f:1};
      notas.push(`Subproducto no catalogado: lote ${cod} — actúa como ${inv}`);
    }
  }
  // el volumen de base diluye: baja el pico y alarga la liberacion, sin cambiar el total
  let vol=0;
  for(const [k,d] of Object.entries(partes)) if(d>0) vol+=(CAT[k].vol||0)*d;
  const dil=1+vol*0.35;
  for(const o of Object.values(ef)) o.dil=dil;
  if(vol>0.05) notas.push(`Volumen de base ${vol.toFixed(1)}: el pico baja a ${Math.round(100/dil)}% `+
    `y la liberación se estira ${dil.toFixed(2)}×. La exposición total no cambia.`);
  return {ef,notas,dil};
}
export function hash(s){let h=0;for(let i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))|0}return h}
