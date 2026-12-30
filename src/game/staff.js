/**
 * Staff. Six roles, four seats on the payroll.
 *
 * The rule this file exists to enforce: an employee unlocks actions that did
 * not exist without them. No role is a hidden multiplier on someone else's
 * number. If removing a hire would only change a figure, the hire is wrong.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

const ROLES = {
  quimico:{n:"Químico de síntesis", sueldo:38000,
    detalle:"Negocia con proveedores y controla la pureza de cada lote.",
    abre:"Purificar un lote, y tres reactivos que no se consiguen de otra forma."},
  fisiologo:{n:"Fisióloga", sueldo:42000,
    detalle:"Lee la historia clínica y sabe mirar un análisis.",
    abre:"Estudio completo de un sujeto, y en cada informe te calcula qué cambiar para llegar a la etapa siguiente."},
  medico:{n:"Médico de guardia", sueldo:46000,
    detalle:"Sostiene al sujeto mientras dura el protocolo.",
    abre:"Intervenir en una crisis, una vez por tratamiento."},
  admin:{n:"Administrativa", sueldo:30000,
    detalle:"Maneja los papeles, los plazos y las inspecciones.",
    abre:"Negociar el plazo, rechazar sin costo y archivar expedientes."},
  cultivos:{n:"Técnico de cultivos", sueldo:26000,
    detalle:"Mantiene las líneas celulares del laboratorio.",
    abre:"Ensayos con tejido del sujeto real, y tres variantes de una."},
  gestor:{n:"Gestor", sueldo:52000,
    detalle:"Conoce a quien hay que conocer. No pregunta nada.",
    abre:"Cerrar el expediente de un sujeto muerto y conseguir mejores sujetos sin papeles."}
};

/** Reagents that only exist with a synthesis chemist on the payroll. */
const BAJO_PEDIDO = ["mecasermina","folistatina","ngf"];

/** One quirk is rolled per hire and shown before signing. */
const CARACTERES = [
  {k:"adelanto",  n:"Pide adelanto",      d:"El primer mes cobra un 25% más."},
  {k:"papeles",   n:"Mira los papeles",   d:"No trabaja con sujetos sin documentación."},
  {k:"rapida",    n:"Rápido pero descuidado", d:"Sus acciones tardan la mitad y una de cada siete sale mal."},
  {k:"metodico",  n:"Metódico",           d:"Sus acciones tardan un día más y no fallan nunca."},
  {k:"contactos", n:"Tiene contactos",    d:"Consigue un reactivo que nadie más consigue."},
  {k:"roce",      n:"Difícil de llevar",  d:"Pierde un nivel si trabaja con alguien que no soporta."}
];

export const NOMBRES = ["Beverly Olson","Hugh Patterson","Nell Arden","Frank Cooper",
  "Mira Sutton","Oscar Krause","Elsie Burke","Tom Iverson","Dora Vaughn","Neil Cutler","Susan Reed","Mario Benson"];

export const nombreRol = rol => ROLES[rol].n;
export const tiene  = rol => G.plantel.some(e=>e.rol===rol);
export const quien  = rol => G.plantel.find(e=>e.rol===rol);

/** Level 1 to 3: one more every three contracts delivered since the hire. */
export function nivel(e){
  let n = 1 + Math.floor(Math.max(0,(G.hechos||0)-(e.desde||0))/3);
  if(e.caracter==="roce" && G.plantel.some(o=>o!==e && o.rol===e.roce)) n--;
  return Math.max(1,Math.min(3,n));
}
/** Experience makes an employee's own actions cheaper and quicker, nothing else. */
export const costoAccion = (e,base) => Math.round(base*(1-0.15*(nivel(e)-1)));
export function diasAccion(e,base){
  if(e.caracter==="rapida")   return Math.max(1,Math.round(base/2));
  if(e.caracter==="metodico") return base+1;
  return Math.max(1, base-(nivel(e)>=3?1:0));
}
export const falla = e => e.caracter==="rapida" && Math.random()<1/7;

/** A reagent is on the shelf unless it has to be ordered and nobody can. */
export function disponible(k){
  if(!desbloqueado(k)) return false;
  if(faltaReactivo(k)) return false;
  if(G.sandbox || !BAJO_PEDIDO.includes(k)) return true;
  if(tiene("quimico")) return true;
  return G.plantel.some(e=>e.caracter==="contactos" && e.consigue===k);
}
export const aceptaSinPapeles = () => !G.plantel.some(e=>e.caracter==="papeles");

export const gastoMensual = () =>
  ALQUILER + G.plantel.reduce((a,e)=>a+ROLES[e.rol].sueldo*(e.adelanto?1.25:1),0);

/** Purity bought from the chemist, applied to this protocol only. */
export const purezaDe = k => (G.purificado&&G.purificado[k]) || 0;

export function contratarEmp(rol){
  if(G.plantel.length>=cupoPlantel() || tiene(rol)) return;
  const usados=G.plantel.map(e=>e.nombre);
  const libres=NOMBRES.filter(x=>!usados.includes(x));
  const c=CARACTERES[Math.floor(Math.random()*CARACTERES.length)];
  const e={nombre:libres[Math.floor(Math.random()*libres.length)]||"Sin nombre", rol,
           caracter:c.k, desde:G.hechos||0, adelanto:c.k==="adelanto"?1:0};
  if(c.k==="contactos") e.consigue=BAJO_PEDIDO[Math.floor(Math.random()*BAJO_PEDIDO.length)];
  if(c.k==="roce"){
    const otros=Object.keys(ROLES).filter(r=>r!==rol);
    e.roce=otros[Math.floor(Math.random()*otros.length)];
  }
  G.plantel.push(e); guardar(); renderOfi(); renderBanco();
}
export function echar(i){ G.plantel.splice(i,1); guardar(); renderOfi(); renderBanco(); }
