/**
 * Mutable game state and the derived costs read off it.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

const G = {
  fecha:{d:4,m:3,a:2030}, caja:2000000, idx:0, hechos:0,
  formulas:[], plantel:[], historial:[], candidatos:[], sujetos:[],
  // every reagent starts at zero except the opening formula
  partes:Object.fromEntries(Object.keys(CAT).map(k=>[k,0])),
  ph:7.2, via:"local", guia:"cartilago/distal", sel:0, tomas:4, cada:2, dosis:1.0,
  usaGuia:false, sujetoSel:null, abierto:null,
  buscar:"", sistema:null, fam:{regulador:1, andamio:1},
  sujeto:null, log:null, res:null, dia:0, tab:"vit", seco:false, vence:null
};
Object.assign(G.partes, {retinoico:1.0, hidroxiapatita:1.4, salina:1.0});

export const contrato = () => CONTRATOS[G.idx];
export const fmt = n => "$" + Math.round(n).toLocaleString("es-AR");
export const costoMat = () => {
  let p=0; for(const [k,d] of Object.entries(G.partes)) if(d>0) p+=CAT[k].precio*d*ESCALA_PRECIO;
  return p * G.tomas * G.dosis * descMat();
};
export const costo = () => Math.round(costoMat() + (G.usaGuia?COSTO_GUIA:0));
export const costoSeco = () => Math.max(400, Math.round(costo()*COSTO_SECO));
export const diasDosis = () => Array.from({length:G.tomas},(_,i)=>i*G.cada);
export const duracion = () => 30;
