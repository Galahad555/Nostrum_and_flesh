/**
 * The campaign. Five contracts of rising difficulty, all verified solvable.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { CL } from './clauses.js';

export const CONTRATOS = [
 {cod:"MR-0912", cli:"Taller ortopédico Vence", pago:180000,
  txt:"Un luthier perdió alcance en la mano izquierda después de un accidente. Quiere recuperarlo. Firmó todo.",
  cl:[CL.minimo("Falanges alargadas",2), CL.plazo(25)]},
 {cod:"MR-1184", cli:"Fundición Arlt y Cía.", pago:240000,
  txt:"Operarios de colada. Necesitan piel que aguante la radiación térmica. Al cliente no le molesta que se note.",
  cl:[CL.minimo("Piel engrosada",2), CL.plazo(22), CL.sinCrisis()]},
 {cod:"MR-2207", cli:"Programa de altura Kessler", pago:510000,
  txt:"Expedición a 6.800 m. Quieren más transporte de oxígeno, y que vuelva a la normalidad cuando bajen.",
  cl:[CL.minimo("Eritrocitosis",2), CL.reversible("Eritrocitosis"),
      CL.plazo(20), CL.integridad(55)]},
 {cod:"MR-4471", cli:"Consorcio Brandt (sin membrete)", pago:620000,
  txt:"Mismo procedimiento que el del luthier, pero este sujeto sigue trabajando de cara al público. Nadie puede notarle nada.",
  cl:[CL.objetivo("Falanges alargadas",2), CL.sinVisibles(), CL.plazo(20), CL.integridad(40)]},
 {cod:"MR-7730", cli:"Encargo particular · intermediario", pago:1150000,
  txt:"Idéntico al anterior. Con un detalle: el sujeto pasa un control médico completo en tres semanas.",
  cl:[CL.objetivo("Falanges alargadas",2), CL.exclusivo("Falanges alargadas"),
      CL.plazo(26), CL.sinCrisis(), CL.indetectable(34)]}
];
