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
  {k:"roce",      n:"Difícil de llevar",  d:"Pierde un grado si trabaja con alguien que no soporta."}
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
/** Letting someone go after they worked a shift this month still pays it. */
export function echar(i){
  const e=G.plantel[i]; if(!e) return;
  if(e.trabajo) gastar(ROLES[e.rol].sueldo, `Liquidación de ${e.nombre}`);
  G.plantel.splice(i,1); guardar(); renderOfi(); renderBanco();
}

/* ---------- shifts ---------- */
export const CANSANCIO_MAX = 5;
/** One shift per role. `da` runs when it ends and says what happened. */
export const TAREAS = {
  cultivos:{n:"Cultivar tejido para afuera", dias:2, cansa:2, deja:"$6.000",
    da:e=>{ ingresar(6000,`Tejido vendido · ${e.nombre}`); return "Entraron $6.000."; }},
  quimico:{n:"Sintetizar un lote para afuera", dias:2, cansa:2, deja:"$9.000",
    da:e=>{ ingresar(9000,`Lote vendido · ${e.nombre}`); return "Entraron $9.000."; }},
  medico:{n:"Hacer una guardia afuera", dias:2, cansa:3, deja:"$11.000",
    da:e=>{ ingresar(11000,`Guardia · ${e.nombre}`); return "Entraron $11.000."; }},
  fisiologo:{n:"Dar una consulta privada", dias:2, cansa:2, deja:"+1 de prestigio",
    da:()=>{ subirPrestigio(1); return "El nombre del laboratorio suma 1 de prestigio."; }},
  admin:{n:"Buscar otros clientes", dias:1, cansa:1, deja:"encargos nuevos en el tablero",
    da:()=>{ G.ofertas=[]; reponerOfertas(); return "El tablero de encargos se renovó."; }},
  gestor:{n:"Hacer unas llamadas", dias:2, cansa:3, deja:"−3 de expediente",
    da:()=>{ subirExpediente(-3); return "El expediente bajó 3."; }}
};
export const cansancioDe = e => e.cansancio||0;
export const palabraCansancio = e => cansancioDe(e)>=4 ? "al límite" : cansancioDe(e)>=2 ? "cansado" : "entero";
export const puedeTarea = e => !e.tarea && cansancioDe(e)+TAREAS[e.rol].cansa<=CANSANCIO_MAX;

export function darTarea(i){
  const e=G.plantel[i];
  if(!e || G.sandbox || !puedeTarea(e)) return false;
  const dias=diasAccion(e,TAREAS[e.rol].dias);
  e.tarea={quedan:dias, total:dias};
  e.cansancio=cansancioDe(e)+TAREAS[e.rol].cansa;
  e.trabajo=1;
  guardar(); pintarTodo(); return true;
}
/** One calendar day for the whole payroll: work moves on, the idle rest. */
export function turnoDelDia(){
  for(const e of G.plantel){
    if(!e.tarea){ e.cansancio=Math.max(0,cansancioDe(e)-1); continue; }
    if(--e.tarea.quedan>0) continue;
    const t=TAREAS[e.rol];
    delete e.tarea; G.turnoFin=true;
    avisar(`${e.nombre} terminó su turno`,
      falla(e) ? `${t.n}: salió mal y no dejó nada.` : `${t.n}. ${t.da(e)}`, "bueno", "Operaciones");
  }
}
