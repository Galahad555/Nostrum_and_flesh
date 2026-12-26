/**
 * What a client actually reads: five whole-body readings computed from the
 * parts, each of which can go up or down.
 *
 * None of these is stored. They are derived every time from the property
 * stages, which is the point: you cannot set "strength" directly, you can
 * only change parts, and the strength figure follows.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { SLOTS, SLOT, PIEZA, PROP, MEDIBLE } from '../data/body.js';

/**
 * Magnitudes are continuous, so nearly every part carries some small number
 * after a systemic dose. A whole-body reading is a clinical judgement, and a
 * clinician reads what can be measured: anything under MEDIBLE is not there.
 */
const etQ = (s,id,prop) => { const v=(s.etapa||{})[id+"|"+prop]||0;
  return Math.abs(v)<MEDIBLE ? 0 : v; };
/** How much of a part is muscle, bone, nerve — the weight it carries in a sum. */
const tejQ = (id,t) => PIEZA[SLOT[id].k].tej[t]||0;
export const DEDOS_MANO = ["pulgar","indice","mayor","anular","menique"];
export const DEDOS_PIE = ["gordo","dedo2","dedo3","dedo4","dedo5"];
const esMano = id => ["mano",...DEDOS_MANO].includes(SLOT[id].k);
const esDedoMano = id => DEDOS_MANO.includes(SLOT[id].k);
const esMiembro = id => ["brazo","antebrazo","mano","muslo","pantorrilla","pie",
    ...DEDOS_MANO,...DEDOS_PIE]
  .includes(SLOT[id].k);

export const CUALIDADES = [
 {k:"fuerza", n:"Fuerza", d:"Tensión que el cuerpo entero puede generar, pesada por la masa muscular de cada pieza. Un músculo más grande suma, uno más chico resta."},
 {k:"destreza", n:"Destreza", d:"Lo que las manos pueden hacer: dedos más largos, móviles y sensibles suman; dedos cortos o duros de mover restan. Una mano fuera de escala estorba."},
 {k:"movilidad", n:"Movilidad", d:"Cuánto se mueve en general. La bajan el volumen de más, un miembro acortado y el hueso blando."},
 {k:"resistencia", n:"Resistencia", d:"Cuánto aguanta: riego, médula y corazón."},
 {k:"notoriedad", n:"Notoriedad", d:"Cuánto se le nota encima. Sube con cada desvío, según lo visible que sea la pieza."}
];

export function cualidades(s){
  let fuerza=0, destreza=0, movilidad=0, resistencia=0, notoriedad=0;
  let pesoF=0, pesoM=0;
  for(const sl of SLOTS){
    const id=sl.id, m=tejQ(id,"muscular");
    if(m>0){ fuerza += (etQ(s,id,"fuerza") + etQ(s,id,"tamano")*0.35)*m; pesoF += m; }
    const mv = etQ(s,id,"movilidad"), tm = etQ(s,id,"tamano"), du = etQ(s,id,"dureza");
    if(esMiembro(id)){
      // el volumen de mas estorba, lo que falta tambien, y un hueso blando no deja moverse
      movilidad += mv - Math.max(0,tm-1)*0.5 + Math.min(0,tm)*0.35 + Math.min(0,du)*0.4;
      pesoM += 1;
    }
    if(esMano(id))
      // largo de dedos suma y dedos cortos restan; la mano fuera de escala estorba
      destreza += mv*0.6 + etQ(s,id,"sensibilidad")*0.4 + (esDedoMano(id) ? tm*0.7 : -Math.abs(tm)*0.4);
    notoriedad += Math.abs(etQ(s,id,"tamano"))*PIEZA[sl.k].vis*PROP.tamano.vis
                + Math.abs(du)*PIEZA[sl.k].vis*PROP.dureza.vis
                + Math.abs(etQ(s,id,"irrigacion"))*PIEZA[sl.k].vis*PROP.irrigacion.vis
                + Math.abs(mv)*PIEZA[sl.k].vis*PROP.movilidad.vis;
  }
  resistencia = etQ(s,"vasos","irrigacion")*1.2 + etQ(s,"medula","irrigacion")*1.0
              + etQ(s,"corazon","fuerza")*0.8 - Math.abs(etQ(s,"corazon","tamano"))*0.6;
  // away from zero on both sides, or losing would read smaller than gaining
  const r = x => Math.sign(x)*Math.round(Math.abs(x)*10+1e-9)/10 || 0;
  return {
    fuerza:      r(pesoF?fuerza/pesoF*2.2:0),
    destreza:    r(destreza/2),
    movilidad:   r(pesoM?movilidad/pesoM*2.2:0),
    resistencia: r(resistencia),
    notoriedad:  r(notoriedad)
  };
}

/** Same thing, phrased. */
export function leer(k, v){
  if(k==="notoriedad")
    return v<0.4?"pasa desapercibido" : v<1.2?"algo se le nota" : v<2.5?"se le nota" : "imposible no verlo";
  if(Math.abs(v)<0.3) return "sin cambios";
  const fuerte = Math.abs(v)>=2;
  if(v>0) return fuerte?"muy por encima de lo normal":"por encima de lo normal";
  return fuerte?"muy por debajo de lo normal":"por debajo de lo normal";
}
