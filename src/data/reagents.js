/**
 * Reagent catalogue. Real compound names, invented in-world behaviour.
 *
 * No reagent declares an effect. Each declares properties; what happens
 * when it meets a body is computed by the engine.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { COMP, K } from './tissues.js';

export const CAT = {
 salina:{n:"Solución salina",mec:"vehiculo",af:{},pot:0,vm:1,lip:0,
   carga:{},ph:[6.5,7.5],pur:1,precio:1,nota:"Base inerte. No cruza nada."},
 dmso:{n:"Dimetilsulfóxido",mec:"vehiculo",af:{},pot:0,vm:8,lip:.95,
   carga:{higado:8},ph:[4,9],pur:.98,precio:12,nota:"Arrastra consigo todo lo que lleve."},
 hialuronidasa:{n:"Hialuronidasa",mec:"vehiculo",af:{},pot:0,vm:4,lip:.1,
   carga:{inmune:6},ph:[6.4,7.4],pur:.95,precio:40,nota:"Dispersa la dosis donde se inyecta."},
 retinoico:{n:"Ácido retinoico",mec:"regulador",
   af:{"cartilago/distal":.80,"cartilago/axial":.80,"cartilago/craneal":.80,"dermico/general":.55},
   pot:72,vm:14,lip:.80,carga:{higado:34,rinon:8},ph:[6.8,8.5],pur:.97,precio:90,
   nota:"Potente y sucio: toca todo cartílago que encuentre."},
 colchicina:{n:"Colchicina",mec:"inhibidor",
   af:Object.fromEntries(COMP.map(c=>[K(c),.45])),
   pot:65,vm:10,lip:.5,carga:{higado:45,rinon:30},ph:[5.5,7.5],pur:.99,precio:60,
   nota:"Margen estrecho entre freno y daño."},
 hidroxiapatita:{n:"Hidroxiapatita",mec:"andamio",
   af:{"cartilago/distal":.70,"cartilago/axial":.70,"cartilago/craneal":.70},
   pot:55,vm:72,lip:.05,carga:{rinon:12},ph:[6.5,8.0],pur:.96,precio:35,
   nota:"Material para hueso nuevo. Inútil sin un regulador."},
 colageno:{n:"Colágeno tipo I",mec:"andamio",
   af:{"dermico/general":.75,"muscular/general":.30},
   pot:48,vm:96,lip:.05,carga:{},ph:[5.5,7.0],pur:.94,precio:30,
   nota:"Lento, voluminoso, casi sin toxicidad."},
 epo:{n:"Eritropoyetina",mec:"regulador",af:{"hematopoyetico/medula":.95},
   pot:80,vm:20,lip:.2,carga:{inmune:5},ph:[6.8,7.6],pur:.99,precio:120,
   nota:"Sube el transporte de oxígeno. Espesa la sangre."},
 deferoxamina:{n:"Deferoxamina",mec:"protector",af:{},pot:60,vm:16,lip:.3,
   carga:{},ph:[5.0,7.5],pur:.97,precio:150,nota:"Limpia carga oxidativa. Caro."},
 magnesio:{n:"Sulfato de magnesio",mec:"inhibidor",
   af:{"nervioso/central":.6,"muscular/general":.5},
   pot:40,vm:6,lip:.1,carga:{rinon:10},ph:[5.5,8.5],pur:1,precio:8,
   nota:"Baja la excitabilidad. Contiene convulsiones."},
 citrato:{n:"Citrato de sodio",mec:"vehiculo",af:{},pot:0,vm:12,lip:0,
   carga:{},ph:[3,9.5],pur:1,precio:3,nota:"Estabilizador. Amplía la ventana de pH."}};
