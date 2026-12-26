/**
 * Reagent catalogue. Real compound names, invented in-world behaviour.
 *
 * No reagent declares an effect. Each declares properties; what happens
 * when it meets a body is computed by the engine.
 *
 * Declaration order is display order, and it is the order a formula is built
 * in: regulador (what to change) → inhibidor (what to hold back) → andamio
 * (what to build it out of) → potenciador (how hard to push) → protector
 * (what to shield) → vehiculo (how to get it there). Within a family,
 * reagents follow the body's own order: skeleton, muscle, blood, nerve,
 * skin, metabolism.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { COMP, K } from './tissues.js';

const TODO = p => Object.fromEntries(COMP.map(c=>[K(c),p]));
const CART = p => ({"cartilago/distal":p,"cartilago/axial":p,"cartilago/craneal":p});

export const CAT = {
 /* ---------------- reguladores: dan la orden ---------------- */
 retinoico:{n:"Ácido retinoico",mec:"regulador",
   af:{...CART(.80),"dermico/general":.55},
   pot:72,vm:14,lip:.80,carga:{higado:34,rinon:8},ph:[6.8,8.5],pur:.97,precio:90,
   nota:"Potente y sucio: toca todo cartílago que encuentre."},
 somatotropina:{n:"Somatotropina",mec:"regulador",
   af:{"cartilago/craneal":.72,"cartilago/axial":.60,"muscular/general":.75,"oseo/general":.55},
   pot:78,vm:10,lip:.15,carga:{higado:26,corazon:14},ph:[6.5,8.0],pur:.96,precio:130,
   nota:"Hueso y músculo a la vez. La mandíbula viene de regalo."},
 mecasermina:{n:"Mecasermina (IGF‑1)",mec:"regulador",
   af:{"muscular/general":.88,"oseo/general":.45},
   pot:74,vm:12,lip:.18,carga:{higado:12},ph:[6.8,7.8],pur:.99,precio:310,
   nota:"La versión limpia de la somatotropina, al triple de precio."},
 oxandrolona:{n:"Oxandrolona",mec:"regulador",
   af:{"muscular/rapido":.82,"muscular/general":.35},
   pot:68,vm:9,lip:.72,carga:{higado:52},ph:[5.5,8.5],pur:.98,precio:55,
   nota:"Funciona por boca. El hígado paga la diferencia."},
 clenbuterol:{n:"Clenbuterol",mec:"regulador",
   af:{"muscular/rapido":.70,"adiposo/general":.65},
   pot:62,vm:26,lip:.60,carga:{corazon:44,nervioso:12},ph:[5.0,8.0],pur:.97,precio:40,
   nota:"Dos rasgos de una. El corazón lo siente todos los días."},
 aicar:{n:"AICAR",mec:"regulador",
   af:{"muscular/lento":.85,"muscular/general":.25},
   pot:58,vm:7,lip:.30,carga:{rinon:18,higado:10},ph:[6.5,8.0],pur:.97,precio:48,
   nota:"Imita el ejercicio largo. Dura siete horas: hay que insistir."},
 calcitriol:{n:"Calcitriol",mec:"regulador",af:{"oseo/general":.80},
   pot:46,vm:30,lip:.85,carga:{rinon:26},ph:[6.0,8.0],pur:.98,precio:18,
   nota:"Lento y baratísimo. Hueso denso sin tocar nada más."},
 epo:{n:"Eritropoyetina",mec:"regulador",af:{"hematopoyetico/medula":.95},
   pot:80,vm:20,lip:.2,carga:{inmune:5,corazon:10},ph:[6.8,7.6],pur:.99,precio:120,
   nota:"Sube el transporte de oxígeno. Sin hierro no fabrica nada."},
 vegf:{n:"VEGF recombinante",mec:"regulador",af:{"vascular/general":.90},
   pot:70,vm:5,lip:.15,carga:{inmune:14},ph:[6.9,7.6],pur:.97,precio:175,
   nota:"Dura cinco horas: exige muchas tomas para servir de algo."},
 ngf:{n:"Factor de crecimiento nervioso",mec:"regulador",af:{"nervioso/periferico":.88},
   pot:66,vm:16,lip:.12,carga:{nervioso:18,inmune:8},ph:[6.8,7.6],pur:.98,precio:340,
   nota:"El reactivo más caro del catálogo."},
 citicolina:{n:"Citicolina",mec:"regulador",af:{"nervioso/central":.78},
   pot:52,vm:42,lip:.35,carga:{higado:8},ph:[6.0,8.0],pur:.99,precio:72,
   nota:"Lenta y limpia. La única vía a la memoria de trabajo."},
 zeaxantina:{n:"Zeaxantina",mec:"regulador",af:{"ocular/retina":.85},
   pot:44,vm:60,lip:.90,carga:{},ph:[5.0,8.0],pur:.94,precio:60,
   nota:"Se acumula en la retina y no molesta a nadie más."},
 becaplermina:{n:"Becaplermina (PDGF)",mec:"regulador",af:{"dermico/general":.80},
   pot:50,vm:18,lip:.40,carga:{},ph:[5.5,7.5],pur:.96,precio:85,
   nota:"Piel sin tocar cartílago. Cara, pero no castiga nada."},
 melanotan:{n:"Melanotán II",mec:"regulador",af:{"dermico/pigmento":.92},
   pot:58,vm:8,lip:.25,carga:{nervioso:10},ph:[5.5,7.5],pur:.95,precio:26,
   nota:"Pigmento barato. Las náuseas las va a notar el cliente."},
 levotiroxina:{n:"Levotiroxina",mec:"regulador",
   af:{"adiposo/general":.75,"muscular/cardiaco":.40},
   pot:56,vm:36,lip:.55,carga:{corazon:38,nervioso:14},ph:[6.5,9.0],pur:.99,precio:22,
   nota:"Acelera el metabolismo entero, el corazón incluido."},
 obeticolico:{n:"Ácido obeticólico",mec:"regulador",af:{"visceral/hepatorenal":.85},
   pot:54,vm:28,lip:.70,carga:{higado:10},ph:[6.0,8.0],pur:.97,precio:150,
   nota:"Sube la depuración del sujeto para todo lo que venga después."},

 /* ---------------- inhibidores: frenan ---------------- */
 colchicina:{n:"Colchicina",mec:"inhibidor",af:TODO(.45),
   pot:65,vm:10,lip:.5,carga:{higado:45,rinon:30},ph:[5.5,7.5],pur:.99,precio:60,
   nota:"Margen estrecho entre freno y daño."},
 magnesio:{n:"Sulfato de magnesio",mec:"inhibidor",
   af:{"nervioso/central":.6,"muscular/general":.5,"muscular/rapido":.4},
   pot:40,vm:6,lip:.1,carga:{rinon:10},ph:[5.5,8.5],pur:1,precio:8,
   nota:"Baja la excitabilidad. Contiene convulsiones."},
 finasterida:{n:"Finasterida",mec:"inhibidor",
   af:{"cartilago/craneal":.78,"dermico/general":.55},
   pot:58,vm:24,lip:.80,carga:{higado:14},ph:[5.0,8.0],pur:.98,precio:44,
   nota:"Frena justo donde aparecen los colaterales que nadie pidió."},
 orlistat:{n:"Orlistat",mec:"inhibidor",af:{"adiposo/general":.82},
   pot:48,vm:4,lip:.88,carga:{},ph:[4.5,8.0],pur:.96,precio:16,
   nota:"Baja grasa sin tocar ningún otro tejido."},

 /* ---------------- andamios: ponen el material ---------------- */
 hidroxiapatita:{n:"Hidroxiapatita",mec:"andamio",
   af:{...CART(.70),"oseo/general":.80},
   pot:55,vm:72,lip:.05,carga:{rinon:12},ph:[6.5,8.0],pur:.96,precio:35,
   nota:"Material para hueso nuevo. Inútil sin un regulador."},
 colagenoii:{n:"Colágeno tipo II",mec:"andamio",af:CART(.85),
   pot:68,vm:80,lip:.05,carga:{},ph:[5.5,7.5],pur:.95,precio:72,
   nota:"Solo cartílago, pero rinde la mitad más por unidad."},
 colageno:{n:"Colágeno tipo I",mec:"andamio",
   af:{"dermico/general":.75,"muscular/general":.30},
   pot:48,vm:96,lip:.05,carga:{},ph:[5.5,7.0],pur:.94,precio:30,
   nota:"Lento, voluminoso, casi sin toxicidad."},
 leucina:{n:"Leucina",mec:"andamio",
   af:{"muscular/general":.70,"muscular/rapido":.45,"muscular/lento":.45},
   pot:44,vm:5,lip:.15,carga:{},ph:[4.5,8.5],pur:.97,precio:9,
   nota:"Barata y se va enseguida: hay que repetirla seguido."},
 creatina:{n:"Creatina",mec:"andamio",af:{"muscular/general":.62},
   pot:40,vm:34,lip:.08,carga:{rinon:8},ph:[5.0,8.5],pur:.98,precio:6,
   nota:"Infla el volumen con agua. Barata y poco elegante."},
 hierro:{n:"Hierro sacarosa",mec:"andamio",af:{"hematopoyetico/medula":.95},
   pot:72,vm:55,lip:.05,carga:{higado:4},ph:[6.0,7.6],pur:.96,precio:28,
   nota:"Sin esto, la eritropoyetina da la orden y no hay con qué."},
 fosfolipidos:{n:"Fosfolípidos",mec:"andamio",
   af:{"nervioso/periferico":.78,"nervioso/central":.62,"ocular/retina":.55,
       "visceral/hepatorenal":.60},
   pot:52,vm:88,lip:.92,carga:{},ph:[5.0,8.0],pur:.93,precio:58,
   nota:"Membrana nueva: nervio, retina e hígado se construyen con esto."},

 /* ---------------- potenciadores: amplifican la señal ---------------- */
 folistatina:{n:"Folistatina",mec:"potenciador",
   af:{"muscular/general":.90,"muscular/rapido":.70},
   pot:82,vm:30,lip:.10,carga:{higado:18},ph:[6.8,7.8],pur:.97,precio:280,
   nota:"Saca el freno del músculo. No construye nada por sí sola."},
 insulina:{n:"Insulina",mec:"potenciador",
   af:{"muscular/general":.70,"adiposo/general":.50,"oseo/general":.35,...CART(.30)},
   pot:64,vm:3,lip:.05,carga:{nervioso:40},ph:[6.9,7.5],pur:.99,precio:20,
   nota:"Amplifica todo lo anabólico. Barata, rápida y peligrosa."},
 pentoxifilina:{n:"Pentoxifilina",mec:"potenciador",af:TODO(.35),
   pot:34,vm:14,lip:.55,carga:{higado:8},ph:[5.0,8.5],pur:.98,precio:24,
   nota:"Empuje suave y parejo en todo el cuerpo. Casi siempre conviene."},

 /* ---------------- protectores: reducen el daño ---------------- */
 deferoxamina:{n:"Deferoxamina",mec:"protector",af:{},pot:60,vm:16,lip:.3,
   carga:{},ph:[5.0,7.5],pur:.97,precio:150,nota:"Limpia carga oxidativa. Caro."},
 nacetilcisteina:{n:"N‑acetilcisteína",mec:"protector",af:{},pot:48,vm:7,lip:.25,
   carga:{},ph:[4.5,8.0],pur:.98,precio:14,
   nota:"El protector barato. Dura poco: hay que acompañar cada toma."},
 alopurinol:{n:"Alopurinol",mec:"protector",af:{},pot:44,vm:20,lip:.45,
   carga:{},ph:[5.0,8.5],pur:.99,precio:11,
   nota:"Para protocolos que castigan el riñón."},
 dexametasona:{n:"Dexametasona",mec:"protector",af:{},pot:72,vm:40,lip:.75,
   carga:{inmune:48},ph:[5.0,8.5],pur:.99,precio:30,
   nota:"Protege mucho y hunde el sistema inmune a cambio."},

 /* ---------------- vehículos: deciden adónde va ---------------- */
 salina:{n:"Solución salina",mec:"vehiculo",af:{},pot:0,vm:1,lip:0,vol:1,
   carga:{},ph:[6.5,7.5],pur:1,precio:1,nota:"Base inerte. No cruza nada."},
 citrato:{n:"Citrato de sodio",mec:"vehiculo",af:{},pot:0,vm:12,lip:0,vol:.5,
   carga:{},ph:[3,9.5],pur:1,precio:3,nota:"Estabilizador. Amplía la ventana de pH."},
 dmso:{n:"Dimetilsulfóxido",mec:"vehiculo",af:{},pot:0,vm:8,lip:.95,
   carga:{higado:8},ph:[4,9],pur:.98,precio:12,nota:"Arrastra consigo todo lo que lleve."},
 ciclodextrina:{n:"Ciclodextrina",mec:"vehiculo",af:{},pot:0,vm:10,lip:.85,
   carga:{rinon:6},ph:[4,9],pur:.98,precio:20,
   nota:"Hace soluble lo lipofílico. Con esto la vía oral sirve."},
 hialuronidasa:{n:"Hialuronidasa",mec:"vehiculo",af:{},pot:0,vm:4,lip:.1,
   carga:{inmune:6},ph:[6.4,7.4],pur:.95,precio:40,
   nota:"Dispersa la dosis donde se inyecta."},
 liposomas:{n:"Liposomas pegilados",mec:"vehiculo",af:{},pot:0,vm:60,lip:.3,vol:.8,
   carga:{inmune:10},ph:[6.2,7.8],pur:.95,precio:95,
   nota:"Cápsula lenta: baja el pico y estira la liberación."}};

/** Display order of the six families, and what each one is for. */
export const FAMILIAS = [
 ["regulador","Reguladores","Dan la orden de cambiar algo"],
 ["inhibidor","Inhibidores","Frenan un tejido"],
 ["andamio","Andamios","Ponen el material con que se construye"],
 ["potenciador","Potenciadores","Amplifican la señal que ya hay"],
 ["protector","Protectores","Reducen el daño a los órganos"],
 ["vehiculo","Vehículos","Deciden adónde va y a qué velocidad"]];
