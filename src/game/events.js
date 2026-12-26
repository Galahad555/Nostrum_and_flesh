/**
 * Decisions during a treatment.
 *
 * The monitor used to be thirty days of data the player could only watch go
 * by. The run now stops whenever something happens and asks. Each event
 * detects itself from the subject's own state — nothing here is scripted or
 * rolled at random except the client changing their mind.
 *
 * Part of Nostrum & Flesh. All gameplay text is Spanish by design;
 * code, comments and documentation are English.
 */

import { ORGANOS } from '../data/tissues.js';
import { RASGOS } from '../data/traits.js';

const nom = {higado:"el hígado", rinon:"el riñón", inmune:"el sistema inmune",
             nervioso:"el sistema nervioso", corazon:"el corazón"};

/** Days still ahead that carry a dose. */
export const tomasRestantes = T => T.dias.filter(d=>d>T.dia);

/**
 * Look at the subject after a day and decide whether to stop and ask.
 * Returns an event, or null to keep running.
 */
export function detectar(s, T){
  const dia = T.dia, visto = T.visto;

  /* a crisis is happening right now: the only moment a medic is worth their salary */
  const nueva = s.crisis.filter(o=>!visto["crisis:"+o]);
  if(nueva.length){
    const o = nueva[0]; visto["crisis:"+o]=1;
    const mortal = s.crisis.length>=2;
    return {k:"crisis", org:o, grave:true,
      t:`Crisis de ${nom[o]}`,
      d:mortal ? `Es el segundo episodio. Sin alguien que sepa intervenir, el sujeto no vuelve de este.`
               : `La carga pasó la reserva. Un segundo episodio lo mata.`,
      op:[
        tiene("medico") && {k:"intervenir", t:"Que intervenga el médico de guardia",
          sub:"Corta el episodio y baja la carga a la mitad. Una vez por tratamiento.",
          usa:"medico"},
        {k:"suspender", t:"Suspender el tratamiento ahora",
          sub:"Conservás lo que creció hasta hoy y cobrás lo que corresponda."},
        {k:"seguir", t:"Seguir igual", sub:"El protocolo continúa como estaba."}
      ].filter(Boolean)};
  }

  /* an organ heading for a crisis, with enough warning to do something */
  for(const o of ORGANOS){
    if(visto["carga:"+o] || s.crisis.includes(o)) continue;
    if(s.carga[o] > s.reserva[o]*0.72){
      visto["carga:"+o]=1;
      const quedan = tomasRestantes(T).length;
      return {k:"carga", org:o,
        t:`${nom[o].replace("el ","El ")} va camino a la crisis`,
        d:`Carga ${Math.round(s.carga[o])} sobre una reserva de ${Math.round(s.reserva[o])}.`+
          (quedan?` Quedan ${quedan} tomas por aplicar.`:` No quedan tomas, pero lo que ya entró sigue actuando.`),
        op:[
          quedan && {k:"saltear", t:"Saltear la próxima toma",
            sub:`Pierde una de las ${quedan} que quedan. El crecimiento se resiente.`},
          {k:"proteger", t:"Agregar protector al resto del protocolo",
            sub:"N‑acetilcisteína en cada toma que quede. Cuesta plata y un día.", costo:9000, dias:1},
          {k:"suspender", t:"Suspender el tratamiento ahora", sub:"Cortar por lo sano."},
          {k:"seguir", t:"Seguir igual", sub:"Aguantar y ver."}
        ].filter(Boolean)};
    }
  }

  /* the subject asks you to stop */
  if(!visto.dolor && (s.dano||{}).nervioso > 30){
    visto.dolor=1;
    return {k:"dolor", t:"El sujeto pide parar",
      d:"Refiere cefalea constante y hormigueo. Está lúcido y lo está pidiendo con todas las letras.",
      op:[
        {k:"seguir", t:"Explicarle y continuar", sub:"Firmó. El protocolo sigue."},
        {k:"analgesia", t:"Darle analgesia y continuar",
          sub:"Lo calma, pero suma carga nerviosa.", costo:14000},
        {k:"suspender", t:"Suspender el tratamiento", sub:"Conservás lo que creció hasta hoy."}
      ]};
  }

  /* bone that cannot carry the muscle being hung off it */
  const mus=s.etapas["Masa muscular"]||0, hue=s.etapas["Densidad ósea"]||0;
  if(!visto.fractura && mus>hue+1){
    visto.fractura=1;
    return {k:"fractura", t:"Riesgo de fractura",
      d:`La masa muscular va en etapa ${mus} y el hueso en ${hue}. El esqueleto no acompaña.`,
      op:[
        {k:"suspender", t:"Suspender antes de que se parta algo", sub:"Lo que creció se queda."},
        {k:"seguir", t:"Seguir y aceptar la lesión",
          sub:"Si se fractura, el contrato cae y el sujeto queda peor."}
      ]};
  }

  /* a visible trait nobody asked for, early enough to brake it */
  for(const g of RASGOS){
    if(visto["col:"+g.n] || g.vis>4) continue;
    const et=s.etapas[g.n]||0;
    if(et>=1 && et<g.vis && !T.pedido.includes(g.n)){
      visto["col:"+g.n]=1;
      return {k:"colateral", rasgo:g.n,
        t:`Aparece ${g.n.toLowerCase()}`,
        d:`Nadie lo pidió. Va en etapa ${et} y se nota a simple vista desde la ${g.vis}.`,
        op:[
          {k:"finasterida", t:"Agregar finasterida al resto del protocolo",
            sub:"Frena cartílago craneal y dermis. Cuesta plata y un día.", costo:11000, dias:1},
          {k:"suspender", t:"Suspender antes de que se note", sub:"Conservás lo que creció."},
          {k:"seguir", t:"Seguir igual", sub:"Aceptar que se le va a ver."}
        ]};
    }
  }
  return null;
}
