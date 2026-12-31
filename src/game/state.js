/**
 * Mutable game state and the derived costs read off it.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

const G = {
  fecha:{d:4,m:3,a:2030}, caja:0, hechos:0,
  app:"s-inicio", correo:[], correoVisto:0, avisos:[], movs:[],
  corridas:[], verCorrida:null, verHist:null, recien:null, ultimoFin:null,
  bancadas:2, camillas:1,
  prestigio:0, expediente:0,
  formulas:[], plantel:[], historial:[], candidatos:[], sujetos:[],
  ofertas:[], usados:[], activo:null, vence:null,
  // every reagent starts at zero except the opening formula
  partes:Object.fromEntries(Object.keys(CAT).map(k=>[k,0])),
  purificado:{},
  ph:7.2, via:"local", guia:"indice:i", sel:0, tomas:4, cada:2, dosis:1.0,
  usaGuia:false, sujetoSel:null, abierto:null,
  buscar:"", tejido:null, fam:null,
  paso:"donde", tabOfi:"plantel", tabSuj:null, verTerm:8, campana:null,
  sujeto:null, log:null, res:null, resContrato:null, dia:0, tab:"reg",
  seco:false, barrido:null, comparar:null, sandbox:false,
  lab:nuevoLab(), intro:0
};
Object.assign(G.partes, {retinoico:1.0, hidroxiapatita:1.4, salina:1.0});

export const contrato = () => G.activo;
export const fmt = n => "$" + Math.round(n).toLocaleString("es-AR");

/** Reagents the laboratory can actually get hold of today. */
export const enEstante = () => Object.keys(CAT).filter(disponible);

export const costoMat = () => {
  let p=0;
  for(const [k,d] of Object.entries(G.partes)) if(d>0) p+=CAT[k].precio*d*ESCALA_PRECIO;
  return p * G.tomas * G.dosis;
};
export const costo = () => G.sandbox ? 0
  : Math.round(costoMat() + (G.usaGuia?COSTO_GUIA:0));
export const costoSeco = () => G.sandbox ? 0
  : Math.max(400, Math.round((costoMat()+(G.usaGuia?COSTO_GUIA:0))*COSTO_SECO));
export const diasDosis = () => Array.from({length:G.tomas},(_,i)=>i*G.cada);
export const duracion = () => 30;

/** More bench space and more tables: the two things worth buying with money. */
export const PRECIO_BANCADA = n => 140000 + n*90000;
export const PRECIO_CAMILLA = n => 320000 + n*210000;

/** Reputation opens better work; the file is the price of getting it. */
export const subirPrestigio = n => G.prestigio = Math.max(0, Math.min(100, G.prestigio+n));
export const subirExpediente = n => G.expediente = Math.max(0, Math.min(100, G.expediente+n));
export const nivelCalor = () => G.expediente>=70?"crítico" : G.expediente>=40?"alto"
  : G.expediente>=15?"abierto" : "limpio";
