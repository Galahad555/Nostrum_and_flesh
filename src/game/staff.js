/**
 * Staff. Four roles, one of each at most, each with a monthly salary and a
 * single clear effect on the rest of the systems.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

const ROLES = {
  quimico:{n:"Químico de síntesis", sueldo:38000,
    efecto:"Materiales un 18% más baratos y lotes más parejos.",
    detalle:"Negocia con proveedores y controla la pureza de cada lote."},
  fisiologo:{n:"Fisiólogo", sueldo:42000,
    efecto:"El expediente de cada sujeto llega con la mitad de margen de error.",
    detalle:"Interpreta la historia clínica y estima mejor cómo va a responder."},
  medico:{n:"Médico de guardia", sueldo:46000,
    efecto:"Los sujetos aguantan un 12% más de carga antes de entrar en crisis.",
    detalle:"Interviene durante el tratamiento y sostiene al sujeto."},
  admin:{n:"Administrativo", sueldo:30000,
    efecto:"Costos fijos un 25% más bajos y un contrato más en cartera.",
    detalle:"Maneja los papeles, las inspecciones y la relación con los clientes."}
};
export const NOMBRES = ["Beatriz Olmedo","Hugo Pasquini","Nélida Arrieta","Raúl Cifuentes",
  "Mirta Zaldívar","Osvaldo Krause","Elsa Bermúdez","Tomás Iriarte","Dora Villalba",
  "Aníbal Cueto","Susana Recalde","Mario Benegas"];

export const tiene = rol => G.plantel.some(e=>e.rol===rol);
export const descMat  = () => tiene("quimico") ? 0.82 : 1;
export const descFijo = () => tiene("admin")   ? 0.75 : 1;
export const bonoReserva = () => tiene("medico") ? 1.12 : 1;
export const precisionInfo = () => tiene("fisiologo") ? 0.5 : 1;
export const gastoMensual = () =>
  Math.round((ALQUILER + G.plantel.reduce((a,e)=>a+ROLES[e.rol].sueldo,0)) * descFijo());
