/**
 * Decisions during a treatment. Every event detects itself from the subject's
 * own state; nothing here is scripted.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { ORGANOS, NOMBRE_ORG } from '../data/tissues.js';
import { PROP, nombreSlot, tieneProp, pct, MEDIBLE, partes , nomPieza, nomProp} from '../data/body.js';
import { desvios } from '../engine/subject.js';
import { visibleDesde } from '../engine/simulate.js';
import { CAT } from '../data/reagents.js';
import { disponible } from './staff.js';

/** The strongest protector on the shelf that shields this organ, if any. */
export const protectorPara = org => Object.keys(CAT)
  .filter(k=>(CAT[k].cubre||[]).includes(org) && disponible(k))
  .sort((a,b)=>CAT[b].pot-CAT[a].pot)[0];

export const tomasRestantes = T => T.dias.filter(d=>d>T.dia);
const el = o => "el "+NOMBRE_ORG[o];

export function detectar(s, T){
  const visto = T.visto;

  /* una crisis en curso: el unico momento en que un medico vale su sueldo */
  const nueva = s.crisis.filter(o=>!visto["crisis:"+o]);
  if(nueva.length){
    const o=nueva[0]; visto["crisis:"+o]=1;
    return {k:"crisis", org:o, grave:true,
      t:`Crisis de ${NOMBRE_ORG[o]}`,
      d:s.crisis.length>=2
        ? "Es el segundo episodio. Sin alguien que sepa intervenir, de este no vuelve."
        : "La carga pasó la reserva. Un segundo episodio lo mata.",
      op:[
        tiene("medico") && !T.interv && {k:"intervenir", t:"Que intervenga el médico de guardia",
          sub:"Corta el episodio y baja la carga a la mitad. Una vez por tratamiento."},
        {k:"suspender", t:"Suspender el tratamiento ahora",
          sub:"Conservás lo que se logró hasta hoy."},
        {k:"seguir", t:"Seguir igual", sub:"El protocolo continúa como estaba."}
      ].filter(Boolean)};
  }

  /* un organo yendo a la crisis, con tiempo de hacer algo */
  for(const o of ORGANOS){
    if(visto["carga:"+o] || s.crisis.includes(o)) continue;
    if(s.carga[o] > s.reserva[o]*0.72){
      visto["carga:"+o]=1;
      const quedan=tomasRestantes(T).length;
      return {k:"carga", org:o,
        t:`${NOMBRE_ORG[o][0].toUpperCase()+NOMBRE_ORG[o].slice(1)} va camino a la crisis`,
        d:`Carga ${Math.round(s.carga[o])} sobre una reserva de ${Math.round(s.reserva[o])}.`+
          (quedan?` Quedan ${quedan} tomas por aplicar.`:" No quedan tomas, pero lo que entró sigue actuando."),
        op:[
          quedan && {k:"saltear", t:"Saltear la próxima toma",
            sub:`Pierde una de las ${quedan} que quedan.`},
          // only a protector that covers this organ, and only if it can be had
          quedan && protectorPara(o) && {k:"proteger", rx:protectorPara(o), t:"Agregar protector al resto del protocolo",
            sub:`${CAT[protectorPara(o)].n} en cada toma que quede.`, costo:9000},
          {k:"suspender", t:"Suspender el tratamiento ahora", sub:"Cortar por lo sano."},
          {k:"seguir", t:"Seguir igual", sub:"Aguantar y ver."}
        ].filter(Boolean)};
    }
  }

  /* el sujeto pide parar */
  if(!visto.dolor && (s.dano||{}).nervioso > 30){
    visto.dolor=1;
    return {k:"dolor", t:"El sujeto pide parar",
      d:"Refiere cefalea constante y hormigueo. Está lúcido y lo está pidiendo con todas las letras.",
      op:[
        {k:"seguir", t:"Explicarle y continuar", sub:"Firmó. El protocolo sigue."},
        {k:"analgesia", t:"Darle analgesia y continuar",
          sub:"Lo calma, pero suma carga nerviosa.", costo:14000},
        {k:"suspender", t:"Suspender el tratamiento", sub:"Conservás lo logrado."}
      ]};
  }

  /* el crecimiento tocó un techo que se puede destrabar */
  // these two repeat part after part, so each can be silenced for the whole run
  for(const [key,d] of visto["sin:tope"] ? [] : Object.entries(s.detalle||{})){
    if(!d.tope || visto["tope:"+key]) continue;
    visto["tope:"+key]=1;
    const [id,prop]=partes(key);
    const riego = d.tope==="riego", quedan=tomasRestantes(T).length;
    return {k:"tope", t:`No crece más: ${nomPieza(id)}`,
      d:riego
        ? (tieneProp(id,"irrigacion")
            ? "No le llega sangre suficiente para alimentar tejido nuevo. Hasta que no suba su irrigación, o la de los capilares, no pasa de acá."
            : "No le llega sangre suficiente. Esta pieza no tiene vasos propios: come de los capilares del cuerpo, y hasta que no suban no pasa de acá.")
        : "El hueso no acompaña el volumen que le estás colgando encima. Si sigue, se parte.",
      // adding something to doses that are not coming would only take the money
      op:[...(quedan?[{k:riego?"riego":"hueso",
         t:riego?"Agregar minoxidil al resto del protocolo":"Agregar calcitriol al resto del protocolo",
         sub:riego?"Abre el capilar y destraba el crecimiento."
                  :"Mineraliza el hueso para que pueda sostenerlo.",
         costo:riego?12000:10000}]:[]),
        {k:"suspender", t:"Suspender acá", sub:"Quedarte con lo que hay."},
        {k:"seguir", t:"Seguir igual", sub:"La señal que sobra se va a perder en carga."},
        {k:"callar", t:"Seguir y no avisar más de frenos",
          sub:"En esta prueba ya no se detiene porque algo deje de crecer."}
      ]};
  }

  /* algo que nadie pidió, todavía a tiempo de frenarlo */
  for(const d of visto["sin:colateral"] ? [] : desvios(s)){
    const key=d.id+"|"+d.prop;
    if(visto["col:"+key]) continue;
    if(T.pedido.some(p=>p[0]===d.id&&p[1]===d.prop)) continue;
    const umbral=visibleDesde(d.id,d.prop);
    if(umbral<=4 && Math.abs(d.etapa)>=MEDIBLE && Math.abs(d.etapa)<umbral){
      visto["col:"+key]=1;
      return {k:"colateral",
        t:`${nombreSlot(d.id)}: ${nomProp(d.prop)} ${pct(d.prop,d.etapa)}`,
        d:`Nadie lo pidió. En esta pieza se empieza a ver a simple vista desde ${
          pct(d.prop,umbral)}, y va en ${pct(d.prop,Math.abs(d.etapa))}.`,
        op:[
          {k:"suspender", t:"Suspender antes de que se note", sub:"Conservás lo logrado."},
          {k:"seguir", t:"Seguir igual", sub:"Aceptar que se le va a ver."},
          {k:"callar", t:"Seguir y no avisar más de otros cambios",
            sub:"En esta prueba ya no se detiene por lo que se note. Las crisis y el dolor avisan igual."}
        ]};
    }
  }
  return null;
}
