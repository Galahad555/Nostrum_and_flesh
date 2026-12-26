/**
 * In-world calendar. The clinic opens on 4 March 2030 and every protocol
 * costs real days; fixed costs land on the first of each month.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

export const ESCALA_PRECIO = 25;          // antes 100: materiales cuatro veces más baratos
export const COSTO_GUIA    = 25000;
export const COSTO_SECO    = 0.08;        // el ensayo en tejido cuesta una fracción
export const DIAS_SECO     = 2;
/** A bioreactor runs accelerated: this many culture cycles per calendar day. */
export const CICLOS_DIA    = 15;
export const ALQUILER      = 60000;       // por mes, caiga quien caiga
/** Capital on day one. Small on purpose: the first contract has to matter. */
export const SEMILLA       = 250000;
export const MES = ["enero","febrero","marzo","abril","mayo","junio","julio",
             "agosto","septiembre","octubre","noviembre","diciembre"];
export const DIAS_MES = m => [31,28,31,30,31,30,31,31,30,31,30,31][m-1];
export const fFecha = f => `${f.d} de ${MES[f.m-1]} de ${f.a}`;
export const fCorta = f => `${String(f.d).padStart(2,"0")}/${String(f.m).padStart(2,"0")}/${f.a}`;
export function sumarDias(f,n){
  let {d,m,a}=f;
  for(let i=0;i<n;i++){ d++; if(d>DIAS_MES(m)){ d=1; m++; if(m>12){ m=1; a++; } } }
  return {d,m,a};
}
export const aNum = f => f.a*10000+f.m*100+f.d;
export function diasEntre(f1,f2){
  let n=0, c={...f1};
  while(aNum(c)<aNum(f2) && n<4000){ c=sumarDias(c,1); n++; }
  return n;
}
